(() => {
  const canvas = document.getElementById("night-sky-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const stellariumFrame = document.getElementById("stellarium-iframe");

  const modeBtns = document.querySelectorAll("[data-sky-mode]");
  const constBtn = document.getElementById("toggle-constellations");
  const dsoBtn = document.getElementById("toggle-dso");
  const timeSlider = document.getElementById("sky-time-slider");
  const timeLabel = document.getElementById("sky-time-label");
  const hudMode = document.getElementById("sky-hud-mode");
  const hudCoords = document.getElementById("sky-hud-coords");
  const targetNameEl = document.getElementById("sky-target-name");
  const targetTypeEl = document.getElementById("sky-target-type");
  const targetDescEl = document.getElementById("sky-target-desc");
  const quickTargetsEl = document.getElementById("sky-quick-targets");

  let mode = "sky";
  let showConstellations = true;
  let showDso = true;
  let timeOffsetHrs = 0;
  let panX = 0;
  let panY = 0;
  let galaxyAngle = 0;
  let width = 800;
  let height = 460;
  let dpr = 1;

  const SKY_TARGETS = [
    { id: "m42", name: "Orion Nebula (M42)", kind: "DIFFUSE NEBULA · 1,344 LY", x: 0.36, y: 0.56, color: "#f472b6", size: 7, desc: "A glowing stellar nursery just below Orion’s Belt—visible even through binoculars on clear nights." },
    { id: "sirius", name: "Sirius (Alpha CMa)", kind: "BRIGHTEST STAR · 8.6 LY", x: 0.45, y: 0.72, color: "#bae6fd", size: 6.5, desc: "The brightest star in Earth’s night sky—a blue-white main-sequence binary star." },
    { id: "betelgeuse", name: "Betelgeuse", kind: "RED SUPERGIANT · 548 LY", x: 0.33, y: 0.44, color: "#fb923c", size: 6, desc: "An aging crimson supergiant marking Orion’s shoulder, hundreds of times wider than our Sun." },
    { id: "m45", name: "Pleiades (M45)", kind: "OPEN CLUSTER · 444 LY", x: 0.21, y: 0.36, color: "#7dd3fc", size: 6.5, desc: "Known as the Seven Sisters—hot young blue stars wrapped in delicate reflection dust." },
    { id: "jupiter", name: "Jupiter", kind: "GAS GIANT · ~5.2 AU", x: 0.28, y: 0.31, color: "#fde68a", size: 6.5, desc: "Steady golden beacon in the winter sky; 10×50 binoculars reveal its four Galilean moons." },
    { id: "m31", name: "Andromeda Galaxy (M31)", kind: "SPIRAL GALAXY · 2.54M LY", x: 0.72, y: 0.29, color: "#c4b5fd", size: 7.5, desc: "Our nearest major spiral neighbor—more than one trillion stars visible as a soft oval under dark skies." },
    { id: "polaris", name: "Polaris", kind: "NORTH STAR · 433 LY", x: 0.56, y: 0.16, color: "#fef08a", size: 5.5, desc: "Sits almost directly above Earth’s North Pole, anchoring the northern sky’s nightly rotation." },
    { id: "vega", name: "Vega", kind: "A0V STAR · 25 LY", x: 0.81, y: 0.42, color: "#e0f2fe", size: 6, desc: "A brilliant blue-white anchor of the Summer Triangle and one of astronomy’s brightness standards." }
  ];

  const CONSTELLATIONS = [
    { name: "ORION", points: [[0.33, 0.44], [0.39, 0.43], [0.38, 0.52], [0.36, 0.52], [0.34, 0.52], [0.33, 0.44], [0.34, 0.62], [0.39, 0.61], [0.38, 0.52]] },
    { name: "CASSIOPEIA", points: [[0.64, 0.22], [0.68, 0.26], [0.72, 0.21], [0.76, 0.25], [0.80, 0.19]] },
    { name: "URSA MAJOR", points: [[0.48, 0.22], [0.53, 0.20], [0.57, 0.23], [0.61, 0.26], [0.61, 0.32], [0.55, 0.32], [0.57, 0.23]] },
    { name: "TAURUS", points: [[0.21, 0.36], [0.26, 0.39], [0.28, 0.44], [0.24, 0.47], [0.30, 0.41]] }
  ];

  const GALAXY_LANDMARKS = [
    { id: "sgrA", name: "Sagittarius A*", kind: "SUPERMASSIVE BLACK HOLE · CENTER", rx: 0, ry: 0, color: "#fde68a", desc: "A 4-million-solar-mass black hole anchoring the Milky Way’s glowing central galactic bar." },
    { id: "sol", name: "Sol System (Us)", kind: "ORION SPUR · 26,670 LY FROM CORE", rx: 0.28, ry: 0.12, color: "#38bdf8", desc: "Our Sun and solar system orbit the Milky Way roughly every 230 million years along the Orion Spur." },
    { id: "proxima", name: "Proxima Centauri", kind: "NEAREST STAR · 4.24 LY FROM SOL", rx: 0.295, ry: 0.135, color: "#b8f85c", desc: "Our closest stellar neighbor, hosting temperate rocky exoplanet Proxima Centauri b." },
    { id: "carina", name: "Carina Nebula", kind: "CARINA-SAGITTARIUS ARM · 8,500 LY", rx: -0.22, ry: 0.24, color: "#f472b6", desc: "One of the largest star-forming regions in our galaxy, packed with massive young O-type stars." },
    { id: "pillars", name: "Eagle Nebula (Pillars)", kind: "SAGITTARIUS ARM · 5,700 LY", rx: 0.14, ry: -0.21, color: "#a78bfa", desc: "Towering pillars of interstellar gas and dust sculpted by radiation from newborn stars." },
    { id: "perseus", name: "Perseus Outer Arm", kind: "MAJOR SPIRAL ARM · OUTER DISK", rx: -0.42, ry: -0.28, color: "#60a5fa", desc: "One of the Milky Way’s two primary spiral arms, curving beyond the Orion Spur." }
  ];

  const bgStars = Array.from({ length: 240 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.5 + Math.random() * 1.4,
    a: 0.25 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
    tint: ["#ffffff", "#bae6fd", "#fde68a", "#c4b5fd"][Math.floor(Math.random() * 4)]
  }));

  const spiralStars = Array.from({ length: 3200 }, (_, i) => {
    const isBulge = i < 480;
    const isHalo = i >= 480 && i < 820;
    if (isBulge) {
      const r = Math.pow(Math.random(), 1.35) * 0.13;
      const theta = Math.random() * Math.PI * 2;
      return {
        dist: r,
        angle: theta,
        barScale: 1.45,
        r: 0.7 + Math.random() * 1.4,
        a: 0.35 + Math.random() * 0.55,
        color: Math.random() < 0.7 ? "#fef08a" : "#fed7aa"
      };
    }
    if (isHalo) {
      return {
        dist: 0.08 + Math.random() * 0.42,
        angle: Math.random() * Math.PI * 2,
        barScale: 1,
        r: 0.45 + Math.random() * 0.9,
        a: 0.12 + Math.random() * 0.28,
        color: Math.random() < 0.5 ? "#93c5fd" : "#e2e8f0"
      };
    }
    const majorArm = i % 2;
    const spurOffset = (i % 7 === 0) ? 0.42 : 0;
    const dist = 0.06 + Math.pow(Math.random(), 0.78) * 0.42;
    const logSpiral = Math.log(1 + dist * 16) * 2.15 + majorArm * Math.PI + spurOffset;
    const spread = (Math.random() - 0.5) * (0.34 + dist * 0.35);
    const palette = dist < 0.16
      ? ["#fde68a", "#fed7aa", "#e0f2fe"]
      : ["#7dd3fc", "#93c5fd", "#c4b5fd", "#f472b6", "#f8fafc"];
    return {
      dist,
      angle: logSpiral + spread,
      barScale: 1,
      r: 0.5 + Math.random() * 1.55,
      a: 0.2 + Math.random() * 0.68,
      color: palette[Math.floor(Math.random() * palette.length)]
    };
  });

  const galaxyNebulae = Array.from({ length: 28 }, (_, i) => {
    const dist = 0.11 + (i / 28) * 0.32;
    const arm = i % 2;
    const angle = Math.log(1 + dist * 16) * 2.15 + arm * Math.PI + (Math.random() - 0.5) * 0.22;
    return {
      dist,
      angle,
      size: 10 + Math.random() * 18,
      color: i % 3 === 0 ? "rgba(244, 114, 182, 0.16)" : "rgba(56, 189, 248, 0.14)"
    };
  });

  let selectedId = "m42";

  function selectTarget(item) {
    selectedId = item.id;
    if (targetNameEl) targetNameEl.textContent = item.name;
    if (targetTypeEl) targetTypeEl.textContent = item.kind;
    if (targetDescEl) targetDescEl.textContent = item.desc;
  }

  function renderQuickButtons() {
    if (!quickTargetsEl) return;
    const items = mode === "sky" ? SKY_TARGETS.slice(0, 6) : GALAXY_LANDMARKS;
    quickTargetsEl.innerHTML = items.map((item) => `
      <button class="filter-pill ${item.id === selectedId ? "is-active" : ""}" type="button" data-focus-id="${item.id}">${item.name.split(" (")[0]}</button>
    `).join("");

    quickTargetsEl.querySelectorAll("[data-focus-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = items.find((i) => i.id === btn.dataset.focusId);
        if (!found) return;
        selectTarget(found);
        renderQuickButtons();
      });
    });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || 800;
    height = canvas.clientHeight || 460;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getSkyPoint(nx, ny) {
    const shiftX = (timeOffsetHrs / 24) * 0.45;
    const x = (((nx + shiftX + panX) % 1) + 1) % 1 * width;
    const y = Math.max(0.05, Math.min(0.92, ny + panY * 0.4)) * height;
    return [x, y];
  }

  function drawSky(now) {
    const bg = ctx.createRadialGradient(width * 0.5, height * 0.25, 20, width * 0.5, height * 0.55, width * 0.8);
    bg.addColorStop(0, "#0b1433");
    bg.addColorStop(0.65, "#050918");
    bg.addColorStop(1, "#02040b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    if (showDso) {
      ctx.save();
      ctx.translate(width * 0.55, height * 0.45);
      ctx.rotate(-0.42);
      const mw = ctx.createLinearGradient(-width, 0, width, 0);
      mw.addColorStop(0, "transparent");
      mw.addColorStop(0.5, "rgba(99, 132, 235, 0.13)");
      mw.addColorStop(1, "transparent");
      ctx.fillStyle = mw;
      ctx.fillRect(-width, -90, width * 2, 180);
      ctx.restore();
    }

    bgStars.forEach((s) => {
      const [sx, sy] = getSkyPoint(s.x, s.y);
      const twinkle = 0.72 + Math.sin(now * 0.002 + s.phase) * 0.28;
      ctx.globalAlpha = s.a * twinkle;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (showConstellations) {
      CONSTELLATIONS.forEach((c) => {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.34)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        c.points.forEach(([px, py], i) => {
          const [x, y] = getSkyPoint(px, py);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        const [lx, ly] = getSkyPoint(c.points[0][0], c.points[0][1]);
        ctx.fillStyle = "rgba(159, 176, 208, 0.65)";
        ctx.font = '500 9px "DM Mono", monospace';
        ctx.fillText(c.name, lx + 8, ly - 8);
      });
    }

    SKY_TARGETS.forEach((t) => {
      const [x, y] = getSkyPoint(t.x, t.y);
      const active = t.id === selectedId;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, t.size * (active ? 4.2 : 2.6));
      glow.addColorStop(0, t.color);
      glow.addColorStop(1, "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, t.size * (active ? 4.2 : 2.6), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(x, y, t.size * 0.42, 0, Math.PI * 2);
      ctx.fill();

      if (active) {
        ctx.strokeStyle = "#b8f85c";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(x, y, t.size * 2.1, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = active ? "#b8f85c" : "#dbeafe";
      ctx.font = '500 10px "DM Mono", monospace';
      ctx.fillText(t.name.split(" (")[0], x + 11, y + 3);
    });

    // Horizon silhouette
    const hGrad = ctx.createLinearGradient(0, height - 46, 0, height);
    hGrad.addColorStop(0, "transparent");
    hGrad.addColorStop(1, "#03050c");
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, height - 46, width, 46);
  }

  function drawGalaxy(dt) {
    galaxyAngle += dt * 0.038;
    ctx.fillStyle = "#03050e";
    ctx.fillRect(0, 0, width, height);

    bgStars.forEach((s) => {
      ctx.globalAlpha = s.a * 0.45;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    const cx = width * 0.5 + panX * 140;
    const cy = height * 0.5 + panY * 100;
    const scale = Math.min(width, height) * 0.94;

    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 0.52);
    halo.addColorStop(0, "rgba(255, 247, 214, 0.72)");
    halo.addColorStop(0.14, "rgba(253, 224, 138, 0.34)");
    halo.addColorStop(0.32, "rgba(129, 140, 248, 0.16)");
    halo.addColorStop(0.62, "rgba(56, 189, 248, 0.07)");
    halo.addColorStop(1, "transparent");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, scale * 0.52, 0, Math.PI * 2);
    ctx.fill();

    // Central galactic bar glow
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(galaxyAngle + 0.45);
    const bar = ctx.createRadialGradient(0, 0, 2, 0, 0, scale * 0.15);
    bar.addColorStop(0, "rgba(255, 244, 214, 0.48)");
    bar.addColorStop(1, "transparent");
    ctx.fillStyle = bar;
    ctx.scale(1.65, 0.62);
    ctx.beginPath();
    ctx.arc(0, 0, scale * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    galaxyNebulae.forEach((neb) => {
      const a = neb.angle + galaxyAngle;
      const nx = cx + Math.cos(a) * neb.dist * scale;
      const ny = cy + Math.sin(a) * neb.dist * scale * 0.74;
      const ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, neb.size);
      ng.addColorStop(0, neb.color);
      ng.addColorStop(1, "transparent");
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(nx, ny, neb.size, 0, Math.PI * 2);
      ctx.fill();
    });

    spiralStars.forEach((s) => {
      const a = s.angle + galaxyAngle;
      const sx = cx + Math.cos(a) * s.dist * scale * (s.barScale || 1);
      const sy = cy + Math.sin(a) * s.dist * scale * 0.74;
      ctx.globalAlpha = s.a;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (showDso) {
      ctx.strokeStyle = "rgba(148, 173, 235, 0.14)";
      ctx.setLineDash([4, 6]);
      [0.2, 0.35, 0.48].forEach((ring) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, ring * scale, ring * scale * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);
    }

    GALAXY_LANDMARKS.forEach((lm) => {
      const baseAngle = Math.atan2(lm.ry, lm.rx);
      const baseR = Math.hypot(lm.rx, lm.ry);
      const lx = baseR === 0 ? cx : cx + Math.cos(baseAngle + galaxyAngle) * baseR * scale;
      const ly = baseR === 0 ? cy : cy + Math.sin(baseAngle + galaxyAngle) * baseR * scale * 0.72;
      lm._screenX = lx;
      lm._screenY = ly;

      const active = lm.id === selectedId;
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(lx, ly, active ? 6.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();

      if (active) {
        ctx.strokeStyle = "#b8f85c";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(lx, ly, 12, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = active ? "#b8f85c" : "#e2e8f0";
      ctx.font = '500 10px "DM Mono", monospace';
      ctx.fillText(lm.name.toUpperCase(), lx + 11, ly + 4);
    });
  }

  let dragging = false;
  let movedDist = 0;
  let lastX = 0;
  let lastY = 0;

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    movedDist = 0;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    movedDist += Math.hypot(dx, dy);
    panX += dx / width;
    panY += dy / height;
    lastX = e.clientX;
    lastY = e.clientY;
    if (hudCoords) {
      const az = Math.round(((180 - panX * 180) % 360 + 360) % 360);
      const alt = Math.max(5, Math.min(89, Math.round(42 + panY * 40)));
      hudCoords.textContent = mode === "sky" ? `AZ ${az}° · ALT +${alt}°` : "SCALE: 100,000 LIGHT-YEARS";
    }
  });

  window.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    if (movedDist > 8) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    if (mode === "sky") {
      let best = null;
      let bestDist = 36;
      SKY_TARGETS.forEach((t) => {
        const [tx, ty] = getSkyPoint(t.x, t.y);
        const d = Math.hypot(clickX - tx, clickY - ty);
        if (d < bestDist) {
          bestDist = d;
          best = t;
        }
      });
      if (best) {
        selectTarget(best);
        renderQuickButtons();
      }
    } else {
      let best = null;
      let bestDist = 36;
      GALAXY_LANDMARKS.forEach((lm) => {
        const d = Math.hypot(clickX - (lm._screenX || 0), clickY - (lm._screenY || 0));
        if (d < bestDist) {
          bestDist = d;
          best = lm;
        }
      });
      if (best) {
        selectTarget(best);
        renderQuickButtons();
      }
    }
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      mode = btn.dataset.skyMode;
      modeBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      panX = 0;
      panY = 0;

      const isStellarium = mode === "stellarium";
      canvas.hidden = isStellarium;
      if (stellariumFrame) {
        stellariumFrame.hidden = !isStellarium;
        if (isStellarium && !stellariumFrame.src) {
          stellariumFrame.src = "https://stellarium-web.org/";
        }
      }
      if (constBtn) constBtn.disabled = isStellarium;
      if (dsoBtn) dsoBtn.disabled = isStellarium;

      if (mode === "sky") {
        selectTarget(SKY_TARGETS[0]);
        if (hudMode) hudMode.innerHTML = 'MODE: <strong>NIGHT SKY DOME</strong> · DRAG TO PAN · CLICK ANY STAR OR OBJECT';
        if (hudCoords) hudCoords.textContent = "AZ 180° · ALT +42°";
      } else if (mode === "galaxy") {
        selectTarget(GALAXY_LANDMARKS[1]);
        if (hudMode) hudMode.innerHTML = 'MODE: <strong>MILKY WAY GALAXY</strong> · CLICK SPIRAL ARMS OR SOL';
        if (hudCoords) hudCoords.textContent = "SCALE: 100,000 LIGHT-YEARS";
      } else {
        if (targetNameEl) targetNameEl.textContent = "Stellarium Live Sky";
        if (targetTypeEl) targetTypeEl.textContent = "INTERACTIVE PLANETARIUM · IFRAME";
        if (targetDescEl) targetDescEl.textContent = "Explore the real-time night sky directly inside SSC Digital Interface System via Stellarium Web.";
        if (hudMode) hudMode.innerHTML = 'MODE: <strong>VIEW THE SKY (STELLARIUM)</strong> · INTERACTIVE PLANETARIUM';
        if (hudCoords) hudCoords.innerHTML = '<a href="https://stellarium-web.org/" target="_blank" rel="noopener noreferrer" style="color: var(--accent);">OPEN FULLSCREEN ↗</a>';
      }
      renderQuickButtons();
    });
  });

  constBtn?.addEventListener("click", () => {
    showConstellations = !showConstellations;
    constBtn.classList.toggle("is-active", showConstellations);
    constBtn.setAttribute("aria-pressed", String(showConstellations));
    constBtn.textContent = `CONSTELLATIONS: ${showConstellations ? "ON" : "OFF"}`;
  });

  dsoBtn?.addEventListener("click", () => {
    showDso = !showDso;
    dsoBtn.classList.toggle("is-active", showDso);
    dsoBtn.setAttribute("aria-pressed", String(showDso));
    dsoBtn.textContent = `DEEP SKY & ARMS: ${showDso ? "ON" : "OFF"}`;
  });

  timeSlider?.addEventListener("input", () => {
    timeOffsetHrs = Number(timeSlider.value);
    if (timeLabel) timeLabel.textContent = `${timeOffsetHrs >= 0 ? "+" : ""}${timeOffsetHrs.toFixed(1)} HRS`;
  });

  let prev = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    if (mode === "sky") drawSky(now);
    else if (mode === "galaxy") drawGalaxy(dt);
    requestAnimationFrame(frame);
  }

  const bootNightSky = () => {
    window.addEventListener("resize", resize);
    resize();
    selectTarget(SKY_TARGETS[0]);
    renderQuickButtons();
    requestAnimationFrame(frame);
  };
  if (document.documentElement.classList.contains("ssc-time-arriving")) {
    requestAnimationFrame(bootNightSky);
  } else {
    bootNightSky();
  }
})();
