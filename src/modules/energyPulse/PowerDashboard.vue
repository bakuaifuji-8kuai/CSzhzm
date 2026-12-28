<!--
  力唯中天数智照明 · 供电管理 · 快捷首页（参考系统「供电管理 / 快捷首页」复刻）
  业务域：energyPulse
  板块：4 统计卡 + 集控总览双环形 + 线路监测环形 + 能耗统计 + 告警总览
  数据：前端模拟（与 GenericPage 供电管理 9 页数据一致）
-->
<template>
  <section class="zg-pd">
    <header class="zg-pd__head">
      <div class="zg-pd__headline">
        <div class="zg-pd__sigil"><el-icon :size="22"><Odometer /></el-icon></div>
        <div class="zg-pd__copy">
          <h1>快捷首页</h1>
          <p>力唯中天股份产业园 · 供电管理运行态势总览（参考系统 供电管理 / 快捷首页 复刻）</p>
        </div>
      </div>
      <div class="zg-pd__headcta">
        <el-select v-model="project" style="width: 168px">
          <el-option label="力唯中天股份产业园" value="力唯中天股份产业园" />
          <el-option label="智慧路灯项目" value="智慧路灯项目" />
        </el-select>
        <el-button :icon="Refresh" @click="refresh">刷新</el-button>
      </div>
    </header>

    <!-- 顶部 4 统计卡 -->
    <div class="zg-pd__row zg-pd__row--cards">
      <div v-for="c in topCards" :key="c.label" class="zg-pd__card" :class="`tone--${c.tone}`">
        <div class="zg-pd__card-ico"><el-icon :size="26"><component :is="c.icon" /></el-icon></div>
        <div class="zg-pd__card-body">
          <div class="zg-pd__card-num">{{ c.value }}<em>{{ c.unit }}</em></div>
          <div class="zg-pd__card-lbl">{{ c.label }}</div>
          <div class="zg-pd__card-sub" v-html="c.sub"></div>
        </div>
      </div>
    </div>

    <!-- 中间一行：集控总览（双环形） + 线路监测（环形） + 能耗统计（3数字） -->
    <div class="zg-pd__row zg-pd__row--mid">
      <div class="zg-pd__panel">
        <div class="zg-pd__panelhead"><span>集控总览</span></div>
        <div class="zg-pd__dualring">
          <div v-for="r in ctrlRings" :key="r.label" class="zg-pd__ring">
            <v-chart class="zg-pd__ringchart" :option="ringOption(r)" autoresize />
            <div class="zg-pd__ringcenter">
              <div class="zg-pd__ringpct">{{ r.pct }}%</div>
            </div>
            <div class="zg-pd__ringlbl">{{ r.label }}</div>
            <div class="zg-pd__ringfoot">
              <span>{{ r.onlineLabel }} <b>{{ r.online }}</b></span>
              <span>{{ r.totalLabel }} <b>{{ r.total }}</b></span>
            </div>
          </div>
        </div>
      </div>

      <div class="zg-pd__panel">
        <div class="zg-pd__panelhead"><span>线路监测</span></div>
        <div class="zg-pd__single">
          <v-chart class="zg-pd__ringchart" :option="ringOption(lineRing)" autoresize />
          <div class="zg-pd__ringcenter">
            <div class="zg-pd__ringpct">{{ lineRing.pct }}%</div>
          </div>
          <div class="zg-pd__ringlbl">{{ lineRing.label }}</div>
          <div class="zg-pd__ringfoot">
            <span>{{ lineRing.onlineLabel }} <b>{{ lineRing.online }}</b></span>
            <span>{{ lineRing.totalLabel }} <b>{{ lineRing.total }}</b></span>
          </div>
        </div>
      </div>

      <div class="zg-pd__panel">
        <div class="zg-pd__panelhead"><span>能耗统计 (kwh)</span></div>
        <ul class="zg-pd__energy">
          <li v-for="e in energyMetrics" :key="e.label">
            <div class="zg-pd__energy-num">{{ e.value }}</div>
            <div class="zg-pd__energy-lbl">{{ e.label }}</div>
          </li>
        </ul>
      </div>
    </div>

    <!-- 底部：告警总览 -->
    <div class="zg-pd__row zg-pd__row--btm">
      <div class="zg-pd__panel">
        <div class="zg-pd__panelhead"><span>告警总览</span></div>
        <div class="zg-pd__alarm">
          <div v-for="a in alarmMetrics" :key="a.label" class="zg-pd__alarm-item" :class="`is-${a.tone}`">
            <div class="zg-pd__alarm-num">{{ a.value }}</div>
            <div class="zg-pd__alarm-lbl">{{ a.label }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { Odometer, Refresh, Box, Cpu, Connection, Sunny } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { PieChart } from 'echarts/charts'
import { TitleComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
use([PieChart, TitleComponent, TooltipComponent, LegendComponent, CanvasRenderer])

const project = ref('力唯中天股份产业园')

// 顶部 4 统计卡（参考截图 167）
const topCards = [
  { label: '配电柜(个)', value: '9', unit: '', tone: 'success', icon: Box, sub: '<span class="good">正常 9</span> · <span class="bad">告警 0</span><br>正常率 100.00% · 告警率 0.00%' },
  { label: '集控(个)', value: '3', unit: '', tone: 'primary', icon: Cpu, sub: '<span class="good">在线 2</span> · <span class="bad">离线 1</span><br>在线率 66.67% · 离线率 33.33%' },
  { label: '线路(个)', value: '25', unit: '', tone: 'info', icon: Connection, sub: '线路总数<br><span class="good">正常 25</span> · 正常率 100%' },
  { label: '灯控(个)', value: '63', unit: '', tone: 'warning', icon: Sunny, sub: '<span class="good">在线 61</span> · <span class="bad">离线 2</span><br>在线率 96.8%' }
]

// 集控总览：两个环形
const ctrlRings = [
  { label: '集控在线率', pct: 67, online: 2, total: 3, onlineLabel: '集控在线数', totalLabel: '集控总数', color: '#22c55e' },
  { label: '回路闭合率', pct: 40, online: 16, total: 40, onlineLabel: '回路闭合数', totalLabel: '回路总数', color: '#6366f1' }
]

// 线路监测环形
const lineRing = { label: '线路正常率', pct: 100, online: 25, total: 25, onlineLabel: '线路正常数', totalLabel: '线路总数', color: '#22c55e' }

// 能耗统计 3 数字
const energyMetrics = [
  { label: '昨日能耗', value: '18.44' },
  { label: '本周能耗', value: '18.44' },
  { label: '本月能耗', value: '1284.14' }
]

// 告警总览 3 数字
const alarmMetrics = [
  { label: '今日告警', value: '0', tone: 'info' },
  { label: '今日已恢复', value: '0', tone: 'success' },
  { label: '持续中告警', value: '14', tone: 'danger' }
]

// 环形图 option
function ringOption(r) {
  const color = r.color || '#6366f1'
  const pct = r.pct
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    series: [{
      type: 'pie',
      radius: ['70%', '88%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: false,
      silent: true,
      label: { show: false },
      labelLine: { show: false },
      data: [
        { value: pct, name: r.label, itemStyle: { color } },
        { value: 100 - pct, name: '其余', itemStyle: { color: '#f1f5f9' } }
      ]
    }],
    graphic: [{
      type: 'circle',
      left: 'center',
      top: 'center',
      shape: { r: 28 },
      style: { fill: 'transparent' }
    }]
  }
}

function refresh() {
  ElMessage.success('数据已刷新')
}

function onProjectChange() {
  ElMessage.info(`已切换到：${project.value}`)
}
</script>

<style lang="scss" scoped>
.zg-pd {
  padding: 20px;
  min-height: 100%;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);

  &__head {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 18px;
  }
  &__headline { display: flex; align-items: center; gap: 14px; }
  &__sigil {
    width: 44px; height: 44px; border-radius: 12px;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: #fff; display: flex; align-items: center; justify-content: center;
  }
  &__copy h1 { font-size: 18px; font-weight: 600; margin: 0 0 2px; color: #1e293b; }
  &__copy p { font-size: 13px; margin: 0; color: #64748b; }
  &__headcta { display: flex; gap: 10px; }

  &__row { display: grid; gap: 16px; margin-bottom: 16px; }
  &__row--cards { grid-template-columns: repeat(4, 1fr); }
  &__row--mid { grid-template-columns: 2fr 1fr 1fr; }
  &__row--btm { grid-template-columns: 1fr; }

  // ==== 顶部统计卡 ====
  &__card {
    position: relative;
    background: #fff; border-radius: 14px; padding: 18px 20px;
    border: 1px solid #f1f5f9; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    display: flex; align-items: center; gap: 16px;
    transition: transform .25s ease, box-shadow .25s ease;
    &:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(15, 23, 42, 0.08); }

    &-ico {
      width: 52px; height: 52px; border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      color: #fff; flex-shrink: 0;
    }
    &.tone--success &-ico { background: linear-gradient(135deg, #22c55e, #10b981); }
    &.tone--primary &-ico { background: linear-gradient(135deg, #6366f1, #8b5cf6); }
    &.tone--info &-ico { background: linear-gradient(135deg, #3b82f6, #6366f1); }
    &.tone--warning &-ico { background: linear-gradient(135deg, #f59e0b, #f97316); }

    &-body { flex: 1; min-width: 0; }
    &-num { font-size: 26px; font-weight: 700; color: #0f172a; line-height: 1.2;
      em { font-size: 13px; color: #94a3b8; margin-left: 4px; font-style: normal; } }
    &-lbl { font-size: 13px; color: #64748b; margin-top: 2px; }
    &-sub { font-size: 12px; color: #94a3b8; margin-top: 6px; line-height: 1.6;
      .good { color: #22c55e; } .bad { color: #ef4444; } }
  }

  // ==== 面板 ====
  &__panel {
    background: #fff; border-radius: 14px;
    border: 1px solid #f1f5f9; box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
    padding: 18px 20px;
  }
  &__panelhead {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 15px; font-weight: 600; color: #1e293b;
    padding-bottom: 10px; border-bottom: 1px solid #f1f5f9; margin-bottom: 14px;
  }

  // ==== 环形图（集控总览 / 线路监测） ====
  &__dualring { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  &__ring, &__single {
    position: relative; // 为绝对定位的 .zg-pd__ringcenter 提供包含块
    display: flex; flex-direction: column; align-items: center; padding: 6px 4px;
  }
  &__ringchart { width: 150px; height: 150px; position: relative; }
  &__ringcenter {
    position: absolute; top: 0; left: 0; width: 100%; height: 150px;
    display: flex; align-items: center; justify-content: center;
    pointer-events: none;
  }
  &__ringpct { font-size: 22px; font-weight: 700; color: #0f172a; }
  &__ringlbl { font-size: 13px; color: #64748b; margin-top: 4px; }
  &__ringfoot {
    display: flex; gap: 14px; margin-top: 10px;
    font-size: 12px; color: #64748b;
    span b { color: #0f172a; font-weight: 600; margin-left: 4px; }
  }

  // ==== 能耗统计 ====
  &__energy { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 16px;
    li { display: flex; flex-direction: column; align-items: center; padding: 14px 8px;
      border-radius: 10px; background: linear-gradient(135deg, #f8fafc, #f1f5f9); }
  }
  &__energy-num { font-size: 28px; font-weight: 700; color: #0f172a; font-variant-numeric: tabular-nums; }
  &__energy-lbl { font-size: 13px; color: #64748b; margin-top: 4px; }

  // ==== 告警总览 ====
  &__alarm { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  &__alarm-item {
    padding: 20px; border-radius: 12px; text-align: center;
    border: 1px solid;
    &.is-info { border-color: #dbeafe; background: linear-gradient(135deg, #eff6ff, #dbeafe);
      &-num { color: #1d4ed8; } }
    &.is-success { border-color: #dcfce7; background: linear-gradient(135deg, #f0fdf4, #dcfce7);
      &-num { color: #15803d; } }
    &.is-danger { border-color: #fee2e2; background: linear-gradient(135deg, #fef2f2, #fee2e2);
      &-num { color: #dc2626; } }
  }
  &__alarm-num { font-size: 32px; font-weight: 700; line-height: 1; }
  &__alarm-lbl { font-size: 13px; color: #64748b; margin-top: 6px; }
}
</style>
