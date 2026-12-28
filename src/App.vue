<!--
  力唯中天数智照明 · 主应用容器
  布局：顶部一级系统导航（7 大系统）+ 左侧当前系统菜单 + 多页签栏 + 内容区
  菜单数据来自 src/shared/config/menu —— 按《长沙市功能照明控制系统设计方案261217》整体重构
-->
<template>
  <div class="zg-shell">
    <template v-if="isLoggedIn">
      <!-- 顶部栏：品牌 + 一级系统导航 + 工具区 -->
      <header class="zg-header">
        <div class="zg-brand" @click="go(HOME_PATH)">
          <div class="zg-brand__sigil">
            <el-icon :size="22"><Connection /></el-icon>
          </div>
          <div class="zg-brand__copy">
            <div class="zg-brand__cn">力唯中天数智照明</div>
            <div class="zg-brand__en">长沙市功能照明控制系统 · 演示环境</div>
          </div>
        </div>

        <nav class="zg-topnav">
          <button
            v-for="sys in SYSTEMS"
            :key="sys.key"
            class="zg-topnav__item"
            :class="{ 'is-active': activeSystemKey === sys.key }"
            :title="sys.name"
            @click="onSystemClick(sys)"
          >
            <el-icon :size="15"><component :is="iconOf(sys.icon)" /></el-icon>
            <span>{{ sys.short || sys.name }}</span>
          </button>
        </nav>

        <div class="zg-header__trail">
          <button class="zg-quickbtn" @click="go('/twin/screen/big-data-map')">
            <el-icon :size="15"><DataBoard /></el-icon><span>数据概览</span>
          </button>
          <button class="zg-quickbtn" @click="go(HOME_PATH)">
            <el-icon :size="15"><House /></el-icon><span>首页</span>
          </button>
          <el-badge :value="3" class="zg-bell" @click="onBell">
            <el-icon :size="18"><Bell /></el-icon>
          </el-badge>
          <el-dropdown trigger="click" @command="onUserCommand">
            <span class="zg-profile">
              <span class="zg-profile__avatar">{{ (authStore.currentUser.value?.name || '管').slice(0, 1) }}</span>
              <span class="zg-profile__name">{{ authStore.currentUser.value?.name || '管理员' }}</span>
              <el-icon :size="12"><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="notes">系统说明</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出系统</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <div class="zg-body">
        <!-- 左侧二级菜单 -->
        <aside class="zg-side" :class="{ 'zg-side--folded': isFolded }">
          <div class="zg-side__head">
            <el-icon :size="16"><component :is="iconOf(activeSystem.icon)" /></el-icon>
            <span v-if="!isFolded" class="zg-side__title">{{ activeSystem.name }}</span>
          </div>

          <nav class="zg-sidenav">
            <el-menu
              :key="activeSystemKey + '-menu'"
              :default-active="route.path"
              :default-openeds="openedGroups"
              :collapse="isFolded"
              :collapse-transition="false"
              class="zg-sidenav__menu"
              background-color="transparent"
              text-color="#cbd5e1"
              active-text-color="#ffffff"
            >
              <template v-if="flatMenu">
                <el-menu-item
                  v-for="leaf in flatLeaves"
                  :key="leaf.path"
                  :index="leaf.path"
                  @click="go(leaf.path)"
                >
                  <el-icon><component :is="iconOf(leaf.spec?.icon || activeSystem.icon)" /></el-icon>
                  <template #title>{{ leaf.name }}</template>
                </el-menu-item>
              </template>
              <template v-else>
                <template v-for="g in activeSystem.groups" :key="g.name">
                  <el-sub-menu v-if="g.leaves.length > 1" :index="g.name">
                    <template #title>
                      <el-icon><component :is="iconOf(g.icon)" /></el-icon>
                      <span class="zg-sidenav__group">{{ g.name }}</span>
                    </template>
                    <el-menu-item
                      v-for="leaf in g.leaves"
                      :key="leaf.path"
                      :index="leaf.path"
                      @click="go(leaf.path)"
                    >{{ leaf.name }}</el-menu-item>
                  </el-sub-menu>
                  <el-menu-item
                    v-else
                    :index="g.leaves[0].path"
                    @click="go(g.leaves[0].path)"
                  >
                    <el-icon><component :is="iconOf(g.icon)" /></el-icon>
                    <template #title>{{ g.leaves[0].name }}</template>
                  </el-menu-item>
                </template>
              </template>
            </el-menu>
          </nav>

          <div v-if="!isFolded" class="zg-side__foot">
            <div class="zg-side__footline"><span class="zg-dot"></span>系统在线 · {{ todayLabel }}</div>
            <div class="zg-side__footsub">终端在网 {{ onlineNodeCount.toLocaleString() }} 台</div>
          </div>

          <div class="zg-foldtoggle" :title="isFolded ? '展开菜单' : '收起菜单'" @click="isFolded = !isFolded">
            <el-icon :size="14"><component :is="isFolded ? ArrowRight : ArrowLeft" /></el-icon>
          </div>
        </aside>

        <!-- 右侧：页签栏 + 内容区 -->
        <main class="zg-stage">
          <div class="zg-tabsbar">
            <div class="zg-tabsbar__scroll">
              <div
                v-for="t in tabs"
                :key="t.path"
                class="zg-tab"
                :class="{ 'is-active': route.path === t.path, 'is-pinned': !t.closable }"
                @click="go(t.path)"
              >
                <el-icon v-if="!t.closable" :size="13"><House /></el-icon>
                <span class="zg-tab__label">{{ t.title }}</span>
                <el-icon v-if="t.closable" :size="12" class="zg-tab__close" @click.stop="closeTab(t.path)"><Close /></el-icon>
              </div>
            </div>
            <el-dropdown trigger="click" @command="go">
              <span class="zg-tabsbar__more" title="全部页签">
                <el-icon :size="16"><MoreFilled /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item v-for="t in tabs" :key="t.path" :command="t.path">{{ t.title }}</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>

          <section class="zg-canvas">
            <router-view v-slot="{ Component }">
              <component :is="Component" :key="route.fullPath" />
            </router-view>
          </section>
        </main>
      </div>
    </template>

    <template v-else>
      <div class="zg-shell__full">
        <router-view />
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as ElIcons from '@element-plus/icons-vue'
import { Connection, Bell, ArrowDown, ArrowLeft, ArrowRight, House, Close, DataBoard, MoreFilled } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAuthStore } from '@/shared/stores/authStore'
import { SYSTEMS, HOME_PATH, findSystem, findLeafByPath, systemOfPath } from '@/shared/config/menu/index.js'

const route = useRoute()
const router = useRouter()
const authStore = getAuthStore()
const isLoggedIn = computed(() => authStore.isLoggedIn.value)

const iconOf = (name) => ElIcons[name] || ElIcons.Menu

// 侧边栏折叠
const isFolded = ref(false)

// 时间 & 在线终端数
const nowTick = ref(Date.now())
let tickTimer = null
const todayLabel = computed(() => {
  const d = new Date(nowTick.value)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
})
const onlineNodeCount = ref(248420)

// ---------- 当前系统 / 分组 ----------
const activeSystemKey = computed(() => {
  if (route.meta && route.meta.system) return route.meta.system
  const sys = systemOfPath(route.path)
  return sys ? sys.key : SYSTEMS[0].key
})

const activeSystem = computed(() => findSystem(activeSystemKey.value) || SYSTEMS[0])
const flatMenu = computed(() => activeSystem.value.groups.length === 1)
const flatLeaves = computed(() => activeSystem.value.groups.flatMap((g) => g.leaves))
const openedGroups = computed(() => {
  const hit = activeSystem.value.groups.find((g) => g.leaves.some((l) => l.path === route.path))
  return hit ? [hit.name] : activeSystem.value.groups.slice(0, 1).map((g) => g.name)
})

// 各系统最近访问的页面（切换顶部系统时回到上次停留的位置）
const systemLastPath = {}
SYSTEMS.forEach((s) => { systemLastPath[s.key] = s.home || (s.groups[0]?.leaves[0]?.path) || HOME_PATH })

// ---------- 多页签 ----------
const HOME_TAB = { path: HOME_PATH, title: '数据概览', closable: false }
const tabs = ref([{ ...HOME_TAB }])

function syncTab(path) {
  if (!findLeafByPath(path)) return
  if (path === HOME_PATH) {
    if (!tabs.value.some((t) => t.path === HOME_PATH)) tabs.value.unshift({ ...HOME_TAB })
    return
  }
  if (!tabs.value.some((t) => t.path === path)) {
    const leaf = findLeafByPath(path)
    tabs.value.push({ path, title: leaf.name, closable: true })
  }
  // 页签数量上限，自动清理最早的非常驻页签
  if (tabs.value.length > 14) {
    const idx = tabs.value.findIndex((t) => t.closable && t.path !== path)
    if (idx >= 0) tabs.value.splice(idx, 1)
  }
}

watch(
  () => route.path,
  (p) => {
    if (!isLoggedIn.value || route.meta?.public) return
    syncTab(p)
    const leaf = findLeafByPath(p)
    if (leaf) systemLastPath[leaf.systemKey] = p
  },
  { immediate: true }
)

function go(path) {
  if (!path || path === route.path) return
  router.push(path).catch(() => {})
}

function onSystemClick(sys) {
  const target = systemLastPath[sys.key] || sys.home || sys.groups[0]?.leaves[0]?.path
  go(target)
}

function closeTab(path) {
  const idx = tabs.value.findIndex((t) => t.path === path)
  if (idx < 0) return
  const wasActive = route.path === path
  tabs.value.splice(idx, 1)
  if (wasActive) {
    const nextTab = tabs.value[idx] || tabs.value[idx - 1] || tabs.value[0]
    go(nextTab ? nextTab.path : HOME_PATH)
  }
}

// ---------- 顶栏交互 ----------
function onBell() {
  ElMessageBox.alert(
    '您有 3 条未读消息：\n1. 一级告警：芙蓉区五一大道箱变02 设备掉电告警（待处置）\n2. 工单 WO202612001 已派单至岳麓片区运维班组\n3. 固件升级审批：G420A路灯网关-Pro v3.2.0 待复审',
    '消息中心',
    { confirmButtonText: '知道了' }
  )
}

function onUserCommand(cmd) {
  if (cmd === 'profile') {
    const u = authStore.currentUser.value || {}
    ElMessageBox.alert(
      `账号：${u.username || 'admin'}\n姓名：${u.name || '管理员'}\n角色：系统管理员\n所属：长沙市城市照明运营中心\n数据域：全市功能照明（演示环境）`,
      '个人中心',
      { confirmButtonText: '确定' }
    )
  } else if (cmd === 'notes') {
    go('/notes/overview')
  } else if (cmd === 'logout') {
    authStore.logout()
    ElMessage.success('已退出系统')
    setTimeout(() => router.push('/login'), 300)
  }
}

onMounted(() => {
  tickTimer = setInterval(() => { nowTick.value = Date.now() }, 60_000)
})
onUnmounted(() => {
  if (tickTimer) clearInterval(tickTimer)
})
</script>

<style scoped lang="scss">
.zg-shell {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: var(--zg-canvas-mist);
  font-family: var(--zg-font-sans);

  &__full {
    flex: 1;
    width: 100%;
    min-height: 100vh;
  }
}

/* ================= 顶部栏 ================= */
.zg-header {
  height: 56px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 18px;
  background: #ffffff;
  border-bottom: 1px solid var(--zg-line-soft);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  z-index: 20;
}

.zg-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex-shrink: 0;

  &__sigil {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: var(--zg-gradient-primary);
    color: #fff;
    display: grid;
    place-items: center;
    box-shadow: 0 4px 12px -4px rgba(99, 102, 241, 0.5);
  }

  &__cn {
    font-size: 15px;
    font-weight: 700;
    color: var(--zg-charcoal-ink);
    letter-spacing: 0.3px;
    line-height: 1.2;
  }

  &__en {
    margin-top: 2px;
    font-size: 10px;
    color: var(--zg-ink-tertiary);
    letter-spacing: 0.2px;
    white-space: nowrap;
  }
}

.zg-topnav {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }

  &__item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 8px 11px;
    border: none;
    background: transparent;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 500;
    color: var(--zg-steel-muted);
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.2s ease;

    &:hover {
      background: var(--zg-primary-soft);
      color: var(--zg-primary-deep);
    }

    &.is-active {
      background: var(--zg-gradient-primary);
      color: #ffffff;
      box-shadow: 0 4px 12px -5px rgba(99, 102, 241, 0.6);
    }
  }
}

.zg-header__trail {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.zg-quickbtn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border: 1px solid var(--zg-line-strong);
  border-radius: 8px;
  background: #fff;
  font-size: 12px;
  color: var(--zg-steel-muted);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #a5b4fc;
    color: var(--zg-primary-deep);
    background: var(--zg-primary-soft);
  }
}

.zg-bell {
  cursor: pointer;
  color: var(--zg-ink-tertiary);
  padding: 7px;
  border-radius: 8px;
  display: inline-flex;
  align-items: center;
  transition: all 0.2s ease;
  margin-right: 6px;

  &:hover {
    background: var(--zg-primary-soft);
    color: var(--zg-primary-deep);
  }
}

.zg-profile {
  display: flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  padding: 4px 8px 4px 4px;
  border-radius: 8px;
  transition: background 0.2s ease;

  &:hover { background: var(--zg-primary-soft); }

  &__avatar {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: var(--zg-gradient-primary);
    color: #fff;
    display: grid;
    place-items: center;
    font-size: 12px;
    font-weight: 600;
  }

  &__name {
    font-size: 13px;
    color: var(--zg-steel-muted);
    font-weight: 500;
    white-space: nowrap;
  }
}

/* ================= 主体 ================= */
.zg-body {
  flex: 1;
  display: flex;
  min-height: 0;
  overflow: hidden;
}

.zg-side {
  width: 224px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  position: relative;
  background: var(--zg-gradient-rail);
  box-shadow: 4px 0 18px -8px rgba(15, 23, 42, 0.35);
  transition: width 0.25s ease;

  &--folded {
    width: 64px;

    .zg-side__head { justify-content: center; padding: 0; }
    .zg-side__foot { display: none; }
  }

  &__head {
    height: 44px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 16px;
    color: #e0e7ff;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    flex-shrink: 0;
  }

  &__title {
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__foot {
    padding: 10px 16px 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
    font-size: 11px;
    color: #94a3b8;
    flex-shrink: 0;
  }

  &__footline {
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }

  &__footsub {
    margin-top: 4px;
    padding-left: 13px;
    color: #a5b4fc;
    white-space: nowrap;
  }
}

.zg-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 3px rgba(52, 211, 153, 0.22);
  display: inline-block;
}

.zg-sidenav {
  flex: 1;
  overflow-y: auto;
  padding: 6px 0 8px;
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.35) transparent;

  &::-webkit-scrollbar { width: 5px; }
  &::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.35); border-radius: 4px; }

  &__menu {
    border-right: none !important;
    background: transparent !important;

    :deep(.el-sub-menu__title),
    :deep(.el-menu-item) {
      height: 38px !important;
      line-height: 38px !important;
      margin: 1px 8px !important;
      padding-left: 14px !important;
      border-radius: 8px !important;
      font-size: 13px;
      color: #cbd5e1 !important;
      transition: all 0.18s ease;
    }

    :deep(.el-sub-menu__title:hover),
    :deep(.el-menu-item:hover) {
      background: rgba(255, 255, 255, 0.07) !important;
      color: #ffffff !important;
    }

    :deep(.el-menu-item.is-active) {
      background: var(--zg-gradient-primary) !important;
      color: #ffffff !important;
      font-weight: 600;
      box-shadow: 0 6px 16px -6px rgba(99, 102, 241, 0.75);
    }

    :deep(.el-sub-menu .el-menu-item) {
      padding-left: 38px !important;
      font-size: 12.5px;
      height: 34px !important;
      line-height: 34px !important;
    }

    :deep(.el-sub-menu__icon-arrow) {
      color: #94a3b8;
    }

    :deep(.el-menu--collapse) {
      width: 64px;
    }

    :deep(.el-menu-item .el-icon),
    :deep(.el-sub-menu__title .el-icon) {
      margin-right: 6px;
      color: #a5b4fc;
    }

    :deep(.el-menu-item.is-active .el-icon) {
      color: #ffffff;
    }
  }

  &__group {
    font-weight: 600;
    letter-spacing: 0.2px;
  }
}

.zg-foldtoggle {
  position: absolute;
  right: -11px;
  top: 52px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #ffffff;
  border: 1px solid var(--zg-line-strong);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
  display: grid;
  place-items: center;
  cursor: pointer;
  color: var(--zg-steel-muted);
  z-index: 12;
  transition: all 0.2s ease;

  &:hover {
    color: var(--zg-primary-deep);
    transform: scale(1.08);
  }
}

/* ================= 右侧内容区 ================= */
.zg-stage {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.zg-tabsbar {
  height: 42px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 10px;
  background: #ffffff;
  border-bottom: 1px solid var(--zg-line-soft);
  backdrop-filter: blur(8px);

  &__scroll {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 4px;
    overflow-x: auto;
    scrollbar-width: none;
    &::-webkit-scrollbar { display: none; }
  }

  &__more {
    width: 30px;
    height: 28px;
    display: grid;
    place-items: center;
    border-radius: 6px;
    color: var(--zg-ink-tertiary);
    cursor: pointer;
    transition: all 0.2s ease;
    &:hover { background: var(--zg-primary-soft); color: var(--zg-primary-deep); }
  }
}

.zg-tab {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 28px;
  padding: 0 10px;
  border-radius: 6px;
  border: 1px solid transparent;
  font-size: 12px;
  color: var(--zg-steel-muted);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.2s ease;
  flex-shrink: 0;

  &:hover {
    background: var(--zg-primary-soft);
    color: var(--zg-primary-deep);
  }

  &.is-active {
    background: var(--zg-gradient-primary);
    color: #ffffff;
    box-shadow: 0 4px 10px -5px rgba(99, 102, 241, 0.7);
  }

  &__close {
    border-radius: 50%;
    padding: 1px;
    transition: background 0.15s ease;
    &:hover { background: rgba(255, 255, 255, 0.28); }
  }
}

.zg-canvas {
  flex: 1;
  overflow-y: auto;
  background: var(--zg-canvas-mist);
}
</style>
