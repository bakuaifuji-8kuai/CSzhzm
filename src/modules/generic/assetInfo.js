/**
 * 通用页面弹窗「资产信息」页签：字段模型 / 默认值 / 自动编码规则
 * 参考系统：设备管理 / 供电管理 新增·编辑弹窗「基本信息 / 资产信息」页签
 * 字段：资产类别、资产编码（与自动编码联动）、自动编码、行政区、品牌、型号、
 *       购置日期、购置金额(元)、维保期限(月)、备注信息、资产图片（png/jpg/jpeg ≤5MB）
 */

export const ASSET_CATEGORY_OPTIONS = [
  '未分配', '灯杆', '灯具', '灯控器', '集控设备', '配电柜', '线路', '摄像头', '录像机',
  '环境传感器', '光照度传感器', '水浸传感器', '烟雾传感器', '充电桩', '人脸识别',
  'AC', 'AP', '一键求助', '广播设备', '智能门锁', '信息屏', '其他'
]

/** 行政区级联（长沙市） */
export const ASSET_REGION_TREE = [
  {
    value: '湖南省',
    label: '湖南省',
    children: [
      {
        value: '长沙市',
        label: '长沙市',
        children: [
          { value: '芙蓉区', label: '芙蓉区' },
          { value: '天心区', label: '天心区' },
          { value: '岳麓区', label: '岳麓区' },
          { value: '开福区', label: '开福区' },
          { value: '雨花区', label: '雨花区' },
          { value: '望城区', label: '望城区' },
          { value: '长沙县', label: '长沙县' }
        ]
      }
    ]
  }
]

export const ASSET_DISTRICTS = ASSET_REGION_TREE[0].children[0].children.map((c) => c.label)
export const DEFAULT_ASSET_REGION = ['湖南省', '长沙市', '岳麓区']

const CATEGORY_CODE = {
  灯杆: 'DG', 灯具: 'DJ', 灯控器: 'DK', 集控设备: 'JK', 配电柜: 'PDG', 线路: 'XL',
  摄像头: 'SXT', 录像机: 'LXJ', 环境传感器: 'HJC', 光照度传感器: 'GZD',
  水浸传感器: 'SJ', 烟雾传感器: 'YW', 充电桩: 'CDZ', 人脸识别: 'RL',
  AC: 'AC', AP: 'AP', 一键求助: 'QZ', 广播设备: 'GB', 智能门锁: 'MS', 信息屏: 'XXP'
}

const TITLE_CATEGORY_RULES = [
  [/灯杆/, '灯杆'],
  [/灯控/, '灯控器'],
  [/灯具/, '灯具'],
  [/配电柜/, '配电柜'],
  [/集控/, '集控设备'],
  [/摄像头/, '摄像头'],
  [/录像机/, '录像机'],
  [/环境传感器/, '环境传感器'],
  [/光照度/, '光照度传感器'],
  [/水浸/, '水浸传感器'],
  [/烟雾/, '烟雾传感器'],
  [/充电桩/, '充电桩'],
  [/人脸/, '人脸识别'],
  [/^AC$/, 'AC'],
  [/^AP$/, 'AP'],
  [/求助/, '一键求助'],
  [/广播/, '广播设备'],
  [/门锁/, '智能门锁'],
  [/屏/, '信息屏']
]

/** 按页面标题推断资产类别（灯杆管理 → 灯杆 …） */
export function categoryByTitle(title = '') {
  const hit = TITLE_CATEGORY_RULES.find(([re]) => re.test(title))
  return hit ? hit[1] : '未分配'
}

/** 按资产子页签名称推断资产类别（灯控资产 → 灯控器 / 灯具资产 → 灯具） */
export function categoryOfTab(tabName = '') {
  if (/灯具/.test(tabName)) return '灯具'
  if (/灯控/.test(tabName)) return '灯控器'
  return ''
}

export function todayStr() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** 新建一份空资产模型（默认值对齐参考系统：自动编码打开、行政区湖南省/长沙市/岳麓区、购置日期当日、金额 0.00、维保 0 月） */
export function createAssetModel() {
  return {
    category: '',
    autoCode: '打开',
    code: '',
    region: [...DEFAULT_ASSET_REGION],
    brand: '',
    model: '',
    purchaseDate: todayStr(),
    amount: 0,
    warrantyMonths: 0,
    remark: '',
    images: [],
    fileList: []
  }
}

/** 把行记录上的资产数据规整为表单模型（编辑回显 / 缺失时给默认值） */
export function normalizeAssetModel(raw) {
  const base = createAssetModel()
  if (!raw || typeof raw !== 'object') return base
  const m = { ...base, ...raw }
  m.autoCode = m.autoCode === '关闭' ? '关闭' : '打开'
  m.region = Array.isArray(raw.region) && raw.region.length ? [...raw.region] : [...DEFAULT_ASSET_REGION]
  m.amount = Number(m.amount) || 0
  m.warrantyMonths = Number(m.warrantyMonths) || 0
  m.images = Array.isArray(raw.images) ? raw.images.map((x) => ({ name: x.name || '资产图片', url: x.url || '' })) : []
  m.fileList = m.images.map((x) => ({ name: x.name, url: x.url }))
  return m
}

/** 自动编码：430100-类别码-年份-流水号（长沙市行政区划代码 + 资产类别码） */
export function generateAssetCode(model = {}, seq) {
  const catCode = CATEGORY_CODE[model.category] || 'ZC'
  const year = new Date().getFullYear()
  const serial = seq || String(1000 + (Date.now() % 9000))
  return `430100-${catCode}-${year}-${serial}`
}

/** 提交前整理资产模型（剥离上传组件的 fileList，自动编码时生成资产编码） */
export function finalizeAssetModel(m) {
  const auto = m.autoCode !== '关闭'
  const manualCode = String(m.code || '').trim()
  return {
    category: m.category || '未分配',
    autoCode: auto ? '打开' : '关闭',
    code: auto ? (manualCode || generateAssetCode(m)) : manualCode,
    region: Array.isArray(m.region) ? [...m.region] : [...DEFAULT_ASSET_REGION],
    brand: m.brand || '',
    model: m.model || '',
    purchaseDate: m.purchaseDate || '',
    amount: Number(Number(m.amount || 0).toFixed(2)),
    warrantyMonths: Number(m.warrantyMonths) || 0,
    remark: m.remark || '',
    images: Array.isArray(m.images) ? m.images.map((x) => ({ name: x.name || '资产图片', url: x.url || '' })) : []
  }
}

/** 详情弹窗展示项（资产信息描述） */
export function assetDetailItems(asset) {
  if (!asset) return []
  const region = Array.isArray(asset.region) ? asset.region.join(' / ') : (asset.region || '-')
  return [
    { label: '资产类别', value: asset.category || '-' },
    { label: '资产编码', value: asset.code || '-' },
    { label: '自动编码', value: asset.autoCode || '-' },
    { label: '行政区', value: region || '-' },
    { label: '品牌', value: asset.brand || '-' },
    { label: '型号', value: asset.model || '-' },
    { label: '购置日期', value: asset.purchaseDate || '-' },
    { label: '购置金额(元)', value: Number(asset.amount || 0).toFixed(2) },
    { label: '维保期限(月)', value: asset.warrantyMonths ?? 0 },
    { label: '资产备注', value: asset.remark || '-' }
  ]
}
