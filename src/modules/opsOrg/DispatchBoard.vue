<!-- 力唯中天数智照明 · 运维组织 · 智能调度看板 -->
<template>
  <div class="dispatch-board">
    <!-- 顶部 Tab：看板视图 / 地图视图 -->
    <div class="top-bar">
      <div>
        <h2>智能调度看板</h2>
        <p class="top-bar__sub">勾选工单 → 自动推荐 · 拖拽派工 · GPS 实时距离</p>
      </div>
      <el-radio-group v-model="viewMode">
        <el-radio-button value="grid">🗂 看板视图</el-radio-button>
        <el-radio-button value="map">🗺 地图视图</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 看板视图 -->
    <div v-if="viewMode === 'grid'" class="main">
      <!-- 左：工单池 -->
      <div class="pool-col">
        <div class="card">
          <div class="card__title">
            待派工单
            <el-tag size="small" type="info" effect="plain">共 {{ tickets.length }}</el-tag>
          </div>
          <div class="pool-toolbar">
            <el-radio-group v-model="poolFilter" size="small">
              <el-radio-button value="pending">待派单</el-radio-button>
              <el-radio-button value="urgent">紧急</el-radio-button>
              <el-radio-button value="all">全部</el-radio-button>
            </el-radio-group>
            <el-button type="primary" link size="small" @click="clearSelection">清空勾选</el-button>
          </div>
          <div class="ticket-list">
            <div
              v-for="t in filteredTickets" :key="t.id"
              class="ticket-card"
              :class="{ 'ticket-card--selected': selectedIds.includes(t.id), 'ticket-card--urgent': t.priority === 'urgent' }"
              draggable="true"
              @dragstart="onDragStart($event, t)"
              @click="toggleSelect(t)"
            >
              <div class="ticket-card__check">
                <el-checkbox :model-value="selectedIds.includes(t.id)" @click.stop @change="() => toggleSelect(t)" />
              </div>
              <div class="ticket-card__body">
                <div class="ticket-card__top">
                  <el-tag :type="priType(t.priority)" size="small" effect="dark">{{ priLabel(t.priority) }}</el-tag>
                  <el-tag type="info" size="small">{{ t.type }}</el-tag>
                  <span class="ticket-card__no">{{ t.no }}</span>
                </div>
                <div class="ticket-card__title">{{ t.title }}</div>
                <div class="ticket-card__meta">
                  <span>📍 {{ t.location }}</span>
                  <span>🔧 {{ t.skillNeeded }}</span>
                  <span v-if="t.certNeeded" class="need-cert">📜 {{ t.certNeeded }}</span>
                </div>
              </div>
            </div>
            <el-empty v-if="filteredTickets.length === 0" description="暂无待派工单" />
          </div>
        </div>
      </div>

      <!-- 中：自动推荐 + 人员卡 -->
      <div class="grid-col">
        <!-- 自动推荐 -->
        <div v-if="selectedTickets.length" class="card card--recommend">
          <div class="card__title">
            🎯 自动推荐（按技能 / 距离 / 负载 / 资质）
            <span class="sub">已选 {{ selectedTickets.length }} 工单</span>
          </div>
          <div class="recommend-row">
            <template v-for="t in selectedTickets" :key="t.id">
              <div class="rec-ticket">{{ t.no }} · {{ t.title }}</div>
              <div v-for="(rec, idx) in recommendStaff(t, 3)" :key="t.id + '-' + rec.staff.id" class="rec-item">
                <div class="rec-item__rank">Top{{ idx + 1 }}</div>
                <div class="rec-item__info">
                  <div class="rec-item__name">
                    <span class="staff-dot" :style="{ background: rec.staff.color }"></span>
                    {{ rec.staff.name }}
                  </div>
                  <div class="rec-item__sub">
                    技能Lv{{ rec.skillLv }} · 距{{ (rec.distance / 1000).toFixed(1) }}km · 负载{{ rec.staff.load }}/3
                  </div>
                </div>
                <div class="rec-item__score">
                  <strong>{{ rec.score }}</strong>
                  <span>推荐分</span>
                </div>
                <el-button type="primary" size="small" @click="doDispatch(t, rec.staff)">立即派单</el-button>
              </div>
              <div v-if="!recommendStaff(t, 3).length" class="rec-empty">暂无满足资质 / 负载要求的推荐人员</div>
            </template>
          </div>
        </div>

        <!-- 人员卡片网格 -->
        <div class="card">
          <div class="card__title">在岗人员（{{ staff.length }}）</div>
          <div class="staff-grid">
            <div
              v-for="s in staff" :key="s.id"
              class="staff-card"
              :class="{ 'staff-card--dropable': draggingTicketId !== null }"
              @dragover.prevent
              @drop="onDrop($event, s)"
            >
              <div class="staff-card__avatar" :style="{ background: s.color }">{{ s.name.slice(0, 1) }}</div>
              <div class="staff-card__body">
                <div class="staff-card__name-row">
                  <span class="staff-card__name">{{ s.name }}</span>
                  <span class="status-dot" :class="'status-dot--' + s.status"></span>
                </div>
                <div class="staff-card__team">{{ (s.teamPath || []).slice(-1)[0] }}</div>
                <div class="staff-card__skills">
                  <el-tag v-for="sk in (s.skills || []).slice(0, 4)" :key="sk" size="small">{{ sk }}</el-tag>
                </div>
                <div class="staff-card__load">
                  <span>负载</span>
                  <el-progress :percentage="(s.load / 3) * 100" :status="s.load >= 3 ? 'exception' : s.load >= 2 ? 'warning' : 'success'" :stroke-width="8" style="flex:1" />
                  <span class="staff-card__load-val">{{ s.load }}/3</span>
                </div>
                <div class="staff-card__gps">📍 {{ s.gps.lat.toFixed(3) }}, {{ s.gps.lng.toFixed(3) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 地图视图 -->
    <div v-else class="map-wrap">
      <div class="card map-card">
        <div class="card__title">实时地图 · 人员 / 工单 / 连线</div>
        <svg viewBox="0 0 400 300" class="map-svg">
          <!-- 背景网格 -->
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#f1f5f9" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="400" height="300" fill="#f8fafc" />
          <rect width="400" height="300" fill="url(#grid)" />
          <!-- 假设先导路 -->
          <line x1="20" y1="150" x2="380" y2="140" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round" opacity="0.5" />
          <!-- 隧道区 -->
          <rect x="150" y="180" width="100" height="40" fill="#eef2ff" opacity="0.6" rx="6" />

          <!-- 工单 -->
          <template v-for="t in tickets" :key="'t-' + t.id">
            <g>
              <circle :cx="gpsToSvg(t.gps)[0]" :cy="gpsToSvg(t.gps)[1]" r="10" fill="#ef4444" opacity="0.25" />
              <circle :cx="gpsToSvg(t.gps)[0]" :cy="gpsToSvg(t.gps)[1]" r="5" fill="#ef4444" />
              <text :x="gpsToSvg(t.gps)[0] + 8" :y="gpsToSvg(t.gps)[1] + 4" font-size="10" fill="#475569">{{ t.no }}</text>
            </g>
          </template>

          <!-- 人员 -->
          <template v-for="s in staff" :key="'s-' + s.id">
            <g>
              <circle :cx="gpsToSvg(s.gps)[0]" :cy="gpsToSvg(s.gps)[1]" r="12" :fill="s.color" opacity="0.15" />
              <circle :cx="gpsToSvg(s.gps)[0]" :cy="gpsToSvg(s.gps)[1]" r="6" :fill="s.color" stroke="#fff" stroke-width="2" />
              <text :x="gpsToSvg(s.gps)[0] + 8" :y="gpsToSvg(s.gps)[1] + 4" font-size="10" fill="#1e293b">{{ s.name }}</text>
            </g>
          </template>

          <!-- 连线：每工单连到 top1 推荐人 -->
          <template v-for="t in tickets" :key="'line-' + t.id">
            <g v-if="recommendStaff(t, 1)[0]">
              <line
                :x1="gpsToSvg(t.gps)[0]" :y1="gpsToSvg(t.gps)[1]"
                :x2="gpsToSvg(recommendStaff(t, 1)[0].staff.gps)[0]" :y2="gpsToSvg(recommendStaff(t, 1)[0].staff.gps)[1]"
                stroke="#6366f1" stroke-width="1" stroke-dasharray="3 3" opacity="0.7"
              />
            </g>
          </template>
        </svg>
        <div class="map-legend">
          <span><i class="lg-dot" style="background:#ef4444"></i>工单</span>
          <span><i class="lg-dot" style="background:#6366f1"></i>人员</span>
          <span><i class="lg-line"></i>最近推荐连线</span>
        </div>
      </div>
    </div>

    <!-- 派单确认 dialog -->
    <el-dialog v-model="confirmVisible" title="派单确认" width="380px">
      <div class="confirm-info">
        <div>工单：<strong>{{ pendingTicket?.no }} {{ pendingTicket?.title }}</strong></div>
        <div>派给：<strong>{{ pendingStaff?.name }}</strong></div>
        <div v-if="pendingTicket?.certNeeded" class="warn-notice">
          📜 需资质：{{ pendingTicket?.certNeeded }}
        </div>
        <div v-if="dispatchResult?.ok === false" class="err-notice">
          ❌ 拒绝原因：{{ dispatchResult.reason }}
        </div>
      </div>
      <template #footer>
        <el-button v-if="dispatchResult?.ok" @click="confirmVisible = false">取消</el-button>
        <el-button v-if="!dispatchResult?.ok" type="danger" @click="confirmVisible = false">关闭</el-button>
        <el-button v-else type="primary" @click="finalizeDispatch">确认派单</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 力唯中天数智照明 · 运维组织 · DispatchBoard
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { staff, tickets, recommendStaff, validateDispatch, dispatchTicket, gpsToSvg } from '@/shared/stores/opsOrgStore.js'

const viewMode = ref('grid')
const poolFilter = ref('pending')
const selectedIds = ref([])
const draggingTicketId = ref(null)
const confirmVisible = ref(false)
const pendingTicket = ref(null)
const pendingStaff = ref(null)
const dispatchResult = ref(null)

const filteredTickets = computed(() => {
  if (poolFilter.value === 'urgent') return tickets.filter(t => t.priority === 'urgent')
  if (poolFilter.value === 'all') return tickets
  return tickets.filter(t => t.status === 'pending')
})

const selectedTickets = computed(() => tickets.filter(t => selectedIds.value.includes(t.id)))

const toggleSelect = (t) => {
  const i = selectedIds.value.indexOf(t.id)
  if (i >= 0) selectedIds.value.splice(i, 1)
  else selectedIds.value.push(t.id)
}

const clearSelection = () => { selectedIds.value = [] }

const priType = (p) => ({ urgent: 'danger', high: 'warning', mid: 'primary', low: 'info' }[p] || 'info')
const priLabel = (p) => ({ urgent: '紧急', high: '高', mid: '中', low: '低' }[p] || p)

// 拖拽
const onDragStart = (e, t) => {
  draggingTicketId.value = t.id
  e.dataTransfer.setData('text/plain', t.id)
  e.dataTransfer.effectAllowed = 'move'
}

const onDrop = (e, s) => {
  e.preventDefault()
  const tid = Number(draggingTicketId.value)
  draggingTicketId.value = null
  const ticket = tickets.find(t => t.id === tid)
  if (!ticket) { ElMessage.warning('工单已被派走'); return }
  pendingTicket.value = ticket
  pendingStaff.value = s
  // 仅预览校验结果，真正派单在用户点击「确认派单」时执行
  dispatchResult.value = validateDispatch(ticket, s)
  confirmVisible.value = true
}

const doDispatch = (ticket, s) => {
  pendingTicket.value = ticket
  pendingStaff.value = s
  dispatchResult.value = validateDispatch(ticket, s)
  confirmVisible.value = true
}

const finalizeDispatch = () => {
  if (!pendingTicket.value || !pendingStaff.value) return
  const res = dispatchTicket(pendingTicket.value, pendingStaff.value)
  if (!res.ok) {
    dispatchResult.value = res
    return
  }
  confirmVisible.value = false
  selectedIds.value = selectedIds.value.filter(id => id !== pendingTicket.value.id)
  ElMessage.success(`已派给 ${pendingStaff.value.name}`)
}

// status dot
const statusDotClass = (s) => `status-dot--${s}`
</script>

<style scoped lang="scss">
.dispatch-board {
  padding: 16px; background: var(--zg-canvas-mist);
  min-height: calc(100vh - 100px); font-family: var(--zg-font-sans);
}

.top-bar {
  display: flex; justify-content: space-between; align-items: center;
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 18px 24px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px;
  h2 { margin: 0; font-size: 20px; }
  &__sub { margin: 4px 0 0; font-size: 13px; color: var(--zg-ink-tertiary); }
}

.main { display: grid; grid-template-columns: 360px 1fr; gap: 16px; align-items: start; }
.card {
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 14px 16px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px;
  &__title { font-weight: 600; font-size: 14px; color: var(--zg-ink-primary); margin-bottom: 12px;
    padding-left: 10px; border-left: 3px solid var(--zg-brand-primary);
    display: flex; align-items: center; gap: 8px;
    .sub { font-size: 12px; font-weight: 400; color: var(--zg-ink-tertiary); padding: 0; border-left: none; margin-left: auto; }
  }
}

.pool-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }

.ticket-list { display: flex; flex-direction: column; gap: 8px; max-height: 70vh; overflow-y: auto; }
.ticket-card {
  border: 1px solid var(--zg-line-soft); border-radius: var(--zg-radius-md);
  padding: 10px 12px; cursor: pointer;
  display: flex; gap: 8px; transition: all .15s;
  &:hover { border-color: var(--zg-brand-primary); box-shadow: var(--zg-shadow-card-hover); }
  &--selected { border-color: var(--zg-brand-primary); background: var(--zg-brand-soft); }
  &--urgent { border-left: 3px solid var(--zg-rose-danger); }
  &__check { padding-top: 2px; }
  &__body { flex: 1; min-width: 0; }
  &__top { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; flex-wrap: wrap; }
  &__no { font-family: var(--zg-font-mono); font-size: 11px; color: var(--zg-ink-tertiary); }
  &__title { font-weight: 600; font-size: 13px; color: var(--zg-ink-primary); margin-bottom: 4px; }
  &__meta { display: flex; gap: 10px; font-size: 11px; color: var(--zg-ink-secondary); flex-wrap: wrap; }
  .need-cert { color: var(--zg-rose-danger); font-weight: 600; }
}

.card--recommend { background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%); }
.recommend-row { display: flex; flex-direction: column; gap: 8px; }
.rec-ticket {
  font-weight: 600; font-size: 12px; color: var(--zg-brand-deep); padding: 6px 10px;
  background: rgba(255,255,255,.7); border-radius: var(--zg-radius-sm); margin-top: 4px;
}
.rec-item {
  display: grid; grid-template-columns: 60px 1fr auto auto; gap: 10px; align-items: center;
  padding: 10px 12px; background: #fff; border-radius: var(--zg-radius-md);
  border: 1px solid var(--zg-line-soft);
  &__rank { font-size: 11px; font-weight: 700; color: var(--zg-brand-primary); }
  &__name { font-weight: 600; font-size: 13px; display: flex; align-items: center; gap: 6px; }
  &__sub { font-size: 11px; color: var(--zg-ink-tertiary); margin-top: 2px; }
  &__score { text-align: center; min-width: 70px; strong { display: block; font-size: 18px; color: var(--zg-brand-primary); font-variant-numeric: tabular-nums; } span { font-size: 10px; color: var(--zg-ink-tertiary); } }
}
.rec-empty { padding: 10px 12px; font-size: 12px; color: var(--zg-ink-tertiary); background: rgba(255,255,255,.7); border-radius: var(--zg-radius-sm); }

.staff-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
.staff-card {
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: var(--zg-radius-lg);
  padding: 12px; display: flex; gap: 10px; transition: all .15s;
  &--dropable { border-color: var(--zg-brand-primary); background: var(--zg-brand-soft); box-shadow: 0 0 0 2px rgba(99,102,241,0.2); }
  &:hover { box-shadow: var(--zg-shadow-card-hover); }
  &__avatar { width: 40px; height: 40px; border-radius: 50%; color: #fff; font-weight: 700; font-size: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  &__body { flex: 1; min-width: 0; }
  &__name-row { display: flex; justify-content: space-between; align-items: center; }
  &__name { font-weight: 600; font-size: 14px; }
  &__team { font-size: 11px; color: var(--zg-ink-tertiary); margin-bottom: 4px; }
  &__skills { display: flex; gap: 2px; flex-wrap: wrap; margin-bottom: 6px; }
  &__load { display: flex; align-items: center; gap: 6px; font-size: 11px; color: var(--zg-ink-tertiary); margin-bottom: 4px; }
  &__load-val { font-family: var(--zg-font-mono); min-width: 40px; text-align: right; }
  &__gps { font-size: 10px; color: var(--zg-ink-tertiary); font-family: var(--zg-font-mono); }
}

.status-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; &--idle { background: var(--zg-whisper-tertiary); } &--working { background: var(--zg-emerald-success); box-shadow: 0 0 0 3px rgba(34,197,94,.15); } &--patrol { background: var(--zg-indigo-info); box-shadow: 0 0 0 3px rgba(99,102,241,.15); } }

.staff-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; }

.map-wrap .map-card { max-width: 900px; }
.map-svg { width: 100%; height: auto; border-radius: var(--zg-radius-md); border: 1px solid var(--zg-line-soft); }
.map-legend { display: flex; gap: 16px; margin-top: 8px; font-size: 12px; color: var(--zg-ink-secondary); align-items: center; }
.lg-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 4px; vertical-align: middle; }
.lg-line { display: inline-block; width: 20px; height: 0; border-top: 2px dashed #6366f1; margin-right: 4px; vertical-align: middle; }

.confirm-info { font-size: 13px; line-height: 2; div { display: block; margin-bottom: 4px; } }
.warn-notice { background: var(--zg-orange-soft); color: var(--zg-orange-warning); padding: 8px 12px; border-radius: var(--zg-radius-sm); }
.err-notice { background: var(--zg-rose-soft); color: var(--zg-rose-danger); padding: 8px 12px; border-radius: var(--zg-radius-sm); }
</style>
