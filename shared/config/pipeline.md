# 大熙教育 · 出稿流水线（3 方分权 + 2 道机器闸门 + Content-Only 零触控自动导出）

> **原则**：写稿的人不核事实，写稿的人不批准发布。平时出稿只产结构化内容（`text.md` + `deck.json`），通过 `autofit_deck.py` 自动套用预设并测算最佳字号留白；通过独立审核与 `publish_gate.py` 后，立即由 `export_ready.py` 无头导出 JPG 并同步手机 iCloud 发布包。关键约束交给代码与 Lifecycle Hooks，不靠自觉。

```mermaid
flowchart LR
  P1["① 立项<br/>编排器"] --> F["② 事实核查<br/>daxi-intel-researcher"]
  F -->|"02_fact_sheet.md"| P2["③ 写稿 Content-Only<br/>text.md + deck.json + autofit_deck"]
  P2 --> G1{"④ preflight_gate<br/>Playwright DOM 校验"}
  G1 -->|"FAIL"| P2
  G1 -->|"PASS + 内容哈希"| C["⑤ 独立审核<br/>daxi-supervisory-critic"]
  C -->|"VETO"| P2
  C -->|"APPROVED + AUDITED_HASH"| G2{"⑥ publish_gate<br/>机器"}
  G2 --> D["⑦ 自动无头导出 JPG & iCloud<br/>xhs/scripts/export_ready.py"]
  D --> R["发布 → 云端工作台回流数据"]
```

## 三方权力（谁能写什么）

| 角色 | 是谁 | 可以写 | 不得写 |
| :--- | :--- | :--- | :--- |
| **生产** | 编排器（主对话 / `xhs/scripts/workflows/daily_pair.py`） | `01_brief.md`、`text.md`、`deck.json`、封面底图、`critic_audit.md`（仅转录） | `02_fact_sheet.md` 的事实内容；任何审核结论 |
| **事实** | `daxi-intel-researcher`（只读 + 联网） | 回传 fact sheet（编排器原样保存为 `02_fact_sheet.md`） | 文案 |
| **审核** | `daxi-supervisory-critic`（只读 + 联网 + 看图） | 结论（APPROVED / VETO_REJECT + 证据） | 任何文件（无写权限，无法自己改稿掩盖问题） |

## 两道机器闸门 + Lifecycle Hooks（为什么无法绕过）

| 防线 | 检查 | 防的是什么 |
| :--- | :--- | :--- |
| `xhs/scripts/preflight_gate.py` | 规则全部来自 `xhs/config/rules.json`：标题、正文+标签字数、违禁词、装饰英文、页数页码、Playwright DOM 溢出、**字号下限与单字孤行**、**地区上限**、**对照页数差（仅A/B期）**、**封面图去重**、**QS 排名溯源**、**事实 90 天新鲜度** | 低级错误；图文不一致；主笔自己编数字；隐藏溢出与丑排版 |
| `xhs/scripts/publish_gate.py` | preflight PASS 且哈希一致；**直接读取 critic 对话的原始记录**，要求 critic 对**当前内容哈希**的最后结论是 APPROVED | 伪造审核结论；审完再偷偷改稿 |
| `.agents/hooks.json` | `SessionStart` 注入当前进度；`PreToolUse` 硬拦截遗留历史目录读取；`Stop` 阻止带着 preflight FAIL 结束 | 误读历史垃圾；未修完闸门报错就收工 |

## 工位细则
1. **立项**：查 `xhs/tracker/posts_master.csv` 防撞题；按 `xhs/config/topic_pool.json` 与排期确定体裁和梯队（封面默认浅底 `Cover_B_Typography`）；按 `xhs/templates/01_brief.md` 填写。
2. **事实核查**：调用 `daxi-intel-researcher`，给它 brief 和 `shared/knowledge/facts_2026.md`。fact sheet 必须是声明表格式（`xhs/templates/02_fact_sheet.md`）。核查到的新事实同步回 `shared/knowledge/facts_2026.md`。
3. **写稿（Content-Only + 自动排版）**：遵守 `shared/config/brand.md`（含 5 秒低门槛情景收口）和 `xhs/config/editorial.md`，只写 `text.md` 与 `deck.json`（符合 `xhs/templates/deck_schema.json`）；随后运行 `python3 xhs/scripts/autofit_deck.py xhs/posts/<id> --apply-preset auto` 从 `xhs/config/design_presets.json` 自动轮换 4 套浅底排版预设并适配字号留白。
4. **preflight**：`python3 xhs/scripts/preflight_gate.py xhs/posts/<id>`。FAIL 退回第 3 步。PASS 时记下输出的 `content_hash`（同时自动更新 `xhs/tools/decks_catalog.js`）。
5. **独立审核**：按 `xhs/templates/critic_request.md` 调用 `daxi-supervisory-critic`（同一天中午 + 晚上两篇合并送审一次）。VETO → 回到第 3 步修改 → 重跑 preflight → 把**新哈希**发给**同一个 critic** 复审。APPROVED → 按 `xhs/templates/critic_audit.md` 转录（必须含 `conversation://<critic 对话 id>`）。
6. **publish + 自动导出与手机同步**：`python3 xhs/scripts/publish_gate.py xhs/posts/<id>` 显示 ✅ 后，立即运行 `python3 xhs/scripts/export_ready.py xhs/posts/<id>` 无头导出 `01.jpg..NN.jpg`（1080×1440）并同步 `caption.txt` / `pinned_comment.txt` 至 iCloud `XHS_Ready/<id>/`（`xhs/tools/dashboard.html` 仍保留用于桌面按需微调）。发布后用云端工作台或 `xhs/scripts/log_metrics.py add` 录入数据并自动同步 `xhs/tracker/posts_master.csv`。
