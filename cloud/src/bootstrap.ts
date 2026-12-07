import { CANONICAL_REGIONS, VALID_AUDIENCES, VALID_PHASES, VALID_TIERS, keywordOpportunity15 } from "./classifier.ts";

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function buildBootstrapPayload(db: D1Database): Promise<Record<string, unknown>> {
  const [cfgRes, clRes, postRes, topicRes, kwRes, inboxRes, radarRes] = await Promise.all([
    db.prepare("SELECT key, value_json FROM app_config").all<{ key: string; value_json: string }>(),
    db.prepare("SELECT * FROM clusters ORDER BY rowid ASC").all<Record<string, unknown>>(),
    db.prepare("SELECT * FROM posts ORDER BY publish_date ASC, post_id ASC").all<Record<string, unknown>>(),
    db.prepare("SELECT * FROM topics ORDER BY rowid ASC").all<Record<string, unknown>>(),
    db.prepare("SELECT * FROM keyword_packs ORDER BY rowid ASC").all<Record<string, unknown>>(),
    db.prepare("SELECT * FROM inbox_items ORDER BY id DESC").all<Record<string, unknown>>(),
    db.prepare("SELECT * FROM radar_logs ORDER BY date DESC").all<Record<string, unknown>>(),
  ]);

  const cfgMap: Record<string, unknown> = {};
  for (const row of cfgRes.results) {
    cfgMap[row.key] = parseJson(row.value_json, {});
  }
  const config = (cfgMap.config as Record<string, unknown>) || {};
  const admissions_calendar = (cfgMap.admissions_calendar as Record<string, unknown>) || {};

  const clusters = clRes.results.map((r) => ({
    id: String(r.id),
    track: String(r.track),
    name: String(r.name),
    commercial_tier: String(r.commercial_tier),
    target_spokes: Number(r.target_spokes || 5),
    regions: parseJson<string[]>(String(r.regions_json || "[]"), []),
    description: String(r.description || ""),
  }));

  const history = postRes.results.map((r) => ({
    post_id: String(r.post_id),
    publish_date: String(r.publish_date),
    track: String(r.track),
    publish_status: String(r.publish_status || "published") === "missed" ? "missed" : "published",
    archetype: String(r.archetype || "tool_list"),
    source_track: String(r.source_track || "evergreen"),
    commercial_tier: String(r.commercial_tier || "tier_a_cash_cow"),
    search_phase: String(r.search_phase || "P2_selection"),
    audience_group: String(r.audience_group || "m_pragmatic_gpa"),
    cluster_id: String(r.cluster_id || ""),
    primary_keyword: String(r.primary_keyword || ""),
    regions: parseJson<string[]>(String(r.regions_json || "[]"), []),
    segment: String(r.segment || ""),
    ab_sprint: String(r.ab_sprint || ""),
    cover_title: String(r.cover_title || ""),
    impressions: Number(r.impressions || 0),
    views: Number(r.views || 0),
    cover_ctr_pct: Number(r.cover_ctr_pct || 0),
    interaction_rate_pct: Number(r.interaction_rate_pct || 0),
    likes: Number(r.likes || 0),
    comments: Number(r.comments || 0),
    saves: Number(r.saves || 0),
    shares: Number(r.shares || 0),
    citations: Number(r.citations || 0),
    avg_view_sec: Number(r.avg_view_sec || 0),
    new_followers: Number(r.new_followers || 0),
    dm_leads: Number(r.dm_leads || 0),
    wechat_adds: Number(r.wechat_adds || 0),
    signed_deals: Number(r.signed_deals || 0),
    fan_share: parseJson<Record<string, number>>(String(r.fan_share_json || "{}"), {}),
    ad_boost_candidate: String(r.ad_boost_candidate || ""),
  }));

  const topics = topicRes.results.map((r) => ({
    id: String(r.id),
    track: String(r.track),
    archetype: String(r.archetype),
    title_draft: String(r.title_draft),
    regions: parseJson<string[]>(String(r.regions_json || "[]"), []),
    segment: String(r.segment || ""),
    season_months: parseJson<number[]>(String(r.season_months_json || "[]"), []),
    source: String(r.source || "evergreen"),
    status: String(r.status || "backlog"),
    ttl_date: r.ttl_date ? String(r.ttl_date) : null,
    cooldown_days: Number(r.cooldown_days ?? 120),
    angle_hook: String(r.angle_hook || ""),
    linked_radar_dates: parseJson<string[]>(String(r.linked_radar_dates_json || "[]"), []),
    consumed_by: r.consumed_by ? String(r.consumed_by) : null,
    consumed_date: r.consumed_date ? String(r.consumed_date) : null,
    planned_date: r.planned_date ? String(r.planned_date) : null,
    cluster_id: String(r.cluster_id || ""),
    commercial_tier: String(r.commercial_tier || "tier_a_cash_cow"),
    search_phase: String(r.search_phase || "P2_selection"),
    audience_group: String(r.audience_group || "m_pragmatic_gpa"),
    primary_keyword: String(r.primary_keyword || ""),
    secondary_keywords: parseJson<string[]>(String(r.secondary_keywords_json || "[]"), []),
    traffic_type: String(r.traffic_type || "search_seo"),
    evidence_tier: String(r.evidence_tier || "untested"),
    explore_or_exploit: String(r.explore_or_exploit || "exploit"),
    recyclable: Boolean(r.recyclable),
    parent_post_id: r.parent_post_id ? String(r.parent_post_id) : null,
    benchmark_ref: String(r.benchmark_ref || ""),
  }));

  const usedKws = new Set(topics.map((t) => t.primary_keyword).filter(Boolean));
  const keyword_packs = kwRes.results
    .map((r) => {
      const opp15 = keywordOpportunity15({
        monthly_search: Number(r.monthly_search || 0),
        est_cpc: Number(r.est_cpc || 0),
        competition: String(r.competition || "mid"),
      });
      const kw = String(r.keyword);
      return {
        keyword: kw,
        track: String(r.track),
        search_phase: String(r.search_phase),
        audience_group: String(r.audience_group),
        regions: parseJson<string[]>(String(r.regions_json || "[]"), []),
        commercial_tier: String(r.commercial_tier),
        cluster_id: String(r.cluster_id || ""),
        monthly_search: Number(r.monthly_search || 0),
        competition: String(r.competition || "mid"),
        est_cpc: Number(r.est_cpc || 0),
        data_source: String(r.data_source || "juguang"),
        opp_15: opp15,
        opp_100: Math.round((opp15 / 15) * 100),
        covered: usedKws.has(kw),
      };
    })
    .sort((a, b) => b.opp_100 - a.opp_100 || b.monthly_search - a.monthly_search);

  const inbox = inboxRes.results.map((r) => ({
    id: String(r.id),
    created_at: String(r.created_at),
    source: String(r.source),
    track: String(r.track),
    text: String(r.text),
    url: String(r.url || ""),
    note: String(r.note || ""),
    status: String(r.status || "new"),
    promoted_topic_id: r.promoted_topic_id ? String(r.promoted_topic_id) : null,
  }));

  const radar_entries = radarRes.results.map((r) => {
    const dStr = String(r.date);
    const linked_topics = topics
      .filter((t) => t.linked_radar_dates.includes(dStr))
      .map((t) => ({ id: t.id, track: t.track, title_draft: t.title_draft, status: t.status, source: t.source }));
    return {
      date: dStr,
      conclusion: String(r.conclusion || ""),
      source: String(r.source || ""),
      s_items: parseJson<string[]>(String(r.s_items_json || "[]"), []),
      a_items: parseJson<string[]>(String(r.a_items_json || "[]"), []),
      b_items: parseJson<string[]>(String(r.b_items_json || "[]"), []),
      linked_topics,
    };
  });

  // Reference date = max(todayUTC, latest history publish_date)
  let reference_date = new Date().toISOString().slice(0, 10);
  for (const h of history) {
    if (h.publish_date > reference_date) reference_date = h.publish_date;
  }

  // Coverage matrices (mirrors scripts/topic_pool.py::build_coverage_matrices)
  const readyTopics = topics.filter((t) => !["consumed", "expired", "archived"].includes(t.status) && !t.consumed_by);

  const region_tier: Record<string, Record<string, Record<string, { published: number; ready: number }>>> = {};
  for (const scope of ["all", "01", "02"]) {
    const grid: Record<string, Record<string, { published: number; ready: number }>> = {};
    for (const reg of CANONICAL_REGIONS) {
      grid[reg] = {};
      for (const tier of VALID_TIERS) grid[reg][tier] = { published: 0, ready: 0 };
    }
    for (const p of history) {
      if (scope !== "all" && p.track !== scope) continue;
      const tier = VALID_TIERS.has(p.commercial_tier) ? p.commercial_tier : "tier_a_cash_cow";
      for (const reg of p.regions) {
        if (grid[reg]) grid[reg][tier].published++;
      }
    }
    for (const t of readyTopics) {
      if (scope !== "all" && t.track !== scope) continue;
      const tier = VALID_TIERS.has(t.commercial_tier) ? t.commercial_tier : "tier_a_cash_cow";
      for (const reg of t.regions) {
        if (grid[reg]) grid[reg][tier].ready++;
      }
    }
    region_tier[scope] = grid;
  }

  const phase_audience: Record<string, Record<string, { published: number; ready: number; keywords: number }>> = {};
  for (const ph of VALID_PHASES) {
    phase_audience[ph] = {};
    for (const aud of VALID_AUDIENCES) phase_audience[ph][aud] = { published: 0, ready: 0, keywords: 0 };
  }
  for (const p of history) {
    if (phase_audience[p.search_phase]?.[p.audience_group]) phase_audience[p.search_phase][p.audience_group].published++;
  }
  for (const t of readyTopics) {
    if (phase_audience[t.search_phase]?.[t.audience_group]) phase_audience[t.search_phase][t.audience_group].ready++;
  }
  for (const k of keyword_packs) {
    if (phase_audience[k.search_phase]?.[k.audience_group]) phase_audience[k.search_phase][k.audience_group].keywords++;
  }

  const cluster_rollup = clusters.map((cl) => {
    const pubPosts = history.filter((p) => p.cluster_id === cl.id);
    const rTopics = readyTopics.filter((t) => t.cluster_id === cl.id);
    return {
      ...cl,
      published_spokes: pubPosts.length,
      ready_spokes: rTopics.length,
      total_impressions: pubPosts.reduce((s, p) => s + p.impressions, 0),
      total_dm_leads: pubPosts.reduce((s, p) => s + p.dm_leads, 0),
      total_signed_deals: pubPosts.reduce((s, p) => s + p.signed_deals, 0),
    };
  });

  const seasonality = Array.from({ length: 12 }, (_, idx) => {
    const m = idx + 1;
    const c01 = readyTopics.filter((t) => t.track === "01" && t.season_months.includes(m)).length;
    const c02 = readyTopics.filter((t) => t.track === "02" && t.season_months.includes(m)).length;
    return { month: m, track_01: c01, track_02: c02, total: c01 + c02 };
  });

  return {
    generated_at: new Date().toISOString().slice(0, 19),
    reference_date,
    config,
    clusters,
    keyword_packs,
    topics,
    inbox,
    history,
    admissions_calendar,
    radar_entries,
    coverage_matrix: {
      regions: [...CANONICAL_REGIONS],
      region_tier,
      phase_audience,
      cluster_rollup,
      seasonality,
    },
  };
}
