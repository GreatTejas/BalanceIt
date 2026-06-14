import { useEffect, useRef } from "react";

export default function AnimatedBackground() {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);
  const stateRef  = useRef({});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx    = canvas.getContext("2d");

    let W = canvas.width  = window.innerWidth;
    let H = canvas.height = window.innerHeight;

    const resize = () => {
      W = canvas.width  = window.innerWidth;
      H = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);

    /* ── Mouse / touch ── */
    const mouse = { x: -999, y: -999, active: false };
    const ripples = [];       // click ripples
    const trails  = [];       // mouse trail

    const onMove = e => {
      const src = e.touches ? e.touches[0] : e;
      mouse.x = src.clientX;
      mouse.y = src.clientY;
      mouse.active = true;

      // leave trail crumb
      trails.push({ x: mouse.x, y: mouse.y, life: 1.0 });
      if (trails.length > (W < 480 ? 10 : W < 768 ? 18 : 28)) trails.shift();
    };

    const onLeave = () => { mouse.active = false; };

    const onClick = e => {
      ripples.push({ x: e.clientX, y: e.clientY, r: 0, life: 1.0 });
    };

    window.addEventListener("mousemove",  onMove);
    window.addEventListener("touchmove",  onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("click",      onClick);

    /* ── Nodes ── */
    const COUNT = W < 480 ? 14 : W < 768 ? 10 : 42;
    const PALETTE = [
      [39, 174, 96],   // green
      [74, 143, 212],  // blue
      [200, 151, 42],  // amber
    ];

    const nodes = Array.from({ length: COUNT }, () => {
      const [r,g,b] = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      return {
        x:  Math.random() * W,
        y:  Math.random() * H,
        ox: 0, oy: 0,          // offset from rest (mouse repulsion)
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r:  Math.random() * 1.6 + 0.7,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.008,
        rgb: `${r},${g},${b}`,
      };
    });

    /* ── Floating lines (background layer) ── */
    const LINES = W < 480 ? 2 : W < 768 ? 4 : 6;
    const floatLines = Array.from({ length: LINES }, (_, i) => ({
      y:     H * (0.15 + i * 0.14),
      phase: (i * Math.PI) / LINES,
      amp:   18 + i * 6,
      freq:  0.003 + i * 0.0008,
      speed: 0.003 + i * 0.001,
      alpha: 0.04 + i * 0.01,
      rgb:   PALETTE[i % PALETTE.length].join(","),
    }));

    /* ── time ── */
    let t = 0;
    const LINK_MAX   = W < 480 ? 80  : W < 768 ? 100 : 130;
    const MOUSE_MAX  = W < 480 ? 100 : W < 768 ? 130 : 160;
    const REPEL_MAX  = W < 480 ? 55  : W < 768 ? 70  : 90;

    const draw = () => {
      t += 1;
      ctx.clearRect(0, 0, W, H);

      /* ── 1. Floating horizontal waves (background) ── */
      floatLines.forEach(fl => {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 3) {
          const y = fl.y + fl.amp * Math.sin(x * fl.freq + t * fl.speed + fl.phase);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${fl.rgb},${fl.alpha + 0.015 * Math.sin(t * 0.02 + fl.phase)})`;
        ctx.lineWidth   = 0.8;
        ctx.stroke();
      });

      /* ── 2. Mouse trail ── */
      for (let i = 0; i < trails.length; i++) {
        const tr = trails[i];
        tr.life -= 0.045;
        if (tr.life <= 0) continue;
        const alpha = tr.life * 0.22;
        const size  = tr.life * 3.5;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(39,174,96,${alpha})`;
        ctx.fill();
      }

      /* ── 3. Click ripples ── */
      ripples.forEach((rp, idx) => {
        rp.r    += 4.5;
        rp.life -= 0.028;
        if (rp.life <= 0) { ripples.splice(idx, 1); return; }
        const alpha = rp.life * 0.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(39,174,96,${alpha})`;
        ctx.lineWidth   = 1.5 * rp.life;
        ctx.stroke();

        // inner ring
        if (rp.r > 18) {
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r * 0.55, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(74,143,212,${alpha * 0.6})`;
          ctx.lineWidth   = 0.8 * rp.life;
          ctx.stroke();
        }
      });

      /* ── 4. Update nodes with mouse interaction ── */
      nodes.forEach(n => {
        // drift
        n.x += n.vx;
        n.y += n.vy;
        n.phase += n.speed;

        // wrap
        if (n.x < -10) n.x = W + 10;
        if (n.x > W+10) n.x = -10;
        if (n.y < -10) n.y = H + 10;
        if (n.y > H+10) n.y = -10;

        // mouse repulsion
        if (mouse.active) {
          const dx  = n.x - mouse.x;
          const dy  = n.y - mouse.y;
          const dst = Math.sqrt(dx*dx + dy*dy);
          if (dst < REPEL_MAX && dst > 0) {
            const force = (REPEL_MAX - dst) / REPEL_MAX;
            n.x += (dx / dst) * force * 2.2;
            n.y += (dy / dst) * force * 2.2;
          }
        }
      });

      /* ── 5. Draw connections ── */
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];

        // to other nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const b   = nodes[j];
          const dx  = a.x - b.x;
          const dy  = a.y - b.y;
          const dst = Math.sqrt(dx*dx + dy*dy);
          if (dst < LINK_MAX) {
            const alpha = (1 - dst / LINK_MAX) * 0.16;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${a.rgb},${alpha})`;
            ctx.lineWidth   = 0.5;
            ctx.stroke();
          }
        }

        // to mouse — attraction lines
        if (mouse.active) {
          const dx  = a.x - mouse.x;
          const dy  = a.y - mouse.y;
          const dst = Math.sqrt(dx*dx + dy*dy);
          if (dst < MOUSE_MAX) {
            const alpha = (1 - dst / MOUSE_MAX) * 0.45;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(${a.rgb},${alpha})`;
            ctx.lineWidth   = 0.7;
            ctx.stroke();
          }
        }
      }

      /* ── 6. Draw nodes ── */
      nodes.forEach(n => {
        const pulse = 0.55 + 0.25 * Math.sin(n.phase);

        // glow halo
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 5);
        grad.addColorStop(0,   `rgba(${n.rgb},${pulse * 0.18})`);
        grad.addColorStop(1,   `rgba(${n.rgb},0)`);
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 5, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // core
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.rgb},${pulse})`;
        ctx.fill();
      });

      /* ── 7. Mouse cursor halo ── */
      if (mouse.active) {
        const halo = ctx.createRadialGradient(
          mouse.x, mouse.y, 0,
          mouse.x, mouse.y, 80
        );
        halo.addColorStop(0,   "rgba(39,174,96,0.07)");
        halo.addColorStop(0.5, "rgba(39,174,96,0.02)");
        halo.addColorStop(1,   "transparent");
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, W, H);

        // cursor ring
        const ringR = 18 + 3 * Math.sin(t * 0.06);
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(39,174,96,0.35)";
        ctx.lineWidth   = 0.8;
        ctx.stroke();

        // inner dot
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(39,174,96,0.7)";
        ctx.fill();
      }

      /* ── 8. Bottom sine ribbon ── */
      const baseY = H - 1;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const y = baseY - 4 * Math.sin(x * 0.016 + t * 0.022);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(39,174,96,${0.3 + 0.1 * Math.sin(t * 0.03)})`;
      ctx.lineWidth   = 1;
      ctx.stroke();

      // second ribbon
      ctx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const y = baseY - 8 - 3 * Math.sin(x * 0.011 + t * 0.015 + 2);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(74,143,212,${0.14 + 0.06 * Math.sin(t * 0.025 + 1)})`;
      ctx.lineWidth   = 0.6;
      ctx.stroke();

      rafRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize",      resize);
      window.removeEventListener("mousemove",   onMove);
      window.removeEventListener("touchmove",   onMove);
      window.removeEventListener("mouseleave",  onLeave);
      window.removeEventListener("click",       onClick);
    };
  }, []);

  return (
    <>
      <style>{`
        .amb-wrap {
          position: fixed; inset: 0;
          z-index: 0; pointer-events: none; overflow: hidden;
        }
        .amb-canvas { width: 100%; height: 100%; display: block; }
      `}</style>
      <div className="amb-wrap" aria-hidden="true">
        <canvas ref={canvasRef} className="amb-canvas" />
      </div>
    </>
  );
}