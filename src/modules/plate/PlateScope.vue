<!--
  力唯中天数智照明 · 二维板实施与验收 · 道路管理
  业务域：plate
  功能：道路字典维护（道路名称 + 走向折线 + 地标）；作为「二维板线路 vs 线下实际线路」对比基准
  说明：二维码生成与派单不预设道路，杆位归属道路由施工队现场上报的定位与道路信息确定
-->
<template>
  <section class="zg-pscope">
    <header class="zg-pscope__head">
      <div class="zg-pscope__headline">
        <div class="zg-pscope__sigil"><el-icon :size="22"><MapLocation /></el-icon></div>
        <div class="zg-pscope__copy">
          <h1 class="zg-pscope__title">道路管理</h1>
          <p class="zg-pscope__sub">道路字典（名称 + 走向折线 + 地标）· 作为「二维板线路 vs 线下实际线路」对比基准；二维码生成与派单不预设道路，归属由施工队现场上报的定位与道路信息确定</p>
        </div>
      </div>
      <div class="zg-pscope__cta">
        <el-button type="primary" @click="openRoadDlg()"><el-icon><Plus /></el-icon>新增道路</el-button>
      </div>
    </header>

    <!-- KPI -->
    <div class="zg-pscope__kpi">
      <div v-for="k in kpis" :key="k.label" class="zg-kpi" :class="k.tone">
        <span class="zg-kpi__num">{{ k.value }}</span>
        <span class="zg-kpi__lbl">{{ k.label }}</span>
        <span class="zg-kpi__sub">{{ k.sub }}</span>
      </div>
    </div>

    <div class="zg-pscope__main">
      <!-- 左：道路列表 -->
      <aside class="zg-panel zg-pscope__list">
        <div class="zg-panel__title">
          <span>道路字典</span>
          <el-tag size="small" effect="plain">{{ plateState.roads.length }} 条</el-tag>
        </div>
        <div class="zg-roadlist">
          <button
            v-for="r in roadRows"
            :key="r.road.id"
            class="zg-roaditem"
            :class="{ 'is-active': activeRoadId === r.road.id }"
            @click="activeRoadId = r.road.id"
          >
            <span class="zg-roaditem__main">
              <b>{{ r.road.name }}</b>
              <span>{{ r.km }} km · 杆位 {{ r.poles }}</span>
            </span>
            <span class="zg-roaditem__tag" :class="r.pass ? 'ok' : r.poles ? 'bad' : ''">
              {{ r.poles ? (r.pass ? '对比通过' : '对比不通过') : '暂无上报' }}
            </span>
          </button>
        </div>
        <div class="zg-tip" style="margin-top: 10px">道路由照明公司维护；施工队在施工小程序端上报时选择所在道路（定位自动匹配附近道路建议），系统按道路基准折线计算线路偏差与相邻间距。</div>
      </aside>

      <!-- 右：道路详情 -->
      <div class="zg-pscope__detail">
        <template v-if="activeRoad">
          <div class="zg-panel">
            <div class="zg-sec__top">
              <div>
                <div class="zg-sec__name">
                  {{ activeRoad.name }}
                  <el-tag size="small" effect="plain">{{ activeRoad.id }}</el-tag>
                  <el-tag size="small" :type="roadCompare.pass ? 'success' : 'danger'" effect="light">{{ roadCompare.pass ? '线路对比通过' : '线路对比不通过' }}</el-tag>
                </div>
                <div class="zg-sec__path">起点 {{ activeRoad.landmarks?.[0]?.name || '—' }} → 终点 {{ activeRoad.landmarks?.[activeRoad.landmarks.length - 1]?.name || '—' }} · 全长约 {{ roadKm }} km · 折线 {{ activeRoad.points.length }} 点</div>
              </div>
              <div class="zg-sec__acts">
                <el-button size="small" @click="openRoadDlg(activeRoad.id)"><el-icon><Edit /></el-icon>编辑</el-button>
                <el-button size="small" type="danger" plain @click="removeRoadRow(activeRoad)">删除</el-button>
              </div>
            </div>

            <div class="zg-sec__stats">
              <div class="zg-mini"><span>上报杆位</span><b>{{ roadCompare.points.length }}</b></div>
              <div class="zg-mini"><span>验收通过</span><b>{{ roadCompare.points.filter((p) => p.positionStatus === '验收通过').length }}</b></div>
              <div class="zg-mini"><span>平均偏差</span><b>{{ roadCompare.avg }} m</b></div>
              <div class="zg-mini"><span>最大偏差</span><b :class="{ 'zg-bad': roadCompare.max > roadCompare.config.maxDeviation }">{{ roadCompare.max }} m</b></div>
              <div class="zg-mini"><span>超差杆位</span><b :class="{ 'zg-bad': roadCompare.overPoints.length }">{{ roadCompare.overPoints.length }} 个</b></div>
              <div class="zg-mini"><span>间距异常</span><b :class="{ 'zg-bad': roadCompare.spacingIssues.length }">{{ roadCompare.spacingIssues.length }} 处</b></div>
            </div>

            <div class="zg-mapwrap">
              <svg :viewBox="`0 0 ${map.W} ${map.H}`" class="zg-map" preserveAspectRatio="xMidYMid meet">
                <rect x="0" y="0" :width="map.W" :height="map.H" rx="10" fill="#f8fafc" />
                <polyline :points="map.roadPts" fill="none" stroke="#94a3b8" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round" stroke-linejoin="round" />
                <g v-for="(p, i) in map.poleDots" :key="p.id">
                  <circle :cx="p.cx" :cy="p.cy" r="5.5" :fill="p.over ? '#ef4444' : p.positionStatus === '验收通过' ? '#10b981' : '#6366f1'" stroke="#fff" stroke-width="1.5" />
                  <text :x="p.cx" :y="p.cy - 9" text-anchor="middle" font-size="9" :fill="p.over ? '#dc2626' : '#64748b'">{{ p.seqLabel }}</text>
                </g>
                <g v-for="(m, i) in map.marks" :key="'m' + i">
                  <text :x="m.cx" :y="m.cy" text-anchor="middle" font-size="10" fill="#94a3b8">{{ m.name }}</text>
                </g>
              </svg>
              <div class="zg-legend">
                <span><i class="dot" style="background: #94a3b8"></i>道路基准走向（线下实际线路）</span>
                <span><i class="dot" style="background: #6366f1"></i>待验收杆位</span>
                <span><i class="dot" style="background: #10b981"></i>验收通过</span>
                <span><i class="dot" style="background: #ef4444"></i>超差杆位</span>
              </div>
            </div>
          </div>

          <!-- 该道路杆位 -->
          <div class="zg-panel">
            <div class="zg-panel__title">
              <span>该道路已上报杆位（{{ roadCompare.points.length }}）</span>
              <span class="zg-panel__hint">按沿线位置排序 · 偏差 ≤ {{ roadCompare.config.maxDeviation }}m · 间距 {{ roadCompare.config.minSpacing }}~{{ roadCompare.config.maxSpacing }}m</span>
            </div>
            <el-table :data="roadCompare.points" stripe size="small" class="zg-table">
              <el-table-column label="杆位业务编号" width="150">
                <template #default="{ row }"><span class="zg-code">{{ row.code }}</span></template>
              </el-table-column>
              <el-table-column label="位置属性" min-width="190">
                <template #default="{ row }">{{ row.stakeNo || '—' }} · {{ row.roadSide }}<span v-if="row.desc" class="zg-muted"> · {{ row.desc }}</span></template>
              </el-table-column>
              <el-table-column label="定位" width="150">
                <template #default="{ row }">{{ row.lng.toFixed(6) }}, {{ row.lat.toFixed(6) }}</template>
              </el-table-column>
              <el-table-column label="等级/精度" width="110">
                <template #default="{ row }"><el-tag size="small" :type="row.grade === 'B' ? 'success' : row.grade === 'C' ? 'warning' : 'danger'" effect="light">{{ row.grade }} 级 · {{ row.accuracy }}m</el-tag></template>
              </el-table-column>
              <el-table-column label="线路偏差" width="96">
                <template #default="{ row }"><span :class="row.over ? 'zg-bad' : 'zg-ok'">{{ row.deviation }} m</span></template>
              </el-table-column>
              <el-table-column label="施工队" width="150">
                <template #default="{ row }">{{ getTeam(row.teamId)?.name || '-' }}</template>
              </el-table-column>
              <el-table-column label="状态" width="104">
                <template #default="{ row }">
                  <el-tag size="small" :type="poleStatusTag(row.positionStatus)">{{ row.positionStatus }}</el-tag>
                </template>
              </el-table-column>
            </el-table>
            <div v-if="!roadCompare.points.length" class="zg-empty">该道路暂无施工队上报的杆位（二维码不预设道路，归属由现场上报确定）</div>
          </div>
        </template>
        <div v-else class="zg-panel zg-empty">暂无道路，请点击右上角「新增道路」</div>
      </div>
    </div>

    <!-- 新增/编辑道路 -->
    <el-dialog v-model="roadDlg.open" :title="roadDlg.editId ? '编辑道路' : '新增道路'" width="540px" destroy-on-close>
      <el-form :model="roadDlg.model" label-width="96px" label-position="left">
        <el-form-item label="道路名称" required>
          <el-input v-model="roadDlg.model.name" placeholder="如 湖滨路" />
        </el-form-item>
        <el-form-item label="走向折线">
          <el-select v-model="roadDlg.model.templateId" style="width: 100%" placeholder="不套用模板（按长度自动生成示意走向）" clearable>
            <el-option v-for="t in ROAD_PRESETS" :key="t.id" :label="`套用「${t.name}」走向（${t.points.length} 点）`" :value="t.id" />
          </el-select>
          <div class="zg-tip" style="width: 100%">套用模板将复制该道路的走向折线与地标；不套用则按下方长度生成示意折线</div>
        </el-form-item>
        <el-form-item v-if="!roadDlg.model.templateId" label="道路长度">
          <el-input-number v-model="roadDlg.model.lengthKm" :min="0.2" :max="20" :step="0.1" :precision="1" />
          <span class="zg-tip" style="margin-left: 10px">公里（自动生成示意走向折线）</span>
        </el-form-item>
        <el-form-item v-if="!roadDlg.model.templateId" label="起终点地标">
          <el-input v-model="roadDlg.model.startDesc" placeholder="起点，如 湘江中路路口" style="width: 48%" />
          <span style="margin: 0 6px">→</span>
          <el-input v-model="roadDlg.model.endDesc" placeholder="终点，如 潇湘路口" style="width: 44%" />
        </el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">道路作为「线下实际线路」对比基准；施工端定位后自动给出「定位附近道路」建议并校验所选道路一致性（走廊阈值 {{ plateState.config.corridorBuffer }}m）。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roadDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitRoad">保存</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { MapLocation, Plus, Edit } from '@element-plus/icons-vue'
import {
  plateState,
  getRoad,
  getTeam,
  addRoad,
  updateRoad,
  removeRoad,
  buildRoadCompare,
  polylineLengthKm,
  interpolatePolyline,
  projectOnPolyline,
  ROAD_PRESETS
} from '@/shared/stores/plateStore.js'

const activeRoadId = ref(plateState.roads[0]?.id || '')
const activeRoad = computed(() => getRoad(activeRoadId.value) || null)

const roadRows = computed(() =>
  plateState.roads.map((r) => {
    const cmp = buildRoadCompare(r.id)
    return {
      road: r,
      km: polylineLengthKm(r.points).toFixed(2),
      poles: cmp.points.length,
      pass: cmp.pass
    }
  })
)

const roadCompare = computed(() => buildRoadCompare(activeRoadId.value) || { road: null, points: [], avg: 0, max: 0, overPoints: [], spacingIssues: [], pass: false, config: plateState.config })
const roadKm = computed(() => (activeRoad.value ? polylineLengthKm(activeRoad.value.points).toFixed(2) : '0'))

const kpis = computed(() => {
  const s = plateState
  const totalKm = s.roads.reduce((sum, r) => sum + polylineLengthKm(r.points), 0)
  const pending = s.poles.filter((p) => ['待验收', '待复测'].includes(p.positionStatus)).length
  const passed = s.poles.filter((p) => p.positionStatus === '验收通过').length
  const over = s.poles.filter((p) => p.offsetM > s.config.maxDeviation).length
  return [
    { label: '道路数量', value: s.roads.length, sub: '道路字典（可增删改）', tone: 'primary' },
    { label: '道路总里程', value: totalKm.toFixed(1), sub: '公里（基准折线）', tone: 'info' },
    { label: '已上报杆位', value: s.poles.length, sub: '归属由现场上报确定', tone: 'primary' },
    { label: '待验收 / 待复测', value: pending, sub: '施工端已提交移交', tone: 'warning' },
    { label: '验收通过', value: passed, sub: `通过率 ${s.poles.length ? Math.round((passed / s.poles.length) * 100) : 100}%`, tone: 'success' },
    { label: '超差杆位', value: over, sub: `偏差 > ${s.config.maxDeviation}m`, tone: over ? 'danger' : 'success' }
  ]
})

// 道路示意图（道路走向 + 沿线地标 + 该道路杆位）
const map = computed(() => {
  const W = 720
  const H = 220
  const PAD = 34
  const road = activeRoad.value
  if (!road || !road.points || !road.points.length) return { W, H, roadPts: '', poleDots: [], marks: [] }
  const pts = road.points
  const lngs = pts.map((p) => p[0])
  const lats = pts.map((p) => p[1])
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
  const dx = Math.max(1e-5, (maxLng - minLng) * kx)
  const dy = Math.max(1e-5, maxLat - minLat)
  const scale = Math.min((W - PAD * 2) / dx, (H - PAD * 2) / dy)
  const ox = (W - dx * scale) / 2
  const oy = (H - dy * scale) / 2
  const x = (lng) => ox + (lng - minLng) * kx * scale
  const y = (lat) => H - oy - (lat - minLat) * scale
  const roadPts = pts.map((p) => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' ')
  const poleDots = roadCompare.value.points.map((p) => {
    const proj = projectOnPolyline(p.lng, p.lat, pts)
    const [il, ia] = interpolatePolyline(pts, proj.t)
    return { id: p.id, cx: x(il), cy: y(ia), over: p.over, positionStatus: p.positionStatus, seqLabel: p.code.slice(-4) }
  })
  const marks = (road.landmarks || []).map((m) => {
    const [il, ia] = interpolatePolyline(pts, m.t)
    const top = m.t === 0 || m.t === 1
    return { name: m.name, cx: x(il), cy: y(ia) + (top ? 16 : -12) }
  })
  return { W, H, roadPts, poleDots, marks }
})

function poleStatusTag(st) {
  if (st === '验收通过') return 'success'
  if (st === '待复测') return 'warning'
  if (st === '驳回待整改') return 'danger'
  return 'warning'
}

// ---------- 新增 / 编辑道路 ----------
const roadDlg = reactive({ open: false, editId: '', model: {} })
function openRoadDlg(editId) {
  if (editId) {
    const r = getRoad(editId)
    roadDlg.editId = editId
    roadDlg.model = { name: r.name, templateId: '', lengthKm: Number(polylineLengthKm(r.points).toFixed(1)) || 1, startDesc: r.landmarks?.[0]?.name || '', endDesc: r.landmarks?.[r.landmarks.length - 1]?.name || '' }
  } else {
    roadDlg.editId = ''
    roadDlg.model = { name: '', templateId: '', lengthKm: 1, startDesc: '', endDesc: '' }
  }
  roadDlg.open = true
}
function submitRoad() {
  const m = roadDlg.model
  if (!m.name || !m.name.trim()) return ElMessage.warning('请输入道路名称')
  if (roadDlg.editId) {
    const r = updateRoad(roadDlg.editId, { name: m.name, templateId: m.templateId || '', lengthKm: m.templateId ? undefined : m.lengthKm })
    if (!r.ok) return ElMessage.warning(r.msg)
    ElMessage.success('道路已更新')
  } else {
    const r = addRoad({ name: m.name, templateId: m.templateId || '', lengthKm: m.lengthKm, startDesc: m.startDesc, endDesc: m.endDesc })
    if (!r.ok) return ElMessage.warning(r.msg)
    ElMessage.success(`已新增道路：${r.road.name}`)
    activeRoadId.value = r.road.id
  }
  roadDlg.open = false
}
function removeRoadRow(row) {
  ElMessageBox.confirm(`确认删除道路「${row.name}」？已有上报杆位的道路不能删除`, '删除道路', { type: 'warning' })
    .then(() => {
      const r = removeRoad(row.id)
      if (!r.ok) return ElMessage.warning(r.msg)
      ElMessage.success('已删除')
      if (activeRoadId.value === row.id) activeRoadId.value = plateState.roads[0]?.id || ''
    })
    .catch(() => {})
}
</script>

<style scoped lang="scss">
.zg-pscope {
  padding: 24px;
  &__head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
  &__headline { display: flex; align-items: center; gap: 14px; }
  &__sigil { width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; display: flex; align-items: center; justify-content: center; }
  &__copy { display: flex; flex-direction: column; gap: 4px; }
  &__title { font-size: 20px; font-weight: 600; margin: 0; color: #18181b; }
  &__sub { font-size: 13px; color: #71717a; margin: 0; }
  &__cta { display: flex; gap: 10px; }
  &__kpi { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 16px; }
  &__main { display: grid; grid-template-columns: 300px 1fr; gap: 16px; align-items: start; }
  &__list { padding: 14px 12px; }
  &__detail { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
}
@media (max-width: 1280px) {
  .zg-pscope__kpi { grid-template-columns: repeat(3, 1fr); }
  .zg-pscope__main { grid-template-columns: 260px 1fr; }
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
.zg-panel__title { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 12px; }
.zg-panel__hint { font-size: 12px; font-weight: 400; color: #94a3b8; }

.zg-roadlist { display: flex; flex-direction: column; gap: 6px; }
.zg-roaditem {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;
  padding: 9px 10px; border-radius: 9px; border: 1px solid #e2e8f0; background: #fff; cursor: pointer; text-align: left;
  transition: all 0.18s ease;
  &:hover { border-color: #c7d2fe; background: #f8faff; }
  &.is-active { border-color: #818cf8; background: #eef2ff; }
  &__main { display: flex; flex-direction: column; gap: 2px; b { font-size: 13px; color: #1e293b; } span { font-size: 11px; color: #64748b; } }
  &__tag { font-size: 11px; color: #94a3b8; white-space: nowrap; &.ok { color: #059669; } &.bad { color: #dc2626; } }
}

.zg-sec__top { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
.zg-sec__name { font-size: 16px; font-weight: 600; color: #1e293b; display: flex; align-items: center; gap: 8px; }
.zg-sec__path { font-size: 12px; color: #64748b; margin-top: 4px; }
.zg-sec__acts { display: flex; gap: 8px; flex-wrap: wrap; }
.zg-sec__stats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-bottom: 12px; }
.zg-mini { background: #f8fafc; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 2px;
  span { font-size: 11px; color: #64748b; } b { font-size: 15px; color: #1e293b; } }
.zg-mapwrap { display: flex; flex-direction: column; gap: 8px; }
.zg-map { width: 100%; height: 220px; display: block; border-radius: 10px; }
.zg-legend { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12px; color: #64748b; align-items: center;
  .dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 4px; vertical-align: -1px; } }
.zg-table { width: 100%; }
.zg-code { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 600; color: #6366f1; }
.zg-ok { color: #059669; font-weight: 600; }
.zg-bad { color: #dc2626; font-weight: 700; }
.zg-muted { color: #94a3b8; }
.zg-empty { text-align: center; color: #94a3b8; font-size: 13px; padding: 26px 0; }
.zg-tip { font-size: 12px; color: #94a3b8; line-height: 1.5; }
</style>
