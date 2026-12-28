// 力唯中天数智照明 · 杆桩运营 · 客户 360° 详情
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Star, Timer, Tickets, Tag, Coin, Promotion, Document, Plus, Link } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import {
  CUSTOMER_LEVEL, CUSTOMER_LAYER,
  customers, customerLogs, campaigns, memberLevelConfig,
  tagLibrary, addTag, removeTag, adjustPoints, runAutoTagRules, recalcLevel
} from '@/shared/stores/customerStore'

const route = useRoute()
const router = useRouter()

// 未指定 id 时默认展示第一位客户，保证从菜单直接进入也有内容
const currentCustomer = computed(() => customers.find(c => c.id === route.query.id) || customers[0] || null)

/* ---------- 活跃 Tab ---------- */
const activeTab = ref('basic')

/* ---------- 等级进度 ---------- */
const levelProgress = computed(() => {
  const c = currentCustomer.value
  if (!c) return { percent: 100, next: null }
  const sorted = [...memberLevelConfig].sort((a, b) => a.sort - b.sort)
  const curIdx = sorted.findIndex(l => l.level === c.level)
  if (curIdx >= sorted.length - 1) return { percent: 100, next: null, need: 0 }
  const curLevel = sorted[curIdx]
  const nextLevel = sorted[curIdx + 1]
  const span = nextLevel.minPoints - curLevel.minPoints
  const done = c.points - curLevel.minPoints
  return {
    percent: Math.min(100, Math.round((done / span) * 100)),
    next: nextLevel.level,
    need: nextLevel.minPoints - c.points
  }
})

/* ---------- 工具 ---------- */
const formatTime = (ts) => {
  if (!ts) return '-'
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}
const daysSince = (ts) => ts ? Math.floor((Date.now() - ts) / 86400000) + '天前' : '-'
const levelTagType = (lv) => ({ '普通': 'info', '银卡': '', '金卡': 'warning', '钻石': 'danger' }[lv] || 'info')
const layerTagType = (l) => ({ '高价值': 'danger', '活跃': 'success', '沉睡': 'warning', '流失': 'info' }[l] || 'info')
const CUSTOMER_TYPE = { C: 'C端客户（个人/个体户）', B: 'B端客户（企业/商户）' }

/* ---------- 用电消费历史（折线图） ---------- */
let consumeChart = null
const consumeChartRef = ref(null)
const consumeOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 50, right: 20, top: 20, bottom: 30 },
  xAxis: {
    type: 'category',
    data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    axisLine: { lineStyle: { color: '#d1d5db' } }
  },
  yAxis: { type: 'value', name: '金额(元)', axisLine: { show: false }, splitLine: { lineStyle: { color: '#f3f4f6' } } },
  series: [{
    name: '月消费金额',
    type: 'line', smooth: true,
    data: [0, 0, 0, 0, 0, 0, 0, 0, 0, currentCustomer.value ? Math.round(currentCustomer.value.totalAmount * 0.2) : 0, 0, 0],
    areaStyle: { color: 'rgba(64,158,255,0.18)' },
    lineStyle: { width: 3, color: '#409eff' },
    itemStyle: { color: '#409eff' }
  }]
}))

const consumeOrders = computed(() => {
  if (!currentCustomer.value) return []
  return customerLogs.filter(l => l.customerId === currentCustomer.value.id && l.type === '消费')
})

/* ---------- 积分变动 ---------- */
const pointsLogs = computed(() => {
  if (!currentCustomer.value) return []
  return customerLogs.filter(l => l.customerId === currentCustomer.value.id && (l.type === '积分获取' || l.points !== 0)).slice(0, 20)
})

/* ---------- 参与活动 ---------- */
const customerCampaigns = computed(() => {
  if (!currentCustomer.value) return []
  return campaigns.filter(c => {
    return currentCustomer.value.tags.includes(c.targetValue) || c.targetValue === currentCustomer.value.id
  })
})

/* ---------- 操作日志（时间轴） ---------- */
const allLogs = computed(() => {
  if (!currentCustomer.value) return []
  return customerLogs.filter(l => l.customerId === currentCustomer.value.id).sort((a, b) => b.time - a.time)
})

/* ---------- 标签操作 ---------- */
const addTagDialogVisible = ref(false)
const newTagName = ref('')
const openAddTag = () => { newTagName.value = ''; addTagDialogVisible.value = true }
const submitAddTag = () => {
  if (!currentCustomer.value || !newTagName.value) return
  addTag(currentCustomer.value.id, newTagName.value)
  ElMessage.success(`已添加标签「${newTagName.value}」`)
  addTagDialogVisible.value = false
}
const handleRemoveTag = (tag) => {
  if (!currentCustomer.value) return
  ElMessageBox.confirm(`确定移除标签「${tag}」？`, '提示', { type: 'warning' }).then(() => {
    removeTag(currentCustomer.value.id, tag)
    ElMessage.success('已移除')
  }).catch(() => {})
}

/* ---------- 设备绑定 ---------- */
const addDeviceDialog = ref(false)
const newDevice = ref({ poleId: '', address: '' })
const openAddDevice = () => { newDevice.value = { poleId: '', address: '' }; addDeviceDialog.value = true }
const submitAddDevice = () => {
  if (!currentCustomer.value || !newDevice.value.poleId) return ElMessage.warning('请填写杆桩编号')
  currentCustomer.value.devices.push({ poleId: newDevice.value.poleId, address: newDevice.value.address, bindTime: Date.now() })
  addDeviceDialog.value = false
  ElMessage.success('设备绑定成功')
}
const unbindDevice = (idx) => {
  if (!currentCustomer.value) return
  ElMessageBox.confirm('确定解绑该杆桩？', '提示', { type: 'warning' }).then(() => {
    currentCustomer.value.devices.splice(idx, 1)
    ElMessage.success('已解绑')
  }).catch(() => {})
}

/* ---------- 手动积分调整 ---------- */
const adjustDialog = ref(false)
const adjustForm = ref({ delta: 0, type: '积分获取', detail: '' })
const openAdjust = () => { adjustForm.value = { delta: 0, type: '积分获取', detail: '' }; adjustDialog.value = true }
const submitAdjust = () => {
  if (!currentCustomer.value || !adjustForm.value.delta) return
  adjustPoints(currentCustomer.value.id, Number(adjustForm.value.delta), adjustForm.value.type, adjustForm.value.detail)
  recalcLevel(currentCustomer.value.id)
  adjustDialog.value = false
  ElMessage.success('积分已调整')
}

/* ---------- ECharts 生命周期 ---------- */
const resizeCharts = () => consumeChart?.resize()
watch(consumeOption, () => { nextTick(() => consumeChart?.setOption(consumeOption.value)) })

onMounted(() => {
  nextTick(() => {
    if (consumeChartRef.value) consumeChart = echarts.init(consumeChartRef.value)
    consumeChart?.setOption(consumeOption.value)
  })
  window.addEventListener('resize', resizeCharts)
})
onBeforeUnmount(() => { window.removeEventListener('resize', resizeCharts); consumeChart?.dispose() })
</script>

<template>
<div class="zg-detail" v-if="currentCustomer">

  <!-- ============ 顶栏 ============ -->
  <div class="detail-header">
    <div class="back-btn" @click="router.back()">
      <el-icon><ArrowLeft /></el-icon> 返回
    </div>
    <el-card class="info-card" shadow="hover">
      <div class="info-main">
        <el-avatar :size="64" class="big-avatar">{{ currentCustomer.name.slice(0, 1) }}</el-avatar>
        <div class="info-text">
          <div class="name-row">
            <span class="name">{{ currentCustomer.name }}</span>
            <el-tag :type="currentCustomer.type === 'C' ? 'success' : 'primary'" size="small" effect="plain">
              {{ CUSTOMER_TYPE[currentCustomer.type] }}
            </el-tag>
            <el-tag :type="levelTagType(currentCustomer.level)" effect="dark" size="small">
              {{ currentCustomer.level }}会员
            </el-tag>
            <el-tag :type="layerTagType(currentCustomer.layer)" size="small">{{ currentCustomer.layer }}</el-tag>
          </div>
          <div class="sub-row">
            <span>客户ID：{{ currentCustomer.id }}</span>
            <span v-if="currentCustomer.type === 'C'">手机：{{ currentCustomer.phone }}</span>
            <span v-else>信用代码：{{ currentCustomer.creditCode }}</span>
            <span>注册：{{ formatTime(currentCustomer.regTime) }}</span>
          </div>
        </div>
      </div>
      <div class="info-extra">
        <div class="extra-item">
          <div class="extra-label">当前积分</div>
          <div class="extra-value points">
            <Coin class="mini-icon" /> {{ currentCustomer.points }}
          </div>
        </div>
        <div class="extra-item">
          <div class="extra-label">累计消费</div>
          <div class="extra-value money">¥{{ currentCustomer.totalAmount.toLocaleString() }}</div>
        </div>
        <div class="extra-item">
          <div class="extra-label">订单数</div>
          <div class="extra-value">{{ currentCustomer.totalOrders }}</div>
        </div>
      </div>
    </el-card>
  </div>

  <!-- ============ Tab 内容 ============ -->
  <el-tabs v-model="activeTab" class="detail-tabs">

    <!-- Tab1 基本信息 -->
    <el-tab-pane label="📋 基本信息 & 设备" name="basic">
      <el-descriptions :column="2" border class="desc-card">
        <el-descriptions-item label="客户类型">{{ CUSTOMER_TYPE[currentCustomer.type] }}</el-descriptions-item>
        <el-descriptions-item label="所在区域">{{ currentCustomer.area }}</el-descriptions-item>
        <el-descriptions-item v-if="currentCustomer.type === 'C'" label="手机号">{{ currentCustomer.phone }}</el-descriptions-item>
        <el-descriptions-item v-if="currentCustomer.type === 'C'" label="身份证号">{{ currentCustomer.idCard }}</el-descriptions-item>
        <el-descriptions-item v-if="currentCustomer.type === 'B'" label="信用代码">{{ currentCustomer.creditCode }}</el-descriptions-item>
        <el-descriptions-item v-if="currentCustomer.type === 'B'" label="法定代表人">{{ currentCustomer.legalPerson }}</el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ formatTime(currentCustomer.regTime) }}</el-descriptions-item>
        <el-descriptions-item label="最近下单">{{ daysSince(currentCustomer.lastOrderTime) }}</el-descriptions-item>
        <el-descriptions-item label="会员等级">
          <el-tag :type="levelTagType(currentCustomer.level)" effect="dark">{{ currentCustomer.level }}</el-tag>
          <span class="muted"> · 下一级「{{ levelProgress.next || '已是最高' }}」</span>
          <el-progress v-if="levelProgress.next" :percentage="levelProgress.percent" :stroke-width="8" style="width:120px;display:inline-block;margin-left:8px" />
        </el-descriptions-item>
        <el-descriptions-item label="客户分层">
          <el-tag :type="layerTagType(currentCustomer.layer)">{{ currentCustomer.layer }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentCustomer.remark || '—' }}</el-descriptions-item>
      </el-descriptions>

      <el-card class="device-card" shadow="hover">
        <template #header>
          <div class="card-header">
            <span>🔗 绑定杆桩设备（{{ currentCustomer.devices.length }}台）</span>
            <el-button type="primary" size="small" :icon="Plus" @click="openAddDevice">新增绑定</el-button>
          </div>
        </template>
        <el-table :data="currentCustomer.devices" stripe>
          <el-table-column prop="poleId" label="杆桩编号" width="180" />
          <el-table-column prop="address" label="安装地址" />
          <el-table-column label="绑定时间" width="180">
            <template #default="{ row }">{{ formatTime(row.bindTime) }}</template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ $index }">
              <el-button link type="danger" size="small" @click="unbindDevice($index)">解绑</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </el-tab-pane>

    <!-- Tab2 标签 -->
    <el-tab-pane label="🏷️ 标签管理" name="tags">
      <el-card shadow="hover" class="tag-card">
        <template #header>
          <div class="card-header">
            <span>客户标签（{{ currentCustomer.tags.length }}个）</span>
            <el-button type="primary" size="small" :icon="Plus" @click="openAddTag">手工打标</el-button>
          </div>
        </template>
        <div class="tag-chips">
          <el-tag v-for="t in currentCustomer.tags" :key="t" closable @close="handleRemoveTag(t)" effect="plain" size="large" class="chip">{{ t }}</el-tag>
          <el-tag v-if="!currentCustomer.tags.length" type="info">暂无标签</el-tag>
        </div>
      </el-card>

      <el-card shadow="hover" class="tag-card">
        <template #header><span>⚙️ 自动标签规则（系统每日自动更新）</span></template>
        <el-table :data="[
          { name: '高价值', desc: '累计消费 ≥ 5000 自动打上', color: '#f59e0b' },
          { name: '活跃', desc: '最近下单 ≤ 7 天', color: '#10b981' },
          { name: '沉睡30天', desc: '最近下单 > 30 天', color: '#8b5cf6' },
          { name: '流失90天', desc: '最近下单 > 90 天', color: '#ef4444' },
          { name: '新客7天内', desc: '注册 ≤ 7 天', color: '#06b6d4' }
        ]" stripe>
          <el-table-column label="目标标签" width="140">
            <template #default="{ row }">
              <el-tag :color="row.color" effect="dark" style="border:none">{{ row.name }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="desc" label="命中条件" />
          <el-table-column label="当前是否命中" width="130">
            <template #default="{ row }">
              <el-tag :type="currentCustomer.tags.includes(row.name) ? 'success' : 'info'" size="small">
                {{ currentCustomer.tags.includes(row.name) ? '✅ 是' : '❌ 否' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </el-tab-pane>

    <!-- Tab3 用电消费历史 -->
    <el-tab-pane label="⚡ 用电消费历史" name="consume">
      <el-card shadow="hover" class="chart-wrapper">
        <template #header><span>📈 月度消费金额</span></template>
        <div ref="consumeChartRef" class="chart-box"></div>
      </el-card>
      <el-card shadow="hover">
        <template #header><span>📋 消费订单明细（最近 {{ consumeOrders.length }} 条）</span></template>
        <el-table :data="consumeOrders" stripe>
          <el-table-column label="时间" width="180">
            <template #default="{ row }">{{ formatTime(row.time) }}</template>
          </el-table-column>
          <el-table-column prop="detail" label="订单说明" />
          <el-table-column label="金额" width="140" align="right">
            <template #default="{ row }"><b class="money">¥{{ row.amount }}</b></template>
          </el-table-column>
        </el-table>
      </el-card>
    </el-tab-pane>

    <!-- Tab4 积分 -->
    <el-tab-pane label="🪙 积分中心" name="points">
      <div class="points-header">
        <el-card shadow="hover" class="points-balance">
          <Coin class="balance-icon" />
          <div class="balance-value">{{ currentCustomer.points }}</div>
          <div class="balance-label">当前积分余额</div>
          <el-button type="primary" size="small" :icon="Plus" @click="openAdjust" class="adjust-btn">手动调整</el-button>
        </el-card>
      </div>

      <el-card shadow="hover">
        <template #header><span>📅 积分变动时间轴</span></template>
        <el-timeline>
          <el-timeline-item v-for="log in pointsLogs" :key="log.id"
            :type="log.points >= 0 ? 'success' : 'danger'" :hollow="log.points < 0">
            <div class="tl-content">
              <div class="tl-title">{{ log.type }} <span :class="log.points >= 0 ? 'gain' : 'consume'">{{ log.points > 0 ? '+' : '' }}{{ log.points }}</span></div>
              <div class="tl-desc">{{ log.detail }}</div>
              <div class="tl-time">{{ formatTime(log.time) }}</div>
            </div>
          </el-timeline-item>
          <el-empty v-if="!pointsLogs.length" description="暂无积分记录" />
        </el-timeline>
      </el-card>
    </el-tab-pane>

    <!-- Tab5 运营活动 -->
    <el-tab-pane label="🎯 参与活动" name="campaign">
      <el-table :data="customerCampaigns" stripe>
        <el-table-column prop="name" label="活动名称" width="180" />
        <el-table-column prop="type" label="活动类型" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="row.type === '新客获客' ? 'success' : row.type === '唤醒' ? 'warning' : 'primary'">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="活动内容" />
        <el-table-column label="活动状态" width="110">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '进行中' ? 'success' : row.status === '已结束' ? 'info' : 'warning'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="roi" label="ROI" width="80" align="right">
          <template #default="{ row }"><b>{{ row.roi }}</b></template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!customerCampaigns.length" description="暂无参与中的活动" />
    </el-tab-pane>

    <!-- Tab6 操作日志 -->
    <el-tab-pane label="📜 客户操作日志" name="logs">
      <el-timeline>
        <el-timeline-item v-for="log in allLogs" :key="log.id"
          :type="{ '消费': 'primary', '积分获取': 'success', '注册': 'success', '换绑': 'warning' }[log.type] || 'info'">
          <div class="tl-content">
            <div class="tl-title">
              <el-tag size="small" effect="plain">{{ log.type }}</el-tag>
              <span class="ml8">{{ log.detail }}</span>
            </div>
            <div class="tl-meta">
              <span v-if="log.amount">消费 ¥{{ log.amount }}</span>
              <span v-if="log.points"> / 积分 {{ log.points > 0 ? '+' : '' }}{{ log.points }}</span>
            </div>
            <div class="tl-time">{{ formatTime(log.time) }}</div>
          </div>
        </el-timeline-item>
        <el-empty v-if="!allLogs.length" description="暂无日志" />
      </el-timeline>
    </el-tab-pane>
  </el-tabs>

  <!-- ============ 手工打标 Dialog ============ -->
  <el-dialog v-model="addTagDialogVisible" title="手工添加标签" width="420px">
    <el-form label-position="top">
      <el-form-item label="选择标签" required>
        <el-select v-model="newTagName" placeholder="从标签库选择" style="width:100%">
          <el-option v-for="t in tagLibrary" :key="t.id" :label="t.name" :value="t.name" />
        </el-select>
      </el-form-item>
      <el-form-item label="或直接输入标签名">
        <el-input v-model="newTagName" placeholder="输入自定义标签名" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="addTagDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitAddTag">确认添加</el-button>
    </template>
  </el-dialog>

  <!-- ============ 积分调整 Dialog ============ -->
  <el-dialog v-model="adjustDialog" title="手动积分调整" width="420px">
    <el-form label-position="top">
      <el-form-item label="积分变动值" required>
        <el-input-number v-model="adjustForm.delta" :min="-99999" :max="99999" style="width:100%" />
        <div class="form-tip">负数表示扣减积分</div>
      </el-form-item>
      <el-form-item label="类型">
        <el-select v-model="adjustForm.type" style="width:100%">
          <el-option label="积分获取" value="积分获取" />
          <el-option label="积分消耗" value="积分消耗" />
          <el-option label="人工调整" value="人工调整" />
          <el-option label="积分兑换抵扣" value="积分兑换抵扣" />
        </el-select>
      </el-form-item>
      <el-form-item label="调整说明">
        <el-input v-model="adjustForm.detail" type="textarea" :rows="2" placeholder="请填写调整原因" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="adjustDialog = false">取消</el-button>
      <el-button type="primary" @click="submitAdjust">确认调整</el-button>
    </template>
  </el-dialog>

  <!-- ============ 新增设备 Dialog ============ -->
  <el-dialog v-model="addDeviceDialog" title="绑定新杆桩设备" width="420px">
    <el-form label-position="top">
      <el-form-item label="杆桩编号" required>
        <el-input v-model="newDevice.poleId" placeholder="如 YD20261026001" />
      </el-form-item>
      <el-form-item label="安装地址">
        <el-input v-model="newDevice.address" placeholder="如 先导路#23" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="addDeviceDialog = false">取消</el-button>
      <el-button type="primary" @click="submitAddDevice">确认绑定</el-button>
    </template>
  </el-dialog>
</div>
<div v-else class="not-found">
  <el-empty description="未找到该客户">
    <el-button type="primary" @click="router.push('/poleBiz/customerLedger')">返回台账</el-button>
  </el-empty>
</div>
</template>

<style lang="scss" scoped>
.zg-detail {
  padding: 16px;
  background: linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
  min-height: 100vh;
  color: #1f2d3d;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* ---- 顶栏 ---- */
.detail-header { margin-bottom: 16px; }
.back-btn {
  display: inline-flex; align-items: center; gap: 4px;
  color: #409eff; cursor: pointer; font-size: 13px;
  margin-bottom: 10px;
  &:hover { text-decoration: underline; }
}
.info-card { border-radius: 10px; }
.info-main {
  display: flex; align-items: center; gap: 18px;
}
.big-avatar {
  background: linear-gradient(135deg, #409eff, #67c23a);
  color: #fff; font-weight: bold; font-size: 26px;
}
.info-text .name-row {
  display: flex; align-items: center; gap: 10px;
  .name { font-size: 22px; font-weight: 700; }
}
.info-text .sub-row {
  color: #909399; font-size: 13px; margin-top: 6px;
  span { margin-right: 16px; }
}
.info-extra {
  display: flex; gap: 36px; margin-top: 14px;
  .extra-item { text-align: left; }
  .extra-label { font-size: 12px; color: #909399; }
  .extra-value { font-size: 22px; font-weight: 700; margin-top: 2px; }
  .money { color: #ef4444; }
  .mini-icon { font-size: 18px; vertical-align: middle; margin-right: 2px; }
}

/* ---- Tabs ---- */
.detail-tabs {
  background: #fff; border-radius: 10px; padding: 12px;
  :deep(.el-tabs__item) { font-size: 15px; font-weight: 600; }
}

.desc-card { margin-bottom: 16px; }
.device-card { border-radius: 10px; }
.chart-wrapper { margin-bottom: 16px; }
.chart-box { height: 300px; }

.card-header { display: flex; justify-content: space-between; align-items: center; font-weight: 600; }

/* ---- 标签 ---- */
.tag-card { border-radius: 10px; margin-bottom: 12px; }
.tag-chips { display: flex; flex-wrap: wrap; gap: 10px; padding: 6px 0; }
.chip { font-size: 14px; padding: 8px 14px; }

/* ---- 积分 ---- */
.points-header { margin-bottom: 16px; }
.points-balance {
  display: flex; flex-direction: column; align-items: center;
  padding: 24px; border-radius: 10px;
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: #fff; text-align: center;
  .balance-icon { font-size: 36px; margin-bottom: 8px; opacity: .8; }
  .balance-value { font-size: 48px; font-weight: 700; }
  .balance-label { font-size: 13px; opacity: .9; }
  .adjust-btn { margin-top: 14px; }
}

/* ---- 时间轴 ---- */
.tl-content {
  .tl-title { font-weight: 600; display: flex; align-items: center; gap: 8px; }
  .tl-desc { color: #606266; font-size: 13px; margin-top: 4px; }
  .tl-meta { font-size: 12px; color: #909399; margin-top: 2px; }
  .tl-time { font-size: 12px; color: #c0c4cc; margin-top: 2px; }
  .gain { color: #10b981; font-weight: 600; }
  .consume { color: #ef4444; font-weight: 600; }
}
.ml8 { margin-left: 8px; }

.money { color: #ef4444; font-weight: 700; }
.muted { color: #9ca3af; }

.form-tip { font-size: 12px; color: #909399; margin-top: 4px; }
.not-found { padding: 60px; }

@media (max-width: 1200px) {
  .info-extra { gap: 20px; flex-wrap: wrap; }
}
</style>
