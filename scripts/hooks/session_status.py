#!/usr/bin/env python3
"""SessionStart hook: inject concise Sprint, T+48h metrics backlog, and KB freshness summary."""
import csv
import datetime
import json
import os
import re
import sys

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def main() -> None:
    try:
        json.load(sys.stdin)
    except Exception:
        pass

    master_path = os.path.join(REPO_ROOT, "tracker", "posts_master.csv")
    kb_path = os.path.join(REPO_ROOT, "knowledge", "facts_2026.md")

    sprint_posts = []
    awaiting_metrics = []
    if os.path.exists(master_path):
        with open(master_path, encoding="utf-8") as f:
            for row in csv.DictReader(f):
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

    msg = (
        f"[Daxi Session Status] Sprint 1 authored: {len(sprint_posts)} posts ({', '.join(sprint_posts)}). "
        f"Awaiting T+48h metrics: {len(awaiting_metrics)} ({', '.join(awaiting_metrics) or 'none'}). "
        f"Facts >=75d old in knowledge/facts_2026.md: {', '.join(stale_facts) or 'none'}."
    )
    print(json.dumps({"injectSteps": [{"systemMessage": {"systemMessage": msg}}]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
