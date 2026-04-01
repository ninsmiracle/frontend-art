(() => {
  const mount = window.__SKETCH_MOUNT__ || undefined;
  const base = window.__SKETCH_BASE__ || ".";

  if (window.__ACTIVE_P5__) {
    window.__ACTIVE_P5__.remove();
  }

  const sketch = (p) => {
    const LOOP_SECONDS = 9.0;
    let butterflyShader;

    function size() {
      return {
        width: mount?.clientWidth || window.innerWidth,
        height: mount?.clientHeight || window.innerHeight,
      };
    }

    p.preload = () => {
      butterflyShader = p.loadShader(`${base}/shader.vert`, `${base}/shader.frag`);
    };

    p.setup = () => {
      const { width, height } = size();
      p.createCanvas(width, height, p.WEBGL);
      p.noStroke();
      p.pixelDensity(1);
    };

    p.windowResized = () => {
      const { width, height } = size();
      p.resizeCanvas(width, height);
    };

    p.draw = () => {
      const time = p.millis() * 0.001;
      const loopPhase = (time % LOOP_SECONDS) / LOOP_SECONDS;

      const mx = p.constrain(p.mouseX / Math.max(1, p.width), 0, 1);
      const my = p.constrain(p.mouseY / Math.max(1, p.height), 0, 1);

      p.shader(butterflyShader);
      butterflyShader.setUniform("uTime", time);
      butterflyShader.setUniform("uLoopPhase", loopPhase);
      butterflyShader.setUniform("uResolution", [p.width, p.height]);
      butterflyShader.setUniform("uMouse", [mx, my]);
      p.rect(-p.width * 0.5, -p.height * 0.5, p.width, p.height);
    };
  };

  window.__ACTIVE_P5__ = new p5(sketch, mount);
})();
