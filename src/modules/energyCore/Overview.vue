<!-- 力唯中天数智照明 · 能耗专项 · Overview 能耗总览 -->
<template>
  <section class="zg-energy-overview">
    <header class="zg-energy__head">
      <div class="zg-energy__headline">
        <div class="zg-energy__sigil"><el-icon :size="22"><Coin /></el-icon></div>
        <div class="zg-energy__copy">
          <h1>能耗总览</h1>
          <p>全域照明 · 非照明 · 箱变层级用电态势一览，支撑月度节能复盘</p>
        </div>
      </div>
      <div class="zg-energy__cta">
        <el-button type="primary" :icon="Download" @click="onExportDaily">导出日报</el-button>
        <el-button :icon="Refresh" @click="refresh">刷新</el-button>
      </div>
    </header>

    <!-- 指标卡 -->
    <div class="zg-metrics">
      <div v-for="m in metrics" :key="m.label" class="zg-metrics__cell">
        <span class="zg-metrics__icon" :style="{ background: m.bg }">
          <el-icon :size="18"><component :is="m.icon" /></el-icon>
        </span>
        <div class="zg-metrics__body">
          <div class="zg-metrics__num">{{ m.value }}</div>
          <div class="zg-metrics__lbl">{{ m.label }}</div>
          <div v-if="m.trend" class="zg-metrics__trend" :class="m.trendType">
            <el-icon><component :is="m.trendType === 'up' ? 'Top' : 'Bottom'" /></el-icon>
            {{ m.trend }}
          </div>
        </div>
      </div>
    </div>

    <!-- 过滤工具栏 -->
    <div class="zg-filterband">
      <el-select v-model="filter.region" placeholder="全部区域" style="width: 160px">
        <el-option v-for="r in regions" :key="r" :label="r" :value="r" />
      </el-select>
      <el-select v-model="filter.time" placeholder="本月" style="width: 140px">
        <el-option label="今日" value="今日" />
        <el-option label="本周" value="本周" />
        <el-option label="本月" value="本月" />
        <el-option label="本季度" value="本季度" />
      </el-select>
      <el-input v-model="filter.keyword" placeholder="搜索箱变 / 回路" :prefix-icon="Search" style="width: 220px" clearable />
      <el-button type="primary" :icon="Search" @click="onQueryOverview">查询</el-button>
      <el-button :icon="Setting" @click="advOpen = true">高级筛选</el-button>
    </div>

    <!-- 图表 -->
    <div class="zg-energy__charts">
      <div class="zg-energy__chart-card">
        <div class="zg-energy__chart-head">
          <h3>区域能耗对比</h3>
          <div class="zg-energy__legend">
            <span class="dot dot--cyan"></span>照明
            <span class="dot dot--amber"></span>非照明
            <span class="dot dot--rose"></span>线损
          </div>
        </div>
        <v-chart class="zg-energy__echart" :option="regionBarOption" autoresize />
      </div>
      <div class="zg-energy__chart-card">
        <div class="zg-energy__chart-head">
          <h3>近 14 日日用电曲线</h3>
          <el-tag effect="plain" type="info">kWh</el-tag>
        </div>
        <v-chart class="zg-energy__echart" :option="dailyAreaOption" autoresize />
      </div>
    </div>

    <!-- 高级筛选弹窗 -->
    <el-dialog v-model="advOpen" title="高级筛选" width="460px" destroy-on-close>
      <el-form label-width="110px">
        <el-form-item label="展示用能类型">
          <el-checkbox-group v-model="advDraft.series">
            <el-checkbox v-for="s in allSeries" :key="s" :label="s" :value="s" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="当前区域筛选">
          <span class="text-slate-500">{{ filter.region || '全部区域' }} · {{ filter.time }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetAdv">重置</el-button>
        <el-button type="primary" @click="applyAdv">应用筛选</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { Coin, Download, Refresh, Search, Setting, Box, TrendCharts, Warning, Connection } from "@element-plus/icons-vue"
import { ElMessage } from 'element-plus'
import { downloadCsv, nowText } from './energyExport.js'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
use([CanvasRenderer, BarChart, LineChart, GridComponent, TooltipComponent, LegendComponent])

const regions = ['先导区', '岳麓区', '高新区', '望城区', '雨花区', '开福区']
const filter = reactive({ region: '', time: '本月', keyword: '' })

const metrics = ref([
  { label: '今日总用电', value: '86,432', icon: Connection, bg: 'linear-gradient(135deg,#06b6d4,#22d3ee)', trend: '较昨日 +3.2%', trendType: 'up' },
  { label: '本月累计', value: '2,134,580', icon: Box, bg: 'linear-gradient(135deg,#6366f1,#818cf8)', trend: '环比 +8.7%', trendType: 'up' },
  { label: '线损率', value: '7.8%', icon: TrendCharts, bg: 'linear-gradient(135deg,#f59e0b,#fbbf24)', trend: '较上月 -0.4pt', trendType: 'down' },
  { label: '异常事件', value: '14', icon: Warning, bg: 'linear-gradient(135deg,#ef4444,#f87171)', trend: '待处置 6', trendType: 'up' },
  { label: '在线箱变', value: '268 / 271', icon: Connection, bg: 'linear-gradient(135deg,#10b981,#34d399)', trend: '在线率 98.9%', trendType: 'up' }
])

const REGION_BOXES = {
  '先导区': '先导路箱变 1、先导路箱变 2',
  '岳麓区': '岳麓箱变 5、梅溪湖箱变 4',
  '高新区': '麓谷箱变 3、高新区箱变 G',
  '望城区': '望城区箱变 W',
  '雨花区': '雨花区箱变 Y',
  '开福区': '开福区箱变 K'
}
const REGION_DATA = {
  '先导区': { 照明: 320000, 非照明: 82000, 线损: 32000 },
  '岳麓区': { 照明: 280000, 非照明: 75000, 线损: 28500 },
  '高新区': { 照明: 410000, 非照明: 110000, 线损: 41000 },
  '望城区': { 照明: 195000, 非照明: 48000, 线损: 19600 },
  '雨花区': { 照明: 260000, 非照明: 68000, 线损: 26500 },
  '开福区': { 照明: 180000, 非照明: 42000, 线损: 18100 }
}

const allSeries = ['照明', '非照明', '线损']
const appliedKeyword = ref('')
const effectiveRegions = computed(() => regions.filter(r => {
  if (filter.region && r !== filter.region) return false
  const kw = appliedKeyword.value.trim()
  if (kw && !r.includes(kw) && !(REGION_BOXES[r] || '').includes(kw)) return false
  return true
}))

/* ---- 高级筛选 ---- */
const advOpen = ref(false)
const advDraft = ref({ series: [...allSeries] })
const advApplied = ref([...allSeries])

function applyAdv() {
  if (advDraft.value.series.length === 0) {
    ElMessage.warning('至少保留一个用能类型')
    return
  }
  advApplied.value = [...advDraft.value.series]
  advOpen.value = false
  ElMessage.success('高级筛选已应用：展示 ' + advApplied.value.join(' / '))
}
function resetAdv() {
  advDraft.value = { series: [...allSeries] }
  advApplied.value = [...allSeries]
  ElMessage.success('高级筛选已重置')
}

// 区域柱状图
const regionBarOption = computed(() => {
  const list = effectiveRegions.value
  const palette = { '照明': '#06b6d4', '非照明': '#f59e0b', '线损': '#ef4444' }
  const series = allSeries
    .filter(name => advApplied.value.includes(name))
    .map((name, idx, arr) => ({
      name,
      type: 'bar',
      stack: 'a',
      data: list.map(r => REGION_DATA[r]?.[name] ?? 0),
      itemStyle: { color: palette[name], borderRadius: idx === arr.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0] }
    }))
  return {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: { data: advApplied.value, top: 0 },
    grid: { left: 40, right: 20, bottom: 40, top: 36 },
    xAxis: { type: 'category', data: list },
    yAxis: { type: 'value', name: 'kWh', splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
    series
  }
})

// 日面积图
const refreshTick = ref(0)
const dailySeries = computed(() => {
  refreshTick.value
  const dates = Array.from({length: 14}, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    return `${d.getMonth()+1}/${d.getDate()}`
  })
  const data = dates.map(() => 80000 + Math.round(Math.random() * 20000))
  return { dates, data }
})
const dailyAreaOption = computed(() => {
  const { dates, data } = dailySeries.value
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 50, right: 20, bottom: 40, top: 20 },
    xAxis: { type: 'category', data: dates, boundaryGap: false },
    yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
    series: [{
      name: '日电量 kWh', type: 'line', smooth: true, areaStyle: { opacity: 0.25, color: '#06b6d4' },
      data, lineStyle: { color: '#06b6d4', width: 2 }, itemStyle: { color: '#06b6d4' }, showSymbol: false
    }]
  }
})

function refresh() {
  refreshTick.value += 1
  ElMessage.success(`数据已刷新（${nowText()}）`)
}

function onExportDaily() {
  const rows = []
  metrics.value.forEach(m => rows.push(['核心指标', m.label, m.value, m.trend || '']))
  effectiveRegions.value.forEach(r => {
    const d = REGION_DATA[r]
    rows.push(['区域能耗', r, d.照明 + d.非照明 + d.线损, `照明 ${d.照明} / 非照明 ${d.非照明} / 线损 ${d.线损} kWh`])
  })
  dailySeries.value.dates.forEach((dt, i) => rows.push(['日用电', dt, dailySeries.value.data[i], 'kWh']))
  downloadCsv(
    `今日能耗日报_${new Date().toISOString().slice(0, 10)}`,
    ['类别', '项目', '数值', '备注'],
    rows
  )
  ElMessage.success('今日能耗日报已导出')
}

function onQueryOverview() {
  appliedKeyword.value = filter.keyword
  ElMessage.success(`查询完成，命中 ${effectiveRegions.value.length} 个区域`)
}
</script>

<style lang="scss" scoped>
.zg-energy-overview {
  padding: var(--zg-space-6);
  background: var(--zg-gradient-surface);
  min-height: calc(100vh - 120px);
}
.zg-energy__head {
  display: flex; justify-content: space-between; align-items: center;
  padding-bottom: var(--zg-space-5); margin-bottom: var(--zg-space-4);
  border-bottom: 1px solid var(--zg-line-soft);
}
.zg-energy__sigil {
  width: 44px; height: 44px; border-radius: var(--zg-radius-md);
  background: linear-gradient(135deg, #06b6d4, #6366f1);
  color: #fff; display: flex; align-items: center; justify-content: center;
}
.zg-energy__headline { display: flex; gap: var(--zg-space-3); align-items: center; }
.zg-energy__copy h1 { margin: 0; font-size: var(--zg-text-display-md); font-weight: 700; }
.zg-energy__copy p { margin: 2px 0 0; font-size: var(--zg-text-body-sm); color: var(--zg-ink-tertiary); }

.zg-metrics {
  display: grid; grid-template-columns: repeat(5, 1fr); gap: var(--zg-space-4);
  margin-bottom: var(--zg-space-5);
}
.zg-metrics__cell {
  display: flex; gap: var(--zg-space-3); padding: var(--zg-space-4);
  background: var(--zg-surface-card); border: 1px solid var(--zg-line-soft);
  border-radius: var(--zg-radius-lg); box-shadow: var(--zg-shadow-card);
}
.zg-metrics__icon {
  width: 42px; height: 42px; border-radius: var(--zg-radius-md);
  display: flex; align-items: center; justify-content: center; color: #fff; flex-shrink: 0;
}
.zg-metrics__body { flex: 1; min-width: 0; }
.zg-metrics__num { font-size: 22px; font-weight: 800; font-family: var(--zg-font-mono); letter-spacing: -0.01em; }
.zg-metrics__lbl { font-size: 12px; color: var(--zg-ink-tertiary); margin-top: 2px; }
.zg-metrics__trend { font-size: 12px; margin-top: 4px; display: inline-flex; align-items: center; gap: 2px; font-weight: 600; }
.zg-metrics__trend.up { color: var(--zg-emerald-success); }
.zg-metrics__trend.down { color: #ef4444; }

.zg-filterband {
  display: flex; gap: 10px; align-items: center; flex-wrap: wrap;
  padding: var(--zg-space-3); background: var(--zg-surface-card);
  border: 1px solid var(--zg-line-soft); border-radius: var(--zg-radius-md);
  margin-bottom: var(--zg-space-4);
}

.zg-energy__charts { display: grid; grid-template-columns: 1fr 1fr; gap: var(--zg-space-4); }
.zg-energy__chart-card {
  background: var(--zg-surface-card); border: 1px solid var(--zg-line-soft);
  border-radius: var(--zg-radius-lg); padding: var(--zg-space-4);
}
.zg-energy__chart-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--zg-space-3); }
.zg-energy__chart-head h3 { margin: 0; font-size: var(--zg-text-body); font-weight: 600; }
.zg-energy__legend { display: flex; gap: 12px; font-size: 12px; color: var(--zg-ink-secondary); }
.dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; vertical-align: middle; }
.dot--cyan { background: #06b6d4; } .dot--amber { background: #f59e0b; } .dot--rose { background: #ef4444; }
.zg-energy__echart { height: 320px; width: 100%; }
</style>
