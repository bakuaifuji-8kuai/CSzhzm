/**
 * 通用页面 Mock 数据工厂
 * 规则：确定性生成（同一路径刷新后数据一致），字段值按列名语义匹配，
 * 共享业务数据池（项目层级/配电柜/集控/灯杆/路灯/人员）保证上下游数据闭环、一切数据皆有源。
 */
import { generateAssetCode, categoryByTitle, categoryOfTab, ASSET_DISTRICTS } from './assetInfo.js'

// ---------- 确定性伪随机 ----------
function hashStr(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---------- 共享业务数据池（一切数据皆有源） ----------
export const POOLS = {
  levels: ['力唯中天股份产业园/1栋/路灯展厅', '力唯中天股份产业园/园区地面/园区道路', '力唯中天股份产业园/园区地面/充电桩区域', '力唯中天股份产业园/4栋/景观展厅', '力唯中天股份产业园/1栋/8栋研发'],
  projects: ['长沙市功能照明提升工程（一期）', '湘江两岸景观照明工程', '五一大道照明改造工程', '岳麓山南路照明提质工程', '芙蓉路隧道照明工程', '先导区智慧路灯新建工程'],
  cabinets: ['云梦1', 'thomas_集控_v2.6.2', '测试128-1', '测试128M', '91.78集控', '展厅配电柜', '园区道路照明001', '配电柜1', '湘江中路箱变01', '五一大道箱变02'],
  controllers: ['园区290', '展厅集控', '测试128M', 'G420A网关01', '麓谷集控03', '先导集控02'],
  polls: ['光亚展灯杆', '1号楼-极简07', '宿舍楼02', '3号楼-极简13', '食堂-极简18', '长沙路灯测试', '五一大道022号杆', '芙蓉路108号杆', '湘江中路051号杆', '麓山南路036号杆'],
  lamps: ['光亚展灯具', '1号楼-极简07', '宿舍楼02', '3号楼-极简13', '食堂-极简18', '长沙路灯测试', '052701', '052703', '052601灯具', '测试001', '测试002'],
  products: ['电信CAT1', 'PLC灯控', '隧道485灯控', 'G420A路灯网关-Pro', 'G290C路灯集控', 'O605S路灯集控', '0605E路灯集控', 'EXC-CAT1'],
  modules: ['EXC_13_2', 'EXC_10_3', 'EXC_12_4', 'EXC_11_5', 'EXC_14_6', 'EXC_13_7', '内置6回路模块'],
  moduleTypes: ['8回路剩余电流检测单元', '6回路控制单元', '12回路电流检测单元', '12回路输入状态检测单元', '4回路供电控制单元'],
  loops: ['内置回路1', '内置回路2', '内置回路3', '内置回路4', '内置回路5', '内置回路6', '回路1', '回路2', '回路3', '交流接触器01', '交流接触器02', '交流接触器03', '隧道高速灯供电', '隧道线型灯供电'],
  policies: ['光明园区照明管理（勿删）', '力唯中天产业园区照明策略', '大门金玉满堂照明策略', '春季上半夜', '春季下半夜', '052701', '0526测试灯具开关', '9:00-10:30测试', '客户参观', '隧道灯默认亮度'],
  tunnels: ['展厅隧道', '浏阳河隧道', '湘府路隧道', '营盘路隧道', '南湖路隧道'],
  segments: ['入口段', '基本段', '出口段', '过渡段1', '过渡段2', '加强照明段'],
  poles: ['五一大道022号杆', '芙蓉路108号杆', '湘江中路051号杆', '麓山南路036号杆', '岳麓大道011号杆', '解放西路007号杆', '人民东路026号杆', '湘府东路019号杆'],
  people: ['张伟', '李强', '王敏', '刘洋', '陈杰', '杨涛', '赵明', '周静', '吴磊', '徐超', '孙婷', '马丹'],
  orgs: ['长沙市城市照明运营中心', '岳麓片区运维班组', '芙蓉片区运维班组', '天心片区运维班组', '开福片区运维班组', '雨花片区运维班组', '望城片区运维班组'],
  vendors: ['力唯中天股份', '湖南华灯电气', '长沙智光科技', '中照（长沙）建设', '湘能电建', '华为数字能源', '湖南联通', '长沙城发照明'],
  teams: ['路灯运维一班', '路灯运维二班', '控制中心值班组', '应急抢修队', '夜巡班组', '电气试验班'],
  regions: ['岳麓区', '芙蓉区', '天心区', '开福区', '雨花区', '望城区', '先导区', '高新区'],
  roads: ['五一大道', '芙蓉路', '湘江中路', '麓山南路', '岳麓大道', '解放西路', '人民东路', '湘府东路', '先导路', '梅溪湖路'],
  scenes: ['园区路灯照明', '开关', '展厅照明', '隧道基本照明', '节假日模式', '平日节能模式'],
  routes: ['岳麓片区夜巡线路', '芙蓉片区夜巡线路', '湘江两岸巡检线路', '五一大道巡检线路', '先导区巡检线路'],
  workTypes: ['巡检', '维修', '抢修', '保养', '改造', '验收'],
  levelsAlarm: ['一级告警', '二级告警', '三级告警'],
  reasons: ['设备掉电告警', '设备离线告警', '灯具调光异常', '网络状态异常', '负载空载', '漏电电流超限', '箱门异常开启', '电流越上限'],
  descriptors: [
    '已核实现场情况，按流程处理完成',
    '设备运行正常，无异常',
    '已下发策略并确认回执',
    '现场已处置，待复核归档',
    '数据已同步至数据中台',
    '已通知片区运维班组跟进',
    '已完成参数配置并回读确认'
  ],
  addresses: ['长沙市岳麓区麓山南路', '长沙市芙蓉区五一大道', '长沙市天心区湘府路', '长沙市开福区湘江中路', '长沙市雨花区人民东路', '长沙市望城区先导路', '长沙市岳麓区梅溪湖路']
}

const HEX = '0123456789ABCDEF'
const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length) % arr.length]
const pad = (n, len = 2) => String(n).padStart(len, '0')

function datetimeLabel(i, rnd) {
  const day = 21 - (i % 12)
  const hh = 8 + Math.floor(rnd() * 12)
  const mm = Math.floor(rnd() * 60)
  const ss = Math.floor(rnd() * 60)
  return `2026-12-${pad(day)} ${pad(hh)}:${pad(mm)}:${pad(ss)}`
}

function statusPool(label, prop) {
  const l = `${label} ${prop}`
  if (/网络状态|在线状态|通信状态/.test(l)) return ['在线', '在线', '在线', '离线']
  if (/网络|通信/.test(l) && /状态/.test(l)) return ['在线', '在线', '离线']
  if (/审批/.test(l)) return ['待审批', '已通过', '已通过', '已驳回']
  if (/派单|派工|派发/.test(l) && /状态/.test(l)) return ['已派单', '已接单', '已完成', '待派单']
  if (/工单/.test(l) && /状态/.test(l)) return ['待处理', '处理中', '已完成', '已关闭']
  if (/告警.*状态|处置状态/.test(l)) return ['持续中', '已恢复', '已确认', '已归档']
  if (/门锁/.test(l)) return ['已锁', '已锁', '未锁']
  if (/门磁/.test(l)) return ['闭合', '闭合', '开启']
  if (/烟感/.test(l)) return ['正常', '正常', '正常', '告警']
  if (/水浸/.test(l)) return ['正常', '正常', '正常', '告警']
  if (/可用状态/.test(l)) return ['启用', '启用', '不启用']
  if (/开关状态|灯具状态|回路状态|当前状态|执行状态/.test(l)) return ['开', '关', '关', '开']
  if (/工单状态|规则状态/.test(l)) return ['启用', '启用', '停用']
  if (/设备状态|运行状态|设备状态|健康状态/.test(l)) return ['正常', '正常', '正常', '告警', '离线']
  if (/状态/.test(l)) return ['正常', '正常', '待处理', '异常']
  if (/结果/.test(l)) return ['成功', '成功', '成功', '失败']
  if (/级别|等级/.test(l)) return ['一级', '二级', '三级']
  return ['正常', '正常', '正常', '异常']
}

function typePool(label, prop, title) {
  const l = `${label} ${prop}`
  if (/所属层级|层级/.test(l)) return POOLS.levels
  if (/所属产品|产品/.test(l)) return POOLS.products
  if (/设备类型/.test(l)) return ['集控', '灯具', '单灯控制器', '配电柜', '传感器']
  if (/告警类型/.test(l)) return POOLS.reasons
  if (/策略类型/.test(l)) return ['常规', '光感策略', '经纬度', '场景策略']
  if (/工单类型/.test(l)) return ['力唯中天园区巡检', '11月6号灯具故障模板', '灯具故障模板', '单灯故障自动派单', '巡检模板']
  if (/隧道洞类型/.test(l)) return ['单道', '双道']
  if (/分段类型|照明类型/.test(l)) return POOLS.segments
  if (/照明级别/.test(l)) return ['基本照明', '加强照明', '应急照明']
  if (/执行模式/.test(l)) return ['光感', '时序', '手动', '远程']
  if (/调光类型/.test(l)) return ['正向', '逆向']
  if (/回路数/.test(l)) return ['单路', '双路', '六路']
  if (/协议/.test(l)) return ['MQTT', 'CoAP', 'Modbus-TCP', 'NB-IoT', 'PLC', 'DL/T645']
  if (/设备厂商|厂商|品牌/.test(l)) return POOLS.vendors
  if (/负责单位|运维单位|所属单位|单位/.test(l)) return POOLS.orgs
  if (/负责人|处理人|值班人|操作人|创建人/.test(l)) return POOLS.people
  if (/班组/.test(l)) return POOLS.teams
  if (/区域|片区|行政区|辖区/.test(l)) return POOLS.regions
  if (/道路|路段|线路名称|线路/.test(l)) return POOLS.roads
  if (/场景/.test(l)) return POOLS.scenes
  if (/分类|类别|类型/.test(l)) return [`${title}类型A`, `${title}类型B`, `${title}类型C`]
  if (/级别|等级/.test(l)) return POOLS.levelsAlarm
  if (/渠道|方式|来源/.test(l)) return ['平台', '移动端', '12345热线', '短信', '接口推送']
  return null
}

function numericMax(label, prop) {
  const l = `${label} ${prop}`
  if (/温度/.test(l)) return 42
  if (/湿度/.test(l)) return 92
  if (/电压/.test(l)) return 240
  if (/电流/.test(l)) return 32
  if (/功率/.test(l)) return 350
  if (/亮度|调光/.test(l)) return 100
  if (/光照度|照度/.test(l)) return 25000
  if (/率|占比|%.?|％/.test(l)) return 100
  if (/时长|分钟|分钟数/.test(l)) return 720
  if (/长度|距离/.test(l)) return 3200
  if (/金额|费用|电价|价格|预算|成本|电费|收入|工资/.test(l)) return 96000
  if (/数量|总数|数$|人数|次数|关联|设备数|条数|数\(/.test(l)) return 60
  if (/容量|负荷/.test(l)) return 400
  if (/电压等级/.test(l)) return 10
  if (/寿命|年限/.test(l)) return 15
  return null
}

function namePool(label, prop, title) {
  const l = `${label} ${prop}`
  if (/分段名称/.test(l)) return POOLS.segments
  if (/^隧道名称|(隧道名称)/.test(l)) return POOLS.tunnels
  if (/配电柜/.test(l)) return POOLS.cabinets
  if (/集控|网关/.test(l)) return POOLS.controllers
  if (/灯杆/.test(l)) return POOLS.poles
  if (/灯具名称|灯控名称|设备名称|终端名称|灯控|灯具/.test(l)) return POOLS.lamps
  if (/策略名称/.test(l)) return POOLS.policies
  if (/分组名称|回路名称|分组/.test(l)) return POOLS.loops
  if (/模块名称/.test(l)) return POOLS.modules
  if (/人员|用户|负责人|姓名|处理人|值班人/.test(l)) return POOLS.people
  if (/供应商|厂商|单位|公司|企业|客户/.test(l)) return POOLS.vendors
  if (/部门|班组|组织/.test(l)) return POOLS.teams
  if (/项目/.test(l)) return POOLS.projects
  if (/路段|线路名称|道路/.test(l)) return POOLS.roads
  if (/菜单/.test(l)) return ['智慧照明', '供电管理', '设备管理', '智能场景', '统计报表', '工单管理', '运维管理', '系统管理']
  if (/区域/.test(l)) return POOLS.regions
  if (/场站|站点|机坪/.test(l)) return ['岳麓山停机坪', '橘子洲停机坪', '梅溪湖站点', '滨江站点']
  if (/角色|岗位/.test(l)) return ['系统管理员', '值班调度员', '运维班组长', '片区运维员', '资产管理员']
  if (/模型/.test(l)) return ['故障预测模型', '能耗预测模型', '线损定位模型', '资产寿命模型', '工单派单模型']
  return null
}

/**
 * 为单列生成一个示例值
 */
export function sampleValue(column, prop, index, rnd, ctx = {}) {
  const label = column.label || ''
  const title = ctx.title || '示例'
  const l = `${label} ${prop}`

  // 1) 列上显式配置 options / pool
  if (column.pool && POOLS[column.pool]) return pick(POOLS[column.pool], rnd)
  if (Array.isArray(column.options) && column.options.length) return pick(column.options, rnd)
  // 2) 同 prop 筛选器 options
  if (ctx.filterOptions?.[prop]?.length) return pick(ctx.filterOptions[prop], rnd)
  // 3) 序号
  if (/^(No|序号|排序)$/.test(label)) return index + 1

  // 4) 编号类
  if (/IMEI/i.test(l)) return '86' + String(3123069000000 + Math.floor(rnd() * 900000000)).slice(0, 13)
  if (/MAC/i.test(l)) {
    let s = '00-14-97'
    for (let i = 0; i < 3; i++) s += '-' + HEX[Math.floor(rnd() * 16)] + HEX[Math.floor(rnd() * 16)]
    return s
  }
  if (/IP地址|IP/i.test(label)) return `10.80.${100 + Math.floor(rnd() * 60)}.${10 + Math.floor(rnd() * 200)}`
  if (/经度|lng/i.test(l)) return (112.93 + rnd() * 0.12).toFixed(6)
  if (/纬度|lat/i.test(l)) return (28.15 + rnd() * 0.1).toFixed(6)
  if (/坐标/.test(l)) return `112.93${Math.floor(rnd() * 900000 + 100000)},28.19${Math.floor(rnd() * 900000 + 100000)}`
  if (/电话|手机|联系方式/.test(l)) return '138****' + String(1000 + Math.floor(rnd() * 9000))
  if (/车牌/.test(l)) return '湘A·' + ['D1', 'F2', 'K7', 'M3', 'P8', 'Q5'][Math.floor(rnd() * 6)] + String(100 + Math.floor(rnd() * 900))
  if (/序列号|SN/i.test(l)) return '11' + String(230620000 + Math.floor(rnd() * 9999))
  if (/桩号/.test(l)) return `K${Math.floor(rnd() * 20)}C+${pad(Math.floor(rnd() * 900) + 100, 3)}`
  if (/编码|编号|code/i.test(l)) {
    const prefix = (/工单/.test(label) ? 'WO' : /指令/.test(label) ? 'CMD' : /告警/.test(label) ? 'ALM' : /合同/.test(label) ? 'HT' : /资产/.test(label) ? 'ZC' : /发票/.test(label) ? 'FP' : /订单/.test(label) ? 'DD' : /申请/.test(label) ? 'SQ' : /分段/.test(label) ? 'FD' : /模块地址/.test(label) ? '' : 'NO')
    if (/模块地址/.test(label)) return String(index + 1)
    return `${prefix}${20261200 + index + 1}${pad(Math.floor(rnd() * 90) + 10)}`
  }

  // 5) 日期/时间
  if (/时间|日期/.test(l) || /At$|Time$|Date$/.test(prop)) {
    if (/开始日期|结束日期|竣工日期|到期|有效期/.test(label)) {
      return `2026-${pad(1 + ((index + Math.floor(rnd() * 3)) % 12))}-${pad(1 + Math.floor(rnd() * 27))}`
    }
    if (/时间$/.test(label) && /响应|时限|时长/.test(label)) return `${10 + Math.floor(rnd() * 50)} 分钟`
    if (/^执行时间$/.test(label)) return `${pad(Math.floor(rnd() * 24))}:${pad(Math.floor(rnd() * 60))}:00`
    return datetimeLabel(index, rnd)
  }

  // 6) 布尔/开关
  if (/^是否/.test(label) || /^enabled$|^is[A-Z]/.test(prop)) return rnd() > 0.35 ? '是' : '否'

  // 7) 数值
  const max = numericMax(label, prop)
  if (max !== null) {
    if (/率|占比/.test(label)) return (60 + rnd() * 39).toFixed(1) + '%'
    if (/金额|费用|电价|价格|预算|成本|电费|收入|工资/.test(label)) return (1200 + rnd() * max).toFixed(2)
    if (/电压/.test(label)) return (215 + rnd() * 20).toFixed(1)
    if (/电流/.test(label)) return (0.5 + rnd() * 8).toFixed(1)
    if (/温度/.test(label)) return (16 + rnd() * 12).toFixed(1)
    if (/湿度/.test(label)) return String(45 + Math.floor(rnd() * 30))
    if (/亮度|调光/.test(label)) return String(Math.round((20 + rnd() * 80) / 5) * 5)
    if (/光照度|照度/.test(label)) return String(Math.round(300 + rnd() * 600))
    if (/功率/.test(label)) return String(Math.round(20 + rnd() * 200))
    if (/数|人数|次数|关联|设备数|条数/.test(label)) return String(1 + Math.floor(rnd() * 12))
    if (/长度|距离/.test(label)) return String(Math.round(50 + rnd() * 900))
    if (/时长|分钟/.test(label)) return String(Math.round(30 + rnd() * 400))
    return String(Math.round(rnd() * max))
  }

  // 8) 状态/结果
  if (/状态|结果|结论/.test(label) || /status|state|result/i.test(prop)) return pick(statusPool(label, prop), rnd)
  // 9) 类型/枚举
  const tp = typePool(label, prop, title)
  if (tp) return pick(tp, rnd)
  // 10) 名称
  if (/名称|name/i.test(l)) {
    const pool = namePool(label, prop, title)
    if (pool && pool.length) return pick(pool, rnd)
    return `${title}${pad(index + 1, 2)}`
  }
  // 11) 描述类
  if (/备注|说明|描述|内容|原因|措施|意见|答复|地址|位置|简介/.test(l)) {
    if (/地址|位置/.test(label)) return pick(POOLS.addresses, rnd)
    return pick(POOLS.descriptors, rnd)
  }
  if (/人员|用户|负责人|处理人|创建人|操作人|姓名|值班人/.test(l)) return pick(POOLS.people, rnd)
  if (/单位|班组|部门|厂商|供应商|企业|客户/.test(l)) return pick(rnd() > 0.5 ? POOLS.orgs : POOLS.vendors, rnd)
  if (/区域|片区/.test(l)) return pick(POOLS.regions, rnd)
  if (/道路|路段|线路/.test(l)) return pick(POOLS.roads, rnd)
  if (/版本/.test(label)) return `${Math.floor(rnd() * 3) + 1}.${Math.floor(rnd() * 9)}.${Math.floor(rnd() * 9)}`
  if (/型号/.test(label)) return `EXC-G${290 + Math.floor(rnd() * 130)}C`
  if (/协议/.test(label)) return pick(['MQTT', 'CoAP', 'Modbus-TCP', 'NB-IoT', 'PLC'], rnd)
  if (/报文|回执|载荷/.test(label)) return `{ "code": 0, "msg": "ok" }`
  if (/颜色|色温/.test(label)) return pick(['暖白 3000K', '正白 5000K', '冷白 6500K'], rnd)
  if (/单位/.test(label)) return pick(POOLS.orgs, rnd)
  if (/角色/.test(label)) return pick(['系统管理员', '值班调度员', '运维班组长', '片区运维员'], rnd)
  if (/版本号/.test(label)) return `${Math.floor(rnd() * 3) + 1}.${Math.floor(rnd() * 9)}.${Math.floor(rnd() * 9)}`
  if (/签名|密钥|令牌|Token/i.test(label)) return '••••••••••••'
  if (/链接|地址|URL/i.test(label)) return '/api/v1/lighting/device/status'
  return `${label}-${pad(index + 1, 2)}`
}

/**
 * 设备类页面启用「资产信息」页签时，按行生成确定性的资产档案（编辑回显 / 详情展示，一切数据皆有源）
 * @param {string} title 页面标题（灯杆管理 → 资产类别 灯杆）
 * @param {number} index 行序号
 * @param {function} rnd 确定性随机函数
 * @param {string} tabName 资产子页签（灯控资产 / 灯具资产）
 */
function buildAssetInfo(title, index, rnd, tabName = '') {
  const category = tabName ? (categoryOfTab(tabName) || categoryByTitle(title)) : categoryByTitle(title)
  const region = ['湖南省', '长沙市', pick(ASSET_DISTRICTS, rnd)]
  const month = pad(1 + Math.floor(rnd() * 9))
  const day = pad(1 + Math.floor(rnd() * 27))
  return {
    category,
    autoCode: '打开',
    code: generateAssetCode({ category }, String(1001 + index * 13)),
    region,
    brand: pick(POOLS.vendors, rnd),
    model: `${(category || '资产').slice(0, 4)}-${pad(100 + index * 7, 4)}`,
    purchaseDate: `2026-${month}-${day}`,
    amount: Number((600 + rnd() * 4800).toFixed(2)),
    warrantyMonths: pick([12, 24, 36], rnd),
    remark: '',
    images: []
  }
}

/**
 * 根据 spec 生成初始行数据
 * @param {object} view 合并后的视图 spec（含 columns / rows / filters / seed）
 * @param {string} seedKey 确定性种子（一般用页面路径）
 */
export function buildRows(view, seedKey = 'seed') {
  const columns = view.columns || []
  const rnd = mulberry32(hashStr(seedKey))
  const filterOptions = {}
  ;(view.filters || []).forEach((f) => {
    if (Array.isArray(f.options) && f.options.length) {
      filterOptions[f.prop] = f.options.map((o) => (typeof o === 'string' ? o : o.value))
    }
  })
  const explicit = Array.isArray(view.rows) ? view.rows : []
  const seed = view.seed || {}
  const count = explicit.length ? explicit.length : seed.count || Math.min(15, 8 + Math.floor(rnd() * 5))

  const rows = []
  for (let i = 0; i < count; i++) {
    const base = explicit[i] ? { ...explicit[i] } : {}
    const row = { id: `${seedKey}-${i + 1}`, ...base }
    columns.forEach((c, ci) => {
      if (c.prop === 'id') return
      if (row[c.prop] === undefined || row[c.prop] === null || row[c.prop] === '') {
        if (seed.overrides && Array.isArray(seed.overrides[c.prop])) {
          const arr = seed.overrides[c.prop]
          row[c.prop] = arr[i % arr.length]
        } else {
          row[c.prop] = sampleValue(c, c.prop, i, rnd, { title: view.title, filterOptions })
        }
      }
    })
    // 设备类页面启用「资产信息」页签时，同步生成行资产档案
    if (view.assetInfo) {
      const tabs = view.assetInfo && Array.isArray(view.assetInfo.tabs) ? view.assetInfo.tabs : null
      if (tabs && tabs.length > 1) {
        row.assets = {}
        tabs.forEach((t) => { row.assets[t] = buildAssetInfo(view.title || '', i, rnd, t) })
      } else {
        row.asset = buildAssetInfo(view.title || '', i, rnd, tabs && tabs[0] ? tabs[0] : '')
      }
    }
    rows.push(row)
  }
  return rows
}

/** 生成空表单模型（新增时默认值） */
export function emptyModel(fields = []) {
  const model = {}
  fields.forEach((f) => {
    if (f.defaultValue !== undefined) model[f.prop] = f.defaultValue
    else if (f.type === 'switch') model[f.prop] = false
    else if (f.type === 'number') model[f.prop] = 0
    else if (f.type === 'select' || f.type === 'radio') model[f.prop] = ''
    else model[f.prop] = ''
  })
  return model
}
