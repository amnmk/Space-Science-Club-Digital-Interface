(() => {
  const canvas = document.getElementById("arcade-canvas");
  if (!canvas) return;
  const canvas3d = document.getElementById("arcade-canvas-3d");
  const overlayHint = document.getElementById("stage-overlay-hint");
  const menuBtn = document.getElementById("stage-menu-btn");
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
  let bestScores = {};
  try {
    bestScores = JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
  } catch {}

  function saveBest(gameId, score) {
    const clean = Math.max(0, Math.floor(score));
    const wasBeat = clean > (bestScores[gameId] || 0);
    if (wasBeat) {
      bestScores[gameId] = clean;
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(bestScores));
      } catch {}
    }
    if (activeGame === gameId && hudBest) {
      hudBest.innerHTML = `BEST: <strong>${bestScores[gameId] || 0}</strong>`;
    }
    renderRecordBoard();
    return wasBeat;
  }

  let width = 800;
  let height = 460;
  let dpr = 1;
  let activeGame = "lander";
  let phase = "menu"; // menu | playing | ending | summary
  let endingTimer = 0;
  let endingPayload = null;
  let screenShake = 0;

  const keys = { left: false, right: false, up: false, down: false, action: false };
  const is3dGame = (id) => id === "docking3d" || id === "canyon3d";
  const GAME_ORDER = ["lander", "asteroids", "slingshot", "transit", "docking3d", "canyon3d", "europa"];

  const stars = Array.from({ length: 130 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.4,
    s: 0.4 + Math.random() * 1.2
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth || 800;
    height = canvas.clientHeight || 460;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const GAME_META = {
    lander: {
      short: "01 · Rocket Lander",
      badge: "GAME 01 · PHYSICS LANDING",
      title: "Rocket Lunar Lander",
      desc: "Set your lander gently onto the glowing pad. Keep your hull upright and drop below 2.2 speed before fuel runs dry.",
      goal: "GOAL: Land softly on the blue pad",
      controls: [["← / →", "Rotate"], ["↑ / Space", "Thrust"]],
      overlay: "2D CANVAS · LANDER"
    },
    asteroids: {
      short: "02 · Asteroid Hyper-Run",
      badge: "GAME 02 · THRUSTER DODGE",
      title: "Asteroid Hyper-Run",
      desc: "Weave through tumbling meteors, collect blue energy orbs for bonus points, and fire your hyper-shield through tight spots.",
      goal: "GOAL: Reach 600 pts to clear Sector",
      controls: [["← / →", "Steer"], ["Space", "Shield"]],
      overlay: "2D CANVAS · ASTEROIDS"
    },
    slingshot: {
      short: "03 · Gravity Slingshot",
      badge: "GAME 03 · ORBITAL MECHANICS",
      title: "Gravity Slingshot",
      desc: "Pull back from the probe and release to curve around the star’s gravity well straight into the glowing target ring.",
      goal: "GOAL: Lock probe into target beacon",
      controls: [["Drag back", "Aim"], ["Release", "Launch"]],
      overlay: "2D CANVAS · SLINGSHOT"
    },
    transit: {
      short: "04 · Exoplanet Hunter",
      badge: "GAME 04 · EXOPLANET SCIENCE",
      title: "Exoplanet Transit Hunter",
      desc: "Watch the live starlight curve. Press Space or click right when the planet’s brightness dip crosses the blue scan window.",
      goal: "GOAL: Confirm 3 transits (max 3 misses)",
      controls: [["Space / Click", "Lock Transit"]],
      overlay: "2D CANVAS · TRANSIT"
    },
    docking3d: {
      short: "05 · 3D Orbital Docking",
      badge: "GAME 05 · 3D WEBGL · RENDEZVOUS",
      title: "3D Orbital Docking",
      desc: "Line up your capsule with the station docking collar above Earth. Keep the alignment LEDs green and ease in gently.",
      goal: "GOAL: Align (<1.05m) & dock softly",
      controls: [["WASD / Arrows", "RCS"], ["Space", "Forward"]],
      overlay: "3D WEBGL · RCS DOCKING"
    },
    canyon3d: {
      short: "06 · 3D Asteroid Canyon",
      badge: "GAME 06 · 3D WEBGL · RUNNER",
      title: "3D Asteroid Canyon",
      desc: "Bank your starfighter through a tumbling 3D asteroid field, blast rocks with twin lasers, and fly through blue energy rings.",
      goal: "GOAL: Survive 1,200m to clear Sector",
      controls: [["WASD / Arrows", "Steer"], ["Space", "Lasers"]],
      overlay: "3D WEBGL · ASTEROID RUN"
    },
    europa: {
      short: "07 · Europa Deep Dive",
      badge: "GAME 07 · 2D CANVAS · OCEAN PROBE",
      title: "Europa Deep Dive",
      desc: "Pilot a submersible beneath Europa’s cracked ice shell. Sweep your spotlight, ping active sonar, and dodge hydrothermal vents.",
      goal: "GOAL: Collect 5 golden mineral cores",
      controls: [["WASD / Arrows", "Pilot"], ["Space", "Sonar"]],
      overlay: "2D CANVAS · EUROPA OCEAN"
    }
  };

  /* ---------------- SHARED FX HELPERS ---------------- */
  function spawnBurst(list, x, y, color, count = 20, speed = 220) {
    for (let i = 0; i < count; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.9) * speed;
      list.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        r: 2 + Math.random() * 3.8,
        life: 0.75 + Math.random() * 0.55,
        maxLife: 1.3,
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
    list.forEach((p) => {
      const a = Math.max(0, Math.min(1, p.life / (p.maxLife || 1)));
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.4 + a * 0.6), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function drawEndingBanner(text, color, progress) {
    ctx.save();
    const alpha = Math.min(1, progress * 3.5) * (progress > 0.85 ? (1 - progress) / 0.15 : 1);
    const fontSize = Math.max(22, Math.min(38, Math.round(width * 0.052)));
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = `800 ${fontSize}px Manrope, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = color;
    ctx.shadowBlur = 24;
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
    ctx.shadowBlur = 16;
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

  function showMenuOverlay() {
    phase = "menu";
    endingTimer = 0;
    if (is3dGame(activeGame)) window.OrbitalGames3D?.showMenu();
    const meta = GAME_META[activeGame];
    if (!modalEl || !overlayEl) return;
    modalEl.className = "arcade-modal";
    const keyChips = meta.controls.map(([k, v]) => `<span class="arcade-key-chip"><b>${k}</b> ${v}</span>`).join("");
    modalEl.innerHTML = `
      <span class="arcade-modal-kicker">${meta.badge}</span>
      <h2>${meta.title}</h2>
      <p class="arcade-modal-desc">${meta.desc}</p>
      <p class="arcade-modal-desc" style="color:var(--accent);font:500 11px var(--mono);letter-spacing:.04em;">${meta.goal}</p>
      <div class="arcade-keys-row">${keyChips}</div>
      <div class="arcade-modal-actions">
        <button class="button button-primary" type="button" id="arcade-start-btn">Start Mission ▸</button>
      </div>
      <span style="font:500 9.5px var(--mono);letter-spacing:.1em;color:var(--muted);">PERSONAL BEST: <strong style="color:var(--ink);">${bestScores[activeGame] || 0}</strong> · PRESS ENTER TO LAUNCH</span>
    `;
    overlayEl.classList.add("is-visible");
    if (menuBtn) menuBtn.hidden = true;
    document.getElementById("arcade-start-btn")?.addEventListener("click", () => startGame(false));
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
         <button class="button-ghost" type="button" id="arcade-retry-btn">Replay</button>`
      : `<button class="button button-primary" type="button" id="arcade-retry-btn">Try Again ↻</button>`;

    modalEl.innerHTML = `
      <span class="arcade-modal-kicker">${kicker}</span>
      <h2>${payload.title}</h2>
      <p class="arcade-modal-desc">${payload.subtitle}</p>
      <div class="arcade-stats-grid">${statsHtml}</div>
      <div class="arcade-modal-actions">
        ${primaryBtn}
        <button class="button-ghost" type="button" id="arcade-menu-back-btn">Briefing</button>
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
  }

  function startGame(nextLevel = false) {
    hideOverlay();
    clearInputs();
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
    window.OrbitalGames3D?.setInput("left", false);
    window.OrbitalGames3D?.setInput("right", false);
    window.OrbitalGames3D?.setInput("up", false);
    window.OrbitalGames3D?.setInput("down", false);
    window.OrbitalGames3D?.setInput("action", false);
  }

  /* ---------------- 1. ROCKET LUNAR LANDER ---------------- */
  const lander = {
    x: 200, y: 70, vx: 1.2, vy: 0, angle: 0, fuel: 100, score: 0, level: 1,
    state: "playing", padX: 400, padW: 110, particles: [], fx: [], endProgress: 0, win: false, reason: ""
  };

  function resetLander(keepScore = false) {
    if (!keepScore) {
      lander.score = 0;
      lander.level = 1;
    } else {
      lander.level += 1;
    }
    lander.x = 110 + Math.random() * Math.max(80, width - 220);
    lander.y = 65;
    lander.vx = (Math.random() - 0.5) * 1.4;
    lander.vy = 0;
    lander.angle = 0;
    lander.fuel = 100;
    lander.state = "playing";
    lander.padW = Math.max(66, 124 - lander.level * 10);
    lander.padX = 80 + Math.random() * Math.max(80, width - 160 - lander.padW);
    lander.particles = [];
    lander.fx = [];
    lander.endProgress = 0;
    lander.win = false;
    lander.reason = "";
  }

  function updateLander(dt) {
    const groundY = height - 38;
    updateFxParticles(lander.fx, dt, 0.35);

    if (phase === "menu") {
      // Gentle idle hover preview
      lander.x = width * 0.5 + Math.sin(performance.now() * 0.001) * 70;
      lander.y = height * 0.38 + Math.cos(performance.now() * 0.0018) * 16;
      lander.angle = Math.sin(performance.now() * 0.001) * 0.08;
      return;
    }

    if (phase === "ending") {
      lander.endProgress = Math.min(1, 1 - endingTimer / 1.45);
      return;
    }

    if (phase !== "playing") return;

    if (keys.left) lander.angle -= 2.4 * dt;
    if (keys.right) lander.angle += 2.4 * dt;

    if ((keys.action || keys.up) && lander.fuel > 0) {
      const thrust = 4.9 * dt;
      lander.vx += Math.sin(lander.angle) * thrust;
      lander.vy -= Math.cos(lander.angle) * thrust;
      lander.fuel = Math.max(0, lander.fuel - 19 * dt);
      for (let i = 0; i < 2; i += 1) {
        lander.particles.push({
          x: lander.x - Math.sin(lander.angle) * 16,
          y: lander.y + Math.cos(lander.angle) * 16,
          vx: -Math.sin(lander.angle) * 2.4 + (Math.random() - 0.5) * 1.1,
          vy: Math.cos(lander.angle) * 2.4 + Math.random() * 1.1,
          life: 1,
          color: Math.random() < 0.5 ? "#fbbf24" : "#38bdf8"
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
      p.life -= dt * 2.2;
      if (p.life <= 0) lander.particles.splice(i, 1);
    }

    if (lander.y + 16 >= groundY) {
      lander.y = groundY - 16;
      const speed = Math.hypot(lander.vx, lander.vy);
      const onPad = lander.x >= lander.padX && lander.x <= lander.padX + lander.padW;
      const upright = Math.abs(Math.sin(lander.angle)) < 0.28;
      const win = onPad && speed < 2.2 && upright;
      lander.state = win ? "landed" : "crashed";
      lander.win = win;
      lander.endProgress = 0;

      if (win) {
        const bonus = Math.round(120 + lander.fuel * 2);
        lander.score += bonus;
        const isNewBest = saveBest("lander", lander.score);
        spawnBurst(lander.fx, lander.x, groundY - 6, "#34d399", 28, 220);
        spawnBurst(lander.fx, lander.x, groundY - 8, "#fbbf24", 16, 170);
        lander.reason = "Soft touchdown inside the landing zone!";
        triggerEnding(1.45, {
          win: true,
          title: `Touchdown! Pad #${lander.level}`,
          subtitle: lander.reason,
          isNewBest,
          canNext: true,
          stats: [
            { label: "SCORE", value: String(lander.score) },
            { label: "SPEED", value: `${speed.toFixed(1)}` },
            { label: "FUEL", value: `${Math.round(lander.fuel)}%` }
          ]
        });
      } else {
        screenShake = 0.55;
        lander.reason = !onPad
          ? "Missed the landing pad."
          : !upright
            ? "Landed tilted too steeply."
            : "Touchdown speed was too hard.";
        spawnBurst(lander.fx, lander.x, lander.y, "#f87171", 34, 280);
        spawnBurst(lander.fx, lander.x, lander.y, "#fbbf24", 18, 190);
        triggerEnding(1.45, {
          win: false,
          title: "Hard Impact",
          subtitle: lander.reason,
          isNewBest: false,
          canNext: false,
          stats: [
            { label: "SCORE", value: String(lander.score) },
            { label: "SPEED", value: `${speed.toFixed(1)}` },
            { label: "BEST", value: String(bestScores.lander || 0) }
          ]
        });
      }
      return;
    }

    const speed = Math.hypot(lander.vx, lander.vy).toFixed(1);
    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${lander.score}</strong> · PAD ${lander.level}`;
    if (hudMid) hudMid.innerHTML = `FUEL: <strong>${Math.round(lander.fuel)}%</strong> · SPD: <strong>${speed}</strong>`;
  }

  function drawLander() {
    ctx.fillStyle = "#040712";
    ctx.fillRect(0, 0, width, height);
    stars.forEach((s) => {
      ctx.fillStyle = "rgba(226, 232, 240, 0.55)";
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * (height - 45), s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    const groundY = height - 38;
    ctx.fillStyle = "#161f3b";
    ctx.fillRect(0, groundY, width, 38);
    ctx.strokeStyle = "rgba(148, 173, 235, 0.35)";
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(width, groundY);
    ctx.stroke();

    const padColor = phase === "ending" ? (lander.win ? "#34d399" : "#f87171") : "#38bdf8";
    ctx.fillStyle = padColor;
    ctx.fillRect(lander.padX, groundY - 4, lander.padW, 6);
    ctx.fillStyle = lander.win && phase === "ending" ? "rgba(52, 211, 153, 0.24)" : "rgba(56, 189, 248, 0.14)";
    ctx.fillRect(lander.padX, groundY - 26, lander.padW, 22);

    lander.particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    if (lander.state !== "crashed") {
      ctx.save();
      ctx.translate(lander.x, lander.y);
      ctx.rotate(lander.angle);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 8); ctx.lineTo(-13, 16);
      ctx.moveTo(8, 8); ctx.lineTo(13, 16);
      ctx.stroke();
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.lineTo(10, 8);
      ctx.lineTo(-10, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = lander.win && phase === "ending" ? "#34d399" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, -3, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawFxParticles(lander.fx);
    if (phase === "ending") {
      const p = lander.endProgress;
      drawRingPulse(
        lander.x,
        lander.win ? groundY - 6 : lander.y,
        16 + p * 120,
        lander.win ? "#34d399" : "#f87171",
        (1 - p) * 0.9,
        4
      );
      drawEndingBanner(lander.win ? "TOUCHDOWN!" : "IMPACT!", lander.win ? "#34d399" : "#f87171", p);
    }
  }

  /* ---------------- 2. ASTEROID HYPER-RUN ---------------- */
  const runner = {
    x: 400, score: 0, goal: 600, level: 1, shield: 0, cooldown: 0,
    rocks: [], orbs: [], fx: [], win: false, endProgress: 0, shipYOffset: 0
  };

  function resetAsteroids(keepScore = false) {
    if (!keepScore) {
      runner.score = 0;
      runner.level = 1;
    } else {
      runner.level += 1;
    }
    runner.x = width / 2;
    runner.goal = runner.score + 600 + (runner.level - 1) * 150;
    runner.shield = 0;
    runner.cooldown = 0;
    runner.rocks = [];
    runner.orbs = [];
    runner.fx = [];
    runner.win = false;
    runner.endProgress = 0;
    runner.shipYOffset = 0;
  }

  function updateAsteroids(dt) {
    updateFxParticles(runner.fx, dt, 0.3);

    if (phase === "menu") {
      runner.x = width * 0.5 + Math.sin(performance.now() * 0.0014) * 90;
      return;
    }

    if (phase === "ending") {
      runner.endProgress = Math.min(1, 1 - endingTimer / 1.35);
      if (runner.win) runner.shipYOffset -= 540 * dt;
      return;
    }

    if (phase !== "playing") return;

    if (keys.left) runner.x -= 370 * dt;
    if (keys.right) runner.x += 370 * dt;
    runner.x = Math.max(24, Math.min(width - 24, runner.x));

    if ((keys.action || keys.up) && runner.cooldown <= 0) {
      runner.shield = 1.5;
      runner.cooldown = 4.2;
    }
    runner.shield = Math.max(0, runner.shield - dt);
    runner.cooldown = Math.max(0, runner.cooldown - dt);

    const speedBoost = 1 + runner.score / 1100;
    if (Math.random() < dt * (2.6 + speedBoost * 0.9)) {
      runner.rocks.push({
        x: 20 + Math.random() * (width - 40),
        y: -24,
        r: 12 + Math.random() * 18,
        vy: (150 + Math.random() * 130) * speedBoost
      });
    }
    if (Math.random() < dt * 0.95) {
      runner.orbs.push({ x: 25 + Math.random() * (width - 50), y: -15, vy: 155 });
    }

    const py = height - 54;
    for (let i = runner.rocks.length - 1; i >= 0; i -= 1) {
      const rock = runner.rocks[i];
      rock.y += rock.vy * dt;
      if (Math.hypot(rock.x - runner.x, rock.y - py) < rock.r + 14) {
        if (runner.shield > 0) {
          spawnBurst(runner.fx, rock.x, rock.y, "#38bdf8", 12, 180);
          runner.rocks.splice(i, 1);
          runner.score += 45;
          continue;
        }
        runner.win = false;
        screenShake = 0.5;
        const sc = Math.floor(runner.score);
        saveBest("asteroids", sc);
        spawnBurst(runner.fx, runner.x, py, "#f87171", 32, 260);
        spawnBurst(runner.fx, runner.x, py, "#fbbf24", 16, 170);
        triggerEnding(1.35, {
          win: false,
          title: "Ship Destroyed",
          subtitle: "An asteroid broke through your hull.",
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
      if (rock.y > height + 30) runner.rocks.splice(i, 1);
    }

    for (let i = runner.orbs.length - 1; i >= 0; i -= 1) {
      const orb = runner.orbs[i];
      orb.y += orb.vy * dt;
      if (Math.hypot(orb.x - runner.x, orb.y - py) < 24) {
        runner.score += 120;
        spawnBurst(runner.fx, orb.x, orb.y, "#38bdf8", 10, 140);
        runner.orbs.splice(i, 1);
      } else if (orb.y > height + 20) {
        runner.orbs.splice(i, 1);
      }
    }

    runner.score += dt * 38;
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
        subtitle: "Hyper-lane reached! Ready for faster asteroids?",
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

    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${sc}/${Math.floor(runner.goal)}</strong>`;
    if (hudMid) {
      const shieldTxt = runner.shield > 0
        ? "SHIELD ACTIVE"
        : runner.cooldown > 0
          ? `RECHARGE ${runner.cooldown.toFixed(1)}s`
          : "SHIELD READY";
      hudMid.innerHTML = `SECTOR ${runner.level} · <strong>${shieldTxt}</strong>`;
    }
  }

  function drawAsteroids() {
    ctx.fillStyle = "#040712";
    ctx.fillRect(0, 0, width, height);
    const warpSpeed = phase === "ending" && runner.win ? 0.5 : 0.08;
    stars.forEach((s) => {
      const sy = ((s.y * height + performance.now() * warpSpeed * s.s) % height);
      ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
      ctx.fillRect(s.x * width, sy, s.r * 1.4, s.r * (phase === "ending" && runner.win ? 18 : 3.5));
    });

    runner.orbs.forEach((o) => {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(o.x, o.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
    });

    runner.rocks.forEach((r) => {
      ctx.fillStyle = "#64748b";
      ctx.strokeStyle = "#94a3b8";
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    const py = height - 54 + runner.shipYOffset;
    if (!(phase === "ending" && !runner.win)) {
      if (runner.shield > 0) {
        drawRingPulse(runner.x, py, 24, "#38bdf8", 0.9, 2.6);
      }
      ctx.fillStyle = "#f4f7ff";
      ctx.beginPath();
      ctx.moveTo(runner.x, py - 18);
      ctx.lineTo(runner.x + 13, py + 14);
      ctx.lineTo(runner.x - 13, py + 14);
      ctx.closePath();
      ctx.fill();
    }

    drawFxParticles(runner.fx);
    if (phase === "ending") {
      drawRingPulse(runner.x, height - 54, 18 + runner.endProgress * 130, runner.win ? "#34d399" : "#f87171", (1 - runner.endProgress) * 0.9, 4);
      drawEndingBanner(runner.win ? "SECTOR CLEARED!" : "HULL BREACH!", runner.win ? "#34d399" : "#f87171", runner.endProgress);
    }
  }

  /* ---------------- 3. GRAVITY SLINGSHOT ---------------- */
  const sling = {
    probe: null, trail: [], planet: { x: 400, y: 230, mass: 5800 },
    target: { x: 660, y: 120 }, dragStart: null, dragCurr: null,
    score: 0, level: 1, shots: 0, fx: [], endType: null, endX: 0, endY: 0, endProgress: 0,
    msg: "DRAG BACK TO LAUNCH PROBE"
  };

  function resetSlingshot(keepScore = false) {
    if (!keepScore) {
      sling.score = 0;
      sling.level = 1;
      sling.shots = 0;
    } else {
      sling.level += 1;
    }
    sling.planet.x = width * (0.44 + Math.random() * 0.14);
    sling.planet.y = height * (0.40 + Math.random() * 0.20);
    sling.planet.mass = 5600 + Math.min(2200, (sling.level - 1) * 350);
    sling.target.x = width * (0.74 + Math.random() * 0.15);
    sling.target.y = height * (0.20 + Math.random() * 0.60);
    sling.probe = { x: 88, y: height * 0.5, vx: 0, vy: 0, launched: false };
    sling.trail = [];
    sling.fx = [];
    sling.endType = null;
    sling.endProgress = 0;
    sling.dragStart = null;
    sling.dragCurr = null;
    sling.msg = "DRAG BACK ANYWHERE TO AIM";
  }

  function updateSlingshot(dt) {
    updateFxParticles(sling.fx, dt, 0.35);

    if (phase === "menu") {
      // Gentle orbital demo trail
      const t = performance.now() * 0.0012;
      sling.planet.x = width * 0.5;
      sling.planet.y = height * 0.5;
      sling.target.x = width * 0.78;
      sling.target.y = height * 0.32;
      sling.probe = {
        x: sling.planet.x + Math.cos(t) * 110,
        y: sling.planet.y + Math.sin(t) * 65,
        launched: false
      };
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
      const force = sling.planet.mass / distSq;
      p.vx += (dx / dist) * force * dt * 60;
      p.vy += (dy / dist) * force * dt * 60;
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      sling.trail.push([p.x, p.y]);
      if (sling.trail.length > 110) sling.trail.shift();

      if (dist < 30) {
        sling.endType = "crash";
        sling.endX = p.x;
        sling.endY = p.y;
        screenShake = 0.52;
        spawnBurst(sling.fx, p.x, p.y, "#fb923c", 32, 260);
        spawnBurst(sling.fx, p.x, p.y, "#fde047", 18, 170);
        triggerEnding(1.45, {
          win: false,
          title: "Probe Lost to Gravity",
          subtitle: "Your probe swung too close and crashed into the star.",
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

      if (Math.hypot(p.x - sling.target.x, p.y - sling.target.y) < 30) {
        sling.endType = "win";
        sling.endX = sling.target.x;
        sling.endY = sling.target.y;
        const speedBonus = Math.round(Math.hypot(p.vx, p.vy) * 20);
        sling.score += 200 + speedBonus;
        const isNewBest = saveBest("slingshot", sling.score);
        spawnBurst(sling.fx, sling.target.x, sling.target.y, "#34d399", 30, 250);
        spawnBurst(sling.fx, sling.target.x, sling.target.y, "#38bdf8", 22, 190);
        triggerEnding(1.45, {
          win: true,
          title: "Orbital Lock Confirmed!",
          subtitle: `Clean slingshot around the gravity well! (+${200 + speedBonus})`,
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
          subtitle: "The probe escaped into deep space and missed the beacon.",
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

    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${sling.score}</strong> · SECTOR ${sling.level}`;
    if (hudMid) hudMid.innerHTML = `STATUS: <strong>${sling.msg}</strong>`;
  }

  function drawSlingshot() {
    ctx.fillStyle = "#040712";
    ctx.fillRect(0, 0, width, height);
    stars.forEach((s) => {
      ctx.fillStyle = "rgba(226, 232, 240, 0.45)";
      ctx.fillRect(s.x * width, s.y * height, s.r, s.r);
    });

    // Subtle gravity rings around star
    ctx.strokeStyle = "rgba(251, 191, 36, 0.12)";
    ctx.lineWidth = 1;
    [68, 118].forEach((rr) => {
      ctx.beginPath();
      ctx.arc(sling.planet.x, sling.planet.y, rr, 0, Math.PI * 2);
      ctx.stroke();
    });

    const pg = ctx.createRadialGradient(sling.planet.x, sling.planet.y, 6, sling.planet.x, sling.planet.y, 70);
    pg.addColorStop(0, "#fff4d6");
    pg.addColorStop(0.22, "#fbbf24");
    pg.addColorStop(0.45, "rgba(249, 115, 22, 0.42)");
    pg.addColorStop(1, "transparent");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(sling.planet.x, sling.planet.y, 70, 0, Math.PI * 2);
    ctx.fill();

    const targetColor = phase === "ending" && sling.endType === "win" ? "#34d399" : "#38bdf8";
    ctx.strokeStyle = targetColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(sling.target.x, sling.target.y, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = phase === "ending" && sling.endType === "win" ? "rgba(52, 211, 153, 0.35)" : "rgba(56, 189, 248, 0.2)";
    ctx.fill();

    if (sling.trail.length > 1) {
      ctx.strokeStyle = phase === "ending" && sling.endType === "win" ? "rgba(52, 211, 153, 0.92)" : "rgba(56, 189, 248, 0.72)";
      ctx.lineWidth = phase === "ending" && sling.endType === "win" ? 3.2 : 2.2;
      ctx.beginPath();
      sling.trail.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }

    if (phase === "playing" && sling.dragStart && sling.dragCurr && !sling.probe?.launched) {
      const vx = (sling.dragStart.x - sling.dragCurr.x) * 0.045;
      const vy = (sling.dragStart.y - sling.dragCurr.y) * 0.045;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(sling.probe.x, sling.probe.y);
      ctx.lineTo(sling.probe.x + vx * 26, sling.probe.y + vy * 26);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (sling.probe && !(phase === "ending" && sling.endType === "crash")) {
      ctx.fillStyle = phase === "ending" && sling.endType === "win" ? "#34d399" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(sling.probe.x, sling.probe.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }

    drawFxParticles(sling.fx);
    if (phase === "ending") {
      const p = sling.endProgress;
      const col = sling.endType === "win" ? "#34d399" : sling.endType === "crash" ? "#fb923c" : "#94a3b8";
      const label = sling.endType === "win" ? "TARGET LOCKED!" : sling.endType === "crash" ? "GRAVITY IMPACT!" : "SIGNAL LOST!";
      drawRingPulse(sling.endX, sling.endY, 16 + p * 110, col, (1 - p) * 0.95, 4);
      if (p > 0.2) drawRingPulse(sling.endX, sling.endY, 10 + (p - 0.2) * 140, col, (1 - p) * 0.7, 2.5);
      drawEndingBanner(label, col, p);
    }
  }

  /* ---------------- 4. EXOPLANET TRANSIT HUNTER ---------------- */
  const transit = {
    phase: 0, speed: 0.28, score: 0, hits: 0, misses: 0, totalScans: 0,
    flashTimer: 0, flashColor: "#34d399", fx: [], win: false, endProgress: 0,
    msg: "LOCK WHEN DIP ENTERS BLUE SCAN ZONE"
  };

  function resetTransit(keepScore = false) {
    if (!keepScore) transit.score = 0;
    transit.phase = 0.04;
    transit.speed = 0.28 + (keepScore ? 0.05 : 0);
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
    const hit = Math.abs(transit.phase - 0.5) < 0.095;
    if (hit) {
      transit.hits += 1;
      transit.score += 150;
      transit.flashColor = "#34d399";
      transit.flashTimer = 0.45;
      transit.msg = `CONFIRMED! (${transit.hits}/3)`;
      spawnBurst(transit.fx, width * 0.5, height * 0.34 + 95, "#34d399", 18, 190);
    } else {
      transit.misses += 1;
      transit.score = Math.max(0, transit.score - 40);
      transit.flashColor = "#f87171";
      transit.flashTimer = 0.45;
      transit.msg = `FALSE ALARM (${transit.misses}/3)`;
      screenShake = 0.22;
      spawnBurst(transit.fx, width * 0.5, height * 0.34, "#f87171", 14, 150);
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
          ? "3 planetary transits confirmed from the light curve!"
          : "Wait until the dip lines up inside the blue window.",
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
    ctx.fillStyle = "#040712";
    ctx.fillRect(0, 0, width, height);

    const zoneColor = transit.flashTimer > 0
      ? transit.flashColor
      : (phase === "ending" ? (transit.win ? "#34d399" : "#f87171") : "#38bdf8");
    ctx.fillStyle = transit.flashTimer > 0 || phase === "ending"
      ? (zoneColor === "#34d399" ? "rgba(52, 211, 153, 0.16)" : "rgba(248, 113, 113, 0.16)")
      : "rgba(56, 189, 248, 0.1)";
    ctx.fillRect(width * 0.42, 40, width * 0.16, height - 80);
    ctx.strokeStyle = zoneColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(width * 0.42, 40, width * 0.16, height - 80);

    ctx.strokeStyle = phase === "ending" ? zoneColor : "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let px = 0; px < width; px += 4) {
      const nx = px / width;
      const dist = Math.abs(nx - transit.phase);
      const dip = dist < 0.065 ? Math.cos((dist / 0.065) * (Math.PI / 2)) * 115 : 0;
      const noise = Math.sin(nx * 46 + performance.now() * 0.005) * 6;
      const y = height * 0.34 + dip + noise;
      if (px === 0) ctx.moveTo(px, y);
      else ctx.lineTo(px, y);
    }
    ctx.stroke();

    const starX = width * 0.5;
    const starY = height * 0.72;
    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(starX, starY, 38, 0, Math.PI * 2);
    ctx.fill();

    const px = starX + (transit.phase - 0.5) * 260;
    ctx.fillStyle = "#040712";
    ctx.beginPath();
    ctx.arc(px, starY, 10, 0, Math.PI * 2);
    ctx.fill();

    drawFxParticles(transit.fx);
    if (phase === "ending") {
      drawRingPulse(starX, starY, 38 + transit.endProgress * 120, transit.win ? "#34d399" : "#f87171", (1 - transit.endProgress) * 0.9, 4);
      drawEndingBanner(transit.win ? "TRANSITS CONFIRMED!" : "SURVEY FAILED!", transit.win ? "#34d399" : "#f87171", transit.endProgress);
    }
  }

  /* ---------------- 7. 2D EUROPA DIVE ---------------- */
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
    europa.specks = Array.from({ length: 44 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.6,
      s: 12 + Math.random() * 24,
      a: 0.18 + Math.random() * 0.45
    }));
    for (let i = 0; i < 4; i += 1) {
      europa.vents.push({ x: width * (0.28 + i * 0.24), w: 28 + (i % 2) * 14 });
    }
    for (let i = 0; i < 5; i += 1) {
      europa.crystals.push({ x: width * (0.42 + i * 0.16), y: 95 + Math.random() * Math.max(80, height - 190), r: 9, lit: 0 });
    }
    for (let i = 0; i < 6; i += 1) {
      europa.rocks.push({
        x: width * (0.48 + i * 0.14),
        y: i % 2 === 0 ? 52 + Math.random() * 75 : height - 58 - Math.random() * 85,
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

    const thrust = 340;
    if (keys.left) europa.vx -= thrust * dt;
    if (keys.right) europa.vx += thrust * dt;
    if (keys.up) europa.vy -= thrust * dt;
    if (keys.down) europa.vy += thrust * dt;
    europa.vy += 28 * dt;
    europa.vx *= Math.pow(0.18, dt);
    europa.vy *= Math.pow(0.22, dt);

    europa.x = Math.max(40, Math.min(width - 60, europa.x + europa.vx * dt));
    europa.y = Math.max(58, Math.min(height - 54, europa.y + europa.vy * dt));
    europa.energy = Math.min(100, europa.energy + 18 * dt);
    europa.depth = Math.round(120 + (europa.y / Math.max(1, height)) * 340);

    const scroll = 96 + Math.min(72, europa.score * 0.08);
    europa.score += Math.round(scroll * dt * 0.1);

    if (europa.sonarTimer > 0) {
      europa.sonarTimer = Math.max(0, europa.sonarTimer - dt);
      europa.sonarRadius += 420 * dt;
      europa.crystals.forEach((c) => {
        if (Math.abs(Math.hypot(c.x - europa.sonarX, c.y - europa.sonarY) - europa.sonarRadius) < 36) c.lit = 1;
      });
      europa.rocks.forEach((r) => {
        if (Math.abs(Math.hypot(r.x - europa.sonarX, r.y - europa.sonarY) - europa.sonarRadius) < 36) r.lit = 1;
      });
    }

    europa.specks.forEach((s) => {
      s.x -= (scroll * 0.45 + s.s) * dt;
      if (s.x < 0) { s.x = width + 4; s.y = Math.random() * height; }
    });

    europa.vents.forEach((v) => {
      v.x -= scroll * 0.72 * dt;
      if (Math.random() < 0.32) {
        europa.bubbles.push({ x: v.x + (Math.random() - 0.5) * v.w, y: height - 24, vy: -85 - Math.random() * 90, r: 2 + Math.random() * 3.8, life: 2.2 });
      }
      if (Math.abs(europa.x - v.x) < v.w * 1.15 && europa.y > height * 0.42) {
        europa.vy -= 210 * dt;
        europa.hull -= 10 * dt;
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
      c.lit = Math.max(0, c.lit - dt * 0.45);
      if (Math.hypot(c.x - europa.x, c.y - europa.y) < 30) {
        europa.score += 120;
        europa.cores += 1;
        europa.hull = Math.min(100, europa.hull + 10);
        spawnBurst(europa.fx, c.x, c.y, "#fde68a", 16, 170);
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
            subtitle: `Collected all ${europa.targetCores} Europa ocean mineral cores!`,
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
        r.y = Math.random() < 0.5 ? 52 + Math.random() * 88 : height - 56 - Math.random() * 92;
        r.r = 22 + Math.random() * 24;
      }
    });

    if (europa.y > height - 88) europa.hull -= 6 * dt;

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
    bg.addColorStop(0, "#0b2e4f");
    bg.addColorStop(0.22, "#071d36");
    bg.addColorStop(0.75, "#030c1e");
    bg.addColorStop(1, "#08121f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    for (let i = 0; i < 4; i += 1) {
      const sx = ((width * 0.2 + i * width * 0.26 - performance.now() * 0.015) % (width + 180) + (width + 180)) % (width + 180) - 90;
      const ray = ctx.createLinearGradient(sx, 0, sx + 70, height * 0.65);
      ray.addColorStop(0, "rgba(125, 211, 252, 0.2)");
      ray.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(sx - 18, 0); ctx.lineTo(sx + 28, 0); ctx.lineTo(sx + 120, height * 0.65); ctx.lineTo(sx + 18, height * 0.65);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = "#bae6fd";
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= width; x += 48) {
      ctx.lineTo(x, 26 + Math.sin(x * 0.045 + performance.now() * 0.0006) * 9);
    }
    ctx.lineTo(width, 0);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    europa.vents.forEach((v) => {
      const vg = ctx.createRadialGradient(v.x, height - 10, 4, v.x, height - 60, 120);
      vg.addColorStop(0, "rgba(251, 146, 60, 0.42)");
      vg.addColorStop(1, "rgba(251, 146, 60, 0)");
      ctx.fillStyle = vg;
      ctx.fillRect(v.x - 120, height - 180, 240, 180);
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.moveTo(v.x - v.w, height); ctx.lineTo(v.x - v.w * 0.45, height - 38); ctx.lineTo(v.x + v.w * 0.45, height - 38); ctx.lineTo(v.x + v.w, height);
      ctx.closePath();
      ctx.fill();
    });

    ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
    ctx.lineWidth = 1.2;
    europa.bubbles.forEach((b) => { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); });
    europa.specks.forEach((s) => { ctx.fillStyle = `rgba(186, 230, 253, ${s.a.toFixed(2)})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); });

    const beamAlive = !(phase === "ending" && !europa.win && Math.random() < 0.45);
    if (beamAlive) {
      ctx.save();
      const cone = ctx.createLinearGradient(europa.x + 14, europa.y, europa.x + 280, europa.y);
      cone.addColorStop(0, "rgba(224, 242, 254, 0.34)");
      cone.addColorStop(0.55, "rgba(56, 189, 248, 0.14)");
      cone.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(europa.x + 16, europa.y - 4); ctx.lineTo(europa.x + 285, europa.y - 84); ctx.lineTo(europa.x + 285, europa.y + 84); ctx.lineTo(europa.x + 16, europa.y + 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (europa.sonarTimer > 0) {
      drawRingPulse(europa.sonarX, europa.sonarY, europa.sonarRadius, "#38bdf8", europa.sonarTimer * 0.72, 2.6);
    }

    europa.rocks.forEach((r) => {
      const inBeam = r.x > europa.x && r.x - europa.x < 280 && Math.abs(r.y - europa.y) < 92;
      ctx.fillStyle = inBeam ? "#334155" : "#0f172a";
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      ctx.fill();
      if (r.lit > 0.05 || inBeam) {
        ctx.strokeStyle = `rgba(148, 163, 184, ${Math.max(inBeam ? 0.55 : 0, r.lit).toFixed(2)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    });

    europa.crystals.forEach((c) => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(performance.now() * 0.002 + c.x * 0.02);
      ctx.shadowColor = "#fbbf24";
      ctx.shadowBlur = 12 * Math.max(0.55, c.lit);
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.moveTo(0, -c.r); ctx.lineTo(c.r * 0.85, 0); ctx.lineTo(0, c.r); ctx.lineTo(-c.r * 0.85, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    ctx.save();
    ctx.translate(europa.x, europa.y);
    ctx.rotate(Math.max(-0.32, Math.min(0.32, europa.vy * 0.0018)));
    ctx.fillStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = phase === "ending" && !europa.win ? "#f87171" : "#38bdf8";
    ctx.beginPath();
    ctx.arc(10, -2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#475569";
    ctx.fillRect(-24, -6, 6, 12);
    ctx.restore();

    ctx.fillStyle = "#040812";
    ctx.fillRect(0, height - 18, width, 18);

    drawFxParticles(europa.fx);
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
    if (window.OrbitalGames3D) window.OrbitalGames3D.setInput(key, val);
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
    return true;
  }

  function switchGame(id) {
    activeGame = id;
    clearInputs();
    tabs.forEach((t) => {
      const active = t.dataset.game === id;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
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

  tabs.forEach((t) => t.addEventListener("click", () => switchGame(t.dataset.game)));
  menuBtn?.addEventListener("click", () => {
    clearInputs();
    showMenuOverlay();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (phase === "menu" || phase === "summary")) {
      e.preventDefault();
      startGame(Boolean(phase === "summary" && endingPayload?.win && endingPayload?.canNext));
      return;
    }
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key) && document.activeElement?.tagName !== "INPUT") {
      e.preventDefault();
    }
    if (phase !== "playing") return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { keys.left = true; sync3dInput("left", true); }
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { keys.right = true; sync3dInput("right", true); }
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") { keys.up = true; sync3dInput("up", true); }
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") { keys.down = true; sync3dInput("down", true); }
    if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      if (!keys.action && activeGame === "transit") triggerTransitScan();
      if (e.key === " " && !keys.action && activeGame === "europa") triggerEuropaSonar();
      if (e.key === " " || !is3dGame(activeGame)) {
        keys.action = true;
        sync3dInput("action", true);
      }
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { keys.left = false; sync3dInput("left", false); }
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { keys.right = false; sync3dInput("right", false); }
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") { keys.up = false; sync3dInput("up", false); }
    if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") { keys.down = false; sync3dInput("down", false); }
    if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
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

  window.addEventListener("resize", resize);
  resize();
  switchGame("lander");
  requestAnimationFrame(loop);
})();
