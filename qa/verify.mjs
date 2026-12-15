import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const site = 'https://bouncy.trevorblackman.dev/'
const worker = await readFile('dist/sw.js', 'utf8')
const paths = JSON.parse(worker.match(/const files = (\[.*\])/)[1])
paths.push('sw.js')
const queue = paths.slice()
let bytes = 0
await Promise.all(
  Array.from({ length: 5 }, async () => {
    while (queue.length) {
      const path = queue.shift()
      const local = await readFile('dist/' + (path === './' ? 'index.html' : path))
      const response = await fetch(new URL(path, site), {
        redirect: 'error',
        signal: AbortSignal.timeout(20000),
      })
      assert.equal(response.status, 200, path)
      const mime = response.headers.get('content-type')
      if (path.endsWith('.js')) assert.match(mime, /javascript/)
      if (path.endsWith('.webmanifest')) assert.match(mime, /json/)
      const remote = Buffer.from(await response.arrayBuffer())
      assert(local.equals(remote), 'Content differs at ' + path)
      bytes += remote.length
    }
  }),
)
console.log('Verified', paths.length, 'live files including the service worker,', bytes, 'bytes')
