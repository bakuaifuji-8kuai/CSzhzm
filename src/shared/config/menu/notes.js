/**
 * 特殊说明 系统菜单配置
 * 框架级差距（部署形态、数据体系、平台能力、多端形态、外部协同、性能容量、终端接入与软硬件验证、控制底座与演示边界）
 * 统一在本系统单页详细说明
 */
import { customLeaf, group } from './helpers.js'

export default {
  key: 'notes',
  name: '特殊说明',
  short: '特殊说明',
  icon: 'InfoFilled',
  home: '/notes/overview',
  groups: [
    group('特殊说明', [
      customLeaf('演示系统特殊说明', '/notes/overview', 'SpecialNotes')
    ], 'InfoFilled')
  ]
}
