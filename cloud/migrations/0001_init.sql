-- 大熙教育小红书内容操作系统 · D1 SQLite Schema (v1)

CREATE TABLE IF NOT EXISTS app_config (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS clusters (
  id TEXT PRIMARY KEY,
  track TEXT NOT NULL,
  name TEXT NOT NULL,
  commercial_tier TEXT NOT NULL,
  target_spokes INTEGER NOT NULL,
  regions_json TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS posts (
  post_id TEXT PRIMARY KEY,
  publish_date TEXT NOT NULL,
  track TEXT NOT NULL,
  publish_status TEXT NOT NULL DEFAULT 'published',
  account TEXT NOT NULL DEFAULT 'daxi_main',
  ab_sprint TEXT NOT NULL DEFAULT '',
  ab_pair_id TEXT NOT NULL DEFAULT '',
  variant TEXT NOT NULL DEFAULT '',
  cluster_focus TEXT NOT NULL DEFAULT '',
  cover_title TEXT NOT NULL,
  archetype TEXT NOT NULL DEFAULT 'tool_list',
  source_track TEXT NOT NULL DEFAULT 'evergreen',
  cluster_id TEXT NOT NULL DEFAULT '',
  primary_keyword TEXT NOT NULL DEFAULT '',
  regions_json TEXT NOT NULL DEFAULT '[]',
  segment TEXT NOT NULL DEFAULT '',
  search_phase TEXT NOT NULL DEFAULT 'P2_selection',
  audience_group TEXT NOT NULL DEFAULT 'm_pragmatic_gpa',
  commercial_tier TEXT NOT NULL DEFAULT 'tier_a_cash_cow',
  impressions INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  cover_ctr_pct REAL NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0,
  saves INTEGER NOT NULL DEFAULT 0,
  dm_leads INTEGER NOT NULL DEFAULT 0,
  wechat_adds INTEGER NOT NULL DEFAULT 0,
  signed_deals INTEGER NOT NULL DEFAULT 0,
  ad_boost_candidate TEXT NOT NULL DEFAULT '',
  status_and_diagnosis TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_posts_date ON posts (publish_date DESC, post_id DESC);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts (publish_status, track);

CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  track TEXT NOT NULL,
  archetype TEXT NOT NULL,
  title_draft TEXT NOT NULL,
  regions_json TEXT NOT NULL,
  segment TEXT NOT NULL,
  season_months_json TEXT NOT NULL,
  source TEXT NOT NULL,
  status TEXT NOT NULL,
  ttl_date TEXT,
  cooldown_days INTEGER NOT NULL DEFAULT 120,
  angle_hook TEXT NOT NULL DEFAULT '',
  linked_radar_dates_json TEXT NOT NULL DEFAULT '[]',
  consumed_by TEXT,
  consumed_date TEXT,
  planned_date TEXT,
  cluster_id TEXT NOT NULL DEFAULT '',
  commercial_tier TEXT NOT NULL,
  search_phase TEXT NOT NULL,
  audience_group TEXT NOT NULL,
  primary_keyword TEXT NOT NULL DEFAULT '',
  secondary_keywords_json TEXT NOT NULL DEFAULT '[]',
  traffic_type TEXT NOT NULL DEFAULT 'search_seo',
  evidence_tier TEXT NOT NULL DEFAULT 'untested',
  explore_or_exploit TEXT NOT NULL DEFAULT 'exploit',
  recyclable INTEGER NOT NULL DEFAULT 1,
  parent_post_id TEXT,
  benchmark_ref TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_topics_status ON topics (status, track);

CREATE TABLE IF NOT EXISTS keyword_packs (
  keyword TEXT PRIMARY KEY,
  track TEXT NOT NULL,
  search_phase TEXT NOT NULL,
  audience_group TEXT NOT NULL,
  regions_json TEXT NOT NULL,
  commercial_tier TEXT NOT NULL,
  cluster_id TEXT NOT NULL DEFAULT '',
  monthly_search INTEGER NOT NULL DEFAULT 0,
  competition TEXT NOT NULL DEFAULT 'mid',
  est_cpc REAL NOT NULL DEFAULT 0,
  data_source TEXT NOT NULL DEFAULT 'juguang',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS inbox_items (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  source TEXT NOT NULL,
  track TEXT NOT NULL,
  text TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  promoted_topic_id TEXT
);

CREATE TABLE IF NOT EXISTS radar_logs (
  date TEXT PRIMARY KEY,
  conclusion TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT '',
  s_items_json TEXT NOT NULL DEFAULT '[]',
  a_items_json TEXT NOT NULL DEFAULT '[]',
  b_items_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL
);
