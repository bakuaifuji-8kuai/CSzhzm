/**
 * 力唯中天数智照明 · 数据概览大屏 · three.js WebGL 真 3D 场景引擎（长沙市区真实地理底图版）
 * - 底图：长沙市区真实地理数据（DataV 行政区划 + OSM 路网/湘江水系/橘子洲/公园山体/湖泊）
 *   · 行政区划 3D 抬升板块 + 发光边界
 *   · 湘江 / 梅溪湖 / 月湖 水体 + 江水流动光点；橘子洲、岳麓山、烈士公园等绿地
 *   · 真实路网分级发光带（快速路/主干道/次干道）+ 道路流光粒子
 *   · 地标标注（五一广场/橘子洲/岳麓山/长沙南站等）+ 关键地标光柱
 *   · 设备点位按真实经纬度落图；片区标签取片区设备经纬度中心
 * - 交互：OrbitControls 旋转/缩放/平移、Raycaster 点位/片区拾取、悬停回调、相机平滑飞行
 * - 昼夜：setTimeOfDay 0-24；2D/3D：setViewMode 平滑切换
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  csProject, CS_VIEW, CS_DISTRICTS, CS_ROADS, CS_WATER, CS_PARKS,
  CS_LANDMARKS, CS_ROAD_LABELS, CS_PLATE_HEIGHT
} from './changshaGeo.js'

const TONE_COLOR = {
  cyan: '#38bdf8',
  red: '#fb7185',
  green: '#34d399',
  amber: '#fbbf24',
  pink: '#f472b6'
}

const DEFAULT_CAM = new THREE.Vector3(600, 700, 880)
const DEFAULT_TARGET = new THREE.Vector3(0, 6, 0)
const MAP_TOP = CS_PLATE_HEIGHT // 地图板块顶面高度

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  return c
}

function canvasTexture(canvas, srgb = true) {
  const t = new THREE.CanvasTexture(canvas)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

function makeRadialTexture() {
  const c = makeCanvas(64, 64)
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.35, 'rgba(255,255,255,0.85)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  return canvasTexture(c)
}

function makeMarkerTexture(color) {
  const c = makeCanvas(96, 96)
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  g.addColorStop(0, color)
  g.addColorStop(0.32, color)
  g.addColorStop(0.62, color + '66')
  g.addColorStop(1, color + '00')
  ctx.globalAlpha = 0.85
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 96, 96)
  ctx.globalAlpha = 1
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.arc(48, 48, 25, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(48, 48, 9, 0, Math.PI * 2)
  ctx.fill()
  return canvasTexture(c)
}

function makeZoneTexture(name) {
  const c = makeCanvas(360, 88)
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, 360, 88)
  const r = 16
  ctx.beginPath()
  ctx.moveTo(r, 4)
  ctx.lineTo(360 - r, 4)
  ctx.quadraticCurveTo(356, 4, 356, 4 + r)
  ctx.lineTo(356, 84 - r)
  ctx.quadraticCurveTo(356, 84, 360 - r, 84)
  ctx.lineTo(r, 84)
  ctx.quadraticCurveTo(4, 84, 4, 84 - r)
  ctx.lineTo(4, 4 + r)
  ctx.quadraticCurveTo(4, 4, r, 4)
  ctx.closePath()
  ctx.fillStyle = 'rgba(6, 22, 52, 0.72)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.fillStyle = '#7dd3fc'
  ctx.fillRect(18, 36, 6, 16)
  ctx.fillRect(336, 36, 6, 16)
  ctx.fillStyle = '#e0f2fe'
  ctx.font = 'bold 34px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(56, 189, 248, 0.9)'
  ctx.shadowBlur = 12
  ctx.fillText(name, 180, 46)
  return canvasTexture(c)
}

function makeLabelTexture(text, opts = {}) {
  const { color = '#cfe8ff', bg = 'rgba(6, 22, 52, 0.55)', border = 'rgba(125, 211, 252, 0.45)', fontSize = 26, bold = false, padX = 12, h = 56 } = opts
  const c = makeCanvas(64, 64)
  const probe = c.getContext('2d')
  probe.font = `${bold ? 'bold ' : ''}${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`
  const textW = Math.ceil(probe.measureText(text).width)
  const w = Math.max(96, textW + padX * 2)
  c.width = w; c.height = h
  const ctx = c.getContext('2d')
  if (bg) {
    ctx.fillStyle = bg
    const r = h / 2
    ctx.beginPath()
    ctx.moveTo(r, 2); ctx.lineTo(w - r, 2)
    ctx.quadraticCurveTo(w - 2, 2, w - 2, r)
    ctx.quadraticCurveTo(w - 2, h - 2, w - r, h - 2)
    ctx.lineTo(r, h - 2)
    ctx.quadraticCurveTo(2, h - 2, 2, r)
    ctx.quadraticCurveTo(2, 2, r, 2)
    ctx.closePath()
    ctx.fill()
  }
  if (border) {
    ctx.strokeStyle = border
    ctx.lineWidth = 2
    ctx.stroke()
  }
  ctx.fillStyle = color
  ctx.font = `${bold ? 'bold ' : ''}${fontSize}px "PingFang SC", "Microsoft YaHei", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(56, 189, 248, 0.8)'
  ctx.shadowBlur = 8
  ctx.fillText(text, w / 2, h / 2 + 1)
  return { tex: canvasTexture(c), aspect: w / h }
}

function makeBeamTexture() {
  const c = makeCanvas(32, 128)
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 128, 0, 0)
  g.addColorStop(0, 'rgba(125, 211, 252, 0.85)')
  g.addColorStop(0.5, 'rgba(56, 189, 248, 0.35)')
  g.addColorStop(1, 'rgba(56, 189, 248, 0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 32, 128)
  return canvasTexture(c, false)
}

// ---------- 几何构建工具 ----------
function ringToShape(ring) {
  const shape = new THREE.Shape()
  ring.forEach((pt, i) => {
    const p = csProject(pt[0], pt[1])
    // Shape 平面 (x, -z)，绕 X 轴 -90° 后映射为世界 (x, 高度, z)
    if (i === 0) shape.moveTo(p.x, -p.z)
    else shape.lineTo(p.x, -p.z)
  })
  shape.closePath()
  return shape
}

function makeFlatMesh(ring, material, y) {
  const shape = ringToShape(ring)
  const geo = new THREE.ShapeGeometry(shape, 1)
  geo.rotateX(-Math.PI / 2)
  const mesh = new THREE.Mesh(geo, material)
  mesh.position.y = y
  return mesh
}

function makeOutline(ring, material, y) {
  const pts = ring.map((pt) => {
    const p = csProject(pt[0], pt[1])
    return new THREE.Vector3(p.x, y, p.z)
  })
  const geo = new THREE.BufferGeometry().setFromPoints(pts)
  return new THREE.LineLoop(geo, material)
}

// 把多段折线扩成带状三角面（合并为一个 BufferGeometry）
function buildRibbonGeometry(polylines, width, y) {
  const positions = []
  const indices = []
  let vi = 0
  const half = width / 2
  polylines.forEach((pts) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]
      const b = pts[i + 1]
      const dx = b.x - a.x
      const dz = b.z - a.z
      const len = Math.hypot(dx, dz)
      if (len < 0.001) continue
      const nx = (-dz / len) * half
      const nz = (dx / len) * half
      // 4 个顶点：a+, a-, b-, b+
      positions.push(a.x + nx, y, a.z + nz, a.x - nx, y, a.z - nz, b.x - nx, y, b.z - nz, b.x + nx, y, b.z + nz)
      indices.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3)
      vi += 4
    }
  })
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  return geo
}

function samplePath(path, dist) {
  const { pts, cum } = path
  const d = Math.max(0, Math.min(path.len - 0.001, dist))
  let lo = 0
  let hi = cum.length - 1
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1
    if (cum[mid] <= d) lo = mid
    else hi = mid
  }
  const segLen = cum[hi] - cum[lo] || 1
  const t = (d - cum[lo]) / segLen
  return {
    x: pts[lo].x + (pts[hi].x - pts[lo].x) * t,
    z: pts[lo].z + (pts[hi].z - pts[lo].z) * t
  }
}

/**
 * 创建 3D 城市场景
 * @param {HTMLElement} container 挂载容器
 * @param {Object} options { markers, zones, layers, timeOfDay, onPick, onHover, onZone, onZoom }
 */
export function createCityScene(container, options = {}) {
  if (!container) throw new Error('container required')
  const rnd = mulberry32(20261222)
  const { markers = [], zones = [], layers = {}, onPick, onHover, onZone, onZoom } = options

  // ---------- renderer ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;'
  container.appendChild(renderer.domElement)

  const width = Math.max(container.clientWidth, 320)
  const height = Math.max(container.clientHeight, 240)
  renderer.setSize(width, height, false)

  // ---------- scene / camera ----------
  const scene = new THREE.Scene()
  const NIGHT_BG = new THREE.Color(0x040f26)
  const DAY_BG = new THREE.Color(0x0e3a6e)
  scene.background = NIGHT_BG.clone()
  scene.fog = new THREE.FogExp2(0x040f26, 0.00078)

  const camera = new THREE.PerspectiveCamera(40, width / height, 1, 8000)
  camera.position.copy(DEFAULT_CAM)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.copy(DEFAULT_TARGET)
  controls.enableDamping = true
  controls.dampingFactor = 0.07
  controls.rotateSpeed = 0.55
  controls.zoomSpeed = 0.85
  controls.panSpeed = 0.8
  controls.minDistance = 190
  controls.maxDistance = 1900
  controls.minPolarAngle = 0.24
  controls.maxPolarAngle = Math.PI / 2 - 0.1
  controls.screenSpacePanning = false
  controls.update()

  // ---------- lights ----------
  const hemi = new THREE.HemisphereLight(0x9cc8ff, 0x081a34, 0.95)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight(0xbcdcff, 1.1)
  sun.position.set(320, 560, 220)
  scene.add(sun)
  const warm = new THREE.DirectionalLight(0xffb066, 0.6)
  warm.position.set(-320, 220, -300)
  scene.add(warm)

  // ---------- 地面 / 网格 / 底盘辉光 ----------
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(2200, 2200),
    new THREE.MeshStandardMaterial({ color: 0x05142e, roughness: 0.96, metalness: 0.06 })
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -1.2
  scene.add(ground)

  const grid = new THREE.GridHelper(1400, 28, 0x1c4c8f, 0x0e2a56)
  grid.position.y = 0.02
  grid.material.transparent = true
  grid.material.opacity = 0.2
  scene.add(grid)

  const glowTex = makeRadialTexture()
  const groundGlowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0x2f7dff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
  const groundGlow = new THREE.Sprite(groundGlowMat)
  groundGlow.position.set(0, 3, 0)
  groundGlow.scale.set(1250, 1250, 1)
  scene.add(groundGlow)

  // 地图外框发光边
  const framePts = [
    [CS_VIEW.lngMin, CS_VIEW.latMin], [CS_VIEW.lngMax, CS_VIEW.latMin],
    [CS_VIEW.lngMax, CS_VIEW.latMax], [CS_VIEW.lngMin, CS_VIEW.latMax]
  ].map(([lng, lat]) => {
    const p = csProject(lng, lat)
    return new THREE.Vector3(p.x, MAP_TOP + 1.6, p.z)
  })
  const frameMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
  const frame = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(framePts), frameMat)
  scene.add(frame)

  // ---------- 行政区划 3D 板块 ----------
  const DISTRICT_COLORS = [0x12418a, 0x174a9a, 0x103a7e, 0x1b52a8, 0x154592, 0x0e356f, 0x0c3168]
  const districtMats = []
  const boundaryMat = new THREE.LineBasicMaterial({ color: 0x7cc4ff, transparent: true, opacity: 0.85 })
  CS_DISTRICTS.forEach((d, di) => {
    const col = DISTRICT_COLORS[di % DISTRICT_COLORS.length]
    const mat = new THREE.MeshStandardMaterial({
      color: col, emissive: col, emissiveIntensity: 0.5,
      roughness: 0.8, metalness: 0.22
    })
    districtMats.push(mat)
    d.r.forEach((ring) => {
      if (ring.length < 3) return
      const shape = ringToShape(ring)
      const geo = new THREE.ExtrudeGeometry(shape, { depth: CS_PLATE_HEIGHT, bevelEnabled: false, curveSegments: 1 })
      geo.rotateX(-Math.PI / 2)
      const mesh = new THREE.Mesh(geo, mat)
      scene.add(mesh)
      scene.add(makeOutline(ring, boundaryMat, MAP_TOP + 0.4))
    })
  })

  // ---------- 水体（湘江 / 梅溪湖 / 月湖） ----------
  const waterMat = new THREE.MeshBasicMaterial({ color: 0x1a6ae0, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false })
  const waterEdgeMat = new THREE.LineBasicMaterial({ color: 0x9be7ff, transparent: true, opacity: 0.9 })
  CS_WATER.forEach((w) => {
    w.r.forEach((ring) => {
      if (ring.length < 3) return
      scene.add(makeFlatMesh(ring, waterMat, MAP_TOP + 0.55))
      scene.add(makeOutline(ring, waterEdgeMat, MAP_TOP + 0.7))
    })
  })
  // 湘江中心亮带（保证江面在深色底图上清晰醒目）
  const riverAnchors = [
    [112.956, 28.118], [112.958, 28.14], [112.960, 28.162], [112.963, 28.178],
    [112.967, 28.192], [112.971, 28.206], [112.975, 28.222], [112.980, 28.242],
    [112.985, 28.262], [112.989, 28.282], [112.992, 28.30]
  ]
  const riverCenterPath = (() => {
    const pts = riverAnchors.map(([lng, lat]) => { const p = csProject(lng, lat); return { x: p.x, z: p.z } })
    const cum = [0]
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z))
    return { pts, cum, len: cum[cum.length - 1] }
  })()
  const riverCoreMat = new THREE.MeshBasicMaterial({
    color: 0x4db8ff, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  })
  {
    const coreGeo = buildRibbonGeometry([riverCenterPath.pts], 11, MAP_TOP + 0.9)
    const core = new THREE.Mesh(coreGeo, riverCoreMat)
    core.renderOrder = 2
    scene.add(core)
  }

  // ---------- 绿地 / 山体 / 岛屿 ----------
  const parkMat = new THREE.MeshBasicMaterial({ color: 0x0f5c4a, transparent: true, opacity: 0.82, depthWrite: false })
  const islandMat = new THREE.MeshBasicMaterial({ color: 0x146b55, transparent: true, opacity: 0.95, depthWrite: false })
  const parkEdgeMat = new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.55 })
  CS_PARKS.forEach((p) => {
    p.r.forEach((ring) => {
      if (ring.length < 3) return
      const mat = p.k === 'island' ? islandMat : parkMat
      scene.add(makeFlatMesh(ring, mat, MAP_TOP + 0.62))
      scene.add(makeOutline(ring, parkEdgeMat, MAP_TOP + 0.75))
    })
  })

  // ---------- 路网（分级发光带） ----------
  const roadClasses = {
    f: { width: 5.4, color: 0x7bd0ff, opacity: 0.92, mat: null },
    m: { width: 3.3, color: 0x3f8eff, opacity: 0.82, mat: null },
    s: { width: 1.9, color: 0x2f6ed6, opacity: 0.6, mat: null }
  }
  Object.keys(roadClasses).forEach((k) => {
    const rc = roadClasses[k]
    rc.mat = new THREE.MeshBasicMaterial({
      color: rc.color, transparent: true, opacity: rc.opacity,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    })
    const polylines = CS_ROADS.filter((r) => r.c === k).map((r) => r.p.map((pt) => {
      const p = csProject(pt[0], pt[1])
      return { x: p.x, z: p.z }
    }))
    if (!polylines.length) return
    const geo = buildRibbonGeometry(polylines, rc.width, MAP_TOP + 0.95)
    const mesh = new THREE.Mesh(geo, rc.mat)
    mesh.renderOrder = 2
    scene.add(mesh)
  })

  // ---------- 道路流光粒子（沿快速路/主干道实际路径移动） ----------
  const realFlowPaths = []
  CS_ROADS.forEach((r) => {
    if (r.c === 'f' || r.c === 'm') {
      const pts = r.p.map((pt) => { const p = csProject(pt[0], pt[1]); return { x: p.x, z: p.z } })
      const cum = [0]
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z))
      const len = cum[cum.length - 1]
      if (len >= 60) realFlowPaths.push({ pts, cum, len })
    }
  })
  const flowCount = 140
  const flowPos = new Float32Array(flowCount * 3)
  const flows = []
  for (let i = 0; i < flowCount; i++) {
    if (!realFlowPaths.length) break
    const pi = Math.floor(rnd() * realFlowPaths.length)
    const path = realFlowPaths[pi]
    const d = rnd() * path.len
    const dir = rnd() < 0.5 ? 1 : -1
    const speed = 34 + rnd() * 54
    const p = samplePath(path, d)
    flowPos[i * 3] = p.x
    flowPos[i * 3 + 1] = MAP_TOP + 3.2
    flowPos[i * 3 + 2] = p.z
    flows.push({ pi, d, dir, speed })
  }
  const flowGeo = new THREE.BufferGeometry()
  flowGeo.setAttribute('position', new THREE.BufferAttribute(flowPos, 3))
  const flowMat = new THREE.PointsMaterial({
    color: 0x9be7ff, size: 8.5, map: glowTex, transparent: true, opacity: 0.95,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  })
  const flowPoints = new THREE.Points(flowGeo, flowMat)
  flowPoints.renderOrder = 4
  scene.add(flowPoints)

  // ---------- 湘江水面流动光点（沿江中心线飘动） ----------
  const riverFlowCount = 42
  const riverFlowPos = new Float32Array(riverFlowCount * 3)
  const riverFlows = []
  for (let i = 0; i < riverFlowCount; i++) {
    const d = rnd() * riverCenterPath.len
    const lateral = (rnd() - 0.5) * 22
    const p = samplePath(riverCenterPath, d)
    riverFlowPos[i * 3] = p.x + lateral
    riverFlowPos[i * 3 + 1] = MAP_TOP + 1.6
    riverFlowPos[i * 3 + 2] = p.z
    riverFlows.push({ d, speed: 10 + rnd() * 16, lateral })
  }
  const riverFlowGeo = new THREE.BufferGeometry()
  riverFlowGeo.setAttribute('position', new THREE.BufferAttribute(riverFlowPos, 3))
  const riverFlowMat = new THREE.PointsMaterial({
    color: 0x7dd3fc, size: 7, map: glowTex, transparent: true, opacity: 0.85,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  })
  const riverFlowPoints = new THREE.Points(riverFlowGeo, riverFlowMat)
  riverFlowPoints.renderOrder = 3
  scene.add(riverFlowPoints)

  // ---------- 主要道路名称标签 ----------
  const roadLabelObjs = []
  CS_ROAD_LABELS.forEach((rl) => {
    const { tex, aspect } = makeLabelTexture(rl.n, { color: '#bfe3ff', bg: 'rgba(4, 16, 40, 0.42)', border: null, fontSize: 24 })
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, opacity: 0.82 })
    const sprite = new THREE.Sprite(mat)
    const p = csProject(rl.lng, rl.lat)
    sprite.position.set(p.x, MAP_TOP + 12, p.z)
    const h = 8.4
    sprite.scale.set(h * aspect, h, 1)
    sprite.renderOrder = 30
    scene.add(sprite)
    roadLabelObjs.push({ sprite, baseW: h * aspect, baseH: h })
  })

  // ---------- 地标（标注 + 光点 + 关键地标光柱） ----------
  const LANDMARK_COLORS = {
    center: '#fbbf24', hub: '#38bdf8', scenic: '#34d399', zone: '#f472b6'
  }
  const landmarkObjs = []
  const beamTex = makeBeamTexture()
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex, transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  })
  const towerGlows = []
  const beamLandmarks = new Set(['橘子洲', '长沙南站', '梅溪湖'])
  CS_LANDMARKS.forEach((lm, i) => {
    const p = csProject(lm.lng, lm.lat)
    const color = LANDMARK_COLORS[lm.k] || '#38bdf8'
    // 底部光点
    const dotMat = new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(color), transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
    const dot = new THREE.Sprite(dotMat)
    dot.position.set(p.x, MAP_TOP + 2.2, p.z)
    dot.scale.set(15, 15, 1)
    dot.renderOrder = 35
    scene.add(dot)
    // 文本标签
    const { tex, aspect } = makeLabelTexture(lm.n, { color: '#e6f6ff', bg: 'rgba(6, 22, 52, 0.66)', border: `rgba(125, 211, 252, 0.5)`, fontSize: 27, bold: true })
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, opacity: 0.95 })
    const label = new THREE.Sprite(mat)
    label.position.set(p.x, MAP_TOP + 26, p.z)
    const h = 10.4
    label.scale.set(h * aspect, h, 1)
    label.renderOrder = 45
    scene.add(label)
    landmarkObjs.push({ sprite: label, dot, baseW: h * aspect, baseH: h, baseDot: 12, phase: i * 0.7 })
    // 关键地标光柱
    if (beamLandmarks.has(lm.n)) {
      const beamH = 210
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(20, 1.8, beamH, 20, 1, true), beamMat)
      beam.position.set(p.x, MAP_TOP + beamH / 2, p.z)
      scene.add(beam)
      const glowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0x7dd3fc, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false })
      const glow = new THREE.Sprite(glowMat)
      glow.position.set(p.x, MAP_TOP + 6, p.z)
      glow.scale.set(72, 72, 1)
      scene.add(glow)
      towerGlows.push({ glow, phase: i * 1.1, base: 72 })
    }
  })

  // ---------- 空中粒子 ----------
  const dustCount = 170
  const dustPos = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (rnd() - 0.5) * 1000
    dustPos[i * 3 + 1] = MAP_TOP + 20 + rnd() * 280
    dustPos[i * 3 + 2] = (rnd() - 0.5) * 900
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const dustMat = new THREE.PointsMaterial({
    color: 0x8fd0ff, size: 3.2, map: glowTex, transparent: true, opacity: 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  })
  const dust = new THREE.Points(dustGeo, dustMat)
  scene.add(dust)

  // ---------- 设备点位（Sprite，按真实经纬度定位） ----------
  const markerTextures = {}
  Object.keys(TONE_COLOR).forEach((tone) => { markerTextures[tone] = makeMarkerTexture(TONE_COLOR[tone]) })
  const markerMap = new Map()
  const markerPickables = []
  markers.forEach((m) => {
    const tone = TONE_COLOR[m.tone] ? m.tone : 'cyan'
    const mat = new THREE.SpriteMaterial({
      map: markerTextures[tone], transparent: true, depthTest: false, depthWrite: false,
      blending: THREE.AdditiveBlending, opacity: 1
    })
    const sprite = new THREE.Sprite(mat)
    const p = (typeof m.lng === 'number' && typeof m.lat === 'number')
      ? csProject(m.lng, m.lat)
      : { x: (m.x - 50) * 8.66, z: (m.y - 52) * 7.6 }
    sprite.position.set(p.x, MAP_TOP + 30, p.z)
    sprite.scale.set(34, 34, 1)
    sprite.renderOrder = 60
    sprite.userData.markerId = m.id
    scene.add(sprite)
    markerPickables.push(sprite)
    markerMap.set(m.id, { sprite, def: m, wx: p.x, wz: p.z, baseScale: 34, phase: rnd() * Math.PI * 2, tone })
  })

  // ---------- 片区标签（Sprite，取片区设备经纬度中心；错位排布避免中心区重叠） ----------
  const ZONE_LABEL_OFFSET = {
    湘江风光带: { dx: -42, dz: -20, dy: 64 },
    五一商圈: { dx: -8, dz: 0, dy: 84 },
    芙蓉广场: { dx: 26, dz: 0, dy: 54 },
    解放西片区: { dx: -10, dz: 10, dy: 26 },
    麓山片区: { dx: 0, dz: 0, dy: 62 },
    高新技术产业开发区: { dx: 0, dz: 0, dy: 62 },
    人民东路片区: { dx: 0, dz: 0, dy: 62 }
  }
  const zoneMap = new Map()
  const zonePickables = []
  zones.forEach((z) => {
    let wx, wz
    if (typeof z.lng === 'number' && typeof z.lat === 'number') {
      const p = csProject(z.lng, z.lat)
      wx = p.x; wz = p.z
    } else {
      wx = z.x || 0; wz = z.z || 0
    }
    const off = ZONE_LABEL_OFFSET[z.name] || { dx: 0, dz: 0, dy: 62 }
    const tex = makeZoneTexture(z.name)
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, opacity: 0.96 })
    const sprite = new THREE.Sprite(mat)
    sprite.position.set(wx + off.dx, MAP_TOP + off.dy, wz + off.dz)
    sprite.scale.set(88, 21.5, 1)
    sprite.renderOrder = 50
    sprite.userData.zoneName = z.name
    sprite.userData.baseDy = off.dy
    scene.add(sprite)
    zonePickables.push(sprite)
    zoneMap.set(z.name, { name: z.name, x: wx, z: wz, dy: off.dy })
  })

  // ---------- 状态 ----------
  let viewMode = '3d'
  let selectedId = null
  let alarmFocus = false
  let rafId = 0
  let disposed = false
  let tween = null
  const clock = new THREE.Clock()
  let elapsed = 0
  const baseDistance = DEFAULT_CAM.distanceTo(DEFAULT_TARGET)
  let lastZoomPct = 100

  // ---------- 图层 ----------
  function setLayers(layerMap = {}) {
    markerPickables.forEach((s) => {
      const id = s.userData.markerId
      const rec = markerMap.get(id)
      if (!rec) return
      const on = layerMap[rec.def.layer] !== false
      s.visible = on
    })
  }
  setLayers(layers)

  // ---------- 选中 / 告警聚焦 ----------
  function setSelected(id) {
    selectedId = id || null
  }
  function setAlarmFocus(on) {
    alarmFocus = !!on
  }

  // ---------- 昼夜 ----------
  function dayFactor(h) {
    if (h >= 8 && h <= 17) return 1
    if (h > 17 && h < 20) return 1 - (h - 17) / 3
    if (h > 5 && h < 8) return (h - 5) / 3
    return 0
  }
  function setTimeOfDay(hour = 20) {
    const f = dayFactor(hour)
    const night = 1 - f
    scene.background.copy(NIGHT_BG).lerp(DAY_BG, f)
    if (scene.fog) {
      scene.fog.color.copy(NIGHT_BG).lerp(DAY_BG, f)
      scene.fog.density = 0.00078 - 0.00032 * f
    }
    districtMats.forEach((m) => { m.emissiveIntensity = 0.2 + 0.42 * night })
    boundaryMat.opacity = 0.45 + 0.42 * night
    roadClasses.f.mat.opacity = 0.45 + 0.47 * night
    roadClasses.m.mat.opacity = 0.35 + 0.47 * night
    roadClasses.s.mat.opacity = 0.2 + 0.4 * night
    waterMat.opacity = 0.72 + 0.23 * night
    waterEdgeMat.opacity = 0.5 + 0.4 * night
    riverCoreMat.opacity = 0.3 + 0.3 * night
    beamMat.opacity = 0.16 + 0.7 * night
    groundGlowMat.opacity = 0.16 + 0.34 * night
    dustMat.opacity = 0.25 + 0.3 * night
    flowMat.opacity = 0.45 + 0.5 * night
    riverFlowMat.opacity = 0.4 + 0.45 * night
    hemi.intensity = 0.78 + 0.55 * f
    sun.intensity = 0.9 + 1.5 * f
    warm.intensity = 0.2 + 0.45 * night
    renderer.toneMappingExposure = 1.02 + 0.14 * night
    frameMat.opacity = 0.4 + 0.4 * night
  }
  setTimeOfDay(19.5)

  // ---------- 相机补间 ----------
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
  function startTween(toPos, toTarget, dur = 900) {
    tween = {
      fromPos: camera.position.clone(),
      toPos: toPos.clone(),
      fromTarget: controls.target.clone(),
      toTarget: toTarget.clone(),
      t: 0,
      dur
    }
  }
  controls.addEventListener('start', () => { tween = null })

  function setViewMode(mode) {
    if (mode === viewMode) return
    viewMode = mode
    if (mode === '2d') {
      controls.enableRotate = false
      controls.minPolarAngle = 0
      controls.maxPolarAngle = 0.02
      startTween(new THREE.Vector3(0, 1500, 1.5), new THREE.Vector3(0, 0, 0), 900)
    } else {
      controls.minPolarAngle = 0.24
      controls.maxPolarAngle = Math.PI / 2 - 0.1
      controls.enableRotate = true
      startTween(DEFAULT_CAM.clone(), DEFAULT_TARGET.clone(), 900)
    }
  }

  function flyToMarker(id) {
    const rec = markerMap.get(id)
    if (!rec) return
    const target = new THREE.Vector3(rec.wx, MAP_TOP + 16, rec.wz)
    if (viewMode === '2d') {
      startTween(new THREE.Vector3(rec.wx, 960, rec.wz + 1.5), new THREE.Vector3(rec.wx, 0, rec.wz), 900)
      return
    }
    const dir = camera.position.clone().sub(controls.target)
    dir.y = Math.max(dir.y, 240)
    dir.normalize()
    startTween(target.clone().add(dir.multiplyScalar(440)), target, 900)
  }

  function focusZone(name) {
    const z = zoneMap.get(name)
    if (!z) return
    if (viewMode === '2d') {
      startTween(new THREE.Vector3(z.x, 1120, z.z + 1.5), new THREE.Vector3(z.x, 0, z.z), 1000)
      return
    }
    startTween(new THREE.Vector3(z.x + 300, 440, z.z + 450), new THREE.Vector3(z.x, MAP_TOP + 8, z.z), 1000)
  }

  function resetView() {
    if (viewMode === '2d') startTween(new THREE.Vector3(0, 1500, 1.5), new THREE.Vector3(0, 0, 0), 800)
    else startTween(DEFAULT_CAM.clone(), DEFAULT_TARGET.clone(), 800)
  }

  function zoomBy(factor) {
    const dir = camera.position.clone().sub(controls.target)
    const dist = dir.length()
    const next = THREE.MathUtils.clamp(dist * factor, controls.minDistance, controls.maxDistance)
    camera.position.copy(controls.target).add(dir.setLength(next))
    controls.update()
  }

  // ---------- 尺寸 ----------
  function resize() {
    if (disposed) return
    const w = Math.max(container.clientWidth, 200)
    const h = Math.max(container.clientHeight, 160)
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(container)

  // ---------- 拾取 ----------
  const raycaster = new THREE.Raycaster()
  const pointerNdc = new THREE.Vector2()
  let hoverId = null
  const downInfo = { x: 0, y: 0, t: 0 }

  function updatePointer(e) {
    const rect = renderer.domElement.getBoundingClientRect()
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
  }
  function pickMarker() {
    raycaster.setFromCamera(pointerNdc, camera)
    const vis = markerPickables.filter((s) => s.visible)
    const hits = raycaster.intersectObjects(vis, false)
    if (hits.length) return hits[0].object.userData.markerId
    return null
  }
  function pickZone() {
    raycaster.setFromCamera(pointerNdc, camera)
    const hits = raycaster.intersectObjects(zonePickables, false)
    if (hits.length) return hits[0].object.userData.zoneName
    return null
  }
  function onPointerMove(e) {
    if (e.buttons) {
      if (hoverId) { hoverId = null; onHover && onHover(null) }
      return
    }
    updatePointer(e)
    const id = pickMarker()
    if (id !== hoverId) {
      hoverId = id
      renderer.domElement.style.cursor = id ? 'pointer' : 'grab'
      onHover && onHover(id ? { id, clientX: e.clientX, clientY: e.clientY } : null)
    } else if (id) {
      onHover && onHover({ id, clientX: e.clientX, clientY: e.clientY })
    }
  }
  function onPointerDown(e) {
    downInfo.x = e.clientX; downInfo.y = e.clientY; downInfo.t = performance.now()
    renderer.domElement.style.cursor = 'grabbing'
  }
  function onPointerUp(e) {
    renderer.domElement.style.cursor = hoverId ? 'pointer' : 'grab'
    const dx = e.clientX - downInfo.x
    const dy = e.clientY - downInfo.y
    const dt = performance.now() - downInfo.t
    if (Math.hypot(dx, dy) > 6 || dt > 520) return
    updatePointer(e)
    const mid = pickMarker()
    if (mid) { onPick && onPick(mid); return }
    const zname = pickZone()
    if (zname) { onZone && onZone(zname); return }
    onPick && onPick(null)
  }
  function onPointerLeave() {
    if (hoverId) { hoverId = null; onHover && onHover(null) }
  }

  const el = renderer.domElement
  el.addEventListener('pointermove', onPointerMove)
  el.addEventListener('pointerdown', onPointerDown)
  el.addEventListener('pointerup', onPointerUp)
  el.addEventListener('pointerleave', onPointerLeave)

  // ---------- 动画循环 ----------
  function animate() {
    if (disposed) return
    rafId = requestAnimationFrame(animate)
    const dt = Math.min(clock.getDelta(), 0.05)
    elapsed += dt

    // 相机补间
    if (tween) {
      tween.t += (dt * 1000) / tween.dur
      const k = easeInOut(Math.min(1, tween.t))
      camera.position.lerpVectors(tween.fromPos, tween.toPos, k)
      controls.target.lerpVectors(tween.fromTarget, tween.toTarget, k)
      camera.lookAt(controls.target)
      if (tween.t >= 1) {
        tween = null
        controls.update()
      }
    } else {
      controls.update()
    }

    // 缩放百分比回调
    if (onZoom) {
      const d = camera.position.distanceTo(controls.target)
      const pct = Math.round((baseDistance / Math.max(d, 1)) * 100)
      if (Math.abs(pct - lastZoomPct) >= 2) {
        lastZoomPct = pct
        onZoom(pct)
      }
    }

    // 依据相机距离做屏幕尺寸衰减
    const camDist = camera.position.distanceTo(controls.target)
    const att = THREE.MathUtils.clamp(camDist / baseDistance, 0.4, 1.55)

    // 地标光晕呼吸
    towerGlows.forEach((g) => {
      const s = g.base * (1 + Math.sin(elapsed * 1.8 + g.phase) * 0.14)
      g.glow.scale.set(s, s, 1)
    })

    // 道路流光沿真实路网移动
    const posAttr = flowGeo.attributes.position
    for (let i = 0; i < flowCount; i++) {
      if (!realFlowPaths.length) break
      const f = flows[i]
      if (!f) continue
      const path = realFlowPaths[f.pi]
      f.d += f.speed * dt * f.dir
      if (f.d > path.len) f.d -= path.len
      if (f.d < 0) f.d += path.len
      const p = samplePath(path, f.d)
      posAttr.array[i * 3] = p.x
      posAttr.array[i * 3 + 2] = p.z
    }
    posAttr.needsUpdate = true

    // 湘江水面流光
    const rAttr = riverFlowGeo.attributes.position
    for (let i = 0; i < riverFlowCount; i++) {
      const rf = riverFlows[i]
      rf.d += rf.speed * dt
      if (rf.d > riverCenterPath.len) rf.d -= riverCenterPath.len
      const p = samplePath(riverCenterPath, rf.d)
      rAttr.array[i * 3] = p.x + rf.lateral
      rAttr.array[i * 3 + 2] = p.z
    }
    rAttr.needsUpdate = true

    // 地标标签与点位标签：随相机距离缩放
    landmarkObjs.forEach((o) => {
      o.sprite.scale.set(o.baseW * att, o.baseH * att, 1)
      const ds = o.baseDot * att * (1 + Math.sin(elapsed * 2 + o.phase) * 0.15)
      o.dot.scale.set(ds, ds, 1)
    })
    roadLabelObjs.forEach((o) => {
      o.sprite.scale.set(o.baseW * att, o.baseH * att, 1)
    })

    // 设备点位脉冲 / 选中放大 / 告警聚焦
    markerMap.forEach((rec) => {
      const s = rec.sprite
      if (!s.visible) return
      const isSelected = selectedId === rec.def.id
      const isAlarm = rec.def.status === '告警'
      let scale = rec.baseScale * att * (1 + Math.sin(elapsed * 2.1 + rec.phase) * 0.1)
      let opacity = 1
      if (alarmFocus && !isAlarm) { opacity = 0.14; scale = rec.baseScale * att * 0.7 }
      if (isSelected) scale = rec.baseScale * att * 1.38 * (1 + Math.sin(elapsed * 4.2) * 0.08)
      s.scale.set(scale, scale, 1)
      s.material.opacity = opacity
    })

    // 片区标签轻微浮动 + 距离缩放
    zonePickables.forEach((s, i) => {
      const dy = s.userData.baseDy ?? 62
      s.position.y = MAP_TOP + dy + Math.sin(elapsed * 1.4 + i) * 1.6
      s.scale.set(88 * att, 21.5 * att, 1)
    })

    // 空中粒子缓慢旋转
    dust.rotation.y = elapsed * 0.008

    renderer.render(scene, camera)
  }
  animate()

  // ---------- 销毁 ----------
  function dispose() {
    disposed = true
    cancelAnimationFrame(rafId)
    ro.disconnect()
    el.removeEventListener('pointermove', onPointerMove)
    el.removeEventListener('pointerdown', onPointerDown)
    el.removeEventListener('pointerup', onPointerUp)
    el.removeEventListener('pointerleave', onPointerLeave)
    controls.dispose()
    const disposedSet = new Set()
    scene.traverse((o) => {
      if (o.geometry && !disposedSet.has(o.geometry)) { disposedSet.add(o.geometry); o.geometry.dispose() }
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material]
        mats.forEach((m) => {
          if (disposedSet.has(m)) return
          disposedSet.add(m)
          ;['map', 'emissiveMap'].forEach((k) => { if (m[k] && m[k].dispose) m[k].dispose() })
          m.dispose()
        })
      }
    })
    renderer.dispose()
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement)
    }
  }

  return {
    setLayers,
    setSelected,
    setAlarmFocus,
    setTimeOfDay,
    setViewMode,
    flyToMarker,
    focusZone,
    resetView,
    zoomBy,
    resize,
    dispose
  }
}
