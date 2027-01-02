CREATE TABLE IF NOT EXISTS komentar (
  id INTEGER PRIMARY KEY,
  nama TEXT NOT NULL,
  pesan TEXT NOT NULL,
  waktu TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  disetujui INTEGER NOT NULL DEFAULT 0
);
