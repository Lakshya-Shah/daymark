export default `-- The Daymark Node API owns this private schema. Keep it out of Supabase's exposed schemas.
CREATE TABLE daymark.accounts (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  display_name TEXT NOT NULL,
  password TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  guest INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE daymark.sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES daymark.accounts(id) ON DELETE CASCADE,
  expires BIGINT NOT NULL
);

CREATE TABLE daymark.recovery (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES daymark.accounts(id) ON DELETE CASCADE,
  expires BIGINT NOT NULL
);

CREATE TABLE daymark.workspace_data (
  account_id TEXT NOT NULL REFERENCES daymark.accounts(id) ON DELETE CASCADE,
  resource TEXT NOT NULL,
  data JSONB NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (account_id, resource)
);

CREATE INDEX sessions_by_account ON daymark.sessions (account_id);
CREATE INDEX recovery_by_account ON daymark.recovery (account_id);
CREATE INDEX sessions_by_expiry ON daymark.sessions (expires);

ALTER TABLE daymark.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE daymark.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE daymark.recovery ENABLE ROW LEVEL SECURITY;
ALTER TABLE daymark.workspace_data ENABLE ROW LEVEL SECURITY;
`;
