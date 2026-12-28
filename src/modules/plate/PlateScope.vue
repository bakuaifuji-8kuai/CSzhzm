<!--
  力唯中天数智照明 · 二维板实施与验收 · 实施范围管理
  业务域：plate
  功能：项目 → 线路 → 路段（实施范围）维护：新增 / 编辑 / 删除；路段按场景（已有灯杆 / 新规划路）描述，不依赖灯杆编号
-->
<template>
  <section class="zg-pscope">
    <header class="zg-pscope__head">
      <div class="zg-pscope__headline">
        <div class="zg-pscope__sigil"><el-icon :size="22"><Folder /></el-icon></div>
        <div class="zg-pscope__copy">
          <h1 class="zg-pscope__title">实施范围管理</h1>
          <p class="zg-pscope__sub">项目 → 线路 → 路段 三级实施范围维护（新增 / 编辑 / 删除）· 路段不填写灯杆编号，按「二维板号段」作为后续分包与验收的最小单元</p>
        </div>
      </div>
      <div class="zg-pscope__cta">
        <el-button @click="openProjectDlg()"><el-icon><Plus /></el-icon>新增项目</el-button>
        <el-button @click="openLineDlg()"><el-icon><Plus /></el-icon>新增线路</el-button>
        <el-button type="primary" @click="openSectionDlg()"><el-icon><Plus /></el-icon>新增路段</el-button>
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
      <!-- 左：项目-线路-路段 树 -->
      <aside class="zg-panel zg-pscope__tree">
        <div class="zg-panel__title">
          <span>项目 / 线路 / 路段</span>
          <el-tag size="small" effect="plain">{{ plateState.sections.length }} 个路段</el-tag>
        </div>
        <el-tree
          :data="treeData"
          node-key="id"
          :props="{ label: 'name', children: 'children' }"
          default-expand-all
          highlight-current
          :expand-on-click-node="false"
          :current-node-key="activeNode.id"
          @node-click="onNodeClick"
        >
          <template #default="{ data }">
            <div class="zg-tnode" :class="'is-' + data.type">
              <el-icon :size="14">
                <Folder v-if="data.type === 'project'" />
                <Connection v-else-if="data.type === 'line'" />
                <Flag v-else />
              </el-icon>
              <span class="zg-tnode__name">{{ data.name }}</span>
              <el-tag v-if="data.type === 'section'" size="small" :type="data.raw.scene === '新规划路' ? 'warning' : 'info'" effect="plain">
                {{ data.raw.scene === '新规划路' ? '新规划路' : '已有灯杆' }}
              </el-tag>
            </div>
          </template>
        </el-tree>
      </aside>

      <!-- 右：节点详情 -->
      <div class="zg-pscope__detail">
        <div v-if="activeRaw" class="zg-panel zg-nodedetail">
          <div class="zg-nodedetail__top">
            <div>
              <div class="zg-nodedetail__name">
                {{ activeRaw.name }}
                <el-tag size="small" effect="plain">{{ typeLabel }}</el-tag>
                <el-tag size="small" effect="plain">{{ activeRaw.code }}</el-tag>
                <el-tag v-if="activeNode.type === 'section'" size="small" :type="activeRaw.scene === '新规划路' ? 'warning' : 'info'">{{ activeRaw.scene }}</el-tag>
              </div>
              <div class="zg-nodedetail__path">{{ pathText }}</div>
            </div>
            <div class="zg-nodedetail__acts">
              <el-button size="small" @click="editActive"><el-icon><Edit /></el-icon>编辑</el-button>
              <el-button size="small" type="danger" plain @click="removeActive"><el-icon><Delete /></el-icon>删除</el-button>
            </div>
          </div>

          <!-- 项目详情 -->
          <div v-if="activeNode.type === 'project'" class="zg-kv">
            <div><span>业主单位</span><b>{{ activeRaw.owner || '-' }}</b></div>
            <div><span>总包单位</span><b>{{ activeRaw.contractor || '-' }}</b></div>
            <div><span>起止日期</span><b>{{ activeRaw.startDate || '-' }} ~ {{ activeRaw.endDate || '-' }}</b></div>
            <div><span>状态</span><b>{{ activeRaw.status || '-' }}</b></div>
            <div><span>下属线路</span><b>{{ lineCount }} 条</b></div>
            <div><span>下属路段</span><b>{{ sectionCount }} 个</b></div>
          </div>

          <!-- 线路详情 -->
          <div v-else-if="activeNode.type === 'line'" class="zg-kv">
            <div><span>所属项目</span><b>{{ getProject(activeRaw.projectId)?.name || '-' }}</b></div>
            <div><span>起点</span><b>{{ activeRaw.startDesc || '-' }}</b></div>
            <div><span>终点</span><b>{{ activeRaw.endDesc || '-' }}</b></div>
            <div><span>下属路段</span><b>{{ sectionCount }} 个</b></div>
          </div>

          <!-- 路段详情 -->
          <div v-else class="zg-kv">
            <div><span>所属项目</span><b>{{ projectOfSection(activeRaw)?.name || '-' }}</b></div>
            <div><span>所属线路</span><b>{{ lineOfSection(activeRaw)?.name || '-' }}</b></div>
            <div><span>实施场景</span><b>{{ activeRaw.scene }}</b></div>
            <div><span>起终点</span><b>{{ activeRaw.startDesc || '-' }} → {{ activeRaw.endDesc || '-' }}</b></div>
            <div><span>长度</span><b>{{ activeRaw.lengthKm }} km</b></div>
            <div><span>计划二维板数</span><b>{{ activeRaw.planPlateCount || 0 }} 块</b></div>
            <div v-if="activeRaw.scene === '新规划路'"><span>计划立杆数</span><b>{{ activeRaw.planPoleCount || 0 }} 根</b></div>
            <div><span>线下实际线路</span><b>基准折线 {{ activeRaw.baseline?.length || 0 }} 点</b></div>
            <div><span>已生成二维板</span><b>{{ platesOfSection(activeRaw.id).length }} 块</b></div>
            <div><span>已分包任务</span><b>{{ tasksOfSection(activeRaw.id).length }} 个</b></div>
          </div>
        </div>
        <div v-else class="zg-panel zg-empty">请选择左侧项目 / 线路 / 路段</div>

        <div class="zg-panel zg-tipcard">
          <div class="zg-tipcard__title"><el-icon><InfoFilled /></el-icon>说明</div>
          <ul>
            <li>路段只填写名称、起终点描述、长度与计划数量，<b>不需要灯杆编号</b>；系统按「计划二维板数」生成二维板号段作为分包与验收的最小单元。</li>
            <li>新规划路路段需要同时填写「计划立杆数」（施工队先立杆、再装板、再坐标采集）；已有灯杆路段只需装板与坐标采集。</li>
            <li>路段保存后，请到「二维板实施分包」派发任务，到「二维板管理」生成二维码；施工队与工人账号在「施工队与账号」维护。</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 新增 / 编辑项目 -->
    <el-dialog v-model="projectDlg.open" :title="projectDlg.editId ? '编辑实施项目' : '新增实施项目'" width="520px" destroy-on-close>
      <el-form :model="projectDlg.model" label-width="92px" label-position="left">
        <el-form-item label="项目名称" required><el-input v-model="projectDlg.model.name" placeholder="请输入项目名称" /></el-form-item>
        <el-form-item label="项目编号"><el-input v-model="projectDlg.model.code" placeholder="留空自动生成" /></el-form-item>
        <el-form-item label="业主单位"><el-input v-model="projectDlg.model.owner" /></el-form-item>
        <el-form-item label="总包单位"><el-input v-model="projectDlg.model.contractor" /></el-form-item>
        <el-form-item label="起止日期">
          <el-date-picker v-model="projectDlg.model.startDate" type="date" value-format="YYYY-MM-DD" placeholder="开工日期" style="width: 46%" />
          <span style="margin: 0 6px">至</span>
          <el-date-picker v-model="projectDlg.model.endDate" type="date" value-format="YYYY-MM-DD" placeholder="完工日期" style="width: 46%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="projectDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitProject">确定</el-button>
      </template>
    </el-dialog>

    <!-- 新增 / 编辑线路 -->
    <el-dialog v-model="lineDlg.open" :title="lineDlg.editId ? '编辑照明线路' : '新增照明线路'" width="520px" destroy-on-close>
      <el-form :model="lineDlg.model" label-width="92px" label-position="left">
        <el-form-item label="所属项目" required>
          <el-select v-model="lineDlg.model.projectId" style="width: 100%">
            <el-option v-for="p in plateState.projects" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="线路名称" required><el-input v-model="lineDlg.model.name" placeholder="如：五一大道照明线路" /></el-form-item>
        <el-form-item label="线路编号"><el-input v-model="lineDlg.model.code" placeholder="留空自动生成" /></el-form-item>
        <el-form-item label="起点"><el-input v-model="lineDlg.model.startDesc" /></el-form-item>
        <el-form-item label="终点"><el-input v-model="lineDlg.model.endDesc" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="lineDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitLine">确定</el-button>
      </template>
    </el-dialog>

    <!-- 新增 / 编辑路段 -->
    <el-dialog v-model="sectionDlg.open" :title="sectionDlg.editId ? '编辑实施路段' : '新增实施路段'" width="560px" destroy-on-close>
      <el-form :model="sectionDlg.model" label-width="108px" label-position="left">
        <el-form-item label="所属线路" required>
          <el-select v-model="sectionDlg.model.lineId" style="width: 100%">
            <el-option v-for="l in plateState.lines" :key="l.id" :label="`${l.name}（${getProject(l.projectId)?.name || ''}）`" :value="l.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="路段名称" required><el-input v-model="sectionDlg.model.name" placeholder="如：五一大道东段" /></el-form-item>
        <el-form-item label="实施场景" required>
          <el-radio-group v-model="sectionDlg.model.scene">
            <el-radio value="已有灯杆">已有灯杆</el-radio>
            <el-radio value="新规划路">新规划路</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="地图选路" required>
          <div class="zg-picker">
            <div class="zg-picker__bar">
              <el-select v-model="picker.roadId" style="width: 140px" @change="onRoadChange">
                <el-option v-for="r in ROAD_PRESETS" :key="r.id" :label="r.name" :value="r.id" />
              </el-select>
              <el-button size="small" :type="picker.mode === 'start' ? 'primary' : ''" @click="picker.mode = 'start'">点选起点</el-button>
              <el-button size="small" :type="picker.mode === 'end' ? 'primary' : ''" @click="picker.mode = 'end'">点选终点</el-button>
              <span class="zg-picker__tip">在地图上点击设置{{ picker.mode === 'start' ? '起点' : '终点' }}（自动吸附道路）</span>
            </div>
            <svg :viewBox="`0 0 ${MAP_W} ${MAP_H}`" class="zg-picker__map" preserveAspectRatio="none" @click="onMapClick">
              <rect x="0" y="0" :width="MAP_W" :height="MAP_H" rx="10" fill="#f1f5f9" />
              <polyline :points="pickerMap.roadPts" fill="none" stroke="#cbd5e1" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
              <polyline :points="pickerMap.selPts" fill="none" stroke="#6366f1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
              <circle :cx="pickerMap.sx" :cy="pickerMap.sy" r="7" fill="#10b981" stroke="#fff" stroke-width="2" />
              <text :x="pickerMap.sx" :y="pickerMap.sy - 12" text-anchor="middle" font-size="11" fill="#047857">起</text>
              <circle :cx="pickerMap.ex" :cy="pickerMap.ey" r="7" fill="#ef4444" stroke="#fff" stroke-width="2" />
              <text :x="pickerMap.ex" :y="pickerMap.ey - 12" text-anchor="middle" font-size="11" fill="#b91c1c">终</text>
            </svg>
            <div class="zg-picker__sum">
              <span>起点：<b>{{ pickerRoad.name }} · {{ pickerStartName }}</b>（{{ pickerStartPt[0].toFixed(4) }}, {{ pickerStartPt[1].toFixed(4) }}）</span>
              <span>终点：<b>{{ pickerRoad.name }} · {{ pickerEndName }}</b>（{{ pickerEndPt[0].toFixed(4) }}, {{ pickerEndPt[1].toFixed(4) }}）</span>
              <span>长度：<b>{{ pickerLength }} km</b> · 基准折线 {{ pickerBaseline.length }} 点</span>
            </div>
          </div>
        </el-form-item>
        <el-form-item label="计划二维板数"><el-input-number v-model="sectionDlg.model.planPlateCount" :min="1" :max="999" /></el-form-item>
        <el-form-item v-if="sectionDlg.model.scene === '新规划路'" label="计划立杆数"><el-input-number v-model="sectionDlg.model.planPoleCount" :min="1" :max="999" /></el-form-item>
        <el-form-item v-if="!sectionDlg.editId" label="说明">
          <span class="zg-tip">在地图上选择道路并点选起终点即可确定路段范围与基准线路（「线下实际线路」），无需手工填写文本；系统按「计划二维板数」生成二维板号段作为分包与验收的最小单元。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sectionDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitSection">确定</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Folder, Connection, Flag, Plus, Edit, Delete, InfoFilled } from '@element-plus/icons-vue'
import {
  plateState,
  getProject,
  getLine,
  getSection,
  lineOfSection,
  projectOfSection,
  tasksOfSection,
  platesOfSection,
  addProject,
  addLine,
  addSection,
  updateProject,
  updateLine,
  updateSection,
  removeProject,
  removeLine,
  removeSection,
  ROAD_PRESETS,
  interpolatePolyline,
  projectOnPolyline,
  subPolyline,
  polylineLengthKm,
  landmarkAt,
  pointToPolylineM
} from '@/shared/stores/plateStore.js'

// ---------- 树 ----------
const treeData = computed(() =>
  plateState.projects.map((p) => ({
    id: p.id,
    name: p.name,
    type: 'project',
    raw: p,
    children: plateState.lines
      .filter((l) => l.projectId === p.id)
      .map((l) => ({
        id: l.id,
        name: l.name,
        type: 'line',
        raw: l,
        children: plateState.sections
          .filter((s) => s.lineId === l.id)
          .map((s) => ({ id: s.id, name: s.name, type: 'section', raw: s }))
      }))
  }))
)

const activeNode = ref({ type: 'section', id: plateState.sections[0]?.id || '' })
const activeRaw = computed(() => {
  if (activeNode.value.type === 'project') return getProject(activeNode.value.id)
  if (activeNode.value.type === 'line') return getLine(activeNode.value.id)
  return getSection(activeNode.value.id)
})
const typeLabel = computed(() => ({ project: '实施项目', line: '照明线路', section: '实施路段' }[activeNode.value.type] || ''))
const pathText = computed(() => {
  const n = activeNode.value
  if (n.type === 'project') return '项目根节点'
  if (n.type === 'line') return `所属项目：${getProject(activeRaw.value?.projectId)?.name || '-'}`
  const sec = activeRaw.value
  return `${projectOfSection(sec)?.name || '-'} / ${lineOfSection(sec)?.name || '-'}`
})
const lineCount = computed(() => (activeNode.value.type === 'project' ? plateState.lines.filter((l) => l.projectId === activeNode.value.id).length : 0))
const sectionCount = computed(() => {
  if (activeNode.value.type === 'project') return plateState.sections.filter((s) => plateState.lines.some((l) => l.id === s.lineId && l.projectId === activeNode.value.id)).length
  if (activeNode.value.type === 'line') return plateState.sections.filter((s) => s.lineId === activeNode.value.id).length
  return 0
})
function onNodeClick(data) {
  activeNode.value = { type: data.type, id: data.id }
}

// ---------- KPI ----------
const kpis = computed(() => {
  const s = plateState
  return [
    { label: '实施项目', value: s.projects.length, sub: '照明公司立项', tone: 'primary' },
    { label: '照明线路', value: s.lines.length, sub: '项目下线路', tone: 'info' },
    { label: '实施路段', value: s.sections.length, sub: `新规划路 ${s.sections.filter((x) => x.scene === '新规划路').length} 段`, tone: 'info' },
    { label: '已有灯杆路段', value: s.sections.filter((x) => x.scene === '已有灯杆').length, sub: '装板 + 坐标采集', tone: 'success' },
    { label: '计划二维板', value: s.sections.reduce((a, x) => a + (Number(x.planPlateCount) || 0), 0), sub: `已生成 ${s.plates.length} 块`, tone: 'warning' },
    { label: '已分包任务', value: s.tasks.length, sub: '立杆 / 装板 / 坐标采集', tone: 'primary' }
  ]
})

// ---------- 新增 / 编辑项目 ----------
const projectDlg = reactive({ open: false, editId: '', model: {} })
function openProjectDlg(editId) {
  if (editId) {
    const p = getProject(editId)
    projectDlg.editId = editId
    projectDlg.model = { name: p.name, code: p.code, owner: p.owner, contractor: p.contractor, startDate: p.startDate, endDate: p.endDate }
  } else {
    projectDlg.editId = ''
    projectDlg.model = { name: '', code: '', owner: '长沙城发照明有限公司', contractor: '', startDate: '', endDate: '' }
  }
  projectDlg.open = true
}
function submitProject() {
  if (!projectDlg.model.name.trim()) return ElMessage.warning('请输入项目名称')
  if (projectDlg.editId) {
    updateProject(projectDlg.editId, { ...projectDlg.model })
    ElMessage.success('项目已更新')
  } else {
    const p = addProject({ ...projectDlg.model })
    activeNode.value = { type: 'project', id: p.id }
    ElMessage.success(`已新增项目：${p.name}`)
  }
  projectDlg.open = false
}

// ---------- 新增 / 编辑线路 ----------
const lineDlg = reactive({ open: false, editId: '', model: {} })
function openLineDlg(editId) {
  if (!plateState.projects.length) return ElMessage.warning('请先新增实施项目')
  if (editId) {
    const l = getLine(editId)
    lineDlg.editId = editId
    lineDlg.model = { projectId: l.projectId, name: l.name, code: l.code, startDesc: l.startDesc, endDesc: l.endDesc }
  } else {
    lineDlg.editId = ''
    lineDlg.model = { projectId: plateState.projects[0].id, name: '', code: '', startDesc: '', endDesc: '' }
  }
  lineDlg.open = true
}
function submitLine() {
  if (!lineDlg.model.name.trim()) return ElMessage.warning('请输入线路名称')
  if (lineDlg.editId) {
    updateLine(lineDlg.editId, { ...lineDlg.model })
    ElMessage.success('线路已更新')
  } else {
    const l = addLine({ ...lineDlg.model })
    activeNode.value = { type: 'line', id: l.id }
    ElMessage.success(`已新增线路：${l.name}`)
  }
  lineDlg.open = false
}

// ---------- 地图选路 / 标注（新增·编辑路段） ----------
const MAP_W = 560
const MAP_H = 230
const picker = reactive({ roadId: ROAD_PRESETS[0].id, tStart: 0.35, tEnd: 0.65, mode: 'start' })
const pickerRoad = computed(() => ROAD_PRESETS.find((r) => r.id === picker.roadId) || ROAD_PRESETS[0])
const pickerBaseline = computed(() => subPolyline(pickerRoad.value.points, picker.tStart, picker.tEnd, 6))
const pickerLength = computed(() => Number(polylineLengthKm(pickerBaseline.value).toFixed(2)))
const pickerStartName = computed(() => landmarkAt(pickerRoad.value, picker.tStart))
const pickerEndName = computed(() => landmarkAt(pickerRoad.value, picker.tEnd))
const pickerStartPt = computed(() => interpolatePolyline(pickerRoad.value.points, picker.tStart))
const pickerEndPt = computed(() => interpolatePolyline(pickerRoad.value.points, picker.tEnd))
const pickerMap = computed(() => {
  const road = pickerRoad.value
  const pts = road.points
  const lngs = pts.map((p) => p[0])
  const lats = pts.map((p) => p[1])
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const midLat = (minLat + maxLat) / 2
  const kx = Math.cos((midLat * Math.PI) / 180)
  const dx = Math.max(1e-6, (maxLng - minLng) * kx)
  const dy = Math.max(1e-6, maxLat - minLat)
  const PAD = 22
  const scale = Math.min((MAP_W - PAD * 2) / dx, (MAP_H - PAD * 2) / dy)
  const ox = (MAP_W - dx * scale) / 2
  const oy = (MAP_H - dy * scale) / 2
  const x = (lng) => ox + (lng - minLng) * kx * scale
  const y = (lat) => MAP_H - oy - (lat - minLat) * scale
  const s = pickerStartPt.value
  const e = pickerEndPt.value
  return {
    x,
    y,
    minLng,
    minLat,
    kx,
    scale,
    ox,
    oy,
    roadPts: pts.map((p) => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' '),
    selPts: pickerBaseline.value.map((p) => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' '),
    sx: x(s[0]),
    sy: y(s[1]),
    ex: x(e[0]),
    ey: y(e[1])
  }
})
function onMapClick(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  const px = ((e.clientX - rect.left) / rect.width) * MAP_W
  const py = ((e.clientY - rect.top) / rect.height) * MAP_H
  const m = pickerMap.value
  const lng = m.minLng + (px - m.ox) / (m.kx * m.scale)
  const lat = m.minLat + (MAP_H - m.oy - py) / m.scale
  const { t } = projectOnPolyline(lng, lat, pickerRoad.value.points)
  if (picker.mode === 'start') picker.tStart = Number(t.toFixed(3))
  else picker.tEnd = Number(t.toFixed(3))
}
function onRoadChange() {
  picker.tStart = 0.3
  picker.tEnd = 0.7
}
function initPickerForSection(sec) {
  let road = ROAD_PRESETS.find((r) => r.name === sec.road)
  if (!road && sec.baseline && sec.baseline.length) {
    let best = ROAD_PRESETS[0]
    let bestD = Infinity
    ROAD_PRESETS.forEach((r) => {
      const d = pointToPolylineM(sec.baseline[0][0], sec.baseline[0][1], r.points)
      if (d < bestD) {
        bestD = d
        best = r
      }
    })
    road = best
  }
  if (!road) road = ROAD_PRESETS[0]
  picker.roadId = road.id
  const b = sec.baseline && sec.baseline.length ? sec.baseline : null
  if (b) {
    const a = projectOnPolyline(b[0][0], b[0][1], road.points).t
    const z = projectOnPolyline(b[b.length - 1][0], b[b.length - 1][1], road.points).t
    picker.tStart = Number(Math.min(a, z).toFixed(3))
    picker.tEnd = Number(Math.max(a, z).toFixed(3))
  } else {
    picker.tStart = 0.3
    picker.tEnd = 0.7
  }
  picker.mode = 'start'
}

// ---------- 新增 / 编辑路段 ----------
const sectionDlg = reactive({ open: false, editId: '', model: {} })
function openSectionDlg(editId) {
  if (!plateState.lines.length) return ElMessage.warning('请先新增照明线路')
  if (editId) {
    const s = getSection(editId)
    sectionDlg.editId = editId
    sectionDlg.model = { lineId: s.lineId, name: s.name, scene: s.scene, planPlateCount: s.planPlateCount, planPoleCount: s.planPoleCount || s.planPlateCount || 1 }
    initPickerForSection(s)
  } else {
    sectionDlg.editId = ''
    sectionDlg.model = { lineId: plateState.lines[0].id, name: '', scene: '已有灯杆', planPlateCount: 10, planPoleCount: 10 }
    picker.roadId = ROAD_PRESETS[0].id
    picker.tStart = 0.35
    picker.tEnd = 0.65
    picker.mode = 'start'
  }
  sectionDlg.open = true
}
function submitSection() {
  if (!sectionDlg.model.name.trim()) return ElMessage.warning('请输入路段名称')
  const payload = {
    ...sectionDlg.model,
    road: pickerRoad.value.name,
    startDesc: pickerStartName.value || pickerRoad.value.name,
    endDesc: pickerEndName.value || pickerRoad.value.name,
    lengthKm: pickerLength.value,
    baseline: pickerBaseline.value.map((p) => [Number(p[0].toFixed(6)), Number(p[1].toFixed(6))])
  }
  if (sectionDlg.editId) {
    updateSection(sectionDlg.editId, payload)
    ElMessage.success('路段已更新')
  } else {
    const s = addSection(payload)
    activeNode.value = { type: 'section', id: s.id }
    ElMessage.success(`已新增路段：${s.name}（请到「二维板管理」生成二维板二维码）`)
  }
  sectionDlg.open = false
}

// ---------- 编辑 / 删除当前节点 ----------
function editActive() {
  const n = activeNode.value
  if (n.type === 'project') openProjectDlg(n.id)
  else if (n.type === 'line') openLineDlg(n.id)
  else openSectionDlg(n.id)
}
function removeActive() {
  const n = activeNode.value
  const raw = activeRaw.value
  if (!raw) return
  const label = { project: '项目', line: '线路', section: '路段' }[n.type]
  ElMessageBox.confirm(`确认删除${label}「${raw.name}」？`, '删除确认', { type: 'warning' })
    .then(() => {
      let res
      if (n.type === 'project') res = removeProject(n.id)
      else if (n.type === 'line') res = removeLine(n.id)
      else res = removeSection(n.id)
      if (!res.ok) return ElMessage.warning(res.msg)
      ElMessage.success('已删除')
      activeNode.value = { type: 'section', id: plateState.sections[0]?.id || '' }
    })
    .catch(() => {})
}
</script>

<style scoped lang="scss">
.zg-pscope {
  padding: 24px;
  &__head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
  &__headline { display: flex; align-items: center; gap: 14px; }
  &__sigil { width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(135deg, #0ea5e9, #6366f1); color: #fff; display: flex; align-items: center; justify-content: center; }
  &__copy { display: flex; flex-direction: column; gap: 4px; }
  &__title { font-size: 20px; font-weight: 600; margin: 0; color: #18181b; }
  &__sub { font-size: 13px; color: #71717a; margin: 0; }
  &__cta { display: flex; gap: 10px; }
  &__kpi { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 16px; }
  &__main { display: grid; grid-template-columns: 300px 1fr; gap: 16px; align-items: start; }
  &__tree { padding: 14px 12px; }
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
}
.zg-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; }
.zg-panel__title { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 12px; }
.zg-tnode {
  display: flex; align-items: center; gap: 6px; font-size: 13px; color: #334155; padding: 2px 0;
  &__name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  &.is-project { font-weight: 600; color: #1e293b; }
  &.is-section { color: #475569; }
}
.zg-nodedetail {
  &__top { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
  &__name { font-size: 16px; font-weight: 600; color: #1e293b; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  &__path { font-size: 12px; color: #64748b; margin-top: 4px; }
  &__acts { display: flex; gap: 8px; }
}
.zg-kv {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 24px;
  > div { display: flex; gap: 8px; font-size: 13px; align-items: center; }
  span { color: #64748b; width: 96px; flex-shrink: 0; }
  b { color: #1e293b; font-weight: 600; }
}
.zg-tipcard {
  &__title { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: #334155; margin-bottom: 8px; }
  ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 5px; }
  li { font-size: 12px; color: #64748b; line-height: 1.6; }
}
.zg-picker {
  width: 100%;
  &__bar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
  &__tip { font-size: 11px; color: #94a3b8; }
  &__map { width: 100%; height: 220px; display: block; border-radius: 10px; cursor: crosshair; border: 1px solid #e2e8f0; }
  &__sum {
    margin-top: 8px; display: flex; flex-direction: column; gap: 3px; font-size: 12px; color: #64748b;
    b { color: #1e293b; font-weight: 600; }
  }
}
.zg-empty { text-align: center; color: #94a3b8; font-size: 13px; padding: 26px 0; }
.zg-tip { font-size: 12px; color: #94a3b8; line-height: 1.5; }
</style>
