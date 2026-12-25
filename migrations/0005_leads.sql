-- Contatos da entrada grátis e passos percorridos (para medir uso). Sem respostas nem texto livre.
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  entrada TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE(email, entrada)
);
CREATE TABLE IF NOT EXISTS lead_events (
  lead_id TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  step TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (lead_id, step)
);
