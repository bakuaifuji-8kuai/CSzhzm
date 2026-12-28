<!--
  力唯中天数智照明 · 手机移动端（H5 模拟）
  以手机外框模拟三类移动端入口：运维端（接单处置）/ 服务端（报装查询与故障上报）/ 管理端（审批看数）
  演示定位：不发布真实小程序，仅做 H5 交互模拟
-->
<template>
  <section class="zg-mobile">
    <header class="zg-mobile__head">
      <div class="zg-mobile__headline">
        <div class="zg-mobile__sigil"><el-icon :size="22"><Iphone /></el-icon></div>
        <div>
          <h1>小程序端（H5 模拟）</h1>
          <p>模拟运维、服务、管理、施工四类小程序入口 · 演示环境不发布真实微信小程序</p>
        </div>
      </div>
      <div class="zg-mobile__roles">
        <button
          v-for="r in roles"
          :key="r.key"
          class="zg-rolebtn"
          :class="{ 'is-active': role === r.key }"
          @click="role = r.key"
        >
          <el-icon :size="15"><component :is="r.icon" /></el-icon>
          <span>{{ r.name }}</span>
        </button>
      </div>
    </header>

    <div class="zg-mobile__stage">
      <!-- 左侧：端能力说明 -->
      <div class="zg-mobile__side">
        <div class="zg-sidecard">
          <h3>{{ currentRole.name }} · 功能说明</h3>
          <p>{{ currentRole.desc }}</p>
          <ul>
            <li v-for="(f, i) in currentRole.features" :key="i">{{ f }}</li>
          </ul>
        </div>
        <div class="zg-sidecard zg-sidecard--tip">
          <div class="zg-sidecard__tip-title"><el-icon :size="14"><InfoFilled /></el-icon> 演示说明</div>
          <p>本页为 H5 交互模拟：页面数据与 PC 端演示数据同源，操作结果仅保存在当前浏览器内存中，刷新后恢复；不调用真实后端接口，不发布真实小程序。</p>
        </div>
      </div>

      <!-- 中间：手机模拟 -->
      <div class="zg-phone">
        <div class="zg-phone__notch"></div>
        <div class="zg-phone__status">
          <span>09:41</span>
          <span class="zg-phone__status-right">
            <el-icon :size="13"><Connection /></el-icon>
            <span>5G</span>
            <span class="zg-phone__battery"></span>
          </span>
        </div>

        <!-- 运维端 -->
        <template v-if="role === 'ops'">
          <div class="zg-phone__appbar zg-phone__appbar--grad">
            <div class="zg-phone__apptitle">运维工单</div>
            <div class="zg-phone__appsub">{{ user.name }} · 岳麓片区运维班组</div>
          </div>
          <div class="zg-phone__body">
            <div class="zg-mstats">
              <div class="zg-mstat"><b>{{ opsStats.pending }}</b><span>待接单</span></div>
              <div class="zg-mstat"><b>{{ opsStats.doing }}</b><span>处理中</span></div>
              <div class="zg-mstat"><b>{{ opsStats.done }}</b><span>已完成</span></div>
            </div>
            <div class="zg-mtabs">
              <button v-for="t in ['待接单', '处理中', '已完成']" :key="t" :class="{ 'is-active': opsFilter === t }" @click="opsFilter = t">{{ t }}（{{ opsList.filter((o) => o.status === t).length }}）</button>
            </div>
            <div v-if="opsList.filter((o) => o.status === opsFilter).length === 0" class="zg-mempty">暂无工单</div>
            <div v-for="o in opsList.filter((x) => x.status === opsFilter)" :key="o.id" class="zg-mcard">
              <div class="zg-mcard__top">
                <span class="zg-mcard__title">{{ o.title }}</span>
                <el-tag :type="o.level === '紧急' ? 'danger' : o.level === '高' ? 'warning' : 'info'" size="small" effect="light">{{ o.level }}</el-tag>
              </div>
              <div class="zg-mcard__meta">
                <div><el-icon :size="12"><Location /></el-icon>{{ o.place }}</div>
                <div><el-icon :size="12"><Clock /></el-icon>{{ o.time }}</div>
                <div><el-icon :size="12"><Tickets /></el-icon>{{ o.no }} · {{ o.type }}</div>
              </div>
              <div class="zg-mcard__actions">
                <el-button v-if="o.status === '待接单'" type="primary" size="small" @click="opsNext(o, '处理中', '接单成功，已进入处理中')">接单</el-button>
                <template v-else-if="o.status === '处理中'">
                  <el-button size="small" @click="opsDetail(o)">查看详情</el-button>
                  <el-button type="primary" size="small" @click="opsNext(o, '已完成', '工单已提交完成，等待复核归档')">提交完成</el-button>
                </template>
                <template v-else>
                  <el-button size="small" @click="opsDetail(o)">查看详情</el-button>
                  <el-button size="small" type="success" plain @click="Toast.info('已完成工单已归档，处理时长 ' + o.cost)">查看回执</el-button>
                </template>
              </div>
            </div>
          </div>
        </template>

        <!-- 服务端 -->
        <template v-else-if="role === 'service'">
          <div class="zg-phone__appbar zg-phone__appbar--green">
            <div class="zg-phone__apptitle">长沙照明服务</div>
            <div class="zg-phone__appsub">报装查询 · 故障上报 · 账单缴纳</div>
          </div>
          <div class="zg-phone__body">
            <div class="zg-mtabs zg-mtabs--3">
              <button v-for="t in ['我的报装', '故障上报', '电费账单']" :key="t" :class="{ 'is-active': svcTab === t }" @click="svcTab = t">{{ t }}</button>
            </div>

            <!-- 我的报装 -->
            <template v-if="svcTab === '我的报装'">
              <div class="zg-mcard">
                <div class="zg-mcard__top">
                  <span class="zg-mcard__title">路灯接电报装申请</span>
                  <el-tag type="warning" size="small" effect="light">审批中</el-tag>
                </div>
                <div class="zg-mcard__meta">
                  <div>申请编号：SQ2026120101</div>
                  <div>申请单位：长沙城发照明有限公司</div>
                  <div>报装容量：45 kW · 五一大道 022 号杆</div>
                </div>
                <div class="zg-steps">
                  <div v-for="(s, i) in installSteps" :key="s" class="zg-step" :class="{ 'is-done': i <= installStep, 'is-current': i === installStep }">
                    <span class="zg-step__dot">{{ i < installStep ? '✓' : i + 1 }}</span>
                    <span class="zg-step__label">{{ s }}</span>
                  </div>
                </div>
                <div class="zg-mcard__actions">
                  <el-button size="small" @click="Toast.info('当前进度：' + installSteps[installStep] + '（方案研判中，预计 2 个工作日内完成）')">查看进度详情</el-button>
                </div>
              </div>
              <div class="zg-mcard">
                <div class="zg-mcard__top"><span class="zg-mcard__title">历史报装记录</span></div>
                <div class="zg-mlist">
                  <div class="zg-mlist__row"><span>SQ2026081203 · 梅溪湖路景观照明</span><b class="ok">已办结</b></div>
                  <div class="zg-mlist__row"><span>SQ2026070502 · 麓山南路路灯接电</span><b class="ok">已办结</b></div>
                </div>
              </div>
            </template>

            <!-- 故障上报 -->
            <template v-else-if="svcTab === '故障上报'">
              <div class="zg-mcard">
                <div class="zg-mform">
                  <label>故障位置</label>
                  <el-select v-model="faultForm.place" placeholder="请选择路段" size="default">
                    <el-option v-for="r in roads" :key="r" :label="r" :value="r" />
                  </el-select>
                  <label>故障类型</label>
                  <el-select v-model="faultForm.type" placeholder="请选择故障类型">
                    <el-option v-for="t in faultTypes" :key="t" :label="t" :value="t" />
                  </el-select>
                  <label>问题描述</label>
                  <el-input v-model="faultForm.desc" type="textarea" :rows="3" placeholder="请描述现场情况（必填）" />
                  <el-button type="primary" style="margin-top: 10px" @click="submitFault">提交上报</el-button>
                </div>
              </div>
              <div class="zg-mcard">
                <div class="zg-mcard__top"><span class="zg-mcard__title">我的上报记录（{{ myFaults.length }}）</span></div>
                <div v-if="!myFaults.length" class="zg-mempty">暂无上报记录</div>
                <div class="zg-mlist">
                  <div v-for="f in myFaults" :key="f.no" class="zg-mlist__row">
                    <div>
                      <div>{{ f.place }} · {{ f.type }}</div>
                      <small>{{ f.no }} · {{ f.time }}</small>
                    </div>
                    <b :class="f.status === '已办结' ? 'ok' : 'warn'">{{ f.status }}</b>
                  </div>
                </div>
              </div>
            </template>

            <!-- 电费账单 -->
            <template v-else>
              <div class="zg-mcard">
                <div class="zg-mcard__top">
                  <span class="zg-mcard__title">2026 年 11 月电费账单</span>
                  <el-tag type="danger" size="small" effect="light">待缴纳</el-tag>
                </div>
                <div class="zg-mbill">
                  <div><span>计费电量</span><b>12,860 kWh</b></div>
                  <div><span>峰电量</span><b>5,120 kWh</b></div>
                  <div><span>谷电量</span><b>3,860 kWh</b></div>
                  <div class="zg-mbill__total"><span>应缴金额</span><b>¥ 9,846.20</b></div>
                </div>
                <div class="zg-mcard__actions">
                  <el-button size="small" @click="Toast.info('账单明细：峰段 0.98 元/kWh、平段 0.65 元/kWh、谷段 0.32 元/kWh（演示）')">查看明细</el-button>
                  <el-button type="primary" size="small" :disabled="paid" @click="payBill">{{ paid ? '已缴费' : '去缴费' }}</el-button>
                </div>
              </div>
              <div class="zg-mcard">
                <div class="zg-mcard__top"><span class="zg-mcard__title">历史账单</span></div>
                <div class="zg-mlist">
                  <div class="zg-mlist__row"><span>2026-10 电费账单</span><b class="ok">已缴清</b></div>
                  <div class="zg-mlist__row"><span>2026-09 电费账单</span><b class="ok">已缴清</b></div>
                </div>
              </div>
            </template>
          </div>
        </template>

        <!-- 施工端（二维板实施） -->
        <template v-else-if="role === 'construct'">
          <div class="zg-phone__appbar zg-phone__appbar--grad">
            <div class="zg-phone__apptitle">二维板施工</div>
            <div class="zg-phone__appsub">{{ cWorker?.name || '工人' }} · {{ cTeam?.name || '施工队' }} · 账号 {{ cWorker?.account || '-' }}</div>
          </div>
          <div class="zg-phone__body">
            <div class="zg-mcard" style="padding: 8px 10px">
              <div class="zg-mloginlbl">当前登录账号（外部施工人员 · 一人一号）</div>
              <el-select v-model="cWorkerId" size="small" style="width: 100%" placeholder="选择登录账号">
                <el-option
                  v-for="w in plateState.workers"
                  :key="w.id"
                  :label="`${w.name} · ${getTeam(w.teamId)?.name || ''}${isWorkerActive(w) ? '' : '（' + (w.status === '停用' ? '已停用' : '已过期') + '）'}`"
                  :value="w.id"
                  :disabled="!isWorkerActive(w)"
                />
              </el-select>
              <div v-if="!cWorkerActive" class="zg-mbanned">该账号已停用或不在有效期内，无法作业，请联系照明公司管理员</div>
              <div class="zg-mregbar">
                <el-button link type="primary" size="small" @click="cRegOpen = !cRegOpen">{{ cRegOpen ? '收起邀请码注册' : '新工人？用邀请码注册' }}</el-button>
              </div>
              <div v-if="cRegOpen" class="zg-mreg">
                <div class="zg-mloginlbl">邀请码注册（邀请码由队长 / 照明公司提供）</div>
                <el-input v-model="cReg.code" size="small" placeholder="邀请码，如 ZG8899" />
                <el-input v-model="cReg.name" size="small" placeholder="姓名" />
                <el-input v-model="cReg.phone" size="small" placeholder="手机号（作为登录账号）" />
                <el-button type="primary" size="small" style="width: 100%" @click="cRegister">注册并绑定施工队</el-button>
                <div class="zg-mloginlbl">注册后自动归属该施工队（一人一号）；有效期随项目周期，停用或到期后无法上报</div>
              </div>
            </div>

            <!-- 作业流程面板 -->
            <template v-if="cFlow.open">
              <div class="zg-mcard">
                <div class="zg-mcard__top">
                  <span class="zg-mcard__title">{{ cFlowTitle }}</span>
                  <el-button link size="small" @click="cCloseFlow">返回</el-button>
                </div>
                <div class="zg-mflow">
                  <div v-if="cFlowTask && cFlowTask.deadline" class="zg-mflow__due" :class="{ 'is-over': taskDeadlineState(cFlowTask).overdue }">
                    <el-icon :size="12"><Clock /></el-icon>完成期限 {{ cFlowTask.deadline }} · {{ taskDeadlineState(cFlowTask).text }}
                  </div>
                  <template v-if="cFlow.type === 'rectify'">
                    <div class="zg-mflow__obj">整改对象：{{ cFlow.targetNo }}（{{ cFlow.rectType }}）</div>
                    <div class="zg-mflow__obj">驳回原因：{{ cFlow.reason }}</div>
                  </template>

                  <template v-if="cNeedScan">
                    <label>① 扫二维板二维码（扫码验证板号，不可手工选择）</label>
                    <div v-if="cFlow.plateNo" class="zg-mscanok">
                      <div class="zg-mscanok__top"><el-icon><CircleCheckFilled /></el-icon> 扫码识别成功</div>
                      <div class="zg-mscanok__no">{{ cFlow.plateNo }}</div>
                      <div class="zg-mscanok__meta">{{ cScannedPlate?.poleNo || '待绑定灯杆' }} · {{ cScannedPlate?.status }}</div>
                      <el-button link type="primary" size="small" @click="cOpenScan">重新扫码</el-button>
                    </div>
                    <div v-else class="zg-mscan-entry">
                      <el-button type="primary" plain size="small" @click="cOpenScan"><el-icon><Camera /></el-icon> 扫码识别二维板</el-button>
                      <div class="zg-mscan-hint">打开扫码取景框对准二维板上的二维码识别板号（自动校验是否属于当前任务号段）；识别成功后再获取经纬度</div>
                    </div>
                  </template>

                  <template v-if="(cFlow.type === 'install' || cFlow.type === 'weld' || cFlow.type === 'collect' || cFlow.rectType === '坐标采集') && (!cNeedScan || cFlow.plateNo)">
                    <label>{{ cNeedScan ? '②' : '①' }} 定位（不可手工输入经纬度）</label>
                    <div v-if="cFlow.lng" class="zg-mloc">
                      <div>经度 {{ cFlow.lng.toFixed(6) }} · 纬度 {{ cFlow.lat.toFixed(6) }}</div>
                      <div>精度 {{ cFlow.accuracy }}m<span v-if="cFlow.deviation !== null"> · 线路偏差 {{ cFlow.deviation }}m</span></div>
                      <el-tag v-if="cFlow.qualified === false" size="small" type="danger">偏离线路，请走到灯杆下重新定位</el-tag>
                    </div>
                    <el-button size="small" @click="cLocate"><el-icon><Location /></el-icon>获取当前定位（模拟 GPS）</el-button>

                    <label>{{ cNeedScan ? '③' : '②' }} 拍照留证（真实上传并读取 EXIF：拍摄时间 / GPS / 设备）</label>
                    <label class="zg-mphoto" :class="{ 'is-on': !!cFlow.photo }">
                      <input type="file" accept="image/*" capture="environment" class="zg-mphoto__input" @change="cPhotoFile" />
                      <template v-if="!cFlow.photo">点击拍照 / 选择现场原图（自动解析 EXIF 拍摄时间、GPS、设备）</template>
                      <template v-else>已选择：{{ cFlow.photo.name }}</template>
                    </label>
                    <div v-if="cFlow.photo" class="zg-mexif" :class="{ 'is-warn': !cFlow.photo.exif || cFlow.exifBad }">
                      <template v-if="cFlow.photo.exif">
                        <div>拍摄时间：{{ cFlow.photo.exif.time || '—' }}</div>
                        <div>EXIF GPS：{{ cFlow.photo.exif.lng != null ? cFlow.photo.exif.lng.toFixed(6) + ', ' + cFlow.photo.exif.lat.toFixed(6) : '—' }}<span v-if="cFlow.photo.exif.accuracy != null"> · 精度 {{ cFlow.photo.exif.accuracy }}m</span></div>
                        <div>设备：{{ cFlow.photo.exif.device || '—' }}<span v-if="cFlow.photo.exif.width && cFlow.photo.exif.height"> · {{ cFlow.photo.exif.width }}×{{ cFlow.photo.exif.height }}</span></div>
                        <div v-if="cFlow.exifMsg" class="zg-mexif__chk" :class="{ bad: cFlow.exifBad }">{{ cFlow.exifMsg }}</div>
                      </template>
                      <template v-else>无 EXIF 数据（截图 / 相册压缩图 / 微信压缩图常见）；验收时将退回显示上报时的水印（时间 / 经纬度 / 精度）</template>
                    </div>

                    <el-checkbox v-if="cAlsoCollectTask" v-model="cFlow.alsoCollect" size="small">同时完成坐标采集（本队有该号段坐标采集任务）</el-checkbox>
                  </template>

                  <el-button type="primary" size="small" style="width: 100%" @click="cSubmit">提交上报</el-button>
                </div>
              </div>
            </template>

            <!-- 任务列表 -->
            <template v-else>
              <div class="zg-mstats zg-mstats--4">
                <div class="zg-mstat"><b>{{ cStats.install }}</b><span>立杆任务</span></div>
                <div class="zg-mstat"><b>{{ cStats.weld }}</b><span>装板任务</span></div>
                <div class="zg-mstat"><b>{{ cStats.collect }}</b><span>坐标采集</span></div>
                <div class="zg-mstat"><b>{{ cStats.rect }}</b><span>整改任务</span></div>
              </div>
              <div class="zg-mtabs">
                <button v-for="t in cTabs" :key="t" :class="{ 'is-active': cTab === t }" @click="cTab = t">{{ t }}</button>
              </div>

              <!-- 立杆任务 -->
              <template v-if="cTab === '立杆任务'">
                <div v-if="!cInstallTasks.length" class="zg-mempty">暂无立杆任务</div>
                <div v-for="t in cInstallTasks" :key="t.id" class="zg-mcard">
                  <div class="zg-mcard__top">
                    <span class="zg-mcard__title">{{ getSection(t.sectionId)?.name }} · 立杆</span>
                    <el-tag size="small" :type="t.status === '已通过' ? 'success' : 'warning'" effect="light">{{ t.status }}</el-tag>
                  </div>
                  <div class="zg-mcard__meta">
                    <div><el-icon :size="12"><Tickets /></el-icon>{{ t.taskNo }} · 计划 {{ t.planQty }} 根 · 已完成 {{ t.doneQty }}</div>
                    <div><el-icon :size="12"><Location /></el-icon>{{ getSection(t.sectionId)?.startDesc }} → {{ getSection(t.sectionId)?.endDesc }}</div>
                    <div :class="{ 'zg-moverdue': taskDeadlineState(t).overdue }"><el-icon :size="12"><Clock /></el-icon>完成期限 {{ t.deadline || '未设期限' }} · {{ taskDeadlineState(t).text }}</div>
                    <div>每立一根：定位 → 拍照 → 提交，生成一根灯杆档案</div>
                  </div>
                  <div class="zg-mcard__actions">
                    <el-button type="primary" size="small" :disabled="t.doneQty >= t.planQty || t.status === '已通过' || !cWorkerActive" @click="openInstallFlow(t)">开始立杆</el-button>
                  </div>
                </div>
              </template>

              <!-- 装板任务 -->
              <template v-else-if="cTab === '装板任务'">
                <div v-if="!cWeldTasks.length" class="zg-mempty">暂无装板任务</div>
                <div v-for="t in cWeldTasks" :key="t.id" class="zg-mcard">
                  <div class="zg-mcard__top">
                    <span class="zg-mcard__title">{{ getSection(t.sectionId)?.name }} · 装板</span>
                    <el-tag size="small" :type="t.status === '已通过' ? 'success' : 'warning'" effect="light">{{ t.status }}</el-tag>
                  </div>
                  <div class="zg-mcard__meta">
                    <div><el-icon :size="12"><Tickets /></el-icon>{{ t.taskNo }} · 号段 {{ rangeText(t) }} · 进度 {{ t.doneQty }}/{{ t.planQty }}</div>
                    <div><el-icon :size="12"><Location /></el-icon>{{ getSection(t.sectionId)?.scene }} · {{ getSection(t.sectionId)?.startDesc }} → {{ getSection(t.sectionId)?.endDesc }}</div>
                    <div :class="{ 'zg-moverdue': taskDeadlineState(t).overdue }"><el-icon :size="12"><Clock /></el-icon>完成期限 {{ t.deadline || '未设期限' }} · {{ taskDeadlineState(t).text }}</div>
                  </div>
                  <div class="zg-mcard__actions">
                    <el-button type="primary" size="small" :disabled="!pendingWeldCount(t) || !cWorkerActive" @click="openWeldFlow(t)">扫码装板（剩 {{ pendingWeldCount(t) }} 块）</el-button>
                  </div>
                </div>
              </template>

              <!-- 坐标采集任务 -->
              <template v-else-if="cTab === '坐标采集'">
                <div v-if="!cCollectTasks.length" class="zg-mempty">暂无坐标采集任务</div>
                <div v-for="t in cCollectTasks" :key="t.id" class="zg-mcard">
                  <div class="zg-mcard__top">
                    <span class="zg-mcard__title">{{ getSection(t.sectionId)?.name }} · 坐标采集</span>
                    <el-tag size="small" :type="t.status === '已通过' ? 'success' : 'warning'" effect="light">{{ t.status }}</el-tag>
                  </div>
                  <div class="zg-mcard__meta">
                    <div><el-icon :size="12"><Tickets /></el-icon>{{ t.taskNo }} · 号段 {{ rangeText(t) }} · 进度 {{ t.doneQty }}/{{ t.planQty }}</div>
                    <div :class="{ 'zg-moverdue': taskDeadlineState(t).overdue }"><el-icon :size="12"><Clock /></el-icon>完成期限 {{ t.deadline || '未设期限' }} · {{ taskDeadlineState(t).text }}</div>
                    <div>按线路顺序扫码 → 定位 → 拍照 → 提交，形成「二维板线路」</div>
                  </div>
                  <div class="zg-mcard__actions">
                    <el-button type="primary" size="small" :disabled="!pendingCollectCount(t) || !cWorkerActive" @click="openCollectFlow(t)">扫码采集（剩 {{ pendingCollectCount(t) }} 块）</el-button>
                  </div>
                </div>
              </template>

              <!-- 整改任务 -->
              <template v-else>
                <div v-if="!cRectList.length" class="zg-mempty">暂无整改任务</div>
                <div v-for="r in cRectList" :key="r.id" class="zg-mcard">
                  <div class="zg-mcard__top">
                    <span class="zg-mcard__title">整改单 {{ r.id }} · {{ r.type }}</span>
                    <el-tag size="small" type="danger" effect="light">待整改</el-tag>
                  </div>
                  <div class="zg-mcard__meta">
                    <div>对象：{{ r.targetNo }}（{{ getSection(r.sectionId)?.name }}）</div>
                    <div>原因：{{ r.reason }}</div>
                  </div>
                  <div class="zg-mcard__actions">
                    <el-button type="primary" size="small" :disabled="!cWorkerActive" @click="openRectifyFlow(r)">去整改</el-button>
                  </div>
                </div>
              </template>
            </template>
          </div>
        </template>

        <!-- 管理端 -->
        <template v-else>
          <div class="zg-phone__appbar zg-phone__appbar--dark">
            <div class="zg-phone__apptitle">照明管理看数</div>
            <div class="zg-phone__appsub">{{ user.name }} · 控制中心值班调度员</div>
          </div>
          <div class="zg-phone__body">
            <div class="zg-mstats zg-mstats--4">
              <div class="zg-mstat"><b>99.1%</b><span>亮灯率</span></div>
              <div class="zg-mstat"><b>98.6%</b><span>在线率</span></div>
              <div class="zg-mstat"><b>{{ pendingApprovals.length }}</b><span>待审批</span></div>
              <div class="zg-mstat"><b>36</b><span>当前告警</span></div>
            </div>
            <div class="zg-mcard">
              <div class="zg-mcard__top"><span class="zg-mcard__title">待我审批</span><span class="zg-mcard__more">{{ pendingApprovals.length }} 条</span></div>
              <div v-if="!pendingApprovals.length" class="zg-mempty">暂无待审批事项</div>
              <div v-for="a in pendingApprovals" :key="a.no" class="zg-mapprove">
                <div class="zg-mapprove__title">{{ a.title }}</div>
                <div class="zg-mapprove__meta">{{ a.no }} · {{ a.user }} · {{ a.time }}</div>
                <div class="zg-mapprove__btns">
                  <el-button size="small" @click="approve(a, false)">驳回</el-button>
                  <el-button type="primary" size="small" @click="approve(a, true)">通过</el-button>
                </div>
              </div>
            </div>
            <div class="zg-mcard">
              <div class="zg-mcard__top"><span class="zg-mcard__title">快捷入口</span></div>
              <div class="zg-mgrid">
                <button v-for="q in quickEntries" :key="q.label" class="zg-mgrid__btn" @click="q.act">
                  <el-icon :size="18"><component :is="q.icon" /></el-icon>
                  <span>{{ q.label }}</span>
                </button>
              </div>
            </div>
          </div>
        </template>

        <!-- 扫码取景框（手机扫码界面：真实识别二维码图片 / 模拟扫码，识别板号并校验任务号段） -->
        <div v-if="role === 'construct' && cScan.open" class="zg-scan">
          <div class="zg-scan__bar">
            <span>扫描二维板二维码</span>
            <button class="zg-scan__cancel" @click="cScan.open = false">取消</button>
          </div>
          <div class="zg-scan__view">
            <div class="zg-scan__frame">
              <span class="zg-scan__corner tl"></span>
              <span class="zg-scan__corner tr"></span>
              <span class="zg-scan__corner bl"></span>
              <span class="zg-scan__corner br"></span>
              <i class="zg-scan__line"></i>
            </div>
            <div class="zg-scan__msg" :class="{ 'is-err': cScan.isErr }">{{ cScan.msg || '将二维板上的二维码放入框内，自动识别板号' }}</div>
          </div>
          <div class="zg-scan__acts">
            <label class="zg-scan__filebtn">
              <input type="file" accept="image/*" capture="environment" class="zg-scan__file" @change="cScanFile" />
              {{ cScan.busy ? '识别中…' : '拍照 / 选择二维码图片识别' }}
            </label>
            <button class="zg-scan__sim" @click="cSimulateScan">模拟扫码（演示：对准下一块待作业二维板）</button>
          </div>
          <div class="zg-scan__tip">识别二维码里的二维板编号（如 WB-01-01-0009），并校验是否属于当前任务号段 / 状态是否可作业；识别成功后才进入「定位 → 拍照 → 提交」，不能手工挑选板号。</div>
        </div>

        <!-- 底部导航 -->
        <div class="zg-phone__tabbar">
          <div class="zg-phone__tab is-active"><el-icon :size="16"><House /></el-icon><span>首页</span></div>
          <div class="zg-phone__tab" @click="Toast.info('消息中心：3 条未读（演示）')"><el-icon :size="16"><Bell /></el-icon><span>消息</span></div>
          <div class="zg-phone__tab" @click="onProfile"><el-icon :size="16"><User /></el-icon><span>我的</span></div>
        </div>
      </div>

      <!-- 右侧：三端入口说明 -->
      <div class="zg-mobile__side">
        <div class="zg-sidecard">
          <h3>四类小程序端入口</h3>
          <div class="zg-endrow" :class="{ 'is-active': role === 'ops' }" @click="role = 'ops'">
            <div class="zg-endrow__name">运维小程序端</div>
            <div class="zg-endrow__desc">接单处置、告警提醒、巡检打卡、离线补传</div>
          </div>
          <div class="zg-endrow" :class="{ 'is-active': role === 'service' }" @click="role = 'service'">
            <div class="zg-endrow__name">服务小程序端（对外服务）</div>
            <div class="zg-endrow__desc">线上报装查询、故障上报与进度、账单查询缴纳</div>
          </div>
          <div class="zg-endrow" :class="{ 'is-active': role === 'admin' }" @click="role = 'admin'">
            <div class="zg-endrow__name">管理小程序端</div>
            <div class="zg-endrow__desc">移动审批、核心指标查看、告警与工单速览</div>
          </div>
          <div class="zg-endrow" :class="{ 'is-active': role === 'construct' }" @click="role = 'construct'">
            <div class="zg-endrow__name">施工小程序端（二维板实施）</div>
            <div class="zg-endrow__desc">立杆上报、扫码装板、坐标采集、整改重报</div>
          </div>
        </div>
        <div class="zg-sidecard">
          <h3>与 PC 端同源</h3>
          <div class="zg-linkrow" @click="go('/ops/plate/accept')">二维板验收（PC）<el-icon :size="12"><ArrowRight /></el-icon></div>
          <div class="zg-linkrow" @click="go('/ops/plate/split')">二维板实施分包（PC）<el-icon :size="12"><ArrowRight /></el-icon></div>
          <div class="zg-linkrow" @click="go('/ops/plate/ledger')">二维板管理（PC）<el-icon :size="12"><ArrowRight /></el-icon></div>
          <div class="zg-linkrow" @click="go('/ops/service/workorders')">工单概览（PC）<el-icon :size="12"><ArrowRight /></el-icon></div>
          <div class="zg-linkrow" @click="go('/twin/screen/overview')">统计决策大屏（PC）<el-icon :size="12"><ArrowRight /></el-icon></div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  Iphone, InfoFilled, Connection, Location, Clock, Tickets, House, Bell, User, ArrowRight,
  Monitor, Warning, DocumentChecked, UserFilled, DataBoard, Camera, CircleCheckFilled
} from '@element-plus/icons-vue'
import {
  plateState,
  getTeam,
  getSection,
  getTask,
  getPlate,
  platesOfSection,
  rangeText,
  interpolatePolyline,
  pointToPolylineM,
  submitPoleInstall,
  submitPlateWeld,
  submitCoordCollect,
  submitRectify,
  isWorkerActive,
  markWorkerLogin,
  registerWorkerByInvite,
  haversineM,
  taskDeadlineState
} from '@/shared/stores/plateStore.js'

const router = useRouter()
const route = useRoute()
const Toast = ElMessage
const user = { name: '张伟' }

const roles = [
  { key: 'ops', name: '运维小程序端', icon: Monitor, desc: '面向片区运维人员的移动工作台：接收派单、现场处置、提交完成并回传结果。', features: ['待接单 / 处理中 / 已完成 工单列表', '工单接单、查看详情、提交完成', '处理时长与工单编号追溯（与 PC 工单同源）', '弱网离线补传以说明形式体现'] },
  { key: 'service', name: '服务小程序端', icon: User, desc: '面向市民与用电单位的对外服务入口：报装进度查询、故障上报、账单查询与缴纳。', features: ['我的报装进度与历史记录', '故障上报（路段 + 类型 + 描述）与办理状态跟踪', '电费账单明细与在线缴费模拟', '上报记录自动进入 PC 公众服务台账'] },
  { key: 'admin', name: '管理小程序端', icon: DataBoard, desc: '面向管理人员的移动看数与审批入口：关键指标速览、待办审批、快捷跳转。', features: ['亮灯率 / 在线率 / 待审批 / 告警 四项核心指标', '待审批事项列表，支持通过、驳回', '快捷跳转控制中心大屏、工单、告警页面', '审批结果实时更新列表状态'] },
  { key: 'construct', name: '施工小程序端', icon: Location, desc: '面向二维板施工队工人的施工小程序端：立杆上报、扫码装板、坐标采集、整改重报（数据与 PC 端二维板模块同源）。', features: ['邀请码自助注册：邀请码 + 姓名 + 手机号 → 自动归属施工队（一人一号，队长/管理员生成邀请码）', '立杆任务：定位 → 真实拍照（读取 EXIF 拍摄时间/GPS/设备）→ 提交，每立一根生成一根灯杆档案', '装板任务：扫二维板二维码 → 定位 → 拍照 → 提交；新规划路自动匹配已立杆灯杆', '坐标采集任务：扫码 → 定位 → 拍照 → 提交，实时显示与线下实际线路的偏差', '整改任务：查看驳回原因 → 重新定位/拍照 → 重报 → 待复验', '经纬度只能通过定位/地图选点获得，禁止手工输入；账号停用或过期无法作业'] }
]
const role = ref(['ops', 'service', 'admin', 'construct'].includes(route.query.role) ? route.query.role : 'ops')
const currentRole = computed(() => roles.find((r) => r.key === role.value))

// ---------- 运维端 ----------
const opsFilter = ref('待接单')
const opsList = reactive([
  { id: 1, no: 'WO202612001', title: '五一大道 022 号杆路灯不亮', level: '紧急', place: '芙蓉区 · 五一大道', time: '2026-12-21 08:12', type: '抢修', status: '待接单', cost: '-' },
  { id: 2, no: 'WO202612002', title: '麓山南路 036 号杆灯具频闪', level: '普通', place: '岳麓区 · 麓山南路', time: '2026-12-21 09:05', type: '维修', status: '待接单', cost: '-' },
  { id: 3, no: 'WO202611998', title: '湘江中路 051 号配电柜门磁异常', level: '高', place: '开福区 · 湘江中路', time: '2026-12-20 21:40', type: '维修', status: '处理中', cost: '-' },
  { id: 4, no: 'WO202611990', title: '芙蓉路 108 号杆回路开关跳闸', level: '紧急', place: '芙蓉区 · 芙蓉路', time: '2026-12-20 18:22', type: '抢修', status: '已完成', cost: '46 分钟' }
])
const opsStats = computed(() => ({
  pending: opsList.filter((o) => o.status === '待接单').length,
  doing: opsList.filter((o) => o.status === '处理中').length,
  done: opsList.filter((o) => o.status === '已完成').length
}))
function opsNext(o, status, msg) {
  o.status = status
  if (status === '已完成') o.cost = '32 分钟'
  opsFilter.value = status
  Toast.success(msg)
}
function opsDetail(o) {
  ElMessageBoxAlert(`工单编号：${o.no}\n工单名称：${o.title}\n工单类型：${o.type}\n告警级别：${o.level}\n位置：${o.place}\n下发时间：${o.time}\n当前状态：${o.status}\n派单班组：岳麓片区运维班组（演示数据）`)
}
function ElMessageBoxAlert(msg) {
  import('element-plus').then(({ ElMessageBox }) => {
    ElMessageBox.alert(msg, '工单详情', { confirmButtonText: '知道了' })
  })
}

// ---------- 服务端 ----------
const svcTab = ref('我的报装')
const installSteps = ['提交申请', '受理登记', '方案研判', '审批', '装表接电']
const installStep = ref(2)
const roads = ['五一大道', '芙蓉路', '湘江中路', '麓山南路', '岳麓大道', '解放西路', '人民东路', '湘府东路']
const faultTypes = ['路灯不亮', '路灯白天亮', '灯光扰民', '灯杆倾斜', '配电箱门未关', '其他问题']
const faultForm = reactive({ place: '', type: '', desc: '' })
const myFaults = reactive([
  { no: 'FK20261218002', place: '岳麓大道', type: '路灯不亮', time: '2026-12-18 20:16', status: '已办结' },
  { no: 'FK20261220005', place: '梅溪湖路', type: '灯光扰民', time: '2026-12-20 21:05', status: '处理中' }
])
function submitFault() {
  if (!faultForm.place) return Toast.warning('请选择故障位置')
  if (!faultForm.type) return Toast.warning('请选择故障类型')
  if (!faultForm.desc.trim()) return Toast.warning('请填写问题描述')
  const no = 'FK20261221' + String(Math.floor(Math.random() * 900) + 100)
  myFaults.unshift({ no, place: faultForm.place, type: faultForm.type, time: '2026-12-21 10:26', status: '待受理' })
  Toast.success(`上报成功，受理编号 ${no}，将同步至 PC 端公众服务台账`)
  faultForm.place = ''
  faultForm.type = ''
  faultForm.desc = ''
}
const paid = ref(false)
function payBill() {
  paid.value = true
  Toast.success('缴费成功：¥9,846.20（演示环境模拟支付，不产生真实交易）')
}

// ---------- 管理端 ----------
const pendingApprovals = reactive([
  { no: 'SP20261221001', title: 'G420A 路灯网关固件升级审批（v3.2.0，126 台）', user: '李强', time: '10:02' },
  { no: 'SP20261221002', title: '五一大道箱变02 计划检修远程断电申请', user: '王敏', time: '09:35' }
])
function approve(a, pass) {
  const idx = pendingApprovals.findIndex((x) => x.no === a.no)
  if (idx >= 0) pendingApprovals.splice(idx, 1)
  Toast.success(`${a.no} 已${pass ? '通过' : '驳回'}（模拟审批，PC 端审批台账同步更新）`)
}
const quickEntries = [
  { label: '控制中心大屏', icon: DataBoard, act: () => go('/twin/screen/overview') },
  { label: '工单概览', icon: Tickets, act: () => go('/ops/service/workorders') },
  { label: '告警处置', icon: Warning, act: () => go('/control/monitor/alarm') },
  { label: '值班台席', icon: UserFilled, act: () => go('/ops/duty/console') },
  { label: '固件升级审批', icon: DocumentChecked, act: () => go('/control/base/firmware-approval') },
  { label: '人员档案', icon: User, act: () => go('/ops/service/org-chart') }
]

// ---------- 施工端（二维板实施） ----------
// 外部施工人员账号：一人一号；只有「启用且在有效期内」的账号可选/可作业
const cWorkerId = ref((plateState.workers.find((w) => isWorkerActive(w)) || plateState.workers[0] || {}).id || '')
const cWorker = computed(() => plateState.workers.find((w) => w.id === cWorkerId.value))
const cWorkerActive = computed(() => isWorkerActive(cWorker.value))
const cTeam = computed(() => getTeam(cWorker.value?.teamId) || {})
watch(cWorkerId, (id) => {
  if (id && isWorkerActive(plateState.workers.find((w) => w.id === id))) markWorkerLogin(id)
})

// 邀请码自助注册（队长/管理员生成邀请码 → 工人输入邀请码 + 姓名 + 手机号注册 → 自动归属施工队）
const cRegOpen = ref(false)
const cReg = reactive({ code: '', name: '', phone: '' })
function cRegister() {
  const r = registerWorkerByInvite({ code: cReg.code, name: cReg.name, phone: cReg.phone })
  if (!r.ok) return Toast.warning(r.msg)
  cWorkerId.value = r.worker.id
  Toast.success(`注册成功：${r.worker.name}（${r.worker.account}）已加入 ${getTeam(r.worker.teamId)?.name || '施工队'}`)
  cReg.code = ''
  cReg.name = ''
  cReg.phone = ''
  cRegOpen.value = false
}
const cTabs = ['立杆任务', '装板任务', '坐标采集', '整改任务']
const cTab = ref('立杆任务')

const cFlow = reactive({
  open: false, type: '', taskId: '', plateNo: '', rectId: '', rectType: '', targetNo: '', reason: '', sectionId: '',
  lng: null, lat: null, accuracy: null, photo: null, exifMsg: '', exifBad: false, alsoCollect: false, deviation: null, qualified: null
})
const cFlowTitle = computed(() => ({ install: '立杆上报', weld: '扫码装板', collect: '坐标采集', rectify: '整改重报' }[cFlow.type] || ''))

const cTeamTasks = computed(() => plateState.tasks.filter((t) => t.teamId === cWorker.value?.teamId))
const cInstallTasks = computed(() => cTeamTasks.value.filter((t) => t.type === '立杆' && t.status !== '已通过' && t.doneQty < t.planQty))
const cWeldTasks = computed(() => cTeamTasks.value.filter((t) => t.type === '装板' && t.status !== '已通过' && pendingWeldCount(t) > 0))
const cCollectTasks = computed(() => cTeamTasks.value.filter((t) => t.type === '坐标采集' && t.status !== '已通过' && pendingCollectCount(t) > 0))
const cRectList = computed(() => {
  const secIds = new Set(cTeamTasks.value.map((t) => t.sectionId))
  return plateState.rectifications.filter((r) => r.status === '待整改' && secIds.has(r.sectionId))
})
const cStats = computed(() => ({
  install: cInstallTasks.value.length,
  weld: cWeldTasks.value.length,
  collect: cCollectTasks.value.length,
  rect: cRectList.value.length
}))

function pendingWeldCount(t) {
  return platesOfSection(t.sectionId).filter((p) => p.seq >= t.fromSeq && p.seq <= t.toSeq && p.status === '已发放').length
}
function pendingCollectCount(t) {
  return platesOfSection(t.sectionId).filter((p) => p.seq >= t.fromSeq && p.seq <= t.toSeq && ['已装板', '待整改'].includes(p.status)).length
}

// 需要「扫码验证二维板」的流程：装板 / 坐标采集 / 坐标采集整改
const cFlowTask = computed(() => (cFlow.taskId ? getTask(cFlow.taskId) : null))
const cNeedScan = computed(() => cFlow.type === 'weld' || cFlow.type === 'collect' || (cFlow.type === 'rectify' && cFlow.rectType === '坐标采集'))
const cScannedPlate = computed(() => (cFlow.plateNo ? getPlate(cFlow.plateNo) : null))
const cScan = reactive({ open: false, msg: '', isErr: false, busy: false })

const cAlsoCollectTask = computed(() => {
  if (cFlow.type !== 'weld' || !cFlow.plateNo) return null
  const plate = getPlate(cFlow.plateNo)
  if (!plate) return null
  return (
    plateState.tasks.find(
      (t) => t.type === '坐标采集' && t.sectionId === plate.sectionId && t.teamId === cWorker.value?.teamId && plate.seq >= t.fromSeq && plate.seq <= t.toSeq
    ) || null
  )
})

function resetFlow() {
  Object.assign(cFlow, {
    open: false, type: '', taskId: '', plateNo: '', rectId: '', rectType: '', targetNo: '', reason: '', sectionId: '',
    lng: null, lat: null, accuracy: null, photo: null, exifMsg: '', exifBad: false, alsoCollect: false, deviation: null, qualified: null
  })
  Object.assign(cScan, { open: false, msg: '', isErr: false, busy: false })
}
function cCloseFlow() {
  resetFlow()
}
function openInstallFlow(t) {
  resetFlow()
  Object.assign(cFlow, { open: true, type: 'install', taskId: t.id, sectionId: t.sectionId })
}
function openWeldFlow(t) {
  resetFlow()
  Object.assign(cFlow, { open: true, type: 'weld', taskId: t.id, sectionId: t.sectionId })
}
function openCollectFlow(t) {
  resetFlow()
  Object.assign(cFlow, { open: true, type: 'collect', taskId: t.id, sectionId: t.sectionId })
}
function openRectifyFlow(r) {
  resetFlow()
  Object.assign(cFlow, { open: true, type: 'rectify', rectId: r.id, rectType: r.type, targetNo: r.targetNo, reason: r.reason, sectionId: r.sectionId, taskId: r.taskId })
}

// ---------- 扫码识别二维板（真实识别二维码图片 / 模拟扫码；禁止从列表手工挑选板号） ----------
function cOpenScan() {
  Object.assign(cScan, { open: true, msg: '', isErr: false, busy: false })
}
/** 校验扫码结果：必须是二维板二维码；属于当前任务号段；状态允许作业；整改须与整改对象一致 */
function cApplyScan(raw) {
  const code = String(raw || '').trim().toUpperCase()
  if (!code) {
    Object.assign(cScan, { msg: '未识别到二维码内容，请重新对准二维板二维码', isErr: true })
    return false
  }
  const plate = getPlate(code)
  if (!plate) {
    Object.assign(cScan, { msg: `识别到「${code}」，不是二维板二维码`, isErr: true })
    return false
  }
  const f = cFlow
  if (f.type === 'rectify' && f.rectType === '坐标采集') {
    if (plate.plateNo !== f.targetNo) {
      Object.assign(cScan, { msg: `扫描到 ${plate.plateNo}，与整改对象 ${f.targetNo} 不符，请扫描整改单指定的二维板`, isErr: true })
      return false
    }
  } else {
    const task = getTask(f.taskId)
    if (task && (plate.sectionId !== task.sectionId || plate.seq < task.fromSeq || plate.seq > task.toSeq)) {
      const sec = getSection(task.sectionId)
      Object.assign(cScan, { msg: `${plate.plateNo} 不属于当前任务号段（${sec?.name || ''} ${rangeText(task)}），请核对二维码`, isErr: true })
      return false
    }
    if (f.type === 'weld' && plate.status !== '已发放') {
      Object.assign(cScan, { msg: `${plate.plateNo} 当前状态为「${plate.status}」，不可装板（需为「已发放」）`, isErr: true })
      return false
    }
    if (f.type === 'collect' && !['已装板', '待整改'].includes(plate.status)) {
      Object.assign(cScan, { msg: `${plate.plateNo} 当前状态为「${plate.status}」，需先完成装板才能采集坐标`, isErr: true })
      return false
    }
  }
  f.plateNo = plate.plateNo
  f.lng = null
  f.lat = null
  f.accuracy = null
  f.deviation = null
  f.qualified = null
  cExifCheck()
  Object.assign(cScan, { open: false, msg: '', isErr: false, busy: false })
  Toast.success(`扫码成功：${plate.plateNo}（${plate.poleNo || '待绑定灯杆'} · ${plate.status}）`)
  return true
}
/** 模拟扫码（演示）：按号段顺序模拟扫到下一块待作业二维板（整改则扫到整改对象） */
function cSimulateScan() {
  const f = cFlow
  if (f.type === 'rectify' && f.rectType === '坐标采集') {
    cApplyScan(f.targetNo)
    return
  }
  const task = getTask(f.taskId)
  if (!task) {
    Object.assign(cScan, { msg: '任务不存在', isErr: true })
    return
  }
  const cands = platesOfSection(task.sectionId)
    .filter((p) => p.seq >= task.fromSeq && p.seq <= task.toSeq)
    .filter((p) => (f.type === 'weld' ? p.status === '已发放' : ['已装板', '待整改'].includes(p.status)))
    .sort((a, b) => a.seq - b.seq)
  if (!cands.length) {
    Object.assign(cScan, { msg: f.type === 'weld' ? '当前任务号段内没有待装板的二维板' : '当前任务号段内没有可采集坐标的二维板（需先完成装板）', isErr: true })
    return
  }
  cApplyScan(cands[0].plateNo)
}
/** 拍照 / 选择二维码图片 → jsQR 解码二维码内容 → 校验板号 */
async function cScanFile(e) {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  Object.assign(cScan, { busy: true, msg: '正在识别二维码…', isErr: false })
  try {
    const mod = await import('jsqr')
    const jsQR = mod.default || mod
    const bmp = await createImageBitmap(file)
    const maxSide = 720
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
    const w = Math.max(1, Math.round(bmp.width * scale))
    const h = Math.max(1, Math.round(bmp.height * scale))
    const cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    const ctx = cv.getContext('2d', { willReadFrequently: true })
    ctx.drawImage(bmp, 0, 0, w, h)
    if (bmp.close) bmp.close()
    const img = ctx.getImageData(0, 0, w, h)
    const res = jsQR(img.data, w, h, { inversionAttempts: 'attemptBoth' })
    if (!res || !res.data) {
      Object.assign(cScan, { busy: false, msg: '未识别到二维码，请对准二维板上的二维码重新拍摄', isErr: true })
      return
    }
    cScan.busy = false
    cApplyScan(res.data)
  } catch (err) {
    Object.assign(cScan, { busy: false, msg: '二维码识别失败，请重新拍摄清晰的二维码图片', isErr: true })
  } finally {
    e.target.value = ''
  }
}
function cLocate() {
  const f = cFlow
  const sec = getSection(f.sectionId)
  if (!sec) return
  let t = 0.5
  if (f.type === 'install') {
    const task = getTask(f.taskId)
    t = ((task?.doneQty || 0) + 0.5) / Math.max(1, task?.planQty || 1)
  } else {
    const plate = getPlate(f.plateNo)
    const total = sec.planPlateCount || Math.max(1, ...platesOfSection(sec.id).map((p) => p.seq), 1)
    t = ((plate?.seq || 1) - 0.5) / total
  }
  const [blng, blat] = interpolatePolyline(sec.baseline, t)
  const jlng = (Math.random() - 0.5) * 0.00003
  const jlat = (Math.random() - 0.5) * 0.00003
  f.lng = Number((blng + jlng).toFixed(6))
  f.lat = Number((blat + jlat).toFixed(6))
  f.accuracy = 8 + Math.floor(Math.random() * 8)
  if (f.type === 'collect' || (f.type === 'rectify' && f.rectType === '坐标采集')) {
    f.deviation = Number(pointToPolylineM(f.lng, f.lat, sec.baseline).toFixed(1))
    f.qualified = f.deviation <= plateState.config.maxDeviation
  } else {
    f.deviation = null
    f.qualified = null
  }
  cExifCheck()
}

// ---------- 拍照留证：真实上传图片并用 exifr 读取 EXIF（拍摄时间 / GPS / 精度 / 设备 / 分辨率） ----------
function formatExifTime(d) {
  const dt = d instanceof Date ? d : new Date(d)
  if (isNaN(dt.getTime())) return ''
  const p = (n) => String(n).padStart(2, '0')
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())} ${p(dt.getHours())}:${p(dt.getMinutes())}:${p(dt.getSeconds())}`
}
async function cPhotoFile(e) {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  let exif = null
  try {
    const mod = await import('exifr')
    const exifr = mod.default || mod
    const [gps, meta] = await Promise.all([
      exifr.gps ? exifr.gps(file).catch(() => null) : Promise.resolve(null),
      exifr.parse
        ? exifr.parse(file, ['DateTimeOriginal', 'CreateDate', 'Make', 'Model', 'ExifImageWidth', 'ExifImageHeight', 'ImageWidth', 'ImageHeight', 'GPSHPositioningError', 'GPSAltitude']).catch(() => null)
        : Promise.resolve(null)
    ])
    const t = meta?.DateTimeOriginal || meta?.CreateDate
    if (gps || meta || t) {
      const built = {
        time: t ? formatExifTime(t) : '',
        lng: gps && Number.isFinite(gps.longitude) ? Number(gps.longitude.toFixed(6)) : null,
        lat: gps && Number.isFinite(gps.latitude) ? Number(gps.latitude.toFixed(6)) : null,
        accuracy: meta?.GPSHPositioningError != null ? Number(meta.GPSHPositioningError) : null,
        altitude: meta?.GPSAltitude != null ? Number(meta.GPSAltitude) : null,
        device: [meta?.Make, meta?.Model].filter(Boolean).join(' ').trim() || '',
        width: meta?.ExifImageWidth || meta?.ImageWidth || null,
        height: meta?.ExifImageHeight || meta?.ImageHeight || null
      }
      if (built.time || built.lng != null || built.device) exif = built
    }
  } catch (err) {
    exif = null
  }
  cFlow.photo = { name: file.name, exif }
  cExifCheck()
  e.target.value = ''
}
/** EXIF 防作弊校验：拍摄时间与当前时间差 ≤ 10 分钟；EXIF GPS 与上报坐标偏差 ≤ 30m */
function cExifCheck() {
  const p = cFlow.photo
  if (!p || !p.exif) {
    cFlow.exifMsg = ''
    cFlow.exifBad = false
    return
  }
  const ex = p.exif
  let msg = ''
  let bad = false
  if (ex.time) {
    const t = new Date(ex.time.replace(' ', 'T')).getTime()
    if (!isNaN(t)) {
      const diffMin = Math.abs(Date.now() - t) / 60000
      if (diffMin > 10) {
        bad = true
        msg = `拍摄时间与当前时间相差 ${Math.round(diffMin)} 分钟（>10 分钟），验收将标记异常`
      }
    }
  }
  if (ex.lng != null && cFlow.lng != null) {
    const d = haversineM(ex.lng, ex.lat, cFlow.lng, cFlow.lat)
    if (d > 30) {
      bad = true
      msg = `照片位置与上报坐标不一致（偏差 ${Math.round(d)}m > 30m），疑似翻拍/盗图，验收将标红`
    } else if (!bad) {
      msg = `EXIF 校验通过：照片位置与上报坐标偏差 ${Math.round(d)}m（≤30m）`
    }
  }
  cFlow.exifMsg = msg
  cFlow.exifBad = bad
}
function cSubmit() {
  const f = cFlow
  const w = cWorkerId.value
  if (f.type === 'install') {
    if (!f.lng) return Toast.warning('请先获取定位')
    if (!f.photo) return Toast.warning('请先拍照留证')
    const res = submitPoleInstall({ taskId: f.taskId, workerId: w, lng: f.lng, lat: f.lat, accuracy: f.accuracy, photo: f.photo })
    if (!res.ok) return Toast.warning(res.msg)
    Toast.success(`立杆上报成功，已生成灯杆档案 ${res.pole.poleNo}`)
    cCloseFlow()
  } else if (f.type === 'weld') {
    if (!f.plateNo) return Toast.warning('请先扫码识别二维板二维码')
    if (!f.lng) return Toast.warning('请先获取定位')
    if (!f.photo) return Toast.warning('请先拍照留证')
    const res = submitPlateWeld({ taskId: f.taskId, plateNo: f.plateNo, workerId: w, lng: f.lng, lat: f.lat, accuracy: f.accuracy, photo: f.photo })
    if (!res.ok) return Toast.warning(res.msg)
    let msg = `装板成功：${res.plate.plateNo} → 灯杆 ${res.pole.poleNo}`
    if (f.alsoCollect && cAlsoCollectTask.value) {
      const r2 = submitCoordCollect({ taskId: cAlsoCollectTask.value.id, plateNo: f.plateNo, workerId: w, lng: f.lng, lat: f.lat, accuracy: f.accuracy, photo: f.photo })
      msg += r2.ok ? `；已联动完成坐标采集（偏差 ${r2.record.deviation}m）` : `；坐标采集失败：${r2.msg}`
    }
    Toast.success(msg)
    cCloseFlow()
  } else if (f.type === 'collect') {
    if (!f.plateNo) return Toast.warning('请先扫码识别二维板二维码')
    if (!f.lng) return Toast.warning('请先获取定位')
    if (!f.photo) return Toast.warning('请先拍照留证')
    const res = submitCoordCollect({ taskId: f.taskId, plateNo: f.plateNo, workerId: w, lng: f.lng, lat: f.lat, accuracy: f.accuracy, photo: f.photo })
    if (!res.ok) return Toast.warning(res.msg)
    Toast.success(res.qualified ? `坐标采集成功，线路偏差 ${res.record.deviation}m（合格）` : `已上报，但偏差 ${res.record.deviation}m 超过阈值，验收可能驳回`)
    cCloseFlow()
  } else if (f.type === 'rectify') {
    if (f.rectType === '坐标采集') {
      if (!f.plateNo) return Toast.warning('请先扫码识别整改单指定的二维板二维码')
      if (!f.lng) return Toast.warning('请先获取定位')
      if (!f.photo) return Toast.warning('请先拍照留证')
    }
    const res = submitRectify({ rectificationId: f.rectId, workerId: w, lng: f.lng, lat: f.lat, accuracy: f.accuracy, photo: f.photo })
    if (!res.ok) return Toast.warning(res.msg)
    Toast.success('整改重报成功，已进入「待复验」')
    cCloseFlow()
  }
}

function onProfile() {
  ElMessageBoxAlert(`姓名：${user.name}\n角色：控制中心值班调度员\n所属：长沙市城市照明运营中心\n移动端：已开启工单提醒（演示）`)
}
function go(path) {
  router.push(path).catch(() => {})
}
</script>

<style scoped lang="scss">
.zg-mobile {
  padding: 20px 22px 30px;
  min-height: 100%;
  background: var(--zg-gradient-surface);
}
.zg-mobile__head {
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;
  padding-bottom: 14px; margin-bottom: 16px; border-bottom: 1px solid var(--zg-line-soft);
}
.zg-mobile__headline { display: flex; align-items: center; gap: 12px; }
.zg-mobile__sigil {
  width: 44px; height: 44px; border-radius: 12px;
  background: var(--zg-gradient-primary); color: #fff;
  display: grid; place-items: center;
  box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.5);
}
.zg-mobile__head h1 { margin: 0; font-size: 20px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-mobile__head p { margin: 3px 0 0; font-size: 12px; color: var(--zg-ink-tertiary); }
.zg-mobile__roles { display: flex; gap: 8px; }
.zg-rolebtn {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 8px 14px; border-radius: 8px; border: 1px solid var(--zg-line-strong);
  background: #fff; color: var(--zg-steel-muted); font-size: 13px; cursor: pointer;
  transition: all 0.2s ease;
  &:hover { border-color: #a5b4fc; color: var(--zg-primary-deep); }
  &.is-active { background: var(--zg-gradient-primary); border-color: transparent; color: #fff; box-shadow: 0 4px 12px -5px rgba(99, 102, 241, 0.6); }
}

.zg-mobile__stage {
  display: grid; grid-template-columns: 260px 400px 280px; gap: 18px;
  justify-content: center; align-items: start;
}
.zg-mobile__side { display: flex; flex-direction: column; gap: 12px; }
.zg-sidecard {
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px;
  padding: 14px; box-shadow: var(--zg-shadow-card);
  h3 { margin: 0 0 8px; font-size: 13.5px; font-weight: 700; color: var(--zg-charcoal-ink); }
  p { margin: 0 0 8px; font-size: 12.5px; line-height: 1.7; color: var(--zg-steel-muted); }
  ul { margin: 0; padding-left: 17px; display: flex; flex-direction: column; gap: 5px; }
  li { font-size: 12px; line-height: 1.6; color: var(--zg-steel-muted); }
  &--tip { background: #fffbeb; border-color: #fde68a; p { color: #92400e; margin-bottom: 0; } }
  &__tip-title { display: flex; align-items: center; gap: 5px; font-size: 12.5px; font-weight: 700; color: #92400e; margin-bottom: 5px; }
}
.zg-endrow {
  padding: 9px 10px; border-radius: 8px; border: 1px solid transparent; cursor: pointer; transition: all 0.2s ease;
  & + & { margin-top: 6px; }
  &__name { font-size: 12.5px; font-weight: 600; color: var(--zg-charcoal-ink); }
  &__desc { font-size: 11.5px; color: var(--zg-ink-tertiary); margin-top: 2px; line-height: 1.5; }
  &:hover { background: #f8fafc; }
  &.is-active { background: var(--zg-primary-soft); border-color: #c7d2fe; .zg-endrow__name { color: var(--zg-primary-deep); } }
}
.zg-linkrow {
  display: flex; align-items: center; justify-content: space-between;
  padding: 8px 6px; font-size: 12.5px; color: var(--zg-steel-muted); cursor: pointer;
  border-radius: 6px; transition: all 0.18s ease;
  &:hover { background: var(--zg-primary-soft); color: var(--zg-primary-deep); }
}

/* 手机外框 */
.zg-phone {
  width: 390px; height: 740px; margin: 0 auto; border-radius: 38px;
  background: #f8fafc; border: 10px solid #0f172a; position: relative;
  box-shadow: 0 26px 60px -20px rgba(15, 23, 42, 0.45);
  display: flex; flex-direction: column; overflow: hidden;
  &__notch {
    position: absolute; top: 8px; left: 50%; transform: translateX(-50%);
    width: 110px; height: 22px; border-radius: 12px; background: #0f172a; z-index: 5;
  }
  &__status {
    height: 34px; padding: 10px 20px 0; display: flex; align-items: center; justify-content: space-between;
    font-size: 11px; font-weight: 600; color: #0f172a; flex-shrink: 0; background: #fff;
  }
  &__status-right { display: inline-flex; align-items: center; gap: 5px; }
  &__battery { width: 20px; height: 10px; border: 1.5px solid #0f172a; border-radius: 3px; position: relative; display: inline-block; &::after { content: ''; position: absolute; inset: 1.5px; background: #22c55e; border-radius: 1px; } }
  &__appbar {
    padding: 12px 18px 14px; color: #fff; flex-shrink: 0;
    &--grad { background: var(--zg-gradient-primary); }
    &--green { background: linear-gradient(135deg, #10b981, #0d9488); }
    &--dark { background: linear-gradient(135deg, #1e293b, #312e81); }
  }
  &__apptitle { font-size: 17px; font-weight: 700; letter-spacing: 0.3px; }
  &__appsub { font-size: 11px; opacity: 0.85; margin-top: 3px; }
  &__body { flex: 1; overflow-y: auto; padding: 12px 12px 14px; display: flex; flex-direction: column; gap: 10px; scrollbar-width: thin; }
  &__tabbar {
    height: 54px; flex-shrink: 0; display: flex; background: #fff; border-top: 1px solid #e2e8f0;
  }
  &__tab {
    flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
    font-size: 10.5px; color: #94a3b8; cursor: pointer;
    &.is-active { color: #6366f1; font-weight: 600; }
    &:hover { color: #6366f1; }
  }
}

.zg-mstats {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
  &--4 { grid-template-columns: repeat(4, 1fr); }
}
.zg-mstat {
  background: #fff; border: 1px solid #eef2f7; border-radius: 10px; padding: 9px 6px; text-align: center;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  b { display: block; font-size: 17px; font-weight: 800; color: #4338ca; font-family: var(--zg-font-mono, monospace); }
  span { font-size: 10.5px; color: #64748b; }
}
.zg-mtabs {
  display: flex; gap: 6px;
  button {
    flex: 1; padding: 7px 4px; border-radius: 8px; border: 1px solid #e2e8f0; background: #fff;
    font-size: 11.5px; color: #64748b; cursor: pointer; transition: all 0.18s ease;
    &.is-active { background: #eef2ff; border-color: #a5b4fc; color: #4338ca; font-weight: 600; }
  }
}
.zg-mcard {
  background: #fff; border: 1px solid #eef2f7; border-radius: 12px; padding: 11px 12px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  &__top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  &__title { font-size: 13px; font-weight: 600; color: #1e293b; }
  &__more { font-size: 11px; color: #94a3b8; }
  &__meta {
    margin-top: 7px; display: flex; flex-direction: column; gap: 4px;
    div { display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #64748b; line-height: 1.5; }
  }
  &__actions { display: flex; justify-content: flex-end; gap: 6px; margin-top: 9px; }
}
.zg-mempty { text-align: center; padding: 16px 0; font-size: 12px; color: #94a3b8; }
.zg-mlist {
  margin-top: 6px;
  &__row {
    display: flex; align-items: center; justify-content: space-between; gap: 8px;
    padding: 8px 0; border-bottom: 1px dashed #eef2f7; font-size: 12px; color: #475569;
    &:last-child { border-bottom: none; }
    small { display: block; font-size: 10.5px; color: #94a3b8; margin-top: 2px; }
    b { font-size: 11px; white-space: nowrap; }
    b.ok { color: #059669; }
    b.warn { color: #d97706; }
  }
}
.zg-steps { margin-top: 10px; display: flex; flex-direction: column; gap: 7px; }
.zg-step {
  display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: #94a3b8;
  &__dot {
    width: 18px; height: 18px; border-radius: 50%; display: grid; place-items: center;
    font-size: 10px; background: #e2e8f0; color: #64748b; flex-shrink: 0;
  }
  &.is-done { color: #475569; .zg-step__dot { background: #10b981; color: #fff; } }
  &.is-current { color: #4338ca; font-weight: 600; .zg-step__dot { background: #6366f1; color: #fff; box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2); } }
}
.zg-mform {
  display: flex; flex-direction: column; gap: 6px;
  label { font-size: 11.5px; color: #64748b; margin-top: 4px; }
}
.zg-mbill {
  margin-top: 8px; display: flex; flex-direction: column; gap: 6px;
  div { display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }
  b { color: #1e293b; font-weight: 600; }
  &__total { padding-top: 7px; border-top: 1px solid #eef2f7; b { color: #dc2626; font-size: 15px; font-weight: 800; } }
}
.zg-mapprove {
  padding: 9px 0; border-bottom: 1px dashed #eef2f7;
  &:last-child { border-bottom: none; }
  &__title { font-size: 12.5px; color: #1e293b; font-weight: 500; line-height: 1.5; }
  &__meta { font-size: 11px; color: #94a3b8; margin-top: 3px; }
  &__btns { display: flex; justify-content: flex-end; gap: 6px; margin-top: 7px; }
}
.zg-mgrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; }
.zg-mgrid__btn {
  display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 10px 4px;
  border-radius: 10px; border: 1px solid #e2e8f0; background: #f8fafc; cursor: pointer;
  font-size: 11px; color: #475569; transition: all 0.18s ease;
  .el-icon { color: #6366f1; }
  &:hover { background: #eef2ff; border-color: #a5b4fc; color: #4338ca; }
}

.zg-mflow {
  display: flex; flex-direction: column; gap: 8px; margin-top: 8px;
  label { font-size: 11.5px; color: #64748b; }
  &__obj { font-size: 12px; color: #334155; background: #f8fafc; border-radius: 8px; padding: 6px 8px; }
  &__due {
    display: flex; align-items: center; gap: 5px; font-size: 11px; color: #475569;
    background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 7px; padding: 5px 8px;
    &.is-over { color: #b91c1c; background: #fef2f2; border-color: #fecaca; font-weight: 600; }
  }
}
.zg-moverdue { color: #dc2626 !important; font-weight: 600; }
.zg-mscan-entry { display: flex; flex-direction: column; gap: 6px; }
.zg-mscan-hint { font-size: 10.5px; color: #94a3b8; line-height: 1.6; }
.zg-mscanok {
  display: flex; flex-direction: column; gap: 3px; padding: 9px 10px; border-radius: 9px;
  border: 1px solid #a7f3d0; background: #ecfdf5;
  &__top { display: flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 700; color: #047857; }
  &__no { font-size: 14px; font-weight: 800; color: #065f46; font-family: ui-monospace, monospace; letter-spacing: 0.4px; }
  &__meta { font-size: 11px; color: #059669; }
  .el-button { align-self: flex-start; padding-left: 0; }
}
/* 扫码取景框（覆盖手机屏幕） */
.zg-scan {
  position: absolute; inset: 0; z-index: 30; background: #0b1220; color: #f8fafc;
  display: flex; flex-direction: column; padding: 46px 18px 22px;
  &__bar { display: flex; align-items: center; justify-content: space-between; font-size: 14px; font-weight: 700; margin-bottom: 12px; }
  &__cancel { background: rgba(255, 255, 255, 0.14); border: none; color: #f8fafc; font-size: 11.5px; padding: 4px 10px; border-radius: 6px; cursor: pointer; }
  &__view { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; }
  &__frame {
    position: relative; width: 196px; height: 196px; border-radius: 12px;
    background: rgba(255, 255, 255, 0.05); overflow: hidden;
  }
  &__corner {
    position: absolute; width: 22px; height: 22px; border: 3px solid #818cf8;
    &.tl { top: 0; left: 0; border-right: none; border-bottom: none; border-radius: 8px 0 0 0; }
    &.tr { top: 0; right: 0; border-left: none; border-bottom: none; border-radius: 0 8px 0 0; }
    &.bl { bottom: 0; left: 0; border-right: none; border-top: none; border-radius: 0 0 0 8px; }
    &.br { bottom: 0; right: 0; border-left: none; border-top: none; border-radius: 0 0 8px 0; }
  }
  &__line {
    position: absolute; left: 10px; right: 10px; height: 2px;
    background: linear-gradient(90deg, transparent, #a5b4fc, transparent);
    box-shadow: 0 0 10px #818cf8; animation: zg-scanline 1.9s ease-in-out infinite;
  }
  &__msg { font-size: 11.5px; color: #cbd5e1; text-align: center; line-height: 1.6; padding: 0 10px; &.is-err { color: #fca5a5; } }
  &__acts { display: flex; flex-direction: column; gap: 8px; margin-top: 10px; }
  &__filebtn {
    display: block; text-align: center; padding: 9px 10px; border-radius: 9px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; font-size: 12.5px; font-weight: 600; cursor: pointer;
  }
  &__file { display: none; }
  &__sim { padding: 8px 10px; border-radius: 9px; border: 1px solid rgba(148, 163, 184, 0.5); background: transparent; color: #cbd5e1; font-size: 11.5px; cursor: pointer; }
  &__tip { margin-top: 10px; font-size: 10.5px; color: #94a3b8; line-height: 1.6; }
}
@keyframes zg-scanline {
  0% { top: 10px; }
  50% { top: 184px; }
  100% { top: 10px; }
}
.zg-mloc { background: #f8fafc; border-radius: 8px; padding: 8px 9px; font-size: 11.5px; color: #334155; display: flex; flex-direction: column; gap: 4px; }
.zg-mphoto {
  display: block;
  border: 1px dashed #cbd5e1; border-radius: 8px; padding: 14px 8px; text-align: center; font-size: 11.5px; color: #94a3b8; cursor: pointer;
  &.is-on { border-color: #10b981; background: #ecfdf5; color: #047857; }
  &__input { display: none; }
}
.zg-mexif {
  background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 7px 9px;
  font-size: 11px; color: #475569; line-height: 1.65; display: flex; flex-direction: column; gap: 2px;
  &.is-warn { background: #fffbeb; border-color: #fde68a; color: #92400e; }
  &__chk { margin-top: 2px; font-weight: 600; color: #059669; &.bad { color: #dc2626; } }
}
.zg-mregbar { display: flex; justify-content: flex-end; margin-top: 4px; }
.zg-mreg {
  margin-top: 6px; padding-top: 8px; border-top: 1px dashed #e2e8f0;
  display: flex; flex-direction: column; gap: 6px;
}

.zg-mloginlbl { font-size: 10.5px; color: #94a3b8; margin-bottom: 5px; }
.zg-mbanned { margin-top: 6px; font-size: 11px; color: #b91c1c; background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 5px 8px; }

@media (max-width: 1180px) {
  .zg-mobile__stage { grid-template-columns: 1fr; justify-items: center; }
  .zg-mobile__side { width: 100%; max-width: 400px; }
}
</style>
