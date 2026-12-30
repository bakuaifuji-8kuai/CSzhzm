<!--
  力唯中天数智照明 · 二维板实施与验收 · 二维板验收
  业务域：plate
  功能：杆位验收（施工队上报的二维码板号 / 道路 / 桩号 / 道路侧 / 定位分级 / 全景照片 / 设备挂接 / 自检）；
       按道路的「二维板线路 vs 线下实际线路」对比报告；驳回 → 整改 → 复验
-->
<template>
  <section class="zg-paccept">
    <header class="zg-paccept__head">
      <div class="zg-paccept__headline">
        <div class="zg-paccept__sigil"><el-icon :size="22"><CircleCheck /></el-icon></div>
        <div class="zg-paccept__copy">
          <h1 class="zg-paccept__title">二维板验收</h1>
          <p class="zg-paccept__sub">杆位验收（二维码板号 / 归属道路 / 桩号 / 道路侧 / 定位分级 / 全景照片 EXIF / 设备挂接 / 自检）· 按道路的「二维板线路 vs 线下实际线路」对比报告 · 驳回 → 整改 → 复验</p>
        </div>
      </div>
      <div class="zg-paccept__cta">
        <el-button @click="goMobile"><el-icon><Iphone /></el-icon>施工小程序端（H5 模拟）</el-button>
      </div>
    </header>

    <!-- KPI -->
    <div class="zg-paccept__kpi">
      <div v-for="k in kpis" :key="k.label" class="zg-kpi" :class="k.tone">
        <span class="zg-kpi__num">{{ k.value }}</span>
        <span class="zg-kpi__lbl">{{ k.label }}</span>
        <span class="zg-kpi__sub">{{ k.sub }}</span>
      </div>
    </div>

    <div class="zg-panel">
      <el-tabs v-model="activeTab" class="zg-accepttabs">
        <el-tab-pane label="杆位验收" name="pole" />
        <el-tab-pane label="道路线路对比" name="compare" />
      </el-tabs>

      <!-- ① 杆位验收 -->
      <div v-show="activeTab === 'pole'" class="zg-acceptpane">
        <div class="zg-filterband">
          <el-select v-model="fRoad" placeholder="全部道路" clearable style="width: 160px">
            <el-option v-for="r in plateState.roads" :key="r.id" :label="r.name" :value="r.id" />
          </el-select>
          <el-select v-model="fTeam" placeholder="全部施工队" clearable style="width: 170px">
            <el-option v-for="t in plateState.teams" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
          <el-select v-model="fStatus" placeholder="全部状态" clearable style="width: 130px">
            <el-option v-for="st in statusOptions" :key="st" :label="st" :value="st" />
          </el-select>
          <el-input v-model="keyword" placeholder="搜索板号 / 工单" clearable style="width: 180px">
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <div class="zg-filterband__acts">
            <el-button size="small" :disabled="!poleSel.length" @click="batchVerify(true)">批量通过（{{ poleSel.length }}）</el-button>
            <el-button size="small" type="danger" plain :disabled="!poleSel.length" @click="openReject(poleSel)">批量驳回</el-button>
          </div>
        </div>
        <el-table :data="poleRows" stripe size="small" class="zg-table" @selection-change="(v) => (poleSel = v)">
          <el-table-column type="selection" width="44" />
          <el-table-column label="杆位业务编号（板号）" width="160">
            <template #default="{ row }">
              <span class="zg-code">{{ row.code }}</span>
              <el-tag v-if="row.grade === 'C'" size="small" type="warning" effect="plain" style="margin-left: 4px">待复测</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="归属道路 / 位置" min-width="190">
            <template #default="{ row }">
              <b class="zg-road">{{ row.roadName }}</b>
              <span class="zg-muted"> · {{ row.roadSide }}</span>
              <div class="zg-sub">{{ row.stakeNo || '无桩号' }}<span v-if="row.desc"> · {{ row.desc }}</span></div>
            </template>
          </el-table-column>
          <el-table-column label="施工队" width="140">
            <template #default="{ row }">{{ getTeam(row.teamId)?.name || '-' }}</template>
          </el-table-column>
          <el-table-column label="定位" width="128">
            <template #default="{ row }">
              <el-tag size="small" :type="row.grade === 'B' ? 'success' : row.grade === 'C' ? 'warning' : 'danger'" effect="light">{{ row.grade }} 级 · {{ row.accuracy }}m</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="设备挂接" width="100" align="center">
            <template #default="{ row }">{{ deviceSummary(row) }}</template>
          </el-table-column>
          <el-table-column label="现场材料" width="116">
            <template #default="{ row }">
              <div class="zg-evcell" @click="openEvidence(row)">
                <el-icon><Picture /></el-icon>
                <span>{{ (row.photos || []).length ? `全景照片 ${row.photos.length} 张` : '无材料' }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="验收状态" width="104">
            <template #default="{ row }">
              <el-tag size="small" :type="verifyTag(row.positionStatus)">{{ row.positionStatus }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openEvidence(row)">查看材料</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="!poleRows.length" class="zg-empty">暂无符合条件的杆位上报记录（施工队上报后在此验收）</div>
      </div>

      <!-- ② 道路线路对比 -->
      <div v-show="activeTab === 'compare'" class="zg-acceptpane">
        <div class="zg-filterband">
          <el-select v-model="compareRoadId" placeholder="选择道路" style="width: 200px">
            <el-option v-for="r in plateState.roads" :key="r.id" :label="r.name" :value="r.id" />
          </el-select>
          <span class="zg-tip">对比基准：道路走向折线（线下实际线路）· 该道路已上报杆位按沿线位置排序 · 阈值 偏差 ≤ {{ report?.config.maxDeviation }}m、间距 {{ report?.config.minSpacing }}~{{ report?.config.maxSpacing }}m</span>
        </div>

        <template v-if="report && report.points.length">
          <div class="zg-cmp" :class="{ 'is-fail': !report.pass }">
            <div class="zg-cmp__head">
              <div class="zg-cmp__title">
                <el-icon><Aim /></el-icon>
                线路对比报告 · {{ report.road.name }}
                <el-tag size="small" :type="report.pass ? 'success' : 'danger'" effect="dark">{{ report.pass ? '对比通过' : '对比不通过' }}</el-tag>
              </div>
              <div class="zg-cmp__legend">
                <span><i class="dot dot--base"></i>线下实际线路（道路基准）</span>
                <span><i class="dot dot--route"></i>二维板线路（现场上报）</span>
                <span><i class="dot dot--bad"></i>超差杆位</span>
              </div>
            </div>
            <div class="zg-cmp__body">
              <svg v-if="svg" :viewBox="`0 0 ${svg.W} ${svg.H}`" class="zg-cmp__svg" preserveAspectRatio="xMidYMid meet">
                <rect x="0" y="0" :width="svg.W" :height="svg.H" rx="10" fill="#f8fafc" />
                <polyline :points="svg.baselinePts" fill="none" stroke="#94a3b8" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round" stroke-linejoin="round" />
                <polyline :points="svg.routePts" fill="none" :stroke="report.pass ? '#6366f1' : '#f59e0b'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                <g v-for="d in svg.dots" :key="d.id">
                  <circle :cx="d.cx" :cy="d.cy" r="5.5" :fill="d.over ? '#ef4444' : '#10b981'" stroke="#fff" stroke-width="1.5" />
                  <text :x="d.cx" :y="d.cy - 9" text-anchor="middle" font-size="10" :fill="d.over ? '#dc2626' : '#64748b'">{{ d.seq }}</text>
                </g>
              </svg>
              <div class="zg-cmp__stats">
                <div class="zg-cmpstat"><span>上报杆位</span><b>{{ report.points.length }} 个</b></div>
                <div class="zg-cmpstat"><span>平均偏差</span><b>{{ report.avg }} m</b></div>
                <div class="zg-cmpstat" :class="{ bad: report.max > report.config.maxDeviation }"><span>最大偏差</span><b>{{ report.max }} m</b></div>
                <div class="zg-cmpstat" :class="{ bad: report.overPoints.length }"><span>超差杆位</span><b>{{ report.overPoints.length }} 个</b></div>
                <div class="zg-cmpstat" :class="{ bad: report.spacingIssues.length }"><span>间距异常</span><b>{{ report.spacingIssues.length }} 处</b></div>
                <div class="zg-cmpstat zg-cmpstat--rule"><span>对比阈值</span><b>偏差 ≤ {{ report.config.maxDeviation }}m · 间距 {{ report.config.minSpacing }}~{{ report.config.maxSpacing }}m</b></div>
              </div>
            </div>
            <div v-if="report.overPoints.length || report.spacingIssues.length" class="zg-cmp__issues">
              <div v-for="p in report.overPoints" :key="p.id" class="zg-issue">
                <el-icon><WarningFilled /></el-icon> {{ p.code }}（{{ p.roadSide }} {{ p.stakeNo || '' }}）偏离道路基准 {{ p.deviation }}m，超过允许值 {{ report.config.maxDeviation }}m
              </div>
              <div v-for="(sp, i) in report.spacingIssues" :key="'sp' + i" class="zg-issue">
                <el-icon><WarningFilled /></el-icon> {{ sp.from }} → {{ sp.to }} {{ sp.hint }}
              </div>
            </div>
          </div>

          <el-table :data="report.points" stripe size="small" class="zg-table">
            <el-table-column label="杆位业务编号" width="150">
              <template #default="{ row }"><span class="zg-code">{{ row.code }}</span></template>
            </el-table-column>
            <el-table-column label="位置属性" min-width="170">
              <template #default="{ row }">{{ row.stakeNo || '—' }} · {{ row.roadSide }}<span v-if="row.desc" class="zg-muted"> · {{ row.desc }}</span></template>
            </el-table-column>
            <el-table-column label="上报坐标" min-width="170">
              <template #default="{ row }">{{ row.lng.toFixed(6) }}, {{ row.lat.toFixed(6) }}</template>
            </el-table-column>
            <el-table-column label="等级/精度" width="110">
              <template #default="{ row }">
                <el-tag size="small" :type="row.grade === 'B' ? 'success' : row.grade === 'C' ? 'warning' : 'danger'" effect="light">{{ row.grade }} 级 · {{ row.accuracy }}m</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="线路偏差" width="100">
              <template #default="{ row }">
                <span :class="row.over ? 'zg-bad' : 'zg-ok'">{{ row.deviation }} m</span>
              </template>
            </el-table-column>
            <el-table-column label="施工队" width="140">
              <template #default="{ row }">{{ getTeam(row.teamId)?.name || '-' }}</template>
            </el-table-column>
            <el-table-column label="验收状态" width="104">
              <template #default="{ row }">
                <el-tag size="small" :type="verifyTag(row.positionStatus)">{{ row.positionStatus }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <div v-else class="zg-empty">该道路暂无上报杆位，请先在施工小程序端完成杆位上报（归属道路由现场上报确定）</div>
      </div>
    </div>

    <!-- 整改单 -->
    <div class="zg-panel zg-rectpanel">
      <div class="zg-panel__title">
        <span>整改单（{{ plateState.rectifications.length }}）</span>
        <span class="zg-panel__hint">驳回后自动生成整改单 → 施工小程序端「整改任务」重报（重新定位/道路/照片）→ 待复验 → 复验通过自动销项</span>
      </div>
      <el-table :data="plateState.rectifications" stripe size="small" class="zg-table">
        <el-table-column label="整改单号" width="90">
          <template #default="{ row }"><span class="zg-code">{{ row.id }}</span></template>
        </el-table-column>
        <el-table-column label="类型" width="80">
          <template #default="{ row }"><el-tag size="small" type="warning" effect="light">{{ row.type }}</el-tag></template>
        </el-table-column>
        <el-table-column label="对象（板号）" width="160">
          <template #default="{ row }"><span class="zg-code">{{ row.targetNo }}</span></template>
        </el-table-column>
        <el-table-column label="道路" width="120">
          <template #default="{ row }">{{ row.roadName || getRoad(row.roadId)?.name || '-' }}</template>
        </el-table-column>
        <el-table-column label="驳回原因" min-width="200" prop="reason" show-overflow-tooltip />
        <el-table-column label="状态" width="96">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '已通过' ? 'success' : row.status === '待复验' ? 'warning' : 'danger'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160" prop="createdAt" />
        <el-table-column label="处理时间" width="160">
          <template #default="{ row }">{{ row.resolvedAt || '—' }}</template>
        </el-table-column>
      </el-table>
      <div v-if="!plateState.rectifications.length" class="zg-empty">暂无整改单</div>
    </div>

    <!-- 验收材料（现场照片 + EXIF 信息 + 杆位上报内容） -->
    <el-dialog v-model="evDlg.open" :title="`验收材料 · 杆位 · ${evDlg.no}`" width="800px" destroy-on-close>
      <div v-if="evDlg.row" class="zg-evidence">
        <div class="zg-evidence__photo">
          <div class="zg-evphoto">
            <el-icon :size="42"><Camera /></el-icon>
            <div class="zg-evphoto__name">{{ evDlg.photos[0]?.name || '未上传现场照片' }}</div>
            <div class="zg-evphoto__wm">
              <div>{{ evDlg.wmTime }}</div>
              <div>{{ evDlg.wmLnglat }}</div>
              <div>{{ evDlg.no }} · {{ evDlg.row.roadName }} {{ evDlg.row.roadSide }}</div>
            </div>
          </div>
          <div class="zg-evidence__thumbs">
            <div v-for="(p, i) in evDlg.photos" :key="i" class="zg-evthumb" :class="{ 'is-on': i === 0 }">{{ p.name }}</div>
          </div>
          <div class="zg-evidence__hint">水印优先取照片 EXIF 真实数据（拍摄时间 / GPS / 精度），无 EXIF 时退回上报时记录。演示种子数据为占位文件名（无真实图片）；施工小程序端真实上传的全景照片会解析 EXIF 并随记录保存。</div>
        </div>
        <div class="zg-evidence__info">
          <div class="zg-exifbox" :class="{ 'is-bad': evDlg.exif && !evDlg.exifPass, 'is-none': !evDlg.exif }">
            <div class="zg-exifbox__title">
              <span><el-icon><Camera /></el-icon> 照片 EXIF 信息</span>
              <el-tag v-if="evDlg.exif" size="small" :type="evDlg.exifPass ? 'success' : 'danger'">{{ evDlg.exifPass ? 'EXIF 校验通过' : 'EXIF 校验异常' }}</el-tag>
              <el-tag v-else size="small" type="info">无 EXIF 数据</el-tag>
            </div>
            <template v-if="evDlg.exif">
              <div class="zg-exifgrid">
                <div><span>拍摄时间</span><b>{{ evDlg.exif.time || '—' }}</b></div>
                <div><span>EXIF GPS</span><b>{{ evDlg.exif.lng != null ? evDlg.exif.lng.toFixed(6) + ', ' + evDlg.exif.lat.toFixed(6) : '—' }}</b></div>
                <div><span>GPS 精度</span><b>{{ evDlg.exif.accuracy != null ? evDlg.exif.accuracy + 'm' : '—' }}</b></div>
                <div><span>拍摄设备</span><b>{{ evDlg.exif.device || '—' }}</b></div>
                <div><span>图片分辨率</span><b>{{ evDlg.exif.width && evDlg.exif.height ? evDlg.exif.width + '×' + evDlg.exif.height : '—' }}</b></div>
                <div><span>海拔</span><b>{{ evDlg.exif.altitude != null ? evDlg.exif.altitude.toFixed(1) + 'm' : '—' }}</b></div>
              </div>
              <div v-for="(c, i) in evDlg.exifChecks" :key="i" class="zg-exifchk" :class="{ bad: !c.ok }">
                <el-icon><component :is="c.ok ? CircleCheck : WarningFilled" /></el-icon>
                <span>{{ c.text }}</span>
              </div>
            </template>
            <div v-else class="zg-exifnone">未读取到 EXIF 数据（截图 / 相册压缩图 / 微信压缩图常见），已退回显示上报时的水印：{{ evDlg.time }} · {{ evDlg.lnglat }}</div>
          </div>
          <div v-for="it in evDlg.items" :key="it.label" class="zg-evirow">
            <span>{{ it.label }}</span><b :class="it.tone || ''">{{ it.value }}</b>
          </div>
          <div class="zg-evcheck">
            <div class="zg-evcheck__title">自检项（施工端提交）</div>
            <div v-for="(c, i) in evDlg.row.selfCheck || []" :key="i" class="zg-exifchk" :class="{ bad: !c.ok }">
              <el-icon><component :is="c.ok ? CircleCheck : WarningFilled" /></el-icon>
              <span>{{ c.name }}</span>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="evDlg.open = false">关闭</el-button>
        <template v-if="evDlg.canVerify">
          <el-button type="danger" @click="rejectFromEvidence">驳回</el-button>
          <el-button type="success" @click="passFromEvidence">通过验收</el-button>
        </template>
      </template>
    </el-dialog>

    <!-- 驳回弹窗 -->
    <el-dialog v-model="rejectDlg.open" title="驳回验收" width="500px" destroy-on-close>
      <el-form :model="rejectDlg.model" label-width="88px" label-position="left">
        <el-form-item label="驳回对象">
          <span class="zg-code">{{ rejectDlg.targets.map((t) => t.code).join('、') }}</span>
        </el-form-item>
        <el-form-item label="驳回原因" required>
          <el-select v-model="rejectDlg.model.reason" style="width: 100%">
            <el-option v-for="r in rejectReasons" :key="r" :label="r" :value="r" />
          </el-select>
        </el-form-item>
        <el-form-item label="补充说明">
          <el-input v-model="rejectDlg.model.remark" type="textarea" :rows="2" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="说明">
          <span class="zg-tip">驳回后将生成整改单，施工队可在施工小程序端「整改任务」中重新定位 / 选择道路 / 重拍照片后重报，重报后进入「待复验」。</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDlg.open = false">取消</el-button>
        <el-button type="danger" @click="submitReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { CircleCheck, Iphone, Aim, WarningFilled, Picture, Camera, Search } from '@element-plus/icons-vue'
import {
  plateState,
  getTeam,
  getRoad,
  roadKindLabel,
  buildRoadCompare,
  verifyPoles,
  haversineM
} from '@/shared/stores/plateStore.js'

const router = useRouter()
function goMobile() {
  router.push({ path: '/public/mobile', query: { role: 'construct' } }).catch(() => {})
}

const activeTab = ref('pole')

// ---------- KPI ----------
const kpis = computed(() => {
  const s = plateState
  const pending = s.poles.filter((p) => ['待验收', '待复测'].includes(p.positionStatus)).length
  const passed = s.poles.filter((p) => p.positionStatus === '验收通过').length
  const rectPending = s.rectifications.filter((r) => r.status === '待整改').length
  const rectRecheck = s.rectifications.filter((r) => r.status === '待复验').length
  const total = s.poles.length
  return [
    { label: '待验收', value: pending, sub: `其中 C 级待复测 ${s.poles.filter((p) => p.positionStatus === '待复测').length} 个`, tone: 'warning' },
    { label: '已验收通过', value: passed, sub: `通过率 ${total ? Math.round((passed / total) * 100) : 100}%`, tone: 'success' },
    { label: '待整改', value: rectPending, sub: '施工端整改重报', tone: 'danger' },
    { label: '待复验', value: rectRecheck, sub: '整改完成待复验', tone: 'info' },
    { label: '整改单总数', value: s.rectifications.length, sub: `已销项 ${s.rectifications.filter((r) => r.status === '已通过').length}`, tone: 'primary' }
  ]
})

function verifyTag(st) {
  if (st === '验收通过') return 'success'
  if (st === '驳回待整改') return 'danger'
  if (st === '待复测') return 'warning'
  if (st === '待验收') return 'warning'
  return 'info'
}
function deviceSummary(row) {
  const d = row.devices || {}
  const arr = Object.values(d).filter(Boolean)
  return arr.length ? `已挂接 ${arr.length}` : '—'
}

// ---------- ① 杆位验收 ----------
const statusOptions = ['待验收', '待复测', '验收通过', '驳回待整改']
const fRoad = ref('')
const fTeam = ref('')
const fStatus = ref('')
const keyword = ref('')
const poleSel = ref([])
const poleRows = computed(() =>
  plateState.poles
    .filter((p) => (!fRoad.value || p.roadId === fRoad.value))
    .filter((p) => (!fTeam.value || p.teamId === fTeam.value))
    .filter((p) => (!fStatus.value || p.positionStatus === fStatus.value))
    .filter((p) => {
      const kw = keyword.value.trim().toUpperCase()
      if (!kw) return true
      return p.code.toUpperCase().includes(kw) || (p.woId || '').toUpperCase().includes(kw)
    })
    .slice()
    .sort((a, b) => (a.submittedAt < b.submittedAt ? 1 : -1))
)

// ---------- ② 道路线路对比 ----------
const compareRoadId = ref(plateState.roads[0]?.id || '')
const report = computed(() => (compareRoadId.value ? buildRoadCompare(compareRoadId.value) : null))
const svg = computed(() => {
  const rep = report.value
  if (!rep || !rep.points.length) return null
  const W = 720
  const H = 240
  const PAD = 30
  const line = rep.road.points
  const pts = rep.points
  const all = [...line.map((p) => ({ lng: p[0], lat: p[1] })), ...pts.map((p) => ({ lng: p.lng, lat: p.lat }))]
  const lngs = all.map((p) => p.lng)
  const lats = all.map((p) => p.lat)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
  const dx = Math.max(1e-5, (maxLng - minLng) * kx)
  const dy = Math.max(1e-5, maxLat - minLat)
  const scale = Math.min((W - PAD * 2) / dx, (H - PAD * 2) / dy)
  const ox = (W - dx * scale) / 2
  const oy = (H - dy * scale) / 2
  const x = (lng) => ox + (lng - minLng) * kx * scale
  const y = (lat) => H - oy - (lat - minLat) * scale
  const baselinePts = line.map((p) => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' ')
  const routePts = pts.map((p) => `${x(p.lng).toFixed(1)},${y(p.lat).toFixed(1)}`).join(' ')
  const dots = pts.map((p) => ({ ...p, cx: x(p.lng), cy: y(p.lat), seq: p.code.slice(-4) }))
  return { W, H, baselinePts, routePts, dots }
})

// ---------- 验收材料（现场照片 + EXIF + 杆位上报内容） ----------
const evDlg = reactive({ open: false, row: null, no: '', photos: [], time: '', lnglat: '', wmTime: '', wmLnglat: '', exif: null, exifChecks: [], exifPass: true, items: [], canVerify: false })

function normPhotos(arr) {
  return (arr || []).filter(Boolean).map((p) => (typeof p === 'string' ? { name: p, exif: null } : p))
}
function parseTimeMs(s) {
  if (!s) return NaN
  return new Date(String(s).replace(' ', 'T')).getTime()
}
function buildExifEvidence(photos, reported) {
  const exif = (photos.find((p) => p && p.exif) || {}).exif || null
  const checks = []
  if (exif) {
    const rt = parseTimeMs(reported.time)
    const et = parseTimeMs(exif.time)
    if (!isNaN(rt) && !isNaN(et)) {
      const diffMin = Math.abs(rt - et) / 60000
      const ok = diffMin <= 10
      checks.push({ ok, text: ok ? `拍摄时间与提交时间相差 ${diffMin < 1 ? '不足 1' : Math.round(diffMin)} 分钟（≤10 分钟）` : `拍摄时间与提交时间相差 ${Math.round(diffMin)} 分钟，超过 10 分钟，疑似翻拍/旧图` })
    }
    if (exif.accuracy != null) {
      const ok = exif.accuracy <= 30
      checks.push({ ok, text: ok ? `EXIF GPS 精度 ${exif.accuracy}m（≤30m）` : `EXIF GPS 精度 ${exif.accuracy}m，超过允许值 30m` })
    }
    if (exif.lng != null && reported.lng != null) {
      const d = haversineM(exif.lng, exif.lat, reported.lng, reported.lat)
      const ok = d <= 30
      checks.push({ ok, text: ok ? `照片 GPS 与上报坐标偏差 ${Math.round(d)}m（≤30m）` : `照片位置与上报坐标不一致（偏差 ${Math.round(d)}m > 30m），疑似翻拍/盗图` })
    }
  }
  const pass = exif ? checks.every((c) => c.ok) : true
  const wmTime = exif && exif.time ? exif.time : reported.time
  const wmLnglat = exif && exif.lng != null ? `经度 ${exif.lng.toFixed(6)} · 纬度 ${exif.lat.toFixed(6)} · 精度 ${exif.accuracy != null ? exif.accuracy + 'm' : '—'}` : reported.lnglat
  return { exif, checks, pass, wmTime, wmLnglat }
}

function openEvidence(row) {
  if (!row) return
  const photos = normPhotos(row.photos)
  const time = row.submittedAt || ''
  const lnglat = `经度 ${row.lng.toFixed(6)} · 纬度 ${row.lat.toFixed(6)} · 精度 ${row.accuracy}m`
  const dev = row.devices || {}
  const devText =
    ['pole', 'lamp', 'ctrl']
      .filter((s) => dev[s])
      .map((s) => {
        const d = plateState.devicePool.find((x) => x.code === dev[s])
        return `${s === 'pole' ? '杆体' : s === 'lamp' ? '灯具' : '控制器'} ${dev[s]}${d ? `（${d.name} · ${d.model} · ${d.maker} · 资产 ${d.assetCode}）` : ''}`
      })
      .join('；') || '—'
  const items = [
    { label: '杆位业务编号', value: row.code },
    { label: '关联工单', value: row.woId || '-' },
    { label: '归属道路', value: `${row.roadName}（现场上报确定）` },
    { label: '安装层级', value: roadKindLabel(row.roadKind || getRoad(row.roadId)?.kind), tone: (row.roadKind || getRoad(row.roadId)?.kind) === 'viaduct' ? 'warn' : '' },
    { label: '位置属性', value: `${row.stakeNo || '无桩号'} · ${row.roadSide}${row.desc ? ' · ' + row.desc : ''}` },
    { label: '施工队', value: getTeam(row.teamId)?.name || '-' },
    { label: '上报人 / 时间', value: `${row.workerName || '-'} · ${row.submittedAt || '-'}` },
    { label: '定位坐标', value: `${row.lng.toFixed(6)}, ${row.lat.toFixed(6)}` },
    { label: '定位精度 / 等级', value: `${row.accuracy}m · ${row.grade} 级${row.grade === 'C' ? '（待复测）' : ''}`, tone: row.grade === 'C' ? 'warn' : '' },
    { label: '线路偏差', value: `${row.offsetM} m` + (row.offsetM > plateState.config.maxDeviation ? '（超过允许值）' : ''), tone: row.offsetM > plateState.config.maxDeviation ? 'bad' : 'ok' },
    { label: '挂接设备', value: devText },
    { label: '设备挂接来源', value: row.deviceWoId ? `${row.deviceWoId} · ${row.deviceWorkerName || '-'} · ${row.deviceAttachedAt || '-'}` : '—（立杆/装板任务不挂设备）' },
    { label: '验收状态', value: row.positionStatus, tone: row.positionStatus === '验收通过' ? 'ok' : row.positionStatus === '驳回待整改' ? 'bad' : '' }
  ]
  const ev = buildExifEvidence(photos, { time, lnglat, lng: row.lng, lat: row.lat })
  Object.assign(evDlg, {
    open: true, row, no: row.code, photos, time, lnglat, items,
    canVerify: ['待验收', '待复测'].includes(row.positionStatus),
    exif: ev.exif, exifChecks: ev.checks, exifPass: ev.pass, wmTime: ev.wmTime, wmLnglat: ev.wmLnglat
  })
}
function passFromEvidence() {
  const { row } = evDlg
  if (!row) return
  const res = verifyPoles([row.id], true)
  if (res.ok) ElMessage.success(`已通过验收（${res.count} 项）`)
  evDlg.open = false
}
function rejectFromEvidence() {
  const { row } = evDlg
  evDlg.open = false
  openReject([row])
}

// ---------- 验收操作 ----------
function batchVerify(pass) {
  if (!poleSel.value.length) return
  const res = verifyPoles(poleSel.value.map((r) => r.id), pass)
  if (res.ok) {
    ElMessage.success(`已通过验收（${res.count} 项）`)
    poleSel.value = []
  }
}

const rejectReasons = ['位置偏差大（偏离道路）', '全景照片不清晰', '道路 / 桩号 / 道路侧填写有误', '设备挂接不符', '其他']
const rejectDlg = reactive({ open: false, targets: [], model: { reason: '', remark: '' } })
function openReject(targets) {
  const list = targets || poleSel.value
  if (!list || !list.length) return ElMessage.warning('请先勾选需要驳回的记录')
  rejectDlg.targets = list
  rejectDlg.model = { reason: '', remark: '' }
  rejectDlg.open = true
}
function submitReject() {
  if (!rejectDlg.model.reason) return ElMessage.warning('请选择驳回原因')
  const reason = rejectDlg.model.remark ? `${rejectDlg.model.reason}：${rejectDlg.model.remark}` : rejectDlg.model.reason
  const res = verifyPoles(rejectDlg.targets.map((r) => r.id), false, reason)
  rejectDlg.open = false
  if (res && res.ok) {
    ElMessage.success(`已驳回 ${res.count} 项，并生成整改单（施工小程序端「整改任务」可见）`)
    poleSel.value = []
  }
}
</script>

<style scoped lang="scss">
.zg-paccept {
  padding: 24px;
  &__head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 18px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
  &__headline { display: flex; align-items: center; gap: 14px; }
  &__sigil { width: 44px; height: 44px; border-radius: 10px; background: linear-gradient(135deg, #10b981, #6366f1); color: #fff; display: flex; align-items: center; justify-content: center; }
  &__copy { display: flex; flex-direction: column; gap: 4px; }
  &__title { font-size: 20px; font-weight: 600; margin: 0; color: #18181b; }
  &__sub { font-size: 13px; color: #71717a; margin: 0; }
  &__cta { display: flex; gap: 10px; }
  &__kpi { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin-bottom: 16px; }
}
@media (max-width: 1280px) {
  .zg-paccept__kpi { grid-template-columns: repeat(3, 1fr); }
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
.zg-panel__title { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 12px; flex-wrap: wrap; }
.zg-panel__hint { font-size: 12px; font-weight: 400; color: #94a3b8; }
.zg-accepttabs {
  :deep(.el-tabs__header) { margin-bottom: 12px; }
  :deep(.el-tabs__content) { display: none; }
  :deep(.el-tabs__item) { font-size: 13px; }
}
.zg-acceptpane { padding-top: 2px; }
.zg-filterband { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 12px 14px; background: #f8fafc; border-radius: 10px; margin-bottom: 12px;
  &__acts { margin-left: auto; display: flex; gap: 8px; } }
.zg-table { width: 100%; }
.zg-code { font-family: ui-monospace, monospace; font-size: 12px; font-weight: 600; color: #6366f1; }
.zg-road { color: #1e293b; }
.zg-sub { font-size: 11px; color: #64748b; margin-top: 2px; }
.zg-ok { color: #059669; font-weight: 600; }
.zg-bad { color: #dc2626; font-weight: 700; }
.zg-muted { color: #94a3b8; }
.zg-empty { text-align: center; color: #94a3b8; font-size: 13px; padding: 26px 0; }
.zg-tip { font-size: 12px; color: #94a3b8; line-height: 1.5; }

.zg-cmp {
  border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; margin-bottom: 14px; background: #fff;
  &.is-fail { border-color: #fca5a5; background: #fffbfb; }
  &__head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
  &__title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #1e293b; }
  &__legend { display: flex; gap: 14px; font-size: 12px; color: #64748b; align-items: center;
    .dot { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 4px; vertical-align: -1px; }
    .dot--base { background: #94a3b8; }
    .dot--route { background: #6366f1; }
    .dot--bad { background: #ef4444; } }
  &__body { display: grid; grid-template-columns: 1fr 260px; gap: 14px; align-items: stretch; }
  &__svg { width: 100%; height: 240px; display: block; }
  &__stats { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; align-content: start; }
  &__issues { margin-top: 10px; display: flex; flex-direction: column; gap: 6px; }
}
@media (max-width: 1180px) {
  .zg-cmp__body { grid-template-columns: 1fr; }
}
.zg-cmpstat {
  background: #f8fafc; border-radius: 8px; padding: 8px 10px; display: flex; flex-direction: column; gap: 2px;
  span { font-size: 11px; color: #64748b; } b { font-size: 14px; color: #1e293b; }
  &.bad b { color: #dc2626; }
  &--rule { grid-column: span 2; }
}
.zg-issue { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #b91c1c; background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 5px 8px; }

/* 验收材料 */
.zg-evcell {
  display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: #4f46e5; cursor: pointer;
  padding: 3px 8px; border-radius: 6px; background: #eef2ff; border: 1px solid #c7d2fe; white-space: nowrap;
  transition: all 0.18s ease;
  &:hover { background: #e0e7ff; }
}
.zg-evidence {
  display: grid; grid-template-columns: 280px 1fr; gap: 16px; align-items: start;
  &__photo { display: flex; flex-direction: column; gap: 8px; }
  &__thumbs { display: flex; flex-wrap: wrap; gap: 6px; }
  &__hint { font-size: 11px; color: #94a3b8; line-height: 1.5; }
  &__info { display: flex; flex-direction: column; gap: 2px; }
}
.zg-evphoto {
  position: relative; height: 190px; border-radius: 10px; border: 1px solid #e2e8f0; overflow: hidden;
  background: linear-gradient(135deg, #e0f2fe 0%, #e0e7ff 55%, #ede9fe 100%);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; color: #6366f1;
  &__name { font-size: 12px; font-weight: 600; color: #334155; padding: 0 10px; text-align: center; word-break: break-all; }
  &__wm {
    position: absolute; left: 0; right: 0; bottom: 0; padding: 6px 8px;
    background: rgba(15, 23, 42, 0.55); color: #f8fafc; font-size: 10.5px; line-height: 1.5;
    display: flex; flex-direction: column; gap: 1px; font-family: ui-monospace, monospace;
  }
}
.zg-evthumb {
  font-size: 11px; color: #64748b; background: #f1f5f9; border: 1px solid #e2e8f0; border-radius: 6px; padding: 2px 8px;
  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  &.is-on { color: #4338ca; border-color: #a5b4fc; background: #eef2ff; }
}
.zg-evirow {
  display: flex; gap: 10px; padding: 7px 0; border-bottom: 1px dashed #eef2f7; font-size: 13px; align-items: center;
  &:last-child { border-bottom: none; }
  span { color: #64748b; width: 110px; flex-shrink: 0; }
  b { color: #1e293b; font-weight: 600; }
  b.ok { color: #059669; }
  b.bad { color: #dc2626; }
  b.warn { color: #d97706; }
}
.zg-evcheck { margin-top: 6px; padding-top: 8px; border-top: 1px dashed #eef2f7;
  &__title { font-size: 12px; font-weight: 600; color: #64748b; margin-bottom: 2px; } }
/* EXIF 信息盒 */
.zg-exifbox {
  border: 1px solid #c7d2fe; background: #f5f7ff; border-radius: 10px; padding: 10px 12px; margin-bottom: 8px;
  &.is-bad { border-color: #fca5a5; background: #fff5f5; }
  &.is-none { border-color: #e2e8f0; background: #f8fafc; }
  &__title {
    display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 8px;
    font-size: 13px; font-weight: 600; color: #1e293b;
    span { display: inline-flex; align-items: center; gap: 5px; }
  }
}
.zg-exifgrid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 6px 12px;
  div { display: flex; flex-direction: column; gap: 1px; }
  span { font-size: 11px; color: #64748b; }
  b { font-size: 12.5px; color: #1e293b; font-weight: 600; word-break: break-all; }
}
.zg-exifchk {
  display: flex; align-items: center; gap: 5px; margin-top: 6px; font-size: 12px; font-weight: 600; color: #059669;
  &.bad { color: #dc2626; }
}
.zg-exifnone { font-size: 12px; color: #64748b; line-height: 1.6; }
</style>
