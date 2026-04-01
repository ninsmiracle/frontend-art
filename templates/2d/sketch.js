(() => {
  const mount = window.__SKETCH_MOUNT__ || undefined;

  if (window.__ACTIVE_P5__) {
    window.__ACTIVE_P5__.remove();
  }

  const sketch = (p) => {
    function size() {
      return {
        width: mount?.clientWidth || window.innerWidth,
        height: mount?.clientHeight || window.innerHeight,
      };
    }

    p.setup = () => {
      const { width, height } = size();
      p.createCanvas(width, height);
      p.pixelDensity(1);
      p.background("#111111");
    };

    p.windowResized = () => {
      const { width, height } = size();
      p.resizeCanvas(width, height);
    };

    p.draw = () => {
      p.background(17, 17, 17, 28);
      p.fill("#ffd166");
      p.noStroke();
      p.circle(
        p.width * 0.5 + Math.cos(p.frameCount * 0.02) * 120,
        p.height * 0.5 + Math.sin(p.frameCount * 0.03) * 60,
        36,
      );
    };
  };

  window.__ACTIVE_P5__ = new p5(sketch, mount);
})();
