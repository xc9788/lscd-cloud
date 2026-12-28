import './style.css'
import { commands, type CommandItem } from './data/commands'

const app = document.querySelector<HTMLDivElement>('#app')!
const categories = ['全部', ...new Set(commands.map((item) => item.category)), '收藏']

const commandCard = (item: CommandItem) => `
  <article class="command-card" data-search="${item.command} ${item.title} ${item.description} ${item.notes.join(' ')}" data-category="${item.category}" data-slug="${item.slug}">
    <div class="card-topline">
      <span class="command-chip">${item.command}</span><button class="favorite-button" data-favorite="${item.slug}" type="button" aria-label="收藏 ${item.command}" aria-pressed="false">☆</button>
      <span class="category-label">${item.category}</span>
    </div>
    <h3>${item.title}</h3>
    <p>${item.description}</p>
    <div class="example-row">
      <code>${item.example}</code>
      <button class="copy-button" data-copy="${item.example}" aria-label="复制 ${item.example}">复制</button>
    </div>
    <ul>${item.notes.map((note) => `<li>${note}</li>`).join('')}</ul>
  </article>
`

app.innerHTML = `
  <div class="shell-grid"></div>
  <header class="site-header">
    <a class="brand" href="#top" aria-label="LSCD Cloud 首页">
      <span class="brand-mark"><span>ls</span><span>cd</span></span>
      <span class="brand-name">lscd<span>.cloud</span></span>
    </a>
    <nav class="nav-links" aria-label="主导航">
      <a href="#commands">命令库</a>
      <a href="#trending">GitHub 热点</a>
      <a href="#connect">连接服务器</a>
      <a href="#about">关于项目</a>
      <a class="github-link" href="https://github.com/xc9788/lscd-cloud" target="_blank" rel="noreferrer">GitHub <span>↗</span></a>
    </nav>
  </header>

  <main id="top">
    <section class="hero">
      <div class="hero-copy">
        <div class="eyebrow"><span class="pulse-dot"></span> OPEN SOURCE · CLOUDFLARE NATIVE</div>
        <h1>从终端<br /><em>进入云端</em></h1>
        <p>Linux 命令、云端工具和开发者知识的公共工具站。熟悉的命令，连接更大的世界。</p>
        <div class="hero-actions">
          <a class="primary-button" href="#commands">探索命令库 <span>↓</span></a>
          <a class="text-button" href="https://github.com/xc9788/lscd-cloud" target="_blank" rel="noreferrer">查看源代码 <span>↗</span></a>
        </div>
      </div>
      <div class="terminal-window" aria-label="终端演示">
        <div class="terminal-bar"><span class="window-dot red"></span><span class="window-dot yellow"></span><span class="window-dot green"></span><span class="terminal-title">lscd-cloud — zsh</span><span class="terminal-status">● online</span></div>
        <div class="terminal-body">
          <div><span class="prompt">~</span> <span class="muted">$</span> <span>ls -lah</span></div>
          <div class="terminal-output"><span>drwxr-xr-x</span> <span class="accent">lscd-cloud</span><br /><span>-rw-r--r--</span> <span class="soft">README.md</span><br /><span>-rw-r--r--</span> <span class="soft">wrangler.jsonc</span></div>
          <div><span class="prompt">~/lscd-cloud</span> <span class="muted">$</span> <span class="typing">wrangler deploy</span><span class="cursor"></span></div>
          <div class="terminal-output success">✓ Published to lscd.cloud</div>
        </div>
      </div>
    </section>

    <section class="stats" aria-label="项目能力">
      <div><strong>01</strong><span>命令速查</span></div>
      <div><strong>02</strong><span>交互练习</span></div>
      <div><strong>03</strong><span>云端工具</span></div>
      <div><strong>04</strong><span>开源共建</span></div>
    </section>

    <section class="commands-section" id="commands">
      <div class="section-heading">
        <div><div class="section-kicker">COMMAND LIBRARY / 01</div><h2>从两个命令开始</h2></div>
        <p>从 <code>ls</code> 到云端部署，收集每天真正会用到的命令。</p>
      </div>
      <div class="toolbar">
        <label class="search-box"><span>⌕</span><input id="search" type="search" placeholder="搜索命令或功能，例如 grep" aria-label="搜索命令或功能" /><kbd>/</kbd><button class="clear-search" id="clear-search" type="button" aria-label="清空搜索" hidden>×</button></label>
        <div class="category-tabs" role="tablist">${categories.map((category, index) => `<button class="category-tab ${index === 0 ? 'active' : ''}" data-category-filter="${category}" role="tab" aria-selected="${index === 0}">${category === '收藏' ? '★ 收藏' : category}</button>`).join('')}</div>
      </div>
      <div class="results-meta" aria-live="polite"><span id="results-count">${commands.length} 个命令</span><span><button class="random-button" id="random-command" type="button">随机一条 ↗</button> · 按 / 快速搜索</span></div>
      <div class="command-grid" id="command-grid">${commands.map(commandCard).join('')}</div>
      <div class="empty-state" id="empty-state" hidden>没有找到匹配的命令，试试别的关键词。</div>
    </section>

    <section class="trending-section" id="trending">
      <div class="section-heading"><div><div class="section-kicker">GITHUB RADAR / 02</div><h2>本周正在升温</h2></div><p>通过 GitHub Search API 自动抓取最近创建且快速获得关注的开源项目。</p></div>
      <div class="trending-toolbar"><span id="trending-status">正在同步 GitHub…</span><div><select id="trending-language" aria-label="筛选项目语言"><option value="">全部语言</option><option>TypeScript</option><option>Python</option><option>Rust</option><option>Go</option><option>JavaScript</option></select><button class="subtle-button" id="refresh-trending" type="button">刷新 ↻</button></div></div>
      <div class="project-grid" id="trending-grid"><div class="loading-card">正在加载 GitHub 热点项目…</div></div>
    </section>

    <section class="workspace-section" id="connect">
      <div class="account-panel" id="account">
        <div class="section-kicker">GITHUB IDENTITY / 03</div><h2>登录后，连接你的开发流</h2>
        <p>GitHub 登录用于保存个人收藏、脚本和后续云端工作区。授权采用 OAuth，令牌只保存在服务端会话中。</p>
        <div class="account-state" id="account-state">正在检查登录状态…</div>
        <a class="primary-button account-login" id="github-login" href="/api/auth/github/start">使用 GitHub 登录 <span>↗</span></a>
        <button class="text-button account-logout" id="github-logout" type="button" hidden>退出登录</button>
      </div>
      <div class="server-panel">
        <div class="section-kicker">REMOTE ACCESS / 04</div><h2>云端连接服务器</h2>
        <p>输入主机信息生成安全的 SSH 命令。浏览器不会接触密码或私钥，连接动作由你的本机终端完成。</p>
        <form id="server-form" class="server-form">
          <label>用户名<input id="server-user" name="user" value="root" autocomplete="username" required /></label>
          <label>主机地址<input id="server-host" name="host" placeholder="服务器 IP 或域名" autocomplete="url" required /></label>
          <label>端口<input id="server-port" name="port" value="22" type="number" min="1" max="65535" required /></label>
          <button class="primary-button" type="submit">生成连接命令 <span>↓</span></button>
        </form>
        <div class="ssh-result" id="ssh-result" hidden><code id="ssh-command"></code><button class="copy-button" id="copy-ssh" type="button">复制</button></div>
        <div class="recent-connections" id="recent-connections" hidden><span>最近连接</span><div id="recent-list"></div></div>
      </div>
    </section>

    <section class="about-section" id="about">
      <div class="about-panel"><div class="section-kicker">BUILT IN PUBLIC / 05</div><h2>一个开源的<br /><em>云端入口</em></h2><p>LSCD Cloud 运行在 Cloudflare 上，前端静态资源和 API Worker 都可以公开部署。项目会从命令速查开始，逐步扩展到 D1 数据、脚本分享和安全隔离的云端 Shell。</p><a class="text-button" href="https://github.com/xc9788/lscd-cloud" target="_blank" rel="noreferrer">参与贡献 <span>↗</span></a></div>
      <div class="stack-panel"><div class="stack-label">STACK</div><div class="stack-item"><span>01</span><strong>Vite + TypeScript</strong><small>轻量前端</small></div><div class="stack-item"><span>02</span><strong>Cloudflare Workers</strong><small>边缘 API</small></div><div class="stack-item"><span>03</span><strong>Pages / D1 / R2</strong><small>按需扩展</small></div></div>
    </section>
  </main>
  <footer><span>© 2026 LSCD Cloud</span><span>OPEN SOURCE · BUILT ON CLOUDFLARE</span><span>从终端进入云端 <span class="footer-arrow">↗</span></span></footer>
`

const searchInput = document.querySelector<HTMLInputElement>('#search')!
const emptyState = document.querySelector<HTMLDivElement>('#empty-state')!
const resultsCount = document.querySelector<HTMLSpanElement>('#results-count')!
const clearSearch = document.querySelector<HTMLButtonElement>('#clear-search')!
const randomCommand = document.querySelector<HTMLButtonElement>('#random-command')!
const cards = [...document.querySelectorAll<HTMLElement>('.command-card')]
let activeCategory = '全部'
let favoriteSlugs = new Set<string>()

try {
  favoriteSlugs = new Set(JSON.parse(localStorage.getItem('lscd-favorites') ?? '[]'))
} catch {
  favoriteSlugs = new Set()
}

function renderFavorites() {
  document.querySelectorAll<HTMLButtonElement>('[data-favorite]').forEach((button) => {
    const slug = button.dataset.favorite ?? ''
    const isFavorite = favoriteSlugs.has(slug)
    button.textContent = isFavorite ? '★' : '☆'
    button.classList.toggle('is-favorite', isFavorite)
    button.setAttribute('aria-pressed', String(isFavorite))
    button.setAttribute('aria-label', isFavorite ? `取消收藏 ${slug}` : `收藏 ${slug}`)
  })
}

function filterCards() {
  const query = searchInput.value.trim().toLowerCase()
  let visible = 0
  cards.forEach((card) => {
    const matchesQuery = (card.dataset.search ?? '').toLowerCase().includes(query)
    const matchesCategory = activeCategory === '全部' || (activeCategory === '收藏' ? favoriteSlugs.has(card.dataset.slug ?? '') : card.dataset.category === activeCategory)
    const shouldShow = matchesQuery && matchesCategory
    card.hidden = !shouldShow
    if (shouldShow) visible += 1
  })
  emptyState.hidden = visible > 0
  resultsCount.textContent = `${visible} 个命令`
  clearSearch.hidden = query.length === 0
}

searchInput.addEventListener('input', filterCards)
renderFavorites()
randomCommand.addEventListener('click', () => {
  const visibleCards = cards.filter((card) => !card.hidden)
  if (!visibleCards.length) return
  const card = visibleCards[Math.floor(Math.random() * visibleCards.length)]
  card.scrollIntoView({ behavior: 'smooth', block: 'center' })
  card.classList.remove('is-highlighted')
  requestAnimationFrame(() => card.classList.add('is-highlighted'))
  setTimeout(() => card.classList.remove('is-highlighted'), 1200)
})
document.querySelectorAll<HTMLButtonElement>('[data-favorite]').forEach((button) => {
  button.addEventListener('click', () => {
    const slug = button.dataset.favorite ?? ''
    if (favoriteSlugs.has(slug)) favoriteSlugs.delete(slug)
    else favoriteSlugs.add(slug)
    try {
      localStorage.setItem('lscd-favorites', JSON.stringify([...favoriteSlugs]))
    } catch {
      // 隐私模式或禁用存储时，收藏仍可在当前页面会话中使用。
    }
    renderFavorites()
    filterCards()
  })
})
clearSearch.addEventListener('click', () => {
  searchInput.value = ''
  searchInput.focus()
  filterCards()
})
document.addEventListener('keydown', (event) => {
  if (event.key === '/' && document.activeElement !== searchInput) {
    event.preventDefault()
    searchInput.focus()
  }
  if (event.key === 'Escape' && document.activeElement === searchInput) {
    searchInput.value = ''
    filterCards()
    searchInput.blur()
  }
})
document.querySelectorAll<HTMLButtonElement>('[data-category-filter]').forEach((tab) => {
  tab.addEventListener('click', () => {
    activeCategory = tab.dataset.categoryFilter ?? '全部'
    document.querySelectorAll<HTMLButtonElement>('[data-category-filter]').forEach((item) => {
      item.classList.remove('active')
      item.setAttribute('aria-selected', 'false')
    })
    tab.classList.add('active')
    tab.setAttribute('aria-selected', 'true')
    filterCards()
  })
})

document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy ?? ''
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value)
      } else {
        const helper = document.createElement('textarea')
        helper.value = value
        helper.style.position = 'fixed'
        helper.style.opacity = '0'
        document.body.appendChild(helper)
        helper.select()
        document.execCommand('copy')
        helper.remove()
      }
      const original = button.textContent
      button.textContent = '已复制'
      setTimeout(() => { button.textContent = original }, 1400)
    } catch {
      button.textContent = '复制失败'
    }
  })
})

type TrendingProject = {
  name: string
  description: string | null
  url: string
  stars: number
  forks: number
  language: string | null
  owner: string
}

const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character] ?? character))
const trendingGrid = document.querySelector<HTMLDivElement>('#trending-grid')!
const trendingStatus = document.querySelector<HTMLSpanElement>('#trending-status')!
const trendingLanguage = document.querySelector('#trending-language') as unknown as HTMLSelectElement
const refreshTrending = document.querySelector<HTMLButtonElement>('#refresh-trending')!

function renderTrending(projects: TrendingProject[]) {
  if (!projects.length) {
    trendingGrid.innerHTML = '<div class="loading-card">最近 7 天没有找到符合条件的项目。</div>'
    return
  }
  trendingGrid.innerHTML = projects.map((project, index) => `
    <a class="project-card" href="${escapeHtml(project.url)}" target="_blank" rel="noreferrer">
      <div class="project-rank">0${index + 1}</div><div class="project-name">${escapeHtml(project.name)} <span>↗</span></div>
      <p>${escapeHtml(project.description || '这个项目还没有添加描述。')}</p>
      <div class="project-meta"><span>★ ${Number(project.stars).toLocaleString('en-US')}</span><span>⑂ ${Number(project.forks).toLocaleString('en-US')}</span><span>${escapeHtml(project.language || '多语言')}</span></div>
    </a>
  `).join('')
}

async function loadTrending() {
  refreshTrending.disabled = true
  trendingStatus.textContent = '正在同步 GitHub…'
  try {
    const language = trendingLanguage.value ? `?language=${encodeURIComponent(trendingLanguage.value)}` : ''
    const response = await fetch(`/api/github/trending${language}`)
    if (!response.ok) throw new Error('trending unavailable')
    const result = await response.json() as { data: TrendingProject[]; updatedAt: string }
    renderTrending(result.data)
    trendingStatus.textContent = `更新于 ${new Date(result.updatedAt).toLocaleString('zh-CN', { dateStyle: 'short', timeStyle: 'short' })}`
  } catch {
    trendingGrid.innerHTML = '<div class="loading-card">部署 Worker 后会自动显示 GitHub 热点项目。当前可以先浏览命令库。</div>'
    trendingStatus.textContent = 'GitHub 热点暂不可用'
  } finally {
    refreshTrending.disabled = false
  }
}

trendingLanguage.addEventListener('change', loadTrending)
refreshTrending.addEventListener('click', loadTrending)
loadTrending()

const accountState = document.querySelector<HTMLDivElement>('#account-state')!
const githubLogin = document.querySelector<HTMLAnchorElement>('#github-login')!
const githubLogout = document.querySelector<HTMLButtonElement>('#github-logout')!

async function loadAccount() {
  try {
    const response = await fetch('/api/auth/me', { headers: { accept: 'application/json' } })
    if (!response.ok) throw new Error('auth unavailable')
    const result = await response.json() as { authenticated: boolean; user?: { login: string; name: string | null; avatarUrl: string; profileUrl: string } }
    if (result.authenticated && result.user) {
      accountState.innerHTML = `<img class="account-avatar" src="${escapeHtml(result.user.avatarUrl)}" alt="" /><span>已登录 <strong>${escapeHtml(result.user.name || result.user.login)}</strong></span>`
      githubLogin.hidden = true
      githubLogout.hidden = false
    } else {
      accountState.textContent = '尚未登录，登录后可同步个人工作区。'
    }
  } catch {
    accountState.textContent = '本地开发模式未连接 Worker，部署后可启用 GitHub 登录。'
  }
}

githubLogout.addEventListener('click', async () => {
  await fetch('/api/auth/logout', { method: 'POST' })
  githubLogout.hidden = true
  githubLogin.hidden = false
  accountState.textContent = '已退出登录。'
})
loadAccount()

const serverForm = document.querySelector<HTMLFormElement>('#server-form')!
const serverUser = document.querySelector<HTMLInputElement>('#server-user')!
const serverHost = document.querySelector<HTMLInputElement>('#server-host')!
const serverPort = document.querySelector<HTMLInputElement>('#server-port')!
const sshResult = document.querySelector<HTMLDivElement>('#ssh-result')!
const sshCommand = document.querySelector<HTMLElement>('#ssh-command')!
const copySsh = document.querySelector<HTMLButtonElement>('#copy-ssh')!
const recentConnections = document.querySelector<HTMLDivElement>('#recent-connections')!
const recentList = document.querySelector<HTMLDivElement>('#recent-list')!
type ServerProfile = { user: string; host: string; port: string }
let recentServers: ServerProfile[] = []

try {
  recentServers = JSON.parse(localStorage.getItem('lscd-servers') ?? '[]') as ServerProfile[]
} catch {
  recentServers = []
}

function renderRecentServers() {
  if (!recentServers.length) {
    recentConnections.hidden = true
    return
  }
  recentConnections.hidden = false
  recentList.innerHTML = recentServers.map((server, index) => `<button type="button" data-recent-server="${index}">${escapeHtml(server.user)}@${escapeHtml(server.host)}:${escapeHtml(server.port)}</button>`).join('')
  recentList.querySelectorAll<HTMLButtonElement>('[data-recent-server]').forEach((button) => {
    button.addEventListener('click', () => {
      const server = recentServers[Number(button.dataset.recentServer)]
      if (!server) return
      serverUser.value = server.user
      serverHost.value = server.host
      serverPort.value = server.port
      serverForm.requestSubmit()
    })
  })
}

serverForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const user = serverUser.value.trim()
  const host = serverHost.value.trim()
  const port = serverPort.value.trim()
  if (!/^[a-zA-Z0-9._-]+$/.test(user) || !/^[a-zA-Z0-9_.:-]+$/.test(host)) {
    sshResult.hidden = false
    sshCommand.textContent = '请输入合法的用户名和主机地址'
    return
  }
  const command = `ssh -p ${port} ${user}@${host}`
  sshCommand.textContent = command
  sshResult.hidden = false
  recentServers = [{ user, host, port }, ...recentServers.filter((item) => `${item.user}@${item.host}:${item.port}` !== `${user}@${host}:${port}`)].slice(0, 4)
  try { localStorage.setItem('lscd-servers', JSON.stringify(recentServers)) } catch { /* 存储不可用时不影响命令生成 */ }
  renderRecentServers()
})

copySsh.addEventListener('click', async () => {
  const value = sshCommand.textContent ?? ''
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(value)
    else {
      const helper = document.createElement('textarea')
      helper.value = value
      document.body.appendChild(helper)
      helper.select()
      document.execCommand('copy')
      helper.remove()
    }
    copySsh.textContent = '已复制'
    setTimeout(() => { copySsh.textContent = '复制' }, 1400)
  } catch { copySsh.textContent = '复制失败' }
})

renderRecentServers()
