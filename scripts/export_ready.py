#!/usr/bin/env python3
"""
Phase 1 自动导出与手机发布包同步器：
1. 默认先跑 publish_gate.verify_release(post_dir)，未通过审核绝对拒绝导出
2. 调用 render_deck.render_post(post_dir, from_deck=True) 无头导出 01.jpg..NN.jpg (1080×1440)
3. 解析 text.md 生成适合 iPhone 粘贴发布的 caption.txt 与 pinned_comment.txt
4. 自动同步 01.jpg..NN.jpg、text.md、caption.txt、pinned_comment.txt 至 iCloud Drive (config/design_presets.json -> export.icloud_ready_dir)

用法：
  python3 scripts/export_ready.py posts/261204-01 posts/261204-02
  python3 scripts/export_ready.py posts/261204-01 --no-icloud
"""
import argparse
import glob
import json
import os
import re
import shutil
import sys

from common import REPO_ROOT, load_rules, slide_images
from publish_gate import verify_release
from render_deck import render_post

PRESETS_JSON = os.path.join(REPO_ROOT, "config", "design_presets.json")


def _strip_md_emphasis(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    return text.strip()


def extract_mobile_texts(text_md: str) -> tuple[str, str]:
    title = ""
    m_title = re.search(r"1\.\s*\*\*([^*]+)\*\*\s*[*_]\(Selected", text_md)
    if m_title:
        title = m_title.group(1).strip()

    body = ""
    m_body = re.search(r"###\s*Body:\s*\n([\s\S]*?)\n---\s*\n###\s*Hashtag:", text_md)
    if m_body:
        body = _strip_md_emphasis(m_body.group(1))

    hashtags = ""
    m_hash = re.search(r"###\s*Hashtag:\s*\n([\s\S]*?)(?:\n---|\Z)", text_md)
    if m_hash:
        hashtags = m_hash.group(1).strip()

    pinned_txt = ""
    m_pin = re.search(r"###[^\n]*Pinned First Comment[^\n]*\n([\s\S]*?)(?:\n---|\Z)", text_md)
    if m_pin:
        pinned_txt = _strip_md_emphasis(m_pin.group(1)) + "\n"

    max_tags = load_rules().get("hashtags", {}).get("max_count", 10)
    for label, field in (("title", title), ("body", body), ("pinned_comment", pinned_txt)):
        if re.search(r"[#＃]", field):
            bad = re.findall(r"[#＃][^\s\n）)，,、。/；;：:]*", field)
            raise ValueError(
                f"Refusing to export caption: {label} contains '#' symbol(s) {bad} which hijack Xiaohongshu's {max_tags}-hashtag limit"
            )
    if "＃" in hashtags:
        raise ValueError("Refusing to export caption: ### Hashtag: uses full-width '＃'")
    real_tags = re.findall(r"#[^\s#]+", hashtags)
    if len(real_tags) > max_tags:
        raise ValueError(f"Refusing to export caption: {len(real_tags)} hashtags exceed limit {max_tags}")

    parts = [p for p in (title, body, hashtags) if p]
    caption_txt = "\n\n".join(parts) + ("\n" if parts else "")

    return caption_txt, pinned_txt


def _load_export_cfg() -> dict:
    if not os.path.exists(PRESETS_JSON):
        return {
            "icloud_ready_dir": "~/Library/Mobile Documents/com~apple~CloudDocs/XHS_Ready",
            "copy_text_md": True,
            "write_caption_txt": True,
            "write_pinned_comment_txt": True,
        }
    return json.load(open(PRESETS_JSON, "r", encoding="utf-8")).get("export") or {}


def export_post_ready(post_dir: str, skip_publish_gate: bool = False, sync_icloud: bool = True) -> bool:
    post_dir = os.path.abspath(post_dir)
    post_id = os.path.basename(post_dir)

    if not skip_publish_gate and not verify_release(post_dir):
        return False

    render_post(post_dir, from_deck=True)
    jpgs = slide_images(post_dir)
    if not jpgs:
        raise RuntimeError(f"No JPGs produced in {post_dir}")

    text_path = os.path.join(post_dir, "text.md")
    if not os.path.exists(text_path):
        raise FileNotFoundError(f"Missing text.md in {post_dir}")
    text_md = open(text_path, "r", encoding="utf-8").read()
    caption_txt, pinned_txt = extract_mobile_texts(text_md)

    cfg = _load_export_cfg()
    if cfg.get("write_caption_txt", True) and caption_txt.strip():
        with open(os.path.join(post_dir, "caption.txt"), "w", encoding="utf-8") as f:
            f.write(caption_txt)
    if cfg.get("write_pinned_comment_txt", True) and pinned_txt.strip():
        with open(os.path.join(post_dir, "pinned_comment.txt"), "w", encoding="utf-8") as f:
            f.write(pinned_txt)

    icloud_dest = None
    if sync_icloud and cfg.get("icloud_ready_dir"):
        icloud_root = os.path.expanduser(cfg["icloud_ready_dir"])
        icloud_dest = os.path.join(icloud_root, post_id)
        os.makedirs(icloud_dest, exist_ok=True)

        # Clean stale higher-numbered JPGs in iCloud target
        for old_jpg in glob.glob(os.path.join(icloud_dest, "[0-9][0-9].jpg")):
            if int(os.path.basename(old_jpg)[:2]) > len(jpgs):
                os.remove(old_jpg)

        for jpg in jpgs:
            shutil.copy2(jpg, os.path.join(icloud_dest, os.path.basename(jpg)))

        if cfg.get("copy_text_md", True):
            shutil.copy2(text_path, os.path.join(icloud_dest, "text.md"))
        if cfg.get("write_caption_txt", True) and caption_txt.strip():
            with open(os.path.join(icloud_dest, "caption.txt"), "w", encoding="utf-8") as f:
                f.write(caption_txt)
        if cfg.get("write_pinned_comment_txt", True) and pinned_txt.strip():
            with open(os.path.join(icloud_dest, "pinned_comment.txt"), "w", encoding="utf-8") as f:
                f.write(pinned_txt)

    if icloud_dest:
        print(f"[ExportReady] {post_id}: {len(jpgs)} JPGs + caption.txt + pinned_comment.txt → {icloud_dest}")
    else:
        print(f"[ExportReady] {post_id}: {len(jpgs)} JPGs + caption.txt + pinned_comment.txt rendered locally in {post_dir}")
    return True


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("targets", nargs="+", help="post directories (e.g. posts/261204-01)")
    ap.add_argument("--no-icloud", action="store_true", help="skip copying to iCloud XHS_Ready folder")
    ap.add_argument("--skip-publish-gate", action="store_true", help="skip publish_gate check (not recommended)")
    args = ap.parse_args()

    all_ok = True
    for t in args.targets:
        ok = export_post_ready(t, skip_publish_gate=args.skip_publish_gate, sync_icloud=not args.no_icloud)
        all_ok = all_ok and ok
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
