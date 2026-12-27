// Puts the rendered page into dist/index.html, so the text shows before JavaScript loads.
import { readFile, writeFile, rm } from 'node:fs/promises'
import { render } from './.ssr/entry-server.js'

const file = 'dist/index.html'
const html = await readFile(file, 'utf8')
const app = await render()
await writeFile(file, html.replace('<div id="app"></div>', () => `<div id="app">${app}</div>`))
await rm('.ssr', { recursive: true })
