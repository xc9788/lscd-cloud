import { commands } from '../src/data/commands'

interface Env {
  ASSETS: Fetcher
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

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname === '/api/health') {
      return json({ ok: true, service: 'lscd-cloud-api', runtime: 'cloudflare-workers' })
    }

    if (url.pathname === '/api/commands' && request.method === 'GET') {
      const query = url.searchParams.get('q')?.trim().toLowerCase() ?? ''
      const category = url.searchParams.get('category') ?? ''
      const results = commands.filter((item) => {
        const matchesQuery = !query || [item.command, item.title, item.description].some((value) => value.toLowerCase().includes(query))
        const matchesCategory = !category || item.category === category
        return matchesQuery && matchesCategory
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
