import sharp from 'sharp'
import { copyFile } from 'node:fs/promises'
await copyFile('node_modules/three/LICENSE', 'public/three-license.txt')
const img = (name) => sharp('art/' + name + '.png')
await img('title').webp({ quality: 94 }).toFile('public/title.webp')
await img('logo').resize(1100).webp({ quality: 95, alphaQuality: 100 }).toFile('public/logo.webp')
for (let i = 0; i < 12; i++) {
  const left = 627 * (i % 2) + 3,
    top = Math.round(418 * (Math.floor(i / 2) % 3)) + 3
  await img(i < 6 ? 'sky1' : 'sky2')
    .extract({ left, top, width: 621, height: 411 })
    .webp({ quality: 92 })
    .toFile('public/world' + i + '.webp')
}
for (const size of [180, 192, 512, 640]) {
  const w = size === 640 ? 740 : 600
  await img('title')
    .extract({ left: 1218 - w / 2, top: 469 - w / 2, width: w, height: w })
    .resize(size)
    .png()
    .toFile('public/icon' + size + '.png')
}
for (const name of ['lilita-one', 'nunito'])
  await copyFile('node_modules/@fontsource/' + name + '/LICENSE', 'public/' + name + '-license.txt')
