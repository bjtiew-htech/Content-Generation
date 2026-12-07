# 独立审核结论（长文）

- **article_id**: `261207-hk-mo-sg-my-undergrad-budget`
- **AUDITED_HASH**: `d4a8e0875e6402f7`
- **VERDICT**: `APPROVED`
- **Critic 对话链接**: `conversation://5c7cc342-3357-4406-9c95-39c1d0a25386`
- **审核时间**: `2026-12-07 19:42`

## 逐项结果（原样转录）
- **A1（2026 事实抽查 ≥5 条）**: PASS — 独立核查 6 条核心声明均与 2026 官方/权威口径一致（1 轮并行 6 次 `search_web`）：
  1) 港城大 2026/27 起退出内地高考提前批改官网独立网申（不占志愿、无省市名额上限、英语 `>=110`），非本地学费 2026/27 为 `HK$190,000/年`、2027/28 调涨至 `HK$240,000/年`（`blog.md` L22 / `zhihu.md` L18 → 搜索核实一致，来源 `cityu.edu.hk`）；
  2) 澳门大学（UM）非本地 4 年制本科总学费 `490,400 MOP`（年均 `122,600 MOP`），毕业无自动缓冲工签，留澳工作须由雇主向劳工事务局（DSAL）申请外雇蓝卡（`blog.md` L23, L48 / `zhihu.md` L19, L39 → 搜索核实一致，来源 `um.edu.mo`）；
  3) 新加坡 NUS/NTU AY2026/27 非资助（无邦约）标准本科国际生学费约 `S$33,000–44,000+/年`（含 9% GST，牙科/医学可超 `S$190,000/年`），MOE TG 资助通道大幅减免学费（`blog.md` L24, L55 / `zhihu.md` L20, L41 → 搜索核实一致，来源 `nus.edu.sg` / `ntu.edu.sg`）；
  4) 马来亚大学（UM）按专业收总学费（CS/IT `~89,200 MYR` 3.5 年、工程 `~132,100 MYR` 4 年、商科经济 `~77,100–99,100 MYR`），高考看 80% 基准；莫纳什大马分校对国际生学费加收 6% SST（`blog.md` L25, L43 / `zhihu.md` L21, L38 → 搜索核实一致，来源 `um.edu.my` / `monash.edu.my`）；
  5) 2026 QS 世界大学排名口径：NUS `#8`、NTU `#12`、HKU `#11`、PolyU `#54`、马来亚大学 `#58`、澳门大学 `#285`（区间 `#267–285`）、SMU `#511`、SUTD `#519`（`blog.md` L29–38 / `zhihu.md` L25–34 → 搜索核实一致）；
  6) 香港自资三校 2026/27 非本地学费（HKMU 约 `HK$90k–130k+`、HKSYU 约 `HK$110k–126k+`、HSUHK 约 `HK$137.5k–158k+`）及新加坡科廷/JCU 2 年加速总学费（科廷 `S$56.4k–68k`、JCU `S$70k–75k`），PEI 毕业生无自动求职 LTVP、COMPASS C2 按母校资质评估（`blog.md` L35, L38, L51, L56 / `zhihu.md` L31, L34, L40, L41 → 搜索核实一致，来源 `hksyu.edu` / `hsu.edu.hk` / `curtin.edu.sg` / `jcu.edu.sg` / `mom.gov.sg`）。
- **A2（结构深度：TL;DR/对比表/劝退/2案例/FAQ）**: PASS — `blog.md` 结构与深度完整：含 `> **TL;DR（核心结论前置）**`（L14）、2026 认知纠偏 4 点（L20–25）、8 行×6 列核心决策对比总表（L29–38）、4 地分路径深挖与 `💬 大熙实话劝退` 具体画像（L40–56）、2 个同预算不同命推演（L58–64 案例 A/B）、文末 `## 常见问题（FAQ）` 4 题问答（L66–78），全篇 5,357 字符（合乎 `rules.json` 1800–6000 区间）。
- **A3（买方人味与去 AI 腔）**: PASS — 通篇保持 12 年买方顾问第一人称口吻，先接住“年预算 vs 总预算”混淆焦虑再给汇率/总账/红线，无冰冷说明书腔与 B 端黑话。
- **A4（blog.md Notion Frontmatter & 正文纯净）**: PASS — `blog.md` YAML Frontmatter 必填字段齐全且格式合规：`status: "Draft"`、`locale: "zh"`、`section: "insights"`、`slug: "hk-mo-sg-my-undergrad-budget-2026"`、title 30 字（<=60）、summary 72 字（40–180）；正文纯净无二维码、微信号或导流话术。
- **A5（zhihu.md 开头重写 & 零外链零限流词）**: PASS — `zhihu.md` 前 ~300 字（L8–13）已针对目标知乎问题独立重写，直接切出 15–20 万 / 20–25 万 / 25–30 万三档断层，非照搬 `blog.md` TL;DR；全文 4,065 字符，0 个 `http(s)://` 外链，0 个知乎限流词，结尾用具体预算与分数/英语边界低门槛收口（L56）。
- **A6（品牌与合规零违禁词）**: PASS — 全篇无旧名 `EliteWorld` / `Elite World`，经逐行排查与 preflight `banned_words_and_brand: PASS` 复核，未出现 `rules.json` 所列任何绝对化禁用词。
- **A7（与 01_brief 选题来源与栏目一致）**: PASS — 与 `01_brief.md` 完全对齐：`source_mode: xhs_upgrade`（升维整合 `261031-02, 261109-02, 261206-02` 为 4 地横评支柱长文）、`section: insights`、`category: 选校规划`、`tags` 5 项一致、`zhihu_type: answer` 与目标问题一致，且 `04_preflight_report.json` 状态为 `PASS`（`content_hash: d4a8e0875e6402f7`）。
