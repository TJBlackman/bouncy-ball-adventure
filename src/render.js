import * as T from 'three'
import { group, put, geo, mat, pet, robot, star, haloMap } from './models.js'
import { track, scenery } from './scenery.js'
import { path, clamp, POWERS } from './course.js'
import { boxFace, mysteryBox, playerForms } from './forms.js'

let renderer
export function createView(canvas, game) {
  if (!renderer) {
    renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setClearColor(0, 0)
  }
  const w = game.world
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  let zoom = 0
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, 1, 0.15, 112)
  scene.fog = new T.Fog(w.fog, 24, 90)
  const ambient = new T.HemisphereLight(0xfffaff, 0x97b0f4, 1.83)
  const sun = new T.DirectionalLight(0xfff2d1, 2.15)
  sun.position.set(-6, 10, 5)
  const rim = new T.DirectionalLight(0xc3fcff, 1.7)
  rim.position.set(4, 4, -7)
  scene.add(ambient, sun, rim)
  track(scene, w, game.items)
  scenery(scene, w, game.items)
  const player = group(scene)
  const bot = robot(player)
  const animateForm = playerForms(player, bot)
  const face = boxFace()
  const halo = haloMap()
  const plane = new T.PlaneGeometry(1, 1)
  const shadowMat = new T.MeshBasicMaterial({
    map: halo,
    color: 0x001f60,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  })
  const glowMats = new Map()
  function glow(parent, color, size) {
    if (!glowMats.has(color))
      glowMats.set(
        color,
        new T.SpriteMaterial({
          map: halo,
          color,
          depthWrite: false,
          transparent: true,
          opacity: 0.68,
          blending: T.AdditiveBlending,
        }),
      )
    const m = new T.Sprite(glowMats.get(color))
    m.scale.set(size, size, 1)
    parent.add(m)
    return m
  }
  function shadow(parent, size) {
    const mesh = new T.Mesh(plane, shadowMat)
    mesh.rotation.x = -Math.PI / 2
    mesh.scale.set(size, size * 0.81, 1)
    mesh.position.y = 0.036
    parent.add(mesh)
    return mesh
  }
  const shadowRoot = group(scene)
  const shade = shadow(shadowRoot, 3.4)
  const active = new Map()
  const slope = (s) => Math.atan((path(w, s + 0.2).y - path(w, s - 0.2).y) / 0.4)
  for (const item of game.items) {
    if ('jft'.includes(item.type)) continue
    const pos = path(w, item.s)
    const anchor = group(scene, pos.x + item.x, pos.y, pos.z)
    anchor.rotation.x = slope(item.s)
    const g = group(anchor)
    active.set(item, { anchor, g })
    if (item.type === 'power') {
      mysteryBox(g, face)
      glow(g, 0xff82fe, 3.5).position.z = -0.86
      shadow(anchor, 3.25)
    } else if (item.type === 'star') {
      star(g)
      glow(g, 0xffce42, 2.46)
      shadow(anchor, 2.05)
    } else if (item.type === 'pet') {
      pet(g, item.style)
      put(g, 'ring', 0xfffb95, 0, 0.1, -0.2, 1.07, 1.07, 1.75, 'glow')
      glow(g, 0xffcc68, 3)
      shadow(anchor, 2.4)
    } else if (item.type === 'b') {
      put(g, 'block', 0xff623b, 0, 0.618, 0, 1.17, 1.23, 1.12)
      put(g, 'block', 0xffac20, 0, 0.62, 0.529, 0.976, 0.98, 0.14)
      put(g, 'box', 0xfff3b4, 0, 0.62, 0.61, 0.61, 0.145, 0.03).rotation.z = 0.78
      put(g, 'box', 0xfff3b4, 0, 0.62, 0.61, 0.61, 0.145, 0.03).rotation.z = -0.78
      shadow(anchor, 2)
    } else if (item.type === 'p') {
      put(g, 'orb', item.color, 0, 0.067, 0, 2.09, 0.137, 1.56, 'gloss')
      for (let j = 0; j < 8; j++)
        put(g, 'bubble', item.color, 2.08 * Math.cos(j), 0.085, 1.57 * Math.sin(j), 0.34, 0.087, 0.39)
      put(g, 'ring', 0xffffff, 0, 0.165, 0, 1.13, 0.83, 0.58).rotation.x = Math.PI / 2
    } else {
      put(g, 'drum', 0xff245f, 0, 0.45, 0, 1.14, 0.9, 1.14)
      put(g, 'drum', 0xfff3cf, 0, 0.55, 0, 1.17, 0.26, 1.17)
      put(g, 'orb', 0xff4481, 0, 0.92, 0, 1.11, 0.41, 1.11, 'gloss')
    }
  }
  const sparks = []
  const trail = Array.from({ length: 22 }, () =>
    put(scene, 'bubble', 0x89ffff, 0, 0, 0, 0.01, 0.01, 0.01, 'glow'),
  )
  const dust = []
  const motes = new T.InstancedMesh(geo('gem'), mat(0xffffff, 'glow'), 150)
  const particleMatrix = new T.Matrix4()
  motes.frustumCulled = false
  scene.add(motes)
  for (let i = 0; i < motes.count; i++) {
    motes.setColorAt(i, new T.Color(i % 2 ? w.light : 0xffffcc))
    dust.push({
      i,
      size: 0.024 + Math.random() * 0.053,
      s: Math.random() * 90,
      x: (Math.random() - 0.5) * 32,
      y: Math.random() * 15 - 3,
    })
  }
  const rescued = []
  let aspect,
    prev = 0,
    portrait,
    trailIndex = 0
  function resize() {
    const width = window.innerWidth,
      height = window.innerHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8, Math.sqrt(2400000 / (width * height))))
    renderer.setSize(width, height, false)
    aspect = width / height
    portrait = aspect < 0.95
    camera.aspect = aspect
    camera.fov = portrait ? 68 : 54
    camera.updateProjectionMatrix()
  }
  resize()
  const sky = document.querySelector('#sky')
  function hit(item) {
    const model = active.get(item)
    if (model && item.type !== 'p') model.anchor.visible = false
    if (item.type === 'pet') {
      const buddy = model.g.children[0]
      scene.add(buddy)
      rescued.push({ buddy, born: game.time, from: item.x })
    }
    const p = path(w, item.s)
    const count = item.type === 'land' ? 5 : item.type === 'pet' || item.type === 'power' ? 24 : 12
    for (let i = 0; i < count; i++) {
      const color =
        item.color ??
        (item.type === 'b'
          ? i % 2
            ? 0xff6133
            : 0xffb725
          : item.type === 'star'
            ? 0xffdf28
            : i % 2
              ? 0xfff4af
              : w.light)
      const size = item.type === 'b' ? 0.23 : 0.058 + Math.random() * 0.08
      const m = put(
        scene,
        item.type === 'b' ? 'block' : 'gem',
        color,
        p.x + (game.power === 'kitty' && item.type === 'star' ? game.x : item.x),
        p.y + 0.7,
        p.z,
        size,
        size,
        size,
        item.type === 'b' ? 'lit' : 'glow',
      )
      sparks.push({
        m,
        vx: (Math.random() - 0.5) * 12,
        vy: 1 + Math.random() * 6,
        vz: Math.random() * -4,
        t: 0.65,
      })
    }
  }
  function draw() {
    const { s, x, h, time } = game,
      dt = time - prev
    prev = time
    if (!reduceMotion) {
      zoom += (Math.min(game.boost / 0.5, 1) - zoom) * (1 - Math.exp(-dt * 9))
      camera.fov = (portrait ? 68 : 54) + zoom * 10
      camera.updateProjectionMatrix()
    }
    const size = animateForm(game, dt)
    const cameraHeight = Math.max(-1.6, h) + Math.max(0, size - 1)
    const p = path(w, s),
      ahead = path(w, s + 7),
      back = path(w, s - 6)
    const tangent = (ahead.x - back.x) / 13
    const rise = (ahead.y - back.y) / 13
    const follow = portrait ? clamp(0.99 - aspect * 0.64, 0.45, 0.78) : 0.32
    const dist = portrait ? clamp(5.8 / aspect, 8.8, 13.2) : 8.15
    const lift = portrait ? 5.5 : 4.65
    camera.position.set(
      p.x - tangent * dist + follow * x,
      p.y + lift - rise * dist * 0.68 + cameraHeight * 0.34,
      p.z + dist,
    )
    // Stay inside the arches, including at the outer edge on a jump.
    const tunnel = game.items.find((item) => item.type === 't' && Math.abs(item.s - (s - dist) - 2.5) < 14)
    if (tunnel) {
      const f = clamp((14 - Math.abs(tunnel.s - (s - dist) - 2.5)) / 5, 0, 1)
      const rail = path(w, s - dist)
      camera.position.x += (rail.x + x * 0.38 - camera.position.x) * f
      camera.position.y += (rail.y + 4.65 - camera.position.y) * f
    }
    camera.lookAt(
      p.x + follow * x + tangent * 6,
      p.y + (portrait ? 2.2 : 1.05) + rise * 5 + cameraHeight * 0.24,
      p.z - 6,
    )
    sky.style.transform = 'translate3d(' + -tangent * 5 + '%,' + rise * 6 + '%,0) scale(1.1)'
    const animal = game.power === 'dragon' || game.power === 'kitty'
    player.position.set(
      p.x + x,
      p.y + 0.833 * size + h + (animal ? 0.116 : 0.036) * Math.abs(Math.sin(s * (animal ? 0.59 : 1.3))),
      p.z,
    )
    player.rotation.set(
      -0.1 + rise * 0.66,
      -Math.atan(tangent) * 0.75 + (game.target - x) * 0.062,
      clamp((x - game.target) * 0.16, -0.39, 0.39),
    )
    bot.orange.color.setHex(game.color)
    player.rotation.z -= Math.sign(x) * game.fall * 5
    shadowRoot.visible = !game.fall
    shadowRoot.position.set(p.x + x, p.y, p.z)
    shadowRoot.rotation.x = slope(s)
    shade.scale.set(3.4 * size + h * 0.37, 2.9 * size + h * 0.37, 1)
    for (const [item, { anchor, g }] of active) {
      anchor.visible = (!item.taken || item.type === 'p') && item.s > s - 5 && item.s < s + 78
      if (!anchor.visible) continue
      if (item.type === 'power') {
        g.position.y = 1.4 + 0.2 * Math.sin(time * 3.6 + item.s)
        g.rotation.y = time * 1.35
        g.rotation.z = 0.1 * Math.sin(time * 2)
      }
      if (item.type === 'star' || item.type === 'pet') {
        g.position.y = 1.19 + Math.sin(time * 3 + item.s) * 0.15
        g.rotation.y = -Math.atan(tangent) * 0.72 + Math.sin(time * 3 + item.s) * 0.35
        g.rotation.z = 0.14 * Math.sin(time * 3 + item.s)
        if (item.type === 'star') {
          const pull = game.power === 'kitty' ? clamp((12 - (item.s - s)) / 11, 0, 1) ** 2 : 0
          g.position.x = (x - item.x) * pull
          g.position.y += pull * (0.14 + h) + Math.sin(pull * Math.PI) * 0.65
        }
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const a = sparks[i]
      a.t -= dt
      a.m.position.x += a.vx * dt
      a.m.position.y += a.vy * dt
      a.m.position.z += a.vz * dt
      a.vy -= dt * 13
      a.m.rotation.z += dt * 6
      a.m.scale.multiplyScalar(Math.exp(-dt * 2.4))
      if (a.t <= 0) {
        scene.remove(a.m)
        sparks.splice(i, 1)
      }
    }
    for (let i = rescued.length - 1; i >= 0; i--) {
      const { buddy, born, from } = rescued[i]
      const age = time - born
      if (age > 2.4) {
        scene.remove(buddy)
        rescued.splice(i, 1)
        continue
      }
      const side = x > 1 ? -1 : 1
      const t = clamp(age * 2, 0, 1)
      const shrink = clamp((age - 1.9) * 2, 0, 1)
      buddy.scale.setScalar((1 - 0.3 * t) * (1 - shrink))
      buddy.position.set(
        p.x + from * (1 - t) + (x + side * 1.3) * t,
        p.y + 1.3 + h * 0.55 + Math.sin(t * Math.PI) * 1.8 + 0.17 * Math.sin(age * 10) + shrink * 3,
        p.z + 0.4,
      )
      buddy.rotation.y = -Math.atan(tangent)
      buddy.rotation.z = 0.23 * Math.sin(age * 7)
    }
    for (const part of dust) {
      const ds = (part.s - (s % 90) + 90) % 90
      const at = path(w, s + ds)
      particleMatrix.makeScale(part.size, part.size, part.size)
      particleMatrix.setPosition(at.x + part.x, at.y + part.y + 0.5 * Math.sin(time + part.s), at.z)
      motes.setMatrixAt(part.i, particleMatrix)
    }
    motes.instanceMatrix.needsUpdate = true
    for (const m of trail) m.scale.multiplyScalar(Math.exp(-dt * 6))
    for (const sign of [-1, 1]) {
      const m = trail[trailIndex++ % trail.length]
      m.material = mat(POWERS[game.power]?.color ?? 0x89ffff, 'glow')
      m.position.set(p.x + x + sign * 0.6 * size, p.y + h + 0.4 * size, p.z + 0.46 * size)
      m.scale.setScalar(game.boost > 0 ? 0.135 : 0.069)
      if (game.boost > 0) {
        m.scale.z = 0.46
        m.rotation.y = -Math.atan(tangent)
      }
    }
    renderer.render(scene, camera)
  }
  function dispose() {
    const resources = new Set([halo, plane, bot.orange, shadowMat])
    scene.traverse((o) => {
      if (o.isInstancedMesh) resources.add(o)
      if (o.geometry) resources.add(o.geometry)
      if (o.material) {
        resources.add(o.material)
        if (o.material.map) resources.add(o.material.map)
      }
    })
    for (const res of resources) res.dispose()
    renderer.renderLists.dispose()
    renderer.clear()
  }
  return { resize, draw, hit, dispose }
}
