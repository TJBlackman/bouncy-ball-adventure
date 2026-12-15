import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const paths = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter((e) => e.isFile() && e.name !== 'sw.js')
  .map((e) => (e.parentPath + '/' + e.name).replaceAll('\\', '/').replace(/^dist\//, ''))
  .sort()
const hash = createHash('sha256')
const template = await readFile('worker.js', 'utf8')
hash.update(template)
for (const p of paths) hash.update(p).update(await readFile('dist/' + p))
const version = hash.digest('hex').slice(0, 16)
await writeFile(
  'dist/sw.js',
  template
    .replace('VERSION', version)
    .replace('ASSETS', JSON.stringify(paths.map((p) => (p === 'index.html' ? './' : './' + p)))),
)
console.log('Offline cache', version, paths.length, 'files')
