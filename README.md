# Pixel Office Web 🎮

<p align="center">
  <img src="./public/banner.png" alt="Pixel Office Web Banner" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white" alt="TypeScript 5.9" />
  <img src="https://img.shields.io/badge/UI-Pixel%20Office-ffb347" alt="Pixel Office UI" />
</p>

一个从 **Pixel Agents** 提取并整理出来的 **纯 Web 像素办公室展示版**。  
适合做演示、录屏、展示页、前端接入验证，也方便后续继续扩展成真正的 Web Agent 可视化界面。

🔗 当前仓库地址：  
[https://github.com/chengliang4810/pixel-office-web](https://github.com/chengliang4810/pixel-office-web)

## 🌱 项目来源

本项目主要来源于开源项目：

- [https://github.com/pablodelucca/pixel-agents](https://github.com/pablodelucca/pixel-agents)

在原项目基础上，这个仓库主要做了两件事：

1. **🈶 汉化**
   将展示层里直接暴露给用户的按钮、菜单、提示、工具栏等内容逐步改成中文。

2. **🌐 提取为纯 Web 版本**
   从原本依赖 VS Code 扩展宿主的显示层中，提取出可直接在浏览器运行的版本，方便独立部署和二次开发。

## 📸 界面预览

### 🖼️ 展示页

> 尽量保留原版像素办公室的视觉风格，把办公室本身作为主角。

![展示页截图](./public/Screenshot.jpg)

### 👤 角色素材

![角色预览](./public/characters.png)

## ✨ 目前已经支持

- 🎨 原版像素办公室风格展示页
- 🪑 家具、地板、墙体、角色素材复用原项目资源
- 👥 浏览器模式下支持新增像素员工
- 📍 新增员工时支持先选座位；不选则自动分配
- 🈶 展示层核心按钮与提示中文化
- 🌐 支持 `mock / http / websocket` 三种数据源模式
- 🔄 支持连接重试、手动刷新、最近同步时间展示
- 💾 支持浏览器本地保存布局、设置和数据源配置
- 📥 支持布局导入 / 导出

## 🧭 页面说明

### 🎬 展示页

- 地址：`/`、`/display` 或 `/display.html`
- 用途：像素办公室展示、演示、录屏、展示接入效果

### 🛠️ 管理页

- 地址：`/manage`
- 用途：配置数据源、查看运行状态、调试事件流、导入导出布局

## 🔌 数据源模式

当前支持三种模式：

- `mock`：本地演示模式
- `http`：快照 + 轮询更新
- `websocket`：实时消息驱动

管理页里可以直接切换数据源配置，并把配置保存在浏览器本地。

## 🚀 本地启动

```bash
npm install
npm run dev
```

默认开发地址：

- 展示页：`http://127.0.0.1:4173/display.html`
- 管理页：`http://127.0.0.1:4173/manage`

## 📥 克隆项目

```bash
git clone https://github.com/chengliang4810/pixel-office-web.git
cd pixel-office-web
```

## 🧪 测试与构建

```bash
npm test
npm run build
```

## 📁 仓库结构

- `src/`
  前端源码，包含展示页、管理页、适配层、像素显示层与状态逻辑

- `public/`
  静态资源，包括像素素材、字体和展示图

- `shared/`
  资产构建与解码相关共享逻辑

## 🙌 致谢

感谢原作者开放 **Pixel Agents** 的显示层设计与像素办公室视觉语言。  
这个仓库是在其基础上进行 **Web 提取** 与 **中文化整理** 后形成的版本。
