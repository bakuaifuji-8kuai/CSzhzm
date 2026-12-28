<!-- 力唯中天数智照明 · 运维组织 · 值班排班表 -->
<template>
  <div class="duty-schedule">
    <div class="top-bar">
      <div>
        <h2>值班排班表</h2>
        <p class="top-bar__sub">日历排班 · 换班审批 · 冲突检测 · 导出 PDF</p>
      </div>
      <div class="top-bar__right">
        <el-radio-group v-model="viewMode">
          <el-radio-button value="week">周视图</el-radio-button>
          <el-radio-button value="day">日视图</el-radio-button>
        </el-radio-group>
        <el-button :disabled="!canPrev" @click="prevWeek">← 上一周</el-button>
        <el-button :disabled="!canNext" @click="nextWeek">下一周 →</el-button>
        <el-button type="primary" @click="exportPdf">📄 导出 PDF</el-button>
      </div>
    </div>

    <!-- 周视图 -->
    <div v-if="viewMode === 'week'" class="week-wrap">
      <div class="week-header">
        <div class="shift-cell shift-cell--empty"></div>
        <div v-for="d in weekDays" :key="d.dateStr" class="day-cell" :class="{ 'day-cell--today': d.isToday }">
          <div class="day-cell__weekday">{{ d.weekday }}</div>
          <div class="day-cell__date">{{ d.dateStr.slice(5) }}</div>
        </div>
      </div>

      <div v-for="team in teamRows" :key="team.id" class="week-row">
        <div class="team-label">{{ team.name }}</div>
        <div v-for="d in weekDays" :key="team.id + '-' + d.dateStr" class="day-shift-cell">
          <div
            v-for="sh in shiftsPerDay(team.id, d.dateStr)"
            :key="sh.shift"
            class="shift-block"
            :class="'shift-block--' + shiftClass(sh.shift)"
          >
            <div class="shift-block__top">
              <span class="shift-block__name">{{ sh.shift }}</span>
              <el-dropdown trigger="click" @command="(cmd) => onShiftCmd(cmd, sh)">
                <span class="shift-block__more">⋮</span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit">调整值班人</el-dropdown-item>
                    <el-dropdown-item command="swap">申请换班</el-dropdown-item>
                    <el-dropdown-item command="delete">删除班次</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
            <div class="shift-block__avatars">
              <template v-for="sid in sh.staffIds" :key="sid">
                <div
                  class="staff-badge"
                  :style="{ background: getStaffById(sid)?.color }"
                  :title="getStaffById(sid)?.name"
                >{{ getStaffById(sid)?.name?.slice(0, 1) }}</div>
              </template>
              <span v-if="sh.staffIds.length === 0" class="no-duty">—</span>
            </div>
            <div class="shift-block__backup" v-if="sh.backupIds?.length">
              备: <span v-for="bid in sh.backupIds" :key="bid">{{ getStaffById(bid)?.name }}</span>
            </div>
          </div>
          <!-- 冲突标记 -->
          <div v-if="hasConflict(team.id, d.dateStr)" class="conflict-badge" title="同一人此日被排两班以上">⚠️ 冲突</div>
        </div>
      </div>
    </div>

    <!-- 日视图 -->
    <div v-else class="day-wrap">
      <el-date-picker v-model="dayDate" type="date" value-format="YYYY-MM-DD" style="margin-bottom:12px" />
      <div class="day-detail">
        <div class="day-detail__col day-detail__col--shift">
          <div v-for="sh in shiftTypes" :key="sh" class="shift-block-large" :class="'shift-block-large--' + shiftClass(sh)">
            <div class="shift-block-large__title">{{ sh }}</div>
            <div class="shift-block-large__crew">
              <div v-for="t in teamRows" :key="t.id + sh" class="team-duty">
                <span class="team-duty__name">{{ t.name }}：</span>
                <template v-for="sid in getStaffOnShift(t.id, dayDate, sh).staffIds" :key="sid">
                  <div class="staff-badge" :style="{ background: getStaffById(sid)?.color }">{{ getStaffById(sid)?.name?.slice(0, 1) }}</div>
                  <span class="staff-name-inline">{{ getStaffById(sid)?.name }}</span>
                </template>
                <span v-if="getStaffOnShift(t.id, dayDate, sh).staffIds.length === 0" class="muted">未排</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 换班申请 -->
    <div class="card">
      <div class="card__title">🔄 换班申请</div>
      <div class="card__toolbar">
        <el-button type="primary" @click="openSwap">+ 发起换班</el-button>
      </div>
      <el-table :data="swapList" border stripe>
        <el-table-column label="申请" width="120">
          <template #default="{ row }">
            <span class="staff-dot" :style="{ background: getStaffById(row.from)?.color }"></span>
            {{ getStaffById(row.from)?.name }}
          </template>
        </el-table-column>
        <el-table-column label="↔" width="40" align="center">↔</el-table-column>
        <el-table-column label="换给谁" width="120">
          <template #default="{ row }">
            <span class="staff-dot" :style="{ background: getStaffById(row.to)?.color }"></span>
            {{ getStaffById(row.to)?.name }}
          </template>
        </el-table-column>
        <el-table-column label="日期" prop="date" width="120" />
        <el-table-column label="班次" prop="shift" width="100" />
        <el-table-column label="原因" prop="reason" min-width="160" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === 'approved' ? 'success' : row.status === 'rejected' ? 'danger' : 'warning'" size="small" effect="dark">
              {{ { approved: '已批准', rejected: '已驳回', pending: '待审批' }[row.status] }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="审批" width="160" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status === 'pending'" link type="success" size="small" @click="approveSwap(row)">批准</el-button>
            <el-button v-if="row.status === 'pending'" link type="danger" size="small" @click="rejectSwap(row)">驳回</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增 / 换班 Dialog -->
    <el-dialog v-model="swapVisible" title="发起换班申请" width="420px">
      <el-form :model="swapForm" label-width="80px">
        <el-form-item label="申请人">
          <el-select v-model="swapForm.from" style="width:100%">
            <el-option v-for="s in staff" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="换给">
          <el-select v-model="swapForm.to" style="width:100%">
            <el-option v-for="s in staff" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期">
          <el-date-picker v-model="swapForm.date" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <el-form-item label="班次">
          <el-select v-model="swapForm.shift" style="width:100%">
            <el-option v-for="s in shiftTypes" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="原因">
          <el-input v-model="swapForm.reason" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="swapVisible = false">取消</el-button>
        <el-button type="primary" @click="submitSwap">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 力唯中天数智照明 · 运维组织 · DutySchedule
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { staff, dutySchedule, dutySwapRequests } from '@/shared/stores/opsOrgStore.js'

const viewMode = ref('week')
const dayDate = ref(new Date().toISOString().slice(0, 10))
const weekOffset = ref(0)

const shiftTypes = ['早班', '中班', '晚班', '应急班']
const shiftColors = {
  '早班': 'morning',
  '中班': 'midday',
  '晚班': 'evening',
  '应急班': 'emergency'
}

const swapVisible = ref(false)
const swapForm = reactive({ from: null, to: null, date: '', shift: '早班', reason: '' })

// 计算本周的日期范围
const weekDays = computed(() => {
  const today = new Date()
  const dayOfWeek = today.getDay() || 7 // 周一=1
  const monday = new Date(today.getTime() - (dayOfWeek - 1) * 86400000 + weekOffset.value * 7 * 86400000)
  const days = []
  const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday.getTime() + i * 86400000)
    days.push({
      dateStr: d.toISOString().slice(0, 10),
      weekday: weekdays[i],
      isToday: d.toISOString().slice(0, 10) === today.toISOString().slice(0, 10)
    })
  }
  return days
})

const teamIds = ['mgmt', 'team-1', 'team-2', 'team-3']
const teamNames = { mgmt: '管理层', 'team-1': '一分队', 'team-2': '二分队', 'team-3': '隧道专项组' }
const teamRows = computed(() => teamIds.map(id => ({ id, name: teamNames[id] })))

const canPrev = computed(() => true)
const canNext = computed(() => weekOffset.value < 1)
const prevWeek = () => { weekOffset.value = Math.max(-2, weekOffset.value - 1) }
const nextWeek = () => { weekOffset.value = Math.min(2, weekOffset.value + 1) }

const getStaffById = (id) => staff.find(s => s.id === id)

const shiftsPerDay = (teamId, dateStr) => {
  return dutySchedule.filter(ds => ds.teamId === teamId && ds.date === dateStr)
}

const getStaffOnShift = (teamId, dateStr, shift) => {
  return dutySchedule.find(ds => ds.teamId === teamId && ds.date === dateStr && ds.shift === shift) || { staffIds: [], backupIds: [] }
}

const shiftClass = (s) => shiftColors[s] || 'default'

// 冲突检测：同一人当日是否被排 ≥ 2 次
const hasConflict = (teamId, dateStr) => {
  const sameDate = dutySchedule.filter(ds => ds.date === dateStr)
  const counter = {}
  sameDate.forEach(ds => ds.staffIds.forEach(sid => { counter[sid] = (counter[sid] || 0) + 1 }))
  return Object.values(counter).some(c => c >= 2)
}

// 换班列表
const swapList = computed(() => [...dutySwapRequests].sort((a, b) => b.createdAt - a.createdAt))

const openSwap = () => {
  Object.assign(swapForm, { from: staff[0]?.id, to: staff[1]?.id, date: dayDate.value, shift: '早班', reason: '' })
  swapVisible.value = true
}

const submitSwap = () => {
  if (!swapForm.from || !swapForm.to || !swapForm.date) { ElMessage.warning('请完整填写'); return }
  dutySwapRequests.push({
    id: 'sw-' + Date.now().toString().slice(-6),
    from: swapForm.from, to: swapForm.to,
    date: swapForm.date, shift: swapForm.shift,
    reason: swapForm.reason, status: 'pending', createdAt: Date.now()
  })
  ElMessage.success('已提交换班申请，等待班长审批')
  swapVisible.value = false
}

const approveSwap = (row) => {
  row.status = 'approved'
  ElMessage.success('已批准')
}
const rejectSwap = (row) => {
  row.status = 'rejected'
  ElMessage.warning('已驳回')
}

const onShiftCmd = (cmd, sh) => {
  if (cmd === 'edit') {
    const currentNames = (sh.staffIds || []).map(id => getStaffById(id)?.name || id).join('、')
    ElMessageBox.prompt(`请填写新的值班人姓名（多人用「、」分隔，可选：${staff.map(s => s.name).join('、')}）`, `调整值班人 · ${sh.date} ${sh.shift}`, {
      inputValue: currentNames, confirmButtonText: '保存', cancelButtonText: '取消'
    }).then(({ value }) => {
      const names = String(value || '').split(/[、,，\s]+/).map(v => v.trim()).filter(Boolean)
      const ids = names.map(n => staff.find(s => s.name === n)?.id).filter(Boolean)
      if (!ids.length) { ElMessage.warning('未匹配到员工，请填写员工姓名'); return }
      sh.staffIds = ids
      ElMessage.success(`已调整 ${sh.date} ${sh.shift} 值班人：${ids.map(id => getStaffById(id).name).join('、')}`)
    }).catch(() => {})
  } else if (cmd === 'swap') {
    openSwap()
  } else if (cmd === 'delete') {
    const idx = dutySchedule.indexOf(sh)
    if (idx >= 0) dutySchedule.splice(idx, 1)
    ElMessage.success('已删除班次')
  }
}

const exportPdf = () => {
  // 简单的导出：用 window.print
  ElMessage.success('已触发导出，可在打印对话框中选择"另存为 PDF"')
  setTimeout(() => {
    const w = window.open('', '_blank')
    if (!w) return
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>值班排班表</title><style>
      body{font-family:'Microsoft YaHei',sans-serif;padding:24px;color:#1e293b}
      h1{margin:0 0 4px} .sub{color:#94a3b8;margin-bottom:20px}
      table{width:100%;border-collapse:collapse;margin-bottom:24px}
      th,td{border:1px solid #cbd5e1;padding:8px 10px;font-size:13px;text-align:center}
      th{background:#f1f5f9;font-weight:600}
      .morning{background:#dbeafe}.midday{background:#fef3c7}.evening{background:#ede9fe}.emergency{background:#fee2e2}
    </style></head><body>
      <h1>力唯中天数智照明运维部 · 值班排班表</h1>
      <div class="sub">${weekDays.value[0].dateStr} ~ ${weekDays.value[6].dateStr}</div>
      <table><thead><tr><th>班组</th>${weekDays.value.map(d => `<th>${d.weekday} ${d.dateStr.slice(5)}</th>`).join('')}</tr></thead><tbody>
      ${teamRows.value.map(t => `<tr><td><strong>${t.name}</strong></td>${weekDays.value.map(d => {
        const cell = shiftsPerDay(t.id, d.dateStr)
        return `<td>${cell.map(c => `<div class="${shiftColors[c.shift]}">${c.shift} · ${c.staffIds.map(sid => getStaffById(sid)?.name).join('/')}</div>`).join('<br/>') || '-'}</td>`
      }).join('')}</tr>`).join('')}
      </tbody></table>
    </body></html>`)
    w.document.close()
    setTimeout(() => w.print(), 300)
  }, 100)
}
</script>

<style scoped lang="scss">
.duty-schedule {
  padding: 16px; background: var(--zg-canvas-mist);
  min-height: calc(100vh - 100px); font-family: var(--zg-font-sans);
}

.top-bar {
  display: flex; justify-content: space-between; align-items: center;
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 18px 24px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px; flex-wrap: wrap; gap: 12px;
  h2 { margin: 0; font-size: 20px; }
  &__sub { margin: 4px 0 0; font-size: 13px; color: var(--zg-ink-tertiary); }
  &__right { display: flex; gap: 10px; align-items: center; }
}

.week-wrap .week-header {
  display: grid; grid-template-columns: 120px repeat(7, 1fr);
  gap: 2px; margin-bottom: 6px;
}
.shift-cell--empty { background: transparent; }
.day-cell {
  background: var(--zg-surface-card); border: 1px solid var(--zg-line-soft);
  border-radius: var(--zg-radius-md); padding: 8px; text-align: center;
  &--today { border-color: var(--zg-brand-primary); box-shadow: 0 0 0 2px rgba(99,102,241,0.15); }
  &__weekday { font-size: 11px; color: var(--zg-ink-tertiary); }
  &__date { font-size: 16px; font-weight: 700; color: var(--zg-ink-primary); }
}

.week-row {
  display: grid; grid-template-columns: 120px repeat(7, 1fr);
  gap: 2px; margin-bottom: 6px;
  align-items: start;
}
.team-label {
  background: var(--zg-surface-card); border: 1px solid var(--zg-line-soft);
  border-radius: var(--zg-radius-md); padding: 10px; text-align: center;
  font-weight: 600; color: var(--zg-ink-primary); font-size: 13px;
}
.day-shift-cell {
  position: relative;
  background: var(--zg-surface-card); border: 1px solid var(--zg-line-soft);
  border-radius: var(--zg-radius-md); padding: 6px; min-height: 80px;
  display: flex; flex-direction: column; gap: 4px;
}

.shift-block {
  border-radius: var(--zg-radius-sm); padding: 6px 8px; font-size: 12px;
  position: relative;
  &__top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
  &__name { font-weight: 600; font-size: 11px; }
  &__more { cursor: pointer; padding: 0 4px; }
  &__avatars { display: flex; gap: 3px; flex-wrap: wrap; align-items: center; }
  &__backup { margin-top: 4px; font-size: 10px; color: var(--zg-ink-secondary); }

  &--morning { background: #dbeafe; color: #1e3a8a; border-left: 3px solid #3b82f6; }
  &--midday { background: #fef3c7; color: #78350f; border-left: 3px solid #f59e0b; }
  &--evening { background: #ede9fe; color: #4c1d95; border-left: 3px solid #8b5cf6; }
  &--emergency { background: #fee2e2; color: #7f1d1d; border-left: 3px solid #ef4444; }
}

.staff-badge {
  width: 20px; height: 20px; border-radius: 50%; color: #fff; font-size: 10px; font-weight: 700;
  display: inline-flex; align-items: center; justify-content: center;
}
.no-duty { color: var(--zg-ink-tertiary); font-size: 11px; }
.conflict-badge {
  position: absolute; top: 2px; right: 2px;
  background: var(--zg-rose-danger); color: #fff; font-size: 10px;
  padding: 2px 6px; border-radius: 999px; font-weight: 700;
}

/* 日视图 */
.day-wrap .day-detail { display: grid; gap: 12px; }
.shift-block-large {
  border-radius: var(--zg-radius-md); padding: 14px 18px; margin-bottom: 10px;
  min-height: 80px;
  &__title { font-size: 14px; font-weight: 700; margin-bottom: 10px; }
  &__crew { display: flex; flex-direction: column; gap: 6px; }

  &--morning { background: linear-gradient(135deg, #dbeafe, #eff6ff); border-left: 4px solid #3b82f6; }
  &--midday { background: linear-gradient(135deg, #fef3c7, #fff7ed); border-left: 4px solid #f59e0b; }
  &--evening { background: linear-gradient(135deg, #ede9fe, #faf5ff); border-left: 4px solid #8b5cf6; }
  &--emergency { background: linear-gradient(135deg, #fee2e2, #fff1f2); border-left: 4px solid #ef4444; }
}
.team-duty { display: flex; align-items: center; gap: 6px; font-size: 13px; flex-wrap: wrap; }
.team-duty__name { color: var(--zg-ink-secondary); font-size: 12px; margin-right: 4px; }
.staff-name-inline { font-size: 12px; margin-right: 6px; }
.muted { color: var(--zg-ink-tertiary); font-size: 11px; }

.card {
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 16px 18px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px;
  &__title { font-weight: 600; font-size: 14px; color: var(--zg-ink-primary); margin-bottom: 12px; padding-left: 10px; border-left: 3px solid var(--zg-brand-primary); display: flex; justify-content: space-between; align-items: center; }
  &__toolbar { margin-bottom: 10px; }
}
.staff-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; }
</style>
