import { commands } from '../src/data/commands'

interface Env {
  ASSETS: Fetcher
  GITHUB_CLIENT_ID?: string
  GITHUB_CLIENT_SECRET?: string
  GITHUB_OAUTH_REDIRECT_URI?: string
  SESSION_SECRET?: string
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
      const user = await readSession(request, env)
      return json({ authenticated: Boolean(user), user })
    }

    if (url.pathname === '/api/auth/logout' && request.method === 'POST') return new Response(null, { status: 204, headers: { 'set-cookie': setCookie('lscd_session', '', 'HttpOnly; Secure; SameSite=Lax; Max-Age=0; Path=/') } })

    if (url.pathname === '/api/commands' && request.method === 'GET') {
      const query = url.searchParams.get('q')?.trim().toLowerCase() ?? ''
      const category = url.searchParams.get('category') ?? ''
      const results = commands.filter((item) => {
        const searchable = [item.command, item.title, item.description, ...item.notes].join(' ').toLowerCase()
        return (!query || searchable.includes(query)) && (!category || item.category === category)
      })
      return json({ data: results, total: results.length })
    }

    if (url.pathname.startsWith('/api/commands/') && request.method === 'GET') {
      const slug = url.pathname.split('/').pop()
      const command = commands.find((item) => item.slug === slug)
      return command ? json({ data: command }) : json({ error: '命令不存在' }, { status: 404 })
    }

    return env.ASSETS.fetch(request)
  },
}
