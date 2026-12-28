<!-- 力唯中天数智照明 · 能耗专项 · GovReport 政府报送模板 -->
<template>
  <section class="zg-energy-gov">
    <header class="zg-energy__head">
      <div class="zg-energy__headline">
        <div class="zg-energy__sigil zg-energy__sigil--violet"><el-icon :size="22"><Coin /></el-icon></div>
        <div class="zg-energy__copy">
          <h1>政府报送模板</h1>
          <p>市政能耗 · 住建厅 / 发改委 / 城管部门报送模板 · 数据追溯 · 版本对比</p>
        </div>
      </div>
      <div class="zg-energy__cta">
        <el-button type="primary" :icon="Setting" @click="onGovReportSubmit">一键报送</el-button>
        <el-button :icon="Setting" @click="openParams">报送参数</el-button>
      </div>
    </header>

    <el-tabs v-model="activeTab" class="zg-energy__tabs">
      <!-- Tab 1：模板清单 -->
      <el-tab-pane label="模板清单" name="list">
        <el-table :data="templates" stripe size="small" height="520">
          <el-table-column prop="code" label="模板编号" width="120" />
          <el-table-column prop="name" label="模板名称" width="280">
            <template #default="{ row }">
              <div class="flex items-center gap-2">
                <el-icon class="text-indigo-500"><Document /></el-icon>
                <span class="font-semibold">{{ row.name }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="receiver" label="报送单位" width="160" />
          <el-table-column prop="cycle" label="报送周期" width="100" />
          <el-table-column prop="deadline" label="截止日" width="100" />
          <el-table-column prop="version" label="当前版本" width="100">
            <template #default="{ row }"><el-tag size="small" effect="plain">v{{ row.version }}</el-tag></template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag v-if="row.status === '待填报'" type="warning" size="small">{{ row.status }}</el-tag>
              <el-tag v-else-if="row.status === '已报送'" type="success" size="small">{{ row.status }}</el-tag>
              <el-tag v-else type="info" size="small">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="数据来源追溯" width="90" align="center">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="expandTrace(row)">
                <el-icon><Monitor /></el-icon>
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="onRowFill(row)">填报</el-button>
              <el-button link type="primary" size="small" @click="onRowDownload(row)">下载</el-button>
              <el-button link type="primary" size="small" @click="onRowHistory(row)">历史</el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 数据追溯 Drawer -->
        <el-drawer v-model="traceVisible" title="数据来源追溯" size="520px">
          <div class="zg-trace" v-if="traceTarget">
            <h4>{{ traceTarget.name }} — 上游数据链路</h4>
            <el-timeline>
              <el-timeline-item v-for="(t, i) in traceTarget.trace" :key="i" :timestamp="t.time" :type="t.type">
                <div class="zg-trace-item">
                  <div class="zg-trace-head">
                    <el-icon><component :is="t.icon" /></el-icon>
                    <strong>{{ t.label }}</strong>
                  </div>
                  <div class="zg-trace-body">
                    <div v-for="(v, k) in t.values" :key="k" class="zg-trace-kv">
                      <span class="k">{{ k }}</span>
                      <span class="v font-mono">{{ v }}</span>
                    </div>
                  </div>
                </div>
              </el-timeline-item>
            </el-timeline>
          </div>
        </el-drawer>
      </el-tab-pane>

      <!-- Tab 2：填报入口 -->
      <el-tab-pane label="填报入口" name="fill">
        <div class="zg-energy__fill-grid">
          <div v-for="f in fillEntries" :key="f.code" class="zg-energy__fill-card">
            <div class="zg-energy__fill-head">
              <div class="zg-energy__fill-icon" :style="{ background: f.bg }"><el-icon :size="18"><component :is="f.icon" /></el-icon></div>
              <div class="zg-energy__fill-info">
                <div class="zg-energy__fill-code">{{ f.code }}</div>
                <div class="zg-energy__fill-name">{{ f.name }}</div>
              </div>
            </div>
            <div class="zg-energy__fill-body">
              <div class="zg-energy__fill-progress">
                <span class="zg-energy__fill-lbl">填报进度</span>
                <el-progress :percentage="f.progress" :stroke-width="10" />
              </div>
              <div class="zg-energy__fill-meta">
                <span>周期：{{ f.cycle }}</span>
                <el-tag v-if="f.progress === 100" type="success" size="small">已完成</el-tag>
                <el-tag v-else type="warning" size="small">待填报</el-tag>
              </div>
            </div>
            <div class="zg-energy__fill-cta">
              <el-button v-if="f.progress < 100" type="primary" size="small" :icon="Edit" @click="onContinueFill(f)">继续填报</el-button>
              <el-button v-else size="small" :icon="Monitor" @click="onViewFilled(f)">查看已填</el-button>
              <el-button size="small" :icon="Share" @click="onShareFill(f)">分享</el-button>
            </div>
          </div>
        </div>
      </el-tab-pane>

      <!-- Tab 3：数据追溯 -->
      <el-tab-pane label="数据追溯" name="trace">
        <div class="zg-filterband">
          <el-input v-model="traceKw" placeholder="搜索模板编号 / 字段 / 数据源" :prefix-icon="Search" style="width:320px" clearable />
          <el-date-picker v-model="traceMonth" type="month" placeholder="月份" value-format="YYYY-MM" style="width:150px" />
          <el-button type="primary" :icon="Search" @click="onQueryTrace">查询</el-button>
        </div>
        <el-table :data="filteredTraceList" stripe size="small" height="520">
          <el-table-column prop="template" label="模板" width="180" />
          <el-table-column prop="field" label="字段名" width="180" />
          <el-table-column prop="source" label="数据源表" width="220">
            <template #default="{ row }"><code class="zg-formula">{{ row.source }}</code></template>
          </el-table-column>
          <el-table-column prop="method" label="计算口径" min-width="240" />
          <el-table-column prop="upstream" label="上游链路" width="200" />
          <el-table-column prop="lastCheck" label="最近核查" width="120" />
          <el-table-column prop="status" label="一致性" width="100">
            <template #default="{ row }">
              <el-tag v-if="row.status === '一致'" type="success" size="small">✓ 一致</el-tag>
              <el-tag v-else type="danger" size="small">⚠ 差异</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- Tab 4：版本对比 -->
      <el-tab-pane label="版本对比" name="version">
        <div class="zg-filterband">
          <el-select v-model="diffTemplate" placeholder="选择模板" style="width:220px">
            <el-option v-for="t in templates" :key="t.code" :label="`${t.code} - ${t.name}`" :value="t.code" />
          </el-select>
          <el-select v-model="vFrom" placeholder="基准版本" style="width:140px">
            <el-option label="v2025.10" value="v2025.10" />
            <el-option label="v2025.09" value="v2025.09" />
            <el-option label="v2025.08" value="v2025.08" />
          </el-select>
          <span class="text-slate-400">vs</span>
          <el-select v-model="vTo" placeholder="对比版本" style="width:140px">
            <el-option label="v2025.11" value="v2025.11" />
            <el-option label="v2025.10" value="v2025.10" />
          </el-select>
          <el-button type="primary" :icon="Connection" @click="onExecuteCompare">执行对比</el-button>
        </div>

        <div class="zg-energy__diff">
          <h4>差异汇总<span v-if="compareDone" class="text-sm text-slate-400" style="font-weight:400;margin-left:8px;">{{ diffTemplate }} · {{ vFrom }} → {{ vTo }} · 共 {{ diffRows.length }} 处差异</span></h4>
          <div class="zg-energy__diff-summary">
            <el-tag type="success">↑ 增加字段 3</el-tag>
            <el-tag type="danger">↓ 删除字段 1</el-tag>
            <el-tag type="warning">△ 修改口径 4</el-tag>
            <el-tag type="info">→ 重命名 2</el-tag>
          </div>
          <el-table v-if="compareDone" :data="diffRows" stripe size="small" height="420">
            <el-table-column prop="type" label="变更类型" width="100">
              <template #default="{ row }">
                <el-tag :type="row.type === '增加' ? 'success' : row.type === '删除' ? 'danger' : row.type === '修改' ? 'warning' : 'info'" size="small">{{ row.type }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="field" label="字段" width="180" />
            <el-table-column prop="before" :label="vFrom" min-width="200" />
            <el-table-column prop="after" :label="vTo" min-width="200" />
            <el-table-column prop="note" label="变更说明" />
          </el-table>
          <el-empty v-else description="请选择模板与基准/对比版本，点击「执行对比」查看差异" :image-size="80" />
        </div>
      </el-tab-pane>
    </el-tabs>

    <!-- 报送参数弹窗 -->
    <el-dialog v-model="paramsOpen" title="报送参数设置" width="600px" destroy-on-close>
      <el-form :model="reportParams" label-width="110px">
        <el-form-item label="报送单位">
          <el-input v-model="reportParams.org" />
        </el-form-item>
        <el-form-item label="报送人">
          <el-input v-model="reportParams.reporter" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="reportParams.phone" />
        </el-form-item>
        <el-form-item label="默认模板">
          <el-select v-model="reportParams.defaultTemplate" style="width:100%">
            <el-option v-for="t in templates" :key="t.code" :label="`${t.code} - ${t.name}`" :value="t.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="数据截止日">
          <el-date-picker v-model="reportParams.cutoff" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <el-form-item label="复核人">
          <el-input v-model="reportParams.reviewer" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="paramsOpen = false">取消</el-button>
        <el-button type="primary" @click="saveParams">保存参数</el-button>
      </template>
    </el-dialog>

    <!-- 填报弹窗 -->
    <el-dialog v-model="fillOpen" :title="'数据填报 · ' + (fillTarget?.code || '') + ' ' + (fillTarget?.name || '')" width="640px" destroy-on-close>
      <el-form v-if="fillTarget" :model="fillForm" label-width="120px">
        <el-form-item label="报送单位">{{ fillTarget.receiver }}</el-form-item>
        <el-form-item label="报送周期">{{ fillTarget.cycle }}（{{ fillForm.period }}）</el-form-item>
        <el-form-item label="数据周期">
          <el-input v-model="fillForm.period" placeholder="如 2026-11" />
        </el-form-item>
        <el-form-item label="月总用电量 kWh">
          <el-input-number v-model="fillForm.totalKwh" :min="0" :step="1000" :controls="false" style="width:100%" />
        </el-form-item>
        <el-form-item label="综合节能率 %">
          <el-input-number v-model="fillForm.saveRate" :min="0" :max="100" :precision="1" :controls="false" style="width:100%" />
        </el-form-item>
        <el-form-item label="填报人">
          <el-input v-model="fillForm.reporter" />
        </el-form-item>
        <el-form-item label="数据截止日">
          <el-date-picker v-model="fillForm.cutoff" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <el-form-item label="填报备注">
          <el-input v-model="fillForm.remark" type="textarea" :rows="2" placeholder="填报说明（选填）" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="fillOpen = false">取消</el-button>
        <el-button @click="saveFillDraft">保存草稿</el-button>
        <el-button type="primary" @click="submitFill">提交报送</el-button>
      </template>
    </el-dialog>

    <!-- 历史版本弹窗 -->
    <el-dialog v-model="historyOpen" :title="'历史版本 · ' + (historyTarget?.name || '')" width="720px" destroy-on-close>
      <el-table :data="historyList" stripe size="small" max-height="420">
        <el-table-column prop="version" label="版本" width="110" />
        <el-table-column prop="time" label="报送时间" width="170" />
        <el-table-column prop="reporter" label="报送人" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '已报送' ? 'success' : 'info'" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="note" label="说明" />
      </el-table>
      <template #footer>
        <el-button @click="historyOpen = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 查看已填弹窗 -->
    <el-dialog v-model="filledOpen" :title="'已填数据 · ' + (filledTarget?.name || '')" width="640px" destroy-on-close>
      <template v-if="filledTarget">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="模板编号">{{ filledTarget.code }}</el-descriptions-item>
          <el-descriptions-item label="报送周期">{{ filledTarget.cycle }}</el-descriptions-item>
          <el-descriptions-item label="填报进度">{{ filledTarget.progress }}%</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag v-if="filledTarget.progress === 100" type="success" size="small">已完成</el-tag>
            <el-tag v-else type="warning" size="small">待填报</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="填报人">{{ reportParams.reporter }}</el-descriptions-item>
          <el-descriptions-item label="数据截止日">{{ reportParams.cutoff }}</el-descriptions-item>
          <el-descriptions-item label="月总用电量">{{ filledData.totalKwh.toLocaleString() }} kWh</el-descriptions-item>
          <el-descriptions-item label="综合节能率">{{ filledData.saveRate }}%</el-descriptions-item>
        </el-descriptions>
        <el-alert type="success" :closable="false" show-icon style="margin-top:14px" title="该模板已完成填报并报送，以上为报送数据快照" />
      </template>
      <template #footer>
        <el-button @click="filledOpen = false">关闭</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Coin, Download, Setting, Monitor, Edit, Share, Search, Connection, Document, List, TrendCharts, House, Warning } from "@element-plus/icons-vue"
import { downloadCsv, copyText, nowText } from './energyExport.js'

const activeTab = ref('list')
const traceVisible = ref(false)
const traceTarget = ref(null)
const diffTemplate = ref('')
const vFrom = ref('v2025.10')
const vTo = ref('v2025.11')
const traceKw = ref('')
const traceMonth = ref('2026-11')

const templates = ref([
  { code: 'ZJJ-001', name: '市政照明月度能耗统计表', receiver: '省住建厅', cycle: '月报', deadline: '次月 5 日', version: '2025.11', status: '待填报',
    trace: [
      { time: '2026-11-14 08:02', label: '数据仓抽取', icon: Connection, type: 'primary', values: { '表名': 'energy_core.daily_kwh', '抽取范围': '2026-11-01 ~ 2026-11-13', '行数': '18,426' } },
      { time: '2026-11-14 08:05', label: '指标聚合', icon: Connection, type: 'success', values: { '口径': 'SUM(kwh) BY region, box', '聚合数': '6 区域 / 268 箱变' } },
      { time: '2026-11-14 08:08', label: '逻辑校验', icon: List, type: 'warning', values: { '校验项': '线损率 ∈ [0,20%]', '异常数': '0' } },
      { time: '2026-11-14 08:10', label: '模板填充', icon: Document, type: 'primary', values: { '导出格式': 'Excel 2023 版', '关联模板': 'ZJJ-001 v2025.11' } }
    ]
  },
  { code: 'FGW-002', name: '单位 GDP 能耗年报', receiver: '市发改委', cycle: '年报', deadline: '次年 3 月', version: '2025.03', status: '已报送',
    trace: [
      { time: '2026-03-05 18:00', label: '最终提交', icon: Setting, type: 'success', values: { '版本': 'v2025.03', '回执': '已接收' } }
    ]
  },
  { code: 'CG-003', name: '城管局节能专项月度表', receiver: '市城管局', cycle: '月报', deadline: '次月 10 日', version: '2025.11', status: '待填报', trace: [] },
  { code: 'JST-004', name: '建筑节能统计季报', receiver: '省住建厅', cycle: '季报', deadline: '季后 15 日', version: '2025.03', status: '已报送', trace: [] },
  { code: 'ZJJ-005', name: '城市道路照明节能率表', receiver: '省住建厅', cycle: '半年报', deadline: '7 月 20 日 / 次年 1 月', version: '2025.02', status: '已报送', trace: [] },
  { code: 'TJJ-006', name: '公共机构能源消耗统计', receiver: '市统计局', cycle: '年报', deadline: '次年 2 月', version: '2025.01', status: '草稿', trace: [] },
  { code: 'YJ-007', name: '应急照明保障月度表', receiver: '市应急管理局', cycle: '月报', deadline: '次月 3 日', version: '2025.09', status: '已报送', trace: [] },
  { code: 'CG-008', name: '环卫站点能耗季报', receiver: '市城管局', cycle: '季报', deadline: '季后 10 日', version: '2025.03', status: '已报送', trace: [] }
])

function expandTrace(row) {
  traceTarget.value = row
  traceVisible.value = true
}

const fillEntries = ref([
  { code: 'ZJJ-001', name: '市政照明月度能耗统计表', cycle: '2026-11', progress: 80, icon: Document, bg: 'linear-gradient(135deg,#6366f1,#818cf8)' },
  { code: 'CG-003', name: '城管局节能专项月度表', cycle: '2026-11', progress: 45, icon: List, bg: 'linear-gradient(135deg,#06b6d4,#22d3ee)' },
  { code: 'ZJJ-005', name: '城市道路照明节能率表', cycle: '2026-H2', progress: 100, icon: TrendCharts, bg: 'linear-gradient(135deg,#10b981,#34d399)' },
  { code: 'FGW-002', name: '单位 GDP 能耗年报', cycle: '2026', progress: 15, icon: House, bg: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
  { code: 'YJ-007', name: '应急照明保障月度表', cycle: '2026-11', progress: 100, icon: Warning, bg: 'linear-gradient(135deg,#ef4444,#f87171)' },
  { code: 'TJJ-006', name: '公共机构能源消耗统计', cycle: '2025', progress: 100, icon: Connection, bg: 'linear-gradient(135deg,#a855f7,#c084fc)' }
])

const traceList = ref([
  { template: 'ZJJ-001', field: '区域总用电 kWh', source: 'energy_core.meter_reading', method: 'SUM(kwh) GROUP BY region', upstream: '箱变公表直连', lastCheck: '2026-11-14', status: '一致' },
  { template: 'ZJJ-001', field: '非照明占比 %', source: 'energy_core.non_lighting', method: '非照明电量 / 总用电', upstream: '分表 OCR + 直连', lastCheck: '2026-11-14', status: '一致' },
  { template: 'ZJJ-001', field: '综合线损率 %', source: 'energy_core.balance', method: '(总表 - 分表Σ) / 总表', upstream: '箱变 + 回路', lastCheck: '2026-11-13', status: '一致' },
  { template: 'ZJJ-001', field: 'LED 照明占比 %', source: 'asset_mgmt.lamp_registry', method: 'LED 灯具数 / 总灯具数', upstream: '灯具资产台账', lastCheck: '2026-11-12', status: '差异' },
  { template: 'CG-003', field: '环卫驿站月耗电 kWh', source: 'energy_core.non_lighting', method: 'WHERE type = 环卫驿站', upstream: '分表直连', lastCheck: '2026-11-10', status: '一致' },
  { template: 'FGW-002', field: '单位 GDP 能耗', source: 'gov_report.gdp_stats', method: '总能耗 / GDP', upstream: '统计局 GDP 数据', lastCheck: '2026-03-05', status: '一致' },
  { template: 'YJ-007', field: '应急保障时长 h', source: 'ops_ticket.outage', method: 'SUM(保障时长) BY 区域', upstream: '运维工单系统', lastCheck: '2026-11-03', status: '一致' }
])

const diffRows = ref([
  { type: '增加', field: '非照明占比 %', before: '—', after: '非照明 kWh / 总用电 kWh', note: '住建厅新增指标' },
  { type: '增加', field: '光衰换灯数量 盏', before: '—', after: 'asset_mgmt 台账汇总', note: '反映节能治理力度' },
  { type: '增加', field: '车载光衰检测里程 km', before: '—', after: '巡检系统轨迹汇总', note: '新增数据维度' },
  { type: '删除', field: '白炽灯数量 盏', before: 'asset_mgmt 字段', after: '—', note: '已全部改造为 LED' },
  { type: '修改', field: '线损率口径', before: '分表 / 总表', after: '(总表 - 分表) / 总表', note: '口径修正，原公式错误' },
  { type: '修改', field: '能耗单位', before: '万度', after: 'kWh', note: '统一 SI 制' },
  { type: '修改', field: '峰谷电价系数', before: '0.715', after: '0.721', note: '湖南省 2025 新电价' },
  { type: '修改', field: '碳排因子', before: '0.5710', after: '0.5810', note: '国家发改委 2024 修订' },
  { type: '重命名', field: '月累计用电', before: 'monthly_total', after: 'monthly_consumption', note: '命名规范化' },
  { type: '重命名', field: '节能率', before: 'save_rate', after: 'energy_saving_rate', note: '命名规范化' }
])

/* ---- 报送参数 ---- */
const paramsOpen = ref(false)
const reportParams = reactive({
  org: '省住建厅',
  reporter: '张敏',
  phone: '0731-88886666',
  defaultTemplate: 'ZJJ-001',
  cutoff: '2026-11-13',
  reviewer: '李亮'
})
function openParams() {
  paramsOpen.value = true
}
function saveParams() {
  if (!reportParams.reporter.trim()) {
    ElMessage.warning('报送人不能为空')
    return
  }
  paramsOpen.value = false
  ElMessage.success(`报送参数已保存（报送人：${reportParams.reporter}，默认模板：${reportParams.defaultTemplate}）`)
}

/* ---- 历史版本 ---- */
const historyOpen = ref(false)
const historyTarget = ref(null)
const historyMap = reactive({})
templates.value.forEach(t => {
  const list = []
  if (t.status === '已报送') {
    list.push({ version: 'v' + t.version, time: '2026-11-03 09:20', reporter: '张敏', status: '已报送', note: '按期报送，回执已接收' })
  }
  list.push({ version: 'v2025.10', time: '2026-10-12 10:05', reporter: '李亮', status: '已报送', note: '上一版口径模板' })
  historyMap[t.code] = list
})
const historyList = computed(() => {
  if (!historyTarget.value) return []
  return historyMap[historyTarget.value.code] || []
})
function onRowHistory(row) {
  historyTarget.value = row
  historyOpen.value = true
}

/* ---- 数据填报 ---- */
const fillOpen = ref(false)
const fillTarget = ref(null)
const fillForm = reactive({
  period: '2026-11',
  totalKwh: 2134580,
  saveRate: 42.6,
  reporter: '张敏',
  cutoff: '2026-11-13',
  remark: ''
})

function beginFill(row) {
  fillTarget.value = row
  Object.assign(fillForm, {
    period: '2026-11',
    totalKwh: 2134580,
    saveRate: 42.6,
    reporter: reportParams.reporter,
    cutoff: reportParams.cutoff,
    remark: ''
  })
  fillOpen.value = true
}

function syncFillProgress(code, progress) {
  const f = fillEntries.value.find(x => x.code === code)
  if (f && f.progress < progress) f.progress = progress
  return f
}

function saveFillDraft() {
  const row = fillTarget.value
  if (!row) return
  row.status = '草稿'
  syncFillProgress(row.code, 50)
  if (!historyMap[row.code]) historyMap[row.code] = []
  historyMap[row.code].unshift({ version: 'v' + row.version + '-draft', time: nowText(), reporter: fillForm.reporter, status: '草稿', note: fillForm.remark || '保存草稿' })
  fillOpen.value = false
  ElMessage.success(`已保存 ${row.code} 填报草稿`)
}

function submitFill() {
  const row = fillTarget.value
  if (!row) return
  row.status = '已报送'
  syncFillProgress(row.code, 100)
  if (!historyMap[row.code]) historyMap[row.code] = []
  historyMap[row.code].unshift({ version: 'v' + row.version, time: nowText(), reporter: fillForm.reporter, status: '已报送', note: fillForm.remark || '提交报送' })
  fillOpen.value = false
  ElMessage.success(`模板 ${row.code} 已提交报送`)
}

function onRowFill(row) {
  beginFill(row)
}

function onContinueFill(f) {
  const t = templates.value.find(x => x.code === f.code)
  if (!t) {
    ElMessage.warning('未找到对应模板：' + f.code)
    return
  }
  if (!historyMap[f.code]) historyMap[f.code] = []
  beginFill(t)
}

/* ---- 下载模板 ---- */
function onRowDownload(row) {
  const rows = [
    ['模板编号', row.code, ''],
    ['模板名称', row.name, ''],
    ['报送单位', row.receiver, ''],
    ['报送周期', row.cycle, ''],
    ['截止日', row.deadline, ''],
    ['当前版本', 'v' + row.version, ''],
    ['状态', row.status, ''],
    ['月总用电量', 2134580, 'kWh'],
    ['综合节能率', 42.6, '%'],
    ['非照明占比', 3.8, '%'],
    ['综合线损率', 7.32, '%'],
    ['LED 照明占比', 96.4, '%']
  ]
  downloadCsv(`报送模板_${row.code}_v${row.version}`, ['字段', '内容', '单位'], rows)
  ElMessage.success(`模板 ${row.code} 已下载`)
}

/* ---- 查看已填 / 分享 ---- */
const filledOpen = ref(false)
const filledTarget = ref(null)
const FILLED_KWH = { 'ZJJ-001': 2134580, 'CG-003': 865400, 'ZJJ-005': 12863400, 'FGW-002': 25680000, 'YJ-007': 462000, 'TJJ-006': 1285000 }
const filledData = computed(() => {
  const f = filledTarget.value
  if (!f) return { totalKwh: 0, saveRate: 0 }
  return {
    totalKwh: FILLED_KWH[f.code] || 2134580,
    saveRate: f.code === 'ZJJ-005' ? 42.6 : 38.2
  }
})
function onViewFilled(f) {
  filledTarget.value = f
  filledOpen.value = true
}
async function onShareFill(f) {
  const link = `${location.origin}${location.pathname}#/energyCore/govReport?template=${encodeURIComponent(f.code)}`
  const ok = await copyText(link)
  if (ok) ElMessage.success(`分享链接已复制：${f.code}`)
  else ElMessageBox.alert(link, '分享链接', { confirmButtonText: '知道了' })
}

/* ---- 一键报送 ---- */
function onGovReportSubmit() {
  const pending = templates.value.filter(t => t.status !== '已报送')
  if (pending.length === 0) {
    ElMessage.info('当前所有模板均已报送，无需重复操作')
    return
  }
  const names = pending.map(t => t.code).join('、')
  ElMessageBox.confirm(`即将报送 ${pending.length} 个模板：${names}，确认提交？`, '一键报送', {
    confirmButtonText: '确认报送',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    pending.forEach(t => {
      t.status = '已报送'
      syncFillProgress(t.code, 100)
      if (!historyMap[t.code]) historyMap[t.code] = []
      historyMap[t.code].unshift({ version: 'v' + t.version, time: nowText(), reporter: reportParams.reporter, status: '已报送', note: '一键报送' })
    })
    ElMessage.success(`已报送 ${pending.length} 个模板（${names}）`)
  }).catch(() => {})
}

/* ---- 数据追溯查询 ---- */
const appliedTrace = reactive({ kw: '', month: '' })
const filteredTraceList = computed(() => {
  const kw = appliedTrace.kw.trim()
  const month = appliedTrace.month
  return traceList.value.filter(r =>
    (!kw || r.template.includes(kw) || r.field.includes(kw) || r.source.includes(kw) || r.method.includes(kw) || r.upstream.includes(kw)) &&
    (!month || r.lastCheck.startsWith(month))
  )
})
function onQueryTrace() {
  appliedTrace.kw = traceKw.value
  appliedTrace.month = traceMonth.value || ''
  ElMessage.success(`查询完成，共 ${filteredTraceList.value.length} 条追溯记录`)
}

/* ---- 版本对比 ---- */
const compareDone = ref(false)
function onExecuteCompare() {
  if (!diffTemplate.value) {
    ElMessage.warning('请先选择需要对比的模板')
    return
  }
  compareDone.value = true
  ElMessage.success(`已完成 ${diffTemplate.value} ${vFrom.value} → ${vTo.value} 对比，共 ${diffRows.value.length} 处差异`)
}
</script>

<style lang="scss" scoped>
.zg-energy-gov { padding: var(--zg-space-6); background: var(--zg-gradient-surface); min-height: calc(100vh - 120px); }
.zg-energy__head { display: flex; justify-content: space-between; align-items: center; padding-bottom: var(--zg-space-5); margin-bottom: var(--zg-space-4); border-bottom: 1px solid var(--zg-line-soft); }
.zg-energy__sigil { width: 44px; height: 44px; border-radius: var(--zg-radius-md); background: linear-gradient(135deg,#06b6d4,#6366f1); color: #fff; display: flex; align-items: center; justify-content: center; }
.zg-energy__sigil--violet { background: linear-gradient(135deg,#6366f1,#a855f7); }
.zg-energy__headline { display: flex; gap: var(--zg-space-3); align-items: center; }
.zg-energy__copy h1 { margin: 0; font-size: var(--zg-text-display-md); font-weight: 700; }
.zg-energy__copy p { margin: 2px 0 0; font-size: var(--zg-text-body-sm); color: var(--zg-ink-tertiary); }
.zg-energy__tabs { background: var(--zg-surface-card); border: 1px solid var(--zg-line-soft); border-radius: var(--zg-radius-lg); padding: var(--zg-space-4); }
.zg-formula { font-size: 12px; color: var(--zg-ink-secondary); background: var(--zg-surface-muted); padding: 2px 6px; border-radius: 4px; }

/* Drawer timeline */
.zg-trace h4 { margin: 0 0 var(--zg-space-3); font-size: var(--zg-text-body); font-weight: 600; }
.zg-trace-item { padding: 8px 12px; background: var(--zg-surface-muted); border-radius: var(--zg-radius-md); }
.zg-trace-head { display: flex; gap: 6px; align-items: center; margin-bottom: 6px; font-size: 13px; font-weight: 600; color: var(--zg-ink-primary); }
.zg-trace-kv { display: flex; justify-content: space-between; font-size: 12px; padding: 2px 0; .k { color: var(--zg-ink-tertiary); } .v { color: var(--zg-ink-primary); font-weight: 600; } }

/* 填报入口卡片 */
.zg-energy__fill-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--zg-space-4); }
.zg-energy__fill-card { border: 1px solid var(--zg-line-soft); border-radius: var(--zg-radius-md); padding: var(--zg-space-4); background: #fff; }
.zg-energy__fill-head { display: flex; gap: var(--zg-space-3); margin-bottom: var(--zg-space-3); }
.zg-energy__fill-icon { width: 38px; height: 38px; border-radius: var(--zg-radius-md); display: flex; align-items: center; justify-content: center; color: #fff; flex-shrink: 0; }
.zg-energy__fill-code { font-size: 12px; color: var(--zg-ink-tertiary); font-family: var(--zg-font-mono); }
.zg-energy__fill-name { font-size: 14px; font-weight: 600; margin-top: 2px; }
.zg-energy__fill-body { margin-bottom: var(--zg-space-3); }
.zg-energy__fill-lbl { font-size: 12px; color: var(--zg-ink-tertiary); margin-bottom: 4px; display: block; }
.zg-energy__fill-meta { display: flex; justify-content: space-between; font-size: 12px; color: var(--zg-ink-tertiary); margin-top: 6px; }
.zg-energy__fill-cta { display: flex; gap: 8px; }

/* 版本对比 */
.zg-energy__diff { margin-top: var(--zg-space-3); }
.zg-energy__diff h4 { margin: 0 0 var(--zg-space-3); font-size: var(--zg-text-body); font-weight: 600; }
.zg-energy__diff-summary { display: flex; gap: var(--zg-space-3); margin-bottom: var(--zg-space-3); }
</style>
