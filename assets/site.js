const root = document.body.dataset.root
const theme = document.querySelector('#theme')
const html = document.documentElement
function themeLabel() {
  const label = html.dataset.theme === 'dark' ? '切换到日间模式' : '切换到夜间模式'
  theme.title = label
  theme.setAttribute('aria-label', label)
}
themeLabel()
theme.onclick = () => {
  html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('liyoh-theme', html.dataset.theme) } catch {}
  themeLabel()
}

const filters = [...document.querySelectorAll('[data-filter]')]
if (filters.length) {
  const rows = document.querySelectorAll('[data-category]')
  const count = document.querySelector('#count')
  const empty = document.querySelector('.empty')
  function selectCategory(button) {
    const category = button.dataset.filter
    for (const item of filters) item.setAttribute('aria-pressed', item === button)
    let visible = 0
    for (const row of rows) {
      row.hidden = !!category && category !== row.dataset.category
      if (!row.hidden) visible++
    }
    for (const year of document.querySelectorAll('.year')) {
      year.hidden = !year.querySelector('[data-category]:not([hidden])')
    }
    if (count) count.textContent = visible
    empty.hidden = visible > 0
  }
  const url = new URL(location.href)
  const current = url.searchParams.get('category')
  selectCategory(filters.find(item => item.dataset.filter === current) || filters[0])
  for (const button of filters) button.onclick = () => {
    selectCategory(button)
    const category = button.dataset.filter
    if (category) url.searchParams.set('category', category)
    else url.searchParams.delete('category')
    history.replaceState(null, '', url)
  }
}

const finder = document.querySelector('#finder')
const input = finder.querySelector('input')
const results = finder.querySelector('.results')
function find() {
  if (!window.blogIndex) return
  const terms = input.value.trim().toLowerCase().split(/\s+/)
  results.replaceChildren()
  for (const post of window.blogIndex) {
    const haystack = [post.title, post.description,post.category,post.body,post.date].join(' ').toLowerCase()
    if (!terms.every(term => haystack.includes(term))) continue
    const link = document.createElement('a')
    link.href = root + post.url
    const detail = document.createElement('small')
    detail.textContent = post.date + '  ·  ' + post.category
    link.append(post.title, detail)
    results.append(link)
  }
  if (!results.children.length) results.textContent = '没有找到文章，换个词试试。'
}
function openSearch() {
  finder.showModal()
  input.value = ''
  input.focus()
  if (window.blogIndex) return find()
  results.textContent = '加载中…'
  const script = document.createElement('script')
  script.src = root+'assets/search.js'
  script.onload = find
  script.onerror = () => { results.textContent = '加载失败，请关闭后重试。' }
  document.head.append(script)
}
document.querySelector('#search').onclick = openSearch
finder.querySelector('button').onclick = () => finder.close()
finder.addEventListener('click', e => {
  if (e.target === finder) finder.close()
})
input.oninput = find
input.onkeydown = e => {
  if (e.key === 'Enter' && !e.isComposing) results.querySelector('a')?.click()
}
document.addEventListener('keydown', e => {
  if (!finder.open && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === '/') {
    e.preventDefault()
    openSearch()
  }
})
