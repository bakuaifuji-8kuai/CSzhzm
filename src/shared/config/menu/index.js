/**
 * 智光云枢 · 菜单总配置
 * 按《长沙市功能照明控制系统设计方案261217》组织为：
 * 设备管控与智能控制 / 运营管理与作业协同 / 公共服务与开放共享 / 数据中台与智能分析 /
 * 三维数字孪生与可视化 / 特殊说明 / 更多（扩展应用）
 */
import control from './control.js'
import ops from './ops.js'
import publicSys from './public.js'
import data from './data.js'
import twin from './twin.js'
import more from './more.js'
import notes from './notes.js'
import legacyLoaders from './legacy.js'
import oldRoutes from './oldRoutes.js'

const RAW_SYSTEMS = [control, ops, publicSys, data, twin, notes, more]

export const SYSTEMS = RAW_SYSTEMS.map((s) => ({
  ...s,
  groups: s.groups.map((g) => ({
    ...g,
    leaves: g.leaves.map((l) => ({
      ...l,
      systemKey: s.key,
      systemName: s.name,
      groupName: g.name,
      groupIcon: g.icon
    }))
  }))
}))

export const ALL_LEAVES = SYSTEMS.flatMap((s) => s.groups.flatMap((g) => g.leaves))

export const LEGACY = legacyLoaders

export const CUSTOM_PAGES = {
  SpecialNotes: () => import('@/modules/special/SpecialNotes.vue'),
  MobileH5: () => import('@/modules/special/MobileH5.vue'),
  BigDataMap: () => import('@/modules/commandCenter/BigDataMap.vue')
}

export const HOME_PATH = '/control/lighting/home'

export function findSystem(key) {
  return SYSTEMS.find((s) => s.key === key)
}

export function findLeafByPath(path) {
  return ALL_LEAVES.find((l) => l.path === path)
}

export function systemOfPath(path) {
  const leaf = findLeafByPath(path)
  return leaf ? findSystem(leaf.systemKey) : null
}

// 旧版菜单路径前缀兜底映射（新菜单已覆盖同名功能）
const PREFIX_FALLBACK = [
  ['/lampNet', '/control/lighting/home'],
  ['/energyPulse', '/control/power/cabinet'],
  ['/terminalAtlas', '/control/devices/poles'],
  ['/scenarioOrch', '/control/scene/quick'],
  ['/energyCore', '/control/energy/overview'],
  ['/energyReport', '/control/energy/savings-overview'],
  ['/safety', '/control/monitor/electrical-safety'],
  ['/tubeLumen', '/more/pipe/overview'],
  ['/tunnelPlus', '/control/tunnel/follow-light'],
  ['/opsTicket', '/ops/service/workorders'],
  ['/opsOrg', '/ops/service/org-chart'],
  ['/opsEmergency', '/ops/service/outage'],
  ['/security', '/ops/security/overview'],
  ['/vehicle', '/ops/vehicle/ledger'],
  ['/assetManage', '/ops/asset/ledger'],
  ['/gridKnowledge', '/ops/knowledge/overview'],
  ['/project', '/ops/archive/project-ledger'],
  ['/publicReport', '/public/citizen/scan-report'],
  ['/powerApply', '/public/power/new-apply'],
  ['/openApi', '/public/share/api-gateway'],
  ['/mobile', '/public/mobile'],
  ['/commandCenter', '/twin/screen/overview'],
  ['/digitalTwin', '/more/twin-demo/city'],
  ['/poleBiz', '/more/biz/shared-power'],
  ['/lowAltitude', '/more/low-altitude/drone'],
  ['/aiVision', '/more/ai-vision/overview'],
  ['/aiOps', '/more/ai-ops/copilot'],
  ['/envProbe', '/more/tools/weather'],
  ['/warehouse', '/more/enterprise/warehouse-overview'],
  ['/procurement', '/more/enterprise/procurement-apply'],
  ['/contract', '/more/enterprise/contract-ledger'],
  ['/supplier', '/more/enterprise/supplier-ledger'],
  ['/finance', '/more/enterprise/finance-settlement'],
  ['/outsourcing', '/more/enterprise/outsourcing-ledger'],
  ['/lineTopo', '/more/enterprise/line-topology']
]

// 旧页面组件 → 新定制页面（被专用页面替换后旧地址仍可准确跳转）
const LEGACY_ALIAS = {
  'lampNet/RecipeComposer.vue': '/control/lighting/strategy',
  'lampNet/RecipeVault.vue': '/control/lighting/policy-manage',
  'lampNet/RecipeArchive.vue': '/control/lighting/policy-history',
  'lampNet/LampRegistry.vue': '/control/lighting/fixtures'
}

/**
 * 旧地址 → 新菜单地址解析
 * 优先通过旧路由对应的 legacy 组件反向匹配新菜单；其次按模块前缀兜底；最后回首页
 */
export function resolveLegacyRedirect(oldPath) {
  const clean = String(oldPath || '').split('?')[0].replace(/\/+$/, '') || '/'
  if (clean === '/' || clean === '') return HOME_PATH
  const legacy = oldRoutes[clean] || oldRoutes[clean + '/']
  if (legacy) {
    if (LEGACY_ALIAS[legacy]) return LEGACY_ALIAS[legacy]
    const hit = ALL_LEAVES.find((l) => l.legacy === legacy)
    if (hit) return hit.path
  }
  for (const [prefix, target] of PREFIX_FALLBACK) {
    if (clean === prefix || clean.startsWith(prefix + '/')) {
      const leafHit = ALL_LEAVES.find((l) => l.path === target)
      if (leafHit) return leafHit.path
    }
  }
  return HOME_PATH
}
