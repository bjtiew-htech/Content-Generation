#!/usr/bin/env python3
"""
大熙教育 · Pro 选题池引擎（3-Layer Bounded 0-100 Scorer + 聚光导入 + 合集/VOC/爆款裂变 + 排期推演）

核心命令：
  validate         校验 config/topic_pool.json（规则、硬排除词、合集引用、9国标准）
  suggest          3 层透明打分（硬过滤 -> 组合配比 -> 0-100 四维评分）推荐 Top N
  plan             向后推演 N 天双赛道排期（输出 Tier A/B/C 与 40/35/25 纠偏前后对比）
  sync-dashboard   生成 tools/topics_catalog.js 供 tools/topics_dashboard.html 离线加载
  import-juguang   导入小红书聚光后台关键词规划 CSV（自动拦截艺术/PhD/低龄并分类 P1-P5）
  capture          快速沉淀评论区/私信/低粉爆文线索进入 inbox[]
  spawn-sequel     由高表现帖子一键裂变 Winner Sequel 衍生选题
  consume          标记选题已由某 post_id 消费并同步面板
  add / expire     新增或清理过期选题

用法：
  python3 scripts/topic_pool.py validate
  python3 scripts/topic_pool.py suggest [--date 2026-12-06] [--top 3] [--json]
  python3 scripts/topic_pool.py plan [--days 10] [--start 2026-12-07]
  python3 scripts/topic_pool.py sync-dashboard [--days 10]
  python3 scripts/topic_pool.py import-juguang path/to/juguang.csv [--dry-run]
"""
from __future__ import annotations

import argparse
import csv
import datetime
import json
import math
import os
import re
import sys

from common import DASHBOARD_ROOT, REPO_ROOT, SHARED_ROOT, XHS_ROOT, load_rules

POOL_PATH = os.path.join(XHS_ROOT, "config", "topic_pool.json")
MASTER_CSV = os.path.join(XHS_ROOT, "tracker", "posts_master.csv")
CALENDAR_JSON = os.path.join(SHARED_ROOT, "config", "admissions_calendar.json")
RADAR_LOG = os.path.join(SHARED_ROOT, "radar", "radar_log.md")
CATALOG_JS = os.path.join(DASHBOARD_ROOT, "ui", "topics_catalog.js")

CANONICAL_REGIONS = ["英国", "美国", "香港", "澳门", "新加坡", "澳大利亚", "加拿大", "新西兰", "马来西亚"]
VALID_ARCHETYPES = ("tool_list", "case_teardown", "buyer_truth")
VALID_SOURCES = ("evergreen", "radar_S", "radar_A_bundle", "metrics_followup")
VALID_STATUSES = ("backlog", "queued", "pending_confirm", "consumed", "expired", "archived")
VALID_TIERS = ("tier_a_cash_cow", "tier_b_prestige_halo", "tier_c_reach_trust")
VALID_PHASES = ("P1_feasibility", "P2_selection", "P3_agency_vet", "P4_execution", "P5_post_decision")
VALID_AUDIENCES = ("m_pragmatic_gpa", "m_kaoyan_rescue", "m_prestige_roi", "u_gaokao_parent", "u_intl_curriculum")
VALID_EVIDENCE = ("winner_sequel", "audience_asked", "competitor_hit", "juguang_verified", "radar_confirmed", "untested")


def load_pool() -> dict:
    with open(POOL_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def save_pool(data: dict) -> None:
    with open(POOL_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def find_excluded_niche_hits(text: str, pool: dict) -> list[tuple[str, str]]:
    hits: list[tuple[str, str]] = []
    lower_text = (text or "").lower()
    for niche_key, kws in (pool.get("excluded_niches") or {}).items():
        for kw in kws:
            if kw.lower() in lower_text:
                hits.append((niche_key, kw))
    return hits


def quarter_key_for_month(month: int) -> str:
    if month in (9, 10, 11):
        return "Sep_Oct_Nov"
    if month in (12, 1, 2):
        return "Dec_Jan_Feb"
    if month in (3, 4, 5):
        return "Mar_Apr_May"
    return "Jun_Jul_Aug"


def _infer_track(row: dict) -> str:
    pid = row.get("post_id", "")
    title = row.get("cover_title", "")
    cluster = row.get("cluster_focus", "")
    if "本申硕" in title or "Masters" in cluster:
        return "01"
    if "高申本" in title or "Undergrad" in cluster or pid.startswith(("261018", "261019", "261020", "261021")):
        return "02"
    return "01" if pid.endswith("-01") else "02"


def _infer_regions_from_text(text: str) -> list[str]:
    blob = (text or "").replace("_", " ")
    regions: list[str] = []

    def add(r: str) -> None:
        if r not in regions:
            regions.append(r)

    if re.search(r"\bUK\b|英国|英硕|英本|英校|英港|英澳", blob):
        add("英国")
    if re.search(r"\bUS\b|美国|美本|美研|美硕|加州|澳美", blob):
        add("美国")
    if re.search(r"\bHK\b|香港|港校|港硕|港本|港前三|英港|港澳", blob):
        add("香港")
    if re.search(r"\bMO\b|澳门|港澳", blob):
        add("澳门")
    if re.search(r"\bSG\b|新加坡|新二|新马", blob):
        add("新加坡")
    if re.search(r"\bAUS\b|澳洲|澳大利亚|澳八大|澳美|澳纽|英澳", blob):
        add("澳大利亚")
    if re.search(r"\bCA\b|加拿大|加硕|加本|多伦多|滑铁卢|UBC|麦吉尔", blob):
        add("加拿大")
    if re.search(r"\bNZ\b|新西兰|澳纽|马纽", blob):
        add("新西兰")
    if re.search(r"\bMY\b|大马|马来西亚|新马|马纽", blob):
        add("马来西亚")
    return regions


def load_history() -> list[dict]:
    if not os.path.exists(MASTER_CSV):
        return []
    out: list[dict] = []
    with open(MASTER_CSV, "r", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            pub = (row.get("publish_date") or "").strip()
            if not pub:
                continue
            arch = (row.get("archetype") or "").strip() or "tool_list"
            src = (row.get("source_track") or "").strip() or "evergreen"
            tier = (row.get("commercial_tier") or "").strip() or "tier_a_cash_cow"
            phase = (row.get("search_phase") or "").strip() or "P2_selection"
            tr = _infer_track(row)
            aud = (row.get("audience_group") or "").strip() or ("m_pragmatic_gpa" if tr == "01" else "u_gaokao_parent")
            out.append({
                "post_id": row.get("post_id", "").strip(),
                "publish_date": pub,
                "track": tr,
                "archetype": arch,
                "source_track": src,
                "commercial_tier": tier,
                "search_phase": phase,
                "audience_group": aud,
                "cluster_id": (row.get("cluster_id") or "").strip(),
                "primary_keyword": (row.get("primary_keyword") or "").strip(),
                "regions": _infer_regions_from_text(f"{row.get('cluster_focus', '')} {row.get('cover_title', '')}"),
                "segment": (row.get("cluster_focus") or "").strip().lower(),
                "ab_sprint": (row.get("ab_sprint") or "").strip(),
                "cover_title": (row.get("cover_title") or "").strip(),
                "impressions": int(row.get("impressions") or 0),
                "views": int(row.get("views") or 0),
                "cover_ctr_pct": float(row.get("cover_ctr_pct") or 0.0),
                "interaction_rate_pct": float(row.get("interaction_rate_pct") or 0.0),
                "likes": int(row.get("likes") or 0),
                "comments": int(row.get("comments") or 0),
                "saves": int(row.get("saves") or 0),
                "shares": int(row.get("shares") or 0),
                "citations": int(row.get("citations") or 0),
                "avg_view_sec": float(row.get("avg_view_sec") or 0.0),
                "new_followers": int(row.get("new_followers") or 0),
                "fan_share": (json.loads(row["fan_share_json"]) if (row.get("fan_share_json") or "").strip() else {}),
                "dm_leads": int(row.get("dm_leads") or 0),
                "wechat_adds": int(row.get("wechat_adds") or 0),
                "signed_deals": int(row.get("signed_deals") or 0),
                "ad_boost_candidate": (row.get("ad_boost_candidate") or "").strip(),
                "publish_status": "missed" if (row.get("publish_status") or "").strip().lower() == "missed" else "published",
            })
    out.sort(key=lambda r: (r["publish_date"], r["post_id"]))
    return out


def parse_radar_entries(pool: dict | None = None) -> list[dict]:
    if not os.path.exists(RADAR_LOG):
        return []
    text = open(RADAR_LOG, "r", encoding="utf-8").read()
    matches = list(re.finditer(r"(?m)^##\s*\[(\d{4}-\d{2}-\d{2})\][^\n]*$", text))
    topics = (pool or {}).get("topics") or []
    entries: list[dict] = []
    for idx, m in enumerate(matches):
        date_str = m.group(1)
        start = m.end()
        end = matches[idx + 1].start() if idx + 1 < len(matches) else len(text)
        block = text[start:end].strip()

        def extract_line(prefix: str) -> str:
            mm = re.search(rf"(?m)^-\s*\*\*{re.escape(prefix)}\*\*[：:]\s*(.+)$", block)
            return mm.group(1).strip() if mm else ""

        def extract_section(header_prefix: str) -> list[str]:
            pattern = rf"(?m)^-\s*\*\*{re.escape(header_prefix)}[^*]*\*\*[：:]\s*(.*)$"
            mm = re.search(pattern, block)
            if not mm:
                return []
            items: list[str] = []
            inline = mm.group(1).strip()
            if inline and not inline.startswith("无"):
                items.append(inline)
            tail = block[mm.end():]
            for line in tail.splitlines():
                if re.match(r"^-\s*\*\*", line):
                    break
                s = line.strip()
                if s.startswith("- "):
                    val = s[2:].strip()
                    if val and not val.startswith("无新增") and val != "无。":
                        items.append(val)
            return items

        linked = [
            {
                "id": t["id"],
                "track": t["track"],
                "title_draft": t["title_draft"],
                "status": t["status"],
                "source": t["source"],
            }
            for t in topics
            if date_str in (t.get("linked_radar_dates") or [])
        ]
        entries.append({
            "date": date_str,
            "conclusion": extract_line("结论"),
            "source": extract_line("情报来源"),
            "s_items": extract_section("S 级"),
            "a_items": extract_section("A 级"),
            "b_items": extract_section("B 级"),
            "linked_topics": linked,
        })
    return entries


def keyword_opportunity_15(kw_entry: dict | None) -> int:
    """Deterministic 0..15 keyword opportunity score (exact JS mirror in dashboard)."""
    if not kw_entry:
        return 5
    vol = float(kw_entry.get("monthly_search") or 0)
    cpc = float(kw_entry.get("est_cpc") or 0)
    comp = kw_entry.get("competition") or "mid"
    vol_pts = min(6.0, math.log10(max(vol, 10.0)) * 1.5)
    cpc_pts = min(6.0, cpc * 0.9)
    comp_bonus = {"low": 3.0, "mid": 1.5, "high": 0.0}.get(comp, 1.5)
    return int(round(min(15.0, vol_pts + cpc_pts + comp_bonus)))


def _trailing_mix(track_history: list[dict], target_date: datetime.date, window: int, pool: dict) -> dict:
    eligible = [
        p for p in track_history
        if datetime.date.fromisoformat(p["publish_date"]) <= target_date
    ]
    recent = eligible[-window:] if window > 0 else eligible
    n = len(recent)

    arch_targets = pool["archetype_targets"]
    arch_counts = {k: 0 for k in VALID_ARCHETYPES}
    tier_targets = {k: float(v["target"]) for k, v in pool["commercial_tiers"].items()}
    tier_counts = {k: 0 for k in VALID_TIERS}
    exploit_count = 0
    seo_count = 0

    for p in recent:
        if p.get("archetype") in arch_counts:
            arch_counts[p["archetype"]] += 1
        if p.get("commercial_tier") in tier_counts:
            tier_counts[p["commercial_tier"]] += 1
        if p.get("source_track") in ("evergreen", "metrics_followup"):
            exploit_count += 1
        if p.get("search_phase") in ("P2_selection", "P3_agency_vet", "P4_execution", "P5_post_decision"):
            seo_count += 1

    arch_shares = {k: (round(arch_counts[k] / n, 4) if n else arch_targets[k]) for k in VALID_ARCHETYPES}
    arch_deficits = {k: round(arch_targets[k] - arch_shares[k], 4) for k in VALID_ARCHETYPES}
    tier_shares = {k: (round(tier_counts[k] / n, 4) if n else tier_targets[k]) for k in VALID_TIERS}
    tier_deficits = {k: round(tier_targets[k] - tier_shares[k], 4) for k in VALID_TIERS}
    exploit_share = round(exploit_count / n, 4) if n else float(pool.get("exploit_target", 0.70))
    seo_share = round(seo_count / n, 4) if n else float(pool.get("search_seo_target", 0.65))

    return {
        "window_size": n,
        "archetype": {"counts": arch_counts, "shares": arch_shares, "targets": arch_targets, "deficits": arch_deficits},
        "commercial_tier": {"counts": tier_counts, "shares": tier_shares, "targets": tier_targets, "deficits": tier_deficits},
        "exploit_share": exploit_share,
        "exploit_target": float(pool.get("exploit_target", 0.70)),
        "seo_share": seo_share,
        "seo_target": float(pool.get("search_seo_target", 0.65)),
    }


def score_topic(
    topic: dict,
    target_date: datetime.date,
    track_history: list[dict],
    pool: dict,
    kw_by_phrase: dict[str, dict] | None = None,
    cluster_by_id: dict[str, dict] | None = None,
    mix_snapshot: dict | None = None,
    cluster_counts: dict[str, int] | None = None,
) -> dict:
    """3-Layer Pro Decision Engine: Hard Gates -> Portfolio Blueprint -> Bounded 0..100 Score."""
    weights = pool["scoring_weights"]
    status = topic.get("status", "backlog")
    source = topic.get("source", "evergreen")
    ttl_str = topic.get("ttl_date")
    collision_days = int(weights.get("collision_window_days", 14))

    if kw_by_phrase is None:
        kw_by_phrase = {k["keyword"]: k for k in pool.get("keyword_packs") or []}
    if cluster_by_id is None:
        cluster_by_id = {c["id"]: c for c in pool.get("clusters") or []}
    if mix_snapshot is None:
        mix_snapshot = _trailing_mix(track_history, target_date, int(weights.get("trailing_window_posts", 10)), pool)

    # Layer 1: Hard Gates
    filter_reason: str | None = None
    niche_hits = find_excluded_niche_hits(f"{topic.get('title_draft', '')} {topic.get('angle_hook', '')} {topic.get('primary_keyword', '')}", pool)
    if niche_hits:
        filter_reason = f"excluded_niche:{niche_hits[0][0]}"
    elif status == "archived":
        filter_reason = "archived"
    elif status == "expired":
        filter_reason = "expired_ttl"
    elif ttl_str:
        try:
            if target_date > datetime.date.fromisoformat(ttl_str):
                filter_reason = "expired_ttl"
        except ValueError:
            pass

    if filter_reason is None and (status == "consumed" or topic.get("consumed_by")):
        cdate_str = topic.get("consumed_date")
        if topic.get("recyclable") and cdate_str:
            try:
                days_since = (target_date - datetime.date.fromisoformat(cdate_str)).days
                if days_since < int(topic.get("cooldown_days", 120)):
                    filter_reason = "consumed"
            except ValueError:
                filter_reason = "consumed"
        else:
            filter_reason = "consumed"

    seg = (topic.get("segment") or "").strip().lower()
    colliding_post = None
    for p in track_history:
        pdate = datetime.date.fromisoformat(p["publish_date"])
        diff = (target_date - pdate).days
        if 0 <= diff < collision_days and seg and p.get("segment") == seg:
            colliding_post = (p["post_id"], diff)
            break
    if filter_reason is None and colliding_post is not None:
        filter_reason = f"segment_collision:{colliding_post[0]}"

    # Layer 3: Bounded 4-Pillar 0..100 Score
    # Pillar 1: Demand & Evidence (0..35)
    ev_tier = topic.get("evidence_tier") or "untested"
    ev_pts = int((weights.get("evidence_scores") or {}).get(ev_tier, 5))
    pk = topic.get("primary_keyword") or ""
    kw_entry = kw_by_phrase.get(pk)
    kw_pts = keyword_opportunity_15(kw_entry)
    p1_pts = min(35, ev_pts + kw_pts)
    kw_note = (
        f"词包「{pk}」(搜{kw_entry['monthly_search']}/CPC¥{kw_entry['est_cpc']}/{kw_entry['competition']}) +{kw_pts}"
        if kw_entry else f"未入词包基准分 +{kw_pts}"
    )
    p1_detail = f"证据等级({ev_tier}) +{ev_pts}；{kw_note}"

    # Pillar 2: Phase × Seasonality & Radar Urgency (0..30)
    qkey = quarter_key_for_month(target_date.month)
    phase = topic.get("search_phase") or "P2_selection"
    phase_map = (pool.get("phase_weights_by_quarter") or {}).get(qkey) or {}
    phase_pts = min(int(weights.get("phase_max", 12)), int(phase_map.get(phase, 8)))

    m = target_date.month
    next_m = 1 if m == 12 else m + 1
    season_months = topic.get("season_months") or []
    if m in season_months:
        season_pts = int(weights.get("in_season_pts", 8))
        s_note = f"命中{m}月旺季 +{season_pts}"
    elif next_m in season_months:
        season_pts = int(weights.get("adjacent_season_pts", 4))
        s_note = f"临近{next_m}月旺季 +{season_pts}"
    else:
        season_pts = int(weights.get("off_season_pts", 1))
        s_note = f"非主季 +{season_pts}"

    urg_pts = 0
    u_parts = []
    if source == "radar_S" and status in ("pending_confirm", "queued", "backlog"):
        pts = int(weights.get("radar_S_pts", 10))
        urg_pts += pts
        u_parts.append(f"S级插队 +{pts}")
    elif source == "radar_A_bundle":
        pts = int(weights.get("radar_A_bundle_pts", 6))
        urg_pts += pts
        u_parts.append(f"雷达A级聚簇 +{pts}")
    if status == "queued":
        pts = int(weights.get("queued_pin_pts", 4))
        urg_pts += pts
        u_parts.append(f"queued置顶 +{pts}")
    urg_pts = min(int(weights.get("urgency_max", 10)), urg_pts)
    p2_pts = min(30, phase_pts + season_pts + urg_pts)
    p2_detail = f"{qkey}搜索阶段({phase}) +{phase_pts}；{s_note}" + (f"；{'+'.join(u_parts)}" if u_parts else "")

    # Pillar 3: Commercial Tier, Region Tier & Cluster Fit (0..20)
    tier = topic.get("commercial_tier") or "tier_a_cash_cow"
    tier_base = int((weights.get("tier_base") or {}).get(tier, 5))
    tier_def = mix_snapshot["commercial_tier"]["deficits"].get(tier, 0.0)
    tier_pts = min(
        int(weights.get("tier_max", 10)),
        tier_base + int(round(max(0.0, tier_def) * float(weights.get("tier_deficit_scale", 12)))),
    )
    t1_set = set((pool.get("region_tiers") or {}).get("tier_1") or [])
    is_t1 = any(r in t1_set for r in (topic.get("regions") or []))
    reg_tier_pts = int(weights.get("region_t1_pts", 5)) if is_t1 else int(weights.get("region_t2_pts", 3))

    cid = topic.get("cluster_id") or ""
    cl = cluster_by_id.get(cid)
    cl_used = (cluster_counts or {}).get(cid, 0)
    if cl and cl_used < int(cl.get("target_spokes", 5)):
        cl_pts = int(weights.get("cluster_gap_pts", 3))
        cl_note = f"合集{cid}缺口({cl_used}/{cl['target_spokes']}) +{cl_pts}"
    else:
        cl_pts = 1
        cl_note = f"合集{cid or '-'}已饱和 +1"

    exp_mode = topic.get("explore_or_exploit") or "exploit"
    exp_def = mix_snapshot["exploit_target"] - mix_snapshot["exploit_share"]
    exp_pts = int(weights.get("exploit_fit_pts", 2)) if ((exp_def > 0 and exp_mode == "exploit") or (exp_def <= 0 and exp_mode == "explore")) else 0
    p3_pts = min(20, tier_pts + reg_tier_pts + cl_pts + exp_pts)
    p3_detail = f"{tier}(差值{tier_def*100:+.0f}%) +{tier_pts}；{'核心T1地区' if is_t1 else '长尾T2地区'} +{reg_tier_pts}；{cl_note}"

    # Pillar 4: Rule 10 Archetype Balance & Light Anti-Fatigue (0..15)
    arch = topic["archetype"]
    arch_def = mix_snapshot["archetype"]["deficits"].get(arch, 0.0)
    arch_pts = min(
        int(weights.get("archetype_max", 9)),
        int(weights.get("archetype_base", 5)) + int(round(max(0.0, arch_def) * float(weights.get("archetype_deficit_scale", 12)))),
    )

    last_reg: tuple[str, int, str] | None = None
    for reg in topic.get("regions") or []:
        for p in track_history:
            if reg in (p.get("regions") or []):
                pdate = datetime.date.fromisoformat(p["publish_date"])
                diff = (target_date - pdate).days
                if diff >= 0 and (last_reg is None or diff < last_reg[1]):
                    last_reg = (reg, diff, p["post_id"])

    if last_reg is None or last_reg[1] >= 5:
        anti_pts = int(weights.get("region_fresh_5d_pts", 6))
        anti_note = f"同赛道近5天无重复地区 +{anti_pts}" if last_reg is None else f"{last_reg[0]}距{last_reg[2]}已{last_reg[1]}天 +{anti_pts}"
    elif last_reg[1] >= 3:
        anti_pts = int(weights.get("region_fresh_3d_pts", 3))
        anti_note = f"{last_reg[0]} {last_reg[1]}天前发过(轻冷却) +{anti_pts}"
    else:
        anti_pts = int(weights.get("region_fresh_2d_pts", 0))
        anti_note = f"{last_reg[0]} {last_reg[1]}天前刚发过(防连发) +{anti_pts}"

    p4_pts = min(15, arch_pts + anti_pts)
    p4_detail = f"规则10({arch}差值{arch_def*100:+.0f}%) +{arch_pts}；{anti_note}"

    components = [
        {"key": "demand_evidence", "label": "需求词包与证据(35)", "max": 35, "points": p1_pts, "detail": p1_detail},
        {"key": "phase_season_urgency", "label": "搜索阶段与旺季雷达(30)", "max": 30, "points": p2_pts, "detail": p2_detail},
        {"key": "commercial_cluster", "label": "商业梯队与合集(20)", "max": 20, "points": p3_pts, "detail": p3_detail},
        {"key": "style_antifatigue", "label": "40/35/25与防连发(15)", "max": 15, "points": p4_pts, "detail": p4_detail},
    ]
    total_score = max(0, min(100, sum(c["points"] for c in components)))

    return {
        "topic": topic,
        "id": topic["id"],
        "track": topic["track"],
        "eligible": filter_reason is None,
        "filter_reason": filter_reason,
        "total_score": total_score,
        "is_s_preempt": source == "radar_S" and status in ("pending_confirm", "queued"),
        "components": components,
    }


def _cluster_published_counts(history: list[dict]) -> dict[str, int]:
    counts: dict[str, int] = {}
    for p in history:
        cid = p.get("cluster_id") or ""
        if cid:
            counts[cid] = counts.get(cid, 0) + 1
    return counts


def rank_track(track: str, target_date: datetime.date, pool: dict, history: list[dict]) -> dict:
    track_history = [p for p in history if p["track"] == track]
    mix = _trailing_mix(track_history, target_date, int(pool["scoring_weights"].get("trailing_window_posts", 10)), pool)
    kw_map = {k["keyword"]: k for k in pool.get("keyword_packs") or []}
    cl_map = {c["id"]: c for c in pool.get("clusters") or []}
    cl_counts = _cluster_published_counts(history)

    scored = [
        score_topic(t, target_date, track_history, pool, kw_map, cl_map, mix, cl_counts)
        for t in pool["topics"]
        if t["track"] == track
    ]
    ranked = sorted([s for s in scored if s["eligible"]], key=lambda x: (-int(x["is_s_preempt"]), -x["total_score"], x["id"]))
    filtered = [s for s in scored if not s["eligible"]]
    return {
        "track": track,
        "target_date": target_date.isoformat(),
        "trailing_mix": mix,
        "ready_count": len(ranked),
        "ranked": ranked,
        "filtered": filtered,
    }


def simulate_forward_plan(start_date: datetime.date, days: int, pool: dict, history: list[dict]) -> dict:
    sim_history = list(history)
    used_ids: set[str] = set()
    schedule: list[dict] = []
    kw_map = {k["keyword"]: k for k in pool.get("keyword_packs") or []}
    cl_map = {c["id"]: c for c in pool.get("clusters") or []}
    win = int(pool["scoring_weights"].get("trailing_window_posts", 10))

    prev_day = start_date - datetime.timedelta(days=1)
    before_mix = {
        tr: _trailing_mix([p for p in history if p["track"] == tr], prev_day, win, pool)
        for tr in ("01", "02")
    }

    for offset in range(days):
        day_date = start_date + datetime.timedelta(days=offset)
        day_slots: dict[str, dict | None] = {}
        cl_counts = _cluster_published_counts(sim_history)
        for tr in ("01", "02"):
            tr_hist = [p for p in sim_history if p["track"] == tr]
            mix = _trailing_mix(tr_hist, day_date, win, pool)
            candidates = [
                score_topic(t, day_date, tr_hist, pool, kw_map, cl_map, mix, cl_counts)
                for t in pool["topics"]
                if t["track"] == tr and t["id"] not in used_ids
            ]
            eligible = sorted(
                [c for c in candidates if c["eligible"]],
                key=lambda x: (-int(x["is_s_preempt"]), -x["total_score"], x["id"]),
            )
            if not eligible:
                day_slots[tr] = None
                continue
            pick = eligible[0]
            t = pick["topic"]
            used_ids.add(t["id"])
            top_reasons = [c["detail"] for c in sorted(pick["components"], key=lambda x: -x["points"])[:2]]
            day_slots[tr] = {
                "topic_id": t["id"],
                "title_draft": t["title_draft"],
                "archetype": t["archetype"],
                "commercial_tier": t["commercial_tier"],
                "search_phase": t["search_phase"],
                "audience_group": t["audience_group"],
                "primary_keyword": t.get("primary_keyword", ""),
                "cluster_id": t.get("cluster_id", ""),
                "regions": t["regions"],
                "source": t["source"],
                "total_score": pick["total_score"],
                "components": pick["components"],
                "rationale": " ｜ ".join(top_reasons),
                "post_id_hint": f"{day_date.strftime('%y%m%d')}-{tr}",
            }
            sim_history.append({
                "post_id": f"{day_date.strftime('%y%m%d')}-{tr}",
                "publish_date": day_date.isoformat(),
                "track": tr,
                "archetype": t["archetype"],
                "source_track": t["source"],
                "commercial_tier": t["commercial_tier"],
                "search_phase": t["search_phase"],
                "audience_group": t["audience_group"],
                "cluster_id": t.get("cluster_id", ""),
                "primary_keyword": t.get("primary_keyword", ""),
                "regions": t["regions"],
                "segment": t["segment"],
            })
        schedule.append({
            "date": day_date.isoformat(),
            "weekday": ["周一", "周二", "周三", "周四", "周五", "周六", "周日"][day_date.weekday()],
            "slots": day_slots,
        })

    end_date = start_date + datetime.timedelta(days=max(days - 1, 0))
    after_mix = {
        tr: _trailing_mix([p for p in sim_history if p["track"] == tr], end_date, win, pool)
        for tr in ("01", "02")
    }
    return {
        "start_date": start_date.isoformat(),
        "days": days,
        "schedule": schedule,
        "before_mix": before_mix,
        "after_mix": after_mix,
    }


def build_coverage_matrices(pool: dict, history: list[dict]) -> dict:
    ready_topics = [
        t for t in pool["topics"]
        if t.get("status") not in ("consumed", "expired", "archived") and not t.get("consumed_by")
    ]
    used_kws = {t.get("primary_keyword") for t in pool["topics"] if t.get("primary_keyword")}

    # 1. Region x Commercial Tier
    region_tier: dict[str, dict] = {}
    for scope in ("all", "01", "02"):
        grid = {reg: {tier: {"published": 0, "ready": 0} for tier in VALID_TIERS} for reg in CANONICAL_REGIONS}
        for p in history:
            if scope != "all" and p["track"] != scope:
                continue
            tier = p["commercial_tier"] if p["commercial_tier"] in VALID_TIERS else "tier_a_cash_cow"
            for reg in p["regions"]:
                if reg in grid:
                    grid[reg][tier]["published"] += 1
        for t in ready_topics:
            if scope != "all" and t["track"] != scope:
                continue
            tier = t["commercial_tier"]
            for reg in t.get("regions") or []:
                if reg in grid:
                    grid[reg][tier]["ready"] += 1
        region_tier[scope] = grid

    # 2. 5 Search Phases x 5 Audience Groups
    phase_audience = {
        ph: {aud: {"published": 0, "ready": 0, "keywords": 0} for aud in VALID_AUDIENCES}
        for ph in VALID_PHASES
    }
    for p in history:
        ph, aud = p.get("search_phase"), p.get("audience_group")
        if ph in phase_audience and aud in phase_audience[ph]:
            phase_audience[ph][aud]["published"] += 1
    for t in ready_topics:
        ph, aud = t.get("search_phase"), t.get("audience_group")
        if ph in phase_audience and aud in phase_audience[ph]:
            phase_audience[ph][aud]["ready"] += 1
    for kw in pool.get("keyword_packs") or []:
        ph, aud = kw.get("search_phase"), kw.get("audience_group")
        if ph in phase_audience and aud in phase_audience[ph]:
            phase_audience[ph][aud]["keywords"] += 1

    # 3. Cluster (合集) Rollup
    cluster_rollup = []
    for cl in pool.get("clusters") or []:
        cid = cl["id"]
        pub_posts = [p for p in history if p.get("cluster_id") == cid]
        r_topics = [t for t in ready_topics if t.get("cluster_id") == cid]
        cluster_rollup.append({
            **cl,
            "published_spokes": len(pub_posts),
            "ready_spokes": len(r_topics),
            "total_impressions": sum(p["impressions"] for p in pub_posts),
            "total_dm_leads": sum(p["dm_leads"] for p in pub_posts),
            "total_signed_deals": sum(p["signed_deals"] for p in pub_posts),
        })

    # 4. Keyword Packs Enriched
    enriched_kws = []
    for kw in pool.get("keyword_packs") or []:
        opp_15 = keyword_opportunity_15(kw)
        enriched_kws.append({
            **kw,
            "opp_15": opp_15,
            "opp_100": int(round(opp_15 / 15 * 100)),
            "covered": kw["keyword"] in used_kws,
        })
    enriched_kws.sort(key=lambda x: (-x["opp_100"], -int(x.get("monthly_search") or 0)))

    # 5. 12-Month Seasonality
    months = []
    for m in range(1, 13):
        c01 = sum(1 for t in ready_topics if t["track"] == "01" and m in (t.get("season_months") or []))
        c02 = sum(1 for t in ready_topics if t["track"] == "02" and m in (t.get("season_months") or []))
        months.append({"month": m, "track_01": c01, "track_02": c02, "total": c01 + c02})

    return {
        "regions": CANONICAL_REGIONS,
        "region_tier": region_tier,
        "phase_audience": phase_audience,
        "cluster_rollup": cluster_rollup,
        "keyword_packs": enriched_kws,
        "seasonality": months,
    }


def sync_dashboard_catalog(days: int = 10, ref_date: datetime.date | None = None) -> str:
    pool = load_pool()
    history = load_history()
    today = ref_date or datetime.date.today()
    if history:
        latest_hist = max(datetime.date.fromisoformat(p["publish_date"]) for p in history)
        if today < latest_hist:
            today = latest_hist

    calendar_data = {}
    if os.path.exists(CALENDAR_JSON):
        calendar_data = json.load(open(CALENDAR_JSON, "r", encoding="utf-8"))

    scored_today = {
        "01": rank_track("01", today, pool, history),
        "02": rank_track("02", today, pool, history),
    }
    forward_plan = simulate_forward_plan(today + datetime.timedelta(days=1), days, pool, history)
    matrices = build_coverage_matrices(pool, history)
    radar_entries = parse_radar_entries(pool)

    payload = {
        "generated_at": datetime.datetime.now().isoformat(timespec="seconds"),
        "reference_date": today.isoformat(),
        "config": {
            "excluded_niches": pool["excluded_niches"],
            "commercial_tiers": pool["commercial_tiers"],
            "search_phases": pool["search_phases"],
            "phase_weights_by_quarter": pool["phase_weights_by_quarter"],
            "audience_groups": pool["audience_groups"],
            "region_tiers": pool["region_tiers"],
            "archetype_targets": pool["archetype_targets"],
            "archetype_labels": pool["archetype_labels"],
            "exploit_target": pool.get("exploit_target", 0.70),
            "search_seo_target": pool.get("search_seo_target", 0.65),
            "scoring_weights": pool["scoring_weights"],
        },
        "clusters": pool.get("clusters") or [],
        "keyword_packs": matrices["keyword_packs"],
        "topics": pool["topics"],
        "inbox": pool.get("inbox") or [],
        "history": history,
        "admissions_calendar": calendar_data,
        "radar_entries": radar_entries,
        "scored_today": scored_today,
        "forward_plan": forward_plan,
        "coverage_matrix": {
            "regions": matrices["regions"],
            "region_tier": matrices["region_tier"],
            "phase_audience": matrices["phase_audience"],
            "cluster_rollup": matrices["cluster_rollup"],
            "seasonality": matrices["seasonality"],
        },
    }
    with open(CATALOG_JS, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/topic_pool.py (sync_dashboard_catalog)\n")
        f.write("window.DAXI_TOPICS_DATA = ")
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write(";\n")
    return CATALOG_JS


def format_mobile_suggestions(target_date: datetime.date | None = None, top_n: int = 2) -> str:
    pool = load_pool()
    history = load_history()
    today = target_date or datetime.date.today()
    phases = pool.get("search_phases") or {}
    tiers = pool.get("commercial_tiers") or {}
    lines = [
        f"候选选题池建议（{today.isoformat()} · 0-100分 商业梯度×搜索阶段）",
        "-" * 34,
    ]
    for tr, tr_name in (("01", "12:30 本申硕 -01"), ("02", "20:00 高申本 -02")):
        res = rank_track(tr, today, pool, history)
        lines.append(f"【{tr_name}】（可用 {res['ready_count']} 条）")
        for idx, item in enumerate(res["ranked"][:top_n], 1):
            t = item["topic"]
            ph_short = phases.get(t["search_phase"], t["search_phase"]).split()[0]
            tier_short = (tiers.get(t["commercial_tier"]) or {}).get("label", t["commercial_tier"]).split("·")[0].strip()
            regs = "+".join(t["regions"])
            lines.append(f"  {idx}. [{t['id']}] {t['title_draft']} ({item['total_score']}分 | {tier_short} | {ph_short} | {regs})")
        if not res["ranked"]:
            lines.append("  （当前无可用候选，请补充选题池）")
    return "\n".join(lines)


def _auto_classify_keyword(kw: str, pool: dict, track_override: str = "auto") -> dict:
    regs = _infer_regions_from_text(kw) or ["英国"]
    if track_override in ("01", "02"):
        tr = track_override
    elif re.search(r"高考|高一|高二|高三|预科|国际大一|A-Level|IB|AP|OSSD|UCAS|美本|英本|澳本|港本|家长|本科", kw, re.I):
        tr = "02"
    else:
        tr = "01"

    if re.search(r"中介|机构|合同|退费|半DIY|全包|避坑|套路|靠谱", kw):
        phase = "P3_agency_vet"
    elif re.search(r"补申|考研后|被拒|ED|Defer|押金|工签|PSWV|485|IANG|续签|OPT|H1B", kw, re.I):
        phase = "P5_post_decision"
    elif re.search(r"文书|PS|UCAS|截止|独立招生|申请时间|无雅思|GRE|托福", kw, re.I):
        phase = "P4_execution"
    elif re.search(r"均分|分数线|直录|名单|清单|vs|对比|怎么选|八大|前50|排名|省提名", kw, re.I):
        phase = "P2_selection"
    else:
        phase = "P1_feasibility"

    if tr == "01":
        if re.search(r"考研|补申|全聚德", kw):
            aud = "m_kaoyan_rescue"
        elif re.search(r"港|新二|NUS|NTU|考公|落户|选调|前50|H1B", kw, re.I):
            aud = "m_prestige_roi"
        else:
            aud = "m_pragmatic_gpa"
    else:
        if re.search(r"A-Level|IB|AP|OSSD|UCAS|美本|国际班", kw, re.I):
            aud = "u_intl_curriculum"
        else:
            aud = "u_gaokao_parent"

    if phase == "P3_agency_vet" and re.search(r"合同|避坑|套路|红线", kw):
        tier = "tier_c_reach_trust"
    elif re.search(r"G5|牛剑|港前三|新二|NUS|NTU|美本前50|多伦多|UBC|滑铁卢", kw, re.I):
        tier = "tier_b_prestige_halo"
    else:
        tier = "tier_a_cash_cow"

    cl_id = ""
    for cl in pool.get("clusters") or []:
        if cl["track"] == tr and any(r in cl["regions"] for r in regs):
            cl_id = cl["id"]
            break
    if not cl_id:
        cl_id = next((c["id"] for c in pool.get("clusters") or [] if c["track"] == tr), "")

    return {
        "track": tr,
        "search_phase": phase,
        "audience_group": aud,
        "regions": regs[:2],
        "commercial_tier": tier,
        "cluster_id": cl_id,
    }


def _read_csv_flexible(path: str) -> list[dict]:
    for enc in ("utf-8-sig", "utf-8", "gb18030"):
        try:
            with open(path, "r", encoding=enc, newline="") as f:
                return list(csv.DictReader(f))
        except UnicodeDecodeError:
            continue
    raise ValueError(f"Unable to decode CSV {path} as utf-8/gb18030")


def import_juguang_csv(csv_path: str, track_override: str = "auto", dry_run: bool = False) -> dict:
    pool = load_pool()
    rows = _read_csv_flexible(csv_path)
    if not rows:
        return {"imported": 0, "updated": 0, "dropped_excluded": []}

    headers = list(rows[0].keys())

    def pick_col(candidates: tuple[str, ...]) -> str | None:
        for h in headers:
            hs = h.strip().lower()
            if any(c.lower() in hs for c in candidates):
                return h
        return None

    col_kw = pick_col(("关键词", "keyword", "搜索词"))
    col_vol = pick_col(("月均搜索", "月搜索", "搜索量", "搜索指数", "monthly_search"))
    col_comp = pick_col(("竞争", "competition"))
    col_cpc = pick_col(("出价", "cpc", "参考价"))
    if not col_kw:
        raise ValueError(f"Missing keyword column in {csv_path}. Found headers: {headers}")

    existing = {k["keyword"]: k for k in pool.get("keyword_packs") or []}
    dropped: list[tuple[str, str]] = []
    imported = 0
    updated = 0
    preview: list[dict] = []

    for row in rows:
        kw = (row.get(col_kw) or "").strip()
        if not kw:
            continue
        hits = find_excluded_niche_hits(kw, pool)
        if hits:
            dropped.append((kw, f"{hits[0][0]}:{hits[0][1]}"))
            continue

        raw_vol = re.sub(r"[^\d.]", "", str(row.get(col_vol) or "0")) if col_vol else "0"
        vol = int(float(raw_vol or 0))
        raw_cpc = re.sub(r"[^\d.]", "", str(row.get(col_cpc) or "0")) if col_cpc else "0"
        cpc = round(float(raw_cpc or 0), 2)
        raw_comp = (row.get(col_comp) or "mid").strip().lower() if col_comp else "mid"
        if any(x in raw_comp for x in ("高", "high", "激")):
            comp = "high"
        elif any(x in raw_comp for x in ("低", "low", "弱")):
            comp = "low"
        else:
            comp = "mid"

        cls = _auto_classify_keyword(kw, pool, track_override)
        entry = {
            "keyword": kw,
            **cls,
            "monthly_search": vol,
            "competition": comp,
            "est_cpc": cpc,
            "data_source": "juguang_csv",
        }
        preview.append(entry)
        if kw in existing:
            existing[kw].update(entry)
            updated += 1
        else:
            existing[kw] = entry
            imported += 1

    if not dry_run:
        pool["keyword_packs"] = list(existing.values())
        save_pool(pool)
        sync_dashboard_catalog()
    return {"imported": imported, "updated": updated, "dropped_excluded": dropped, "preview": preview}


def validate_pool(pool: dict | None = None) -> list[str]:
    if pool is None:
        pool = load_pool()
    R = load_rules()
    errs: list[str] = []
    banned = list(R["banned_words"]["absolute"]) + list(R["banned_words"]["throttle"])
    max_title = int(R["title"]["max_chars"])
    sep = R["title"]["required_separator"]
    max_regions = int(R["regions_per_post_max"])
    cluster_ids = {c["id"] for c in pool.get("clusters") or []}
    seen_ids: set[str] = set()

    for idx, t in enumerate(pool.get("topics") or []):
        tid = t.get("id") or f"idx_{idx}"
        if tid in seen_ids:
            errs.append(f"{tid}: duplicate topic id")
        seen_ids.add(tid)

        if t.get("track") not in ("01", "02"):
            errs.append(f"{tid}: invalid track {t.get('track')}")
        if t.get("archetype") not in VALID_ARCHETYPES:
            errs.append(f"{tid}: invalid archetype {t.get('archetype')}")
        if t.get("source") not in VALID_SOURCES:
            errs.append(f"{tid}: invalid source {t.get('source')}")
        if t.get("status") not in VALID_STATUSES:
            errs.append(f"{tid}: invalid status {t.get('status')}")
        if t.get("commercial_tier") not in VALID_TIERS:
            errs.append(f"{tid}: invalid commercial_tier {t.get('commercial_tier')}")
        if t.get("search_phase") not in VALID_PHASES:
            errs.append(f"{tid}: invalid search_phase {t.get('search_phase')}")
        if t.get("audience_group") not in VALID_AUDIENCES:
            errs.append(f"{tid}: invalid audience_group {t.get('audience_group')}")
        if t.get("evidence_tier") not in VALID_EVIDENCE:
            errs.append(f"{tid}: invalid evidence_tier {t.get('evidence_tier')}")
        if t.get("cluster_id") not in cluster_ids:
            errs.append(f"{tid}: unknown cluster_id {t.get('cluster_id')}")

        title = t.get("title_draft") or ""
        if sep not in title:
            errs.append(f"{tid}: title missing '{sep}': {title}")
        if len(title) > max_title:
            errs.append(f"{tid}: title length {len(title)} > {max_title}: {title}")
        if "#" in title or "＃" in title:
            errs.append(f"{tid}: '#' forbidden in title_draft: {title}")

        regs = t.get("regions") or []
        if not (1 <= len(regs) <= max_regions):
            errs.append(f"{tid}: regions count {len(regs)} not in 1..{max_regions}")
        for r in regs:
            if r not in CANONICAL_REGIONS:
                errs.append(f"{tid}: unknown region '{r}'")

        months = t.get("season_months") or []
        if not months or any(not isinstance(m, int) or not (1 <= m <= 12) for m in months):
            errs.append(f"{tid}: invalid season_months {months}")

        blob = f"{title} {t.get('angle_hook') or ''} {t.get('primary_keyword') or ''}"
        for w in banned:
            if w in blob:
                errs.append(f"{tid}: contains banned/throttle word '{w}'")
        for niche, kw in find_excluded_niche_hits(blob, pool):
            errs.append(f"{tid}: hits excluded niche '{niche}' ('{kw}')")

    for kw in pool.get("keyword_packs") or []:
        for niche, hit in find_excluded_niche_hits(kw.get("keyword") or "", pool):
            errs.append(f"keyword '{kw.get('keyword')}': hits excluded niche '{niche}' ('{hit}')")
    return errs


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("validate", help="Validate Pro topic_pool.json")

    sg = sub.add_parser("suggest", help="3-layer bounded 0-100 recommendations")
    sg.add_argument("--date", default=None)
    sg.add_argument("--top", type=int, default=3)
    sg.add_argument("--json", action="store_true")

    pl = sub.add_parser("plan", help="Simulate N-day forward schedule")
    pl.add_argument("--days", type=int, default=10)
    pl.add_argument("--start", default=None)
    pl.add_argument("--json", action="store_true")

    sd = sub.add_parser("sync-dashboard", help="Export tools/topics_catalog.js")
    sd.add_argument("--days", type=int, default=10)
    sd.add_argument("--date", default=None)

    ij = sub.add_parser("import-juguang", help="Import 聚光 keyword CSV")
    ij.add_argument("csv_path")
    ij.add_argument("--track", default="auto", choices=["auto", "01", "02"])
    ij.add_argument("--dry-run", action="store_true")

    cp = sub.add_parser("capture", help="Capture comment/DM/low-follower viral signal to inbox")
    cp.add_argument("text")
    cp.add_argument("--source", default="comment", choices=["comment", "dm", "low_follower_viral"])
    cp.add_argument("--track", default="01", choices=["01", "02"])
    cp.add_argument("--url", default="")
    cp.add_argument("--note", default="")

    sq = sub.add_parser("spawn-sequel", help="Spawn a winner_sequel topic from a published post")
    sq.add_argument("parent_post_id")
    sq.add_argument("--id", required=True)
    sq.add_argument("--title", required=True)
    sq.add_argument("--phase", required=True, choices=list(VALID_PHASES))
    sq.add_argument("--archetype", required=True, choices=list(VALID_ARCHETYPES))
    sq.add_argument("--hook", required=True)
    sq.add_argument("--keyword", default="")
    sq.add_argument("--segment", default="")

    cs = sub.add_parser("consume", help="Mark a topic consumed by post_id")
    cs.add_argument("topic_id")
    cs.add_argument("post_id")

    ad = sub.add_parser("add", help="Add a Pro candidate topic")
    ad.add_argument("--id", required=True)
    ad.add_argument("--track", required=True, choices=["01", "02"])
    ad.add_argument("--archetype", required=True, choices=list(VALID_ARCHETYPES))
    ad.add_argument("--title", required=True)
    ad.add_argument("--regions", required=True)
    ad.add_argument("--segment", required=True)
    ad.add_argument("--months", required=True)
    ad.add_argument("--hook", required=True)
    ad.add_argument("--cluster", required=True)
    ad.add_argument("--tier", default="tier_a_cash_cow", choices=list(VALID_TIERS))
    ad.add_argument("--phase", default="P2_selection", choices=list(VALID_PHASES))
    ad.add_argument("--audience", default="m_pragmatic_gpa", choices=list(VALID_AUDIENCES))
    ad.add_argument("--keyword", default="")
    ad.add_argument("--evidence", default="untested", choices=list(VALID_EVIDENCE))
    ad.add_argument("--source", default="evergreen", choices=list(VALID_SOURCES))
    ad.add_argument("--status", default="backlog", choices=list(VALID_STATUSES))
    ad.add_argument("--ttl", default=None)
    ad.add_argument("--radar-dates", default="")

    ex = sub.add_parser("expire", help="Expire overdue ttl_date items")
    ex.add_argument("--date", default=None)

    sp = sub.add_parser("set-post-status", help="Set publish_status (published|missed) in posts_master.csv and sync catalog")
    sp.add_argument("--published", default="", help="Comma-separated post_ids marked published (已发)")
    sp.add_argument("--missed", default="", help="Comma-separated post_ids marked missed (漏发/未发)")
    sp.add_argument("--date", default=None)

    args = ap.parse_args()

    if args.cmd == "validate":
        errs = validate_pool()
        if errs:
            print("❌ topic_pool.json validation failed:")
            for e in errs:
                print(f"  - {e}")
            sys.exit(1)
        pool = load_pool()
        c01 = sum(1 for t in pool["topics"] if t["track"] == "01")
        c02 = sum(1 for t in pool["topics"] if t["track"] == "02")
        print(f"✅ topic_pool.json valid (v{pool.get('version')}: {len(pool['topics'])} topics [-01={c01}, -02={c02}], {len(pool.get('clusters', []))} clusters, {len(pool.get('keyword_packs', []))} keywords, {len(pool.get('inbox', []))} inbox)")
        return

    if args.cmd == "suggest":
        target = datetime.date.fromisoformat(args.date) if args.date else datetime.date.today()
        pool = load_pool()
        history = load_history()
        res = {tr: rank_track(tr, target, pool, history) for tr in ("01", "02")}
        if args.json:
            print(json.dumps(res, ensure_ascii=False, indent=2))
            return
        for tr, title in (("01", "12:30 本申硕 (-01)"), ("02", "20:00 高申本&家长 (-02)")):
            r = res[tr]
            mix = r["trailing_mix"]
            ts = mix["commercial_tier"]["shares"]
            as_ = mix["archetype"]["shares"]
            print(f"\n=== {title} | 日期 {target.isoformat()} | 可用 {r['ready_count']} 条 ===")
            print(
                f"近{mix['window_size']}篇 商业梯队(58/27/15): {round(ts['tier_a_cash_cow']*100)}/{round(ts['tier_b_prestige_halo']*100)}/{round(ts['tier_c_reach_trust']*100)}% | "
                f"规则10(40/35/25): {round(as_['tool_list']*100)}/{round(as_['case_teardown']*100)}/{round(as_['buyer_truth']*100)}%"
            )
            for idx, item in enumerate(r["ranked"][:args.top], 1):
                t = item["topic"]
                print(
                    f"  #{idx} [{t['id']}] {t['title_draft']} — {item['total_score']}/100 | "
                    f"{t['commercial_tier']} | {t['search_phase']} | 词:{t.get('primary_keyword') or '-'}"
                )
                for comp in item["components"]:
                    print(f"      · {comp['label']}: {comp['points']}/{comp['max']} ({comp['detail']})")
        return

    if args.cmd == "plan":
        start = datetime.date.fromisoformat(args.start) if args.start else (datetime.date.today() + datetime.timedelta(days=1))
        pool = load_pool()
        history = load_history()
        plan = simulate_forward_plan(start, args.days, pool, history)
        if args.json:
            print(json.dumps(plan, ensure_ascii=False, indent=2))
            return
        print(f"=== 未来 {args.days} 天 Pro 双赛道排期 ({plan['start_date']} 起) ===")
        for tr, name in (("01", "-01 本申硕"), ("02", "-02 高申本")):
            bt = plan["before_mix"][tr]["commercial_tier"]["shares"]
            at = plan["after_mix"][tr]["commercial_tier"]["shares"]
            ba = plan["before_mix"][tr]["archetype"]["shares"]
            aa = plan["after_mix"][tr]["archetype"]["shares"]
            print(
                f"  {name} 商业梯队(58/27/15): {round(bt['tier_a_cash_cow']*100)}/{round(bt['tier_b_prestige_halo']*100)}/{round(bt['tier_c_reach_trust']*100)}% → "
                f"{round(at['tier_a_cash_cow']*100)}/{round(at['tier_b_prestige_halo']*100)}/{round(at['tier_c_reach_trust']*100)}% | "
                f"体裁(40/35/25): {round(ba['tool_list']*100)}/{round(ba['case_teardown']*100)}/{round(ba['buyer_truth']*100)}% → "
                f"{round(aa['tool_list']*100)}/{round(aa['case_teardown']*100)}/{round(aa['buyer_truth']*100)}%"
            )
        for day in plan["schedule"]:
            print(f"\n[{day['date']} {day['weekday']}]")
            for tr in ("01", "02"):
                s = day["slots"][tr]
                if not s:
                    print(f"  -{tr}: (无可用选题)")
                else:
                    print(f"  -{tr} [{s['topic_id']}] {s['title_draft']} ({s['total_score']}/100 | {s['commercial_tier']} | {s['search_phase']} | {'/'.join(s['regions'])})")
                    print(f"      关键词: {s['primary_keyword'] or '-'} | {s['rationale']}")
        return

    if args.cmd == "sync-dashboard":
        ref = datetime.date.fromisoformat(args.date) if args.date else None
        out = sync_dashboard_catalog(days=args.days, ref_date=ref)
        print(f"[TopicPool] Synced Pro dashboard data → {out}")
        return

    if args.cmd == "import-juguang":
        res = import_juguang_csv(args.csv_path, track_override=args.track, dry_run=args.dry_run)
        mode = "DRY-RUN" if args.dry_run else "IMPORTED"
        print(f"[Juguang] {mode}: +{res['imported']} new, {res['updated']} updated, {len(res['dropped_excluded'])} dropped (excluded niches)")
        for kw, reason in res["dropped_excluded"]:
            print(f"  - DROPPED '{kw}' ({reason})")
        for item in res["preview"][:10]:
            print(f"  + '{item['keyword']}' → -{item['track']} | {item['search_phase']} | {item['audience_group']} | {item['commercial_tier']} | vol={item['monthly_search']} cpc={item['est_cpc']}")
        return

    if args.cmd == "capture":
        pool = load_pool()
        inbox = pool.setdefault("inbox", [])
        next_num = len(inbox) + 1
        item = {
            "id": f"INB-{next_num:03d}",
            "captured_at": datetime.date.today().isoformat(),
            "source": args.source,
            "track": args.track,
            "text": args.text.strip(),
            "url": args.url.strip(),
            "note": args.note.strip(),
            "status": "new",
            "promoted_topic_id": None,
        }
        inbox.append(item)
        save_pool(pool)
        sync_dashboard_catalog()
        print(f"[TopicPool] Captured {item['id']} ({item['source']}) into inbox")
        return

    if args.cmd == "spawn-sequel":
        pool = load_pool()
        history = load_history()
        parent = next((p for p in history if p["post_id"] == args.parent_post_id), None)
        if not parent:
            sys.exit(f"Parent post not found in posts_master.csv: {args.parent_post_id}")
        new_topic = {
            "id": args.id,
            "track": parent["track"],
            "archetype": args.archetype,
            "title_draft": args.title,
            "regions": parent["regions"] or ["英国"],
            "segment": args.segment or f"{parent['segment']}_{args.id.lower()}",
            "season_months": [12, 1, 2, 3],
            "source": "metrics_followup",
            "status": "queued",
            "ttl_date": None,
            "cooldown_days": 120,
            "angle_hook": args.hook.strip(),
            "linked_radar_dates": [],
            "consumed_by": None,
            "consumed_date": None,
            "planned_date": None,
            "cluster_id": parent["cluster_id"] or ("C-M-UK-AUS-CASH" if parent["track"] == "01" else "C-U-GAOKAO"),
            "commercial_tier": parent["commercial_tier"] or "tier_a_cash_cow",
            "search_phase": args.phase,
            "audience_group": parent["audience_group"],
            "primary_keyword": args.keyword or parent["primary_keyword"],
            "secondary_keywords": [],
            "traffic_type": "search_seo",
            "evidence_tier": "winner_sequel",
            "explore_or_exploit": "exploit",
            "recyclable": True,
            "parent_post_id": args.parent_post_id,
            "benchmark_ref": "",
        }
        pool["topics"].append(new_topic)
        errs = validate_pool(pool)
        if errs:
            print("❌ Refused invalid sequel:")
            for e in errs:
                print(f"  - {e}")
            sys.exit(1)
        save_pool(pool)
        sync_dashboard_catalog()
        print(f"[TopicPool] Spawned winner sequel {args.id} from {args.parent_post_id}")
        return

    if args.cmd == "consume":
        pool = load_pool()
        found = None
        for t in pool["topics"]:
            if t["id"] == args.topic_id:
                t["status"] = "consumed"
                t["consumed_by"] = args.post_id
                t["consumed_date"] = datetime.date.today().isoformat()
                found = t
                break
        if not found:
            sys.exit(f"Topic ID not found: {args.topic_id}")
        save_pool(pool)
        out = sync_dashboard_catalog()
        print(f"[TopicPool] Marked {args.topic_id} consumed by {args.post_id}; synced {out}")
        return

    if args.cmd == "add":
        pool = load_pool()
        new_topic = {
            "id": args.id,
            "track": args.track,
            "archetype": args.archetype,
            "title_draft": args.title,
            "regions": [r.strip() for r in args.regions.split(",") if r.strip()],
            "segment": args.segment.strip(),
            "season_months": [int(m.strip()) for m in args.months.split(",") if m.strip()],
            "source": args.source,
            "status": args.status,
            "ttl_date": args.ttl,
            "cooldown_days": 120,
            "angle_hook": args.hook.strip(),
            "linked_radar_dates": [d.strip() for d in args.radar_dates.split(",") if d.strip()],
            "consumed_by": None,
            "consumed_date": None,
            "planned_date": None,
            "cluster_id": args.cluster,
            "commercial_tier": args.tier,
            "search_phase": args.phase,
            "audience_group": args.audience,
            "primary_keyword": args.keyword.strip(),
            "secondary_keywords": [],
            "traffic_type": "search_seo",
            "evidence_tier": args.evidence,
            "explore_or_exploit": "exploit",
            "recyclable": True,
            "parent_post_id": None,
            "benchmark_ref": "",
        }
        pool["topics"].append(new_topic)
        errs = validate_pool(pool)
        if errs:
            print("❌ Refused to add invalid topic:")
            for e in errs:
                print(f"  - {e}")
            sys.exit(1)
        save_pool(pool)
        out = sync_dashboard_catalog()
        print(f"[TopicPool] Added {args.id} ({args.title}); synced {out}")
        return

    if args.cmd == "expire":
        ref = datetime.date.fromisoformat(args.date) if args.date else datetime.date.today()
        pool = load_pool()
        changed = []
        for t in pool["topics"]:
            if t.get("status") in ("backlog", "queued", "pending_confirm") and t.get("ttl_date"):
                if ref > datetime.date.fromisoformat(t["ttl_date"]):
                    t["status"] = "expired"
                    changed.append(t["id"])
        if changed:
            save_pool(pool)
            sync_dashboard_catalog()
        print(f"[TopicPool] Expired {len(changed)} overdue items: {changed}")
        return

    if args.cmd == "set-post-status":
        pub_ids = [x.strip() for x in args.published.split(",") if x.strip()]
        miss_ids = [x.strip() for x in args.missed.split(",") if x.strip()]
        if not pub_ids and not miss_ids:
            sys.exit("Provide at least one of --published or --missed post_id(s).")
        overlap = set(pub_ids) & set(miss_ids)
        if overlap:
            sys.exit(f"Conflicting post_id(s) in both --published and --missed: {sorted(overlap)}")

        with open(MASTER_CSV, "r", encoding="utf-8", newline="") as f:
            reader = csv.DictReader(f)
            fields = list(reader.fieldnames or [])
            rows = list(reader)
        if "publish_status" not in fields:
            fields.append("publish_status")

        by_id = {r.get("post_id", "").strip(): r for r in rows}
        unknown = [pid for pid in (*pub_ids, *miss_ids) if pid not in by_id]
        if unknown:
            sys.exit(f"Unknown post_id(s) not in tracker/posts_master.csv: {unknown}")

        for pid in pub_ids:
            by_id[pid]["publish_status"] = "published"
        for pid in miss_ids:
            by_id[pid]["publish_status"] = "missed"
        for r in rows:
            if not (r.get("publish_status") or "").strip():
                r["publish_status"] = "published"

        with open(MASTER_CSV, "w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=fields)
            writer.writeheader()
            writer.writerows(rows)

        ref = datetime.date.fromisoformat(args.date) if args.date else None
        out = sync_dashboard_catalog(ref_date=ref)
        pub_cnt = sum(1 for r in rows if (r.get("publish_status") or "").strip().lower() != "missed")
        miss_cnt = sum(1 for r in rows if (r.get("publish_status") or "").strip().lower() == "missed")
        print(
            f"[TopicPool] Updated post statuses (published+={pub_ids}, missed+={miss_ids}); "
            f"totals: published={pub_cnt}, missed={miss_cnt}; synced {out}"
        )


if __name__ == "__main__":
    main()
