<!-- 力唯中天数智照明 · 能耗专项 · ReportCenter 能耗报表中心 -->
<template>
  <section class="zg-energy-report">
    <header class="zg-energy__head">
      <div class="zg-energy__headline">
        <div class="zg-energy__sigil"><el-icon :size="22"><Coin /></el-icon></div>
        <div class="zg-energy__copy">
          <h1>能耗报表中心</h1>
          <p>日报 / 月报 / 年报 / 自定义 —— 多维度导出 · 定时生成 · 政府报送衔接</p>
        </div>
      </div>
      <div class="zg-energy__cta">
        <el-button type="primary" :icon="Plus" @click="onCreateCustomReport">新建自定义报表</el-button>
        <el-button :icon="Star" @click="openSchedule">定时任务配置</el-button>
      </div>
    </header>

    <!-- 筛选工具栏 -->
    <div class="zg-filterband">
      <el-select v-model="filter.period" placeholder="报表周期" style="width:140px">
        <el-option label="日报" value="日报" />
        <el-option label="月报" value="月报" />
        <el-option label="年报" value="年报" />
        <el-option label="自定义" value="自定义" />
      </el-select>
      <el-select v-model="filter.dim" placeholder="统计维度" style="width:160px">
        <el-option v-for="d in ['区域','路段','箱变','回路','灯具','权属单位']" :key="d" :label="d" :value="d" />
      </el-select>
      <el-date-picker v-model="filter.range" type="daterange" range-separator="至" start-placeholder="开始" end-placeholder="结束" value-format="YYYY-MM-DD" style="width:260px" />
      <el-input v-model="filter.keyword" placeholder="搜索报表名称" :prefix-icon="Search" style="width:220px" clearable />
      <el-button type="primary" :icon="Search" @click="onQueryReports">查询</el-button>
    </div>

    <!-- 报表列表：Tab 切换周期 -->
    <el-tabs v-model="activePeriod" type="border-card" class="zg-energy__tabs">
      <el-tab-pane label="全部" name="all" />
      <el-tab-pane label="日报" name="日报" />
      <el-tab-pane label="月报" name="月报" />
      <el-tab-pane label="年报" name="年报" />
      <el-tab-pane label="自定义" name="自定义" />
    </el-tabs>

    <el-table :data="displayReports" stripe size="small" height="520">
      <el-table-column prop="name" label="报表名称" width="280">
        <template #default="{ row }">
          <div class="flex items-center gap-2">
            <el-icon class="text-cyan-500"><Document /></el-icon>
            <span class="font-semibold">{{ row.name }}</span>
            <el-tag v-if="row.period !== '自定义'" size="small" effect="plain" :type="periodColor(row.period)">{{ row.period }}</el-tag>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="dim" label="维度" width="110">
        <template #default="{ row }"><el-tag size="small" effect="plain">{{ row.dim }}</el-tag></template>
      </el-table-column>
      <el-table-column prop="range" label="时间范围" width="170" />
      <el-table-column prop="size" label="数据量" width="120">
        <template #default="{ row }"><span class="font-mono text-sm">{{ row.size }}</span></template>
      </el-table-column>
      <el-table-column prop="generator" label="生成方式" width="120">
        <template #default="{ row }">
          <el-tag v-if="row.generator === '定时'" type="success" effect="light" size="small">⟳ 定时</el-tag>
          <el-tag v-else type="info" effect="light" size="small">手动</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="owner" label="创建人" width="100" />
      <el-table-column prop="time" label="生成时间" width="170" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === '已生成'" type="success" size="small">{{ row.status }}</el-tag>
          <el-tag v-else-if="row.status === '生成中'" type="warning" size="small">{{ row.status }}</el-tag>
          <el-tag v-else type="danger" size="small">{{ row.status }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" :icon="Monitor" @click="onPreview(row)">预览</el-button>
          <el-button link type="primary" size="small" :icon="Download" @click="onExportExcel(row)">Excel</el-button>
          <el-button link type="primary" size="small" :icon="Download" @click="onExportPdf(row)">PDF</el-button>
          <el-button link type="primary" size="small" :icon="Share" @click="onShare(row)">分享</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 报表预览弹窗 -->
    <el-dialog v-model="previewOpen" :title="'报表预览 · ' + (previewReport?.name || '')" width="820px" destroy-on-close>
      <template v-if="previewReport">
        <el-descriptions :column="3" border style="margin-bottom:14px">
          <el-descriptions-item label="周期">{{ previewReport.period }}</el-descriptions-item>
          <el-descriptions-item label="维度">{{ previewReport.dim }}</el-descriptions-item>
          <el-descriptions-item label="时间范围">{{ previewReport.range }}</el-descriptions-item>
          <el-descriptions-item label="数据量">{{ previewReport.size }}</el-descriptions-item>
          <el-descriptions-item label="生成方式">{{ previewReport.generator }}</el-descriptions-item>
          <el-descriptions-item label="生成时间">{{ previewReport.time }}</el-descriptions-item>
        </el-descriptions>
        <el-table :data="previewRows" border size="small" height="320">
          <el-table-column prop="name" :label="previewReport.dim" />
          <el-table-column prop="kwh" label="用电量 kWh" align="right">
            <template #default="{ row }"><span class="font-mono">{{ row.kwh.toLocaleString() }}</span></template>
          </el-table-column>
          <el-table-column prop="yoy" label="同比" width="100" align="right" />
          <el-table-column prop="ratio" label="占比" width="100" align="right" />
        </el-table>
      </template>
      <template #footer>
        <el-button @click="previewOpen = false">关闭</el-button>
        <el-button :icon="Download" @click="onExportExcel(previewReport)">导出 Excel</el-button>
        <el-button type="primary" :icon="Download" @click="onExportPdf(previewReport)">导出 PDF</el-button>
      </template>
    </el-dialog>

    <!-- 定时任务配置弹窗 -->
    <el-dialog v-model="scheduleOpen" title="定时任务配置" width="560px" destroy-on-close>
      <el-alert type="info" :closable="false" show-icon style="margin-bottom:14px">
        <template #title>
          当前配置：{{ schedule.enabled ? '已启用' : '已停用' }} · {{ schedule.freq }} {{ schedule.time }} 自动生成 {{ schedule.targets.join(' / ') || '—' }}
        </template>
      </el-alert>
      <el-form label-width="100px">
        <el-form-item label="启用定时">
          <el-switch v-model="schedule.enabled" />
        </el-form-item>
        <el-form-item label="生成频率">
          <el-select v-model="schedule.freq" style="width:100%">
            <el-option label="每日" value="每日" />
            <el-option label="每周一" value="每周一" />
            <el-option label="每月 1 日" value="每月 1 日" />
          </el-select>
        </el-form-item>
        <el-form-item label="执行时间">
          <el-select v-model="schedule.time" style="width:100%">
            <el-option v-for="t in ['06:00','08:00','12:00','18:00','22:00']" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="生成报表">
          <el-checkbox-group v-model="schedule.targets">
            <el-checkbox label="日报" value="日报" />
            <el-checkbox label="月报" value="月报" />
            <el-checkbox label="年报" value="年报" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="通知方式">
          <el-select v-model="schedule.notify" style="width:100%">
            <el-option label="站内信" value="站内信" />
            <el-option label="邮件" value="邮件" />
            <el-option label="站内信 + 邮件" value="站内信 + 邮件" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="scheduleOpen = false">取消</el-button>
        <el-button type="primary" @click="saveSchedule">保存配置</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Coin, Document, Download, Plus, Star, Search, Monitor, Share } from "@element-plus/icons-vue"
import { downloadCsv, printHtml, copyText, nowText } from './energyExport.js'

function periodColor(p) {
  return p === '日报' ? 'info' : p === '月报' ? '' : p === '年报' ? 'warning' : 'success'
}

const activePeriod = ref('all')
const filter = reactive({ period: '', dim: '', range: null, keyword: '' })

const reports = ref([
  { name: '先导区 11月能耗月报', period: '月报', dim: '区域', range: '2026-11-01 ~ 2026-11-14', size: '1.2万行', generator: '定时', owner: '张敏', time: '2026-11-14 08:02', status: '已生成' },
  { name: '麓谷产业园 周度能耗简报', period: '日报', dim: '路段', range: '2026-11-07 ~ 2026-11-13', size: '3,210 行', generator: '定时', owner: '李亮', time: '2026-11-14 08:01', status: '已生成' },
  { name: '梅溪湖环湖路 10月线损分析', period: '月报', dim: '回路', range: '2026-10-01 ~ 2026-10-31', size: '6,840 行', generator: '手动', owner: '王芳', time: '2026-11-03 16:22', status: '已生成' },
  { name: '2025 年度全域能耗年报', period: '年报', dim: '区域', range: '2025-01-01 ~ 2025-12-31', size: '15.6万行', generator: '手动', owner: '运营中心', time: '2026-01-15 10:30', status: '已生成' },
  { name: '今日箱变实时用电日报', period: '日报', dim: '箱变', range: '2026-11-13', size: '986 行', generator: '定时', owner: '系统', time: '2026-11-14 00:05', status: '已生成' },
  { name: 'LED 灯具能耗对比分析（2026H1）', period: '自定义', dim: '灯具', range: '2026-01-01 ~ 2026-06-30', size: '8,210 行', generator: '手动', owner: '赵工', time: '2026-07-08 11:18', status: '已生成' },
  { name: '岳麓区 三季度节能专项报表', period: '月报', dim: '路段', range: '2026-07 ~ 2026-09', size: '4,520 行', generator: '手动', owner: '岳麓城管', time: '2026-10-12 15:40', status: '已生成' },
  { name: '非照明点位月度耗电排行', period: '月报', dim: '权属单位', range: '2026-10-01 ~ 2026-10-31', size: '268 行', generator: '定时', owner: '运营中心', time: '2026-11-02 08:00', status: '已生成' },
  { name: '2026 年 11 月政府能耗报送模板', period: '自定义', dim: '区域', range: '2026-11', size: '1,240 行', generator: '定时', owner: '系统', time: '2026-11-14 06:00', status: '生成中' },
  { name: '异常用电 AI 识别 · 10月汇总', period: '月报', dim: '回路', range: '2026-10-01 ~ 2026-10-31', size: '326 行', generator: '手动', owner: 'AI 运维', time: '2026-11-05 09:20', status: '已生成' },
  { name: '峰谷用电月度分析报告', period: '月报', dim: '箱变', range: '2026-10', size: '48 行', generator: '定时', owner: '系统', time: '2026-11-01 00:10', status: '已生成' },
  { name: '节能 EMC 收益季报', period: '自定义', dim: '区域', range: '2026-Q3', size: '12 行', generator: '手动', owner: '商务拓展', time: '2026-10-25 14:00', status: '已生成' },
  { name: '今日车载光衰巡检报告', period: '日报', dim: '路段', range: '2026-11-14', size: '420 行', generator: '手动', owner: '巡检队', time: '2026-11-14 17:30', status: '已生成' },
  { name: '开福区 11月能耗月报', period: '月报', dim: '区域', range: '2026-11-01 ~ 2026-11-14', size: '890 行', generator: '定时', owner: '系统', time: '2026-11-14 08:05', status: '已生成' },
  { name: '雨花区箱变线损专项分析', period: '自定义', dim: '箱变', range: '2026-09 ~ 2026-11', size: '260 行', generator: '手动', owner: '运维部', time: '2026-11-10 10:15', status: '已生成' }
])

const displayReports = computed(() => reports.value.filter(r => {
  if (activePeriod.value !== 'all' && r.period !== activePeriod.value) return false
  if (filter.period && r.period !== filter.period) return false
  if (filter.dim && r.dim !== filter.dim) return false
  if (filter.keyword && !r.name.includes(filter.keyword)) return false
  if (Array.isArray(filter.range) && filter.range.length === 2) {
    const day = (r.time || '').slice(0, 10)
    if (day < filter.range[0] || day > filter.range[1]) return false
  }
  return true
}))

/* ---- 新建自定义报表 ---- */
function onCreateCustomReport() {
  ElMessageBox.prompt('请输入报表名称', '新建自定义报表', {
    confirmButtonText: '创建',
    cancelButtonText: '取消',
    inputValue: '自定义能耗报表',
    inputValidator: v => (v && v.trim() ? true : '报表名称不能为空')
  }).then(({ value }) => {
    const range = Array.isArray(filter.range) && filter.range.length === 2
      ? `${filter.range[0]} ~ ${filter.range[1]}`
      : '2026-11-01 ~ 2026-11-14'
    reports.value.unshift({
      name: value.trim(),
      period: '自定义',
      dim: filter.dim || '区域',
      range,
      size: '320 行',
      generator: '手动',
      owner: '当前用户',
      time: nowText(),
      status: '已生成'
    })
    activePeriod.value = 'all'
    ElMessage.success('已创建自定义报表：' + value.trim())
  }).catch(() => {})
}

function onQueryReports() {
  ElMessage.success(`查询完成，共 ${displayReports.value.length} 条报表`)
}

/* ---- 报表预览 / 导出 ---- */
const previewOpen = ref(false)
const previewReport = ref(null)

const PREVIEW_DATASETS = {
  '区域': [['先导区', 568000, '+8.2%', '26.6%'], ['岳麓区', 458200, '+6.5%', '21.5%'], ['高新区', 486300, '+9.1%', '22.8%'], ['望城区', 268400, '+4.3%', '12.6%'], ['雨花区', 324600, '+5.8%', '15.2%'], ['开福区', 280950, '+3.9%', '13.2%']],
  '路段': [['先导路', 186400, '+7.4%', '22.1%'], ['麓谷大道', 152300, '+6.2%', '18.0%'], ['梅溪湖环湖路', 128600, '+5.1%', '15.2%'], ['岳麓大道', 112800, '+4.8%', '13.4%']],
  '箱变': [['先导路箱变 1', 440000, '+8.0%', '23.4%'], ['麓谷箱变 3', 412300, '+9.3%', '21.9%'], ['梅溪湖箱变 4', 296800, '+5.6%', '15.8%'], ['岳麓箱变 5', 256400, '+4.2%', '13.6%']],
  '回路': [['L1-003', 52800, '+6.8%', '18.6%'], ['L3-007', 41200, '+5.4%', '14.5%'], ['L5-012', 38500, '+4.1%', '13.6%'], ['L2-004', 32000, '+3.7%', '11.3%']],
  '灯具': [['LED 50W 第一代', 320000, '-3.2%', '42.0%'], ['LED 60W 第二代', 268000, '-1.8%', '35.2%'], ['LED 100W 第一代', 174000, '-2.4%', '22.8%']],
  '权属单位': [['长沙交警支队', 186000, '+5.2%', '28.4%'], ['长沙公交集团', 152000, '+4.6%', '23.2%'], ['高新区城管局', 118000, '+3.8%', '18.0%'], ['岳麓环卫局', 96000, '+2.9%', '14.7%']]
}

function rowsFor(report) {
  const data = PREVIEW_DATASETS[report.dim] || PREVIEW_DATASETS['区域']
  return data.map(([name, kwh, yoy, ratio]) => ({ name, kwh, yoy, ratio }))
}

const previewRows = computed(() => previewReport.value ? rowsFor(previewReport.value) : [])

function onPreview(row) {
  previewReport.value = row
  previewOpen.value = true
}

function onExportExcel(row) {
  if (!row) return
  const rows = rowsFor(row)
  downloadCsv(
    row.name,
    [row.dim, '用电量 kWh', '同比', '占比'],
    rows.map(r => [r.name, r.kwh, r.yoy, r.ratio])
  )
  ElMessage.success(`已导出报表：${row.name}`)
}

function onExportPdf(row) {
  if (!row) return
  const rows = rowsFor(row)
  const html = `
    <h1>${row.name}</h1>
    <div class="sub">周期：${row.period} · 维度：${row.dim} · 时间范围：${row.range} · 生成时间：${row.time}</div>
    <table>
      <thead><tr><th>${row.dim}</th><th>用电量 (kWh)</th><th>同比</th><th>占比</th></tr></thead>
      <tbody>
        ${rows.map(r => `<tr><td>${r.name}</td><td>${r.kwh.toLocaleString()}</td><td>${r.yoy}</td><td>${r.ratio}</td></tr>`).join('')}
      </tbody>
    </table>
    <div class="foot"><span>力唯中天数智照明 · 能耗报表中心</span><span>导出时间：${nowText()}</span></div>
  `
  const ok = printHtml(row.name, html)
  if (ok) ElMessage.success('已打开 PDF 打印预览，可另存为 PDF')
  else ElMessage.warning('浏览器拦截了打印窗口，请允许弹窗后重试')
}

async function onShare(row) {
  const link = `${location.origin}${location.pathname}#/energyCore/reportCenter?report=${encodeURIComponent(row.name)}`
  const ok = await copyText(link)
  if (ok) ElMessage.success(`「${row.name}」分享链接已复制`)
  else ElMessageBox.alert(link, '分享链接', { confirmButtonText: '知道了' })
}

/* ---- 定时任务配置 ---- */
const scheduleOpen = ref(false)
const schedule = reactive({
  enabled: true,
  freq: '每日',
  time: '08:00',
  targets: ['日报'],
  notify: '站内信'
})
function openSchedule() {
  scheduleOpen.value = true
}
function saveSchedule() {
  if (schedule.enabled && schedule.targets.length === 0) {
    ElMessage.warning('启用定时任务时至少选择一个报表类型')
    return
  }
  scheduleOpen.value = false
  ElMessage.success(
    schedule.enabled
      ? `定时任务已保存：${schedule.freq} ${schedule.time} 自动生成 ${schedule.targets.join(' / ')}`
      : '定时任务已停用'
  )
}
</script>

<style lang="scss" scoped>
.zg-energy-report { padding: var(--zg-space-6); background: var(--zg-gradient-surface); min-height: calc(100vh - 120px); }
.zg-energy__head { display: flex; justify-content: space-between; align-items: center; padding-bottom: var(--zg-space-5); margin-bottom: var(--zg-space-4); border-bottom: 1px solid var(--zg-line-soft); }
.zg-energy__sigil { width: 44px; height: 44px; border-radius: var(--zg-radius-md); background: linear-gradient(135deg,#06b6d4,#6366f1); color: #fff; display: flex; align-items: center; justify-content: center; }
.zg-energy__headline { display: flex; gap: var(--zg-space-3); align-items: center; }
.zg-energy__copy h1 { margin: 0; font-size: var(--zg-text-display-md); font-weight: 700; }
.zg-energy__copy p { margin: 2px 0 0; font-size: var(--zg-text-body-sm); color: var(--zg-ink-tertiary); }

.zg-filterband { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; padding: var(--zg-space-3); background: var(--zg-surface-card); border: 1px solid var(--zg-line-soft); border-radius: var(--zg-radius-md); margin-bottom: var(--zg-space-4); }

.zg-energy__tabs { :deep(.el-tabs__item) { font-weight: 600; } margin-bottom: var(--zg-space-3); }
</style>
