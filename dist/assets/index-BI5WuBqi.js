var e=(e,t)=>()=>(e&&(t=e(e=0)),t),t=(e,t)=>()=>(t||e((t={exports:{}}).exports,t),t.exports);(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),e.crossOrigin===`use-credentials`?t.credentials=`include`:e.crossOrigin===`anonymous`?t.credentials=`omit`:t.credentials=`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var n=e((()=>{}));function r(e){return i.find(t=>t.id===e)??i[0]}var i,a=e((()=>{i=[{id:`grain-orbit`,title:`Grain Orbit`,type:`2D`,tags:[`粒子`,`拖尾`,`录屏友好`],description:`适合做情绪向动态壁纸和封面前 3 秒的柔和粒子轨道。`},{id:`shader-dream`,title:`Shader Dream`,type:`Shader`,tags:[`WEBGL`,`流体感`,`梦境屏保`],description:`用独立 shader 文件做呼吸感噪波，方便继续迭代成更强视觉钩子。`},{id:`cyber-butterfly-v2`,title:`Cyber Butterfly v2`,type:`Shader`,tags:[`赛博蝴蝶`,`粉蓝霓虹`,`前3秒钩子`],description:`Shader 版赛博蝴蝶，强调开场冲击、循环呼吸与轻微鼠标吸引。`}]}));t((()=>{n(),a();var e=document.querySelector(`#app`),t=r(new URLSearchParams(window.location.search).get(`sketch`)||i[0].id);e.innerHTML=`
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
`;var o=document.querySelector(`#sketch-picker`),s=document.querySelector(`#sketch-description`),c=document.querySelector(`#sketch-tags`),l=document.querySelector(`#export-command`),u=document.querySelector(`#source-path`),d=document.querySelector(`#status`),f=document.querySelector(`#sketch-mount`);o.innerHTML=i.map(e=>`<option value="${e.id}" ${e.id===t.id?`selected`:``}>${e.title} · ${e.type}</option>`).join(``),o.addEventListener(`change`,e=>{let t=new URL(window.location.href);t.searchParams.set(`sketch`,e.target.value),window.location.href=t.toString()});function p(){window.__ACTIVE_P5__&&(window.__ACTIVE_P5__.remove(),window.__ACTIVE_P5__=null),f.innerHTML=``,window.__SKETCH_MOUNT__=null,window.__SKETCH_BASE__=`.`}async function m(e){p(),s.textContent=e.description,c.textContent=e.tags.map(e=>`#${e}`).join(` `),l.textContent=`npm run export -- ${e.id}`,u.textContent=`public/sketches/${e.id}/sketch.js`,d.textContent=`正在载入 ${e.title}...`,window.__SKETCH_MOUNT__=f,window.__SKETCH_BASE__=`/sketches/${e.id}`;try{let t=await fetch(`/sketches/${e.id}/sketch.js?t=${Date.now()}`);if(!t.ok)throw Error(`加载失败: ${t.status}`);let n=await t.text();Function(n)(),d.textContent=`${e.title} 已载入`}catch(e){console.error(e),d.textContent=`载入失败: ${e.message}`,f.innerHTML=`
      <div class="error">
        <h2>草图加载失败</h2>
        <p>${e.message}</p>
      </div>
    `}}m(t)}))();