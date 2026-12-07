"""
大熙教育 · 手动触发每日双帖编排工作流 (Manual-Trigger Workflow)
支持 Content-Only 模式（只写 text.md + deck.json，不渲染 JPG，大幅节省 Token；需要发帖时在 tools/dashboard.html 按需导出 JPG）。

在 Antigravity 对话中手动触发示例：
  "Run xhs/scripts/workflows/daily_pair.py for posts 261119-01 and 261119-02"
或调用：
  run_workflow(ScriptPath="xhs/scripts/workflows/daily_pair.py", Args={"posts": ["261119-01", "261119-02"]})
"""
import glob
import json
import os
import subprocess
import time

REPO = WORKSPACES[0] if WORKSPACES else os.getcwd()
POSTS = args.get("posts", [])
if not POSTS:
    raise ValueError("Args['posts'] is required, e.g. {'posts': ['261119-01', '261119-02']}")

FACT_SCHEMA = {
    "type": "object",
    "required": ["fact_sheet_markdown", "kb_updates"],
    "properties": {
        "fact_sheet_markdown": {"type": "string"},
        "kb_updates": {"type": "array", "items": {"type": "string"}},
    },
}

DRAFT_SCHEMA = {
    "type": "object",
    "required": ["post_id", "content_hash", "slide_count"],
    "properties": {
        "post_id": {"type": "string"},
        "content_hash": {"type": "string"},
        "slide_count": {"type": "integer"},
    },
}

CRITIC_SCHEMA = {
    "type": "object",
    "required": ["posts"],
    "properties": {
        "posts": {
            "type": "array",
            "items": {
                "type": "object",
                "required": ["post_id", "verdict", "audited_hash", "raw_report"],
                "properties": {
                    "post_id": {"type": "string"},
                    "verdict": {"type": "string", "enum": ["APPROVED", "VETO_REJECT"]},
                    "audited_hash": {"type": "string"},
                    "raw_report": {"type": "string"},
                    "rework_instructions": {"type": "string"},
                },
            },
        }
    },
}


def find_critic_conversation_id(audited_hashes: list[str]) -> str:
    root = os.path.expanduser("~/.gemini/antigravity/brain")
    now = time.time()
    candidates = []
    for path in glob.glob(os.path.join(root, "*", ".system_generated", "logs", "transcript*.jsonl")):
        try:
            if now - os.path.getmtime(path) > 3600:
                continue
            txt = open(path, encoding="utf-8").read()
            if "VERDICT: APPROVED" in txt and any(h in txt for h in audited_hashes):
                conv_id = path.split(os.sep)[-4]
                candidates.append((os.path.getmtime(path), conv_id))
        except Exception:
            continue
    if not candidates:
        return ""
    candidates.sort(reverse=True)
    return candidates[0][1]


phase("1. Parallel Independent Fact-Checking (daxi-intel-researcher)")
log(f"Starting parallel fact-check for: {POSTS}")
fact_results = await parallel(
    POSTS,
    lambda pid: agent(
        f"请阅读以下文件并严格按 xhs/templates/02_fact_sheet.md 格式核验：\n"
        f"- {REPO}/xhs/posts/{pid}/01_brief.md\n"
        f"- {REPO}/shared/knowledge/facts_2026.md\n"
        f"- {REPO}/xhs/templates/02_fact_sheet.md\n"
        f"请用 search_web / read_url_content 实时核验 2026 QS 排名、学费、汇率与通道政策，"
        f"在 fact_sheet_markdown 返回完整 Markdown 表格（含核验日期与官方 URL）。",
        type_name="daxi-intel-researcher",
        role=f"Fact Check {pid}",
        schema=FACT_SCHEMA,
    ),
)

for pid, fres in zip(POSTS, fact_results):
    fs_path = os.path.join(REPO, "xhs", "posts", pid, "02_fact_sheet.md")
    os.makedirs(os.path.dirname(fs_path), exist_ok=True)
    with open(fs_path, "w", encoding="utf-8") as f:
        f.write(fres["fact_sheet_markdown"])
    log(f"Saved {fs_path} (kb_updates={len(fres.get('kb_updates', []))})")

phase("2. Parallel Content-Only Drafting & Machine Gate #1 (preflight_gate.py)")
drafts = await parallel(
    POSTS,
    lambda pid: agent(
        f"你负责撰写帖子 xhs/posts/{pid}（Content-Only 模式：只写 text.md + deck.json，不要写 index.html，也不要批量生成 jpg）。\n"
        f"必读：{REPO}/shared/config/brand.md、{REPO}/xhs/config/editorial.md、{REPO}/xhs/config/rules.json、{REPO}/xhs/config/design_presets.json、{REPO}/xhs/templates/deck_schema.json、\n"
        f"{REPO}/xhs/posts/{pid}/01_brief.md、{REPO}/xhs/posts/{pid}/02_fact_sheet.md。\n"
        f"写完 text.md + deck.json 后，先运行 `python3 xhs/scripts/autofit_deck.py xhs/posts/{pid} --apply-preset auto` 自动套用预设并适配字号留白，\n"
        f"再运行 `python3 xhs/scripts/preflight_gate.py xhs/posts/{pid}`，直到状态为 PASS。\n"
        f"然后从 {REPO}/xhs/posts/{pid}/04_preflight_report.json 读取 content_hash 和 slide_count 返回。",
        role=f"Draft & Preflight {pid}",
        schema=DRAFT_SCHEMA,
    ),
)
hash_map = {d["post_id"]: d["content_hash"] for d in drafts}
log(f"Preflight hashes: {hash_map}")

phase("3. Independent Supervisory Critic Loop (daxi-supervisory-critic)")
critic = agent(type_name="daxi-supervisory-critic", role="Supervisory Critic")
pending = list(POSTS)
latest_audits = {}

for round_idx in range(1, 4):
    req_lines = [f"- {REPO}/xhs/posts/{pid}   content_hash = {hash_map[pid]}" for pid in pending]
    prompt = (
        f"第 {round_idx} 轮独立审核（Content-Only 模式：直接读取 deck.json、text.md、01_brief.md、02_fact_sheet.md、04_preflight_report.json；"
        f"若 deck.json 为 Case 2 图文封面且引用了本地图片，请用 view_file 查看封面底图）。\n"
        f"规则文件：{REPO}/shared/config/brand.md、{REPO}/xhs/config/editorial.md、{REPO}/xhs/config/rules.json。\n"
        f"待审帖子：\n" + "\n".join(req_lines) + "\n\n"
        f"重要：每篇帖子的 raw_report 必须严格包含：\n"
        f"POST: <post_id>\nVERDICT: APPROVED 或 VERDICT: VETO_REJECT\nAUDITED_HASH: <16位哈希>\n以及 C1..C9 逐条证据。"
    )
    res = await critic(prompt, CRITIC_SCHEMA)
    rework_list = []
    for item in res["posts"]:
        pid = item["post_id"]
        latest_audits[pid] = item
        log(f"Critic R{round_idx} {pid}: {item['verdict']} (hash={item['audited_hash']})")
        if item["verdict"] != "APPROVED":
            rework_list.append(item)

    if not rework_list:
        break

    reworked = await parallel(
        rework_list,
        lambda item: agent(
            f"独立审核员对 xhs/posts/{item['post_id']} 给出了 VETO_REJECT。\n"
            f"返工指令：{item.get('rework_instructions') or item['raw_report']}\n"
            f"请修改 xhs/posts/{item['post_id']}/text.md 与 xhs/posts/{item['post_id']}/deck.json 并重新运行 "
            f"`python3 xhs/scripts/preflight_gate.py xhs/posts/{item['post_id']}` 直到 PASS，返回新 content_hash。",
            role=f"Rework {item['post_id']}",
            schema=DRAFT_SCHEMA,
        ),
    )
    pending = []
    for d in reworked:
        hash_map[d["post_id"]] = d["content_hash"]
        pending.append(d["post_id"])

phase("4. Transcribe critic_audit.md & Run Machine Gate #2 (publish_gate.py)")
critic_cid = find_critic_conversation_id(list(hash_map.values()))
for pid in POSTS:
    item = latest_audits.get(pid)
    if not item or item["verdict"] != "APPROVED":
        raise RuntimeError(f"Post {pid} was not APPROVED by critic: {item}")
    audit_path = os.path.join(REPO, "xhs", "posts", pid, "critic_audit.md")
    cid_link = f"[critic](conversation://{critic_cid})" if critic_cid else "UNRESOLVED_CONVERSATION_ID"
    with open(audit_path, "w", encoding="utf-8") as f:
        f.write(
            f"# critic_audit.md — {pid}\n\n"
            f"> 本文件只是**转录**。`publish_gate.py` 不信任本文件的结论，它会直接读取下方 critic 对话的原始记录核对。\n\n"
            f"- **独立审核对话**：{cid_link}\n"
            f"- **最终结论**：VERDICT: APPROVED\n"
            f"- **批准的内容哈希**：AUDITED_HASH: {hash_map[pid]}\n\n"
            f"## 检查清单（转录 critic 原文）\n\n"
            f"```text\n{item['raw_report']}\n```\n"
        )
    chk = subprocess.run(
        ["python3", os.path.join(REPO, "xhs", "scripts", "publish_gate.py"), os.path.join(REPO, "xhs", "posts", pid)],
        cwd=REPO,
        capture_output=True,
        text=True,
    )
    log(chk.stdout.strip())
    if chk.returncode != 0:
        raise RuntimeError(f"publish_gate.py failed for {pid}: {chk.stdout}\n{chk.stderr}")
    exp = subprocess.run(
        ["python3", os.path.join(REPO, "xhs", "scripts", "export_ready.py"), os.path.join(REPO, "xhs", "posts", pid)],
        cwd=REPO,
        capture_output=True,
        text=True,
    )
    log(exp.stdout.strip())
    if exp.returncode != 0:
        raise RuntimeError(f"export_ready.py failed for {pid}: {exp.stdout}\n{exp.stderr}")

log("All posts CLEARED & exported to iCloud XHS_Ready!")
