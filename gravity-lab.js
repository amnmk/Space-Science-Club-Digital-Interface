(() => {
  /* =========================================================================
     0. SIMULATION TAB SWITCHING
     ========================================================================= */
  const tabBtns = document.querySelectorAll("[data-sim-tab]");
  const panels = {
    gravity: document.getElementById("panel-gravity"),
    transit: document.getElementById("panel-transit"),
    escape: document.getElementById("panel-escape"),
    moon: document.getElementById("panel-moon"),
    lensing: document.getElementById("panel-lensing"),
    rocketry: document.getElementById("panel-rocketry")
  };
  let activeTab = "gravity";
  const resizeCallbacks = {};

  const tabOrder = Array.from(tabBtns).map((b) => b.dataset.simTab);
  const simCountChip = document.getElementById("sim-count-chip");

  function selectSimTab(next) {
    if (!panels[next]) return;
    activeTab = next;
    const idx = Math.max(0, tabOrder.indexOf(next));
    tabBtns.forEach((b) => {
      const isOn = b.dataset.simTab === next;
      b.classList.toggle("is-active", isOn);
      b.setAttribute("aria-selected", String(isOn));
      const pill = b.querySelector(".launcher-action-pill");
      if (pill) pill.textContent = isOn ? "Open now" : "Open Sim →";
    });
    if (simCountChip) simCountChip.textContent = `SIM ${idx + 1} / ${tabOrder.length}`;
    Object.entries(panels).forEach(([key, panel]) => {
      if (panel) panel.hidden = key !== next;
    });
    requestAnimationFrame(() => {
      if (resizeCallbacks[next]) resizeCallbacks[next]();
    });
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => selectSimTab(btn.dataset.simTab));
  });
  document.getElementById("sim-prev-btn")?.addEventListener("click", () => {
    const idx = Math.max(0, tabOrder.indexOf(activeTab));
    selectSimTab(tabOrder[(idx - 1 + tabOrder.length) % tabOrder.length]);
  });
  document.getElementById("sim-next-btn")?.addEventListener("click", () => {
    const idx = Math.max(0, tabOrder.indexOf(activeTab));
    selectSimTab(tabOrder[(idx + 1) % tabOrder.length]);
  });
  try {
    const reqSim = new URLSearchParams(window.location.search).get("sim");
    if (reqSim && panels[reqSim]) {
      activeTab = reqSim;
      requestAnimationFrame(() => selectSimTab(reqSim));
    }
  } catch {}

  /* =========================================================================
     1. N-BODY GRAVITY SANDBOX (6 PRESETS + LIVE PHYSICS EXPLAINER)
     ========================================================================= */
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
    const insightText = document.getElementById("gravity-insight-text");
    const eventText = document.getElementById("gravity-event-text");

    let width = 800;
    let height = 460;
    let dpr = 1;
    let gravityScale = 1;
    let timeScale = 1;
    let showTrails = true;
    let paused = false;
    let spawnKind = "planet";

    const PRESET_NOTES = {
      solar: "Each planet starts near circular orbit speed v = √(GM/r). Gravity pulls it inward while sideways speed keeps it missing the star—creating a stable closed orbit.",
      binary: "Two equal-mass stars orbit their shared center of mass (barycenter) halfway between them. Outer planets can orbit both stars together in a circumbinary path.",
      blackhole: "The intense central mass creates tight, fast inner orbits (Kepler’s laws: closer objects orbit much faster). Watch how nearby particles whip around faster than outer ones.",
      threebody: "Unlike 2-body orbits, three equal-mass stars have no simple general formula. Tiny changes in position or speed snowball over time—classic gravitational chaos.",
      figure8: "A rare, precisely balanced 3-body choreography discovered mathematically: all three equal-mass stars chase each other along one closed figure-eight loop.",
      slingshot: "A lightweight probe skims closely behind a moving giant planet. Gravity bends its path and borrows a tiny fraction of the planet’s momentum—just like Voyager and Europa Clipper!"
    };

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

    function setEvent(msg) {
      if (eventText) eventText.textContent = msg;
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 800;
      height = canvas.clientHeight || 460;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCallbacks.gravity = resize;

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

      if (insightText && PRESET_NOTES[name]) {
        insightText.textContent = PRESET_NOTES[name];
      }

      if (name === "solar") {
        addBody({ x: cx, y: cy, vx: 0, vy: 0, mass: 900, radius: 20, color: "#fbbf24", glow: true });
        const planets = [
          { r: 72, size: 5, mass: 8, color: "#d1d5db" },
          { r: 124, size: 8, mass: 24, color: "#38bdf8" },
          { r: 176, size: 7, mass: 16, color: "#fb7185" },
          { r: 225, size: 12, mass: 54, color: "#f59e0b" }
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
        setEvent("Try lowering Gravity (G) to 0.5× and watch outer planets drift into wide ellipses.");
      } else if (name === "binary") {
        addBody({ x: cx - 64, y: cy, vx: 0, vy: -1.45, mass: 560, radius: 16, color: "#fbbf24", glow: true });
        addBody({ x: cx + 64, y: cy, vx: 0, vy: 1.45, mass: 560, radius: 16, color: "#60a5fa", glow: true });
        addBody({ x: cx, y: cy - 190, vx: 1.92, vy: 0, mass: 18, radius: 7, color: "#38bdf8" });
        addBody({ x: cx, y: cy + 215, vx: -1.78, vy: 0, mass: 22, radius: 8, color: "#c4b5fd" });
        setEvent("Notice both stars swing equally around the empty center point—their shared barycenter.");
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
        setEvent("Inner particles orbit much faster because gravitational force grows as 1 / r².");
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
        setEvent("Wait a few seconds or spawn a tiny moon—chaos quickly scrambles the symmetry.");
      } else if (name === "figure8") {
        const scale = Math.min(width, height) * 0.25;
        const G = 0.65;
        const m = 420;
        const vScale = Math.sqrt((G * m) / scale);
        const x1 = 0.97000436 * scale;
        const y1 = -0.24308753 * scale;
        const vx3 = -0.93240737 * vScale;
        const vy3 = -0.86473146 * vScale;
        addBody({ x: cx + x1, y: cy + y1, vx: -vx3 / 2, vy: -vy3 / 2, mass: m, radius: 11, color: "#fbbf24", glow: true });
        addBody({ x: cx - x1, y: cy - y1, vx: -vx3 / 2, vy: -vy3 / 2, mass: m, radius: 11, color: "#38bdf8", glow: true });
        addBody({ x: cx, y: cy, vx: vx3, vy: vy3, mass: m, radius: 11, color: "#f472b6", glow: true });
        setEvent("Keep G at 1.0× to watch the balanced figure-8 loop—nudge G to break the symmetry!");
      } else if (name === "slingshot") {
        addBody({ x: cx - 30, y: cy - 10, vx: 0.72, vy: 0, mass: 780, radius: 22, color: "#e8b94f", glow: true });
        addBody({ x: cx - 220, y: cy + 122, vx: 2.35, vy: -0.92, mass: 4, radius: 5.5, color: "#7dd3fc" });
        addBody({ x: cx - 245, y: cy + 148, vx: 2.25, vy: -0.82, mass: 4, radius: 4.5, color: "#f3d792" });
        setEvent("Watch the blue probe bend tightly behind the moving giant planet and sling outward faster!");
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
      const vx = (dragCurr.x - dragStart.x) * 0.032;
      const vy = (dragCurr.y - dragStart.y) * 0.032;
      const speed = Math.hypot(vx, vy);
      addBody({ x: dragStart.x, y: dragStart.y, vx, vy, ...profile });
      setEvent(
        `Launched a ${spawnKind} at speed ${speed.toFixed(2)}. ${
          speed < 0.8 ? "Low sideways speed curves steeply toward nearby massive bodies." :
          speed > 3.2 ? "High speed may overcome local gravity and escape the screen." :
          "Moderate sideways speed helps bend the path into an orbit."
        }`
      );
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
            setEvent(
              `Collision! Combined mass is now ${Math.round(totalMass)} — momentum (m × v) was conserved in the merger.`
            );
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
          if (b.trail.length > 75) b.trail.shift();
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

    clearBtn?.addEventListener("click", () => {
      bodies.length = 0;
      setEvent("Canvas cleared. Pick a preset above or drag anywhere to build your own system.");
    });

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
      if (activeTab === "gravity") {
        if (!paused) stepPhysics(dt);
        render();
      }
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    loadPreset("solar");
    requestAnimationFrame(frame);
  })();

  /* =========================================================================
     2. EXOPLANET TRANSIT LIGHT-CURVE SIMULATOR
     ========================================================================= */
  (() => {
    const canvas = document.getElementById("transit-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const radiusSlider = document.getElementById("transit-radius");
    const orbitSlider = document.getElementById("transit-orbit");
    const tiltSlider = document.getElementById("transit-tilt");
    const radiusVal = document.getElementById("transit-radius-val");
    const orbitVal = document.getElementById("transit-orbit-val");
    const tiltVal = document.getElementById("transit-tilt-val");
    const depthVal = document.getElementById("transit-depth-val");
    const periodVal = document.getElementById("transit-period-val");
    const ratioVal = document.getElementById("transit-ratio-val");
    const detectVal = document.getElementById("transit-detect-val");
    const insightText = document.getElementById("transit-insight-text");
    const hudStatus = document.getElementById("transit-hud-status");
    const pauseBtn = document.getElementById("transit-pause-btn");
    const presetBtns = document.querySelectorAll("[data-transit-preset]");

    let width = 800;
    let height = 460;
    let phase = -0.35;
    let paused = false;
    const curve = [];

    const TRANSIT_PRESETS = {
      earth: { r: 0.9, orbit: 1.0, tilt: 0 },
      jupiter: { r: 2.1, orbit: 0.6, tilt: 4 },
      super: { r: 1.4, orbit: 1.2, tilt: 8 },
      grazing: { r: 1.2, orbit: 1.0, tilt: 28 }
    };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 800;
      height = canvas.clientHeight || 460;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCallbacks.transit = resize;

    function getParams() {
      const rpFactor = Number(radiusSlider?.value || 1);
      const orbitAU = Number(orbitSlider?.value || 1);
      const tiltDeg = Number(tiltSlider?.value || 0);
      const starR = Math.min(width * 0.14, height * 0.19);
      const planetR = starR * (0.1 + rpFactor * 0.085);
      const periodSec = 2.6 + Math.pow(orbitAU, 1.5) * 1.4;
      const ratio = planetR / starR;
      const maxDepthPct = ratio * ratio * 100;
      return { rpFactor, orbitAU, tiltDeg, starR, planetR, periodSec, ratio, maxDepthPct };
    }

    function circleOverlapArea(r1, r2, d) {
      if (d >= r1 + r2) return 0;
      if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) ** 2;
      const a1 = r1 * r1 * Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1));
      const a2 = r2 * r2 * Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2));
      const root = 0.5 * Math.sqrt(Math.max(0, (-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2)));
      return a1 + a2 - root;
    }

    function syncReadouts(p) {
      if (radiusVal) radiusVal.textContent = `${p.rpFactor.toFixed(1)}× Earth`;
      if (orbitVal) orbitVal.textContent = `${p.orbitAU.toFixed(1)} AU`;
      if (tiltVal) tiltVal.textContent = `${p.tiltDeg}°`;
      if (ratioVal) ratioVal.textContent = `${p.ratio.toFixed(2)}×`;
      if (periodVal) periodVal.textContent = `${p.periodSec.toFixed(1)} s`;

      const yOffset = Math.sin((p.tiltDeg * Math.PI) / 180) * p.starR * 2.5;
      const overlap = circleOverlapArea(p.starR, p.planetR, Math.abs(yOffset));
      const effectiveDepth = (overlap / (Math.PI * p.starR * p.starR)) * 100;
      if (depthVal) depthVal.textContent = `${effectiveDepth.toFixed(2)}%`;

      let signal = "CLEAR DIP";
      let why = `Because light blocked scales with area (Rp / R*)², a ${p.rpFactor.toFixed(1)}× larger planet blocks ${effectiveDepth.toFixed(2)}% of starlight each orbit.`;
      if (effectiveDepth < 0.05) {
        signal = "MISSED";
        why = `At ${p.tiltDeg}° tilt, the planet passes completely above or below the star from our viewpoint—no transit dip appears! That’s why missions like TESS only detect aligned systems.`;
      } else if (yOffset > p.starR - p.planetR * 0.4) {
        signal = "GRAZING";
        why = `Because of the ${p.tiltDeg}° viewing tilt, only part of the planet overlaps the star’s disc, creating a shallow V-shaped dip instead of a flat-bottomed U-shaped dip.`;
      } else if (p.orbitAU < 0.75) {
        signal = "FAST GIANT";
        why = `A close-in orbit (${p.orbitAU.toFixed(1)} AU) makes transits happen frequently—just like “Hot Jupiters” that Kepler and TESS spot most easily.`;
      }
      if (detectVal) detectVal.textContent = signal;
      if (insightText) insightText.textContent = why;
    }

    function applyPreset(name) {
      const pre = TRANSIT_PRESETS[name];
      if (!pre) return;
      if (radiusSlider) radiusSlider.value = String(pre.r);
      if (orbitSlider) orbitSlider.value = String(pre.orbit);
      if (tiltSlider) tiltSlider.value = String(pre.tilt);
      curve.length = 0;
      syncReadouts(getParams());
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        applyPreset(btn.dataset.transitPreset);
      });
    });

    [radiusSlider, orbitSlider, tiltSlider].forEach((el) => {
      el?.addEventListener("input", () => {
        presetBtns.forEach((b) => b.classList.remove("is-active"));
        syncReadouts(getParams());
      });
    });

    pauseBtn?.addEventListener("click", () => {
      paused = !paused;
      pauseBtn.classList.toggle("is-active", paused);
      pauseBtn.setAttribute("aria-pressed", String(paused));
      pauseBtn.textContent = paused ? "RESUME" : "PAUSE";
    });

    let prev = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      if (activeTab === "transit") {
        const p = getParams();
        if (!paused) {
          phase = (phase + dt / p.periodSec) % 1;
        }

        const cx = width * 0.5;
        const starY = height * 0.34;
        const orbitRx = width * (0.28 + p.orbitAU * 0.08);
        const angle = (phase - 0.25) * Math.PI * 2;
        const inFront = Math.cos(angle) > 0;
        const px = cx + Math.sin(angle) * orbitRx;
        const tiltY = Math.sin((p.tiltDeg * Math.PI) / 180) * p.starR * 2.5;
        const py = starY + Math.cos(angle) * tiltY;

        let flux = 1;
        if (inFront) {
          const dist = Math.hypot(px - cx, py - starY);
          const blocked = circleOverlapArea(p.starR, p.planetR, dist);
          flux = 1 - blocked / (Math.PI * p.starR * p.starR);
        }
        if (!paused) {
          const noise = (Math.random() - 0.5) * 0.0018;
          curve.push(Math.max(0.75, Math.min(1.01, flux + noise)));
          if (curve.length > 260) curve.shift();
        }

        ctx.fillStyle = "#030612";
        ctx.fillRect(0, 0, width, height);

        // Orbit guide line
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.ellipse(cx, starY, orbitRx, Math.max(4, Math.abs(tiltY)), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const drawPlanet = () => {
          ctx.fillStyle = inFront ? "#081020" : "#38bdf8";
          ctx.beginPath();
          ctx.arc(px, py, p.planetR, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = inFront ? "rgba(125, 211, 252, 0.72)" : "rgba(224, 242, 254, 0.5)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        };

        if (!inFront) drawPlanet();

        // Host star with limb glow
        const sg = ctx.createRadialGradient(cx, starY, p.starR * 0.2, cx, starY, p.starR * 1.9);
        sg.addColorStop(0, "#fff7df");
        sg.addColorStop(0.45, "#f3c76b");
        sg.addColorStop(0.6, "rgba(232, 185, 79, 0.35)");
        sg.addColorStop(1, "transparent");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(cx, starY, p.starR * 1.9, 0, Math.PI * 2);
        ctx.fill();

        const coreG = ctx.createRadialGradient(cx - p.starR * 0.16, starY - p.starR * 0.16, 4, cx, starY, p.starR);
        coreG.addColorStop(0, "#fffdf5");
        coreG.addColorStop(0.75, "#f3d078");
        coreG.addColorStop(1, "#c78823");
        ctx.fillStyle = coreG;
        ctx.beginPath();
        ctx.arc(cx, starY, p.starR, 0, Math.PI * 2);
        ctx.fill();

        if (inFront) drawPlanet();

        // Bottom live brightness light-curve graph
        const gx = 48;
        const gy = height * 0.65;
        const gw = width - 72;
        const gh = height * 0.27;
        ctx.fillStyle = "rgba(11, 16, 28, 0.85)";
        ctx.fillRect(gx, gy, gw, gh);
        ctx.strokeStyle = "rgba(232, 185, 79, 0.22)";
        ctx.lineWidth = 1;
        ctx.strokeRect(gx, gy, gw, gh);

        ctx.fillStyle = "#b0a898";
        ctx.font = "600 10px 'DM Mono', monospace";
        ctx.fillText("BRIGHTNESS (100% = UNBLOCKED)", gx + 10, gy + 16);
        const minFlux = 0.86;

        // Baseline 100% line
        const baseY = gy + 28;
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(gx, baseY);
        ctx.lineTo(gx + gw, baseY);
        ctx.stroke();
        ctx.setLineDash([]);

        if (curve.length > 1) {
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          curve.forEach((f, i) => {
            const x = gx + (i / 259) * gw;
            const norm = Math.max(0, Math.min(1, (1 - f) / (1 - minFlux)));
            const y = baseY + norm * (gh - 42);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
        }

        const pctNow = (flux * 100).toFixed(2);
        if (hudStatus) {
          hudStatus.innerHTML = flux < 0.998
            ? `TRANSIT: <strong style="color:#7dd3fc">DIMMING (${pctNow}%)</strong>`
            : `BRIGHTNESS: <strong>${pctNow}%</strong>`;
        }
      }
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    syncReadouts(getParams());
    requestAnimationFrame(frame);
  })();

  /* =========================================================================
     3. ESCAPE VELOCITY & ROCKET LAUNCH SIMULATOR
     ========================================================================= */
  (() => {
    const canvas = document.getElementById("escape-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const worldBtns = document.querySelectorAll("[data-world]");
    const launchBtn = document.getElementById("escape-launch-btn");
    const launchCta = document.getElementById("escape-launch-cta");
    const resetBtn = document.getElementById("escape-reset-btn");
    const speedSlider = document.getElementById("escape-speed");
    const angleSlider = document.getElementById("escape-angle");
    const speedVal = document.getElementById("escape-speed-val");
    const speedReadout = document.getElementById("escape-speed-readout");
    const angleVal = document.getElementById("escape-angle-val");
    const vOrbitVal = document.getElementById("escape-vorbit-val");
    const vEscapeVal = document.getElementById("escape-vescape-val");
    const fateVal = document.getElementById("escape-fate-val");
    const insightText = document.getElementById("escape-insight-text");
    const hudWorld = document.getElementById("escape-hud-world");
    const statusChip = document.getElementById("escape-status-chip");

    const WORLDS = {
      moon: { name: "Moon", color: "#cbd5e1", vOrbit: 1.68, vEscape: 2.38, maxSpeed: 8 },
      mars: { name: "Mars", color: "#d7775e", vOrbit: 3.55, vEscape: 5.03, maxSpeed: 12 },
      earth: { name: "Earth", color: "#4b9bca", vOrbit: 7.91, vEscape: 11.19, maxSpeed: 20 },
      jupiter: { name: "Jupiter", color: "#cf9c78", vOrbit: 42.1, vEscape: 59.5, maxSpeed: 72 }
    };

    let width = 800;
    let height = 460;
    let worldKey = "earth";
    let rocket = null;
    let trail = [];
    let outcome = "READY ON PAD";

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 800;
      height = canvas.clientHeight || 460;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCallbacks.escape = resize;

    function getWorld() {
      return WORLDS[worldKey];
    }

    function predictFate(speed, angleDeg, w) {
      if (speed >= w.vEscape) {
        return {
          label: "ESCAPE!",
          chipClass: "is-escape",
          why: `At ${speed.toFixed(1)} km/s from ${w.name}, your rocket exceeds escape velocity (${w.vEscape.toFixed(1)} km/s = √2 × v₀). Gravity slows it down, but never enough to pull it back.`
        };
      }
      if (speed >= w.vOrbit * 0.94 && angleDeg <= 22) {
        return {
          label: "ORBIT",
          chipClass: "",
          why: `At ${speed.toFixed(1)} km/s (${angleDeg}° angle), your speed beats or matches circular orbit speed (${w.vOrbit.toFixed(1)} km/s) while staying under escape velocity (${w.vEscape.toFixed(1)} km/s)—so gravity curves you into a bound orbit.`
        };
      }
      return {
        label: "FALL BACK",
        chipClass: "is-crash",
        why: angleDeg > 22
          ? `A steep ${angleDeg}° launch climbs high, then falls back because rockets need sideways (horizontal) velocity near ${w.vOrbit.toFixed(1)} km/s to miss the planet’s curve.`
          : `At ${speed.toFixed(1)} km/s, you’re below ${w.name}’s circular orbit speed (${w.vOrbit.toFixed(1)} km/s), so gravity bends the arc back down to the surface.`
      };
    }

    function updateReadouts() {
      const w = getWorld();
      const speed = Number(speedSlider?.value || w.vOrbit);
      const angle = Number(angleSlider?.value || 10);
      const pred = predictFate(speed, angle, w);

      if (speedVal) speedVal.textContent = `${speed.toFixed(1)} km/s`;
      if (speedReadout) speedReadout.textContent = `${speed.toFixed(1)} km/s`;
      if (angleVal) angleVal.textContent = `${angle}°`;
      if (vOrbitVal) vOrbitVal.textContent = `${w.vOrbit.toFixed(1)} km/s`;
      if (vEscapeVal) vEscapeVal.textContent = `${w.vEscape.toFixed(1)} km/s`;
      if (fateVal) fateVal.textContent = pred.label;
      if (insightText) insightText.textContent = pred.why;
      if (hudWorld) hudWorld.innerHTML = `LAUNCHING FROM: <strong>${w.name.toUpperCase()}</strong>`;

      if (statusChip && !rocket) {
        statusChip.textContent = outcome;
        statusChip.className = "sim-status-chip";
      }
    }

    function resetLaunch() {
      rocket = null;
      trail = [];
      outcome = "READY ON PAD";
      updateReadouts();
    }

    function launch() {
      const w = getWorld();
      const speed = Number(speedSlider?.value || w.vOrbit);
      const angleDeg = Number(angleSlider?.value || 10);
      const rad = (angleDeg * Math.PI) / 180;
      const planetR = Math.min(width, height) * 0.14;
      const startR = planetR + 10;

      // Normalized simulation where circular orbit speed at startR is 1.0
      const ratio = speed / w.vOrbit;
      const vSim = ratio * 2.15;
      rocket = {
        x: 0,
        y: -startR,
        vx: Math.cos(rad) * vSim,
        vy: -Math.sin(rad) * vSim,
        mu: 2.15 * 2.15 * startR,
        planetR,
        done: false
      };
      trail = [[rocket.x, rocket.y]];
      outcome = "IN FLIGHT";
      if (statusChip) {
        statusChip.textContent = "IN FLIGHT";
        statusChip.className = "sim-status-chip";
      }
    }

    worldBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        worldKey = btn.dataset.world;
        worldBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        const w = getWorld();
        if (speedSlider) {
          speedSlider.max = String(w.maxSpeed);
          speedSlider.step = w.maxSpeed <= 12 ? "0.1" : "0.2";
          speedSlider.value = String((w.vOrbit * 1.06).toFixed(1));
        }
        resetLaunch();
      });
    });

    [speedSlider, angleSlider].forEach((el) => el?.addEventListener("input", updateReadouts));
    launchBtn?.addEventListener("click", launch);
    launchCta?.addEventListener("click", launch);
    resetBtn?.addEventListener("click", resetLaunch);

    let prev = performance.now();
    function frame(now) {
      const dt = Math.min(0.035, (now - prev) / 1000);
      prev = now;

      if (activeTab === "escape") {
        const cx = width * 0.5;
        const cy = height * 0.54;
        const planetR = Math.min(width, height) * 0.14;
        const w = getWorld();

        if (rocket && !rocket.done) {
          const steps = 4;
          const h = (dt * 42) / steps;
          for (let s = 0; s < steps; s++) {
            const r = Math.hypot(rocket.x, rocket.y);
            if (r <= rocket.planetR + 2) {
              rocket.done = true;
              outcome = "IMPACT · BELOW ORBIT";
              if (statusChip) {
                statusChip.textContent = outcome;
                statusChip.className = "sim-status-chip is-crash";
              }
              break;
            }
            if (r > Math.max(width, height) * 0.72) {
              rocket.done = true;
              outcome = "ESCAPED INTO DEEP SPACE!";
              if (statusChip) {
                statusChip.textContent = outcome;
                statusChip.className = "sim-status-chip is-escape";
              }
              break;
            }
            const acc = -rocket.mu / (r * r * r);
            rocket.vx += rocket.x * acc * h;
            rocket.vy += rocket.y * acc * h;
            rocket.x += rocket.vx * h;
            rocket.y += rocket.vy * h;
          }
          trail.push([rocket.x, rocket.y]);
          if (trail.length > 360) trail.shift();
          if (!rocket.done && trail.length > 260 && statusChip) {
            statusChip.textContent = "STABLE ORBIT ACHIEVED ✓";
            statusChip.className = "sim-status-chip";
          }
        }

        ctx.fillStyle = "#030612";
        ctx.fillRect(0, 0, width, height);

        // Reference circular orbit ring
        ctx.strokeStyle = "rgba(232, 185, 79, 0.22)";
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(cx, cy, planetR + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Planet atmosphere + body
        const pg = ctx.createRadialGradient(cx, cy, planetR * 0.4, cx, cy, planetR * 1.45);
        pg.addColorStop(0, `${w.color}44`);
        pg.addColorStop(1, "transparent");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(cx, cy, planetR * 1.45, 0, Math.PI * 2);
        ctx.fill();

        const bodyG = ctx.createRadialGradient(cx - planetR * 0.3, cy - planetR * 0.3, 4, cx, cy, planetR);
        bodyG.addColorStop(0, w.color);
        bodyG.addColorStop(1, "#0c1220");
        ctx.fillStyle = bodyG;
        ctx.beginPath();
        ctx.arc(cx, cy, planetR, 0, Math.PI * 2);
        ctx.fill();

        // Trail & rocket
        if (trail.length > 1) {
          ctx.strokeStyle = "#7dd3fc";
          ctx.lineWidth = 2;
          ctx.beginPath();
          trail.forEach(([tx, ty], i) => (i === 0 ? ctx.moveTo(cx + tx, cy + ty) : ctx.lineTo(cx + tx, cy + ty)));
          ctx.stroke();
        }
        const rx = rocket ? cx + rocket.x : cx;
        const ry = rocket ? cy + rocket.y : cy - (planetR + 10);
        ctx.fillStyle = "#f6f2e8";
        ctx.beginPath();
        ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#e8b94f";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    if (speedSlider) speedSlider.max = String(getWorld().maxSpeed);
    updateReadouts();
    requestAnimationFrame(frame);
  })();

  /* =========================================================================
     4. APOLLO VS. ARTEMIS MOON MISSIONS TRAJECTORY SIMULATOR
     ========================================================================= */
  (() => {
    const canvas = document.getElementById("moon-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const modeBtns = document.querySelectorAll("[data-moon-mode]");
    const phaseBtns = document.querySelectorAll("[data-moon-phase]");
    const labelsBtn = document.getElementById("moon-labels-btn");
    const pauseBtn = document.getElementById("moon-pause-btn");
    const resetBtn = document.getElementById("moon-reset-btn");
    const scrubSlider = document.getElementById("moon-scrub");
    const scrubVal = document.getElementById("moon-scrub-val");
    const speedSlider = document.getElementById("moon-speed");
    const speedVal = document.getElementById("moon-speed-val");
    const statusChip = document.getElementById("moon-status-chip");
    const metricDays = document.getElementById("moon-metric-days");
    const metricCrew = document.getElementById("moon-metric-crew");
    const metricOrbit = document.getElementById("moon-metric-orbit");
    const metricProgress = document.getElementById("moon-metric-progress");
    const insightTitle = document.getElementById("moon-insight-title");
    const insightText = document.getElementById("moon-insight-text");
    const insightCompare = document.getElementById("moon-insight-compare");

    let width = 800;
    let height = 460;
    let mode = "compare";
    let showLabels = true;
    let paused = false;
    let speed = 1;
    let progress = 0; // 0..1 normalized mission timeline

    const stars = Array.from({ length: 120 }, (_, i) => ({
      x: ((i * 73) % 1000) / 1000,
      y: ((i * 197) % 1000) / 1000,
      r: 0.45 + ((i * 29) % 10) * 0.1
    }));

    const PHASES = [
      {
        start: 0,
        chip: "PHASE 1 · PARKING ORBIT",
        title: "1. LAUNCH & PARKING ORBIT",
        why: "Both Saturn V (Apollo) and SLS (Artemis) launch into a low Earth parking orbit first so engineers can verify life-support and navigation systems before aiming at the moving Moon.",
        apollo: "Apollo: Saturn V (3-stage) lifts 140 t to LEO → quick 1.5-orbit checkout.",
        artemis: "Artemis: SLS lifts Orion + ICPS; Earth orbit can also raise apogee for extra checks.",
        compare: "Apollo launched 3 crew in CSM/LM · Artemis launches 4 crew in Orion with larger solar arrays."
      },
      {
        start: 0.14,
        chip: "PHASE 2 · TLI BURN",
        title: "2. TRANS-LUNAR INJECTION (TLI)",
        why: "Firing engines near Earth’s closest point uses the Oberth effect—rocket fuel adds the most orbital energy when you’re already moving fastest, flinging the ship ~384,400 km toward the Moon.",
        apollo: "Apollo: S-IVB third stage burns ~6 min to hit ~10.8 km/s on a free-return path.",
        artemis: "Artemis: ICPS pushes Orion out toward the Moon on an elongated trajectory aimed at L2.",
        compare: "Both burn over ~39,000 km/h—fast enough to climb out of Earth’s gravity well without escaping it."
      },
      {
        start: 0.30,
        chip: "PHASE 3 · LUNAR COAST",
        title: "3. TRANSIT & FREE-RETURN SAFETY",
        why: "Apollo famously flew a figure-8 free-return trajectory: if the main engine failed (like Apollo 13!), the Moon’s gravity automatically slingshotted the crew back toward Earth with no big burn.",
        apollo: "Apollo: ~3-day coast; LM docked to CSM mid-flight (transposition & docking).",
        artemis: "Artemis: ~4–5 day outbound flyby past the Moon to reach the distant halo orbit.",
        compare: "Apollo aimed close to the lunar equator · Artemis aims high to enter a polar halo orbit."
      },
      {
        start: 0.48,
        chip: "PHASE 4 · LUNAR ORBIT",
        title: "4. LLO VS. NEAR-RECTILINEAR HALO ORBIT",
        why: "This is the biggest difference! Apollo parked in a tight circular Low Lunar Orbit (110 km up, fast 2-hour loops). Artemis uses a stretched 7-day NRHO passing close to the Moon’s North Pole and swinging ~70,000 km above the South Pole—keeping constant sunlight and uninterrupted radio contact with Earth!",
        apollo: "Apollo: Big LOI burn drops speed into tight 110 km Low Lunar Orbit (frequent blackouts).",
        artemis: "Artemis: Small powered flyby + NRHO insertion around Lunar Gateway with minimal station-keeping fuel.",
        compare: "LLO is easier for quick single landings · NRHO is built for a reusable space station & South Pole base."
      },
      {
        start: 0.65,
        chip: "PHASE 5 · SURFACE OPS",
        title: "5. DESCENT & SURFACE EXPLORATION",
        why: "Without an atmosphere to slow down with parachutes, lunar landers must use pure rocket thrust (powered descent) to cancel orbital velocity and touch down softly on dusty regolith.",
        apollo: "Apollo: 2 astronauts descended in the tiny Lunar Module to equatorial plains for 1–3 days.",
        artemis: "Artemis: Crew transfers to Starship HLS for South Pole landings near permanently shadowed water ice.",
        compare: "Water ice at the Moon’s South Pole can be split into drinking water, oxygen, and rocket fuel."
      },
      {
        start: 0.80,
        chip: "PHASE 6 · RETURN & REENTRY",
        title: "6. TRANS-EARTH INJECTION & SKIP REENTRY",
        why: "Coming home from the Moon, spacecraft hit Earth’s atmosphere at ~11 km/s—far hotter than returning from the ISS. Orion can perform a ‘skip reentry,’ bouncing off the upper air like a flat stone to bleed off heat and land more precisely.",
        apollo: "Apollo: TEI burn out of LLO → ~3-day trip home → steep single splashdown in the Pacific.",
        artemis: "Artemis: Departs NRHO with a return powered flyby → skip reentry → precise splashdown.",
        compare: "Apollo proved human deep-space flight · Artemis tests sustainable systems for future Mars missions."
      }
    ];

    function updateModeMetrics() {
      if (mode === "apollo") {
        if (metricDays) metricDays.textContent = "8–12 days";
        if (metricCrew) metricCrew.textContent = "3 crew / 2 LM";
        if (metricOrbit) metricOrbit.textContent = "LLO · 110 km";
      } else if (mode === "artemis") {
        if (metricDays) metricDays.textContent = "26–30 days";
        if (metricCrew) metricCrew.textContent = "4 crew / HLS";
        if (metricOrbit) metricOrbit.textContent = "NRHO · 3k–70k km";
      } else {
        if (metricDays) metricDays.textContent = "10 vs 28 days";
        if (metricCrew) metricCrew.textContent = "3 vs 4 crew";
        if (metricOrbit) metricOrbit.textContent = "110 km vs NRHO";
      }
    }

    function getPhase(t) {
      let cur = PHASES[0];
      for (const p of PHASES) {
        if (t >= p.start) cur = p;
      }
      return cur;
    }

    function updateUI() {
      const p = getPhase(progress);
      if (statusChip) statusChip.textContent = p.chip;
      if (insightTitle) insightTitle.textContent = p.title;
      if (insightText) insightText.textContent = p.why;
      if (insightCompare) {
        insightCompare.textContent = mode === "apollo" ? p.apollo : mode === "artemis" ? p.artemis : p.compare;
      }
      const pct = Math.round(progress * 100);
      if (metricProgress) metricProgress.textContent = `${pct}%`;
      if (scrubVal) scrubVal.textContent = `${pct}%`;
      if (scrubSlider && document.activeElement !== scrubSlider) {
        scrubSlider.value = String(pct);
      }
      phaseBtns.forEach((btn) => {
        const start = Number(btn.dataset.moonPhase || 0);
        btn.classList.toggle("is-active", p.start === Math.round(start * 100) / 100 || Math.abs(p.start - start) < 0.05);
      });
    }

    // Geometry helper relative to canvas width/height
    function getLayout() {
      const ex = width * 0.22;
      const ey = height * 0.54;
      const mx = width * 0.75;
      const my = height * 0.48;
      const earthR = Math.min(width, height) * 0.072;
      const moonR = Math.min(width, height) * 0.04;
      return { ex, ey, mx, my, earthR, moonR };
    }

    // Smooth cubic bezier evaluator
    function bezier(p0, p1, p2, p3, u) {
      const inv = 1 - u;
      return [
        inv * inv * inv * p0[0] + 3 * inv * inv * u * p1[0] + 3 * inv * u * u * p2[0] + u * u * u * p3[0],
        inv * inv * inv * p0[1] + 3 * inv * inv * u * p1[1] + 3 * inv * u * u * p2[1] + u * u * u * p3[1]
      ];
    }

    function nrhoPoint(a) {
      const { mx, my } = getLayout();
      const rx = Math.min(width * 0.082, 60);
      const ry = Math.min(height * 0.255, 118);
      const tilt = 0.26;
      const ox = Math.cos(a) * rx;
      const oy = Math.sin(a) * ry - height * 0.04;
      return [
        mx + width * 0.032 + ox * Math.cos(tilt) - oy * Math.sin(tilt),
        my + ox * Math.sin(tilt) + oy * Math.cos(tilt)
      ];
    }

    function sampleApollo(t) {
      const { ex, ey, mx, my, earthR, moonR } = getLayout();
      const leoR = earthR + 18;
      const lloR = moonR + 22;

      const leoStart = Math.PI * 0.85;
      const leoEnd = leoStart + Math.PI * 1.48; // ~2.33*PI -> bottom-right of Earth
      const tliPt = [ex + Math.cos(leoEnd) * leoR, ey + Math.sin(leoEnd) * leoR];

      const lloStart = -Math.PI / 2;
      const lloEnd = lloStart + Math.PI * 3.0; // ends at bottom of Moon (+PI/2)
      const loiPt = [mx + Math.cos(lloStart) * lloR, my + Math.sin(lloStart) * lloR];
      const teiPt = [mx + Math.cos(lloEnd) * lloR, my + Math.sin(lloEnd) * lloR];
      const reentryPt = [ex + Math.cos(-Math.PI * 0.42) * leoR, ey + Math.sin(-Math.PI * 0.42) * leoR];

      if (t < 0.14) {
        const u = t / 0.14;
        const a = leoStart + u * (leoEnd - leoStart);
        return [ex + Math.cos(a) * leoR, ey + Math.sin(a) * leoR, "LEO"];
      }
      if (t < 0.48) {
        const u = (t - 0.14) / 0.34;
        const [x, y] = bezier(
          tliPt,
          [tliPt[0] + (mx - ex) * 0.28, tliPt[1] + height * 0.16],
          [loiPt[0] - (mx - ex) * 0.24, loiPt[1] - height * 0.16],
          loiPt,
          u
        );
        return [x, y, u < 0.08 ? "TLI" : "COAST"];
      }
      if (t < 0.78) {
        const u = (t - 0.48) / 0.30;
        const a = lloStart + u * (lloEnd - lloStart);
        const landingDip = u > 0.40 && u < 0.66 ? Math.sin(((u - 0.40) / 0.26) * Math.PI) : 0;
        const r = lloR - landingDip * (lloR - moonR - 2);
        return [mx + Math.cos(a) * r, my + Math.sin(a) * r, landingDip > 0.3 ? "LANDING" : "LLO"];
      }
      const u = (t - 0.78) / 0.22;
      const [x, y] = bezier(
        teiPt,
        [teiPt[0] - (mx - ex) * 0.28, teiPt[1] + height * 0.16],
        [reentryPt[0] + (mx - ex) * 0.30, reentryPt[1] - height * 0.14],
        reentryPt,
        u
      );
      return [x, y, u < 0.12 ? "TEI" : u > 0.9 ? "REENTRY" : "RETURN"];
    }

    function sampleArtemis(t) {
      const { ex, ey, earthR } = getLayout();
      const leoR = earthR + 28;

      const leoStart = Math.PI * 0.9;
      const leoEnd = leoStart + Math.PI * 1.4; // bottom-right
      const tliPt = [ex + Math.cos(leoEnd) * leoR, ey + Math.sin(leoEnd) * leoR];

      const nrhoStartAngle = Math.PI * 0.42;
      const nrhoEndAngle = nrhoStartAngle + Math.PI * 2.08;
      const nrhoInPt = nrhoPoint(nrhoStartAngle);
      const nrhoOutPt = nrhoPoint(nrhoEndAngle);
      const reentryPt = [ex + Math.cos(-Math.PI * 0.65) * leoR, ey + Math.sin(-Math.PI * 0.65) * leoR];

      if (t < 0.14) {
        const u = t / 0.14;
        const a = leoStart + u * (leoEnd - leoStart);
        return [ex + Math.cos(a) * leoR, ey + Math.sin(a) * leoR, "LEO"];
      }
      if (t < 0.46) {
        const u = (t - 0.14) / 0.32;
        const [x, y] = bezier(
          tliPt,
          [tliPt[0] + width * 0.20, tliPt[1] + height * 0.20],
          [nrhoInPt[0] - width * 0.10, nrhoInPt[1] + height * 0.14],
          nrhoInPt,
          u
        );
        return [x, y, u < 0.08 ? "TLI" : "TRANSIT"];
      }
      if (t < 0.80) {
        const u = (t - 0.46) / 0.34;
        const a = nrhoStartAngle + u * (nrhoEndAngle - nrhoStartAngle);
        const [x, y] = nrhoPoint(a);
        return [x, y, u > 0.45 && u < 0.65 ? "HLS" : "NRHO"];
      }
      const u = (t - 0.80) / 0.20;
      const [x, y] = bezier(
        nrhoOutPt,
        [nrhoOutPt[0] - width * 0.14, nrhoOutPt[1] - height * 0.18],
        [reentryPt[0] + width * 0.18, reentryPt[1] - height * 0.22],
        reentryPt,
        u
      );
      return [x, y, u > 0.86 ? "SKIP" : "RETURN"];
    }

    function drawPath(sampler, color, dashed, alpha, upTo = 1) {
      const steps = 160;
      const limit = Math.max(2, Math.floor(steps * upTo));
      ctx.save();
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = dashed ? 1.3 : 2.5;
      if (dashed) ctx.setLineDash([5, 6]);
      ctx.beginPath();
      for (let i = 0; i <= limit; i++) {
        const [x, y] = sampler(i / steps);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawLabel(text, x, y, color) {
      if (!showLabels) return;
      ctx.save();
      ctx.font = '600 10px "DM Mono", monospace';
      const padX = 7;
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = "rgba(5, 15, 24, 0.86)";
      ctx.strokeStyle = `${color}88`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x - tw / 2 - padX, y - 9, tw + padX * 2, 18, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y);
      ctx.restore();
    }

    function drawCraft(x, y, color, shape) {
      ctx.save();
      ctx.translate(x, y);
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 16);
      glow.addColorStop(0, `${color}cc`);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f0f7fa";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (shape === "diamond") {
        ctx.moveTo(0, -6.5);
        ctx.lineTo(6.5, 0);
        ctx.lineTo(0, 6.5);
        ctx.lineTo(-6.5, 0);
        ctx.closePath();
      } else {
        ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 800;
      height = canvas.clientHeight || 460;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCallbacks.moon = resize;

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.moonMode;
        modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        updateModeMetrics();
        updateUI();
      });
    });

    phaseBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        progress = Number(btn.dataset.moonPhase || 0);
        updateUI();
      });
    });

    labelsBtn?.addEventListener("click", () => {
      showLabels = !showLabels;
      labelsBtn.classList.toggle("is-active", showLabels);
      labelsBtn.setAttribute("aria-pressed", String(showLabels));
      labelsBtn.textContent = `LABELS: ${showLabels ? "ON" : "OFF"}`;
    });

    pauseBtn?.addEventListener("click", () => {
      paused = !paused;
      pauseBtn.classList.toggle("is-active", paused);
      pauseBtn.setAttribute("aria-pressed", String(paused));
      pauseBtn.textContent = paused ? "PLAY" : "PAUSE";
    });

    resetBtn?.addEventListener("click", () => {
      progress = 0;
      paused = false;
      if (pauseBtn) {
        pauseBtn.classList.remove("is-active");
        pauseBtn.setAttribute("aria-pressed", "false");
        pauseBtn.textContent = "PAUSE";
      }
      updateUI();
    });

    scrubSlider?.addEventListener("input", () => {
      progress = Math.max(0, Math.min(1, Number(scrubSlider.value) / 100));
      updateUI();
    });

    speedSlider?.addEventListener("input", () => {
      speed = Number(speedSlider.value || 1);
      if (speedVal) speedVal.textContent = `${speed.toFixed(2).replace(/\.00$/, ".0")}×`;
    });

    let prev = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      if (activeTab === "moon") {
        if (!paused) {
          progress += dt * 0.055 * speed;
          if (progress > 1) progress = 0;
          updateUI();
        }

        const { ex, ey, mx, my, earthR, moonR } = getLayout();

        // Deep polar navy + aurora glow background
        ctx.fillStyle = "#040c16";
        ctx.fillRect(0, 0, width, height);
        const bgGrad = ctx.createRadialGradient(ex, ey, earthR, mx, my, width * 0.72);
        bgGrad.addColorStop(0, "rgba(45, 212, 191, 0.07)");
        bgGrad.addColorStop(0.55, "rgba(56, 189, 248, 0.03)");
        bgGrad.addColorStop(1, "rgba(240, 124, 79, 0.04)");
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // Starfield
        ctx.fillStyle = "rgba(240, 247, 250, 0.55)";
        stars.forEach((s) => {
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Subtle distance axis
        ctx.save();
        ctx.strokeStyle = "rgba(232, 185, 79, 0.14)";
        ctx.setLineDash([3, 7]);
        ctx.beginPath();
        ctx.moveTo(ex + earthR + 10, ey);
        ctx.lineTo(mx - moonR - 10, my);
        ctx.stroke();
        ctx.restore();
        if (showLabels && width >= 520) {
          ctx.save();
          ctx.font = '500 9.5px "DM Mono", monospace';
          ctx.fillStyle = "rgba(158, 185, 196, 0.65)";
          ctx.textAlign = "center";
          ctx.fillText("384,400 KM (NOT TO SCALE)", (ex + mx) * 0.5, (ey + my) * 0.5 - 12);
          ctx.restore();
        }

        // Earth parking orbit rings
        ctx.save();
        ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(ex, ey, earthR + 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        const showApollo = mode === "compare" || mode === "apollo";
        const showArtemis = mode === "compare" || mode === "artemis";

        // Full ghost trajectories + glowing progress paths
        if (showApollo) {
          drawPath(sampleApollo, "#e8b94f", true, 0.34, 1);
          drawPath(sampleApollo, "#e8b94f", false, 0.95, progress);
        }
        if (showArtemis) {
          drawPath(sampleArtemis, "#2dd4bf", true, 0.34, 1);
          drawPath(sampleArtemis, "#2dd4bf", false, 0.95, progress);
        }

        // Earth
        const eg = ctx.createRadialGradient(ex, ey, earthR * 0.3, ex, ey, earthR * 1.55);
        eg.addColorStop(0, "rgba(56, 189, 248, 0.42)");
        eg.addColorStop(1, "transparent");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.arc(ex, ey, earthR * 1.55, 0, Math.PI * 2);
        ctx.fill();

        const eb = ctx.createRadialGradient(ex - earthR * 0.35, ey - earthR * 0.3, 3, ex, ey, earthR);
        eb.addColorStop(0, "#67e8f9");
        eb.addColorStop(0.55, "#1d6fa5");
        eb.addColorStop(1, "#08182a");
        ctx.fillStyle = eb;
        ctx.beginPath();
        ctx.arc(ex, ey, earthR, 0, Math.PI * 2);
        ctx.fill();

        // Moon
        const mb = ctx.createRadialGradient(mx - moonR * 0.3, my - moonR * 0.25, 2, mx, my, moonR);
        mb.addColorStop(0, "#e2e8f0");
        mb.addColorStop(0.7, "#94a3b8");
        mb.addColorStop(1, "#334155");
        ctx.fillStyle = mb;
        ctx.beginPath();
        ctx.arc(mx, my, moonR, 0, Math.PI * 2);
        ctx.fill();

        // South Pole ice highlight marker for Artemis
        if (showArtemis) {
          ctx.fillStyle = "#f07c4f";
          ctx.beginPath();
          ctx.arc(mx, my + moonR - 2, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Static landmark labels
        drawLabel("EARTH", ex, ey + earthR + 36, "#67e8f9");
        drawLabel("MOON", mx, my - moonR - 18, "#e2e8f0");
        if (showApollo) {
          drawLabel("FREE-RETURN (FIGURE-8)", (ex + mx) * 0.48, ey + height * 0.19, "#e8b94f");
        }
        if (showArtemis) {
          const nrhoLabelY = Math.max(26, my - Math.min(height * 0.32, 148));
          drawLabel("NRHO · GATEWAY", Math.min(width - 66, mx + width * 0.08), nrhoLabelY, "#2dd4bf");
          if (width >= 480) {
            drawLabel("SOUTH POLE ICE", mx, my + moonR + 28, "#f07c4f");
          }
        }

        // Live spacecraft positions + burn marker pulses
        if (showApollo) {
          const [ax, ay, aTag] = sampleApollo(progress);
          drawCraft(ax, ay, "#e8b94f", "circle");
          if (aTag === "TLI" || aTag === "TEI" || aTag === "LANDING") {
            drawLabel(`APOLLO: ${aTag}`, Math.max(54, Math.min(width - 54, ax)), Math.max(24, ay - 22), "#f07c4f");
          }
        }
        if (showArtemis) {
          const [rx, ry, rTag] = sampleArtemis(progress);
          drawCraft(rx, ry, "#2dd4bf", "diamond");
          if (rTag === "TLI" || rTag === "HLS" || rTag === "SKIP") {
            drawLabel(`ARTEMIS: ${rTag}`, Math.max(56, Math.min(width - 56, rx)), Math.max(24, ry - 22), "#f07c4f");
          }
        }
      }

      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    updateModeMetrics();
    updateUI();
    requestAnimationFrame(frame);
  })();

  /* =========================================================================
     5. BLACK HOLE GRAVITATIONAL LENSING SIMULATOR
     ========================================================================= */
  (() => {
    const canvas = document.getElementById("lensing-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const massSlider = document.getElementById("lens-mass");
    const offsetSlider = document.getElementById("lens-offset");
    const angleSlider = document.getElementById("lens-angle");
    const massVal = document.getElementById("lens-mass-val");
    const offsetVal = document.getElementById("lens-offset-val");
    const angleVal = document.getElementById("lens-angle-val");
    const reVal = document.getElementById("lens-re-val");
    const rsVal = document.getElementById("lens-rs-val");
    const rpVal = document.getElementById("lens-rp-val");
    const magVal = document.getElementById("lens-mag-val");
    const statusEl = document.getElementById("lens-hud-status");
    const insightEl = document.getElementById("lens-insight-text");
    const raysBtn = document.getElementById("lens-rays-btn");
    const diskBtn = document.getElementById("lens-disk-btn");
    const presetBtns = document.querySelectorAll("[data-lens-preset]");

    let width = 800;
    let height = 480;
    let dpr = 1;
    let massSolar = 10;
    let offsetPct = 0;
    let sourceAngleDeg = 0;
    let showRays = true;
    let showDisk = true;
    let dragging = false;
    let t = 0;

    const stars = Array.from({ length: 180 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.4 + Math.random() * 1.4,
      a: 0.35 + Math.random() * 0.65,
      hue: Math.random() < 0.2 ? "#93c5fd" : Math.random() < 0.35 ? "#fde68a" : "#f8fafc"
    }));

    const PRESETS = {
      ring: { mass: 10, offset: 0, angle: 0 },
      arcs: { mass: 14, offset: 22, angle: 35 },
      grazing: { mass: 8, offset: 72, angle: 18 },
      super: { mass: 36, offset: 12, angle: 125 }
    };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 800;
      height = canvas.clientHeight || 480;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCallbacks.lensing = resize;

    function updateMetrics() {
      const rsKm = massSolar * 2.95;
      const rpKm = rsKm * 1.5;
      const thetaE = Math.sqrt(massSolar / 10) * 1.84;
      const u = (offsetPct / 100) * 1.8;
      const mag = u < 0.08 ? 14.2 : Math.min(14.2, (u * u + 2) / (u * Math.sqrt(u * u + 4)));

      if (massVal) massVal.textContent = `${massSolar} M☉`;
      if (offsetVal) offsetVal.textContent = `${Math.round(offsetPct)}%`;
      if (angleVal) angleVal.textContent = `${Math.round(sourceAngleDeg)}°`;
      if (reVal) reVal.textContent = `${thetaE.toFixed(2)}″`;
      if (rsVal) rsVal.textContent = `${rsKm.toFixed(1)} km`;
      if (rpVal) rpVal.textContent = `${rpKm.toFixed(1)} km`;
      if (magVal) magVal.textContent = `${mag.toFixed(1)}×`;

      let status = "GRAZING BEND";
      let insight = "Far from perfect alignment, the background galaxy shifts slightly outward and stretches gently sideways into a single bright arc.";
      if (offsetPct <= 7) {
        status = "EXACT EINSTEIN RING";
        insight = "When a distant galaxy sits straight behind the black hole, light bends equally around every side of the event horizon and merges into a complete glowing Einstein ring.";
      } else if (offsetPct <= 36) {
        status = "STRONG DOUBLE ARCS";
        insight = "Slightly off-center alignment splits the background galaxy into two curved images—a brighter outer arc and a fainter inverted arc opposite the black hole.";
      } else if (offsetPct <= 60) {
        status = "SHEARED ARCLET";
        insight = "Gravity stretches light tangentially while keeping radial thickness nearly unchanged, producing the classic banana-shaped arcs photographed by JWST and Hubble.";
      }
      if (statusEl) statusEl.innerHTML = `ALIGNMENT: <strong>${status}</strong>`;
      if (insightEl) insightEl.textContent = insight;
    }

    function applyPointer(e) {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxR = Math.min(width, height) * 0.4;
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.hypot(dx, dy);
      offsetPct = Math.max(0, Math.min(100, Math.round((dist / maxR) * 100)));
      sourceAngleDeg = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360;
      if (offsetSlider) offsetSlider.value = String(offsetPct);
      if (angleSlider) angleSlider.value = String(Math.round(sourceAngleDeg));
      updateMetrics();
    }

    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      canvas.setPointerCapture?.(e.pointerId);
      applyPointer(e);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (dragging) applyPointer(e);
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });
    canvas.addEventListener("pointercancel", () => { dragging = false; });

    massSlider?.addEventListener("input", () => {
      massSolar = Number(massSlider.value);
      updateMetrics();
    });
    offsetSlider?.addEventListener("input", () => {
      offsetPct = Number(offsetSlider.value);
      updateMetrics();
    });
    angleSlider?.addEventListener("input", () => {
      sourceAngleDeg = Number(angleSlider.value);
      updateMetrics();
    });
    raysBtn?.addEventListener("click", () => {
      showRays = !showRays;
      raysBtn.classList.toggle("is-active", showRays);
      raysBtn.setAttribute("aria-pressed", String(showRays));
      raysBtn.textContent = `Light Rays: ${showRays ? "ON" : "OFF"}`;
    });
    diskBtn?.addEventListener("click", () => {
      showDisk = !showDisk;
      diskBtn.classList.toggle("is-active", showDisk);
      diskBtn.setAttribute("aria-pressed", String(showDisk));
      diskBtn.textContent = `Accretion Disk: ${showDisk ? "ON" : "OFF"}`;
    });
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = PRESETS[btn.dataset.lensPreset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        massSolar = p.mass;
        offsetPct = p.offset;
        sourceAngleDeg = p.angle;
        if (massSlider) massSlider.value = String(p.mass);
        if (offsetSlider) offsetSlider.value = String(p.offset);
        if (angleSlider) angleSlider.value = String(p.angle);
        updateMetrics();
      });
    });

    function frame() {
      if (activeTab === "lensing") {
        t += 0.016;
        ctx.clearRect(0, 0, width, height);
        const bg = ctx.createRadialGradient(width * 0.5, height * 0.5, 20, width * 0.5, height * 0.5, Math.max(width, height) * 0.7);
        bg.addColorStop(0, "#111320");
        bg.addColorStop(1, "#04060b");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        const cx = width * 0.5;
        const cy = height * 0.5;
        const rePx = (Math.min(width, height) * 0.16) + Math.sqrt(massSolar) * 14;
        const rsPx = Math.max(18, rePx * 0.3);

        // Deflected background starfield
        for (const s of stars) {
          let sx = s.x * width;
          let sy = s.y * height;
          const dx = sx - cx;
          const dy = sy - cy;
          const d = Math.hypot(dx, dy);
          if (d > rsPx * 0.7) {
            const push = (rePx * rePx) / (d * d * 2.6 + rePx * 18);
            const scale = 1 + push * 0.9;
            sx = cx + dx * scale;
            sy = cy + dy * scale;
          }
          if (Math.hypot(sx - cx, sy - cy) > rsPx * 1.02) {
            ctx.globalAlpha = s.a;
            ctx.fillStyle = s.hue;
            ctx.beginPath();
            ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;

        // Source galaxy coordinates (unlensed true position behind BH)
        const angRad = (sourceAngleDeg * Math.PI) / 180;
        const maxOff = Math.min(width, height) * 0.38;
        const beta = (offsetPct / 100) * maxOff;
        const betaNorm = beta / rePx;
        const srcX = cx + Math.cos(angRad) * beta;
        const srcY = cy + Math.sin(angRad) * beta;

        // Curved light ray visualization
        if (showRays) {
          ctx.save();
          ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 6]);
          const thetaPlus = 0.5 * (betaNorm + Math.sqrt(betaNorm * betaNorm + 4)) * rePx;
          const thetaMinus = 0.5 * (betaNorm - Math.sqrt(betaNorm * betaNorm + 4)) * rePx;
          const p1x = cx + Math.cos(angRad) * thetaPlus;
          const p1y = cy + Math.sin(angRad) * thetaPlus;
          const p2x = cx + Math.cos(angRad) * thetaMinus;
          const p2y = cy + Math.sin(angRad) * thetaMinus;

          ctx.beginPath();
          ctx.moveTo(srcX, srcY);
          ctx.quadraticCurveTo(p1x, p1y, cx + Math.cos(angRad + 0.14) * (maxOff * 1.15), cy + Math.sin(angRad + 0.14) * (maxOff * 1.15));
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(srcX, srcY);
          ctx.quadraticCurveTo(p2x, p2y, cx + Math.cos(angRad - Math.PI - 0.14) * (maxOff * 1.15), cy + Math.sin(angRad - Math.PI - 0.14) * (maxOff * 1.15));
          ctx.stroke();
          ctx.restore();
        }

        // Lensed Einstein Ring / Arcs of the background galaxy
        ctx.save();
        const samples = 240;
        if (offsetPct <= 7) {
          const ringGrad = ctx.createRadialGradient(cx, cy, rePx - 12, cx, cy, rePx + 14);
          ringGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
          ringGrad.addColorStop(0.45, "rgba(186, 230, 253, 0.92)");
          ringGrad.addColorStop(0.55, "rgba(253, 224, 71, 0.95)");
          ringGrad.addColorStop(1, "rgba(99, 102, 241, 0)");
          ctx.strokeStyle = ringGrad;
          ctx.lineWidth = 10 + Math.sin(t * 2.2) * 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, rePx, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(cx, cy, rePx, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const thetaP = 0.5 * (betaNorm + Math.sqrt(betaNorm * betaNorm + 4)) * rePx;
          const thetaM = Math.abs(0.5 * (betaNorm - Math.sqrt(betaNorm * betaNorm + 4)) * rePx);
          const arcSpanP = Math.max(0.24, Math.min(2.6, 1.45 / (betaNorm + 0.18)));
          const arcSpanM = Math.max(0.14, Math.min(2.0, 0.95 / (betaNorm + 0.35)));

          // Primary outer arc
          ctx.strokeStyle = "rgba(125, 211, 252, 0.92)";
          ctx.lineWidth = Math.max(4, 12 - betaNorm * 3.2);
          ctx.lineCap = "round";
          ctx.shadowColor = "#38bdf8";
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(cx, cy, thetaP, angRad - arcSpanP * 0.5, angRad + arcSpanP * 0.5);
          ctx.stroke();

          // Secondary inverted inner arc
          if (thetaM > rsPx * 1.05 && offsetPct < 78) {
            ctx.strokeStyle = "rgba(253, 224, 71, 0.78)";
            ctx.lineWidth = Math.max(2.5, 8 - betaNorm * 3);
            ctx.shadowColor = "#f59e0b";
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(cx, cy, thetaM, angRad + Math.PI - arcSpanM * 0.5, angRad + Math.PI + arcSpanM * 0.5);
            ctx.stroke();
          }
          ctx.shadowBlur = 0;

          // Subtle ghost marker for true source position
          ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 4]);
          ctx.beginPath();
          ctx.arc(srcX, srcY, 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();

        // Spinning relativistic accretion disk (Doppler beamed)
        if (showDisk) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-0.22);
          const diskGrad = ctx.createRadialGradient(-rsPx * 0.6, 0, rsPx * 0.9, 0, 0, rsPx * 2.45);
          diskGrad.addColorStop(0, "rgba(255, 250, 230, 0.92)");
          diskGrad.addColorStop(0.28, "rgba(245, 158, 11, 0.78)");
          diskGrad.addColorStop(0.65, "rgba(234, 88, 12, 0.32)");
          diskGrad.addColorStop(1, "rgba(234, 88, 12, 0)");
          ctx.fillStyle = diskGrad;
          ctx.beginPath();
          ctx.ellipse(0, 0, rsPx * 2.45, rsPx * 0.56, 0, 0, Math.PI * 2);
          ctx.fill();

          // Orbiting hot plasma knot
          const knotA = t * 1.4;
          const kx = Math.cos(knotA) * rsPx * 1.55;
          const ky = Math.sin(knotA) * rsPx * 0.34;
          ctx.fillStyle = "rgba(255, 245, 210, 0.85)";
          ctx.beginPath();
          ctx.arc(kx, ky, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Photon sphere glow + Event horizon shadow
        const photonGlow = ctx.createRadialGradient(cx, cy, rsPx * 0.9, cx, cy, rsPx * 1.55);
        photonGlow.addColorStop(0, "rgba(251, 191, 36, 0.82)");
        photonGlow.addColorStop(0.3, "rgba(245, 158, 11, 0.25)");
        photonGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = photonGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, rsPx * 1.55, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#000000";
        ctx.beginPath();
        ctx.arc(cx, cy, rsPx, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(255, 232, 163, 0.68)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, rsPx, 0, Math.PI * 2);
        ctx.stroke();

        // Compact legend labels
        ctx.fillStyle = "rgba(226, 232, 240, 0.68)";
        ctx.font = '600 10px "DM Mono", monospace';
        ctx.textAlign = "left";
        ctx.fillText(`M = ${massSolar} M☉  ·  rₛ = ${(massSolar * 2.95).toFixed(1)} km`, 16, 24);
        ctx.fillText(`θₑ = ${(Math.sqrt(massSolar / 10) * 1.84).toFixed(2)} arcsec`, 16, 40);
        if (offsetPct > 7) {
          ctx.fillStyle = "rgba(226, 232, 240, 0.6)";
          ctx.textAlign = "center";
          ctx.fillText("TRUE SOURCE", srcX, Math.max(16, srcY - 14));
        }
        // Dummy reference so unused var is clear
        void samples;
      }
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    updateMetrics();
    requestAnimationFrame(frame);
  })();

  /* =========================================================================
     6. ROCKET STAGING & DELTA-V SIMULATOR (TSIOLKOVSKY EQUATION)
     ========================================================================= */
  (() => {
    const canvas = document.getElementById("rocketry-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const stagesSlider = document.getElementById("rocket-stages");
    const ispSlider = document.getElementById("rocket-isp");
    const fuelSlider = document.getElementById("rocket-fuel");
    const payloadSlider = document.getElementById("rocket-payload");
    const stagesVal = document.getElementById("rocket-stages-val");
    const ispVal = document.getElementById("rocket-isp-val");
    const fuelVal = document.getElementById("rocket-fuel-val");
    const payloadVal = document.getElementById("rocket-payload-val");
    const dvVal = document.getElementById("rocket-dv-val");
    const splitVal = document.getElementById("rocket-split-val");
    const ratioVal = document.getElementById("rocket-ratio-val");
    const reachVal = document.getElementById("rocket-reach-val");
    const insightEl = document.getElementById("rocket-insight-text");
    const hudStage = document.getElementById("rocket-hud-stage");
    const statusChip = document.getElementById("rocket-status-chip");
    const launchBtn = document.getElementById("rocket-launch-btn");
    const launchCta = document.getElementById("rocket-launch-cta");
    const resetBtn = document.getElementById("rocket-reset-btn");
    const presetBtns = document.querySelectorAll("[data-rocket-preset]");

    const G0 = 9.80665;
    let width = 800;
    let height = 480;
    let dpr = 1;
    let flying = false;
    let flightT = 0; // 0..1 normalized burn timeline
    let separated = [];
    let history = [];
    let sparks = [];

    const PRESETS = {
      leo: { stages: 2, isp: 350, fuel: 88, payload: 2000 },
      sounding: { stages: 1, isp: 270, fuel: 74, payload: 1500 },
      moon: { stages: 3, isp: 420, fuel: 90, payload: 2500 },
      mars: { stages: 3, isp: 460, fuel: 93, payload: 1000 }
    };

    function engineName(isp) {
      if (isp < 290) return "Solid / Kerolox";
      if (isp < 340) return "RP-1 Kerolox";
      if (isp < 395) return "Methalox";
      return "Hydrolox LH2";
    }

    function computeRocket() {
      const stages = Number(stagesSlider?.value || 2);
      const isp = Number(ispSlider?.value || 350);
      const fuelPct = Number(fuelSlider?.value || 88) / 100;
      const payloadKg = Number(payloadSlider?.value || 2000);

      // Total propellant + dry tank mass scales realistically with payload & stage count
      const structuralFactor = 1 - fuelPct; // dry fraction of each stage
      let upperMass = payloadKg;
      const stageDvs = [];
      const stageWeights = stages === 1 ? [1] : stages === 2 ? [0.64, 0.36] : [0.54, 0.30, 0.16];
      const totalRocketMass = payloadKg * (stages === 1 ? 12 : stages === 2 ? 22 : 34);

      // Calculate from top stage down
      for (let i = stages - 1; i >= 0; i--) {
        const sMass = totalRocketMass * stageWeights[i];
        const sDry = sMass * structuralFactor;
        const m0 = upperMass + sMass;
        const mf = upperMass + sDry;
        const dv = isp * G0 * Math.log(m0 / mf);
        stageDvs.unshift(dv / 1000);
        upperMass = m0;
      }

      const totalDv = stageDvs.reduce((a, b) => a + b, 0);
      const effDv = Math.max(0, totalDv - 1.35); // realistic gravity + drag loss allowance
      const massRatio = upperMass / (payloadKg + totalRocketMass * structuralFactor);

      let reach = "SUBORBITAL";
      let insight = "Gravity and air drag steal ~1.35 km/s on the way up. Add more stages, fuel fraction, or engine Isp to reach Low Earth Orbit (~9.3 km/s total Δv).";
      if (totalDv >= 15.2) {
        reach = "MARS / ESCAPE";
        insight = "Multi-stage high-efficiency propulsion exceeds Earth escape velocity! After reaching orbit, the upper stage can inject your payload toward Mars or deep space.";
      } else if (totalDv >= 12.6) {
        reach = "MOON (TLI)";
        insight = "Plenty of Δv to climb into Low Earth Orbit and perform a Trans-Lunar Injection burn toward the Moon—similar to Saturn V and SLS.";
      } else if (totalDv >= 9.3) {
        reach = "LEO ORBIT";
        insight = "Dropping empty booster tanks mid-ascent pushes your total Δv past 9.3 km/s—placing your satellite safely into Low Earth Orbit above 400 km.";
      }

      return { stages, isp, fuelPct, payloadKg, stageDvs, totalDv, effDv, massRatio, reach, insight };
    }

    function updateReadouts() {
      const r = computeRocket();
      if (stagesVal) stagesVal.textContent = `${r.stages} Stage${r.stages === 1 ? "" : "s"}`;
      if (ispVal) ispVal.textContent = `${r.isp} s · ${engineName(r.isp)}`;
      if (fuelVal) fuelVal.textContent = `${Math.round(r.fuelPct * 100)}%`;
      if (payloadVal) payloadVal.textContent = `${r.payloadKg.toLocaleString()} kg`;
      if (dvVal) dvVal.textContent = `${r.totalDv.toFixed(1)} km/s`;
      if (splitVal) splitVal.textContent = r.stageDvs.map((d) => d.toFixed(1)).join(" / ");
      if (ratioVal) ratioVal.textContent = `${r.massRatio.toFixed(1)} : 1`;
      if (reachVal) reachVal.textContent = r.reach;
      if (insightEl) insightEl.textContent = r.insight;
    }

    function resetFlight() {
      flying = false;
      flightT = 0;
      separated = [];
      history = [];
      sparks = [];
      if (hudStage) hudStage.innerHTML = "VEHICLE: <strong>READY ON PAD</strong>";
      if (statusChip) statusChip.textContent = "PRE-LAUNCH";
      if (launchBtn) launchBtn.textContent = "Launch Vehicle";
    }

    function startFlight() {
      resetFlight();
      flying = true;
      if (statusChip) statusChip.textContent = "LIFTOFF!";
      if (launchBtn) launchBtn.textContent = "Relaunch";
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || 800;
      height = canvas.clientHeight || 480;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCallbacks.rocketry = resize;

    [stagesSlider, ispSlider, fuelSlider, payloadSlider].forEach((el) => {
      el?.addEventListener("input", () => {
        updateReadouts();
        if (!flying) resetFlight();
      });
    });
    launchBtn?.addEventListener("click", startFlight);
    launchCta?.addEventListener("click", startFlight);
    resetBtn?.addEventListener("click", resetFlight);
    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = PRESETS[btn.dataset.rocketPreset];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (stagesSlider) stagesSlider.value = String(p.stages);
        if (ispSlider) ispSlider.value = String(p.isp);
        if (fuelSlider) fuelSlider.value = String(p.fuel);
        if (payloadSlider) payloadSlider.value = String(p.payload);
        updateReadouts();
        startFlight();
      });
    });

    function frame() {
      if (activeTab === "rocketry") {
        const r = computeRocket();
        ctx.clearRect(0, 0, width, height);

        // Split viewport: left 48% atmosphere launch column, right 52% live Δv / altitude curve
        const splitX = Math.floor(width * 0.44);

        // Atmosphere gradient (space -> blue -> warm horizon)
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, "#05070e");
        sky.addColorStop(0.35, "#0d1b3a");
        sky.addColorStop(0.75, "#1f3f72");
        sky.addColorStop(1, "#3b2c43");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        // Altitude layer markers
        const layers = [
          { y: 0.14, label: "LEO · 400 km" },
          { y: 0.34, label: "KÁRMÁN LINE · 100 km" },
          { y: 0.62, label: "STRATOSPHERE · 35 km" },
          { y: 0.88, label: "LAUNCH PAD · 0 km" }
        ];
        ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
        ctx.lineWidth = 1;
        ctx.font = '600 9.5px "DM Mono", monospace';
        ctx.fillStyle = "rgba(226, 232, 240, 0.58)";
        for (const l of layers) {
          const ly = height * l.y;
          ctx.setLineDash([4, 6]);
          ctx.beginPath();
          ctx.moveTo(12, ly);
          ctx.lineTo(splitX - 16, ly);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillText(l.label, 14, ly - 5);
        }

        // Advance flight
        let curStage = 0;
        let maxAltFrac = Math.min(0.84, (r.effDv / 11.2) * 0.72);
        if (r.totalDv >= 9.3) maxAltFrac = Math.min(0.86, 0.74 + ((r.totalDv - 9.3) / 10) * 0.1);
        if (flying) {
          flightT = Math.min(1, flightT + 0.0055);
          curStage = Math.min(r.stages - 1, Math.floor(flightT * r.stages));
          const altNow = maxAltFrac * Math.pow(flightT, 1.45);
          const velNow = r.effDv * Math.pow(flightT, 1.15);
          history.push({ t: flightT, alt: altNow, vel: velNow });

          if (curStage > separated.length) {
            separated.push({
              x: splitX * 0.52,
              y: height * 0.88 - altNow * height,
              vy: 0.6,
              rot: 0.02
            });
            for (let i = 0; i < 16; i++) {
              sparks.push({
                x: splitX * 0.52,
                y: height * 0.88 - altNow * height + 18,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 1
              });
            }
          }

          if (hudStage) hudStage.innerHTML = `ACTIVE: <strong>STAGE ${curStage + 1} / ${r.stages}</strong> · v = ${velNow.toFixed(1)} km/s`;
          if (flightT >= 1) {
            flying = false;
            if (statusChip) statusChip.textContent = r.reach;
          } else if (statusChip) {
            statusChip.textContent = `T+${Math.round(flightT * 480)}s · BURNING`;
          }
        }

        // Update separated boosters
        for (const b of separated) {
          b.y += b.vy;
          b.vy += 0.08;
          b.rot += 0.03;
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot);
          ctx.fillStyle = "#64748b";
          ctx.fillRect(-6, -12, 12, 24);
          ctx.restore();
        }

        // Separation sparks
        sparks = sparks.filter((s) => s.life > 0.05);
        for (const s of sparks) {
          s.x += s.vx;
          s.y += s.vy;
          s.life -= 0.04;
          ctx.fillStyle = `rgba(251, 191, 36, ${s.life})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw active rocket
        const altProg = history.length ? history[history.length - 1].alt : 0;
        const rx = splitX * 0.52;
        const ry = height * 0.88 - altProg * height;

        // Ground pad
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(rx - 32, height * 0.88 + 6, 64, 8);

        const activeHeight = Math.max(24, 58 - curStage * 14);
        if (flying && flightT < 1) {
          const flameLen = 18 + Math.random() * 14;
          const fg = ctx.createLinearGradient(rx, ry, rx, ry + flameLen);
          fg.addColorStop(0, "#ffffff");
          fg.addColorStop(0.35, "#fbbf24");
          fg.addColorStop(1, "rgba(239, 68, 68, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.moveTo(rx - 6, ry + 4);
          ctx.lineTo(rx + 6, ry + 4);
          ctx.lineTo(rx, ry + flameLen + 6);
          ctx.closePath();
          ctx.fill();
        }

        // Rocket hull
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(rx - 7, ry - activeHeight, 14, activeHeight + 4);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(rx - 7, ry - activeHeight + 12, 14, 5);
        // Nose cone
        ctx.fillStyle = "#e8b94f";
        ctx.beginPath();
        ctx.moveTo(rx - 7, ry - activeHeight);
        ctx.lineTo(rx + 7, ry - activeHeight);
        ctx.lineTo(rx, ry - activeHeight - 14);
        ctx.closePath();
        ctx.fill();

        // Divider + Right chart panel (Δv & Stage Chart)
        ctx.fillStyle = "rgba(7, 10, 18, 0.72)";
        ctx.fillRect(splitX, 0, width - splitX, height);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.beginPath();
        ctx.moveTo(splitX, 0);
        ctx.lineTo(splitX, height);
        ctx.stroke();

        const gx = splitX + 46;
        const gy = 56;
        const gw = Math.max(120, width - splitX - 72);
        const gh = height - 118;

        ctx.fillStyle = "#e2e8f0";
        ctx.font = '700 11px "DM Mono", monospace';
        ctx.fillText("LIVE Δv & ORBIT TARGET CHART", gx, 34);

        // Chart axes
        ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx, gy + gh);
        ctx.lineTo(gx + gw, gy + gh);
        ctx.stroke();

        // Target benchmark lines
        const maxChartV = 18;
        const marks = [
          { v: 9.3, label: "LEO (9.3)", color: "#38bdf8" },
          { v: 12.6, label: "MOON (12.6)", color: "#e8b94f" },
          { v: 15.2, label: "MARS (15.2)", color: "#f97316" }
        ];
        ctx.font = '600 9.5px "DM Mono", monospace';
        for (const m of marks) {
          const my = gy + gh - (m.v / maxChartV) * gh;
          ctx.strokeStyle = m.color;
          ctx.globalAlpha = 0.45;
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          ctx.moveTo(gx, my);
          ctx.lineTo(gx + gw, my);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = m.color;
          ctx.fillText(m.label, gx + gw - 74, my - 4);
        }
        ctx.globalAlpha = 1;

        // Theoretical curve
        ctx.strokeStyle = "rgba(99, 102, 241, 0.42)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const p = i / 40;
          const v = Math.min(maxChartV, r.totalDv * Math.pow(p, 1.15));
          const px = gx + p * gw;
          const py = gy + gh - (v / maxChartV) * gh;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Live flight curve
        if (history.length > 1) {
          ctx.strokeStyle = "#34d399";
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          history.forEach((h, i) => {
            const px = gx + h.t * gw;
            const py = gy + gh - (Math.min(maxChartV, h.vel) / maxChartV) * gh;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }

        // X-axis caption
        ctx.fillStyle = "rgba(226, 232, 240, 0.6)";
        ctx.fillText("FLIGHT TIMELINE (0 → BURNOUT)", gx, gy + gh + 22);
      }
      requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    resize();
    updateReadouts();
    requestAnimationFrame(frame);
  })();
})();
