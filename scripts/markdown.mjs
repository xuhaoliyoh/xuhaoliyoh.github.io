import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'
import { execFileSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { basename, dirname } from 'node:path'

export const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const md = new MarkdownIt({ html: false, linkify: true, typographer: false })
const text = token => token.children?.filter(t => ['text', 'code_inline'].includes(t.type))
  .map(t => t.content).join('') || ''

export function day(date = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(date)
}
function fileDate(path) {
  try {
    const added = execFileSync('git', ['log', '-1', '--diff-filter=A', '--format=%aI', '--', path],
      { encoding: 'utf8', stdio: ['ignore','pipe','ignore'] }).trim()
    if (added) return day(new Date(added))
  } catch { /* 未创建首次提交或本地下载的源码包 */ }
  return day(statSync(path).mtime)
}

// Posts and their rendered HTML live at the same depth. Support GitHub-relative image links as well.
export function imagePath(url) {
  if (/^https?:\/\//i.test(url)) return url
  const name = decodeURIComponent(url.replace(/^(?:(?:\.\.?\/)|\/)?images\//,''))
  if (!name || /(^|\/)\.\.?(\/|$)|[:\\?#]/.test(name)) throw Error('无效的图片路径 ' + url)
  return 'images/' + name.split('/').map(encodeURIComponent).join('/')
}

export function parsePost(source, file, dateFallback = fileDate) {
  const raw = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim()
  const header = raw.match(/^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/)
  const data = header ? (parse(header[1]) ?? {}) : {}
  if (data.draft === true) return null
  const name = basename(file, '.md')
  if (!name || name.startsWith('.')) throw Error('请给文章起一个文件名')
  const date = String(data.date || name.match(/^\d{4}-\d{2}-\d{2}/)?.[0] || dateFallback(file))
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(Date.parse(date)) ||
      new Date(date).toISOString().slice(0,10) !== date) throw Error(file + ' 的日期应为 YYYY-MM-DD')

  const env = {}
  const tokens = md.parse(raw.slice(header?.[0].length || 0), env)
  const heading = tokens[0]?.type === 'heading_open' && tokens[0].tag === 'h1' ? text(tokens[1]) : ''
  const title = String(data.title || heading || name.replace(/^\d{4}-\d{2}-\d{2}-/, ''))
  if (heading === title) tokens.splice(0, 3)

  let firstImage, paragraph
  for (const [i,token] of tokens.entries()) {
    if (token.type !== 'inline') continue
    if (!paragraph && tokens[i-1]?.type === 'paragraph_open') paragraph = text(token).trim()
    for (const child of token.children || []) {
      if (child.type === 'image') {
        const image = imagePath(child.attrGet('src'))
        firstImage ||= image
        child.attrSet('src', image.startsWith('images/') && dirname(file) === 'posts' ? '../' + image : image)
        child.attrSet('loading', 'lazy')
      }
      if (child.type === 'link_open') {
        const href = child.attrGet('href')
        if (!/^(?:[a-z]+:|\/\/)/i.test(href)) child.attrSet('href', href.replace(/\.md(?=#|$)/, '.html'))
      }
    }
  }
  const content = md.renderer.render(tokens, md.options, env)
  const body = tokens.map(t => t.type === 'inline' ? text(t) : t.content).join(' ').replace(/\s+/g, ' ').trim()
  const summary = paragraph || body
  return {
    title, date, name, url: 'posts/' + encodeURIComponent(name) + '.html',
    category: String(data.category || '随笔'),
    description: String(data.description ?? (summary.length > 76 ? summary.slice(0,75) + '…' : summary)),
    cover: data.cover === false ? null : data.cover ? imagePath(data.cover) : firstImage,
    body, content
  }
}
