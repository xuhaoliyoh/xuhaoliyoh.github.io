import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { existsSync, readFileSync, watch, statSync } from 'node:fs'
import { build } from './build.mjs'

const port = Number(process.env.PORT || 4321)
const folder = resolve('_site')
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp',
  '.gif':'image/gif','.jpg':'image/jpeg','.jpeg':'image/jpeg','.avif':'image/avif','.png':'image/png',
  '.xml':'application/xml','.svg':'image/svg+xml','.woff2':'font/woff2'}
build()
let timer
for (const path of ['assets','posts','images','about.md']) {
  watch(path, { recursive: path !== 'about.md' }, () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      try { build() } catch (e) { console.error(e.message) }
    }, 150)
  })
}
createServer((req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const target = resolve(folder, '.' + (path === '/' ? '/index.html' : path))
    if (!target.startsWith(folder + sep) || !existsSync(target) || !statSync(target).isFile()) {
      res.writeHead(404, {'Content-Type':'text/html;charset=utf-8'})
      return res.end(readFileSync('_site/404.html'))
    }
    res.setHeader('Content-Type',mime[extname(target).toLowerCase()] || 'application/octet-stream')
    res.setHeader('Cache-Control','no-store')
    res.end(readFileSync(target))
  } catch {
    res.writeHead(400).end()
  }
}).listen(port, '127.0.0.1', () => console.log('预览地址 http://127.0.0.1:' + port))
