<!--
  力唯中天数智照明 · 智慧照明 · 历史下发策略（参考系统「智慧照明 / 历史下发策略」复刻）
  列：No / 下发时间 / 下发人员 / 策略名称 / 关联灯具数 / 操作（详情）
  数据：与照明策略页（定时控制 → 下发）共用 policyDispatchHistory，下发后实时出现在列表顶部
-->
<template>
  <section class="zg-ph">
    <header class="zg-ph__head">
      <div class="zg-ph__headline">
        <div class="zg-ph__sigil"><el-icon :size="22"><Clock /></el-icon></div>
        <div class="zg-ph__copy">
          <h1>历史下发策略</h1>
          <p>记录每次策略下发的时间、操作人与关联灯具数，支持查看下发详情（参考系统 智慧照明 / 历史下发策略 复刻）</p>
        </div>
      </div>
      <div class="zg-ph__headcta">
        <el-button :icon="Refresh" @click="onRefresh">刷新</el-button>
      </div>
    </header>

    <div class="zg-ph__card">
      <el-table :data="pagedRows" stripe row-key="id" class="zg-ph__table">
        <el-table-column type="index" label="No" width="64" :index="(i) => (page - 1) * pageSize + i + 1" />
        <el-table-column prop="sentAt" label="下发时间" width="180" />
        <el-table-column prop="operator" label="下发人员" width="150" />
        <el-table-column prop="policyName" label="策略名称" min-width="240" show-overflow-tooltip />
        <el-table-column prop="lampCount" label="关联灯具数" width="120" flex="1" align="center" />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
          </template>
        </el-table-column>
        <template #empty><div class="zg-ph__empty">暂无下发记录</div></template>
      </el-table>

      <div class="zg-ph__pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[8, 10, 15, 20]"
          :total="history.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
          small
        />
      </div>
    </div>

    <!-- 详情 -->
    <el-dialog v-model="detailDlg.open" title="下发详情" width="680px" destroy-on-close>
      <el-descriptions :column="2" border style="margin-bottom: 14px">
        <el-descriptions-item label="下发时间">{{ detailDlg.row?.sentAt }}</el-descriptions-item>
        <el-descriptions-item label="下发人员">{{ detailDlg.row?.operator }}</el-descriptions-item>
        <el-descriptions-item label="策略名称">{{ detailDlg.row?.policyName }}</el-descriptions-item>
        <el-descriptions-item label="关联灯具数">{{ detailDlg.row?.lampCount }}</el-descriptions-item>
      </el-descriptions>
      <div class="zg-ph__subtitle">关联灯具</div>
      <el-table :data="detailDlg.lamps" border size="small">
        <el-table-column type="index" label="No" width="58" />
        <el-table-column prop="imei" label="IMEI号" width="170" />
        <el-table-column prop="lampName" label="灯具名称" min-width="160" />
        <el-table-column prop="poleName" label="所属灯杆" min-width="140" />
        <template #empty><div class="zg-ph__empty">未记录关联灯具明细</div></template>
      </el-table>
      <template #footer>
        <el-button type="primary" @click="detailDlg.open = false">确定</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
/**
 * 智慧照明 · 历史下发策略
 * 参考系统「智慧照明 / 历史下发策略」复刻，共享 policyDispatchHistory
 */
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Clock, Refresh } from '@element-plus/icons-vue'
import { policyDispatchHistory, lampRows } from '@/shared/stores/lightingAssetStore'

const history = policyDispatchHistory
const page = ref(1)
const pageSize = ref(10)
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return history.slice(start, start + pageSize.value)
})

function onRefresh () {
  ElMessage.success(`已刷新历史下发策略（共 ${history.length} 条，${new Date().toLocaleTimeString('zh-CN', { hour12: false })}）`)
}

const detailDlg = reactive({ open: false, row: null, lamps: [] })
function openDetail (row) {
  const lamps = (row.lamps || []).map((imei) => {
    const hit = lampRows.find((l) => l.imei === imei)
    return hit ? { imei: hit.imei, lampName: hit.lampName, poleName: hit.poleName } : { imei, lampName: '-', poleName: '-' }
  })
  Object.assign(detailDlg, { open: true, row, lamps })
}
</script>

<style scoped lang="scss">
.zg-ph { padding: 20px 22px 28px; min-height: 100%; background: var(--zg-gradient-surface); box-sizing: border-box; }
.zg-ph__head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--zg-line-soft); }
.zg-ph__headline { display: flex; align-items: center; gap: 12px; min-width: 0; }
.zg-ph__sigil { width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0; background: var(--zg-gradient-primary); color: #fff; display: grid; place-items: center; box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.5); }
.zg-ph__copy h1 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-ph__copy p { margin: 3px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-ph__headcta { display: flex; gap: 8px; flex-shrink: 0; }
.zg-ph__card { background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px; box-shadow: var(--zg-shadow-card); padding: 14px 16px 10px; }
.zg-ph__table { width: 100%; :deep(th.el-table__cell) { background: #f8fafc !important; color: #334155; font-weight: 600; font-size: 12px; } }
.zg-ph__empty { padding: 16px 0; text-align: center; color: var(--zg-ink-tertiary); font-size: 13px; }
.zg-ph__pager { display: flex; justify-content: flex-end; padding: 12px 0 4px; }
.zg-ph__subtitle { font-size: 13px; font-weight: 700; color: var(--zg-charcoal-ink); margin-bottom: 8px; }
</style>
