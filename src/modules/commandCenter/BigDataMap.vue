<!--
  力唯中天数智照明 · 数据概览（三维城市地图大屏）· 系统首页
  B+C 融合版：three.js WebGL 真 3D 城市 + 大屏视觉体系 + 深度交互
  - 中央：WebGL 3D 城市（建筑群/湘江/绿地/路网流光/地标光束/粒子/点位/片区标签），支持拖拽旋转、滚轮缩放、
          右键平移、点位悬停气泡与快捷控制、片区下钻、搜索飞行定位、昼夜时间轴、自动巡航
          WebGL 不可用时自动降级为 SVG 2.5D 城市
  - 顶部：实时时钟 + 4 个大号动态 KPI（接入设备 / 在线率 / 亮灯率 / 今日告警，可点击联动）
  - 左右：玻璃拟态面板（图层搜索 / 今日计划 / 开关灯记录；今日告警 / 灯控总览 / 灯杆统计 / 能耗对比），
          支持一键收起为悬浮球
  - 底部：7 个模块快捷入口 dock + 实时播报 + 图例 + 缩放/3D-2D/全屏工具条
-->
<template>
  <section
    class="zg-bdm"
    :class="{ 'is-flat': !is3D, 'is-mapfull': mapFull, 'is-collapsed': panelsCollapsed, 'is-nogpu': webglFailed }"
  >
    <!-- 氛围背景 -->
    <div class="zg-bdm__aurora" aria-hidden="true">
      <i class="orb orb-1"></i>
      <i class="orb orb-2"></i>
      <i class="orb orb-3"></i>
      <span class="stars"></span>
    </div>

    <!-- 顶部标题栏 -->
    <header class="zg-bdm__top">
      <div class="zg-bdm__top-left">
        <span class="zg-bdm__pulse"></span>
        <span>实时时间</span>
        <b>{{ clockDate }}</b>
        <b class="zg-bdm__clocktxt">{{ clockTime }}</b>
        <span class="zg-bdm__sun">日出 {{ sunrise }} · 日落 {{ sunset }}</span>
      </div>
      <div class="zg-bdm__title">
        <span class="zg-bdm__title-deco"></span>
        <div class="zg-bdm__title-wrap">
          <h1>智慧路灯项目</h1>
          <p>长沙城市功能照明 · 城市级物联感知指挥中枢</p>
        </div>
        <span class="zg-bdm__title-deco"></span>
      </div>
      <div class="zg-bdm__top-right">
        <button class="zg-bdm__cfgbtn" @click="togglePanels">
          <el-icon :size="14"><Grid /></el-icon>{{ panelsCollapsed ? '展开面板' : '收起面板' }}
        </button>
        <button class="zg-bdm__cfgbtn" @click="cfgOpen = true"><el-icon :size="14"><Setting /></el-icon>可视化配置</button>
        <button class="zg-bdm__cfgbtn" @click="go('/twin/screen/overview')"><el-icon :size="14"><DataBoard /></el-icon>综合大屏</button>
      </div>
    </header>

    <!-- KPI 指标带 -->
    <section class="zg-bdm__kpi">
      <button class="zg-bdm__kpicard tone-cyan" @click="onKpiClick('devices')">
        <div class="zg-bdm__kpiico"><el-icon :size="20"><Monitor /></el-icon></div>
        <div class="zg-bdm__kpibody">
          <div class="zg-bdm__kpinum">{{ kpi.devices.toLocaleString() }}<em>台</em></div>
          <div class="zg-bdm__kpilbl">接入设备总数</div>
        </div>
        <div class="zg-bdm__kpisub">灯杆 2,186<br />灯控 2,540</div>
      </button>
      <button class="zg-bdm__kpicard tone-green" @click="onKpiClick('online')">
        <div class="zg-bdm__kpiico"><el-icon :size="20"><Connection /></el-icon></div>
        <div class="zg-bdm__kpibody">
          <div class="zg-bdm__kpinum">{{ kpi.online.toFixed(1) }}<em>%</em></div>
          <div class="zg-bdm__kpilbl">设备在线率</div>
        </div>
        <div class="zg-bdm__kpisub">在线 4,982<br />离线 364</div>
      </button>
      <button class="zg-bdm__kpicard tone-indigo" @click="onKpiClick('light')">
        <div class="zg-bdm__kpiico"><el-icon :size="20"><Sunny /></el-icon></div>
        <div class="zg-bdm__kpibody">
          <div class="zg-bdm__kpinum">{{ kpi.light.toFixed(1) }}<em>%</em></div>
          <div class="zg-bdm__kpilbl">今日亮灯率</div>
        </div>
        <div class="zg-bdm__kpisub">亮灯 52,180<br />灯具 53,900</div>
      </button>
      <button class="zg-bdm__kpicard tone-amber" :class="{ 'is-active': alarmFocus }" @click="onKpiClick('alarm')">
        <div class="zg-bdm__kpiico"><el-icon :size="20"><Warning /></el-icon></div>
        <div class="zg-bdm__kpibody">
          <div class="zg-bdm__kpinum">{{ kpi.alarms }}<em>条</em></div>
          <div class="zg-bdm__kpilbl">今日告警{{ alarmFocus ? '（聚焦中）' : '' }}</div>
        </div>
        <div class="zg-bdm__kpisub">已恢复 1<br />持续 1</div>
      </button>
    </section>

    <!-- 左侧栏 -->
    <aside v-show="!mapFull && !panelsCollapsed" class="zg-bdm__left">
      <div class="zg-bdm__panel zg-bdm__layers">
        <div class="zg-bdm__panel-title">
          <span>项目概况</span>
          <button class="zg-bdm__linkbtn" @click="showAllLayers">全部显示</button>
        </div>
        <div class="zg-bdm__layerlist">
          <label v-for="l in layerList" :key="l.key" class="zg-bdm__layerrow" :class="{ 'is-off': !layers[l.key] }">
            <el-checkbox v-model="layers[l.key]" size="small" @change="onLayerToggle" />
            <span class="zg-bdm__layerdot" :style="{ background: l.color }"></span>
            <span class="zg-bdm__layername">{{ l.key }}</span>
            <span class="zg-bdm__layercount">{{ l.count }} 个</span>
          </label>
        </div>
        <div class="zg-bdm__search">
          <el-input
            v-model="keyword"
            placeholder="搜索点位 / 片区 / 设备"
            size="small"
            clearable
            @input="suggestOpen = true"
            @keyup.enter="onSearch"
          />
          <button class="zg-bdm__minibtn" @click="onSearch">查询</button>
          <button class="zg-bdm__minibtn zg-bdm__minibtn--ghost" @click="onResetSearch">重置</button>
          <div v-if="suggestions.length" class="zg-bdm__suggest">
            <button
              v-for="s in suggestions"
              :key="s.id"
              class="zg-bdm__suggestrow"
              @mousedown.prevent="pickSuggestion(s)"
            >
              <i :style="{ background: toneColor[s.tone] }"></i>
              <span>{{ s.name }}</span>
              <em>{{ s.layer }}</em>
            </button>
          </div>
        </div>
        <div class="zg-bdm__viewbtns">
          <button class="zg-bdm__minibtn" :class="{ 'is-on': is3D }" @click="toggle3D">{{ is3D ? '3D 视角' : '2D 平面' }}</button>
          <button class="zg-bdm__minibtn" :class="{ 'is-on': mapFull }" @click="toggleFull">{{ mapFull ? '退出全屏' : '全屏' }}</button>
          <button class="zg-bdm__minibtn zg-bdm__minibtn--ghost" @click="locateMe">定位</button>
        </div>
      </div>

      <div class="zg-bdm__panel zg-bdm__clock">
        <div class="zg-bdm__panel-title"><span>今日计划</span><em>点击条目执行</em></div>
        <div class="zg-bdm__digital">{{ clockTime }}</div>
        <div class="zg-bdm__sunrow">
          <div class="zg-bdm__sunitem">
            <span class="zg-bdm__sunlbl">开灯时间</span>
            <b>{{ sunriseOpen }}</b>
          </div>
          <div class="zg-bdm__sunitem">
            <span class="zg-bdm__sunlbl">关灯时间</span>
            <b>{{ sunsetClose }}</b>
          </div>
        </div>
        <div class="zg-bdm__planlist">
          <div
            class="zg-bdm__planrow"
            v-for="p in todayPlans"
            :key="p.time"
            :class="{ 'is-done': p.done }"
            @click="togglePlan(p)"
          >
            <i class="zg-bdm__planflag"></i>
            <span class="zg-bdm__plantime">{{ p.time }}</span>
            <span class="zg-bdm__planname">{{ p.name }}</span>
            <span class="zg-bdm__planstate">{{ p.state }}</span>
          </div>
        </div>
      </div>

      <div class="zg-bdm__panel zg-bdm__chartpanel">
        <div class="zg-bdm__panel-title"><span>开关灯记录</span><em>近 7 日</em></div>
        <svg viewBox="0 0 236 132" class="zg-bdm__linechart">
          <defs>
            <linearGradient id="bdmOpenGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.4" />
              <stop offset="100%" stop-color="#f59e0b" />
            </linearGradient>
            <linearGradient id="bdmCloseGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.4" />
              <stop offset="100%" stop-color="#38bdf8" />
            </linearGradient>
          </defs>
          <g v-for="(t, i) in ['24:00', '18:00', '12:00', '06:00', '00:00']" :key="t">
            <line x1="34" :y1="10 + i * 26" x2="228" :y2="10 + i * 26" stroke="rgba(148,190,255,0.14)" stroke-dasharray="3 4" />
            <text x="2" :y="14 + i * 26" fill="#7ea6dd" font-size="8.5">{{ t }}</text>
          </g>
          <polyline :points="openLine" fill="none" stroke="url(#bdmOpenGrad)" stroke-width="2" stroke-linecap="round" />
          <polyline :points="closeLine" fill="none" stroke="url(#bdmCloseGrad)" stroke-width="2" stroke-linecap="round" />
          <circle v-for="(p, i) in openDots" :key="'o' + i" :cx="p[0]" :cy="p[1]" r="2.6" fill="#fbbf24">
            <title>开灯 {{ openHours[i] }}:00</title>
          </circle>
          <circle v-for="(p, i) in closeDots" :key="'c' + i" :cx="p[0]" :cy="p[1]" r="2.6" fill="#38bdf8">
            <title>关灯 {{ closeHours[i] }}:00</title>
          </circle>
          <g v-for="(d, i) in weekDays" :key="d">
            <text :x="40 + i * 30" y="126" fill="#7ea6dd" font-size="8.5">{{ d }}</text>
          </g>
          <g transform="translate(70, 0)">
            <line x1="0" y1="3" x2="12" y2="3" stroke="#fbbf24" stroke-width="2" /><text x="16" y="6" fill="#b9d4f7" font-size="8.5">开灯</text>
            <line x1="48" y1="3" x2="60" y2="3" stroke="#38bdf8" stroke-width="2" /><text x="64" y="6" fill="#b9d4f7" font-size="8.5">关灯</text>
          </g>
        </svg>
      </div>
    </aside>

    <!-- 中央地图 -->
    <main ref="mapRef" class="zg-bdm__map" @click="onMapClick">
      <div class="zg-bdm__map-bg"></div>

      <!-- three.js WebGL 真 3D 城市 -->
      <CityScene3D
        v-if="!webglFailed"
        ref="sceneRef"
        :markers="markers"
        :zones="zones"
        :layers="layers"
        :time-of-day="hour"
        :is3d="is3D"
        @ready="onSceneReady"
        @fallback="onSceneFallback"
        @pick="onScenePick"
        @hover="onSceneHover"
        @zone="onSceneZone"
        @zoom="(pct) => (zoomPct = pct)"
      />

      <!-- WebGL 不可用：SVG 2.5D 降级 -->
      <template v-if="webglFailed">
        <div class="zg-bdm__world" :style="fallbackWorldStyle">
          <svg viewBox="0 0 1000 720" class="zg-bdm__city" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="bdmTop" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#4f8ff0" />
                <stop offset="100%" stop-color="#2a61c4" />
              </linearGradient>
              <linearGradient id="bdmTop2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#6bb0ff" />
                <stop offset="100%" stop-color="#2f6ad0" />
              </linearGradient>
              <radialGradient id="bdmGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.7" />
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
              </radialGradient>
            </defs>
            <g opacity="0.95">
              <line v-for="(r, i) in roadLines" :key="'road' + i" :x1="r.x1" :y1="r.y1" :x2="r.x2" :y2="r.y2" stroke="#12356e" :stroke-width="r.w" stroke-linecap="round" />
              <line v-for="(r, i) in roadLines" :key="'roadc' + i" :x1="r.x1" :y1="r.y1" :x2="r.x2" :y2="r.y2" stroke="#4b8fe6" stroke-width="1.2" stroke-dasharray="7 9" opacity="0.55" />
            </g>
            <ellipse cx="520" cy="392" rx="316" ry="150" fill="none" stroke="rgba(56,189,248,0.22)" stroke-width="2" stroke-dasharray="12 10" />
            <ellipse cx="520" cy="392" rx="210" ry="100" fill="none" stroke="rgba(99,102,241,0.25)" stroke-width="1.5" stroke-dasharray="5 9" />
            <g v-for="(b, i) in buildingPolys" :key="'b' + i" :opacity="0.96">
              <polygon :points="b.left" fill="#173f86" stroke="rgba(130,185,255,0.25)" stroke-width="0.6" />
              <polygon :points="b.right" fill="#1d4fa3" stroke="rgba(130,185,255,0.25)" stroke-width="0.6" />
              <polygon :points="b.top" :fill="b.grad ? 'url(#bdmTop2)' : 'url(#bdmTop)'" stroke="rgba(160,205,255,0.4)" stroke-width="0.7" />
              <polyline :points="b.ridge" fill="none" stroke="rgba(190,225,255,0.35)" stroke-width="0.8" />
            </g>
            <circle v-for="(p, i) in flowDots" :key="'f' + i" :cx="p.x" :cy="p.y" r="2.2" fill="#7dd3fc" opacity="0.9" />
          </svg>
          <div v-for="l in mapLabels" :key="l.name" class="zg-bdm__maplabel" :style="{ left: l.x + '%', top: l.y + '%' }">{{ l.name }}</div>
          <template v-if="layersOn">
            <div
              v-for="m in visibleMarkers"
              :key="m.id"
              class="zg-bdm__marker"
              :class="['is-' + m.tone, { 'is-active': selectedMarker && selectedMarker.id === m.id, 'is-dim': appliedKeyword && !m.match }]"
              :style="{ left: m.x + '%', top: m.y + '%' }"
              :title="`${m.layer} · ${m.name} · ${m.status}`"
              @click.stop="selectMarker(m)"
            >
              <span class="zg-bdm__marker-ring"></span>
              <span class="zg-bdm__marker-dot"></span>
            </div>
          </template>
        </div>
      </template>

      <!-- 加载占位 -->
      <div v-if="!webglOk && !webglFailed" class="zg-bdm__loading">
        <span class="ring"></span>正在构建三维城市…
      </div>

      <!-- 点位悬停气泡 -->
      <div
        v-if="hoverMarker && hoverInfo"
        class="zg-bdm__hover"
        :style="{ left: hoverInfo.x + 'px', top: hoverInfo.y + 'px' }"
      >
        <b>{{ hoverMarker.name }}</b>
        <span>{{ hoverMarker.layer }} · {{ hoverMarker.status }}</span>
      </div>

      <!-- 自动巡航状态 -->
      <div class="zg-bdm__tourpill" @click.stop>
        <span class="dot" :class="{ 'is-on': tourOn }"></span>
        <span class="txt">{{ tourOn ? (activeZone ? `自动巡航 · ${activeZone}` : '自动巡航 · 已开启') : '自动巡航 · 已暂停' }}</span>
        <button class="btn" @click="toggleTour">{{ tourOn ? '暂停' : '开启' }}</button>
      </div>

      <!-- 光照时间轴 -->
      <div class="zg-bdm__timebar" @click.stop>
        <span class="lbl">{{ hourLabel }} · {{ timePeriod }}</span>
        <button class="tb" @click="setHour(6)">清晨</button>
        <input class="slider" type="range" min="0" max="24" step="0.1" :value="hour" @input="onHourInput" />
        <button class="tb" @click="setHour(12)">白天</button>
        <button class="tb" @click="setHour(18.5)">傍晚</button>
        <button class="tb" @click="setHour(22)">夜间</button>
      </div>

      <!-- 点位详情卡 -->
      <div v-if="selectedMarker" class="zg-bdm__detail" @click.stop>
        <div class="zg-bdm__detail-head">
          <span class="zg-bdm__detail-dot" :class="'is-' + selectedMarker.tone"></span>
          <b>{{ selectedMarker.name }}</b>
          <button class="zg-bdm__detail-close" @click="closeDetail">×</button>
        </div>
        <div class="zg-bdm__detail-row"><span>对象类型</span><b>{{ selectedMarker.layer }}</b></div>
        <div class="zg-bdm__detail-row"><span>运行状态</span><b :class="'tone-' + selectedMarker.tone">{{ selectedMarker.status }}</b></div>
        <div class="zg-bdm__detail-row"><span>所属片区</span><b>{{ selectedMarker.area }}</b></div>
        <div class="zg-bdm__detail-row"><span>经纬度</span><b>{{ selectedMarker.lng }}, {{ selectedMarker.lat }}</b></div>
        <div class="zg-bdm__detail-row" v-if="selectedMarker.layer === '灯控' || selectedMarker.layer === '灯杆'">
          <span>当前亮度</span>
          <b class="zg-bdm__typeof">{{ selectedMarker.brightness ?? 100 }}%</b>
        </div>
        <div v-if="markerActions.length" class="zg-bdm__detail-actions">
          <button v-for="a in markerActions" :key="a.key" class="zg-bdm__actbtn" @click="onMarkerAction(a.key)">{{ a.label }}</button>
        </div>
        <button class="zg-bdm__detail-btn" @click="goMarkerPage">进入{{ selectedMarker.layer }}管理 →</button>
      </div>

      <!-- 片区下钻卡 -->
      <div v-if="zoneOpen && zoneCard" class="zg-bdm__zonecard" @click.stop>
        <div class="zg-bdm__detail-head">
          <span class="zg-bdm__detail-dot"></span>
          <b>{{ zoneCard.name }}</b>
          <button class="zg-bdm__detail-close" @click="closeZone">×</button>
        </div>
        <div class="zg-bdm__zonegrid">
          <div><b>{{ zoneCard.total }}</b><span>设备点位</span></div>
          <div><b>{{ zoneCard.online }}</b><span>在线</span></div>
          <div><b :class="{ 'tone-red': zoneCard.alarm > 0 }">{{ zoneCard.alarm }}</b><span>告警</span></div>
          <div><b>{{ zoneCard.avgBright }}%</b><span>平均亮度</span></div>
        </div>
        <div class="zg-bdm__detail-row"><span>覆盖图层</span><b>{{ zoneCard.layersText }}</b></div>
        <div class="zg-bdm__detail-row"><span>片区在线率</span><b class="tone-green">{{ zoneCard.onlineRate }}%</b></div>
        <button class="zg-bdm__detail-btn" @click="focusActiveZone">聚焦该片区 →</button>
      </div>

      <!-- 地图工具（右下） -->
      <div class="zg-bdm__map-tools">
        <div class="zg-bdm__zoombox">
          <button class="zg-bdm__zoomb" title="缩小" @click.stop="zoomOut"><el-icon :size="13"><Minus /></el-icon></button>
          <span class="zg-bdm__zoomval">{{ zoomPct }}%</span>
          <button class="zg-bdm__zoomb" title="放大" @click.stop="zoomIn"><el-icon :size="13"><Plus /></el-icon></button>
          <button class="zg-bdm__zoomb" title="复位视图" @click.stop="resetView"><el-icon :size="13"><RefreshLeft /></el-icon></button>
        </div>
        <button class="zg-bdm__toolbtn" @click.stop="toggle3D">{{ is3D ? '3D 视角' : '2D 平面' }}</button>
        <button class="zg-bdm__toolbtn" @click.stop="toggleFull">{{ mapFull ? '退出全屏' : '全屏' }}</button>
      </div>

      <!-- 图例（右下上方） -->
      <div class="zg-bdm__legend">
        <span v-for="l in layerList.filter(x => layers[x.key])" :key="l.key" class="zg-bdm__legenditem">
          <i :style="{ background: l.color }"></i>{{ l.key }}
        </span>
      </div>

      <!-- 实时播报条（左下） -->
      <div v-if="fx.feed" class="zg-bdm__feed" @click.stop>
        <span class="zg-bdm__feed-tag"><i></i>实时播报</span>
        <transition name="bdmfeed" mode="out-in">
          <span :key="feedIndex" class="zg-bdm__feed-text">{{ liveFeeds[feedIndex].time }} · {{ liveFeeds[feedIndex].text }}</span>
        </transition>
      </div>
    </main>

    <!-- 右侧栏 -->
    <aside v-show="!mapFull && !panelsCollapsed" class="zg-bdm__right">
      <div class="zg-bdm__panel zg-bdm__ringpanel zg-bdm__panel--click" @click="showAlarmDetail">
        <div class="zg-bdm__panel-title"><span>今日告警</span><em>点击查看明细</em></div>
        <div class="zg-bdm__ringrow">
          <div class="zg-bdm__ring">
            <svg viewBox="0 0 72 72">
              <circle cx="36" cy="36" r="28" fill="none" stroke="rgba(148,190,255,0.16)" stroke-width="8" />
              <circle class="zg-bdm__ringarc" cx="36" cy="36" r="28" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linecap="round" :stroke-dasharray="`${ringDash(alarmRate || 12)} 176`" transform="rotate(-90 36 36)" />
            </svg>
            <div class="zg-bdm__ringtxt"><b>{{ alarmRate }}%</b><span>今日告警</span></div>
          </div>
          <div class="zg-bdm__ringmeta">
            <div><span>今日告警</span><b>{{ todayAlarmCount }} 条</b></div>
            <div><span>已恢复</span><b>{{ todayAlarmRecovered }} 条</b></div>
            <div><span>持续中</span><b class="tone-warn">{{ todayAlarmPending }} 条</b></div>
          </div>
        </div>
      </div>

      <div class="zg-bdm__panel">
        <div class="zg-bdm__panel-title"><span>灯控总览</span></div>
        <div class="zg-bdm__rings2">
          <div class="zg-bdm__ring zg-bdm__ring--sm" v-for="r in lightCtrlRings" :key="r.label">
            <svg viewBox="0 0 72 72">
              <circle cx="36" cy="36" r="28" fill="none" stroke="rgba(148,190,255,0.16)" stroke-width="8" />
              <circle class="zg-bdm__ringarc" cx="36" cy="36" r="28" fill="none" :stroke="r.color" stroke-width="8" stroke-linecap="round" :stroke-dasharray="`${ringDash(r.percent)} 176`" transform="rotate(-90 36 36)" />
            </svg>
            <div class="zg-bdm__ringtxt"><b>{{ r.percent }}%</b><span>{{ r.label }}</span></div>
          </div>
        </div>
      </div>

      <div class="zg-bdm__panel">
        <div class="zg-bdm__panel-title"><span>灯杆统计</span></div>
        <div class="zg-bdm__polestats">
          <div class="zg-bdm__polestat" v-for="s in poleStats" :key="s.label">
            <b>{{ s.value }}</b>
            <span>{{ s.label }}</span>
          </div>
        </div>
        <div class="zg-bdm__polerow">
          <span>综合杆</span>
          <div class="zg-bdm__bar"><i :style="{ width: '68%' }"></i></div>
          <em>68%</em>
        </div>
        <div class="zg-bdm__polerow">
          <span>普通杆</span>
          <div class="zg-bdm__bar zg-bdm__bar--cyan"><i :style="{ width: '32%' }"></i></div>
          <em>32%</em>
        </div>
      </div>

      <div class="zg-bdm__panel">
        <div class="zg-bdm__panel-title"><span>灯控能耗对比</span><em>kWh</em></div>
        <svg viewBox="0 0 236 130" class="zg-bdm__barchart">
          <defs>
            <linearGradient id="bdmBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8" />
              <stop offset="100%" stop-color="#6366f1" stop-opacity="0.55" />
            </linearGradient>
          </defs>
          <g v-for="(v, i) in ['12', '9', '6', '3', '0']" :key="v">
            <line x1="28" :y1="10 + i * 24" x2="228" :y2="10 + i * 24" stroke="rgba(148,190,255,0.14)" stroke-dasharray="3 4" />
            <text x="4" :y="14 + i * 24" fill="#7ea6dd" font-size="8.5">{{ v }}</text>
          </g>
          <g v-for="(b, i) in energyBars" :key="b.day" class="zg-bdm__energybar">
            <rect :x="40 + i * 28" :y="106 - b.value * 7" width="12" :height="b.value * 7" rx="2" fill="url(#bdmBarGrad)">
              <title>{{ b.day }} 能耗 {{ b.value }} kWh</title>
            </rect>
            <text :x="46 + i * 28" y="120" fill="#7ea6dd" font-size="8.5" text-anchor="middle">{{ b.day }}</text>
          </g>
        </svg>
      </div>
    </aside>

    <!-- 面板收起后的悬浮球 -->
    <transition name="bdmball">
      <button
        v-if="panelsCollapsed && !mapFull"
        class="zg-bdm__ball"
        title="展开数据面板"
        @click="panelsCollapsed = false"
      >
        <el-icon :size="20"><Grid /></el-icon>
        <span>面板</span>
      </button>
    </transition>

    <!-- 底部模块快捷入口 -->
    <nav class="zg-bdm__dock">
      <button v-for="d in dockItems" :key="d.label" class="zg-bdm__dockbtn" :class="{ 'is-active': d.active }" @click="go(d.path)">
        <span class="zg-bdm__dockicon"><el-icon :size="18"><component :is="d.icon" /></el-icon></span>
        <span>{{ d.label }}</span>
      </button>
    </nav>

    <!-- 可视化配置弹窗 -->
    <el-dialog v-model="cfgOpen" title="可视化配置" width="500px" destroy-on-close>
      <div class="zg-bdm__cfg">
        <div class="zg-bdm__cfgrow" v-for="l in layerList" :key="l.key">
          <el-checkbox v-model="layers[l.key]">{{ l.key }}</el-checkbox>
          <span class="zg-bdm__cfghint">{{ l.hint }}</span>
        </div>
        <el-divider style="margin: 12px 0" />
        <div class="zg-bdm__cfgrow">
          <span>地图视角</span>
          <el-radio-group v-model="is3D" size="small">
            <el-radio-button :value="true">3D 立体视角</el-radio-button>
            <el-radio-button :value="false">2D 俯视平面</el-radio-button>
          </el-radio-group>
        </div>
        <div class="zg-bdm__cfgrow">
          <span>自动巡航（每 10 秒切换片区）</span>
          <el-switch v-model="tourOn" size="small" />
        </div>
        <div class="zg-bdm__cfgrow">
          <span>实时播报条</span>
          <el-switch v-model="fx.feed" size="small" />
        </div>
      </div>
      <template #footer>
        <el-button @click="cfgOpen = false">取消</el-button>
        <el-button type="primary" @click="saveConfig">保存配置</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Setting, DataBoard, Sunny, Lightning, Lock, Operation, Monitor, Promotion, MagicStick,
  Plus, Minus, RefreshLeft, Grid, Connection, Warning
} from '@element-plus/icons-vue'
import CityScene3D from './bigDataMap/CityScene3D.vue'

const router = useRouter()

// ============ 实时时钟 ============
const now = ref(new Date())
let timer = null
const pad = (n) => String(n).padStart(2, '0')
const clockTime = computed(() => `${pad(now.value.getHours())}:${pad(now.value.getMinutes())}:${pad(now.value.getSeconds())}`)
const clockDate = computed(() => `${now.value.getFullYear()}.${pad(now.value.getMonth() + 1)}.${pad(now.value.getDate())}`)
const sunrise = '07:00'
const sunset = '17:45'
const sunriseOpen = '18:51'
const sunsetClose = '05:47'

// ============ 光照时间轴（昼夜） ============
const initHour = (() => {
  const d = new Date()
  return +(d.getHours() + d.getMinutes() / 60).toFixed(1)
})()
const hour = ref(initHour)
const hourLabel = computed(() => {
  const h = Math.floor(hour.value) % 24
  const m = Math.round((hour.value - Math.floor(hour.value)) * 60)
  return `${pad(h)}:${pad(m)}`
})
const timePeriod = computed(() => {
  const h = hour.value
  if (h >= 6 && h < 8) return '清晨'
  if (h >= 8 && h < 17) return '白天'
  if (h >= 17 && h < 20) return '傍晚'
  return '夜间'
})
function setHour(v) {
  hour.value = v
  ElMessage.success(`已切换光照时段：${pad(Math.floor(v) % 24)}:${pad(Math.round((v - Math.floor(v)) * 60))}`)
}
function onHourInput(e) {
  hour.value = Number(e.target.value)
}

// ============ 3D 场景状态 ============
const sceneRef = ref(null)
const webglOk = ref(false)
const webglFailed = ref(false)
const is3D = ref(true)
const mapFull = ref(false)
const panelsCollapsed = ref(false)
const zoomPct = ref(100)

function onSceneReady() {
  webglOk.value = true
  webglFailed.value = false
  if (selectedMarker.value) sceneRef.value?.setSelected(selectedMarker.value.id)
  if (alarmFocus.value) sceneRef.value?.setAlarmFocus(true)
}
function onSceneFallback() {
  webglFailed.value = true
  webglOk.value = false
}

// ============ KPI（滚动数字） ============
const kpi = reactive({ devices: 0, online: 0, light: 0, alarms: 0 })
const KPI_TARGET = { devices: 5346, online: 93.2, light: 96.8, alarms: 2 }
let kpiRaf = 0
function runKpiCount() {
  const start = performance.now()
  const dur = 1500
  const tick = (t) => {
    const p = Math.min(1, (t - start) / dur)
    const e = 1 - Math.pow(1 - p, 3)
    kpi.devices = Math.round(KPI_TARGET.devices * e)
    kpi.online = +(KPI_TARGET.online * e).toFixed(1)
    kpi.light = +(KPI_TARGET.light * e).toFixed(1)
    kpi.alarms = Math.round(KPI_TARGET.alarms * e)
    if (p < 1) kpiRaf = requestAnimationFrame(tick)
  }
  kpiRaf = requestAnimationFrame(tick)
}
const alarmFocus = ref(false)
function onKpiClick(type) {
  if (type === 'devices') {
    alarmFocus.value = false
    sceneRef.value?.setAlarmFocus(false)
    layerList.forEach((l) => { layers[l.key] = true })
    keyword.value = ''
    appliedKeyword.value = ''
    selectedMarker.value = null
    zoneOpen.value = false
    sceneRef.value?.setSelected(null)
    sceneRef.value?.resetView()
    ElMessage.success('已重置筛选并回到全景视图')
  } else if (type === 'online') {
    ElMessage.success('设备在线率 93.2%：在线 4,982 台 / 离线 364 台，离线设备已纳入巡检计划')
  } else if (type === 'light') {
    ElMessage.success('今日亮灯率 96.8%：全市功能照明运行正常，异常灯具已自动派单')
  } else if (type === 'alarm') {
    alarmFocus.value = !alarmFocus.value
    sceneRef.value?.setAlarmFocus(alarmFocus.value)
    if (alarmFocus.value) {
      pauseTourForInteraction()
      const m = markers.find((x) => x.id === 'm3')
      if (m) {
        selectedMarker.value = { ...m, match: true }
        sceneRef.value?.setSelected('m3')
        sceneRef.value?.flyToMarker('m3')
      }
      ElMessage.warning('已聚焦今日告警点位（五一大道箱变02）')
    } else {
      ElMessage.info('已取消告警聚焦')
    }
  }
}

// ============ 今日计划（点击执行 + 联动昼夜光照） ============
const todayPlans = reactive([
  { time: '18:51', name: '全市功能照明开灯', state: '待执行', done: false },
  { time: '22:30', name: '主次干道调光至 45%', state: '待执行', done: false },
  { time: '05:47', name: '全市功能照明关灯', state: '待执行', done: false }
])
function togglePlan(p) {
  p.done = !p.done
  p.state = p.done ? '已执行' : '待执行'
  if (p.done) {
    const [hh, mm] = p.time.split(':').map(Number)
    hour.value = +(hh + mm / 60).toFixed(1)
    pushFeed(`计划任务「${p.name}」已下发执行`)
    ElMessage.success(`已执行计划：${p.time} ${p.name}`)
  } else {
    ElMessage.info(`已撤销计划「${p.name}」的执行状态`)
  }
}

// ============ 片区 & 自动巡航 ============
const ZONE_NAMES = ['五一商圈', '芙蓉广场', '湘江风光带', '麓山片区', '解放西片区', '高新技术产业开发区', '人民东路片区']
const tourOn = ref(true)
const tourIndex = ref(-1)
const activeZone = ref('')
const zoneOpen = ref(false)
let tourTimer = null
function toggleTour() {
  tourOn.value = !tourOn.value
  if (tourOn.value) ElMessage.success('自动巡航已开启：每 10 秒切换聚焦片区')
  else ElMessage.info('自动巡航已暂停')
}
// 用户手动操作（选点 / 搜索 / 片区 / 告警聚焦）时自动暂停巡航，避免打断操作；可点击左上角「巡航」恢复
function pauseTourForInteraction() {
  if (tourOn.value) {
    tourOn.value = false
    ElMessage.info('已切换为手动操作，自动巡航已暂停（点击左上角「巡航」可恢复）')
  }
}
function nextTour() {
  if (!tourOn.value) return
  if (document.hidden) return
  tourIndex.value = (tourIndex.value + 1) % zones.length
  const z = zones[tourIndex.value]
  activeZone.value = z.name
  zoneOpen.value = true
  selectedMarker.value = null
  sceneRef.value?.setSelected(null)
  sceneRef.value?.focusZone(z.name)
}
function focusActiveZone() {
  if (!activeZone.value) return
  pauseTourForInteraction()
  sceneRef.value?.focusZone(activeZone.value)
  ElMessage.success(`已聚焦片区：${activeZone.value}`)
}
function closeZone() {
  zoneOpen.value = false
  activeZone.value = ''
}
const zoneCard = computed(() => {
  if (!activeZone.value) return null
  const ms = markers.filter((m) => m.area === activeZone.value)
  if (!ms.length) return null
  const online = ms.filter((m) => m.status === '在线' || m.status === '正常').length
  const alarm = ms.filter((m) => m.status === '告警').length
  const brights = ms.filter((m) => typeof m.brightness === 'number').map((m) => m.brightness)
  const avgBright = brights.length ? Math.round(brights.reduce((a, b) => a + b, 0) / brights.length) : 88
  const layerSet = [...new Set(ms.map((m) => m.layer))]
  return {
    name: activeZone.value,
    total: ms.length,
    online,
    alarm,
    avgBright,
    onlineRate: Math.round((online / ms.length) * 100),
    layersText: layerSet.join(' / ')
  }
})

// ============ 图层与点位 ============
const layerList = [
  { key: '灯杆', count: 2186, color: '#38bdf8', hint: '智慧灯杆与综合杆点位' },
  { key: '灯控', count: 2540, color: '#818cf8', hint: '单灯控制器与集控回路' },
  { key: '信息屏', count: 86, color: '#fbbf24', hint: '灯杆信息发布屏' },
  { key: '摄像头', count: 126, color: '#34d399', hint: '视频监控摄像头' },
  { key: '传感器', count: 340, color: '#f472b6', hint: '环境/光照度/水浸/烟雾传感器' },
  { key: '集控', count: 68, color: '#fb7185', hint: '集中控制器与配电柜' }
]
const layers = reactive({ 灯杆: true, 灯控: true, 信息屏: true, 摄像头: true, 传感器: true, 集控: true })
const layersOn = computed(() => layerList.some((l) => layers[l.key]))
const toneColor = { cyan: '#38bdf8', red: '#fb7185', green: '#34d399', amber: '#fbbf24', pink: '#f472b6' }

const markers = [
  { id: 'm1', layer: '灯控', name: '五一大道 022 号灯控', x: 47, y: 46, area: '五一商圈', tone: 'cyan', status: '在线', lng: 112.982, lat: 28.198, brightness: 80 },
  { id: 'm2', layer: '灯杆', name: '五一大道 022 号杆', x: 44, y: 52, area: '五一商圈', tone: 'cyan', status: '在线', lng: 112.982, lat: 28.198 },
  { id: 'm3', layer: '集控', name: '五一大道箱变02', x: 39, y: 41, area: '五一商圈', tone: 'red', status: '告警', lng: 112.979, lat: 28.201 },
  { id: 'm4', layer: '摄像头', name: '五一大道全景摄像头', x: 52, y: 38, area: '五一商圈', tone: 'green', status: '在线', lng: 112.985, lat: 28.203 },
  { id: 'm5', layer: '信息屏', name: '五一大道信息发布屏', x: 56, y: 47, area: '五一商圈', tone: 'amber', status: '在线', lng: 112.987, lat: 28.197 },
  { id: 'm6', layer: '灯控', name: '芙蓉路 108 号灯控', x: 62, y: 34, area: '芙蓉广场', tone: 'cyan', status: '在线', lng: 112.995, lat: 28.206, brightness: 100 },
  { id: 'm7', layer: '灯杆', name: '芙蓉路 108 号杆', x: 65, y: 39, area: '芙蓉广场', tone: 'cyan', status: '在线', lng: 112.997, lat: 28.203 },
  { id: 'm8', layer: '传感器', name: '芙蓉路光照度传感器', x: 68, y: 33, area: '芙蓉广场', tone: 'pink', status: '在线', lng: 112.998, lat: 28.207 },
  { id: 'm9', layer: '灯控', name: '麓山南路 036 号灯控', x: 26, y: 63, area: '麓山片区', tone: 'cyan', status: '离线', lng: 112.946, lat: 28.178, brightness: 0 },
  { id: 'm10', layer: '灯杆', name: '麓山南路 036 号杆', x: 22, y: 67, area: '麓山片区', tone: 'cyan', status: '在线', lng: 112.944, lat: 28.176 },
  { id: 'm11', layer: '传感器', name: '麓山南路水浸传感器', x: 29, y: 70, area: '麓山片区', tone: 'pink', status: '正常', lng: 112.948, lat: 28.174 },
  { id: 'm12', layer: '摄像头', name: '麓山南路视频监控', x: 20, y: 59, area: '麓山片区', tone: 'green', status: '在线', lng: 112.943, lat: 28.180 },
  { id: 'm13', layer: '灯控', name: '湘江中路 051 号灯控', x: 33, y: 30, area: '湘江风光带', tone: 'cyan', status: '在线', lng: 112.965, lat: 28.214, brightness: 60 },
  { id: 'm14', layer: '灯杆', name: '湘江中路 051 号杆', x: 36, y: 34, area: '湘江风光带', tone: 'cyan', status: '在线', lng: 112.967, lat: 28.212 },
  { id: 'm15', layer: '集控', name: '湘江中路箱变01', x: 30, y: 37, area: '湘江风光带', tone: 'cyan', status: '在线', lng: 112.963, lat: 28.210 },
  { id: 'm16', layer: '信息屏', name: '湘江风光带信息屏', x: 38, y: 28, area: '湘江风光带', tone: 'amber', status: '在线', lng: 112.968, lat: 28.215 },
  { id: 'm17', layer: '灯控', name: '麓谷大道 011 号灯控', x: 72, y: 58, area: '高新技术产业开发区', tone: 'cyan', status: '在线', lng: 112.893, lat: 28.232, brightness: 75 },
  { id: 'm18', layer: '灯杆', name: '麓谷大道 011 号杆', x: 75, y: 63, area: '高新技术产业开发区', tone: 'cyan', status: '在线', lng: 112.895, lat: 28.229 },
  { id: 'm19', layer: '传感器', name: '麓谷环境监测站', x: 78, y: 56, area: '高新技术产业开发区', tone: 'pink', status: '在线', lng: 112.897, lat: 28.233 },
  { id: 'm20', layer: '摄像头', name: '麓谷园区摄像头', x: 70, y: 65, area: '高新技术产业开发区', tone: 'green', status: '在线', lng: 112.892, lat: 28.228 },
  { id: 'm21', layer: '集控', name: '麓谷集控03', x: 76, y: 52, area: '高新技术产业开发区', tone: 'cyan', status: '在线', lng: 112.896, lat: 28.235 },
  { id: 'm22', layer: '灯控', name: '解放西路 007 号灯控', x: 54, y: 56, area: '解放西片区', tone: 'cyan', status: '在线', lng: 112.977, lat: 28.190, brightness: 90 },
  { id: 'm23', layer: '灯杆', name: '解放西路 007 号杆', x: 57, y: 60, area: '解放西片区', tone: 'cyan', status: '在线', lng: 112.979, lat: 28.188 },
  { id: 'm24', layer: '传感器', name: '解放西烟雾传感器', x: 51, y: 63, area: '解放西片区', tone: 'pink', status: '正常', lng: 112.975, lat: 28.187 },
  { id: 'm25', layer: '灯控', name: '人民东路 026 号灯控', x: 83, y: 42, area: '人民东路片区', tone: 'cyan', status: '在线', lng: 113.012, lat: 28.193, brightness: 70 },
  { id: 'm26', layer: '灯杆', name: '人民东路 026 号杆', x: 86, y: 46, area: '人民东路片区', tone: 'cyan', status: '在线', lng: 113.014, lat: 28.191 }
]

// 片区锚点取该片区设备点位的真实经纬度中心（与长沙真实地图对齐）
const zones = ZONE_NAMES.map((name) => {
  const ms = markers.filter((m) => m.area === name)
  const lng = ms.reduce((s, m) => s + m.lng, 0) / ms.length
  const lat = ms.reduce((s, m) => s + m.lat, 0) / ms.length
  return { name, lng: +lng.toFixed(4), lat: +lat.toFixed(4) }
})

const keyword = ref('')
const appliedKeyword = ref('')
const selectedMarker = ref(null)
const suggestOpen = ref(false)
const mapRef = ref(null)
const hoverInfo = ref(null)

const visibleMarkers = computed(() => {
  const kw = appliedKeyword.value.trim().toLowerCase()
  return markers
    .filter((m) => layers[m.layer])
    .map((m) => ({ ...m, match: !kw || `${m.name} ${m.layer} ${m.area}`.toLowerCase().includes(kw) }))
})
const hoverMarker = computed(() => (hoverInfo.value ? markers.find((m) => m.id === hoverInfo.value.id) : null))

const suggestions = computed(() => {
  if (!suggestOpen.value) return []
  const kw = keyword.value.trim().toLowerCase()
  if (!kw) return []
  return markers
    .filter((m) => layers[m.layer] && `${m.name} ${m.layer} ${m.area}`.toLowerCase().includes(kw))
    .slice(0, 5)
})

function putMarker(m) {
  pauseTourForInteraction()
  keyword.value = m.name
  appliedKeyword.value = ''
  suggestOpen.value = false
  selectedMarker.value = { ...m, match: true }
  zoneOpen.value = false
  sceneRef.value?.setSelected(m.id)
}
function pickSuggestion(m) {
  putMarker(m)
  sceneRef.value?.flyToMarker(m.id)
  ElMessage.success(`已飞行定位：${m.name}`)
}
function onSearch() {
  appliedKeyword.value = keyword.value
  suggestOpen.value = false
  const hit = visibleMarkers.value.filter((m) => m.match)
  if (appliedKeyword.value.trim() && hit.length) {
    selectedMarker.value = hit[0]
    zoneOpen.value = false
    sceneRef.value?.setSelected(hit[0].id)
    sceneRef.value?.flyToMarker(hit[0].id)
  }
  ElMessage.success(`查询完成，共定位 ${hit.length} 个对象`)
}
function onResetSearch() {
  keyword.value = ''
  appliedKeyword.value = ''
  suggestOpen.value = false
  selectedMarker.value = null
  zoneOpen.value = false
  sceneRef.value?.setSelected(null)
  sceneRef.value?.resetView()
  ElMessage.success('查询条件已重置')
}
function onLayerToggle() {
  if (selectedMarker.value && !layers[selectedMarker.value.layer]) {
    selectedMarker.value = null
    sceneRef.value?.setSelected(null)
  }
}
function showAllLayers() {
  layerList.forEach((l) => { layers[l.key] = true })
  ElMessage.success('已显示全部图层')
}
function locateMe() {
  const m = markers.find((x) => x.id === 'm1') || markers[0]
  if (!m) return
  putMarker(m)
  sceneRef.value?.flyToMarker(m.id)
  ElMessage.success(`已定位到当前位置：${m.area} · ${m.name}`)
}

// 点位选择 & 快捷控制
function selectMarker(m) {
  pauseTourForInteraction()
  const origin = markers.find((x) => x.id === m.id) || m
  selectedMarker.value = { ...origin, match: true }
  zoneOpen.value = false
  sceneRef.value?.setSelected(origin.id)
}
function patchMarker(id, patch) {
  const origin = markers.find((x) => x.id === id)
  if (origin) Object.assign(origin, patch)
  if (selectedMarker.value && selectedMarker.value.id === id) {
    selectedMarker.value = { ...(markers.find((x) => x.id === id)), match: true }
  }
}
const markerActions = computed(() => {
  const m = selectedMarker.value
  if (!m) return []
  if (m.layer === '灯控' || m.layer === '灯杆') {
    return [{ key: 'on', label: '开灯' }, { key: 'off', label: '关灯' }, { key: 'dim', label: '调光' }]
  }
  if (m.layer === '摄像头') return [{ key: 'live', label: '查看画面' }]
  if (m.layer === '传感器') return [{ key: 'data', label: '查看数据' }]
  if (m.layer === '集控') return [{ key: 'check', label: '设备自检' }]
  if (m.layer === '信息屏') return [{ key: 'publish', label: '发布内容' }]
  return []
})
function onMarkerAction(key) {
  const m = selectedMarker.value
  if (!m) return
  if (key === 'on') {
    patchMarker(m.id, { brightness: 100, status: '在线' })
    pushFeed(`${m.name} 执行开灯指令成功（亮度 100%）`)
    ElMessage.success(`${m.name} 已开灯`)
  } else if (key === 'off') {
    patchMarker(m.id, { brightness: 0, status: '在线' })
    pushFeed(`${m.name} 执行关灯指令成功`)
    ElMessage.success(`${m.name} 已关灯`)
  } else if (key === 'dim') {
    ElMessageBox.prompt('请输入目标亮度（0-100）', `调光 · ${m.name}`, {
      inputValue: String(m.brightness ?? 80),
      inputPattern: /^(100|[1-9]?\d)$/,
      inputErrorMessage: '请输入 0-100 的整数'
    }).then(({ value }) => {
      patchMarker(m.id, { brightness: Number(value), status: '在线' })
      pushFeed(`${m.name} 亮度已调光至 ${value}%`)
      ElMessage.success(`${m.name} 已调光至 ${value}%`)
    }).catch(() => {})
  } else if (key === 'live') {
    ElMessageBox.alert(`正在调取「${m.name}」实时画面：\n分辨率 1920×1080 · 帧率 25fps · 在线\nAI 分析：人员入侵（96%）、车辆违停（88%）`, `实时画面 · ${m.name}`, { confirmButtonText: '关闭' })
  } else if (key === 'data') {
    ElMessageBox.alert(`「${m.name}」实时监测数据：\n光照度：12,800 lx\n温度：21.6 ℃ · 湿度：58%\n水浸状态：正常 · 烟雾状态：正常`, `监测数据 · ${m.name}`, { confirmButtonText: '关闭' })
  } else if (key === 'check') {
    ElMessage.success(`${m.name} 自检完成：通信正常、回路正常、温度正常`)
  } else if (key === 'publish') {
    ElMessage.success(`${m.name} 已下发发布内容：园区照明节能宣传海报`)
  }
}

// 3D 场景事件
function onScenePick(id) {
  if (!id) {
    selectedMarker.value = null
    zoneOpen.value = false
    sceneRef.value?.setSelected(null)
    return
  }
  const m = markers.find((x) => x.id === id)
  if (m) selectMarker(m)
}
function onSceneHover(h) {
  if (!h) { hoverInfo.value = null; return }
  const rect = mapRef.value ? mapRef.value.getBoundingClientRect() : { left: 0, top: 0 }
  hoverInfo.value = { id: h.id, x: h.clientX - rect.left + 16, y: h.clientY - rect.top + 14 }
}
function onSceneZone(name) {
  pauseTourForInteraction()
  activeZone.value = name
  zoneOpen.value = true
  selectedMarker.value = null
  sceneRef.value?.setSelected(null)
  ElMessage.success(`已聚焦片区：${name}`)
}
function closeDetail() {
  selectedMarker.value = null
  sceneRef.value?.setSelected(null)
}
function onMapClick(e) {
  // WebGL 画布点击由 three.js Raycaster（onScenePick / onSceneZone）处理；冒泡到此处会立即清空刚打开的详情或片区卡
  if (e && e.target && e.target.tagName === 'CANVAS') return
  if (selectedMarker.value) {
    selectedMarker.value = null
    sceneRef.value?.setSelected(null)
  }
  if (zoneOpen.value) zoneOpen.value = false
}

// ============ 视图 / 缩放 / 全屏 / 配置 ============
const fallbackWorldStyle = computed(() => ({
  transform: `scale(${is3D.value ? 1 : 1.05}) scale(${zoomPct.value / 100})`
}))
function toggle3D() {
  is3D.value = !is3D.value
  ElMessage.success(is3D.value ? '已切换为 3D 立体视角' : '已切换为 2D 俯视平面')
}
function toggleFull() {
  mapFull.value = !mapFull.value
  if (mapFull.value) {
    // 进入全屏时收起详情/片区卡，ESC 可直接退出全屏
    selectedMarker.value = null
    zoneOpen.value = false
    sceneRef.value?.setSelected(null)
    ElMessage.success('已进入全屏模式，再次点击或按 ESC 退出')
  }
}
function togglePanels() {
  panelsCollapsed.value = !panelsCollapsed.value
}
function zoomIn() {
  if (webglOk.value) sceneRef.value?.zoomBy(0.82)
  else zoomPct.value = Math.min(160, zoomPct.value + 15)
}
function zoomOut() {
  if (webglOk.value) sceneRef.value?.zoomBy(1.22)
  else zoomPct.value = Math.max(80, zoomPct.value - 15)
}
function resetView() {
  sceneRef.value?.resetView()
  if (!webglOk.value) zoomPct.value = 100
  selectedMarker.value = null
  zoneOpen.value = false
  sceneRef.value?.setSelected(null)
  ElMessage.success('视图已复位')
}
const cfgOpen = ref(false)
function saveConfig() {
  cfgOpen.value = false
  ElMessage.success('可视化配置已保存')
}

// ============ 实时播报 ============
const liveFeeds = reactive([
  { time: '18:02:11', text: '五一大道 022 号灯控 心跳正常，亮度 80%' },
  { time: '18:01:55', text: '芙蓉路光照度传感器 上报 12,800 lx' },
  { time: '18:01:40', text: '麓谷园区摄像头 AI 识别：车辆违停（置信度 88%）' },
  { time: '18:01:18', text: '全市亮灯率 96.8% · 灯控在线率 98.6%' }
])
const feedIndex = ref(0)
const fx = reactive({ feed: true })
let feedTimer = null
function pushFeed(text) {
  liveFeeds.unshift({ time: clockTime.value, text })
  if (liveFeeds.length > 6) liveFeeds.pop()
  feedIndex.value = 0
}

// ============ 告警明细 ============
function showAlarmDetail() {
  ElMessageBox.alert(
    '1. 一级告警 · 芙蓉区五一大道箱变02 设备掉电告警（持续中，已派单）\n2. 一级告警 · 岳麓区麓山南路 036 号灯控 通信离线（已恢复）\n\n提示：点击顶部 KPI「今日告警」可在地图上聚焦告警点位。',
    '今日告警明细',
    { confirmButtonText: '关闭' }
  )
}

// ============ SVG 降级几何（WebGL 不可用时使用） ============
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const iso = (x, y, z = 0) => [500 + (x - y) * 0.5, 96 + (x + y) * 0.3 - z]
const pt = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`
const roadLines = (() => {
  const lines = []
  const range = [0, 110, 220, 330, 440, 550, 660, 770, 880]
  range.forEach((v) => {
    const a = iso(0, v, 0)
    const b = iso(880, v, 0)
    lines.push({ x1: a[0], y1: a[1], x2: b[0], y2: b[1], w: v === 220 || v === 660 ? 15 : 10 })
    const c = iso(v, 0, 0)
    const d = iso(v, 880, 0)
    lines.push({ x1: c[0], y1: c[1], x2: d[0], y2: d[1], w: v === 220 || v === 660 ? 15 : 10 })
  })
  return lines
})()
const buildingPolys = (() => {
  const rnd = mulberry32(20261221)
  const cells = [16, 128, 240, 352, 464, 576, 688, 800]
  const list = []
  for (let ix = 0; ix < cells.length; ix++) {
    for (let iy = 0; iy < cells.length; iy++) {
      const skip = (ix === 3 && iy === 2) || (ix === 2 && iy === 5) || (ix === 6 && iy === 4) || (ix === 1 && iy === 1)
      if (skip) continue
      const x = cells[ix]
      const y = cells[iy]
      const size = 84 + Math.floor(rnd() * 10)
      const h = 26 + Math.floor(rnd() * 150)
      const tall = (ix === 4 && iy === 3) || (ix === 5 && iy === 1)
      const height = tall ? 210 : h
      const x2 = x + size
      const y2 = y + size
      const top = [iso(x, y, height), iso(x2, y, height), iso(x2, y2, height), iso(x, y2, height)]
      const left = [iso(x, y2, height), iso(x2, y2, height), iso(x2, y2, 0), iso(x, y2, 0)]
      const right = [iso(x2, y, height), iso(x2, y2, height), iso(x2, y2, 0), iso(x2, y, 0)]
      const ridge = [iso(x2, y2, height), iso(x2, y2, 0)]
      list.push({ order: x + y, top: top.map(pt).join(' '), left: left.map(pt).join(' '), right: right.map(pt).join(' '), ridge: ridge.map(pt).join(' '), grad: rnd() > 0.5 })
    }
  }
  ;[[430, 430, 260], [560, 300, 230], [300, 560, 200]].forEach(([x, y, h]) => {
    const s = 36
    const top = [iso(x, y, h), iso(x + s, y, h), iso(x + s, y + s, h), iso(x, y + s, h)]
    const left = [iso(x, y + s, h), iso(x + s, y + s, h), iso(x + s, y + s, 0), iso(x, y + s, 0)]
    const right = [iso(x + s, y, h), iso(x + s, y + s, h), iso(x + s, y + s, 0), iso(x + s, y, 0)]
    list.push({ order: x + y + 1, top: top.map(pt).join(' '), left: left.map(pt).join(' '), right: right.map(pt).join(' '), ridge: `${iso(x + s, y + s, h).map((n) => n.toFixed(1))} ${iso(x + s, y + s, 0).map((n) => n.toFixed(1))}`, grad: true })
  })
  return list.sort((a, b) => a.order - b.order)
})()
const flowDots = (() => {
  const pts = []
  const rnd = mulberry32(9988)
  for (let i = 0; i < 26; i++) {
    const along = rnd() * 880
    const lineV = [110, 330, 550, 770][i % 4]
    const p = i % 2 === 0 ? iso(along, lineV, 4) : iso(lineV, along, 4)
    pts.push({ x: p[0], y: p[1] })
  }
  return pts
})()
const mapLabels = [
  { name: '高新技术产业开发区', x: 73, y: 61 },
  { name: '麓山片区', x: 21, y: 76 },
  { name: '湘江风光带', x: 30, y: 24 },
  { name: '五一商圈', x: 44, y: 56 },
  { name: '芙蓉广场', x: 63, y: 28 },
  { name: '解放西片区', x: 53, y: 68 },
  { name: '人民东路片区', x: 85, y: 38 }
]

// ============ 图表数据 ============
const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
function timeToY(h) {
  return 10 + ((24 - h) / 24) * 100
}
const openHours = [18.85, 18.87, 18.9, 18.88, 18.92, 18.95, 18.9]
const closeHours = [5.78, 5.75, 5.72, 5.8, 5.78, 5.82, 5.8]
const openDots = openHours.map((h, i) => [40 + i * 30, timeToY(h)])
const closeDots = closeHours.map((h, i) => [40 + i * 30, timeToY(h)])
const openLine = openDots.map((p) => p.join(',')).join(' ')
const closeLine = closeDots.map((p) => p.join(',')).join(' ')
function ringDash(percent) {
  return ((Math.max(0, Math.min(100, percent)) / 100) * 175.93).toFixed(1)
}
const alarmRate = 0
const todayAlarmCount = 2
const todayAlarmRecovered = 1
const todayAlarmPending = 1
const lightCtrlRings = [
  { label: '亮灯率', percent: 96.8, color: '#38bdf8' },
  { label: '在线率', percent: 98.6, color: '#a78bfa' }
]
const poleStats = [
  { label: '灯杆总数', value: '2,186' },
  { label: '综合杆', value: '1,486' },
  { label: '普通杆', value: '700' }
]
const energyBars = [
  { day: '12-15', value: 6.2 }, { day: '12-16', value: 8.1 }, { day: '12-17', value: 7.4 },
  { day: '12-18', value: 9.3 }, { day: '12-19', value: 8.6 }, { day: '12-20', value: 7.8 }, { day: '12-21', value: 8.9 }
]
const dockItems = [
  { label: '智慧照明', icon: Sunny, path: '/control/lighting/home', active: true },
  { label: '供电管理', icon: Lightning, path: '/control/power/home' },
  { label: '智能安防', icon: Lock, path: '/ops/security/overview' },
  { label: '智能场景', icon: Operation, path: '/control/scene/quick' },
  { label: '设备管理', icon: Monitor, path: '/control/devices/poles' },
  { label: '信息发布', icon: Promotion, path: '/more/biz/ad-schedule' },
  { label: '氛围灯', icon: MagicStick, path: '/more/twin-demo/matrix' }
]

function goMarkerPage() {
  const m = selectedMarker.value
  if (!m) return
  const map = {
    灯控: '/control/power/controllers',
    灯杆: '/control/devices/poles',
    集控: '/control/power/cabinets',
    摄像头: '/control/devices/cameras',
    信息屏: '/more/biz/ad-schedule',
    传感器: '/control/devices/env'
  }
  go(map[m.layer] || '/control/lighting/home')
}
function go(path) {
  router.push(path).catch(() => {})
}

// ============ 键盘快捷键 ============
function onKey(e) {
  const tag = (e.target && e.target.tagName) || ''
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return
  if (e.key === 'Escape') {
    if (selectedMarker.value) closeDetail()
    else if (zoneOpen.value) closeZone()
    else if (mapFull.value) mapFull.value = false
  } else if (e.key === '+' || e.key === '=') {
    zoomIn()
  } else if (e.key === '-') {
    zoomOut()
  } else if (e.key === ' ') {
    e.preventDefault()
    toggleTour()
  }
}

onMounted(() => {
  timer = setInterval(() => { now.value = new Date() }, 1000)
  feedTimer = setInterval(() => {
    feedIndex.value = (feedIndex.value + 1) % liveFeeds.length
  }, 4200)
  tourTimer = setInterval(nextTour, 10000)
  runKpiCount()
  window.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  if (timer) clearInterval(timer)
  if (feedTimer) clearInterval(feedTimer)
  if (tourTimer) clearInterval(tourTimer)
  if (kpiRaf) cancelAnimationFrame(kpiRaf)
  window.removeEventListener('keydown', onKey)
})
</script>

<style scoped lang="scss">
.zg-bdm {
  position: relative;
  display: grid;
  grid-template-columns: 250px 1fr 258px;
  grid-template-rows: 58px 78px 1fr 78px;
  grid-template-areas:
    'top top top'
    'kpi kpi kpi'
    'left map right'
    'left dock right';
  min-height: calc(100vh - 98px);
  height: calc(100vh - 98px);
  overflow: hidden;
  border-radius: 14px;
  color: #cfe3ff;
  font-family: 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
  background: radial-gradient(ellipse 70% 60% at 50% 42%, #123c7e 0%, #0a2250 44%, #040f26 100%);
  box-shadow: 0 22px 60px -22px rgba(2, 12, 34, 0.95), inset 0 0 0 1px rgba(96, 165, 250, 0.16);
  animation: bdmFadeIn 0.6s ease-out;
}
@keyframes bdmFadeIn {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.zg-bdm.is-mapfull,
.zg-bdm.is-collapsed {
  grid-template-columns: 0 1fr 0;
}

/* ============ 氛围背景 ============ */
.zg-bdm__aurora {
  position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0;
  .orb { position: absolute; border-radius: 50%; filter: blur(60px); opacity: 0.5; animation: bdmFloat 14s ease-in-out infinite alternate; }
  .orb-1 { width: 420px; height: 420px; left: -120px; top: -160px; background: radial-gradient(circle, rgba(56, 189, 248, 0.45), transparent 70%); }
  .orb-2 { width: 520px; height: 520px; right: -160px; bottom: -200px; background: radial-gradient(circle, rgba(99, 102, 241, 0.45), transparent 70%); animation-delay: -5s; }
  .orb-3 { width: 360px; height: 360px; left: 42%; top: 30%; background: radial-gradient(circle, rgba(14, 165, 233, 0.28), transparent 70%); animation-delay: -9s; }
  .stars {
    position: absolute; inset: 0;
    background-image:
      radial-gradient(1.4px 1.4px at 12% 18%, rgba(255, 255, 255, 0.75) 50%, transparent 51%),
      radial-gradient(1px 1px at 28% 72%, rgba(186, 230, 253, 0.7) 50%, transparent 51%),
      radial-gradient(1.6px 1.6px at 46% 12%, rgba(255, 255, 255, 0.6) 50%, transparent 51%),
      radial-gradient(1px 1px at 64% 84%, rgba(186, 230, 253, 0.65) 50%, transparent 51%),
      radial-gradient(1.3px 1.3px at 82% 26%, rgba(255, 255, 255, 0.7) 50%, transparent 51%),
      radial-gradient(1px 1px at 92% 68%, rgba(186, 230, 253, 0.6) 50%, transparent 51%);
    animation: bdmTwinkle 4.5s ease-in-out infinite alternate;
  }
}
@keyframes bdmFloat {
  0% { transform: translate3d(0, 0, 0) scale(1); }
  100% { transform: translate3d(30px, 24px, 0) scale(1.08); }
}
@keyframes bdmTwinkle {
  0% { opacity: 0.45; }
  100% { opacity: 0.95; }
}

/* ============ 顶部 ============ */
.zg-bdm__top {
  grid-area: top;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  padding: 0 18px;
  background: linear-gradient(180deg, rgba(6, 22, 56, 0.96), rgba(8, 25, 58, 0.45));
  border-bottom: 1px solid rgba(96, 165, 250, 0.28);
  position: relative; z-index: 6;
  &::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 1px; background: linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.85), transparent); }
}
.zg-bdm__top-left { display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: #8fb3e6; flex-shrink: 0; }
.zg-bdm__top-left b { color: #e0f2fe; font-family: var(--zg-font-mono, monospace); font-weight: 600; }
.zg-bdm__pulse { width: 7px; height: 7px; border-radius: 50%; background: #38bdf8; box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.22); animation: bdmPulse 1.8s ease-in-out infinite; }
@keyframes bdmPulse {
  0%, 100% { box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.3); }
  50% { box-shadow: 0 0 0 6px rgba(56, 189, 248, 0.05); }
}
.zg-bdm__sun { margin-left: 4px; color: #7ea6dd; }
.zg-bdm__title { display: flex; align-items: center; gap: 16px; position: absolute; left: 50%; transform: translateX(-50%); }
.zg-bdm__title-wrap { text-align: center; }
.zg-bdm__title h1 {
  margin: 0; font-size: 23px; font-weight: 800; letter-spacing: 6px;
  background: linear-gradient(180deg, #ffffff 8%, #7dd3fc 58%, #38bdf8 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 0 14px rgba(56, 189, 248, 0.45));
  white-space: nowrap;
}
.zg-bdm__title p { margin: 2px 0 0; font-size: 10.5px; letter-spacing: 3px; color: #7ea6dd; text-transform: uppercase; }
.zg-bdm__title-deco {
  width: 110px; height: 2px; background: linear-gradient(90deg, transparent, #38bdf8, transparent); position: relative;
  &::after { content: ''; position: absolute; top: -3px; left: 50%; width: 8px; height: 8px; border-radius: 50%; background: #38bdf8; box-shadow: 0 0 12px #38bdf8; transform: translateX(-50%); animation: bdmDotMove 3s ease-in-out infinite alternate; }
  &:last-child { transform: scaleX(-1); }
}
@keyframes bdmDotMove {
  0% { left: 30%; }
  100% { left: 70%; }
}
.zg-bdm__top-right { display: flex; gap: 8px; flex-shrink: 0; }
.zg-bdm__cfgbtn {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 6px 12px; border-radius: 7px; border: 1px solid rgba(96, 165, 250, 0.42);
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.42), rgba(15, 43, 92, 0.55));
  color: #bfdbfe; font-size: 12px; cursor: pointer; transition: all 0.2s;
  &:hover { background: linear-gradient(180deg, rgba(56, 189, 248, 0.45), rgba(37, 99, 235, 0.5)); border-color: #7dd3fc; color: #fff; box-shadow: 0 0 16px rgba(56, 189, 248, 0.35); transform: translateY(-1px); }
}

/* ============ KPI 指标带 ============ */
.zg-bdm__kpi {
  grid-area: kpi;
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;
  padding: 10px 14px 4px;
  position: relative; z-index: 5;
}
.zg-bdm__kpicard {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 14px; border-radius: 11px; cursor: pointer; text-align: left;
  border: 1px solid rgba(96, 165, 250, 0.26);
  background: linear-gradient(160deg, rgba(16, 46, 98, 0.85), rgba(8, 25, 58, 0.78));
  box-shadow: inset 0 0 26px rgba(56, 130, 246, 0.1), 0 6px 18px -12px rgba(0, 0, 0, 0.6);
  transition: all 0.22s ease; position: relative; overflow: hidden;
  &::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: #38bdf8; opacity: 0.9; }
  &:hover { transform: translateY(-2px); border-color: rgba(125, 211, 252, 0.6); box-shadow: inset 0 0 30px rgba(56, 130, 246, 0.2), 0 12px 26px -12px rgba(56, 189, 248, 0.55); }
  &.is-active { border-color: #fbbf24; box-shadow: 0 0 22px -6px rgba(251, 191, 36, 0.65); }
  &.tone-cyan::after { background: #38bdf8; }
  &.tone-green::after { background: #34d399; }
  &.tone-indigo::after { background: #818cf8; }
  &.tone-amber::after { background: #fbbf24; }
}
.zg-bdm__kpiico {
  width: 40px; height: 40px; border-radius: 10px; flex-shrink: 0;
  display: grid; place-items: center; color: #7dd3fc;
  background: rgba(37, 99, 235, 0.38); border: 1px solid rgba(125, 211, 252, 0.35);
  box-shadow: 0 0 14px -4px rgba(56, 189, 248, 0.6);
  .tone-green & { color: #34d399; background: rgba(16, 185, 129, 0.2); border-color: rgba(52, 211, 153, 0.4); box-shadow: 0 0 14px -4px rgba(52, 211, 153, 0.6); }
  .tone-indigo & { color: #a5b4fc; background: rgba(99, 102, 241, 0.3); border-color: rgba(165, 180, 252, 0.4); box-shadow: 0 0 14px -4px rgba(129, 140, 248, 0.6); }
  .tone-amber & { color: #fbbf24; background: rgba(245, 158, 11, 0.22); border-color: rgba(251, 191, 36, 0.4); box-shadow: 0 0 14px -4px rgba(251, 191, 36, 0.6); }
}
.zg-bdm__kpibody { flex: 1; min-width: 0; }
.zg-bdm__kpinum {
  font-size: 25px; font-weight: 800; line-height: 1.05; color: #f0f9ff;
  font-family: 'Consolas', 'SF Mono', monospace; letter-spacing: 0.5px;
  text-shadow: 0 0 16px rgba(56, 189, 248, 0.55);
  em { font-size: 12px; font-style: normal; color: #7ea6dd; margin-left: 3px; font-weight: 500; }
  .tone-green & { text-shadow: 0 0 16px rgba(52, 211, 153, 0.55); }
  .tone-indigo & { text-shadow: 0 0 16px rgba(129, 140, 248, 0.6); }
  .tone-amber & { text-shadow: 0 0 16px rgba(251, 191, 36, 0.55); }
}
.zg-bdm__kpilbl { font-size: 11.5px; color: #9ec5f5; margin-top: 2px; }
.zg-bdm__kpisub { font-size: 10px; line-height: 1.5; color: #7ea6dd; text-align: right; flex-shrink: 0; font-family: var(--zg-font-mono, monospace); }

/* ============ 面板通用 ============ */
.zg-bdm__left, .zg-bdm__right {
  display: flex; flex-direction: column; gap: 10px; padding: 8px 10px 10px; overflow-y: auto;
  position: relative; z-index: 5; scrollbar-width: thin; scrollbar-color: rgba(96, 165, 250, 0.3) transparent;
}
.zg-bdm__left { grid-area: left; }
.zg-bdm__right { grid-area: right; }
.zg-bdm__panel {
  position: relative;
  background: linear-gradient(160deg, rgba(16, 46, 98, 0.86), rgba(8, 25, 58, 0.8));
  border: 1px solid rgba(96, 165, 250, 0.26);
  border-radius: 9px; padding: 11px 12px;
  box-shadow: inset 0 0 26px rgba(56, 130, 246, 0.1), 0 6px 18px -12px rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(5px);
  transition: border-color 0.25s, box-shadow 0.25s, transform 0.25s;
  animation: bdmPanelIn 0.55s ease-out both;
  &::before, &::after { content: ''; position: absolute; width: 10px; height: 10px; pointer-events: none; opacity: 0.85; }
  &::before { left: -1px; top: -1px; border-left: 2px solid #38bdf8; border-top: 2px solid #38bdf8; border-top-left-radius: 9px; }
  &::after { right: -1px; bottom: -1px; border-right: 2px solid #38bdf8; border-bottom: 2px solid #38bdf8; border-bottom-right-radius: 9px; }
  &:hover { border-color: rgba(125, 211, 252, 0.55); box-shadow: inset 0 0 30px rgba(56, 130, 246, 0.16), 0 10px 26px -14px rgba(56, 189, 248, 0.5); }
  &--click { cursor: pointer; }
}
.zg-bdm__left .zg-bdm__panel:nth-child(2) { animation-delay: 0.08s; }
.zg-bdm__left .zg-bdm__panel:nth-child(3) { animation-delay: 0.16s; }
.zg-bdm__right .zg-bdm__panel:nth-child(2) { animation-delay: 0.1s; }
.zg-bdm__right .zg-bdm__panel:nth-child(3) { animation-delay: 0.18s; }
.zg-bdm__right .zg-bdm__panel:nth-child(4) { animation-delay: 0.26s; }
@keyframes bdmPanelIn {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: translateX(0); }
}
.zg-bdm__right .zg-bdm__panel { animation-name: bdmPanelInR; }
@keyframes bdmPanelInR {
  from { opacity: 0; transform: translateX(10px); }
  to { opacity: 1; transform: translateX(0); }
}
.zg-bdm__panel-title {
  display: flex; align-items: center; justify-content: space-between;
  font-size: 12.5px; font-weight: 700; color: #e0f2fe; margin-bottom: 8px; letter-spacing: 0.6px;
  &::before { content: ''; width: 3px; height: 12px; border-radius: 2px; background: linear-gradient(180deg, #38bdf8, #6366f1); margin-right: 6px; box-shadow: 0 0 8px rgba(56, 189, 248, 0.8); }
  span { flex: 1; }
  em { font-style: normal; font-size: 10.5px; font-weight: 400; color: #7ea6dd; }
}
.zg-bdm__linkbtn {
  border: none; background: transparent; color: #7dd3fc; font-size: 10.5px; cursor: pointer; padding: 2px 4px; border-radius: 4px;
  &:hover { color: #fff; background: rgba(56, 189, 248, 0.18); }
}

/* 左侧图层 */
.zg-bdm__layerlist { display: flex; flex-direction: column; gap: 2px; }
.zg-bdm__layerrow {
  display: flex; align-items: center; gap: 7px; padding: 5px 6px; border-radius: 6px; cursor: pointer;
  font-size: 12px; color: #b9d4f7; transition: background 0.18s, color 0.18s, padding-left 0.18s;
  &:hover { background: rgba(56, 189, 248, 0.14); color: #fff; padding-left: 9px; }
  &.is-off { opacity: 0.55; }
  :deep(.el-checkbox) { height: auto; margin-right: 0; }
  :deep(.el-checkbox__inner) { background: rgba(8, 25, 58, 0.8); border-color: rgba(96, 165, 250, 0.5); }
  :deep(.el-checkbox__input.is-checked .el-checkbox__inner) { background: #2563eb; border-color: #60a5fa; }
}
.zg-bdm__layerdot { width: 7px; height: 7px; border-radius: 50%; box-shadow: 0 0 6px currentColor; }
.zg-bdm__layername { flex: 1; }
.zg-bdm__layercount { font-size: 11px; color: #7ea6dd; font-family: var(--zg-font-mono, monospace); }
.zg-bdm__search {
  display: flex; gap: 5px; margin-top: 8px; position: relative;
  :deep(.el-input__wrapper) { background: rgba(6, 20, 48, 0.8); box-shadow: 0 0 0 1px rgba(96, 165, 250, 0.32) inset; border-radius: 6px; }
  :deep(.el-input__wrapper.is-focus) { box-shadow: 0 0 0 1px #38bdf8 inset, 0 0 10px rgba(56, 189, 248, 0.3); }
  :deep(.el-input__inner) { color: #dbeafe; font-size: 11.5px; height: 26px; }
  :deep(.el-input__inner::placeholder) { color: #6b8fc4; }
}
.zg-bdm__suggest {
  position: absolute; left: 0; right: 0; top: 32px; z-index: 30;
  background: rgba(7, 22, 52, 0.98); border: 1px solid rgba(96, 165, 250, 0.5); border-radius: 8px;
  box-shadow: 0 14px 32px -10px rgba(0, 0, 0, 0.7); overflow: hidden;
}
.zg-bdm__suggestrow {
  display: flex; align-items: center; gap: 6px; width: 100%; text-align: left;
  padding: 7px 9px; border: none; background: transparent; color: #cfe3ff; font-size: 11.5px; cursor: pointer;
  i { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 6px currentColor; }
  span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  em { font-style: normal; font-size: 10px; color: #7ea6dd; }
  &:hover { background: rgba(56, 189, 248, 0.18); color: #fff; }
}
.zg-bdm__minibtn {
  padding: 4px 9px; border-radius: 5px; border: 1px solid rgba(96, 165, 250, 0.45);
  background: rgba(37, 99, 235, 0.45); color: #dbeafe; font-size: 11px; cursor: pointer; white-space: nowrap; transition: all 0.18s;
  &:hover { background: rgba(56, 189, 248, 0.35); border-color: #7dd3fc; }
  &--ghost { background: rgba(15, 43, 92, 0.6); }
  &.is-on { background: linear-gradient(180deg, rgba(56, 189, 248, 0.5), rgba(37, 99, 235, 0.55)); border-color: #7dd3fc; color: #fff; box-shadow: 0 0 12px rgba(56, 189, 248, 0.35); }
}
.zg-bdm__viewbtns { display: flex; gap: 6px; margin-top: 8px; }

/* 今日计划 */
.zg-bdm__digital {
  font-family: 'Consolas', 'Courier New', monospace; font-size: 30px; font-weight: 800;
  text-align: center; letter-spacing: 2px; padding: 6px 0 8px;
  color: #7dd3fc; text-shadow: 0 0 16px rgba(56, 189, 248, 0.6);
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.25), rgba(8, 25, 58, 0.1));
  border-radius: 6px; border: 1px solid rgba(96, 165, 250, 0.25);
}
.zg-bdm__sunrow { display: flex; gap: 8px; margin-top: 8px; }
.zg-bdm__sunitem {
  flex: 1; display: flex; flex-direction: column; gap: 2px; padding: 6px 8px; border-radius: 6px;
  background: rgba(30, 64, 128, 0.35); border: 1px solid rgba(96, 165, 250, 0.18); text-align: center;
  transition: border-color 0.2s, background 0.2s;
  &:hover { border-color: rgba(125, 211, 252, 0.5); background: rgba(30, 64, 128, 0.55); }
  b { font-size: 15px; color: #7dd3fc; font-family: var(--zg-font-mono, monospace); }
}
.zg-bdm__sunlbl { font-size: 10.5px; color: #8fb3e6; }
.zg-bdm__planlist { margin-top: 8px; display: flex; flex-direction: column; gap: 4px; }
.zg-bdm__planrow {
  display: flex; align-items: center; gap: 6px; font-size: 11px; color: #a9c8ef;
  padding: 4px 6px; border-radius: 6px; cursor: pointer; border: 1px solid transparent;
  transition: background 0.18s, border-color 0.18s, padding-left 0.18s;
  &:hover { background: rgba(56, 189, 248, 0.12); border-color: rgba(96, 165, 250, 0.32); padding-left: 9px; }
  &.is-done { .zg-bdm__planflag { background: #34d399; box-shadow: 0 0 8px #34d399; } .zg-bdm__planstate { background: rgba(52, 211, 153, 0.2); color: #34d399; } }
}
.zg-bdm__planflag { width: 6px; height: 6px; border-radius: 50%; background: #f59e0b; box-shadow: 0 0 8px #f59e0b; flex-shrink: 0; transition: background 0.2s; }
.zg-bdm__plantime { width: 42px; color: #7dd3fc; font-family: var(--zg-font-mono, monospace); }
.zg-bdm__planname { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.zg-bdm__planstate { font-size: 10px; padding: 1px 5px; border-radius: 4px; background: rgba(245, 158, 11, 0.18); color: #fbbf24; transition: all 0.2s; }
.zg-bdm__linechart, .zg-bdm__barchart { width: 100%; height: auto; display: block; }
.zg-bdm__chartpanel { padding-bottom: 6px; }

/* ============ 中央地图 ============ */
.zg-bdm__map {
  grid-area: map;
  position: relative; overflow: hidden; min-width: 0; min-height: 0;
  background: radial-gradient(ellipse at 52% 46%, rgba(37, 99, 235, 0.3) 0%, rgba(8, 25, 58, 0.05) 58%, transparent 75%);
  cursor: default;
}
.zg-bdm__map-bg {
  position: absolute; inset: 0; z-index: 1; pointer-events: none;
  background-image: linear-gradient(rgba(96, 165, 250, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(96, 165, 250, 0.05) 1px, transparent 1px);
  background-size: 46px 46px;
  mask-image: radial-gradient(ellipse at 50% 50%, #000 30%, transparent 82%);
}
.zg-bdm__loading {
  position: absolute; inset: 0; z-index: 3; display: flex; align-items: center; justify-content: center; gap: 10px;
  font-size: 13px; color: #7dd3fc; letter-spacing: 2px;
  .ring { width: 18px; height: 18px; border-radius: 50%; border: 2px solid rgba(125, 211, 252, 0.25); border-top-color: #7dd3fc; animation: bdmSpin 0.9s linear infinite; }
}
@keyframes bdmSpin { to { transform: rotate(360deg); } }

/* 点位悬停气泡 */
.zg-bdm__hover {
  position: absolute; z-index: 12; pointer-events: none;
  display: flex; flex-direction: column; gap: 2px; max-width: 240px;
  padding: 7px 10px; border-radius: 8px; white-space: nowrap;
  background: rgba(6, 22, 52, 0.94); border: 1px solid rgba(125, 211, 252, 0.6);
  box-shadow: 0 10px 26px -10px rgba(0, 0, 0, 0.8), 0 0 16px -4px rgba(56, 189, 248, 0.6);
  b { font-size: 12px; color: #e0f2fe; }
  span { font-size: 10.5px; color: #7dd3fc; }
}

/* 自动巡航 pill */
.zg-bdm__tourpill {
  position: absolute; top: 12px; left: 12px; z-index: 6;
  display: inline-flex; align-items: center; gap: 7px; height: 28px;
  padding: 0 6px 0 10px; border-radius: 999px;
  background: rgba(8, 25, 58, 0.78); border: 1px solid rgba(96, 165, 250, 0.4);
  backdrop-filter: blur(6px); font-size: 11px; color: #bfdbfe;
  .dot { width: 6px; height: 6px; border-radius: 50%; background: #64748b; }
  .dot.is-on { background: #34d399; box-shadow: 0 0 8px #34d399; animation: bdmPulse 1.6s infinite; }
  .btn { border: none; height: 20px; padding: 0 8px; border-radius: 999px; cursor: pointer; font-size: 10.5px; color: #e0f2fe; background: rgba(56, 189, 248, 0.32); }
  .btn:hover { background: rgba(56, 189, 248, 0.55); color: #fff; }
}

/* 光照时间轴 */
.zg-bdm__timebar {
  position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 6;
  display: flex; align-items: center; gap: 8px; height: 30px;
  padding: 0 12px; border-radius: 999px;
  background: rgba(8, 25, 58, 0.8); border: 1px solid rgba(96, 165, 250, 0.38);
  backdrop-filter: blur(6px);
  .lbl { font-size: 10.5px; color: #7dd3fc; font-family: var(--zg-font-mono, monospace); white-space: nowrap; }
  .tb { border: 1px solid rgba(96, 165, 250, 0.36); background: rgba(37, 99, 235, 0.32); color: #bfdbfe; font-size: 10.5px; padding: 2px 7px; border-radius: 5px; cursor: pointer; transition: all 0.16s; }
  .tb:hover { background: rgba(56, 189, 248, 0.45); color: #fff; border-color: #7dd3fc; }
  .slider { width: 130px; accent-color: #38bdf8; cursor: pointer; }
}

/* 详情卡 / 片区卡 */
.zg-bdm__detail, .zg-bdm__zonecard {
  position: absolute; top: 12px; right: 12px; width: 252px; z-index: 10;
  padding: 13px 14px; border-radius: 11px;
  background: linear-gradient(160deg, rgba(12, 35, 78, 0.96), rgba(7, 22, 50, 0.96));
  border: 1px solid rgba(96, 165, 250, 0.5);
  box-shadow: 0 18px 40px -14px rgba(0, 0, 0, 0.75), 0 0 22px -8px rgba(56, 189, 248, 0.5);
  backdrop-filter: blur(8px);
  animation: bdmCardIn 0.22s ease-out;
}
@keyframes bdmCardIn {
  from { opacity: 0; transform: translateY(-6px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.zg-bdm__detail-head { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; b { flex: 1; font-size: 12.5px; color: #e0f2fe; } }
.zg-bdm__detail-dot { width: 8px; height: 8px; border-radius: 50%; background: #38bdf8; box-shadow: 0 0 8px #38bdf8;
  &.is-red { background: #fb7185; box-shadow: 0 0 8px #fb7185; }
  &.is-green { background: #34d399; box-shadow: 0 0 8px #34d399; }
  &.is-amber { background: #fbbf24; box-shadow: 0 0 8px #fbbf24; }
  &.is-pink { background: #f472b6; box-shadow: 0 0 8px #f472b6; }
}
.zg-bdm__detail-close { border: none; background: transparent; color: #7ea6dd; font-size: 17px; cursor: pointer; line-height: 1; padding: 0 2px; &:hover { color: #fff; } }
.zg-bdm__detail-row { display: flex; justify-content: space-between; gap: 8px; font-size: 11.5px; padding: 4px 0; border-bottom: 1px dashed rgba(96, 165, 250, 0.16);
  span { color: #8fb3e6; } b { color: #dbeafe; font-weight: 500; }
  b.tone-red { color: #fb7185; } b.tone-cyan { color: #7dd3fc; } b.tone-green { color: #34d399; } b.tone-amber { color: #fbbf24; } b.tone-pink { color: #f472b6; }
}
.zg-bdm__typeof { font-family: var(--zg-font-mono, monospace); color: #7dd3fc !important; }
.zg-bdm__detail-actions { display: flex; gap: 6px; margin-top: 9px; }
.zg-bdm__actbtn {
  flex: 1; padding: 5px 0; border-radius: 6px; font-size: 11px; cursor: pointer;
  border: 1px solid rgba(96, 165, 250, 0.5); background: rgba(37, 99, 235, 0.35); color: #dbeafe; transition: all 0.18s;
  &:hover { background: linear-gradient(180deg, rgba(56, 189, 248, 0.5), rgba(37, 99, 235, 0.55)); border-color: #7dd3fc; color: #fff; box-shadow: 0 0 12px rgba(56, 189, 248, 0.35); }
}
.zg-bdm__detail-btn {
  width: 100%; margin-top: 9px; padding: 7px 0; border-radius: 7px; border: 1px solid rgba(125, 211, 252, 0.6);
  background: linear-gradient(180deg, rgba(56, 189, 248, 0.38), rgba(37, 99, 235, 0.5)); color: #fff; font-size: 11.5px; cursor: pointer; transition: all 0.2s;
  &:hover { background: linear-gradient(180deg, rgba(56, 189, 248, 0.6), rgba(37, 99, 235, 0.65)); box-shadow: 0 0 18px rgba(56, 189, 248, 0.45); }
}
.zg-bdm__zonegrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 8px;
  div { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 7px 2px; border-radius: 7px; background: rgba(30, 64, 128, 0.4); border: 1px solid rgba(96, 165, 250, 0.2);
    b { font-size: 15px; color: #7dd3fc; font-family: var(--zg-font-mono, monospace); }
    b.tone-red { color: #fb7185; }
    span { font-size: 9.5px; color: #8fb3e6; } }
}

/* 地图工具（右下） */
.zg-bdm__map-tools { position: absolute; right: 12px; bottom: 12px; display: flex; align-items: center; gap: 6px; z-index: 6; }
.zg-bdm__zoombox {
  display: flex; align-items: center; gap: 2px; padding: 3px 4px; border-radius: 8px;
  background: rgba(8, 25, 58, 0.78); border: 1px solid rgba(96, 165, 250, 0.34);
}
.zg-bdm__zoomb { width: 24px; height: 24px; display: grid; place-items: center; border-radius: 6px; border: none; cursor: pointer; background: transparent; color: #bfdbfe; transition: all 0.15s; &:hover { background: rgba(56, 189, 248, 0.3); color: #fff; } }
.zg-bdm__zoomval { font-size: 10.5px; color: #7dd3fc; font-family: var(--zg-font-mono, monospace); width: 38px; text-align: center; }
.zg-bdm__toolbtn {
  height: 30px; padding: 0 10px; border-radius: 8px; cursor: pointer; font-size: 10.5px; color: #bfdbfe;
  background: rgba(8, 25, 58, 0.78); border: 1px solid rgba(96, 165, 250, 0.34); transition: all 0.18s;
  &:hover { background: rgba(56, 189, 248, 0.28); border-color: #7dd3fc; color: #fff; }
}

/* 图例 */
.zg-bdm__legend {
  position: absolute; right: 12px; bottom: 50px; z-index: 5; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 6px 10px;
  max-width: 300px;
}
.zg-bdm__legenditem {
  display: inline-flex; align-items: center; gap: 5px; font-size: 10.5px; color: #b9d4f7;
  padding: 2px 7px; border-radius: 999px; background: rgba(8, 25, 58, 0.6); border: 1px solid rgba(96, 165, 250, 0.22);
  i { width: 6px; height: 6px; border-radius: 50%; box-shadow: 0 0 6px currentColor; }
}

/* 实时播报 */
.zg-bdm__feed {
  position: absolute; left: 12px; bottom: 12px; z-index: 5;
  display: flex; align-items: center; gap: 8px; max-width: 44%; height: 32px;
  padding: 0 12px 0 8px; border-radius: 999px;
  background: linear-gradient(90deg, rgba(8, 25, 58, 0.9), rgba(8, 25, 58, 0.55));
  border: 1px solid rgba(96, 165, 250, 0.35); backdrop-filter: blur(6px); overflow: hidden;
}
.zg-bdm__feed-tag {
  display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px; flex-shrink: 0;
  background: linear-gradient(90deg, rgba(56, 189, 248, 0.45), rgba(99, 102, 241, 0.45));
  color: #fff; font-size: 10.5px; font-weight: 700; letter-spacing: 0.5px;
  i { width: 5px; height: 5px; border-radius: 50%; background: #7dd3fc; box-shadow: 0 0 6px #7dd3fc; animation: bdmPulse 1.4s infinite; }
}
.zg-bdm__feed-text { font-size: 11.5px; color: #cfe3ff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bdmfeed-enter-active, .bdmfeed-leave-active { transition: opacity 0.35s ease, transform 0.35s ease; }
.bdmfeed-enter-from { opacity: 0; transform: translateY(8px); }
.bdmfeed-leave-to { opacity: 0; transform: translateY(-8px); }

/* ============ SVG 降级 ============ */
.zg-bdm__world { position: absolute; inset: 0; z-index: 2; transform-origin: 50% 52%; transition: transform 0.5s ease; }
.zg-bdm__city { position: absolute; inset: 0; width: 100%; height: 100%; }
.zg-bdm__maplabel {
  position: absolute; transform: translate(-50%, -50%); padding: 2px 7px; border-radius: 4px;
  font-size: 11px; color: #dbeafe; letter-spacing: 0.5px; white-space: nowrap; pointer-events: none;
  background: rgba(8, 25, 58, 0.62); border: 1px solid rgba(96, 165, 250, 0.28); text-shadow: 0 0 8px rgba(56, 189, 248, 0.5);
}
.zg-bdm__marker {
  position: absolute; width: 13px; height: 13px; margin: -6.5px 0 0 -6.5px; cursor: pointer; z-index: 3; transition: transform 0.2s;
  &.is-dim { opacity: 0.2; }
  &:hover { z-index: 6; transform: scale(1.35); }
  &.is-active { z-index: 7; transform: scale(1.45); }
}
.zg-bdm__marker-dot {
  position: absolute; inset: 3px; border-radius: 50%; background: #38bdf8; box-shadow: 0 0 10px #38bdf8;
  .is-red & { background: #fb7185; box-shadow: 0 0 12px #fb7185; }
  .is-green & { background: #34d399; box-shadow: 0 0 10px #34d399; }
  .is-amber & { background: #fbbf24; box-shadow: 0 0 10px #fbbf24; }
  .is-pink & { background: #f472b6; box-shadow: 0 0 10px #f472b6; }
}
.zg-bdm__marker-ring { position: absolute; inset: -4px; border-radius: 50%; border: 1px solid rgba(125, 211, 252, 0.75); animation: bdmPing 2.2s ease-out infinite; }
.zg-bdm__marker.is-red .zg-bdm__marker-ring { border-color: rgba(251, 113, 133, 0.85); }
@keyframes bdmPing {
  0% { transform: scale(0.6); opacity: 0.9; }
  100% { transform: scale(2.1); opacity: 0; }
}

/* ============ 右侧环图 ============ */
.zg-bdm__ringrow { display: flex; align-items: center; gap: 10px; }
.zg-bdm__rings2 { display: flex; gap: 8px; justify-content: space-around; }
.zg-bdm__ring { position: relative; width: 108px; height: 108px; flex-shrink: 0; svg { width: 100%; height: 100%; display: block; } &--sm { width: 92px; height: 92px; } }
.zg-bdm__ringarc { filter: drop-shadow(0 0 4px rgba(56, 189, 248, 0.75)); }
.zg-bdm__ringtxt {
  position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
  b { font-size: 17px; font-weight: 800; color: #e0f2fe; font-family: var(--zg-font-mono, monospace); filter: drop-shadow(0 0 6px rgba(56, 189, 248, 0.6)); }
  span { font-size: 9.5px; color: #8fb3e6; }
}
.zg-bdm__ringmeta { flex: 1; display: flex; flex-direction: column; gap: 6px;
  div { display: flex; justify-content: space-between; font-size: 11px; color: #8fb3e6; b { color: #dbeafe; font-weight: 600; } b.tone-warn { color: #fbbf24; } }
}
.zg-bdm__polestats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 8px; }
.zg-bdm__polestat {
  display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 2px; border-radius: 6px;
  background: rgba(30, 64, 128, 0.35); border: 1px solid rgba(96, 165, 250, 0.16); transition: all 0.2s;
  &:hover { border-color: rgba(125, 211, 252, 0.5); background: rgba(30, 64, 128, 0.55); transform: translateY(-1px); }
  b { font-size: 14px; color: #7dd3fc; font-family: var(--zg-font-mono, monospace); }
  span { font-size: 10px; color: #8fb3e6; }
}
.zg-bdm__polerow { display: flex; align-items: center; gap: 7px; font-size: 10.5px; color: #9ec5f5; margin-top: 6px;
  span { width: 40px; }
  em { font-style: normal; width: 30px; text-align: right; color: #7dd3fc; font-family: var(--zg-font-mono, monospace); }
}
.zg-bdm__bar { flex: 1; height: 6px; border-radius: 4px; background: rgba(148, 190, 255, 0.14); overflow: hidden;
  i { display: block; height: 100%; border-radius: 4px; background: linear-gradient(90deg, #6366f1, #38bdf8); box-shadow: 0 0 8px rgba(56, 189, 248, 0.6); }
  &--cyan i { background: linear-gradient(90deg, #0ea5e9, #34d399); }
}
.zg-bdm__energybar rect { transition: filter 0.2s; cursor: pointer; }
.zg-bdm__energybar:hover rect { filter: brightness(1.45) drop-shadow(0 0 4px rgba(56, 189, 248, 0.8)); }

/* ============ 悬浮球（面板收起） ============ */
.zg-bdm__ball {
  position: absolute; left: 14px; top: 46%; z-index: 20; transform: translateY(-50%);
  display: flex; flex-direction: column; align-items: center; gap: 3px;
  width: 52px; height: 52px; border-radius: 50%; cursor: pointer;
  border: 1px solid rgba(125, 211, 252, 0.7);
  background: radial-gradient(circle at 35% 30%, rgba(56, 189, 248, 0.85), rgba(37, 99, 235, 0.85));
  color: #fff; font-size: 10px; letter-spacing: 1px;
  box-shadow: 0 0 0 6px rgba(56, 189, 248, 0.12), 0 10px 26px -8px rgba(56, 189, 248, 0.8);
  transition: all 0.2s;
  animation: bdmBallFloat 3s ease-in-out infinite;
  &:hover { transform: translateY(-50%) scale(1.08); box-shadow: 0 0 0 10px rgba(56, 189, 248, 0.16), 0 12px 30px -8px rgba(56, 189, 248, 0.95); }
}
@keyframes bdmBallFloat {
  0%, 100% { margin-top: 0; }
  50% { margin-top: -6px; }
}
.bdmball-enter-active, .bdmball-leave-active { transition: opacity 0.25s, transform 0.25s; }
.bdmball-enter-from, .bdmball-leave-to { opacity: 0; transform: translateY(-50%) scale(0.6); }

/* ============ 底部 dock ============ */
.zg-bdm__dock {
  grid-area: dock; display: flex; align-items: center; justify-content: center; gap: 12px;
  padding: 0 14px 8px; position: relative; z-index: 6; flex-wrap: wrap;
}
.zg-bdm__dockbtn {
  display: flex; flex-direction: column; align-items: center; gap: 3px;
  min-width: 68px; padding: 6px 10px 5px; border-radius: 11px; cursor: pointer;
  border: 1px solid rgba(96, 165, 250, 0.28); background: rgba(15, 43, 92, 0.62);
  color: #9ec5f5; font-size: 11px; transition: all 0.22s ease;
  &:hover { background: rgba(56, 189, 248, 0.2); color: #fff; transform: translateY(-3px); border-color: rgba(125, 211, 252, 0.6); box-shadow: 0 8px 18px -8px rgba(56, 189, 248, 0.6); }
  &.is-active { background: linear-gradient(180deg, rgba(56, 189, 248, 0.42), rgba(37, 99, 235, 0.5)); border-color: #7dd3fc; color: #fff; box-shadow: 0 0 18px rgba(56, 189, 248, 0.4); }
  &.is-active .zg-bdm__dockicon { background: rgba(56, 189, 248, 0.45); color: #fff; box-shadow: 0 0 12px rgba(56, 189, 248, 0.6); }
}
.zg-bdm__dockicon { width: 32px; height: 32px; border-radius: 9px; display: grid; place-items: center; background: rgba(37, 99, 235, 0.4); border: 1px solid rgba(125, 211, 252, 0.35); color: #7dd3fc; transition: all 0.2s; }

/* 配置弹窗 */
.zg-bdm__cfgrow { display: flex; align-items: center; gap: 12px; padding: 6px 0; font-size: 13px; color: #475569; }
.zg-bdm__cfghint { font-size: 12px; color: #94a3b8; }

@media (max-width: 1440px) {
  .zg-bdm__kpisub { display: none; }
  .zg-bdm__timebar .slider { width: 96px; }
}
@media (max-width: 1280px) {
  .zg-bdm { grid-template-columns: 214px 1fr 224px; }
  .zg-bdm__title h1 { font-size: 18px; letter-spacing: 3px; }
  .zg-bdm__title p { display: none; }
  .zg-bdm__sun { display: none; }
  .zg-bdm__timebar .tb { padding: 2px 5px; }
}
</style>
