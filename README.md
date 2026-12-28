# LSCD Cloud

> 从终端进入云端。

LSCD Cloud 是一个开源的 Linux 与云计算命令工具站。项目从 `ls` 和 `cd` 这两个常用命令出发，收集开发者每天真正会用到的命令、脚本和云端工具。

在线地址：[lscd.cloud](https://lscd.cloud)

## 项目状态

当前版本包含：

- 17 个 Linux、网络、版本控制和云工具命令
- 命令搜索和分类筛选
- 一键复制示例命令
- 本地收藏和随机命令
- GitHub 热点项目自动采集与语言筛选
- GitHub OAuth 登录会话接口
- SSH 服务器连接命令生成器
- Cloudflare Worker API
- 响应式深色终端界面

## 技术栈与托管

项目采用 Cloudflare 原生部署方案：

- **Vite + TypeScript**：构建前端页面
- **Cloudflare Workers**：提供 `/api/health` 和 `/api/commands` API
- **Workers Static Assets**：托管前端构建产物
- **Cloudflare D1 / R2**：预留给后续的命令数据、脚本分享和附件功能
- **GitHub Actions**：可选的自动构建与部署

当前前后端都由 Cloudflare 托管，域名 `lscd.cloud` 通过 Worker 的自定义域名配置接入。

## 本地开发

要求 Node.js 20 或更高版本。

```bash
npm install
npm run dev
```

打开 <http://localhost:5173> 查看前端页面。

构建检查：

```bash
npm run check
```

本地启动 Worker：

```bash
npm run build
npm run dev:worker
```

## 部署到 Cloudflare

首次部署前，在 Cloudflare 控制台创建或确认 `lscd.cloud` 所属账户的权限，并使用本机安全方式登录 Wrangler：

```bash
npx wrangler login
```

然后执行：

```bash
npm run deploy
```

`wrangler.jsonc` 已配置：

- Worker 名称 `lscd-cloud`
- 静态资源目录 `dist`
- SPA 回退
- `lscd.cloud` 自定义域名

也可以在 CI 中配置 Cloudflare 官方推荐的仓库密钥。密钥只应保存在 GitHub Actions Secrets 或 Cloudflare 的密钥管理中，不能写入源代码、配置文件、提交记录或 README。

## API

```text
GET /api/health
GET /api/commands?q=grep
GET /api/commands?category=文件系统
GET /api/commands/:slug
GET /api/github/trending?language=TypeScript
GET /api/auth/github/start
GET /api/auth/github/callback
GET /api/auth/me
POST /api/auth/logout
```

### GitHub 登录配置

在 GitHub OAuth App 中将 `https://lscd.cloud/api/auth/github/callback` 配置为 Authorization callback URL，然后通过 Wrangler 写入密钥：

```bash
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put SESSION_SECRET
```

`GITHUB_OAUTH_REDIRECT_URI` 可以作为 Wrangler 环境变量配置。OAuth access token 不会写入浏览器，Worker 只保存带 HMAC 签名的短期用户会话 Cookie。

GitHub 热点接口使用 GitHub Search API，按最近 7 天创建且获得 100+ stars 的仓库排序，并在 Worker 响应中缓存 15 分钟。未配置 OAuth 时，命令库、热点项目和 SSH 命令生成仍可正常使用。

服务器连接助手只生成 `ssh` 命令并支持复制。浏览器端不会接触密码或私钥，真实连接由用户本机终端执行。后续如接入云端 Shell，需要单独的隔离运行环境、审计、资源限制和权限控制。

当前命令数据保存在 `src/data/commands.ts`，Worker 会直接复用这份类型安全的数据。后续接入 D1 时，可以在不改变前端接口的情况下替换数据层。

## 后续计划

- [ ] D1 持久化命令和脚本数据
- [ ] 社区脚本分享与审核
- [ ] Cloudflare Access 登录
- [ ] 安全隔离的云端 Shell 运行器
- [ ] 命令文档多语言支持

> Worker 不直接执行用户提交的任意 Shell 命令。真实终端功能需要独立的隔离运行环境，并配合资源限制、审计和权限控制。

## 贡献

欢迎提交 Issue、补充命令说明或发起 Pull Request。项目使用 MIT License。
