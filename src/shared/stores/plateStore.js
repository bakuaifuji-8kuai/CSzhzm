/**
 * 力唯中天数智照明 · 二维板实施与验收 共享数据
 * 业务域：plate（道路库 → 工单/派单（施工队+类型+数量+完成期限+BOM）→ 二维码（全局流水，不预设道路）→ 施工端扫码 + 位置初采（定位分级/道路/桩号/道路侧/照片）+ 设备挂接 + 自检移交 → 杆位档案（归属道路由现场上报确定）→ 验收/按道路对比报告 → 整改）
 * 说明：本系统为腾讯云 COS 纯静态演示，数据保存在浏览器 localStorage（同源同浏览器），
 *      更换浏览器或清除缓存后数据会恢复初始演示数据；不支持多设备共享。
 */
import { reactive, watch } from 'vue'

export const PLATE_STORAGE_KEY = 'zg_plate_store_v1'
export const STORE_VERSION = 6

/** 可配置校验阈值 */
export const DEFAULT_CONFIG = {
  maxDeviation: 15, // 杆位相对道路基准折线（线下实际线路）的最大允许偏差（米）
  minSpacing: 15, // 同道路相邻杆位最小间距（米）
  maxSpacing: 80, // 同道路相邻杆位最大间距（米）
  corridorBuffer: 50, // 定位与所选道路的走廊一致性阈值（米），超出则判定「定位与所选道路不一致」
  gradeB: 5, // 定位 B 级：精度 ≤5m，可提交
  gradeC: 15, // 定位 C 级：5~15m，待复测可提交；>15m 为 D 级拒绝
  samePointMin: 3 // 同点防重（米）
}

export const TASK_TYPES = ['立杆', '装板', '坐标采集']
export const ROAD_SIDES = ['东侧', '南侧', '西侧', '北侧', '中央分隔带']
export const SLOT_LABEL = { pole: '物理杆体', lamp: '灯具', ctrl: '单灯控制器' }

/** 工单默认 BOM：立杆=杆体+灯具+控制器；装板=灯具+控制器；坐标采集=无设备（仅位置初采） */
export function bomForType(type) {
  if (type === '立杆') return { pole: { model: '8m 单臂杆', qty: 1 }, lamp: { model: 'LED-120W', qty: 1 }, ctrl: { model: 'ZK-LC-100', qty: 1 } }
  if (type === '装板') return { pole: { model: '', qty: 0 }, lamp: { model: 'LED-120W', qty: 1 }, ctrl: { model: 'ZK-LC-100', qty: 1 } }
  return { pole: { model: '', qty: 0 }, lamp: { model: '', qty: 0 }, ctrl: { model: '', qty: 0 } }
}

// ───────────────────────── 地理计算工具 ─────────────────────────
export function haversineM(lng1, lat1, lng2, lat2) {
  const R = 6371008.8
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(a))
}

function projectM(lng, lat, lng0, lat0) {
  const k = Math.cos((lat0 * Math.PI) / 180)
  return { x: (lng - lng0) * 111320 * k, y: (lat - lat0) * 110540 }
}

/** 点到折线（[[lng,lat],...]）的最短距离（米） */
export function pointToPolylineM(lng, lat, line) {
  if (!Array.isArray(line) || !line.length) return Infinity
  if (line.length === 1) return haversineM(lng, lat, line[0][0], line[0][1])
  const lng0 = line[0][0]
  const lat0 = line[0][1]
  const p = projectM(lng, lat, lng0, lat0)
  let best = Infinity
  for (let i = 0; i < line.length - 1; i++) {
    const a = projectM(line[i][0], line[i][1], lng0, lat0)
    const b = projectM(line[i + 1][0], line[i + 1][1], lng0, lat0)
    const vx = b.x - a.x
    const vy = b.y - a.y
    const wx = p.x - a.x
    const wy = p.y - a.y
    const len2 = vx * vx + vy * vy
    let t = len2 ? (wx * vx + wy * vy) / len2 : 0
    t = Math.max(0, Math.min(1, t))
    const dx = p.x - (a.x + vx * t)
    const dy = p.y - (a.y + vy * t)
    best = Math.min(best, Math.hypot(dx, dy))
  }
  return best
}

/** 折线按累计长度比例取点 */
export function interpolatePolyline(line, t) {
  if (!line || !line.length) return [0, 0]
  if (line.length === 1) return line[0]
  const segs = []
  let total = 0
  for (let i = 0; i < line.length - 1; i++) {
    const d = haversineM(line[i][0], line[i][1], line[i + 1][0], line[i + 1][1])
    segs.push(d)
    total += d
  }
  let target = Math.max(0, Math.min(1, t)) * total
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? Math.min(1, target / segs[i]) : 0
      return [line[i][0] + (line[i + 1][0] - line[i][0]) * k, line[i][1] + (line[i + 1][1] - line[i][1]) * k]
    }
    target -= segs[i]
  }
  return line[line.length - 1]
}

/** 折线总长（公里） */
export function polylineLengthKm(line) {
  if (!line || line.length < 2) return 0
  let total = 0
  for (let i = 0; i < line.length - 1; i++) total += haversineM(line[i][0], line[i][1], line[i + 1][0], line[i + 1][1])
  return total / 1000
}

/** 把点投影到折线：返回 { t: 0~1 累计长度比例, dist: 米 } */
export function projectOnPolyline(lng, lat, line) {
  if (!line || !line.length) return { t: 0, dist: Infinity }
  if (line.length === 1) return { t: 0, dist: haversineM(lng, lat, line[0][0], line[0][1]) }
  const lng0 = line[0][0]
  const lat0 = line[0][1]
  const p = projectM(lng, lat, lng0, lat0)
  const segLen = []
  let total = 0
  for (let i = 0; i < line.length - 1; i++) {
    const d = haversineM(line[i][0], line[i][1], line[i + 1][0], line[i + 1][1])
    segLen.push(d)
    total += d
  }
  let best = Infinity
  let bestPos = 0
  let acc = 0
  for (let i = 0; i < line.length - 1; i++) {
    const a = projectM(line[i][0], line[i][1], lng0, lat0)
    const b = projectM(line[i + 1][0], line[i + 1][1], lng0, lat0)
    const vx = b.x - a.x
    const vy = b.y - a.y
    const wx = p.x - a.x
    const wy = p.y - a.y
    const len2 = vx * vx + vy * vy
    let k = len2 ? (wx * vx + wy * vy) / len2 : 0
    k = Math.max(0, Math.min(1, k))
    const dist = Math.hypot(p.x - (a.x + vx * k), p.y - (a.y + vy * k))
    if (dist < best) {
      best = dist
      bestPos = acc + segLen[i] * k
    }
    acc += segLen[i]
  }
  return { t: total ? bestPos / total : 0, dist: best }
}

/** 取折线 [t1,t2] 子段（按比例，返回点数组） */
export function subPolyline(line, t1, t2, n = 6) {
  const a = Math.max(0, Math.min(1, Math.min(t1, t2)))
  const b = Math.max(0, Math.min(1, Math.max(t1, t2)))
  const out = []
  const steps = Math.max(1, n)
  for (let i = 0; i <= steps; i++) out.push(interpolatePolyline(line, a + ((b - a) * i) / steps))
  return out
}

/** 取某道路在比例 t 附近最近的地标名 */
export function landmarkAt(road, t) {
  if (!road || !road.landmarks || !road.landmarks.length) return ''
  let best = road.landmarks[0]
  let bestD = Infinity
  road.landmarks.forEach((m) => {
    const d = Math.abs(m.t - t)
    if (d < bestD) {
      bestD = d
      best = m
    }
  })
  return best.name
}

/** 道路预设（道路字典：名称 + 走向折线 + 地标），作为「线下实际线路」对比基准 */
export const ROAD_PRESETS = [
  {
    id: 'R1',
    name: '五一大道',
    points: [[112.9588, 28.1948], [112.963, 28.1952], [112.9672, 28.1958], [112.9715, 28.196], [112.976, 28.1955], [112.9805, 28.1962], [112.9852, 28.196], [112.99, 28.1953], [112.9948, 28.1948]],
    landmarks: [{ name: '湘江一桥', t: 0 }, { name: '五一广场', t: 0.45 }, { name: '芙蓉路口', t: 0.68 }, { name: '长沙火车站', t: 1 }]
  },
  {
    id: 'R2',
    name: '芙蓉路',
    points: [[112.986, 28.19], [112.9864, 28.1855], [112.9862, 28.181], [112.9866, 28.1762], [112.9865, 28.1728], [112.9868, 28.168]],
    landmarks: [{ name: '五一大道口', t: 0 }, { name: '侯家塘', t: 0.62 }, { name: '南二环', t: 1 }]
  },
  {
    id: 'R3',
    name: '湘江中路',
    points: [[112.961, 28.201], [112.962, 28.1975], [112.9632, 28.1935], [112.964, 28.189], [112.9646, 28.1845]],
    landmarks: [{ name: '湘雅路口', t: 0 }, { name: '太平街口', t: 0.5 }, { name: '橘子洲大桥', t: 1 }]
  },
  {
    id: 'R4',
    name: '麓山南路',
    points: [[112.947, 28.19], [112.9452, 28.1865], [112.9435, 28.183], [112.9418, 28.1795], [112.94, 28.176]],
    landmarks: [{ name: '湖南大学', t: 0 }, { name: '岳麓书院', t: 0.5 }, { name: '中南大学', t: 1 }]
  },
  {
    id: 'R5',
    name: '岳麓大道',
    points: [[112.938, 28.201], [112.943, 28.2005], [112.948, 28.2], [112.953, 28.1998], [112.958, 28.1995]],
    landmarks: [{ name: '市政府', t: 0 }, { name: '银盆岭', t: 0.55 }, { name: '湘江一桥', t: 1 }]
  },
  {
    id: 'R6',
    name: '湖滨路',
    points: [[112.995, 28.19], [112.997, 28.1895], [112.999, 28.189], [113.001, 28.1885]],
    landmarks: [{ name: '车站路口', t: 0 }, { name: '湖滨公园', t: 0.5 }, { name: '人民路口', t: 1 }]
  },
  {
    id: 'R7',
    name: '湘江大道',
    points: [[112.967, 28.2015], [112.9678, 28.198], [112.9686, 28.1946], [112.9694, 28.191], [112.97, 28.1874]],
    landmarks: [{ name: '湘雅路口', t: 0 }, { name: '五一广场北', t: 0.5 }, { name: '橘子洲大桥东', t: 1 }]
  }
]

// ───────────────────────── 通用小工具 ─────────────────────────
function pad(n, len = 4) {
  return String(n).padStart(len, '0')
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
function nowStr() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}
/** 今天（本地日期 YYYY-MM-DD） */
export function todayYmd() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
/** 把 YYYY-MM-DD 解析为本地零点时间戳（避免时区误差） */
function ymdToLocalMs(ymd) {
  const [y, m, d] = String(ymd || '').split('-').map(Number)
  if (!y || !m || !d) return NaN
  return new Date(y, m - 1, d).getTime()
}
/** 定位精度分级：B ≤5m 可提交；C 5~15m 待复测可提交；D >15m 拒绝 */
export function gradeFor(accuracy) {
  const a = Number(accuracy)
  if (!Number.isFinite(a)) return 'D'
  if (a <= DEFAULT_CONFIG.gradeB) return 'B'
  if (a <= DEFAULT_CONFIG.gradeC) return 'C'
  return 'D'
}
export function gradeText(g) {
  if (g === 'B') return 'B 级（≤5 米，可以提交）'
  if (g === 'C') return 'C 级（5–15 米，待复测，可提交）'
  return 'D 级（>15 米，不能提交，请重新定位）'
}

// ───────────────────────── 初始演示数据（上下游闭环） ─────────────────────────
function buildSeed() {
  const rnd = mulberry32(20261229)
  const projects = [
    { id: 'P1', code: 'ZG-2026-01', name: '2026 长沙市功能照明提升工程（一期）', owner: '长沙城发照明有限公司', contractor: '中照建设集团', startDate: '2026-11-01', endDate: '2027-03-31', status: '进行中' }
  ]
  const roads = ROAD_PRESETS.map((r) => ({ id: r.id, name: r.name, points: r.points, landmarks: r.landmarks, createdAt: '2026-11-01' }))
  const teams = [
    { id: 'TM1', name: '湘江电力施工队', leader: '张强', phone: '13800001001', credit: 96, qualification: '电力设施承装（修、试）五级', status: '启用', joinedAt: '2026-11-01' },
    { id: 'TM2', name: '麓山照明施工队', leader: '李伟', phone: '13800001002', credit: 92, qualification: '城市及道路照明工程专业承包三级', status: '启用', joinedAt: '2026-11-01' },
    { id: 'TM3', name: '星城安装施工队', leader: '王勇', phone: '13800001003', credit: 88, qualification: '施工劳务资质', status: '启用', joinedAt: '2026-11-05' }
  ]
  // 外部施工人员账号：一人一号（手机号=登录账号），由照明公司统一开通/停用，设有效期与绑定设备
  const workers = [
    { id: 'W1', teamId: 'TM1', name: '张强', phone: '13800001001', account: '13800001001', role: '队长', status: '启用', validFrom: '2026-11-01', validTo: '2027-03-31', lastLogin: '2026-12-28 08:12:00', device: 'HUAWEI P60' },
    { id: 'W2', teamId: 'TM1', name: '刘洋', phone: '13800001011', account: '13800001011', role: '工人', status: '启用', validFrom: '2026-11-01', validTo: '2027-03-31', lastLogin: '2026-12-27 09:05:00', device: 'XIAOMI 14' },
    { id: 'W3', teamId: 'TM1', name: '陈军', phone: '13800001012', account: '13800001012', role: '工人', status: '启用', validFrom: '2026-11-01', validTo: '2027-03-31', lastLogin: '2026-12-26 16:30:00', device: 'vivo X100' },
    { id: 'W4', teamId: 'TM2', name: '李伟', phone: '13800001002', account: '13800001002', role: '队长', status: '启用', validFrom: '2026-11-01', validTo: '2027-03-31', lastLogin: '2026-12-28 08:20:00', device: 'HONOR Magic6' },
    { id: 'W5', teamId: 'TM2', name: '赵磊', phone: '13800001021', account: '13800001021', role: '工人', status: '启用', validFrom: '2026-11-01', validTo: '2027-03-31', lastLogin: '2026-12-25 10:40:00', device: 'HUAWEI Mate60' },
    { id: 'W6', teamId: 'TM2', name: '周涛', phone: '13800001022', account: '13800001022', role: '工人', status: '停用', validFrom: '2026-11-01', validTo: '2026-12-20', lastLogin: '2026-12-19 17:40:00', device: 'OPPO Find X7' },
    { id: 'W7', teamId: 'TM3', name: '王勇', phone: '13800001003', account: '13800001003', role: '队长', status: '启用', validFrom: '2026-11-05', validTo: '2027-03-31', lastLogin: '2026-12-28 08:30:00', device: 'HUAWEI Pura70' },
    { id: 'W8', teamId: 'TM3', name: '孙浩', phone: '13800001031', account: '13800001031', role: '工人', status: '启用', validFrom: '2026-11-05', validTo: '2027-03-31', lastLogin: '2026-12-27 14:10:00', device: 'XIAOMI 15' }
  ]

  const plates = []
  const poles = []
  const workOrders = []
  const devicePool = []
  const rectifications = []
  const verifyRecords = []

  const roadOf = (id) => roads.find((r) => r.id === id)
  const teamOf = (id) => teams.find((t) => t.id === id)
  const workerOf = (id) => workers.find((w) => w.id === id)

  // ---- 工单（直接派给施工队，不指定线路/路段/号段；BOM 决定设备挂接槽位） ----
  const WO_DEFS = [
    { no: 1, type: '立杆', teamId: 'TM1', planQty: 6, deadline: '2026-12-26', createdAt: '2026-12-05 09:00:00' },
    { no: 2, type: '装板', teamId: 'TM1', planQty: 5, deadline: '2026-12-31', createdAt: '2026-12-06 09:00:00' },
    { no: 3, type: '坐标采集', teamId: 'TM2', planQty: 4, deadline: '2026-12-22', createdAt: '2026-12-07 09:00:00' },
    { no: 4, type: '立杆', teamId: 'TM3', planQty: 5, deadline: '2027-01-15', createdAt: '2026-12-08 09:00:00' },
    { no: 5, type: '装板', teamId: 'TM3', planQty: 4, deadline: '2027-01-10', createdAt: '2026-12-10 09:00:00' },
    { no: 6, type: '立杆', teamId: 'TM2', planQty: 4, deadline: '2026-12-20', createdAt: '2026-12-02 09:00:00' }
  ]
  WO_DEFS.forEach((d) => {
    const woNo = `WO-2026-${pad(d.no, 3)}`
    workOrders.push({
      id: woNo,
      woNo,
      projectId: 'P1',
      teamId: d.teamId,
      type: d.type,
      planQty: d.planQty,
      doneQty: 0,
      deadline: d.deadline,
      status: '待开始',
      bom: bomForType(d.type),
      createdAt: d.createdAt
    })
  })

  // ---- 设备池：按工单 BOM 生成已签收设备（含少量拦截样例） ----
  let devPoleSeq = 1
  let devLampSeq = 1
  let devCtrlSeq = 1
  const makeDevice = (type, wo, model) => {
    let code, maker, assetCode, net = ''
    if (type === 'pole') {
      code = `PL-${pad(devPoleSeq++, 4)}`
      maker = '市政杆件厂'
      assetCode = `SZ-${code}`
    } else if (type === 'lamp') {
      code = `FAC-L${pad(devLampSeq++, 4)}`
      maker = '华灯厂'
      assetCode = `HD-${code}`
    } else {
      const n = devCtrlSeq++
      code = `FAC-C${pad(n, 4)}`
      maker = '智控厂'
      assetCode = `ZK-${code}`
      net = `NET-C${pad(n, 4)}`
    }
    const dev = { code, type, maker, model, assetCode, net, woId: wo.id, outbound: `LY-2026-${pad(parseInt(wo.woNo.slice(-3), 10), 3)}`, status: '已签收', boundPoleId: '' }
    devicePool.push(dev)
    return dev
  }
  workOrders.forEach((wo) => {
    ;['pole', 'lamp', 'ctrl'].forEach((slot) => {
      const b = wo.bom[slot]
      if (!b || !b.qty) return
      for (let i = 0; i < wo.planQty * b.qty; i++) makeDevice(slot, wo, b.model)
    })
  })

  // ---- 二维码（全局流水 WB-2026-0001，生成时不带道路信息）----
  const makePlate = (no, batchNo, status, extra = {}) => {
    const plateNo = `WB-2026-${pad(no, 4)}`
    const p = {
      id: 'PL-' + plateNo,
      plateNo,
      batchNo,
      status,
      issuedTo: '',
      issuedWo: '',
      poleId: '',
      version: 1,
      replacedBy: '',
      replaceReason: '',
      createdAt: '2026-12-01 10:00:00',
      history: [{ at: '2026-12-01 10:00:00', action: '生成二维码', note: `批量生成（${batchNo}），不带道路信息` }],
      ...extra
    }
    plates.push(p)
    return p
  }

  // ---- 杆位档案（已上报：归属道路由现场定位 + 道路信息确定）----
  // spec: [工单号, 道路, 沿线比例 t, 道路侧, 桩号, 位置描述, 精度m, 状态, 上报人, 上报时间, 额外偏移(米, 正=偏北)]
  const POLE_SPECS = [
    ['WO-2026-001', 'R6', 0.3, '东侧', 'K0+100', '公交站台东侧', 3.2, '验收通过', 'W1', '2026-12-12 10:20:00'],
    ['WO-2026-001', 'R6', 0.38, '东侧', 'K0+150', '湖滨公园东侧', 4.1, '待验收', 'W1', '2026-12-20 15:10:00'],
    ['WO-2026-001', 'R7', 0.4, '西侧', 'K0+320', '江边步道旁', 9.6, '待复测', 'W1', '2026-12-21 09:40:00', -20],
    ['WO-2026-001', 'R1', 0.5, '北侧', 'K0+880', '五一广场北侧', 2.8, '验收通过', 'W2', '2026-12-13 11:00:00'],
    ['WO-2026-002', 'R6', 0.46, '南侧', 'K0+210', '潇湘路口南侧', 3.5, '驳回待整改', 'W2', '2026-12-19 14:20:00'],
    ['WO-2026-002', 'R7', 0.44, '东侧', 'K0+360', '江边绿化带东侧', 4.0, '待验收', 'W1', '2026-12-22 10:05:00'],
    ['WO-2026-002', 'R2', 0.3, '东侧', 'K0+540', '侯家塘北口', 3.9, '待验收', 'W2', '2026-12-23 16:30:00'],
    ['WO-2026-003', 'R4', 0.3, '西侧', 'K0+450', '湖南大学西门', 3.0, '验收通过', 'W4', '2026-12-14 09:30:00'],
    ['WO-2026-003', 'R4', 0.33, '西侧', 'K0+500', '岳麓书院西侧', 3.3, '验收通过', 'W4', '2026-12-14 09:50:00'],
    ['WO-2026-003', 'R5', 0.4, '北侧', 'K0+620', '市政府北侧', 11.2, '验收通过', 'W5', '2026-12-15 10:10:00'],
    ['WO-2026-003', 'R5', 0.43, '北侧', 'K0+680', '银盆岭北侧', 4.6, '验收通过', 'W5', '2026-12-15 10:30:00'],
    ['WO-2026-004', 'R1', 0.514, '南侧', 'K0+920', '芙蓉广场南侧', 3.6, '待验收', 'W7', '2026-12-24 11:20:00'],
    ['WO-2026-004', 'R1', 0.528, '南侧', 'K0+970', '建湘路口南侧', 4.4, '待验收', 'W8', '2026-12-24 11:45:00'],
    ['WO-2026-006', 'R2', 0.32, '西侧', 'K0+580', '侯家塘西', 3.1, '验收通过', 'W4', '2026-12-11 09:10:00'],
    ['WO-2026-006', 'R2', 0.34, '西侧', 'K0+630', '南二环北口', 3.4, '验收通过', 'W4', '2026-12-11 09:35:00'],
    ['WO-2026-006', 'R3', 0.5, '东侧', 'K0+700', '太平街口东侧', 2.9, '验收通过', 'W5', '2026-12-12 14:00:00'],
    ['WO-2026-006', 'R3', 0.53, '东侧', 'K0+760', '橘子洲大桥东', 3.7, '验收通过', 'W5', '2026-12-12 14:20:00']
  ]
  const POLE_STATUS_TO_PLATE = { 待验收: '初采待确认', 待复测: '待复测', 验收通过: '验收通过', 驳回待整改: '待整改' }

  POLE_SPECS.forEach((sp, i) => {
    const [woId, roadId, t, roadSide, stakeNo, desc, accuracy, status, workerId, submittedAt, offM] = sp
    const road = roadOf(roadId)
    const wo = workOrders.find((w) => w.id === woId)
    const worker = workerOf(workerId)
    const plateNo = `WB-2026-${pad(i + 1, 4)}`
    const plate = makePlate(i + 1, i < 12 ? 'PC-2026-01' : 'PC-2026-02', POLE_STATUS_TO_PLATE[status], {
      issuedTo: wo.teamId,
      issuedWo: wo.id,
      poleId: 'PO-' + plateNo,
      createdAt: '2026-12-01 10:00:00'
    })
    plate.history.push({ at: submittedAt, action: '扫码绑定并上报', note: `${worker.name} 上报：${road.name} ${roadSide}` })
    if (status === '验收通过') plate.history.push({ at: '2026-12-16 10:00:00', action: '验收通过', note: '验收通过' })
    if (status === '驳回待整改') plate.history.push({ at: '2026-12-25 10:30:00', action: '验收驳回', note: '全景照片不清晰，请重拍并核对道路侧' })

    const [blng, blat] = interpolatePolyline(road.points, t)
    const jitter = (rnd() - 0.5) * 0.00003
    let pLng = blng + jitter * 0.5
    let pLat = blat + jitter
    if (offM) {
      // 沿道路法线方向偏移（米），用于演示「超差」杆位
      const [aLng, aLat] = interpolatePolyline(road.points, Math.max(0, t - 0.02))
      const [bLng, bLat] = interpolatePolyline(road.points, Math.min(1, t + 0.02))
      const kk = Math.cos((blat * Math.PI) / 180)
      const dx = (bLng - aLng) * 111320 * kk
      const dy = (bLat - aLat) * 110540
      const len = Math.hypot(dx, dy) || 1
      pLng += ((-dy / len) * offM) / (111320 * kk)
      pLat += ((dx / len) * offM) / 110540
    }
    const lng = Number(pLng.toFixed(6))
    const lat = Number(pLat.toFixed(6))
    const grade = gradeFor(accuracy)
    const { t: posT, dist } = projectOnPolyline(lng, lat, road.points)

    const pole = {
      id: 'PO-' + plateNo,
      code: plateNo,
      plateNo,
      woId,
      teamId: wo.teamId,
      workerId,
      workerName: worker.name,
      roadId: road.id,
      roadName: road.name,
      stakeNo,
      roadSide,
      desc,
      lng,
      lat,
      accuracy,
      grade,
      mapAux: '',
      photos: [{ kind: 'panorama', name: `全景-${plateNo}.jpg`, exif: null }],
      devices: { pole: '', lamp: '', ctrl: '' },
      selfCheck: [],
      positionStatus: status,
      verify: status === '验收通过' ? '通过' : status === '驳回待整改' ? '驳回' : '待验收',
      verifyRemark: status === '驳回待整改' ? '全景照片不清晰，请重拍并核对道路侧' : '',
      offsetM: Number(dist.toFixed(1)),
      posT: Number(posT.toFixed(4)),
      submittedAt,
      createdAt: submittedAt,
      rectifyCount: status === '驳回待整改' ? 1 : 0
    }
    // 绑定该工单已签收设备（按上报顺序依次占用下一个空闲设备）
    ;['pole', 'lamp', 'ctrl'].forEach((slot) => {
      const b = wo.bom[slot]
      if (!b || !b.qty) return
      const dev = devicePool.find((d) => d.type === slot && d.woId === woId && d.status === '已签收' && !d.boundPoleId && d.model === b.model)
      if (dev) {
        dev.boundPoleId = pole.id
        pole.devices[slot] = dev.code
      }
    })
    const needSlots = ['pole', 'lamp', 'ctrl'].filter((s) => wo.bom[s] && wo.bom[s].qty > 0)
    pole.selfCheck = [
      { name: '二维码已扫码识别并绑定当前杆位', ok: true },
      { name: needSlots.length ? `杆体/灯具/控制器挂接完成（${needSlots.length}/${needSlots.length}）` : '本任务无需挂接设备', ok: true },
      { name: `位置初采完成（${grade} 级，${grade === 'C' ? '待复测' : '初采待确认'}）`, ok: true },
      { name: '周边环境 + 道路全景照片已拍', ok: true },
      { name: '现场无未闭环异常', ok: true }
    ]
    poles.push(pole)
  })

  // 驳回样例生成整改单（施工端「整改任务」可见）
  rectifications.push({
    id: 'RC1',
    type: '杆位',
    targetNo: 'WB-2026-0005',
    poleId: 'PO-WB-2026-0005',
    woId: 'WO-2026-002',
    roadId: 'R6',
    roadName: '湖滨路',
    reason: '全景照片不清晰，请重拍并核对道路侧',
    status: '待整改',
    createdAt: '2026-12-25 10:30:00',
    resolvedAt: '',
    reworkCount: 0
  })

  // ---- 已发放待作业的二维码（发给未完成工单，供施工端扫码） ----
  let seqNo = 18
  workOrders.forEach((wo) => {
    const remaining = wo.planQty - poles.filter((p) => p.woId === wo.id).length
    for (let i = 0; i < remaining; i++) {
      const p = makePlate(seqNo, 'PC-2026-02', '已发放', { issuedTo: wo.teamId, issuedWo: wo.id })
      p.history.push({ at: '2026-12-10 09:00:00', action: '发放', note: `随工单 ${wo.id} 发放给 ${teamOf(wo.teamId).name}` })
      seqNo++
    }
  })
  // ---- 库存已制板二维码 ----
  for (let i = 0; i < 12; i++) {
    makePlate(seqNo, 'PC-2026-03', '已制板')
    seqNo++
  }

  // ---- 拦截样例设备（设备挂接演示：型号不符 / 他工单 / 已退库 / 待签收） ----
  devicePool.push(
    { code: 'FAC-L9007', type: 'lamp', maker: '华灯厂', model: 'LED-60W', assetCode: 'HD-FAC-L9007', net: '', woId: 'WO-2026-001', outbound: 'LY-2026-001', status: '已签收', boundPoleId: '' },
    { code: 'FAC-L7001', type: 'lamp', maker: '华灯厂', model: 'LED-120W', assetCode: 'HD-FAC-L7001', net: '', woId: 'WO-2026-002', outbound: 'LY-2026-002', status: '已签收', boundPoleId: '' },
    { code: 'FAC-L8001', type: 'lamp', maker: '华灯厂', model: 'LED-120W', assetCode: 'HD-FAC-L8001', net: '', woId: 'WO-2026-001', outbound: 'LY-2026-001', status: '已退库', boundPoleId: '' },
    { code: 'PL-0091', type: 'pole', maker: '市政杆件厂', model: '8m 单臂杆', assetCode: 'SZ-PL-0091', net: '', woId: 'WO-2026-001', outbound: 'LY-2026-001', status: '待签收', boundPoleId: '' }
  )

  // ---- 工单状态与已移交数量 ----
  workOrders.forEach((wo) => {
    const ps = poles.filter((p) => p.woId === wo.id)
    wo.doneQty = ps.length
    const hasRect = rectifications.some((r) => r.woId === wo.id && ['待整改', '待复验'].includes(r.status))
    const allPass = ps.length > 0 && ps.every((p) => p.positionStatus === '验收通过')
    if (hasRect) wo.status = '整改中'
    else if (wo.doneQty >= wo.planQty) wo.status = allPass ? '已通过' : '待验收'
    else if (wo.doneQty === 0) wo.status = '待开始'
    else wo.status = '进行中'
  })

  const applications = [
    { id: 'AP1', applyNo: 'RZ-2026-001', teamName: '星城安装施工队', creditCode: '91430100MA4T0001X', qualification: '施工劳务资质', leader: '王勇', phone: '13800001003', projectId: 'P1', remark: '已通过审核并进场施工', status: '已通过', createdAt: '2026-11-05 09:00:00', reviewedAt: '2026-11-05 15:00:00', reviewRemark: '资质齐全，同意入驻（已生成施工队与队长账号）', teamId: 'TM3' },
    { id: 'AP2', applyNo: 'RZ-2026-002', teamName: '天心市政施工队', creditCode: '91430100MA4T0002X', qualification: '市政公用工程施工总承包三级', leader: '周建国', phone: '13900002001', projectId: 'P1', remark: '申请参与照明设施施工', status: '待审核', createdAt: '2026-12-26 10:20:00', reviewedAt: '', reviewRemark: '', teamId: '' }
  ]
  const invites = [
    { id: 'INV1', code: 'ZG2026', teamId: 'TM1', createdBy: '张强', remark: '邀请 刘洋 入场（已使用）', status: '已使用', createdAt: '2026-11-01 09:30:00', usedAt: '2026-11-01 10:00:00', workerId: 'W2' },
    { id: 'INV2', code: 'ZG8899', teamId: 'TM1', createdBy: '张强', remark: '待使用邀请码（演示：施工小程序端注册用）', status: '待使用', createdAt: '2026-12-27 16:00:00', usedAt: '', workerId: '' }
  ]

  return {
    version: STORE_VERSION,
    projects,
    roads,
    teams,
    workers,
    workOrders,
    plates,
    poles,
    devicePool,
    rectifications,
    verifyRecords,
    applications,
    invites,
    config: { ...DEFAULT_CONFIG },
    seq: {
      wo: 7,
      plate: seqNo,
      batch: 4,
      rect: 2,
      verify: 1,
      team: 4,
      worker: 9,
      application: 3,
      invite: 3,
      road: 8,
      devicePole: devPoleSeq,
      deviceLamp: devLampSeq,
      deviceCtrl: devCtrlSeq
    }
  }
}

function loadState() {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(PLATE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || parsed.version !== STORE_VERSION) return null
    return parsed
  } catch (e) {
    return null
  }
}

export const plateState = reactive(loadState() || buildSeed())

// 持久化（localStorage）+ 同源多标签页同步
if (typeof window !== 'undefined') {
  watch(
    plateState,
    (val) => {
      try {
        localStorage.setItem(PLATE_STORAGE_KEY, JSON.stringify(val))
      } catch (e) {
        /* 忽略存储配额异常 */
      }
    },
    { deep: true }
  )
  window.addEventListener('storage', (e) => {
    if (e.key !== PLATE_STORAGE_KEY || !e.newValue) return
    try {
      const parsed = JSON.parse(e.newValue)
      if (parsed && parsed.version === STORE_VERSION) Object.assign(plateState, parsed)
    } catch (err) {
      /* ignore */
    }
  })
}

/** 重置为初始演示数据 */
export function resetPlateStore() {
  const seed = buildSeed()
  Object.keys(plateState).forEach((k) => {
    if (!(k in seed)) delete plateState[k]
  })
  Object.assign(plateState, seed)
  return plateState
}

// ───────────────────────── 查询辅助 ─────────────────────────
export const getProject = (id) => plateState.projects.find((p) => p.id === id)
export const getRoad = (id) => plateState.roads.find((r) => r.id === id)
export const getRoadByName = (name) => plateState.roads.find((r) => r.name === name)
export const getTeam = (id) => plateState.teams.find((t) => t.id === id)
export const getWorker = (id) => plateState.workers.find((w) => w.id === id)
export const getPlate = (plateNo) => plateState.plates.find((p) => p.plateNo === plateNo)
export const getPole = (idOrCode) => plateState.poles.find((p) => p.id === idOrCode || p.code === idOrCode || p.plateNo === idOrCode)
export const getWorkOrder = (id) => plateState.workOrders.find((w) => w.id === id)
export const workersOfTeam = (teamId) => plateState.workers.filter((w) => w.teamId === teamId)
export const polesOfRoad = (roadId) => plateState.poles.filter((p) => p.roadId === roadId)
export const polesOfWorkOrder = (woId) => plateState.poles.filter((p) => p.woId === woId)
export const platesOfWorkOrder = (woId) => plateState.plates.filter((p) => p.issuedWo === woId)
export const stockPlates = () => plateState.plates.filter((p) => p.status === '已制板')

/** 任务/工单状态标签色 */
export function taskStatusTag(status) {
  if (status === '已通过') return 'success'
  if (status === '待验收') return 'warning'
  if (status === '进行中') return 'primary'
  if (status === '整改中') return 'danger'
  return 'info'
}

/** 二维板状态标签色 */
export function plateStatusTag(status) {
  if (status === '验收通过') return 'success'
  if (status === '初采待确认' || status === '待复测') return 'warning'
  if (status === '已作废') return 'info'
  if (status === '待整改') return 'danger'
  if (status === '已发放') return 'primary'
  return 'info'
}

/**
 * 任务/工单完成期限状态（派单列表 / 施工端任务卡共用）
 * 返回 { deadline, daysLeft, overdue, dueSoon, finished, tone, text }
 * tone：done 已完成 / danger 已逾期 / warning 今天到期或 ≤3 天临期 / normal 正常 / none 未设期限
 */
export function taskDeadlineState(task) {
  const deadline = (task && task.deadline) || ''
  if (!deadline) return { deadline: '', daysLeft: null, overdue: false, dueSoon: false, finished: false, tone: 'none', text: '未设期限' }
  const finished = task.status === '已通过' || (task.planQty > 0 && task.doneQty >= task.planQty)
  const daysLeft = Math.round((ymdToLocalMs(deadline) - ymdToLocalMs(todayYmd())) / 86400000)
  if (finished) return { deadline, daysLeft, overdue: false, dueSoon: false, finished: true, tone: 'done', text: '已完成' }
  if (daysLeft < 0) return { deadline, daysLeft, overdue: true, dueSoon: false, finished: false, tone: 'danger', text: `已逾期 ${-daysLeft} 天` }
  if (daysLeft === 0) return { deadline, daysLeft, overdue: false, dueSoon: true, finished: false, tone: 'warning', text: '今天到期' }
  if (daysLeft <= 3) return { deadline, daysLeft, overdue: false, dueSoon: true, finished: false, tone: 'warning', text: `剩余 ${daysLeft} 天` }
  return { deadline, daysLeft, overdue: false, dueSoon: false, finished: false, tone: 'normal', text: `剩余 ${daysLeft} 天` }
}

// ───────────────────────── 道路管理（道路字典：名称 + 走向折线 + 地标） ─────────────────────────
function autoRoadPoints(lengthKm) {
  const span = Math.max(0.3, Number(lengthKm) || 1) * 0.01019
  const idx = plateState.roads.length
  const lng0 = 112.955 + (idx % 5) * 0.008
  const lat0 = 28.183 + (idx % 3) * 0.003
  return [
    [Number(lng0.toFixed(6)), Number(lat0.toFixed(6))],
    [Number((lng0 + span * 0.5).toFixed(6)), Number((lat0 + 0.0004).toFixed(6))],
    [Number((lng0 + span).toFixed(6)), Number(lat0.toFixed(6))]
  ]
}

export function addRoad({ name, templateId, lengthKm, startDesc, endDesc }) {
  const n = String(name || '').trim()
  if (!n) return { ok: false, msg: '请输入道路名称' }
  if (plateState.roads.some((r) => r.name === n)) return { ok: false, msg: `道路「${n}」已存在` }
  const tpl = templateId ? ROAD_PRESETS.find((r) => r.id === templateId) : null
  const points = tpl ? tpl.points.map((p) => [...p]) : autoRoadPoints(lengthKm)
  const landmarks = tpl
    ? tpl.landmarks.map((m) => ({ ...m }))
    : [{ name: startDesc || '起点', t: 0 }, { name: endDesc || '终点', t: 1 }]
  const id = 'R' + plateState.seq.road++
  const road = { id, name: n, points, landmarks, createdAt: todayYmd() }
  plateState.roads.push(road)
  return { ok: true, road }
}

export function updateRoad(id, patch) {
  const r = getRoad(id)
  if (!r) return { ok: false, msg: '道路不存在' }
  const n = patch.name !== undefined ? String(patch.name).trim() : r.name
  if (!n) return { ok: false, msg: '请输入道路名称' }
  if (n !== r.name && plateState.roads.some((x) => x.id !== id && x.name === n)) return { ok: false, msg: `道路「${n}」已存在` }
  const oldName = r.name
  r.name = n
  if (patch.templateId) {
    const tpl = ROAD_PRESETS.find((x) => x.id === patch.templateId)
    if (tpl) {
      r.points = tpl.points.map((p) => [...p])
      r.landmarks = tpl.landmarks.map((m) => ({ ...m }))
    }
  }
  if (patch.lengthKm && !patch.templateId) {
    r.points = autoRoadPoints(patch.lengthKm)
  }
  if (n !== oldName) {
    plateState.poles.forEach((p) => {
      if (p.roadId === id) p.roadName = n
    })
    plateState.rectifications.forEach((x) => {
      if (x.roadId === id) x.roadName = n
    })
  }
  return { ok: true, road: r }
}

export function removeRoad(id) {
  if (plateState.poles.some((p) => p.roadId === id)) return { ok: false, msg: '该道路已有上报杆位，不能删除' }
  const i = plateState.roads.findIndex((r) => r.id === id)
  if (i < 0) return { ok: false, msg: '道路不存在' }
  plateState.roads.splice(i, 1)
  return { ok: true }
}

// ───────────────────────── 施工队与外部人员账号管理 ─────────────────────────
/** 判断外部施工人员账号是否可作业：启用 且 在有效期内 */
export function isWorkerActive(worker) {
  if (!worker) return false
  if (worker.status !== '启用') return false
  const today = todayYmd()
  if (worker.validTo && worker.validTo < today) return false
  if (worker.validFrom && worker.validFrom > today) return false
  return true
}

/** 记录账号最近登录（施工端切换登录账号时调用） */
export function markWorkerLogin(id) {
  const w = getWorker(id)
  if (w) w.lastLogin = nowStr()
}

export function addTeam({ name, leader, phone, credit, qualification }) {
  if (!name || !name.trim()) return { ok: false, msg: '请输入施工队名称' }
  const id = 'TM' + plateState.seq.team++
  const team = { id, name: name.trim(), leader: leader || '', phone: phone || '', credit: Number(credit) || 80, qualification: qualification || '', status: '启用', joinedAt: todayYmd() }
  plateState.teams.push(team)
  return { ok: true, team }
}

export function updateTeam(id, patch) {
  const t = getTeam(id)
  if (!t) return { ok: false, msg: '施工队不存在' }
  Object.assign(t, { name: patch.name ?? t.name, leader: patch.leader ?? t.leader, phone: patch.phone ?? t.phone, credit: patch.credit !== undefined ? Number(patch.credit) || t.credit : t.credit, qualification: patch.qualification ?? t.qualification, status: patch.status ?? t.status })
  return { ok: true, team: t }
}

export function removeTeam(id) {
  if (plateState.workOrders.some((w) => w.teamId === id)) return { ok: false, msg: '该施工队已有施工工单，不能删除（可停用）' }
  if (plateState.workers.some((w) => w.teamId === id)) return { ok: false, msg: '该施工队下仍有工人账号，请先移除或调整' }
  const i = plateState.teams.findIndex((t) => t.id === id)
  if (i < 0) return { ok: false, msg: '施工队不存在' }
  plateState.teams.splice(i, 1)
  return { ok: true }
}

export function addWorker({ teamId, name, phone, account, role, validFrom, validTo }) {
  if (!teamId) return { ok: false, msg: '请选择所属施工队' }
  if (!name || !name.trim()) return { ok: false, msg: '请输入姓名' }
  const acc = (account || phone || '').trim()
  if (!acc) return { ok: false, msg: '请填写登录账号（手机号）' }
  if (plateState.workers.some((w) => w.account === acc)) return { ok: false, msg: `登录账号 ${acc} 已存在（一人一号）` }
  const id = 'W' + plateState.seq.worker++
  const w = {
    id,
    teamId,
    name: name.trim(),
    phone: phone || acc,
    account: acc,
    role: role || '工人',
    status: '启用',
    validFrom: validFrom || todayYmd(),
    validTo: validTo || '2027-03-31',
    lastLogin: '',
    device: ''
  }
  plateState.workers.push(w)
  return { ok: true, worker: w }
}

export function updateWorker(id, patch) {
  const w = getWorker(id)
  if (!w) return { ok: false, msg: '工人账号不存在' }
  if (patch.account && patch.account !== w.account && plateState.workers.some((x) => x.account === patch.account)) {
    return { ok: false, msg: `登录账号 ${patch.account} 已存在（一人一号）` }
  }
  Object.assign(w, {
    teamId: patch.teamId ?? w.teamId,
    name: patch.name ?? w.name,
    phone: patch.phone ?? w.phone,
    account: patch.account ?? w.account,
    role: patch.role ?? w.role,
    validFrom: patch.validFrom ?? w.validFrom,
    validTo: patch.validTo ?? w.validTo
  })
  return { ok: true, worker: w }
}

export function setWorkerStatus(id, status) {
  const w = getWorker(id)
  if (!w) return { ok: false, msg: '工人账号不存在' }
  w.status = status === '停用' ? '停用' : '启用'
  return { ok: true, worker: w }
}

export function removeWorker(id) {
  const i = plateState.workers.findIndex((w) => w.id === id)
  if (i < 0) return { ok: false, msg: '工人账号不存在' }
  plateState.workers.splice(i, 1)
  return { ok: true }
}

// ───────────────────────── 施工队入驻申请（外部注册审核） ─────────────────────────
/** 外部施工队提交入驻申请（未登录也可提交；也可由照明公司代录） */
export function submitApplication({ teamName, creditCode, qualification, leader, phone, projectId, remark }) {
  if (!teamName || !teamName.trim()) return { ok: false, msg: '请输入施工队名称' }
  if (!leader || !leader.trim()) return { ok: false, msg: '请输入队长姓名' }
  if (!/^1\d{10}$/.test(String(phone || '').trim())) return { ok: false, msg: '请输入正确的队长手机号（作为登录账号）' }
  if (plateState.applications.some((a) => a.status === '待审核' && a.teamName === teamName.trim())) return { ok: false, msg: '该施工队已有待审核的入驻申请' }
  const no = plateState.seq.application++
  const app = {
    id: 'AP' + no,
    applyNo: `RZ-2026-${pad(no, 3)}`,
    teamName: teamName.trim(),
    creditCode: creditCode || '',
    qualification: qualification || '',
    leader: leader.trim(),
    phone: phone.trim(),
    projectId: projectId || '',
    remark: remark || '',
    status: '待审核',
    createdAt: nowStr(),
    reviewedAt: '',
    reviewRemark: '',
    teamId: ''
  }
  plateState.applications.unshift(app)
  return { ok: true, application: app }
}

/** 照明公司审核入驻申请：通过 → 自动生成施工队档案 + 队长账号（账号=手机号）；退回 → 填写原因 */
export function reviewApplication(id, pass, remark) {
  const app = plateState.applications.find((a) => a.id === id)
  if (!app) return { ok: false, msg: '申请不存在' }
  if (app.status !== '待审核') return { ok: false, msg: '该申请已处理' }
  if (!pass) {
    app.status = '已退回'
    app.reviewedAt = nowStr()
    app.reviewRemark = remark || '资质材料不完整'
    return { ok: true, application: app }
  }
  if (plateState.teams.some((t) => t.name === app.teamName)) return { ok: false, msg: '已存在同名施工队' }
  if (plateState.workers.some((w) => w.account === app.phone)) return { ok: false, msg: `登录账号 ${app.phone} 已被占用` }
  const teamRes = addTeam({ name: app.teamName, leader: app.leader, phone: app.phone, credit: 85, qualification: app.qualification })
  if (!teamRes.ok) return teamRes
  const workerRes = addWorker({ teamId: teamRes.team.id, name: app.leader, phone: app.phone, account: app.phone, role: '队长', validFrom: todayYmd(), validTo: '2027-03-31' })
  if (!workerRes.ok) return workerRes
  app.status = '已通过'
  app.reviewedAt = nowStr()
  app.reviewRemark = remark || '审核通过，已生成施工队与队长账号'
  app.teamId = teamRes.team.id
  return { ok: true, application: app, team: teamRes.team, worker: workerRes.worker }
}

// ───────────────────────── 邀请码（队长邀请工人自助注册） ─────────────────────────
export function createInvite(teamId, createdBy, remark) {
  const team = getTeam(teamId)
  if (!team) return { ok: false, msg: '施工队不存在' }
  if (team.status === '停用') return { ok: false, msg: '该施工队已停用，不能生成邀请码' }
  const no = plateState.seq.invite++
  let code = 'ZG' + String(1000 + ((no * 137) % 9000))
  while (plateState.invites.some((i) => i.code === code && i.status === '待使用')) {
    code = 'ZG' + String(1000 + Math.floor(Math.random() * 9000))
  }
  const inv = { id: 'INV' + no, code, teamId, createdBy: createdBy || team.leader || '', remark: remark || '', status: '待使用', createdAt: nowStr(), usedAt: '', workerId: '' }
  plateState.invites.unshift(inv)
  return { ok: true, invite: inv }
}

export function revokeInvite(id) {
  const inv = plateState.invites.find((i) => i.id === id)
  if (!inv) return { ok: false, msg: '邀请码不存在' }
  if (inv.status !== '待使用') return { ok: false, msg: '仅「待使用」邀请码可撤销' }
  inv.status = '已失效'
  return { ok: true }
}

/** 工人在施工小程序端输入邀请码自助注册（姓名 + 手机号 → 生成工人账号） */
export function registerWorkerByInvite({ code, name, phone }) {
  const inv = plateState.invites.find((i) => i.code === String(code || '').trim().toUpperCase())
  if (!inv) return { ok: false, msg: '邀请码无效' }
  if (inv.status !== '待使用') return { ok: false, msg: `邀请码${inv.status === '已使用' ? '已被使用' : '已失效'}` }
  const team = getTeam(inv.teamId)
  if (!team) return { ok: false, msg: '施工队不存在' }
  if (!name || !name.trim()) return { ok: false, msg: '请输入姓名' }
  const p = String(phone || '').trim()
  if (!/^1\d{10}$/.test(p)) return { ok: false, msg: '请输入正确的手机号（作为登录账号）' }
  const r = addWorker({ teamId: inv.teamId, name: name.trim(), phone: p, account: p, role: '工人', validFrom: todayYmd(), validTo: '2027-03-31' })
  if (!r.ok) return r
  inv.status = '已使用'
  inv.usedAt = nowStr()
  inv.workerId = r.worker.id
  return { ok: true, worker: r.worker, invite: inv }
}

/** 角色权限矩阵（用于「施工队与账号」页权限说明） */
export const ROLE_PERMISSIONS = [
  { role: '照明公司管理员', owner: '照明公司', allow: '全部权限：道路管理、工单派单（施工队/类型/数量/完成期限/BOM）、二维码生成/发放/换板、杆位验收与整改、施工队入驻审核、账号启停', deny: '—' },
  { role: '照明公司验收员 / 监理', owner: '照明公司', allow: '查看验收材料（道路/桩号/道路侧/定位/照片 EXIF/设备/自检）、通过 / 驳回 / 批量通过、整改复验、按道路对比报告', deny: '不可派单、不可改道路、不可管理账号' },
  { role: '施工队队长', owner: '外部施工队', allow: '查看本队工单与上报记录、生成邀请码邀请本队工人、申请停用本队工人（照明公司备案）', deny: '不可验收、不可看其它队伍、不可改道路' },
  { role: '施工队工人', owner: '外部施工队', allow: '仅本队工单：扫码识别二维码板、位置初采（定位/道路/桩号/道路侧/照片）、设备挂接、自检移交、整改重报', deny: '不可验收、不可看其它队伍数据、不可导出' }
]

// ───────────────────────── 二维码（二维板）：全局流水、不带道路信息 ─────────────────────────
/** 批量生成二维码：全局流水号 WB-YYYY-0001 起，生成时不带任何道路信息 */
export function generatePlates(count) {
  const n = Number(count) || 0
  if (n <= 0) return { ok: false, msg: '请输入生成数量' }
  if (n > 200) return { ok: false, msg: '单次最多生成 200 块' }
  const y = new Date().getFullYear()
  const batchNo = `PC-${y}-${pad(plateState.seq.batch++, 2)}`
  const created = []
  for (let i = 0; i < n; i++) {
    const no = plateState.seq.plate++
    const plateNo = `WB-${y}-${pad(no, 4)}`
    const p = {
      id: 'PL-' + plateNo,
      plateNo,
      batchNo,
      status: '已制板',
      issuedTo: '',
      issuedWo: '',
      poleId: '',
      version: 1,
      replacedBy: '',
      replaceReason: '',
      createdAt: nowStr(),
      history: [{ at: nowStr(), action: '生成二维码', note: `批量生成（${batchNo}），不带道路信息` }]
    }
    plateState.plates.push(p)
    created.push(p)
  }
  return { ok: true, created, batchNo }
}

/** 批量发放二维码给施工队（可关联工单）；不指定数量时按传入 plateNos 发放 */
export function issuePlates({ teamId, woId, count, plateNos }) {
  const team = getTeam(teamId)
  if (!team) return { ok: false, msg: '请选择施工队' }
  if (team.status === '停用') return { ok: false, msg: '该施工队已停用，不能发放' }
  let wo = null
  if (woId) {
    wo = getWorkOrder(woId)
    if (!wo) return { ok: false, msg: '工单不存在' }
    if (wo.teamId !== teamId) return { ok: false, msg: '工单不属于所选施工队' }
  }
  let targets = []
  if (Array.isArray(plateNos) && plateNos.length) {
    targets = plateNos.map((no) => getPlate(no)).filter((p) => p && p.status === '已制板')
    if (!targets.length) return { ok: false, msg: '所选二维码不是「已制板」状态，不能发放' }
  } else {
    const n = Number(count) || 0
    if (n <= 0) return { ok: false, msg: '请填写发放数量' }
    const stock = plateState.plates.filter((p) => p.status === '已制板')
    if (stock.length < n) return { ok: false, msg: `库存「已制板」二维码只有 ${stock.length} 块，请先生成二维码` }
    targets = stock.slice(0, n)
  }
  const now = nowStr()
  targets.forEach((p) => {
    p.status = '已发放'
    p.issuedTo = teamId
    p.issuedWo = wo ? wo.id : ''
    p.history.push({ at: now, action: '发放', note: `发放给 ${team.name}${wo ? '（工单 ' + wo.id + '）' : ''}` })
  })
  return { ok: true, plates: targets }
}

/** 更换/替换二维码板：旧板作废，新板继承杆位绑定，版本 +1 */
export function replacePlate(oldPlateNo, reason) {
  const old = getPlate(oldPlateNo)
  if (!old) return { ok: false, msg: '二维码不存在' }
  if (old.status === '已作废') return { ok: false, msg: '该二维码已作废' }
  if (!old.poleId) return { ok: false, msg: '该二维码尚未绑定杆位，无需更换' }
  const version = (old.version || 1) + 1
  const base = old.plateNo.replace(/-R\d+$/, '')
  const newPlateNo = `${base}-R${version}`
  if (getPlate(newPlateNo)) return { ok: false, msg: '新版本二维码已存在' }
  const now = nowStr()
  const pole = plateState.poles.find((p) => p.id === old.poleId)
  const np = {
    id: 'PL-' + newPlateNo,
    plateNo: newPlateNo,
    batchNo: old.batchNo,
    status: old.status,
    issuedTo: old.issuedTo,
    issuedWo: old.issuedWo,
    poleId: old.poleId,
    version,
    replacedBy: '',
    replaceReason: '',
    createdAt: now,
    history: [{ at: now, action: '更换替换', note: `替换 ${old.plateNo}（${reason || '现场破损'}），继承杆位 ${pole ? pole.code : ''}` }]
  }
  plateState.plates.push(np)
  old.status = '已作废'
  old.replacedBy = newPlateNo
  old.replaceReason = reason || '现场破损'
  old.history.push({ at: now, action: '作废', note: `更换为 ${newPlateNo}（${reason || '现场破损'}）` })
  if (pole) {
    pole.plateNo = newPlateNo
    pole.plateNoHistory = [...(pole.plateNoHistory || []), { from: old.plateNo, to: newPlateNo, at: now }]
  }
  return { ok: true, plate: np }
}

// ───────────────────────── 工单（直接派给施工队，不指定线路/路段/号段） ─────────────────────────
/** 根据杆位档案刷新工单状态与已移交数量 */
function refreshWoStatus(wo) {
  if (!wo) return
  const ps = plateState.poles.filter((p) => p.woId === wo.id)
  wo.doneQty = ps.length
  const hasRect = plateState.rectifications.some((r) => r.woId === wo.id && ['待整改', '待复验'].includes(r.status))
  const allPass = ps.length > 0 && ps.every((p) => p.positionStatus === '验收通过')
  if (hasRect) wo.status = '整改中'
  else if (wo.doneQty >= wo.planQty) wo.status = allPass ? '已通过' : '待验收'
  else if (wo.doneQty === 0) wo.status = '待开始'
  else wo.status = '进行中'
}

/** 生成工单 BOM 对应的已签收设备池（照明公司派单时自动领用签收，施工端扫码挂接时校验） */
function generatePoolForWo(wo) {
  const outbound = `LY-2026-${pad(parseInt(String(wo.woNo).slice(-3), 10), 3)}`
  ;['pole', 'lamp', 'ctrl'].forEach((slot) => {
    const b = wo.bom[slot]
    if (!b || !b.qty) return
    for (let i = 0; i < wo.planQty * b.qty; i++) {
      let code, maker, assetCode, net = ''
      if (slot === 'pole') {
        code = `PL-${pad(plateState.seq.devicePole++, 4)}`
        maker = '市政杆件厂'
        assetCode = `SZ-${code}`
      } else if (slot === 'lamp') {
        code = `FAC-L${pad(plateState.seq.deviceLamp++, 4)}`
        maker = '华灯厂'
        assetCode = `HD-${code}`
      } else {
        const n = plateState.seq.deviceCtrl++
        code = `FAC-C${pad(n, 4)}`
        maker = '智控厂'
        assetCode = `ZK-${code}`
        net = `NET-C${pad(n, 4)}`
      }
      plateState.devicePool.push({ code, type: slot, maker, model: b.model, assetCode, net, woId: wo.id, outbound, status: '已签收', boundPoleId: '' })
    }
  })
}

/** 派单给施工队：类型 + 计划数量 + 完成期限（必填）；自动发放计划数量二维码 + 生成已签收设备池 */
export function assignWorkOrder({ type, teamId, planQty, deadline, projectId }) {
  if (!TASK_TYPES.includes(type)) return { ok: false, msg: '请选择任务类型' }
  const team = getTeam(teamId)
  if (!team) return { ok: false, msg: '请选择施工队' }
  if (team.status === '停用') return { ok: false, msg: '该施工队已停用，不能派单' }
  const qty = Number(planQty) || 0
  if (qty <= 0 || qty > 30) return { ok: false, msg: '计划数量应为 1~30' }
  const due = String(deadline || '').trim()
  if (!due) return { ok: false, msg: '请设置任务完成期限（截止日期）' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) return { ok: false, msg: '完成期限格式不正确，请重新选择' }
  const today = todayYmd()
  if (due < today) return { ok: false, msg: `完成期限不能早于今天（${today}）` }
  const pid = projectId || plateState.projects[0]?.id || 'P1'
  const proj = getProject(pid)
  if (proj && proj.endDate && due > proj.endDate) return { ok: false, msg: `完成期限不能晚于项目结束日期（${proj.endDate}）` }
  const stock = plateState.plates.filter((p) => p.status === '已制板')
  if (stock.length < qty) return { ok: false, msg: `库存二维码不足（已制板 ${stock.length} 块），请先到「二维板管理」生成至少 ${qty} 块二维码` }
  const no = plateState.seq.wo++
  const woNo = `WO-2026-${pad(no, 3)}`
  const wo = {
    id: woNo,
    woNo,
    projectId: pid,
    teamId,
    type,
    planQty: qty,
    doneQty: 0,
    deadline: due,
    status: '待开始',
    bom: bomForType(type),
    createdAt: nowStr()
  }
  plateState.workOrders.unshift(wo)
  // 自动发放计划数量二维码给该工单/施工队
  const targets = stock.slice(0, qty)
  const now = nowStr()
  targets.forEach((p) => {
    p.status = '已发放'
    p.issuedTo = teamId
    p.issuedWo = wo.id
    p.history.push({ at: now, action: '发放', note: `随工单 ${wo.id} 发放给 ${team.name}` })
  })
  generatePoolForWo(wo)
  return { ok: true, wo, issued: targets.length }
}

/** 撤销工单（仅未开工：无杆位上报）：回收二维码与设备池 */
export function cancelWorkOrder(id) {
  const wo = getWorkOrder(id)
  if (!wo) return { ok: false, msg: '工单不存在' }
  if (plateState.poles.some((p) => p.woId === id)) return { ok: false, msg: '该工单已有杆位上报，不能撤销' }
  plateState.plates.forEach((p) => {
    if (p.issuedWo === id && p.status === '已发放') {
      p.status = '已制板'
      p.issuedTo = ''
      p.issuedWo = ''
      p.history.push({ at: nowStr(), action: '工单撤销回收', note: `工单 ${id} 撤销，二维码回收为已制板` })
    }
  })
  plateState.devicePool = plateState.devicePool.filter((d) => d.woId !== id)
  const i = plateState.workOrders.findIndex((w) => w.id === id)
  if (i >= 0) plateState.workOrders.splice(i, 1)
  return { ok: true }
}

// ───────────────────────── 施工端上报：扫码 + 位置初采 + 设备挂接 + 自检移交 ─────────────────────────
/** 校验设备是否可挂接到指定工单的槽位（型号/工单/签收状态/是否被占用） */
export function checkDeviceForWo({ woId, slot, code, excludePoleId = '' }) {
  const wo = getWorkOrder(woId)
  if (!wo) return { ok: false, msg: '工单不存在' }
  const bom = wo.bom && wo.bom[slot]
  const norm = String(code || '').trim().toUpperCase()
  const dev = plateState.devicePool.find((d) => d.code.toUpperCase() === norm)
  if (!dev) return { ok: false, msg: `未知设备编码 ${code}，不能挂接` }
  if (dev.type !== slot) return { ok: false, msg: `${SLOT_LABEL[slot]}只能挂接对应类型设备（${dev.code} 类型不符）` }
  if (dev.status !== '已签收') return { ok: false, msg: `${dev.code} 当前状态为「${dev.status}」，不可挂接` }
  if (dev.woId !== wo.id) return { ok: false, msg: `${dev.code} 属于其他工单（${dev.woId}），不可挂接` }
  if (!bom || !bom.qty) return { ok: false, msg: '本工单该槽位无需挂接设备' }
  if (dev.model !== bom.model) return { ok: false, msg: `型号不符：${dev.code} 为 ${dev.model}，任务要求 ${bom.model}` }
  if (dev.boundPoleId && dev.boundPoleId !== excludePoleId) return { ok: false, msg: `${dev.code} 已被其他杆位挂接` }
  return { ok: true, device: dev }
}

function validateDevices(wo, devices, excludePoleId = '') {
  const bom = wo.bom || {}
  const out = {}
  const used = new Set()
  for (const slot of ['pole', 'lamp', 'ctrl']) {
    const qty = bom[slot] && bom[slot].qty ? Number(bom[slot].qty) : 0
    if (qty <= 0) continue
    const code = devices && devices[slot] ? String(devices[slot]).trim() : ''
    if (!code) return { ok: false, msg: `请挂接${SLOT_LABEL[slot]}` }
    if (used.has(code.toUpperCase())) return { ok: false, msg: '同一设备不能重复挂接' }
    const r = checkDeviceForWo({ woId: wo.id, slot, code, excludePoleId })
    if (!r.ok) return r
    used.add(code.toUpperCase())
    out[slot] = code
  }
  return { ok: true, devices: out }
}

function buildSelfCheck({ plate, road, roadSide, grade, photo, devices, wo }) {
  const bom = (wo && wo.bom) || {}
  const needSlots = ['pole', 'lamp', 'ctrl'].filter((s) => bom[s] && bom[s].qty > 0)
  const boundN = needSlots.filter((s) => devices && devices[s]).length
  return [
    { name: '二维码已扫码识别并绑定当前杆位', ok: !!plate },
    { name: needSlots.length ? `杆体/灯具/控制器挂接完成（${boundN}/${needSlots.length}）` : '本任务无需挂接设备', ok: boundN === needSlots.length },
    { name: `位置初采完成（${grade} 级，${grade === 'C' ? '待复测' : '初采待确认'}）`, ok: !!road && !!roadSide },
    { name: '周边环境 + 道路全景照片已拍', ok: !!(photo && photo.name) },
    { name: '现场无未闭环异常', ok: true }
  ]
}

/** 校验位置初采参数（提交/整改共用）：返回 { ok, msg, road, grade, posT, offsetM } */
function checkPositionInput({ lng, lat, accuracy, roadId, stakeNo, roadSide, photo }) {
  const cfg = plateState.config
  const road = getRoad(roadId)
  if (!road) return { ok: false, msg: '请选择所在道路' }
  if (!ROAD_SIDES.includes(roadSide)) return { ok: false, msg: '请选择道路侧' }
  const st = String(stakeNo || '').trim()
  if (st && !/^K\d+\+\d{3}(\.\d)?$/.test(st)) return { ok: false, msg: '桩号格式应为 K{公里}+{三位米数}，如 K0+120' }
  if (lng == null || lat == null) return { ok: false, msg: '请先获取定位' }
  const grade = gradeFor(accuracy)
  if (grade === 'D') return { ok: false, msg: `定位精度 ${Number(accuracy).toFixed(1)}m 属于 D 级（>${cfg.gradeC}m），请走到空旷处重新定位` }
  const { t: posT, dist: offsetM } = projectOnPolyline(lng, lat, road.points)
  if (offsetM > cfg.corridorBuffer) return { ok: false, msg: `定位与所选道路不一致（距${road.name} ${offsetM.toFixed(0)}m，超过${cfg.corridorBuffer}m），请核对道路或重新定位` }
  if (!photo || !photo.name) return { ok: false, msg: '请拍摄周边环境 + 道路全景照片' }
  return { ok: true, road, grade, posT: Number(posT.toFixed(4)), offsetM: Number(offsetM.toFixed(1)), stakeNo: st }
}

/** 施工端提交移交：扫码绑定二维码 + 位置初采 + 设备挂接 + 自检 → 生成杆位档案（归属道路由现场上报确定） */
export function submitPolePosition({ woId, plateNo, workerId, roadId, stakeNo, roadSide, desc, lng, lat, accuracy, mapAux, photo, devices }) {
  const wo = getWorkOrder(woId)
  if (!wo) return { ok: false, msg: '工单不存在' }
  const worker = getWorker(workerId)
  if (!isWorkerActive(worker)) return { ok: false, msg: '账号已停用或不在有效期内，无法上报（请联系照明公司管理员）' }
  if (worker.teamId !== wo.teamId) return { ok: false, msg: '该工单不属于你所在的施工队' }
  if (wo.doneQty >= wo.planQty) return { ok: false, msg: '该工单计划数量已全部完成' }
  const plate = getPlate(plateNo)
  if (!plate) return { ok: false, msg: '请先扫码识别二维板二维码' }
  if (plate.status !== '已发放') return { ok: false, msg: `二维码 ${plate.plateNo} 当前状态为「${plate.status}」，不能重复绑定` }
  if (plate.issuedTo !== wo.teamId || (plate.issuedWo && plate.issuedWo !== wo.id)) return { ok: false, msg: `二维码 ${plate.plateNo} 未发放给本工单，请核对` }
  const chk = checkPositionInput({ lng, lat, accuracy, roadId, stakeNo, roadSide, photo })
  if (!chk.ok) return chk
  const devRes = validateDevices(wo, devices, '')
  if (!devRes.ok) return devRes

  const now = nowStr()
  const poleId = 'PO-' + plate.plateNo
  const pole = {
    id: poleId,
    code: plate.plateNo,
    plateNo: plate.plateNo,
    woId: wo.id,
    teamId: wo.teamId,
    workerId,
    workerName: worker.name,
    roadId: chk.road.id,
    roadName: chk.road.name,
    stakeNo: chk.stakeNo,
    roadSide,
    desc: String(desc || '').trim(),
    lng,
    lat,
    accuracy: accuracy ?? 10,
    grade: chk.grade,
    mapAux: mapAux || '',
    photos: [{ kind: 'panorama', name: photo.name, exif: photo.exif || null }],
    devices: devRes.devices,
    selfCheck: buildSelfCheck({ plate, road: chk.road, roadSide, grade: chk.grade, photo, devices: devRes.devices, wo }),
    positionStatus: chk.grade === 'C' ? '待复测' : '待验收',
    verify: '待验收',
    verifyRemark: '',
    offsetM: chk.offsetM,
    posT: chk.posT,
    submittedAt: now,
    createdAt: now,
    rectifyCount: 0
  }
  plateState.poles.push(pole)
  plate.status = chk.grade === 'C' ? '待复测' : '初采待确认'
  plate.poleId = pole.id
  plate.history.push({ at: now, action: '扫码绑定并上报', note: `${worker.name} 上报：${chk.road.name} ${roadSide}${chk.stakeNo ? ' ' + chk.stakeNo : ''}` })
  Object.values(devRes.devices).forEach((code) => {
    const d = plateState.devicePool.find((x) => x.code === code)
    if (d) d.boundPoleId = pole.id
  })
  refreshWoStatus(wo)
  return { ok: true, pole, plate }
}

/** 施工端整改重报：重新位置初采（定位/道路/桩号/道路侧/照片）→ 待复验 */
export function submitPoleRectify({ poleId, workerId, lng, lat, accuracy, roadId, stakeNo, roadSide, desc, photo }) {
  const pole = getPole(poleId)
  if (!pole) return { ok: false, msg: '杆位不存在' }
  const rect = plateState.rectifications.find((r) => r.poleId === pole.id && ['待整改', '待复验'].includes(r.status))
  if (!rect) return { ok: false, msg: '未找到待处理的整改单' }
  if (rect.status !== '待整改') return { ok: false, msg: '该整改单已提交，等待复验' }
  const worker = getWorker(workerId)
  if (!isWorkerActive(worker)) return { ok: false, msg: '账号已停用或不在有效期内，无法上报（请联系照明公司管理员）' }
  if (worker.teamId !== pole.teamId) return { ok: false, msg: '该整改单不属于你所在的施工队' }
  const chk = checkPositionInput({ lng, lat, accuracy, roadId, stakeNo, roadSide, photo })
  if (!chk.ok) return chk
  const now = nowStr()
  Object.assign(pole, {
    roadId: chk.road.id,
    roadName: chk.road.name,
    stakeNo: chk.stakeNo,
    roadSide,
    desc: String(desc || '').trim(),
    lng,
    lat,
    accuracy: accuracy ?? 10,
    grade: chk.grade,
    offsetM: chk.offsetM,
    posT: chk.posT,
    submittedAt: now,
    positionStatus: chk.grade === 'C' ? '待复测' : '待验收',
    verify: '待验收',
    verifyRemark: ''
  })
  pole.photos = [{ kind: 'panorama', name: photo.name, exif: photo.exif || null }]
  pole.rectifyCount = (pole.rectifyCount || 0) + 1
  pole.selfCheck = buildSelfCheck({ plate: getPlate(pole.plateNo), road: chk.road, roadSide, grade: chk.grade, photo, devices: pole.devices || {}, wo: getWorkOrder(pole.woId) || { bom: {} } })
  const plate = getPlate(pole.plateNo)
  if (plate) {
    plate.status = chk.grade === 'C' ? '待复测' : '初采待确认'
    plate.history.push({ at: now, action: '整改重报', note: `${worker.name} 重新采集位置（${chk.road.name} ${roadSide}）` })
  }
  rect.status = '待复验'
  rect.reworkCount = (rect.reworkCount || 0) + 1
  refreshWoStatus(getWorkOrder(pole.woId))
  return { ok: true, pole }
}

// ───────────────────────── 验收 / 驳回 / 整改 ─────────────────────────
/** 杆位验收：通过 → 位置已确认；驳回 → 生成整改单 → 施工端整改重报 → 待复验 */
export function verifyPoles(poleIds, pass, remark) {
  let n = 0
  const now = nowStr()
  poleIds.forEach((key) => {
    const pole = getPole(key)
    if (!pole) return
    if (pass && pole.positionStatus === '验收通过') return
    const plate = getPlate(pole.plateNo)
    const rect = plateState.rectifications.find((r) => r.poleId === pole.id && ['待整改', '待复验'].includes(r.status))
    if (pass) {
      pole.positionStatus = '验收通过'
      pole.verify = '通过'
      pole.verifyRemark = remark || ''
      if (plate) {
        plate.status = '验收通过'
        plate.history.push({ at: now, action: '验收通过', note: remark || '验收通过' })
      }
      if (rect) {
        rect.status = '已通过'
        rect.resolvedAt = now
      }
    } else {
      pole.positionStatus = '驳回待整改'
      pole.verify = '驳回'
      pole.verifyRemark = remark || '验收不通过'
      if (plate) {
        plate.status = '待整改'
        plate.history.push({ at: now, action: '验收驳回', note: remark || '验收不通过' })
      }
      if (rect) {
        rect.status = '待整改'
        rect.reason = remark || rect.reason
      } else {
        const no = plateState.seq.rect++
        plateState.rectifications.unshift({
          id: 'RC' + no,
          type: '杆位',
          targetNo: pole.code,
          poleId: pole.id,
          woId: pole.woId,
          roadId: pole.roadId,
          roadName: pole.roadName,
          reason: remark || '验收不通过',
          status: '待整改',
          createdAt: now,
          resolvedAt: '',
          reworkCount: 0
        })
      }
    }
    plateState.verifyRecords.push({ id: 'VR' + plateState.seq.verify++, at: now, targetNo: pole.code, pass: !!pass, remark: remark || '', roadName: pole.roadName })
    n += 1
    refreshWoStatus(getWorkOrder(pole.woId))
  })
  return { ok: true, count: n }
}

// ───────────────────────── 按道路的「二维板线路 vs 线下实际线路」对比报告 ─────────────────────────
export function buildRoadCompare(roadId) {
  const road = getRoad(roadId)
  if (!road) return null
  const cfg = plateState.config
  const pts = plateState.poles
    .filter((p) => p.roadId === roadId)
    .map((p) => {
      const { t, dist } = projectOnPolyline(p.lng, p.lat, road.points)
      return { ...p, posT: t, deviation: Number(dist.toFixed(1)), over: dist > cfg.maxDeviation }
    })
    .sort((a, b) => a.posT - b.posT)
  const deviations = pts.map((p) => p.deviation)
  const avg = deviations.length ? Number((deviations.reduce((a, b) => a + b, 0) / deviations.length).toFixed(1)) : 0
  const max = deviations.length ? Math.max(...deviations) : 0
  const overPoints = pts.filter((p) => p.over)
  const spacingIssues = []
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]
    const b = pts[i + 1]
    const d = Number(haversineM(a.lng, a.lat, b.lng, b.lat).toFixed(1))
    if (d < cfg.minSpacing) spacingIssues.push({ from: a.code, to: b.code, spacing: d, hint: `间距 ${d}m 小于 ${cfg.minSpacing}m` })
    else if (d > cfg.maxSpacing) spacingIssues.push({ from: a.code, to: b.code, spacing: d, hint: `间距 ${d}m 大于 ${cfg.maxSpacing}m` })
  }
  const pass = pts.length > 0 && overPoints.length === 0 && spacingIssues.length === 0
  return { road, points: pts, avg, max, overPoints, spacingIssues, pass, config: cfg }
}
