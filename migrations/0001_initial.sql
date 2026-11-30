-- Application data is private to the signed-in user. Question content is versioned
-- in Git, then copied into a training session so later edits preserve its history.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_key TEXT NOT NULL UNIQUE,
  pin_salt TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  pin_iterations INTEGER NOT NULL DEFAULT 100000,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_sessions_expiry ON auth_sessions(expires_at);
CREATE INDEX IF NOT EXISTS auth_sessions_user ON auth_sessions(user_id);

CREATE TABLE IF NOT EXISTS auth_limits (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL CHECK(attempts > 0),
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS auth_limits_expiry ON auth_limits(expires_at);

CREATE TABLE IF NOT EXISTS training_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at TEXT NOT NULL,
  finished_at TEXT,
  topics_json TEXT NOT NULL CHECK(json_valid(topics_json)),
  deck_json TEXT NOT NULL CHECK(json_valid(deck_json)),
  results_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(results_json)),
  cursor INTEGER NOT NULL DEFAULT 0 CHECK(cursor >= 0),
  revealed INTEGER NOT NULL DEFAULT 0 CHECK(revealed IN (0, 1)),
  correct_count INTEGER NOT NULL DEFAULT 0 CHECK(correct_count >= 0),
  incorrect_count INTEGER NOT NULL DEFAULT 0 CHECK(incorrect_count >= 0),
  version INTEGER NOT NULL DEFAULT 0,
  CHECK(cursor = correct_count + incorrect_count),
  CHECK(cursor = json_array_length(results_json)),
  CHECK(cursor <= json_array_length(deck_json))
);
CREATE UNIQUE INDEX IF NOT EXISTS one_active_session_per_user
  ON training_sessions(user_id) WHERE finished_at IS NULL;
CREATE INDEX IF NOT EXISTS training_sessions_history
  ON training_sessions(user_id, finished_at DESC, id DESC);
