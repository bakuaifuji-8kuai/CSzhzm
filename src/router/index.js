/**
 * 力唯中天数智照明 · 路由配置
 * 菜单由 src/shared/config/menu 统一驱动：
 * - legacy 叶子 → 复用已有业务页面组件
 * - spec 叶子 → 通用配置驱动页面（GenericPage）
 * - custom 叶子 → 专用页面（特殊说明 / 手机移动端 H5 模拟）
 * - 旧版地址统一走 resolveLegacyRedirect 自动跳转到新菜单
 */
import { createRouter, createWebHashHistory } from 'vue-router'
import { getAuthStore, isAuthenticated } from '@/shared/stores/authStore'
import { ALL_LEAVES, LEGACY, CUSTOM_PAGES, HOME_PATH, resolveLegacyRedirect } from '@/shared/config/menu/index.js'
import GenericPage from '@/modules/generic/GenericPage.vue'

const leafRoutes = ALL_LEAVES.map((leaf) => {
  const name = leaf.path.replace(/^\//, '').replace(/\//g, '.')
  const meta = { title: leaf.name, system: leaf.systemKey, group: leaf.groupName }
  if (leaf.legacy) {
    const loader = LEGACY[leaf.legacy]
    return loader
      ? { path: leaf.path, name, component: loader, meta }
      : { path: leaf.path, name, component: GenericPage, props: { spec: { title: leaf.name, desc: '' } }, meta }
  }
  if (leaf.custom) {
    return { path: leaf.path, name, component: CUSTOM_PAGES[leaf.custom], meta }
  }
  return {
    path: leaf.path,
    name,
    component: GenericPage,
    props: { spec: { path: leaf.path, ...leaf.spec } },
    meta
  }
})

const routes = [
  { path: '/', redirect: HOME_PATH },
  {
    path: '/login',
    name: 'auth.login',
    component: () => import('@/modules/auth/Login.vue'),
    meta: { title: '登录', public: true }
  },
  ...leafRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'legacy.fallback',
    redirect: (to) => resolveLegacyRedirect(to.path)
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

router.beforeEach((to, from, next) => {
  if (to.meta.public) {
    if (to.path === '/login' && isAuthenticated()) {
      next('/')
      return
    }
    next()
    return
  }
  if (!isAuthenticated()) {
    next({ path: '/login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

router.afterEach((to) => {
  const leafTitle = to.meta && to.meta.title ? to.meta.title : '力唯中天数智照明'
  document.title = `${leafTitle} · 长沙市功能照明控制系统`
})

export default router
