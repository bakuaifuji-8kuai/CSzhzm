// 力唯中天数智照明 · 杆桩运营 · 客户分层运营看板
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import {
  customers, CUSTOMER_LAYER, CUSTOMER_LEVEL,
  campaigns
} from '@/shared/stores/customerStore'

/* ---------- 顶部分层统计 ---------- */
const layerCards = computed(() => {
  const total = customers.length
  return CUSTOMER_LAYER.map((l, i) => {
    const count = customers.filter(c => c.layer === l).length
    const pct = total ? Math.round((count / total) * 100) : 0
    const change = [0, 5, -3, 1][i] // 模拟周环比变化
    return {
      layer: l, count, pct, change,
      color: ['#f59e0b', '#10b981', '#8b5cf6', '#ef4444'][i],
      icon: ['💎', '✨', '😴', '⚠️'][i]
    }
  })
})

/* ---------- 高价值 TOP10 ---------- */
const topCustomers = computed(() => {
  return [...customers].sort((a, b) => b.totalAmount - a.totalAmount).slice(0, 10)
})

/* ---------- 沉睡唤醒进度 ---------- */
const sleepCustomers = computed(() => customers.filter(c => c.layer === '沉睡'))
const wakeProgress = computed(() => {
  const target = sleepCustomers.value.length
  const touched = Math.round(target * 0.8)
  const activated = Math.round(target * 0.3)
  return { target, touched, activated }
})

/* ---------- 流失预警榜 ---------- */
const churnCandidates = computed(() => {
  return customers
    .filter(c => c.layer === '流失' || (Date.now() - c.lastOrderTime > 60 * 86400000))
    .map(c => {
      const days = Math.floor((Date.now() - c.lastOrderTime) / 86400000)
      const reason = c.credit < 80 ? '欠费/投诉风险' :
                     c.devices.length === 0 ? '已解绑设备' :
                     days > 90 ? '长期未下单' : '季节性'
      return { ...c, daysSince: days, churnReason: reason }
    })
    .sort((a, b) => b.daysSince - a.daysSince)
})

/* ---------- ECharts：月度运营日历（热力图简化版） ---------- */
let calendarChart = null
const calendarRef = ref(null)

const generateCalendarData = () => {
  // 生成本月每天的活动/客户操作数量
  const data = []
  const now = new Date()
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  for (let d = 1; d <= daysInMonth; d++) {
    const val = Math.floor(Math.random() * 8) + (d > 20 ? 2 : 0)
    data.push([d - 1, 0, val])
  }
  return data
}

const calendarOption = computed(() => ({
  tooltip: { formatter: (p) => `本月${p.value[0] + 1}日：${p.value[2]} 个运营动作` },
  grid: { left: 40, right: 20, top: 10, bottom: 30 },
  xAxis: {
    type: 'category',
    data: Array.from({ length: 31 }, (_, i) => i + 1),
    axisLine: { show: false }, axisTick: { show: false },
    axisLabel: { interval: 1, fontSize: 10 }
  },
  yAxis: { type: 'category', data: ['运营量'], axisLine: { show: false }, axisTick: { show: false } },
  visualMap: {
    min: 0, max: 10, show: false,
    inRange: { color: ['#f3f4f6', '#bbf7d0', '#4ade80', '#16a34a'] }
  },
  series: [{
    type: 'heatmap', data: generateCalendarData(),
    label: { show: true, fontSize: 9, color: '#374151' },
    itemStyle: { borderColor: '#fff', borderWidth: 1, borderRadius: 2 }
  }]
}))

/* ---------- 下周运营建议（AI 卡片） ---------- */
const aiSuggestions = computed(() => {
  const list = []
  if (sleepCustomers.value.length > 3) {
    list.push({ icon: '😴', priority: '高', color: 'warning',
      title: '聚焦沉睡客户唤醒',
      desc: `当前 ${sleepCustomers.value.length} 个沉睡客户，建议启动「沉睡召回」活动（连续用电3天送200积分），目标激活 ${Math.round(sleepCustomers.value.length * 0.4)} 人` })
  }
  const churn = churnCandidates.value
  if (churn.length > 0) {
    list.push({ icon: '⚠️', priority: '高', color: 'danger',
      title: '流失客户挽回行动',
      desc: `${churn.length} 个客户 90+ 天未下单，建议专属客户经理一对一联系（含 ${churn.filter(c => c.devices.length === 0).length} 个已解绑设备客户）` })
  }
  list.push({ icon: '🎁', priority: '中', color: 'primary',
    title: '新客转化',
    desc: `当前有标签「新客7天内」的客户 ${customers.filter(c => c.tags.includes('新客7天内')).length} 人，建议推送「新客礼包」活动，提升首次用电转化` })
  list.push({ icon: '💎', priority: '低', color: 'success',
    title: '高价值客增值',
    desc: `TOP3 高价值客户消费占比 ${Math.round(topCustomers.value.slice(0, 3).reduce((s, c) => s + c.totalAmount, 0) / customers.reduce((s, c) => s + c.totalAmount, 0) * 100)}%，建议季度专属活动锁定` })
  return list
})

/* ---------- ECharts 生命周期 ---------- */
const resizeChart = () => calendarChart?.resize()
watch(calendarOption, () => { nextTick(() => calendarChart?.setOption(calendarOption.value)) })

onMounted(() => {
  nextTick(() => {
    if (calendarRef.value) {
      calendarChart = echarts.init(calendarRef.value)
      calendarChart.setOption(calendarOption.value)
    }
  })
  window.addEventListener('resize', resizeChart)
})
onBeforeUnmount(() => { window.removeEventListener('resize', resizeChart); calendarChart?.dispose() })

/* ---------- 工具 ---------- */
const money = (v) => '¥' + v.toLocaleString()
const daysSince = (ts) => Math.floor((Date.now() - ts) / 86400000)
</script>

<template>
<div class="zg-crm-board">

  <!-- ============ 顶部分层统计卡 ============ -->
  <div class="layer-row">
    <div v-for="lc in layerCards" :key="lc.layer" class="layer-card" :style="{ '--lc': lc.color }">
      <div class="lc-icon">{{ lc.icon }}</div>
      <div class="lc-info">
        <div class="lc-label">{{ lc.layer }}客户</div>
        <div class="lc-num">{{ lc.count }} <span class="lc-unit">人</span></div>
        <div class="lc-pct">{{ lc.pct }}% · 占比</div>
      </div>
      <div class="lc-change" :class="lc.change >= 0 ? 'up' : 'down'">
        {{ lc.change >= 0 ? '↑' : '↓' }} {{ Math.abs(lc.change) }}
        <span class="lc-change-lbl">较上周</span>
      </div>
    </div>
  </div>

  <!-- ============ 左中右三栏 ============ -->
  <div class="main-grid">

    <!-- 左：高价值 TOP10 -->
    <el-card shadow="hover" class="col-card left-col">
      <template #header>
        <div class="col-header">
          <span class="col-title">🏆 高价值 TOP10</span>
          <el-tag size="small" effect="plain">按年消费</el-tag>
        </div>
      </template>
      <div class="top-list">
        <div v-for="(c, i) in topCustomers" :key="c.id" class="top-item">
          <div class="rank-badge" :class="{ top3: i < 3 }">TOP{{ i + 1 }}</div>
          <div class="customer-info">
            <div class="c-name">
              {{ c.name }}
              <el-tag size="small" :type="c.type === 'C' ? 'success' : 'primary'" class="c-type">{{ c.type }}端</el-tag>
            </div>
            <div class="c-meta">{{ c.area }} · {{ c.level }} · {{ c.devices.length }} 杆桩</div>
          </div>
          <div class="c-amount">{{ money(c.totalAmount) }}</div>
        </div>
      </div>
      <el-divider content-position="left">最近运营动作</el-divider>
      <div class="recent-ops">
        <div class="op-item">🔔 C0004 陈先生 收到「年度高价值客回馈」礼品</div>
        <div class="op-item">💬 B0001 湖南建工 专属客户经理 王经理 回访</div>
        <div class="op-item">🎁 C0001 王先生 兑换 100 元免费用电额度</div>
      </div>
    </el-card>

    <!-- 中：沉睡唤醒 + 运营日历 -->
    <div class="middle-col">
      <el-card shadow="hover" class="col-card">
        <template #header><span class="col-title">😴 沉睡客户唤醒进度</span></template>
        <div class="wake-stats">
          <div class="ws-item">
            <div class="ws-num danger">{{ wakeProgress.target }}</div>
            <div class="ws-lbl">目标人群</div>
          </div>
          <div class="ws-arrow">→</div>
          <div class="ws-item">
            <div class="ws-num warning">{{ wakeProgress.touched }}</div>
            <div class="ws-lbl">已触达</div>
          </div>
          <div class="ws-arrow">→</div>
          <div class="ws-item">
            <div class="ws-num success">{{ wakeProgress.activated }}</div>
            <div class="ws-lbl">已激活</div>
          </div>
        </div>
        <el-progress
          :percentage="wakeProgress.target ? Math.round((wakeProgress.activated / wakeProgress.target) * 100) : 0"
          :stroke-width="14"
          color="#8b5cf6"
          class="wake-bar"
        />
        <div class="wake-rate">唤醒转化率 {{ wakeProgress.target ? Math.round((wakeProgress.activated / wakeProgress.target) * 100) : 0 }}%</div>
        <div class="wake-tip">💡 建议：针对沉睡客户推送「连续用电3天送200积分」活动</div>
      </el-card>

      <el-card shadow="hover" class="col-card">
        <template #header><span class="col-title">📅 本月运营日历</span></template>
        <div ref="calendarRef" class="calendar-chart"></div>
      </el-card>
    </div>

    <!-- 右：流失预警 + AI 建议 -->
    <el-card shadow="hover" class="col-card right-col">
      <template #header>
        <div class="col-header">
          <span class="col-title">⚠️ 流失预警榜</span>
          <el-tag size="small" type="danger" effect="dark">{{ churnCandidates.length }} 人</el-tag>
        </div>
      </template>
      <div class="churn-list">
        <div v-for="c in churnCandidates" :key="c.id" class="churn-item">
          <div class="c-left">
            <div class="c-name">{{ c.name }}</div>
            <div class="c-sub">{{ c.id }} · {{ c.area }}</div>
          </div>
          <div class="c-right">
            <div class="c-days">{{ c.daysSince }}天未下单</div>
            <el-tag size="small" type="danger">{{ c.churnReason }}</el-tag>
          </div>
        </div>
        <el-empty v-if="!churnCandidates.length" description="暂无流失预警客户" :image-size="60" />
      </div>
    </el-card>
  </div>

  <!-- ============ 下周 AI 运营建议 ============ -->
  <el-card shadow="hover" class="ai-board">
    <template #header>
      <div class="ai-header">
        <span class="col-title">🤖 下周运营建议（AI 智能推荐）</span>
        <el-tag type="primary" effect="dark">基于数据洞察</el-tag>
      </div>
    </template>
    <div class="ai-grid">
      <div v-for="(s, i) in aiSuggestions" :key="i" class="ai-card" :class="'prio-' + s.color">
        <div class="ai-icon">{{ s.icon }}</div>
        <div class="ai-body">
          <div class="ai-title">
            {{ s.title }}
            <el-tag :type="s.color" size="small" effect="dark" class="ai-prio">
              {{ s.priority }}优先级
            </el-tag>
          </div>
          <div class="ai-desc">{{ s.desc }}</div>
        </div>
      </div>
    </div>
  </el-card>
</div>
</template>

<style lang="scss" scoped>
.zg-crm-board {
  padding: 16px;
  background: linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
  min-height: 100vh;
  color: #1f2d3d;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* ---- 顶部分层卡 ---- */
.layer-row {
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 16px;
}
.layer-card {
  background: #fff; border-radius: 12px; padding: 18px 22px;
  border-left: 4px solid var(--lc);
  display: flex; align-items: center; gap: 14px;
  box-shadow: 0 4px 16px rgba(0,0,0,.05);
  transition: transform .2s, box-shadow .2s;
  cursor: pointer;
  &:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,.08); }
  .lc-icon {
    width: 52px; height: 52px; border-radius: 12px;
    background: var(--lc); opacity: .15;
    display: flex; align-items: center; justify-content: center;
    font-size: 26px;
  }
  .lc-info { flex: 1; }
  .lc-label { font-size: 13px; color: #6b7280; }
  .lc-num { font-size: 26px; font-weight: 700; color: #111827; margin-top: 2px; }
  .lc-unit { font-size: 13px; color: #9ca3af; margin-left: 2px; font-weight: 400; }
  .lc-pct { font-size: 12px; color: #9ca3af; margin-top: 2px; }
  .lc-change { text-align: right; font-size: 13px; font-weight: 600; }
  .lc-change.up { color: #10b981; }
  .lc-change.down { color: #ef4444; }
  .lc-change-lbl { font-size: 11px; color: #9ca3af; margin-left: 4px; font-weight: 400; }
}

/* ---- 主三栏 ---- */
.main-grid {
  display: grid;
  grid-template-columns: 1.1fr 1fr 1fr;
  gap: 14px;
  margin-bottom: 16px;
}
.col-card { border-radius: 10px; }
.col-header { display: flex; justify-content: space-between; align-items: center; }
.col-title { font-weight: 700; font-size: 15px; }
.middle-col { display: flex; flex-direction: column; gap: 14px; }

/* ---- TOP10 ---- */
.top-list { max-height: 340px; overflow-y: auto; }
.top-item {
  display: flex; align-items: center; gap: 10px; padding: 8px 0;
  border-bottom: 1px dashed #f3f4f6;
  &:last-child { border-bottom: none; }
}
.rank-badge {
  width: 38px; height: 22px; border-radius: 4px;
  background: #f3f4f6; color: #6b7280; font-size: 11px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  &.top3 { background: linear-gradient(135deg, #fbbf24, #f59e0b); color: #fff; }
}
.customer-info { flex: 1; min-width: 0; }
.c-name { font-weight: 600; font-size: 13px; }
.c-type { margin-left: 4px; }
.c-meta { font-size: 11px; color: #9ca3af; margin-top: 2px; }
.c-amount { font-weight: 700; color: #ef4444; font-size: 14px; }

.recent-ops { padding: 4px 0; }
.op-item {
  font-size: 12px; color: #606266; padding: 5px 0;
  &::before { content: '•'; color: #409eff; margin-right: 6px; }
}

/* ---- 沉睡唤醒 ---- */
.wake-stats {
  display: flex; justify-content: center; align-items: center;
  gap: 12px; margin-bottom: 14px;
}
.ws-item { text-align: center; }
.ws-num { font-size: 24px; font-weight: 700; }
.ws-num.danger { color: #ef4444; }
.ws-num.warning { color: #f59e0b; }
.ws-num.success { color: #10b981; }
.ws-lbl { font-size: 11px; color: #9ca3af; margin-top: 2px; }
.ws-arrow { color: #d1d5db; font-size: 20px; }

.wake-bar { margin-bottom: 8px; }
.wake-rate { text-align: center; font-size: 13px; color: #6b7280; }
.wake-tip {
  margin-top: 10px; padding: 8px 12px;
  background: #f5f3ff; border-radius: 6px; font-size: 12px; color: #6d28d9;
}

/* ---- 运营日历 ---- */
.calendar-chart { height: 140px; }

/* ---- 流失预警 ---- */
.churn-list { max-height: 460px; overflow-y: auto; }
.churn-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 10px; border-radius: 8px;
  background: #fef2f2; margin-bottom: 8px;
  border-left: 3px solid #ef4444;
  &:last-child { margin-bottom: 0; }
}
.c-left .c-name { font-weight: 600; font-size: 13px; }
.c-left .c-sub { font-size: 11px; color: #9ca3af; margin-top: 2px; }
.c-right { text-align: right; }
.c-days { font-size: 12px; color: #6b7280; margin-bottom: 2px; }

/* ---- AI 建议 ---- */
.ai-board { border-radius: 10px; }
.ai-header { display: flex; justify-content: space-between; align-items: center; }
.ai-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px;
}
.ai-card {
  display: flex; gap: 14px; padding: 16px; border-radius: 10px;
  border: 1px solid #e5e7eb; transition: all .2s;
  &:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,.08); }
  &.prio-primary { background: linear-gradient(135deg, #eff6ff, #dbeafe); border-color: #60a5fa; }
  &.prio-success { background: linear-gradient(135deg, #ecfdf5, #d1fae5); border-color: #34d399; }
  &.prio-warning { background: linear-gradient(135deg, #fffbeb, #fef3c7); border-color: #fbbf24; }
  &.prio-danger { background: linear-gradient(135deg, #fef2f2, #fee2e2); border-color: #f87171; }
}
.ai-icon {
  font-size: 32px; width: 48px; height: 48px;
  background: rgba(255,255,255,.6); border-radius: 10px;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.ai-title {
  font-weight: 700; font-size: 14px; margin-bottom: 6px;
  display: flex; align-items: center; gap: 8px;
}
.ai-prio { font-weight: 400; }
.ai-desc { font-size: 12px; color: #4b5563; line-height: 1.7; }

@media (max-width: 1400px) {
  .main-grid { grid-template-columns: 1fr 1fr; }
  .right-col { grid-column: 1 / -1; }
}
@media (max-width: 1200px) {
  .layer-row { grid-template-columns: repeat(2, 1fr); }
  .main-grid { grid-template-columns: 1fr; }
  .right-col { grid-column: auto; }
  .ai-grid { grid-template-columns: 1fr; }
}
</style>
