/**
 * 数据中台与智能分析 系统菜单与页面配置
 * 分组一「运营大数据分析」：9 个分析专题 / 模型管理通用页；
 * 分组二「数据报表」：11 类标准报表 + 4 个报表管理通用页。
 * 全部为通用配置驱动页面（spec 字段见 src/modules/generic/GenericPage.vue）。
 */
import { col, filter, field, stat, chart, act, leaf, legacyLeaf, group } from './helpers.js'

const REGIONS = ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区']
const REGION_FILTER = filter('region', '区域', 'select', REGIONS, { placeholder: '请选择区域' })
const DATE_FILTER = filter('statDate', '统计日期', 'date')
const MONTH_OPTIONS = ['2026-12', '2026-11', '2026-10']
const MONTH_FILTER = filter('month', '统计月份', 'select', MONTH_OPTIONS)
const PERIOD_OPTIONS = ['最近7天', '最近30天', '本月', '本季度']
const DATES_7 = ['12-15', '12-16', '12-17', '12-18', '12-19', '12-20', '12-21']

/** 运营大数据分析专题页通用默认配置 */
const analysisSpec = (title, desc, icon, extra = {}) => ({
  title,
  desc,
  icon,
  headerActions: ['导出分析报告', '刷新'],
  actions: ['详情', '导出', '重新分析'],
  ...extra
})

/** 数据报表通用默认配置 */
const reportSpec = (title, desc, icon, extra = {}) => ({
  title,
  desc,
  icon,
  headerActions: ['导出报表'],
  actions: ['详情'],
  ...extra
})

export default {
  key: 'data',
  name: '数据中台与智能分析',
  short: '数据中台',
  icon: 'DataAnalysis',
  home: '/data/analysis/fault',
  groups: [
    // ───────────────────────── 运营大数据分析（9 页） ─────────────────────────
    group('运营大数据分析', [
      leaf('故障预测与根因分析', '/data/analysis/fault', analysisSpec(
        '故障预测与根因分析',
        '基于设备运行数据与历史工单预测灯具故障概率，定位故障根因并给出处置建议',
        'Warning',
        {
          filters: [
            REGION_FILTER,
            filter('faultType', '故障类型', 'select', ['光源衰变', '驱动电源故障', '线路接头氧化', '通信模块异常', '供电异常'])
          ],
          stats: [
            stat('高风险设备', '36', '台', 'danger', '7 日内故障概率 ≥ 80%'),
            stat('预测准确率', '92.6', '%', 'success', '近 30 天模型回测'),
            stat('待处置隐患', '18', '项', 'warning', '已派单 12 项'),
            stat('本月故障工单', '246', '单', 'primary', '同比 -12.4%')
          ],
          charts: [
            chart('bar', '近7日故障预测数量（台）', DATES_7, [
              { name: '预测故障', data: [32, 28, 35, 31, 38, 34, 36] },
              { name: '实际故障', data: [29, 26, 33, 30, 35, 32, 34] }
            ], { unit: '台' }),
            chart('pie', '故障根因构成', ['光源衰变', '驱动电源故障', '线路接头氧化', '通信模块异常', '供电异常'], [
              { data: [86, 64, 42, 31, 23] }
            ])
          ],
          columns: [
            col('deviceCode', '设备编号', { width: 140 }),
            col('deviceName', '设备名称', { pool: 'lamps' }),
            col('region', '区域', { pool: 'regions' }),
            col('road', '所在路段', { pool: 'roads' }),
            col('faultType', '故障类型', { options: ['光源衰变', '驱动电源故障', '线路接头氧化', '通信模块异常', '供电异常'] }),
            col('faultProb', '故障概率(%)'),
            col('riskLevel', '风险等级', { options: ['高风险', '中风险', '低风险'] }),
            col('predictedAt', '预测时间', { width: 160, time: true })
          ]
        }
      )),
      leaf('能耗预测与效能分析', '/data/analysis/energy', analysisSpec(
        '能耗预测与效能分析',
        '预测照明能耗走势并对比基准能耗，评估各区域用能效能与节能空间',
        'TrendCharts',
        {
          filters: [REGION_FILTER, filter('period', '统计周期', 'select', PERIOD_OPTIONS)],
          stats: [
            stat('本月照明能耗', '128.46', '万kWh', 'primary', '环比 -3.2%'),
            stat('预测下月能耗', '132.80', '万kWh', 'info', '模型预测偏差 ±2.1%'),
            stat('单位照度能耗', '0.42', 'kWh/lx', 'success', '优于基准值 8.6%'),
            stat('综合节电率', '11.3', '%', 'warning', '较基准能耗节约 16.4 万kWh')
          ],
          charts: [
            chart('line', '近7日能耗趋势（kWh）', DATES_7, [
              { name: '实际能耗', data: [4180, 4260, 4390, 4240, 4310, 4380, 4286] },
              { name: '预测能耗', data: [4220, 4290, 4340, 4290, 4330, 4360, 4310] }
            ], { unit: 'kWh' }),
            chart('bar', '各区本月能耗对比（万kWh）', REGIONS, [
              { name: '照明能耗', data: [26.4, 23.8, 21.2, 19.6, 20.4, 17.06] }
            ], { unit: '万kWh' })
          ],
          columns: [
            col('period', '统计周期', { options: PERIOD_OPTIONS, width: 110 }),
            col('region', '区域', { pool: 'regions' }),
            col('lightingEnergy', '照明能耗(kWh)'),
            col('predictEnergy', '预测能耗(kWh)'),
            col('deviation', '偏差率(%)'),
            col('lineLossRate', '线损率(%)'),
            col('saveRate', '节电率(%)'),
            col('rating', '效能评级', { options: ['优秀', '良好', '一般', '待提升'] })
          ],
          seed: {
            overrides: {
              lightingEnergy: [42860, 38620, 35240, 31860, 29640, 27420, 24860, 22180],
              predictEnergy: [43600, 39200, 35800, 32300, 30200, 27900, 25300, 22600],
              deviation: ['1.7%', '-1.5%', '2.3%', '-1.6%', '2.1%', '1.8%', '2.4%', '-1.8%'],
              lineLossRate: ['4.8%', '4.6%', '4.9%', '4.3%', '5.1%', '4.4%', '4.7%', '4.5%'],
              saveRate: ['11.8%', '10.6%', '12.4%', '11.2%', '9.8%', '12.1%', '10.9%', '11.6%']
            }
          }
        }
      )),
      leaf('线损定位分析', '/data/analysis/loss', analysisSpec(
        '线损定位分析',
        '按线路比对总表与分表电量，定位线损异常线路及疑似漏电、窃电区段',
        'DataLine',
        {
          filters: [REGION_FILTER, filter('lineName', '线路名称', 'input', null, { placeholder: '请输入线路名称' })],
          stats: [
            stat('综合线损率', '4.82', '%', 'warning', '高于考核阈值 4.5%'),
            stat('异常线路', '6', '条', 'danger', '疑似漏电或窃电'),
            stat('定位准确率', '89.4', '%', 'success', '经现场核查确认'),
            stat('本月追补电量', '12,860', 'kWh', 'primary', '折合电费约 8,600 元')
          ],
          charts: [
            chart('line', '近7日线损率趋势（%）', DATES_7, [
              { name: '综合线损率', data: [5.1, 4.9, 4.8, 4.7, 4.9, 4.85, 4.82] }
            ], { unit: '%' }),
            chart('bar', '各区线损率对比（%）', REGIONS, [
              { name: '线损率', data: [4.6, 4.3, 5.4, 4.7, 4.2, 5.8] }
            ], { unit: '%' })
          ],
          columns: [
            col('lineName', '线路名称', { pool: 'roads' }),
            col('region', '区域', { pool: 'regions' }),
            col('cabinet', '所属配电柜', { pool: 'cabinets' }),
            col('totalEnergy', '总表电量(kWh)'),
            col('lossEnergy', '线损电量(kWh)'),
            col('lossRate', '线损率(%)'),
            col('conclusion', '定位结论', { options: ['计量装置偏差', '线路漏电', '疑似窃电', '接头接触不良', '无异常'] }),
            col('status', '状态', { options: ['待核查', '核查中', '已治理', '已闭环'] })
          ],
          seed: {
            overrides: {
              totalEnergy: [128600, 112400, 98600, 89400, 102800, 86400, 74200, 65800],
              lossEnergy: [6820, 5480, 4260, 2320, 11180, 1030, 3460, 3120],
              lossRate: ['5.3%', '4.9%', '4.3%', '2.6%', '10.9%', '1.2%', '4.7%', '4.7%']
            }
          }
        }
      )),
      leaf('资产寿命与风险预警', '/data/analysis/asset-life', analysisSpec(
        '资产寿命与风险预警',
        '结合资产投运年限、故障率与维修成本评估剩余寿命，提前预警高风险资产',
        'Box',
        {
          filters: [REGION_FILTER, filter('assetType', '资产类别', 'select', ['灯杆', '灯具', '单灯控制器', '集控', '配电柜', '传感器'])],
          stats: [
            stat('纳管资产', '251,860', '台', 'primary', '覆盖灯杆、灯具、集控、配电柜'),
            stat('临期资产', '3,860', '台', 'warning', '剩余寿命不足 1 年'),
            stat('高风险资产', '286', '台', 'danger', '故障率高于均值 3 倍'),
            stat('预计更新费用', '1,860', '万元', 'info', '三年滚动更新计划')
          ],
          charts: [
            chart('bar', '各类资产风险数量（台）', ['灯杆', '灯具', '单灯控制器', '集控', '配电柜', '传感器'], [
              { name: '高风险', data: [36, 128, 68, 18, 12, 24] },
              { name: '临期资产', data: [420, 1860, 980, 160, 120, 320] }
            ], { unit: '台' }),
            chart('pie', '风险等级构成', ['高风险', '中风险', '低风险'], [{ data: [286, 3580, 247994] }])
          ],
          columns: [
            col('assetCode', '资产编码', { width: 140 }),
            col('assetName', '资产名称', { pool: 'polls' }),
            col('assetType', '资产类别', { options: ['灯杆', '灯具', '单灯控制器', '集控', '配电柜', '传感器'] }),
            col('region', '区域', { pool: 'regions' }),
            col('installDate', '投运日期', { width: 120 }),
            col('remainLife', '剩余寿命(年)'),
            col('riskLevel', '风险等级', { options: ['高风险', '中风险', '低风险'] }),
            col('suggestion', '建议措施')
          ],
          seed: {
            overrides: {
              installDate: ['2016-05-12', '2017-08-20', '2015-11-03', '2018-03-16', '2014-09-28', '2017-06-11', '2016-12-05', '2019-04-22']
            }
          }
        }
      )),
      leaf('亮灯率与在线率分析', '/data/analysis/lighting-rate', analysisSpec(
        '亮灯率与在线率分析',
        '按区域与路段分析亮灯率、设备在线率变化趋势，识别低于考核标准的区域',
        'Monitor',
        {
          filters: [REGION_FILTER, DATE_FILTER],
          stats: [
            stat('今日全市亮灯率', '99.12', '%', 'success', '计划 250,140 · 实际 248,420'),
            stat('设备在线率', '98.63', '%', 'primary', '在线 248,420 / 251,860'),
            stat('低于考核值区域', '1', '个', 'warning', '望城区 98.7%'),
            stat('近30天平均亮灯率', '99.05', '%', 'info', '同比 +0.42 个百分点')
          ],
          charts: [
            chart('line', '近7日亮灯率与在线率趋势（%）', DATES_7, [
              { name: '亮灯率', data: [99.1, 99.0, 98.9, 99.2, 99.3, 99.1, 99.12] },
              { name: '在线率', data: [98.6, 98.7, 98.5, 98.8, 98.9, 98.7, 98.63] }
            ], { unit: '%' }),
            chart('bar', '各区亮灯率对比（%）', REGIONS, [
              { name: '亮灯率', data: [99.3, 99.5, 98.9, 99.1, 99.4, 98.7] }
            ], { unit: '%' })
          ],
          columns: [
            col('statDate', '统计日期', { width: 110 }),
            col('region', '区域', { pool: 'regions' }),
            col('road', '路段', { pool: 'roads' }),
            col('deviceTotal', '设备总数(台)'),
            col('litCount', '亮灯数(台)'),
            col('rate', '亮灯率(%)'),
            col('onlineRate', '在线率(%)'),
            col('assess', '考核结论', { options: ['优秀', '达标', '未达标'] })
          ],
          rows: [
            { statDate: '2026-12-21', region: '岳麓区', road: '麓山南路', deviceTotal: 12860, litCount: 12770, rate: '99.3%', onlineRate: '98.9%', assess: '优秀' },
            { statDate: '2026-12-21', region: '芙蓉区', road: '五一大道', deviceTotal: 9820, litCount: 9770, rate: '99.5%', onlineRate: '99.1%', assess: '优秀' },
            { statDate: '2026-12-21', region: '天心区', road: '湘府东路', deviceTotal: 8640, litCount: 8545, rate: '98.9%', onlineRate: '98.4%', assess: '达标' },
            { statDate: '2026-12-21', region: '开福区', road: '湘江中路', deviceTotal: 7820, litCount: 7745, rate: '99.1%', onlineRate: '98.7%', assess: '达标' },
            { statDate: '2026-12-21', region: '雨花区', road: '人民东路', deviceTotal: 8140, litCount: 8092, rate: '99.4%', onlineRate: '99.2%', assess: '优秀' },
            { statDate: '2026-12-21', region: '望城区', road: '先导路', deviceTotal: 6920, litCount: 6830, rate: '98.7%', onlineRate: '97.8%', assess: '达标' }
          ]
        }
      )),
      leaf('工单与运维效能分析', '/data/analysis/workorder', analysisSpec(
        '工单与运维效能分析',
        '分析巡检、维修、抢修等运维工单的响应效率、办结情况与班组绩效',
        'Tickets',
        {
          filters: [REGION_FILTER, filter('period', '统计周期', 'select', PERIOD_OPTIONS)],
          stats: [
            stat('本月工单总量', '1,286', '单', 'primary', '同比增长 6.8%'),
            stat('按期办结率', '96.4', '%', 'success', '按期办结 1,240 单'),
            stat('平均修复时长', '3.6', '小时', 'info', '较上月缩短 0.5 小时'),
            stat('超时工单', '46', '单', 'warning', '主要集中在抢修类')
          ],
          charts: [
            chart('bar', '近7日工单量趋势（单）', DATES_7, [
              { name: '新增工单', data: [42, 48, 45, 52, 49, 55, 48] },
              { name: '办结工单', data: [40, 46, 43, 50, 47, 53, 46] }
            ], { unit: '单' }),
            chart('pie', '工单类型分布', ['巡检', '维修', '抢修', '保养', '改造'], [{ data: [520, 386, 186, 102, 54] }])
          ],
          columns: [
            col('period', '统计周期', { options: PERIOD_OPTIONS, width: 110 }),
            col('region', '区域', { pool: 'regions' }),
            col('team', '班组', { pool: 'teams' }),
            col('total', '工单总数(单)'),
            col('onTimeRate', '按期办结率(%)'),
            col('avgFix', '平均修复时长(小时)'),
            col('overdue', '超时工单数(单)'),
            col('rating', '效能评级', { options: ['优秀', '良好', '一般', '待提升'] })
          ],
          seed: {
            overrides: {
              total: [186, 142, 128, 156, 134, 118, 164, 128],
              onTimeRate: ['97.8%', '95.6%', '96.9%', '94.2%', '98.1%', '93.5%', '97.2%', '96.4%'],
              avgFix: ['3.2', '4.1', '2.8', '3.6', '3.9', '4.4', '3.1', '3.3']
            }
          }
        }
      )),
      leaf('用电异常与窃电分析', '/data/analysis/electric-theft', analysisSpec(
        '用电异常与窃电分析',
        '基于电压电流曲线与夜间负荷特征识别异常用电，辅助核查窃电与计量故障',
        'Lock',
        {
          filters: [REGION_FILTER, filter('abnormalType', '异常类型', 'select', ['窃电嫌疑', '计量故障', '表计失准', '私接乱拉'])],
          stats: [
            stat('疑似窃电点位', '12', '处', 'danger', '已现场核实 5 处'),
            stat('异常用电线路', '8', '条', 'warning', '夜间负荷异常 6 条'),
            stat('追补电量', '12,860', 'kWh', 'primary', '折合电费约 8,600 元'),
            stat('识别准确率', '88.6', '%', 'success', '人工复核后确认')
          ],
          charts: [
            chart('pie', '异常类型构成', ['窃电嫌疑', '计量故障', '表计失准', '私接乱拉'], [{ data: [12, 26, 18, 9] }]),
            chart('bar', '近7日异常告警数量（条）', DATES_7, [
              { name: '异常告警', data: [8, 6, 11, 7, 9, 12, 6] }
            ], { unit: '条' })
          ],
          columns: [
            col('abnormalNo', '异常编号', { width: 140 }),
            col('pointName', '点位名称', { pool: 'polls' }),
            col('region', '区域', { pool: 'regions' }),
            col('abnormalType', '异常类型', { options: ['窃电嫌疑', '计量故障', '表计失准', '私接乱拉'] }),
            col('occurredAt', '发生时间', { width: 160, time: true }),
            col('confidence', '置信度(%)'),
            col('verifyStatus', '核实状态', { options: ['待核实', '核实中', '已核实', '已排除'] }),
            col('measure', '处置措施')
          ],
          seed: {
            overrides: {
              confidence: ['92.6%', '88.4%', '95.1%', '81.3%', '90.7%', '86.2%', '93.8%', '84.5%']
            }
          }
        }
      )),
      leaf('公众诉求热点分析', '/data/analysis/public-demand', analysisSpec(
        '公众诉求热点分析',
        '汇总 12345 热线、移动端等公众诉求，分析热点类型、区域分布与办结满意度',
        'ChatDotRound',
        {
          filters: [REGION_FILTER, filter('hotType', '热点诉求类型', 'select', ['单灯不亮', '灯光扰民', '设施损坏', '线路安全隐患', '其他'])],
          stats: [
            stat('本月诉求总量', '1,842', '件', 'primary', '12345 热线占比 68%'),
            stat('办结率', '98.2', '%', 'success', '已办结 1,809 件'),
            stat('满意度', '96.8', '%', 'info', '回访满意 1,752 件'),
            stat('热点诉求', '单灯不亮', '', 'warning', '占比 31.4%')
          ],
          charts: [
            chart('bar', '各区诉求量分布（件）', REGIONS, [
              { name: '诉求量', data: [286, 264, 248, 232, 218, 194] }
            ], { unit: '件' }),
            chart('pie', '诉求类型构成', ['单灯不亮', '灯光扰民', '设施损坏', '线路安全隐患', '其他'], [{ data: [578, 412, 366, 248, 238] }])
          ],
          columns: [
            col('period', '统计周期', { options: PERIOD_OPTIONS, width: 110 }),
            col('region', '区域', { pool: 'regions' }),
            col('total', '诉求总量(件)'),
            col('doneRate', '办结率(%)'),
            col('satisfaction', '满意度(%)'),
            col('hotType', '热点诉求类型', { options: ['单灯不亮', '灯光扰民', '设施损坏', '线路安全隐患', '其他'] }),
            col('avgDays', '平均办结时长(天)'),
            col('team', '责任班组', { pool: 'teams' })
          ],
          seed: {
            overrides: {
              total: [286, 264, 248, 232, 218, 194, 186, 172],
              doneRate: ['98.6%', '98.9%', '97.8%', '98.4%', '99.1%', '98.2%', '98.7%', '98.5%'],
              satisfaction: ['96.8%', '97.2%', '95.9%', '96.4%', '97.5%', '96.1%', '96.9%', '96.6%'],
              avgDays: ['1.6', '1.8', '2.1', '1.9', '1.7', '2.2', '1.8', '1.9']
            }
          }
        }
      )),
      leaf('分析模型管理', '/data/analysis/models', analysisSpec(
        '分析模型管理',
        '维护故障预测、能耗预测、线损定位等分析模型的算法、准确率与训练发布状态',
        'SetUp',
        {
          headerActions: ['刷新'],
          toolbar: ['新增模型', '训练', '删除'],
          stats: [
            stat('模型总数', '12', '个', 'primary', '覆盖 6 类分析场景'),
            stat('已发布', '9', '个', 'success', '线上运行中'),
            stat('平均准确率', '91.8', '%', 'info', '近 30 天回测均值'),
            stat('本月训练', '24', '次', 'warning', '全部训练成功')
          ],
          filters: [
            filter('modelType', '模型类型', 'select', ['故障预测', '能耗预测', '线损定位', '资产寿命', '工单派单', '诉求热点']),
            filter('status', '状态', 'select', ['已发布', '草稿', '训练中', '已停用']),
            filter('kw', '模型名称', 'input', null, { placeholder: '请输入模型名称' })
          ],
          columns: [
            col('modelName', '模型名称'),
            col('modelType', '模型类型', { options: ['故障预测', '能耗预测', '线损定位', '资产寿命', '工单派单', '诉求热点'] }),
            col('algorithm', '算法', { options: ['XGBoost', 'LSTM', '随机森林', '孤立森林', 'K-Means', 'ARIMA'] }),
            col('accuracy', '准确率(%)'),
            col('lastTrainAt', '最近训练时间', { width: 160, time: true }),
            col('status', '状态')
          ],
          actions: ['详情', '修改', '训练', '发布', '停用', '删除'],
          form: [
            field('modelName', '模型名称', 'input', true),
            field('modelType', '模型类型', 'select', true, ['故障预测', '能耗预测', '线损定位', '资产寿命', '工单派单', '诉求热点']),
            field('algorithm', '算法', 'select', true, ['XGBoost', 'LSTM', '随机森林', '孤立森林', 'K-Means', 'ARIMA']),
            field('accuracy', '准确率(%)', 'number', false, null, { min: 0, max: 100 }),
            field('remark', '模型说明', 'textarea')
          ],
          seed: {
            count: 8,
            overrides: {
              accuracy: ['92.6%', '89.4%', '88.6%', '85.2%', '93.1%', '90.8%', '91.4%', '87.9%']
            }
          }
        }
      ))
    ], 'DataAnalysis'),

    // ───────────────────────── 数据报表（11 类标准报表 + 4 个管理页 = 15 页） ─────────────────────────
    group('数据报表', [
      leaf('亮灯运行日报', '/data/report/lighting-daily', reportSpec(
        '亮灯运行日报',
        '按日汇总全市功能照明亮灯率、在线率、告警与工单处置情况，支撑每日运行调度',
        'Sunny',
        {
          filters: [DATE_FILTER, REGION_FILTER],
          stats: [
            stat('全市亮灯率', '99.12', '%', 'success', '计划 250,140 · 实际 248,420'),
            stat('设备在线率', '98.63', '%', 'primary', '在线 248,420 / 251,860'),
            stat('今日告警数', '36', '条', 'warning', '一级 2 · 二级 11 · 三级 23'),
            stat('今日工单数', '48', '单', 'info', '已办结 41 单')
          ],
          charts: [
            chart('bar', '各区亮灯率对比（%）', REGIONS, [
              { name: '亮灯率', data: [99.3, 99.5, 98.9, 99.1, 99.4, 98.7] }
            ], { unit: '%' })
          ],
          columns: [
            col('statDate', '统计日期', { width: 110 }),
            col('region', '区域', { pool: 'regions' }),
            col('rate', '亮灯率(%)'),
            col('onlineRate', '在线率(%)'),
            col('alarmCount', '告警数(条)'),
            col('workOrderCount', '工单数(单)'),
            col('assess', '考核结论', { options: ['优秀', '达标', '待提升'] })
          ],
          rows: [
            { statDate: '2026-12-21', region: '岳麓区', rate: '99.3%', onlineRate: '98.9%', alarmCount: 6, workOrderCount: 9, assess: '优秀' },
            { statDate: '2026-12-21', region: '芙蓉区', rate: '99.5%', onlineRate: '99.1%', alarmCount: 4, workOrderCount: 6, assess: '优秀' },
            { statDate: '2026-12-21', region: '天心区', rate: '98.9%', onlineRate: '98.4%', alarmCount: 8, workOrderCount: 11, assess: '达标' },
            { statDate: '2026-12-21', region: '开福区', rate: '99.1%', onlineRate: '98.7%', alarmCount: 5, workOrderCount: 8, assess: '达标' },
            { statDate: '2026-12-21', region: '雨花区', rate: '99.4%', onlineRate: '99.2%', alarmCount: 3, workOrderCount: 5, assess: '优秀' },
            { statDate: '2026-12-21', region: '望城区', rate: '98.7%', onlineRate: '97.8%', alarmCount: 10, workOrderCount: 9, assess: '待提升' }
          ]
        }
      )),
      leaf('故障处置周报', '/data/report/fault-weekly', reportSpec(
        '故障处置周报',
        '按周统计故障工单的发现、派单、闭环情况，分析高发故障类型与超时原因',
        'Warning',
        {
          filters: [
            filter('week', '统计周期', 'select', ['2026-W51', '2026-W50', '2026-W49', '2026-W48']),
            REGION_FILTER
          ],
          stats: [
            stat('本周故障工单', '186', '单', 'primary', '较上周 -8.4%'),
            stat('已闭环', '178', '单', 'success', '闭环率 95.7%'),
            stat('平均处置时长', '4.2', '小时', 'info', '较上周缩短 0.6 小时'),
            stat('超时工单', '8', '单', 'warning', '已约谈责任班组')
          ],
          charts: [
            chart('pie', '故障类型分布', ['光源衰变', '驱动电源故障', '线路接头氧化', '通信模块异常', '供电异常'], [
              { data: [68, 52, 31, 21, 14] }
            ])
          ],
          columns: [
            col('week', '统计周期', { options: ['2026-W51', '2026-W50', '2026-W49', '2026-W48'], width: 110 }),
            col('region', '区域', { pool: 'regions' }),
            col('faultCount', '故障工单数(单)'),
            col('closeRate', '闭环率(%)'),
            col('avgHours', '平均处置时长(小时)'),
            col('overdue', '超时工单数(单)'),
            col('team', '责任班组', { pool: 'teams' })
          ],
          seed: {
            overrides: {
              faultCount: [186, 172, 158, 148, 136, 124, 118, 109],
              closeRate: ['95.7%', '96.2%', '94.8%', '95.1%', '97.3%', '93.6%', '96.4%', '95.9%'],
              avgHours: ['4.2', '3.8', '4.6', '5.1', '3.6', '4.0', '3.3', '3.9']
            }
          }
        }
      )),
      leaf('资产盘点月报', '/data/report/asset-monthly', reportSpec(
        '资产盘点月报',
        '按月汇总路灯资产总量、新增、在网、待维修与报废情况，输出资产盘点结论',
        'Box',
        {
          filters: [MONTH_FILTER, REGION_FILTER],
          stats: [
            stat('资产总数', '251,860', '台', 'primary', '灯杆/灯具/集控/配电柜'),
            stat('本月新增', '1,286', '台', 'success', '新建及改造项目入库'),
            stat('待维修', '186', '台', 'warning', '已派单 152 台'),
            stat('本月报废', '42', '台', 'danger', '已达报废年限')
          ],
          charts: [
            chart('bar', '各区资产总量（台）', REGIONS, [
              { name: '资产总量', data: [52000, 46000, 41000, 38000, 36000, 38860] }
            ], { unit: '台' })
          ],
          columns: [
            col('month', '统计月份', { options: MONTH_OPTIONS, width: 100 }),
            col('region', '区域', { pool: 'regions' }),
            col('total', '资产总数(台)'),
            col('online', '在网资产数(台)'),
            col('repair', '待维修数(台)'),
            col('scrap', '报废数(台)'),
            col('conclusion', '盘点结论', { options: ['账实相符', '部分差异', '待复盘'] })
          ],
          seed: {
            overrides: {
              total: [52000, 46000, 41000, 38000, 36000, 38860, 50000, 45000],
              online: [51320, 45410, 40460, 37480, 35520, 38230, 49340, 44360],
              repair: [42, 36, 28, 24, 20, 36, 40, 34],
              scrap: [8, 6, 12, 4, 6, 6, 5, 4]
            }
          }
        }
      )),
      leaf('能耗结算月报', '/data/report/energy-monthly', reportSpec(
        '能耗结算月报',
        '按月汇总照明与非照明能耗、线损及电费结算情况，作为能耗双控考核依据',
        'TrendCharts',
        {
          filters: [MONTH_FILTER, REGION_FILTER],
          stats: [
            stat('本月总能耗', '128.46', '万kWh', 'primary', '环比 -3.2%'),
            stat('本月电费', '98.62', '万元', 'info', '含峰谷分时电费'),
            stat('节电量', '16.40', '万kWh', 'success', '节电率 11.3%'),
            stat('综合线损率', '4.82', '%', 'warning', '高于考核阈值 4.5%')
          ],
          charts: [
            chart('line', '近6个月能耗趋势（万kWh）', ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'], [
              { name: '照明能耗', data: [136.2, 138.5, 134.1, 131.8, 132.7, 128.46] }
            ], { unit: '万kWh' })
          ],
          columns: [
            col('month', '统计月份', { options: MONTH_OPTIONS, width: 100 }),
            col('region', '区域', { pool: 'regions' }),
            col('lightingEnergy', '照明能耗(kWh)'),
            col('nonLighting', '非照明能耗(kWh)'),
            col('lossEnergy', '线损电量(kWh)'),
            col('lossRate', '线损率(%)'),
            col('amount', '电费金额(元)', { money: true }),
            col('saveRate', '节电率(%)')
          ],
          seed: {
            overrides: {
              lightingEnergy: [264000, 238000, 212000, 196000, 204000, 170600, 252000, 226000],
              nonLighting: [18600, 17200, 15800, 14200, 15100, 12400, 17800, 16400],
              lossEnergy: [12860, 10860, 9860, 8640, 10240, 7620, 11640, 10240],
              lossRate: ['4.8%', '4.6%', '4.9%', '4.3%', '5.1%', '4.4%', '4.7%', '4.5%'],
              saveRate: ['11.8%', '10.6%', '12.4%', '11.2%', '9.8%', '12.1%', '10.9%', '11.6%']
            }
          }
        }
      )),
      leaf('公众服务月报', '/data/report/public-monthly', reportSpec(
        '公众服务月报',
        '按月汇总 12345 热线、移动端等渠道公众诉求的受理、办结与满意度情况',
        'Service',
        {
          filters: [
            MONTH_FILTER,
            REGION_FILTER,
            filter('channel', '诉求渠道', 'select', ['12345热线', '移动端', '平台工单', '短信'])
          ],
          stats: [
            stat('本月诉求总量', '1,842', '件', 'primary', '环比 +4.6%'),
            stat('办结率', '98.2', '%', 'success', '已办结 1,809 件'),
            stat('满意度', '96.8', '%', 'info', '回访满意 1,752 件'),
            stat('平均办结时长', '1.8', '天', 'warning', '较上月缩短 0.3 天')
          ],
          charts: [
            chart('pie', '诉求类型构成', ['单灯不亮', '灯光扰民', '设施损坏', '线路安全隐患', '其他'], [
              { data: [578, 412, 366, 248, 238] }
            ])
          ],
          columns: [
            col('month', '统计月份', { options: MONTH_OPTIONS, width: 100 }),
            col('region', '区域', { pool: 'regions' }),
            col('total', '诉求总量(件)'),
            col('doneRate', '办结率(%)'),
            col('satisfaction', '满意度(%)'),
            col('avgDays', '平均办结时长(天)'),
            col('channel', '主要渠道', { options: ['12345热线', '移动端', '平台工单', '短信'] }),
            col('hotType', '热点诉求类型', { options: ['单灯不亮', '灯光扰民', '设施损坏', '线路安全隐患', '其他'] })
          ],
          seed: {
            overrides: {
              total: [286, 264, 248, 232, 218, 194, 278, 256],
              doneRate: ['98.6%', '98.9%', '97.8%', '98.4%', '99.1%', '98.2%', '98.7%', '98.5%'],
              satisfaction: ['96.8%', '97.2%', '95.9%', '96.4%', '97.5%', '96.1%', '96.9%', '96.6%'],
              avgDays: ['1.6', '1.8', '2.1', '1.9', '1.7', '2.2', '1.8', '1.9']
            }
          }
        }
      )),
      leaf('年度考核报表', '/data/report/annual-assessment', reportSpec(
        '年度考核报表',
        '按年度汇总亮灯率、在线率、工单办结率与公众满意度等考核指标及综合得分',
        'Trophy',
        {
          filters: [
            filter('year', '考核年度', 'select', ['2026', '2025', '2024']),
            REGION_FILTER
          ],
          stats: [
            stat('年度综合得分', '96.4', '分', 'success', '考核等级：优秀'),
            stat('平均亮灯率', '99.05', '%', 'primary', '高于考核标准 0.55 个百分点'),
            stat('平均在线率', '98.63', '%', 'info', '高于考核标准 1.63 个百分点'),
            stat('年度工单办结率', '96.4', '%', 'warning', '按期办结 14,860 单')
          ],
          charts: [
            chart('bar', '各区年度综合得分（分）', REGIONS, [
              { name: '综合得分', data: [97.2, 96.8, 95.6, 96.1, 97.5, 95.3] }
            ], { unit: '分' })
          ],
          columns: [
            col('year', '考核年度', { options: ['2026', '2025', '2024'], width: 100 }),
            col('region', '区域', { pool: 'regions' }),
            col('score', '综合考核得分(分)'),
            col('rate', '亮灯率(%)'),
            col('onlineRate', '在线率(%)'),
            col('onTimeRate', '工单办结率(%)'),
            col('satisfaction', '公众满意度(%)'),
            col('grade', '考核等级', { options: ['优秀', '良好', '合格'] })
          ],
          seed: {
            overrides: {
              score: ['97.2', '96.8', '95.6', '96.1', '97.5', '95.3', '96.4', '96.0'],
              rate: ['99.3%', '99.5%', '98.9%', '99.1%', '99.4%', '98.7%', '99.2%', '99.0%'],
              onlineRate: ['98.9%', '99.1%', '98.4%', '98.7%', '99.2%', '97.8%', '98.7%', '98.6%'],
              onTimeRate: ['97.2%', '96.8%', '95.6%', '96.1%', '97.5%', '95.3%', '96.4%', '96.0%'],
              satisfaction: ['96.8%', '97.2%', '95.9%', '96.4%', '97.5%', '96.1%', '96.9%', '96.6%']
            }
          }
        }
      )),
      leaf('运维工单月报', '/data/report/workorder-monthly', reportSpec(
        '运维工单月报',
        '按月统计巡检、维修、抢修等运维工单数量、办结效率与超时情况',
        'Tickets',
        {
          filters: [MONTH_FILTER, REGION_FILTER],
          stats: [
            stat('本月工单总量', '1,286', '单', 'primary', '环比 +2.1%'),
            stat('按期办结率', '96.4', '%', 'success', '按期办结 1,240 单'),
            stat('平均修复时长', '3.6', '小时', 'info', '较上月缩短 0.5 小时'),
            stat('超时工单', '46', '单', 'warning', '主要集中在抢修类')
          ],
          charts: [
            chart('bar', '各类型工单量（单）', ['巡检', '维修', '抢修', '保养', '改造', '验收'], [
              { name: '工单量', data: [520, 386, 186, 102, 54, 38] }
            ], { unit: '单' })
          ],
          columns: [
            col('month', '统计月份', { options: MONTH_OPTIONS, width: 100 }),
            col('region', '区域', { pool: 'regions' }),
            col('total', '工单总量(单)'),
            col('onTimeRate', '按期办结率(%)'),
            col('avgFix', '平均修复时长(小时)'),
            col('overdue', '超时工单数(单)'),
            col('team', '责任班组', { pool: 'teams' }),
            col('grade', '考核结论', { options: ['优秀', '良好', '合格'] })
          ],
          seed: {
            overrides: {
              total: [236, 208, 186, 164, 152, 138, 116, 106],
              onTimeRate: ['97.8%', '96.4%', '95.2%', '96.8%', '97.1%', '94.6%', '96.9%', '95.8%'],
              avgFix: ['3.2', '3.6', '4.1', '2.9', '3.4', '4.4', '3.1', '3.8'],
              overdue: [6, 8, 12, 7, 6, 14, 8, 9]
            }
          }
        }
      )),
      leaf('线损分析月报', '/data/report/loss-monthly', reportSpec(
        '线损分析月报',
        '按月分析总表与分表电量线损率、异常线路及降损治理措施落实情况',
        'Connection',
        {
          filters: [MONTH_FILTER, REGION_FILTER],
          stats: [
            stat('综合线损率', '4.82', '%', 'warning', '高于考核阈值 4.5%'),
            stat('线损电量', '6.18', '万kWh', 'danger', '折合电费约 4.3 万元'),
            stat('异常线路', '6', '条', 'info', '已列入治理清单'),
            stat('本月降损电量', '1.86', '万kWh', 'success', '较上月下降 0.36 个百分点')
          ],
          charts: [
            chart('line', '近6个月线损率趋势（%）', ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'], [
              { name: '线损率', data: [5.12, 4.96, 4.88, 4.74, 4.92, 4.82] }
            ], { unit: '%' })
          ],
          columns: [
            col('month', '统计月份', { options: MONTH_OPTIONS, width: 100 }),
            col('region', '区域', { pool: 'regions' }),
            col('totalEnergy', '总表电量(kWh)'),
            col('lossEnergy', '线损电量(kWh)'),
            col('lossRate', '线损率(%)'),
            col('abnormalLines', '异常线路数(条)'),
            col('governStatus', '治理状态', { options: ['已治理', '治理中', '待治理'] })
          ],
          seed: {
            overrides: {
              totalEnergy: [264000, 238000, 212000, 196000, 204000, 170600, 252000, 226000],
              lossEnergy: [12860, 10860, 9860, 8640, 10240, 7620, 11640, 10240],
              lossRate: ['4.8%', '4.6%', '4.9%', '4.3%', '5.1%', '4.4%', '4.7%', '4.5%']
            }
          }
        }
      )),
      leaf('电费台账月报', '/data/report/bill-monthly', reportSpec(
        '电费台账月报',
        '按月汇总电费账单抄表电量、峰谷构成、电费支出与对账差异情况',
        'Wallet',
        {
          filters: [filter('month', '账期', 'select', MONTH_OPTIONS), REGION_FILTER],
          stats: [
            stat('本月电费支出', '98.62', '万元', 'primary', '含峰谷分时电费'),
            stat('峰段电量', '42.36', '万kWh', 'warning', '峰段占比 33.0%'),
            stat('谷段电量', '58.24', '万kWh', 'success', '谷段占比 45.3%'),
            stat('对账差异金额', '0.14', '万元', 'danger', '差异率 0.14%')
          ],
          charts: [
            chart('bar', '峰谷电量构成（万kWh）', ['峰段', '平段', '谷段'], [
              { name: '电量', data: [42.36, 27.86, 58.24] }
            ], { unit: '万kWh' })
          ],
          columns: [
            col('month', '账期', { options: MONTH_OPTIONS, width: 100 }),
            col('region', '区域', { pool: 'regions' }),
            col('peak', '峰段电量(kWh)'),
            col('valley', '谷段电量(kWh)'),
            col('amount', '电费金额(元)', { money: true }),
            col('reconcileResult', '对账结果', { options: ['一致', '有差异', '待对账'] }),
            col('diffDesc', '差异说明')
          ],
          seed: {
            overrides: {
              peak: [86400, 77200, 69800, 64200, 66800, 55600, 82800, 74200],
              valley: [118600, 106800, 96400, 89200, 92400, 76800, 112600, 101200],
              amount: [182600.5, 162400.8, 146800.2, 134600.4, 140200.6, 116800.3, 172600.5, 154800.2]
            }
          }
        }
      )),
      leaf('设备在线率报表', '/data/report/online-rate', reportSpec(
        '设备在线率报表',
        '统计各类终端设备在线率、离线时长与异常设备分布，支撑通信质量分析',
        'Monitor',
        {
          filters: [
            DATE_FILTER,
            REGION_FILTER,
            filter('deviceType', '设备类型', 'select', ['单灯控制器', '集中控制器', '配电柜', '传感器'])
          ],
          stats: [
            stat('设备总数', '251,860', '台', 'primary', '覆盖 5 类终端'),
            stat('在线设备', '248,420', '台', 'success', '在线率 98.63%'),
            stat('离线设备', '3,440', '台', 'warning', '超 30 分钟未心跳'),
            stat('平均离线时长', '2.4', '小时', 'info', '较上月缩短 0.4 小时')
          ],
          charts: [
            chart('line', '近7日在线率趋势（%）', DATES_7, [
              { name: '在线率', data: [98.6, 98.7, 98.5, 98.8, 98.9, 98.7, 98.63] }
            ], { unit: '%' })
          ],
          columns: [
            col('statDate', '统计日期', { width: 110 }),
            col('region', '区域', { pool: 'regions' }),
            col('deviceType', '设备类型', { options: ['单灯控制器', '集中控制器', '配电柜', '传感器'] }),
            col('deviceTotal', '设备总数(台)'),
            col('onlineRate', '在线率(%)'),
            col('abnormal', '异常设备数(台)'),
            col('offlineHours', '离线时长(小时)')
          ],
          seed: {
            overrides: {
              deviceTotal: [12860, 9820, 8640, 7820, 8140, 6920, 11800, 9260],
              onlineRate: ['98.9%', '99.1%', '98.4%', '98.7%', '99.2%', '97.8%', '98.7%', '98.6%'],
              abnormal: [12, 9, 16, 11, 8, 18, 14, 12],
              offlineHours: ['1.8', '2.1', '3.2', '2.4', '1.6', '3.6', '2.2', '2.0']
            }
          }
        }
      )),
      leaf('应急事件报表', '/data/report/emergency', reportSpec(
        '应急事件报表',
        '汇总台风、暴雨、大面积停电等应急事件的响应、处置恢复与影响范围',
        'Bell',
        {
          filters: [
            filter('period', '统计周期', 'select', ['本周', '本月', '本季度', '本年度']),
            REGION_FILTER
          ],
          stats: [
            stat('应急事件总数', '12', '起', 'primary', '本年度累计'),
            stat('已处置完成', '12', '起', 'success', '处置率 100%'),
            stat('平均响应时长', '18', '分钟', 'info', '满足 30 分钟响应要求'),
            stat('平均恢复时长', '2.6', '小时', 'warning', '较去年缩短 0.8 小时')
          ],
          charts: [
            chart('bar', '各类应急事件数量（起）', ['台风', '暴雨', '大面积停电', '设备火灾', '外力破坏'], [
              { name: '事件数', data: [3, 4, 2, 1, 2] }
            ], { unit: '起' })
          ],
          columns: [
            col('period', '统计周期', { options: ['本周', '本月', '本季度', '本年度'], width: 100 }),
            col('eventType', '事件类型', { options: ['台风', '暴雨', '大面积停电', '设备火灾', '外力破坏'] }),
            col('region', '区域', { pool: 'regions' }),
            col('occurredAt', '发生时间', { width: 160, time: true }),
            col('responseMin', '响应时长(分钟)'),
            col('recoverHour', '处置恢复时长(小时)'),
            col('affected', '影响设备数(台)'),
            col('status', '处置状态', { options: ['处置中', '已恢复', '已归档'] })
          ],
          seed: {
            overrides: {
              responseMin: [12, 18, 25, 15, 22, 30, 16, 20],
              recoverHour: ['2.1', '2.6', '3.8', '1.9', '2.4', '4.2', '2.8', '2.2'],
              affected: [186, 1280, 3260, 42, 86, 1860, 240, 168]
            }
          }
        }
      )),
      leaf('报表模板管理', '/data/report/templates', reportSpec(
        '报表模板管理',
        '维护标准报表与专题报表的模板定义、统计粒度、数据来源与更新周期',
        'Files',
        {
          headerActions: ['刷新'],
          toolbar: ['新增模板', '删除'],
          filters: [
            filter('reportType', '报表类型', 'select', ['日报', '周报', '月报', '年度报表', '专题报表']),
            filter('status', '状态', 'select', ['启用', '停用']),
            filter('kw', '模板名称', 'input', null, { placeholder: '请输入模板名称' })
          ],
          columns: [
            col('templateName', '模板名称'),
            col('reportType', '报表类型', { options: ['日报', '周报', '月报', '年度报表', '专题报表'] }),
            col('granularity', '统计粒度', { options: ['按日', '按周', '按月', '按年', '按区域'] }),
            col('dataSource', '数据来源', { options: ['数据中台指标库', '控制底座测点数据', '运维工单库', '能耗计量库', '公众诉求库'] }),
            col('cycle', '更新周期', { options: ['每日 06:00', '每周一 08:00', '每月 1 日 08:00', '每季度首日 08:00', '手动更新'] }),
            col('status', '状态')
          ],
          actions: ['修改', '详情', '复制', '停用', '删除'],
          form: [
            field('templateName', '模板名称', 'input', true),
            field('reportType', '报表类型', 'select', true, ['日报', '周报', '月报', '年度报表', '专题报表']),
            field('granularity', '统计粒度', 'select', true, ['按日', '按周', '按月', '按年', '按区域']),
            field('dataSource', '数据来源', 'select', true, ['数据中台指标库', '控制底座测点数据', '运维工单库', '能耗计量库', '公众诉求库']),
            field('cycle', '更新周期', 'select', true, ['每日 06:00', '每周一 08:00', '每月 1 日 08:00', '每季度首日 08:00', '手动更新'])
          ],
          seed: {
            count: 8,
            overrides: {
              templateName: [
                '亮灯运行日报模板', '故障处置周报模板', '资产盘点月报模板', '能耗结算月报模板',
                '公众服务月报模板', '运维工单月报模板', '线损分析月报模板', '电费台账月报模板'
              ]
            }
          }
        }
      )),
      leaf('自定义报表与订阅', '/data/report/subscription', reportSpec(
        '自定义报表与订阅',
        '配置自定义报表的订阅名称、报表来源、接收人、推送方式与推送周期',
        'Notification',
        {
          headerActions: ['刷新'],
          toolbar: ['新增订阅'],
          filters: [
            filter('pushWay', '推送方式', 'select', ['站内消息', '邮件', '短信', '企业微信', '钉钉']),
            filter('status', '状态', 'select', ['启用', '停用']),
            filter('kw', '订阅名称', 'input', null, { placeholder: '请输入订阅名称' })
          ],
          columns: [
            col('subName', '订阅名称'),
            col('report', '报表', { options: ['亮灯运行日报', '故障处置周报', '资产盘点月报', '能耗结算月报', '公众服务月报', '运维工单月报'] }),
            col('receiver', '接收人', { pool: 'people' }),
            col('pushWay', '推送方式', { options: ['站内消息', '邮件', '短信', '企业微信', '钉钉'] }),
            col('cycle', '推送周期', { options: ['每日 08:00', '每周一 08:00', '每月 1 日 08:00', '每季度首日 08:00'] }),
            col('status', '状态')
          ],
          actions: ['详情', '修改', '立即推送', '停用', '删除'],
          form: [
            field('subName', '订阅名称', 'input', true),
            field('report', '报表', 'select', true, ['亮灯运行日报', '故障处置周报', '资产盘点月报', '能耗结算月报', '公众服务月报', '运维工单月报']),
            field('receiver', '接收人', 'select', true, ['张伟', '李强', '王敏', '刘洋', '陈杰', '杨涛']),
            field('pushWay', '推送方式', 'select', true, ['站内消息', '邮件', '短信', '企业微信', '钉钉']),
            field('cycle', '推送周期', 'select', true, ['每日 08:00', '每周一 08:00', '每月 1 日 08:00', '每季度首日 08:00'])
          ],
          seed: {
            count: 8,
            overrides: {
              subName: [
                '亮灯运行日报订阅', '故障处置周报订阅', '能耗结算月报订阅', '运维工单月报订阅',
                '公众服务月报订阅', '资产盘点月报订阅', '线损分析月报订阅', '电费台账月报订阅'
              ]
            }
          }
        }
      )),
      leaf('导出与权限', '/data/report/export-auth', reportSpec(
        '导出与权限',
        '按角色配置可导出报表范围、导出格式、水印与留痕策略，保障数据导出安全合规',
        'Lock',
        {
          headerActions: ['刷新'],
          filters: [
            filter('role', '角色', 'select', ['系统管理员', '数据管理员', '值班调度员', '运维班组长', '片区运维员']),
            filter('status', '状态', 'select', ['启用', '停用'])
          ],
          columns: [
            col('role', '角色'),
            col('scope', '可导出报表范围'),
            col('format', '导出格式'),
            col('watermark', '水印'),
            col('trace', '留痕'),
            col('status', '状态')
          ],
          actions: ['修改', '详情'],
          form: [
            field('role', '角色', 'select', true, ['系统管理员', '数据管理员', '值班调度员', '运维班组长', '片区运维员']),
            field('scope', '可导出报表范围', 'input', true),
            field('format', '导出格式', 'select', true, ['Excel', 'CSV', 'PDF', 'Excel / CSV / PDF']),
            field('watermark', '水印', 'select', true, ['开启', '关闭']),
            field('trace', '留痕', 'select', true, ['开启', '关闭'])
          ],
          rows: [
            { role: '系统管理员', scope: '全部报表', format: 'Excel / CSV / PDF', watermark: '开启', trace: '开启', status: '启用' },
            { role: '数据管理员', scope: '全部标准报表与专题报表', format: 'Excel / CSV', watermark: '开启', trace: '开启', status: '启用' },
            { role: '值班调度员', scope: '亮灯运行日报、设备在线率报表、应急事件报表', format: 'Excel', watermark: '开启', trace: '开启', status: '启用' },
            { role: '运维班组长', scope: '运维工单月报、故障处置周报、资产盘点月报', format: 'Excel / PDF', watermark: '开启', trace: '开启', status: '启用' },
            { role: '片区运维员', scope: '本片区亮灯运行日报、运维工单月报', format: 'Excel', watermark: '开启', trace: '开启', status: '启用' }
          ]
        }
      )),
      leaf('大屏指标联动', '/data/report/screen-link', reportSpec(
        '大屏指标联动',
        '配置统计决策大屏指标卡与来源报表的联动关系、刷新频率与数据时点',
        'DataBoard',
        {
          headerActions: ['刷新'],
          toolbar: ['新增联动', '删除'],
          filters: [
            filter('screen', '所属大屏', 'select', ['城市照明总览大屏', '亮灯运行专题', '能耗监测专题', '运维处置专题', '资产分布专题', '告警与应急专题', '公众服务专题']),
            filter('status', '状态', 'select', ['启用', '停用'])
          ],
          columns: [
            col('screen', '大屏'),
            col('metricCard', '指标卡'),
            col('sourceReport', '来源报表'),
            col('refresh', '刷新频率'),
            col('dataTime', '数据时点', { width: 160 }),
            col('status', '状态')
          ],
          actions: ['配置', '详情', '测试联动'],
          form: [
            field('screen', '所属大屏', 'select', true, ['城市照明总览大屏', '亮灯运行专题', '能耗监测专题', '运维处置专题', '资产分布专题', '告警与应急专题', '公众服务专题']),
            field('metricCard', '指标卡', 'input', true),
            field('sourceReport', '来源报表', 'select', true, ['亮灯运行日报', '能耗结算月报', '运维工单月报', '故障处置周报', '应急事件报表']),
            field('refresh', '刷新频率', 'select', true, ['实时', '每 5 分钟', '每 15 分钟', '每小时', '每日 06:00'])
          ],
          rows: [
            { screen: '城市照明总览大屏', metricCard: '今日亮灯率', sourceReport: '亮灯运行日报', refresh: '每 5 分钟', dataTime: '2026-12-21 09:00', status: '启用' },
            { screen: '城市照明总览大屏', metricCard: '设备在线率', sourceReport: '亮灯运行日报', refresh: '每 5 分钟', dataTime: '2026-12-21 09:00', status: '启用' },
            { screen: '能耗监测专题', metricCard: '本月照明能耗', sourceReport: '能耗结算月报', refresh: '每小时', dataTime: '2026-12-21 09:00', status: '启用' },
            { screen: '运维处置专题', metricCard: '今日工单量', sourceReport: '运维工单月报', refresh: '每 15 分钟', dataTime: '2026-12-21 09:00', status: '启用' },
            { screen: '告警与应急专题', metricCard: '当前告警数', sourceReport: '应急事件报表', refresh: '实时', dataTime: '2026-12-21 09:05', status: '启用' },
            { screen: '亮灯运行专题', metricCard: '各区亮灯率排名', sourceReport: '亮灯运行日报', refresh: '每 15 分钟', dataTime: '2026-12-21 09:00', status: '启用' }
          ]
        }
      ))
    ], 'Files')
  ]
}
