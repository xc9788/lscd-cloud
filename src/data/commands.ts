export type CommandCategory = '文件系统' | '文本处理' | '网络工具' | '容器与云'

export interface CommandItem {
  slug: string
  command: string
  title: string
  description: string
  category: CommandCategory
  example: string
  notes: string[]
}

export const commands: CommandItem[] = [
  {
    slug: 'ls',
    command: 'ls',
    title: '列出目录内容',
    description: '查看当前目录中的文件和文件夹，搭配参数可以显示隐藏文件、权限和大小。',
    category: '文件系统',
    example: 'ls -lah',
    notes: ['-l 使用详细列表格式', '-a 显示隐藏文件', '-h 以易读单位显示大小'],
  },
  {
    slug: 'cd',
    command: 'cd',
    title: '切换工作目录',
    description: '在目录之间移动，是进入服务器项目和云端环境的第一步。',
    category: '文件系统',
    example: 'cd ~/projects/lscd-cloud',
    notes: ['cd .. 返回上一级目录', 'cd ~ 返回用户主目录', 'pwd 查看当前目录'],
  },
  {
    slug: 'grep',
    command: 'grep',
    title: '搜索文本内容',
    description: '从文件或命令输出中筛选匹配内容，排查日志时尤其常用。',
    category: '文本处理',
    example: "grep -R \"error\" ./logs",
    notes: ['-R 递归搜索目录', '-n 显示匹配行号', '-i 忽略大小写'],
  },
  {
    slug: 'curl',
    command: 'curl',
    title: '发起网络请求',
    description: '从终端访问 HTTP 接口、检查响应或传输文件。',
    category: '网络工具',
    example: 'curl -I https://lscd.cloud',
    notes: ['-I 只获取响应头', '-X 指定 HTTP 方法', '-s 静默显示进度信息'],
  },
  {
    slug: 'docker',
    command: 'docker',
    title: '管理容器',
    description: '查看镜像与容器状态，快速启动可复现的开发环境。',
    category: '容器与云',
    example: 'docker compose up -d',
    notes: ['ps 查看运行中的容器', 'logs -f 跟踪容器日志', 'compose 管理多容器应用'],
  },
  {
    slug: 'wrangler',
    command: 'wrangler',
    title: '管理 Cloudflare 项目',
    description: '使用 Cloudflare 官方 CLI 开发、发布和查看 Worker。',
    category: '容器与云',
    example: 'wrangler deploy',
    notes: ['dev 启动本地开发服务器', 'deploy 发布 Worker', 'tail 查看实时日志'],
  },
]
