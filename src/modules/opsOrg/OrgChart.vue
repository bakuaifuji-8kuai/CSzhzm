<!-- 力唯中天数智照明 · 运维组织 · 组织架构与人员台账 -->
<template>
  <div class="org-chart">
    <!-- 顶栏 -->
    <div class="top-bar">
      <div class="top-bar__title">
        <h2>组织架构 · 人员台账</h2>
        <p class="top-bar__sub">全量在册人员、岗位资质与实时在岗状态</p>
      </div>
      <div class="top-bar__filters">
        <el-input v-model="keyword" placeholder="搜索姓名 / 工号 / 手机" clearable style="width:240px">
          <template #prefix><span class="icon">⌕</span></template>
        </el-input>
        <el-select v-model="statusFilter" placeholder="在岗状态" clearable style="width:130px">
          <el-option label="在岗" value="working" />
          <el-option label="空闲" value="idle" />
          <el-option label="巡检中" value="patrol" />
        </el-select>
        <el-select v-model="teamFilter" placeholder="班组筛选" clearable style="width:140px">
          <el-option v-for="t in teamList" :key="t.id" :label="t.name" :value="t.id" />
        </el-select>
        <el-select v-model="skillFilter" placeholder="技能筛选" clearable style="width:150px">
          <el-option v-for="s in allSkills" :key="s" :label="s" :value="s" />
        </el-select>
        <el-button type="primary" @click="openDrawer()">+ 新增人员</el-button>
      </div>
    </div>

    <!-- 主体：左树 + 右面板 -->
    <div class="main">
      <!-- 左：组织树 -->
      <div class="tree-panel">
        <div class="tree-panel__header">
          <span>组织机构</span>
          <el-tag size="small" type="info">4 团队</el-tag>
        </div>
        <el-tree
          ref="treeRef"
          :data="orgTree"
          :props="{ label: 'name', children: 'children' }"
          node-key="id"
          default-expand-all
          highlight-current
          @node-click="onNodeClick"
        >
          <template #default="{ node, data }">
            <span class="tree-node">
              <span class="tree-node__icon">{{ node.type === 'company' ? '🏢' : node.type === 'dept' ? '🏛️' : '👥' }}</span>
              <span class="tree-node__name">{{ data.name }}</span>
              <span class="tree-node__count">{{ countByNode(data) }}</span>
            </span>
          </template>
        </el-tree>
      </div>

      <!-- 右：统计 + 列表 -->
      <div class="right-panel">
        <!-- 3 行统计卡 -->
        <div class="stat-row">
          <div class="stat-card stat-card--primary">
            <div class="stat-card__icon">👤</div>
            <div class="stat-card__body">
              <div class="stat-card__label">在册总人数</div>
              <div class="stat-card__value">{{ staff.length }}</div>
            </div>
          </div>
          <div class="stat-card stat-card--emerald">
            <div class="stat-card__icon">🟢</div>
            <div class="stat-card__body">
              <div class="stat-card__label">在岗人数</div>
              <div class="stat-card__value">{{ statOnDuty }}</div>
            </div>
          </div>
          <div class="stat-card stat-card--amber">
            <div class="stat-card__icon">⚠️</div>
            <div class="stat-card__body">
              <div class="stat-card__label">负载告警人数</div>
              <div class="stat-card__value">{{ statLoadHigh }}</div>
            </div>
          </div>
          <div class="stat-card stat-card--rose">
            <div class="stat-card__icon">📅</div>
            <div class="stat-card__body">
              <div class="stat-card__label">资质即将过期</div>
              <div class="stat-card__value">{{ statCertWarn }}</div>
            </div>
          </div>
        </div>

        <!-- 人员表格 -->
        <div class="table-wrap">
          <el-table :data="filteredList" border stripe style="width:100%" height="540" highlight-current-row>
            <el-table-column label="工号" prop="id" width="70" />
            <el-table-column label="姓名" prop="name" width="110">
              <template #default="{ row }">
                <div class="staff-cell" @click="goDetail(row)">
                  <div class="staff-cell__avatar" :style="{ background: row.color }">{{ row.name.slice(0, 1) }}</div>
                  <span class="staff-cell__name">{{ row.name }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="手机" prop="phone" width="130" />
            <el-table-column label="部门" width="110">
              <template #default="{ row }">{{ row.teamPath?.[0] || '-' }}</template>
            </el-table-column>
            <el-table-column label="班组" width="110">
              <template #default="{ row }">{{ row.teamPath?.[1] || '-' }}</template>
            </el-table-column>
            <el-table-column label="职级" width="90">
              <template #default="{ row }">
                <el-tag size="small" :type="leadTagType(row.leadLevel)">{{ leadLabel(row.leadLevel) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="在岗" width="90">
              <template #default="{ row }">
                <span class="status-dot" :class="'status-dot--' + row.status"></span>
                <span class="status-text">{{ statusLabel(row.status) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="技能标签" min-width="180">
              <template #default="{ row }">
                <el-tag v-for="sk in row.skills" :key="sk" size="small" class="skill-tag">{{ sk }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="资质" min-width="160">
              <template #default="{ row }">
                <el-tag v-for="c in getCertInfo(row).filter(x => x.status !== 'none')" :key="c.key"
                  size="small" :type="c.status === 'ok' ? 'success' : c.status === '30d' ? 'warning' : 'danger'" effect="plain">
                  {{ c.label }}{{ c.status === 'expired' ? '(过期)' : c.status === '30d' ? '(30d)' : '' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="负载" width="140">
              <template #default="{ row }">
                <el-progress :percentage="(row.load / 3) * 100" :status="row.load >= 3 ? 'exception' : row.load >= 2 ? 'warning' : 'success'" :stroke-width="8" />
              </template>
            </el-table-column>
            <el-table-column label="当前工单" width="150">
              <template #default="{ row }">{{ row.currentOrderId || '-' }}</template>
            </el-table-column>
            <el-table-column label="GPS位置" width="180">
              <template #default="{ row }">
                <span class="gps-text">📍 {{ row.gps.lat.toFixed(4) }}, {{ row.gps.lng.toFixed(4) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="入职日期" width="110">
              <template #default="{ row }">{{ row.hireDate || '2024-06-01' }}</template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="goDetail(row)">详情</el-button>
                <el-button link type="primary" size="small" @click="openDrawer(row)">编辑</el-button>
                <el-button link type="danger" size="small" @click="onRemove(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- Drawer：新增/编辑人员 -->
    <el-drawer v-model="drawerVisible" :title="isEdit ? '编辑人员' : '新增人员'" size="460" destroy-on-close>
      <el-form :model="form" label-width="90px" label-position="right">
        <el-form-item label="姓名">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="手机">
          <el-input v-model="form.phone" placeholder="138****0000" />
        </el-form-item>
        <el-form-item label="班组">
          <el-select v-model="form.teamId" placeholder="请选择" style="width:100%">
            <el-option v-for="t in teamList" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="职级">
          <el-select v-model="form.leadLevel" style="width:100%">
            <el-option label="工程师" value="engineer" />
            <el-option label="班长" value="team_leader" />
            <el-option label="经理" value="manager" />
            <el-option label="副总" value="director" />
            <el-option label="CEO" value="ceo" />
          </el-select>
        </el-form-item>
        <el-form-item label="技能">
          <el-select v-model="form.skills" multiple collapse-tags style="width:100%">
            <el-option v-for="s in allSkills" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="资质">
          <el-select v-model="form.certsToAdd" multiple collapse-tags style="width:100%">
            <el-option v-for="c in ['登高证', '电工证', '380V操作证', '有限空间作业证', '焊工证']" :key="c" :label="c" :value="c" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio value="idle">空闲</el-radio>
            <el-radio value="working">在岗</el-radio>
            <el-radio value="patrol">巡检中</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="入职日期">
          <el-date-picker v-model="form.hireDate" type="date" style="width:100%" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="GPS">
          <div class="gps-row">
            <el-input v-model.number="form.gps.lat" placeholder="lat" />
            <el-input v-model.number="form.gps.lng" placeholder="lng" />
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button type="primary" @click="onSave">保存</el-button>
      </template>
    </el-drawer>
  </div>
</template>

<script setup>
// 力唯中天数智照明 · 运维组织 · OrgChart
import { reactive, ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { staff, skillTags, orgTree, getCertInfo } from '@/shared/stores/opsOrgStore.js'

const router = useRouter()

const keyword = ref('')
const statusFilter = ref('')
const teamFilter = ref('')
const skillFilter = ref('')
const currentNode = ref(null)
const drawerVisible = ref(false)
const isEdit = ref(false)
const editingId = ref(null)

const form = reactive({
  name: '', phone: '', teamId: 'team-1', leadLevel: 'engineer',
  skills: [], certsToAdd: [], status: 'idle', hireDate: '',
  gps: { lat: 28.235, lng: 112.930 }
})

// 从 orgTree 中提取所有 team 节点
const teamList = computed(() => {
  const result = []
  function walk(nodes) {
    nodes.forEach(n => {
      if (n.type === 'team') result.push({ id: n.id, name: n.name })
      if (n.children) walk(n.children)
    })
  }
  walk(orgTree)
  return result
})

const allSkills = computed(() => {
  const set = new Set()
  staff.forEach(s => (s.skills || []).forEach(sk => set.add(sk)))
  skillTags.forEach(s => set.add(s.name))
  return [...set]
})

const countByNode = (data) => {
  if (data.type === 'team') {
    return staff.filter(s => s.teamId === data.id).length
  }
  if (data.type === 'dept') {
    const teamIds = []
    const walk = (nodes) => nodes.forEach(n => {
      if (n.type === 'team') teamIds.push(n.id)
      if (n.children) walk(n.children)
    })
    walk(data.children || [])
    return staff.filter(s => teamIds.includes(s.teamId)).length
  }
  return staff.length
}

// 统计
const statOnDuty = computed(() => staff.filter(s => s.status === 'working' || s.status === 'patrol').length)
const statLoadHigh = computed(() => staff.filter(s => s.load >= 3).length)
const statCertWarn = computed(() => {
  let n = 0
  staff.forEach(s => {
    const infos = getCertInfo(s)
    if (infos.some(c => c.status === 'expired' || c.status === '30d')) n++
  })
  return n
})

const filteredList = computed(() => {
  return staff.filter(s => {
    if (keyword.value) {
      const kw = keyword.value.toLowerCase()
      const hit = (s.name || '').toLowerCase().includes(kw) ||
                  String(s.id).includes(kw) ||
                  (s.phone || '').includes(kw)
      if (!hit) return false
    }
    if (statusFilter.value && s.status !== statusFilter.value) return false
    if (teamFilter.value && s.teamId !== teamFilter.value) return false
    if (skillFilter.value && !(s.skills || []).includes(skillFilter.value)) return false
    if (currentNode.value) {
      if (currentNode.value.type === 'team' && s.teamId !== currentNode.value.id) return false
      if (currentNode.value.type === 'dept') {
        const teamIds = []
        const walk = (nodes) => nodes.forEach(n => {
          if (n.type === 'team') teamIds.push(n.id)
          if (n.children) walk(n.children)
        })
        walk(currentNode.value.children || [])
        if (!teamIds.includes(s.teamId)) return false
      }
    }
    return true
  })
})

const onNodeClick = (data) => { currentNode.value = data }

const openDrawer = (row) => {
  isEdit.value = !!row
  if (row) {
    editingId.value = row.id
    Object.assign(form, {
      name: row.name, phone: row.phone, teamId: row.teamId, leadLevel: row.leadLevel,
      skills: [...(row.skills || [])], status: row.status, hireDate: row.hireDate || '',
      gps: { ...row.gps }
    })
    form.certsToAdd = getCertInfo(row).filter(c => c.status !== 'none').map(c => c.label)
  } else {
    editingId.value = null
    Object.assign(form, {
      name: '', phone: '', teamId: 'team-1', leadLevel: 'engineer',
      skills: [], certsToAdd: [], status: 'idle', hireDate: '',
      gps: { lat: 28.235, lng: 112.930 }
    })
  }
  drawerVisible.value = true
}

const certLabelToKey = (label) => ({ '登高证': 'dengao', '电工证': 'dengong', '380V操作证': 'xianjin', '有限空间作业证': 'youxianspace', '焊工证': 'hg' }[label])

const onSave = () => {
  if (!form.name) { ElMessage.warning('请填写姓名'); return }
  const teamPathForId = {
    'team-1': ['运维部', '一分队'], 'team-2': ['运维部', '二分队'], 'team-3': ['运维部', '隧道专项组'],
    'mgmt': ['高管层', '管理层']
  }
  const colorMap = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#dc2626']
  if (isEdit.value) {
    const s = staff.find(x => x.id === editingId.value)
    if (s) {
      s.name = form.name; s.phone = form.phone; s.teamId = form.teamId; s.leadLevel = form.leadLevel
      s.skills = [...form.skills]; s.status = form.status; s.gps = { ...form.gps }
      s.hireDate = form.hireDate; s.teamPath = teamPathForId[form.teamId] || ['其他', '其他']
    }
    ElMessage.success('已更新')
  } else {
    const newId = staff.length ? Math.max(...staff.map(s => s.id)) + 1 : 1
    staff.push({
      id: newId, name: form.name, phone: form.phone, status: form.status,
      skills: [...form.skills], gps: { ...form.gps }, load: 0, currentOrderId: null,
      color: colorMap[newId % colorMap.length], teamId: form.teamId,
      teamPath: teamPathForId[form.teamId] || ['其他', '其他'], leadLevel: form.leadLevel,
      certs: {}, hireDate: form.hireDate
    })
    ElMessage.success('已新增')
  }
  drawerVisible.value = false
}

const onRemove = async (row) => {
  await ElMessageBox.confirm(`确认删除 ${row.name}？`, '提示', { type: 'warning' })
  const idx = staff.findIndex(s => s.id === row.id)
  if (idx >= 0) staff.splice(idx, 1)
  ElMessage.success('已删除')
}

const goDetail = (row) => router.push({ path: '/opsOrg/personDetail', query: { id: row.id } })

const leadTagType = (lv) => ({ ceo: 'danger', director: 'warning', manager: 'primary', team_leader: 'success', engineer: 'info' }[lv] || '')
const leadLabel = (lv) => ({ ceo: 'CEO', director: '副总', manager: '经理', team_leader: '班长', engineer: '工程师' }[lv] || lv)
const statusLabel = (s) => ({ idle: '空闲', working: '在岗', patrol: '巡检中' }[s] || s)
</script>

<style scoped lang="scss">
.org-chart {
  padding: 16px;
  background: var(--zg-canvas-mist);
  min-height: calc(100vh - 100px);
  font-family: var(--zg-font-sans);
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  background: var(--zg-surface-card);
  border-radius: var(--zg-radius-lg);
  padding: 20px 24px;
  box-shadow: var(--zg-shadow-card);
  margin-bottom: 16px;
  &__title h2 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-ink-primary); }
  &__sub { margin: 4px 0 0; font-size: 13px; color: var(--zg-ink-tertiary); }
  &__filters { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
}

.main {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 16px;
}

.tree-panel {
  background: var(--zg-surface-card);
  border-radius: var(--zg-radius-lg);
  box-shadow: var(--zg-shadow-card);
  padding: 16px;
  height: fit-content;
  &__header {
    display: flex; justify-content: space-between; align-items: center;
    margin-bottom: 12px;
    font-weight: 600; color: var(--zg-ink-primary);
  }
}

.tree-node {
  display: flex; align-items: center; gap: 6px; width: 100%;
  &__icon { font-size: 14px; }
  &__name { flex: 1; font-size: 13px; color: var(--zg-ink-primary); }
  &__count {
    background: var(--zg-brand-soft); color: var(--zg-brand-primary);
    border-radius: 999px; padding: 0 8px; font-size: 11px; font-variant-numeric: tabular-nums;
  }
}

.right-panel { min-width: 0; }

.stat-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 16px;
}
.stat-card {
  background: var(--zg-surface-card);
  border-radius: var(--zg-radius-lg);
  padding: 18px 20px;
  box-shadow: var(--zg-shadow-card);
  display: flex; gap: 16px; align-items: center;
  &__icon { font-size: 28px; }
  &__label { font-size: 13px; color: var(--zg-ink-tertiary); margin-bottom: 6px; }
  &__value { font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; }
  &--primary .stat-card__value { color: var(--zg-brand-primary); }
  &--emerald .stat-card__value { color: var(--zg-emerald-success); }
  &--amber .stat-card__value { color: var(--zg-orange-warning); }
  &--rose .stat-card__value { color: var(--zg-rose-danger); }
}

.table-wrap {
  background: var(--zg-surface-card);
  border-radius: var(--zg-radius-lg);
  padding: 14px;
  box-shadow: var(--zg-shadow-card);
}

.staff-cell {
  display: flex; align-items: center; gap: 8px; cursor: pointer;
  &__avatar {
    width: 30px; height: 30px; border-radius: 50%;
    color: #fff; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
    font-size: 13px;
  }
  &__name { font-weight: 500; }
}

.skill-tag { margin: 2px 3px 2px 0; }
.gps-text { font-family: var(--zg-font-mono); font-size: 12px; color: var(--zg-ink-tertiary); }

.status-dot {
  display: inline-block; width: 8px; height: 8px; border-radius: 50%;
  margin-right: 6px; vertical-align: middle;
  &--idle { background: var(--zg-whisper-tertiary); }
  &--working { background: var(--zg-emerald-success); box-shadow: 0 0 0 3px rgba(34,197,94,.15); }
  &--patrol { background: var(--zg-indigo-info); box-shadow: 0 0 0 3px rgba(99,102,241,.15); }
}
.status-text { font-size: 12px; color: var(--zg-ink-secondary); }

.gps-row { display: flex; gap: 8px; }
</style>
