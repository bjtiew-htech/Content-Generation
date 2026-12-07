#!/usr/bin/env python3
"""SessionStart hook: inject Sprint, T+48h metrics backlog, KB freshness, and Pro Topic Pool summary."""
import csv
import datetime
import json
import os
import re
import sys

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
XHS_ROOT = os.path.join(REPO_ROOT, "xhs")
SCRIPTS_DIR = os.path.join(XHS_ROOT, "scripts")
if SCRIPTS_DIR not in sys.path:
    sys.path.insert(0, SCRIPTS_DIR)


def _topic_pool_summary(today: datetime.date) -> str:
    try:
        from topic_pool import load_history, load_pool, rank_track

        pool = load_pool()
        history = load_history()
        low_thresh = int(pool.get("scoring_weights", {}).get("low_pool_threshold_per_track", 5))
        r01 = rank_track("01", today, pool, history)
        r02 = rank_track("02", today, pool, history)

        pending_s = sum(
            1 for t in pool.get("topics", [])
            if t.get("source") == "radar_S" and t.get("status") in ("pending_confirm", "queued")
        )
        new_inbox = sum(1 for i in pool.get("inbox", []) if i.get("status") == "new")

        def fmt_track(r: dict) -> str:
            top = r["ranked"][0] if r["ranked"] else None
            top_str = f"{top['id']}({top['total_score']}/100)" if top else "none"
            ts = r["trailing_mix"]["commercial_tier"]["shares"]
            as_ = r["trailing_mix"]["archetype"]["shares"]
            tier_str = f"{round(ts['tier_a_cash_cow']*100)}/{round(ts['tier_b_prestige_halo']*100)}/{round(ts['tier_c_reach_trust']*100)}"
            arch_str = f"{round(as_['tool_list']*100)}/{round(as_['case_teardown']*100)}/{round(as_['buyer_truth']*100)}"
            return f"ready={r['ready_count']}(top={top_str}, TierABC={tier_str}%, Rule10={arch_str}%)"

        low_flags = []
        if r01["ready_count"] < low_thresh:
            low_flags.append(f"-01<{low_thresh}")
        if r02["ready_count"] < low_thresh:
            low_flags.append(f"-02<{low_thresh}")
        low_note = f" LOW_POOL({','.join(low_flags)})!" if low_flags else ""

        return (
            f" ProTopicPool: -01[{fmt_track(r01)}] -02[{fmt_track(r02)}]; "
            f"pending_radar_S={pending_s}, inbox_new={new_inbox}.{low_note}"
        )
    except Exception:
        return ""


def _auto_pull_cloud() -> str:
    try:
        from cloud_sync import _load_cloud_env, pull_from_cloud

        env = _load_cloud_env()
        url = os.environ.get("DAXI_CLOUD_URL") or env.get("DAXI_CLOUD_URL", "")
        token = os.environ.get("AI_API_TOKEN") or env.get("AI_API_TOKEN", "")
        if not url or not token:
            return ""
        res = pull_from_cloud(url, token, timeout=4.0, quiet=True, raise_on_error=True)
        return " CloudSync: ok(updated)." if (res["csv_changed"] or res["pool_changed"]) else " CloudSync: ok(up-to-date)."
    except Exception as e:
        return f" CloudSync: skipped({type(e).__name__})."


def main() -> None:
    try:
        json.load(sys.stdin)
    except Exception:
        pass

    cloud_note = _auto_pull_cloud()
    master_path = os.path.join(XHS_ROOT, "tracker", "posts_master.csv")
    kb_path = os.path.join(REPO_ROOT, "shared", "knowledge", "facts_2026.md")

    sprint_posts = []
    awaiting_metrics = []
    missed_posts = []
    pub_total = 0
    p3_pub = 0
    if os.path.exists(master_path):
        with open(master_path, encoding="utf-8") as f:
            for row in csv.DictReader(f):
                st = (row.get("publish_status") or "").strip().lower()
                if st == "missed":
                    missed_posts.append(row["post_id"])
                else:
                    pub_total += 1
                    if (row.get("search_phase") or "").strip() == "P3_agency_vet":
                        p3_pub += 1
                if row.get("ab_sprint") == "Sprint1_Cover_Test":
                    sprint_posts.append(f"{row['post_id']}({row.get('ab_pair_id')}:{row.get('variant')})")
                    if int(row.get("impressions") or 0) == 0:
                        awaiting_metrics.append(row["post_id"])

    stale_facts = []
    today = datetime.date.today()
    if os.path.exists(kb_path):
        with open(kb_path, encoding="utf-8") as f:
            for line in f:
                if not line.startswith("|") or line.startswith("| 编号") or line.startswith("| :---"):
                    continue
                cols = [c.strip() for c in line.strip("|").split("|")]
                if len(cols) >= 3:
                    m = re.search(r"(20\d{2}-\d{2}-\d{2})", cols[2])
                    if m:
                        try:
                            age = (today - datetime.date.fromisoformat(m.group(1))).days
                            if age >= 75:
                                stale_facts.append(f"{cols[0]}({age}d)")
                        except ValueError:
                            pass

    pool_note = _topic_pool_summary(today)
    missed_note = f" Missed (generated but unposted): {len(missed_posts)} ({', '.join(missed_posts)})." if missed_posts else ""
    p3_note = ""
    if p3_pub == 0:
        if pub_total >= 35:
            p3_note = f" REMINDER: {pub_total} published posts with 0 P3_agency_vet — time to pin & publish P3 trust posts!"
        else:
            p3_note = f" P3_milestone={pub_total}/35."
    if pub_total >= 100:
        snap_note = f" REMINDER: {pub_total} published posts reached 100+ — time to add post_metric_snapshots table for 7d/30d search growth curves & ad ROI!"
    else:
        snap_note = f" Snapshot_milestone={pub_total}/100."
    msg = (
        f"[Daxi Session Status] Sprint 1 authored: {len(sprint_posts)} posts ({', '.join(sprint_posts)}). "
        f"Awaiting T+48h metrics: {len(awaiting_metrics)} ({', '.join(awaiting_metrics) or 'none'}). "
        f"Facts >=75d old in knowledge/facts_2026.md: {', '.join(stale_facts) or 'none'}."
        f"{cloud_note}{missed_note}{p3_note}{snap_note}{pool_note}"
    )
    print(json.dumps({"injectSteps": [{"systemMessage": {"systemMessage": msg}}]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
