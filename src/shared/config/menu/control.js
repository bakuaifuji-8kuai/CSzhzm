/**
 * 设备管控与智能控制 系统菜单与页面配置
 * 参考系统同名功能（智慧照明/供电管理/设备管理/智能场景/统计报表/隧道管理）按 _ref_notes 命名基线复刻；
 * 其余为《长沙市功能照明控制系统设计方案261217》新增功能页面。
 */
import { col, filter, field, stat, chart, act, leaf, legacyLeaf, customLeaf, group, LEVEL_OPTIONS } from './helpers.js'
import { atmospherePolicyRows, atmosphereGroups, atmospherePrograms } from '@/shared/stores/atmosphereStore.js'

const LEVEL_FILTER = filter('level', '所属层级', 'select', LEVEL_OPTIONS, { placeholder: '请选择所属层级' })
const NET_FILTER = filter('net', '网络状态', 'select', ['在线', '离线'], { placeholder: '请选择网络状态' })

// ============ 统计报表 8 页（参考系统复刻） ============
const reportSpec = (title, desc, columns, extra = {}) => ({
  title,
  desc,
  icon: 'TrendCharts',
  headerActions: ['导出报表'],
  filters: [
    filter('range', '时间范围', 'select', ['最近7天', '最近30天', '本月', '本季度'], { placeholder: '最近30天' }),
    filter('dateRange', '统计日期', 'daterange'),
    LEVEL_FILTER
  ],
  columns,
  actions: [],
  charts: [
    chart('bar', `${title}趋势`, ['12-15', '12-16', '12-17', '12-18', '12-19', '12-20', '12-21'], [{ name: '数值', data: [42, 48, 45, 52, 49, 55, 58] }], { unit: 'kWh' })
  ],
  ...extra
})

// ============ 控制底座 & 通用指令/规则类 spec 辅助 ============
const ruleSpec = (title, desc, columns, extra = {}) => ({
  title,
  desc,
  icon: 'SetUp',
  toolbar: ['新增', '删除'],
  filters: [filter('kw', '关键字', 'input', null, { placeholder: `请输入${title.replace(/管理|规则|引擎/g, '')}名称查询` }), filter('status', '状态', 'select', ['启用', '停用'])],
  columns,
  actions: ['修改', '详情', '删除'],
  form: columns.slice(0, 4).map((c, i) => field(c.prop, c.label, i > 1 && /状态|级别|类型/.test(c.label) ? 'select' : 'input', i < 2)),
  ...extra
})

export default {
  key: 'control',
  name: '设备管控与智能控制',
  short: '设备管控',
  icon: 'Cpu',
  home: '/control/lighting/home',
  groups: [
    // ───────────────────────── 智慧照明 ─────────────────────────
    group('智慧照明', [
      legacyLeaf('快捷首页', '/control/lighting/home', 'lampNet/LampNetDashboard.vue'),
      legacyLeaf('GIS地图', '/control/lighting/gis', 'lampNet/GisAtlas.vue'),
      legacyLeaf('照明策略', '/control/lighting/strategy', 'lampNet/LightingStrategyPro.vue'),
      legacyLeaf('策略管理', '/control/lighting/policy-manage', 'lampNet/StrategyManagePro.vue'),
      legacyLeaf('历史下发策略', '/control/lighting/policy-history', 'lampNet/PolicyHistoryPro.vue'),
      legacyLeaf('灯具管理', '/control/lighting/fixtures', 'lampNet/FixtureManagePro.vue'),
      legacyLeaf('分组管理', '/control/lighting/groups', 'lampNet/GroupManagePro.vue')
    ], 'Sunny'),

    // ───────────────────────── 供电管理 ─────────────────────────
    group('供电管理', [
      customLeaf('快捷首页', '/control/power/home', 'PowerDashboard'),
      leaf('配电柜', '/control/power/cabinet', {
        assetInfo: true,
        title: '配电柜',
        desc: '配电柜台账与温湿度、门锁、门磁、烟感、水浸状态监测（参考系统 供电管理 / 配电柜 复刻，9 条原始示例数据）',
        icon: 'Box',
        toolbar: ['新增', '批量导入', '批量导出', '删除'],
        filters: [filter('kw', '编号或名称', 'input', null, { placeholder: '请输入编号或名称' })],
        columns: [
          col('code', '设备编号', { width: 150 }),
          col('name', '设备名称', { width: 160 }),
          col('temp', '温度(℃)', { width: 90 }),
          col('hum', '湿度(%)', { width: 86 }),
          col('door', '门锁状态', { width: 90 }),
          col('magnet', '门磁状态', { width: 90 }),
          col('smoke', '烟感状态', { width: 90 }),
          col('water', '水浸状态', { width: 90 })
        ],
        actions: ['开关门记录', '拓扑图', '修改', '删除'],
        form: [
          field('code', '配电柜编号', 'input', true),
          field('name', '配电柜名称', 'input', true),
          field('lng', '配电柜经度', 'input', true),
          field('lat', '配电柜纬度', 'input', true),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('location', '配电柜位置', 'textarea')
        ],
        rows: [
          { code: '云梦1', name: '云梦1', temp: '-', hum: '-', door: '-', magnet: '-', smoke: '-', water: '-' },
          { code: '09876', name: 'thomas_集控_v2.6.2', temp: '-', hum: '-', door: '-', magnet: '-', smoke: '-', water: '-' },
          { code: 'test12801', name: '测试128-1', temp: '-', hum: '-', door: '-', magnet: '-', smoke: '-', water: '-' },
          { code: 'test128M', name: '测试128M', temp: '-', hum: '-', door: '-', magnet: '-', smoke: '-', water: '-' },
          { code: 'test128', name: '测试128M', temp: '-', hum: '-', door: '-', magnet: '-', smoke: '-', water: '-' },
          { code: 'AD605E-91.78', name: '91.78集控', temp: '-', hum: '-', door: '-', magnet: '-', smoke: '-', water: '-' },
          { code: 'ZT02', name: '展厅配电柜', temp: '-', hum: '-', door: '-', magnet: '-', smoke: '-', water: '-' },
          { code: '园区道路照明001', name: '园区道路照明（勿改）', temp: '-', hum: '-', door: '-', magnet: '-', smoke: '-', water: '-' },
          { code: 'ZP0608', name: '配电柜1', temp: '-', hum: '-', door: '-', magnet: '-', smoke: '-', water: '-' }
        ]
      }),
      leaf('线路信息', '/control/power/lines', {
        title: '线路信息',
        desc: '按配电柜维护线路档案与控制参数（参考系统 供电管理 / 线路信息 复刻）',
        icon: 'Connection',
        toolbar: ['新增', '批量导入'],
        filters: [filter('cabinet', '所属配电柜', 'select', ['云梦1', 'thomas_集控_v2.6.2', '测试128-1', '测试128M', '展厅配电柜', '园区道路照明001'], { placeholder: '请选择配电柜' }), filter('kw', '线路名称', 'input', null, { placeholder: '请输入线路名称或编号' })],
        columns: [
          col('lineName', '线路名称', { width: 160 }),
          col('lineCode', '线路编号', { width: 120 }),
          col('lampCount', '关联灯控数', { width: 110 })
        ],
        actions: ['修改', '删除'],
        form: [
          field('cabinet', '配电柜名称', 'select', true, ['云梦1', 'thomas_集控_v2.6.2', '测试128-1', '测试128M', '展厅配电柜', '园区道路照明001']),
          field('parentLine', '上级线路', 'select', false, ['无', '总进线', '断路器']),
          field('controlType', '控制类型', 'select', true, ['交流接触器', '继电器', '智能断路器']),
          field('lineCode', '线路编号', 'input', true),
          field('lineName', '线路名称', 'input', true),
          field('singleThree', '单三相', 'select', true, ['单相', '三相']),
          field('refCurrent', '参考电流(A)', 'number'),
          field('ratedPower', '额定功率', 'number'),
          field('upperCurrent', '电流上限值(A)', 'number'),
          field('lowerCurrent', '电流下限值(A)', 'number'),
          field('remark', '备注', 'textarea')
        ],
        rows: [
          { lineName: '断路器', lineCode: 'AL10', lampCount: 0 },
          { lineName: '展厅照明总回路', lineCode: 'ZT02-01', lampCount: 12 },
          { lineName: '园区道路照明主回路', lineCode: 'YL-01', lampCount: 24 },
          { lineName: '云梦1主回路', lineCode: 'YM1-01', lampCount: 6 },
          { lineName: '云梦1备用回路', lineCode: 'YM1-02', lampCount: 3 }
        ]
      }),
      leaf('集控设备', '/control/power/controllers', {
        assetInfo: true,
        title: '集控设备',
        desc: '集中控制器台账、回路控制、模块信息、能耗统计与告警信息（参考系统 供电管理 / 集控设备 复刻；详情弹窗支持 5 页签：基本信息/回路控制/模块信息/能耗统计/告警信息）',
        icon: 'Cpu',
        toolbar: ['新增', act('更多操作', { children: ['批量导出', '批量导入', '删除'] })],
        filters: [
          filter('product', '所属产品', 'select', ['G420A路灯网关-Pro', 'G290C路灯集控', 'O605S路灯集控', '0605E路灯集控']),
          NET_FILTER,
          filter('kw', '关键字', 'input', null, { placeholder: '请输入关键字查询' })
        ],
        columns: [
          col('product', '所属产品', { width: 150 }),
          col('devName', '设备名称', { width: 130 }),
          col('mac', 'MAC地址', { width: 150 }),
          col('ip', 'IP地址', { width: 130 }),
          col('net', '网络状态', { width: 82 }),
          col('scene', '当前场景', { width: 130 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['详情', act('更多', { children: ['电表', '历史数据', '修改', '删除', '数据转发', '全局搜索', '回读策略'] })],
        form: [
          field('product', '所属产品', 'select', true, ['G420A路灯网关-Pro', 'G290C路灯集控', 'O605S路灯集控', '0605E路灯集控']),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('code', '集控编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('mac', 'MAC地址', 'input', true),
          field('cabinet', '所属配电柜', 'select', false, ['云梦1', 'thomas_集控_v2.6.2', '测试128-1', '测试128M', '展厅配电柜']),
          field('pole', '所属灯杆', 'select', false, ['光亚展灯杆', '1号楼-极简07', '长沙路灯测试']),
          field('ip', 'IP地址', 'input'),
          field('lng', '设备经度', 'input'),
          field('lat', '设备纬度', 'input')
        ],
        rows: [
          { product: 'G420A路灯网关-Pro', devName: '测试128M', mac: '00-14-97-3B-DD-D2', ip: '10.80.913.39', net: '离线', scene: '-', lastOnline: '2025-06-18 19:12:00' },
          { product: 'G290C路灯集控', devName: '园区290', mac: '00-14-97-4B-AC-46', ip: '111.55.204.151', net: '在线', scene: '园区路灯照明', lastOnline: '2026-04-28 17:53:34' },
          { product: 'O605S路灯集控', devName: '展厅集控', mac: '00-14-97-39-60-20', ip: '112.95.187.30', net: '在线', scene: '-', lastOnline: '2026-04-28 17:53:35' }
        ]
      }),
      leaf('回路控制', '/control/power/loops', {
        title: '回路控制',
        desc: '按设备与分组对集控回路执行开关控制与回读（参考系统 供电管理 / 回路控制 复刻，共 40 条）',
        icon: 'SwitchButton',
        headerActions: ['全开', '全关'],
        filters: [
          filter('product', '所属产品', 'select', ['G420A路灯网关-Pro', 'G290C路灯集控', 'O605S路灯集控']),
          NET_FILTER,
          filter('switchStatus', '开关状态', 'select', ['开', '关']),
          filter('kw', '回路/模块名称', 'input', null, { placeholder: '请输入回路/模块名称' })
        ],
        columns: [
          col('devName', '设备名称', { width: 130 }),
          col('loopName', '回路名称', { width: 160 }),
          col('moduleName', '模块名称', { width: 140 }),
          col('switchStatus', '开关状态', { width: 82 }),
          col('reportAt', '上报时间', { width: 160, time: true }),
          col('switchLog', '开关记录', { width: 82 }),
          col('net', '网络状态', { width: 82 }),
          col('lastOnline', '最后在线时间', { width: 165, time: true })
        ],
        actions: ['开', '关'],
        form: [],
        rows: [
          { devName: '测试128M', loopName: '内置回路1', moduleName: '内置6回路模块', switchStatus: '关', reportAt: '2025-06-18 18:14:14', net: '离线', lastOnline: '2025-06-18 19:12:00' },
          { devName: '测试128M', loopName: '内置回路2', moduleName: '内置6回路模块', switchStatus: '关', reportAt: '2025-06-18 18:14:14', net: '离线', lastOnline: '2025-06-18 19:12:00' },
          { devName: '测试128M', loopName: '内置回路3', moduleName: '内置6回路模块', switchStatus: '关', reportAt: '2025-06-18 18:14:14', net: '离线', lastOnline: '2025-06-18 19:12:00' },
          { devName: '测试128M', loopName: '内置回路4', moduleName: '内置6回路模块', switchStatus: '关', reportAt: '2025-06-18 18:14:14', net: '离线', lastOnline: '2025-06-18 19:12:00' },
          { devName: '测试128M', loopName: '内置回路5', moduleName: '内置6回路模块', switchStatus: '关', reportAt: '2025-06-18 18:14:14', net: '离线', lastOnline: '2025-06-18 19:12:00' },
          { devName: '测试128M', loopName: '内置回路6', moduleName: '内置6回路模块', switchStatus: '关', reportAt: '2025-06-18 18:14:14', net: '离线', lastOnline: '2025-06-18 19:12:00' },
          { devName: '测试128M', loopName: '回路1', moduleName: 'EXC_10_3', switchStatus: '关', reportAt: '2025-06-18 18:14:14', net: '离线', lastOnline: '2025-06-18 19:12:00' },
          { devName: '测试128M', loopName: '回路2', moduleName: 'EXC_10_3', switchStatus: '关', reportAt: '2025-06-18 18:14:14', net: '离线', lastOnline: '2025-06-18 19:12:00' },
          { devName: '园区290', loopName: '交流接触器01', moduleName: 'EXC_10_1', switchStatus: '关', reportAt: '2026-04-28 17:36:07', net: '在线', lastOnline: '2026-04-28 17:54:42' },
          { devName: '园区290', loopName: '交流接触器02', moduleName: 'EXC_10_1', switchStatus: '关', reportAt: '2026-04-28 17:36:07', net: '在线', lastOnline: '2026-04-28 17:54:42' },
          { devName: '园区290', loopName: '交流接触器03', moduleName: 'EXC_10_1', switchStatus: '开', reportAt: '2026-04-28 17:36:07', net: '在线', lastOnline: '2026-04-28 17:54:42' },
          { devName: '展厅集控', loopName: '隧道高速灯供电', moduleName: 'EXC_7_1', switchStatus: '开', reportAt: '2026-04-28 17:40:00', net: '在线', lastOnline: '2026-04-28 17:53:35' }
        ]
      }),
      leaf('模块信息', '/control/power/modules', {
        title: '模块信息',
        desc: '集控设备模块台账与运行状态（参考系统 供电管理 / 模块信息 复刻，共 15 条）',
        icon: 'Grid',
        headerActions: ['刷新'],
        pageSize: 10,
        filters: [filter('devName', '集控名称', 'input', null, { placeholder: '请输入集控名称' }), filter('status', '模块状态', 'select', ['正常', '异常', '离线', '在线'])],
        columns: [
          col('devName', '设备名称', { width: 130, sortable: true }),
          col('moduleType', '模块类型', { width: 140 }),
          col('moduleName', '模块名称', { width: 120 }),
          col('addr', '模块地址', { width: 80 }),
          col('model', '模块型号', { width: 135 }),
          col('sn', '序列号', { width: 140 }),
          col('net', '网络状态', { width: 82 }),
          col('updatedAt', '数据更新时间', { width: 165, time: true })
        ],
        actions: ['详情'],
        rows: [
          { devName: '测试128M', moduleType: '8回路剩余电流检测单元', moduleName: 'EXC_13_2', addr: 2, model: 'EXC-G290C-L4', sn: '113230802001', net: '离线', updatedAt: '2025-06-18 19:12:00' },
          { devName: '测试128M', moduleType: '6回路控制单元', moduleName: 'EXC_10_3', addr: 3, model: 'EXC-G290C-B2', sn: '110231123001', net: '离线', updatedAt: '2025-06-18 19:12:00' },
          { devName: '测试128M', moduleType: '12回路电流检测单元', moduleName: 'EXC_12_4', addr: 4, model: 'EXC-G290C-C3', sn: '112230620003', net: '离线', updatedAt: '2025-06-18 19:12:00' },
          { devName: '测试128M', moduleType: '12回路输入状态检测单元', moduleName: 'EXC_11_5', addr: 5, model: 'EXC-G290C-D5', sn: '111230620000', net: '离线', updatedAt: '2025-06-18 19:12:00' },
          { devName: '测试128M', moduleType: '4回路供电控制单元', moduleName: 'EXC_14_6', addr: 6, model: 'EXC-G290C-P7', sn: '114230210001', net: '离线', updatedAt: '2025-06-18 19:12:00' },
          { devName: '测试128M', moduleType: '8回路剩余电流检测单元', moduleName: 'EXC_13_7', addr: 7, model: 'EXC-G290C-L4', sn: '113230620006', net: '离线', updatedAt: '2025-06-18 19:12:00' },
          { devName: '测试128M', moduleType: '6回路控制单元', moduleName: '内置6回路模块', addr: 66, model: 'EXC-G290C-B2', sn: '152403123001', net: '离线', updatedAt: '2025-06-18 19:12:00' },
          { devName: '园区290', moduleType: '6回路控制单元', moduleName: 'EXC_10_1', addr: 1, model: 'EXC-G290C-B2', sn: '110231215560', net: '在线', updatedAt: '2026-04-28 17:54:42' },
          { devName: '园区290', moduleType: '12回路电流检测单元', moduleName: 'EXC_12_2', addr: 2, model: 'EXC-G290C-C3', sn: '112231215574', net: '在线', updatedAt: '2026-04-28 17:54:42' },
          { devName: '园区290', moduleType: '4回路供电控制单元', moduleName: 'EXC_14_3', addr: 3, model: 'EXC-G290C-P7', sn: '114231215580', net: '在线', updatedAt: '2026-04-28 17:54:42' },
          { devName: '园区290', moduleType: '12回路输入状态检测单元', moduleName: 'EXC_11_4', addr: 4, model: 'EXC-G290C-D5', sn: '111231215591', net: '在线', updatedAt: '2026-04-28 17:54:42' },
          { devName: '展厅集控', moduleType: '6回路控制单元', moduleName: 'EXC_7_1', addr: 1, model: 'EXC-G290C-B2', sn: '110231215605', net: '在线', updatedAt: '2026-04-28 17:53:35' },
          { devName: '展厅集控', moduleType: '12回路电流检测单元', moduleName: 'EXC_7_2', addr: 2, model: 'EXC-G290C-C3', sn: '112231215619', net: '在线', updatedAt: '2026-04-28 17:53:35' },
          { devName: '展厅集控', moduleType: '4回路供电控制单元', moduleName: 'EXC_7_3', addr: 3, model: 'EXC-G290C-P7', sn: '114231215623', net: '在线', updatedAt: '2026-04-28 17:53:35' },
          { devName: '展厅集控', moduleType: '8回路剩余电流检测单元', moduleName: 'EXC_7_4', addr: 4, model: 'EXC-G290C-L4', sn: '113231215637', net: '在线', updatedAt: '2026-04-28 17:53:35' }
        ]
      }),
      leaf('强电场景', '/control/power/strong-scenes', {
        title: '强电场景',
        desc: '强电场景模板与一键下发（参考系统 供电管理 / 强电场景 复刻，支持动作编排与光感策略）',
        icon: 'Lightning',
        toolbar: ['新增', '光感策略', '删除'],
        filters: [filter('kw', '场景名称', 'input', null, { placeholder: '请输入场景名称' })],
        columns: [
          col('sceneName', '场景名称', { width: 160 }),
          col('policyType', '策略类型', { width: 100 }),
          col('startDate', '开始日期', { width: 120 }),
          col('endDate', '结束日期', { width: 120 })
        ],
        actions: ['下发', '编辑', '详情', '删除'],
        form: [
          field('sceneName', '场景名称', 'input', true),
          field('startDate', '开始日期', 'input', true),
          field('endDate', '结束日期', 'input', true),
          field('policyType', '策略类型', 'select', true, ['常规', '光感策略']),
          field('remark', '场景说明', 'textarea')
        ],
        rows: [
          { sceneName: '开关2', policyType: '常规', startDate: '2025-05-06', endDate: '2026-06-06' },
          { sceneName: '开关', policyType: '常规', startDate: '2025-01-09', endDate: '2033-02-05' },
          { sceneName: '球场照明', policyType: '常规', startDate: '2023-12-11', endDate: '2025-01-01' },
          { sceneName: '园区路灯照明', policyType: '常规', startDate: '2023-12-01', endDate: '2028-01-01' }
        ]
      }),
      leaf('历史下发场景', '/control/power/strong-scenes-history', {
        title: '历史下发场景',
        desc: '强电场景下发历史记录（参考系统 供电管理 / 历史下发场景 复刻，共 42 条）',
        icon: 'Clock',
        headerActions: ['刷新'],
        filters: [filter('kw', '场景名称', 'input', null, { placeholder: '请输入场景名称' })],
        columns: [
          col('sceneName', '场景名称', { width: 160 }),
          col('operator', '下发人员', { width: 110 }),
          col('sentAt', '下发时间', { width: 165, time: true })
        ],
        actions: ['详情'],
        rows: [
          { sceneName: '园区路灯照明', operator: 'tanrongfu', sentAt: '2026-01-09 13:59:26' },
          { sceneName: '定时', operator: 'admin', sentAt: '2026-01-05 11:33:52' },
          { sceneName: '开关', operator: 'test08', sentAt: '2025-05-08 11:17:53' },
          { sceneName: '开关2', operator: 'test08', sentAt: '2025-05-08 10:26:38' },
          { sceneName: '开关2', operator: 'test08', sentAt: '2025-05-08 09:57:31' },
          { sceneName: '开关2', operator: 'test08', sentAt: '2025-05-07 18:28:36' },
          { sceneName: '开关', operator: 'test08', sentAt: '2025-05-07 17:41:50' },
          { sceneName: '开关', operator: 'test08', sentAt: '2025-05-07 11:09:09' },
          { sceneName: '开关2', operator: 'test08', sentAt: '2025-05-07 11:08:53' },
          { sceneName: '开关', operator: 'test08', sentAt: '2025-05-07 10:43:24' },
          { sceneName: '开关2', operator: 'test08', sentAt: '2025-05-06 18:19:53' },
          { sceneName: '开关', operator: 'test08', sentAt: '2025-05-06 16:09:25' },
          { sceneName: '开关', operator: 'test08', sentAt: '2025-05-06 16:07:33' },
          { sceneName: '园区路灯照明', operator: 'test08', sentAt: '2025-05-06 16:07:18' },
          { sceneName: '测试', operator: 'test08', sentAt: '2024-11-19 15:02:00' }
        ]
      }),
      leaf('回路分组', '/control/power/loop-groups', {
        title: '回路分组',
        desc: '回路分组管理与批量开关（参考系统 供电管理 / 回路分组 复刻）',
        icon: 'Folder',
        toolbar: ['新增', '删除'],
        filters: [filter('kw', '分组名称查询', 'input', null, { placeholder: '请输入分组名称查询' })],
        columns: [
          col('groupName', '分组名称', { width: 160 }),
          col('loopCount', '关联设备数', { width: 100 }),
          col('creator', '创建人', { width: 100 }),
          col('remark', '备注')
        ],
        actions: ['全开', '全关', '修改', '删除'],
        form: [
          field('groupName', '分组名称', 'input', true),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('remark', '分组备注', 'textarea')
        ],
        rows: [
          { groupName: '周一亮—A组', loopCount: 0, creator: 'test08', remark: '-' },
          { groupName: '周一亮—B组', loopCount: 0, creator: 'admin', remark: '不可更改' },
          { groupName: '园区主干道', loopCount: 8, creator: 'admin', remark: '主干道照明回路' },
          { groupName: '球场区域', loopCount: 6, creator: 'test08', remark: '球场照明' },
          { groupName: '展厅专用', loopCount: 4, creator: 'admin', remark: '展厅集控回路' }
        ]
      }),
      leaf('灯控绑定', '/control/power/bindings', {
        title: '灯控绑定',
        desc: '按集控维度维护灯控绑定关系（参考系统 供电管理 / 灯控绑定 复刻，含二级页签：灯控绑定 / 组播分组）',
        icon: 'Link',
        toolbar: ['新增', '删除'],
        filters: [filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号' })],
        tabs: [
          {
            name: '灯控绑定',
            columns: [
                  col('ctrlName', '集控名称', { pool: 'controllers' }),
              col('ctrlCode', '集控编号', { width: 120 }),
              col('lampCount', '关联灯控数', { width: 100 })
            ],
            actions: ['修改', '删除'],
            form: [
              field('ctrlName', '所属集控', 'select', true, ['展厅集控', '园区290', '测试128M']),
              field('ctrlCode', '集控编号', 'input', true),
              field('lampCount', '关联灯控数', 'number', false)
            ],
            rows: [
              { ctrlName: '展厅集控', ctrlCode: 'ZTJK', lampCount: 2 },
              { ctrlName: '园区290', ctrlCode: 'G290C-01', lampCount: 12 },
              { ctrlName: '测试128M', ctrlCode: 'G420A-01', lampCount: 8 }
            ]
          },
          {
            name: '组播分组',
            columns: [
                  col('groupName', '组播分组名称'),
              col('memberCount', '成员数'),
              col('remark', '备注')
            ],
            actions: ['修改', '删除'],
            rows: [
              { groupName: '组播组A', memberCount: 6, remark: '展厅照明' },
              { groupName: '组播组B', memberCount: 4, remark: '园区路灯' }
            ]
          }
        ]
      })
    ], 'Lightning'),

    // ───────────────────────── 设备管理（参考系统 设备管理 9 页 GenericPage 对齐复刻） ─────────────────────────
    group('设备管理', [
      leaf('灯杆管理', '/control/devices/poles', {
        assetInfo: true,
        title: '灯杆管理',
        desc: '按层级维护灯杆设备档案与挂载设备（参考系统 设备管理 / 灯杆管理 复刻）',
        icon: 'Flag',
        toolbar: ['新增', '批量导入', '批量导出', '删除'],
        headerActions: ['地图'],
        filters: [filter('kw', '名称查询', 'input', null, { placeholder: '请输入名称进行查询' })],
        columns: [
          col('poleName', '灯杆名称', { width: 160, sortable: true }),
          col('poleCode', '灯杆编号', { width: 120, sortable: true }),
          col('spec', '规格(米)', { width: 80 }),
          col('mountCount', '挂载设备数', { width: 110 })
        ],
        actions: ['修改', '删除'],
        form: [
          field('poleName', '灯杆名称', 'input', true),
          field('poleCode', '灯杆编号', 'input', true),
          field('spec', '灯杆规格(米)', 'number'),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('lng', '灯杆经度', 'input', true),
          field('lat', '灯杆纬度', 'input', true),
          field('installDate', '安装日期', 'input'),
          field('location', '安装位置', 'textarea')
        ],
        rows: [
          { poleName: '美人广场新1', poleCode: '美人广场新1', spec: 11, mountCount: 0 },
          { poleName: '灯具展示06', poleCode: 'ZS06', spec: 3, mountCount: 3 },
          { poleName: '灯具展示05', poleCode: 'ZS05', spec: 3, mountCount: 4 },
          { poleName: '灯具展示04', poleCode: 'ZS04', spec: 3, mountCount: 4 },
          { poleName: '灯具展示03', poleCode: 'ZS03', spec: 3, mountCount: 2 },
          { poleName: '灯具展示02', poleCode: 'ZS02', spec: 3, mountCount: 2 },
          { poleName: '光亚展灯杆', poleCode: 'GY-01', spec: 12, mountCount: 5 },
          { poleName: '1号楼-极简07', poleCode: 'J07', spec: 8, mountCount: 3 },
          { poleName: '长沙路灯测试', poleCode: 'CS-001', spec: 10, mountCount: 4 }
        ]
      }),
      leaf('灯控管理', '/control/devices/controllers', {
        assetInfo: { tabs: ['灯控资产', '灯具资产'] },
        title: '灯控管理',
        desc: '灯控器台账、回路与调光参数（参考系统 设备管理 / 灯控管理 复刻）',
        icon: 'Cpu',
        toolbar: ['新增', '批量导入', '批量导出', '删除', act('更多操作', { children: ['设置', '调试', '转移', '同步经纬度', '数据转发'] })],
        filters: [
          filter('product', '所属产品', 'select', ['电信CAT1', 'G420A路灯网关-Pro', 'G290C路灯集控', 'O605S路灯集控']),
          NET_FILTER,
          filter('kw', 'IMEI号或名称', 'input', null, { placeholder: '请输入IMEI号或名称' })
        ],
        columns: [
          col('product', '所属产品', { width: 150 }),
          col('imei', 'IMEI号', { width: 160 }),
          col('ctrlName', '灯控名称', { width: 150 }),
          col('loopCount', '回路数量', { width: 90 }),
          col('poleName', '灯杆名称', { width: 140 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true, sortable: true })
        ],
        actions: ['修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['电信CAT1', 'G420A路灯网关-Pro', 'G290C路灯集控', 'O605S路灯集控']),
          field('imei', 'IMEI号', 'input', true),
          field('ctrlName', '灯控名称', 'input', true),
          field('line', '绑定线路', 'select', false, ['无', '主回路', '备用回路']),
          field('poleName', '所属灯杆', 'select', true, ['美人广场新1', '灯具展示06', '光亚展灯杆', '1号楼-极简07', '长沙路灯测试']),
          field('loopCount', '回路数', 'select', true, ['1', '2', '4', '6', '8', '12']),
          field('dimmerType', '调光类型', 'select', false, ['正向', '逆向'])
        ],
        rows: [
          { product: '电信CAT1', imei: '867530912345001', ctrlName: '灯具展示03', loopCount: 1, poleName: '灯具展示03', net: '在线', lastOnline: '2026-04-28 17:54:42' },
          { product: '电信CAT1', imei: '867530912345002', ctrlName: '灯具展示04', loopCount: 1, poleName: '灯具展示04', net: '在线', lastOnline: '2026-04-28 17:50:00' },
          { product: '电信CAT1', imei: '867530912345003', ctrlName: '灯具展示05', loopCount: 1, poleName: '灯具展示05', net: '离线', lastOnline: '2025-11-05 08:12:00' },
          { product: 'G420A路灯网关-Pro', imei: '867530912345010', ctrlName: '测试128M', loopCount: 12, poleName: '光亚展灯杆', net: '离线', lastOnline: '2025-06-18 19:12:00' },
          { product: 'G290C路灯集控', imei: '867530912345011', ctrlName: '园区290', loopCount: 8, poleName: '1号楼-极简07', net: '在线', lastOnline: '2026-04-28 17:53:34' },
          { product: 'O605S路灯集控', imei: '867530912345012', ctrlName: '展厅集控', loopCount: 6, poleName: '长沙路灯测试', net: '在线', lastOnline: '2026-04-28 17:53:35' }
        ]
      }),
      leaf('灯具管理', '/control/devices/fixtures', {
        assetInfo: true,
        title: '灯具管理',
        desc: '灯具设备台账与批量开关调光（参考系统 设备管理 / 灯具管理 复刻）',
        icon: 'Sunny',
        toolbar: ['开灯', '关灯', '调光', act('更多操作', { children: ['自检', '状态设置', '批量导出'] })],
        filters: [
          filter('product', '所属产品', 'select', ['电信CAT1', 'O605S路灯集控']),
          filter('lampStatus', '灯具状态', 'select', ['开', '关']),
          NET_FILTER,
          filter('availStatus', '可用状态', 'select', ['启用', '停用']),
          filter('kw', 'IMEI号或名称', 'input', null, { placeholder: '请输入IMEI号或名称' })
        ],
        columns: [
          col('product', '所属产品', { width: 120 }),
          col('imei', 'IMEI号', { width: 140, sortable: true }),
          col('lampName', '灯具名称', { width: 140, sortable: true }),
          col('power', '功率(W)', { width: 90 }),
          col('voltage', '电压(V)', { width: 90 }),
          col('current', '电流(mA)', { width: 100 }),
          col('lampStatus', '灯具状态', { width: 86 }),
          col('brightness', '亮度(%)', { width: 86 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 158, time: true, sortable: true }),
          col('policy', '当前策略', { width: 160 }),
          col('switchLog', '开关灯记录', { width: 100 }),
          col('availStatus', '可用状态', { width: 86 })
        ],
        actions: ['详情', act('更多', { children: ['参数设置'] })],
        rows: [
          { product: '电信CAT1', imei: '867530900001', lampName: '光亚展灯具', power: 0, voltage: 231.3, current: 0, lampStatus: '关', brightness: '-', net: '在线', lastOnline: '2026-04-28 17:57:42', policy: '光明园区照明管理（勿删）', switchLog: '查看', availStatus: '启用' },
          { product: '电信CAT1', imei: '867530900002', lampName: '1号楼-极简07', power: 0, voltage: 231.3, current: 0, lampStatus: '关', brightness: '-', net: '在线', lastOnline: '2026-04-28 17:54:54', policy: '光明园区照明管理（勿删）', switchLog: '查看', availStatus: '启用' },
          { product: '电信CAT1', imei: '867530900003', lampName: '宿舍楼02', power: 48, voltage: 0, current: 222, lampStatus: '关', brightness: '-', net: '离线', lastOnline: '2026-04-28 04:53:41', policy: '光明园区照明管理（勿删）', switchLog: '查看', availStatus: '启用' },
          { product: '电信CAT1', imei: '867530900004', lampName: '3号楼-极简13', power: 24, voltage: 233.1, current: 127, lampStatus: '关', brightness: '-', net: '离线', lastOnline: '2026-04-28 04:53:41', policy: '光明园区照明管理（勿删）', switchLog: '查看', availStatus: '启用' }
        ]
      }),
      leaf('录像机', '/control/devices/recorders', {
        assetInfo: true,
        title: '录像机',
        desc: 'NVR 录像设备台账（参考系统 设备管理 / 录像机 复刻，当前无示例数据）',
        icon: 'VideoCamera',
        toolbar: ['新增', '删除'],
        filters: [
          filter('product', '所属产品', 'select', ['海康威视', '大华']),
          filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号查询' }),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 140 }),
          col('devCode', '设备编号', { width: 150, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('poleName', '所属灯杆', { width: 140 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['海康威视', '大华']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('model', '设备型号', 'input'),
          field('ip', 'IP地址', 'input', true),
          field('port', '端口号', 'input', true),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('poleName', '所属灯杆', 'select', false, ['展厅隧道灯', '光亚展灯杆']),
          field('channelCount', '通道数', 'select', true, ['4', '8', '16', '32']),
          field('username', '用户名', 'input', true),
          field('password', '密码', 'input', true),
          field('lng', '设备经度', 'input'),
          field('lat', '设备纬度', 'input')
        ],
        rows: []
      }),
      leaf('摄像头', '/control/devices/cameras', {
        assetInfo: true,
        title: '摄像头',
        desc: '枪机/球机摄像头台账（参考系统 设备管理 / 摄像头 复刻）',
        icon: 'Aim',
        toolbar: ['新增', '删除'],
        filters: [
          filter('product', '所属产品', 'select', ['海康枪机摄像头', '海康球机摄像头']),
          filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号查询' }),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 140 }),
          col('devCode', '设备编号', { width: 180, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('devType', '设备类型', { width: 90 }),
          col('poleName', '所属灯杆', { width: 140 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['海康枪机摄像头', '海康球机摄像头']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('model', '设备型号', 'input'),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('cameraType', '摄像头类型', 'select', true, ['枪机', '球机', '半球']),
          field('poleName', '所属灯杆', 'select', false, ['展厅隧道灯', '光亚展灯杆']),
          field('ip', 'IP地址', 'input'),
          field('port', '端口号', 'input'),
          field('lng', '设备经度', 'input'),
          field('lat', '设备纬度', 'input')
        ],
        rows: [
          { product: '海康枪机摄像头', devCode: 'd31c52e77ed045db87…', devName: '特种照明', devType: '枪机', poleName: '展厅隧道灯', net: '离线', lastOnline: '2026-01-10 19:10:00' },
          { product: '海康枪机摄像头', devCode: '66c0443f92f94d0ebce4…', devName: '展厅入口', devType: '枪机', poleName: '展厅隧道灯', net: '离线', lastOnline: '2026-01-10 19:10:00' },
          { product: '海康枪机摄像头', devCode: 'df56e1193c464153bf1…', devName: '路灯全景', devType: '枪机', poleName: '展厅隧道灯', net: '在线', lastOnline: '2026-04-28 17:50:00' },
          { product: '海康枪机摄像头', devCode: '5dfe7819888140f9b7d…', devName: '路灯大屏', devType: '枪机', poleName: '展厅隧道灯', net: '在线', lastOnline: '2026-04-28 17:50:00' },
          { product: '海康枪机摄像头', devCode: '2572900662644fe7b0d…', devName: '隧道直筒摄像头', devType: '枪机', poleName: '展厅隧道灯', net: '在线', lastOnline: '2026-04-28 17:50:00' },
          { product: '海康枪机摄像头', devCode: 'a41b5ab812454bc69f3…', devName: '意科来展厅', devType: '枪机', poleName: '展厅隧道灯', net: '在线', lastOnline: '2026-04-28 17:50:00' }
        ]
      }),
      leaf('环境传感器', '/control/devices/env', {
        assetInfo: true,
        title: '环境传感器',
        desc: '温湿度等环境传感器台账（参考系统 设备管理 / 环境传感器 复刻）',
        icon: 'Cloud',
        toolbar: ['新增', '删除'],
        filters: [
          filter('product', '所属产品', 'select', ['环境传感器']),
          filter('kw', '设备名称', 'input', null, { placeholder: '请输入设备名称查询' }),
          filter('conn', '连接方式', 'select', ['网关透传']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 120 }),
          col('conn', '连接方式', { width: 110 }),
          col('devCode', '设备编号', { width: 160, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('poleName', '所属灯杆', { width: 140 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['历史数据', '修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['环境传感器']),
          field('conn', '连接方式', 'select', true, ['网关透传']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('rs485Addr', 'RS485地址', 'input', true),
          field('poleName', '所属灯杆', 'select', false, ['光亚展灯杆', '长沙路灯测试']),
          field('remark', '备注说明', 'textarea')
        ],
        rows: [
          { product: '环境传感器', conn: '网关透传', devCode: '00-14-97-4B-A1-46', devName: '温湿度', poleName: '-', net: '离线', lastOnline: '2024-04-22 10:26:58' }
        ]
      }),
      leaf('光照度传感器', '/control/devices/luminance', {
        assetInfo: true,
        title: '光照度传感器',
        desc: '光照度传感器台账（参考系统 设备管理 / 光照度传感器 复刻）',
        icon: 'Sunny',
        toolbar: ['新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['山东仁科光照', '环境传感器']),
          filter('kw', '设备名称', 'input', null, { placeholder: '请输入设备名称查询' }),
          filter('conn', '连接方式', 'select', ['网关透传']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 130 }),
          col('conn', '连接方式', { width: 110 }),
          col('devCode', '设备编号', { width: 160, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('luxNow', '当前光照度值', { width: 120 }),
          col('luxThreshold', '光照度阈值', { width: 110 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['运行状态', act('更多', { children: ['历史数据', '修改', '详情', '删除'] })],
        form: [
          field('product', '所属产品', 'select', true, ['山东仁科光照', '环境传感器']),
          field('conn', '连接方式', 'select', true, ['网关透传']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('rs485Addr', 'RS485地址', 'input', true),
          field('poleName', '所属灯杆', 'select', false, ['光亚展灯杆', '长沙路灯测试']),
          field('remark', '备注说明', 'textarea')
        ],
        rows: [
          { product: '山东仁科光照', conn: '网关透传', devCode: '00-14-97-3B-68-20', devName: '展厅光照', luxNow: '0lx', luxThreshold: '-', net: '离线', lastOnline: '2026-04-28 01:00:00' },
          { product: '环境传感器', conn: '网关透传', devCode: '00-14-97-4B-A1-46', devName: '温湿度', luxNow: '-', luxThreshold: '-', net: '离线', lastOnline: '2024-04-22 10:26:58' }
        ]
      }),
      leaf('水浸传感器', '/control/devices/water', {
        assetInfo: true,
        title: '水浸传感器',
        desc: '水浸传感器台账（参考系统 设备管理 / 水浸传感器 复刻）',
        icon: 'WaterDrop',
        toolbar: ['阈值设置', '新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['水浸传感器']),
          filter('kw', '设备名称', 'input', null, { placeholder: '请输入设备名称查询' }),
          filter('conn', '连接方式', 'select', ['网关透传']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 120 }),
          col('conn', '连接方式', { width: 110 }),
          col('devCode', '设备编号', { width: 160, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('runStatus', '运行状态', { width: 90 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['水浸传感器']),
          field('conn', '连接方式', 'select', true, ['网关透传']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('rs485Addr', 'RS485地址', 'input', true),
          field('sensitivity', '灵敏度', 'number', true),
          field('alarmDelay', '报警延时(s)', 'number', true),
          field('poleName', '所属灯杆', 'select', false, ['光亚展灯杆', '长沙路灯测试']),
          field('remark', '备注说明', 'textarea')
        ],
        rows: [
          { product: '水浸传感器', conn: '网关透传', devCode: '00-14-97-4B-A1-46', devName: '水浸', runStatus: '-', net: '离线', lastOnline: '2024-04-22 10:26:58' }
        ]
      }),
      leaf('烟雾传感器', '/control/devices/smoke', {
        assetInfo: true,
        title: '烟雾传感器',
        desc: '烟雾传感器台账（参考系统 设备管理 / 烟雾传感器 复刻）',
        icon: 'Warning',
        toolbar: ['新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['烟雾传感器']),
          filter('kw', '设备名称', 'input', null, { placeholder: '请输入设备名称查询' }),
          filter('conn', '连接方式', 'select', ['网关透传']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 120 }),
          col('conn', '连接方式', { width: 110 }),
          col('devCode', '设备编号', { width: 160, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('runStatus', '运行状态', { width: 90 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['烟雾传感器']),
          field('conn', '连接方式', 'select', true, ['网关透传']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('rs485Addr', 'RS485地址', 'input', true),
          field('poleName', '所属灯杆', 'select', false, ['光亚展灯杆', '长沙路灯测试']),
          field('remark', '备注说明', 'textarea')
        ],
        rows: [
          { product: '烟雾传感器', conn: '网关透传', devCode: '00-14-97-4B-A1-46', devName: '烟雾传感器', runStatus: '-', net: '离线', lastOnline: '2024-04-22 10:26:58' }
        ]
      }),
      leaf('充电桩', '/control/devices/chargers', {
        assetInfo: true,
        title: '充电桩',
        desc: '新能源汽车充电桩台账与计费（参考系统 设备管理 / 充电桩 复刻）',
        icon: 'BatteryCharge',
        toolbar: ['新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['特来电', '星星充电', '国家电网']),
          filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号查询' }),
          filter('chargerType', '桩类型', 'select', ['直流快充', '交流慢充']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 130 }),
          col('chargerType', '桩类型', { width: 100 }),
          col('devCode', '桩编号', { width: 150, sortable: true }),
          col('devName', '桩名称', { width: 140, sortable: true }),
          col('power', '功率(kW)', { width: 100 }),
          col('poleName', '所属灯杆', { width: 140 }),
          col('runStatus', '运行状态', { width: 90 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['启动充电', '停止充电', '修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['特来电', '星星充电', '国家电网']),
          field('chargerType', '桩类型', 'select', true, ['直流快充', '交流慢充']),
          field('devCode', '桩编号', 'input', true),
          field('devName', '桩名称', 'input', true),
          field('power', '额定功率(kW)', 'number', true),
          field('voltage', '额定电压(V)', 'number'),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('poleName', '所属灯杆/位置', 'select', false, ['光亚展灯杆', '长沙路灯测试']),
          field('lng', '设备经度', 'input'),
          field('lat', '设备纬度', 'input')
        ],
        rows: [
          { product: '特来电', chargerType: '直流快充', devCode: 'CS-CDG-001', devName: '长沙南站快充桩1号', power: 60, poleName: '长沙路灯测试', runStatus: '空闲', net: '在线', lastOnline: '2026-04-28 18:02:10' },
          { product: '特来电', chargerType: '直流快充', devCode: 'CS-CDG-002', devName: '长沙南站快充桩2号', power: 60, poleName: '长沙路灯测试', runStatus: '充电中', net: '在线', lastOnline: '2026-04-28 18:03:55' },
          { product: '星星充电', chargerType: '交流慢充', devCode: 'CS-CDM-001', devName: '光亚展慢充桩1号', power: 7, poleName: '光亚展灯杆', runStatus: '离线', net: '离线', lastOnline: '2025-12-01 09:12:00' },
          { product: '国家电网', chargerType: '直流快充', devCode: 'CS-GDW-003', devName: '市政府快充桩3号', power: 120, poleName: '美人广场新1', runStatus: '故障', net: '在线', lastOnline: '2026-04-28 17:45:00' }
        ]
      }),
      leaf('人脸识别', '/control/devices/face', {
        assetInfo: true,
        title: '人脸识别',
        desc: '人脸识别终端设备台账与通行记录（参考系统 设备管理 / 人脸识别 复刻）',
        icon: 'User',
        toolbar: ['新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['海康人脸门禁', '大华人脸终端']),
          filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号查询' }),
          filter('faceType', '设备类型', 'select', ['门禁', '闸机', '访客机']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 130 }),
          col('faceType', '设备类型', { width: 100 }),
          col('devCode', '设备编号', { width: 150, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('poleName', '所属灯杆', { width: 140 }),
          col('runStatus', '运行状态', { width: 90 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['通行记录', '修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['海康人脸门禁', '大华人脸终端']),
          field('faceType', '设备类型', 'select', true, ['门禁', '闸机', '访客机']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('model', '设备型号', 'input'),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('poleName', '所属灯杆/位置', 'select', false, ['光亚展灯杆', '长沙路灯测试']),
          field('lng', '设备经度', 'input'),
          field('lat', '设备纬度', 'input')
        ],
        rows: [
          { product: '海康人脸门禁', faceType: '门禁', devCode: 'CS-FACE-001', devName: '产业园东门人脸门禁', poleName: '美人广场新1', runStatus: '正常', net: '在线', lastOnline: '2026-04-28 18:00:00' },
          { product: '海康人脸门禁', faceType: '闸机', devCode: 'CS-FACE-002', devName: '地铁站闸机A', poleName: '长沙路灯测试', runStatus: '正常', net: '在线', lastOnline: '2026-04-28 17:58:20' },
          { product: '大华人脸终端', faceType: '访客机', devCode: 'CS-FACE-003', devName: '政务中心访客机', poleName: '光亚展灯杆', runStatus: '离线', net: '离线', lastOnline: '2025-08-14 15:00:00' }
        ]
      }),
      leaf('AC', '/control/devices/ac', {
        assetInfo: true,
        title: 'AC(无线控制器)',
        desc: '无线AC控制器台账，管理AP下发与漫游（参考系统 设备管理 / AC 复刻）',
        icon: 'Connection',
        toolbar: ['新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['华为AC', '锐捷AC', 'TP-LINK AC']),
          filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号查询' }),
          filter('mode', '管理模式', 'select', ['集中式', '云管理']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 130 }),
          col('mode', '管理模式', { width: 100 }),
          col('devCode', '设备编号', { width: 150, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('ip', '管理IP', { width: 130 }),
          col('apCount', '管理AP数', { width: 100 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['AP列表', '修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['华为AC', '锐捷AC', 'TP-LINK AC']),
          field('mode', '管理模式', 'select', true, ['集中式', '云管理']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('ip', '管理IP', 'input', true),
          field('port', '管理端口', 'input', true),
          field('apMax', '最大管理AP数', 'number', true),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS)
        ],
        rows: [
          { product: '华为AC', mode: '集中式', devCode: 'CS-AC-001', devName: '产业园核心AC', ip: '10.0.0.1', apCount: 24, net: '在线', lastOnline: '2026-04-28 17:59:00' },
          { product: '锐捷AC', mode: '云管理', devCode: 'CS-AC-002', devName: '光亚展会展AC', ip: '10.0.1.1', apCount: 16, net: '在线', lastOnline: '2026-04-28 17:55:30' },
          { product: 'TP-LINK AC', mode: '集中式', devCode: 'CS-AC-003', devName: '市政府AC', ip: '10.0.2.1', apCount: 8, net: '离线', lastOnline: '2025-11-20 10:00:00' }
        ]
      }),
      leaf('AP', '/control/devices/ap', {
        assetInfo: true,
        title: 'AP(无线接入点)',
        desc: '无线AP接入点台账（参考系统 设备管理 / AP 复刻）',
        icon: 'WifiFilled',
        toolbar: ['新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['华为AP', '锐捷AP', 'TP-LINK AP']),
          filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号查询' }),
          filter('apType', 'AP类型', 'select', ['室内', '室外', '面板']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 130 }),
          col('apType', 'AP类型', { width: 90 }),
          col('devCode', '设备编号', { width: 150, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('poleName', '所属灯杆', { width: 140 }),
          col('ssid', 'SSID', { width: 130 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['关联AC', '修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['华为AP', '锐捷AP', 'TP-LINK AP']),
          field('apType', 'AP类型', 'select', true, ['室内', '室外', '面板']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('mac', 'MAC地址', 'input', true),
          field('ssid', 'SSID', 'input'),
          field('poleName', '所属灯杆', 'select', false, ['光亚展灯杆', '长沙路灯测试']),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS)
        ],
        rows: [
          { product: '华为AP', apType: '室外', devCode: 'CS-AP-001', devName: '广场AP-1', poleName: '美人广场新1', ssid: 'CS-Free-WiFi', net: '在线', lastOnline: '2026-04-28 17:58:00' },
          { product: '华为AP', apType: '室外', devCode: 'CS-AP-002', devName: '广场AP-2', poleName: '美人广场新1', ssid: 'CS-Free-WiFi', net: '在线', lastOnline: '2026-04-28 17:57:50' },
          { product: '锐捷AP', apType: '室内', devCode: 'CS-AP-003', devName: '展厅AP-1', poleName: '光亚展灯杆', ssid: 'GYZ-WiFi', net: '在线', lastOnline: '2026-04-28 17:56:40' },
          { product: 'TP-LINK AP', apType: '面板', devCode: 'CS-AP-004', devName: '办公室AP-1', poleName: '长沙路灯测试', ssid: 'Office-WiFi', net: '离线', lastOnline: '2025-09-05 14:00:00' }
        ]
      }),
      leaf('一键求助', '/control/devices/sos', {
        assetInfo: true,
        title: '一键求助',
        desc: 'SOS 一键求助按钮设备台账（参考系统 设备管理 / 一键求助 复刻）',
        icon: 'Bell',
        toolbar: ['新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['一键求助按钮', '紧急呼叫器']),
          filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号查询' }),
          filter('alarmStatus', '求助状态', 'select', ['正常', '求助中', '已处理']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 130 }),
          col('devCode', '设备编号', { width: 150, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('poleName', '所属灯杆', { width: 140 }),
          col('alarmStatus', '求助状态', { width: 100 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['报警记录', '修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['一键求助按钮', '紧急呼叫器']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('poleName', '所属灯杆', 'select', false, ['光亚展灯杆', '长沙路灯测试']),
          field('lng', '设备经度', 'input'),
          field('lat', '设备纬度', 'input')
        ],
        rows: [
          { product: '一键求助按钮', devCode: 'CS-SOS-001', devName: '橘子洲景区求助按钮1', poleName: '长沙路灯测试', alarmStatus: '正常', net: '在线', lastOnline: '2026-04-28 18:05:00' },
          { product: '一键求助按钮', devCode: 'CS-SOS-002', devName: '岳麓山景区求助按钮3', poleName: '美人广场新1', alarmStatus: '已处理', net: '在线', lastOnline: '2026-04-27 22:14:30' },
          { product: '紧急呼叫器', devCode: 'CS-SOS-003', devName: '地铁站紧急呼叫器A', poleName: '光亚展灯杆', alarmStatus: '正常', net: '在线', lastOnline: '2026-04-28 17:50:00' },
          { product: '一键求助按钮', devCode: 'CS-SOS-004', devName: '湘江风光带求助按钮5', poleName: '灯具展示06', alarmStatus: '求助中', net: '在线', lastOnline: '2026-04-28 18:06:00' }
        ]
      }),
      leaf('广播设备', '/control/devices/broadcast', {
        assetInfo: true,
        title: '广播设备',
        desc: 'IP广播/音柱设备台账与定时广播策略（参考系统 设备管理 / 广播设备 复刻）',
        icon: 'Microphone',
        toolbar: ['定时广播', '新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['IP音柱', '号角喇叭', '室内广播']),
          filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号查询' }),
          filter('broadcastType', '设备类型', 'select', ['IP音柱', '号角喇叭', '室内广播']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 130 }),
          col('broadcastType', '设备类型', { width: 100 }),
          col('devCode', '设备编号', { width: 150, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('poleName', '所属灯杆', { width: 140 }),
          col('volume', '当前音量', { width: 90 }),
          col('net', '网络状态', { width: 86 }),
          col('lastOnline', '最后在线时间', { width: 160, time: true })
        ],
        actions: ['广播下发', '修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['IP音柱', '号角喇叭', '室内广播']),
          field('broadcastType', '设备类型', 'select', true, ['IP音柱', '号角喇叭', '室内广播']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('power', '额定功率(W)', 'number'),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('poleName', '所属灯杆', 'select', false, ['光亚展灯杆', '长沙路灯测试']),
          field('lng', '设备经度', 'input'),
          field('lat', '设备纬度', 'input')
        ],
        rows: [
          { product: 'IP音柱', broadcastType: 'IP音柱', devCode: 'CS-BC-001', devName: '橘子洲IP音柱1号', poleName: '长沙路灯测试', volume: 70, net: '在线', lastOnline: '2026-04-28 17:56:00' },
          { product: 'IP音柱', broadcastType: 'IP音柱', devCode: 'CS-BC-002', devName: '湘江风光带音柱3号', poleName: '美人广场新1', volume: 65, net: '在线', lastOnline: '2026-04-28 17:55:00' },
          { product: '号角喇叭', broadcastType: '号角喇叭', devCode: 'CS-BC-003', devName: '岳麓山号角喇叭2号', poleName: '光亚展灯杆', volume: 80, net: '离线', lastOnline: '2025-10-01 08:00:00' },
          { product: '室内广播', broadcastType: '室内广播', devCode: 'CS-BC-004', devName: '地铁站室内广播A', poleName: '灯具展示06', volume: 50, net: '在线', lastOnline: '2026-04-28 17:40:00' }
        ]
      }),
      leaf('智能门锁', '/control/devices/locks', {
        assetInfo: true,
        title: '智能门锁',
        desc: '灯杆配电柜智能门锁台账（参考系统 设备管理 / 智能门锁 复刻）',
        icon: 'Lock',
        toolbar: ['远程开锁', '新增', '批量删除'],
        filters: [
          filter('product', '所属产品', 'select', ['海康智能门锁', '大华门锁', '涂鸦门锁']),
          filter('kw', '名称或编号', 'input', null, { placeholder: '请输入名称或编号查询' }),
          filter('lockStatus', '门锁状态', 'select', ['已关', '已开', '报警']),
          NET_FILTER
        ],
        columns: [
          col('product', '所属产品', { width: 130 }),
          col('devCode', '设备编号', { width: 150, sortable: true }),
          col('devName', '设备名称', { width: 140, sortable: true }),
          col('poleName', '所属灯杆', { width: 140 }),
          col('lockStatus', '门锁状态', { width: 90 }),
          col('lastOpenUser', '最后开锁人', { width: 110 }),
          col('lastOpenTime', '最后开锁时间', { width: 158, time: true }),
          col('net', '网络状态', { width: 86 })
        ],
        actions: ['开锁记录', '修改', '详情', '删除'],
        form: [
          field('product', '所属产品', 'select', true, ['海康智能门锁', '大华门锁', '涂鸦门锁']),
          field('devCode', '设备编号', 'input', true),
          field('devName', '设备名称', 'input', true),
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('poleName', '所属灯杆', 'select', true, ['美人广场新1', '光亚展灯杆', '长沙路灯测试']),
          field('lng', '设备经度', 'input'),
          field('lat', '设备纬度', 'input')
        ],
        rows: [
          { product: '海康智能门锁', devCode: 'CS-LOCK-001', devName: '配电柜1号锁', poleName: '美人广场新1', lockStatus: '已关', lastOpenUser: '运维张工', lastOpenTime: '2026-04-28 09:30:00', net: '在线' },
          { product: '海康智能门锁', devCode: 'CS-LOCK-002', devName: '配电柜2号锁', poleName: '光亚展灯杆', lockStatus: '已开', lastOpenUser: '-', lastOpenTime: '-', net: '在线' },
          { product: '大华门锁', devCode: 'CS-LOCK-003', devName: '配电柜3号锁', poleName: '长沙路灯测试', lockStatus: '报警', lastOpenUser: '未知', lastOpenTime: '2026-04-28 03:15:00', net: '在线' },
          { product: '涂鸦门锁', devCode: 'CS-LOCK-004', devName: '灯杆检修锁01', poleName: '灯具展示06', lockStatus: '已关', lastOpenUser: '运维李工', lastOpenTime: '2026-04-27 14:20:00', net: '离线' }
        ]
      })
    ], 'Histogram'),

    // ───────────────────────── 智能场景 ─────────────────────────
    group('智能场景', [
      legacyLeaf('快捷操作', '/control/scene/quick', 'scenarioOrch/QuickOperation.vue'),
      legacyLeaf('场景联动', '/control/scene/linkage', 'scenarioOrch/SceneLinkage.vue')
    ], 'Operation'),

    // ───────────────────────── 氛围灯（参考系统 更多 / 氛围灯 复刻 8 页） ─────────────────────────
    group('氛围灯', [
      legacyLeaf('灯具管理', '/control/atmosphere/lamps', 'atmosphereLamp/LampList.vue'),
      leaf('本地效果', '/control/atmosphere/effects', {
        title: '本地效果',
        desc: '氛围灯本地效果模板管理，支持新增、修改、下发与启停（参考系统 氛围灯 / 本地效果 复刻）',
        icon: 'MagicStick',
        toolbar: ['新增', '删除'],
        filters: [
          filter('effectType', '效果类型', 'select', ['常亮', '呼吸', '流水', '渐变', '追逐', '闪烁']),
          filter('kw', '效果名称', 'input', null, { placeholder: '请输入效果名称查询' })
        ],
        columns: [
          col('effectName', '效果名称', { width: 160 }),
          col('effectType', '效果类型', { width: 110 }),
          col('color', '颜色', { width: 100 }),
          col('brightness', '亮度(%)', { width: 90 }),
          col('speed', '速度', { width: 80 }),
          col('status', '状态', { width: 90 })
        ],
        actions: ['下发', '修改', '详情', '删除'],
        rows: [
          { effectName: '红色常亮', effectType: '常亮', color: '红色', brightness: 100, speed: 1, status: '启用' },
          { effectName: '绿色呼吸', effectType: '呼吸', color: '绿色', brightness: 80, speed: 3, status: '启用' },
          { effectName: '蓝色流水', effectType: '流水', color: '蓝色', brightness: 70, speed: 5, status: '启用' },
          { effectName: '暖白渐变', effectType: '渐变', color: '暖白', brightness: 60, speed: 2, status: '启用' },
          { effectName: '七彩追逐', effectType: '追逐', color: '七彩', brightness: 90, speed: 6, status: '停用' }
        ],
        form: [
          field('effectName', '效果名称', 'input', true),
          field('effectType', '效果类型', 'select', true, ['常亮', '呼吸', '流水', '渐变', '追逐', '闪烁']),
          field('color', '颜色', 'select', true, ['红色', '绿色', '蓝色', '暖白', '七彩']),
          field('brightness', '亮度(%)', 'number', true, null, { min: 0, max: 100 }),
          field('speed', '速度', 'number', false, null, { min: 1, max: 10 })
        ]
      }),
      leaf('氛围灯策略', '/control/atmosphere/control', {
        title: '氛围灯策略',
        desc: '按灯具选择氛围灯节目与亮度并下发控制（参考系统 氛围灯 / 氛围灯策略 复刻）',
        icon: 'Sunny',
        headerActions: ['批量下发', '刷新'],
        filters: [
          filter('net', '网络状态', 'select', ['在线', '离线']),
          filter('kw', 'IMEI号或名称', 'input', null, { placeholder: '请输入IMEI号或名称' })
        ],
        columns: [
          col('imei', 'IMEI号', { width: 154 }),
          col('lampName', '灯具名称', { width: 150 }),
          col('product', '所属产品', { width: 100 }),
          col('policy', '当前节目', { width: 140 }),
          col('brightness', '亮度(%)', { width: 90 }),
          col('net', '网络状态', { width: 90 }),
          col('lastOnline', '最后在线时间', { width: 164 })
        ],
        actions: ['下发节目', '修改', '详情'],
        policyOptions: ['彩虹渐变', '金玉满堂', '呼吸蓝', '暖白常亮', '星光闪烁', '流光紫'],
        rows: [
          { imei: '864900066792850', lampName: '展厅灯带-01', product: 'EXC-CAT1', policy: '展厅彩虹渐变', brightness: 80, net: '在线', lastOnline: '2026-05-28 19:12:30' },
          { imei: '864900066792851', lampName: '展厅灯带-02', product: 'EXC-CAT1', policy: '展厅彩虹渐变', brightness: 80, net: '在线', lastOnline: '2026-05-28 19:12:28' },
          { imei: '864900066792852', lampName: '大门洗墙灯-01', product: 'EXC-CAT1', policy: '大门金玉满堂', brightness: 100, net: '在线', lastOnline: '2026-05-28 19:12:26' },
          { imei: '863123069031301', lampName: '河道轮廓灯-01', product: 'PLC灯控', policy: '河道呼吸蓝', brightness: 70, net: '在线', lastOnline: '2026-05-28 19:10:02' },
          { imei: '863123069031302', lampName: '河道轮廓灯-02', product: 'PLC灯控', policy: '河道呼吸蓝', brightness: 70, net: '离线', lastOnline: '2026-05-27 22:04:18' },
          { imei: '863123069146101', lampName: '1栋立面灯-01', product: '电信CAT1', policy: '立面暖白', brightness: 60, net: '在线', lastOnline: '2026-05-28 19:12:30' },
          { imei: '864900066792860', lampName: '广场地埋灯-01', product: 'EXC-CAT1', policy: '广场流光紫', brightness: 90, net: '在线', lastOnline: '2026-05-28 19:12:20' }
        ]
      }),
      leaf('策略管理', '/control/atmosphere/policy-manage', {
        title: '策略管理',
        desc: '氛围灯策略维护：策略名称、策略类型、执行日期与关联设备（参考系统 氛围灯 / 策略管理 复刻）',
        icon: 'SetUp',
        toolbar: ['新增', '删除'],
        filters: [
          filter('kw', '策略名称', 'input', null, { placeholder: '请输入策略名称' }),
          filter('policyType', '策略类型', 'select', ['常规', '定时', '联动'])
        ],
        columns: [
          col('policyName', '策略名称', { minWidth: 180 }),
          col('policyType', '策略类型', { width: 100 }),
          col('programName', '关联节目', { width: 130 }),
          col('startDate', '开始日期', { width: 120 }),
          col('endDate', '结束日期', { width: 120 }),
          col('deviceCount', '关联设备数', { width: 100 })
        ],
        actions: ['修改', '详情', '删除'],
        form: [
          field('policyName', '策略名称', 'input', true),
          field('policyType', '策略类型', 'select', true, ['常规', '定时', '联动']),
          field('programName', '关联节目', 'select', true, ['彩虹渐变', '金玉满堂', '呼吸蓝', '暖白常亮', '星光闪烁', '流光紫']),
          field('startDate', '开始日期', 'date', true),
          field('endDate', '结束日期', 'date', true),
          field('deviceCount', '关联设备数', 'number')
        ],
        rows: atmospherePolicyRows
      }),
      leaf('历史下发策略', '/control/atmosphere/policy-history', {
        title: '历史下发策略',
        desc: '氛围灯策略下发历史记录（参考系统 氛围灯 / 历史下发策略 复刻）',
        icon: 'Clock',
        headerActions: ['刷新'],
        filters: [filter('kw', '策略名称', 'input', null, { placeholder: '请输入策略名称' })],
        columns: [
          col('sentAt', '下发时间', { width: 170 }),
          col('operator', '下发人员', { width: 120 }),
          col('policyName', '策略名称', { minWidth: 180 }),
          col('lampCount', '关联灯具数', { width: 110 })
        ],
        actions: ['详情'],
        rows: [
          { sentAt: '2026-05-28 19:12', operator: '路灯项目', policyName: '展厅彩虹渐变', lampCount: 2 },
          { sentAt: '2026-05-27 18:30', operator: '路灯项目', policyName: '大门金玉满堂', lampCount: 2 },
          { sentAt: '2026-05-26 19:00', operator: 'admin', policyName: '河道呼吸蓝', lampCount: 2 },
          { sentAt: '2026-05-25 18:10', operator: 'admin', policyName: '立面暖白', lampCount: 2 }
        ]
      }),
      leaf('历史下发节目', '/control/atmosphere/program-history', {
        title: '历史下发节目',
        desc: '氛围灯节目下发历史记录（参考系统 氛围灯 / 历史下发节目 复刻）',
        icon: 'VideoPlay',
        headerActions: ['刷新'],
        filters: [filter('kw', '节目名称', 'input', null, { placeholder: '请输入节目名称' })],
        columns: [
          col('sentAt', '下发时间', { width: 170 }),
          col('operator', '下发人员', { width: 110 }),
          col('programName', '节目名称', { width: 140 }),
          col('lampCount', '关联灯具数', { width: 110 }),
          col('lampNames', '关联灯具', { minWidth: 220 })
        ],
        actions: ['详情'],
        rows: [
          { sentAt: '2026-05-28 19:12', operator: '路灯项目', programName: '彩虹渐变', lampCount: 2, lampNames: '展厅灯带-01、展厅灯带-02' },
          { sentAt: '2026-05-27 18:30', operator: '路灯项目', programName: '金玉满堂', lampCount: 2, lampNames: '大门洗墙灯-01、大门洗墙灯-02' },
          { sentAt: '2026-05-26 19:00', operator: 'admin', programName: '呼吸蓝', lampCount: 2, lampNames: '河道轮廓灯-01、河道轮廓灯-02' },
          { sentAt: '2026-05-25 18:10', operator: 'admin', programName: '流光紫', lampCount: 2, lampNames: '广场地埋灯-01、广场地埋灯-02' }
        ]
      }),
      leaf('分组管理', '/control/atmosphere/groups', {
        title: '分组管理',
        desc: '氛围灯灯具分组维护（参考系统 氛围灯 / 分组管理 复刻）',
        icon: 'FolderOpened',
        toolbar: ['新增', '删除'],
        filters: [
          filter('groupType', '分组类型', 'select', ['灯具分组', '灯杆分组']),
          filter('kw', '分组名称', 'input', null, { placeholder: '请输入分组名称查询' })
        ],
        columns: [
          col('groupType', '分组类型', { width: 120 }),
          col('groupName', '分组名称', { minWidth: 160 }),
          col('layer', '所属层级', { width: 150 }),
          col('deviceCount', '关联设备数', { width: 110 }),
          col('remark', '备注', { minWidth: 140 })
        ],
        actions: ['修改', '详情', '删除'],
        form: [
          field('groupType', '分组类型', 'select', true, ['灯具分组', '灯杆分组']),
          field('groupName', '分组名称', 'input', true),
          field('layer', '所属层级', 'select', true, ['力唯中天股份产业园', '园区地面', '1栋', '4栋']),
          field('deviceCount', '关联设备数', 'number'),
          field('remark', '备注信息', 'textarea')
        ],
        rows: atmosphereGroups
      }),
      leaf('节目管理', '/control/atmosphere/programs', {
        title: '节目管理',
        desc: '氛围灯节目（动画帧序列）维护、下发与启停（参考系统 氛围灯 / 节目管理 复刻）',
        icon: 'Film',
        toolbar: ['新增', '删除'],
        filters: [
          filter('effectType', '效果类型', 'select', ['常亮', '呼吸', '流水', '渐变', '追逐', '闪烁']),
          filter('kw', '节目名称', 'input', null, { placeholder: '请输入节目名称查询' })
        ],
        columns: [
          col('programName', '节目名称', { width: 140 }),
          col('effectType', '效果类型', { width: 96 }),
          col('duration', '时长(s)', { width: 86 }),
          col('frames', '帧数', { width: 80 }),
          col('brightness', '亮度(%)', { width: 88 }),
          col('speed', '速度', { width: 74 }),
          col('colors', '颜色方案', { minWidth: 150 }),
          col('status', '状态', { width: 84 })
        ],
        actions: ['下发', '修改', '详情', '删除'],
        policyOptions: ['展厅灯带-01', '展厅灯带-02', '大门洗墙灯-01', '大门洗墙灯-02', '河道轮廓灯-01', '广场地埋灯-01'],
        form: [
          field('programName', '节目名称', 'input', true),
          field('effectType', '效果类型', 'select', true, ['常亮', '呼吸', '流水', '渐变', '追逐', '闪烁']),
          field('duration', '时长(s)', 'number'),
          field('frames', '帧数', 'number'),
          field('brightness', '亮度(%)', 'number', false, null, { min: 0, max: 100 }),
          field('speed', '速度', 'number', false, null, { min: 1, max: 10 }),
          field('colors', '颜色方案', 'input'),
          field('status', '状态', 'select', false, ['启用', '停用'])
        ],
        rows: atmospherePrograms
      })
    ], 'MagicStick'),

    // ───────────────────────── 信息发布（参考系统 更多 / 信息发布 复刻） ─────────────────────────
    group('信息发布', [
      leaf('信息发布', '/control/publish/tasks', {
        title: '信息发布',
        desc: '信息发布屏内容素材、发布任务与发布记录管理（参考系统 更多 / 信息发布 复刻）',
        icon: 'Promotion',
        tabs: [
          {
            name: '发布任务',
            toolbar: ['新增', '删除'],
            filters: [
              filter('status', '发布状态', 'select', ['待发布', '发布中', '已完成', '已暂停']),
              filter('kw', '发布标题', 'input', null, { placeholder: '请输入发布标题查询' })
            ],
            columns: [
              col('taskNo', '任务编号', { width: 140 }),
              col('title', '发布标题', { minWidth: 160 }),
              col('screen', '发布屏幕', { width: 150 }),
              col('contentType', '内容类型', { width: 96 }),
              col('startTime', '开始时间', { width: 158 }),
              col('endTime', '结束时间', { width: 158 }),
              col('operator', '发布人', { width: 100 }),
              col('status', '状态', { width: 96 })
            ],
            actions: ['发布', '暂停', '详情', '删除'],
            form: [
              field('title', '发布标题', 'input', true),
              field('screen', '发布屏幕', 'select', true, ['力唯中天产业园东门信息屏', '力唯中天产业园1栋大堂屏', '力唯中天产业园园区道路屏01', '园区道路屏02', '智慧路灯项目示范屏']),
              field('contentType', '内容类型', 'select', true, ['文本', '图片', '视频', '字幕']),
              field('startTime', '开始时间', 'datetime', true),
              field('endTime', '结束时间', 'datetime', true),
              field('operator', '发布人', 'input', false, null, { placeholder: '默认当前登录人' }),
              field('content', '内容摘要', 'textarea')
            ],
            rows: [
              { taskNo: 'PUB-20260528-001', title: '园区安全宣传片轮播', screen: '力唯中天产业园东门信息屏', contentType: '视频', startTime: '2026-05-28 08:00:00', endTime: '2026-05-31 22:00:00', operator: '路灯项目', status: '发布中' },
              { taskNo: 'PUB-20260527-003', title: '端午节园区温馨提示', screen: '力唯中天产业园1栋大堂屏', contentType: '文本', startTime: '2026-05-27 09:00:00', endTime: '2026-06-02 20:00:00', operator: 'admin', status: '发布中' },
              { taskNo: 'PUB-20260526-002', title: '园区照明节能宣传海报', screen: '力唯中天产业园园区道路屏01', contentType: '图片', startTime: '2026-05-26 18:00:00', endTime: '2026-06-10 22:00:00', operator: '路灯项目', status: '已完成' },
              { taskNo: 'PUB-20260525-001', title: '暴雨天气出行提醒', screen: '智慧路灯项目示范屏', contentType: '字幕', startTime: '2026-05-25 14:00:00', endTime: '2026-05-25 22:00:00', operator: 'admin', status: '已暂停' },
              { taskNo: 'PUB-20260524-004', title: '园区招商信息发布', screen: '园区道路屏02', contentType: '图片', startTime: '2026-05-24 08:00:00', endTime: '2026-05-30 20:00:00', operator: '路灯项目', status: '待发布' }
            ]
          },
          {
            name: '发布记录',
            headerActions: ['导出记录'],
            filters: [
              filter('result', '发布结果', 'select', ['成功', '失败']),
              filter('kw', '发布标题', 'input', null, { placeholder: '请输入发布标题查询' })
            ],
            columns: [
              col('taskNo', '任务编号', { width: 140 }),
              col('title', '发布标题', { minWidth: 160 }),
              col('screen', '发布屏幕', { width: 160 }),
              col('sentAt', '发布时间', { width: 160 }),
              col('operator', '操作人', { width: 100 }),
              col('result', '发布结果', { width: 96 })
            ],
            actions: ['详情'],
            rows: [
              { taskNo: 'PUB-20260528-001', title: '园区安全宣传片轮播', screen: '力唯中天产业园东门信息屏', sentAt: '2026-05-28 08:00:02', operator: '路灯项目', result: '成功' },
              { taskNo: 'PUB-20260527-003', title: '端午节园区温馨提示', screen: '力唯中天产业园1栋大堂屏', sentAt: '2026-05-27 09:00:01', operator: 'admin', result: '成功' },
              { taskNo: 'PUB-20260526-002', title: '园区照明节能宣传海报', screen: '力唯中天产业园园区道路屏01', sentAt: '2026-05-26 18:00:03', operator: '路灯项目', result: '成功' },
              { taskNo: 'PUB-20260525-001', title: '暴雨天气出行提醒', screen: '智慧路灯项目示范屏', sentAt: '2026-05-25 14:00:05', operator: 'admin', result: '失败' }
            ]
          },
          {
            name: '素材内容',
            toolbar: ['新增', '删除'],
            filters: [
              filter('contentType', '内容类型', 'select', ['文本', '图片', '视频', '字幕']),
              filter('kw', '素材名称', 'input', null, { placeholder: '请输入素材名称查询' })
            ],
            columns: [
              col('materialName', '素材名称', { minWidth: 170 }),
              col('contentType', '内容类型', { width: 96 }),
              col('duration', '时长(s)', { width: 88 }),
              col('size', '大小', { width: 100 }),
              col('uploadAt', '上传时间', { width: 160 }),
              col('status', '状态', { width: 90 })
            ],
            actions: ['预览', '详情', '删除'],
            form: [
              field('materialName', '素材名称', 'input', true),
              field('contentType', '内容类型', 'select', true, ['文本', '图片', '视频', '字幕']),
              field('duration', '时长(s)', 'number'),
              field('size', '大小', 'input', false, null, { placeholder: '如 2.4MB' }),
              field('status', '状态', 'select', false, ['启用', '停用'])
            ],
            rows: [
              { materialName: '园区安全宣传片', contentType: '视频', duration: 120, size: '18.6MB', uploadAt: '2026-05-27 16:20:00', status: '启用' },
              { materialName: '端午节温馨提示', contentType: '文本', duration: 15, size: '2KB', uploadAt: '2026-05-27 08:30:00', status: '启用' },
              { materialName: '照明节能宣传海报', contentType: '图片', duration: 20, size: '1.8MB', uploadAt: '2026-05-26 10:12:00', status: '启用' },
              { materialName: '暴雨天气出行提醒', contentType: '字幕', duration: 30, size: '4KB', uploadAt: '2026-05-25 13:40:00', status: '启用' },
              { materialName: '园区招商信息海报', contentType: '图片', duration: 20, size: '2.2MB', uploadAt: '2026-05-24 09:05:00', status: '停用' }
            ]
          }
        ]
      }),
      leaf('发布屏管理', '/control/publish/screens', {
        assetInfo: true,
        title: '发布屏管理',
        desc: '信息发布屏设备台账、网络状态与远程控制（参考系统 更多 / 信息发布 发布屏管理 复刻）',
        icon: 'Monitor',
        headerActions: ['批量重启'],
        toolbar: ['新增', '删除'],
        filters: [
          filter('net', '网络状态', 'select', ['在线', '离线']),
          filter('kw', '屏幕名称', 'input', null, { placeholder: '请输入屏幕名称或位置查询' })
        ],
        columns: [
          col('screenName', '屏幕名称', { width: 170 }),
          col('location', '安装位置', { minWidth: 180 }),
          col('resolution', '分辨率', { width: 110 }),
          col('brightness', '亮度(%)', { width: 86 }),
          col('net', '网络状态', { width: 90 }),
          col('runStatus', '开关状态', { width: 90 }),
          col('lastOnline', '最后在线时间', { width: 164 })
        ],
        actions: ['下发内容', '开关屏', '详情', '修改', '删除'],
        form: [
          field('screenName', '屏幕名称', 'input', true),
          field('location', '安装位置', 'input', true),
          field('resolution', '分辨率', 'select', true, ['1920x1080', '1280x720', '3840x2160', '1024x256']),
          field('brightness', '亮度(%)', 'number', false, null, { min: 0, max: 100 })
        ],
        rows: [
          { screenName: '力唯中天产业园东门信息屏', location: '力唯中天产业园东门入口', resolution: '1920x1080', brightness: 80, net: '在线', runStatus: '开', lastOnline: '2026-05-28 19:15:00' },
          { screenName: '力唯中天产业园1栋大堂屏', location: '力唯中天产业园1栋大堂', resolution: '1280x720', brightness: 70, net: '在线', runStatus: '开', lastOnline: '2026-05-28 19:15:02' },
          { screenName: '力唯中天产业园园区道路屏01', location: '园区道路主入口', resolution: '1920x1080', brightness: 85, net: '在线', runStatus: '开', lastOnline: '2026-05-28 19:14:58' },
          { screenName: '园区道路屏02', location: '园区道路次入口', resolution: '1280x720', brightness: 75, net: '离线', runStatus: '关', lastOnline: '2026-05-27 21:40:11' },
          { screenName: '智慧路灯项目示范屏', location: '智慧路灯项目示范路段', resolution: '1024x256', brightness: 90, net: '在线', runStatus: '开', lastOnline: '2026-05-28 19:15:05' }
        ]
      })
    ], 'Promotion'),

    // ───────────────────────── 统计报表（参考系统复刻 8 页） ─────────────────────────
    group('统计报表', [
      leaf('集控能耗', '/control/report/controller-energy', reportSpec('集控能耗', '集控设备能耗统计与同比环比分析（参考系统 统计报表 / 集控能耗 复刻）', [
        col('statDate', '统计日期', { width: 110 }), col('devName', '集控名称', { pool: 'controllers' }), col('energy', '能耗(kwh)'), col('standard', '标准能耗(kwh)'), col('diff', '较标准能耗相比')
      ])),
      leaf('灯控能耗', '/control/report/lamp-energy', reportSpec('灯控能耗', '单灯控制器能耗明细统计（参考系统 统计报表 / 灯控能耗 复刻）', [
        col('statDate', '统计日期', { width: 110 }), col('imei', 'IMEI号', { width: 140 }), col('lampName', '灯具名称', { pool: 'lamps' }), col('energy', '能耗(kwh)'), col('runHours', '亮灯时长(h)')
      ])),
      leaf('亮灯率', '/control/report/lighting-rate', reportSpec('亮灯率', '按区域/路段统计亮灯率（参考系统 统计报表 / 亮灯率 复刻）', [
        col('statDate', '统计日期', { width: 110 }), col('region', '区域', { pool: 'regions' }), col('road', '路段', { pool: 'roads' }), col('total', '灯具总数'), col('lit', '亮灯数'), col('rate', '亮灯率(%)')
      ])),
      leaf('亮灯时长', '/control/report/lighting-duration', reportSpec('亮灯时长', '亮灯时长统计与计划偏差分析（参考系统 统计报表 / 亮灯时长 复刻）', [
        col('statDate', '统计日期', { width: 110 }), col('road', '路段', { pool: 'roads' }), col('planHours', '计划时长(h)'), col('actualHours', '实际时长(h)'), col('deviation', '偏差(h)')
      ])),
      leaf('能耗分析', '/control/report/energy-analysis', reportSpec('能耗分析', '能耗构成、环比同比与节能空间分析（参考系统 统计报表 / 能耗分析 复刻）', [
        col('statDate', '统计日期', { width: 110 }), col('region', '区域', { pool: 'regions' }), col('lighting', '照明能耗(kwh)'), col('nonLighting', '非照明能耗(kwh)'), col('lineLoss', '线损(kwh)'), col('mom', '环比(%)')
      ])),
      leaf('上电时长', '/control/report/power-duration', reportSpec('上电时长', '设备上电与通电时长统计（参考系统 统计报表 / 上电时长 复刻）', [
        col('statDate', '统计日期', { width: 110 }), col('devName', '集控名称', { pool: 'controllers' }), col('powerHours', '上电时长(h)'), col('offHours', '断电时长(h)'), col('powerOnRate', '通电率(%)')
      ])),
      leaf('电表能耗', '/control/report/meter-energy', reportSpec('电表能耗', '电表抄表读数与能耗核算（参考系统 统计报表 / 电表能耗 复刻）', [
        col('statDate', '统计日期', { width: 110 }), col('cabinet', '配电柜', { pool: 'cabinets' }), col('meterNo', '电表编号'), col('reading', '电表读数(kwh)'), col('energy', '能耗(kwh)'), col('amount', '电费金额(元)', { money: true })
      ], { headerActions: ['批量导出'] })),
      leaf('异常能耗', '/control/report/abnormal-energy', reportSpec('异常能耗', '异常能耗识别与标准能耗对比（参考系统 统计报表 / 异常能耗 复刻）', [
        col('statDate', '统计日期', { width: 110 }), col('devName', '集控名称', { pool: 'controllers' }), col('energy', '能耗(kwh)'), col('standard', '标准能耗(kwh)'), col('diff', '较标准能耗相比')
      ], { filters: [filter('statDate', '统计日期', 'date'), filter('devName', '集控名称', 'input', null, { placeholder: '请输入集控名称' })], actions: ['详情'] }))
    ], 'TrendCharts'),

    // ───────────────────────── 能耗监测和统计（能耗专项 13 页 + 4 页新增） ─────────────────────────
    group('能耗监测和统计', [
      legacyLeaf('能耗总览', '/control/energy/overview', 'energyCore/Overview.vue'),
      legacyLeaf('电量平衡与线损', '/control/energy/balance', 'energyCore/Balance.vue'),
      legacyLeaf('异常用电AI识别', '/control/energy/abnormal-monitor', 'energyCore/AbnormalMonitor.vue'),
      legacyLeaf('非照明用电监测', '/control/energy/non-lighting', 'energyCore/NonLighting.vue'),
      legacyLeaf('供电局计量与账单', '/control/energy/bill-ledger', 'energyCore/BillLedger.vue'),
      legacyLeaf('电费台账与结算', '/control/energy/settlement', 'energyCore/Settlement.vue'),
      legacyLeaf('能耗报表中心', '/control/energy/report-center', 'energyCore/ReportCenter.vue'),
      legacyLeaf('峰谷用电分析', '/control/energy/peak-valley', 'energyCore/PeakValley.vue'),
      legacyLeaf('车载光衰巡检', '/control/energy/vehicle-patrol', 'energyCore/VehiclePatrol.vue'),
      legacyLeaf('节能绩效看板', '/control/energy/savings-overview', 'energyCore/SavingsOverview.vue'),
      legacyLeaf('节能收益计算器', '/control/energy/emc-calc', 'energyCore/EMCCalc.vue'),
      legacyLeaf('碳减排核算', '/control/energy/carbon', 'energyCore/Carbon.vue'),
      legacyLeaf('政府报送模板', '/control/energy/gov-report', 'energyCore/GovReport.vue'),
      leaf('基准能耗', '/control/energy/baseline', {
        title: '基准能耗',
        desc: '按线路、灯具类型、季节维护能耗基准线，支撑节能量核算与对标',
        icon: 'Odometer',
        toolbar: ['新增基准', '批量导出', '删除'],
        filters: [filter('region', '区域', 'select', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区']), filter('kw', '基准名称', 'input', null, { placeholder: '请输入基准名称' })],
        columns: [
          col('baselineName', '基准名称'), col('target', '对标对象'), col('region', '区域', { pool: 'regions' }),
          col('baselineEnergy', '基准能耗(kwh)'), col('actualEnergy', '实际能耗(kwh)'), col('saveRate', '节能率(%)'), col('status', '状态')
        ],
        actions: ['详情', '修改', '删除'],
        form: [field('baselineName', '基准名称', 'input', true), field('target', '对标对象', 'input', true), field('region', '区域', 'select', true, ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区']), field('baselineEnergy', '基准能耗(kwh)', 'number', true), field('remark', '测算说明', 'textarea')],
        charts: [chart('bar', '基准能耗 vs 实际能耗', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区'], [{ name: '基准能耗', data: [12800, 11600, 9800, 8900, 10200] }, { name: '实际能耗', data: [10200, 9100, 8200, 7400, 8600] }], { unit: 'kwh' })]
      }),
      leaf('原始数据清洗聚合', '/control/energy/cleansing', {
        title: '原始数据清洗聚合',
        desc: '对控制底座入库的原始电能、功率测点做去重、补点、异常值过滤，并按日/周/月聚合',
        icon: 'DataAnalysis',
        headerActions: ['执行清洗', '导出清洗日志'],
        filters: [filter('rule', '清洗规则', 'select', ['去重', '缺失补点', '异常值过滤', '单位归一', '日聚合']), filter('result', '执行结果', 'select', ['成功', '失败'])],
        columns: [
          col('batch', '批次号'), col('rule', '清洗规则'), col('source', '数据来源'), col('rawCount', '原始条数'),
          col('cleanCount', '清洗后条数'), col('filtered', '过滤异常条数'), col('executeAt', '执行时间', { width: 160, time: true }), col('result', '执行结果')
        ],
        actions: ['详情', '重跑'],
        stats: [stat('今日入库测点', '1,284,560', '条', 'primary', '去重率 0.32%'), stat('异常值过滤', '1,206', '条', 'warning', '已隔离存放'), stat('补点成功率', '99.87', '%', 'success', '按 15 分钟粒度补点'), stat('聚合任务', '24 / 24', '', 'info', '日聚合全部完成')]
      }),
      leaf('电费支出测算与对账', '/control/energy/bill-check', {
        title: '电费支出测算与对账',
        desc: '按电量电价测算电费支出，与供电局计量账单逐项对账并输出差异说明',
        icon: 'Wallet',
        headerActions: ['发起对账', '导出对账单'],
        filters: [filter('month', '账期', 'select', ['2026-12', '2026-11', '2026-10', '2026-09']), filter('result', '对账结果', 'select', ['一致', '有差异', '待对账'])],
        columns: [
          col('billNo', '账单编号'), col('cabinet', '配电柜', { pool: 'cabinets' }), col('month', '账期'),
          col('calcEnergy', '测算电量(kwh)'), col('meterEnergy', '计量电量(kwh)'), col('calcAmount', '测算电费(元)', { money: true }), col('billAmount', '账单电费(元)', { money: true }), col('result', '对账结果')
        ],
        actions: ['详情', '确认对账', '标记差异'],
        stats: [stat('本月测算电费', '¥286,420.50', '', 'primary', '含峰谷分时测算'), stat('供电局账单电费', '¥284,980.20', '', 'info', '已取回 26 张账单'), stat('对账差异', '¥1,440.30', '', 'warning', '差异率 0.51%'), stat('已对账完成', '22 / 26', '', 'success', '完成率 84.6%')]
      }),
      leaf('台账归档', '/control/energy/archive', {
        title: '台账归档',
        desc: '能耗台账、账单、报表按年度归档，保留期限与调阅记录管理',
        icon: 'Folder',
        toolbar: ['新增归档', '批量导出', '删除'],
        filters: [filter('year', '年度', 'select', ['2026', '2025', '2024']), filter('type', '台账类型', 'select', ['能耗台账', '电费账单', '结算凭证', '政府报送'])],
        columns: [
          col('archiveNo', '归档编号'), col('archiveName', '归档名称'), col('type', '台账类型'), col('year', '年度'),
          col('count', '文件数量'), col('keeper', '归档人'), col('archiveAt', '归档时间', { width: 160, time: true }), col('retention', '保存期限')
        ],
        actions: ['调阅', '下载', '删除'],
        form: [field('archiveName', '归档名称', 'input', true), field('type', '台账类型', 'select', true, ['能耗台账', '电费账单', '结算凭证', '政府报送']), field('year', '年度', 'select', true, ['2026', '2025', '2024']), field('remark', '归档说明', 'textarea')]
      })
    ], 'Coin'),

    // ───────────────────────── 隧道照明 ─────────────────────────
    group('隧道照明', [
      leaf('隧道管理', '/control/tunnel/list', {
        title: '隧道管理',
        desc: '隧道档案、隧道洞信息与分段信息管理（参考系统 隧道管理 / 隧道管理 复刻）',
        icon: 'Guide',
        toolbar: ['新增', '删除'],
        filters: [filter('level', '所属层级', 'select', LEVEL_OPTIONS, { placeholder: '请选择' }), filter('kw', '隧道名称', 'input', null, { placeholder: '请输入隧道名称' })],
        columns: [col('level', '所属层级'), col('tunnelName', '隧道名称', { pool: 'tunnels' }), col('length', '隧道长度(米)')],
        actions: ['修改', '删除'],
        form: [
          field('level', '所属层级', 'select', true, LEVEL_OPTIONS),
          field('tunnelName', '隧道名称', 'input', true),
          field('length', '隧道长度(米)', 'number', true),
          field('completeDate', '竣工日期', 'date'),
          field('lng', '中心点经度', 'input'),
          field('lat', '中心点纬度', 'input'),
          field('unit', '负责单位', 'input'),
          field('owner', '负责人员', 'input'),
          field('phone', '联系方式', 'input'),
          field('address', '隧道地址', 'textarea'),
          field('intro', '简介', 'textarea')
        ],
        rows: [
          { level: '力唯中天股份产业园/1栋/路灯展厅', tunnelName: '展厅隧道', length: 100 },
          { level: '长沙市天心区', tunnelName: '湘府路隧道', length: 860 },
          { level: '长沙市开福区', tunnelName: '营盘路隧道', length: 1420 },
          { level: '长沙市雨花区', tunnelName: '浏阳河隧道', length: 1280 }
        ]
      }),
      legacyLeaf('隧道照明', '/control/tunnel/lighting', 'tubeLumen/LumenControl.vue'),
      legacyLeaf('分段管理', '/control/tunnel/sections', 'tubeLumen/SectionManager.vue'),
      legacyLeaf('时序设置', '/control/tunnel/timing', 'tubeLumen/CronScheduler.vue'),
      legacyLeaf('回路分组', '/control/tunnel/loop-groups', 'tubeLumen/TubeLoopCluster.vue'),
      legacyLeaf('隧道灯管理', '/control/tunnel/lamps', 'tubeLumen/FixtureLedger.vue'),
      leaf('灯具管理', '/control/tunnel/fixture-list', {
        title: '隧道照明 · 灯具管理',
        desc: '隧道灯具台账与运行状态（参考系统 隧道管理 / 灯具管理 复刻）',
        icon: 'ReadingLamp',
        toolbar: ['新增', '批量导入', '删除'],
        filters: [filter('tunnel', '所属隧道', 'select', ['展厅隧道', '湘府路隧道', '营盘路隧道', '浏阳河隧道']), NET_FILTER, filter('kw', 'IMEI号或名称', 'input', null, { placeholder: '请输入IMEI号或名称' })],
        columns: [col('tunnel', '所属隧道', { pool: 'tunnels' }), col('imei', 'IMEI号', { width: 140 }), col('lampName', '灯具名称'), col('segment', '所属分段', { pool: 'segments' }), col('power', '功率(W)'), col('brightness', '亮度(%)'), col('net', '网络状态'), col('lastOnline', '最后在线时间', { width: 160, time: true })],
        actions: ['修改', '详情', '删除'],
        form: [field('tunnel', '所属隧道', 'select', true, ['展厅隧道', '湘府路隧道', '营盘路隧道', '浏阳河隧道']), field('imei', 'IMEI号', 'input', true), field('lampName', '灯具名称', 'input', true), field('segment', '所属分段', 'select', true, ['入口段', '基本段', '出口段', '过渡段1', '过渡段2'])]
      }),
      leaf('调光策略', '/control/tunnel/dimming-policy', {
        title: '隧道调光策略',
        desc: '按分段与照明级别配置凌晨、白天、傍晚、夜间调光值及光感执行规则（参考系统 隧道照明 / 调光控制 复刻）',
        icon: 'SetUp',
        toolbar: ['创建', '批量删除'],
        filters: [filter('tunnel', '隧道', 'select', ['展厅隧道', '湘府路隧道', '营盘路隧道', '浏阳河隧道'], { placeholder: '请选择隧道' }), filter('level', '照明级别', 'select', ['基本照明', '加强照明', '应急照明'], { placeholder: '请选择照明级别' })],
        columns: [col('segmentType', '分段-照明类型'), col('dawn', '凌晨', { width: 80 }), col('day', '白天', { width: 80 }), col('dusk', '傍晚', { width: 80 }), col('night', '夜间', { width: 80 }), col('mode', '执行模式'), col('enabled', '是否启用')],
        actions: ['修改', '详情', '删除'],
        form: [
          field('segmentType', '分段-照明类型', 'select', true, ['入口段-基本照明', '入口段-全部', '基本段-基本照明', '基本段-加强照明', '出口段-基本照明']),
          field('level', '照明级别', 'select', true, ['基本照明', '加强照明', '应急照明']),
          field('mode', '执行模式', 'select', true, ['光感', '时序', '手动']),
          field('sensorType', '传感器类型', 'select', false, ['光照度传感器', '亮度传感器']),
          field('dawn', '凌晨调光值(%)', 'number'), field('day', '白天调光值(%)', 'number'), field('dusk', '傍晚调光值(%)', 'number'), field('night', '夜间调光值(%)', 'number')
        ],
        rows: [
          { segmentType: '入口段-基本照明', dawn: '-', day: '-', dusk: '-', night: '-', mode: '光感', enabled: '是' },
          { segmentType: '入口段-全部', dawn: '-', day: '-', dusk: '-', night: '-', mode: '光感', enabled: '是' },
          { segmentType: '基本段-基本照明', dawn: '10%', day: '30%', dusk: '20%', night: '15%', mode: '时序', enabled: '是' },
          { segmentType: '出口段-基本照明', dawn: '15%', day: '35%', dusk: '25%', night: '20%', mode: '时序', enabled: '是' }
        ]
      }),
      leaf('亮度监测', '/control/tunnel/brightness', {
        title: '隧道亮度监测',
        desc: '隧道洞内外亮度、光照度实时监测与调光联动（设计文档 隧道照明 新增）',
        icon: 'Sunny',
        charts: [chart('line', '隧道亮度趋势（cd/m²）', ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'], [{ name: '入口段', data: [2.1, 1.8, 6.2, 8.5, 7.1, 3.2] }, { name: '基本段', data: [1.5, 1.2, 3.2, 4.1, 3.6, 2.0] }], { unit: 'cd/m²' }), chart('bar', '分段照度达标率', ['入口段', '过渡段1', '过渡段2', '基本段', '出口段'], [{ name: '达标率', data: [98, 97, 99, 100, 98] }], { unit: '%' })],
        filters: [filter('tunnel', '隧道', 'select', ['展厅隧道', '湘府路隧道', '营盘路隧道', '浏阳河隧道']), filter('segment', '分段', 'select', ['入口段', '基本段', '出口段', '过渡段1'])],
        columns: [col('tunnel', '所属隧道', { pool: 'tunnels' }), col('segment', '分段', { pool: 'segments' }), col('luminance', '亮度(cd/m²)'), col('illuminance', '照度(lx)'), col('standard', '标准值'), col('status', '状态'), col('reportAt', '采集时间', { width: 160, time: true })],
        actions: ['详情', '联动调光']
      }),
      leaf('告警', '/control/tunnel/alarm', {
        title: '隧道照明告警',
        desc: '隧道照明设备告警分级、确认与处置（设计文档 隧道照明 新增）',
        icon: 'Warning',
        filters: [filter('tunnel', '隧道', 'select', ['展厅隧道', '湘府路隧道', '营盘路隧道']), filter('alarmLevel', '告警级别', 'select', ['一级告警', '二级告警', '三级告警']), filter('status', '告警状态', 'select', ['持续中', '已确认', '已恢复', '已归档'])],
        columns: [col('alarmLevel', '告警级别'), col('tunnel', '所属隧道', { pool: 'tunnels' }), col('segment', '分段', { pool: 'segments' }), col('alarmType', '告警类型', { pool: 'reasons' }), col('alarmAt', '告警发生时间', { width: 160, time: true }), col('status', '告警状态'), col('desc', '告警描述')],
        actions: ['确认告警', '处置', '归档', '详情']
      }),
      legacyLeaf('灯随车亮', '/control/tunnel/follow-light', 'tunnelPlus/FollowLight.vue')
    ], 'ReadingLamp'),

    // ───────────────────────── 运行监控 ─────────────────────────
    group('运行监控', [
      leaf('实时状态监控', '/control/monitor/realtime', {
        title: '实时状态监控',
        desc: '单灯、箱变与配电柜、接地与漏电、环境与附属传感四类对象实时状态，三色标示正常/告警/离线',
        icon: 'Monitor',
        layout: 'overview',
        headerActions: ['刷新'],
        stats: [
          stat('接入设备总数', '251,860', '台', 'primary', '单灯控制器 / 集控 / 传感器'),
          stat('在线设备', '248,420', '台', 'success', '在线率 98.63%'),
          stat('当前告警', '36', '条', 'warning', '一级 2 · 二级 11 · 三级 23'),
          stat('今日亮灯率', '99.12', '%', 'info', '计划亮灯 250,140 · 实际 248,420')
        ],
        charts: [
          chart('pie', '设备状态分布', ['正常', '告警', '离线'], [{ data: [248420, 36, 3404] }]),
          chart('line', '24小时在线率趋势(%)', ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'], [{ name: '在线率', data: [99.1, 99.0, 98.6, 98.8, 98.9, 99.0] }], { unit: '%' })
        ],
        filters: [filter('region', '区域', 'select', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区']), filter('type', '设备类型', 'select', ['单灯控制器', '集中控制器', '配电柜', '传感器']), filter('status', '状态', 'select', ['正常', '告警', '离线'])],
        columns: [col('devName', '设备名称'), col('type', '设备类型'), col('region', '区域', { pool: 'regions' }), col('road', '所在路段', { pool: 'roads' }), col('status', '状态'), col('voltage', '电压(V)'), col('current', '电流(A)'), col('brightness', '亮度(%)'), col('updatedAt', '更新时间', { width: 160, time: true })],
        actions: ['详情', '远程控制', '定位']
      }),
      leaf('告警分级与处置', '/control/monitor/alarm', {
        title: '告警分级与处置',
        desc: '告警一至三级分级、初判标签、过滤无效告警、确认与闭环归档',
        icon: 'Bell',
        toolbar: ['批量确认', '批量归档', '导出'],
        filters: [filter('alarmLevel', '告警级别', 'select', ['一级告警', '二级告警', '三级告警']), filter('alarmType', '告警类型', 'select', ['设备掉电告警', '设备离线告警', '灯具调光异常', '负载空载', '漏电电流超限', '信号强度', '欠压告警']), filter('status', '告警状态', 'select', ['持续中', '已确认', '已恢复', '已归档'])],
        columns: [col('alarmLevel', '告警级别'), col('alarmType', '告警类型', { pool: 'reasons' }), col('devName', '告警设备'), col('region', '区域', { pool: 'regions' }), col('initialTag', '初判标签'), col('alarmAt', '告警发生时间', { width: 160, time: true }), col('status', '告警状态'), col('desc', '告警描述')],
        actions: ['确认', '处置', '归档', '详情'],
        stats: [stat('一级告警', '2', '条', 'danger', '弹窗加强提醒'), stat('二级告警', '11', '条', 'warning', '滚动展示 + 消息通知'), stat('三级告警', '23', '条', 'info', '滚动展示'), stat('今日已恢复', '18', '条', 'success', '平均恢复时长 42 分钟')]
      }),
      legacyLeaf('电气安全监测与联动断电', '/control/monitor/electrical-safety', 'safety/LeakMonitor.vue'),
      legacyLeaf('漏电历史查询', '/control/monitor/leak-history', 'safety/LeakHistory.vue'),
      legacyLeaf('浸水关键点位', '/control/monitor/water-points', 'safety/WaterKeyPoints.vue'),
      legacyLeaf('开门抓拍日志', '/control/monitor/cabinet-access', 'safety/CabinetAccess.vue'),
      legacyLeaf('分级告警配置', '/control/monitor/alarm-config', 'safety/AlarmConfig.vue'),
      leaf('电缆防盗', '/control/monitor/cable-theft', {
        title: '电缆防盗',
        desc: '电缆断电、断线、震动与开盖监测，异常事件派单处置',
        icon: 'Lock',
        toolbar: ['新增监测点', '导出', '删除'],
        filters: [filter('region', '区域', 'select', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区']), filter('status', '状态', 'select', ['正常', '告警', '离线'])],
        columns: [col('pointName', '监测点名称'), col('cabinet', '所属配电柜', { pool: 'cabinets' }), col('region', '区域', { pool: 'regions' }), col('cableLen', '防护长度(米)'), col('status', '状态'), col('lastCheck', '最后自检时间', { width: 160, time: true })],
        actions: ['布防', '撤防', '详情', '派单'],
        stats: [stat('监测点位', '86', '个', 'primary', '覆盖 412 公里电缆'), stat('布防中', '84', '个', 'success', '布防率 97.7%'), stat('今日告警', '1', '条', 'warning', '岳麓区先导路'), stat('已派单处置', '1', '条', 'info', '工单 WO202612001')]
      }),
      leaf('亮灯率事实', '/control/monitor/lighting-fact', {
        title: '亮灯率事实',
        desc: '基于控制回执与运行档案核算亮灯率事实，作为考核与数据中台统一口径来源',
        icon: 'Finished',
        headerActions: ['导出报表'],
        filters: [filter('region', '区域', 'select', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区']), filter('statDate', '统计日期', 'date')],
        columns: [col('statDate', '统计日期'), col('region', '区域', { pool: 'regions' }), col('road', '路段', { pool: 'roads' }), col('planCount', '计划亮灯数'), col('actualCount', '实际亮灯数'), col('rate', '亮灯率(%)'), col('onlineRate', '在线率(%)'), col('confirm', '数据确认状态')],
        actions: ['详情', '确认数据'],
        stats: [stat('今日全市亮灯率', '99.12', '%', 'success', '计划 250,140 · 实际 248,420'), stat('在线率', '98.63', '%', 'primary', '248,420 / 251,860'), stat('控制执行成功率', '99.47', '%', 'info', '指令回执统计'), stat('数据确认', '6 / 8', '个区', 'warning', '岳麓区、望城区待确认')],
        charts: [chart('bar', '各区亮灯率(%)', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区'], [{ name: '亮灯率', data: [99.3, 99.5, 98.9, 99.1, 99.4, 98.7] }], { unit: '%' })]
      }),
      leaf('本地保底与断链', '/control/monitor/local-fallback', {
        title: '本地保底与断链',
        desc: '断网断链时本地边缘设备保底策略、离线补传与恢复对账',
        icon: 'Refresh',
        toolbar: ['刷新', '导出'],
        filters: [filter('devName', '集控名称', 'input', null, { placeholder: '请输入集控名称' }), filter('status', '状态', 'select', ['正常', '断链', '已恢复'])],
        columns: [col('devName', '集控名称', { pool: 'controllers' }), col('linkStatus', '链路状态'), col('fallbackMode', '保底模式'), col('offlineAt', '断链时间', { width: 160, time: true }), col('restoreAt', '恢复时间', { width: 160, time: true }), col('backfillCount', '补传条数'), col('status', '状态')],
        actions: ['详情', '下发保底策略', '恢复对账']
      })
    ], 'Monitor'),

    // ───────────────────────── 终端接入与设备兼容 ─────────────────────────
    group('终端接入与设备兼容', [
      leaf('终端接入管理', '/control/access/terminals', {
        title: '终端接入管理',
        desc: '单灯控制器、集中控制器、智能配电柜、传感器等终端注册、鉴权与连接管理',
        icon: 'Connection',
        toolbar: ['新增接入', '批量导入', '批量导出'],
        filters: [filter('protocol', '接入协议', 'select', ['MQTT', 'CoAP', 'NB-IoT', 'PLC', 'Modbus-TCP']), filter('net', '连接状态', 'select', ['在线', '离线', '已鉴权']), filter('kw', '终端编号或名称', 'input', null, { placeholder: '请输入终端编号或名称' })],
        columns: [col('terminalNo', '终端编号', { width: 140 }), col('terminalName', '终端名称'), col('type', '终端类型'), col('protocol', '接入协议'), col('vendor', '厂商', { pool: 'vendors' }), col('net', '连接状态'), col('connectedAt', '接入时间', { width: 160, time: true }), col('lastHeartbeat', '最后心跳', { width: 160, time: true })],
        actions: ['详情', '鉴权', '断开', '删除'],
        form: [field('terminalNo', '终端编号', 'input', true), field('terminalName', '终端名称', 'input', true), field('type', '终端类型', 'select', true, ['单灯控制器', '集中控制器', '智能配电柜', '环境传感器', '摄像设备']), field('protocol', '接入协议', 'select', true, ['MQTT', 'CoAP', 'NB-IoT', 'PLC', 'Modbus-TCP']), field('vendor', '所属厂商', 'select', false, ['力唯中天股份', '湖南华灯电气', '长沙智光科技', '华为数字能源']), field('imei', 'IMEI/序列号', 'input'), field('remark', '备注', 'textarea')],
        stats: [stat('已接入终端', '251,860', '台', 'primary', '覆盖 5 类终端'), stat('在线连接数', '248,420', '', 'success', '在线率 98.63%'), stat('待鉴权', '12', '台', 'warning', '需管理员审核'), stat('异常离线', '86', '台', 'danger', '超过 30 分钟未心跳')]
      }),
      leaf('协议适配与统一设备模型', '/control/access/protocols', {
        title: '协议适配与统一设备模型',
        desc: '物模型定义、协议适配器、报文解析与字段映射管理',
        icon: 'Set2',
        tabs: [
          {
            name: '协议适配器',
            toolbar: ['新增适配器', '批量导出'],
            filters: [filter('protocol', '协议类型', 'select', ['MQTT', 'CoAP', 'NB-IoT', 'PLC', 'Modbus-TCP', 'DL/T645']), filter('status', '状态', 'select', ['启用', '停用'])],
            columns: [col('adapterName', '适配器名称'), col('protocol', '协议类型'), col('version', '适配版本'), col('deviceTypes', '支持设备类型'), col('status', '状态'), col('updatedAt', '更新时间', { width: 160, time: true })],
            actions: ['修改', '详情', '测试', '停用', '删除'],
            form: [field('adapterName', '适配器名称', 'input', true), field('protocol', '协议类型', 'select', true, ['MQTT', 'CoAP', 'NB-IoT', 'PLC', 'Modbus-TCP', 'DL/T645']), field('version', '适配版本', 'input', true), field('deviceTypes', '支持设备类型', 'input'), field('remark', '说明', 'textarea')]
          },
          {
            name: '统一设备模型',
            toolbar: ['新增物模型', '批量导入'],
            filters: [filter('deviceType', '设备类型', 'select', ['单灯控制器', '集中控制器', '智能配电柜', '环境传感器']), filter('kw', '模型名称', 'input', null, { placeholder: '请输入模型名称' })],
            columns: [col('modelName', '模型名称'), col('deviceType', '设备类型'), col('pointCount', '测点数量'), col('commandCount', '指令数量'), col('version', '模型版本'), col('status', '状态')],
            actions: ['详情', '修改', '导出模型', '停用'],
            form: [field('modelName', '模型名称', 'input', true), field('deviceType', '设备类型', 'select', true, ['单灯控制器', '集中控制器', '智能配电柜', '环境传感器']), field('version', '模型版本', 'input', true), field('desc', '模型说明', 'textarea')]
          },
          {
            name: '字段映射',
            toolbar: ['新增映射', '导入映射', '导出映射'],
            filters: [filter('protocol', '协议类型', 'select', ['MQTT', 'CoAP', 'Modbus-TCP', 'DL/T645'])],
            columns: [col('modelName', '物模型'), col('sourceField', '协议原始字段'), col('targetField', '统一字段'), col('dataType', '数据类型'), col('unit', '单位'), col('status', '状态')],
            actions: ['修改', '详情', '测试解析', '删除']
          }
        ]
      }),
      leaf('入网检测与参数配置', '/control/access/commissioning', {
        title: '入网检测与参数配置',
        desc: '终端入网前的通信检测、功能检测与运行参数远程配置、回读',
        icon: 'Odometer',
        tabs: [
          {
            name: '入网检测',
            toolbar: ['发起检测', '批量导出'],
            filters: [filter('terminalNo', '终端编号', 'input', null, { placeholder: '请输入终端编号' }), filter('result', '检测结果', 'select', ['待检测', '通过', '不通过'])],
            columns: [col('terminalNo', '终端编号'), col('terminalName', '终端名称'), col('type', '终端类型'), col('checkItems', '检测项'), col('signal', '信号强度'), col('result', '检测结果'), col('checkAt', '检测时间', { width: 160, time: true })],
            actions: ['详情', '重新检测', '出具报告']
          },
          {
            name: '参数配置',
            toolbar: ['批量下发参数', '批量回读', '导出参数'],
            filters: [filter('terminalNo', '终端编号', 'input', null, { placeholder: '请输入终端编号或名称' }), filter('status', '同步状态', 'select', ['已同步', '待下发', '下发失败'])],
            columns: [col('terminalNo', '终端编号'), col('terminalName', '终端名称'), col('heartbeat', '心跳周期(秒)'), col('reportCycle', '上报周期(秒)'), col('maxPower', '额定功率(W)'), col('threshold', '告警阈值'), col('status', '同步状态'), col('updatedAt', '更新时间', { width: 160, time: true })],
            actions: ['修改', '下发', '回读', '详情']
          }
        ]
      }),
      leaf('设备兼容性测试', '/control/access/compatibility', {
        title: '设备兼容性测试',
        desc: '不同厂商、型号终端与平台协议/物模型的兼容性测试用例与结果管理',
        icon: 'Finished',
        toolbar: ['新增测试', '批量导出'],
        filters: [filter('vendor', '厂商', 'select', ['力唯中天股份', '湖南华灯电气', '长沙智光科技', '华为数字能源']), filter('result', '测试结果', 'select', ['通过', '不通过', '待测试'])],
        columns: [col('caseNo', '用例编号'), col('vendor', '厂商', { pool: 'vendors' }), col('model', '设备型号'), col('protocol', '协议类型'), col('testItem', '测试项'), col('result', '测试结果'), col('tester', '测试人'), col('testAt', '测试时间', { width: 160, time: true })],
        actions: ['详情', '执行测试', '导出报告'],
        stats: [stat('兼容性用例', '128', '条', 'primary', '覆盖 8 家厂商 32 个型号'), stat('通过', '121', '条', 'success', '通过率 94.5%'), stat('不通过', '5', '条', 'danger', '已提交适配整改'), stat('待测试', '2', '条', 'warning', '本周计划完成')]
      })
    ], 'Connection'),

    // ───────────────────────── 控制链路运行监视与操作演练 ─────────────────────────
    group('控制链路运行监视与操作演练', [
      leaf('控制链路运行监视', '/control/link/monitor', {
        title: '控制链路运行监视',
        desc: '接入连接数、数据接收速率、指令队列积压、回执超时比例等平台运行指标监视',
        icon: 'Monitor',
        headerActions: ['刷新'],
        layout: 'overview',
        stats: [
          stat('接入连接数', '248,420', '个', 'primary', '较昨日 +1.2%'),
          stat('数据接收速率', '5,842', '条/秒', 'success', '峰值 12,600 · 设计 6,000/20,000'),
          stat('指令队列积压', '18', '条', 'warning', '阈值 100 条'),
          stat('回执超时比例', '0.53', '%', 'info', '回执时限 30 秒')
        ],
        charts: [
          chart('line', '24小时数据接收速率（条/秒）', ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'], [{ name: '接收速率', data: [3200, 2100, 4100, 5200, 4900, 5842] }], { unit: '条/秒' }),
          chart('bar', '各区域终端在线率(%)', ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区'], [{ name: '在线率', data: [98.9, 99.1, 98.4, 98.7, 99.2, 97.8] }], { unit: '%' })
        ],
        columns: [col('metric', '监视指标'), col('current', '当前值'), col('threshold', '告警阈值'), col('status', '状态'), col('updatedAt', '采集时间', { width: 160, time: true })],
        actions: ['详情', '查看趋势']
      }),
      leaf('指令队列与下发调度', '/control/link/queue', {
        title: '指令队列与下发调度',
        desc: '指令按优先级排队、自动拆批与限速下发，支持查看队列与撤销尚未下发的指令',
        icon: 'Tickets',
        toolbar: ['刷新', '撤销所选'],
        filters: [filter('priority', '优先级', 'select', ['紧急', '高', '普通', '低']), filter('status', '执行状态', 'select', ['排队中', '下发中', '已下发', '已撤销', '失败']), filter('cmdType', '指令类型', 'select', ['开灯', '关灯', '调光', '分合闸', '策略下发', '固件升级'])],
        columns: [col('cmdNo', '指令编号'), col('cmdType', '指令类型'), col('target', '目标对象'), col('priority', '优先级'), col('batchNo', '拆批批次'), col('status', '执行状态'), col('createdAt', '入队时间', { width: 160, time: true }), col('sentAt', '下发时间', { width: 160, time: true })],
        actions: ['详情', '撤销', '上移优先级', '重发'],
        stats: [stat('队列总数', '18', '条', 'primary', '队列积压 18 条'), stat('排队中', '9', '条', 'warning', '可撤销'), stat('下发中', '4', '条', 'info', '拆批限速 200 条/秒'), stat('今日已下发', '1,286', '条', 'success', '成功率 99.47%')]
      }),
      leaf('模拟下发与操作演练', '/control/link/drill', {
        title: '模拟下发与操作演练',
        desc: '面向操作人员的控制链路演练：选择演练场景、模拟下发、查看回执与演练评估',
        icon: 'Operation',
        toolbar: ['新建演练', '导出演练报告'],
        filters: [filter('drillType', '演练类型', 'select', ['全开演练', '全关演练', '分区调光演练', '应急照明演练']), filter('status', '演练状态', 'select', ['待开始', '进行中', '已完成'])],
        columns: [col('drillNo', '演练编号'), col('drillName', '演练名称'), col('drillType', '演练类型'), col('targetCount', '目标设备数'), col('successRate', '回执成功率'), col('operator', '演练负责人'), col('status', '演练状态'), col('startAt', '开始时间', { width: 160, time: true })],
        actions: ['开始演练', '模拟下发', '查看回执', '详情', '删除'],
        form: [field('drillName', '演练名称', 'input', true), field('drillType', '演练类型', 'select', true, ['全开演练', '全关演练', '分区调光演练', '应急照明演练']), field('targetCount', '目标设备数', 'number', true), field('operator', '演练负责人', 'select', true, ['张伟', '李强', '王敏', '刘洋']), field('remark', '演练说明', 'textarea')]
      }),
      leaf('电能质量监测', '/control/link/power-quality', {
        title: '电能质量监测',
        desc: '电压偏差、频率、谐波、三相不平衡等电能质量指标监测与越限告警',
        icon: 'DataLine',
        headerActions: ['导出报表'],
        filters: [filter('cabinet', '配电柜', 'select', ['云梦1', '展厅配电柜', '园区道路照明001', '配电柜1']), filter('status', '状态', 'select', ['正常', '越限'])],
        columns: [col('cabinet', '配电柜', { pool: 'cabinets' }), col('voltageA', 'A相电压(V)'), col('voltageB', 'B相电压(V)'), col('voltageC', 'C相电压(V)'), col('thd', '电压谐波(%)'), col('unbalance', '三相不平衡度(%)'), col('frequency', '频率(Hz)'), col('status', '状态'), col('reportAt', '采集时间', { width: 160, time: true })],
        actions: ['详情', '越限派单'],
        charts: [chart('line', 'A相电压趋势(V)', ['12-15', '12-16', '12-17', '12-18', '12-19', '12-20', '12-21'], [{ name: 'A相电压', data: [220.5, 219.8, 221.2, 220.1, 219.6, 220.8, 220.3] }], { unit: 'V' })]
      })
    ], 'Odometer'),

    // ───────────────────────── 控制底座 ─────────────────────────
    group('控制底座', [
      leaf('固件升级', '/control/base/firmware', {
        title: '固件升级',
        desc: '固件版本库、升级记录、升级任务执行与回滚（参考系统 运维管理 / 固件升级 复刻）',
        icon: 'Upload',
        headerActions: ['去升级'],
        tabs: [
          {
            name: '升级记录',
            filters: [filter('product', '所属产品', 'select', ['G420A路灯网关-Pro', '电信CAT1', '0605E路灯集控'], { placeholder: '请选择所属产品' })],
            columns: [col('product', '所属产品', { pool: 'products' }), col('firmwareName', '固件名称'), col('upgradeAt', '升级时间', { width: 160, time: true }), col('version', '版本号', { width: 90 }), col('result', '升级结果')],
            actions: ['详情'],
            rows: [
              { product: 'G420A路灯网关-Pro', firmwareName: '-', upgradeAt: '2025-05-07 16:05:00', version: '-', result: '失败' },
              { product: 'G420A路灯网关-Pro', firmwareName: 'openwrt_sysupgrade_exc_tl3_a6065e_3.1.8.tar', upgradeAt: '2025-05-07 16:00:39', version: '3.1.8', result: '成功' },
              { product: 'G420A路灯网关-Pro', firmwareName: 'openwrt_sysupgrade_exc_tl3_a6065e_3.1.8.tar', upgradeAt: '2025-05-07 15:59:31', version: '3.1.8', result: '成功' },
              { product: '电信CAT1', firmwareName: 'EXC-TL1-C110ESWQ-II-1026-15121.bin', upgradeAt: '2024-10-16 15:51:55', version: '15121', result: '成功' },
              { product: '电信CAT1', firmwareName: 'EXC-TL1-C110ESWQ-II-1026-15121.bin', upgradeAt: '2024-10-16 15:47:19', version: '15121', result: '成功' },
              { product: '0605E路灯集控', firmwareName: '-', upgradeAt: '2024-06-07 15:15:35', version: '-', result: '成功' }
            ]
          },
          {
            name: '固件版本',
            toolbar: ['新增版本', '批量导入'],
            filters: [filter('product', '所属产品', 'select', ['G420A路灯网关-Pro', '电信CAT1', '0605E路灯集控'])],
            columns: [col('product', '所属产品', { pool: 'products' }), col('version', '版本号'), col('firmwareName', '固件包名称'), col('size', '包大小(MB)'), col('md5', 'MD5校验'), col('status', '状态'), col('releasedAt', '发布日期', { width: 120 })],
            actions: ['详情', '回滚', '删除']
          }
        ]
      }),
      leaf('数据采集与时序存储', '/control/base/collection', {
        title: '数据采集与时序存储',
        desc: '采集配置、测点数据、补传对账、实时状态与存储策略管理',
        icon: 'DataAnalysis',
        tabs: [
          {
            name: '采集配置',
            toolbar: ['新增配置', '批量导出'],
            filters: [filter('deviceType', '设备类型', 'select', ['单灯控制器', '集中控制器', '配电柜', '传感器']), filter('status', '状态', 'select', ['启用', '停用'])],
            columns: [col('configName', '配置名称'), col('deviceType', '设备类型'), col('points', '采集测点'), col('interval', '采集周期(秒)'), col('protocol', '协议'), col('status', '状态'), col('updatedAt', '更新时间', { width: 160, time: true })],
            actions: ['修改', '详情', '测试采集', '停用', '删除'],
            form: [field('configName', '配置名称', 'input', true), field('deviceType', '设备类型', 'select', true, ['单灯控制器', '集中控制器', '配电柜', '传感器']), field('points', '采集测点', 'input', true), field('interval', '采集周期(秒)', 'number', true), field('protocol', '协议', 'select', true, ['MQTT', 'CoAP', 'Modbus-TCP']), field('remark', '说明', 'textarea')]
          },
          {
            name: '测点数据',
            filters: [filter('point', '测点', 'select', ['电压', '电流', '功率', '亮度', '温度', '湿度', '光照度']), filter('statDate', '采集日期', 'date')],
            columns: [col('devName', '设备名称'), col('point', '测点名称'), col('value', '采集值'), col('unit', '单位'), col('quality', '数据质量'), col('collectAt', '采集时间', { width: 160, time: true })],
            actions: ['详情', '查看曲线']
          },
          {
            name: '补传对账',
            toolbar: ['发起补传', '导出对账结果'],
            filters: [filter('status', '补传状态', 'select', ['待补传', '补传中', '已对账'])],
            columns: [col('devName', '设备名称'), col('offlineAt', '离线时间', { width: 160, time: true }), col('missingCount', '缺失条数'), col('backfillCount', '已补传条数'), col('status', '补传状态'), col('reconciledAt', '对账时间', { width: 160, time: true })],
            actions: ['补传', '对账', '详情']
          },
          {
            name: '存储策略',
            toolbar: ['新增策略', '删除'],
            columns: [col('policyName', '策略名称'), col('dataLevel', '数据层级'), col('granularity', '粒度'), col('retention', '保留期限'), col('archive', '归档方式'), col('status', '状态')],
            actions: ['修改', '详情', '删除'],
            rows: [
              { policyName: '实时测点数据', dataLevel: '实时数据', granularity: '秒级/分钟级', retention: '30 天', archive: '热存储', status: '启用' },
              { policyName: '历史测点数据', dataLevel: '历史数据', granularity: '15 分钟', retention: '3 年', archive: '温存储', status: '启用' },
              { policyName: '统计数据', dataLevel: '汇总数据', granularity: '日/月/年', retention: '10 年', archive: '冷存储归档', status: '启用' }
            ]
          }
        ]
      }),
      leaf('指令下发与闭环', '/control/base/command-loop', {
        title: '指令下发与闭环',
        desc: '指令定义、指令队列、下发记录与回执、拆批限速与回执时限管理',
        icon: 'Promotion',
        tabs: [
          {
            name: '指令定义',
            toolbar: ['新增指令', '批量导出'],
            columns: [col('cmdName', '指令名称'), col('cmdCode', '指令编码'), col('targetType', '目标对象类型'), col('params', '参数定义'), col('timeout', '回执时限(秒)'), col('priority', '默认优先级'), col('status', '状态')],
            actions: ['修改', '详情', '停用', '删除'],
            rows: [
              { cmdName: '开灯', cmdCode: 'LIGHT_ON', targetType: '单灯/回路', params: '无', timeout: 30, priority: '普通', status: '启用' },
              { cmdName: '关灯', cmdCode: 'LIGHT_OFF', targetType: '单灯/回路', params: '无', timeout: 30, priority: '普通', status: '启用' },
              { cmdName: '调光', cmdCode: 'LIGHT_DIM', targetType: '单灯/回路', params: '亮度 0-100', timeout: 30, priority: '普通', status: '启用' },
              { cmdName: '回路分合闸', cmdCode: 'LOOP_SWITCH', targetType: '回路', params: '开/合', timeout: 60, priority: '高', status: '启用' },
              { cmdName: '策略下发', cmdCode: 'POLICY_PUSH', targetType: '单灯/集控', params: '策略ID', timeout: 60, priority: '高', status: '启用' },
              { cmdName: '远程断电', cmdCode: 'REMOTE_POWER_OFF', targetType: '回路', params: '断电原因/时限', timeout: 120, priority: '紧急', status: '启用' }
            ]
          },
          {
            name: '指令队列',
            toolbar: ['刷新'],
            filters: [filter('status', '执行状态', 'select', ['排队中', '下发中', '已下发', '已撤销', '失败'])],
            columns: [col('cmdNo', '指令编号'), col('cmdType', '指令类型'), col('target', '目标对象'), col('priority', '优先级'), col('status', '执行状态'), col('createdAt', '入队时间', { width: 160, time: true })],
            actions: ['详情', '撤销']
          },
          {
            name: '下发记录与回执',
            toolbar: ['导出记录'],
            filters: [filter('result', '回执结果', 'select', ['成功', '超时', '失败', '已重发']), filter('cmdType', '指令类型', 'select', ['开灯', '关灯', '调光', '分合闸', '策略下发', '远程断电'])],
            columns: [col('cmdNo', '指令编号'), col('cmdType', '指令类型'), col('target', '目标对象'), col('sentAt', '下发时间', { width: 160, time: true }), col('receiptAt', '回执时间', { width: 160, time: true }), col('cost', '回执耗时'), col('result', '回执结果'), col('retries', '重发次数')],
            actions: ['详情', '重发', '回执报文']
          }
        ]
      }),
      leaf('告警规则引擎', '/control/base/alarm-rules', {
        title: '告警规则引擎',
        desc: '告警规则配置、抑制合并、告警事件与推送渠道记录',
        icon: 'Bell',
        tabs: [
          {
            name: '告警规则',
            toolbar: ['新增规则', '导入规则', '导出规则'],
            filters: [filter('alarmLevel', '告警级别', 'select', ['一级告警', '二级告警', '三级告警']), filter('status', '状态', 'select', ['启用', '停用'])],
            columns: [col('ruleName', '规则名称'), col('deviceType', '设备类型'), col('alarmType', '告警类型', { pool: 'reasons' }), col('condition', '触发条件'), col('alarmLevel', '告警级别'), col('delay', '延时(秒)'), col('status', '状态')],
            actions: ['修改', '详情', '测试', '停用', '删除'],
            form: [field('ruleName', '规则名称', 'input', true), field('deviceType', '设备类型', 'select', true, ['集控', '灯具', '单灯控制器', '配电柜', '传感器']), field('alarmType', '告警类型', 'select', true, ['设备掉电告警', '设备离线告警', '灯具调光异常', '漏电电流超限', '负载空载', '烟雾超限']), field('condition', '触发条件', 'input', true), field('alarmLevel', '告警级别', 'select', true, ['一级告警', '二级告警', '三级告警']), field('delay', '延时(秒)', 'number'), field('remark', '处置说明', 'textarea')]
          },
          {
            name: '抑制与合并',
            toolbar: ['新增策略'],
            columns: [col('policyName', '策略名称'), col('suppressType', '抑制方式'), col('scope', '作用范围'), col('window', '合并窗口(秒)'), col('status', '状态'), col('updatedAt', '更新时间', { width: 160, time: true })],
            actions: ['修改', '详情', '停用', '删除']
          },
          {
            name: '告警事件',
            toolbar: ['批量确认', '批量归档', '导出'],
            filters: [filter('alarmLevel', '告警级别', 'select', ['一级告警', '二级告警', '三级告警']), filter('status', '告警状态', 'select', ['持续中', '已确认', '已恢复', '已归档'])],
            columns: [col('alarmLevel', '告警级别'), col('alarmType', '告警类型', { pool: 'reasons' }), col('devName', '告警设备'), col('alarmAt', '告警发生时间', { width: 160, time: true }), col('recoverAt', '恢复时间', { width: 160, time: true }), col('status', '告警状态'), col('desc', '告警描述')],
            actions: ['确认', '处置', '归档', '详情']
          },
          {
            name: '推送渠道与记录',
            toolbar: ['新增渠道', '测试推送'],
            columns: [col('channel', '推送渠道'), col('target', '推送对象'), col('levels', '适用级别'), col('template', '消息模板'), col('status', '状态'), col('updatedAt', '更新时间', { width: 160, time: true })],
            actions: ['修改', '详情', '测试', '停用'],
            rows: [
              { channel: '平台弹窗', target: '值班调度员', levels: '一级告警', template: '弹窗加强提醒', status: '启用' },
              { channel: '滚动展示', target: '控制中心大屏', levels: '二级告警/三级告警', template: '大屏滚动条', status: '启用' },
              { channel: '手机移动端消息通知', target: '片区运维人员', levels: '二级告警/三级告警', template: 'APP 推送模板', status: '启用' },
              { channel: '短信通知', target: '值班负责人', levels: '一级告警', template: '短信模板 A', status: '启用' }
            ]
          }
        ]
      }),
      leaf('策略引擎', '/control/base/policy-engine', {
        title: '策略引擎',
        desc: '日历、时间表、天文时钟、条件联动策略与策略版本、终端同步任务',
        icon: 'SetUp',
        tabs: [
          {
            name: '时间表',
            toolbar: ['新增时间表', '删除'],
            columns: [col('name', '时间表名称'), col('workday', '工作日执行时间'), col('weekend', '周末执行时间'), col('holiday', '节假日执行时间'), col('status', '状态')],
            actions: ['修改', '详情', '停用', '删除'],
            rows: [
              { name: '长沙市功能照明时间表', workday: '18:30 开灯 / 06:30 关灯', weekend: '18:30 开灯 / 06:30 关灯', holiday: '18:00 开灯 / 07:00 关灯', status: '启用' },
              { name: '景观照明时间表', workday: '19:00 开灯 / 22:30 关灯', weekend: '19:00 开灯 / 23:00 关灯', holiday: '19:00 开灯 / 23:30 关灯', status: '启用' }
            ]
          },
          {
            name: '天文时钟',
            toolbar: ['新增方案'],
            columns: [col('name', '方案名称'), col('city', '城市'), col('sunrise', '日出时间'), col('sunset', '日落时间'), col('offset', '偏移(min)'), col('status', '状态')],
            actions: ['修改', '详情', '重新计算', '停用'],
            rows: [
              { name: '长沙天文时钟', city: '长沙市', sunrise: '06:48', sunset: '17:42', offset: '日落+1 / 日出-5', status: '启用' }
            ]
          },
          {
            name: '条件联动',
            toolbar: ['新增策略'],
            filters: [filter('status', '状态', 'select', ['启用', '停用'])],
            columns: [col('policyName', '策略名称'), col('trigger', '触发条件'), col('action', '执行动作'), col('priority', '优先级'), col('effectiveDate', '生效日期'), col('status', '状态')],
            actions: ['修改', '详情', '测试', '停用', '删除'],
            form: [field('policyName', '策略名称', 'input', true), field('trigger', '触发条件', 'input', true), field('action', '执行动作', 'input', true), field('priority', '优先级', 'select', true, ['紧急', '高', '普通', '低']), field('effectiveDate', '生效日期', 'date')]
          },
          {
            name: '策略版本',
            columns: [col('policyName', '策略名称'), col('version', '版本号'), col('operator', '发布人'), col('publishedAt', '发布时间', { width: 160, time: true }), col('status', '状态'), col('remark', '变更说明')],
            actions: ['详情', '回滚', '对比']
          },
          {
            name: '终端同步任务',
            toolbar: ['刷新', '批量同步'],
            filters: [filter('status', '同步状态', 'select', ['已同步', '同步中', '待同步', '失败'])],
            columns: [col('taskNo', '任务编号'), col('policyName', '策略名称'), col('targetCount', '终端数量'), col('syncedCount', '已同步数'), col('status', '同步状态'), col('startedAt', '开始时间', { width: 160, time: true })],
            actions: ['详情', '重试', '撤销']
          }
        ]
      }),
      leaf('固件升级审批', '/control/base/firmware-approval', {
        title: '固件升级审批',
        desc: '批量固件升级的线上审批与双人确认，审批通过后方可启动升级任务',
        icon: 'Stamp',
        toolbar: ['新增审批', '批量导出'],
        filters: [filter('status', '审批状态', 'select', ['待审批', '已通过', '已驳回', '已撤回']), filter('product', '所属产品', 'select', ['G420A路灯网关-Pro', '电信CAT1', '0605E路灯集控'])],
        columns: [col('applyNo', '申请编号'), col('product', '所属产品', { pool: 'products' }), col('version', '目标版本'), col('deviceCount', '升级设备数'), col('applyUser', '申请人'), col('firstApprover', '初审人'), col('secondApprover', '复审人'), col('status', '审批状态'), col('applyAt', '申请时间', { width: 160, time: true })],
        actions: ['审批通过', '驳回', '详情'],
        form: [field('product', '所属产品', 'select', true, ['G420A路灯网关-Pro', '电信CAT1', '0605E路灯集控']), field('version', '目标版本', 'input', true), field('deviceCount', '升级设备数', 'number', true), field('reason', '升级原因', 'textarea', true)],
        stats: [stat('待审批', '2', '条', 'warning', '需双人确认'), stat('已通过', '18', '条', 'success', '本月通过率 90%'), stat('已驳回', '2', '条', 'danger', '版本兼容性不足'), stat('待升级设备', '126', '台', 'primary', '审批通过后分批执行')]
      }),
      leaf('远程断电请求接收', '/control/base/power-off-requests', {
        title: '远程断电请求接收',
        desc: '接收供电部门、应急指挥等外部远程断电请求，经指令仲裁与安全校验后执行并回执',
        icon: 'SwitchButton',
        toolbar: ['新增请求', '导出'],
        filters: [filter('source', '请求来源', 'select', ['供电部门', '应急指挥', '上级监管', '运维工单']), filter('status', '处理状态', 'select', ['待处理', '已批准', '已执行', '已驳回'])],
        columns: [col('requestNo', '请求编号'), col('source', '请求来源'), col('cabinet', '涉及配电柜', { pool: 'cabinets' }), col('loopName', '涉及回路', { pool: 'loops' }), col('reason', '断电原因'), col('requestAt', '请求时间', { width: 160, time: true }), col('requester', '请求人'), col('status', '处理状态')],
        actions: ['批准', '驳回', '执行断电', '详情'],
        form: [field('source', '请求来源', 'select', true, ['供电部门', '应急指挥', '上级监管', '运维工单']), field('cabinet', '涉及配电柜', 'select', true, ['云梦1', '展厅配电柜', '园区道路照明001', '配电柜1']), field('loopName', '涉及回路', 'select', true, ['交流接触器01', '交流接触器02', '展厅照明总回路']), field('requester', '请求人', 'input', true), field('reason', '断电原因', 'textarea', true)],
        stats: [stat('待处理请求', '1', '条', 'warning', '供电部门计划检修'), stat('已批准待执行', '1', '条', 'info', '安全校验通过'), stat('今日已执行', '3', '条', 'success', '均有回执'), stat('已驳回', '0', '条', 'primary', '无')]
      }),
      leaf('数据对外输出', '/control/base/data-output', {
        title: '数据对外输出',
        desc: '对外数据服务配置、输出任务、输出记录与订阅方管理',
        icon: 'Promotion',
        tabs: [
          {
            name: '输出任务',
            toolbar: ['新增任务', '导出'],
            filters: [filter('target', '订阅方', 'select', ['市城管局', '市应急管理局', '政务数据共享平台', '省住建厅', '供电公司']), filter('status', '状态', 'select', ['启用', '停用'])],
            columns: [col('taskName', '任务名称'), col('dataSet', '数据集'), col('target', '订阅方'), col('frequency', '推送频率'), col('format', '数据格式'), col('lastPushAt', '最近推送', { width: 160, time: true }), col('status', '状态')],
            actions: ['修改', '详情', '立即推送', '停用', '删除'],
            form: [field('taskName', '任务名称', 'input', true), field('dataSet', '数据集', 'select', true, ['照明运行指标', '能耗数据', '告警事件', '工单数据', '资产台账']), field('target', '订阅方', 'select', true, ['市城管局', '市应急管理局', '政务数据共享平台', '省住建厅', '供电公司']), field('frequency', '推送频率', 'select', true, ['实时', '每小时', '每日', '每月']), field('format', '数据格式', 'select', true, ['JSON', 'CSV', 'XML'])]
          },
          {
            name: '输出记录',
            toolbar: ['导出记录'],
            filters: [filter('result', '输出结果', 'select', ['成功', '失败'])],
            columns: [col('taskName', '任务名称'), col('target', '订阅方'), col('recordCount', '记录数'), col('pushedAt', '推送时间', { width: 160, time: true }), col('cost', '耗时'), col('result', '输出结果')],
            actions: ['详情', '重推']
          }
        ]
      }),
      leaf('平台基础能力', '/control/base/platform', {
        title: '平台基础能力',
        desc: '统一身份与权限、消息与事件总线、接口网关、工作流、规则引擎、配置中心、日志审计',
        icon: 'Platform',
        tabs: [
          {
            name: '服务运行状态',
            toolbar: ['刷新'],
            columns: [col('service', '服务名称'), col('version', '版本'), col('instances', '实例数'), col('status', '运行状态'), col('cpu', 'CPU(%)'), col('memory', '内存(%)'), col('uptime', '运行时长')],
            rows: [
              { service: '统一身份与权限', version: 'v2.4.1', instances: 2, status: '正常', cpu: '18%', memory: '42%', uptime: '126 天' },
              { service: '消息与事件总线', version: 'v3.1.0', instances: 3, status: '正常', cpu: '36%', memory: '58%', uptime: '126 天' },
              { service: '接口网关', version: 'v2.8.2', instances: 2, status: '正常', cpu: '24%', memory: '47%', uptime: '126 天' },
              { service: '工作流引擎', version: 'v1.9.4', instances: 2, status: '正常', cpu: '12%', memory: '38%', uptime: '98 天' },
              { service: '规则引擎', version: 'v2.2.0', instances: 2, status: '正常', cpu: '31%', memory: '52%', uptime: '98 天' },
              { service: '配置中心', version: 'v1.6.3', instances: 2, status: '正常', cpu: '8%', memory: '29%', uptime: '126 天' }
            ],
            actions: ['详情', '重启']
          },
          {
            name: '角色与权限',
            toolbar: ['新增角色', '权限配置'],
            columns: [col('roleName', '角色名称'), col('dataScope', '数据域'), col('userCount', '用户数'), col('menuCount', '菜单权限数'), col('tempAuth', '临时授权'), col('status', '状态')],
            actions: ['修改', '权限配置', '详情', '停用']
          },
          {
            name: '配置中心',
            toolbar: ['新增配置', '导出配置'],
            filters: [filter('group', '配置分组', 'select', ['阈值配置', '模板配置', '字段配置', '字典配置'])],
            columns: [col('configKey', '配置项'), col('group', '配置分组'), col('configValue', '配置值'), col('scope', '生效范围'), col('updatedBy', '更新人'), col('updatedAt', '更新时间', { width: 160, time: true })],
            actions: ['修改', '详情', '历史版本']
          },
          {
            name: '日志与审计',
            toolbar: ['导出日志'],
            filters: [filter('logType', '日志类型', 'select', ['登录日志', '操作日志', '业务日志', '接口调用日志']), filter('result', '操作结果', 'select', ['成功', '失败'])],
            columns: [col('operateAt', '操作时间', { width: 160, time: true }), col('operator', '操作用户'), col('ip', '操作IP', { width: 130 }), col('logType', '日志类型'), col('action', '操作行为'), col('result', '操作结果')],
            actions: ['详情']
          }
        ]
      }),
      leaf('二次开发支撑', '/control/base/dev-support', {
        title: '二次开发支撑',
        desc: '开放 API、SDK、消息订阅、Webhook 与开发者应用管理',
        icon: 'Files',
        tabs: [
          {
            name: '开放 API',
            toolbar: ['新增 API', '导出接口文档'],
            filters: [filter('method', '请求方式', 'select', ['GET', 'POST', 'PUT', 'DELETE']), filter('status', '状态', 'select', ['启用', '停用'])],
            columns: [col('apiName', '接口名称'), col('path', '接口路径'), col('method', '请求方式'), col('version', '版本'), col('qps', '限流(QPS)'), col('status', '状态')],
            actions: ['详情', '调试', '停用', '删除'],
            rows: [
              { apiName: '查询设备实时状态', path: '/api/v1/device/status', method: 'GET', version: 'v1', qps: 200, status: '启用' },
              { apiName: '下发控制指令', path: '/api/v1/command/dispatch', method: 'POST', version: 'v1', qps: 50, status: '启用' },
              { apiName: '查询能耗统计', path: '/api/v1/energy/statistics', method: 'GET', version: 'v1', qps: 100, status: '启用' },
              { apiName: '订阅告警事件', path: '/api/v1/alarm/subscribe', method: 'POST', version: 'v1', qps: 20, status: '启用' }
            ]
          },
          {
            name: '开发者应用',
            toolbar: ['新增应用'],
            columns: [col('appName', '应用名称'), col('appKey', 'AppKey'), col('owner', '负责人'), col('scope', '授权范围'), col('callCount', '今日调用'), col('status', '状态')],
            actions: ['详情', '重置密钥', '停用', '删除']
          },
          {
            name: '消息订阅',
            toolbar: ['新增订阅'],
            columns: [col('subName', '订阅名称'), col('topic', '主题'), col('callback', '回调地址'), col('protocol', '协议'), col('status', '状态')],
            actions: ['修改', '详情', '测试推送', '停用']
          }
        ]
      })
    ], 'Platform'),

    // ───────────────────────── 预留扩展能力 ─────────────────────────
    group('预留扩展能力', [
      leaf('预留扩展能力', '/control/extension/capabilities', {
        title: '预留扩展能力',
        desc: '面向后续新增设备类型、协议、算法与业务的扩展能力清单与接入规范',
        icon: 'Grid',
        stats: [stat('设备类型扩展位', '16', '类', 'primary', '已使用 6 类'), stat('协议适配扩展位', '10', '个', 'info', '已使用 5 个'), stat('算法模型扩展位', '12', '个', 'success', '已使用 4 个'), stat('第三方系统扩展位', '8', '个', 'warning', '已使用 3 个')],
        toolbar: ['新增扩展', '导出清单'],
        filters: [filter('extType', '扩展类型', 'select', ['设备类型', '协议适配', '算法模型', '业务模块', '第三方系统']), filter('status', '状态', 'select', ['可用', '已使用', '预留'])],
        columns: [col('extName', '扩展项名称'), col('extType', '扩展类型'), col('spec', '扩展规范'), col('owner', '责任人'), col('status', '状态'), col('updatedAt', '更新时间', { width: 160, time: true })],
        actions: ['详情', '修改', '启用扩展'],
        form: [field('extName', '扩展项名称', 'input', true), field('extType', '扩展类型', 'select', true, ['设备类型', '协议适配', '算法模型', '业务模块', '第三方系统']), field('spec', '扩展规范', 'input', true), field('owner', '责任人', 'select', true, ['张伟', '李强', '王敏', '刘洋'])]
      }),
      leaf('扩展接入申请', '/control/extension/apply', {
        title: '扩展接入申请',
        desc: '新增设备类型、协议或第三方系统接入的申请、评估与审批记录',
        icon: 'Stamp',
        toolbar: ['新增申请'],
        filters: [filter('status', '审批状态', 'select', ['待审批', '已通过', '已驳回'])],
        columns: [col('applyNo', '申请编号'), col('applyName', '申请名称'), col('extType', '扩展类型'), col('applicant', '申请人'), col('applyAt', '申请时间', { width: 160, time: true }), col('status', '审批状态')],
        actions: ['审批通过', '驳回', '详情'],
        form: [field('applyName', '申请名称', 'input', true), field('extType', '扩展类型', 'select', true, ['设备类型', '协议适配', '算法模型', '业务模块', '第三方系统']), field('applicant', '申请人', 'input', true), field('reason', '申请说明', 'textarea')]
      })
    ], 'Grid'),

    // ───────────────────────── 系统对接外部接口 ─────────────────────────
    group('系统对接外部接口', [
      leaf('外部接口台账', '/control/integration/interfaces', {
        title: '外部接口台账',
        desc: '气象、供电计量、政务热线、上级监管、视频平台等外部系统接口台账与连通状态',
        icon: 'Link',
        toolbar: ['新增接口', '连通性测试', '导出'],
        filters: [filter('sysName', '外部系统', 'select', ['气象服务平台', '供电公司计量系统', '12345政务热线', '市城管局监管平台', '省住建厅监管平台', '视频平台']), filter('status', '连通状态', 'select', ['正常', '异常', '待联调'])],
        columns: [col('sysName', '外部系统'), col('apiName', '接口名称'), col('direction', '数据方向'), col('protocol', '协议'), col('frequency', '同步频率'), col('lastSyncAt', '最近同步', { width: 160, time: true }), col('status', '连通状态')],
        actions: ['详情', '测试', '同步日志', '修改'],
        form: [field('sysName', '外部系统', 'select', true, ['气象服务平台', '供电公司计量系统', '12345政务热线', '市城管局监管平台', '省住建厅监管平台', '视频平台']), field('apiName', '接口名称', 'input', true), field('direction', '数据方向', 'select', true, ['外部接入', '对外输出', '双向']), field('protocol', '协议', 'select', true, ['HTTPS', 'RESTful', 'WebService', 'MQTT', '文件交换']), field('frequency', '同步频率', 'select', false, ['实时', '每小时', '每日', '每月'])]
      }),
      leaf('外部协同测试数据', '/control/integration/external-data', {
        title: '外部协同测试数据',
        desc: '气象、供电计量账单、12345热线、政务/上级监管等外部数据接入演示（测试数据，标注来源）',
        icon: 'DataLine',
        headerActions: ['刷新同步'],
        tabs: [
          {
            name: '气象数据',
            columns: [col('obsTime', '观测时间', { width: 160, time: true }), col('city', '城市', { options: ['长沙市'] }), col('weather', '天气', { options: ['晴', '多云', '阴', '小雨', '中雨', '雾'] }), col('temperature', '温度(℃)'), col('humidity', '湿度(%)'), col('visibility', '能见度(km)'), col('sunrise', '日出', { options: ['06:48', '06:49', '06:50'] }), col('sunset', '日落', { options: ['17:42', '17:42', '17:43'] }), col('source', '数据来源', { options: ['气象服务平台（测试数据）'] })],
            actions: ['详情']
          },
          {
            name: '供电计量账单',
            columns: [col('billNo', '账单编号'), col('cabinet', '计量点', { pool: 'cabinets' }), col('month', '账期', { options: ['2026-11', '2026-12'] }), col('energy', '计费电量(kwh)'), col('amount', '账单金额(元)', { money: true }), col('peak', '峰电量(kwh)'), col('valley', '谷电量(kwh)'), col('source', '数据来源', { options: ['供电公司计量系统（测试数据）'] })],
            actions: ['详情', '发起对账']
          },
          {
            name: '12345热线工单',
            columns: [col('ticketNo', '热线工单号'), col('caller', '来电人', { pool: 'people' }), col('type', '诉求类型', { options: ['路灯不亮', '路灯白天亮', '灯光扰民', '灯杆倾斜', '配电箱门未关'] }), col('road', '涉及路段', { pool: 'roads' }), col('callAt', '来电时间', { width: 160, time: true }), col('deadline', '办理时限', { options: ['24小时', '48小时', '72小时'] }), col('status', '办理状态', { options: ['待签收', '处理中', '已办结'] }), col('source', '数据来源', { options: ['12345政务热线（测试数据）'] })],
            actions: ['详情', '签收办理', '回填结果']
          },
          {
            name: '政务与上级监管',
            columns: [col('reportNo', '报送编号'), col('target', '报送对象', { options: ['市城管局监管平台', '省住建厅监管平台', '政务数据共享平台'] }), col('metric', '报送指标', { options: ['亮灯率', '在线率', '能耗总量', '告警处置率', '工单办结率'] }), col('period', '统计周期', { options: ['2026-12-20', '2026-12-21', '2026-12'] }), col('value', '指标值'), col('status', '报送状态', { options: ['已报送', '已接收', '待报送'] }), col('source', '数据来源', { options: ['上级监管平台（测试数据）'] })],
            actions: ['详情', '重新报送']
          }
        ],
        stats: [stat('气象数据', '6', '条', 'info', '气象服务平台 · 测试数据'), stat('供电计量账单', '8', '条', 'primary', '供电公司计量系统 · 测试数据'), stat('12345热线工单', '6', '条', 'warning', '12345政务热线 · 测试数据'), stat('政务监管报送', '5', '条', 'success', '上级监管平台 · 测试数据')]
      }),
      leaf('接口调用日志', '/control/integration/logs', {
        title: '接口调用日志',
        desc: '外部接口调用记录、耗时与异常追踪',
        icon: 'Tickets',
        headerActions: ['导出日志'],
        filters: [filter('sysName', '外部系统', 'select', ['气象服务平台', '供电公司计量系统', '12345政务热线', '市城管局监管平台', '省住建厅监管平台', '视频平台']), filter('result', '调用结果', 'select', ['成功', '失败'])],
        columns: [col('callAt', '调用时间', { width: 160, time: true }), col('sysName', '外部系统'), col('apiName', '接口名称'), col('method', '请求方式', { options: ['GET', 'POST'] }), col('cost', '耗时(ms)'), col('result', '调用结果'), col('detail', '说明')],
        actions: ['详情']
      })
    ], 'Link')
  ]
}
