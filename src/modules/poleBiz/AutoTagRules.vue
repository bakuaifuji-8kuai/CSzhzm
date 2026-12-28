// 力唯中天数智照明 · 杆桩运营 · 自动标签规则引擎
<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, VideoPlay, Refresh, Lightning, Setting } from '@element-plus/icons-vue'
import {
  autoTagRules, tagLibrary, customers,
  runAutoTagRules, addTag, removeTag
} from '@/shared/stores/customerStore'

/* ---------- 规则编辑器 Dialog ---------- */
const ruleDialogVisible = ref(false)
const isEdit = ref(false)
const editingRule = ref(null)
const ruleForm = ref({
  id: '', tagId: '', tagName: '', enabled: true,
  conditions: [{ field: 'totalAmount', op: '>=', value: 1000 }],
  updateMode: '定时'
})

const availableFields = [
  { field: 'totalAmount', label: '累计消费(元)' },
  { field: 'totalOrders', label: '累计订单数' },
  { field: 'lastOrderDays', label: '最近下单天数' },
  { field: 'registerDays', label: '注册天数' },
  { field: 'points', label: '当前积分' },
  { field: 'deviceCount', label: '绑定设备数' }
]
const operators = ['>', '>=', '<', '<=', '==']

const openCreate = () => {
  isEdit.value = false
  ruleForm.value = {
    id: '', tagId: '', tagName: '', enabled: true,
    conditions: [{ field: 'totalAmount', op: '>=', value: 1000 }],
    updateMode: '定时'
  }
  ruleDialogVisible.value = true
}
const openEdit = (row) => {
  isEdit.value = true
  editingRule.value = row
  ruleForm.value = JSON.parse(JSON.stringify(row))
  ruleDialogVisible.value = true
}
const addCondition = () => {
  ruleForm.value.conditions.push({ field: 'totalAmount', op: '>=', value: 1000 })
}
const removeCondition = (idx) => {
  if (ruleForm.value.conditions.length <= 1) return ElMessage.warning('至少保留一个条件')
  ruleForm.value.conditions.splice(idx, 1)
}

const selectedTagInfo = computed(() => {
  const tag = tagLibrary.find(t => t.id === ruleForm.value.tagId)
  return tag || null
})

const submitRule = () => {
  if (!ruleForm.value.tagId) return ElMessage.warning('请选择目标标签')
  if (!ruleForm.value.conditions.length) return ElMessage.warning('请至少配置一个条件')
  const tag = tagLibrary.find(t => t.id === ruleForm.value.tagId)
  if (!tag) return ElMessage.warning('标签不存在')

  if (isEdit.value) {
    Object.assign(editingRule.value, {
      tagId: ruleForm.value.tagId,
      tagName: tag.name,
      conditions: JSON.parse(JSON.stringify(ruleForm.value.conditions)),
      updateMode: ruleForm.value.updateMode,
      enabled: ruleForm.value.enabled
    })
    ElMessage.success('规则已更新')
  } else {
    autoTagRules.push({
      id: 'rule-' + Date.now(),
      tagId: ruleForm.value.tagId,
      tagName: tag.name,
      enabled: ruleForm.value.enabled,
      conditions: JSON.parse(JSON.stringify(ruleForm.value.conditions)),
      updateMode: ruleForm.value.updateMode,
      lastRun: null,
      hitCount: 0
    })
    ElMessage.success('规则已创建')
  }
  ruleDialogVisible.value = false
}

const deleteRule = (row) => {
  ElMessageBox.confirm(`确定删除规则「${row.tagName}自动打标」？`, '提示', { type: 'warning' }).then(() => {
    const idx = autoTagRules.findIndex(r => r.id === row.id)
    if (idx >= 0) autoTagRules.splice(idx, 1)
    ElMessage.success('规则已删除')
  }).catch(() => {})
}

/* ---------- 启停开关 ---------- */
const toggleEnabled = (row) => {
  row.enabled = !row.enabled
  ElMessage.success(`规则已${row.enabled ? '启用' : '停用'}`)
}

/* ---------- 规则试运行（只模拟） ---------- */
const previewDialogVisible = ref(false)
const previewRule = ref(null)
const previewHits = computed(() => {
  if (!previewRule.value) return []
  const now = Date.now()
  return customers.filter(c => {
    return previewRule.value.conditions.every(cond => {
      let val
      if (cond.field === 'lastOrderDays') val = Math.floor((now - c.lastOrderTime) / 86400000)
      else if (cond.field === 'registerDays') val = Math.floor((now - c.regTime) / 86400000)
      else if (cond.field === 'deviceCount') val = c.devices.length
      else val = c[cond.field] || 0
      if (cond.op === '>=') return val >= cond.value
      if (cond.op === '>') return val > cond.value
      if (cond.op === '<=') return val <= cond.value
      if (cond.op === '<') return val < cond.value
      if (cond.op === '==') return val === cond.value
      return false
    })
  })
})
const openPreview = (row) => {
  previewRule.value = row
  previewDialogVisible.value = true
}
const runPreviewAndExecute = () => {
  if (!previewRule.value) return
  const hitNames = previewHits.value.map(c => c.name)
  runAutoTagRules()
  ElMessage.success(`已执行规则，命中 ${hitNames.length} 个客户：${hitNames.slice(0, 3).join('、')}${hitNames.length > 3 ? '...' : ''}`)
  previewDialogVisible.value = false
}

/* ---------- 全局手动运行 ---------- */
const runAllRules = () => {
  ElMessageBox.confirm('确定立即运行所有自动标签规则？将覆盖客户标签。', '提示', { type: 'warning' }).then(() => {
    runAutoTagRules()
    ElMessage.success('规则引擎运行完成')
  }).catch(() => {})
}

/* ---------- 工具 ---------- */
const formatTime = (ts) => {
  if (!ts) return '从未运行'
  const d = new Date(ts)
  return `${d.getMonth()+1}-${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}
const condDesc = (cond) => {
  const field = availableFields.find(f => f.field === cond.field)
  return `${field ? field.label : cond.field} ${cond.op} ${cond.value}`
}
</script>

<template>
<div class="zg-auto-tag">

  <!-- 顶部操作区 -->
  <el-card class="top-bar" shadow="hover">
    <div class="top-content">
      <div class="title">⚙️ 自动标签规则引擎</div>
      <div class="actions">
        <el-button type="warning" :icon="Refresh" @click="runAllRules">🔄 立即运行全部规则</el-button>
        <el-button type="primary" :icon="Plus" @click="openCreate">新建规则</el-button>
      </div>
    </div>
  </el-card>

  <!-- 规则列表卡片 -->
  <div class="rule-grid">
    <el-card v-for="rule in autoTagRules" :key="rule.id" class="rule-card" shadow="hover">
      <div class="rule-header">
        <div class="rule-title">
          <el-tag size="large" effect="dark">{{ rule.tagName }}</el-tag>
          <span class="rule-name">自动打标规则</span>
        </div>
        <el-switch :model-value="rule.enabled" @change="toggleEnabled(rule)" active-text="启用" inactive-text="停用" />
      </div>
      <div class="rule-body">
        <div class="rule-conditions">
          <div class="cond-label">命中条件（AND）：</div>
          <div class="cond-list">
            <el-tag v-for="(c, i) in rule.conditions" :key="i" size="small" class="cond-tag">{{ condDesc(c) }}</el-tag>
          </div>
        </div>
        <div class="rule-stats">
          <div class="stat-item">
            <div class="stat-num">{{ rule.hitCount }}</div>
            <div class="stat-label">命中人数</div>
          </div>
          <div class="stat-item">
            <div class="stat-num">{{ formatTime(rule.lastRun) }}</div>
            <div class="stat-label">最后运行</div>
          </div>
          <div class="stat-item">
            <div class="stat-num">{{ rule.updateMode }}</div>
            <div class="stat-label">执行模式</div>
          </div>
        </div>
      </div>
      <div class="rule-footer">
        <el-button link type="primary" size="small" :icon="VideoPlay" @click="openPreview(rule)">预览命中</el-button>
        <el-button link type="primary" size="small" :icon="Edit" @click="openEdit(rule)">编辑</el-button>
        <el-button link type="danger" size="small" :icon="Delete" @click="deleteRule(rule)">删除</el-button>
      </div>
    </el-card>
  </div>

  <!-- ============ 规则编辑器 Dialog ============ -->
  <el-dialog v-model="ruleDialogVisible" :title="isEdit ? '编辑自动标签规则' : '新建自动标签规则'" width="680px" destroy-on-close>
    <el-form label-position="top">
      <el-form-item label="目标标签" required>
        <el-select v-model="ruleForm.tagId" placeholder="请选择目标标签" style="width:100%">
          <el-option v-for="t in tagLibrary" :key="t.id" :label="t.name" :value="t.id">
            <span style="display:flex;align-items:center">
              <span class="color-demo-sm" :style="{ background: t.color }"></span>
              {{ t.name }} ({{ t.type === 'auto' ? '自动' : '手工' }})
            </span>
          </el-option>
        </el-select>
        <div v-if="selectedTagInfo" class="tag-preview">
          <el-tag :color="selectedTagInfo.color" effect="dark" style="border:none">{{ selectedTagInfo.name }}</el-tag>
        </div>
      </el-form-item>

      <el-form-item label="执行模式">
        <el-radio-group v-model="ruleForm.updateMode">
          <el-radio value="定时">🕐 定时（每日凌晨 2:00 执行）</el-radio>
          <el-radio value="手动触发">👤 仅手动触发</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="命中条件（多条件 AND 组合）" required>
        <div class="condition-list">
          <div v-for="(cond, idx) in ruleForm.conditions" :key="idx" class="condition-row">
            <span class="cond-idx">#{{ idx + 1 }}</span>
            <el-select v-model="cond.field" style="width:180px">
              <el-option v-for="f in availableFields" :key="f.field" :label="f.label" :value="f.field" />
            </el-select>
            <el-select v-model="cond.op" style="width:90px">
              <el-option v-for="op in operators" :key="op" :label="op" :value="op" />
            </el-select>
            <el-input-number v-model="cond.value" :min="0" style="width:130px" />
            <el-button link type="danger" size="small" @click="removeCondition(idx)">删除</el-button>
          </div>
          <el-button type="dashed" class="add-cond-btn" @click="addCondition">+ 添加条件</el-button>
        </div>
      </el-form-item>

      <el-form-item label="规则状态">
        <el-switch :model-value="ruleForm.enabled" @change="v => ruleForm.enabled = v" active-text="启用" inactive-text="停用" />
      </el-form-item>

      <el-alert type="info" :closable="false" show-icon>
        <template #title>
          ⚠️ 规则说明：当客户满足所有 AND 条件时自动打上目标标签；不满足时自动移除该标签。
        </template>
      </el-alert>
    </el-form>
    <template #footer>
      <el-button @click="ruleDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitRule">{{ isEdit ? '保存' : '创建' }}</el-button>
    </template>
  </el-dialog>

  <!-- ============ 规则试运行预览 Dialog ============ -->
  <el-dialog v-model="previewDialogVisible" title="规则试运行预览" width="620px" destroy-on-close>
    <div v-if="previewRule">
      <div class="preview-header">
        <div class="preview-tag">
          <el-tag size="large" effect="dark">{{ previewRule.tagName }}</el-tag>
        </div>
        <div class="preview-summary">
          <span class="hit-num">🎯 命中客户 <b>{{ previewHits.length }}</b> 人</span>
          <span class="total-num">/ 总客户 {{ customers.length }} 人</span>
        </div>
      </div>
      <el-divider content-position="left">命中客户列表</el-divider>
      <el-table :data="previewHits" stripe max-height="380">
        <el-table-column prop="id" label="客户ID" width="100" />
        <el-table-column prop="name" label="客户名称" />
        <el-table-column label="类型" width="80">
          <template #default="{ row }">
            <el-tag :type="row.type === 'C' ? 'success' : 'primary'" size="small">{{ row.type }}端</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="layer" label="分层" width="90" />
      </el-table>
      <el-empty v-if="!previewHits.length" description="暂无客户命中此规则" />
    </div>
    <template #footer>
      <el-button @click="previewDialogVisible = false">关闭</el-button>
      <el-button type="warning" :icon="Lightning" @click="runPreviewAndExecute">🚀 立即执行规则</el-button>
    </template>
  </el-dialog>
</div>
</template>

<style lang="scss" scoped>
.zg-auto-tag {
  padding: 16px;
  background: linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
  min-height: 100vh;
  color: #1f2d3d;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.top-bar {
  border-radius: 10px; margin-bottom: 16px;
  background: linear-gradient(135deg, #ede9fe, #f5f3ff);
  border-left: 4px solid #8b5cf6;
}
.top-content { display: flex; justify-content: space-between; align-items: center; }
.title { font-size: 20px; font-weight: 700; }

/* ---- 规则卡片 ---- */
.rule-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px;
}
.rule-card { border-radius: 10px; }
.rule-header {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px;
  padding-bottom: 12px; border-bottom: 1px solid #f3f4f6;
}
.rule-title { display: flex; align-items: center; gap: 10px; }
.rule-name { font-weight: 600; color: #374151; }

.rule-body { margin-bottom: 14px; }
.rule-conditions { margin-bottom: 12px; }
.cond-label { font-size: 12px; color: #9ca3af; margin-bottom: 6px; }
.cond-list { display: flex; flex-wrap: wrap; gap: 6px; }
.cond-tag { font-family: 'Courier New', monospace; background: #f9fafb !important; border: 1px solid #e5e7eb !important; color: #374151 !important; }

.rule-stats {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
  background: #f9fafb; border-radius: 6px; padding: 10px;
  .stat-item { text-align: center; }
  .stat-num { font-size: 16px; font-weight: 700; color: #1f2937; }
  .stat-label { font-size: 11px; color: #9ca3af; margin-top: 2px; }
}

.rule-footer {
  display: flex; gap: 4px;
  padding-top: 10px; border-top: 1px solid #f3f4f6;
}

/* ---- 条件编辑 ---- */
.condition-list {
  background: #f9fafb; border-radius: 8px; padding: 14px;
}
.condition-row {
  display: flex; align-items: center; gap: 8px; margin-bottom: 8px;
  .cond-idx { color: #9ca3af; font-weight: 600; width: 22px; }
}
.add-cond-btn { width: 100%; color: #6366f1; }
.tag-preview { margin-top: 10px; }
.color-demo-sm { width: 14px; height: 10px; border-radius: 2px; display: inline-block; margin-right: 6px; }

/* ---- 试运行预览 ---- */
.preview-header {
  display: flex; justify-content: space-between; align-items: center;
  background: linear-gradient(135deg, #fef3c7, #fde68a); padding: 14px; border-radius: 8px;
}
.preview-summary { color: #92400e; }
.hit-num b { font-size: 20px; margin: 0 4px; }
.total-num { color: #b45309; }

@media (max-width: 1200px) {
  .rule-grid { grid-template-columns: 1fr; }
}
</style>
