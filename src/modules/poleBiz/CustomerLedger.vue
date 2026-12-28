// 力唯中天数智照明 · 杆桩运营 · 客户台账总览
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { UserFilled, OfficeBuilding, Wallet, Search, Refresh, Plus, View, PriceTag, Promotion } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import {
  CUSTOMER_TYPE, CUSTOMER_LEVEL, CUSTOMER_LAYER,
  customers, customerStats, layerStats, levelStats, tagLibrary,
  addTag, removeTag
} from '@/shared/stores/customerStore'

const router = useRouter()

/* ---------- 统计卡 ---------- */
const statCards = computed(() => ([
  { label: '客户总数', value: customerStats.value.total, unit: '人', icon: 'UserFilled', bg: 'var(--zg-brand-gradient)' },
  { label: 'C端客户', value: customerStats.value.cCount, unit: '人', icon: 'UserFilled', bg: 'linear-gradient(135deg, #10b981, #34d399)' },
  { label: 'B端客户', value: customerStats.value.bCount, unit: '家', icon: 'OfficeBuilding', bg: 'linear-gradient(135deg, #6366f1, #818cf8)' },
  { label: '年消费总额', value: customerStats.value.totalAmount.toLocaleString(), unit: '元', icon: 'Wallet', bg: 'linear-gradient(135deg, #f59e0b, #fbbf24)' }
]))

/* ---------- 筛选 ---------- */
const activeTab = ref('all')
const keyword = ref('')
const levelFilter = ref('')
const tagFilter = ref('')
const layerFilter = ref('')

/* ---------- 过滤后客户列表 ---------- */
const filteredCustomers = computed(() => {
  return customers.filter(c => {
    if (activeTab.value === 'C' && c.type !== 'C') return false
    if (activeTab.value === 'B' && c.type !== 'B') return false
    if (keyword.value) {
      const k = keyword.value.toLowerCase()
      if (c.name.toLowerCase().indexOf(k) < 0 && c.id.toLowerCase().indexOf(k) < 0 &&
          (c.phone || '').toLowerCase().indexOf(k) < 0 && (c.creditCode || '').toLowerCase().indexOf(k) < 0) return false
    }
    if (levelFilter.value && c.level !== levelFilter.value) return false
    if (tagFilter.value && !c.tags.includes(tagFilter.value)) return false
    if (layerFilter.value && c.layer !== layerFilter.value) return false
    return true
  })
})

/* ---------- 分页 ---------- */
const pageSize = ref(8)
const currentPage = ref(1)
const pagedList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredCustomers.value.slice(start, start + pageSize.value)
})

watch([keyword, levelFilter, tagFilter, layerFilter, activeTab], () => { currentPage.value = 1 })

/* ---------- 客户详情跳转 ---------- */
const goDetail = (row) => {
  router.push({ path: '/poleBiz/customerDetail', query: { id: row.id } })
}

/* ---------- 标签操作 ---------- */
const tagDialogVisible = ref(false)
const currentRow = ref(null)
const openTagDialog = (row) => { currentRow.value = row; tagDialogVisible.value = true }
const addTagToCustomer = (tag) => {
  addTag(currentRow.value.id, tag)
  ElMessage.success(`已添加标签「${tag}」`)
}
const removeTagFromCustomer = (tag) => {
  removeTag(currentRow.value.id, tag)
  ElMessage.success(`已移除标签「${tag}」`)
}

/* ---------- 发起运营活动 ---------- */
const openCampaign = (row) => {
  ElMessage.info(`正在为「${row.name}」创建专属运营活动…`)
  router.push({ path: '/poleBiz/campaignCenter', query: { customerId: row.id } })
}

/* ---------- ECharts ---------- */
let layerChart = null, levelChart = null
const layerChartRef = ref(null)
const levelChartRef = ref(null)

const layerChartOption = computed(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
  legend: { bottom: 0, icon: 'circle' },
  color: ['#f59e0b', '#10b981', '#8b5cf6', '#ef4444'],
  series: [{
    name: '客户分层', type: 'pie', radius: ['45%', '70%'], center: ['50%', '45%'],
    label: { show: true, formatter: '{b}\n{d}%' },
    data: CUSTOMER_LAYER.map((l, i) => ({ value: layerStats.value[l], name: l }))
  }]
}))

const levelChartOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 50, right: 20, top: 20, bottom: 30 },
  color: ['#9ca3af', '#60a5fa', '#f59e0b', '#f43f5e'],
  xAxis: { type: 'category', data: CUSTOMER_LEVEL, axisLine: { lineStyle: { color: '#d1d5db' } } },
  yAxis: { type: 'value', axisLine: { show: false }, splitLine: { lineStyle: { color: '#f3f4f6' } } },
  series: [{
    type: 'bar', barWidth: 40,
    data: CUSTOMER_LEVEL.map(l => levelStats.value[l]),
    itemStyle: { borderRadius: [6, 6, 0, 0] },
    label: { show: true, position: 'top', formatter: '{c}人' }
  }]
}))

const initCharts = () => {
  if (layerChartRef.value) {
    layerChart = echarts.init(layerChartRef.value)
    layerChart.setOption(layerChartOption.value)
  }
  if (levelChartRef.value) {
    levelChart = echarts.init(levelChartRef.value)
    levelChart.setOption(levelChartOption.value)
  }
}
const resizeCharts = () => { layerChart?.resize(); levelChart?.resize() }
watch([layerChartOption, levelChartOption], () => {
  nextTick(() => {
    layerChart?.setOption(layerChartOption.value)
    levelChart?.setOption(levelChartOption.value)
  })
})

onMounted(() => { nextTick(initCharts); window.addEventListener('resize', resizeCharts) })
onBeforeUnmount(() => { window.removeEventListener('resize', resizeCharts); layerChart?.dispose(); levelChart?.dispose() })

/* ---------- 工具 ---------- */
const resetFilter = () => { keyword.value = ''; levelFilter.value = ''; tagFilter.value = ''; layerFilter.value = ''; activeTab.value = 'all' }
const formatTime = (ts) => {
  if (!ts) return '-'
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
const daysSince = (ts) => {
  if (!ts) return '-'
  return Math.floor((Date.now() - ts) / 86400000) + '天前'
}
const levelTagType = (lv) => ({ '普通': 'info', '银卡': '', '金卡': 'warning', '钻石': 'danger' }[lv] || 'info')
const layerTagType = (l) => ({ '高价值': 'danger', '活跃': 'success', '沉睡': 'warning', '流失': 'info' }[l] || 'info')
</script>

<template>
<div class="zg-ledger">

  <!-- ============ 顶部统计卡 ============ -->
  <div class="stat-row">
    <div class="stat-card" v-for="(s, i) in statCards" :key="i" :style="{ background: s.bg }">
      <div class="stat-icon">
        <el-icon :size="28"><component :is="s.icon" /></el-icon>
      </div>
      <div class="stat-info">
        <div class="stat-label">{{ s.label }}</div>
        <div class="stat-value">{{ s.value }}<span class="stat-unit">{{ s.unit }}</span></div>
      </div>
    </div>
  </div>

  <!-- ============ 图表区 ============ -->
  <div class="chart-row">
    <el-card class="chart-card" shadow="hover">
      <template #header><span class="card-title">📊 客户分层分布</span></template>
      <div ref="layerChartRef" class="chart-box"></div>
    </el-card>
    <el-card class="chart-card" shadow="hover">
      <template #header><span class="card-title">🏅 会员等级分布</span></template>
      <div ref="levelChartRef" class="chart-box"></div>
    </el-card>
  </div>

  <!-- ============ 筛选 + Tab + 表格 ============ -->
  <el-card class="table-card" shadow="hover">

    <div class="filter-bar">
      <el-tabs v-model="activeTab" class="tab-group">
        <el-tab-pane label="全部客户" name="all" />
        <el-tab-pane label="C端个人/个体户" name="C" />
        <el-tab-pane label="B端企业" name="B" />
      </el-tabs>
      <div class="filter-controls">
        <el-input v-model="keyword" placeholder="搜索ID/姓名/手机" :prefix-icon="Search" clearable style="width:200px" />
        <el-select v-model="levelFilter" placeholder="会员等级" clearable style="width:130px">
          <el-option v-for="lv in CUSTOMER_LEVEL" :key="lv" :label="lv" :value="lv" />
        </el-select>
        <el-select v-model="layerFilter" placeholder="客户分层" clearable style="width:130px">
          <el-option v-for="l in CUSTOMER_LAYER" :key="l" :label="l" :value="l" />
        </el-select>
        <el-select v-model="tagFilter" placeholder="标签筛选" clearable style="width:150px">
          <el-option v-for="t in tagLibrary" :key="t.id" :label="t.name" :value="t.name" />
        </el-select>
        <el-button :icon="Refresh" @click="resetFilter">重置</el-button>
      </div>
    </div>

    <el-table :data="pagedList" stripe border size="default">
      <el-table-column prop="id" label="客户ID" width="90" fixed />
      <el-table-column label="类型" width="110">
        <template #default="{ row }">
          <el-tag v-if="row.type === 'C'" type="success" size="small">C端</el-tag>
          <el-tag v-else type="primary" size="small">B端</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="姓名/企业名" min-width="180">
        <template #default="{ row }">
          <el-link type="primary" @click="goDetail(row)">{{ row.name }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="手机/信用代码" width="170">
        <template #default="{ row }">{{ row.phone || row.creditCode || '-' }}</template>
      </el-table-column>
      <el-table-column label="会员等级" width="100">
        <template #default="{ row }">
          <el-tag :type="levelTagType(row.level)" effect="dark" size="small">{{ row.level }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="points" label="当前积分" width="90" align="right">
        <template #default="{ row }"><b>{{ row.points }}</b></template>
      </el-table-column>
      <el-table-column label="标签" min-width="180">
        <template #default="{ row }">
          <el-tag v-for="t in row.tags" :key="t" size="small" style="margin:2px 4px 2px 0">{{ t }}</el-tag>
          <span v-if="!row.tags.length" class="muted">无</span>
        </template>
      </el-table-column>
      <el-table-column label="最近消费" width="110">
        <template #default="{ row }">{{ daysSince(row.lastOrderTime) }}</template>
      </el-table-column>
      <el-table-column label="累计消费" width="110" align="right">
        <template #default="{ row }"><b class="money">¥{{ row.totalAmount.toLocaleString() }}</b></template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" :icon="View" @click="goDetail(row)">详情</el-button>
          <el-button link type="primary" size="small" :icon="PriceTag" @click="openTagDialog(row)">打标签</el-button>
          <el-button link type="warning" size="small" :icon="Promotion" @click="openCampaign(row)">运营</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pager-wrap">
      <el-pagination background layout="total, sizes, prev, pager, next"
        :total="filteredCustomers.length" v-model:current-page="currentPage"
        v-model:page-size="pageSize" :page-sizes="[8, 12, 20]" />
    </div>
  </el-card>

  <!-- ============ 打标签 Dialog ============ -->
  <el-dialog v-model="tagDialogVisible" title="客户标签管理" width="480px" destroy-on-close>
    <div v-if="currentRow" class="tag-dialog-content">
      <div class="target">目标客户：<el-tag effect="dark">{{ currentRow.name }}</el-tag></div>
      <div class="section-title">当前标签</div>
      <div class="current-tags">
        <el-tag v-if="currentRow.tags.length === 0" type="info">暂无标签</el-tag>
        <el-tag v-for="t in currentRow.tags" :key="t" closable @close="removeTagFromCustomer(t)" class="current-tag">{{ t }}</el-tag>
      </div>
      <div class="section-title">从标签库选择添加</div>
      <div class="tag-pool">
        <el-button v-for="t in tagLibrary" :key="t.id" size="small" :type="currentRow.tags.includes(t.name) ? 'success' : 'default'"
          :disabled="currentRow.tags.includes(t.name)" @click="addTagToCustomer(t.name)"
          :style="{ borderColor: t.color, color: currentRow.tags.includes(t.name) ? '#fff' : t.color }">
          {{ t.name }}
        </el-button>
      </div>
    </div>
    <template #footer><el-button @click="tagDialogVisible = false">关闭</el-button></template>
  </el-dialog>
</div>
</template>

<style lang="scss" scoped>
.zg-ledger {
  padding: 16px;
  background: linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
  min-height: 100vh;
  color: #1f2d3d;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* ---- 统计卡 ---- */
.stat-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}
.stat-card {
  border-radius: 12px;
  padding: 20px 22px;
  color: #fff;
  display: flex;
  align-items: center;
  gap: 18px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.1);
  transition: transform .2s;
  cursor: pointer;
  &:hover { transform: translateY(-3px); }
  .stat-icon {
    width: 56px; height: 56px;
    border-radius: 12px;
    background: rgba(255,255,255,0.22);
    display: flex; align-items: center; justify-content: center;
  }
  .stat-label { font-size: 14px; opacity: .9; margin-bottom: 6px; }
  .stat-value { font-size: 28px; font-weight: 700; }
  .stat-unit { font-size: 13px; margin-left: 4px; opacity: .85; font-weight: 400; }
}

/* ---- 图表区 ---- */
.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 16px;
}
.chart-card { border-radius: 10px; }
.card-title { font-weight: 700; font-size: 15px; }
.chart-box { height: 280px; }

/* ---- 筛选 + Tab + 表格 ---- */
.table-card { border-radius: 10px; }
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 14px;
}
.filter-controls { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.tab-group {
  :deep(.el-tabs__item) { font-size: 14px; font-weight: 600; }
}
.pager-wrap { margin-top: 14px; display: flex; justify-content: flex-end; }
.money { color: #ef4444; }
.muted { color: #9ca3af; }

/* ---- 标签 Dialog ---- */
.tag-dialog-content {
  .target { margin-bottom: 14px; }
  .section-title { font-size: 13px; font-weight: 600; color: #606266; margin: 12px 0 8px; }
  .current-tags { display: flex; flex-wrap: wrap; gap: 6px; }
  .tag-pool { display: flex; flex-wrap: wrap; gap: 8px; }
}
.current-tag { cursor: pointer; }

@media (max-width: 1200px) {
  .stat-row { grid-template-columns: repeat(2, 1fr); }
  .chart-row { grid-template-columns: 1fr; }
}
</style>
