CREATE INDEX scores_rank_d ON scores(d DESC, c DESC, moves, at, run_id, player, name);
--> statement-breakpoint
CREATE INDEX scores_rank_c ON scores(c DESC, d DESC, moves, at, run_id, player, name);
