import '@fontsource/lilita-one/latin-400.css'
import '@fontsource/nunito/latin-800.css'
import './style.css'
import {
  start,
  worlds,
  advance,
  jump,
  clamp,
  EDGE,
  BOOST,
  FALL_SECONDS,
  STARS,
  PETS,
  POWER_SECONDS,
  POWERS,
} from './course.js'
import { icon, button, score } from './ui.js'
import { createView } from './render.js'
import { unlock, play } from './audio.js'
import { canPlay, continueAt, completedCount, mergeRecords, recordFinish } from './progress.js'

const $ = (selector) => document.querySelector(selector)
const ui = $('#ui'),
  popup = $('#popup'),
  canvas = $('#track')
const key = 'bouncy-adventure-v1'
const save = { records: {}, muted: false }
function readSave() {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}
const stored = readSave()
save.muted = stored?.muted === true
mergeRecords(save.records, stored?.records)
function store() {
  try {
    mergeRecords(save.records, readSave()?.records)
    localStorage.setItem(key, JSON.stringify(save))
  } catch {}
}
window.addEventListener('storage', (e) => {
  if (e.key !== key) return
  const before = completedCount(save.records)
  mergeRecords(save.records, readSave()?.records)
  if (phase === 'worlds' && before !== completedCount(save.records)) picker()
})
let phase = 'home',
  game,
  view,
  frame,
  last,
  drag,
  deferredInstall
let offline = 'Downloading for offline play…'
const keys = new Set()
const chime = (type) => {
  if (!save.muted) play(type)
}
const soundButton = () =>
  button('sound', save.muted ? 'Turn sound on' : 'Turn sound off', save.muted ? 'mute' : 'sound')
const installButton = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone
    ? ''
    : button('install', 'Install game', 'install')
function screen(name) {
  phase = name
  document.body.dataset.page = name
  keys.clear()
  drag = null
  cancelAnimationFrame(frame)
  if (popup.open) popup.close()
}
function home() {
  screen('home')
  view?.dispose()
  view = game = null
  const total = (field) => Object.values(save.records).reduce((v, r) => v + r[field], 0)
  ui.innerHTML =
    '<div class="bar">' +
    score(total('stars'), total('pets')) +
    '<div class="tools">' +
    installButton() +
    soundButton() +
    '</div></div>' +
    '<div class="brand"><img class="logo" draggable="false" src="./logo.webp" alt="Bouncy Ball Adventure">' +
    button('play', 'Play', 'play', 'big yellow') +
    button('worlds', 'Worlds', 'worlds', 'big blue') +
    '</div><div class="twinkles">' +
    Array.from(
      { length: 12 },
      (_, i) =>
        '<i style="--i:' + i + ';left:' + ((i * 41 + 7) % 95) + '%;top:' + ((i * 67 + 10) % 94) + '%"></i>',
    ).join('') +
    '</div>'
}
function picker() {
  screen('worlds')
  view?.dispose()
  view = game = null
  ui.innerHTML =
    '<section class="picker"><div class="pickerTop">' +
    button('home', 'Home', 'back') +
    '<h1>Choose a world</h1>' +
    soundButton() +
    '</div><div class="cards">' +
    worlds
      .map(({ id, name }) => {
        const record = save.records[id]
        const locked = !canPlay(save.records, id)
        const requirement = 'Finish world ' + id
        const label = id + 1 + ' ' + name + (locked ? ', locked. ' + requirement : '')
        const badge = locked
          ? '<span class="padlock">' + icon('lock') + '</span>'
          : record
            ? '<span class="completed">' + icon('check') + '</span>'
            : ''
        const details = locked
          ? requirement
          : icon('star') +
            (record?.stars ?? 0) +
            '/' +
            STARS +
            ' ' +
            icon('paw') +
            (record?.pets ?? 0) +
            '/' +
            PETS
        return `<button class="card" data-do="level" data-id="${id}" aria-label="${label}" ${locked ? 'disabled' : ''}>
          <span class="preview"><img src="./world${id}.webp" alt="">${badge}</span>
          <span class="num">${id + 1}</span><strong>${name}</strong><small>${details}</small>
        </button>`
      })
      .join('') +
    '</div></section>'
}
function dialog(title, body, closable = false) {
  popup.innerHTML = (closable ? button('close', 'Close', 'close') : '') + '<h2>' + title + '</h2>' + body
  if (!popup.open) popup.showModal()
}
function pause() {
  if (phase !== 'run') return
  screen('pause')
  dialog(
    'Paused',
    button('resume', 'Resume', 'play', 'big yellow') +
      '<div class="row">' +
      button('home', 'Home', 'home') +
      button('again', 'Restart', 'again') +
      button('worlds', 'Worlds', 'worlds') +
      soundButton() +
      '</div>',
  )
}
function resume() {
  screen('run')
  last = performance.now()
  frame = requestAnimationFrame(loop)
}
function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (let i = 0; i < 56; i++) {
    const bit = document.createElement('i')
    bit.className = 'confetti'
    bit.style.background = ['#fff797', '#ff87b5', '#8cffeb', '#ffa51d', '#fff'][i % 5]
    const end = (Math.random() - 0.5) * innerWidth
    popup.append(bit)
    bit.animate(
      [
        { transform: 'translate(0, 0) rotate(0)', opacity: 1 },
        {
          transform: 'translate(' + end * 0.6 + 'px, -' + (42 + Math.random() * 30) + 'vh) rotate(340deg)',
          offset: 0.42,
          opacity: 1,
        },
        { transform: 'translate(' + end + 'px, 60vh) rotate(820deg)', opacity: 0 },
      ],
      { duration: 1400 + Math.random() * 875, delay: Math.random() * 340, easing: 'ease-out' },
    ).onfinish = () => bit.remove()
  }
}
function finish() {
  screen('won')
  const { id } = game.world
  const unlocked = recordFinish(save.records, game)
  store()
  chime('win')
  const all = completedCount(save.records) === worlds.length
  dialog(
    all ? 'All worlds complete!' : 'World complete!',
    '<p>' +
      game.world.name +
      '</p><div class="results">' +
      icon('star') +
      game.stars +
      '/' +
      STARS +
      ' ' +
      icon('paw') +
      game.pets +
      '/' +
      PETS +
      '</div>' +
      (unlocked ? '<p class="unlocked">' + icon('openLock') + ' ' + unlocked.name + ' unlocked!</p>' : '') +
      button('next', id === worlds.length - 1 ? 'Play again' : 'Next world', 'play', 'big yellow') +
      '<div class="row">' +
      button('home', 'Home', 'home') +
      button('again', 'Replay', 'again') +
      button('worlds', 'Worlds', 'worlds') +
      '</div>',
  )
  celebrate()
}
let progress, stars, pets, hint, rush, retry, powerBadge
function launch(id) {
  if (!canPlay(save.records, id)) return
  screen('run')
  view?.dispose()
  view = null
  game = start(worlds[id])
  $('#sky').style.backgroundImage = 'url("./world' + id + '.webp")'
  ui.innerHTML =
    '<div class="bar hud"><div class="tools">' +
    button('pause', 'Pause', 'pause') +
    '<span class="worldName">' +
    (id + 1) +
    ' · ' +
    game.world.name +
    '</span></div>' +
    '<div class="meter"><div id="progress"></div>' +
    icon('flag') +
    '</div>' +
    score(0, 0) +
    '</div>' +
    '<div id="rush" hidden><strong>' +
    BOOST.multiplier +
    '× BOOST</strong></div>' +
    '<div id="power" hidden><span role="status"></span><div></div></div>' +
    '<div id="retry" role="status" hidden>Oops! Try again</div>' +
    '<div id="hint">' +
    icon('move') +
    ' Drag to steer ' +
    icon('jump') +
    ' Tap to jump</div>'
  if (matchMedia('(pointer:fine)').matches)
    $('#hint').innerHTML =
      icon('move') + ' Drag or use arrow keys ' + icon('jump') + ' Click or Space to jump'
  powerBadge = $('#power')
  rush = $('#rush')
  retry = $('#retry')
  progress = $('#progress')
  stars = $('#stars')
  pets = $('#pets')
  hint = $('#hint')
  try {
    view = createView(canvas, game)
    view.draw()
  } catch (e) {
    console.error(e)
    screen('error')
    dialog(
      '3D unavailable',
      '<p>Enable graphics acceleration or open the game in a browser with WebGL 2.</p>' +
        button('home', 'Home', 'home', 'big blue'),
    )
    return
  }
  chime('start')
  resume()
}
function hit(item) {
  if (item.type === 'fall') {
    drag = null
    keys.clear()
    retry.hidden = false
  } else view.hit(item)
  if (item.type === 'power') {
    const form = POWERS[item.form]
    powerBadge.dataset.form = item.form
    powerBadge.style.setProperty('--tint', '#' + form.color.toString(16).padStart(6, '0'))
    powerBadge.firstElementChild.textContent = form.name
    chime(item.form)
  } else chime(item.type)
  const counter = item.type === 'star' ? stars : item.type === 'pet' ? pets : null
  if (counter) {
    counter.textContent = item.type === 'star' ? game.stars : game.pets
    counter.parentNode.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 250 })
  }
}
function loop(now) {
  if (phase !== 'run') return
  let delta = clamp((now - last) * 0.001, 0, 0.12)
  last = now
  const dir =
    Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA'))
  while (delta > 0) {
    const step = Math.min(delta, 1 / 90)
    if (!game.fall) game.target += dir * step * 8.9
    advance(game, step, hit)
    delta -= step
  }
  progress.style.width = (100 * game.s) / game.world.length + '%'
  if (game.fall >= FALL_SECONDS) {
    launch(game.world.id)
    return
  }
  rush.hidden = game.boost <= 0
  powerBadge.hidden = !game.power
  if (game.power)
    powerBadge.lastElementChild.style.transform = 'scaleX(' + game.powerLeft / POWER_SECONDS + ')'
  if (game.time > 4 || dir || game.fall || game.boost || game.power) hint.hidden = true
  view.draw()
  if (game.done) finish()
  else frame = requestAnimationFrame(loop)
}
function bounce() {
  if (!game.fall && game.h < 0.04) {
    jump(game)
    chime('jump')
  }
}
canvas.addEventListener('pointerdown', (e) => {
  if (phase !== 'run' || drag || game.fall) return
  canvas.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, base: game.target, moved: false }
  hint.hidden = true
})
canvas.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return
  const dx = e.clientX - drag.x
  if (Math.abs(dx) > 5 || drag.moved) {
    drag.moved = true
    game.target = clamp(drag.base + (dx * 12) / Math.min(innerWidth, 620), -EDGE - 1, EDGE + 1)
  }
  if (!drag.moved && drag.y - e.clientY > 23) {
    bounce()
    drag.moved = true
  }
})
canvas.addEventListener('pointerup', (e) => {
  if (drag && e.pointerId === drag.id) {
    if (!drag.moved) bounce()
    drag = null
  }
})
canvas.addEventListener('lostpointercapture', () => {
  drag = null
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' || e.code === 'KeyP') {
    if (phase === 'run') {
      e.preventDefault()
      pause()
    } else if (phase === 'pause') {
      e.preventDefault()
      resume()
    } else if (phase === 'worlds') home()
    return
  }
  if (phase !== 'run' || game.fall || e.repeat) return
  if (['Space', 'ArrowUp', 'KeyW'].includes(e.code)) {
    e.preventDefault()
    if (!e.repeat) bounce()
  }
  keys.add(e.code)
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
window.addEventListener('resize', () => {
  if (view) {
    view.resize()
    view.draw()
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
window.addEventListener('blur', () => {
  keys.clear()
  drag = null
})
popup.addEventListener('cancel', (e) => {
  if (phase === 'pause' || phase === 'won' || phase === 'error') {
    e.preventDefault()
    if (phase === 'pause') resume()
  }
})
function installInfo() {
  dialog(
    'Install game',
    '<p id="offline">' +
      offline +
      '</p>' +
      (deferredInstall
        ? button('confirm', 'Install', 'install', 'big yellow')
        : '<p>In Chrome or Edge, open the browser menu and choose <b>Install app</b>.</p><p>On iPhone or iPad, open Safari and tap <b>Share → Add to Home Screen</b>.</p>'),
    true,
  )
}
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-do]')
  if (!el) return
  const action = el.dataset.do
  if (!save.muted || action === 'sound') unlock()
  if (!['sound', 'play', 'level', 'again'].includes(action)) chime('tap')
  switch (action) {
    case 'play':
      launch(continueAt(save.records))
      break
    case 'next':
      launch((game.world.id + 1) % worlds.length)
      break
    case 'again':
      launch(game.world.id)
      break
    case 'level':
      launch(Number(el.dataset.id))
      break
    case 'home':
      home()
      break
    case 'worlds':
      picker()
      break
    case 'pause':
      pause()
      break
    case 'resume':
      resume()
      break
    case 'sound':
      save.muted = !save.muted
      store()
      el.outerHTML = soundButton()
      chime('tap')
      break
    case 'install':
      installInfo()
      break
    case 'confirm': {
      popup.close()
      const event = deferredInstall
      deferredInstall = null
      if (event) await event.prompt()
      break
    }
    case 'close':
      popup.close()
      break
  }
})
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault()
  deferredInstall = e
  if ($('#offline')) installInfo()
})
window.addEventListener('appinstalled', () => {
  deferredInstall = null
  document.querySelector('[data-do=install]')?.remove()
})
function cacheStatus(text) {
  offline = text
  if ($('#offline')) $('#offline').textContent = text
}
home()
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js')
    .then((reg) => {
      const worker = reg.installing
      if (worker)
        worker.addEventListener('statechange', () => {
          if (worker.state === 'redundant' && !reg.active)
            cacheStatus('Download incomplete. Reconnect and reload to retry.')
        })
      return navigator.serviceWorker.ready
    })
    .then(() => cacheStatus('All 12 worlds are ready offline.'))
    .catch(() => cacheStatus('Offline download failed. Reconnect and reload to retry.'))
} else cacheStatus('Open the production build on localhost or HTTPS to play offline.')
