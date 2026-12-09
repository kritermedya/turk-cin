CREATE TABLE IF NOT EXISTS editing_drafts (
  key TEXT PRIMARY KEY,
  updated TEXT NOT NULL,
  json TEXT NOT NULL
);
