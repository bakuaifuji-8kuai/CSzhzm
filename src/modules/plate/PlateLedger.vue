<!--
  力唯中天数智照明 · 二维板实施与验收 · 二维板管理
  业务域：plate
  功能：按路段批量生成二维码（一板一码，真实可扫）→ 制板 → 发放给施工队 → 台账 → 更换/替换（版本链）
-->
<template>
  <section class="zg-pledger">
    <header class="zg-pledger__head">
      <div class="zg-pledger__headline">
        <div class="zg-pledger__sigil"><el-icon :size="22"><Postcard /></el-icon></div>
        <div class="zg-pledger__copy">
          <h1 class="zg-pledger__title">二维板管理</h1>
          <p class="zg-pledger__sub">一板一码（二维码）· 生成号段 → 制板 → 发放 → 台账 → 更换 / 替换（版本链可追溯）</p>
        </div>
      </div>
      <div class="zg-pledger__cta">
        <el-button type="primary" @click="openGenDlg"><el-icon><Plus /></el-icon>生成二维码号段</el-button>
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
        <el-select v-model="filterSection" placeholder="全部路段" clearable style="width: 200px">
          <el-option v-for="s in plateState.sections" :key="s.id" :label="s.name" :value="s.id" />
        </el-select>
        <el-select v-model="filterStatus" placeholder="全部状态" clearable style="width: 140px">
          <el-option v-for="st in statusOptions" :key="st" :label="st" :value="st" />
        </el-select>
        <el-input v-model="keyword" placeholder="搜索二维板编号 / 灯杆编号" clearable style="width: 240px">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <span class="zg-filterband__count">共 {{ filtered.length }} 块</span>
      </div>

      <el-table :data="paged" stripe size="small" class="zg-table">
        <el-table-column label="二维板编号" width="150">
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
        <el-table-column label="所属路段" width="150">
          <template #default="{ row }">{{ getSection(row.sectionId)?.name || '-' }}</template>
        </el-table-column>
        <el-table-column label="绑定灯杆" width="150">
          <template #default="{ row }">
            <span v-if="row.poleNo" class="zg-pole">{{ row.poleNo }}</span>
            <span v-else class="zg-muted">未绑定</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="96">
          <template #default="{ row }">
            <el-tag size="small" :type="plateStatusTag(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="装板验收" width="88">
          <template #default="{ row }">
            <el-tag v-if="row.weldVerify" size="small" :type="verifyTag(row.weldVerify)" effect="plain">{{ row.weldVerify }}</el-tag>
            <span v-else class="zg-muted">—</span>
          </template>
        </el-table-column>
        <el-table-column label="发放队伍" width="140">
          <template #default="{ row }">{{ getTeam(row.issuedTo)?.name || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" min-width="210">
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

    <!-- 生成二维码号段 -->
    <el-dialog v-model="genDlg.open" title="生成二维板二维码号段" width="520px" destroy-on-close>
      <el-form :model="genDlg.model" label-width="104px" label-position="left">
        <el-form-item label="所属路段" required>
          <el-select v-model="genDlg.model.sectionId" style="width: 100%">
            <el-option v-for="s in plateState.sections" :key="s.id" :label="`${s.name}（${s.scene}）`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="生成数量" required>
          <el-input-number v-model="genDlg.model.count" :min="1" :max="200" />
          <span class="zg-tip" style="margin-left: 10px">一板一码；将按路段号段自动续号</span>
        </el-form-item>
        <el-form-item label="号段预览">
          <span class="zg-code">{{ genDlgPreview }}</span>
        </el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">二维码内容为二维板编号（如 WB-01-01-0001）；后续「制板 → 发放 → 工人扫码装板 → 坐标采集」均以此编号为唯一标识，不依赖灯杆编号。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="genDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitGen">生成</el-button>
      </template>
    </el-dialog>

    <!-- 批量发放 -->
    <el-dialog v-model="issueDlg.open" title="二维板批量发放" width="540px" destroy-on-close>
      <el-form :model="issueDlg.model" label-width="104px" label-position="left">
        <el-form-item label="所属路段" required>
          <el-select v-model="issueDlg.model.sectionId" style="width: 100%">
            <el-option v-for="s in plateState.sections" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="二维板号段" required>
          <el-input-number v-model="issueDlg.model.fromSeq" :min="1" :max="9999" controls-position="right" />
          <span style="margin: 0 8px">~</span>
          <el-input-number v-model="issueDlg.model.toSeq" :min="1" :max="9999" controls-position="right" />
        </el-form-item>
        <el-form-item label="发放给" required>
          <el-select v-model="issueDlg.model.teamId" style="width: 100%">
            <el-option v-for="t in plateState.teams" :key="t.id" :label="`${t.name}（队长 ${t.leader}）`" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">仅「已制板」状态的二维板可发放；发放后工人方可在施工小程序端扫码装板。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="issueDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitIssue">确定发放</el-button>
      </template>
    </el-dialog>

    <!-- 二维码预览 / 打印版面 -->
    <el-dialog v-model="qrDlg.open" :title="`二维板二维码 · ${qrDlg.plate?.plateNo || ''}`" width="560px" destroy-on-close>
      <div v-if="qrDlg.plate" class="zg-qrpreview">
        <div class="zg-qrpreview__plate">
          <div class="zg-qrpreview__steel">
            <div class="zg-qrpreview__head">长沙市功能照明 · 二维板</div>
            <img v-if="qrDlg.big" :src="qrDlg.big" class="zg-qrpreview__img" />
            <div class="zg-qrpreview__no">{{ qrDlg.plate.plateNo }}</div>
            <div class="zg-qrpreview__meta">{{ getSection(qrDlg.plate.sectionId)?.name }} · 灯杆 {{ qrDlg.plate.poleNo || '待绑定' }}</div>
          </div>
          <div class="zg-qrpreview__info">
            <div><span>二维码内容</span><b>{{ qrDlg.plate.plateNo }}</b></div>
            <div><span>所属路段</span><b>{{ getSection(qrDlg.plate.sectionId)?.name }}</b></div>
            <div><span>绑定灯杆</span><b>{{ qrDlg.plate.poleNo || '未绑定' }}</b></div>
            <div><span>当前状态</span><b>{{ qrDlg.plate.status }}</b></div>
            <div><span>版本</span><b>v{{ qrDlg.plate.version }}</b></div>
            <div v-if="qrDlg.plate.replacedBy"><span>已替换为</span><b>{{ qrDlg.plate.replacedBy }}</b></div>
          </div>
        </div>
        <div class="zg-qrpreview__acts">
          <el-button @click="downloadQr(qrDlg.plate)"><el-icon><Download /></el-icon>下载二维码 PNG</el-button>
          <el-button type="primary" @click="printPlate(qrDlg.plate)"><el-icon><Printer /></el-icon>打印二维板版面</el-button>
        </div>
      </div>
    </el-dialog>

    <!-- 更换 / 替换 -->
    <el-dialog v-model="replaceDlg.open" :title="`更换 / 替换二维板 · ${replaceDlg.plate?.plateNo || ''}`" width="520px" destroy-on-close>
      <el-form :model="replaceDlg.model" label-width="92px" label-position="left">
        <el-form-item label="原二维板">
          <span class="zg-code">{{ replaceDlg.plate?.plateNo }}</span>
          <span class="zg-tip" style="margin-left: 8px">绑定灯杆 {{ replaceDlg.plate?.poleNo }}</span>
        </el-form-item>
        <el-form-item label="更换原因" required>
          <el-select v-model="replaceDlg.model.reason" style="width: 100%">
            <el-option v-for="r in replaceReasons" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
        <el-form-item label="补充说明">
          <el-input v-model="replaceDlg.model.remark" type="textarea" :rows="2" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">确认后：原二维板置「已作废」并关联新板；新板（版本 +1）继承同一灯杆与坐标，需重新拍照上报并通过验收。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replaceDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitReplace">确认更换</el-button>
      </template>
    </el-dialog>

    <!-- 历史记录 / 版本链 -->
    <el-dialog v-model="historyDlg.open" :title="`二维板记录 · ${historyDlg.plate?.plateNo || ''}`" width="560px" destroy-on-close>
      <div v-if="historyDlg.plate" class="zg-hist">
        <div class="zg-hist__meta">
          <el-tag size="small" :type="plateStatusTag(historyDlg.plate.status)">{{ historyDlg.plate.status }}</el-tag>
          <span>版本 v{{ historyDlg.plate.version }}</span>
          <span v-if="historyDlg.plate.replacedBy">已替换为 {{ historyDlg.plate.replacedBy }}</span>
          <span v-if="historyDlg.plate.replaceReason">原因：{{ historyDlg.plate.replaceReason }}</span>
        </div>
        <el-timeline>
          <el-timeline-item v-for="(h, i) in [...historyDlg.plate.history].reverse()" :key="i" :timestamp="h.at" placement="top">
            <b>{{ h.action }}</b><span class="zg-hist__note">{{ h.note }}</span>
          </el-timeline-item>
        </el-timeline>
      </div>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watchEffect } from 'vue'
import { ElMessage } from 'element-plus'
import { Postcard, Plus, Promotion, Search, Download, Printer } from '@element-plus/icons-vue'
import QRCode from 'qrcode'
import {
  plateState,
  getSection,
  getTeam,
  platesOfSection,
  plateStatusTag,
  generatePlates,
  issuePlates,
  replacePlate
} from '@/shared/stores/plateStore.js'

const pad = (n) => String(n).padStart(4, '0')

// ---------- 二维码渲染（真实可扫） ----------
const qrMap = reactive({})
async function ensureQr(plateNo) {
  if (qrMap[plateNo]) return qrMap[plateNo]
  try {
    const url = await QRCode.toDataURL(plateNo, { width: 96, margin: 1, color: { dark: '#1e293b', light: '#ffffff' } })
    qrMap[plateNo] = url
    return url
  } catch (e) {
    return ''
  }
}

// ---------- 筛选 / 分页 ----------
const filterSection = ref('')
const filterStatus = ref('')
const keyword = ref('')
const statusOptions = ['已制板', '已发放', '已装板', '已采集', '验收通过', '待整改', '已作废']
const page = ref(1)
const size = ref(20)

const filtered = computed(() =>
  plateState.plates
    .filter((p) => (!filterSection.value || p.sectionId === filterSection.value))
    .filter((p) => (!filterStatus.value || p.status === filterStatus.value))
    .filter((p) => {
      const kw = keyword.value.trim()
      if (!kw) return true
      return p.plateNo.includes(kw) || (p.poleNo || '').includes(kw)
    })
    .sort((a, b) => (a.sectionId === b.sectionId ? a.seq - b.seq : a.sectionId.localeCompare(b.sectionId)))
)
const paged = computed(() => filtered.value.slice((page.value - 1) * size.value, page.value * size.value))
watchEffect(() => {
  paged.value.forEach((p) => ensureQr(p.plateNo))
})

// ---------- KPI ----------
const kpis = computed(() => {
  const ps = plateState.plates
  const c = (st) => ps.filter((p) => p.status === st).length
  return [
    { label: '二维板总数', value: ps.length, sub: '一板一码', tone: 'primary' },
    { label: '已制板', value: c('已制板'), sub: '待发放', tone: 'info' },
    { label: '已发放', value: c('已发放'), sub: '待装板', tone: 'info' },
    { label: '已装板', value: c('已装板'), sub: '待采集 / 验收', tone: 'warning' },
    { label: '已采集', value: c('已采集'), sub: '坐标待验收', tone: 'warning' },
    { label: '验收通过', value: c('验收通过'), sub: `已作废 ${c('已作废')}`, tone: 'success' }
  ]
})

function verifyTag(v) {
  if (v === '通过') return 'success'
  if (v === '驳回') return 'danger'
  if (v === '待验收') return 'warning'
  return 'info'
}

// ---------- 生成二维码号段 ----------
const genDlg = reactive({ open: false, model: { sectionId: '', count: 5 } })
function openGenDlg() {
  genDlg.model = { sectionId: plateState.sections[0]?.id || '', count: 5 }
  genDlg.open = true
}
const genDlgPreview = computed(() => {
  const sec = getSection(genDlg.model.sectionId)
  if (!sec) return '-'
  const maxSeq = platesOfSection(sec.id).reduce((m, p) => Math.max(m, p.seq), 0)
  const line = plateState.lines.find((l) => l.id === sec.lineId)
  const prefix = `WB-${line ? line.code.slice(-2) : '00'}-${sec.code.slice(-2)}-`
  const n = Math.max(1, Number(genDlg.model.count) || 1)
  return `${prefix}${pad(maxSeq + 1)} ~ ${prefix}${pad(maxSeq + n)}（${n} 块）`
})
function submitGen() {
  const res = generatePlates(genDlg.model.sectionId, genDlg.model.count)
  if (!res.ok) return ElMessage.warning(res.msg)
  genDlg.open = false
  ElMessage.success(`已生成 ${res.created.length} 块二维板二维码（${res.created[0].plateNo} ~ ${res.created[res.created.length - 1].plateNo}）`)
}

// ---------- 批量发放 ----------
const issueDlg = reactive({ open: false, model: {} })
function openIssueDlg() {
  const sec = plateState.sections.find((s) => s.id === (filterSection.value || plateState.sections[0]?.id)) || plateState.sections[0]
  const ps = sec ? platesOfSection(sec.id) : []
  const maxSeq = ps.reduce((m, p) => Math.max(m, p.seq), 0)
  issueDlg.model = { sectionId: sec?.id || '', fromSeq: 1, toSeq: Math.max(1, maxSeq), teamId: plateState.teams[0]?.id || '' }
  issueDlg.open = true
}
function submitIssue() {
  const res = issuePlates(issueDlg.model.sectionId, issueDlg.model.fromSeq, issueDlg.model.toSeq, issueDlg.model.teamId)
  if (!res.ok) return ElMessage.warning(res.msg)
  issueDlg.open = false
  ElMessage.success(`已发放 ${res.count} 块二维板给 ${getTeam(issueDlg.model.teamId)?.name}`)
}

// ---------- 二维码预览 ----------
const qrDlg = reactive({ open: false, plate: null, big: '' })
async function openQrDlg(plate) {
  qrDlg.plate = plate
  qrDlg.big = await QRCode.toDataURL(plate.plateNo, { width: 300, margin: 2, color: { dark: '#1e293b', light: '#ffffff' } })
  qrDlg.open = true
}
async function downloadQr(plate) {
  const url = await QRCode.toDataURL(plate.plateNo, { width: 600, margin: 2, color: { dark: '#000000', light: '#ffffff' } })
  const a = document.createElement('a')
  a.href = url
  a.download = `二维板-${plate.plateNo}.png`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
async function printPlate(plate) {
  const url = await QRCode.toDataURL(plate.plateNo, { width: 360, margin: 2, color: { dark: '#000000', light: '#ffffff' } })
  const sec = getSection(plate.sectionId)
  const w = window.open('', '_blank', 'width=520,height=680')
  if (!w) return ElMessage.warning('浏览器拦截了打印窗口，请允许弹出窗口')
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>二维板 ${plate.plateNo}</title>
  <style>
    body{margin:0;padding:24px;font-family:"Microsoft YaHei",sans-serif;background:#f8fafc;display:flex;justify-content:center}
    .plate{width:360px;border:3px solid #1e293b;border-radius:12px;background:#fff;padding:18px;text-align:center}
    .head{font-size:16px;font-weight:700;color:#1e293b;letter-spacing:2px;margin-bottom:10px}
    img{width:260px;height:260px}
    .no{font-size:22px;font-weight:800;letter-spacing:1px;margin-top:8px;font-family:ui-monospace,monospace}
    .meta{font-size:12px;color:#475569;margin-top:6px}
    @media print{ body{background:#fff;padding:0} .plate{border-width:2px} }
  </style></head><body>
  <div class="plate">
    <div class="head">长沙市功能照明 · 二维板</div>
    <img src="${url}" />
    <div class="no">${plate.plateNo}</div>
    <div class="meta">${sec?.name || ''} · 灯杆 ${plate.poleNo || '待绑定'}</div>
    <div class="meta">扫码上报 · 一板一码 · 系统生成</div>
  </div>
  </body></html>`)
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 400)
}

// ---------- 更换 / 替换 ----------
const replaceReasons = ['板面损坏', '信息变更', '二维码污损无法识别', '丢失', '其他']
const replaceDlg = reactive({ open: false, plate: null, model: { reason: '', remark: '' } })
function openReplaceDlg(plate) {
  replaceDlg.plate = plate
  replaceDlg.model = { reason: '', remark: '' }
  replaceDlg.open = true
}
function submitReplace() {
  if (!replaceDlg.model.reason) return ElMessage.warning('请选择更换原因')
  const res = replacePlate(replaceDlg.plate.plateNo, replaceDlg.model.remark ? `${replaceDlg.model.reason}：${replaceDlg.model.remark}` : replaceDlg.model.reason)
  if (!res.ok) return ElMessage.warning(res.msg)
  replaceDlg.open = false
  ElMessage.success(`已更换：${res.old.plateNo} 作废，新板 ${res.plate.plateNo} 继承灯杆 ${res.plate.poleNo}（待重新验收）`)
  ensureQr(res.plate.plateNo)
}

// ---------- 历史记录 ----------
const historyDlg = reactive({ open: false, plate: null })
function openHistoryDlg(plate) {
  historyDlg.plate = plate
  historyDlg.open = true
}
</script>

<style scoped lang="scss">
.zg-pledger {
  padding: 24px;
  &__head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
  &__headline { display: flex; align-items: center; gap: 14px; }
  &__sigil { width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(135deg, #0ea5e9, #6366f1); color: #fff; display: flex; align-items: center; justify-content: center; }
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
}
.zg-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; }
.zg-filterband { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 12px 14px; background: #f8fafc; border-radius: 10px; margin-bottom: 12px;
  &__count { margin-left: auto; font-size: 12px; color: #64748b; } }
.zg-qrthumb { width: 42px; height: 42px; border: 1px solid #e2e8f0; border-radius: 6px; cursor: pointer; transition: transform 0.2s; &:hover { transform: scale(1.08); } &.is-void { opacity: 0.35; filter: grayscale(1); } }
.zg-code { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 600; color: #6366f1; &.is-void { color: #94a3b8; text-decoration: line-through; } }
.zg-pole { font-family: ui-monospace, monospace; font-size: 12px; color: #0f766e; }
.zg-muted { color: #cbd5e1; }
.zg-tip { font-size: 12px; color: #94a3b8; line-height: 1.5; }
.zg-pagerbar { display: flex; justify-content: flex-end; padding-top: 12px; }

.zg-qrpreview {
  display: flex; flex-direction: column; align-items: center; gap: 14px;
  &__plate { display: flex; gap: 18px; align-items: center; flex-wrap: wrap; justify-content: center; }
  &__steel { width: 220px; border: 3px solid #334155; border-radius: 12px; padding: 12px; text-align: center; background: linear-gradient(160deg, #f8fafc, #e2e8f0); box-shadow: inset 0 1px 0 #fff, 0 4px 12px rgba(15, 23, 42, 0.12); }
  &__head { font-size: 12px; font-weight: 700; color: #1e293b; letter-spacing: 1px; margin-bottom: 6px; }
  &__img { width: 168px; height: 168px; background: #fff; border-radius: 6px; padding: 4px; }
  &__no { font-family: ui-monospace, monospace; font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 6px; }
  &__meta { font-size: 11px; color: #475569; margin-top: 3px; }
  &__info { display: flex; flex-direction: column; gap: 8px; font-size: 12px; min-width: 200px;
    > div { display: flex; gap: 8px; } span { color: #64748b; width: 66px; flex-shrink: 0; } b { color: #1e293b; font-weight: 600; } }
  &__acts { display: flex; gap: 10px; }
}
.zg-hist {
  &__meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 12px; color: #64748b; margin-bottom: 14px; }
  &__note { margin-left: 8px; font-size: 12px; color: #64748b; }
}
.zg-table { width: 100%; }
</style>
