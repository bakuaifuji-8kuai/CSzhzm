/**
 * 公共服务与开放共享 系统菜单与页面配置
 * 覆盖：接电和用电管理 / 公众服务 / 手机移动端 / 数据共享与开放接口 四大板块
 * 通用页面由 GenericPage.vue 按 spec 数据驱动渲染，legacy 页面复用 src/modules 下已有业务组件
 */
import { col, filter, field, stat, chart, act, leaf, legacyLeaf, customLeaf, group } from './helpers.js'

// ============ 公共枚举常量 ============
const APPLY_TYPES = ['居民低压新装', '小微企业低压新装', '低压增容', '临时用电报装', '高压新装']
const POWER_SCHEMES = ['单电源低压供电', '双电源低压供电', '单电源高压供电', '双电源高压供电', '箱式变电站供电']
const ACCESS_LINES = ['10kV 岳麓线', '10kV 先导线', '10kV 芙蓉线', '0.4kV 园区公变', '0.4kV 麓谷公变']
const PRICE_TYPES = ['居民照明电价', '一般工商业电价', '大工业电价', '农业排灌电价', '路灯照明电价']
const CUSTOMER_ORGS = ['长沙市城市照明运营中心', '长沙麓山智造科技有限公司', '湖南湘江新区城市运营管理有限公司', '长沙芙蓉城建集团有限公司', '湖南先导能源服务有限公司', '长沙望城农业排灌管理站']
const REPORT_TARGETS = ['市城管局', '市应急管理局', '政务数据共享平台', '省住建厅', '供电公司']
const DATA_TOPICS = ['照明运行指标', '能耗数据', '告警事件', '工单数据', '资产台账']
const CALLERS = ['市城管局', '市应急管理局', '政务数据共享平台', '省住建厅', '第三方开发者']
const API_NAMES = ['单灯控制器状态查询', '集中控制器回路控制', '智能配电柜运行数据上报', '环境传感器数据上报', '智能电表抄表数据查询']

export default {
  key: 'public',
  name: '公共服务与开放共享',
  short: '公共服务',
  icon: 'ReadingLamp',
  home: '/public/power/biz-types',
  groups: [
    // ───────────────────────── 接电和用电管理 ─────────────────────────
    group('接电和用电管理', [
      legacyLeaf('线上报装', '/public/power/new-apply', 'powerApply/NewApply.vue'),
      legacyLeaf('电费账单', '/public/power/bills', 'powerApply/Bills.vue'),
      legacyLeaf('电费结算', '/public/power/settlement', 'powerApply/Settlement.vue'),
      legacyLeaf('计量接口状态', '/public/power/meter-status', 'powerApply/MeterStatus.vue'),
      leaf('业务类型配置', '/public/power/biz-types', {
        title: '业务类型配置',
        desc: '报装业务类型与流程节点配置，维护各类接电业务的办理流程、承诺时限与线上受理开关',
        icon: 'SetUp',
        toolbar: ['新增', '删除'],
        filters: [
          filter('typeName', '业务类型名称', 'input', null, { placeholder: '请输入业务类型名称' }),
          filter('status', '状态', 'select', ['启用', '停用'])
        ],
        columns: [
          col('typeName', '业务类型名称'),
          col('nodeCount', '流程节点数', { width: 110 }),
          col('promiseDays', '承诺时限', { width: 120 }),
          col('online', '是否线上', { width: 90 }),
          col('status', '状态', { options: ['启用', '停用'], width: 90 })
        ],
        actions: ['修改', '详情', '停用', '删除'],
        form: [
          field('typeName', '业务类型名称', 'input', true),
          field('nodeCount', '流程节点数', 'number', true),
          field('promiseDays', '承诺时限', 'input', true, null, { placeholder: '如：5 个工作日' }),
          field('online', '是否线上', 'select', true, ['是', '否'])
        ],
        rows: [
          { typeName: '居民低压新装', nodeCount: 4, promiseDays: '5 个工作日', online: '是', status: '启用' },
          { typeName: '小微企业低压新装', nodeCount: 3, promiseDays: '3 个工作日', online: '是', status: '启用' },
          { typeName: '低压增容', nodeCount: 4, promiseDays: '5 个工作日', online: '是', status: '启用' },
          { typeName: '临时用电报装', nodeCount: 5, promiseDays: '7 个工作日', online: '否', status: '启用' },
          { typeName: '高压新装', nodeCount: 6, promiseDays: '15 个工作日', online: '否', status: '停用' }
        ]
      }),
      leaf('报装审批', '/public/power/approval', {
        title: '报装审批',
        desc: '受理线上报装申请，按报装类型完成资料审核、审批流转与结果归档',
        icon: 'Stamp',
        toolbar: ['批量审批', '导出'],
        filters: [
          filter('status', '审批状态', 'select', ['待审批', '已通过', '已驳回', '已撤回']),
          filter('customer', '申请单位', 'input', null, { placeholder: '请输入申请单位' })
        ],
        columns: [
          col('applyNo', '申请编号', { width: 150 }),
          col('customer', '申请单位'),
          col('applyType', '报装类型', { options: APPLY_TYPES }),
          col('capacity', '用电容量(kW)', { width: 120 }),
          col('applicant', '申请人', { pool: 'people', width: 90 }),
          col('submitAt', '提交时间', { width: 160, time: true }),
          col('status', '审批状态', { options: ['待审批', '已通过', '已驳回', '已撤回'], width: 100 })
        ],
        actions: ['审批通过', '驳回', '详情'],
        form: [
          field('customer', '申请单位', 'input', true),
          field('applyType', '报装类型', 'select', true, APPLY_TYPES),
          field('capacity', '用电容量(kW)', 'number', true),
          field('applicant', '申请人', 'input', true)
        ]
      }),
      leaf('方案研判', '/public/power/scheme', {
        title: '方案研判',
        desc: '依据报装申请编制供电方案，明确接入线路与工程预算，并完成研判审批',
        icon: 'Tickets',
        toolbar: ['新增', '导出'],
        filters: [
          filter('applyNo', '申请编号', 'input', null, { placeholder: '请输入申请编号' }),
          filter('status', '状态', 'select', ['待研判', '已通过', '已驳回'])
        ],
        columns: [
          col('schemeNo', '方案编号', { width: 150 }),
          col('applyNo', '申请编号', { width: 150 }),
          col('customer', '申请单位'),
          col('powerScheme', '供电方案', { options: POWER_SCHEMES }),
          col('accessLine', '接入线路', { options: ACCESS_LINES }),
          col('budget', '工程预算(元)', { money: true }),
          col('opinion', '研判意见', { width: 180 }),
          col('status', '状态', { options: ['待研判', '已通过', '已驳回'], width: 90 })
        ],
        actions: ['详情', '通过', '驳回', '修改'],
        form: [
          field('applyNo', '申请编号', 'input', true),
          field('customer', '申请单位', 'input', true),
          field('powerScheme', '供电方案', 'select', true, POWER_SCHEMES),
          field('accessLine', '接入线路', 'select', true, ACCESS_LINES),
          field('budget', '工程预算(元)', 'number', true)
        ]
      }),
      leaf('单位档案', '/public/power/customers', {
        title: '单位档案',
        desc: '维护用电单位基础档案、统一社会信用代码、联系方式、用电地址与报装容量信息',
        icon: 'OfficeBuilding',
        toolbar: ['新增', '批量导出', '删除'],
        filters: [
          filter('status', '状态', 'select', ['正常', '停用']),
          filter('customerName', '单位名称', 'input', null, { placeholder: '请输入单位名称' })
        ],
        columns: [
          col('customerName', '单位名称'),
          col('creditCode', '统一社会信用代码', { width: 190 }),
          col('contact', '联系人', { width: 90 }),
          col('phone', '联系电话', { width: 130 }),
          col('address', '用电地址'),
          col('capacity', '报装容量(kW)', { width: 120 }),
          col('status', '状态', { options: ['正常', '停用'], width: 90 })
        ],
        actions: ['详情', '修改', '停用', '删除'],
        form: [
          field('customerName', '单位名称', 'input', true),
          field('creditCode', '统一社会信用代码', 'input', true),
          field('contact', '联系人', 'input', true),
          field('phone', '联系电话', 'input', true),
          field('address', '用电地址', 'textarea', true)
        ],
        rows: [
          { customerName: '长沙麓山智造科技有限公司', creditCode: '91430100MA4L0A1B2C', contact: '张伟', phone: '138****1024', address: '长沙市岳麓区麓山南路88号', capacity: 250, status: '正常' },
          { customerName: '湖南湘江新区城市运营管理有限公司', creditCode: '91430100MA4L2C3D4E', contact: '李强', phone: '138****2048', address: '长沙市岳麓区梅溪湖路66号', capacity: 3200, status: '正常' },
          { customerName: '长沙芙蓉城建集团有限公司', creditCode: '91430102MA4L5E6F7G', contact: '王敏', phone: '138****3072', address: '长沙市芙蓉区五一大道188号', capacity: 4500, status: '正常' },
          { customerName: '湖南先导能源服务有限公司', creditCode: '91430104MA4L8H9J1K', contact: '刘洋', phone: '138****4096', address: '长沙市天心区湘府路268号', capacity: 1600, status: '正常' },
          { customerName: '长沙望城农业排灌管理站', creditCode: '91430122MA4L2M3N4P', contact: '陈杰', phone: '138****5120', address: '长沙市望城区先导路12号', capacity: 800, status: '停用' }
        ]
      }),
      leaf('电价管理', '/public/power/price', {
        title: '电价管理',
        desc: '维护居民照明、一般工商业、大工业、农业排灌、路灯照明等分类电价及峰平谷分时单价',
        icon: 'Coin',
        toolbar: ['新增', '导出'],
        filters: [
          filter('priceType', '电价类型', 'select', PRICE_TYPES),
          filter('status', '状态', 'select', ['执行中', '停用'])
        ],
        columns: [
          col('priceType', '电价类型', { options: PRICE_TYPES }),
          col('applyTarget', '适用对象'),
          col('peakPrice', '峰时段单价', { width: 110 }),
          col('flatPrice', '平时段单价', { width: 110 }),
          col('valleyPrice', '谷时段单价', { width: 110 }),
          col('effectiveDate', '执行日期', { width: 110 }),
          col('status', '状态', { options: ['执行中', '停用'], width: 90 })
        ],
        actions: ['修改', '详情', '停用'],
        form: [
          field('priceType', '电价类型', 'select', true, PRICE_TYPES),
          field('applyTarget', '适用对象', 'input', true),
          field('peakPrice', '峰时段单价', 'number', true),
          field('flatPrice', '平时段单价', 'number', true),
          field('valleyPrice', '谷时段单价', 'number', true),
          field('effectiveDate', '执行日期', 'date', true)
        ],
        rows: [
          { priceType: '居民照明电价', applyTarget: '居民生活用电', peakPrice: 0.62, flatPrice: 0.588, valleyPrice: 0.32, effectiveDate: '2026-01-01', status: '执行中' },
          { priceType: '一般工商业电价', applyTarget: '一般工商业及其他用户', peakPrice: 1.12, flatPrice: 0.78, valleyPrice: 0.42, effectiveDate: '2026-01-01', status: '执行中' },
          { priceType: '大工业电价', applyTarget: '大工业用电用户', peakPrice: 0.98, flatPrice: 0.65, valleyPrice: 0.35, effectiveDate: '2026-01-01', status: '执行中' },
          { priceType: '农业排灌电价', applyTarget: '农业生产排灌用户', peakPrice: 0.52, flatPrice: 0.45, valleyPrice: 0.28, effectiveDate: '2025-07-01', status: '执行中' },
          { priceType: '路灯照明电价', applyTarget: '市政路灯及景观照明', peakPrice: 0.86, flatPrice: 0.58, valleyPrice: 0.34, effectiveDate: '2026-01-01', status: '执行中' }
        ]
      }),
      leaf('电费收缴', '/public/power/collection', {
        title: '电费收缴',
        desc: '按账期生成缴费单据，登记实缴金额与缴费方式，完成收款确认与欠费催缴',
        icon: 'Wallet',
        toolbar: ['新增', '导出'],
        filters: [
          filter('status', '缴费状态', 'select', ['待缴费', '部分缴费', '已缴清', '已逾期']),
          filter('customer', '缴费单位', 'input', null, { placeholder: '请输入缴费单位' }),
          filter('period', '账期', 'select', ['2026-12', '2026-11', '2026-10'])
        ],
        columns: [
          col('payNo', '缴费单号', { width: 150 }),
          col('customer', '缴费单位'),
          col('period', '账期', { options: ['2026-12', '2026-11', '2026-10'], width: 90 }),
          col('dueAmount', '应缴金额(元)', { money: true }),
          col('paidAmount', '实缴金额(元)', { money: true }),
          col('payMethod', '缴费方式', { options: ['银行转账', '线上支付', '现金', '托收'], width: 100 }),
          col('payTime', '缴费时间', { width: 160, time: true }),
          col('status', '缴费状态', { options: ['待缴费', '部分缴费', '已缴清', '已逾期'], width: 100 })
        ],
        actions: ['详情', '确认收款', '催缴'],
        form: [
          field('customer', '缴费单位', 'input', true),
          field('period', '账期', 'select', true, ['2026-12', '2026-11', '2026-10']),
          field('dueAmount', '应缴金额(元)', 'number', true),
          field('payMethod', '缴费方式', 'select', true, ['银行转账', '线上支付', '现金', '托收'])
        ],
        seed: {
          overrides: {
            payNo: ['JF202612001', 'JF202612002', 'JF202612003', 'JF202612004', 'JF202612005', 'JF202612006', 'JF202612007', 'JF202612008', 'JF202612009', 'JF202612010', 'JF202612011', 'JF202612012']
          }
        }
      }),
      leaf('欠费停复电', '/public/power/cut-restore', {
        title: '欠费停复电',
        desc: '针对长期欠费单位发起停复电申请，经批准后执行停复电操作并归档留痕',
        icon: 'SwitchButton',
        toolbar: ['新增', '导出'],
        filters: [
          filter('type', '停复电类型', 'select', ['停电', '复电']),
          filter('status', '状态', 'select', ['待审批', '已批准', '已驳回', '已执行']),
          filter('customerName', '单位名称', 'input', null, { placeholder: '请输入单位名称' })
        ],
        columns: [
          col('applyNo', '申请编号', { width: 150 }),
          col('customerName', '单位名称'),
          col('arrears', '欠费金额(元)', { money: true }),
          col('arrearsDays', '欠费天数', { width: 100 }),
          col('type', '停复电类型', { options: ['停电', '复电'], width: 100 }),
          col('applyAt', '申请时间', { width: 160, time: true }),
          col('status', '状态', { options: ['待审批', '已批准', '已驳回', '已执行'], width: 100 })
        ],
        actions: ['批准', '驳回', '执行', '详情'],
        form: [
          field('customerName', '单位名称', 'input', true),
          field('arrears', '欠费金额(元)', 'number', true),
          field('arrearsDays', '欠费天数', 'number', true),
          field('type', '停复电类型', 'select', true, ['停电', '复电'])
        ],
        seed: {
          overrides: {
            customerName: CUSTOMER_ORGS,
            arrearsDays: ['35', '62', '18', '90', '120', '45', '75', '28', '15', '58', '96', '40']
          }
        }
      }),
      leaf('广告与增值运营', '/public/power/ad-operation', {
        title: '广告与增值运营',
        desc: '管理路灯杆广告、灯箱广告、充电桩、通信基站共享等增值资源的合作运营、合同收益与到期续约',
        icon: 'Promotion',
        toolbar: ['新增', '导出'],
        filters: [
          filter('opType', '运营类型', 'select', ['路灯杆广告', '灯箱广告', '充电桩运营', '通信基站共享', '智慧屏运营']),
          filter('status', '运营状态', 'select', ['正常运营', '已到期', '已停用'])
        ],
        columns: [
          col('point', '资源点位', { pool: 'poles' }),
          col('opType', '运营类型', { options: ['路灯杆广告', '灯箱广告', '充电桩运营', '通信基站共享', '智慧屏运营'], width: 120 }),
          col('partner', '合作单位', { pool: 'vendors' }),
          col('contractNo', '合同编号', { width: 140 }),
          col('annualIncome', '年收益(元)', { money: true }),
          col('status', '运营状态', { options: ['正常运营', '已到期', '已停用'], width: 100 }),
          col('expireDate', '到期日期', { width: 110 })
        ],
        actions: ['详情', '修改', '续约', '停用'],
        form: [
          field('point', '资源点位', 'input', true),
          field('opType', '运营类型', 'select', true, ['路灯杆广告', '灯箱广告', '充电桩运营', '通信基站共享', '智慧屏运营']),
          field('partner', '合作单位', 'input', true),
          field('contractNo', '合同编号', 'input', true),
          field('annualIncome', '年收益(元)', 'number', true)
        ],
        seed: {
          overrides: {
            annualIncome: ['86000', '128000', '240000', '56000', '320000', '98000', '150000', '72000', '186000', '112000', '264000', '64000']
          }
        }
      })
    ], 'Lightning'),

    // ───────────────────────── 公众服务 ─────────────────────────
    group('公众服务', [
      legacyLeaf('扫码上报', '/public/citizen/scan-report', 'publicReport/PublicList.vue'),
      legacyLeaf('12345 热线对接', '/public/citizen/hotline-12345', 'publicReport/Hotline12345.vue'),
      legacyLeaf('对接日志', '/public/citizen/hotline-log', 'publicReport/HotlineLog.vue'),
      leaf('故障上报与进度反馈', '/public/citizen/fault-report', {
        title: '故障上报与进度反馈',
        desc: '归集公众上报的路灯故障信息，派单至运维班组并全程反馈处理进度',
        icon: 'Bell',
        toolbar: ['新增', '导出'],
        filters: [
          filter('channel', '上报渠道', 'select', ['微信扫码', '12345热线', '移动端APP', '电话报修', '平台巡查']),
          filter('status', '处理状态', 'select', ['待派单', '已派单', '处理中', '已完成']),
          filter('reporter', '上报人', 'input', null, { placeholder: '请输入上报人' })
        ],
        columns: [
          col('reportNo', '上报单号', { width: 140 }),
          col('reporter', '上报人', { pool: 'people', width: 90 }),
          col('phone', '联系电话', { width: 130 }),
          col('faultLocation', '故障位置', { pool: 'poles' }),
          col('faultDesc', '故障描述'),
          col('channel', '上报渠道', { options: ['微信扫码', '12345热线', '移动端APP', '电话报修', '平台巡查'], width: 110 }),
          col('reportAt', '上报时间', { width: 160, time: true }),
          col('status', '处理状态', { options: ['待派单', '已派单', '处理中', '已完成'], width: 100 })
        ],
        actions: ['详情', '派单', '处理', '反馈'],
        form: [
          field('reporter', '上报人', 'input', true),
          field('phone', '联系电话', 'input', true),
          field('faultLocation', '故障位置', 'input', true),
          field('faultDesc', '故障描述', 'textarea', true),
          field('channel', '上报渠道', 'select', true, ['微信扫码', '12345热线', '移动端APP', '电话报修', '平台巡查'])
        ],
        seed: {
          overrides: {
            reportNo: ['RPT2026122101', 'RPT2026122102', 'RPT2026122103', 'RPT2026122104', 'RPT2026122105', 'RPT2026122106', 'RPT2026122107', 'RPT2026122108', 'RPT2026122109', 'RPT2026122110', 'RPT2026122111', 'RPT2026122112'],
            faultDesc: ['路灯白天常亮不灭', '灯杆底座松动倾斜', '配电箱门未关闭', '夜间整段路灯不亮', '灯光频闪严重', '灯罩破损脱落', '线路裸露有漏电风险', '灯具夜间亮度不足']
          }
        }
      }),
      leaf('意见投诉处理', '/public/citizen/complaint', {
        title: '意见投诉处理',
        desc: '受理公众对亮化照明服务的意见建议与投诉，跟踪受理、处理、回访全过程',
        icon: 'ChatDotRound',
        toolbar: ['新增', '导出'],
        filters: [
          filter('status', '处理状态', 'select', ['待受理', '已受理', '处理中', '已办结', '已回访']),
          filter('compType', '投诉类型', 'select', ['路灯不亮', '灯光扰民', '设施损坏', '服务态度', '办理时效', '其他'])
        ],
        columns: [
          col('complaintNo', '投诉编号', { width: 150 }),
          col('complainant', '投诉人', { pool: 'people', width: 90 }),
          col('compType', '投诉类型', { options: ['路灯不亮', '灯光扰民', '设施损坏', '服务态度', '办理时效', '其他'], width: 110 }),
          col('road', '涉及路段', { pool: 'roads' }),
          col('content', '投诉内容'),
          col('acceptAt', '受理时间', { width: 160, time: true }),
          col('status', '处理状态', { options: ['待受理', '已受理', '处理中', '已办结', '已回访'], width: 100 })
        ],
        actions: ['详情', '受理', '处理', '回访'],
        form: [
          field('complainant', '投诉人', 'input', true),
          field('compType', '投诉类型', 'select', true, ['路灯不亮', '灯光扰民', '设施损坏', '服务态度', '办理时效', '其他']),
          field('road', '涉及路段', 'input', true),
          field('content', '投诉内容', 'textarea', true)
        ]
      }),
      leaf('亮化信息公示', '/public/citizen/info-publicity', {
        title: '亮化信息公示',
        desc: '发布亮化工程、停电检修、节日亮灯安排等公众公示信息，管理发布范围与有效期',
        icon: 'Document',
        toolbar: ['新增公示', '删除'],
        filters: [
          filter('pubType', '公示类型', 'select', ['停电公告', '检修计划', '亮灯安排', '工程公示', '政策文件']),
          filter('status', '发布状态', 'select', ['草稿', '已发布', '已下线', '待审核']),
          filter('title', '公示标题', 'input', null, { placeholder: '请输入公示标题' })
        ],
        columns: [
          col('title', '公示标题'),
          col('pubType', '公示类型', { options: ['停电公告', '检修计划', '亮灯安排', '工程公示', '政策文件'], width: 110 }),
          col('scope', '发布范围', { options: ['全市公开', '定向公开', '内部公开'], width: 100 }),
          col('publishedAt', '发布时间', { width: 160, time: true }),
          col('validUntil', '有效期至', { width: 110 }),
          col('status', '发布状态', { options: ['草稿', '已发布', '已下线', '待审核'], width: 100 })
        ],
        actions: ['详情', '修改', '发布', '下线'],
        form: [
          field('title', '公示标题', 'input', true),
          field('pubType', '公示类型', 'select', true, ['停电公告', '检修计划', '亮灯安排', '工程公示', '政策文件']),
          field('scope', '发布范围', 'select', true, ['全市公开', '定向公开', '内部公开']),
          field('validUntil', '有效期至', 'date', true)
        ],
        rows: [
          { title: '五一大道照明设施计划检修公告', pubType: '检修计划', scope: '全市公开', publishedAt: '2026-12-18 09:00:00', validUntil: '2026-12-25', status: '已发布' },
          { title: '2027年元旦节景观亮灯时间安排', pubType: '亮灯安排', scope: '全市公开', publishedAt: '2026-12-15 10:30:00', validUntil: '2027-01-05', status: '已发布' },
          { title: '芙蓉路路灯杆广告位运营合作公示', pubType: '工程公示', scope: '定向公开', publishedAt: '2026-12-12 14:00:00', validUntil: '2026-12-31', status: '已发布' },
          { title: '湘江两岸亮化提升工程施工公示', pubType: '工程公示', scope: '全市公开', publishedAt: '-', validUntil: '-', status: '草稿' },
          { title: '照明设施保护管理办法政策解读', pubType: '政策文件', scope: '全市公开', publishedAt: '2026-11-28 09:00:00', validUntil: '2026-12-20', status: '已下线' },
          { title: '岳麓区部分路段临时停电公告', pubType: '停电公告', scope: '定向公开', publishedAt: '2026-12-19 08:30:00', validUntil: '2026-12-22', status: '待审核' }
        ]
      }),
      leaf('公众服务分析', '/public/citizen/analysis', {
        title: '公众服务分析',
        desc: '按区域汇总公众诉求量、办结率与满意度，分析诉求类型分布并支撑服务改进',
        icon: 'DataAnalysis',
        stats: [
          stat('公众诉求总量', '286', '件', 'primary', '本月累计受理公众诉求'),
          stat('已办结', '268', '件', 'success', '办结率 93.7%'),
          stat('办结率', '93.7', '%', 'warning', '目标 ≥ 95%'),
          stat('满意度', '96.4', '%', 'info', '回访满意 258 件')
        ],
        charts: [
          chart('pie', '诉求类型分布', ['路灯不亮', '灯光扰民', '灯杆倾斜', '配电箱门未关', '其他'], [{ data: [96, 68, 42, 35, 45] }], { unit: '件' }),
          chart('bar', '各区域诉求量', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区'], [{ name: '诉求量', data: [62, 48, 45, 38, 52, 41] }], { unit: '件' })
        ],
        filters: [
          filter('region', '区域', 'select', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区']),
          filter('kw', '关键字', 'input', null, { placeholder: '请输入区域名称查询' })
        ],
        columns: [
          col('region', '区域', { pool: 'regions' }),
          col('demandCount', '诉求量', { width: 90 }),
          col('doneCount', '办结量', { width: 90 }),
          col('doneRate', '办结率', { width: 90 }),
          col('avgDuration', '平均办结时长', { width: 120 }),
          col('satisfaction', '满意度', { width: 90 })
        ],
        actions: ['详情'],
        toolbar: ['导出'],
        form: [
          field('region', '区域', 'select', true, ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区']),
          field('demandCount', '诉求量', 'number', true),
          field('doneCount', '办结量', 'number', true),
          field('month', '统计月份', 'select', true, ['2026-12', '2026-11', '2026-10'])
        ],
        rows: [
          { region: '岳麓区', demandCount: 62, doneCount: 59, doneRate: '95.2%', avgDuration: '1.8 天', satisfaction: '97.1%' },
          { region: '芙蓉区', demandCount: 48, doneCount: 45, doneRate: '93.8%', avgDuration: '2.1 天', satisfaction: '96.2%' },
          { region: '天心区', demandCount: 45, doneCount: 42, doneRate: '93.3%', avgDuration: '2.3 天', satisfaction: '95.6%' },
          { region: '开福区', demandCount: 38, doneCount: 35, doneRate: '92.1%', avgDuration: '2.5 天', satisfaction: '94.8%' },
          { region: '雨花区', demandCount: 52, doneCount: 49, doneRate: '94.2%', avgDuration: '2.0 天', satisfaction: '96.5%' },
          { region: '望城区', demandCount: 41, doneCount: 38, doneRate: '92.7%', avgDuration: '2.6 天', satisfaction: '95.1%' }
        ]
      })
    ], 'ReadingLamp'),

    // ───────────────────────── 手机移动端 ─────────────────────────
    group('手机移动端', [
      customLeaf('手机移动端（H5 模拟）', '/public/mobile', 'MobileH5'),
      legacyLeaf('运维助手首页', '/public/mobile/ops-home', 'mobile/Home.vue'),
      leaf('移动端消息与推送', '/public/mobile/notify', {
        title: '移动端消息与推送',
        desc: '配置并下发手机移动端通知公告、故障告警、缴费提醒等消息，统计推送渠道与阅读情况',
        icon: 'Message',
        toolbar: ['新增推送', '删除'],
        filters: [
          filter('msgType', '消息类型', 'select', ['通知公告', '故障告警', '缴费提醒', '停复电通知', '服务反馈']),
          filter('channel', '推送渠道', 'select', ['APP推送', '短信', '微信服务号', '站内消息']),
          filter('status', '状态', 'select', ['发送成功', '待发送', '发送失败'])
        ],
        columns: [
          col('title', '消息标题'),
          col('msgType', '消息类型', { options: ['通知公告', '故障告警', '缴费提醒', '停复电通知', '服务反馈'], width: 110 }),
          col('target', '推送对象'),
          col('channel', '推送渠道', { options: ['APP推送', '短信', '微信服务号', '站内消息'], width: 110 }),
          col('sentAt', '发送时间', { width: 160, time: true }),
          col('readCount', '阅读数', { width: 90 }),
          col('status', '状态', { options: ['发送成功', '待发送', '发送失败'], width: 100 })
        ],
        actions: ['详情', '重推', '删除'],
        form: [
          field('title', '消息标题', 'input', true),
          field('msgType', '消息类型', 'select', true, ['通知公告', '故障告警', '缴费提醒', '停复电通知', '服务反馈']),
          field('channel', '推送渠道', 'select', true, ['APP推送', '短信', '微信服务号', '站内消息'])
        ],
        rows: [
          { title: '五一大道照明设施计划检修通知', msgType: '通知公告', target: '岳麓片区运维班组', channel: 'APP推送', sentAt: '2026-12-20 09:15:00', readCount: 36, status: '发送成功' },
          { title: '芙蓉路108号杆灯具故障告警', msgType: '故障告警', target: '芙蓉片区运维班组', channel: '短信', sentAt: '2026-12-20 14:42:00', readCount: 8, status: '发送成功' },
          { title: '12月电费账单已生成，请及时缴费', msgType: '缴费提醒', target: '一般工商业用户', channel: '微信服务号', sentAt: '2026-12-19 10:00:00', readCount: 128, status: '发送成功' },
          { title: '欠费停电通知（湘江中路051号杆）', msgType: '停复电通知', target: '相关欠费单位', channel: '短信', sentAt: '2026-12-18 16:30:00', readCount: 12, status: '发送成功' },
          { title: '公众故障上报处理结果反馈', msgType: '服务反馈', target: '故障上报人', channel: '站内消息', sentAt: '-', readCount: 0, status: '待发送' },
          { title: '元旦节景观亮灯时间调整公告', msgType: '通知公告', target: '全市市民', channel: '微信服务号', sentAt: '-', readCount: 0, status: '待发送' }
        ]
      })
    ], 'Iphone'),

    // ───────────────────────── 数据共享与开放接口 ─────────────────────────
    group('数据共享与开放接口', [
      legacyLeaf('开放 API 网关', '/public/share/gateway', 'openApi/Gateway.vue'),
      leaf('设备标准接口', '/public/share/device-api', {
        title: '设备标准接口',
        desc: '维护面向各类照明设备的标准化数据接口，统一定义接口编码、数据格式与版本',
        icon: 'Link',
        toolbar: ['新增接口', '导出接口文档'],
        filters: [
          filter('status', '状态', 'select', ['启用', '停用']),
          filter('deviceType', '适用设备', 'select', ['单灯控制器', '集中控制器', '智能配电柜', '环境传感器', '电表']),
          filter('kw', '接口名称或编码', 'input', null, { placeholder: '请输入接口名称或编码' })
        ],
        columns: [
          col('apiName', '接口名称'),
          col('apiCode', '接口编码', { width: 160 }),
          col('deviceType', '适用设备', { options: ['单灯控制器', '集中控制器', '智能配电柜', '环境传感器', '电表'], width: 120 }),
          col('dataFormat', '数据格式', { options: ['JSON', 'XML', 'MQTT/JSON'], width: 100 }),
          col('version', '版本', { width: 80 }),
          col('callCount', '调用次数', { width: 100 }),
          col('status', '状态', { options: ['启用', '停用'], width: 90 })
        ],
        actions: ['详情', '调试', '停用'],
        form: [
          field('apiName', '接口名称', 'input', true),
          field('apiCode', '接口编码', 'input', true),
          field('deviceType', '适用设备', 'select', true, ['单灯控制器', '集中控制器', '智能配电柜', '环境传感器', '电表']),
          field('dataFormat', '数据格式', 'select', true, ['JSON', 'XML', 'MQTT/JSON'])
        ],
        rows: [
          { apiName: '单灯控制器状态查询', apiCode: 'DEV_LAMP_STATUS', deviceType: '单灯控制器', dataFormat: 'JSON', version: 'v1.2', callCount: 18620, status: '启用' },
          { apiName: '集中控制器回路控制', apiCode: 'DEV_CTRL_LOOP', deviceType: '集中控制器', dataFormat: 'JSON', version: 'v1.1', callCount: 9420, status: '启用' },
          { apiName: '智能配电柜运行数据上报', apiCode: 'DEV_CABINET_REPORT', deviceType: '智能配电柜', dataFormat: 'JSON', version: 'v2.0', callCount: 12680, status: '启用' },
          { apiName: '环境传感器数据上报', apiCode: 'DEV_ENV_REPORT', deviceType: '环境传感器', dataFormat: 'MQTT/JSON', version: 'v1.0', callCount: 5320, status: '启用' },
          { apiName: '智能电表抄表数据查询', apiCode: 'DEV_METER_READING', deviceType: '电表', dataFormat: 'JSON', version: 'v1.0', callCount: 2180, status: '停用' }
        ]
      }),
      leaf('数据上报', '/public/share/report', {
        title: '数据上报',
        desc: '配置向各级监管与共享平台的数据报送任务，按周期自动报送照明运行、能耗、告警等主题数据',
        icon: 'Files',
        toolbar: ['新增任务'],
        filters: [
          filter('target', '报送对象', 'select', REPORT_TARGETS),
          filter('cycle', '报送周期', 'select', ['实时', '每小时', '每日', '每月']),
          filter('status', '报送状态', 'select', ['正常报送', '延时报送', '报送失败', '已停用'])
        ],
        columns: [
          col('reportNo', '报送编号', { width: 150 }),
          col('target', '报送对象', { options: REPORT_TARGETS }),
          col('topic', '数据主题', { options: DATA_TOPICS, width: 120 }),
          col('cycle', '报送周期', { options: ['实时', '每小时', '每日', '每月'], width: 90 }),
          col('lastReportAt', '最近报送时间', { width: 160, time: true }),
          col('status', '报送状态', { options: ['正常报送', '延时报送', '报送失败', '已停用'], width: 100 })
        ],
        actions: ['详情', '立即报送', '停用'],
        form: [
          field('target', '报送对象', 'select', true, REPORT_TARGETS),
          field('topic', '数据主题', 'select', true, DATA_TOPICS),
          field('cycle', '报送周期', 'select', true, ['实时', '每小时', '每日', '每月']),
          field('remark', '报送说明', 'textarea')
        ]
      }),
      leaf('消息互通', '/public/share/message', {
        title: '消息互通',
        desc: '维护跨系统消息主题与来源、目标系统映射，支撑平台间消息格式转换与互通测试',
        icon: 'Share',
        toolbar: ['新增主题'],
        filters: [
          filter('status', '状态', 'select', ['启用', '停用']),
          filter('source', '来源系统', 'select', ['照明控制平台', '供电服务平台', '运维工单系统', '12345热线系统']),
          filter('target', '目标系统', 'select', ['数据共享平台', '应急指挥系统', '智慧城管平台', '供电服务平台', '手机移动端'])
        ],
        columns: [
          col('topic', '消息主题', { options: ['设备状态变更', '告警事件推送', '工单状态同步', '电费账单通知', '停电计划通知'] }),
          col('source', '来源系统', { options: ['照明控制平台', '供电服务平台', '运维工单系统', '12345热线系统'], width: 130 }),
          col('target', '目标系统', { options: ['数据共享平台', '应急指挥系统', '智慧城管平台', '供电服务平台', '手机移动端'], width: 130 }),
          col('format', '消息格式', { options: ['JSON', 'XML', 'Text'], width: 90 }),
          col('lastMsgAt', '最近消息时间', { width: 160, time: true }),
          col('status', '状态', { options: ['启用', '停用'], width: 90 })
        ],
        actions: ['详情', '测试', '停用'],
        form: [
          field('topic', '消息主题', 'input', true),
          field('source', '来源系统', 'select', true, ['照明控制平台', '供电服务平台', '运维工单系统', '12345热线系统']),
          field('target', '目标系统', 'select', true, ['数据共享平台', '应急指挥系统', '智慧城管平台', '供电服务平台', '手机移动端']),
          field('format', '消息格式', 'select', true, ['JSON', 'XML', 'Text'])
        ]
      }),
      leaf('权限与调用审计', '/public/share/audit', {
        title: '权限与调用审计',
        desc: '审计各调用方通过 AppKey 调用开放接口的记录，追溯调用结果、耗时与来源 IP',
        icon: 'Key',
        headerActions: ['导出审计日志'],
        toolbar: ['导出'],
        filters: [
          filter('result', '调用结果', 'select', ['成功', '失败']),
          filter('caller', '调用方', 'select', CALLERS)
        ],
        columns: [
          col('callAt', '调用时间', { width: 160, time: true }),
          col('caller', '调用方', { options: CALLERS }),
          col('appKey', 'AppKey', { options: ['AK-CGJ-0001', 'AK-YJ-0002', 'AK-GX-0003', 'AK-ZJT-0004', 'AK-DEV-0005'], width: 130 }),
          col('apiName', '接口名称', { options: API_NAMES }),
          col('result', '调用结果', { options: ['成功', '成功', '成功', '失败'], width: 90 }),
          col('duration', '耗时(ms)', { width: 90 }),
          col('callIp', '调用IP', { width: 130 })
        ],
        actions: ['详情'],
        form: [
          field('caller', '调用方', 'select', true, CALLERS),
          field('apiName', '接口名称', 'select', true, API_NAMES),
          field('result', '调用结果', 'select', true, ['成功', '失败'])
        ],
        seed: {
          overrides: {
            duration: ['86', '124', '52', '318', '143', '76', '205', '92', '41', '167', '230', '58']
          }
        }
      })
    ], 'Connection')
  ]
}
