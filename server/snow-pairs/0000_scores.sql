CREATE TABLE scores (
  run_id TEXT NOT NULL PRIMARY KEY,
  player TEXT NOT NULL,
  name TEXT NOT NULL,
  d INTEGER NOT NULL,
  c INTEGER NOT NULL,
  moves INTEGER NOT NULL,
  at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX scores_dr on scores(player, d DESC, c DESC, moves, at);
--> statement-breakpoint
CREATE INDEX scores_ca on scores(player, c DESC, d DESC, moves, at);
