<!--
  力唯中天数智照明 · 智慧照明 · 照明策略（参考系统复刻）
  左侧层级树 + 筛选（IMEI号或名称 / 灯具状态 / 网络状态）
  工具栏：开灯 / 关灯 / 亮度滑杆 / 持续时间（分钟）
  页头：定时控制（策略列表：查询 + 单选策略 + 详情 + 取消/下发）、清除策略
  行操作：当前策略（执行动作 / 执行条件 / 开始日期 / 结束日期）
-->
<template>
  <section class="zg-ls">
    <header class="zg-ls__head">
      <div class="zg-ls__headline">
        <div class="zg-ls__sigil"><el-icon :size="22"><Sunny /></el-icon></div>
        <div class="zg-ls__copy">
          <h1>照明策略</h1>
          <p>按层级分组对灯具下发开关灯、亮度、持续时间与定时策略（参考系统 智慧照明 / 照明策略 复刻）</p>
        </div>
      </div>
      <div class="zg-ls__headcta">
        <el-button type="primary" :icon="Timer" @click="openTimedControl">定时控制</el-button>
        <el-button :icon="Delete" @click="clearPolicy">清除策略</el-button>
      </div>
    </header>

    <div class="zg-ls__layout">
      <!-- 左侧层级 -->
      <aside class="zg-ls__treecard">
        <div class="zg-ls__treetitle">层级分组</div>
        <el-select v-model="groupMode" size="small" style="width: 100%; margin-bottom: 10px">
          <el-option label="层级分组" value="层级分组" />
          <el-option label="区域分组" value="区域分组" />
        </el-select>
        <el-tree
          ref="treeRef"
          :data="treeData"
          show-checkbox
          node-key="id"
          :props="{ label: 'label', children: 'children' }"
          default-expand-all
          :default-checked-keys="[]"
          class="zg-ls__tree"
          @check="onTreeCheck"
        />
        <div class="zg-ls__treehint">勾选层级可筛选对应区域的灯具</div>
      </aside>

      <!-- 右侧主区域 -->
      <div class="zg-ls__card">
        <div class="zg-ls__filters">
          <el-input v-model="filters.kw" placeholder="请输入IMEI号或名称" clearable :prefix-icon="Search" style="width: 220px" @keyup.enter="onQuery" />
          <el-select v-model="filters.lampStatus" placeholder="请选择灯具状态" clearable style="width: 160px">
            <el-option label="开" value="开" />
            <el-option label="关" value="关" />
          </el-select>
          <el-select v-model="filters.net" placeholder="请选择网络状态" clearable style="width: 160px">
            <el-option label="在线" value="在线" />
            <el-option label="离线" value="离线" />
          </el-select>
          <el-button type="primary" :icon="Search" @click="onQuery">查询</el-button>
          <el-button :icon="RefreshLeft" @click="onReset">重置</el-button>
        </div>

        <div class="zg-ls__toolbar">
          <div class="zg-ls__tools">
            <el-button type="primary" :icon="Sunny" @click="sendControl('开')">开灯</el-button>
            <el-button :icon="Moon" @click="sendControl('关')">关灯</el-button>
            <div class="zg-ls__brightness">
              <span>亮度：</span>
              <el-slider v-model="brightness" :min="0" :max="100" :step="5" style="width: 150px" />
              <b>{{ brightness }}%</b>
            </div>
            <div class="zg-ls__duration">
              <span>持续时间</span>
              <el-input-number v-model="duration" :min="0" :max="1440" :step="5" controls-position="right" style="width: 92px" />
              <span>分钟</span>
              <el-tooltip content="持续时间指本次控制指令生效时长，0 表示持续生效直至下一条策略" placement="top">
                <el-icon class="zg-ls__tip"><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>
          </div>
          <span class="zg-ls__count">共 {{ filteredRows.length }} 条</span>
        </div>

        <el-table :data="pagedRows" stripe row-key="imei" class="zg-ls__table" @selection-change="onSelectionChange">
          <el-table-column type="selection" width="46" />
          <el-table-column type="index" label="No" width="58" :index="(i) => (page - 1) * pageSize + i + 1" />
          <el-table-column prop="imei" label="IMEI号" width="150" />
          <el-table-column prop="lampName" label="灯具名称" min-width="150" sortable show-overflow-tooltip />
          <el-table-column prop="poleName" label="灯杆名称" min-width="130" show-overflow-tooltip />
          <el-table-column prop="lampStatus" label="灯具状态" width="90">
            <template #default="{ row }">
              <el-tag :type="row.lampStatus === '开' ? 'success' : 'info'" effect="light" size="small">{{ row.lampStatus }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="brightness" label="亮度(%)" width="88" />
          <el-table-column prop="net" label="网络状态" width="90" flex="1">
            <template #default="{ row }">
              <el-tag :type="row.net === '在线' ? 'success' : 'danger'" effect="light" size="small">{{ row.net }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="110" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openCurrentPolicy(row)">当前策略</el-button>
            </template>
          </el-table-column>
          <template #empty><div class="zg-ls__empty">暂无数据</div></template>
        </el-table>

        <div class="zg-ls__pager">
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
    </div>

    <!-- ============ 当前策略 弹窗 ============ -->
    <el-dialog v-model="policyDlg.open" title="当前策略" width="720px" destroy-on-close>
      <div class="zg-ls__poldlg-head">
        <span>灯具：<b>{{ policyDlg.lampName }}</b></span>
        <span>IMEI号：{{ policyDlg.imei }}</span>
        <span v-if="policyDlg.policyName">策略：<el-tag type="primary" effect="light" size="small">{{ policyDlg.policyName }}</el-tag></span>
      </div>
      <el-table :data="policyDlg.actions" border size="small" class="zg-ls__poldlg-table">
        <el-table-column prop="action" label="执行动作" width="100" />
        <el-table-column prop="condition" label="执行条件" min-width="260" />
        <el-table-column prop="startDate" label="开始日期" width="120" />
        <el-table-column prop="endDate" label="结束日期" width="120" />
        <template #empty><div class="zg-ls__empty">暂无策略，请通过「定时控制」为该灯具下发策略</div></template>
      </el-table>
      <template #footer>
        <el-button type="primary" @click="policyDlg.open = false">确定</el-button>
      </template>
    </el-dialog>

    <!-- ============ 定时控制（策略列表） 弹窗 ============ -->
    <el-dialog v-model="timedDlg.open" title="策略列表" width="760px" destroy-on-close :close-on-click-modal="false">
      <div class="zg-ls__timed-search">
        <el-input v-model="timedDlg.keyword" placeholder="请输入策略名称" clearable :prefix-icon="Search" style="width: 240px" @keyup.enter="onTimedQuery" />
        <el-button type="primary" :icon="Search" @click="onTimedQuery">查询</el-button>
        <el-button :icon="RefreshLeft" @click="onTimedReset">重置</el-button>
      </div>
      <el-table
        :data="timedPagedRows"
        border
        size="small"
        highlight-current-row
        class="zg-ls__timed-table"
        @row-click="(row) => (timedDlg.selectedId = row.id)"
      >
        <el-table-column width="52" align="center">
          <template #default="{ row }">
            <el-radio v-model="timedDlg.selectedId" :value="row.id" @click.stop>&nbsp;</el-radio>
          </template>
        </el-table-column>
        <el-table-column type="index" label="No" width="58" :index="(i) => (timedDlg.page - 1) * timedDlg.pageSize + i + 1" />
        <el-table-column prop="policyName" label="策略名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="startDate" label="开始日期" width="120" />
        <el-table-column prop="endDate" label="结束日期" width="120" />
        <el-table-column label="操作" width="90">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click.stop="viewTimedStrategy(row)">详情</el-button>
          </template>
        </el-table-column>
        <template #empty><div class="zg-ls__empty">暂无数据</div></template>
      </el-table>
      <div class="zg-ls__pager">
        <el-pagination
          v-model:current-page="timedDlg.page"
          v-model:page-size="timedDlg.pageSize"
          :page-sizes="[5, 8, 15]"
          :total="timedFilteredRows.length"
          layout="total, sizes, prev, pager, next"
          background
          small
        />
      </div>
      <template #footer>
        <el-button @click="timedDlg.open = false">取消</el-button>
        <el-button type="primary" @click="dispatchTimedPolicy">下发</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Sunny, Moon, Timer, Delete, Search, RefreshLeft, QuestionFilled } from '@element-plus/icons-vue'
import { strategyRows } from '@/shared/stores/lightingStrategyStore'
import { appendPolicyDispatch } from '@/shared/stores/lightingAssetStore'

// ============ 层级树 ============
const groupMode = ref('层级分组')
const treeRef = ref(null)
const treeData = [
  {
    id: 'root',
    label: '智慧路灯项目',
    children: [
      { id: '园区地面', label: '园区地面' },
      { id: '1栋', label: '1栋' },
      { id: '4栋', label: '4栋' }
    ]
  }
]

// ============ 灯具数据（参考系统示例数据） ============
const defaultActions = [
  { action: '关灯', condition: '日出之前，偏移时间值：5分钟', startDate: '2023-12-01', endDate: '2029-01-01' },
  { action: '开灯', condition: '日落之后，偏移时间值：1分钟，调光值：60%', startDate: '2023-12-01', endDate: '2029-01-01' },
  { action: '调光', condition: '执行时间：22:30:04，调光值：45%', startDate: '2023-12-01', endDate: '2029-01-01' }
]

const rows = reactive([
  { imei: '862715067560391', lampName: '光亚展灯具', poleName: '光亚展灯杆', area: '园区地面', lampStatus: '关', brightness: '-', net: '在线', policyName: '光明园区照明管理（勿删）', policyActions: JSON.parse(JSON.stringify(defaultActions)) },
  { imei: '863123069184162', lampName: '1号楼-极简07', poleName: '1号楼-极简07', area: '1栋', lampStatus: '关', brightness: '-', net: '在线', policyName: '光明园区照明管理（勿删）', policyActions: JSON.parse(JSON.stringify(defaultActions)) },
  { imei: '863123069133946', lampName: '宿舍楼02', poleName: '宿舍楼02', area: '园区地面', lampStatus: '关', brightness: '-', net: '离线', policyName: '宿舍楼照明管理（勿删）', policyActions: JSON.parse(JSON.stringify(defaultActions)) },
  { imei: '863123069031165', lampName: '3号楼-极简13', poleName: '3号楼-极简13', area: '1栋', lampStatus: '关', brightness: '-', net: '离线', policyName: '光明园区照明管理（勿删）', policyActions: JSON.parse(JSON.stringify(defaultActions)) },
  { imei: '863123069267413', lampName: '食堂-极简18辅路', poleName: '食堂-极简18', area: '园区地面', lampStatus: '关', brightness: '-', net: '离线', policyName: '光明园区照明管理（勿删）', policyActions: JSON.parse(JSON.stringify(defaultActions)) },
  { imei: '863123069265714', lampName: '食堂-极简18', poleName: '食堂-极简18', area: '园区地面', lampStatus: '关', brightness: '-', net: '离线', policyName: '光明园区照明管理（勿删）', policyActions: JSON.parse(JSON.stringify(defaultActions)) },
  { imei: '863123069277032', lampName: '3号楼-极简14', poleName: '3号楼-极简14', area: '1栋', lampStatus: '关', brightness: '-', net: '离线', policyName: '光明园区照明管理（勿删）', policyActions: JSON.parse(JSON.stringify(defaultActions)) },
  { imei: '864900066792850', lampName: '长沙路灯测试', poleName: '长沙路灯测试', area: '园区地面', lampStatus: '关', brightness: '-', net: '离线', policyName: '052701', policyActions: [{ action: '调光', condition: '执行时间:19:00:00，调光值:100 %', startDate: '2026-05-27', endDate: '2026-05-27' }] },
  { imei: '123461234612346', lampName: '052703', poleName: '长沙路灯测试', area: '园区地面', lampStatus: '关', brightness: '-', net: '离线', policyName: '', policyActions: [] },
  { imei: '123451234512345', lampName: '052701', poleName: '长沙路灯测试', area: '园区地面', lampStatus: '关', brightness: '-', net: '离线', policyName: '', policyActions: [] },
  { imei: '132451234512345', lampName: '052601灯具', poleName: '长沙路灯测试', area: '4栋', lampStatus: '关', brightness: '-', net: '离线', policyName: '', policyActions: [] },
  { imei: '864609089817863', lampName: '测试002', poleName: '测试001', area: '4栋', lampStatus: '关', brightness: '-', net: '离线', policyName: '春季下半夜', policyActions: [{ action: '调光', condition: '执行时间:00:00:00，调光值:60 %', startDate: '2026-05-22', endDate: '2026-08-22' }] },
  { imei: '864609089817863', lampName: '测试001', poleName: '测试001', area: '4栋', lampStatus: '关', brightness: '-', net: '离线', policyName: '春季下半夜', policyActions: [{ action: '调光', condition: '执行时间:00:00:00，调光值:60 %', startDate: '2026-05-22', endDate: '2026-08-22' }] }
])

// ============ 筛选 ============
const filters = reactive({ kw: '', lampStatus: '', net: '' })
const applied = reactive({ kw: '', lampStatus: '', net: '', areas: [] })
const page = ref(1)
const pageSize = ref(10)
const selectedRows = ref([])
const lastSelected = ref([])
function onSelectionChange(list) {
  selectedRows.value = list
  if (list.length) lastSelected.value = list
}
// 行数据被控制指令更新后表格会清空勾选，批量操作沿用最近一次勾选的目标灯具
function targetRows() {
  const pool = selectedRows.value.length ? selectedRows.value : lastSelected.value
  return pool.filter((r) => rows.includes(r))
}

function onTreeCheck() {
  const keys = treeRef.value ? treeRef.value.getCheckedKeys() : []
  applied.areas = keys.filter((k) => k !== 'root')
  page.value = 1
}
const filteredRows = computed(() => {
  const kw = applied.kw.trim().toLowerCase()
  return rows.filter((r) => {
    if (applied.lampStatus && r.lampStatus !== applied.lampStatus) return false
    if (applied.net && r.net !== applied.net) return false
    if (applied.areas.length && !applied.areas.includes(r.area)) return false
    if (kw && !(`${r.imei} ${r.lampName} ${r.poleName}`.toLowerCase().includes(kw))) return false
    return true
  })
})
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})

function onQuery() {
  Object.assign(applied, { kw: filters.kw, lampStatus: filters.lampStatus, net: filters.net })
  page.value = 1
  ElMessage.success(`查询完成，共命中 ${filteredRows.value.length} 台灯具`)
}
function onReset() {
  Object.assign(filters, { kw: '', lampStatus: '', net: '' })
  Object.assign(applied, { kw: '', lampStatus: '', net: '', areas: [] })
  treeRef.value && treeRef.value.setCheckedKeys([])
  page.value = 1
  ElMessage.success('筛选条件已重置')
}

// ============ 开灯 / 关灯 / 亮度 / 持续时间 ============
const brightness = ref(100)
const duration = ref(0)

function sendControl(type) {
  const targets = targetRows()
  if (!targets.length) return ElMessage.warning('请先勾选需要控制的灯具')
  const n = targets.length
  targets.forEach((r) => {
    r.lampStatus = type
    r.brightness = type === '开' ? brightness.value : '-'
  })
  if (type === '开') {
    ElMessage.success(`指令已下发：开灯 ×${n} 台（亮度 ${brightness.value}%${duration.value ? `，持续时间 ${duration.value} 分钟` : ''}，模拟回执成功）`)
  } else {
    ElMessage.success(`指令已下发：关灯 ×${n} 台${duration.value ? `（持续时间 ${duration.value} 分钟）` : ''}（模拟回执成功）`)
  }
}

// ============ 当前策略 ============
const policyDlg = reactive({ open: false, lampName: '', imei: '', policyName: '', actions: [] })
function openCurrentPolicy(row) {
  Object.assign(policyDlg, {
    open: true,
    lampName: row.lampName,
    imei: row.imei,
    policyName: row.policyName,
    actions: JSON.parse(JSON.stringify(row.policyActions || []))
  })
}

// ============ 定时控制（策略列表） ============
const timedDlg = reactive({ open: false, keyword: '', appliedKeyword: '', selectedId: null, page: 1, pageSize: 8 })
const timedFilteredRows = computed(() => {
  const kw = timedDlg.appliedKeyword.trim().toLowerCase()
  if (!kw) return strategyRows
  return strategyRows.filter((r) => r.policyName.toLowerCase().includes(kw))
})
const timedPagedRows = computed(() => {
  const start = (timedDlg.page - 1) * timedDlg.pageSize
  return timedFilteredRows.value.slice(start, start + timedDlg.pageSize)
})
function openTimedControl() {
  Object.assign(timedDlg, { open: true, keyword: '', appliedKeyword: '', selectedId: null, page: 1, pageSize: 8 })
}
function onTimedQuery() {
  timedDlg.appliedKeyword = timedDlg.keyword
  timedDlg.page = 1
  ElMessage.success(`查询完成，共命中 ${timedFilteredRows.value.length} 条策略`)
}
function onTimedReset() {
  timedDlg.keyword = ''
  timedDlg.appliedKeyword = ''
  timedDlg.page = 1
}
function viewTimedStrategy(row) {
  if (row.isLight && row.lightInfo) {
    const li = row.lightInfo
    ElMessageBox.alert(
      `策略名称：${row.policyName}\n策略类型：${row.policyType}\n执行日期：${row.startDate} 至 ${row.endDate}\n光感设备：${li.sensorDevices.join('、')}\n灯具设备：${li.device}\n开灯条件：${li.onCount} 个光亮度值小于 ${li.onLux} lx，亮度 ${li.onBrightness}%，有效时间 ${(li.onTime || []).join(' - ')}\n关灯条件：${li.offCount} 个光亮度值大于 ${li.offLux} lx，有效时间 ${(li.offTime || []).join(' - ')}`,
      `策略详情 - ${row.policyName}`,
      { confirmButtonText: '知道了' }
    )
    return
  }
  const lines = (row.actions || []).map((a, i) => `${i + 1}. ${a.action}｜${a.condition}｜${a.startDate} 至 ${a.endDate}`).join('\n')
  ElMessageBox.alert(
    `策略名称：${row.policyName}\n策略类型：${row.policyType}\n开始日期：${row.startDate}\n结束日期：${row.endDate}\n关联设备数：${row.deviceCount}\n\n动作列表：\n${lines || '暂无数据'}`,
    `策略详情 - ${row.policyName}`,
    { confirmButtonText: '知道了' }
  )
}
function dispatchTimedPolicy() {
  const targets = targetRows()
  if (!targets.length) return ElMessage.warning('请先在照明策略列表中勾选需要下发策略的灯具')
  if (!timedDlg.selectedId) return ElMessage.warning('请选择需要下发的策略')
  const policy = strategyRows.find((r) => r.id === timedDlg.selectedId)
  if (!policy) return ElMessage.warning('策略不存在，请重新选择')
  targets.forEach((r) => {
    r.policyName = policy.policyName
    r.policyActions = policy.isLight && policy.lightInfo
      ? [
          { action: '开灯', condition: `光感：${policy.lightInfo.onCount} 个光亮度值小于 ${policy.lightInfo.onLux} lx，亮度 ${policy.lightInfo.onBrightness}%`, startDate: policy.startDate, endDate: policy.endDate },
          { action: '关灯', condition: `光感：${policy.lightInfo.offCount} 个光亮度值大于 ${policy.lightInfo.offLux} lx`, startDate: policy.startDate, endDate: policy.endDate }
        ]
      : JSON.parse(JSON.stringify(policy.actions || []))
    // 根据策略动作同步灯具状态与亮度（模拟回执）
    const openAct = (r.policyActions || []).find((a) => a.action === '开灯' || a.action === '调光')
    if (openAct) {
      r.lampStatus = '开'
      const m = String(openAct.condition || '').match(/调光值[:：]\s*(\d+)/)
      r.brightness = m ? Number(m[1]) : brightness.value
    }
  })
  appendPolicyDispatch(policy.policyName, targets)
  timedDlg.open = false
  ElMessage.success(`策略已下发：${policy.policyName} → ${targets.length} 台灯具（模拟回执成功）`)
}

// ============ 清除策略 ============
async function clearPolicy() {
  const targets = targetRows()
  if (!targets.length) return ElMessage.warning('请先勾选需要清除策略的灯具')
  try {
    await ElMessageBox.confirm(`确认清除已选中的 ${targets.length} 台灯具当前策略？`, '清除策略确认', { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' })
  } catch (e) { return }
  const n = targets.length
  targets.forEach((r) => { r.policyName = ''; r.policyActions = [] })
  ElMessage.success(`已清除 ${n} 台灯具策略（模拟回执成功）`)
}
</script>

<style scoped lang="scss">
.zg-ls {
  padding: 20px 22px 28px;
  min-height: 100%;
  background: var(--zg-gradient-surface);
}
.zg-ls__head {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--zg-line-soft);
}
.zg-ls__headline { display: flex; align-items: center; gap: 12px; min-width: 0; }
.zg-ls__sigil {
  width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0;
  background: var(--zg-gradient-primary); color: #fff; display: grid; place-items: center;
  box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.5);
}
.zg-ls__copy h1 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-ls__copy p { margin: 3px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-ls__headcta { display: flex; gap: 8px; flex-shrink: 0; }

.zg-ls__layout { display: grid; grid-template-columns: 216px 1fr; gap: 14px; align-items: start; }
.zg-ls__treecard {
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px;
  box-shadow: var(--zg-shadow-card); padding: 14px 12px;
}
.zg-ls__treetitle { font-size: 13px; font-weight: 700; color: var(--zg-charcoal-ink); margin-bottom: 10px; }
.zg-ls__tree {
  background: transparent;
  :deep(.el-tree-node__content) { height: 32px; border-radius: 6px; font-size: 13px; }
  :deep(.el-tree-node__content:hover) { background: var(--zg-primary-soft); }
}
.zg-ls__treehint { margin-top: 8px; font-size: 11px; color: var(--zg-ink-tertiary); line-height: 1.6; }

.zg-ls__card {
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px;
  box-shadow: var(--zg-shadow-card); padding: 14px 16px 10px; min-width: 0;
}
.zg-ls__filters { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; padding-bottom: 12px; border-bottom: 1px dashed var(--zg-line-soft); }
.zg-ls__toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 0 10px; flex-wrap: wrap; }
.zg-ls__tools { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.zg-ls__brightness, .zg-ls__duration { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--zg-steel-muted); }
.zg-ls__brightness b { color: var(--zg-primary-deep); min-width: 38px; }
.zg-ls__tip { color: var(--zg-ink-tertiary); cursor: help; }
.zg-ls__count { font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-ls__table {
  width: 100%;
  :deep(th.el-table__cell) { background: #f8fafc !important; color: #334155; font-weight: 600; font-size: 12px; }
}
.zg-ls__empty { padding: 16px 0; text-align: center; color: var(--zg-ink-tertiary); font-size: 13px; }
.zg-ls__pager { display: flex; justify-content: flex-end; padding: 12px 0 4px; }

.zg-ls__poldlg-head {
  display: flex; align-items: center; flex-wrap: wrap; gap: 16px;
  font-size: 12.5px; color: var(--zg-steel-muted); margin-bottom: 10px;
  b { color: var(--zg-charcoal-ink); }
}
.zg-ls__poldlg-table { :deep(th.el-table__cell) { background: #f1f5f9 !important; font-size: 12px; } }
.zg-ls__timed-search { display: flex; gap: 10px; align-items: center; margin-bottom: 12px; }
.zg-ls__timed-table {
  :deep(th.el-table__cell) { background: #f1f5f9 !important; font-size: 12px; }
  :deep(.el-table__row) { cursor: pointer; }
}

@media (max-width: 1180px) {
  .zg-ls__layout { grid-template-columns: 1fr; }
}
</style>
