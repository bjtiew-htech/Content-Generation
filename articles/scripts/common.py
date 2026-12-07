"""大熙教育长文（Blog + 知乎）共享工具：读取 articles/config/rules.json、解析 Frontmatter、计算内容哈希。"""
from __future__ import annotations

import hashlib
import json
import os
import re

ARTICLES_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REPO_ROOT = os.path.abspath(os.path.join(ARTICLES_ROOT, ".."))
SHARED_ROOT = os.path.join(REPO_ROOT, "shared")


def load_rules() -> dict:
    with open(os.path.join(ARTICLES_ROOT, "config", "rules.json"), "r", encoding="utf-8") as f:
        return json.load(f)


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()


def strip_html_comments(text: str) -> str:
    """剥离 <!-- ... --> 元数据注释，保留干净 Markdown 正文。"""
    cleaned = re.sub(r"<!--[\s\S]*?-->", "", text)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned.strip() + ("\n" if cleaned.strip() else "")


def _unquote(val: str) -> str:
    val = val.strip()
    if len(val) >= 2 and ((val[0] == '"' and val[-1] == '"') or (val[0] == "'" and val[-1] == "'")):
        return val[1:-1]
    return val


def parse_frontmatter(md_text: str) -> tuple[dict, str]:
    """纯标准库 YAML Frontmatter 子集解析器（支持标量、引号字符串、行内列表与多行列表）。"""
    normalized = md_text.replace("\r\n", "\n")
    m = re.match(r"^---\n([\s\S]*?)\n---\n?([\s\S]*)$", normalized)
    if not m:
        return {}, normalized

    raw_yaml, body = m.group(1), m.group(2)
    meta: dict = {}
    current_list_key: str | None = None

    for raw_line in raw_yaml.splitlines():
        line = raw_line.rstrip()
        if not line.strip() or line.strip().startswith("#"):
            continue

        if current_list_key and re.match(r"^\s*-\s+", line):
            item = re.sub(r"^\s*-\s+", "", line).strip()
            meta[current_list_key].append(_unquote(item))
            continue

        current_list_key = None
        if ":" not in line:
            continue

        key, raw_val = line.split(":", 1)
        key = key.strip()
        val = raw_val.strip()

        if val == "":
            meta[key] = []
            current_list_key = key
            continue

        if val.startswith("[") and val.endswith("]"):
            inner = val[1:-1].strip()
            if not inner:
                meta[key] = []
            else:
                meta[key] = [_unquote(part) for part in inner.split(",") if part.strip()]
            continue

        meta[key] = _unquote(val)

    return meta, body


def article_content_hash(article_dir: str) -> str:
    """审核绑定哈希：覆盖 blog.md、zhihu.md 与 02_fact_sheet.md，任何改动都会使审核作废。"""
    h = hashlib.sha256()
    for fname in ("blog.md", "zhihu.md", "02_fact_sheet.md"):
        p = os.path.join(article_dir, fname)
        h.update(fname.encode("utf-8"))
        h.update(sha256_file(p).encode("utf-8") if os.path.exists(p) else b"MISSING")
    return h.hexdigest()[:16]
