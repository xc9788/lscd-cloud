CREATE TABLE IF NOT EXISTS scripts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  command TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'Bash',
  author_login TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  reviewed_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_scripts_status_created ON scripts(status, created_at DESC);
