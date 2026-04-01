export const sketches = [
  {
    id: "grain-orbit",
    title: "Grain Orbit",
    type: "2D",
    tags: ["粒子", "拖尾", "录屏友好"],
    description: "适合做情绪向动态壁纸和封面前 3 秒的柔和粒子轨道。",
  },
  {
    id: "shader-dream",
    title: "Shader Dream",
    type: "Shader",
    tags: ["WEBGL", "流体感", "梦境屏保"],
    description: "用独立 shader 文件做呼吸感噪波，方便继续迭代成更强视觉钩子。",
  },
  {
    id: "cyber-butterfly-v2",
    title: "Cyber Butterfly v2",
    type: "Shader",
    tags: ["赛博蝴蝶", "粉蓝霓虹", "前3秒钩子"],
    description: "Shader 版赛博蝴蝶，强调开场冲击、循环呼吸与轻微鼠标吸引。",
  },
];

export function getSketchById(sketchId) {
  return sketches.find((item) => item.id === sketchId) ?? sketches[0];
}
