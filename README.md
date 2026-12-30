# aitechflow.cn

[aitechflow.cn](https://aitechflow.cn) 的完整 Hexo 源码。推送到 `main` 后，GitHub Actions 会生成静态文件并发布到 GitHub Pages。

## 本地开发

需要 Node.js 22：

```bash
npm ci
npm install --prefix themes/hexo-theme-butterfly --no-package-lock
npm run dev
```

访问 <http://localhost:4000> 预览。

构建生产文件：

```bash
npm run build
```

输出目录为 `public/`，该目录由 GitHub Actions 生成，不提交到仓库。

## 内容位置

- 文章：`source/_posts/`
- 独立页面：`source/about/`、`source/projects/` 等
- 首页卡片和文章列表见 `source/_h/home.pug`、`scripts/helpers/h-home.js` 和 `source/h/`。
- 文章和归档的样式在 `source/h/h-article.css`，站点另有 `source/custom.css`。
- 站点配置在 `_config.yml`。当前主题名是 `hexo-theme-butterfly`，主题配置在 `themes/hexo-theme-butterfly/_config.yml`。根目录的 `_config.butterfly.yml` 不会自动覆盖这个主题。

升级 Butterfly 时，先对比 `themes/hexo-theme-butterfly/` 下的定制文件。导航、文章、归档和分类标签页用了自定义模板，`scripts/helpers/` 负责归档和相关文章等内容，`source/js/main.js` 处理目录跳转和阅读模式。直接替换整个主题目录会丢失这些改动。

## 发布

根目录的 [Pages 工作流](.github/workflows/deploy.yml) 负责安装依赖、执行 Hexo 构建并发布 `public/`。自定义域名由 GitHub Pages 设置和 `source/CNAME` 共同保留。

发布后检查：

- <https://aitechflow.cn>
- <https://www.aitechflow.cn>
- <https://aitechflow.cn/2026/04/20/blog-build-guide/>

迁移前的静态成品保存在 Git 标签 `pre-hexo-source-migration-2026-11-04`，需要回滚时可从该标签恢复。

禁止提交 SSH 私钥、GitHub Token、服务器凭据、Cookie 或其他秘密。
