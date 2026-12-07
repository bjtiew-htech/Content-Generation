#!/usr/bin/env python3
"""
渲染：支持 index.html（传统模式）或 deck.json（Content-Only 按需导出模式），
将每个 .poster 导出为 01.jpg..NN.jpg（1080×1440，JPEG q95），清理多余旧图，并写 .render_manifest.json。

用法：
  python3 scripts/render_deck.py posts/261031-01
  python3 scripts/render_deck.py posts/261109-01 --from-deck
"""
import argparse
import datetime
import json
import os
import shutil
import subprocess
import sys

from PIL import Image

from common import RENDER_MJS, REPO_ROOT, load_rules, sha256_file, slide_images


def render_post(post_dir: str, from_deck: bool = False) -> None:
    rules = load_rules()
    W, H = rules["slides"]["width"], rules["slides"]["height"]
    post_dir = os.path.abspath(post_dir)
    html_path = os.path.join(post_dir, "index.html")
    deck_path = os.path.join(post_dir, "deck.json")

    if from_deck or (not os.path.exists(html_path) and os.path.exists(deck_path)):
        if not os.path.exists(deck_path):
            raise FileNotFoundError(f"Missing deck.json in {post_dir}")
        source_path = deck_path
        source_kind = "deck.json"
    elif os.path.exists(html_path):
        source_path = html_path
        source_kind = "index.html"
    else:
        raise FileNotFoundError(f"Missing index.html and deck.json in {post_dir}")

    source_hash = sha256_file(source_path)
    out_tmp = os.path.join(post_dir, "_render_tmp")
    shutil.rmtree(out_tmp, ignore_errors=True)
    res = subprocess.run(
        ["node", RENDER_MJS, source_path, "--out", out_tmp],
        check=True, cwd=REPO_ROOT, capture_output=True, text=True,
    )
    pngs = json.loads(res.stdout.strip().splitlines()[-1])["files"]
    if not pngs:
        raise RuntimeError(f"No .poster rendered in {source_path}")

    for idx, png in enumerate(pngs, start=1):
        with Image.open(png) as im:
            rgb = im.convert("RGB")
            if rgb.size != (W, H):
                raise RuntimeError(f"{png} size {rgb.size} != ({W}, {H})")
            rgb.save(os.path.join(post_dir, f"{idx:02d}.jpg"), "JPEG", quality=95, optimize=True)
    shutil.rmtree(out_tmp, ignore_errors=True)

    for jpg in slide_images(post_dir):
        if int(os.path.basename(jpg)[:2]) > len(pngs):
            os.remove(jpg)
            print(f"  [cleanup] removed stale {os.path.basename(jpg)}")

    if sha256_file(source_path) != source_hash:
        raise RuntimeError(f"{source_kind} changed during render — re-run render_deck.py")

    manifest = {
        "source": source_kind,
        "index_html_sha256": source_hash if source_kind == "index.html" else None,
        "deck_json_sha256": source_hash if source_kind == "deck.json" else None,
        "slide_count": len(pngs),
        "images": {os.path.basename(p): sha256_file(p) for p in slide_images(post_dir)},
        "rendered_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    with open(os.path.join(post_dir, ".render_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"[Render] {os.path.basename(post_dir)} ({source_kind}): {len(pngs)} cards → 01.jpg..{len(pngs):02d}.jpg")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("targets", nargs="+", help="post directories")
    ap.add_argument("--from-deck", action="store_true", help="render from deck.json even if index.html exists")
    args = ap.parse_args()
    for target in args.targets:
        render_post(target, from_deck=args.from_deck)
