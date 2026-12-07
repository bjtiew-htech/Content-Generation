#!/usr/bin/env python3
"""
长文导出与台账同步器：
1. 默认先跑 publish_article_gate.verify_release(article_dir)，未过审绝对拒绝导出
2. 解析 blog.md Frontmatter，生成严格对齐 DaxiHub Notion 属性的 notion_payload.json
3. 剥离注释生成干净的 zhihu_clean.md（可直接导入知乎写作编辑器）
4. 同步 blog.md、zhihu.md（干净版）与 notion_payload.json 至 iCloud Articles_Ready/<article_id>/
5. Upsert 台账行至 articles/tracker/articles_master.csv（保留已填写的 notion_page_url / zhihu_url）

用法：
  python3 articles/scripts/export_article.py articles/posts/<article_id>
  python3 articles/scripts/export_article.py articles/posts/<article_id> --no-icloud
"""
from __future__ import annotations

import argparse
import csv
import os
import re
import shutil
import sys
import json

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from common import (  # noqa: E402
    ARTICLES_ROOT,
    article_content_hash,
    load_rules,
    parse_frontmatter,
    strip_html_comments,
)
from publish_article_gate import verify_release  # noqa: E402

MASTER_CSV = os.path.join(ARTICLES_ROOT, "tracker", "articles_master.csv")
CSV_FIELDS = [
    "article_id",
    "created_date",
    "section",
    "locale",
    "slug",
    "title",
    "source_mode",
    "source_xhs_ids",
    "zhihu_type",
    "zhihu_question",
    "blog_status",
    "notion_page_url",
    "zhihu_status",
    "zhihu_url",
    "content_hash",
    "notes",
]


def _parse_brief_meta(brief_text: str) -> dict[str, str]:
    info: dict[str, str] = {}
    patterns = {
        "source_mode": r"\*\*选题来源[^*]*\*\*:\s*`?([^`\n]+)",
        "source_xhs_ids": r"\*\*关联小红书帖子[^*]*\*\*:\s*([^\n]+)",
        "zhihu_type": r"\*\*知乎形态[^*]*\*\*:\s*`?([^`\n]+)",
        "zhihu_question": r"\*\*目标知乎问题[^*]*\*\*:\s*([^\n]+)",
    }
    for k, pat in patterns.items():
        m = re.search(pat, brief_text)
        if m:
            val = m.group(1).strip().strip("`")
            info[k] = val
    return info


def _upsert_tracker(row_data: dict[str, str]) -> None:
    os.makedirs(os.path.dirname(MASTER_CSV), exist_ok=True)
    existing_rows: list[dict[str, str]] = []
    if os.path.exists(MASTER_CSV):
        with open(MASTER_CSV, "r", encoding="utf-8", newline="") as f:
            reader = csv.DictReader(f)
            for row in reader:
                existing_rows.append(row)

    updated = False
    for idx, row in enumerate(existing_rows):
        if row.get("article_id") == row_data["article_id"]:
            merged = dict(row)
            for k, v in row_data.items():
                if k in ("notion_page_url", "zhihu_url") and row.get(k):
                    continue
                if k in ("blog_status", "zhihu_status") and row.get(k) == "published":
                    continue
                merged[k] = v
            existing_rows[idx] = merged
            updated = True
            break

    if not updated:
        existing_rows.append(row_data)

    with open(MASTER_CSV, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=CSV_FIELDS)
        writer.writeheader()
        for row in existing_rows:
            writer.writerow({k: row.get(k, "") for k in CSV_FIELDS})


def export_article_ready(
    article_dir: str, skip_publish_gate: bool = False, sync_icloud: bool = True
) -> bool:
    article_dir = os.path.abspath(article_dir)
    article_id = os.path.basename(article_dir)

    if not skip_publish_gate and not verify_release(article_dir):
        return False

    R = load_rules()
    blog_raw = open(os.path.join(article_dir, "blog.md"), encoding="utf-8").read()
    zhihu_raw = open(os.path.join(article_dir, "zhihu.md"), encoding="utf-8").read()
    brief_path = os.path.join(article_dir, "01_brief.md")
    brief_text = open(brief_path, encoding="utf-8").read() if os.path.exists(brief_path) else ""

    meta, blog_raw_body = parse_frontmatter(blog_raw)
    blog_clean_body = strip_html_comments(blog_raw_body)
    _, zhihu_maybe_body = parse_frontmatter(zhihu_raw)
    zhihu_clean = strip_html_comments(zhihu_maybe_body)

    default_status = R.get("export", {}).get("notion_default_status", "Draft")
    notion_payload = {
        "article_id": article_id,
        "Section": str(meta.get("section") or "insights").strip(),
        "properties": {
            "Name": str(meta.get("title") or "").strip(),
            "Slug": str(meta.get("slug") or "").strip(),
            "Status": default_status,
            "Date": str(meta.get("date") or "").strip(),
            "Locale": str(meta.get("locale") or "zh").strip(),
            "Summary": str(meta.get("summary") or "").strip(),
            "Category": str(meta.get("category") or "").strip(),
            "Tags": meta.get("tags") if isinstance(meta.get("tags"), list) else [],
        },
        "cover_hint": str(meta.get("cover_hint") or "").strip(),
        "body_markdown": blog_clean_body,
    }

    payload_path = os.path.join(article_dir, "notion_payload.json")
    with open(payload_path, "w", encoding="utf-8") as f:
        json.dump(notion_payload, f, ensure_ascii=False, indent=2)

    zhihu_clean_path = os.path.join(article_dir, "zhihu_clean.md")
    with open(zhihu_clean_path, "w", encoding="utf-8") as f:
        f.write(zhihu_clean)

    icloud_dest = None
    icloud_dir_cfg = (R.get("export") or {}).get("icloud_ready_dir")
    if sync_icloud and icloud_dir_cfg:
        icloud_root = os.path.expanduser(icloud_dir_cfg)
        icloud_dest = os.path.join(icloud_root, article_id)
        os.makedirs(icloud_dest, exist_ok=True)
        shutil.copy2(os.path.join(article_dir, "blog.md"), os.path.join(icloud_dest, "blog.md"))
        shutil.copy2(zhihu_clean_path, os.path.join(icloud_dest, "zhihu.md"))
        shutil.copy2(payload_path, os.path.join(icloud_dest, "notion_payload.json"))

    brief_meta = _parse_brief_meta(brief_text)
    chash = article_content_hash(article_dir)
    _upsert_tracker(
        {
            "article_id": article_id,
            "created_date": notion_payload["properties"]["Date"],
            "section": notion_payload["Section"],
            "locale": notion_payload["properties"]["Locale"],
            "slug": notion_payload["properties"]["Slug"],
            "title": notion_payload["properties"]["Name"],
            "source_mode": brief_meta.get("source_mode", ""),
            "source_xhs_ids": brief_meta.get("source_xhs_ids", ""),
            "zhihu_type": brief_meta.get("zhihu_type", ""),
            "zhihu_question": brief_meta.get("zhihu_question", ""),
            "blog_status": "ready_draft",
            "notion_page_url": "",
            "zhihu_status": "ready_import",
            "zhihu_url": "",
            "content_hash": chash,
            "notes": f"Exported notion_payload.json + zhihu_clean.md (hash={chash})",
        }
    )

    dest_msg = f" + iCloud {icloud_dest}" if icloud_dest else " (iCloud skipped)"
    print(f"[Export-Article] {article_id}: ✅ exported notion_payload.json & zhihu_clean.md{dest_msg}")
    return True


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="长文过审导出与 iCloud 同步")
    ap.add_argument("article_dirs", nargs="+", help="文章目录路径，例如 articles/posts/261207-uk-master")
    ap.add_argument("--no-icloud", action="store_true", help="跳过 iCloud Articles_Ready 同步")
    ap.add_argument("--skip-publish-gate", action="store_true", help="跳过 publish_article_gate 校验（仅限测试）")
    args = ap.parse_args()

    ok = all(
        export_article_ready(d, skip_publish_gate=args.skip_publish_gate, sync_icloud=not args.no_icloud)
        for d in args.article_dirs
    )
    sys.exit(0 if ok else 1)
