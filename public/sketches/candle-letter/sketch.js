/*
  ============= 词不达意：原画蜡烛最终版 =============
  【🎬 互动说明】：
  你的鼠标现在就是你亲手画的那根复古小蜡烛（原图直接导入）。
  缓慢移动鼠标，光心精准对应火焰最尖端。
  照向文字时，冷漠的表层深蓝日记会如蜡般熔化滴落，
  显露出底层温柔的天蓝色真心话。
  火焰会在纸面上熏出淡淡的真实灼烧焦痕。
  ===========================================
*/

let customFont;
let candleImg; 
let items = [];
let bottomPaperBuffer; // 下层宣纸
let topPaperBuffer; // 上层信纸（基础材质）
let burnBuffer; // 上层焦痕与燃烧边
let holeBuffer; // 永久烧穿洞口（白色区域=挖空）
let topCompositeBuffer; // 每帧合成后的上层纸
let burnSpots = [];
let emberParticles = [];

// 📝 【剧本】：精确对齐，无空行紧凑排列
let texts = [
  "今天看了场电影，",
  "天气很好，",
  "按时吃了晚饭。"
];

let hiddenTexts = [
  "那场电影是你最喜欢的，",
  "其实看电影的时候，",
  "我也在想你。"
];

function preload() {
  // 加载你的手写字体
  customFont = loadFont('handwriting.ttf'); 

  // 加载你上传的真实蜡烛原图！(请确保文件名叫 candle.png)
  candleImg = loadImage('candle.png'); 
}

function setup() {
  pixelDensity(1); // Web Editor 里避免 Retina 像素翻倍导致卡顿
  createCanvas(840, 672);
  noCursor(); // 隐藏系统默认鼠标
  
  // 创建下层宣纸
  bottomPaperBuffer = createGraphics(width, height);
  drawBottomPaper(bottomPaperBuffer);

  // 创建上层信纸基础层
  topPaperBuffer = createGraphics(width, height);
  drawTopPaper(topPaperBuffer);

  // 焦痕层（持久）
  burnBuffer = createGraphics(width, height);

  // 烧穿洞口层：透明底，白色表示要被挖空
  holeBuffer = createGraphics(width, height);
  holeBuffer.clear();

  // 上层合成缓存（每帧复用）
  topCompositeBuffer = createGraphics(width, height);
  
  if (customFont) textFont(customFont);
  else textFont('"Zhi Mang Xing", "Kaiti", cursive');
  textSize(40); 

  let lineH = 56;   // 紧凑的行高，确保没有空行
  let startY = height * 0.38; 
  let cx = width / 2; // 屏幕正中心

  // 初始化双层文字
  for (let i = 0; i < texts.length; i++) {
    items.push(new DualTextItem(texts[i], hiddenTexts[i], cx, startY + i * lineH));
  }
}

function draw() {
  // 1. 绘制底层宣纸
  image(bottomPaperBuffer, 0, 0);

  // 2. 更新燃烧层与烧穿蒙版（先于文字，确保状态已设置）
  updateBurnMarks();

  // 3. 绘制底层真心话
  for (let item of items) { 
    item.update(); 
    item.displayHidden(); 
  }
  
  // 4. 合成上层纸并打洞（用原生 Canvas2D，兼容所有 p5.js 环境）
  topCompositeBuffer.clear();
  topCompositeBuffer.image(topPaperBuffer, 0, 0);
  topCompositeBuffer.image(burnBuffer, 0, 0);
  topCompositeBuffer.drawingContext.globalCompositeOperation = 'destination-out';
  topCompositeBuffer.image(holeBuffer, 0, 0);
  topCompositeBuffer.drawingContext.globalCompositeOperation = 'source-over';
  image(topCompositeBuffer, 0, 0);

  // 6. 绘制表面文字
  for (let item of items) { 
    item.displaySurface(); 
  }
  
  // 7. 绘制实时火焰和余烬
  drawLiveFlame();

  // 8. 绘制你上传的复古蜡烛作为光心 (跟随鼠标)
  if (candleImg) {
    drawImagedCandle(mouseX, mouseY);
  }
}

// ============= 纸张材质逻辑 =============

function drawBottomPaper(pg) {
  // 草纸材质：明显偏黄、纤维更重
  pg.background(210, 188, 138);
  pg.noStroke();
  for (let i = 0; i < 10000; i++) {
    pg.fill(98, 74, 34, random(3, 10));
    pg.circle(random(pg.width), random(pg.height), random(0.4, 2));
  }
  pg.stroke(112, 82, 40, 24);
  for (let i = 0; i < 1700; i++) {
    let x = random(pg.width);
    let y = random(pg.height);
    let len = random(10, 34);
    let angle = random(PI);
    pg.line(x, y, x + cos(angle) * len, y + sin(angle) * len);
  }
}

function drawTopPaper(pg) {
  // 信纸材质：更冷白、更规整
  pg.background(247, 250, 255);
  pg.stroke(160, 178, 206, 115);
  pg.strokeWeight(1);
  for(let y = 170; y < height - 90; y += 54) {
    pg.line(120, y, width - 120, y);
  }
  pg.noStroke();
  for (let i = 0; i < 3000; i++) {
    pg.fill(35, 42, 55, random(0.25, 1.1));
    pg.circle(random(pg.width), random(pg.height), random(0.3, 1.2));
  }
}


// ============= 纸张与焦痕逻辑 =============

function drawPaperLines() {
  push();
  stroke(200, 210, 220, 150);
  strokeWeight(1);
  for(let y = 200; y < 600; y += 60) {
    line(150, y, 850, y);
  }
  pop();
}

function updateBurnMarks() {
  let flameX = mouseX;
  let flameY = mouseY;

  if (mouseX > 60 && mouseX < width - 60 && mouseY > 60 && mouseY < height - 60) {
    if (frameCount % 3 === 0) {
      burnSpots.push({
        x: flameX + random(-12, 12),
        y: flameY + random(-9, 9),
        r: random(7, 15),
        life: 1,
        growth: random(0.4, 0.9),
        driftX: random(-0.35, 0.35),
        driftY: random(-0.25, 0.25),
        seed: random(1000),
      });
    }

    if (frameCount % 4 === 0) {
      emberParticles.push({
        x: flameX + random(-8, 8),
        y: flameY + random(-10, 4),
        vx: random(-0.4, 0.4),
        vy: random(-1.8, -0.6),
        size: random(2, 5),
        life: random(30, 55),
      });
    }
  }

  burnBuffer.noStroke();
  holeBuffer.noStroke();

  for (let i = burnSpots.length - 1; i >= 0; i--) {
    let b = burnSpots[i];
    b.life -= 0.015;
    b.r += b.growth;
    b.x += b.driftX;
    b.y += b.driftY + (noise(b.seed, frameCount * 0.01) - 0.5) * 0.45;

    let hot = constrain(b.life, 0, 1);
    if (hot <= 0) {
      burnSpots.splice(i, 1);
      continue;
    }

    // -- 橙色燃烧前沿（最外层）--
    burnBuffer.fill(235, 120, 28, 40 * hot);
    drawBurnShape(burnBuffer, b.x, b.y, b.r * 1.25, b.seed, 14);

    // -- 焦黄过渡 --
    burnBuffer.fill(180, 85, 20, 50 * hot);
    drawBurnShape(burnBuffer, b.x, b.y, b.r * 1.12, b.seed, 14);

    // -- 炭化黑边（紧贴洞口）--
    burnBuffer.fill(25, 15, 8, 70 * hot);
    drawBurnShape(burnBuffer, b.x, b.y, b.r * 1.02, b.seed, 14);

    // -- 在 burnBuffer 上挖空 --
    burnBuffer.erase(255, 255);
    drawBurnShape(burnBuffer, b.x, b.y, b.r * 0.92, b.seed, 14);
    burnBuffer.noErase();

    // -- 洞口层累积 --
    holeBuffer.fill(255, 180 * hot);
    drawBurnShape(holeBuffer, b.x, b.y, b.r * 0.92, b.seed, 14);

    markCharsBurned(b.x, b.y, b.r * 1.1);
  }
}

// 用 Perlin noise 画不规则多边形，模拟真实纸张纤维被火蚀的锯齿轮廓
// pg 为 null 时直接画到主画布
function drawBurnShape(pg, cx, cy, baseR, seed, steps) {
  if (pg) {
    pg.beginShape();
    for (let i = 0; i < steps; i++) {
      let a = (TWO_PI / steps) * i;
      let n = noise(cx * 0.012 + cos(a) * 1.8, cy * 0.012 + sin(a) * 1.8, seed);
      let r = baseR * (0.5 + n * 0.85);
      pg.vertex(cx + cos(a) * r, cy + sin(a) * r);
    }
    pg.endShape(CLOSE);
  } else {
    beginShape();
    for (let i = 0; i < steps; i++) {
      let a = (TWO_PI / steps) * i;
      let n = noise(cx * 0.012 + cos(a) * 1.8, cy * 0.012 + sin(a) * 1.8, seed);
      let r = baseR * (0.5 + n * 0.85);
      vertex(cx + cos(a) * r, cy + sin(a) * r);
    }
    endShape(CLOSE);
  }
}

function markCharsBurned(x, y, r) {
  for (let item of items) {
    for (let s of item.surfChars) {
      if (!s.burned && dist(x, y, s.x, s.y) < r * 1.6) s.burned = true;
    }
    for (let h of item.hidChars) {
      if (!h.burned && dist(x, y, h.x, h.y) < r * 1.6) h.burned = true;
    }
  }
}

function drawLiveFlame() {
  push();
  blendMode(ADD);
  noStroke();

  // 鼠标位置暖光
  for (let i = 0; i < 3; i++) {
    let jx = mouseX + random(-1.5, 1.5);
    let jy = mouseY - 5 + random(-2, 1);
    fill(255, 165 - i * 40, 55 + i * 18, 14 - i * 3);
    ellipse(jx, jy, 22 + i * 10, 32 + i * 12);
  }

  // 边缘活跃火舌
  let start = max(0, burnSpots.length - 22);
  for (let i = start; i < burnSpots.length; i++) {
    let b = burnSpots[i];
    let hot = constrain(b.life, 0, 1);
    if (hot < 0.3) continue;

    let fl = 0.5 + 0.5 * noise(b.seed, frameCount * 0.08);

    // 边缘亮线（模拟红热边缘）
    noFill();
    stroke(255, 110, 22, 180 * hot * fl);
    strokeWeight(1.2);
    drawBurnShape(null, b.x, b.y, b.r * 0.95, b.seed, 14);
    stroke(255, 200, 80, 130 * hot * fl);
    strokeWeight(0.6);
    drawBurnShape(null, b.x, b.y, b.r * 0.90, b.seed, 14);
    noStroke();

    // 偶发小火苗
    if (noise(b.seed + 77, frameCount * 0.06) > 0.55) {
      let fa = TWO_PI * noise(b.seed + 200, frameCount * 0.03);
      let fd = b.r * 0.7;
      fill(255, 130, 35, 60 * hot * fl);
      ellipse(b.x + cos(fa) * fd, b.y + sin(fa) * fd - b.r * 0.3, b.r * 0.4, b.r * 0.9);
    }
  }
  pop();

  // 余烬粒子
  push();
  noStroke();
  for (let i = emberParticles.length - 1; i >= 0; i--) {
    let e = emberParticles[i];
    e.life -= 1;
    e.x += e.vx + (noise(i, frameCount * 0.05) - 0.5) * 0.5;
    e.y += e.vy;
    e.vy += 0.012;
    let a = map(e.life, 0, 55, 0, 200);
    fill(255, 140, 45, a);
    circle(e.x, e.y, e.size);
    if (e.life <= 0) emberParticles.splice(i, 1);
  }
  pop();
}

// ============= 🕯️ 核心重写：渲染你的原画蜡烛 =============
function drawImagedCandle(x, y) {
  // 设置一个合适的小尺寸 (宽度 45 像素，高度按比例缩放)
  let targetW = 45;
  let targetH = (candleImg.height / candleImg.width) * targetW;
  
  // 计算偏移量：让鼠标逻辑坐标 (x, y) 完美对应图像的顶部中心（即火焰尖端）
  let offsetX = -targetW / 2;
  let offsetY = -5; // 微调，让光心正好落在火焰内侧
  
  // 绘制原图蜡烛
  image(candleImg, x + offsetX, y + offsetY, targetW, targetH);
}

// ============= 核心逻辑：文字融化与天蓝显露 =============

class DualTextItem {
  constructor(txts, txth, cx, y) { 
    this.surfChars = []; // 表面文字（深蓝色）
    this.hidChars = [];  // 底层文字（天蓝色）
    
    textAlign(CENTER);
    this.baseX = cx; 
    this.baseY = y; 

    // 处理表面文字 (深蓝色，会融化)
    let wS = textWidth(txts);
    let curXS = cx - wS / 2; // 居中起始X

    for (let i = 0; i < txts.length; i++) {
        let charW = textWidth(txts[i]);
        this.surfChars.push({ 
            char: txts[i], 
            x: curXS + charW / 2, // 存中心点，方便旋转
            y: y,
            vx: random(-1.5, 1.5),  // 融化时的左右飘移
            vy: random(0.5, 2),     // 融化时的下坠速度
            va: random(-0.15, 0.15),// 融化时的扭曲旋转
            angle: 0,
            alpha: 255, // 初始完全不透明
            melting: false,
            burned: false
        });
        curXS += charW;
    }

    // 处理底层真心话 (天蓝色，初始隐藏)
    let wH = textWidth(txth);
    let curXH = cx - wH / 2;

    for (let i = 0; i < txth.length; i++) {
        let charW = textWidth(txth[i]);
        this.hidChars.push({ 
            char: txth[i], 
            x: curXH + charW / 2, 
            y: y,
            alpha: 0, // 初始完全透明 (隐藏)
            burned: false
        });
        curXH += charW;
    }
  }

  update() {
    let illuminateRadius = 100; // 探照灯和熔化范围

    // 更新表面文字 (融化扭曲下坠)
    for (let s of this.surfChars) {
        // 计算字与蜡烛火焰尖端(mouseX, mouseY)的距离
        let d = dist(mouseX, mouseY, s.x, s.y - 15);
        
        // 碰到光心，开始熔化（缩小触发半径，需要更接近才熔化）
        if (d < illuminateRadius * 0.5 && !s.melting) { 
            s.melting = true;
        }

        // 如果正在熔化，缓慢下坠
        if (s.melting) {
            s.vy += 0.08;
            s.x += s.vx * 0.3 + (noise(s.x * 0.05, frameCount * 0.03) - 0.5) * 0.8; 
            s.y += s.vy;
            s.angle += s.va * 0.4;
            s.alpha -= 1.5;
        }
    }

    // 更新底层真心话：纯状态驱动，无像素取样
    for (let h of this.hidChars) {
        if (h.burned) {
            h.alpha = min(h.alpha + 12, 255);
        }
    }
  }

  displayHidden() {
    push();
    textAlign(CENTER, BASELINE);
    drawingContext.shadowBlur = 0;

    for (let h of this.hidChars) {
        if (h.burned && h.alpha > 0) {
            fill(52, 40, 24, h.alpha);
            text(h.char, h.x, h.y); 
        }
    }
    pop();
  }

  displaySurface() {
    push();
    textAlign(CENTER, BASELINE);
    drawingContext.shadowBlur = 0;

    for (let s of this.surfChars) {
        if (s.alpha > 0 && !s.burned) {
            push();
            translate(s.x, s.y);
            rotate(s.angle);
            fill(40, 55, 75, s.alpha);
            text(s.char, 0, 0); 
            pop();
        }
    }
    pop();
  }
}