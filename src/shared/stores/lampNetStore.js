/**
 * 力唯中天数智照明 · 灯网共享数据
 * 业务域：lampNet
 * 功能：灯网分组结构节点（供「分组结构」页与「创建调光方案」关联节点选择器共用，保证节点数据同源）
 * @module shared/stores/lampNetStore
 * @author 力唯中天数智照明研发团队
 */

// ---- 灯网分组结构节点 ----
export const lampNetNodes = [
  {
    id: 1,
    name: '控制中心-岳麓',
    cluster: '长沙-岳麓区',
    role: '控制中枢',
    status: '在线',
    ip: '10.0.1.1',
    uptime: 8760,
    x: 60,
    y: 40,
    neighbors: [
      { target: '汇聚节点-岳麓', latency: 2, status: '在线' },
      { target: '控制中心-天心', latency: 8, status: '在线' }
    ]
  },
  {
    id: 2,
    name: '汇聚节点-岳麓',
    cluster: '长沙-岳麓区',
    role: '汇聚节点',
    status: '在线',
    ip: '10.0.1.2',
    uptime: 7200,
    x: 60,
    y: 180,
    neighbors: [
      { target: '边缘节点-先导路', latency: 5, status: '在线' },
      { target: '边缘节点-力唯中天', latency: 6, status: '在线' }
    ]
  },
  {
    id: 3,
    name: '边缘节点-先导路',
    cluster: '长沙-岳麓区',
    role: '边缘网关',
    status: '在线',
    ip: '10.0.1.11',
    uptime: 6500,
    x: 20,
    y: 320,
    neighbors: [
      { target: '汇聚节点-岳麓', latency: 5, status: '在线' }
    ]
  },
  {
    id: 4,
    name: '边缘节点-力唯中天',
    cluster: '长沙-岳麓区',
    role: '边缘网关',
    status: '在线',
    ip: '10.0.1.12',
    uptime: 6100,
    x: 140,
    y: 320,
    neighbors: [
      { target: '汇聚节点-岳麓', latency: 6, status: '在线' }
    ]
  },
  {
    id: 5,
    name: '控制中心-天心',
    cluster: '长沙-天心区',
    role: '控制中枢',
    status: '在线',
    ip: '10.0.2.1',
    uptime: 8200,
    x: 380,
    y: 40,
    neighbors: [
      { target: '汇聚节点-天心', latency: 2, status: '在线' },
      { target: '控制中心-岳麓', latency: 8, status: '在线' },
      { target: '控制中心-开福', latency: 7, status: '在线' }
    ]
  },
  {
    id: 6,
    name: '汇聚节点-天心',
    cluster: '长沙-天心区',
    role: '汇聚节点',
    status: '在线',
    ip: '10.0.2.2',
    uptime: 7100,
    x: 380,
    y: 180,
    neighbors: [
      { target: '边缘节点-芙蓉路1号', latency: 4, status: '离线' },
      { target: '边缘节点-芙蓉路2号', latency: 5, status: '在线' }
    ]
  },
  {
    id: 7,
    name: '边缘节点-芙蓉路1号',
    cluster: '长沙-天心区',
    role: '边缘网关',
    status: '离线',
    ip: '10.0.2.11',
    uptime: 0,
    x: 320,
    y: 320,
    neighbors: [
      { target: '汇聚节点-天心', latency: 0, status: '离线' }
    ]
  },
  {
    id: 8,
    name: '边缘节点-芙蓉路2号',
    cluster: '长沙-天心区',
    role: '边缘网关',
    status: '在线',
    ip: '10.0.2.12',
    uptime: 5800,
    x: 440,
    y: 320,
    neighbors: [
      { target: '汇聚节点-天心', latency: 5, status: '在线' }
    ]
  },
  {
    id: 9,
    name: '控制中心-开福',
    cluster: '长沙-开福区',
    role: '控制中枢',
    status: '在线',
    ip: '10.0.3.1',
    uptime: 8500,
    x: 700,
    y: 40,
    neighbors: [
      { target: '汇聚节点-开福', latency: 2, status: '在线' },
      { target: '控制中心-天心', latency: 7, status: '在线' }
    ]
  },
  {
    id: 10,
    name: '汇聚节点-开福',
    cluster: '长沙-开福区',
    role: '汇聚节点',
    status: '在线',
    ip: '10.0.3.2',
    uptime: 7300,
    x: 700,
    y: 180,
    neighbors: [
      { target: '边缘节点-湘江路', latency: 4, status: '在线' },
      { target: '边缘节点-营盘路', latency: 5, status: '在线' }
    ]
  },
  {
    id: 11,
    name: '边缘节点-湘江路',
    cluster: '长沙-开福区',
    role: '边缘网关',
    status: '在线',
    ip: '10.0.3.11',
    uptime: 6200,
    x: 640,
    y: 320,
    neighbors: [
      { target: '汇聚节点-开福', latency: 4, status: '在线' }
    ]
  },
  {
    id: 12,
    name: '边缘节点-营盘路',
    cluster: '长沙-开福区',
    role: '边缘网关',
    status: '在线',
    ip: '10.0.3.12',
    uptime: 5900,
    x: 760,
    y: 320,
    neighbors: [
      { target: '汇聚节点-开福', latency: 5, status: '在线' }
    ]
  }
]

// ---- 灯网灯杆/杆塔台账（来源：灯杆码管理页灯杆池，泛光灯杆码与策略库关联杆塔选择同源） ----
export const lampNetPoles = [
  { poleNo: 'GD-XD001', road: '先导路K0+020', type: 'P-014', height: 14, installDate: '2018-03-15', hasCode: true },
  { poleNo: 'GD-XD002', road: '先导路K0+080', type: 'P-014', height: 14, installDate: '2018-03-15', hasCode: true },
  { poleNo: 'GD-XD003', road: '先导路K0+150', type: 'P-025', height: 14, installDate: '2018-03-20', hasCode: false },
  { poleNo: 'GD-LG001', road: '麓谷大道K0+100', type: 'P-025', height: 16, installDate: '2019-06-10', hasCode: true },
  { poleNo: 'GD-LG002', road: '麓谷大道K0+200', type: 'P-025', height: 16, installDate: '2019-06-10', hasCode: true },
  { poleNo: 'GD-MX001', road: '梅溪湖环湖路K0+050', type: 'P-036', height: 16, installDate: '2020-08-25', hasCode: true },
  { poleNo: 'GD-MX002', road: '梅溪湖环湖路K0+150', type: 'P-036', height: 16, installDate: '2020-08-25', hasCode: false },
  { poleNo: 'GD-JX001', road: '金星大道K0+030', type: 'P-014', height: 14, installDate: '2017-05-18', hasCode: true },
  { poleNo: 'GD-JX002', road: '金星大道K0+120', type: 'P-014', height: 14, installDate: '2017-05-18', hasCode: false },
  { poleNo: 'GD-YL001', road: '岳麓大道K0+080', type: 'P-048', height: 18, installDate: '2016-11-02', hasCode: true },
  { poleNo: 'GD-YL002', road: '岳麓大道K0+200', type: 'P-048', height: 18, installDate: '2016-11-02', hasCode: true },
  { poleNo: 'GD-XJ001', road: '湘江路K0+050', type: 'P-014', height: 12, installDate: '2021-04-15', hasCode: false },
  { poleNo: 'GD-TX001', road: '天心大道K0+100', type: 'P-025', height: 14, installDate: '2018-07-22', hasCode: true },
  { poleNo: 'GD-TX002', road: '天心大道K0+250', type: 'P-025', height: 14, installDate: '2018-07-22', hasCode: true },
  { poleNo: 'GD-FR001', road: '芙蓉路K0+080', type: 'P-060', height: 20, installDate: '2015-09-10', hasCode: true },
  { poleNo: 'GD-FR002', road: '芙蓉路K0+200', type: 'P-060', height: 20, installDate: '2015-09-10', hasCode: false }
]
