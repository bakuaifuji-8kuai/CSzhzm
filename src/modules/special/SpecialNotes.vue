<!--
  力唯中天数智照明 · 特殊说明
  说明演示系统与《长沙市功能照明控制系统设计方案261217》之间框架级差距的处理口径：
  部署形态、数据体系与数据仓库、平台能力、多端形态、外部协同与测试数据、性能容量、
  终端接入与软硬件验证、控制底座与演示边界、系统差异对照表
-->
<template>
  <section class="zg-notes">
    <header class="zg-notes__hero">
      <div class="zg-notes__hero-left">
        <div class="zg-notes__sigil"><el-icon :size="26"><InfoFilled /></el-icon></div>
        <div>
          <h1>特殊说明</h1>
          <p>演示系统与《长沙市功能照明控制系统设计方案261217》框架级差距说明 · 演示边界与外部协同测试数据</p>
        </div>
      </div>
      <div class="zg-notes__hero-tags">
        <span class="zg-chip">纯前端静态演示</span>
        <span class="zg-chip zg-chip--ok">五大业务系统 + 控制底座</span>
        <span class="zg-chip zg-chip--warn">不含数据仓库 / 数字孪生 / 三维 GIS 增强</span>
      </div>
    </header>

    <div class="zg-notes__layout">
      <!-- 左侧目录 -->
      <aside class="zg-notes__toc">
        <div class="zg-notes__toc-title">说明目录</div>
        <button
          v-for="(s, i) in sections"
          :key="s.id"
          class="zg-notes__toc-item"
          :class="{ 'is-active': activeId === s.id }"
          @click="jumpTo(s.id)"
        >
          <span class="zg-notes__toc-no">{{ String(i + 1).padStart(2, '0') }}</span>
          <span>{{ s.label }}</span>
        </button>
        <div class="zg-notes__toc-tip">
          <el-icon :size="14"><Warning /></el-icon>
          <span>演示环境所有数据为前端模拟，控制类操作为模拟下发，不连接真实设备与业务系统。</span>
        </div>
      </aside>

      <!-- 右侧正文 -->
      <div class="zg-notes__main">
        <!-- ① 部署形态与总体架构 -->
        <article id="arch" class="zg-card">
          <h2><span class="zg-card__no">01</span>部署形态与总体架构</h2>
          <p class="zg-p">
            设计方案采用“中心平台—终端”两级体系：终端经物联网专网接入中心机房平台，平台自下而上分为终端层、网络层、接入层、数据层、服务层、应用层与展示层，并由安全体系、运维保障体系（等保 2.0、国产密码、零信任、脱敏加密）贯穿各层；控制类操作统一经指令仲裁与安全校验后下发。
          </p>
          <div class="zg-cmp">
            <div class="zg-cmp__col zg-cmp__col--design">
              <h4>设计方案 · 部署形态</h4>
              <ul>
                <li>中心机房部署应用、数据、时序、消息等集群，依托照明运营中心机房环境</li>
                <li>物联网专网直连单灯控制器、集中控制器、智能配电柜等终端</li>
                <li>公网接入区部署对外服务与移动端接入</li>
                <li>安全体系：等保 2.0、国产密码算法、零信任、数据脱敏与备份恢复</li>
                <li>运维保障：监控告警、容量与性能管理、备份与容灾</li>
              </ul>
            </div>
            <div class="zg-cmp__col zg-cmp__col--demo">
              <h4>演示系统 · 部署形态</h4>
              <ul>
                <li>纯前端静态应用（Vue 3 + Element Plus + ECharts），无后端服务、无数据库</li>
                <li>部署于腾讯云 COS 静态网站托管 / GitHub Pages，浏览器直接访问</li>
                <li>全部业务数据为前端内存 Mock，演示数据池统一生成、上下游关联闭环</li>
                <li>不接入物联网专网、不进行真实设备通信与真实控制指令下发</li>
                <li>控制类按钮均以“模拟下发 + 成功回执”方式反馈，并弹出演示说明</li>
              </ul>
            </div>
          </div>
          <table class="zg-table">
            <thead>
              <tr><th style="width: 150px">架构层次</th><th>设计方案组成</th><th>演示系统对应表现</th></tr>
            </thead>
            <tbody>
              <tr><td>终端层</td><td>单灯控制器、集中控制器、智能配电柜、传感器、摄像设备</td><td>“设备管理”“终端接入与设备兼容”页面展示终端台账与入网检测结果</td></tr>
              <tr><td>网络层 / 接入层</td><td>物联网专网、协议适配、终端注册与鉴权、连接管理</td><td>“控制底座-数据采集与时序存储”“协议适配与统一设备模型”页面模拟连接与采集配置</td></tr>
              <tr><td>数据层</td><td>设备运行档案、实时状态、告警、控制记录、策略、能耗核算结果</td><td>前端 Mock 数据池统一生成，跨页面共享实体（配电柜/集控/灯杆/灯具/策略）</td></tr>
              <tr><td>服务层</td><td>指令仲裁、策略引擎、告警引擎、能耗核算、固件升级、对外服务接口</td><td>控制底座各功能页 + 控制链路运行监视与操作演练页面</td></tr>
              <tr><td>应用层</td><td>设备管控与智能控制、运营管理与作业协同、公共服务与开放共享、数据中台与智能分析、三维数字孪生与可视化</td><td>顶部一级导航五大系统（演示系统按方案 A 组织，另设特殊说明与更多扩展应用）</td></tr>
              <tr><td>展示层</td><td>PC 管理后台、控制中心大屏、移动端、值班台席</td><td>PC 管理后台 + 统计决策大屏 + 手机移动端 H5 模拟页</td></tr>
            </tbody>
          </table>
        </article>

        <!-- ② 数据体系与数据仓库 -->
        <article id="data" class="zg-card">
          <h2><span class="zg-card__no">02</span>数据体系与数据仓库</h2>
          <p class="zg-p">
            设计方案以数据中台为平台唯一数据出口，按“来源—接入—四层存储—服务—应用”纵向分层，横向由数据治理与数据安全贯穿；统一指标口径（亮灯率、在线率、线损率等只在汇总层计算一次），前端与外部系统不直接读库。演示系统不建设数据仓库，仅在数据中台菜单保留运营大数据分析与数据报表功能页面。
          </p>
          <div class="zg-grid4">
            <div class="zg-mini" v-for="l in dataLayers" :key="l.code">
              <div class="zg-mini__code">{{ l.code }}</div>
              <div class="zg-mini__name">{{ l.name }}</div>
              <div class="zg-mini__desc">{{ l.desc }}</div>
            </div>
          </div>
          <table class="zg-table">
            <thead><tr><th style="width: 170px">数据体系要素</th><th>设计方案要求</th><th>演示系统处理口径</th></tr></thead>
            <tbody>
              <tr><td>数据来源</td><td>物联感知、业务过程、空间文档、外部协同四类来源登记与责任确认</td><td>统一业务数据池生成物联/业务数据；外部协同通过“外部协同测试数据”页展示</td></tr>
              <tr><td>接入与存储</td><td>消息队列缓冲削峰、CDC/定时同步、ODS→DWD→DWS→ADS 四层、时序引擎</td><td><strong>不建设</strong>。页面展示“数据采集与时序存储”“原始数据清洗聚合”等业务功能视图</td></tr>
              <tr><td>数据服务</td><td>查询 API、指标服务（返回口径与数据时点）、空间服务、订阅推送，统一鉴权配额留痕</td><td>“数据共享与开放接口”“控制底座-数据对外输出”提供配置、台账与模拟推送记录</td></tr>
              <tr><td>数据治理</td><td>标准规范、元数据与血缘、质量稽核、生命周期归档</td><td>特殊说明页说明；演示系统仅以“台账归档”“数据质量”字段体现</td></tr>
              <tr><td>数据安全</td><td>分级分类、权限脱敏、审计留痕、备份恢复；个人信息与精确位置不出域</td><td>“平台基础能力-日志与审计”“导出与权限”页面展示审计与权限配置</td></tr>
              <tr><td>指标口径</td><td>亮灯率、在线率、线损率等口径唯一，报表/大屏/分析同源</td><td>“运行监控-亮灯率事实”作为演示口径来源；各报表与大屏引用同一套演示指标</td></tr>
            </tbody>
          </table>
          <div class="zg-note zg-note--warn">
            <el-icon :size="16"><WarningFilled /></el-icon>
            <span>演示系统数据保存在浏览器内存中，刷新页面后恢复初始演示数据；更换浏览器或清除缓存后数据重新初始化，不支持多设备共享，不作为正式生产系统。</span>
          </div>
        </article>

        <!-- ③ 平台能力 -->
        <article id="platform" class="zg-card">
          <h2><span class="zg-card__no">03</span>平台能力</h2>
          <p class="zg-p">
            平台层提供数据中台、数字孪生基座与公共支撑能力，业务应用不重复造轮子。演示系统在“控制底座-平台基础能力”页面以运行状态、角色权限、配置中心、日志审计等页签展示平台能力的使用形态。
          </p>
          <table class="zg-table">
            <thead><tr><th style="width: 180px">平台能力</th><th>设计方案职责</th><th style="width: 260px">演示系统对应页面</th></tr></thead>
            <tbody>
              <tr><td>统一身份与权限</td><td>角色 + 数据域双重授权、临时授权、敏感操作复核、单点登录</td><td>控制底座 / 平台基础能力 · 角色与权限；顶部用户菜单</td></tr>
              <tr><td>消息与事件总线</td><td>告警、工单、通知等业务事件异步处理与消息送达</td><td>控制底座 / 告警规则引擎 · 推送渠道与记录</td></tr>
              <tr><td>接口网关</td><td>接口版本、限流、配额、调用审计</td><td>公共服务 / 数据共享与开放接口 · 开放 API 网关</td></tr>
              <tr><td>工作流引擎</td><td>工单流转、多级审批、结算审批</td><td>运营管理 / 运维服务 · 工单模板配置、工单升级规则</td></tr>
              <tr><td>规则引擎</td><td>告警分级、策略触发、超时升级</td><td>控制底座 / 告警规则引擎、策略引擎</td></tr>
              <tr><td>配置中心</td><td>阈值、模板、字段界面化维护</td><td>控制底座 / 平台基础能力 · 配置中心</td></tr>
              <tr><td>日志与审计</td><td>登录、操作、业务、接口调用日志留痕</td><td>控制底座 / 平台基础能力 · 日志与审计；运维管理日志页</td></tr>
              <tr><td>数字孪生基座</td><td>场景与模型、地理与坐标、图层对象、渲染调度、服务发布</td><td><strong>不在演示范围</strong>（三维演示页面仅作扩展示例，见“更多-三维演示（非交付范围）”）</td></tr>
            </tbody>
          </table>
        </article>

        <!-- ④ 多端形态 -->
        <article id="terminal" class="zg-card">
          <h2><span class="zg-card__no">04</span>多端形态</h2>
          <p class="zg-p">
            设计方案要求统一视觉、统一术语、统一状态可视化，PC 管理后台、控制中心大屏、移动端、值班台席同源同口径。演示系统以 PC 管理后台为主，统计决策大屏与手机移动端以页面方式模拟呈现。
          </p>
          <div class="zg-ends">
            <div class="zg-endcard" v-for="e in endpoints" :key="e.name">
              <div class="zg-endcard__icon"><el-icon :size="20"><component :is="e.icon" /></el-icon></div>
              <div class="zg-endcard__name">{{ e.name }}</div>
              <div class="zg-endcard__design"><b>设计方案：</b>{{ e.design }}</div>
              <div class="zg-endcard__demo"><b>演示系统：</b>{{ e.demo }}</div>
            </div>
          </div>
        </article>

        <!-- ⑤ 外部协同与测试数据 -->
        <article id="external" class="zg-card">
          <h2><span class="zg-card__no">05</span>外部协同与测试数据</h2>
          <p class="zg-p">
            外部协同不接真实系统，通过前端生成的测试数据演示数据接入、对账与办理闭环；所有测试数据均在页面标注“测试数据”来源，可在
            <el-link type="primary" :underline="false" @click="go('/control/integration/external-data')">设备管控与智能控制 / 系统对接外部接口 / 外部协同测试数据</el-link>
            页面查看与操作。
          </p>
          <table class="zg-table">
            <thead><tr><th style="width: 160px">外部协同对象</th><th>协同内容</th><th style="width: 220px">演示测试数据</th><th style="width: 200px">对应演示页面</th></tr></thead>
            <tbody>
              <tr>
                <td>气象服务平台</td><td>实时天气、温度、湿度、能见度、日出日落，用于光感/天文时钟策略参考</td>
                <td>6 条逐小时观测数据（晴/多云/小雨等）</td>
                <td>外部协同测试数据 · 气象数据</td>
              </tr>
              <tr>
                <td>供电公司计量系统</td><td>计量点账单、峰谷电量与电费金额，用于电费对账与线损核算</td>
                <td>8 张计量账单（2026-11 / 2026-12 账期）</td>
                <td>外部协同测试数据 · 供电计量账单；能耗监测和统计 · 电费支出测算与对账</td>
              </tr>
              <tr>
                <td>12345 政务热线</td><td>市民诉求派件接收登记、办理结果回填与查询</td>
                <td>6 条热线工单（路灯不亮、灯光扰民、灯杆倾斜等）</td>
                <td>公共服务 · 12345 热线对接 / 对接日志；公众服务 · 故障上报与进度反馈</td>
              </tr>
              <tr>
                <td>政务 / 上级监管平台</td><td>亮灯率、在线率、能耗、告警处置率、工单办结率等指标报送</td>
                <td>5 条指标报送记录（市城管局 / 省住建厅 / 政务共享平台）</td>
                <td>外部协同测试数据 · 政务与上级监管；数据对外输出</td>
              </tr>
              <tr>
                <td>视频平台</td><td>既有视频平台摄像头调阅、回放、轮巡上墙联动</td>
                <td>12 路摄像头（在线 / 离线状态）与回放记录</td>
                <td>运营管理 · 视频监控管理 / 实时监控 / 视频回放</td>
              </tr>
              <tr>
                <td>供电部门 / 应急指挥</td><td>远程断电请求、应急指挥调度指令接收与回执</td>
                <td>远程断电请求单（计划检修、应急处置）</td>
                <td>控制底座 · 远程断电请求接收</td>
              </tr>
            </tbody>
          </table>
        </article>

        <!-- ⑥ 性能容量 -->
        <article id="perf" class="zg-card">
          <h2><span class="zg-card__no">06</span>性能与容量</h2>
          <p class="zg-p">
            以下为设计方案提出的关键性能与容量指标，用于正式系统建设与验收；演示系统为静态页面，不进行真实压力承载，仅展示指标监视类页面的呈现形态。
          </p>
          <table class="zg-table">
            <thead><tr><th style="width: 200px">指标类别</th><th>设计方案指标要求</th><th style="width: 230px">演示系统说明</th></tr></thead>
            <tbody>
              <tr><td>设备接入规模</td><td>支撑约 25 万台终端设备接入（单灯控制器、集控、配电柜、传感器等）</td><td>页面展示 251,860 台演示台账；无真实接入</td></tr>
              <tr><td>消息吞吐</td><td>持续 6,000 条/秒、瞬时 2 万条/秒写入，消息队列削峰</td><td>“控制链路运行监视”展示模拟速率曲线</td></tr>
              <tr><td>数据留存</td><td>实时测点 30 天；历史测点 15 分钟粒度 3 年；统计数据 10 年；原始数据 30–90 天</td><td>“数据采集与时序存储 · 存储策略”页签展示配置</td></tr>
              <tr><td>指令与回执</td><td>指令队列拆批限速、回执时限 30–120 秒、失败重发、未下发可撤销</td><td>“控制链路运行监视与操作演练”“指令下发与闭环”模拟执行</td></tr>
              <tr><td>告警时延</td><td>告警产生到推送秒级；一级弹窗加强提醒，二三级滚动展示与消息通知</td><td>“告警分级与处置”“告警规则引擎”页面</td></tr>
              <tr><td>大屏与展示</td><td>大屏首屏 3 秒内可见、15 秒内可交互；支持 20 路并发会话与多屏控制</td><td>统计决策大屏 10 个页面（含数据概览三维地图）为普通路由页面；多屏控制以配置页演示</td></tr>
              <tr><td>数据同步</td><td>数据中台同步任务延迟不超过 30 秒；指标口径统一</td><td>“数据对外输出”“数据报表”以模拟记录展示</td></tr>
            </tbody>
          </table>
        </article>

        <!-- ⑦ 终端接入与软硬件验证 -->
        <article id="access" class="zg-card">
          <h2><span class="zg-card__no">07</span>终端接入与软硬件结合验证</h2>
          <p class="zg-p">
            系统涉及灯具（单灯控制器）、配电柜、灯杆、监控（摄像头 / 录像机）以及环境、光照度、水浸、烟雾等硬件设备的接入。设计方案要求通过“软硬件结合的功能模块”对拟接入硬件的正确性、协议一致性与功能完整性进行验证。该验证模块<strong>不在演示系统中</strong>，演示系统仅提供“终端接入与设备兼容”业务功能页面。
          </p>
          <div class="zg-cmp">
            <div class="zg-cmp__col zg-cmp__col--demo">
              <h4>演示系统已实现 · 终端接入与设备兼容</h4>
              <ul>
                <li>终端接入管理：终端注册、鉴权、连接状态、心跳与断开</li>
                <li>协议适配与统一设备模型：适配器、物模型、字段映射</li>
                <li>入网检测与参数配置：通信/功能检测项、参数下发与回读</li>
                <li>设备兼容性测试：厂商/型号兼容性用例与测试结果台账</li>
                <li>演示边界：以上均为前端模拟记录，不连接真实硬件</li>
              </ul>
            </div>
            <div class="zg-cmp__col zg-cmp__col--design">
              <h4>不在演示系统 · 软硬件结合验证模块（设计方案）</h4>
              <ul>
                <li>硬件在环测试台：真实终端、灯控器、集控、配电柜样机接入测试环境</li>
                <li>协议一致性测试：MQTT / CoAP / NB-IoT / PLC / Modbus-TCP / DL/T645 报文一致性</li>
                <li>终端模拟器：批量模拟终端上报、离线、掉电、告警等异常场景</li>
                <li>功能与性能验证：开关灯、调光、分合闸、策略下发、回执时限、并发接入</li>
                <li>电气与安全测试：漏电、接地、温升、门磁、水浸、烟感联动验证</li>
                <li>现场试挂与准入：现场联调、试运行、出具验证报告、批量准入</li>
              </ul>
            </div>
          </div>
          <div class="zg-note zg-note--info">
            <el-icon :size="16"><InfoFilled /></el-icon>
            <span>验证流程（正式系统）：样机登记 → 协议一致性测试 → 功能与性能测试 → 电气安全测试 → 现场试挂 → 出具报告 → 批量准入。演示系统不包含上述真实软硬件联调环节，仅在“设备管理”与“终端接入与设备兼容”页面展示终端台账与验证结果记录。</span>
          </div>
        </article>

        <!-- ⑧ 控制底座与演示边界 -->
        <article id="base" class="zg-card">
          <h2><span class="zg-card__no">08</span>控制底座与演示边界</h2>
          <p class="zg-p">
            控制底座提供终端接入、数据处理和平台运行所需的通用能力，共九组。演示系统将其中业务感知强的能力落成可操作的功能页面（重点项已加粗），其余以平台基础能力页与特殊说明覆盖。
          </p>
          <table class="zg-table">
            <thead><tr><th style="width: 210px">控制底座能力（九组）</th><th>设计方案职责</th><th style="width: 300px">演示系统功能页面</th></tr></thead>
            <tbody>
              <tr><td>终端接入与连接管理</td><td>终端注册、鉴权、连接保持、心跳、断链重连</td><td>终端接入与设备兼容 · 终端接入管理</td></tr>
              <tr><td><strong>协议适配与统一设备模型</strong></td><td>协议适配器、物模型、字段映射、报文解析</td><td>终端接入与设备兼容 · 协议适配与统一设备模型</td></tr>
              <tr><td><strong>设备管理与固件升级</strong></td><td>版本库、升级前检查、分批执行、回滚、升级审批与双人确认</td><td>控制底座 · 固件升级（升级记录/固件版本/去升级）、固件升级审批</td></tr>
              <tr><td><strong>数据采集与时序存储</strong></td><td>采集配置、测点入库、补传对账、存储策略、实时状态</td><td>控制底座 · 数据采集与时序存储；能耗监测和统计 · 原始数据清洗聚合</td></tr>
              <tr><td><strong>指令下发与闭环</strong></td><td>指令定义、排队、拆批限速、回执、失败重发、撤销</td><td>控制底座 · 指令下发与闭环；控制链路运行监视与操作演练 · 指令队列与下发调度</td></tr>
              <tr><td><strong>告警规则引擎</strong></td><td>规则配置、抑制合并、告警事件、推送渠道与记录</td><td>控制底座 · 告警规则引擎；运行监控 · 告警分级与处置</td></tr>
              <tr><td><strong>策略引擎</strong></td><td>日历、时间表、天文时钟、条件联动、策略版本、终端同步</td><td>控制底座 · 策略引擎；智慧照明 · 照明策略 / 策略管理</td></tr>
              <tr><td>平台基础能力</td><td>统一身份权限、消息总线、接口网关、工作流、规则引擎、配置中心、日志审计</td><td>控制底座 · 平台基础能力</td></tr>
              <tr><td>二次开发支撑</td><td>开放 API、SDK、消息订阅、Webhook、开发者应用</td><td>控制底座 · 二次开发支撑；公共服务 · 数据共享与开放接口</td></tr>
            </tbody>
          </table>

          <h3 class="zg-h3">独立功能页（设计方案要求，演示系统已落成）</h3>
          <div class="zg-featuregrid">
            <button class="zg-feature" @click="go('/control/base/firmware-approval')"><b>固件升级审批</b><span>批量升级线上审批、双人确认、通过/驳回</span></button>
            <button class="zg-feature" @click="go('/control/base/power-off-requests')"><b>远程断电请求接收</b><span>外部断电请求接收、批准、执行与回执</span></button>
            <button class="zg-feature" @click="go('/control/base/data-output')"><b>数据对外输出</b><span>输出任务、订阅方、推送记录</span></button>
            <button class="zg-feature" @click="go('/control/integration/interfaces')"><b>系统对接外部接口</b><span>外部接口台账、连通测试、调用日志</span></button>
          </div>

          <h3 class="zg-h3">演示边界 · 明确不做</h3>
          <ul class="zg-boundary">
            <li><b>不做真实后端与数据库</b>：无服务端接口、无持久化数据库，数据保存在浏览器内存中，刷新后恢复初始演示数据。</li>
            <li><b>不做真实设备通信与控制</b>：不接入物联网专网，不进行真实开关灯、调光、分合闸、断电操作，所有控制结果为模拟回执。</li>
            <li><b>不做数据仓库</b>：ODS/DWD/DWS/ADS 分层、数据治理、主数据同步、共享审批后台不在演示系统落地，仅在本页说明。</li>
            <li><b>不做数字孪生与三维 GIS 增强</b>：模型生产、云渲染、三维引擎、仿真服务不在演示范围；“更多-三维演示（非交付范围）”仅保留原有演示示例。</li>
            <li><b>不做真实外部系统对接与小程序发布</b>：气象、供电计量、12345、上级监管、视频平台等以测试数据演示。</li>
            <li><b>不做真实微信小程序</b>：手机移动端以 H5 模拟页面呈现运维端、服务端、管理端三个入口。</li>
          </ul>
        </article>

        <!-- ⑨ 差异对照表 -->
        <article id="diff" class="zg-card">
          <h2><span class="zg-card__no">09</span>演示系统与设计方案差异对照</h2>
          <table class="zg-table">
            <thead><tr><th style="width: 230px">系统 / 模块</th><th>设计方案要求</th><th>演示系统实现</th></tr></thead>
            <tbody>
              <tr v-for="d in diffRows" :key="d.name">
                <td>{{ d.name }}</td>
                <td>{{ d.design }}</td>
                <td>{{ d.demo }}</td>
              </tr>
            </tbody>
          </table>
          <div class="zg-note zg-note--ok">
            <el-icon :size="16"><CircleCheckFilled /></el-icon>
            <span>演示系统与参考系统（智慧照明 / 供电管理 / 设备管理 / 智能场景 / 统计报表 / 工单管理 / 运维管理 / 资产管理 / 隧道管理）相同的功能，菜单、按钮、字段命名按参考系统复刻；设计方案新增功能作为新功能补入对应系统。</span>
          </div>
        </article>

        <!-- ⑩ 使用说明 -->
        <article id="usage" class="zg-card">
          <h2><span class="zg-card__no">10</span>演示系统使用说明</h2>
          <div class="zg-usage">
            <div class="zg-usage__item">
              <div class="zg-usage__k">登录方式</div>
              <div class="zg-usage__v">登录页已预填演示账号（admin / admin123），点击“登录”即可进入；登录态保存在浏览器 localStorage。</div>
            </div>
            <div class="zg-usage__item">
              <div class="zg-usage__k">菜单导航</div>
              <div class="zg-usage__v">顶部为 7 个一级系统（设备管控与智能控制 / 运营管理与作业协同 / 公共服务与开放共享 / 数据中台与智能分析 / 三维数字孪生与可视化 / 特殊说明 / 更多（扩展应用））；左侧为当前系统的二级分组与页面；已打开页面在页签栏保留，可关闭（首页页签固定）。</div>
            </div>
            <div class="zg-usage__item">
              <div class="zg-usage__k">通用页面操作</div>
              <div class="zg-usage__v">列表页支持筛选查询、重置、新增/修改/详情/删除、批量删除、批量导入（CSV）、批量导出（真实下载 CSV 文件）、停用/启用、下发/派单/审批/回滚等模拟操作；操作结果均有明确反馈并更新页面数据。</div>
            </div>
            <div class="zg-usage__item">
              <div class="zg-usage__k">数据说明</div>
              <div class="zg-usage__v">演示数据由统一数据池按业务语义生成，配电柜、集控、灯杆、灯具、策略、人员等实体跨页面复用，上下游单据保持关联；外部协同数据均标注“测试数据”来源。</div>
            </div>
          </div>
        </article>

        <footer class="zg-notes__foot">
          力唯中天数智照明 · 长沙市功能照明控制系统演示环境 · 本页为演示系统与设计方案的框架级差距总说明
        </footer>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  InfoFilled, Warning, WarningFilled, CircleCheckFilled,
  Monitor, Platform, Iphone, Headset, DataBoard, ReadingLamp, Connection
} from '@element-plus/icons-vue'

const router = useRouter()
const activeId = ref('arch')

const sections = [
  { id: 'arch', label: '部署形态与总体架构' },
  { id: 'data', label: '数据体系与数据仓库' },
  { id: 'platform', label: '平台能力' },
  { id: 'terminal', label: '多端形态' },
  { id: 'external', label: '外部协同与测试数据' },
  { id: 'perf', label: '性能与容量' },
  { id: 'access', label: '终端接入与软硬件验证' },
  { id: 'base', label: '控制底座与演示边界' },
  { id: 'diff', label: '差异对照表' },
  { id: 'usage', label: '使用说明' }
]

const dataLayers = [
  { code: 'ODS', name: '贴源层', desc: '原样落地，保留原始结构与时间戳，短期留存 30–90 天，不直接对业务开放' },
  { code: 'DWD', name: '明细层', desc: '清洗去重、异常处理、编码统一，事实与维度分离，一物一码落点' },
  { code: 'DWS', name: '汇总层', desc: '按运行/能耗/运维/资产/安全/服务六主题轻度聚合，指标口径唯一出处' },
  { code: 'ADS', name: '应用层', desc: '按场景出结果表：报表结果集、大屏指标集、分析结论集、考核评分集' }
]

const endpoints = [
  { name: 'PC 管理后台', icon: Monitor, design: '统一门户与单点登录，按角色进入各自工作台', demo: '五大业务系统 + 特殊说明 + 更多（扩展应用），浅色科技商务视觉，支持多页签' },
  { name: '控制中心大屏', icon: DataBoard, design: '总览、三维态势、运行、能耗、运维、资产、告警应急等专题，按权限提供控制面板', demo: '“三维数字孪生与可视化 / 统计决策大屏”共 10 个页面（数据概览三维地图 + 总览大屏 + 6 专题 + 版式配置 + 多屏控制）' },
  { name: '移动端', icon: Iphone, design: '运维端接单处置、服务端报装查询、管理端审批看数，支持弱网与离线补传', demo: '“公共服务与开放共享 / 手机移动端”以 H5 模拟页呈现三端界面（不做真实小程序发布）' },
  { name: '值班台席', icon: Headset, design: '多屏布局、告警声光提醒、视频调取、调度指令与回执、交接班记录', demo: '“运营管理与作业协同 / 控制中心值班管理”提供值班台席、告警接收与闭环、远程调度等页面' }
]

const diffRows = [
  { name: '设备运行监控 / 节能控制', design: '三类设备状态与电气参数、远程开关调光分合闸、告警分级、时序光感天气策略、照度仿真与安全锁', demo: '智慧照明（7 页）、供电管理（10 页）、运行监控（9 页）、智能场景（2 页）按参考系统复刻；照度仿真与安全锁以控制链路演练/策略校验字段体现' },
  { name: '能耗监测和统计', design: '分区分路计量、数据清洗、线损核算、峰谷分析、电费台账、节能效果核算与对标', demo: '统计报表 8 页 + 能耗专项 13 页 + 基准能耗/原始数据清洗聚合/电费支出测算与对账/台账归档 4 页' },
  { name: '隧道照明管理', design: '隧道、洞、分段、回路、时序、调光策略、亮度监测、告警与灯随车亮', demo: '隧道照明 11 页：按参考系统 7 页复刻并补充调光策略、亮度监测、告警、灯随车亮' },
  { name: '终端接入与设备兼容', design: '终端接入、协议适配、统一设备模型、入网检测、参数配置；软硬件结合验证模块', demo: '提供 4 个功能页（终端接入管理/协议适配与统一设备模型/入网检测与参数配置/设备兼容性测试）；软硬件结合验证模块仅在本页说明' },
  { name: '控制底座', design: '九组通用能力，含固件升级、数据采集与时序存储、指令下发与闭环、告警规则引擎、策略引擎', demo: '控制底座 10 个功能页 + 控制链路运行监视与操作演练 4 页 + 系统对接外部接口 3 页；固件升级审批、远程断电请求接收、数据对外输出、外部接口台账独立落页' },
  { name: '运营管理与作业协同', design: '运维服务、智能安防、异常用电、车辆、视频监控、用工作业、应急安全、工程档案、资产、电路知识库、值班管理共 11 个模块', demo: '11 个分组、80 个页面（含工单管理/运维管理/资产管理/知识库等参考系统复刻页，以及新增模块通用业务页；保留原系统维保记录查询/员工详细档案）' },
  { name: '公共服务与开放共享', design: '接电和用电管理、公众服务、手机移动端、数据共享与开放接口 4 个模块', demo: '4 个分组、27 个页面（报装/审批/研判/电价/账单/收缴/停复电/广告运营、公众服务、H5 模拟与运维助手首页、开放接口）' },
  { name: '数据中台与智能分析', design: '数据仓库、运营大数据分析（9 专题）、数据报表（11 类）', demo: '运营大数据分析 9 页 + 数据报表 15 页；<b>数据仓库不建设</b>，仅本页说明' },
  { name: '三维数字孪生与可视化', design: '三维数字孪生（场景、模型、拓扑、光照仿真、渲染云渲染）、统计决策大屏', demo: '统计决策大屏 10 页（含数据概览三维地图）；<b>数字孪生与三维 GIS 增强不建设</b>，仅本页说明；原有 3D 演示页移入“更多-三维演示（非交付范围）”' },
  { name: '外部协同', design: '气象、供电计量、政务热线、上级监管、视频平台等外部系统接口对接', demo: '“系统对接外部接口”3 页 + “外部协同测试数据”4 类测试数据，全部标注测试数据来源' }
]

function jumpTo(id) {
  activeId.value = id
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function go(path) {
  router.push(path).catch(() => {})
}
</script>

<style scoped lang="scss">
.zg-notes {
  padding: 20px 22px 34px;
  background: var(--zg-gradient-surface);
  min-height: 100%;
}

.zg-notes__hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 18px 20px;
  margin-bottom: 16px;
  border-radius: 14px;
  background: linear-gradient(135deg, #eef2ff 0%, #f5f3ff 55%, #ffffff 100%);
  border: 1px solid #e0e7ff;
  box-shadow: var(--zg-shadow-card);
}
.zg-notes__hero-left { display: flex; align-items: center; gap: 14px; }
.zg-notes__sigil {
  width: 48px; height: 48px; border-radius: 12px; flex-shrink: 0;
  background: var(--zg-gradient-primary); color: #fff;
  display: grid; place-items: center;
  box-shadow: 0 8px 18px -8px rgba(99, 102, 241, 0.55);
}
.zg-notes__hero h1 { margin: 0; font-size: 22px; font-weight: 700; color: var(--zg-charcoal-ink); }
.zg-notes__hero p { margin: 4px 0 0; font-size: 12.5px; color: var(--zg-steel-muted); }
.zg-notes__hero-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.zg-chip {
  font-size: 12px; padding: 5px 10px; border-radius: 999px;
  background: #fff; border: 1px solid var(--zg-line-strong); color: var(--zg-steel-muted);
  &--ok { background: #ecfdf5; border-color: #a7f3d0; color: #047857; }
  &--warn { background: #fffbeb; border-color: #fde68a; color: #b45309; }
}

.zg-notes__layout { display: grid; grid-template-columns: 232px 1fr; gap: 16px; align-items: start; }

.zg-notes__toc {
  position: sticky; top: 8px;
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px;
  padding: 14px 12px; box-shadow: var(--zg-shadow-card);
  display: flex; flex-direction: column; gap: 4px;

  &-title { font-size: 12px; font-weight: 700; color: var(--zg-ink-tertiary); padding: 0 8px 8px; letter-spacing: 1px; }

  &-item {
    display: flex; align-items: center; gap: 8px; width: 100%;
    padding: 8px 9px; border: none; background: transparent; border-radius: 8px;
    font-size: 12.5px; color: var(--zg-steel-muted); text-align: left; cursor: pointer;
    transition: all 0.18s ease;
    &:hover { background: var(--zg-primary-soft); color: var(--zg-primary-deep); }
    &.is-active { background: var(--zg-gradient-primary); color: #fff; font-weight: 600; box-shadow: 0 4px 10px -5px rgba(99, 102, 241, 0.6); }
  }
  &-no { font-family: var(--zg-font-mono, monospace); font-size: 11px; opacity: 0.75; }
  &-tip {
    margin-top: 10px; padding: 9px 10px; border-radius: 8px;
    background: #fffbeb; border: 1px solid #fde68a; color: #92400e;
    font-size: 11.5px; line-height: 1.6; display: flex; gap: 6px; align-items: flex-start;
  }
}

.zg-notes__main { display: flex; flex-direction: column; gap: 14px; min-width: 0; }

.zg-card {
  background: #fff; border: 1px solid var(--zg-line-soft); border-radius: 12px;
  padding: 18px 20px; box-shadow: var(--zg-shadow-card);
  scroll-margin-top: 10px;

  h2 {
    display: flex; align-items: center; gap: 10px;
    margin: 0 0 10px; font-size: 16px; font-weight: 700; color: var(--zg-charcoal-ink);
  }
  &__no {
    display: inline-grid; place-items: center;
    width: 30px; height: 24px; border-radius: 6px;
    background: var(--zg-gradient-primary); color: #fff;
    font-size: 11px; font-weight: 700; font-family: var(--zg-font-mono, monospace);
  }
}
.zg-h3 { margin: 16px 0 8px; font-size: 13.5px; font-weight: 700; color: var(--zg-charcoal-ink); }

.zg-p { margin: 0 0 12px; font-size: 13px; line-height: 1.85; color: var(--zg-steel-muted); }

.zg-table {
  width: 100%; border-collapse: collapse; font-size: 12.5px; margin: 10px 0 6px;
  th { background: #f8fafc; color: #334155; font-weight: 600; text-align: left; padding: 9px 10px; border: 1px solid #e2e8f0; white-space: nowrap; }
  td { padding: 9px 10px; border: 1px solid #e2e8f0; color: #475569; line-height: 1.7; vertical-align: top; }
  tr:nth-child(even) td { background: #fcfdff; }
  b, strong { color: #4338ca; }
}

.zg-cmp { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 10px 0 4px; }
.zg-cmp__col {
  border-radius: 10px; padding: 12px 14px; border: 1px solid #e2e8f0; background: #f8fafc;
  h4 { margin: 0 0 8px; font-size: 13px; font-weight: 700; color: #334155; }
  ul { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 5px; }
  li { font-size: 12.5px; line-height: 1.65; color: #475569; }
  &--design { background: #f5f3ff; border-color: #ddd6fe; h4 { color: #6d28d9; } }
  &--demo { background: #eef2ff; border-color: #c7d2fe; h4 { color: #4338ca; } }
}

.zg-grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 10px 0; }
.zg-mini {
  border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; background: linear-gradient(180deg, #fafbff, #fff);
  &__code { font-size: 11px; font-weight: 800; color: #6366f1; letter-spacing: 0.5px; font-family: var(--zg-font-mono, monospace); }
  &__name { font-size: 13px; font-weight: 700; color: #1e293b; margin-top: 3px; }
  &__desc { font-size: 11.5px; color: #64748b; line-height: 1.6; margin-top: 5px; }
}

.zg-note {
  display: flex; gap: 8px; align-items: flex-start; margin-top: 10px;
  padding: 10px 12px; border-radius: 10px; font-size: 12.5px; line-height: 1.7;
  &--warn { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; }
  &--info { background: #eef2ff; border: 1px solid #c7d2fe; color: #3730a3; }
  &--ok { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
  .el-icon { margin-top: 2px; flex-shrink: 0; }
}

.zg-ends { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.zg-endcard {
  border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; background: #fff;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  &:hover { transform: translateY(-2px); box-shadow: var(--zg-shadow-card-hover); }
  &__icon {
    width: 38px; height: 38px; border-radius: 10px; display: grid; place-items: center;
    background: var(--zg-gradient-primary); color: #fff; margin-bottom: 8px;
  }
  &__name { font-size: 13.5px; font-weight: 700; color: #1e293b; margin-bottom: 6px; }
  &__design, &__demo { font-size: 12px; line-height: 1.65; color: #64748b; margin-top: 4px; b { color: #4338ca; font-weight: 600; } }
}

.zg-featuregrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.zg-feature {
  text-align: left; border: 1px solid #c7d2fe; border-radius: 10px; padding: 12px;
  background: linear-gradient(135deg, #eef2ff, #faf5ff); cursor: pointer;
  display: flex; flex-direction: column; gap: 5px; transition: all 0.2s ease;
  b { font-size: 13px; color: #3730a3; }
  span { font-size: 11.5px; color: #64748b; line-height: 1.55; }
  &:hover { transform: translateY(-2px); box-shadow: 0 8px 18px -8px rgba(99, 102, 241, 0.5); border-color: #818cf8; }
}

.zg-boundary {
  margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px;
  li { font-size: 12.5px; line-height: 1.7; color: #475569; b { color: #be123c; } }
}

.zg-usage { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.zg-usage__item { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; background: #f8fafc; }
.zg-usage__k { font-size: 12.5px; font-weight: 700; color: #4338ca; margin-bottom: 4px; }
.zg-usage__v { font-size: 12.5px; line-height: 1.7; color: #475569; }

.zg-notes__foot { text-align: center; padding: 10px 0 0; font-size: 11.5px; color: var(--zg-ink-tertiary); }

@media (max-width: 1280px) {
  .zg-notes__layout { grid-template-columns: 1fr; }
  .zg-notes__toc { position: static; flex-direction: row; flex-wrap: wrap; }
  .zg-notes__toc-title, .zg-notes__toc-tip { display: none; }
  .zg-notes__toc-item { width: auto; }
  .zg-grid4, .zg-ends, .zg-featuregrid { grid-template-columns: repeat(2, 1fr); }
}
</style>
