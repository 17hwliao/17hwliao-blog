# 博客内容与发布工作流

复核日期：2026-12-05（Asia/Shanghai）。

本文是 17hwliao Blog 的日常维护入口，覆盖站点边界、文章格式、图片与文档维护、提交推送、Vercel 与 GitHub Pages 发布、验收和回滚。架构目标见 `ARCHITECTURE.md`，最近一次全量代码 Review 结论见 `REVIEW-2026-12-02.md`。

## 站点与仓库

| 对象 | 地址或路径 | 事实源与更新方式 |
| --- | --- | --- |
| 动态站 | <https://17hwliao.vercel.app/> | 源码仓库 `main` 推送后由 Vercel 部署；服务端 API 只在这里可用 |
| 静态站 | <https://17hwliao.github.io/> | 由当前源码隔离构建后发布到独立生成物仓库 `main` |
| 源码 | <https://github.com/17hwliao/17hwliao-blog> | 文章、文档、源代码和公开素材的唯一事实源 |
| 上游 | <https://github.com/YYsuni/2025-blog-public> | 项目来源参考；日常内容发布使用 `origin` |
| 静态生成物 | <https://github.com/17hwliao/17hwliao.github.io> | 只存发布脚本生成的静态文件，不直接维护 |
| Orca 项目入口 | `C:/Users/17hwliao/Documents/Orca/Blog` | 通过目录联接访问原工作区；不是另一份代码副本 |

动态站和静态站共用 `public/blogs/`、`src/` 中的页面与样式。不要把静态仓库当作源码仓库修改，也不要在本地静态 checkout 中手工修页面。静态本地 checkout 可能落后远端，发布前以远端 `main` 为准。

## 当前内容

接收时源码工作区包含 226 篇文章，分类为 `Goland` 127 篇、`JAVA` 98 篇、`Music` 1 篇；2026-12-05 另开设 `云原生` 分类，等待第一篇文章接入。这个统计随内容变化，以 `public/blogs/index.json` 和 `public/blogs/categories.json` 为准：

```powershell
$posts = Get-Content -Raw -Encoding UTF8 public/blogs/index.json | ConvertFrom-Json
$posts.Count
$posts | Group-Object category | Sort-Object Count -Descending | Select-Object Count,Name
```

文章、项目、相册、音乐和站点配置的位置见根目录 `README.md` 的“配置入口”。涉及发布地址、仓库状态和近期任务时，同时查看 Orca 入口下的 `handoff/CURRENT.md`、`handoff/project.json` 和 `handoff/TASKS.md`。

## 文章格式

每篇文章使用一个稳定、不可随意改名的 `slug`：

```text
public/blogs/
  index.json
  categories.json
  <slug>/
    config.json
    index.md
    <sha256>.<ext>        # 可选：正文或封面图片
```

`slug` 应是单个文件名片段，不能包含 `/`、`\`、`?`、`#`、`%`、边界空白或控制字符。创建前必须检查目录和索引中都不存在同名项。修改普通标题不需要改 `slug`，因为公开文章地址依赖它。

### `config.json`

一份完整配置示例：

```json
{
  "title": "文章标题",
  "tags": ["Go", "Agent"],
  "date": "2026-12-05T00:00:00.000Z",
  "createdAt": "2026-12-05T00:00:00.000Z",
  "updatedAt": "2026-12-05T00:00:00.000Z",
  "contentUpdatedAt": "2026-12-05T00:00:00.000Z",
  "firstPublishedAt": "2026-12-05T00:00:00.000Z",
  "publishedAt": "2026-12-05T00:00:00.000Z",
  "summary": "给归档和搜索使用的一段摘要。",
  "category": "Goland",
  "cover": "/blogs/<slug>/<sha256>.png",
  "hidden": false
}
```

字段规则：

- `title`、`date`、`tags`、`summary` 是正常阅读和归档需要的字段。
- `date` 使用可解析的 ISO 时间；列表按它降序排列，同日再按 `slug` 排序。
- `createdAt`、`updatedAt`、`contentUpdatedAt`、`firstPublishedAt`、`publishedAt` 用于区分创建、元数据更新、正文更新、首次发布和最近发布；导入来源有真实时间时保留原值。
- `category` 使用 `categories.json` 中已有的值。新增分类要同时更新该文件，并检查归档页；当前可选值为 `JAVA`、`Goland`、`云原生` 和 `Music`。
- `cover` 使用根路径。仅控制封面，不等同于正文图片。
- `hidden: true` 只从公开发现入口过滤，不构成隐私保护。内容一旦进入公开仓库仍可被获取。
- `source` 只用于记录玉雀 Lakebook 等迁移来源，普通新文章不需要填写。

### `index.md`

`index.md` 只保存 Markdown 正文，不要再重复 YAML front matter。现有渲染器支持标题、列表、表格、代码块、KaTeX 公式和安全 HTML 转换；正文中的代码语言、表格、公式与图片替代文本要保留。

图片建议使用仓库内公开路径，例如：

```markdown
![界面截图](/blogs/example-slug/0123456789abcdef.png)
```

本地上传器生成的图片会放到 `public/blogs/<slug>/`，文件名是文件内容的 SHA-256。正文引用必须指向实际存在的公开文件。静态发布校验会逐张读取绝对路径图片，缺图会阻止发布。

### `index.json` 与 `categories.json`

`public/blogs/index.json` 是归档、搜索、RSS、sitemap 和静态构建共享的文章目录。新增或更新文章时，索引项需要与文章配置一致，并且整份索引按 `date` 降序排序。网页写作提交会通过 `prepareBlogsIndex` 把同一篇文章的索引项原子 upsert；手工维护时也要同时修改配置、正文和索引。

`public/blogs/categories.json` 当前结构为：

```json
{
  "categories": ["JAVA", "Goland", "Music"]
}
```

目录或索引解析失败不能被当作空列表处理，否则会丢失文章发现入口。

## 新增、更新与删除

### 通过网页写作入口

1. 本地运行 `pnpm dev`，打开 <http://127.0.0.1:2025/write>；线上入口为 <https://17hwliao.vercel.app/write>。
2. 公开默认目标是 `17hwliao/17hwliao-blog` 的 `main` 分支，GitHub App ID 为 `5475190`，配置在 `src/config/github.json`。
3. 按页面文件选择入口导入自己的 GitHub App 私钥。私钥和短期令牌只留在当前页面内存，不要写入仓库、`.env.local`、日志或分享消息。
4. 填写 slug、标题、日期、摘要、分类、标签与正文。上传图片后把图片项拖入正文；本地文件使用 `local-image:<id>` 临时占位，提交时统一替换为哈希路径。
5. 发布操作固定一个最新 parent commit，读取远程配置和正文做冲突比较；同名创建、旧版本覆盖和重复提交都会停止。成功后创建 GitHub commit，但不会自动同步静态仓库。
6. 浏览器提交后，等对应动态部署完成；运行静态同步前还要把该提交推送到源码 `origin/main`，因为 `publish:pages` 只允许发布已经推送的本地 `HEAD`。

编辑时不能修改 slug；删除会同时处理配置、正文、马赛克封面和索引。GitHub 写权限、部署完成与静态同步是三个独立结果，不能用一个成功回执代替全部验收。

### 通过本地 Git

1. 先检查 `git status --short --branch`、`git remote -v` 和已有相关提交，保留其他未提交工作。
2. 创建或更新 `public/blogs/<slug>/`，同步修改 `public/blogs/index.json`；只有新增分类时才改 `categories.json`。
3. 运行定向验证，再按风险运行完整测试、类型检查和生产构建。
4. 只提交本任务涉及的文章与文档，提交说明使用仓库现有的简短中文或 conventional 风格。
5. 推送源码 `main`；只有源码提交已经是 `origin/main` 时，才运行静态发布。

最小文章专项检查：

```powershell
$slug = 'example-slug'
Test-Path "public/blogs/$slug/config.json"
Test-Path "public/blogs/$slug/index.md"
Get-Content -Raw -Encoding UTF8 "public/blogs/$slug/config.json" | ConvertFrom-Json | Out-Null
$posts = Get-Content -Raw -Encoding UTF8 public/blogs/index.json | ConvertFrom-Json
($posts | Where-Object slug -eq $slug | Measure-Object).Count
Get-Content -Raw -Encoding UTF8 public/blogs/categories.json | ConvertFrom-Json | Out-Null
```

正文图片可以逐项检查：

```powershell
$markdown = Get-Content -Raw -Encoding UTF8 "public/blogs/$slug/index.md"
[regex]::Matches($markdown, '!\[[^\]]*\]\((/[^)\s]+)\)') | ForEach-Object {
  $path = Join-Path 'public' $_.Groups[1].Value.TrimStart('/')
  [pscustomobject]@{ Image = $_.Groups[1].Value; Exists = Test-Path $path }
}
```

## 文档维护

项目维护文档放在 `docs/`，使用 Markdown，文件名表达主题而不是持续编号。每次改动写清日期、范围、实际执行过的验证、未验证边界和后续入口；历史通过不能替代当前提交的验收。

常见文档任务：

- 站点边界、维护流程或发布规则变化：更新 `docs/BLOG-WORKFLOW.md`。
- 架构目标变化：更新 `docs/ARCHITECTURE.md`。
- Review 或阶段结果：新增带日期的 Review 文档，并只修复已确认问题。
- 功能入口、配置路径或用户操作变化：同步根目录 `README.md` 和 `LOCAL_DEVELOPMENT.md`。
- Orca 接管状态、仓库 SHA、待办与证据位置：更新 `handoff/CURRENT.md`、`handoff/project.json`、`handoff/TASKS.md`。

文档提交沿用代码提交流程。纯文档改动至少检查 Markdown 链接、相对路径和命令是否对应当前源码；涉及发布或运行命令时，还要实际执行一次关键命令。

## 验证与构建

在 `dynamic-blog` 中按改动风险执行：

```powershell
pnpm test
pnpm typecheck
pnpm build
```

- 文章或内容变更至少执行 `pnpm test` 和 `pnpm typecheck`；页面上线前做 `pnpm build`。
- 页面、状态、异步或发布链路变更应做更多定向测试；完成后只跑一次必要回归。
- 视觉与交互变更要在实际渲染中检查桌面和窄屏；构建成功不能代替画面。
- 静态发布脚本会再次构建并校验，但它不能替代源码测试。

本地预览：

```powershell
pnpm dev --hostname 127.0.0.1
```

入口为 <http://127.0.0.1:2025/>。验证动态站至少检查首页、`/blog/`、目标文章、`/rss.xml` 和 `/sitemap.xml`；涉及编辑器时再检查 `/write` 与冲突、图片和错误的可见状态。

## 推送与两个站点

### 动态站

1. 确认目标提交只包含本任务改动，工作区没有意外文件。
2. 推送源码：

```powershell
git push origin main
```

3. 如果 Vercel 已连接该仓库，部署通常由推送触发。必须从 Vercel 或线上页面确认对应 commit，等待或收到 GitHub 推送回执不能单独证明部署完成。
4. 检查动态站首页与目标文章；需要服务端 API 的功能以动态站为准。

### 静态站

`pnpm publish:pages` 不接受未提交、未推送或不在 `main` 的源码。它会：

1. 拒绝脏工作区和错误的 origin。
2. 要求本地 `HEAD` 与源码 `origin/main` 相同。
3. 在 `.local-preview/pages-build-*` 隔离构建，不切换源码分支。
4. 复制 Git 已跟踪的公开素材，移除 `/api`，生成文章静态参数并预渲染正文。
5. 校验每篇可见文章的标题、正文是否仍为加载壳以及绝对路径图片是否存在。
6. 用独立 Git index 写入静态仓库 tree，以普通 fast-forward push 追加生成物提交；并发更新不会强推。
7. 将 source SHA、静态 commit、文章数和 `pushed` 状态写入 `.local-preview/pages-publication.json`。

执行：

```powershell
pnpm publish:pages
```

完成后核对：

```powershell
Get-Content -Raw -Encoding UTF8 .local-preview/pages-publication.json
git --git-dir=.git show origin/main:build-info.json
git ls-remote https://github.com/17hwliao/17hwliao.github.io.git refs/heads/main
```

最后打开静态站对应文章和 `/rss.xml`。`build-info.json.source` 必须等于源码 SHA；静态 commit 不能误当成源码 commit。

## 回滚与故障处理

- 源码内容错误：修复后创建新提交并正常推送，再重新构建静态站；不要改写公开历史。
- 动态部署失败：保留源码提交，从 Vercel 日志定位；定时等待、缓存清理或本地构建成功都不能证明 Vercel 成功。
- 静态发布失败：先看脚本拒绝原因，修正源提交或并发状态后重新运行。不要在静态仓库手工打补丁。
- 静态站点代码加载失败但 HTML 正确：检查页面资源与浏览器控制台，不能只看 HTTP 200。
- 远端写入回执丢失：先检查 GitHub 最新提交和分支 SHA；不要盲目重放提交。
- 需要紧急撤回公开内容时，先确认可见范围和是否涉及敏感材料，再按当前授权提交删除或回滚；移除索引不等于私有化已公开仓库历史。

## 秘密与边界

- `.env.local`、GitHub App 私钥、模型密钥、访问令牌和配额账本不提交、不输出、不复制进交接文档。
- 静态站没有 Next.js API；助手、服务端贡献接口等能力以动态站为准。
- `blog-publisher` 独立 Markdown 转换工具已由用户取消，不恢复。
- 远端推送、PR、Release、标签或部署必须来自当前任务授权；日常接手阅读不自动产生发布权限。
