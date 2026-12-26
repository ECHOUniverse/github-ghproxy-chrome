# GitHub Release 加速下载

[![License: MITNC-1.1](https://img.shields.io/badge/License-MITNC--1.1-red.svg)](LICENSE)

一个轻量级 Chrome 扩展，在 GitHub Release 页面自动为所有下载链接添加 **ghproxy 代理加速**，解决国内下载 GitHub 文件速度慢的问题。

## 效果预览

访问任意 GitHub Release 页面（如 `https://github.com/ECHOUniverse/BearTodoMenuBar/releases`），每个 Assets 和正文中的下载链接旁会自动出现 **⚡加速** 按钮：

```
┌──────────────────────────────────────────────────────┐
│  Assets                                               │
│  ┌────────────────────────────────────────────────┐  │
│  │  BearTodoMenuBar.zip                 4.2 MB ⚡加速│  │
│  │  BearTodoMenuBar.dmg                 5.1 MB ⚡加速│  │
│  │  ...                                           │  │
│  └────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────┘
```

点击 `⚡加速` 按钮，浏览器会通过 `gh-proxy.org` 代理下载文件，速度提升显著。按钮自动适配 GitHub 亮色 / 暗色主题，切换主题时无需刷新。

## 安装

### 方式一：开发者模式加载（推荐）

1. 下载 [github-ghproxy-chrome.zip](./github-ghproxy-chrome.zip) 并解压，或克隆本仓库
2. 打开 Chrome，地址栏输入 `chrome://extensions/`
3. 打开右上角「**开发者模式**」
4. 点击「**加载已解压的扩展程序**」
5. 选择项目目录

### 方式二：Chrome Web Store

> 待上架

## 使用

安装完成后无需任何配置，直接访问 GitHub Release 页面即可看到效果：

- 进入任意仓库的 Releases 页面或具体 Tag 页面
- 每个文件下载链接旁会出现 `⚡加速` 按钮
- 点击按钮即通过 ghproxy 代理高速下载
- 支持 `http://` 和 `https://` 两种协议

## 工作原理

```
原始下载链接
  https://github.com/owner/repo/releases/download/v1.0/file.zip
        │
        ▼
ghproxy 代理链接
  https://gh-proxy.org/https://github.com/owner/repo/releases/download/v1.0/file.zip
```

扩展自动识别两类下载链接并转换为代理 URL：

| 链接类型 | 原始格式 | 位置 |
|---------|---------|------|
| Assets 相对链接 | `/owner/repo/releases/download/v1.0/file.zip` | 页面底部 Assets 区域 |
| 正文内联链接 | `https://github.com/owner/repo/releases/download/v1.0/file.zip` | Release 描述正文 |

相对链接自动补全为 `https://github.com` + 路径后再拼接代理前缀。

## 技术实现

- **Manifest V3** — 使用 Chrome 最新扩展平台
- **纯 JavaScript** — 零依赖，体积 < 6 KB
- **MutationObserver + rAF 去抖** — 精确捕获 React SPA 渲染的 DOM 变更，避免重复触发
- **2 秒轮询兜底** — `setInterval` 确保异步懒加载的 Assets（折叠区域展开时）也能被捕获
- **去重标记** — 通过 `data-ghproxy-processed` 属性对原始链接和注入按钮同时标记，杜绝无限重复注入
- **深浅色自适应** — 监听 `<html data-color-mode>` 属性，自动切换亮色 / 暗色主题配色，颜色对齐 GitHub Primer 设计系统

### 主题配色

| 属性 | Light | Dark |
|------|-------|------|
| 文字 | `#0969da` | `#58a6ff` |
| 边框 | `#d0d7de` | `#30363d` |
| 背景 | `#f6f8fa` | `#21262d` |
| Hover 背景 | `#0969da` | `#1f6feb` |
| Hover 文字 | `#fff` | `#f0f6fc` |

## 文件结构

```
github-ghproxy-chrome/
├── manifest.json       # 扩展清单（Manifest V3）
├── content.js          # 核心注入脚本
├── style.css           # 按钮样式（含亮/暗双主题）
├── icons/              # 扩展图标 (16 / 48 / 128 px)
└── README.md
```

## 自定义代理地址

如需更换 ghproxy 镜像，编辑 `content.js` 第 4 行的 `GHPROXY_BASE`：

```javascript
// 默认
var GHPROXY_BASE = 'https://gh-proxy.org/';

// 其他可用镜像
// var GHPROXY_BASE = 'https://mirror.ghproxy.com/';
// var GHPROXY_BASE = 'https://ghproxy.com/';
```

## 许可

[MITNC-1.1](LICENSE)
