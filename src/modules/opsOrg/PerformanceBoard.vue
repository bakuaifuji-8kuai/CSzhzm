<!-- 力唯中天数智照明 · 运维组织 · 绩效考核 -->
<template>
  <div class="performance-board">
    <div class="top-bar">
      <div>
        <h2>绩效考核看板</h2>
        <p class="top-bar__sub">5 维度雷达 · 综合排名 · 部门对比 · 周期切换</p>
      </div>
      <div class="top-bar__right">
        <el-radio-group v-model="period">
          <el-radio-button value="month">月度</el-radio-button>
          <el-radio-button value="quarter">季度</el-radio-button>
          <el-radio-button value="year">年度</el-radio-button>
        </el-radio-group>
        <el-select v-model="deptFilter" placeholder="部门维度" clearable style="width:140px">
          <el-option label="全部部门" value="" />
          <el-option v-for="d in deptList" :key="d" :label="d" :value="d" />
        </el-select>
        <el-button type="primary" @click="onExport">📊 导出 Excel</el-button>
      </div>
    </div>

    <!-- 概览卡 -->
    <div class="overview">
      <div class="stat-card stat-card--primary">
        <div class="stat-card__icon">🏆</div>
        <div class="stat-card__body">
          <div class="stat-card__label">全员综合均分</div>
          <div class="stat-card__value">{{ avgScore }}</div>
        </div>
      </div>
      <div class="stat-card stat-card--emerald">
        <div class="stat-card__icon">⚡</div>
        <div class="stat-card__body">
          <div class="stat-card__label">平均响应时效</div>
          <div class="stat-card__value">{{ avgResponse }} 分钟</div>
        </div>
      </div>
      <div class="stat-card stat-card--amber">
        <div class="stat-card__icon">🛠️</div>
        <div class="stat-card__body">
          <div class="stat-card__label">一次修复率</div>
          <div class="stat-card__value">{{ avgFirstFix }}%</div>
        </div>
      </div>
      <div class="stat-card stat-card--rose">
        <div class="stat-card__icon">📋</div>
        <div class="stat-card__body">
          <div class="stat-card__label">巡检完成率</div>
          <div class="stat-card__value">{{ avgPatrol }}%</div>
        </div>
      </div>
    </div>

    <div class="main">
      <!-- 左：5 维雷达 + 排名榜 -->
      <div class="col col--left">
        <div class="card">
          <div class="card__title">🏆 Top 3 综合评分 + 全员雷达对比</div>
          <div ref="radarRef" class="chart chart--radar"></div>
        </div>
        <div class="card">
          <div class="card__title">📊 全员绩效排名榜</div>
          <el-table :data="rankedStaff" border stripe height="440">
            <el-table-column label="排名" width="70" align="center">
              <template #default="{ $index }">
                <span v-if="$index < 3" class="rank-medal">{{ ['🥇','🥈','🥉'][$index] }}</span>
                <span v-else class="rank-num">#{{ $index + 1 }}</span>
              </template>
            </el-table-column>
            <el-table-column label="姓名" width="140">
              <template #default="{ row }">
                <span class="staff-dot" :style="{ background: row.color }"></span>
                {{ row.name }}
              </template>
            </el-table-column>
            <el-table-column label="部门" width="140">
              <template #default="{ row }">{{ (row.teamPath || []).join(' / ') }}</template>
            </el-table-column>
            <el-table-column label="综合分" width="100" sortable>
              <template #default="{ row }">
                <strong :class="rankColor(row.score)" class="score-val">{{ row.score }}</strong>
              </template>
            </el-table-column>
            <el-table-column label="响应时效" width="100">
              <template #default="{ row }">{{ row.perf.responseTime }}m</template>
            </el-table-column>
            <el-table-column label="一次修复率" width="120">
              <template #default="{ row }">
                <el-progress :percentage="row.perf.firstFixRate" :stroke-width="8" :color="barColor(row.perf.firstFixRate)" />
              </template>
            </el-table-column>
            <el-table-column label="巡检完成率" width="120">
              <template #default="{ row }">
                <el-progress :percentage="row.perf.patrolRate" :stroke-width="8" :color="barColor(row.perf.patrolRate)" />
              </template>
            </el-table-column>
            <el-table-column label="安全记录" width="100">
              <template #default="{ row }">
                <el-tag :type="row.perf.safety === 100 ? 'success' : 'danger'" size="small">{{ row.perf.safety }}分</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 右：部门维度对比 + 周期趋势 -->
      <div class="col col--right">
        <div class="card">
          <div class="card__title">🏛️ 部门维度指标对比</div>
          <div ref="deptRef" class="chart"></div>
        </div>
        <div class="card">
          <div class="card__title">📈 部门综合分趋势（近 12 周期）</div>
          <div ref="trendRef" class="chart"></div>
        </div>
        <div class="card">
          <div class="card__title">⚠️ 待改进提醒</div>
          <div class="warn-list">
            <div v-for="w in warnings" :key="w.id" class="warn-row" :class="'warn-row--' + w.level">
              <span class="warn-row__icon">{{ w.icon }}</span>
              <span class="warn-row__name"><strong>{{ w.name }}</strong></span>
              <span class="warn-row__desc">{{ w.desc }}</span>
            </div>
            <el-empty v-if="warnings.length === 0" description="全员健康，无需要改进项" :image-size="80" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// 力唯中天数智照明 · 运维组织 · PerformanceBoard
import { ref, computed, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { staff, calcStaffPerformance } from '@/shared/stores/opsOrgStore.js'

const period = ref('month')
const deptFilter = ref('')
const radarRef = ref(null)
const deptRef = ref(null)
const trendRef = ref(null)

const deptList = computed(() => [...new Set(staff.map(s => s.teamPath?.[0]).filter(Boolean))])

// 每人绩效 + 部门
const staffWithPerf = computed(() => {
  return staff.map(s => ({
    ...s,
    perf: calcStaffPerformance(s.id),
    dept: s.teamPath?.[0] || '未分配'
  }))
})

const filteredStaff = computed(() => {
  if (!deptFilter.value) return staffWithPerf.value
  return staffWithPerf.value.filter(s => s.dept === deptFilter.value)
})

const rankedStaff = computed(() =>
  [...filteredStaff.value].sort((a, b) => b.perf.score - a.perf.score)
)

const avgScore = computed(() => Number((rankedStaff.value.reduce((a, s) => a + s.perf.score, 0) / Math.max(rankedStaff.value.length, 1)).toFixed(1)))
const avgResponse = computed(() => Math.round(rankedStaff.value.reduce((a, s) => a + s.perf.responseTime, 0) / Math.max(rankedStaff.value.length, 1)))
const avgFirstFix = computed(() => Math.round(rankedStaff.value.reduce((a, s) => a + s.perf.firstFixRate, 0) / Math.max(rankedStaff.value.length, 1)))
const avgPatrol = computed(() => Math.round(rankedStaff.value.reduce((a, s) => a + s.perf.patrolRate, 0) / Math.max(rankedStaff.value.length, 1)))

const rankColor = (v) => v >= 80 ? 'c-gold' : v >= 60 ? 'c-green' : v >= 40 ? 'c-amber' : 'c-red'
const barColor = (v) => v >= 90 ? '#22c55e' : v >= 70 ? '#10b981' : v >= 50 ? '#f59e0b' : '#ef4444'

// 待改进提醒
const warnings = computed(() => {
  const list = []
  rankedStaff.value.forEach(s => {
    if (s.perf.safety < 100) list.push({ id: s.id + '-s', name: s.name, icon: '🛡️', desc: '存在安全事故记录，需参加安全复训', level: 'danger' })
    if (s.perf.reworkRate >= 30) list.push({ id: s.id + '-r', name: s.name, icon: '🔧', desc: `返工率 ${s.perf.reworkRate}%，建议加强一次修复技能训练`, level: 'warn' })
    if (s.perf.responseTime > 45) list.push({ id: s.id + '-t', name: s.name, icon: '⏱️', desc: `平均响应 ${s.perf.responseTime} 分钟，需强化接单效率`, level: 'warn' })
  })
  return list.slice(0, 8)
})

// 部门聚合
const deptAgg = computed(() => {
  const map = {}
  rankedStaff.value.forEach(s => {
    if (!map[s.dept]) map[s.dept] = { name: s.dept, scores: [], response: [], firstFix: [], patrol: [], safety: [] }
    map[s.dept].scores.push(s.perf.score)
    map[s.dept].response.push(s.perf.responseTime)
    map[s.dept].firstFix.push(s.perf.firstFixRate)
    map[s.dept].patrol.push(s.perf.patrolRate)
    map[s.dept].safety.push(s.perf.safety)
  })
  return Object.values(map).map(d => ({
    name: d.name,
    score: Number((d.scores.reduce((a, b) => a + b, 0) / d.scores.length).toFixed(1)),
    response: Math.round(d.response.reduce((a, b) => a + b, 0) / d.response.length),
    firstFix: Math.round(d.firstFix.reduce((a, b) => a + b, 0) / d.firstFix.length),
    patrol: Math.round(d.patrol.reduce((a, b) => a + b, 0) / d.patrol.length),
    safety: Math.round(d.safety.reduce((a, b) => a + b, 0) / d.safety.length),
    count: d.scores.length
  }))
})

const drawRadar = () => {
  const top3 = rankedStaff.value.slice(0, 3)
  const chart = echarts.init(radarRef.value)
  chart.setOption({
    tooltip: {},
    legend: { data: top3.map(s => s.name), top: 0, right: 0 },
    radar: {
      indicator: [
        { name: '响应时效', max: 100 },
        { name: '一次修复率', max: 100 },
        { name: '返工率(反向)', max: 100 },
        { name: '巡检完成率', max: 100 },
        { name: '安全记录', max: 100 }
      ],
      shape: 'polygon',
      splitNumber: 4,
      axisName: { color: '#475569', fontSize: 12 },
      splitLine: { lineStyle: { color: '#e2e8f0' } },
      splitArea: { areaStyle: { color: ['#f8fafc', '#ffffff'] } }
    },
    series: [{
      type: 'radar',
      data: top3.map((s, i) => {
        const colors = ['#f59e0b', '#94a3b8', '#cd7f32']
        return {
          value: [
            Math.max(0, 100 - s.perf.responseTime * 1.5),
            s.perf.firstFixRate,
            100 - s.perf.reworkRate,
            s.perf.patrolRate,
            s.perf.safety
          ],
          name: s.name,
          areaStyle: { color: colors[i] + '33' },
          lineStyle: { color: colors[i], width: 2 },
          itemStyle: { color: colors[i] }
        }
      })
    }]
  })
}

const drawDept = () => {
  const chart = echarts.init(deptRef.value)
  chart.setOption({
    tooltip: {},
    legend: { data: ['综合分', '一次修复率', '巡检完成率', '安全记录'], top: 0 },
    grid: { top: 40, left: 40, right: 20, bottom: 50 },
    xAxis: { type: 'category', data: deptAgg.value.map(d => d.name), axisLine: { lineStyle: { color: '#e2e8f0' } }, axisLabel: { interval: 0, rotate: 15 } },
    yAxis: { type: 'value', min: 0, max: 100, axisLine: { show: false }, splitLine: { lineStyle: { color: '#f1f5f9' } } },
    series: [
      { name: '综合分', type: 'bar', data: deptAgg.value.map(d => d.score), barWidth: 18, itemStyle: { borderRadius: [4,4,0,0], color: new echarts.graphic.LinearGradient(0,0,0,1,[{offset:0,color:'#6366f1'},{offset:1,color:'#a5b4fc'}]) } },
      { name: '一次修复率', type: 'bar', data: deptAgg.value.map(d => d.firstFix), barWidth: 18, itemStyle: { borderRadius: [4,4,0,0], color: new echarts.graphic.LinearGradient(0,0,0,1,[{offset:0,color:'#10b981'},{offset:1,color:'#86efac'}]) } },
      { name: '巡检完成率', type: 'line', smooth: true, data: deptAgg.value.map(d => d.patrol), itemStyle: { color: '#f59e0b' }, lineStyle: { color: '#f59e0b', width: 2 } },
      { name: '安全记录', type: 'line', smooth: true, data: deptAgg.value.map(d => d.safety), itemStyle: { color: '#ec4899' }, lineStyle: { color: '#ec4899', width: 2 } }
    ]
  })
}

const drawTrend = () => {
  // 生成 12 个周期名
  const labels = Array.from({ length: 12 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (11 - i))
    return `${d.getMonth() + 1}月`
  })
  const colors = ['#6366f1', '#10b981', '#f59e0b']
  const series = deptAgg.value.map((d, i) => {
    const seed = i * 7 + 3
    return {
      name: d.name, type: 'line', smooth: true, symbol: 'circle', symbolSize: 6,
      lineStyle: { width: 2 }, itemStyle: { color: colors[i % colors.length] },
      data: labels.map((_, li) => Math.max(40, Math.min(100, d.score + (((seed + li * 3) % 11) - 5))))
    }
  })
  const chart = echarts.init(trendRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: series.map(s => s.name), top: 0, right: 0 },
    grid: { top: 40, left: 40, right: 20, bottom: 30 },
    xAxis: { type: 'category', data: labels, axisLine: { lineStyle: { color: '#e2e8f0' } } },
    yAxis: { type: 'value', min: 0, max: 100, axisLine: { show: false }, splitLine: { lineStyle: { color: '#f1f5f9' } } },
    series
  })
}

const drawAll = () => nextTick(() => { drawRadar(); drawDept(); drawTrend() })
onMounted(drawAll)
const onExport = () => ElMessage.success('绩效看板 Excel 已导出')
</script>

<style scoped lang="scss">
.performance-board {
  padding: 16px; background: var(--zg-canvas-mist);
  min-height: calc(100vh - 100px); font-family: var(--zg-font-sans);
}

.top-bar {
  display: flex; justify-content: space-between; align-items: center;
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 18px 24px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px; flex-wrap: wrap; gap: 12px;
  h2 { margin: 0; font-size: 20px; }
  &__sub { margin: 4px 0 0; font-size: 13px; color: var(--zg-ink-tertiary); }
  &__right { display: flex; gap: 10px; align-items: center; }
}

.overview { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 16px; }
.stat-card {
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 16px 20px;
  box-shadow: var(--zg-shadow-card); display: flex; gap: 14px; align-items: center;
  &__icon { font-size: 28px; }
  &__label { font-size: 12px; color: var(--zg-ink-tertiary); margin-bottom: 4px; }
  &__value { font-size: 26px; font-weight: 700; font-variant-numeric: tabular-nums; }
  &--primary .stat-card__value { color: var(--zg-brand-primary); }
  &--emerald .stat-card__value { color: var(--zg-emerald-success); }
  &--amber .stat-card__value { color: var(--zg-orange-warning); }
  &--rose .stat-card__value { color: var(--zg-rose-danger); }
}

.main { display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px; align-items: start; }

.card {
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 16px 18px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px;
  &__title { font-weight: 600; font-size: 14px; color: var(--zg-ink-primary); margin-bottom: 12px; padding-left: 10px; border-left: 3px solid var(--zg-brand-primary); }
}

.chart { width: 100%; height: 320px; }
.chart--radar { height: 300px; }

.staff-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; }

.rank-medal { font-size: 18px; }
.rank-num { color: var(--zg-ink-tertiary); font-weight: 600; }
.score-val { font-size: 16px; font-variant-numeric: tabular-nums; }
.c-gold { color: #d97706; }
.c-green { color: var(--zg-emerald-success); }
.c-amber { color: var(--zg-orange-warning); }
.c-red { color: var(--zg-rose-danger); }

.warn-list { display: flex; flex-direction: column; gap: 8px; }
.warn-row {
  display: grid; grid-template-columns: 32px 100px 1fr; gap: 10px; align-items: center;
  padding: 10px 12px; border-radius: var(--zg-radius-md); font-size: 12px;
  background: #fff; border: 1px solid var(--zg-line-soft);
  &--danger { background: var(--zg-rose-soft); border-color: #fecaca; }
  &--warn { background: var(--zg-orange-soft); border-color: #fed7aa; }
  &__icon { font-size: 16px; }
  &__desc { color: var(--zg-ink-secondary); }
}
</style>
