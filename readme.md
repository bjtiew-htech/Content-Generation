# 大熙教育 · 小红书内容引擎（速查手册）

每天两篇：**12:30 本申硕（`-01`）**｜**20:00 高申本 & 家长（`-02`）**。

---

## 1. 30 秒看懂现在怎么跑（Content-Only + 按需导出）

1. **AI 只写内容（省 ~75% Token）**：每次出稿只产出 `text.md` + `deck.json`（不写长 HTML，也不预先批量生成 `.jpg`）。
2. **机器与独立审核把关**：Playwright 无头校验 DOM/字号/孤行 → 独立审核员联网核实 2026 数据 → `publish_gate.py` 放行。
3. **打开面板挑模板 + 按需导图**：用浏览器打开 [`tools/dashboard.html`](tools/dashboard.html)，自由切换 **Case 1（纯文字封面）** 或 **Case 2（图文/照片封面，支持拖入照片、缩放裁切、滤镜与角标）**，需要发帖时再点导出 `1080×1440` JPG。

---

## 2. 每日操作速查（复制即用）

### 动作 A：手动触发今天两篇帖子（在 Antigravity 对话中发送）
```text
用 daxi-daily-post（或 run_workflow 跑 scripts/workflows/daily_pair.py）生成今天的双帖 posts/YYMMDD-01 和 posts/YYMMDD-02
```
*(Mac Mini 不用常开，想出稿时手动发一句即可；Orchestrator 会先规划好选题与结构，再并行核查事实、写稿、过审。)*

### 动作 B：打开 Dashboard 挑模板 / 看选题池透视面板
```bash
open tools/dashboard.html          # 模板工坊 & JPG 按需导出
open tools/topics_dashboard.html   # 选题池算法透视、未来 10 天排期 & 覆盖热图
```
- **直接用浏览器导出**：选中帖子 → 切换 Case 1 / Case 2 版式与配色（Case 2 可直接拖入本地照片并调 Zoom/Pan/滤镜）→ 点 **「导出全部 JPG」**。
- **或用命令行批量导出**（适合使用了相对路径本地图片的帖子）：
```bash
python3 scripts/render_deck.py posts/YYMMDD-01 --from-deck
```

### 动作 C：发布 48 小时后录数据 & 看 A/B 实验结论
```bash
# 录入数据（会自动同步到 tracker/posts_master.csv）
python3 scripts/log_metrics.py add 261109-01 --impressions 820 --views 131 --likes 3 --comments 2 --saves 5 --shares 1 --avg-view-sec 41 --followers 1

# 集齐 Sprint 1 的 6 对数据后判定胜出封面
python3 scripts/log_metrics.py evaluate Sprint1_Cover_Test
```

---

## 3. 封面两套模板体系（可在 Dashboard 随时互换）

| 模式 | 适用场景 | 可选版式（`tools/deck_engine.js`） |
| :--- | :--- | :--- |
| **Case 1（纯文字）** | 封面 + 内页全纯文字数据卡 | `B1` 瑞士双阵营记分板 / `B2` 大数字便当盒 / `B3` 阶梯分档矩阵 / `B4` 咨询档案封皮 |
| **Case 2（图文封面）** | 封面带照片/插画 + 内页纯文字 | `A1` 双联画框 / `A2` 杂志大主图 / `A3` 全屏渐变底图 / `A4` 拍立得拼贴 |

---

## 4. 两道机器闸门 & 安全护栏（自动生效）

- **门禁 #1 `scripts/preflight_gate.py posts/<id>`**：检查标题 ≤20 字且含 `｜`、正文+Hashtag ≤1000 字、无违禁/限流/诱导评论词、DOM 零溢出、字号下限（正文 ≥21px / 表格 ≥19px / 标题 ≥44px）、无单字孤行、地区 ≤2、QS 排名溯源与事实 90 天新鲜度。
- **门禁 #2 `scripts/publish_gate.py posts/<id>`**：直接核对独立审核员原始对话记录里的 `VERDICT: APPROVED` 与当前内容哈希；审完改过任何文件都会自动作废。
- **Lifecycle Hooks（`.agents/hooks.json`）**：开聊自动汇报 Sprint 进度与待录数据清单；硬拦截访问 `_archive/`；阻止带着 preflight FAIL 收工。

---

## 5. 目录一眼定位

```text
AGENTS.md                      AI 入口规则
config/                        rules.json（唯一规则源）/ topic_pool.json（选题池）/ brand.md / editorial.md / pipeline.md / admissions_calendar.json
experiments/sprint_01.md       当前 A/B 测试排期（6 对）
knowledge/facts_2026.md        带核验日期的 2026 招生事实库
tools/dashboard.html           本地离线排版预览 & JPG 导出面板
tools/topics_dashboard.html    选题池算法透视、What-If 模拟器 & 10 天排期面板
tools/deck_engine.js           JS 模板引擎（Case 1 & Case 2 共 8 种封面 + 4 种内页风格）
scripts/                       preflight_gate.py / publish_gate.py / topic_pool.py / render_deck.py / log_metrics.py
scripts/workflows/daily_pair.py 手动触发双帖并行工作流
scripts/hooks/                 SessionStart / PreToolUse / Stop 护栏脚本
tracker/                       posts_master.csv / metrics_snapshots.csv
posts/YYMMDD-XX/               每帖交付物（01_brief / 02_fact_sheet / text.md / deck.json / critic_audit.md）
```

> **依赖**：`npm install`（Playwright Chromium）；Python 依赖 `beautifulsoup4`、`Pillow`。
