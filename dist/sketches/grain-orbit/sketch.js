(() => {
  const mount = window.__SKETCH_MOUNT__ || undefined;

  if (window.__ACTIVE_P5__) {
    window.__ACTIVE_P5__.remove();
  }

  const sketch = (p) => {
    const particles = [];
    const palette = ["#f7d6e0", "#f2b5d4", "#cdb4ff", "#a2d2ff", "#bde0fe"];
    const settings = {
      count: 260,
      trailAlpha: 18,
      noiseScale: 0.0016,
      orbitRadius: 0.24,
      drift: 0.0034,
    };

    function size() {
      return {
        width: mount?.clientWidth || window.innerWidth,
        height: mount?.clientHeight || window.innerHeight,
      };
    }

    function resetParticles() {
      particles.length = 0;
      for (let i = 0; i < settings.count; i += 1) {
        particles.push({
          angle: p.random(p.TAU),
          radius: p.random(40, Math.min(p.width, p.height) * settings.orbitRadius),
          speed: p.random(0.002, 0.012),
          seed: p.random(1000),
          size: p.random(1.2, 5.2),
          color: p.color(palette[i % palette.length]),
        });
      }
    }

    p.setup = () => {
      const { width, height } = size();
      p.createCanvas(width, height);
      p.pixelDensity(1);
      p.noStroke();
      resetParticles();
      p.background("#090914");
    };

    p.windowResized = () => {
      const { width, height } = size();
      p.resizeCanvas(width, height);
      resetParticles();
      p.background("#090914");
    };

    p.draw = () => {
      p.background(9, 9, 20, settings.trailAlpha);

      const centerX = p.width * 0.5 + (p.mouseX - p.width * 0.5) * 0.06;
      const centerY = p.height * 0.5 + (p.mouseY - p.height * 0.5) * 0.06;

      for (const particle of particles) {
        const wobble =
          (p.noise(
            Math.cos(particle.angle) * particle.radius * settings.noiseScale + particle.seed,
            Math.sin(particle.angle) * particle.radius * settings.noiseScale + p.frameCount * settings.drift,
          ) -
            0.5) *
          90;
        const breathing = Math.sin(p.frameCount * 0.02 + particle.seed) * 14;
        const x =
          centerX + Math.cos(particle.angle + wobble * 0.01) * (particle.radius + breathing);
        const y =
          centerY + Math.sin(particle.angle - wobble * 0.01) * (particle.radius + breathing);

        particle.angle += particle.speed;

        const alpha = 120 + 90 * Math.sin(p.frameCount * 0.03 + particle.seed);
        particle.color.setAlpha(alpha);
        p.fill(particle.color);
        p.circle(x, y, particle.size + Math.abs(wobble) * 0.02);
      }

      p.push();
      p.noFill();
      p.stroke(255, 28);
      p.strokeWeight(1);
      p.circle(centerX, centerY, Math.min(p.width, p.height) * 0.3);
      p.pop();
    };
  };

  window.__ACTIVE_P5__ = new p5(sketch, mount);
})();
