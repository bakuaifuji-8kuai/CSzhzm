<!-- 力唯中天数智照明 · 运维组织 · 资质证书到期（增强） -->
<template>
  <div class="cert-center">
    <div class="top-bar">
      <div>
        <h2>证书到期提醒</h2>
        <p class="top-bar__sub">全员证书到期时间轴 · 过期自动标记不可派单</p>
      </div>
      <div class="top-bar__right">
        <el-tag type="danger" effect="dark">已过期 {{ summary.expired }}</el-tag>
        <el-tag type="warning" effect="dark">30天内 {{ summary.soon }}</el-tag>
        <el-tag type="success" effect="dark">正常 {{ summary.ok }}</el-tag>
        <el-button type="primary" @click="showBatchDialog = true">📤 批量续期/上传</el-button>
      </div>
    </div>

    <div class="main">
      <!-- 左：按类型分组的资质时间轴 -->
      <div class="group-col">
        <div class="card card--group">
          <div class="card__title">按证书类型分组</div>
          <div class="group-list">
            <div v-for="certDef in certDefs" :key="certDef.key" class="group-block">
              <div class="group-block__header">
                <span class="group-block__name">{{ certDef.label }}</span>
                <div class="group-block__badge">
                  <span class="b b-expired">{{ certGroup[certDef.key].expired }}</span>
                  <span class="b b-soon">{{ certGroup[certDef.key].soon }}</span>
                  <span class="b b-ok">{{ certGroup[certDef.key].ok }}</span>
                </div>
              </div>
              <div class="group-block__bars">
                <div
                  v-for="entry in certGroup[certDef.key].items"
                  :key="entry.staff.id + entry.cert.key"
                  class="cert-row"
                  :class="'cert-row--' + entry.cert.status"
                >
                  <div class="cert-row__left">
                    <span class="staff-dot" :style="{ background: entry.staff.color }"></span>
                    <span class="staff-name-link" @click="goDetail(entry.staff)">{{ entry.staff.name }}</span>
                  </div>
                  <div class="cert-row__bar">
                    <el-tooltip :content="certRowTip(entry)" placement="top">
                      <div class="bar-track">
                        <div
                          class="bar-fill"
                          :class="'bar-fill--' + entry.cert.status"
                          :style="{ width: entry.barWidth + '%' }"
                        ></div>
                      </div>
                    </el-tooltip>
                  </div>
                  <div class="cert-row__right">
                    <span class="cert-date">{{ entry.cert.expiry || '未持' }}</span>
                    <el-button link type="primary" size="small" v-if="entry.cert.status !== 'ok'" @click="openRenew(entry)">续期</el-button>
                  </div>
                </div>
                <div v-if="certGroup[certDef.key].items.length === 0" class="empty-row">无人持此证</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 右：全员时间轴 + 不可派单名单 -->
      <div class="timeline-col">
        <div class="card">
          <div class="card__title">全员到期时间轴（近 180 天）</div>
          <div ref="ganttRef" class="chart chart--gantt"></div>
          <div class="legend">
            <span class="lg"><i class="lg-dot lg-dot--danger"></i>已过期</span>
            <span class="lg"><i class="lg-dot lg-dot--warning"></i>30 天内到期</span>
            <span class="lg"><i class="lg-dot lg-dot--success"></i>正常有效</span>
          </div>
        </div>

        <div class="card">
          <div class="card__title">⚠️ 不可派单人员（存在过期证书）</div>
          <el-alert v-if="unDispatchable.length === 0" type="success" :closable="false" title="全员证书均在有效期内" show-icon style="margin-bottom:12px" />
          <el-table v-else :data="unDispatchable" size="small" border>
            <el-table-column label="姓名" width="110">
              <template #default="{ row }">
                <span class="staff-dot" :style="{ background: row.color }"></span>
                {{ row.name }}
              </template>
            </el-table-column>
            <el-table-column label="部门" width="140">
              <template #default="{ row }">{{ (row.teamPath || []).join(' / ') }}</template>
            </el-table-column>
            <el-table-column label="过期证书">
              <template #default="{ row }">
                <el-tag v-for="c in getCertInfo(row).filter(c => c.status === 'expired')" :key="c.key" type="danger" effect="plain" size="small" style="margin:2px">{{ c.label }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="goDetail(row)">查看</el-button>
                <el-button link type="warning" size="small" @click="quickRenew(row)">快速续期</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- 单个续期 dialog -->
    <el-dialog v-model="renewVisible" title="续期证书" width="420px">
      <el-form :model="renewForm" label-width="90px">
        <el-form-item label="人员">{{ renewForm.staffName }}</el-form-item>
        <el-form-item label="证书类型">{{ renewForm.certLabel }}</el-form-item>
        <el-form-item label="原到期日">{{ renewForm.oldExpiry }}</el-form-item>
        <el-form-item label="新到期日">
          <el-date-picker v-model="renewForm.newExpiry" type="date" value-format="YYYY-MM-DD" style="width:100%" />
        </el-form-item>
        <el-form-item label="证书编号">
          <el-input v-model="renewForm.certNo" placeholder="自动生成或手动输入" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="renewVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRenew">确认续期</el-button>
      </template>
    </el-dialog>

    <!-- 批量续期 -->
    <el-dialog v-model="showBatchDialog" title="批量续期 / 上传新证书" width="520px">
      <el-steps :active="batchStep" align-center style="margin-bottom: 20px">
        <el-step title="选择人员" />
        <el-step title="填写证书" />
        <el-step title="确认提交" />
      </el-steps>
      <div v-if="batchStep === 0">
        <el-alert type="info" :closable="false" title="选择需要续期的人员和证书类型" show-icon style="margin-bottom:12px" />
        <div v-for="candidate in batchCandidates" :key="candidate.id" class="batch-cand">
          <el-checkbox v-model="candidate.checked">
            <span class="staff-dot" :style="{ background: candidate.color }"></span>
            {{ candidate.name }} — {{ (candidate.teamPath || []).join('/') }}
          </el-checkbox>
          <div v-if="candidate.checked" class="batch-cand__certs">
            <el-select v-model="candidate.certKey" placeholder="选择证书" style="width:140px">
              <el-option v-for="c in getCertInfo(candidate).filter(x => x.status !== 'ok' || x.days !== null)" :key="c.key" :label="c.label + (c.status === 'expired' ? '(过期)' : c.status === '30d' ? '(30d内)' : '')" :value="c.key" />
              <el-option label="新增其他证" value="__new__" />
            </el-select>
            <el-date-picker v-model="candidate.newExpiry" type="date" value-format="YYYY-MM-DD" placeholder="新到期日" />
          </div>
        </div>
      </div>
      <div v-else-if="batchStep === 1">
        <el-upload drag action="#" :auto-upload="false" multiple>
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">拖拽证书文件到此处，或<em>点击上传</em></div>
          <template #tip>
            <div class="el-upload__tip">支持 PDF / JPG / PNG，单文件不超过 10MB</div>
          </template>
        </el-upload>
        <p style="margin-top:12px;font-size:12px;color:#94a3b8">上传后系统自动识别证书类型、编号、有效期。</p>
      </div>
      <div v-else>
        <el-alert type="success" :closable="false" title="已生成提交列表，点击确认后批量更新" show-icon />
        <el-table :data="batchSelected" size="small" border style="margin-top:12px">
          <el-table-column label="人员" prop="name" width="100" />
          <el-table-column label="证书" prop="certLabel" width="120" />
          <el-table-column label="新到期日" prop="newExpiry" width="140" />
        </el-table>
      </div>
      <template #footer>
        <el-button v-if="batchStep > 0" @click="batchStep--">上一步</el-button>
        <el-button v-if="batchStep < 2" type="primary" @click="batchStep++">下一步</el-button>
        <el-button v-else type="primary" @click="confirmBatch">确认提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 力唯中天数智照明 · 运维组织 · CertCenter
import { reactive, ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'
import { staff, getCertInfo } from '@/shared/stores/opsOrgStore.js'

const router = useRouter()
const ganttRef = ref(null)

const certDefs = [
  { key: 'dengao', label: '登高证' },
  { key: 'dengong', label: '电工证' },
  { key: 'xianjin', label: '380V操作证' },
  { key: 'youxianspace', label: '有限空间作业证' },
  { key: 'hg', label: '焊工证' }
]

// 按证书类型分组
const certGroup = computed(() => {
  const result = {}
  certDefs.forEach(d => { result[d.key] = { expired: 0, soon: 0, ok: 0, items: [] } })
  staff.forEach(s => {
    const infos = getCertInfo(s)
    infos.forEach(c => {
      if (c.status === 'none') return
      const def = certDefs.find(x => x.key === c.key)
      if (!def) return
      if (c.status === 'expired') result[c.key].expired++
      else if (c.status === '30d') result[c.key].soon++
      else result[c.key].ok++
      // barWidth: 剩余 120 天内显示比例
      const days = c.days !== null ? Math.max(0, Math.min(120, c.days)) : 0
      result[c.key].items.push({
        staff: s,
        cert: c,
        barWidth: c.status === 'expired' ? 10 : (days / 120) * 100
      })
    })
  })
  return result
})

const summary = computed(() => {
  let expired = 0, soon = 0, ok = 0
  staff.forEach(s => {
    getCertInfo(s).forEach(c => {
      if (c.status === 'expired') expired++
      else if (c.status === '30d') soon++
      else if (c.status === 'ok') ok++
    })
  })
  return { expired, soon, ok }
})

const unDispatchable = computed(() => staff.filter(s => getCertInfo(s).some(c => c.status === 'expired')))

const certRowTip = (entry) => {
  if (entry.cert.status === 'expired') return `${entry.staff.name} · ${entry.cert.label} · 已过期 ${Math.abs(entry.cert.days)} 天`
  if (entry.cert.status === '30d') return `${entry.staff.name} · ${entry.cert.label} · ${entry.cert.days} 天后到期`
  return `${entry.staff.name} · ${entry.cert.label} · 到期 ${entry.cert.expiry}`
}

const goDetail = (row) => router.push({ path: '/opsOrg/personDetail', query: { id: row.id } })

// 单个续期
const renewVisible = ref(false)
const renewForm = reactive({ staffId: null, staffName: '', certKey: '', certLabel: '', oldExpiry: '', newExpiry: '', certNo: '' })
const openRenew = (entry) => {
  Object.assign(renewForm, {
    staffId: entry.staff.id, staffName: entry.staff.name,
    certKey: entry.cert.key, certLabel: entry.cert.label,
    oldExpiry: entry.cert.expiry, newExpiry: '', certNo: entry.cert.certNo || ''
  })
  renewVisible.value = true
}
const quickRenew = (row) => {
  const firstExpired = getCertInfo(row).find(c => c.status === 'expired')
  if (!firstExpired) return
  openRenew({ staff: row, cert: firstExpired })
}
const confirmRenew = () => {
  if (!renewForm.newExpiry) { ElMessage.warning('请选择新到期日'); return }
  const s = staff.find(x => x.id === renewForm.staffId)
  if (s) {
    if (!s.certs[renewForm.certKey]) {
      s.certs[renewForm.certKey] = { valid: true, expiry: renewForm.newExpiry, certNo: renewForm.certNo || 'NEW-' + Date.now().toString().slice(-6) }
    } else {
      s.certs[renewForm.certKey].expiry = renewForm.newExpiry
      s.certs[renewForm.certKey].valid = true
      if (renewForm.certNo) s.certs[renewForm.certKey].certNo = renewForm.certNo
    }
    ElMessage.success('续期成功，该人员自动恢复可派单')
  }
  renewVisible.value = false
  drawGantt()
}

// 批量
const showBatchDialog = ref(false)
const batchStep = ref(0)
const certKeyToLabel = Object.fromEntries(certDefs.map(d => [d.key, d.label]))
const batchCandidates = computed(() => staff.map(s => ({
  id: s.id, name: s.name, color: s.color, teamPath: s.teamPath,
  checked: false, certKey: '', certLabel: '', newExpiry: ''
})))
const batchSelected = computed(() => {
  return batchCandidates.value.filter(c => c.checked && c.certKey).map(c => ({
    name: c.name, certLabel: certKeyToLabel[c.certKey] || '新证', newExpiry: c.newExpiry
  }))
})
const confirmBatch = () => {
  batchCandidates.value.forEach(c => {
    if (!c.checked || !c.certKey || !c.newExpiry) return
    const s = staff.find(x => x.id === c.id)
    if (!s) return
    if (c.certKey === '__new__') {
      const newKey = 'custom_' + Date.now()
      s.certs[newKey] = { valid: true, expiry: c.newExpiry, certNo: 'NEW-' + Date.now().toString().slice(-6) }
    } else {
      if (!s.certs[c.certKey]) s.certs[c.certKey] = { valid: true, expiry: c.newExpiry, certNo: 'NEW-' + Date.now().toString().slice(-6) }
      else { s.certs[c.certKey].expiry = c.newExpiry; s.certs[c.certKey].valid = true }
    }
  })
  ElMessage.success('批量续期完成')
  showBatchDialog.value = false
  batchStep.value = 0
  drawGantt()
}

// 甘特图：每人的每本证书条
const drawGantt = () => {
  nextTick(() => {
    const charts = []
    staff.forEach(s => {
      const infos = getCertInfo(s).filter(c => c.status !== 'none')
      infos.forEach(c => {
        let startOffset = 0, barLen = 180
        if (c.status === 'expired') {
          startOffset = 0
          barLen = Math.min(180, Math.abs(c.days))
        } else if (c.status === '30d') {
          startOffset = 180 - Math.min(30, c.days)
          barLen = Math.min(30, c.days)
        } else {
          startOffset = 0
          barLen = 180
        }
        const color = c.status === 'expired' ? '#ef4444' : c.status === '30d' ? '#f59e0b' : '#22c55e'
        charts.push({ name: `${s.name} · ${c.label}`, startOffset, barLen, color })
      })
    })

    const chart = echarts.init(ganttRef.value)
    chart.setOption({
      grid: { top: 10, left: 140, right: 40, bottom: 30 },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      xAxis: {
        type: 'value', min: -60, max: 180,
        axisLabel: { formatter: v => v <= 0 ? `${-v}天前` : `${v}天后` },
        splitLine: { lineStyle: { color: '#f1f5f9' } }
      },
      yAxis: { type: 'category', data: charts.map(c => c.name), axisLabel: { color: '#475569', fontSize: 11 }, axisLine: { show: false }, splitLine: { show: false } },
      series: charts.map(c => ({
        type: 'bar', stack: 'all', barWidth: 14,
        data: [{ value: c.startOffset, itemStyle: { color: 'transparent' } }, { value: c.barLen, itemStyle: { color: c.color, borderRadius: [3, 3, 3, 3] } }],
        emphasis: { focus: 'series' }
      })).flat().slice(0, 30)
    })
    // 重置 - 简化版：直接用 scatter 替代多层 bar
    const simple = charts.map((c, i) => ({
      name: c.name, value: [Math.max(-59, c.startOffset), i], itemStyle: { color: c.color }
    }))
    chart.setOption({
      xAxis: { type: 'value', min: -60, max: 180, axisLabel: { formatter: v => v <= 0 ? `${-v}天前` : `${v}天后` }, splitLine: { lineStyle: { color: '#f1f5f9' } } },
      yAxis: { type: 'category', data: charts.map(c => c.name), axisLabel: { color: '#475569', fontSize: 11 }, axisLine: { show: false }, splitLine: { show: false }, inverse: false },
      series: [{
        type: 'custom', renderItem: (params, api) => {
          const [x, y] = api.coord([api.value(0), api.value(1)])
          const w = api.size([api.value(2) - api.value(0), 1])[0]
          const h = 14
          return { type: 'rect', shape: { x, y: y - h / 2, width: w, height: h }, style: { fill: api.visual('color'), r: 3 } }
        },
        encode: { x: [0, 2], y: 1 },
        data: charts.map((c, i) => ({ value: [c.startOffset, i, c.startOffset + c.barLen], itemStyle: { color: c.color } }))
      }]
    })
  })
}

onMounted(drawGantt)
</script>

<style scoped lang="scss">
.cert-center {
  padding: 16px; background: var(--zg-canvas-mist);
  min-height: calc(100vh - 100px); font-family: var(--zg-font-sans);
}
.top-bar {
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 18px 24px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px;
  display: flex; justify-content: space-between; align-items: center;
  h2 { margin: 0; font-size: 20px; }
  &__sub { margin: 4px 0 0; font-size: 13px; color: var(--zg-ink-tertiary); }
  &__right { display: flex; gap: 10px; align-items: center; }
}
.main { display: grid; grid-template-columns: 1fr 1.2fr; gap: 16px; }
.card {
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 16px 18px;
  box-shadow: var(--zg-shadow-card); margin-bottom: 16px;
  &__title { font-weight: 600; font-size: 14px; color: var(--zg-ink-primary); margin-bottom: 12px; padding-left: 10px; border-left: 3px solid var(--zg-brand-primary); }
}

.group-block {
  border: 1px solid var(--zg-line-soft); border-radius: var(--zg-radius-md); padding: 12px; margin-bottom: 14px;
  &__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
  &__name { font-weight: 600; font-size: 13px; color: var(--zg-ink-primary); }
  &__badge .b { padding: 2px 8px; font-size: 11px; border-radius: 999px; margin-left: 4px; font-weight: 700; }
  .b-expired { background: var(--zg-rose-soft); color: var(--zg-rose-danger); }
  .b-soon { background: var(--zg-orange-soft); color: var(--zg-orange-warning); }
  .b-ok { background: var(--zg-emerald-soft); color: var(--zg-emerald-success); }
}

.cert-row {
  display: grid; grid-template-columns: 140px 1fr 170px; gap: 10px; align-items: center;
  padding: 6px 8px; border-radius: var(--zg-radius-sm); font-size: 12px; margin-bottom: 4px;
  &--expired { background: var(--zg-rose-soft); }
  &--30d { background: var(--zg-orange-soft); }
  &--ok { background: var(--zg-emerald-50); }
}
.cert-row__left { display: flex; align-items: center; gap: 6px; }
.staff-dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; }
.staff-name-link { font-weight: 500; cursor: pointer; }
.staff-name-link:hover { color: var(--zg-brand-primary); }
.cert-row__right { display: flex; align-items: center; gap: 8px; justify-content: flex-end; }
.cert-date { font-family: var(--zg-font-mono); font-size: 11px; color: var(--zg-ink-secondary); }

.bar-track { background: #f1f5f9; border-radius: 999px; height: 8px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 999px; transition: width .3s; }
.bar-fill--expired { background: var(--zg-rose-danger); }
.bar-fill--30d { background: var(--zg-orange-warning); }
.bar-fill--ok { background: var(--zg-emerald-success); }

.chart--gantt { width: 100%; height: 400px; min-height: 300px; }
.legend { display: flex; gap: 16px; margin-top: 8px; font-size: 12px; color: var(--zg-ink-secondary); }
.lg { display: flex; align-items: center; gap: 4px; }
.lg-dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.lg-dot--danger { background: var(--zg-rose-danger); }
.lg-dot--warning { background: var(--zg-orange-warning); }
.lg-dot--success { background: var(--zg-emerald-success); }

.batch-cand { padding: 8px 4px; border-bottom: 1px dashed var(--zg-line-soft); }
.batch-cand__certs { display: flex; gap: 8px; margin-top: 8px; margin-left: 22px; }
</style>
