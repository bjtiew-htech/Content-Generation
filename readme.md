# 大熙教育 · 小红书内容引擎（速查手册）

每天两篇：**12:30 本申硕（`-01`）**｜**20:00 高申本 & 家长（`-02`）**。

---

## 1. 30 秒看懂现在怎么跑（Content-Only + 按需导出）

1. **AI 只写内容（省 ~75% Token）**：每次出稿只产出 `text.md` + `deck.json`（不写长 HTML，也不预先批量生成 `.jpg`）。
2. **机器与独立审核把关**：Playwright 无头校验 DOM/字号/孤行 → 独立审核员联网核实 2026 数据 → `publish_gate.py` 放行。
3. **打开面板挑模板 + 按需导图**：用浏览器打开 [`xhs/tools/dashboard.html`](xhs/tools/dashboard.html)，自由切换视觉版式并导出 `1080×1440` JPG；云端与日常操盘使用 [`dashboard/ui/topics_dashboard.html`](dashboard/ui/topics_dashboard.html)（已部署至 Cloudflare Workers）。

---

## 2. 每日操作速查（复制即用）

### 动作 A：手动触发今天两篇帖子（在 Antigravity 对话中发送）
```text
用 daxi-daily-post（或 run_workflow 跑 xhs/scripts/workflows/daily_pair.py）生成今天的双帖 xhs/posts/YYMMDD-01 和 xhs/posts/YYMMDD-02
```
*(Mac Mini 常开 + 手机远程操作；Orchestrator 会先规划好选题与结构，再并行核查事实、写稿、过审并同步云端。)*

### 动作 B：打开 Dashboard 挑模板 / 看选题池透视面板
```bash
open xhs/tools/dashboard.html               # 模板工坊 & JPG 按需导出
open dashboard/ui/topics_dashboard.html     # 选题池算法透视、未来 5 天排期 & 覆盖热图
```
- **直接用浏览器导出**：选中帖子 → 切换浅底排版与配色 → 点 **「导出全部 JPG」**。
- **或用命令行批量导出**：
```bash
python3 xhs/scripts/render_deck.py xhs/posts/YYMMDD-01 --from-deck
```

### 动作 C：发布 48 小时后在云端工作台或命令行录数据
```bash
# 录入数据（会自动同步到 xhs/tracker/posts_master.csv）
python3 xhs/scripts/log_metrics.py add 261109-01 --impressions 820 --views 131 --likes 3 --comments 2 --saves 5 --shares 1 --avg-view-sec 41 --followers 1
```

---

## 3. 封面两套模板体系（可在 Dashboard 随时互换）

| 模式 | 适用场景 | 可选版式（`xhs/tools/deck_engine.js`） |
| :--- | :--- | :--- |
| **Case 1（纯文字）** | 封面 + 内页全纯文字数据卡 | `B1` 瑞士双阵营记分板 / `B2` 大数字便当盒 / `B3` 阶梯分档矩阵 / `B4` 咨询档案封皮 |
| **Case 2（图文封面）** | 封面带照片/插画 + 内页纯文字 | `A1` 双联画框 / `A2` 杂志大主图 / `A3` 全屏渐变底图 / `A4` 拍立得拼贴 |

---

## 4. 两道机器闸门 & 安全护栏（自动生效）

- **门禁 #1 `xhs/scripts/preflight_gate.py xhs/posts/<id>`**：检查标题 ≤20 字且含 `｜`、正文+Hashtag ≤1000 字、无违禁/限流/诱导评论词、DOM 零溢出、字号下限（正文 ≥21px / 表格 ≥19px / 标题 ≥44px）、无单字孤行、地区 ≤2、QS 排名溯源与事实 90 天新鲜度。
- **门禁 #2 `xhs/scripts/publish_gate.py xhs/posts/<id>`**：直接核对独立审核员原始对话记录里的 `VERDICT: APPROVED` 与当前内容哈希；审完改过任何文件都会自动作废。
- **Lifecycle Hooks（`.agents/hooks.json`）**：开聊自动汇报 Sprint 进度与待录数据清单；硬拦截访问 `_archive/`；阻止带着 preflight FAIL 收工。

---

## 5. 目录一眼定位

```text
AGENTS.md                               AI 入口规则
shared/                                 共享底座：facts_2026.md / radar_log.md / brand.md / pipeline.md / admissions_calendar.json / hooks
xhs/                                    小红书图文流水线：config / posts / scripts / templates / tools / tracker / experiments / LOGBOOK.md
articles/                               知乎与官网 Blog 长文渠道
dashboard/                              Cloudflare Workers + D1 + Web/Mobile 操盘工作台（ui/topics_dashboard.html）
```

> **依赖**：`npm install`（Playwright Chromium）；Python 依赖 `beautifulsoup4`、`Pillow`。
