<!--
  力唯中天数智照明 · 通用配置驱动业务页面
  支持：统计卡片 / 图表 / 子页签 / 筛选 / 工具栏 / 表格 / 行操作 / 新增编辑详情弹窗 / 导入导出 / 模拟指令执行
  所有配置来自 route meta 传入的 spec（见 src/shared/config/menu/*.js）
-->
<template>
  <section ref="rootEl" class="zg-gen">
    <header class="zg-gen__head">
      <div class="zg-gen__headline">
        <div class="zg-gen__sigil">
          <el-icon :size="22"><component :is="headIcon" /></el-icon>
        </div>
        <div class="zg-gen__copy">
          <h1>{{ spec.title }}</h1>
          <p>{{ spec.desc || '长沙市功能照明控制系统 · 演示环境（数据为前端模拟）' }}</p>
        </div>
      </div>
      <div v-if="view.headerActions && view.headerActions.length" class="zg-gen__headcta">
        <el-button
          v-for="hb in view.headerActions"
          :key="hb"
          :type="hb === '刷新' ? 'default' : 'primary'"
          :icon="hb === '刷新' ? Refresh : hb.includes('导出') ? Download : Promotion"
          @click="onAction(hb)"
        >{{ hb }}</el-button>
      </div>
    </header>

    <el-tabs v-if="views.length > 1" v-model="activeTab" class="zg-gen__tabs">
      <el-tab-pane v-for="(v, vi) in views" :key="vi" :label="v.name" :name="String(vi)" />
    </el-tabs>

    <!-- 统计卡片 -->
    <div v-if="view.stats && view.stats.length" class="zg-gen__stats" :style="{ gridTemplateColumns: `repeat(${Math.min(6, view.stats.length)}, 1fr)` }">
      <div v-for="(s, si) in view.stats" :key="si" class="zg-gen__stat" :class="`tone--${s.tone || 'primary'}`">
        <div class="zg-gen__stat-top">
          <span class="zg-gen__stat-lbl">{{ s.label }}</span>
          <span class="zg-gen__stat-dot"></span>
        </div>
        <div class="zg-gen__stat-val">{{ s.value }}<em v-if="s.unit">{{ s.unit }}</em></div>
        <div v-if="s.sub" class="zg-gen__stat-sub">{{ s.sub }}</div>
      </div>
    </div>

    <!-- 图表区 -->
    <div v-if="view.charts && view.charts.length" class="zg-gen__charts" :style="{ gridTemplateColumns: `repeat(${Math.min(2, view.charts.length)}, 1fr)` }">
      <div v-for="(ch, ci) in view.charts" :key="ci" class="zg-gen__chartcard">
        <div class="zg-gen__charthead">
          <h3>{{ ch.title }}</h3>
          <span v-if="ch.unit" class="zg-gen__unit">{{ ch.unit }}</span>
        </div>
        <v-chart class="zg-gen__echart" :option="chartOption(ch)" autoresize />
      </div>
    </div>

    <!-- 表格卡片 -->
    <div v-if="columns.length" class="zg-gen__card">
      <!-- 筛选区 -->
      <div v-if="filters.length" class="zg-gen__filters">
        <template v-for="f in filters" :key="f.prop">
          <el-input
            v-if="!f.type || f.type === 'input'"
            v-model="filterModel[f.prop]"
            :placeholder="f.placeholder || `请输入${f.label}`"
            clearable
            :prefix-icon="Search"
            style="width: 220px"
          />
          <el-select
            v-else-if="f.type === 'select'"
            v-model="filterModel[f.prop]"
            :placeholder="f.placeholder || `请选择${f.label}`"
            clearable
            style="width: 170px"
          >
            <el-option v-for="o in normOptions(f.options)" :key="o.value" :label="o.label" :value="o.value" />
          </el-select>
          <el-date-picker
            v-else-if="f.type === 'date'"
            v-model="filterModel[f.prop]"
            type="date"
            value-format="YYYY-MM-DD"
            :placeholder="f.placeholder || `请选择${f.label}`"
            style="width: 160px"
          />
          <el-date-picker
            v-else-if="f.type === 'daterange'"
            v-model="filterModel[f.prop]"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 250px"
          />
          <el-input
            v-else
            v-model="filterModel[f.prop]"
            :placeholder="f.placeholder || `请输入${f.label}`"
            clearable
            style="width: 200px"
          />
        </template>
        <el-button type="primary" :icon="Search" @click="onQuery">查询</el-button>
        <el-button :icon="RefreshLeft" @click="onReset">重置</el-button>
      </div>

      <!-- 工具栏 -->
      <div v-if="toolbar.length" class="zg-gen__toolbar">
        <div class="zg-gen__toolbar-left">
          <el-button
            v-for="t in toolbar"
            :key="t.label"
            :type="toolType(t.label)"
            :plain="toolType(t.label) === 'danger'"
            :icon="toolIcon(t.label)"
            @click="onAction(t.label)"
          >{{ t.label }}{{ t.label.includes('删除') && selectedRows.length ? `（${selectedRows.length}）` : '' }}</el-button>
        </div>
        <div class="zg-gen__toolbar-right">
          <span class="zg-gen__count">共 {{ filteredRows.length }} 条</span>
        </div>
      </div>

      <!-- 表格 -->
      <el-table
        :data="pagedRows"
        stripe
        class="zg-gen__table"
        row-key="id"
        @selection-change="onSelectionChange"
      >
        <el-table-column v-if="showSelection" type="selection" width="46" />
        <el-table-column type="index" label="No" width="58" :index="(i) => (page - 1) * pageSize + i + 1" />
        <el-table-column
          v-for="(c, i) in columns"
          :key="c.prop"
          :prop="c.prop"
          :label="c.label"
          :width="c.width"
          :min-width="c.width ? undefined : (c.minWidth || 108)"
          :flex="i === columns.length - 1 ? 1 : undefined"
          show-overflow-tooltip
        >
          <template #default="{ row }">
            <el-switch
              v-if="c.render === 'switch'"
              v-model="row[c.prop]"
              size="small"
              @change="(val) => onInlineSwitch(row, c, val)"
            />
            <template v-else-if="isTagColumn(c)">
              <span v-if="row[c.prop] === '' || row[c.prop] === null || row[c.prop] === undefined || row[c.prop] === '-'" class="zg-gen__dash">-</span>
              <el-tag
                v-else
                :type="tagType(row[c.prop])"
                effect="light"
                size="small"
                disable-transitions
              >{{ fmt(c, row[c.prop]) }}</el-tag>
            </template>
            <span v-else :class="{ 'zg-gen__link': c.link }" @click="c.link && openDetail(row)">{{ fmt(c, row[c.prop]) }}</span>
          </template>
        </el-table-column>
        <el-table-column v-if="actions.length" label="操作" :width="actionColWidth" fixed="right">
          <template #default="{ row }">
            <div class="zg-gen__rowacts">
              <template v-for="a in actions" :key="a.label">
                <el-dropdown v-if="a.children && a.children.length" trigger="click" @command="(cmd) => onAction(cmd, row)">
                  <el-button link type="primary" size="small">
                    {{ a.label }}<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item v-for="ch in a.children" :key="ch" :command="ch">{{ ch }}</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
                <el-button v-else link :type="actionType(a.label)" size="small" @click="onAction(a.label, row)">{{ a.label }}</el-button>
              </template>
            </div>
          </template>
        </el-table-column>
        <template #empty>
          <div class="zg-gen__empty">暂无数据</div>
        </template>
      </el-table>

      <!-- 分页 -->
      <div class="zg-gen__pager">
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

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog
      v-model="formDlg.open"
      :title="formDlg.title"
      :width="hasAssetInfo ? '860px' : '660px'"
      destroy-on-close
      :close-on-click-modal="false"
      class="zg-gen__dialog"
    >
      <!-- 页签：基本信息 / 资产信息（设备类页面启用 assetInfo 后显示） -->
      <el-tabs v-if="hasAssetInfo" v-model="formDlg.tab" class="zg-gen__dlgtabs">
        <el-tab-pane label="基本信息" name="basic" />
        <el-tab-pane label="资产信息" name="asset" />
      </el-tabs>

      <el-form v-show="!hasAssetInfo || formDlg.tab === 'basic'" ref="formRef" :model="formDlg.model" :rules="formRules" label-position="left" label-width="112px" class="zg-gen__form">
        <el-row :gutter="18">
          <el-col v-for="f in formFields" :key="f.prop" :span="f.type === 'textarea' ? 24 : 12">
            <el-form-item :label="f.label" :prop="f.prop">
              <el-input v-if="!f.type || f.type === 'input'" v-model="formDlg.model[f.prop]" :placeholder="f.placeholder || `请输入${f.label}`" clearable />
              <el-input v-else-if="f.type === 'textarea'" v-model="formDlg.model[f.prop]" type="textarea" :rows="3" :placeholder="f.placeholder || `请输入${f.label}`" />
              <el-input-number v-else-if="f.type === 'number'" v-model="formDlg.model[f.prop]" :min="f.min ?? 0" :max="f.max ?? 999999" controls-position="right" style="width: 100%" />
              <el-select v-else-if="f.type === 'select'" v-model="formDlg.model[f.prop]" :placeholder="f.placeholder || `请选择${f.label}`" clearable filterable style="width: 100%">
                <el-option v-for="o in normOptions(f.options)" :key="o.value" :label="o.label" :value="o.value" />
              </el-select>
              <el-radio-group v-else-if="f.type === 'radio'" v-model="formDlg.model[f.prop]">
                <el-radio v-for="o in normOptions(f.options)" :key="o.value" :value="o.value">{{ o.label }}</el-radio>
              </el-radio-group>
              <el-date-picker
                v-else-if="f.type === 'date'"
                v-model="formDlg.model[f.prop]"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="f.placeholder || `请选择${f.label}`"
                style="width: 100%"
              />
              <el-date-picker
                v-else-if="f.type === 'datetime'"
                v-model="formDlg.model[f.prop]"
                type="datetime"
                value-format="YYYY-MM-DD HH:mm:ss"
                :placeholder="f.placeholder || `请选择${f.label}`"
                style="width: 100%"
              />
              <el-switch v-else-if="f.type === 'switch'" v-model="formDlg.model[f.prop]" />
              <el-input v-else v-model="formDlg.model[f.prop]" :placeholder="f.placeholder || `请输入${f.label}`" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <!-- 资产信息页签：资产类别/资产编码/自动编码/行政区/品牌/型号/购置日期/购置金额/维保期限/备注信息/资产图片 -->
      <div v-if="hasAssetInfo" v-show="formDlg.tab === 'asset'" class="zg-gen__assetpane">
        <el-tabs v-if="assetTabNames.length > 1" v-model="assetDlg.tab" class="zg-gen__assettabs">
          <el-tab-pane v-for="n in assetTabNames" :key="n" :label="n" :name="n" />
        </el-tabs>
        <el-form ref="assetFormRef" :model="assetModel" :rules="assetRules" label-position="left" label-width="106px" class="zg-gen__form zg-gen__assetform">
          <el-row :gutter="12">
            <el-col :span="8">
              <el-form-item label="资产类别" prop="category">
                <el-select v-model="assetModel.category" placeholder="请选择资产类别" style="width: 100%">
                  <el-option v-for="o in ASSET_CATEGORY_OPTIONS" :key="o" :label="o" :value="o" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="资产编码" prop="code">
                <el-input
                  :model-value="assetModel.autoCode === '打开' ? '' : assetModel.code"
                  :disabled="assetModel.autoCode === '打开'"
                  :placeholder="assetModel.autoCode === '打开' ? '已经开启自动编码' : '请输入资产编码'"
                  @update:model-value="(v) => (assetModel.code = v)"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="自动编码">
                <el-radio-group v-model="assetModel.autoCode">
                  <el-radio value="打开">打开</el-radio>
                  <el-radio value="关闭">关闭</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="行政区" prop="region">
                <el-cascader v-model="assetModel.region" :options="ASSET_REGION_TREE" placeholder="请选择行政区" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="品牌" prop="brand">
                <el-input v-model="assetModel.brand" maxlength="10" show-word-limit placeholder="请输入品牌" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="型号" prop="model">
                <el-input v-model="assetModel.model" maxlength="10" show-word-limit placeholder="请输入型号" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="购置日期" prop="purchaseDate">
                <el-date-picker v-model="assetModel.purchaseDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择购置日期" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="购置金额(元)" prop="amount">
                <el-input-number v-model="assetModel.amount" :min="0" :precision="2" :step="100" controls-position="right" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="维保期限(月)" prop="warrantyMonths">
                <el-input-number v-model="assetModel.warrantyMonths" :min="0" :max="600" controls-position="right" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注信息" prop="remark">
                <el-input v-model="assetModel.remark" type="textarea" :rows="2" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="资产图片">
                <div class="zg-gen__assetupload">
                  <el-upload
                    v-model:file-list="assetModel.fileList"
                    list-type="picture-card"
                    :auto-upload="false"
                    :limit="1"
                    accept=".png,.jpg,.jpeg"
                    :on-change="onAssetImageChange"
                    :on-remove="onAssetImageRemove"
                    :on-exceed="onAssetImageExceed"
                  >
                    <el-icon><Plus /></el-icon>
                  </el-upload>
                  <div class="zg-gen__uploadtip">请上传 大小不超过 5MB 格式为 png/jpg/jpeg 的文件</div>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="formDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>

    <!-- 详情弹窗 -->
    <el-dialog v-model="detailDlg.open" :title="detailDlg.title" width="760px" destroy-on-close>
      <el-descriptions :column="2" border>
        <el-descriptions-item v-for="item in detailItems" :key="item.label" :label="item.label">{{ item.value }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button type="primary" @click="detailDlg.open = false">确定</el-button>
      </template>
    </el-dialog>

    <!-- 调光弹窗 -->
    <el-dialog v-model="dimDlg.open" title="调光控制" width="440px" destroy-on-close>
      <div class="zg-gen__dim">
        <div class="zg-gen__dim-row">
          <span>目标对象：</span><strong>{{ dimDlg.target }}</strong>
        </div>
        <div class="zg-gen__dim-row">
          <span>亮度设置：</span>
          <el-slider v-model="dimDlg.value" :min="0" :max="100" :step="5" show-input style="flex: 1" />
        </div>
        <el-alert type="info" :closable="false" show-icon title="调光指令将经指令仲裁与安全校验后模拟下发（演示环境不连接真实设备）" />
      </div>
      <template #footer>
        <el-button @click="dimDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitDim">确定下发</el-button>
      </template>
    </el-dialog>

    <!-- 下发 / 定时控制弹窗 -->
    <el-dialog v-model="dispatchDlg.open" :title="dispatchDlg.title" width="560px" destroy-on-close>
      <el-form label-position="left" label-width="96px">
        <el-form-item label="目标对象">
          <span>{{ dispatchDlg.target }}</span>
        </el-form-item>
        <el-form-item :label="dispatchDlg.title.includes('派单') || dispatchDlg.title.includes('调度') ? '派单对象' : '选择策略'">
          <el-select v-model="dispatchDlg.policy" placeholder="请选择" style="width: 100%">
            <el-option v-for="p in dispatchPolicies" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="!dispatchDlg.title.includes('派单') && !dispatchDlg.title.includes('调度')" label="执行方式">
          <el-radio-group v-model="dispatchDlg.mode">
            <el-radio value="立即下发">立即下发</el-radio>
            <el-radio value="定时下发">定时下发</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dispatchDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitDispatch">{{ dispatchDlg.title.includes('派单') || dispatchDlg.title.includes('调度') ? '确定派单' : '下发' }}</el-button>
      </template>
    </el-dialog>

    <!-- 隐藏导入文件选择 -->
    <input ref="fileInput" type="file" accept=".csv,.txt,.xlsx" style="display: none" @change="onFileChange" />
  </section>
</template>

<script setup>
import { ref, reactive, computed, watch, onBeforeUnmount, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as ElIcons from '@element-plus/icons-vue'
import { Search, Refresh, RefreshLeft, Download, Promotion, ArrowDown, Upload, Delete, Plus } from '@element-plus/icons-vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { buildRows, emptyModel } from './mockFactory.js'
import {
  ASSET_CATEGORY_OPTIONS,
  ASSET_REGION_TREE,
  normalizeAssetModel,
  finalizeAssetModel,
  assetDetailItems
} from './assetInfo.js'

use([CanvasRenderer, BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent])

const props = defineProps({
  spec: { type: Object, required: true }
})

const rootEl = ref(null)
const headIcon = computed(() => ElIcons[props.spec.icon] || ElIcons.Document)

// ---------- 视图（子页签） ----------
const views = computed(() => {
  const s = props.spec
  if (Array.isArray(s.tabs) && s.tabs.length) {
    return s.tabs.map((t) => ({ ...s, ...t, tabs: undefined, title: s.title }))
  }
  return [s]
})
const activeTab = ref('0')
const activeView = computed(() => views.value[Number(activeTab.value)] || views.value[0])

// 每个页签独立一份数据
const rowsStore = reactive(views.value.map((v, i) => buildRows(v, `${props.spec.path || props.spec.title}#${i}`)))
const rows = computed(() => rowsStore[Number(activeTab.value)] || [])

const normalizeList = (arr) => (arr || []).map((x) => (typeof x === 'string' ? { label: x } : { ...x }))
const view = computed(() => activeView.value)
const columns = computed(() => (view.value.columns || []).map((c) => (typeof c === 'string' ? { prop: c, label: c } : c)))
const actions = computed(() => normalizeList(view.value.actions))
const toolbar = computed(() => normalizeList(view.value.toolbar))
const filters = computed(() => (view.value.filters || []).map((f) => (typeof f === 'string' ? { prop: f, label: f, type: 'input' } : f)))

const actionColWidth = computed(() => {
  const labels = actions.value.reduce((n, a) => n + (a.label.length + (a.children ? 8 : 3)), 0)
  return Math.max(110, Math.min(360, labels * 13 + 30))
})
const showSelection = computed(() => view.value.selection !== false && columns.value.length > 0)

// ---------- 筛选 ----------
const filterModel = reactive({})
watch(activeTab, () => {
  resetFilterModel()
  page.value = 1
  selectedRows.value = []
  lastSelected.value = []
})
function resetFilterModel() {
  Object.keys(filterModel).forEach((k) => delete filterModel[k])
  filters.value.forEach((f) => { filterModel[f.prop] = f.type === 'daterange' ? null : '' })
}
resetFilterModel()

function normOptions(opts) {
  if (!opts) return []
  return opts.map((o) => (typeof o === 'string' ? { label: o, value: o } : o))
}

const filteredRows = computed(() => {
  const list = rows.value
  const active = filters.value.filter((f) => {
    const v = filterModel[f.prop]
    return v !== '' && v !== null && v !== undefined && (!Array.isArray(v) || v.length)
  })
  if (!active.length) return list
  return list.filter((row) =>
    active.every((f) => {
      const v = filterModel[f.prop]
      if (f.type === 'select') return String(row[f.prop] ?? '') === String(v)
      if (f.type === 'daterange' && Array.isArray(v) && v.length === 2) {
        const val = String(row[f.prop] ?? '').slice(0, 10)
        return val >= v[0] && val <= v[1]
      }
      if (f.type === 'date') return String(row[f.prop] ?? '').slice(0, 10) === String(v)
      const kw = String(v).trim().toLowerCase()
      if (!kw) return true
      const hasCol = columns.value.some((c) => c.prop === f.prop)
      if (hasCol) return String(row[f.prop] ?? '').toLowerCase().includes(kw)
      return Object.values(row).some((x) => String(x ?? '').toLowerCase().includes(kw))
    })
  )
})

// ---------- 分页 ----------
const page = ref(1)
const pageSize = ref(view.value.pageSize || 10)
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})
watch(filterModel, () => { page.value = 1 })

// ---------- 选择 ----------
const selectedRows = ref([])
const lastSelected = ref([])
function onSelectionChange(list) {
  selectedRows.value = list
  if (list.length) lastSelected.value = list
}
// 行数据被操作更新后 el-table 会清空勾选，工具栏操作沿用最近一次勾选的目标行
function currentTargetRow() {
  const pool = selectedRows.value.length ? selectedRows.value : lastSelected.value
  const list = rowsStore[Number(activeTab.value)] || []
  return pool.find((r) => list.some((x) => x.id === r.id)) || null
}

// ---------- 展示格式化 ----------
function isTagColumn(c) {
  if (c.tag === false) return false
  if (c.tag === true) return true
  return /(状态|结果|级别|等级|是否|结论)/.test(c.label || '')
}
function tagType(val) {
  const s = String(val ?? '')
  if (!s || s === '-') return 'info'
  if (/未通过|未启用|不启用|未恢复|未锁|未开启|未完成|未处理|未下发/.test(s)) return 'warning'
  if (/离线|失败|异常|告警|驳回|停用|关闭|超时|欠费|撤销|回滚|断电|否$|^关$|下线|未通过/.test(s)) return 'danger'
  if (/待|处理中|进行中|持续|部分|中$/.test(s)) return 'warning'
  if (/通过|成功|正常|在线|启用|恢复|完成|处理|归档|^开$|下发|接单|已锁|闭合|是$|执行|派单|已确认|已签收|达标|运行/.test(s)) return 'success'
  return 'info'
}
function fmt(c, val) {
  if (val === null || val === undefined || val === '') return '-'
  if (c.money) return `¥${Number(val).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  return String(val)
}

// ---------- 工具栏 / 操作按钮样式 ----------
function toolType(label) {
  if (/删除/.test(label)) return 'danger'
  if (/新增|创建|导入/.test(label)) return 'primary'
  if (/导出|刷新/.test(label)) return 'default'
  return 'primary'
}
function toolIcon(label) {
  if (/新增|创建/.test(label)) return Plus
  if (/导入/.test(label)) return Upload
  if (/删除/.test(label)) return Delete
  if (/导出/.test(label)) return Download
  if (/刷新/.test(label)) return Refresh
  return undefined
}
function actionType(label) {
  if (/删除|驳回|拒绝|撤销|回滚|清除|停用|^关|断电/.test(label)) return 'danger'
  if (/^开|启用|通过|同意|审批/.test(label)) return 'success'
  return 'primary'
}

// ---------- 行内开关 ----------
function onInlineSwitch(row, col, val) {
  row[col.prop] = val
  ElMessage.success(`「${displayName(row)}」${col.label}已切换为${val ? '开启' : '关闭'}（演示）`)
}

function displayName(row) {
  if (!row) return ''
  return row.name || row.devName || row.lampName || row.tunnelName || row.policyName || row.typeName || row.title || row.code || row.issueNo || row[columns.value[0]?.prop] || '当前记录'
}

// ---------- 图表 ----------
const PALETTE = ['#6366f1', '#8b5cf6', '#06b6d4', '#22c55e', '#f59e0b', '#ef4444', '#0ea5e9']
function chartOption(ch) {
  const base = {
    color: PALETTE,
    tooltip: { trigger: ch.type === 'pie' ? 'item' : 'axis' },
    legend: { top: 0, textStyle: { color: '#475569', fontSize: 11 } },
    grid: { left: 46, right: 18, top: 34, bottom: 28 }
  }
  if (ch.type === 'pie') {
    return {
      ...base,
      series: [{
        type: 'pie',
        radius: ['46%', '70%'],
        center: ['50%', '56%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fff', borderWidth: 2 },
        label: { formatter: '{b}\n{d}%', fontSize: 11, color: '#475569' },
        data: (ch.series?.[0]?.data || []).map((v, i) => ({
          name: ch.categories?.[i] ?? `项${i + 1}`,
          value: typeof v === 'object' ? v.value : v
        }))
      }]
    }
  }
  return {
    ...base,
    xAxis: { type: 'category', data: ch.categories || [], axisLine: { lineStyle: { color: '#cbd5e1' } }, axisLabel: { color: '#64748b', fontSize: 11 } },
    yAxis: { type: 'value', name: ch.unit || '', splitLine: { lineStyle: { type: 'dashed', color: '#e2e8f0' } }, axisLabel: { color: '#64748b', fontSize: 11 } },
    series: (ch.series || []).map((s) => ({
      name: s.name,
      type: ch.type === 'line' ? 'line' : 'bar',
      smooth: ch.type === 'line',
      showSymbol: false,
      barMaxWidth: 26,
      itemStyle: { borderRadius: ch.type === 'line' ? 0 : [4, 4, 0, 0] },
      areaStyle: ch.type === 'line' ? { opacity: 0.14 } : undefined,
      lineStyle: ch.type === 'line' ? { width: 2 } : undefined,
      data: s.data || []
    }))
  }
}

// ---------- 查询 / 重置 ----------
function onQuery() {
  ElMessage.success(`查询完成，共命中 ${filteredRows.value.length} 条记录`)
}
function onReset() {
  resetFilterModel()
  page.value = 1
  selectedRows.value = []
  lastSelected.value = []
  ElMessage.success('筛选条件已重置')
}

// ---------- 表单 ----------
const formRef = ref(null)
const formDlg = reactive({ open: false, mode: 'create', tab: 'basic', title: '新增', model: {}, rowRef: null })

const formFields = computed(() => {
  const v = view.value
  if (Array.isArray(v.form) && v.form.length) return v.form
  // 未配置表单时，根据列自动生成
  return columns.value
    .filter((c) => !c.computed)
    .map((c, i) => {
      const label = c.label
      let type = 'input'
      if (/时间|日期/.test(label)) type = 'date'
      else if (/类型|状态|等级|级别|所属|可用状态/.test(label)) type = 'select'
      else if (/数|量|功率|电压|电流|亮度|温度|湿度|金额|费用/.test(label)) type = 'number'
      else if (/备注|说明|描述/.test(label)) type = 'textarea'
      return { prop: c.prop, label, type, required: i < 2 && !/备注|说明/.test(label), options: c.options }
    })
})

const formRules = computed(() => {
  const rules = {}
  formFields.value.forEach((f) => {
    if (f.required) {
      rules[f.prop] = [{ required: true, message: `${f.type === 'select' || f.type === 'radio' || f.type === 'date' ? '请选择' : '请输入'}${f.label}`, trigger: f.type === 'select' ? 'change' : 'blur' }]
    }
  })
  return rules
})

// ---------- 资产信息页签（设备类页面通过 spec.assetInfo 启用） ----------
const hasAssetInfo = computed(() => {
  const a = view.value.assetInfo
  return !!(a === true || (a && typeof a === 'object' && Object.keys(a).length))
})
const assetTabNames = computed(() => {
  const a = view.value.assetInfo
  if (a && typeof a === 'object' && Array.isArray(a.tabs) && a.tabs.length) return a.tabs
  return ['']
})
const assetModels = ref([])
const assetDlg = reactive({ tab: '' })
const assetFormRef = ref(null)
const assetModel = computed(() => {
  const names = assetTabNames.value
  const idx = Math.max(0, names.indexOf(assetDlg.tab))
  return assetModels.value[idx] || assetModels.value[0] || {}
})
const assetRules = computed(() => ({
  category: [{ required: true, message: '请选择资产类别', trigger: 'change' }],
  region: [{ required: true, message: '请选择行政区', trigger: 'change' }],
  code: [{
    required: true,
    validator: (_rule, value, callback) => {
      if (assetModel.value.autoCode !== '打开' && !String(value ?? '').trim()) callback(new Error('请输入资产编码'))
      else callback()
    },
    trigger: 'blur'
  }]
}))

function initAssetDlg(row) {
  if (!hasAssetInfo.value) return
  const names = assetTabNames.value
  assetModels.value = names.map((n) => {
    const src = row ? (names.length > 1 ? (row.assets && row.assets[n]) : row.asset) : null
    return normalizeAssetModel(src)
  })
  assetDlg.tab = names[0]
}

function onAssetImageChange(file, fileList) {
  if (!file) return
  const isImg = file.raw ? ['image/png', 'image/jpeg'].includes(file.raw.type) : /\.(png|jpe?g)$/i.test(file.name || '')
  if (!isImg) {
    ElMessage.warning('仅支持 png/jpg/jpeg 格式的图片')
    if (assetModel.value) assetModel.value.fileList = (fileList || []).filter((f) => f.uid !== file.uid)
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片大小不能超过 5MB')
    if (assetModel.value) assetModel.value.fileList = (fileList || []).filter((f) => f.uid !== file.uid)
    return
  }
  if (!file.url && file.raw) file.url = URL.createObjectURL(file.raw)
  if (assetModel.value) {
    assetModel.value.images = (assetModel.value.fileList || []).map((f) => ({ name: f.name, url: f.url || '' }))
  }
}
function onAssetImageRemove(file, fileList) {
  if (assetModel.value) {
    assetModel.value.images = (fileList || []).map((f) => ({ name: f.name, url: f.url || '' }))
  }
}
function onAssetImageExceed() {
  ElMessage.warning('最多上传 1 张资产图片，请先移除后再上传')
}

function openCreate() {
  const model = emptyModel(formFields.value)
  // 下拉字段给一个合理默认值
  formFields.value.forEach((f) => {
    if ((f.type === 'select' || f.type === 'radio') && !model[f.prop]) {
      const opts = normOptions(f.options || columns.value.find((c) => c.prop === f.prop)?.options)
      if (opts.length) model[f.prop] = opts[0].value
    }
  })
  Object.assign(formDlg, { open: true, mode: 'create', tab: 'basic', title: `新增${props.spec.title.replace(/管理$/, '')}`, model, rowRef: null })
  initAssetDlg(null)
  nextTick(() => {
    formRef.value?.clearValidate?.()
    assetFormRef.value?.clearValidate?.()
  })
}

function openEdit(row) {
  const model = { ...row }
  formFields.value.forEach((f) => { if (model[f.prop] === undefined) model[f.prop] = '' })
  Object.assign(formDlg, { open: true, mode: 'edit', tab: 'basic', title: `修改${props.spec.title.replace(/管理$/, '')}`, model, rowRef: row })
  initAssetDlg(row)
  nextTick(() => {
    formRef.value?.clearValidate?.()
    assetFormRef.value?.clearValidate?.()
  })
}

async function submitForm() {
  let basicOk = true
  if (formRef.value) {
    try {
      await formRef.value.validate()
    } catch (e) {
      basicOk = false
    }
  }
  // 资产信息：逐个资产子页签校验（灯控资产 / 灯具资产）
  let badAssetTab = ''
  if (hasAssetInfo.value && assetFormRef.value) {
    const names = assetTabNames.value
    for (let i = 0; i < assetModels.value.length; i++) {
      assetDlg.tab = names[i]
      await nextTick()
      try {
        await assetFormRef.value.validate()
      } catch (e) {
        badAssetTab = names[i] || '资产信息'
        break
      }
    }
  }
  if (!basicOk) {
    formDlg.tab = 'basic'
    ElMessage.warning('请完善必填项后再提交')
    return
  }
  if (badAssetTab) {
    formDlg.tab = 'asset'
    ElMessage.warning(`请完善「${badAssetTab}」必填项后再提交`)
    return
  }
  const model = { ...formDlg.model }
  // 资产信息写回行记录
  if (hasAssetInfo.value) {
    const names = assetTabNames.value
    const list = assetModels.value.map((m) => finalizeAssetModel(m))
    if (names.length > 1) {
      model.assets = {}
      names.forEach((n, i) => { model.assets[n] = list[i] })
    } else {
      model.asset = list[0]
    }
  }
  if (formDlg.mode === 'create') {
    const newRow = { id: `new-${Date.now()}`, ...model }
    columns.value.forEach((c) => {
      if (newRow[c.prop] === undefined || newRow[c.prop] === '') {
        if (isTagColumn(c)) newRow[c.prop] = '待处理'
        else newRow[c.prop] = '-'
      }
    })
    rowsStore[Number(activeTab.value)].unshift(newRow)
    ElMessage.success(`新增成功：${displayName(newRow)}`)
  } else {
    const target = formDlg.rowRef
    Object.assign(target, model)
    ElMessage.success(`修改成功：${displayName(target)}`)
  }
  formDlg.open = false
}

// ---------- 详情 ----------
const detailDlg = reactive({ open: false, title: '详情' })
const detailRow = ref(null)
const detailItems = computed(() => {
  const row = detailRow.value
  if (!row) return []
  const seen = new Set()
  const items = []
  columns.value.forEach((c) => {
    seen.add(c.prop)
    items.push({ label: c.label, value: fmt(c, row[c.prop]) })
  })
  formFields.value.forEach((f) => {
    if (!seen.has(f.prop) && row[f.prop] !== undefined) items.push({ label: f.label, value: row[f.prop] === true ? '是' : row[f.prop] === false ? '否' : String(row[f.prop] || '-') })
  })
  // 资产信息（设备类页面启用资产信息页签时展示）
  if (hasAssetInfo.value) {
    const names = assetTabNames.value
    if (names.length > 1) {
      names.forEach((n) => {
        const a = row.assets && row.assets[n]
        if (a) assetDetailItems(a).forEach((it) => items.push({ label: `${n}·${it.label}`, value: it.value }))
      })
    } else if (row.asset) {
      assetDetailItems(row.asset).forEach((it) => items.push(it))
    }
  }
  return items
})
function openDetail(row) {
  detailRow.value = row
  detailDlg.title = `${props.spec.title.replace(/管理$/, '')}详情 - ${displayName(row)}`
  detailDlg.open = true
}

// ---------- 删除 ----------
async function removeRow(row) {
  try {
    await ElMessageBox.confirm(`确认删除「${displayName(row)}」？删除后不可恢复。`, '删除确认', { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' })
  } catch (e) { return }
  const list = rowsStore[Number(activeTab.value)]
  const idx = list.findIndex((r) => r.id === row.id)
  if (idx >= 0) list.splice(idx, 1)
  lastSelected.value = lastSelected.value.filter((r) => r.id !== row.id)
  ElMessage.success('已删除')
}
async function batchRemove() {
  if (!selectedRows.value.length) {
    ElMessage.warning('请先勾选需要删除的记录')
    return
  }
  try {
    await ElMessageBox.confirm(`确认删除已选中的 ${selectedRows.value.length} 条记录？`, '批量删除确认', { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' })
  } catch (e) { return }
  const ids = new Set(selectedRows.value.map((r) => r.id))
  const list = rowsStore[Number(activeTab.value)]
  rowsStore[Number(activeTab.value)] = list.filter((r) => !ids.has(r.id))
  selectedRows.value = []
  lastSelected.value = []
  ElMessage.success('批量删除完成')
}

// ---------- 导入 / 导出 ----------
const fileInput = ref(null)
function triggerImport() {
  fileInput.value && fileInput.value.click()
}
function onFileChange(e) {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const text = String(reader.result || '').replace(/^\ufeff/, '')
    const lines = text.split(/\r?\n/).filter((l) => l.trim())
    if (lines.length < 2) {
      ElMessage.warning('文件内容为空或缺少数据行（需包含表头行）')
      e.target.value = ''
      return
    }
    const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''))
    const mapped = headers.map((h) => columns.value.find((c) => c.label === h || c.prop === h))
    const list = rowsStore[Number(activeTab.value)]
    let added = 0
    lines.slice(1).forEach((line, li) => {
      const cells = line.split(',').map((x) => x.trim().replace(/^"|"$/g, ''))
      const row = { id: `imp-${Date.now()}-${li}` }
      columns.value.forEach((c, ci) => {
        const idx = mapped.findIndex((m) => m && m.prop === c.prop)
        row[c.prop] = idx >= 0 ? cells[idx] : (isTagColumn(c) ? '待处理' : '-')
      })
      list.push(row)
      added++
    })
    ElMessage.success(`批量导入完成，共导入 ${added} 条记录`)
    e.target.value = ''
  }
  reader.readAsText(file, 'utf-8')
}

function exportCsv() {
  const cols = columns.value
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const header = cols.map((c) => esc(c.label)).join(',')
  const body = filteredRows.value.map((r) => cols.map((c) => esc(fmt(c, r[c.prop]))).join(',')).join('\n')
  const blob = new Blob(['\ufeff' + header + '\n' + body], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.spec.title}_${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  ElMessage.success(`已导出 ${filteredRows.value.length} 条记录`)
}

// ---------- 调光 / 下发 ----------
const dimDlg = reactive({ open: false, target: '', value: 60, row: null })
function openDim(row) {
  const cur = findColumn(row, /亮度|调光/)
  Object.assign(dimDlg, { open: true, target: displayName(row), value: Number(row?.[cur?.prop]) || 60, row })
}
function submitDim() {
  const row = dimDlg.row
  const cur = findColumn(row, /亮度|调光/)
  if (row && cur) row[cur.prop] = dimDlg.value
  dimDlg.open = false
  ElMessage.success(`调光指令已下发：${dimDlg.target} 亮度 ${dimDlg.value}%（模拟回执成功）`)
}

const dispatchDlg = reactive({ open: false, title: '策略下发', target: '', policy: '', mode: '立即下发', row: null })
const dispatchPolicies = computed(() => view.value.policyOptions || ['光明园区照明管理（勿删）', '力唯中天产业园区照明策略', '春季上半夜', '春季下半夜', '052701', '0526测试灯具开关', '9:00-10:30测试'])
function openDispatch(label, row) {
  Object.assign(dispatchDlg, {
    open: true,
    title: label,
    target: row ? displayName(row) : props.spec.title,
    policy: dispatchPolicies.value[0],
    mode: '立即下发',
    row
  })
}
function submitDispatch() {
  if (!dispatchDlg.policy) {
    ElMessage.warning('请选择下发内容')
    return
  }
  const row = dispatchDlg.row
  if (row) {
    const sc = findColumn(row, /当前策略|策略名称|关联策略/)
    if (sc && !dispatchDlg.title.includes('派单') && !dispatchDlg.title.includes('调度')) row[sc.prop] = dispatchDlg.policy
    const statusCol = findStatusColumn(row)
    if (statusCol && dispatchDlg.title.includes('派单')) row[statusCol.prop] = '已派单'
  }
  const done = dispatchDlg.title.includes('派单') || dispatchDlg.title.includes('调度') ? '派单' : '策略下发'
  ElMessage.success(`${done}成功：${dispatchDlg.target} → ${dispatchDlg.policy}（${dispatchDlg.mode}，模拟回执成功）`)
  dispatchDlg.open = false
}

// ---------- 指令与通用操作 ----------
function findColumn(row, re) {
  if (!row) return null
  return columns.value.find((c) => re.test(c.label) || re.test(c.prop))
}
function findStatusColumn(row) {
  if (!row) return null
  return columns.value.find((c) => /状态|结果/.test(c.label) && c.prop in row) || null
}
function findSwitchColumn(row) {
  if (!row) return null
  return columns.value.find((c) => /开关|灯具状态|回路状态|开关状态/.test(c.label) && c.prop in row) || null
}
async function confirmBox(msg, title = '操作确认') {
  try {
    await ElMessageBox.confirm(msg, title, { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' })
    return true
  } catch (e) { return false }
}
async function switchSet(row, val) {
  if (!row) return ElMessage.success(`已执行${val === '开' ? '开灯' : '关灯'}指令（模拟）`)
  const label = val === '开' ? '开灯' : '关灯'
  if (!(await confirmBox(`确认对「${displayName(row)}」执行${label}指令？（演示环境为模拟下发）`, '控制指令确认'))) return
  const sc = findSwitchColumn(row)
  if (sc) row[sc.prop] = val
  const st = findStatusColumn(row)
  if (st && /执行|指令|开关/.test(st.label)) row[st.prop] = '已下发'
  ElMessage.success(`指令已下发：${label} → ${displayName(row)}（模拟回执成功）`)
}
async function toggleSet(row, label) {
  if (!row) return
  const sc = findStatusColumn(row) || columns.value.find((c) => c.prop === 'status')
  if (!sc) {
    ElMessage.success(`已执行：${label}`)
    return
  }
  if (!(await confirmBox(`确认将「${displayName(row)}」${label}？`, '状态变更确认'))) return
  row[sc.prop] = label === '开启' ? '开启' : label
  ElMessage.success(`「${displayName(row)}」已${label}`)
}
async function confirmStatus(row, nextStatus, label) {
  if (!row) return
  if (!(await confirmBox(`确认对「${displayName(row)}」执行「${label}」？`, '操作确认'))) return
  const sc = findStatusColumn(row)
  if (sc) row[sc.prop] = nextStatus
  ElMessage.success(`已${label}：${displayName(row)}`)
}
function toastOnly(label, row) {
  if (label === '刷新') {
    page.value = 1
    ElMessage.success(`已刷新（${new Date().toLocaleTimeString('zh-CN', { hour12: false })}）`)
    return
  }
  if (row && /开关门记录|开关灯记录/.test(label)) {
    openDetail(row)
    return
  }
  ElMessage.success(row ? `已${label}：${displayName(row)}` : `已${label}`)
}
async function simulateAction(label, row) {
  if (row) {
    const ok = await confirmBox(`确认对「${displayName(row)}」执行「${label}」？`, `${label}确认`)
    if (!ok) return
    const sc = findStatusColumn(row)
    if (sc) {
      const cur = String(row[sc.prop] ?? '')
      if (/待|未|处理中|进行中/.test(cur) || !cur || cur === '-') {
        if (/通过|审批/.test(label)) row[sc.prop] = '已通过'
        else if (/派单/.test(label)) row[sc.prop] = '已派单'
        else if (/恢复/.test(label)) row[sc.prop] = '已恢复'
        else if (/完成|归档|提交/.test(label)) row[sc.prop] = '已完成'
        else row[sc.prop] = '已处理'
      }
    }
    if (/审批/.test(label) && /发起|提交/.test(label)) {
      const ac = columns.value.find((c) => /审批状态/.test(c.label))
      if (ac) row[ac.prop] = '待审批'
    }
    ElMessage.success(`已执行「${label}」：${displayName(row)}（模拟成功）`)
  } else {
    ElMessage.success(`已执行「${label}」`)
  }
}

function onAction(label, row) {
  if (!label) return
  if (/^(新增|创建|新建)/.test(label)) return openCreate()
  if (/^批量删除$/.test(label)) return batchRemove()
  if (label === '删除' && !row) return batchRemove()
  // 工具栏操作未指定行时，默认作用于已勾选（或最近勾选）的第一行
  if (!row) {
    const target = currentTargetRow()
    if (target) row = target
  }
  if (/^删除$/.test(label)) return row ? removeRow(row) : batchRemove()
  if (/^(修改|编辑)/.test(label)) return row ? openEdit(row) : ElMessage.warning('请选择要修改的记录')
  if (/^(详情|查看|查看详情|当前策略|拓扑图|查看回执)$/.test(label)) return row ? openDetail(row) : ElMessage.warning('请选择要查看的记录')
  if (/导出/.test(label)) return exportCsv()
  if (/导入/.test(label)) return triggerImport()
  if (/^刷新$|^回读$|^同步$|^定位$|开关门记录|开关灯记录/.test(label)) return toastOnly(label, row)
  if (/调光/.test(label)) return row ? openDim(row) : ElMessage.warning('请先选择调光对象')
  if (/定时控制|下发|派单|调度/.test(label)) return openDispatch(label, row)
  if (/清除策略/.test(label)) return confirmStatus(row, '/', label)
  if (/^(开灯|开)$/.test(label)) return switchSet(row, '开')
  if (/^(关灯|关)$/.test(label)) return switchSet(row, '关')
  if (/^(启用|停用|关闭|开启)$/.test(label)) return toggleSet(row, label)
  if (/驳回|拒绝/.test(label)) return confirmStatus(row, '已驳回', label)
  if (/回滚/.test(label)) return confirmStatus(row, '已回滚', label)
  if (/撤销/.test(label)) return confirmStatus(row, '已撤销', label)
  if (/通过|同意/.test(label)) return confirmStatus(row, '已通过', label)
  return simulateAction(label, row)
}

// 离开前释放（无全局监听）
onBeforeUnmount(() => {})
</script>

<style scoped lang="scss">
.zg-gen {
  padding: 20px 22px 28px;
  min-height: 100%;
  background: var(--zg-gradient-surface);
}

.zg-gen__head {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding-bottom: 14px; margin-bottom: 14px;
  border-bottom: 1px solid var(--zg-line-soft);
}
.zg-gen__headline { display: flex; align-items: center; gap: 12px; min-width: 0; }
.zg-gen__sigil {
  width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0;
  background: var(--zg-gradient-primary); color: #fff;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.5);
}
.zg-gen__copy h1 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-charcoal-ink); letter-spacing: -0.01em; }
.zg-gen__copy p { margin: 3px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-gen__headcta { display: flex; gap: 8px; flex-shrink: 0; }

.zg-gen__tabs {
  margin-bottom: 12px;
  :deep(.el-tabs__header) { margin-bottom: 0; }
  :deep(.el-tabs__item) { font-size: 14px; font-weight: 500; }
}

/* 统计卡片 */
.zg-gen__stats { display: grid; gap: 12px; margin-bottom: 14px; }
.zg-gen__stat {
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px;
  padding: 14px 16px; box-shadow: var(--zg-shadow-card);
  border-left: 3px solid #6366f1;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  &:hover { transform: translateY(-2px); box-shadow: var(--zg-shadow-card-hover); }
  &.tone--success { border-left-color: #22c55e; }
  &.tone--warning { border-left-color: #f59e0b; }
  &.tone--danger { border-left-color: #ef4444; }
  &.tone--info { border-left-color: #0ea5e9; }
}
.zg-gen__stat-top { display: flex; align-items: center; justify-content: space-between; }
.zg-gen__stat-lbl { font-size: 12px; color: var(--zg-ink-secondary); }
.zg-gen__stat-dot { width: 7px; height: 7px; border-radius: 50%; background: #6366f1; opacity: 0.7; }
.zg-gen__stat-val { margin-top: 6px; font-size: 24px; font-weight: 800; color: var(--zg-charcoal-ink); font-family: var(--zg-font-mono, monospace); line-height: 1.15; }
.zg-gen__stat-val em { font-style: normal; font-size: 12px; font-weight: 500; color: var(--zg-ink-tertiary); margin-left: 4px; }
.zg-gen__stat-sub { margin-top: 4px; font-size: 11px; color: var(--zg-ink-tertiary); }

/* 图表 */
.zg-gen__charts { display: grid; gap: 12px; margin-bottom: 14px; }
.zg-gen__chartcard { background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px; padding: 14px 16px; box-shadow: var(--zg-shadow-card); }
.zg-gen__charthead { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.zg-gen__charthead h3 { margin: 0; font-size: 14px; font-weight: 600; color: var(--zg-charcoal-ink); }
.zg-gen__unit { font-size: 11px; color: var(--zg-ink-tertiary); }
.zg-gen__echart { height: 240px; width: 100%; }

/* 表格卡片 */
.zg-gen__card {
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px;
  box-shadow: var(--zg-shadow-card); padding: 14px 16px 10px;
}
.zg-gen__filters {
  display: flex; flex-wrap: wrap; gap: 10px; align-items: center;
  padding-bottom: 12px; border-bottom: 1px dashed var(--zg-line-soft);
}
.zg-gen__toolbar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 0 10px; gap: 10px;
}
.zg-gen__toolbar-left { display: flex; flex-wrap: wrap; gap: 8px; }
.zg-gen__count { font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-gen__table {
  width: 100%;
  :deep(th.el-table__cell) { background: #f8fafc !important; color: #334155; font-weight: 600; font-size: 12px; }
  :deep(.el-table__cell) { padding: 9px 0; }
}
.zg-gen__dash { color: var(--zg-ink-tertiary); }
.zg-gen__link { color: #6366f1; cursor: pointer; }
.zg-gen__link:hover { text-decoration: underline; }
.zg-gen__rowacts { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; }
.zg-gen__rowacts :deep(.el-button + .el-button) { margin-left: 0; }
.zg-gen__empty { padding: 26px 0; color: var(--zg-ink-tertiary); font-size: 13px; }
.zg-gen__pager { display: flex; justify-content: flex-end; padding: 12px 0 4px; }

/* 表单 / 弹窗 */
.zg-gen__form { padding-top: 4px; }
.zg-gen__dim { display: flex; flex-direction: column; gap: 14px; }
.zg-gen__dim-row { display: flex; align-items: center; gap: 10px; font-size: 13px; color: #334155; }
.zg-gen__dim-row > span:first-child { width: 76px; color: #64748b; flex-shrink: 0; }

/* 弹窗页签：基本信息 / 资产信息 */
.zg-gen__dlgtabs {
  :deep(.el-tabs__header) { margin-bottom: 14px; }
  :deep(.el-tabs__nav-wrap::after) { display: none; }
  :deep(.el-tabs__active-bar) { display: none; }
  :deep(.el-tabs__item) {
    height: 30px; line-height: 30px; padding: 0 16px !important; margin-right: 8px;
    border: 1px solid #e2e8f0; border-radius: 6px;
    font-size: 13px; color: #475569;
    &.is-active { color: #fff; background: linear-gradient(135deg, #6366f1, #8b5cf6); border-color: transparent; }
  }
  :deep(.el-tabs__content) { display: none; }
}
.zg-gen__assettabs {
  :deep(.el-tabs__header) { margin-bottom: 12px; }
  :deep(.el-tabs__content) { display: none; }
  :deep(.el-tabs__item) { font-size: 13px; }
}
.zg-gen__assetpane { padding-top: 2px; }
.zg-gen__assetupload { display: flex; flex-direction: column; gap: 4px; }
.zg-gen__uploadtip { font-size: 12px; color: #94a3b8; line-height: 1.5; }
.zg-gen__assetpane :deep(.el-upload--picture-card),
.zg-gen__assetpane :deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 92px; height: 92px;
  --el-upload-picture-card-size: 92px;
}
.zg-gen__assetpane :deep(.el-upload-list--picture-card) { --el-upload-list-picture-card-size: 92px; }
.zg-gen__dialog :deep(.el-dialog__body) { max-height: 72vh; overflow-y: auto; }
</style>
