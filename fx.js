(function () {
  "use strict";

  const reduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.motion === "reduced";
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* =========================================================================
     1. INTERACTIVE HERO GRAVITY STARFIELD CANVAS (click -> GW ripple!)
     ========================================================================= */
  function initHeroGravityCanvas() {
    const hero = document.querySelector(".hero");
    if (!hero || hero.querySelector(".hero-fx-canvas")) return;

    const canvas = document.createElement("canvas");
    canvas.className = "hero-fx-canvas";
    canvas.setAttribute("aria-hidden", "true");
    hero.prepend(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let stars = [];
    let ripples = [];
    let meteors = [];
    let nextMeteorAt = 1.4;
    let pointer = { x: -9999, y: -9999, active: false };
    let accentRgb = "232, 185, 79";
    let inkRgb = "246, 242, 232";

    function hexToRgb(str, fallback) {
      const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((str || "").trim());
      if (!m) return fallback;
      let h = m[1];
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      return `${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}`;
    }

    function syncColors() {
      const cs = getComputedStyle(document.documentElement);
      accentRgb = hexToRgb(cs.getPropertyValue("--accent"), "232, 185, 79");
      inkRgb = hexToRgb(cs.getPropertyValue("--ui-ink"), "246, 242, 232");
    }

    function resize() {
      const rect = hero.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(320, Math.floor(rect.height));
      // 1x DPR for guaranteed smooth 60 FPS on 8 GB laptops
      canvas.width = width;
      canvas.height = height;
      const count = Math.min(68, Math.max(36, Math.floor((width * height) / 14000)));
      stars = Array.from({ length: count }, (_, i) => ({
        bx: Math.random() * width,
        by: Math.random() * height,
        x: 0,
        y: 0,
        r: 0.7 + Math.random() * 1.45,
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.1,
        tw: Math.random() * Math.PI * 2,
        warm: i % 3 === 0
      }));
      stars.forEach((s) => { s.x = s.bx; s.y = s.by; });
    }

    function spawnRippleAt(lx, ly, maxRScale = 0.62, delayMs = 0, opts = {}) {
      if (reduced()) return;
      const pushWave = () => {
        ripples.push({
          x: lx,
          y: ly,
          r: 12,
          maxR: Math.max(width, height) * maxRScale,
          life: 0,
          rate: opts.rate || 0.52,
          boost: opts.boost || 1
        });
        if (ripples.length > 8) ripples.shift();
      };
      if (delayMs > 0) setTimeout(pushWave, delayMs);
      else pushWave();
    }

    function spawnRipple(clientX, clientY) {
      const rect = hero.getBoundingClientRect();
      spawnRippleAt(clientX - rect.left, clientY - rect.top, 0.58, 0, { rate: 0.54, boost: 1.15 });
    }

    function launchAfterBlackHoleRipples() {
      if (reduced()) return;
      const cx = width * 0.5;
      const cy = height * 0.48;
      spawnRippleAt(cx, cy, 0.78, 0, { rate: 0.40, boost: 1.45 });
      spawnRippleAt(cx, cy, 0.74, 210, { rate: 0.42, boost: 1.35 });
      spawnRippleAt(cx, cy, 0.70, 440, { rate: 0.44, boost: 1.25 });
      spawnRippleAt(cx, cy, 0.66, 700, { rate: 0.46, boost: 1.10 });
    }

    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { pointer.active = false; }, { passive: true });
    hero.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button, input, select")) return;
      spawnRipple(e.clientX, e.clientY);
    });

    syncColors();
    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("orbital:theme-change", syncColors);
    window.addEventListener("orbital:intro-reveal", launchAfterBlackHoleRipples);

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, Math.max(0.008, (now - last) / 1000));
      last = now;
      ctx.clearRect(0, 0, width, height);

      const isReduced = reduced();

      // Draw expanding silky-smooth 96-pt quadrupole gravitational wave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const w = ripples[i];
        w.life += dt * (w.rate || 0.52);
        if (w.life >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        const p = w.life;
        w.r = 14 + w.maxR * Math.pow(p, 0.74);
        const alpha = Math.min(0.95, Math.sin(p * Math.PI) * 0.54 * (w.boost || 1));

        ctx.save();
        ctx.translate(w.x, w.y);
        for (let k = 0; k < 2; k++) {
          const rk = w.r * (1 - k * 0.11);
          if (rk < 6) continue;
          ctx.beginPath();
          const steps = 96;
          for (let s = 0; s <= steps; s++) {
            const ang = (s / steps) * Math.PI * 2;
            const mod = 1 + 0.048 * Math.cos(ang * 2 + p * 4.5 + k * 1.4);
            const px = Math.cos(ang) * rk * mod;
            const py = Math.sin(ang) * rk * mod;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.strokeStyle = `rgba(${accentRgb}, ${(alpha * (k === 0 ? 0.32 : 0.18)).toFixed(3)})`;
          ctx.lineWidth = k === 0 ? 7.5 : 4.2;
          ctx.stroke();
          ctx.strokeStyle = k === 0
            ? `rgba(${inkRgb}, ${(alpha * 0.85).toFixed(3)})`
            : `rgba(${accentRgb}, ${(alpha * 0.72).toFixed(3)})`;
          ctx.lineWidth = k === 0 ? 1.8 : 1.15;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw gently drifting & wave-perturbed constellation stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (!isReduced) {
          s.bx = (s.bx + s.vx * (dt * 60) + width) % width;
          s.by = (s.by + s.vy * (dt * 60) + height) % height;
          s.tw += dt * 1.4;
        }
        let ox = 0;
        let oy = 0;

        if (!isReduced && pointer.active) {
          const dx = s.bx - pointer.x;
          const dy = s.by - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 25600 && distSq > 4) {
            const d = Math.sqrt(distSq);
            const pull = (1 - d / 160) * 14;
            ox += (dx / d) * pull;
            oy += (dy / d) * pull;
          }
        }
        for (let rIdx = 0; rIdx < ripples.length; rIdx++) {
          const w = ripples[rIdx];
          const dx = s.bx - w.x;
          const dy = s.by - w.y;
          const d = Math.hypot(dx, dy);
          const band = Math.abs(d - w.r);
          if (band < 46 && d > 1) {
            const push = (1 - band / 46) * Math.sin(w.life * Math.PI) * 14;
            ox += (dx / d) * push;
            oy += (dy / d) * push;
          }
        }

        s.x += (s.bx + ox - s.x) * 0.16;
        s.y += (s.by + oy - s.y) * 0.16;

        const twAlpha = 0.28 + 0.38 * (0.5 + 0.5 * Math.sin(s.tw));
        ctx.fillStyle = s.warm
          ? `rgba(${accentRgb}, ${(twAlpha * 0.92).toFixed(3)})`
          : `rgba(${inkRgb}, ${(twAlpha * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Calm drifting constellation stars (random diagonal meteor streaks removed)

      // Crisp short constellation filaments near cursor
      if (!isReduced && pointer.active) {
        ctx.lineWidth = 0.7;
        for (let i = 0; i < stars.length; i++) {
          const a = stars[i];
          const da = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (da > 150) continue;
          ctx.strokeStyle = `rgba(${accentRgb}, ${((1 - da / 150) * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* =========================================================================
     1B. INNOVATIVE SPACE SCIENCE CLUB CREST ICON (Header & Footer)
     ========================================================================= */
  function initBrandCrest() {
    document.querySelectorAll(".brand-mark").forEach((mark) => {
      if (mark.classList.contains("brand-mark--crest")) return;
      mark.classList.add("brand-mark--crest");
      mark.innerHTML = `
        <svg class="ssc-crest-svg" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle class="ssc-crest-ring" cx="20" cy="20" r="17.5" stroke="currentColor" stroke-width="1.25" stroke-dasharray="16 6 5 6" opacity="0.72"/>
          <g transform="rotate(-24 20 20)">
            <ellipse cx="20" cy="20" rx="14.5" ry="5.8" stroke="currentColor" stroke-width="1.2" stroke-dasharray="46 12" opacity="0.9"/>
          </g>
          <polygon class="ssc-crest-hex" points="20,9.5 29.1,14.75 29.1,25.25 20,30.5 10.9,25.25 10.9,14.75" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" fill="currentColor" fill-opacity="0.1"/>
          <path class="ssc-crest-star" d="M20 13.5 L21.45 18.55 L26.5 20 L21.45 21.45 L20 26.5 L18.55 21.45 L13.5 20 L18.55 18.55 Z" fill="currentColor"/>
          <circle class="ssc-crest-sat" cx="32.5" cy="11.5" r="2.1" fill="#7dd3fc"/>
        </svg>`;
    });
  }

  /* =========================================================================
     2. HERO ART: ORBITING JWST GOLDEN HEXAGON & CLICK-TO-RIPPLE
     ========================================================================= */
  function initHeroArtUpgrade() {
    const heroArt = document.querySelector(".hero-art");
    if (!heroArt || heroArt.querySelector(".jwst-orbit-node")) return;

    const node = document.createElement("div");
    node.className = "jwst-orbit-node";
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = `
      <svg class="jwst-hex-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <polygon points="18,2 23,5 23,11 18,14 13,11 13,5" fill="#e8b94f" stroke="#f7e2a8" stroke-width=".9"/>
        <polygon points="10,7 15,10 15,16 10,19 5,16 5,10" fill="#d9a132" stroke="#f7e2a8" stroke-width=".8"/>
        <polygon points="26,7 31,10 31,16 26,19 21,16 21,10" fill="#f3d792" stroke="#f7e2a8" stroke-width=".8"/>
        <polygon points="10,17 15,20 15,26 10,29 5,26 5,20" fill="#f0c869" stroke="#f7e2a8" stroke-width=".8"/>
        <polygon points="26,17 31,20 31,26 26,29 21,26 21,20" fill="#c98a1c" stroke="#f7e2a8" stroke-width=".8"/>
        <polygon points="18,22 23,25 23,31 18,34 13,31 13,25" fill="#e8b94f" stroke="#f7e2a8" stroke-width=".9"/>
        <polygon points="18,12 22.5,14.6 22.5,20.4 18,23 13.5,20.4 13.5,14.6" fill="#070709" stroke="#f7e2a8" stroke-width=".9"/>
      </svg>`;
    heroArt.append(node);

    heroArt.addEventListener("pointerdown", (e) => {
      if (reduced()) return;
      const rect = heroArt.getBoundingClientRect();
      const wave = document.createElement("span");
      wave.className = "hero-art-wave";
      wave.style.left = `${e.clientX - rect.left}px`;
      wave.style.top = `${e.clientY - rect.top}px`;
      heroArt.append(wave);
      wave.addEventListener("animationend", () => wave.remove(), { once: true });
      setTimeout(() => wave.remove(), 1250);
    });

    if (finePointer) {
      const earth = heroArt.querySelector(".planet-earth");
      const saturn = heroArt.querySelector(".planet-saturn");
      const moon = heroArt.querySelector(".planet-moon");
      heroArt.addEventListener("pointermove", (e) => {
        if (reduced()) return;
        const r = heroArt.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        if (earth) earth.style.translate = `${(nx * -12).toFixed(1)}px ${(ny * -12).toFixed(1)}px`;
        if (saturn) saturn.style.translate = `${(nx * 18).toFixed(1)}px ${(ny * 16).toFixed(1)}px`;
        if (moon) moon.style.translate = `${(nx * 24).toFixed(1)}px ${(ny * 20).toFixed(1)}px`;
      }, { passive: true });
      heroArt.addEventListener("pointerleave", () => {
        [earth, saturn, moon].forEach((el) => { if (el) el.style.translate = ""; });
      }, { passive: true });
    }
  }

  /* =========================================================================
     3. MAGNETIC SPOTLIGHT & SUBTLE 3D TILT ON CARDS + MAGNETIC CTAs
     ========================================================================= */
  function initSpotlightAndTilt() {
    const cards = document.querySelectorAll(
      ".activity-card, .about-card, .update-pill-card, .world-card, .field-card, .meetup-card, .studio-theme-card, .lab-widget-card, .member-roster-card"
    );
    cards.forEach((card) => card.classList.add("fx-tilt-card"));

    if (finePointer) {
      let activeCard = null;
      document.addEventListener("pointermove", (e) => {
        const card = e.target.closest(".fx-tilt-card");
        if (activeCard && activeCard !== card) {
          activeCard.style.transform = "";
        }
        activeCard = card;
        if (!card) return;
        const r = card.getBoundingClientRect();
        const px = e.clientX - r.left;
        const py = e.clientY - r.top;
        card.style.setProperty("--mx", `${px.toFixed(1)}px`);
        card.style.setProperty("--my", `${py.toFixed(1)}px`);
        if (reduced()) return;
        const rx = ((py / r.height) - 0.5) * -4.2;
        const ry = ((px / r.width) - 0.5) * 4.2;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
      }, { passive: true });
      document.addEventListener("pointerleave", () => {
        if (activeCard) {
          activeCard.style.transform = "";
          activeCard = null;
        }
      }, { passive: true });
    }

    if (!finePointer) return;
    document.querySelectorAll(".button-primary, .nav-cta").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        if (reduced()) return;
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 7;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 5;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* =========================================================================
     4. GLOBAL CTRL+K / CMD+K COMMAND PALETTE
     ========================================================================= */
  function initCommandPalette() {
    if (document.getElementById("fx-cmd-backdrop")) return;

    const ITEMS = [
      // Pages
      { group: "Navigate", badge: "01", title: "Home", sub: "Hero, skywatch briefing & deep-space labs", kind: "Page", href: "index.html" },
      { group: "Navigate", badge: "3D", title: "3D Solar System", sub: "Interactive orbits, rovers & famous probes", kind: "Page", href: "solar-system.html" },
      { group: "Navigate", badge: "02", title: "Night Sky & Galaxy", sub: "Star dome, constellations & Milky Way arms", kind: "Page", href: "night-sky.html" },
      { group: "Navigate", badge: "03", title: "Planets & Weight", sub: "3D globes, gravity & orbital comparison", kind: "Page", href: "planets.html" },
      { group: "Navigate", badge: "SL", title: "Space Lab (6 Sims)", sub: "Gravity, exoplanets, escape, Moon, black hole lensing & rocket staging", kind: "Page", href: "gravity-lab.html" },
      { group: "Navigate", badge: "NV", title: "NASA & External Labs (15)", sub: "Live embedded NASA Eyes, PhET HTML5 physics & Stellarium Web", kind: "Page", href: "nasa-hub.html" },
      { group: "Navigate", badge: "BH", title: "Black Hole Lensing Sim", sub: "Bend galaxy light into Einstein rings & arcs", kind: "Sim", href: "gravity-lab.html?sim=lensing" },
      { group: "Navigate", badge: "RK", title: "Rocket Staging & Δv Lab", sub: "Tsiolkovsky equation multi-stage launch simulator", kind: "Sim", href: "gravity-lab.html?sim=rocketry" },
      { group: "Navigate", badge: "NE", title: "NASA Eyes: Solar System", sub: "Live 3D NASA mission & spacecraft viewer", kind: "Embed", href: "nasa-hub.html?app=solar-system" },
      { group: "Navigate", badge: "EX", title: "NASA Eyes: Exoplanets", sub: "Explore discovered alien star systems in 3D", kind: "Embed", href: "nasa-hub.html?app=exo" },
      { group: "Navigate", badge: "AS", title: "NASA Eyes: Asteroids", sub: "Track near-Earth objects & flybys live", kind: "Embed", href: "nasa-hub.html?app=asteroids" },
      { group: "Navigate", badge: "M2", title: "NASA Mars 2020 Rover", sub: "Perseverance landing & Jezero traverse", kind: "Embed", href: "nasa-hub.html?app=mars2020" },
      { group: "Navigate", badge: "KP", title: "PhET Kepler’s Laws", sub: "Interactive orbital area & eccentricity lab", kind: "Embed", href: "nasa-hub.html?app=keplers-laws" },
      { group: "Navigate", badge: "DS", title: "Deep Space Network Now", sub: "Live dish telemetry with Voyager & JWST", kind: "Embed", href: "nasa-hub.html?app=dsn" },
      { group: "Navigate", badge: "GM", title: "Space Arcade Games", sub: "Lunar lander, asteroid dodge & more", kind: "Page", href: "games.html" },
      { group: "Navigate", badge: "QZ", title: "Space Trivia Quiz", sub: "Race bots across cosmic Q&A rounds", kind: "Page", href: "quiz.html" },
      { group: "Navigate", badge: "AB", title: "About the Club", sub: "Our mission, people & callsigns", kind: "Page", href: "about.html" },
      { group: "Navigate", badge: "MB", title: "Club Members (81)", sub: "School Of Tomorrow CMC 26/27 AD roster", kind: "Page", href: "members.html" },
      { group: "Navigate", badge: "AT", title: "Members Attendance Grid", sub: "GitHub-style Thursday attendance activity matrix & admin edit", kind: "Attendance", href: "members.html?tab=attendance" },
      { group: "Navigate", badge: "AC", title: "Activities & Meetups", sub: "Skywatch checklist & RSVP sessions", kind: "Page", href: "activities.html" },
      { group: "Navigate", badge: "FN", title: "Field Notes & Logs", sub: "2026 milestones & member sightings", kind: "Page", href: "field-notes.html" },
      { group: "Navigate", badge: "UI", title: "UI Theme Studio", sub: "Preview all 6 themes & customize layout", kind: "Page", href: "themes.html" },
      // Themes
      { group: "Themes", badge: "JW", title: "James Webb Gold (Default)", sub: "Matte carbon & honeycomb gold", kind: "Theme", action: () => window.OrbitalTheme?.set({ theme: "jwst" }) },
      { group: "Themes", badge: "AL", title: "Aurora Lab", sub: "Polar teal × JWST gold × Navy × Mars", kind: "Theme", action: () => window.OrbitalTheme?.set({ theme: "aurora" }) },
      { group: "Themes", badge: "CL", title: "Classic Space Club", sub: "Original deep-navy glass & cyan UI", kind: "Theme", action: () => window.OrbitalTheme?.set({ theme: "classic" }) },
      { group: "Themes", badge: "MC", title: "Mission Control", sub: "Flat obsidian aerospace console", kind: "Theme", action: () => window.OrbitalTheme?.set({ theme: "mission" }) },
      { group: "Themes", badge: "OP", title: "Observatory Paper", sub: "High-contrast daylight editorial theme", kind: "Theme", action: () => window.OrbitalTheme?.set({ theme: "paper" }) },
      { group: "Themes", badge: "MT", title: "Mars Telemetry", sub: "Volcanic basalt & copper dust ops", kind: "Theme", action: () => window.OrbitalTheme?.set({ theme: "mars" }) },
      // Quick Actions
      { group: "Actions", badge: "UI", title: "Open Theme Studio Drawer", sub: "Quick live tweak panel on the right", kind: "Action", action: () => window.OrbitalTheme?.openStudio() },
      { group: "Actions", badge: "HX", title: "Toggle Honeycomb / Grid Backdrop", sub: "Switch between Stars and Grid patterns", kind: "Action", action: () => {
        const cur = window.OrbitalTheme?.get()?.backdrop;
        window.OrbitalTheme?.set({ backdrop: cur === "grid" ? "stars" : "grid" });
      }},
      { group: "Actions", badge: "BH", title: "Replay Black Hole Intro", sub: "Watch the Yin-Yang convergence & GW waves", kind: "Action", action: () => {
        try { sessionStorage.removeItem("orbital.introPlayed.v1"); } catch {}
        const url = new URL("index.html", window.location.href);
        url.searchParams.set("replay", "1");
        window.location.assign(url.href);
      }},
      { group: "Actions", badge: "MT", title: "Toggle Reduced Motion", sub: "Switch between Full and Reduced animations", kind: "Action", action: () => {
        const cur = window.OrbitalTheme?.get()?.motion;
        window.OrbitalTheme?.set({ motion: cur === "reduced" ? "full" : "reduced" });
      }}
    ];

    const backdrop = document.createElement("div");
    backdrop.id = "fx-cmd-backdrop";
    backdrop.className = "fx-cmd-backdrop";
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.innerHTML = `
      <div class="fx-cmd-dialog" role="dialog" aria-modal="true" aria-label="Quick command palette">
        <div class="fx-cmd-search-wrap">
          <svg class="fx-cmd-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <path d="M20 20l-3.5-3.5"></path>
          </svg>
          <input class="fx-cmd-input" id="fx-cmd-input" type="text" placeholder="Jump to page, switch theme, or run action…" autocomplete="off" spellcheck="false">
          <button type="button" class="fx-cmd-esc" id="fx-cmd-esc">ESC</button>
        </div>
        <div class="fx-cmd-list" id="fx-cmd-list" role="listbox"></div>
        <div class="fx-cmd-foot">
          <span>↑↓ Navigate · ↵ Select</span>
          <span>Space Science Club</span>
        </div>
      </div>`;
    document.body.append(backdrop);

    const input = backdrop.querySelector("#fx-cmd-input");
    const list = backdrop.querySelector("#fx-cmd-list");
    const escBtn = backdrop.querySelector("#fx-cmd-esc");
    let filtered = [...ITEMS];
    let selectedIndex = 0;

    function renderList() {
      if (!filtered.length) {
        list.innerHTML = `<div class="fx-cmd-empty">No matches for "${input.value.replace(/[<>&"]/g, "")}"</div>`;
        return;
      }
      let lastGroup = "";
      list.innerHTML = filtered.map((item, idx) => {
        const heading = item.group !== lastGroup
          ? `<div class="fx-cmd-group-label">${item.group}</div>`
          : "";
        lastGroup = item.group;
        return `${heading}
          <button type="button" class="fx-cmd-item${idx === selectedIndex ? " is-selected" : ""}" data-cmd-idx="${idx}" role="option" aria-selected="${idx === selectedIndex}">
            <span class="fx-cmd-item-main">
              <span class="fx-cmd-badge">${item.badge}</span>
              <span>
                <span class="fx-cmd-title">${item.title}</span>
                <span class="fx-cmd-sub">${item.sub}</span>
              </span>
            </span>
            <span class="fx-cmd-kind">${item.kind}</span>
          </button>`;
      }).join("");
      list.querySelector(".is-selected")?.scrollIntoView({ block: "nearest" });
    }

    function openPalette(initialQuery = "") {
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
      input.value = typeof initialQuery === "string" ? initialQuery : "";
      const q = input.value.trim().toLowerCase();
      filtered = !q
        ? [...ITEMS]
        : ITEMS.filter((it) =>
            `${it.title} ${it.sub} ${it.group} ${it.kind}`.toLowerCase().includes(q)
          );
      selectedIndex = 0;
      renderList();
      setTimeout(() => input.focus(), 25);
    }

    function closePalette() {
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
    }

    function runItem(item) {
      closePalette();
      if (!item) return;
      if (item.action) item.action();
      else if (item.href) window.location.href = item.href;
    }

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      filtered = !q
        ? [...ITEMS]
        : ITEMS.filter((it) =>
            `${it.title} ${it.sub} ${it.group} ${it.kind}`.toLowerCase().includes(q)
          );
      selectedIndex = 0;
      renderList();
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % Math.max(1, filtered.length);
        renderList();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + Math.max(1, filtered.length)) % Math.max(1, filtered.length);
        renderList();
      } else if (e.key === "Enter") {
        e.preventDefault();
        runItem(filtered[selectedIndex]);
      } else if (e.key === "Escape") {
        e.preventDefault();
        closePalette();
      }
    });

    list.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cmd-idx]");
      if (!btn) return;
      runItem(filtered[Number(btn.dataset.cmdIdx)]);
    });

    escBtn.addEventListener("click", closePalette);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closePalette();
    });

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (backdrop.classList.contains("is-open")) closePalette();
        else openPalette();
      } else if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
        closePalette();
      }
    });

    // Wire any trigger buttons on the page
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-open-palette]")) {
        openPalette();
      }
    });

    // Add a clean subtle trigger chip inside footer if not present
    const footer = document.querySelector(".site-footer");
    if (footer && !footer.querySelector("[data-open-palette]")) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-trigger-btn";
      btn.dataset.openPalette = "";
      btn.setAttribute("aria-label", "Open quick jump command palette");
      btn.innerHTML = `<span>Search / Quick Jump</span><kbd>Ctrl+K</kbd>`;
      footer.append(btn);
    }

    window.OrbitalPalette = { open: openPalette, close: closePalette, items: ITEMS };
  }

  /* =========================================================================
     4B. GLOBAL HEADER SEARCH BAR (all 12 pages)
     ========================================================================= */
  function initHeaderSearchBar() {
    if (document.getElementById("fx-site-search")) return;
    const header = document.querySelector(".site-header");
    const topbar = document.querySelector(".topbar");
    const host = header || topbar;
    if (!host) return;

    const paletteItems = window.OrbitalPalette?.items || [];
    const ALL_SEARCH = [...paletteItems];

    const searchWrap = document.createElement("div");
    searchWrap.className = "fx-site-search";
    searchWrap.id = "fx-site-search";
    searchWrap.innerHTML = `
      <svg class="fx-site-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7"></circle>
        <path d="M20 20l-3.5-3.5"></path>
      </svg>
      <input class="fx-site-search-input" id="fx-site-search-input" type="search" placeholder="Search sims, games…" aria-label="Search Space Science Club pages, games, attendance, and tools" autocomplete="off" spellcheck="false">
      <kbd class="fx-site-search-kbd" aria-hidden="true">/</kbd>
      <div class="fx-site-search-results is-hidden" id="fx-site-search-results" role="listbox" hidden></div>
    `;

    if (header) {
      const cta = header.querySelector(".nav-cta");
      const actions = document.createElement("div");
      actions.className = "fx-header-actions";
      if (cta) {
        header.insertBefore(actions, cta);
        actions.append(searchWrap, cta);
      } else {
        actions.append(searchWrap);
        header.append(actions);
      }
    } else if (topbar) {
      const pill = topbar.querySelector(".topbar-pill");
      const helpBtn = topbar.querySelector("#help-button");
      const actions = document.createElement("div");
      actions.className = "fx-header-actions";
      actions.append(searchWrap);
      if (pill) actions.append(pill);
      if (helpBtn) actions.append(helpBtn);
      topbar.append(actions);
    }

    const input = searchWrap.querySelector("#fx-site-search-input");
    const resultsBox = searchWrap.querySelector("#fx-site-search-results");
    let current = [];
    let activeIdx = 0;

    function esc(s) {
      return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }

    function setOpen(open) {
      resultsBox.hidden = !open;
      resultsBox.classList.toggle("is-hidden", !open);
      searchWrap.classList.toggle("is-open", open);
    }

    function runSearch(qStr) {
      const q = qStr.trim().toLowerCase();
      if (!q) {
        current = paletteItems.slice(0, 7);
      } else {
        current = ALL_SEARCH.filter((it) =>
          `${it.title} ${it.sub} ${it.kind} ${it.badge}`.toLowerCase().includes(q)
        ).slice(0, 9);
      }
      activeIdx = 0;
      if (!current.length) {
        resultsBox.innerHTML = `<div class="fx-site-search-empty">No results for "${esc(qStr)}"</div>`;
      } else {
        resultsBox.innerHTML = current.map((item, idx) => `
          <button type="button" class="fx-site-search-item${idx === activeIdx ? " is-selected" : ""}" data-hs-idx="${idx}" role="option">
            <span class="fx-cmd-badge">${esc(item.badge)}</span>
            <span class="fx-site-search-copy">
              <strong>${esc(item.title)}</strong>
              <small>${esc(item.sub)}</small>
            </span>
            <span class="fx-cmd-kind">${esc(item.kind)}</span>
          </button>
        `).join("");
      }
      setOpen(true);
    }

    function choose(item) {
      setOpen(false);
      input.blur();
      if (!item) return;
      if (item.action) item.action();
      else if (item.href) {
        if (window.SSCTransition?.navigate) window.SSCTransition.navigate(item.href);
        else window.location.href = item.href;
      }
    }

    input.addEventListener("focus", () => runSearch(input.value));
    input.addEventListener("input", () => runSearch(input.value));
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % Math.max(1, current.length);
        resultsBox.querySelectorAll(".fx-site-search-item").forEach((el, i) => el.classList.toggle("is-selected", i === activeIdx));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + Math.max(1, current.length)) % Math.max(1, current.length);
        resultsBox.querySelectorAll(".fx-site-search-item").forEach((el, i) => el.classList.toggle("is-selected", i === activeIdx));
      } else if (e.key === "Enter") {
        e.preventDefault();
        choose(current[activeIdx]);
      } else if (e.key === "Escape") {
        setOpen(false);
        input.blur();
      }
    });

    resultsBox.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hs-idx]");
      if (btn) choose(current[Number(btn.dataset.hsIdx)]);
    });

    document.addEventListener("click", (e) => {
      if (!searchWrap.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = document.activeElement?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable) return;
        e.preventDefault();
        input.focus();
      }
    });
  }

  /* =========================================================================
     5. INTERACTIVE DEEP-SPACE SIGNAL PING TESTER (index.html)
     ========================================================================= */
  function initSignalTester() {
    const root = document.getElementById("signal-ping-lab");
    if (!root) return;

    const MISSIONS = [
      { id: "moon", name: "Artemis / Moon", distKm: 384400, au: "0.0026 AU", oneWaySec: 1.28, animSec: 1.28, note: "Nearly instant! Apollo crews heard only a ~2.6s round-trip delay." },
      { id: "jwst", name: "JWST (L2)", distKm: 1500000, au: "0.010 AU", oneWaySec: 5.0, animSec: 1.9, note: "Four times farther than the Moon, shielded from Earth & Sun heat." },
      { id: "parker", name: "Parker Probe", distKm: 108000000, au: "0.72 AU", oneWaySec: 360, animSec: 2.3, note: "Skims inside the Sun's corona at record speeds above 690,000 km/h." },
      { id: "mars", name: "Perseverance", distKm: 225000000, au: "1.50 AU", oneWaySec: 750, animSec: 2.8, note: "Average Mars delay is ~12.5 min, so rovers drive themselves past hazards." },
      { id: "europa", name: "Europa Clipper", distKm: 740000000, au: "4.95 AU", oneWaySec: 2468, animSec: 3.3, note: "En route to Jupiter after its Dec 2026 Earth gravity assist." },
      { id: "voyager", name: "Voyager 1", distKm: 25950000000, au: "173.5 AU", oneWaySec: 86560, animSec: 3.9, note: "Passed the 1 light-day milestone in Nov 2026 — 48h for a reply!" }
    ];

    let active = MISSIONS[5]; // Start spotlighting Voyager 1's historic 1 light-day record!
    let rafId = 0;

    const btnGrid = root.querySelector("#signal-targets");
    const targetLabel = root.querySelector("#signal-target-label");
    const distEl = root.querySelector("#signal-dist");
    const auEl = root.querySelector("#signal-au");
    const timeEl = root.querySelector("#signal-time");
    const statusEl = root.querySelector("#signal-status");
    const elapsedEl = root.querySelector("#signal-elapsed");
    const pulseEl = root.querySelector("#signal-pulse");
    const sendBtn = root.querySelector("#signal-send-btn");

    function formatDelay(sec) {
      if (sec < 60) return `${sec.toFixed(1)} s`;
      if (sec < 3600) {
        const m = Math.floor(sec / 60);
        const s = Math.round(sec % 60);
        return `${m}m ${String(s).padStart(2, "0")}s`;
      }
      const h = Math.floor(sec / 3600);
      const m = Math.round((sec % 3600) / 60);
      return `${h}h ${String(m).padStart(2, "0")}m`;
    }

    function formatKm(km) {
      if (km >= 1e9) return `${(km / 1e9).toFixed(2)}B km`;
      if (km >= 1e6) return `${(km / 1e6).toFixed(1)}M km`;
      return `${km.toLocaleString()} km`;
    }

    function selectMission(id) {
      cancelAnimationFrame(rafId);
      active = MISSIONS.find((m) => m.id === id) || MISSIONS[0];
      btnGrid.querySelectorAll(".signal-target-btn").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.mission === active.id);
      });
      targetLabel.textContent = active.name;
      distEl.textContent = formatKm(active.distKm);
      auEl.textContent = active.au;
      timeEl.textContent = formatDelay(active.oneWaySec);
      statusEl.textContent = active.note;
      elapsedEl.textContent = "Ready";
      pulseEl.classList.remove("is-travelling");
      pulseEl.style.left = "0%";
    }

    btnGrid.innerHTML = MISSIONS.map((m) => `
      <button type="button" class="signal-target-btn${m.id === active.id ? " is-active" : ""}" data-mission="${m.id}">
        <strong>${m.name}</strong>
        <small>${formatDelay(m.oneWaySec)}</small>
      </button>
    `).join("");

    btnGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-mission]");
      if (!btn) return;
      selectMission(btn.dataset.mission);
    });

    sendBtn.addEventListener("click", () => {
      cancelAnimationFrame(rafId);
      const start = performance.now();
      const dur = active.animSec * 1000;
      pulseEl.classList.add("is-travelling");
      statusEl.textContent = `Transmitting radio wave to ${active.name} at 299,792 km/s…`;

      const tick = (now) => {
        const t = Math.min(1, (now - start) / dur);
        pulseEl.style.left = `${(t * 100).toFixed(2)}%`;
        elapsedEl.textContent = `${formatDelay(t * active.oneWaySec)} / ${formatDelay(active.oneWaySec)}`;
        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          pulseEl.classList.remove("is-travelling");
          statusEl.textContent = `Signal arrived at ${active.name}! Round-trip echo takes ${formatDelay(active.oneWaySec * 2)}.`;
          elapsedEl.textContent = "Arrived ✓";
        }
      };
      rafId = requestAnimationFrame(tick);
    });

    selectMission(active.id);
  }

  /* =========================================================================
     6. COSMIC TRAVEL-TIME CALCULATOR (index.html)
     ========================================================================= */
  function initTravelCalc() {
    const root = document.getElementById("travel-calc-lab");
    if (!root) return;

    const DESTS = [
      { id: "moon", name: "The Moon", km: 384400 },
      { id: "mars", name: "Mars (avg opposition)", km: 78000000 },
      { id: "jupiter", name: "Jupiter", km: 628000000 },
      { id: "saturn", name: "Saturn", km: 1275000000 },
      { id: "pluto", name: "Pluto", km: 5900000000 },
      { id: "proxima", name: "Proxima Centauri", km: 4.014e13 }
    ];
    const CRAFTS = [
      { id: "rail", name: "Bullet Train (320 km/h)", kmh: 320 },
      { id: "jet", name: "Commercial Jet (900 km/h)", kmh: 900 },
      { id: "apollo", name: "Apollo Rocket (40,000 km/h)", kmh: 40000 },
      { id: "parker", name: "Parker Solar Probe (692,000 km/h)", kmh: 692000 },
      { id: "light", name: "Speed of Light (c)", kmh: 1079252849 }
    ];

    const destSel = root.querySelector("#travel-dest");
    const craftSel = root.querySelector("#travel-craft");
    const resultEl = root.querySelector("#travel-result");
    const noteEl = root.querySelector("#travel-note");
    const barsEl = root.querySelector("#travel-bars");

    destSel.innerHTML = DESTS.map((d) => `<option value="${d.id}">${d.name}</option>`).join("");
    craftSel.innerHTML = CRAFTS.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
    destSel.value = "mars";
    craftSel.value = "apollo";

    function fmtDuration(hours) {
      if (hours < 1) {
        const mins = hours * 60;
        if (mins < 1) return `${(mins * 60).toFixed(1)} sec`;
        return `${mins.toFixed(1)} min`;
      }
      if (hours < 48) return `${hours.toFixed(1)} hrs`;
      const days = hours / 24;
      if (days < 730) return `${Math.round(days).toLocaleString()} days`;
      const years = days / 365.25;
      if (years < 1000) return `${years.toFixed(1)} yrs`;
      if (years < 1e6) return `${Math.round(years).toLocaleString()} yrs`;
      return `${(years / 1e6).toFixed(2)}M yrs`;
    }

    function update() {
      const dest = DESTS.find((d) => d.id === destSel.value) || DESTS[1];
      const craft = CRAFTS.find((c) => c.id === craftSel.value) || CRAFTS[2];
      const hours = dest.km / craft.kmh;
      resultEl.textContent = fmtDuration(hours);
      noteEl.textContent = `${dest.km >= 1e9 ? (dest.km / 1e9).toFixed(2) + "B" : (dest.km / 1e6).toFixed(2) + "M"} km one-way`;

      // Log-scale comparison bars so light speed and bullet trains are both visible
      const logMin = Math.log10(Math.max(0.0005, dest.km / CRAFTS[CRAFTS.length - 1].kmh));
      const logMax = Math.log10(dest.km / CRAFTS[0].kmh);
      const span = Math.max(0.5, logMax - logMin);

      barsEl.innerHTML = CRAFTS.map((c) => {
        const h = dest.km / c.kmh;
        const pct = 8 + ((Math.log10(Math.max(0.0005, h)) - logMin) / span) * 92;
        const isSel = c.id === craft.id;
        return `
          <div class="travel-bar-row${isSel ? " is-selected" : ""}">
            <div class="travel-bar-meta">
              <span>${c.name.split(" (")[0]}</span>
              <strong>${fmtDuration(h)}</strong>
            </div>
            <div class="travel-bar-track">
              <div class="travel-bar-fill" style="width:${Math.min(100, Math.max(8, pct)).toFixed(1)}%"></div>
            </div>
          </div>`;
      }).join("");
    }

    destSel.addEventListener("change", update);
    craftSel.addEventListener("change", update);
    update();
  }

  /* =========================================================================
     7. CLEAN BACK-TO-TOP BUTTON FOR LONG PAGES
     ========================================================================= */
  function initBackToTop() {
    if (document.getElementById("fx-back-top") || document.querySelector(".workspace")) return;
    const btn = document.createElement("button");
    btn.id = "fx-back-top";
    btn.type = "button";
    btn.className = "fx-back-top";
    btn.setAttribute("aria-label", "Scroll back to top");
    btn.innerHTML = `<span aria-hidden="true">↑</span><span>Top</span>`;
    document.body.append(btn);

    let visible = false;
    const toggle = () => {
      const next = window.scrollY > 520;
      if (next !== visible) {
        visible = next;
        btn.classList.toggle("is-visible", visible);
      }
    };
    window.addEventListener("scroll", toggle, { passive: true });
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" }));
    toggle();
  }

  /* =========================================================================
     9. DYNAMIC ORBITAL PHOTOGRAPHY SLIDESHOW (Apple-style auto-swap)
     ========================================================================= */
  function initOrbitalPhotoGallery() {
    const stage = document.getElementById("hero-photo-stage");
    if (!stage) return;

    const slides = Array.from(stage.querySelectorAll(".hero-photo-img"));
    const tabs = Array.from(stage.querySelectorAll(".hero-photo-tab"));
    const kickerEl = document.getElementById("hero-photo-kicker");
    const titleEl = document.getElementById("hero-photo-title");
    if (!slides.length) return;

    let current = 0;
    let timer = null;

    const showSlide = (idx) => {
      current = ((idx % slides.length) + slides.length) % slides.length;
      slides.forEach((img, i) => img.classList.toggle("is-active", i === current));
      const activeSlide = slides[current];
      const activeTab = tabs[current];
      const nextKicker = (activeSlide && activeSlide.dataset.kicker) || (activeTab && activeTab.dataset.kicker) || "";
      const nextTitle = (activeSlide && activeSlide.dataset.title) || (activeTab && activeTab.dataset.title) || "";
      if (kickerEl && nextKicker) kickerEl.textContent = nextKicker;
      if (titleEl && nextTitle) titleEl.textContent = nextTitle;
      tabs.forEach((btn, i) => {
        const active = i === current;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    };

    const startTimer = () => {
      if (timer || slides.length < 2) return;
      const intervalMs = reduced() ? 5500 : 3800;
      timer = setInterval(() => {
        if (!document.hidden) showSlide(current + 1);
      }, intervalMs);
    };

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextIdx = Number(btn.dataset.photoTab);
        showSlide(Number.isFinite(nextIdx) ? nextIdx : 0);
        if (timer) {
          clearInterval(timer);
          timer = null;
          startTimer();
        }
      });
    });

    stage.addEventListener("pointerleave", () => {
      stage.style.setProperty("--px", "0px");
      stage.style.setProperty("--py", "0px");
    });

    stage.addEventListener("pointermove", (e) => {
      if (reduced()) return;
      const rect = stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      stage.style.setProperty("--px", `${(-nx * 14).toFixed(1)}px`);
      stage.style.setProperty("--py", `${(-ny * 10).toFixed(1)}px`);
    });

    showSlide(0);
    startTimer();
  }

  /* =========================================================================
     10. HOMEPAGE LAZY-LOADED NASA EYES & PHET LIVE IFRAME PREVIEW
     ========================================================================= */
  function initNasaPreviewWidget() {
    const iframe = document.getElementById("nasa-preview-iframe");
    const cover = document.getElementById("nasa-preview-cover");
    const coverTitle = document.getElementById("nasa-preview-cover-title");
    const launchBtn = document.getElementById("nasa-preview-launch-btn");
    const switcherBtns = Array.from(document.querySelectorAll("[data-nasa-preview]"));
    if (!iframe || !cover || !launchBtn || !switcherBtns.length) return;

    const firstBtn = switcherBtns.find((btn) => btn.classList.contains("is-active")) || switcherBtns[0];
    let currentUrl = firstBtn.dataset.nasaPreview || "https://eyes.nasa.gov/apps/solar-system/";
    let currentTitle = firstBtn.dataset.nasaTitle || "NASA Eyes on the Solar System";
    let loaded = false;

    const loadUrl = (url, title) => {
      currentUrl = url;
      currentTitle = title;
      if (coverTitle) coverTitle.textContent = title;
      cover.classList.add("is-hidden");
      iframe.title = title;
      if (iframe.getAttribute("src") !== url) {
        iframe.src = url;
      }
      loaded = true;
    };

    launchBtn.addEventListener("click", () => {
      loadUrl(currentUrl, currentTitle);
    });

    switcherBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextUrl = btn.dataset.nasaPreview;
        const nextTitle = btn.dataset.nasaTitle || btn.textContent.trim() || "NASA live preview";
        if (!nextUrl) return;
        switcherBtns.forEach((other) => {
          const isCurrent = other === btn;
          other.classList.toggle("is-active", isCurrent);
          other.setAttribute("aria-pressed", isCurrent ? "true" : "false");
        });
        currentUrl = nextUrl;
        currentTitle = nextTitle;
        if (coverTitle) coverTitle.textContent = nextTitle;
        loadUrl(nextUrl, nextTitle);
      });
    });

    // Keep state consistent if the button is focused or keyboard activated
    if (loaded) cover.classList.add("is-hidden");
  }

  /* =========================================================================
     11. SITEWIDE BETA TESTING NOTICE
     ========================================================================= */
  function initBetaNotice() {
    if (document.getElementById("fx-beta-notice")) return;
    try {
      if (sessionStorage.getItem("ssc.betaNoticeDismissed") === "1") return;
    } catch {}

    const navShell = document.querySelector(".nav-shell");
    const appShell = document.querySelector(".app-shell");
    const topbar = appShell ? appShell.querySelector(".topbar") : null;
    if (!navShell && !topbar) return;

    const shell = document.createElement("div");
    shell.className = "beta-notice-shell";
    shell.id = "fx-beta-notice";
    shell.innerHTML = `
      <aside class="beta-notice-bar" role="note" aria-label="Beta testing notice">
        <div class="beta-notice-copy">
          <span class="beta-notice-label">Beta Testing</span>
          <span class="beta-notice-sep" aria-hidden="true">·</span>
          <span class="beta-notice-text">This website is currently for beta testing. Features and club content may change while we refine the experience.</span>
        </div>
        <button type="button" class="beta-notice-close" id="fx-beta-dismiss" aria-label="Dismiss beta testing notice" title="Dismiss notice">×</button>
      </aside>
    `;

    if (navShell && navShell.parentNode) {
      navShell.parentNode.insertBefore(shell, navShell);
    } else if (appShell && topbar) {
      appShell.insertBefore(shell, topbar);
    }

    const dismissBtn = shell.querySelector("#fx-beta-dismiss");
    dismissBtn?.addEventListener("click", () => {
      try {
        sessionStorage.setItem("ssc.betaNoticeDismissed", "1");
      } catch {}
      shell.remove();
    });
  }

  function boot() {
    initBetaNotice();
    initBrandCrest();
    initHeaderSearchBar();
    const runHeavy = () => {
      initHeroGravityCanvas();
      initHeroArtUpgrade();
      initOrbitalPhotoGallery();
      initSpotlightAndTilt();
      initCommandPalette();
      initSignalTester();
      initTravelCalc();
      initBackToTop();
      initNasaPreviewWidget();
    };
    if (document.documentElement.classList.contains("ssc-time-arriving")) {
      requestAnimationFrame(runHeavy);
    } else {
      runHeavy();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
