<!--
  力唯中天数智照明 · 氛围灯 · 灯具管理（参考系统「更多 / 氛围灯 / 灯具管理」复刻）
  筛选：所属产品 / 网络状态 / IMEI号或名称
  列：所属产品 / IMEI号 / 灯具名称 / GPS信号强度 / 网络状态 / 最后在线时间 / 当前策略 / 操作
  行操作：参数设置 / 下发节目 / 下发通道值
-->
<template>
  <section class="zg-at">
    <header class="zg-at__head">
      <div class="zg-at__headline">
        <div class="zg-at__sigil"><el-icon :size="22"><MagicStick /></el-icon></div>
        <div class="zg-at__copy">
          <h1>氛围灯 · 灯具管理</h1>
          <p>氛围灯设备台账、参数设置、节目下发与通道值调节（参考系统 氛围灯 / 灯具管理 复刻）</p>
        </div>
      </div>
      <div class="zg-at__headcta">
        <el-button :icon="Refresh" @click="onRefresh">刷新</el-button>
      </div>
    </header>

    <div class="zg-at__card">
      <div class="zg-at__filters">
        <el-select v-model="filters.product" placeholder="请选择所属产品" clearable style="width: 150px">
          <el-option v-for="p in productOptions" :key="p" :label="p" :value="p" />
        </el-select>
        <el-select v-model="filters.net" placeholder="请选择网络状态" clearable style="width: 140px">
          <el-option label="在线" value="在线" />
          <el-option label="离线" value="离线" />
        </el-select>
        <el-input v-model="filters.kw" placeholder="请输入IMEI号或名称" clearable :prefix-icon="Search" style="width: 220px" @keyup.enter="onQuery" />
        <el-button type="primary" :icon="Search" @click="onQuery">查询</el-button>
        <el-button :icon="RefreshLeft" @click="onReset">重置</el-button>
        <span class="zg-at__count">共 {{ filteredRows.length }} 条</span>
      </div>

      <el-table :data="pagedRows" stripe row-key="id" class="zg-at__table" @selection-change="onSelectionChange">
        <el-table-column type="selection" width="46" />
        <el-table-column type="index" label="No" width="58" :index="(i) => (page - 1) * pageSize + i + 1" />
        <el-table-column prop="product" label="所属产品" width="110" />
        <el-table-column prop="imei" label="IMEI号" width="160" sortable />
        <el-table-column prop="lampName" label="灯具名称" min-width="150" show-overflow-tooltip />
        <el-table-column label="GPS信号强度" width="120">
          <template #default="{ row }">
            <span class="zg-at__gps">
              <i v-for="n in 5" :key="n" :class="{ 'is-on': n <= row.gpsStrength }"></i>
              <em>{{ row.gpsStrength }}/5</em>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="net" label="网络状态" width="94">
          <template #default="{ row }">
            <el-tag :type="row.net === '在线' ? 'success' : 'danger'" effect="light" size="small">{{ row.net }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastOnline" label="最后在线时间" width="168" sortable />
        <el-table-column prop="policy" label="当前策略" min-width="140" flex="1">
          <template #default="{ row }">{{ row.policy === '-' ? '-' : row.policy }}</template>
        </el-table-column>
        <el-table-column label="操作" width="248" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openParam(row)">参数设置</el-button>
            <el-button link type="primary" size="small" @click="openProgram(row)">下发节目</el-button>
            <el-button link type="primary" size="small" @click="openChannel(row)">下发通道值</el-button>
          </template>
        </el-table-column>
        <template #empty><div class="zg-at__empty">暂无数据</div></template>
      </el-table>

      <div class="zg-at__pager">
        <div class="zg-at__batch">
          <span v-if="selectedRows.length">已选 {{ selectedRows.length }} 台</span>
          <el-button size="small" type="primary" plain :disabled="!selectedRows.length" @click="batchProgram">批量下发节目</el-button>
          <el-button size="small" plain :disabled="!selectedRows.length" @click="batchChannel">批量下发通道值</el-button>
        </div>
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

    <!-- 参数设置 -->
    <el-dialog v-model="paramDlg.open" title="参数设置" width="520px" destroy-on-close>
      <el-form label-position="left" label-width="104px">
        <el-form-item label="目标灯具"><b>{{ paramDlg.row?.lampName }}（{{ paramDlg.row?.imei }}）</b></el-form-item>
        <el-form-item label="灯具名称"><el-input v-model="paramDlg.form.lampName" placeholder="请输入灯具名称" /></el-form-item>
        <el-form-item label="默认亮度"><el-slider v-model="paramDlg.form.brightness" :min="0" :max="100" :step="5" show-input /></el-form-item>
        <el-form-item label="默认颜色"><el-color-picker v-model="paramDlg.form.color" /></el-form-item>
        <el-form-item label="可用状态">
          <el-radio-group v-model="paramDlg.form.usable">
            <el-radio label="启用" value="启用">启用</el-radio>
            <el-radio label="不启用" value="不启用">不启用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="paramDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitParam">确定</el-button>
      </template>
    </el-dialog>

    <!-- 下发节目 -->
    <el-dialog v-model="progDlg.open" :title="`下发节目${progDlg.targets.length > 1 ? `（${progDlg.targets.length} 台）` : ''}`" width="540px" destroy-on-close>
      <el-form label-position="left" label-width="96px">
        <el-form-item label="目标灯具"><span>{{ progDlg.targets.map((t) => t.lampName).slice(0, 3).join('、') }}{{ progDlg.targets.length > 3 ? ` 等 ${progDlg.targets.length} 台` : '' }}</span></el-form-item>
        <el-form-item label="选择节目" required>
          <el-select v-model="progDlg.programId" placeholder="请选择节目" style="width: 100%">
            <el-option v-for="p in programs" :key="p.id" :label="`${p.programName}（${p.effectType} · ${p.duration}s）`" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="播放次数">
          <el-input-number v-model="progDlg.times" :min="1" :max="99" controls-position="right" />
          <span class="zg-at__unit">次（0 表示循环播放）</span>
        </el-form-item>
        <el-form-item label="覆盖策略">
          <el-checkbox v-model="progDlg.updatePolicy">下发后同步写入灯具当前策略</el-checkbox>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="progDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitProgram">下发</el-button>
      </template>
    </el-dialog>

    <!-- 下发通道值 -->
    <el-dialog v-model="chanDlg.open" :title="`下发通道值${chanDlg.targets.length > 1 ? `（${chanDlg.targets.length} 台）` : ''}`" width="540px" destroy-on-close>
      <el-form label-position="left" label-width="96px">
        <el-form-item label="目标灯具"><span>{{ chanDlg.targets.map((t) => t.lampName).slice(0, 3).join('、') }}{{ chanDlg.targets.length > 3 ? ` 等 ${chanDlg.targets.length} 台` : '' }}</span></el-form-item>
        <el-form-item label="R 通道"><el-slider v-model="chanDlg.r" :min="0" :max="255" show-input /></el-form-item>
        <el-form-item label="G 通道"><el-slider v-model="chanDlg.g" :min="0" :max="255" show-input /></el-form-item>
        <el-form-item label="B 通道"><el-slider v-model="chanDlg.b" :min="0" :max="255" show-input /></el-form-item>
        <el-form-item label="W 通道"><el-slider v-model="chanDlg.w" :min="0" :max="255" show-input /></el-form-item>
        <el-form-item label="预览"><span class="zg-at__swatch" :style="{ background: previewColor }"></span></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="chanDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitChannel">下发</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
/**
 * 氛围灯 · 灯具管理
 * 参考系统「更多 / 氛围灯 / 灯具管理」复刻：参数设置 / 下发节目 / 下发通道值
 */
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { MagicStick, Refresh, Search, RefreshLeft } from '@element-plus/icons-vue'
import { atmosphereLamps, atmospherePrograms, appendAtmoProgramDispatch } from '@/shared/stores/atmosphereStore'

const productOptions = ['电信CAT1', 'EXC-CAT1', 'PLC灯控']
const programs = atmospherePrograms

const filters = reactive({ product: '', net: '', kw: '' })
const applied = reactive({ product: '', net: '', kw: '' })
const page = ref(1)
const pageSize = ref(8)

function onQuery () {
  Object.assign(applied, filters)
  page.value = 1
  ElMessage.success(`查询完成，共命中 ${filteredRows.value.length} 条氛围灯`)
}
function onReset () {
  Object.assign(filters, { product: '', net: '', kw: '' })
  Object.assign(applied, { product: '', net: '', kw: '' })
  page.value = 1
  ElMessage.success('筛选条件已重置')
}
function onRefresh () {
  ElMessage.success(`已刷新氛围灯列表（${new Date().toLocaleTimeString('zh-CN', { hour12: false })}）`)
}

const filteredRows = computed(() => atmosphereLamps.filter((r) => {
  if (applied.product && r.product !== applied.product) return false
  if (applied.net && r.net !== applied.net) return false
  if (applied.kw) {
    const kw = applied.kw.toLowerCase()
    if (!`${r.imei}${r.lampName}`.toLowerCase().includes(kw)) return false
  }
  return true
}))
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})

const selectedRows = ref([])
function onSelectionChange (list) {
  selectedRows.value = list
}

// ---------- 参数设置 ----------
const paramDlg = reactive({ open: false, row: null, form: {} })
function openParam (row) {
  paramDlg.row = row
  paramDlg.form = { lampName: row.lampName, brightness: Number(row.brightness) || 0, color: row.color, usable: row.usable }
  paramDlg.open = true
}
function submitParam () {
  if (!paramDlg.form.lampName) return ElMessage.warning('请输入灯具名称')
  const row = paramDlg.row
  Object.assign(row, {
    lampName: paramDlg.form.lampName,
    brightness: paramDlg.form.brightness,
    color: paramDlg.form.color,
    usable: paramDlg.form.usable
  })
  paramDlg.open = false
  ElMessage.success(`参数设置已下发：${row.lampName}（模拟回执成功）`)
}

// ---------- 下发节目 ----------
const progDlg = reactive({ open: false, targets: [], programId: null, times: 1, updatePolicy: true })
function openProgram (row) {
  Object.assign(progDlg, { open: true, targets: [row], programId: programs[0]?.id ?? null, times: 1, updatePolicy: true })
}
function batchProgram () {
  if (!selectedRows.value.length) return ElMessage.warning('请先勾选需要下发节目的灯具')
  Object.assign(progDlg, { open: true, targets: selectedRows.value.slice(), programId: programs[0]?.id ?? null, times: 1, updatePolicy: true })
}
function submitProgram () {
  if (!progDlg.programId) return ElMessage.warning('请选择节目')
  const program = programs.find((p) => p.id === progDlg.programId)
  progDlg.targets.forEach((row) => {
    if (progDlg.updatePolicy) row.policy = program.programName
    row.net = row.net === '离线' ? row.net : row.net
  })
  appendAtmoProgramDispatch(program.programName, progDlg.targets)
  progDlg.open = false
  ElMessage.success(`节目下发成功：${progDlg.targets.length} 台灯具 → ${program.programName}（播放 ${progDlg.times} 次，模拟回执成功）`)
}

// ---------- 下发通道值 ----------
const chanDlg = reactive({ open: false, targets: [], r: 99, g: 102, b: 241, w: 0 })
const previewColor = computed(() => `rgb(${chanDlg.r}, ${chanDlg.g}, ${chanDlg.b})`)
function openChannel (row) {
  Object.assign(chanDlg, { open: true, targets: [row], r: 99, g: 102, b: 241, w: 0 })
}
function batchChannel () {
  if (!selectedRows.value.length) return ElMessage.warning('请先勾选需要下发通道值的灯具')
  Object.assign(chanDlg, { open: true, targets: selectedRows.value.slice(), r: 99, g: 102, b: 241, w: 0 })
}
function submitChannel () {
  if (!chanDlg.targets.length) return ElMessage.warning('请选择目标灯具')
  chanDlg.targets.forEach((row) => {
    row.channelValue = chanDlg.r
    row.color = previewColor.value
  })
  chanDlg.open = false
  ElMessage.success(`通道值下发成功：${chanDlg.targets.length} 台灯具 R${chanDlg.r} G${chanDlg.g} B${chanDlg.b} W${chanDlg.w}（模拟回执成功）`)
}
</script>

<style scoped lang="scss">
.zg-at { padding: 20px 22px 28px; min-height: 100%; background: var(--zg-gradient-surface); box-sizing: border-box; }
.zg-at__head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--zg-line-soft); }
.zg-at__headline { display: flex; align-items: center; gap: 12px; min-width: 0; }
.zg-at__sigil { width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0; background: var(--zg-gradient-primary); color: #fff; display: grid; place-items: center; box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.5); }
.zg-at__copy h1 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-at__copy p { margin: 3px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-at__headcta { display: flex; gap: 8px; flex-shrink: 0; }

.zg-at__card { background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px; box-shadow: var(--zg-shadow-card); padding: 14px 16px 10px; }
.zg-at__filters { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding-bottom: 12px; border-bottom: 1px dashed var(--zg-line-soft); }
.zg-at__count { margin-left: auto; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-at__table { width: 100%; :deep(th.el-table__cell) { background: #f8fafc !important; color: #334155; font-weight: 600; font-size: 12px; } }
.zg-at__empty { padding: 18px 0; text-align: center; color: var(--zg-ink-tertiary); font-size: 13px; }
.zg-at__pager { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 0 4px; }
.zg-at__batch { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-at__gps { display: inline-flex; align-items: center; gap: 3px; i { width: 5px; height: 10px; border-radius: 2px; background: #e2e8f0; display: inline-block; &:nth-child(2) { height: 12px; } &:nth-child(3) { height: 14px; } &:nth-child(4) { height: 16px; } &:nth-child(5) { height: 18px; } &.is-on { background: var(--zg-gradient-primary); } } em { margin-left: 4px; font-style: normal; font-size: 12px; color: var(--zg-ink-tertiary); } }
.zg-at__unit { margin-left: 10px; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-at__swatch { display: inline-block; width: 64px; height: 24px; border-radius: 6px; border: 1px solid var(--zg-line-soft); }
</style>
