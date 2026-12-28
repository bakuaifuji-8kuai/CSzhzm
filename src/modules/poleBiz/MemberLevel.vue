// 力唯中天数智照明 · 杆桩运营 · 会员等级配置
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Star } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import { memberLevelConfig, CUSTOMER_LEVEL, levelStats, customers } from '@/shared/stores/customerStore'

/* ---------- 新增/编辑 Dialog ---------- */
const levelDialogVisible = ref(false)
const isEdit = ref(false)
const editingLevel = ref(null)
const levelForm = ref({
  level: '', minPoints: 0, discount: 1.0, benefits: [], sort: 1
})

const allBenefitOptions = [
  '基础权益', '生日礼券', '免费换绑1次/年', '优先客服',
  '换绑5折', '专属客户经理', '新设备先体验',
  '换绑免费', '季度专属活动', '24h客服', '运营策略优先参与',
  '年度礼品', '免费巡检'
]

const openCreate = () => {
  isEdit.value = false
  levelForm.value = {
    level: '新等级', minPoints: 10000, discount: 0.85, benefits: [],
    sort: memberLevelConfig.length + 1
  }
  levelDialogVisible.value = true
}
const openEdit = (row) => {
  isEdit.value = true
  editingLevel.value = row
  levelForm.value = { ...row, benefits: [...row.benefits] }
  levelDialogVisible.value = true
}
const submitLevel = () => {
  if (!levelForm.value.level) return ElMessage.warning('请填写等级名')
  if (isEdit.value) {
    Object.assign(editingLevel.value, {
      minPoints: levelForm.value.minPoints,
      discount: levelForm.value.discount,
      benefits: [...levelForm.value.benefits]
    })
    ElMessage.success('等级配置已更新')
  } else {
    memberLevelConfig.push({
      level: levelForm.value.level,
      minPoints: levelForm.value.minPoints,
      discount: levelForm.value.discount,
      benefits: [...levelForm.value.benefits],
      sort: levelForm.value.sort
    })
    ElMessage.success('等级已新增')
  }
  levelDialogVisible.value = false
}
const deleteLevel = (row) => {
  ElMessageBox.confirm(`确定删除等级「${row.level}」？当前有 ${customers.filter(c => c.level === row.level).length} 个客户在此等级。`, '提示', { type: 'warning' }).then(() => {
    const idx = memberLevelConfig.findIndex(l => l.level === row.level)
    if (idx >= 0) memberLevelConfig.splice(idx, 1)
    ElMessage.success('等级已删除')
  }).catch(() => {})
}

/* ---------- ECharts ---------- */
let chart = null
const chartRef = ref(null)
const chartOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 60, right: 20, top: 30, bottom: 30 },
  color: ['#9ca3af', '#60a5fa', '#f59e0b', '#f43f5e', '#a855f7'],
  xAxis: { type: 'category', data: memberLevelConfig.map(l => l.level), axisLine: { lineStyle: { color: '#d1d5db' } } },
  yAxis: { type: 'value', name: '人数', axisLine: { show: false }, splitLine: { lineStyle: { color: '#f3f4f6' } } },
  series: [{
    type: 'bar', barWidth: 50,
    data: memberLevelConfig.map(l => customers.filter(c => c.level === l.level).length),
    itemStyle: { borderRadius: [6, 6, 0, 0] },
    label: { show: true, position: 'top', formatter: '{c}人' }
  }]
}))

const resizeChart = () => chart?.resize()
watch(chartOption, () => { nextTick(() => chart?.setOption(chartOption.value)) })

onMounted(() => {
  nextTick(() => { if (chartRef.value) { chart = echarts.init(chartRef.value); chart.setOption(chartOption.value) } })
  window.addEventListener('resize', resizeChart)
})
onBeforeUnmount(() => { window.removeEventListener('resize', resizeChart); chart?.dispose() })

/* ---------- 折扣格式化 ---------- */
const discountLabel = (d) => `${(d * 10).toFixed(1)}折`
</script>

<template>
<div class="zg-member-level">

  <!-- 顶部规则说明 -->
  <el-card class="rule-intro" shadow="hover">
    <div class="intro-title">🎖️ 会员等级规则</div>
    <div class="intro-content">
      <div class="intro-item">
        <b>📈 升级方式：</b>
        <el-tag v-for="lv in memberLevelConfig" :key="lv.level" size="small" effect="plain" class="level-tag">
          {{ lv.level }} · 需积分 ≥ {{ lv.minPoints }}
        </el-tag>
      </div>
      <div class="intro-item"><b>💎 折扣规则：</b>不同等级享受不同电费折扣率</div>
      <div class="intro-item"><b>⏰ 等级升降：</b>积分实时自动升级；连续 6 个月无消费自动降级一级（当前不做自动降级）</div>
    </div>
  </el-card>

  <!-- 图表 + 配置表 -->
  <div class="main-grid">

    <!-- 左侧图表 -->
    <el-card shadow="hover" class="chart-card">
      <template #header><span class="card-title">📊 当前会员等级分布</span></template>
      <div ref="chartRef" class="chart-box"></div>
    </el-card>

    <!-- 右侧等级配置 -->
    <el-card shadow="hover" class="config-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">🏅 等级配置</span>
          <el-button type="primary" size="small" :icon="Plus" @click="openCreate">新增等级</el-button>
        </div>
      </template>
      <el-table :data="memberLevelConfig" stripe border>
        <el-table-column prop="level" label="等级名" width="110">
          <template #default="{ row }">
            <el-tag size="large" effect="dark"
              :type="row.sort === 1 ? 'info' : row.sort === 2 ? '' : row.sort === 3 ? 'warning' : 'danger'">
              {{ row.level }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="minPoints" label="最小积分门槛" width="130" align="right">
          <template #default="{ row }"><b>{{ row.minPoints }}</b></template>
        </el-table-column>
        <el-table-column label="折扣率" width="100" align="right">
          <template #default="{ row }"><b class="discount">{{ discountLabel(row.discount) }}</b></template>
        </el-table-column>
        <el-table-column label="当前客户数" width="120" align="center">
          <template #default="{ row }">
            <el-tag type="success" size="small">{{ customers.filter(c => c.level === row.level).length }}人</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="权益列表" min-width="240">
          <template #default="{ row }">
            <el-tag v-for="b in row.benefits" :key="b" size="small" class="benefit-tag">{{ b }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" :icon="Edit" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" size="small" :icon="Delete" @click="deleteLevel(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>

  <!-- ============ 新增/编辑 Dialog ============ -->
  <el-dialog v-model="levelDialogVisible" :title="isEdit ? '编辑会员等级' : '新增会员等级'" width="560px" destroy-on-close>
    <el-form label-position="top">
      <el-form-item label="等级名" required>
        <el-input v-model="levelForm.level" placeholder="如：至尊会员" />
      </el-form-item>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="最小积分门槛" required>
            <el-input-number v-model="levelForm.minPoints" :min="0" :max="999999" style="width:100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="折扣率（1=无折扣）" required>
            <el-input-number v-model="levelForm.discount" :min="0.5" :max="1" :step="0.05" :precision="2" style="width:100%" />
            <div class="form-tip">{{ discountLabel(levelForm.discount) }}</div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="等级排序（数字越大等级越高）">
        <el-input-number v-model="levelForm.sort" :min="1" :max="20" style="width:100%" />
      </el-form-item>
      <el-form-item label="权益标签（多选）">
        <el-select v-model="levelForm.benefits" multiple filterable allow-create default-first-option
          placeholder="请选择或输入权益" style="width:100%">
          <el-option v-for="b in allBenefitOptions" :key="b" :label="b" :value="b" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="levelDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitLevel">{{ isEdit ? '保存' : '创建' }}</el-button>
    </template>
  </el-dialog>
</div>
</template>

<style lang="scss" scoped>
.zg-member-level {
  padding: 16px;
  background: linear-gradient(180deg, #f4f7fb 0%, #eef2f7 100%);
  min-height: 100vh;
  color: #1f2d3d;
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

/* ---- 规则说明 ---- */
.rule-intro {
  border-radius: 10px; margin-bottom: 16px;
  background: linear-gradient(135deg, #fef3c7, #fffbeb);
  border-left: 4px solid #f59e0b;
}
.intro-title { font-size: 18px; font-weight: 700; margin-bottom: 12px; color: #92400e; }
.intro-content {
  .intro-item { margin-bottom: 6px; color: #78350f; font-size: 14px; }
  .level-tag { margin: 2px 4px; color: #78350f !important; border-color: #fbbf24 !important; }
}

/* ---- 主区域 ---- */
.main-grid {
  display: grid; grid-template-columns: 340px 1fr; gap: 16px;
}
.chart-card, .config-card { border-radius: 10px; }
.chart-box { height: 320px; }
.card-title { font-weight: 700; font-size: 15px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }

.discount { color: #ef4444; }
.benefit-tag { margin: 2px 4px 2px 0; }
.form-tip { font-size: 12px; color: #909399; margin-top: 4px; display: block; }

@media (max-width: 1200px) {
  .main-grid { grid-template-columns: 1fr; }
}
</style>
