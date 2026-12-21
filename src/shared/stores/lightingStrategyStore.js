/**
 * 照明策略共享数据源
 * 策略管理页与照明策略页（定时控制 → 策略列表）共用，保证新增/修改/删除策略后跨页面实时同步
 */
import { reactive } from 'vue'

const ALL_WEEKS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const act = (action, execType, condition, startDate, endDate, extra = {}) => ({
  action,
  execType,
  condition,
  startDate,
  endDate,
  weeks: [...ALL_WEEKS],
  ...extra
})

export const strategyRows = reactive([
  { id: 1, policyName: '44', policyType: '常规', startDate: '2025-06-04', endDate: '2029-08-16', deviceCount: 0, isLight: false, actions: [act('调光', '时间执行', '执行时间:00:00:00，调光值:100 %', '2025-06-04', '2029-08-16', { time: '00:00:00', brightness: 100 })] },
  { id: 2, policyName: '力唯中天产业园区照明策略', policyType: '常规', startDate: '2025-01-01', endDate: '2031-12-31', deviceCount: 0, isLight: false, actions: [act('开灯', '时间执行', '执行时间:18:30:00，亮度:80%', '2025-01-01', '2031-12-31', { time: '18:30:00', brightness: 80 }), act('关灯', '时间执行', '执行时间:06:30:00', '2025-01-01', '2031-12-31', { time: '06:30:00', brightness: 100 })] },
  { id: 3, policyName: '测试红色', policyType: '常规', startDate: '2024-05-14', endDate: '2030-05-21', deviceCount: 0, isLight: false, actions: [] },
  { id: 4, policyName: '固定红色', policyType: '常规', startDate: '2024-05-20', endDate: '2028-06-30', deviceCount: 3, isLight: false, actions: [act('调光', '时间执行', '执行时间:19:00:00，调光值:60%', '2024-05-20', '2028-06-30', { time: '19:00:00', brightness: 60 })] },
  { id: 5, policyName: '大门金玉满堂照明策略', policyType: '常规', startDate: '2024-05-14', endDate: '2035-06-30', deviceCount: 0, isLight: false, actions: [act('开灯', '经纬度执行', '日落之后，偏移时间值：1分钟，调光值：60%', '2024-05-14', '2035-06-30', { sunMode: '日落之后', offset: 1, brightness: 60 }), act('关灯', '经纬度执行', '日出之前，偏移时间值：5分钟', '2024-05-14', '2035-06-30', { sunMode: '日出之前', offset: 5, brightness: 100 })] },
  { id: 6, policyName: '研发测试策略', policyType: '常规', startDate: '2024-04-08', endDate: '2024-05-31', deviceCount: 0, isLight: false, actions: [] },
  { id: 7, policyName: '隧道灯默认亮度', policyType: '常规', startDate: '2024-04-10', endDate: '2025-05-01', deviceCount: 2, isLight: false, actions: [act('调光', '时间执行', '执行时间:00:00:00，调光值:30%', '2024-04-10', '2025-05-01', { time: '00:00:00', brightness: 30 })] },
  { id: 8, policyName: '金玉满堂固定红色', policyType: '常规', startDate: '2024-01-31', endDate: '2030-01-31', deviceCount: 0, isLight: false, actions: [] },
  { id: 9, policyName: '金玉满堂红色效果', policyType: '常规', startDate: '2024-01-26', endDate: '2099-01-26', deviceCount: 0, isLight: false, actions: [] },
  { id: 10, policyName: '宿舍楼照明管理（勿删）', policyType: '常规', startDate: '2023-12-29', endDate: '2025-01-01', deviceCount: 0, isLight: false, actions: [] },
  { id: 11, policyName: '球场灯策略（勿删）', policyType: '常规', startDate: '2023-12-29', endDate: '2035-01-01', deviceCount: 0, isLight: false, actions: [] },
  {
    id: 12, policyName: '光明园区照明管理（勿删）', policyType: '常规', startDate: '2023-12-01', endDate: '2029-01-01', deviceCount: 37, isLight: false,
    actions: [
      act('关灯', '经纬度执行', '日出之前，偏移时间值：5分钟', '2023-12-01', '2029-01-01', { sunMode: '日出之前', offset: 5, brightness: 100 }),
      act('开灯', '经纬度执行', '日落之后，偏移时间值：1分钟，调光值：60%', '2023-12-01', '2029-01-01', { sunMode: '日落之后', offset: 1, brightness: 60 }),
      act('调光', '时间执行', '执行时间:22:30:04，调光值:45%', '2023-12-01', '2029-01-01', { time: '22:30:04', brightness: 45 })
    ]
  },
  { id: 13, policyName: '氛围灯经纬度策略', policyType: '常规', startDate: '2023-11-18', endDate: '2023-11-30', deviceCount: 0, isLight: false, actions: [act('开灯', '经纬度执行', '日落之后，偏移时间值：10分钟', '2023-11-18', '2023-11-30', { sunMode: '日落之后', offset: 10, brightness: 100 })] }
])

let seq = 100
export function nextStrategyId() {
  seq += 1
  return seq
}

/** 根据动作列表计算策略起止日期（取最早开始、最晚结束） */
export function calcDateRange(actions, fallbackStart = '', fallbackEnd = '') {
  const starts = (actions || []).map((a) => a.startDate).filter(Boolean).sort()
  const ends = (actions || []).map((a) => a.endDate).filter(Boolean).sort()
  return {
    startDate: starts[0] || fallbackStart || '-',
    endDate: ends[ends.length - 1] || fallbackEnd || '-'
  }
}

export const WEEK_OPTIONS = ALL_WEEKS
