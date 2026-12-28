// 力唯中天数智照明 · 杆桩运营 · 手工标签管理
<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, PriceTag, User } from '@element-plus/icons-vue'
import {
  tagLibrary, customers,
  addTag, removeTag
} from '@/shared/stores/customerStore'

/* ---------- 新建/编辑 Drawer ---------- */
const drawerVisible = ref(false)
const isEdit = ref(false)
const editingTag = ref(null)
const tagForm = ref({ id: '', name: '', color: '#409eff', type: 'manual' })

const openCreate = () => {
  isEdit.value = false
  tagForm.value = { id: '', name: '', color: '#409eff', type: 'manual' }
  drawerVisible.value = true
}
const openEdit = (row) => {
  isEdit.value = true
  editingTag.value = row
  tagForm.value = { id: row.id, name: row.name, color: row.color, type: row.type }
  drawerVisible.value = true
}
const submitTag = () => {
  if (!tagForm.value.name) return ElMessage.warning('请填写标签名')
  if (isEdit.value) {
    editingTag.value.name = tagForm.value.name
    editingTag.value.color = tagForm.value.color
    ElMessage.success('标签已更新')
  } else {
    const newTag = {
      id: 't' + Date.now(),
      name: tagForm.value.name,
      color: tagForm.value.color,
      type: 'manual',
      createTime: Date.now()
    }
    tagLibrary.push(newTag)
    ElMessage.success('标签已创建')
  }
  drawerVisible.value = false
}
const deleteTag = (row) => {
  if (row.type === 'auto') return ElMessage.warning('自动标签不可删除')
  ElMessageBox.confirm(`确定删除标签「${row.name}」？删除后将从所有客户身上移除。`, '提示', { type: 'warning' }).then(() => {
    // 从所有客户身上移除
    customers.forEach(c => {
      if (c.tags.includes(row.name)) c.tags = c.tags.filter(t => t !== row.name)
    })
    // 从标签库移除
    const idx = tagLibrary.findIndex(t => t.id === row.id)
    if (idx >= 0) tagLibrary.splice(idx, 1)
    ElMessage.success('标签已删除')
  }).catch(() => {})
}

/* ---------- 关联客户数（computed） ---------- */
const getTagCount = (tagName) => customers.filter(c => c.tags.includes(tagName)).length

/* ---------- 批量打标 Dialog ---------- */
const batchDialogVisible = ref(false)
const batchSelectedIds = ref([])
const batchMode = ref('add')
const batchTag = ref('')

const openBatch = () => {
  batchSelectedIds.value = []
  batchMode.value = 'add'
  batchTag.value = ''
  batchDialogVisible.value = true
}
const submitBatch = () => {
  if (!batchSelectedIds.value.length) return ElMessage.warning('请先选择客户')
  if (!batchTag.value) return ElMessage.warning('请选择标签')
  batchSelectedIds.value.forEach(id => {
    if (batchMode.value === 'add') addTag(id, batchTag.value)
    else removeTag(id, batchTag.value)
  })
  ElMessage.success(`已${batchMode.value === 'add' ? '添加' : '移除'}标签「${batchTag.value}」，影响 ${batchSelectedIds.value.length} 个客户`)
  batchDialogVisible.value = false
}

/* ---------- 标签客户预览 Drawer ---------- */
const previewDrawerVisible = ref(false)
const previewTag = ref(null)
const previewCustomers = computed(() => {
  if (!previewTag.value) return []
  return customers.filter(c => c.tags.includes(previewTag.value.name))
})
const openPreview = (row) => {
  previewTag.value = row
  previewDrawerVisible.value = true
}

/* ---------- 工具 ---------- */
const formatTime = (ts) => {
  if (!ts) return '-'
  const d = new Date(ts)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
const typeTag = (t) => t === 'auto' ? '自动' : '手工'
const typeColor = (t) => t === 'auto' ? 'success' : 'warning'
</script>

<template>
<div class="zg-tag-manage">

  <!-- 顶部操作区 -->
  <el-card class="top-bar" shadow="hover">
    <div class="top-content">
      <div class="title">🏷️ 标签管理中心</div>
      <div class="actions">
        <el-button type="primary" :icon="Plus" @click="openCreate">新建标签</el-button>
        <el-button type="success" :icon="PriceTag" @click="openBatch">批量打标</el-button>
      </div>
    </div>
  </el-card>

  <!-- 标签库表格 -->
  <el-card shadow="hover" class="tag-table-card">
    <template #header><span>📚 标签库（共 {{ tagLibrary.length }} 个）</span></template>
    <el-table :data="tagLibrary" stripe border>
      <el-table-column label="标签预览" width="200">
        <template #default="{ row }">
          <el-tag :color="row.color" effect="dark" style="border:none;font-size:14px;padding:6px 14px">{{ row.name }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="标签名" width="140" />
      <el-table-column label="颜色" width="100">
        <template #default="{ row }">
          <div class="color-demo" :style="{ background: row.color }"></div>
        </template>
      </el-table-column>
      <el-table-column label="类型" width="100">
        <template #default="{ row }">
          <el-tag :type="typeColor(row.type)" size="small">{{ typeTag(row.type) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="关联客户数" width="140" align="center">
        <template #default="{ row }">
          <el-link type="primary" @click="openPreview(row)">
            <User class="mini-icon" /> {{ getTagCount(row.name) }} 人
          </el-link>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" width="130">
        <template #default="{ row }">{{ formatTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" :icon="User" @click="openPreview(row)">预览客户</el-button>
          <el-button link type="primary" size="small" :icon="Edit" :disabled="row.type === 'auto'" @click="openEdit(row)">编辑</el-button>
          <el-button link type="danger" size="small" :icon="Delete" :disabled="row.type === 'auto'" @click="deleteTag(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-alert class="tag-tip" type="info" :closable="false" show-icon>
      <template #title>
        <b>说明：</b>自动标签由系统规则引擎维护（每天凌晨自动运行），手工标签由运营人员手动创建和维护。
      </template>
    </el-alert>
  </el-card>

  <!-- ============ 新建/编辑 Drawer ============ -->
  <el-drawer v-model="drawerVisible" :title="isEdit ? '编辑标签' : '新建标签'" size="420px" destroy-on-close>
    <el-form label-position="top">
      <el-form-item label="标签名" required>
        <el-input v-model="tagForm.name" placeholder="如：VIP重点维护" />
      </el-form-item>
      <el-form-item label="标签颜色">
        <el-color-picker v-model="tagForm.color" show-alpha />
        <span class="form-tip">当前颜色：{{ tagForm.color }}</span>
      </el-form-item>
      <el-form-item label="标签类型">
        <el-tag :type="tagForm.type === 'manual' ? 'warning' : 'success'">{{ tagForm.type === 'manual' ? '手工标签' : '自动标签' }}</el-tag>
      </el-form-item>
      <el-divider content-position="left">预览</el-divider>
      <div class="preview-area">
        <el-tag :color="tagForm.color" effect="dark" style="border:none;font-size:16px;padding:8px 18px">
          {{ tagForm.name || '标签名预览' }}
        </el-tag>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="drawerVisible = false">取消</el-button>
      <el-button type="primary" @click="submitTag">{{ isEdit ? '保存' : '创建' }}</el-button>
    </template>
  </el-drawer>

  <!-- ============ 批量打标 Dialog ============ -->
  <el-dialog v-model="batchDialogVisible" title="批量打标" width="680px" destroy-on-close>
    <el-form label-position="top">
      <el-form-item label="操作模式" required>
        <el-radio-group v-model="batchMode">
          <el-radio value="add">➕ 批量添加标签</el-radio>
          <el-radio value="remove">➖ 批量移除标签</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="batchMode === 'add' ? '选择标签（添加）' : '选择标签（移除）'" required>
        <el-select v-model="batchTag" placeholder="请选择标签" style="width:100%">
          <el-option v-for="t in tagLibrary" :key="t.id" :label="t.name" :value="t.name">
            <span style="display:flex;align-items:center">
              <span class="color-demo-sm" :style="{ background: t.color }"></span>
              {{ t.name }} ({{ t.type === 'auto' ? '自动' : '手工' }})
            </span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="目标客户（多选）" required>
        <el-select v-model="batchSelectedIds" multiple filterable placeholder="请选择目标客户" style="width:100%">
          <el-option v-for="c in customers" :key="c.id" :label="`${c.id} - ${c.name}`" :value="c.id">
            <span>{{ c.id }}</span>
            <span style="float:right;color:#8492a6;font-size:13px">{{ c.name }}</span>
          </el-option>
        </el-select>
        <div class="form-tip">已选择 {{ batchSelectedIds.length }} 个客户</div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="batchDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitBatch">确认执行</el-button>
    </template>
  </el-dialog>

  <!-- ============ 标签客户预览 Drawer ============ -->
  <el-drawer v-model="previewDrawerVisible" title="标签关联客户" size="520px" destroy-on-close>
    <div v-if="previewTag" class="preview-tag-info">
      <el-tag :color="previewTag.color" effect="dark" style="border:none;font-size:16px;padding:8px 18px">{{ previewTag.name }}</el-tag>
      <span class="preview-count">共 {{ previewCustomers.length }} 个客户</span>
    </div>
    <el-table v-if="previewCustomers.length" :data="previewCustomers" stripe max-height="520">
      <el-table-column prop="id" label="ID" width="100" />
      <el-table-column prop="name" label="客户名称" />
      <el-table-column label="类型" width="80">
        <template #default="{ row }">
          <el-tag :type="row.type === 'C' ? 'success' : 'primary'" size="small">{{ row.type }}端</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="area" label="区域" width="100" />
    </el-table>
    <el-empty v-else description="暂无关联客户" />
  </el-drawer>
</div>
</template>

<style lang="scss" scoped>
.zg-tag-manage {
  padding: 16px;
  background: linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
  min-height: 100vh;
  color: #1f2d3d;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.top-bar {
  border-radius: 10px;
  margin-bottom: 16px;
  background: linear-gradient(135deg, #eaf3ff, #f6f9ff);
  border-left: 4px solid #409eff;
}
.top-content {
  display: flex; justify-content: space-between; align-items: center;
}
.title { font-size: 20px; font-weight: 700; }

.tag-table-card { border-radius: 10px; }
.color-demo {
  width: 28px; height: 18px; border-radius: 4px;
  display: inline-block; border: 1px solid #e5e7eb;
}
.color-demo-sm {
  width: 14px; height: 10px; border-radius: 2px;
  display: inline-block; margin-right: 6px;
}

.tag-tip { margin-top: 14px; }
.form-tip { font-size: 12px; color: #909399; margin-top: 4px; display: block; }
.preview-area {
  padding: 20px; background: #f9fafb; border-radius: 6px;
  display: flex; justify-content: center; align-items: center;
}
.preview-tag-info {
  display: flex; align-items: center; gap: 14px; margin-bottom: 16px;
  padding-bottom: 12px; border-bottom: 1px solid #e5e7eb;
}
.preview-count { color: #606266; font-weight: 600; }
.mini-icon { font-size: 14px; margin-right: 2px; }
</style>
