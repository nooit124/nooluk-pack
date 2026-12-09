// 배경 효과: 떠다니는 반짝이 + 가끔 햇빛 렌즈 플레어 + 은은한 빛줄기
(() => {
  const cv = document.getElementById('fx');
  const g = cv.getContext('2d');
  const W = cv.width = 1280, H = cv.height = 720;
  const SUN = { x: 150, y: -40 };          // 햇빛이 들어오는 곳 (왼쪽 위, 그림의 햇살 방향)
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- 반짝이 입자 ----------
  const motes = [];
  function spawn(init) {
    const big = Math.random() < 0.18;
    return {
      x: rnd(0, W),
      y: init ? rnd(H * 0.35, H) : H + 10,
      r: big ? rnd(2.6, 4.2) : rnd(1.1, 2.4),
      vy: rnd(-0.12, -0.42),
      vx: rnd(-0.1, 0.25),
      sway: rnd(0, Math.PI * 2),
      tw: rnd(0.6, 2.2),          // 반짝이는 속도
      life: 0,
      max: rnd(9, 18),
      hue: Math.random() < 0.7 ? [255, 236, 170] : [255, 255, 235]
    };
  }
  for (let i = 0; i < 90; i++) motes.push(spawn(true));

  // ---------- 렌즈 플레어 ----------
  let flare = { t: -1, next: 3 };           // t: 진행(초), next: 다음 플레어까지
  const GHOSTS = [                           // 해 → 화면 가운데 반대쪽으로 늘어서는 빛 무리
    { k: 0.35, r: 26, c: [255, 220, 140], a: 0.16 },
    { k: 0.55, r: 12, c: [180, 255, 220], a: 0.22 },
    { k: 0.72, r: 44, c: [255, 190, 120], a: 0.08 },
    { k: 0.95, r: 18, c: [200, 220, 255], a: 0.18 },
    { k: 1.25, r: 70, c: [255, 230, 170], a: 0.06 },
    { k: 1.45, r: 9, c: [255, 255, 255], a: 0.28 }
  ];

  function glow(x, y, r, c, a) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`);
    gr.addColorStop(0.4, `rgba(${c[0]},${c[1]},${c[2]},${a * 0.45})`);
    gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }

  function ring(x, y, r, c, a) {
    const gr = g.createRadialGradient(x, y, r * 0.7, x, y, r);
    gr.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    gr.addColorStop(0.85, `rgba(${c[0]},${c[1]},${c[2]},${a})`);
    gr.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }

  let last = performance.now(), time = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now; time += dt;
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';

    // 해가 있는 쪽 은은한 빛 + 천천히 흔들리는 빛줄기
    glow(SUN.x, SUN.y, 420, [255, 230, 170], 0.10 + 0.03 * Math.sin(time * 0.5));
    for (let i = 0; i < 5; i++) {
      const ang = 0.55 + i * 0.13 + Math.sin(time * 0.15 + i) * 0.03;
      const len = 900, w = 40 + i * 12;
      const a = 0.025 + 0.02 * Math.max(0, Math.sin(time * 0.3 + i * 1.7));
      g.save();
      g.translate(SUN.x, SUN.y);
      g.rotate(ang);
      const lg = g.createLinearGradient(0, 0, len, 0);
      lg.addColorStop(0, `rgba(255,235,180,${a})`);
      lg.addColorStop(1, 'rgba(255,235,180,0)');
      g.fillStyle = lg;
      g.beginPath(); g.moveTo(0, -w * 0.2); g.lineTo(len, -w); g.lineTo(len, w); g.lineTo(0, w * 0.2); g.fill();
      g.restore();
    }

    // 렌즈 플레어: 가끔 반짝 (켜졌다 꺼짐 약 2.4초)
    flare.next -= dt;
    if (flare.t < 0 && flare.next <= 0) { flare.t = 0; flare.next = rnd(7, 13); }
    if (flare.t >= 0) {
      flare.t += dt;
      const d = 2.4, p = flare.t / d;
      if (p >= 1) flare.t = -1;
      else {
        const k = Math.sin(Math.PI * p);              // 0 → 1 → 0
        glow(SUN.x + 40, SUN.y + 70, 200, [255, 250, 220], 0.55 * k);
        // 가로로 번지는 빛 줄
        g.save();
        g.translate(SUN.x + 40, SUN.y + 70);
        g.scale(1, 0.06);
        glow(0, 0, 560, [255, 240, 200], 0.6 * k);
        g.restore();
        const cx = W * 0.55, cy = H * 0.55;
        const sx = SUN.x + 40, sy = SUN.y + 70;
        for (const gh of GHOSTS) {
          const x = sx + (cx - sx) * gh.k * 1.6, y = sy + (cy - sy) * gh.k * 1.6;
          if (gh.r > 40) ring(x, y, gh.r, gh.c, gh.a * k * 2.4);
          else glow(x, y, gh.r, gh.c, gh.a * k * 2.6);
        }
      }
    }

    // 반짝이 입자
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.life += dt;
      m.sway += dt * 0.8;
      m.x += (m.vx + Math.sin(m.sway) * 0.15) * dt * 60;
      m.y += m.vy * dt * 60;
      const fade = Math.min(1, m.life / 1.5, (m.max - m.life) / 2);
      if (m.life > m.max || m.y < -20 || m.x > W + 20) { motes[i] = spawn(false); continue; }
      const tw = 0.55 + 0.45 * Math.sin(time * m.tw * 3 + i);
      const a = Math.max(0, fade) * tw;
      glow(m.x, m.y, m.r * 6, m.hue, 0.32 * a);
      g.fillStyle = `rgba(${m.hue[0]},${m.hue[1]},${m.hue[2]},${a})`;
      g.beginPath(); g.arc(m.x, m.y, m.r * 0.6, 0, Math.PI * 2); g.fill();
      if (m.r > 2.1 && tw > 0.85) {           // 큰 것은 가끔 십자로 반짝
        g.fillStyle = `rgba(255,255,240,${0.5 * a})`;
        g.fillRect(m.x - m.r * 3, m.y - 0.5, m.r * 6, 1);
        g.fillRect(m.x - 0.5, m.y - m.r * 3, 1, m.r * 6);
      }
    }
    g.globalCompositeOperation = 'source-over';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
