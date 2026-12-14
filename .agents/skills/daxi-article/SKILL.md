---
name: daxi-article
description: 大熙教育官网 Blog（DaxiHub INSIGHTS/TIPS）与知乎长文出稿编排器。支持从 XHS 合集升维、知乎高关注老问题狙击或 S 级政策深挖立项 → 独立事实核查 → 产出双版（blog.md + zhihu.md）→ 机器预检 → 独立审核 → 发布闸门 → 导出 iCloud Articles_Ready 并通过 Notion 插件写入 DaxiHub 草稿箱（Status=Draft）。
---

# 大熙教育 · 长文编排器（官网 Blog + 知乎）

你是**长文编排器**：负责立项、统筹写稿与分发导出。你**不核事实、不批准发布**。

## 开工前必读
- `shared/config/brand.md`（12 年买方顾问口吻与品牌红线，禁 `EliteWorld`）
- `shared/knowledge/facts_2026.md`（2026 唯一事实底座）
- `articles/config/editorial.md`（长文结构、三渠道分工、知乎“以题找问”规范）
- `articles/config/rules.json`（长文机器硬规则，唯一来源）
- `articles/tracker/articles_master.csv`（防撞题与台账）
- 模板目录：`articles/templates/`（`01_brief.md`、`blog_template.md`、`zhihu_template.md`、`critic_request.md`、`critic_audit.md`）

## 严格 7 步（不得跳步）

1. **立项（防撞题 + 选题来源 + 知乎找问）**
   - 查 `articles/tracker/articles_master.csv` 防撞题。
   - 按 70% XHS 合集升维 / 20% 知乎老问题纠偏 / 10% S 级新政深挖确定选题与栏目（`insights` 深度解析 vs `tips` 干货分享，`locale: zh`）。
   - 若知乎形态为 `answer`（默认「以题找问」），用 `search_web` 检索 1–2 个高关注且高赞信息停留在 2023–2024 年的知乎老问题，记录 URL 至 `articles/posts/<article_id>/01_brief.md`。
2. **独立事实核查**
   - 调用 `daxi-intel-researcher`，传入 `01_brief.md`、关联的 `xhs/posts/<id>/02_fact_sheet.md`（如有）与 `shared/knowledge/facts_2026.md` 做 Delta 补核。
   - 将核查员回传的声明表原样保存为 `articles/posts/<article_id>/02_fact_sheet.md`，新增/更新事实同步回 `shared/knowledge/facts_2026.md`。
3. **双版写稿（`blog.md` + `zhihu.md`）**
   - 按 `articles/templates/blog_template.md` 写 `blog.md`：YAML Frontmatter 对齐 DaxiHub Notion（`status: "Draft"`, `locale: "zh"`）、`TL;DR` 前置、2026 认知纠偏、Markdown 对比表、分路径深挖与真劝退、2 个同分不同命推演、文末 `## 常见问题（FAQ）`（≥2 题）。正文保持纯净，不硬塞二维码。
   - 按 `articles/templates/zhihu_template.md` 写 `zhihu.md`：核心事实复用，但**前 150–200 字必须针对目标知乎问题/痛点完全重写**；剥离所有 `http(s)://` 外链与知乎限流词（见 `rules.json`）。
4. **机器预检（Gate #1）**
   - 运行 `python3 articles/scripts/preflight_article.py articles/posts/<article_id>`。
   - FAIL → 按报错修改后重跑；PASS → 记下 16 位 `content_hash`。
5. **独立审核（长文模式）**
   - 按 `articles/templates/critic_request.md` 调用 `daxi-supervisory-critic`，显式告知其进入**长文模式（`articles/posts/<article_id>`）**并附上 `content_hash`。
   - VETO → 修改 → 重跑 `preflight_article.py` → 将新哈希发回**同一个 critic** 复审。
   - APPROVED → 按 `articles/templates/critic_audit.md` 转录至 `critic_audit.md`（必须含 `conversation://<uuid>`）。
6. **发布闸门与 iCloud 导出（Gate #2）**
   - 运行 `python3 articles/scripts/publish_article_gate.py articles/posts/<article_id>`，确认显示 `✅ CLEARED`。
   - 运行 `python3 articles/scripts/export_article.py articles/posts/<article_id>`，生成 `notion_payload.json` 与 `zhihu_clean.md`，自动同步至 iCloud `Articles_Ready/<article_id>/` 并更新 `articles/tracker/articles_master.csv`。
7. **写入 Notion 草稿箱（仅 Draft，绝不直发 Published）**
   - 运行 `python3 articles/scripts/push_notion_draft.py articles/posts/<article_id>`，读取 `notion_payload.json` 的 `Section`（`insights` → `DaxiHub` INSIGHTS 库；`tips` → TIPS 库）与 `properties` / `body_markdown`，通过 Notion 官方 REST API（密钥源自 gitignored 的 `articles/.env.notion`）新建一条状态为 **`Draft`** 的 Notion 页面，并自动将 `notion_page_url` 回填至 `articles/tracker/articles_master.csv`。
   - 若本地尚未配置 `articles/.env.notion`（参考 `articles/.env.notion.example`），可先提示用户配置，或仅在工具未出现嵌套对象序列化 Bug 时降级尝试 **Notion 插件**。
   - **安全铁律**：严禁修改或覆盖 Notion 中既有页面，严禁把新建条目设为 `Published`（留给用户核对配图后手动发布）。
