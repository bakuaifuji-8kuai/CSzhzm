/**
 * 更多（扩展应用） 系统菜单配置
 * 全部复用已有业务页面组件（legacyLeaf，路径相对 src/modules/）
 */
import { legacyLeaf, group } from './helpers.js'

export default {
  key: 'more',
  name: '更多（扩展应用）',
  short: '更多',
  icon: 'MoreFilled',
  home: '/more/pipe/overview',
  groups: [
    // ───────────────────────── 管廊照明 ─────────────────────────
    group('管廊照明', [
      legacyLeaf('管廊总览', '/more/pipe/overview', 'tubeLumen/TubePortal.vue'),
      legacyLeaf('管廊列表', '/more/pipe/list', 'tubeLumen/TubeIndex.vue'),
      legacyLeaf('区段管理', '/more/pipe/sections', 'tubeLumen/SectionManager.vue'),
      legacyLeaf('管廊灯具', '/more/pipe/fixtures', 'tubeLumen/FixtureLedger.vue'),
      legacyLeaf('管廊链路', '/more/pipe/loops', 'tubeLumen/TubeLoopCluster.vue'),
      legacyLeaf('灯光角度配置', '/more/pipe/optics', 'tubeLumen/OpticsManager.vue'),
      legacyLeaf('亮度控制', '/more/pipe/lumen', 'tubeLumen/LumenControl.vue'),
      legacyLeaf('定时调度', '/more/pipe/schedule', 'tubeLumen/CronScheduler.vue')
    ], 'Guide'),

    // ───────────────────────── 路灯商业化与客户运营 ─────────────────────────
    group('路灯商业化与客户运营', [
      legacyLeaf('扫码共享用电', '/more/biz/shared-power', 'poleBiz/SharedPower.vue'),
      legacyLeaf('共享用电订单中心', '/more/biz/power-order', 'poleBiz/PowerOrder.vue'),
      legacyLeaf('企业客户中心', '/more/biz/power-enterprise', 'poleBiz/PowerEnterprise.vue'),
      legacyLeaf('共享用电实时监控', '/more/biz/power-monitor', 'poleBiz/PowerMonitor.vue'),
      legacyLeaf('充电桩管理', '/more/biz/charging-pile', 'poleBiz/ChargingPile.vue'),
      legacyLeaf('5G 微基站站点', '/more/biz/g-base-tower', 'poleBiz/GBaseTower.vue'),
      legacyLeaf('信息屏广告排期', '/more/biz/ad-schedule', 'poleBiz/AdSchedule.vue'),
      legacyLeaf('客户台账', '/more/biz/customers', 'poleBiz/CustomerLedger.vue'),
      legacyLeaf('会员台账', '/more/biz/members', 'poleBiz/MemberLedger.vue'),
      legacyLeaf('营销活动', '/more/biz/campaigns', 'poleBiz/CampaignCenter.vue'),
      legacyLeaf('客户运营看板', '/more/biz/crm-board', 'poleBiz/CrmBoard.vue')
    ], 'Grid'),

    // ───────────────────────── 低空经济 ─────────────────────────
    group('低空经济', [
      legacyLeaf('无人机机队', '/more/low-altitude/drone', 'lowAltitude/DroneFleet.vue'),
      legacyLeaf('停机坪站点', '/more/low-altitude/vertiport', 'lowAltitude/Vertiport.vue'),
      legacyLeaf('飞行计划与空域', '/more/low-altitude/flight-plan', 'lowAltitude/FlightPlan.vue')
    ], 'WindPower'),

    // ───────────────────────── AI 视觉分析 ─────────────────────────
    group('AI 视觉分析', [
      legacyLeaf('AI 分析总览', '/more/ai-vision/overview', 'aiVision/Overview.vue'),
      legacyLeaf('灯杆倾斜/倒塌', '/more/ai-vision/pole', 'aiVision/PoleTiltDetect.vue'),
      legacyLeaf('灯具故障检测', '/more/ai-vision/lamp-fault', 'aiVision/LampFaultDetect.vue'),
      legacyLeaf('配电箱/杆身安全', '/more/ai-vision/safety', 'aiVision/SafetyDetect.vue'),
      legacyLeaf('照明效果验收', '/more/ai-vision/acceptance', 'aiVision/LightingAcceptance.vue')
    ], 'Cpu'),

    // ───────────────────────── AI 运维助手 ─────────────────────────
    group('AI 运维助手', [
      legacyLeaf('AI 运维助手', '/more/ai-ops/copilot', 'aiOps/Copilot.vue')
    ], 'Service'),

    // ───────────────────────── 企业经营管理 ─────────────────────────
    group('企业经营管理', [
      legacyLeaf('财务结算总览', '/more/enterprise/finance-settlement', 'finance/SettlementCenter.vue'),
      legacyLeaf('发票管理', '/more/enterprise/finance-invoice', 'finance/InvoiceManage.vue'),
      legacyLeaf('收付款计划', '/more/enterprise/finance-payment', 'finance/PaymentPlan.vue'),
      legacyLeaf('采购申请', '/more/enterprise/procurement-apply', 'procurement/PurchaseApply.vue'),
      legacyLeaf('采购订单', '/more/enterprise/procurement-order', 'procurement/PurchaseOrder.vue'),
      legacyLeaf('到货验收', '/more/enterprise/procurement-arrival', 'procurement/PurchaseArrival.vue'),
      legacyLeaf('仓储总览', '/more/enterprise/warehouse-overview', 'warehouse/WarehouseOverview.vue'),
      legacyLeaf('库存台账', '/more/enterprise/warehouse-ledger', 'warehouse/StockLedger.vue'),
      legacyLeaf('库存盘点', '/more/enterprise/warehouse-check', 'warehouse/StockCheck.vue'),
      legacyLeaf('采购申请（仓储）', '/more/enterprise/warehouse-purchase', 'warehouse/StockPurchase.vue'),
      legacyLeaf('合同台账', '/more/enterprise/contract-ledger', 'contract/ContractLedger.vue'),
      legacyLeaf('合同详情', '/more/enterprise/contract-detail', 'contract/ContractDetail.vue'),
      legacyLeaf('到期续期提醒', '/more/enterprise/contract-renew', 'contract/ContractRenew.vue'),
      legacyLeaf('供应商台账', '/more/enterprise/supplier-ledger', 'supplier/SupplierLedger.vue'),
      legacyLeaf('外包商档案', '/more/enterprise/outsourcing-ledger', 'outsourcingManage/OutsourcingLedger.vue'),
      legacyLeaf('外包商考核', '/more/enterprise/outsourcing-eval', 'outsourcingManage/OutsourcingEval.vue'),
      legacyLeaf('外包商合同绑定', '/more/enterprise/outsourcing-contract', 'outsourcingManage/OutsourcingContract.vue'),
      legacyLeaf('线路结构图 GIS', '/more/enterprise/line-topology', 'lineTopo/LineTopology.vue'),
      legacyLeaf('配电箱详情', '/more/enterprise/cabinet-detail', 'lineTopo/CabinetDetail.vue')
    ], 'OfficeBuilding'),

    // ───────────────────────── 扩展工具 ─────────────────────────
    group('扩展工具', [
      legacyLeaf('场景可视化配置', '/more/tools/visual-flow', 'scenarioOrch/VisualFlow.vue'),
      legacyLeaf('环境气象站', '/more/tools/weather', 'envProbe/WeatherStation.vue')
    ], 'Tools'),

    // ───────────────────────── 三维演示（非交付范围） ─────────────────────────
    group('三维演示（非交付范围）', [
      legacyLeaf('城市 3D 地图', '/more/twin-demo/city', 'digitalTwin/City.vue'),
      legacyLeaf('灯杆部件 3D 模型', '/more/twin-demo/structure', 'digitalTwin/Structure.vue'),
      legacyLeaf('光照推演模拟器', '/more/twin-demo/simulate', 'digitalTwin/Simulate.vue'),
      legacyLeaf('3D 可视化大屏', '/more/twin-demo/matrix', 'digitalTwin/Matrix.vue'),
      legacyLeaf('3D 引擎接入配置', '/more/twin-demo/adapter', 'digitalTwin/pages/AdapterConfig.vue')
    ], 'Platform')
  ]
}
