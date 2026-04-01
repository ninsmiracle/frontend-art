(() => {
  const mount = window.__SKETCH_MOUNT__ || undefined;

  if (window.__ACTIVE_P5__) {
    window.__ACTIVE_P5__.remove();
  }

  const sketch = (p) => {
    const LOOP_SECONDS = 9;
    const particles = [];
    const PALETTE = ["#ff78d8", "#96f3ff", "#d4b5ff", "#ffd9f5"];

    function size() {
      return {
        width: mount?.clientWidth || window.innerWidth,
        height: mount?.clientHeight || window.innerHeight,
      };
    }

    function loopPhase() {
      const t = (p.millis() * 0.001) % LOOP_SECONDS;
      return t / LOOP_SECONDS;
    }

    function softPulse(phase) {
      return 0.5 + 0.5 * Math.sin(p.TAU * phase);
    }

    function butterflyWingPoint(a, ampX, ampY, notch) {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const wave = 0.62 + 0.38 * Math.abs(Math.sin(a * 2.0));
      const r = ampX * wave + notch * Math.sin(a * 4.0);
      return {
        x: c * r,
        y: s * ampY * (0.56 + 0.44 * Math.abs(c)),
      };
    }

    function drawWing(side, openness, glowGain) {
      const wingTilt = side * (0.34 + openness * 0.28);
      const ampX = p.width * (0.16 + openness * 0.03);
      const ampY = p.height * (0.22 + openness * 0.015);
      const notch = p.width * 0.02;

      p.push();
      p.rotate(wingTilt);
      p.beginShape();
      p.noStroke();
      const core = p.color("#ff9ce8");
      const edge = p.color("#88ecff");

      for (let i = 0; i <= 110; i += 1) {
        const a = p.map(i, 0, 110, -1.35, 1.35);
        const point = butterflyWingPoint(a, ampX, ampY, notch);
        const mixVal = i / 110;
        const wingCol = p.lerpColor(core, edge, mixVal);
        wingCol.setAlpha(80 + 90 * glowGain);
        p.fill(wingCol);
        p.vertex(side * point.x, point.y);
      }

      p.vertex(side * p.width * 0.02, p.height * 0.02);
      p.endShape(p.CLOSE);

      p.noFill();
      p.stroke(170, 245, 255, 120 + 120 * glowGain);
      p.strokeWeight(1.2 + 1.6 * glowGain);
      p.beginShape();
      for (let i = 0; i <= 80; i += 1) {
        const a = p.map(i, 0, 80, -1.22, 1.22);
        const point = butterflyWingPoint(a, ampX * 0.88, ampY * 0.9, notch * 0.5);
        p.vertex(side * point.x, point.y * 0.94);
      }
      p.endShape();
      p.pop();
    }

    function drawBody(glowGain) {
      p.push();
      p.noStroke();
      const bodyColor = p.color("#f7d9ff");
      bodyColor.setAlpha(130 + 100 * glowGain);
      p.fill(bodyColor);
      p.ellipse(0, -4, p.width * 0.028, p.height * 0.25);

      p.stroke(153, 242, 255, 180 + 50 * glowGain);
      p.strokeWeight(1.4);
      p.noFill();
      p.beginShape();
      p.curveVertex(-2, -p.height * 0.12);
      p.curveVertex(-2, -p.height * 0.12);
      p.curveVertex(-p.width * 0.038, -p.height * 0.18);
      p.curveVertex(-p.width * 0.055, -p.height * 0.23);
      p.curveVertex(-p.width * 0.043, -p.height * 0.27);
      p.endShape();

      p.beginShape();
      p.curveVertex(2, -p.height * 0.12);
      p.curveVertex(2, -p.height * 0.12);
      p.curveVertex(p.width * 0.038, -p.height * 0.18);
      p.curveVertex(p.width * 0.055, -p.height * 0.23);
      p.curveVertex(p.width * 0.043, -p.height * 0.27);
      p.endShape();
      p.pop();
    }

    function emitParticles(count) {
      for (let i = 0; i < count; i += 1) {
        particles.push({
          angle: p.random(p.TAU),
          radius: p.random(14, 110),
          speed: p.random(0.004, 0.016),
          size: p.random(1.5, 4.4),
          life: p.random(50, 120),
          maxLife: 120,
          hue: p.color(PALETTE[i % PALETTE.length]),
          wobble: p.random(1000),
        });
      }
    }

    function updateAndDrawParticles(centerX, centerY, intensity) {
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const item = particles[i];
        item.life -= 1;
        item.angle += item.speed;
        item.radius += 0.06 + intensity * 0.12;
        const n = p.noise(item.wobble, p.frameCount * 0.008) - 0.5;
        const px = centerX + Math.cos(item.angle) * item.radius + n * 18;
        const py = centerY + Math.sin(item.angle) * item.radius + n * 12;
        const lifeRatio = Math.max(0, item.life / item.maxLife);
        item.hue.setAlpha(180 * lifeRatio);
        p.noStroke();
        p.fill(item.hue);
        p.circle(px, py, item.size * (0.5 + lifeRatio));
        if (item.life <= 0) {
          particles.splice(i, 1);
        }
      }
    }

    p.setup = () => {
      const { width, height } = size();
      p.createCanvas(width, height);
      p.pixelDensity(1);
      p.background("#080812");
      emitParticles(140);
    };

    p.windowResized = () => {
      const { width, height } = size();
      p.resizeCanvas(width, height);
      p.background("#080812");
    };

    p.draw = () => {
      const phase = loopPhase();
      const pulse = softPulse(phase);
      const intro = p.constrain((p.millis() * 0.001) / 3.0, 0, 1);
      const introBoost = 1.0 + 0.85 * (1.0 - intro) * Math.sin(p.millis() * 0.012);

      p.background(8, 8, 18, 26);

      const targetX = p.width * 0.5 + (p.mouseX - p.width * 0.5) * 0.08;
      const targetY = p.height * 0.5 + (p.mouseY - p.height * 0.5) * 0.06;
      const floatX = Math.cos(p.TAU * phase) * p.width * 0.06;
      const floatY = Math.sin(p.TAU * phase * 2.0) * p.height * 0.025;
      const centerX = p.lerp(p.width * 0.5 + floatX, targetX, 0.28);
      const centerY = p.lerp(p.height * 0.5 + floatY, targetY, 0.22);

      const bloom = 0.7 + 0.3 * pulse;
      const hookBloom = bloom * introBoost;

      p.push();
      p.translate(centerX, centerY);

      for (let i = 0; i < 5; i += 1) {
        const haloSize = p.width * (0.08 + i * 0.04) * hookBloom;
        p.noFill();
        p.stroke(158, 239, 255, 14 + i * 8);
        p.strokeWeight(2);
        p.circle(0, 0, haloSize);
      }

      drawWing(-1, pulse, hookBloom);
      drawWing(1, pulse, hookBloom);
      drawBody(hookBloom);
      p.pop();

      if (p.frameCount % 3 === 0) {
        emitParticles(6);
      }
      updateAndDrawParticles(centerX, centerY, hookBloom);

      p.push();
      p.noStroke();
      const vignetteColor = p.color("#0b0b18");
      vignetteColor.setAlpha(165);
      p.fill(vignetteColor);
      p.rect(0, 0, p.width, p.height);
      p.erase(155, 140);
      p.ellipse(centerX, centerY, p.width * 0.88, p.height * 0.88);
      p.noErase();
      p.pop();
    };
  };

  window.__ACTIVE_P5__ = new p5(sketch, mount);
})();
