import './style.css'
import { commands, type CommandItem } from './data/commands'

const app = document.querySelector<HTMLDivElement>('#app')!
const categories = ['全部', ...new Set(commands.map((item) => item.category))]

const commandCard = (item: CommandItem) => `
  <article class="command-card" data-search="${item.command} ${item.title} ${item.description}" data-category="${item.category}">
    <div class="card-topline">
      <span class="command-chip">${item.command}</span>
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
        <label class="search-box"><span>⌕</span><input id="search" type="search" placeholder="搜索命令或功能，例如 grep" /></label>
        <div class="category-tabs" role="tablist">${categories.map((category, index) => `<button class="category-tab ${index === 0 ? 'active' : ''}" data-category-filter="${category}" role="tab">${category}</button>`).join('')}</div>
      </div>
      <div class="command-grid" id="command-grid">${commands.map(commandCard).join('')}</div>
      <div class="empty-state" id="empty-state" hidden>没有找到匹配的命令，试试别的关键词。</div>
    </section>

    <section class="about-section" id="about">
      <div class="about-panel"><div class="section-kicker">BUILT IN PUBLIC / 02</div><h2>一个开源的<br /><em>云端入口</em></h2><p>LSCD Cloud 运行在 Cloudflare 上，前端静态资源和 API Worker 都可以公开部署。项目会从命令速查开始，逐步扩展到 D1 数据、脚本分享和安全隔离的云端 Shell。</p><a class="text-button" href="https://github.com/xc9788/lscd-cloud" target="_blank" rel="noreferrer">参与贡献 <span>↗</span></a></div>
      <div class="stack-panel"><div class="stack-label">STACK</div><div class="stack-item"><span>01</span><strong>Vite + TypeScript</strong><small>轻量前端</small></div><div class="stack-item"><span>02</span><strong>Cloudflare Workers</strong><small>边缘 API</small></div><div class="stack-item"><span>03</span><strong>Pages / D1 / R2</strong><small>按需扩展</small></div></div>
    </section>
  </main>
  <footer><span>© 2026 LSCD Cloud</span><span>OPEN SOURCE · BUILT ON CLOUDFLARE</span><span>从终端进入云端 <span class="footer-arrow">↗</span></span></footer>
`

const searchInput = document.querySelector<HTMLInputElement>('#search')!
const emptyState = document.querySelector<HTMLDivElement>('#empty-state')!
const cards = [...document.querySelectorAll<HTMLElement>('.command-card')]
let activeCategory = '全部'

function filterCards() {
  const query = searchInput.value.trim().toLowerCase()
  let visible = 0
  cards.forEach((card) => {
    const matchesQuery = (card.dataset.search ?? '').toLowerCase().includes(query)
    const matchesCategory = activeCategory === '全部' || card.dataset.category === activeCategory
    const shouldShow = matchesQuery && matchesCategory
    card.hidden = !shouldShow
    if (shouldShow) visible += 1
  })
  emptyState.hidden = visible > 0
}

searchInput.addEventListener('input', filterCards)
document.querySelectorAll<HTMLButtonElement>('[data-category-filter]').forEach((tab) => {
  tab.addEventListener('click', () => {
    activeCategory = tab.dataset.categoryFilter ?? '全部'
    document.querySelectorAll('[data-category-filter]').forEach((item) => item.classList.remove('active'))
    tab.classList.add('active')
    filterCards()
  })
})

document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((button) => {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy ?? ''
    try {
      await navigator.clipboard.writeText(value)
      const original = button.textContent
      button.textContent = '已复制'
      setTimeout(() => { button.textContent = original }, 1400)
    } catch {
      button.textContent = '复制失败'
    }
  })
})
