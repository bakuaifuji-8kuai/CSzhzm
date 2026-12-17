/**
 * 智光云枢 · 灯网共享数据
 * 业务域：lampNet
 * 功能：灯网分组结构节点（供「分组结构」页与「创建调光方案」关联节点选择器共用，保证节点数据同源）
 * @module shared/stores/lampNetStore
 * @author 智光云枢研发团队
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
