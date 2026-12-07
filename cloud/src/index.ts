import type { Env } from "../cloudflare.config.ts";
import { clearSessionCookie, createSessionCookie, isAuthenticated, timingSafeEqualStr } from "./auth.ts";
import { buildBootstrapPayload } from "./bootstrap.ts";
import {
  VALID_ARCHETYPES,
  VALID_AUDIENCES,
  VALID_PHASES,
  VALID_TIERS,
  autoClassifyKeyword,
  findExcludedNicheHits,
  parseJuguangCsv,
} from "./classifier.ts";

function nowIso(): string {
  return new Date().toISOString().slice(0, 19);
}

function jsonErr(message: string, status = 400): Response {
  return Response.json({ ok: false, error: message }, { status });
}

const FAN_SHARE_KEYS = [
  "impressions",
  "views",
  "cover_ctr_pct",
  "interaction_rate_pct",
  "likes",
  "comments",
  "saves",
  "citations",
  "shares",
  "avg_view_sec",
] as const;

function sanitizeFanShare(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const obj = raw as Record<string, unknown>;
  const out: Record<string, number> = {};
  for (const k of FAN_SHARE_KEYS) {
    const val = obj[k];
    if (val === undefined || val === null || val === "") continue;
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0) continue;
    if (k === "avg_view_sec") {
      out[k] = Math.round(num * 10) / 10;
    } else if (num <= 100) {
      out[k] = Math.round(num * 100) / 100;
    }
  }
  return out;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const isHttps = url.protocol === "https:";
    const startMs = Date.now();

    try {
      if (path === "/api/health" && request.method === "GET") {
        return Response.json({ ok: true, service: "daxi-xhs-ops", time: nowIso() });
      }

      if (path === "/api/auth/login" && request.method === "POST") {
        const body = await request.json<{ password?: string }>().catch(() => ({} as { password?: string }));
        const provided = (body.password || "").trim();
        if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
          return jsonErr("服务端尚未配置管理员密钥（ADMIN_PASSWORD / SESSION_SECRET）", 500);
        }
        if (!provided || !(await timingSafeEqualStr(provided, env.ADMIN_PASSWORD))) {
          console.log(JSON.stringify({ event: "auth_login_failed", path }));
          return jsonErr("密码不正确，请重试", 401);
        }
        const cookie = await createSessionCookie(env.SESSION_SECRET, isHttps);
        console.log(JSON.stringify({ event: "auth_login_ok", path }));
        return Response.json({ ok: true }, { headers: { "Set-Cookie": cookie } });
      }

      if (path === "/api/auth/logout" && request.method === "POST") {
        return Response.json({ ok: true }, { headers: { "Set-Cookie": clearSessionCookie(isHttps) } });
      }

      if (path === "/api/auth/me" && request.method === "GET") {
        const auth = await isAuthenticated(request, env);
        return Response.json({ authenticated: auth.ok, via: auth.via });
      }

      if (path.startsWith("/api/")) {
        const auth = await isAuthenticated(request, env);
        if (!auth.ok) {
          return jsonErr("未登录或凭证无效", 401);
        }

        // GET /api/bootstrap
        if (path === "/api/bootstrap" && request.method === "GET") {
          const payload = await buildBootstrapPayload(env.DB);
          console.log(JSON.stringify({ event: "bootstrap", via: auth.via, ms: Date.now() - startMs }));
          return Response.json(payload);
        }

        // PATCH /api/posts/:postId/status
        const postStatusMatch = path.match(/^\/api\/posts\/([^/]+)\/status$/);
        if (postStatusMatch && request.method === "PATCH") {
          const postId = decodeURIComponent(postStatusMatch[1]);
          const body = await request.json<{ publish_status?: string }>();
          const st = body.publish_status === "missed" ? "missed" : body.publish_status === "published" ? "published" : null;
          if (!st) return jsonErr("publish_status 仅支持 published 或 missed");
          const existing = await env.DB.prepare("SELECT post_id FROM posts WHERE post_id = ?").bind(postId).first();
          if (!existing) return jsonErr(`未找到帖子 ${postId}`, 404);
          await env.DB.prepare("UPDATE posts SET publish_status = ?, updated_at = ? WHERE post_id = ?")
            .bind(st, nowIso(), postId)
            .run();
          console.log(JSON.stringify({ event: "post_status_updated", postId, publish_status: st, via: auth.via }));
          return Response.json({ ok: true, post_id: postId, publish_status: st });
        }

        // PATCH /api/posts/:postId/metrics
        const postMetricsMatch = path.match(/^\/api\/posts\/([^/]+)\/metrics$/);
        if (postMetricsMatch && request.method === "PATCH") {
          const postId = decodeURIComponent(postMetricsMatch[1]);
          const body = await request.json<{
            impressions?: number;
            views?: number;
            cover_ctr_pct?: number;
            interaction_rate_pct?: number;
            likes?: number;
            comments?: number;
            saves?: number;
            shares?: number;
            citations?: number;
            avg_view_sec?: number;
            new_followers?: number;
            dm_leads?: number;
            wechat_adds?: number;
            signed_deals?: number;
            ad_boost_candidate?: string;
            fan_share?: Record<string, unknown>;
          }>();
          const existing = await env.DB.prepare("SELECT post_id, publish_status FROM posts WHERE post_id = ?")
            .bind(postId)
            .first<{ post_id: string; publish_status: string }>();
          if (!existing) return jsonErr(`未找到帖子 ${postId}`, 404);

          const impressions = Math.max(0, Number(body.impressions ?? 0));
          const views = Math.max(0, Number(body.views ?? 0));
          const likes = Math.max(0, Number(body.likes ?? 0));
          const comments = Math.max(0, Number(body.comments ?? 0));
          const saves = Math.max(0, Number(body.saves ?? 0));
          const shares = Math.max(0, Number(body.shares ?? 0));
          const citations = Math.max(0, Number(body.citations ?? 0));
          const avg_view_sec = Math.max(0, Math.round(Number(body.avg_view_sec ?? 0) * 10) / 10);
          const new_followers = Math.max(0, Number(body.new_followers ?? 0));
          const dm_leads = Math.max(0, Number(body.dm_leads ?? 0));
          const wechat_adds = Math.max(0, Number(body.wechat_adds ?? 0));
          const signed_deals = Math.max(0, Number(body.signed_deals ?? 0));
          const hasExplicitCtr = body.cover_ctr_pct !== undefined && body.cover_ctr_pct !== null && Number.isFinite(Number(body.cover_ctr_pct)) && Number(body.cover_ctr_pct) >= 0;
          const ctr = hasExplicitCtr
            ? Math.round(Number(body.cover_ctr_pct) * 100) / 100
            : (impressions > 0 ? Math.round((10000 * views) / impressions) / 100 : 0);
          const hasExplicitIr = body.interaction_rate_pct !== undefined && body.interaction_rate_pct !== null && Number.isFinite(Number(body.interaction_rate_pct)) && Number(body.interaction_rate_pct) >= 0;
          const interaction_rate_pct = hasExplicitIr
            ? Math.round(Number(body.interaction_rate_pct) * 100) / 100
            : (views > 0 ? Math.round((10000 * (likes + comments + saves + shares + citations)) / views) / 100 : 0);
          const fanShareJson = body.fan_share !== undefined ? JSON.stringify(sanitizeFanShare(body.fan_share)) : null;
          const nextStatus = impressions > 0 ? "published" : existing.publish_status;

          await env.DB.prepare(
            `UPDATE posts SET
               impressions = ?, views = ?, cover_ctr_pct = ?, interaction_rate_pct = ?,
               likes = ?, comments = ?, saves = ?, shares = ?, citations = ?,
               avg_view_sec = ?, new_followers = ?,
               dm_leads = ?, wechat_adds = ?, signed_deals = ?,
               fan_share_json = COALESCE(?, fan_share_json),
               ad_boost_candidate = COALESCE(?, ad_boost_candidate),
               publish_status = ?, updated_at = ?
             WHERE post_id = ?`
          )
            .bind(
              impressions, views, ctr, interaction_rate_pct,
              likes, comments, saves, shares, citations,
              avg_view_sec, new_followers,
              dm_leads, wechat_adds, signed_deals,
              fanShareJson,
              body.ad_boost_candidate ?? null,
              nextStatus, nowIso(), postId
            )
            .run();
          console.log(JSON.stringify({ event: "post_metrics_updated", postId, impressions, views, ctr, interaction_rate_pct, via: auth.via }));
          return Response.json({ ok: true, post_id: postId, cover_ctr_pct: ctr, interaction_rate_pct, publish_status: nextStatus });
        }

        // POST /api/posts (AI pushes newly generated post)
        if (path === "/api/posts" && request.method === "POST") {
          const b = await request.json<Record<string, unknown>>();
          const postId = String(b.post_id || "").trim();
          const pubDate = String(b.publish_date || "").trim();
          const title = String(b.cover_title || "").trim();
          if (!postId || !pubDate || !title) return jsonErr("缺少必填字段 post_id / publish_date / cover_title");
          const st = b.publish_status === "published" ? "published" : "missed";
          await env.DB.prepare(
               `INSERT INTO posts (
               post_id, publish_date, track, publish_status, account, ab_sprint, ab_pair_id, variant,
               cluster_focus, cover_title, archetype, source_track, cluster_id, primary_keyword,
               regions_json, segment, search_phase, audience_group, commercial_tier,
               impressions, views, cover_ctr_pct, interaction_rate_pct, likes, comments, saves, shares, citations,
               avg_view_sec, new_followers, dm_leads, wechat_adds, signed_deals,
               fan_share_json, ad_boost_candidate, status_and_diagnosis, updated_at
             ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
             ON CONFLICT(post_id) DO UPDATE SET
               publish_date=excluded.publish_date, track=excluded.track, cover_title=excluded.cover_title,
               archetype=excluded.archetype, cluster_id=excluded.cluster_id, primary_keyword=excluded.primary_keyword,
               regions_json=excluded.regions_json, segment=excluded.segment, search_phase=excluded.search_phase,
               audience_group=excluded.audience_group, commercial_tier=excluded.commercial_tier,
               updated_at=excluded.updated_at`
          )
            .bind(
              postId, pubDate, String(b.track || "01"), st, String(b.account || "daxi_main"),
              String(b.ab_sprint || ""), String(b.ab_pair_id || ""), String(b.variant || ""),
              String(b.cluster_focus || ""), title, String(b.archetype || "tool_list"),
              String(b.source_track || "evergreen"), String(b.cluster_id || ""), String(b.primary_keyword || ""),
              JSON.stringify(Array.isArray(b.regions) ? b.regions : []), String(b.segment || ""),
              String(b.search_phase || "P2_selection"), String(b.audience_group || "m_pragmatic_gpa"),
              String(b.commercial_tier || "tier_a_cash_cow"),
              Number(b.impressions || 0), Number(b.views || 0), Number(b.cover_ctr_pct || 0),
              Number(b.interaction_rate_pct || 0), Number(b.likes || 0), Number(b.comments || 0),
              Number(b.saves || 0), Number(b.shares || 0), Number(b.citations || 0),
              Number(b.avg_view_sec || 0), Number(b.new_followers || 0),
              Number(b.dm_leads || 0), Number(b.wechat_adds || 0), Number(b.signed_deals || 0),
              JSON.stringify(sanitizeFanShare(b.fan_share)),
              String(b.ad_boost_candidate || ""), String(b.status_and_diagnosis || ""), nowIso()
            )
            .run();
          return Response.json({ ok: true, post_id: postId, publish_status: st });
        }

        // POST /api/topics
        if (path === "/api/topics" && request.method === "POST") {
          const b = await request.json<Record<string, unknown>>();
          const id = String(b.id || "").trim();
          const track = b.track === "02" ? "02" : "01";
          const title = String(b.title_draft || "").trim();
          const archetype = String(b.archetype || "tool_list");
          const tier = String(b.commercial_tier || "tier_a_cash_cow");
          const phase = String(b.search_phase || "P2_selection");
          const audience = String(b.audience_group || "m_pragmatic_gpa");
          const regions = Array.isArray(b.regions) ? b.regions.map(String).filter(Boolean) : [];
          const seasonMonths = Array.isArray(b.season_months) ? b.season_months.map(Number).filter((m) => m >= 1 && m <= 12) : [12, 1, 2];
          const primaryKw = String(b.primary_keyword || "").trim();
          const hook = String(b.angle_hook || "").trim();
          const segment = String(b.segment || "custom_segment").trim();
          const clusterId = String(b.cluster_id || "").trim();

          if (!id || !title) return jsonErr("选题编号与标题不能为空");
          if ([...title].length > 20 || !title.includes("｜") || title.includes("#") || title.includes("＃")) {
            return jsonErr("标题须 ≤20 字、包含全角｜且不能带 #");
          }
          if (!VALID_ARCHETYPES.has(archetype)) return jsonErr("无效体裁");
          if (!VALID_TIERS.has(tier)) return jsonErr("无效利润梯队");
          if (!VALID_PHASES.has(phase)) return jsonErr("无效搜索阶段");
          if (!VALID_AUDIENCES.has(audience)) return jsonErr("无效目标人群");
          if (!regions.length) return jsonErr("至少填 1 个地区");

          const cfgRow = await env.DB.prepare("SELECT value_json FROM app_config WHERE key = 'config'").first<{ value_json: string }>();
          const cfg = cfgRow ? (JSON.parse(cfgRow.value_json) as { excluded_niches?: Record<string, string[]> }) : {};
          const hits = findExcludedNicheHits(`${title} ${primaryKw} ${hook}`, cfg.excluded_niches || {});
          if (hits.length) {
            return jsonErr(`命中排除赛道（${hits[0][0]} · ${hits[0][1]}），已拒绝入库`);
          }

          await env.DB.prepare(
            `INSERT INTO topics (
               id, track, archetype, title_draft, regions_json, segment, season_months_json,
               source, status, ttl_date, cooldown_days, angle_hook, linked_radar_dates_json,
               consumed_by, consumed_date, planned_date, cluster_id, commercial_tier,
               search_phase, audience_group, primary_keyword, secondary_keywords_json,
               traffic_type, evidence_tier, explore_or_exploit, recyclable, parent_post_id,
               benchmark_ref, updated_at
             ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
             ON CONFLICT(id) DO UPDATE SET
               title_draft=excluded.title_draft, regions_json=excluded.regions_json,
               season_months_json=excluded.season_months_json, angle_hook=excluded.angle_hook,
               commercial_tier=excluded.commercial_tier, search_phase=excluded.search_phase,
               audience_group=excluded.audience_group, primary_keyword=excluded.primary_keyword,
               cluster_id=excluded.cluster_id, updated_at=excluded.updated_at`
          )
            .bind(
              id, track, archetype, title, JSON.stringify(regions), segment, JSON.stringify(seasonMonths),
              String(b.source || "evergreen"), String(b.status || "backlog"), b.ttl_date ? String(b.ttl_date) : null,
              Number(b.cooldown_days ?? 120), hook, JSON.stringify(Array.isArray(b.linked_radar_dates) ? b.linked_radar_dates : []),
              null, null, null, clusterId, tier, phase, audience, primaryKw, "[]",
              "search_seo", String(b.evidence_tier || (primaryKw ? "juguang_verified" : "untested")),
              "exploit", 1, null, "", nowIso()
            )
            .run();
          const sourceInboxId = String(b.source_inbox_id || "").trim();
          if (sourceInboxId) {
            await env.DB.prepare("UPDATE inbox_items SET status = 'promoted', promoted_topic_id = ? WHERE id = ?")
              .bind(id, sourceInboxId)
              .run();
          }
          console.log(JSON.stringify({ event: "topic_upserted", id, via: auth.via }));
          return Response.json({ ok: true, id });
        }

        // PATCH /api/topics/:id/status
        const topicStatusMatch = path.match(/^\/api\/topics\/([^/]+)\/status$/);
        if (topicStatusMatch && request.method === "PATCH") {
          const tid = decodeURIComponent(topicStatusMatch[1]);
          const body = await request.json<{ status?: string; consumed_by?: string | null; consumed_date?: string | null }>();
          const st = String(body.status || "").trim();
          if (!["backlog", "queued", "pending_confirm", "consumed", "expired", "archived"].includes(st)) {
            return jsonErr("无效选题状态");
          }
          const existing = await env.DB.prepare("SELECT id FROM topics WHERE id = ?").bind(tid).first();
          if (!existing) return jsonErr(`未找到选题 ${tid}`, 404);
          const cDate = st === "consumed" ? (body.consumed_date || nowIso().slice(0, 10)) : null;
          const cBy = st === "consumed" ? (body.consumed_by || null) : null;
          await env.DB.prepare("UPDATE topics SET status = ?, consumed_by = ?, consumed_date = ?, updated_at = ? WHERE id = ?")
            .bind(st, cBy, cDate, nowIso(), tid)
            .run();
          return Response.json({ ok: true, id: tid, status: st });
        }

        // POST /api/inbox
        if (path === "/api/inbox" && request.method === "POST") {
          const b = await request.json<{ text?: string; source?: string; track?: string; url?: string; note?: string }>();
          const txt = (b.text || "").trim();
          if (!txt) return jsonErr("灵感内容不能为空");
          const existingIds = await env.DB.prepare("SELECT id FROM inbox_items").all<{ id: string }>();
          let maxN = 0;
          for (const row of existingIds.results) {
            const m = row.id.match(/^INB-(\d+)$/);
            if (m) maxN = Math.max(maxN, Number(m[1]));
          }
          const id = `INB-${String(maxN + 1).padStart(3, "0")}`;
          const source = ["comment", "dm", "low_follower_viral"].includes(b.source || "") ? String(b.source) : "comment";
          const track = b.track === "02" ? "02" : "01";
          await env.DB.prepare(
            "INSERT INTO inbox_items (id, created_at, source, track, text, url, note, status, promoted_topic_id) VALUES (?,?,?,?,?,?,?,?,?)"
          )
            .bind(id, nowIso().slice(0, 10), source, track, txt, String(b.url || ""), String(b.note || ""), "new", null)
            .run();
          console.log(JSON.stringify({ event: "inbox_created", id, via: auth.via }));
          return Response.json({ ok: true, id });
        }

        // POST /api/keywords/import
        if (path === "/api/keywords/import" && request.method === "POST") {
          const b = await request.json<{ csv_text?: string; track?: string }>();
          const csvText = (b.csv_text || "").trim();
          if (!csvText) return jsonErr("请上传非空聚光 CSV 内容");
          const parsed = parseJuguangCsv(csvText);
          if (!parsed.length) return jsonErr("未能识别聚光 CSV 表头或关键词列");

          const cfgRow = await env.DB.prepare("SELECT value_json FROM app_config WHERE key = 'config'").first<{ value_json: string }>();
          const cfg = cfgRow ? (JSON.parse(cfgRow.value_json) as { excluded_niches?: Record<string, string[]> }) : {};
          const excluded = cfg.excluded_niches || {};

          let imported = 0;
          const dropped: Array<{ keyword: string; niche: string }> = [];
          const stmts: D1PreparedStatement[] = [];
          const ts = nowIso();
          for (const row of parsed) {
            const hits = findExcludedNicheHits(row.keyword, excluded);
            if (hits.length) {
              dropped.push({ keyword: row.keyword, niche: hits[0][0] });
              continue;
            }
            const cls = autoClassifyKeyword(row.keyword, b.track || "auto");
            stmts.push(
              env.DB.prepare(
                `INSERT INTO keyword_packs (
                   keyword, track, search_phase, audience_group, regions_json,
                   commercial_tier, cluster_id, monthly_search, competition, est_cpc, data_source, updated_at
                 ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
                 ON CONFLICT(keyword) DO UPDATE SET
                   monthly_search=excluded.monthly_search, competition=excluded.competition,
                   est_cpc=excluded.est_cpc, data_source='juguang_csv', updated_at=excluded.updated_at`
              ).bind(
                row.keyword, cls.track, cls.search_phase, cls.audience_group, JSON.stringify(cls.regions),
                cls.commercial_tier, cls.cluster_id, row.monthly_search, row.competition, row.est_cpc, "juguang_csv", ts
              )
            );
            imported++;
          }
          if (stmts.length) {
            await env.DB.batch(stmts);
          }
          console.log(JSON.stringify({ event: "keywords_imported", imported, dropped: dropped.length, via: auth.via }));
          return Response.json({ ok: true, imported, dropped: dropped.length, dropped_samples: dropped.slice(0, 10) });
        }

        // POST /api/radar
        if (path === "/api/radar" && request.method === "POST") {
          const b = await request.json<{
            date?: string;
            conclusion?: string;
            source?: string;
            s_items?: string[];
            a_items?: string[];
            b_items?: string[];
          }>();
          const dStr = (b.date || "").trim();
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dStr)) return jsonErr("无效雷达日期 (YYYY-MM-DD)");
          await env.DB.prepare(
            `INSERT INTO radar_logs (date, conclusion, source, s_items_json, a_items_json, b_items_json, updated_at)
             VALUES (?,?,?,?,?,?,?)
             ON CONFLICT(date) DO UPDATE SET
               conclusion=excluded.conclusion, source=excluded.source,
               s_items_json=excluded.s_items_json, a_items_json=excluded.a_items_json,
               b_items_json=excluded.b_items_json, updated_at=excluded.updated_at`
          )
            .bind(
              dStr,
              String(b.conclusion || ""),
              String(b.source || ""),
              JSON.stringify(b.s_items || []),
              JSON.stringify(b.a_items || []),
              JSON.stringify(b.b_items || []),
              nowIso()
            )
            .run();
          return Response.json({ ok: true, date: dStr });
        }

        return jsonErr("接口不存在", 404);
      }

      // Non-API routes are handled by Cloudflare Static Assets (via runWorkerFirst: ["/api/*"]);
      // fallback to ASSETS if any non-API route hits Worker directly.
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      return new Response("Not Found", { status: 404 });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(JSON.stringify({ event: "unhandled_error", path, error: msg }));
      ctx.waitUntil(Promise.resolve());
      return jsonErr("服务器内部错误", 500);
    }
  },
} satisfies ExportedHandler<Env>;
