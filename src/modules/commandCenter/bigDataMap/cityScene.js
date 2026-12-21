/**
 * 智光云枢 · 数据概览大屏 · three.js WebGL 真 3D 城市场景引擎
 * - 等距/透视 3D 城市：建筑群（InstancedMesh + 窗格夜光贴图）、湘江水系、绿地、发光路网、地标塔光束、
 *   空中粒子、道路流光粒子
 * - 交互：OrbitControls 旋转/缩放/平移、Raycaster 点位拾取与片区拾取、悬停回调、相机平滑飞行
 * - 昼夜：setTimeOfDay 0-24 控制天空/雾效/窗光/路灯光/光束强度
 * - 2D/3D：setViewMode 在透视 3D 与俯视 2D 间平滑切换
 */
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const TONE_COLOR = {
  cyan: '#38bdf8',
  red: '#fb7185',
  green: '#34d399',
  amber: '#fbbf24',
  pink: '#f472b6'
}
const TONE_HEX = { cyan: 0x38bdf8, red: 0xfb7185, green: 0x34d399, amber: 0xfbbf24, pink: 0xf472b6 }

const DEFAULT_CAM = new THREE.Vector3(520, 650, 830)
const DEFAULT_TARGET = new THREE.Vector3(0, 10, 0)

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

function makeWindowTexture(rnd) {
  const c = makeCanvas(64, 128)
  const ctx = c.getContext('2d')
  const bg = ctx.createLinearGradient(0, 0, 0, 128)
  bg.addColorStop(0, '#1c4a8f')
  bg.addColorStop(1, '#0a2350')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 64, 128)
  const cols = 5
  const rows = 10
  const cw = 64 / cols
  const ch = 128 / rows
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const lit = rnd() < 0.44
      ctx.globalAlpha = lit ? 0.55 + rnd() * 0.45 : 0.85
      ctx.fillStyle = lit ? (rnd() < 0.7 ? '#ffd27a' : '#7dd3fc') : '#0e2c5f'
      ctx.fillRect(col * cw + 2.4, r * ch + 2.6, cw - 4.8, ch - 5.2)
    }
  }
  ctx.globalAlpha = 1
  return canvasTexture(c)
}

function makeWaterTexture() {
  const c = makeCanvas(64, 256)
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#0a3a7d'
  ctx.fillRect(0, 0, 64, 256)
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = `rgba(125, 211, 252, ${0.15 + Math.random() * 0.5})`
    ctx.lineWidth = 1 + Math.random() * 1.6
    const y = Math.random() * 256
    const x = Math.random() * 64
    const len = 6 + Math.random() * 22
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + len, y + (Math.random() - 0.5) * 3)
    ctx.stroke()
  }
  const t = canvasTexture(c)
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.RepeatWrapping
  return t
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
  // 圆角底板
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
  // 两侧亮条
  ctx.fillStyle = '#7dd3fc'
  ctx.fillRect(18, 36, 6, 16)
  ctx.fillRect(336, 36, 6, 16)
  // 文字
  ctx.fillStyle = '#e0f2fe'
  ctx.font = 'bold 34px "PingFang SC", "Microsoft YaHei", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(56, 189, 248, 0.9)'
  ctx.shadowBlur = 12
  ctx.fillText(name, 180, 46)
  return canvasTexture(c)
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
  const t = canvasTexture(c, false)
  return t
}

/**
 * 创建 3D 城市场景
 * @param {HTMLElement} container 挂载容器
 * @param {Object} options { markers, zones, layers, onPick, onHover, onZone, onZoom }
 * @returns API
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
  scene.fog = new THREE.FogExp2(0x040f26, 0.00095)

  const camera = new THREE.PerspectiveCamera(40, width / height, 1, 8000)
  camera.position.copy(DEFAULT_CAM)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.target.copy(DEFAULT_TARGET)
  controls.enableDamping = true
  controls.dampingFactor = 0.07
  controls.rotateSpeed = 0.55
  controls.zoomSpeed = 0.85
  controls.panSpeed = 0.8
  controls.minDistance = 220
  controls.maxDistance = 1700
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

  // ---------- 地面 ----------
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1400, 1400),
    new THREE.MeshStandardMaterial({ color: 0x061631, roughness: 0.95, metalness: 0.08 })
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.2
  scene.add(ground)

  const grid = new THREE.GridHelper(1200, 24, 0x1c4c8f, 0x0e2a56)
  grid.position.y = 0.15
  grid.material.transparent = true
  grid.material.opacity = 0.32
  scene.add(grid)

  // 中心地面辉光
  const glowTex = makeRadialTexture()
  const groundGlowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0x2f7dff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false })
  const groundGlow = new THREE.Sprite(groundGlowMat)
  groundGlow.position.set(0, 4, 0)
  groundGlow.scale.set(980, 980, 1)
  scene.add(groundGlow)

  // ---------- 水系（湘江） ----------
  const waterTex = makeWaterTexture()
  const riverBase = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 900),
    new THREE.MeshBasicMaterial({ color: 0x0a3b82, transparent: true, opacity: 0.72, depthWrite: false })
  )
  riverBase.rotation.x = -Math.PI / 2
  riverBase.position.set(-320, 0.3, 0)
  scene.add(riverBase)

  const riverShimmerMat = new THREE.MeshBasicMaterial({ map: waterTex, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
  const riverShimmer = new THREE.Mesh(new THREE.PlaneGeometry(150, 900), riverShimmerMat)
  riverShimmer.rotation.x = -Math.PI / 2
  riverShimmer.position.set(-320, 0.5, 0)
  scene.add(riverShimmer)

  const bankMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false })
  ;[-244, -396].forEach((x) => {
    const bank = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 900), bankMat)
    bank.rotation.x = -Math.PI / 2
    bank.position.set(x, 0.6, 0)
    scene.add(bank)
  })

  // ---------- 道路 ----------
  const roadMat = new THREE.MeshBasicMaterial({ color: 0x17488f, transparent: true, opacity: 0.62, depthWrite: false })
  const roadGlowMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })
  const roadGeoH = new THREE.PlaneGeometry(840, 15)
  const roadGeoCenterH = new THREE.PlaneGeometry(840, 1.6)
  const bounds = [-400, -300, -200, -100, 0, 100, 200, 300, 400]
  bounds.forEach((b) => {
    const h1 = new THREE.Mesh(roadGeoH, roadMat); h1.rotation.x = -Math.PI / 2; h1.position.set(0, 0.25, b); scene.add(h1)
    const v1 = new THREE.Mesh(roadGeoH, roadMat); v1.rotation.x = -Math.PI / 2; v1.rotation.z = Math.PI / 2; v1.position.set(b, 0.26, 0); scene.add(v1)
    const h2 = new THREE.Mesh(roadGeoCenterH, roadGlowMat); h2.rotation.x = -Math.PI / 2; h2.position.set(0, 0.3, b); scene.add(h2)
    const v2 = new THREE.Mesh(roadGeoCenterH, roadGlowMat); v2.rotation.x = -Math.PI / 2; v2.rotation.z = Math.PI / 2; v2.position.set(b, 0.31, 0); scene.add(v2)
  })

  // ---------- 绿地/广场 ----------
  const parks = [[1, 1], [2, 5], [5, 2], [6, 6], [5, 5]]
  const parkMat = new THREE.MeshBasicMaterial({ color: 0x115e4c, transparent: true, opacity: 0.85, depthWrite: false })
  const plazaMat = new THREE.MeshBasicMaterial({ color: 0x1b4f8f, transparent: true, opacity: 0.8, depthWrite: false })
  parks.forEach(([ix, iy], i) => {
    const cx = -400 + ix * 100 + 50
    const cz = -400 + iy * 100 + 50
    const p = new THREE.Mesh(new THREE.PlaneGeometry(74, 74), i === 4 ? plazaMat : parkMat)
    p.rotation.x = -Math.PI / 2
    p.position.set(cx, 0.2, cz)
    scene.add(p)
  })

  // ---------- 建筑群（InstancedMesh） ----------
  const winTex = makeWindowTexture(rnd)
  const buildingMat = new THREE.MeshStandardMaterial({
    map: winTex,
    emissiveMap: winTex,
    emissive: 0xffffff,
    emissiveIntensity: 1.05,
    color: 0xb9d6ff,
    roughness: 0.62,
    metalness: 0.18
  })
  const cellXs = []
  for (let i = 0; i < 8; i++) cellXs.push(-400 + i * 100 + 50)

  const isParkCell = (ix, iy) => parks.some(([x, y]) => x === ix && y === iy)
  const skipBuildings = new Set(['3,3', '4,3', '3,4']) // 市中心留出地标广场
  const buildingDefs = []
  for (let ix = 0; ix < 8; ix++) {
    for (let iy = 0; iy < 8; iy++) {
      if (isParkCell(ix, iy) || skipBuildings.has(`${ix},${iy}`)) continue
      const cx = cellXs[ix]
      const cz = cellXs[iy]
      const w = 62 + rnd() * 18
      const d = 62 + rnd() * 18
      let h = 28 + rnd() * 130
      const nearCenter = Math.abs(cx) < 170 && Math.abs(cz) < 170
      if (nearCenter) h = Math.max(h, 90 + rnd() * 110)
      buildingDefs.push({ x: cx + (rnd() - 0.5) * 8, z: cz + (rnd() - 0.5) * 8, w, d, h })
    }
  }
  const bGeo = new THREE.BoxGeometry(1, 1, 1)
  bGeo.translate(0, 0.5, 0)
  const buildingMesh = new THREE.InstancedMesh(bGeo, buildingMat, buildingDefs.length)
  const dummy = new THREE.Object3D()
  const colorTmp = new THREE.Color()
  buildingDefs.forEach((b, i) => {
    dummy.position.set(b.x, 0, b.z)
    dummy.scale.set(b.w, b.h, b.d)
    dummy.updateMatrix()
    buildingMesh.setMatrixAt(i, dummy.matrix)
    const tint = 0.82 + rnd() * 0.26
    colorTmp.setRGB(0.82 * tint, 0.92 * tint, 1.0 * tint)
    buildingMesh.setColorAt(i, colorTmp)
  })
  buildingMesh.instanceMatrix.needsUpdate = true
  if (buildingMesh.instanceColor) buildingMesh.instanceColor.needsUpdate = true
  scene.add(buildingMesh)

  // ---------- 地标塔 + 光束 ----------
  const towerDefs = [
    { x: -30, z: 30, h: 300 },
    { x: 130, z: -110, h: 260 },
    { x: 190, z: 140, h: 230 }
  ]
  const beamTex = makeBeamTexture()
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  })
  const towerGlowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0x7dd3fc, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
  const towerGlows = []
  const towerMats = []
  towerDefs.forEach((t, i) => {
    const towerMat = buildingMat.clone()
    towerMat.emissiveIntensity = 1.2
    towerMats.push(towerMat)
    const tower = new THREE.Mesh(new THREE.BoxGeometry(36, t.h, 36), towerMat)
    tower.position.set(t.x, t.h / 2, t.z)
    scene.add(tower)
    // 顶部发光环
    const capMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.9 })
    const cap = new THREE.Mesh(new THREE.BoxGeometry(40, 3, 40), capMat)
    cap.position.set(t.x, t.h + 1.5, t.z)
    scene.add(cap)
    // 向上扩散的光柱
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(30, 2.4, 320, 20, 1, true), beamMat)
    beam.position.set(t.x, t.h + 160, t.z)
    scene.add(beam)
    const glow = new THREE.Sprite(towerGlowMat.clone())
    glow.position.set(t.x, t.h + 6, t.z)
    glow.scale.set(90, 90, 1)
    scene.add(glow)
    towerGlows.push({ glow, phase: i * 1.1 })
  })

  // ---------- 空中粒子 ----------
  const dustCount = 170
  const dustPos = new Float32Array(dustCount * 3)
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (rnd() - 0.5) * 1000
    dustPos[i * 3 + 1] = 20 + rnd() * 280
    dustPos[i * 3 + 2] = (rnd() - 0.5) * 1000
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3))
  const dustMat = new THREE.PointsMaterial({
    color: 0x8fd0ff, size: 3.2, map: glowTex, transparent: true, opacity: 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  })
  const dust = new THREE.Points(dustGeo, dustMat)
  scene.add(dust)

  // ---------- 道路流光粒子 ----------
  const flowCount = 150
  const flowPos = new Float32Array(flowCount * 3)
  const flows = []
  for (let i = 0; i < flowCount; i++) {
    const horizontal = i % 2 === 0
    const lane = bounds[1 + Math.floor(rnd() * 7)]
    const along = (rnd() - 0.5) * 840
    const dir = rnd() < 0.5 ? 1 : -1
    const speed = 26 + rnd() * 42
    if (horizontal) {
      flowPos[i * 3] = along
      flowPos[i * 3 + 1] = 3
      flowPos[i * 3 + 2] = lane + (rnd() - 0.5) * 8
    } else {
      flowPos[i * 3] = lane + (rnd() - 0.5) * 8
      flowPos[i * 3 + 1] = 3
      flowPos[i * 3 + 2] = along
    }
    flows.push({ horizontal, dir, speed })
  }
  const flowGeo = new THREE.BufferGeometry()
  flowGeo.setAttribute('position', new THREE.BufferAttribute(flowPos, 3))
  const flowMat = new THREE.PointsMaterial({
    color: 0x7dd3fc, size: 9, map: glowTex, transparent: true, opacity: 0.95,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  })
  const flowPoints = new THREE.Points(flowGeo, flowMat)
  scene.add(flowPoints)

  // ---------- 设备点位（Sprite） ----------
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
    const wx = (m.x - 50) * 9.0
    const wz = (m.y - 52) * 7.4
    sprite.position.set(wx, 34, wz)
    sprite.scale.set(34, 34, 1)
    sprite.renderOrder = 60
    sprite.userData.markerId = m.id
    scene.add(sprite)
    markerPickables.push(sprite)
    markerMap.set(m.id, { sprite, def: m, wx, wz, baseScale: 34, phase: rnd() * Math.PI * 2, tone })
  })
  // 应用初始图层可见性
  Object.keys(layers).forEach((k) => { /* 在下方 setLayers 中统一处理 */ })

  // ---------- 片区标签（Sprite） ----------
  const zoneMap = new Map()
  const zonePickables = []
  zones.forEach((z) => {
    const tex = makeZoneTexture(z.name)
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, opacity: 0.96 })
    const sprite = new THREE.Sprite(mat)
    sprite.position.set(z.x, 62, z.z)
    sprite.scale.set(112, 27.4, 1)
    sprite.renderOrder = 50
    sprite.userData.zoneName = z.name
    scene.add(sprite)
    zonePickables.push(sprite)
    zoneMap.set(z.name, z)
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
      if (!on && selectedId === id) { /* 保留 selected 状态，仅隐藏 */ }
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
      scene.fog.density = 0.00095 - 0.0004 * f
    }
    buildingMat.emissiveIntensity = 0.16 + 1.05 * night
    towerMats.forEach((m) => { m.emissiveIntensity = 0.18 + 1.02 * night })
    roadMat.opacity = 0.34 + 0.32 * night
    roadGlowMat.opacity = 0.22 + 0.45 * night
    beamMat.opacity = 0.18 + 0.7 * night
    groundGlowMat.opacity = 0.16 + 0.34 * night
    dustMat.opacity = 0.25 + 0.3 * night
    flowMat.opacity = 0.45 + 0.5 * night
    hemi.intensity = 0.75 + 0.55 * f
    sun.intensity = 0.9 + 1.5 * f
    warm.intensity = 0.2 + 0.45 * night
    renderer.toneMappingExposure = 1.02 + 0.14 * night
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
      startTween(new THREE.Vector3(0, 1380, 1.5), new THREE.Vector3(0, 0, 0), 900)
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
    const target = new THREE.Vector3(rec.wx, 26, rec.wz)
    if (viewMode === '2d') {
      startTween(new THREE.Vector3(rec.wx, 980, rec.wz + 1.5), new THREE.Vector3(rec.wx, 0, rec.wz), 900)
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
      startTween(new THREE.Vector3(z.x, 1080, z.z + 1.5), new THREE.Vector3(z.x, 0, z.z), 1000)
      return
    }
    startTween(new THREE.Vector3(z.x + 290, 420, z.z + 430), new THREE.Vector3(z.x, 12, z.z), 1000)
  }

  function resetView() {
    if (viewMode === '2d') startTween(new THREE.Vector3(0, 1380, 1.5), new THREE.Vector3(0, 0, 0), 800)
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
    if (e.buttons) { // 拖拽中不做悬停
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

    // 水纹流动
    waterTex.offset.y = (waterTex.offset.y + dt * 0.06) % 1

    // 地标光束呼吸
    towerGlows.forEach((g) => {
      const s = 90 * (1 + Math.sin(elapsed * 1.8 + g.phase) * 0.14)
      g.glow.scale.set(s, s, 1)
    })

    // 道路流光
    const posAttr = flowGeo.attributes.position
    for (let i = 0; i < flowCount; i++) {
      const f = flows[i]
      const step = f.speed * dt * f.dir
      if (f.horizontal) {
        let x = posAttr.array[i * 3] + step
        if (x > 420) x = -420
        if (x < -420) x = 420
        posAttr.array[i * 3] = x
      } else {
        let z = posAttr.array[i * 3 + 2] + step
        if (z > 420) z = -420
        if (z < -420) z = 420
        posAttr.array[i * 3 + 2] = z
      }
    }
    posAttr.needsUpdate = true

    // 依据相机距离做屏幕尺寸衰减：缩放/飞行时点位与片区标签保持清晰不过大
    const camDist = camera.position.distanceTo(controls.target)
    const att = THREE.MathUtils.clamp(camDist / 1160, 0.4, 1.55)

    // 点位脉冲 / 选中放大 / 告警聚焦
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
      s.position.y = 62 + Math.sin(elapsed * 1.4 + i) * 1.6
      s.scale.set(112 * att, 27.4 * att, 1)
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
          const mapKeys = ['map', 'emissiveMap']
          mapKeys.forEach((k) => { if (m[k] && m[k].dispose) m[k].dispose() })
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
