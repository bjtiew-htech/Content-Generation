# 大熙教育 · 内容生产与多渠道发布工作区（Content Generation）

- 目录分工：`shared/`（事实库、政策雷达、品牌口径、Hooks）、`xhs/`（小红书图文流水线与台账）、`articles/`（知乎与官网 Blog 长文）、`dashboard/`（Cloudflare 云端工作台）。
- 小红书每日出稿：使用 skill `daxi-daily-post`（`.agents/skills/daxi-daily-post/SKILL.md`）。
- 官网 Blog & 知乎长文：使用 skill `daxi-article`（`.agents/skills/daxi-article/SKILL.md`），写稿规则 `articles/config/editorial.md`，机器规则唯一来源 `articles/config/rules.json`，台账 `articles/tracker/articles_master.csv`；经 `articles/scripts/publish_article_gate.py` 放行后方可导出并写入 Notion 草稿（`Status=Draft`）。
- 每日早间政策雷达：使用 skill `daxi-policy-radar`（`.agents/skills/daxi-policy-radar/SKILL.md`），优先直读 Gmail `Digest - Elite` 早报并增量去重（断更超 48h 自动预警并兜底轻扫），结果写入 `shared/radar/radar_log.md` 并同步 iCloud `XHS_Ready/_Radar/latest.txt`；日常固定产出 `-01` / `-02` 两篇，仅当命中 S 级实锤时额外加更第 3 篇 `<YYMMDD>-03`（每日定时任务自动加更，手工仅查雷达时先待用户确认）。
- 选题池与排期：`xhs/config/topic_pool.json`（单一选题库）+ `xhs/scripts/topic_pool.py`（`suggest` / `plan` / `consume`）+ `dashboard/ui/topics_dashboard.html`（云端工作台）。
- 流程与权责：`shared/config/pipeline.md`。品牌口径：`shared/config/brand.md`。小红书写稿规则：`xhs/config/editorial.md`。机器规则唯一来源：`xhs/config/rules.json`。
- 子智能体：`.agents/agents/daxi-intel-researcher`（事实核查）、`.agents/agents/daxi-supervisory-critic`（独立审核，只读）。
- 编排器不得自己核事实、不得自己写审核结论；`xhs/scripts/publish_gate.py` 不通过的帖子不得发布。
- `_archive/` 是历史遗留，不要读取或引用。

