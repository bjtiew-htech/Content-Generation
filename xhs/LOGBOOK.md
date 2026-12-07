# 大熙教育 (Daxi Education) — Project Decision & Execution Logbook

> **Purpose**: Chronological single source of truth recording architectural decisions, strategic pivots, daily post generations, and weekly performance retrospectives.

---

## Chronological Decision Log

### `[2026-10-31 14:47] Entry #01 — Core Concept: CubeLV-Style Auto-Agent Pipeline in Antigravity`
- **Context**: Explored how to replicate CubeLV's ability to auto-generate specialized agents that streamline complex workflows at high quality inside Antigravity IDE.
- **Technical Architecture Identified**:
  - **Dynamic Runtime Subagents**: Using `define_subagent` and `invoke_subagent` to spawn task-specific agents with scoped permissions.
  - **Producer–Critic Loop**: Separating the **Generator/Copywriter Agent** from an independent, read-only **Critic/Verifier Agent** that enforces hard rubrics before completion.
  - **Persistence**: Capturing proven multi-agent workflows into reusable workspace **Skills (`.agent/skills/<name>/SKILL.md`)** and recurring jobs via **`/schedule`**.

---

### `[2026-10-31 15:02 – 15:10] Entry #02 — Brand & Business Scope Definition (大熙教育)`
- **Brand**: **大熙教育 (Daxi Education)** — Official Xiaohongshu (小红书) presence.
- **Business Model**: Traditional, high-trust study-abroad consultancy covering:
  1. Profile evaluation & school selection (选校定位与梯度规划)
  2. End-to-end application submission & tracking (网申递交与跟进)
  3. Personal Statement (PS), CV, and Essay guidance & polishing (文书头脑风暴与精修)
- **Target Audience**:
  - **Students**: Overwhelmed by deadlines, GPA cutoffs, and how to write a non-generic Personal Statement.
  - **Parents**: Focused on safety, total budget, QS ranking recognition (考公/落户/名企就业), and ROI.
- **Destination Spectrum (7 Regions)**:
  - **UK (英)**, **US (美)**, **HK (港)**, **SG (新)**, **MY (马)**, **AUS (澳)**, **NZ (新/纽)**.
- **Core Content Principle**: Daily content direction must align dynamically with the **real-time admissions planning cycle** of each destination, projecting senior consultant professionalism ("专业顾问感") and converting readers into organic inquiries.

---

### `[2026-10-31 15:17] Entry #03 — Solving the "7 Destinations vs. Posting Frequency" Bottleneck`
- **Problem**: 1 post/day per country means each region only gets covered once a week; 7 posts/day on 1 account triggers Xiaohongshu spam filters and splits initial traffic pools.
- **Strategic Solution**:
  1. **Cluster the 7 Destinations into 3 Natural Applicant Tracks**:
     - **Cluster A (`英港新澳` Mainstream Combo)**: UK + HK + SG (+ AUS G8) — represents ~70% of co-application demand (`英港新联申` / `英澳联申`).
     - **Cluster B (`美本/美研` Holistic Track)**: US (+ top global co-applications) — high-ticket essay and early background planning focus.
     - **Cluster C (`澳新马` High-ROI / Flexible Track)**: AUS + NZ + MY — budget-conscious families (MY), work-visa/immigration seekers (AUS/NZ), and fast rolling-admission backups.
  2. **Multi-Region Matrix Carousels (一帖多国，分页承接)**: Use 6-slide carousels where Slide 1 hooks a universal problem (GPA band, budget tier, or PS pitfall) and Slides 2–6 break down the regions—maximizing **Swipe-Through Rate (翻页率)** and **Dwell Time (停留时长)**.
  3. **Dynamic Seasonal Weighting**: Automatically shift weekly destination quotas based on the current month's admissions deadlines.

---

### `[2026-10-31 15:24] Entry #04 — 3-Account Matrix Strategy & Tooling Assessment (Antigravity vs. n8n)`
- **3-Account Matrix Assessment**:
  - Splitting into 3 vertical accounts (Cluster A, Cluster B, Cluster C) aligns with Xiaohongshu's vertical account tagging (垂类标签) and increases initial traffic pool CTR.
  - **Anti-Shadowban Requirement ("一机一卡一号")**: Never switch 3 marketing accounts on the same phone or Wi-Fi IP. Future matrix structure: **1 Official Blue-V Enterprise Account (`大熙教育`)** + **2 Personal Consultant IP Accounts** on separate 4G/5G devices.
- **Tooling Division of Labor**:
  - **Antigravity IDE**: Optimal for multi-agent reasoning, critic loops, calendar logic, and local HTML-to-image carousel rendering.
  - **n8n**: Reserved for Phase 3 24/7 cloud scheduling, Feishu/Notion content database sync, and operator mobile notifications.

---

### `[2026-10-31 15:28] Entry #05 — Pivot to Elon Musk's First Principles (最小可执行方案 / MVP)`
- **Critical Correction**: Launching 3 accounts + 5 subagents + n8n cloud pipelines on Day 1 violates Elon Musk's **"Delete, Simplify, Automate Last"** principle.
- **First-Principles Truth**:
  - The atomic unit of value is **ONE post archetype** that reliably earns Cover Clicks (**CTR >= 8%**) and Lead Comments (`评论区留【目标地区+均分+专业】`).
  - Automating 3 accounts before proving 1 post converts only scales zero-conversion output.
- **MVP Decision**:
  - **Phase 1 (Days 1–7)**: 1 Account + 1 Post/Day + 100% Antigravity IDE + Closed-loop CSV tracking.
  - Added 4 conversion multipliers: **Pinned First Comment Hook (置顶评论截流)**, **Profile 3-Pinned-Post Architecture (主页置顶三件套)**, **Safe DM Handoff SOP (私信防封承接)**, and **Consistent 3:4 Consulting Card Visual Anchor (视觉锤)**.

---

### `[2026-10-31 15:42] Entry #06 — Workspace Initialized at /Users/bjtiew/GitHub/XHS Posts`
- **Action**: Resolved `googlecloudtools.datacloud` hook conflict and initialized full project structure (`readme.md`, `LOGBOOK.md`, `config/`, `templates/`, `tracker/`, `.agent/skills/daxi-daily-post/`).

---

### `[2026-10-31 16:17] Entry #07 — Forensic Audit of Historical Posts (261018-01 to 261021-01)`
- **Data Imported**: Logged actual XHS metrics for `261018-01`, `261019-01`, `261020-01`, and `261021-01` into `tracker/performance_log.csv`.
- **Key Positive Discovery (What Already Works!)**:
  - **Cover CTR is Elite (`11.0% – 16.6%`)** vs. XHS education average of `6%–8%`.
  - **`261021-01` Editorial Card Visual Style is a Proven Winner**: Achieved **16.6% CTR** and **99.2 seconds average view duration** (3x–7x longer than native XHS templates) and first organic follower.
- **5 Root Causes Why Impressions Capped (<1,200) and Comments = 0**:
  1. **Anti-Spam Throttle Triggered (`私信 / 私聊`)**: `261018-01` image (`后台私信“问诊”`) and `261021-01` text/slide 8 (`留言或私聊` / `私信留下`) triggered XHS commercial traffic throttling on a non-Blue-V/early account, dropping subsequent impressions to `299–751`.
  2. **Zero-Comment Trap (CES Algorithm Bottleneck)**: XHS weights 1 Comment = 4 Likes (`CES = Like×1 + Save×1 + Comment×4 + Share×4`). With `Comments = 0`, the algorithm refuses to push a post from the 500-view base pool to the 5,000-view pool, even with 16.6% CTR and 99s dwell time.
  3. **High-Friction CTA**: Asking students to paste *"100-word essay openings"* or *"currently stuck paragraph logic"* in public comments has massive psychological friction. Must switch to **3-second low-friction comment triggers** (e.g., *"评论区打【港三】或留【均分+目标专业】"*).
  4. **Content Type Bias (100% Essay Theory = High Saves, Zero Comments)**: All 4 posts were pure essay-writing lectures (which users silently bookmark `收藏` to read later). **School Selection / GPA Positioning & Multi-Country Timeline posts** are what drive comments (`评论`).
  5. **Brand Inconsistency & Slide Order**: `261021-01` had `大熙教育` on Slide 1 footer but `以立工作室` on Slide 8 footer; `261018-01` had `01.jpg` and `06.jpg` reversed; `261021-01` showed Chinese-only PS excerpts instead of real English PS sentences with Chinese critique.

---

### `[2026-10-31 16:26] Entry #08 — Blue-V Organic Mechanics & 4-Template Visual A/B Testing Library`
- **Clarification on 600 RMB Enterprise Verification (专业号/蓝V)**:
  - Having a verified Blue-V account prevents account bans and unlocks **Comment-to-DM initiation (评论区主动私信追粉)**.
  - However, putting `"后台私信 / 私聊"` inside images/body still triggers XHS's **Commercial Ad Filter** (throttling free organic traffic to ~300 views to push paid 聚光 ads) and bypasses public comments (`CES +4 pts`).
  - **Updated Rule**: Drive **low-friction public comments** on the post → boost free organic impressions → use Blue-V Comment-to-DM feature to message every commenter privately.
- **Visual A/B Testing Setup (2 Posts / Day)**:
  - Since 4 posts is too small a sample to crown a single visual template, created a **4-Template A/B Testing Library** in `templates/` (with a side-by-side preview gallery at `templates/index_preview.html`):
    - `Template_A`: Warm Editorial (`template_A_editorial_light.html`)
    - `Template_B`: Executive Navy (`template_B_executive_navy.html`)
    - `Template_C`: Upgraded iOS Notes (`template_C_apple_notes.html`)
    - `Template_D`: High-Contrast Tier Matrix (`template_D_matrix_scorecard.html`)

---

### `[2026-10-31 16:29] Entry #09 — Time-Series Roll-Up Tracking Architecture (Solving Cumulative Stat Bias)`
- **Problem Identified**: Xiaohongshu stats are cumulative roll-ups over time. Comparing a 13-day-old post (`261018-01`) directly against a 1-day-old post without `snapshot_date`, `publish_date`, and `age_days` distorts A/B testing and hides long-tail search traffic.
- **Solution Implemented in `tracker/`**:
  1. [`tracker/posts_master.csv`](file:///Users/bjtiew/GitHub/XHS%20Posts/tracker/posts_master.csv) — **1 Row per Post**: Stores permanent metadata (`publish_date`, `visual_template`, `cta_type`) + latest roll-up state.
  2. [`tracker/metrics_snapshots.csv`](file:///Users/bjtiew/GitHub/XHS%20Posts/tracker/metrics_snapshots.csv) — **Append-Only Time-Series Checkpoints**: Records `snapshot_date`, `publish_date`, `age_days`, `delta_impressions`, and `velocity_imp_per_day` at standard checkpoints (`T+24h`, `T+48h`, `T+7d`) so we can compare posts at identical ages and detect long-tail search growth.
  3. Updated [`tracker/performance_log.csv`](file:///Users/bjtiew/GitHub/XHS%20Posts/tracker/performance_log.csv) to include `snapshot_date`, `publish_date`, `age_days`, and `velocity_imp_per_day`.

---

### `[2026-10-31 16:33] Entry #10 — Generated Day 1 A/B Test Pair (261031-01 & 261031-02)`
- **Slot 1 (`posts/261031-01/`)**:
  - **Template**: `Template_D_Matrix_Scorecard` (High-Contrast Red/Black Tier Table)
  - **Pillar & Topic**: `Pillar_3_Multi_Country_Matrix` — *"均分75/80/85+，7国联申选校梯度表"* (Covers all 7 destinations UK/US/HK/SG/MY/AUS/NZ across 3 GPA bands + how to adapt PS across regions).
  - **Hypothesis**: Positioning matrix + 3-second low-friction comment CTA (`【本科院校档次 + 目前均分 + 意向地区】`) will break the `0 comment` bottleneck.
- **Slot 2 (`posts/261031-02/`)**:
  - **Template**: `Template_C_Apple_Notes` (Upgraded iOS Notes with yellow highlights & green/red English comparison boxes)
  - **Pillar & Topic**: `Pillar_2_PS_Teardown` — *"改完50篇文书：这3种自杀式写法快停下"* (Includes authentic English Before/After excerpts + high-value verb replacement sheet).
  - **Hypothesis**: Combines the high initial impression reach of iOS Notes (`261018-01`) with the 99s deep read time of concrete Before/After examples (`261021-01`).

---

### `[2026-10-31 16:48] Entry #11 — Dual-Track Persona Anchoring (高申本 vs. 本申硕) & Long-Tail SEO Strategy`
- **Problem Identified**:
  1. Mixing `高申本` (high school to undergrad) and `本申硕` (bachelor's to master's) or omitting the stage label on Slide 01 prevents readers from self-identifying in 0.5 seconds.
  2. Literary titles without search keywords miss Xiaohongshu's highest-converting traffic source: **Long-Tail Search SEO (搜索长尾流)**.
- **Strategic Upgrade Locked into `config/brand_constraints.md` & `SKILL.md`**:
  - **Daily Dual-Track Split**:
    - **Post 01 (`261031-01` — Noon)**: Strictly **`【本申硕专栏】`** (University GPA `75/80/85+`, `双非/211/985`, Master's multi-country positioning & PS).
    - **Post 02 (`261031-02` — Evening)**: Strictly **`【高申本 & 家长专栏】`** (High School `普高高考 / A-Level / IB / AP`, 7-country undergrad pathways, high-school English PS Before/After, and parent budget table).
  - **Three-Layer Long-Tail SEO Rule**: Every note title (`<=20` chars) must follow `[阶段锚点]｜[背景/分数长尾词]+[地区/动作长尾词]` and embed long-tail keywords in the first 50 chars of the body.

---

### `[2026-10-31 17:06] Entry #12 — Integrated Guizang Design System (op7418/guizang-social-card-skill)`
- **Problem Identified**: Earlier custom HTML/CSS slides looked like cramped web tables ("网页感太重").
- **Solution Implemented**:
  - Cloned and installed [`op7418/guizang-social-card-skill`](file:///Users/bjtiew/GitHub/XHS%20Posts/.agent/skills/guizang-social-card-skill/SKILL.md) into `.agent/skills/guizang-social-card-skill/`.
  - Re-built [`posts/261031-01/index.html`](file:///Users/bjtiew/GitHub/XHS%20Posts/posts/261031-01/index.html) (`【本申硕专栏】`) using Guizang's **Swiss International (`template-swiss-card.html`, theme `ikb`)**: extreme font-weight contrast (`weight 200` display headlines + `Inter` / `Noto Sans SC` / `JetBrains Mono`), stacked ledger, 6-cell matrix + hero ratio `2:3:1`, horizontal bar chart, and Lucide icons.
  - Re-built [`posts/261031-02/index.html`](file:///Users/bjtiew/GitHub/XHS%20Posts/posts/261031-02/index.html) (`【高申本 & 家长专栏】`) using Guizang's **Editorial Magazine × E-ink (`template-editorial-card.html`, theme `ink-classic`)**: real WebGL `ink-flow` contour wash + paper grain texture, `Playfair Display` + `Noto Serif SC` + `IBM Plex Mono`, tall ledger, and Before/After English PS comparison.
  - Rendered all 12 cards (`1080×1440`) via `node scripts/render.mjs` with automatic Google Font subsetting/embedding and exported both `.png` (`output/xhs-01.png`–`xhs-06.png`) and `.jpg` (`01.jpg`–`06.jpg`).

---

### `[2026-10-31 19:28] Entry #13 — Content De-Duplication & 3-Step Scientific Single-Variable A/B Testing Architecture`
- **Root Problems Resolved**:
  1. **Eliminated Topic Repetition**: Removed repetitive Slide 05 PS Before/After cards that collided with Oct 18–21 posts (`261018-01`..`261021-01`, all 100% undergrad essay posts), moving the `7:3 Full-Service Loop` to the account homepage matrix level and replacing "7-country encyclopedia" posts with **Golden Medium-Slices (`黄金中切口`)**.
  2. **Established True Single-Variable A/B Testing (`三步解耦单变量实验法`)**:
     - **Funnel Metric Decoupling**: Cover/Title → `T+48h Cover CTR`; Inner Layout → `Avg View Sec & Save Rate`; Slide 06 CTA → `Comment Rate`.
     - **Sequential Sprints**: Sprint 1 (Days 1–6) freezes Title Syntax, Inner Layout, and Comment Hook to test **ONLY `Cover_A_Illustration` (CubeLV flat-vector poster) vs. `Cover_B_Typography` (Upgraded `261021` full-Chinese consulting typography card)**; Sprint 2 tests Title Formula; Sprint 3 tests CTA Hook.
     - **Matched Pain-Point Pairs (`同赛道·对称痛点上下篇`)**: Pairs identical pain points across consecutive days within the same time slot & persona track (`Pair_M1` UK vs HK/SG/AUS 78–83 pickup; `Pair_U1` 10–25W HK/MO/MY/NZ vs 30–50W UK/AUS/US undergrad bill).
- **Updated Governance & Delivered Day 1 Pair**:
  - Updated `config/brand_constraints.md`, `.agent/skills/daxi-daily-post/SKILL.md`, `tracker/posts_master.csv`, and `tracker/performance_log.csv` (`ab_sprint`, `ab_pair_id`, `test_variable`, `variant`).
  - Re-authored, audited, and rendered **`posts/261031-01/`** (`Pair_M1` Day 1 · `Cover_A_Illustration` · `本申硕捡漏｜双非78-83申英国好录清单`) and **`posts/261031-02/`** (`Pair_U1` Day 1 · `Cover_B_Typography` · `高申本算账｜10-25万港澳马纽本科账单`).

---

### `[2026-10-31 19:44] Entry #14 — Completed Day 2 Symmetrical Counterparts (261101-01 & 261101-02) for Matched Pairs Pair_M1 & Pair_U1`
- **Deliverables Completed**:
  1. **`posts/261101-01/` (`Pair_M1` Day 2 Noon `12:30` · `【本申硕专栏】` · `Cover_B_Typography`)**:
     - Title (`20` chars): `本申硕捡漏｜双非78-83申港新澳好录单` (symmetrical mirror of `261031-01` UK 78–83 pickup).
     - Content: HK PolyU/CityU/HKBU/EdUHK/Lingnan high-acceptance cross-disciplinary tracks + CET-6 (`450–490+`) direct filing; Australian Go8 `75–80` GPA drop-down into QS Top 20–40 (`USYD/UNSW/Monash/UQ`) without IELTS; Singapore NTU/SMU/Curtin SG pragmatic tracks; Nov language time-gap `2+2+2` lineup + Zoom English interview risk control.
     - Visual QA: Fixed 1-char orphan wraps on Slides `02`–`04`, verified zero banned/throttled substrings across `text.md` and `index.html`, exported `01.jpg`–`06.jpg` (`1080×1440`).
  2. **`posts/261101-02/` (`Pair_U1` Day 2 Evening `20:00` · `【高申本 & 家长专栏】` · `Cover_A_Illustration`)**:
     - Title (`20` chars): `高申本算账｜30-50万英澳美本科总账单` (symmetrical mirror of `261031-02` 10–25W HK/MO/MY/NZ bill).
     - Cover Illustration: Custom CubeLV-style UK/AUS/US campus + Big Ben/Sydney Opera House/Statue of Liberty vector poster (`cover_bg_west.jpg`) with 3-plank wooden signpost (`澳洲八大 →` / `← 英国3年制` / `← 美国前50`).
     - Content: Australia Go8 3-year undergrad (`95–125万` total, Gaokao `450–565` direct entry or Grade 11/12 GPA `75–80` non-Gaokao International Year 1); UK 3-year undergrad + 1-year Master's (`4年读完本硕 140–165万`); US flagship public (`UIUC/Purdue/UW-Madison 180–220万`) vs private Top 50 & sophomore transfer savings (`立省60–80万`); 4-row comparison table + Jan UCAS deadline risk control.
     - Visual QA: Fixed Slide `03`/`06` headline orphan wraps and Slide `05` footer single-line fit, verified zero banned substrings, exported `01.jpg`–`06.jpg` (`1080×1440`).
- **Tracker Sync**: Logged `261101-01` and `261101-02` in `tracker/posts_master.csv` and `tracker/performance_log.csv`, closing full matched pairs `Pair_M1` and `Pair_U1`.

---

### `[2026-10-31 21:30] Entry #15 — Buyer-Side Insider Depth & 2026 Factual Precision Re-Forge Across All 4 Sprint 1 Posts`
- **Root Diagnosis from Self-Audit**:
  - Earlier v1 inner cards (`02.jpg`–`05.jpg`) read too much like flat, rosy sales-brochure listings ("报菜名 / 只报喜不报忧") and contained 4 dangerous generalizations (`UCL/Edinburgh` conflated with `国际大一 IY1`; `六级申港硕` generalized beyond `港城大 CityU`; `曼大环发/CPM` mandatory IELTS-at-submission exception omitted from UK no-IELTS advice; outdated pre-hike HK/Macau/UK GBP `9.2+` budgets & unstated `加州社区转学 TAG` boundaries).
- **Governance & SOP Upgrade**:
  - Added **Rule 5 (`Anti-Brochure Buyer-Side Depth & 2026 Factual Precision`)** to `config/brand_constraints.md` and **Check 8 (`Anti-Brochure Insider Depth & 2026 Factual Precision`)** to `.agent/skills/daxi-daily-post/SKILL.md`.
- **Re-Forged All 4 Posts (`24` Cards `1080×1440` + `text.md` + 8-Point `critic_audit.md`)**:
  1. **`posts/261031-01/`**: Injected Manchester SEED tightened List & mandatory `IELTS 6.5(6.0)` at submission vs Warwick WMG 100% coursework/no-exam/no-IELTS rule, Leeds Design/Media faculty bypass, Bristol CS Conversion C/Java coding workload + individual Calculus/Stats grade check, and `财经双非` vs `公办二本/独立学院` Tier bifurcation.
  2. **`posts/261031-02/`**: Injected counter-intuitive public `澳门大学 (15–17万/年)` saving `~16万` over private `澳门科技大学 (19–23万/年)` + UM `110–120` English veto cutoff, real post-hike HK Top 8 `26–32万/年` (`17–19.8万 HKD` + `8万` rent) vs `20–24万` Lingnan/EdUHK/HKMU boundary, Malaysia July post-Gaokao authentication `+6 months` delay to March intake & strict CGPA warning, and NZ Gaokao direct entry (`3 yrs / 68–78万`) vs Foundation (`4 yrs / 90–100万`).
  3. **`posts/261101-01/`**: Clarified ONLY `港城大 (CityU)` broadly accepts CET-6 (`450–520`) for English-taught Master's (while `浸会/教大/岭南` mainstream business/media require IELTS/TOEFL), USYD arithmetic mean vs Melbourne/UQ credit-weighted GPA (`3–5分` gap), `1–1.5年制` cost savings vs `2年制` statutory Australian PSW work-visa rule, and honest domestic Tier-1 HR/选调生 screening gap between `Curtin/JCU SG` branch campuses and Australian Go8 main campuses.
  4. **`posts/261101-02/`**: Updated UK Red Brick budgets to `2026` GBP `9.2+` (`38–46万/年`, London G5 `52–65万/年`, `3+1` 4-yr Bachelor+Master `155–180万`), separated `UCL (UPC exam+interview) / Edinburgh / Manchester` Foundation-only (`4 yrs`) from `Leeds / Exeter / Newcastle` International Year 1 (`3 yrs`) + `80%+` Gaokao Math cutoff, highlighted `UNSW (QS 19) / Monash` Diploma saving `35万` over Melbourne/Sydney Foundation, and drew the exact California Community College `TAG 达标直转协议` boundary (`UCI/UCD/UCSB` covered vs `UCB/UCLA/UCSD` excluded, requiring `GPA 3.85–4.0`).

---

### `[2026-11-09 13:15] Entry #16 — Codified Body+Hashtags Length & Anti-Comment-Inducement Gates; Delivered Pair_M2 / Pair_U2 Day A (261109-01 & 261109-02)`
- **Compliance & Machine Gate Upgrades (`config/rules.json`, `config/brand.md`, `config/editorial.md`, `scripts/preflight_gate.py`)**:
  1. **Hashtags Count Toward Body Limit**: Enforced `body_plus_hashtags_max_chars: 1000` in `config/rules.json` and `scripts/preflight_gate.py` so `### Body:` + `### Hashtag` combined never exceed 1,000 characters.
  2. **Zero Quid-Pro-Quo Comment Inducement**: Banned any reward-exchange / service-exchange phrasing in slides, body, or pinned comments (e.g., `"留言后你将直接获得..."`, `"评论区留XX帮你核出YY"`, `"回复ABCD获得大熙的efgh"`). Switched Slide 09 and `text.md` endings to open resonance discussion around multi-variable edge cases.
- **Delivered & Cleared `posts/261109-01` & `posts/261109-02` (9 Slides Each, Independent Fact-Check + Critic Audit + Publish Gate Passed)**:
  1. **`posts/261109-01/` (`Pair_M2` Day A Noon `12:30` · `【本申硕专栏】` · `Cover_B_Typography`)**:
     - Title (`20` chars): `本申硕捡漏｜双非75-80申澳洲八大清单` (`content_hash = 38e3f6dd91890e0b`).
     - Fact-Check: [`a9068d6a`](conversation://a9068d6a-7314-487f-95dd-a7eb791828f1) (`posts/261109-01/02_fact_sheet.md`).
     - Highlights: Arithmetic vs Credit-Weighted GPA split across Go8 (`USYD =#25 / Monash =#36 / UNSW #20` vs `Melbourne #19 / UQ =#42 / UWA #77 / Adelaide University =#82 / ANU =#32`), UNSW Trimester Double Pass & `6,600–7,750 AUD` (`3.1–3.6万 RMB`) single-course retake fee, `1.5-yr` vs `2-yr` CRICOS `92-week` Subclass 485 work-visa redline (`IELTS 6.5/5.5` 1-yr validity, age cap `35`, Category 2 regional `2+1=3 yrs` in Perth/Adelaide/Canberra).
  2. **`posts/261109-02/` (`Pair_U2` Day A Evening `20:00` · `【高申本 & 家长专栏】` · `Cover_A_Illustration`)**:
     - Title (`20` chars): `高申本算账｜10-25万大马新西兰读本科` (`content_hash = a41827aeac60c687`).
     - Fact-Check: [`aa2b93ff`](conversation://aa2b93ff-1b12-46e9-92c7-d30a8c6b1e6f) (`posts/261109-02/02_fact_sheet.md`).
     - Highlights: Custom illustration cover (`cover_bg_my_nz.jpg`, KL Petronas Twin Towers + UM campus vs Auckland Sky Tower + UoA ClockTower), Universiti Malaya (`#58`) `6.5–13.21万 MYR` full-degree tuition (`30–45万 RMB` total) + `80%+` Gaokao CSSD verification & July-to-March intake delay pitfall, Monash Malaysia (`=#36`) / Nottingham Malaysia (`#97`) `36–48万 RMB` 3-yr total (`1/3` of main campus) for bachelor+master budget optimization, University of Auckland (`#65`) `67%–75%+` Gaokao direct entry (`68–82万 RMB` 3 yrs, saving `22–25万` vs 4-yr Foundation) + `3-yr` open PSWV work visa.
  3. **Independent Critic Approval**: [`2972750c`](conversation://2972750c-8719-4eae-826e-fd8c58decf6c) (`VERDICT: APPROVED` on both hashes) & cleared by `scripts/publish_gate.py`.

---

### `[2026-11-19 17:15] Entry #17 — Upgraded to Content-Only JS Template Engine + Interactive Dashboard + Lifecycle Hooks; Delivered Pair_M2 / Pair_U2 Day B (261120-01 & 261120-02)`
- **Architecture & Governance Upgrades**:
  1. **Content-Only `deck.json` + JS Template Engine (`tools/deck_engine.js`, `tools/dashboard.html`)**: Drafting now outputs structured `deck.json` + `text.md` without writing 650-line HTML or batch-rendering `.jpg`s during drafting. Users switch Case 1 (4 text cover styles) & Case 2 (4 graphical/photo cover styles with drag-and-drop upload, zoom/pan, and filters) in `tools/dashboard.html` and export `1080×1440` JPGs on demand.
  2. **Upgraded Machine Gates (`tools/render.mjs`, `scripts/preflight_gate.py`, `scripts/publish_gate.py`, `scripts/log_metrics.py`)**: Enforced inner-box overflow, font minimums (`≥21px` body / `≥19px` table / `≥44px` headline), CJK single-char orphan detection (`单字孤行`), region limit (`<=2`), A/B pair slide delta (`<=1`), cover duplicate hash check, 90-day fact freshness, and automatic `posts_master.csv` metric roll-up sync.
  3. **Lifecycle Hooks & Manual Workflow (`.agents/hooks.json`, `scripts/workflows/daily_pair.py`)**: Added `SessionStart`, `PreToolUse` (`_archive/` hard-deny), and `Stop` guardrails, plus manual-trigger parallel workflow and concise `readme.md` cheat sheet.
- **Delivered & Cleared `posts/261120-01` & `posts/261120-02` (9 Slides Each, Content-Only Mode)**:
  1. **`posts/261120-01/` (`Pair_M2` Day B Noon `12:30` · `【本申硕专栏】` · `Cover_A_Illustration` / `A1_split_diptych`)**:
     - Title (`20` chars): `本申硕捡漏｜双非80-83申新加坡硕士单` (`content_hash = 9cad99e26ae591fd`).
     - Fact-Check: [`1ac58530`](conversation://1ac58530-307f-4561-9f37-3bc90af2ffcb) (`posts/261120-01/02_fact_sheet.md`).
     - Highlights: Bespoke Singapore-only editorial diptych (`cover_sg_public.jpg` & `cover_sg_branch.jpg`), strict no-IELTS-no-review rules for NUS `#8` / NTU `#12`, SMU `=#511` / SUTD `#519` / SUSS practical tracks, Curtin SG `#183` / JCU SG `#440` (`20.3–52万` & CSCSE campus note), 1-yr IHL LTVP vs PEI STVP, and 2027-01-01 EP salary hike (`6,000` / `6,600 SGD` + COMPASS `40 pts`).
  2. **`posts/261120-02/` (`Pair_U2` Day B Evening `20:00` · `【高申本 & 家长专栏】` · `Cover_B_Typography` / `B2_bento_grid`)**:
     - Title (`20` chars): `高申本算账｜美本前50直录与加州转学账单` (`content_hash = 6c5956485bbf191d`).
     - Fact-Check: [`4f857471`](conversation://4f857471-4bd0-4943-b10a-8b6b0631f01e) (`posts/261120-02/02_fact_sheet.md`).
     - Highlights: `1 USD ≈ 6.67 CNY` 2026–27 COA (`UC 224–253万`, `Purdue 120–147万` w/ SAT required & `$2,000/yr` differential, `UIUC 166–195万`, `NYU/USC 269–293万`), California CCC `2+2` (`152–182万`, saving `60–80万`), exact UC TAG matrix (`UCB/UCLA/UCSD` excluded; `UCD/UCI/UCSB` exclude CS & UCI Fall 2028 excludes 4 engineering majors; `UCSC` Fall CS screening TAG), and `12+24 = 36 mo` STEM OPT (`90/150` unemployment cap, E-Verify + I-983).
  3. **Independent Critic R1 VETO → R2 Approval**: [`32b63773`](conversation://32b63773-4111-46d0-8a95-b38abc21475b) caught HK/AUS leak + SVG placeholder on `261120-01`, UCSC CS TAG error + dark-hero highlight contrast on `261120-02`; all fixed and `VERDICT: APPROVED` on both hashes, cleared by `scripts/publish_gate.py`.

---

### `[2026-12-03 20:55] Entry #18 — Delivered & Cleared Sprint 1 Day 5 Pair (261204-01 & 261204-02, Content-Only Mode)`
- **Deliverables Cleared (`scripts/publish_gate.py` ✅ CLEARED for both)**:
  1. **`posts/261204-01/` (`Pair_M3` Day A Noon `12:30` · `【本申硕专栏】` · `Cover_A_Illustration` / `A2_single_hero`)**:
     - Title (`19` chars): `本申硕算账｜12-22万大马新西兰申硕` (`content_hash = 38ff8ae33dd1cd0e`, `9` slides).
     - Cover Illustration: Custom Malaysia (KL Petronas skyline + tropical courtyard) & New Zealand (Auckland harbour + sandstone clock tower) editorial illustration ([`cover_my_nz_masters.jpg`](file:///Users/bjtiew/GitHub/XHS%20Posts/posts/261204-01/cover_my_nz_masters.jpg)).
     - Fact-Check: [`3ed3d88a`](conversation://3ed3d88a-fecb-4430-a90f-6096ad51f7fe) (`posts/261204-01/02_fact_sheet.md`).
     - Highlights: `1 MYR = 1.60 CNY` / `1 NZD = 3.61 CNY`; UM (`#58`) non-MBA taught Master's `7.50–16.96万` (public exempt from `6% SST`, EMGS `4–8 wk` delay pitfall), Monash Malaysia (`=#36`) `17–24万` & Nottingham Malaysia (`#97`) `13–19.5万` (including `6% SST` since 2025-07-01 & CSCSE campus note), debunking "20万读奥大" (`UoA #65` `120-pt` `24.16–28.66万+` vs `180-pt` `36.24–42.99万+`, `GPE 5.0` `78.4%` vs `81.7%`), and NZ Level 9 `3-yr PSWV` (`≥30 wks`), partner open work visa, `25 h/wk` in-study work limit, & 6-Point SMC.
  2. **`posts/261204-02/` (`Pair_U3` Day A Evening `20:00` · `【高申本 & 家长专栏】` · `Cover_B_Typography` / `B1_swiss_duel`)**:
     - Title (`18` chars): `高申本联申｜A-Level英港选校清单` (`content_hash = dcabc65ec99d9bb3`, `9` slides).
     - Fact-Check: [`fc05530e`](conversation://fc05530e-c971-4cf4-b9be-0b3cf06009c0) (`posts/261204-02/02_fact_sheet.md`).
     - Highlights: `1 GBP ≈ 8.67 CNY` / `1 HKD ≈ 0.85 CNY`; `2027-01-13` UCAS Equal Consideration deadline, 3-question PS, A-Level Chinese exclusion, Further Maths & `TMUA/ESAT/LNAT` & resit bans, London (`119.6–184.7万+` w/ UKVI `£1,570/mo` from `2026-11-30`) vs non-London (`97.5–134.0万`) vs Edinburgh 4-yr (`144.3–190.4万`) & `18-mo` PSW (`2027-01-01`); HK 2027/28 tuition hike (`HKU HK$250k–280k`, `HKUST HK$260k`, `CityU HK$240k`), `4A*–5A*` scholarships (excluding Chinese/languages), `HK$20,000` non-refundable deposit stacking (`5.1万` sunk cost), & `24-mo` unconditional IANG + 7-yr PR.
  3. **Independent Critic R1 → R2 Approval**: [`38ea97bd`](conversation://38ea97bd-c612-4f78-85de-8ab79c2a689c) approved `261204-01` in R1 (`38ff8ae33dd1cd0e`) and approved `261204-02` in R2 (`dcabc65ec99d9bb3`) after aligning the `xhs-07` 4-subject starting profile & `5.1万` 3-deposit math and moving KCL (`#31`) into the London row in `xhs-08`. Cleared by `scripts/publish_gate.py`.

---

### `[2026-12-03 22:56] Entry #19 — Phase 1 Zero-Touch Mac Mini → iPhone Automation (Locked Presets, Playwright Auto-Fit & iCloud `XHS_Ready` Sync)`
- **Problem Solved**: Enabling 24/7 Mac Mini remote triggers from iPhone via Antigravity web UI meant eliminating manual desktop slider/style adjustments in `tools/dashboard.html` and manual JPG export steps while keeping existing machine gates intact.
- **Implemented Infrastructure**:
  1. **Locked Rotating Visual Presets (`config/design_presets.json`)**: Defined 12 rotating presets (3 per `(track, cover_style)` bucket) locking Sprint 1 inner visual systems while rotating cover layouts/palettes, plus global `autofit` fill targets (`0.78–0.94`, ideal `0.85`) and `export` settings (`~/Library/Mobile Documents/com~apple~CloudDocs/XHS_Ready`).
  2. **Deterministic Playwright Auto-Fit (`tools/deck_engine.js`, `tools/autofit.mjs`, `scripts/autofit_deck.py`)**: Added `contentFillRatio` to `inspectGeometry()`; `autofit_deck.py` supports `--apply-preset auto` (least-recently-used preset rotation) and searches `body_candidates` + `cover_scale_candidates` inside `rules.json` typography floors (`≥44px` headline, `≥21px` body) for zero overflow, zero orphans, and balanced vertical fill before `preflight_gate.py`.
  3. **Automatic Headless Export & Phone Publish Pack (`scripts/export_ready.py`)**: Enforces `publish_gate.verify_release()` first, runs `render_deck.render_post(..., from_deck=True)` (`1080×1440` JPGs), strips markdown into clean `caption.txt` + `pinned_comment.txt`, and syncs `01.jpg..NN.jpg`, `text.md`, `caption.txt`, and `pinned_comment.txt` into iCloud `XHS_Ready/<post_id>/`.
  4. **Dashboard & Pipeline Integration**: Added "复制当前样式为 Preset JSON" button in `tools/dashboard.html`, and updated `.agents/skills/daxi-daily-post/SKILL.md`, `config/pipeline.md`, and `scripts/workflows/daily_pair.py`.
- **Verification**:
  - `autofit_deck.py --dry-run` on `261204-01` & `261204-02` passed (`pass=True`), and `--apply-preset auto` passed on a temp copy of `261204-01`.
  - `export_ready.py posts/261204-02` exported 9 JPGs + `caption.txt` + `pinned_comment.txt` to iCloud `XHS_Ready/261204-02/` and remained `✅ CLEARED` under `publish_gate.py`. (`261204-01` was skipped by `publish_gate.py` because its `text.md`/`01_brief.md`/`critic_audit.md` were modified externally at `20:55`/`21:53` after its R1 approval.)

---

### `[2026-12-04] Entry #20 — Typography Design Upgrade + Human Voice & Metric Restraint Governance`
- **Typography Design System & Re-Export**:
  - Upgraded `tools/deck_engine.js`, `tools/autofit.mjs`, `scripts/autofit_deck.py`, `templates/deck_schema.json`, `config/design_presets.json`, and `tools/dashboard.html`: fixed top-down title Y-position with expanded title margins (`bodyTitleMt`/`bodyBlocksMt`), hanging-indent 1- and 2-level bullets (`•` / `◦`), decoupled `table_px` (`19–23px`), and 3–4 column summary tables.
  - Refactored `posts/261204-01` and `posts/261204-02` to the upgraded typography rules; both passed `preflight_gate.py`, earned Critic R3 `VERDICT: APPROVED` ([`38ea97bd`](conversation://38ea97bd-c612-4f78-85de-8ab79c2a689c), hashes `e6d3b223789f23c8` & `ad90d7b42d1a0ebb`), passed `publish_gate.py`, and synced `01.jpg..09.jpg`, `text.md`, `caption.txt`, and `pinned_comment.txt` to iCloud `XHS_Ready/`.
- **Human Voice & Metric Restraint Governance**:
  - Updated [`config/brand.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/config/brand.md), [`config/editorial.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/config/editorial.md), [`.agents/skills/daxi-daily-post/SKILL.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/.agents/skills/daxi-daily-post/SKILL.md), [`.agents/agents/daxi-supervisory-critic/agent.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/.agents/agents/daxi-supervisory-critic/agent.md), and [`experiments/sprint_01.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/experiments/sprint_01.md): codified first-person buyer-side voice (`我/咱们/你`, empathy before math, `💬 大熙实话` callouts), 2–3 anchor metrics per body slide, prose/bullet rhythm alternation (narrative Slide 02 & Slide 07), decoupled conversational `text.md` captions, Critic C3/C5/C8 alignment, and the Sprint 2 `40% / 35% / 25%` weekly archetype mix.

---

### `[2026-12-04] Entry #21 — Evergreen + Timely Dual-Track Topic Strategy & Daily Policy Radar`
- **Dual-Track Topic Architecture (`config/editorial.md` Rule 11 & `AGENTS.md`)**:
  - Formalized **Evergreen + Timely S-Grade Preempt** dual-track rules: daily output remains strictly capped at 2 posts (`12:30` `-01`, `20:00` `-02`) to avoid intra-account traffic cannibalization; verified S-grade policy shocks preempt the corresponding slot after explicit user confirmation rather than adding a 3rd post.
- **Daily Policy Radar (`daxi-policy-radar`) & iCloud Sync**:
  - Created [`.agents/skills/daxi-policy-radar/SKILL.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/.agents/skills/daxi-policy-radar/SKILL.md), [`radar/radar_log.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/radar/radar_log.md), and [`scripts/sync_radar.py`](file:///Users/bjtiew/GitHub/XHS%20Posts/scripts/sync_radar.py) with strict deduplication against `knowledge/facts_2026.md`, 1-round 7-region `daxi-intel-researcher` scan budget, S/A/B triage gate, and plain-text mobile briefing sync to iCloud `XHS_Ready/_Radar/latest.txt`.
- **Live Trial Scan (`2026-12-04`)**:
  - `daxi-intel-researcher` ([`139afe93`](conversation://139afe93-857d-4049-8d85-691265080564)) flagged 1 S-grade candidate (Australia `2026-11-28` `A$1,500` Onshore Application Charge raising onshore Subclass 500 to `A$4,000` & Subclass 485 to `A$7,250`) and 3 A-grade updates (CUHK `HK$230,000` & PolyU `HK$240,000` 2027/28 tuition finalized; NZ `2026-11-23` Level 7 GD 1-yr PSWV & 6-mo Short-Term GWV; US `2026-11-16` court vacatur preserving F-1 D/S), synced to iCloud `XHS_Ready/_Radar/latest.txt`.

---

### `[2026-12-04] Entry #22 — Completed Sprint 1 Day 6 (261205-01 & 261205-02): First Full Application of Typography Design + Human Voice Rules; Sprint 1 100% Cleared`
- **Deliverables Cleared (`scripts/publish_gate.py` ✅ CLEARED for both) & Exported to iCloud `XHS_Ready/`**:
  1. **`posts/261205-01/` (`Pair_M3` Day B Noon `12:30` · `【本申硕专栏】` · `Cover_B_Typography` / `B3_tier_ladder`)**:
     - Title (`18` chars): `本申硕双保险｜考研后美研春季入学清单` (`content_hash = f76c93d62fd4c28f`, `9` slides).
     - Fact-Check: [`700c9482`](conversation://700c9482-b4f2-412d-ba10-fc3df23e75ec) (`posts/261205-01/02_fact_sheet.md`).
     - Upgrades Applied: First-person narrative prose on Slide 02 & Slide 07 (`💬 我先泼一盆冷水`, advisor case study), 2-level bullets + `💬 大熙实话` callouts on Slides 03–06, slimmed 4-column table on Slide 08, conversational decoupled `text.md` caption (`575/1000` chars), Auto-Fit (`title=50px, body=25px, table=21px, space=1.08x`).
  2. **`posts/261205-02/` (`Pair_U3` Day B Evening `20:00` · `【高申本 & 家长专栏】` · `Cover_A_Illustration` / `A3_full_bleed_scrim`)**:
     - Title (`20` chars): `高申本联申｜IB/AP/OSSD澳美选校` (`content_hash = 1bba9e410fd4c6fb`, `9` slides).
     - Cover Illustration: Custom Sydney Opera House + SF Golden Gate / UC Berkeley Campanile editorial poster ([`cover_aus_us_intl.jpg`](file:///Users/bjtiew/GitHub/XHS%20Posts/posts/261205-02/cover_aus_us_intl.jpg)).
     - Fact-Check: [`dde157fa`](conversation://dde157fa-e15f-4eca-b683-0faedd2a0c26) (`posts/261205-02/02_fact_sheet.md`).
     - Upgrades Applied: Narrative prose Slide 02 & Slide 07, strict US-only (`xhs-03`–`04`) vs AUS-only (`xhs-05`–`06`) path isolation with 2-level bullets + `💬 大熙实话` callouts, 4-column summary table, conversational decoupled `text.md` caption (`493/1000` chars), Auto-Fit (`title=47px, body=23px, table=21px, space=1x`).
- **Independent Critic R1 Approval & Close-out**:
  - [`d15b934d`](conversation://d15b934d-cdc3-4752-ae35-2ed4e2c475e7) approved both in R1 with zero vetoes; `export_ready.py` rendered `01.jpg..09.jpg` (`1080×1440`) and synced `caption.txt` + `pinned_comment.txt` to iCloud `XHS_Ready/261205-01/` and `XHS_Ready/261205-02/`.
  - All 6 matched pairs (`12` posts) in `Sprint1_Cover_Test` are now built, audited, and cleared; ready for XHS publishing and T+48h metric logging via `scripts/log_metrics.py add`.

---

### `[2026-12-04] Entry #23 — Prevented Xiaohongshu `#N` Ranking Collision with 10-Hashtag Cap; Re-Audited Dec Posts & Corrected `261205-01` Spring Deadlines/Tuition`
- **Root Cause**: Xiaohongshu parses any `#` inside `Title + Body` (e.g., `Imperial #2`, `CUHK（#32）`) as a `#话题` hashtag against the platform's 10-hashtag limit. `261204-02` had 13 `#` ranking tokens in `### Body:`, exhausting the 10-tag quota before reaching the 8 real hashtags in `### Hashtag:`.
- **Systemic Fix & Machine Guards**:
  1. Added `hashtags` config (`min_count: 1`, `max_count: 10`, `forbid_hash_in_caption_body: true`) in [`config/rules.json`](file:///Users/bjtiew/GitHub/XHS%20Posts/config/rules.json), and updated `QS_IN_POST` + added `caption_hashtags_clean` in [`scripts/preflight_gate.py`](file:///Users/bjtiew/GitHub/XHS%20Posts/scripts/preflight_gate.py) to block `#`/`＃` in `text.md` title, body, and pinned comment while still tracing `QS第N` / `QS并列第N`.
  2. Added a fail-fast `ValueError` guard and always-on local `caption.txt` + `pinned_comment.txt` output in [`scripts/export_ready.py`](file:///Users/bjtiew/GitHub/XHS%20Posts/scripts/export_ready.py).
  3. Updated [`config/editorial.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/config/editorial.md), [`.agents/skills/daxi-daily-post/SKILL.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/.agents/skills/daxi-daily-post/SKILL.md), and [`.agents/agents/daxi-supervisory-critic/agent.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/.agents/agents/daxi-supervisory-critic/agent.md).
- **December Posts Remediated, Re-Audited & Locally Exported (`--no-icloud` due to macOS CloudDocs hang in agent shell)**:
  - `261204-01` (`df47f6c834bcfe5d`), `261204-02` (`f042e604ae982370`), and `261205-02` (`d3463ed12a7c3772`) cleaned (`#N` → `QS第N`/`第N`), approved by independent critics ([`2d46d8da`](conversation://2d46d8da-77e7-4f8d-95e5-38877768ce2b), [`962de2c2`](conversation://962de2c2-1279-4da4-85dd-1758b2d1e49f)), cleared by `publish_gate.py`, and locally exported.
  - `261205-01` (`72f75d6fa872b852`): during re-audit, Critic [`962de2c2`](conversation://962de2c2-1279-4da4-85dd-1758b2d1e49f) caught factual errors (NYU Tandon `MS CS` is Fall-only while `MS CE/EE/Cyber` open Spring at `11/1`; UTD JSOM MSBA Spring regular deadline is `10/1`, not `12/1`), and `daxi-intel-researcher` ([`3fc6647e`](conversation://3fc6647e-7ccb-43c7-bce6-7536a8db67f7)) also updated NYU Tandon 2026–27 tuition to `$2,626/credit` (`77.8万–89.8万` total) and USC Viterbi Spring Final to `10/15`. All fixed across `02_fact_sheet.md`, `facts_2026.md`, `deck.json`, and `text.md`, then approved by Critic [`962de2c2`](conversation://962de2c2-1279-4da4-85dd-1758b2d1e49f), cleared by `publish_gate.py`, and locally exported.

---

### `[2026-12-05] Entry #24 — Daily Policy Radar (2026-12-05) + Cleared Status Verified & iCloud Synced for 261205-01 / 261205-02`
- **Daily Policy Radar (`2026-12-05`)**: Read Gmail `Daily Study Abroad & Immigration Briefing - December 5, 2026` (`1a2436bfb69ed8b1`, fresh ≤48h). **0 new S-grade shocks** (yesterday's `2026-12-04` Australia `A$1,500` onshore surcharge S-grade candidate remains queued for Sprint 2). Logged 3 A-grade items (UK BNU Student sponsor licence revocation & 90% completion BCA warning; NZ AIP Dec 7 Build-to-Rent update; Dec 4 FX spot rates), deduplicated US S.J.Res. 213 & MY MDEC FTMS freeze, filtered 1 `[PROPOSED / RUMOR]` AU deposit item, updated [`radar/radar_log.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/radar/radar_log.md), and synced iCloud `XHS_Ready/_Radar/latest.txt` via `scripts/sync_radar.py`.
- **Today's Posts (`261205-01` & `261205-02`)**: Both already existed and passed `scripts/publish_gate.py` (`72f75d6fa872b852` and `d3463ed12a7c3772`), so no duplicates were regenerated. Ran `scripts/export_ready.py` to replace the stale Dec 4 10:00 iCloud copies with the Entry #23 remediated deliverables in `XHS_Ready/261205-01/` and `XHS_Ready/261205-02/`.

---

### `[2026-12-06] Entry #25 — Daily Policy Radar (2026-12-06) + Dual-Track Production (261206-01 & 261206-02) Cleared & Exported`
- **Daily Policy Radar (`2026-12-06`)**: Read Gmail `Daily Study Abroad & Immigration Briefing - December 6, 2026` (`1a248a26c389403b`, fresh ≤48h). **0 new S-grade shocks**; logged 1 A-grade item (U.S. DOL OIG H-1B/PERM Fraud Audit `2026-12-04` `[CONFIRMED]`) + Dec 5 UTC FX rates, filtered 1 B-grade `[PROPOSED / RUMOR]` item (USCIS Premium Processing NPRM), activated `2026-12-04` queued Australia `A$1,500` onshore surcharge S-grade item for `261206-01`, updated [`radar/radar_log.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/radar/radar_log.md), and synced iCloud `XHS_Ready/_Radar/latest.txt` via `scripts/sync_radar.py`.
- **Deliverables Cleared (`scripts/publish_gate.py` ✅ CLEARED for both) & Exported to iCloud `XHS_Ready/`**:
  1. **`posts/261206-01/` (`Sprint2_Evergreen_Timely` Noon `12:30` · Timely S-Grade Preempt · `25% 买方大实话` · `Cover_A_Illustration` / `masters_A_top_editorial_navy`)**:
     - Title (`19` chars): `本申硕实话｜去澳洲读硕还选2年拿工签吗` (`content_hash = b4caa66fba92cf72` after R2 student-centric cover/title optimization & `top_editorial` layout alignment; R1 hash was `7bb91cf66f3aafa7`, `9` slides).
     - Fact-Check: [`6c714576`](conversation://6c714576-325f-4d63-9819-3903e95f5d94) verified `2026-11-28` *Migration Amendment (Onshore Application Charge and Other Measures) Regulations 2026* (`F2026L01607`) & `2026-10-02` visa-hopping ban directly on `legislation.gov.au` / `immi.homeaffairs.gov.au`; bespoke Sydney cover art generated ([`cover_aus_visa.jpg`](file:///Users/bjtiew/GitHub/XHS%20Posts/posts/261206-01/cover_aus_visa.jpg)).
  2. **`posts/261206-02/` (`Sprint2_Evergreen_Timely` Evening `20:00` · Evergreen · `35% 真实案例 / 劝退复盘` · `Cover_B_Typography` / `undergrad_B_split_oat`)**:
     - Title (`18` chars): `高申本复盘｜新加坡本科门槛与真实账单` (`content_hash = eb7addcdeebc3316`, `9` slides).
     - Fact-Check: [`82707430`](conversation://82707430-fa49-4c45-9291-c697deb05cd1) verified AY2026/27 NUS/NTU/SMU/SUTD non-subsidised vs MOE TG tuition, 3-year bond / 2 sureties / 10% compound liquidated damages / Banker's Guarantee rules, 2027 deadlines, and Curtin/JCU SG 2-year accelerated bills.
- **Independent Critic R1 Approval & Sync**: Critic [`5640740f`](conversation://5640740f-a582-4f45-a033-b361fec4c059) approved both in R1 with zero vetoes; synced `knowledge/facts_2026.md`, appended `tracker/posts_master.csv`, and exported `01.jpg..09.jpg` (`1080×1440`) + `caption.txt` + `pinned_comment.txt` + `text.md` to iCloud `XHS_Ready/261206-01/` and `XHS_Ready/261206-02/`.

---

### `[2026-12-07] Entry #26 — Daily Policy Radar (2026-12-07) + Dual-Track Production (261207-01 & 261207-02) Cleared & Exported`
- **Daily Policy Radar (`2026-12-07`)**: Read Gmail `Daily Study Abroad & Immigration Briefing - December 7, 2026` (`1a24dcd15def0b71`, fresh ≤48h). **0 S-grade shocks** (`【今日无 S 级政策变动｜常规排期照常】`); logged 1 A-grade item (Canada ESDC/Statistics Canada NOC 2026 Version 1.0 released Dec 3–4 `[CONFIRMED]`, NOC 2021 remains active for IRCC) + Dec 6 UTC FX rates, updated [`radar/radar_log.md`](file:///Users/bjtiew/GitHub/XHS%20Posts/radar/radar_log.md), and synced iCloud `XHS_Ready/_Radar/latest.txt` via `scripts/sync_radar.py`.
- **Deliverables Cleared (`scripts/publish_gate.py` ✅ CLEARED for both) & Exported to iCloud `XHS_Ready/`**:
  1. **`posts/261207-01/` (`Sprint2_Evergreen_Timely` Noon `12:30` · Topic `M-2026-002` · `35% 真实案例 / 劝退复盘` · `Cover_B_Typography` / `masters_B_editorial_obsidian`)**:
     - Title (`20` chars): `本申硕复盘｜12月全聚德补申英港怎么翻盘` (`content_hash = fc8f1ef7bfe8b033` in R2 after re-verifying Manchester MSc CPM 2027 4-round deadlines Stage 2 `2026-12-11` / Stage 3 `2027-02-19`; R1 hash `85948884e6198f84`, `9` slides).
     - Fact-Check: [`cacf2417`](conversation://cacf2417-c5c2-4d59-899e-fc35adbc4273) & [`b460e57e`](conversation://b460e57e-1b5d-4af4-a229-d352ae14cd28) verified UKVI non-London `£1,203/mo` (`2026-11-30`), 18-mo PSW (`2027-01-01`), pre-sessional deadlines, HK non-business TPg fees/2-week non-refundable deposits, and `2026-12-02` LegCo IANG 24-mo confirmation.
  2. **`posts/261207-02/` (`Sprint2_Evergreen_Timely` Evening `20:00` · Topic `U-2026-015` · `35% 真实案例 / 劝退复盘` · `Cover_A_Illustration` / `undergrad_A_frosted_oxford`)**:
     - Title (`19` chars): `高申本复盘｜二本线走英澳国际大一省1年` (`content_hash = a36c868ec70bac0b` in R2 after excluding UNSW domestic `A$38,880` rate and updating international 2027 Diploma `A$46,290–A$55,620` & Leeds ISC IY1 `£25,250–£28,500`; R1 hash `8f052dd330043133`, `9` slides).
     - Fact-Check: [`878c5575`](conversation://878c5575-e137-4c4f-80d2-0e717bc67e67) verified UK IY1 vs 1+3 (`29.73万–38.91万` savings), AUS Go8 Diploma 1+2 (`95.32万–120.76万`, `30.75万–42.13万` savings), Trinity/Taylors 2027 Foundation, and Package CoE avoiding `2026-11-28` `A$4,000` onshore renewal; bespoke UK+AUS campus cover generated ([`cover_uk_aus_iy1.jpg`](file:///Users/bjtiew/GitHub/XHS%20Posts/posts/261207-02/cover_uk_aus_iy1.jpg)).
- **Independent Critic R2 Approval & Sync**: Critic [`3c72ee36`](conversation://3c72ee36-c1b7-4285-b020-ea4e2983d286) caught both C1 issues in R1 and approved both in R2 (`fc8f1ef7bfe8b033` / `a36c868ec70bac0b`); updated `knowledge/facts_2026.md`, appended `tracker/posts_master.csv`, consumed `M-2026-002` & `U-2026-015` in `config/topic_pool.json`, and exported `01.jpg..09.jpg` (`1080×1440`) + `caption.txt` + `pinned_comment.txt` + `text.md` to iCloud `XHS_Ready/261207-01/` and `XHS_Ready/261207-02/`.

---

## Weekly Retrospective Template (Copy at End of Each Week)

```markdown
### [YYYY-MM-DD] Weekly Review — Week #XX
- **Posts Published**: X
- **Best Performing Post**: `post_XX` (CTR: X%, Comments: X, DMs: X) — Why it worked:
- **Worst Performing Post**: `post_YY` (CTR: X%, Comments: X) — What to delete/change:
- **Constraint / Prompt Updates Applied to `config/`**:
```

