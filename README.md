# p5.js Creative Lab

这是一个为 `Cursor + p5.js` 创意制作准备的最小脚手架，目标不是做大型工程，而是让你高频跑这条流水线：

1. 在 Cursor 里先定视觉钩子。
2. 让 LLM 生成第一版 `p5.js` 草图。
3. 本地热更新反复调颜色、噪声、拖尾、速度和交互。
4. 导出到 `p5.js Web Editor` 做分享、演示或二次发布。

## 为什么这样搭

- `Vite` 只负责本地预览和热更新。
- 每个作品都保持成一个独立文件夹，核心入口就是单个 `sketch.js`。
- 如果作品带 shader，就把 `shader.vert` 和 `shader.frag` 放在同目录。
- 这样本地可跑，导出后也能直接迁移到 `p5.js Web Editor`。

## 安装和启动

```bash
npm install
npm run dev
```

打开后可以通过地址参数切换草图：

- `http://localhost:5173/?sketch=grain-orbit`
- `http://localhost:5173/?sketch=shader-dream`

## 目录结构

```text
public/sketches/
  grain-orbit/
    sketch.js
  shader-dream/
    sketch.js
    shader.vert
    shader.frag
scripts/
  create-sketch.mjs
  export-sketch.mjs
templates/
  2d/
  shader/
src/
  main.js
  sketches.js
```

## 新建草图

创建普通 2D 草图：

```bash
npm run new -- candy-breath 2d
```

创建 shader 草图：

```bash
npm run new -- dream-core shader
```

创建后会生成到 `public/sketches/<sketch-id>/`。

如果你想让左侧选择器里出现这个作品，再把它登记到 `src/sketches.js`。

## 导出到 p5.js Web Editor

```bash
npm run export -- shader-dream
```

导出结果会在 `exports/web-editor/<sketch-id>/`。

你有两种用法：

1. 直接打开导出的 `sketch.js`，复制内容到 `p5.js Web Editor` 的 `sketch.js`。
2. 如果作品包含 `shader.vert`、`shader.frag` 或图片素材，就把整个导出文件夹一起上传到编辑器。

根据 p5 官方教程，`p5.js Web Editor` 本身就是一个无需本地配置即可编写、测试、分享作品的在线环境，而官方也推荐在更进阶的阶段转向本地编辑器协作开发。[p5.js 环境配置教程](https://p5js.org/tutorials/setting-up-your-environment/) [Web Editor About](https://editor.p5js.org/about)

## 在 Cursor 里怎么用

推荐你把一次创作拆成 4 个回合发给 Cursor：

### 回合 1：定视觉钩子

```text
请做一个适合小红书前 3 秒的 p5.js 动态效果。
关键词：赛博、蝴蝶、呼吸感、粉蓝霓虹、鼠标跟随。
要求：循环播放，适合录屏，不能太像技术 demo。
请直接改 public/sketches/cyber-butterfly/sketch.js。
```

### 回合 2：做审美调参

```text
继续调整这个草图：
1. 颜色更统一，降低脏感
2. 动作放慢 20%
3. 增加轻微拖尾和噪声
4. 鼠标交互更像“被吸引”而不是硬跟随
```

### 回合 3：做视频导向优化

```text
把这个效果改成更适合录屏传播的版本：
1. 开场 2 秒就出现明显视觉高潮
2. 中间保持可循环
3. 封面截帧要好看
```

### 回合 4：做发布包装

```text
基于这个效果，给我：
1. 小红书标题 10 条
2. 封面文案 5 条
3. 评论区引导 5 条
4. 一个能继续迭代下个选题的 prompt 模板
```

## Shader 工作流

如果你要做更像“电子生命”“呼吸桌宠”“梦境屏保”的效果，推荐直接走 shader 路线。p5 官方文档明确建议将 shader 分为独立的 vertex/fragment 文件，通过 `loadShader()` 在 `preload()` 中加载，并在 `WEBGL` 模式下使用。[p5.js Shader 教程](https://p5js.org/tutorials/intro-to-shaders/) [Shader 示例仓库](https://github.com/aferriss/p5jsShaderExamples?tab=readme-ov-file)

## 适合内容创作的几个原则

- 优先做一个强母题，不要先做技术堆料。
- 单作品尽量先保持一个主效果，少做杂糅。
- 第一版先能跑，第二版再做审美微调。
- 录屏向作品要优先考虑“前 3 秒”和“封面截帧”。
- 如果准备发小红书，作品命名尽量直接对应题材词。
