# critic_audit.md — 261214-02

> 本文件只是**转录**。`publish_gate.py` 不信任本文件的结论，它会直接读取下方 critic 对话的原始记录核对。

- **独立审核对话**：[critic](conversation://27175698-f794-4adc-ab34-0e9815f66d36)
- **最终结论**：VERDICT: APPROVED
- **批准的内容哈希**：AUDITED_HASH: 50b99f9f4a8ce85b

## 审核轮次
| 轮次 | 哈希 | 结论 | 主要问题 / 修改 |
| :--- | :--- | :--- | :--- |
| R1 | cace5baa317aa350 | VETO_REJECT | C1 指出 IRCC 魁省外最低生活费门槛自 2026-09-01 起由 CAD 22,895 调升至 CAD 23,448/年，须重算 F09/F12 及对应页面与正文 |
| R2 | 50b99f9f4a8ce85b | APPROVED | 经独立核查员复核官网并全量更新 CAD 23,448/年与滑铁卢总账后通过 |

## 检查清单（转录 critic 原文）
POST: 261214-02
VERDICT: APPROVED
AUDITED_HASH: 50b99f9f4a8ce85b
C1 PASS — 返工项及全部抽查核心声明与 2026 年底官方口径一致：
1. IRCC 魁省外单人最低生活费门槛（F12、第 5 页 `xhs-05`、第 7 页 `xhs-07`、`text.md` 正文与置顶评论）：已更新为自 `2026-09-01` 起正式生效的 **`CAD 23,448/年`**（`10.90万 CNY/年`，按 `1 CAD = 4.65 CNY`），首年流动资金证明重算为 `CAD 68,448–98,448+`（`31.83万–45.78万+ CNY`，第 5 页写作 `31.8万–45.8万+ CNY`）；F09 滑铁卢总账亦已按 `CAD 23,448/年` 重算为 4 年文理 `127.31万–151.49万 CNY`、5 年 Co-op 毛总账 `172.95万–197.13万 CNY`（扣实习净账 `111.57万–174.81万 CNY`），经复算全数准确，且与独立 `search_web` 检索（`sfu.ca` / `applyboard.com` / `canada.ca`）完全一致。
2. 多伦多大学 2026/27 国际生学费文理 `CAD 66,110/年`、工程 `CAD 72,860/年` 及大二升专业 POSt Type 1/2/3 分流与涨价（第 3 页 `xhs-03`）→ 核实一致（`utoronto.ca`）。
3. UBC 按学分学费文科 `CAD 1,717.68/学分`、Sauder 商科 `CAD 2,222.61/学分` 及在读年涨幅封顶 `3%`（第 4 页 `xhs-04`）→ 核实一致（`ubc.ca`）。
4. 滑铁卢 Co-op 管理费 `CAD 836/学术学期`（实习学期免学费）与麦吉尔 Guaranteed Tuition 在读锁学费（第 3–4 页）→ 核实一致（`uwaterloo.ca`、`mcgill.ca`）。
5. IRCC 本科新生强制 PAL 省证明信、大学本科学位豁免 PGWP 专业清单但毕业申 3 年 PGWP 须达 `CLB 7`（不收雅思 A 类），以及 QS WUR 2026 四校排名（麦吉尔 `#27`、多大 `#29`、UBC `#40`、滑铁卢 `#119`）→ 均核实一致（`canada.ca`、`universityrankings.ch`）。
C2 PASS — 地区仅 1 个（加拿大，`regions_limit: PASS (1/2)`），无跨地区混挤。
C3 PASS — 第 3 页（多大 & 麦吉尔）、第 4 页（UBC & 滑铁卢）、第 5 页（2027 网申死线 + 学签 PAL 与 PGWP 新规）各占整页，均有 2026/27 精确金额、隐藏暗坑与明确 `⚠️ 劝退` 画像。
C4 PASS — 第 6 页（`xhs-06`）整页“同分不同命”推演（家庭甲 IB 38/预算 155 万选麦吉尔或 UBC 理科 vs 家庭乙理科拔尖/预算 190 万冲滑铁卢 Co-op 搭 UBC 工程），已同步更新 5 年毛总账为 `173.0万–197.1万`，推演完整可复现。
C5 PASS — 真实买方顾问口吻直接面向家长，无冰冷说明书腔或 B 端黑话。
C6 PASS — 干货全部给出无诱饵；第 8 页（`xhs-08`）含 3 个交叉变量与 5 秒低门槛 A/B/C 选择，无诱导留言换奖励或限流词（`banned_words: PASS`）。
C7 PASS — 采用 `undergrad_B_frame_ivory` 浅底高对比排版（`ivory_paper`、`B1_swiss_duel`），`title_px: 48`、`body_px: 24`、`table_px: 21`，无暗底或装饰英文，`04_preflight_report.json` `chromium_dom_geometry` 与 `typography_and_inner_overflow` 均为 PASS。
C8 PASS — `text.md`（776/1000 字，标题 19 字）与 `deck.json` 全量数据（含 `23,448 加币/年` 与 `173 万到 197.1 万`）、A/B/C 互动方向完全一致；标题/正文/置顶评论含 0 个 `#`，`### Hashtag:` 共 9/10 个有效标签（`caption_hashtags_clean: PASS`）。
C9 PASS — 与 `01_brief.md` 声明的体裁（`tool_list`）、梯队（`tier_b_prestige_halo`）及 `Cover_B_Typography` 浅底规格一致。
