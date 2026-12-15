// Independent production-build regression test. Never touches the player's profile or saves.
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { worlds } from '../src/course.js'

const server = process.argv.includes('--live')
  ? null
  : await preview({ preview: { host: '127.0.0.1', port: 4387 }, logLevel: 'error' })
const url = server?.resolvedUrls.local[0] ?? 'https://bouncy.trevorblackman.dev/'
let context
try {
  context = await chromium.launchPersistentContext('', {
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
    viewport: { width: 720, height: 480 },
    hasTouch: true,
  })
  let tab = await context.newPage()
  const errors = []
  const watch = (page) => {
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('requestfailed', (req) => errors.push(req.url()))
    page.setDefaultTimeout(10000)
  }
  watch(tab)
  const btn = (label) => tab.getByRole('button', { name: label, exact: true })
  await tab.goto(url)
  await tab.waitForFunction(() => navigator.serviceWorker.controller)
  const report = await tab.evaluate(async () => {
    const cache = await caches.open((await caches.keys()).find((k) => k.startsWith('bouncy-adventure-')))
    const paths = (await cache.keys()).map((k) => new URL(k.url).pathname)
    return { paths, manifest: await (await fetch('./game.webmanifest')).json() }
  })
  assert.equal(report.paths.filter((s) => s.match(/world\d+\.webp/)).length, 12)
  assert(report.paths.includes('/'))
  assert(report.manifest.icons.every((i) => report.paths.includes('/' + i.src)))
  const session = await context.newCDPSession(tab)
  const { installabilityErrors } = await session.send('Page.getInstallabilityErrors')
  assert.deepEqual(installabilityErrors, [])
  console.log('Chrome installability OK. Cache ready with', report.paths.length, 'responses')
  await btn('Turn sound off').click()
  await tab.close()
  await server?.close()
  await context.setOffline(true)
  tab = await context.newPage()
  watch(tab)
  const response = await tab.goto(url)
  assert(response.fromServiceWorker())
  await btn('Turn sound on').waitFor()
  await btn('Install game').click()
  await tab.getByText('All 12 worlds are ready offline.').waitFor()
  await btn('Close').click()
  await btn('Worlds').click()
  assert.equal(await tab.locator('.card').count(), 12)
  assert(
    await tab.evaluate(async () => {
      await Promise.all([...document.images].map((img) => img.decode()))
      return true
    }),
  )
  console.log('Offline cold page load, saved sound setting, world images OK')
  const available = () => tab.locator('.card:enabled').count()
  assert.equal(await available(), 1)
  assert(await btn('1 Sky Islands').isEnabled())
  const seventh = tab.locator('.card[data-id="6"]')
  assert(await seventh.isDisabled())
  assert((await seventh.innerText()).includes('Finish world 6'))
  // Exercise the launch guard independently of the browser's disabled-button handling.
  await seventh.evaluate((el) => el.dispatchEvent(new MouseEvent('click', { bubbles: true })))
  assert(await tab.locator('.picker').isVisible())
  const seed = async (count) => {
    await tab.evaluate((count) => {
      // Simulate v1 saves in this isolated profile, including a stale next-world pointer.
      const records = Object.fromEntries(
        Array.from({ length: count }, (_, id) => [id, { stars: 1, pets: 0 }]),
      )
      localStorage.setItem('bouncy-adventure-v1', JSON.stringify({ records, next: 10, muted: true }))
    }, count)
    await tab.reload()
    await btn('Worlds').click()
  }
  await seed(5)
  assert.equal(await available(), 6)
  assert(await seventh.isDisabled())
  await btn('Home').click()
  await btn('Play').click()
  await tab.getByText('6 · Splash Bay').waitFor({ state: 'attached' })
  await btn('Pause').click()
  await btn('Worlds').click()
  assert(await seventh.isDisabled())
  console.log('Fresh profile, launch guard, and world 6 prerequisite OK')
  await seed(12)
  assert.equal(await available(), 12)
  for (const w of worlds) {
    await tab.setViewportSize(w.id % 2 ? { width: 390, height: 844 } : { width: 720, height: 480 })
    await btn(w.id + 1 + ' ' + w.name).tap()
    await btn('Pause').waitFor()
    await tab.waitForFunction(() => parseFloat(document.querySelector('#progress').style.width) > 0.25)
    await tab.keyboard.press('Space')
    await tab.mouse.move(180, 300)
    await tab.mouse.down()
    await tab.mouse.move(310, 300)
    await tab.mouse.up()
    await btn('Pause').tap()
    await btn('Resume').tap()
    await btn('Pause').tap()
    await btn('Worlds').tap()
    console.log('Offline render, controls and pause OK:', w.name)
  }
  if (process.argv.includes('--finish')) {
    await tab.setViewportSize({ width: 600, height: 380 })
    await seed(0)
    await btn('1 Sky Islands').click()
    const rush = tab.locator('#rush')
    await rush.waitFor({ timeout: 20000 })
    assert((await rush.innerText()).includes('BOOST'))
    await tab.keyboard.down('ArrowRight')
    await tab.locator('#retry').waitFor()
    await tab.keyboard.up('ArrowRight')
    await tab.locator('#retry').waitFor({ state: 'hidden' })
    assert.equal(await tab.locator('#stars').innerText(), '0')
    assert.equal(await tab.locator('#pets').innerText(), '0')
    await tab.getByText('1 · Sky Islands').waitFor({ state: 'attached' })
    assert(await tab.evaluate(() => parseFloat(document.querySelector('#progress').style.width || 0) < 3))
    await tab.mouse.move(60, 280)
    await tab.mouse.down()
    await tab.mouse.move(525, 280)
    await tab.mouse.up()
    await tab.locator('#retry').waitFor()
    await tab.locator('#retry').waitFor({ state: 'hidden' })
    await btn('Pause').click()
    await btn('Worlds').click()
    assert.equal(await available(), 1)
    await btn('1 Sky Islands').click()
    console.log('Offline boost, keyboard and drag falls, and automatic restarts OK')
    for (const form of ['kitty', 'giant', 'tiny', 'dragon']) {
      const badge = tab.locator('#power[data-form="' + form + '"]')
      await badge.waitFor({ timeout: 55000 })
      assert((await badge.innerText()).length > 0)
      if (form === 'kitty') {
        await btn('Pause').click()
        const meter = badge.locator('div')
        const before = await meter.getAttribute('style')
        await tab.waitForTimeout(250)
        assert.equal(await meter.getAttribute('style'), before)
        await btn('Resume').click()
      }
      await tab.waitForTimeout(700)
      if (process.argv.includes('--screenshots')) await tab.screenshot({ path: 'qa/' + form + '.png' })
      await badge.waitFor({ state: 'hidden', timeout: 40000 })
      console.log('Offline transformation and expiry OK:', form)
    }
    await btn('Next world').waitFor({ timeout: 150000 })
    await tab.getByText('Magic Forest unlocked!').waitFor()
    await btn('Next world').click()
    await btn('Pause').click()
    await btn('Home').click()
    await tab.reload()
    await btn('Play').waitFor()
    assert(Number(await tab.locator('#stars').textContent()) >= 3)
    await btn('Play').click()
    await tab.getByText('2 · Magic Forest').waitFor({ state: 'attached' })
    await btn('Pause').click()
    await btn('Worlds').click()
    assert.equal(await available(), 2)
    await btn('1 Sky Islands').click()
    await btn('Pause').click()
    await btn('Worlds').click()
    assert(await btn('2 Magic Forest').isEnabled())
    console.log('Offline finish, next world, replay and saved unlock OK')
    await seed(5)
    await btn('6 Splash Bay').click()
    await tab.getByText('Aurora Peaks unlocked!').waitFor({ timeout: 150000 })
    await tab.reload()
    await btn('Worlds').click()
    assert.equal(await available(), 7)
    await btn('7 Aurora Peaks').click()
    await btn('Pause').click()
    await btn('Worlds').click()
    assert.equal(await available(), 7)
    console.log('World 6 finish unlocks 7 offline, world 8 stays locked')
  }
  assert.deepEqual(errors, [])
} finally {
  await context?.close()
  if (server?.httpServer.listening) await server.close()
}
