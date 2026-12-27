(() => {
  const canvas = document.getElementById("gravity-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const presetBtns = document.querySelectorAll("[data-preset]");
  const spawnBtns = document.querySelectorAll("[data-spawn]");
  const trailsBtn = document.getElementById("lab-trails-btn");
  const pauseBtn = document.getElementById("lab-pause-btn");
  const clearBtn = document.getElementById("lab-clear-btn");
  const gSlider = document.getElementById("lab-g");
  const gVal = document.getElementById("lab-g-val");
  const speedSlider = document.getElementById("lab-speed");
  const speedVal = document.getElementById("lab-speed-val");
  const spawnLabel = document.getElementById("lab-spawn-label");
  const hudCount = document.getElementById("lab-hud-count");

  let width = 800;
  let height = 460;
  let dpr = 1;
  let gravityScale = 1;
  let timeScale = 1;
  let showTrails = true;
  let paused = false;
  let spawnKind = "planet";

  const bodies = [];
  const bgStars = Array.from({ length: 140 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.5 + Math.random() * 1.2
  }));

  const SPAWN_PROFILES = {
    moon: { mass: 4, radius: 4, color: "#cbd5e1" },
    planet: { mass: 26, radius: 8, color: "#38bdf8" },
    star: { mass: 420, radius: 17, color: "#fbbf24", glow: true },
    blackhole: { mass: 950, radius: 15, color: "#000000", isBlackHole: true }
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || 800;
    height = canvas.clientHeight || 460;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function addBody(opts) {
    bodies.push({
      x: opts.x,
      y: opts.y,
      vx: opts.vx || 0,
      vy: opts.vy || 0,
      mass: opts.mass,
      radius: opts.radius,
      color: opts.color,
      glow: Boolean(opts.glow),
      isBlackHole: Boolean(opts.isBlackHole),
      trail: []
    });
  }

  function loadPreset(name) {
    bodies.length = 0;
    const cx = width / 2;
    const cy = height / 2;

    if (name === "solar") {
      addBody({ x: cx, y: cy, vx: 0, vy: 0, mass: 900, radius: 20, color: "#fbbf24", glow: true });
      const planets = [
        { r: 72, size: 5, mass: 8, color: "#d1d5db" },
        { r: 124, size: 8, mass: 24, color: "#38bdf8" },
        { r: 176, size: 7, mass: 16, color: "#fb7185" },
        { r: 230, size: 12, mass: 54, color: "#f59e0b" }
      ];
      planets.forEach((p, idx) => {
        const a = idx * 1.4;
        const speed = Math.sqrt((900 * 0.65) / p.r);
        addBody({
          x: cx + Math.cos(a) * p.r,
          y: cy + Math.sin(a) * p.r,
          vx: -Math.sin(a) * speed,
          vy: Math.cos(a) * speed,
          mass: p.mass,
          radius: p.size,
          color: p.color
        });
      });
    } else if (name === "binary") {
      addBody({ x: cx - 64, y: cy, vx: 0, vy: -1.45, mass: 560, radius: 16, color: "#fbbf24", glow: true });
      addBody({ x: cx + 64, y: cy, vx: 0, vy: 1.45, mass: 560, radius: 16, color: "#60a5fa", glow: true });
      addBody({ x: cx, y: cy - 195, vx: 1.9, vy: 0, mass: 18, radius: 7, color: "#38bdf8" });
      addBody({ x: cx, y: cy + 235, vx: -1.7, vy: 0, mass: 22, radius: 8, color: "#c4b5fd" });
    } else if (name === "blackhole") {
      addBody({ x: cx, y: cy, vx: 0, vy: 0, mass: 1350, radius: 18, color: "#000000", isBlackHole: true });
      for (let i = 0; i < 16; i++) {
        const r = 75 + (i % 6) * 26;
        const a = (i / 16) * Math.PI * 2;
        const speed = Math.sqrt((1350 * 0.65) / r);
        addBody({
          x: cx + Math.cos(a) * r,
          y: cy + Math.sin(a) * r,
          vx: -Math.sin(a) * speed,
          vy: Math.cos(a) * speed,
          mass: 5,
          radius: 4,
          color: i % 2 === 0 ? "#38bdf8" : "#f472b6"
        });
      }
    } else if (name === "threebody") {
      const r = 105;
      const colors = ["#fbbf24", "#38bdf8", "#a78bfa"];
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        addBody({
          x: cx + Math.cos(a) * r,
          y: cy + Math.sin(a) * r,
          vx: -Math.sin(a) * 1.15,
          vy: Math.cos(a) * 1.15,
          mass: 420,
          radius: 14,
          color: colors[i],
          glow: true
        });
      }
    }
  }

  let dragStart = null;
  let dragCurr = null;

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    dragStart = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    dragCurr = { ...dragStart };
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragStart) return;
    const rect = canvas.getBoundingClientRect();
    dragCurr = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  });
  window.addEventListener("pointerup", () => {
    if (!dragStart || !dragCurr) return;
    const profile = SPAWN_PROFILES[spawnKind];
    addBody({
      x: dragStart.x,
      y: dragStart.y,
      vx: (dragCurr.x - dragStart.x) * 0.032,
      vy: (dragCurr.y - dragStart.y) * 0.032,
      ...profile
    });
    dragStart = null;
    dragCurr = null;
  });

  function stepPhysics(dt) {
    const G = 0.65 * gravityScale;
    const step = dt * 60 * timeScale;

    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        const b = bodies[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);

        if (dist < (a.radius + b.radius) * 0.85) {
          const big = a.mass >= b.mass ? a : b;
          const small = a.mass >= b.mass ? b : a;
          const totalMass = big.mass + small.mass;
          big.vx = (big.vx * big.mass + small.vx * small.mass) / totalMass;
          big.vy = (big.vy * big.mass + small.vy * small.mass) / totalMass;
          big.mass = totalMass;
          if (!big.isBlackHole) {
            big.radius = Math.min(28, Math.pow(Math.pow(big.radius, 3) + Math.pow(small.radius, 3) * 0.35, 1 / 3));
          }
          bodies.splice(bodies.indexOf(small), 1);
          if (a === small) { i--; break; }
          j--;
          continue;
        }

        const safeDistSq = Math.max(120, dx * dx + dy * dy);
        const f = (G * step) / safeDistSq;
        const nx = dx / Math.max(1, dist);
        const ny = dy / Math.max(1, dist);
        a.vx += nx * f * b.mass;
        a.vy += ny * f * b.mass;
        b.vx -= nx * f * a.mass;
        b.vy -= ny * f * a.mass;
      }
    }

    bodies.forEach((b) => {
      b.x += b.vx * step;
      b.y += b.vy * step;
      if (showTrails) {
        b.trail.push([b.x, b.y]);
        if (b.trail.length > 65) b.trail.shift();
      } else if (b.trail.length) {
        b.trail.length = 0;
      }
    });
  }

  function render() {
    ctx.fillStyle = "#030612";
    ctx.fillRect(0, 0, width, height);

    bgStars.forEach((s) => {
      ctx.fillStyle = "rgba(226, 232, 240, 0.45)";
      ctx.fillRect(s.x * width, s.y * height, s.r, s.r);
    });

    bodies.forEach((b) => {
      if (showTrails && b.trail.length > 1) {
        ctx.strokeStyle = b.isBlackHole ? "rgba(167, 139, 250, 0.45)" : `${b.color}66`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        b.trail.forEach(([tx, ty], i) => (i === 0 ? ctx.moveTo(tx, ty) : ctx.lineTo(tx, ty)));
        ctx.stroke();
      }

      if (b.glow || b.isBlackHole) {
        const g = ctx.createRadialGradient(b.x, b.y, b.radius * 0.4, b.x, b.y, b.radius * 2.8);
        g.addColorStop(0, b.isBlackHole ? "rgba(167, 139, 250, 0.8)" : `${b.color}99`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      if (b.isBlackHole) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });

    if (dragStart && dragCurr) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(dragStart.x, dragStart.y);
      ctx.lineTo(dragCurr.x, dragCurr.y);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = SPAWN_PROFILES[spawnKind].color;
      ctx.beginPath();
      ctx.arc(dragStart.x, dragStart.y, SPAWN_PROFILES[spawnKind].radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (hudCount) hudCount.innerHTML = `BODIES: <strong>${bodies.length}</strong>`;
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      loadPreset(btn.dataset.preset);
    });
  });

  spawnBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      spawnKind = btn.dataset.spawn;
      spawnBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      if (spawnLabel) spawnLabel.textContent = spawnKind.toUpperCase();
    });
  });

  trailsBtn?.addEventListener("click", () => {
    showTrails = !showTrails;
    trailsBtn.classList.toggle("is-active", showTrails);
    trailsBtn.setAttribute("aria-pressed", String(showTrails));
    trailsBtn.textContent = `TRAILS: ${showTrails ? "ON" : "OFF"}`;
  });

  pauseBtn?.addEventListener("click", () => {
    paused = !paused;
    pauseBtn.classList.toggle("is-active", paused);
    pauseBtn.setAttribute("aria-pressed", String(paused));
    pauseBtn.textContent = paused ? "RESUME" : "PAUSE";
  });

  clearBtn?.addEventListener("click", () => { bodies.length = 0; });

  gSlider?.addEventListener("input", () => {
    gravityScale = Number(gSlider.value);
    if (gVal) gVal.textContent = `${gravityScale.toFixed(1)}×`;
  });
  speedSlider?.addEventListener("input", () => {
    timeScale = Number(speedSlider.value);
    if (speedVal) speedVal.textContent = `${timeScale.toFixed(1)}×`;
  });

  let prev = performance.now();
  function frame(now) {
    const dt = Math.min(0.035, (now - prev) / 1000);
    prev = now;
    if (!paused) stepPhysics(dt);
    render();
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  resize();
  loadPreset("solar");
  requestAnimationFrame(frame);
})();
