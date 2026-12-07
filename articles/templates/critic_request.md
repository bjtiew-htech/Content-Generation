# 长文独立审核请求（送交 daxi-supervisory-critic）

请以**长文模式（`articles/posts/<article_id>`）**独立审核以下长文交付包：

- **文章目录**：`/Users/bjtiew/GitHub/Content-Generation/articles/posts/<article_id>`
- **content_hash**：`<preflight_article.py 输出的 16 位哈希>`
- **参考规则文件**：
  - `/Users/bjtiew/GitHub/Content-Generation/shared/config/brand.md`
  - `/Users/bjtiew/GitHub/Content-Generation/articles/config/editorial.md`
  - `/Users/bjtiew/GitHub/Content-Generation/articles/config/rules.json`

请重点核查长文检查清单 **A1–A7**：
1. 独立用 `search_web` 抽查正文内 ≥5 条核心事实声明（1 轮并行 5–6 次搜索，禁超 8 次）；
2. 核对 `blog.md`（Frontmatter 对齐 DaxiHub Notion、`TL;DR`、对比表、2 案例推演、≥2 题 FAQ、无二维码）；
3. 核对 `zhihu.md`（前 150–200 字已针对目标问题独立改写、零外链、零知乎限流词）；
4. 核对 12 年买方顾问人味，无 `EliteWorld` 及绝对化禁用词。

请严格按以下格式回复：
```
POST: <article_id>
VERDICT: APPROVED   # 或 VETO_REJECT
AUDITED_HASH: <16位哈希>
A1 PASS/FAIL — 证据
A2 PASS/FAIL — 证据
A3 PASS/FAIL — 证据
A4 PASS/FAIL — 证据
A5 PASS/FAIL — 证据
A6 PASS/FAIL — 证据
A7 PASS/FAIL — 证据
返工指令（仅 VETO）：...
```
