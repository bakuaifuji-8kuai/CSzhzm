<!--
  力唯中天数智照明 · 智慧照明 · GIS地图（参考系统「智慧照明 / GIS地图」复刻）
  左侧：层级树（可搜索、可收起）+ 灯具名称/IMEI号查询 + 地址名称查询
  地图：状态筛选（开灯/关灯/告警/离线）+ 工具栏（框选定时/控制/统计/图例/卫星/2D/3D/全屏）+ 点位气泡（IMEI号、灯杆名称）
-->
<template>
  <section class="zg-gis" :class="{ 'is-full': mapFull }">
    <!-- 左侧面板 -->
    <aside v-show="!treeCollapsed" class="zg-gis__side">
      <div class="zg-gis__panel">
        <div class="zg-gis__panelhead">
          <span class="zg-gis__paneltitle">层级分组</span>
          <button class="zg-gis__collapse" title="收起" @click="treeCollapsed = true"><el-icon><DArrowLeft /></el-icon></button>
        </div>
        <el-input v-model="treeKeyword" placeholder="请输入层级名称" size="small" clearable :prefix-icon="Search" style="margin-bottom: 8px" />
        <el-tree
          ref="treeRef"
          :data="treeData"
          show-checkbox
          default-expand-all
          node-key="id"
          :props="{ label: 'label', children: 'children' }"
          :filter-node-method="filterTreeNode"
          class="zg-gis__tree"
          @check="onTreeCheck"
        />
      </div>

      <div class="zg-gis__panel">
        <div class="zg-gis__panelhead"><span class="zg-gis__paneltitle">灯具查询</span></div>
        <el-input v-model="lampKeyword" placeholder="请输入灯具名称或IMEI号" size="small" clearable style="margin-bottom: 8px" @keyup.enter="onSearchLamp" />
        <div class="zg-gis__btnrow">
          <el-button type="primary" size="small" @click="onSearchLamp">查询</el-button>
          <el-button size="small" @click="onResetLamp">重置</el-button>
        </div>
      </div>

      <div class="zg-gis__panel">
        <div class="zg-gis__panelhead"><span class="zg-gis__paneltitle">地址查询</span></div>
        <el-input v-model="addrKeyword" placeholder="请输入地址名称进行查询" size="small" clearable style="margin-bottom: 8px" @keyup.enter="onSearchAddr" />
        <div class="zg-gis__btnrow">
          <el-button type="primary" size="small" @click="onSearchAddr">查询</el-button>
        </div>
      </div>
    </aside>
    <button v-if="treeCollapsed" class="zg-gis__expand" title="展开左侧面板" @click="treeCollapsed = false"><el-icon><DArrowRight /></el-icon></button>

    <!-- 地图区域 -->
    <div class="zg-gis__mapwrap" :class="{ 'is-satellite': satellite, 'is-3d': is3D }">
      <!-- 底图装饰 -->
      <div class="zg-gis__mapbg"></div>
      <svg class="zg-gis__roads" viewBox="0 0 1000 700" preserveAspectRatio="none">
        <path d="M0 180 H1000 M0 380 H1000 M0 560 H1000 M180 0 V700 M460 0 V700 M760 0 V700" stroke="rgba(99,102,241,0.12)" stroke-width="14" fill="none" />
        <path d="M0 180 H1000 M0 380 H1000 M0 560 H1000 M180 0 V700 M460 0 V700 M760 0 V700" stroke="rgba(148,163,184,0.55)" stroke-width="2" stroke-dasharray="10 8" fill="none" />
        <path d="M60 60 L300 320 L620 260 L940 500" stroke="rgba(14,165,233,0.35)" stroke-width="3" fill="none" stroke-linecap="round" />
      </svg>
      <div class="zg-gis__water"></div>

      <!-- 左上：状态筛选 -->
      <div class="zg-gis__statusbar">
        <el-checkbox-group v-model="statusFilter" size="small">
          <el-checkbox-button label="开灯" value="开灯" />
          <el-checkbox-button label="关灯" value="关灯" />
          <el-checkbox-button label="告警" value="告警" />
          <el-checkbox-button label="离线" value="离线" />
        </el-checkbox-group>
      </div>

      <!-- 右上：工具栏 -->
      <div class="zg-gis__toolbar">
        <button v-for="t in toolbar" :key="t" class="zg-gis__toolbtn" :class="{ 'is-on': isToolOn(t) }" @click="onTool(t)">{{ t }}</button>
        <button class="zg-gis__toolbtn zg-gis__toolbtn--icon" title="全屏" @click="mapFull = !mapFull"><el-icon><FullScreen /></el-icon></button>
      </div>

      <!-- 点位 -->
      <div
        v-for="m in visibleMarkers"
        :key="m.id"
        class="zg-gis__marker"
        :class="`is-${statusKey(m.status)}`"
        :style="{ left: m.x + '%', top: m.y + '%' }"
        @click.stop="selectMarker(m)"
      >
        <span class="zg-gis__pin"><el-icon :size="15"><LocationFilled /></el-icon></span>
        <span class="zg-gis__pinlabel">{{ m.poleName }}</span>
      </div>

      <!-- 点位气泡 -->
      <div v-if="activeMarker" class="zg-gis__bubble" :style="{ left: activeMarker.x + '%', top: activeMarker.y + '%' }" @click.stop>
        <div class="zg-gis__bubble-arrow"></div>
        <div class="zg-gis__bubble-head">
          <span class="zg-gis__bubble-status" :class="`is-${statusKey(activeMarker.status)}`">{{ activeMarker.status }}</span>
          <button class="zg-gis__bubble-close" @click="activeMarker = null"><el-icon><Close /></el-icon></button>
        </div>
        <div class="zg-gis__bubble-row"><span>IMEI号：</span><b>{{ activeMarker.imei }}</b></div>
        <div class="zg-gis__bubble-row"><span>灯杆名称：</span><b>{{ activeMarker.poleName }}</b></div>
        <div class="zg-gis__bubble-row"><span>灯具名称：</span><b>{{ activeMarker.lampName }}</b></div>
        <div class="zg-gis__bubble-row"><span>经纬度：</span><b>{{ activeMarker.lng }}, {{ activeMarker.lat }}</b></div>
        <div class="zg-gis__bubble-ops">
          <el-button size="small" type="primary" @click="quickControl(activeMarker, '开灯')">开灯</el-button>
          <el-button size="small" @click="quickControl(activeMarker, '关灯')">关灯</el-button>
        </div>
      </div>

      <!-- 图例 -->
      <div v-if="legendVisible" class="zg-gis__legend">
        <div class="zg-gis__legend-head">
          <span>图例</span>
          <button @click="legendVisible = false"><el-icon><Close /></el-icon></button>
        </div>
        <div v-for="l in legendList" :key="l.label" class="zg-gis__legend-row">
          <i :style="{ background: l.color }"></i><span>{{ l.label }}</span>
        </div>
      </div>

      <!-- 底部状态 -->
      <div class="zg-gis__footbar">
        <span>点位总数 {{ markers.length }}</span>
        <span>开灯 {{ countBy('开灯') }}</span>
        <span>关灯 {{ countBy('关灯') }}</span>
        <span>告警 {{ countBy('告警') }}</span>
        <span>离线 {{ countBy('离线') }}</span>
        <span v-if="lampKeyword || addrKeyword" class="zg-gis__footfilter">已应用查询条件</span>
      </div>
    </div>

    <!-- 框选定时弹窗 -->
    <el-dialog v-model="timerDlg.open" title="框选定时" width="460px" destroy-on-close>
      <el-form label-position="left" label-width="92px">
        <el-form-item label="定时动作" required>
          <el-radio-group v-model="timerDlg.action">
            <el-radio-button label="开灯" value="开灯" />
            <el-radio-button label="关灯" value="关灯" />
          </el-radio-group>
        </el-form-item>
        <el-form-item label="执行时间" required>
          <el-time-picker v-model="timerDlg.time" value-format="HH:mm" format="HH:mm" placeholder="请选择时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="执行日期" required>
          <el-date-picker v-model="timerDlg.date" type="date" value-format="YYYY-MM-DD" placeholder="请选择日期" style="width: 100%" />
        </el-form-item>
        <el-form-item label="目标点位">
          <span>{{ timerTargets.length }} 个（当前筛选结果）</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="timerDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitTimer">确定</el-button>
      </template>
    </el-dialog>

    <!-- 控制弹窗 -->
    <el-dialog v-model="ctlDlg.open" title="设备控制" width="460px" destroy-on-close>
      <el-form label-position="left" label-width="92px">
        <el-form-item label="控制动作" required>
          <el-radio-group v-model="ctlDlg.action">
            <el-radio-button label="开灯" value="开灯" />
            <el-radio-button label="关灯" value="关灯" />
            <el-radio-button label="调光" value="调光" />
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="ctlDlg.action === '调光' || ctlDlg.action === '开灯'" label="亮度">
          <el-slider v-model="ctlDlg.brightness" :min="0" :max="100" :step="5" show-input style="width: 100%" />
        </el-form-item>
        <el-form-item label="目标点位">
          <span>{{ ctlTargets.length }} 个（当前筛选结果）</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ctlDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitControl">下发</el-button>
      </template>
    </el-dialog>

    <!-- 统计弹窗 -->
    <el-dialog v-model="statDlg.open" title="点位统计" width="520px" destroy-on-close>
      <div class="zg-gis__statgrid">
        <div v-for="s in statList" :key="s.label" class="zg-gis__statcell">
          <span>{{ s.label }}</span><b :style="{ color: s.color }">{{ s.value }}</b>
        </div>
      </div>
      <div class="zg-gis__statbar">
        <div v-for="l in legendList" :key="l.label" class="zg-gis__statbar-row">
          <span class="zg-gis__statbar-lbl">{{ l.label }}</span>
          <div class="zg-gis__statbar-track"><i :style="{ width: percentOf(l.label) + '%', background: l.color }"></i></div>
          <span class="zg-gis__statbar-val">{{ countBy(l.label) }} 个（{{ percentOf(l.label) }}%）</span>
        </div>
      </div>
      <template #footer>
        <el-button type="primary" @click="statDlg.open = false">确定</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
/**
 * 智慧照明 · GIS地图
 * 参考系统「智慧照明 / GIS地图」复刻：层级树 + 双查询 + 状态筛选 + 工具栏 + 点位气泡
 */
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, DArrowLeft, DArrowRight, FullScreen, Close, LocationFilled } from '@element-plus/icons-vue'
import { poleRows, lampRows } from '@/shared/stores/lightingAssetStore'

const treeCollapsed = ref(false)
const treeKeyword = ref('')
const treeRef = ref(null)
watch(treeKeyword, (v) => treeRef.value?.filter(v))
function filterTreeNode (value, data) {
  if (!value) return true
  return String(data.label || '').includes(value)
}

const treeData = [
  {
    id: 'root',
    label: '力唯中天股份产业园',
    children: [
      { id: '园区地面', label: '园区地面' },
      { id: '1栋', label: '1栋' },
      { id: '4栋', label: '4栋' }
    ]
  },
  { id: '智慧路灯项目', label: '智慧路灯项目' }
]
const checkedNodes = ref(['root', '园区地面', '1栋', '4栋', '智慧路灯项目'])
function onTreeCheck () {
  const nodes = treeRef.value?.getCheckedNodes(true) || []
  checkedNodes.value = nodes.map((n) => n.id)
}

const lampKeyword = ref('')
const appliedLamp = ref('')
const addrKeyword = ref('')
const appliedAddr = ref('')
function onSearchLamp () {
  appliedLamp.value = lampKeyword.value.trim()
  ElMessage.success(`查询完成，命中 ${visibleMarkers.value.length} 个点位`)
}
function onResetLamp () {
  lampKeyword.value = ''
  appliedLamp.value = ''
  ElMessage.success('灯具查询条件已重置')
}
function onSearchAddr () {
  appliedAddr.value = addrKeyword.value.trim()
  ElMessage.success(`地址查询完成，命中 ${visibleMarkers.value.length} 个点位`)
}

const statusFilter = ref(['开灯', '关灯', '告警', '离线'])
const satellite = ref(false)
const is3D = ref(false)
const mapFull = ref(false)
const legendVisible = ref(false)
const activeMarker = ref(null)

const toolbar = ['框选定时', '控制', '统计', '图例', '卫星', '2D/3D']
function isToolOn (label) {
  if (label === '图例') return legendVisible.value
  if (label === '卫星') return satellite.value
  if (label === '2D/3D') return is3D.value
  return false
}

// ---- 点位（灯杆 + 绑定灯具） ----
const markers = computed(() => poleRows.map((p) => {
  const lamp = lampRows.find((l) => l.poleName === p.name) || lampRows.find((l) => l.levelPath.includes(p.name)) || null
  const st = msgToMarkerStatus(p.status)
  return {
    id: p.id,
    poleCode: p.code,
    poleName: p.name,
    level: p.level,
    x: p.x,
    y: p.y,
    lng: p.lng,
    lat: p.lat,
    status: st,
    imei: lamp ? lamp.imei : `8631230690${String(10000 + p.id).slice(-5)}`,
    lampName: lamp ? lamp.lampName : `${p.name}-灯具`,
    lampId: lamp ? lamp.id : null
  }
}))

function msgToMarkerStatus (s) {
  if (s === '开灯' || s === '关灯' || s === '告警' || s === '离线') return s
  return '关灯'
}
function statusKey (s) {
  return { 开灯: 'on', 关灯: 'off', 告警: 'alarm', 离线: 'offline' }[s] || 'off'
}

const visibleMarkers = computed(() => markers.value.filter((m) => {
  if (!statusFilter.value.includes(m.status)) return false
  if (checkedNodes.value.length === 0) return false
  const levelHit = checkedNodes.value.some((id) => {
    if (id === 'root') return m.level.startsWith('力唯中天股份产业园')
    return m.level.startsWith(id) || m.level.includes(`/ ${id}`)
  })
  if (!levelHit) return false
  if (appliedLamp.value) {
    const kw = appliedLamp.value.toLowerCase()
    if (!(`${m.lampName}${m.imei}${m.poleName}`.toLowerCase().includes(kw))) return false
  }
  if (appliedAddr.value) {
    if (!`${m.poleName}${m.poleCode}${m.level}`.toLowerCase().includes(appliedAddr.value.toLowerCase())) return false
  }
  return true
}))

function countBy (status) {
  return visibleMarkers.value.filter((m) => m.status === status).length
}
function percentOf (status) {
  const total = visibleMarkers.value.length || 1
  return Math.round((countBy(status) / total) * 100)
}
const legendList = [
  { label: '开灯', color: '#f59e0b' },
  { label: '关灯', color: '#6366f1' },
  { label: '告警', color: '#ef4444' },
  { label: '离线', color: '#94a3b8' }
]

const statList = computed(() => [
  { label: '点位总数', value: visibleMarkers.value.length, color: '#4f46e5' },
  { label: '开灯', value: countBy('开灯'), color: '#f59e0b' },
  { label: '关灯', value: countBy('关灯'), color: '#6366f1' },
  { label: '告警', value: countBy('告警'), color: '#ef4444' },
  { label: '离线', value: countBy('离线'), color: '#64748b' }
])

function selectMarker (m) {
  activeMarker.value = m
}

// ---- 工具栏动作 ----
const timerDlg = reactive({ open: false, action: '开灯', time: '18:30', date: new Date().toISOString().slice(0, 10) })
const ctlDlg = reactive({ open: false, action: '开灯', brightness: 80 })
const statDlg = reactive({ open: false })
const timerTargets = computed(() => visibleMarkers.value)
const ctlTargets = computed(() => visibleMarkers.value)

function onTool (label) {
  if (label === '框选定时') { timerDlg.open = true; return }
  if (label === '控制') { ctlDlg.open = true; return }
  if (label === '统计') { statDlg.open = true; return }
  if (label === '图例') { legendVisible.value = !legendVisible.value; return }
  if (label === '卫星') {
    satellite.value = !satellite.value
    ElMessage.success(satellite.value ? '已切换为卫星影像底图' : '已切换为标准底图')
    return
  }
  if (label === '2D/3D') {
    is3D.value = !is3D.value
    ElMessage.success(is3D.value ? '已切换为 3D 视角' : '已切换为 2D 视角')
  }
}

function applyStatus (m, status, brightness) {
  m.status = status
  const lamp = m.lampId ? lampRows.find((l) => l.id === m.lampId) : null
  if (lamp) {
    if (status === '开灯') { lamp.lampStatus = '开'; if (brightness !== undefined) lamp.brightness = brightness }
    else if (status === '关灯') lamp.lampStatus = '关'
  }
  const pole = poleRows.find((p) => p.id === m.id)
  if (pole) pole.status = status
}

function quickControl (m, action) {
  applyStatus(m, action)
  m.status = action
  ElMessage.success(`指令已下发：${m.poleName}（${m.imei}）${action}（模拟回执成功）`)
}

function submitTimer () {
  const targets = timerTargets.value
  if (!targets.length) return ElMessage.warning('当前没有可下发的点位')
  if (!timerDlg.time || !timerDlg.date) return ElMessage.warning('请选择执行时间与执行日期')
  // 定时任务为计划指令，不立即改变点位实时状态
  timerDlg.open = false
  ElMessage.success(`框选定时成功：${targets.length} 个点位将在 ${timerDlg.date} ${timerDlg.time} 执行「${timerDlg.action}」（模拟）`)
}
function submitControl () {
  const targets = ctlTargets.value
  if (!targets.length) return ElMessage.warning('当前没有可控制的点位')
  const action = ctlDlg.action
  targets.forEach((m) => {
    if (action === '调光') {
      const lamp = m.lampId ? lampRows.find((l) => l.id === m.lampId) : null
      if (lamp) lamp.brightness = ctlDlg.brightness
      m.status = '开灯'
    } else {
      applyStatus(m, action, ctlDlg.brightness)
    }
  })
  ctlDlg.open = false
  ElMessage.success(`控制指令已下发：${targets.length} 个点位 ${action}${action === '调光' ? ` 亮度 ${ctlDlg.brightness}%` : ''}（模拟回执成功）`)
}

onMounted(() => {
  // 默认收起图例；保证树勾选为全选
  checkedNodes.value = ['root', '园区地面', '1栋', '4栋', '智慧路灯项目']
})
</script>

<style scoped lang="scss">
.zg-gis {
  position: relative; display: flex; gap: 12px; padding: 20px 22px 24px; min-height: 100%;
  background: var(--zg-gradient-surface); box-sizing: border-box;
}
.zg-gis__side { width: 246px; flex-shrink: 0; display: flex; flex-direction: column; gap: 12px; }
.zg-gis__panel { background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px; box-shadow: var(--zg-shadow-card); padding: 12px; }
.zg-gis__panelhead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.zg-gis__paneltitle { font-size: 13px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-gis__collapse { border: none; background: #f1f5f9; border-radius: 6px; width: 24px; height: 24px; display: grid; place-items: center; cursor: pointer; color: var(--zg-steel-muted); &:hover { background: #e2e8f0; } }
.zg-gis__tree { font-size: 13px; :deep(.el-tree-node__content) { height: 30px; } }
.zg-gis__btnrow { display: flex; gap: 8px; }
.zg-gis__expand {
  position: absolute; left: 12px; top: 24px; z-index: 5; border: 1px solid var(--zg-line-strong); background: #fff;
  border-radius: 8px; width: 30px; height: 30px; display: grid; place-items: center; cursor: pointer; color: var(--zg-primary-deep);
  box-shadow: var(--zg-shadow-card); &:hover { background: var(--zg-primary-soft); }
}

.zg-gis__mapwrap {
  position: relative; flex: 1; min-width: 0; min-height: 560px; border-radius: 14px; overflow: hidden;
  border: 1px solid var(--zg-line-soft); box-shadow: var(--zg-shadow-card);
  background: linear-gradient(160deg, #eef4ff 0%, #f8fafc 45%, #eef2ff 100%);
  transition: transform 0.35s ease, background 0.35s ease;
  &.is-satellite { background: linear-gradient(160deg, #dbe7dc 0%, #eef3e6 50%, #cfe0d2 100%); }
  &.is-3d { transform: perspective(1400px) rotateX(12deg) scale(0.985); }
}
.zg-gis__mapbg {
  position: absolute; inset: 0;
  background-image: linear-gradient(rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.12) 1px, transparent 1px);
  background-size: 40px 40px;
}
.zg-gis__roads { position: absolute; inset: 0; width: 100%; height: 100%; }
.zg-gis__water {
  position: absolute; right: 8%; bottom: 10%; width: 22%; height: 18%; border-radius: 46% 54% 60% 40% / 50% 42% 58% 50%;
  background: radial-gradient(circle at 40% 40%, rgba(56,189,248,0.25), rgba(56,189,248,0.08)); filter: blur(1px);
}

.zg-gis__statusbar {
  position: absolute; left: 14px; top: 14px; z-index: 6;
  background: rgba(255,255,255,0.92); backdrop-filter: blur(6px); border-radius: 10px; padding: 4px 8px;
  box-shadow: 0 4px 14px -6px rgba(15,23,42,0.18); border: 1px solid rgba(226,232,240,0.9);
  :deep(.el-checkbox-button__inner) { border: none; background: transparent; padding: 6px 12px; font-size: 12px; border-radius: 6px !important; box-shadow: none !important; color: #475569; }
  :deep(.el-checkbox-button.is-checked .el-checkbox-button__inner) { background: var(--zg-gradient-primary); color: #fff; font-weight: 600; }
}
.zg-gis__toolbar {
  position: absolute; right: 14px; top: 14px; z-index: 6; display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; max-width: 72%;
}
.zg-gis__toolbtn {
  border: 1px solid rgba(226,232,240,0.95); background: rgba(255,255,255,0.94); backdrop-filter: blur(6px);
  border-radius: 8px; padding: 6px 11px; font-size: 12px; color: #334155; cursor: pointer; font-family: inherit;
  box-shadow: 0 4px 12px -8px rgba(15,23,42,0.25); transition: all 0.18s ease;
  &:hover { color: var(--zg-primary-deep); border-color: #c7d2fe; background: #fff; }
  &.is-on { background: var(--zg-gradient-primary); color: #fff; border-color: transparent; }
  &--icon { padding: 6px 8px; display: grid; place-items: center; }
}

.zg-gis__marker {
  position: absolute; z-index: 4; transform: translate(-50%, -100%); cursor: pointer; display: flex; flex-direction: column; align-items: center;
  transition: transform 0.18s ease;
  &:hover { transform: translate(-50%, -104%) scale(1.06); z-index: 8; }
}
.zg-gis__pin {
  width: 28px; height: 28px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: grid; place-items: center;
  background: #6366f1; color: #fff; box-shadow: 0 6px 14px -6px rgba(99,102,241,0.7); border: 2px solid #fff;
  .el-icon { transform: rotate(45deg); }
}
.zg-gis__marker.is-on .zg-gis__pin { background: #f59e0b; box-shadow: 0 6px 14px -6px rgba(245,158,11,0.7); }
.zg-gis__marker.is-off .zg-gis__pin { background: #6366f1; }
.zg-gis__marker.is-alarm .zg-gis__pin { background: #ef4444; box-shadow: 0 6px 14px -6px rgba(239,68,68,0.7); animation: gisPulse 1.6s infinite; }
.zg-gis__marker.is-offline .zg-gis__pin { background: #94a3b8; box-shadow: 0 6px 14px -6px rgba(100,116,139,0.5); }
.zg-gis__pinlabel { margin-top: 4px; font-size: 11px; color: #334155; background: rgba(255,255,255,0.86); padding: 1px 6px; border-radius: 6px; white-space: nowrap; box-shadow: 0 2px 6px -4px rgba(15,23,42,0.3); }
@keyframes gisPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.5); } 50% { box-shadow: 0 0 0 8px rgba(239,68,68,0); } }

.zg-gis__bubble {
  position: absolute; z-index: 20; transform: translate(-50%, calc(-100% - 46px)); width: 244px;
  background: #fff; border-radius: 12px; padding: 10px 12px; box-shadow: 0 14px 34px -12px rgba(30,41,59,0.4);
  border: 1px solid var(--zg-line-soft);
}
.zg-gis__bubble-arrow { position: absolute; left: 50%; bottom: -6px; width: 12px; height: 12px; background: #fff; transform: translateX(-50%) rotate(45deg); box-shadow: 3px 3px 6px -4px rgba(15,23,42,0.2); }
.zg-gis__bubble-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.zg-gis__bubble-status { font-size: 11px; padding: 2px 8px; border-radius: 999px; font-weight: 600; background: #eef2ff; color: #4338ca; &.is-on { background: #fff7ed; color: #c2410c; } &.is-alarm { background: #fef2f2; color: #b91c1c; } &.is-offline { background: #f1f5f9; color: #475569; } }
.zg-gis__bubble-close { border: none; background: transparent; cursor: pointer; color: #94a3b8; display: grid; place-items: center; &:hover { color: #475569; } }
.zg-gis__bubble-row { display: flex; font-size: 12px; line-height: 1.9; span { color: var(--zg-ink-tertiary); flex-shrink: 0; } b { color: var(--zg-charcoal-ink); font-weight: 600; word-break: break-all; } }
.zg-gis__bubble-ops { display: flex; gap: 8px; margin-top: 8px; .el-button { flex: 1; } }

.zg-gis__legend {
  position: absolute; right: 14px; top: 60px; z-index: 12; background: #fff; border-radius: 12px; padding: 10px 12px;
  border: 1px solid var(--zg-line-soft); box-shadow: 0 10px 26px -12px rgba(30,41,59,0.35); width: 140px;
}
.zg-gis__legend-head { display: flex; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 700; color: var(--zg-charcoal-ink); margin-bottom: 6px; button { border: none; background: transparent; cursor: pointer; color: #94a3b8; display: grid; place-items: center; } }
.zg-gis__legend-row { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--zg-steel-muted); line-height: 2; i { width: 9px; height: 9px; border-radius: 50%; } }

.zg-gis__footbar {
  position: absolute; left: 14px; bottom: 12px; z-index: 6; display: flex; gap: 14px; align-items: center;
  background: rgba(255,255,255,0.92); backdrop-filter: blur(6px); padding: 6px 12px; border-radius: 10px;
  font-size: 12px; color: var(--zg-steel-muted); box-shadow: 0 4px 14px -8px rgba(15,23,42,0.25); border: 1px solid rgba(226,232,240,0.9);
}
.zg-gis__footfilter { color: var(--zg-primary-deep); font-weight: 600; }

.zg-gis.is-full { padding: 0; .zg-gis__side { display: none; } .zg-gis__mapwrap { border-radius: 0; min-height: 100vh; } }

.zg-gis__statgrid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 16px; }
.zg-gis__statcell { background: #f8fafc; border-radius: 10px; padding: 10px; text-align: center; span { display: block; font-size: 12px; color: var(--zg-ink-tertiary); margin-bottom: 4px; } b { font-size: 20px; } }
.zg-gis__statbar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; font-size: 12px; }
.zg-gis__statbar-lbl { width: 42px; color: var(--zg-steel-muted); }
.zg-gis__statbar-track { flex: 1; height: 8px; background: #f1f5f9; border-radius: 4px; overflow: hidden; i { display: block; height: 100%; border-radius: 4px; transition: width 0.3s ease; } }
.zg-gis__statbar-val { width: 118px; text-align: right; color: var(--zg-steel-muted); }
</style>
