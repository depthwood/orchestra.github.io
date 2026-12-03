# Orchestra Website

Orchestra（Agent Hub）测试官网的纯静态版本。

## 目录

- `index.html`：页面结构与内容
- `styles.css`：视觉、主题与响应式样式
- `script.js`：主题切换、移动导航与轻量交互
- `orchestra-logo.svg`：项目 Logo

无需安装依赖或执行构建命令，直接打开 `index.html` 即可预览，也可以使用任意静态文件服务器托管。

## 本地预览

```powershell
python -m http.server 4173
```

然后访问 `http://localhost:4173`。

## 同步宣传页

在相邻的 Orchestra 项目中安装 web 依赖后，运行 `node sync-landing.mjs`，即可从 LandingView.vue 重新生成本站的 JS、CSS 和 Logo。也可传入 Orchestra 的 web 目录作为第一个参数。
