#!/usr/bin/env python3
"""
长文机器闸门 #1（preflight）：确定性检查，任何一项 FAIL 都不得送独立审核。

检查项：
  1. 上游交付物齐全且非空（01_brief.md, 02_fact_sheet.md, blog.md, zhihu.md）
  2. blog.md Frontmatter 完整且对齐 DaxiHub Notion Schema（insights / tips, Draft, zh）
  3. blog.md 字数与必需结构（TL;DR / 对比表 / FAQ >= 2 题）
  4. zhihu.md 字数、前 150 非空白字必须改写、零站外链接
  5. 违禁词、品牌旧名 EliteWorld、知乎引流限流词
  6. QS 排名溯源（必须出自本篇 02_fact_sheet.md）
  7. 事实 90 天新鲜度检查

用法：python3 articles/scripts/preflight_article.py articles/posts/<article_id> [...]
"""
from __future__ import annotations

import datetime
import json
import os
import re
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from common import (  # noqa: E402
    article_content_hash,
    load_rules,
    parse_frontmatter,
    strip_html_comments,
)

QS_IN_POST = re.compile(
    r"QS\s*[`（(]?\s*(?:(?:世界|并列)?第\s*|[#=]{1,2}\s*|(?!(?:20[23]\d)\b))(\d{1,4})(?:\s*[–-]\s*(?:(?:世界|并列)?第\s*|[#=]{0,2}\s*)?(\d{1,4}))?"
)
RANK_IN_FACTS = re.compile(r"(?:#|QS\s*[`（(]?\s*(?:世界第\s*)?=?#?)\s*=?(\d{1,4})")


def _article_ref_date(article_id: str) -> datetime.date:
    m = re.match(r"^(\d{2})(\d{2})(\d{2})-", article_id)
    if m:
        try:
            return datetime.date(2000 + int(m.group(1)), int(m.group(2)), int(m.group(3)))
        except ValueError:
            pass
    return datetime.date.today()


def _strip_leading_h1(md_text: str) -> str:
    return re.sub(r"^\s*#\s+[^\n]+\n+", "", md_text.lstrip(), count=1)


def _check_fact_freshness(fs_text: str, ref_date: datetime.date, max_days: int) -> list[str]:
    errs: list[str] = []
    found_table_rows = False
    date_col_idx: int | None = None
    for line in fs_text.splitlines():
        if not line.startswith("|"):
            date_col_idx = None
            continue
        cols = [c.strip() for c in line.strip("|").split("|")]
        if any("核验日期" in c or "日期" == c for c in cols):
            for idx, c in enumerate(cols):
                if "核验日期" in c or c == "日期":
                    date_col_idx = idx
                    break
            continue
        if line.startswith("| 编号") or line.startswith("| #") or all(re.fullmatch(r":?-{2,}:?", c or "-") for c in cols):
            continue
        if len(cols) >= 3:
            found_table_rows = True
            target_cells: list[str] = []
            if date_col_idx is not None and date_col_idx < len(cols):
                target_cells = [cols[date_col_idx]]
            else:
                target_cells = [cols[-1], cols[2]] if len(cols) > 3 else [cols[2]]
            for cell in target_cells:
                for dm in re.finditer(r"\b(20\d{2}-\d{2}-\d{2})\b", cell):
                    try:
                        dt = datetime.date.fromisoformat(dm.group(1))
                        age = (ref_date - dt).days
                        if age > max_days:
                            errs.append(f"fact row {cols[0]} verification date {dt} is {age}d old (>{max_days}d)")
                    except ValueError:
                        pass
    if not found_table_rows:
        for dm in re.finditer(r"\b(20\d{2}-\d{2}-\d{2})\b", fs_text):
            try:
                dt = datetime.date.fromisoformat(dm.group(1))
                age = (ref_date - dt).days
                if age > max_days:
                    errs.append(f"fact verification date {dt} is {age}d old (>{max_days}d)")
            except ValueError:
                pass
    return sorted(set(errs))


def audit_article(article_dir: str) -> bool:
    R = load_rules()
    article_dir = os.path.abspath(article_dir)
    article_id = os.path.basename(article_dir)
    errors: list[str] = []
    checks: dict[str, str] = {}

    def record(name: str, errs: list[str], ok_note: str = "PASS") -> None:
        checks[name] = ok_note if not errs else f"FAIL: {errs}"
        errors.extend(errs)

    # 1. 上游交付物
    missing = [
        f
        for f in R["required_files"]["preflight"]
        if not os.path.exists(os.path.join(article_dir, f))
        or os.path.getsize(os.path.join(article_dir, f)) < 50
    ]
    record("upstream_deliverables", [f"missing/empty {m}" for m in missing])
    if missing:
        chash = article_content_hash(article_dir)
        report = {
            "article_id": article_id,
            "gate": "preflight_article.py (article machine gate #1)",
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "blog_chars": 0,
            "zhihu_chars": 0,
            "status": "FAIL",
            "content_hash": chash,
            "checks": checks,
            "errors": errors,
        }
        with open(os.path.join(article_dir, "04_preflight_report.json"), "w", encoding="utf-8") as f:
            json.dump(report, f, ensure_ascii=False, indent=2)
        print(f"[Preflight-Article] {article_id}: FAIL ({missing})")
        return False

    blog_raw = open(os.path.join(article_dir, "blog.md"), encoding="utf-8").read()
    zhihu_raw = open(os.path.join(article_dir, "zhihu.md"), encoding="utf-8").read()
    fs_text = open(os.path.join(article_dir, "02_fact_sheet.md"), encoding="utf-8").read()

    # 2. blog.md Frontmatter
    b_cfg = R["blog"]
    meta, blog_raw_body = parse_frontmatter(blog_raw)
    fm_errs: list[str] = []
    if not meta:
        fm_errs.append("blog.md missing YAML frontmatter block (--- ... ---)")
    else:
        for req_key in b_cfg["required_frontmatter"]:
            val = meta.get(req_key)
            if val is None or (isinstance(val, str) and not val.strip()) or (isinstance(val, list) and not val):
                fm_errs.append(f"frontmatter missing/empty '{req_key}'")

        sec = str(meta.get("section", "")).strip()
        if sec and sec not in b_cfg["allowed_sections"]:
            fm_errs.append(f"section '{sec}' not in {b_cfg['allowed_sections']}")

        loc = str(meta.get("locale", "")).strip()
        if loc and loc not in b_cfg["allowed_locales"]:
            fm_errs.append(f"locale '{loc}' not in {b_cfg['allowed_locales']}")

        st = str(meta.get("status", "")).strip()
        if st and st not in b_cfg["allowed_statuses"]:
            fm_errs.append(f"status '{st}' must be in {b_cfg['allowed_statuses']} (never auto-publish)")

        slug = str(meta.get("slug", "")).strip()
        if slug and not re.fullmatch(b_cfg["slug_pattern"], slug):
            fm_errs.append(f"slug '{slug}' does not match {b_cfg['slug_pattern']}")

        title = str(meta.get("title", "")).strip()
        if title and len(title) > b_cfg["title_max_chars"]:
            fm_errs.append(f"title len={len(title)} exceeds {b_cfg['title_max_chars']}")

        summary = str(meta.get("summary", "")).strip()
        if summary and not (b_cfg["summary_min_chars"] <= len(summary) <= b_cfg["summary_max_chars"]):
            fm_errs.append(
                f"summary len={len(summary)} outside [{b_cfg['summary_min_chars']}..{b_cfg['summary_max_chars']}]"
            )

        date_str = str(meta.get("date", "")).strip()
        if date_str:
            try:
                datetime.date.fromisoformat(date_str)
            except ValueError:
                fm_errs.append(f"date '{date_str}' is not valid YYYY-MM-DD")

        tags = meta.get("tags")
        if tags is not None and not isinstance(tags, list):
            fm_errs.append("tags must be a YAML list (e.g., [\"留学\", \"澳洲\"])")

    record(
        "blog_frontmatter",
        fm_errs,
        f"PASS (section={meta.get('section')}, slug={meta.get('slug')}, status={meta.get('status')})"
        if not fm_errs
        else "FAIL",
    )

    # 3. blog.md 正文字数与结构（TL;DR / 对比表 / FAQ）
    blog_clean = strip_html_comments(blog_raw_body)
    blog_chars = len(blog_clean.strip())
    b_struct_errs: list[str] = []
    if not (b_cfg["body_min_chars"] <= blog_chars <= b_cfg["body_max_chars"]):
        b_struct_errs.append(
            f"blog.md body len={blog_chars} outside [{b_cfg['body_min_chars']}..{b_cfg['body_max_chars']}]"
        )
    if b_cfg.get("require_tldr", True) and not re.search(r"(?:TL\s*;\s*DR|核心结论)", blog_clean, re.IGNORECASE):
        b_struct_errs.append("blog.md missing TL;DR / 核心结论 section")
    if b_cfg.get("require_markdown_table", True) and not re.search(r"^\s*\|?\s*:?-{2,}:?\s*\|", blog_clean, re.MULTILINE):
        b_struct_errs.append("blog.md missing Markdown comparison table")
    if b_cfg.get("require_faq", True):
        m_faq = re.search(r"^#{1,3}\s*[^\n]*(?:FAQ|常见问题)[^\n]*\n([\s\S]*)$", blog_clean, re.IGNORECASE | re.MULTILINE)
        if not m_faq:
            b_struct_errs.append("blog.md missing FAQ / 常见问题 heading")
        else:
            faq_body = m_faq.group(1)
            q_matches = re.findall(r"^(?:#{2,4}\s+|(?:\*\*\s*)?Q\s*\d+|问\s*\d+)", faq_body, re.IGNORECASE | re.MULTILINE)
            min_q = b_cfg.get("faq_min_questions", 2)
            if len(q_matches) < min_q:
                b_struct_errs.append(f"blog.md FAQ has {len(q_matches)} question(s), need >= {min_q}")
    record("blog_structure_and_length", b_struct_errs, f"PASS ({blog_chars} chars, TL;DR + table + FAQ)")

    # 4. zhihu.md 字数、开头改写差异、零站外链接
    z_cfg = R["zhihu"]
    _, zhihu_maybe_body = parse_frontmatter(zhihu_raw)
    zhihu_clean = strip_html_comments(zhihu_maybe_body)
    zhihu_chars = len(zhihu_clean.strip())
    z_errs: list[str] = []
    if not (z_cfg["body_min_chars"] <= zhihu_chars <= z_cfg["body_max_chars"]):
        z_errs.append(
            f"zhihu.md body len={zhihu_chars} outside [{z_cfg['body_min_chars']}..{z_cfg['body_max_chars']}]"
        )
    if z_cfg.get("require_opening_diff", True):
        n_diff = z_cfg.get("opening_diff_chars", 150)
        bg_head = re.sub(r"\s+", "", _strip_leading_h1(blog_clean))[:n_diff]
        zh_head = re.sub(r"\s+", "", _strip_leading_h1(zhihu_clean))[:n_diff]
        if not zh_head or zh_head == bg_head:
            z_errs.append(
                f"zhihu.md opening {n_diff} non-whitespace chars match blog.md (must be rewritten to avoid duplicate SEO penalty)"
            )
    if z_cfg.get("forbid_external_links", True):
        urls = re.findall(r"https?://[^\s)\]>\"']+", zhihu_clean, re.IGNORECASE)
        if urls:
            z_errs.append(f"zhihu.md contains external URL(s) {urls[:3]} (forbidden to prevent throttling)")
    record("zhihu_structure_and_diff", z_errs, f"PASS ({zhihu_chars} chars, unique opening, 0 URLs)")

    # 5. 品牌旧名、绝对化词与知乎引流限流词
    bw = R["banned_words"]
    bw_errs: list[str] = []
    for legacy in bw.get("brand_legacy", []):
        if re.search(re.escape(legacy), blog_raw, re.IGNORECASE):
            bw_errs.append(f"blog.md contains banned legacy brand '{legacy}'")
        if re.search(re.escape(legacy), zhihu_raw, re.IGNORECASE):
            bw_errs.append(f"zhihu.md contains banned legacy brand '{legacy}'")
    for word in bw.get("absolute", []):
        if word in blog_clean:
            bw_errs.append(f"blog.md contains banned absolute word '{word}'")
        if word in zhihu_clean:
            bw_errs.append(f"zhihu.md contains banned absolute word '{word}'")
    for word in bw.get("zhihu_throttle", []):
        if word in zhihu_clean:
            bw_errs.append(f"zhihu.md contains Zhihu throttle word '{word}'")
    for word in bw.get("cliche_slang", []):
        if word in blog_clean:
            bw_errs.append(f"blog.md contains banned cliche/slang '{word}' (use senior advisory prose)")
        if word in zhihu_clean:
            bw_errs.append(f"zhihu.md contains banned cliche/slang '{word}' (use senior advisory prose)")
    record("banned_words_and_brand", bw_errs)

    # 6. QS 排名溯源
    combined_public = f"{blog_clean}\n{zhihu_clean}"
    trace_errs: list[str] = []
    if R["fact_traceability"].get("enforce_qs_ranks", True):
        fact_ranks = set(RANK_IN_FACTS.findall(fs_text))
        post_ranks = {g for mt in QS_IN_POST.finditer(combined_public) for g in mt.groups() if g}
        trace_errs = [
            f"QS {r} cited in article but not found in 02_fact_sheet.md"
            for r in sorted(post_ranks - fact_ranks, key=int)
        ]
    record("qs_rank_traceability", trace_errs)

    # 7. 事实 90 天新鲜度
    ref_date = _article_ref_date(article_id)
    max_days = R["fact_traceability"].get("fact_freshness_max_days", 90)
    fresh_errs = _check_fact_freshness(fs_text, ref_date, max_days)
    record("fact_freshness_90d", fresh_errs)

    status = "PASS" if not errors else "FAIL"
    chash = article_content_hash(article_dir)
    report = {
        "article_id": article_id,
        "gate": "preflight_article.py (article machine gate #1)",
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "blog_chars": blog_chars,
        "zhihu_chars": zhihu_chars,
        "status": status,
        "content_hash": chash,
        "checks": checks,
        "errors": errors,
    }
    with open(os.path.join(article_dir, "04_preflight_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    print(
        f"[Preflight-Article] {article_id}: {status} "
        f"(blog={blog_chars} chars, zhihu={zhihu_chars} chars) content_hash={chash}"
    )
    for e in errors:
        print(f"   ❌ {e}")
    return status == "PASS"


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    ok = all(audit_article(p) for p in sys.argv[1:])
    sys.exit(0 if ok else 1)
