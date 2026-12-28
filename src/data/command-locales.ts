export type CommandLocale = 'zh' | 'en'

type Translation = { title: string; description: string; notes: string[] }

export const commandTranslations: Record<string, Translation> = {
  ls: { title: 'List directory contents', description: 'Inspect files and folders with permissions, sizes, and hidden entries.', notes: ['-l use long listing format', '-a include hidden files', '-h use readable sizes'] },
  cd: { title: 'Change directory', description: 'Move between working directories while navigating projects and servers.', notes: ['cd .. go to the parent directory', 'cd ~ go to the home directory', 'pwd print the current path'] },
  pwd: { title: 'Print working directory', description: 'Confirm the absolute path used by scripts and deployment commands.', notes: ['-L show the logical path', '-P show the physical path', 'Often paired with cd'] },
  find: { title: 'Find files and directories', description: 'Search by name, type, date, and size to locate files or build artifacts.', notes: ['-name match by name', '-type f find files only', '-mtime filter by modification time'] },
  cp: { title: 'Copy files and directories', description: 'Copy configuration and project directories for backups or migrations.', notes: ['-R copy directories recursively', '-i ask before overwriting', '-v show copied files'] },
  grep: { title: 'Search text', description: 'Filter matching lines from files or command output while investigating logs.', notes: ['-R search directories recursively', '-n show line numbers', '-i ignore case'] },
  sed: { title: 'Transform text streams', description: 'Replace, print, or delete text lines in scripts and configuration files.', notes: ['-n print only selected lines', 's/old/new/g replace globally', '-i edit files in place'] },
  awk: { title: 'Process text columns', description: 'Process structured text by fields, patterns, and simple reports.', notes: ['$1 is the first field', '$NF is the last field', 'NR is the current line number'] },
  jq: { title: 'Process JSON data', description: 'Format, filter, and transform JSON returned by APIs and cloud tools.', notes: ['.key read an object field', '.[] iterate an array', '-r output raw strings'] },
  curl: { title: 'Make network requests', description: 'Call HTTP APIs, inspect responses, and transfer files from the terminal.', notes: ['-I fetch response headers only', '-X choose an HTTP method', '-s hide progress output'] },
  dig: { title: 'Query DNS records', description: 'Inspect domain records, TTL values, and authoritative DNS responses.', notes: ['+short print only the answer', 'A query IPv4 addresses', 'NS query authoritative servers'] },
  ssh: { title: 'Connect to a remote server', description: 'Access a remote Linux host over an encrypted connection with key authentication.', notes: ['-p choose a port', '-i choose a private key', '-L create local port forwarding'] },
  top: { title: 'Inspect system processes', description: 'Watch CPU, memory, and process activity while diagnosing load.', notes: ['Press q to quit', 'Press P to sort by CPU', 'Press M to sort by memory'] },
  df: { title: 'Inspect disk space', description: 'Check mounted volumes before deployments fail or logs fill the disk.', notes: ['-h use readable units', '-T show filesystem types', 'Pair df with du to find usage'] },
  git: { title: 'Manage code versions', description: 'Create commits, inspect changes, and synchronize a collaborative repository.', notes: ['status inspect the worktree', 'diff inspect uncommitted changes', 'switch change branches'] },
  docker: { title: 'Manage containers', description: 'Inspect images and containers and start reproducible development environments.', notes: ['ps list running containers', 'logs -f follow container logs', 'compose manage multi-container apps'] },
  wrangler: { title: 'Manage Cloudflare projects', description: 'Develop, publish, and inspect Workers with the official Cloudflare CLI.', notes: ['dev start local development', 'deploy publish a Worker', 'tail stream live logs'] },
}
