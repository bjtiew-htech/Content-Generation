-- Store optional per-metric Xiaohongshu fan-share percentages (10 metrics; excludes new_followers)
ALTER TABLE posts ADD COLUMN fan_share_json TEXT NOT NULL DEFAULT '{}';
