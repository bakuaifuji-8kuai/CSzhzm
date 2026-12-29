<!--
  力唯中天数智照明 · 二维板实施与验收 · 实施地图
  业务域：plate
  功能：以项目所在地（长沙市）真实地理底图展示施工队上传的杆位经纬度（标注显示、点选查看详情、筛选、缩放）
  说明：道路字典固定内置（仅供施工端选路与对比基准），不在此维护；归属道路由施工队现场上报的定位与道路信息确定
-->
<template>
  <section class="zg-pmap">
    <header class="zg-pmap__head">
      <div class="zg-pmap__headline">
        <div class="zg-pmap__sigil"><el-icon :size="22"><MapLocation /></el-icon></div>
        <div class="zg-pmap__copy">
          <h1 class="zg-pmap__title">实施地图</h1>
          <p class="zg-pmap__sub">项目所在地（长沙市）地图底图 · 施工队上传的杆位经纬度直接标注在地图上；归属道路由现场上报的定位与道路信息确定，道路字典固定内置不在此维护</p>
        </div>
      </div>
      <div class="zg-pmap__cta">
        <el-button @click="go('/ops/plate/accept')"><el-icon><CircleCheck /></el-icon>去验收</el-button>
      </div>
    </header>

    <!-- KPI -->
    <div class="zg-pmap__kpi">
      <div v-for="k in kpis" :key="k.label" class="zg-kpi" :class="k.tone">
        <span class="zg-kpi__num">{{ k.value }}</span>
        <span class="zg-kpi__lbl">{{ k.label }}</span>
        <span class="zg-kpi__sub">{{ k.sub }}</span>
      </div>
    </div>

    <div class="zg-panel zg-pmap__panel">
      <div class="zg-filterband">
        <el-select v-model="fTeam" placeholder="全部施工队" clearable style="width: 180px">
          <el-option v-for="t in plateState.teams" :key="t.id" :label="t.name" :value="t.id" />
        </el-select>
        <el-select v-model="fStatus" placeholder="全部状态" clearable style="width: 150px">
          <el-option v-for="st in ['待验收', '待复测', '验收通过', '驳回待整改']" :key="st" :label="st" :value="st" />
        </el-select>
        <el-select v-model="fRoad" placeholder="全部道路" clearable style="width: 150px">
          <el-option v-for="r in plateState.roads" :key="r.id" :label="r.name" :value="r.id" />
        </el-select>
        <span class="zg-filterband__count">共 {{ filteredPoles.length }} 个上报杆位</span>
        <div class="zg-zoombtns">
          <el-button size="small" @click="zoomIn" :disabled="zoom >= 8">放大 +</el-button>
          <el-button size="small" @click="zoomOut" :disabled="zoom <= 1">缩小 −</el-button>
          <el-button size="small" @click="zoom = 1">复位</el-button>
        </div>
      </div>

      <div class="zg-mapwrap">
        <!-- 地图 -->
        <div class="zg-mapbox">
          <svg :viewBox="`0 0 ${W} ${H}`" class="zg-map" preserveAspectRatio="xMidYMid meet">
            <rect x="0" y="0" :width="W" :height="H" fill="#f8fafc" />
            <g :transform="`translate(${W / 2} ${H / 2}) scale(${zoom}) translate(${-W / 2} ${-H / 2})`">
              <!-- 行政区 -->
              <g v-for="d in base.districts" :key="d.n">
                <polygon v-for="(ring, i) in d.rings" :key="i" :points="ring" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1" />
              </g>
              <!-- 水系 -->
              <g v-for="(w, i) in base.water" :key="'w' + i">
                <polygon v-for="(ring, j) in w.rings" :key="j" :points="ring" :fill="w.k === 'river' ? '#bfdbfe' : '#dbeafe'" stroke="#93c5fd" stroke-width="0.6" />
              </g>
              <!-- 公园绿地 -->
              <g v-for="(p, i) in base.parks" :key="'p' + i">
                <polygon v-for="(ring, j) in p.rings" :key="j" :points="ring" fill="#dcfce7" stroke="#86efac" stroke-width="0.6" />
              </g>
              <!-- 主干路网 -->
              <polyline v-for="(r, i) in base.roads" :key="'r' + i" :points="r" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
              <!-- 道路名 / 地标 -->
              <text v-for="(l, i) in base.labels" :key="'l' + i" :x="l.x" :y="l.y" text-anchor="middle" font-size="9" fill="#94a3b8">{{ l.n }}</text>
              <text v-for="(l, i) in base.landmarks" :key="'lm' + i" :x="l.x" :y="l.y" text-anchor="middle" font-size="10" font-weight="600" fill="#64748b">{{ l.n }}</text>
              <!-- 上传杆位标注 -->
              <g v-for="p in mapPoles" :key="p.id" class="zg-marker" @click="selectedId = p.id">
                <circle :cx="p.cx" :cy="p.cy" :r="(selectedId === p.id ? 8.5 : 6) / zoom" :fill="poleColor(p)" stroke="#fff" :stroke-width="1.8 / zoom" />
                <circle v-if="p.id === selectedId" :cx="p.cx" :cy="p.cy" :r="12.5 / zoom" fill="none" :stroke="poleColor(p)" :stroke-width="1.6 / zoom" opacity="0.7" />
                <text :x="p.cx" :y="p.cy - 10 / zoom" text-anchor="middle" :font-size="9.5 / zoom" :fill="poleColor(p)" font-weight="700">{{ p.code.slice(-4) }}</text>
              </g>
            </g>
          </svg>

          <!-- 图例 -->
          <div class="zg-legend">
            <span><i class="dot" style="background: #6366f1"></i>待验收</span>
            <span><i class="dot" style="background: #f59e0b"></i>待复测</span>
            <span><i class="dot" style="background: #10b981"></i>验收通过</span>
            <span><i class="dot" style="background: #dc2626"></i>驳回待整改</span>
            <span><i class="dot" style="background: #ef4444"></i>超差杆位（偏差 &gt; {{ plateState.config.maxDeviation }}m）</span>
          </div>

          <!-- 选中杆位详情卡 -->
          <div v-if="selectedPole" class="zg-pop">
            <div class="zg-pop__top">
              <b class="zg-code">{{ selectedPole.code }}</b>
              <el-tag size="small" :type="statusTag(selectedPole.positionStatus)">{{ selectedPole.positionStatus }}</el-tag>
            </div>
            <div class="zg-pop__row"><span>归属道路</span><b>{{ selectedPole.roadName }} · {{ selectedPole.roadSide }}</b></div>
            <div class="zg-pop__row"><span>桩号 / 描述</span><b>{{ selectedPole.stakeNo || '无桩号' }}{{ selectedPole.desc ? ' · ' + selectedPole.desc : '' }}</b></div>
            <div class="zg-pop__row"><span>施工队</span><b>{{ getTeam(selectedPole.teamId)?.name || '-' }}</b></div>
            <div class="zg-pop__row"><span>上报人 / 时间</span><b>{{ selectedPole.workerName || '-' }} · {{ selectedPole.submittedAt }}</b></div>
            <div class="zg-pop__row"><span>上传经纬度</span><b>{{ selectedPole.lng.toFixed(6) }}, {{ selectedPole.lat.toFixed(6) }}</b></div>
            <div class="zg-pop__row"><span>定位精度</span><b>{{ selectedPole.grade }} 级 · {{ selectedPole.accuracy }}m</b></div>
            <div class="zg-pop__row"><span>线路偏差</span><b :class="selectedPole.offsetM > plateState.config.maxDeviation ? 'zg-bad' : 'zg-ok'">{{ selectedPole.offsetM }} m</b></div>
            <div class="zg-pop__row"><span>挂接设备</span><b>{{ devText(selectedPole) }}</b></div>
            <div class="zg-pop__row"><span>关联工单</span><b>{{ selectedPole.woId }}{{ selectedPole.deviceWoId ? ' · 设备挂接 ' + selectedPole.deviceWoId : '' }}</b></div>
          </div>
        </div>

        <!-- 右侧列表 -->
        <aside class="zg-polist">
          <div class="zg-polist__title">上传杆位（{{ filteredPoles.length }}）</div>
          <div class="zg-polist__scroll">
            <button v-for="p in filteredPoles" :key="p.id" class="zg-poli" :class="{ 'is-on': selectedId === p.id }" @click="selectedId = p.id">
              <span class="zg-poli__dot" :style="{ background: poleColor(p) }"></span>
              <span class="zg-poli__main">
                <b>{{ p.code }}</b>
                <span>{{ p.roadName }} · {{ p.roadSide }} · {{ p.stakeNo || '无桩号' }}</span>
                <span>{{ getTeam(p.teamId)?.name || '-' }} · {{ p.positionStatus }}</span>
              </span>
            </button>
            <div v-if="!filteredPoles.length" class="zg-empty">暂无符合条件的上报杆位</div>
          </div>
        </aside>
      </div>
      <div class="zg-tip" style="margin-top: 8px">底图：长沙市真实地理底图（行政区 / 湘江 / 路网 / 公园 / 地标，离线内置）；标注点 = 施工队上报的杆位经纬度，点击标注或右侧列表查看详情。</div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { MapLocation, CircleCheck } from '@element-plus/icons-vue'
import {
  plateState,
  getTeam,
  SLOT_LABEL
} from '@/shared/stores/plateStore.js'
import {
  CS_VIEW,
  CS_DISTRICTS,
  CS_ROADS,
  CS_WATER,
  CS_PARKS,
  CS_LANDMARKS,
  CS_ROAD_LABELS
} from '@/modules/commandCenter/bigDataMap/changshaGeo.js'

const router = useRouter()
function go(path) {
  router.push(path).catch(() => {})
}

// ---------- 底图投影（等距圆柱近似，按长沙纬度校正经度比例） ----------
const lngSpan = CS_VIEW.lngMax - CS_VIEW.lngMin
const latSpan = CS_VIEW.latMax - CS_VIEW.latMin
const kx = Math.cos((((CS_VIEW.latMin + CS_VIEW.latMax) / 2) * Math.PI) / 180)
const W = 900
const H = Math.round((W * latSpan) / (lngSpan * kx))
function proj(lng, lat) {
  return [((lng - CS_VIEW.lngMin) / lngSpan) * W, ((CS_VIEW.latMax - lat) / latSpan) * H]
}
function ptsStr(points) {
  return points.map((p) => proj(p[0], p[1]).map((v) => v.toFixed(1)).join(',')).join(' ')
}
const base = {
  districts: CS_DISTRICTS.map((d) => ({ n: d.n, rings: (d.r || []).map(ptsStr) })),
  water: CS_WATER.map((w) => ({ k: w.k, rings: (w.r || []).map(ptsStr) })),
  parks: CS_PARKS.map((p) => ({ rings: (p.r || []).map(ptsStr) })),
  roads: CS_ROADS.filter((r) => r.c === 'm').map((r) => ptsStr(r.p)),
  labels: CS_ROAD_LABELS.map((l) => ({ n: l.n, x: proj(l.lng, l.lat)[0], y: proj(l.lng, l.lat)[1] })),
  landmarks: CS_LANDMARKS.map((l) => ({ n: l.n, x: proj(l.lng, l.lat)[0], y: proj(l.lng, l.lat)[1] }))
}

// ---------- 筛选 / 缩放 / 选中 ----------
const fTeam = ref('')
const fStatus = ref('')
const fRoad = ref('')
const zoom = ref(1)
const selectedId = ref('')
function zoomIn() {
  zoom.value = Math.min(8, zoom.value + 1)
}
function zoomOut() {
  zoom.value = Math.max(1, zoom.value - 1)
}

const filteredPoles = computed(() =>
  plateState.poles
    .filter((p) => (!fTeam.value || p.teamId === fTeam.value))
    .filter((p) => (!fStatus.value || p.positionStatus === fStatus.value))
    .filter((p) => (!fRoad.value || p.roadId === fRoad.value))
)
const mapPoles = computed(() => {
  const list = filteredPoles.value.map((p) => {
    const [cx, cy] = proj(p.lng, p.lat)
    return { ...p, cx, cy }
  })
  // 选中的标注最后绘制（叠在最上层）
  return list.slice().sort((a, b) => (a.id === selectedId.value ? 1 : 0) - (b.id === selectedId.value ? 1 : 0))
})
const selectedPole = computed(() => filteredPoles.value.find((p) => p.id === selectedId.value) || null)

function poleColor(p) {
  if (p.offsetM > plateState.config.maxDeviation) return '#ef4444'
  if (p.positionStatus === '验收通过') return '#10b981'
  if (p.positionStatus === '驳回待整改') return '#dc2626'
  if (p.positionStatus === '待复测') return '#f59e0b'
  return '#6366f1'
}
function statusTag(st) {
  if (st === '验收通过') return 'success'
  if (st === '驳回待整改') return 'danger'
  return 'warning'
}
function devText(p) {
  const d = p.devices || {}
  const arr = ['pole', 'lamp', 'ctrl'].filter((s) => d[s]).map((s) => `${SLOT_LABEL[s]} ${d[s]}`)
  return arr.length ? arr.join(' / ') : '—'
}

// ---------- KPI ----------
const kpis = computed(() => {
  const s = plateState
  const pending = s.poles.filter((p) => ['待验收', '待复测'].includes(p.positionStatus)).length
  const passed = s.poles.filter((p) => p.positionStatus === '验收通过').length
  const rejected = s.poles.filter((p) => p.positionStatus === '驳回待整改').length
  const over = s.poles.filter((p) => p.offsetM > s.config.maxDeviation).length
  const roads = new Set(s.poles.map((p) => p.roadId)).size
  return [
    { label: '已上报杆位', value: s.poles.length, sub: '施工队上传经纬度标注', tone: 'primary' },
    { label: '待验收', value: pending, sub: `其中待复测 ${s.poles.filter((p) => p.positionStatus === '待复测').length} 个`, tone: 'warning' },
    { label: '验收通过', value: passed, sub: `通过率 ${s.poles.length ? Math.round((passed / s.poles.length) * 100) : 100}%`, tone: 'success' },
    { label: '驳回待整改', value: rejected, sub: '施工端整改重报', tone: 'danger' },
    { label: '超差杆位', value: over, sub: `偏差 > ${s.config.maxDeviation}m`, tone: over ? 'danger' : 'success' },
    { label: '涉及道路', value: roads, sub: `内置道路字典 ${s.roads.length} 条`, tone: 'info' }
  ]
})
</script>

<style scoped lang="scss">
.zg-pmap {
  padding: 24px;
  &__head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
  &__headline { display: flex; align-items: center; gap: 14px; }
  &__sigil { width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; display: flex; align-items: center; justify-content: center; }
  &__copy { display: flex; flex-direction: column; gap: 4px; }
  &__title { font-size: 20px; font-weight: 600; margin: 0; color: #18181b; }
  &__sub { font-size: 13px; color: #71717a; margin: 0; }
  &__cta { display: flex; gap: 10px; }
  &__kpi { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 16px; }
  &__panel { padding: 16px; }
}
@media (max-width: 1280px) {
  .zg-pmap__kpi { grid-template-columns: repeat(3, 1fr); }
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
.zg-zoombtns { display: flex; gap: 6px; }

.zg-mapwrap { display: grid; grid-template-columns: 1fr 270px; gap: 14px; align-items: stretch; }
@media (max-width: 1180px) {
  .zg-mapwrap { grid-template-columns: 1fr; }
}
.zg-mapbox { position: relative; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #f8fafc; }
.zg-map { width: 100%; height: auto; display: block; min-height: 520px; max-height: 720px; }
.zg-marker { cursor: pointer; }
.zg-legend {
  position: absolute; left: 10px; top: 10px; display: flex; gap: 12px; flex-wrap: wrap;
  background: rgba(255, 255, 255, 0.92); border: 1px solid #e2e8f0; border-radius: 8px; padding: 5px 10px;
  font-size: 11.5px; color: #475569;
  .dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 4px; vertical-align: -1px; }
}
.zg-pop {
  position: absolute; left: 10px; bottom: 10px; width: 310px; max-width: calc(100% - 20px);
  background: rgba(255, 255, 255, 0.97); border: 1px solid #c7d2fe; border-radius: 12px; padding: 10px 12px;
  box-shadow: 0 10px 24px -10px rgba(15, 23, 42, 0.35); display: flex; flex-direction: column; gap: 5px;
  &__top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 2px; }
  &__row { display: flex; justify-content: space-between; gap: 10px; font-size: 12px;
    span { color: #64748b; flex-shrink: 0; } b { color: #1e293b; text-align: right; word-break: break-all; } }
}
.zg-polist { border: 1px solid #e2e8f0; border-radius: 12px; display: flex; flex-direction: column; min-height: 0; background: #fff; }
.zg-polist__title { padding: 10px 12px; font-size: 13px; font-weight: 700; color: #1e293b; border-bottom: 1px solid #eef2f7; }
.zg-polist__scroll { flex: 1; overflow-y: auto; max-height: 640px; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
.zg-poli {
  display: flex; gap: 8px; align-items: flex-start; text-align: left; width: 100%;
  border: 1px solid #e2e8f0; border-radius: 9px; background: #fff; padding: 8px 9px; cursor: pointer; transition: all 0.16s ease;
  &:hover { border-color: #c7d2fe; background: #f8faff; }
  &.is-on { border-color: #818cf8; background: #eef2ff; }
  &__dot { width: 10px; height: 10px; border-radius: 50%; margin-top: 4px; flex-shrink: 0; }
  &__main { display: flex; flex-direction: column; gap: 2px; min-width: 0;
    b { font-family: ui-monospace, monospace; font-size: 12px; color: #4338ca; }
    span { font-size: 11px; color: #64748b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } }
}
.zg-code { font-family: ui-monospace, monospace; font-size: 13px; font-weight: 700; color: #4338ca; }
.zg-ok { color: #059669; }
.zg-bad { color: #dc2626; font-weight: 700; }
.zg-empty { text-align: center; color: #94a3b8; font-size: 12px; padding: 20px 0; }
.zg-tip { font-size: 12px; color: #94a3b8; line-height: 1.5; }
</style>
