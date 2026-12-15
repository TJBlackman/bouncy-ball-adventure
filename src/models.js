import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const group = (parent, x = 0, y = 0, z = 0) => {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
const geometry = new Map()
const material = new Map()
export function geo(type) {
  if (!geometry.has(type))
    geometry.set(
      type,
      {
        orb: () => new T.SphereGeometry(1, 24, 16),
        bubble: () => new T.SphereGeometry(1, 12, 9),
        block: () => new RoundedBoxGeometry(1, 1, 1, 2, 0.12),
        box: () => new T.BoxGeometry(1, 1, 1),
        rock: () => new T.DodecahedronGeometry(1),
        gem: () => new T.OctahedronGeometry(1),
        cone: () => new T.ConeGeometry(1, 1, 10),
        drum: () => new T.CylinderGeometry(1, 1, 1, 20),
        ring: () => new T.TorusGeometry(1, 0.065, 6, 36),
        eye: () => new T.TorusGeometry(1, 0.36, 10, 22, Math.PI),
        arch: () => new T.TorusGeometry(1, 0.055, 6, 40, Math.PI),
        star: () => {
          const shape = new T.Shape()
          for (let i = 0; i < 10; i++) {
            const ang = (i * Math.PI) / 5,
              r = i % 2 ? 0.53 : 1
            shape[i ? 'lineTo' : 'moveTo'](r * Math.sin(ang), r * Math.cos(ang))
          }
          shape.closePath()
          return new T.ExtrudeGeometry(shape, {
            depth: 0.16,
            bevelSegments: 4,
            bevelSize: 0.1,
            bevelThickness: 0.12,
          }).center()
        },
      }[type](),
    )
  return geometry.get(type)
}
export function mat(color, style = 'lit') {
  if (color.isMaterial) return color
  const key = color + '/' + style
  if (!material.has(key))
    material.set(
      key,
      style === 'glow'
        ? new T.MeshBasicMaterial({ color })
        : new T.MeshPhongMaterial({
            color,
            shininess: style === 'gloss' ? 40 : 14,
            specular: style === 'gloss' ? 0xbddaff : 0x20202d,
          }),
    )
  return material.get(key)
}
export function put(parent, type, color, x, y, z, a = 1, b = a, c = a, style) {
  const m = new T.Mesh(geo(type), mat(color, style))
  parent.add(m)
  m.position.set(x, y, z)
  m.scale.set(a, b, c)
  return m
}
export function robot(scene) {
  const root = group(scene),
    shell = group(root)
  const orange = mat(0xff7510, 'gloss').clone()
  put(shell, 'orb', orange, 0, 0, 0, 1)
  const navy = 0x071e43,
    cyan = 0x54ffff
  // Shell seams and hubcaps roll while the floating visor stays upright.
  for (const sign of [-1, 1]) {
    put(shell, 'ring', navy, sign * 0.53, 0, 0, 0.846, 0.846, 0.23).rotation.y = Math.PI / 2
    put(shell, 'ring', 0xffedc0, sign * 0.565, 0, 0, 0.825, 0.825, 0.14).rotation.y = Math.PI / 2
    put(shell, 'drum', 0x19345e, sign * 0.928, 0, 0, 0.412, 0.155, 0.412).rotation.z = Math.PI / 2
    put(shell, 'drum', 0xf9fdff, sign * 0.978, 0, 0, 0.363, 0.14, 0.363).rotation.z = Math.PI / 2
    put(shell, 'ring', cyan, sign * 1.06, 0, 0, 0.238, 0.238, 0.4, 'glow').rotation.y = Math.PI / 2
    put(shell, 'orb', navy, sign * 1.04, 0, 0, 0.056, 0.183, 0.183)
  }
  for (let i = 0; i < 6; i++) {
    const band = group(shell)
    band.rotation.x = (i * Math.PI) / 3
    put(band, 'bubble', 0x993b10, 0, 0.997, 0, 0.34, 0.009, 0.022)
  }
  const face = group(root, 0, 0.06, 0.6)
  put(face, 'orb', navy, 0, 0, 0, 0.858, 0.582, 0.475)
  for (const sign of [-1, 1]) {
    put(face, 'eye', cyan, sign * 0.326, 0.052, 0.451, 0.116, 0.127, 0.12, 'glow').rotation.y = sign * 0.24
    for (const i of [-1, 1])
      put(
        face,
        'bubble',
        cyan,
        sign * 0.326 + i * 0.113,
        0.052,
        0.451 - sign * i * 0.028,
        0.043,
        0.045,
        0.043,
        'glow',
      )
    for (let j = 0; j < 2; j++)
      put(
        face,
        'bubble',
        0xff7277,
        sign * (0.46 + j * 0.06),
        -0.067,
        0.375 - j * 0.03,
        0.022,
        0.047,
        0.026,
        'glow',
      ).rotation.z = -0.32
  }
  put(face, 'eye', cyan, 0, -0.055, 0.486, 0.099, 0.105, 0.09, 'glow').rotation.z = Math.PI
  root.scale.setScalar(0.82)
  return { root, shell, orange }
}
export function pet(parent, style) {
  const body = group(parent)
  const color = [0xfff7ec, 0xffae52, 0xffdb35][style]
  for (const sign of [-1, 1]) {
    if (style === 0) {
      put(body, 'orb', color, sign * 0.29, 0.64, 0, 0.175, 0.45, 0.16).rotation.z = -sign * 0.19
      put(body, 'bubble', 0xff8fad, sign * 0.29, 0.66, 0.091, 0.094, 0.32, 0.09).rotation.z = -sign * 0.19
    } else if (style === 1) {
      put(body, 'cone', color, sign * 0.41, 0.55, 0, 0.276, 0.555, 0.27).rotation.z = -sign * 0.38
    } else put(body, 'bubble', 0xffbf18, sign * 0.59, -0.08, 0, 0.22, 0.34, 0.22).rotation.z = -sign * 0.72
    put(body, 'bubble', 0x211435, sign * 0.24, 0.07, 0.57, 0.071, 0.1, 0.081)
    put(body, 'bubble', 0xffffff, sign * 0.24 + 0.014, 0.104, 0.647, 0.025)
    put(body, 'bubble', 0xff8596, sign * 0.382, -0.068, 0.5, 0.09, 0.053, 0.04)
    put(body, 'bubble', color, sign * 0.275, -0.55, 0.216, 0.19, 0.14, 0.19)
  }
  put(body, 'orb', color, 0, 0, 0, 0.67, 0.633, 0.62)
  put(
    body,
    'bubble',
    style === 2 ? 0xff7118 : 0x442343,
    0,
    -0.061,
    0.616,
    style === 2 ? 0.15 : 0.069,
    0.055,
    0.071,
  )
  return body
}
export function star(parent) {
  const g = group(parent)
  put(g, 'star', 0xff9006, 0, 0, 0, 0.65, 0.65, 0.8)
  put(g, 'star', 0xffdf20, 0, 0.023, 0.079, 0.585, 0.585, 0.75, 'glow')
  put(g, 'star', 0xfff8b6, -0.066, 0.094, 0.235, 0.245, 0.29, 0.105, 'glow')
  return g
}
export function texture(size, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d'), size)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  return t
}
export function haloMap() {
  return texture(96, (ctx) => {
    const grad = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
    grad.addColorStop(0, '#fff')
    grad.addColorStop(0.48, '#ffffff77')
    grad.addColorStop(1, '#ffffff00')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 96, 96)
  })
}
