import "./styles.css";
import { getSketchById, sketches } from "./sketches.js";

const app = document.querySelector("#app");
const params = new URLSearchParams(window.location.search);
const currentSketchId = params.get("sketch") || sketches[0].id;
const currentSketch = getSketchById(currentSketchId);

app.innerHTML = `
  <aside class="panel">
    <div class="brand">
      <p class="eyebrow">Cursor + p5.js</p>
      <h1>Creative Lab</h1>
      <p class="muted">
        本地热更新调审美，确认成片后再导出到 Web Editor。
      </p>
    </div>

    <label class="field">
      <span>当前草图</span>
      <select id="sketch-picker"></select>
    </label>

    <div class="card">
      <p class="label">创作建议</p>
      <p id="sketch-description"></p>
      <p id="sketch-tags" class="tags"></p>
    </div>

    <div class="card code-card">
      <p class="label">常用命令</p>
      <code>npm run dev</code>
      <code id="new-command">npm run new -- your-idea 2d</code>
      <code id="export-command"></code>
    </div>

    <div class="card">
      <p class="label">建议工作流</p>
      <p class="muted">
        先做视觉钩子，再用 Cursor 连续微调颜色、速度、噪声、拖尾和交互。
      </p>
    </div>
  </aside>

  <main class="stage">
    <div class="stage-toolbar">
      <span id="status">准备载入...</span>
      <span class="path" id="source-path"></span>
    </div>
    <div id="sketch-mount" class="sketch-mount"></div>
  </main>
`;

const picker = document.querySelector("#sketch-picker");
const description = document.querySelector("#sketch-description");
const tags = document.querySelector("#sketch-tags");
const exportCommand = document.querySelector("#export-command");
const sourcePath = document.querySelector("#source-path");
const status = document.querySelector("#status");
const mount = document.querySelector("#sketch-mount");

picker.innerHTML = sketches
  .map(
    (item) =>
      `<option value="${item.id}" ${
        item.id === currentSketch.id ? "selected" : ""
      }>${item.title} · ${item.type}</option>`,
  )
  .join("");

picker.addEventListener("change", (event) => {
  const next = new URL(window.location.href);
  next.searchParams.set("sketch", event.target.value);
  window.location.href = next.toString();
});

function cleanupActiveSketch() {
  if (window.__ACTIVE_P5__) {
    window.__ACTIVE_P5__.remove();
    window.__ACTIVE_P5__ = null;
  }

  mount.innerHTML = "";
  window.__SKETCH_MOUNT__ = null;
  window.__SKETCH_BASE__ = ".";
}

async function loadSketch(sketch) {
  cleanupActiveSketch();

  description.textContent = sketch.description;
  tags.textContent = sketch.tags.map((item) => `#${item}`).join(" ");
  exportCommand.textContent = `npm run export -- ${sketch.id}`;
  sourcePath.textContent = `public/sketches/${sketch.id}/sketch.js`;
  status.textContent = `正在载入 ${sketch.title}...`;

  window.__SKETCH_MOUNT__ = mount;
  window.__SKETCH_BASE__ = `/sketches/${sketch.id}`;

  try {
    const response = await fetch(`/sketches/${sketch.id}/sketch.js?t=${Date.now()}`);
    if (!response.ok) {
      throw new Error(`加载失败: ${response.status}`);
    }

    const code = await response.text();
    const run = new Function(code);
    run();
    status.textContent = `${sketch.title} 已载入`;
  } catch (error) {
    console.error(error);
    status.textContent = `载入失败: ${error.message}`;
    mount.innerHTML = `
      <div class="error">
        <h2>草图加载失败</h2>
        <p>${error.message}</p>
      </div>
    `;
  }
}

loadSketch(currentSketch);

if (import.meta.hot) {
  import.meta.hot.accept(() => {
    loadSketch(getSketchById(currentSketchId));
  });
  import.meta.hot.dispose(() => {
    cleanupActiveSketch();
  });
}
