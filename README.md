# 碳基小模型的训练日志

[打开博客](https://libmelo.github.io/) · [查看构建和发布](https://github.com/libmelo/libmelo.github.io/actions/workflows/blog.yml)

## 写一篇新文章

在项目根目录使用 Node.js 22.12 或更高的 22.x 版本。首次使用或锁文件变更后运行 `npm ci --ignore-scripts`。

```sh
npm run new -- summer-notes "夏日笔记"
npm run dev
```

这会按上海时间创建 `source/_posts/summer-notes.md`，已有同名文件不会被覆盖。正文从二级标题开始，二级和三级标题会出现在文章目录里。

- 本地开发预览会显示草稿。设为 `draft: true` 的文章不会出现在正式页面、搜索结果、站点地图与订阅源中。此仓库公开，草稿内容一经提交就能从 GitHub 读到。私密草稿请只保存在本机。
- 写好后设置 `draft: false`。文件名决定网址最后一段，日期决定前三级路径。已发布的文章请保持两者不变。
- 运行 `npm run build` 和 `npm run preview` 核对生产效果。全文搜索要等 Pagefind 在构建时生成索引才可用。
- 将文章和相关图片提交到 `source`，也可以先在分支发起 PR。合并后由 Actions 发布，通常不需要手工修改 `master`。

## 文章字段

```yaml
---
title: "夏日笔记"
date: "2026-07-12 10:00:00"
draft: true
description: "写下这篇文章想解决的问题或主要结论。"
section: 个人随笔
categories: [ACG]
tags: [动画, 夏天]
cover: /covers/glider.webp
---
```

`section` 选择一个栏目。未填写时归入个人随笔。改栏目或子分类不会改变文章网址。

| 栏目 | 子分类示例 |
| --- | --- |
| [技术笔记](https://libmelo.github.io/tech/) | 编程语言、机器学习、开发工具、游戏开发 |
| [科研前沿](https://libmelo.github.io/research/) | 生物信息学、微生物学、组学分析、文献解读 |
| [个人随笔](https://libmelo.github.io/essays/) | ACG、日常 |

`categories` 决定栏目页内的筛选项。除常驻的 [ACG](https://libmelo.github.io/essays/acg/) 外，子分类有文章后才会出现。动画、漫画和游戏随笔使用 `section: 个人随笔` 与 `categories: [ACG]`。跨栏目主题可写入 `tags`，例如游戏开发笔记可以归入技术笔记，添加 `tags: [ACG]`。

摘要、标签、子分类、封面和 `doi` 都可以省略。封面放在 `site/public/covers/`，使用以 `/covers/` 开头的网址。可在正文用 `![图像说明](/covers/glider.webp)`。没有封面时卡片使用纯文字，没有摘要时显示首行内容。

### 公式与图表

用 `$E=mc^2$` 写行内公式。独立公式上下各写一行 `$$`。Mermaid 图表由本地库绘制，普通文章不会请求图表脚本。

```mermaid
flowchart LR
  A[笔记] --> B[整理] --> C[发布]
```

插入脚注时在正文写 `[^1]`，另起一段写 `[^1]: 作者、题名和文献链接。`。代码块可指定语言，例如 `python`。用浏览器打印功能可另存为 PDF。

## 站点维护

- 发布工作流见 [blog.yml](.github/workflows/blog.yml)。PR 只运行构建检查。推送到 `source` 后，独立发布任务把已检查产物同步到 Pages 的 `master` 分支并请求构建。可在 Actions 中选择 `source` 手动重试。回退时请还原相应源码提交。
- 主题布局在 `site/src`，浏览器通过 `blog-theme` 记住外观偏好，默认跟随系统。文章样式和阅读工具分别在 `summer.css`、`reading.js`。
- 栏目定义在 [blog.js](site/src/blog.js)，列表和筛选在 [Feed.astro](site/src/Feed.astro)。栏目插画在 `site/public/sections/`，关于页在 [about.astro](site/src/pages/about.astro)。
- 请勿在 Markdown、客户端代码或静态资源里保存 OAuth 密钥。旧 Hexo 主题仅作历史参考，Gitalk 已禁用。
- 角色原设和主题许可见 [NOTICE](site/NOTICE.md)。
