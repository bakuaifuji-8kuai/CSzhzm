<!-- 力唯中天数智照明 · 运维组织 · 人员负载看板 -->
<template>
  <div class="load-board">
    <div class="top-bar">
      <div>
        <h2>员工工作量监控</h2>
        <p class="top-bar__sub">工作分布 · 超量告警 · 7 天趋势 · 派单自动检查</p>
      </div>
      <div class="top-bar__tags">
        <el-tag type="danger" effect="dark">严重超标 ≥3 人 {{ overloadCount }}</el-tag>
        <el-tag type="warning" effect="dark">工作量≥2 人 {{ warnCount }}</el-tag>
        <el-tag type="success" effect="dark">正常 {{ normalCount }}</el-tag>
      </div>
    </div>

    <div class="main">
      <!-- 左：热力图 -->
      <div class="col col--heat">
        <div class="card">
          <div class="card__title">班组员工工作量分布</div>
          <div ref="heatRef" class="chart chart--heat"></div>
          <div class="legend-row">
            <span class="lg">空闲</span>
            <span class="lg-bar lg-bar--idle"></span>
            <span class="lg-bar lg-bar--normal"></span>
            <span class="lg-bar lg-bar--warn"></span>
            <span class="lg-bar lg-bar--danger"></span>
            <span class="lg">严重超标</span>
          </div>
        </div>
      </div>

      <!-- 右：告警 + 补位 + 趋势 -->
      <div class="col col--info">
        <!-- 超负载告警 -->
        <div class="card">
          <div class="card__title">⚠️ 工作量超标告警</div>
          <div v-if="overloadList.length === 0" class="empty-tip">
            <el-alert type="success" :closable="false" title="全员工作量健康" show-icon />
          </div>
          <div v-else class="overload-list">
            <div v-for="s in overloadList" :key="s.id" class="overload-row">
              <div class="overload-row__head">
                <span class="staff-dot" :style="{ background: s.color }"></span>
                <span class="staff-name">{{ s.name }}</span>
                <span class="team-tag">{{ (s.teamPath || []).slice(-1)[0] }}</span>
                <el-tag type="danger" effect="dark" size="small">工作量 {{ s.load }}/3</el-tag>
              </div>
              <div class="overload-row__recs">
                <span class="recs-label">👤 推荐补位：</span>
                <span v-for="(rec, idx) in recommendBackup(s)" :key="rec.id" class="rec-chip">
                  {{ idx + 1 }}. {{ rec.name }}
                  <el-tag size="small" :type="rec.load === 0 ? 'success' : rec.load === 1 ? 'warning' : 'danger'">工作量 {{ rec.load }}</el-tag>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 负载趋势 -->
        <div class="card">
          <div class="card__title">近 7 天团队工作量趋势</div>
          <div ref="trendRef" class="chart"></div>
        </div>

        <!-- 派单校验规则 -->
        <div class="card">
          <div class="card__title">⚙️ 派单自动检查规则</div>
          <el-table :data="ruleTable" size="small" border>
            <el-table-column label="规则" prop="name" width="180" />
            <el-table-column label="当前值" prop="value" width="120" />
            <el-table-column label="阈值" prop="limit" width="120" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.pass ? 'success' : 'danger'" size="small">{{ row.pass ? '✓ 正常' : '✗ 阻断' }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <p class="tip">💡 DispatchBoard 派单时将自动触发此检查，不满足规则的人员会被过滤。</p>
        </div>
      </div>
    </div>

    <!-- 班组维度对比 -->
    <div class="card">
      <div class="card__title">班组平均工作量对比</div>
      <div ref="teamBarRef" class="chart chart--team-bar"></div>
    </div>
  </div>
</template>

<script setup>
// 力唯中天数智照明 · 运维组织 · LoadBoard
import { computed, onMounted, nextTick, ref } from 'vue'
import * as echarts from 'echarts'
import { staff, recommendStaff } from '@/shared/stores/opsOrgStore.js'

const heatRef = ref(null)
const trendRef = ref(null)
const teamBarRef = ref(null)

// 超负载人员
const overloadList = computed(() => staff.filter(s => s.load >= 3).sort((a, b) => b.load - a.load))
const overloadCount = computed(() => overloadList.value.length)
const warnCount = computed(() => staff.filter(s => s.load >= 2 && s.load < 3).length)
const normalCount = computed(() => staff.filter(s => s.load < 2).length)

// 推荐补位：从同班组中找空闲/低负载者
const recommendBackup = (s) => {
  const sameTeam = staff.filter(x => x.id !== s.id && (x.teamId === s.teamId || x.teamPath?.includes(s.teamPath?.[1])))
  if (sameTeam.length > 0) {
    return sameTeam.sort((a, b) => a.load - b.load).slice(0, 3)
  }
  return staff.filter(x => x.id !== s.id).sort((a, b) => a.load - b.load).slice(0, 3)
}

// 班组列表
const teamGroups = computed(() => {
  const map = {}
  staff.forEach(s => {
    const key = s.teamPath?.[1] || s.teamId
    if (!map[key]) map[key] = { name: key, members: [] }
    map[key].members.push(s)
  })
  return Object.values(map)
})

// 派单校验规则
const ruleTable = computed(() => [
  { name: '单员工工作量上限', value: `${Math.max(...staff.map(s => s.load))}/3`, limit: '≤ 3', pass: Math.max(...staff.map(s => s.load)) < 3 },
  { name: '待派单总量', value: '≥ 10', limit: '≤ 50', pass: true },
  { name: '团队可派单率', value: `${Math.round((staff.filter(s => s.load < 3).length / staff.length) * 100)}%`, limit: '≥ 70%', pass: (staff.filter(s => s.load < 3).length / staff.length) >= 0.7 },
  { name: '证书齐全率', value: `${Math.round((staff.filter(s => !s.certs || Object.keys(s.certs).length > 0).length / staff.length) * 100)}%`, limit: '≥ 80%', pass: true }
])

const drawHeat = () => {
  const xData = teamGroups.value.map(t => t.name)
  const yData = ['工程师', '班长', '管理层']
  const data = []
  teamGroups.value.forEach((team, xi) => {
    team.members.forEach(s => {
      let yi = 0
      if (s.leadLevel === 'team_leader') yi = 1
      else if (['manager', 'director', 'ceo'].includes(s.leadLevel)) yi = 2
      const loadVal = s.load
      // x = xi, y = yi, value = [loadVal, s.name]
      data.push([xi, yi, loadVal, s.name])
    })
  })
  const chart = echarts.init(heatRef.value)
  chart.setOption({
    tooltip: {
      formatter: (p) => `${p.data[3]}<br/>工作量: ${p.data[2]}/3<br/>班组: ${xData[p.data[0]]}`
    },
    grid: { top: 30, left: 80, right: 30, bottom: 60 },
    xAxis: { type: 'category', data: xData, axisLabel: { color: '#475569', fontSize: 12 }, splitArea: { show: true } },
    yAxis: { type: 'category', data: yData, axisLabel: { color: '#475569', fontSize: 12 }, splitArea: { show: true } },
    visualMap: {
      min: 0, max: 3, calculable: true, orient: 'horizontal', left: 'center', bottom: 0,
      inRange: { color: ['#22c55e', '#84cc16', '#f59e0b', '#ef4444'] },
      textStyle: { fontSize: 11 }
    },
    series: [{
      type: 'heatmap', data, label: { show: true, formatter: (p) => p.data[3], color: '#1e293b', fontSize: 11 },
      itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 4 }
    }]
  })
}

const drawTrend = () => {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i))
    return `${d.getMonth() + 1}/${d.getDate()}`
  })
  // 基于 team id 生成不同颜色
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899']
  const series = teamGroups.value.map((team, i) => {
    const seed = i * 11 + 3
    const data = days.map((_, di) => {
      // 模拟负载
      const totalLoad = team.members.reduce((a, m) => a + (m.load || 0), 0)
      const noise = ((seed + di * 7) % 5) - 2
      return Math.max(0, Math.min(3, (totalLoad / Math.max(team.members.length, 1)) + noise * 0.5))
    })
    return {
      name: team.name, type: 'line', smooth: true, symbol: 'circle', symbolSize: 6,
      data, lineStyle: { color: colors[i % colors.length], width: 2 }, itemStyle: { color: colors[i % colors.length] },
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: colors[i % colors.length] + '55' }, { offset: 1, color: colors[i % colors.length] + '05' }
      ]) }
    }
  })
  const chart = echarts.init(trendRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: series.map(s => s.name), top: 0, right: 0 },
    grid: { top: 40, left: 40, right: 20, bottom: 30 },
    xAxis: { type: 'category', data: days, axisLine: { lineStyle: { color: '#e2e8f0' } } },
    yAxis: { type: 'value', min: 0, max: 3, axisLine: { show: false }, splitLine: { lineStyle: { color: '#f1f5f9' } } },
    series
  })
}

const drawTeamBar = () => {
  const teams = teamGroups.value.map(t => ({
    name: t.name,
    avg: t.members.reduce((a, m) => a + (m.load || 0), 0) / t.members.length,
    max: Math.max(...t.members.map(m => m.load)),
    count: t.members.length
  }))
  const chart = echarts.init(teamBarRef.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['平均工作量', '最高工作量', '人员数'], top: 0 },
    grid: { top: 40, left: 50, right: 50, bottom: 30 },
    xAxis: { type: 'category', data: teams.map(t => t.name), axisLine: { lineStyle: { color: '#e2e8f0' } } },
    yAxis: [
      { type: 'value', name: '工作量 (0-3)', min: 0, max: 3 },
      { type: 'value', name: '人数' }
    ],
    series: [
      { name: '平均工作量', type: 'bar', data: teams.map(t => Number(t.avg.toFixed(2))), barWidth: 24,
        itemStyle: { borderRadius: [4, 4, 0, 0], color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#6366f1' }, { offset: 1, color: '#a5b4fc' }
        ]) } },
      { name: '最高工作量', type: 'bar', data: teams.map(t => t.max), barWidth: 24,
        itemStyle: { borderRadius: [4, 4, 0, 0], color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#ef4444' }, { offset: 1, color: '#fca5a5' }
        ]) } },
      { name: '人员数', type: 'line', yAxisIndex: 1, data: teams.map(t => t.count), smooth: true,
        itemStyle: { color: '#f59e0b' }, lineStyle: { color: '#f59e0b', width: 2 } }
    ]
  })
}

const drawAll = () => nextTick(() => { drawHeat(); drawTrend(); drawTeamBar() })
onMounted(drawAll)
</script>

<style scoped lang="scss">
.load-board {
  padding: 16px; background: var(--zg-canvas-mist);
  min-height: calc(100vh - 100px); font-family: var(--zg-font-sans);
}
.top-bar {
  display: flex; justify-content: space-between; align-items: center;
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 18px 24px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px;
  h2 { margin: 0; font-size: 20px; }
  &__sub { margin: 4px 0 0; font-size: 13px; color: var(--zg-ink-tertiary); }
  &__tags { display: flex; gap: 8px; }
}

.main { display: grid; grid-template-columns: 1.1fr 1fr; gap: 16px; align-items: start; }

.card {
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 16px 18px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px;
  &__title { font-weight: 600; font-size: 14px; color: var(--zg-ink-primary); margin-bottom: 12px; padding-left: 10px; border-left: 3px solid var(--zg-brand-primary); }
}

.chart { width: 100%; height: 320px; }
.chart--heat { height: 280px; }
.chart--team-bar { height: 300px; }

.legend-row { display: flex; gap: 8px; align-items: center; margin-top: 8px; font-size: 12px; color: var(--zg-ink-secondary); justify-content: center; }
.lg { }
.lg-bar { width: 50px; height: 12px; border-radius: 2px; }
.lg-bar--idle { background: #22c55e; }
.lg-bar--normal { background: #84cc16; }
.lg-bar--warn { background: #f59e0b; }
.lg-bar--danger { background: #ef4444; }

.overload-list { display: flex; flex-direction: column; gap: 12px; }
.overload-row {
  padding: 12px; border-radius: var(--zg-radius-md);
  background: linear-gradient(135deg, #fff1f2 0%, #fef2f2 100%);
  border: 1px solid #fecaca;
  &__head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  &__recs { font-size: 12px; color: var(--zg-ink-secondary); display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
}
.staff-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; }
.staff-name { font-weight: 600; }
.team-tag { font-size: 11px; color: var(--zg-ink-tertiary); background: var(--zg-surface-muted); padding: 2px 8px; border-radius: 999px; }
.recs-label { font-weight: 600; color: var(--zg-ink-primary); }
.rec-chip {
  background: var(--zg-surface-card); padding: 4px 8px; border-radius: var(--zg-radius-sm);
  border: 1px solid var(--zg-line-soft); display: inline-flex; gap: 6px; align-items: center; font-size: 12px;
}

.tip { font-size: 12px; color: var(--zg-ink-tertiary); margin-top: 8px; }
</style>
