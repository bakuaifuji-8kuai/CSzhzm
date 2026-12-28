<!--
  力唯中天数智照明 · 二维板实施与验收 · 二维板验收
  业务域：plate
  功能：三类任务验收（立杆 / 装板 / 坐标采集）；坐标采集验收核心 = 二维板线路 vs 线下实际线路 对比报告；驳回 → 整改 → 复验
-->
<template>
  <section class="zg-paccept">
    <header class="zg-paccept__head">
      <div class="zg-paccept__headline">
        <div class="zg-paccept__sigil"><el-icon :size="22"><CircleCheck /></el-icon></div>
        <div class="zg-paccept__copy">
          <h1 class="zg-paccept__title">二维板验收</h1>
          <p class="zg-paccept__sub">立杆验收 / 装板验收 / 坐标采集验收（二维板线路 vs 线下实际线路对比）· 驳回 → 整改 → 复验</p>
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

    <!-- 三类验收页签 -->
    <div class="zg-panel">
      <el-tabs v-model="activeTab" class="zg-accepttabs">
        <el-tab-pane label="立杆验收" name="install" />
        <el-tab-pane label="装板验收" name="weld" />
        <el-tab-pane label="坐标采集验收" name="collect" />
      </el-tabs>

      <!-- ① 立杆验收 -->
      <div v-show="activeTab === 'install'" class="zg-acceptpane">
        <div class="zg-filterband">
          <el-select v-model="installSection" placeholder="全部路段" clearable style="width: 180px">
            <el-option v-for="s in plateState.sections" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
          <el-select v-model="installStatus" placeholder="全部状态" clearable style="width: 130px">
            <el-option v-for="st in ['待验收', '通过', '驳回']" :key="st" :label="st" :value="st" />
          </el-select>
          <div class="zg-filterband__acts">
            <el-button size="small" :disabled="!installSel.length" @click="doVerify('install', true)">批量通过（{{ installSel.length }}）</el-button>
            <el-button size="small" type="danger" plain :disabled="!installSel.length" @click="openReject('install')">批量驳回</el-button>
          </div>
        </div>
        <el-table :data="installRows" stripe size="small" class="zg-table" @selection-change="(v) => (installSel = v)">
          <el-table-column type="selection" width="44" />
          <el-table-column label="灯杆（系统杆号）" width="160">
            <template #default="{ row }"><span class="zg-code">{{ row.poleNo }}</span></template>
          </el-table-column>
          <el-table-column label="路段" width="150">
            <template #default="{ row }">{{ getSection(row.sectionId)?.name || '-' }}</template>
          </el-table-column>
          <el-table-column label="施工队" width="150">
            <template #default="{ row }">{{ getTeam(getTask(row.taskId)?.teamId)?.name || '-' }}</template>
          </el-table-column>
          <el-table-column label="安装坐标" min-width="180">
            <template #default="{ row }">{{ row.lng.toFixed(6) }}, {{ row.lat.toFixed(6) }}</template>
          </el-table-column>
          <el-table-column label="精度" width="80">
            <template #default="{ row }">{{ row.accuracy }}m</template>
          </el-table-column>
          <el-table-column label="安装人" width="90" prop="createdBy" />
          <el-table-column label="现场材料" width="126">
            <template #default="{ row }">
              <div class="zg-evcell" @click="openEvidence('install', row)">
                <el-icon><Picture /></el-icon>
                <span>{{ (row.photos || []).length ? `现场照片 ${row.photos.length} 张` : '无材料' }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="验收状态" width="96">
            <template #default="{ row }">
              <el-tag size="small" :type="verifyTag(row.installVerify)">{{ row.installVerify }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="110">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openEvidence('install', row)">查看材料</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="!installRows.length" class="zg-empty">暂无立杆验收数据（仅「新规划路」路段有立杆任务）</div>
      </div>

      <!-- ② 装板验收 -->
      <div v-show="activeTab === 'weld'" class="zg-acceptpane">
        <div class="zg-filterband">
          <el-select v-model="weldSection" placeholder="全部路段" clearable style="width: 180px">
            <el-option v-for="s in plateState.sections" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
          <el-select v-model="weldStatus" placeholder="全部状态" clearable style="width: 130px">
            <el-option v-for="st in ['待验收', '通过', '驳回']" :key="st" :label="st" :value="st" />
          </el-select>
          <div class="zg-filterband__acts">
            <el-button size="small" :disabled="!weldSel.length" @click="doVerify('weld', true)">批量通过（{{ weldSel.length }}）</el-button>
            <el-button size="small" type="danger" plain :disabled="!weldSel.length" @click="openReject('weld')">批量驳回</el-button>
          </div>
        </div>
        <el-table :data="weldRows" stripe size="small" class="zg-table" @selection-change="(v) => (weldSel = v)">
          <el-table-column type="selection" width="44" />
          <el-table-column label="二维板编号" width="170">
            <template #default="{ row }">
              <span class="zg-code">{{ row.plateNo }}</span>
              <el-tag v-if="row.version > 1" size="small" type="warning" effect="plain" style="margin-left: 4px">v{{ row.version }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="路段" width="150">
            <template #default="{ row }">{{ getSection(row.sectionId)?.name || '-' }}</template>
          </el-table-column>
          <el-table-column label="绑定灯杆" width="150">
            <template #default="{ row }"><span class="zg-pole">{{ row.poleNo }}</span></template>
          </el-table-column>
          <el-table-column label="装板人" width="90" prop="installedBy" />
          <el-table-column label="装板时间" width="160" prop="installedAt" />
          <el-table-column label="现场材料" width="126">
            <template #default="{ row }">
              <div class="zg-evcell" @click="openEvidence('weld', row)">
                <el-icon><Picture /></el-icon>
                <span>{{ weldPhotos(row).length ? `现场照片 ${weldPhotos(row).length} 张` : '无材料' }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="装板验收" width="96">
            <template #default="{ row }">
              <el-tag size="small" :type="verifyTag(row.weldVerify)">{{ row.weldVerify }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="110">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="openEvidence('weld', row)">查看材料</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div v-if="!weldRows.length" class="zg-empty">暂无装板验收数据</div>
      </div>

      <!-- ③ 坐标采集验收：二维板线路 vs 线下实际线路 对比 -->
      <div v-show="activeTab === 'collect'" class="zg-acceptpane">
        <div class="zg-filterband">
          <el-select v-model="collectSectionId" placeholder="选择路段" style="width: 180px">
            <el-option v-for="s in plateState.sections" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
          <el-select v-model="collectTaskId" placeholder="选择坐标采集任务" style="width: 220px">
            <el-option v-for="t in collectTasks" :key="t.id" :label="`${t.taskNo} · ${getTeam(t.teamId)?.name || ''}（${t.doneQty}/${t.planQty}）`" :value="t.id" />
          </el-select>
          <div class="zg-filterband__acts">
            <el-button size="small" :disabled="!collectSel.length" @click="doVerify('collect', true)">批量通过（{{ collectSel.length }}）</el-button>
            <el-button size="small" type="danger" plain :disabled="!collectSel.length" @click="openReject('collect')">批量驳回</el-button>
          </div>
        </div>

        <template v-if="report && report.points.length">
          <!-- 对比报告卡 -->
          <div class="zg-cmp" :class="{ 'is-fail': !report.pass }">
            <div class="zg-cmp__head">
              <div class="zg-cmp__title">
                <el-icon><Aim /></el-icon>
                线路对比报告 · {{ report.section.name }}
                <el-tag size="small" :type="report.pass ? 'success' : 'danger'" effect="dark">{{ report.pass ? '对比通过' : '对比不通过' }}</el-tag>
              </div>
              <div class="zg-cmp__legend">
                <span><i class="dot dot--base"></i>线下实际线路（基准）</span>
                <span><i class="dot dot--route"></i>二维板线路（系统采集）</span>
                <span><i class="dot dot--bad"></i>超差点</span>
              </div>
            </div>

            <div class="zg-cmp__body">
              <svg v-if="svg" :viewBox="`0 0 ${svg.W} ${svg.H}`" class="zg-cmp__svg" preserveAspectRatio="xMidYMid meet">
                <rect x="0" y="0" :width="svg.W" :height="svg.H" rx="10" fill="#f8fafc" />
                <!-- 线下实际线路（基准） -->
                <polyline :points="svg.baselinePts" fill="none" stroke="#94a3b8" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round" stroke-linejoin="round" />
                <!-- 二维板线路（系统采集） -->
                <polyline :points="svg.routePts" fill="none" :stroke="report.pass ? '#6366f1' : '#f59e0b'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                <!-- 采集点 -->
                <g v-for="d in svg.dots" :key="d.id">
                  <circle :cx="d.cx" :cy="d.cy" r="5.5" :fill="d.over ? '#ef4444' : '#10b981'" stroke="#fff" stroke-width="1.5" />
                  <text :x="d.cx" :y="d.cy - 9" text-anchor="middle" font-size="10" :fill="d.over ? '#dc2626' : '#64748b'">{{ d.seq }}</text>
                </g>
              </svg>

              <div class="zg-cmp__stats">
                <div class="zg-cmpstat"><span>采集点数</span><b>{{ report.coverage.done }} / {{ report.coverage.plan }}</b></div>
                <div class="zg-cmpstat"><span>覆盖率</span><b>{{ report.coverage.rate }}%</b></div>
                <div class="zg-cmpstat"><span>平均偏差</span><b>{{ report.avg }} m</b></div>
                <div class="zg-cmpstat" :class="{ bad: report.max > report.config.maxDeviation }"><span>最大偏差</span><b>{{ report.max }} m</b></div>
                <div class="zg-cmpstat" :class="{ bad: report.overPoints.length }"><span>超差点</span><b>{{ report.overPoints.length }} 个</b></div>
                <div class="zg-cmpstat" :class="{ bad: report.spacingIssues.length }"><span>间距异常</span><b>{{ report.spacingIssues.length }} 处</b></div>
                <div class="zg-cmpstat zg-cmpstat--rule"><span>对比阈值</span><b>偏差 ≤ {{ report.config.maxDeviation }}m · 间距 {{ report.config.minSpacing }}~{{ report.config.maxSpacing }}m</b></div>
              </div>
            </div>

            <div v-if="report.overPoints.length || report.spacingIssues.length" class="zg-cmp__issues">
              <div v-for="p in report.overPoints" :key="p.id" class="zg-issue">
                <el-icon><WarningFilled /></el-icon> {{ p.plateNo }}（{{ p.poleNo }}）偏离线路 {{ p.deviation }}m，超过允许值 {{ report.config.maxDeviation }}m
              </div>
              <div v-for="(sp, i) in report.spacingIssues" :key="'sp' + i" class="zg-issue">
                <el-icon><WarningFilled /></el-icon> {{ sp.from }} → {{ sp.to }} 间距 {{ sp.spacing }}m，超出合理范围 {{ report.config.minSpacing }}~{{ report.config.maxSpacing }}m
              </div>
            </div>
          </div>

          <!-- 采集记录表 -->
          <el-table :data="report.points" stripe size="small" class="zg-table" @selection-change="(v) => (collectSel = v)">
            <el-table-column type="selection" width="44" />
            <el-table-column label="二维板编号" width="160">
              <template #default="{ row }"><span class="zg-code">{{ row.plateNo }}</span></template>
            </el-table-column>
            <el-table-column label="灯杆" width="150">
              <template #default="{ row }"><span class="zg-pole">{{ row.poleNo }}</span></template>
            </el-table-column>
            <el-table-column label="采集坐标" min-width="170">
              <template #default="{ row }">{{ row.lng.toFixed(6) }}, {{ row.lat.toFixed(6) }}</template>
            </el-table-column>
            <el-table-column label="精度" width="70">
              <template #default="{ row }">{{ row.accuracy }}m</template>
            </el-table-column>
            <el-table-column label="线路偏差" width="110">
              <template #default="{ row }">
                <span :class="row.over ? 'zg-bad' : 'zg-ok'">{{ row.deviation }} m</span>
              </template>
            </el-table-column>
            <el-table-column label="采集人" width="90" prop="workerName" />
            <el-table-column label="现场材料" width="126">
              <template #default="{ row }">
                <div class="zg-evcell" @click="openEvidence('collect', row)">
                  <el-icon><Picture /></el-icon>
                  <span>{{ (row.photos || []).length ? `现场照片 ${row.photos.length} 张` : '无材料' }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="验收状态" width="96">
              <template #default="{ row }">
                <el-tag size="small" :type="verifyTag(row.status)">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="110">
              <template #default="{ row }">
                <el-button link type="primary" size="small" @click="openEvidence('collect', row)">查看材料</el-button>
              </template>
            </el-table-column>
          </el-table>
        </template>
        <div v-else class="zg-empty">该路段暂无坐标采集记录，请先在施工小程序端完成「坐标采集任务」</div>
      </div>
    </div>

    <!-- 整改单 -->
    <div class="zg-panel zg-rectpanel">
      <div class="zg-panel__title">
        <span>整改单（{{ plateState.rectifications.length }}）</span>
        <span class="zg-panel__hint">驳回后自动生成整改单 → 施工小程序端「整改任务」重报 → 待复验 → 复验通过自动销项</span>
      </div>
      <el-table :data="plateState.rectifications" stripe size="small" class="zg-table">
        <el-table-column label="整改单号" width="90">
          <template #default="{ row }"><span class="zg-code">{{ row.id }}</span></template>
        </el-table-column>
        <el-table-column label="类型" width="90">
          <template #default="{ row }">
            <el-tag size="small" :type="row.type === '立杆' ? 'warning' : row.type === '装板' ? 'primary' : 'success'" effect="light">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="对象" width="170">
          <template #default="{ row }"><span class="zg-code">{{ row.targetNo }}</span></template>
        </el-table-column>
        <el-table-column label="路段" width="140">
          <template #default="{ row }">{{ getSection(row.sectionId)?.name || '-' }}</template>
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

    <!-- 验收材料（现场照片 + EXIF 信息 + 证据信息） -->
    <el-dialog v-model="evDlg.open" :title="`验收材料 · ${evDlg.typeLabel} · ${evDlg.no}`" width="780px" destroy-on-close>
      <div v-if="evDlg.row" class="zg-evidence">
        <div class="zg-evidence__photo">
          <div class="zg-evphoto">
            <el-icon :size="42"><Camera /></el-icon>
            <div class="zg-evphoto__name">{{ evDlg.photos[0]?.name || '未上传现场照片' }}</div>
            <div class="zg-evphoto__wm">
              <div>{{ evDlg.wmTime }}</div>
              <div>{{ evDlg.wmLnglat }}</div>
              <div>{{ evDlg.no }}</div>
            </div>
          </div>
          <div class="zg-evidence__thumbs">
            <div v-for="(p, i) in evDlg.photos" :key="i" class="zg-evthumb" :class="{ 'is-on': i === 0 }">{{ p.name }}</div>
          </div>
          <div class="zg-evidence__hint">水印优先取照片 EXIF 真实数据（拍摄时间 / GPS / 精度），无 EXIF 时退回上报时记录。演示种子数据为占位文件名（无真实图片）；施工小程序端真实上传的照片会解析 EXIF 并随记录保存；生产环境小程序压缩可能剥离 EXIF，建议原图上传或在端内解析后随记录提交。</div>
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
    <el-dialog v-model="rejectDlg.open" title="驳回验收" width="480px" destroy-on-close>
      <el-form :model="rejectDlg.model" label-width="88px" label-position="left">
        <el-form-item label="驳回对象">
          <span class="zg-code">{{ rejectDlg.targets.map((t) => t.plateNo || t.poleNo || t.id).join('、') }}</span>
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
          <span class="zg-tip">驳回后将生成整改单，施工队可在施工小程序端「整改任务」中查看原因并重新上报，重报后进入「待复验」。</span>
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
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { CircleCheck, Iphone, Aim, WarningFilled, Picture, Camera } from '@element-plus/icons-vue'
import {
  plateState,
  getSection,
  getTeam,
  getTask,
  getPole,
  buildRouteCompare,
  verifyInstall,
  verifyWeld,
  verifyCollect,
  haversineM
} from '@/shared/stores/plateStore.js'

const router = useRouter()
function goMobile() {
  router.push({ path: '/public/mobile', query: { role: 'construct' } }).catch(() => {})
}

const activeTab = ref('collect')

// ---------- KPI ----------
const kpis = computed(() => {
  const s = plateState
  const installPend = s.poles.filter((p) => p.installVerify === '待验收').length
  const weldPend = s.plates.filter((p) => p.poleId && p.status !== '已作废' && p.weldVerify === '待验收').length
  const collectPend = s.coordRecords.filter((r) => r.status === '待验收').length
  const passed = s.poles.filter((p) => p.installVerify === '通过').length + s.plates.filter((p) => p.weldVerify === '通过').length + s.coordRecords.filter((r) => r.status === '通过').length
  const total = passed + installPend + weldPend + collectPend
  const rectPending = s.rectifications.filter((r) => r.status === '待整改').length
  const rectRecheck = s.rectifications.filter((r) => r.status === '待复验').length
  return [
    { label: '待验收', value: installPend + weldPend + collectPend, sub: `立杆 ${installPend} · 装板 ${weldPend} · 采集 ${collectPend}`, tone: 'warning' },
    { label: '已验收通过', value: passed, sub: `通过率 ${total ? Math.round((passed / total) * 100) : 100}%`, tone: 'success' },
    { label: '待整改', value: rectPending, sub: '施工小程序端整改重报', tone: 'danger' },
    { label: '待复验', value: rectRecheck, sub: '整改完成待复验', tone: 'info' },
    { label: '整改单总数', value: s.rectifications.length, sub: `已销项 ${s.rectifications.filter((r) => r.status === '已通过').length}`, tone: 'primary' }
  ]
})

function verifyTag(v) {
  if (v === '通过') return 'success'
  if (v === '驳回') return 'danger'
  if (v === '待验收') return 'warning'
  return 'info'
}

// ---------- ① 立杆验收 ----------
const installSection = ref('')
const installStatus = ref('')
const installSel = ref([])
const installRows = computed(() =>
  plateState.poles
    .filter((p) => p.installVerify !== '不适用')
    .filter((p) => (!installSection.value || p.sectionId === installSection.value))
    .filter((p) => (!installStatus.value || p.installVerify === installStatus.value))
)

// ---------- ② 装板验收 ----------
const weldSection = ref('')
const weldStatus = ref('')
const weldSel = ref([])
const weldRows = computed(() =>
  plateState.plates
    .filter((p) => p.poleId && p.status !== '已作废' && p.weldVerify)
    .filter((p) => (!weldSection.value || p.sectionId === weldSection.value))
    .filter((p) => (!weldStatus.value || p.weldVerify === weldStatus.value))
)

// ---------- ③ 坐标采集验收 ----------
const collectSectionId = ref(plateState.sections.find((s) => s.id === 'S2')?.id || plateState.sections[0]?.id || '')
const collectTaskId = ref('')
const collectSel = ref([])
const collectTasks = computed(() => plateState.tasks.filter((t) => t.type === '坐标采集' && t.sectionId === collectSectionId.value))
watch(
  collectSectionId,
  () => {
    collectTaskId.value = collectTasks.value[0]?.id || ''
  },
  { immediate: true }
)
const report = computed(() => (collectSectionId.value ? buildRouteCompare(collectSectionId.value, collectTaskId.value || undefined) : null))

const svg = computed(() => {
  const rep = report.value
  if (!rep || !rep.points.length) return null
  const W = 720
  const H = 240
  const PAD = 28
  const line = rep.section.baseline
  const pts = rep.points
  const all = [...line.map((p) => ({ lng: p[0], lat: p[1] })), ...pts.map((p) => ({ lng: p.lng, lat: p.lat }))]
  const lngs = all.map((p) => p.lng)
  const lats = all.map((p) => p.lat)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const midLat = (minLat + maxLat) / 2
  const kx = Math.cos((midLat * Math.PI) / 180)
  const dx = Math.max(1e-6, (maxLng - minLng) * kx)
  const dy = Math.max(1e-6, maxLat - minLat)
  const scale = Math.min((W - PAD * 2) / dx, (H - PAD * 2) / dy)
  const ox = (W - dx * scale) / 2
  const oy = (H - dy * scale) / 2
  const x = (lng) => ox + (lng - minLng) * kx * scale
  const y = (lat) => H - oy - (lat - minLat) * scale
  const baselinePts = line.map((p) => `${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' ')
  const routePts = pts.map((p) => `${x(p.lng).toFixed(1)},${y(p.lat).toFixed(1)}`).join(' ')
  const dots = pts.map((p) => ({ ...p, cx: x(p.lng), cy: y(p.lat) }))
  return { W, H, baselinePts, routePts, dots }
})

// ---------- 验收材料（现场照片 + EXIF 信息 + 证据信息，先看材料再验收） ----------
const evDlg = reactive({ open: false, type: '', row: null, typeLabel: '', no: '', photos: [], time: '', lnglat: '', wmTime: '', wmLnglat: '', exif: null, exifChecks: [], exifPass: true, items: [], canVerify: false })

function weldPhotos(row) {
  if (row.photos && row.photos.length) return row.photos
  const pole = getPole(row.poleId)
  return (pole && pole.photos) || []
}

/** 兼容种子占位文件名（字符串）与新上传对象 { name, exif } */
function normPhotos(arr) {
  return (arr || []).filter(Boolean).map((p) => (typeof p === 'string' ? { name: p, exif: null } : p))
}
function parseTimeMs(s) {
  if (!s) return NaN
  return new Date(String(s).replace(' ', 'T')).getTime()
}
/** 读取照片 EXIF 并做防作弊校验：拍摄时间与提交时间差 ≤ 10 分钟；EXIF GPS 与上报坐标偏差 ≤ 30m */
function buildExifEvidence(photos, reported) {
  const exif = (photos.find((p) => p && p.exif) || {}).exif || null
  const checks = []
  if (exif) {
    const rt = parseTimeMs(reported.time)
    const et = parseTimeMs(exif.time)
    if (!isNaN(rt) && !isNaN(et)) {
      const diffMin = Math.abs(rt - et) / 60000
      const ok = diffMin <= 10
      checks.push({
        ok,
        text: ok
          ? `拍摄时间与提交时间相差 ${diffMin < 1 ? '不足 1' : Math.round(diffMin)} 分钟（≤10 分钟）`
          : `拍摄时间与提交时间相差 ${Math.round(diffMin)} 分钟，超过 10 分钟，疑似翻拍/旧图`
      })
    }
    if (exif.accuracy != null) {
      const limit = plateState.config.accuracyLimit || 30
      const ok = exif.accuracy <= limit
      checks.push({ ok, text: ok ? `EXIF GPS 精度 ${exif.accuracy}m（≤${limit}m）` : `EXIF GPS 精度 ${exif.accuracy}m，超过允许值 ${limit}m` })
    }
    if (exif.lng != null && reported.lng != null) {
      const d = haversineM(exif.lng, exif.lat, reported.lng, reported.lat)
      const ok = d <= 30
      checks.push({
        ok,
        text: ok ? `照片 GPS 与上报坐标偏差 ${Math.round(d)}m（≤30m）` : `照片位置与上报坐标不一致（偏差 ${Math.round(d)}m > 30m），疑似翻拍/盗图`
      })
    }
  }
  const pass = exif ? checks.every((c) => c.ok) : true
  const wmTime = exif && exif.time ? exif.time : reported.time
  const wmLnglat =
    exif && exif.lng != null
      ? `经度 ${exif.lng.toFixed(6)} · 纬度 ${exif.lat.toFixed(6)} · 精度 ${exif.accuracy != null ? exif.accuracy + 'm' : '—'}`
      : reported.lnglat
  return { exif, checks, pass, wmTime, wmLnglat }
}

function openEvidence(type, row) {
  if (!row) return
  let photos = []
  let time = ''
  let lnglat = ''
  let items = []
  let no = ''
  let typeLabel = ''
  let canVerify = false
  if (type === 'install') {
    typeLabel = '立杆'
    no = row.poleNo
    photos = row.photos || []
    time = row.createdAt
    lnglat = `经度 ${row.lng.toFixed(6)} · 纬度 ${row.lat.toFixed(6)} · 精度 ${row.accuracy}m`
    items = [
      { label: '灯杆（系统杆号）', value: row.poleNo },
      { label: '所属路段', value: getSection(row.sectionId)?.name || '-' },
      { label: '施工队', value: getTeam(getTask(row.taskId)?.teamId)?.name || '-' },
      { label: '安装人', value: row.createdBy || '-' },
      { label: '安装时间', value: row.createdAt || '-' },
      { label: '安装坐标', value: `${row.lng.toFixed(6)}, ${row.lat.toFixed(6)}` },
      { label: '定位精度', value: `${row.accuracy}m` },
      { label: '关联任务', value: getTask(row.taskId)?.taskNo || '-' },
      { label: '验收状态', value: row.installVerify, tone: row.installVerify === '通过' ? 'ok' : row.installVerify === '驳回' ? 'bad' : '' }
    ]
    canVerify = row.installVerify === '待验收'
  } else if (type === 'weld') {
    typeLabel = '装板'
    no = row.plateNo
    photos = weldPhotos(row)
    time = row.installedAt
    lnglat = row.lng ? `经度 ${row.lng.toFixed(6)} · 纬度 ${row.lat.toFixed(6)} · 精度 ${row.accuracy}m` : '—'
    items = [
      { label: '二维板编号', value: row.plateNo },
      { label: '所属路段', value: getSection(row.sectionId)?.name || '-' },
      { label: '绑定灯杆', value: row.poleNo || '-' },
      { label: '装板人', value: row.installedBy || '-' },
      { label: '装板时间', value: row.installedAt || '-' },
      { label: '版本', value: `v${row.version || 1}` + (row.replacedBy ? `（已替换为 ${row.replacedBy}）` : '') },
      { label: '装板坐标', value: row.lng ? `${row.lng.toFixed(6)}, ${row.lat.toFixed(6)}` : '-' },
      { label: '装板验收状态', value: row.weldVerify, tone: row.weldVerify === '通过' ? 'ok' : row.weldVerify === '驳回' ? 'bad' : '' }
    ]
    canVerify = row.weldVerify === '待验收'
  } else {
    typeLabel = '坐标采集'
    no = row.plateNo
    photos = row.photos || []
    time = row.submittedAt
    lnglat = `经度 ${row.lng.toFixed(6)} · 纬度 ${row.lat.toFixed(6)} · 精度 ${row.accuracy}m`
    items = [
      { label: '二维板编号', value: row.plateNo },
      { label: '灯杆', value: row.poleNo || '-' },
      { label: '所属路段', value: getSection(row.sectionId)?.name || '-' },
      { label: '采集人', value: row.workerName || '-' },
      { label: '采集时间', value: row.submittedAt || '-' },
      { label: '采集坐标', value: `${row.lng.toFixed(6)}, ${row.lat.toFixed(6)}` },
      { label: '定位精度', value: `${row.accuracy}m` },
      { label: '线路偏差', value: `${row.deviation} m` + (row.over ? '（超过允许值）' : ''), tone: row.over ? 'bad' : 'ok' },
      { label: '验收状态', value: row.status, tone: row.status === '通过' ? 'ok' : row.status === '驳回' ? 'bad' : '' }
    ]
    canVerify = row.status === '待验收'
  }
  photos = normPhotos(photos)
  const ev = buildExifEvidence(photos, { time, lnglat, lng: row.lng, lat: row.lat })
  Object.assign(evDlg, {
    open: true, type, row, typeLabel, no, photos, time, lnglat, items, canVerify,
    exif: ev.exif, exifChecks: ev.checks, exifPass: ev.pass, wmTime: ev.wmTime, wmLnglat: ev.wmLnglat
  })
}
function passFromEvidence() {
  const { type, row } = evDlg
  if (!row) return
  verifyOne(type, row)
  evDlg.open = false
}
function rejectFromEvidence() {
  const { type, row } = evDlg
  evDlg.open = false
  openReject(type, [row])
}

// ---------- 验收操作 ----------
function verifyOne(type, row) {
  let res
  if (type === 'install') res = verifyInstall([row.poleNo], true)
  else if (type === 'weld') res = verifyWeld([row.plateNo], true)
  else res = verifyCollect([row.id], true)
  if (res && res.ok) ElMessage.success(`已通过验收（${res.count} 项）`)
}

function doVerify(type, pass) {
  let res
  if (type === 'install') {
    if (!installSel.value.length) return
    res = verifyInstall(installSel.value.map((r) => r.poleNo), pass)
  } else if (type === 'weld') {
    if (!weldSel.value.length) return
    res = verifyWeld(weldSel.value.map((r) => r.plateNo), pass)
  } else {
    if (!collectSel.value.length) return
    res = verifyCollect(collectSel.value.map((r) => r.id), pass)
  }
  if (res && res.ok) {
    ElMessage.success(`已通过验收（${res.count} 项）`)
    installSel.value = []
    weldSel.value = []
    collectSel.value = []
  }
}

const rejectReasons = ['坐标偏差大（偏离线路）', '照片不清晰', '板号与灯杆不符', '位置不符（不在规划道路/路段内）', '未按要求安装', '其他']
const rejectDlg = reactive({ open: false, type: '', targets: [], model: { reason: '', remark: '' } })
function openReject(type, targets) {
  const list = targets || (type === 'install' ? installSel.value : type === 'weld' ? weldSel.value : collectSel.value)
  if (!list || !list.length) return ElMessage.warning('请先勾选需要驳回的记录')
  rejectDlg.type = type
  rejectDlg.targets = list
  rejectDlg.model = { reason: '', remark: '' }
  rejectDlg.open = true
}
function submitReject() {
  if (!rejectDlg.model.reason) return ElMessage.warning('请选择驳回原因')
  const reason = rejectDlg.model.remark ? `${rejectDlg.model.reason}：${rejectDlg.model.remark}` : rejectDlg.model.reason
  const t = rejectDlg.targets
  let res
  if (rejectDlg.type === 'install') res = verifyInstall(t.map((r) => r.poleNo), false, reason)
  else if (rejectDlg.type === 'weld') res = verifyWeld(t.map((r) => r.plateNo), false, reason)
  else res = verifyCollect(t.map((r) => r.id), false, reason)
  rejectDlg.open = false
  if (res && res.ok) {
    ElMessage.success(`已驳回 ${res.count} 项，并生成整改单（施工小程序端「整改任务」可见）`)
    installSel.value = []
    weldSel.value = []
    collectSel.value = []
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
.zg-panel__title { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; font-weight: 600; color: #1e293b; margin-bottom: 12px; }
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
.zg-pole { font-family: ui-monospace, monospace; font-size: 12px; color: #0f766e; }
.zg-ok { color: #059669; font-weight: 600; }
.zg-bad { color: #dc2626; font-weight: 700; }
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
}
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
