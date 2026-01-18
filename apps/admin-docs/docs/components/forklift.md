---
title: 3D叉车模型
atomId: Forklift
package: ui
module: modules/Forklift
category: 3D模型
description: 3D叉车模型组件，支持零件选中、高亮、缩放、透明度调整等功能
group:
  title: 3D模型
---

# 3D叉车模型

## 介绍

3D叉车模型组件，基于Three.js和React Three Fiber开发，支持零件选中、高亮、缩放、透明度调整等功能。

## 安装

```bash
pnpm add ui --filter @gbeata/admin-docs
```

## 示例

<code src="./demos/forklift"></code>

## API

| 属性名     | 描述         | 类型                | 默认值     |
| ---------- | ------------ | ------------------- | ---------- |
| height     | 容器高度     | string \| number    | '100vh'    |
| width      | 容器宽度     | string \| number    | '100vw'    |
| background | 容器背景色   | string              | '#87ceeb'  |

## 功能说明

1. **零件选中（单选）**：点击模型中的零件可以选中它
2. **高亮效果**：选中的零件会显示浅绿色高亮
3. **缩放调整**：可以通过控制面板调整选中零件的缩放倍数
4. **透明度调整**：可以通过控制面板调整选中零件的透明度

## 事件

组件支持通过回调函数获取选中的零件信息，用于后续处理。

## 注意事项

1. 确保模型文件（FBX格式）已正确加载
2. 支持的浏览器需要具备WebGL支持

## 依赖

- three
- @react-three/fiber
- @react-three/drei
- react
- react-dom
