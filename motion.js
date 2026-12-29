const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

function initScrollProgressAndParallax() {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.append(bar);

  const heroArt = document.querySelector(".hero-art");
  const fieldOrbit = document.querySelector(".field-orbit");
  let ticking = false;

  const update = () => {
    ticking = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    document.documentElement.style.setProperty("--scroll-progress", ratio.toFixed(4));

    if (!prefersReducedMotion && document.documentElement.dataset.motion !== "reduced") {
      if (heroArt) {
        const offset = Math.min(48, window.scrollY * 0.08);
        heroArt.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
      if (fieldOrbit) {
        const rect = fieldOrbit.getBoundingClientRect();
        const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        const shift = (progress - 0.5) * 28;
        fieldOrbit.style.transform = `translateY(calc(-50% + ${shift.toFixed(1)}px)) rotate(${(shift * 0.35).toFixed(1)}deg)`;
      }
    }
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

function initScrollReveals() {
  const targets = document.querySelectorAll([
    ".hero-copy",
    ".hero-art",
    ".intro-strip",
    ".skywatch-panel",
    ".section-heading",
    ".activity-card",
    ".field-notes",
    ".page-hero",
    ".about-card",
    ".club-section-head",
    ".meetup-card",
    ".checklist-panel",
    ".community-box",
    ".notes-toolbar",
    ".field-card",
    ".log-entry",
    ".expanded-section",
    ".calc-panel",
    ".world-card",
    ".quiz-shell",
    ".guide-table:not(.members-table-wrap)",
    ".faq details",
    ".page-callout",
    ".site-footer"
  ].join(", "));

  if (!targets.length) return;

  targets.forEach((el) => {
    el.setAttribute("data-reveal", "");
    const parent = el.parentElement;
    if (parent && (parent.matches(".activity-grid, .about-grid, .meetup-grid, .field-list, .log-list, .world-grid, .faq"))) {
      const siblings = Array.from(parent.children).filter((child) => child.matches(el.tagName));
      const idx = siblings.indexOf(el);
      if (idx >= 0) el.style.setProperty("--reveal-delay", `${(idx % 4) * 75}ms`);
    }
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-revealed"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !document.documentElement.classList.contains("intro-active")) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });

  const observeAll = () => targets.forEach((el) => observer.observe(el));
  if (document.documentElement.classList.contains("intro-active")) {
    window.addEventListener("orbital:intro-reveal", () => {
      observeAll();
    }, { once: true });
  } else {
    observeAll();
  }
}

function initClickBursts() {
  if (prefersReducedMotion) return;

  document.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (document.documentElement.dataset.sparks === "off" || document.documentElement.dataset.motion === "reduced") return;
    const cs = getComputedStyle(document.documentElement);
    const c1 = cs.getPropertyValue("--accent").trim() || "#e8b94f";
    const c2 = cs.getPropertyValue("--accent-2").trim() || "#d99b26";
    const c3 = cs.getPropertyValue("--ui-ink").trim() || "#f6f2e8";
    const sparkColors = [c1, c1, c2, c3];
    const x = event.clientX;
    const y = event.clientY;

    const ring = document.createElement("span");
    ring.className = "click-ring";
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    ring.style.borderColor = c1;
    document.body.append(ring);
    ring.addEventListener("animationend", () => ring.remove(), { once: true });
    setTimeout(() => ring.remove(), 600);

    const sparkCount = 6;
    for (let i = 0; i < sparkCount; i++) {
      const spark = document.createElement("span");
      spark.className = "click-spark";
      const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.45;
      const distance = 22 + Math.random() * 24;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.background = sparkColors[i % sparkColors.length];
      spark.style.boxShadow = `0 0 8px ${sparkColors[i % sparkColors.length]}`;
      spark.style.setProperty("--dx", `${(Math.cos(angle) * distance).toFixed(1)}px`);
      spark.style.setProperty("--dy", `${(Math.sin(angle) * distance).toFixed(1)}px`);
      document.body.append(spark);
      spark.addEventListener("animationend", () => spark.remove(), { once: true });
      setTimeout(() => spark.remove(), 650);
    }
  });
}

function initOrbitalCursor() {
  if (prefersReducedMotion || !finePointer) return;
  document.documentElement.classList.add("has-custom-cursor");

  const core = document.createElement("div");
  core.className = "orbital-cursor-core";
  core.setAttribute("aria-hidden", "true");

  const halo = document.createElement("div");
  halo.className = "orbital-cursor-halo";
  halo.setAttribute("aria-hidden", "true");

  document.body.append(halo, core);

  let targetX = -100;
  let targetY = -100;
  let haloX = -100;
  let haloY = -100;
  let orbitAngle = 0;
  let visible = false;

  const interactiveSelector = "a, button, label, input[type='range'], input[type='checkbox'], .activity-card, .field-card, .meetup-card, #space";

  document.addEventListener("pointermove", (event) => {
    targetX = event.clientX;
    targetY = event.clientY;
    if (document.documentElement.classList.contains("intro-active") || document.documentElement.dataset.cursor === "off") {
      core.classList.remove("is-visible");
      halo.classList.remove("is-visible");
      visible = false;
      return;
    }
    if (!visible) {
      visible = true;
      haloX = targetX;
      haloY = targetY;
      core.classList.add("is-visible");
      halo.classList.add("is-visible");
    }
    const overInteractive = Boolean(event.target.closest?.(interactiveSelector));
    core.classList.toggle("is-hover", overInteractive);
    halo.classList.toggle("is-hover", overInteractive);
  }, { passive: true });

  window.addEventListener("orbital:intro-reveal", () => {
    if (targetX >= 0 && targetY >= 0) {
      visible = true;
      haloX = targetX;
      haloY = targetY;
      core.classList.add("is-visible");
      halo.classList.add("is-visible");
    }
  });

  document.addEventListener("pointerdown", () => {
    halo.classList.add("is-down");
  });
  document.addEventListener("pointerup", () => {
    halo.classList.remove("is-down");
  });
  document.addEventListener("mouseleave", () => {
    visible = false;
    core.classList.remove("is-visible");
    halo.classList.remove("is-visible");
  });

  function tick() {
    if (visible) {
      haloX += (targetX - haloX) * 0.18;
      haloY += (targetY - haloY) * 0.18;
      orbitAngle = (orbitAngle + 1.1) % 360;
      core.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      halo.style.transform = `translate3d(${haloX.toFixed(2)}px, ${haloY.toFixed(2)}px, 0) rotate(${orbitAngle.toFixed(1)}deg)`;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

initScrollProgressAndParallax();
initScrollReveals();
initNavDropdowns();
initMeetingCountdown();
initClickBursts();
initButtonRipples();
initPageTransitions();
initOrbitalCursor();

function getNextThursdayMeeting(now = new Date()) {
  const target = new Date(now);
  const daysUntilThursday = (4 - now.getDay() + 7) % 7;
  target.setDate(now.getDate() + daysUntilThursday);
  target.setHours(12, 30, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 7);
  }
  return target;
}

function initMeetingCountdown() {
  const widgets = Array.from(document.querySelectorAll("[data-meeting-countdown]"));
  if (!widgets.length) return;

  const pad = (n) => String(Math.floor(n)).padStart(2, "0");
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  });

  const update = () => {
    const now = new Date();
    const next = getNextThursdayMeeting(now);
    const diffMs = Math.max(0, next.getTime() - now.getTime());
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const nextLabel = `${dateFormatter.format(next).toUpperCase()} · 12:30 PM`;

    widgets.forEach((widget) => {
      const daysEl = widget.querySelector("[data-cd-days]");
      const hoursEl = widget.querySelector("[data-cd-hours]");
      const minutesEl = widget.querySelector("[data-cd-minutes]");
      const secondsEl = widget.querySelector("[data-cd-seconds]");
      const nextEl = widget.querySelector("[data-meeting-next]");
      if (daysEl) daysEl.textContent = pad(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minutesEl) minutesEl.textContent = pad(minutes);
      if (secondsEl) secondsEl.textContent = pad(seconds);
      if (nextEl) nextEl.textContent = nextLabel;
    });
  };

  update();
  setInterval(update, 1000);
}

function initNavDropdowns() {
  const dropdowns = Array.from(document.querySelectorAll(".nav-dropdown"));
  if (!dropdowns.length) return;

  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const closeTimers = new WeakMap();

  const setOpen = (dropdown, open) => {
    const trigger = dropdown.querySelector(".nav-dropdown-trigger");
    dropdown.classList.toggle("is-open", open);
    if (trigger) trigger.setAttribute("aria-expanded", open ? "true" : "false");
  };

  const closeAll = (except = null) => {
    dropdowns.forEach((dd) => {
      if (dd !== except) {
        clearTimeout(closeTimers.get(dd));
        setOpen(dd, false);
      }
    });
  };

  dropdowns.forEach((dropdown) => {
    const trigger = dropdown.querySelector(".nav-dropdown-trigger");
    const items = Array.from(dropdown.querySelectorAll(".nav-dropdown-item"));
    if (!trigger) return;
    let openedByHoverAt = 0;

    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const justHoveredOpen = dropdown.classList.contains("is-open") && (Date.now() - openedByHoverAt < 350);
      if (justHoveredOpen) {
        openedByHoverAt = 0;
        return;
      }
      const willOpen = !dropdown.classList.contains("is-open");
      closeAll(dropdown);
      setOpen(dropdown, willOpen);
    });

    trigger.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        closeAll(dropdown);
        setOpen(dropdown, true);
        items[0]?.focus();
      }
    });

    items.forEach((item, index) => {
      item.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          items[(index + 1) % items.length]?.focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          items[(index - 1 + items.length) % items.length]?.focus();
        } else if (event.key === "Escape") {
          event.preventDefault();
          setOpen(dropdown, false);
          trigger.focus();
        }
      });
    });

    if (canHover) {
      dropdown.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(closeTimers.get(dropdown));
        if (!dropdown.classList.contains("is-open")) {
          openedByHoverAt = Date.now();
        }
        closeAll(dropdown);
        setOpen(dropdown, true);
      });
      dropdown.addEventListener("pointerleave", (event) => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(closeTimers.get(dropdown));
        openedByHoverAt = 0;
        closeTimers.set(dropdown, setTimeout(() => setOpen(dropdown, false), 140));
      });
    }
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest?.(".nav-dropdown")) {
      closeAll();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const openDropdown = dropdowns.find((dd) => dd.classList.contains("is-open"));
      if (openDropdown) {
        setOpen(openDropdown, false);
        openDropdown.querySelector(".nav-dropdown-trigger")?.focus();
      }
    }
  });
}

function initButtonRipples() {
  if (prefersReducedMotion) return;
  const rippleSelector = ".button, .button-ghost, .nav-cta, .rsvp-button, .vote-button, .filter-pill, .note-open-btn, .quiz-option, .reset-view, .play-button, .orbit-toggle, .planet-button, .asset-card, .icon-button, .topbar-link, .nav-dropdown-trigger";
  document.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    if (document.documentElement.dataset.sparks === "off" || document.documentElement.dataset.motion === "reduced") return;
    const target = event.target.closest?.(rippleSelector);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "btn-ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    target.append(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    setTimeout(() => ripple.remove(), 600);
  });
}

function initPageTransitions() {
  const TIMESKIP_ATLAS_SRC = "/assets/aistudio/timeskip_cosmic_atlas.webp";
  const TIMESKIP_AUDIO_SRC = "/assets/aistudio/timeskip_sfx_fit.mp3?v=721";
  const STORAGE_TIME_SKIP = "ssc.timeSkipAt";
  const STORAGE_INTERNAL_NAV = "ssc.internalNav";
  const STORAGE_TRANSITIONS = "ssc.transitionsEnabled";
  const LEAVE_DURATION = 720; // Crisp 0.72s wipe synced to trimmed Time-Erase crack
  const ENTER_DURATION = 190; // Light transparent receding streaks only — zero blue screen snap-back
  const TILE_W = 800;
  const TILE_H = 450;
  const ATLAS_COLS = 5;
  const prefetched = new Set();

  const areTransitionsEnabled = () => {
    try {
      return localStorage.getItem(STORAGE_TRANSITIONS) !== "0";
    } catch {
      return true;
    }
  };
  const setTransitionsEnabled = (enabled) => {
    try {
      localStorage.setItem(STORAGE_TRANSITIONS, enabled ? "1" : "0");
    } catch {}
  };
  const isDisabled = () =>
    !areTransitionsEnabled() ||
    prefersReducedMotion ||
    document.documentElement.dataset.motion === "reduced";

  const prefetchUrl = (href) => {
    try {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      if (prefetched.has(url.href)) return;
      prefetched.add(url.href);
      const linkEl = document.createElement("link");
      linkEl.rel = "prefetch";
      linkEl.href = url.href;
      linkEl.as = "document";
      document.head.append(linkEl);
      if (typeof fetch === "function") {
        fetch(url.href, { credentials: "same-origin" }).catch(() => {});
      }
    } catch {}
  };

  const handlePrefetch = (event) => {
    const link = event.target.closest?.("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    const raw = link.getAttribute("href");
    if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return;
    prefetchUrl(link.href);
  };
  document.addEventListener("pointerenter", handlePrefetch, { capture: true, passive: true });
  document.addEventListener("pointerdown", handlePrefetch, { capture: true, passive: true });
  document.addEventListener("touchstart", handlePrefetch, { capture: true, passive: true });

  // Preload trimmed Time-Erase SFX (0.92s starting at real crack onset 1.055s)
  let sfxAudio = null;
  function ensureSfx() {
    if (sfxAudio) return sfxAudio;
    sfxAudio = new Audio(TIMESKIP_AUDIO_SRC);
    sfxAudio.preload = "auto";
    sfxAudio.playsInline = true;
    sfxAudio.volume = 0.72;
    try { sfxAudio.load(); } catch {}
    return sfxAudio;
  }
  function stopTimeSkipSfx() {
    if (!sfxAudio) return;
    try {
      sfxAudio.onended = null;
      sfxAudio.pause();
      sfxAudio.currentTime = 0;
    } catch {}
  }
  function playTimeSkipSfx() {
    if (isDisabled()) return;
    try {
      const a = ensureSfx();
      a.currentTime = 0;
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }

  // Instant synchronous atlas tile generation so VFX frames are 100% ready immediately
  let atlasImg = null;
  let atlasTiles = null;
  let atlasReady = false;

  function buildAllAtlasTiles(img) {
    if (atlasTiles || !img || !img.naturalWidth) return;
    try {
      const tiles = [];
      for (let i = 0; i < 10; i += 1) {
        const c = document.createElement("canvas");
        c.width = TILE_W;
        c.height = TILE_H;
        const tctx = c.getContext("2d");
        const col = i % ATLAS_COLS;
        const row = Math.floor(i / ATLAS_COLS);
        tctx.drawImage(img, col * TILE_W, row * TILE_H, TILE_W, TILE_H, 0, 0, TILE_W, TILE_H);
        tiles.push(c);
      }
      atlasTiles = tiles;
      atlasReady = true;
    } catch {
      atlasReady = true;
    }
  }

  function ensureAtlas() {
    if (atlasImg) return atlasImg;
    const img = new Image();
    img.decoding = "async";
    img.crossOrigin = "anonymous";
    img.src = TIMESKIP_ATLAS_SRC;
    img.onload = () => {
      buildAllAtlasTiles(img);
    };
    if (img.complete && img.naturalWidth > 0) {
      buildAllAtlasTiles(img);
    }
    atlasImg = img;
    return img;
  }

  // Warm atlas right away for instant enter/leave visuals; defer audio decode until browser is idle
  if (!isDisabled()) {
    ensureAtlas();
    const warmAudio = () => ensureSfx();
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(warmAudio, { timeout: 900 });
    } else {
      window.setTimeout(warmAudio, 420);
    }
  }

  // Fullscreen Cosmic Garou x Time-Skip canvas
  const canvas = document.createElement("canvas");
  canvas.id = "ssc-timeskip-canvas";
  canvas.className = "ssc-timeskip-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);

  const ctx = canvas.getContext("2d");
  const layerCanvas = document.createElement("canvas");
  const layerCtx = layerCanvas.getContext("2d");
  let cachedW = 0;
  let cachedH = 0;

  function ensureCanvasSize(w, h) {
    if (cachedW === w && cachedH === h) return;
    cachedW = w;
    cachedH = h;
    canvas.width = w;
    canvas.height = h;
    layerCanvas.width = w;
    layerCanvas.height = h;
  }

  // Offscreen Cosmic Garou deep-space starfield & constellation overlay texture
  let starOverlay = null;
  function getStarOverlay() {
    if (starOverlay) return starOverlay;
    starOverlay = document.createElement("canvas");
    starOverlay.width = 720;
    starOverlay.height = 420;
    const g = starOverlay.getContext("2d");
    const w = starOverlay.width;
    const h = starOverlay.height;

    const pts = [];
    for (let i = 0; i < 42; i += 1) {
      const px = ((Math.sin(i * 19.37 + 1.2) * 0.5 + 0.5) * 0.94 + 0.03) * w;
      const py = ((Math.cos(i * 31.11 + 0.7) * 0.5 + 0.5) * 0.90 + 0.05) * h;
      pts.push([px, py]);
    }
    g.strokeStyle = "rgba(125, 211, 252, 0.34)";
    g.lineWidth = 0.9;
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        const dx = pts[i][0] - pts[j][0];
        const dy = pts[i][1] - pts[j][1];
        if (dx * dx + dy * dy < 7600) {
          g.beginPath();
          g.moveTo(pts[i][0], pts[i][1]);
          g.lineTo(pts[j][0], pts[j][1]);
          g.stroke();
        }
      }
    }

    for (let i = 0; i < 320; i += 1) {
      const sx = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 * w;
      const sy = ((Math.sin(i * 45.164) * 24634.6345) % 1 + 1) % 1 * h;
      const sr = i % 10 === 0 ? 1.8 : i % 3 === 0 ? 1.1 : 0.65;
      g.fillStyle = i % 5 === 0 ? "#7dd3fc" : i % 7 === 0 ? "#93c5fd" : "#e0f2fe";
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
      if (i % 26 === 0) {
        g.strokeStyle = "rgba(186, 230, 253, 0.85)";
        g.lineWidth = 0.85;
        g.beginPath();
        g.moveTo(sx - 6, sy); g.lineTo(sx + 6, sy);
        g.moveTo(sx, sy - 6); g.lineTo(sx, sy + 6);
        g.stroke();
      }
    }
    return starOverlay;
  }

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return s - Math.floor(s);
  }

  // Actual visual density order of timeskip_cosmic_atlas.webp (5x2):
  // Leave (sparse -> dense -> full nebula cover): 9 -> 3 -> 2 -> 0 -> 4 -> 5 -> 6
  // Enter (wide parting bands -> receding slivers): 1 -> 7 -> 8 -> 9
  const LEAVE_SEQ = [9, 3, 2, 0, 4, 5, 6];
  const LEAVE_STOPS = [0.13, 0.27, 0.41, 0.55, 0.69, 0.85, 1.01];

  function pickLeaveIndex(p) {
    for (let i = 0; i < LEAVE_STOPS.length; i += 1) {
      if (p < LEAVE_STOPS[i]) return i;
    }
    return LEAVE_SEQ.length - 1;
  }

  function pickTile(mode, p) {
    if (mode === "leave") {
      return LEAVE_SEQ[pickLeaveIndex(p)];
    }
    if (mode === "pulse") {
      if (p < 0.25) return 2;
      if (p < 0.55) return 7;
      if (p < 0.80) return 8;
      return 9;
    }
    // Arrival only draws subtle receding edge streaks — never opaque blue tile 1 or 6
    if (p < 0.55) return 8;
    return 9;
  }

  function drawTile(targetCtx, tileIndex, dx, dy, dw, dh) {
    if (atlasTiles && atlasTiles[tileIndex]) {
      targetCtx.drawImage(atlasTiles[tileIndex], dx, dy, dw, dh);
      return;
    }
    if (!atlasImg || !atlasImg.naturalWidth) return;
    const col = tileIndex % ATLAS_COLS;
    const row = Math.floor(tileIndex / ATLAS_COLS);
    targetCtx.drawImage(atlasImg, col * TILE_W, row * TILE_H, TILE_W, TILE_H, dx, dy, dw, dh);
  }

  function drawFallbackShards(targetCtx, mode, p, w, h) {
    const fill = targetCtx.createLinearGradient(0, 0, w, h);
    fill.addColorStop(0, "#02040d");
    fill.addColorStop(0.45, "#0d235c");
    fill.addColorStop(0.8, "#1e4fa3");
    fill.addColorStop(1, "#071026");
    targetCtx.fillStyle = fill;
    const tilt = -0.14;
    const count = mode === "pulse" ? 5 : 7;
    for (let i = 0; i < count; i += 1) {
      const bandY = (i / count) * h * 1.15 - h * 0.08;
      const bandH = h * (0.06 + hash(i + 4) * 0.14) * (mode === "leave" ? 0.5 + p * 2.2 : 1.8 - p * 1.4);
      const slide = (mode === "leave" ? 1 - p : p) * (i % 2 === 0 ? -w * 0.35 : w * 0.35);
      targetCtx.save();
      targetCtx.translate(w * 0.5 + slide, bandY);
      targetCtx.rotate(tilt);
      targetCtx.fillRect(-w * 0.9, -bandH * 0.5, w * 1.8, bandH);
      targetCtx.strokeStyle = "rgba(125, 211, 252, 0.7)";
      targetCtx.lineWidth = 1.6;
      targetCtx.strokeRect(-w * 0.9, -bandH * 0.5, w * 1.8, bandH);
      targetCtx.restore();
    }
  }

  let activeRaf = 0;
  let navigating = false;
  let leaveFailsafeTimer = 0;
  let clearFailsafeTimer = 0;
  let visualFailsafeTimer = 0;

  function clearTransitionVisuals() {
    window.clearTimeout(leaveFailsafeTimer);
    window.clearTimeout(clearFailsafeTimer);
    window.clearTimeout(visualFailsafeTimer);
    leaveFailsafeTimer = 0;
    clearFailsafeTimer = 0;
    visualFailsafeTimer = 0;
    cancelAnimationFrame(activeRaf);
    activeRaf = 0;
    navigating = false;
    stopTimeSkipSfx();
    document.documentElement.classList.remove("is-nav-leaving", "is-nav-covered", "ssc-time-arriving");
    canvas.classList.remove("is-active");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    try { sessionStorage.removeItem(STORAGE_TIME_SKIP); } catch {}
  }

  function runTimeSkipVisual({ mode = "leave", duration = LEAVE_DURATION, opacityCap = 1, onDone }) {
    cancelAnimationFrame(activeRaf);
    window.clearTimeout(visualFailsafeTimer);
    visualFailsafeTimer = 0;
    activeRaf = 0;
    if (!ctx || !layerCtx || isDisabled()) {
      canvas.classList.remove("is-active");
      onDone?.();
      return;
    }

    ensureAtlas();
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    ensureCanvasSize(w, h);

    const stars = getStarOverlay();
    canvas.classList.add("is-active");
    let start = null;

    if (mode !== "leave") {
      // Hard wall-clock cleanup so WebGL boot / heavy frames never pin the canvas on screen
      visualFailsafeTimer = window.setTimeout(() => {
        visualFailsafeTimer = 0;
        cancelAnimationFrame(activeRaf);
        activeRaf = 0;
        canvas.classList.remove("is-active");
        ctx.clearRect(0, 0, w, h);
        document.documentElement.classList.remove("ssc-time-arriving");
        onDone?.();
      }, duration + 80);
    }

    const frame = (now) => {
      if (start === null) start = now;
      // Pure wall-clock progress so frames stay silky 60fps with zero audio-buffer jitter
      const p = Math.min(1, (now - start) / duration);
      const step = Math.floor(p * (mode === "leave" ? 30 : 14));
      const tile = pickTile(mode, p);

      // Purely transparent receding streaks on arrival — never re-flash a dark blue screen over Page B
      if (mode === "enter") {
        ctx.clearRect(0, 0, w, h);
        const shardFade = Math.max(0, Math.pow(1 - p, 1.35));
        if (atlasReady && atlasImg && atlasImg.naturalWidth > 0) {
          const z = 1.03 + p * 0.08;
          const dw = w * z;
          const dh = h * z;
          ctx.save();
          ctx.globalAlpha = opacityCap * shardFade;
          drawTile(ctx, tile, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
          ctx.restore();
        }
      } else if (tile === 6 && atlasReady && atlasImg && atlasImg.naturalWidth > 0) {
        // Locked solid cosmic nebula cover right as navigation triggers — never fades back out on Page A
        document.documentElement.classList.add("is-nav-covered");
        const tailT = Math.max(0, Math.min(1, (p - 0.85) / 0.15));
        const z = 1.04 + tailT * 0.05;
        const dw = w * z;
        const dh = h * z;
        ctx.fillStyle = "#020510";
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.globalAlpha = opacityCap;
        drawTile(ctx, 6, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
        ctx.globalAlpha = opacityCap * 0.68;
        ctx.drawImage(stars, -p * 40 - 30, -18, w + 96, h + 52);
        ctx.restore();
      } else {
        ctx.clearRect(0, 0, w, h);
        layerCtx.clearRect(0, 0, w, h);

        // Ramp backdrop smoothly to solid #020510 so the entire old website disappears behind shards
        const veilAlpha = mode === "leave" ? Math.min(1, Math.pow(p / 0.84, 1.2)) : Math.sin(p * Math.PI) * 0.24;
        if (mode === "leave" && p >= 0.84) {
          document.documentElement.classList.add("is-nav-covered");
        }
        ctx.fillStyle = `rgba(2, 5, 16, ${veilAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);

        const glitchBurst = mode === "leave" ? (p > 0.12 && p < 0.82 ? 1 : 0.25) : (1 - p) * 0.65;
        const jitterX = (hash(step * 3.1) - 0.5) * 26 * glitchBurst;
        const jitterY = (hash(step * 7.7) - 0.5) * 10 * glitchBurst;
        const zoom = 1.03 + (mode === "leave" ? p * 0.08 : (1 - p) * 0.05);
        const dw = w * zoom;
        const dh = h * zoom;
        const dx = (w - dw) * 0.5 + jitterX;
        const dy = (h - dh) * 0.5 + jitterY;

        if (atlasReady && atlasImg && atlasImg.naturalWidth > 0) {
          layerCtx.globalAlpha = mode === "pulse" ? 0.80 * Math.sin(p * Math.PI * 0.92) : 1;
          drawTile(layerCtx, tile, dx, dy, dw, dh);

          if (mode === "leave" && p > 0.13 && p < 0.85) {
            const leaveIdx = pickLeaveIndex(p);
            const ghostTile = LEAVE_SEQ[Math.max(0, leaveIdx - 1)];
            if (ghostTile !== tile) {
              layerCtx.globalAlpha = 0.24 + hash(step * 5.9) * 0.18;
              drawTile(layerCtx, ghostTile, dx + (step % 2 === 0 ? 16 : -16), dy - 4, dw, dh);
            }
          }
        } else {
          drawFallbackShards(layerCtx, mode, p, w, h);
        }

        // Clip drifting constellations & stars strictly inside moving VFX2 silhouettes
        layerCtx.globalCompositeOperation = "source-atop";
        layerCtx.globalAlpha = mode === "pulse" ? 0.55 : 0.74;
        const driftX = -p * 56 - jitterX * 0.28;
        const driftY = Math.sin(p * Math.PI * 1.4) * 12;
        layerCtx.drawImage(stars, driftX - 32, driftY - 18, w + 96, h + 52);
        layerCtx.globalCompositeOperation = "source-over";
        layerCtx.globalAlpha = 1;

        const masterAlpha = mode === "leave"
          ? opacityCap * Math.min(1, p * 5)
          : opacityCap * Math.sin(p * Math.PI);

        ctx.save();
        ctx.globalAlpha = masterAlpha;
        ctx.drawImage(layerCanvas, 0, 0, w, h);

        // Lightweight horizontal glitch slice tears during peak kinetic phase only
        const sliceCount = mode === "leave" && p > 0.12 && p < 0.82 ? 3 : mode === "pulse" && glitchBurst > 0.35 ? 2 : 0;
        for (let i = 0; i < sliceCount; i += 1) {
          const sy = Math.floor(hash(step * 11.3 + i * 17.9) * h);
          const sh = Math.max(6, Math.floor((0.03 + hash(step * 5.1 + i * 9.7) * 0.06) * h));
          const shiftPx = (hash(step * 19.7 + i * 3.3) - 0.5) * 68 * glitchBurst;
          ctx.drawImage(layerCanvas, 0, sy, w, sh, shiftPx, sy, w, sh);
        }
        ctx.restore();
      }

      // Start page swap as soon as the nebula curtain locks shut (keep curtain solid until unload!)
      if (mode === "leave" && p >= 0.85 && onDone) {
        window.clearTimeout(visualFailsafeTimer);
        visualFailsafeTimer = 0;
        activeRaf = 0;
        document.documentElement.classList.add("is-nav-covered");
        const cb = onDone;
        onDone = null;
        cb();
        return;
      }

      if (p < 1) {
        activeRaf = requestAnimationFrame(frame);
      } else {
        window.clearTimeout(visualFailsafeTimer);
        visualFailsafeTimer = 0;
        activeRaf = 0;
        if (mode === "leave") {
          // Keep full cosmic cover painted while switching pages cleanly underneath
          document.documentElement.classList.add("is-nav-covered");
        } else {
          canvas.classList.remove("is-active");
          ctx.clearRect(0, 0, w, h);
        }
        if (onDone) {
          const cb = onDone;
          onDone = null;
          cb();
        }
      }
    };

    activeRaf = requestAnimationFrame(frame);
  }

  // Floating global "Remove transitions" / "Apply transitions" button
  let toggleBtn = document.getElementById("ssc-transitions-fab");
  function syncToggleBtn() {
    const enabled = areTransitionsEnabled();
    document.documentElement.classList.toggle("ssc-transitions-off", !enabled);
    if (!toggleBtn) return;
    toggleBtn.classList.toggle("is-off", !enabled);
    toggleBtn.setAttribute("aria-pressed", enabled ? "true" : "false");
    toggleBtn.setAttribute(
      "title",
      enabled ? "Disable page transition effects" : "Re-enable page transition effects"
    );
    toggleBtn.innerHTML =
      `<span class="ssc-transitions-fab-dot" aria-hidden="true"></span>` +
      `<span>${enabled ? "Remove transitions" : "Apply transitions"}</span>`;
  }

  if (!toggleBtn) {
    toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.id = "ssc-transitions-fab";
    toggleBtn.className = "ssc-transitions-fab";
    toggleBtn.addEventListener("click", () => {
      const next = !areTransitionsEnabled();
      setTransitionsEnabled(next);
      syncToggleBtn();
      if (!next) {
        clearTransitionVisuals();
      } else {
        ensureSfx();
        ensureAtlas();
      }
    });
    document.body.append(toggleBtn);
  }
  syncToggleBtn();

  // Lightweight transparent receding streak arrival (never flashes blue curtain back onto Page B)
  try {
    const lastSkip = Number(sessionStorage.getItem(STORAGE_TIME_SKIP) || "0");
    if (lastSkip) {
      sessionStorage.removeItem(STORAGE_TIME_SKIP);
      if (!isDisabled() && Date.now() - lastSkip < 2200 && !document.documentElement.classList.contains("intro-active")) {
        document.documentElement.classList.add("ssc-time-arriving");
        ensureAtlas();
        requestAnimationFrame(() => {
          runTimeSkipVisual({
            mode: "enter",
            duration: ENTER_DURATION,
            opacityCap: 0.38,
            onDone: () => document.documentElement.classList.remove("ssc-time-arriving")
          });
        });
      }
    }
  } catch {}

  window.addEventListener("pageshow", (event) => {
    if (event.persisted || document.documentElement.classList.contains("is-nav-leaving") || navigating) {
      clearTransitionVisuals();
    }
  });
  window.addEventListener("hashchange", () => {
    if (document.documentElement.classList.contains("is-nav-leaving") || navigating) {
      clearTransitionVisuals();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !activeRaf && (document.documentElement.classList.contains("is-nav-leaving") || canvas.classList.contains("is-active"))) {
      clearTransitionVisuals();
    }
  });

  function triggerNav(href) {
    let url;
    try {
      url = new URL(href, window.location.href);
    } catch {
      window.location.href = href;
      return;
    }

    // Never run the fullscreen leave wipe for external, same-page, or hash-only jumps
    const isSameDocument =
      url.origin === window.location.origin &&
      url.pathname === window.location.pathname &&
      url.search === window.location.search;
    if (url.origin !== window.location.origin || isSameDocument || isDisabled()) {
      if (url.origin === window.location.origin && !isSameDocument) {
        try { sessionStorage.setItem(STORAGE_INTERNAL_NAV, "1"); } catch {}
      }
      clearTransitionVisuals();
      window.location.assign(url.href);
      return;
    }

    if (navigating) return;
    navigating = true;

    let finished = false;
    const finishNavigation = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(leaveFailsafeTimer);
      leaveFailsafeTimer = 0;
      window.clearTimeout(clearFailsafeTimer);
      // Failsafe: if browser cancels/delays navigation or stays on this document, auto-clear the blue screen
      clearFailsafeTimer = window.setTimeout(clearTransitionVisuals, 750);
      window.location.assign(url.href);
    };

    // Prefetch right away so destination loads in parallel during the wipe
    prefetchUrl(url.href);
    try {
      sessionStorage.setItem(STORAGE_TIME_SKIP, String(Date.now()));
      sessionStorage.setItem(STORAGE_INTERNAL_NAV, "1");
    } catch {}
    playTimeSkipSfx();
    document.documentElement.classList.add("is-nav-leaving");

    // Failsafe if rAF is throttled/paused (e.g. background tab or low-power mode)
    leaveFailsafeTimer = window.setTimeout(finishNavigation, LEAVE_DURATION + 220);

    runTimeSkipVisual({
      mode: "leave",
      duration: LEAVE_DURATION,
      opacityCap: 1,
      onDone: finishNavigation
    });
  }

  // Subtle trigger for in-page transitions (arcade missions, themes, search jumps)
  window.SSCTransition = {
    pulse({ withAudio = false, duration = 340 } = {}) {
      if (isDisabled()) return;
      if (withAudio) playTimeSkipSfx();
      runTimeSkipVisual({ mode: "pulse", duration, opacityCap: 0.85 });
    },
    navigate(href) {
      triggerNav(href);
    }
  };

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    if (link.target === "_blank" || link.hasAttribute("download") || link.dataset.noWarp !== undefined) return;

    const rawHref = link.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) return;

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (url.pathname === window.location.pathname && url.search === window.location.search) return;

    if (isDisabled()) {
      try { sessionStorage.setItem(STORAGE_INTERNAL_NAV, "1"); } catch {}
      return;
    }

    event.preventDefault();
    triggerNav(url.href);
  });
}
