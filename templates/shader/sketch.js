(() => {
  const mount = window.__SKETCH_MOUNT__ || undefined;
  const base = window.__SKETCH_BASE__ || ".";

  if (window.__ACTIVE_P5__) {
    window.__ACTIVE_P5__.remove();
  }

  const sketch = (p) => {
    let shaderProgram;

    function size() {
      return {
        width: mount?.clientWidth || window.innerWidth,
        height: mount?.clientHeight || window.innerHeight,
      };
    }

    p.preload = () => {
      shaderProgram = p.loadShader(`${base}/shader.vert`, `${base}/shader.frag`);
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
      p.shader(shaderProgram);
      shaderProgram.setUniform("uTime", p.millis() * 0.001);
      shaderProgram.setUniform("uResolution", [p.width, p.height]);
      shaderProgram.setUniform("uMouse", [p.mouseX / p.width, p.mouseY / p.height]);
      p.rect(-p.width * 0.5, -p.height * 0.5, p.width, p.height);
    };
  };

  window.__ACTIVE_P5__ = new p5(sketch, mount);
})();
