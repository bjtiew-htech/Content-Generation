#!/usr/bin/env python3
"""
机器闸门 #1（preflight）：确定性检查，任何一项 FAIL 都不得送独立审核。
支持两种模式：
  - Content-Only 模式（posts/<id>/deck.json，无 index.html）：零 JPG 渲染直接跑 Playwright DOM 几何/字号/孤行校验
  - 传统 HTML 模式（posts/<id>/index.html）：核对 .render_manifest.json 与 01..NN.jpg 尺寸

检查项：上游交付物 / 标题长度 / 正文+标签字数 / 违禁与限流词 / 装饰英文 / 页数页码 /
渲染新鲜度与尺寸 / DOM 溢出 / 字号与单字孤行 / 地区上限 / A-B 对页数差 / 封面图去重 /
text.md 必备段落 / QS 排名溯源 / 事实 90 天新鲜度

用法：python3 scripts/preflight_gate.py posts/261109-01 [posts/... ...]
"""
import csv
import datetime
import glob
import json
import os
import re
import subprocess
import sys

from bs4 import BeautifulSoup
from PIL import Image

from common import (
    RENDER_MJS,
    REPO_ROOT,
    XHS_ROOT,
    content_hash,
    is_content_only_post,
    load_rules,
    sha256_file,
    slide_images,
    sync_decks_catalog,
)

QS_IN_POST = re.compile(
    r"QS\s*[`（(]?\s*(?:(?:世界|并列)?第\s*|[#=]{1,2}\s*|(?!(?:20[23]\d)\b))(\d{1,4})(?:\s*[–-]\s*(?:(?:世界|并列)?第\s*|[#=]{0,2}\s*)?(\d{1,4}))?"
)
RANK_IN_FACTS = re.compile(r"(?:#|QS\s*[`（(]?\s*(?:世界第\s*)?=?#?)\s*=?(\d{1,4})")
REGION_KEYWORDS = {
    "英国": ["英国", "英硕", "英本", "罗素"],
    "美国": ["美国", "美本", "美硕"],
    "澳洲": ["澳洲", "澳大利亚", "澳八大", "澳硕", "澳本"],
    "新加坡": ["新加坡", "新二"],
    "香港": ["香港", "港八大", "港硕", "港本", "港前三", "港前五", "港城大"],
    "马来西亚": ["马来西亚", "大马"],
    "加拿大": ["加拿大", "加硕", "加本", "多伦多", "滑铁卢", "UBC", "麦吉尔"],
    "新西兰": ["新西兰"],
    "澳门": ["澳门"],
}


def dom_geometry(target_path: str) -> dict:
    res = subprocess.run(
        ["node", RENDER_MJS, target_path, "--check-only"],
        check=True,
        cwd=REPO_ROOT,
        capture_output=True,
        text=True,
    )
    return json.loads(res.stdout.strip().splitlines()[-1])


def _post_ref_date(post_id: str) -> datetime.date:
    m = re.match(r"^(\d{2})(\d{2})(\d{2})-", post_id)
    if m:
        try:
            return datetime.date(2000 + int(m.group(1)), int(m.group(2)), int(m.group(3)))
        except ValueError:
            pass
    return datetime.date.today()


def _count_regions(brief_text: str) -> list[str]:
    for line in brief_text.splitlines():
        if "地区" in line and ("：" in line or ":" in line):
            val = re.split(r"[:：]", line, maxsplit=1)[1]
            # Strip parenthetical notes (e.g., （2 国二选一对比...）)
            val = re.sub(r"[（(][^）)]*[）)]", "", val)
            parts = [p.strip() for p in re.split(r"\bvs\b|\bVS\b|[/、,，与&]", val) if p.strip()]
            return parts
    return []


def _peer_slide_count(post_dir: str, post_id: str, brief_text: str) -> tuple[str | None, int | None]:
    master_csv = os.path.join(XHS_ROOT, "tracker", "posts_master.csv")
    pair_key = None
    sprint_key = None
    peers = []
    if os.path.exists(master_csv):
        with open(master_csv, encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        me = next((r for r in rows if r.get("post_id") == post_id), None)
        if me and me.get("ab_pair_id") and me.get("ab_pair_id") != "None":
            sprint_key = me.get("ab_sprint")
            pair_key = me.get("ab_pair_id")
            peers = [
                r["post_id"]
                for r in rows
                if r.get("ab_sprint") == sprint_key and r.get("ab_pair_id") == pair_key and r.get("post_id") != post_id
            ]
    if not peers:
        m = re.search(r"(Pair_[A-Za-z0-9_]+)", brief_text)
        if m:
            pair_key = m.group(1)
    for peer_id in peers:
        pdir = os.path.join(os.path.dirname(post_dir), peer_id)
        if not os.path.isdir(pdir):
            continue
        pf = os.path.join(pdir, "04_preflight_report.json")
        if os.path.exists(pf):
            try:
                return peer_id, int(json.load(open(pf, encoding="utf-8")).get("slide_count", 0))
            except Exception:
                pass
        dj = os.path.join(pdir, "deck.json")
        if os.path.exists(dj):
            try:
                d = json.load(open(dj, encoding="utf-8"))
                return peer_id, 1 + len(d.get("slides") or [])
            except Exception:
                pass
    return None, None


def _cover_images_for_post(post_dir: str, content_only: bool) -> list[str]:
    imgs = sorted(glob.glob(os.path.join(post_dir, "cover_bg*")))
    if content_only and os.path.exists(os.path.join(post_dir, "deck.json")):
        try:
            deck = json.load(open(os.path.join(post_dir, "deck.json"), encoding="utf-8"))
            cov = deck.get("cover") or {}
            tpl = deck.get("template") or {}
            has_cov = cov.get("has_cover") if isinstance(cov.get("has_cover"), bool) else (tpl.get("cover_mode") == "graphical")
            bg_mode = cov.get("bg_mode") or ("bg_image" if tpl.get("cover_mode") == "graphical" else "bg_color")
            if has_cov and bg_mode == "bg_image":
                for slot in (cov.get("media") or {}).get("slots") or []:
                    src = (slot or {}).get("src") or ""
                    if not src or src.startswith("data:") or src.startswith("http"):
                        continue
                    for base in (post_dir, os.path.join(XHS_ROOT, "tools")):
                        cand = os.path.abspath(os.path.join(base, src))
                        if os.path.exists(cand):
                            imgs.append(cand)
                            break
        except Exception:
            pass
    return sorted({os.path.abspath(p) for p in imgs if os.path.isfile(p)})


def audit_post(post_dir: str) -> bool:
    R = load_rules()
    post_dir = os.path.abspath(post_dir)
    post_id = os.path.basename(post_dir)
    errors, checks = [], {}

    def record(name: str, errs: list[str], ok_note: str = "PASS") -> None:
        checks[name] = ok_note if not errs else f"FAIL: {errs}"
        errors.extend(errs)

    # 1. 上游交付物
    missing = [
        f
        for f in R["required_files"]["preflight"]
        if not os.path.exists(os.path.join(post_dir, f)) or os.path.getsize(os.path.join(post_dir, f)) < 100
    ]
    deck_path = os.path.join(post_dir, "deck.json")
    html_path = os.path.join(post_dir, "index.html")
    has_deck = os.path.exists(deck_path) and os.path.getsize(deck_path) >= 100
    has_html = os.path.exists(html_path) and os.path.getsize(html_path) >= 100
    if not (has_deck or has_html):
        missing.append("deck.json or index.html")
    record("upstream_deliverables", [f"missing/empty {m}" for m in missing])

    text_path = os.path.join(post_dir, "text.md")
    if not (os.path.exists(text_path) and (has_deck or has_html)):
        print(f"[Preflight] {post_id}: FAIL (missing text.md / deck.json / index.html)")
        return False

    content_only = is_content_only_post(post_dir)
    render_target = deck_path if content_only else html_path
    geom_data = dom_geometry(render_target)
    posters_geom = geom_data.get("posters", [])

    text_md = open(text_path, encoding="utf-8").read()
    brief_path = os.path.join(post_dir, "01_brief.md")
    brief_md = open(brief_path, encoding="utf-8").read() if os.path.exists(brief_path) else ""

    if content_only:
        visible = geom_data.get("visibleText", "")
        n = len(posters_geom)
    else:
        raw_html = open(html_path, encoding="utf-8").read()
        vis = BeautifulSoup(raw_html, "html.parser")
        for tag in vis(["style", "script"]):
            tag.decompose()
        visible = vis.get_text(" ", strip=True)
        posters_soup = BeautifulSoup(raw_html, "html.parser").select(".poster")
        n = len(posters_soup)

    combined = text_md + "\n" + visible

    # 2. 标题
    m = re.search(r"1\.\s*\*\*([^*]+)\*\*\s*[*_]\(Selected", text_md)
    if not m:
        record("title_length", ["text.md missing '1. **<TITLE>** *(Selected...)*'"])
    else:
        t = m.group(1).strip()
        bad = len(t) > R["title"]["max_chars"] or R["title"]["required_separator"] not in t
        record("title_length", [f"title '{t}' len={len(t)}"] if bad else [], f"PASS ({len(t)} chars): {t}")

    # 3. 违禁 / 限流词 + 禁诱导留言换奖励
    words = R["banned_words"]["absolute"] + R["banned_words"]["throttle"]
    hits = [f"text.md contains '{w}'" for w in words if w in text_md] + [
        f"slides contain '{w}'" for w in words if w in visible
    ]
    public_text_md = text_md.split("### 💬 Blue-V Comment Follow-Up Script")[0]
    for pat in R.get("comment_inducement_patterns", []):
        if re.search(pat, public_text_md):
            hits.append(f"text.md matches comment inducement pattern '{pat}'")
        if re.search(pat, visible):
            hits.append(f"slides match comment inducement pattern '{pat}'")
    record("banned_words", hits)

    # 3b. 正文 + Hashtag 总字数上限（Hashtag 计入字数）
    max_body_chars = R.get("body_plus_hashtags_max_chars", 1000)
    m_body = re.search(r"###\s*Body:\s*\n([\s\S]*?)\n---\s*\n###\s*Hashtag:\s*\n([\s\S]*?)(?:\n---|\Z)", text_md)
    if not m_body:
        record("body_plus_hashtags_length", ["cannot parse ### Body: and ### Hashtag: sections in text.md"])
    else:
        body_part = m_body.group(1).strip()
        hashtag_part = m_body.group(2).strip()
        combined_post_text = f"{body_part}\n\n{hashtag_part}"
        total_len = len(combined_post_text)
        record(
            "body_plus_hashtags_length",
            [f"Body + Hashtags len={total_len} exceeds max {max_body_chars}"] if total_len > max_body_chars else [],
            f"PASS ({total_len}/{max_body_chars} chars incl. hashtags)",
        )

    # 3c. Caption '#' 与 Hashtag 上限校验（防排名符号 #N 抢占小红书 10 个话题配额）
    hcfg = R.get("hashtags", {})
    min_tags = hcfg.get("min_count", 1)
    max_tags = hcfg.get("max_count", 10)
    forbid_hash = hcfg.get("forbid_hash_in_caption_body", True)
    hash_errs = []
    real_tags = []
    if m and forbid_hash:
        title_str_chk = m.group(1).strip()
        if re.search(r"[#＃]", title_str_chk):
            hash_errs.append(f"Selected title contains '#'/'＃': '{title_str_chk}'")
    if not m_body:
        hash_errs.append("cannot parse ### Body: and ### Hashtag: sections in text.md")
    else:
        body_part = m_body.group(1).strip()
        hashtag_part = m_body.group(2).strip()
        if forbid_hash and re.search(r"[#＃]", body_part):
            bad_tokens = re.findall(r"[#＃][^\s\n）)，,、。/；;：:]*", body_part)
            hash_errs.append(
                f"Body contains '#' symbol(s) {bad_tokens} — XHS parses '#' as hashtags and breaks the {max_tags}-tag limit; write 'QS第N'/'第N'/'QS并列第N' instead"
            )
        m_pin = re.search(r"###[^\n]*Pinned First Comment[^\n]*\n([\s\S]*?)(?:\n---|\Z)", text_md)
        if forbid_hash and m_pin and re.search(r"[#＃]", m_pin.group(1)):
            bad_pin = re.findall(r"[#＃][^\s\n）)，,、。/；;：:]*", m_pin.group(1))
            hash_errs.append(f"Pinned First Comment contains '#' symbol(s) {bad_pin}")
        if "＃" in hashtag_part:
            hash_errs.append("Hashtag section uses full-width '＃'; use half-width '#' instead")
        real_tags = re.findall(r"#[^\s#]+", hashtag_part)
        if len(real_tags) < min_tags or len(real_tags) > max_tags:
            hash_errs.append(f"Hashtag count {len(real_tags)} outside [{min_tags}..{max_tags}]")
        if len(real_tags) != len(set(real_tags)):
            hash_errs.append("Hashtag section contains duplicate tags")
    record(
        "caption_hashtags_clean",
        hash_errs,
        f"PASS (0 '#' in title/body/pinned; {len(real_tags)}/{max_tags} real hashtags)"
        if m_body
        else "FAIL",
    )

    # 4. 装饰英文
    record(
        "zero_decorative_english",
        [f"decorative English: {p}" for p in R["decorative_english_patterns"] if re.search(p, visible)],
    )

    # 5. 页数 + 页码
    lo, hi = R["slides"]["min"], R["slides"]["max"]
    record("slide_count", [] if lo <= n <= hi else [f"{n} slides outside [{lo}..{hi}]"], f"PASS ({n} slides)")
    pag = []
    if not content_only:
        for idx, p in enumerate(posters_soup, start=1):
            for mp in re.finditer(r"\b(\d{2})\s*/\s*(\d{2})\b", p.get_text(" ", strip=True)):
                if int(mp.group(1)) != idx or int(mp.group(2)) != n:
                    pag.append(f"slide {idx:02d} shows '{mp.group(0)}' (expected {idx:02d} / {n:02d})")
    record("pagination_consistency", pag)

    # 6. 渲染新鲜度（哈希，不看 mtime）+ 尺寸（Content-Only 模式跳过磁盘 JPG 检查）
    W, H = R["slides"]["width"], R["slides"]["height"]
    if content_only:
        record(
            "render_freshness_and_dimensions",
            [],
            "PASS (content-only deck.json; JPG export on-demand via tools/dashboard.html)",
        )
    else:
        img_errs = []
        man_path = os.path.join(post_dir, ".render_manifest.json")
        imgs = slide_images(post_dir)
        if not os.path.exists(man_path):
            img_errs.append("missing .render_manifest.json — run scripts/render_deck.py")
        else:
            man = json.load(open(man_path, encoding="utf-8"))
            if man.get("index_html_sha256") != sha256_file(html_path):
                img_errs.append("index.html content changed since last render — re-run render_deck.py")
            for p in imgs:
                if man.get("images", {}).get(os.path.basename(p)) != sha256_file(p):
                    img_errs.append(f"{os.path.basename(p)} not produced by last render")
        if len(imgs) != n:
            img_errs.append(f"{len(imgs)} jpgs on disk vs {n} posters")
        for p in imgs:
            with Image.open(p) as im:
                if im.size != (W, H):
                    img_errs.append(f"{os.path.basename(p)} size {im.size}")
        record("render_freshness_and_dimensions", img_errs)

    # 7. DOM 溢出 + 内框溢出 + 字号 + 单字孤行
    tol = R["slides"]["overflow_tolerance_px"]
    dom = []
    typo_errs = []
    for g in posters_geom:
        if (g["width"], g["height"]) != (W, H):
            dom.append(f"{g['id']} box {g['width']}x{g['height']}")
        if g["scrollHeight"] > H + tol:
            dom.append(f"{g['id']} vertical overflow {g['scrollHeight']}")
        if g["scrollWidth"] > W + tol:
            dom.append(f"{g['id']} horizontal overflow {g['scrollWidth']}")
        for io in g.get("innerOverflows", []):
            typo_errs.append(f"{g['id']} inner overflow: {io}")
        for fv in g.get("fontViolations", []):
            typo_errs.append(f"{g['id']} font violation: {fv}")
        for ol in g.get("orphanLines", []):
            typo_errs.append(f"{g['id']} orphan wrap: {ol}")
    record("chromium_dom_geometry", dom)
    record("typography_and_inner_overflow", typo_errs)

    # 7b. 地区上限、A/B 对页数差、封面底图去重
    regions = _count_regions(brief_md)
    max_reg = R.get("regions_per_post_max", 2)
    reg_errs = [f"{len(regions)} regions ({regions}) exceed max {max_reg}"] if len(regions) > max_reg else []
    record("regions_limit", reg_errs, f"PASS ({len(regions)}/{max_reg}: {', '.join(regions)})" if regions else "PASS")

    peer_id, peer_n = _peer_slide_count(post_dir, post_id, brief_md)
    max_delta = R["slides"].get("pair_max_delta", 1)
    pair_errs = []
    if peer_id and peer_n and abs(n - peer_n) > max_delta:
        pair_errs.append(f"slide count {n} vs peer {peer_id} ({peer_n}) exceeds pair_max_delta={max_delta}")
    record(
        "pair_slide_delta",
        pair_errs,
        f"PASS (delta={abs(n - peer_n)} vs {peer_id})" if peer_id and peer_n else "PASS (no peer on disk)",
    )

    my_covers = _cover_images_for_post(post_dir, content_only)
    cover_errs = []
    if my_covers:
        other_hashes = {}
        for other_dir in sorted(glob.glob(os.path.join(os.path.dirname(post_dir), "*"))):
            if not os.path.isdir(other_dir) or os.path.abspath(other_dir) == post_dir:
                continue
            for oimg in glob.glob(os.path.join(other_dir, "cover_bg*")):
                other_hashes[sha256_file(oimg)] = os.path.relpath(oimg, REPO_ROOT)
        for mc in my_covers:
            mc_abs = os.path.abspath(mc)
            mc_parent = os.path.dirname(mc_abs)
            if mc_parent != post_dir and os.path.dirname(mc_parent) == os.path.dirname(post_dir):
                cover_errs.append(f"references another post's cover image {os.path.relpath(mc_abs, REPO_ROOT)}")
            else:
                h = sha256_file(mc_abs)
                if h in other_hashes:
                    cover_errs.append(f"{os.path.basename(mc_abs)} duplicates {other_hashes[h]}")
    record("cover_image_uniqueness", cover_errs)

    # 7c. 图文封面真实本地图前置闸门 (C7b)
    cover_asset_errs = []
    if content_only and has_deck:
        try:
            deck_obj = json.load(open(deck_path, encoding="utf-8"))
        except Exception as exc:
            deck_obj = {}
            cover_asset_errs.append(f"invalid deck.json: {exc}")
        tpl = deck_obj.get("template") or {}
        cov = deck_obj.get("cover") or {}
        has_cov = cov.get("has_cover") if isinstance(cov.get("has_cover"), bool) else (tpl.get("cover_mode") == "graphical")
        bg_mode = cov.get("bg_mode") or ("bg_image" if tpl.get("cover_mode") == "graphical" else "bg_color")
        if has_cov and bg_mode == "bg_image":
            slots = ((cov.get("media") or {}).get("slots")) or []
            if not slots:
                cover_asset_errs.append("bg_image cover missing cover.media.slots[0]")
            else:
                src = (slots[0] or {}).get("src") or ""
                if not src:
                    cover_asset_errs.append("cover slot 1 missing src")
                elif src.startswith("data:image/svg+xml") or src.startswith("data:"):
                    cover_asset_errs.append("cover slot 1 uses SVG/data-URI placeholder instead of real local image")
                elif src.startswith("http://") or src.startswith("https://"):
                    cover_asset_errs.append(f"cover slot 1 uses remote URL '{src}' instead of real local image")
                else:
                    resolved = None
                    for base in (post_dir, os.path.join(XHS_ROOT, "tools")):
                        cand = os.path.abspath(os.path.join(base, src))
                        if os.path.isfile(cand):
                            resolved = cand
                            break
                    if not resolved:
                        cover_asset_errs.append(f"cover slot 1 asset '{src}' not found on disk")
                    elif not resolved.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                        cover_asset_errs.append(f"cover slot 1 asset '{src}' must be jpg/jpeg/png/webp")
    record("graphical_cover_real_asset", cover_asset_errs)

    # 8. text.md 必备段落
    record(
        "text_md_sections",
        [f"text.md missing '{s}'" for s in R["text_md_required_sections"] if s not in text_md],
    )

    # 9. QS 排名溯源 + 事实 90 天新鲜度
    trace = []
    fresh_errs = []
    fs_path = os.path.join(post_dir, "02_fact_sheet.md")
    if os.path.exists(fs_path):
        fs_text = open(fs_path, encoding="utf-8").read()
        if R["fact_traceability"]["enforce_qs_ranks"]:
            fact_ranks = set(RANK_IN_FACTS.findall(fs_text))
            post_ranks = {g for mt in QS_IN_POST.finditer(combined) for g in mt.groups() if g}
            trace = [
                f"QS {r} cited in post but not found in 02_fact_sheet.md"
                for r in sorted(post_ranks - fact_ranks, key=int)
            ]
        max_days = R["fact_traceability"].get("fact_freshness_max_days", 90)
        ref_date = _post_ref_date(post_id)
        for dm in re.finditer(r"\b(20\d{2}-\d{2}-\d{2})\b", fs_text):
            try:
                dt = datetime.date.fromisoformat(dm.group(1))
                age = (ref_date - dt).days
                if age > max_days:
                    fresh_errs.append(f"fact verification date {dt} is {age}d old (>{max_days}d)")
            except ValueError:
                pass
    record("qs_rank_traceability", trace)
    record("fact_freshness_90d", sorted(set(fresh_errs)))

    # 10. 跨地区词汇串台白名单差分闸门 (C2b)
    leak_errs = []
    if brief_md.strip() or (os.path.exists(fs_path) and fs_text.strip()):
        brief_whitelist = "\n".join(line for line in brief_md.splitlines() if "防撞题" not in line)
        fs_whitelist = fs_text if os.path.exists(fs_path) else ""
        upstream_whitelist = f"{brief_whitelist}\n{fs_whitelist}"
        title_str = m.group(1).strip() if m else ""
        body_hash_str = f"{m_body.group(1)}\n{m_body.group(2)}" if m_body else ""
        downstream_public = f"{title_str}\n{body_hash_str}\n{visible}"
        up_regs = {r for r, kws in REGION_KEYWORDS.items() if any(k in upstream_whitelist for k in kws)}
        dn_regs = {r for r, kws in REGION_KEYWORDS.items() if any(k in downstream_public for k in kws)}
        for leaked_reg in sorted(dn_regs - up_regs):
            leak_errs.append(
                f"region '{leaked_reg}' appears in slides/body/hashtags without appearing in 01_brief.md (excl. 防撞题) or 02_fact_sheet.md"
            )
    record("cross_region_leak", leak_errs)

    # 11. 页眉页脚极简留白闸门（Less is More：禁塞事实/排名/汇率与总结句）
    chrome_errs = []
    if content_only and has_deck:
        slot_max = R.get("chrome", {}).get("slot_max_chars", 16)
        for s_idx, s in enumerate(deck_obj.get("slides", []), start=2):
            sid = s.get("id") or f"slide-{s_idx:02d}"
            for field in ("top_left", "top_mid", "bottom_left", "bottom_right"):
                raw_val = str(s.get(field) or "")
                cleaned = re.sub(r"^[‹📁📌\s]+", "", raw_val).strip()
                if len(cleaned) > slot_max:
                    chrome_errs.append(f"{sid}.{field} exceeds {slot_max} chars ({len(cleaned)}): '{cleaned}'")
            for quiet_field in ("top_mid", "bottom_right"):
                qval = str(s.get(quiet_field) or "").strip()
                if qval and (len(qval) > slot_max or re.search(r"[，。！？；：]|(?:\d+\s*(?:万|SGD|AUD|USD|MYR|NZD|#\d+))", qval)):
                    chrome_errs.append(f"{sid}.{quiet_field} has sentence/factual noise (keep chrome quiet): '{qval}'")
    record("chrome_brevity", chrome_errs)

    status = "PASS" if not errors else "FAIL"
    chash = content_hash(post_dir)
    mode_label = "content-only (deck.json)" if content_only else "legacy-html (index.html)"
    report = {
        "post_id": post_id,
        "mode": mode_label,
        "gate": "preflight_gate.py (machine gate #1)",
        "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "slide_count": n,
        "status": status,
        "content_hash": chash,
        "checks": checks,
        "errors": errors,
    }
    with open(os.path.join(post_dir, "04_preflight_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    sync_decks_catalog()
    print(f"[Preflight] {post_id} [{mode_label}]: {status} ({n} slides) content_hash={chash}")
    for e in errors:
        print(f"   ❌ {e}")
    return status == "PASS"


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    ok = all([audit_post(p) for p in sys.argv[1:]])
    sys.exit(0 if ok else 1)
