// 크레파스 눈송이. <canvas class="snow"> 안에 내립니다.
(() => {
  const canvas = document.querySelector("canvas.snow");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);

  // 손으로 문질러 칠한 듯한 눈송이 도장 6개
  const stamps = Array.from({ length: 6 }, () => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d");
    x.strokeStyle = "#FFFAFA";
    x.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const y = 13 + i * 4.7, half = Math.sqrt(Math.max(0, 22 * 22 - (y - 32) ** 2));
      x.lineWidth = rand(5, 8);
      x.beginPath();
      x.moveTo(32 - half + rand(-3, 3), y + rand(0, 3));
      x.lineTo(32 + half + rand(-3, 3), y - rand(0, 4));
      x.stroke();
    }
    x.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 60; i++) { x.globalAlpha = rand(.3, .9); x.fillRect(rand(6, 58), rand(6, 58), rand(1, 3), rand(1, 3)); }
    return c;
  });

  let w, h, flakes = [];
  const flake = top => ({ x: rand(0, w), y: top ? -20 : rand(-20, h), r: rand(3, 11), s: stamps[Math.floor(rand(0, 6))], a: rand(0, 6.28), t: rand(0, 6.28) });
  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(170, Math.round(w * h / 7000) + 12);
    flakes = Array.from({ length: count }, () => flake(false));
    if (still) draw();
  }
  // 제목과 눈이 같은 색이라, 글자 위에서는 눈이 잠깐 녹습니다.
  let quiet = [], checked = -9999;
  function findText(now) {
    if (now - checked < 300) return;
    checked = now;
    const box = canvas.getBoundingClientRect(), stage = document.querySelector(".stage");
    quiet = stage && !stage.classList.contains("inside") ? [] : [...document.querySelectorAll("h1, .book p, .sub, #choose a, .work-head p")].map(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      return { l: r.left - box.left, r: r.right - box.left, t: r.top - box.top, b: r.bottom - box.top };
    });
  }
  function draw() {
    findText(performance.now());
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      let alpha = 1;
      for (const q of quiet) alpha = Math.min(alpha, Math.hypot(Math.max(q.l - f.x, 0, f.x - q.r), Math.max(q.t - f.y, 0, f.y - q.b)) / 30);
      if (alpha <= .12) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.translate(f.x, f.y);
      ctx.rotate(f.a);
      ctx.drawImage(f.s, -f.r, -f.r, f.r * 2, f.r * 2);
      ctx.restore();
    }
  }

  // 화면이 확대되는 동안 눈도 바깥으로 흩어집니다.
  let rushUntil = 0;
  addEventListener("snow-rush", () => { rushUntil = performance.now() + 1500; });

  let last = performance.now();
  function tick(now) {
    const dt = Math.max(0, Math.min(50, now - last)) / 1000;
    last = now;
    const rush = Math.max(0, Math.min(1, (rushUntil - now) / 700));
    for (const f of flakes) {
      f.t += dt;
      f.y += (14 + f.r * 5) * dt + (f.y - h * .4) * rush * 1.1 * dt;
      f.x += Math.sin(f.t) * f.r * 1.6 * dt + (f.x - w / 2) * rush * 1.1 * dt;
      f.a += Math.sin(f.t * .7) * .4 * dt;
      if (f.y > h + 20 || f.x < -30 || f.x > w + 30) Object.assign(f, flake(true));
    }
    draw();
    requestAnimationFrame(tick);
  }
  resize();
  new ResizeObserver(() => { if (canvas.clientWidth !== w || canvas.clientHeight !== h) resize(); }).observe(canvas);
  if (!still) requestAnimationFrame(tick);
})();
