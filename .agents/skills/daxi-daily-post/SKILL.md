---
name: daxi-daily-post
description: 大熙教育小红书每日出稿编排器。生成当天中午（本申硕）与晚上（高申本&家长）两篇帖子时使用：立项 → 独立事实核查 → 写稿（Content-Only deck.json）→ 机器预检 → 独立审核 → 发布闸门 → Dashboard 按需导出 JPG → 记录数据。
---

# 大熙教育 · 每日出稿编排器

你是**编排器**：负责立项、写稿、调度。你**不核事实、不批准发布**。完整流程与权责见 `shared/config/pipeline.md`。

## 开工前必读
- `shared/config/pipeline.md`（流程与权责）
- `shared/config/brand.md`、`xhs/config/editorial.md`（怎么写）
- `xhs/config/rules.json`（机器硬规则，唯一来源 —— 不要在别处抄写数值）
- `xhs/templates/deck_schema.json`（Content-Only `deck.json` 数据结构）
- `xhs/config/design_presets.json`（锁定浅底高对比视觉预设 `Cover_B_Typography` 与零触控自动导出配置）
- `xhs/experiments/` 下当期实验备注（如有）
- `xhs/tracker/posts_master.csv`（防撞题）、`shared/config/admissions_calendar.json`（当月读者最急什么）、`xhs/config/topic_pool.json`（选题池，可用 `python3 xhs/scripts/topic_pool.py suggest` 查看透明打分推荐与 40/35/25 纠偏）
- `shared/radar/radar_log.md`（先看当日早间政策雷达；若当日尚未入库，优先通过 Gmail 插件直读最新一封 `label:"Digest - Elite"` 早报并按 `daxi-policy-radar` 去重评级，断更超 48h 须预警）

## 模式说明：Content-Only 出稿（零触控自动排版与 iCloud 导出）
- 正常出稿只需生成 `text.md` + `deck.json`（无需手写 600 行 `index.html`）。
- 也可以直接通过 `run_workflow` 手动触发 `xhs/scripts/workflows/daily_pair.py` 并行跑完双帖。
- 写完 `deck.json` 后运行 `xhs/scripts/autofit_deck.py` 自动套用预设并测算最佳字号留白；通过 `publish_gate.py` 后，立即运行 `xhs/scripts/export_ready.py` 无头导出 `01.jpg..NN.jpg` 并同步至 iCloud `XHS_Ready/<id>/`（含 `caption.txt` 与 `pinned_comment.txt` 供手机直接复制发帖）。`xhs/tools/dashboard.html` 保留作为桌面端可选精修工坊。

## 步骤（不得跳步，不得调换顺序）
1. **立项**：先运行 `python3 xhs/scripts/cloud_sync.py pull` 同步云端 D1 最新的「已发 / 未发」状态、回流指标、灵感箱与关键词包（若离线或未配置 `dashboard/.env.cloud` 则回退本地数据并继续），再核对 `shared/radar/radar_log.md` 当日最新记录（若当日尚未同步，先用 Gmail 插件快速读最新一封 `label:"Digest - Elite"` 早报并做 S/A/B 去重；若 Spark 断更超 48 小时先提醒用户）。若命中尚未处理的 **S 级插队候选**且用户未明确指示跳过或插队，先停下来向用户确认是否顶替对应赛道坑位；常规选题运行 `python3 xhs/scripts/topic_pool.py suggest` 从 `xhs/config/topic_pool.json` 选取当日 Top 候选（也可打开云端工作台或 `dashboard/ui/topics_dashboard.html` 可视化核对打分逻辑与未来排期）；若有与今日选题相关的 **A 级微调**，记录并在第 2 步一并交给事实核查员。确认选题后，按 `xhs/templates/01_brief.md` 写 `xhs/posts/<YYMMDD-XX>/01_brief.md`。
2. **事实核查**：调用子智能体 `daxi-intel-researcher`（定义在 `.agents/agents/`）。把它的回复**原样**保存为 `02_fact_sheet.md`；新发现的事实同步回 `shared/knowledge/facts_2026.md`。
3. **写稿（Content-Only + 自动套浅底预设与排版）**：写 `text.md` + `deck.json`（严格符合 `xhs/templates/deck_schema.json`，只引用 `02_fact_sheet.md` 里的数字；**封面默认统一锁定 `Cover_B_Typography` 浅底高对比纯排版**，禁暗底/混色底图；**末页与正文结尾给出 5 秒可回的 2–3 选 1 情景自测题 + 同合集连看引导**，严禁诱导留言换奖励；同时严格遵守下方「排版与信息层级规范」及「人味与表达节奏规范」），随后运行 `python3 xhs/scripts/autofit_deck.py xhs/posts/<id> --apply-preset auto`（自动在 4 套浅底预设间轮换并适配最佳字号留白；仅当 brief 显式特批时才指定特定预设）。
4. **预检**：`python3 xhs/scripts/preflight_gate.py xhs/posts/<id>`。FAIL → 回第 3 步。PASS → 记下 `content_hash`（同时会自动刷新 `xhs/tools/decks_catalog.js`）。
5. **独立审核**：按 `xhs/templates/critic_request.md` 调用 `daxi-supervisory-critic`（当天两篇合并送审）。
   - VETO → 按返工指令修改 → 重跑 `autofit_deck.py`（如需）与第 4 步 → 把**新哈希**发给**同一个** critic 复审。
   - APPROVED → 按 `xhs/templates/critic_audit.md` 写 `critic_audit.md`（含 `conversation://<critic id>`）。
6. **发布闸门**：`python3 xhs/scripts/publish_gate.py xhs/posts/<id>`。只有 ✅ 才能更新 `xhs/tracker/posts_master.csv`、`xhs/LOGBOOK.md`，并在对应选题来自 `xhs/config/topic_pool.json` 时运行 `python3 xhs/scripts/topic_pool.py consume <topic_id> <post_id>` 标记已用并刷新 `dashboard/ui/topics_catalog.js`；随后运行 `python3 xhs/scripts/cloud_sync.py push-post <post_id> --status missed --topic-id <topic_id>`（非选题池的雷达S级插队帖省略 `--topic-id`）将新帖推送至云端工作台并标为「未发」。
7. **自动导出 JPG & iCloud 手机发布包**：立即运行 `python3 xhs/scripts/export_ready.py xhs/posts/<id>`（自动渲染 `01.jpg..NN.jpg` 并同步 `caption.txt` / `pinned_comment.txt` 到 iCloud `XHS_Ready/<id>/`；如需手动微调可再打开 `xhs/tools/dashboard.html`）。T+48h 用云端工作台或 `python3 xhs/scripts/log_metrics.py add ...` 录入数据。

## 排版与信息层级规范（Typography Design）
写 `deck.json` 时必须遵守以下 6 条视觉排版规范：
1. **标题克制（2 行法则）**：内页 `title_html` 控制在 **2 行、≤ 32 字**以内，避免 3 行超长标题压迫版心；上下留白由引擎固定 Y 轴锁定。
2. **2 级项目符号（禁分号堆砌）**：同一要点含 **≥ 2 所院校**、**≥ 2 条并列政策/门槛**或 **≥ 2 笔独立费用**时，严禁用 `；` 串在同一行，必须拆成 1 级主点（`• <b>主题</b>：`）+ 2 级子点（`◦ <b>院校/分项</b>：...`，单条 ≤ 45 字、1–2 行）。
3. **左对齐基准线一致**：同一张 `card` 或 `callout` 内视觉形式必须统一——要么全用挂钩缩进列表（`•` / `◦`），要么全用 1–2 段口语化短段，严禁“无圆点段落 + 有圆点列表”混排；暗坑/劝退卡可写作 `• <b>暗坑</b>：` + `• <b>🛑 劝退谁</b>：`，或用整段 `💬 大熙实话` 第一人称短段表达。
4. **加粗克制（≤ 30% 强调上限）**：每条只加粗“引导主语 + 1 个核心数字/红线”，正文其余保持常规字重，避免整段加粗失去视觉焦点。
5. **速查总表 ≤ 4 列 + `table_px` 解耦**：速查表控制在 **3–4 列**以内，字号由 `table_px`（`19–21px`）独立控制，避免窄列挤压断行。
6. **写完必跑 Auto-Fit**：写完 `deck.json` 后必须运行 `python3 xhs/scripts/autofit_deck.py xhs/posts/<id>` 自动优选字号与呼吸留白。

## 人味与表达节奏规范（Human Voice & Metric Restraint）
写稿时须同时落实 `shared/config/brand.md` 与 `xhs/config/editorial.md` 中的人味要求：
1. **第一人称买方口吻**：用"我 / 咱们 / 你"直接对话，先接住焦虑再掏数据；优先用 `💬 大熙实话` 讲透暗坑与明确劝退画像，不用冰冷说明书口吻。
2. **单页数字克制**：每张正文卡只留 **2–3 个真正改变决策的锚点数字**，用大白话讲透后果；完整细节留在 `02_fact_sheet.md` 与 3–4 列速查总表。
3. **叙事与要点交替**：Slide 02（开篇认知纠偏）与 Slide 07（同分不同命推演）优先采用自然短段叙事或顾问对话体，与中间路径页的 2 级结构化要点拉开阅读节奏。
4. **`text.md` 与卡片分工**：`### Body:` 写 2–3 段口语化顾问点评（前 50 字自然嵌入 SEO 关键词，讲清为什么发这篇与开放式讨论问题），不复读卡片列表；`text.md` 的标题、`### Body:` 与置顶评论严禁出现 `#` 或 `＃`（排名改写为 `QS第58`/`QS并列第46`/`第32`，以免占满小红书 10 个话题配额使文末真实 Hashtag 失效；`#N` 仅限 `02_fact_sheet.md` 与 `deck.json` 卡片使用），`### Hashtag:` 真实标签 ≤ 10 个；其余字数与合规边界见 `xhs/config/rules.json`。

## 禁止
- 自己写或修改审核结论；在 critic 批准后修改 `text.md` / `deck.json` / `index.html` / 封面图（哈希会变，publish_gate 会拦）。
- 使用 fact sheet 之外的排名、学费、政策数字。
- 子智能体不可用时自己代替它们 —— 应停下来告诉用户。
