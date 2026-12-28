<!--
  力唯中天数智照明 · 智慧照明 · 策略管理（参考系统复刻）
  功能：新增策略 / 光感策略 / 批量删除 / 查询重置 / 修改 / 详情 / 删除
  新增策略弹窗：策略名称 + 项目策略 + 动作列表（添加动作 → 新增动作弹窗）
  新增动作弹窗：执行类型（时间执行/经纬度执行/计时执行）+ 执行动作（开灯/调光/关灯/隔1亮1/隔2亮1）
               + 执行时间/开始日期范围/星期复选/亮度；调光支持多组「时间N + 亮度N」新增删除
  光感策略弹窗：策略名称/执行日期/光感设备（按层级/按分组）/灯具设备/开灯关灯条件与有效时间
-->
<template>
  <section class="zg-pm">
    <header class="zg-pm__head">
      <div class="zg-pm__headline">
        <div class="zg-pm__sigil"><el-icon :size="22"><SetUp /></el-icon></div>
        <div class="zg-pm__copy">
          <h1>策略管理</h1>
          <p>照明策略的新增、修改、删除与动作配置（参考系统 智慧照明 / 策略管理 复刻，支持光感策略与多类型执行动作）</p>
        </div>
      </div>
      <div class="zg-pm__headcta">
        <el-button type="primary" :icon="Plus" @click="openCreate">新增</el-button>
        <el-button type="primary" plain :icon="Sunny" @click="openLight">光感策略</el-button>
        <el-button type="danger" plain :icon="Delete" @click="batchRemove">删除</el-button>
      </div>
    </header>

    <div class="zg-pm__card">
      <div class="zg-pm__filters">
        <el-input v-model="keyword" placeholder="请输入策略名称" clearable :prefix-icon="Search" style="width: 240px" />
        <el-button type="primary" :icon="Search" @click="onQuery">查询</el-button>
        <el-button :icon="RefreshLeft" @click="onReset">重置</el-button>
        <span class="zg-pm__count">共 {{ filteredRows.length }} 条</span>
      </div>

      <el-table :data="pagedRows" stripe row-key="id" class="zg-pm__table" @selection-change="(list) => (selectedRows = list)">
        <el-table-column type="selection" width="46" />
        <el-table-column type="index" label="No" width="58" :index="(i) => (page - 1) * pageSize + i + 1" />
        <el-table-column prop="policyName" label="策略名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="policyType" label="策略类型" width="110">
          <template #default="{ row }">
            <el-tag :type="row.policyType === '光感策略' ? 'warning' : 'info'" effect="light" size="small">{{ row.policyType }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="startDate" label="开始日期" width="120" />
        <el-table-column prop="endDate" label="结束日期" width="120" />
        <el-table-column prop="deviceCount" label="关联设备数" width="100" align="center" />
        <el-table-column label="操作" width="170" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openEdit(row)">修改</el-button>
            <el-button link type="primary" size="small" @click="openDetail(row)">详情</el-button>
            <el-button link type="danger" size="small" @click="removeRow(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty><div class="zg-pm__empty">暂无数据</div></template>
      </el-table>

      <div class="zg-pm__pager">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[5, 10, 15, 20]"
          :total="filteredRows.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
          small
        />
      </div>
    </div>

    <!-- ============ 新增策略 / 修改策略 弹窗 ============ -->
    <el-dialog v-model="strategyDlg.open" :title="strategyDlg.title" width="780px" destroy-on-close :close-on-click-modal="false">
      <div class="zg-pmdlg">
        <el-form label-position="left" label-width="96px" class="zg-pmdlg__form">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="策略名称" required :error="nameError">
                <el-input v-model="strategyDlg.name" placeholder="请输入策略名称" maxlength="30" @input="nameError = ''" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-checkbox v-model="strategyDlg.projectFlag">项目策略</el-checkbox>
            </el-col>
          </el-row>
        </el-form>

        <div class="zg-pmdlg__block">
          <div class="zg-pmdlg__blockhead">
            <span>动作列表</span>
            <el-button type="primary" size="small" :icon="Plus" @click="openActionDialog()">添加动作</el-button>
          </div>
          <el-table :data="strategyDlg.actions" border size="small" class="zg-pmdlg__table">
            <el-table-column type="index" label="序号" width="60" align="center" />
            <el-table-column prop="action" label="执行动作" width="110" />
            <el-table-column prop="condition" label="执行条件" min-width="260" show-overflow-tooltip />
            <el-table-column label="开始日期" width="190">
              <template #default="{ row }">{{ row.startDate }} 至 {{ row.endDate }}</template>
            </el-table-column>
            <el-table-column label="操作" width="120">
              <template #default="{ $index }">
                <el-button link type="primary" size="small" @click="openActionDialog($index)">修改</el-button>
                <el-button link type="danger" size="small" @click="removeAction($index)">删除</el-button>
              </template>
            </el-table-column>
            <template #empty><div class="zg-pm__empty">暂无数据</div></template>
          </el-table>
        </div>
      </div>
      <template #footer>
        <el-button @click="strategyDlg.open = false">取消</el-button>
        <el-button type="primary" @click="saveStrategy">确定</el-button>
      </template>
    </el-dialog>

    <!-- ============ 新增动作 / 修改动作 弹窗 ============ -->
    <el-dialog v-model="actionDlg.open" :title="actionDlg.editIndex >= 0 ? '修改动作' : '新增动作'" width="760px" destroy-on-close :close-on-click-modal="false">
      <el-form label-position="left" label-width="92px" class="zg-pmdlg__form">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="执行类型" required>
              <el-select v-model="actionDlg.execType" style="width: 100%" @change="onExecTypeChange">
                <el-option label="时间执行" value="时间执行" />
                <el-option label="经纬度执行" value="经纬度执行" />
                <el-option label="计时执行" value="计时执行" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="执行动作" required>
              <el-select v-model="actionDlg.action" placeholder="请选择" style="width: 100%" @change="onActionChange">
                <el-option v-for="a in actionOptions" :key="a" :label="a" :value="a" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 时间执行 + 非调光 -->
        <template v-if="isTimeExec && !isDimAction">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="执行时间" required>
                <el-time-picker v-model="actionDlg.time" value-format="HH:mm:ss" placeholder="请选择" style="width: 100%" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="开始日期" required>
                <el-date-picker v-model="actionDlg.dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="星期">
            <el-checkbox v-model="allWeeks" :indeterminate="isIndeterminate" @change="onAllWeeks">全选</el-checkbox>
            <el-checkbox-group v-model="actionDlg.weeks" class="zg-pmdlg__weeks" @change="syncAllWeeks">
              <el-checkbox v-for="w in weekOptions" :key="w" :label="w" :value="w">{{ w }}</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item label="亮度">
            <div class="zg-pmdlg__bright">
              <el-slider v-model="actionDlg.brightness" :min="0" :max="100" :step="5" style="flex: 1" />
              <el-input-number v-model="actionDlg.brightness" :min="0" :max="100" controls-position="right" style="width: 110px" />
            </div>
          </el-form-item>
        </template>

        <!-- 调光（时间执行下支持多个「时间N + 亮度N」组合） -->
        <template v-else-if="isTimeExec && isDimAction">
          <el-form-item label="开始日期" required>
            <el-date-picker v-model="actionDlg.dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 340px" />
          </el-form-item>
          <el-form-item label="星期">
            <el-checkbox v-model="allWeeks" :indeterminate="isIndeterminate" @change="onAllWeeks">全选</el-checkbox>
            <el-checkbox-group v-model="actionDlg.weeks" class="zg-pmdlg__weeks" @change="syncAllWeeks">
              <el-checkbox v-for="w in weekOptions" :key="w" :label="w" :value="w">{{ w }}</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <div v-for="(tr, ti) in actionDlg.timeRows" :key="ti" class="zg-pmdlg__timerow">
            <el-form-item :label="`时间${ti + 1}`" required label-width="72px">
              <el-time-picker v-model="tr.time" value-format="HH:mm:ss" placeholder="请选择时间点" style="width: 168px" />
            </el-form-item>
            <el-form-item :label="`亮度${ti + 1}`" label-width="72px" class="zg-pmdlg__timerow-bright">
              <div class="zg-pmdlg__bright">
                <el-slider v-model="tr.brightness" :min="0" :max="100" :step="5" style="flex: 1" />
                <el-input-number v-model="tr.brightness" :min="0" :max="100" controls-position="right" style="width: 104px" />
              </div>
            </el-form-item>
            <div class="zg-pmdlg__timerow-ops">
              <el-button v-if="ti === actionDlg.timeRows.length - 1" link type="primary" size="small" @click="addTimeRow">新增</el-button>
              <el-button link type="danger" size="small" @click="removeTimeRow(ti)">删除</el-button>
            </div>
          </div>
        </template>

        <!-- 经纬度执行 -->
        <template v-else-if="isSunExec">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="执行方式" required>
                <el-select v-model="actionDlg.sunMode" style="width: 100%">
                  <el-option label="日出之前" value="日出之前" />
                  <el-option label="日落之后" value="日落之后" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="偏移时间值" required>
                <el-input-number v-model="actionDlg.offset" :min="0" :max="120" controls-position="right" style="width: 100%" />
                <span class="zg-pmdlg__unit">分钟</span>
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="开始日期" required>
            <el-date-picker v-model="actionDlg.dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 340px" />
          </el-form-item>
          <el-form-item label="星期">
            <el-checkbox v-model="allWeeks" :indeterminate="isIndeterminate" @change="onAllWeeks">全选</el-checkbox>
            <el-checkbox-group v-model="actionDlg.weeks" class="zg-pmdlg__weeks" @change="syncAllWeeks">
              <el-checkbox v-for="w in weekOptions" :key="w" :label="w" :value="w">{{ w }}</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item v-if="actionDlg.action !== '关灯'" label="亮度">
            <div class="zg-pmdlg__bright">
              <el-slider v-model="actionDlg.brightness" :min="0" :max="100" :step="5" style="flex: 1" />
              <el-input-number v-model="actionDlg.brightness" :min="0" :max="100" controls-position="right" style="width: 110px" />
            </div>
          </el-form-item>
        </template>

        <!-- 计时执行 -->
        <template v-else>
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="计时时长" required>
                <el-input-number v-model="actionDlg.minutes" :min="1" :max="720" controls-position="right" style="width: 100%" />
                <span class="zg-pmdlg__unit">分钟</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="开始日期" required>
                <el-date-picker v-model="actionDlg.dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="星期">
            <el-checkbox v-model="allWeeks" :indeterminate="isIndeterminate" @change="onAllWeeks">全选</el-checkbox>
            <el-checkbox-group v-model="actionDlg.weeks" class="zg-pmdlg__weeks" @change="syncAllWeeks">
              <el-checkbox v-for="w in weekOptions" :key="w" :label="w" :value="w">{{ w }}</el-checkbox>
            </el-checkbox-group>
          </el-form-item>
          <el-form-item v-if="actionDlg.action !== '关灯'" label="亮度">
            <div class="zg-pmdlg__bright">
              <el-slider v-model="actionDlg.brightness" :min="0" :max="100" :step="5" style="flex: 1" />
              <el-input-number v-model="actionDlg.brightness" :min="0" :max="100" controls-position="right" style="width: 110px" />
            </div>
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="actionDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitAction">确定</el-button>
      </template>
    </el-dialog>

    <!-- ============ 光感策略 弹窗 ============ -->
    <el-dialog v-model="lightDlg.open" title="光感策略" width="860px" destroy-on-close :close-on-click-modal="false">
      <el-form label-position="left" label-width="100px" class="zg-pmdlg__form zg-light">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="策略名称" required :error="lightNameError">
              <el-input v-model="lightDlg.name" placeholder="请输入策略名称" maxlength="30" @input="lightNameError = ''" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="执行日期" required>
              <el-date-picker v-model="lightDlg.dateRange" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="光感设备" required>
          <div class="zg-light__sensor">
            <el-select
              v-model="lightDlg.sensorDevices"
              multiple
              filterable
              collapse-tags
              collapse-tags-tooltip
              :placeholder="'请选择光感设备'"
              style="width: 100%"
              :no-data-text="'暂无数据'"
            >
              <el-option v-for="d in sensorOptions" :key="d" :label="d" :value="d" />
            </el-select>
            <div class="zg-light__tabs">
              <button type="button" class="zg-light__tab" :class="{ 'is-active': lightDlg.tab === 'level' }" @click="switchLightTab('level')">按层级</button>
              <button type="button" class="zg-light__tab" :class="{ 'is-active': lightDlg.tab === 'group' }" @click="switchLightTab('group')">按分组</button>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="灯具设备" required>
          <el-select
            v-model="lightDlg.device"
            :placeholder="lightDlg.tab === 'level' ? '请选择所属层级' : '请选择灯具分组'"
            style="width: 320px"
            :no-data-text="'暂无数据'"
          >
            <el-option v-for="d in deviceOptions" :key="d" :label="d" :value="d" />
          </el-select>
        </el-form-item>

        <div class="zg-light__cond">
          <div class="zg-light__cond-title">执行条件</div>
          <div class="zg-light__cond-row">
            <label class="zg-light__cond-label"><i>*</i>开灯：</label>
            <span>当所选设备中有</span>
            <el-input-number v-model="lightDlg.onCount" :min="1" :max="99" controls-position="right" style="width: 74px" />
            <span>个光亮度值小于</span>
            <el-input-number v-model="lightDlg.onLux" :min="1" :max="5000" :step="50" controls-position="right" style="width: 94px" />
            <span>lx</span>
            <span class="zg-light__brightlbl">亮度：</span>
            <el-input-number v-model="lightDlg.onBrightness" :min="0" :max="100" controls-position="right" style="width: 84px" />
            <span class="zg-light__timelbl">开灯有效时间：</span>
            <el-time-picker v-model="lightDlg.onTime" is-range value-format="HH:mm:ss" start-placeholder="开始时间" end-placeholder="结束时间" style="width: 200px" />
          </div>
          <div class="zg-light__cond-row">
            <label class="zg-light__cond-label"><i>*</i>关灯：</label>
            <span>当所选设备中有</span>
            <el-input-number v-model="lightDlg.offCount" :min="1" :max="99" controls-position="right" style="width: 74px" />
            <span>个光亮度值大于</span>
            <el-input-number v-model="lightDlg.offLux" :min="1" :max="5000" :step="50" controls-position="right" style="width: 94px" />
            <span>lx</span>
            <span class="zg-light__timelbl">关灯有效时间：</span>
            <el-time-picker v-model="lightDlg.offTime" is-range value-format="HH:mm:ss" start-placeholder="开始时间" end-placeholder="结束时间" style="width: 200px" />
          </div>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="lightDlg.open = false">取消</el-button>
        <el-button type="primary" @click="saveLightStrategy">确定</el-button>
      </template>
    </el-dialog>

    <!-- ============ 策略详情 弹窗 ============ -->
    <el-dialog v-model="detailDlg.open" :title="detailDlg.title" width="800px" destroy-on-close>
      <div v-if="detailDlg.row" class="zg-pmdlg">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="策略名称">{{ detailDlg.row.policyName }}</el-descriptions-item>
          <el-descriptions-item label="策略类型">{{ detailDlg.row.policyType }}</el-descriptions-item>
          <el-descriptions-item label="开始日期">{{ detailDlg.row.startDate }}</el-descriptions-item>
          <el-descriptions-item label="结束日期">{{ detailDlg.row.endDate }}</el-descriptions-item>
          <el-descriptions-item label="关联设备数">{{ detailDlg.row.deviceCount }}</el-descriptions-item>
          <el-descriptions-item label="项目策略">{{ detailDlg.row.projectFlag ? '是' : '否' }}</el-descriptions-item>
        </el-descriptions>

        <div class="zg-pmdlg__block">
          <div class="zg-pmdlg__blockhead"><span>{{ detailDlg.row.isLight ? '光感执行条件' : '动作列表' }}</span></div>
          <template v-if="detailDlg.row.isLight && detailDlg.row.lightInfo">
            <el-descriptions :column="1" border size="small">
              <el-descriptions-item label="光感设备">{{ detailDlg.row.lightInfo.sensorDevices.join('、') || '-' }}</el-descriptions-item>
              <el-descriptions-item label="灯具设备">{{ detailDlg.row.lightInfo.device || '-' }}</el-descriptions-item>
              <el-descriptions-item label="开灯条件">当所选设备中有 {{ detailDlg.row.lightInfo.onCount }} 个光亮度值小于 {{ detailDlg.row.lightInfo.onLux }} lx，亮度 {{ detailDlg.row.lightInfo.onBrightness }}%，有效时间 {{ (detailDlg.row.lightInfo.onTime || []).join(' - ') }}</el-descriptions-item>
              <el-descriptions-item label="关灯条件">当所选设备中有 {{ detailDlg.row.lightInfo.offCount }} 个光亮度值大于 {{ detailDlg.row.lightInfo.offLux }} lx，有效时间 {{ (detailDlg.row.lightInfo.offTime || []).join(' - ') }}</el-descriptions-item>
            </el-descriptions>
          </template>
          <template v-else>
            <el-table :data="detailDlg.row.actions" border size="small">
              <el-table-column type="index" label="序号" width="60" align="center" />
              <el-table-column prop="action" label="执行动作" width="100" />
              <el-table-column prop="condition" label="执行条件" min-width="260" />
              <el-table-column label="开始日期" width="180">
                <template #default="{ row }">{{ row.startDate }} 至 {{ row.endDate }}</template>
              </el-table-column>
            </el-table>
            <div v-if="!detailDlg.row.actions || !detailDlg.row.actions.length" class="zg-pm__empty">暂无数据</div>
          </template>
        </div>
      </div>
      <template #footer>
        <el-button type="primary" @click="detailDlg.open = false">确定</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { SetUp, Plus, Delete, Search, RefreshLeft, Sunny } from '@element-plus/icons-vue'
import { strategyRows, nextStrategyId, calcDateRange, WEEK_OPTIONS } from '@/shared/stores/lightingStrategyStore'

const keyword = ref('')
const appliedKeyword = ref('')
const page = ref(1)
const pageSize = ref(10)
const selectedRows = ref([])

const actionOptions = ['开灯', '调光', '关灯', '隔1亮1', '隔2亮1']
const weekOptions = WEEK_OPTIONS

const filteredRows = computed(() => {
  const kw = appliedKeyword.value.trim().toLowerCase()
  if (!kw) return strategyRows
  return strategyRows.filter((r) => r.policyName.toLowerCase().includes(kw))
})
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})

function onQuery() {
  appliedKeyword.value = keyword.value
  page.value = 1
  ElMessage.success(`查询完成，共命中 ${filteredRows.value.length} 条策略`)
}
function onReset() {
  keyword.value = ''
  appliedKeyword.value = ''
  page.value = 1
  ElMessage.success('筛选条件已重置')
}

// ============ 删除 ============
function removeStrategyById(id) {
  const idx = strategyRows.findIndex((r) => r.id === id)
  if (idx >= 0) strategyRows.splice(idx, 1)
}
async function removeRow(row) {
  try {
    await ElMessageBox.confirm(`确认删除策略「${row.policyName}」？删除后不可恢复。`, '删除确认', { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' })
  } catch (e) { return }
  removeStrategyById(row.id)
  ElMessage.success('删除成功')
}
async function batchRemove() {
  if (!selectedRows.value.length) return ElMessage.warning('请先勾选需要删除的策略')
  try {
    await ElMessageBox.confirm(`确认删除已选中的 ${selectedRows.value.length} 条策略？`, '批量删除确认', { confirmButtonText: '确认', cancelButtonText: '取消', type: 'warning' })
  } catch (e) { return }
  selectedRows.value.forEach((r) => removeStrategyById(r.id))
  const n = selectedRows.value.length
  selectedRows.value = []
  ElMessage.success(`已删除 ${n} 条策略`)
}

// ============ 新增 / 修改策略 ============
const nameError = ref('')
const strategyDlg = reactive({ open: false, mode: 'create', title: '新增策略', rowId: null, name: '', projectFlag: false, actions: [] })

function openCreate() {
  nameError.value = ''
  Object.assign(strategyDlg, { open: true, mode: 'create', title: '新增策略', rowId: null, name: '', projectFlag: false, actions: [] })
}
function openEdit(row) {
  nameError.value = ''
  Object.assign(strategyDlg, {
    open: true,
    mode: 'edit',
    title: '修改策略',
    rowId: row.id,
    name: row.policyName,
    projectFlag: !!row.projectFlag,
    actions: JSON.parse(JSON.stringify(row.actions || []))
  })
}
function saveStrategy() {
  const name = strategyDlg.name.trim()
  if (!name) {
    nameError.value = '策略名称不能为空'
    return
  }
  const existing = strategyRows.find((r) => r.id === strategyDlg.rowId)
  const range = calcDateRange(strategyDlg.actions, existing?.startDate, existing?.endDate)
  if (strategyDlg.mode === 'create') {
    strategyRows.unshift({
      id: nextStrategyId(),
      policyName: name,
      policyType: '常规',
      startDate: range.startDate === '-' ? formatToday() : range.startDate,
      endDate: range.endDate === '-' ? formatToday() : range.endDate,
      deviceCount: 0,
      projectFlag: strategyDlg.projectFlag,
      isLight: false,
      actions: JSON.parse(JSON.stringify(strategyDlg.actions))
    })
    ElMessage.success('新增策略成功')
  } else if (existing) {
    existing.policyName = name
    existing.projectFlag = strategyDlg.projectFlag
    existing.actions = JSON.parse(JSON.stringify(strategyDlg.actions))
    existing.startDate = range.startDate
    existing.endDate = range.endDate
    ElMessage.success('修改策略成功')
  }
  strategyDlg.open = false
}
function formatToday() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
function removeAction(index) {
  strategyDlg.actions.splice(index, 1)
}

// ============ 新增 / 修改动作 ============
const actionDlg = reactive({
  open: false,
  editIndex: -1,
  execType: '时间执行',
  action: '',
  dateRange: [],
  weeks: [...weekOptions],
  time: '',
  brightness: 100,
  timeRows: [{ time: '', brightness: 100 }],
  sunMode: '日落之后',
  offset: 1,
  minutes: 30
})

const isTimeExec = computed(() => actionDlg.execType === '时间执行')
const isSunExec = computed(() => actionDlg.execType === '经纬度执行')
const isDimAction = computed(() => actionDlg.action === '调光')
const allWeeks = computed({
  get: () => actionDlg.weeks.length === weekOptions.length,
  set: () => {}
})
const isIndeterminate = computed(() => actionDlg.weeks.length > 0 && actionDlg.weeks.length < weekOptions.length)
function onAllWeeks(val) {
  actionDlg.weeks = val ? [...weekOptions] : []
}
function syncAllWeeks() {}

function onExecTypeChange() {
  if (actionDlg.execType !== '时间执行' && actionDlg.action === '调光') {
    // 保留调光动作，经纬度/计时执行使用单一亮度
  }
}
function onActionChange() {
  if (actionDlg.action === '调光') {
    // 参考系统：选择调光后默认展示 3 组「时间 + 亮度」配置，可新增/删除
    const onlyBlank = actionDlg.timeRows.length === 0 || (actionDlg.timeRows.length === 1 && !actionDlg.timeRows[0].time)
    if (onlyBlank) {
      actionDlg.timeRows = [
        { time: '', brightness: 100 },
        { time: '', brightness: 100 },
        { time: '', brightness: 100 }
      ]
    }
  }
}
function addTimeRow() {
  actionDlg.timeRows.push({ time: '', brightness: 100 })
}
function removeTimeRow(idx) {
  if (actionDlg.timeRows.length <= 1) {
    actionDlg.timeRows.splice(0, 1, { time: '', brightness: 100 })
    return
  }
  actionDlg.timeRows.splice(idx, 1)
}

function openActionDialog(index = -1) {
  const blank = {
    open: true,
    editIndex: index,
    execType: '时间执行',
    action: '',
    dateRange: [],
    weeks: [...weekOptions],
    time: '',
    brightness: 100,
    timeRows: [{ time: '', brightness: 100 }],
    sunMode: '日落之后',
    offset: 1,
    minutes: 30
  }
  if (index >= 0) {
    const a = strategyDlg.actions[index]
    Object.assign(blank, {
      execType: a.execType || '时间执行',
      action: a.action || '',
      dateRange: a.startDate && a.endDate ? [a.startDate, a.endDate] : [],
      weeks: a.weeks && a.weeks.length ? [...a.weeks] : [...weekOptions],
      time: a.time || (a.condition && (a.condition.match(/执行时间[:：](\d{2}:\d{2}:\d{2})/) || [])[1]) || '',
      brightness: typeof a.brightness === 'number' ? a.brightness : 100,
      timeRows: a.timeRows && a.timeRows.length ? JSON.parse(JSON.stringify(a.timeRows)) : [{ time: a.time || '', brightness: typeof a.brightness === 'number' ? a.brightness : 100 }],
      sunMode: a.sunMode || '日落之后',
      offset: typeof a.offset === 'number' ? a.offset : 1,
      minutes: typeof a.minutes === 'number' ? a.minutes : 30
    })
  }
  Object.assign(actionDlg, blank)
}

function pad2(n) { return String(n).padStart(2, '0') }
function submitAction() {
  if (!actionDlg.action) return ElMessage.warning('请选择执行动作')
  if (!actionDlg.dateRange || actionDlg.dateRange.length !== 2 || !actionDlg.dateRange[0] || !actionDlg.dateRange[1]) {
    return ElMessage.warning('请选择开始日期和结束日期')
  }
  if (!actionDlg.weeks.length) return ElMessage.warning('请至少选择一个星期')

  const startDate = actionDlg.dateRange[0]
  const endDate = actionDlg.dateRange[1]
  let condition = ''
  const record = {
    action: actionDlg.action,
    execType: actionDlg.execType,
    startDate,
    endDate,
    weeks: [...actionDlg.weeks]
  }

  if (isTimeExec.value) {
    if (isDimAction.value) {
      const rows = actionDlg.timeRows || []
      if (!rows.length || rows.some((r) => !r.time)) return ElMessage.warning('请完善各组执行时间')
      condition = rows.map((r) => `执行时间:${r.time}，调光值:${r.brightness} %`).join(' / ')
      record.timeRows = rows.map((r) => ({ time: r.time, brightness: r.brightness }))
      record.time = rows[0].time
      record.brightness = rows[0].brightness
    } else {
      if (!actionDlg.time) return ElMessage.warning('请选择执行时间')
      condition = `执行时间:${actionDlg.time}`
      if (actionDlg.action !== '关灯') condition += `，调光值:${actionDlg.brightness} %`
      record.time = actionDlg.time
      record.brightness = actionDlg.brightness
    }
  } else if (isSunExec.value) {
    condition = `${actionDlg.sunMode}，偏移时间值：${actionDlg.offset}分钟`
    if (actionDlg.action !== '关灯') condition += `，调光值：${actionDlg.brightness}%`
    record.sunMode = actionDlg.sunMode
    record.offset = actionDlg.offset
    record.brightness = actionDlg.brightness
  } else {
    condition = `计时执行：${actionDlg.minutes}分钟`
    if (actionDlg.action !== '关灯') condition += `，调光值:${actionDlg.brightness} %`
    record.minutes = actionDlg.minutes
    record.brightness = actionDlg.brightness
  }

  record.condition = condition
  if (actionDlg.editIndex >= 0) {
    strategyDlg.actions.splice(actionDlg.editIndex, 1, record)
    ElMessage.success('修改动作成功')
  } else {
    strategyDlg.actions.push(record)
    ElMessage.success('新增动作成功')
  }
  actionDlg.open = false
}

// ============ 光感策略 ============
const lightNameError = ref('')
const levelSensorOptions = ['智慧路灯项目', '力唯中天股份产业园', '园区地面', '1栋', '4栋', '园区道路']
const levelDeviceOptions = ['智慧路灯项目', '力唯中天股份产业园', '园区地面', '1栋', '4栋']
const groupSensorOptions = []
const groupDeviceOptions = []

const lightDlg = reactive({
  open: false,
  name: '',
  dateRange: [],
  sensorDevices: [],
  tab: 'level',
  device: '',
  onCount: 1,
  onLux: 250,
  onBrightness: 100,
  onTime: ['18:00:00', '19:00:00'],
  offCount: 1,
  offLux: 250,
  offTime: ['04:00:00', '05:00:00']
})
const sensorOptions = computed(() => (lightDlg.tab === 'level' ? levelSensorOptions : groupSensorOptions))
const deviceOptions = computed(() => (lightDlg.tab === 'level' ? levelDeviceOptions : groupDeviceOptions))

function openLight() {
  lightNameError.value = ''
  Object.assign(lightDlg, {
    open: true,
    name: '',
    dateRange: [],
    sensorDevices: [],
    tab: 'level',
    device: '',
    onCount: 1,
    onLux: 250,
    onBrightness: 100,
    onTime: ['18:00:00', '19:00:00'],
    offCount: 1,
    offLux: 250,
    offTime: ['04:00:00', '05:00:00']
  })
}
function switchLightTab(tab) {
  if (lightDlg.tab === tab) return
  lightDlg.tab = tab
  lightDlg.sensorDevices = []
  lightDlg.device = ''
}
function saveLightStrategy() {
  const name = lightDlg.name.trim()
  if (!name) {
    lightNameError.value = '策略名称不能为空'
    return
  }
  if (!lightDlg.dateRange || lightDlg.dateRange.length !== 2) return ElMessage.warning('请选择执行日期')
  if (!lightDlg.sensorDevices.length) return ElMessage.warning('请选择光感设备')
  if (!lightDlg.device) {
    return ElMessage.warning(lightDlg.tab === 'level' ? '请选择所属层级' : '请选择灯具分组')
  }
  strategyRows.unshift({
    id: nextStrategyId(),
    policyName: name,
    policyType: '光感策略',
    startDate: lightDlg.dateRange[0],
    endDate: lightDlg.dateRange[1],
    deviceCount: 1,
    isLight: true,
    actions: [],
    lightInfo: {
      tab: lightDlg.tab,
      sensorDevices: [...lightDlg.sensorDevices],
      device: lightDlg.device,
      onCount: lightDlg.onCount,
      onLux: lightDlg.onLux,
      onBrightness: lightDlg.onBrightness,
      onTime: [...(lightDlg.onTime || [])],
      offCount: lightDlg.offCount,
      offLux: lightDlg.offLux,
      offTime: [...(lightDlg.offTime || [])]
    }
  })
  ElMessage.success('新增光感策略成功')
  lightDlg.open = false
}

// ============ 详情 ============
const detailDlg = reactive({ open: false, title: '策略详情', row: null })
function openDetail(row) {
  detailDlg.row = row
  detailDlg.title = `策略详情 - ${row.policyName}`
  detailDlg.open = true
}
</script>

<style scoped lang="scss">
.zg-pm {
  padding: 20px 22px 28px;
  min-height: 100%;
  background: var(--zg-gradient-surface);
}
.zg-pm__head {
  display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding-bottom: 14px; margin-bottom: 14px; border-bottom: 1px solid var(--zg-line-soft);
}
.zg-pm__headline { display: flex; align-items: center; gap: 12px; min-width: 0; }
.zg-pm__sigil {
  width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0;
  background: var(--zg-gradient-primary); color: #fff; display: grid; place-items: center;
  box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.5);
}
.zg-pm__copy h1 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-pm__copy p { margin: 3px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-pm__headcta { display: flex; gap: 8px; flex-shrink: 0; }

.zg-pm__card {
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px;
  box-shadow: var(--zg-shadow-card); padding: 14px 16px 10px;
}
.zg-pm__filters { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding-bottom: 12px; border-bottom: 1px dashed var(--zg-line-soft); }
.zg-pm__count { margin-left: auto; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-pm__table {
  width: 100%;
  :deep(th.el-table__cell) { background: #f8fafc !important; color: #334155; font-weight: 600; font-size: 12px; }
}
.zg-pm__empty { padding: 18px 0; text-align: center; color: var(--zg-ink-tertiary); font-size: 13px; }
.zg-pm__pager { display: flex; justify-content: flex-end; padding: 12px 0 4px; }

.zg-pmdlg__form { padding-top: 4px; }
.zg-pmdlg__block { margin-top: 6px; border: 1px solid var(--zg-line-soft); border-radius: 10px; overflow: hidden; }
.zg-pmdlg__blockhead {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 12px; background: #f8fafc; border-bottom: 1px solid var(--zg-line-soft);
  font-size: 13px; font-weight: 600; color: var(--zg-charcoal-ink);
}
.zg-pmdlg__table { :deep(th.el-table__cell) { background: #f1f5f9 !important; font-size: 12px; } }
.zg-pmdlg__weeks { margin-left: 12px; display: inline-flex; flex-wrap: wrap; }
.zg-pmdlg__bright { display: flex; align-items: center; gap: 14px; width: 100%; }
.zg-pmdlg__unit { margin-left: 8px; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-pmdlg__timerow {
  display: flex; align-items: flex-start; gap: 8px; padding: 2px 0 0;
  :deep(.el-form-item) { margin-bottom: 12px; }
}
.zg-pmdlg__timerow-bright { flex: 1; min-width: 0; }
.zg-pmdlg__timerow-ops { display: flex; align-items: center; height: 32px; margin-top: 4px; width: 86px; flex-shrink: 0; }

.zg-light__sensor { width: 100%; }
.zg-light__tabs { display: flex; gap: 6px; margin-top: 8px; }
.zg-light__tab {
  padding: 4px 12px; border-radius: 6px; border: 1px solid var(--zg-line-strong);
  background: #fff; font-size: 12px; color: var(--zg-steel-muted); cursor: pointer; transition: all 0.18s ease;
  &.is-active { background: var(--zg-primary-soft); border-color: #a5b4fc; color: var(--zg-primary-deep); font-weight: 600; }
}
.zg-light__cond { margin-top: 6px; padding: 14px 16px; border: 1px solid var(--zg-line-soft); border-radius: 10px; background: #f8fafc; }
.zg-light__cond-title { font-size: 13px; font-weight: 700; color: var(--zg-charcoal-ink); margin-bottom: 10px; }
.zg-light__cond-row {
  display: flex; align-items: center; flex-wrap: wrap; gap: 6px;
  font-size: 12.5px; color: var(--zg-steel-muted); margin-bottom: 10px;
  &:last-child { margin-bottom: 0; }
}
.zg-light__cond-label { width: 58px; font-weight: 600; color: var(--zg-charcoal-ink); i { color: #ef4444; margin-right: 2px; font-style: normal; } }
.zg-light__brightlbl { margin-left: 8px; }
.zg-light__timelbl { margin-left: 10px; }
</style>
