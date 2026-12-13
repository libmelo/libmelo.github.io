# 碳基小模型的训练日志

Astro 6 + Pagefind，使用 Mizuki 的横幅样式和波浪组件改编。角色原设与主题许可见 site/NOTICE.md。

使用 Node 22.12+，在项目根目录运行 npm ci、npm run dev。文章仍在 source/_posts，保留 YYYY-MM-DD HH:mm:ss 日期和文件名，确保原网址不变。栏目、标题和布局见 site/src。旧 Hexo 配置和主题仅保留作迁移参考。

npm run build 会生成 site/dist 并检查旧网址。GitHub Actions 构建和保存产物，发布时将 site/dist 的内容（包括 .nojekyll）同步至 master 根目录。
