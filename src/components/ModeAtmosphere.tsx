import React, { useEffect, useRef, useState } from 'react';
import { SiteModeId } from './Head3DCanvas';

interface ModeAtmosphereProps {
  mode: SiteModeId;
}

export const ModeAtmosphere: React.FC<ModeAtmosphereProps> = ({ mode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gearSpin, setGearSpin] = useState(0);
  const [cadence, setCadence] = useState(92);
  const [tensionNote, setTensionNote] = useState('110 kgf');
  const [splitPace, setSplitPace] = useState("4'18\" /km");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const mouse = { x: w * 0.5, y: h * 0.5, active: false };
    const ripples: { x: number; y: number; r: number; a: number }[] = [];

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onDown = (e: MouseEvent) => {
      ripples.push({ x: e.clientX, y: e.clientY, r: 8, a: 0.45 });
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('pointerdown', onDown);

    // ─── AI Mode state: Telemetry streams, Neural nodes, Rotating 3D wireframes ───
    const aiTags = ['R²=0.954', 'AIGC', 'LLM', 'RFM', 'F1:0.92', 'SOP', 'CV:98%', 'KPI'];
    const streams = Array.from({ length: 30 }, (_, i) => ({
      x: (i / 30) * w + Math.random() * 32,
      y: Math.random() * h,
      speed: 0.5 + Math.random() * 0.95,
      len: 42 + Math.random() * 96,
      val: i % 4 === 0 ? aiTags[(i / 4) % aiTags.length] : (Math.random() * 0.99).toFixed(2)
    }));
    const aiNodes = Array.from({ length: 28 }, (_, i) => ({
      x: (i % 2 === 0 ? 0.04 + Math.random() * 0.16 : 0.8 + Math.random() * 0.16) * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      phase: Math.random() * Math.PI * 2
    }));
    const polyhedra = Array.from({ length: 5 }, (_, i) => ({
      xRatio: i % 2 === 0 ? 0.07 + i * 0.015 : 0.91 - i * 0.012,
      yRatio: 0.18 + i * 0.17,
      radius: 22 + (i % 3) * 11,
      speed: (i % 2 === 0 ? 1 : -1) * (0.0005 + i * 0.00018)
    }));

    // ─── Ghibli Mode state: Clouds, Flapping Birds, Paper Plane, Leaves, Soot Sprites ───
    const clouds = Array.from({ length: 5 }, (_, i) => ({
      x: (i / 5) * w,
      y: 72 + (i % 3) * 65,
      vx: 0.16 + (i % 3) * 0.07,
      scale: 0.85 + (i % 2) * 0.35
    }));
    const birds = Array.from({ length: 6 }, (_, i) => ({
      x: Math.random() * w,
      y: 95 + i * 48,
      vx: 0.55 + Math.random() * 0.4,
      phase: Math.random() * Math.PI * 2,
      scale: 0.75 + Math.random() * 0.45
    }));
    const ghibliSeeds = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: 0.25 + Math.random() * 0.42,
      vy: -0.14 - Math.random() * 0.24,
      size: 4 + Math.random() * 6,
      phase: Math.random() * Math.PI * 2,
      isLeaf: i % 3 === 0
    }));
    const sootSprites = Array.from({ length: 4 }, (_, i) => ({
      xRatio: i < 2 ? 0.06 + i * 0.06 : 0.88 + (i - 2) * 0.05,
      phase: i * 1.4,
      radius: 9 + (i % 2) * 3
    }));

    // ─── Sport Mode state: Cyclist + Marathon Runner + Gears + Wrenches ───
    let cyclistX = w * 0.24;
    let runnerX = w * 0.78;
    const cogSpecs = [
      { xRatio: 0.07, yRatio: 0.26, r: 34, teeth: 14, dir: 1 },
      { xRatio: 0.105, yRatio: 0.34, r: 22, teeth: 10, dir: -1.4 },
      { xRatio: 0.92, yRatio: 0.3, r: 38, teeth: 16, dir: -0.85 },
      { xRatio: 0.885, yRatio: 0.39, r: 24, teeth: 11, dir: 1.24 },
      { xRatio: 0.06, yRatio: 0.76, r: 28, teeth: 12, dir: 1.1 }
    ];

    // ─── Ops Mode state: Creator network, rising engagement icons, growth curves ───
    const opsLabels = ['创作者', '共创 +19%', '留存', '爆款 SOP', '圈层', '转化', '营收 +17%', '增长'];
    const opsNodes = Array.from({ length: 24 }, (_, i) => {
      const inLeftGutter = i % 2 === 0;
      return {
        x: (inLeftGutter ? 0.03 + Math.random() * 0.11 : 0.85 + Math.random() * 0.11) * w,
        y: 0.12 * h + Math.random() * (h * 0.82),
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        inLeft: inLeftGutter,
        label: i < opsLabels.length ? opsLabels[i] : ''
      };
    });
    const opsIcons = Array.from({ length: 18 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: -0.35 - Math.random() * 0.4,
      kind: i % 4, // 0: heart, 1: chat bubble, 2: spark star, 3: user bust
      phase: Math.random() * Math.PI * 2,
      scale: 0.75 + Math.random() * 0.45
    }));

    const drawGear = (cx: number, cy: number, r: number, teeth: number, angle: number, stroke: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a = (i / (teeth * 2)) * Math.PI * 2;
        const rad = i % 2 === 0 ? r : r - 5.5;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const drawCyclist = (cx: number, cy: number, t: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.52)';
      ctx.fillStyle = 'rgba(249, 115, 22, 0.38)';
      ctx.lineWidth = 2.0;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Two spinning spoked wheels
      const wheelR = 15;
      [-22, 22].forEach((wx) => {
        ctx.beginPath();
        ctx.arc(wx, 0, wheelR, 0, Math.PI * 2);
        ctx.stroke();
        for (let s = 0; s < 4; s++) {
          const a = t * 5 + (s * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(wx - Math.cos(a) * wheelR, -Math.sin(a) * wheelR);
          ctx.lineTo(wx + Math.cos(a) * wheelR, Math.sin(a) * wheelR);
          ctx.stroke();
        }
      });

      // Diamond carbon road frame + drop bars
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-4, -18);
      ctx.lineTo(14, -17);
      ctx.lineTo(22, 0);
      ctx.moveTo(-4, -18);
      ctx.lineTo(-1, 2);
      ctx.lineTo(-22, 0);
      ctx.moveTo(-1, 2);
      ctx.lineTo(14, -17);
      // Drop handlebar + saddle
      ctx.moveTo(14, -17);
      ctx.lineTo(18, -22);
      ctx.arc(18, -18, 4, -Math.PI / 2, Math.PI / 2);
      ctx.moveTo(-6, -24);
      ctx.lineTo(-2, -24);
      ctx.stroke();

      // Aero cyclist silhouette (head + helmet + torso + pedaling leg)
      const pedalA = t * 5.2;
      const kx = -1 + Math.cos(pedalA) * 6;
      const ky = 2 + Math.sin(pedalA) * 6;
      ctx.beginPath();
      ctx.moveTo(-5, -24); // hip
      ctx.lineTo(7, -34); // shoulder
      ctx.lineTo(18, -22); // hand
      ctx.moveTo(-5, -24);
      ctx.lineTo(kx + 4, ky - 11); // knee
      ctx.lineTo(kx, ky); // foot
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(12, -37, 6.5, 4.2, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawRunner = (cx: number, cy: number, t: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(-1, 1); // Running right-to-left along top/lower pace lane
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.48)';
      ctx.fillStyle = 'rgba(251, 146, 60, 0.38)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      const stride = Math.sin(t * 7.5);
      const opp = -stride;

      // Head + headband
      ctx.beginPath();
      ctx.arc(3, -36, 4.8, 0, Math.PI * 2);
      ctx.fill();
      // Leaning torso
      ctx.beginPath();
      ctx.moveTo(2, -31);
      ctx.lineTo(-2, -16);
      ctx.stroke();
      // Arms pumping
      ctx.beginPath();
      ctx.moveTo(1, -28);
      ctx.lineTo(7 + stride * 6, -22);
      ctx.lineTo(11 + stride * 7, -27);
      ctx.moveTo(1, -28);
      ctx.lineTo(-6 + opp * 6, -21);
      ctx.stroke();
      // Legs striding cleanly
      ctx.beginPath();
      ctx.moveTo(-2, -16);
      ctx.lineTo(4 + stride * 9, -8);
      ctx.lineTo(1 + stride * 12, 1);
      ctx.moveTo(-2, -16);
      ctx.lineTo(-5 + opp * 9, -7);
      ctx.lineTo(-9 + opp * 12, 0);
      ctx.stroke();
      ctx.restore();
    };

    let raf = 0;
    const draw = (now: number) => {
      const t = now * 0.001;
      ctx.clearRect(0, 0, w, h);

      // Interactive pointer ripples across all 4 modes
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.r += 3.4;
        rp.a *= 0.94;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle =
          mode === 'ai'
            ? `rgba(158, 206, 106, ${rp.a})`
            : mode === 'ghibli'
              ? `rgba(217, 119, 6, ${rp.a})`
              : mode === 'sport'
                ? `rgba(249, 115, 22, ${rp.a})`
                : `rgba(232, 93, 117, ${rp.a})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
        if (rp.a < 0.02) ripples.splice(i, 1);
      }

      if (mode === 'ai') {
        // 1) Flowing telemetry rain + hover glow
        ctx.font = '11px "JetBrains Mono", monospace';
        streams.forEach((s) => {
          if (!reduced) s.y = (s.y + s.speed) % (h + 130);
          const d = Math.hypot(s.x - mouse.x, s.y - mouse.y);
          const boost = d < 185 ? (1 - d / 185) * 0.3 : 0;
          const grad = ctx.createLinearGradient(s.x, s.y - s.len, s.x, s.y);
          grad.addColorStop(0, 'rgba(158, 206, 106, 0)');
          grad.addColorStop(1, `rgba(158, 206, 106, ${0.14 + boost})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y - s.len);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
          ctx.fillStyle = `rgba(158, 206, 106, ${0.18 + boost})`;
          ctx.fillText(s.val, s.x + 4, s.y);
        });

        // 2) Rotating 3D wireframe octahedrons along outer margins
        polyhedra.forEach((p, idx) => {
          const cx = p.xRatio * w;
          const cy = p.yRatio * h + Math.sin(t * 0.8 + idx) * 14;
          const rot = now * p.speed;
          const r = p.radius;
          const pts = [
            { x: 0, y: -r, z: 0 },
            { x: Math.cos(rot) * r, y: 0, z: Math.sin(rot) * r },
            { x: Math.cos(rot + Math.PI / 2) * r, y: 0, z: Math.sin(rot + Math.PI / 2) * r },
            { x: Math.cos(rot + Math.PI) * r, y: 0, z: Math.sin(rot + Math.PI) * r },
            { x: Math.cos(rot + 1.5 * Math.PI) * r, y: 0, z: Math.sin(rot + 1.5 * Math.PI) * r },
            { x: 0, y: r, z: 0 }
          ];
          const proj = pts.map((v) => ({ x: cx + v.x, y: cy + v.y * 0.88 + v.z * 0.25 }));
          ctx.strokeStyle = 'rgba(158, 206, 106, 0.22)';
          ctx.lineWidth = 1;
          for (let e = 1; e <= 4; e++) {
            const nxt = e === 4 ? 1 : e + 1;
            ctx.beginPath();
            ctx.moveTo(proj[0].x, proj[0].y);
            ctx.lineTo(proj[e].x, proj[e].y);
            ctx.lineTo(proj[5].x, proj[5].y);
            ctx.moveTo(proj[e].x, proj[e].y);
            ctx.lineTo(proj[nxt].x, proj[nxt].y);
            ctx.stroke();
          }
        });

        // 3) Neural graph packets zipping between nodes
        aiNodes.forEach((n, i) => {
          if (!reduced) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 10 || n.x > w - 10) n.vx *= -1;
            if (n.y < 10 || n.y > h - 10) n.vy *= -1;
          }
          const dm = Math.hypot(n.x - mouse.x, n.y - mouse.y);
          ctx.beginPath();
          ctx.arc(n.x, n.y, dm < 160 ? 3 : 1.8, 0, Math.PI * 2);
          ctx.fillStyle = dm < 160 ? 'rgba(158, 206, 106, 0.55)' : 'rgba(158, 206, 106, 0.22)';
          ctx.fill();
          for (let j = i + 1; j < aiNodes.length; j++) {
            const m = aiNodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < 170) {
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.strokeStyle = 'rgba(158, 206, 106, 0.09)';
              ctx.stroke();
              if (!reduced && (i + j) % 3 === 0) {
                const prog = (t * 0.45 + i * 0.17) % 1;
                const px = n.x + (m.x - n.x) * prog;
                const py = n.y + (m.y - n.y) * prog;
                ctx.beginPath();
                ctx.arc(px, py, 1.7, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(158, 206, 106, 0.42)';
                ctx.fill();
              }
            }
          }
        });
      } else if (mode === 'ghibli') {
        // 1) Soft warm sunbeams top-left
        const sunGrad = ctx.createRadialGradient(w * 0.14, 0, 20, w * 0.14, 0, Math.max(w, h) * 0.52);
        sunGrad.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
        sunGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, w, h);

        // 2) Miyazaki hand-drawn clouds drifting calmly across upper sky
        clouds.forEach((c) => {
          if (!reduced) {
            c.x += c.vx;
            if (c.x > w + 140) c.x = -140;
          }
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.scale(c.scale, c.scale);
          ctx.strokeStyle = 'rgba(140, 105, 65, 0.24)';
          ctx.fillStyle = 'rgba(255, 250, 240, 0.45)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(-48, 12);
          ctx.bezierCurveTo(-56, -8, -30, -18, -18, -8);
          ctx.bezierCurveTo(-10, -28, 22, -26, 26, -6);
          ctx.bezierCurveTo(44, -14, 58, 2, 46, 14);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });

        // 3) Wing-flapping hand-drawn little birds flying in breeze
        birds.forEach((b) => {
          if (!reduced) {
            b.x += b.vx;
            b.y += Math.sin(t * 1.6 + b.phase) * 0.28;
            if (b.x > w + 40) b.x = -40;
          }
          const flap = Math.sin(t * 7 + b.phase) * 6.5;
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.scale(b.scale, b.scale);
          ctx.strokeStyle = 'rgba(92, 68, 44, 0.36)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-11, -flap);
          ctx.quadraticCurveTo(-5, -5 - flap * 0.4, 0, 0);
          ctx.quadraticCurveTo(5, -5 - flap * 0.4, 11, -flap);
          ctx.stroke();
          ctx.restore();
        });

        // 4) Playful little soot sprites bobbing near meadow grass edges
        sootSprites.forEach((s, i) => {
          const sx = s.xRatio * w;
          const sy = h - 38 + Math.abs(Math.sin(t * 2.1 + s.phase)) * -10;
          const lookX = mouse.active ? Math.sign(mouse.x - sx) * 1.5 : 0;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.fillStyle = 'rgba(42, 34, 28, 0.48)';
          ctx.beginPath();
          for (let k = 0; k < 14; k++) {
            const a = (k / 14) * Math.PI * 2;
            const rr = s.radius + (k % 2 === 0 ? 2.8 : -1.2);
            const px = Math.cos(a) * rr;
            const py = Math.sin(a) * rr;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          // Tiny expressive eyes
          ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
          ctx.beginPath();
          ctx.arc(-3 + lookX, -1, 2.3, 0, Math.PI * 2);
          ctx.arc(3 + lookX, -1, 2.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(30, 24, 20, 0.9)';
          ctx.beginPath();
          ctx.arc(-3 + lookX * 1.3, -1, 1, 0, Math.PI * 2);
          ctx.arc(3 + lookX * 1.3, -1, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          void i;
        });

        // 5) Lush swaying meadow grass & little golden wildflowers at bottom edge
        for (let gx = 16; gx < w; gx += 34) {
          const sway = Math.sin(t * 1.5 + gx * 0.025) * 9;
          const push = mouse.active && Math.abs(gx - mouse.x) < 130 ? ((gx - mouse.x) / 130) * 18 : 0;
          ctx.strokeStyle = 'rgba(77, 124, 91, 0.28)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(gx, h);
          ctx.quadraticCurveTo(gx + sway * 0.5, h - 30, gx + sway + push, h - 56);
          ctx.stroke();
          if (gx % 102 === 16) {
            ctx.beginPath();
            ctx.arc(gx + sway + push, h - 58, 3.1, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(217, 119, 6, 0.35)';
            ctx.fill();
          }
        }

        // 6) Drifting dandelion seeds & autumn leaves reacting to breeze
        ghibliSeeds.forEach((p) => {
          if (!reduced) {
            p.x += p.vx + Math.sin(t + p.phase) * 0.25;
            p.y += p.vy;
            if (p.x > w + 25) p.x = -25;
            if (p.y < -25) p.y = h + 25;
          }
          const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
          if (d < 135 && mouse.active) {
            p.x += ((p.x - mouse.x) / Math.max(10, d)) * 1.2;
            p.y += ((p.y - mouse.y) / Math.max(10, d)) * 1.2;
          }
          if (p.isLeaf) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(t * 0.8 + p.phase);
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * 0.65, p.size * 0.28, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(194, 108, 42, 0.24)';
            ctx.fill();
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.32, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(180, 110, 40, 0.30)';
            ctx.stroke();
            for (let k = -1; k <= 1; k++) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x + k * p.size * 0.55, p.y - p.size);
              ctx.stroke();
            }
          }
        });
      } else if (mode === 'sport') {
        // 1) Mechanical Workshop Blueprint Grid
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.055)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 68) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += 68) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        // 2) Interlocking rotating cassette gears along outer edges
        const cadenceMul = cadence / 92;
        cogSpecs.forEach((g) => {
          drawGear(
            g.xRatio * w,
            g.yRatio * h,
            g.r,
            g.teeth,
            t * g.dir * cadenceMul + gearSpin * 0.017,
            'rgba(249, 115, 22, 0.24)'
          );
        });

        // 3) Live subtle cadence & heart-rate telemetry wave along bottom edge
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const spike = ((x + Math.floor(t * 140)) % 180) < 12 ? Math.sin((x + t * 140) * 0.45) * 14 : 0;
          const wy = h - 32 + Math.sin(x * 0.02 + t * 3) * 3.5 - spike;
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.24)';
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // 4) Animated Road Cyclist cruising bottom track & Marathon Runner striding upper-mid track
        if (!reduced) {
          cyclistX += 1.45 * cadenceMul;
          if (cyclistX > w + 90) cyclistX = -90;
          runnerX -= 1.05;
          if (runnerX < -90) runnerX = w + 90;
        }
        drawCyclist(cyclistX, h - 48, t * cadenceMul);
        drawRunner(runnerX, h - 84, t);
      } else if (mode === 'ops') {
        // 1) Floating rising community creator icons (hearts, bubbles, stars, avatars)
        opsIcons.forEach((ic) => {
          if (!reduced) {
            ic.y += ic.vy;
            ic.x += Math.sin(t + ic.phase) * 0.22;
            if (ic.y < -30) ic.y = h + 30;
          }
          ctx.save();
          ctx.translate(ic.x, ic.y);
          ctx.scale(ic.scale, ic.scale);
          ctx.strokeStyle = ic.kind === 0 ? 'rgba(232, 93, 117, 0.26)' : 'rgba(245, 158, 11, 0.24)';
          ctx.lineWidth = 1.3;
          if (ic.kind === 0) {
            // Minimalist Heart
            ctx.beginPath();
            ctx.moveTo(0, 4);
            ctx.bezierCurveTo(-8, -4, -5, -11, 0, -6);
            ctx.bezierCurveTo(5, -11, 8, -4, 0, 4);
            ctx.stroke();
          } else if (ic.kind === 1) {
            // Chat bubble
            ctx.beginPath();
            ctx.roundRect(-8, -6, 16, 11, 4);
            ctx.stroke();
          } else if (ic.kind === 2) {
            // 4-point viral spark
            ctx.beginPath();
            ctx.moveTo(0, -8);
            ctx.lineTo(2, -2);
            ctx.lineTo(8, 0);
            ctx.lineTo(2, 2);
            ctx.lineTo(0, 8);
            ctx.lineTo(-2, 2);
            ctx.lineTo(-8, 0);
            ctx.lineTo(-2, -2);
            ctx.closePath();
            ctx.stroke();
          } else {
            // Minimalist Creator Bust Silhouette
            ctx.beginPath();
            ctx.arc(0, -4, 3.2, 0, Math.PI * 2);
            ctx.moveTo(-5.5, 5);
            ctx.quadraticCurveTo(0, 0, 5.5, 5);
            ctx.stroke();
          }
          ctx.restore();
        });

        // 2) Magnetic creator community network
        ctx.font = '11px "PingFang SC", sans-serif';
        opsNodes.forEach((n, i) => {
          if (!reduced) {
            n.x += n.vx;
            n.y += n.vy;
            const minX = n.inLeft ? 16 : w * 0.84;
            const maxX = n.inLeft ? w * 0.14 : w - 58;
            if (n.x < minX || n.x > maxX) n.vx *= -1;
            if (n.y < 88 || n.y > h - 40) n.vy *= -1;
          }
          const dm = Math.hypot(n.x - mouse.x, n.y - mouse.y);
          const near = dm < 200;
          ctx.beginPath();
          ctx.arc(n.x, n.y, near ? 3.5 : 2, 0, Math.PI * 2);
          ctx.fillStyle = near ? 'rgba(232, 93, 117, 0.52)' : 'rgba(232, 93, 117, 0.18)';
          ctx.fill();
          if (n.label) {
            ctx.fillStyle = near ? 'rgba(245, 158, 11, 0.72)' : 'rgba(232, 93, 117, 0.24)';
            ctx.fillText(n.label, n.x + 8, n.y + 4);
          }
          for (let j = i + 1; j < opsNodes.length; j++) {
            const m = opsNodes[j];
            if (Math.hypot(n.x - m.x, n.y - m.y) < 155) {
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.strokeStyle = near ? 'rgba(232, 93, 117, 0.22)' : 'rgba(232, 93, 117, 0.06)';
              ctx.stroke();
            }
          }
        });
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [mode, cadence, gearSpin]);

  return (
    <>
      <canvas ref={canvasRef} className="mode-atmosphere-canvas" aria-hidden="true" />
      {mode === 'sport' && (
        <div className="workshop-tool-dock" aria-label="公路车修车房互动工具">
          <button
            type="button"
            className="workshop-tool-btn"
            onClick={() => {
              setGearSpin((s) => s + 120);
              setCadence((c) => (c >= 108 ? 88 : c + 4));
            }}
            title="转动飞轮牙盘"
          >
            <svg viewBox="0 0 36 36" width="22" height="22" style={{ transform: `rotate(${gearSpin}deg)`, transition: 'transform 0.5s cubic-bezier(0.22,1,0.36,1)' }}>
              <circle cx="18" cy="18" r="10" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" />
              <circle cx="18" cy="18" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <span className="mono">{cadence} RPM</span>
          </button>
          <button
            type="button"
            className="workshop-tool-btn"
            onClick={() => setTensionNote((t) => (t === '110 kgf' ? '122 kgf · 已调校' : '110 kgf'))}
            title="校准辐条张力"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span className="mono">{tensionNote}</span>
          </button>
          <button
            type="button"
            className="workshop-tool-btn"
            onClick={() => setSplitPace((p) => (p === "4'18\" /km" ? '42.195 km PB' : "4'18\" /km"))}
            title="切换配速/里程"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 2.5" />
              <path d="M9 2h6" />
            </svg>
            <span className="mono">{splitPace}</span>
          </button>
        </div>
      )}
    </>
  );
};
