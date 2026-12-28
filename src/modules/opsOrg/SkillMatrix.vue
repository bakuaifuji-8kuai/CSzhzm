<!-- 力唯中天数智照明 · 运维组织 · 技能矩阵管理 -->
<template>
  <div class="skill-matrix">
    <div class="top-bar">
      <div>
        <h2>员工技能档案</h2>
        <p class="top-bar__sub">技能标签 · 故障对应技能 · 员工技能打分</p>
      </div>
      <el-button type="primary" @click="activeTab = 'tag'">技能标签库</el-button>
    </div>

    <el-tabs v-model="activeTab" class="main-tabs">
      <!-- Tab 1: 技能标签库 CRUD -->
      <el-tab-pane label="技能标签库" name="tag">
        <div class="tab-toolbar">
          <el-input v-model="tagKw" placeholder="搜索技能名" clearable style="width:240px" />
          <el-button type="primary" @click="openTagDialog()">+ 新增标签</el-button>
        </div>
        <el-table :data="filteredTags" border stripe>
          <el-table-column label="序号" type="index" width="60" />
          <el-table-column label="技能名称" prop="name" width="140">
            <template #default="{ row }">
              <el-tag color="#eef2ff" effect="dark" style="color:#4f46e5">{{ row.name }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="说明" prop="desc" min-width="200" />
          <el-table-column label="所需证书" width="160">
            <template #default="{ row }">
              <el-tag v-if="row.certRequired" type="warning" effect="plain">{{ row.certRequired }}</el-tag>
              <span v-else class="muted">—</span>
            </template>
          </el-table-column>
          <el-table-column label="等级" width="120">
            <template #default="{ row }">
              <span v-if="row.level === 'manager'" class="lvl lvl--mgr">管理层</span>
              <el-rate v-else :model-value="row.level" disabled size="small" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right">
            <template #default="{ $index }">
              <el-button link type="primary" size="small" @click="openTagDialog(filteredTags[$index])">编辑</el-button>
              <el-button link type="danger" size="small" @click="onDeleteTag(filteredTags[$index])">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- Tab 2: 故障类型 → 技能 → 资质 映射 -->
      <el-tab-pane label="故障对应技能和证书" name="mapping">
        <div class="tab-toolbar">
          <el-button type="primary" @click="openMappingDialog()">+ 新增映射</el-button>
        </div>
        <el-table :data="ticketSkillMapping" border stripe>
          <el-table-column label="序号" type="index" width="60" />
          <el-table-column label="故障类型" prop="type" width="140" />
          <el-table-column label="所需技能" min-width="260">
            <template #default="{ row }">
              <el-tag v-for="s in row.skills" :key="s" class="skill-chip">{{ s }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="强制证书" width="180">
            <template #default="{ row }">
              <el-tag v-if="row.cert" type="danger" effect="plain">{{ row.cert }}</el-tag>
              <span v-else class="muted">无</span>
            </template>
          </el-table-column>
          <el-table-column label="已启用派单" width="140">
            <template #default="{ row }">
              <el-tag type="success">✓ 自动校验</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="160" fixed="right">
            <template #default="{ $index }">
              <el-button link type="primary" size="small" @click="openMappingDialog(ticketSkillMapping[$index])">编辑</el-button>
              <el-button link type="danger" size="small" @click="onDeleteMapping(ticketSkillMapping[$index])">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- Tab 3: 每人技能打分 -->
      <el-tab-pane label="员工技能打分（1-5级）" name="staff">
        <el-table :data="scoreTable" border stripe height="620">
          <el-table-column label="工号" prop="id" width="60" fixed />
          <el-table-column label="姓名" prop="name" width="120" fixed>
            <template #default="{ row }">
              <span class="staff-name" :style="{ color: row.color }">●</span> {{ row.name }}
            </template>
          </el-table-column>
          <el-table-column v-for="sk in allSkillNames" :key="sk" :label="sk" :width="130" align="center">
            <template #default="{ row }">
              <el-rate :model-value="getStaffSkillLevel(row.id, sk)" disabled size="small" />
            </template>
          </el-table-column>
        </el-table>
        <p class="hint">💡 打分用于 DispatchBoard 自动推荐算法，技能等级越高推荐分越高。</p>
      </el-tab-pane>
    </el-tabs>

    <!-- Dialog: 技能标签 -->
    <el-dialog v-model="tagDialogVisible" :title="editingTag ? '编辑标签' : '新增标签'" width="460px">
      <el-form :model="tagForm" label-width="100px">
        <el-form-item label="技能名称">
          <el-input v-model="tagForm.name" />
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="tagForm.desc" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="所需证书">
          <el-select v-model="tagForm.certRequired" clearable style="width:100%">
            <el-option label="登高证" value="登高证" />
            <el-option label="380V操作证" value="380V操作证" />
            <el-option label="有限空间作业证" value="有限空间作业证" />
            <el-option label="焊工证" value="焊工证" />
            <el-option label="电工证" value="电工证" />
          </el-select>
        </el-form-item>
        <el-form-item label="难度等级">
          <el-rate v-model="tagForm.level" />
          <el-radio style="margin-left:12px" v-model="tagForm.level" label="manager">管理层</el-radio>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="tagDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveTag">保存</el-button>
      </template>
    </el-dialog>

    <!-- Dialog: 映射 -->
    <el-dialog v-model="mappingDialogVisible" :title="editingMapping ? '编辑映射' : '新增映射'" width="480px">
      <el-form :model="mappingForm" label-width="100px">
        <el-form-item label="故障类型">
          <el-input v-model="mappingForm.type" />
        </el-form-item>
        <el-form-item label="所需技能">
          <el-select v-model="mappingForm.skills" multiple collapse-tags style="width:100%">
            <el-option v-for="s in allSkillNames" :key="s" :label="s" :value="s" />
          </el-select>
        </el-form-item>
        <el-form-item label="强制证书">
          <el-select v-model="mappingForm.cert" clearable style="width:100%">
            <el-option label="登高证" value="登高证" />
            <el-option label="380V操作证" value="380V操作证" />
            <el-option label="有限空间作业证" value="有限空间作业证" />
            <el-option label="焊工证" value="焊工证" />
            <el-option label="电工证" value="电工证" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="mappingDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveMapping">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 力唯中天数智照明 · 运维组织 · SkillMatrix
import { reactive, ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { skillTags, ticketSkillMapping, staff, staffSkillLevels } from '@/shared/stores/opsOrgStore.js'

const activeTab = ref('tag')
const tagKw = ref('')
const tagDialogVisible = ref(false)
const mappingDialogVisible = ref(false)
const editingTag = ref(null)
const editingMapping = ref(null)

const tagForm = reactive({ name: '', desc: '', certRequired: '', level: 2 })
const mappingForm = reactive({ type: '', skills: [], cert: '' })

const filteredTags = computed(() => {
  if (!tagKw.value) return skillTags
  const kw = tagKw.value.toLowerCase()
  return skillTags.filter(t => t.name.toLowerCase().includes(kw) || t.desc.toLowerCase().includes(kw))
})

const allSkillNames = computed(() => {
  const set = new Set()
  skillTags.forEach(s => set.add(s.name))
  ticketSkillMapping.forEach(m => m.skills.forEach(s => set.add(s)))
  staff.forEach(s => (s.skills || []).forEach(sk => set.add(sk)))
  return [...set]
})

const scoreTable = computed(() => staff.map(s => ({ id: s.id, name: s.name, color: s.color })))

const getStaffSkillLevel = (sid, sk) => {
  const lv = staffSkillLevels[sid]?.[sk]
  return lv === undefined ? 0 : (lv === 'manager' ? 5 : lv)
}

const openTagDialog = (row) => {
  editingTag.value = row
  if (row) {
    Object.assign(tagForm, row)
  } else {
    Object.assign(tagForm, { name: '', desc: '', certRequired: '', level: 2 })
  }
  tagDialogVisible.value = true
}

const saveTag = () => {
  if (!tagForm.name) { ElMessage.warning('请填写技能名称'); return }
  if (editingTag.value) {
    Object.assign(editingTag.value, { ...tagForm })
  } else {
    skillTags.push({ ...tagForm })
  }
  ElMessage.success('已保存')
  tagDialogVisible.value = false
}

const onDeleteTag = async (row) => {
  await ElMessageBox.confirm(`删除技能"${row.name}"？`, '提示', { type: 'warning' })
  const idx = skillTags.indexOf(row)
  if (idx >= 0) skillTags.splice(idx, 1)
  ElMessage.success('已删除')
}

const openMappingDialog = (row) => {
  editingMapping.value = row
  if (row) {
    Object.assign(mappingForm, row, { skills: [...row.skills] })
  } else {
    Object.assign(mappingForm, { type: '', skills: [], cert: '' })
  }
  mappingDialogVisible.value = true
}

const saveMapping = () => {
  if (!mappingForm.type) { ElMessage.warning('请填写故障类型'); return }
  if (editingMapping.value) {
    Object.assign(editingMapping.value, { ...mappingForm, skills: [...mappingForm.skills] })
  } else {
    ticketSkillMapping.push({ ...mappingForm, skills: [...mappingForm.skills] })
  }
  ElMessage.success('已保存')
  mappingDialogVisible.value = false
}

const onDeleteMapping = async (row) => {
  await ElMessageBox.confirm(`删除"${row.type}"映射？`, '提示', { type: 'warning' })
  const idx = ticketSkillMapping.indexOf(row)
  if (idx >= 0) ticketSkillMapping.splice(idx, 1)
  ElMessage.success('已删除')
}
</script>

<style scoped lang="scss">
.skill-matrix {
  padding: 16px;
  background: var(--zg-canvas-mist);
  min-height: calc(100vh - 100px);
  font-family: var(--zg-font-sans);
}
.top-bar {
  display: flex; justify-content: space-between; align-items: center;
  background: var(--zg-surface-card); border-radius: var(--zg-radius-lg);
  padding: 18px 24px; box-shadow: var(--zg-shadow-card); margin-bottom: 16px;
  h2 { margin: 0; font-size: 20px; }
  &__sub { margin: 4px 0 0; font-size: 13px; color: var(--zg-ink-tertiary); }
}

.main-tabs { background: var(--zg-surface-card); border-radius: var(--zg-radius-lg); padding: 16px; box-shadow: var(--zg-shadow-card); }
.tab-toolbar { display: flex; gap: 10px; margin-bottom: 14px; }

.skill-chip { margin: 2px; }
.muted { color: var(--zg-ink-tertiary); }
.lvl { font-size: 12px; padding: 2px 10px; border-radius: 999px; background: var(--zg-rose-soft); color: var(--zg-rose-danger); font-weight: 600; }
.staff-name { margin-right: 4px; }
.hint { font-size: 12px; color: var(--zg-ink-tertiary); margin-top: 10px; }
</style>
