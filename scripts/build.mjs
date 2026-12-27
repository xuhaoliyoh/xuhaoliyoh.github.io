import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { parsePost, day, esc } from './markdown.mjs'
import { icon } from './icons.mjs'

const url = 'https://xuhaoliyoh.github.io/'
const github = 'https://github.com/xuhaoliyoh'
const brand = 'Liyoh 的博客'
const banner = 'images/coast-smile.webp'
const intro = '写写代码，记下生活里有意思的小事。'
const write = (path, html) => writeFileSync('_site/' + path, html + '\n')
const list = (items, render) => items.map(render).join('\n')
const coverSrc = (path, root = '') => path.startsWith('images/') ? root + esc(path) : esc(path)

function page({ title, description = intro, path, content, image, nav, isPost = false }) {
  const root = isPost ? '../' : path === '404.html' ? '/' : ''
  const tabs = [['index','首页'], ['archive','归档'], ['about','关于']]
  const label = title ? esc(title) + ' · ' + brand : brand
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${label}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${label}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${isPost ? 'article' : 'website'}">
<meta property="og:image" content="${coverSrc(image || banner,url)}">
<meta property="og:url" content="${url + path}">
<link rel="canonical" href="${url + path}">
<link rel="alternate" type="application/rss+xml" href="${root}feed.xml" title="${brand}">
<link rel="icon" href="${root}assets/duck.svg">
<link rel="preload" href="${root}assets/caveat.woff2" as="font" type="font/woff2" crossorigin>
<script>try{if(localStorage.getItem('liyoh-theme')==='dark') document.documentElement.dataset.theme='dark'}catch{}</script>
<link rel="stylesheet" href="${root}assets/style.css">
<script defer src="${root}assets/site.js"></script>
</head>
<body data-root="${root}"${nav === 'index' || isPost ? ' class="journal"' : ''}>
<header class="top"><div class="wrap bar">
  <a class="brand" href="${root}index.html" aria-label="Liyoh 首页"><img src="${root}assets/duck.svg" alt="" width="42" height="40">Liyoh</a>
  <nav aria-label="主导航">${list(tabs, ([file, name]) =>
    `<a href="${root + file}.html"${nav === file ? ' aria-current="page"' : ''}>${name}</a>`)}</nav>
  <div class="tools">
    <button id="search" aria-label="搜索文章" title="搜索文章 ( / )">${icon('search')}</button>
    <button id="theme" aria-label="切换夜间模式" title="切换夜间模式">${icon('moon')}${icon('sun')}</button>
  </div>
</div></header>
<main>${content}</main>
<footer class="wrap bottom"><span>© ${day().slice(0,4)} Liyoh</span>
  <a href="${github}">GitHub</a><a href="${root}feed.xml">RSS</a></footer>
<dialog id="finder" aria-label="搜索文章">
  <div class="searchbar">${icon('search')}<input type="search" placeholder="搜索文章、分类或正文…" aria-label="搜索文章" autofocus>
  <button aria-label="关闭搜索">${icon('close')}</button></div>
  <div class="results" aria-live="polite"></div>
</dialog>
</body></html>`
}

function metadata(p, linkCategory = false) {
  const label = icon('tag') + esc(p.category)
  const category = linkCategory
    ? `<a href="../index.html?category=${encodeURIComponent(p.category)}#articles" aria-label="查看${esc(p.category)}分类的文章">${label}</a>`
    : `<span>${label}</span>`
  return `<div class="meta"><time datetime="${p.date}">${icon('calendar')}${p.date.replaceAll('-', '.')}</time>${category}</div>`
}

function filters(posts) {
  const categories = new Set(['随笔', '技术', ...posts.map(p => p.category)])
  return `<div class="tabs" role="group" aria-label="按分类筛选文章">
    <button data-filter="" aria-pressed="true">全部</button>
    ${list([...categories], c => `<button data-filter="${esc(c)}" aria-pressed="false">${esc(c)}</button>`)}
  </div>`
}

const empty = '<p class="empty" role="status" hidden>这个分类下还没有文章。</p>'

function home(posts) {
  return page({ path: '', nav: 'index', content: `
  <section class="hero" aria-labelledby="hello">
    <img class="scene" src="${banner}" fetchpriority="high" alt="戴蓝领巾的小黄鸭坐在海边的草坡上，笑着挥动翅膀">
    <div class="wrap welcome">
      <h1 id="hello">你好，我是 <em>Liyoh<svg viewBox="0 0 152 14" aria-hidden="true"><path d="M2 11Q58 -2 146 5Q158 9 142 10Q70 6 7 14Z"/></svg></em></h1>
      <p>${intro}</p>
      <div class="social"><a href="${github}" title="GitHub" aria-label="Liyoh 的 GitHub">${icon('github')}</a>
      <a href="feed.xml" title="RSS 订阅" aria-label="RSS 订阅">${icon('rss')}</a></div>
    </div>
  </section>
  <section class="wrap entries" id="articles" aria-labelledby="recent">
    <div class="sectionhead">
      <div class="section-title">
        <h2 id="recent">最近文章</h2>
        <svg class="pen-stroke" viewBox="0 0 103 42" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12C28 0 57 6 55 22C53 35 35 26 42 16C51 3 79 12 97 35M84 32L98 36L96 23"/>
        </svg>
      </div>
      ${filters(posts)}
    </div>
    <div class="list">
    ${list(posts, (p,i) => `<article data-category="${esc(p.category)}">
      <a class="entry" href="${p.url}">
        ${p.cover ? `<div class="thumb"><img src="${coverSrc(p.cover)}" alt="" ${i>1?'loading="lazy"':''}></div>` : ''}
        <div class="excerpt"><h3>${esc(p.title)}</h3>
        <p>${esc(p.description)}</p>
        <div class="entry-foot">${metadata(p)}<span class="turn-page" aria-hidden="true">翻开这页 ${icon('arrow')}</span></div>
        </div>
      </a>
    </article>`)}
    ${empty}
    </div>
  </section>` })
}

function archive(posts) {
  const years = Map.groupBy(posts, p => p.date.slice(0,4))
  return page({title:'归档', path:'archive.html', nav:'archive', content:`
    <section class="reading archive">
    <div class="sectionhead">
      <h1>文章归档 <small aria-live="polite">共 <span id="count">${posts.length}</span> 篇</small></h1>
      ${filters(posts)}
    </div>
    ${list([...years], ([year, group]) => `<section class="year"><h2>${year}</h2>
      ${list(group, p => `<a href="${p.url}" data-category="${esc(p.category)}"><time>${p.date.slice(5).replace('-','.')}</time>
        <strong>${esc(p.title)}</strong><small>${esc(p.category)}</small></a>`)}
    </section>`)}
    ${empty}
    </section>` })
}

function article(p, other) {
  const cover = p.cover && coverSrc(p.cover, '../')
  return page({ title: p.title, path: p.url, description:p.description, image:p.cover, isPost:true,
    content:`<div class="story">
    <a href="../index.html#articles" class="back">${icon('arrow')} 所有文章</a>
    <article class="reading">
    <header class="story-head">
      <div><h1><span>${esc(p.title)}</span></h1>${metadata(p, true)}</div>
      ${cover && !p.content.includes(`src="${cover}"`) ? `<div class="thumb"><img src="${cover}" alt=""></div>` : ''}
    </header>
    <div class="prose">${p.content}</div>
    <div class="after"><a href="../archive.html">文章归档</a>${other ? `<a href="../${other.url}">${esc(other.title)} ${icon('arrow')}</a>` : ''}</div>
  </article></div>` })
}

function feed(posts) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${brand}</title><link>${url}</link><description>${intro}</description><language>zh-CN</language>
${list(posts.slice(0,30), p => `<item><title>${esc(p.title)}</title><link>${url+p.url}</link>
<guid>${url+p.url}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate>
<description>${esc(p.description)}</description></item>`)}
</channel></rss>`
}

export function build() {
  const posts = readdirSync('posts').filter(name => !name.startsWith('.') && name.endsWith('.md'))
    .map(name => parsePost(readFileSync('posts/'+name, 'utf8'), 'posts/'+name))
    .filter(Boolean).sort((a,b) => b.date.localeCompare(a.date) || a.name.localeCompare(b.name,'zh-CN'))

  rmSync('_site', { recursive:true, force:true })
  mkdirSync('_site/posts', { recursive:true })
  cpSync('assets','_site/assets',{recursive:true})
  cpSync('images','_site/images',{ recursive:true, filter: file =>
    !file.split('/').pop().startsWith('.') &&
    (statSync(file).isDirectory() || /\.(?:avif|gif|jpe?g|png|webp|svg)$/i.test(file))
  })
  const font = 'node_modules/@fontsource/caveat/'
  cpSync(font+'files/caveat-latin-700-normal.woff2','_site/assets/caveat.woff2')
  cpSync(font+'LICENSE','_site/assets/caveat-license.txt')
  write('index.html', home(posts))
  write('archive.html', archive(posts))
  write('about.html', page({ title:'关于', nav:'about', path:'about.html', content:`
    <article class="reading about">
      <img class="about-avatar" src="assets/psyduck-avatar.png" alt="Liyoh 的可达鸭头像" width="112" height="112">
      <h1>你好，我是 Liyoh</h1>
      <div class="prose">${parsePost(readFileSync('about.md','utf8'),'about.md',() => day()).content}</div>
      <div class="after"><a href="${github}">${icon('github')} GitHub</a><a href="feed.xml">${icon('rss')} 订阅文章</a></div>
    </article>` }))
  write('404.html', page({title:'页面未找到',path:'404.html',
    content:'<section class="reading"><h1>找不到这一页</h1><a class="back" href="/">回到首页</a></section>'}))
  posts.forEach((p,i) => write('posts/'+p.name+'.html', article(p,posts[i+1] || posts[i-1])))
  write('feed.xml', feed(posts))
  const index = posts.map(({url,title,category,date,description,body}) => ({url,title,category,date,description,body}))
  write('assets/search.js','window.blogIndex = ' + JSON.stringify(index))
  console.log('已生成 ' + posts.length + ' 篇文章，首页在 _site/index.html')
}

if (import.meta.main) build()
