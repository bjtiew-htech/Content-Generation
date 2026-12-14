# critic_audit.md — 261209-02

> 本文件只是**转录**。`publish_gate.py` 不信任本文件的结论，它会直接读取下方 critic 对话的原始记录核对。

- **独立审核对话**：[critic](conversation://21509919-1857-46e7-9c9f-f9b53319675c)
- **最终结论**：VERDICT: APPROVED
- **批准的内容哈希**：AUDITED_HASH: e4d1b0f4c0a619fe

## 审核轮次
| 轮次 | 哈希 | 结论 | 主要问题 / 修改 |
| :--- | :--- | :--- | :--- |
| R1 | `e4d1b0f4c0a619fe` | `VERDICT: APPROVED` | 无退回项，C1–C9 全部一次通过 |

## 检查清单（转录 critic 原文）

```text
POST: 261209-02
VERDICT: APPROVED
AUDITED_HASH: e4d1b0f4c0a619fe
C1 PASS — 抽查 5 条核心声明均与 2026–27 官方信息及 `02_fact_sheet.md` 一致：
  1) UCAS 2027 入学季主轮平等考虑截止 `2027-01-13 18:00`（英国时间），早轮 `2026-10-15`，Extra `2027-02-25` 开放且每次仅单报 1 所，Clearing `2027-07-02` 开放（`deck.json` xhs-02 / `text.md` 正文与置顶）→ 与 UCAS 官网一致（https://www.ucas.com）。
  2) TMUA/ESAT 1 月场预约死线为 `2026-12-21 18:00 (GMT)`、考期 2027 年 1 月（TMUA 01-04 至 08，ESAT 01-06）、海外考费 £133（`deck.json` xhs-04、xhs-08 / `text.md` 正文与置顶）→ 与 UAT-UK 官网一致（https://esat-tmua.ac.uk）。
  3) LNAT 2027 入学季 UCL/KCL/LSE 最晚须于 `2026-12-31` 前完考（`deck.json` xhs-04、xhs-08 / `text.md` 正文与置顶）→ 与 LNAT 官网一致（https://lnat.ac.uk）。
  4) `2026-11-30` 起 UKVI 学生签生活费存款门槛上调为伦敦 `£1,570/月`（9 个月 £14,130）、非伦敦 `£1,203/月`（9 个月 £10,827）（`deck.json` xhs-05 / `text.md` 正文）→ 与 GOV.UK 一致（https://www.gov.uk）。
  5) `2027-01-01` 起英国毕业生工签（Graduate Visa）由 2 年缩至 `18 个月`，申请费 £937 + 成人 IHS £1,035/年（`deck.json` xhs-05、xhs-08 / `text.md` 正文）→ 与 GOV.UK 一致（https://www.gov.uk）。全文 8 校 QS 排名、门槛、学费及 `1 GBP = 8.69 CNY` 折算均可溯源至 `02_fact_sheet.md`。
C2 PASS — 仅含 1 个地区（英国），无多地区混挤内页（`01_brief.md`、`04_preflight_report.json` `regions_limit: PASS (1/2: 英国)`）。
C3 PASS — 3 大避坑与 5 志愿梯队均独占整页并具备精确数字、隐藏暗坑与明确劝退画像：`xhs-03`（坑一：LSE/UCL/IC/爱丁堡中文口径与 UCL/KCL/IC/爱丁堡拒重考红线 + 隐瞒欺诈风险 + `⚠️ 劝退`）、`xhs-04`（坑二：12-21 TMUA/ESAT 截约与 12-31 LNAT 死线 + 1 份 4,000 字符 PS 混申废稿风险 + `⚠️ 劝退`）、`xhs-05`（坑三：UKVI £1,570/£1,203 涨标后伦敦 120–185.3 万+ / 非伦敦 97.8–149.4 万 / 爱丁堡 138.5–191.2 万与 18 个月新 PSW + `⚠️ 劝退`）、`xhs-06`（8 校 2 冲 2 稳 1 保底具体门槛与学费参照）。
C4 PASS — `xhs-07`（第 7 页）整页完成"同分不同命"推演：同为预估 A*AA、预算 135 万家庭，家庭甲（中文作第 3 科 + 漏报 TMUA + 混申 CS/经济全填伦敦被拒进 Extra）vs 家庭乙（中文放第 4 科 + 12-21 前报 TMUA + 统一量化经济 PS + 2 冲 2 稳 1 保底非伦敦兜底），对比 3 月放榜结果清晰可复现。
C5 PASS — 面向国际班/高申本家长第一人称买方口吻（"我每年 12 月拦下最多的家长念头""帮孩子避开 3 个坑""我给家庭乙的方案"），无 B 端黑话。
C6 PASS — 5 志愿梯度算法、各校真实门槛学费、3 个卡点日期全数给出；`xhs-09` 与 `text.md` 均给出 3 个交叉变量（重考与中文位置/笔试与 PS 主线/3 年英格兰 vs 4 年爱丁堡现金流）与 5 秒 A/B/C 情景选项，含同合集连看指引，无诱导留言换奖励或导流限流词。
C7 PASS — `04_preflight_report.json` `status=PASS`、`content_hash=e4d1b0f4c0a619fe`；DOM/字号/溢出/去装饰英文/页眉页脚全 PASS；采用官方浅底首页干货预设 `undergrad_B_bento_burgundy`（`has_cover: false`，未复用 `261208-02` 的 `undergrad_B_poster_ice`）；内页 2 级要点、3–4 列表格与叙事节奏清晰。
C8 PASS — `text.md` 标题 20 字（`高申本实话｜UCAS截止前家长避开3个坑`）与卡片核心观点、数字、A/B/C 收口一致；正文为口语化 3 段（未复读卡片列表），`body+hashtags` 817/1000 字；标题/正文/置顶评论 0 个 `#`，`### Hashtag:` 9 个真实标签（≤10）。
C9 PASS — 与 `01_brief.md` 声明的体裁（`买方大实话 / 观点拆解 · tier_b_prestige_halo`）及浅底 `Cover_B_Typography`（`has_cover: false` 首页干货卡）规范一致；查 `posts_master.csv` 近 14 天 `261204-02` 为英港双地区选校账单、`261207-02` 为二本线英澳国际大一，与本帖"单地区英国 UCAS 1.13 交表前 3 大实操避坑"不撞题。
```
