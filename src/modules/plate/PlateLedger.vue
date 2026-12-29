<!--
  力唯中天数智照明 · 二维板实施与验收 · 二维板管理
  业务域：plate
  功能：全局流水生成二维码（WB-2026-0001，不带道路信息）→ 发放给施工队/工单 → 施工端扫码绑定 → 归属道路由现场上报确定 → 台账 → 更换/替换（版本链）
-->
<template>
  <section class="zg-pledger">
    <header class="zg-pledger__head">
      <div class="zg-pledger__headline">
        <div class="zg-pledger__sigil"><el-icon :size="22"><Postcard /></el-icon></div>
        <div class="zg-pledger__copy">
          <h1 class="zg-pledger__title">二维板管理</h1>
          <p class="zg-pledger__sub">一板一码（全局流水 WB-2026-0001，不带道路信息）· 生成 → 发放 → 施工端扫码绑定 → 归属道路由现场上报确定 → 更换 / 替换</p>
        </div>
      </div>
      <div class="zg-pledger__cta">
        <el-button type="primary" @click="openGenDlg"><el-icon><Plus /></el-icon>生成二维码</el-button>
        <el-button @click="openIssueDlg"><el-icon><Promotion /></el-icon>批量发放</el-button>
      </div>
    </header>

    <!-- KPI -->
    <div class="zg-pledger__kpi">
      <div v-for="k in kpis" :key="k.label" class="zg-kpi" :class="k.tone">
        <span class="zg-kpi__num">{{ k.value }}</span>
        <span class="zg-kpi__lbl">{{ k.label }}</span>
        <span class="zg-kpi__sub">{{ k.sub }}</span>
      </div>
    </div>

    <!-- 筛选 + 表格 -->
    <div class="zg-panel">
      <div class="zg-filterband">
        <el-select v-model="filterStatus" placeholder="全部状态" clearable style="width: 150px">
          <el-option v-for="st in statusOptions" :key="st" :label="st" :value="st" />
        </el-select>
        <el-select v-model="filterTeam" placeholder="全部施工队" clearable style="width: 180px">
          <el-option v-for="t in plateState.teams" :key="t.id" :label="t.name" :value="t.id" />
        </el-select>
        <el-input v-model="keyword" placeholder="搜索二维板编号 / 道路 / 杆位" clearable style="width: 240px">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <span class="zg-filterband__count">共 {{ filtered.length }} 块</span>
      </div>

      <el-table :data="paged" stripe size="small" class="zg-table">
        <el-table-column label="二维板编号" width="160">
          <template #default="{ row }">
            <span class="zg-code" :class="{ 'is-void': row.status === '已作废' }">{{ row.plateNo }}</span>
            <el-tag v-if="row.version > 1" size="small" type="warning" effect="plain" style="margin-left: 4px">v{{ row.version }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="二维码" width="76" align="center">
          <template #default="{ row }">
            <img v-if="qrMap[row.plateNo]" :src="qrMap[row.plateNo]" class="zg-qrthumb" :class="{ 'is-void': row.status === '已作废' }" @click="openQrDlg(row)" />
            <span v-else class="zg-muted">…</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="106">
          <template #default="{ row }">
            <el-tag size="small" :type="plateStatusTag(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="归属道路（上报后确定）" min-width="180">
          <template #default="{ row }">
            <template v-if="poleOf(row)">
              <b class="zg-road">{{ poleOf(row).roadName }}</b>
              <span class="zg-muted"> · {{ poleOf(row).roadSide }}</span>
            </template>
            <span v-else class="zg-muted">— 未上报</span>
          </template>
        </el-table-column>
        <el-table-column label="绑定杆位" width="140">
          <template #default="{ row }">
            <span v-if="row.poleId" class="zg-pole">{{ row.poleId.replace('PO-', '') }}</span>
            <span v-else class="zg-muted">未绑定</span>
          </template>
        </el-table-column>
        <el-table-column label="发放队伍" width="140">
          <template #default="{ row }">{{ getTeam(row.issuedTo)?.name || '-' }}</template>
        </el-table-column>
        <el-table-column label="关联工单" width="130">
          <template #default="{ row }">
            <span v-if="row.issuedWo" class="zg-code">{{ row.issuedWo }}</span>
            <span v-else class="zg-muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="200">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openQrDlg(row)">二维码</el-button>
            <el-button link type="primary" size="small" @click="openHistoryDlg(row)">记录</el-button>
            <el-button v-if="row.poleId && row.status !== '已作废'" link type="warning" size="small" @click="openReplaceDlg(row)">更换/替换</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="zg-pagerbar">
        <el-pagination v-model:current-page="page" v-model:page-size="size" :total="filtered.length" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" background small />
      </div>
    </div>

    <!-- 生成二维码 -->
    <el-dialog v-model="genDlg.open" title="批量生成二维板二维码" width="500px" destroy-on-close>
      <el-form :model="genDlg.model" label-width="96px" label-position="left">
        <el-form-item label="生成数量" required>
          <el-input-number v-model="genDlg.model.count" :min="1" :max="200" />
          <span class="zg-tip" style="margin-left: 10px">一板一码，全局流水号自动续号</span>
        </el-form-item>
        <el-form-item label="号段预览">
          <span class="zg-code">{{ genPreview }}</span>
        </el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">二维码内容为二维板编号（全局流水，如 WB-2026-0041），生成时不带道路 / 线路 / 路段信息；最终归属道路由施工队现场上报的定位经纬度与道路信息确定。派单时系统按计划数量自动发放二维码，也可在此手动发放。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="genDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitGen">生成</el-button>
      </template>
    </el-dialog>

    <!-- 批量发放 -->
    <el-dialog v-model="issueDlg.open" title="发放二维板二维码" width="500px" destroy-on-close>
      <el-form :model="issueDlg.model" label-width="96px" label-position="left">
        <el-form-item label="施工队" required>
          <el-select v-model="issueDlg.model.teamId" style="width: 100%" placeholder="请选择施工队" @change="onIssueTeamChange">
            <el-option v-for="t in plateState.teams" :key="t.id" :label="`${t.name}（队长 ${t.leader}）`" :value="t.id" :disabled="t.status === '停用'" />
          </el-select>
        </el-form-item>
        <el-form-item label="关联工单">
          <el-select v-model="issueDlg.model.woId" style="width: 100%" placeholder="可不关联（仅发给施工队）" clearable>
            <el-option v-for="w in teamWos" :key="w.id" :label="`${w.id} · ${w.type}（${w.doneQty}/${w.planQty}）`" :value="w.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="发放数量" required>
          <el-input-number v-model="issueDlg.model.count" :min="1" :max="Math.max(1, stockCount)" />
          <span class="zg-tip" style="margin-left: 10px">库存「已制板」{{ stockCount }} 块</span>
        </el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">发放后二维码状态变为「已发放」，施工队可在施工小程序端扫码绑定（一板一杆，不可重复绑定）；派单时系统也会自动发放对应数量的二维码。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="issueDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitIssue">确认发放</el-button>
      </template>
    </el-dialog>

    <!-- 二维码预览 -->
    <el-dialog v-model="qrDlg.open" :title="`二维板二维码 · ${qrDlg.plateNo}`" width="380px" destroy-on-close>
      <div class="zg-qrbox">
        <img v-if="qrDlg.big" :src="qrDlg.big" class="zg-qrbig" :class="{ 'is-void': qrDlg.status === '已作废' }" />
        <div class="zg-qrbox__no">{{ qrDlg.plateNo }}</div>
        <div class="zg-qrbox__meta">二维码内容：{{ qrDlg.plateNo }} · 状态：{{ qrDlg.status }}</div>
        <div class="zg-tip" style="text-align: center">二维码不带道路信息；施工队现场扫码绑定后，归属道路由上报的定位与道路信息确定</div>
        <el-button type="primary" size="small" :disabled="!qrDlg.big" @click="downloadQr"><el-icon><Download /></el-icon>下载 PNG</el-button>
      </div>
    </el-dialog>

    <!-- 记录 -->
    <el-dialog v-model="histDlg.open" :title="`二维板记录 · ${histDlg.plateNo}`" width="520px" destroy-on-close>
      <div class="zg-hist">
        <div v-for="(h, i) in histDlg.history" :key="i" class="zg-hist__row">
          <span class="zg-hist__dot"></span>
          <div class="zg-hist__body">
            <div><b>{{ h.action }}</b><span class="zg-hist__at">{{ h.at }}</span></div>
            <div class="zg-hist__note">{{ h.note }}</div>
          </div>
        </div>
      </div>
    </el-dialog>

    <!-- 更换/替换 -->
    <el-dialog v-model="replaceDlg.open" title="更换 / 替换二维板" width="500px" destroy-on-close>
      <el-form :model="replaceDlg.model" label-width="96px" label-position="left">
        <el-form-item label="原二维码">
          <span class="zg-code">{{ replaceDlg.oldNo }}</span>
          <span class="zg-tip" style="margin-left: 10px">原板作废，新板继承杆位绑定（版本 +1）</span>
        </el-form-item>
        <el-form-item label="绑定杆位">
          <span class="zg-pole">{{ replaceDlg.poleId?.replace('PO-', '') || '-' }}</span>
          <span class="zg-tip" style="margin-left: 10px">{{ replaceDlg.roadName }}</span>
        </el-form-item>
        <el-form-item label="更换原因" required>
          <el-select v-model="replaceDlg.model.reason" style="width: 100%">
            <el-option v-for="r in replaceReasons" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
        <el-form-item label="新二维码">
          <span class="zg-code">{{ replaceDlg.newNo }}</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replaceDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitReplace">确认更换</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watchEffect } from 'vue'
import { ElMessage } from 'element-plus'
import { Postcard, Plus, Promotion, Search, Download } from '@element-plus/icons-vue'
import QRCode from 'qrcode'
import {
  plateState,
  getTeam,
  getPole,
  generatePlates,
  issuePlates,
  replacePlate,
  plateStatusTag
} from '@/shared/stores/plateStore.js'

const statusOptions = ['已制板', '已发放', '初采待确认', '待复测', '验收通过', '待整改', '已作废']
const filterStatus = ref('')
const filterTeam = ref('')
const keyword = ref('')
const page = ref(1)
const size = ref(10)

const poleOf = (row) => (row.poleId ? getPole(row.poleId) : null)

const filtered = computed(() =>
  plateState.plates
    .filter((p) => (!filterStatus.value || p.status === filterStatus.value))
    .filter((p) => (!filterTeam.value || p.issuedTo === filterTeam.value))
    .filter((p) => {
      const kw = keyword.value.trim().toUpperCase()
      if (!kw) return true
      const pole = poleOf(p)
      return p.plateNo.toUpperCase().includes(kw) || (pole && (pole.roadName || '').includes(kw)) || (p.issuedWo || '').toUpperCase().includes(kw)
    })
    .slice()
    .reverse()
)
const paged = computed(() => filtered.value.slice((page.value - 1) * size.value, page.value * size.value))
watchEffect(() => {
  if (page.value > 1 && (page.value - 1) * size.value >= filtered.value.length) page.value = 1
})

const kpis = computed(() => {
  const s = plateState
  return [
    { label: '二维码总数', value: s.plates.length, sub: '一板一码（全局流水）', tone: 'primary' },
    { label: '库存已制板', value: s.plates.filter((p) => p.status === '已制板').length, sub: '可发放 / 派单自动发放', tone: 'info' },
    { label: '已发放待作业', value: s.plates.filter((p) => p.status === '已发放').length, sub: '已发给施工队/工单', tone: 'primary' },
    { label: '初采待确认 / 待复测', value: s.plates.filter((p) => ['初采待确认', '待复测'].includes(p.status)).length, sub: '施工端已扫码上报', tone: 'warning' },
    { label: '验收通过', value: s.plates.filter((p) => p.status === '验收通过').length, sub: '位置已确认', tone: 'success' },
    { label: '待整改 / 作废', value: s.plates.filter((p) => ['待整改', '已作废'].includes(p.status)).length, sub: `其中作废 ${s.plates.filter((p) => p.status === '已作废').length} 块`, tone: 'danger' }
  ]
})

// ---------- 二维码缩略图 ----------
const qrMap = reactive({})
watchEffect(() => {
  paged.value.forEach(async (p) => {
    if (qrMap[p.plateNo]) return
    try {
      qrMap[p.plateNo] = await QRCode.toDataURL(p.plateNo, { width: 96, margin: 1, color: { dark: '#1e293b', light: '#ffffff' } })
    } catch (e) {
      /* ignore */
    }
  })
})

// ---------- 生成二维码 ----------
const genDlg = reactive({ open: false, model: { count: 10 } })
const genPreview = computed(() => {
  const y = new Date().getFullYear()
  const start = plateState.seq.plate
  const n = Math.max(1, Number(genDlg.model.count) || 1)
  const s = `WB-${y}-${String(start).padStart(4, '0')}`
  const e = `WB-${y}-${String(start + n - 1).padStart(4, '0')}`
  return n === 1 ? s : `${s} ~ ${e}（共 ${n} 块）`
})
function openGenDlg() {
  genDlg.model = { count: 10 }
  genDlg.open = true
}
function submitGen() {
  const r = generatePlates(genDlg.model.count)
  if (!r.ok) return ElMessage.warning(r.msg)
  ElMessage.success(`已生成 ${r.created.length} 块二维码（${r.batchNo}）：${r.created[0].plateNo} ~ ${r.created[r.created.length - 1].plateNo}`)
  genDlg.open = false
}

// ---------- 发放 ----------
const issueDlg = reactive({ open: false, model: { teamId: '', woId: '', count: 1 } })
const stockCount = computed(() => plateState.plates.filter((p) => p.status === '已制板').length)
const teamWos = computed(() => plateState.workOrders.filter((w) => w.teamId === issueDlg.model.teamId && w.status !== '已通过'))
function openIssueDlg() {
  if (stockCount.value <= 0) return ElMessage.warning('暂无「已制板」二维码，请先生成二维码')
  const team = plateState.teams.find((t) => t.status !== '停用')
  issueDlg.model = { teamId: team?.id || '', woId: '', count: Math.min(1, stockCount.value) }
  issueDlg.open = true
}
function onIssueTeamChange() {
  issueDlg.model.woId = ''
}
function submitIssue() {
  const m = issueDlg.model
  if (!m.teamId) return ElMessage.warning('请选择施工队')
  const r = issuePlates({ teamId: m.teamId, woId: m.woId, count: m.count })
  if (!r.ok) return ElMessage.warning(r.msg)
  ElMessage.success(`已发放 ${r.plates.length} 块二维码给 ${getTeam(m.teamId)?.name}`)
  issueDlg.open = false
}

// ---------- 二维码预览 ----------
const qrDlg = reactive({ open: false, plateNo: '', status: '', big: '' })
async function openQrDlg(row) {
  qrDlg.plateNo = row.plateNo
  qrDlg.status = row.status
  qrDlg.big = ''
  qrDlg.open = true
  qrDlg.big = await QRCode.toDataURL(row.plateNo, { width: 300, margin: 2, color: { dark: '#1e293b', light: '#ffffff' } })
}
function downloadQr() {
  const a = document.createElement('a')
  a.href = qrDlg.big
  a.download = `${qrDlg.plateNo}.png`
  a.click()
}

// ---------- 记录 ----------
const histDlg = reactive({ open: false, plateNo: '', history: [] })
function openHistoryDlg(row) {
  histDlg.plateNo = row.plateNo
  histDlg.history = row.history || []
  histDlg.open = true
}

// ---------- 更换/替换 ----------
const replaceReasons = ['现场破损', '二维码污损无法识别', '安装错误', '其他']
const replaceDlg = reactive({ open: false, oldNo: '', poleId: '', roadName: '', newNo: '', model: { reason: '现场破损' } })
function openReplaceDlg(row) {
  const pole = poleOf(row)
  const version = (row.version || 1) + 1
  replaceDlg.oldNo = row.plateNo
  replaceDlg.poleId = row.poleId
  replaceDlg.roadName = pole ? `${pole.roadName} ${pole.roadSide}${pole.stakeNo ? ' ' + pole.stakeNo : ''}` : '-'
  replaceDlg.newNo = `${row.plateNo.replace(/-R\d+$/, '')}-R${version}`
  replaceDlg.model = { reason: '现场破损' }
  replaceDlg.open = true
}
function submitReplace() {
  if (!replaceDlg.model.reason) return ElMessage.warning('请选择更换原因')
  const r = replacePlate(replaceDlg.oldNo, replaceDlg.model.reason)
  if (!r.ok) return ElMessage.warning(r.msg)
  ElMessage.success(`已更换为 ${r.plate.plateNo}，原板已作废`)
  replaceDlg.open = false
}
</script>

<style scoped lang="scss">
.zg-pledger {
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
  .zg-pledger__kpi { grid-template-columns: repeat(3, 1fr); }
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
.zg-filterband { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 12px 14px; background: #f8fafc; border-radius: 10px; margin-bottom: 12px;
  &__count { margin-left: auto; font-size: 12px; color: #64748b; } }
.zg-table { width: 100%; }
.zg-qrthumb { width: 36px; height: 36px; border: 1px solid #e2e8f0; border-radius: 6px; cursor: pointer; background: #fff; &.is-void { opacity: 0.35; } }
.zg-code { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 600; color: #6366f1; &.is-void { color: #94a3b8; text-decoration: line-through; } }
.zg-pole { font-family: ui-monospace, monospace; font-size: 12px; color: #0f766e; font-weight: 600; }
.zg-road { color: #1e293b; }
.zg-muted { color: #94a3b8; }
.zg-tip { font-size: 12px; color: #94a3b8; line-height: 1.5; }
.zg-pagerbar { display: flex; justify-content: flex-end; margin-top: 12px; }
.zg-qrbox { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.zg-qrbig { width: 240px; height: 240px; border: 1px solid #e2e8f0; border-radius: 10px; background: #fff; &.is-void { opacity: 0.4; } }
.zg-qrbox__no { font-family: ui-monospace, monospace; font-size: 18px; font-weight: 700; color: #1e293b; letter-spacing: 0.5px; }
.zg-qrbox__meta { font-size: 12px; color: #64748b; }
.zg-hist { display: flex; flex-direction: column; gap: 12px; }
.zg-hist__row { display: flex; gap: 10px; }
.zg-hist__dot { width: 8px; height: 8px; border-radius: 50%; background: #6366f1; margin-top: 6px; flex-shrink: 0; }
.zg-hist__body { flex: 1; display: flex; flex-direction: column; gap: 3px; b { font-size: 13px; color: #1e293b; } }
.zg-hist__at { font-size: 11px; color: #94a3b8; margin-left: 8px; }
.zg-hist__note { font-size: 12px; color: #64748b; }
</style>
