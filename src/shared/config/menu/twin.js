/**
 * 三维数字孪生与可视化 系统菜单与页面配置
 * 唯一分组「统计决策大屏」：数据概览三维地图（commandCenter/BigDataMap.vue，参考系统 bigDataMap 复刻）
 * + 城市照明总览大屏（复用 commandCenter/Overview.vue）+ 6 个专题大屏通用页 + 2 个大屏配置管理通用页。
 * 说明：数字孪生与三维 GIS 增强不在本系统建设范围内，仅在「特殊说明」页说明，不设相关菜单。
 */
import { col, filter, field, stat, chart, act, leaf, legacyLeaf, customLeaf, group } from './helpers.js'

const REGIONS = ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区']
const REGION_FILTER = filter('region', '区域', 'select', REGIONS, { placeholder: '请选择区域' })
const SCREENS = ['城市照明总览大屏', '亮灯运行专题', '能耗监测专题', '运维处置专题', '资产分布专题', '告警与应急专题', '公众服务专题']
const DATES_7 = ['12-15', '12-16', '12-17', '12-18', '12-19', '12-20', '12-21']

/** 专题大屏通用默认配置 */
const screenSpec = (title, desc, icon, extra = {}) => ({
  title,
  desc,
  icon,
  headerActions: ['导出', '刷新'],
  actions: ['详情', '导出'],
  ...extra
})

export default {
  key: 'twin',
  name: '三维数字孪生与可视化',
  short: '三维可视化',
  icon: 'Monitor',
  home: '/twin/screen/overview',
  groups: [
    // ───────────────────────── 统计决策大屏（10 页） ─────────────────────────
    group('统计决策大屏', [
      customLeaf('数据概览（三维地图）', '/twin/screen/big-data-map', 'BigDataMap'),
      legacyLeaf('城市照明总览大屏', '/twin/screen/overview', 'commandCenter/Overview.vue'),
      leaf('亮灯运行专题', '/twin/screen/operation', screenSpec(
        '亮灯运行专题',
        '专题大屏：以区域维度呈现亮灯率、在线率、亮灯数与异常数等亮灯运行关键指标',
        'Monitor',
        {
          filters: [REGION_FILTER],
          stats: [
            stat('全市亮灯率', '99.12', '%', 'success', '计划 250,140 · 实际 248,420'),
            stat('设备在线率', '98.63', '%', 'primary', '在线 248,420 / 251,860'),
            stat('亮灯数', '248,420', '台', 'info', '覆盖 6 个区域'),
            stat('实时异常数', '36', '条', 'warning', '一级 2 · 二级 11 · 三级 23')
          ],
          charts: [
            chart('line', '24小时亮灯率趋势（%）', ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'], [
              { name: '亮灯率', data: [99.1, 99.0, 98.6, 98.8, 99.2, 99.3] }
            ], { unit: '%' }),
            chart('bar', '各区亮灯率对比（%）', REGIONS, [
              { name: '亮灯率', data: [99.3, 99.5, 98.9, 99.1, 99.4, 98.7] }
            ], { unit: '%' })
          ],
          columns: [
            col('region', '区域', { pool: 'regions' }),
            col('lightingRate', '亮灯率(%)'),
            col('onlineRate', '在线率(%)'),
            col('litCount', '亮灯数(台)'),
            col('abnormalCount', '异常数(条)')
          ],
          rows: [
            { region: '岳麓区', lightingRate: '99.3%', onlineRate: '98.9%', litCount: 52000, abnormalCount: 6 },
            { region: '芙蓉区', lightingRate: '99.5%', onlineRate: '99.1%', litCount: 46000, abnormalCount: 4 },
            { region: '天心区', lightingRate: '98.9%', onlineRate: '98.4%', litCount: 41000, abnormalCount: 8 },
            { region: '开福区', lightingRate: '99.1%', onlineRate: '98.7%', litCount: 38000, abnormalCount: 5 },
            { region: '雨花区', lightingRate: '99.4%', onlineRate: '99.2%', litCount: 36000, abnormalCount: 3 },
            { region: '望城区', lightingRate: '98.7%', onlineRate: '97.8%', litCount: 35420, abnormalCount: 10 }
          ]
        }
      )),
      leaf('能耗监测专题', '/twin/screen/energy', screenSpec(
        '能耗监测专题',
        '专题大屏：呈现照明能耗、非照明能耗、线损与节电率等能耗监测关键指标',
        'Coin',
        {
          filters: [REGION_FILTER],
          stats: [
            stat('今日照明能耗', '4,286', 'kWh', 'primary', '较昨日 -2.1%'),
            stat('本月照明能耗', '128.46', '万kWh', 'info', '环比 -3.2%'),
            stat('综合线损率', '4.82', '%', 'warning', '高于考核阈值 4.5%'),
            stat('综合节电率', '11.3', '%', 'success', '较基准能耗节约 16.4 万kWh')
          ],
          charts: [
            chart('line', '近7日照明能耗趋势（kWh）', DATES_7, [
              { name: '照明能耗', data: [4180, 4260, 4390, 4240, 4310, 4380, 4286] }
            ], { unit: 'kWh' }),
            chart('pie', '本月能耗构成', ['照明能耗', '非照明能耗', '线损电量'], [
              { data: [1284600, 18600, 61800] }
            ])
          ],
          columns: [
            col('region', '区域', { pool: 'regions' }),
            col('lightingEnergy', '照明能耗(kWh)'),
            col('nonLightingEnergy', '非照明能耗(kWh)'),
            col('lineLoss', '线损(kWh)'),
            col('saveRate', '节电率(%)')
          ],
          rows: [
            { region: '岳麓区', lightingEnergy: 264000, nonLightingEnergy: 18600, lineLoss: 12860, saveRate: '11.8%' },
            { region: '芙蓉区', lightingEnergy: 238000, nonLightingEnergy: 17200, lineLoss: 10860, saveRate: '10.6%' },
            { region: '天心区', lightingEnergy: 212000, nonLightingEnergy: 15800, lineLoss: 9860, saveRate: '12.4%' },
            { region: '开福区', lightingEnergy: 196000, nonLightingEnergy: 14200, lineLoss: 8640, saveRate: '11.2%' },
            { region: '雨花区', lightingEnergy: 204000, nonLightingEnergy: 15100, lineLoss: 10240, saveRate: '9.8%' },
            { region: '望城区', lightingEnergy: 170600, nonLightingEnergy: 12400, lineLoss: 7620, saveRate: '12.1%' }
          ]
        }
      )),
      leaf('运维处置专题', '/twin/screen/ops', screenSpec(
        '运维处置专题',
        '专题大屏：呈现今日工单、待处理、超时工单与平均修复时长等运维处置指标',
        'Tickets',
        {
          filters: [
            filter('workType', '工单类型', 'select', ['巡检', '维修', '抢修', '保养', '改造', '验收']),
            filter('status', '工单状态', 'select', ['待处理', '处理中', '已完成', '已关闭'])
          ],
          stats: [
            stat('今日工单', '48', '单', 'primary', '巡检 18 · 维修 16 · 抢修 9 · 其他 5'),
            stat('待处理', '12', '单', 'warning', '超 30 分钟未接单 2 单'),
            stat('超时工单', '3', '单', 'danger', '抢修类为主'),
            stat('平均修复时长', '3.6', '小时', 'info', '较上月缩短 0.5 小时')
          ],
          charts: [
            chart('pie', '工单类型分布', ['巡检', '维修', '抢修', '保养', '改造'], [
              { data: [18, 16, 9, 3, 2] }
            ]),
            chart('bar', '近7日工单量趋势（单）', DATES_7, [
              { name: '工单量', data: [42, 48, 45, 52, 49, 55, 48] }
            ], { unit: '单' })
          ],
          columns: [
            col('workOrderName', '工单名称'),
            col('workType', '类型', { options: ['巡检', '维修', '抢修', '保养', '改造', '验收'] }),
            col('region', '区域', { pool: 'regions' }),
            col('status', '状态', { options: ['待处理', '处理中', '已完成', '已关闭'] }),
            col('duration', '处理时长')
          ],
          rows: [
            { workOrderName: '五一大道022号杆单灯不亮维修工单', workType: '维修', region: '芙蓉区', status: '处理中', duration: '3.2 小时' },
            { workOrderName: '芙蓉路108号杆灯具故障抢修工单', workType: '抢修', region: '芙蓉区', status: '已完成', duration: '1.8 小时' },
            { workOrderName: '湘江中路051号杆夜间巡检工单', workType: '巡检', region: '开福区', status: '已完成', duration: '2.4 小时' },
            { workOrderName: '解放西路007号杆线路检修工单', workType: '维修', region: '天心区', status: '待处理', duration: '-' },
            { workOrderName: '人民东路026号杆灯具更换工单', workType: '改造', region: '雨花区', status: '已完成', duration: '4.6 小时' },
            { workOrderName: '岳麓大道011号杆季度保养工单', workType: '保养', region: '岳麓区', status: '已关闭', duration: '5.1 小时' },
            { workOrderName: '湘府东路019号杆应急抢修工单', workType: '抢修', region: '天心区', status: '处理中', duration: '2.6 小时' },
            { workOrderName: '麓山南路036号杆验收工单', workType: '验收', region: '岳麓区', status: '已完成', duration: '1.5 小时' }
          ]
        }
      )),
      leaf('资产分布专题', '/twin/screen/asset', screenSpec(
        '资产分布专题',
        '专题大屏：呈现资产总数、在网、待维修、报废与各区资产分布情况',
        'Box',
        {
          filters: [
            filter('assetType', '资产类别', 'select', ['灯杆', '灯具', '单灯控制器', '集控', '配电柜', '传感器']),
            REGION_FILTER
          ],
          stats: [
            stat('资产总数', '251,860', '台', 'primary', '灯杆/灯具/集控/配电柜'),
            stat('在网资产', '248,420', '台', 'success', '在网率 98.63%'),
            stat('待维修', '186', '台', 'warning', '已派单 152 台'),
            stat('报废资产', '42', '台', 'danger', '本月新增报废')
          ],
          charts: [
            chart('bar', '各区资产量（台）', REGIONS, [
              { name: '资产量', data: [52000, 46000, 41000, 38000, 36000, 38860] }
            ], { unit: '台' }),
            chart('pie', '资产类别构成', ['灯杆', '灯具', '单灯控制器', '集控', '配电柜', '传感器'], [
              { data: [28600, 168000, 38600, 1860, 2400, 24200] }
            ])
          ],
          columns: [
            col('assetCode', '资产编码', { width: 140 }),
            col('assetName', '名称'),
            col('assetType', '类别', { options: ['灯杆', '灯具', '单灯控制器', '集控', '配电柜', '传感器'] }),
            col('region', '区域', { pool: 'regions' }),
            col('status', '状态', { options: ['在网', '待维修', '报废', '离线'] })
          ],
          rows: [
            { assetCode: 'ZC202612001', assetName: '五一大道022号杆', assetType: '灯杆', region: '芙蓉区', status: '在网' },
            { assetCode: 'ZC202612002', assetName: '芙蓉路108号杆LED路灯', assetType: '灯具', region: '芙蓉区', status: '在网' },
            { assetCode: 'ZC202612003', assetName: '湘江中路051号杆单灯控制器', assetType: '单灯控制器', region: '开福区', status: '待维修' },
            { assetCode: 'ZC202612004', assetName: '岳麓大道011号杆', assetType: '灯杆', region: '岳麓区', status: '在网' },
            { assetCode: 'ZC202612005', assetName: '解放西路007号杆LED路灯', assetType: '灯具', region: '天心区', status: '待维修' },
            { assetCode: 'ZC202612006', assetName: '人民东路026号杆集中控制器', assetType: '集控', region: '雨花区', status: '在网' },
            { assetCode: 'ZC202612007', assetName: '湘府东路019号杆配电柜', assetType: '配电柜', region: '天心区', status: '报废' },
            { assetCode: 'ZC202612008', assetName: '麓山南路036号杆环境传感器', assetType: '传感器', region: '岳麓区', status: '在网' }
          ]
        }
      )),
      leaf('告警与应急专题', '/twin/screen/emergency', screenSpec(
        '告警与应急专题',
        '专题大屏：呈现当前告警分级、类型、区域分布与恢复情况',
        'Bell',
        {
          filters: [
            filter('alarmLevel', '告警级别', 'select', ['一级告警', '二级告警', '三级告警']),
            filter('status', '告警状态', 'select', ['持续中', '已确认', '已恢复', '已归档']),
            REGION_FILTER
          ],
          stats: [
            stat('当前告警', '36', '条', 'danger', '含持续中与已确认'),
            stat('一级告警', '2', '条', 'danger', '弹窗加强提醒'),
            stat('二级告警', '11', '条', 'warning', '滚动展示 + 消息通知'),
            stat('三级告警', '23', '条', 'info', '滚动展示')
          ],
          charts: [
            chart('pie', '告警级别分布', ['一级告警', '二级告警', '三级告警'], [{ data: [2, 11, 23] }]),
            chart('bar', '各区告警数量（条）', REGIONS, [
              { name: '告警数', data: [6, 4, 8, 5, 3, 10] }
            ], { unit: '条' })
          ],
          columns: [
            col('alarmLevel', '告警级别', { options: ['一级告警', '二级告警', '三级告警'] }),
            col('alarmType', '类型', { options: ['设备掉电告警', '设备离线告警', '灯具调光异常', '漏电电流超限', '箱门异常开启', '电流越上限'] }),
            col('region', '区域', { pool: 'regions' }),
            col('status', '状态', { options: ['持续中', '已确认', '已恢复', '已归档'] }),
            col('occurredAt', '发生时间', { width: 160, time: true }),
            col('recoveredAt', '恢复时间', { width: 160, time: true })
          ],
          rows: [
            { alarmLevel: '一级告警', alarmType: '设备掉电告警', region: '岳麓区', status: '持续中', occurredAt: '2026-12-21 08:42:16', recoveredAt: '-' },
            { alarmLevel: '二级告警', alarmType: '设备离线告警', region: '芙蓉区', status: '已确认', occurredAt: '2026-12-21 09:05:32', recoveredAt: '-' },
            { alarmLevel: '二级告警', alarmType: '漏电电流超限', region: '开福区', status: '已恢复', occurredAt: '2026-12-21 07:18:45', recoveredAt: '2026-12-21 08:26:10' },
            { alarmLevel: '三级告警', alarmType: '灯具调光异常', region: '天心区', status: '已恢复', occurredAt: '2026-12-21 06:55:08', recoveredAt: '2026-12-21 07:32:41' },
            { alarmLevel: '三级告警', alarmType: '箱门异常开启', region: '雨花区', status: '已归档', occurredAt: '2026-12-20 22:14:27', recoveredAt: '2026-12-20 23:02:15' },
            { alarmLevel: '三级告警', alarmType: '电流越上限', region: '望城区', status: '已确认', occurredAt: '2026-12-21 09:21:50', recoveredAt: '-' }
          ]
        }
      )),
      leaf('公众服务专题', '/twin/screen/public', screenSpec(
        '公众服务专题',
        '专题大屏：呈现公众诉求上报量、办结率、满意度与各区诉求分布',
        'Service',
        {
          filters: [
            filter('demandType', '诉求类型', 'select', ['单灯不亮', '灯光扰民', '设施损坏', '线路安全隐患', '其他']),
            filter('status', '办理状态', 'select', ['待受理', '办理中', '已办结', '已回访'])
          ],
          stats: [
            stat('上报量', '1,842', '件', 'primary', '本月累计'),
            stat('办结率', '98.2', '%', 'success', '已办结 1,809 件'),
            stat('满意度', '96.8', '%', 'info', '回访满意 1,752 件'),
            stat('平均办结时长', '1.8', '天', 'warning', '较上月缩短 0.3 天')
          ],
          charts: [
            chart('pie', '诉求类型分布', ['单灯不亮', '灯光扰民', '设施损坏', '线路安全隐患', '其他'], [
              { data: [578, 412, 366, 248, 238] }
            ]),
            chart('bar', '各区诉求量（件）', REGIONS, [
              { name: '诉求量', data: [286, 264, 248, 232, 218, 194] }
            ], { unit: '件' })
          ],
          columns: [
            col('reportNo', '上报单号', { width: 140 }),
            col('location', '位置'),
            col('demandType', '类型', { options: ['单灯不亮', '灯光扰民', '设施损坏', '线路安全隐患', '其他'] }),
            col('status', '状态', { options: ['待受理', '办理中', '已办结', '已回访'] }),
            col('reportedAt', '上报时间', { width: 160, time: true })
          ],
          rows: [
            { reportNo: 'SS2026122101', location: '长沙市岳麓区麓山南路', demandType: '单灯不亮', status: '办理中', reportedAt: '2026-12-21 08:12:30' },
            { reportNo: 'SS2026122102', location: '长沙市芙蓉区五一大道', demandType: '灯光扰民', status: '已办结', reportedAt: '2026-12-21 07:46:12' },
            { reportNo: 'SS2026122103', location: '长沙市天心区湘府路', demandType: '设施损坏', status: '待受理', reportedAt: '2026-12-21 09:02:44' },
            { reportNo: 'SS2026122104', location: '长沙市开福区湘江中路', demandType: '线路安全隐患', status: '已回访', reportedAt: '2026-12-20 19:28:05' },
            { reportNo: 'SS2026122105', location: '长沙市雨花区人民东路', demandType: '单灯不亮', status: '已办结', reportedAt: '2026-12-20 20:15:36' },
            { reportNo: 'SS2026122106', location: '长沙市望城区先导路', demandType: '其他', status: '办理中', reportedAt: '2026-12-21 08:36:18' }
          ]
        }
      )),
      leaf('大屏版式配置', '/twin/screen/layout', {
        title: '大屏版式配置',
        desc: '管理统计决策大屏的版式模板、适用大屏、分辨率、分屏数与组件数量',
        icon: 'Grid',
        toolbar: ['新增版式', '保存'],
        filters: [
          filter('screen', '适用大屏', 'select', SCREENS),
          filter('status', '状态', 'select', ['启用', '停用']),
          filter('kw', '版式名称', 'input', null, { placeholder: '请输入版式名称' })
        ],
        columns: [
          col('layoutName', '版式名称'),
          col('screen', '适用大屏'),
          col('resolution', '分辨率', { width: 110 }),
          col('splitCount', '分屏数', { width: 86 }),
          col('componentCount', '组件数', { width: 86 }),
          col('status', '状态')
        ],
        actions: ['编辑', '详情', '预览', '发布', '停用', '删除'],
        form: [
          field('layoutName', '版式名称', 'input', true),
          field('screen', '适用大屏', 'select', true, SCREENS),
          field('resolution', '分辨率', 'select', true, ['1920×1080', '2560×1440', '3840×2160', '5760×1080', '11520×1080']),
          field('splitCount', '分屏数', 'number', true, null, { min: 1, max: 16 })
        ],
        rows: [
          { layoutName: '城市照明总览标准版', screen: '城市照明总览大屏', resolution: '5760×1080', splitCount: 3, componentCount: 18, status: '启用' },
          { layoutName: '亮灯运行专题版式', screen: '亮灯运行专题', resolution: '1920×1080', splitCount: 1, componentCount: 12, status: '启用' },
          { layoutName: '能耗监测专题版式', screen: '能耗监测专题', resolution: '1920×1080', splitCount: 1, componentCount: 11, status: '启用' },
          { layoutName: '运维处置专题版式', screen: '运维处置专题', resolution: '1920×1080', splitCount: 1, componentCount: 10, status: '启用' },
          { layoutName: '应急指挥融合版', screen: '告警与应急专题', resolution: '3840×2160', splitCount: 4, componentCount: 16, status: '停用' }
        ]
      }),
      leaf('多屏控制与权限', '/twin/screen/control', {
        title: '多屏控制与权限',
        desc: '管理各大屏的控制角色、可操作范围、投屏留痕与启用状态',
        icon: 'Lock',
        toolbar: ['新增投屏策略'],
        filters: [
          filter('screen', '大屏名称', 'select', SCREENS),
          filter('role', '控制角色', 'select', ['系统管理员', '值班调度员', '运维班组长', '片区运维员']),
          filter('status', '状态', 'select', ['启用', '停用'])
        ],
        columns: [
          col('screen', '大屏名称'),
          col('location', '所在位置'),
          col('role', '控制角色', { width: 110 }),
          col('scope', '可操作范围'),
          col('trace', '投屏留痕', { width: 90 }),
          col('status', '状态')
        ],
        actions: ['修改', '详情', '授权', '停用'],
        form: [
          field('screen', '大屏名称', 'select', true, SCREENS),
          field('location', '所在位置', 'select', true, ['城市照明控制中心', '市城管局指挥大厅', '岳麓片区值班室', '芙蓉片区值班室', '应急指挥车']),
          field('role', '控制角色', 'select', true, ['系统管理员', '值班调度员', '运维班组长', '片区运维员']),
          field('scope', '可操作范围', 'select', true, ['全部大屏与专题', '总览大屏与亮灯运行专题', '能耗监测专题与资产分布专题', '指定专题大屏'])
        ],
        rows: [
          { screen: '城市照明总览大屏', location: '城市照明控制中心', role: '值班调度员', scope: '查看与切换总览画面', trace: '开启', status: '启用' },
          { screen: '亮灯运行专题', location: '城市照明控制中心', role: '值班调度员', scope: '查看与切换专题画面', trace: '开启', status: '启用' },
          { screen: '能耗监测专题', location: '市城管局指挥大厅', role: '系统管理员', scope: '画面配置、指标切换与投屏', trace: '开启', status: '启用' },
          { screen: '运维处置专题', location: '岳麓片区值班室', role: '运维班组长', scope: '查看本片区专题画面', trace: '开启', status: '启用' },
          { screen: '告警与应急专题', location: '市城管局指挥大厅', role: '值班调度员', scope: '查看与告警确认联动', trace: '开启', status: '启用' },
          { screen: '公众服务专题', location: '芙蓉片区值班室', role: '片区运维员', scope: '仅查看本片区专题画面', trace: '关闭', status: '停用' }
        ]
      })
    ], 'Platform')
  ]
}
