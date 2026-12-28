<!--
  力唯中天数智照明 · 数据概览大屏 · three.js WebGL 城市场景封装组件
  - 创建/销毁 cityScene.js 场景；透传图层、时间（昼夜）、3D/2D 状态
  - 暴露方法：flyToMarker / focusZone / resetView / setSelected / setAlarmFocus / zoomBy
  - 事件：ready（WebGL 初始化成功）/ fallback（WebGL 不可用，由父级降级到 SVG 2.5D）
-->
<template>
  <div ref="wrapRef" class="zg-city3d"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { createCityScene } from './cityScene.js'

const props = defineProps({
  markers: { type: Array, default: () => [] },
  zones: { type: Array, default: () => [] },
  layers: { type: Object, default: () => ({}) },
  timeOfDay: { type: Number, default: 19.5 },
  is3d: { type: Boolean, default: true }
})
const emit = defineEmits(['ready', 'fallback', 'pick', 'hover', 'zone', 'zoom'])
const wrapRef = ref(null)
let api = null

onMounted(() => {
  try {
    if (!wrapRef.value) throw new Error('no container')
    api = createCityScene(wrapRef.value, {
      markers: props.markers,
      zones: props.zones,
      layers: props.layers,
      onPick: (id) => emit('pick', id),
      onHover: (h) => emit('hover', h),
      onZone: (name) => emit('zone', name),
      onZoom: (pct) => emit('zoom', pct)
    })
    api.setLayers(props.layers)
    api.setTimeOfDay(props.timeOfDay)
    if (!props.is3d) api.setViewMode('2d')
    emit('ready')
  } catch (e) {
    console.warn('[CityScene3D] WebGL 初始化失败，降级 SVG 2.5D：', e)
    api = null
    emit('fallback')
  }
})

onBeforeUnmount(() => {
  if (api) {
    try { api.dispose() } catch (e) { /* ignore */ }
    api = null
  }
})

watch(() => props.layers, (v) => { if (api) api.setLayers(v) }, { deep: true })
watch(() => props.timeOfDay, (v) => { if (api) api.setTimeOfDay(v) })
watch(() => props.is3d, (v) => { if (api) api.setViewMode(v ? '3d' : '2d') })

defineExpose({
  available: () => !!api,
  flyToMarker: (id) => api && api.flyToMarker(id),
  focusZone: (name) => api && api.focusZone(name),
  resetView: () => api && api.resetView(),
  setSelected: (id) => api && api.setSelected(id),
  setAlarmFocus: (on) => api && api.setAlarmFocus(on),
  zoomBy: (f) => api && api.zoomBy(f)
})
</script>

<style scoped>
.zg-city3d {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
}
</style>
