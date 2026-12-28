export interface ScriptItem {
  id: string
  slug: string
  title: string
  description: string
  command: string
  language: string
  author: string
  status: 'approved' | 'pending'
  createdAt: string
}

export const scripts: ScriptItem[] = [
  { id: 'builtin-disk-report', slug: 'disk-report', title: '磁盘空间日报', description: '快速查看挂载磁盘和最大的目录，适合服务器巡检。', command: 'df -h && du -h --max-depth=1 /var 2>/dev/null | sort -h | tail -10', language: 'Bash', author: 'lscd-cloud', status: 'approved', createdAt: '2026-12-28' },
  { id: 'builtin-http-check', slug: 'http-check', title: 'HTTP 健康检查', description: '批量输出网站状态码和响应时间。', command: 'curl -sS -o /dev/null -w "%{http_code} %{time_total}s %{url_effective}\\n" https://example.com', language: 'Bash', author: 'lscd-cloud', status: 'approved', createdAt: '2026-12-28' },
]
