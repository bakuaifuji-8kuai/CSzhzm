<!--
  力唯中天数智照明 · 二维板实施与验收 · 施工队与账号
  业务域：plate
  功能：施工队档案（分包选队伍的来源） + 外部施工人员账号管理（一人一号、启用/停用、有效期、绑定设备、重置密码）
-->
<template>
  <section class="zg-pteams">
    <header class="zg-pteams__head">
      <div class="zg-pteams__headline">
        <div class="zg-pteams__sigil"><el-icon :size="22"><UserFilled /></el-icon></div>
        <div class="zg-pteams__copy">
          <h1 class="zg-pteams__title">施工队与账号</h1>
          <p class="zg-pteams__sub">施工队档案（分包派单时的数据来源）· 外部施工人员账号管理：一人一号 · 照明公司统一开通/停用 · 设有效期与绑定设备</p>
        </div>
      </div>
      <div class="zg-pteams__cta">
        <el-button @click="openApplyDlg"><el-icon><Plus /></el-icon>提交入驻申请</el-button>
        <el-button @click="openTeamDlg()"><el-icon><Plus /></el-icon>新增施工队</el-button>
        <el-button type="primary" @click="openWorkerDlg()"><el-icon><Plus /></el-icon>新增工人账号</el-button>
      </div>
    </header>

    <!-- KPI -->
    <div class="zg-pteams__kpi">
      <div v-for="k in kpis" :key="k.label" class="zg-kpi" :class="k.tone">
        <span class="zg-kpi__num">{{ k.value }}</span>
        <span class="zg-kpi__lbl">{{ k.label }}</span>
        <span class="zg-kpi__sub">{{ k.sub }}</span>
      </div>
    </div>

    <div class="zg-panel">
      <el-tabs v-model="tab" class="zg-teamstabs">
        <el-tab-pane label="施工队档案" name="team" />
        <el-tab-pane label="工人账号" name="worker" />
        <el-tab-pane label="入驻审核" name="apply" />
        <el-tab-pane label="邀请码" name="invite" />
      </el-tabs>

      <!-- 施工队档案 -->
      <div v-show="tab === 'team'" class="zg-teampane">
        <el-table :data="plateState.teams" stripe size="small" class="zg-table">
          <el-table-column label="施工队名称" width="170">
            <template #default="{ row }"><b class="zg-strong">{{ row.name }}</b></template>
          </el-table-column>
          <el-table-column label="队长" width="90" prop="leader" />
          <el-table-column label="联系电话" width="130" prop="phone" />
          <el-table-column label="资质" min-width="200" prop="qualification" show-overflow-tooltip />
          <el-table-column label="信用分" width="86" align="center">
            <template #default="{ row }">
              <span :class="row.credit >= 90 ? 'zg-ok' : 'zg-warn'">{{ row.credit }}</span>
            </template>
          </el-table-column>
          <el-table-column label="工人账号" width="100" align="center">
            <template #default="{ row }">{{ workersOfTeam(row.id).length }}（启用 {{ workersOfTeam(row.id).filter(isWorkerActive).length }}）</template>
          </el-table-column>
          <el-table-column label="施工工单" width="90" align="center">
            <template #default="{ row }">{{ taskCountOfTeam(row.id) }} 个</template>
          </el-table-column>
          <el-table-column label="状态" width="80">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === '启用' ? 'success' : 'info'">{{ row.status || '启用' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openTeamDlg(row.id)">编辑</el-button>
              <el-button link type="primary" size="small" @click="toggleTeam(row)">{{ row.status === '停用' ? '启用' : '停用' }}</el-button>
              <el-button link type="danger" size="small" @click="removeTeamRow(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="zg-tip" style="margin-top: 10px">派单时「施工队」下拉即来自此处；已有施工工单的施工队不能删除，可停用。</div>
      </div>

      <!-- 工人账号 -->
      <div v-show="tab === 'worker'" class="zg-workerpane">
        <div class="zg-filterband">
          <el-select v-model="filterTeam" placeholder="全部施工队" clearable style="width: 180px">
            <el-option v-for="t in plateState.teams" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
          <el-select v-model="filterStatus" placeholder="全部状态" clearable style="width: 130px">
            <el-option label="启用" value="启用" />
            <el-option label="停用" value="停用" />
          </el-select>
          <el-input v-model="keyword" placeholder="搜索姓名 / 登录账号" clearable style="width: 220px">
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <span class="zg-filterband__count">共 {{ filteredWorkers.length }} 个账号</span>
        </div>
        <el-table :data="filteredWorkers" stripe size="small" class="zg-table">
          <el-table-column label="姓名" width="90" prop="name" />
          <el-table-column label="登录账号（手机号）" width="150">
            <template #default="{ row }"><span class="zg-code">{{ row.account }}</span></template>
          </el-table-column>
          <el-table-column label="所属施工队" width="150">
            <template #default="{ row }">{{ getTeam(row.teamId)?.name || '-' }}</template>
          </el-table-column>
          <el-table-column label="岗位" width="76">
            <template #default="{ row }">
              <el-tag size="small" :type="row.role === '队长' ? 'warning' : 'info'" effect="plain">{{ row.role }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="有效期" width="190">
            <template #default="{ row }">{{ row.validFrom || '-' }} ~ {{ row.validTo || '-' }}</template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag size="small" :type="isWorkerActive(row) ? 'success' : 'danger'">{{ statusText(row) }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="最近登录" width="150">
            <template #default="{ row }">{{ row.lastLogin || '—' }}</template>
          </el-table-column>
          <el-table-column label="绑定设备" width="120">
            <template #default="{ row }">{{ row.device || '—' }}</template>
          </el-table-column>
          <el-table-column label="操作" min-width="230">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openWorkerDlg(row.id)">编辑</el-button>
              <el-button link type="primary" size="small" @click="toggleWorker(row)">{{ row.status === '停用' ? '启用' : '停用' }}</el-button>
              <el-button link type="primary" size="small" @click="resetPwd(row)">重置密码</el-button>
              <el-button link type="danger" size="small" @click="removeWorkerRow(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 入驻审核（外部施工队注册审核） -->
      <div v-show="tab === 'apply'" class="zg-applypane">
        <el-table :data="plateState.applications" stripe size="small" class="zg-table">
          <el-table-column label="申请编号" width="120">
            <template #default="{ row }"><span class="zg-code">{{ row.applyNo }}</span></template>
          </el-table-column>
          <el-table-column label="施工队名称" width="150">
            <template #default="{ row }"><b class="zg-strong">{{ row.teamName }}</b></template>
          </el-table-column>
          <el-table-column label="队长" width="80" prop="leader" />
          <el-table-column label="手机号（登录账号）" width="150">
            <template #default="{ row }"><span class="zg-code">{{ row.phone }}</span></template>
          </el-table-column>
          <el-table-column label="资质" min-width="170" prop="qualification" show-overflow-tooltip />
          <el-table-column label="提交时间" width="150" prop="createdAt" />
          <el-table-column label="状态" width="86">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === '已通过' ? 'success' : row.status === '已退回' ? 'danger' : 'warning'">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="审核意见" min-width="150" prop="reviewRemark" show-overflow-tooltip />
          <el-table-column label="操作" width="130">
            <template #default="{ row }">
              <template v-if="row.status === '待审核'">
                <el-button link type="success" size="small" @click="approveApplication(row)">通过</el-button>
                <el-button link type="danger" size="small" @click="rejectApplication(row)">退回</el-button>
              </template>
              <span v-else class="zg-muted">已处理</span>
            </template>
          </el-table-column>
        </el-table>
        <div class="zg-tip" style="margin-top: 10px">流程：外部施工队提交入驻申请 → 照明公司审核 → 通过后自动生成施工队档案 + 队长账号（登录账号=手机号，初始密码 123456，有效期随项目周期）；退回可填写原因。</div>
      </div>

      <!-- 邀请码（队长邀请工人自助注册） -->
      <div v-show="tab === 'invite'" class="zg-invitepane">
        <div class="zg-filterband">
          <el-button type="primary" size="small" @click="openInviteDlg"><el-icon><Plus /></el-icon>生成邀请码</el-button>
          <span class="zg-tip">队长/管理员生成邀请码 → 工人在施工小程序端输入邀请码 + 姓名 + 手机号自助注册，注册后自动归属该施工队（一人一号）</span>
        </div>
        <el-table :data="plateState.invites" stripe size="small" class="zg-table">
          <el-table-column label="邀请码" width="110">
            <template #default="{ row }"><span class="zg-code" style="font-size: 14px; letter-spacing: 1px">{{ row.code }}</span></template>
          </el-table-column>
          <el-table-column label="所属施工队" width="150">
            <template #default="{ row }">{{ getTeam(row.teamId)?.name || '-' }}</template>
          </el-table-column>
          <el-table-column label="创建人" width="90" prop="createdBy" />
          <el-table-column label="备注" min-width="190" prop="remark" show-overflow-tooltip />
          <el-table-column label="状态" width="86">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === '待使用' ? 'success' : row.status === '已使用' ? 'info' : 'danger'">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="创建时间" width="150" prop="createdAt" />
          <el-table-column label="使用时间" width="150">
            <template #default="{ row }">{{ row.usedAt || '—' }}</template>
          </el-table-column>
          <el-table-column label="注册工人" width="90">
            <template #default="{ row }">{{ row.workerId ? plateState.workers.find((w) => w.id === row.workerId)?.name || '-' : '—' }}</template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ row }">
              <el-button v-if="row.status === '待使用'" link type="danger" size="small" @click="revokeInviteRow(row)">撤销</el-button>
              <span v-else class="zg-muted">—</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 角色权限矩阵 -->
    <div class="zg-panel zg-permpanel">
      <div class="zg-panel__title">
        <span>角色权限矩阵（RBAC：角色 × 权限 × 数据范围）</span>
        <span class="zg-panel__hint">数据按施工队隔离（teamId）；验收 / 分包 / 生成二维码 / 换板仅照明公司角色可用；施工小程序端只显示施工任务</span>
      </div>
      <el-table :data="ROLE_PERMISSIONS" stripe size="small" class="zg-table">
        <el-table-column label="角色" width="170">
          <template #default="{ row }"><b class="zg-strong">{{ row.role }}</b></template>
        </el-table-column>
        <el-table-column label="归属" width="100" prop="owner" />
        <el-table-column label="可以做什么" min-width="300" prop="allow" />
        <el-table-column label="不能做什么" min-width="200" prop="deny" />
      </el-table>
    </div>
    <div class="zg-panel zg-rulecard">
      <div class="zg-rulecard__title"><el-icon><InfoFilled /></el-icon>外部施工人员账号管理规则</div>
      <div class="zg-rulecard__grid">
        <div class="zg-ruleitem"><b>① 一人一号</b><span>实名手机号即登录账号，全局唯一，不允许共用账号；队长可协助管理本队但同样一人一号。</span></div>
        <div class="zg-ruleitem"><b>② 照明公司统一开通 / 停用</b><span>外部人员不能自行注册；进场由管理员开通，离场或违规可立即停用（停用后施工小程序端无法登录/提交）。</span></div>
        <div class="zg-ruleitem"><b>③ 临时有效期</b><span>账号设起止有效期，随项目/任务周期自动失效，过期不可作业，需续期。</span></div>
        <div class="zg-ruleitem"><b>④ 权限最小化 + 数据隔离</b><span>施工小程序端只能看到本队任务与号段、只能上报，不能看其它队伍数据、不能修改已提交记录；分包/验收仅照明公司后台账号可用。</span></div>
        <div class="zg-ruleitem"><b>⑤ 绑定设备 + 操作留痕</b><span>一个账号绑定一台设备；每次上报记录账号/时间/坐标/照片，可追溯；异常可一键停用。</span></div>
        <div class="zg-ruleitem"><b>⑥ 演示说明</b><span>本系统为纯静态演示，账号与登录为前端模拟（localStorage）；生产环境由后端统一认证与权限控制。</span></div>
      </div>
    </div>

    <!-- 施工队 新增/编辑 -->
    <el-dialog v-model="teamDlg.open" :title="teamDlg.editId ? '编辑施工队' : '新增施工队'" width="500px" destroy-on-close>
      <el-form :model="teamDlg.model" label-width="92px" label-position="left">
        <el-form-item label="施工队名称" required><el-input v-model="teamDlg.model.name" placeholder="如：湘江电力施工队" /></el-form-item>
        <el-form-item label="队长"><el-input v-model="teamDlg.model.leader" /></el-form-item>
        <el-form-item label="联系电话"><el-input v-model="teamDlg.model.phone" /></el-form-item>
        <el-form-item label="资质"><el-input v-model="teamDlg.model.qualification" placeholder="如：施工劳务资质" /></el-form-item>
        <el-form-item label="信用分"><el-input-number v-model="teamDlg.model.credit" :min="0" :max="100" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="teamDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitTeam">确定</el-button>
      </template>
    </el-dialog>

    <!-- 工人账号 新增/编辑 -->
    <el-dialog v-model="workerDlg.open" :title="workerDlg.editId ? '编辑工人账号' : '新增工人账号'" width="520px" destroy-on-close>
      <el-form :model="workerDlg.model" label-width="104px" label-position="left">
        <el-form-item label="所属施工队" required>
          <el-select v-model="workerDlg.model.teamId" style="width: 100%">
            <el-option v-for="t in plateState.teams" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="姓名" required><el-input v-model="workerDlg.model.name" /></el-form-item>
        <el-form-item label="登录账号" required>
          <el-input v-model="workerDlg.model.account" placeholder="手机号，一人一号" />
        </el-form-item>
        <el-form-item label="岗位">
          <el-radio-group v-model="workerDlg.model.role">
            <el-radio value="工人">工人</el-radio>
            <el-radio value="队长">队长</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="账号有效期">
          <el-date-picker v-model="workerDlg.model.validFrom" type="date" value-format="YYYY-MM-DD" placeholder="生效日期" style="width: 46%" />
          <span style="margin: 0 6px">至</span>
          <el-date-picker v-model="workerDlg.model.validTo" type="date" value-format="YYYY-MM-DD" placeholder="失效日期" style="width: 46%" />
        </el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">新账号默认「启用」，初始密码 123456（演示）；过期或停用后施工小程序端无法登录/提交。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="workerDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitWorker">确定</el-button>
      </template>
    </el-dialog>

    <!-- 提交入驻申请（外部施工队注册入口 / 照明公司代录） -->
    <el-dialog v-model="applyDlg.open" title="提交施工队入驻申请" width="540px" destroy-on-close>
      <el-form :model="applyDlg.model" label-width="118px" label-position="left">
        <el-form-item label="施工队名称" required>
          <el-input v-model="applyDlg.model.teamName" placeholder="如：天心市政施工队" />
        </el-form-item>
        <el-form-item label="统一社会信用代码">
          <el-input v-model="applyDlg.model.creditCode" placeholder="选填，如 91430100MA4Lxxxxxx" />
        </el-form-item>
        <el-form-item label="队长姓名" required>
          <el-input v-model="applyDlg.model.leader" placeholder="如：周建国" />
        </el-form-item>
        <el-form-item label="队长手机号" required>
          <el-input v-model="applyDlg.model.phone" placeholder="11 位手机号，审核通过后作为队长登录账号" />
        </el-form-item>
        <el-form-item label="施工资质">
          <el-input v-model="applyDlg.model.qualification" placeholder="如：施工劳务资质 / 道路照明专业承包三级" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="applyDlg.model.remark" type="textarea" :rows="2" placeholder="可填写拟承接路段、施工经验等" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="applyDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitApply">提交申请</el-button>
      </template>
    </el-dialog>

    <!-- 生成邀请码 -->
    <el-dialog v-model="inviteDlg.open" title="生成工人邀请码" width="480px" destroy-on-close>
      <el-form :model="inviteDlg.model" label-width="96px" label-position="left">
        <el-form-item label="所属施工队" required>
          <el-select v-model="inviteDlg.model.teamId" style="width: 100%">
            <el-option v-for="t in plateState.teams" :key="t.id" :label="`${t.name}（队长：${t.leader}）`" :value="t.id" :disabled="t.status === '停用'" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="inviteDlg.model.remark" placeholder="如：五一大道东段装板班组" />
        </el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">邀请码仅可被 1 名工人使用；工人在「施工小程序端 → 施工」输入邀请码 + 姓名 + 手机号即可自助注册并自动归属该施工队（一人一号，有效期随项目周期）。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="inviteDlg.open = false">取消</el-button>
        <el-button type="primary" @click="submitInvite">生成邀请码</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { UserFilled, Plus, Search, InfoFilled } from '@element-plus/icons-vue'
import {
  plateState,
  getTeam,
  workersOfTeam,
  isWorkerActive,
  addTeam,
  updateTeam,
  removeTeam,
  addWorker,
  updateWorker,
  setWorkerStatus,
  removeWorker,
  submitApplication,
  reviewApplication,
  createInvite,
  revokeInvite,
  ROLE_PERMISSIONS
} from '@/shared/stores/plateStore.js'

const tab = ref('worker')

// ---------- KPI ----------
const kpis = computed(() => {
  const s = plateState
  const active = s.workers.filter(isWorkerActive).length
  return [
    { label: '施工队', value: s.teams.length, sub: `启用 ${s.teams.filter((t) => (t.status || '启用') === '启用').length} 支`, tone: 'primary' },
    { label: '工人账号', value: s.workers.length, sub: '一人一号（手机号）', tone: 'info' },
    { label: '可作业账号', value: active, sub: '启用且在有效期内', tone: 'success' },
    { label: '停用 / 过期', value: s.workers.length - active, sub: '无法登录施工小程序端', tone: 'danger' },
    { label: '已绑定设备', value: s.workers.filter((w) => w.device).length, sub: '一账号一设备', tone: 'warning' },
    { label: '施工工单', value: s.workOrders.length, sub: '按施工队派单', tone: 'primary' }
  ]
})

function statusText(w) {
  if (w.status === '停用') return '停用'
  if (!isWorkerActive(w)) return '已过期'
  return '启用'
}
function taskCountOfTeam(teamId) {
  return plateState.workOrders.filter((t) => t.teamId === teamId).length
}

// ---------- 施工队 ----------
const teamDlg = reactive({ open: false, editId: '', model: {} })
function openTeamDlg(editId) {
  if (editId) {
    const t = getTeam(editId)
    teamDlg.editId = editId
    teamDlg.model = { name: t.name, leader: t.leader, phone: t.phone, qualification: t.qualification, credit: t.credit }
  } else {
    teamDlg.editId = ''
    teamDlg.model = { name: '', leader: '', phone: '', qualification: '', credit: 85 }
  }
  teamDlg.open = true
}
function submitTeam() {
  if (!teamDlg.model.name.trim()) return ElMessage.warning('请输入施工队名称')
  if (teamDlg.editId) {
    const r = updateTeam(teamDlg.editId, { ...teamDlg.model })
    if (!r.ok) return ElMessage.warning(r.msg)
    ElMessage.success('施工队已更新')
  } else {
    const r = addTeam({ ...teamDlg.model })
    if (!r.ok) return ElMessage.warning(r.msg)
    ElMessage.success(`已新增施工队：${r.team.name}`)
  }
  teamDlg.open = false
}
function toggleTeam(row) {
  const next = row.status === '停用' ? '启用' : '停用'
  updateTeam(row.id, { status: next })
  ElMessage.success(`施工队「${row.name}」已${next}`)
}
function removeTeamRow(row) {
  ElMessageBox.confirm(`确认删除施工队「${row.name}」？`, '删除确认', { type: 'warning' })
    .then(() => {
      const r = removeTeam(row.id)
      if (!r.ok) return ElMessage.warning(r.msg)
      ElMessage.success('已删除')
    })
    .catch(() => {})
}

// ---------- 工人账号 ----------
const filterTeam = ref('')
const filterStatus = ref('')
const keyword = ref('')
const filteredWorkers = computed(() =>
  plateState.workers
    .filter((w) => (!filterTeam.value || w.teamId === filterTeam.value))
    .filter((w) => (!filterStatus.value || (filterStatus.value === '启用' ? isWorkerActive(w) : !isWorkerActive(w))))
    .filter((w) => {
      const kw = keyword.value.trim()
      if (!kw) return true
      return w.name.includes(kw) || (w.account || '').includes(kw)
    })
)

const workerDlg = reactive({ open: false, editId: '', model: {} })
function openWorkerDlg(editId) {
  if (!plateState.teams.length) return ElMessage.warning('请先新增施工队')
  if (editId) {
    const w = plateState.workers.find((x) => x.id === editId)
    workerDlg.editId = editId
    workerDlg.model = { teamId: w.teamId, name: w.name, account: w.account, role: w.role, validFrom: w.validFrom, validTo: w.validTo }
  } else {
    workerDlg.editId = ''
    workerDlg.model = { teamId: plateState.teams[0].id, name: '', account: '', role: '工人', validFrom: '2026-12-28', validTo: '2027-03-31' }
  }
  workerDlg.open = true
}
function submitWorker() {
  const m = workerDlg.model
  if (!m.name || !m.name.trim()) return ElMessage.warning('请输入姓名')
  if (!m.account || !m.account.trim()) return ElMessage.warning('请填写登录账号（手机号）')
  if (workerDlg.editId) {
    const r = updateWorker(workerDlg.editId, { ...m })
    if (!r.ok) return ElMessage.warning(r.msg)
    ElMessage.success('工人账号已更新')
  } else {
    const r = addWorker({ ...m })
    if (!r.ok) return ElMessage.warning(r.msg)
    ElMessage.success(`已新增工人账号：${r.worker.name}（${r.worker.account}）`)
  }
  workerDlg.open = false
}
function toggleWorker(row) {
  const next = row.status === '停用' ? '启用' : '停用'
  setWorkerStatus(row.id, next)
  ElMessage.success(next === '停用' ? `账号 ${row.account} 已停用，施工小程序端立即无法提交` : `账号 ${row.account} 已启用`)
}
function resetPwd(row) {
  ElMessage.success(`账号 ${row.account} 密码已重置为初始密码 123456（演示）`)
}
function removeWorkerRow(row) {
  ElMessageBox.confirm(`确认删除工人账号「${row.name}（${row.account}）」？`, '删除确认', { type: 'warning' })
    .then(() => {
      const r = removeWorker(row.id)
      if (!r.ok) return ElMessage.warning(r.msg)
      ElMessage.success('已删除')
    })
    .catch(() => {})
}

// ---------- 入驻审核 ----------
const applyDlg = reactive({ open: false, model: {} })
function openApplyDlg() {
  applyDlg.model = { teamName: '', creditCode: '', qualification: '', leader: '', phone: '', remark: '' }
  applyDlg.open = true
}
function submitApply() {
  const r = submitApplication({ ...applyDlg.model })
  if (!r.ok) return ElMessage.warning(r.msg)
  ElMessage.success(`入驻申请已提交：${r.application.applyNo}，待照明公司审核`)
  applyDlg.open = false
  tab.value = 'apply'
}
function approveApplication(row) {
  ElMessageBox.confirm(`确认通过「${row.teamName}」的入驻申请？通过后将自动生成施工队档案与队长账号（登录账号 ${row.phone}，初始密码 123456）`, '审核通过', { type: 'success' })
    .then(() => {
      const r = reviewApplication(row.id, true, '审核通过，已生成施工队与队长账号')
      if (!r.ok) return ElMessage.warning(r.msg)
      ElMessage.success(`已通过：施工队「${r.team.name}」+ 队长账号 ${r.worker.account} 已生成`)
    })
    .catch(() => {})
}
function rejectApplication(row) {
  ElMessageBox.prompt(`请填写退回「${row.teamName}」入驻申请的原因`, '退回申请', {
    inputPlaceholder: '如：资质材料不完整 / 信息有误',
    inputValidator: (v) => (v && v.trim() ? true : '请填写退回原因'),
    type: 'warning'
  })
    .then(({ value }) => {
      const r = reviewApplication(row.id, false, value.trim())
      if (!r.ok) return ElMessage.warning(r.msg)
      ElMessage.success('已退回申请')
    })
    .catch(() => {})
}

// ---------- 邀请码 ----------
const inviteDlg = reactive({ open: false, model: {} })
function openInviteDlg() {
  if (!plateState.teams.length) return ElMessage.warning('请先新增施工队')
  inviteDlg.model = { teamId: plateState.teams[0].id, remark: '' }
  inviteDlg.open = true
}
function submitInvite() {
  const team = getTeam(inviteDlg.model.teamId)
  const r = createInvite(inviteDlg.model.teamId, team?.leader || '管理员', inviteDlg.model.remark)
  if (!r.ok) return ElMessage.warning(r.msg)
  ElMessage.success(`已生成邀请码 ${r.invite.code}（${team?.name || ''}），工人在施工小程序端输入即可注册`)
  inviteDlg.open = false
}
function revokeInviteRow(row) {
  ElMessageBox.confirm(`确认撤销邀请码 ${row.code}？撤销后工人将无法用它注册`, '撤销邀请码', { type: 'warning' })
    .then(() => {
      const r = revokeInvite(row.id)
      if (!r.ok) return ElMessage.warning(r.msg)
      ElMessage.success('邀请码已撤销')
    })
    .catch(() => {})
}
</script>

<style scoped lang="scss">
.zg-pteams {
  padding: 24px;
  &__head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
  &__headline { display: flex; align-items: center; gap: 14px; }
  &__sigil { width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; display: flex; align-items: center; justify-content: center; }
  &__copy { display: flex; flex-direction: column; gap: 4px; }
  &__title { font-size: 20px; font-weight: 600; margin: 0; color: #18181b; }
  &__sub { font-size: 13px; color: #71717a; margin: 0; }
  &__cta { display: flex; gap: 10px; }
  &__kpi { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; margin-bottom: 16px; }
}
@media (max-width: 1280px) {
  .zg-pteams__kpi { grid-template-columns: repeat(3, 1fr); }
}
.zg-kpi {
  background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px;
  display: flex; flex-direction: column; gap: 2px;
  &__num { font-size: 22px; font-weight: 700; color: #1e293b; line-height: 1.2; }
  &__lbl { font-size: 12px; color: #64748b; }
  &__sub { font-size: 11px; color: #94a3b8; }
  &.primary { border-top: 3px solid #6366f1; }
  &.info { border-top: 3px solid #0ea5e9; }
  &.success { border-top: 3px solid #10b981; }
  &.warning { border-top: 3px solid #f59e0b; }
  &.danger { border-top: 3px solid #ef4444; }
}
.zg-panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; margin-bottom: 14px; }
.zg-teamstabs {
  :deep(.el-tabs__header) { margin-bottom: 12px; }
  :deep(.el-tabs__content) { display: none; }
  :deep(.el-tabs__item) { font-size: 13px; }
}
.zg-filterband { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 12px 14px; background: #f8fafc; border-radius: 10px; margin-bottom: 12px;
  &__count { margin-left: auto; font-size: 12px; color: #64748b; } }
.zg-table { width: 100%; }
.zg-strong { color: #1e293b; }
.zg-code { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 600; color: #6366f1; }
.zg-ok { color: #059669; font-weight: 700; }
.zg-warn { color: #d97706; font-weight: 700; }
.zg-tip { font-size: 12px; color: #94a3b8; line-height: 1.5; }
.zg-muted { font-size: 12px; color: #94a3b8; }
.zg-panel__title {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 10px;
}
.zg-panel__hint { font-size: 12px; font-weight: 400; color: #94a3b8; }

.zg-rulecard {
  &__title { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 12px; }
  &__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
}
@media (max-width: 1280px) {
  .zg-rulecard__grid { grid-template-columns: repeat(2, 1fr); }
}
.zg-ruleitem {
  background: #f8fafc; border: 1px solid #eef2f7; border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px;
  b { font-size: 12.5px; color: #334155; }
  span { font-size: 12px; color: #64748b; line-height: 1.6; }
}
</style>
