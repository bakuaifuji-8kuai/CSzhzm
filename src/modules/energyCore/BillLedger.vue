<!-- 力唯中天数智照明 · 能耗专项 · BillLedger 供电局计量与账单 -->
<template>
  <section class="zg-energy-bill">
    <header class="zg-energy__head">
      <div class="zg-energy__headline">
        <div class="zg-energy__sigil zg-energy__sigil--emerald"><el-icon :size="22"><Coin /></el-icon></div>
        <div class="zg-energy__copy">
          <h1>供电局计量与账单</h1>
          <p>公表 · 分表 · OCR 识别 / 直连 / Excel 导入 · 账单审核全链路</p>
        </div>
      </div>
      <div class="zg-energy__cta">
        <el-upload
          :auto-upload="false"
          :show-file-list="false"
          :on-change="handleFileChange"
          accept=".pdf,.xlsx,.xls,.csv"
        >
          <el-button type="primary" :icon="Upload" :loading="importLoading">
            导入账单
          </el-button>
        </el-upload>
        <el-upload
          :auto-upload="false"
          :show-file-list="false"
          :on-change="handleOcrFile"
          accept=".pdf,.png,.jpg,.jpeg"
        >
          <el-button :icon="Camera" :loading="ocrRunning">OCR 识别</el-button>
        </el-upload>
        <el-button :icon="Download" @click="onExportBills">导出账单</el-button>
      </div>
    </header>

    <!-- 指标卡 -->
    <div class="zg-metrics">
      <div v-for="m in metrics" :key="m.label" class="zg-metrics__cell">
        <span class="zg-metrics__icon" :style="{ background: m.bg }"><el-icon :size="18"><component :is="m.icon" /></el-icon></span>
        <div class="zg-metrics__body">
          <div class="zg-metrics__num">{{ m.value }}</div>
          <div class="zg-metrics__lbl">{{ m.label }}</div>
        </div>
      </div>
    </div>

    <div class="zg-energy__main">
      <!-- 过滤 -->
      <div class="zg-filterband zg-filterband--tight mb-3">
        <el-select v-model="filter.type" placeholder="公/分表" style="width:120px" clearable>
          <el-option label="公表" value="公表" />
          <el-option label="分表" value="分表" />
        </el-select>
        <el-select v-model="filter.source" placeholder="采集方式" style="width:140px" clearable>
          <el-option label="OCR 识别" value="OCR" />
          <el-option label="直连采集" value="直连" />
          <el-option label="Excel 导入" value="导入" />
        </el-select>
        <el-select v-model="filter.status" placeholder="审核状态" style="width:140px" clearable>
          <el-option label="已审核" value="已审核" />
          <el-option label="待审核" value="待审核" />
          <el-option label="异常" value="异常" />
        </el-select>
        <el-date-picker v-model="filter.month" type="month" placeholder="计费月" value-format="YYYY-MM" style="width:150px" />
        <el-input v-model="filter.keyword" placeholder="账单号 / 仪表" :prefix-icon="Search" style="width:200px" clearable />
        <el-button type="primary" :icon="Search" size="small" @click="onQueryBills">查询</el-button>
      </div>

      <el-table :data="filteredBills" stripe size="small" height="540">
        <el-table-column prop="billNo" label="账单号" width="170" fixed="left" />
        <el-table-column prop="meter" label="计量仪表" width="180" />
        <el-table-column prop="kind" label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="row.kind === '公表' ? '' : 'info'" size="small" effect="plain">{{ row.kind }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="month" label="计费月" width="110" />
        <el-table-column prop="peak" label="峰 kWh" width="100" align="right">
          <template #default="{ row }"><span class="font-mono">{{ row.peak.toLocaleString() }}</span></template>
        </el-table-column>
        <el-table-column prop="flat" label="平 kWh" width="100" align="right">
          <template #default="{ row }"><span class="font-mono">{{ row.flat.toLocaleString() }}</span></template>
        </el-table-column>
        <el-table-column prop="valley" label="谷 kWh" width="100" align="right">
          <template #default="{ row }"><span class="font-mono">{{ row.valley.toLocaleString() }}</span></template>
        </el-table-column>
        <el-table-column prop="amount" label="总金额 ¥" width="130" align="right">
          <template #default="{ row }"><span class="font-mono font-semibold text-slate-800">{{ row.amount.toLocaleString() }}</span></template>
        </el-table-column>
        <el-table-column prop="source" label="采集方式" width="110">
          <template #default="{ row }">
            <el-tag :type="row.source === 'OCR' ? 'warning' : row.source === '直连' ? 'success' : 'info'" effect="light" size="small">
              {{ row.source === 'OCR' ? 'OCR 识别' : row.source === '直连' ? '直连采集' : 'Excel 导入' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '已审核' ? 'success' : row.status === '待审核' ? 'warning' : 'danger'" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reviewer" label="审核人" width="90" />
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="onBillDetail(row)">详情</el-button>
            <el-button v-if="row.status === '待审核'" link type="primary" size="small" @click="onBillAudit(row)">审核</el-button>
            <el-button link type="primary" size="small" @click="onBillPdf(row)">PDF</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 导入预览弹窗 -->
    <el-dialog
      v-model="previewOpen"
      title="账单导入预览"
      width="960px"
      destroy-on-close
    >
      <div v-if="previewError" class="zg-import__error">
        <el-alert :title="previewError" type="error" show-icon :closable="false" />
      </div>
      <div v-else>
        <el-alert
          type="info"
          show-icon
          :closable="false"
          style="margin-bottom:16px"
        >
          <template #title>
            已识别 <b>{{ previewBills.length }}</b> 条账单（{{ previewFormat }}）。请核对字段，确认无误后点「确认导入」。
            解析失败的字段可以直接在表格里手改。
          </template>
        </el-alert>
        <el-table :data="previewBills" border size="small" height="360">
          <el-table-column label="电表/仪表" width="180">
            <template #default="{ row }">
              <el-input v-model="row.meter" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="月份" width="110">
            <template #default="{ row }">
              <el-input v-model="row.month" size="small" placeholder="YYYY-MM" />
            </template>
          </el-table-column>
          <el-table-column label="峰 kWh" width="110" align="right">
            <template #default="{ row }">
              <el-input-number v-model="row.peak" size="small" :min="0" :controls="false" style="width:100%" />
            </template>
          </el-table-column>
          <el-table-column label="平 kWh" width="110" align="right">
            <template #default="{ row }">
              <el-input-number v-model="row.flat" size="small" :min="0" :controls="false" style="width:100%" />
            </template>
          </el-table-column>
          <el-table-column label="谷 kWh" width="110" align="right">
            <template #default="{ row }">
              <el-input-number v-model="row.valley" size="small" :min="0" :controls="false" style="width:100%" />
            </template>
          </el-table-column>
          <el-table-column label="金额 ¥" width="130" align="right">
            <template #default="{ row }">
              <el-input-number v-model="row.amount" size="small" :min="0" :controls="false" :precision="2" style="width:100%" />
            </template>
          </el-table-column>
          <el-table-column label="类型" width="90">
            <template #default="{ row }">
              <el-select v-model="row.kind" size="small" style="width:100%">
                <el-option label="公表" value="公表" />
                <el-option label="分表" value="分表" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="删除" width="70" fixed="right">
            <template #default="{ $index }">
              <el-button link type="danger" size="small" @click="previewBills.splice($index, 1)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <template #footer>
        <el-button @click="previewOpen = false">取消</el-button>
        <el-button
          type="primary"
          :disabled="previewBills.length === 0"
          :loading="importing"
          @click="confirmImport"
        >
          确认导入（{{ previewBills.length }} 条）
        </el-button>
      </template>
    </el-dialog>

    <!-- 账单详情弹窗 -->
    <el-dialog v-model="detailOpen" :title="'账单详情 · ' + (detailBill?.billNo || '')" width="720px" destroy-on-close>
      <template v-if="detailBill">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="账单号">{{ detailBill.billNo }}</el-descriptions-item>
          <el-descriptions-item label="计量仪表">{{ detailBill.meter }}</el-descriptions-item>
          <el-descriptions-item label="类型">
            <el-tag :type="detailBill.kind === '公表' ? '' : 'info'" size="small" effect="plain">{{ detailBill.kind }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="计费月">{{ detailBill.month }}</el-descriptions-item>
          <el-descriptions-item label="峰电量">{{ detailBill.peak.toLocaleString() }} kWh</el-descriptions-item>
          <el-descriptions-item label="平电量">{{ detailBill.flat.toLocaleString() }} kWh</el-descriptions-item>
          <el-descriptions-item label="谷电量">{{ detailBill.valley.toLocaleString() }} kWh</el-descriptions-item>
          <el-descriptions-item label="合计电量">{{ detailBillTotal.toLocaleString() }} kWh</el-descriptions-item>
          <el-descriptions-item label="总金额">¥ {{ detailBill.amount.toLocaleString() }}</el-descriptions-item>
          <el-descriptions-item label="综合均价">¥ {{ (detailBill.amount / Math.max(detailBillTotal, 1)).toFixed(3) }} /kWh</el-descriptions-item>
          <el-descriptions-item label="采集方式">
            {{ detailBill.source === 'OCR' ? 'OCR 识别' : detailBill.source === '直连' ? '直连采集' : 'Excel 导入' }}
          </el-descriptions-item>
          <el-descriptions-item label="审核状态">
            <el-tag :type="detailBill.status === '已审核' ? 'success' : detailBill.status === '待审核' ? 'warning' : 'danger'" size="small">{{ detailBill.status }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="审核人">{{ detailBill.reviewer || '—' }}</el-descriptions-item>
          <el-descriptions-item label="峰平谷占比">
            峰 {{ Math.round(detailBill.peak / Math.max(detailBillTotal, 1) * 100) }}% / 平 {{ Math.round(detailBill.flat / Math.max(detailBillTotal, 1) * 100) }}% / 谷 {{ Math.round(detailBill.valley / Math.max(detailBillTotal, 1) * 100) }}%
          </el-descriptions-item>
        </el-descriptions>
      </template>
      <template #footer>
        <el-button @click="detailOpen = false">关闭</el-button>
        <el-button :icon="Download" @click="onBillPdf(detailBill)">导出 PDF</el-button>
        <el-button v-if="detailBill && detailBill.status === '待审核'" type="primary" @click="onBillAudit(detailBill)">审核通过</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Coin, Download, Upload, Camera, Search, Document, Box, TrendCharts, Warning, CircleCheck } from "@element-plus/icons-vue"
import { importBillFile } from '@/utils/billParser.js'
import { downloadCsv, printHtml } from './energyExport.js'

const metrics = ref([
  { label: '本月账单', value: '84', icon: Document, bg: 'linear-gradient(135deg,#10b981,#34d399)' },
  { label: '峰平谷总量', value: '2,386,450', icon: TrendCharts, bg: 'linear-gradient(135deg,#06b6d4,#22d3ee)' },
  { label: '本月总额 ¥', value: '1,720,180', icon: Box, bg: 'linear-gradient(135deg,#f59e0b,#fbbf24)' },
  { label: '待审核', value: '6', icon: Warning, bg: 'linear-gradient(135deg,#ef4444,#f87171)' }
])

const filter = reactive({ type: '', source: '', status: '', month: '', keyword: '' })
const ocrRunning = ref(false)
const importLoading = ref(false)
const importing = ref(false)

/* ---- 导入预览状态 ---- */
const previewOpen = ref(false)
const previewBills = ref([])
const previewError = ref('')
const previewFormat = ref('')

/* ---- 账单数据 ---- */

const bills = ref([
  { billNo: 'ELEC-2026-11-0001', meter: '先导路公表 DTSD341 #A001', kind: '公表', month: '2026-10', peak: 18520, flat: 24680, valley: 11820, amount: 35420, source: '直连', status: '已审核', reviewer: '张敏' },
  { billNo: 'ELEC-2026-11-0002', meter: '麓谷箱变 3 公表', kind: '公表', month: '2026-10', peak: 42150, flat: 58320, valley: 28640, amount: 83210, source: '直连', status: '已审核', reviewer: '李亮' },
  { billNo: 'ELEC-2026-11-0003', meter: '梅溪湖箱变 4 公表', kind: '公表', month: '2026-10', peak: 29680, flat: 41250, valley: 19860, amount: 58640, source: 'OCR', status: '已审核', reviewer: '张敏' },
  { billNo: 'ELEC-2026-11-0004', meter: '岳麓箱变 5 公表', kind: '公表', month: '2026-10', peak: 24820, flat: 33860, valley: 16240, amount: 48520, source: '直连', status: '待审核', reviewer: '' },
  { billNo: 'ELEC-2026-11-0005', meter: '望城区公表 W-001', kind: '公表', month: '2026-10', peak: 15260, flat: 20840, valley: 9820, amount: 29680, source: '导入', status: '已审核', reviewer: '王芳' },
  { billNo: 'ELEC-2026-11-0006', meter: '先导路 L1-003 分表', kind: '分表', month: '2026-10', peak: 8620, flat: 11480, valley: 5420, amount: 16520, source: '直连', status: '已审核', reviewer: '张敏' },
  { billNo: 'ELEC-2026-11-0007', meter: '麓谷 L3-007 分表', kind: '分表', month: '2026-10', peak: 6140, flat: 8260, valley: 3920, amount: 11840, source: 'OCR', status: '已审核', reviewer: '李亮' },
  { billNo: 'ELEC-2026-11-0008', meter: '梅溪湖 L4-006 分表', kind: '分表', month: '2026-10', peak: 5280, flat: 7120, valley: 3380, amount: 10210, source: '直连', status: '已审核', reviewer: '张敏' },
  { billNo: 'ELEC-2026-11-0009', meter: '岳麓 L5-012 分表', kind: '分表', month: '2026-10', peak: 4820, flat: 6480, valley: 3020, amount: 9260, source: '直连', status: '异常', reviewer: '王芳' },
  { billNo: 'ELEC-2026-11-0010', meter: '先导路 L2-004 分表', kind: '分表', month: '2026-10', peak: 3920, flat: 5260, valley: 2460, amount: 7520, source: '导入', status: '已审核', reviewer: '张敏' },
  { billNo: 'ELEC-2026-11-0011', meter: '高新区 G-004 公表', kind: '公表', month: '2026-10', peak: 8640, flat: 11520, valley: 5480, amount: 16580, source: 'OCR', status: '待审核', reviewer: '' },
  { billNo: 'ELEC-2026-11-0012', meter: '雨花区 Y-002 公表', kind: '公表', month: '2026-10', peak: 12680, flat: 16820, valley: 8120, amount: 24360, source: '直连', status: '已审核', reviewer: '李亮' },
  { billNo: 'ELEC-2026-11-0013', meter: '开福区 K-003 公表', kind: '公表', month: '2026-10', peak: 9820, flat: 13120, valley: 6240, amount: 18940, source: '直连', status: '已审核', reviewer: '张敏' },
  { billNo: 'ELEC-2026-11-0014', meter: '先导路 L1-016 分表', kind: '分表', month: '2026-10', peak: 3480, flat: 4620, valley: 2160, amount: 6580, source: 'OCR', status: '待审核', reviewer: '' },
  { billNo: 'ELEC-2026-11-0015', meter: '麓谷 L3-020 分表', kind: '分表', month: '2026-10', peak: 3120, flat: 4160, valley: 1940, amount: 5920, source: '直连', status: '已审核', reviewer: '李亮' }
])

const filteredBills = computed(() => bills.value.filter(b =>
  (!filter.type || b.kind === filter.type) &&
  (!filter.source || b.source === filter.source) &&
  (!filter.status || b.status === filter.status) &&
  (!filter.month || b.month === filter.month) &&
  (!filter.keyword || b.billNo.includes(filter.keyword) || b.meter.includes(filter.keyword))
))

/* ---- 账单详情 ---- */
const detailOpen = ref(false)
const detailBill = ref(null)
const detailBillTotal = computed(() => {
  const b = detailBill.value
  return b ? b.peak + b.flat + b.valley : 0
})

function onQueryBills() {
  ElMessage.success(`查询完成，共 ${filteredBills.value.length} 条账单`)
}

function onBillDetail(row) {
  detailBill.value = row
  detailOpen.value = true
}

function onBillAudit(row) {
  if (!row) return
  // 审核：状态变已审核
  row.status = '已审核'
  row.reviewer = row.reviewer || '当前用户'
  ElMessage.success(`账单 ${row.billNo} 已审核通过`)
}

function onBillPdf(row) {
  if (!row) return
  const total = row.peak + row.flat + row.valley
  const html = `
    <h1>供电局电费账单</h1>
    <div class="sub">账单号：${row.billNo} · 计费月：${row.month}</div>
    <div class="kv">
      <div><b>计量仪表</b><span>${row.meter}</span></div>
      <div><b>类型</b><span>${row.kind}</span></div>
      <div><b>采集方式</b><span>${row.source === 'OCR' ? 'OCR 识别' : row.source === '直连' ? '直连采集' : 'Excel 导入'}</span></div>
      <div><b>审核状态</b><span>${row.status}</span></div>
      <div><b>审核人</b><span>${row.reviewer || '—'}</span></div>
      <div><b>审核时间</b><span>${new Date().toLocaleDateString('zh-CN')}</span></div>
    </div>
    <h2>峰平谷电量明细</h2>
    <table>
      <thead><tr><th>时段</th><th>电量 (kWh)</th><th>占比</th></tr></thead>
      <tbody>
        <tr><td>峰段</td><td>${row.peak.toLocaleString()}</td><td>${(row.peak / Math.max(total, 1) * 100).toFixed(1)}%</td></tr>
        <tr><td>平段</td><td>${row.flat.toLocaleString()}</td><td>${(row.flat / Math.max(total, 1) * 100).toFixed(1)}%</td></tr>
        <tr><td>谷段</td><td>${row.valley.toLocaleString()}</td><td>${(row.valley / Math.max(total, 1) * 100).toFixed(1)}%</td></tr>
        <tr><td><b>合计</b></td><td><b>${total.toLocaleString()}</b></td><td>100%</td></tr>
      </tbody>
    </table>
    <h2>费用汇总</h2>
    <table>
      <tbody>
        <tr><th>应付总金额</th><td><b>¥ ${row.amount.toLocaleString()}</b></td></tr>
        <tr><th>综合均价</th><td>¥ ${(row.amount / Math.max(total, 1)).toFixed(3)} /kWh</td></tr>
      </tbody>
    </table>
    <div class="foot"><span>力唯中天数智照明 · 能耗专项</span><span>打印时间：${new Date().toLocaleString('zh-CN')}</span></div>
  `
  const ok = printHtml(`账单 ${row.billNo}`, html)
  if (ok) ElMessage.success('已生成 PDF 打印预览，可在打印对话框中另存为 PDF')
  else ElMessage.warning('浏览器拦截了打印窗口，请允许弹窗后重试')
}

function onExportBills() {
  const list = filteredBills.value
  if (list.length === 0) {
    ElMessage.warning('当前筛选条件下没有可导出的账单')
    return
  }
  downloadCsv(
    `供电局账单_${new Date().toISOString().slice(0, 10)}`,
    ['账单号', '计量仪表', '类型', '计费月', '峰 kWh', '平 kWh', '谷 kWh', '总金额 ¥', '采集方式', '审核状态', '审核人'],
    list.map(b => [b.billNo, b.meter, b.kind, b.month, b.peak, b.flat, b.valley, b.amount, b.source, b.status, b.reviewer || ''])
  )
  ElMessage.success(`已导出 ${list.length} 条账单`)
}

/* ---- OCR 识别 ---- */
async function handleOcrFile(file) {
  if (ocrRunning.value) return
  ocrRunning.value = true
  previewError.value = ''
  previewBills.value = []
  previewFormat.value = ''
  try {
    const raw = file.raw
    const name = (raw?.name || '').toLowerCase()
    if (name.endsWith('.pdf')) {
      const result = await importBillFile(raw)
      if (!result.success) {
        previewError.value = result.error
      } else {
        previewBills.value = result.data
        previewFormat.value = 'OCR（PDF）文件'
        if (previewBills.value.length === 0) previewError.value = '未从 PDF 中识别到有效的峰平谷电量数据'
      }
    } else {
      // 图片识别：演示环境生成一条可编辑的识别结果
      await new Promise(r => setTimeout(r, 900))
      const month = new Date().toISOString().slice(0, 7)
      const peak = 12800
      const flat = 16800
      const valley = 8200
      previewBills.value = [{
        billNo: 'ELEC-OCR-' + String(Date.now()).slice(-6),
        meter: (raw?.name || '图片识别仪表').replace(/\.(png|jpe?g)$/i, ''),
        kind: '公表',
        month,
        peak,
        flat,
        valley,
        amount: Math.round(peak * 0.98 + flat * 0.65 + valley * 0.46),
        source: 'OCR',
        status: '待审核',
        reviewer: ''
      }]
      previewFormat.value = 'OCR（图片）文件'
    }
    previewOpen.value = true
  } catch (e) {
    previewError.value = 'OCR 识别异常：' + (e?.message || String(e))
    previewOpen.value = true
  } finally {
    ocrRunning.value = false
  }
}

/* ---- 导入核心 ---- */
async function handleFileChange(file) {
  importLoading.value = true
  previewError.value = ''
  previewBills.value = []
  previewFormat.value = ''
  try {
    const result = await importBillFile(file.raw)
    if (!result.success) {
      previewError.value = result.error
      previewOpen.value = true
      return
    }
    previewBills.value = result.data
    previewFormat.value = result.format + ' 文件'
    if (previewBills.value.length === 0) {
      previewError.value = '未从文件中识别到有效的峰平谷电量数据。请确认文件内容包含"高峰/低谷/平时段"或类似字段。'
    }
    previewOpen.value = true
  } catch (e) {
    previewError.value = '文件解析异常：' + (e?.message || String(e))
    previewOpen.value = true
  } finally {
    importLoading.value = false
  }
}

async function confirmImport() {
  if (previewBills.value.length === 0) return
  importing.value = true
  try {
    // 去重 + 校验：必须有峰谷平之一
    const toImport = previewBills.value.filter(b =>
      (b.peak + b.flat + b.valley) > 0
    )
    if (toImport.length === 0) {
      ElMessage.warning('筛选后没有有效的账单（峰谷平电量不能全为 0）')
      return
    }

    // 生成账单号 + 入库
    const existingIds = new Set(bills.value.map(b => b.billNo))
    let newCount = 0
    for (const bill of toImport) {
      let no = bill.billNo
      // 避免重复
      while (existingIds.has(no)) {
        no = no + '-' + (newCount++).toString().padStart(2, '0')
      }
      bill.billNo = no
      bill.source = (previewFormat.value.includes('OCR') || previewFormat.value.includes('PDF')) ? 'OCR' : '导入'
      bill.status = '待审核'
      bills.value.unshift(bill)
      existingIds.add(no)
    }

    ElMessage.success(`成功导入 ${toImport.length} 条账单，请尽快审核`)
    previewOpen.value = false
    previewBills.value = []
  } finally {
    importing.value = false
  }
}
</script>

<style lang="scss" scoped>
.zg-energy-bill { padding: var(--zg-space-6); background: var(--zg-gradient-surface); min-height: calc(100vh - 120px); }
.zg-energy__head { display: flex; justify-content: space-between; align-items: center; padding-bottom: var(--zg-space-5); margin-bottom: var(--zg-space-4); border-bottom: 1px solid var(--zg-line-soft); }
.zg-energy__sigil { width: 44px; height: 44px; border-radius: var(--zg-radius-md); background: linear-gradient(135deg,#06b6d4,#6366f1); color: #fff; display: flex; align-items: center; justify-content: center; }
.zg-energy__sigil--emerald { background: linear-gradient(135deg,#10b981,#06b6d4); }
.zg-energy__headline { display: flex; gap: var(--zg-space-3); align-items: center; }
.zg-energy__copy h1 { margin: 0; font-size: var(--zg-text-display-md); font-weight: 700; }
.zg-energy__copy p { margin: 2px 0 0; font-size: var(--zg-text-body-sm); color: var(--zg-ink-tertiary); }

.zg-metrics { display: grid; grid-template-columns: repeat(4,1fr); gap: var(--zg-space-4); margin-bottom: var(--zg-space-5); }
.zg-metrics__cell { display: flex; gap: var(--zg-space-3); padding: var(--zg-space-4); background: var(--zg-surface-card); border: 1px solid var(--zg-line-soft); border-radius: var(--zg-radius-lg); box-shadow: var(--zg-shadow-card); }
.zg-metrics__icon { width: 42px; height: 42px; border-radius: var(--zg-radius-md); display: flex; align-items: center; justify-content: center; color: #fff; flex-shrink: 0; }
.zg-metrics__num { font-size: 22px; font-weight: 800; font-family: var(--zg-font-mono); }
.zg-metrics__lbl { font-size: 12px; color: var(--zg-ink-tertiary); margin-top: 2px; }

.zg-energy__main { background: var(--zg-surface-card); border: 1px solid var(--zg-line-soft); border-radius: var(--zg-radius-lg); padding: var(--zg-space-4); }
.mb-3 { margin-bottom: var(--zg-space-3); }
.zg-spinner { display: inline-block; width: 12px; height: 12px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; margin-left: 6px; animation: spin 0.8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.zg-import__error { padding: 4px 0; }
</style>
