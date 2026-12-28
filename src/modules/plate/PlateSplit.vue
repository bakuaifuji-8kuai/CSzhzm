<!--
  智光云枢 · 二维板实施与验收 · 实施项目分包
  业务域：plate
  功能：项目 → 线路 → 路段 三级分解；按「路段 + 计划数量 / 二维板号段」把三类任务（立杆/装板/坐标采集）分包给施工队
-->
<template>
  <section class="zg-psplit">
    <header class="zg-psplit__head">
      <div class="zg-psplit__headline">
        <div class="zg-psplit__sigil"><el-icon :size="22"><Connection /></el-icon></div>
        <div class="zg-psplit__copy">
          <h1 class="zg-psplit__title">二维板实施分包</h1>
          <p class="zg-psplit__sub">项目 → 线路 → 路段 → 三类任务（立杆 / 装板 / 坐标采集）→ 施工队 → 工人 · 不依赖灯杆编号</p>
        </div>
      </div>
      <div class="zg-psplit__cta">
        <el-button @click="openProjectDlg"><el-icon><Plus /></el-icon>新增项目</el-button>
        <el-button @click="openLineDlg"><el-icon><Plus /></el-icon>新增线路</el-button>
        <el-button type="primary" @click="openSectionDlg"><el-icon><Plus /></el-icon>新增路段</el-button>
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

    <div class="zg-psplit__main">
      <!-- 左：项目-线路-路段 树 -->
      <aside class="zg-panel zg-psplit__tree">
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
          :current-node-key="activeSectionId"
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

      <!-- 右：路段详情 + 三类任务 -->
      <div class="zg-psplit__detail">
        <template v-if="activeSection">
          <!-- 路段信息卡 -->
          <div class="zg-panel zg-secinfo">
            <div class="zg-secinfo__top">
              <div>
                <div class="zg-secinfo__name">
                  {{ activeSection.name }}
                  <el-tag size="small" :type="activeSection.scene === '新规划路' ? 'warning' : 'info'">{{ activeSection.scene }}</el-tag>
                  <el-tag size="small" effect="plain">{{ activeSection.code }}</el-tag>
                </div>
                <div class="zg-secinfo__path">
                  {{ projectOfSection(activeSection)?.name }} / {{ lineOfSection(activeSection)?.name }} · {{ activeSection.startDesc }} → {{ activeSection.endDesc }} · 约 {{ activeSection.lengthKm }} km
                </div>
              </div>
              <div class="zg-secinfo__acts">
                <el-button v-if="activeSection.scene === '新规划路'" size="small" type="primary" plain @click="openTaskDlg('立杆')"><el-icon><Plus /></el-icon>派立杆任务</el-button>
                <el-button size="small" type="primary" plain @click="openTaskDlg('装板')"><el-icon><Plus /></el-icon>派装板任务</el-button>
                <el-button size="small" type="primary" plain @click="openTaskDlg('坐标采集')"><el-icon><Plus /></el-icon>派坐标采集任务</el-button>
              </div>
            </div>

            <div class="zg-secinfo__stats">
              <div class="zg-mini"><span>二维板</span><b>{{ secStats.plateTotal }}</b></div>
              <div class="zg-mini"><span>已发放</span><b>{{ secStats.issued }}</b></div>
              <div class="zg-mini"><span>已装板</span><b>{{ secStats.installed }}</b></div>
              <div class="zg-mini"><span>已采集</span><b>{{ secStats.collected }}</b></div>
              <div class="zg-mini"><span>验收通过</span><b>{{ secStats.passed }}</b></div>
              <div class="zg-mini"><span>线下实际线路</span><b>{{ activeSection.baseline.length }} 点</b></div>
            </div>

            <!-- 施工队 / 工人 -->
            <div class="zg-teambar">
              <span class="zg-teambar__lbl">参与施工队</span>
              <template v-if="secTeams.length">
                <div v-for="t in secTeams" :key="t.team.id" class="zg-teamchip">
                  <b>{{ t.team.name }}</b>
                  <span>队长 {{ t.team.leader }}</span>
                  <span>工人 {{ t.workers.map((w) => w.name).join('、') || '-' }}</span>
                </div>
              </template>
              <span v-else class="zg-teambar__empty">尚未分包，请点击右侧「派任务」</span>
            </div>
          </div>

          <!-- 任务列表 -->
          <div class="zg-panel">
            <div class="zg-panel__title">
              <span>分包任务（{{ tasks.length }}）</span>
              <span class="zg-panel__hint">立杆任务按「计划数量」分配 · 装板 / 坐标采集任务按「二维板号段」分配</span>
            </div>
            <el-table :data="tasks" stripe size="small" class="zg-table">
              <el-table-column prop="taskNo" label="任务号" width="120">
                <template #default="{ row }"><span class="zg-code">{{ row.taskNo }}</span></template>
              </el-table-column>
              <el-table-column label="任务类型" width="104">
                <template #default="{ row }">
                  <el-tag size="small" :type="typeTag(row.type)" effect="light">{{ row.type }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column label="施工队" width="150">
                <template #default="{ row }">{{ getTeam(row.teamId)?.name || '-' }}</template>
              </el-table-column>
              <el-table-column label="分配范围" width="130">
                <template #default="{ row }">{{ rangeText(row) }}</template>
              </el-table-column>
              <el-table-column label="进度" width="150">
                <template #default="{ row }">
                  <div class="zg-prog">
                    <el-progress :percentage="Math.round((row.doneQty / row.planQty) * 100)" :stroke-width="8" :show-text="false" :status="row.doneQty >= row.planQty ? 'success' : undefined" />
                    <span>{{ row.doneQty }}/{{ row.planQty }}</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="状态" width="90">
                <template #default="{ row }">
                  <el-tag size="small" :type="taskStatusTag(row.status)">{{ row.status }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="deadline" label="截止日期" width="110" />
              <el-table-column label="操作" min-width="90">
                <template #default="{ row }">
                  <el-button v-if="row.status === '待开始' && row.doneQty === 0" link type="danger" size="small" @click="removeTask(row)">撤销</el-button>
                  <span v-else class="zg-muted">—</span>
                </template>
              </el-table-column>
            </el-table>
            <div v-if="!tasks.length" class="zg-empty">该路段暂无分包任务，点击上方按钮派单</div>
          </div>
        </template>
        <div v-else class="zg-panel zg-empty">请选择左侧「路段」查看分包任务</div>
      </div>
    </div>

    <!-- 新增项目 -->
    <el-dialog v-model="projectDlg.open" title="新增实施项目" width="520px" destroy-on-close>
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

    <!-- 新增线路 -->
    <el-dialog v-model="lineDlg.open" title="新增照明线路" width="520px" destroy-on-close>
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

    <!-- 新增路段 -->
    <el-dialog v-model="sectionDlg.open" title="新增实施路段" width="560px" destroy-on-close>
      <el-form :model="sectionDlg.model" label-width="108px" label-position="left">
        <el-form-item label="所属线路" required>
          <el-select v-model="sectionDlg.model.lineId" style="width: 100%">
            <el-option v-for="l in plateState.lines" :key="l.id" :label="l.name" :value="l.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="路段名称" required><el-input v-model="sectionDlg.model.name" placeholder="如：五一大道东段" /></el-form-item>
        <el-form-item label="实施场景" required>
          <el-radio-group v-model="sectionDlg.model.scene">
            <el-radio value="已有灯杆">已有灯杆</el-radio>
            <el-radio value="新规划路">新规划路</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="起终点描述">
          <el-input v-model="sectionDlg.model.startDesc" placeholder="起点" style="width: 46%" />
          <span style="margin: 0 6px">→</span>
          <el-input v-model="sectionDlg.model.endDesc" placeholder="终点" style="width: 46%" />
        </el-form-item>
        <el-form-item label="长度(km)"><el-input-number v-model="sectionDlg.model.lengthKm" :min="0.1" :max="50" :step="0.1" :precision="2" /></el-form-item>
        <el-form-item label="计划二维板数"><el-input-number v-model="sectionDlg.model.planPlateCount" :min="1" :max="999" /></el-form-item>
        <el-form-item v-if="sectionDlg.model.scene === '新规划路'" label="计划立杆数"><el-input-number v-model="sectionDlg.model.planPoleCount" :min="1" :max="999" /></el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">路段不填写灯杆编号；系统将按「计划二维板数」生成二维板号段，作为分包与验收的最小单元。基准线路由系统按长度自动生成示意折线。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sectionDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitSection">确定</el-button>
      </template>
    </el-dialog>

    <!-- 派任务 -->
    <el-dialog v-model="taskDlg.open" :title="`派${taskDlg.type}任务 · ${activeSection?.name || ''}`" width="540px" destroy-on-close>
      <el-form :model="taskDlg.model" label-width="104px" label-position="left">
        <el-form-item label="任务类型">
          <el-tag :type="typeTag(taskDlg.type)" effect="light">{{ taskDlg.type }}</el-tag>
          <span class="zg-tip" style="margin-left: 10px">{{ typeHint }}</span>
        </el-form-item>
        <el-form-item label="施工队" required>
          <el-select v-model="taskDlg.model.teamId" style="width: 100%" placeholder="请选择施工队">
            <el-option v-for="t in plateState.teams" :key="t.id" :label="`${t.name}（队长 ${t.leader}）`" :value="t.id" />
          </el-select>
        </el-form-item>
        <template v-if="taskDlg.type === '立杆'">
          <el-form-item label="计划立杆数" required>
            <el-input-number v-model="taskDlg.model.planQty" :min="1" :max="999" />
            <span class="zg-tip" style="margin-left: 10px">每立一根定位生成一根灯杆档案（系统杆号）</span>
          </el-form-item>
        </template>
        <template v-else>
          <el-form-item label="二维板号段" required>
            <el-input-number v-model="taskDlg.model.fromSeq" :min="1" :max="maxPlateSeq || 1" controls-position="right" />
            <span style="margin: 0 8px">~</span>
            <el-input-number v-model="taskDlg.model.toSeq" :min="1" :max="maxPlateSeq || 1" controls-position="right" />
            <span class="zg-tip" style="margin-left: 10px">共 {{ Math.max(0, (taskDlg.model.toSeq || 0) - (taskDlg.model.fromSeq || 0) + 1) }} 块（该路段已生成到 {{ pad(maxPlateSeq) }} 号）</span>
          </el-form-item>
        </template>
        <el-form-item label="截止日期">
          <el-date-picker v-model="taskDlg.model.deadline" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="taskDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitTask">确定派单</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Connection, Folder, Flag, Plus } from '@element-plus/icons-vue'
import {
  plateState,
  getTeam,
  getSection,
  lineOfSection,
  projectOfSection,
  tasksOfSection,
  platesOfSection,
  workersOfTeam,
  rangeText,
  taskStatusTag,
  addProject,
  addLine,
  addSection,
  assignTask
} from '@/shared/stores/plateStore.js'

const pad = (n) => String(n).padStart(4, '0')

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

const activeSectionId = ref(plateState.sections[0]?.id || '')
const activeSection = computed(() => getSection(activeSectionId.value) || null)
const tasks = computed(() => (activeSectionId.value ? tasksOfSection(activeSectionId.value) : []))

function onNodeClick(data) {
  if (data.type === 'section') activeSectionId.value = data.id
}

// ---------- KPI ----------
const kpis = computed(() => {
  const s = plateState
  return [
    { label: '实施项目', value: s.projects.length, sub: '照明公司立项', tone: 'primary' },
    { label: '照明线路', value: s.lines.length, sub: '项目下线路', tone: 'info' },
    { label: '实施路段', value: s.sections.length, sub: `新规划路 ${s.sections.filter((x) => x.scene === '新规划路').length} 段`, tone: 'info' },
    { label: '施工队', value: s.teams.length, sub: `工人 ${s.workers.length} 名`, tone: 'success' },
    { label: '分包任务', value: s.tasks.length, sub: `已通过 ${s.tasks.filter((t) => t.status === '已通过').length}`, tone: 'warning' },
    { label: '二维板', value: s.plates.length, sub: `验收通过 ${s.plates.filter((p) => p.status === '验收通过').length}`, tone: 'primary' }
  ]
})

// ---------- 路段统计 ----------
const secStats = computed(() => {
  const ps = platesOfSection(activeSectionId.value)
  return {
    plateTotal: ps.length,
    issued: ps.filter((p) => ['已发放', '已装板', '已采集', '验收通过', '待整改'].includes(p.status)).length,
    installed: ps.filter((p) => p.poleId).length,
    collected: ps.filter((p) => ['已采集', '验收通过'].includes(p.status)).length,
    passed: ps.filter((p) => p.status === '验收通过').length
  }
})

const secTeams = computed(() => {
  const ids = [...new Set(tasks.value.map((t) => t.teamId))]
  return ids
    .map((id) => getTeam(id))
    .filter(Boolean)
    .map((team) => ({ team, workers: workersOfTeam(team.id) }))
})

function typeTag(type) {
  if (type === '立杆') return 'warning'
  if (type === '装板') return 'primary'
  return 'success'
}

// ---------- 新增项目 / 线路 / 路段 ----------
const projectDlg = reactive({ open: false, model: {} })
function openProjectDlg() {
  projectDlg.model = { name: '', code: '', owner: '长沙城发照明有限公司', contractor: '', startDate: '', endDate: '' }
  projectDlg.open = true
}
function submitProject() {
  if (!projectDlg.model.name.trim()) return ElMessage.warning('请输入项目名称')
  const p = addProject({ ...projectDlg.model })
  projectDlg.open = false
  ElMessage.success(`已新增项目：${p.name}`)
}

const lineDlg = reactive({ open: false, model: {} })
function openLineDlg() {
  if (!plateState.projects.length) return ElMessage.warning('请先新增实施项目')
  lineDlg.model = { projectId: plateState.projects[0].id, name: '', code: '', startDesc: '', endDesc: '' }
  lineDlg.open = true
}
function submitLine() {
  if (!lineDlg.model.name.trim()) return ElMessage.warning('请输入线路名称')
  const l = addLine({ ...lineDlg.model })
  lineDlg.open = false
  ElMessage.success(`已新增线路：${l.name}`)
}

const sectionDlg = reactive({ open: false, model: {} })
function openSectionDlg() {
  if (!plateState.lines.length) return ElMessage.warning('请先新增照明线路')
  sectionDlg.model = { lineId: plateState.lines[0].id, name: '', scene: '已有灯杆', startDesc: '', endDesc: '', lengthKm: 1, planPlateCount: 10, planPoleCount: 10 }
  sectionDlg.open = true
}
function submitSection() {
  if (!sectionDlg.model.name.trim()) return ElMessage.warning('请输入路段名称')
  const s = addSection({ ...sectionDlg.model })
  sectionDlg.open = false
  activeSectionId.value = s.id
  ElMessage.success(`已新增路段：${s.name}（请到「二维板管理」生成二维板二维码）`)
}

// ---------- 派任务 ----------
const taskDlg = reactive({ open: false, type: '装板', model: {} })
const maxPlateSeq = computed(() => {
  const ps = platesOfSection(activeSectionId.value)
  return ps.length ? Math.max(...ps.map((p) => p.seq)) : 0
})
const typeHint = computed(() => {
  if (taskDlg.type === '立杆') return '新规划路：按计划数量分配，立杆上报生成灯杆档案'
  if (taskDlg.type === '装板') return '按二维板号段分配（一板一码）；已有灯杆装板即建档，新规划路装板匹配已立杆灯杆'
  return '按二维板号段分配；可派给与装板不同的施工队做独立采集'
})
function openTaskDlg(type) {
  if (!activeSectionId.value) return ElMessage.warning('请先选择路段')
  if (type === '立杆' && activeSection.value.scene !== '新规划路') return ElMessage.warning('仅「新规划路」场景需要派立杆任务')
  if (type !== '立杆' && maxPlateSeq.value === 0) return ElMessage.warning('该路段尚未生成二维板，请先到「二维板管理」生成二维码')
  taskDlg.type = type
  taskDlg.model = {
    teamId: plateState.teams[0]?.id || '',
    planQty: activeSection.value.planPoleCount || activeSection.value.planPlateCount || 10,
    fromSeq: 1,
    toSeq: Math.max(1, maxPlateSeq.value),
    deadline: '2027-01-31'
  }
  taskDlg.open = true
}
function submitTask() {
  const res = assignTask({ type: taskDlg.type, sectionId: activeSectionId.value, ...taskDlg.model })
  if (!res.ok) return ElMessage.warning(res.msg)
  taskDlg.open = false
  ElMessage.success(`已派${res.task.type}任务 ${res.task.taskNo} 给 ${getTeam(res.task.teamId)?.name}`)
}
function removeTask(row) {
  ElMessageBox.confirm(`确认撤销任务 ${row.taskNo}（${row.type}）？`, '撤销任务', { type: 'warning' })
    .then(() => {
      const idx = plateState.tasks.findIndex((t) => t.id === row.id)
      if (idx >= 0) plateState.tasks.splice(idx, 1)
      ElMessage.success('已撤销')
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
  &__main { display: grid; grid-template-columns: 300px 1fr; gap: 16px; align-items: start; }
  &__tree { padding: 14px 12px; }
  &__detail { display: flex; flex-direction: column; gap: 14px; min-width: 0; }
}
@media (max-width: 1280px) {
  .zg-psplit__kpi { grid-template-columns: repeat(3, 1fr); }
  .zg-psplit__main { grid-template-columns: 260px 1fr; }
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
.zg-panel__hint { font-size: 12px; font-weight: 400; color: #94a3b8; }

.zg-tnode {
  display: flex; align-items: center; gap: 6px; font-size: 13px; color: #334155; padding: 2px 0;
  &__name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  &.is-project { font-weight: 600; color: #1e293b; }
  &.is-section { color: #475569; }
}

.zg-secinfo {
  &__top { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
  &__name { font-size: 16px; font-weight: 600; color: #1e293b; display: flex; align-items: center; gap: 8px; }
  &__path { font-size: 12px; color: #64748b; margin-top: 4px; }
  &__acts { display: flex; gap: 8px; flex-wrap: wrap; }
  &__stats { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-bottom: 12px; }
}
.zg-mini { background: #f8fafc; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 2px;
  span { font-size: 11px; color: #64748b; } b { font-size: 15px; color: #1e293b; } }

.zg-teambar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px;
  &__lbl { color: #64748b; }
  &__empty { color: #94a3b8; }
}
.zg-teamchip { display: flex; align-items: center; gap: 8px; background: #f1f5f9; border-radius: 8px; padding: 4px 10px; color: #475569;
  b { color: #1e293b; } }

.zg-prog { display: flex; align-items: center; gap: 8px;
  .el-progress { flex: 1; }
  span { font-size: 12px; color: #64748b; white-space: nowrap; }
}
.zg-code { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 600; color: #6366f1; }
.zg-muted { color: #cbd5e1; }
.zg-empty { text-align: center; color: #94a3b8; font-size: 13px; padding: 26px 0; }
.zg-tip { font-size: 12px; color: #94a3b8; line-height: 1.5; }
.zg-table { width: 100%; }
</style>
