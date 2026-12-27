CREATE TABLE duel_rooms (
  id INTEGER PRIMARY KEY,
  seed TEXT NOT NULL UNIQUE,
  invite TEXT UNIQUE,
  a TEXT NOT NULL,
  b TEXT CHECK (b IS NULL OR b <> a),
  name_a TEXT NOT NULL,
  name_b TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL CHECK (state IN ('waiting','playing','finished','idle')),
  started INTEGER NOT NULL,
  deadline INTEGER NOT NULL,
  rev INTEGER NOT NULL,
  turn INTEGER NOT NULL DEFAULT 0,
  board TEXT NOT NULL,
  winner INTEGER,
  reason TEXT
);
--> statement-breakpoint
CREATE INDEX duel_a ON duel_rooms(a, id DESC);
--> statement-breakpoint
CREATE INDEX duel_b ON duel_rooms(b, id DESC);
--> statement-breakpoint
CREATE INDEX duel_queue ON duel_rooms(deadline) WHERE state='waiting' AND invite IS NULL;
--> statement-breakpoint
CREATE INDEX duel_expiry ON duel_rooms(deadline);
