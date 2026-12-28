# LSCD Cloud

> 从终端进入云端。

LSCD Cloud 是一个开源的 Linux 与云计算工具站。它把命令速查、GitHub 热点、脚本协作和远程连接拆成独立页面，首页只保留项目入口。

在线地址：[lscd.cloud](https://lscd.cloud)

## 当前能力

- **命令大全** `/commands`：17 个 Linux、网络、系统、Git、Docker 和 Cloudflare 命令，支持搜索、分类、收藏、随机命令和中英文切换
- **GitHub 热点** `/trending`：通过 GitHub Search API 同步最近 7 天新建且快速获得关注的仓库，按语言筛选，Worker 缓存 15 分钟
- **脚本社区** `/scripts`：D1 持久化脚本，提交后进入 pending 队列，审核通过后公开
- **GitHub 账户** `/account`：OAuth 登录和 HMAC 签名会话，也识别 Cloudflare Access 注入的邮箱身份
- **服务器连接** `/connect`：生成 SSH 连接命令，浏览器不接触密码和私钥
- **受限 Shell** `/shell`：静态检查只读命令并生成 Sandbox 执行计划，Worker 不执行任意 Shell

## 页面

| 路径 | 用途 |
| --- | --- |
| `/` | 轻量项目首页 |
| `/commands` | Linux 命令大全 |
| `/trending` | GitHub 热点项目 |
| `/scripts` | 脚本分享和审核队列 |
| `/account` | GitHub OAuth / Cloudflare Access 身份 |
| `/connect` | SSH 连接命令生成器 |
| `/shell` | 安全 Shell 计划器 |
| `/about` | 项目架构和技术栈 |

## 技术栈

- **Vite + TypeScript**：静态前端和独立页面路由
- **Cloudflare Workers**：边缘 API
- **Cloudflare D1**：脚本存储、状态审核和公开列表
- **GitHub Search API**：热点项目采集
- **Cloudflare Access / GitHub OAuth**：身份接入
- **Workers Static Assets**：托管构建产物

## 本地开发

要求 Node.js 20 或更高版本。

```bash
npm install
npm run dev
```

打开 <http://localhost:5173> 查看前端页面。构建检查：

```bash
npm run check
```

本地启动 Worker：

```bash
npm run build
npm run dev:worker
```

本地 D1 迁移：

```bash
npx wrangler d1 migrations apply lscd-cloud --local
```

## 部署到 Cloudflare

```bash
npx wrangler login
npx wrangler d1 migrations apply lscd-cloud --remote
npm run deploy
```

`wrangler.jsonc` 已配置 Worker、静态资源目录、SPA 回退、D1 数据库和 `lscd.cloud` 自定义域名。密钥只能保存在 Wrangler Secrets、GitHub Actions Secrets 或 Cloudflare 的密钥管理中。

## GitHub OAuth 和 Cloudflare Access

在 GitHub OAuth App 中将 `https://lscd.cloud/api/auth/github/callback` 配置为 Authorization callback URL，然后写入：

```bash
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put SESSION_SECRET
```

脚本审核还需要设置 `SCRIPT_REVIEW_TOKEN`。审核请求在 `x-review-token` 头中携带该值。Cloudflare Access 用户通过 `Cf-Access-Authenticated-User-Email` 头识别，建议在 Cloudflare Zero Trust 中用 Access 保护 `/scripts` 的提交和审核入口。

OAuth access token 不会写入浏览器。Worker 只保存带 HMAC 签名的短期用户会话 Cookie。

## API

```text
GET  /api/health
GET  /api/commands?q=grep&lang=zh|en
GET  /api/commands/:slug?lang=zh|en
GET  /api/github/trending?language=TypeScript
GET  /api/auth/github/start
GET  /api/auth/github/callback
GET  /api/auth/me
POST /api/auth/logout
GET  /api/scripts
GET  /api/scripts/:slug
POST /api/scripts
PUT  /api/scripts/:id/review
POST /api/shell/plan
```

`POST /api/scripts` 需要 GitHub OAuth 或 Cloudflare Access 身份。新脚本始终以 `pending` 状态保存。审核通过后才出现在公开列表。

`POST /api/shell/plan` 只允许受限的只读命令，并拒绝管道、重定向、命令串联和高风险命令。它返回执行计划，不在 Worker 中执行命令。真实云端 Shell 需要独立的 Cloudflare Sandbox 或容器运行时，并配合资源限制、审计、网络策略和权限控制。

## 数据和迁移

命令数据在 `src/data/commands.ts`，英文文案在 `src/data/command-locales.ts`，脚本迁移在 `migrations/`。D1 数据库名为 `lscd-cloud`，部署前必须执行远程迁移。

## 贡献

欢迎提交 Issue、补充命令说明、分享脚本或发起 Pull Request。项目使用 MIT License。
