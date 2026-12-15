import * as T from 'three'
import { group, put, texture } from './models.js'
import { POWERS } from './course.js'

const ink = 0x291637,
  cream = 0xfff3da,
  rose = 0xff728e

// Both creatures face the chase camera. Their limbs move independently of the rolling shell.
function eyes(head, d) {
  const x = 0.39 * d
  put(head, 'orb', ink, x, 0.13, 0.915, 0.123, 0.168, 0.069)
  put(head, 'bubble', 0xffffff, x - 0.033, 0.19, 0.977, 0.047)
  put(head, 'bubble', 0xffdcfe, x + 0.04, 0.088, 0.974, 0.022)
  put(head, 'bubble', rose, 0.59 * d, -0.05, 0.804, 0.115, 0.056, 0.034).rotation.y = d * 0.5
}
function kitty(parent) {
  const root = group(parent)
  const fur = 0xff943e,
    stripe = 0xb84618
  put(root, 'orb', fur, 0, 0, 0)
  const ears = []
  for (const d of [-1, 1]) {
    const ear = group(root, d * 0.61, 0.72, 0)
    ears.push(ear)
    put(ear, 'cone', stripe, 0, 0.14, 0, 0.452, 0.96, 0.32)
    put(ear, 'cone', rose, 0, 0.159, 0.113, 0.323, 0.675, 0.26)
    put(ear, 'bubble', stripe, 0, 0.593, 0, 0.066, 0.073, 0.064)
    put(root, 'bubble', cream, 0.195 * d, -0.09, 0.92, 0.3, 0.253, 0.129)
    for (const y of [-1, 1]) {
      put(root, 'bubble', ink, 0.82 * d, -0.106 + y * 0.112, 0.82, 0.357, 0.024, 0.017).rotation.z =
        d * y * 0.195
      put(root, 'bubble', stripe, d * 0.837, 0.277 + y * 0.133, 0.455, 0.155, 0.068, 0.091).rotation.y =
        d * 0.59
    }
    put(root, 'eye', ink, d * 0.083, -0.093, 1.055, 0.081, 0.067, 0.052, 'glow').rotation.z = Math.PI
    put(root, 'bubble', cream, 0.405 * d, -0.71, 0.48, 0.188, 0.166, 0.197)
    eyes(root, d)
  }
  put(root, 'bubble', 0xff537d, 0, -0.057, 1.064, 0.094, 0.062, 0.052)
  for (const d of [-1, 0, 1])
    put(root, 'bubble', stripe, d * 0.207, 0.665, 0.688, 0.063, 0.267, 0.072).rotation.x = -0.73
  const tail = group(root, -0.69, -0.36, -0.23)
  for (let i = 0; i < 10; i++) {
    const t = i * 0.24
    put(
      tail,
      'bubble',
      i > 7 ? cream : i % 4 < 2 ? stripe : fur,
      -0.69 * Math.sin(t),
      0.59 * (1 - Math.cos(t)),
      0,
      0.163,
    )
  }
  return {
    root,
    animate(t) {
      tail.rotation.z = Math.sin(t * 6) * 0.31
      ears.forEach((ear, i) => (ear.rotation.z = (i ? -1 : 1) * (0.37 + 0.16 * Math.sin(t * 9 + i))))
    },
  }
}

function dragon(parent) {
  const root = group(parent)
  const jade = 0x00c995,
    dark = 0x057470,
    mint = 0x94ffb9,
    gold = 0xffbd34
  put(root, 'orb', jade, 0, 0, 0)
  const wings = []
  const shape = new T.Shape()
  shape.moveTo(0, 0)
  shape.quadraticCurveTo(0.48, 1.05, 1.45, 1.06)
  shape.quadraticCurveTo(1.22, 0.62, 1.39, 0.34)
  shape.quadraticCurveTo(1.01, 0.45, 0.83, -0.04)
  shape.quadraticCurveTo(0.48, 0.11, 0.25, -0.38)
  shape.lineTo(0, 0)
  const web = new T.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelSegments: 2,
    bevelSize: 0.045,
    bevelThickness: 0.034,
  })
  const membrane = new T.MeshPhongMaterial({ color: 0x46e6cc, side: T.DoubleSide })
  for (const d of [-1, 1]) {
    const wing = group(root, d * 0.72, 0.01, -0.24)
    wings.push(wing)
    wing.scale.x = d
    wing.add(new T.Mesh(web, membrane))
    for (const [x, y, angle, len] of [
      [0.74, 0.77, 0.4, 0.81],
      [0.485, 0.44, -0.24, 0.54],
      [0.924, 0.617, -0.51, 0.506],
    ]) {
      put(wing, 'bubble', dark, x, y, 0.094, len, 0.063, 0.066).rotation.z = angle
    }
    put(wing, 'cone', gold, 1.44, 1.072, 0.069, 0.092, 0.31, 0.082).rotation.z = -0.94
    put(root, 'cone', gold, d * 0.586, 0.889, 0, 0.234, 0.87, 0.24).rotation.z = -0.35 * d
    put(root, 'bubble', dark, d * 0.76, 0.47, 0.02, 0.404, 0.166, 0.22).rotation.z = d * 0.47
    eyes(root, d)
    put(root, 'bubble', dark, d * 0.194, -0.074, 1.156, 0.06, 0.044, 0.05)
    put(root, 'cone', cream, d * 0.255, -0.391, 1.098, 0.061, 0.175, 0.056).rotation.z = Math.PI
  }
  for (let i = 0; i < 4; i++)
    put(root, 'cone', gold, 0, 1.04 - i * 0.054, 0.28 - i * 0.32, 0.17, 0.41, 0.21).rotation.x = -0.24 * i
  put(root, 'orb', mint, 0, -0.19, 0.884, 0.561, 0.296, 0.291)
  put(root, 'bubble', ink, 0, -0.302, 1.15, 0.185, 0.095, 0.04)
  put(root, 'bubble', rose, 0, -0.351, 1.184, 0.107, 0.053, 0.02)
  return {
    root,
    animate(t, h) {
      for (const [i, wing] of wings.entries()) {
        wing.rotation.z = (i ? 1 : -1) * (-0.31 + 0.42 * Math.sin(t * (h > 0.1 ? 12 : 8)))
        wing.rotation.y = (i ? 1 : -1) * (0.31 + 0.2 * Math.sin(t * 8))
      }
    },
  }
}

export function playerForms(parent, robot) {
  const cat = kitty(parent),
    drake = dragon(parent)
  let size = 1,
    roll = 0,
    previous = 0
  return (game, dt) => {
    const { power, time, h, s } = game
    cat.root.visible = power === 'kitty'
    drake.root.visible = power === 'dragon'
    robot.root.visible = !cat.root.visible && !drake.root.visible
    if (cat.root.visible) cat.animate(time)
    if (drake.root.visible) drake.animate(time, h)
    size += ((POWERS[power]?.scale ?? 1) - size) * (1 - Math.exp(-dt * 14))
    roll -= (s - previous) / (0.82 * size)
    previous = s
    robot.shell.rotation.x = roll
    cat.root.scale.setScalar(0.82)
    drake.root.scale.setScalar(0.82)
    parent.scale.setScalar(size)
    return size
  }
}

export function boxFace() {
  const map = texture(256, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 200, 256)
    g.addColorStop(0, '#66ffff')
    g.addColorStop(0.4, '#5266ff')
    g.addColorStop(0.73, '#b034f4')
    g.addColorStop(1, '#ff58ad')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = '#ffffff45'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(256, 0)
    ctx.lineTo(0, 180)
    ctx.fill()
    for (const x of [25, 231])
      for (const y of [25, 231]) {
        ctx.fillStyle = '#fff795'
        ctx.beginPath()
        ctx.arc(x, y, 8, 0, Math.PI * 2)
        ctx.fill()
      }
    ctx.lineWidth = 57
    ctx.lineCap = 'round'
    for (const [y, c] of [
      [10, '#40189a'],
      [0, '#fff'],
    ]) {
      ctx.strokeStyle = c
      ctx.beginPath()
      ctx.moveTo(78, 88 + y)
      ctx.bezierCurveTo(79, 29 + y, 183, 28 + y, 181, 86 + y)
      ctx.bezierCurveTo(180, 118 + y, 128, 116 + y, 128, 151 + y)
      ctx.stroke()
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(128, 211 + y, 22, 0, Math.PI * 2)
      ctx.fill()
      ctx.lineWidth = 41
    }
  })
  return new T.MeshBasicMaterial({ map })
}
export function mysteryBox(parent, face) {
  put(parent, 'block', 0xffc235, 0, 0, 0, 1.74, 1.74, 1.74, 'gloss')
  for (let i = 0; i < 4; i++) {
    const side = group(parent)
    side.rotation.y = (i * Math.PI) / 2
    put(side, 'box', face, 0, 0, 0.87, 1.47, 1.47, 0.018)
  }
  for (const d of [-1, 1]) put(parent, 'gem', 0xfffbb1, d * 1.25, 0.48 * d, 0, 0.114, 0.26, 0.114, 'glow')
}
