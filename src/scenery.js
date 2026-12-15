import * as T from 'three'
import { group, put, texture } from './models.js'
import { path, EDGE, BOOST } from './course.js'

function trackMap() {
  const t = texture(512, (ctx, size) => {
    const g = ctx.createLinearGradient(0, 0, size, 0)
    for (const [x, c] of [
      [0, '#6886ac'],
      [0.06, '#eceaff'],
      [0.22, '#ffffff'],
      [0.48, '#cbe0fc'],
      [0.68, '#e3faff'],
      [0.88, '#ffffff'],
      [1, '#718bad'],
    ])
      g.addColorStop(x, c)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = '#314a7b52'
    ctx.fillRect(0, 0, 512, 3)
    ctx.fillStyle = '#ffffff96'
    ctx.fillRect(0, 3, 512, 4)
    for (let x of [31, 481]) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(x - 3, 0, 6, 512)
      ctx.fillStyle = '#ffffff66'
      ctx.fillRect(x - 11, 12, 22, 32)
      ctx.fillStyle = '#172f5b55'
      ctx.fillRect(x - 1, 64, 2, 349)
    }
    ctx.strokeStyle = '#ffffff4f'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(86, 334)
    ctx.lineTo(256, 298)
    ctx.lineTo(426, 334)
    ctx.stroke()
    for (const x of [73, 432]) for (let i = 0; i < 3; i++) ctx.fillRect(x, 447 + i * 12, 9, 6)
  })
  t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
function ribbon(scene, w, material, lo, h0, hi, h1, from = -25, to = w.length + 42) {
  const positions = [],
    uv = [],
    indices = []
  for (let s = from, i = 0; s <= to; s++, i += 2) {
    const { x, y, z } = path(w, s)
    positions.push(x + lo, y + h0, z, x + hi, y + h1, z)
    // Tiling is only for the road. Each pad uses its entire arrow texture.
    const v = material.map?.wrapT === T.RepeatWrapping ? s / 6 : (s - from) / (to - from)
    uv.push(0, v, 1, v)
    if (s > from) indices.push(i - 2, i - 1, i, i - 1, i + 1, i)
  }
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  const mesh = new T.Mesh(geom, material)
  scene.add(mesh)
}
function tile(ctx, w, type) {
  ctx.fillStyle = type === 'j' ? '#ff4095' : '#ceff4f'
  ctx.fillRect(0, 0, 256, 256)
  ctx.fillStyle = '#193478'
  ctx.fillRect(3, 10, 250, 236)
  ctx.fillStyle = type === 'j' ? '#ff5bac' : '#00b889'
  ctx.fillRect(5, 18, 246, 220)
  ctx.fillStyle = 'white'
  for (let i = 0; i < 3; i++) {
    const y = 28 + i * 70
    ctx.beginPath()
    ctx.moveTo(48, y + 41)
    ctx.lineTo(128, y)
    ctx.lineTo(208, y + 41)
    ctx.lineTo(208, y + 68)
    ctx.lineTo(128, y + 27)
    ctx.lineTo(48, y + 68)
    ctx.fill()
  }
}
export function track(scene, w, items) {
  const road = new T.MeshPhongMaterial({ map: trackMap(), color: w.road, shininess: 18, specular: 0x546882 })
  ribbon(scene, w, road, -4.6, 0, 4.6, 0)
  const edge = new T.MeshPhongMaterial({ color: 0xedf8ff, side: T.DoubleSide })
  const trim = new T.MeshBasicMaterial({ color: w.trim, side: T.DoubleSide })
  const light = new T.MeshBasicMaterial({ color: w.light, side: T.DoubleSide })
  const dark = new T.MeshPhongMaterial({ color: 0x17477a, side: T.DoubleSide })
  for (const d of [-1, 1]) {
    ribbon(scene, w, light, d * 4.54, 0.015, d * 4.7, 0.015)
    ribbon(scene, w, edge, d * 4.68, 0, d * 4.87, 0.03)
    ribbon(scene, w, trim, d * 4.87, 0.03, d * 5.12, 0.03)
    ribbon(scene, w, edge, d * 5.12, 0.03, d * EDGE, 0.02)
    ribbon(scene, w, dark, d * EDGE, 0.02, d * EDGE, -0.68)
    ribbon(scene, w, light, d * (EDGE + 0.01), 0.01, d * (EDGE + 0.01), -0.12)
  }
  for (const type of ['j', 'f']) {
    const pad = new T.MeshBasicMaterial({ map: texture(256, (ctx, n) => tile(ctx, n, type)) })
    for (const obj of items)
      if (obj.type === type) {
        const width = type === 'f' ? BOOST.halfWidth : 4.32
        const length = type === 'f' ? BOOST.halfLength : 2
        ribbon(scene, w, pad, obj.x - width, 0.045, obj.x + width, 0.045, obj.s - length, obj.s + length)
      }
  }
  const tube = new T.MeshPhongMaterial({
    color: w.road,
    transparent: true,
    opacity: 0.55,
    side: T.DoubleSide,
  })
  for (const obj of items)
    if (obj.type === 't') {
      for (let i = 0; i < 18; i++) {
        const a = (i * Math.PI) / 18,
          b = ((i + 1) * Math.PI) / 18
        ribbon(
          scene,
          w,
          tube,
          5.74 * Math.cos(a),
          6.8 * Math.sin(a),
          5.74 * Math.cos(b),
          6.8 * Math.sin(b),
          obj.s - 5,
          obj.s + 10,
        )
      }
    }
  const finish = texture(128, (ctx) => {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, 128, 128)
    ctx.fillStyle = '#122552'
    for (let y = 0; y < 4; y++) for (let x = y % 2; x < 16; x += 2) ctx.fillRect(x * 8, y * 32, 8, 32)
  })
  ribbon(
    scene,
    w,
    new T.MeshBasicMaterial({ map: finish }),
    -4.55,
    0.041,
    4.55,
    0.041,
    w.length - 1,
    w.length + 1,
  )
}
// Batch repeated static elements so dense forests and city blocks stay inexpensive on mobile.
function batch(scene, container) {
  const batches = new Map()
  container.updateMatrixWorld()
  container.traverse((obj) => {
    if (!obj.isMesh) return
    const id = obj.geometry.id + '_' + obj.material.id
    if (!batches.has(id)) batches.set(id, [])
    batches.get(id).push(obj)
  })
  for (const entries of batches.values()) {
    const first = entries[0],
      m = new T.InstancedMesh(first.geometry, first.material, entries.length)
    entries.forEach((e, i) => m.setMatrixAt(i, e.matrixWorld))
    scene.add(m)
  }
}
function island(g, cap, rock) {
  put(g, 'cone', rock, 0, -2, 0, 2.45, 4, 2.36).rotation.z = Math.PI
  put(g, 'bubble', cap, 0, 0, 0, 2.67, 0.7, 2.53)
}
function tree(g, color) {
  put(g, 'drum', 0x984d3b, 0, 1.44, 0, 0.32, 2.3, 0.32)
  for (const d of [-1, 1, 0]) put(g, 'bubble', color, d * 0.81, d ? 2.36 : 3.11, d * 0.22, 1.35, 1.23, 1.21)
}
function prop(g, w, n, rand) {
  const id = w.id
  if ([0, 1, 5, 9].includes(id)) {
    island(g, id === 9 ? 0xffa6cd : 0x85d32c, 0x73627b)
    if (id === 1 && n % 2 === 0) {
      put(g, 'drum', 0xffedba, 0, 1.45, 0, 0.5, 2, 0.5)
      put(g, 'orb', n % 4 ? 0xff465e : 0x08dff0, 0, 2.6, 0, 1.96, 1.2, 1.96)
      for (let i = 0; i < 6; i++)
        put(g, 'bubble', 0xfffddb, 1.36 * Math.cos(i), 3.4, 1.36 * Math.sin(i), 0.28, 0.145, 0.28)
    } else if (id === 5) {
      put(g, 'drum', 0xcf8945, 0, 2, 0, 0.25, 4, 0.25)
      for (let i = 0; i < 7; i++) {
        const a = group(g, 0, 4)
        a.rotation.y = i * 0.9
        put(a, 'bubble', i % 2 ? 0x56d647 : 0x8df635, 1, -0.23, 0, 1.4, 0.18, 0.48).rotation.z = -0.32
      }
    } else tree(g, id === 9 ? (n % 2 ? 0xff87b6 : 0xffc7db) : n % 2 ? 0x4ebc32 : 0x9ddb2e)
    for (let k = 0; k < 6; k++)
      put(g, 'bubble', k % 2 ? 0xff6189 : 0xffdb35, Math.cos(k) * 1.8, 0.56, Math.sin(k) * 1.8, 0.21)
    if (id === 0 || id === 5) {
      const fall = group(g, 1.52, -6.9, 1.55)
      fall.rotation.y = 0.77
      put(fall, 'box', 0x53ceff, 0, 0, 0, 1.14, 14.4, 0.4)
      for (let i = -1; i <= 1; i++) put(fall, 'box', 0xbcffff, i * 0.39, 0.1, 0.21, 0.09, 14.2, 0.04)
    }
  } else if (id === 2 || id === 6 || id === 10) {
    const lava = id === 10
    for (let j = -1; j <= 1; j++) {
      if (lava) {
        put(g, 'drum', 0x452950, j * 1.56, -3, 0, 1.12, 10 + rand() * 5, 1.12)
        put(g, 'drum', 0xff6421, j * 1.56, 1.8, 0, 1.16, 0.21, 1.16, 'glow')
      } else {
        put(
          g,
          'gem',
          j === 0 ? w.light : id === 2 ? 0xb169ff : 0xb4eeff,
          j * 1.36,
          0,
          0,
          1.15,
          j === 0 ? 5.2 : 3.51,
          1.24,
          'gloss',
        ).rotation.z = -j * 0.37
      }
    }
  } else if (id === 3) {
    const h = 6 + rand() * 8
    put(g, 'block', 0x303063, 0, h * 0.5 - 10, 0, 3.9, h + 14, 4)
    for (let j = 0; j < 7; j++)
      put(g, 'box', n % 2 ? w.trim : w.light, 0, h - 4 - j, 0, 4, 0.18, 4.05, 'glow')
    put(g, 'cone', 0x593e94, 0, h - 2.5, 0, 1.87, 2, 1.87)
  } else if (id === 4) {
    island(g, 0xffddf5, 0xaa5160)
    put(g, 'drum', 0xffffff, 0, 2, 0, 0.21, 4, 0.21)
    const color = [0xff418c, 0x72eddf, 0xff8c35][n % 3]
    put(g, 'orb', color, 0, 4, 0, 1.57, 1.57, 0.64, 'gloss')
    for (let j = 1; j < 4; j++) put(g, 'ring', 0xffffff, 0, 4, 0.65 - 0.04 * j * j, 0.39 * j, 0.39 * j, 1.5)
  } else if (id === 7) {
    put(g, 'rock', 0xd05b34, 0, -4, 0, 3.1, 7, 2.75)
    put(g, 'rock', 0xeb8746, 0, 1.8, 0, 3.4, 1.55, 2.95)
    put(g, 'block', 0x50b564, 0, 4.5, 0, 0.78, 3, 0.87)
    put(g, 'block', 0x50b564, 0.49, 4.3, 0, 1.88, 0.57, 0.57)
    put(g, 'block', 0x50b564, 1.14, 4.75, 0, 0.61, 1.3, 0.67)
  } else if (id === 8) {
    put(g, 'rock', 0x267b9e, 0, -2, 0, 2.55, 3.1, 2.52)
    for (let j = -2; j <= 2; j++)
      put(g, 'bubble', n % 2 ? 0xff7763 : 0xffac24, j * 0.7, 1, 0, 0.32, 1 + rand() * 2, 0.32).rotation.z =
        -j * 0.31
    for (let j = 0; j < 4; j++) put(g, 'ring', 0xacffff, rand() * 2, 3 + rand() * 4, 0, 0.2, 0.2, 0.36)
  } else {
    put(g, 'rock', 0x746a97, 0, 0, 0, 2.3, 1.85, 2.1)
    if (n % 2 === 0) put(g, 'ring', w.light, 0, 0, 0, 3, 3, 1.3, 'glow').rotation.x = 1.2
  }
}
export function scenery(scene, w, items) {
  let seed = 295 + w.id
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const props = new T.Group()
  for (let i = 0; i < w.length + 60; i += 8)
    for (const side of [-1, 1]) {
      const p = path(w, i)
      const g = group(props, p.x + side * (11 + rand() * 11), p.y - 5 + rand() * 5, p.z)
      g.scale.setScalar(0.83 + rand() * 1.24)
      prop(g, w, Math.floor(i / 8) + (side === 1 ? 1 : 0), rand)
      const post = group(props, p.x + side * 5.14, p.y - 0.14, p.z)
      put(post, 'block', 0xeefaff, 0, 0, 0, 0.45, 0.36, 0.85)
      put(post, 'box', w.light, 0, 0.16, 0, 0.47, 0.1, 0.88, 'glow')
    }
  for (const item of items)
    if (item.type === 't') {
      for (let s = item.s - 5; s <= item.s + 10; s += 3) {
        const p = path(w, s)
        put(props, 'arch', w.light, p.x, p.y, p.z, 5.65, 6.75, 3, 'glow')
        put(props, 'arch', 0x183579, p.x, p.y, p.z - 0.34, 5.76, 6.9, 5)
      }
    }
  for (const zone of items.filter((i) => i.type === 'f')) {
    for (const d of [-1, 1])
      for (const distance of [-3, 0, 3]) {
        const p = path(w, zone.s + distance)
        const marker = group(props, p.x + zone.x + d * BOOST.halfWidth, p.y + 0.42, p.z)
        put(marker, 'block', 0x054b54, 0, 0, 0, 0.2, 0.92, 0.25)
        put(marker, 'box', 0xcfff36, 0, 0.15, 0, 0.215, 0.56, 0.265, 'glow')
        put(marker, 'gem', 0xdfff61, 0, 0.75, 0, 0.13, 0.22, 0.13, 'glow')
      }
  }
  const end = path(w, w.length)
  put(props, 'arch', 0xffad00, end.x, end.y, end.z, 5.5, 6.6, 8)
  put(props, 'arch', 0xfffa9a, end.x, end.y, end.z + 0.33, 5.43, 6.56, 4, 'glow')
  for (const d of [-1, 1])
    for (let i = 0; i < 5; i++)
      put(props, 'star', 0xffd408, end.x + d * (4.9 - i * 0.83), end.y + 3.4 + i * 0.66, end.z + 0.6, 0.59)
  batch(scene, props)
}
