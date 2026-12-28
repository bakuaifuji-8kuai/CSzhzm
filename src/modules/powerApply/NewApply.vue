<!--
  力唯中天数智照明 · 用电申请服务中心（改版）
  - 纯 element-plus + scoped SCSS，无 Tailwind 依赖
  - 双栏布局：左表单 + 右 AI 研判/审批流
-->
<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Edit, Camera, Location, Check, Connection, SuccessFilled, Upload } from '@element-plus/icons-vue'

// ===== Tab =====
const activeTab = ref('new')
const pendingList = ref([
  { id: 'POW-20261101-0042', bizType: '新建路灯用电报装', name: '先导路延长线亮化工程', applicant: '张工', submitTime: '2026-11-01 10:23', currentStep: 'reviewer', progress: 12.5, status: '待初审' },
  { id: 'POW-20261031-0038', bizType: '临时亮化用电', name: '2026 湘江马拉松临时灯组', applicant: '李主任', submitTime: '2026-10-31 16:08', currentStep: 'survey', progress: 37.5, status: '勘查中' },
  { id: 'POW-20261028-0035', bizType: '增容', name: '梅溪湖 3# 箱变增容 500kVA → 800kVA', applicant: '王工', submitTime: '2026-10-28 09:15', currentStep: 'reply', progress: 50, status: '等待方案答复' },
  { id: 'POW-20261025-0030', bizType: '销户', name: '金星大道老旧路灯改造销户', applicant: '赵工', submitTime: '2026-10-25 14:42', currentStep: 'construction', progress: 62.5, status: '施工备案中' },
])
const historyList = ref([
  { id: 'POW-20260915-0015', bizType: '新建路灯用电报装', name: '麓谷西延段 86 杆路灯', status: '已送电', submitTime: '2026-09-15', power_on: '2026-10-20', duration: 35 },
  { id: 'POW-20260820-0010', bizType: '临时亮化用电', name: '2026 中秋橘子洲头临时灯组', status: '已归档', submitTime: '2026-08-20', power_on: '2026-09-15', duration: 26 },
  { id: 'POW-20260710-0005', bizType: '增容', name: '隧道口 2# 箱变增容', status: '已送电', submitTime: '2026-07-10', power_on: '2026-08-05', duration: 26 },
])
const billStats = {
  totalPower: '1,128,345 kWh',
  totalAmount: '¥ 798,432.50',
  settlementRate: '98.2%',
  unpaidCount: 2,
}

// ===== 表单 =====
const bizTypes = [
  { value: 'new_install', label: '新建路灯用电报装' },
  { value: 'temp_lighting', label: '临时亮化用电（节庆/活动）' },
  { value: 'increase', label: '增容' },
  { value: 'reduce', label: '减容' },
  { value: 'transfer', label: '过户' },
  { value: 'rename', label: '更名' },
  { value: 'close', label: '销户' },
  { value: 'pause', label: '暂停用电' },
  { value: 'resume', label: '恢复用电' },
]
const applyForm = ref({
  bizType: 'new_install', projectName: '', applicant: '', phone: '',
  org: '', address: '', powerNeeded: '', gpsCoord: '', supplyPoint: '', attachments: [],
})

// ===== AI 研判 =====
const aiAnalysis = ref(null)
const aiLoading = ref(false)
function runAiAnalysis() {
  if (!applyForm.value.powerNeeded) { ElMessage.warning('请填写预估负荷'); return }
  aiLoading.value = true
  setTimeout(() => {
    aiAnalysis.value = {
      supplyPoint: '先导路 2# 箱变 · 馈线 F-先导路（推荐）',
      cabinetLoad: 62, cableCapacity: 185,
      newLoad: Number(applyForm.value.powerNeeded) / 0.38 * 0.8,
      marginPercent: 28, overloadRisk: false,
      suggestions: [
        '✅ 推荐接入点 2# 箱变，裕度充足，可直接供电',
        '📊 建议容量：' + Number(applyForm.value.powerNeeded) + 'kW，电缆 YJV22-4×70 载流量 205A 足够',
        '⚠️ 提醒：建议预留 20% 扩容余量',
      ],
    }
    aiLoading.value = false
    ElMessage.success('AI 研判完成')
  }, 1500)
}
const approvalSteps = [
  { title: '申请提交' }, { title: '照明主管初审' }, { title: '供电方案会审' },
  { title: '现场勘查派单' }, { title: '方案答复' }, { title: '施工备案' },
  { title: '竣工报验' }, { title: '送电验收' },
]
const showSubmitDialog = ref(false)
function submitApplication() {
  ElMessageBox.confirm('确认提交用电申请？AI 推荐接入点将作为审批参考。', '提交申请', { type: 'info' })
    .then(() => {
      showSubmitDialog.value = true
      setTimeout(() => showSubmitDialog.value = false, 2000)
      ElMessage.success('申请已提交')
    })
}
function viewApplication(app) { ElMessage.info('查看：' + app.id) }
</script>

<template>
  <div class="zg-pa">
    <!-- 顶栏 -->
    <header class="zg-pa__header">
      <div class="zg-pa__header-left">
        <div class="zg-pa__icon"><el-icon :size="22"><Connection /></el-icon></div>
        <div>
          <h1>用电申请服务中心</h1>
          <p>照明专项用电报装子系统 · 对接供电公司 · 打通三方流程</p>
        </div>
      </div>
      <el-tag type="success" effect="dark" round>已对接供电系统 API</el-tag>
    </header>

    <!-- Tabs -->
    <div class="zg-pa__tabs-wrap">
      <el-tabs v-model="activeTab" class="zg-pa__tabs">
        <el-tab-pane name="new">
          <template #label><span class="zg-tab-label"><el-icon><Document /></el-icon>新建用电申请</span></template>
        </el-tab-pane>
        <el-tab-pane name="approval">
          <template #label><span class="zg-tab-label"><el-icon><Check /></el-icon>审批管理<em class="zg-tab-count">{{ pendingList.length }}</em></span></template>
        </el-tab-pane>
        <el-tab-pane name="history">
          <template #label><span class="zg-tab-label"><el-icon><Edit /></el-icon>历史档案</span></template>
        </el-tab-pane>
        <el-tab-pane name="bill">
          <template #label><span class="zg-tab-label"><el-icon><Connection /></el-icon>电费台账</span></template>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- Tab 1: 新建申请 -->
    <div v-if="activeTab === 'new'" class="zg-pa__body">
      <!-- 左：表单 -->
      <div class="zg-pa__left">
        <div class="zg-pa__card">
          <h3 class="zg-pa__card-title">
            <el-icon class="zg-pa__title-icon"><Document /></el-icon>
            用电申请 · 填写表单
            <span class="zg-pa__title-tip">（带 <span class="required">*</span> 为必填）</span>
          </h3>
          <el-form :model="applyForm" label-width="110px" class="zg-pa__form">
            <el-form-item label="业务类型" required>
              <el-select v-model="applyForm.bizType" class="zg-pa__w-full">
                <el-option v-for="b in bizTypes" :key="b.value" :label="b.label" :value="b.value" />
              </el-select>
            </el-form-item>
            <div class="zg-pa__form-row">
              <el-form-item label="项目名称" required>
                <el-input v-model="applyForm.projectName" placeholder="如：先导路延长线亮化工程" />
              </el-form-item>
              <el-form-item label="预估负荷 (kW)" required>
                <el-input v-model="applyForm.powerNeeded" placeholder="如：120" />
              </el-form-item>
            </div>
            <div class="zg-pa__form-row zg-pa__form-row-3">
              <el-form-item label="申请人" required>
                <el-input v-model="applyForm.applicant" />
              </el-form-item>
              <el-form-item label="联系电话" required>
                <el-input v-model="applyForm.phone" />
              </el-form-item>
              <el-form-item label="所属单位">
                <el-input v-model="applyForm.org" />
              </el-form-item>
            </div>
            <el-form-item label="供电地址" required>
              <el-input v-model="applyForm.address" placeholder="具体位置描述" />
            </el-form-item>
            <el-form-item label="GPS 坐标">
              <div class="zg-pa__btn-input">
                <el-input v-model="applyForm.gpsCoord" placeholder="点击地图自动获取" />
                <el-button :icon="Location">地图定位</el-button>
              </div>
            </el-form-item>
            <el-form-item label="接入点（AI 推荐）">
              <div class="zg-pa__btn-input">
                <el-input v-if="aiAnalysis" v-model="applyForm.supplyPoint" :placeholder="aiAnalysis.supplyPoint" />
                <el-input v-else v-model="applyForm.supplyPoint" placeholder="请先运行 AI 辅助研判" />
                <el-button type="primary" :loading="aiLoading" @click="runAiAnalysis">AI 辅助研判</el-button>
              </div>
            </el-form-item>
            <el-form-item label="材料附件">
              <el-upload multiple :auto-upload="false" :show-file-list="true"
                :on-change="(f) => applyForm.attachments.push(f)">
                <el-button :icon="Upload">上传图纸/权属证明/现场照片</el-button>
              </el-upload>
              <p class="zg-pa__form-tip">支持 PDF/JPG/ZIP，单文件 ≤ 50MB</p>
            </el-form-item>
          </el-form>
          <div class="zg-pa__form-actions">
            <el-button>保存草稿</el-button>
            <el-button type="primary" :icon="Check" :disabled="!aiAnalysis" @click="submitApplication">提交申请</el-button>
          </div>
        </div>
      </div>

      <!-- 右：AI + 审批流 -->
      <div class="zg-pa__right">
        <!-- AI 研判 -->
        <div class="zg-pa__card zg-pa__card--ai">
          <h3 class="zg-pa__card-title zg-pa__card-title--ai">
            <el-icon :size="18"><SuccessFilled /></el-icon>
            AI 辅助供电方案研判
          </h3>
          <div v-if="!aiAnalysis && !aiLoading" class="zg-pa__ai-empty">
            <el-icon :size="40"><Document /></el-icon>
            <p class="zg-pa__ai-empty-title">AI 研判等待输入</p>
            <p class="zg-pa__ai-empty-desc">填写预估负荷后点击「AI 辅助研判」<br>自动调用电网知识库 + 线路拓扑负载数据</p>
          </div>
          <div v-else-if="aiLoading" class="zg-pa__ai-loading">
            <el-icon class="zg-pa__spinning" :size="36"><Connection /></el-icon>
            <p>AI 正在调用电网知识库计算裕度...</p>
          </div>
          <div v-else class="zg-pa__ai-result">
            <div class="zg-pa__ai-row">
              <span>AI 推荐接入点</span>
              <strong class="zg-pa__ai-highlight">{{ aiAnalysis.supplyPoint }}</strong>
            </div>
            <div class="zg-pa__ai-row">
              <span>箱变当前负载率</span>
              <strong>{{ aiAnalysis.cabinetLoad }}%</strong>
            </div>
            <div class="zg-pa__ai-row">
              <span>新增负荷估算</span>
              <strong class="zg-pa__ai-indigo">{{ aiAnalysis.newLoad.toFixed(1) }}A</strong>
            </div>
            <div class="zg-pa__ai-row">
              <span>裕度</span>
              <strong :class="aiAnalysis.overloadRisk ? 'zg-pa__ai-red' : 'zg-pa__ai-green'">
                {{ aiAnalysis.marginPercent }}%{{ aiAnalysis.overloadRisk ? ' （过载风险）' : ' （安全）' }}
              </strong>
            </div>
            <div class="zg-pa__ai-suggestions">
              <p v-for="(s, i) in aiAnalysis.suggestions" :key="i">{{ s }}</p>
            </div>
          </div>
        </div>

        <!-- 审批流 -->
        <div class="zg-pa__card">
          <h3 class="zg-pa__card-title">📋 标准审批流程（8 步）</h3>
          <el-steps :active="0" align-center simple class="zg-pa__steps">
            <el-step v-for="s in approvalSteps" :key="s.title" :title="s.title" />
          </el-steps>
          <p class="zg-pa__card-footer-tip">
            <el-icon><Edit /></el-icon>每一步可退回补材料，短信 + 小程序消息自动推送
          </p>
        </div>
      </div>
    </div>

    <!-- Tab 2: 审批管理 -->
    <div v-if="activeTab === 'approval'" class="zg-pa__pending">
      <div v-for="app in pendingList" :key="app.id" class="zg-pa__pending-card">
        <div class="zg-pa__pending-left">
          <el-tag :type="{reviewer:'warning',survey:'warning',reply:'primary',construction:'info'}[app.currentStep] || 'success'" round size="default">
            {{ app.status }}
          </el-tag>
          <div class="zg-pa__pending-info">
            <div class="zg-pa__pending-name">{{ app.name }}</div>
            <div class="zg-pa__pending-meta">{{ app.id }} · {{ app.bizType }} · 申请人 {{ app.applicant }} · 提交于 {{ app.submitTime }}</div>
          </div>
        </div>
        <div class="zg-pa__pending-right">
          <div class="zg-pa__progress">
            <div class="zg-pa__progress-track">
              <div class="zg-pa__progress-fill" :style="{ width: app.progress + '%' }"></div>
            </div>
            <div class="zg-pa__progress-text">进度 {{ app.progress }}%</div>
          </div>
          <el-button type="primary" size="small" @click="viewApplication(app)">处理</el-button>
        </div>
      </div>
    </div>

    <!-- Tab 3: 历史档案 -->
    <div v-if="activeTab === 'history'" class="zg-pa__card">
      <el-table :data="historyList" stripe class="zg-pa__table">
        <el-table-column prop="id" label="申请单号" width="180" />
        <el-table-column prop="bizType" label="类型" width="160" />
        <el-table-column prop="name" label="项目名称" min-width="220" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === '已送电' ? 'success' : 'info'" round size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submitTime" label="提交日期" width="120" />
        <el-table-column prop="power_on" label="送电日期" width="120" />
        <el-table-column prop="duration" label="耗时" width="100">
          <template #default="{ row }">{{ row.duration }} 天</template>
        </el-table-column>
      </el-table>
    </div>

    <!-- Tab 4: 电费台账 -->
    <div v-if="activeTab === 'bill'" class="zg-pa__bill">
      <div class="zg-pa__bill-card zg-pa__bill-card--1">
        <div class="zg-pa__bill-label">年度累计用电量</div>
        <div class="zg-pa__bill-value">{{ billStats.totalPower }}</div>
      </div>
      <div class="zg-pa__bill-card zg-pa__bill-card--2">
        <div class="zg-pa__bill-label">年度累计电费</div>
        <div class="zg-pa__bill-value">{{ billStats.totalAmount }}</div>
      </div>
      <div class="zg-pa__bill-card zg-pa__bill-card--3">
        <div class="zg-pa__bill-label">电费收缴率</div>
        <div class="zg-pa__bill-value">{{ billStats.settlementRate }}</div>
      </div>
      <div class="zg-pa__bill-card zg-pa__bill-card--4">
        <div class="zg-pa__bill-label">欠费户数量</div>
        <div class="zg-pa__bill-value">{{ billStats.unpaidCount }}</div>
      </div>
      <div class="zg-pa__bill-desc">
        <h4>电费结算说明</h4>
        <p>区分公表/分表，按回路/箱变归集账单，自动计算分摊比例。支持对接财政支付系统、城投结算系统，自动导出发票与结算台账。</p>
      </div>
    </div>

    <!-- 提交成功弹窗 -->
    <el-dialog v-model="showSubmitDialog" width="360px" :show-close="false" center>
      <div class="zg-pa__success">
        <el-icon :size="52" class="zg-pa__success-icon"><SuccessFilled /></el-icon>
        <h3>申请提交成功！</h3>
        <p>单号：POW-{{ Date.now().toString().slice(-8) }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.zg-pa {
  min-height: 100%;
  padding: 0;
  background: #f8fafc;

  // ===== 顶栏 =====
  &__header {
    background: #fff;
    border-bottom: 1px solid #e2e8f0;
    padding: 18px 28px;
    display: flex; justify-content: space-between; align-items: center;
    &-left { display: flex; align-items: center; gap: 16px; }
    h1 { margin: 0; font-size: 20px; font-weight: 700; color: #1e293b; }
    p  { margin: 4px 0 0; font-size: 13px; color: #64748b; }
  }
  &__icon {
    width: 44px; height: 44px; border-radius: 12px;
    background: linear-gradient(135deg, #10b981, #0d9488);
    display: flex; align-items: center; justify-content: center;
    color: #fff; box-shadow: 0 4px 12px rgba(16,185,129,0.25);
  }

  // ===== Tabs =====
  &__tabs-wrap { padding: 14px 28px 0; background: #fff; border-bottom: 1px solid #e2e8f0; }
  &__tabs {
    :deep(.el-tabs__item) { font-weight: 500; font-size: 14px; }
    :deep(.el-tabs__item.is-active) { font-weight: 600; }
    :deep(.el-tabs__active-bar) { height: 3px; border-radius: 2px; }
  }

  // ===== Body =====
  &__body {
    padding: 24px 28px;
    display: grid; grid-template-columns: 1.5fr 1fr; gap: 24px;
  }
  &__left, &__right { display: flex; flex-direction: column; gap: 20px; }

  // ===== Card =====
  &__card {
    background: #fff; border-radius: 12px;
    border: 1px solid #eef2f7; box-shadow: 0 1px 3px rgba(15,23,42,0.04);
    padding: 24px 28px;
    &--ai {
      background: linear-gradient(135deg, #eef2ff, #faf5ff);
      border-color: #c7d2fe;
    }
  }
  &__card-title {
    font-size: 15px; font-weight: 700; color: #1e293b;
    margin: 0 0 18px; display: flex; align-items: center; gap: 8px;
    padding-bottom: 12px; border-bottom: 1px solid #f1f5f9;
    &--ai { color: #4338ca; border-bottom-color: #c7d2fe; }
  }
  &__title-icon { color: #6366f1; }
  &__title-tip { font-size: 12px; color: #94a3b8; font-weight: normal; margin-left: auto; }

  // ===== Form =====
  &__form {
    :deep(.el-form-item) { margin-bottom: 16px; }
    :deep(.el-form-item__label) { font-weight: 500; color: #334155; }
  }
  &__form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  &__form-row-3 { grid-template-columns: 1fr 1fr 1fr; }
  &__btn-input { display: flex; gap: 10px; width: 100%;
    :deep(.el-input) { flex: 1; }
  }
  &__w-full { width: 100%; }
  &__form-tip { font-size: 12px; color: #94a3b8; margin: 6px 0 0; }
  &__form-actions {
    margin-top: 20px; padding-top: 16px;
    border-top: 1px solid #f1f5f9;
    display: flex; justify-content: flex-end; gap: 10px;
  }

  // ===== AI =====
  &__ai-empty, &__ai-loading {
    text-align: center; padding: 40px 20px;
    color: #64748b;
  }
  &__ai-empty-title { margin: 12px 0 6px; font-weight: 600; color: #4338ca; font-size: 14px; }
  &__ai-empty-desc { margin: 0; font-size: 12px; line-height: 1.7; color: #94a3b8; }
  &__ai-loading { color: #6366f1; }
  &__spinning { animation: spin 1s linear infinite; color: #6366f1; }

  &__ai-result { font-size: 13px; }
  &__ai-row {
    display: flex; justify-content: space-between; align-items: center;
    padding: 10px 0; border-bottom: 1px dashed #e2e8f0;
    span { color: #475569; }
    strong { font-weight: 600; font-variant-numeric: tabular-nums; }
  }
  &__ai-highlight { color: #4338ca; }
  &__ai-indigo { color: #6366f1; }
  &__ai-green { color: #059669; }
  &__ai-red { color: #dc2626; }
  &__ai-suggestions {
    margin-top: 14px; padding: 12px 14px;
    background: rgba(255,255,255,0.7); border-radius: 8px;
    font-size: 12px; line-height: 1.9; color: #334155;
    p { margin: 0; }
  }

  // ===== 审批流 =====
  &__steps { margin-top: 14px; }
  &__card-footer-tip {
    margin: 14px 0 0; padding-top: 12px; border-top: 1px dashed #e2e8f0;
    font-size: 12px; color: #94a3b8; display: flex; align-items: center; gap: 6px;
  }

  // ===== 待审批列表 =====
  &__pending { padding: 24px 28px; display: flex; flex-direction: column; gap: 14px; }
  &__pending-card {
    background: #fff; border-radius: 10px; border: 1px solid #eef2f7;
    padding: 18px 22px; display: flex; justify-content: space-between; align-items: center;
    transition: box-shadow .2s;
    &:hover { box-shadow: 0 4px 14px rgba(15,23,42,0.06); }
  }
  &__pending-left { display: flex; align-items: center; gap: 14px; }
  &__pending-info { display: flex; flex-direction: column; gap: 4px; }
  &__pending-name { font-weight: 600; color: #1e293b; font-size: 14px; }
  &__pending-meta { font-size: 12px; color: #94a3b8; }
  &__pending-right { display: flex; align-items: center; gap: 16px; }
  &__progress { width: 180px; }
  &__progress-track { height: 6px; background: #f1f5f9; border-radius: 3px; overflow: hidden; }
  &__progress-fill {
    height: 100%; border-radius: 3px;
    background: linear-gradient(90deg, #6366f1, #8b5cf6);
  }
  &__progress-text { font-size: 11px; color: #94a3b8; text-align: right; margin-top: 4px; }

  // ===== 历史档案 =====
  &__table {
    :deep(th.el-table__cell) { background: #f8fafc !important; color: #334155; font-weight: 600; }
  }

  // ===== 电费台账 =====
  &__bill {
    padding: 24px 28px;
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px;
    grid-template-rows: auto auto;
  }
  &__bill-card {
    border-radius: 12px; padding: 22px; color: #fff; box-shadow: 0 4px 14px rgba(15,23,42,0.08);
    transition: transform .2s;
    &:hover { transform: translateY(-2px); }
    &--1 { background: linear-gradient(135deg, #6366f1, #8b5cf6); }
    &--2 { background: linear-gradient(135deg, #10b981, #0d9488); }
    &--3 { background: linear-gradient(135deg, #f59e0b, #ea580c); }
    &--4 { background: linear-gradient(135deg, #ef4444, #e11d48); }
  }
  &__bill-label { font-size: 12px; opacity: 0.85; }
  &__bill-value { font-size: 28px; font-weight: 700; margin-top: 10px; font-variant-numeric: tabular-nums; }
  &__bill-desc {
    grid-column: 1 / -1;
    background: #fff; border-radius: 12px; border: 1px solid #eef2f7;
    padding: 20px 24px;
    h4 { margin: 0 0 10px; font-size: 14px; font-weight: 700; color: #1e293b; }
    p  { margin: 0; font-size: 13px; color: #64748b; line-height: 1.7; }
  }

  // ===== 提交成功弹窗 =====
  &__success {
    text-align: center; padding: 16px 0;
    h3 { margin: 14px 0 6px; font-size: 18px; color: #1e293b; font-weight: 700; }
    p  { margin: 0; font-size: 13px; color: #64748b; }
  }
  &__success-icon { color: #10b981; }
}

@keyframes spin { to { transform: rotate(360deg); } }

.required { color: #ef4444; }
</style>
