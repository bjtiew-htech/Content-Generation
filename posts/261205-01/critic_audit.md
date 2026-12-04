# critic_audit.md — 261205-01

> 本文件只是**转录**。`publish_gate.py` 不信任本文件的结论，它会直接读取下方 critic 对话的原始记录核对。

- **独立审核对话**：[critic](conversation://d15b934d-cdc3-4752-ae35-2ed4e2c475e7)
- **最终结论**：VERDICT: APPROVED
- **批准的内容哈希**：AUDITED_HASH: f76c93d62fd4c28f

## 审核轮次
| 轮次 | 哈希 | 结论 | 主要问题 / 修改 |
| :--- | :--- | :--- | :--- |
| R1 | `f76c93d62fd4c28f` | APPROVED | 无返工，一次性通过全部 C1–C9（含人味叙事、2 级要点与 4 列表格） |

## 检查清单（转录 critic 原文）

```text
POST: 261205-01
VERDICT: APPROVED
AUDITED_HASH: f76c93d62fd4c28f
C1 PASS — 独立联网核查核心声明并与 `02_fact_sheet.md` 及 `deck.json` 交叉比对全部一致：
1. UIUC Siebel School MCS 春季截止日与 Fall 2027 政策（`xhs-04`「UIUC（=#70）MCS：10/15 截……27 秋起转自筹」）→ 搜索确认 On-Campus MCS 春季截止为 10 月 15 日，且自 Fall 2027 起新入学 MCS 学生转为 self-supporting 项目、不再享减免学费的 TA/RA 资助（https://siebelschool.illinois.edu/admissions/graduate/application-deadlines ; https://siebelschool.illinois.edu/academics/graduate/professional-mcs）。
2. NC State CS 春季国际生禁令（`xhs-04`「NC State（#272）CS 官网 10/15 截止日……系里明写仅限美籍与绿卡，国际生只开 Fall」）→ 搜索确认 NCSU CS 研究生 Spring 仅限美国公民与永久居民，国际生仅开放 Fall（https://www.csc.ncsu.edu/academics/graduate/admissions.php）。
3. BU MET MS CS 全职与兼职计费断崖（`xhs-03`「BU MET MS CS……全职定额 24.32万/学期」「网传 BU 每学分 $1,030 也仅限非全职身份可用」）→ 搜索确认 2026–27 学年全职（≥12 units）为 $36,512/学期（按 F01 汇率 6.66 折算约 24.32 万 CNY），$1,030/unit 仅限 Part-time（https://www.bu.edu/met/admissions/tuition-and-fees/）。
4. F-1 校外 CPT 一学年硬规（`xhs-02`「8 CFR 214.2(f)(10)(i)……须全日制读满 1 个完整学年（2 个连续学期 / 约 9 个月）」）→ 与 `02_fact_sheet.md` F19（ecfr.gov / ice.gov）一致。
5. 汇率、四大顶校 MSBA Fall-only（MIT #1 / UCLA =#46 / UT Austin #68 / USC =#146）及所有 QS 排名（`=#55` NYU、`=#70` UIUC、`=#88` Purdue/BU、`=#146` USC、`#173` ASU、`#358` GWU、`#384` NEU、`#597` UTD、`#675` Stevens、`#1001–1200` Fordham）→ 全部可在 `02_fact_sheet.md`（F01–F04、F14）精准溯源，且 `04_preflight_report.json` 各项机器闸门均为 PASS、`content_hash` 为 `f76c93d62fd4c28f`。
C2 PASS — 本帖仅覆盖 1 个地区（美国），所有内页（`xhs-02` 至 `xhs-09`）均专注美国春季研究生项目与 F-1 规则，`preflight_gate` `regions_limit` 与 `cross_region_leak` 均 PASS。
C3 PASS — 四条路径各占整页，均含精确数字、隐藏暗坑与明确劝退画像（均采用 `💬 大熙实话` 第一人称买方口吻）：`xhs-03` 私立理工；`xhs-04` 公立理工；`xhs-05` 春季 STEM BA；`xhs-06` 时间轴与工签。
C4 PASS — `xhs-07` 为整页「同分不同命」推演：同为工科均分 83、无托福、预算 65 万的学生甲 vs 学生乙，推演过程清晰可复现。
C5 PASS — 全篇以 12 年买方顾问第一人称口吻直面考研学生对话，无 B 端顾问黑话，单页数字克制且聚焦决策锚点。
C6 PASS — 开放春季校名、精确总账、截止日、CPT 两学期铁律、221(g) 风险与 OPT 规则全盘托出无藏私；`xhs-09` 拆解 3 个交叉变量，评论模板 3 秒可回，无任何诱导留言换奖励违禁词。
C7 PASS — `04_preflight_report.json` 全部 PASS；所有内页 `title_html` 均在 2 行 ≤ 29 字，2 级要点 `◦` 子条均 ≤ 44 字且同卡视觉基线统一、加粗克制；`xhs-08` 速查表严格 4 列；封面为 `Cover_B_Typography`（`B3_tier_ladder`）。
C8 PASS — `text.md` 标题 `本申硕双保险｜考研后美研春季入学清单`（18 字）及关键结论/数字与 `deck.json` 核心一致，正文为 3 段口语化点评而非复读卡片列表（575/1000 字），含合规置顶评论与蓝 V 追粉话术。
C9 PASS — 对照 `Pair_M3` Day A（`261204-01`），除实验自变量封面外，冻结变量完全一致（9 页、12:30 本申硕 `apple_notes` 内页体系、标题公式与末页结构一致）。
```
