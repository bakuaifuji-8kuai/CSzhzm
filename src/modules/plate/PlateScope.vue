<!--
  力唯中天数智照明 · 二维板实施与验收 · 实施地图
  业务域：plate
  功能：按「道路颗粒度」查看施工队上传的杆位经纬度 —— 左侧道路列表显示每条道路已安装（已上报）数量，选中道路后地图放大到该道路范围并标注每个杆位
  说明：道路字典固定内置（仅供施工端选路与对比基准），不在此维护；归属道路由施工队现场上报的定位与道路信息确定
-->
<template>
  <section class="zg-pmap">
    <header class="zg-pmap__head">
      <div class="zg-pmap__headline">
        <div class="zg-pmap__sigil"><el-icon :size="22"><MapLocation /></el-icon></div>
        <div class="zg-pmap__copy">
          <h1 class="zg-pmap__title">实施地图</h1>
          <p class="zg-pmap__sub">按道路颗粒度查看：左侧道路列表显示每条道路已安装（已上报）杆位数量，选中道路后地图放大到该道路范围并标注每个杆位（归属道路由施工队现场上报确定）</p>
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

    <div class="zg-pmap__main">
      <!-- 左：道路列表（含每条道路已安装数量） -->
      <aside class="zg-panel zg-pmap__roads">
        <div class="zg-panel__title">
          <span>道路（{{ plateState.roads.length }}）</span>
          <span class="zg-panel__hint">已安装 / 通过</span>
        </div>
        <button class="zg-roaditem" :class="{ 'is-active': !selectedRoadId }" @click="selectedRoadId = ''">
          <span class="zg-roaditem__main">
            <b>全部道路（全市总览）</b>
            <span>{{ plateState.roads.length }} 条道路 · 总里程 {{ totalKm }} km</span>
          </span>
          <span class="zg-roaditem__cnt"><b>{{ plateState.poles.length }}</b><em>已装</em></span>
        </button>
        <button v-for="r in roadRows" :key="r.road.id" class="zg-roaditem" :class="{ 'is-active': selectedRoadId === r.road.id }" @click="selectedRoadId = r.road.id">
          <span class="zg-roaditem__main">
            <b>{{ r.road.name }}</b>
            <span>{{ r.km }} km · 通过 {{ r.passed }}</span>
          </span>
          <span class="zg-roaditem__cnt" :class="{ 'is-zero': !r.total }"><b>{{ r.total }}</b><em>已装</em></span>
        </button>
        <div class="zg-tip" style="margin-top: 10px">道路字典固定内置，不在此维护；地图标注点 = 施工队上报的杆位经纬度，点击标注或右侧列表查看详情。</div>
      </aside>

      <!-- 右：地图 + 该道路杆位列表 -->
      <div class="zg-pmap__detail">
        <div class="zg-panel" style="padding: 14px">
          <div class="zg-filterband">
            <div class="zg-maphead">
              <b>{{ selectedRoad ? selectedRoad.name : '全市总览' }}</b>
              <span v-if="selectedRoad">已安装 <b class="zg-big">{{ roadPoleCount }}</b> 个（验收通过 {{ roadPassedCount }}）</span>
              <span v-else>共已上报 <b class="zg-big">{{ plateState.poles.length }}</b> 个杆位</span>
            </div>
            <el-select v-model="fTeam" placeholder="全部施工队" clearable size="small" style="width: 160px">
              <el-option v-for="t in plateState.teams" :key="t.id" :label="t.name" :value="t.id" />
            </el-select>
            <el-select v-model="fStatus" placeholder="全部状态" clearable size="small" style="width: 130px">
              <el-option v-for="st in ['待验收', '待复测', '验收通过', '驳回待整改']" :key="st" :label="st" :value="st" />
            </el-select>
            <span class="zg-filterband__count">显示 {{ filteredPoles.length }} 个</span>
          </div>

          <div class="zg-mapwrap">
            <div class="zg-mapbox">
              <svg :viewBox="`${vb.x} ${vb.y} ${vb.w} ${vb.h}`" class="zg-map" preserveAspectRatio="xMidYMid meet">
                <rect :x="0" :y="0" :width="W" :height="H" fill="#f8fafc" />
                <!-- 行政区 -->
                <g v-for="d in base.districts" :key="d.n">
                  <polygon v-for="(ring, i) in d.rings" :key="i" :points="ring" fill="#f1f5f9" stroke="#cbd5e1" :stroke-width="1 * unit" />
                </g>
                <!-- 水系 -->
                <g v-for="(w, i) in base.water" :key="'w' + i">
                  <polygon v-for="(ring, j) in w.rings" :key="j" :points="ring" :fill="w.k === 'river' ? '#bfdbfe' : '#dbeafe'" stroke="#93c5fd" :stroke-width="0.6 * unit" />
                </g>
                <!-- 公园绿地 -->
                <g v-for="(p, i) in base.parks" :key="'p' + i">
                  <polygon v-for="(ring, j) in p.rings" :key="j" :points="ring" fill="#dcfce7" stroke="#86efac" :stroke-width="0.6 * unit" />
                </g>
                <!-- 路网（主干 / 次干 / 支路，随道路颗粒度放大显示周边街道） -->
                <polyline v-for="(r, i) in base.roadsMinor" :key="'rs' + i" :points="r" fill="none" stroke="#e2e8f0" :stroke-width="0.7 * unit" stroke-linecap="round" />
                <polyline v-for="(r, i) in base.roadsSub" :key="'rf' + i" :points="r" fill="none" stroke="#d5dde8" :stroke-width="1 * unit" stroke-linecap="round" />
                <polyline v-for="(r, i) in base.roadsMain" :key="'rm' + i" :points="r" fill="none" stroke="#b6c2d1" :stroke-width="1.6 * unit" stroke-linecap="round" stroke-linejoin="round" />
                <!-- 道路名 / 地标 -->
                <text v-for="(l, i) in base.labels" :key="'l' + i" :x="l.x" :y="l.y" text-anchor="middle" :font-size="9 * unit" fill="#94a3b8">{{ l.n }}</text>
                <text v-for="(l, i) in base.landmarks" :key="'lm' + i" :x="l.x" :y="l.y" text-anchor="middle" :font-size="10 * unit" font-weight="600" fill="#64748b">{{ l.n }}</text>
                <!-- 选中道路基准走向（线下实际线路） -->
                <polyline v-if="selectedRoad" :points="selectedRoadPts" fill="none" stroke="#94a3b8" :stroke-width="3 * unit" stroke-dasharray="8 6" stroke-linecap="round" stroke-linejoin="round" />
                <!-- 上传杆位标注（按该道路沿线顺序编号 1..N） -->
                <g v-for="p in mapPoles" :key="p.id" class="zg-marker" @click="selectedId = p.id">
                  <circle :cx="p.cx" :cy="p.cy" :r="(selectedId === p.id ? 9 : 6.5) * unit" :fill="poleColor(p)" stroke="#fff" :stroke-width="1.8 * unit" />
                  <circle v-if="p.id === selectedId" :cx="p.cx" :cy="p.cy" :r="13 * unit" fill="none" :stroke="poleColor(p)" :stroke-width="1.6 * unit" opacity="0.7" />
                  <text :x="p.cx" :y="p.cy - 11 * unit" text-anchor="middle" :font-size="10 * unit" :fill="poleColor(p)" font-weight="800">{{ p.seq }}</text>
                </g>
              </svg>

              <!-- 图例 -->
              <div class="zg-legend">
                <span><i class="dot" style="background: #6366f1"></i>待验收</span>
                <span><i class="dot" style="background: #f59e0b"></i>待复测</span>
                <span><i class="dot" style="background: #10b981"></i>验收通过</span>
                <span><i class="dot" style="background: #dc2626"></i>驳回待整改</span>
                <span><i class="dot" style="background: #ef4444"></i>超差（&gt;{{ plateState.config.maxDeviation }}m）</span>
                <span><i class="dot" style="background: #94a3b8"></i>道路基准走向</span>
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

            <!-- 该道路杆位列表（按沿线顺序编号） -->
            <aside class="zg-polist">
              <div class="zg-polist__title">{{ selectedRoad ? selectedRoad.name : '全部道路' }} · 杆位（{{ filteredPoles.length }}）</div>
              <div class="zg-polist__scroll">
                <button v-for="(p, i) in listPoles" :key="p.id" class="zg-poli" :class="{ 'is-on': selectedId === p.id }" @click="selectedId = p.id">
                  <span class="zg-poli__seq" :style="{ background: poleColor(p) }">{{ i + 1 }}</span>
                  <span class="zg-poli__main">
                    <b>{{ p.code }}</b>
                    <span>{{ p.roadName }} · {{ p.roadSide }} · {{ p.stakeNo || '无桩号' }}</span>
                    <span>{{ getTeam(p.teamId)?.name || '-' }} · {{ p.positionStatus }}</span>
                  </span>
                </button>
                <div v-if="!listPoles.length" class="zg-empty">该道路暂无上报杆位</div>
              </div>
            </aside>
          </div>
        </div>
      </div>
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
  getRoad,
  polylineLengthKm,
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
  roadsMain: CS_ROADS.filter((r) => r.c === 'm').map((r) => ptsStr(r.p)),
  roadsSub: CS_ROADS.filter((r) => r.c === 'f').map((r) => ptsStr(r.p)),
  roadsMinor: CS_ROADS.filter((r) => r.c === 's').map((r) => ptsStr(r.p)),
  labels: CS_ROAD_LABELS.map((l) => ({ n: l.n, x: proj(l.lng, l.lat)[0], y: proj(l.lng, l.lat)[1] })),
  landmarks: CS_LANDMARKS.map((l) => ({ n: l.n, x: proj(l.lng, l.lat)[0], y: proj(l.lng, l.lat)[1] }))
}

// ---------- 道路列表（含每条道路已安装数量） ----------
const selectedRoadId = ref(plateState.roads[0]?.id || '')
const selectedRoad = computed(() => (selectedRoadId.value ? getRoad(selectedRoadId.value) : null))
const totalKm = computed(() => plateState.roads.reduce((s, r) => s + polylineLengthKm(r.points), 0).toFixed(1))
const roadRows = computed(() =>
  plateState.roads.map((r) => {
    const ps = plateState.poles.filter((p) => p.roadId === r.id)
    return {
      road: r,
      km: polylineLengthKm(r.points).toFixed(2),
      total: ps.length,
      passed: ps.filter((p) => p.positionStatus === '验收通过').length
    }
  })
)

// ---------- 筛选 / 选中 ----------
const fTeam = ref('')
const fStatus = ref('')
const selectedId = ref('')
const filteredPoles = computed(() =>
  plateState.poles
    .filter((p) => (!selectedRoadId.value || p.roadId === selectedRoadId.value))
    .filter((p) => (!fTeam.value || p.teamId === fTeam.value))
    .filter((p) => (!fStatus.value || p.positionStatus === fStatus.value))
)
const roadPoleCount = computed(() => plateState.poles.filter((p) => p.roadId === selectedRoadId.value).length)
const roadPassedCount = computed(() => plateState.poles.filter((p) => p.roadId === selectedRoadId.value && p.positionStatus === '验收通过').length)

// 地图/列表标注（按沿线位置排序并编号 1..N）
const listPoles = computed(() => {
  const arr = filteredPoles.value.slice()
  if (selectedRoad.value) arr.sort((a, b) => a.posT - b.posT)
  else arr.sort((a, b) => (a.roadName === b.roadName ? a.posT - b.posT : a.roadName.localeCompare(b.roadName, 'zh')))
  return arr.map((p) => {
    const [cx, cy] = proj(p.lng, p.lat)
    return { ...p, cx, cy }
  })
})
const mapPoles = computed(() => {
  const numbered = listPoles.value.map((p, i) => ({ ...p, seq: i + 1 }))
  // 选中的标注最后绘制（叠在最上层）
  return numbered.slice().sort((a, b) => (a.id === selectedId.value ? 1 : 0) - (b.id === selectedId.value ? 1 : 0))
})
const selectedPole = computed(() => filteredPoles.value.find((p) => p.id === selectedId.value) || null)
const selectedRoadPts = computed(() => (selectedRoad.value ? ptsStr(selectedRoad.value.points) : ''))

// 视图范围：选中道路时放大到该道路范围（有上报杆位则聚焦杆位所在路段），否则全市总览
const vb = computed(() => {
  const road = selectedRoad.value
  if (!road) return { x: 0, y: 0, w: W, h: H }
  const roadPoles = plateState.poles.filter((p) => p.roadId === road.id)
  const pts = roadPoles.length ? roadPoles.map((p) => [p.lng, p.lat]) : road.points
  const xs = pts.map((p) => proj(p[0], p[1])[0])
  const ys = pts.map((p) => proj(p[0], p[1])[1])
  let minX = Math.min(...xs)
  let maxX = Math.max(...xs)
  let minY = Math.min(...ys)
  let maxY = Math.max(...ys)
  // 保证最小视野（约 1/8 市区宽度），避免单点/近点过度放大导致底图空白
  const MIN_SPAN = 110
  const padX = Math.max(28, (maxX - minX) * 0.25)
  const padY = Math.max(28, (maxY - minY) * 0.25)
  minX -= padX
  maxX += padX
  minY -= padY
  maxY += padY
  let w = Math.max(MIN_SPAN, maxX - minX)
  let h = Math.max(MIN_SPAN / (W / H), maxY - minY)
  const aspect = W / H
  if (w / h > aspect) h = w / aspect
  else w = h * aspect
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  // 限制在底图范围内
  let x = cx - w / 2
  let y = cy - h / 2
  x = Math.max(0, Math.min(W - w, x))
  y = Math.max(0, Math.min(H - h, y))
  return { x, y, w, h }
})
// 标注/文字/线宽随视野缩放保持屏幕尺寸稳定
const unit = computed(() => Math.max(0.35, vb.value.w / 900))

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
    { label: '已安装杆位', value: s.poles.length, sub: '施工队上传经纬度标注', tone: 'primary' },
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
  &__main { display: grid; grid-template-columns: 260px 1fr; gap: 14px; align-items: start; }
  &__roads { padding: 14px 12px; display: flex; flex-direction: column; gap: 6px; }
  &__detail { min-width: 0; }
}
@media (max-width: 1280px) {
  .zg-pmap__kpi { grid-template-columns: repeat(3, 1fr); }
  .zg-pmap__main { grid-template-columns: 230px 1fr; }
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
.zg-panel__title { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13.5px; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
.zg-panel__hint { font-size: 11px; font-weight: 400; color: #94a3b8; }

.zg-roaditem {
  display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;
  padding: 9px 10px; border-radius: 9px; border: 1px solid #e2e8f0; background: #fff; cursor: pointer; text-align: left;
  transition: all 0.18s ease;
  &:hover { border-color: #c7d2fe; background: #f8faff; }
  &.is-active { border-color: #818cf8; background: #eef2ff; }
  &__main { display: flex; flex-direction: column; gap: 2px; min-width: 0; b { font-size: 13px; color: #1e293b; } span { font-size: 11px; color: #64748b; } }
  &__cnt {
    display: flex; flex-direction: column; align-items: center; min-width: 42px; padding: 3px 6px; border-radius: 8px; background: #eef2ff;
    b { font-size: 17px; font-weight: 800; color: #4338ca; line-height: 1.1; }
    em { font-style: normal; font-size: 10px; color: #6366f1; }
    &.is-zero { background: #f1f5f9; b { color: #94a3b8; } em { color: #94a3b8; } }
  }
}

.zg-filterband { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 10px 12px; background: #f8fafc; border-radius: 10px; margin-bottom: 12px;
  &__count { margin-left: auto; font-size: 12px; color: #64748b; } }
.zg-maphead {
  display: flex; align-items: baseline; gap: 10px; margin-right: auto; font-size: 13px; color: #475569;
  b { font-size: 15px; color: #1e293b; }
  .zg-big { font-size: 20px; color: #4338ca; font-weight: 800; }
}

.zg-mapwrap { display: grid; grid-template-columns: 1fr 250px; gap: 12px; align-items: stretch; }
@media (max-width: 1180px) {
  .zg-mapwrap { grid-template-columns: 1fr; }
}
.zg-mapbox { position: relative; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; background: #f8fafc; }
.zg-map { width: 100%; height: 560px; display: block; }
.zg-marker { cursor: pointer; }
.zg-legend {
  position: absolute; left: 10px; top: 10px; display: flex; gap: 10px; flex-wrap: wrap;
  background: rgba(255, 255, 255, 0.92); border: 1px solid #e2e8f0; border-radius: 8px; padding: 5px 10px;
  font-size: 11px; color: #475569;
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
.zg-polist__title { padding: 10px 12px; font-size: 12.5px; font-weight: 700; color: #1e293b; border-bottom: 1px solid #eef2f7; }
.zg-polist__scroll { flex: 1; overflow-y: auto; max-height: 560px; padding: 8px; display: flex; flex-direction: column; gap: 6px; }
.zg-poli {
  display: flex; gap: 8px; align-items: flex-start; text-align: left; width: 100%;
  border: 1px solid #e2e8f0; border-radius: 9px; background: #fff; padding: 8px 9px; cursor: pointer; transition: all 0.16s ease;
  &:hover { border-color: #c7d2fe; background: #f8faff; }
  &.is-on { border-color: #818cf8; background: #eef2ff; }
  &__seq { width: 22px; height: 22px; border-radius: 50%; color: #fff; font-size: 12px; font-weight: 800; display: grid; place-items: center; flex-shrink: 0; margin-top: 1px; }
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
