# 大熙教育 · 小红书出稿仓库

- 每日出稿：使用 skill `daxi-daily-post`（`.agents/skills/daxi-daily-post/SKILL.md`）。
- 每日早间政策雷达：使用 skill `daxi-policy-radar`（`.agents/skills/daxi-policy-radar/SKILL.md`），优先直读 Gmail `Digest - Elite` 早报并增量去重（断更超 48h 自动预警并兜底轻扫），结果写入 `radar/radar_log.md` 并同步 iCloud `XHS_Ready/_Radar/latest.txt`；仅 S 级经用户确认后插队顶替常规坑位。
- 选题池与排期：`config/topic_pool.json`（单一选题库）+ `scripts/topic_pool.py`（`suggest` / `plan` / `consume`）+ `tools/topics_dashboard.html`（算法透视与未来 10 天排期面板）。
- 流程与权责：`config/pipeline.md`。写稿规则：`config/brand.md`、`config/editorial.md`。机器规则唯一来源：`config/rules.json`。
- 子智能体：`.agents/agents/daxi-intel-researcher`（事实核查）、`.agents/agents/daxi-supervisory-critic`（独立审核，只读）。
- 编排器不得自己核事实、不得自己写审核结论；`scripts/publish_gate.py` 不通过的帖子不得发布。
- `_archive/` 是历史遗留，不要读取或引用。

