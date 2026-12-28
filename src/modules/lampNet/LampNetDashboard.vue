<!--
  力唯中天数智照明 · 智慧照明 · 快捷首页（参考系统「智慧照明 / 快捷首页」复刻）
  业务域：lampNet
  模块：设备总览 / 能耗总览 / 开关灯时间 / 告警总览 / 开关灯时间折线 / 亮灯率 / 故障分析
  数据：与灯具管理、GIS地图共用 lightingAssetStore 共享台账
-->
<template>
  <section class="zg-lh">
    <header class="zg-lh__head">
      <div class="zg-lh__headline">
        <div class="zg-lh__sigil"><el-icon :size="22"><Odometer /></el-icon></div>
        <div class="zg-lh__copy">
          <h1>快捷首页</h1>
          <p>智慧路灯项目 · 设备与运行总览（参考系统 智慧照明 / 快捷首页 复刻，数据为前端模拟）</p>
        </div>
      </div>
      <div class="zg-lh__headcta">
        <el-select v-model="project" size="default" style="width: 168px" @change="onProjectChange">
          <el-option label="力唯中天股份产业园" value="力唯中天股份产业园" />
          <el-option label="智慧路灯项目" value="智慧路灯项目" />
        </el-select>
        <el-button :icon="Refresh" @click="refresh">刷新</el-button>
      </div>
    </header>

    <!-- 第一行：设备总览 / 能耗总览 / 开关灯时间 -->
    <div class="zg-lh__row zg-lh__row--top">
      <div class="zg-lh__card">
        <div class="zg-lh__cardhead"><span class="zg-lh__cardtitle">设备总览</span></div>
        <div class="zg-lh__metrics zg-lh__metrics--3">
          <div v-for="d in deviceOverview" :key="d.label" class="zg-lh__metric">
            <div class="zg-lh__metric-ico" :class="`is-${d.tone}`"><el-icon :size="24"><component :is="d.icon" /></el-icon></div>
            <div class="zg-lh__metric-num">{{ d.value }}</div>
            <div class="zg-lh__metric-lbl">{{ d.label }}</div>
          </div>
        </div>
      </div>

      <div class="zg-lh__card">
        <div class="zg-lh__cardhead"><span class="zg-lh__cardtitle">能耗总览</span></div>
        <div class="zg-lh__metrics zg-lh__metrics--4">
          <div v-for="e in energyOverview" :key="e.label" class="zg-lh__metric">
            <div class="zg-lh__metric-ico is-energy"><el-icon :size="22"><Lightning /></el-icon></div>
            <div class="zg-lh__metric-num">{{ e.value }}</div>
            <div class="zg-lh__metric-lbl">{{ e.label }}<em>(kwh)</em></div>
          </div>
        </div>
      </div>

      <div class="zg-lh__card">
        <div class="zg-lh__cardhead"><span class="zg-lh__cardtitle">开关灯时间</span></div>
        <div class="zg-lh__metrics zg-lh__metrics--2">
          <div class="zg-lh__metric">
            <div class="zg-lh__metric-ico is-warn"><el-icon :size="22"><Sunrise /></el-icon></div>
            <div class="zg-lh__metric-num">{{ switchTime.open }}</div>
            <div class="zg-lh__metric-lbl">开灯时间</div>
          </div>
          <div class="zg-lh__metric">
            <div class="zg-lh__metric-ico is-info"><el-icon :size="22"><Sunset /></el-icon></div>
            <div class="zg-lh__metric-num">{{ switchTime.close }}</div>
            <div class="zg-lh__metric-lbl">关灯时间</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 第二行：告警总览 / 开关灯时间折线 -->
    <div class="zg-lh__row zg-lh__row--mid">
      <div class="zg-lh__card">
        <div class="zg-lh__cardhead">
          <span class="zg-lh__cardtitle">告警总览</span>
          <span class="zg-lh__cardaside">实时</span>
        </div>
        <div class="zg-lh__alarm">
          <div class="zg-lh__alarm-chart">
            <v-chart class="zg-lh__chart" :option="alarmOption" autoresize />
          </div>
          <ul class="zg-lh__alarm-legend">
            <li v-for="a in alarmOverview" :key="a.label">
              <i class="zg-lh__dot" :style="{ background: a.color }"></i>
              <span class="zg-lh__alarm-lbl">{{ a.label }}</span>
              <b class="zg-lh__alarm-val">{{ a.value }}</b>
            </li>
          </ul>
        </div>
      </div>

      <div class="zg-lh__card">
        <div class="zg-lh__cardhead">
          <span class="zg-lh__cardtitle">开关灯时间</span>
          <span class="zg-lh__cardaside">近 7 日</span>
        </div>
        <v-chart class="zg-lh__chart zg-lh__chart--tall" :option="switchTimeOption" autoresize />
      </div>
    </div>

    <!-- 第三行：亮灯率 / 故障分析 -->
    <div class="zg-lh__row zg-lh__row--bottom">
      <div class="zg-lh__card">
        <div class="zg-lh__cardhead">
          <span class="zg-lh__cardtitle">亮灯率</span>
          <el-select v-model="rateScope" size="small" style="width: 84px" @change="onRateScope">
            <el-option label="日" value="day" />
            <el-option label="周" value="week" />
            <el-option label="月" value="month" />
          </el-select>
        </div>
        <v-chart class="zg-lh__chart zg-lh__chart--tall" :option="rateOption" autoresize />
      </div>

      <div class="zg-lh__card">
        <div class="zg-lh__cardhead">
          <span class="zg-lh__cardtitle">故障分析</span>
          <div class="zg-lh__seg">
            <button :class="['zg-lh__segbtn', { 'is-on': faultScope === 'unhandled' }]" @click="faultScope = 'unhandled'">未处理</button>
            <button :class="['zg-lh__segbtn', { 'is-on': faultScope === 'handled' }]" @click="faultScope = 'handled'">已处理</button>
          </div>
        </div>
        <v-chart class="zg-lh__chart zg-lh__chart--tall" :option="faultOption" autoresize />
      </div>
    </div>
  </section>
</template>

<script setup>
/**
 * 智慧照明 · 快捷首页
 * 参考系统「智慧照明 / 快捷首页」复刻：设备总览 / 能耗总览 / 开关灯时间 / 告警总览 / 开关灯时间折线 / 亮灯率 / 故障分析
 */
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Odometer, Refresh, Lightning, Sunrise, Sunset, Location, Cpu, ReadingLamp } from '@element-plus/icons-vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { lampRows, poleRows } from '@/shared/stores/lightingAssetStore'

use([CanvasRenderer, BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent])

const project = ref('力唯中天股份产业园')
const switchTime = ref({ open: '18:51', close: '05:47' })

const deviceOverview = computed(() => {
  if (project.value === '智慧路灯项目') {
    return [
      { label: '灯杆数', value: 2, icon: Location, tone: 'primary' },
      { label: '控制器数', value: 6, icon: Cpu, tone: 'violet' },
      { label: '灯具数', value: 7, icon: ReadingLamp, tone: 'info' }
    ]
  }
  return [
    { label: '灯杆数', value: poleRows.length, icon: Location, tone: 'primary' },
    { label: '控制器数', value: 63, icon: Cpu, tone: 'violet' },
    { label: '灯具数', value: lampRows.length + 40, icon: ReadingLamp, tone: 'info' }
  ]
})

const energyOverview = computed(() => (
  project.value === '智慧路灯项目'
    ? [
        { label: '昨日能耗', value: '0' },
        { label: '本周能耗', value: '0' },
        { label: '本月能耗', value: '0' },
        { label: '年度能耗', value: '6' }
      ]
    : [
        { label: '昨日能耗', value: '18.44' },
        { label: '本周能耗', value: '128.44' },
        { label: '本月能耗', value: '1284.14' },
        { label: '年度能耗', value: '9865.30' }
      ]
))

const alarmOverview = computed(() => (
  project.value === '智慧路灯项目'
    ? [
        { label: '今日告警', value: 0, color: '#6366f1' },
        { label: '今日已恢复', value: 0, color: '#22c55e' },
        { label: '持续中告警', value: 5, color: '#ef4444' }
      ]
    : [
        { label: '今日告警', value: 1, color: '#6366f1' },
        { label: '今日已恢复', value: 0, color: '#22c55e' },
        { label: '持续中告警', value: 32, color: '#ef4444' }
      ]
))

const alarmOption = computed(() => ({
  color: ['#6366f1', '#22c55e', '#ef4444'],
  tooltip: { trigger: 'item' },
  series: [{
    type: 'pie',
    radius: ['58%', '80%'],
    center: ['50%', '50%'],
    label: { show: true, position: 'center', formatter: `{a|${alarmOverview.value[0].value}}\n{b|今日告警}`, rich: { a: { fontSize: 26, fontWeight: 700, color: '#1e293b', lineHeight: 34 }, b: { fontSize: 12, color: '#64748b' } } },
    itemStyle: { borderColor: '#fff', borderWidth: 2 },
    data: alarmOverview.value.map((a) => ({ name: a.label, value: a.value || 0.0001, realValue: a.value }))
  }]
}))

// ---- 开关灯时间折线（纵轴 0000-2400，横轴近 7 日） ----
const weekDates = ['04.28', '04.29', '04.30', '05.01', '05.02', '05.03', '05.04']
const openSeries = [1131, 1132, 1130, 1128, 1129, 1131, 1131] // 18:51 换算分钟
const closeSeries = [347, 347, 346, 345, 346, 347, 347] // 05:47 换算分钟

function fmtMin (m) {
  const h = String(Math.floor(m / 60)).padStart(2, '0')
  const mi = String(m % 60).padStart(2, '0')
  return `${h}:${mi}`
}

const switchTimeOption = computed(() => ({
  color: ['#6366f1', '#0ea5e9'],
  tooltip: { trigger: 'axis', valueFormatter: (v) => fmtMin(v) },
  legend: { top: 0, right: 8, textStyle: { color: '#475569', fontSize: 12 } },
  grid: { left: 56, right: 18, top: 34, bottom: 28 },
  xAxis: { type: 'category', data: weekDates, axisLine: { lineStyle: { color: '#cbd5e1' } }, axisLabel: { color: '#64748b', fontSize: 11 } },
  yAxis: {
    type: 'value', min: 0, max: 1440, interval: 360,
    axisLabel: { color: '#64748b', fontSize: 11, formatter: (v) => `${String(v / 60).padStart(2, '0')}00` },
    splitLine: { lineStyle: { type: 'dashed', color: '#e2e8f0' } }
  },
  series: [
    { name: '开灯', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, data: openSeries, lineStyle: { width: 2 } },
    { name: '关灯', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6, data: closeSeries, lineStyle: { width: 2 } }
  ]
}))

// ---- 亮灯率 ----
const rateScope = ref('day')
const rateData = {
  day: { x: ['05.28'], values: [97.6] },
  week: { x: ['05.22', '05.23', '05.24', '05.25', '05.26', '05.27', '05.28'], values: [96.2, 97.1, 98.4, 97.8, 98.0, 96.9, 97.6] },
  month: { x: ['第1周', '第2周', '第3周', '第4周'], values: [95.8, 96.9, 97.4, 97.6] }
}
const rateOption = computed(() => {
  const d = rateData[rateScope.value]
  return {
    color: ['#6366f1'],
    tooltip: { trigger: 'axis', valueFormatter: (v) => `${v}%` },
    legend: { show: false },
    grid: { left: 46, right: 18, top: 30, bottom: 28 },
    xAxis: { type: 'category', data: d.x, axisLine: { lineStyle: { color: '#cbd5e1' } }, axisLabel: { color: '#64748b', fontSize: 11 } },
    yAxis: { type: 'value', name: '亮灯率(%)', min: 92, max: 100, nameTextStyle: { color: '#64748b', fontSize: 11 }, axisLabel: { color: '#64748b', fontSize: 11 }, splitLine: { lineStyle: { type: 'dashed', color: '#e2e8f0' } } },
    series: [{
      name: '亮灯率', type: 'bar', barMaxWidth: 28, data: d.values,
      label: { show: true, position: 'top', formatter: '{c}%', fontSize: 11, color: '#475569' },
      itemStyle: { borderRadius: [6, 6, 0, 0], color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#6366f1' }, { offset: 1, color: '#a5b4fc' }] } }
    }]
  }
})
function onRateScope () {
  ElMessage.success(`亮灯率统计维度已切换为「${rateScope.value === 'day' ? '日' : rateScope.value === 'week' ? '周' : '月'}」`)
}

// ---- 故障分析 ----
const faultScope = ref('unhandled')
const faultData = {
  unhandled: [
    { name: '灯杆倾斜', value: 12 },
    { name: '离线告警', value: 28 },
    { name: '灯具调光异常', value: 8 },
    { name: '网络状态', value: 6 },
    { name: '负载空载', value: 4 },
    { name: '设备掉电告警', value: 5 }
  ],
  handled: [
    { name: '灯杆倾斜', value: 3 },
    { name: '离线告警', value: 15 },
    { name: '灯具调光异常', value: 6 },
    { name: '网络状态', value: 4 },
    { name: '负载空载', value: 2 },
    { name: '设备掉电告警', value: 7 }
  ]
}
const faultOption = computed(() => ({
  color: ['#6366f1', '#8b5cf6', '#0ea5e9', '#22c55e', '#f59e0b', '#ef4444'],
  tooltip: { trigger: 'item', formatter: '{b}：{c} 起（{d}%）' },
  legend: { type: 'scroll', bottom: 0, textStyle: { color: '#475569', fontSize: 11 } },
  series: [{
    type: 'pie',
    radius: ['28%', '66%'],
    center: ['50%', '44%'],
    itemStyle: { borderColor: '#fff', borderWidth: 2 },
    label: { color: '#475569', fontSize: 11, formatter: '{b}\n{c} 起' },
    data: faultData[faultScope.value]
  }]
}))

function onProjectChange () {
  switchTime.value = project.value === '智慧路灯项目' ? { open: '-', close: '-' } : { open: '18:51', close: '05:47' }
  ElMessage.success(`已切换项目：${project.value}`)
}
function refresh () {
  ElMessage.success(`快捷首页已刷新（${new Date().toLocaleTimeString('zh-CN', { hour12: false })}）`)
}
</script>

<style scoped lang="scss">
.zg-lh {
  padding: 20px 22px 28px;
  min-height: 100%;
  background: var(--zg-gradient-surface);
}
.zg-lh__head {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--zg-line-soft);
}
.zg-lh__headline { display: flex; align-items: center; gap: 12px; min-width: 0; }
.zg-lh__sigil {
  width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0;
  background: var(--zg-gradient-primary); color: #fff; display: grid; place-items: center;
  box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.5);
}
.zg-lh__copy h1 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-lh__copy p { margin: 3px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-lh__headcta { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }

.zg-lh__row { display: grid; gap: 14px; margin-bottom: 14px; }
.zg-lh__row--top { grid-template-columns: 1.15fr 1.5fr 0.85fr; }
.zg-lh__row--mid { grid-template-columns: 0.9fr 1.5fr; }
.zg-lh__row--bottom { grid-template-columns: 1fr 1fr; margin-bottom: 0; }

.zg-lh__card {
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px;
  box-shadow: var(--zg-shadow-card); padding: 14px 16px;
  transition: box-shadow 0.25s ease, transform 0.25s ease;
  &:hover { box-shadow: var(--zg-shadow-card-hover); transform: translateY(-1px); }
}
.zg-lh__cardhead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
.zg-lh__cardtitle { font-size: 14px; font-weight: 700; color: var(--zg-charcoal-ink); position: relative; padding-left: 10px; &::before { content: ''; position: absolute; left: 0; top: 50%; width: 4px; height: 14px; margin-top: -7px; border-radius: 2px; background: var(--zg-gradient-primary); } }
.zg-lh__cardaside { font-size: 12px; color: var(--zg-ink-tertiary); }

.zg-lh__metrics { display: grid; gap: 8px; }
.zg-lh__metrics--2 { grid-template-columns: repeat(2, 1fr); }
.zg-lh__metrics--3 { grid-template-columns: repeat(3, 1fr); }
.zg-lh__metrics--4 { grid-template-columns: repeat(4, 1fr); }
.zg-lh__metric { text-align: center; padding: 8px 4px 4px; }
.zg-lh__metric-ico {
  width: 46px; height: 46px; margin: 0 auto 8px; border-radius: 14px; display: grid; place-items: center;
  color: #6366f1; background: linear-gradient(140deg, #eef2ff, #e0e7ff);
  &.is-violet { color: #8b5cf6; background: linear-gradient(140deg, #f5f3ff, #ede9fe); }
  &.is-info { color: #0ea5e9; background: linear-gradient(140deg, #f0f9ff, #e0f2fe); }
  &.is-energy { color: #8b5cf6; background: linear-gradient(140deg, #f5f3ff, #ede9fe); }
  &.is-warn { color: #f59e0b; background: linear-gradient(140deg, #fffbeb, #fef3c7); }
}
.zg-lh__metric-num { font-size: 24px; font-weight: 700; color: var(--zg-charcoal-ink); line-height: 1.2; font-variant-numeric: tabular-nums; }
.zg-lh__metric-lbl { margin-top: 3px; font-size: 12px; color: var(--zg-ink-tertiary); em { font-style: normal; } }

.zg-lh__alarm { display: flex; align-items: center; gap: 10px; }
.zg-lh__alarm-chart { width: 170px; height: 170px; flex-shrink: 0; }
.zg-lh__alarm-legend { list-style: none; margin: 0; padding: 0; flex: 1; display: flex; flex-direction: column; gap: 16px; li { display: flex; align-items: center; gap: 8px; font-size: 13px; } }
.zg-lh__dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.zg-lh__alarm-lbl { color: var(--zg-steel-muted); flex: 1; }
.zg-lh__alarm-val { font-size: 18px; color: var(--zg-charcoal-ink); font-variant-numeric: tabular-nums; }

.zg-lh__chart { width: 100%; height: 170px; }
.zg-lh__chart--tall { height: 220px; }

.zg-lh__seg { display: inline-flex; border: 1px solid var(--zg-line-strong); border-radius: 8px; padding: 2px; background: #f8fafc; }
.zg-lh__segbtn {
  border: none; background: transparent; padding: 4px 12px; font-size: 12px; color: var(--zg-steel-muted);
  border-radius: 6px; cursor: pointer; transition: all 0.18s ease; font-family: inherit;
  &.is-on { background: var(--zg-gradient-primary); color: #fff; font-weight: 600; box-shadow: 0 2px 8px -2px rgba(99, 102, 241, 0.5); }
}

@media (max-width: 1360px) {
  .zg-lh__row--top { grid-template-columns: 1fr 1fr; }
  .zg-lh__row--mid, .zg-lh__row--bottom { grid-template-columns: 1fr; }
}
</style>
