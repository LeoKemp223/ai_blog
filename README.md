# My Blog

一个使用纯 HTML + CSS + JavaScript 构建的个人博客，无框架依赖。

## 功能

- 文章列表（卡片式布局）
- 文章详情页（Markdown 渲染 + 代码高亮）
- 关于页面
- 自动暗色模式
- 响应式设计

## 技术栈

- 原生 HTML / CSS / JavaScript
- [marked.js](https://marked.js.org/) — Markdown 解析
- [highlight.js](https://highlightjs.org/) — 代码语法高亮
- Google Fonts (Noto Sans SC / Noto Serif SC)

## 添加文章

1. 在 `posts/` 目录下创建 `.md` 文件
2. 在 `js/config.js` 的 `posts` 数组中添加文章元数据

```javascript
{
  slug: 'article-slug',    // 对应 posts/article-slug.md
  title: '文章标题',
  date: '2025-05-20',
  tags: ['标签'],
  excerpt: '文章摘要',
  published: true
}
```

## 本地预览

使用任意静态文件服务器，例如 VS Code 的 Live Server 扩展。

> 注意：直接用 `file://` 打开 `index.html` 时，`fetch` 可能无法加载 Markdown 文件。建议使用本地服务器。

## 部署

推送到 GitHub 仓库，启用 GitHub Pages 即可。
