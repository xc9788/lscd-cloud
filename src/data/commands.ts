export type CommandCategory = '文件系统' | '文本处理' | '网络工具' | '进程与系统' | '版本控制' | '容器与云'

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
    slug: 'ls', command: 'ls', title: '列出目录内容',
    description: '查看当前目录中的文件和文件夹，搭配参数可以显示隐藏文件、权限和大小。', category: '文件系统', example: 'ls -lah',
    notes: ['-l 使用详细列表格式', '-a 显示隐藏文件', '-h 以易读单位显示大小'],
  },
  {
    slug: 'cd', command: 'cd', title: '切换工作目录',
    description: '在目录之间移动，是进入服务器项目和云端环境的第一步。', category: '文件系统', example: 'cd ~/projects/lscd-cloud',
    notes: ['cd .. 返回上一级目录', 'cd ~ 返回用户主目录', 'pwd 查看当前目录'],
  },
  {
    slug: 'pwd', command: 'pwd', title: '打印当前路径',
    description: '确认当前所在的绝对路径，排查脚本和部署目录问题时很有用。', category: '文件系统', example: 'pwd',
    notes: ['-L 显示逻辑路径', '-P 显示物理路径', '常与 cd 配合使用'],
  },
  {
    slug: 'find', command: 'find', title: '查找文件和目录',
    description: '按名称、类型、时间和大小查找文件，适合清理构建产物或定位配置文件。', category: '文件系统', example: 'find . -name "*.log" -type f',
    notes: ['-name 按名称匹配', '-type f 只查找文件', '-mtime 按修改时间筛选'],
  },
  {
    slug: 'cp', command: 'cp', title: '复制文件和目录',
    description: '复制配置、备份文件或项目目录，递归复制目录时需要使用 -R。', category: '文件系统', example: 'cp -R ./config ./config.bak',
    notes: ['-R 递归复制目录', '-i 覆盖前询问', '-v 显示复制过程'],
  },
  {
    slug: 'grep', command: 'grep', title: '搜索文本内容',
    description: '从文件或命令输出中筛选匹配内容，排查日志时尤其常用。', category: '文本处理', example: 'grep -R "error" ./logs',
    notes: ['-R 递归搜索目录', '-n 显示匹配行号', '-i 忽略大小写'],
  },
  {
    slug: 'sed', command: 'sed', title: '流式编辑文本',
    description: '批量替换或删除文本行，适合在脚本中处理配置文件和日志。', category: '文本处理', example: 'sed -n "1,20p" README.md',
    notes: ['-n 只输出明确打印的行', 's/old/new/g 全局替换', '-i 原地修改文件'],
  },
  {
    slug: 'awk', command: 'awk', title: '按列处理文本',
    description: '用字段和模式处理结构化文本，常用于日志统计与命令行报表。', category: '文本处理', example: "awk '{print $1, $NF}' access.log",
    notes: ['$1 表示第一列', '$NF 表示最后一列', 'NR 表示当前行号'],
  },
  {
    slug: 'jq', command: 'jq', title: '处理 JSON 数据',
    description: '格式化、筛选和转换 API 返回的 JSON，是调试云端接口的常用工具。', category: '文本处理', example: 'curl -s https://api.github.com/repos/cloudflare/workers-sdk | jq .stargazers_count',
    notes: ['.key 读取对象字段', '.[] 遍历数组', '-r 输出原始字符串'],
  },
  {
    slug: 'curl', command: 'curl', title: '发起网络请求',
    description: '从终端访问 HTTP 接口、检查响应或传输文件。', category: '网络工具', example: 'curl -I https://lscd.cloud',
    notes: ['-I 只获取响应头', '-X 指定 HTTP 方法', '-s 静默显示进度信息'],
  },
  {
    slug: 'dig', command: 'dig', title: '查询 DNS 记录',
    description: '检查域名解析、TTL 和权威 DNS 响应，排查域名接入问题。', category: '网络工具', example: 'dig +short lscd.cloud A',
    notes: ['+short 只输出结果', 'A 查询 IPv4 地址', 'NS 查询权威服务器'],
  },
  {
    slug: 'ssh', command: 'ssh', title: '连接远程服务器',
    description: '通过加密连接访问远程 Linux 主机，建议使用密钥认证而非密码。', category: '网络工具', example: 'ssh -p 22 ubuntu@203.0.113.10',
    notes: ['-p 指定端口', '-i 指定私钥文件', '-L 建立本地端口转发'],
  },
  {
    slug: 'top', command: 'top', title: '查看系统进程',
    description: '实时观察 CPU、内存和进程状态，定位服务器负载异常的第一步。', category: '进程与系统', example: 'top -o %CPU',
    notes: ['按 q 退出', '按 P 按 CPU 排序', '按 M 按内存排序'],
  },
  {
    slug: 'df', command: 'df', title: '查看磁盘空间',
    description: '查看挂载磁盘的剩余容量，部署失败或日志膨胀时优先检查。', category: '进程与系统', example: 'df -h',
    notes: ['-h 使用易读单位', '-T 显示文件系统类型', 'df 与 du 结合定位空间占用'],
  },
  {
    slug: 'git', command: 'git', title: '管理代码版本',
    description: '创建提交、查看差异并同步远程仓库，是协作开发的基础工具。', category: '版本控制', example: 'git status && git log --oneline -5',
    notes: ['status 查看工作区状态', 'diff 查看未提交差异', 'switch 切换分支'],
  },
  {
    slug: 'docker', command: 'docker', title: '管理容器',
    description: '查看镜像与容器状态，快速启动可复现的开发环境。', category: '容器与云', example: 'docker compose up -d',
    notes: ['ps 查看运行中的容器', 'logs -f 跟踪容器日志', 'compose 管理多容器应用'],
  },
  {
    slug: 'wrangler', command: 'wrangler', title: '管理 Cloudflare 项目',
    description: '使用 Cloudflare 官方 CLI 开发、发布和查看 Worker。', category: '容器与云', example: 'wrangler deploy',
    notes: ['dev 启动本地开发服务器', 'deploy 发布 Worker', 'tail 查看实时日志'],
  },
]
