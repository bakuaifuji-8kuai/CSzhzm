// 力唯中天数智照明 · 杆桩运营 · 积分规则配置
<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Coin } from '@element-plus/icons-vue'
import { pointsRules } from '@/shared/stores/customerStore'

/* ---------- 新增/编辑 Dialog ---------- */
const ruleDialogVisible = ref(false)
const isEdit = ref(false)
const editingRule = ref(null)
const ruleForm = ref({
  id: '', action: '', pointsPer: 1, trigger: '', enabled: true
})

const openCreate = () => {
  isEdit.value = false
  ruleForm.value = { id: '', action: '', pointsPer: 1, trigger: '', enabled: true }
  ruleDialogVisible.value = true
}
const openEdit = (row) => {
  isEdit.value = true
  editingRule.value = row
  ruleForm.value = { ...row }
  ruleDialogVisible.value = true
}
const submitRule = () => {
  if (!ruleForm.value.action) return ElMessage.warning('请填写触发动作')
  if (isEdit.value) {
    Object.assign(editingRule.value, ruleForm.value)
    ElMessage.success('积分规则已更新')
  } else {
    pointsRules.push({
      id: 'r' + Date.now(),
      action: ruleForm.value.action,
      pointsPer: ruleForm.value.pointsPer,
      trigger: ruleForm.value.trigger,
      enabled: ruleForm.value.enabled
    })
    ElMessage.success('积分规则已新增')
  }
  ruleDialogVisible.value = false
}
const deleteRule = (row) => {
  ElMessageBox.confirm(`确定删除规则「${row.action}」？`, '提示', { type: 'warning' }).then(() => {
    const idx = pointsRules.findIndex(r => r.id === row.id)
    if (idx >= 0) pointsRules.splice(idx, 1)
    ElMessage.success('规则已删除')
  }).catch(() => {})
}
const toggleEnabled = (row) => {
  row.enabled = !row.enabled
  ElMessage.success(`规则已${row.enabled ? '启用' : '停用'}`)
}

/* ---------- 抵扣规则 ---------- */
const exchangeRate = ref({ perPoints: 100, perYuan: 1 })
</script>

<template>
<div class="zg-points-rules">

  <!-- 顶部说明 -->
  <div class="top-info">
    <el-card class="rate-card" shadow="hover">
      <Coin class="rate-icon" />
      <div class="rate-content">
        <div class="rate-title">积分抵扣规则</div>
        <div class="rate-value">
          <span class="rate-num">100</span> <span class="rate-unit">积分</span>
          <span class="rate-eq">=</span>
          <span class="rate-num">1</span> <span class="rate-unit">元</span>
        </div>
        <div class="rate-desc">客户可在结算时使用积分抵扣电费，每次最多抵扣订单金额的 50%</div>
      </div>
    </el-card>

    <el-card class="validity-card" shadow="hover">
      <div class="validity-title">📅 积分有效期</div>
      <div class="validity-content">
        <div class="validity-item"><b>有效期：</b>永久有效，不做过期处理</div>
        <div class="validity-item"><b>查询方式：</b>客户登录 App 可查看实时积分余额与变动记录</div>
        <div class="validity-item"><b>异常处理：</b>违规获取的积分将被系统自动清零</div>
      </div>
    </el-card>
  </div>

  <!-- 积分规则表格 -->
  <el-card shadow="hover" class="rules-card">
    <template #header>
      <div class="card-header">
        <span class="card-title">📋 积分获取/消耗规则（共 {{ pointsRules.length }} 条）</span>
        <el-button type="primary" :icon="Plus" @click="openCreate">新增规则</el-button>
      </div>
    </template>

    <el-table :data="pointsRules" stripe border>
      <el-table-column prop="action" label="触发动作" min-width="200">
        <template #default="{ row }">
          <div class="action-cell">
            <span class="action-name">{{ row.action }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="每次积分值" width="140" align="center">
        <template #default="{ row }">
          <span class="points-value" :class="row.pointsPer >= 0 ? 'gain' : 'consume'">
            {{ row.pointsPer > 0 ? '+' : '' }}{{ row.pointsPer }}
          </span>
        </template>
      </el-table-column>
      <el-table-column prop="trigger" label="触发条件" min-width="200" />
      <el-table-column label="启停状态" width="120" align="center">
        <template #default="{ row }">
          <el-switch :model-value="row.enabled" @change="toggleEnabled(row)"
            :active-text="row.enabled ? '启用' : '停用'" />
        </template>
      </el-table-column>
      <el-table-column label="操作" width="140" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" :icon="Edit" @click="openEdit(row)">编辑</el-button>
          <el-button link type="danger" size="small" :icon="Delete" @click="deleteRule(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-alert class="tip" type="info" :closable="false" show-icon>
      <template #title>
        <b>规则说明：</b>积分获取规则正值表示加分；积分兑换抵扣规则负值表示消耗积分（-100 积分 = 1 元）。修改规则立即生效。
      </template>
    </el-alert>
  </el-card>

  <!-- ============ 新增/编辑 Dialog ============ -->
  <el-dialog v-model="ruleDialogVisible" :title="isEdit ? '编辑积分规则' : '新增积分规则'" width="480px" destroy-on-close>
    <el-form label-position="top">
      <el-form-item label="触发动作" required>
        <el-input v-model="ruleForm.action" placeholder="如：扫码共享用电" />
      </el-form-item>
      <el-form-item label="每次积分值" required>
        <el-input-number v-model="ruleForm.pointsPer" :min="-9999" :max="9999" style="width:100%" />
        <div class="form-tip">正数表示获取积分，负数表示消耗积分</div>
      </el-form-item>
      <el-form-item label="触发条件描述" required>
        <el-input v-model="ruleForm.trigger" placeholder="如：每消费1元 / 首次注册" />
      </el-form-item>
      <el-form-item label="规则状态">
        <el-switch :model-value="ruleForm.enabled" @change="v => ruleForm.enabled = v" active-text="启用" inactive-text="停用" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="ruleDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitRule">{{ isEdit ? '保存' : '创建' }}</el-button>
    </template>
  </el-dialog>
</div>
</template>

<style lang="scss" scoped>
.zg-points-rules {
  padding: 16px;
  background: linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
  min-height: 100vh;
  color: #1f2d3d;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* ---- 顶部双卡 ---- */
.top-info { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
.rate-card, .validity-card { border-radius: 10px; }
.rate-card {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
  color: #fff;
}
.rate-icon { font-size: 48px; opacity: .8; margin-bottom: 8px; }
.rate-title { font-size: 14px; opacity: .9; }
.rate-value {
  font-size: 28px; font-weight: 700; margin: 8px 0;
  .rate-num { font-size: 36px; text-shadow: 0 2px 4px rgba(0,0,0,.2); }
  .rate-unit { font-size: 14px; margin: 0 2px; opacity: .9; }
  .rate-eq { margin: 0 12px; font-size: 22px; opacity: .8; }
}
.rate-desc { font-size: 12px; opacity: .85; max-width: 320px; }

.validity-card {
  .validity-title { font-size: 16px; font-weight: 700; margin-bottom: 12px; }
  .validity-item { margin-bottom: 6px; color: #606266; font-size: 14px; }
}

/* ---- 规则表格 ---- */
.rules-card { border-radius: 10px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.card-title { font-weight: 700; font-size: 15px; }
.action-cell { padding: 4px 0; }
.action-name { font-weight: 600; font-size: 14px; }
.points-value { font-size: 18px; font-weight: 700; }
.gain { color: #10b981; }
.consume { color: #ef4444; }
.tip { margin-top: 14px; }
.form-tip { font-size: 12px; color: #909399; margin-top: 4px; display: block; }

@media (max-width: 1200px) {
  .top-info { grid-template-columns: 1fr; }
}
</style>
