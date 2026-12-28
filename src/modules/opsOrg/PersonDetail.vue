<!-- 力唯中天数智照明 · 运维组织 · 人员360°详情 -->
<template>
  <div class="person-detail">
    <!-- 面包屑 -->
    <div class="crumb">
      <el-button link @click="$router.push('/opsOrg/orgChart')">← 回到人员台账</el-button>
    </div>

    <div v-if="person" class="grid">
      <!-- 左：基础信息 + 技能雷达 + 资质时间轴 -->
      <div class="col col--left">
        <!-- 基础信息卡 -->
        <div class="card profile">
          <div class="profile__header">
            <div class="profile__avatar" :style="{ background: person.color }">{{ person.name.slice(0, 1) }}</div>
            <div class="profile__meta">
              <h2>{{ person.name }}</h2>
              <div class="profile__tagline">
                <el-tag size="small" :type="leadTagType(person.leadLevel)">{{ leadLabel(person.leadLevel) }}</el-tag>
                <span class="profile__team">{{ (person.teamPath || []).join(' / ') }}</span>
                <span class="profile__id">工号 #{{ person.id }}</span>
              </div>
              <div class="profile__contact">📱 {{ person.phone }} · 📍 {{ person.gps.lat.toFixed(4) }}, {{ person.gps.lng.toFixed(4) }}</div>
            </div>
            <div class="profile__status">
              <span class="status-dot" :class="'status-dot--' + person.status"></span>
              {{ statusLabel(person.status) }}
            </div>
          </div>
          <div class="profile__kv">
            <div><span>入职日期</span><strong>{{ person.hireDate || '2024-06-01' }}</strong></div>
            <div><span>当前工作量</span><strong>
              <el-progress :percentage="(person.load / 3) * 100" :status="person.load >= 3 ? 'exception' : person.load >= 2 ? 'warning' : 'success'" :stroke-width="6" style="width:80px;display:inline-block;vertical-align:middle" />
              &nbsp;{{ person.load }}/3
            </strong></div>
            <div><span>当前工单</span><strong>{{ person.currentOrderId || '-' }}</strong></div>
            <div><span>可派单</span><strong :class="{ ok: dispatchable, bad: !dispatchable }">{{ dispatchable ? '✓ 是' : '✗ 否 (有过期证书)' }}</strong></div>
          </div>
        </div>

        <!-- 技能雷达图 -->
        <div class="card">
          <div class="card__title">员工技能一览</div>
          <div ref="radarRef" class="chart chart--radar"></div>
        </div>

        <!-- 资质到期时间轴 -->
        <div class="card">
          <div class="card__title">证书到期时间轴</div>
          <el-timeline>
            <el-timeline-item
              v-for="c in certInfos" :key="c.key"
              :color="c.status === 'expired' ? '#ef4444' : c.status === '30d' ? '#f59e0b' : c.status === 'ok' ? '#22c55e' : '#cbd5e1'"
              :timestamp="c.expiry ? `到期 ${c.expiry}` : '未持'"
              placement="top"
            >
              <div class="cert-item">
                <strong>{{ c.label }}</strong>
                <span v-if="c.expiry" class="cert-days" :class="'cert-days--' + c.status">
                  {{ c.status === 'expired' ? `已过期 ${Math.abs(c.days)} 天` : c.status === '30d' ? `${c.days} 天内到期` : `剩余 ${c.days} 天` }}
                </span>
                <span class="cert-no" v-if="c.certNo">证号: {{ c.certNo }}</span>
              </div>
            </el-timeline-item>
          </el-timeline>
        </div>
      </div>

      <!-- 中：负载趋势 + 工单历史 -->
      <div class="col col--mid">
        <div class="card">
          <div class="card__title">近 7 天工作量趋势</div>
          <div ref="loadTrendRef" class="chart"></div>
        </div>
        <div class="card">
          <div class="card__title">工单历史（{{ ordersForPerson.length }}）</div>
          <el-table :data="ordersForPerson" size="small" border height="360">
            <el-table-column label="时间" width="160">
              <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
            </el-table-column>
            <el-table-column label="工单" prop="title" min-width="180" />
            <el-table-column label="修复次数" width="90">
              <template #default="{ row }">
                <el-tag :type="row.repairCount <= 1 ? 'success' : 'danger'" size="small">{{ row.repairCount }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="安全" width="70">
              <template #default="{ row }">
                <el-tag v-if="row.safetyIssue" type="danger" size="small">⚠️</el-tag>
                <span v-else>✓</span>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="row.status === 'done' ? 'success' : row.status === 'working' ? 'warning' : 'info'" size="small">{{ { done:'已完成', working:'处理中', pending:'待处理' }[row.status] }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>

      <!-- 右：绩效雷达 + 综合分 -->
      <div class="col col--right">
        <div class="card perf-card">
          <div class="card__title">综合绩效</div>
          <div class="perf-score">
            <div class="perf-score__num">{{ perf.score }}</div>
            <div class="perf-score__label">综合评分</div>
          </div>
          <div class="perf-grid">
            <div><span>响应时效</span><strong>{{ perf.responseTime }} 分钟</strong></div>
            <div><span>一次修复率</span><strong>{{ perf.firstFixRate }}%</strong></div>
            <div><span>返工率</span><strong>{{ perf.reworkRate }}%</strong></div>
            <div><span>巡检完成率</span><strong>{{ perf.patrolRate }}%</strong></div>
            <div><span>安全记录</span><strong>{{ perf.safety }}分</strong></div>
          </div>
        </div>
        <div class="card">
          <div class="card__title">5 维绩效雷达</div>
          <div ref="perfRadarRef" class="chart"></div>
        </div>
      </div>
    </div>

    <el-empty v-else description="未找到该人员" />
  </div>
</template>

<script setup>
// 力唯中天数智照明 · 运维组织 · PersonDetail
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute } from 'vue-router'
import * as echarts from 'echarts'
import { staff, orders, calcStaffPerformance, getCertInfo, staffSkillLevels } from '@/shared/stores/opsOrgStore.js'

const route = useRoute()
const radarRef = ref(null)
const loadTrendRef = ref(null)
const perfRadarRef = ref(null)

// 未指定 id 时默认展示第一位员工，保证从菜单直接进入也有内容
const targetPersonId = computed(() => Number(route.query.id) || (staff[0] ? staff[0].id : 0))
const person = computed(() => staff.find(s => s.id === targetPersonId.value))
const certInfos = computed(() => person.value ? getCertInfo(person.value) : [])
const dispatchable = computed(() => certInfos.value.every(c => c.status !== 'expired'))
const perf = computed(() => person.value ? calcStaffPerformance(person.value.id) : { score: 0, responseTime: 0, firstFixRate: 0, reworkRate: 0, patrolRate: 0, safety: 0 })
const ordersForPerson = computed(() => orders.filter(o => o.assignee === targetPersonId.value))

const formatTime = (t) => {
  if (!t) return '-'
  const d = new Date(t)
  return `${d.getMonth()+1}/${d.getDate()} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`
}

const leadTagType = (lv) => ({ ceo: 'danger', director: 'warning', manager: 'primary', team_leader: 'success', engineer: 'info' }[lv] || '')
const leadLabel = (lv) => ({ ceo: 'CEO', director: '副总', manager: '经理', team_leader: '班长', engineer: '工程师' }[lv] || lv)
const statusLabel = (s) => ({ idle: '空闲', working: '在岗', patrol: '巡检中' }[s] || s)

const drawCharts = () => {
  nextTick(() => {
    if (!person.value) return
    // 技能雷达
    const skills = person.value.skills || []
    const levels = staffSkillLevels[person.value.id] || {}
    const radarData = skills.map(sk => ({ name: sk, value: levels[sk] || 1, max: 5 }))
    const r1 = echarts.init(radarRef.value)
    r1.setOption({
      tooltip: {},
      radar: {
        indicator: radarData.map(x => ({ name: x.name, max: 5 })),
        shape: 'polygon',
        splitNumber: 5,
        axisName: { color: '#475569', fontSize: 12 },
        splitLine: { lineStyle: { color: '#e2e8f0' } },
        splitArea: { areaStyle: { color: ['#f8fafc', '#ffffff'] } }
      },
      series: [{
        type: 'radar',
        areaStyle: { color: 'rgba(99,102,241,0.25)' },
        lineStyle: { color: '#6366f1', width: 2 },
        itemStyle: { color: '#6366f1' },
        data: [{ value: radarData.map(x => x.value), name: '技能等级' }]
      }]
    })

    // 负载趋势（模拟 7 日）
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i))
      return `${d.getMonth()+1}/${d.getDate()}`
    })
    // 随机但稳定：基于 person.id
    const seed = person.value.id * 7
    const loadData = days.map((_, i) => Math.min(3, Math.max(0, ((seed + i * 3) % 5) - 1)))
    const r2 = echarts.init(loadTrendRef.value)
    r2.setOption({
      tooltip: { trigger: 'axis' },
      grid: { top: 20, left: 36, right: 20, bottom: 30 },
      xAxis: { type: 'category', data: days, axisLine: { lineStyle: { color: '#e2e8f0' } } },
      yAxis: { type: 'value', max: 3, min: 0, axisLine: { show: false }, splitLine: { lineStyle: { color: '#f1f5f9' } } },
      series: [{
        type: 'line', smooth: true, data: loadData, symbol: 'circle', symbolSize: 8,
        lineStyle: { color: '#6366f1', width: 2.5 },
        itemStyle: { color: '#6366f1' },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(99,102,241,0.35)' }, { offset: 1, color: 'rgba(99,102,241,0.02)' }
        ]) }
      }]
    })

    // 绩效雷达
    const r3 = echarts.init(perfRadarRef.value)
    r3.setOption({
      tooltip: {},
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
        areaStyle: { color: 'rgba(139,92,246,0.25)' },
        lineStyle: { color: '#8b5cf6', width: 2 },
        itemStyle: { color: '#8b5cf6' },
        data: [{
          value: [
            Math.max(0, 100 - perf.value.responseTime),
            perf.value.firstFixRate,
            100 - perf.value.reworkRate,
            perf.value.patrolRate,
            perf.value.safety
          ],
          name: '绩效'
        }]
      }]
    })
  })
}

onMounted(drawCharts)
watch(() => route.query.id, drawCharts)
</script>

<style scoped lang="scss">
.person-detail {
  padding: 16px;
  background: var(--zg-canvas-mist);
  min-height: calc(100vh - 100px);
  font-family: var(--zg-font-sans);
}

.crumb { margin-bottom: 12px; }

.grid {
  display: grid;
  grid-template-columns: 340px 1fr 340px;
  gap: 16px;
}

.card {
  background: var(--zg-surface-card);
  border-radius: var(--zg-radius-lg);
  padding: 18px 20px;
  box-shadow: var(--zg-shadow-card);
  margin-bottom: 16px;
  &__title {
    font-weight: 600; color: var(--zg-ink-primary);
    font-size: 14px; margin-bottom: 12px;
    padding-left: 10px; border-left: 3px solid var(--zg-brand-primary);
  }
}

.profile {
  &__header { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 16px; }
  &__avatar {
    width: 56px; height: 56px; border-radius: 50%; color: #fff;
    font-weight: 700; font-size: 24px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  &__meta { flex: 1; }
  &__meta h2 { margin: 0 0 4px; font-size: 20px; }
  &__tagline { display: flex; gap: 8px; align-items: center; font-size: 12px; color: var(--zg-ink-tertiary); margin-bottom: 6px; }
  &__contact { font-size: 12px; color: var(--zg-ink-secondary); }
  &__team, &__id { color: var(--zg-ink-secondary); }
  &__status { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--zg-ink-secondary); }
  &__kv {
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px 16px;
    div { font-size: 12px; display: flex; flex-direction: column; gap: 4px; }
    span { color: var(--zg-ink-tertiary); }
    strong { color: var(--zg-ink-primary); font-size: 13px; }
    .ok { color: var(--zg-emerald-success); }
    .bad { color: var(--zg-rose-danger); }
  }
}

.status-dot {
  display: inline-block; width: 8px; height: 8px; border-radius: 50%;
  margin-right: 6px; vertical-align: middle;
  &--idle { background: var(--zg-whisper-tertiary); }
  &--working { background: var(--zg-emerald-success); box-shadow: 0 0 0 3px rgba(34,197,94,.15); }
  &--patrol { background: var(--zg-indigo-info); box-shadow: 0 0 0 3px rgba(99,102,241,.15); }
}

.chart { width: 100%; height: 260px; &--radar { height: 280px; } }

.cert-item {
  display: flex; align-items: center; gap: 10px;
  strong { color: var(--zg-ink-primary); font-size: 13px; }
}
.cert-days { margin-left: auto; font-size: 12px; padding: 2px 8px; border-radius: 999px; &--expired { background: var(--zg-rose-soft); color: var(--zg-rose-danger); } &--30d { background: var(--zg-orange-soft); color: var(--zg-orange-warning); } &--ok { background: var(--zg-emerald-soft); color: var(--zg-emerald-success); } }
.cert-no { font-size: 11px; color: var(--zg-ink-tertiary); }

.perf-card { text-align: center; }
.perf-score {
  margin: 8px 0 16px;
  &__num { font-size: 48px; font-weight: 800; color: var(--zg-brand-primary); font-variant-numeric: tabular-nums; }
  &__label { font-size: 12px; color: var(--zg-ink-tertiary); }
}
.perf-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
  div { font-size: 12px; padding: 8px 10px; background: var(--zg-surface-muted); border-radius: var(--zg-radius-md);
    display: flex; flex-direction: column; gap: 2px;
    span { color: var(--zg-ink-tertiary); }
    strong { color: var(--zg-ink-primary); font-size: 14px; font-variant-numeric: tabular-nums; text-align: right; }
  }
}
</style>
