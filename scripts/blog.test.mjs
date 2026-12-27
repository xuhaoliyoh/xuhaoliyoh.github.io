import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { esc, parsePost } from './markdown.mjs'

test('普通 Markdown 自动提取标题、摘要、首张图和默认日期', () => {
  const p = parsePost('# 你好 **夏天**\n\n雨过天晴。\n\n![天](<../images/天空 1.png>)',
    'posts/第一篇.md', () => '2026-06-01')
  assert.equal(p.title,'你好 夏天')
  assert.equal(p.description,'雨过天晴。')
  assert.equal(p.date,'2026-06-01')
  assert.equal(p.cover,'images/'+encodeURIComponent('天空 1.png'))
  assert.match(p.content,/src="\.\.\/images\//)
  assert.doesNotMatch(p.content, /<h1>/)
  assert.equal(p.url,'posts/'+encodeURIComponent('第一篇')+'.html')
})
test('正文保留 Markdown 强调和引用，搜索内容只提取文本', () => {
  const p = parsePost('# 随笔\n\n*斜体* 和 **重点**\n\n> 一段引用', 'posts/2026-12-01-post.md')
  assert.match(p.content, /<em>斜体<\/em> 和 <strong>重点<\/strong>/)
  assert.match(p.content, /<blockquote>\s*<p>一段引用<\/p>/)
  assert.equal(p.title, '随笔')
  assert.equal(p.body, '斜体 和 重点 一段引用')
})
test('指定封面和摘要，代码块及跨文章链接', () => {
  const p = parsePost('---\ntitle: 标题\ndescription: 描述\ncategory: 代码\ncover: /images/c.jpg\n---\n[更多](hello.md)\n\n```js\nconst a = 1\n```',
    'posts/2025-01-01-code.md')
  assert.equal(p.date, '2025-01-01')
  assert.equal(p.description,'描述')
  assert.equal(p.category,'代码')
  assert.equal(p.cover,'images/c.jpg')
  assert.match(p.content,/class="language-js"/)
  assert.match(p.content,/href="hello.html"/)
})
test('不显示草稿，不运行 Markdown 里的脚本', () => {
  assert.equal(parsePost('---\ndraft: true\n---\n未发布', 'posts/draft.md'), null)
  const p = parsePost('文本 <script>0</script>','posts/2026-01-01-example.md')
  assert.doesNotMatch(p.content,/<script>/)
  assert.throws(()=>parsePost('测试','posts/2026-02-30-test.md'), /日期/)
})
test('首页和归档始终提供基础分类，且覆盖所有已发布文章', () => {
  const index = readFileSync('_site/assets/search.js','utf8')
  const posts = JSON.parse(index.replace(/^window\.blogIndex = /, ''))
  const categories = [...new Set(['', '随笔', '技术', ...posts.map(post => post.category)])]
  for (const file of ['index.html','archive.html']) {
    const html = readFileSync('_site/'+file,'utf8')
    const filters = [...html.matchAll(/data-filter="([^"]*)"/g)].map(match => match[1])
    assert.deepEqual(filters, categories.map(esc))
    assert.equal(html.match(/data-category=/g)?.length ?? 0, posts.length)
    assert.match(html, /data-filter="" aria-pressed="true"/)
  }
  for (const post of posts) {
    const html = readFileSync('_site/'+decodeURIComponent(post.url),'utf8')
    assert.ok(html.includes('../index.html?category='+encodeURIComponent(post.category)+'#articles'))
  }
})
test('所有生成页面引用的本地图片、样式、脚本和页面都能找到', () => {
  const files = new Set(readdirSync('_site', {recursive:true}).map(file => resolve('_site',file)))
  const problems = []
  for (const file of files) {
    if (!file.endsWith('.html')) continue
    const html = readFileSync(file,'utf8')
    for (const [,url] of html.matchAll(/\s(?:src|href)="([^"]+)"/g)) {
      if (/^(?:[a-z]+:|\/\/|#)/i.test(url)) continue
      const dest = decodeURIComponent(url.split(/[?#]/)[0])
      const local = dest.startsWith('/') ? resolve('_site','.'+dest) : resolve(dirname(file),dest)
      if (local !== resolve('_site') && !files.has(local)) problems.push(file+' 找不到 '+url)
    }
  }
  assert.deepEqual(problems,[])
  for (const path of ['index.html','archive.html','about.html','assets/search.js','feed.xml','assets/caveat.woff2']) {
    assert.ok(existsSync('_site/'+path), path)
  }
})
