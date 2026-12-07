#!/usr/bin/env python3
"""
每日政策雷达同步器：
解析 radar/radar_log.md 最新一条 [YYYY-MM-DD] 简报，清洗为适合手机阅读的纯文本，
同步至 iCloud XHS_Ready/_Radar/latest.txt 及 <YYYY-MM-DD>.txt。

用法：python3 scripts/sync_radar.py
"""
import argparse
import json
import os
import re
import sys

from common import SHARED_ROOT, XHS_ROOT

DEFAULT_ICLOUD_DIR = "~/Library/Mobile Documents/com~apple~CloudDocs/XHS_Ready"
PRESETS_JSON = os.path.join(XHS_ROOT, "config", "design_presets.json")
RADAR_LOG = os.path.join(SHARED_ROOT, "radar", "radar_log.md")


def load_icloud_root() -> str:
    if os.path.exists(PRESETS_JSON):
        try:
            cfg = json.load(open(PRESETS_JSON, "r", encoding="utf-8")).get("export") or {}
            raw = cfg.get("icloud_ready_dir")
            if raw:
                return os.path.expanduser(raw)
        except Exception:
            pass
    return os.path.expanduser(DEFAULT_ICLOUD_DIR)


def extract_latest_entry(md_text: str) -> tuple[str, str]:
    """返回最新一条简报的 (date_str, raw_markdown_block)。"""
    matches = list(re.finditer(r"(?m)^##\s*\[(\d{4}-\d{2}-\d{2})\][^\n]*$", md_text))
    if not matches:
        raise ValueError("No dated '## [YYYY-MM-DD]' entry found in radar/radar_log.md")
    first = matches[0]
    start = first.start()
    end = matches[1].start() if len(matches) > 1 else len(md_text)
    return first.group(1), md_text[start:end].strip()


def to_mobile_plain_text(date_str: str, block_md: str) -> str:
    """将 Markdown 早报清洗为适合 iPhone 文件 App 15 秒速读的纯文本（保留 HTTP URL）。"""
    lines = []
    for raw_line in block_md.splitlines():
        line = raw_line.rstrip()
        if re.match(r"^##\s*\[", line):
            title = re.sub(r"^##\s*", "", line).strip()
            lines.append(title)
            lines.append("=" * min(36, max(16, len(title) * 2)))
            continue
        # Convert markdown links: keep external http(s) URLs readable; compact conversation links
        line = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r"\1 (\2)", line)
        line = re.sub(r"\[([^\]]+)\]\(conversation://([0-9a-f-]+)\)", r"\1 (\2)", line)
        line = re.sub(r"\*\*(.+?)\*\*", r"\1", line)
        line = line.replace("`", "")
        lines.append(line)

    out = "\n".join(lines).strip() + "\n"
    try:
        import datetime as _dt
        from topic_pool import format_mobile_suggestions
        ref_date = _dt.date.fromisoformat(date_str)
        suggestions = format_mobile_suggestions(target_date=ref_date, top_n=2)
        if suggestions.strip():
            out = out.rstrip() + "\n\n" + suggestions.strip() + "\n"
    except Exception:
        pass
    if not out.strip():
        raise ValueError(f"Rendered empty radar briefing for {date_str}")
    return out


def sync_radar(dry_run: bool = False) -> tuple[str, str, str]:
    if not os.path.exists(RADAR_LOG):
        raise FileNotFoundError(f"Missing {RADAR_LOG}")
    md_text = open(RADAR_LOG, "r", encoding="utf-8").read()
    date_str, block_md = extract_latest_entry(md_text)
    plain = to_mobile_plain_text(date_str, block_md)

    radar_dir = os.path.join(load_icloud_root(), "_Radar")
    latest_path = os.path.join(radar_dir, "latest.txt")
    dated_path = os.path.join(radar_dir, f"{date_str}.txt")

    if not dry_run:
        os.makedirs(radar_dir, exist_ok=True)
        for path in (latest_path, dated_path):
            with open(path, "w", encoding="utf-8") as f:
                f.write(plain)

    return date_str, latest_path, plain


def main() -> None:
    parser = argparse.ArgumentParser(description="Sync latest radar briefing to iCloud _Radar/latest.txt")
    parser.add_argument("--dry-run", action="store_true", help="Print formatted output without writing files")
    args = parser.parse_args()

    try:
        date_str, latest_path, plain = sync_radar(dry_run=args.dry_run)
    except Exception as exc:
        print(f"[SyncRadar] ERROR: {exc}", file=sys.stderr)
        sys.exit(1)

    mode = "DRY-RUN" if args.dry_run else "SYNCED"
    print(f"[SyncRadar] {mode} {date_str} ({len(plain)} chars) → {latest_path}")
    if args.dry_run:
        print(plain)


if __name__ == "__main__":
    main()
