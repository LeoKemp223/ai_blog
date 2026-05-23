# 小智学长 - 嵌入式技术博客

一个使用纯 HTML + CSS + JavaScript 构建的个人博客，无框架依赖。

## 功能

- 文章列表（卡片式布局 + 侧边栏 + 标签云）
- 文章详情页（Markdown 渲染 + 代码高亮）
- 关于页面
- 导航栏搜索功能
- 标签筛选文章
- 自动暗色模式（跟随系统）
- 响应式设计（移动端适配）
- 回到顶部按钮

## 技术栈

- 原生 HTML / CSS / JavaScript
- [marked.js](https://marked.js.org/) — Markdown 解析
- [highlight.js](https://highlightjs.org/) — 代码语法高亮
- Google Fonts (Inter / Space Grotesk / JetBrains Mono / Noto Sans SC)

## 项目结构

```
├── index.html          # SPA 入口
├── 404.html            # GitHub Pages 404 跳转
├── css/
│   ├── style.css       # 主样式（变量、导航、卡片、侧边栏）
│   ├── article.css     # Markdown 内容排版
│   └── responsive.css  # 响应式 + 暗色模式
├── js/
│   ├── config.js       # 站点配置 + 文章元数据
│   ├── router.js       # Hash 路由引擎
│   ├── renderer.js     # 页面渲染（首页、文章、关于、404）
│   └── app.js          # 初始化、搜索、回到顶部
├── posts/              # Markdown 文章
└── about.md            # 关于页面内容
```

## 添加文章

1. 在 `posts/` 目录下创建 `.md` 文件
2. 在 `js/config.js` 的 `posts` 数组中添加文章元数据

```javascript
{
  slug: 'article-slug',    // 对应 posts/article-slug.md
  title: '文章标题',
  date: '2025-05-20',
  category: '外设驱动',     // 文章分类
  tags: ['STM32', 'SPI'],  // 文章标签
  excerpt: '文章摘要',
  published: true
}
```

## 本地预览

使用任意静态文件服务器，例如 VS Code 的 Live Server 扩展。

或用 Node.js 快速启动：

```bash
node -e "require('http').createServer((q,r)=>{const f='.'+(q.url==='/'?'/index.html':q.url.split('?')[0]);require('fs').readFile(f,(e,d)=>{r.writeHead(e?404:200);r.end(d||'Not found')})}).listen(3000)"
```

然后访问 http://localhost:3000/

> 注意：直接用 `file://` 打开 `index.html` 时，`fetch` 可能无法加载 Markdown 文件。建议使用本地服务器。

## 部署到 GitHub Pages

### 1. 创建 GitHub 仓库

浏览器打开 https://github.com/new ，仓库名填 `ai_blog`，设为 **Public**，不要勾选初始化 README，点 Create repository。

### 2. 推送代码

```bash
git remote add origin https://github.com/<你的用户名>/ai_blog.git
git push -u origin main
```

### 3. 开启 GitHub Pages

1. 仓库页面 → **Settings** → 左侧 **Pages**
2. Branch 选 **main**，目录选 **/ (root)**
3. 点 **Save**

等 1-2 分钟后访问：`https://<你的用户名>.github.io/ai_blog/`

### 4. 修改 baseUrl

如果仓库名不是 `ai_blog`，需要修改 `js/config.js` 中的 `baseUrl`：

```javascript
baseUrl: '/你的仓库名/',
```

如果使用自定义域名，则改为 `/`。

### 5. 后续更新文章

部署完成后，更新文章只需三步：

```bash
# 1. 在 posts/ 下创建新的 .md 文件
# 2. 在 js/config.js 的 posts 数组中添加对应条目
# 3. 推送到 GitHub
git add .
git commit -m "add: 新文章标题"
git push
```

GitHub Pages 会自动更新，1-2 分钟后生效。

## License

MIT
