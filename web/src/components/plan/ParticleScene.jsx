import { useEffect, useRef, useState } from 'react';

// Màu hạt: nền tối dùng xanh băng và vàng, nền sáng dùng màu đậm để đọc được
const PAL_DARK = { cyan: [96, 165, 250], blue: [70, 140, 255], white: [250, 251, 253], gold: [212, 175, 55], star: [200, 215, 235] };
const PAL_LIGHT = { cyan: [37, 99, 235], blue: [29, 78, 216], white: [17, 24, 39], gold: [160, 120, 20], star: [37, 99, 235] };

const MODELS = [
  ['tower', 'Tháp căn hộ'],
  ['townhouse', 'Nhà phố'],
  ['villa', 'Biệt thự'],
];

const STAR_COUNT = 110;

/* ---------- Dựng hình khối ---------- */
function addEdge(points, edges, x1, y1, z1, x2, y2, z2, count, colorType, wireColor = 'cyan', wireAlpha = 0.34) {
  edges.push({ x1, y1, z1, x2, y2, z2, color: wireColor, alpha: wireAlpha });
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    points.push({
      x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * 0.65,
      y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * 0.65,
      z: z1 + (z2 - z1) * t + (Math.random() - 0.5) * 0.65,
      color: colorType,
    });
  }
}

function addSurfacePoints(points, x0, y0, z0, ux, uy, uz, vx, vy, vz, count, colorType, jitter = 0.5) {
  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    points.push({
      x: x0 + ux * u + vx * v + (Math.random() - 0.5) * jitter,
      y: y0 + uy * u + vy * v + (Math.random() - 0.5) * jitter,
      z: z0 + uz * u + vz * v + (Math.random() - 0.5) * jitter,
      color: colorType,
    });
  }
}

function addArchBox(points, edges, cx, cy, cz, w, h, d, floors, edgeDensity, bodyColor = 'cyan', accentColor = 'white', addWindows = true) {
  const x0 = cx - w / 2, x1 = cx + w / 2;
  const y0 = cy - h / 2, y1 = cy + h / 2;
  const z0 = cz - d / 2, z1 = cz + d / 2;

  addEdge(points, edges, x0, y0, z0, x0, y1, z0, edgeDensity, accentColor, 'white', 0.42);
  addEdge(points, edges, x1, y0, z0, x1, y1, z0, edgeDensity, accentColor, 'white', 0.42);
  addEdge(points, edges, x0, y0, z1, x0, y1, z1, edgeDensity, accentColor, 'white', 0.42);
  addEdge(points, edges, x1, y0, z1, x1, y1, z1, edgeDensity, accentColor, 'white', 0.42);

  const fCount = Math.max(1, floors);
  for (let f = 0; f <= fCount; f++) {
    const y = y0 + ((y1 - y0) * f) / fCount;
    const isCap = f === 0 || f === fCount;
    const c = isCap ? accentColor : bodyColor;
    const wa = isCap ? 0.48 : 0.28;
    const wc = isCap ? 'white' : 'cyan';
    addEdge(points, edges, x0, y, z0, x1, y, z0, edgeDensity, c, wc, wa);
    addEdge(points, edges, x1, y, z0, x1, y, z1, edgeDensity, c, wc, wa);
    addEdge(points, edges, x1, y, z1, x0, y, z1, edgeDensity, c, wc, wa);
    addEdge(points, edges, x0, y, z1, x0, y, z0, edgeDensity, c, wc, wa);

    if (addWindows && f < fCount) {
      const fyTop = y + 3;
      const fyBot = y0 + ((y1 - y0) * (f + 1)) / fCount - 3;
      const cols = Math.max(2, Math.floor(w / 22));
      for (let col = 0; col < cols; col++) {
        const wx0 = x0 + 6 + ((w - 12) * col) / cols;
        const wx1 = x0 + 6 + ((w - 12) * (col + 0.68)) / cols;
        const isLit = Math.random() > 0.22;
        const winColor = isLit ? 'gold' : 'blue';
        addEdge(points, edges, wx0, fyTop, z1, wx1, fyTop, z1, 3, winColor, winColor, isLit ? 0.28 : 0.14);
        addEdge(points, edges, wx0, fyBot, z1, wx1, fyBot, z1, 3, winColor, winColor, isLit ? 0.28 : 0.14);
        if (isLit) addSurfacePoints(points, wx0, fyTop, z1, wx1 - wx0, 0, 0, 0, fyBot - fyTop, 0, 5, 'gold', 0.35);
        if (isLit && Math.random() > 0.35) addSurfacePoints(points, wx0, fyTop, z0, wx1 - wx0, 0, 0, 0, fyBot - fyTop, 0, 3, 'gold', 0.35);
      }
    }
  }
}

function addTree(points, edges, tx, groundY, tz, trunkH, crownR, count) {
  addEdge(points, edges, tx, groundY, tz, tx, groundY - trunkH, tz, 6, 'white', 'white', 0.26);
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const r = crownR * (0.55 + Math.random() * 0.45);
    points.push({
      x: tx + r * Math.sin(phi) * Math.cos(theta),
      y: (groundY - trunkH - crownR * 0.35) + r * Math.cos(phi) * 0.85,
      z: tz + r * Math.sin(phi) * Math.sin(theta),
      color: i % 5 === 0 ? 'gold' : 'cyan',
    });
  }
}

function addGroundGrid(edges, groundY, halfSize, step) {
  for (let p = -halfSize; p <= halfSize; p += step) {
    edges.push({ x1: -halfSize, y1: groundY, z1: p, x2: halfSize, y2: groundY, z2: p, color: 'blue', alpha: 0.11 });
    edges.push({ x1: p, y1: groundY, z1: -halfSize, x2: p, y2: groundY, z2: halfSize, color: 'blue', alpha: 0.11 });
  }
}

function normalizePoints(points, n) {
  while (points.length < n) {
    const base = points[Math.floor(Math.random() * points.length)];
    points.push({
      x: base.x + (Math.random() - 0.5) * 1.4,
      y: base.y + (Math.random() - 0.5) * 1.4,
      z: base.z + (Math.random() - 0.5) * 1.4,
      color: base.color,
    });
  }
  points.length = n;
  return points;
}

function buildTowerModel(n) {
  const pts = [];
  const edges = [];
  const groundY = 98;
  addGroundGrid(edges, groundY, 185, 37);
  addArchBox(pts, edges, 0, groundY - 19, 0, 148, 38, 108, 2, 16, 'cyan', 'white', true);
  addArchBox(pts, edges, 0, groundY - 12, 62, 54, 24, 22, 1, 10, 'gold', 'white', false);
  addArchBox(pts, edges, 0, groundY - 118, -2, 96, 160, 74, 8, 18, 'cyan', 'white', true);
  addArchBox(pts, edges, 0, groundY - 118, -2, 52, 158, 84, 8, 12, 'blue', 'gold', false);
  addArchBox(pts, edges, 0, groundY - 210, -2, 74, 24, 54, 1, 12, 'gold', 'white', true);
  addEdge(pts, edges, 0, groundY - 222, -2, 0, groundY - 262, -2, 24, 'gold', 'gold', 0.65);
  addTree(pts, edges, -94, groundY, 44, 16, 14, 55);
  addTree(pts, edges, 94, groundY, 44, 16, 14, 55);
  addTree(pts, edges, -94, groundY, -38, 16, 14, 55);
  addTree(pts, edges, 94, groundY, -38, 16, 14, 55);
  return { points: normalizePoints(pts, n), edges };
}

function buildTownhouseModel(n) {
  const pts = [];
  const edges = [];
  const groundY = 78;
  addGroundGrid(edges, groundY, 190, 38);
  [-82, 0, 82].forEach((ox, idx) => {
    const h = idx === 1 ? 132 : 118;
    const cy = groundY - h / 2;
    addArchBox(pts, edges, ox, cy, 0, 68, h, 82, 3, 15, 'cyan', 'white', true);
    addArchBox(pts, edges, ox, groundY - h * 0.42, 46, 56, 10, 14, 1, 8, 'blue', 'gold', false);
    addArchBox(pts, edges, ox, groundY - h * 0.74, 46, 56, 10, 14, 1, 8, 'blue', 'gold', false);
    addArchBox(pts, edges, ox, groundY - h - 5, 2, 74, 10, 90, 1, 10, 'white', 'gold', false);
    addEdge(pts, edges, ox - 20, groundY, 41, ox - 20, groundY - 28, 41, 8, 'gold', 'gold', 0.55);
    addEdge(pts, edges, ox + 20, groundY, 41, ox + 20, groundY - 28, 41, 8, 'gold', 'gold', 0.55);
    addEdge(pts, edges, ox - 20, groundY - 28, 41, ox + 20, groundY - 28, 41, 10, 'gold', 'gold', 0.55);
  });
  addEdge(pts, edges, -140, groundY, 72, 140, groundY, 72, 32, 'white', 'cyan', 0.35);
  addTree(pts, edges, -138, groundY, 34, 20, 18, 75);
  addTree(pts, edges, 138, groundY, 34, 20, 18, 75);
  addTree(pts, edges, -42, groundY, 72, 14, 11, 45);
  addTree(pts, edges, 42, groundY, 72, 14, 11, 45);
  return { points: normalizePoints(pts, n), edges };
}

function buildVillaModel(n) {
  const pts = [];
  const edges = [];
  const groundY = 76;
  addGroundGrid(edges, groundY, 195, 39);
  addArchBox(pts, edges, -18, groundY - 26, -24, 144, 52, 86, 1, 18, 'cyan', 'white', true);
  addEdge(pts, edges, -88, groundY - 52, 38, 52, groundY - 52, 38, 22, 'white', 'white', 0.45);
  addEdge(pts, edges, -88, groundY - 52, 18, -88, groundY - 52, 38, 8, 'white', 'white', 0.35);
  addEdge(pts, edges, 52, groundY - 52, 18, 52, groundY - 52, 38, 8, 'white', 'white', 0.35);
  [-76, -34, 8, 44].forEach((cx) => {
    addEdge(pts, edges, cx, groundY, 36, cx, groundY - 52, 36, 14, 'gold', 'gold', 0.55);
  });
  addArchBox(pts, edges, -6, groundY - 76, -28, 112, 48, 72, 1, 16, 'blue', 'white', true);

  const rY0 = groundY - 100;
  const rY1 = groundY - 134;
  const rx0 = -74, rx1 = 62, rz0 = -72, rz1 = 18;
  addEdge(pts, edges, rx0, rY0, rz0, rx1, rY0, rz0, 18, 'gold', 'white', 0.55);
  addEdge(pts, edges, rx1, rY0, rz0, rx1, rY0, rz1, 16, 'gold', 'white', 0.55);
  addEdge(pts, edges, rx1, rY0, rz1, rx0, rY0, rz1, 18, 'gold', 'white', 0.55);
  addEdge(pts, edges, rx0, rY0, rz1, rx0, rY0, rz0, 16, 'gold', 'white', 0.55);
  addEdge(pts, edges, -44, rY1, -27, 32, rY1, -27, 18, 'gold', 'gold', 0.7);
  addEdge(pts, edges, rx0, rY0, rz0, -44, rY1, -27, 14, 'gold', 'gold', 0.52);
  addEdge(pts, edges, rx0, rY0, rz1, -44, rY1, -27, 14, 'gold', 'gold', 0.52);
  addEdge(pts, edges, rx1, rY0, rz0, 32, rY1, -27, 14, 'gold', 'gold', 0.52);
  addEdge(pts, edges, rx1, rY0, rz1, 32, rY1, -27, 14, 'gold', 'gold', 0.52);
  addSurfacePoints(pts, rx0, rY0, rz1, rx1 - rx0, 0, 0, 30, rY1 - rY0, -27 - rz1, 140, 'white', 0.45);
  addSurfacePoints(pts, rx0, rY0, rz0, rx1 - rx0, 0, 0, 30, rY1 - rY0, -27 - rz0, 100, 'cyan', 0.45);

  const px0 = -78, px1 = 58, pz0 = 54, pz1 = 104;
  addEdge(pts, edges, px0, groundY, pz0, px1, groundY, pz0, 18, 'cyan', 'cyan', 0.6);
  addEdge(pts, edges, px1, groundY, pz0, px1, groundY, pz1, 12, 'cyan', 'cyan', 0.6);
  addEdge(pts, edges, px1, groundY, pz1, px0, groundY, pz1, 18, 'cyan', 'cyan', 0.6);
  addEdge(pts, edges, px0, groundY, pz1, px0, groundY, pz0, 12, 'cyan', 'cyan', 0.6);
  for (let i = 0; i < 420; i++) {
    const px = px0 + 2 + Math.random() * (px1 - px0 - 4);
    const pz = pz0 + 2 + Math.random() * (pz1 - pz0 - 4);
    pts.push({
      x: px,
      y: groundY + Math.sin(px * 0.16) * Math.cos(pz * 0.16) * 1.4,
      z: pz,
      color: Math.random() > 0.25 ? 'cyan' : 'white',
    });
  }

  addTree(pts, edges, 96, groundY, 24, 22, 20, 95);
  addTree(pts, edges, 102, groundY, -34, 18, 17, 75);
  addTree(pts, edges, -116, groundY, 22, 20, 18, 85);
  addTree(pts, edges, -112, groundY, -38, 17, 15, 65);
  return { points: normalizePoints(pts, n), edges };
}

function project(px, py, pz, cosY, sinY, cosX, sinX, scale, cx, cy, fov) {
  const rx = px * cosY - pz * sinY;
  const rz1 = px * sinY + pz * cosY;
  const ry = py * cosX - rz1 * sinX;
  const rz = py * sinX + rz1 * cosX;
  const depth = fov / (fov + rz + 280);
  return { x: cx + rx * scale * depth, y: cy + ry * scale * depth, depth };
}

/* ---------- Thành phần hiển thị ---------- */
export default function ParticleScene({ title = 'Mặt bằng' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const simRef = useRef(null);
  const [model, setModel] = useState('tower');
  const [rotate, setRotate] = useState(true);
  const [wire, setWire] = useState(true);
  const [light, setLight] = useState(1.05);

  // Đồng bộ lựa chọn từ nút bấm vào vòng vẽ
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;
    if (sim.model !== model) sim.setModel(model);
    sim.rotate = rotate;
    sim.wire = wire;
    sim.light = light;
  }, [model, rotate, wire, light]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const count = window.innerWidth < 760 ? 2200 : 3400;

    const built = {
      tower: buildTowerModel(count),
      townhouse: buildTownhouseModel(count),
      villa: buildVillaModel(count),
    };

    const particles = built.tower.points.map((pt) => ({
      x: pt.x + (Math.random() - 0.5) * 45,
      y: pt.y + (Math.random() - 0.5) * 45,
      z: pt.z + (Math.random() - 0.5) * 45,
      tx: pt.x, ty: pt.y, tz: pt.z,
      ox: 0, oy: 0,
      color: pt.color,
      size: 0.78 + Math.random() * 1.15,
      phase: Math.random() * Math.PI * 2,
    }));

    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.5 + Math.random() * 1.2,
      speedY: 0.00016 + Math.random() * 0.00032,
      alpha: 0.14 + Math.random() * 0.48,
      phase: Math.random() * Math.PI * 2,
    }));

    const sim = {
      model: 'tower',
      rotate: true,
      wire: true,
      light: 1.05,
      zoom: 1, drag: null, angleY: -0.62,
      angleX: 0.28,
      targetX: 0.28,
      mouse: { x: -9999, y: -9999, nx: 0, ny: 0, active: false },
      setModel(key) {
        this.model = key;
        const target = built[key].points;
        for (let i = 0; i < particles.length; i++) {
          particles[i].tx = target[i].x;
          particles[i].ty = target[i].y;
          particles[i].tz = target[i].z;
          particles[i].color = target[i].color;
        }
      },
    };
    simRef.current = sim;

    let width = 0, height = 0, dpr = 1, time = 0, raf = 0;

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      width = r.width;
      height = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e) => {
      if (sim.drag) { sim.angleY += (e.clientX - sim.drag.x) * 0.01; sim.drag.x = e.clientX; }
      const r = canvas.getBoundingClientRect();
      sim.mouse.x = e.clientX - r.left;
      sim.mouse.y = e.clientY - r.top;
      sim.mouse.nx = (sim.mouse.x / width) * 2 - 1;
      sim.mouse.ny = (sim.mouse.y / height) * 2 - 1;
      sim.mouse.active = true;
    };
    const onLeave = () => {
      sim.mouse.active = false;
      sim.mouse.x = -9999;
      sim.mouse.y = -9999;
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerleave', onLeave);
    canvas.addEventListener('pointerdown', (e) => { sim.drag = { x: e.clientX }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointerup', () => { sim.drag = null; });
    canvas.addEventListener('pointercancel', () => { sim.drag = null; });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); sim.zoom = Math.min(1.8, Math.max(0.6, sim.zoom * (e.deltaY < 0 ? 1.08 : 0.92))); }, { passive: false });

    const draw = () => {
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const P = isDark ? PAL_DARK : PAL_LIGHT;
      time += 0.014 * Math.min(1.35, 0.65 + sim.light * 0.4);
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = isDark ? 'lighter' : 'source-over';

      for (const s of stars) {
        s.y -= s.speedY;
        if (s.y < -0.02) { s.y = 1.02; s.x = Math.random(); }
        const tw = 0.6 + 0.4 * Math.sin(time * 2.2 + s.phase);
        ctx.fillStyle = `rgba(${P.star.join(',')}, ${s.alpha * tw * Math.min(1.2, sim.light)})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (sim.rotate) sim.angleY += 0.0042 * sim.light;
      if (sim.mouse.active) {
        sim.angleY += sim.mouse.nx * 0.0055;
        sim.targetX = 0.25 + sim.mouse.ny * 0.2;
      } else {
        sim.targetX = 0.27;
      }
      sim.angleX += (sim.targetX - sim.angleX) * 0.05;

      const cosY = Math.cos(sim.angleY), sinY = Math.sin(sim.angleY);
      const cosX = Math.cos(sim.angleX), sinX = Math.sin(sim.angleX);
      const scale = (Math.min(width, height) / 385) * sim.zoom;
      const cx = width * 0.5;
      const cy = height * 0.54;
      const fov = 560;

      if (sim.wire) {
        ctx.lineWidth = 1.35;
        for (const e of built[sim.model].edges) {
          const p1 = project(e.x1, e.y1, e.z1, cosY, sinY, cosX, sinX, scale, cx, cy, fov);
          const p2 = project(e.x2, e.y2, e.z2, cosY, sinY, cosX, sinX, scale, cx, cy, fov);
          if (p1.depth <= 0.05 || p2.depth <= 0.05) continue;
          const c = P[e.color] || P.cyan;
          ctx.strokeStyle = `rgba(${c.join(',')}, ${Math.min(1, e.alpha * 1.7 * Math.min(1.3, sim.light))})`;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }

      for (const p of particles) {
        p.x += (p.tx - p.x) * 0.075;
        p.y += (p.ty - p.y) * 0.075;
        p.z += (p.tz - p.z) * 0.075;
        const dX = Math.sin(time + p.phase) * 0.42;
        const dY = Math.cos(time * 0.9 + p.phase) * 0.42;
        const proj = project(p.x + dX, p.y + dY, p.z, cosY, sinY, cosX, sinX, scale, cx, cy, fov);
        if (proj.depth <= 0.05) continue;

        let sx = proj.x, sy = proj.y, glow = 0;
        if (sim.mouse.active) {
          const dx = sx - sim.mouse.x, dy = sy - sim.mouse.y;
          const d2 = dx * dx + dy * dy;
          const R = 105;
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1;
            const f = 1 - d / R;
            p.ox += (dx / d) * f * 3;
            p.oy += (dy / d) * f * 3;
            glow = f * 0.65;
          }
        }
        p.ox *= 0.87;
        p.oy *= 0.87;
        sx += p.ox;
        sy += p.oy;

        const c = P[p.color] || P.cyan;
        const alpha = Math.min(1, (0.28 + proj.depth * 0.65 + glow) * sim.light);
        const rad = Math.max(0.65, p.size * proj.depth * (1 + glow * 0.7) * (0.85 + sim.light * 0.16));
        ctx.fillStyle = `rgba(${c.join(',')}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    };

    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };

    resize();
    if (reduce) {
      draw();
    } else {
      raf = requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(() => resize());
    ro.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      simRef.current = null;
    };
  }, []);

  return (
    <div className="particle-stage" ref={wrapRef}>
      <canvas ref={canvasRef} className="particle-canvas" role="img" aria-label={title} />

      <div className="particle-title">
        <span>Mô hình 3D  hạt ánh sáng</span>
        <strong>{title}</strong>
      </div>

      <div className="particle-controls" role="group" aria-label="Điều khiển mô hình">
        <div className="pc-seg">
          {MODELS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`pc-btn${model === key ? ' is-on' : ''}`}
              onClick={() => setModel(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <button type="button" className={`pc-toggle${rotate ? ' is-on' : ''}`} onClick={() => setRotate((v) => !v)}>
          Tự xoay
        </button>
        <button type="button" className={`pc-toggle${wire ? ' is-on' : ''}`} onClick={() => setWire((v) => !v)}>
          Khung nét
        </button>
        <label className="pc-range">
          Ánh sáng
          <input
            type="range"
            min="0.5"
            max="1.6"
            step="0.05"
            value={light}
            onChange={(e) => setLight(parseFloat(e.target.value))}
            aria-label="Độ sáng hạt"
          />
        </label>
      </div>
    </div>
  );
}