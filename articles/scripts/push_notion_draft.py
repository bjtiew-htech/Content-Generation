#!/usr/bin/env python3
"""
大熙教育长文 Notion 草稿箱直推脚本（绕开 MCP nested-object 序列化缺陷）。

功能：
1. 读取 articles/posts/<article_id>/notion_payload.json
2. 强制校验 Gate #2（publish_article_gate.verify_release），除非传入 --skip-publish-gate
3. 从 articles/.env.notion（或环境变量 NOTION_TOKEN）读取 Integration Token
4. 将 Markdown 正文（含 GFM 管道表格、<br /> 换行、粗体/行内代码/斜体/链接）转换为 Notion Blocks，
   自动按 <=1800 字切片 rich_text、按 <=90 blocks 分批创建页面并追加子块
5. 安全铁律：Status 永远硬锁为 "Draft"，只新建页面，绝不修改既有页面或设 Status="Published"
6. 回填 articles/tracker/articles_master.csv 的 notion_page_url 与 blog_status="draft"

用法：
  python3 articles/scripts/push_notion_draft.py articles/posts/<article_id> [--dry-run] [--force-new] [--skip-publish-gate]
"""
from __future__ import annotations

import argparse
import csv
import json
import os
import re
import ssl
import sys
import urllib.error
import urllib.request

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from common import ARTICLES_ROOT, article_content_hash, load_rules  # noqa: E402
from export_article import CSV_FIELDS, MASTER_CSV  # noqa: E402
from publish_article_gate import verify_release  # noqa: E402

NOTION_API_BASE = "https://api.notion.com/v1"
NOTION_VERSION = "2022-06-28"
MAX_TEXT_CHUNK = 1800
MAX_BLOCKS_PER_BATCH = 90

DEFAULT_DB_MAP = {
    "insights": "2cb21137-7454-801e-9b34-d4c32c2c6a67",
    "tips": "2cf21137-7454-8031-bf65-cbf6e26e2822",
}

NOTION_CODE_LANGS = {
    "abap", "arduino", "bash", "basic", "c", "clojure", "coffeescript", "c++", "c#",
    "css", "dart", "diff", "docker", "elixir", "elm", "erlang", "flow", "fortran",
    "f#", "gherkin", "glsl", "go", "graphql", "groovy", "haskell", "html", "java",
    "javascript", "json", "kotlin", "latex", "less", "lisp", "livescript", "lua",
    "makefile", "markdown", "markup", "matlab", "mermaid", "nix", "objective-c",
    "ocaml", "pascal", "perl", "php", "plain text", "powershell", "prolog",
    "protobuf", "python", "r", "reason", "ruby", "rust", "sass", "scala", "scheme",
    "scss", "shell", "sql", "swift", "typescript", "vb.net", "verilog", "vhdl",
    "visual basic", "webassembly", "xml", "yaml", "java/c/c++/c#",
}


def _ssl_context() -> ssl.SSLContext:
    """macOS Python 3.13 默认 cafile 可能为空，优先尝试默认，再回退 certifi / /etc/ssl/cert.pem。"""
    paths = ssl.get_default_verify_paths()
    if paths.cafile or paths.capath:
        return ssl.create_default_context()
    try:
        import certifi  # type: ignore

        cafile = certifi.where()
        if cafile and os.path.exists(cafile):
            return ssl.create_default_context(cafile=cafile)
    except ImportError:
        pass
    if os.path.exists("/etc/ssl/cert.pem"):
        return ssl.create_default_context(cafile="/etc/ssl/cert.pem")
    return ssl.create_default_context()


def _load_notion_env(rules: dict) -> str | None:
    """加载 Notion env 文件（不覆盖已设置的环境变量）。返回实际加载的文件路径或 None。"""
    rel_env = (rules.get("export") or {}).get("notion_env_file") or "articles/.env.notion"
    candidates = [
        os.path.join(os.path.dirname(ARTICLES_ROOT), rel_env),
        os.path.join(ARTICLES_ROOT, ".env.notion"),
    ]
    loaded_path: str | None = None
    for path in candidates:
        if not os.path.isfile(path):
            continue
        with open(path, "r", encoding="utf-8") as f:
            for raw in f:
                line = raw.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, val = line.split("=", 1)
                key = key.strip()
                val = val.strip()
                if len(val) >= 2 and ((val[0] == '"' and val[-1] == '"') or (val[0] == "'" and val[-1] == "'")):
                    val = val[1:-1]
                if key and key not in os.environ:
                    os.environ[key] = val
        loaded_path = path
        break
    return loaded_path


def _resolve_token() -> tuple[str | None, str | None]:
    for key in ("NOTION_TOKEN", "NOTION_API_KEY", "NOTION_SECRET"):
        val = (os.environ.get(key) or "").strip()
        if val and val != "ntn_your_token_here":
            return val, key
    return None, None


def _resolve_database_id(section: str) -> str:
    sec = (section or "").strip().lower()
    if sec == "insights":
        return (os.environ.get("NOTION_INSIGHTS_DB_ID") or DEFAULT_DB_MAP["insights"]).strip()
    if sec == "tips":
        return (os.environ.get("NOTION_TIPS_DB_ID") or DEFAULT_DB_MAP["tips"]).strip()
    raise ValueError(f"Unsupported Section '{section}'; expected 'insights' or 'tips'")


def _split_chunks(text: str, limit: int = MAX_TEXT_CHUNK) -> list[str]:
    if not text:
        return []
    return [text[i : i + limit] for i in range(0, len(text), limit)]


def _make_rich_text_obj(
    content: str,
    *,
    bold: bool = False,
    italic: bool = False,
    code: bool = False,
    link: str | None = None,
) -> list[dict]:
    if not content:
        return []
    out: list[dict] = []
    annotations: dict[str, bool] = {}
    if bold:
        annotations["bold"] = True
    if italic:
        annotations["italic"] = True
    if code:
        annotations["code"] = True

    for part in _split_chunks(content):
        text_obj: dict = {"content": part}
        if link:
            text_obj["link"] = {"url": link}
        item: dict = {"type": "text", "text": text_obj}
        if annotations:
            item["annotations"] = dict(annotations)
        out.append(item)
    return out


def _chunk_rich_text(plain: str) -> list[dict]:
    return _make_rich_text_obj(plain)


INLINE_TOKEN_RE = re.compile(
    r"(\[[^\]]+\]\(https?://[^)\s]+\)"
    r"|`[^`\n]+`"
    r"|\*\*[^*\n]+?\*\*"
    r"|\*[^*\s][^*\n]*?\*)"
)


def _parse_inline_rich_text(text: str) -> list[dict]:
    """解析常见行内 Markdown（链接、行内代码、粗体、斜体），并按 <=1800 字分片。"""
    if not text:
        return []
    items: list[dict] = []
    pos = 0
    for m in INLINE_TOKEN_RE.finditer(text):
        if m.start() > pos:
            items.extend(_make_rich_text_obj(text[pos : m.start()]))
        tok = m.group(0)
        if tok.startswith("["):
            lm = re.match(r"^\[([^\]]+)\]\((https?://[^)\s]+)\)$", tok)
            if lm:
                items.extend(_make_rich_text_obj(lm.group(1), link=lm.group(2)))
            else:
                items.extend(_make_rich_text_obj(tok))
        elif tok.startswith("`"):
            items.extend(_make_rich_text_obj(tok[1:-1], code=True))
        elif tok.startswith("**"):
            items.extend(_make_rich_text_obj(tok[2:-2], bold=True))
        elif tok.startswith("*"):
            items.extend(_make_rich_text_obj(tok[1:-1], italic=True))
        pos = m.end()
    if pos < len(text):
        items.extend(_make_rich_text_obj(text[pos:]))
    return items


def _build_properties(payload: dict) -> dict:
    """构建 Notion Page Properties；Status 永远硬锁为 Draft。"""
    raw = payload.get("properties") or {}
    props: dict = {
        "Name": {"title": _chunk_rich_text(str(raw.get("Name") or payload.get("slug") or "Untitled Draft"))},
        "Slug": {"rich_text": _chunk_rich_text(str(raw.get("Slug") or ""))},
        # 安全铁律：绝不写入 Published，一律硬锁 Draft
        "Status": {"select": {"name": "Draft"}},
        "Locale": {"select": {"name": str(raw.get("Locale") or "zh")}},
    }
    category = str(raw.get("Category") or "").strip()
    if category:
        props["Category"] = {"select": {"name": category}}

    summary = str(raw.get("Summary") or "").strip()
    if summary:
        props["Summary"] = {"rich_text": _chunk_rich_text(summary)}

    tags = [str(t).strip() for t in (raw.get("Tags") or []) if str(t).strip()]
    if tags:
        props["Tags"] = {"multi_select": [{"name": t} for t in tags]}

    date_val = str(raw.get("Date") or "").strip()
    if date_val:
        props["Date"] = {"date": {"start": date_val}}

    return props


def _is_table_separator(line: str) -> bool:
    s = line.strip()
    if "|" not in s:
        return False
    inner = s.strip("|").strip()
    if not inner:
        return False
    cells = [c.strip() for c in s.strip("|").split("|")]
    return all(bool(re.match(r"^:?-{3,}:?$", c)) for c in cells)


def _split_table_row(line: str) -> list[str]:
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    raw_cells = [c.strip() for c in s.split("|")]
    cleaned: list[str] = []
    for cell in raw_cells:
        c = re.sub(r"<br\s*/?>", "\n", cell, flags=re.IGNORECASE)
        cleaned.append(c)
    return cleaned


def markdown_to_notion_blocks(md_text: str) -> list[dict]:
    """将 Markdown（含 GFM 表格）转换为 Notion API top-level blocks。"""
    lines = md_text.replace("\r\n", "\n").splitlines()
    blocks: list[dict] = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # Fenced code block
        if stripped.startswith("```"):
            lang = stripped[3:].strip().lower()
            notion_lang = lang if lang in NOTION_CODE_LANGS else "plain text"
            i += 1
            code_lines: list[str] = []
            while i < n and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            if i < n:
                i += 1
            code_text = "\n".join(code_lines)
            blocks.append(
                {
                    "object": "block",
                    "type": "code",
                    "code": {
                        "rich_text": _chunk_rich_text(code_text) or [{"type": "text", "text": {"content": ""}}],
                        "language": notion_lang,
                    },
                }
            )
            continue

        # Horizontal rule
        if re.match(r"^([-*_])(?:\s*\1){2,}$", stripped):
            blocks.append({"object": "block", "type": "divider", "divider": {}})
            i += 1
            continue

        # Headings (# .. ####)
        hm = re.match(r"^(#{1,4})\s+(.+)$", stripped)
        if hm:
            level = min(len(hm.group(1)), 3)
            htype = f"heading_{level}"
            blocks.append(
                {
                    "object": "block",
                    "type": htype,
                    htype: {"rich_text": _parse_inline_rich_text(hm.group(2).strip())},
                }
            )
            i += 1
            continue

        # GFM Pipe Table
        if "|" in stripped and i + 1 < n and _is_table_separator(lines[i + 1]):
            header_cells = _split_table_row(lines[i])
            width = max(len(header_cells), 1)
            rows_cells = [header_cells]
            i += 2
            while i < n:
                row_s = lines[i].strip()
                if not row_s or "|" not in row_s:
                    break
                rows_cells.append(_split_table_row(lines[i]))
                i += 1

            table_rows: list[dict] = []
            for row in rows_cells:
                padded = (row + [""] * width)[:width]
                table_rows.append(
                    {
                        "type": "table_row",
                        "table_row": {
                            "cells": [_parse_inline_rich_text(c) for c in padded]
                        },
                    }
                )
            blocks.append(
                {
                    "object": "block",
                    "type": "table",
                    "table": {
                        "table_width": width,
                        "has_column_header": True,
                        "has_row_header": False,
                        "children": table_rows,
                    },
                }
            )
            continue

        # Blockquote
        if stripped.startswith(">"):
            quote_lines: list[str] = []
            while i < n and lines[i].strip().startswith(">"):
                q = re.sub(r"^>\s?", "", lines[i].strip())
                quote_lines.append(q)
                i += 1
            quote_text = "\n".join(quote_lines).strip()
            blocks.append(
                {
                    "object": "block",
                    "type": "quote",
                    "quote": {"rich_text": _parse_inline_rich_text(quote_text)},
                }
            )
            continue

        # Bulleted list
        bm = re.match(r"^\s*[-*+]\s+(.+)$", line)
        if bm:
            blocks.append(
                {
                    "object": "block",
                    "type": "bulleted_list_item",
                    "bulleted_list_item": {"rich_text": _parse_inline_rich_text(bm.group(1).strip())},
                }
            )
            i += 1
            continue

        # Numbered list
        nm = re.match(r"^\s*\d+\.\s+(.+)$", line)
        if nm:
            blocks.append(
                {
                    "object": "block",
                    "type": "numbered_list_item",
                    "numbered_list_item": {"rich_text": _parse_inline_rich_text(nm.group(1).strip())},
                }
            )
            i += 1
            continue

        # Paragraph (collect consecutive plain lines)
        para_lines: list[str] = []
        while i < n:
            cur = lines[i]
            cur_s = cur.strip()
            if not cur_s:
                break
            if (
                cur_s.startswith("```")
                or re.match(r"^([-*_])(?:\s*\1){2,}$", cur_s)
                or re.match(r"^#{1,4}\s+", cur_s)
                or cur_s.startswith(">")
                or re.match(r"^\s*[-*+]\s+", cur)
                or re.match(r"^\s*\d+\.\s+", cur)
                or ("|" in cur_s and i + 1 < n and _is_table_separator(lines[i + 1]))
            ):
                break
            para_lines.append(cur_s)
            i += 1

        para_text = "\n".join(para_lines).strip()
        if para_text:
            blocks.append(
                {
                    "object": "block",
                    "type": "paragraph",
                    "paragraph": {"rich_text": _parse_inline_rich_text(para_text)},
                }
            )

    return blocks


def _inspect_blocks(blocks: list[dict]) -> tuple[int, int]:
    """统计 table 数量以及所有 rich_text content 的最大单段字符长度。"""
    table_count = 0
    max_len = 0

    def scan_rt(rt_list: list[dict]) -> None:
        nonlocal max_len
        for item in rt_list or []:
            content = ((item.get("text") or {}).get("content")) or ""
            if len(content) > max_len:
                max_len = len(content)

    for b in blocks:
        btype = b.get("type")
        if btype == "table":
            table_count += 1
            for row in (b.get("table") or {}).get("children") or []:
                for cell in (row.get("table_row") or {}).get("cells") or []:
                    scan_rt(cell)
        elif btype and isinstance(b.get(btype), dict):
            scan_rt(b[btype].get("rich_text") or [])

    return table_count, max_len


def _notion_request(method: str, path: str, token: str, body: dict) -> dict:
    url = f"{NOTION_API_BASE}{path}"
    data = json.dumps(body, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        method=method,
        headers={
            "Authorization": f"Bearer {token}",
            "Notion-Version": NOTION_VERSION,
            "Content-Type": "application/json",
        },
    )
    try:
        with urllib.request.urlopen(req, context=_ssl_context(), timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Notion API {method} {path} failed ({e.code}): {err_body}") from e


def _lookup_tracker_row(article_id: str) -> dict | None:
    if not os.path.exists(MASTER_CSV):
        return None
    with open(MASTER_CSV, "r", encoding="utf-8", newline="") as f:
        for row in csv.DictReader(f):
            if row.get("article_id") == article_id:
                return row
    return None


def _update_tracker_notion_url(article_id: str, page_url: str, content_hash: str) -> None:
    if not os.path.exists(MASTER_CSV):
        raise FileNotFoundError(f"Tracker CSV not found: {MASTER_CSV}")
    with open(MASTER_CSV, "r", encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    found = False
    for row in rows:
        if row.get("article_id") == article_id:
            row["blog_status"] = "draft"
            row["notion_page_url"] = page_url
            row["notes"] = f"Pushed Notion Draft via REST API (hash={content_hash})"
            found = True
            break
    if not found:
        raise RuntimeError(f"article_id '{article_id}' not found in {MASTER_CSV}; run export_article.py first")
    with open(MASTER_CSV, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=CSV_FIELDS)
        writer.writeheader()
        writer.writerows(rows)


def push_article_draft(
    article_dir: str,
    *,
    dry_run: bool = False,
    force_new: bool = False,
    skip_publish_gate: bool = False,
) -> int:
    article_dir = os.path.abspath(article_dir)
    article_id = os.path.basename(article_dir)

    if not skip_publish_gate and not verify_release(article_dir):
        print(f"[Notion-Push] {article_id}: ❌ publish_article_gate 未通过，拒绝推送。")
        return 1

    payload_path = os.path.join(article_dir, "notion_payload.json")
    if not os.path.exists(payload_path):
        print(f"[Notion-Push] {article_id}: ❌ 缺少 notion_payload.json，请先运行 export_article.py。")
        return 1

    with open(payload_path, "r", encoding="utf-8") as f:
        payload = json.load(f)

    rules = load_rules()
    env_file = _load_notion_env(rules)

    section = str(payload.get("Section") or "")
    db_id = _resolve_database_id(section)
    properties = _build_properties(payload)
    blocks = markdown_to_notion_blocks(str(payload.get("body_markdown") or ""))
    table_count, max_rt_len = _inspect_blocks(blocks)
    current_hash = str(payload.get("content_hash") or article_content_hash(article_dir))

    existing_row = _lookup_tracker_row(article_id)
    existing_url = ((existing_row or {}).get("notion_page_url") or "").strip()

    status_locked = properties["Status"]["select"]["name"]
    batches = [blocks[i : i + MAX_BLOCKS_PER_BATCH] for i in range(0, len(blocks), MAX_BLOCKS_PER_BATCH)] or [[]]

    if dry_run:
        print(
            f"[Notion-Push][DRY-RUN] {article_id}: "
            f"Section={section} -> database_id={db_id}, Status={status_locked}, "
            f"blocks={len(blocks)} (batches={len(batches)}), tables={table_count}, "
            f"max_rich_text_len={max_rt_len}, content_hash={current_hash}"
        )
        if existing_url:
            print(f"[Notion-Push][DRY-RUN] 提示：台账已有 notion_page_url={existing_url}（非 --force-new 实推时将跳过新建）。")
        if max_rt_len > 2000:
            print("[Notion-Push][DRY-RUN] ❌ 存在超过 2000 字符的 rich_text 片段！")
            return 1
        return 0

    if existing_url and not force_new:
        print(f"[Notion-Push] {article_id}: ⏭️ 台账已存在 notion_page_url={existing_url}（跳过新建；如需另建草稿请传 --force-new）。")
        return 0

    token, token_var = _resolve_token()
    if not token:
        hint = env_file or os.path.join(ARTICLES_ROOT, ".env.notion")
        print(
            f"[Notion-Push] {article_id}: ❌ 未检测到有效 NOTION_TOKEN。"
            f"请参考 articles/.env.notion.example 在 {hint} 中写入 NOTION_TOKEN=ntn_... 后重试。"
        )
        return 1

    print(
        f"[Notion-Push] {article_id}: 使用 {token_var} 推送草稿 "
        f"(Section={section}, db={db_id}, Status={status_locked}, blocks={len(blocks)}, batches={len(batches)})"
    )

    page = _notion_request(
        "POST",
        "/pages",
        token,
        {
            "parent": {"database_id": db_id},
            "properties": properties,
            "children": batches[0],
        },
    )
    page_id = page.get("id")
    page_url = page.get("url") or (f"https://www.notion.so/{page_id.replace('-', '')}" if page_id else "")

    for extra_batch in batches[1:]:
        _notion_request(
            "PATCH",
            f"/blocks/{page_id}/children",
            token,
            {"children": extra_batch},
        )

    _update_tracker_notion_url(article_id, page_url, current_hash)
    print(f"[Notion-Push] {article_id}: ✅ Draft 已创建并回填台账 → {page_url}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Push exported article notion_payload.json to Notion as Draft.")
    parser.add_argument("article_dir", help="Path to articles/posts/<article_id>")
    parser.add_argument("--dry-run", action="store_true", help="Validate payload and block conversion without calling Notion API")
    parser.add_argument("--force-new", action="store_true", help="Create a new Draft page even if notion_page_url exists in tracker")
    parser.add_argument("--skip-publish-gate", action="store_true", help="Skip publish_article_gate verification (for local debugging only)")
    args = parser.parse_args()
    return push_article_draft(
        args.article_dir,
        dry_run=args.dry_run,
        force_new=args.force_new,
        skip_publish_gate=args.skip_publish_gate,
    )


if __name__ == "__main__":
    sys.exit(main())
