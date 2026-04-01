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
let candleImg; // 用于存储你上传的真实蜡烛图像
let items = [];
let burnBuffer; // 用于存储纸面上的焦痕痕迹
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
  createCanvas(1000, 800);
  noCursor(); // 隐藏系统默认鼠标
  
  // 创建一个用来画焦痕的透明图层
  burnBuffer = createGraphics(1000, 800);
  
  if (customFont) textFont(customFont);
  else textFont('"Zhi Mang Xing", "Kaiti", cursive');
  textSize(40); 

  let lineH = 60;   // 紧凑的行高，确保没有空行
  let startY = 300; 
  let cx = width / 2; // 屏幕正中心

  // 初始化双层文字
  for (let i = 0; i < texts.length; i++) {
    items.push(new DualTextItem(texts[i], hiddenTexts[i], cx, startY + i * lineH));
  }
}

function draw() {
  background(252, 250, 245); // 全屏保持明亮干净的纸张色
  
  // 1. 画几条淡淡的手绘横线纹理
  drawPaperLines();

  // 2. 将之前熏烤出的焦痕痕迹永久叠加在纸面上
  image(burnBuffer, 0, 0);

  // 3. 更新并显示所有双层文字
  for (let item of items) { 
    item.update(); 
    item.display(); 
  }
  
  // 4. 更新蜡烛熏出的新焦痕痕迹
  updateBurnMarks();
  drawLiveFlame();

  // 5. 绘制你上传的复古蜡烛作为光心 (跟随鼠标)
  if (candleImg) {
    drawImagedCandle(mouseX, mouseY);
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

  if (mouseX > 70 && mouseX < width - 70 && mouseY > 70 && mouseY < height - 70) {
    if (frameCount % 2 === 0) {
      burnSpots.push({
        x: flameX + random(-14, 14),
        y: flameY + random(-10, 10),
        r: random(8, 15),
        life: 1,
        growth: random(0.45, 0.95),
        drift: random(-0.4, 0.4),
        seed: random(1000),
      });
    }

    if (frameCount % 3 === 0) {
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
  for (let i = burnSpots.length - 1; i >= 0; i--) {
    let b = burnSpots[i];
    b.life -= 0.015;
    b.r += b.growth;
    b.x += b.drift;
    b.y += (noise(b.seed, frameCount * 0.01) - 0.5) * 0.5;

    let hot = constrain(b.life, 0, 1);
    if (hot <= 0) {
      burnSpots.splice(i, 1);
      continue;
    }

    // 烧灼亮边：先画暖色边缘，模拟燃烧前沿
    burnBuffer.fill(255, 120, 40, 8 * hot);
    burnBuffer.ellipse(b.x, b.y, b.r * 1.75, b.r * 1.25);

    // 焦黄过渡层
    burnBuffer.fill(120, 78, 46, 10 * hot + 2);
    burnBuffer.ellipse(b.x, b.y, b.r * 1.35, b.r);

    // 炭化中心层
    burnBuffer.fill(45, 30, 22, 7 * hot + 1.5);
    burnBuffer.ellipse(b.x + random(-1, 1), b.y + random(-1, 1), b.r * 0.75, b.r * 0.6);

    // 轻微裂纹烟斑
    if (random() < 0.22 * hot) {
      burnBuffer.stroke(70, 48, 33, 12 * hot);
      burnBuffer.strokeWeight(random(0.5, 1.2));
      burnBuffer.line(
        b.x + random(-b.r, b.r),
        b.y + random(-b.r * 0.8, b.r * 0.8),
        b.x + random(-b.r * 1.2, b.r * 1.2),
        b.y + random(-b.r * 1.2, b.r * 1.2)
      );
      burnBuffer.noStroke();
    }
  }
}

function drawLiveFlame() {
  // 主火焰光晕（实时层，不永久写入 burnBuffer）
  push();
  blendMode(ADD);
  noStroke();

  for (let i = 0; i < 3; i++) {
    let jitterX = mouseX + random(-3, 3);
    let jitterY = mouseY - 8 + random(-5, 3);
    fill(255, 160 - i * 35, 60 + i * 20, 24 - i * 5);
    ellipse(jitterX, jitterY, 34 + i * 16, 44 + i * 18);
  }

  // 最近的燃烧点上叠加火舌，营造吞噬边缘
  let start = max(0, burnSpots.length - 36);
  for (let i = start; i < burnSpots.length; i++) {
    let b = burnSpots[i];
    let hot = constrain(b.life, 0, 1);
    if (hot < 0.2) continue;
    let flicker = 0.6 + 0.4 * noise(b.seed, frameCount * 0.08);
    fill(255, 130, 45, 16 * hot * flicker);
    ellipse(
      b.x + random(-2, 2),
      b.y - b.r * 0.2 + random(-2, 2),
      b.r * 0.9,
      b.r * 1.5
    );
    fill(255, 210, 120, 10 * hot * flicker);
    ellipse(b.x, b.y - b.r * 0.35, b.r * 0.45, b.r * 0.75);
  }
  pop();

  // 余烬粒子
  push();
  noStroke();
  for (let i = emberParticles.length - 1; i >= 0; i--) {
    let e = emberParticles[i];
    e.life -= 1;
    e.x += e.vx + (noise(i, frameCount * 0.03) - 0.5) * 0.4;
    e.y += e.vy;
    e.vy += 0.02;
    let a = map(e.life, 0, 55, 0, 180);
    fill(255, 170, 90, a);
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
            melting: false 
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
            alpha: 0 // 初始完全透明 (隐藏)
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
        
        // 碰到光心，开始熔化
        if (d < illuminateRadius && !s.melting) { 
            s.melting = true;
        }

        // 如果正在熔化，执行物理动画
        if (s.melting) {
            s.vy += 0.3; // 重力加速下坠
            s.x += s.vx + (noise(s.x * 0.05, frameCount * 0.05) - 0.5) * 3; 
            s.y += s.vy;
            s.angle += s.va;
            s.alpha -= 6; // 逐渐变透明消失
        }
    }

    // 更新底层真心话 (璀璨显露)
    for (let h of this.hidChars) {
        let d = dist(mouseX, mouseY, h.x, h.y - 15);
        if (d < illuminateRadius + 20) {
            h.alpha += 8; // 照到，慢慢浮现
        }
        if (h.alpha > 255) h.alpha = 255; // 最高不透明度，永久留在纸上
    }
  }

  display() {
    push();
    textAlign(CENTER, BASELINE);
    drawingContext.shadowBlur = 0; // 徹底关闭光晕和发光效果

    // 1. 画底层真心话 (天蓝色)
    for (let h of this.hidChars) {
        if (h.alpha > 0) {
            fill(100, 170, 220, h.alpha); // 清新的天蓝色
            text(h.char, h.x, h.y); 
        }
    }

    // 2. 画表面深蓝色日记 (cold printed character)
    for (let s of this.surfChars) {
        if (s.alpha > 0) {
            push();
            translate(s.x, s.y);
            rotate(s.angle); // 应用扭曲旋转
            fill(20, 45, 95, s.alpha); // 沉闷的深蓝色印刷体
            text(s.char, 0, 0); 
            pop();
        }
    }
    pop();
  }
}