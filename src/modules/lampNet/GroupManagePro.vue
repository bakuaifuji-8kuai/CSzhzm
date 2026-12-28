<!--
  力唯中天数智照明 · 智慧照明 · 分组管理（参考系统「智慧照明 / 分组管理」复刻）
  列表：分组类型 / 分组名称 / 关联设备数 / 备注 / 操作（修改、详情、删除）；右上角「新增分组」
  新增分组：分组类型 + 分组名称 + 所属层级 + 备注信息 + 左右穿梭选择设备（新增时按灯杆选择，编辑时按灯具选择）
  分组详情：分组基本信息 + 组内设备列表
-->
<template>
  <section class="zg-gm">
    <header class="zg-gm__head">
      <div class="zg-gm__headline">
        <div class="zg-gm__sigil"><el-icon :size="22"><FolderOpened /></el-icon></div>
        <div class="zg-gm__copy">
          <h1>分组管理</h1>
          <p>灯具 / 灯杆分组维护，支持穿梭框选择设备与分组详情查看（参考系统 智慧照明 / 分组管理 复刻）</p>
        </div>
      </div>
      <div class="zg-gm__headcta">
        <el-button type="primary" :icon="Plus" @click="openCreate">新增分组</el-button>
      </div>
    </header>

    <div class="zg-gm__card">
      <div class="zg-gm__filters">
        <el-select v-model="filters.groupType" placeholder="请选择分组类型" clearable style="width: 160px">
          <el-option label="灯具分组" value="灯具分组" />
          <el-option label="灯杆分组" value="灯杆分组" />
        </el-select>
        <el-input v-model="filters.kw" placeholder="请输入分组名称查询" clearable :prefix-icon="Search" style="width: 220px" @keyup.enter="onQuery" />
        <el-button type="primary" :icon="Search" @click="onQuery">查询</el-button>
        <el-button :icon="RefreshLeft" @click="onReset">重置</el-button>
        <span class="zg-gm__count">共 {{ filteredRows.length }} 条</span>
      </div>

      <el-table :data="pagedRows" stripe row-key="id" class="zg-gm__table">
        <el-table-column type="index" label="No" width="58" :index="(i) => (page - 1) * pageSize + i + 1" />
        <el-table-column prop="groupType" label="分组类型" width="120">
          <template #default="{ row }">
            <el-tag :type="row.groupType === '灯具分组' ? 'primary' : 'warning'" effect="light" size="small">{{ row.groupType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="groupName" label="分组名称" min-width="200" />
        <el-table-column label="关联设备数" width="110" align="center">
          <template #default="{ row }">{{ memberCount(row) }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="180" flex="1">
          <template #default="{ row }">{{ row.remark || '-' }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openEdit(row)">修改</el-button>
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
            <el-button link type="danger" size="small" @click="removeRow(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty><div class="zg-gm__empty">暂无数据</div></template>
      </el-table>

      <div class="zg-gm__pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[8, 10, 15, 20]"
          :total="filteredRows.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
          small
        />
      </div>
    </div>

    <!-- 新增分组 / 编辑分组 弹窗 -->
    <el-dialog v-model="dlg.open" :title="dlg.isEdit ? '编辑分组' : '新增分组'" width="940px" :close-on-click-modal="false" destroy-on-close>
      <el-form label-position="left" label-width="104px" class="zg-gm__form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分组类型" required>
              <el-select v-model="dlg.groupType" style="width: 100%" @change="onGroupTypeChange">
                <el-option label="灯具分组" value="灯具分组" />
                <el-option label="灯杆分组" value="灯杆分组" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="分组名称" required>
              <el-input v-model="dlg.groupName" placeholder="请输入分组名称" maxlength="30" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属层级" required>
              <el-select v-model="dlg.layer" placeholder="请选择所属层级" style="width: 100%">
                <el-option v-for="l in layerOptions" :key="l" :label="l" :value="l" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注信息">
              <el-input v-model="dlg.remark" placeholder="请输入备注信息" maxlength="50" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!-- 左右穿梭选择区 -->
      <div class="zg-gm__transfer">
        <!-- 左侧：可选设备 -->
        <div class="zg-gm__tpanel">
          <div class="zg-gm__tpanel-title">{{ usePoleMode ? '可选灯杆' : '可选灯具' }}</div>
          <div class="zg-gm__tfilter">
            <el-input v-model="dlg.leftKw" :placeholder="usePoleMode ? '请输入灯杆编号或名称' : '请输入IMEI号或名称'" size="small" clearable style="width: 140px" />
            <el-select v-if="!usePoleMode" v-model="dlg.direction" size="small" clearable placeholder="请选择主辅路" style="width: 104px">
              <el-option label="主路" value="主路" />
              <el-option label="辅路" value="辅路" />
            </el-select>
            <el-button type="primary" size="small" @click="applyLeftQuery">查询</el-button>
            <el-button size="small" @click="resetLeftQuery">重置</el-button>
          </div>
          <el-table
            ref="leftTableRef"
            :data="leftSource"
            height="260"
            size="small"
            border
            row-key="key"
            @selection-change="(list) => (dlg.leftChecked = list)"
          >
            <el-table-column type="selection" width="40" />
            <el-table-column type="index" label="No" width="46" />
            <template v-if="usePoleMode">
              <el-table-column prop="code" label="灯杆编号" width="110" />
              <el-table-column prop="name" label="灯杆名称" min-width="120" show-overflow-tooltip />
            </template>
            <template v-else>
              <el-table-column prop="product" label="所属产品" width="100" />
              <el-table-column prop="imei" label="IMEI号" width="150" />
              <el-table-column prop="lampName" label="灯具名称" min-width="120" show-overflow-tooltip />
            </template>
            <template #empty><div class="zg-gm__empty">暂无数据</div></template>
          </el-table>
        </div>

        <!-- 中间转移按钮 -->
        <div class="zg-gm__tbtns">
          <el-button type="primary" circle :disabled="!dlg.leftChecked.length" title="加入右侧" @click="moveRight"><el-icon><ArrowRight /></el-icon></el-button>
          <el-button circle :disabled="!dlg.rightChecked.length" title="移回左侧" @click="moveLeft"><el-icon><ArrowLeft /></el-icon></el-button>
        </div>

        <!-- 右侧：已选设备 -->
        <div class="zg-gm__tpanel">
          <div class="zg-gm__tpanel-title">已选{{ usePoleMode ? '灯杆' : '灯具' }}（{{ rightRows.length }}）</div>
          <div class="zg-gm__tfilter">
            <el-input v-model="dlg.rightKw" :placeholder="usePoleMode ? '请输入灯杆编号或名称' : '请输入IMEI号或名称'" size="small" clearable style="width: 140px" />
            <el-select v-if="!usePoleMode" v-model="dlg.rightDirection" size="small" clearable placeholder="请选择主辅路" style="width: 104px">
              <el-option label="主路" value="主路" />
              <el-option label="辅路" value="辅路" />
            </el-select>
            <el-button type="primary" size="small" @click="applyRightQuery">查询</el-button>
            <el-button size="small" @click="resetRightQuery">重置</el-button>
          </div>
          <el-table
            ref="rightTableRef"
            :data="rightRows"
            height="260"
            size="small"
            border
            row-key="key"
            @selection-change="(list) => (dlg.rightChecked = list)"
          >
            <el-table-column type="selection" width="40" />
            <el-table-column type="index" label="No" width="46" />
            <template v-if="usePoleMode">
              <el-table-column prop="code" label="灯杆编号" width="110" />
              <el-table-column prop="name" label="灯杆名称" min-width="120" show-overflow-tooltip />
            </template>
            <template v-else>
              <el-table-column prop="product" label="所属产品" width="100" />
              <el-table-column prop="imei" label="IMEI号" width="150" />
              <el-table-column prop="lampName" label="灯具名称" min-width="120" show-overflow-tooltip />
            </template>
            <template #empty><div class="zg-gm__empty">暂无数据</div></template>
          </el-table>
        </div>
      </div>

      <template #footer>
        <el-button @click="dlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitGroup">确定</el-button>
      </template>
    </el-dialog>

    <!-- 分组详情 -->
    <el-dialog v-model="detailDlg.open" title="分组详情" width="720px" destroy-on-close>
      <div class="zg-gm__detailinfo">
        <span>分组类型：<b>{{ detailDlg.row?.groupType }}</b></span>
        <span>分组名称：<b>{{ detailDlg.row?.groupName }}</b></span>
        <span>备注信息：<b>{{ detailDlg.row?.remark || '-' }}</b></span>
        <span>关联设备数：<b>{{ detailDlg.members.length }}</b></span>
      </div>
      <el-table :data="detailDlg.members" border size="small">
        <el-table-column type="index" label="No" width="58" />
        <template v-if="detailDlg.row?.groupType === '灯杆分组'">
          <el-table-column prop="code" label="灯杆编号" width="120" />
          <el-table-column prop="name" label="灯杆名称" min-width="160" />
          <el-table-column prop="level" label="所属层级" min-width="180" />
        </template>
        <template v-else>
          <el-table-column prop="product" label="所属产品" width="110" />
          <el-table-column prop="imei" label="IMEI号" width="170" />
          <el-table-column prop="lampName" label="灯具名称" min-width="160" />
          <el-table-column prop="poleName" label="所属灯杆" min-width="130" />
        </template>
        <template #empty><div class="zg-gm__empty">暂无数据</div></template>
      </el-table>
      <template #footer>
        <el-button type="primary" @click="detailDlg.open = false">确定</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
/**
 * 智慧照明 · 分组管理
 * 参考系统「智慧照明 / 分组管理」复刻：新增分组（灯杆穿梭框）/ 编辑分组（灯具穿梭框）/ 详情 / 删除
 */
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { FolderOpened, Plus, Search, RefreshLeft, ArrowRight, ArrowLeft } from '@element-plus/icons-vue'
import { lampRows, poleRows, groupRows, nextGroupId } from '@/shared/stores/lightingAssetStore'

const layerOptions = ['力唯中天股份产业园', '园区地面', '1栋', '4栋', '智慧路灯项目']

// ---------- 列表 ----------
const leftTableRef = ref(null)
const rightTableRef = ref(null)
const filters = reactive({ groupType: '', kw: '' })
const applied = reactive({ groupType: '', kw: '' })
function onQuery () {
  Object.assign(applied, filters)
  page.value = 1
  ElMessage.success(`查询完成，共命中 ${filteredRows.value.length} 条分组`)
}
function onReset () {
  filters.groupType = ''
  filters.kw = ''
  applied.groupType = ''
  applied.kw = ''
  page.value = 1
  ElMessage.success('筛选条件已重置')
}
const filteredRows = computed(() => groupRows.filter((g) => {
  if (applied.groupType && g.groupType !== applied.groupType) return false
  if (applied.kw && !g.groupName.toLowerCase().includes(applied.kw.trim().toLowerCase())) return false
  return true
}))
const page = ref(1)
const pageSize = ref(10)
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})
function memberCount (row) {
  return row.groupType === '灯杆分组' ? row.poles.length : row.lamps.length
}
function membersOf (row) {
  if (row.groupType === '灯杆分组') {
    return row.poles.map((code) => poleRows.find((p) => p.code === code)).filter(Boolean)
  }
  return row.lamps.map((imei) => lampRows.find((l) => l.imei === imei)).filter(Boolean)
}

// ---------- 新增 / 编辑 ----------
const dlg = reactive({
  open: false,
  isEdit: false,
  editId: null,
  groupType: '灯具分组',
  groupName: '',
  layer: '力唯中天股份产业园',
  remark: '',
  leftKw: '',
  leftKwApplied: '',
  direction: '',
  directionApplied: '',
  rightKw: '',
  rightKwApplied: '',
  rightDirection: '',
  rightDirectionApplied: '',
  selectedPoles: [],
  selectedLamps: [],
  leftChecked: [],
  rightChecked: []
})
const usePoleMode = computed(() => dlg.groupType === '灯杆分组')

// 左侧可选池（排除已选）
const leftSource = computed(() => {
  if (usePoleMode.value) {
    const chosen = new Set(dlg.selectedPoles)
    return poleRows.filter((p) => !chosen.has(p.code)).map((p) => ({ ...p, key: p.code })).filter((p) => {
      if (dlg.leftKwApplied && !`${p.code}${p.name}`.toLowerCase().includes(dlg.leftKwApplied.toLowerCase())) return false
      return true
    })
  }
  const chosen = new Set(dlg.selectedLamps)
  return lampRows.filter((l) => !chosen.has(l.imei)).map((l) => ({ ...l, key: l.imei, direction: l.poleName.includes('辅') ? '辅路' : '主路' })).filter((l) => {
    if (dlg.leftKwApplied && !`${l.imei}${l.lampName}`.toLowerCase().includes(dlg.leftKwApplied.toLowerCase())) return false
    if (dlg.directionApplied && l.direction !== dlg.directionApplied) return false
    return true
  })
})

// 右侧已选
const rightRows = computed(() => {
  if (usePoleMode.value) {
    return dlg.selectedPoles.map((code) => poleRows.find((p) => p.code === code)).filter(Boolean).map((p) => ({ ...p, key: p.code })).filter((p) => {
      if (dlg.rightKwApplied && !`${p.code}${p.name}`.toLowerCase().includes(dlg.rightKwApplied.toLowerCase())) return false
      return true
    })
  }
  return dlg.selectedLamps.map((imei) => lampRows.find((l) => l.imei === imei)).filter(Boolean).map((l) => ({ ...l, key: l.imei, direction: l.poleName.includes('辅') ? '辅路' : '主路' })).filter((l) => {
    if (dlg.rightKwApplied && !`${l.imei}${l.lampName}`.toLowerCase().includes(dlg.rightKwApplied.toLowerCase())) return false
    if (dlg.rightDirectionApplied && l.direction !== dlg.rightDirectionApplied) return false
    return true
  })
})

function applyLeftQuery () {
  dlg.leftKwApplied = dlg.leftKw.trim()
  dlg.directionApplied = dlg.direction
}
function resetLeftQuery () {
  dlg.leftKw = ''
  dlg.leftKwApplied = ''
  dlg.direction = ''
  dlg.directionApplied = ''
}
function applyRightQuery () {
  dlg.rightKwApplied = dlg.rightKw.trim()
  dlg.rightDirectionApplied = dlg.rightDirection
}
function resetRightQuery () {
  dlg.rightKw = ''
  dlg.rightKwApplied = ''
  dlg.rightDirection = ''
  dlg.rightDirectionApplied = ''
}

function moveRight () {
  const checked = dlg.leftChecked || []
  if (!checked.length) return ElMessage.warning('请先在左侧勾选设备')
  if (usePoleMode.value) {
    const add = checked.map((c) => c.code).filter((c) => !dlg.selectedPoles.includes(c))
    dlg.selectedPoles = [...dlg.selectedPoles, ...add]
  } else {
    const add = checked.map((c) => c.imei).filter((c) => !dlg.selectedLamps.includes(c))
    dlg.selectedLamps = [...dlg.selectedLamps, ...add]
  }
  dlg.leftChecked = []
  ElMessage.success(`已加入 ${checked.length} 个设备`)
}
function moveLeft () {
  const checked = dlg.rightChecked || []
  if (!checked.length) return ElMessage.warning('请先在右侧勾选设备')
  if (usePoleMode.value) {
    const remove = new Set(checked.map((c) => c.code))
    dlg.selectedPoles = dlg.selectedPoles.filter((c) => !remove.has(c))
  } else {
    const remove = new Set(checked.map((c) => c.imei))
    dlg.selectedLamps = dlg.selectedLamps.filter((c) => !remove.has(c))
  }
  dlg.rightChecked = []
  ElMessage.success(`已移回 ${checked.length} 个设备`)
}

function resetDlg () {
  Object.assign(dlg, {
    groupName: '', layer: '力唯中天股份产业园', remark: '',
    leftKw: '', leftKwApplied: '', direction: '', directionApplied: '',
    rightKw: '', rightKwApplied: '', rightDirection: '', rightDirectionApplied: '',
    leftChecked: [], rightChecked: []
  })
}
function openCreate () {
  resetDlg()
  Object.assign(dlg, { open: true, isEdit: false, editId: null, groupType: '灯具分组', selectedPoles: [], selectedLamps: [] })
}
function openEdit (row) {
  resetDlg()
  Object.assign(dlg, {
    open: true,
    isEdit: true,
    editId: row.id,
    groupType: row.groupType,
    groupName: row.groupName,
    layer: row.layer || '力唯中天股份产业园',
    remark: row.remark === '-' ? '' : row.remark,
    selectedPoles: [...row.poles],
    selectedLamps: [...row.lamps]
  })
}
function onGroupTypeChange () {
  dlg.leftChecked = []
  dlg.rightChecked = []
  if (dlg.groupType === '灯杆分组') {
    dlg.selectedLamps = []
  } else {
    dlg.selectedPoles = []
  }
}
function submitGroup () {
  if (!dlg.groupName.trim()) return ElMessage.warning('请输入分组名称')
  if (!dlg.layer) return ElMessage.warning('请选择所属层级')
  const lamps = usePoleMode.value ? [] : [...dlg.selectedLamps]
  const poles = usePoleMode.value ? [...dlg.selectedPoles] : []
  if (!lamps.length && !poles.length) return ElMessage.warning(`请至少选择一个${usePoleMode.value ? '灯杆' : '灯具'}`)
  if (dlg.isEdit) {
    const target = groupRows.find((g) => g.id === dlg.editId)
    if (target) {
      Object.assign(target, { groupType: dlg.groupType, groupName: dlg.groupName.trim(), layer: dlg.layer, remark: dlg.remark.trim() || '-', lamps, poles })
    }
    ElMessage.success(`编辑分组成功：${dlg.groupName}`)
  } else {
    groupRows.unshift({
      id: nextGroupId(),
      groupType: dlg.groupType,
      groupName: dlg.groupName.trim(),
      layer: dlg.layer,
      remark: dlg.remark.trim() || '-',
      lamps,
      poles
    })
    ElMessage.success(`新增分组成功：${dlg.groupName}`)
  }
  dlg.open = false
}

// ---------- 详情 / 删除 ----------
const detailDlg = reactive({ open: false, row: null, members: [] })
function openDetail (row) {
  Object.assign(detailDlg, { open: true, row, members: membersOf(row) })
}
async function removeRow (row) {
  try {
    await ElMessageBox.confirm(`确认删除分组「${row.groupName}」？删除后不可恢复。`, '删除确认', { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' })
  } catch (e) { return }
  const idx = groupRows.findIndex((g) => g.id === row.id)
  if (idx >= 0) groupRows.splice(idx, 1)
  ElMessage.success('删除成功')
}
</script>

<style scoped lang="scss">
.zg-gm { padding: 20px 22px 28px; min-height: 100%; background: var(--zg-gradient-surface); box-sizing: border-box; }
.zg-gm__head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--zg-line-soft); }
.zg-gm__headline { display: flex; align-items: center; gap: 12px; min-width: 0; }
.zg-gm__sigil { width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0; background: var(--zg-gradient-primary); color: #fff; display: grid; place-items: center; box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.5); }
.zg-gm__copy h1 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-gm__copy p { margin: 3px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-gm__headcta { display: flex; gap: 8px; flex-shrink: 0; }

.zg-gm__card { background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px; box-shadow: var(--zg-shadow-card); padding: 14px 16px 10px; }
.zg-gm__filters { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding-bottom: 12px; border-bottom: 1px dashed var(--zg-line-soft); }
.zg-gm__count { margin-left: auto; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-gm__table { width: 100%; :deep(th.el-table__cell) { background: #f8fafc !important; color: #334155; font-weight: 600; font-size: 12px; } }
.zg-gm__empty { padding: 14px 0; text-align: center; color: var(--zg-ink-tertiary); font-size: 13px; }
.zg-gm__pager { display: flex; justify-content: flex-end; padding: 12px 0 4px; }

.zg-gm__form { margin-bottom: 4px; }
.zg-gm__transfer { display: flex; align-items: stretch; gap: 10px; margin-top: 4px; }
.zg-gm__tpanel { flex: 1; min-width: 0; border: 1px solid var(--zg-line-soft); border-radius: 10px; padding: 10px; background: #f8fafc; }
.zg-gm__tpanel-title { font-size: 12px; font-weight: 700; color: var(--zg-charcoal-ink); margin-bottom: 8px; }
.zg-gm__tfilter { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
.zg-gm__tbtns { display: flex; flex-direction: column; justify-content: center; gap: 10px; flex-shrink: 0; }
.zg-gm__detailinfo { display: flex; flex-wrap: wrap; gap: 22px; padding: 4px 0 14px; font-size: 13px; color: var(--zg-steel-muted); b { color: var(--zg-charcoal-ink); margin-left: 4px; } }
</style>
