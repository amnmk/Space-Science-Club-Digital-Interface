(() => {
  const canvas = document.getElementById("arcade-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const tabs = document.querySelectorAll("[data-game]");
  const hudLeft = document.getElementById("arcade-hud-left");
  const hudMid = document.getElementById("arcade-hud-mid");
  const hudBest = document.getElementById("arcade-hud-best");
  const badgeEl = document.getElementById("game-badge");
  const titleEl = document.getElementById("game-title");
  const descEl = document.getElementById("game-desc");
  const hintEl = document.getElementById("game-controls-hint");
  const resetBtn = document.getElementById("game-reset-btn");
  const restartBtn = document.getElementById("arcade-restart");
  const padBtns = document.querySelectorAll("[data-pad]");

  const BEST_KEY = "orbital.arcadeBest.v1";
  let bestScores = {};
  try {
    bestScores = JSON.parse(localStorage.getItem(BEST_KEY) || "{}");
  } catch {}

  function saveBest(gameId, score) {
    if (score > (bestScores[gameId] || 0)) {
      bestScores[gameId] = score;
      try {
        localStorage.setItem(BEST_KEY, JSON.stringify(bestScores));
      } catch {}
    }
    if (hudBest) hudBest.innerHTML = `BEST: <strong>${bestScores[gameId] || 0}</strong>`;
  }

  let width = 800;
  let height = 460;
  let dpr = 1;
  let activeGame = "lander";

  const keys = { left: false, right: false, action: false };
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
      badge: "GAME 01 · PHYSICS LANDING",
      title: "Rocket Lunar Lander",
      desc: "Touch down softly on the glowing lunar pad. Keep your vertical speed low and level your hull before fuel runs dry.",
      hint: "CONTROLS: ← / → OR A / D ROTATE · ↑ / W / SPACE THRUST"
    },
    asteroids: {
      badge: "GAME 02 · THRUSTER DODGE",
      title: "Asteroid Hyper-Run",
      desc: "Weave your rocket through tumbling meteors, grab green fuel cells for bonus points, and hit Action for a brief hyper-shield.",
      hint: "CONTROLS: ← / → STEER · ↑ / SPACE HYPER-SHIELD"
    },
    slingshot: {
      badge: "GAME 03 · ORBITAL MECHANICS",
      title: "Gravity Slingshot",
      desc: "Drag back from the probe and release to curve around the planet’s gravity well into the glowing green target beacon.",
      hint: "CONTROLS: DRAG BACK ON CANVAS TO AIM & LAUNCH"
    },
    transit: {
      badge: "GAME 04 · EXOPLANET SCIENCE",
      title: "Exoplanet Transit Hunter",
      desc: "Watch the live starlight monitor. Hit Action (or Space) right when a true U-shaped planetary transit dip passes through the scan window!",
      hint: "CONTROLS: SPACE OR ACTION BUTTON TO LOCK TRANSIT"
    }
  };

  /* ---------------- 1. ROCKET LUNAR LANDER ---------------- */
  const lander = {
    x: 200, y: 70, vx: 1.2, vy: 0, angle: 0, fuel: 100, score: 0, level: 1,
    state: "playing", padX: 400, padW: 110, particles: []
  };

  function resetLander(keepScore = false) {
    if (!keepScore) {
      lander.score = 0;
      lander.level = 1;
    }
    lander.x = 120 + Math.random() * (width - 240);
    lander.y = 65;
    lander.vx = (Math.random() - 0.5) * 1.6;
    lander.vy = 0;
    lander.angle = 0;
    lander.fuel = 100;
    lander.state = "playing";
    lander.padW = Math.max(66, 122 - lander.level * 10);
    lander.padX = 90 + Math.random() * Math.max(80, width - 180 - lander.padW);
    lander.particles = [];
    saveBest("lander", lander.score);
  }

  function updateLander(dt) {
    const groundY = height - 38;
    if (lander.state === "playing") {
      if (keys.left) lander.angle -= 2.4 * dt;
      if (keys.right) lander.angle += 2.4 * dt;

      if (keys.action && lander.fuel > 0) {
        const thrust = 4.9 * dt;
        lander.vx += Math.sin(lander.angle) * thrust;
        lander.vy -= Math.cos(lander.angle) * thrust;
        lander.fuel = Math.max(0, lander.fuel - 19 * dt);
        for (let i = 0; i < 2; i++) {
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

      if (lander.y + 16 >= groundY) {
        lander.y = groundY - 16;
        const speed = Math.hypot(lander.vx, lander.vy);
        const onPad = lander.x >= lander.padX && lander.x <= lander.padX + lander.padW;
        const upright = Math.abs(Math.sin(lander.angle)) < 0.28;
        if (onPad && speed < 2.2 && upright) {
          lander.state = "landed";
          lander.score += Math.round(120 + lander.fuel * 2);
          lander.level += 1;
          saveBest("lander", lander.score);
        } else {
          lander.state = "crashed";
          for (let i = 0; i < 24; i++) {
            const a = Math.random() * Math.PI * 2;
            const s = 1 + Math.random() * 3.5;
            lander.particles.push({ x: lander.x, y: lander.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, color: "#f87171" });
          }
        }
      }
    }

    for (let i = lander.particles.length - 1; i >= 0; i--) {
      const p = lander.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= dt * 2.1;
      if (p.life <= 0) lander.particles.splice(i, 1);
    }

    const speed = Math.hypot(lander.vx, lander.vy).toFixed(1);
    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${lander.score}</strong> · LVL ${lander.level}`;
    if (hudMid) {
      const msg = lander.state === "landed"
        ? "TOUCHDOWN! PRESS RESTART FOR NEXT PAD"
        : lander.state === "crashed"
          ? "HULL IMPACT! PRESS RESTART"
          : `FUEL ${Math.round(lander.fuel)}% · SPD ${speed}`;
      hudMid.innerHTML = `STATUS: <strong>${msg}</strong>`;
    }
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

    // Landing pad
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(lander.padX, groundY - 4, lander.padW, 6);
    ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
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
      // Legs
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 8); ctx.lineTo(-13, 16);
      ctx.moveTo(8, 8); ctx.lineTo(13, 16);
      ctx.stroke();
      // Rocket body
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.lineTo(10, 8);
      ctx.lineTo(-10, 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, -3, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /* ---------------- 2. ASTEROID HYPER-RUN ---------------- */
  const runner = { x: 400, score: 0, shield: 0, cooldown: 0, rocks: [], orbs: [], over: false };

  function resetAsteroids() {
    runner.x = width / 2;
    runner.score = 0;
    runner.shield = 0;
    runner.cooldown = 0;
    runner.rocks = [];
    runner.orbs = [];
    runner.over = false;
    saveBest("asteroids", 0);
  }

  function updateAsteroids(dt) {
    if (!runner.over) {
      if (keys.left) runner.x -= 360 * dt;
      if (keys.right) runner.x += 360 * dt;
      runner.x = Math.max(24, Math.min(width - 24, runner.x));

      if (keys.action && runner.cooldown <= 0) {
        runner.shield = 1.4;
        runner.cooldown = 4.5;
      }
      runner.shield = Math.max(0, runner.shield - dt);
      runner.cooldown = Math.max(0, runner.cooldown - dt);

      const speedBoost = 1 + runner.score / 1200;
      if (Math.random() < dt * (2.6 + speedBoost * 0.9)) {
        runner.rocks.push({ x: 20 + Math.random() * (width - 40), y: -24, r: 12 + Math.random() * 18, vy: (150 + Math.random() * 130) * speedBoost });
      }
      if (Math.random() < dt * 0.85) {
        runner.orbs.push({ x: 25 + Math.random() * (width - 50), y: -15, vy: 155 });
      }

      const py = height - 54;
      for (let i = runner.rocks.length - 1; i >= 0; i--) {
        const rock = runner.rocks[i];
        rock.y += rock.vy * dt;
        if (Math.hypot(rock.x - runner.x, rock.y - py) < rock.r + 14) {
          if (runner.shield > 0) {
            runner.rocks.splice(i, 1);
            runner.score += 40;
            continue;
          } else {
            runner.over = true;
            saveBest("asteroids", Math.floor(runner.score));
          }
        }
        if (rock.y > height + 30) runner.rocks.splice(i, 1);
      }

      for (let i = runner.orbs.length - 1; i >= 0; i--) {
        const orb = runner.orbs[i];
        orb.y += orb.vy * dt;
        if (Math.hypot(orb.x - runner.x, orb.y - py) < 22) {
          runner.score += 120;
          runner.orbs.splice(i, 1);
        } else if (orb.y > height + 20) {
          runner.orbs.splice(i, 1);
        }
      }
      runner.score += dt * 35;
      saveBest("asteroids", Math.floor(runner.score));
    }

    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${Math.floor(runner.score)}</strong>`;
    if (hudMid) {
      const shieldTxt = runner.shield > 0 ? "SHIELD ACTIVE" : runner.cooldown > 0 ? `RECHARGING ${runner.cooldown.toFixed(1)}s` : "SHIELD READY";
      hudMid.innerHTML = `STATUS: <strong>${runner.over ? "SHIP HIT! PRESS RESTART" : shieldTxt}</strong>`;
    }
  }

  function drawAsteroids() {
    ctx.fillStyle = "#040712";
    ctx.fillRect(0, 0, width, height);
    stars.forEach((s) => {
      const sy = ((s.y * height + performance.now() * 0.08 * s.s) % height);
      ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
      ctx.fillRect(s.x * width, sy, s.r * 1.4, s.r * 3.5);
    });

    runner.orbs.forEach((o) => {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(o.x, o.y, 7, 0, Math.PI * 2);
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

    const py = height - 54;
    if (runner.shield > 0) {
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(runner.x, py, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = runner.over ? "#f87171" : "#f4f7ff";
    ctx.beginPath();
    ctx.moveTo(runner.x, py - 18);
    ctx.lineTo(runner.x + 13, py + 14);
    ctx.lineTo(runner.x - 13, py + 14);
    ctx.closePath();
    ctx.fill();
  }

  /* ---------------- 3. GRAVITY SLINGSHOT ---------------- */
  const sling = {
    probe: null, trail: [], planet: { x: 400, y: 230, mass: 5800 },
    target: { x: 660, y: 120 }, dragStart: null, dragCurr: null, score: 0, msg: "DRAG BACK TO LAUNCH PROBE"
  };

  function resetSlingshot(keepScore = false) {
    if (!keepScore) sling.score = 0;
    sling.planet.x = width * (0.45 + Math.random() * 0.14);
    sling.planet.y = height * (0.42 + Math.random() * 0.18);
    sling.target.x = width * (0.74 + Math.random() * 0.16);
    sling.target.y = height * (0.2 + Math.random() * 0.6);
    sling.probe = { x: 88, y: height * 0.5, vx: 0, vy: 0, launched: false };
    sling.trail = [];
    sling.msg = "DRAG BACK ANYWHERE ON CANVAS TO LAUNCH";
    saveBest("slingshot", sling.score);
  }

  function updateSlingshot(dt) {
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
      if (sling.trail.length > 90) sling.trail.shift();

      if (dist < 30) {
        sling.msg = "CRUSHED BY GRAVITY! LAUNCHING NEW PROBE";
        resetSlingshot(true);
      } else if (Math.hypot(p.x - sling.target.x, p.y - sling.target.y) < 28) {
        sling.score += 200;
        saveBest("slingshot", sling.score);
        sling.msg = "ORBITAL TARGET HIT! +200";
        resetSlingshot(true);
      } else if (p.x < -40 || p.x > width + 40 || p.y < -40 || p.y > height + 40) {
        sling.msg = "LOST IN DEEP SPACE — TRY ANOTHER ANGLE";
        resetSlingshot(true);
      }
    }
    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${sling.score}</strong>`;
    if (hudMid) hudMid.innerHTML = `STATUS: <strong>${sling.msg}</strong>`;
  }

  function drawSlingshot() {
    ctx.fillStyle = "#040712";
    ctx.fillRect(0, 0, width, height);
    stars.forEach((s) => {
      ctx.fillStyle = "rgba(226, 232, 240, 0.45)";
      ctx.fillRect(s.x * width, s.y * height, s.r, s.r);
    });

    // Gravity planet
    const pg = ctx.createRadialGradient(sling.planet.x, sling.planet.y, 6, sling.planet.x, sling.planet.y, 70);
    pg.addColorStop(0, "#fbbf24");
    pg.addColorStop(0.38, "rgba(249, 115, 22, 0.4)");
    pg.addColorStop(1, "transparent");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(sling.planet.x, sling.planet.y, 70, 0, Math.PI * 2);
    ctx.fill();

    // Target beacon
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sling.target.x, sling.target.y, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
    ctx.fill();

    // Trail
    if (sling.trail.length > 1) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      sling.trail.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
    }

    if (sling.dragStart && sling.dragCurr && !sling.probe?.launched) {
      const vx = (sling.dragStart.x - sling.dragCurr.x) * 0.045;
      const vy = (sling.dragStart.y - sling.dragCurr.y) * 0.045;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(sling.probe.x, sling.probe.y);
      ctx.lineTo(sling.probe.x + vx * 24, sling.probe.y + vy * 24);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (sling.probe) {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(sling.probe.x, sling.probe.y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ---------------- 4. EXOPLANET TRANSIT HUNTER ---------------- */
  const transit = { phase: 0, dipCenter: 0.5, isReal: true, score: 0, msg: "WATCH LIGHT CURVE · LOCK ON DIP" };

  function resetTransit(keepScore = false) {
    if (!keepScore) transit.score = 0;
    transit.phase = 0;
    transit.dipCenter = 0.5;
    transit.isReal = true;
    transit.msg = "HIT ACTION WHEN DIP ENTERS GREEN SCAN ZONE";
    saveBest("transit", transit.score);
  }

  function triggerTransitScan() {
    if (activeGame !== "transit") return;
    const xPos = transit.phase;
    if (Math.abs(xPos - 0.5) < 0.09) {
      transit.score += 150;
      transit.msg = "EXOPLANET TRANSIT CONFIRMED! +150";
      saveBest("transit", transit.score);
    } else {
      transit.score = Math.max(0, transit.score - 40);
      transit.msg = "NOISE / FALSE POSITIVE (-40)";
    }
    transit.phase = 0.05;
  }

  function updateTransit(dt) {
    transit.phase = (transit.phase + dt * 0.28) % 1;
    if (hudLeft) hudLeft.innerHTML = `SCORE: <strong>${transit.score}</strong>`;
    if (hudMid) hudMid.innerHTML = `STATUS: <strong>${transit.msg}</strong>`;
  }

  function drawTransit() {
    ctx.fillStyle = "#040712";
    ctx.fillRect(0, 0, width, height);

    // Scan zone
    ctx.fillStyle = "rgba(56, 189, 248, 0.1)";
    ctx.fillRect(width * 0.43, 40, width * 0.14, height - 80);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.strokeRect(width * 0.43, 40, width * 0.14, height - 80);

    // Light curve
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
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

    // Star & transiting planet preview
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
  }

  /* ---------------- INPUT & LOOP ---------------- */
  function resetCurrentGame() {
    if (activeGame === "lander") resetLander(false);
    else if (activeGame === "asteroids") resetAsteroids();
    else if (activeGame === "slingshot") resetSlingshot(false);
    else resetTransit(false);
  }

  function switchGame(id) {
    activeGame = id;
    tabs.forEach((t) => {
      const active = t.dataset.game === id;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    const meta = GAME_META[id];
    if (badgeEl) badgeEl.textContent = meta.badge;
    if (titleEl) titleEl.textContent = meta.title;
    if (descEl) descEl.textContent = meta.desc;
    if (hintEl) hintEl.textContent = meta.hint;
    if (hudBest) hudBest.innerHTML = `BEST: <strong>${bestScores[id] || 0}</strong>`;
    resetCurrentGame();
  }

  tabs.forEach((t) => t.addEventListener("click", () => switchGame(t.dataset.game)));
  resetBtn?.addEventListener("click", resetCurrentGame);
  restartBtn?.addEventListener("click", resetCurrentGame);

  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", " "].includes(e.key) && document.activeElement?.tagName !== "INPUT") {
      e.preventDefault();
    }
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") {
      if (!keys.action && activeGame === "transit") triggerTransitScan();
      keys.action = true;
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") keys.action = false;
  });

  padBtns.forEach((btn) => {
    const dir = btn.dataset.pad;
    const down = (e) => {
      e.preventDefault();
      if (dir === "action" && activeGame === "transit") triggerTransitScan();
      keys[dir] = true;
    };
    const up = () => { keys[dir] = false; };
    btn.addEventListener("pointerdown", down);
    btn.addEventListener("pointerup", up);
    btn.addEventListener("pointerleave", up);
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (activeGame === "transit") {
      triggerTransitScan();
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

    if (activeGame === "lander") { updateLander(dt); drawLander(); }
    else if (activeGame === "asteroids") { updateAsteroids(dt); drawAsteroids(); }
    else if (activeGame === "slingshot") { updateSlingshot(dt); drawSlingshot(); }
    else { updateTransit(dt); drawTransit(); }

    requestAnimationFrame(loop);
  }

  window.addEventListener("resize", resize);
  resize();
  switchGame("lander");
  requestAnimationFrame(loop);
})();
