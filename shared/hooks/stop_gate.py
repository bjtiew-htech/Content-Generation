#!/usr/bin/env python3
"""Stop hook: prevent stopping if a recently preflight-checked post has status=FAIL."""
import glob
import json
import os
import sys
import time

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def main() -> None:
    try:
        payload = json.load(sys.stdin)
    except Exception:
        print(json.dumps({"decision": "allow"}))
        return

    if payload.get("continuationActive") or payload.get("terminationReason") != "NO_TOOL_CALL":
        print(json.dumps({"decision": "allow"}))
        return

    now = time.time()
    failing = []
    report_globs = (
        os.path.join(REPO_ROOT, "xhs", "posts", "*", "04_preflight_report.json"),
        os.path.join(REPO_ROOT, "articles", "posts", "*", "04_preflight_report.json"),
    )
    for pattern in report_globs:
        for path in glob.glob(pattern):
            try:
                if now - os.path.getmtime(path) <= 600:
                    data = json.load(open(path, encoding="utf-8"))
                    if data.get("status") == "FAIL":
                        failing.append(
                            data.get("post_id")
                            or data.get("article_id")
                            or os.path.basename(os.path.dirname(path))
                        )
            except Exception:
                continue

    if failing:
        print(
            json.dumps(
                {
                    "decision": "continue",
                    "reason": f"Recently audited post(s) {', '.join(sorted(failing))} have status=FAIL in 04_preflight_report.json. Fix the preflight failure before stopping.",
                },
                ensure_ascii=False,
            )
        )
    else:
        print(json.dumps({"decision": "allow"}))


if __name__ == "__main__":
    main()
