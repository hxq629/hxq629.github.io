# HXQ · Personal Blog

一个零构建的科技风个人博客。纯 HTML / CSS / JavaScript，无依赖、无打包步骤，直接托管在 GitHub Pages。

**线上地址：** https://hxq629.github.io/  
**仓库：** https://github.com/hxq629/hxq629.github.io

## 设计

- **深色仪器感**：近黑底、薄荷绿强调色、细网格、终端标签与等宽字体系统。
- **有呼吸的动效**：Canvas 粒子网络、滚动揭示、磁吸式悬停、命令面板（⌘K / Ctrl+K）。
- **内容优先**：无弹窗、无追踪、无 Cookie；支持 `prefers-reduced-motion`。
- **双主题**：深色 / 浅色，可记忆偏好。
- **响应式**：桌面、平板、手机三档布局。
- **可访问**：语义化结构、跳转链接、键盘导航、可见焦点。

## 本地预览

不需要安装任何依赖。任选一种：

```bash
# Python 3
python -m http.server 8080

# Node.js
npx serve .
```

然后访问 `http://localhost:8080`。

> 直接双击 `index.html` 也能打开，但用本地服务器可以模拟真实的路径行为。

## 目录

```text
.
├── index.html                  # 首页
├── 404.html                    # 自定义 404
├── feed.xml                    # RSS
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── css/style.css           # 全站样式
│   ├── css/article.css         # 文章模板样式
│   ├── js/main.js              # 首页交互
│   ├── js/article.js           # 文章页交互
│   ├── fonts/                  # 自托管字体
│   └── img/
└── posts/
    ├── designing-a-terminal-aesthetic.html
    ├── canvas-particle-system.html
    ├── static-blog-architecture.html
    └── writing-as-a-developer.html
```

## 发布

站点部署在 GitHub Pages 的 `main` 分支根目录。更新内容后推送即可，通常 1–2 分钟生效。

```bash
git add .
git commit -m "content: new note"
git push
```

如果本机没有安装 Git，也可以直接在 GitHub 仓库页面编辑或上传文件，提交后 Pages 会自动重建。不需要 GitHub Actions，也不需要构建。

## 修改内容

1. **个人信息**：首页中的 `HXQ`、`hxq629`、头像 `assets/img/avatar.png`，以及 `feed.xml`、`sitemap.xml` 中的名字与链接。
2. **首页文案**：`index.html` 中的 hero、about、focus 区块。
3. **文章**：复制 `posts/` 下任意一篇作为模板，替换标题、meta、目录和正文；再把链接加到首页与 `feed.xml`。
4. **配色**：`assets/css/style.css` 顶部的 CSS 变量。
5. **社交链接**：搜索 `https://github.com/hxq629` 或 `https://github.com/`。

## License

内容（文章与图片）版权归作者所有。代码部分可自由参考与修改。
