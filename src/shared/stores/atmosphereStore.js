/**
 * 氛围灯共享数据源（参考系统「更多 / 氛围灯」8 页复刻基线）
 * 灯具管理 / 本地效果 / 氛围灯策略 / 策略管理 / 历史下发策略 / 历史下发节目 / 分组管理 / 节目管理 共用
 */
import { reactive } from 'vue'

export const atmosphereLamps = reactive([
  { id: 1, product: 'EXC-CAT1', imei: '864900066792850', lampName: '展厅灯带-01', gpsStrength: 4, net: '在线', lastOnline: '2026-05-28 19:12:30', policy: '展厅彩虹渐变', usable: '启用', brightness: 80, channelValue: 128, color: '#6366f1' },
  { id: 2, product: 'EXC-CAT1', imei: '864900066792851', lampName: '展厅灯带-02', gpsStrength: 4, net: '在线', lastOnline: '2026-05-28 19:12:28', policy: '展厅彩虹渐变', usable: '启用', brightness: 80, channelValue: 128, color: '#8b5cf6' },
  { id: 3, product: 'EXC-CAT1', imei: '864900066792852', lampName: '大门洗墙灯-01', gpsStrength: 3, net: '在线', lastOnline: '2026-05-28 19:12:26', policy: '大门金玉满堂', usable: '启用', brightness: 100, channelValue: 200, color: '#f59e0b' },
  { id: 4, product: 'EXC-CAT1', imei: '864900066792853', lampName: '大门洗墙灯-02', gpsStrength: 3, net: '在线', lastOnline: '2026-05-28 19:12:22', policy: '大门金玉满堂', usable: '启用', brightness: 100, channelValue: 200, color: '#f59e0b' },
  { id: 5, product: 'PLC灯控', imei: '863123069031301', lampName: '河道轮廓灯-01', gpsStrength: 2, net: '在线', lastOnline: '2026-05-28 19:10:02', policy: '河道呼吸蓝', usable: '启用', brightness: 70, channelValue: 96, color: '#0ea5e9' },
  { id: 6, product: 'PLC灯控', imei: '863123069031302', lampName: '河道轮廓灯-02', gpsStrength: 2, net: '离线', lastOnline: '2026-05-27 22:04:18', policy: '河道呼吸蓝', usable: '启用', brightness: 70, channelValue: 96, color: '#0ea5e9' },
  { id: 7, product: '电信CAT1', imei: '863123069146101', lampName: '1栋立面灯-01', gpsStrength: 4, net: '在线', lastOnline: '2026-05-28 19:12:30', policy: '立面暖白', usable: '启用', brightness: 60, channelValue: 110, color: '#f97316' },
  { id: 8, product: '电信CAT1', imei: '863123069146102', lampName: '1栋立面灯-02', gpsStrength: 4, net: '在线', lastOnline: '2026-05-28 19:12:27', policy: '立面暖白', usable: '启用', brightness: 60, channelValue: 110, color: '#f97316' },
  { id: 9, product: '电信CAT1', imei: '863123069146103', lampName: '4栋立面灯-01', gpsStrength: 3, net: '在线', lastOnline: '2026-05-28 19:12:25', policy: '-', usable: '不启用', brightness: 0, channelValue: 0, color: '#94a3b8' },
  { id: 10, product: 'EXC-CAT1', imei: '864900066792860', lampName: '广场地埋灯-01', gpsStrength: 3, net: '在线', lastOnline: '2026-05-28 19:12:20', policy: '广场流光紫', usable: '启用', brightness: 90, channelValue: 160, color: '#8b5cf6' },
  { id: 11, product: 'EXC-CAT1', imei: '864900066792861', lampName: '广场地埋灯-02', gpsStrength: 3, net: '在线', lastOnline: '2026-05-28 19:12:18', policy: '广场流光紫', usable: '启用', brightness: 90, channelValue: 160, color: '#8b5cf6' },
  { id: 12, product: 'PLC灯控', imei: '863123069031310', lampName: '园区廊架灯带', gpsStrength: 2, net: '离线', lastOnline: '2026-05-26 18:30:44', policy: '廊架星光', usable: '启用', brightness: 50, channelValue: 80, color: '#22c55e' }
])

export const atmospherePrograms = reactive([
  { id: 1, programName: '彩虹渐变', effectType: '渐变', duration: 30, frames: 120, brightness: 80, speed: 5, colors: '红/橙/黄/绿/青/蓝/紫', status: '启用' },
  { id: 2, programName: '金玉满堂', effectType: '流光', duration: 60, frames: 240, brightness: 100, speed: 6, colors: '金黄/橙红', status: '启用' },
  { id: 3, programName: '呼吸蓝', effectType: '呼吸', duration: 20, frames: 80, brightness: 70, speed: 3, colors: '天蓝', status: '启用' },
  { id: 4, programName: '暖白常亮', effectType: '常亮', duration: 0, frames: 1, brightness: 60, speed: 1, colors: '暖白', status: '启用' },
  { id: 5, programName: '星光闪烁', effectType: '闪烁', duration: 15, frames: 150, brightness: 50, speed: 8, colors: '白/浅蓝', status: '停用' },
  { id: 6, programName: '流光紫', effectType: '流光', duration: 45, frames: 180, brightness: 90, speed: 4, colors: '紫/品红', status: '启用' }
])

export const localEffects = reactive([
  { id: 1, effectName: '红色常亮', effectType: '常亮', color: '红色', brightness: 100, speed: 1, status: '启用' },
  { id: 2, effectName: '绿色呼吸', effectType: '呼吸', color: '绿色', brightness: 80, speed: 3, status: '启用' },
  { id: 3, effectName: '蓝色流水', effectType: '流水', color: '蓝色', brightness: 70, speed: 5, status: '启用' },
  { id: 4, effectName: '暖白渐变', effectType: '渐变', color: '暖白', brightness: 60, speed: 2, status: '启用' },
  { id: 5, effectName: '七彩追逐', effectType: '追逐', color: '七彩', brightness: 90, speed: 6, status: '停用' }
])

export const atmospherePolicyRows = reactive([
  { id: 1, policyName: '展厅彩虹渐变', policyType: '常规', startDate: '2026-01-01', endDate: '2028-12-31', deviceCount: 2, programName: '彩虹渐变' },
  { id: 2, policyName: '大门金玉满堂', policyType: '常规', startDate: '2026-02-01', endDate: '2027-12-31', deviceCount: 2, programName: '金玉满堂' },
  { id: 3, policyName: '河道呼吸蓝', policyType: '常规', startDate: '2026-03-01', endDate: '2027-06-30', deviceCount: 2, programName: '呼吸蓝' },
  { id: 4, policyName: '立面暖白', policyType: '常规', startDate: '2025-12-01', endDate: '2029-12-31', deviceCount: 2, programName: '暖白常亮' },
  { id: 5, policyName: '广场流光紫', policyType: '常规', startDate: '2026-04-01', endDate: '2028-03-31', deviceCount: 2, programName: '流光紫' }
])

export const atmosphereProgramHistory = reactive([
  { id: 1, sentAt: '2026-05-28 19:12', operator: '路灯项目', programName: '彩虹渐变', lampCount: 2, lampNames: '展厅灯带-01、展厅灯带-02' },
  { id: 2, sentAt: '2026-05-27 18:30', operator: '路灯项目', programName: '金玉满堂', lampCount: 2, lampNames: '大门洗墙灯-01、大门洗墙灯-02' },
  { id: 3, sentAt: '2026-05-26 19:00', operator: 'admin', programName: '呼吸蓝', lampCount: 2, lampNames: '河道轮廓灯-01、河道轮廓灯-02' },
  { id: 4, sentAt: '2026-05-25 18:10', operator: 'admin', programName: '流光紫', lampCount: 2, lampNames: '广场地埋灯-01、广场地埋灯-02' }
])

export const atmospherePolicyHistory = reactive([
  { id: 1, sentAt: '2026-05-28 19:12', operator: '路灯项目', policyName: '展厅彩虹渐变', lampCount: 2 },
  { id: 2, sentAt: '2026-05-27 18:30', operator: '路灯项目', policyName: '大门金玉满堂', lampCount: 2 },
  { id: 3, sentAt: '2026-05-26 19:00', operator: 'admin', policyName: '河道呼吸蓝', lampCount: 2 },
  { id: 4, sentAt: '2026-05-25 18:10', operator: 'admin', policyName: '立面暖白', lampCount: 2 }
])

export const atmosphereGroups = reactive([
  { id: 1, groupType: '灯具分组', groupName: '展厅灯带组', layer: '力唯中天股份产业园', deviceCount: 2, remark: '展厅入口灯带' },
  { id: 2, groupType: '灯具分组', groupName: '大门洗墙灯组', layer: '力唯中天股份产业园', deviceCount: 2, remark: '-' },
  { id: 3, groupType: '灯具分组', groupName: '河道轮廓灯组', layer: '园区地面', deviceCount: 2, remark: '-' }
])

let progSeq = 100
export function nextAtmoProgramId () {
  progSeq += 1
  return progSeq
}

let histSeq = 300
export function appendAtmoProgramDispatch (programName, lamps = []) {
  histSeq += 1
  atmosphereProgramHistory.unshift({
    id: histSeq,
    sentAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
    operator: 'admin',
    programName,
    lampCount: lamps.length || 1,
    lampNames: lamps.map((l) => l.lampName || l).join('、')
  })
}
