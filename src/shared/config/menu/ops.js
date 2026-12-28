/**
 * 运营管理与作业协同 系统菜单与页面配置
 * 工单/实时监控/资产单据等参考系统同名功能按 _ref_notes 命名基线复刻；
 * 其余为运营管理与作业协同新增通用页面（数据驱动，由 GenericPage 渲染）。
 */
import { col, filter, field, stat, chart, act, leaf, legacyLeaf, group } from './helpers.js'

const REGION_OPTIONS = ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区', '先导区', '高新区']
const ROAD_OPTIONS = ['五一大道', '芙蓉路', '湘江中路', '麓山南路', '岳麓大道', '解放西路', '人民东路', '湘府东路', '先导路', '梅溪湖路']
const PEOPLE_OPTIONS = ['张伟', '李强', '王敏', '刘洋', '陈杰', '杨涛', '赵明', '周静', '吴磊', '徐超']
const TEAM_OPTIONS = ['路灯运维一班', '路灯运维二班', '控制中心值班组', '应急抢修队', '夜巡班组', '电气试验班']
const PROJECT_OPTIONS = ['长沙市功能照明提升工程（一期）', '湘江两岸景观照明工程', '五一大道照明改造工程', '岳麓山南路照明提质工程', '芙蓉路隧道照明工程', '先导区智慧路灯新建工程']
const ORG_OPTIONS = ['长沙市城市照明运营中心', '岳麓片区运维班组', '芙蓉片区运维班组', '天心片区运维班组', '开福片区运维班组', '雨花片区运维班组', '望城片区运维班组']
const LEVEL_OPTIONS = ['力唯中天股份产业园', '园区地面', '1栋', '4栋', '充电桩区域', '园区道路', '路灯展厅']
const TICKET_TYPE_OPTIONS = ['力唯中天园区巡检', '11月6号灯具故障模板', '灯具故障模板', '单灯故障自动派单', '巡检模板']
const CATEGORY_OPTIONS = ['配电柜', '控制设备', '变压器', '灯头', '单灯', '地笼']

export default {
  key: 'ops',
  name: '运营管理与作业协同',
  short: '运营管理',
  icon: 'Tickets',
  home: '/ops/service/workorders',
  groups: [
    // ───────────────────────── 运维服务组 ─────────────────────────
    group('运维服务组', [
      legacyLeaf('工单概览', '/ops/service/workorders', 'opsTicket/DispatchPool.vue'),
      legacyLeaf('员工详细档案', '/ops/service/person-detail', 'opsOrg/PersonDetail.vue'),
      legacyLeaf('告警自动派单', '/ops/service/auto-dispatch', 'opsTicket/AutoDispatch.vue'),
      legacyLeaf('我的工单', '/ops/service/my-tickets', 'opsTicket/MyDesk.vue'),
      legacyLeaf('工单统计', '/ops/service/stat-board', 'opsTicket/StatBoard.vue'),
      legacyLeaf('抢修与停电研判', '/ops/service/outage', 'opsEmergency/OutageDispatch.vue'),
      legacyLeaf('施工管理总览', '/ops/service/construction', 'opsTicket/ConstructionOverview.vue'),
      legacyLeaf('告警处置汇总', '/ops/service/alarm-summary', 'opsTicket/AlarmSummary.vue'),
      legacyLeaf('检修工单汇总', '/ops/service/repair-summary', 'opsTicket/RepairSummary.vue'),
      legacyLeaf('委外工单管理', '/ops/service/outsourcing', 'opsTicket/Outsourcing.vue'),
      legacyLeaf('工单升级规则', '/ops/service/escalation', 'opsTicket/EscalationRule.vue'),
      legacyLeaf('巡检计划配置', '/ops/service/patrol-plan', 'opsOrg/PatrolPlan.vue'),
      legacyLeaf('巡检执行与轨迹', '/ops/service/patrol-record', 'opsOrg/PatrolRecord.vue'),
      legacyLeaf('组织架构与人员', '/ops/service/org-chart', 'opsOrg/OrgChart.vue'),
      legacyLeaf('智能调度看板', '/ops/service/dispatch-board', 'opsOrg/DispatchBoard.vue'),
      legacyLeaf('绩效考核', '/ops/service/performance', 'opsOrg/PerformanceBoard.vue'),
      legacyLeaf('证书到期提醒', '/ops/service/cert-center', 'opsOrg/CertCenter.vue'),
      legacyLeaf('员工技能档案', '/ops/service/skills', 'opsOrg/SkillMatrix.vue'),
      legacyLeaf('员工工作量监控', '/ops/service/workload', 'opsOrg/LoadBoard.vue'),
      leaf('工单类型配置', '/ops/service/ticket-types', {
        title: '工单类型配置',
        desc: '维护工单类型及启用状态，启用后的类型用于创建工单与告警自动派单（参考系统 工单管理 / 工单类型配置 复刻）',
        icon: 'Tickets',
        toolbar: ['新增', '删除'],
        filters: [filter('typeName', '工单类型名称', 'input', null, { placeholder: '请输入工单类型名称' })],
        columns: [
          col('typeName', '工单类型名称'),
          col('creator', '创建人', { width: 120 }),
          col('createdAt', '创建时间', { width: 170, time: true }),
          col('status', '工单状态', { width: 100, options: ['启用', '停用'] })
        ],
        actions: ['详情', '停用', '删除'],
        form: [
          field('typeName', '工单类型名称', 'input', true),
          field('status', '工单状态', 'select', true, ['启用', '停用']),
          field('remark', '配置说明', 'textarea')
        ],
        rows: [
          { typeName: '力唯中天园区巡检', creator: 'admin', createdAt: '2025-03-13 21:18', status: '启用' },
          { typeName: '11月6号灯具故障模板', creator: 'test08', createdAt: '2024-11-06 14:35', status: '启用' },
          { typeName: '灯具故障模板', creator: 'test08', createdAt: '2024-10-24 10:18', status: '启用' },
          { typeName: '单灯故障自动派单', creator: 'fangchao', createdAt: '2024-03-01 14:10', status: '启用' },
          { typeName: '巡检模板', creator: 'admin', createdAt: '2023-12-08 16:06', status: '启用' }
        ]
      }),
      leaf('工单模板配置', '/ops/service/ticket-template', {
        title: '工单模板配置',
        desc: '配置工单类型基本信息、工单模板控件与审批流程（参考系统 工单管理 / 新增工单配置 复刻）',
        icon: 'SetUp',
        tabs: [
          {
            name: '基本信息',
            toolbar: ['新增', '删除'],
            filters: [filter('typeName', '工单类型名称', 'input', null, { placeholder: '请输入1-20个字' })],
            columns: [
              col('typeName', '工单类型名称'),
              col('creator', '创建人', { width: 110 }),
              col('createdAt', '创建时间', { width: 160, time: true }),
              col('templateCount', '模板控件数', { width: 100 }),
              col('status', '工单状态', { width: 90, options: ['启用', '停用'] })
            ],
            actions: ['详情', '修改'],
            form: [
              field('typeName', '工单类型名称', 'input', true, null, { placeholder: '请输入1-20个字' }),
              field('status', '工单状态', 'select', true, ['启用', '停用']),
              field('remark', '配置说明', 'textarea')
            ],
            rows: [
              { typeName: '力唯中天园区巡检', creator: 'admin', createdAt: '2025-03-13 21:18', templateCount: 6, status: '启用' },
              { typeName: '11月6号灯具故障模板', creator: 'test08', createdAt: '2024-11-06 14:35', templateCount: 5, status: '启用' },
              { typeName: '灯具故障模板', creator: 'test08', createdAt: '2024-10-24 10:18', templateCount: 8, status: '启用' },
              { typeName: '单灯故障自动派单', creator: 'fangchao', createdAt: '2024-03-01 14:10', templateCount: 4, status: '启用' },
              { typeName: '巡检模板', creator: 'admin', createdAt: '2023-12-08 16:06', templateCount: 6, status: '启用' }
            ]
          },
          {
            name: '工单模板',
            toolbar: ['新增控件'],
            filters: [filter('controlName', '控件名', 'input', null, { placeholder: '请输入控件名' })],
            columns: [
              col('controlName', '控件名'),
              col('controlType', '控件分类', { width: 100 }),
              col('required', '是否必填', { width: 90, options: ['是', '否'] }),
              col('defaultValue', '默认值'),
              col('sort', '排序', { width: 70 })
            ],
            actions: ['修改', '删除'],
            form: [
              field('controlName', '控件名', 'select', true, ['单行输入框', '多行输入框', '数字输入框', '单选框', '多选框', '字典数据选择', '时间选择', '日期选择', '时间和日期', '图片', '备注', '人员', '位置信息', '附件']),
              field('controlType', '控件分类', 'select', true, ['输入类', '数字类', '选择类', '时间类', '附件类', '位置类', '文本类']),
              field('required', '是否必填', 'select', true, ['是', '否'])
            ],
            rows: [
              { controlName: '单行输入框', controlType: '输入类', required: '是', defaultValue: '-', sort: 1 },
              { controlName: '多行输入框', controlType: '输入类', required: '否', defaultValue: '-', sort: 2 },
              { controlName: '数字输入框', controlType: '数字类', required: '否', defaultValue: '0', sort: 3 },
              { controlName: '单选框', controlType: '选择类', required: '否', defaultValue: '选项1', sort: 4 },
              { controlName: '多选框', controlType: '选择类', required: '否', defaultValue: '选项1', sort: 5 },
              { controlName: '字典数据选择', controlType: '选择类', required: '否', defaultValue: '-', sort: 6 },
              { controlName: '时间选择', controlType: '时间类', required: '否', defaultValue: '-', sort: 7 },
              { controlName: '日期选择', controlType: '时间类', required: '否', defaultValue: '-', sort: 8 },
              { controlName: '时间和日期', controlType: '时间类', required: '否', defaultValue: '-', sort: 9 },
              { controlName: '图片', controlType: '附件类', required: '否', defaultValue: '-', sort: 10 },
              { controlName: '备注', controlType: '文本类', required: '否', defaultValue: '-', sort: 11 },
              { controlName: '人员', controlType: '选择类', required: '否', defaultValue: '-', sort: 12 },
              { controlName: '位置信息', controlType: '位置类', required: '否', defaultValue: '-', sort: 13 },
              { controlName: '附件', controlType: '附件类', required: '否', defaultValue: '-', sort: 14 }
            ]
          },
          {
            name: '流程设计',
            toolbar: ['新增'],
            filters: [filter('nodeName', '节点名称', 'input', null, { placeholder: '请输入节点名称' })],
            columns: [
              col('seq', '节点序号', { width: 80 }),
              col('nodeName', '节点名称'),
              col('handler', '处理人'),
              col('limit', '办理时限(小时)', { width: 110 }),
              col('status', '节点状态', { width: 90, options: ['启用', '停用'] })
            ],
            actions: ['修改', '删除'],
            form: [
              field('nodeName', '节点名称', 'input', true),
              field('handler', '处理人', 'input', true),
              field('limit', '办理时限(小时)', 'number')
            ],
            rows: [
              { seq: 1, nodeName: '起始节点', handler: '请选择处理人', limit: 0, status: '启用' },
              { seq: 2, nodeName: '片区处理', handler: '张伟', limit: 4, status: '启用' },
              { seq: 3, nodeName: '归档确认', handler: '王敏', limit: 2, status: '启用' }
            ]
          }
        ]
      })
    ], 'Tickets'),

    // ───────────────────────── 智能安防组 ─────────────────────────
    group('智能安防组', [
      legacyLeaf('安防总览', '/ops/security/overview', 'security/SecurityOverview.vue'),
      legacyLeaf('井盖防偷', '/ops/security/manhole', 'security/ManholeGuard.vue'),
      legacyLeaf('AI 周界防护', '/ops/security/perimeter', 'security/PerimeterGuard.vue'),
      legacyLeaf('应急对讲 SOS', '/ops/security/sos', 'security/SosPillar.vue')
    ], 'Lock'),

    // ───────────────────────── 施工与运维车辆管理组 ─────────────────────────
    group('施工与运维车辆管理组', [
      legacyLeaf('车辆台账', '/ops/vehicle/ledger', 'vehicle/VehicleLedger.vue'),
      legacyLeaf('车辆调度', '/ops/vehicle/schedule', 'vehicle/VehicleSchedule.vue'),
      legacyLeaf('车辆费用台账', '/ops/vehicle/expense', 'vehicle/VehicleExpense.vue'),
      legacyLeaf('车辆轨迹与考核', '/ops/vehicle/perf', 'opsOrg/VehiclePerf.vue'),
      leaf('作业过程监控', '/ops/vehicle/process-monitor', {
        title: '作业过程监控',
        desc: '对出车、到达作业点、作业过程与收车全过程进行定位监控与轨迹留痕',
        icon: 'Monitor',
        stats: [
          stat('今日出车', '26', '车次', 'primary', '在线车辆 18 辆'),
          stat('作业中', '9', '车次', 'success', '全部在围栏范围内'),
          stat('轨迹偏移告警', '2', '条', 'warning', '已通知驾驶员'),
          stat('平均作业时长', '46', '分钟', 'info', '较昨日 -3 分钟')
        ],
        filters: [
          filter('vehicleNo', '车牌号', 'input', null, { placeholder: '请输入车牌号' }),
          filter('status', '作业状态', 'select', ['待出车', '行驶中', '作业中', '已收车'])
        ],
        columns: [
          col('taskNo', '作业单号', { width: 140 }),
          col('vehicleNo', '车牌号', { width: 110 }),
          col('driver', '驾驶员', { width: 90 }),
          col('workType', '作业类型', { options: ['巡检', '维修', '抢修', '保养', '运输'] }),
          col('location', '作业位置'),
          col('status', '作业状态', { width: 96, options: ['待出车', '行驶中', '作业中', '已收车'] }),
          col('startAt', '开始时间', { width: 160, time: true }),
          col('endAt', '结束时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['详情', '处理', '导出'],
        form: [
          field('vehicleNo', '车牌号', 'input', true),
          field('driver', '驾驶员', 'select', true, PEOPLE_OPTIONS),
          field('workType', '作业类型', 'select', true, ['巡检', '维修', '抢修', '保养', '运输']),
          field('location', '作业位置', 'input', true),
          field('remark', '作业说明', 'textarea')
        ]
      })
    ], 'Van'),

    // ───────────────────────── 工程档案管理组 ─────────────────────────
    group('工程档案管理组', [
      legacyLeaf('工程项目台账', '/ops/archive/project-ledger', 'project/ProjectLedger.vue'),
      legacyLeaf('施工进度', '/ops/archive/project-progress', 'project/ProjectProgress.vue'),
      legacyLeaf('验收与结项', '/ops/archive/project-accept', 'project/ProjectAccept.vue'),
      leaf('项目备案', '/ops/archive/filing', {
        title: '项目备案',
        desc: '工程项目立项备案、建设内容与参建单位登记，关联资产与设备台账',
        icon: 'Folder',
        stats: [
          stat('在册项目', '26', '个', 'primary', '在建 8 · 竣工 18'),
          stat('本年新备案', '6', '个', 'info', '总投资 8,640 万元'),
          stat('待完善资料', '3', '个', 'warning', '缺立项批复'),
          stat('已归档项目', '18', '个', 'success', '归档率 69.2%')
        ],
        filters: [
          filter('projectName', '项目名称', 'input', null, { placeholder: '请输入项目名称' }),
          filter('status', '备案状态', 'select', ['待备案', '已备案', '已退回'])
        ],
        columns: [
          col('filingNo', '备案编号', { width: 140 }),
          col('projectName', '项目名称'),
          col('buildUnit', '建设单位'),
          col('contractor', '施工单位'),
          col('investAmount', '总投资(万元)'),
          col('startDate', '开工日期', { width: 110 }),
          col('status', '备案状态', { width: 96, options: ['待备案', '已备案', '已退回'] }),
          col('filingAt', '备案时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['审批通过', '驳回', '详情', '归档'],
        form: [
          field('projectName', '项目名称', 'input', true),
          field('buildUnit', '建设单位', 'input', true),
          field('contractor', '施工单位', 'input', true),
          field('investAmount', '总投资(万元)', 'number', true),
          field('startDate', '开工日期', 'date', true),
          field('remark', '建设内容', 'textarea')
        ]
      }),
      leaf('过程资料与影像', '/ops/archive/process', {
        title: '过程资料与影像',
        desc: '施工过程资料、隐蔽工程记录与现场影像按项目归档和调阅',
        icon: 'Picture',
        stats: [
          stat('资料总数', '1,286', '份', 'primary', '覆盖 26 个项目'),
          stat('本月新增', '86', '份', 'info', '含影像 52 张'),
          stat('待补全资料', '12', '份', 'warning', '缺监理签认'),
          stat('已归档', '1,274', '份', 'success', '归档率 99.1%')
        ],
        filters: [
          filter('projectName', '所属项目', 'input', null, { placeholder: '请输入项目名称' }),
          filter('materialType', '资料类型', 'select', ['施工记录', '隐蔽工程', '影像资料', '设计变更', '监理资料'])
        ],
        columns: [
          col('materialNo', '资料编号', { width: 140 }),
          col('projectName', '所属项目'),
          col('materialType', '资料类型', { options: ['施工记录', '隐蔽工程', '影像资料', '设计变更', '监理资料'] }),
          col('fileName', '资料名称'),
          col('uploader', '上传人', { width: 90 }),
          col('uploadAt', '上传时间', { width: 160, time: true }),
          col('status', '归档状态', { width: 96, options: ['待审核', '已归档', '已退回'] })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['确认', '归档', '详情', '导出'],
        form: [
          field('projectName', '所属项目', 'select', true, PROJECT_OPTIONS),
          field('materialType', '资料类型', 'select', true, ['施工记录', '隐蔽工程', '影像资料', '设计变更', '监理资料']),
          field('fileName', '资料名称', 'input', true),
          field('uploader', '上传人', 'select', true, PEOPLE_OPTIONS),
          field('remark', '资料说明', 'textarea')
        ]
      }),
      leaf('竣工移交与接入', '/ops/archive/handover', {
        title: '竣工移交与接入',
        desc: '竣工项目验收移交、资产清点与运维接入登记，确保资产台账闭环',
        icon: 'Finished',
        stats: [
          stat('待移交项目', '5', '个', 'warning', '含 2 个已验收项目'),
          stat('本月完成移交', '3', '个', 'success', '移交资产 286 项'),
          stat('接入运维系统', '24', '个', 'primary', '接入率 92.3%'),
          stat('移交遗留问题', '4', '项', 'danger', '质保期内整改')
        ],
        filters: [
          filter('projectName', '项目名称', 'input', null, { placeholder: '请输入项目名称' }),
          filter('status', '移交状态', 'select', ['待移交', '移交中', '已移交', '已退回'])
        ],
        columns: [
          col('handoverNo', '移交单号', { width: 140 }),
          col('projectName', '项目名称'),
          col('handoverUnit', '移交单位'),
          col('receiver', '接收单位'),
          col('assetCount', '移交资产数'),
          col('handoverDate', '移交日期', { width: 110 }),
          col('status', '移交状态', { width: 96, options: ['待移交', '移交中', '已移交', '已退回'] }),
          col('handler', '经办人', { width: 90 })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['确认', '签收', '归档', '详情'],
        form: [
          field('projectName', '项目名称', 'select', true, PROJECT_OPTIONS),
          field('handoverUnit', '移交单位', 'input', true),
          field('receiver', '接收单位', 'select', true, ORG_OPTIONS),
          field('assetCount', '移交资产数', 'number', true),
          field('handoverDate', '移交日期', 'date', true),
          field('remark', '移交说明', 'textarea')
        ]
      }),
      leaf('整改与质保', '/ops/archive/warranty', {
        title: '整改与质保',
        desc: '质保期内缺陷登记、整改通知、复验销项与质保金管理',
        icon: 'Tools',
        stats: [
          stat('质保期内项目', '12', '个', 'primary', '质保金 86.4 万元'),
          stat('待整改缺陷', '7', '项', 'warning', '逾期 1 项'),
          stat('本月销项', '15', '项', 'success', '销项率 88.2%'),
          stat('质保到期提醒', '2', '个', 'info', '90 日内到期')
        ],
        filters: [
          filter('projectName', '项目名称', 'input', null, { placeholder: '请输入项目名称' }),
          filter('status', '整改状态', 'select', ['待整改', '整改中', '待复验', '已销项'])
        ],
        columns: [
          col('issueNo', '缺陷编号', { width: 140 }),
          col('projectName', '项目名称'),
          col('defectDesc', '缺陷描述'),
          col('dutyUnit', '责任单位'),
          col('deadline', '整改期限', { width: 110 }),
          col('status', '整改状态', { width: 96, options: ['待整改', '整改中', '待复验', '已销项'] }),
          col('closeAt', '销项时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['处理', '确认', '归档', '详情'],
        form: [
          field('projectName', '项目名称', 'select', true, PROJECT_OPTIONS),
          field('defectDesc', '缺陷描述', 'input', true),
          field('dutyUnit', '责任单位', 'input', true),
          field('deadline', '整改期限', 'date', true),
          field('remark', '整改要求', 'textarea')
        ]
      })
    ], 'Folder'),

    // ───────────────────────── 二维板实施与验收组 ─────────────────────────
    group('二维板实施与验收组', [
      legacyLeaf('实施范围管理', '/ops/plate/scope', 'plate/PlateScope.vue'),
      legacyLeaf('二维板实施分包', '/ops/plate/split', 'plate/PlateSplit.vue'),
      legacyLeaf('二维板管理', '/ops/plate/ledger', 'plate/PlateLedger.vue'),
      legacyLeaf('施工队与账号', '/ops/plate/teams', 'plate/PlateTeams.vue'),
      legacyLeaf('二维板验收', '/ops/plate/accept', 'plate/PlateAccept.vue')
    ], 'Postcard'),

    // ───────────────────────── 设备设施与资产管理组 ─────────────────────────
    group('设备设施与资产管理组', [
      legacyLeaf('资产清单', '/ops/asset/ledger', 'assetManage/AssetLedger.vue'),
      legacyLeaf('资产处置', '/ops/asset/scrap', 'assetManage/AssetScrap.vue'),
      legacyLeaf('资产盘点', '/ops/asset/check', 'assetManage/AssetCheck.vue'),
      legacyLeaf('资产折旧', '/ops/asset/depreciation', 'assetManage/AssetDepreciation.vue'),
      legacyLeaf('编码设置', '/ops/asset/code-rule', 'assetManage/QrCodeIssue.vue'),
      legacyLeaf('灯杆码生成', '/ops/asset/pole-code', 'assetManage/PoleCodeIssue.vue'),
      legacyLeaf('维保项目配置', '/ops/asset/maintenance-item', 'assetManage/MaintenanceItem.vue'),
      legacyLeaf('维保记录查询', '/ops/asset/maintenance-record', 'assetManage/MaintenanceRecord.vue'),
      legacyLeaf('年限节点预警', '/ops/asset/age-alert', 'assetManage/AgeAlert.vue'),
      leaf('资产入库', '/ops/asset/stock-in', {
        title: '资产入库',
        desc: '资产入库单据登记与明细管理，支持单个/批量入库与自动编码（参考系统 资产管理 / 资产入库 复刻）',
        icon: 'Box',
        toolbar: ['新增单据'],
        filters: [
          filter('docNo', '单据编号', 'input', null, { placeholder: '请输入单据编号' }),
          filter('handler', '入库处理人', 'input', null, { placeholder: '请输入入库处理人' })
        ],
        columns: [
          col('docNo', '单据编号', { width: 180 }),
          col('handler', '入库处理人', { width: 120 }),
          col('stockInAt', '入库时间', { width: 130 }),
          col('remark', '入库备注')
        ],
        actions: ['详情', '删除'],
        form: [
          field('handler', '入库处理人', 'input', true),
          field('stockInAt', '入库日期', 'date', true),
          field('assetCategory', '资产类别', 'select', true, CATEGORY_OPTIONS),
          field('assetName', '资产名称', 'input', true),
          field('assetCode', '资产编码', 'input', true),
          field('remark', '入库备注', 'textarea')
        ],
        rows: [
          { docNo: 'ZCRK202503140002', handler: 'admin', stockInAt: '2025-03-14', remark: '-' },
          { docNo: 'ZCRK202410300001', handler: 'test08', stockInAt: '2024-10-30', remark: '100个样品灯头' }
        ]
      }),
      leaf('资产领用', '/ops/asset/requisition', {
        title: '资产领用',
        desc: '资产领用单据与领用资产明细管理（参考系统 资产管理 / 资产领用 复刻）',
        icon: 'TakeawayBox',
        toolbar: ['新增单据'],
        filters: [
          filter('docNo', '单据编号', 'input', null, { placeholder: '请输入单据编号' }),
          filter('handler', '领用处理人', 'input', null, { placeholder: '请输入领用处理人' })
        ],
        columns: [
          col('docNo', '单据编号', { width: 180 }),
          col('handler', '领用处理人', { width: 120 }),
          col('requisitionAt', '领用时间', { width: 130 }),
          col('remark', '领用备注')
        ],
        actions: ['详情', '删除'],
        form: [
          field('handler', '领用处理人', 'input', true),
          field('requisitionAt', '领用时间', 'date', true),
          field('remark', '领用备注', 'textarea')
        ],
        rows: [
          { docNo: 'ZCLY202410300001', handler: 'test08', requisitionAt: '2024-10-30', remark: '-' }
        ]
      }),
      leaf('资产退库', '/ops/asset/return', {
        title: '资产退库',
        desc: '资产退库单据与退库资产明细管理（参考系统 资产管理 / 资产退库 复刻）',
        icon: 'RefreshLeft',
        toolbar: ['新增单据'],
        filters: [
          filter('docNo', '单据编号', 'input', null, { placeholder: '请输入单据编号' }),
          filter('handler', '领用处理人', 'input', null, { placeholder: '请输入领用处理人' })
        ],
        columns: [
          col('docNo', '单据编号', { width: 180 }),
          col('handler', '领用处理人', { width: 120 }),
          col('returnAt', '退库时间', { width: 130 }),
          col('remark', '退库备注')
        ],
        actions: ['详情', '删除'],
        form: [
          field('handler', '退库处理人', 'input', true),
          field('returnAt', '退库时间', 'date', true),
          field('remark', '退库备注', 'textarea')
        ],
        rows: [
          { docNo: 'ZCTK202410300001', handler: 'test08', returnAt: '2024-10-30', remark: '-' }
        ]
      }),
      leaf('资产维修', '/ops/asset/repair', {
        title: '资产维修',
        desc: '资产报修单据、工单类型关联与维修明细管理（参考系统 资产管理 / 资产维修 复刻）',
        icon: 'Tools',
        toolbar: ['新增单据'],
        filters: [
          filter('docNo', '单据编号', 'input', null, { placeholder: '请输入单据编号' }),
          filter('reporter', '报修人', 'input', null, { placeholder: '请输入报修人' })
        ],
        columns: [
          col('docNo', '单据编号', { width: 180 }),
          col('reporter', '报修人', { width: 100 }),
          col('reportAt', '报修时间', { width: 130 }),
          col('ticketType', '工单类型', { options: TICKET_TYPE_OPTIONS }),
          col('remark', '报修备注')
        ],
        actions: ['详情', '删除'],
        form: [
          field('reporter', '报修人', 'input', true),
          field('reportAt', '报修时间', 'date', true),
          field('ticketType', '工单类型', 'select', true, TICKET_TYPE_OPTIONS),
          field('remark', '报修备注', 'textarea')
        ],
        rows: [
          { docNo: 'ZCWX202410300001', reporter: 'test08', reportAt: '2024-10-30', ticketType: '灯具故障模板', remark: '-' }
        ]
      }),
      leaf('资产分类', '/ops/asset/category', {
        title: '资产分类',
        desc: '资产分类树维护与分类编码管理，覆盖配电箱、箱变、路灯等资产层级（参考系统 资产管理 / 资产分类 复刻）',
        icon: 'Grid',
        toolbar: ['新增分类', '删除'],
        filters: [
          filter('categoryName', '分类名称', 'input', null, { placeholder: '请输入分类名称' }),
          filter('status', '状态', 'select', ['启用', '停用'])
        ],
        columns: [
          col('categoryName', '分类名称'),
          col('categoryCode', '分类编码', { width: 120 }),
          col('parentName', '上级分类', { width: 120 }),
          col('assetCount', '资产数量', { width: 90 }),
          col('sort', '排序', { width: 70 }),
          col('status', '状态', { width: 84, options: ['启用', '停用'] })
        ],
        actions: ['详情', '修改', '删除'],
        form: [
          field('categoryName', '分类名称', 'input', true),
          field('categoryCode', '分类编码', 'input', true),
          field('parentName', '上级分类', 'select', false, ['无', '配电箱层级', '箱变层级', '路灯层级']),
          field('sort', '排序', 'number'),
          field('remark', '备注', 'textarea')
        ],
        rows: [
          { categoryName: '配电箱层级', categoryCode: 'FL-01', parentName: '无', assetCount: 86, sort: 1, status: '启用' },
          { categoryName: '配电柜', categoryCode: 'FL-0101', parentName: '配电箱层级', assetCount: 48, sort: 2, status: '启用' },
          { categoryName: '控制设备', categoryCode: 'FL-0102', parentName: '配电箱层级', assetCount: 38, sort: 3, status: '启用' },
          { categoryName: '箱变层级', categoryCode: 'FL-02', parentName: '无', assetCount: 22, sort: 4, status: '启用' },
          { categoryName: '变压器', categoryCode: 'FL-0201', parentName: '箱变层级', assetCount: 22, sort: 5, status: '启用' },
          { categoryName: '路灯层级', categoryCode: 'FL-03', parentName: '无', assetCount: 73, sort: 6, status: '启用' },
          { categoryName: '灯头', categoryCode: 'FL-0301', parentName: '路灯层级', assetCount: 31, sort: 7, status: '启用' },
          { categoryName: '单灯', categoryCode: 'FL-0302', parentName: '路灯层级', assetCount: 26, sort: 8, status: '启用' },
          { categoryName: '地笼', categoryCode: 'FL-0303', parentName: '路灯层级', assetCount: 16, sort: 9, status: '启用' }
        ]
      })
    ], 'House'),

    // ───────────────────────── 电网/电路知识库组 ─────────────────────────
    group('电网/电路知识库组', [
      legacyLeaf('知识总览', '/ops/knowledge/overview', 'gridKnowledge/Overview.vue'),
      legacyLeaf('竣工图纸与档案', '/ops/knowledge/drawings', 'gridKnowledge/Drawings.vue'),
      legacyLeaf('电路参数库', '/ops/knowledge/params', 'gridKnowledge/Params.vue'),
      legacyLeaf('故障处置知识库', '/ops/knowledge/troubleshooting', 'gridKnowledge/Troubleshooting.vue'),
      legacyLeaf('施工工艺库', '/ops/knowledge/construction', 'gridKnowledge/Construction.vue')
    ], 'Files'),

    // ───────────────────────── 控制中心值班管理组 ─────────────────────────
    group('控制中心值班管理组', [
      legacyLeaf('值班排班表', '/ops/duty/schedule', 'opsOrg/DutySchedule.vue'),
      leaf('值班台席', '/ops/duty/console', {
        title: '值班台席',
        desc: '控制中心值班台席交接班、值班日志与在岗状态管理',
        icon: 'Monitor',
        stats: [
          stat('在岗值班员', '6', '人', 'primary', '白班 4 · 夜班 2'),
          stat('值班台席', '4', '个', 'info', '全部在线'),
          stat('待交接事项', '3', '项', 'warning', '含告警跟进 2 项'),
          stat('今日值班日志', '12', '条', 'success', '已填写完整')
        ],
        filters: [
          filter('shift', '班次', 'select', ['白班', '夜班']),
          filter('status', '在岗状态', 'select', ['在岗', '交接中', '离岗'])
        ],
        columns: [
          col('seatNo', '台席编号', { width: 120 }),
          col('dutyUser', '值班员', { width: 90 }),
          col('shift', '班次', { width: 80, options: ['白班', '夜班'] }),
          col('post', '值班岗位', { options: ['总值班', '调度席', '监控席', '资料席'] }),
          col('checkInAt', '签到时间', { width: 160, time: true }),
          col('status', '在岗状态', { width: 96, options: ['在岗', '交接中', '离岗'] }),
          col('handover', '交接事项')
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['签收', '确认', '详情', '上报'],
        form: [
          field('dutyUser', '值班员', 'select', true, PEOPLE_OPTIONS),
          field('shift', '班次', 'select', true, ['白班', '夜班']),
          field('post', '值班岗位', 'select', true, ['总值班', '调度席', '监控席', '资料席']),
          field('handover', '交接事项', 'textarea')
        ]
      }),
      leaf('告警接收与闭环', '/ops/duty/alarm-loop', {
        title: '告警接收与闭环',
        desc: '控制中心告警接收、分级确认、派单跟踪与闭环归档',
        icon: 'Bell',
        stats: [
          stat('今日告警', '36', '条', 'warning', '一级 2 · 二级 11 · 三级 23'),
          stat('已确认', '30', '条', 'info', '确认及时率 96.8%'),
          stat('已闭环', '26', '条', 'success', '平均闭环时长 42 分钟'),
          stat('待闭环', '10', '条', 'danger', '超时 1 条')
        ],
        filters: [
          filter('alarmLevel', '告警级别', 'select', ['一级告警', '二级告警', '三级告警']),
          filter('status', '处置状态', 'select', ['待确认', '已确认', '已派单', '已归档'])
        ],
        columns: [
          col('alarmNo', '告警编号', { width: 140 }),
          col('alarmLevel', '告警级别', { width: 96, options: ['一级告警', '二级告警', '三级告警'] }),
          col('alarmType', '告警类型', { pool: 'reasons' }),
          col('source', '告警来源', { width: 110, options: ['控制底座', '智能安防', '视频监控', '人工上报'] }),
          col('alarmAt', '告警时间', { width: 160, time: true }),
          col('status', '处置状态', { width: 96, options: ['待确认', '已确认', '已派单', '已归档'] }),
          col('handler', '处理人', { width: 90 }),
          col('closeAt', '闭环时间', { width: 160, time: true })
        ],
        toolbar: ['批量导出'],
        actions: ['确认', '派单', '处理', '归档', '详情'],
        form: [
          field('alarmType', '告警类型', 'select', true, ['设备掉电告警', '设备离线告警', '灯具调光异常', '漏电电流超限', '箱门异常开启']),
          field('alarmLevel', '告警级别', 'select', true, ['一级告警', '二级告警', '三级告警']),
          field('source', '告警来源', 'select', true, ['控制底座', '智能安防', '视频监控', '人工上报']),
          field('handler', '处理人', 'select', true, PEOPLE_OPTIONS),
          field('remark', '处置说明', 'textarea')
        ]
      }),
      leaf('远程调度', '/ops/duty/remote-dispatch', {
        title: '远程调度',
        desc: '值班调度员远程派单、调取预案与调度抢修队伍、车辆资源',
        icon: 'Promotion',
        stats: [
          stat('今日调度指令', '18', '条', 'primary', '已回执 16 条'),
          stat('待响应', '2', '条', 'warning', '抢修派单 2 条'),
          stat('在线队伍', '6', '支', 'success', '抢修队 2 支待命'),
          stat('平均响应时长', '4.6', '分钟', 'info', '达标率 92%')
        ],
        filters: [
          filter('dispatchType', '调度类型', 'select', ['抢修派单', '巡检派工', '车辆调度', '物资调配']),
          filter('status', '执行状态', 'select', ['待响应', '执行中', '已完成', '已取消'])
        ],
        columns: [
          col('dispatchNo', '调度编号', { width: 140 }),
          col('dispatchType', '调度类型', { options: ['抢修派单', '巡检派工', '车辆调度', '物资调配'] }),
          col('target', '调度对象'),
          col('content', '调度内容'),
          col('dispatcher', '调度人', { width: 90 }),
          col('status', '执行状态', { width: 96, options: ['待响应', '执行中', '已完成', '已取消'] }),
          col('dispatchAt', '调度时间', { width: 160, time: true }),
          col('receiptAt', '回执时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['派单', '执行', '确认', '详情'],
        form: [
          field('dispatchType', '调度类型', 'select', true, ['抢修派单', '巡检派工', '车辆调度', '物资调配']),
          field('target', '调度对象', 'input', true),
          field('content', '调度内容', 'input', true),
          field('dispatcher', '调度人', 'select', true, PEOPLE_OPTIONS),
          field('remark', '调度说明', 'textarea')
        ]
      }),
      leaf('专项值守', '/ops/duty/special', {
        title: '专项值守',
        desc: '重大活动、节假日、恶劣天气等专项值守任务编排与到位签到',
        icon: 'Calendar',
        stats: [
          stat('专项任务', '5', '个', 'primary', '本月 2 个'),
          stat('值守点位', '12', '处', 'info', '重点区域 4 处'),
          stat('到位率', '98.6', '%', 'success', '签到 70 / 71'),
          stat('待签到', '1', '人次', 'warning', '夜间巡查岗')
        ],
        filters: [
          filter('specialType', '专项类型', 'select', ['重大活动', '节假日', '恶劣天气', '迎检保障']),
          filter('status', '值守状态', 'select', ['待开始', '值守中', '已结束'])
        ],
        columns: [
          col('taskNo', '专项编号', { width: 140 }),
          col('taskName', '专项任务名称'),
          col('specialType', '专项类型', { options: ['重大活动', '节假日', '恶劣天气', '迎检保障'] }),
          col('dutyRange', '值守时段', { width: 130 }),
          col('dutyUser', '值守人员', { width: 100 }),
          col('location', '值守点位'),
          col('status', '值守状态', { width: 96, options: ['待开始', '值守中', '已结束'] }),
          col('checkCount', '到位人次', { width: 90 })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['签收', '上报', '确认', '详情'],
        form: [
          field('taskName', '专项任务名称', 'input', true),
          field('specialType', '专项类型', 'select', true, ['重大活动', '节假日', '恶劣天气', '迎检保障']),
          field('dutyRange', '值守时段', 'input', true),
          field('dutyUser', '值守人员', 'select', true, PEOPLE_OPTIONS),
          field('location', '值守点位', 'input', true),
          field('remark', '值守要求', 'textarea')
        ]
      }),
      leaf('值班考核', '/ops/duty/assessment', {
        title: '值班考核',
        desc: '值班人员告警响应、指令执行、交接班规范等指标统计与月度考核',
        icon: 'TrendCharts',
        stats: [
          stat('参评值班员', '12', '人', 'primary', '本月考核周期'),
          stat('优秀', '4', '人', 'success', '得分 ≥ 95'),
          stat('合格', '7', '人', 'info', '得分 80-94'),
          stat('待提升', '1', '人', 'warning', '得分 < 80')
        ],
        filters: [
          filter('dutyUser', '值班员', 'input', null, { placeholder: '请输入值班员姓名' }),
          filter('grade', '考核等级', 'select', ['优秀', '合格', '待提升'])
        ],
        columns: [
          col('dutyUser', '值班员', { width: 90 }),
          col('month', '考核月份', { width: 100 }),
          col('responseScore', '响应及时得分'),
          col('executeScore', '指令执行得分'),
          col('handoverScore', '交接规范得分'),
          col('totalScore', '综合得分'),
          col('grade', '考核等级', { width: 96, options: ['优秀', '合格', '待提升'] }),
          col('evaluator', '考核人', { width: 90 })
        ],
        toolbar: ['批量导出'],
        actions: ['详情', '确认', '导出'],
        form: [
          field('dutyUser', '值班员', 'select', true, PEOPLE_OPTIONS),
          field('month', '考核月份', 'input', true),
          field('responseScore', '响应及时得分', 'number', true),
          field('executeScore', '指令执行得分', 'number', true),
          field('handoverScore', '交接规范得分', 'number', true),
          field('remark', '考核意见', 'textarea')
        ]
      })
    ], 'Calendar'),

    // ───────────────────────── 异常用电管理组 ─────────────────────────
    group('异常用电管理组', [
      leaf('异常用电识别与处置', '/ops/abnormal-power/dispose', {
        title: '异常用电识别与处置',
        desc: '基于电量平衡与负荷曲线识别异常用电台区，下发核查任务、现场取证并记录处置结果',
        icon: 'Warning',
        stats: [
          stat('待核查异常', '12', '条', 'warning', '线损异常 7 · 电量突变 5'),
          stat('本月识别', '46', '条', 'primary', 'AI 识别准确率 91.3%'),
          stat('已处置', '34', '条', 'success', '处置完成率 73.9%'),
          stat('追补电量', '3,860', 'kwh', 'info', '涉及电费 2,316.00 元')
        ],
        charts: [
          chart('bar', '各区域异常用电数量', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区'], [{ name: '异常数量', data: [12, 8, 7, 6, 9, 4] }], { unit: '条' })
        ],
        filters: [
          filter('region', '区域', 'select', REGION_OPTIONS),
          filter('abnormalType', '异常类型', 'select', ['线损异常', '电量突变', '窃电嫌疑', '计量异常', '表计故障']),
          filter('checkStatus', '核查状态', 'select', ['待核查', '核查中', '已核实', '已归档'])
        ],
        columns: [
          col('recordNo', '记录编号', { width: 140 }),
          col('userName', '用电用户'),
          col('region', '所属台区', { pool: 'regions' }),
          col('lineName', '所属线路', { pool: 'roads' }),
          col('abnormalType', '异常类型', { options: ['线损异常', '电量突变', '窃电嫌疑', '计量异常', '表计故障'] }),
          col('lossRate', '线损率(%)'),
          col('powerDiff', '电量差(kwh)'),
          col('checkStatus', '核查状态', { width: 96, options: ['待核查', '核查中', '已核实', '已归档'] })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['处理', '归档', '详情'],
        form: [
          field('userName', '用电用户', 'input', true),
          field('region', '所属台区', 'select', true, REGION_OPTIONS),
          field('lineName', '所属线路', 'select', true, ROAD_OPTIONS),
          field('abnormalType', '异常类型', 'select', true, ['线损异常', '电量突变', '窃电嫌疑', '计量异常', '表计故障']),
          field('powerDiff', '电量差(kwh)', 'number', true),
          field('remark', '现场取证说明', 'textarea')
        ]
      }),
      leaf('电缆接地监测', '/ops/abnormal-power/grounding', {
        title: '电缆接地监测',
        desc: '监测电缆接地电流、接地电阻与断线告警，异常点位派单处置',
        icon: 'Connection',
        stats: [
          stat('监测点位', '86', '处', 'primary', '覆盖 412 公里电缆'),
          stat('接地正常', '82', '处', 'success', '正常率 95.3%'),
          stat('接地异常', '3', '处', 'danger', '岳麓区先导路等'),
          stat('断线告警', '1', '处', 'warning', '已派单处置')
        ],
        filters: [
          filter('region', '区域', 'select', REGION_OPTIONS),
          filter('status', '监测状态', 'select', ['正常', '接地异常', '断线告警', '离线'])
        ],
        columns: [
          col('pointNo', '监测点编号', { width: 140 }),
          col('pointName', '监测点名称'),
          col('region', '所属区域', { pool: 'regions' }),
          col('lineName', '所属线路', { pool: 'roads' }),
          col('groundCurrent', '接地电流(A)'),
          col('groundResistance', '接地电阻(Ω)'),
          col('status', '监测状态', { width: 100, options: ['正常', '接地异常', '断线告警', '离线'] }),
          col('reportAt', '采集时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['详情', '派单', '处理'],
        form: [
          field('pointName', '监测点名称', 'input', true),
          field('lineName', '所属线路', 'select', true, ROAD_OPTIONS),
          field('region', '区域', 'select', true, REGION_OPTIONS),
          field('groundResistance', '接地电阻阈值(Ω)', 'number', true),
          field('remark', '备注', 'textarea')
        ]
      }),
      leaf('损耗台账', '/ops/abnormal-power/loss-ledger', {
        title: '损耗台账',
        desc: '按台区、线路统计供电量与售电量，核算线损率与损耗电量，形成月度线损台账',
        icon: 'DataAnalysis',
        stats: [
          stat('本月供电量', '1,286,400', 'kwh', 'primary', '同比 +3.2%'),
          stat('本月售电量', '1,198,600', 'kwh', 'info', '同比 +2.8%'),
          stat('本月线损电量', '87,800', 'kwh', 'warning', '环比 +1.4%'),
          stat('综合线损率', '6.83', '%', 'success', '低于考核线损 7.5%')
        ],
        charts: [
          chart('bar', '各区域线损率(%)', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区'], [{ name: '线损率', data: [6.2, 6.8, 7.1, 6.5, 5.9, 6.4] }], { unit: '%' })
        ],
        filters: [
          filter('month', '统计月份', 'select', ['2026-12', '2026-11', '2026-10', '2026-09']),
          filter('region', '区域', 'select', REGION_OPTIONS),
          filter('lineName', '线路名称', 'input', null, { placeholder: '请输入线路名称' })
        ],
        columns: [
          col('month', '统计月份', { width: 100, options: ['2026-12', '2026-11', '2026-10', '2026-09'] }),
          col('ledgerNo', '台账编号', { width: 140 }),
          col('region', '区域', { pool: 'regions' }),
          col('lineName', '线路名称', { pool: 'roads' }),
          col('supplyEnergy', '供电量(kwh)'),
          col('saleEnergy', '售电量(kwh)'),
          col('lossEnergy', '线损电量(kwh)'),
          col('lossRate', '线损率(%)'),
          col('status', '达标状态', { width: 90, options: ['达标', '超标'] })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['详情', '导出'],
        form: [
          field('month', '统计月份', 'input', true),
          field('region', '区域', 'select', true, REGION_OPTIONS),
          field('lineName', '线路名称', 'select', true, ROAD_OPTIONS),
          field('supplyEnergy', '供电量(kwh)', 'number', true),
          field('saleEnergy', '售电量(kwh)', 'number', true),
          field('remark', '说明', 'textarea')
        ]
      }),
      leaf('临时用电管控', '/ops/abnormal-power/temp-power', {
        title: '临时用电管控',
        desc: '临时用电申请、审批、到期提醒与现场检查管理，防范私拉乱接与超期用电',
        icon: 'Timer',
        stats: [
          stat('临时用电申请', '18', '单', 'primary', '本月新增 6 单'),
          stat('审批通过', '15', '单', 'success', '通过率 83.3%'),
          stat('即将到期', '3', '单', 'warning', '7 日内到期'),
          stat('超期未拆', '1', '单', 'danger', '已下发整改通知')
        ],
        filters: [
          filter('status', '审批状态', 'select', ['待审批', '审批通过', '已驳回', '已到期']),
          filter('usageType', '用电类型', 'select', ['施工用电', '活动用电', '临时照明', '设备调试'])
        ],
        columns: [
          col('applyNo', '申请单号', { width: 140 }),
          col('applyUser', '申请单位'),
          col('usageType', '用电类型', { options: ['施工用电', '活动用电', '临时照明', '设备调试'] }),
          col('location', '用电位置'),
          col('powerLoad', '用电负荷(kw)'),
          col('startDate', '开始日期', { width: 110 }),
          col('endDate', '结束日期', { width: 110 }),
          col('status', '审批状态', { width: 96, options: ['待审批', '审批通过', '已驳回', '已到期'] })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['审批通过', '驳回', '详情'],
        form: [
          field('applyUser', '申请单位', 'input', true),
          field('usageType', '用电类型', 'select', true, ['施工用电', '活动用电', '临时照明', '设备调试']),
          field('location', '用电位置', 'input', true),
          field('powerLoad', '用电负荷(kw)', 'number', true),
          field('startDate', '开始日期', 'date', true),
          field('endDate', '结束日期', 'date', true)
        ]
      })
    ], 'Warning'),

    // ───────────────────────── 视频监控管理组 ─────────────────────────
    group('视频监控管理组', [
      leaf('实时监控', '/ops/video/realtime', {
        title: '实时监控',
        desc: '按所属产品、所属层级筛选摄像头，查看实时画面并进行云台控制（参考系统 实时监控 复刻）',
        icon: 'VideoCamera',
        toolbar: ['模板设置'],
        filters: [
          filter('product', '所属产品', 'select', ['枪机摄像头', '球机摄像头', 'G420A路灯网关-Pro']),
          filter('level', '所属层级', 'select', LEVEL_OPTIONS),
          filter('kw', '设备名称', 'input', null, { placeholder: '请输入设备名称搜索' })
        ],
        columns: [
          col('cameraName', '摄像头名称'),
          col('onlineStatus', '在线状态', { width: 96, options: ['在线', '离线'] }),
          col('product', '所属产品', { width: 150, options: ['枪机摄像头', '球机摄像头', 'G420A路灯网关-Pro'] }),
          col('level', '所属层级', { width: 130, options: LEVEL_OPTIONS }),
          col('lastOnline', '最后在线时间', { width: 170, time: true })
        ],
        actions: ['查看画面', '云台控制', '详情'],
        form: [
          field('cameraName', '摄像头名称', 'input', true),
          field('product', '所属产品', 'select', true, ['枪机摄像头', '球机摄像头', 'G420A路灯网关-Pro']),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('template', '画面模板', 'select', false, ['单画面', '四分屏', '九分屏'])
        ],
        rows: [
          { cameraName: '特种照明', onlineStatus: '离线', product: '枪机摄像头', level: '1栋', lastOnline: '2026-04-20 09:12:30' },
          { cameraName: '展厅入口', onlineStatus: '离线', product: '枪机摄像头', level: '路灯展厅', lastOnline: '2026-04-25 16:08:12' },
          { cameraName: '路灯全景', onlineStatus: '在线', product: '球机摄像头', level: '园区道路', lastOnline: '2026-04-28 17:53:35' },
          { cameraName: '路灯大屏', onlineStatus: '在线', product: '球机摄像头', level: '路灯展厅', lastOnline: '2026-04-28 17:53:34' },
          { cameraName: '隧道直筒摄像头', onlineStatus: '在线', product: '枪机摄像头', level: '园区道路', lastOnline: '2026-04-28 17:53:35' },
          { cameraName: '意科来展厅', onlineStatus: '在线', product: '枪机摄像头', level: '4栋', lastOnline: '2026-04-28 17:53:35' },
          { cameraName: '展会监控', onlineStatus: '离线', product: '球机摄像头', level: '园区地面', lastOnline: '2026-04-26 11:42:18' },
          { cameraName: '路灯展厅入口', onlineStatus: '离线', product: '枪机摄像头', level: '路灯展厅', lastOnline: '2026-04-27 08:20:05' },
          { cameraName: '路灯展厅操作区监控', onlineStatus: '离线', product: '枪机摄像头', level: '路灯展厅', lastOnline: '2026-04-27 08:20:04' },
          { cameraName: '路灯展厅灯杆区监控', onlineStatus: '离线', product: '枪机摄像头', level: '路灯展厅', lastOnline: '2026-04-27 08:20:03' },
          { cameraName: '路灯展厅隧道区监控', onlineStatus: '离线', product: '枪机摄像头', level: '路灯展厅', lastOnline: '2026-04-27 08:20:02' },
          { cameraName: '路灯展厅模组区监控', onlineStatus: '离线', product: '枪机摄像头', level: '路灯展厅', lastOnline: '2026-04-27 08:20:01' }
        ]
      }),
      leaf('视频回放', '/ops/video/playback', {
        title: '视频回放',
        desc: '按摄像头与时间范围检索录像文件，支持回放、导出与详情查看（参考系统 实时监控 / 视频回放 复刻）',
        icon: 'VideoPlay',
        filters: [
          filter('cameraName', '摄像头名称', 'input', null, { placeholder: '请输入设备名称搜索' }),
          filter('product', '所属产品', 'select', ['枪机摄像头', '球机摄像头', 'G420A路灯网关-Pro']),
          filter('level', '所属层级', 'select', LEVEL_OPTIONS)
        ],
        columns: [
          col('cameraName', '摄像头名称'),
          col('product', '所属产品', { width: 150, options: ['枪机摄像头', '球机摄像头', 'G420A路灯网关-Pro'] }),
          col('level', '所属层级', { width: 130, options: LEVEL_OPTIONS }),
          col('recordAt', '录像开始时间', { width: 170, time: true }),
          col('duration', '录像时长(分钟)'),
          col('fileSize', '文件大小(MB)'),
          col('status', '录像状态', { width: 96, options: ['正常', '缺失'] })
        ],
        toolbar: ['批量导出'],
        actions: ['查看画面', '导出', '详情'],
        form: [
          field('cameraName', '摄像头名称', 'input', true),
          field('product', '所属产品', 'select', true, ['枪机摄像头', '球机摄像头', 'G420A路灯网关-Pro']),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('recordAt', '回放时间', 'datetime')
        ]
      }),
      leaf('轮巡与上墙', '/ops/video/wall', {
        title: '轮巡与上墙',
        desc: '配置视频轮巡计划与电视墙分屏布局，支持一键执行上墙与启停轮巡',
        icon: 'Monitor',
        stats: [
          stat('电视墙屏数', '16', '块', 'primary', '4×4 拼接布局'),
          stat('已上墙画面', '12', '路', 'success', '在线 8 路 · 离线 4 路'),
          stat('轮巡计划', '6', '个', 'info', '启用 5 个'),
          stat('轮巡异常', '1', '个', 'warning', '画面离线自动跳过')
        ],
        filters: [
          filter('planName', '轮巡计划', 'input', null, { placeholder: '请输入计划名称' }),
          filter('status', '执行状态', 'select', ['启用', '停用', '执行中'])
        ],
        columns: [
          col('planName', '轮巡计划名称'),
          col('layout', '分屏布局', { options: ['单画面', '四分屏', '九分屏', '十六分屏'] }),
          col('cameraGroup', '摄像头分组'),
          col('interval', '轮巡间隔(秒)'),
          col('screen', '上墙屏位', { width: 120 }),
          col('status', '执行状态', { width: 96, options: ['启用', '停用', '执行中'] }),
          col('updatedAt', '更新时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['执行', '停用', '启用', '详情', '模板设置'],
        form: [
          field('planName', '轮巡计划名称', 'input', true),
          field('layout', '分屏布局', 'select', true, ['单画面', '四分屏', '九分屏', '十六分屏']),
          field('cameraGroup', '摄像头分组', 'select', true, ['园区道路组', '路灯展厅组', '隧道组', '全部摄像头']),
          field('interval', '轮巡间隔(秒)', 'number', true),
          field('status', '执行状态', 'select', false, ['启用', '停用'])
        ]
      })
    ], 'VideoCamera'),

    // ───────────────────────── 用工作业管理组 ─────────────────────────
    group('用工作业管理组', [
      leaf('准入与合同', '/ops/labor/access-contract', {
        title: '准入与合同',
        desc: '外协用工单位与人员准入审核、安全协议与用工合同备案、到期提醒',
        icon: 'Stamp',
        stats: [
          stat('合作单位', '12', '家', 'primary', '准入有效 11 家'),
          stat('在册用工', '86', '人', 'info', '持证上岗 81 人'),
          stat('有效合同', '11', '份', 'success', '本月到期 2 份'),
          stat('准入待审', '2', '家', 'warning', '资料补充中')
        ],
        filters: [
          filter('orgName', '用工单位', 'input', null, { placeholder: '请输入用工单位名称' }),
          filter('status', '准入状态', 'select', ['待审核', '已准入', '已驳回', '已到期'])
        ],
        columns: [
          col('contractNo', '合同编号', { width: 140 }),
          col('orgName', '用工单位'),
          col('personCount', '用工人数', { width: 90 }),
          col('contractStart', '合同开始日期', { width: 120 }),
          col('contractEnd', '合同到期日期', { width: 120 }),
          col('status', '准入状态', { width: 96, options: ['待审核', '已准入', '已驳回', '已到期'] }),
          col('auditor', '审核人', { width: 90 }),
          col('auditAt', '审核时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['审批通过', '驳回', '详情', '上报'],
        form: [
          field('orgName', '用工单位', 'input', true),
          field('contractNo', '合同编号', 'input', true),
          field('personCount', '用工人数', 'number', true),
          field('contractStart', '合同开始日期', 'date', true),
          field('contractEnd', '合同到期日期', 'date', true),
          field('remark', '准入说明', 'textarea')
        ]
      }),
      leaf('用工预算', '/ops/labor/budget', {
        title: '用工预算',
        desc: '按项目与班组编制用工预算，登记实际用工与费用发生，超预算自动预警',
        icon: 'Wallet',
        stats: [
          stat('年度用工预算', '286.00', '万元', 'primary', '已下达 8 个班组'),
          stat('已发生费用', '182.40', '万元', 'info', '执行率 63.8%'),
          stat('剩余预算', '103.60', '万元', 'success', '可按计划支出'),
          stat('超预算预警', '2', '项', 'warning', '需审批追加')
        ],
        charts: [
          chart('bar', '各班组预算执行率(%)', ['路灯运维一班', '路灯运维二班', '控制中心值班组', '应急抢修队', '夜巡班组', '电气试验班'], [{ name: '执行率', data: [68, 72, 55, 81, 62, 59] }], { unit: '%' })
        ],
        filters: [
          filter('team', '班组', 'select', TEAM_OPTIONS),
          filter('status', '预算状态', 'select', ['执行中', '预警', '已结清'])
        ],
        columns: [
          col('budgetNo', '预算编号', { width: 140 }),
          col('team', '班组'),
          col('project', '所属项目'),
          col('budgetAmount', '预算金额(元)', { money: true }),
          col('usedAmount', '已用金额(元)', { money: true }),
          col('usedRate', '执行率(%)'),
          col('status', '预算状态', { width: 96, options: ['执行中', '预警', '已结清'] })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['详情', '修改', '导出'],
        form: [
          field('team', '班组', 'select', true, TEAM_OPTIONS),
          field('project', '所属项目', 'select', true, PROJECT_OPTIONS),
          field('budgetAmount', '预算金额(元)', 'number', true),
          field('remark', '预算说明', 'textarea')
        ]
      }),
      leaf('派工领料', '/ops/labor/dispatch-material', {
        title: '派工领料',
        desc: '按作业任务派发用工班组与人员，登记领用材料与工器具，跟踪签收与归还',
        icon: 'Tickets',
        stats: [
          stat('今日派工', '18', '单', 'primary', '已签收 15 单'),
          stat('待签收', '3', '单', 'warning', '需班组长确认'),
          stat('领料单', '12', '张', 'info', '涉及材料 36 项'),
          stat('待归还工器具', '5', '件', 'danger', '已超期 1 件')
        ],
        filters: [
          filter('team', '用工班组', 'select', TEAM_OPTIONS),
          filter('signStatus', '签收状态', 'select', ['待签收', '已签收', '已驳回'])
        ],
        columns: [
          col('dispatchNo', '派工单号', { width: 140 }),
          col('team', '用工班组'),
          col('worker', '作业人员', { width: 90 }),
          col('workContent', '作业内容'),
          col('material', '领用材料'),
          col('quantity', '领用数量', { width: 90 }),
          col('signStatus', '签收状态', { width: 96, options: ['待签收', '已签收', '已驳回'] }),
          col('dispatchAt', '派工时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['签收', '驳回', '详情', '上报'],
        form: [
          field('team', '用工班组', 'select', true, TEAM_OPTIONS),
          field('worker', '作业人员', 'select', true, PEOPLE_OPTIONS),
          field('workContent', '作业内容', 'input', true),
          field('material', '领用材料', 'input', true),
          field('quantity', '领用数量', 'number', true),
          field('remark', '备注', 'textarea')
        ]
      }),
      leaf('过程管控', '/ops/labor/process', {
        title: '过程管控',
        desc: '用工作业过程考勤、安全交底、现场影像与异常上报管理',
        icon: 'Monitor',
        stats: [
          stat('今日在场人数', '64', '人', 'primary', '应到 68 人 · 出勤率 94.1%'),
          stat('安全交底', '12', '次', 'success', '覆盖率 100%'),
          stat('现场影像', '48', '张', 'info', '已上传归档'),
          stat('异常上报', '2', '条', 'warning', '待处理')
        ],
        filters: [
          filter('team', '用工班组', 'select', TEAM_OPTIONS),
          filter('checkStatus', '考勤状态', 'select', ['正常', '迟到', '缺勤', '请假'])
        ],
        columns: [
          col('recordNo', '记录编号', { width: 140 }),
          col('team', '用工班组'),
          col('worker', '作业人员', { width: 90 }),
          col('workLocation', '作业地点'),
          col('checkIn', '签到时间', { width: 160, time: true }),
          col('checkOut', '签退时间', { width: 160, time: true }),
          col('checkStatus', '考勤状态', { width: 96, options: ['正常', '迟到', '缺勤', '请假'] }),
          col('issue', '异常说明')
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['处理', '上报', '详情', '确认'],
        form: [
          field('team', '用工班组', 'select', true, TEAM_OPTIONS),
          field('worker', '作业人员', 'select', true, PEOPLE_OPTIONS),
          field('workLocation', '作业地点', 'input', true),
          field('checkStatus', '考勤状态', 'select', true, ['正常', '迟到', '缺勤', '请假']),
          field('issue', '异常说明', 'textarea')
        ]
      }),
      leaf('计价结算', '/ops/labor/settlement', {
        title: '计价结算',
        desc: '按用工合同与工程量计价的结算单编制、审批与支付跟踪',
        icon: 'Coin',
        stats: [
          stat('本月结算单', '14', '单', 'primary', '金额合计 186,420.00 元'),
          stat('待审批', '3', '单', 'warning', '金额 42,800.00 元'),
          stat('已结算', '10', '单', 'success', '已支付 138,600.00 元'),
          stat('存在争议', '1', '单', 'danger', '工程量核减待确认')
        ],
        filters: [
          filter('team', '用工班组', 'select', TEAM_OPTIONS),
          filter('status', '结算状态', 'select', ['待审批', '已审批', '已支付', '已驳回'])
        ],
        columns: [
          col('settleNo', '结算单号', { width: 140 }),
          col('team', '用工班组'),
          col('period', '结算周期', { width: 120 }),
          col('workDays', '用工天数', { width: 90 }),
          col('amount', '结算金额(元)', { money: true }),
          col('status', '结算状态', { width: 96, options: ['待审批', '已审批', '已支付', '已驳回'] }),
          col('approver', '审批人', { width: 90 }),
          col('applyAt', '申请时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['审批通过', '驳回', '确认', '详情'],
        form: [
          field('team', '用工班组', 'select', true, TEAM_OPTIONS),
          field('period', '结算周期', 'input', true),
          field('workDays', '用工天数', 'number', true),
          field('amount', '结算金额(元)', 'number', true),
          field('remark', '结算说明', 'textarea')
        ]
      }),
      leaf('信用评价', '/ops/labor/credit', {
        title: '信用评价',
        desc: '对用工单位与班组按安全、质量、进度、履约维度评分，形成信用等级与红黑名单',
        icon: 'Medal',
        stats: [
          stat('参评单位', '12', '家', 'primary', '覆盖全部合作单位'),
          stat('A级信用', '7', '家', 'success', '优先推荐派工'),
          stat('C级预警', '2', '家', 'warning', '限期整改'),
          stat('黑名单', '1', '家', 'danger', '暂停合作')
        ],
        filters: [
          filter('orgName', '用工单位', 'input', null, { placeholder: '请输入用工单位名称' }),
          filter('creditLevel', '信用等级', 'select', ['A级', 'B级', 'C级', 'D级'])
        ],
        columns: [
          col('orgName', '用工单位'),
          col('safetyScore', '安全评分'),
          col('qualityScore', '质量评分'),
          col('progressScore', '进度评分'),
          col('totalScore', '综合得分'),
          col('creditLevel', '信用等级', { width: 96, options: ['A级', 'B级', 'C级', 'D级'] }),
          col('evaluateMonth', '评价月份', { width: 100 }),
          col('evaluator', '评价人', { width: 90 })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['详情', '修改', '导出'],
        form: [
          field('orgName', '用工单位', 'input', true),
          field('safetyScore', '安全评分', 'number', true),
          field('qualityScore', '质量评分', 'number', true),
          field('progressScore', '进度评分', 'number', true),
          field('evaluateMonth', '评价月份', 'input', true),
          field('remark', '评价意见', 'textarea')
        ]
      })
    ], 'User'),

    // ───────────────────────── 应急与安全管理组 ─────────────────────────
    group('应急与安全管理组', [
      leaf('风险分级与隐患排查', '/ops/emergency/risk', {
        title: '风险分级与隐患排查',
        desc: '建立风险点分级管控清单，登记隐患排查、整改与复查闭环',
        icon: 'Warning',
        stats: [
          stat('风险点总数', '48', '处', 'primary', '重大 2 · 较大 6 · 一般 40'),
          stat('待整改隐患', '9', '项', 'warning', '逾期 1 项'),
          stat('本月已闭环', '26', '项', 'success', '闭环率 89.7%'),
          stat('重大风险', '2', '处', 'danger', '均已落实管控措施')
        ],
        filters: [
          filter('riskLevel', '风险等级', 'select', ['重大风险', '较大风险', '一般风险', '低风险']),
          filter('status', '隐患状态', 'select', ['待整改', '整改中', '已复查', '已闭环'])
        ],
        columns: [
          col('riskNo', '风险编号', { width: 140 }),
          col('riskPoint', '风险点名称'),
          col('riskType', '风险类型', { options: ['电气安全', '高处作业', '有限空间', '动火作业', '交通作业'] }),
          col('region', '所在区域', { pool: 'regions' }),
          col('riskLevel', '风险等级', { width: 100, options: ['重大风险', '较大风险', '一般风险', '低风险'] }),
          col('measure', '管控措施'),
          col('status', '隐患状态', { width: 96, options: ['待整改', '整改中', '已复查', '已闭环'] }),
          col('inspectAt', '排查时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['处理', '上报', '确认', '归档', '详情'],
        form: [
          field('riskPoint', '风险点名称', 'input', true),
          field('riskType', '风险类型', 'select', true, ['电气安全', '高处作业', '有限空间', '动火作业', '交通作业']),
          field('region', '所在区域', 'select', true, REGION_OPTIONS),
          field('riskLevel', '风险等级', 'select', true, ['重大风险', '较大风险', '一般风险', '低风险']),
          field('measure', '管控措施', 'textarea', true)
        ]
      }),
      leaf('电气安全', '/ops/emergency/electrical', {
        title: '电气安全',
        desc: '配电设施、临时用电与漏电保护专项检查，记录检测数据与整改情况',
        icon: 'Lightning',
        stats: [
          stat('检查点位', '126', '处', 'primary', '本月已完成 118 处'),
          stat('检测合格', '112', '处', 'success', '合格率 94.9%'),
          stat('漏电保护异常', '4', '处', 'danger', '已停用整改'),
          stat('待复查', '6', '处', 'warning', '7 日内复查')
        ],
        filters: [
          filter('cabinet', '配电设施', 'input', null, { placeholder: '请输入配电柜或线路名称' }),
          filter('checkResult', '检查结果', 'select', ['合格', '不合格', '待复查'])
        ],
        columns: [
          col('checkNo', '检查编号', { width: 140 }),
          col('cabinet', '配电设施'),
          col('location', '安装位置'),
          col('checkItem', '检查项目', { options: ['漏电保护器', '接地装置', '配电柜门锁', '临时线路', '绝缘电阻'] }),
          col('leakCurrent', '漏电电流(mA)'),
          col('groundResistance', '接地电阻(Ω)'),
          col('checkResult', '检查结果', { width: 96, options: ['合格', '不合格', '待复查'] }),
          col('checkAt', '检查时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['处理', '确认', '详情', '上报'],
        form: [
          field('cabinet', '配电设施', 'input', true),
          field('location', '安装位置', 'input', true),
          field('checkItem', '检查项目', 'select', true, ['漏电保护器', '接地装置', '配电柜门锁', '临时线路', '绝缘电阻']),
          field('checkResult', '检查结果', 'select', true, ['合格', '不合格', '待复查']),
          field('remark', '检查说明', 'textarea')
        ]
      }),
      leaf('作业安全', '/ops/emergency/work-safety', {
        title: '作业安全',
        desc: '高风险作业票证审批、安全交底、防护用品配备与现场监护管理',
        icon: 'Lock',
        stats: [
          stat('今日作业票', '22', '张', 'primary', '已审批 19 张'),
          stat('待审批', '3', '张', 'warning', '含高处作业 1 张'),
          stat('现场监护', '18', '人', 'info', '监护覆盖率 100%'),
          stat('违章记录', '2', '条', 'danger', '已现场纠正')
        ],
        filters: [
          filter('ticketType', '作业类型', 'select', ['高处作业', '有限空间', '动火作业', '临时用电', '道路作业']),
          filter('status', '审批状态', 'select', ['待审批', '已通过', '已驳回', '已关闭'])
        ],
        columns: [
          col('ticketNo', '作业票编号', { width: 140 }),
          col('ticketType', '作业类型', { options: ['高处作业', '有限空间', '动火作业', '临时用电', '道路作业'] }),
          col('applicant', '申请人', { width: 90 }),
          col('workLocation', '作业地点'),
          col('guardian', '现场监护人', { width: 100 }),
          col('planStart', '计划开始时间', { width: 160, time: true }),
          col('status', '审批状态', { width: 96, options: ['待审批', '已通过', '已驳回', '已关闭'] })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['审批通过', '驳回', '关闭', '详情'],
        form: [
          field('ticketType', '作业类型', 'select', true, ['高处作业', '有限空间', '动火作业', '临时用电', '道路作业']),
          field('applicant', '申请人', 'select', true, PEOPLE_OPTIONS),
          field('workLocation', '作业地点', 'input', true),
          field('guardian', '现场监护人', 'select', true, PEOPLE_OPTIONS),
          field('planStart', '计划开始时间', 'datetime', true),
          field('remark', '安全措施', 'textarea')
        ]
      }),
      leaf('培训演练', '/ops/emergency/training', {
        title: '培训演练',
        desc: '安全培训计划、培训记录、应急演练组织与效果评估管理',
        icon: 'Reading',
        stats: [
          stat('年度培训计划', '24', '场', 'primary', '已完成 19 场'),
          stat('参训人次', '386', '人次', 'info', '覆盖率 96.5%'),
          stat('应急演练', '8', '场', 'success', '本季度 3 场'),
          stat('待补训', '12', '人', 'warning', '新入职人员')
        ],
        filters: [
          filter('trainType', '培训类型', 'select', ['安全培训', '技能培训', '应急演练', '持证复审']),
          filter('status', '完成状态', 'select', ['待开展', '进行中', '已完成'])
        ],
        columns: [
          col('planNo', '计划编号', { width: 140 }),
          col('trainName', '培训演练名称'),
          col('trainType', '培训类型', { options: ['安全培训', '技能培训', '应急演练', '持证复审'] }),
          col('lecturer', '讲师/组织人', { width: 110 }),
          col('trainAt', '开展时间', { width: 160, time: true }),
          col('attendCount', '参训人数', { width: 90 }),
          col('status', '完成状态', { width: 96, options: ['待开展', '进行中', '已完成'] }),
          col('score', '考核平均分', { width: 96 })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['执行', '演练', '详情', '导出'],
        form: [
          field('trainName', '培训演练名称', 'input', true),
          field('trainType', '培训类型', 'select', true, ['安全培训', '技能培训', '应急演练', '持证复审']),
          field('lecturer', '讲师/组织人', 'select', true, PEOPLE_OPTIONS),
          field('trainAt', '开展时间', 'datetime', true),
          field('attendCount', '参训人数', 'number', true),
          field('remark', '培训内容', 'textarea')
        ]
      }),
      leaf('应急指挥', '/ops/emergency/command', {
        title: '应急指挥',
        desc: '突发事件接报、预案启动、资源调度与处置过程记录，形成事件复盘归档',
        icon: 'Bell',
        stats: [
          stat('今日事件', '1', '起', 'danger', '预案已启动'),
          stat('处置中事件', '2', '起', 'warning', '已调度抢修队 2 支'),
          stat('已闭环事件', '28', '起', 'success', '平均处置时长 38 分钟'),
          stat('在线应急资源', '36', '项', 'primary', '车辆 8 · 人员 28')
        ],
        filters: [
          filter('eventLevel', '事件级别', 'select', ['一级', '二级', '三级']),
          filter('status', '处置状态', 'select', ['待响应', '处置中', '已结束', '已归档'])
        ],
        columns: [
          col('eventNo', '事件编号', { width: 140 }),
          col('eventName', '事件名称'),
          col('eventLevel', '事件级别', { width: 90, options: ['一级', '二级', '三级'] }),
          col('eventType', '事件类型', { options: ['大面积停电', '电缆故障', '设备损毁', '自然灾害', '安全事故'] }),
          col('commander', '现场指挥', { width: 96 }),
          col('plan', '启动预案'),
          col('status', '处置状态', { width: 96, options: ['待响应', '处置中', '已结束', '已归档'] }),
          col('reportAt', '上报时间', { width: 160, time: true })
        ],
        toolbar: ['新增', '批量导出'],
        actions: ['执行', '处理', '归档', '详情', '上报'],
        form: [
          field('eventName', '事件名称', 'input', true),
          field('eventLevel', '事件级别', 'select', true, ['一级', '二级', '三级']),
          field('eventType', '事件类型', 'select', true, ['大面积停电', '电缆故障', '设备损毁', '自然灾害', '安全事故']),
          field('commander', '现场指挥', 'select', true, PEOPLE_OPTIONS),
          field('plan', '启动预案', 'select', true, ['照明抢修应急预案', '防汛防台应急预案', '大面积停电应急预案', '安全事故应急预案']),
          field('remark', '事件描述', 'textarea')
        ]
      })
    ], 'Warning')
  ]
}
