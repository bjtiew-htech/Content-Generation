#!/usr/bin/env python3
"""
Phase 1 自动化排版器：
1. 可选按 config/design_presets.json 自动轮换并写入锁定预设（--apply-preset auto|<preset_id>）
2. 调用 Playwright (tools/autofit.mjs) 自动测算并写入最均衡的字号与呼吸留白参数

用法：
  python3 scripts/autofit_deck.py posts/261204-01 --dry-run
  python3 scripts/autofit_deck.py posts/<id> --apply-preset auto
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys
import tempfile

from common import REPO_ROOT, XHS_ROOT, sync_decks_catalog

AUTOFIT_MJS = os.path.join(XHS_ROOT, "tools", "autofit.mjs")
PRESETS_JSON = os.path.join(XHS_ROOT, "config", "design_presets.json")


def load_presets() -> dict:
    with open(PRESETS_JSON, "r", encoding="utf-8") as f:
        return json.load(f)


def infer_cover_style(post_dir: str, deck: dict, presets_cfg: dict | None = None) -> str:
    brief_path = os.path.join(post_dir, "01_brief.md")
    if os.path.exists(brief_path):
        txt = open(brief_path, encoding="utf-8").read()
        if "Cover_A_Illustration" in txt:
            return "Cover_A_Illustration"
        if "Cover_B_Typography" in txt:
            return "Cover_B_Typography"
    tpl = deck.get("template") or {}
    cov = deck.get("cover") or {}
    if tpl.get("cover_mode") == "graphical" or cov.get("has_image") is True or cov.get("bg_mode") == "bg_image":
        return "Cover_A_Illustration"
    return (presets_cfg or {}).get("default_cover_style", "Cover_B_Typography")


def pick_auto_preset(post_dir: str, deck: dict, presets_cfg: dict) -> dict:
    track = deck.get("track") or ("undergrad" if os.path.basename(post_dir).endswith("-02") else "masters")
    cover_style = infer_cover_style(post_dir, deck, presets_cfg)
    bucket = ((presets_cfg.get("presets") or {}).get(track) or {}).get(cover_style) or []
    if not bucket:
        raise ValueError(f"No presets found for track={track}, cover_style={cover_style}")

    my_id = os.path.basename(os.path.abspath(post_dir))
    recent_rank = {}
    deck_paths = sorted(glob.glob(os.path.join(XHS_ROOT, "posts", "*", "deck.json")), reverse=True)
    rank = 0
    for dp in deck_paths:
        pid = os.path.basename(os.path.dirname(dp))
        if pid == my_id or not re.match(r"^\d{6}-\d{2}$", pid):
            continue
        try:
            other = json.load(open(dp, "r", encoding="utf-8"))
        except Exception:
            continue
        otpl = other.get("template") or {}
        preset_id = otpl.get("preset_id")
        if not preset_id:
            for cand in bucket:
                ctpl = cand.get("template") or {}
                if otpl.get("cover_variant") == ctpl.get("cover_variant") and otpl.get("palette") == ctpl.get("palette"):
                    preset_id = cand["id"]
                    break
        if preset_id and preset_id not in recent_rank:
            recent_rank[preset_id] = rank
            rank += 1

    # Least recently used (not seen at all -> highest priority)
    chosen = max(bucket, key=lambda c: recent_rank.get(c["id"], 10**6))
    return chosen


def find_preset_by_id(preset_id: str, presets_cfg: dict) -> dict:
    for track_map in (presets_cfg.get("presets") or {}).values():
        for bucket in track_map.values():
            for p in bucket:
                if p.get("id") == preset_id:
                    return p
    raise ValueError(f"Preset id '{preset_id}' not found in config/design_presets.json")


def apply_preset_to_deck(deck: dict, preset: dict) -> dict:
    out = json.loads(json.dumps(deck))
    tpl = out.setdefault("template", {})
    for k, v in (preset.get("template") or {}).items():
        tpl[k] = v
    tpl["preset_id"] = preset["id"]

    cov = out.setdefault("cover", {})
    for k, v in (preset.get("cover") or {}).items():
        cov[k] = v
    return out


def autofit_post(post_dir: str, apply_preset: str | None = None, dry_run: bool = False) -> bool:
    post_dir = os.path.abspath(post_dir)
    post_id = os.path.basename(post_dir)
    deck_path = os.path.join(post_dir, "deck.json")
    if not os.path.exists(deck_path):
        raise FileNotFoundError(f"Missing deck.json in {post_dir}")

    deck = json.load(open(deck_path, "r", encoding="utf-8"))
    chosen_preset = None
    if apply_preset:
        presets_cfg = load_presets()
        chosen_preset = (
            pick_auto_preset(post_dir, deck, presets_cfg)
            if apply_preset == "auto"
            else find_preset_by_id(apply_preset, presets_cfg)
        )
        deck = apply_preset_to_deck(deck, chosen_preset)

    tmp_path = None
    eval_target = deck_path
    try:
        if apply_preset:
            fd, tmp_path = tempfile.mkstemp(prefix=f"autofit_{post_id}_", suffix=".json")
            with os.fdopen(fd, "w", encoding="utf-8") as tf:
                json.dump(deck, tf, ensure_ascii=False, indent=2)
            eval_target = tmp_path

        cmd = ["node", AUTOFIT_MJS, eval_target, "--asset-dir", post_dir]
        res = subprocess.run(cmd, check=True, cwd=REPO_ROOT, capture_output=True, text=True)
        result = json.loads(res.stdout.strip().splitlines()[-1])
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)

    rec_tpl = result["recommended_template_typo"]
    rec_cov = result["recommended_cover_typo"]
    before = result["before_metrics"]
    after = result["after_metrics"]
    issues = result.get("remaining_issues") or []

    if not dry_run:
        deck.setdefault("template", {})["typo"] = rec_tpl
        cov = deck.setdefault("cover", {})
        cov_typo = cov.setdefault("typo", {})
        cov_typo["scale"] = rec_cov["scale"]
        if "line_height" in rec_cov:
            cov_typo["line_height"] = rec_cov["line_height"]
        if "letter_spacing" in rec_cov:
            cov_typo["letter_spacing"] = rec_cov["letter_spacing"]
        with open(deck_path, "w", encoding="utf-8") as f:
            json.dump(deck, f, ensure_ascii=False, indent=2)
            f.write("\n")
        sync_decks_catalog()

    mode_tag = "DRY-RUN" if dry_run else "APPLIED"
    preset_note = f" preset={chosen_preset['id']}" if chosen_preset else ""
    print(
        f"[Autofit] {post_id} [{mode_tag}]{preset_note}: "
        f"body(title={rec_tpl['title_px']}px, text={rec_tpl['body_px']}px, table={rec_tpl.get('table_px', 20.0)}px, space={rec_tpl['spacing_scale']}x) "
        f"cover(scale={rec_cov['scale']}x) | "
        f"fill median {before['body_median_fill']:.2f}→{after['body_median_fill']:.2f} "
        f"max {before['body_max_fill']:.2f}→{after['body_max_fill']:.2f} | "
        f"pass={after['all_pass']}"
    )
    for iss in issues:
        print(f"   ⚠️ {iss}")
    return after["all_pass"]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("targets", nargs="+", help="post directories (e.g. posts/261204-01)")
    ap.add_argument("--apply-preset", default=None, help="apply 'auto' or a specific preset id from config/design_presets.json")
    ap.add_argument("--dry-run", action="store_true", help="evaluate and print recommendations without modifying deck.json")
    args = ap.parse_args()

    all_ok = True
    for t in args.targets:
        ok = autofit_post(t, apply_preset=args.apply_preset, dry_run=args.dry_run)
        all_ok = all_ok and ok
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
