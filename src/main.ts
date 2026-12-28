import './style.css'
import { commands, type CommandItem } from './data/commands'
import { commandTranslations, type CommandLocale } from './data/command-locales'

const app = document.querySelector<HTMLDivElement>('#app')!
type Page = 'home' | 'commands' | 'trending' | 'connect' | 'account' | 'scripts' | 'shell' | 'about'
const page = (location.pathname.replace(/^\/+|\/+$/g, '') || 'home') as Page
const currentPage: Page = ['home', 'commands', 'trending', 'connect', 'account', 'scripts', 'shell', 'about'].includes(page) ? page : 'home'

const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character] ?? character))
const copyText = async (value: string) => {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value)
  const helper = document.createElement('textarea')
  helper.value = value
  helper.style.position = 'fixed'
  helper.style.opacity = '0'
  document.body.appendChild(helper)
  helper.select()
  document.execCommand('copy')
  helper.remove()
}

const nav = (active: Page) => `
  <header class="site-header">
    <a class="brand" href="/" aria-label="LSCD Cloud 首页"><span class="brand-mark"><span>ls</span><span>cd</span></span><span class="brand-name">lscd<span>.cloud</span></span></a>
    <nav class="nav-links" aria-label="主导航">
      <a class="${active === 'commands' ? 'nav-active' : ''}" href="/commands">命令库</a>
      <a class="${active === 'trending' ? 'nav-active' : ''}" href="/trending">GitHub 热点</a>
      <a class="${active === 'connect' ? 'nav-active' : ''}" href="/connect">连接服务器</a>
      <a class="${active === 'scripts' ? 'nav-active' : ''}" href="/scripts">脚本社区</a>
      <a class="github-link" href="/account">账户 <span>↗</span></a>
    </nav>
  </header>`

const footer = `<footer><span>© 2026 LSCD Cloud</span><span>OPEN SOURCE · BUILT ON CLOUDFLARE</span><span>从终端进入云端 <span class="footer-arrow">↗</span></span></footer>`
const pageShell = (active: Page, content: string) => `<div class="shell-grid"></div>${nav(active)}<main id="top">${content}</main>${footer}`
const sectionHead = (kicker: string, title: string, description: string) => `<div class="section-heading"><div><div class="section-kicker">${kicker}</div><h2>${title}</h2></div><p>${description}</p></div>`

const homePage = () => `
  <section class="hero home-hero">
    <div class="hero-copy"><div class="eyebrow"><span class="pulse-dot"></span> OPEN SOURCE · CLOUDFLARE NATIVE</div><h1>从终端<br /><em>进入云端</em></h1><p>Linux 命令、GitHub 热点、脚本协作和安全连接工具，集中在一个轻量的开发者入口。</p><div class="hero-actions"><a class="primary-button" href="/commands">打开命令库 <span>↗</span></a><a class="text-button" href="/trending">查看 GitHub 热点 <span>↗</span></a></div></div>
    <div class="terminal-window" aria-label="终端演示"><div class="terminal-bar"><span class="window-dot red"></span><span class="window-dot yellow"></span><span class="window-dot green"></span><span class="terminal-title">lscd-cloud — zsh</span><span class="terminal-status">● online</span></div><div class="terminal-body"><div><span class="prompt">~/workspace</span> <span class="muted">$</span> <span>lscd open commands</span></div><div class="terminal-output"><span class="accent">17</span> commands ready<br /><span class="accent">12</span> GitHub projects synced<br /><span class="success">✓</span> edge API online</div><div><span class="prompt">~/workspace</span> <span class="muted">$</span> <span class="typing">connect --ssh</span><span class="cursor"></span></div></div></div>
  </section>
  <section class="home-links" aria-label="工具入口">
    <a class="home-link-card" href="/commands"><span class="section-kicker">01 / KNOWLEDGE</span><strong>Linux 命令大全 <span>↗</span></strong><p>按分类搜索命令、查看示例、收藏常用操作。</p></a>
    <a class="home-link-card" href="/trending"><span class="section-kicker">02 / RADAR</span><strong>GitHub 热点 <span>↗</span></strong><p>自动同步最近 7 天快速获得关注的开源项目。</p></a>
    <a class="home-link-card" href="/scripts"><span class="section-kicker">03 / COMMUNITY</span><strong>脚本社区 <span>↗</span></strong><p>提交、审核和复用开发者脚本。</p></a>
    <a class="home-link-card" href="/connect"><span class="section-kicker">04 / REMOTE</span><strong>连接服务器 <span>↗</span></strong><p>生成安全的 SSH 连接命令，不接触密码和私钥。</p></a>
  </section>
  <section class="home-note"><div class="section-kicker">BUILT IN PUBLIC</div><h2>把常用工具<br /><em>放在一个入口</em></h2><a class="text-button" href="/about">了解项目架构 <span>↗</span></a></section>`

const commandCard = (item: CommandItem, locale: CommandLocale) => {
  const translation = locale === 'en' ? commandTranslations[item.slug] : undefined
  const title = translation?.title ?? item.title
  const description = translation?.description ?? item.description
  const notes = translation?.notes ?? item.notes
  return `<article class="command-card" data-search="${escapeHtml(`${item.command} ${title} ${description} ${notes.join(' ')}`)}" data-category="${escapeHtml(item.category)}" data-slug="${item.slug}"><div class="card-topline"><span class="command-chip">${escapeHtml(item.command)}</span><button class="favorite-button" data-favorite="${item.slug}" type="button" aria-label="收藏 ${escapeHtml(item.command)}" aria-pressed="false">☆</button><span class="category-label">${escapeHtml(item.category)}</span></div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p><div class="example-row"><code>${escapeHtml(item.example)}</code><button class="copy-button" data-copy="${escapeHtml(item.example)}" type="button">复制</button></div><ul>${notes.map((note) => `<li>${escapeHtml(note)}</li>`).join('')}</ul></article>`
}

const commandsPage = () => `<section class="tool-page commands-page">${sectionHead('COMMAND LIBRARY / 01', 'Linux 命令大全', '从文件系统到云端部署，收集每天真正会用到的命令。')}<div class="toolbar"><label class="search-box"><span>⌕</span><input id="search" type="search" placeholder="搜索命令或功能，例如 grep" aria-label="搜索命令或功能" /><kbd>/</kbd><button class="clear-search" id="clear-search" type="button" aria-label="清空搜索" hidden>×</button></label><div class="category-tabs" id="category-tabs" role="tablist"></div><label class="language-select">语言<select id="command-language" aria-label="命令文档语言"><option value="zh">中文</option><option value="en">English</option></select></label></div><div class="results-meta" aria-live="polite"><span id="results-count">${commands.length} 个命令</span><span><button class="random-button" id="random-command" type="button">随机一条 ↗</button> · 按 / 快速搜索</span></div><div class="command-grid" id="command-grid">${commands.map((item) => commandCard(item, 'zh')).join('')}</div><div class="empty-state" id="empty-state" hidden>没有找到匹配的命令，试试别的关键词。</div></section>`

const trendingPage = () => `<section class="tool-page trending-page">${sectionHead('GITHUB RADAR / 02', '本周正在升温', '通过 GitHub Search API 自动抓取最近创建且快速获得关注的开源项目。')}<div class="trending-toolbar"><span id="trending-status">正在同步 GitHub…</span><div><select id="trending-language" aria-label="筛选项目语言"><option value="">全部语言</option><option>TypeScript</option><option>Python</option><option>Rust</option><option>Go</option><option>JavaScript</option></select><button class="subtle-button" id="refresh-trending" type="button">刷新 ↻</button></div></div><div class="project-grid" id="trending-grid"><div class="loading-card">正在加载 GitHub 热点项目…</div></div></section>`

const accountPage = () => `<section class="tool-page narrow-page account-page"><div class="section-kicker">GITHUB IDENTITY / 03</div><h1>连接你的<br /><em>开发流</em></h1><p>GitHub 登录用于保存个人收藏、脚本和后续云端工作区。授权采用 OAuth，令牌只保存在服务端会话中。</p><div class="account-state" id="account-state">正在检查登录状态…</div><a class="primary-button account-login" id="github-login" href="/api/auth/github/start">使用 GitHub 登录 <span>↗</span></a><button class="text-button account-logout" id="github-logout" type="button" hidden>退出登录</button></section>`

const connectPage = () => `<section class="tool-page narrow-page connect-page">${sectionHead('REMOTE ACCESS / 04', '连接服务器', '输入主机信息生成安全的 SSH 命令。浏览器不会接触密码或私钥。')}<form id="server-form" class="server-form"><label>用户名<input id="server-user" name="user" value="root" autocomplete="username" required /></label><label>主机地址<input id="server-host" name="host" placeholder="服务器 IP 或域名" autocomplete="url" required /></label><label>端口<input id="server-port" name="port" value="22" type="number" min="1" max="65535" required /></label><button class="primary-button" type="submit">生成连接命令 <span>↓</span></button></form><div class="ssh-result" id="ssh-result" hidden><code id="ssh-command"></code><button class="copy-button" id="copy-ssh" type="button">复制</button></div><div class="recent-connections" id="recent-connections" hidden><span>最近连接</span><div id="recent-list"></div></div><div class="security-note">连接动作由你的本机终端完成。LSCD Cloud 不保存密码、私钥或服务器凭据。</div></section>`

const scriptsPage = () => `<section class="tool-page scripts-page">${sectionHead('SCRIPT COMMUNITY / 05', '脚本社区', '分享可复用的命令和自动化片段。提交后进入审核队列，审核通过才会公开。')}<div class="scripts-layout"><div><div class="scripts-toolbar"><span id="scripts-status">正在加载脚本…</span><button class="subtle-button" id="refresh-scripts" type="button">刷新 ↻</button></div><div class="script-grid" id="script-grid"><div class="loading-card">正在加载脚本…</div></div></div><form class="script-form" id="script-form"><div class="section-kicker">SUBMIT A SCRIPT</div><h3>提交脚本</h3><p>需要 GitHub 登录。脚本只会保存为待审核状态。</p><label>标题<input id="script-title" required maxlength="80" placeholder="例如：清理旧日志" /></label><label>描述<textarea id="script-description" required maxlength="500" rows="3" placeholder="脚本解决什么问题？"></textarea></label><label>命令<textarea id="script-command" required maxlength="2000" rows="5" placeholder="find /var/log -name '*.log' -mtime +30 -delete"></textarea></label><label>语言<input id="script-language" value="Bash" maxlength="30" /></label><button class="primary-button" type="submit">提交审核 <span>↗</span></button><div class="form-status" id="script-form-status"></div></form></div></section>`

const shellPage = () => `<section class="tool-page narrow-page shell-page">${sectionHead('SAFE SHELL / 06', '受限 Shell 计划器', '先做静态检查，再交给隔离 Sandbox。当前 Worker 只生成执行计划，不直接执行用户命令。')}<form id="shell-form" class="shell-form"><label>输入只读命令<textarea id="shell-command-input" rows="4" placeholder="df -h"></textarea></label><div class="shell-examples"><button type="button" data-shell-example="df -h">df -h</button><button type="button" data-shell-example="git status">git status</button><button type="button" data-shell-example="curl -I https://lscd.cloud">curl -I</button></div><button class="primary-button" type="submit">检查命令 <span>↗</span></button></form><div id="shell-result" class="shell-result" hidden></div></section>`

const aboutPage = () => `<section class="tool-page about-page">${sectionHead('ABOUT / 07', '一个开源的云端入口', '前端静态资源和 API Worker 运行在 Cloudflare 上。')}<div class="about-grid"><div><p>LSCD Cloud 将命令知识、GitHub 开源项目、脚本协作和远程连接工具拆成独立页面，保持首页轻量，也方便后续扩展。</p><a class="text-button" href="https://github.com/xc9788/lscd-cloud" target="_blank" rel="noreferrer">查看源代码 <span>↗</span></a></div><div class="stack-panel"><div class="stack-label">STACK</div><div class="stack-item"><span>01</span><strong>Vite + TypeScript</strong><small>前端</small></div><div class="stack-item"><span>02</span><strong>Cloudflare Workers</strong><small>边缘 API</small></div><div class="stack-item"><span>03</span><strong>D1 + GitHub API</strong><small>数据与热点</small></div></div></div></section>`

const content = currentPage === 'home' ? homePage() : currentPage === 'commands' ? commandsPage() : currentPage === 'trending' ? trendingPage() : currentPage === 'connect' ? connectPage() : currentPage === 'account' ? accountPage() : currentPage === 'scripts' ? scriptsPage() : currentPage === 'shell' ? shellPage() : aboutPage()
app.innerHTML = pageShell(currentPage, content)

function wireCopyButtons() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => button.addEventListener('click', async () => {
    try { await copyText(button.dataset.copy ?? ''); const original = button.textContent; button.textContent = '已复制'; setTimeout(() => { button.textContent = original }, 1400) } catch { button.textContent = '复制失败' }
  }))
}

function wireCommands() {
  const grid = document.querySelector<HTMLDivElement>('#command-grid')!
  const search = document.querySelector<HTMLInputElement>('#search')!
  const empty = document.querySelector<HTMLDivElement>('#empty-state')!
  const count = document.querySelector<HTMLSpanElement>('#results-count')!
  const clear = document.querySelector<HTMLButtonElement>('#clear-search')!
  const random = document.querySelector<HTMLButtonElement>('#random-command')!
  const language = document.querySelector('#command-language') as unknown as HTMLSelectElement
  const tabs = document.querySelector<HTMLDivElement>('#category-tabs')!
  let locale: CommandLocale = 'zh'
  let active = '全部'
  let favorites = new Set<string>()
  try { favorites = new Set(JSON.parse(localStorage.getItem('lscd-favorites') ?? '[]')) } catch { favorites = new Set() }
  const categories = ['全部', ...new Set(commands.map((item) => item.category)), '收藏']
  tabs.innerHTML = categories.map((category, index) => `<button class="category-tab ${index === 0 ? 'active' : ''}" data-category-filter="${escapeHtml(category)}" role="tab" aria-selected="${index === 0}">${category === '收藏' ? '★ 收藏' : escapeHtml(category)}</button>`).join('')
  const render = () => {
    grid.innerHTML = commands.map((item) => commandCard(item, locale)).join('')
    document.querySelectorAll<HTMLButtonElement>('[data-favorite]').forEach((button) => {
      const favorite = favorites.has(button.dataset.favorite ?? '')
      button.textContent = favorite ? '★' : '☆'
      button.classList.toggle('is-favorite', favorite)
      button.setAttribute('aria-pressed', String(favorite))
      button.addEventListener('click', () => {
        const slug = button.dataset.favorite ?? ''
        if (favorites.has(slug)) favorites.delete(slug); else favorites.add(slug)
        try { localStorage.setItem('lscd-favorites', JSON.stringify([...favorites])) } catch { /* 当前会话继续可用 */ }
        render(); filter()
      })
    })
    wireCopyButtons()
  }
  const filter = () => {
    const query = search.value.trim().toLowerCase()
    const cards = [...grid.querySelectorAll<HTMLElement>('.command-card')]
    let visible = 0
    cards.forEach((card) => {
      const matchesQuery = (card.dataset.search ?? '').toLowerCase().includes(query)
      const matchesCategory = active === '全部' || (active === '收藏' ? favorites.has(card.dataset.slug ?? '') : card.dataset.category === active)
      card.hidden = !(matchesQuery && matchesCategory)
      if (!card.hidden) visible += 1
    })
    empty.hidden = visible > 0
    count.textContent = `${visible} 个命令`
    clear.hidden = query.length === 0
  }
  render(); filter()
  search.addEventListener('input', filter)
  clear.addEventListener('click', () => { search.value = ''; search.focus(); filter() })
  language.addEventListener('change', () => { locale = language.value === 'en' ? 'en' : 'zh'; render(); filter() })
  tabs.addEventListener('click', (event) => { const target = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-category-filter]'); if (!target) return; active = target.dataset.categoryFilter ?? '全部'; tabs.querySelectorAll<HTMLButtonElement>('button').forEach((item) => { item.classList.toggle('active', item === target); item.setAttribute('aria-selected', String(item === target)) }); filter() })
  random.addEventListener('click', () => { const card = [...grid.querySelectorAll<HTMLElement>('.command-card')].filter((item) => !item.hidden).sort(() => Math.random() - .5)[0]; if (!card) return; card.scrollIntoView({ behavior: 'smooth', block: 'center' }); card.classList.add('is-highlighted'); setTimeout(() => card.classList.remove('is-highlighted'), 1200) })
  document.addEventListener('keydown', (event) => { if (event.key === '/' && document.activeElement !== search) { event.preventDefault(); search.focus() } if (event.key === 'Escape' && document.activeElement === search) { search.value = ''; filter(); search.blur() } })
}

type TrendingProject = { name: string; description: string | null; url: string; stars: number; forks: number; language: string | null }
async function wireTrending() {
  const grid = document.querySelector<HTMLDivElement>('#trending-grid')!
  const status = document.querySelector<HTMLSpanElement>('#trending-status')!
  const language = document.querySelector('#trending-language') as unknown as HTMLSelectElement
  const refresh = document.querySelector<HTMLButtonElement>('#refresh-trending')!
  const load = async () => { refresh.disabled = true; status.textContent = '正在同步 GitHub…'; try { const response = await fetch(`/api/github/trending${language.value ? `?language=${encodeURIComponent(language.value)}` : ''}`); if (!response.ok) throw new Error(); const result = await response.json() as { data: TrendingProject[]; updatedAt: string }; grid.innerHTML = result.data.length ? result.data.map((project, index) => `<a class="project-card" href="${escapeHtml(project.url)}" target="_blank" rel="noreferrer"><div class="project-rank">${String(index + 1).padStart(2, '0')}</div><div class="project-name">${escapeHtml(project.name)} <span>↗</span></div><p>${escapeHtml(project.description || '这个项目还没有添加描述。')}</p><div class="project-meta"><span>★ ${Number(project.stars).toLocaleString('en-US')}</span><span>⑂ ${Number(project.forks).toLocaleString('en-US')}</span><span>${escapeHtml(project.language || '多语言')}</span></div></a>`).join('') : '<div class="loading-card">最近 7 天没有找到符合条件的项目。</div>'; status.textContent = `更新于 ${new Date(result.updatedAt).toLocaleString('zh-CN', { dateStyle: 'short', timeStyle: 'short' })}` } catch { grid.innerHTML = '<div class="loading-card">GitHub 热点暂不可用，请稍后刷新。</div>'; status.textContent = '同步失败' } finally { refresh.disabled = false } }
  language.addEventListener('change', load); refresh.addEventListener('click', load); load()
}

async function wireAccount() {
  const state = document.querySelector<HTMLDivElement>('#account-state')!
  const login = document.querySelector<HTMLAnchorElement>('#github-login')!
  const logout = document.querySelector<HTMLButtonElement>('#github-logout')!
  try { const response = await fetch('/api/auth/me'); const result = await response.json() as { authenticated: boolean; user?: { login: string; name: string | null; avatarUrl: string; profileUrl: string } }; if (result.authenticated && result.user) { state.innerHTML = `<img class="account-avatar" src="${escapeHtml(result.user.avatarUrl)}" alt="" /><span>已登录 <strong>${escapeHtml(result.user.name || result.user.login)}</strong></span>`; login.hidden = true; logout.hidden = false } else state.textContent = '尚未登录，登录后可同步个人工作区。' } catch { state.textContent = '本地开发模式未连接 Worker。' }
  logout.addEventListener('click', async () => { await fetch('/api/auth/logout', { method: 'POST' }); login.hidden = false; logout.hidden = true; state.textContent = '已退出登录。' })
}

function wireConnect() {
  const form = document.querySelector<HTMLFormElement>('#server-form')!
  const user = document.querySelector<HTMLInputElement>('#server-user')!
  const host = document.querySelector<HTMLInputElement>('#server-host')!
  const port = document.querySelector<HTMLInputElement>('#server-port')!
  const result = document.querySelector<HTMLDivElement>('#ssh-result')!
  const command = document.querySelector<HTMLElement>('#ssh-command')!
  const copy = document.querySelector<HTMLButtonElement>('#copy-ssh')!
  const recent = document.querySelector<HTMLDivElement>('#recent-connections')!
  const list = document.querySelector<HTMLDivElement>('#recent-list')!
  type Server = { user: string; host: string; port: string }
  let servers: Server[] = []
  try { servers = JSON.parse(localStorage.getItem('lscd-servers') ?? '[]') as Server[] } catch { servers = [] }
  const renderRecent = () => { recent.hidden = !servers.length; list.innerHTML = servers.map((item, index) => `<button type="button" data-recent="${index}">${escapeHtml(item.user)}@${escapeHtml(item.host)}:${escapeHtml(item.port)}</button>`).join(''); list.querySelectorAll<HTMLButtonElement>('[data-recent]').forEach((button) => button.addEventListener('click', () => { const item = servers[Number(button.dataset.recent)]; if (!item) return; user.value = item.user; host.value = item.host; port.value = item.port; form.requestSubmit() })) }
  form.addEventListener('submit', (event) => { event.preventDefault(); const values = { user: user.value.trim(), host: host.value.trim(), port: port.value.trim() }; if (!/^[a-zA-Z0-9._-]+$/.test(values.user) || !/^[a-zA-Z0-9_.:-]+$/.test(values.host)) { result.hidden = false; command.textContent = '请输入合法的用户名和主机地址'; return } command.textContent = `ssh -p ${values.port} ${values.user}@${values.host}`; result.hidden = false; servers = [values, ...servers.filter((item) => `${item.user}@${item.host}:${item.port}` !== `${values.user}@${values.host}:${values.port}`)].slice(0, 4); try { localStorage.setItem('lscd-servers', JSON.stringify(servers)) } catch { /* 当前会话继续可用 */ } renderRecent() })
  copy.addEventListener('click', async () => { try { await copyText(command.textContent ?? ''); copy.textContent = '已复制'; setTimeout(() => { copy.textContent = '复制' }, 1400) } catch { copy.textContent = '复制失败' } })
  renderRecent()
}

type Script = { id: string; slug: string; title: string; description: string; command: string; language: string; author: string; status: string; createdAt: string }
async function wireScripts() {
  const grid = document.querySelector<HTMLDivElement>('#script-grid')!
  const status = document.querySelector<HTMLSpanElement>('#scripts-status')!
  const form = document.querySelector<HTMLFormElement>('#script-form')!
  const formStatus = document.querySelector<HTMLDivElement>('#script-form-status')!
  const load = async () => { try { const response = await fetch('/api/scripts'); if (!response.ok) throw new Error(); const result = await response.json() as { data: Script[] }; grid.innerHTML = result.data.length ? result.data.map((script) => `<article class="script-card"><div class="project-rank">${escapeHtml(script.language)}</div><h3>${escapeHtml(script.title)}</h3><p>${escapeHtml(script.description)}</p><div class="script-command"><code>${escapeHtml(script.command)}</code><button class="copy-button" data-copy="${escapeHtml(script.command)}" type="button">复制</button></div><div class="project-meta"><span>${escapeHtml(script.author)}</span><span>${escapeHtml(script.createdAt.slice(0, 10))}</span></div></article>`).join('') : '<div class="loading-card">还没有公开脚本。</div>'; wireCopyButtons(); status.textContent = `${result.data.length} 个公开脚本` } catch { grid.innerHTML = '<div class="loading-card">脚本服务暂不可用。</div>'; status.textContent = '加载失败' } }
  form.addEventListener('submit', async (event) => { event.preventDefault(); formStatus.textContent = '提交中…'; const body = { title: (document.querySelector<HTMLInputElement>('#script-title')!).value, description: (document.querySelector<HTMLTextAreaElement>('#script-description')!).value, command: (document.querySelector<HTMLTextAreaElement>('#script-command')!).value, language: (document.querySelector<HTMLInputElement>('#script-language')!).value }; try { const response = await fetch('/api/scripts', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); const result = await response.json() as { error?: string }; if (!response.ok) throw new Error(result.error || '提交失败'); form.reset(); formStatus.textContent = '已提交，等待审核。'; load() } catch (error) { formStatus.textContent = error instanceof Error ? error.message : '提交失败' } })
  document.querySelector<HTMLButtonElement>('#refresh-scripts')!.addEventListener('click', load); load()
}

function wireShell() {
  const form = document.querySelector<HTMLFormElement>('#shell-form')!
  const input = document.querySelector<HTMLTextAreaElement>('#shell-command-input')!
  const result = document.querySelector<HTMLDivElement>('#shell-result')!
  document.querySelectorAll<HTMLButtonElement>('[data-shell-example]').forEach((button) => button.addEventListener('click', () => { input.value = button.dataset.shellExample ?? '' }))
  form.addEventListener('submit', async (event) => { event.preventDefault(); result.hidden = false; result.textContent = '检查中…'; try { const response = await fetch('/api/shell/plan', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ command: input.value }) }); const payload = await response.json() as { allowed?: boolean; command?: string; message?: string; error?: string }; result.className = `shell-result ${payload.allowed ? 'is-safe' : 'is-blocked'}`; result.textContent = payload.allowed ? `✓ ${payload.command}\n${payload.message}` : `× ${payload.error}` } catch { result.textContent = '服务暂不可用' } })
}

if (currentPage === 'commands') wireCommands()
if (currentPage === 'trending') wireTrending()
if (currentPage === 'account') wireAccount()
if (currentPage === 'connect') wireConnect()
if (currentPage === 'scripts') wireScripts()
if (currentPage === 'shell') wireShell()
wireCopyButtons()
