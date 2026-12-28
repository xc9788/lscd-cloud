INSERT OR IGNORE INTO scripts (id, slug, title, description, command, language, author_login, status, created_at)
VALUES ('builtin-disk-report', 'disk-report', '磁盘空间日报', '快速查看挂载磁盘和最大的目录，适合服务器巡检。', 'df -h && du -h --max-depth=1 /var 2>/dev/null | sort -h | tail -10', 'Bash', 'lscd-cloud', 'approved', '2026-12-28');
INSERT OR IGNORE INTO scripts (id, slug, title, description, command, language, author_login, status, created_at)
VALUES ('builtin-http-check', 'http-check', 'HTTP 健康检查', '批量输出网站状态码和响应时间。', 'curl -sS -o /dev/null -w "%{http_code} %{time_total}s %{url_effective}\\n" https://example.com', 'Bash', 'lscd-cloud', 'approved', '2026-12-28');
