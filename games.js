(() => {
  const canvas = document.getElementById("arcade-canvas");
  if (!canvas) return;
  const canvas3d = document.getElementById("arcade-canvas-3d");
  const stageShell = document.getElementById("arcade-stage-shell");
  const overlayHint = document.getElementById("stage-overlay-hint");
  const menuBtn = document.getElementById("stage-menu-btn");
  const audioBtn = document.getElementById("arcade-audio-btn");
  const expandBtn = document.getElementById("arcade-fullscreen-btn");
  const overlayEl = document.getElementById("arcade-overlay");
  const modalEl = document.getElementById("arcade-modal");
  const recordListEl = document.getElementById("arcade-record-list");
  const ctx = canvas.getContext("2d");

  const tabs = document.querySelectorAll("[data-game]");
  const hudLeft = document.getElementById("arcade-hud-left");
  const hudMid = document.getElementById("arcade-hud-mid");
  const hudBest = document.getElementById("arcade-hud-best");
  const badgeEl = document.getElementById("game-badge");
  const titleEl = document.getElementById("game-title");
  const descEl = document.getElementById("game-desc");
  const padBtns = document.querySelectorAll("[data-pad]");

  const BEST_KEY = "orbital.arcadeBest.v1";
  const SFX_KEY = "ssc.arcadeSfx.v1";
  let bestScores = {};
  let sfxEnabled = true;
  try {
    bestScores = JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
    const savedSfx = localStorage.getItem(SFX_KEY);
    if (savedSfx === "0") sfxEnabled = false;
  } catch {}

  /* ---------------- PROCEDURAL WEB AUDIO SYNTH ---------------- */
  let audioCtx = null;
  function getAudio() {
    if (!sfxEnabled) return null;
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch {
      return null;
    }
  }

  function playTone(freq, endFreq, dur = 0.14, type = "sine", vol = 0.08, delay = 0) {
    const ac = getAudio();
    if (!ac) return;
    try {
      const t0 = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {}
  }

  const SFX = {
    laser: () => playTone(880, 260, 0.09, "triangle", 0.045),
    shield: () => {
      playTone(220, 620, 0.22, "sine", 0.07);
      playTone(440, 880, 0.25, "triangle", 0.04, 0.04);
    },
    sonar: () => {
      playTone(1040, 740, 0.36, "sine", 0.075);
      playTone(1560, 1180, 0.28, "sine", 0.03, 0.05);
    },
    pickup: () => {
      playTone(587, 880, 0.11, "sine", 0.065);
      playTone(880, 1175, 0.14, "triangle", 0.055, 0.07);
    },
    launch: () => playTone(180, 520, 0.24, "sawtooth", 0.05),
    boom: () => {
      playTone(135, 36, 0.36, "sawtooth", 0.1);
      playTone(85, 32, 0.42, "triangle", 0.08, 0.03);
    },
    win: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, f, 0.22, "triangle", 0.065, i * 0.08));
    }
  };
  window.SSCAudio = SFX;

  function syncAudioUi() {
    if (!audioBtn) return;
    audioBtn.textContent = sfxEnabled ? "SFX: ON" : "SFX: OFF";
    audioBtn.setAttribute("aria-pressed", String(sfxEnabled));
  }
  syncAudioUi();
  audioBtn?.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    try { localStorage.setItem(SFX_KEY, sfxEnabled ? "1" : "0"); } catch {}
    syncAudioUi();
    if (sfxEnabled) SFX.pickup();
  });

  expandBtn?.addEventListener("click", () => {
    if (!stageShell) return;
    const expanded = stageShell.classList.toggle("is-expanded");
    document.body.classList.toggle("arcade-expanded-lock", expanded);
    expandBtn.textContent = expanded ? "Exit Wide" : "Expand";
    setTimeout(() => {
      resize();
      window.dispatchEvent(new Event("resize"));
    }, 30);
  });

  function saveBest(gameId, score) {
    const clean = Math.max(0, Math.floor(score));
    const wasBeat = clean > (bestScores[gameId] || 0);
    if (wasBeat) {
      bestScores[gameId] = clean;
      try { localStorage.setItem(BEST_KEY, JSON.stringify(bestScores)); } catch {}
    }
    if (activeGame === gameId && hudBest) {
      hudBest.innerHTML = `BEST: <strong>${bestScores[gameId] || 0}</strong>`;
    }
    renderRecordBoard();
    return wasBeat;
  }

  let width = 880;
  let height = 500;
  let dpr = 1;
  let activeGame = "lander";
  let phase = "menu"; // menu | playing | ending | summary
  let endingTimer = 0;
  let endingPayload = null;
  let screenShake = 0;

  const keys = { left: false, right: false, up: false, down: false, action: false };
  const is3dGame = (id) => id === "docking3d" || id === "canyon3d";
  const GAME_ORDER = ["lander", "asteroids", "slingshot", "transit", "docking3d", "canyon3d", "europa"];

  const stars = Array.from({ length: 160 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.55 + Math.random() * 1.55,
    s: 0.4 + Math.random() * 1.35,
    tw: Math.random() * Math.PI * 2,
    tint: i % 5 === 0 ? "gold" : i % 3 === 0 ? "cyan" : "white"
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(320, canvas.clientWidth || 880);
    height = Math.max(260, canvas.clientHeight || 500);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (activeGame === "lander" && lander.terrain.length === 0) buildLunarTerrain();
  }

  const GAME_META = {
    lander: {
      short: "01 · Rocket Lander",
      badge: "GAME 01 · PHYSICS LANDER",
      title: "Rocket Lunar Lander",
      desc: "Descend over cratered lunar ridges onto the lit pad. Fire retro-thrusters cleanly and touch down upright under 2.25 velocity.",
      goal: "TARGET: Soft touchdown on illuminated pad",
      controls: [["← / →", "RCS Rotate"], ["↑ / Space", "Main Engine"]],
      overlay: "PHYSICS · LUNAR DESCENT"
    },
    asteroids: {
      short: "02 · Asteroid Hyper-Run",
      badge: "GAME 02 · BLASTER DODGE",
      title: "Asteroid Hyper-Run",
      desc: "Weave through spinning faceted meteors, blast boulders with wingtip pulse cannons, grab plasma cores, and pop your shockwave shield.",
      goal: "TARGET: Blast & dodge to 650 pts",
      controls: [["← / →", "Bank"], ["↑ / W", "Blasters"], ["Space", "Shockwave"]],
      overlay: "ARCADE · ASTEROID FIELD"
    },
    slingshot: {
      short: "03 · Gravity Slingshot",
      badge: "GAME 03 · ORBITAL MECHANICS",
      title: "Gravity Slingshot",
      desc: "Pull back to plot your curved trajectory arc around the star's gravity well, thread the flare bonus, and lock into the target beacon.",
      goal: "TARGET: Slingshot probe into target ring",
      controls: [["Drag back", "Plot Orbit"], ["Release", "Launch Probe"]],
      overlay: "PHYSICS · GRAVITY WELL"
    },
    transit: {
      short: "04 · Exoplanet Hunter",
      badge: "GAME 04 · PHOTOMETRY MONITOR",
      title: "Exoplanet Transit Hunter",
      desc: "Track the telescope starlight flux curve in real time. Fire the spectrometer right as the exoplanet's shadow dips into the scan gate.",
      goal: "TARGET: Confirm 3 planetary transits",
      controls: [["Space / Click", "Lock Transit"]],
      overlay: "OBSERVATORY · LIGHT CURVE"
    },
    docking3d: {
      short: "05 · Orbital Docking",
      badge: "GAME 05 · 3D THIRD-PERSON DOCKING",
      title: "3D Orbital Docking",
      desc: "Pilot your spacecraft in third-person chase view above Earth. Choose your docking rocket and rendezvous with the ISS, Sputnik-1, Gateway, or JWST.",
      goal: "TARGET: Line up sightline (<1.15m) & hard-latch",
      controls: [["WASD / Arrows", "RCS Lateral"], ["Space", "Forward Burn"]],
      overlay: "3D WEBGL · THIRD-PERSON CHASE"
    },
    canyon3d: {
      short: "06 · Asteroid Canyon",
      badge: "GAME 06 · 3D WEBGL INTERCEPTOR",
      title: "3D Asteroid Canyon",
      desc: "Carve through a deep-space asteroid canyon at hyper-speed, vaporize rocks with twin blasters, and thread glowing boost gates.",
      goal: "TARGET: Clear 1,200m canyon corridor",
      controls: [["WASD / Arrows", "Bank Flight"], ["Space", "Twin Lasers"]],
      overlay: "3D WEBGL · CANYON RUN"
    },
    europa: {
      short: "07 · Europa Deep Dive",
      badge: "GAME 07 · SUBSURFACE OCEAN",
      title: "Europa Deep Dive",
      desc: "Navigate beneath Europa's fractured ice shell. Sweep your submarine floodlight, ping active sonar, and harvest hydrothermal mineral cores.",
      goal: "TARGET: Collect 5 golden mineral cores",
      controls: [["WASD / Arrows", "Sub Thrust"], ["Space", "Sonar Ping"]],
      overlay: "OCEAN PROBE · EUROPA"
    }
  };

  /* ---------------- SHARED GRAPHICS & FX HELPERS ---------------- */
  const floatTexts = [];
  function spawnText(x, y, text, color = "#38bdf8") {
    floatTexts.push({ x, y, vy: -38, life: 0.95, maxLife: 0.95, text, color });
  }
  function updateFloatTexts(dt) {
    for (let i = floatTexts.length - 1; i >= 0; i -= 1) {
      const f = floatTexts[i];
      f.y += f.vy * dt;
      f.life -= dt;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }
  }
  function drawFloatTexts() {
    if (!floatTexts.length) return;
    ctx.save();
    ctx.font = "700 12px 'DM Mono', monospace";
    ctx.textAlign = "center";
    floatTexts.forEach((f) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life / f.maxLife));
      ctx.fillStyle = f.color;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 10;
      ctx.fillText(f.text, f.x, f.y);
    });
    ctx.restore();
  }

  function spawnBurst(list, x, y, color, count = 20, speed = 220) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = (0.28 + Math.random() * 0.95) * speed;
      list.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 1.8 + Math.random() * 3.8,
        life: 0.65 + Math.random() * 0.6,
        maxLife: 1.25,
        color
      });
    }
  }

  function updateFxParticles(list, dt, drag = 0.25) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const p = list[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(drag, dt);
      p.vy *= Math.pow(drag, dt);
      p.life -= dt;
      if (p.life <= 0) list.splice(i, 1);
    }
  }

  function drawFxParticles(list) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    list.forEach((p) => {
      const a = Math.max(0, Math.min(1, p.life / (p.maxLife || 1)));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.4 + a * 0.65), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawDeepSpaceBackdrop(nebulaA = "rgba(56, 189, 248, 0.10)", nebulaB = "rgba(232, 185, 79, 0.08)", warp = 0) {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, "#02050f");
    bg.addColorStop(0.55, "#050b1c");
    bg.addColorStop(1, "#081026");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const g1 = ctx.createRadialGradient(width * 0.22, height * 0.28, 12, width * 0.22, height * 0.28, width * 0.45);
    g1.addColorStop(0, nebulaA);
    g1.addColorStop(1, "transparent");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, width, height);

    const g2 = ctx.createRadialGradient(width * 0.78, height * 0.66, 16, width * 0.78, height * 0.66, width * 0.42);
    g2.addColorStop(0, nebulaB);
    g2.addColorStop(1, "transparent");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, width, height);

    const now = performance.now() * 0.001;
    stars.forEach((s) => {
      const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(now * 1.9 * s.s + s.tw));
      const sy = warp > 0 ? ((s.y * height + performance.now() * warp * s.s) % height) : s.y * height;
      const sx = s.x * width;
      ctx.fillStyle = s.tint === "gold"
        ? `rgba(253, 230, 138, ${(tw * 0.78).toFixed(2)})`
        : s.tint === "cyan"
          ? `rgba(125, 211, 252, ${(tw * 0.72).toFixed(2)})`
          : `rgba(241, 245, 249, ${(tw * 0.66).toFixed(2)})`;
      if (warp > 0) {
        ctx.fillRect(sx, sy, s.r * 1.15, Math.max(2, s.r * (warp > 0.2 ? 18 : 4.2)));
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function drawHudMeter(x, y, w, label, pct, color) {
    const clamped = Math.max(0, Math.min(1, pct));
    ctx.save();
    ctx.fillStyle = "rgba(7, 12, 26, 0.72)";
    ctx.strokeStyle = "rgba(148, 173, 235, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 24, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(226, 232, 240, 0.76)";
    ctx.font = "600 9px 'DM Mono', monospace";
    ctx.fillText(label, x + 9, y + 15);

    const barX = x + 56;
    const barW = Math.max(20, w - 65);
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.beginPath();
    ctx.roundRect(barX, y + 9, barW, 6, 3);
    ctx.fill();

    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.roundRect(barX, y + 9, barW * clamped, 6, 3);
    ctx.fill();
    ctx.restore();
  }

  function drawEndingBanner(text, color, progress) {
    ctx.save();
    const alpha = Math.min(1, progress * 3.5) * (progress > 0.85 ? (1 - progress) / 0.15 : 1);
    const fontSize = Math.max(24, Math.min(40, Math.round(width * 0.048)));
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = `800 ${fontSize}px Manrope, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = color;
    ctx.shadowBlur = 28;
    ctx.fillStyle = color;
    ctx.fillText(text, width / 2, height * 0.34 - progress * 14);
    ctx.restore();
  }

  function drawRingPulse(x, y, radius, color, alpha, lineWidth = 3.5) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------------- OVERLAY UI: MENU & SUMMARY ---------------- */
  function renderRecordBoard() {
    if (!recordListEl) return;
    recordListEl.innerHTML = GAME_ORDER.map((id) => {
      const m = GAME_META[id];
      const active = id === activeGame ? " is-active" : "";
      return `<button class="arcade-record-row${active}" type="button" data-pick-game="${id}"><span>${m.short}</span><strong>${bestScores[id] || 0}</strong></button>`;
    }).join("");
    recordListEl.querySelectorAll("[data-pick-game]").forEach((btn) => {
      btn.addEventListener("click", () => switchGame(btn.dataset.pickGame));
    });
  }

  function hideOverlay() {
    overlayEl?.classList.remove("is-visible");
    if (menuBtn) menuBtn.hidden = false;
  }

  const DOCKING_CRAFTS = [
    { id: "dragon", label: "Crew Dragon" },
    { id: "soyuz", label: "Soyuz Orbital" },
    { id: "apollo", label: "Apollo CSM" }
  ];
  const DOCKING_TARGETS = [
    { id: "iss", label: "ISS Station" },
    { id: "sputnik", label: "Sputnik-1" },
    { id: "gateway", label: "Gateway" },
    { id: "jwst", label: "JWST" }
  ];
  const dockingPrefs = { craftId: "dragon", targetId: "iss" };

  function showMenuOverlay() {
    phase = "menu";
    endingTimer = 0;
    floatTexts.length = 0;
    if (is3dGame(activeGame)) window.OrbitalGames3D?.showMenu();
    const meta = GAME_META[activeGame];
    if (!modalEl || !overlayEl) return;
    modalEl.className = "arcade-modal";
    const keyChips = meta.controls.map(([k, v]) => `<span class="arcade-key-chip"><b>${k}</b> ${v}</span>`).join("");

    let dockingPickerHtml = "";
    if (activeGame === "docking3d") {
      const liveCfg = window.OrbitalGames3D?.getDockingConfig?.();
      if (liveCfg?.craftId) dockingPrefs.craftId = liveCfg.craftId;
      if (liveCfg?.targetId) dockingPrefs.targetId = liveCfg.targetId;
      const craftBtns = DOCKING_CRAFTS.map((c) =>
        `<button class="arcade-pick-btn${c.id === dockingPrefs.craftId ? " is-active" : ""}" type="button" data-pick-craft="${c.id}">${c.label}</button>`
      ).join("");
      const targetBtns = DOCKING_TARGETS.map((t) =>
        `<button class="arcade-pick-btn${t.id === dockingPrefs.targetId ? " is-active" : ""}" type="button" data-pick-target="${t.id}">${t.label}</button>`
      ).join("");
      dockingPickerHtml = `
        <div class="arcade-docking-config">
          <div class="arcade-pick-group">
            <span class="arcade-pick-label">PLAYER ROCKET</span>
            <div class="arcade-pick-row">${craftBtns}</div>
          </div>
          <div class="arcade-pick-group">
            <span class="arcade-pick-label">ORBITAL TARGET</span>
            <div class="arcade-pick-row">${targetBtns}</div>
          </div>
        </div>
      `;
    }

    modalEl.innerHTML = `
      <span class="arcade-modal-kicker">${meta.badge}</span>
      <h2>${meta.title}</h2>
      <p class="arcade-modal-desc">${meta.desc}</p>
      <p class="arcade-modal-goal">${meta.goal}</p>
      ${dockingPickerHtml}
      <div class="arcade-keys-row">${keyChips}</div>
      <div class="arcade-modal-actions">
        <button class="button button-primary" type="button" id="arcade-start-btn">Launch Mission ▸</button>
      </div>
      <span class="arcade-modal-foot">PERSONAL BEST: <strong>${bestScores[activeGame] || 0}</strong> · PRESS ENTER TO LAUNCH</span>
    `;
    overlayEl.classList.add("is-visible");
    if (menuBtn) menuBtn.hidden = true;
    document.getElementById("arcade-start-btn")?.addEventListener("click", () => startGame(false));

    if (activeGame === "docking3d") {
      modalEl.querySelectorAll("[data-pick-craft]").forEach((btn) => {
        btn.addEventListener("click", () => {
          dockingPrefs.craftId = btn.dataset.pickCraft;
          window.OrbitalGames3D?.setDockingConfig({ craftId: dockingPrefs.craftId });
          modalEl.querySelectorAll("[data-pick-craft]").forEach((b) => b.classList.toggle("is-active", b === btn));
        });
      });
      modalEl.querySelectorAll("[data-pick-target]").forEach((btn) => {
        btn.addEventListener("click", () => {
          dockingPrefs.targetId = btn.dataset.pickTarget;
          window.OrbitalGames3D?.setDockingConfig({ targetId: dockingPrefs.targetId });
          modalEl.querySelectorAll("[data-pick-target]").forEach((b) => b.classList.toggle("is-active", b === btn));
        });
      });
    }
  }

  function showSummaryOverlay(payload) {
    phase = "summary";
    if (!modalEl || !overlayEl || !payload) return;
    const tone = payload.win ? "arcade-modal--win" : "arcade-modal--loss";
    const kicker = payload.win
      ? (payload.isNewBest ? "★ NEW RECORD · MISSION COMPLETE" : "✓ MISSION COMPLETE")
      : "✕ MISSION FAILED";
    modalEl.className = `arcade-modal ${tone}`;
    const statsHtml = (payload.stats || [])
      .map((s) => `<div class="arcade-stat-box"><strong>${s.value}</strong><span>${s.label}</span></div>`)
      .join("");
    const primaryBtn = payload.win && payload.canNext
      ? `<button class="button button-primary" type="button" id="arcade-next-btn">Next Level ▸</button>
         <button class="button button-ghost" type="button" id="arcade-retry-btn">Replay</button>`
      : `<button class="button button-primary" type="button" id="arcade-retry-btn">Try Again ↻</button>`;

    modalEl.innerHTML = `
      <span class="arcade-modal-kicker">${kicker}</span>
      <h2>${payload.title}</h2>
      <p class="arcade-modal-desc">${payload.subtitle}</p>
      <div class="arcade-stats-grid">${statsHtml}</div>
      <div class="arcade-modal-actions">
        ${primaryBtn}
        <button class="button button-ghost" type="button" id="arcade-menu-back-btn">Briefing</button>
      </div>
    `;
    overlayEl.classList.add("is-visible");
    if (menuBtn) menuBtn.hidden = true;
    document.getElementById("arcade-next-btn")?.addEventListener("click", () => startGame(true));
    document.getElementById("arcade-retry-btn")?.addEventListener("click", () => startGame(false));
    document.getElementById("arcade-menu-back-btn")?.addEventListener("click", () => {
      resetGameState(activeGame, false);
      showMenuOverlay();
    });
  }

  function triggerEnding(duration, payload) {
    phase = "ending";
    endingTimer = duration;
    endingPayload = payload;
    if (payload.win) SFX.win();
    else SFX.boom();
  }

  function startGame(nextLevel = false) {
    getAudio();
    SFX.launch();
    hideOverlay();
    clearInputs();
    floatTexts.length = 0;
    if (is3dGame(activeGame)) {
      phase = "playing";
      window.OrbitalGames3D?.start(nextLevel);
      return;
    }
    phase = "playing";
    resetGameState(activeGame, nextLevel);
  }

  function clearInputs() {
    keys.left = keys.right = keys.up = keys.down = keys.action = false;
    ["left", "right", "up", "down", "action"].forEach((k) => window.OrbitalGames3D?.setInput(k, false));
  }

  /* ---------------- 1. ROCKET LUNAR LANDER (REMAKED) ---------------- */
  const lander = {
    x: 200, y: 70, vx: 1.1, vy: 0, angle: 0, fuel: 100, score: 0, level: 1,
    state: "playing", padX: 400, padW: 112, groundY: 440,
    terrain: [], craters: [], particles: [], rcsPuffs: [], fx: [], endProgress: 0, win: false, reason: ""
  };

  function buildLunarTerrain() {
    const gy = height - 46;
    lander.groundY = gy;
    const pts = [];
    const segs = 28;
    const step = width / segs;
    for (let i = 0; i <= segs; i += 1) {
      const px = i * step;
      const insidePad = px >= lander.padX - 10 && px <= lander.padX + lander.padW + 10;
      const ridge = insidePad
        ? gy
        : gy - 8 - Math.abs(Math.sin(i * 1.15 + lander.level * 1.7)) * 46 - (Math.cos(i * 2.4) * 10 + 10);
      pts.push({ x: px, y: Math.min(height - 20, ridge) });
    }
    lander.terrain = pts;
    lander.craters = Array.from({ length: 7 }, (_, i) => ({
      x: (i + 0.5) * (width / 7) + (Math.random() - 0.5) * 30,
      rx: 14 + Math.random() * 18
    })).filter((c) => c.x < lander.padX - 24 || c.x > lander.padX + lander.padW + 24);
  }

  function getTerrainYAt(px) {
    if (px >= lander.padX && px <= lander.padX + lander.padW) return lander.groundY;
    for (let i = 0; i < lander.terrain.length - 1; i += 1) {
      const a = lander.terrain[i];
      const b = lander.terrain[i + 1];
      if (px >= a.x && px <= b.x) {
        const t = (px - a.x) / Math.max(1, b.x - a.x);
        return a.y + (b.y - a.y) * t;
      }
    }
    return lander.groundY;
  }

  function resetLander(keepScore = false) {
    if (!keepScore) {
      lander.score = 0;
      lander.level = 1;
    } else {
      lander.level += 1;
    }
    lander.padW = Math.max(72, 128 - lander.level * 9);
    lander.padX = 88 + Math.random() * Math.max(80, width - 176 - lander.padW);
    buildLunarTerrain();
    lander.x = 90 + Math.random() * Math.max(90, width - 180);
    lander.y = 66;
    lander.vx = (Math.random() - 0.5) * 1.4;
    lander.vy = 0;
    lander.angle = 0;
    lander.fuel = 100;
    lander.state = "playing";
    lander.particles = [];
    lander.rcsPuffs = [];
    lander.fx = [];
    lander.endProgress = 0;
    lander.win = false;
    lander.reason = "";
  }

  function updateLander(dt) {
    const gy = lander.groundY || height - 46;
    updateFxParticles(lander.fx, dt, 0.35);

    if (phase === "menu") {
      lander.x = width * 0.5 + Math.sin(performance.now() * 0.0009) * 84;
      lander.y = height * 0.36 + Math.cos(performance.now() * 0.0016) * 16;
      lander.angle = Math.sin(performance.now() * 0.0009) * 0.08;
      return;
    }
    if (phase === "ending") {
      lander.endProgress = Math.min(1, 1 - endingTimer / 1.45);
      return;
    }
    if (phase !== "playing") return;

    if (keys.left) {
      lander.angle -= 2.45 * dt;
      if (Math.random() < 0.45) lander.rcsPuffs.push({ x: lander.x + 11, y: lander.y - 6, vx: 45, vy: -15, life: 0.35 });
    }
    if (keys.right) {
      lander.angle += 2.45 * dt;
      if (Math.random() < 0.45) lander.rcsPuffs.push({ x: lander.x - 11, y: lander.y - 6, vx: -45, vy: -15, life: 0.35 });
    }

    const thrusting = (keys.action || keys.up) && lander.fuel > 0;
    if (thrusting) {
      const thrust = 5.0 * dt;
      lander.vx += Math.sin(lander.angle) * thrust;
      lander.vy -= Math.cos(lander.angle) * thrust;
      lander.fuel = Math.max(0, lander.fuel - 18 * dt);
      for (let i = 0; i < 3; i += 1) {
        lander.particles.push({
          x: lander.x - Math.sin(lander.angle) * 18,
          y: lander.y + Math.cos(lander.angle) * 18,
          vx: -Math.sin(lander.angle) * (2.6 + Math.random()) + (Math.random() - 0.5) * 1.4,
          vy: Math.cos(lander.angle) * (2.6 + Math.random()) + Math.random() * 1.2,
          life: 0.8 + Math.random() * 0.35,
          color: i === 0 ? "#ffffff" : Math.random() < 0.5 ? "#fbbf24" : "#38bdf8"
        });
      }
      // Regolith dust kick-up when flying low over surface
      if (gy - lander.y < 110) {
        lander.particles.push({
          x: lander.x + (Math.random() - 0.5) * 26,
          y: gy - 3,
          vx: (Math.random() - 0.5) * 3.8,
          vy: -0.6 - Math.random() * 1.2,
          life: 0.55,
          color: "rgba(148, 163, 184, 0.75)"
        });
      }
    }

    lander.vy += 1.9 * dt;
    lander.x += lander.vx * 60 * dt;
    lander.y += lander.vy * 60 * dt;

    if (lander.x < 24) { lander.x = 24; lander.vx *= -0.4; }
    if (lander.x > width - 24) { lander.x = width - 24; lander.vx *= -0.4; }

    for (let i = lander.particles.length - 1; i >= 0; i -= 1) {
      const p = lander.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 2.1;
      if (p.life <= 0) lander.particles.splice(i, 1);
    }
    for (let i = lander.rcsPuffs.length - 1; i >= 0; i -= 1) {
      const r = lander.rcsPuffs[i];
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.life -= dt;
      if (r.life <= 0) lander.rcsPuffs.splice(i, 1);
    }

    const surfY = getTerrainYAt(lander.x);
    if (lander.y + 18 >= surfY) {
      lander.y = surfY - 18;
      const speed = Math.hypot(lander.vx, lander.vy);
      const onPad = lander.x >= lander.padX + 10 && lander.x <= lander.padX + lander.padW - 10;
      const upright = Math.abs(Math.sin(lander.angle)) < 0.28;
      const win = onPad && speed < 2.25 && upright;
      lander.state = win ? "landed" : "crashed";
      lander.win = win;
      lander.endProgress = 0;

      if (win) {
        const bonus = Math.round(140 + lander.fuel * 2.2 + (2.25 - speed) * 45);
        lander.score += bonus;
        const isNewBest = saveBest("lander", lander.score);
        spawnBurst(lander.fx, lander.x, gy - 6, "#34d399", 30, 220);
        spawnBurst(lander.fx, lander.x, gy - 8, "#fbbf24", 18, 170);
        spawnText(lander.x, lander.y - 34, `+${bonus}`, "#34d399");
        triggerEnding(1.45, {
          win: true,
          title: `Touchdown! Pad #${lander.level}`,
          subtitle: "Precision vertical descent locked cleanly onto the landing platform.",
          isNewBest,
          canNext: true,
          stats: [
            { label: "SCORE", value: String(lander.score) },
            { label: "TOUCHDOWN ΔV", value: `${speed.toFixed(2)}` },
            { label: "FUEL LEFT", value: `${Math.round(lander.fuel)}%` }
          ]
        });
      } else {
        screenShake = 0.58;
        lander.reason = !onPad
          ? "Touched down off-pad on jagged lunar regolith."
          : !upright
            ? "Pitch angle exceeded safe leg limits."
            : "Descent velocity exceeded landing strut tolerance.";
        spawnBurst(lander.fx, lander.x, lander.y, "#f87171", 36, 290);
        spawnBurst(lander.fx, lander.x, lander.y, "#fbbf24", 20, 190);
        triggerEnding(1.45, {
          win: false,
          title: "Hard Impact",
          subtitle: lander.reason,
          isNewBest: false,
          canNext: false,
          stats: [
            { label: "SCORE", value: String(lander.score) },
            { label: "SPEED", value: `${speed.toFixed(2)}` },
            { label: "BEST", value: String(bestScores.lander || 0) }
          ]
        });
      }
      return;
    }

    const speed = Math.hypot(lander.vx, lander.vy).toFixed(2);
    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${lander.score}</strong> · PAD #${lander.level}`;
    if (hudMid) hudMid.innerHTML = `FUEL: <strong>${Math.round(lander.fuel)}%</strong> · VEL: <strong>${speed}</strong>`;
  }

  function drawLander() {
    drawDeepSpaceBackdrop("rgba(56, 189, 248, 0.11)", "rgba(232, 185, 79, 0.08)");
    const gy = lander.groundY || height - 46;

    // Distant illuminated Earth crescent
    ctx.save();
    const ex = width * 0.82;
    const ey = height * 0.22;
    const eg = ctx.createRadialGradient(ex - 10, ey - 10, 4, ex, ey, 34);
    eg.addColorStop(0, "#60a5fa");
    eg.addColorStop(0.65, "#1d4ed8");
    eg.addColorStop(1, "#061029");
    ctx.fillStyle = eg;
    ctx.shadowColor = "rgba(56, 189, 248, 0.45)";
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(ex, ey, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Lunar cratered ridge polygon
    ctx.save();
    const groundGrad = ctx.createLinearGradient(0, gy - 50, 0, height);
    groundGrad.addColorStop(0, "#24304d");
    groundGrad.addColorStop(0.35, "#141d35");
    groundGrad.addColorStop(1, "#090d1b");
    ctx.fillStyle = groundGrad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    if (lander.terrain.length) {
      lander.terrain.forEach((pt) => ctx.lineTo(pt.x, pt.y));
    } else {
      ctx.lineTo(0, gy);
      ctx.lineTo(width, gy);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 173, 235, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    lander.craters.forEach((c) => {
      const cy = getTerrainYAt(c.x) + 14;
      ctx.fillStyle = "rgba(4, 7, 18, 0.45)";
      ctx.beginPath();
      ctx.ellipse(c.x, cy, c.rx, c.rx * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Illuminated Recessed Landing Pad
    const padColor = phase === "ending" ? (lander.win ? "#34d399" : "#f87171") : "#38bdf8";
    const alignedPad = lander.x >= lander.padX + 10 && lander.x <= lander.padX + lander.padW - 10;
    const speedSafe = Math.hypot(lander.vx, lander.vy) < 2.25;
    ctx.save();
    const beamGrad = ctx.createLinearGradient(0, gy - 56, 0, gy);
    beamGrad.addColorStop(0, "transparent");
    beamGrad.addColorStop(1, alignedPad ? "rgba(52, 211, 153, 0.22)" : "rgba(56, 189, 248, 0.16)");
    ctx.fillStyle = beamGrad;
    ctx.fillRect(lander.padX, gy - 56, lander.padW, 56);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(lander.padX - 4, gy - 2, lander.padW + 8, 9);
    ctx.fillStyle = alignedPad && speedSafe ? "#34d399" : padColor;
    ctx.shadowColor = alignedPad && speedSafe ? "#34d399" : padColor;
    ctx.shadowBlur = 14;
    ctx.fillRect(lander.padX, gy - 4, lander.padW, 4);
    // Pad beacon posts
    [lander.padX + 2, lander.padX + lander.padW - 4].forEach((bx) => {
      ctx.fillRect(bx, gy - 14, 3, 12);
    });
    ctx.restore();

    // RCS & Plume particles
    lander.rcsPuffs.forEach((r) => {
      ctx.fillStyle = `rgba(186, 230, 253, ${(r.life * 1.4).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    lander.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Multi-part Apollo Lunar Module
    if (lander.state !== "crashed") {
      ctx.save();
      ctx.translate(lander.x, lander.y);
      ctx.rotate(lander.angle);

      // Thruster shock diamond if burning
      if (phase === "playing" && (keys.action || keys.up) && lander.fuel > 0) {
        const fl = 14 + Math.random() * 14;
        const plume = ctx.createLinearGradient(0, 12, 0, 12 + fl);
        plume.addColorStop(0, "#ffffff");
        plume.addColorStop(0.35, "#38bdf8");
        plume.addColorStop(1, "transparent");
        ctx.fillStyle = plume;
        ctx.beginPath();
        ctx.moveTo(-6, 12);
        ctx.lineTo(6, 12);
        ctx.lineTo(0, 12 + fl);
        ctx.closePath();
        ctx.fill();
      }

      // Telescopic struts & footpads
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-9, 7); ctx.lineTo(-15, 17);
      ctx.moveTo(9, 7); ctx.lineTo(15, 17);
      ctx.moveTo(-18, 17); ctx.lineTo(-11, 17);
      ctx.moveTo(11, 17); ctx.lineTo(18, 17);
      ctx.stroke();

      // Gold foil descent stage
      ctx.fillStyle = "#d99b26";
      ctx.fillRect(-10, 2, 20, 9);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(-7, 2, 14, 9);

      // Engine bell
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.moveTo(-4, 11); ctx.lineTo(4, 11); ctx.lineTo(6, 15); ctx.lineTo(-6, 15);
      ctx.closePath();
      ctx.fill();

      // Silver pressurized ascent cabin
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(-8, 2); ctx.lineTo(-10, -7); ctx.lineTo(-5, -15); ctx.lineTo(5, -15); ctx.lineTo(10, -7); ctx.lineTo(8, 2);
      ctx.closePath();
      ctx.fill();

      // Cockpit viewport + antenna
      ctx.fillStyle = lander.win && phase === "ending" ? "#34d399" : "#38bdf8";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, -6, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(3, -15); ctx.lineTo(6, -21);
      ctx.stroke();
      ctx.restore();
    }

    if (phase === "playing") {
      const spd = Math.hypot(lander.vx, lander.vy);
      drawHudMeter(14, 48, 170, "FUEL", lander.fuel / 100, lander.fuel < 25 ? "#f87171" : "#38bdf8");
      drawHudMeter(14, 78, 170, "DESCENT", Math.min(1, spd / 4.2), speedSafe ? "#34d399" : "#f59e0b");
    }

    drawFxParticles(lander.fx);
    drawFloatTexts();
    if (phase === "ending") {
      const p = lander.endProgress;
      drawRingPulse(lander.x, lander.win ? gy - 6 : lander.y, 16 + p * 125, lander.win ? "#34d399" : "#f87171", (1 - p) * 0.9, 4);
      drawEndingBanner(lander.win ? "TOUCHDOWN!" : "IMPACT!", lander.win ? "#34d399" : "#f87171", p);
    }
  }

  /* ---------------- 2. ASTEROID HYPER-RUN (REMAKED WITH BLASTERS) ---------------- */
  const runner = {
    x: 400, score: 0, goal: 650, level: 1, shield: 0, cooldown: 0, fireCooldown: 0, combo: 1, comboTimer: 0,
    rocks: [], orbs: [], bolts: [], trail: [], fx: [], win: false, endProgress: 0, shipYOffset: 0
  };

  function makeAsteroidPoly(r) {
    const pts = [];
    const n = 9;
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const rad = r * (0.74 + Math.random() * 0.42);
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    return pts;
  }

  function resetAsteroids(keepScore = false) {
    if (!keepScore) {
      runner.score = 0;
      runner.level = 1;
    } else {
      runner.level += 1;
    }
    runner.x = width / 2;
    runner.goal = runner.score + 650 + (runner.level - 1) * 180;
    runner.shield = 0;
    runner.cooldown = 0;
    runner.fireCooldown = 0;
    runner.combo = 1;
    runner.comboTimer = 0;
    runner.rocks = [];
    runner.orbs = [];
    runner.bolts = [];
    runner.trail = [];
    runner.fx = [];
    runner.win = false;
    runner.endProgress = 0;
    runner.shipYOffset = 0;
  }

  function updateAsteroids(dt) {
    updateFxParticles(runner.fx, dt, 0.3);

    if (phase === "menu") {
      runner.x = width * 0.5 + Math.sin(performance.now() * 0.0014) * 95;
      return;
    }
    if (phase === "ending") {
      runner.endProgress = Math.min(1, 1 - endingTimer / 1.35);
      if (runner.win) runner.shipYOffset -= 560 * dt;
      return;
    }
    if (phase !== "playing") return;

    const py = height - 56;
    if (keys.left) runner.x -= 390 * dt;
    if (keys.right) runner.x += 390 * dt;
    runner.x = Math.max(26, Math.min(width - 26, runner.x));

    runner.trail.push({ x: runner.x, y: py + 15, life: 0.35 });
    if (runner.trail.length > 18) runner.trail.shift();
    runner.trail.forEach((t) => { t.y += 140 * dt; t.life -= dt; });

    // Twin wingtip pulse blasters (Up/W) + Radial Shockwave Shield (Space/Action)
    runner.fireCooldown = Math.max(0, runner.fireCooldown - dt);
    if (keys.up && runner.fireCooldown <= 0) {
      runner.fireCooldown = 0.16;
      runner.bolts.push(
        { x: runner.x - 10, y: py - 10, vy: -580 },
        { x: runner.x + 10, y: py - 10, vy: -580 }
      );
      SFX.laser();
    }

    if (keys.action && runner.cooldown <= 0) {
      runner.shield = 1.65;
      runner.cooldown = 4.0;
      SFX.shield();
    }
    runner.shield = Math.max(0, runner.shield - dt);
    runner.cooldown = Math.max(0, runner.cooldown - dt);
    if (runner.comboTimer > 0) {
      runner.comboTimer -= dt;
      if (runner.comboTimer <= 0) runner.combo = 1;
    }

    const speedBoost = 1 + (runner.score - (runner.level - 1) * 500) / 1100;
    if (Math.random() < dt * (2.6 + speedBoost * 0.95)) {
      const r = 14 + Math.random() * 19;
      runner.rocks.push({
        x: 24 + Math.random() * (width - 48),
        y: -30,
        r,
        hp: r > 25 ? 2 : 1,
        vy: (150 + Math.random() * 135) * speedBoost,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 2.4,
        poly: makeAsteroidPoly(r)
      });
    }
    if (Math.random() < dt * 1.05) {
      runner.orbs.push({ x: 26 + Math.random() * (width - 52), y: -15, vy: 155 });
    }

    // Update blaster bolts vs rocks
    for (let i = runner.bolts.length - 1; i >= 0; i -= 1) {
      const b = runner.bolts[i];
      b.y += b.vy * dt;
      let hit = false;
      for (let j = runner.rocks.length - 1; j >= 0; j -= 1) {
        const rock = runner.rocks[j];
        if (Math.hypot(b.x - rock.x, b.y - rock.y) < rock.r + 6) {
          rock.hp -= 1;
          hit = true;
          spawnBurst(runner.fx, b.x, b.y, "#67e8f9", 7, 140);
          if (rock.hp <= 0) {
            const pts = 55 * runner.combo;
            runner.score += pts;
            runner.combo = Math.min(4, runner.combo + 1);
            runner.comboTimer = 2.6;
            spawnBurst(runner.fx, rock.x, rock.y, "#fb923c", 16, 200);
            spawnText(rock.x, rock.y, `+${pts}`, "#fbbf24");
            runner.rocks.splice(j, 1);
          }
          break;
        }
      }
      if (hit || b.y < -20) runner.bolts.splice(i, 1);
    }

    for (let i = runner.rocks.length - 1; i >= 0; i -= 1) {
      const rock = runner.rocks[i];
      rock.y += rock.vy * dt;
      rock.rot += rock.vRot * dt;
      if (Math.hypot(rock.x - runner.x, rock.y - py) < rock.r + 14) {
        if (runner.shield > 0) {
          spawnBurst(runner.fx, rock.x, rock.y, "#38bdf8", 14, 200);
          runner.rocks.splice(i, 1);
          runner.score += 60;
          spawnText(rock.x, rock.y, "+60", "#38bdf8");
          continue;
        }
        runner.win = false;
        screenShake = 0.55;
        const sc = Math.floor(runner.score);
        saveBest("asteroids", sc);
        spawnBurst(runner.fx, runner.x, py, "#f87171", 34, 280);
        spawnBurst(runner.fx, runner.x, py, "#fbbf24", 18, 190);
        triggerEnding(1.35, {
          win: false,
          title: "Hull Breach",
          subtitle: "An asteroid broke through your starfighter deflector.",
          isNewBest: false,
          canNext: false,
          stats: [
            { label: "SCORE", value: String(sc) },
            { label: "SECTOR", value: `#${runner.level}` },
            { label: "BEST", value: String(bestScores.asteroids || 0) }
          ]
        });
        return;
      }
      if (rock.y > height + 36) runner.rocks.splice(i, 1);
    }

    for (let i = runner.orbs.length - 1; i >= 0; i -= 1) {
      const orb = runner.orbs[i];
      // Slight magnetic attraction near ship
      const d = Math.hypot(orb.x - runner.x, orb.y - py);
      if (d < 85) {
        orb.x += (runner.x - orb.x) * 4.2 * dt;
      }
      orb.y += orb.vy * dt;
      if (d < 26) {
        runner.score += 120;
        SFX.pickup();
        spawnBurst(runner.fx, orb.x, orb.y, "#38bdf8", 12, 160);
        spawnText(orb.x, orb.y, "+120", "#38bdf8");
        runner.orbs.splice(i, 1);
      } else if (orb.y > height + 20) {
        runner.orbs.splice(i, 1);
      }
    }

    runner.score += dt * 36;
    const sc = Math.floor(runner.score);
    saveBest("asteroids", sc);

    if (runner.score >= runner.goal) {
      runner.win = true;
      const isNewBest = saveBest("asteroids", sc);
      spawnBurst(runner.fx, runner.x, py, "#38bdf8", 24, 240);
      spawnBurst(runner.fx, runner.x, py, "#34d399", 18, 190);
      triggerEnding(1.35, {
        win: true,
        title: `Sector ${runner.level} Cleared`,
        subtitle: "Hyper-lane jump unlocked! Next sector has denser boulders.",
        isNewBest,
        canNext: true,
        stats: [
          { label: "SCORE", value: String(sc) },
          { label: "SECTOR", value: `#${runner.level}` },
          { label: "BEST", value: String(bestScores.asteroids || 0) }
        ]
      });
      return;
    }

    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${sc}/${Math.floor(runner.goal)}</strong>${runner.combo > 1 ? ` · ×${runner.combo}` : ""}`;
    if (hudMid) {
      const shieldTxt = runner.shield > 0
        ? "SHIELD ON"
        : runner.cooldown > 0
          ? `RECHARGE ${runner.cooldown.toFixed(1)}s`
          : "SHIELD READY";
      hudMid.innerHTML = `SECTOR ${runner.level} · <strong>${shieldTxt}</strong>`;
    }
  }

  function drawAsteroids() {
    drawDeepSpaceBackdrop("rgba(99, 102, 241, 0.12)", "rgba(56, 189, 248, 0.10)", phase === "ending" && runner.win ? 0.45 : 0.09);

    // Energy plasma orbs
    runner.orbs.forEach((o) => {
      ctx.save();
      const g = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, 14);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.45, "#38bdf8");
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(o.x, o.y, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Twin laser bolts
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "#67e8f9";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 12;
    runner.bolts.forEach((b) => {
      ctx.fillRect(b.x - 1.6, b.y - 10, 3.2, 16);
    });
    ctx.restore();

    // Faceted rotating asteroids
    runner.rocks.forEach((r) => {
      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.rotate(r.rot);
      const rg = ctx.createLinearGradient(-r.r, -r.r, r.r, r.r);
      rg.addColorStop(0, "#94a3b8");
      rg.addColorStop(0.55, "#475569");
      rg.addColorStop(1, "#1e293b");
      ctx.fillStyle = rg;
      ctx.beginPath();
      r.poly.forEach(([vx, vy], i) => (i === 0 ? ctx.moveTo(vx, vy) : ctx.lineTo(vx, vy)));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = r.hp > 1 ? "rgba(251, 191, 36, 0.55)" : "rgba(148, 163, 184, 0.65)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
      ctx.beginPath();
      ctx.arc(-r.r * 0.22, -r.r * 0.14, r.r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Engine ribbon wake + Starfighter
    const py = height - 56 + runner.shipYOffset;
    if (!(phase === "ending" && !runner.win)) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      runner.trail.forEach((t) => {
        if (t.life <= 0) return;
        ctx.fillStyle = `rgba(56, 189, 248, ${(t.life * 0.9).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(t.x - 6, t.y, 2.2, 0, Math.PI * 2);
        ctx.arc(t.x + 6, t.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      if (runner.shield > 0) {
        drawRingPulse(runner.x, py, 27, "#38bdf8", 0.92, 2.8);
      }

      ctx.save();
      ctx.translate(runner.x, py);
      // Wings
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(17, 13);
      ctx.lineTo(6, 10);
      ctx.lineTo(0, 15);
      ctx.lineTo(-6, 10);
      ctx.lineTo(-17, 13);
      ctx.closePath();
      ctx.fill();
      // Fuselage
      ctx.fillStyle = "#f1f5f9";
      ctx.beginPath();
      ctx.moveTo(0, -21);
      ctx.lineTo(6, 12);
      ctx.lineTo(-6, 12);
      ctx.closePath();
      ctx.fill();
      // Canopy glow
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.ellipse(0, -4, 2.8, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (phase === "playing") {
      const chargePct = runner.cooldown > 0 ? 1 - runner.cooldown / 4.0 : 1;
      drawHudMeter(14, 48, 178, "SHIELD", runner.shield > 0 ? runner.shield / 1.65 : chargePct, runner.shield > 0 ? "#34d399" : "#38bdf8");
      drawHudMeter(14, 78, 178, "SECTOR", Math.min(1, runner.score / runner.goal), "#e8b94f");
    }

    drawFxParticles(runner.fx);
    drawFloatTexts();
    if (phase === "ending") {
      drawRingPulse(runner.x, height - 56, 18 + runner.endProgress * 135, runner.win ? "#34d399" : "#f87171", (1 - runner.endProgress) * 0.9, 4);
      drawEndingBanner(runner.win ? "SECTOR CLEARED!" : "HULL BREACH!", runner.win ? "#34d399" : "#f87171", runner.endProgress);
    }
  }

  /* ---------------- 3. GRAVITY SLINGSHOT (WITH LIVE TRAJECTORY ARC) ---------------- */
  const sling = {
    probe: null, trail: [], planet: { x: 400, y: 230, mass: 5800 },
    target: { x: 660, y: 120 }, dragStart: null, dragCurr: null,
    score: 0, level: 1, fx: [], endType: null, endX: 0, endY: 0, endProgress: 0,
    closestDist: 999, assistAwarded: false, msg: "DRAG BACK TO PLOT ORBIT"
  };

  function resetSlingshot(keepScore = false) {
    if (!keepScore) {
      sling.score = 0;
      sling.level = 1;
    } else {
      sling.level += 1;
    }
    sling.planet.x = width * (0.45 + Math.random() * 0.12);
    sling.planet.y = height * (0.40 + Math.random() * 0.20);
    sling.planet.mass = 5600 + Math.min(2400, (sling.level - 1) * 350);
    sling.target.x = width * (0.75 + Math.random() * 0.14);
    sling.target.y = height * (0.20 + Math.random() * 0.60);
    sling.probe = { x: 88, y: height * 0.5, vx: 0, vy: 0, launched: false };
    sling.trail = [];
    sling.fx = [];
    sling.endType = null;
    sling.endProgress = 0;
    sling.dragStart = null;
    sling.dragCurr = null;
    sling.closestDist = 999;
    sling.assistAwarded = false;
    sling.msg = "DRAG BACK TO PLOT TRAJECTORY";
  }

  function updateSlingshot(dt) {
    updateFxParticles(sling.fx, dt, 0.35);

    if (phase === "menu") {
      const t = performance.now() * 0.0012;
      sling.planet.x = width * 0.5;
      sling.planet.y = height * 0.5;
      sling.target.x = width * 0.78;
      sling.target.y = height * 0.32;
      sling.probe = { x: sling.planet.x + Math.cos(t) * 114, y: sling.planet.y + Math.sin(t) * 66, launched: false };
      return;
    }
    if (phase === "ending") {
      sling.endProgress = Math.min(1, 1 - endingTimer / 1.45);
      return;
    }
    if (phase !== "playing") return;

    if (sling.probe?.launched) {
      const p = sling.probe;
      const dx = sling.planet.x - p.x;
      const dy = sling.planet.y - p.y;
      const distSq = Math.max(400, dx * dx + dy * dy);
      const dist = Math.sqrt(distSq);
      sling.closestDist = Math.min(sling.closestDist, dist);
      if (!sling.assistAwarded && dist < 82 && dist > 32) {
        sling.assistAwarded = true;
        sling.score += 75;
        SFX.pickup();
        spawnText(p.x, p.y - 18, "SLINGSHOT +75", "#fbbf24");
      }

      const force = sling.planet.mass / distSq;
      p.vx += (dx / dist) * force * dt * 60;
      p.vy += (dy / dist) * force * dt * 60;
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      sling.trail.push([p.x, p.y]);
      if (sling.trail.length > 130) sling.trail.shift();

      if (dist < 30) {
        sling.endType = "crash";
        sling.endX = p.x;
        sling.endY = p.y;
        screenShake = 0.52;
        spawnBurst(sling.fx, p.x, p.y, "#fb923c", 32, 260);
        spawnBurst(sling.fx, p.x, p.y, "#fde047", 18, 170);
        triggerEnding(1.45, {
          win: false,
          title: "Probe Vaporized",
          subtitle: "Periapsis dipped too close to the star's corona.",
          isNewBest: false,
          canNext: false,
          stats: [
            { label: "SCORE", value: String(sling.score) },
            { label: "SECTOR", value: `#${sling.level}` },
            { label: "BEST", value: String(bestScores.slingshot || 0) }
          ]
        });
        return;
      }

      if (Math.hypot(p.x - sling.target.x, p.y - sling.target.y) < 32) {
        sling.endType = "win";
        sling.endX = sling.target.x;
        sling.endY = sling.target.y;
        const speedBonus = Math.round(Math.hypot(p.vx, p.vy) * 22);
        sling.score += 200 + speedBonus;
        const isNewBest = saveBest("slingshot", sling.score);
        spawnBurst(sling.fx, sling.target.x, sling.target.y, "#34d399", 30, 250);
        spawnBurst(sling.fx, sling.target.x, sling.target.y, "#38bdf8", 22, 190);
        triggerEnding(1.45, {
          win: true,
          title: "Orbital Lock Confirmed!",
          subtitle: `Clean gravity assist straight into the beacon! (+${200 + speedBonus})`,
          isNewBest,
          canNext: true,
          stats: [
            { label: "SCORE", value: String(sling.score) },
            { label: "SECTOR", value: `#${sling.level}` },
            { label: "BOOST", value: `+${speedBonus}` }
          ]
        });
        return;
      }

      if (p.x < -30 || p.x > width + 30 || p.y < -30 || p.y > height + 30) {
        sling.endType = "lost";
        sling.endX = Math.max(24, Math.min(width - 24, p.x));
        sling.endY = Math.max(24, Math.min(height - 24, p.y));
        spawnBurst(sling.fx, sling.endX, sling.endY, "#94a3b8", 16, 120);
        triggerEnding(1.45, {
          win: false,
          title: "Signal Lost",
          subtitle: "The probe escaped into deep space outside beacon range.",
          isNewBest: false,
          canNext: false,
          stats: [
            { label: "SCORE", value: String(sling.score) },
            { label: "SECTOR", value: `#${sling.level}` },
            { label: "BEST", value: String(bestScores.slingshot || 0) }
          ]
        });
        return;
      }
    }

    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${sling.score}</strong> · SECTOR #${sling.level}`;
    if (hudMid) hudMid.innerHTML = `STATUS: <strong>${sling.msg}</strong>`;
  }

  function drawSlingshot() {
    drawDeepSpaceBackdrop("rgba(251, 191, 36, 0.08)", "rgba(56, 189, 248, 0.10)");
    const t = performance.now() * 0.001;

    // Gravity well equipotential rings
    ctx.save();
    ctx.setLineDash([4, 6]);
    [68, 120, 178].forEach((rr, idx) => {
      ctx.strokeStyle = `rgba(251, 191, 36, ${(0.18 - idx * 0.045).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sling.planet.x, sling.planet.y, rr, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // Glowing solar corona & photosphere
    const pg = ctx.createRadialGradient(sling.planet.x, sling.planet.y, 4, sling.planet.x, sling.planet.y, 76);
    pg.addColorStop(0, "#fffdf2");
    pg.addColorStop(0.24, "#fbbf24");
    pg.addColorStop(0.5, "rgba(249, 115, 22, 0.35)");
    pg.addColorStop(1, "transparent");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(sling.planet.x, sling.planet.y, 76, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting Target Wormhole Beacon
    const targetColor = phase === "ending" && sling.endType === "win" ? "#34d399" : "#38bdf8";
    ctx.save();
    ctx.translate(sling.target.x, sling.target.y);
    ctx.rotate(t * 1.1);
    ctx.strokeStyle = targetColor;
    ctx.shadowColor = targetColor;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = phase === "ending" && sling.endType === "win" ? "rgba(52, 211, 153, 0.35)" : "rgba(56, 189, 248, 0.18)";
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Trail wake
    if (sling.trail.length > 1) {
      ctx.save();
      ctx.strokeStyle = phase === "ending" && sling.endType === "win" ? "rgba(52, 211, 153, 0.92)" : "rgba(56, 189, 248, 0.78)";
      ctx.lineWidth = 2.6;
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      sling.trail.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      ctx.restore();
    }

    // Live Predicted Gravity Arc while Aiming!
    if (phase === "playing" && sling.dragStart && sling.dragCurr && !sling.probe?.launched) {
      let sx = sling.probe.x;
      let sy = sling.probe.y;
      let svx = (sling.dragStart.x - sling.dragCurr.x) * 0.045;
      let svy = (sling.dragStart.y - sling.dragCurr.y) * 0.045;
      const stepDt = 0.75;
      ctx.save();
      for (let step = 0; step < 34; step += 1) {
        const dx = sling.planet.x - sx;
        const dy = sling.planet.y - sy;
        const dSq = Math.max(400, dx * dx + dy * dy);
        const d = Math.sqrt(dSq);
        if (d < 28) break;
        const f = sling.planet.mass / dSq;
        svx += (dx / d) * f * stepDt;
        svy += (dy / d) * f * stepDt;
        sx += svx * stepDt;
        sy += svy * stepDt;
        ctx.fillStyle = `rgba(125, 211, 252, ${(0.88 - step * 0.024).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.4, 3.2 - step * 0.06), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Voyager/Solar-sail Probe
    if (sling.probe && !(phase === "ending" && sling.endType === "crash")) {
      ctx.save();
      ctx.translate(sling.probe.x, sling.probe.y);
      const ang = sling.probe.launched ? Math.atan2(sling.probe.vy, sling.probe.vx) : 0;
      ctx.rotate(ang);
      ctx.fillStyle = "#e8b94f";
      ctx.fillRect(-3, -12, 6, 24);
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.arc(2, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = phase === "ending" && sling.endType === "win" ? "#34d399" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(2, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawFxParticles(sling.fx);
    drawFloatTexts();
    if (phase === "ending") {
      const p = sling.endProgress;
      const col = sling.endType === "win" ? "#34d399" : sling.endType === "crash" ? "#fb923c" : "#94a3b8";
      const label = sling.endType === "win" ? "TARGET LOCKED!" : sling.endType === "crash" ? "GRAVITY IMPACT!" : "SIGNAL LOST!";
      drawRingPulse(sling.endX, sling.endY, 16 + p * 115, col, (1 - p) * 0.95, 4);
      drawEndingBanner(label, col, p);
    }
  }

  /* ---------------- 4. EXOPLANET TRANSIT HUNTER (REMAKED) ---------------- */
  const transit = {
    phase: 0, speed: 0.27, score: 0, hits: 0, misses: 0, totalScans: 0,
    flashTimer: 0, flashColor: "#34d399", fx: [], win: false, endProgress: 0,
    msg: "LOCK WHEN DIP ENTERS THE SCAN WINDOW"
  };

  function resetTransit(keepScore = false) {
    if (!keepScore) transit.score = 0;
    transit.phase = 0.04;
    transit.speed = 0.27 + (keepScore ? 0.05 : 0);
    transit.hits = 0;
    transit.misses = 0;
    transit.totalScans = 0;
    transit.flashTimer = 0;
    transit.fx = [];
    transit.win = false;
    transit.endProgress = 0;
    transit.msg = "CONFIRM 3 TRANSITS · MAX 3 MISSES";
  }

  function triggerTransitScan() {
    if (activeGame !== "transit" || phase !== "playing") return;
    transit.totalScans += 1;
    const err = Math.abs(transit.phase - 0.5);
    const perfect = err < 0.04;
    const hit = err < 0.095;
    if (hit) {
      transit.hits += 1;
      const pts = perfect ? 220 : 150;
      transit.score += pts;
      transit.flashColor = "#34d399";
      transit.flashTimer = 0.45;
      transit.msg = perfect ? `BULLSEYE TRANSIT! +${pts}` : `CONFIRMED! (${transit.hits}/3)`;
      SFX.pickup();
      spawnBurst(transit.fx, width * 0.5, height * 0.34 + 95, "#34d399", 20, 190);
      spawnText(width * 0.5, height * 0.28, perfect ? `PERFECT +${pts}` : `+${pts}`, "#34d399");
    } else {
      transit.misses += 1;
      transit.score = Math.max(0, transit.score - 40);
      transit.flashColor = "#f87171";
      transit.flashTimer = 0.45;
      transit.msg = `FALSE ALARM (${transit.misses}/3)`;
      screenShake = 0.22;
      SFX.boom();
      spawnBurst(transit.fx, width * 0.5, height * 0.34, "#f87171", 14, 150);
      spawnText(width * 0.5, height * 0.28, "MISS", "#f87171");
    }
    transit.phase = 0.05;

    if (transit.hits >= 3 || transit.misses >= 3) {
      const win = transit.hits >= 3;
      transit.win = win;
      transit.endProgress = 0;
      const acc = Math.round((transit.hits / Math.max(1, transit.totalScans)) * 100);
      const isNewBest = win ? saveBest("transit", transit.score) : false;
      triggerEnding(1.3, {
        win,
        title: win ? "Exoplanet Survey Complete" : "Too Many False Alarms",
        subtitle: win
          ? "3 planetary transits confirmed from live host starlight flux!"
          : "Wait until the luminosity dip aligns squarely in the cyan gate.",
        isNewBest,
        canNext: win,
        stats: [
          { label: "SCORE", value: String(transit.score) },
          { label: "CONFIRMED", value: `${transit.hits}/3` },
          { label: "ACCURACY", value: `${acc}%` }
        ]
      });
    }
  }

  function updateTransit(dt) {
    updateFxParticles(transit.fx, dt, 0.35);
    transit.flashTimer = Math.max(0, transit.flashTimer - dt);

    if (phase === "menu") {
      transit.phase = (transit.phase + dt * 0.22) % 1;
      return;
    }
    if (phase === "ending") {
      transit.endProgress = Math.min(1, 1 - endingTimer / 1.3);
      return;
    }
    if (phase !== "playing") return;

    transit.phase = (transit.phase + dt * transit.speed) % 1;
    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${transit.score}</strong> · HITS: <strong>${transit.hits}/3</strong>`;
    if (hudMid) hudMid.innerHTML = `MISSES: <strong>${transit.misses}/3</strong> · <strong>${transit.msg}</strong>`;
  }

  function drawTransit() {
    drawDeepSpaceBackdrop("rgba(251, 191, 36, 0.07)", "rgba(56, 189, 248, 0.09)");

    // Photometry Grid
    ctx.save();
    ctx.strokeStyle = "rgba(148, 173, 235, 0.10)";
    ctx.lineWidth = 1;
    [0.24, 0.34, 0.44, 0.54].forEach((row) => {
      ctx.beginPath();
      ctx.moveTo(24, height * row);
      ctx.lineTo(width - 24, height * row);
      ctx.stroke();
    });
    ctx.restore();

    const zoneColor = transit.flashTimer > 0
      ? transit.flashColor
      : (phase === "ending" ? (transit.win ? "#34d399" : "#f87171") : "#38bdf8");
    const gateX = width * 0.42;
    const gateW = width * 0.16;

    ctx.fillStyle = transit.flashTimer > 0 || phase === "ending"
      ? (zoneColor === "#34d399" ? "rgba(52, 211, 153, 0.15)" : "rgba(248, 113, 113, 0.15)")
      : "rgba(56, 189, 248, 0.10)";
    ctx.fillRect(gateX, 38, gateW, height - 76);
    ctx.strokeStyle = zoneColor;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(gateX, 38, gateW, height - 76);

    // Light curve area fill + glowing line
    ctx.save();
    const curvePts = [];
    for (let px = 0; px <= width; px += 4) {
      const nx = px / width;
      const dist = Math.abs(nx - transit.phase);
      const dip = dist < 0.065 ? Math.cos((dist / 0.065) * (Math.PI / 2)) * 114 : 0;
      const noise = Math.sin(nx * 44 + performance.now() * 0.005) * 4.5;
      curvePts.push([px, height * 0.30 + dip + noise]);
    }
    const fillG = ctx.createLinearGradient(0, height * 0.25, 0, height * 0.56);
    fillG.addColorStop(0, "rgba(56, 189, 248, 0.24)");
    fillG.addColorStop(1, "transparent");
    ctx.fillStyle = fillG;
    ctx.beginPath();
    curvePts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.lineTo(width, height * 0.62);
    ctx.lineTo(0, height * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = phase === "ending" ? zoneColor : "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    curvePts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.restore();

    // Host Star with limb darkening & exoplanet silhouette
    const starX = width * 0.5;
    const starY = height * 0.74;
    ctx.save();
    const sg = ctx.createRadialGradient(starX - 8, starY - 8, 4, starX, starY, 54);
    sg.addColorStop(0, "#fffbeb");
    sg.addColorStop(0.55, "#fbbf24");
    sg.addColorStop(0.82, "#d97706");
    sg.addColorStop(1, "transparent");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(starX, starY, 54, 0, Math.PI * 2);
    ctx.fill();

    const px = starX + (transit.phase - 0.5) * 280;
    ctx.fillStyle = "#03060f";
    ctx.strokeStyle = "rgba(125, 211, 252, 0.65)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px, starY, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawFxParticles(transit.fx);
    drawFloatTexts();
    if (phase === "ending") {
      drawRingPulse(starX, starY, 42 + transit.endProgress * 125, transit.win ? "#34d399" : "#f87171", (1 - transit.endProgress) * 0.9, 4);
      drawEndingBanner(transit.win ? "TRANSITS CONFIRMED!" : "SURVEY FAILED!", transit.win ? "#34d399" : "#f87171", transit.endProgress);
    }
  }

  /* ---------------- 7. EUROPA DEEP DIVE (REMAKED) ---------------- */
  const europa = {
    x: 160, y: 200, vx: 0, vy: 0,
    hull: 100, energy: 100, score: 0, depth: 180, cores: 0, targetCores: 5, level: 1,
    sonarTimer: 0, sonarRadius: 0, sonarX: 0, sonarY: 0,
    crystals: [], rocks: [], vents: [], bubbles: [], specks: [], fx: [],
    win: false, endProgress: 0
  };

  function resetEuropa(keepScore = false) {
    if (!keepScore) {
      europa.score = 0;
      europa.level = 1;
    } else {
      europa.level += 1;
    }
    europa.x = Math.min(180, width * 0.24);
    europa.y = height * 0.48;
    europa.vx = 0;
    europa.vy = 0;
    europa.hull = 100;
    europa.energy = 100;
    europa.cores = 0;
    europa.targetCores = 5 + Math.min(3, europa.level - 1);
    europa.depth = 180;
    europa.sonarTimer = 0;
    europa.sonarRadius = 0;
    europa.fx = [];
    europa.win = false;
    europa.endProgress = 0;
    europa.crystals = [];
    europa.rocks = [];
    europa.vents = [];
    europa.bubbles = [];
    europa.specks = Array.from({ length: 54 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.8,
      s: 14 + Math.random() * 26,
      a: 0.2 + Math.random() * 0.5
    }));
    for (let i = 0; i < 4; i += 1) {
      europa.vents.push({ x: width * (0.28 + i * 0.24), w: 28 + (i % 2) * 14 });
    }
    for (let i = 0; i < 5; i += 1) {
      europa.crystals.push({ x: width * (0.42 + i * 0.16), y: 95 + Math.random() * Math.max(80, height - 190), r: 10, lit: 0 });
    }
    for (let i = 0; i < 6; i += 1) {
      europa.rocks.push({
        x: width * (0.48 + i * 0.14),
        y: i % 2 === 0 ? 54 + Math.random() * 75 : height - 60 - Math.random() * 85,
        r: 22 + Math.random() * 22,
        lit: 0
      });
    }
  }

  function triggerEuropaSonar() {
    if (phase !== "playing" || europa.energy < 24 || europa.sonarTimer > 0) return;
    europa.energy -= 24;
    europa.sonarTimer = 1.15;
    europa.sonarRadius = 18;
    europa.sonarX = europa.x;
    europa.sonarY = europa.y;
    SFX.sonar();
  }

  function updateEuropa(dt) {
    updateFxParticles(europa.fx, dt, 0.35);

    if (phase === "menu") {
      europa.x = width * 0.28;
      europa.y = height * 0.48 + Math.sin(performance.now() * 0.002) * 16;
      return;
    }
    if (phase === "ending") {
      europa.endProgress = Math.min(1, 1 - endingTimer / 1.45);
      if (!europa.win) europa.y += 38 * dt;
      return;
    }
    if (phase !== "playing") return;

    const thrust = 350;
    if (keys.left) europa.vx -= thrust * dt;
    if (keys.right) europa.vx += thrust * dt;
    if (keys.up) europa.vy -= thrust * dt;
    if (keys.down) europa.vy += thrust * dt;
    europa.vy += 26 * dt;
    europa.vx *= Math.pow(0.18, dt);
    europa.vy *= Math.pow(0.22, dt);

    europa.x = Math.max(40, Math.min(width - 60, europa.x + europa.vx * dt));
    europa.y = Math.max(60, Math.min(height - 54, europa.y + europa.vy * dt));
    europa.energy = Math.min(100, europa.energy + 19 * dt);
    europa.depth = Math.round(120 + (europa.y / Math.max(1, height)) * 340);

    const scroll = 98 + Math.min(72, europa.score * 0.08);
    europa.score += Math.round(scroll * dt * 0.1);

    if (europa.sonarTimer > 0) {
      europa.sonarTimer = Math.max(0, europa.sonarTimer - dt);
      europa.sonarRadius += 430 * dt;
      europa.crystals.forEach((c) => {
        if (Math.abs(Math.hypot(c.x - europa.sonarX, c.y - europa.sonarY) - europa.sonarRadius) < 38) c.lit = 1;
      });
      europa.rocks.forEach((r) => {
        if (Math.abs(Math.hypot(r.x - europa.sonarX, r.y - europa.sonarY) - europa.sonarRadius) < 38) r.lit = 1;
      });
    }

    europa.specks.forEach((s) => {
      s.x -= (scroll * 0.45 + s.s) * dt;
      if (s.x < 0) { s.x = width + 4; s.y = Math.random() * height; }
    });

    europa.vents.forEach((v) => {
      v.x -= scroll * 0.72 * dt;
      if (Math.random() < 0.34) {
        europa.bubbles.push({ x: v.x + (Math.random() - 0.5) * v.w, y: height - 22, vy: -85 - Math.random() * 90, r: 2 + Math.random() * 3.8, life: 2.2 });
      }
      if (Math.abs(europa.x - v.x) < v.w * 1.15 && europa.y > height * 0.44) {
        europa.vy -= 210 * dt;
        europa.hull -= 9 * dt;
      }
      if (v.x < -60) v.x = width + 80 + Math.random() * 90;
    });

    for (let i = europa.bubbles.length - 1; i >= 0; i -= 1) {
      const b = europa.bubbles[i];
      b.x -= scroll * 0.5 * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0 || b.y < 36) europa.bubbles.splice(i, 1);
    }

    for (const c of europa.crystals) {
      c.x -= scroll * dt;
      c.lit = Math.max(0, c.lit - dt * 0.42);
      if (Math.hypot(c.x - europa.x, c.y - europa.y) < 32) {
        europa.score += 130;
        europa.cores += 1;
        europa.hull = Math.min(100, europa.hull + 12);
        SFX.pickup();
        spawnBurst(europa.fx, c.x, c.y, "#fde68a", 18, 175);
        spawnText(c.x, c.y - 16, `CORE ${europa.cores}/${europa.targetCores}`, "#fde68a");
        c.x = width + 80 + Math.random() * 200;
        c.y = 85 + Math.random() * Math.max(80, height - 175);
        if (europa.cores >= europa.targetCores) {
          europa.win = true;
          const isNewBest = saveBest("europa", europa.score);
          spawnBurst(europa.fx, europa.x, europa.y, "#34d399", 28, 230);
          spawnBurst(europa.fx, europa.x, europa.y, "#fde68a", 18, 190);
          triggerEnding(1.45, {
            win: true,
            title: `Dive #${europa.level} Complete`,
            subtitle: `Harvested all ${europa.targetCores} hydrothermal mineral cores beneath Europa!`,
            isNewBest,
            canNext: true,
            stats: [
              { label: "SCORE", value: String(europa.score) },
              { label: "CORES", value: `${europa.cores}/${europa.targetCores}` },
              { label: "HULL", value: `${Math.round(europa.hull)}%` }
            ]
          });
          return;
        }
      }
      if (c.x < -30) {
        c.x = width + 80 + Math.random() * 140;
        c.y = 85 + Math.random() * Math.max(80, height - 175);
      }
    }

    europa.rocks.forEach((r) => {
      r.x -= scroll * dt;
      r.lit = Math.max(0, r.lit - dt * 0.4);
      if (Math.hypot(r.x - europa.x, r.y - europa.y) < r.r + 14) {
        europa.hull -= 30 * dt * 3;
        r.x -= 28;
        screenShake = 0.25;
      }
      if (r.x < -60) {
        r.x = width + 60 + Math.random() * 140;
        r.y = Math.random() < 0.5 ? 54 + Math.random() * 88 : height - 58 - Math.random() * 92;
        r.r = 22 + Math.random() * 24;
      }
    });

    if (europa.y > height - 88) europa.hull -= 5 * dt;

    if (europa.hull <= 0) {
      europa.hull = 0;
      europa.win = false;
      screenShake = 0.55;
      saveBest("europa", europa.score);
      spawnBurst(europa.fx, europa.x, europa.y, "#38bdf8", 24, 220);
      spawnBurst(europa.fx, europa.x, europa.y, "#f87171", 18, 170);
      triggerEnding(1.45, {
        win: false,
        title: "Pressure Breach",
        subtitle: "Your submersible hull collapsed beneath the ice shell.",
        isNewBest: false,
        canNext: false,
        stats: [
          { label: "SCORE", value: String(europa.score) },
          { label: "CORES", value: `${europa.cores}/${europa.targetCores}` },
          { label: "BEST", value: String(bestScores.europa || 0) }
        ]
      });
      return;
    }

    saveBest("europa", europa.score);
    if (hudLeft) hudLeft.innerHTML = `CORES: <strong>${europa.cores}/${europa.targetCores}</strong> · HULL: <strong>${Math.round(europa.hull)}%</strong>`;
    if (hudMid) hudMid.innerHTML = `DEPTH: <strong>${europa.depth}m</strong> · SONAR: <strong>${Math.round(europa.energy)}%</strong>`;
  }

  function drawEuropa() {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, "#0b3157");
    bg.addColorStop(0.24, "#061c36");
    bg.addColorStop(0.76, "#030b1c");
    bg.addColorStop(1, "#07111e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Volumetric ice-fissure rays
    ctx.save();
    for (let i = 0; i < 5; i += 1) {
      const sx = ((width * 0.14 + i * width * 0.22 - performance.now() * 0.015) % (width + 180) + (width + 180)) % (width + 180) - 90;
      const ray = ctx.createLinearGradient(sx, 0, sx + 80, height * 0.68);
      ray.addColorStop(0, "rgba(125, 211, 252, 0.22)");
      ray.addColorStop(1, "transparent");
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(sx - 18, 0); ctx.lineTo(sx + 30, 0); ctx.lineTo(sx + 130, height * 0.68); ctx.lineTo(sx + 16, height * 0.68);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Jagged glacial ceiling
    ctx.fillStyle = "rgba(186, 230, 253, 0.24)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= width; x += 36) {
      ctx.lineTo(x, 26 + Math.sin(x * 0.05 + performance.now() * 0.0007) * 9);
    }
    ctx.lineTo(width, 0);
    ctx.closePath();
    ctx.fill();

    // Hydrothermal chimney vents
    europa.vents.forEach((v) => {
      const vg = ctx.createRadialGradient(v.x, height - 10, 4, v.x, height - 60, 130);
      vg.addColorStop(0, "rgba(251, 146, 60, 0.45)");
      vg.addColorStop(1, "transparent");
      ctx.fillStyle = vg;
      ctx.fillRect(v.x - 130, height - 190, 260, 190);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.moveTo(v.x - v.w, height); ctx.lineTo(v.x - v.w * 0.45, height - 40); ctx.lineTo(v.x + v.w * 0.45, height - 40); ctx.lineTo(v.x + v.w, height);
      ctx.closePath();
      ctx.fill();
    });

    ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
    ctx.lineWidth = 1.2;
    europa.bubbles.forEach((b) => { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); });
    europa.specks.forEach((s) => { ctx.fillStyle = `rgba(125, 211, 252, ${s.a.toFixed(2)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); });

    // Sweeping floodlight cone
    const beamAlive = !(phase === "ending" && !europa.win && Math.random() < 0.45);
    if (beamAlive) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const cone = ctx.createLinearGradient(europa.x + 14, europa.y, europa.x + 300, europa.y);
      cone.addColorStop(0, "rgba(224, 242, 254, 0.32)");
      cone.addColorStop(0.55, "rgba(56, 189, 248, 0.14)");
      cone.addColorStop(1, "transparent");
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(europa.x + 16, europa.y - 4); ctx.lineTo(europa.x + 300, europa.y - 90); ctx.lineTo(europa.x + 300, europa.y + 90); ctx.lineTo(europa.x + 16, europa.y + 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (europa.sonarTimer > 0) {
      drawRingPulse(europa.sonarX, europa.sonarY, europa.sonarRadius, "#38bdf8", europa.sonarTimer * 0.72, 2.8);
      if (europa.sonarRadius > 36) drawRingPulse(europa.sonarX, europa.sonarY, europa.sonarRadius - 24, "#7dd3fc", europa.sonarTimer * 0.42, 1.5);
    }

    europa.rocks.forEach((r) => {
      const inBeam = r.x > europa.x && r.x - europa.x < 300 && Math.abs(r.y - europa.y) < 96;
      ctx.fillStyle = inBeam ? "#334155" : "#0f172a";
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.fill();
      if (r.lit > 0.05 || inBeam) {
        ctx.strokeStyle = `rgba(148, 163, 184, ${Math.max(inBeam ? 0.6 : 0, r.lit).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    });

    europa.crystals.forEach((c) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(performance.now() * 0.002 + c.x * 0.02);
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 16 * Math.max(0.65, c.lit);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.moveTo(0, -c.r); ctx.lineTo(c.r * 0.85, 0); ctx.lineTo(0, c.r); ctx.lineTo(-c.r * 0.85, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // Articulated Research Submarine
    ctx.save();
    ctx.translate(europa.x, europa.y);
    ctx.rotate(Math.max(-0.32, Math.min(0.32, europa.vy * 0.0018)));
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.ellipse(0, 0, 23, 11.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d99b26";
    ctx.fillRect(-10, -10, 12, 3.5);
    ctx.fillStyle = phase === "ending" && !europa.win ? "#f87171" : "#38bdf8";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(11, -2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // Spinning propeller blades
    const propH = 4 + Math.abs(Math.sin(performance.now() * 0.025)) * 8;
    ctx.fillStyle = "#475569";
    ctx.fillRect(-26, -propH / 2, 5, propH);
    ctx.restore();

    ctx.fillStyle = "#040812";
    ctx.fillRect(0, height - 18, width, 18);

    if (phase === "playing") {
      drawHudMeter(14, 48, 174, "HULL", europa.hull / 100, europa.hull < 30 ? "#f87171" : "#34d399");
      drawHudMeter(14, 78, 174, "SONAR", europa.energy / 100, "#38bdf8");
    }

    drawFxParticles(europa.fx);
    drawFloatTexts();
    if (phase === "ending") {
      const p = europa.endProgress;
      const col = europa.win ? "#34d399" : "#f87171";
      drawRingPulse(europa.x, europa.y, 20 + p * 180, col, (1 - p) * 0.9, 4);
      drawEndingBanner(europa.win ? "SAMPLES COLLECTED!" : "HULL BREACH!", col, p);
    }
  }

  /* ---------------- SWITCHING, INPUT & LOOP ---------------- */
  function resetGameState(id, nextLevel = false) {
    if (id === "lander") resetLander(nextLevel);
    else if (id === "asteroids") resetAsteroids(nextLevel);
    else if (id === "slingshot") resetSlingshot(nextLevel);
    else if (id === "europa") resetEuropa(nextLevel);
    else if (id === "transit") resetTransit(nextLevel);
  }

  function sync3dInput(key, val) {
    window.OrbitalGames3D?.setInput(key, val);
  }

  function mountAndStart3d(id) {
    if (!canvas3d) return false;
    if (!window.OrbitalGames3D) {
      if (hudMid) hudMid.innerHTML = `LOADING <strong>3D WEBGL ENGINE...</strong>`;
      setTimeout(() => {
        if (activeGame === id) mountAndStart3d(id);
      }, 180);
      return true;
    }
    const ok = window.OrbitalGames3D.mount(canvas3d, {
      onHud({ left, mid }) {
        if (hudLeft && left) hudLeft.innerHTML = left;
        if (hudMid && mid) hudMid.innerHTML = mid;
      },
      onBest(gameId, score) {
        return saveBest(gameId, score);
      },
      getBest(gameId) {
        return bestScores[gameId] || 0;
      },
      onSummary(payload) {
        endingPayload = payload;
        showSummaryOverlay(payload);
      }
    });
    if (!ok) {
      if (hudMid) hudMid.innerHTML = `WEBGL <strong>UNAVAILABLE</strong>`;
      return false;
    }
    window.OrbitalGames3D.setGame(id);
    if (id === "docking3d") {
      window.OrbitalGames3D.setDockingConfig(dockingPrefs);
    }
    return true;
  }

  function switchGame(id) {
    if (!GAME_META[id]) id = "lander";
    activeGame = id;
    clearInputs();
    const order = Array.from(tabs).map((t) => t.dataset.game);
    const activeIdx = Math.max(0, order.indexOf(id));
    tabs.forEach((t) => {
      const active = t.dataset.game === id;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
      const pill = t.querySelector(".launcher-action-pill");
      if (pill) pill.textContent = active ? "Playing now" : "Play Game →";
    });
    const countChip = document.getElementById("arcade-count-chip");
    if (countChip) countChip.textContent = `GAME ${activeIdx + 1} / ${order.length}`;
    const meta = GAME_META[id];
    if (badgeEl) badgeEl.textContent = meta.badge;
    if (titleEl) titleEl.textContent = meta.title;
    if (descEl) descEl.textContent = meta.desc;
    if (hudBest) hudBest.innerHTML = `BEST: <strong>${bestScores[id] || 0}</strong>`;

    const use3d = is3dGame(id);
    if (canvas) canvas.hidden = use3d;
    if (canvas3d) canvas3d.hidden = !use3d;
    if (overlayHint) overlayHint.textContent = meta.overlay || (use3d ? "3D WEBGL" : "2D CANVAS");

    if (use3d) {
      mountAndStart3d(id);
    } else {
      window.OrbitalGames3D?.pause();
      resize();
      resetGameState(id, false);
    }
    renderRecordBoard();
    showMenuOverlay();
  }

  tabs.forEach((t) => t.addEventListener("click", () => {
    switchGame(t.dataset.game);
    window.SSCTransition?.pulse?.({ withAudio: false, duration: 340 });
  }));
  menuBtn?.addEventListener("click", () => {
    clearInputs();
    showMenuOverlay();
  });

  window.addEventListener("keydown", (e) => {
    if (document.activeElement?.tagName === "INPUT") return;
    if (e.key === "Enter" && (phase === "menu" || phase === "summary")) {
      e.preventDefault();
      startGame(Boolean(phase === "summary" && endingPayload?.win && endingPayload?.canNext));
      return;
    }
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) {
      e.preventDefault();
    }
    if (phase !== "playing") return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { keys.left = true; sync3dInput("left", true); }
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { keys.right = true; sync3dInput("right", true); }
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") { keys.up = true; sync3dInput("up", true); }
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") { keys.down = true; sync3dInput("down", true); }
    if (e.key === " ") {
      if (!keys.action && activeGame === "transit") triggerTransitScan();
      if (!keys.action && activeGame === "europa") triggerEuropaSonar();
      keys.action = true;
      sync3dInput("action", true);
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { keys.left = false; sync3dInput("left", false); }
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { keys.right = false; sync3dInput("right", false); }
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") { keys.up = false; sync3dInput("up", false); }
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") { keys.down = false; sync3dInput("down", false); }
    if (e.key === " ") {
      keys.action = false;
      sync3dInput("action", false);
    }
  });

  padBtns.forEach((btn) => {
    const dir = btn.dataset.pad;
    const down = (e) => {
      e.preventDefault();
      if (phase !== "playing") return;
      if (dir === "action" && activeGame === "transit") triggerTransitScan();
      if (dir === "action" && activeGame === "europa") triggerEuropaSonar();
      keys[dir] = true;
      sync3dInput(dir, true);
    };
    const up = () => {
      keys[dir] = false;
      sync3dInput(dir, false);
    };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointerleave", up);
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (phase !== "playing") return;
    if (activeGame === "transit") {
      triggerTransitScan();
      return;
    }
    if (activeGame === "europa") {
      triggerEuropaSonar();
      return;
    }
    if (activeGame !== "slingshot" || sling.probe?.launched) return;
    const rect = canvas.getBoundingClientRect();
    sling.dragStart = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    sling.dragCurr = { ...sling.dragStart };
  });
  window.addEventListener("pointermove", (e) => {
    if (!sling.dragStart) return;
    const rect = canvas.getBoundingClientRect();
    sling.dragCurr = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  });
  window.addEventListener("pointerup", () => {
    if (!sling.dragStart || !sling.dragCurr || !sling.probe || sling.probe.launched) {
      sling.dragStart = null;
      return;
    }
    sling.probe.vx = (sling.dragStart.x - sling.dragCurr.x) * 0.045;
    sling.probe.vy = (sling.dragStart.y - sling.dragCurr.y) * 0.045;
    if (Math.hypot(sling.probe.vx, sling.probe.vy) > 0.4) {
      sling.probe.launched = true;
      sling.msg = "PROBE IN FLIGHT...";
      SFX.launch();
    }
    sling.dragStart = null;
    sling.dragCurr = null;
  });

  let prev = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;

    if (!is3dGame(activeGame)) {
      if (phase === "ending") {
        endingTimer -= dt;
        if (endingTimer <= 0 && endingPayload) {
          showSummaryOverlay(endingPayload);
        }
      }
      updateFloatTexts(dt);

      if (activeGame === "lander") updateLander(dt);
      else if (activeGame === "asteroids") updateAsteroids(dt);
      else if (activeGame === "slingshot") updateSlingshot(dt);
      else if (activeGame === "europa") updateEuropa(dt);
      else updateTransit(dt);

      ctx.save();
      if (screenShake > 0) {
        screenShake = Math.max(0, screenShake - dt * 1.4);
        const mag = screenShake * 10;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }
      if (activeGame === "lander") drawLander();
      else if (activeGame === "asteroids") drawAsteroids();
      else if (activeGame === "slingshot") drawSlingshot();
      else if (activeGame === "europa") drawEuropa();
      else drawTransit();
      ctx.restore();
    }

    requestAnimationFrame(loop);
  }

  document.getElementById("arcade-prev-btn")?.addEventListener("click", () => {
    const order = Array.from(tabs).map((t) => t.dataset.game);
    const idx = Math.max(0, order.indexOf(activeGame));
    switchGame(order[(idx - 1 + order.length) % order.length]);
    window.SSCTransition?.pulse?.({ withAudio: false, duration: 300 });
  });
  document.getElementById("arcade-next-btn")?.addEventListener("click", () => {
    const order = Array.from(tabs).map((t) => t.dataset.game);
    const idx = Math.max(0, order.indexOf(activeGame));
    switchGame(order[(idx + 1) % order.length]);
    window.SSCTransition?.pulse?.({ withAudio: false, duration: 300 });
  });

  window.addEventListener("resize", resize);
  resize();
  let initialGame = "lander";
  try {
    const reqGame = new URLSearchParams(window.location.search).get("game");
    if (reqGame && GAME_META[reqGame]) initialGame = reqGame;
  } catch {}
  switchGame(initialGame);
  requestAnimationFrame(loop);
})();
