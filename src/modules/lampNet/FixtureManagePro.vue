<!--
  力唯中天数智照明 · 智慧照明 · 灯具管理（参考系统「智慧照明 / 灯具管理」复刻）
  左侧层级树 + 五项筛选 + 开灯/关灯/调光/更多操作（自检、状态设置、批量导出）
  表格：所属产品 / IMEI号 / 灯具名称 / 功率 / 电压 / 电流 / 灯具状态 / 亮度 / 网络状态 / 最后在线时间 / 当前策略 / 开关灯记录 / 可用状态 / 操作（详情、更多：修改、历史数据）
  详情弹窗：基本信息 / 上报信息 双页签
-->
<template>
  <section class="zg-fx">
    <header class="zg-fx__head">
      <div class="zg-fx__headline">
        <div class="zg-fx__sigil"><el-icon :size="22"><ReadingLamp /></el-icon></div>
        <div class="zg-fx__copy">
          <h1>灯具管理</h1>
          <p>单灯台账、开关调光控制、策略查看与运行历史（参考系统 智慧照明 / 灯具管理 复刻）</p>
        </div>
      </div>
    </header>

    <div class="zg-fx__body">
      <!-- 左侧层级树 -->
      <aside class="zg-fx__side">
        <div class="zg-fx__sidehead">层级分组</div>
        <el-input v-model="treeKeyword" placeholder="请输入层级名称" size="small" clearable :prefix-icon="Search" style="margin-bottom: 8px" />
        <el-tree
          ref="treeRef"
          :data="treeData"
          show-checkbox
          default-expand-all
          node-key="id"
          :props="{ label: 'label', children: 'children' }"
          :filter-node-method="filterTreeNode"
          class="zg-fx__tree"
          @check="onTreeCheck"
        />
      </aside>

      <!-- 右侧内容 -->
      <div class="zg-fx__main">
        <div class="zg-fx__card">
          <!-- 顶部操作按钮 -->
          <div class="zg-fx__toolbar">
            <div class="zg-fx__toolbar-left">
              <el-button type="primary" plain :icon="Sunny" @click="batchSwitch('开')">开灯</el-button>
              <el-button type="primary" plain :icon="Moon" @click="batchSwitch('关')">关灯</el-button>
              <el-button type="primary" :icon="Sunny" @click="openDimDlg">调光</el-button>
              <el-dropdown trigger="click" @command="onMoreCommand">
                <el-button>更多操作<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="自检">自检</el-dropdown-item>
                    <el-dropdown-item command="状态设置">状态设置</el-dropdown-item>
                    <el-dropdown-item command="批量导出">批量导出</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <span class="zg-fx__selcount" v-if="selectedRows.length">已选 {{ selectedRows.length }} 台</span>
            </div>
            <span class="zg-fx__count">共 {{ filteredRows.length }} 条</span>
          </div>

          <!-- 筛选 -->
          <div class="zg-fx__filters">
            <el-select v-model="filters.product" placeholder="请选择所属产品" clearable style="width: 150px">
              <el-option v-for="p in productOptions" :key="p" :label="p" :value="p" />
            </el-select>
            <el-select v-model="filters.lampStatus" placeholder="请选择灯具状态" clearable style="width: 140px">
              <el-option label="开" value="开" />
              <el-option label="关" value="关" />
            </el-select>
            <el-select v-model="filters.net" placeholder="请选择网络状态" clearable style="width: 140px">
              <el-option label="在线" value="在线" />
              <el-option label="离线" value="离线" />
            </el-select>
            <el-select v-model="filters.usable" placeholder="请选择可用状态" clearable style="width: 140px">
              <el-option label="启用" value="启用" />
              <el-option label="不启用" value="不启用" />
            </el-select>
            <el-input v-model="filters.kw" placeholder="请输入IMEI号或名称" clearable :prefix-icon="Search" style="width: 220px" @keyup.enter="onQuery" />
            <el-button type="primary" :icon="Search" @click="onQuery">查询</el-button>
            <el-button :icon="RefreshLeft" @click="onReset">重置</el-button>
          </div>

          <!-- 表格 -->
          <el-table :data="pagedRows" stripe row-key="id" class="zg-fx__table" @selection-change="onSelectionChange">
            <el-table-column type="selection" width="46" />
            <el-table-column type="index" label="No" width="58" :index="(i) => (page - 1) * pageSize + i + 1" />
            <el-table-column prop="product" label="所属产品" width="100" />
            <el-table-column prop="imei" label="IMEI号" width="154" sortable />
            <el-table-column prop="lampName" label="灯具名称" min-width="150" sortable show-overflow-tooltip />
            <el-table-column prop="power" label="功率(W)" width="86" />
            <el-table-column prop="voltage" label="电压(V)" width="86" />
            <el-table-column prop="current" label="电流(mA)" width="94" />
            <el-table-column prop="lampStatus" label="灯具状态" width="86">
              <template #default="{ row }">
                <el-tag :type="row.lampStatus === '开' ? 'warning' : 'info'" effect="light" size="small">{{ row.lampStatus }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="brightness" label="亮度(%)" width="84" />
            <el-table-column prop="net" label="网络状态" width="88">
              <template #default="{ row }">
                <el-tag :type="row.net === '在线' ? 'success' : 'danger'" effect="light" size="small">{{ row.net }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="lastOnline" label="最后在线时间" width="164" sortable />
            <el-table-column prop="policy" label="当前策略" min-width="190" show-overflow-tooltip>
              <template #default="{ row }">
                <el-button v-if="row.policy && row.policy !== '-'" link type="primary" size="small" @click="openPolicy(row)">{{ row.policy }}</el-button>
                <span v-else class="zg-fx__dash">-</span>
              </template>
            </el-table-column>
            <el-table-column label="开关灯记录" width="100">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="openSwitchLog(row)">查看</el-button>
              </template>
            </el-table-column>
            <el-table-column prop="usable" label="可用状态" width="90" flex="1">
              <template #default="{ row }">
                <el-tag :type="row.usable === '启用' ? 'success' : 'info'" effect="light" size="small">{{ row.usable }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="132" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
                <el-dropdown trigger="click" @command="(cmd) => onRowMore(cmd, row)">
                  <el-button link type="primary" size="small">更多<el-icon class="el-icon--right"><ArrowDown /></el-icon></el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="修改">修改</el-dropdown-item>
                      <el-dropdown-item command="历史数据">历史数据</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
            <template #empty><div class="zg-fx__empty">暂无数据</div></template>
          </el-table>

          <div class="zg-fx__pager">
            <el-pagination
              v-model:current-page="page"
              v-model:page-size="pageSize"
              :page-sizes="[8, 10, 15, 20, 50]"
              :total="filteredRows.length"
              layout="total, sizes, prev, pager, next, jumper"
              background
              small
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 灯具详情（基本信息 / 上报信息） -->
    <el-dialog v-model="detailDlg.open" title="灯具详情" width="760px" destroy-on-close>
      <el-tabs v-model="detailDlg.tab">
        <el-tab-pane label="基本信息" name="base">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="所属产品">{{ detailDlg.row?.product }}</el-descriptions-item>
            <el-descriptions-item label="IMEI号">{{ detailDlg.row?.imei }}</el-descriptions-item>
            <el-descriptions-item label="灯具名称">{{ detailDlg.row?.lampName }}</el-descriptions-item>
            <el-descriptions-item label="所属灯杆">{{ detailDlg.row?.poleName }}</el-descriptions-item>
            <el-descriptions-item label="所属层级" :span="2">{{ detailDlg.row?.levelPath }}</el-descriptions-item>
            <el-descriptions-item label="所属集控">{{ detailDlg.row?.collector }}</el-descriptions-item>
            <el-descriptions-item label="调光类型">{{ detailDlg.row?.modulation }}</el-descriptions-item>
            <el-descriptions-item label="项目经纬度">{{ detailDlg.row?.projectLngLat }}</el-descriptions-item>
            <el-descriptions-item label="灯控经纬度">{{ detailDlg.row?.ctrlLngLat }}</el-descriptions-item>
            <el-descriptions-item label="额定功率(W)">{{ detailDlg.row?.ratedPower }}</el-descriptions-item>
            <el-descriptions-item label="绑定线路">{{ detailDlg.row?.boundLine }}</el-descriptions-item>
          </el-descriptions>
        </el-tab-pane>
        <el-tab-pane label="上报信息" name="report">
          <el-table :data="reportRows" border size="small">
            <el-table-column prop="at" label="上报时间" width="164" />
            <el-table-column prop="voltage" label="电压(V)" width="86" />
            <el-table-column prop="current" label="电流(mA)" width="96" />
            <el-table-column prop="power" label="功率(W)" width="86" />
            <el-table-column prop="brightness" label="亮度(%)" width="86" />
            <el-table-column prop="signal" label="信号强度" width="92" />
            <el-table-column prop="temp" label="温度(℃)" min-width="86" />
          </el-table>
        </el-tab-pane>
      </el-tabs>
      <template #footer>
        <el-button type="primary" @click="detailDlg.open = false">确定</el-button>
      </template>
    </el-dialog>

    <!-- 当前策略 -->
    <el-dialog v-model="policyDlg.open" :title="`当前策略 - ${policyDlg.name}`" width="720px" destroy-on-close>
      <el-table :data="policyDlg.rows" border size="small">
        <el-table-column prop="action" label="执行动作" width="110" />
        <el-table-column prop="condition" label="执行条件" min-width="280" />
        <el-table-column prop="startDate" label="开始日期" width="120" />
        <el-table-column prop="endDate" label="结束日期" width="120" />
        <template #empty><div class="zg-fx__empty">当前未下发策略</div></template>
      </el-table>
      <template #footer>
        <el-button type="primary" @click="policyDlg.open = false">确定</el-button>
      </template>
    </el-dialog>

    <!-- 开关灯记录 -->
    <el-dialog v-model="logDlg.open" :title="`开关灯记录 - ${logDlg.name}`" width="620px" destroy-on-close>
      <el-table :data="logDlg.rows" border size="small">
        <el-table-column prop="at" label="时间" width="170" />
        <el-table-column prop="event" label="动作" width="110" />
        <el-table-column prop="value" label="参数" width="110" />
        <el-table-column prop="result" label="结果" min-width="90">
          <template #default="{ row }">
            <el-tag :type="row.result === '成功' ? 'success' : 'danger'" effect="light" size="small">{{ row.result }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button type="primary" @click="logDlg.open = false">确定</el-button>
      </template>
    </el-dialog>

    <!-- 状态设置 -->
    <el-dialog v-model="stateDlg.open" title="状态设置" width="420px" destroy-on-close>
      <div class="zg-fx__statedlg">
        <div class="zg-fx__statedlg-lbl">目标设备：<b>{{ stateDlg.targetText }}</b></div>
        <div class="zg-fx__statedlg-lbl">可用状态：</div>
        <el-radio-group v-model="stateDlg.value">
          <el-radio label="启用" value="启用">启用</el-radio>
          <el-radio label="不启用" value="不启用">不启用</el-radio>
        </el-radio-group>
      </div>
      <template #footer>
        <el-button @click="stateDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitState">确定</el-button>
      </template>
    </el-dialog>

    <!-- 调光 -->
    <el-dialog v-model="dimDlg.open" title="调光" width="440px" destroy-on-close>
      <div class="zg-fx__dimdlg">
        <div class="zg-fx__dimdlg-row"><span>目标设备：</span><b>{{ dimDlg.targetText }}</b></div>
        <div class="zg-fx__dimdlg-row"><span>亮度设置：</span><el-slider v-model="dimDlg.value" :min="0" :max="100" :step="5" show-input style="flex: 1" /></div>
        <el-alert type="info" :closable="false" show-icon title="调光指令将模拟下发至所选灯具（演示环境不连接真实设备）" />
      </div>
      <template #footer>
        <el-button @click="dimDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitDim">确定</el-button>
      </template>
    </el-dialog>

    <!-- 修改灯具 -->
    <el-dialog v-model="editDlg.open" title="修改灯具" width="600px" destroy-on-close>
      <el-form label-position="left" label-width="96px" class="zg-fx__form">
        <el-row :gutter="18">
          <el-col :span="12">
            <el-form-item label="所属产品" required>
              <el-select v-model="editDlg.model.product" style="width: 100%">
                <el-option v-for="p in productOptions" :key="p" :label="p" :value="p" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="IMEI号"><el-input v-model="editDlg.model.imei" disabled /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="灯具名称" required><el-input v-model="editDlg.model.lampName" placeholder="请输入灯具名称" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属灯杆"><el-input v-model="editDlg.model.poleName" placeholder="请输入所属灯杆" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="额定功率(W)"><el-input-number v-model="editDlg.model.ratedPower" :min="0" :max="2000" controls-position="right" style="width: 100%" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="可用状态">
              <el-select v-model="editDlg.model.usable" style="width: 100%">
                <el-option label="启用" value="启用" />
                <el-option label="不启用" value="不启用" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="editDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 历史数据 -->
    <el-dialog v-model="histDlg.open" :title="`历史数据 - ${histDlg.name}`" width="640px" destroy-on-close>
      <el-table :data="histDlg.rows" border size="small">
        <el-table-column prop="date" label="日期" width="110" />
        <el-table-column prop="voltage" label="电压(V)" width="92" />
        <el-table-column prop="current" label="电流(mA)" width="100" />
        <el-table-column prop="brightness" label="亮度(%)" width="92" />
        <el-table-column prop="hours" label="亮灯时长(h)" width="104" />
        <el-table-column prop="status" label="状态" min-width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === '正常' ? 'success' : 'warning'" effect="light" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button type="primary" @click="histDlg.open = false">确定</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
/**
 * 智慧照明 · 灯具管理
 * 参考系统「智慧照明 / 灯具管理」复刻，数据来自共享灯具台账 lightingAssetStore
 */
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ReadingLamp, Search, RefreshLeft, Sunny, Moon, ArrowDown } from '@element-plus/icons-vue'
import { lampRows } from '@/shared/stores/lightingAssetStore'
import { strategyRows } from '@/shared/stores/lightingStrategyStore'

const productOptions = ['电信CAT1', 'EXC-CAT1', 'PLC灯控']

// ---------- 层级树 ----------
const treeRef = ref(null)
const treeKeyword = ref('')
watch(treeKeyword, (v) => treeRef.value?.filter(v))
function filterTreeNode (value, data) {
  if (!value) return true
  return String(data.label || '').includes(value)
}
const treeData = [
  { id: 'xm', label: '智慧路灯项目' },
  { id: 'aike', label: '力唯中天股份产业园', children: [{ id: '园区地面', label: '园区地面' }, { id: '1栋', label: '1栋' }, { id: '4栋', label: '4栋' }] }
]
const checkedLevels = ref(['xm', 'aike', '园区地面', '1栋', '4栋'])
function onTreeCheck () {
  const nodes = treeRef.value?.getCheckedNodes(true) || []
  checkedLevels.value = nodes.map((n) => n.id)
}

// ---------- 筛选 ----------
const filters = reactive({ product: '', lampStatus: '', net: '', usable: '', kw: '' })
const applied = reactive({ product: '', lampStatus: '', net: '', usable: '', kw: '' })
function onQuery () {
  Object.assign(applied, filters)
  page.value = 1
  ElMessage.success(`查询完成，共命中 ${filteredRows.value.length} 条灯具`)
}
function onReset () {
  Object.assign(filters, { product: '', lampStatus: '', net: '', usable: '', kw: '' })
  Object.assign(applied, { product: '', lampStatus: '', net: '', usable: '', kw: '' })
  page.value = 1
  ElMessage.success('筛选条件已重置')
}

const filteredRows = computed(() => lampRows.filter((r) => {
  if (!checkedLevels.value.length) return false
  const levelHit = checkedLevels.value.some((id) => {
    if (id === 'aike') return r.levelPath.startsWith('力唯中天股份产业园')
    return r.levelPath.includes(id)
  })
  if (!levelHit) return false
  if (applied.product && r.product !== applied.product) return false
  if (applied.lampStatus && r.lampStatus !== applied.lampStatus) return false
  if (applied.net && r.net !== applied.net) return false
  if (applied.usable && r.usable !== applied.usable) return false
  if (applied.kw) {
    const kw = applied.kw.toLowerCase()
    if (!`${r.imei}${r.lampName}${r.poleName}`.toLowerCase().includes(kw)) return false
  }
  return true
}))

const page = ref(1)
const pageSize = ref(8)
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})
watch(filters, () => { page.value = 1 })

// ---------- 选择 ----------
const selectedRows = ref([])
const lastSelected = ref([])
function onSelectionChange (list) {
  selectedRows.value = list
  if (list.length) lastSelected.value = list
}
function targets () {
  if (selectedRows.value.length) return selectedRows.value
  if (lastSelected.value.length) return lastSelected.value.filter((r) => lampRows.some((x) => x.id === r.id))
  return []
}

// ---------- 顶部操作 ----------
async function batchSwitch (val) {
  const list = targets()
  if (!list.length) return ElMessage.warning('请先勾选需要控制的灯具')
  const label = val === '开' ? '开灯' : '关灯'
  try {
    await ElMessageBox.confirm(`确认对已选 ${list.length} 台灯具执行「${label}」？（演示环境为模拟下发）`, '控制指令确认', { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' })
  } catch (e) { return }
  list.forEach((r) => {
    r.lampStatus = val
    if (val === '开' && (r.brightness === '-' || r.brightness === 0)) r.brightness = 80
    r.history.unshift({ at: nowStr(), event: `${label}指令`, value: val === '开' ? `亮度 ${r.brightness === '-' ? 100 : r.brightness}%` : '-', result: '成功' })
  })
  ElMessage.success(`${label}指令已下发：${list.length} 台灯具（模拟回执成功）`)
}

const dimDlg = reactive({ open: false, value: 80 })
function openDimDlg () {
  if (!targets().length) return ElMessage.warning('请先勾选需要调光的灯具')
  dimDlg.value = 80
  dimDlg.open = true
}
function submitDim () {
  const list = targets()
  list.forEach((r) => {
    r.brightness = dimDlg.value
    r.lampStatus = '开'
    r.history.unshift({ at: nowStr(), event: '调光指令', value: `亮度 ${dimDlg.value}%`, result: '成功' })
  })
  dimDlg.open = false
  ElMessage.success(`调光指令已下发：${list.length} 台灯具 亮度 ${dimDlg.value}%（模拟回执成功）`)
}

// 更多操作
async function onMoreCommand (cmd) {
  if (cmd === '自检') {
    const list = targets().length ? targets() : filteredRows.value
    const online = list.filter((r) => r.net === '在线')
    const offline = list.filter((r) => r.net !== '在线')
    ElMessageBox.alert(
      `自检完成：共 ${list.length} 台，反馈正常 ${online.length} 台，离线/无响应 ${offline.length} 台。${offline.length ? '离线设备：' + offline.slice(0, 3).map((r) => r.lampName).join('、') + (offline.length > 3 ? ' 等' : '') : ''}`,
      '自检结果',
      { confirmButtonText: '知道了', type: 'success' }
    )
    return
  }
  if (cmd === '状态设置') {
    const list = targets()
    if (!list.length) return ElMessage.warning('请先勾选需要设置状态的灯具')
    stateDlg.targetText = list.length === 1 ? `${list[0].lampName}（${list[0].imei}）` : `已选 ${list.length} 台灯具`
    stateDlg.value = list[0].usable
    stateDlg.open = true
    return
  }
  if (cmd === '批量导出') {
    const list = selectedRows.value.length ? selectedRows.value : filteredRows.value
    const headers = ['所属产品', 'IMEI号', '灯具名称', '所属灯杆', '功率(W)', '电压(V)', '电流(mA)', '灯具状态', '亮度(%)', '网络状态', '最后在线时间', '当前策略', '可用状态']
    const keys = ['product', 'imei', 'lampName', 'poleName', 'power', 'voltage', 'current', 'lampStatus', 'brightness', 'net', 'lastOnline', 'policy', 'usable']
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const csv = '\ufeff' + headers.map(esc).join(',') + '\n' + list.map((r) => keys.map((k) => esc(r[k])).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `灯具管理_${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    ElMessage.success(`已导出 ${list.length} 条灯具记录`)
  }
}

// ---------- 状态设置弹窗 ----------
const stateDlg = reactive({ open: false, value: '启用', targetText: '' })
function submitState () {
  const list = targets()
  list.forEach((r) => { r.usable = stateDlg.value })
  stateDlg.open = false
  ElMessage.success(`状态设置成功：${list.length} 台灯具可用状态已设为「${stateDlg.value}」（模拟下发）`)
}

// ---------- 行操作 ----------
const detailDlg = reactive({ open: false, tab: 'base', row: null })
const reportRows = computed(() => {
  const r = detailDlg.row
  if (!r) return []
  return [
    { at: r.lastOnline, voltage: r.voltage, current: r.current, power: r.power, brightness: r.brightness, signal: r.net === '在线' ? '-62 dBm' : '-', temp: r.net === '在线' ? 36.4 : '-' },
    { at: shiftTime(r.lastOnline, -3600), voltage: r.voltage, current: r.current, power: r.power, brightness: r.brightness, signal: r.net === '在线' ? '-64 dBm' : '-', temp: r.net === '在线' ? 35.8 : '-' },
    { at: shiftTime(r.lastOnline, -7200), voltage: r.voltage, current: r.current, power: r.power, brightness: r.brightness, signal: r.net === '在线' ? '-63 dBm' : '-', temp: r.net === '在线' ? 35.1 : '-' }
  ]
})
function openDetail (row) {
  detailDlg.row = row
  detailDlg.tab = 'base'
  detailDlg.open = true
}

// 当前策略
const policyDlg = reactive({ open: false, name: '', rows: [] })
function openPolicy (row) {
  const hit = strategyRows.find((s) => s.policyName === row.policy)
  let rows = []
  if (hit && hit.actions.length) {
    rows = hit.actions.map((a) => ({ action: a.action, condition: a.condition, startDate: a.startDate, endDate: a.endDate }))
  } else {
    rows = [
      { action: '关灯', condition: '日出之前，偏移时间值：5分钟', startDate: '2023-12-01', endDate: '2029-01-01' },
      { action: '开灯', condition: '日落之后，偏移时间值：1分钟，调光值：60%', startDate: '2023-12-01', endDate: '2029-01-01' },
      { action: '调光', condition: '执行时间：22:30:04，调光值：45%', startDate: '2023-12-01', endDate: '2029-01-01' }
    ]
  }
  Object.assign(policyDlg, { open: true, name: row.policy, rows })
}

// 开关灯记录
const logDlg = reactive({ open: false, name: '', rows: [] })
function openSwitchLog (row) {
  Object.assign(logDlg, { open: true, name: row.lampName, rows: row.history.slice() })
}

function onRowMore (cmd, row) {
  if (cmd === '修改') return openEdit(row)
  if (cmd === '历史数据') return openHistory(row)
}

// 修改
const editDlg = reactive({ open: false, model: {} })
function openEdit (row) {
  editDlg.model = { ...row }
  editDlg.open = true
}
function submitEdit () {
  const m = editDlg.model
  if (!m.lampName) return ElMessage.warning('请输入灯具名称')
  const target = lampRows.find((r) => r.id === m.id)
  if (target) {
    Object.assign(target, {
      product: m.product,
      lampName: m.lampName,
      poleName: m.poleName,
      ratedPower: m.ratedPower,
      usable: m.usable
    })
  }
  editDlg.open = false
  ElMessage.success(`修改成功：${m.lampName}`)
}

// 历史数据
const histDlg = reactive({ open: false, name: '', rows: [] })
function openHistory (row) {
  const base = new Date('2026-05-28')
  const rows = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base.getTime() - i * 86400000)
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    rows.push({
      date,
      voltage: row.net === '在线' ? (228 + ((i * 7 + row.id) % 5)).toFixed(1) : 0,
      current: row.net === '在线' ? Math.round((row.current || 120) * (0.9 + ((i + row.id) % 3) * 0.06)) : 0,
      brightness: row.net === '在线' ? (i === 0 ? row.brightness : 80) : '-',
      hours: row.net === '在线' ? (11.2 + ((i + row.id) % 4) * 0.4).toFixed(1) : '0',
      status: row.net === '在线' ? '正常' : (i === 0 ? '离线' : '正常')
    })
  }
  Object.assign(histDlg, { open: true, name: row.lampName, rows })
}

function nowStr () {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}
function shiftTime (s, deltaSec) {
  const t = new Date(String(s).replace(/-/g, '/'))
  if (Number.isNaN(t.getTime())) return s
  t.setSeconds(t.getSeconds() + deltaSec)
  const p = (n) => String(n).padStart(2, '0')
  return `${t.getFullYear()}-${p(t.getMonth() + 1)}-${p(t.getDate())} ${p(t.getHours())}:${p(t.getMinutes())}:${p(t.getSeconds())}`
}
</script>

<style scoped lang="scss">
.zg-fx { padding: 20px 22px 28px; min-height: 100%; background: var(--zg-gradient-surface); box-sizing: border-box; }
.zg-fx__head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--zg-line-soft); }
.zg-fx__headline { display: flex; align-items: center; gap: 12px; min-width: 0; }
.zg-fx__sigil { width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0; background: var(--zg-gradient-primary); color: #fff; display: grid; place-items: center; box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.5); }
.zg-fx__copy h1 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-fx__copy p { margin: 3px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }

.zg-fx__body { display: flex; gap: 12px; align-items: flex-start; }
.zg-fx__side { width: 220px; flex-shrink: 0; background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px; box-shadow: var(--zg-shadow-card); padding: 12px; }
.zg-fx__sidehead { font-size: 13px; font-weight: 700; color: var(--zg-charcoal-ink); margin-bottom: 10px; }
.zg-fx__tree { font-size: 13px; :deep(.el-tree-node__content) { height: 30px; } }
.zg-fx__main { flex: 1; min-width: 0; }
.zg-fx__card { background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px; box-shadow: var(--zg-shadow-card); padding: 14px 16px 10px; }

.zg-fx__toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.zg-fx__toolbar-left { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.zg-fx__selcount { font-size: 12px; color: var(--zg-primary-deep); background: var(--zg-primary-soft); padding: 2px 8px; border-radius: 999px; }
.zg-fx__count { font-size: 12px; color: var(--zg-ink-tertiary); flex-shrink: 0; }
.zg-fx__filters { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 0 0 12px; border-bottom: 1px dashed var(--zg-line-soft); }
.zg-fx__table { width: 100%; :deep(th.el-table__cell) { background: #f8fafc !important; color: #334155; font-weight: 600; font-size: 12px; } }
.zg-fx__dash { color: var(--zg-ink-placeholder); }
.zg-fx__empty { padding: 18px 0; text-align: center; color: var(--zg-ink-tertiary); font-size: 13px; }
.zg-fx__pager { display: flex; justify-content: flex-end; padding: 12px 0 4px; }

.zg-fx__statedlg { padding: 6px 2px; display: flex; flex-direction: column; gap: 12px; }
.zg-fx__statedlg-lbl { font-size: 13px; color: var(--zg-steel-muted); b { color: var(--zg-charcoal-ink); } }
.zg-fx__dimdlg { display: flex; flex-direction: column; gap: 14px; }
.zg-fx__dimdlg-row { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--zg-steel-muted); b { color: var(--zg-charcoal-ink); } }
</style>
