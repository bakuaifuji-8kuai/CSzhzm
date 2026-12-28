/**
 * 力唯中天数智照明 · 二维板实施与验收 共享数据
 * 业务域：plate（项目 → 线路 → 路段 → 三类任务(立杆/装板/坐标采集) → 施工队 → 工人 → 二维板 → 坐标采集 → 验收 → 整改）
 * 说明：本系统为腾讯云 COS 纯静态演示，数据保存在浏览器 localStorage（同源同浏览器），
 *      更换浏览器或清除缓存后数据会恢复初始演示数据；不支持多设备共享。
 */
import { reactive, watch } from 'vue'

export const PLATE_STORAGE_KEY = 'zg_plate_store_v1'
export const STORE_VERSION = 5

/** 可配置校验阈值 */
export const DEFAULT_CONFIG = {
  maxDeviation: 15, // 采集点相对「线下实际线路」基准线的最大允许偏差（米）
  minSpacing: 15, // 相邻采集点最小间距（米）
  maxSpacing: 80, // 相邻采集点最大间距（米）
  accuracyLimit: 30, // GPS 定位精度上限（米）
  corridorBuffer: 50, // 路段走廊缓冲区（米）
  samePointMin: 3, // 同点防重（米）
  matchRadius: 12 // 新规划路装板时匹配已立杆灯杆的最大距离（米）
}

export const TASK_TYPES = ['立杆', '装板', '坐标采集']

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
  for (let i = 0; i <= steps; i++) {
    out.push(interpolatePolyline(line, a + ((b - a) * i) / steps))
  }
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

/** 预设道路（地图选路/标注用）：长沙示意道路折线 + 地标 */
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

// ───────────────────────── 初始演示数据（上下游闭环） ─────────────────────────
const BASELINES = {
  S1: [
    [112.976, 28.1955],
    [112.9783, 28.1959],
    [112.9806, 28.196],
    [112.9829, 28.1956],
    [112.9852, 28.1952]
  ],
  S2: [
    [112.9685, 28.1948],
    [112.9704, 28.1952],
    [112.9723, 28.1958],
    [112.9741, 28.196],
    [112.976, 28.1955]
  ],
  S3: [
    [112.986, 28.19],
    [112.9863, 28.1883],
    [112.9861, 28.1866],
    [112.9865, 28.1848],
    [112.9864, 28.1832]
  ]
}

function buildSeed() {
  const rnd = mulberry32(20261228)
  const projects = [
    { id: 'P1', code: 'ZG-2026-01', name: '2026 长沙市功能照明提升工程（一期）', owner: '长沙城发照明有限公司', contractor: '中照建设集团', startDate: '2026-11-01', endDate: '2027-03-31', status: '进行中' }
  ]
  const lines = [
    { id: 'L1', projectId: 'P1', code: 'LX-01', name: '五一大道照明线路', startDesc: '湘江一桥', endDesc: '长沙火车站' },
    { id: 'L2', projectId: 'P1', code: 'LX-02', name: '芙蓉路照明线路', startDesc: '湘雅路口', endDesc: '侯家塘' }
  ]
  const sections = [
    { id: 'S1', lineId: 'L1', code: 'LD-01-01', name: '五一大道东段', scene: '已有灯杆', startDesc: '五一广场', endDesc: '芙蓉路口', lengthKm: 0.9, planPlateCount: 12, baseline: BASELINES.S1 },
    { id: 'S2', lineId: 'L1', code: 'LD-01-02', name: '五一大道西段', scene: '新规划路', startDesc: '湘江一桥', endDesc: '五一广场', lengthKm: 0.75, planPlateCount: 10, planPoleCount: 10, baseline: BASELINES.S2 },
    { id: 'S3', lineId: 'L2', code: 'LD-02-01', name: '芙蓉路南段', scene: '已有灯杆', startDesc: '五一大道口', endDesc: '侯家塘', lengthKm: 0.75, planPlateCount: 10, baseline: BASELINES.S3 }
  ]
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

  const tasks = []
  const plates = []
  const poles = []
  const coordRecords = []
  const verifyRecords = []
  const rectifications = []
  const plateSeqMap = {}

  const secOf = (id) => sections.find((s) => s.id === id)
  const lineOf = (sec) => lines.find((l) => l.id === sec.lineId)
  const plateNoOf = (sec, seq) => `WB-${lineOf(sec).code.slice(-2)}-${sec.code.slice(-2)}-${pad(seq)}`
  const poleNoOf = (sec, seq) => `LD-${lineOf(sec).code.slice(-2)}-${sec.code.slice(-2)}-${pad(seq)}`
  const workerName = (id) => (workers.find((w) => w.id === id) || {}).name || ''

  /** 沿基准线生成第 seq 个点位（count 为该路段总数），可叠加偏移 */
  const pointOn = (sec, seq, count, offsetLng = 0, offsetLat = 0) => {
    const t = (seq - 0.5) / count
    const [blng, blat] = interpolatePolyline(sec.baseline, t)
    const jx = (rnd() - 0.5) * 0.00003
    const jy = (rnd() - 0.5) * 0.00003
    return [Number((blng + jx + offsetLng).toFixed(6)), Number((blat + jy + offsetLat).toFixed(6))]
  }

  const addTask = (no, type, sectionId, teamId, fromSeq, toSeq, planQty, doneQty, status, deadline) => {
    tasks.push({
      id: 'TK' + no,
      taskNo: `T-2026-${pad(no, 3)}`,
      type,
      sectionId,
      teamId,
      fromSeq: fromSeq || null,
      toSeq: toSeq || null,
      planQty,
      doneQty,
      status,
      createdAt: '2026-12-01 09:00:00',
      deadline: deadline || ''
    })
  }

  // ---- 任务（三类）----
  addTask(1, '装板', 'S1', 'TM1', 1, 8, 8, 8, '待验收', '2026-12-20')
  addTask(2, '坐标采集', 'S1', 'TM2', 1, 8, 8, 8, '待验收', '2026-12-22')
  addTask(3, '装板', 'S1', 'TM2', 9, 12, 4, 2, '进行中', '2027-01-10')
  addTask(4, '坐标采集', 'S1', 'TM1', 9, 12, 4, 0, '待开始', '2026-12-31')
  addTask(5, '立杆', 'S2', 'TM1', null, null, 10, 8, '进行中', '2027-01-15')
  addTask(6, '装板', 'S2', 'TM3', 1, 10, 10, 8, '进行中', '2026-12-26')
  addTask(7, '坐标采集', 'S2', 'TM3', 1, 10, 10, 8, '进行中', '2027-01-15')
  addTask(8, '装板', 'S3', 'TM2', 1, 10, 10, 0, '待开始', '2027-02-28')

  // ---- 二维板 / 灯杆 / 坐标采集记录 ----
  const makePlate = (sec, seq, status, weldVerify = '', extra = {}) => {
    const plateNo = plateNoOf(sec, seq)
    const p = {
      id: 'PL-' + plateNo,
      plateNo,
      sectionId: sec.id,
      seq,
      batchNo: `PC-2026-${sec.code.slice(-2)}-01`,
      status,
      weldVerify,
      poleId: '',
      poleNo: '',
      version: 1,
      replacedBy: '',
      replaceReason: '',
      issuedTo: '',
      installedBy: '',
      installedAt: '',
      lng: null,
      lat: null,
      accuracy: null,
      photos: [],
      history: [{ at: '2026-12-01 10:00:00', action: '生成二维码', note: `按路段 ${sec.name} 生成` }],
      ...extra
    }
    plates.push(p)
    plateSeqMap[sec.id] = Math.max(plateSeqMap[sec.id] || 0, seq)
    return p
  }
  const makePole = (sec, seq, { source, installVerify, status, lng, lat, accuracy, createdBy, taskId, plate, photos }) => {
    const poleNo = poleNoOf(sec, seq)
    const pole = {
      id: 'PO-' + poleNo,
      poleNo,
      sectionId: sec.id,
      plateId: plate ? plate.id : '',
      plateNo: plate ? plate.plateNo : '',
      lng,
      lat,
      accuracy,
      status,
      source,
      installVerify,
      photos: photos || [],
      createdBy,
      createdAt: '2026-12-18 10:00:00',
      taskId: taskId || ''
    }
    poles.push(pole)
    return pole
  }
  const makeCoordRecord = (sec, plate, pole, seq, count, { taskId, workerId, teamId, offsetLng = 0, offsetLat = 0, accuracy = 10, status = '待验收' }) => {
    const [lng, lat] = pointOn(sec, seq, count, offsetLng, offsetLat)
    const deviation = pointToPolylineM(lng, lat, sec.baseline)
    const rec = {
      id: `CR-${plate.plateNo}`,
      plateNo: plate.plateNo,
      poleId: pole.id,
      poleNo: pole.poleNo,
      sectionId: sec.id,
      taskId,
      lng,
      lat,
      accuracy,
      deviation: Number(deviation.toFixed(1)),
      qualified: deviation <= DEFAULT_CONFIG.maxDeviation && accuracy <= DEFAULT_CONFIG.accuracyLimit,
      workerId,
      workerName: workerName(workerId),
      teamId,
      photos: [`采集现场-${plate.plateNo}.jpg`],
      submittedAt: '2026-12-20 15:30:00',
      status
    }
    coordRecords.push(rec)
    return rec
  }

  // ===== S1 五一大道东段（已有灯杆，12 块板）=====
  {
    const sec = secOf('S1')
    const count = 12
    for (let seq = 1; seq <= count; seq++) {
      if (seq <= 8) {
        // 已装板 + 已采集（装板 1~5 已验收通过，6~8 待验收；坐标采集 1~8 待验收）
        const plate = makePlate(sec, seq, '已采集', seq <= 5 ? '通过' : '待验收')
        plate.photos = [`装板现场-${plate.plateNo}.jpg`]
        const rec = makeCoordRecord(sec, plate, { id: 'PO-' + poleNoOf(sec, seq), poleNo: poleNoOf(sec, seq) }, seq, count, {
          taskId: 'TK2',
          workerId: 'W4',
          teamId: 'TM2',
          accuracy: 8 + Math.floor(rnd() * 6)
        })
        const pole = makePole(sec, seq, { source: '已有灯杆', installVerify: '不适用', status: '已采集', lng: rec.lng, lat: rec.lat, accuracy: rec.accuracy, createdBy: '张强', plate, photos: [`装板现场-${plate.plateNo}.jpg`] })
        plate.poleId = pole.id
        plate.poleNo = pole.poleNo
        plate.lng = rec.lng
        plate.lat = rec.lat
        plate.accuracy = rec.accuracy
        plate.installedBy = seq <= 8 ? '张强' : ''
        plate.installedAt = '2026-12-18 10:20:00'
        plate.issuedTo = 'TM1'
      } else if (seq <= 10) {
        // 已装板，待采集（装板任务 3 完成 2 块）
        const plate = makePlate(sec, seq, '已装板', '待验收')
        plate.photos = [`装板现场-${plate.plateNo}.jpg`]
        const [lng, lat] = pointOn(sec, seq, count)
        const pole = makePole(sec, seq, { source: '已有灯杆', installVerify: '不适用', status: '已装板', lng, lat, accuracy: 12, createdBy: '李伟', plate, photos: [`装板现场-${plate.plateNo}.jpg`] })
        plate.poleId = pole.id
        plate.poleNo = pole.poleNo
        plate.lng = lng
        plate.lat = lat
        plate.accuracy = 12
        plate.installedBy = '李伟'
        plate.installedAt = '2026-12-22 14:05:00'
        plate.issuedTo = 'TM2'
      } else {
        // 已发放，待安装
        makePlate(sec, seq, '已发放', '', { issuedTo: 'TM2' })
      }
    }
  }

  // ===== S2 五一大道西段（新规划路，10 根杆 / 10 块板：1~8 已完成立杆+装板+采集，9~10 待立杆→装板→采集）=====
  {
    const sec = secOf('S2')
    const count = 10
    for (let seq = 1; seq <= count; seq++) {
      if (seq <= 8) {
        const plate = makePlate(sec, seq, '已采集', '待验收')
        plate.photos = [`装板现场-${plate.plateNo}.jpg`]
        // 立杆任务 5：1~5 已验收通过，6~8 待验收
        const [plng, plat] = pointOn(sec, seq, count)
        const pole = makePole(sec, seq, {
          source: '立杆',
          installVerify: seq <= 5 ? '通过' : '待验收',
          status: '已采集',
          lng: plng,
          lat: plat,
          accuracy: 11,
          createdBy: '张强',
          taskId: 'TK5',
          plate,
          photos: [`立杆现场-${poleNoOf(sec, seq)}.jpg`]
        })
        plate.poleId = pole.id
        plate.poleNo = pole.poleNo
        plate.installedBy = '王勇'
        plate.installedAt = '2026-12-19 11:10:00'
        plate.issuedTo = 'TM3'
        // 坐标采集任务 7：seq 6 故意偏移超差（演示线路对比报告）
        const offsetLat = seq === 6 ? -0.00022 : 0
        const rec = makeCoordRecord(sec, plate, pole, seq, count, {
          taskId: 'TK7',
          workerId: 'W7',
          teamId: 'TM3',
          offsetLat,
          accuracy: 9 + Math.floor(rnd() * 8)
        })
        pole.lng = rec.lng
        pole.lat = rec.lat
        pole.accuracy = rec.accuracy
        plate.lng = rec.lng
        plate.lat = rec.lat
        plate.accuracy = rec.accuracy
      } else {
        // 9~10：已发放，待立杆 → 装板 → 坐标采集（演示施工端完整作业链路）
        makePlate(sec, seq, '已发放', '', { issuedTo: 'TM3' })
      }
    }
  }

  // ===== S3 芙蓉路南段（已有灯杆，10 块板已制板待发放）=====
  {
    const sec = secOf('S3')
    for (let seq = 1; seq <= 10; seq++) {
      makePlate(sec, seq, '已制板', '')
    }
  }

  // ===== 施工队入驻申请（外部施工队注册审核） =====
  const applications = [
    { id: 'AP1', applyNo: 'RZ-2026-001', teamName: '星城安装施工队', creditCode: '91430100MA4T0001X', qualification: '施工劳务资质', leader: '王勇', phone: '13800001003', projectId: 'P1', remark: '已通过审核并进场施工', status: '已通过', createdAt: '2026-11-05 09:00:00', reviewedAt: '2026-11-05 15:00:00', reviewRemark: '资质齐全，同意入驻（已生成施工队与队长账号）', teamId: 'TM3' },
    { id: 'AP2', applyNo: 'RZ-2026-002', teamName: '天心市政施工队', creditCode: '91430100MA4T0002X', qualification: '市政公用工程施工总承包三级', leader: '周建国', phone: '13900002001', projectId: 'P1', remark: '申请参与五一大道西段（新规划路）施工', status: '待审核', createdAt: '2026-12-26 10:20:00', reviewedAt: '', reviewRemark: '', teamId: '' }
  ]
  // ===== 工人邀请码（队长邀请工人自助注册） =====
  const invites = [
    { id: 'INV1', code: 'ZG2026', teamId: 'TM1', createdBy: '张强', remark: '邀请 刘洋 入场（已使用）', status: '已使用', createdAt: '2026-11-01 09:30:00', usedAt: '2026-11-01 10:00:00', workerId: 'W2' },
    { id: 'INV2', code: 'ZG8899', teamId: 'TM1', createdBy: '张强', remark: '待使用邀请码（演示：施工小程序端注册用）', status: '待使用', createdAt: '2026-12-27 16:00:00', usedAt: '', workerId: '' }
  ]

  return {
    version: STORE_VERSION,
    projects,
    lines,
    sections,
    teams,
    workers,
    tasks,
    plates,
    poles,
    coordRecords,
    verifyRecords,
    rectifications,
    applications,
    invites,
    config: { ...DEFAULT_CONFIG },
    seq: { task: 9, section: 4, line: 3, project: 2, plate: 0, pole: 0, rect: 1, verify: 1, team: 4, worker: 9, application: 3, invite: 3 },
    plateSeqMap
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
export const getLine = (id) => plateState.lines.find((l) => l.id === id)
export const getSection = (id) => plateState.sections.find((s) => s.id === id)
export const getTeam = (id) => plateState.teams.find((t) => t.id === id)
export const getWorker = (id) => plateState.workers.find((w) => w.id === id)
export const lineOfSection = (sec) => (sec ? getLine(sec.lineId) : null)
export const projectOfSection = (sec) => {
  const line = lineOfSection(sec)
  return line ? getProject(line.projectId) : null
}
export const workersOfTeam = (teamId) => plateState.workers.filter((w) => w.teamId === teamId)
export const tasksOfSection = (sectionId) => plateState.tasks.filter((t) => t.sectionId === sectionId)
export const platesOfSection = (sectionId) => plateState.plates.filter((p) => p.sectionId === sectionId).sort((a, b) => a.seq - b.seq)
export const polesOfSection = (sectionId) => plateState.poles.filter((p) => p.sectionId === sectionId)
export const getPlate = (plateNo) => plateState.plates.find((p) => p.plateNo === plateNo)
export const getPole = (id) => plateState.poles.find((p) => p.id === id)
export const getTask = (id) => plateState.tasks.find((t) => t.id === id)
export const plateSeq = (plateNo) => {
  const m = String(plateNo || '').match(/(\d{4})(?:-R\d+)?$/)
  return m ? Number(m[1]) : 0
}

/** 生成号段文本：0001~0008 */
export const rangeText = (task) => {
  if (!task) return '-'
  if (task.type === '立杆') return `计划 ${task.planQty} 根`
  return `${pad(task.fromSeq)}~${pad(task.toSeq)}`
}

/** 任务状态标签色 */
export function taskStatusTag(status) {
  if (status === '已通过') return 'success'
  if (status === '待验收') return 'warning'
  if (status === '进行中') return 'primary'
  if (status === '整改中') return 'danger'
  return 'info'
}

/** 把 YYYY-MM-DD 解析为本地零点时间戳（避免时区误差） */
function ymdToLocalMs(ymd) {
  const [y, m, d] = String(ymd || '').split('-').map(Number)
  if (!y || !m || !d) return NaN
  return new Date(y, m - 1, d).getTime()
}

/**
 * 任务完成期限状态（派单列表 / 施工端任务卡共用）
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

/** 二维板状态标签色 */
export function plateStatusTag(status) {
  if (status === '验收通过') return 'success'
  if (status === '已采集') return 'primary'
  if (status === '已装板') return 'warning'
  if (status === '已作废') return 'danger'
  if (status === '待整改') return 'danger'
  if (status === '已发放') return 'info'
  return ''
}

// ───────────────────────── 基础维护（项目 / 线路 / 路段） ─────────────────────────
function autoBaseline(lengthKm) {
  // 生成一条沿东西向的示意基准折线（用于新建路段的「线下实际线路」对比基准）
  const span = Math.max(0.2, Number(lengthKm) || 1) * 0.01019
  const lng0 = 112.96 + (plateState.sections.length % 5) * 0.004
  const lat0 = 28.187 + (plateState.sections.length % 3) * 0.002
  return [
    [Number(lng0.toFixed(6)), Number(lat0.toFixed(6))],
    [Number((lng0 + span * 0.25).toFixed(6)), Number((lat0 + 0.0004).toFixed(6))],
    [Number((lng0 + span * 0.5).toFixed(6)), Number((lat0 + 0.0006).toFixed(6))],
    [Number((lng0 + span * 0.75).toFixed(6)), Number((lat0 + 0.0002).toFixed(6))],
    [Number((lng0 + span).toFixed(6)), Number(lat0.toFixed(6))]
  ]
}

export function addProject({ code, name, owner, contractor, startDate, endDate }) {
  const id = 'P' + plateState.seq.project++
  const p = { id, code: code || `ZG-2026-${pad(plateState.seq.project - 1, 2)}`, name, owner: owner || '长沙城发照明有限公司', contractor: contractor || '', startDate: startDate || '', endDate: endDate || '', status: '进行中' }
  plateState.projects.push(p)
  return p
}

export function addLine({ projectId, code, name, startDesc, endDesc }) {
  const id = 'L' + plateState.seq.line++
  const line = { id, projectId, code: code || `LX-${pad(plateState.seq.line - 1, 2)}`, name, startDesc: startDesc || '', endDesc: endDesc || '' }
  plateState.lines.push(line)
  return line
}

export function addSection({ lineId, code, name, scene, startDesc, endDesc, lengthKm, planPlateCount, planPoleCount, road, baseline }) {
  const id = 'S' + plateState.seq.section++
  const sec = {
    id,
    lineId,
    code: code || `LD-${pad(plateState.seq.section - 1, 2)}`,
    name,
    scene: scene || '已有灯杆',
    road: road || '',
    startDesc: startDesc || '',
    endDesc: endDesc || '',
    lengthKm: Number(lengthKm) || 1,
    planPlateCount: Number(planPlateCount) || 0,
    planPoleCount: scene === '新规划路' ? Number(planPoleCount) || Number(planPlateCount) || 0 : undefined,
    baseline: Array.isArray(baseline) && baseline.length >= 2 ? baseline : autoBaseline(lengthKm)
  }
  plateState.sections.push(sec)
  return sec
}

export function updateProject(id, patch) {
  const p = getProject(id)
  if (!p) return { ok: false, msg: '项目不存在' }
  Object.assign(p, { name: patch.name ?? p.name, code: patch.code ?? p.code, owner: patch.owner ?? p.owner, contractor: patch.contractor ?? p.contractor, startDate: patch.startDate ?? p.startDate, endDate: patch.endDate ?? p.endDate })
  return { ok: true, project: p }
}

export function removeProject(id) {
  if (plateState.lines.some((l) => l.projectId === id)) return { ok: false, msg: '该项目下仍有线路，请先删除线路' }
  const i = plateState.projects.findIndex((p) => p.id === id)
  if (i < 0) return { ok: false, msg: '项目不存在' }
  plateState.projects.splice(i, 1)
  return { ok: true }
}

export function updateLine(id, patch) {
  const l = getLine(id)
  if (!l) return { ok: false, msg: '线路不存在' }
  Object.assign(l, { name: patch.name ?? l.name, code: patch.code ?? l.code, startDesc: patch.startDesc ?? l.startDesc, endDesc: patch.endDesc ?? l.endDesc, projectId: patch.projectId ?? l.projectId })
  return { ok: true, line: l }
}

export function removeLine(id) {
  if (plateState.sections.some((s) => s.lineId === id)) return { ok: false, msg: '该线路下仍有路段，请先删除路段' }
  const i = plateState.lines.findIndex((l) => l.id === id)
  if (i < 0) return { ok: false, msg: '线路不存在' }
  plateState.lines.splice(i, 1)
  return { ok: true }
}

export function updateSection(id, patch) {
  const s = getSection(id)
  if (!s) return { ok: false, msg: '路段不存在' }
  Object.assign(s, {
    name: patch.name ?? s.name,
    code: patch.code ?? s.code,
    scene: patch.scene ?? s.scene,
    road: patch.road ?? s.road,
    startDesc: patch.startDesc ?? s.startDesc,
    endDesc: patch.endDesc ?? s.endDesc,
    lengthKm: patch.lengthKm !== undefined ? Number(patch.lengthKm) || s.lengthKm : s.lengthKm,
    planPlateCount: patch.planPlateCount !== undefined ? Number(patch.planPlateCount) || s.planPlateCount : s.planPlateCount,
    planPoleCount: patch.planPoleCount !== undefined ? Number(patch.planPoleCount) || s.planPoleCount : s.planPoleCount,
    baseline: Array.isArray(patch.baseline) && patch.baseline.length >= 2 ? patch.baseline : s.baseline
  })
  return { ok: true, section: s }
}

export function removeSection(id) {
  if (plateState.tasks.some((t) => t.sectionId === id)) return { ok: false, msg: '该路段已有分包任务，不能删除' }
  if (plateState.plates.some((p) => p.sectionId === id)) return { ok: false, msg: '该路段已生成二维板，不能删除' }
  const i = plateState.sections.findIndex((s) => s.id === id)
  if (i < 0) return { ok: false, msg: '路段不存在' }
  plateState.sections.splice(i, 1)
  return { ok: true }
}

// ───────────────────────── 施工队与外部人员账号管理 ─────────────────────────
/** 判断外部施工人员账号是否可作业：启用 且 在有效期内 */
export function isWorkerActive(worker) {
  if (!worker) return false
  if (worker.status !== '启用') return false
  const today = new Date().toISOString().slice(0, 10)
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
  const team = { id, name: name.trim(), leader: leader || '', phone: phone || '', credit: Number(credit) || 80, qualification: qualification || '', status: '启用', joinedAt: new Date().toISOString().slice(0, 10) }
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
  if (plateState.tasks.some((t) => t.teamId === id)) return { ok: false, msg: '该施工队已有分包任务，不能删除（可停用）' }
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
    validFrom: validFrom || new Date().toISOString().slice(0, 10),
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
/** 今天（本地日期 YYYY-MM-DD） */
export function todayYmd() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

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
  { role: '照明公司管理员', owner: '照明公司', allow: '全部权限：实施范围（项目/线路/路段）、分包派单、二维板生成/发放/换板、验收与整改、施工队入驻审核、账号启停', deny: '—' },
  { role: '照明公司验收员 / 监理', owner: '照明公司', allow: '查看验收材料（含 EXIF）、通过 / 驳回 / 批量通过 / 抽检、整改复验', deny: '不可分包、不可改实施范围、不可管理账号' },
  { role: '施工队队长', owner: '外部施工队', allow: '查看本队任务与上报记录、生成邀请码邀请本队工人、申请停用本队工人（照明公司备案）', deny: '不可验收、不可看其它队伍、不可改实施范围' },
  { role: '施工队工人', owner: '外部施工队', allow: '仅本队任务：立杆上报、扫码装板、坐标采集、整改重报（只能上报，不能修改已提交记录）', deny: '不可验收、不可看其它队伍数据、不可导出' }
]

// ───────────────────────── 分包（派任务） ─────────────────────────
export function assignTask({ type, sectionId, teamId, fromSeq, toSeq, planQty, deadline }) {
  const sec = getSection(sectionId)
  if (!sec) return { ok: false, msg: '路段不存在' }
  if (!teamId) return { ok: false, msg: '请选择施工队' }
  // 完成期限必填：不得早于今天，不得晚于项目结束日期
  const due = String(deadline || '').trim()
  if (!due) return { ok: false, msg: '请设置任务完成期限（截止日期）' }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due)) return { ok: false, msg: '完成期限格式不正确，请重新选择' }
  const today = todayYmd()
  if (due < today) return { ok: false, msg: `完成期限不能早于今天（${today}）` }
  const proj = projectOfSection(sec)
  if (proj && proj.endDate && due > proj.endDate) return { ok: false, msg: `完成期限不能晚于项目结束日期（${proj.endDate}）` }
  let plan = 0
  let from = null
  let to = null
  if (type === '立杆') {
    plan = Number(planQty) || 0
    if (plan <= 0) return { ok: false, msg: '请填写计划立杆数量' }
  } else {
    from = Number(fromSeq)
    to = Number(toSeq)
    if (!from || !to || from > to) return { ok: false, msg: '请填写正确的二维板号段（起止序号）' }
    const secPlates = platesOfSection(sectionId)
    const maxSeq = secPlates.length ? Math.max(...secPlates.map((p) => p.seq)) : 0
    if (to > maxSeq) return { ok: false, msg: `该路段二维板只生成到 ${pad(maxSeq)} 号，请先在「二维板管理」生成二维码` }
    plan = to - from + 1
  }
  // 号段重叠校验（同类型任务）
  if (type !== '立杆') {
    const overlap = plateState.tasks.find((t) => t.type === type && t.sectionId === sectionId && t.fromSeq && from <= t.toSeq && to >= t.fromSeq)
    if (overlap) return { ok: false, msg: `号段与已有任务 ${overlap.taskNo}（${pad(overlap.fromSeq)}~${pad(overlap.toSeq)}）重叠` }
  }
  const no = plateState.seq.task++
  const task = {
    id: 'TK' + no,
    taskNo: `T-2026-${pad(no, 3)}`,
    type,
    sectionId,
    teamId,
    fromSeq: from,
    toSeq: to,
    planQty: plan,
    doneQty: 0,
    status: '待开始',
    createdAt: nowStr(),
    deadline: due
  }
  plateState.tasks.push(task)
  return { ok: true, task }
}

// ───────────────────────── 二维板（生成 / 发放 / 更换替换） ─────────────────────────
export function plateNoOf(section, seq) {
  const line = lineOfSection(section)
  return `WB-${line ? line.code.slice(-2) : '00'}-${section.code.slice(-2)}-${pad(seq)}`
}

export function generatePlates(sectionId, count) {
  const sec = getSection(sectionId)
  if (!sec) return { ok: false, msg: '路段不存在' }
  const n = Number(count) || 0
  if (n <= 0) return { ok: false, msg: '请输入生成数量' }
  let maxSeq = plateState.plates.filter((p) => p.sectionId === sectionId).reduce((m, p) => Math.max(m, p.seq), 0)
  const batchNo = `PC-2026-${sec.code.slice(-2)}-${pad((plateState.plateSeqMap[sectionId] || 0) + 1, 2)}`
  const created = []
  for (let i = 0; i < n; i++) {
    maxSeq += 1
    const plateNo = plateNoOf(sec, maxSeq)
    const p = {
      id: 'PL-' + plateNo,
      plateNo,
      sectionId,
      seq: maxSeq,
      batchNo,
      status: '已制板',
      weldVerify: '',
      poleId: '',
      poleNo: '',
      version: 1,
      replacedBy: '',
      replaceReason: '',
      issuedTo: '',
      installedBy: '',
      installedAt: '',
      lng: null,
      lat: null,
      accuracy: null,
      history: [{ at: nowStr(), action: '生成二维码', note: `按路段 ${sec.name} 生成` }]
    }
    plateState.plates.push(p)
    created.push(p)
  }
  plateState.plateSeqMap[sectionId] = maxSeq
  return { ok: true, created }
}

export function issuePlates(sectionId, fromSeq, toSeq, teamId) {
  const from = Number(fromSeq)
  const to = Number(toSeq)
  const targets = plateState.plates.filter((p) => p.sectionId === sectionId && p.seq >= from && p.seq <= to && p.status === '已制板')
  if (!targets.length) return { ok: false, msg: '号段内没有「已制板」可发放的二维板' }
  targets.forEach((p) => {
    p.status = '已发放'
    p.issuedTo = teamId
    p.history.push({ at: nowStr(), action: '发放', note: `发放给 ${(getTeam(teamId) || {}).name || teamId}` })
  })
  return { ok: true, count: targets.length }
}

/** 更换/替换二维板：旧板作废，新板继承灯杆与坐标，版本 +1 */
export function replacePlate(oldPlateNo, reason) {
  const old = getPlate(oldPlateNo)
  if (!old) return { ok: false, msg: '二维板不存在' }
  if (old.status === '已作废') return { ok: false, msg: '该二维板已作废' }
  if (!old.poleId) return { ok: false, msg: '该二维板尚未绑定灯杆，无需更换' }
  const version = (old.version || 1) + 1
  const newPlateNo = `${old.plateNo.replace(/-R\d+$/, '')}-R${version}`
  const sec = getSection(old.sectionId)
  const pole = getPole(old.poleId)
  const np = {
    id: 'PL-' + newPlateNo,
    plateNo: newPlateNo,
    sectionId: old.sectionId,
    seq: old.seq,
    batchNo: old.batchNo,
    status: '已装板',
    weldVerify: '待验收',
    poleId: old.poleId,
    poleNo: old.poleNo,
    version,
    replacedBy: '',
    replaceReason: '',
    issuedTo: old.issuedTo,
    installedBy: '换板作业',
    installedAt: nowStr(),
    lng: old.lng,
    lat: old.lat,
    accuracy: old.accuracy,
    history: [
      { at: nowStr(), action: '换板生成', note: `替换 ${old.plateNo}（${reason || '未填写原因'}）` },
      { at: nowStr(), action: '继承灯杆', note: `绑定灯杆 ${old.poleNo}（坐标沿用）` }
    ]
  }
  plateState.plates.push(np)
  old.status = '已作废'
  old.replacedBy = newPlateNo
  old.replaceReason = reason || ''
  old.history.push({ at: nowStr(), action: '作废（换板）', note: `原因：${reason || '未填写'}；新板：${newPlateNo}` })
  if (pole) {
    pole.plateId = np.id
    pole.plateNo = newPlateNo
    pole.status = '已装板'
  }
  return { ok: true, plate: np, old }
}

// ───────────────────────── 移动端上报（立杆 / 装板 / 坐标采集） ─────────────────────────
function nextPoleNo(sec) {
  const line = lineOfSection(sec)
  const seq = plateState.poles.filter((p) => p.sectionId === sec.id).length + 1
  return `LD-${line ? line.code.slice(-2) : '00'}-${sec.code.slice(-2)}-${pad(seq)}`
}

/** 立杆任务上报：生成灯杆档案（待装板） */
export function submitPoleInstall({ taskId, workerId, lng, lat, accuracy, photo }) {
  const task = getTask(taskId)
  if (!task || task.type !== '立杆') return { ok: false, msg: '立杆任务不存在' }
  if (task.doneQty >= task.planQty) return { ok: false, msg: '该立杆任务计划数量已全部完成' }
  const sec = getSection(task.sectionId)
  const worker = getWorker(workerId)
  if (!isWorkerActive(worker)) return { ok: false, msg: '账号已停用或不在有效期内，无法上报（请联系照明公司管理员）' }
  const dev = pointToPolylineM(lng, lat, sec.baseline)
  if (dev > state().config.corridorBuffer) return { ok: false, msg: `定位点偏离规划道路 ${dev.toFixed(0)}m，超出允许范围（${state().config.corridorBuffer}m）` }
  // 同点防重：3m 内已有灯杆
  const dup = plateState.poles.find((p) => p.sectionId === sec.id && haversineM(p.lng, p.lat, lng, lat) < state().config.samePointMin)
  if (dup) return { ok: false, msg: `3 米内已存在灯杆档案 ${dup.poleNo}，请确认位置` }
  const poleNo = nextPoleNo(sec)
  const pole = {
    id: 'PO-' + poleNo,
    poleNo,
    sectionId: sec.id,
    plateId: '',
    plateNo: '',
    lng,
    lat,
    accuracy: accuracy ?? 10,
    status: '待装板',
    source: '立杆',
    installVerify: '待验收',
    photos: photo ? [photo] : [],
    createdBy: worker ? worker.name : '',
    createdAt: nowStr(),
    taskId: task.id
  }
  plateState.poles.push(pole)
  task.doneQty += 1
  task.status = task.doneQty >= task.planQty ? '待验收' : '进行中'
  return { ok: true, pole }
}

/** 装板任务上报：绑定二维板与灯杆（已有灯杆：建档；新规划路：匹配已立杆待装板灯杆） */
export function submitPlateWeld({ taskId, plateNo, workerId, lng, lat, accuracy, photo }) {
  const task = getTask(taskId)
  if (!task || task.type !== '装板') return { ok: false, msg: '装板任务不存在' }
  const plate = getPlate(plateNo)
  if (!plate) return { ok: false, msg: '二维码不存在，请扫描有效的二维板' }
  if (plate.sectionId !== task.sectionId) return { ok: false, msg: '该二维板不属于本任务路段' }
  if (plate.seq < task.fromSeq || plate.seq > task.toSeq) return { ok: false, msg: `该二维板（${pad(plate.seq)}）不在你的任务号段 ${pad(task.fromSeq)}~${pad(task.toSeq)} 内` }
  if (plate.status !== '已发放') return { ok: false, msg: `该二维板当前状态为「${plate.status}」，不能重复装板` }
  if (task.doneQty >= task.planQty) return { ok: false, msg: '该装板任务计划数量已全部完成' }
  const sec = getSection(task.sectionId)
  const worker = getWorker(workerId)
  if (!isWorkerActive(worker)) return { ok: false, msg: '账号已停用或不在有效期内，无法上报（请联系照明公司管理员）' }
  const cfg = state().config
  const dev = pointToPolylineM(lng, lat, sec.baseline)
  if (dev > cfg.corridorBuffer) return { ok: false, msg: `定位点偏离路段 ${dev.toFixed(0)}m，超出允许范围（${cfg.corridorBuffer}m）` }
  if ((accuracy ?? 0) > cfg.accuracyLimit) return { ok: false, msg: `定位精度 ${accuracy}m 超过允许值 ${cfg.accuracyLimit}m，请重新定位` }

  let pole = null
  if (sec.scene === '新规划路') {
    // 匹配最近的「已立杆、待装板」灯杆
    const candidates = plateState.poles.filter((p) => p.sectionId === sec.id && p.status === '待装板' && !p.plateId)
    if (!candidates.length) return { ok: false, msg: '本路段没有「已立杆待装板」的灯杆，请先完成灯杆安装任务' }
    let nearest = null
    let minD = Infinity
    candidates.forEach((c) => {
      const d = haversineM(c.lng, c.lat, lng, lat)
      if (d < minD) {
        minD = d
        nearest = c
      }
    })
    if (minD > cfg.matchRadius) return { ok: false, msg: `附近 ${cfg.matchRadius}m 内没有已立杆待装板灯杆（最近 ${nearest.poleNo} 距离 ${minD.toFixed(1)}m），请核对位置` }
    pole = nearest
    pole.plateId = plate.id
    pole.plateNo = plate.plateNo
    pole.status = '已装板'
    pole.photos = photo ? [photo] : pole.photos
    plate.lng = pole.lng
    plate.lat = pole.lat
    plate.accuracy = pole.accuracy
  } else {
    // 已有灯杆：装板时首次建档（灯杆无编号也没关系，系统自动生成系统杆号）
    const dup = plateState.poles.find((p) => p.sectionId === sec.id && haversineM(p.lng, p.lat, lng, lat) < cfg.samePointMin)
    if (dup) return { ok: false, msg: `该位置已有灯杆档案 ${dup.poleNo}（已装板），请核对是否重复上报` }
    const poleNo = nextPoleNo(sec)
    pole = {
      id: 'PO-' + poleNo,
      poleNo,
      sectionId: sec.id,
      plateId: plate.id,
      plateNo: plate.plateNo,
      lng,
      lat,
      accuracy: accuracy ?? 10,
      status: '已装板',
      source: '已有灯杆',
      installVerify: '不适用',
      photos: photo ? [photo] : [],
      createdBy: worker ? worker.name : '',
      createdAt: nowStr(),
      taskId: task.id
    }
    plateState.poles.push(pole)
    plate.lng = lng
    plate.lat = lat
    plate.accuracy = accuracy ?? 10
  }
  plate.status = '已装板'
  plate.weldVerify = '待验收'
  plate.poleId = pole.id
  plate.poleNo = pole.poleNo
  plate.installedBy = worker ? worker.name : ''
  plate.installedAt = nowStr()
  plate.photos = photo ? [photo] : plate.photos || []
  plate.issuedTo = task.teamId
  plate.history.push({ at: nowStr(), action: '装板绑定', note: `工人 ${worker ? worker.name : '-'} 绑定灯杆 ${pole.poleNo}` })
  task.doneQty += 1
  task.status = task.doneQty >= task.planQty ? '待验收' : '进行中'
  return { ok: true, plate, pole }
}

/** 坐标采集任务上报：采集灯杆经纬度，计算与线下实际线路基准的偏差 */
export function submitCoordCollect({ taskId, plateNo, workerId, lng, lat, accuracy, photo }) {
  const task = getTask(taskId)
  if (!task || task.type !== '坐标采集') return { ok: false, msg: '坐标采集任务不存在' }
  const plate = getPlate(plateNo)
  if (!plate) return { ok: false, msg: '二维码不存在' }
  if (plate.sectionId !== task.sectionId) return { ok: false, msg: '该二维板不属于本任务路段' }
  if (plate.seq < task.fromSeq || plate.seq > task.toSeq) return { ok: false, msg: `该二维板（${pad(plate.seq)}）不在你的任务号段 ${pad(task.fromSeq)}~${pad(task.toSeq)} 内` }
  if (!plate.poleId) return { ok: false, msg: '该二维板尚未装板，请先完成装板任务' }
  if (!['已装板', '待整改'].includes(plate.status)) return { ok: false, msg: `该二维板当前状态为「${plate.status}」，不能采集坐标` }
  const cfg = state().config
  if ((accuracy ?? 0) > cfg.accuracyLimit) return { ok: false, msg: `定位精度 ${accuracy}m 超过允许值 ${cfg.accuracyLimit}m，请重新定位` }
  const sec = getSection(task.sectionId)
  const worker = getWorker(workerId)
  if (!isWorkerActive(worker)) return { ok: false, msg: '账号已停用或不在有效期内，无法上报（请联系照明公司管理员）' }
  const pole = getPole(plate.poleId)
  const deviation = pointToPolylineM(lng, lat, sec.baseline)
  const qualified = deviation <= cfg.maxDeviation
  // 同点防重：同路段其它已采集点位 3m 内不允许重复
  const dup = plateState.coordRecords.find((r) => r.sectionId === sec.id && r.plateNo !== plate.plateNo && haversineM(r.lng, r.lat, lng, lat) < cfg.samePointMin)
  if (dup) return { ok: false, msg: `该位置已有采集记录（${dup.plateNo}），请勿重复采集` }
  // 覆盖旧记录（重采）
  plateState.coordRecords = plateState.coordRecords.filter((r) => r.plateNo !== plate.plateNo)
  const rec = {
    id: `CR-${plate.plateNo}-${Date.now()}`,
    plateNo: plate.plateNo,
    poleId: plate.poleId,
    poleNo: plate.poleNo,
    sectionId: sec.id,
    taskId: task.id,
    lng,
    lat,
    accuracy: accuracy ?? 10,
    deviation: Number(deviation.toFixed(1)),
    qualified,
    workerId,
    workerName: worker ? worker.name : '',
    teamId: task.teamId,
    photos: photo ? [photo] : [],
    submittedAt: nowStr(),
    status: '待验收'
  }
  plateState.coordRecords.push(rec)
  plate.status = '已采集'
  plate.lng = lng
  plate.lat = lat
  plate.accuracy = accuracy ?? 10
  plate.history.push({ at: nowStr(), action: '坐标采集', note: `偏差 ${rec.deviation}m（${qualified ? '合格' : '超差'}）` })
  if (pole) {
    pole.lng = lng
    pole.lat = lat
    pole.accuracy = accuracy ?? 10
    pole.status = '已采集'
  }
  // doneQty 以「该任务号段内已采集板数」为准
  task.doneQty = plateState.coordRecords.filter((r) => r.taskId === task.id).length
  if (task.doneQty >= task.planQty) task.status = '待验收'
  else if (task.status === '待开始') task.status = '进行中'
  return { ok: true, record: rec, qualified }
}

// ───────────────────────── 验收 / 驳回 / 整改 ─────────────────────────
function addRectification({ type, targetNo, sectionId, taskId, reason }) {
  const id = 'RC' + plateState.seq.rect++
  const rect = { id, type, targetNo, sectionId, taskId, reason: reason || '验收不通过', status: '待整改', createdAt: nowStr(), resolvedAt: '', reworkCount: 0 }
  plateState.rectifications.unshift(rect)
  return rect
}

function closeRectifyIfAny(type, targetNo) {
  const rect = plateState.rectifications.find((r) => r.type === type && r.targetNo === targetNo && ['待整改', '待复验'].includes(r.status))
  if (rect) {
    rect.status = '已通过'
    rect.resolvedAt = nowStr()
  }
}

/** 立杆验收（按灯杆） */
export function verifyInstall(poleNos, pass, reason) {
  let n = 0
  poleNos.forEach((no) => {
    const pole = plateState.poles.find((p) => p.poleNo === no)
    if (!pole || pole.installVerify === '不适用') return
    if (pass) {
      pole.installVerify = '通过'
      closeRectifyIfAny('立杆', no)
    } else {
      pole.installVerify = '驳回'
      addRectification({ type: '立杆', targetNo: no, sectionId: pole.sectionId, taskId: pole.taskId, reason })
    }
    n += 1
  })
  refreshTaskStatusBySection()
  return { ok: true, count: n }
}

/** 装板验收（按二维板） */
export function verifyWeld(plateNos, pass, reason) {
  let n = 0
  plateNos.forEach((no) => {
    const plate = getPlate(no)
    if (!plate || plate.status === '已作废' || !plate.weldVerify || plate.weldVerify === '通过') return
    if (pass) {
      plate.weldVerify = '通过'
      closeRectifyIfAny('装板', no)
    } else {
      plate.weldVerify = '驳回'
      addRectification({ type: '装板', targetNo: no, sectionId: plate.sectionId, taskId: '', reason })
    }
    n += 1
  })
  refreshTaskStatusBySection()
  return { ok: true, count: n }
}

/** 坐标采集验收（按采集记录 id） */
export function verifyCollect(recordIds, pass, reason) {
  let n = 0
  recordIds.forEach((id) => {
    const rec = plateState.coordRecords.find((r) => r.id === id)
    if (!rec) return
    const plate = getPlate(rec.plateNo)
    const pole = getPole(rec.poleId)
    if (pass) {
      rec.status = '通过'
      if (plate) plate.status = '验收通过'
      if (pole) pole.status = '验收通过'
      closeRectifyIfAny('坐标采集', rec.plateNo)
    } else {
      rec.status = '驳回'
      if (plate) plate.status = '待整改'
      if (pole) pole.status = '待整改'
      addRectification({ type: '坐标采集', targetNo: rec.plateNo, sectionId: rec.sectionId, taskId: rec.taskId, reason })
    }
    n += 1
  })
  refreshTaskStatusBySection()
  return { ok: true, count: n }
}

/** 根据验收结果刷新任务状态（所有项均通过 → 已通过） */
function refreshTaskStatusBySection() {
  plateState.tasks.forEach((task) => {
    const sec = getSection(task.sectionId)
    if (!sec) return
    if (task.type === '立杆') {
      const poles = plateState.poles.filter((p) => p.taskId === task.id)
      if (poles.length && poles.every((p) => p.installVerify === '通过')) task.status = '已通过'
      else if (poles.some((p) => p.installVerify === '驳回')) task.status = '整改中'
      else if (poles.length && poles.every((p) => ['通过', '待验收'].includes(p.installVerify))) task.status = task.doneQty >= task.planQty ? '待验收' : '进行中'
    } else if (task.type === '装板') {
      const plates = plateState.plates.filter((p) => p.sectionId === task.sectionId && p.seq >= task.fromSeq && p.seq <= task.toSeq && p.status !== '已作废')
      if (plates.length && plates.every((p) => p.weldVerify === '通过')) task.status = '已通过'
      else if (plates.some((p) => p.weldVerify === '驳回')) task.status = '整改中'
    } else if (task.type === '坐标采集') {
      const recs = plateState.coordRecords.filter((r) => r.taskId === task.id)
      if (recs.length && recs.every((r) => r.status === '通过')) task.status = '已通过'
      else if (recs.some((r) => r.status === '驳回')) task.status = '整改中'
    }
  })
}

/** 整改重报：工人重新定位/拍照上报（按整改单） */
export function submitRectify({ rectificationId, workerId, lng, lat, accuracy, photo }) {
  if (!isWorkerActive(getWorker(workerId))) return { ok: false, msg: '账号已停用或不在有效期内，无法上报（请联系照明公司管理员）' }
  const rect = plateState.rectifications.find((r) => r.id === rectificationId)
  if (!rect) return { ok: false, msg: '整改单不存在' }
  if (rect.status !== '待整改') return { ok: false, msg: '该整改单已处理' }
  const cfg = state().config
  if (rect.type === '坐标采集') {
    const plate = getPlate(rect.targetNo)
    if (!plate) return { ok: false, msg: '二维板不存在' }
    if ((accuracy ?? 0) > cfg.accuracyLimit) return { ok: false, msg: `定位精度 ${accuracy}m 超过允许值 ${cfg.accuracyLimit}m，请重新定位` }
    const sec = getSection(plate.sectionId)
    const worker = getWorker(workerId)
    const deviation = pointToPolylineM(lng, lat, sec.baseline)
    const qualified = deviation <= cfg.maxDeviation
    if (!qualified) return { ok: false, msg: `新定位点仍偏离线路 ${deviation.toFixed(0)}m（允许 ≤${cfg.maxDeviation}m），请走到灯杆下重新定位` }
    // 用新采集覆盖旧记录
    const old = plateState.coordRecords.find((r) => r.plateNo === plate.plateNo)
    if (old) {
      old.lng = lng
      old.lat = lat
      old.accuracy = accuracy ?? 10
      old.deviation = Number(deviation.toFixed(1))
      old.qualified = true
      old.status = '待验收'
      old.submittedAt = nowStr()
      old.workerId = workerId
      old.workerName = worker ? worker.name : ''
      old.photos = photo ? [photo] : old.photos
    } else {
      plateState.coordRecords.push({ id: `CR-${plate.plateNo}-${Date.now()}`, plateNo: plate.plateNo, poleId: plate.poleId, poleNo: plate.poleNo, sectionId: plate.sectionId, taskId: rect.taskId, lng, lat, accuracy: accuracy ?? 10, deviation: Number(deviation.toFixed(1)), qualified: true, workerId, workerName: worker ? worker.name : '', teamId: worker ? worker.teamId : '', photos: photo ? [photo] : [], submittedAt: nowStr(), status: '待验收' })
    }
    plate.status = '已采集'
    plate.lng = lng
    plate.lat = lat
    plate.history.push({ at: nowStr(), action: '整改重报', note: `新偏差 ${deviation.toFixed(1)}m` })
    const pole = getPole(plate.poleId)
    if (pole) {
      pole.lng = lng
      pole.lat = lat
      pole.status = '已采集'
    }
    rect.status = '待复验'
    rect.reworkCount = (rect.reworkCount || 0) + 1
    return { ok: true }
  }
  if (rect.type === '装板') {
    const plate = getPlate(rect.targetNo)
    if (!plate) return { ok: false, msg: '二维板不存在' }
    plate.weldVerify = '待验收'
    plate.history.push({ at: nowStr(), action: '整改重报', note: '重新提交装板验收' })
    rect.status = '待复验'
    rect.reworkCount = (rect.reworkCount || 0) + 1
    return { ok: true }
  }
  if (rect.type === '立杆') {
    const pole = plateState.poles.find((p) => p.poleNo === rect.targetNo)
    if (!pole) return { ok: false, msg: '灯杆不存在' }
    if (lng && lat) {
      pole.lng = lng
      pole.lat = lat
    }
    pole.installVerify = '待验收'
    rect.status = '待复验'
    rect.reworkCount = (rect.reworkCount || 0) + 1
    return { ok: true }
  }
  return { ok: false, msg: '未知整改类型' }
}

// ───────────────────────── 线路对比报告（坐标采集验收核心） ─────────────────────────
/**
 * 生成某路段（可按任务过滤）的「二维板线路 vs 线下实际线路」对比报告
 */
export function buildRouteCompare(sectionId, taskId) {
  const sec = getSection(sectionId)
  if (!sec) return null
  const cfg = state().config
  const recs = plateState.coordRecords
    .filter((r) => r.sectionId === sectionId && (!taskId || r.taskId === taskId))
    .sort((a, b) => plateSeq(a.plateNo) - plateSeq(b.plateNo))
  const points = recs.map((r) => ({
    ...r,
    seq: plateSeq(r.plateNo),
    deviation: Number(pointToPolylineM(r.lng, r.lat, sec.baseline).toFixed(1)),
    over: pointToPolylineM(r.lng, r.lat, sec.baseline) > cfg.maxDeviation
  }))
  const deviations = points.map((p) => p.deviation)
  const avg = deviations.length ? Number((deviations.reduce((a, b) => a + b, 0) / deviations.length).toFixed(1)) : 0
  const max = deviations.length ? Math.max(...deviations) : 0
  const overPoints = points.filter((p) => p.over)
  // 相邻间距
  const spacingIssues = []
  const spacings = []
  for (let i = 1; i < points.length; i++) {
    const d = Number(haversineM(points[i - 1].lng, points[i - 1].lat, points[i].lng, points[i].lat).toFixed(1))
    spacings.push(d)
    if (d < cfg.minSpacing || d > cfg.maxSpacing) {
      spacingIssues.push({ from: points[i - 1].plateNo, to: points[i].plateNo, spacing: d })
    }
  }
  const task = taskId ? getTask(taskId) : null
  const plan = task ? task.planQty : points.length
  const coverage = { done: points.length, plan, rate: plan ? Math.round((points.length / plan) * 100) : 100 }
  const pass = points.length > 0 && overPoints.length === 0 && spacingIssues.length === 0 && points.length >= plan
  return { section: sec, points, avg, max, overPoints, spacingIssues, spacings, coverage, pass, config: cfg }
}

function state() {
  return plateState
}

/** 取某施工队的任务列表（含工人视角过滤） */
export function teamTasks(teamId) {
  return plateState.tasks.filter((t) => t.teamId === teamId)
}
