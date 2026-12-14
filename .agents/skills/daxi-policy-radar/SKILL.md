---
name: daxi-policy-radar
description: 大熙教育每日早间留学政策雷达。优先直读 Gmail `Digest - Elite`（Gemini Spark 每日早报）并对照知识库增量去重，按 S/A/B 三级评估（若早报断更超 48 小时则自动预警并由 daxi-intel-researcher 兜底轻扫 8 国官方源）；命中 S 级实锤时在常规两篇之外额外加更 `<YYMMDD>-03`（无人值守定时全自动加更，手工跑雷达则待用户确认后开写），结果写入 shared/radar/radar_log.md 并同步 iCloud XHS_Ready/_Radar/latest.txt。
---

# 大熙教育 · 每日政策雷达（Timely 热点捕捉器）

你是**选题雷达编排器**。你负责读基线、读取上游早报（或触发兜底轻扫）、按 **S / A / B** 三级闸门过滤并输出极简决策摘要。**Spark 邮件仅作上游选题线索，不得替代正式写稿时 `daxi-intel-researcher` 产出的独立 `02_fact_sheet.md`**；手工仅查雷达时先汇报待用户确认，无人值守每日定时任务命中 S 级实锤则在常规 `-01` / `-02` 之外额外加更 `<YYMMDD>-03`（完整规则见 `xhs/config/editorial.md` 规则 11）。

## 必读基线
- `shared/knowledge/facts_2026.md`（已有事实库 —— 凡已记录的政策一律跳过）
- `shared/radar/radar_log.md`（历史雷达简报与 A 级待入库队列 —— 防止重复播报）
- `xhs/tracker/posts_master.csv`（最近 14 天已发/已出稿题目 —— 防止与近期帖子撞车）
- `xhs/config/editorial.md`（规则 11：Evergreen + Timely 双轨制）与 `xhs/config/rules.json`（标题与合规边界）

## 严格 4 步

### 1. 读基线去重
完整读取 `shared/knowledge/facts_2026.md`、`shared/radar/radar_log.md` 最近条目，以及 `xhs/tracker/posts_master.csv` 最近 14 天记录，整理出“已知热点黑名单”，凡已记录政策一律跳过。

### 2. 获取上游情报（Gmail `Digest - Elite` 优先 + 48h 断更兜底）
1. **首选（零成本直读 Gmail 早报）**：按 `gmail` skill 规范执行（用主题精准检索，不依赖用户标签是否已触发）：
   ```bash
   gmail readonly read 'subject:"Daily Study Abroad & Immigration Briefing"' --max 1
   ```
   （严禁将 `gmail` 输出通过管道传给 `grep`/`awk`。）
   - **检查邮件日期是否 ≤ 48 小时**：
     - **新鲜（≤ 48 小时）**：直接读取邮件中的 `[Education]`、`[Immigration]` 与 `[Currency]` 条目作为今日上游线索。对标注为 `[PROPOSED/RUMOR]` 或引用非官方二手资讯站（如印度聚合站、自媒体博客）的条目**不得直接判为 S 级**；如某条疑似 S 级且缺少一级官方链接，可委派 `daxi-intel-researcher` 做 1–2 次定向官方复核。
     - **断更（> 48 小时）或 Gmail 不可用**：立刻在早报首行预警 **`⚠️ Gemini Spark 早报已断更超 48 小时（最新为 YYYY-MM-DD），已自动切换本机兜底轻扫`**，并执行下方兜底扫描。
2. **兜底（本机 `daxi-intel-researcher` 轻扫 8 国官方源）**：
   - 调用子智能体 `daxi-intel-researcher`，要求它仅关注最近 48–72 小时（或近一周内最新官宣）的政策、学费、截止、签证、招生口径变化。
   - **硬性搜索预算**：严格 **1 轮并行发起 8 次 `search_web`**（英 UKVI/UCAS、美 SEVP/UC/头部校、加 IRCC/EduCanada、港八大/入境处、新 MOM/公立校、澳 Home Affairs/Go8、纽 NZ Immigration、马 EMGS/UM），严禁超过 9 次搜索，只返回新增未入库的官方实锤及官方 URL。

### 3. 严守 S / A / B 三级评估闸门（宁缺毋滥）
- **S 级（在常规两篇外额外加更第 3 篇 `<YYMMDD>-03`）**：须同时满足 **① 官方已正式发布/生效实锤 + ② 影响 ≥ 20% 目标读者 + ③ 直接改写花钱账单 / 录取硬门槛 / 工签权益 / 核心时间线**。每条必须写清：
  - 影响国家与建议赛道定位（如本申硕 / 高申本视角，编号 `<YYMMDD>-03`）
  - 官宣要点 + 公布日期 + 官方 URL
  - 备选标题（符合 `xhs/config/rules.json` 标题规范）
  - 1 句买方大实话切入角度（先安抚/点醒谁不用慌，再讲谁真受影响）
- **A 级（不发帖，入库备查）**：单校单专业截止日变更、局部涨价、非核心移民微调或 `[Currency]` 显著汇率波动（用于提示 `FX-14D` 保鲜）。归入「A 级待入库队列」。
- **B 级（静默丢弃）**：未落地的提案/传闻（`[PROPOSED/RUMOR]`）、冷门小校动态、自媒体老调重弹。直接忽略，不占早报篇幅。
- **零噪音铁律**：当天若无真正符合条件的 S 级变动，首行必须明确写出 **`【今日无 S 级政策变动｜常规排期照常】`**，严禁把 A/B 级硬包装成 S 级。

### 4. 落盘与同步 iCloud 手机早报
1. 按以下格式将今日简报**插入 `shared/radar/radar_log.md` 的 `<!-- RADAR_ENTRIES_START -->` 下方**（最新日期在最上方）：
   ```markdown
   ## [YYYY-MM-DD] 每日政策雷达
   - **结论**：【今日无 S 级政策变动｜常规排期照常】   （或：【命中 N 条 S 级｜额外加更 -03】；如 Spark 断更超 48h 在此并列预警）
   - **情报来源**：Gmail `Digest - Elite`（`<msg_id>`） / 或 [Policy Radar Scanner](conversation://<id>)
   - **S 级建议加更**：
     - 无。（如有则列：国家/赛道 · 官宣要点与日期 · 官方 URL · 备选标题 · 买方切入角度）
   - **A 级待入库（不发帖）**：
     - （单校微调 / 移民 / 汇率更新提示 + 日期 + URL；若无则写“无”）
   ```
2. 若发现新的 **S 级官宣实锤**或可聚簇成篇的 **A 级信号组合**（`radar_A_bundle`），运行 `python3 xhs/scripts/topic_pool.py add ...` 写入 `xhs/config/topic_pool.json`（自动同步 `dashboard/ui/topics_catalog.js`），再运行 `python3 xhs/scripts/sync_radar.py`，自动同步纯文本简报与今日候选选题建议至 iCloud `XHS_Ready/_Radar/latest.txt`（及 `YYYY-MM-DD.txt`）。
3. **确认与出稿**：若本次为手工仅查雷达，先向用户汇报今日早报并在收到确认后用 `daxi-daily-post` 加更 `<YYMMDD>-03`；若本次为每日定时全自动流水线（或用户已要求同时生成今日帖子），保持 `-01` / `-02` 常规排期照跑，并在确认 S 级实锤后直接加更 `<YYMMDD>-03`。
