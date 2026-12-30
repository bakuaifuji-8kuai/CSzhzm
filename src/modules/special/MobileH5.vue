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

        <!-- 施工端（二维板实施 · 老年机简易版：大字大按钮 · 三步走） -->
        <template v-else-if="role === 'construct'">
          <div class="zg-phone__appbar zg-phone__appbar--grad">
            <div class="zg-phone__apptitle">二维板施工</div>
            <div class="zg-phone__appsub">{{ cWorker?.name || '工人' }} · {{ cTeam?.name || '施工队' }} · {{ cWorker?.account || '-' }}</div>
          </div>
          <div class="zg-phone__body zg-ez">
            <!-- 账号（演示切换；施工过程中隐藏，给老年机留出更大操作区） -->
            <div v-if="!cFlow.open" class="zg-ez-card zg-ez-card--login">
              <div class="zg-ez-lbl">当前施工账号（一人一号）</div>
              <el-select v-model="cWorkerId" size="large" style="width: 100%" placeholder="选择登录账号">
                <el-option
                  v-for="w in plateState.workers"
                  :key="w.id"
                  :label="`${w.name} · ${getTeam(w.teamId)?.name || ''}${isWorkerActive(w) ? '' : '（' + (w.status === '停用' ? '已停用' : '已过期') + '）'}`"
                  :value="w.id"
                  :disabled="!isWorkerActive(w)"
                />
              </el-select>
              <div v-if="!cWorkerActive" class="zg-ez-banned">账号已停用或过期，不能施工，请联系管理员</div>
              <div class="zg-ez-regbar">
                <el-button link type="primary" size="small" @click="cRegOpen = !cRegOpen">{{ cRegOpen ? '收起注册' : '新工人？点这里用邀请码注册' }}</el-button>
              </div>
              <div v-if="cRegOpen" class="zg-ez-reg">
                <el-input v-model="cReg.code" size="large" placeholder="邀请码（如 ZG8899）" />
                <el-input v-model="cReg.name" size="large" placeholder="姓名" />
                <el-input v-model="cReg.phone" size="large" placeholder="手机号（登录账号）" />
                <el-button type="primary" size="large" style="width: 100%" @click="cRegister">注册</el-button>
              </div>
            </div>

            <!-- ============ 作业流程（三步：位置采集 → 挂设备 → 检查提交） ============ -->
            <template v-if="cFlow.open">
              <!-- 提交成功 -->
              <div v-if="cFlow.done" class="zg-ez-card zg-ez-done">
                <div class="zg-ez-done__ico">✓</div>
                <div class="zg-ez-done__t">{{ cFlow.mode === 'rectify' ? '整改已提交' : '提交成功' }}</div>
                <div class="zg-ez-done__no">{{ cFlow.plateNo }}</div>
                <div class="zg-ez-done__st">{{ cFlow.resultText }}</div>
                <div class="zg-ez-tl">
                  <div class="zg-ez-tl__row is-on"><i>✓</i><span>施工班组提交{{ cFlow.mode === 'rectify' ? '整改' : '移交' }}</span></div>
                  <div class="zg-ez-tl__row"><i></i><span>监理 / 甲方抽查</span></div>
                  <div class="zg-ez-tl__row"><i></i><span>运维现场确认位置</span></div>
                  <div class="zg-ez-tl__row"><i></i><span>照明管理中心验收</span></div>
                </div>
                <button class="zg-ez-btn zg-ez-btn--primary" @click="cCloseFlow">返回任务列表</button>
              </div>

              <!-- 流程步骤 -->
              <template v-else>
                <div class="zg-ez-card zg-ez-head">
                  <div class="zg-ez-head__row">
                    <div>
                      <div class="zg-ez-head__title">{{ cFlowTitle }}</div>
                      <div class="zg-ez-head__sub">{{ cFlow.mode === 'rectify' ? '整改重报 · ' + cFlow.targetNo : (cWo?.woNo || '') + ' · ' + (cWo?.type || '') }}</div>
                    </div>
                    <button class="zg-ez-back" @click="cCloseFlow">返回</button>
                  </div>
                  <div class="zg-ez-steps">
                    <div v-for="(s, i) in cSteps" :key="s.key" class="zg-ez-step" :class="{ 'is-on': cStep === i, 'is-done': cStepDone(s.key) }" @click="cGotoStep(i)">
                      <b>{{ cStepDone(s.key) && cStep !== i ? '✓' : i + 1 }}</b>
                      <span>{{ s.name }}</span>
                    </div>
                  </div>
                  <div v-if="cWo && cFlow.mode !== 'rectify'" class="zg-ez-due" :class="{ 'is-over': taskDeadlineState(cWo).overdue }">
                    完成期限 {{ cWo.deadline }} · {{ taskDeadlineState(cWo).text }}
                  </div>
                  <div v-if="cFlow.mode === 'rectify'" class="zg-ez-due is-over">驳回原因：{{ cFlow.reason }}</div>
                </div>

                <!-- ① 位置采集 -->
                <template v-if="cStepKey === 'pos'">
                  <div class="zg-ez-card">
                    <div class="zg-ez-sec">第 1 步：扫二维码板</div>
                    <template v-if="cFlow.plateNo">
                      <div class="zg-ez-ok">
                        <b>✓ 已识别二维码板</b>
                        <span class="zg-ez-ok__no">{{ cFlow.plateNo }}</span>
                      </div>
                      <button v-if="cFlow.mode !== 'rectify'" class="zg-ez-link" @click="cOpenScan">扫错了？重新扫码</button>
                    </template>
                    <template v-else>
                      <button class="zg-ez-btn zg-ez-btn--primary" @click="cOpenScan">点这里 扫二维码板</button>
                      <div class="zg-ez-hint">对准二维码板拍照，或点「模拟扫码」</div>
                    </template>
                  </div>

                  <div class="zg-ez-card">
                    <div class="zg-ez-sec">第 2 步：获取定位</div>
                    <template v-if="cFlow.lng">
                      <div class="zg-ez-loc" :class="'is-' + cFlow.grade">
                        <b>{{ cFlow.grade === 'B' ? '定位成功' : cFlow.grade === 'C' ? '定位一般（待复测）' : '定位不准，请重试' }} · {{ cFlow.grade }} 级</b>
                        <span>精度 {{ cFlow.accuracy }} 米 · {{ cFlow.grade === 'B' ? '可以提交' : cFlow.grade === 'C' ? '可以提交，标记待复测' : '不能提交，请走到空旷处' }}</span>
                        <span class="zg-ez-loc__xy">{{ cFlow.lng.toFixed(5) }}, {{ cFlow.lat.toFixed(5) }}</span>
                      </div>
                      <button class="zg-ez-btn" @click="cLocate">重新定位</button>
                    </template>
                    <template v-else>
                      <button class="zg-ez-btn zg-ez-btn--primary" @click="cLocate">点这里 获取定位</button>
                      <div class="zg-ez-hint">系统自动定位，不用手填经纬度</div>
                    </template>
                  </div>

                  <div class="zg-ez-card">
                    <div class="zg-ez-sec">第 3 步：选所在道路 <em>必选</em></div>
                    <div v-if="cNearSuggest.length" class="zg-ez-suggest">
                      <div v-for="r in cNearSuggest" :key="r.id" class="zg-ez-suggest__row">
                        <span>定位附近：<b>{{ r.name }}</b><em v-if="r.kind === 'viaduct'" class="zg-ez-kind">高架</em></span>
                        <button class="zg-ez-btn zg-ez-btn--mini" @click="cPickRoad(r.id)">采用</button>
                      </div>
                    </div>
                    <template v-for="g in cRoadGroups" :key="g.key">
                      <div class="zg-ez-roadgrp">
                        <span class="zg-ez-roadgrp__t">{{ g.label }}</span>
                        <em>{{ g.hint }}</em>
                      </div>
                      <div class="zg-ez-grid">
                        <button v-for="r in g.roads" :key="r.id" class="zg-ez-opt" :class="{ 'is-on': cFlow.roadId === r.id }" @click="cPickRoad(r.id)">
                          {{ r.name }}<em v-if="r.kind === 'viaduct'" class="zg-ez-kind">高架</em>
                        </button>
                      </div>
                    </template>
                    <div v-if="cRoadMismatch" class="zg-ez-err">定位与所选道路不一致（离{{ cRoadName }} {{ cRoadDist }} 米），请核对道路或重新定位</div>
                  </div>

                  <div class="zg-ez-card">
                    <div class="zg-ez-sec">第 4 步：选道路侧 <em>必选</em></div>
                    <div class="zg-ez-grid zg-ez-grid--3">
                      <button v-for="s in ROAD_SIDES" :key="s" class="zg-ez-opt" :class="{ 'is-on': cFlow.roadSide === s }" @click="cFlow.roadSide = s">{{ s }}</button>
                    </div>
                  </div>

                  <div class="zg-ez-card">
                    <div class="zg-ez-sec">第 5 步：拍全景照片 <em>必拍</em></div>
                    <label class="zg-ez-btn zg-ez-btn--photo" :class="{ 'is-ok': !!cFlow.photo }">
                      <input type="file" accept="image/*" capture="environment" class="zg-ez-file" @change="cPhotoFile" />
                      <template v-if="!cFlow.photo">点这里 拍照（周边环境 + 道路全景）</template>
                      <template v-else>✓ 已拍照：{{ cFlow.photo.name }}（点这里重拍）</template>
                    </label>
                    <div v-if="cFlow.photo && cFlow.photo.exif" class="zg-ez-exif">
                      <div>拍摄时间：{{ cFlow.photo.exif.time || '—' }}</div>
                      <div>照片定位：{{ cFlow.photo.exif.lng != null ? cFlow.photo.exif.lng.toFixed(5) + ', ' + cFlow.photo.exif.lat.toFixed(5) : '—' }}</div>
                      <div v-if="cFlow.exifMsg" class="zg-ez-exif__chk" :class="{ bad: cFlow.exifBad }">{{ cFlow.exifMsg }}</div>
                    </div>
                    <div v-else-if="cFlow.photo" class="zg-ez-hint">这张照片没有定位信息（不影响提交，验收时会看上报位置）</div>
                  </div>

                  <div class="zg-ez-card zg-ez-card--optional">
                    <div class="zg-ez-sec">选填：桩号 / 位置描述（不填也能提交）</div>
                    <el-input v-model="cFlow.stakeNo" size="large" placeholder="桩号，如 K0+120（可不填）" />
                    <el-input v-model="cFlow.desc" size="large" placeholder="位置描述，如 公交站台东侧（可不填）" style="margin-top: 8px" />
                    <div v-if="cFlow.stakeNo && !cStakeOk" class="zg-ez-err">桩号格式不对，应像 K0+120</div>
                  </div>
                </template>

                <!-- ② 设备挂接（信息采集任务：灯杆拍照 OCR 识别出厂编号；灯具/控制器扫二维码；扫不出可手工输入） -->
                <template v-else-if="cStepKey === 'dev'">
                  <div class="zg-ez-card">
                    <div class="zg-ez-sec">现场识别设备：灯杆拍照识别编号，灯具/控制器扫二维码</div>
                    <div v-for="slot in cNeedSlots" :key="slot" class="zg-ez-dev" :class="{ 'is-ok': !!cFlow.devices[slot] }">
                      <div class="zg-ez-dev__head">
                        <b>{{ SLOT_LABEL[slot] }}</b>
                        <span>{{ slot === 'pole' ? '拍照 OCR 识别' : '扫码识别' }}</span>
                      </div>
                      <template v-if="cFlow.devices[slot]">
                        <div class="zg-ez-dev__ok">✓ {{ cFlow.devices[slot] }}</div>
                        <div v-if="cFlow.deviceInfo[slot]" class="zg-ez-dev__info">{{ cFlow.deviceInfo[slot].name }} · {{ cFlow.deviceInfo[slot].model }} · {{ cFlow.deviceInfo[slot].maker }} · 资产 {{ cFlow.deviceInfo[slot].assetCode }}</div>
                        <button class="zg-ez-link" @click="cOpenDeviceSheet(slot)">{{ slot === 'pole' ? '识别错了？重新识别' : '扫错了？重新扫码' }}</button>
                      </template>
                      <template v-else>
                        <button class="zg-ez-btn zg-ez-btn--primary" @click="cOpenDeviceSheet(slot)">{{ slot === 'pole' ? '拍照识别出厂编号（OCR）' : '扫码挂接（二维码）' }}</button>
                      </template>
                    </div>
                    <div v-if="!cNeedSlots.length" class="zg-ez-ok"><b>✓ 本任务不用挂接设备</b></div>
                    <div v-if="cNeedSlots.length" class="zg-ez-hint">扫不出来 / 识别不出时，可在弹层里手工输入编号</div>
                  </div>
                </template>

                <!-- ③ 自检移交 -->
                <template v-else>
                  <div class="zg-ez-card">
                    <div class="zg-ez-sec">提交前检查（全部打勾才能提交）</div>
                    <div v-for="(c, i) in cCheckItems" :key="i" class="zg-ez-check" :class="{ 'is-ok': c.ok }">
                      <i>{{ c.ok ? '✓' : '✗' }}</i>
                      <span>{{ c.name }}</span>
                    </div>
                  </div>
                  <div class="zg-ez-card">
                    <div class="zg-ez-sec">杆位信息</div>
                    <div class="zg-ez-kv"><span>杆位编号</span><b>{{ cFlow.plateNo || '—' }}</b></div>
                    <div class="zg-ez-kv"><span>所在道路</span><b>{{ cRoadName || '—' }}<em v-if="cRoad?.kind === 'viaduct'" class="zg-ez-kind">高架</em> {{ cFlow.roadSide }}</b></div>
                    <div class="zg-ez-kv"><span>定位</span><b>{{ cFlow.grade || '—' }} 级 · {{ cFlow.accuracy || '—' }} 米</b></div>
                    <div class="zg-ez-kv"><span>桩号</span><b>{{ cFlow.stakeNo || '未填' }}</b></div>
                    <div class="zg-ez-kv"><span>挂接设备</span><b>{{ cDevSummary }}</b></div>
                  </div>
                </template>

                <!-- 底部固定按钮条 -->
                <div class="zg-ez-foot">
                  <div v-if="cMissing.length" class="zg-ez-miss">还差：{{ cMissing.join('、') }}</div>
                  <div class="zg-ez-foot__btns">
                    <button v-if="cStep > 0" class="zg-ez-btn zg-ez-btn--ghost" @click="cStep--">上一步</button>
                    <button v-if="cStep < cSteps.length - 1" class="zg-ez-btn zg-ez-btn--primary" :disabled="!cStepValid" @click="cNextStep">下一步</button>
                    <button v-else class="zg-ez-btn zg-ez-btn--primary" :disabled="!cStepValid || cSubmitting" @click="cSubmit">{{ cSubmitting ? '正在提交…' : (cFlow.mode === 'rectify' ? '确认提交整改' : '确认提交') }}</button>
                  </div>
                </div>
              </template>
            </template>

            <!-- ============ 任务列表 ============ -->
            <template v-else>
              <!-- 整改任务 -->
              <template v-if="cRectList.length">
                <div class="zg-ez-sec zg-ez-sec--out">要整改的（{{ cRectList.length }}）</div>
                <div v-for="r in cRectList" :key="r.id" class="zg-ez-card zg-ez-rect">
                  <div class="zg-ez-rect__top">
                    <b>{{ r.targetNo }}</b>
                    <span>{{ r.roadName || '—' }}</span>
                  </div>
                  <div class="zg-ez-rect__reason">驳回原因：{{ r.reason }}</div>
                  <button class="zg-ez-btn zg-ez-btn--danger" :disabled="!cWorkerActive" @click="openRectifyFlow(r)">去整改</button>
                </div>
              </template>

              <div class="zg-ez-sec zg-ez-sec--out">我的任务（{{ cMyWos.length }}）</div>
              <div v-if="!cMyWos.length" class="zg-ez-empty">暂时没有任务</div>
              <div v-for="w in cMyWos" :key="w.id" class="zg-ez-card zg-ez-task">
                <div class="zg-ez-task__top">
                  <div class="zg-ez-task__name">{{ w.type }}任务</div>
                  <span class="zg-ez-task__tag" :class="'is-' + taskDeadlineState(w).tone">{{ taskDeadlineState(w).text }}</span>
                </div>
                <div class="zg-ez-task__meta">{{ w.woNo }} · 完成期限 {{ w.deadline }}</div>
                <div class="zg-ez-task__prog">已交 <b>{{ w.doneQty }}</b> / {{ w.planQty }} {{ w.type === '立杆' ? '根' : w.type === '装板' ? '块' : '个' }}</div>
                <div class="zg-ez-task__btns">
                  <button v-if="w.doneQty < w.planQty" class="zg-ez-btn zg-ez-btn--primary" :disabled="!cWorkerActive" @click="openWoFlow(w)">
                    {{ w.doneQty > 0 ? '继续施工（还剩 ' + (w.planQty - w.doneQty) + '）' : '开始施工' }}
                  </button>
                  <button v-else class="zg-ez-btn" disabled>已全部提交，等待验收</button>
                </div>
              </div>
              <div v-if="!cWorkerActive && cWorker" class="zg-ez-banned">当前账号已停用或过期，不能施工</div>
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

        <!-- 扫码取景框（老年机简易版：大按钮，真实识别二维码图片 / 模拟扫码） -->
        <div v-if="role === 'construct' && cScan.open" class="zg-scan">
          <div class="zg-scan__bar">
            <span>扫二维码板</span>
            <button class="zg-scan__cancel" @click="cScan.open = false">关闭</button>
          </div>
          <div class="zg-scan__view">
            <div class="zg-scan__frame">
              <span class="zg-scan__corner tl"></span>
              <span class="zg-scan__corner tr"></span>
              <span class="zg-scan__corner bl"></span>
              <span class="zg-scan__corner br"></span>
              <i class="zg-scan__line"></i>
            </div>
            <div class="zg-scan__msg" :class="{ 'is-err': cScan.isErr }">{{ cScan.msg || '把二维码板放进框里，点下面按钮' }}</div>
          </div>
          <div class="zg-scan__acts">
            <label class="zg-scan__filebtn">
              <input type="file" accept="image/*" capture="environment" class="zg-scan__file" @change="cScanFile" />
              {{ cScan.busy ? '正在识别…' : '拍照识别二维码' }}
            </label>
            <button class="zg-scan__sim" @click="cSimulateScan">模拟扫码（演示用）</button>
          </div>
          <div class="zg-scan__tip">只认本工单已发放的二维码板，一块板只能绑一个杆位</div>
        </div>

        <!-- 设备识别：物理杆体=拍照 OCR 识别出厂编号；灯具/单灯控制器=扫二维码；扫不出可手工输入 -->
        <div v-if="role === 'construct' && cDevSheet.open" class="zg-sheet zg-sheet--dev">
          <div class="zg-sheet__bar">
            <span>{{ cDevSheet.slot === 'pole' ? '识别杆体出厂编号（OCR）' : '扫' + SLOT_LABEL[cDevSheet.slot] + '二维码' }}</span>
            <button class="zg-sheet__cancel" @click="cDevSheet.open = false">关闭</button>
          </div>
          <template v-if="cDevSheet.slot === 'pole'">
            <div class="zg-sheet__tip">对准杆体铭牌拍照，自动识别出厂编号（如 PL-0005）</div>
            <div class="zg-devview zg-devview--ocr">
              <div class="zg-devview__frame">
                <i class="zg-devview__line"></i>
                <span>把铭牌放这里</span>
              </div>
            </div>
            <label class="zg-scan__filebtn">
              <input type="file" accept="image/*" capture="environment" class="zg-scan__file" @change="cDevOcrFile" />
              {{ cDevSheet.busy ? '正在识别…' : '拍照识别出厂编号' }}
            </label>
          </template>
          <template v-else>
            <div class="zg-sheet__tip">对准{{ SLOT_LABEL[cDevSheet.slot] }}上的二维码拍照识别</div>
            <div class="zg-devview">
              <div class="zg-scan__frame">
                <span class="zg-scan__corner tl"></span>
                <span class="zg-scan__corner tr"></span>
                <span class="zg-scan__corner bl"></span>
                <span class="zg-scan__corner br"></span>
                <i class="zg-scan__line"></i>
              </div>
            </div>
            <label class="zg-scan__filebtn">
              <input type="file" accept="image/*" capture="environment" class="zg-scan__file" @change="cDevQrFile" />
              {{ cDevSheet.busy ? '正在识别…' : '拍照识别设备二维码' }}
            </label>
            <button class="zg-scan__sim" @click="cDevSimScan">模拟扫码（演示用）</button>
          </template>
          <div v-if="cDevSheet.msg" class="zg-sheet__msg" :class="{ 'is-err': cDevSheet.isErr }">{{ cDevSheet.msg }}</div>
          <div class="zg-sheet__manual">
            <div class="zg-sheet__mlbl">{{ cDevSheet.slot === 'pole' ? '识别不出？手工输入出厂编号' : '扫不出？手工输入设备编码' }}</div>
            <div class="zg-sheet__mrow">
              <el-input v-model="cDevSheet.manual" size="large" :placeholder="cDevSheet.slot === 'pole' ? '如 PL-0005' : cDevSheet.slot === 'lamp' ? '如 FAC-L0005' : '如 FAC-C0005'" />
              <button class="zg-ez-btn zg-ez-btn--primary" style="width: auto; min-width: 88px; flex: none" @click="cDevManualSubmit">确定</button>
            </div>
          </div>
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
  Monitor, Warning, DocumentChecked, UserFilled, DataBoard, Camera
} from '@element-plus/icons-vue'
import {
  plateState,
  getTeam,
  getWorkOrder,
  getRoad,
  getPlate,
  interpolatePolyline,
  pointToPolylineM,
  submitPolePosition,
  submitPoleRectify,
  checkDevice,
  gradeFor,
  isWorkerActive,
  markWorkerLogin,
  registerWorkerByInvite,
  haversineM,
  taskDeadlineState,
  ROAD_SIDES,
  ROAD_KIND_GROUPS,
  SLOT_LABEL
} from '@/shared/stores/plateStore.js'

const router = useRouter()
const route = useRoute()
const Toast = ElMessage
const user = { name: '张伟' }

const roles = [
  { key: 'ops', name: '运维小程序端', icon: Monitor, desc: '面向片区运维人员的移动工作台：接收派单、现场处置、提交完成并回传结果。', features: ['待接单 / 处理中 / 已完成 工单列表', '工单接单、查看详情、提交完成', '处理时长与工单编号追溯（与 PC 工单同源）', '弱网离线补传以说明形式体现'] },
  { key: 'service', name: '服务小程序端', icon: User, desc: '面向市民与用电单位的对外服务入口：报装进度查询、故障上报、账单查询与缴纳。', features: ['我的报装进度与历史记录', '故障上报（路段 + 类型 + 描述）与办理状态跟踪', '电费账单明细与在线缴费模拟', '上报记录自动进入 PC 公众服务台账'] },
  { key: 'admin', name: '管理小程序端', icon: DataBoard, desc: '面向管理人员的移动看数与审批入口：关键指标速览、待办审批、快捷跳转。', features: ['亮灯率 / 在线率 / 待审批 / 告警 四项核心指标', '待审批事项列表，支持通过、驳回', '快捷跳转控制中心大屏、工单、告警页面', '审批结果实时更新列表状态'] },
  { key: 'construct', name: '施工小程序端', icon: Location, desc: '面向二维板施工队（老年机简易版）：大字大按钮，三步完成：位置采集 → 挂设备 → 检查提交；数据与 PC 端二维板模块同源。', features: ['老年机简易版：大字大按钮，一屏只做一件事，能点就不打字，底部固定「下一步 / 确认提交」', '位置采集：扫码识别二维码板（真实解码 / 模拟扫码）→ 定位（B 级 ≤5m 可提交 / C 级 5–15m 待复测 / D 级 >15m 拒绝重采）→ 道路（定位附近道路建议「采用」+ 定位与所选道路 50m 一致性校验）→ 道路侧五选一 → 拍全景照片（读取 EXIF）', '桩号、位置描述选填，不填也能提交', '挂设备：从本工单已签收设备里点选（杆体 / 灯具 / 控制器），型号不符、他工单、已退库、待签收、重复挂接均拦截', '检查提交：5 项自检全绿才可提交，提交后显示杆位编号与「初采待确认」流转进度', '整改任务：驳回后按整改单重新定位 / 选道路 / 拍照片重报 → 待复验'] }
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

// ---------- 施工端（二维板实施 · 老年机简易版：大字大按钮 · 三步走） ----------
// 外部施工人员账号：一人一号；只有「启用且在有效期内」的账号可选/可作业
const cWorkerId = ref((plateState.workers.find((w) => isWorkerActive(w)) || plateState.workers[0] || {}).id || '')
const cWorker = computed(() => plateState.workers.find((w) => w.id === cWorkerId.value))
const cWorkerActive = computed(() => isWorkerActive(cWorker.value))
const cTeam = computed(() => getTeam(cWorker.value?.teamId) || {})
watch(cWorkerId, (id) => {
  if (id && isWorkerActive(plateState.workers.find((w) => w.id === id))) markWorkerLogin(id)
  cCloseFlow()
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

// 我的任务（本队未完成工单）+ 待整改
const cMyWos = computed(() => plateState.workOrders.filter((w) => w.teamId === cWorker.value?.teamId && w.status !== '已通过'))
const cRectList = computed(() => plateState.rectifications.filter((r) => r.status === '待整改' && getWorkOrder(r.woId)?.teamId === cWorker.value?.teamId))

// 作业流程状态
const cFlow = reactive({
  open: false, mode: 'new', done: false,
  woId: '', plateNo: '', rectifyId: '', targetNo: '', reason: '',
  roadId: '', roadSide: '', stakeNo: '', desc: '',
  lng: null, lat: null, accuracy: null, grade: '',
  photo: null, exifMsg: '', exifBad: false,
  devices: { pole: '', lamp: '', ctrl: '' },
  deviceInfo: { pole: null, lamp: null, ctrl: null },
  resultText: ''
})
const cStep = ref(0)
const cSubmitting = ref(false)
const cWo = computed(() => (cFlow.woId ? getWorkOrder(cFlow.woId) : null))
const cFlowTitle = computed(() => (cFlow.mode === 'rectify' ? '整改重报' : cWo.value ? cWo.value.type + '施工' : '施工'))
const cNeedSlots = computed(() => {
  if (cFlow.mode === 'rectify') return [] // 整改重报只重新采集位置与照片，设备沿用原挂接
  return cWo.value?.type === '信息采集' ? ['pole', 'lamp', 'ctrl'] : []
})
const cSteps = computed(() => {
  if (cFlow.mode === 'rectify') return [{ key: 'pos', name: '位置重采' }, { key: 'submit', name: '检查提交' }]
  return cNeedSlots.value.length
    ? [{ key: 'pos', name: '位置采集' }, { key: 'dev', name: '挂设备' }, { key: 'submit', name: '检查提交' }]
    : [{ key: 'pos', name: '位置采集' }, { key: 'submit', name: '检查提交' }]
})
const cStepKey = computed(() => cSteps.value[cStep.value]?.key || 'pos')

// 道路相关
const cRoad = computed(() => (cFlow.roadId ? getRoad(cFlow.roadId) : null))
const cRoadName = computed(() => cRoad.value?.name || '')
// 选路按层级分组：地面道路 / 高架·桥梁
const cRoadGroups = computed(() =>
  ROAD_KIND_GROUPS.map((g) => ({ ...g, roads: plateState.roads.filter((r) => (r.kind || 'ground') === g.key) })).filter((g) => g.roads.length)
)
// 附近道路建议：最近一条 + 另一层级最近一条（高架与地面同线时两条都给，避免高架被地面顶替）
const cNearSuggest = computed(() => {
  if (cFlow.lng == null) return []
  const buf = plateState.config.corridorBuffer
  const list = plateState.roads
    .map((r) => ({ road: r, dist: pointToPolylineM(cFlow.lng, cFlow.lat, r.points) }))
    .filter((x) => x.dist <= buf)
    .sort((a, b) => a.dist - b.dist)
  if (!list.length) return []
  const firstKind = list[0].road.kind || 'ground'
  const other = list.find((x) => (x.road.kind || 'ground') !== firstKind)
  return (other ? [list[0], other] : [list[0]]).map((x) => x.road).filter((r) => r.id !== cFlow.roadId)
})
const cRoadDist = computed(() => {
  if (cFlow.lng == null || !cRoad.value) return 0
  return Math.round(pointToPolylineM(cFlow.lng, cFlow.lat, cRoad.value.points))
})
const cRoadMismatch = computed(() => cFlow.lng != null && !!cRoad.value && cRoadDist.value > plateState.config.corridorBuffer)
const cStakeOk = computed(() => !String(cFlow.stakeNo || '').trim() || /^K\d+\+\d{3}(\.\d)?$/.test(String(cFlow.stakeNo).trim()))
const cDevSummary = computed(() => {
  const arr = Object.values(cFlow.devices).filter(Boolean)
  return arr.length ? arr.join(' / ') : '—'
})

function resetFlow() {
  Object.assign(cFlow, {
    open: false, mode: 'new', done: false,
    woId: '', plateNo: '', rectifyId: '', targetNo: '', reason: '',
    roadId: '', roadSide: '', stakeNo: '', desc: '',
    lng: null, lat: null, accuracy: null, grade: '',
    photo: null, exifMsg: '', exifBad: false,
    devices: { pole: '', lamp: '', ctrl: '' },
    deviceInfo: { pole: null, lamp: null, ctrl: null },
    resultText: ''
  })
  cStep.value = 0
  cSubmitting.value = false
  Object.assign(cScan, { open: false, msg: '', isErr: false, busy: false })
  cDevSheet.open = false
}
function cCloseFlow() {
  resetFlow()
}
function openWoFlow(w) {
  resetFlow()
  cFlow.open = true
  cFlow.mode = 'new'
  cFlow.woId = w.id
  cStep.value = 0
}
function openRectifyFlow(r) {
  resetFlow()
  cFlow.open = true
  cFlow.mode = 'rectify'
  cFlow.woId = r.woId
  cFlow.rectifyId = r.id
  cFlow.targetNo = r.targetNo
  cFlow.plateNo = r.targetNo
  cFlow.reason = r.reason
  cFlow.roadId = r.roadId || ''
  cStep.value = 0
}

// 定位：按所选道路折线取点模拟（未选道路则随机一条道路，并给出「定位附近道路」建议）；精度随机落入 B/C/D 三档
function cLocate() {
  const roads = plateState.roads
  if (!roads.length) return Toast.warning('暂无道路数据')
  const anchor = cRoad.value || roads[Math.floor(Math.random() * roads.length)]
  const t = 0.15 + Math.random() * 0.7
  const [blng, blat] = interpolatePolyline(anchor.points, t)
  const jlng = (Math.random() - 0.5) * 0.00002
  const jlat = (Math.random() - 0.5) * 0.00002
  const lng = Number((blng + jlng).toFixed(6))
  const lat = Number((blat + jlat).toFixed(6))
  const r = Math.random()
  const accuracy = r < 0.55 ? Number((2.2 + Math.random() * 2.8).toFixed(1)) : r < 0.85 ? Number((5.5 + Math.random() * 8.5).toFixed(1)) : Number((15.5 + Math.random() * 6.5).toFixed(1))
  cFlow.lng = lng
  cFlow.lat = lat
  cFlow.accuracy = accuracy
  cFlow.grade = gradeFor(accuracy)
  cExifCheck()
}
function cPickRoad(id) {
  cFlow.roadId = id
}

// 拍照留证：真实上传图片并用 exifr 读取 EXIF（拍摄时间 / GPS / 精度 / 设备 / 分辨率）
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
      exifr.parse ? exifr.parse(file, ['DateTimeOriginal', 'CreateDate', 'Make', 'Model', 'ExifImageWidth', 'ExifImageHeight', 'ImageWidth', 'ImageHeight', 'GPSHPositioningError', 'GPSAltitude']).catch(() => null) : Promise.resolve(null)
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
        msg = `照片拍摄时间与现在相差 ${Math.round(diffMin)} 分钟（超过 10 分钟），验收会标红`
      }
    }
  }
  if (ex.lng != null && cFlow.lng != null) {
    const d = haversineM(ex.lng, ex.lat, cFlow.lng, cFlow.lat)
    if (d > 30) {
      bad = true
      msg = `照片位置与上报位置相差 ${Math.round(d)} 米（超过 30 米），疑似旧照片，验收会标红`
    } else if (!bad) {
      msg = `照片位置和上报位置一致（差 ${Math.round(d)} 米）`
    }
  }
  cFlow.exifMsg = msg
  cFlow.exifBad = bad
}

// ---------- 扫码识别二维板（真实解码二维码图片 / 模拟扫码） ----------
const cScan = reactive({ open: false, msg: '', isErr: false, busy: false })
function cOpenScan() {
  Object.assign(cScan, { open: true, msg: '', isErr: false, busy: false })
}
function cApplyScan(raw) {
  const code = String(raw || '').trim().toUpperCase()
  if (!code) {
    Object.assign(cScan, { msg: '没有识别到二维码，请再试一次', isErr: true })
    return false
  }
  const plate = getPlate(code)
  if (!plate) {
    Object.assign(cScan, { msg: `这不是二维板二维码（${code}）`, isErr: true })
    return false
  }
  if (cFlow.mode === 'rectify') {
    if (plate.plateNo !== cFlow.targetNo) {
      Object.assign(cScan, { msg: `要扫整改单上的板：${cFlow.targetNo}`, isErr: true })
      return false
    }
  } else {
    if (plate.status !== '已发放') {
      Object.assign(cScan, { msg: `这块板不能用（${plate.status}）`, isErr: true })
      return false
    }
    if (plate.issuedTo !== cWorker.value?.teamId) {
      Object.assign(cScan, { msg: '这块板不是发给本施工队的', isErr: true })
      return false
    }
    if (plate.issuedWo && cFlow.woId && plate.issuedWo !== cFlow.woId) {
      Object.assign(cScan, { msg: `这块板是工单 ${plate.issuedWo} 的，不是当前工单的`, isErr: true })
      return false
    }
  }
  cFlow.plateNo = plate.plateNo
  Object.assign(cScan, { open: false, msg: '', isErr: false, busy: false })
  Toast.success(`扫码成功：${plate.plateNo}`)
  return true
}
function cSimulateScan() {
  if (cFlow.mode === 'rectify') {
    cApplyScan(cFlow.targetNo)
    return
  }
  const plate = plateState.plates.find((p) => p.status === '已发放' && p.issuedTo === cWorker.value?.teamId && (!p.issuedWo || !cFlow.woId || p.issuedWo === cFlow.woId))
  if (!plate) {
    Object.assign(cScan, { msg: '没有可用的二维码板，请联系照明公司发放', isErr: true })
    return
  }
  cApplyScan(plate.plateNo)
}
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
      Object.assign(cScan, { busy: false, msg: '没有识别到二维码，请对准再拍一次', isErr: true })
      return
    }
    cScan.busy = false
    cApplyScan(res.data)
  } catch (err) {
    Object.assign(cScan, { busy: false, msg: '识别失败，请再拍一次', isErr: true })
  } finally {
    e.target.value = ''
  }
}

// ---------- 设备挂接（信息采集任务：物理杆体=拍照 OCR 识别出厂编号；灯具/单灯控制器=扫二维码；扫不出可手工输入） ----------
const cDevSheet = reactive({ open: false, slot: '', msg: '', isErr: false, busy: false, manual: '' })
function cOpenDeviceSheet(slot) {
  Object.assign(cDevSheet, { open: true, slot, msg: '', isErr: false, busy: false, manual: '' })
}
/** 取一个可用（已出库且未挂接）的同类设备编码，用于演示「模拟扫码 / 拍照 OCR」 */
function cNextFreeDevice(slot) {
  const d = plateState.devicePool.find((x) => x.type === slot && x.status === '已出库' && !x.boundPoleId)
  return d ? d.code : ''
}
/** 校验并挂接（扫码 / OCR / 手工输入 共用） */
function cApplyDeviceCode(slot, raw) {
  const code = String(raw || '').trim().toUpperCase()
  if (!code) {
    Object.assign(cDevSheet, { msg: '没有拿到设备编号，请重试或手工输入', isErr: true, busy: false })
    return false
  }
  const r = checkDevice({ code, excludePoleId: 'PO-' + cFlow.plateNo })
  if (!r.ok) {
    Object.assign(cDevSheet, { msg: r.msg, isErr: true, busy: false })
    return false
  }
  if (r.device.type !== slot) {
    Object.assign(cDevSheet, { msg: `${r.device.code} 是${SLOT_LABEL[r.device.type]}，不是${SLOT_LABEL[slot]}，请重新识别${SLOT_LABEL[slot]}`, isErr: true, busy: false })
    return false
  }
  cFlow.devices[slot] = r.device.code
  cFlow.deviceInfo[slot] = { name: r.device.name, model: r.device.model, maker: r.device.maker, assetCode: r.device.assetCode }
  Object.assign(cDevSheet, { open: false, msg: '', isErr: false, busy: false, manual: '' })
  Toast.success(`识别成功：${r.device.name} · ${r.device.model} · ${r.device.maker} · 资产 ${r.device.assetCode}`)
  return true
}
/** 灯具 / 单灯控制器：扫设备二维码（真实 jsQR 解码图片；模拟扫码取下一个已出库同类设备） */
async function cDevQrFile(e) {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  Object.assign(cDevSheet, { busy: true, msg: '正在识别二维码…', isErr: false })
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
      Object.assign(cDevSheet, { busy: false, msg: '没扫出来，请对准设备二维码重拍，或手工输入', isErr: true })
      return
    }
    cApplyDeviceCode(cDevSheet.slot, res.data)
  } catch (err) {
    Object.assign(cDevSheet, { busy: false, msg: '扫码失败，请重拍或手工输入', isErr: true })
  } finally {
    e.target.value = ''
  }
}
function cDevSimScan() {
  const code = cNextFreeDevice(cDevSheet.slot)
  if (!code) return Object.assign(cDevSheet, { msg: `没有可用的${SLOT_LABEL[cDevSheet.slot]}了`, isErr: true })
  cApplyDeviceCode(cDevSheet.slot, code)
}
/** 物理杆体（灯杆）：拍照 OCR 识别出厂编号（演示：模拟识别铭牌照片，返回一个已出库杆体编号；识别不出可手工输入） */
async function cDevOcrFile(e) {
  const file = e.target.files && e.target.files[0]
  if (!file) return
  Object.assign(cDevSheet, { busy: true, msg: '正在 OCR 识别出厂编号…', isErr: false })
  await new Promise((r) => setTimeout(r, 900))
  const code = cNextFreeDevice('pole')
  if (!code) return Object.assign(cDevSheet, { busy: false, msg: '识别失败：没有可用的杆体了，请手工输入', isErr: true })
  cApplyDeviceCode('pole', code)
  e.target.value = ''
}
function cDevManualSubmit() {
  if (!cDevSheet.manual.trim()) return Object.assign(cDevSheet, { msg: '请输入设备编号', isErr: true })
  cApplyDeviceCode(cDevSheet.slot, cDevSheet.manual)
}

// ---------- 步骤校验（大白话提示「还差：xxx」） ----------
const cMissing = computed(() => {
  const f = cFlow
  const key = cStepKey.value
  const miss = []
  if (key === 'pos') {
    if (!f.plateNo) miss.push('扫二维码板')
    if (f.lng == null) miss.push('获取定位')
    else if (f.grade === 'D') miss.push('重新定位（精度不够）')
    if (!f.roadId) miss.push('选道路')
    else if (cRoadMismatch.value) miss.push('道路不对')
    if (!f.roadSide) miss.push('选道路侧')
    if (!cStakeOk.value) miss.push('改桩号格式')
    if (!f.photo) miss.push('拍全景照片')
  } else if (key === 'dev') {
    cNeedSlots.value.forEach((s) => {
      if (!f.devices[s]) miss.push('挂接' + SLOT_LABEL[s])
    })
  } else {
    cCheckItems.value.forEach((c) => {
      if (!c.ok) miss.push(c.name)
    })
  }
  return miss
})
const cStepValid = computed(() => cMissing.value.length === 0)
const cCheckItems = computed(() => {
  const f = cFlow
  const needSlots = cNeedSlots.value
  const bound = needSlots.filter((s) => f.devices[s]).length
  const posOk = !!f.plateNo && f.lng != null && f.grade !== 'D' && !!f.roadId && !cRoadMismatch.value && !!f.roadSide && cStakeOk.value
  return [
    { name: '已扫码识别二维码板' + (f.plateNo ? '（' + f.plateNo + '）' : ''), ok: !!f.plateNo },
    ...(needSlots.length ? [{ name: `设备已挂接（${bound}/${needSlots.length}）`, ok: bound === needSlots.length }] : []),
    { name: '位置已采集（定位 + 道路 + 道路侧）', ok: posOk },
    { name: '全景照片已拍', ok: !!f.photo },
    { name: '现场没有异常', ok: true }
  ]
})
function cStepDone(key) {
  const f = cFlow
  if (key === 'pos') return !!f.plateNo && f.lng != null && f.grade !== 'D' && !!f.roadId && !cRoadMismatch.value && !!f.roadSide && cStakeOk.value && !!f.photo
  if (key === 'dev') return cNeedSlots.value.every((s) => !!f.devices[s])
  return false
}
function cNextStep() {
  if (!cStepValid.value) return Toast.warning('还差：' + cMissing.value.join('、'))
  if (cStep.value < cSteps.value.length - 1) cStep.value += 1
}
function cGotoStep(i) {
  if (i === cStep.value) return
  if (i < cStep.value || cStepValid.value) cStep.value = i
  else Toast.warning('还差：' + cMissing.value.join('、'))
}
async function cSubmit() {
  if (!cStepValid.value) return Toast.warning('还差：' + cMissing.value.join('、'))
  if (cSubmitting.value) return
  cSubmitting.value = true
  try {
    let res
    if (cFlow.mode === 'rectify') {
      res = submitPoleRectify({
        poleId: 'PO-' + cFlow.plateNo,
        workerId: cWorkerId.value,
        lng: cFlow.lng,
        lat: cFlow.lat,
        accuracy: cFlow.accuracy,
        roadId: cFlow.roadId,
        stakeNo: cFlow.stakeNo,
        roadSide: cFlow.roadSide,
        desc: cFlow.desc,
        photo: cFlow.photo
      })
    } else {
      res = submitPolePosition({
        woId: cFlow.woId,
        plateNo: cFlow.plateNo,
        workerId: cWorkerId.value,
        roadId: cFlow.roadId,
        stakeNo: cFlow.stakeNo,
        roadSide: cFlow.roadSide,
        desc: cFlow.desc,
        lng: cFlow.lng,
        lat: cFlow.lat,
        accuracy: cFlow.accuracy,
        mapAux: '',
        photo: cFlow.photo,
        devices: { ...cFlow.devices }
      })
    }
    if (!res.ok) return Toast.warning(res.msg)
    cFlow.done = true
    cFlow.resultText = res.pole.positionStatus === '待复测' ? '位置状态：初采待确认 · 待复测（定位精度一般）' : '位置状态：初采待确认'
  } finally {
    cSubmitting.value = false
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

/* ================= 施工端 · 老年机简易版（大字大按钮） ================= */
.zg-phone__body.zg-ez { padding: 10px 10px 16px; gap: 10px; font-size: 15px; }
.zg-ez-card {
  background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 12px 12px 14px;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05); display: flex; flex-direction: column; gap: 8px;
  &--login { padding: 10px 12px; gap: 6px; }
  &--optional { background: #f8fafc; }
}
.zg-ez-lbl { font-size: 12.5px; color: #64748b; }
.zg-ez-regbar { display: flex; justify-content: flex-end; }
.zg-ez-reg { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
.zg-ez-banned { font-size: 13px; color: #b91c1c; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 7px 9px; font-weight: 600; }
.zg-ez-sec {
  font-size: 15px; font-weight: 800; color: #1e293b; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  em { font-style: normal; font-size: 12px; font-weight: 700; color: #dc2626; background: #fef2f2; border-radius: 5px; padding: 1px 6px; }
  &--out { margin: 4px 2px 0; font-size: 14px; color: #475569; }
}
.zg-ez-hint { font-size: 12px; color: #94a3b8; line-height: 1.5; }
.zg-ez-btn {
  display: flex; align-items: center; justify-content: center; width: 100%; min-height: 48px;
  border-radius: 12px; border: 1.5px solid #cbd5e1; background: #fff; color: #1e293b;
  font-size: 16px; font-weight: 700; cursor: pointer; padding: 8px 10px; line-height: 1.3; text-align: center;
  transition: transform 0.1s ease, box-shadow 0.2s ease;
  &:active { transform: scale(0.98); }
  &:disabled { opacity: 0.45; cursor: not-allowed; }
  &--primary { background: linear-gradient(135deg, #4f46e5, #7c3aed); border-color: transparent; color: #fff; box-shadow: 0 6px 14px -6px rgba(79, 70, 229, 0.6); }
  &--danger { background: linear-gradient(135deg, #dc2626, #e11d48); border-color: transparent; color: #fff; box-shadow: 0 6px 14px -6px rgba(220, 38, 38, 0.55); }
  &--ghost { flex: 0 0 92px; background: #f1f5f9; border-color: #e2e8f0; color: #475569; }
  &--mini { width: auto; min-height: 36px; padding: 4px 14px; font-size: 14px; border-radius: 9px; background: #4f46e5; border-color: transparent; color: #fff; flex: none; }
  &--photo { background: #f8fafc; border-style: dashed; border-color: #94a3b8; color: #475569; font-size: 15px; &.is-ok { background: #ecfdf5; border-style: solid; border-color: #10b981; color: #047857; } }
}
.zg-ez-file { display: none; }
.zg-ez-link { background: none; border: none; color: #4f46e5; font-size: 13px; font-weight: 600; padding: 4px 0; cursor: pointer; align-self: flex-start; text-decoration: underline; }
.zg-ez-ok {
  display: flex; flex-direction: column; gap: 2px; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 9px 11px;
  b { font-size: 14px; color: #047857; }
  &__no { font-size: 20px; font-weight: 800; color: #065f46; font-family: ui-monospace, monospace; letter-spacing: 0.5px; }
}
.zg-ez-loc {
  display: flex; flex-direction: column; gap: 2px; border-radius: 10px; padding: 9px 11px; border: 1px solid #e2e8f0; background: #f8fafc;
  b { font-size: 15px; color: #1e293b; }
  span { font-size: 12.5px; color: #475569; }
  &__xy { font-family: ui-monospace, monospace; font-size: 12px !important; color: #64748b !important; }
  &.is-B { background: #ecfdf5; border-color: #a7f3d0; b { color: #047857; } }
  &.is-C { background: #fffbeb; border-color: #fde68a; b { color: #b45309; } }
  &.is-D { background: #fef2f2; border-color: #fecaca; b { color: #b91c1c; } }
}
.zg-ez-suggest {
  display: flex; flex-direction: column; gap: 6px;
  background: #eef2ff; border: 1px solid #c7d2fe; border-radius: 10px; padding: 7px 10px;
  span { font-size: 13.5px; color: #3730a3; } b { font-size: 15px; }
  &__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
}
.zg-ez-roadgrp {
  display: flex; align-items: baseline; gap: 6px; margin: 12px 0 6px;
  &__t { font-size: 14px; font-weight: 800; color: #334155; }
  em { font-style: normal; font-size: 12px; color: #94a3b8; }
}
.zg-ez-kind {
  display: inline-block; margin-left: 4px; padding: 1px 5px; border-radius: 5px; font-style: normal;
  font-size: 11px; font-weight: 800; vertical-align: 1px;
  background: #fef3c7; color: #b45309; border: 1px solid #fde68a;
}
.zg-ez-opt.is-on .zg-ez-kind { background: rgba(255, 255, 255, 0.22); color: #fff; border-color: rgba(255, 255, 255, 0.45); }
.zg-ez-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; &--3 { grid-template-columns: 1fr 1fr 1fr; } }
.zg-ez-opt {
  min-height: 46px; border-radius: 10px; border: 1.5px solid #cbd5e1; background: #fff; color: #1e293b;
  font-size: 15px; font-weight: 700; cursor: pointer; padding: 6px 4px;
  &.is-on { background: #4f46e5; border-color: #4f46e5; color: #fff; box-shadow: 0 4px 10px -4px rgba(79, 70, 229, 0.6); }
}
.zg-ez-err { font-size: 13px; font-weight: 700; color: #b91c1c; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 6px 9px; line-height: 1.5; }
.zg-ez-exif {
  background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 7px 9px; font-size: 12px; color: #475569; line-height: 1.6;
  &__chk { font-weight: 700; color: #059669; &.bad { color: #dc2626; } }
}
.zg-ez-dev {
  border: 1px solid #e2e8f0; border-radius: 12px; padding: 10px 11px; display: flex; flex-direction: column; gap: 8px;
  &.is-ok { border-color: #a7f3d0; background: #f6fef9; }
  &__head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; b { font-size: 16px; color: #1e293b; } span { font-size: 12.5px; color: #64748b; } }
  &__ok { font-size: 15px; font-weight: 800; color: #047857; font-family: ui-monospace, monospace; }
  &__info { font-size: 12.5px; color: #065f46; line-height: 1.5; font-weight: 600; }
}
.zg-ez-check {
  display: flex; align-items: center; gap: 9px; padding: 9px 10px; border-radius: 10px; background: #fef2f2; border: 1px solid #fecaca;
  i { width: 26px; height: 26px; border-radius: 50%; background: #dc2626; color: #fff; display: grid; place-items: center; font-style: normal; font-size: 15px; font-weight: 800; flex-shrink: 0; }
  span { font-size: 14px; color: #7f1d1d; font-weight: 600; line-height: 1.4; }
  &.is-ok { background: #ecfdf5; border-color: #a7f3d0; i { background: #10b981; } span { color: #065f46; } }
}
.zg-ez-kv { display: flex; justify-content: space-between; gap: 10px; padding: 6px 0; border-bottom: 1px dashed #eef2f7; font-size: 14px;
  &:last-child { border-bottom: none; }
  span { color: #64748b; flex-shrink: 0; } b { color: #1e293b; text-align: right; word-break: break-all; } }
.zg-ez-foot {
  position: sticky; bottom: -16px; margin: 4px -10px -16px; padding: 8px 10px 12px; background: rgba(248, 250, 252, 0.96);
  border-top: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 6px; z-index: 6;
  &__btns { display: flex; gap: 8px; }
}
.zg-ez-miss { font-size: 13px; font-weight: 700; color: #b91c1c; line-height: 1.4; }
.zg-ez-head {
  &__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  &__title { font-size: 18px; font-weight: 800; color: #1e293b; }
  &__sub { font-size: 12.5px; color: #64748b; margin-top: 2px; }
}
.zg-ez-back { border: 1px solid #cbd5e1; background: #fff; border-radius: 9px; padding: 7px 12px; font-size: 14px; font-weight: 700; color: #475569; cursor: pointer; }
.zg-ez-steps { display: flex; gap: 6px; }
.zg-ez-step {
  flex: 1; display: flex; align-items: center; gap: 5px; padding: 7px 6px; border-radius: 9px; background: #f1f5f9; color: #64748b; cursor: pointer;
  b { width: 22px; height: 22px; border-radius: 50%; background: #cbd5e1; color: #fff; display: grid; place-items: center; font-size: 12px; flex-shrink: 0; }
  span { font-size: 12.5px; font-weight: 700; white-space: nowrap; }
  &.is-on { background: #4f46e5; color: #fff; b { background: rgba(255, 255, 255, 0.28); } }
  &.is-done { background: #ecfdf5; color: #047857; b { background: #10b981; } }
}
.zg-ez-due {
  font-size: 12.5px; color: #475569; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 5px 9px;
  &.is-over { color: #b91c1c; background: #fef2f2; border-color: #fecaca; font-weight: 700; }
}
.zg-ez-done {
  align-items: center; text-align: center; padding: 20px 14px;
  &__ico { width: 64px; height: 64px; border-radius: 50%; background: linear-gradient(135deg, #10b981, #059669); color: #fff; font-size: 36px; font-weight: 800; display: grid; place-items: center; }
  &__t { font-size: 22px; font-weight: 800; color: #065f46; }
  &__no { font-size: 20px; font-weight: 800; color: #1e293b; font-family: ui-monospace, monospace; }
  &__st { font-size: 14px; color: #047857; font-weight: 700; }
}
.zg-ez-tl { width: 100%; display: flex; flex-direction: column; gap: 8px; margin: 8px 0 4px; text-align: left;
  &__row { display: flex; align-items: center; gap: 8px; font-size: 13.5px; color: #94a3b8;
    i { width: 20px; height: 20px; border-radius: 50%; background: #e2e8f0; color: #fff; display: grid; place-items: center; font-style: normal; font-size: 12px; flex-shrink: 0; }
    &.is-on { color: #1e293b; font-weight: 700; i { background: #10b981; } } } }
.zg-ez-rect { border-color: #fecaca; background: #fffafa; }
.zg-ez-rect__top { display: flex; justify-content: space-between; align-items: baseline; b { font-size: 17px; font-family: ui-monospace, monospace; color: #b91c1c; } span { font-size: 13px; color: #64748b; } }
.zg-ez-rect__reason { font-size: 13.5px; color: #7f1d1d; line-height: 1.5; }
.zg-ez-task {
  &__top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  &__name { font-size: 19px; font-weight: 800; color: #1e293b; }
  &__tag { font-size: 12.5px; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: #f1f5f9; color: #475569;
    &.is-danger { background: #fef2f2; color: #b91c1c; } &.is-warning { background: #fffbeb; color: #b45309; } &.is-done { background: #ecfdf5; color: #047857; } }
  &__meta { font-size: 13px; color: #64748b; }
  &__prog { font-size: 15px; color: #334155; b { font-size: 22px; color: #4f46e5; font-weight: 800; } }
  &__btns { margin-top: 2px; }
}
.zg-ez-empty { text-align: center; padding: 18px 0; font-size: 14px; color: #94a3b8; }
/* 设备挂接选择（覆盖手机屏幕，大按钮列表） */
.zg-sheet {
  position: absolute; inset: 0; z-index: 29; background: #f8fafc; display: flex; flex-direction: column; padding: 46px 14px 16px;
  &__bar { display: flex; align-items: center; justify-content: space-between; font-size: 17px; font-weight: 800; color: #1e293b; margin-bottom: 6px; }
  &__cancel { background: #e2e8f0; border: none; color: #334155; font-size: 14px; font-weight: 700; padding: 7px 12px; border-radius: 9px; cursor: pointer; }
  &__tip { font-size: 12.5px; color: #64748b; margin-bottom: 8px; }
  &__list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 8px; }
  &__item {
    display: flex; flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; width: 100%;
    background: #fff; border: 1.5px solid #a7f3d0; border-radius: 12px; padding: 10px 12px; cursor: pointer;
    b { font-size: 16px; font-family: ui-monospace, monospace; color: #065f46; }
    span { font-size: 12.5px; color: #64748b; }
    em { font-style: normal; font-size: 12.5px; font-weight: 700; color: #b91c1c; }
    &.is-bad { border-color: #fecaca; background: #fff5f5; b { color: #b91c1c; } }
    &.is-on { box-shadow: 0 0 0 2px #4f46e5 inset; }
  }
}
/* 设备识别弹层（OCR / 扫码 + 手工输入） */
.zg-sheet--dev { overflow-y: auto; gap: 10px; }
.zg-sheet--dev .zg-scan__sim { color: #334155; border-color: #94a3b8; background: #fff; }
.zg-devview { display: flex; justify-content: center; padding: 6px 0 2px; }
.zg-devview .zg-scan__frame { width: 168px; height: 168px; }
.zg-devview__frame {
  position: relative; width: 240px; height: 130px; border-radius: 12px; border: 2px dashed #818cf8; background: #eef2ff;
  display: grid; place-items: center; overflow: hidden;
  span { font-size: 13px; color: #6366f1; font-weight: 700; }
}
.zg-devview__line {
  position: absolute; left: 8px; right: 8px; height: 2px; top: 20px;
  background: linear-gradient(90deg, transparent, #6366f1, transparent); animation: zg-scanline 1.9s ease-in-out infinite;
}
.zg-sheet__msg {
  font-size: 13.5px; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 9px; padding: 8px 10px; line-height: 1.5;
  &.is-err { color: #b91c1c; background: #fef2f2; border-color: #fecaca; }
}
.zg-sheet__manual { margin-top: 2px; padding-top: 10px; border-top: 1px dashed #cbd5e1; display: flex; flex-direction: column; gap: 6px; }
.zg-sheet__mlbl { font-size: 13px; color: #475569; font-weight: 600; }
.zg-sheet__mrow { display: flex; gap: 8px; align-items: center; .el-input { flex: 1; } }
/* 扫码取景框（老年机版：更大字号与按钮） */
.zg-scan {
  &__bar { font-size: 17px; }
  &__cancel { font-size: 14px; font-weight: 700; padding: 7px 12px; }
  &__msg { font-size: 14px; font-weight: 600; }
  &__filebtn { padding: 13px 10px; font-size: 16px; font-weight: 800; border-radius: 12px; }
  &__sim { padding: 12px 10px; font-size: 14px; font-weight: 700; border-radius: 12px; color: #e2e8f0; }
  &__tip { font-size: 12px; }
}

</style>
