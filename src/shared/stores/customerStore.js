/**
 * 客户运营体系共享数据 Store（原生 Vue 3 reactive）
 * 统一客户池（C 端个人/个体户 + B 端企业）+ 标签 + 会员 + 运营活动
 */
import { reactive, computed } from 'vue'

// ============ 客户类型 ============
export const CUSTOMER_TYPE = { C: 'C端个人/个体户', B: 'B端企业' }
export const CUSTOMER_LEVEL = ['普通', '银卡', '金卡', '钻石']
export const CUSTOMER_LAYER = ['高价值', '活跃', '沉睡', '流失']

// ============ 会员等级配置 ============
export const memberLevelConfig = reactive([
  { level: '普通', minPoints: 0, discount: 1.0, benefits: ['基础权益', '常规客服响应'], sort: 1 },
  { level: '银卡', minPoints: 500, discount: 0.95, benefits: ['生日礼券', '免费换绑1次/年', '优先客服'], sort: 2 },
  { level: '金卡', minPoints: 2000, discount: 0.90, benefits: ['换绑5折', '专属客户经理', '新设备先体验'], sort: 3 },
  { level: '钻石', minPoints: 5000, discount: 0.80, benefits: ['换绑免费', '季度专属活动', '24h客服', '运营策略优先参与'], sort: 4 }
])

// ============ 积分规则配置 ============
export const pointsRules = reactive([
  { id: 'r1', action: '扫码共享用电', pointsPer: 1, trigger: '每消费1元', enabled: true },
  { id: 'r2', action: '注册新客礼包', pointsPer: 50, trigger: '首次注册', enabled: true },
  { id: 'r3', action: '邀请好友', pointsPer: 200, trigger: '好友成功注册并首次下单', enabled: true },
  { id: 'r4', action: '分享推广', pointsPer: 10, trigger: '生成分享链接/月限3次', enabled: true },
  { id: 'r5', action: '消费升级', pointsPer: 100, trigger: '累计消费满1000元', enabled: true },
  { id: 'r6', action: '积分兑换抵扣', pointsPer: -100, trigger: '100积分抵1元', enabled: true }
])

// ============ 标签库 ============
export const tagLibrary = reactive([
  { id: 't1', name: '高价值', color: '#f59e0b', type: 'auto', createTime: Date.now() },
  { id: 't2', name: '活跃', color: '#10b981', type: 'auto', createTime: Date.now() },
  { id: 't3', name: '沉睡30天', color: '#8b5cf6', type: 'auto', createTime: Date.now() },
  { id: 't4', name: '流失90天', color: '#ef4444', type: 'auto', createTime: Date.now() },
  { id: 't5', name: '新客7天内', color: '#06b6d4', type: 'auto', createTime: Date.now() },
  { id: 't6', name: '有欠费', color: '#dc2626', type: 'manual', createTime: Date.now() },
  { id: 't7', name: 'VIP重点维护', color: '#f97316', type: 'manual', createTime: Date.now() },
  { id: 't8', name: '投诉过', color: '#be123c', type: 'manual', createTime: Date.now() }
])

// ============ 自动标签规则 ============
export const autoTagRules = reactive([
  {
    id: 'rule-high', tagId: 't1', tagName: '高价值', enabled: true,
    conditions: [{ field: 'totalAmount', op: '>=', value: 5000 }],
    updateMode: '定时', lastRun: null, hitCount: 12
  },
  {
    id: 'rule-active', tagId: 't2', tagName: '活跃', enabled: true,
    conditions: [{ field: 'lastOrderDays', op: '<=', value: 7 }],
    updateMode: '定时', lastRun: null, hitCount: 28
  },
  {
    id: 'rule-sleep', tagId: 't3', tagName: '沉睡30天', enabled: true,
    conditions: [{ field: 'lastOrderDays', op: '>', value: 30 }],
    updateMode: '定时', lastRun: null, hitCount: 8
  },
  {
    id: 'rule-churn', tagId: 't4', tagName: '流失90天', enabled: true,
    conditions: [{ field: 'lastOrderDays', op: '>', value: 90 }],
    updateMode: '定时', lastRun: null, hitCount: 3
  },
  {
    id: 'rule-new', tagId: 't5', tagName: '新客7天内', enabled: true,
    conditions: [{ field: 'registerDays', op: '<=', value: 7 }],
    updateMode: '定时', lastRun: null, hitCount: 5
  }
])

// ============ Mock 客户数据（C端 + B端统一池） ============
function daysAgo(n) { return Date.now() - n * 86400000 }

export const customers = reactive([
  // === C 端（个人/个体户）===
  { id: 'C0001', type: 'C', name: '王先生', phone: '138****1234', idCard: '4301********1234',
    level: '金卡', points: 2180, tags: ['高价值', '活跃'],
    regTime: daysAgo(180), lastOrderTime: daysAgo(2), totalOrders: 28, totalAmount: 6880,
    devices: [ { poleId: 'P018', address: '先导路#18', bindTime: daysAgo(180) }, { poleId: 'P033', address: '先导路#33', bindTime: daysAgo(60) } ],
    area: '岳麓区', gps: { lat: 28.2275, lng: 112.9380 },
    layer: '高价值', credit: 100, remark: '运营重点维护客户' },
  { id: 'C0002', type: 'C', name: '李女士', phone: '139****5678', idCard: '4301********5678',
    level: '银卡', points: 720, tags: ['活跃'],
    regTime: daysAgo(90), lastOrderTime: daysAgo(5), totalOrders: 12, totalAmount: 2180,
    devices: [ { poleId: 'P027', address: '梅溪湖路#27', bindTime: daysAgo(90) } ],
    area: '岳麓区', gps: { lat: 28.2410, lng: 112.9055 },
    layer: '活跃', credit: 100, remark: '' },
  { id: 'C0003', type: 'C', name: '周师傅（个体户）', phone: '137****9012', idCard: '4301********9012',
    level: '普通', points: 80, tags: ['沉睡30天'],
    regTime: daysAgo(60), lastOrderTime: daysAgo(45), totalOrders: 3, totalAmount: 198,
    devices: [ { poleId: 'P045', address: '麓谷大道#45', bindTime: daysAgo(60) } ],
    area: '高新区', gps: { lat: 28.2520, lng: 112.9475 },
    layer: '沉睡', credit: 100, remark: '个体户，换绑可能性大' },
  { id: 'C0004', type: 'C', name: '陈先生', phone: '136****3456', idCard: '4301********3456',
    level: '钻石', points: 8600, tags: ['高价值', 'VIP重点维护'],
    regTime: daysAgo(365), lastOrderTime: daysAgo(1), totalOrders: 88, totalAmount: 28600,
    devices: [ { poleId: 'P010', address: '芙蓉路#10', bindTime: daysAgo(365) }, { poleId: 'P022', address: '芙蓉路#22', bindTime: daysAgo(200) }, { poleId: 'P035', address: '五一大道#35', bindTime: daysAgo(100) } ],
    area: '芙蓉区', gps: { lat: 28.2340, lng: 112.9370 },
    layer: '高价值', credit: 100, remark: '城市核心区多杆绑定，年消费最高' },
  { id: 'C0005', type: 'C', name: '刘女士', phone: '135****7890', idCard: '4301********7890',
    level: '普通', points: 15, tags: ['流失90天'],
    regTime: daysAgo(200), lastOrderTime: daysAgo(120), totalOrders: 1, totalAmount: 98,
    devices: [],
    area: '开福区', gps: { lat: 28.2450, lng: 112.9100 },
    layer: '流失', credit: 60, remark: '换绑退订中' },
  { id: 'C0006', type: 'C', name: '赵师傅（烧烤摊）', phone: '134****2345', idCard: '4301********2345',
    level: '银卡', points: 680, tags: ['活跃'],
    regTime: daysAgo(120), lastOrderTime: daysAgo(3), totalOrders: 15, totalAmount: 3280,
    devices: [ { poleId: 'P055', address: '坡子街#55', bindTime: daysAgo(120) } ],
    area: '天心区', gps: { lat: 28.2220, lng: 112.9650 },
    layer: '活跃', credit: 100, remark: '烧烤摊主，夜间用电多' },
  { id: 'C0007', type: 'C', name: '孙先生', phone: '133****6789', idCard: '4301********6789',
    level: '普通', points: 5, tags: ['新客7天内'],
    regTime: daysAgo(3), lastOrderTime: daysAgo(1), totalOrders: 1, totalAmount: 58,
    devices: [ { poleId: 'P070', address: '韶山路#70', bindTime: daysAgo(3) } ],
    area: '雨花区', gps: { lat: 28.2290, lng: 112.9900 },
    layer: '活跃', credit: 100, remark: '新注册客户' },

  // === B 端（企业）===
  { id: 'B0001', type: 'B', name: '湖南建工集团有限公司', creditCode: '91430100MA4Q7X9XX0', legalPerson: '王建国',
    level: '钻石', points: 12000, tags: ['高价值', 'VIP重点维护'],
    regTime: daysAgo(540), lastOrderTime: daysAgo(5), totalOrders: 45, totalAmount: 128000,
    devices: [ { poleId: 'YD20260815001', address: '先导路#23', bindTime: daysAgo(540) }, { poleId: 'YD20260815002', address: '滨江大道#128', bindTime: daysAgo(540) } ],
    area: '岳麓区', gps: { lat: 28.2260, lng: 112.9000 },
    layer: '高价值', credit: 100, invoiceTitle: '湖南建工集团有限公司',
    remark: 'A级合作单位，年度框架协议' },
  { id: 'B0002', type: 'B', name: '长沙先导物业管理有限公司', creditCode: '91430105MA4R2Y9XX1', legalPerson: '陈振华',
    level: '金卡', points: 4800, tags: ['高价值'],
    regTime: daysAgo(200), lastOrderTime: daysAgo(10), totalOrders: 22, totalAmount: 56800,
    devices: [ { poleId: 'YD20260820003', address: '梅溪湖路#1', bindTime: daysAgo(200) } ],
    area: '岳麓区', gps: { lat: 28.2410, lng: 112.9055 },
    layer: '高价值', credit: 100, invoiceTitle: '长沙先导物业管理有限公司',
    remark: '梅溪湖片区主力物业' },
  { id: 'B0003', type: 'B', name: '麓谷产业园运营有限公司', creditCode: '91430100MA4S3Z9XX2', legalPerson: '周明辉',
    level: '银卡', points: 1200, tags: ['活跃'],
    regTime: daysAgo(100), lastOrderTime: daysAgo(8), totalOrders: 8, totalAmount: 18600,
    devices: [ { poleId: 'YD20260901001', address: '麓谷大道#599', bindTime: daysAgo(100) } ],
    area: '高新区', gps: { lat: 28.2520, lng: 112.9475 },
    layer: '活跃', credit: 100, invoiceTitle: '麓谷产业园运营有限公司',
    remark: '园区用能量大' },
  { id: 'B0004', type: 'B', name: '梅溪湖商业综合体管理有限公司', creditCode: '91430104MA4T4W9XX3', legalPerson: '刘晓燕',
    level: '金卡', points: 3600, tags: ['高价值', '活跃'],
    regTime: daysAgo(260), lastOrderTime: daysAgo(3), totalOrders: 18, totalAmount: 42600,
    devices: [ { poleId: 'YD20260912001', address: '梅溪湖路#1', bindTime: daysAgo(260) }, { poleId: 'YD20260912002', address: '梅溪湖商业环路#8', bindTime: daysAgo(200) } ],
    area: '岳麓区', gps: { lat: 28.2410, lng: 112.9055 },
    layer: '高价值', credit: 100, invoiceTitle: '梅溪湖商业综合体管理有限公司',
    remark: '节庆亮化重点客户' },
  { id: 'B0005', type: 'B', name: '岳麓区农业合作社联合社', creditCode: '91430104MA4U5V9XX4', legalPerson: '罗国强',
    level: '普通', points: 200, tags: ['沉睡30天'],
    regTime: daysAgo(150), lastOrderTime: daysAgo(35), totalOrders: 3, totalAmount: 5800,
    devices: [ { poleId: 'YD20261008001', address: '莲花镇莲花大道#8', bindTime: daysAgo(150) } ],
    area: '岳麓区', gps: { lat: 28.1500, lng: 112.7500 },
    layer: '沉睡', credit: 80, invoiceTitle: '岳麓区农业合作社联合社',
    remark: '季节性用电，冬歇期' }
])

// ============ 客户操作/积分历史 ============
export const customerLogs = reactive([
  { id: 'l1', customerId: 'C0001', type: '消费', points: 0, amount: 120, time: daysAgo(2), detail: '扫码共享用电 · 先导路#18 · 15度' },
  { id: 'l2', customerId: 'C0001', type: '积分获取', points: 12, amount: 0, time: daysAgo(2), detail: '扫码共享用电 12分' },
  { id: 'l3', customerId: 'C0001', type: '换绑', points: 0, amount: 0, time: daysAgo(60), detail: '新增绑定杆桩 P033' },
  { id: 'l4', customerId: 'C0004', type: '消费', points: 0, amount: 580, time: daysAgo(1), detail: '扫码共享用电 · 3杆同时亮 · 78度' },
  { id: 'l5', customerId: 'C0004', type: '积分获取', points: 58, amount: 0, time: daysAgo(1), detail: '扫码共享用电 58分' },
  { id: 'l6', customerId: 'B0001', type: '消费', points: 0, amount: 5800, time: daysAgo(5), detail: '月度电费结算 · 2杆400度' },
  { id: 'l7', customerId: 'B0001', type: '积分获取', points: 580, amount: 0, time: daysAgo(5), detail: '月度消费 580分' },
  { id: 'l8', customerId: 'C0007', type: '注册', points: 50, amount: 0, time: daysAgo(3), detail: '新客注册礼包' },
  { id: 'l9', customerId: 'C0007', type: '消费', points: 0, amount: 58, time: daysAgo(1), detail: '扫码共享用电 · 韶山路#70 · 8度' },
  { id: 'l10', customerId: 'C0007', type: '积分获取', points: 5, amount: 0, time: daysAgo(1), detail: '扫码共享用电 5分' },
  { id: 'l11', customerId: 'C0003', type: '消费', points: 0, amount: 98, time: daysAgo(45), detail: '最后一次用电记录' },
  { id: 'l12', customerId: 'C0005', type: '消费', points: 0, amount: 98, time: daysAgo(120), detail: '最后一次用电记录' }
])

// ============ 运营活动 ============
export const campaigns = reactive([
  {
    id: 'cp1', name: '新客注册礼包', type: '新客获客', status: '进行中',
    targetType: '自动标签', targetValue: '新客7天内',
    content: '注册即送 50 积分 + 首次用电 9 折券',
    start: daysAgo(30), end: Date.now() + 1800000,
    totalSent: 156, totalOpened: 88, totalUsed: 42,
    roi: 1.8, budget: 2000, costUsed: 560
  },
  {
    id: 'cp2', name: '沉睡用户召回', type: '唤醒', status: '进行中',
    targetType: '自动标签', targetValue: '沉睡30天',
    content: '连续用电 3 天送 200 积分',
    start: daysAgo(7), end: Date.now() + 7200000,
    totalSent: 45, totalOpened: 22, totalUsed: 8,
    roi: 1.2, budget: 3000, costUsed: 200
  },
  {
    id: 'cp3', name: '年度高价值客回馈', type: '增值', status: '进行中',
    targetType: '自动标签', targetValue: '高价值',
    content: '年消费满 1 万送免费换绑 1 次 + 专属礼品',
    start: daysAgo(60), end: Date.now() + 86400000 * 120,
    totalSent: 25, totalOpened: 25, totalUsed: 18,
    roi: 3.2, budget: 5000, costUsed: 3200
  },
  {
    id: 'cp4', name: '夏季电费满减', type: '拉活', status: '已结束',
    targetType: '自动标签', targetValue: '活跃',
    content: '月消费满 500 减 50',
    start: daysAgo(120), end: daysAgo(30),
    totalSent: 280, totalOpened: 156, totalUsed: 92,
    roi: 2.1, budget: 10000, costUsed: 4600
  },
  {
    id: 'cp5', name: 'VIP 客户专属运营', type: '增值', status: '进行中',
    targetType: '手工标签', targetValue: 'VIP重点维护',
    content: '专属客户经理一对一服务 + 季度专属活动',
    start: daysAgo(100), end: Date.now() + 86400000 * 200,
    totalSent: 12, totalOpened: 12, totalUsed: 12,
    roi: 4.5, budget: 8000, costUsed: 5800
  }
])

// ============ 计算属性 ============
export const customerStats = computed(() => {
  const total = customers.length
  const cCount = customers.filter(c => c.type === 'C').length
  const bCount = customers.filter(c => c.type === 'B').length
  const totalAmount = customers.reduce((s, c) => s + c.totalAmount, 0)
  const totalOrders = customers.reduce((s, c) => s + c.totalOrders, 0)
  return { total, cCount, bCount, totalAmount, totalOrders }
})

export const layerStats = computed(() => {
  const r = {}
  CUSTOMER_LAYER.forEach(l => r[l] = customers.filter(c => c.layer === l).length)
  return r
})

export const levelStats = computed(() => {
  const r = {}
  CUSTOMER_LEVEL.forEach(l => r[l] = customers.filter(c => c.level === l).length)
  return r
})

// ============ 客户工具函数 ============
export function addTag(customerId, tagName) {
  const c = customers.find(c => c.id === customerId)
  if (c && !c.tags.includes(tagName)) c.tags.push(tagName)
}
export function removeTag(customerId, tagName) {
  const c = customers.find(c => c.id === customerId)
  if (c) c.tags = c.tags.filter(t => t !== tagName)
}
export function adjustPoints(customerId, delta, type, detail) {
  const c = customers.find(c => c.id === customerId)
  if (c) {
    c.points = Math.max(0, c.points + delta)
    customerLogs.unshift({
      id: 'l' + Date.now(), customerId, type: type || '积分变动',
      points: delta, amount: 0, time: Date.now(), detail: detail || ''
    })
  }
}

// ============ 自动标签规则引擎（简化版） ============
export function runAutoTagRules() {
  const now = Date.now()
  autoTagRules.forEach(rule => {
    if (!rule.enabled) return
    let hit = 0
    customers.forEach(c => {
      let match = true
      rule.conditions.forEach(cond => {
        let val
        if (cond.field === 'lastOrderDays') val = Math.floor((now - c.lastOrderTime) / 86400000)
        else if (cond.field === 'registerDays') val = Math.floor((now - c.regTime) / 86400000)
        else val = c[cond.field] || 0

        if (cond.op === '>=' && !(val >= cond.value)) match = false
        if (cond.op === '>' && !(val > cond.value)) match = false
        if (cond.op === '<=' && !(val <= cond.value)) match = false
        if (cond.op === '<' && !(val < cond.value)) match = false
      })
      if (match) {
        hit++
        if (!c.tags.includes(rule.tagName)) c.tags.push(rule.tagName)
      } else {
        c.tags = c.tags.filter(t => t !== rule.tagName)
      }
    })
    rule.hitCount = hit
    rule.lastRun = now
  })
  return true
}

// ============ 等级升降 ============
export function recalcLevel(customerId) {
  const c = customers.find(c => c.id === customerId)
  if (!c) return
  const cfg = [...memberLevelConfig].sort((a, b) => b.sort - a.sort)
  for (const lv of cfg) {
    if (c.points >= lv.minPoints) {
      c.level = lv.level
      break
    }
  }
}
