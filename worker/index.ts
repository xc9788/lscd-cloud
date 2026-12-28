import { commands, type CommandItem } from '../src/data/commands'
import { commandTranslations, type CommandLocale } from '../src/data/command-locales'
import { scripts, type ScriptItem } from '../src/data/scripts'

interface Env {
  ASSETS: Fetcher
  GITHUB_CLIENT_ID?: string
  GITHUB_CLIENT_SECRET?: string
  GITHUB_OAUTH_REDIRECT_URI?: string
  SESSION_SECRET?: string
  SCRIPT_REVIEW_TOKEN?: string
  lscd_cloud?: D1Database
}

interface SessionProfile {
  login: string
  name: string | null
  avatarUrl: string
  profileUrl: string
  expiresAt: number
}

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), {
    ...init,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...init.headers,
    },
  })

const base64Url = (input: string | ArrayBuffer | Uint8Array) => {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : new Uint8Array(input)
  let binary = ''
  bytes.forEach((byte) => { binary += String.fromCharCode(byte) })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

const fromBase64Url = (input: string) => {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4)
  return atob(padded)
}

const sign = async (value: string, secret: string) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return base64Url(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value)))
}

const constantTimeEqual = (left: string, right: string) => {
  if (left.length !== right.length) return false
  let result = 0
  for (let index = 0; index < left.length; index += 1) result |= left.charCodeAt(index) ^ right.charCodeAt(index)
  return result === 0
}

const getCookie = (request: Request, name: string) => {
  const cookie = request.headers.get('cookie') ?? ''
  return cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`))?.slice(name.length + 1)
}

const setCookie = (name: string, value: string, options: string) => `${name}=${value}; ${options}`

async function readSession(request: Request, env: Env): Promise<SessionProfile | null> {
  if (!env.SESSION_SECRET) return null
  const raw = getCookie(request, 'lscd_session')
  if (!raw) return null
  const [payload, signature] = raw.split('.')
  if (!payload || !signature || !constantTimeEqual(signature, await sign(payload, env.SESSION_SECRET))) return null
  try {
    const profile = JSON.parse(new TextDecoder().decode(Uint8Array.from(fromBase64Url(payload), (char) => char.charCodeAt(0)))) as SessionProfile
    return profile.expiresAt > Date.now() ? profile : null
  } catch {
    return null
  }
}

async function sessionCookie(profile: SessionProfile, secret: string) {
  const payload = base64Url(JSON.stringify(profile))
  return `${payload}.${await sign(payload, secret)}`
}

const randomState = () => base64Url(crypto.getRandomValues(new Uint8Array(18)))

const localizeCommands = (locale: CommandLocale): CommandItem[] => locale === 'en'
  ? commands.map((item) => ({ ...item, ...(commandTranslations[item.slug] ?? {}) }))
  : commands

async function commandsFor(env: Env, locale: CommandLocale) {
  if (env.lscd_cloud) {
    try {
      const result = await env.lscd_cloud.prepare('SELECT slug, command, title, description, category, example, examples_json, notes_json FROM commands ORDER BY sort_order').all<Record<string, unknown>>()
      if (result.results.length) {
        const rows = result.results.map((row) => ({ ...row, notes: JSON.parse(String(row.notes_json)), examples: row.examples_json ? JSON.parse(String(row.examples_json)) : [String(row.example)] })) as unknown as CommandItem[]
        return locale === 'en' ? rows.map((item) => ({ ...item, ...(commandTranslations[item.slug] ?? {}) })) : rows
      }
    } catch {
      // Older deployments can continue serving the typed source data until migration is applied.
    }
  }
  return localizeCommands(locale)
}

const scriptFromRow = (row: Record<string, unknown>): ScriptItem => ({
  id: String(row.id), slug: String(row.slug), title: String(row.title), description: String(row.description), command: String(row.command),
  language: String(row.language), author: String(row.author_login), status: row.status === 'approved' ? 'approved' : 'pending', createdAt: String(row.created_at),
})

async function listScripts(env: Env, includePending = false) {
  if (!env.lscd_cloud) return scripts.filter((item) => includePending || item.status === 'approved')
  try {
    const query = includePending
      ? 'SELECT id, slug, title, description, command, language, author_login, status, created_at FROM scripts ORDER BY created_at DESC LIMIT 100'
      : "SELECT id, slug, title, description, command, language, author_login, status, created_at FROM scripts WHERE status = 'approved' ORDER BY created_at DESC LIMIT 100"
    const result = await env.lscd_cloud.prepare(query).all<Record<string, unknown>>()
    return result.results.map(scriptFromRow)
  } catch {
    return scripts.filter((item) => includePending || item.status === 'approved')
  }
}

async function identity(request: Request, env: Env): Promise<SessionProfile | null> {
  const session = await readSession(request, env)
  if (session) return session
  const accessEmail = request.headers.get('cf-access-authenticated-user-email')
  return accessEmail ? { login: accessEmail, name: accessEmail, avatarUrl: '', profileUrl: '', expiresAt: Date.now() + 60 * 60 * 1000 } : null
}

const slugify = (value: string) => `${value.toLowerCase().trim().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'script'}-${crypto.randomUUID().slice(0, 8)}`

const isSafeShellInput = (value: string) => value.length > 0 && value.length <= 500 && !/[;&|`$()<>\n\r]/.test(value)
const safeShellCommands = new Set(['ls', 'pwd', 'find', 'grep', 'df', 'du', 'git', 'docker', 'curl', 'dig', 'wrangler'])
const safeShellSubcommands: Record<string, string[]> = {
  git: ['status', 'log', 'diff', 'branch', 'show'],
  docker: ['ps', 'images', 'logs', 'inspect'],
  wrangler: ['tail', 'whoami'],
}

const isAllowedShellCommand = (command: string) => {
  if (!isSafeShellInput(command)) return false
  const tokens = command.split(/\s+/)
  const executable = tokens[0]
  if (!safeShellCommands.has(executable)) return false
  if (['find', 'sed'].includes(executable) && tokens.some((token) => ['-delete', '-exec', '-execdir', '-i'].includes(token))) return false
  if (safeShellSubcommands[executable] && !safeShellSubcommands[executable].includes(tokens[1])) return false
  if (executable === 'curl' && !tokens.some((token) => ['-I', '--head', '-sI', '-sS'].includes(token))) return false
  return true
}

async function trendingProjects(url: URL) {
  const language = url.searchParams.get('language')?.trim()
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const query = [`stars:>100`, `created:>=${since}`, language ? `language:${language}` : ''].filter(Boolean).join(' ')
  const endpoint = new URL('https://api.github.com/search/repositories')
  endpoint.searchParams.set('q', query)
  endpoint.searchParams.set('sort', 'stars')
  endpoint.searchParams.set('order', 'desc')
  endpoint.searchParams.set('per_page', '12')
  const response = await fetch(endpoint, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'lscd-cloud' } })
  if (!response.ok) return json({ error: 'GitHub 热点数据暂时不可用', status: response.status }, { status: 502 })
  const result = await response.json() as { items?: Array<Record<string, unknown>> }
  const data = (result.items ?? []).map((item) => ({
    id: item.id,
    name: item.full_name,
    description: item.description,
    summaryZh: `这是一个近期快速获得关注的 ${(item.language as string | null) || '开源'} 项目，目前约有 ${Number(item.stargazers_count || 0).toLocaleString('zh-CN')} 个 Star。`,
    url: item.html_url,
    stars: item.stargazers_count,
    forks: item.forks_count,
    language: item.language,
    owner: (item.owner as { login?: string } | undefined)?.login,
    ownerAvatar: (item.owner as { avatar_url?: string } | undefined)?.avatar_url,
  }))
  return json({ data, total: data.length, query, updatedAt: new Date().toISOString() }, { headers: { 'cache-control': 'public, max-age=900' } })
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/health') return json({ ok: true, service: 'lscd-cloud-api', runtime: 'cloudflare-workers' })
    if (url.pathname === '/connect') return Response.redirect(`${url.origin}/`, 302)

    if (url.pathname === '/api/github/trending' && request.method === 'GET') return trendingProjects(url)

    if (url.pathname === '/api/auth/github/start' && request.method === 'GET') {
      if (!env.GITHUB_CLIENT_ID) return json({ error: 'GitHub OAuth 尚未配置' }, { status: 503 })
      const state = randomState()
      const redirectUri = env.GITHUB_OAUTH_REDIRECT_URI || `${url.origin}/api/auth/github/callback`
      const authorize = new URL('https://github.com/login/oauth/authorize')
      authorize.searchParams.set('client_id', env.GITHUB_CLIENT_ID)
      authorize.searchParams.set('redirect_uri', redirectUri)
      authorize.searchParams.set('scope', 'read:user user:email')
      authorize.searchParams.set('state', state)
      const response = Response.redirect(authorize, 302)
      response.headers.append('set-cookie', setCookie('lscd_oauth_state', state, 'HttpOnly; Secure; SameSite=Lax; Max-Age=600; Path=/'))
      return response
    }

    if (url.pathname === '/api/auth/github/callback' && request.method === 'GET') {
      if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !env.SESSION_SECRET) return json({ error: 'GitHub OAuth 环境变量尚未完整配置' }, { status: 503 })
      const code = url.searchParams.get('code')
      const state = url.searchParams.get('state')
      if (!code || !state || state !== getCookie(request, 'lscd_oauth_state')) return json({ error: 'OAuth 状态校验失败' }, { status: 400 })
      const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { accept: 'application/json', 'content-type': 'application/json' },
        body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code }),
      })
      const token = await tokenResponse.json() as { access_token?: string }
      if (!token.access_token) return json({ error: 'GitHub 授权码交换失败' }, { status: 502 })
      const userResponse = await fetch('https://api.github.com/user', { headers: { accept: 'application/vnd.github+json', authorization: `Bearer ${token.access_token}`, 'user-agent': 'lscd-cloud' } })
      if (!userResponse.ok) return json({ error: '无法读取 GitHub 用户信息' }, { status: 502 })
      const user = await userResponse.json() as { login: string; name: string | null; avatar_url: string; html_url: string }
      const profile: SessionProfile = { login: user.login, name: user.name, avatarUrl: user.avatar_url, profileUrl: user.html_url, expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 }
      const response = Response.redirect(`${url.origin}/?login=success#account`, 302)
      response.headers.append('set-cookie', setCookie('lscd_session', await sessionCookie(profile, env.SESSION_SECRET), 'HttpOnly; Secure; SameSite=Lax; Max-Age=604800; Path=/'))
      response.headers.append('set-cookie', setCookie('lscd_oauth_state', '', 'HttpOnly; Secure; SameSite=Lax; Max-Age=0; Path=/'))
      return response
    }

    if (url.pathname === '/api/auth/me' && request.method === 'GET') {
      const user = await identity(request, env)
      return json({ authenticated: Boolean(user), user })
    }

    if (url.pathname === '/api/auth/logout' && request.method === 'POST') return new Response(null, { status: 204, headers: { 'set-cookie': setCookie('lscd_session', '', 'HttpOnly; Secure; SameSite=Lax; Max-Age=0; Path=/') } })

    if (url.pathname === '/api/scripts' && request.method === 'GET') {
      const data = await listScripts(env)
      return json({ data, total: data.length })
    }

    if (url.pathname === '/api/scripts' && request.method === 'POST') {
      const user = await identity(request, env)
      if (!user) return json({ error: '请先登录后再提交脚本' }, { status: 401 })
      if (!env.lscd_cloud) return json({ error: '脚本数据库尚未配置' }, { status: 503 })
      let body: { title?: string; description?: string; command?: string; language?: string }
      try { body = await request.json() as typeof body } catch { return json({ error: '请求内容不是有效 JSON' }, { status: 400 }) }
      const title = body.title?.trim() ?? ''
      const description = body.description?.trim() ?? ''
      const command = body.command?.trim() ?? ''
      const language = body.language?.trim() || 'Bash'
      if (title.length < 2 || title.length > 80 || description.length > 500 || command.length < 2 || command.length > 2000 || language.length > 30) return json({ error: '脚本字段长度不符合要求' }, { status: 400 })
      const id = crypto.randomUUID()
      const slug = slugify(title)
      await env.lscd_cloud.prepare('INSERT INTO scripts (id, slug, title, description, command, language, author_login, status) VALUES (?, ?, ?, ?, ?, ?, ?, \'pending\')').bind(id, slug, title, description, command, language, user.login).run()
      return json({ data: { id, slug, title, description, command, language, author: user.login, status: 'pending' } }, { status: 201 })
    }

    if (url.pathname.startsWith('/api/scripts/') && url.pathname.endsWith('/review') && (request.method === 'PUT' || request.method === 'PATCH')) {
      if (!env.lscd_cloud || !env.SCRIPT_REVIEW_TOKEN || request.headers.get('x-review-token') !== env.SCRIPT_REVIEW_TOKEN) return json({ error: '没有脚本审核权限' }, { status: 403 })
      const id = url.pathname.split('/').slice(-2, -1)[0]
      let body: { status?: string }
      try { body = await request.json() as typeof body } catch { return json({ error: '请求内容不是有效 JSON' }, { status: 400 }) }
      if (!['approved', 'rejected', 'pending'].includes(body.status ?? '')) return json({ error: '审核状态无效' }, { status: 400 })
      await env.lscd_cloud.prepare('UPDATE scripts SET status = ?, reviewed_at = datetime(\'now\') WHERE id = ?').bind(body.status, id).run()
      return json({ ok: true, id, status: body.status })
    }

    if (url.pathname.startsWith('/api/scripts/') && request.method === 'GET') {
      const slug = url.pathname.split('/').pop()
      const items = await listScripts(env)
      const script = items.find((item) => item.slug === slug)
      return script ? json({ data: script }) : json({ error: '脚本不存在' }, { status: 404 })
    }

    if (url.pathname === '/api/shell/plan' && request.method === 'POST') {
      let body: { command?: string }
      try { body = await request.json() as typeof body } catch { return json({ error: '请求内容不是有效 JSON' }, { status: 400 }) }
      const command = body.command?.trim() ?? ''
      const executable = command.split(/\s+/, 1)[0]
      if (!isAllowedShellCommand(command)) return json({ allowed: false, error: '仅允许受限的只读命令，禁止管道、重定向、命令串联和高风险参数' }, { status: 400 })
      return json({ allowed: true, mode: 'sandbox-plan', command, executable, message: '命令已通过静态检查。真正执行需要独立的隔离 Sandbox，Worker 本身不会执行 Shell。' })
    }

    if (url.pathname === '/api/commands' && request.method === 'GET') {
      const query = url.searchParams.get('q')?.trim().toLowerCase() ?? ''
      const category = url.searchParams.get('category') ?? ''
      const locale = url.searchParams.get('lang') === 'en' ? 'en' : 'zh'
      const source = await commandsFor(env, locale)
      const results = source.filter((item) => {
        const searchable = [item.command, item.title, item.description, ...item.notes].join(' ').toLowerCase()
        return (!query || searchable.includes(query)) && (!category || item.category === category)
      })
      return json({ data: results, total: results.length })
    }

    if (url.pathname.startsWith('/api/commands/') && request.method === 'GET') {
      const slug = url.pathname.split('/').pop()
      const locale = url.searchParams.get('lang') === 'en' ? 'en' : 'zh'
      const command = (await commandsFor(env, locale)).find((item) => item.slug === slug)
      return command ? json({ data: command }) : json({ error: '命令不存在' }, { status: 404 })
    }

    return env.ASSETS.fetch(request)
  },
}
