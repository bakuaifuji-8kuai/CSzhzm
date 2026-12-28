// 力唯中天数智照明 · 杆桩运营 · 会员台账
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, ArrowUp, ArrowDown, Plus, User, Star } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import {
  customers, memberLevelConfig, CUSTOMER_LEVEL,
  adjustPoints, recalcLevel
} from '@/shared/stores/customerStore'

const router = useRouter()

/* ---------- 会员列表 ---------- */
const keyword = ref('')
const levelFilter = ref('')
const sortField = ref('totalAmount')
const sortOrder = ref('desc')

const sortedCustomers = computed(() => {
  let list = customers.filter(c => {
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      if (c.name.toLowerCase().indexOf(k) < 0 && c.id.toLowerCase().indexOf(k) < 0) return false
    }
    if (levelFilter.value && c.level !== levelFilter.value) return false
    return true
  })
  list = [...list].sort((a, b) => {
    let va = a[sortField.value], vb = b[sortField.value]
    if (sortField.value === 'points') { va = a.points; vb = b.points }
    if (sortField.value === 'layer') { va = ['高价值','活跃','沉睡','流失'].indexOf(a.layer); vb = ['高价值','活跃','沉睡','流失'].indexOf(b.layer) }
    if (sortField.value === 'rank') { va = a.totalAmount; vb = b.totalAmount }
    if (va < vb) return sortOrder.value === 'asc' ? -1 : 1
    if (va > vb) return sortOrder.value === 'asc' ? 1 : -1
    return 0
  })
  // 计算消费排名
  const ranked = [...customers].sort((a, b) => b.totalAmount - a.totalAmount)
  list.forEach(c => { c._rank = ranked.findIndex(r => r.id === c.id) + 1 })
  return list
})

/* ---------- 升级进度 ---------- */
const nextLevelInfo = (c) => {
  const sorted = [...memberLevelConfig].sort((a, b) => a.sort - b.sort)
  const curIdx = sorted.findIndex(l => l.level === c.level)
  if (curIdx >= sorted.length - 1) return { percent: 100, next: null, need: 0 }
  const cur = sorted[curIdx], next = sorted[curIdx + 1]
  const span = next.minPoints - cur.minPoints
  const done = c.points - cur.minPoints
  return {
    percent: Math.min(100, Math.round((done / span) * 100)),
    next: next.level,
    need: next.minPoints - c.points
  }
}

/* ---------- 等级升降历史（Mock） ---------- */
const levelHistory = ref([
  { time: '2026-10-15 10:23', customerId: 'C0004', customerName: '陈先生', from: '金卡', to: '钻石', reason: '积分达到 5000+', operator: '系统自动' },
  { time: '2026-10-10 14:12', customerId: 'B0002', customerName: '长沙先导物业', from: '银卡', to: '金卡', reason: '积分达到 2000+', operator: '系统自动' },
  { time: '2026-10-05 09:18', customerId: 'C0001', customerName: '王先生', from: '银卡', to: '金卡', reason: '积分达到 2000+', operator: '系统自动' },
  { time: '2026-09-28 16:45', customerId: 'B0001', customerName: '湖南建工集团', from: '金卡', to: '钻石', reason: '积分达到 5000+', operator: '运营管理员（手动调整）' },
  { time: '2026-09-20 11:30', customerId: 'C0006', customerName: '赵师傅（烧烤摊）', from: '普通', to: '银卡', reason: '积分达到 500+', operator: '系统自动' },
])

/* ---------- 批量升降级 Dialog ---------- */
const adjustDialog = ref(false)
const adjustForm = ref({
  mode: 'upgrade', targetLevel: '银卡', customerIds: [], reason: ''
})

const openAdjust = () => {
  adjustForm.value = { mode: 'upgrade', targetLevel: '银卡', customerIds: [], reason: '' }
  adjustDialog.value = true
}
const submitAdjust = () => {
  if (!adjustForm.value.customerIds.length) return ElMessage.warning('请选择客户')
  if (!adjustForm.value.reason) return ElMessage.warning('请填写调整原因')
  const targetCfg = memberLevelConfig.find(l => l.level === adjustForm.value.targetLevel)
  adjustForm.value.customerIds.forEach(id => {
    const c = customers.find(x => x.id === id)
    if (c && targetCfg) {
      // 手动调整积分使等级匹配
      if (adjustForm.value.mode === 'upgrade') {
        if (c.points < targetCfg.minPoints) {
          adjustPoints(id, targetCfg.minPoints - c.points, '人工升级', adjustForm.value.reason)
        }
      } else {
        // 降级
        const lowerCfg = [...memberLevelConfig].sort((a, b) => b.sort - a.sort).find(l => l.sort < targetCfg.sort)
        if (lowerCfg && c.points > lowerCfg.minPoints) {
          adjustPoints(id, lowerCfg.minPoints - c.points, '人工降级', adjustForm.value.reason)
        }
      }
      recalcLevel(id)
    }
  })
  levelHistory.value.unshift({
    time: new Date().toLocaleString(),
    customerId: '批量', customerName: `${adjustForm.value.customerIds.length}个客户`,
    from: '—', to: adjustForm.value.targetLevel,
    reason: adjustForm.value.reason, operator: '运营管理员（手动）'
  })
  ElMessage.success(`已调整 ${adjustForm.value.customerIds.length} 个客户等级`)
  adjustDialog.value = false
}

/* ---------- 积分批量调整 Dialog ---------- */
const pointsDialog = ref(false)
const pointsForm = ref({ customerIds: [], delta: 0, detail: '' })
const openPoints = () => { pointsForm.value = { customerIds: [], delta: 0, detail: '' }; pointsDialog.value = true }
const submitPoints = () => {
  if (!pointsForm.value.customerIds.length) return ElMessage.warning('请选择客户')
  if (!pointsForm.value.delta) return ElMessage.warning('请填写积分调整值')
  pointsForm.value.customerIds.forEach(id => {
    adjustPoints(id, Number(pointsForm.value.delta), '批量调整', pointsForm.value.detail || '运营批量调整')
    recalcLevel(id)
  })
  ElMessage.success(`已为 ${pointsForm.value.customerIds.length} 个客户调整积分 ${pointsForm.value.delta > 0 ? '+' : ''}${pointsForm.value.delta}`)
  pointsDialog.value = false
}

/* ---------- ECharts ---------- */
let chart = null
const chartRef = ref(null)
const chartOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 50, right: 20, top: 20, bottom: 30 },
  color: ['#9ca3af', '#60a5fa', '#f59e0b', '#f43f5e'],
  xAxis: { type: 'category', data: CUSTOMER_LEVEL, axisLine: { lineStyle: { color: '#d1d5db' } } },
  yAxis: { type: 'value', name: '人数', axisLine: { show: false }, splitLine: { lineStyle: { color: '#f3f4f6' } } },
  series: [{
    type: 'bar', barWidth: 50,
    data: CUSTOMER_LEVEL.map(l => customers.filter(c => c.level === l).length),
    itemStyle: { borderRadius: [6, 6, 0, 0] },
    label: { show: true, position: 'top', formatter: '{c}人' }
  }]
}))
const resizeChart = () => chart?.resize()
watch(chartOption, () => { nextTick(() => chart?.setOption(chartOption.value)) })

onMounted(() => {
  nextTick(() => { if (chartRef.value) { chart = echarts.init(chartRef.value); chart.setOption(chartOption.value) } })
  window.addEventListener('resize', resizeChart)
})
onBeforeUnmount(() => { window.removeEventListener('resize', resizeChart); chart?.dispose() })

/* ---------- 工具 ---------- */
const levelTagType = (lv) => ({ '普通': 'info', '银卡': '', '金卡': 'warning', '钻石': 'danger' }[lv] || 'info')
const layerTagType = (l) => ({ '高价值': 'danger', '活跃': 'success', '沉睡': 'warning', '流失': 'info' }[l] || 'info')
const goDetail = (row) => router.push({ path: '/poleBiz/customerDetail', query: { id: row.id } })
</script>

<template>
<div class="zg-member-ledger">

  <!-- 顶部图表 -->
  <el-card shadow="hover" class="chart-card">
    <template #header><span class="card-title">📊 当前会员等级分布</span></template>
    <div ref="chartRef" class="chart-box"></div>
  </el-card>

  <!-- 操作条 -->
  <div class="action-bar">
    <div class="filters">
      <el-input v-model="keyword" placeholder="搜索客户" clearable style="width:180px" />
      <el-select v-model="levelFilter" placeholder="会员等级" clearable style="width:130px">
        <el-option v-for="lv in CUSTOMER_LEVEL" :key="lv" :label="lv" :value="lv" />
      </el-select>
      <el-select v-model="sortField" style="width:130px">
        <el-option label="按消费排名" value="totalAmount" />
        <el-option label="按积分" value="points" />
        <el-option label="按等级" value="level" />
      </el-select>
      <el-button link type="primary" @click="sortOrder = sortOrder === 'desc' ? 'asc' : 'desc'">
        {{ sortOrder === 'desc' ? '↓ 降序' : '↑ 升序' }}
      </el-button>
    </div>
    <div class="btns">
      <el-button type="warning" :icon="Plus" @click="openPoints">批量积分调整</el-button>
      <el-button type="primary" :icon="Star" @click="openAdjust">批量升降级</el-button>
    </div>
  </div>

  <!-- 会员列表 -->
  <el-card shadow="hover" class="list-card">
    <el-table :data="sortedCustomers" stripe border>
      <el-table-column label="排名" width="80" align="center">
        <template #default="{ row }">
          <el-tag v-if="row._rank <= 3" :type="'danger'" effect="dark" round>TOP{{ row._rank }}</el-tag>
          <span v-else class="rank-num">#{{ row._rank }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="id" label="客户ID" width="100" />
      <el-table-column label="客户名称" min-width="160">
        <template #default="{ row }">
          <el-link type="primary" @click="goDetail(row)">{{ row.name }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="等级" width="100">
        <template #default="{ row }">
          <el-tag :type="levelTagType(row.level)" effect="dark">{{ row.level }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="积分余额" width="100" align="right">
        <template #default="{ row }"><b>{{ row.points.toLocaleString() }}</b></template>
      </el-table-column>
      <el-table-column label="升级进度" width="220">
        <template #default="{ row }">
          <div class="progress-wrap">
            <el-progress :percentage="nextLevelInfo(row).percent" :stroke-width="10"
              :color="nextLevelInfo(row).next ? '#409eff' : '#10b981'" />
            <span v-if="nextLevelInfo(row).next" class="progress-text">
              距 {{ nextLevelInfo(row).next }} 还差 {{ nextLevelInfo(row).need }} 分
            </span>
            <span v-else class="progress-text max">已是最高等级 🎉</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="分层" width="100">
        <template #default="{ row }">
          <el-tag :type="layerTagType(row.layer)" size="small">{{ row.layer }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="累计消费" width="130" align="right">
        <template #default="{ row }"><b class="money">¥{{ row.totalAmount.toLocaleString() }}</b></template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" :icon="View" @click="goDetail(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-card>

  <!-- 等级升降历史 -->
  <el-card shadow="hover" class="history-card">
    <template #header><span class="card-title">📜 等级升降历史（最近 {{ levelHistory.length }} 条）</span></template>
    <el-table :data="levelHistory" stripe max-height="360">
      <el-table-column prop="time" label="时间" width="170" />
      <el-table-column prop="customerId" label="客户ID" width="110" />
      <el-table-column prop="customerName" label="客户名称" width="180" />
      <el-table-column label="等级变化" width="160">
        <template #default="{ row }">
          <span class="level-change">
            <el-tag size="small" type="info">{{ row.from }}</el-tag>
            <el-icon class="arrow" :size="16"><ArrowUp v-if="row.to !== row.from && row.from !== '—'" /><ArrowDown v-else /></el-icon>
            <el-tag size="small" :type="row.to === '钻石' || row.to === '金卡' ? 'warning' : ''">{{ row.to }}</el-tag>
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="reason" label="原因" />
      <el-table-column prop="operator" label="操作人" width="180" />
    </el-table>
  </el-card>

  <!-- ============ 批量升降级 Dialog ============ -->
  <el-dialog v-model="adjustDialog" title="批量会员等级调整" width="580px" destroy-on-close>
    <el-form label-position="top">
      <el-form-item label="调整方向" required>
        <el-radio-group v-model="adjustForm.mode">
          <el-radio value="upgrade">⬆️ 升级</el-radio>
          <el-radio value="downgrade">⬇️ 降级</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="目标等级" required>
        <el-select v-model="adjustForm.targetLevel" style="width:100%">
          <el-option v-for="lv in CUSTOMER_LEVEL" :key="lv" :label="lv" :value="lv" />
        </el-select>
      </el-form-item>
      <el-form-item label="目标客户（多选）" required>
        <el-select v-model="adjustForm.customerIds" multiple filterable placeholder="请选择客户" style="width:100%">
          <el-option v-for="c in customers" :key="c.id" :label="`${c.id} - ${c.name} (${c.level})`" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="调整原因" required>
        <el-input v-model="adjustForm.reason" type="textarea" :rows="2" placeholder="请填写手动调整原因（将记录到操作日志）" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="adjustDialog = false">取消</el-button>
      <el-button type="primary" @click="submitAdjust">确认调整</el-button>
    </template>
  </el-dialog>

  <!-- ============ 积分批量调整 Dialog ============ -->
  <el-dialog v-model="pointsDialog" title="批量积分调整" width="520px" destroy-on-close>
    <el-form label-position="top">
      <el-form-item label="目标客户（多选）" required>
        <el-select v-model="pointsForm.customerIds" multiple filterable placeholder="请选择客户" style="width:100%">
          <el-option v-for="c in customers" :key="c.id" :label="`${c.id} - ${c.name} (${c.points}分)`" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="积分变动值" required>
        <el-input-number v-model="pointsForm.delta" :min="-99999" :max="99999" style="width:100%" />
        <div class="form-tip">正数加分，负数扣分；调整后自动重算会员等级</div>
      </el-form-item>
      <el-form-item label="说明">
        <el-input v-model="pointsForm.detail" placeholder="如：周年庆批量发放 / 投诉扣分补偿" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="pointsDialog = false">取消</el-button>
      <el-button type="primary" @click="submitPoints">确认调整</el-button>
    </template>
  </el-dialog>
</div>
</template>

<style lang="scss" scoped>
.zg-member-ledger {
  padding: 16px;
  background: linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
  min-height: 100vh;
  color: #1f2d3d;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.chart-card { border-radius: 10px; margin-bottom: 16px; }
.chart-box { height: 260px; }
.card-title { font-weight: 700; font-size: 15px; }

.action-bar {
  display: flex; justify-content: space-between; align-items: center;
  background: #fff; border-radius: 10px; padding: 14px 18px; margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,.04);
}
.filters { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
.btns { display: flex; gap: 10px; }

.list-card, .history-card { border-radius: 10px; margin-bottom: 16px; }

.rank-num { color: #9ca3af; font-weight: 600; }
.progress-wrap { min-width: 180px; }
.progress-text { font-size: 12px; color: #909399; display: block; margin-top: 4px; }
.progress-text.max { color: #10b981; }
.money { color: #ef4444; }

.level-change {
  display: inline-flex; align-items: center; gap: 6px;
  .arrow { color: #60a5fa; margin: 0 4px; }
}

.form-tip { font-size: 12px; color: #909399; margin-top: 4px; display: block; }
</style>
