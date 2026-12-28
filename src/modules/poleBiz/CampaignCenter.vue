// 力唯中天数智照明 · 杆桩运营 · 运营活动中心
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Promotion, Timer, Check } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { campaigns, customers, tagLibrary } from '@/shared/stores/customerStore'

const route = useRoute()
const router = useRouter()

/* ---------- 活动状态筛选 ---------- */
const statusFilter = ref('全部')
const typeFilter = ref('全部')

const filteredCampaigns = computed(() => {
  return campaigns.filter(c => {
    if (statusFilter.value !== '全部' && c.status !== statusFilter.value) return false
    if (typeFilter.value !== '全部' && c.type !== typeFilter.value) return false
    return true
  })
})

/* ---------- 新建活动 Dialog ---------- */
const createDialog = ref(false)
const campaignForm = ref({
  name: '', type: '新客获客', status: '草稿',
  start: Date.now(), end: Date.now() + 7 * 86400000,
  budget: 2000, targetType: '自动标签', targetValue: '',
  content: '注册即送 50 积分',
  template: '新客礼包',
  targetSent: 0, targetOpened: 0, targetUsed: 0, targetRoi: 2.0
})

const openCreate = () => {
  campaignForm.value = {
    name: '', type: '新客获客', status: '草稿',
    start: Date.now(), end: Date.now() + 7 * 86400000,
    budget: 2000, targetType: '自动标签', targetValue: '',
    content: '注册即送 50 积分',
    template: '新客礼包',
    targetSent: 0, targetOpened: 0, targetUsed: 0, targetRoi: 2.0
  }
  createDialog.value = true
}

const campaignTemplates = [
  { name: '新客礼包', desc: '注册即送积分 + 首次用电折扣券' },
  { name: '满减券', desc: '月消费满额立减' },
  { name: '兑换码', desc: '积分兑换专属权益' },
  { name: '专属服务', desc: '优先客服 / 免费换绑 / 礼品卡' },
  { name: '唤醒奖励', desc: '沉睡客户连续用电达标送积分' }
]

const submitCampaign = () => {
  if (!campaignForm.value.name) return ElMessage.warning('请填写活动名')
  campaigns.unshift({
    id: 'cp' + Date.now(),
    ...campaignForm.value,
    totalSent: Math.round(customers.length * 0.1),
    totalOpened: Math.round(customers.length * 0.05),
    totalUsed: Math.round(customers.length * 0.02),
    roi: 0,
    costUsed: 0
  })
  ElMessage.success('活动已创建')
  createDialog.value = false
}

const startCampaign = (row) => {
  ElMessageBox.confirm(`确定启动活动「${row.name}」？`, '提示', { type: 'warning' }).then(() => {
    row.status = '进行中'
    row.start = Date.now()
    ElMessage.success('活动已启动')
  }).catch(() => {})
}
const endCampaign = (row) => {
  ElMessageBox.confirm(`确定提前结束活动「${row.name}」？`, '提示', { type: 'warning' }).then(() => {
    row.status = '已结束'
    row.end = Date.now()
    ElMessage.success('活动已结束')
  }).catch(() => {})
}

/* ---------- ECharts 效果看板 ---------- */
let trendChart = null, typeChart = null
const trendRef = ref(null), typeRef = ref(null)

const trendOption = computed(() => {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['发送量', '打开量', '核销量'], bottom: 0 },
    grid: { left: 50, right: 20, top: 30, bottom: 50 },
    xAxis: { type: 'category', data: days, axisLine: { lineStyle: { color: '#d1d5db' } } },
    yAxis: { type: 'value', axisLine: { show: false }, splitLine: { lineStyle: { color: '#f3f4f6' } } },
    series: [
      { name: '发送量', type: 'line', smooth: true, data: [120, 145, 132, 168, 178, 156, 142], lineStyle: { color: '#409eff' }, itemStyle: { color: '#409eff' }, areaStyle: { color: 'rgba(64,158,255,.15)' } },
      { name: '打开量', type: 'line', smooth: true, data: [68, 82, 75, 98, 105, 92, 84], lineStyle: { color: '#67c23a' }, itemStyle: { color: '#67c23a' }, areaStyle: { color: 'rgba(103,194,58,.15)' } },
      { name: '核销量', type: 'line', smooth: true, data: [28, 36, 32, 45, 52, 40, 34], lineStyle: { color: '#e6a23c' }, itemStyle: { color: '#e6a23c' }, areaStyle: { color: 'rgba(230,162,60,.15)' } }
    ]
  }
})

const typeOption = computed(() => {
  const typeStats = {}
  campaigns.forEach(c => { typeStats[c.type] = (typeStats[c.type] || 0) + 1 })
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 80, right: 20, top: 20, bottom: 30 },
    color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c'],
    xAxis: { type: 'value', axisLine: { show: false }, splitLine: { lineStyle: { color: '#f3f4f6' } } },
    yAxis: { type: 'category', data: Object.keys(typeStats), axisLine: { lineStyle: { color: '#d1d5db' } } },
    series: [{
      type: 'bar', barWidth: 28,
      data: Object.values(typeStats),
      itemStyle: { borderRadius: [0, 6, 6, 0] },
      label: { show: true, position: 'right', formatter: '{c}个活动' }
    }]
  }
})

const resizeCharts = () => { trendChart?.resize(); typeChart?.resize() }
watch([trendOption, typeOption], () => {
  nextTick(() => {
    trendChart?.setOption(trendOption.value)
    typeChart?.setOption(typeOption.value)
  })
})

onMounted(() => {
  nextTick(() => {
    if (trendRef.value) trendChart = echarts.init(trendRef.value)
    if (typeRef.value) typeChart = echarts.init(typeRef.value)
    trendChart?.setOption(trendOption.value)
    typeChart?.setOption(typeOption.value)
  })
  window.addEventListener('resize', resizeCharts)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeCharts)
  trendChart?.dispose()
  typeChart?.dispose()
})

/* ---------- 工具 ---------- */
const formatDate = (ts) => {
  if (!ts) return '-'
  const d = new Date(ts)
  return `${d.getMonth()+1}/${d.getDate()}`
}
const statusTag = (s) => ({ '进行中': 'success', '已结束': 'info', '草稿': 'warning' }[s] || 'info')
const typeTag = (t) => ({ '新客获客': 'success', '唤醒': 'warning', '增值': 'primary', '拉活': '' }[t] || '')
const openRate = (c) => c.totalSent ? ((c.totalOpened / c.totalSent) * 100).toFixed(1) + '%' : '-'
const useRate = (c) => c.totalOpened ? ((c.totalUsed / c.totalOpened) * 100).toFixed(1) + '%' : '-'
</script>

<template>
<div class="zg-campaign">

  <!-- 顶部操作 + 筛选 -->
  <el-card shadow="hover" class="top-bar">
    <div class="top-content">
      <div>
        <div class="title">🎯 运营活动中心</div>
        <div class="subtitle">共 {{ campaigns.length }} 个活动 · 进行中 {{ campaigns.filter(c => c.status === '进行中').length }} 个</div>
      </div>
      <div class="actions">
        <el-select v-model="typeFilter" placeholder="活动类型" clearable style="width:120px">
          <el-option label="全部类型" value="全部" />
          <el-option label="新客获客" value="新客获客" />
          <el-option label="唤醒" value="唤醒" />
          <el-option label="增值" value="增值" />
          <el-option label="拉活" value="拉活" />
        </el-select>
        <el-select v-model="statusFilter" placeholder="状态" clearable style="width:120px">
          <el-option label="全部状态" value="全部" />
          <el-option label="进行中" value="进行中" />
          <el-option label="已结束" value="已结束" />
          <el-option label="草稿" value="草稿" />
        </el-select>
        <el-button type="primary" :icon="Plus" @click="openCreate">+ 创建活动</el-button>
      </div>
    </div>
  </el-card>

  <!-- 活动列表卡片 -->
  <div class="campaign-grid">
    <el-card v-for="row in filteredCampaigns" :key="row.id" class="cp-card" shadow="hover">
      <div class="cp-header">
        <div class="cp-info">
          <div class="cp-title">{{ row.name }}</div>
          <div class="cp-badges">
            <el-tag size="small" :type="typeTag(row.type)">{{ row.type }}</el-tag>
            <el-tag size="small" :type="statusTag(row.status)" effect="dark">{{ row.status }}</el-tag>
          </div>
        </div>
        <el-dropdown v-if="row.status !== '已结束'">
          <el-button link type="primary">更多 ▾</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-if="row.status === '草稿'" @click="startCampaign(row)">🚀 启动活动</el-dropdown-item>
              <el-dropdown-item v-if="row.status === '进行中'" @click="endCampaign(row)">⏹️ 结束活动</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
      <div class="cp-body">
        <div class="cp-content">📝 {{ row.content }}</div>
        <div class="cp-target">
          🎯 目标：{{ row.targetType }} · {{ row.targetValue }}
        </div>
      </div>
      <div class="cp-stats">
        <div class="cp-stat">
          <div class="num">{{ row.totalSent }}</div>
          <div class="lbl">发送量</div>
        </div>
        <div class="cp-stat">
          <div class="num">{{ openRate(row) }}</div>
          <div class="lbl">打开率</div>
        </div>
        <div class="cp-stat">
          <div class="num">{{ useRate(row) }}</div>
          <div class="lbl">核销率</div>
        </div>
        <div class="cp-stat">
          <div class="num highlight">{{ row.roi }}</div>
          <div class="lbl">ROI</div>
        </div>
      </div>
      <div class="cp-footer">
        <span>预算 ¥{{ row.budget }}</span>
        <span>{{ formatDate(row.start) }} ~ {{ formatDate(row.end) }}</span>
      </div>
    </el-card>
  </div>

  <!-- 效果看板 -->
  <div class="board-row">
    <el-card shadow="hover" class="chart-card">
      <template #header><span class="card-title">📈 近 7 天活动效果趋势</span></template>
      <div ref="trendRef" class="chart-box"></div>
    </el-card>
    <el-card shadow="hover" class="chart-card">
      <template #header><span class="card-title">📊 活动类型对比</span></template>
      <div ref="typeRef" class="chart-box"></div>
    </el-card>
  </div>

  <!-- ============ 创建活动 Dialog ============ -->
  <el-dialog v-model="createDialog" title="创建运营活动" width="720px" destroy-on-close>
    <el-form label-position="top">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="活动名称" required>
            <el-input v-model="campaignForm.name" placeholder="如：冬季暖心用电补贴" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="活动类型" required>
            <el-select v-model="campaignForm.type" style="width:100%">
              <el-option label="新客获客" value="新客获客" />
              <el-option label="唤醒（沉睡客户）" value="唤醒" />
              <el-option label="增值（高价值客）" value="增值" />
              <el-option label="拉活（活跃提升）" value="拉活" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="开始时间">
            <el-date-picker v-model="campaignForm.start" type="datetime" placeholder="选择开始时间" style="width:100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束时间">
            <el-date-picker v-model="campaignForm.end" type="datetime" placeholder="选择结束时间" style="width:100%" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="预算金额（元）">
            <el-input-number v-model="campaignForm.budget" :min="0" style="width:100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="目标人群类型">
            <el-select v-model="campaignForm.targetType" style="width:100%">
              <el-option label="自动标签" value="自动标签" />
              <el-option label="手工标签" value="手工标签" />
              <el-option label="积分范围" value="积分范围" />
              <el-option label="消费范围" value="消费范围" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="目标人群值">
        <el-select v-model="campaignForm.targetValue" filterable allow-create style="width:100%" placeholder="选择或输入目标标签/范围">
          <el-option v-for="t in tagLibrary" :key="t.id" :label="t.name" :value="t.name" />
        </el-select>
      </el-form-item>
      <el-form-item label="活动内容模板">
        <div class="template-grid">
          <div v-for="tpl in campaignTemplates" :key="tpl.name" class="tpl-item"
            :class="{ active: campaignForm.template === tpl.name }"
            @click="campaignForm.template = tpl.name; campaignForm.content = tpl.desc">
            <div class="tpl-name">{{ tpl.name }}</div>
            <div class="tpl-desc">{{ tpl.desc }}</div>
          </div>
        </div>
      </el-form-item>
      <el-form-item label="活动内容详情">
        <el-input v-model="campaignForm.content" type="textarea" :rows="2" placeholder="请填写活动具体规则" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="createDialog = false">取消</el-button>
      <el-button type="primary" @click="submitCampaign">创建为草稿</el-button>
    </template>
  </el-dialog>
</div>
</template>

<style lang="scss" scoped>
.zg-campaign {
  padding: 16px;
  background: linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
  min-height: 100vh;
  color: #1f2d3d;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.top-bar { border-radius: 10px; margin-bottom: 16px; }
.top-content { display: flex; justify-content: space-between; align-items: center; }
.title { font-size: 20px; font-weight: 700; }
.subtitle { font-size: 13px; color: #909399; margin-top: 4px; }
.actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }

/* ---- 活动卡片网格 ---- */
.campaign-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-bottom: 16px;
}
.cp-card { border-radius: 10px; transition: transform .2s; cursor: pointer;
  &:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,.08); }
}
.cp-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; }
.cp-title { font-size: 16px; font-weight: 700; margin-bottom: 6px; }
.cp-badges { display: flex; gap: 6px; }
.cp-body { margin-bottom: 12px; }
.cp-content { color: #606266; font-size: 13px; margin-bottom: 4px; }
.cp-target { font-size: 12px; color: #909399; }

.cp-stats {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;
  background: #f9fafb; border-radius: 8px; padding: 10px; margin-bottom: 10px;
}
.cp-stat {
  text-align: center;
  .num { font-size: 16px; font-weight: 700; color: #1f2937; }
  .lbl { font-size: 11px; color: #9ca3af; margin-top: 2px; }
  .highlight { color: #10b981; }
}
.cp-footer {
  display: flex; justify-content: space-between;
  font-size: 12px; color: #9ca3af; padding-top: 8px; border-top: 1px solid #f3f4f6;
}

/* ---- 效果看板 ---- */
.board-row { display: grid; grid-template-columns: 1.2fr 1fr; gap: 14px; }
.chart-card { border-radius: 10px; }
.chart-box { height: 280px; }
.card-title { font-weight: 700; font-size: 15px; }

/* ---- 模板选择 ---- */
.template-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
}
.tpl-item {
  border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px; cursor: pointer;
  transition: all .2s;
  &:hover { border-color: #409eff; }
  &.active { border-color: #409eff; background: #ecf5ff; box-shadow: 0 0 0 2px rgba(64,158,255,.2); }
  .tpl-name { font-weight: 600; font-size: 13px; margin-bottom: 4px; }
  .tpl-desc { font-size: 11px; color: #909399; }
}

@media (max-width: 1200px) {
  .campaign-grid { grid-template-columns: 1fr; }
  .board-row { grid-template-columns: 1fr; }
}
</style>
