/**
 * 菜单与通用页面 Spec 构造辅助函数
 * 所有新系统菜单由数据驱动：菜单项 + 通用页面 spec 配置即可生成完整可交互页面
 */

/** 表格列：col('code', '设备编号', { width: 140 }) */
export const col = (prop, label, extra = {}) => ({ prop, label, ...extra })

/** 筛选条件：filter('status', '状态', 'select', ['在线','离线']) */
export const filter = (prop, label, type = 'input', options = null, extra = {}) => ({
  prop,
  label,
  type,
  options: options || undefined,
  ...extra
})

/** 表单字段：field('name', '名称', 'input', true) */
export const field = (prop, label, type = 'input', required = false, options = null, extra = {}) => ({
  prop,
  label,
  type,
  required,
  options: options || undefined,
  ...extra
})

/** 统计卡片：stat('在线设备', '121', '台', 'success', '在线率 98.4%') */
export const stat = (label, value, unit = '', tone = 'primary', sub = '') => ({ label, value, unit, tone, sub })

/** 操作按钮（支持下拉子菜单）：act('更多', { children: ['修改','删除'] }) */
export const act = (label, extra = {}) => ({ label, ...extra })

/** 图表配置：chart('bar', '近7日能耗', ['04-21','04-22'], [{ name:'能耗', data:[1,2,3] }]) */
export const chart = (type, title, categories, series, extra = {}) => ({ type, title, categories, series, ...extra })

/** 叶子菜单项：页面由通用引擎渲染 */
export const leaf = (name, path, spec) => ({ name, path, spec })

/** 叶子菜单项：复用已有业务页面组件（legacy 路径相对 src/modules/） */
export const legacyLeaf = (name, path, legacy) => ({ name, path, legacy })

/** 叶子菜单项：专用定制页面（SpecialNotes / MobileH5） */
export const customLeaf = (name, path, custom) => ({ name, path, custom })

/** 菜单分组 */
export const group = (name, leaves, icon = 'Menu') => ({ name, leaves, icon })

/** 常用范围项 */
export const LEVEL_OPTIONS = ['力唯中天股份产业园', '园区地面', '1栋', '4栋', '充电桩区域', '园区道路']

/** 参考系统页面通用操作 */
export const REF_TOOLBAR = ['新增', '删除']
