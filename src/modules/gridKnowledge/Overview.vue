<!--
  力唯中天数智照明 · 电网知识库 · 总览（重写版）
  - 去掉全部 Tailwind 死代码（项目未装 tailwindcss）
  - 用 Element Plus + 全局样式系统 + .zg-gk- BEM scoped
  - 业务逻辑完整保留
-->
<script setup>
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Document, Setting, Warning, Files, Connection, Download, Plus, Search, Folder } from '@element-plus/icons-vue'

const activeTab = ref('archives')

// ===== 电路档案 =====
const archives = ref([
  { id: 1, name: '先导路 1# 箱变', type: '竣工图纸', category: '图纸', nodeType: '箱变', version: 'v2.3', updateTime: '2026-09-15', updateBy: '张工', status: 'current' },
  { id: 2, name: '先导路 K0+350 电缆井', type: '接线图', category: '图纸', nodeType: '电缆井', version: 'v1.0', updateTime: '2026-08-20', updateBy: '李工', status: 'current' },
  { id: 3, name: '麓谷 2# 回路', type: '接地图纸', category: '图纸', nodeType: '回路', version: 'v1.2', updateTime: '2026-10-01', updateBy: '王工', status: 'current' },
  { id: 4, name: '先导路 1# 箱变', type: '试验报告（绝缘/接地）', category: '试验', nodeType: '箱变', version: 'v2.1', updateTime: '2026-07-10', updateBy: '张工', status: 'history' },
  { id: 5, name: '梅溪湖 3# 箱变', type: '箱变一次/二次原理图', category: '图纸', nodeType: '箱变', version: 'v1.0', updateTime: '2026-06-01', updateBy: '赵工', status: 'current' },
  { id: 6, name: '金星大道主干馈线', type: '回路划分表', category: '台账', nodeType: '馈线', version: 'v1.3', updateTime: '2026-09-28', updateBy: '李工', status: 'current' },
])
const archiveSearch = ref('')
const archiveFilter = ref('all')
const filteredArchives = computed(() => {
  return archives.value.filter(a => {
    const matchSearch = !archiveSearch.value || a.name.includes(archiveSearch.value)
    const matchType = archiveFilter.value === 'all' || a.category === archiveFilter.value
    return matchSearch && matchType
  })
})

// ===== 电路参数库 =====
const params = ref([
  { id: 1, node: '先导路 1# 箱变', param: '额定电流', value: '630A', standard: 'GB/T 14048.1', note: '380V 低压馈线' },
  { id: 2, node: '先导路 主干馈线', param: '电缆载流量', value: '485A (YJV22-4×185)', standard: 'GB/T 16895', note: '交联聚乙烯绝缘钢带铠装' },
  { id: 3, node: '麓谷 2# 回路', param: '保护定值', value: '过流 1200A / 短路 2400A', standard: 'GB/T 14048.2', note: '断路器脱扣曲线 C 型' },
  { id: 4, node: '梅溪湖 3# 箱变', param: '接地电阻', value: '≤ 4Ω', standard: 'GB/T 50065', note: 'TN-S 系统' },
  { id: 5, node: '金星大道分支', param: '供电半径', value: '320m', standard: 'CJJ 89', note: '超标！建议回路拆分' },
  { id: 6, node: '先导路 K0+350 电缆井', param: '相序', value: 'A-B-C 正相序', standard: 'GB 50052', note: '验收时实测确认' },
])

// ===== 故障处置库 =====
const faults = ref([
  { id: 1, code: 'ELEC-001', name: '电缆接头发热', cause: '接触电阻过大 / 螺栓松动', steps: ['1. 红外测温定位发热接头', '2. 停电后拆开检查螺栓力矩', '3. 打磨氧化层、涂导电膏', '4. 重新紧固（力矩 40N·m）', '5. 复测接触电阻 ≤ 20μΩ'], tools: ['红外热像仪', '力矩扳手', '导电膏'], cases: 12, success: 12 },
  { id: 2, code: 'ELEC-002', name: '单相接地故障', cause: '电缆绝缘损坏 / 碰外壳', steps: ['1. 摇表测绝缘电阻（500V 档）', '2. 用跨步电压法定位破损点', '3. 确认破损电缆段后隔离', '4. 电缆接头制作 + 绝缘恢复', '5. 工频耐压试验 2.5kV/5min'], tools: ['兆欧表', '跨步电压探测器', '电缆故障测试仪'], cases: 8, success: 7 },
  { id: 3, code: 'ELEC-003', name: '缺相 / 零线异常', cause: '中性线断线 / 端子松脱', steps: ['1. 万用表测三相电压是否平衡', '2. 沿零线走向逐段检查接头', '3. 重点排查配电箱、电缆井内零线端子', '4. 紧固或更换故障接头', '5. 复测三相电压偏差 ≤ 5%'], tools: ['万用表', '相序表'], cases: 5, success: 5 },
  { id: 4, code: 'ELEC-004', name: '漏电保护器跳闸', cause: '线路绝缘下降 / 设备漏电 / 保护器误动', steps: ['1. 分合闸验证是否能合上', '2. 摇表测各回路对地绝缘', '3. 分段排除法定位漏电点', '4. 修复绝缘 / 更换损坏设备', '5. 合闸后观察 30 分钟不跳闸'], tools: ['兆欧表', '钳形漏电流表'], cases: 15, success: 14 },
])

// ===== 施工工艺库 =====
const processes = ref([
  { id: 1, name: '电缆敷设（直埋）', version: 'v3.2', lastUpdate: '2026-08-15', safetyLevel: 'high', keyPoints: ['深度 ≥ 0.7m（车行道 ≥ 0.8m）', '上下铺 10cm 细沙', '加盖混凝土保护板', '预留检查井间距 50m', '竣工后测绘归档'] },
  { id: 2, name: '中低压电缆接头制作', version: 'v2.1', lastUpdate: '2026-07-22', safetyLevel: 'high', keyPoints: ['导体压接钳 + 六角模', '热缩管加热均匀无气泡', '绝缘电阻 ≥ 10MΩ（1kV 档）', '防水处理：自粘带 + 热缩护套', '制作完成后工频耐压试验'] },
  { id: 3, name: '接地装置施工', version: 'v1.5', lastUpdate: '2026-05-10', safetyLevel: 'medium', keyPoints: ['接地极垂直接地体 2.5m', '水平接地体埋深 ≥ 0.6m', '焊接面 ≥ 3 倍扁钢宽度', '防腐处理：沥青漆', '接地电阻 ≤ 4Ω（TN-S 系统）'] },
  { id: 4, name: '箱变检修安全规程', version: 'v4.0', lastUpdate: '2026-09-01', safetyLevel: 'high', keyPoints: ['停电→验电→挂牌上锁', '高压侧安全距离 ≥ 0.7m', 'SF6 气体检测合格', '专人监护、一人操作', '工作票制度严格执行'] },
])

// ===== 薄弱点清单 =====
const weaknesses = ref([
  { id: 1, type: '电缆老化', location: '先导路 K0+500 ~ K1+200', detail: 'YJV22-4×150 已运行 18 年（2008 年投运）', risk: 'high', suggestion: '建议 2027 年大修计划更换' },
  { id: 2, type: '接地故障高发', location: '麓谷 2# 回路', detail: '近 6 个月发生 3 次单相接地故障', risk: 'high', suggestion: '排查绝缘下降段 + 局部换缆' },
  { id: 3, type: '供电半径超标', location: '金星大道 3# 分支', detail: '实测供电半径 380m（CJJ 89 标准 ≤ 300m）', risk: 'medium', suggestion: '建议增设中间箱变，拆分回路' },
  { id: 4, type: '过载运行', location: '梅溪湖 1# 箱变', detail: '夏季高峰负载率达 92%（额定 800kVA）', risk: 'medium', suggestion: '建议临时增容 + 长期回路拆分' },
  { id: 5, type: '电缆沟积水', location: '隧道 B 区电缆井群', detail: '汛期积水深度 30cm，威胁电缆绝缘', risk: 'high', suggestion: '强制排水 + 电缆外护套检测' },
])

// 新增档案
const showArchiveDialog = ref(false)
const newArchive = ref({})
function openAddArchive() { showArchiveDialog.value = true }
function submitArchive() {
  archives.value.unshift({ id: Date.now(), ...newArchive.value, updateTime: new Date().toISOString().slice(0, 10), updateBy: '当前用户', status: 'current' })
  showArchiveDialog.value = false
  ElMessage.success('档案已入库')
}

// 新增参数
const showParamDialog = ref(false)
const newParam = ref({})
function openAddParam() { showParamDialog.value = true }
function submitParam() {
  params.value.push({ id: Date.now(), ...newParam.value })
  showParamDialog.value = false
  ElMessage.success('参数已保存')
}

function locateInTopo(nodeType, nodeName) {
  ElMessage.info('跳转线路拓扑 → ' + nodeType + ': ' + nodeName)
}

function exportWeakness() {
  ElMessage.success('薄弱点清单已导出 PDF')
}
</script>

<template>
  <section class="zg-gk-root">
    <!-- 页面标题区 -->
    <div class="zg-gk-header">
      <div class="zg-gk-header__left">
        <div class="zg-gk-header__icon">
          <el-icon :size="22"><Files /></el-icon>
        </div>
        <div>
          <h1 class="zg-gk-header__title">电网 / 电路知识库</h1>
          <p class="zg-gk-header__desc">图纸数字化 · 参数标准化 · 经验可检索 · 支撑研判 / 检修 / 改造 / 用电评审</p>
        </div>
      </div>
      <div class="zg-gk-header__stats">
        <el-tag type="primary" round effect="light" class="zg-gk-header__tag">
          <el-icon style="margin-right:4px"><Folder /></el-icon>档案 {{ archives.length }}
        </el-tag>
        <el-tag type="success" round effect="light" class="zg-gk-header__tag">参数 {{ params.length }}</el-tag>
        <el-tag type="warning" round effect="light" class="zg-gk-header__tag">故障 {{ faults.length }}</el-tag>
      </div>
    </div>

    <!-- Tab 导航 -->
    <el-tabs v-model="activeTab" class="zg-gk-tabs">
      <el-tab-pane name="archives">
        <template #label>
          <span class="zg-tab-label">📁 电路档案</span>
        </template>
      </el-tab-pane>
      <el-tab-pane name="params">
        <template #label>
          <span class="zg-tab-label">⚙️ 电路参数库</span>
        </template>
      </el-tab-pane>
      <el-tab-pane name="faults">
        <template #label>
          <span class="zg-tab-label">🔧 故障处置知识库</span>
        </template>
      </el-tab-pane>
      <el-tab-pane name="processes">
        <template #label>
          <span class="zg-tab-label">📋 施工工艺库</span>
        </template>
      </el-tab-pane>
      <el-tab-pane name="weaknesses">
        <template #label>
          <span class="zg-tab-label">⚠️ 电网薄弱点</span>
        </template>
      </el-tab-pane>
    </el-tabs>

    <!-- Tab 内容 -->
    <div class="zg-gk-body">
      <!-- ======== Tab 1：电路档案 ======== -->
      <div v-if="activeTab === 'archives'" class="zg-gk-pane">
        <div class="zg-gk-toolbar">
          <el-input v-model="archiveSearch" placeholder="搜索档案名称（如：先导路、箱变、回路）" class="zg-gk-search" :prefix-icon="Search" clearable />
          <el-select v-model="archiveFilter" placeholder="类型" class="zg-gk-filter">
            <el-option label="全部" value="all" />
            <el-option label="图纸" value="图纸" />
            <el-option label="试验" value="试验" />
            <el-option label="台账" value="台账" />
          </el-select>
          <div style="flex:1" />
          <el-button type="primary" :icon="Plus" @click="openAddArchive">上传档案</el-button>
        </div>
        <el-table :data="filteredArchives" class="zg-gk-table" stripe>
          <el-table-column prop="name" label="档案名称" min-width="260">
            <template #default="{ row }">
              <div class="zg-gk-file-cell">
                <el-icon class="zg-gk-file-icon"><Document /></el-icon>
                <span class="zg-gk-file-name">{{ row.name }}</span>
                <el-tag v-if="row.status === 'history'" size="small" type="info" round>历史版</el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" width="160">
            <template #default="{ row }">
              <el-tag size="small" :type="row.category === '图纸' ? 'primary' : row.category === '试验' ? 'success' : 'info'">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="nodeType" label="关联节点" width="180">
            <template #default="{ row }">
              <el-button link type="primary" @click="locateInTopo(row.nodeType, row.name.split(' ')[0])">
                <el-icon style="margin-right:4px"><Connection /></el-icon>{{ row.nodeType }} · 跳转拓扑
              </el-button>
            </template>
          </el-table-column>
          <el-table-column prop="version" label="版本" width="100">
            <template #default="{ row }">
              <span class="zg-gk-version">{{ row.version }}</span>
            </template>
          </el-table-column>
          <el-table-column label="更新时间" width="180">
            <template #default="{ row }">{{ row.updateTime }} · {{ row.updateBy }}</template>
          </el-table-column>
          <el-table-column label="操作" width="220" fixed="right">
            <template #default>
              <div class="zg-rowactions">
                <el-button link type="primary" size="small">预览</el-button>
                <el-button link type="primary" size="small">下载</el-button>
                <el-button link type="info" size="small">版本历史</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- ======== Tab 2：电路参数库 ======== -->
      <div v-if="activeTab === 'params'" class="zg-gk-pane">
        <div class="zg-gk-toolbar">
          <p class="zg-gk-toolbar__tip">统一管理回路额定电流、电缆载流量、保护定值、接地标准、相序等，新增接入时自动校验过载风险</p>
          <div style="flex:1" />
          <el-button type="primary" :icon="Plus" @click="openAddParam">新增参数</el-button>
        </div>
        <el-table :data="params" class="zg-gk-table" stripe>
          <el-table-column prop="node" label="关联节点" min-width="200" />
          <el-table-column prop="param" label="参数名称" width="180" />
          <el-table-column prop="value" label="参数值" width="260">
            <template #default="{ row }">
              <span class="zg-gk-param-value">{{ row.value }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="standard" label="执行标准" width="200">
            <template #default="{ row }"><span class="zg-gk-mono">{{ row.standard }}</span></template>
          </el-table-column>
          <el-table-column prop="note" label="备注" min-width="220" />
          <el-table-column label="校验" width="100">
            <template #default="{ row }">
              <el-tag v-if="row.note && row.note.includes('超标')" type="danger" size="small" round>⚠ 超标</el-tag>
              <el-tag v-else type="success" size="small" round>✓ 合规</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- ======== Tab 3：故障处置知识库 ======== -->
      <div v-if="activeTab === 'faults'" class="zg-gk-pane">
        <div class="zg-gk-fault-grid">
          <div v-for="f in faults" :key="f.id" class="zg-gk-fault-card">
            <div class="zg-gk-fault-head">
              <div class="zg-gk-fault-title">
                <el-icon class="zg-gk-fault-icon"><Warning /></el-icon>
                <h3>{{ f.name }}</h3>
                <el-tag size="small" round>{{ f.code }}</el-tag>
              </div>
              <div class="zg-gk-fault-stat">
                <div class="zg-gk-fault-num">{{ f.success }}/{{ f.cases }}</div>
                <div class="zg-gk-fault-label">已处置案例</div>
              </div>
            </div>
            <el-divider class="zg-gk-divider" />
            <div class="zg-gk-fault-body">
              <p class="zg-gk-fault-cause">根因：{{ f.cause }}</p>
              <p class="zg-gk-fault-sub">🔍 排查步骤：</p>
              <ul class="zg-gk-fault-steps">
                <li v-for="(s, i) in f.steps" :key="i">{{ s }}</li>
              </ul>
              <p class="zg-gk-fault-sub">🛠 所需工具：<span class="zg-gk-fault-tools">{{ f.tools.join('、') }}</span></p>
            </div>
          </div>
        </div>
      </div>

      <!-- ======== Tab 4：施工工艺库 ======== -->
      <div v-if="activeTab === 'processes'" class="zg-gk-pane">
        <div v-for="p in processes" :key="p.id" class="zg-gk-process-card">
          <div class="zg-gk-process-head">
            <div class="zg-gk-process-title">
              <div class="zg-gk-process-icon">
                <el-icon :size="16"><Setting /></el-icon>
              </div>
              <div>
                <h3>{{ p.name }}</h3>
                <p>版本 {{ p.version }} · 最后更新 {{ p.lastUpdate }}</p>
              </div>
            </div>
            <div>
              <el-tag v-if="p.safetyLevel === 'high'" type="danger" round size="small">高风险工艺</el-tag>
              <el-tag v-else type="warning" round size="small">一般风险</el-tag>
            </div>
          </div>
          <div class="zg-gk-process-body">
            <p class="zg-gk-process-sub">📌 关键控制点：</p>
            <ul class="zg-gk-process-points">
              <li v-for="(k, i) in p.keyPoints" :key="i">
                <span class="zg-gk-process-check">✓</span>{{ k }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- ======== Tab 5：薄弱点清单 ======== -->
      <div v-if="activeTab === 'weaknesses'" class="zg-gk-pane">
        <div class="zg-gk-toolbar">
          <p class="zg-gk-toolbar__tip">自动统计电缆年限、故障高发回路、供电半径超标路段，输出年度改造依据</p>
          <div style="flex:1" />
          <el-button :icon="Download" @click="exportWeakness">📥 导出年度薄弱点报告</el-button>
        </div>
        <el-table :data="weaknesses" class="zg-gk-table" stripe>
          <el-table-column label="风险等级" width="120">
            <template #default="{ row }">
              <el-tag :type="row.risk === 'high' ? 'danger' : 'warning'" round size="small">
                {{ row.risk === 'high' ? '🔴 高风险' : '🟡 中风险' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="薄弱点类型" width="140" />
          <el-table-column prop="location" label="位置" min-width="200" />
          <el-table-column prop="detail" label="详细说明" min-width="260" />
          <el-table-column prop="suggestion" label="建议" min-width="240">
            <template #default="{ row }">
              <span class="zg-gk-suggestion">{{ row.suggestion }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 新增档案弹窗 -->
    <el-dialog v-model="showArchiveDialog" title="上传电路档案" width="480px">
      <el-form :model="newArchive" label-width="100px">
        <el-form-item label="档案名称"><el-input v-model="newArchive.name" placeholder="如：先导路 1# 箱变" /></el-form-item>
        <el-form-item label="档案类型">
          <el-select v-model="newArchive.type" placeholder="选择类型" style="width:100%">
            <el-option label="竣工图纸" value="竣工图纸" /><el-option label="接线图" value="接线图" />
            <el-option label="接地图纸" value="接地图纸" /><el-option label="原理图" value="原理图" />
            <el-option label="试验报告" value="试验报告" /><el-option label="回路划分表" value="回路划分表" />
          </el-select>
        </el-form-item>
        <el-form-item label="关联节点">
          <el-select v-model="newArchive.nodeType" placeholder="选择节点类型" style="width:100%">
            <el-option label="箱变" value="箱变" /><el-option label="电缆井" value="电缆井" />
            <el-option label="回路" value="回路" /><el-option label="馈线" value="馈线" />
          </el-select>
        </el-form-item>
        <el-form-item label="版本号"><el-input v-model="newArchive.version" placeholder="如：v1.0" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showArchiveDialog = false">取消</el-button>
        <el-button type="primary" @click="submitArchive">确认入库</el-button>
      </template>
    </el-dialog>

    <!-- 新增参数弹窗 -->
    <el-dialog v-model="showParamDialog" title="新增电路参数" width="480px">
      <el-form :model="newParam" label-width="100px">
        <el-form-item label="关联节点"><el-input v-model="newParam.node" /></el-form-item>
        <el-form-item label="参数名称">
          <el-select v-model="newParam.param" placeholder="选择参数" style="width:100%">
            <el-option label="额定电流" value="额定电流" /><el-option label="电缆载流量" value="电缆载流量" />
            <el-option label="保护定值" value="保护定值" /><el-option label="接地电阻" value="接地电阻" />
            <el-option label="供电半径" value="供电半径" /><el-option label="相序" value="相序" />
          </el-select>
        </el-form-item>
        <el-form-item label="参数值"><el-input v-model="newParam.value" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="newParam.note" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showParamDialog = false">取消</el-button>
        <el-button type="primary" @click="submitParam">保存</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped lang="scss">
// BEM 嵌套已拉平：直接用 .zg-gk-xxx 选择器，和 HTML class 完全对齐

.zg-gk-root {
  min-height: 100%;
  background: var(--zg-canvas-grad-start);
  padding: 0;
}

// ===== 顶部标题区 =====
.zg-gk-header {
  background: #fff;
  border-bottom: 1px solid var(--zg-line-soft);
  padding: 20px 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  &__left { display: flex; align-items: center; gap: 16px; }
  &__icon {
    width: 44px; height: 44px; border-radius: 12px;
    background: var(--zg-gradient-primary);
    display: flex; align-items: center; justify-content: center;
    color: #fff;
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.28);
  }
  &__title { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-ink-primary); }
  &__desc { margin: 4px 0 0; font-size: 13px; color: var(--zg-ink-tertiary); }
  &__stats { display: flex; gap: 8px; }
  &__tag { font-weight: 500; }
}

// ===== Tabs =====
.zg-gk-tabs {
  background: #fff;
  padding: 0 28px;
  border-bottom: 1px solid var(--zg-line-soft);
  // 强制覆盖 Element Plus 默认蓝色下划线
  :deep(.el-tabs__active-bar) {
    background-image: var(--zg-gradient-primary) !important;
    width: 32px !important;
  }
}

// ===== Body =====
.zg-gk-body { padding: 24px 28px; }
.zg-gk-pane { display: flex; flex-direction: column; gap: 16px; }

// ===== Toolbar =====
.zg-gk-toolbar {
  display: flex; align-items: center; gap: 12px;
  &__tip { font-size: 13px; color: var(--zg-ink-tertiary); margin: 0; }
}
.zg-gk-search { width: 320px; }
.zg-gk-filter { width: 140px; }

// ===== 表格 =====
.zg-gk-table { background: #fff; border-radius: 12px; overflow: hidden; }

// ===== 档案单元格 =====
.zg-gk-file-cell { display: flex; align-items: center; gap: 8px; }
.zg-gk-file-icon { color: var(--zg-primary-glow); font-size: 16px; }
.zg-gk-file-name { font-weight: 500; color: var(--zg-ink-primary); }
.zg-gk-version { font-family: var(--zg-font-mono); font-size: 12px; color: var(--zg-steel-muted); }
.zg-gk-param-value { font-family: var(--zg-font-mono); font-size: 12px; font-weight: 600; color: var(--zg-primary-deep); }
.zg-gk-mono { font-family: var(--zg-font-mono); font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-gk-suggestion { color: var(--zg-emerald-success); font-weight: 500; font-size: 13px; }

// ===== 故障处置卡片区 =====
.zg-gk-fault-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.zg-gk-fault-card {
  background: #fff;
  border-radius: 12px;
  border: 1px solid var(--zg-line-soft);
  box-shadow: var(--zg-shadow-card);
  padding: 20px;
  transition: all var(--zg-transition-normal);
  &:hover { box-shadow: var(--zg-shadow-card-hover); transform: translateY(-2px); }
}
.zg-gk-fault-head { display: flex; justify-content: space-between; align-items: flex-start; }
.zg-gk-fault-title {
  display: flex; align-items: center; gap: 8px;
  h3 { margin: 0; font-size: 15px; font-weight: 700; color: var(--zg-ink-primary); }
}
.zg-gk-fault-icon { color: var(--zg-orange-warning); font-size: 16px; }
.zg-gk-fault-stat { text-align: right; }
.zg-gk-fault-num {
  font-size: 26px; font-weight: 700; color: var(--zg-emerald-success);
  font-variant-numeric: tabular-nums; line-height: 1.1;
}
.zg-gk-fault-label { font-size: 11px; color: var(--zg-ink-tertiary); margin-top: 2px; }
.zg-gk-divider { margin: 12px 0 !important; }
.zg-gk-fault-body { font-size: 13px; color: var(--zg-steel-muted); }
.zg-gk-fault-cause { margin: 0 0 8px; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-gk-fault-sub { margin: 10px 0 4px; font-size: 12px; font-weight: 600; color: var(--zg-ink-secondary); }
.zg-gk-fault-steps {
  margin: 0; padding-left: 16px;
  font-size: 12px; color: var(--zg-steel-muted); line-height: 1.8;
}
.zg-gk-fault-tools { color: var(--zg-ink-tertiary); font-weight: normal; }

// ===== 施工工艺卡片区 =====
.zg-gk-process-card {
  background: #fff;
  border-radius: 12px;
  border: 1px solid var(--zg-line-soft);
  box-shadow: var(--zg-shadow-card);
  padding: 20px 24px;
  margin-bottom: 16px;
  transition: all var(--zg-transition-normal);
  &:hover { box-shadow: var(--zg-shadow-card-hover); transform: translateY(-2px); }
}
.zg-gk-process-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.zg-gk-process-title {
  display: flex; align-items: center; gap: 12px;
  h3 { margin: 0; font-size: 15px; font-weight: 700; color: var(--zg-ink-primary); }
  p  { margin: 2px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }
}
.zg-gk-process-icon {
  width: 32px; height: 32px; border-radius: 8px;
  background: var(--zg-gradient-success);
  color: #fff; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.zg-gk-process-body { background: var(--zg-canvas-mist); border-radius: 10px; padding: 14px 16px; }
.zg-gk-process-sub { margin: 0 0 8px; font-size: 12px; font-weight: 600; color: var(--zg-ink-secondary); }
.zg-gk-process-points {
  margin: 0; padding-left: 0; list-style: none;
  font-size: 13px; color: var(--zg-ink-primary); line-height: 1.9;
}
.zg-gk-process-check { color: var(--zg-primary-glow); font-weight: 700; margin-right: 6px; }
</style>
