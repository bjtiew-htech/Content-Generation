# critic_audit.md — 261208-01

> 本文件只是**转录**。`publish_gate.py` 不信任本文件的结论，它会直接读取下方 critic 对话的原始记录核对。

- **独立审核对话**：[critic](conversation://b28c4320-94ee-4348-a1be-1d4c9b99716e)
- **最终结论**：VERDICT: APPROVED
- **批准的内容哈希**：AUDITED_HASH: aef26fcf9b426fd8

## 审核轮次
| 轮次 | 哈希 | 结论 | 主要问题 / 修改 |
| :--- | :--- | :--- | :--- |
| R1 | `aef26fcf9b426fd8` | APPROVED | 零否决，一次性通过 C1–C9 全部核查 |

## 检查清单（转录 critic 原文）

```text
POST: 261208-01
VERDICT: APPROVED
AUDITED_HASH: aef26fcf9b426fd8
C1 PASS — 单轮轻量抽查核心声明全部与 2026 官方信息一致：
  1) 2026-11-23 INZ Level 7 GD 新政：须持海内外受认可学士学位、全日制读满标准时长且无 RPL/转学分缩短学制，可获最长 1 年 PSWV → 搜索核实一致（https://www.immigration.govt.nz）；
  2) Short-Term Graduate Work Visa：2026-11-23 新增，须完成 ≥24 周合资格 NZQCF Level 5–7 课程（不含语言/预科/桥梁），学签到期后 3 个月内线上申，需 ≥NZD 5,000 资金证明，批 6 个月开放工签且一生一次、不可续签、不可担保配偶工签或子女受养人学生签 → 搜索核实一致（https://www.immigration.govt.nz）；
  3) SMC 6 分制学历分与配偶工签差异：2026-08-24 生效更新后境外本科学位计 4 分、NZ Level 9 硕士读满 ≥30 周计 6 分；Level 9 硕士自动合资格担保配偶开放工签，非绿名单 Level 7 GD 不自动担保配偶工签 → 搜索核实一致（https://www.immigration.govt.nz / https://studentnz.com）；
  4) 学期内合法兼职上限：合资格全日制 Tertiary 学生学期内合法兼职放宽至 25 小时/周 → 搜索核实一致（https://www.immigration.govt.nz）；
  5) 奥大（#65）与坎特伯雷（#261）GD 参考学费区间：奥大 600/700 级按学分约 NZD 393–485+/pt，120-pt 约 NZD 47k–58k+（人文/部分方向 42k 起），坎特伯雷标准 120-pt 约 NZD 34k–45k+ → 搜索核实趋势与区间一致（https://www.auckland.ac.nz / https://www.canterbury.ac.nz）。
C2 PASS — `01_brief.md` 与 `04_preflight_report.json` 确认单地区为「新西兰」（1/2），所有 `slides[]` 无跨地区混写。
C3 PASS — 三条主力路径各自独占整页且均有精确数字 + 隐藏暗坑 + 明确劝退画像：`xhs-03`（Level 7 GD 1 年制 19.48万–28.08万+ CNY，暗坑：非绿名单不自动带配偶签、一生仅 1 次 PSWV，⚠️劝退无前置本科学位/需配偶陪读/指望读 1 年直接凑 6 分制者）；`xhs-04`（6 个月短期毕业生工签 ≥24 周、NZD 5,000，暗坑：不可续/禁自雇/不可带家属/6 个月转 AEWV 容错极低，⚠️劝退口语弱无本地资源或带家属者）；`xhs-05`（奥大 120-pt 24.10万+ vs 180-pt 36.14万+，暗坑：180-pt 多花 12–14 万+、120-pt 严卡同源专业与 1 年求职紧迫感，⚠️劝退跨专业报 120-pt/均分不达标/预算卡 25 万硬冲 180-pt 者）；`xhs-06` 补充配偶工签与 6 分制分水岭暗坑与劝退。
C4 PASS — `xhs-07` 整页给出「同样双非均分 78、雅思 6.5」的甲乙推演：学生甲（单身、预算 22 万、有 3 年工作经验 → 坎大/维大 1 年 GD 保 1 年 PSWV 并每周 25 小时兼职攒本地履历）vs 学生乙（跨专业、已婚带配偶、预算 36 万 → 弃 GD 选奥大 180-pt 或同档 Level 9 硕士激活配偶工签+3 年 PSWV+SMC 6 分），取舍逻辑可复现。
C5 PASS — 全篇面向学生/家长使用第一人称买方口吻（如 `xhs-02`「💬 我最近劝住最多的一句话」「说句大实话」、`xhs-03..06`「💬 大熙实话」、`xhs-07`「我给学生甲/乙的方案」），无 B 端同行操作词。
C6 PASS — 四条路径费用、门槛、学校名单、暗坑全盘托出无藏半截；`xhs-09` 与 `text.md` 均给出 3 个具体交叉变量（前置学位与 RPL / 配偶陪读与 6 分制诉求 / 本科清单 78.4% vs 81.7% 与预算）及 5 秒 A/B/C 情景选择与同合集《10-25万高性价比澳纽马硕》连看引导；无诱导留言换奖励或导流限流词。
C7 PASS — `04_preflight_report.json` 中 `chromium_dom_geometry`、`typography_and_inner_overflow`、`zero_decorative_english`、`chrome_brevity` 均为 PASS；采用 `masters_B_editorial_ivory` 浅底（`ivory_paper`）高对比纯排版封面（`Cover_B_Typography`），2 级结构（`•`/`◦`）与短段叙事交替，无暗底预设，无多余地标插画。
C8 PASS — `text.md` 与 `deck.json` 核心信息一致（标题 `本申硕捡漏｜新西兰GD与硕士工签新政单` 19 字、19.5万–28.1万 / 24.1万–28.6万 / 36.1万–42.9万总账、1 NZD = 3.60 CNY、A/B/C 互动方向）；`text.md` 正文为口语化点评而非复读卡片；`caption_hashtags_clean` 为 PASS（标题/正文/置顶零 `#`，正文写作 `QS第65`/`QS第261`/`QS并列第197`，`### Hashtag:` 共 9/10 个标签）。
C9 PASS — 与 `01_brief.md` 声明一致（体裁 `tool_list`、梯队 `tier_a_cash_cow`、封面 `Cover_B_Typography` 浅底轮换；当前无活跃封面 A/B 对照实验）。
```
