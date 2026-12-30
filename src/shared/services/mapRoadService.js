/**
 * 模拟地图服务接口（逆地理编码 + 道路结构识别）
 *
 * 背景：本项目为腾讯云 COS 纯静态演示（无后端、无地图 Key、底图离线），
 * 无法真正调用高德 / 百度等在线地图服务。本模块按真实地图服务的调用形状封装：
 *   输入：经纬度 + 道路字典 + 走廊阈值
 *   输出：所在道路、位置类型（普通道路 / 立交 / 高架 / 隧道）、
 *         同线高架「桥上 / 桥下」歧义标记（pair）、候选道路
 * 接入真实地图服务时，仅需替换 fetchMapRoadInfo 内部实现（改为真实 HTTP 请求），
 * 保持返回结构不变即可，页面无需改动。
 */
import { pointToPolylineM } from '@/shared/stores/plateStore.js'

const MOCK_DELAY_MS = 300

/**
 * 查询定位点所在道路与位置类型（异步，模拟地图服务网络延迟）
 * @param {number} lng 经度
 * @param {number} lat 纬度
 * @param {Array} roads 道路字典（plateState.roads）
 * @param {number} corridorBuffer 走廊阈值（米），默认 50
 * @returns {Promise<{ok:boolean,source:string,roadId:string,roadName:string,structure:string,dist:number,pair:object|null,candidates:string[],message:string}>}
 */
export function fetchMapRoadInfo(lng, lat, roads, corridorBuffer = 50) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(resolveMapRoadInfo(lng, lat, roads, corridorBuffer)), MOCK_DELAY_MS)
  })
}

/** 本地模拟实现：按道路字典匹配所在道路与位置类型 */
export function resolveMapRoadInfo(lng, lat, roads, corridorBuffer = 50) {
  const list = (roads || [])
    .map((r) => ({ road: r, dist: pointToPolylineM(lng, lat, r.points) }))
    .filter((x) => x.dist <= corridorBuffer)
    .sort((a, b) => a.dist - b.dist)
  if (!list.length) {
    return {
      ok: false,
      source: '模拟地图服务',
      roadId: '',
      roadName: '',
      structure: '',
      dist: 0,
      pair: null,
      candidates: [],
      message: `附近 ${corridorBuffer} 米内没有匹配到道路`
    }
  }
  const nearest = list[0]
  // 同线高架：高架道路与其正下方地面道路同时在走廊内 → GPS 分不出桥上 / 桥下，交给施工人员选择
  for (const x of list) {
    if (x.road.structure === '高架' && x.road.overRoadId) {
      const under = list.find((y) => y.road.id === x.road.overRoadId)
      if (under) {
        return {
          ok: true,
          source: '模拟地图服务',
          roadId: under.road.id,
          roadName: under.road.name,
          structure: '',
          dist: Math.round(nearest.dist),
          pair: { overId: x.road.id, overName: x.road.name, underId: under.road.id, underName: under.road.name },
          candidates: list.map((y) => y.road.id),
          message: ''
        }
      }
    }
  }
  return {
    ok: true,
    source: '模拟地图服务',
    roadId: nearest.road.id,
    roadName: nearest.road.name,
    structure: nearest.road.structure || '普通道路',
    dist: Math.round(nearest.dist),
    pair: null,
    candidates: list.map((y) => y.road.id),
    message: ''
  }
}
