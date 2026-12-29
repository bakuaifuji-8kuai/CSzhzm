<!--
  力唯中天数智照明 · 二维板实施与验收 · 二维板实施分包（工单派发）
  业务域：plate
  功能：直接派单给施工队（任务类型 + 计划数量 + 完成期限 + BOM 设备），不指定线路/路段/号段；
       派单自动发放对应数量二维码并生成已签收设备池；作业位置与归属道路由施工队现场上报确定
-->
<template>
  <section class="zg-psplit">
    <header class="zg-psplit__head">
      <div class="zg-psplit__headline">
        <div class="zg-psplit__sigil"><el-icon :size="22"><Connection /></el-icon></div>
        <div class="zg-psplit__copy">
          <h1 class="zg-psplit__title">二维板实施分包</h1>
          <p class="zg-psplit__sub">直接派单给施工队：任务类型 + 计划数量 + 完成期限（不指定线路 / 路段 / 号段，作业位置由施工队现场上报的定位与道路信息确定）</p>
        </div>
      </div>
      <div class="zg-psplit__cta">
        <el-button @click="go('/ops/plate/scope')"><el-icon><MapLocation /></el-icon>道路管理</el-button>
        <el-button @click="go('/ops/plate/teams')"><el-icon><UserFilled /></el-icon>施工队与账号</el-button>
        <el-button type="primary" @click="openWoDlg"><el-icon><Plus /></el-icon>派单</el-button>
      </div>
    </header>

    <!-- KPI -->
    <div class="zg-psplit__kpi">
      <div v-for="k in kpis" :key="k.label" class="zg-kpi" :class="k.tone">
        <span class="zg-kpi__num">{{ k.value }}</span>
        <span class="zg-kpi__lbl">{{ k.label }}</span>
        <span class="zg-kpi__sub">{{ k.sub }}</span>
      </div>
    </div>

    <div class="zg-panel">
      <div class="zg-panel__title">
        <span>施工工单（{{ plateState.workOrders.length }}）</span>
        <span class="zg-panel__hint">派单必须设置完成期限（不晚于项目结束日期）；系统按计划数量自动发放二维码，并按 BOM 生成已签收设备池；逾期工单标红并在施工端提醒</span>
      </div>
      <el-table :data="plateState.workOrders" stripe size="small" class="zg-table" :row-class-name="rowClassName">
        <el-table-column label="工单号" width="130">
          <template #default="{ row }"><span class="zg-code">{{ row.woNo }}</span></template>
        </el-table-column>
        <el-table-column label="任务类型" width="96">
          <template #default="{ row }">
            <el-tag size="small" :type="typeTag(row.type)" effect="light">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="施工队" width="150">
          <template #default="{ row }">{{ getTeam(row.teamId)?.name || '-' }}</template>
        </el-table-column>
        <el-table-column label="计划 / 已移交" width="160">
          <template #default="{ row }">
            <div class="zg-prog">
              <el-progress :percentage="Math.round((row.doneQty / row.planQty) * 100)" :stroke-width="8" :show-text="false" :status="row.doneQty >= row.planQty ? 'success' : undefined" />
              <span>{{ row.doneQty }}/{{ row.planQty }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="设备挂接（BOM）" min-width="190">
          <template #default="{ row }">
            <span class="zg-bom">{{ bomText(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="完成期限" width="176">
          <template #default="{ row }">
            <div class="zg-due">
              <span class="zg-due__date" :class="{ 'is-over': taskDeadlineState(row).overdue }">{{ row.deadline || '未设期限' }}</span>
              <el-tag size="small" :type="dueTagType(taskDeadlineState(row).tone)" effect="light">{{ taskDeadlineState(row).text }}</el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="taskStatusTag(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="110">
          <template #default="{ row }">
            <el-button v-if="row.status === '待开始' && row.doneQty === 0" link type="danger" size="small" @click="cancelWo(row)">撤销</el-button>
            <span v-else class="zg-muted">—</span>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="!plateState.workOrders.length" class="zg-empty">暂无施工工单，点击右上角「派单」给施工队安排任务</div>
    </div>

    <!-- 派单 -->
    <el-dialog v-model="woDlg.open" title="派单给施工队" width="560px" destroy-on-close>
      <el-form :model="woDlg.model" label-width="126px" label-position="left">
        <el-form-item label="施工队" required>
          <el-select v-model="woDlg.model.teamId" style="width: 100%" placeholder="请选择施工队">
            <el-option v-for="t in plateState.teams" :key="t.id" :label="`${t.name}（队长 ${t.leader}）`" :value="t.id" :disabled="t.status === '停用'" />
          </el-select>
          <div class="zg-tip" style="width: 100%">
            施工队与工人账号在「施工队与账号」维护；
            <el-button link type="primary" size="small" @click="go('/ops/plate/teams')">去管理</el-button>
          </div>
        </el-form-item>
        <el-form-item label="任务类型" required>
          <el-radio-group v-model="woDlg.model.type">
            <el-radio-button v-for="t in TASK_TYPES" :key="t" :value="t">{{ t }}</el-radio-button>
          </el-radio-group>
          <div class="zg-tip" style="width: 100%">{{ typeHint }}</div>
        </el-form-item>
        <el-form-item label="计划数量" required>
          <el-input-number v-model="woDlg.model.planQty" :min="1" :max="30" />
          <span class="zg-tip" style="margin-left: 10px">{{ qtyUnit }}（一杆一单，施工端每上报 1 个杆位计 1）</span>
        </el-form-item>
        <el-form-item label="完成期限" required>
          <el-date-picker
            v-model="woDlg.model.deadline"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择任务完成截止日期"
            style="width: 100%"
            :clearable="false"
            :disabled-date="disabledDeadline"
          />
          <div class="zg-tip" style="width: 100%">
            必填：不得早于今天，且须在项目结束日期（{{ projEndDate }}）前完成；到期未完成将标记「已逾期」并在施工端提醒。
          </div>
        </el-form-item>
        <el-form-item label="设备挂接（BOM）">
          <div class="zg-bomlist">
            <span v-for="b in bomLines" :key="b" class="zg-bomchip">{{ b }}</span>
            <span v-if="!bomLines.length" class="zg-tip">本任务无需挂接设备（仅扫码 + 位置初采）</span>
          </div>
          <div class="zg-tip" style="width: 100%">派单后按 BOM 自动生成已签收设备池（每杆位 1 套），施工端扫码挂接时校验型号 / 工单 / 签收状态</div>
        </el-form-item>
        <el-form-item label="二维码发放">
          <span class="zg-tip">
            库存「已制板」<b class="zg-stock">{{ stockCount }}</b> 块；派单将按计划数量自动发放
            <b :class="stockCount < woDlg.model.planQty ? 'zg-bad' : 'zg-ok'">{{ woDlg.model.planQty }}</b> 块给该施工队/工单
            <template v-if="stockCount < woDlg.model.planQty">（库存不足，请先到「二维板管理」生成二维码）</template>
          </span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="woDlg.open = false">取消</el-button>
        <el-button type="primary" :disabled="stockCount < woDlg.model.planQty" @click="submitWo">确定派单</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Connection, MapLocation, UserFilled, Plus } from '@element-plus/icons-vue'
import {
  plateState,
  getTeam,
  getProject,
  assignWorkOrder,
  cancelWorkOrder,
  taskStatusTag,
  taskDeadlineState,
  todayYmd,
  TASK_TYPES,
  bomForType
} from '@/shared/stores/plateStore.js'

const router = useRouter()
function go(path) {
  router.push(path).catch(() => {})
}

const overdueCount = computed(() => plateState.workOrders.filter((w) => taskDeadlineState(w).overdue).length)
const kpis = computed(() => {
  const s = plateState
  const wos = s.workOrders
  const active = wos.filter((w) => ['进行中', '待验收', '整改中'].includes(w.status)).length
  return [
    { label: '施工队', value: s.teams.length, sub: `启用 ${s.teams.filter((t) => t.status !== '停用').length} 支`, tone: 'primary' },
    { label: '施工工单', value: wos.length, sub: `已移交杆位 ${s.poles.length} 个`, tone: 'info' },
    { label: '待开始', value: wos.filter((w) => w.status === '待开始').length, sub: '已发放二维码与设备', tone: 'info' },
    { label: '进行中', value: active, sub: `待验收 ${wos.filter((w) => w.status === '待验收').length} · 整改 ${wos.filter((w) => w.status === '整改中').length}`, tone: 'primary' },
    { label: '逾期工单', value: overdueCount.value, sub: '到期未完成，施工端标红', tone: overdueCount.value ? 'danger' : 'success' },
    { label: '已通过', value: wos.filter((w) => w.status === '已通过').length, sub: `验收通过杆位 ${s.poles.filter((p) => p.positionStatus === '验收通过').length} 个`, tone: 'success' }
  ]
})

const stockCount = computed(() => plateState.plates.filter((p) => p.status === '已制板').length)

function typeTag(type) {
  if (type === '立杆') return 'warning'
  if (type === '装板') return 'primary'
  return 'success'
}
function bomText(row) {
  const b = row.bom || {}
  const parts = []
  if (b.pole?.qty) parts.push(`杆体×${b.pole.qty}`)
  if (b.lamp?.qty) parts.push(`灯具×${b.lamp.qty}`)
  if (b.ctrl?.qty) parts.push(`控制器×${b.ctrl.qty}`)
  return parts.length ? parts.join(' + ') : '无需设备（仅位置初采）'
}

// ---------- 完成期限 ----------
const projEndDate = computed(() => {
  const p = getProject(plateState.projects[0]?.id || 'P1')
  return p?.endDate || ''
})
function ymdMs(ymd) {
  const [y, m, d] = String(ymd || '').split('-').map(Number)
  if (!y || !m || !d) return NaN
  return new Date(y, m - 1, d).getTime()
}
function disabledDeadline(date) {
  const t = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  if (t < ymdMs(todayYmd())) return true
  if (projEndDate.value && t > ymdMs(projEndDate.value)) return true
  return false
}
function defaultDeadline() {
  const today = todayYmd()
  const d = new Date()
  d.setDate(d.getDate() + 14)
  const p = (n) => String(n).padStart(2, '0')
  let s = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
  if (projEndDate.value && s > projEndDate.value) s = projEndDate.value
  return s < today ? today : s
}
function dueTagType(tone) {
  if (tone === 'danger') return 'danger'
  if (tone === 'warning') return 'warning'
  if (tone === 'done') return 'success'
  return 'info'
}
function rowClassName({ row }) {
  return taskDeadlineState(row).overdue ? 'zg-row-overdue' : ''
}

// ---------- 派单 ----------
const woDlg = reactive({ open: false, model: { teamId: '', type: '立杆', planQty: 5, deadline: '' } })
const qtyUnit = computed(() => (woDlg.model.type === '立杆' ? '根' : woDlg.model.type === '装板' ? '块' : '个杆位'))
const typeHint = computed(() => {
  if (woDlg.model.type === '立杆') return '施工端：扫码 → 位置初采（定位/道路/桩号/道路侧/照片）→ 设备挂接（杆体+灯具+控制器）→ 自检移交'
  if (woDlg.model.type === '装板') return '施工端：扫码 → 位置初采 → 设备挂接（灯具+控制器）→ 自检移交'
  return '施工端：扫码 → 位置初采（定位/道路/桩号/道路侧/照片）→ 自检移交（无需挂接设备）'
})
const bomLines = computed(() => {
  const b = bomForType(woDlg.model.type)
  const out = []
  if (b.pole.qty) out.push(`物理杆体 · ${b.pole.model} × ${b.pole.qty}`)
  if (b.lamp.qty) out.push(`灯具 · ${b.lamp.model} × ${b.lamp.qty}`)
  if (b.ctrl.qty) out.push(`单灯控制器 · ${b.ctrl.model} × ${b.ctrl.qty}`)
  return out
})
function openWoDlg() {
  const proj = getProject(plateState.projects[0]?.id || 'P1')
  if (proj?.endDate && proj.endDate < todayYmd()) return ElMessage.warning(`项目已结束（${proj.endDate}），无法继续派单`)
  const activeTeams = plateState.teams.filter((t) => t.status !== '停用')
  if (!activeTeams.length) return ElMessage.warning('暂无可用施工队，请先到「施工队与账号」新增施工队')
  woDlg.model = { teamId: activeTeams[0].id, type: '立杆', planQty: 5, deadline: defaultDeadline() }
  woDlg.open = true
}
function submitWo() {
  const m = woDlg.model
  if (!m.deadline) return ElMessage.warning('请设置任务完成期限（截止日期）')
  const res = assignWorkOrder({ type: m.type, teamId: m.teamId, planQty: m.planQty, deadline: m.deadline })
  if (!res.ok) return ElMessage.warning(res.msg)
  woDlg.open = false
  ElMessage.success(`已派单 ${res.wo.woNo}（${res.wo.type} × ${res.wo.planQty}）给 ${getTeam(res.wo.teamId)?.name}，自动发放二维码 ${res.issued} 块，完成期限 ${res.wo.deadline}`)
}
function cancelWo(row) {
  ElMessageBox.confirm(`确认撤销工单 ${row.woNo}（${row.type} × ${row.planQty}）？撤销将回收已发放的二维码与设备池`, '撤销工单', { type: 'warning' })
    .then(() => {
      const r = cancelWorkOrder(row.id)
      if (!r.ok) return ElMessage.warning(r.msg)
      ElMessage.success('已撤销工单，二维码与设备已回收')
    })
    .catch(() => {})
}
</script>

<style scoped lang="scss">
.zg-psplit {
  padding: 24px;
  &__head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
  &__headline { display: flex; align-items: center; gap: 14px; }
  &__sigil { width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; display: flex; align-items: center; justify-content: center; }
  &__copy { display: flex; flex-direction: column; gap: 4px; }
  &__title { font-size: 20px; font-weight: 600; margin: 0; color: #18181b; }
  &__sub { font-size: 13px; color: #71717a; margin: 0; }
  &__cta { display: flex; gap: 10px; }
  &__kpi { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 16px; }
}
@media (max-width: 1280px) {
  .zg-psplit__kpi { grid-template-columns: repeat(3, 1fr); }
}
.zg-kpi {
  background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px;
  display: flex; flex-direction: column; gap: 2px;
  &__num { font-size: 22px; font-weight: 700; color: #1e293b; line-height: 1.2; }
  &__lbl { font-size: 12px; color: #64748b; }
  &__sub { font-size: 11px; color: #94a3b8; }
  &.primary { border-top: 3px solid #6366f1; }
  &.info { border-top: 3px solid #0ea5e9; }
  &.success { border-top: 3px solid #10b981; }
  &.warning { border-top: 3px solid #f59e0b; }
  &.danger { border-top: 3px solid #ef4444; }
}
.zg-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; }
.zg-panel__title { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 12px; flex-wrap: wrap; }
.zg-panel__hint { font-size: 12px; font-weight: 400; color: #94a3b8; }
.zg-prog { display: flex; align-items: center; gap: 8px;
  .el-progress { flex: 1; }
  span { font-size: 12px; color: #64748b; white-space: nowrap; }
}
.zg-bom { font-size: 12px; color: #475569; }
.zg-bomlist { display: flex; flex-wrap: wrap; gap: 6px; }
.zg-bomchip { font-size: 12px; color: #4338ca; background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 6px; padding: 2px 8px; }
.zg-stock { color: #4338ca; }
.zg-code { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 600; color: #6366f1; }
.zg-muted { color: #cbd5e1; }
.zg-ok { color: #059669; }
.zg-bad { color: #dc2626; font-weight: 700; }
.zg-empty { text-align: center; color: #94a3b8; font-size: 13px; padding: 26px 0; }
.zg-tip { font-size: 12px; color: #94a3b8; line-height: 1.5; }
.zg-table {
  width: 100%;
  :deep(.zg-row-overdue) td { background: #fff5f5 !important; }
}
.zg-due {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  &__date { font-family: ui-monospace, monospace; font-size: 12px; color: #334155; &.is-over { color: #dc2626; font-weight: 700; } }
}
</style>
