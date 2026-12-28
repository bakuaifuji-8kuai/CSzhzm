<!--
  力唯中天数智照明 · 资产管控 · 新增/编辑 表单 Dialog
  - 独立表单，不依赖 AssetDetail
  - 支持新增（mode='create'）和编辑（mode='edit'）
  - defineExpose({ open })
-->
<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="680px"
    :close-on-click-modal="false"
    class="zg-am-form-dialog"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
      class="zg-am-form"
    >
      <!-- 业务类型分组 -->
      <div class="zg-am-form__group">
        <div class="zg-am-form__group-title">基础信息</div>
        <div class="zg-am-form__grid zg-am-form__grid--2">
          <el-form-item label="资产编码" prop="code">
            <el-input v-model="form.code" :disabled="mode === 'edit'" />
          </el-form-item>
          <el-form-item label="资产名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入资产名称" />
          </el-form-item>
          <el-form-item label="资产分类" prop="category">
            <el-select v-model="form.category" class="w-full">
              <el-option label="灯杆" value="pole" />
              <el-option label="灯具" value="lamp" />
              <el-option label="配电箱" value="box" />
              <el-option label="摄像头" value="cam" />
              <el-option label="充电桩" value="charger" />
              <el-option label="控制模块" value="ctrl" />
            </el-select>
          </el-form-item>
          <el-form-item label="资产型号" prop="model">
            <el-input v-model="form.model" placeholder="如：亚明 150W LED" />
          </el-form-item>
          <el-form-item label="品牌" prop="brand">
            <el-input v-model="form.brand" placeholder="如：亚明/飞利浦/欧普" />
          </el-form-item>
          <el-form-item label="规格参数">
            <el-input v-model="form.spec" placeholder="如：AC220V / IP66 / 50000h" />
          </el-form-item>
        </div>
      </div>

      <div class="zg-am-form__group">
        <div class="zg-am-form__group-title">采购与安装</div>
        <div class="zg-am-form__grid zg-am-form__grid--2">
          <el-form-item label="采购日期" prop="purchaseDate">
            <el-date-picker v-model="form.purchaseDate" type="date" class="w-full" value-format="YYYY-MM-DD" />
          </el-form-item>
          <el-form-item label="安装日期">
            <el-date-picker v-model="form.installDate" type="date" class="w-full" value-format="YYYY-MM-DD" />
          </el-form-item>
          <el-form-item label="原值 (元)" prop="original">
            <el-input-number v-model="form.original" :min="0" :step="100" controls-position="right" class="w-full" />
          </el-form-item>
          <el-form-item label="质保年限">
            <el-input-number v-model="form.warrantyYears" :min="1" :max="10" controls-position="right" class="w-full" />
          </el-form-item>
          <el-form-item label="折旧年限">
            <el-input-number v-model="form.depreciationYears" :min="1" :max="20" controls-position="right" class="w-full" />
          </el-form-item>
          <el-form-item label="残值率 (%)">
            <el-input-number v-model="form.residualRatePct" :min="0" :max="50" controls-position="right" class="w-full" />
          </el-form-item>
        </div>
      </div>

      <div class="zg-am-form__group">
        <div class="zg-am-form__group-title">位置与状态</div>
        <div class="zg-am-form__grid zg-am-form__grid--2">
          <el-form-item label="杆桩编号">
            <el-input v-model="form.poleNo" placeholder="如：LX2024-001" />
          </el-form-item>
          <el-form-item label="供应商">
            <el-input v-model="form.vendor" placeholder="请输入供应商名称" />
          </el-form-item>
          <el-form-item label="物理位置" :span="2">
            <el-input v-model="form.location" placeholder="如：长沙市岳麓区先导路与金星大道交叉口" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="form.statusKey" class="w-full">
              <el-option label="已入库" value="idle" />
              <el-option label="安装中" value="installing" />
              <el-option label="在用" value="inService" />
              <el-option label="维修中" value="repairing" />
              <el-option label="已报废" value="scrapped" />
              <el-option label="已回收" value="recycled" />
            </el-select>
          </el-form-item>
        </div>
      </div>
    </el-form>

    <template #footer>
      <div class="zg-am-form__footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="onSubmit"><el-icon><Check /></el-icon>{{ mode === 'create' ? '创建资产' : '保存修改' }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Check } from '@element-plus/icons-vue'

const emit = defineEmits<{
  (e: 'created', form: any): void
  (e: 'updated', form: any): void
}>()

const visible = ref(false)
const mode = ref<'create' | 'edit'>('create')
const formRef = ref<FormInstance>()

interface AssetForm {
  id: number
  code: string
  name: string
  category: string
  model: string
  brand: string
  spec: string
  purchaseDate: string
  installDate: string
  original: number
  warrantyYears: number
  depreciationYears: number
  residualRatePct: number
  poleNo: string
  vendor: string
  location: string
  statusKey: string
  statusLabel: string
}

const form = reactive<AssetForm>({
  id: 0, code: '', name: '', category: 'lamp', model: '', brand: '', spec: '',
  purchaseDate: '', installDate: '', original: 0, warrantyYears: 3,
  depreciationYears: 5, residualRatePct: 5, poleNo: '', vendor: '', location: '',
  statusKey: 'inService', statusLabel: '在役',
})

const rules: FormRules = {
  code: [{ required: true, message: '请输入资产编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入资产名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择资产分类', trigger: 'change' }],
  model: [{ required: true, message: '请输入型号', trigger: 'blur' }],
  purchaseDate: [{ required: true, message: '请选择采购日期', trigger: 'change' }],
  original: [{ required: true, message: '请输入原值', trigger: 'blur' }],
}

const dialogTitle = computed(() => mode.value === 'create' ? '🆕 新增资产登记' : `✏️ 编辑资产 · ${form.code}`)

function resetForm() {
  Object.assign(form, {
    id: 0, code: '', name: '', category: 'lamp', model: '', brand: '', spec: '',
    purchaseDate: '', installDate: '', original: 0, warrantyYears: 3,
    depreciationYears: 5, residualRatePct: 5, poleNo: '', vendor: '', location: '',
    statusKey: 'inService', statusLabel: '在役',
  })
}

function open(row?: any) {
  resetForm()
  if (row) {
    mode.value = 'edit'
    Object.assign(form, {
      id: row.id,
      code: row.code,
      name: row.name || row.model || '',
      category: row.categoryKey || row.category || 'lamp',
      model: row.model || '',
      brand: row.brand || '',
      spec: row.spec || '',
      purchaseDate: row.purchaseDate || '',
      installDate: row.installDate || row.purchaseDate || '',
      original: row.original || 0,
      warrantyYears: row.warrantyYears || 3,
      depreciationYears: row.depreciationYears || 5,
      residualRatePct: Math.round((row.residualRate || 0.05) * 100),
      poleNo: row.poleNo || '',
      vendor: row.vendor || '',
      location: row.location || '',
      statusKey: row.statusKey || 'inService',
      statusLabel: row.statusLabel || '在役',
    })
  } else {
    mode.value = 'create'
    // 新增时自动生成一个编码前缀
    form.code = 'ASSET-' + new Date().getFullYear() + '-'
  }
  visible.value = true
  formRef.value?.clearValidate()
}

async function onSubmit() {
  try {
    await formRef.value?.validate()
    const payload = { ...form, residualRate: form.residualRatePct / 100 }
    if (mode.value === 'create') {
      emit('created', payload)
      ElMessage.success(`✅ 资产 ${payload.code} 已创建`)
    } else {
      emit('updated', payload)
      ElMessage.success(`✅ 资产 ${payload.code} 已更新`)
    }
    visible.value = false
  } catch {
    ElMessage.warning('请填写必填项')
  }
}

defineExpose({ open })
</script>

<style scoped lang="scss">
.zg-am-form-dialog {
  :deep(.el-dialog__header) {
    padding: 18px 24px 12px;
    border-bottom: 1px solid #f1f5f9;
    .el-dialog__title { font-weight: 700; font-size: 16px; color: #1e293b; }
  }
  :deep(.el-dialog__body) { padding: 20px 24px 8px; }
  :deep(.el-dialog__footer) { padding: 12px 24px 18px; border-top: 1px solid #f1f5f9; }
}
.zg-am-form {
  &__group { margin-bottom: 18px; }
  &__group-title {
    font-size: 13px; font-weight: 600; color: #6366f1;
    padding-left: 10px; margin-bottom: 14px;
    border-left: 3px solid #6366f1;
    background: linear-gradient(90deg, rgba(99,102,241,0.08), transparent);
    line-height: 22px;
  }
  &__grid {
    display: grid; grid-template-columns: repeat(2, 1fr); gap-x: 20px;
  }
  &__footer {
    display: flex; justify-content: flex-end; gap: 10px;
  }
}
</style>
