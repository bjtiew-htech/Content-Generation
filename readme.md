# 大熙教育 · 内容生产工作区（Content Generation）

> **常用入口（直接点开）**
> - **Cloudflare 云端工作台（线上）**：https://daxi-xhs-ops.bjtiew-tech.workers.dev
> - **本地选题排期工作台**：[`dashboard/ui/topics_dashboard.html`](dashboard/ui/topics_dashboard.html)
> - **小红书排版工坊 & 导图**：[`xhs/tools/dashboard.html`](xhs/tools/dashboard.html)

---

## 目录分工

```text
Content-Generation/
├── shared/      # 共享底座：2026 事实库 (facts_2026.md)、政策雷达、品牌口径、Lifecycle Hooks
├── xhs/         # 小红书日更流水线（12:30 本申硕 / 20:00 高申本&家长）→ iCloud XHS_Ready/
├── articles/    # 官网 Blog（DaxiHub INSIGHTS/TIPS）& 知乎长文 → iCloud Articles_Ready/ + Notion Draft
└── dashboard/   # Cloudflare Workers + D1 云端工作台
```

---

## 日常 3 个核心动作（在 Antigravity 对话里发指令即可）

### 1. 每日早间政策雷达
```text
按 daxi-policy-radar 跑今天政策雷达
```
- 优先直读 Gmail `Digest - Elite` 早报，写入 `shared/radar/radar_log.md` 并同步 iCloud `XHS_Ready/_Radar/latest.txt`。仅 S 级新政经你确认后插队。

### 2. 小红书每日双帖（`12:30 -01` ｜ `20:00 -02`）
```text
用 daxi-daily-post 生成今天双帖 xhs/posts/YYMMDD-01 和 xhs/posts/YYMMDD-02
```
- 自动完成：立项 → 事实核查 → 写稿（`text.md` + `deck.json` + 自动排版）→ `preflight_gate.py` → 独立审核 → `publish_gate.py` → `export_ready.py` 导出 JPG 到 iCloud `XHS_Ready/<id>/`。
- 发帖 48h 后，打开上方 **Cloudflare 云端工作台** 录入数据。

### 3. 官网 Blog & 知乎长文（每周 ~2 篇）
```text
用 daxi-article 生成一篇长文（题材：……）
```
- 自动完成：立项（支持 XHS 合集升维 / 知乎高关注问题 / S 级新政深挖）→ 事实核查 → 产出 `blog.md` + 改写开头的 `zhihu.md` → `preflight_article.py` → 独立审核 → `publish_article_gate.py` → `export_article.py` 同步 iCloud `Articles_Ready/<id>/` 并通过 Notion 插件写入 `DaxiHub` 对应 `INSIGHTS`/`TIPS` 草稿箱（`Status=Draft`）。

---

## 机器门禁与基础依赖

- **小红书门禁**：`xhs/scripts/preflight_gate.py`（规则源 `xhs/config/rules.json`）+ `xhs/scripts/publish_gate.py`
- **长文门禁**：`articles/scripts/preflight_article.py`（规则源 `articles/config/rules.json`）+ `articles/scripts/publish_article_gate.py`
- **本地依赖**：`npm install`（Playwright Chromium）；Python 依赖 `beautifulsoup4`、`Pillow`（长文脚本仅用 Python 标准库）。
