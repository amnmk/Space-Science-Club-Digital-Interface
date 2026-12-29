(() => {
  const triggerIntroReplay = () => {
    try { sessionStorage.removeItem("orbital.introPlayed.v1"); } catch {}
    const url = new URL("index.html", window.location.href);
    url.searchParams.set("replay", "1");
    window.location.assign(url.href);
  };

  document.addEventListener("click", (event) => {
    if (event.target.closest?.("#replay-intro-btn, #replay-intro, [data-replay-intro]")) {
      event.preventDefault();
      triggerIntroReplay();
    }
  });

  const forceIntro = document.documentElement.dataset.forceIntro === "1" || /[?&]replay=1\b/.test(window.location.search);
  if (forceIntro) {
    try {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("replay");
      history.replaceState(null, "", cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
    } catch {}
  }

  const intro = document.getElementById("solar-intro");
  if (!intro || (!forceIntro && !document.documentElement.classList.contains("intro-active"))) {
    intro?.remove();
    return;
  }
  document.documentElement.classList.add("intro-active");

  // Respect user Reduced Motion preference unless user explicitly clicked Replay Intro
  if (!forceIntro && document.documentElement.dataset.motion === "reduced") {
    try { sessionStorage.setItem("orbital.introPlayed.v1", "1"); } catch {}
    document.documentElement.classList.remove("intro-active", "intro-transitioning");
    window.dispatchEvent(new CustomEvent("orbital:intro-reveal"));
    intro.remove();
    return;
  }

  const lowSpec = Boolean(
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
  );

  const system = document.getElementById("intro-system");
  const introStarfield = system?.querySelector(".intro-starfield");
  const quakeWrap = document.getElementById("intro-quake-wrap");
  const slot = document.getElementById("earth-slot");
  const slotTag = slot?.querySelector(".slot-tag");
  const earthCursor = document.getElementById("earth-cursor");
  const moonEl = earthCursor?.querySelector(".earth-cursor-moon");
  const touchDock = document.getElementById("touch-earth-dock");
  const statusText = document.getElementById("intro-status-text");
  const instruction = document.getElementById("intro-instruction");
  const skipBtn = document.getElementById("intro-skip");
  const lensCanvas = document.getElementById("bh-lensing");
  const lensContext = lensCanvas?.getContext("2d", { alpha: true });
  const diskCanvas = document.getElementById("bh-disk-lensing");
  const diskContext = diskCanvas?.getContext("2d", { alpha: true });
  const blackHoleCore = document.querySelector(".bh-core");
  const blackHoleHorizon = blackHoleCore?.querySelector(".bh-horizon");

  let lensWidth = window.innerWidth;
  let lensHeight = window.innerHeight;
  let lensDpr = 1;
  let diskDpr = 1;
  let horizonRadius = 40;
  let diskWidth = 0;
  let diskHeight = 0;
  let diskHorizonRadius = 46;
  let lensHasContent = false;
  let diskHasContent = false;
  let isTouchMode = false;
  let activeFlybys = 0;

  // Timeline state (smooth continuous phases — zero abrupt opacity snaps or blinking!)
  let sequenceStart = 0;       // set when finalizePlacement() fires
  let explodeStart = 0;        // set when revealSite(false) fires
  let lensStrength = 0;
  let pillarStrength = 0;
  let vortexStrength = 0;
  let waveStrength = 0;
  let gridWarpTime = 0;
  let gwPhase = 0;

  // Seamless pre-mastered intro SFX: Gyro Steel Ball (0.00-1.82s) -> equal-power crossfade -> Hamon whirrr (1.82-7.33s)
  const INTRO_SFX_SRC = "/assets/aistudio/intro_gyro_hamon_mix.mp3";
  let introAudio = null;
  let introAudioFadeRaf = 0;
  let introPlayRequested = false;
  function ensureIntroAudio() {
    if (introAudio) return introAudio;
    try {
      const a = new Audio(INTRO_SFX_SRC);
      a.preload = "auto";
      a.playsInline = true;
      a.volume = 0.78;
      try { a.load(); } catch {}
      introAudio = a;
    } catch {}
    return introAudio;
  }
  function unlockIntroAudio() {
    if (introPlayRequested) return;
    try {
      const a = ensureIntroAudio();
      if (!a || !a.paused) return;
      a.muted = true;
      const p = a.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          if (introPlayRequested) {
            a.muted = false;
            return;
          }
          a.pause();
          a.currentTime = 0;
          a.muted = false;
        }).catch(() => { a.muted = false; });
      } else {
        a.muted = false;
      }
    } catch {}
  }
  function playIntroAudio() {
    introPlayRequested = true;
    cancelAnimationFrame(introAudioFadeRaf);
    try {
      const a = ensureIntroAudio();
      if (!a) return;
      a.muted = false;
      a.volume = 0.78;
      if (a.currentTime > 0.05) {
        try { a.currentTime = 0; } catch {}
      }
      const p = a.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch {}
  }
  function stopIntroAudio(fadeMs = 220) {
    introPlayRequested = false;
    cancelAnimationFrame(introAudioFadeRaf);
    const a = introAudio;
    if (!a || a.paused) return;
    if (fadeMs <= 0) {
      try { a.pause(); a.currentTime = 0; a.volume = 0.78; } catch {}
      return;
    }
    const startVol = a.volume;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / fadeMs);
      try { a.volume = Math.max(0, startVol * (1 - p)); } catch {}
      if (p < 1 && !a.paused) {
        introAudioFadeRaf = requestAnimationFrame(step);
      } else {
        try { a.pause(); a.currentTime = 0; a.volume = 0.78; } catch {}
      }
    };
    introAudioFadeRaf = requestAnimationFrame(step);
  }
  ensureIntroAudio();

  // Cached offscreen glow sprites & static disk bands (built once per resize)
  let diskBaseCanvas = null;
  let diskFrontCanvas = null;

  function makeGlowSprite(inner, mid) {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const gctx = c.getContext("2d");
    const r = size / 2;
    const grad = gctx.createRadialGradient(r, r, 0, r, r, r);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.36, mid);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  const spriteCool = makeGlowSprite("rgba(255,255,255,0.96)", "rgba(130,210,255,0.46)");
  const spriteGold = makeGlowSprite("rgba(255,252,240,0.96)", "rgba(232,185,79,0.50)");
  const spriteCaustic = makeGlowSprite("rgba(255,255,255,0.9)", "rgba(243,215,146,0.38)");

  // Precomputed Doppler LUT (cool ice-blue → warm ivory → JWST gold → copper ember)
  const DOPPLER_RGB = Array.from({ length: 32 }, (_, i) => {
    const t = i / 31;
    let r, g, b;
    if (t < 0.45) {
      const k = t / 0.45;
      r = Math.round(168 + 87 * k);
      g = Math.round(224 + 26 * k);
      b = Math.round(255 - 20 * k);
    } else {
      const k = (t - 0.45) / 0.55;
      r = Math.round(255 - 18 * k);
      g = Math.round(248 - 118 * k);
      b = Math.round(228 - 170 * k);
    }
    return `${r},${g},${b}`;
  });

  function dopplerColor(xNorm, alpha) {
    const t = Math.max(0, Math.min(1, (xNorm + 1) * 0.5));
    const idx = Math.round(t * 31);
    const a = Math.max(0, Math.min(1, alpha));
    return `rgba(${DOPPLER_RGB[idx]},${a.toFixed(2)})`;
  }

  function buildDiskBase() {
    if (!diskWidth || !diskHeight) return;
    if (!diskBaseCanvas) diskBaseCanvas = document.createElement("canvas");
    diskBaseCanvas.width = Math.round(diskWidth * diskDpr);
    diskBaseCanvas.height = Math.round(diskHeight * diskDpr);
    const ctx = diskBaseCanvas.getContext("2d");
    ctx.setTransform(diskDpr, 0, 0, diskDpr, 0, 0);
    ctx.clearRect(0, 0, diskWidth, diskHeight);

    const cx = diskWidth / 2;
    const cy = diskHeight / 2;
    const R = diskHorizonRadius;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.085);
    ctx.globalCompositeOperation = "screen";

    // Soft dual-tone corona
    const leftGlow = ctx.createRadialGradient(-R * 1.25, 0, R * 0.08, -R * 1.05, 0, R * 3.8);
    leftGlow.addColorStop(0, "rgba(166,222,255,0.30)");
    leftGlow.addColorStop(0.5, "rgba(92,160,255,0.12)");
    leftGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = leftGlow;
    ctx.beginPath();
    ctx.ellipse(-R * 0.8, 0, R * 4.2, R * 2.25, 0, 0, Math.PI * 2);
    ctx.fill();

    const rightGlow = ctx.createRadialGradient(R * 1.2, 0, R * 0.08, R * 1.05, 0, R * 3.9);
    rightGlow.addColorStop(0, "rgba(232,185,79,0.32)");
    rightGlow.addColorStop(0.5, "rgba(208,108,42,0.12)");
    rightGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rightGlow;
    ctx.beginPath();
    ctx.ellipse(R * 0.8, 0, R * 4.2, R * 2.25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lensed upper & lower arches (layered glow + crisp core)
    const topHaloGrad = ctx.createLinearGradient(-R * 2.0, 0, R * 2.0, 0);
    topHaloGrad.addColorStop(0, "rgba(166,222,255,0.50)");
    topHaloGrad.addColorStop(0.38, "rgba(255,248,230,0.85)");
    topHaloGrad.addColorStop(0.72, "rgba(232,185,79,0.55)");
    topHaloGrad.addColorStop(1, "rgba(196,90,42,0.20)");
    ctx.strokeStyle = topHaloGrad;
    ctx.lineCap = "round";

    ctx.globalAlpha = 0.25;
    ctx.lineWidth = Math.max(14, R * 0.40);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.05, R * 1.52, R * 1.46, 0, -Math.PI + 0.08, -0.08);
    ctx.stroke();

    ctx.globalAlpha = 0.90;
    ctx.lineWidth = Math.max(4.5, R * 0.16);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.05, R * 1.52, R * 1.46, 0, -Math.PI + 0.08, -0.08);
    ctx.stroke();

    ctx.globalAlpha = 0.16;
    ctx.lineWidth = Math.max(10, R * 0.28);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.05, R * 1.44, R * 1.31, 0, 0.14, Math.PI - 0.14);
    ctx.stroke();

    ctx.globalAlpha = 0.48;
    ctx.lineWidth = Math.max(2.8, R * 0.10);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.05, R * 1.44, R * 1.31, 0, 0.14, Math.PI - 0.14);
    ctx.stroke();
    ctx.restore();

    // Cached front equatorial band with smooth tapered Doppler ends
    if (!diskFrontCanvas) diskFrontCanvas = document.createElement("canvas");
    diskFrontCanvas.width = Math.round(diskWidth * diskDpr);
    diskFrontCanvas.height = Math.round(diskHeight * diskDpr);
    const fctx = diskFrontCanvas.getContext("2d");
    fctx.setTransform(diskDpr, 0, 0, diskDpr, 0, 0);
    fctx.clearRect(0, 0, diskWidth, diskHeight);
    fctx.save();
    fctx.translate(cx, cy);
    fctx.rotate(-0.085);
    fctx.globalCompositeOperation = "screen";
    fctx.lineCap = "butt";

    const frontGrad = fctx.createLinearGradient(-R * 3.5, 0, R * 3.5, 0);
    frontGrad.addColorStop(0, "rgba(120,200,255,0)");
    frontGrad.addColorStop(0.18, "rgba(165,224,255,0.68)");
    frontGrad.addColorStop(0.42, "rgba(255,252,244,0.94)");
    frontGrad.addColorStop(0.68, "rgba(232,185,79,0.74)");
    frontGrad.addColorStop(0.88, "rgba(196,88,36,0.28)");
    frontGrad.addColorStop(1, "rgba(150,35,20,0)");
    fctx.strokeStyle = frontGrad;

    fctx.globalAlpha = 0.28;
    fctx.lineWidth = Math.max(18, R * 0.46);
    fctx.beginPath();
    fctx.ellipse(0, 0, R * 2.92, R * 2.92 * 0.23, 0, 0.02, Math.PI - 0.02);
    fctx.stroke();

    fctx.globalAlpha = 0.88;
    fctx.lineWidth = Math.max(5.5, R * 0.17);
    fctx.beginPath();
    fctx.ellipse(0, 0, R * 2.82, R * 2.82 * 0.23, 0, 0.02, Math.PI - 0.02);
    fctx.stroke();

    fctx.globalAlpha = 0.94;
    fctx.strokeStyle = "rgba(255,253,246,0.92)";
    fctx.lineWidth = Math.max(2, R * 0.075);
    fctx.beginPath();
    fctx.ellipse(0, 0, R * 1.94, R * 1.94 * 0.23, 0, 0.06, Math.PI - 0.06);
    fctx.stroke();

    fctx.restore();
  }

  function resizeLensingCanvas() {
    if (!lensCanvas) return;
    lensWidth = window.innerWidth;
    lensHeight = window.innerHeight;
    lensDpr = 1;
    diskDpr = lowSpec ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);

    lensCanvas.width = Math.round(lensWidth * lensDpr);
    lensCanvas.height = Math.round(lensHeight * lensDpr);
    lensCanvas.style.width = `${lensWidth}px`;
    lensCanvas.style.height = `${lensHeight}px`;
    lensContext?.setTransform(lensDpr, 0, 0, lensDpr, 0, 0);
    lensHasContent = false;
    horizonRadius = blackHoleHorizon?.offsetWidth
      ? blackHoleHorizon.offsetWidth / 2
      : Math.min(114, Math.max(78, lensWidth * 0.10)) / 2;

    if (diskCanvas && diskContext && blackHoleCore) {
      const cw = Math.max(1, blackHoleCore.offsetWidth || 520);
      const ch = Math.max(1, blackHoleCore.offsetHeight || 340);
      diskWidth = cw;
      diskHeight = ch;
      diskCanvas.width = Math.round(cw * diskDpr);
      diskCanvas.height = Math.round(ch * diskDpr);
      diskContext.setTransform(diskDpr, 0, 0, diskDpr, 0, 0);
      diskHorizonRadius = Math.max(36, (blackHoleHorizon?.offsetWidth ?? 96) / 2);
      diskHasContent = false;
      buildDiskBase();
    }
  }

  const lensStarColors = ["#fff0d6", "#a7e0ff", "#ffffff", "#f3d792"];
  const starCount = lowSpec ? 44 : 68;
  const lensStars = Array.from({ length: starCount }, (_, index) => {
    const nearLens = index < Math.floor(starCount * 0.4);
    const angle = Math.random() * Math.PI * 2;
    const radius = (0.08 + Math.random() * 0.25) * Math.min(lensWidth, lensHeight);
    return {
      x: nearLens ? 0.5 + Math.cos(angle) * radius / Math.max(1, lensWidth) : Math.random(),
      y: nearLens ? 0.5 + Math.sin(angle) * radius / Math.max(1, lensHeight) : Math.random(),
      vx: (Math.random() - 0.5) * 0.00028,
      vy: (Math.random() - 0.5) * 0.00028,
      radius: Math.random() * 1.25 + 0.45,
      alpha: Math.random() * 0.42 + 0.34,
      color: lensStarColors[index % lensStarColors.length]
    };
  });

  // Smooth differential Keplerian filaments (zero flicker!)
  const filamentCount = lowSpec ? 10 : 16;
  const diskFilaments = Array.from({ length: filamentCount }, (_, i) => {
    const ringT = i / filamentCount;
    return {
      radiusNorm: 1.2 + ringT * 2.6,
      angle: Math.random() * Math.PI * 2,
      arcSpan: 0.65 + Math.random() * 1.05,
      speed: (2.25 / Math.pow(1.18 + ringT * 2.2, 1.32)) * (0.9 + Math.random() * 0.2),
      thickness: 1.3 + (1 - ringT) * 2.4,
      alpha: 0.32 + (1 - ringT * 0.62) * 0.45,
      isHot: i % 3 === 0
    };
  });

  const haloCount = lowSpec ? 6 : 9;
  const haloFilaments = Array.from({ length: haloCount }, (_, i) => {
    const t = i / haloCount;
    return {
      radiusNorm: 1.12 + t * 0.56,
      angle: Math.random() * Math.PI * 2,
      arcSpan: 0.8 + Math.random() * 1.1,
      speed: (1.4 / Math.pow(1.1 + t * 0.7, 1.25)) * (i % 2 === 0 ? 1 : -0.82),
      thickness: 1.2 + (1 - t) * 1.8,
      alpha: 0.3 + (1 - t * 0.5) * 0.42,
      isUpper: i % 2 === 0
    };
  });

  const emberCount = lowSpec ? 16 : 26;
  const infallingEmbers = Array.from({ length: emberCount }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: 1.45 + Math.random() * 3.8,
    speed: 0.52 + Math.random() * 0.75,
    infall: 0.22 + Math.random() * 0.36,
    size: 0.9 + Math.random() * 1.7,
    hue: Math.random() < 0.45 ? "cool" : "warm",
    alpha: 0.36 + Math.random() * 0.48
  }));

  const jetCount = lowSpec ? 8 : 12;
  const jetKnots = Array.from({ length: jetCount }, (_, i) => ({
    dir: i % 2 === 0 ? -1 : 1,
    progress: i / jetCount,
    speed: 0.62 + (i % 3) * 0.14,
    offsetX: (Math.random() - 0.5) * 10,
    size: 10 + (i % 3) * 4,
    phase: i * 1.1
  }));

  let nextSkyFlybyAt = performance.now() + 800;
  function spawnSkyFlyby(now) {
    if (!introStarfield || now < nextSkyFlybyAt || sequenceStart > 0) return;
    if (activeFlybys >= (lowSpec ? 2 : 3)) {
      nextSkyFlybyAt = now + 450;
      return;
    }
    const isComet = Math.random() < 0.28;
    const direction = Math.random() < 0.5 ? 1 : -1;
    const startX = direction > 0
      ? Math.random() * lensWidth * 0.55 - 90
      : lensWidth * (0.45 + Math.random() * 0.55);
    const startY = Math.random() * lensHeight * 0.8;
    const travelX = direction * lensWidth * (0.55 + Math.random() * 0.4);
    const travelY = (Math.random() - 0.5) * lensHeight * 0.6;
    const angle = Math.atan2(travelY, travelX) * 180 / Math.PI;
    const duration = isComet ? 1700 + Math.random() * 700 : 1500 + Math.random() * 1300;
    const flyby = document.createElement("span");

    activeFlybys += 1;
    flyby.className = `intro-flyby${isComet ? " intro-flyby-comet" : ""}`;
    flyby.style.left = `${startX}px`;
    flyby.style.top = `${startY}px`;
    flyby.style.setProperty("--flyby-angle", `${angle}deg`);
    flyby.style.setProperty("--travel-x", `${travelX}px`);
    flyby.style.setProperty("--travel-y", `${travelY}px`);
    flyby.style.setProperty("--flyby-length", `${isComet ? 110 + Math.random() * 70 : 55 + Math.random() * 60}px`);
    flyby.style.setProperty("--flyby-duration", `${duration}ms`);
    flyby.addEventListener("animationend", () => {
      activeFlybys = Math.max(0, activeFlybys - 1);
      flyby.remove();
    }, { once: true });
    introStarfield.append(flyby);

    nextSkyFlybyAt = now + (isComet ? 3400 + Math.random() * 1800 : 1600 + Math.random() * 1300);
  }

  // Smooth ease helpers
  const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  const easeInOutCubic = (t) => {
    const x = Math.max(0, Math.min(1, t));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  // =========================================================================
  // PHASE 1: Twin Horizontal Beams -> Smooth Clockwise Wrap Around Horizon!
  // Matches the user's animation (silky smooth curves, zero angular edges):
  //   0.00 - 0.56s: left & right horizontal lines shoot in to touch (cx ± R)
  //   0.48 - 1.48s: left tip wraps CLOCKWISE over top (π → 2π),
  //                 right tip wraps CLOCKWISE under bottom (0 → π)
  //   1.12 - 1.98s: outer horizontal rails smoothly reel into the closed ring
  //                 while curved tangential plasma wisps shimmer around the rim
  //   1.85 - 2.55s: seamless crossfade into the full 3D black hole & jets
  // =========================================================================
  function drawYinYangConvergence(ctx, elapsed, cx, cy) {
    if (elapsed <= 0 || elapsed > 2.65) return;

    const R = horizonRadius;
    const beamInT = easeOutCubic(elapsed / 0.56);
    const wrapT = easeInOutCubic((elapsed - 0.46) / 0.98);
    const reelT = easeInOutCubic((elapsed - 1.12) / 0.82);
    const fadeOut = 1 - easeInOutCubic((elapsed - 1.98) / 0.62);
    if (fadeOut <= 0.01) return;

    const halfW = lensWidth * 0.52;
    const leftStopX = cx - R;
    const rightStopX = cx + R;

    ctx.save();

    // Inner dark singularity core forming as both arcs wrap the horizon
    if (wrapT > 0.15) {
      const coreAlpha = easeOutCubic((wrapT - 0.15) / 0.75) * fadeOut;
      ctx.fillStyle = `rgba(0,0,0,${(coreAlpha * 0.96).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.99, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Helper: smooth tapered straight horizontal rail that shoots in & later reels into center
    const drawRail = (sign, primaryRgb, glowRgb) => {
      const stopX = sign < 0 ? leftStopX : rightStopX;
      const edgeX = cx + sign * halfW;
      // Tip shoots from screen edge -> cx ± R during beamInT
      const tipX = edgeX + (stopX - edgeX) * beamInT;
      // Outer tail stays at edge during shoot-in, then smoothly reels into stopX during reelT
      const outerX = edgeX + (stopX - edgeX) * reelT;
      const len = Math.abs(tipX - outerX);
      if (len < 1.5) return;

      const railAlpha = fadeOut * (1 - reelT * 0.22);
      const grad = ctx.createLinearGradient(outerX, cy, tipX, cy);
      grad.addColorStop(0, `rgba(${primaryRgb},0)`);
      grad.addColorStop(0.28, `rgba(${primaryRgb},${(0.72 * railAlpha).toFixed(2)})`);
      grad.addColorStop(1, `rgba(255,255,255,${(0.96 * railAlpha).toFixed(2)})`);

      // Soft bloom sheath
      ctx.strokeStyle = `rgba(${glowRgb},${(0.32 * railAlpha).toFixed(2)})`;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(outerX, cy);
      ctx.lineTo(tipX, cy);
      ctx.stroke();

      // Crisp beam core
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(outerX, cy);
      ctx.lineTo(tipX, cy);
      ctx.stroke();
    };

    // Left line (cool ice-white) & Right line (warm JWST ivory-gold)
    drawRail(-1, "196,232,255", "110,196,255");
    drawRail(1, "255,236,192", "232,185,79");

    // Stage 2: Twin smooth semicircular wraps curving CLOCKWISE around the horizon!
    // Canvas angles: 0 = right (3 o'clock), π/2 = bottom, π = left (9 o'clock), 3π/2 = top.
    // Increasing angle in standard screen coords sweeps CLOCKWISE:
    //   Left tip (π) -> sweeps UP over top to 2π (plus slight overlap)
    //   Right tip (0) -> sweeps DOWN under bottom to π (plus slight overlap)
    if (wrapT > 0.005) {
      const span = wrapT * (Math.PI * 1.06);
      const arcAlpha = Math.min(1, wrapT * 2.2) * fadeOut;

      const drawWrapArc = (startAngle, endAngle, primaryRgb, glowRgb) => {
        // Outer luminous halo
        ctx.strokeStyle = `rgba(${glowRgb},${(0.34 * arcAlpha).toFixed(2)})`;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(cx, cy, R, startAngle, endAngle, false);
        ctx.stroke();

        // Smooth bright core arc
        ctx.strokeStyle = `rgba(${primaryRgb},${(0.95 * arcAlpha).toFixed(2)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(cx, cy, R, startAngle, endAngle, false);
        ctx.stroke();

        // Leading glowing energy bead right at the wrapping head
        if (wrapT < 0.96) {
          const hx = cx + Math.cos(endAngle) * R;
          const hy = cy + Math.sin(endAngle) * R;
          const beadSize = 20 * (1 - reelT * 0.4);
          ctx.globalAlpha = arcAlpha * 0.9;
          ctx.drawImage(startAngle > 1 ? spriteCool : spriteGold, hx - beadSize / 2, hy - beadSize / 2, beadSize, beadSize);
          ctx.globalAlpha = 1;
        }
      };

      drawWrapArc(Math.PI, Math.PI + span, "222,244,255", "110,196,255");
      drawWrapArc(0, span, "255,244,218", "232,185,79");

      // Smooth clockwise corona wisps curling gracefully around the perimeter
      if (wrapT > 0.35) {
        const wispFade = easeOutCubic((wrapT - 0.35) / 0.6) * fadeOut;
        const wispCount = lowSpec ? 10 : 14;
        const spinOffset = elapsed * 1.35;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < wispCount; i++) {
          const baseA = (i / wispCount) * Math.PI * 2 + spinOffset;
          const rStart = R * 1.02;
          const rEnd = R * (1.22 + 0.10 * Math.sin(i * 2.3 + elapsed * 3));
          const aCtrl = baseA + 0.18;
          const aTip = baseA + 0.36;
          ctx.strokeStyle = i % 2 === 0
            ? `rgba(176,226,255,${(0.55 * wispFade).toFixed(2)})`
            : `rgba(243,215,146,${(0.55 * wispFade).toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(baseA) * rStart, cy + Math.sin(baseA) * rStart);
          ctx.quadraticCurveTo(
            cx + Math.cos(aCtrl) * (rStart + (rEnd - rStart) * 0.55),
            cy + Math.sin(aCtrl) * (rStart + (rEnd - rStart) * 0.55),
            cx + Math.cos(aTip) * rEnd,
            cy + Math.sin(aTip) * rEnd
          );
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  // Helper: draw one continuous ultra-smooth quadrupole crest (96 pts, zero angular seams)
  function strokeSmoothQuadWave(ctx, cx, cy, baseR, strain, phaseAngle, strokeStyle, lineWidth) {
    const segs = 96;
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const theta = (s / segs) * Math.PI * 2;
      const quad = 1 + strain * Math.cos(theta * 2 - phaseAngle);
      const rx = baseR * 1.08 * quad;
      const ry = (baseR * 0.92) / quad;
      const x = cx + Math.cos(theta) * rx;
      const y = cy + Math.sin(theta) * ry;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  // =========================================================================
  // PHASE 2: Smooth Gravitational Waves & Warped Spacetime Fabric (NO BLINK!)
  // =========================================================================
  function drawGravitationalWaves(ctx, cx, cy, strength, dt, now) {
    if (strength <= 0.01) return;
    gwPhase = (gwPhase + dt * (0.34 + pillarStrength * 0.22)) % 1;
    gridWarpTime += dt * (1.85 + pillarStrength * 1.05);

    const maxR = Math.hypot(lensWidth, lensHeight) * 0.56;
    const minR = horizonRadius * 1.12;
    const waveCount = lowSpec ? 3 : 5;

    ctx.save();
    // 1) Faint warped spacetime coordinate grid bending smoothly around the black hole & crests
    const gridSpacing = lowSpec ? 72 : 58;
    const halfCols = Math.ceil(lensWidth / gridSpacing / 2) + 1;
    const halfRows = Math.ceil(lensHeight / gridSpacing / 2) + 1;
    const explodeFade = explodeStart > 0 ? Math.max(0, 1 - (now - explodeStart) / 1400) : 1;
    ctx.strokeStyle = `rgba(215,192,138,${(0.08 * strength * explodeFade).toFixed(3)})`;
    ctx.lineWidth = 1;

    const warpPoint = (wx, wy) => {
      const dx = wx - cx;
      const dy = wy - cy;
      const d = Math.hypot(dx, dy) + 1;
      const pull = (horizonRadius * horizonRadius * 1.55) / (d + horizonRadius * 1.2);
      const wave = Math.sin(d * 0.032 - gridWarpTime * 3.1) * Math.exp(-d / (maxR * 0.72)) * 9.5 * strength;
      const disp = (wave - pull * 0.55);
      return [wx + (dx / d) * disp, wy + (dy / d) * disp];
    };

    const stepPx = lowSpec ? 36 : 26;
    if (explodeFade > 0.02) {
      ctx.beginPath();
      for (let r = -halfRows; r <= halfRows; r++) {
        const y0 = cy + r * gridSpacing;
        let first = true;
        for (let x = 0; x <= lensWidth; x += stepPx) {
          const [px, py] = warpPoint(x, y0);
          if (first) { ctx.moveTo(px, py); first = false; }
          else ctx.lineTo(px, py);
        }
      }
      for (let c = -halfCols; c <= halfCols; c++) {
        const x0 = cx + c * gridSpacing;
        let first = true;
        for (let y = 0; y <= lensHeight; y += stepPx) {
          const [px, py] = warpPoint(x0, y);
          if (first) { ctx.moveTo(px, py); first = false; }
          else ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }

    // 2) Continuous relativistic quadrupole gravitational wave crests
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < waveCount; i++) {
      const p = (gwPhase + i / waveCount) % 1;
      const easeR = minR + (maxR - minR) * Math.pow(p, 0.88);
      const env = Math.sin(p * Math.PI);
      const alpha = env * env * (0.24 + pillarStrength * 0.14) * strength * explodeFade;
      if (alpha < 0.01) continue;
      const strain = 0.075 * (1 - p * 0.45);
      const rgb = i % 2 === 0 ? "232,196,118" : "148,210,255";
      strokeSmoothQuadWave(ctx, cx, cy, easeR, strain, gridWarpTime * 1.5, `rgba(${rgb},${(alpha * 0.45).toFixed(3)})`, 5.5);
      strokeSmoothQuadWave(ctx, cx, cy, easeR, strain, gridWarpTime * 1.5, `rgba(${rgb},${alpha.toFixed(3)})`, 1.4);
    }

    // 3) After-Black-Hole smooth layered ripple burst expanding cleanly across the reveal
    if (explodeStart > 0) {
      const expSec = (now - explodeStart) / 1000;
      const burstMaxR = Math.hypot(lensWidth, lensHeight) * 0.72;
      const ringCount = 4;
      for (let k = 0; k < ringCount; k++) {
        const localT = (expSec - k * 0.16) / 1.55;
        if (localT <= 0 || localT >= 1) continue;
        const p = easeOutCubic(localT);
        const r = horizonRadius * 0.9 + burstMaxR * p;
        const alpha = Math.sin(localT * Math.PI) * (0.62 - k * 0.09);
        if (alpha <= 0.01) continue;
        const strain = 0.06 * (1 - localT * 0.5);
        const rgb = k % 2 === 0 ? "243,215,146" : "178,228,255";
        strokeSmoothQuadWave(ctx, cx, cy, r, strain, expSec * 2.2 + k * 0.7, `rgba(${rgb},${(alpha * 0.32).toFixed(3)})`, 11);
        strokeSmoothQuadWave(ctx, cx, cy, r, strain, expSec * 2.2 + k * 0.7, `rgba(${rgb},${alpha.toFixed(3)})`, 2.2);
      }
    }
    ctx.restore();
  }

  function drawDiskArcSmooth(ctx, rx, ry, start, end, lineWidth, isFront, strength) {
    const segs = 4;
    const step = (end - start) / segs;
    for (let s = 0; s < segs; s += 1) {
      const a0 = start + step * s;
      const a1 = a0 + step + 0.03;
      const mid = (a0 + a1) * 0.5;
      const sinM = Math.sin(mid);
      if (isFront ? sinM < -0.05 : sinM > 0.05) continue;
      const xNorm = Math.cos(mid);
      const doppler = 1.15 - xNorm * 0.36;
      const alpha = Math.min(0.92, 0.40 * doppler * strength * (isFront ? 1.1 : 0.72));
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, a0, a1);
      ctx.strokeStyle = dopplerColor(xNorm, alpha);
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  function renderLensedDisk(active, strength, dt, now) {
    if (!diskCanvas || !diskContext) return;
    if (!active && strength <= 0.01) {
      if (diskHasContent) {
        diskContext.clearRect(0, 0, diskWidth, diskHeight);
        diskHasContent = false;
      }
      return;
    }

    diskHasContent = true;
    const ctx = diskContext;
    const cx = diskWidth / 2;
    const cy = diskHeight / 2;
    const R = diskHorizonRadius;
    const tilt = 0.22 + Math.sin(now * 0.0007) * 0.018 + pillarStrength * 0.04;
    const speedMult = 1 + pillarStrength * 0.85;

    ctx.clearRect(0, 0, diskWidth, diskHeight);

    if (diskBaseCanvas) {
      ctx.save();
      ctx.globalAlpha = strength;
      ctx.drawImage(diskBaseCanvas, 0, 0, diskWidth, diskHeight);
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.085);
    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";

    for (let i = 0; i < haloFilaments.length; i++) {
      const f = haloFilaments[i];
      f.angle += f.speed * dt * speedMult;
      const rx = R * f.radiusNorm * (f.isUpper ? 1.07 : 1.02);
      const ry = R * (f.isUpper ? f.radiusNorm * 0.98 + 0.08 : f.radiusNorm * 0.86);
      const a0 = f.isUpper ? -Math.PI + 0.12 : 0.12;
      const a1 = f.isUpper ? -0.12 : Math.PI - 0.12;
      const arcStart = Math.max(a0, Math.min(a1 - 0.35, a0 + ((Math.sin(f.angle * 0.7) * 0.5 + 0.5) * (a1 - a0 - f.arcSpan))));
      const arcEnd = Math.min(a1, arcStart + f.arcSpan);
      const xNorm = Math.cos((arcStart + arcEnd) * 0.5);
      const archAlpha = f.alpha * strength * (f.isUpper ? 0.92 : 0.56) * (1.1 - xNorm * 0.25);
      ctx.strokeStyle = dopplerColor(xNorm, archAlpha);
      ctx.lineWidth = f.thickness * (f.isUpper ? 1.25 : 0.95);
      ctx.beginPath();
      ctx.ellipse(0, f.isUpper ? -R * 0.06 : R * 0.05, rx, ry, 0, arcStart, arcEnd);
      ctx.stroke();
    }

    for (let i = 0; i < diskFilaments.length; i++) {
      const f = diskFilaments[i];
      f.angle += f.speed * dt * speedMult;
      const rx = R * f.radiusNorm;
      drawDiskArcSmooth(ctx, rx, rx * tilt, f.angle, f.angle + f.arcSpan, f.thickness, false, strength);
    }

    // Event horizon shadow
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.01, 0, Math.PI * 2);
    ctx.fill();

    // Steady shimmering photon ring (no flicker!)
    ctx.globalCompositeOperation = "screen";
    const ringR = R * 1.05;
    ctx.strokeStyle = `rgba(243,215,146,${(0.30 * strength).toFixed(2)})`;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(255,250,238,${(0.90 * strength).toFixed(2)})`;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Smooth orbiting relativistic caustics
    const causticSize = R * 0.68;
    const causticHalf = causticSize / 2;
    ctx.globalAlpha = strength * 0.85;
    for (let k = 0; k < 3; k++) {
      const ha = now * (0.0022 + k * 0.00045) * (k % 2 === 0 ? 1 : -0.8) + k * 2.1;
      ctx.drawImage(spriteCaustic, Math.cos(ha) * ringR - causticHalf, Math.sin(ha) * ringR - causticHalf, causticSize, causticSize);
    }
    ctx.globalAlpha = 1;

    // Front tapered Doppler band blit
    if (diskFrontCanvas) {
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = strength;
      ctx.globalCompositeOperation = "screen";
      ctx.drawImage(diskFrontCanvas, 0, 0, diskWidth, diskHeight);
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.085);
      ctx.globalCompositeOperation = "screen";
      ctx.lineCap = "round";
    }

    for (let i = 0; i < diskFilaments.length; i++) {
      const f = diskFilaments[i];
      const rx = R * f.radiusNorm;
      drawDiskArcSmooth(ctx, rx, rx * tilt, f.angle, f.angle + f.arcSpan, f.thickness * (f.isHot ? 1.25 : 1), true, strength);
    }

    ctx.restore();
  }

  function renderScene(dt, now) {
    if (!lensContext) return;
    const ctx = lensContext;
    const cx = lensWidth / 2;
    const cy = lensHeight / 2;
    const isBlackHole = intro.classList.contains("is-blackhole");
    const isPillars = intro.classList.contains("is-pillars");
    const isExploding = intro.classList.contains("is-exploding");
    const elapsed = sequenceStart > 0 ? (now - sequenceStart) / 1000 : 0;

    const bhActive = isBlackHole && !isExploding;
    lensStrength = bhActive
      ? Math.min(1, lensStrength + dt * 1.9)
      : Math.max(0, lensStrength - dt * 1.8);
    pillarStrength = (isPillars && !isExploding)
      ? Math.min(1, pillarStrength + dt * 2.2)
      : Math.max(0, pillarStrength - dt * 2.0);
    waveStrength = (isBlackHole || isExploding)
      ? (isExploding ? Math.max(0.25, waveStrength - dt * 0.42) : Math.min(1, waveStrength + dt * 1.15))
      : 0;
    vortexStrength = (sequenceStart > 0 && elapsed < 2.65) ? 1 : 0;

    renderLensedDisk(bhActive, lensStrength, dt, now);

    if (lensStrength <= 0.01 && waveStrength <= 0.01 && vortexStrength === 0 && explodeStart === 0) {
      if (lensHasContent) {
        ctx.clearRect(0, 0, lensWidth, lensHeight);
        lensHasContent = false;
      }
      return;
    }

    lensHasContent = true;
    ctx.clearRect(0, 0, lensWidth, lensHeight);

    // Gravitational waves & post-black-hole ripple cascade (smooth — zero blink!)
    if (waveStrength > 0.01 || explodeStart > 0) {
      drawGravitationalWaves(ctx, cx, cy, Math.max(waveStrength, explodeStart > 0 ? 1 : 0), dt, now);
    }

    // Lensed background stars (steady smooth twinkle-free glow)
    if (lensStrength > 0.02) {
      const einsteinRadius = Math.max(62, Math.min(lensWidth, lensHeight) * 0.145);
      for (let i = 0; i < lensStars.length; i++) {
        const star = lensStars[i];
        star.x = (star.x + star.vx * dt * 60 + 1) % 1;
        star.y = (star.y + star.vy * dt * 60 + 1) % 1;
        const dx = star.x * lensWidth - cx;
        const dy = star.y * lensHeight - cy;
        const sr = Math.max(1, Math.hypot(dx, dy));
        const root = Math.sqrt(sr * sr + 4 * einsteinRadius * einsteinRadius);
        const scale = 1 + (((sr + root) / 2) / sr - 1) * lensStrength;
        const ix = cx + dx * scale;
        const iy = cy + dy * scale;

        ctx.globalAlpha = star.alpha * lensStrength;
        ctx.fillStyle = star.color;
        ctx.fillRect(ix - star.radius, iy - star.radius, star.radius * 2, star.radius * 2);
      }
      ctx.globalAlpha = 1;
    }

    // Spiraling infalling embers
    if (lensStrength > 0.12) {
      const cosT = Math.cos(-0.085);
      const sinT = Math.sin(-0.085);
      ctx.lineCap = "round";
      for (let i = 0; i < infallingEmbers.length; i++) {
        const p = infallingEmbers[i];
        const angularVel = p.speed / Math.max(0.85, p.dist * 0.65) * (1 + pillarStrength * 0.75);
        const prevAngle = p.angle;
        const prevDist = p.dist;
        p.angle += angularVel * dt;
        p.dist -= p.infall * (1.2 + 2.4 / Math.max(1, p.dist)) * dt;
        if (p.dist < 1.04) {
          p.dist = 3.8 + Math.random() * 2.4;
          p.angle = Math.random() * Math.PI * 2;
        }
        const rx = horizonRadius * p.dist;
        const ry = rx * 0.42;
        const px = Math.cos(p.angle) * rx;
        const py = Math.sin(p.angle) * ry;
        const sx = cx + (px * cosT - py * sinT);
        const sy = cy + (px * sinT + py * cosT);

        const prevRx = horizonRadius * prevDist;
        const prevRy = prevRx * 0.42;
        const ppx = Math.cos(prevAngle) * prevRx;
        const ppy = Math.sin(prevAngle) * prevRy;
        const tx = cx + (ppx * cosT - ppy * sinT);
        const ty = cy + (ppx * sinT + ppy * cosT);

        const heatAlpha = p.alpha * lensStrength * Math.min(1, (p.dist - 1.0) * 1.35) * Math.min(1, (6.0 - p.dist) * 0.45);
        ctx.strokeStyle = p.hue === "cool"
          ? `rgba(170,226,255,${heatAlpha.toFixed(2)})`
          : `rgba(232,185,79,${heatAlpha.toFixed(2)})`;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(tx + (tx - sx) * 2.1, ty + (ty - sy) * 2.1);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
    }

    // Relativistic polar jet spine + helical plasma knots during .is-pillars
    if (pillarStrength > 0.04) {
      const jetLen = lensHeight * 0.49;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      // Upper & lower collimated golden-white axial jet flare
      const upGrad = ctx.createLinearGradient(cx, cy - horizonRadius * 0.9, cx, cy - jetLen);
      upGrad.addColorStop(0, `rgba(255,252,240,${(0.78 * pillarStrength).toFixed(2)})`);
      upGrad.addColorStop(0.35, `rgba(176,226,255,${(0.45 * pillarStrength).toFixed(2)})`);
      upGrad.addColorStop(1, "rgba(130,200,255,0)");
      ctx.strokeStyle = upGrad;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - horizonRadius * 0.85);
      ctx.lineTo(cx, cy - jetLen);
      ctx.stroke();

      const downGrad = ctx.createLinearGradient(cx, cy + horizonRadius * 0.9, cx, cy + jetLen);
      downGrad.addColorStop(0, `rgba(255,252,240,${(0.78 * pillarStrength).toFixed(2)})`);
      downGrad.addColorStop(0.35, `rgba(243,215,146,${(0.45 * pillarStrength).toFixed(2)})`);
      downGrad.addColorStop(1, "rgba(232,185,79,0)");
      ctx.strokeStyle = downGrad;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy + horizonRadius * 0.85);
      ctx.lineTo(cx, cy + jetLen);
      ctx.stroke();

      for (let i = 0; i < jetKnots.length; i++) {
        const knot = jetKnots[i];
        knot.progress = (knot.progress + knot.speed * dt) % 1;
        const dist = horizonRadius * 0.92 + knot.progress * jetLen;
        const spread = 1 + knot.progress * 1.9;
        const kx = cx + Math.sin(now * 0.008 + knot.phase + knot.progress * 5) * 4 * spread + knot.offsetX * knot.progress;
        const ky = cy + knot.dir * dist;
        const s = knot.size * spread * 1.2;
        const env = Math.sin(knot.progress * Math.PI);
        ctx.globalAlpha = env * pillarStrength * 0.82;
        ctx.drawImage(knot.dir < 0 ? spriteCool : spriteGold, kx - s / 2, ky - s / 2, s, s);
      }
      ctx.restore();
    }

    // Twin converging beams drawn cleanly on top during birth sequence
    if (vortexStrength > 0) {
      drawYinYangConvergence(ctx, elapsed, cx, cy);
    }

    // GPU gravitational camera tremor during blackhole, pillars & explosion
    if (quakeWrap) {
      let amp = 0;
      if (isExploding && explodeStart > 0) {
        const expDecay = Math.max(0, 1 - (now - explodeStart) / 950);
        amp = 9.0 * expDecay * expDecay;
      } else if (isPillars) {
        amp = 4.8 * pillarStrength;
      } else if (isBlackHole) {
        amp = 2.1 * lensStrength;
      }
      if (amp > 0.08) {
        const t = now * 0.001;
        const sx = (Math.sin(t * 31) * 0.6 + Math.cos(t * 53) * 0.4) * amp;
        const sy = (Math.cos(t * 37) * 0.6 + Math.sin(t * 61) * 0.4) * amp;
        const rot = Math.sin(t * 23) * 0.08 * (amp / 4.8);
        quakeWrap.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg)`;
      } else {
        quakeWrap.style.transform = "";
      }
    }
  }

  function applyTouchCopy() {
    if (!isTouchMode) return;
    document.documentElement.classList.add("is-touch-device");
    if (!placed && instruction) {
      instruction.innerHTML = "Tap <span>Orbit 03</span> or launch Earth below";
    }
    if (slotTag) slotTag.textContent = "ORBIT 03 · TAP TO PLACE";
  }

  applyTouchCopy();
  window.addEventListener("touchstart", () => {
    if (!isTouchMode) {
      isTouchMode = true;
      applyTouchCopy();
    }
  }, { once: true, passive: true });

  const orbitConfigs = [
    { el: document.querySelector('[data-orbit-planet="mercury"]'), orbitSelector: ".orbit-1", angle: 0.4, speed: 0.95, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="venus"]'), orbitSelector: ".orbit-2", angle: 2.2, speed: 0.58, radiusX: 0, radiusY: 0 },
    { el: slot, orbitSelector: ".orbit-3", angle: -0.65, speed: 0.22, radiusX: 0, radiusY: 0, isSlot: true },
    { el: document.querySelector('[data-orbit-planet="mars"]'), orbitSelector: ".orbit-4", angle: 1.35, speed: 0.34, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="jupiter"]'), orbitSelector: ".orbit-5", angle: 3.9, speed: 0.18, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="saturn"]'), orbitSelector: ".orbit-6", angle: 5.2, speed: 0.13, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="uranus"]'), orbitSelector: ".orbit-7", angle: 2.7, speed: 0.09, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="neptune"]'), orbitSelector: ".orbit-8", angle: 4.1, speed: 0.07, radiusX: 0, radiusY: 0 }
  ];

  function updateOrbitGeometry() {
    orbitConfigs.forEach((item) => {
      const orbitEl = system?.querySelector(item.orbitSelector);
      if (!orbitEl) return;
      item.radiusX = orbitEl.offsetWidth / 2;
      item.radiusY = orbitEl.offsetHeight / 2;
    });
  }

  resizeLensingCanvas();
  updateOrbitGeometry();
  const onResize = () => {
    resizeLensingCanvas();
    updateOrbitGeometry();
  };
  window.addEventListener("resize", onResize, { passive: true });

  const orbitTilt = -12 * Math.PI / 180;
  const cosTilt = Math.cos(orbitTilt);
  const sinTilt = Math.sin(orbitTilt);
  let placed = false;
  let launching = false;
  let slotHovered = false;
  let cursorVisible = false;
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let moonAngle = 0;
  let lastTime = performance.now();
  let rafId = 0;
  let revealStarted = false;
  let running = true;

  function positionPlanets(dt) {
    if (!system || sequenceStart > 0) return;
    for (let i = 0; i < orbitConfigs.length; i++) {
      const item = orbitConfigs[i];
      if (!item.el) continue;
      if (!(item.isSlot && (slotHovered || launching) && !placed)) {
        item.angle += item.speed * dt;
      }
      const orbitX = Math.cos(item.angle) * item.radiusX;
      const orbitY = Math.sin(item.angle) * item.radiusY;
      const x = orbitX * cosTilt - orbitY * sinTilt;
      const y = orbitX * sinTilt + orbitY * cosTilt;
      if (item.isSlot) {
        item.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      } else {
        item.el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      }
    }
  }

  function animate(now) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    positionPlanets(dt);
    spawnSkyFlyby(now);
    renderScene(dt, now);

    if (earthCursor && cursorVisible && !placed && !isTouchMode) {
      moonAngle += dt * 3.2;
      const mx = Math.cos(moonAngle) * 18;
      const my = Math.sin(moonAngle) * 18;
      earthCursor.style.transform = `translate3d(${pointerX}px,${pointerY}px,0)`;
      if (moonEl) {
        moonEl.style.transform = `translate3d(${mx.toFixed(1)}px,${my.toFixed(1)}px,0)`;
      }
    }

    rafId = requestAnimationFrame(animate);
  }

  const onPointerMove = (event) => {
    if (placed || isTouchMode || event.pointerType === "touch") return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!cursorVisible && earthCursor) {
      cursorVisible = true;
      earthCursor.classList.add("is-visible");
    }
    if (slot) {
      const rect = slot.getBoundingClientRect();
      const dist = Math.hypot(pointerX - (rect.left + rect.width / 2), pointerY - (rect.top + rect.height / 2));
      const near = dist < 46;
      slotHovered = near;
      slot.classList.toggle("is-locked", near);
      earthCursor?.classList.toggle("is-over-slot", near);
    }
  };

  const onMouseLeave = () => {
    cursorVisible = false;
    earthCursor?.classList.remove("is-visible");
  };

  function markIntroPlayed() {
    try { sessionStorage.setItem("orbital.introPlayed.v1", "1"); } catch {}
  }

  function cleanupIntro() {
    running = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("keydown", onKeyDown);
    document.documentElement.removeAttribute("data-force-intro");
    intro.remove();
  }

  function revealSite(immediate = false) {
    if (revealStarted) return;
    revealStarted = true;
    markIntroPlayed();

    if (immediate) {
      stopIntroAudio(180);
      document.documentElement.classList.remove("intro-active", "intro-transitioning");
      window.dispatchEvent(new CustomEvent("orbital:intro-reveal"));
      cleanupIntro();
      return;
    }

    explodeStart = performance.now();
    document.documentElement.classList.add("intro-transitioning");
    intro.classList.add("is-exploding");

    // Emit homepage hero ripple cascade right as the overlay crossfades out
    setTimeout(() => {
      intro.classList.add("is-final-reveal");
      document.documentElement.classList.remove("intro-active");
      window.dispatchEvent(new CustomEvent("orbital:intro-reveal"));
    }, 340);
    setTimeout(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => document.documentElement.classList.remove("intro-transitioning"));
      });
      cleanupIntro();
    }, 1680);
  }

  function finalizePlacement() {
    if (placed) return;
    placed = true;
    markIntroPlayed();
    launching = false;
    slotHovered = false;
    sequenceStart = performance.now();
    playIntroAudio();
    slot?.classList.add("is-placed");
    earthCursor?.classList.remove("is-visible");
    intro.classList.add("is-complete");

    if (statusText) statusText.textContent = "ORBIT 03 LOCKED · ALIGNING SINGULARITY";
    if (instruction) instruction.innerHTML = "Gravitational <span>alignment.</span>";

    // Phase timings matched seamlessly to drawYinYangConvergence():
    //   0.00 - 1.98s: left/right lines shoot to circle edge -> smoothly wrap clockwise around horizon -> rails reel inward
    //   1.82s:       black hole condenses directly inside the wrapped ring!
    //   3.55s:       polar relativistic jets erupt + gravitational waves breathe outward
    //   5.65s:       smooth post-black-hole ripple cascade across the homepage!
    setTimeout(() => intro.classList.add("is-beams-in"), 30);
    setTimeout(() => intro.classList.add("is-blackhole"), 1820);
    setTimeout(() => intro.classList.add("is-pillars"), 3550);
    setTimeout(() => revealSite(false), 5650);
  }

  function launchEarthFromTouch() {
    if (placed || launching) return;
    unlockIntroAudio();
    if (!slot || !touchDock) {
      finalizePlacement();
      return;
    }

    launching = true;
    const dockOrb = touchDock.querySelector(".touch-earth-orb") || touchDock;
    const startRect = dockOrb.getBoundingClientRect();
    const endRect = slot.getBoundingClientRect();
    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.top + startRect.height / 2;
    const endX = endRect.left + endRect.width / 2;
    const endY = endRect.top + endRect.height / 2;

    const flyer = document.createElement("span");
    flyer.className = "flying-earth";
    flyer.style.left = `${startX}px`;
    flyer.style.top = `${startY}px`;
    flyer.style.transform = "translate3d(0,0,0) scale(1)";
    intro.append(flyer);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        flyer.style.transform = `translate3d(${(endX - startX).toFixed(1)}px,${(endY - startY).toFixed(1)}px,0) scale(0.92)`;
      });
    });

    setTimeout(() => {
      flyer.remove();
      finalizePlacement();
    }, 480);
  }

  slot?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isTouchMode) launchEarthFromTouch();
    else finalizePlacement();
  });

  system?.addEventListener("click", (e) => {
    if (!placed && (e.target.closest("#earth-slot") || e.target.closest(".orbit-3"))) {
      if (isTouchMode) launchEarthFromTouch();
      else finalizePlacement();
    }
  });

  touchDock?.addEventListener("click", launchEarthFromTouch);
  skipBtn?.addEventListener("click", () => revealSite(true));

  const onKeyDown = (event) => {
    if (event.key === "Escape" && running) revealSite(true);
  };
  document.addEventListener("keydown", onKeyDown);

  intro.addEventListener("pointermove", onPointerMove, { passive: true });
  intro.addEventListener("mouseleave", onMouseLeave);

  rafId = requestAnimationFrame(animate);
})();
