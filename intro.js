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
  const finePointerQuery = window.matchMedia("(any-pointer: fine)");
  const isFinePointer = () => finePointerQuery.matches;

  const BH_TILT_DEG = -20;
  const BH_TILT_RAD = (BH_TILT_DEG * Math.PI) / 180;
  const COS_BH = Math.cos(BH_TILT_RAD);
  const SIN_BH = Math.sin(BH_TILT_RAD);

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
  let horizonRadius = 48;
  let diskWidth = 0;
  let diskHeight = 0;
  let diskHorizonRadius = 52;
  let lensHasContent = false;
  let diskHasContent = false;
  let isTouchMode = !isFinePointer();
  let activeFlybys = 0;

  let sequenceStart = 0;
  let collapseStart = 0;
  let impactStart = 0;
  let pillarStart = 0;
  let explodeStart = 0;
  const COLLAPSE_DURATION = 1.28;
  const IMPACT_DURATION = 175;
  let impactCanvas = null;
  let impactCtx = null;
  let impactHasContent = false;
  let lensStrength = 0;
  let pillarStrength = 0;
  let pillarSpinAngle = 0;
  let vortexStrength = 0;
  let waveStrength = 0;
  let gridWarpTime = 0;
  let gwPhase = 0;

  if (intro) {
    impactCanvas = document.createElement("canvas");
    impactCanvas.id = "bh-impact-frame";
    impactCanvas.setAttribute("aria-hidden", "true");
    impactCanvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:25;pointer-events:none;";
    intro.appendChild(impactCanvas);
    impactCtx = impactCanvas.getContext("2d", { alpha: true });
  }

  // Seamless intro SFX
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

  // Offscreen glow sprites & static disk bands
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

  const spriteCool = makeGlowSprite("rgba(255,255,255,0.96)", "rgba(130,210,255,0.48)");
  const spriteGold = makeGlowSprite("rgba(255,252,240,0.96)", "rgba(232,185,79,0.52)");
  const spriteCaustic = makeGlowSprite("rgba(255,255,255,0.92)", "rgba(243,215,146,0.4)");

  // Doppler beaming LUT (blue-white approaching limb → ivory → JWST gold → copper receding limb)
  const DOPPLER_RGB = Array.from({ length: 32 }, (_, i) => {
    const t = i / 31;
    let r, g, b;
    if (t < 0.44) {
      const k = t / 0.44;
      r = Math.round(156 + 99 * k);
      g = Math.round(218 + 32 * k);
      b = Math.round(255 - 18 * k);
    } else {
      const k = (t - 0.44) / 0.56;
      r = Math.round(255 - 20 * k);
      g = Math.round(248 - 122 * k);
      b = Math.round(228 - 178 * k);
    }
    return `${r},${g},${b}`;
  });

  function dopplerColor(xNorm, alpha) {
    const t = Math.max(0, Math.min(1, (xNorm + 1) * 0.5));
    const idx = Math.round(t * 31);
    const a = Math.max(0, Math.min(1, alpha));
    return `rgba(${DOPPLER_RGB[idx]},${a.toFixed(3)})`;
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
    ctx.rotate(BH_TILT_RAD);
    ctx.globalCompositeOperation = "screen";

    // Dual-tone relativistic Doppler corona (amplified radiant bloom)
    const leftGlow = ctx.createRadialGradient(-R * 1.32, 0, R * 0.08, -R * 1.05, 0, R * 4.4);
    leftGlow.addColorStop(0, "rgba(214,242,255,0.58)");
    leftGlow.addColorStop(0.32, "rgba(130,198,255,0.34)");
    leftGlow.addColorStop(0.62, "rgba(86,158,255,0.14)");
    leftGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = leftGlow;
    ctx.beginPath();
    ctx.ellipse(-R * 0.92, 0, R * 4.65, R * 2.45, 0, 0, Math.PI * 2);
    ctx.fill();

    const rightGlow = ctx.createRadialGradient(R * 1.24, 0, R * 0.08, R * 1.05, 0, R * 4.45);
    rightGlow.addColorStop(0, "rgba(255,220,136,0.56)");
    rightGlow.addColorStop(0.34, "rgba(232,178,76,0.32)");
    rightGlow.addColorStop(0.64, "rgba(208,108,42,0.13)");
    rightGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rightGlow;
    ctx.beginPath();
    ctx.ellipse(R * 0.92, 0, R * 4.65, R * 2.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hot ivory inner disk radiance anchoring both limbs
    const coreGlow = ctx.createRadialGradient(0, 0, R * 0.85, 0, 0, R * 3.1);
    coreGlow.addColorStop(0, "rgba(255,252,242,0.62)");
    coreGlow.addColorStop(0.38, "rgba(255,232,176,0.28)");
    coreGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 3.3, R * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lensed far-side upper & lower Gargantua arches (tilted cleanly by -20°)
    const topHaloGrad = ctx.createLinearGradient(-R * 2.2, 0, R * 2.2, 0);
    topHaloGrad.addColorStop(0, "rgba(182,230,255,0.74)");
    topHaloGrad.addColorStop(0.36, "rgba(255,253,246,1)");
    topHaloGrad.addColorStop(0.70, "rgba(246,204,112,0.78)");
    topHaloGrad.addColorStop(1, "rgba(218,112,52,0.32)");
    ctx.strokeStyle = topHaloGrad;
    ctx.lineCap = "round";

    ctx.globalAlpha = 0.44;
    ctx.lineWidth = Math.max(20, R * 0.56);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.06, R * 1.56, R * 1.48, 0, -Math.PI + 0.07, -0.07);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.lineWidth = Math.max(6, R * 0.21);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.06, R * 1.56, R * 1.48, 0, -Math.PI + 0.07, -0.07);
    ctx.stroke();

    ctx.globalAlpha = 0.96;
    ctx.strokeStyle = "rgba(255,254,248,0.94)";
    ctx.lineWidth = Math.max(2.2, R * 0.065);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.04, R * 1.32, R * 1.24, 0, -Math.PI + 0.12, -0.12);
    ctx.stroke();

    // Lower lensed arch under shadow
    ctx.strokeStyle = topHaloGrad;
    ctx.globalAlpha = 0.32;
    ctx.lineWidth = Math.max(16, R * 0.42);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.06, R * 1.46, R * 1.34, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();

    ctx.globalAlpha = 0.76;
    ctx.lineWidth = Math.max(4, R * 0.14);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.06, R * 1.46, R * 1.34, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();
    ctx.restore();

    // Front equatorial band with Doppler taper (tilted -20°)
    if (!diskFrontCanvas) diskFrontCanvas = document.createElement("canvas");
    diskFrontCanvas.width = Math.round(diskWidth * diskDpr);
    diskFrontCanvas.height = Math.round(diskHeight * diskDpr);
    const fctx = diskFrontCanvas.getContext("2d");
    fctx.setTransform(diskDpr, 0, 0, diskDpr, 0, 0);
    fctx.clearRect(0, 0, diskWidth, diskHeight);
    fctx.save();
    fctx.translate(cx, cy);
    fctx.rotate(BH_TILT_RAD);
    fctx.globalCompositeOperation = "screen";
    fctx.lineCap = "butt";

    const frontGrad = fctx.createLinearGradient(-R * 3.85, 0, R * 3.85, 0);
    frontGrad.addColorStop(0, "rgba(130,210,255,0)");
    frontGrad.addColorStop(0.14, "rgba(196,236,255,0.88)");
    frontGrad.addColorStop(0.41, "rgba(255,254,250,1)");
    frontGrad.addColorStop(0.68, "rgba(248,206,112,0.92)");
    frontGrad.addColorStop(0.88, "rgba(218,112,52,0.48)");
    frontGrad.addColorStop(1, "rgba(150,35,20,0)");
    fctx.strokeStyle = frontGrad;

    // Broad atmospheric bloom ribbon across the front disk
    fctx.globalAlpha = 0.50;
    fctx.lineWidth = Math.max(26, R * 0.68);
    fctx.beginPath();
    fctx.ellipse(0, 0, R * 3.16, R * 3.16 * 0.22, 0, 0.02, Math.PI - 0.02);
    fctx.stroke();

    // Vivid mid-plane plasma band
    fctx.globalAlpha = 0.98;
    fctx.lineWidth = Math.max(8, R * 0.24);
    fctx.beginPath();
    fctx.ellipse(0, 0, R * 2.98, R * 2.98 * 0.22, 0, 0.02, Math.PI - 0.02);
    fctx.stroke();

    // Secondary bright inner plasma band
    fctx.globalAlpha = 0.88;
    fctx.strokeStyle = "rgba(255,248,232,0.92)";
    fctx.lineWidth = Math.max(3.6, R * 0.12);
    fctx.beginPath();
    fctx.ellipse(0, 0, R * 2.48, R * 2.48 * 0.22, 0, 0.04, Math.PI - 0.04);
    fctx.stroke();

    // Razor-bright incandescent inner lip
    fctx.globalAlpha = 1;
    fctx.strokeStyle = "rgba(255,254,248,0.98)";
    fctx.lineWidth = Math.max(2.6, R * 0.095);
    fctx.beginPath();
    fctx.ellipse(0, 0, R * 2.02, R * 2.02 * 0.22, 0, 0.05, Math.PI - 0.05);
    fctx.stroke();

    fctx.restore();
  }

  function resizeLensingCanvas() {
    if (!lensCanvas) return;
    lensWidth = window.innerWidth;
    lensHeight = window.innerHeight;
    lensDpr = lowSpec ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    diskDpr = lowSpec ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    lensCanvas.width = Math.round(lensWidth * lensDpr);
    lensCanvas.height = Math.round(lensHeight * lensDpr);
    lensCanvas.style.width = `${lensWidth}px`;
    lensCanvas.style.height = `${lensHeight}px`;
    lensContext?.setTransform(lensDpr, 0, 0, lensDpr, 0, 0);
    lensHasContent = false;
    horizonRadius = blackHoleHorizon?.offsetWidth
      ? blackHoleHorizon.offsetWidth / 2
      : Math.min(122, Math.max(84, lensWidth * 0.106)) / 2;

    if (impactCanvas && impactCtx) {
      impactCanvas.width = Math.round(lensWidth * lensDpr);
      impactCanvas.height = Math.round(lensHeight * lensDpr);
      impactCtx.setTransform(lensDpr, 0, 0, lensDpr, 0, 0);
      impactHasContent = false;
    }

    if (diskCanvas && diskContext && blackHoleCore) {
      const cw = Math.max(1, blackHoleCore.offsetWidth || 680);
      const ch = Math.max(1, blackHoleCore.offsetHeight || 460);
      diskWidth = cw;
      diskHeight = ch;
      diskCanvas.width = Math.round(cw * diskDpr);
      diskCanvas.height = Math.round(ch * diskDpr);
      diskContext.setTransform(diskDpr, 0, 0, diskDpr, 0, 0);
      diskHorizonRadius = Math.max(40, (blackHoleHorizon?.offsetWidth ?? 104) / 2);
      diskHasContent = false;
      buildDiskBase();
    }
  }

  // Deep-field starlight catalog + background galaxies for authentic gravitational lensing
  const spectralColors = [
    { hex: "#9ecbff", rgb: "158,203,255" }, // O/B blue giant
    { hex: "#d8ebff", rgb: "216,235,255" }, // A white-blue
    { hex: "#fffdf6", rgb: "255,253,246" }, // F white
    { hex: "#fff0cb", rgb: "255,240,203" }, // G yellow-white
    { hex: "#f6c987", rgb: "246,201,135" }, // K amber
    { hex: "#f2a684", rgb: "242,166,132" }  // M warm copper
  ];

  const starCount = lowSpec ? 180 : 340;
  const lensStars = Array.from({ length: starCount }, (_, i) => {
    const inBand = i < Math.floor(starCount * 0.62);
    // Concentrate a dense drifting Milky-Way band behind the tilted black hole so star warping & twin arcs shine
    const bandU = (Math.random() - 0.5) * 1.1;
    const bandV = (Math.random() - 0.5) * (i % 4 === 0 ? 0.22 : 0.38);
    const bx = 0.5 + bandU * Math.cos(BH_TILT_RAD - 0.08) - bandV * Math.sin(BH_TILT_RAD - 0.08);
    const by = 0.5 + bandU * Math.sin(BH_TILT_RAD - 0.08) + bandV * Math.cos(BH_TILT_RAD - 0.08);
    const col = spectralColors[i % spectralColors.length];
    const isBright = i % 9 === 0;
    return {
      x: inBand ? ((bx % 1) + 1) % 1 : Math.random(),
      y: inBand ? ((by % 1) + 1) % 1 : Math.random(),
      vx: inBand ? 0.00055 + Math.random() * 0.00042 : 0.00022 + Math.random() * 0.00026,
      vy: (Math.random() - 0.5) * 0.00018,
      radius: isBright ? 2.25 : 0.72 + Math.random() * 1.25,
      alpha: isBright ? 0.96 : 0.48 + Math.random() * 0.46,
      rgb: col.rgb,
      bright: isBright,
      phase: Math.random() * Math.PI * 2
    };
  });

  // True 360° circular polar star disk (extends past all 4 screen corners) so rotating collapse NEVER shows a rectangle!
  const vortexStarCount = lowSpec ? 260 : 520;
  const vortexStars = Array.from({ length: vortexStarCount }, (_, i) => {
    const rNorm = Math.sqrt(Math.random());
    const col = spectralColors[i % spectralColors.length];
    const isBright = i % 11 === 0;
    return {
      rNorm,
      angle: Math.random() * Math.PI * 2,
      drift: (0.006 + Math.random() * 0.008) * (1.25 - rNorm * 0.55),
      turns: 1.25 + (1 - rNorm) * 0.65 + ((i % 5) - 2) * 0.04,
      lag: rNorm * 0.16 + ((i * 29) % 13) * 0.008,
      radius: isBright ? 2.25 : 0.75 + Math.random() * 1.25,
      alpha: isBright ? 0.96 : 0.48 + Math.random() * 0.46,
      rgb: col.rgb,
      bright: isBright,
      phase: Math.random() * Math.PI * 2
    };
  });

  // Distant deep-field galaxies that sweep behind the singularity and warp into sweeping Einstein arcs
  const bgGalaxies = [
    { x: 0.41, y: 0.46, vx: 0.00175, vy: 0.00022, size: 15, rgb: "152,212,255", alpha: 0.80 },
    { x: 0.57, y: 0.53, vx: -0.00145, vy: -0.00018, size: 13, rgb: "255,214,148", alpha: 0.76 },
    { x: 0.48, y: 0.43, vx: 0.00110, vy: 0.00038, size: 12, rgb: "212,194,255", alpha: 0.68 },
    { x: 0.62, y: 0.45, vx: -0.00155, vy: 0.00020, size: 14, rgb: "255,238,196", alpha: 0.72 },
    { x: 0.34, y: 0.56, vx: 0.00135, vy: -0.00024, size: 11, rgb: "136,226,255", alpha: 0.66 },
    { x: 0.52, y: 0.58, vx: -0.00120, vy: -0.00032, size: 10, rgb: "255,198,176", alpha: 0.64 },
    { x: 0.44, y: 0.52, vx: 0.00150, vy: -0.00014, size: 13, rgb: "238,244,255", alpha: 0.74 },
    { x: 0.59, y: 0.39, vx: -0.00130, vy: 0.00030, size: 11, rgb: "178,208,255", alpha: 0.62 }
  ];

  // Differential Keplerian plasma filaments
  const filamentCount = lowSpec ? 12 : 18;
  const diskFilaments = Array.from({ length: filamentCount }, (_, i) => {
    const ringT = i / filamentCount;
    return {
      radiusNorm: 1.18 + ringT * 2.75,
      angle: Math.random() * Math.PI * 2,
      arcSpan: 0.68 + Math.random() * 1.1,
      speed: (2.35 / Math.pow(1.16 + ringT * 2.2, 1.32)) * (0.9 + Math.random() * 0.2),
      thickness: 1.35 + (1 - ringT) * 2.6,
      alpha: 0.34 + (1 - ringT * 0.58) * 0.48,
      isHot: i % 3 === 0
    };
  });

  const haloCount = lowSpec ? 7 : 11;
  const haloFilaments = Array.from({ length: haloCount }, (_, i) => {
    const t = i / haloCount;
    return {
      radiusNorm: 1.12 + t * 0.58,
      angle: Math.random() * Math.PI * 2,
      arcSpan: 0.85 + Math.random() * 1.1,
      speed: (1.45 / Math.pow(1.1 + t * 0.7, 1.25)) * (i % 2 === 0 ? 1 : -0.82),
      thickness: 1.25 + (1 - t) * 1.9,
      alpha: 0.32 + (1 - t * 0.48) * 0.44,
      isUpper: i % 2 === 0
    };
  });

  const emberCount = lowSpec ? 18 : 30;
  const infallingEmbers = Array.from({ length: emberCount }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: 1.45 + Math.random() * 4.0,
    speed: 0.56 + Math.random() * 0.8,
    infall: 0.24 + Math.random() * 0.38,
    size: 0.9 + Math.random() * 1.8,
    hue: Math.random() < 0.46 ? "cool" : "warm",
    alpha: 0.38 + Math.random() * 0.5
  }));

  const jetCount = lowSpec ? 10 : 18;
  const jetKnots = Array.from({ length: jetCount }, (_, i) => ({
    dir: i % 2 === 0 ? -1 : 1,
    progress: i / jetCount,
    speed: 0.72 + (i % 4) * 0.14,
    offsetX: (Math.random() - 0.5) * 14,
    size: 12 + (i % 3) * 5,
    phase: i * 1.18
  }));

  const jetStreakCount = lowSpec ? 16 : 30;
  const jetStreaks = Array.from({ length: jetStreakCount }, (_, i) => ({
    dir: i % 2 === 0 ? -1 : 1,
    progress: Math.random(),
    speed: 1.05 + Math.random() * 0.85,
    lane: (Math.random() - 0.5) * 2,
    len: 18 + Math.random() * 34,
    width: 1.0 + Math.random() * 1.4,
    alpha: 0.35 + Math.random() * 0.5
  }));

  let nextSkyFlybyAt = performance.now() + 700;
  function spawnSkyFlyby(now) {
    if (!introStarfield || now < nextSkyFlybyAt || sequenceStart > 0) return;
    if (activeFlybys >= (lowSpec ? 2 : 3)) {
      nextSkyFlybyAt = now + 450;
      return;
    }
    const isComet = Math.random() < 0.32;
    const direction = Math.random() < 0.5 ? 1 : -1;
    const startX = direction > 0
      ? Math.random() * lensWidth * 0.55 - 90
      : lensWidth * (0.45 + Math.random() * 0.55);
    const startY = Math.random() * lensHeight * 0.82;
    const travelX = direction * lensWidth * (0.55 + Math.random() * 0.4);
    const travelY = (Math.random() - 0.5) * lensHeight * 0.58;
    const angle = (Math.atan2(travelY, travelX) * 180) / Math.PI;
    const duration = isComet ? 1700 + Math.random() * 700 : 1450 + Math.random() * 1250;
    const flyby = document.createElement("span");

    activeFlybys += 1;
    flyby.className = `intro-flyby${isComet ? " intro-flyby-comet" : ""}`;
    flyby.style.left = `${startX}px`;
    flyby.style.top = `${startY}px`;
    flyby.style.setProperty("--flyby-angle", `${angle}deg`);
    flyby.style.setProperty("--travel-x", `${travelX}px`);
    flyby.style.setProperty("--travel-y", `${travelY}px`);
    flyby.style.setProperty("--flyby-length", `${isComet ? 115 + Math.random() * 75 : 58 + Math.random() * 62}px`);
    flyby.style.setProperty("--flyby-duration", `${duration}ms`);
    flyby.addEventListener("animationend", () => {
      activeFlybys = Math.max(0, activeFlybys - 1);
      flyby.remove();
    }, { once: true });
    introStarfield.append(flyby);

    nextSkyFlybyAt = now + (isComet ? 3200 + Math.random() * 1700 : 1550 + Math.random() * 1250);
  }

  const easeOutCubic = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  const easeInOutCubic = (t) => {
    const x = Math.max(0, Math.min(1, t));
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };

  // Phase 1: Twin converging beams wrapping clockwise around the tilted horizon
  function drawYinYangConvergence(ctx, elapsed, cx, cy) {
    if (elapsed <= 0 || elapsed > 2.65) return;

    const R = horizonRadius;
    const beamInT = easeOutCubic(elapsed / 0.56);
    const wrapT = easeInOutCubic((elapsed - 0.46) / 0.98);
    const reelT = easeInOutCubic((elapsed - 1.12) / 0.82);
    const fadeOut = 1 - easeInOutCubic((elapsed - 1.98) / 0.62);
    if (fadeOut <= 0.01) return;

    const halfW = lensWidth * 0.58;
    const leftStopX = -R;
    const rightStopX = R;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(BH_TILT_RAD);

    if (wrapT > 0.15) {
      const coreAlpha = easeOutCubic((wrapT - 0.15) / 0.75) * fadeOut;
      ctx.fillStyle = `rgba(0,0,0,${(coreAlpha * 0.96).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.99, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const drawRail = (sign, primaryRgb, glowRgb) => {
      const stopX = sign < 0 ? leftStopX : rightStopX;
      const edgeX = sign * halfW;
      const tipX = edgeX + (stopX - edgeX) * beamInT;
      const outerX = edgeX + (stopX - edgeX) * reelT;
      if (Math.abs(tipX - outerX) < 1.5) return;

      const railAlpha = fadeOut * (1 - reelT * 0.22);
      const grad = ctx.createLinearGradient(outerX, 0, tipX, 0);
      grad.addColorStop(0, `rgba(${primaryRgb},0)`);
      grad.addColorStop(0.28, `rgba(${primaryRgb},${(0.72 * railAlpha).toFixed(2)})`);
      grad.addColorStop(1, `rgba(255,255,255,${(0.96 * railAlpha).toFixed(2)})`);

      ctx.strokeStyle = `rgba(${glowRgb},${(0.32 * railAlpha).toFixed(2)})`;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(outerX, 0);
      ctx.lineTo(tipX, 0);
      ctx.stroke();

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(outerX, 0);
      ctx.lineTo(tipX, 0);
      ctx.stroke();
    };

    drawRail(-1, "196,232,255", "110,196,255");
    drawRail(1, "255,236,192", "232,185,79");

    if (wrapT > 0.005) {
      const span = wrapT * (Math.PI * 1.06);
      const arcAlpha = Math.min(1, wrapT * 2.2) * fadeOut;

      const drawWrapArc = (startAngle, endAngle, primaryRgb, glowRgb) => {
        ctx.strokeStyle = `rgba(${glowRgb},${(0.34 * arcAlpha).toFixed(2)})`;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(0, 0, R, startAngle, endAngle, false);
        ctx.stroke();

        ctx.strokeStyle = `rgba(${primaryRgb},${(0.95 * arcAlpha).toFixed(2)})`;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.arc(0, 0, R, startAngle, endAngle, false);
        ctx.stroke();

        if (wrapT < 0.96) {
          const hx = Math.cos(endAngle) * R;
          const hy = Math.sin(endAngle) * R;
          const beadSize = 20 * (1 - reelT * 0.4);
          ctx.globalAlpha = arcAlpha * 0.9;
          ctx.drawImage(startAngle > 1 ? spriteCool : spriteGold, hx - beadSize / 2, hy - beadSize / 2, beadSize, beadSize);
          ctx.globalAlpha = 1;
        }
      };

      drawWrapArc(Math.PI, Math.PI + span, "222,244,255", "110,196,255");
      drawWrapArc(0, span, "255,244,218", "232,185,79");

      if (wrapT > 0.35) {
        const wispFade = easeOutCubic((wrapT - 0.35) / 0.6) * fadeOut;
        const wispCount = lowSpec ? 10 : 14;
        const spinOffset = elapsed * 1.35;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < wispCount; i++) {
          const baseA = (i / wispCount) * Math.PI * 2 + spinOffset;
          const rStart = R * 1.02;
          const rEnd = R * (1.24 + 0.1 * Math.sin(i * 2.3 + elapsed * 3));
          const aCtrl = baseA + 0.18;
          const aTip = baseA + 0.36;
          ctx.strokeStyle = i % 2 === 0
            ? `rgba(176,226,255,${(0.55 * wispFade).toFixed(2)})`
            : `rgba(243,215,146,${(0.55 * wispFade).toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(Math.cos(baseA) * rStart, Math.sin(baseA) * rStart);
          ctx.quadraticCurveTo(
            Math.cos(aCtrl) * (rStart + (rEnd - rStart) * 0.55),
            Math.sin(aCtrl) * (rStart + (rEnd - rStart) * 0.55),
            Math.cos(aTip) * rEnd,
            Math.sin(aTip) * rEnd
          );
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  function strokeSmoothQuadWave(ctx, cx, cy, baseR, strain, phaseAngle, strokeStyle, lineWidth) {
    const segs = 96;
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const theta = (s / segs) * Math.PI * 2;
      const quad = 1 + strain * Math.cos(theta * 2 - phaseAngle);
      const rx = baseR * 1.08 * quad;
      const ry = (baseR * 0.92) / quad;
      const lx = Math.cos(theta) * rx;
      const ly = Math.sin(theta) * ry;
      const x = cx + lx * COS_BH - ly * SIN_BH;
      const y = cy + lx * SIN_BH + ly * COS_BH;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  // Phase 2: Lense-Thirring Frame-Dragged Spacetime Grid + Gravitational Waves
  function drawGravitationalWaves(ctx, cx, cy, strength, dt, now) {
    if (strength <= 0.01) return;
    gwPhase = (gwPhase + dt * (0.34 + pillarStrength * 0.22)) % 1;
    gridWarpTime += dt * (1.85 + pillarStrength * 1.05);

    const maxR = Math.hypot(lensWidth, lensHeight) * 0.56;
    const minR = horizonRadius * 1.12;
    const waveCount = lowSpec ? 3 : 5;

    ctx.save();
    const gridSpacing = lowSpec ? 74 : 58;
    const halfCols = Math.ceil(lensWidth / gridSpacing / 2) + 2;
    const halfRows = Math.ceil(lensHeight / gridSpacing / 2) + 2;
    const explodeFade = explodeStart > 0 ? Math.max(0, 1 - (now - explodeStart) / 1400) : 1;
    ctx.strokeStyle = `rgba(222,198,142,${(0.125 * strength * explodeFade).toFixed(3)})`;
    ctx.lineWidth = 1.05;

    // Warp point with stronger Schwarzschild radial pull + Lense-Thirring frame-dragging swirl along -20° spin axis
    const warpPoint = (wx, wy) => {
      const dx = wx - cx;
      const dy = wy - cy;
      const d = Math.hypot(dx, dy) + 1;
      const rNorm = d / Math.max(horizonRadius, 1);
      const pull = (horizonRadius * horizonRadius * 2.55) / (d + horizonRadius * 1.05);
      const wave = Math.sin(d * 0.036 - gridWarpTime * 3.3) * Math.exp(-d / (maxR * 0.78)) * 12.0 * strength;
      const disp = wave - pull * 0.72;
      const dragAngle = (0.88 * strength) / (1 + rNorm * rNorm * 0.36);
      const baseAngle = Math.atan2(dy, dx) + dragAngle;
      const newR = Math.max(horizonRadius * 0.94, d + disp);
      return [cx + Math.cos(baseAngle) * newR, cy + Math.sin(baseAngle) * newR];
    };

    const stepPx = lowSpec ? 34 : 22;
    if (explodeFade > 0.02) {
      ctx.beginPath();
      for (let r = -halfRows; r <= halfRows; r++) {
        const y0 = cy + r * gridSpacing;
        let first = true;
        for (let x = -40; x <= lensWidth + 40; x += stepPx) {
          const [px, py] = warpPoint(x, y0);
          if (first) { ctx.moveTo(px, py); first = false; }
          else ctx.lineTo(px, py);
        }
      }
      for (let c = -halfCols; c <= halfCols; c++) {
        const x0 = cx + c * gridSpacing;
        let first = true;
        for (let y = -40; y <= lensHeight + 40; y += stepPx) {
          const [px, py] = warpPoint(x0, y);
          if (first) { ctx.moveTo(px, py); first = false; }
          else ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < waveCount; i++) {
      const p = (gwPhase + i / waveCount) % 1;
      const easeR = minR + (maxR - minR) * Math.pow(p, 0.88);
      const env = Math.sin(p * Math.PI);
      const alpha = env * env * (0.22 + pillarStrength * 0.14) * strength * explodeFade;
      if (alpha < 0.01) continue;
      const strain = 0.075 * (1 - p * 0.45);
      const rgb = i % 2 === 0 ? "232,196,118" : "148,210,255";
      strokeSmoothQuadWave(ctx, cx, cy, easeR, strain, gridWarpTime * 1.5, `rgba(${rgb},${(alpha * 0.42).toFixed(3)})`, 5.5);
      strokeSmoothQuadWave(ctx, cx, cy, easeR, strain, gridWarpTime * 1.5, `rgba(${rgb},${alpha.toFixed(3)})`, 1.4);
    }

    if (explodeStart > 0) {
      const expSec = (now - explodeStart) / 1000;
      const burstMaxR = Math.hypot(lensWidth, lensHeight) * 0.72;
      for (let k = 0; k < 4; k++) {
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

  // Real-like Schwarzschild + Kerr-inspired Gravitational Lensing of Stars, Galaxies & Chromatic Einstein Rings
  function drawGravitationalLensing(ctx, cx, cy, strength, dt, now = 0) {
    if (strength <= 0.015) return;

    const R = horizonRadius;
    const thetaE = Math.max(R * 1.92, Math.min(lensWidth, lensHeight) * 0.185);
    const eSq4 = 4 * thetaE * thetaE;
    const tSec = now * 0.001;

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";

    // Chromatic Einstein ring caustic dispersion (warm amber inner rim -> cool sapphire outer rim)
    const ringGlow = ctx.createRadialGradient(cx, cy, thetaE * 0.78, cx, cy, thetaE * 1.32);
    ringGlow.addColorStop(0, "rgba(0,0,0,0)");
    ringGlow.addColorStop(0.32, `rgba(255,212,132,${(0.14 * strength).toFixed(3)})`);
    ringGlow.addColorStop(0.50, `rgba(255,248,232,${(0.20 * strength).toFixed(3)})`);
    ringGlow.addColorStop(0.68, `rgba(138,204,255,${(0.16 * strength).toFixed(3)})`);
    ringGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ringGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, thetaE * 1.32, 0, Math.PI * 2);
    ctx.fill();

    // Tilted primary & secondary Einstein caustic hairline rings + micro-caustic glints
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(BH_TILT_RAD);
    const ringBreath = 1 + Math.sin(tSec * 1.4) * 0.014;
    const primaryE = thetaE * ringBreath;

    // Outer chromatic blue-cyan Einstein arc shimmer
    ctx.strokeStyle = `rgba(136,204,255,${(0.28 * strength).toFixed(3)})`;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, primaryE * 1.015, primaryE * 0.992, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Razor-crisp warm-white primary Einstein ring
    ctx.strokeStyle = `rgba(255,246,220,${(0.52 * strength).toFixed(3)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, primaryE, primaryE * 0.985, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner counter-imaged gold caustic ring
    ctx.strokeStyle = `rgba(248,208,124,${(0.26 * strength).toFixed(3)})`;
    ctx.lineWidth = 1.1;
    ctx.setLineDash([18, 14, 42, 18]);
    ctx.lineDashOffset = -tSec * 14;
    ctx.beginPath();
    ctx.ellipse(0, 0, primaryE * 0.89, primaryE * 0.875, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Rotating gravitational caustic flares right on the Einstein sphere
    const glintCount = lowSpec ? 3 : 4;
    for (let k = 0; k < glintCount; k++) {
      const a = tSec * (k % 2 === 0 ? 0.28 : -0.22) + (k / glintCount) * Math.PI * 2;
      const gx = Math.cos(a) * primaryE;
      const gy = Math.sin(a) * primaryE * 0.985;
      const gs = R * (0.48 + 0.14 * Math.sin(tSec * 2.1 + k * 1.9));
      ctx.globalAlpha = strength * 0.56;
      ctx.drawImage(k % 2 === 0 ? spriteCaustic : spriteCool, gx - gs / 2, gy - gs / 2, gs, gs);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // 1) Distant background galaxies warped into dramatic multi-layered Einstein arcs & bright inverted counter-images
    for (let i = 0; i < bgGalaxies.length; i++) {
      const g = bgGalaxies[i];
      g.x = ((g.x + g.vx * dt * 16) % 1 + 1) % 1;
      g.y = ((g.y + g.vy * dt * 16) % 1 + 1) % 1;

      const dx = g.x * lensWidth - cx;
      const dy = g.y * lensHeight - cy;
      const beta = Math.max(1.4, Math.hypot(dx, dy));
      const baseAngle = Math.atan2(dy, dx);
      // Kerr-like Doppler brightening + slight tangential frame-drag twist along the -20° prograde side
      const relCos = Math.cos(baseAngle - BH_TILT_RAD);
      const kerrBoost = 1 - relCos * 0.22;
      const frameDrag = (0.28 * strength) / (1 + (beta / thetaE) * (beta / thetaE) * 1.2);
      const lensedAngle = baseAngle + frameDrag;
      const root = Math.sqrt(beta * beta + eSq4);

      const thetaPlus = (beta + root) * 0.5;
      const imgR = beta + (thetaPlus - beta) * strength;
      const stretch = Math.min(1.65, (thetaE / Math.max(beta, R * 0.34)) * 0.42 * strength);
      const halfArc = Math.max(0.08, stretch);
      const magBoost = Math.min(3.1, 1 + (thetaE * thetaE * 1.35) / (beta * beta + thetaE * thetaE * 0.36));
      const alpha = Math.min(0.96, g.alpha * strength * kerrBoost * (0.62 + 0.38 * magBoost));

      if (imgR > R * 1.03) {
        // Soft chromatic outer halo arc
        ctx.strokeStyle = `rgba(${g.rgb},${(alpha * 0.36).toFixed(3)})`;
        ctx.lineWidth = g.size * 1.45;
        ctx.beginPath();
        ctx.arc(cx, cy, imgR, lensedAngle - halfArc, lensedAngle + halfArc);
        ctx.stroke();

        // Vivid mid-body sheared galaxy arc
        ctx.strokeStyle = `rgba(${g.rgb},${(alpha * 0.72).toFixed(3)})`;
        ctx.lineWidth = g.size * 0.54;
        ctx.beginPath();
        ctx.arc(cx, cy, imgR, lensedAngle - halfArc * 0.86, lensedAngle + halfArc * 0.86);
        ctx.stroke();

        // Hot ivory lensed galactic nucleus filament
        ctx.strokeStyle = `rgba(255,252,244,${(alpha * 0.84).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.4, g.size * 0.16);
        ctx.beginPath();
        ctx.arc(cx, cy, imgR, lensedAngle - halfArc * 0.52, lensedAngle + halfArc * 0.52);
        ctx.stroke();
      }

      // Secondary inverted counter-image arcing gracefully on the opposite side
      if (beta < thetaE * 2.95) {
        const thetaMinus = Math.abs((beta - root) * 0.5);
        if (thetaMinus > R * 1.01) {
          const oppAngle = lensedAngle + Math.PI;
          const oppArc = Math.max(0.06, Math.min(1.18, halfArc * 0.84));
          const fade = Math.max(0, 1 - beta / (thetaE * 2.95));
          ctx.strokeStyle = `rgba(${g.rgb},${(alpha * fade * 0.62).toFixed(3)})`;
          ctx.lineWidth = g.size * 0.52;
          ctx.beginPath();
          ctx.arc(cx, cy, thetaMinus, oppAngle - oppArc, oppAngle + oppArc);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255,250,240,${(alpha * fade * 0.52).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.1, g.size * 0.15);
          ctx.beginPath();
          ctx.arc(cx, cy, thetaMinus, oppAngle - oppArc * 0.65, oppAngle + oppArc * 0.65);
          ctx.stroke();
        }
      }
    }

    // 2) Dense spectral starfield with bold tangential Einstein arcs, diamond-ring peak flashes & twin ghost images
    for (let i = 0; i < lensStars.length; i++) {
      const s = lensStars[i];
      s.x = ((s.x + s.vx * dt * 28) % 1 + 1) % 1;
      s.y = ((s.y + s.vy * dt * 28) % 1 + 1) % 1;

      const dx = s.x * lensWidth - cx;
      const dy = s.y * lensHeight - cy;
      const beta = Math.max(1.0, Math.hypot(dx, dy));
      const baseAngle = Math.atan2(dy, dx);
      const relCos = Math.cos(baseAngle - BH_TILT_RAD);
      const kerrBoost = 1 - relCos * 0.18;
      const frameDrag = (0.24 * strength) / (1 + (beta / thetaE) * (beta / thetaE) * 1.45);
      const lensedAngle = baseAngle + frameDrag;
      const root = Math.sqrt(beta * beta + eSq4);

      const thetaPlus = (beta + root) * 0.5;
      const imgR = beta + (thetaPlus - beta) * strength;
      const proximity = thetaE / Math.max(beta, R * 0.28);
      const arcSpan = Math.min(1.48, Math.pow(proximity, 1.48) * 0.135 * strength);
      const mag = Math.min(2.4, 1 + 0.52 * proximity * proximity);
      const twinkle = 0.88 + 0.12 * Math.sin(tSec * 2.6 + s.phase);
      const starAlpha = Math.min(1, s.alpha * strength * twinkle * kerrBoost * (0.68 + 0.32 * mag));

      if (imgR > R * 1.02) {
        if (arcSpan > 0.02) {
          const lw = Math.max(1.05, s.radius * 1.25);
          // Chromatic dispersion aura on strongly-sheared or bright stars
          if (s.bright || arcSpan > 0.10) {
            ctx.strokeStyle = `rgba(${s.rgb},${(starAlpha * 0.38).toFixed(3)})`;
            ctx.lineWidth = lw * 3.8;
            ctx.beginPath();
            ctx.arc(cx, cy, imgR, lensedAngle - arcSpan, lensedAngle + arcSpan);
            ctx.stroke();

            // Subtle blue-white outer chromatic fringe on long arcs
            if (arcSpan > 0.26) {
              ctx.strokeStyle = `rgba(176,226,255,${(starAlpha * 0.34).toFixed(3)})`;
              ctx.lineWidth = lw * 1.1;
              ctx.beginPath();
              ctx.arc(cx, cy, imgR + 2.2, lensedAngle - arcSpan * 0.92, lensedAngle + arcSpan * 0.92);
              ctx.stroke();
            }
          }
          // Crisp starlight Einstein arc core
          ctx.strokeStyle = `rgba(${s.rgb},${starAlpha.toFixed(3)})`;
          ctx.lineWidth = lw;
          ctx.beginPath();
          ctx.arc(cx, cy, imgR, lensedAngle - arcSpan, lensedAngle + arcSpan);
          ctx.stroke();

          // Diamond-ring peak caustic flash when a bright star aligns near the optical axis
          if (beta < thetaE * 0.52 && (s.bright || i % 3 === 0)) {
            const flash = (1 - beta / (thetaE * 0.52)) * strength;
            const px = cx + Math.cos(lensedAngle) * imgR;
            const py = cy + Math.sin(lensedAngle) * imgR;
            const fs = Math.min(28, 10 + flash * 18);
            ctx.globalAlpha = Math.min(0.92, flash * 0.85);
            ctx.drawImage(spriteCaustic, px - fs / 2, py - fs / 2, fs, fs);
            ctx.globalAlpha = 1;
          }
        } else {
          // Distant star deflected gently outward around the gravity well
          const ix = cx + Math.cos(lensedAngle) * imgR;
          const iy = cy + Math.sin(lensedAngle) * imgR;
          ctx.fillStyle = `rgba(${s.rgb},${starAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(ix, iy, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Secondary inverted counter-image curving opposite the photon sphere
      if (beta < thetaE * 2.55 && strength > 0.12) {
        const thetaMinus = Math.abs((beta - root) * 0.5);
        if (thetaMinus > R * 1.01) {
          const oppAngle = lensedAngle + Math.PI;
          const oppArc = Math.max(0.018, Math.min(0.92, arcSpan * 0.78));
          const fade = Math.max(0, 1 - beta / (thetaE * 2.55));
          ctx.strokeStyle = `rgba(${s.rgb},${(starAlpha * fade * 0.76).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.95, s.radius * 0.98);
          ctx.beginPath();
          ctx.arc(cx, cy, thetaMinus, oppAngle - oppArc, oppAngle + oppArc);
          ctx.stroke();
        }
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
      const doppler = 1.18 - xNorm * 0.38;
      const alpha = Math.min(0.98, 0.54 * doppler * strength * (isFront ? 1.22 : 0.86));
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
    const diskEllipseRatio = 0.22 + Math.sin(now * 0.0007) * 0.016 + pillarStrength * 0.04;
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
    ctx.rotate(BH_TILT_RAD);
    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";

    for (let i = 0; i < haloFilaments.length; i++) {
      const f = haloFilaments[i];
      f.angle += f.speed * dt * speedMult;
      const rx = R * f.radiusNorm * (f.isUpper ? 1.09 : 1.03);
      const ry = R * (f.isUpper ? f.radiusNorm * 0.98 + 0.08 : f.radiusNorm * 0.86);
      const a0 = f.isUpper ? -Math.PI + 0.12 : 0.12;
      const a1 = f.isUpper ? -0.12 : Math.PI - 0.12;
      const arcStart = Math.max(a0, Math.min(a1 - 0.35, a0 + ((Math.sin(f.angle * 0.7) * 0.5 + 0.5) * (a1 - a0 - f.arcSpan))));
      const arcEnd = Math.min(a1, arcStart + f.arcSpan);
      const xNorm = Math.cos((arcStart + arcEnd) * 0.5);
      const archAlpha = Math.min(1, f.alpha * strength * (f.isUpper ? 1.08 : 0.72) * (1.14 - xNorm * 0.26));
      ctx.strokeStyle = dopplerColor(xNorm, archAlpha);
      ctx.lineWidth = f.thickness * (f.isUpper ? 1.38 : 1.08);
      ctx.beginPath();
      ctx.ellipse(0, f.isUpper ? -R * 0.06 : R * 0.05, rx, ry, 0, arcStart, arcEnd);
      ctx.stroke();
    }

    for (let i = 0; i < diskFilaments.length; i++) {
      const f = diskFilaments[i];
      f.angle += f.speed * dt * speedMult;
      const rx = R * f.radiusNorm;
      drawDiskArcSmooth(ctx, rx, rx * diskEllipseRatio, f.angle, f.angle + f.arcSpan, f.thickness, false, strength);
    }

    // Event horizon shadow
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.01, 0, Math.PI * 2);
    ctx.fill();

    // Dual-layer Einstein photon ring + crisp gravitational sub-ring
    ctx.globalCompositeOperation = "screen";
    const ringR = R * 1.055;
    // Soft broad warm-gold relativistic bloom
    ctx.strokeStyle = `rgba(243,215,146,${(0.42 * strength).toFixed(2)})`;
    ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Cool blue-white outer secondary photon sub-ring
    ctx.strokeStyle = `rgba(176,226,255,${(0.48 * strength).toFixed(2)})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.115, 0, Math.PI * 2);
    ctx.stroke();

    // Razor-sharp incandescent primary photon ring
    ctx.strokeStyle = `rgba(255,252,242,${(0.98 * strength).toFixed(2)})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Inner razor edge hugging the Schwarzschild shadow
    ctx.strokeStyle = `rgba(255,232,182,${(0.84 * strength).toFixed(2)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.028, 0, Math.PI * 2);
    ctx.stroke();

    // Orbiting relativistic caustics
    const causticSize = R * 0.82;
    const causticHalf = causticSize / 2;
    ctx.globalAlpha = strength * 0.94;
    for (let k = 0; k < 4; k++) {
      const ha = now * (0.0024 + k * 0.00042) * (k % 2 === 0 ? 1 : -0.84) + k * 1.57;
      ctx.drawImage(spriteCaustic, Math.cos(ha) * ringR - causticHalf, Math.sin(ha) * ringR - causticHalf, causticSize, causticSize);
    }
    ctx.globalAlpha = 1;

    // Front Doppler-beamed accretion band
    if (diskFrontCanvas) {
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = strength;
      ctx.globalCompositeOperation = "screen";
      ctx.drawImage(diskFrontCanvas, 0, 0, diskWidth, diskHeight);
      ctx.restore();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(BH_TILT_RAD);
      ctx.globalCompositeOperation = "screen";
      ctx.lineCap = "round";
    }

    for (let i = 0; i < diskFilaments.length; i++) {
      const f = diskFilaments[i];
      const rx = R * f.radiusNorm;
      drawDiskArcSmooth(ctx, rx, rx * diskEllipseRatio, f.angle, f.angle + f.arcSpan, f.thickness * (f.isHot ? 1.25 : 1), true, strength);
    }

    ctx.restore();
  }

  // Gravity tether line connecting the Earth cursor to Orbit 03 when hovering nearby
  function drawCursorTether(ctx) {
    if (!slot || placed || isTouchMode || !cursorVisible || !slotHovered) return;
    const rect = slot.getBoundingClientRect();
    const tx = rect.left + rect.width / 2;
    const ty = rect.top + rect.height / 2;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const grad = ctx.createLinearGradient(cursorRenderX, cursorRenderY, tx, ty);
    grad.addColorStop(0, "rgba(125,211,252,0.85)");
    grad.addColorStop(1, "rgba(243,215,146,0.92)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cursorRenderX, cursorRenderY);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.restore();
  }

  // Twinkling circular polar starfield visible immediately during "Click Orbit 03 to place Earth"
  function drawAmbientStars(ctx, dt, now) {
    const tSec = now * 0.001;
    const cx = lensWidth * 0.5;
    const cy = lensHeight * 0.5;
    const diskRadius = Math.hypot(cx, cy) * 1.18;

    ctx.save();
    ctx.globalCompositeOperation = "screen";

    // Soft distant galaxies drifting quietly behind the solar system
    for (let i = 0; i < bgGalaxies.length; i++) {
      const g = bgGalaxies[i];
      g.x = ((g.x + g.vx * dt * 10) % 1 + 1) % 1;
      g.y = ((g.y + g.vy * dt * 10) % 1 + 1) % 1;
      const gx = g.x * lensWidth;
      const gy = g.y * lensHeight;
      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, g.size * 1.45);
      grad.addColorStop(0, `rgba(${g.rgb},${(g.alpha * 0.28).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, g.size * 1.45, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp twinkling stars from the giant circular polar disk
    for (let i = 0; i < vortexStars.length; i++) {
      const s = vortexStars[i];
      s.angle += s.drift * dt;
      const r = s.rNorm * diskRadius;
      const sx = cx + Math.cos(s.angle) * r;
      const sy = cy + Math.sin(s.angle) * r;
      if (sx < -18 || sx > lensWidth + 18 || sy < -18 || sy > lensHeight + 18) continue;

      const twinkle = 0.62 + 0.38 * Math.sin(tSec * (1.8 + (i % 5) * 0.45) + s.phase);
      const a = Math.min(1, s.alpha * twinkle);

      if (s.bright) {
        const hs = s.radius * 7.5;
        ctx.globalAlpha = a * 0.42;
        ctx.drawImage(i % 2 === 0 ? spriteCool : spriteGold, sx - hs / 2, sy - hs / 2, hs, hs);
        ctx.globalAlpha = 1;
      }

      ctx.fillStyle = `rgba(${s.rgb},${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.bright ? s.radius * 0.95 : s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // True 360° circular vortex pulling every polar star inward 1.25–1.9 full turns (mathematically impossible to form a rectangle!)
  function drawStarCollapse(ctx, cx, cy, p, now) {
    const t = Math.max(0, Math.min(1, p));
    const fadeGlobal = 1 - Math.pow(Math.max(0, (t - 0.86) / 0.14), 1.4);
    const diskRadius = Math.hypot(cx, cy) * 1.18;
    const TWO_PI = Math.PI * 2;
    const trailSegs = lowSpec ? 5 : 7;

    const evalPolarSpiral = (dist0, baseAngle, turns, u) => {
      const r = dist0 * Math.pow(Math.max(0, 1 - u), 1.48);
      const theta = baseAngle + turns * TWO_PI * Math.pow(u, 1.42);
      return [cx + Math.cos(theta) * r, cy + Math.sin(theta) * r, r];
    };

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Collapsing concentric circular gravity well rings
    const ringR = Math.max(horizonRadius * 0.2, diskRadius * 0.78 * (1 - Math.pow(t, 0.76)));
    const ringAlpha = Math.sin(t * Math.PI) * 0.44;
    if (ringAlpha > 0.01) {
      ctx.strokeStyle = `rgba(196,228,255,${ringAlpha.toFixed(3)})`;
      ctx.lineWidth = 2.0 + t * 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, TWO_PI);
      ctx.stroke();

      ctx.strokeStyle = `rgba(248,214,138,${(ringAlpha * 0.6).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR * 0.64, 0, TWO_PI);
      ctx.stroke();
    }

    // Pull EVERY polar star smoothly inward from beyond the screen edges with 1.25–1.9 full spins
    for (let i = 0; i < vortexStars.length; i++) {
      const s = vortexStars[i];
      const dist0 = Math.max(8, s.rNorm * diskRadius);
      const localT = Math.max(0, Math.min(1, (t - s.lag * 0.55) / (1 - s.lag * 0.55)));
      if (localT <= 0.002) continue;

      const uHead = Math.pow(localT, 1.32);
      const tailLag = Math.min(0.24, 0.08 + localT * 0.16);
      const uTail = Math.pow(Math.max(0, localT - tailLag), 1.32);

      const starFade = fadeGlobal * Math.min(1, 0.4 + localT * 1.1) * (localT > 0.9 ? Math.max(0, 1 - (localT - 0.9) / 0.1) : 1);
      const boost = Math.min(1, s.alpha * (0.76 + localT * 0.44) * starFade);
      if (boost <= 0.02) continue;

      const [hx, hy, rHead] = evalPolarSpiral(dist0, s.angle, s.turns, uHead);
      // Skip stars currently completely outside the viewport margin
      if (rHead > diskRadius * 1.02) continue;

      if (uHead - uTail > 0.006) {
        ctx.strokeStyle = `rgba(${s.rgb},${(boost * 0.84).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.95, s.radius * (0.9 + localT * 0.95));
        ctx.beginPath();
        for (let k = 0; k <= trailSegs; k++) {
          const u = uTail + (uHead - uTail) * (k / trailSegs);
          const [px, py] = evalPolarSpiral(dist0, s.angle, s.turns, u);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      if (rHead > 2) {
        ctx.fillStyle = `rgba(255,253,246,${boost.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(0.8, s.radius * (1 + localT * 0.32)), 0, TWO_PI);
        ctx.fill();
      }
    }

    // Background galaxies sweeping in silky spiral ribbons into the singularity
    const galSegs = lowSpec ? 6 : 9;
    for (let i = 0; i < bgGalaxies.length; i++) {
      const g = bgGalaxies[i];
      const ox = g.x * lensWidth - cx;
      const oy = g.y * lensHeight - cy;
      const dist0 = Math.max(10, Math.hypot(ox, oy));
      const baseAngle = Math.atan2(oy, ox);
      const rNorm = Math.min(1, dist0 / diskRadius);
      const lag = rNorm * 0.16;
      const localT = Math.max(0, Math.min(1, (t - lag * 0.55) / (1 - lag * 0.55)));
      if (localT <= 0.002) continue;
      const uHead = Math.pow(localT, 1.32);
      const uTail = Math.pow(Math.max(0, localT - 0.18), 1.32);
      const turns = 1.15 + (1 - rNorm) * 0.55;
      const alpha = g.alpha * 0.72 * fadeGlobal * (localT > 0.9 ? Math.max(0, 1 - (localT - 0.9) / 0.1) : 1);
      if (alpha <= 0.02) continue;

      ctx.strokeStyle = `rgba(${g.rgb},${alpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(2.0, g.size * 0.42 * (1 - localT * 0.42));
      ctx.beginPath();
      for (let k = 0; k <= galSegs; k++) {
        const u = uTail + (uHead - uTail) * (k / galSegs);
        const [px, py] = evalPolarSpiral(dist0, baseAngle, turns, u);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Blazing singularity crunch flash as the solar system + every star converge into one point
    const flash = Math.pow(t, 3.2);
    if (flash > 0.04) {
      const fr = horizonRadius * (0.65 + flash * 3.2);
      const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, fr);
      fg.addColorStop(0, `rgba(255,255,255,${Math.min(1, flash * 1.15).toFixed(3)})`);
      fg.addColorStop(0.28, `rgba(210,236,255,${(flash * 0.72).toFixed(3)})`);
      fg.addColorStop(0.62, `rgba(246,204,128,${(flash * 0.34).toFixed(3)})`);
      fg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(cx, cy, fr, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Cinematic stark black-and-white impact frame: pitch-black void, incandescent white tilted black hole,
  // midpoint-displaced tapered thunder bolts, anamorphic blade flare, and relativistic shot-radiation shards
  function drawImpactFrame(now) {
    if (!impactCtx || !impactCanvas) return;
    if (impactStart <= 0) return;
    const elapsedMs = now - impactStart;
    if (elapsedMs < 0 || elapsedMs > IMPACT_DURATION) {
      if (impactHasContent) {
        impactCtx.clearRect(0, 0, lensWidth, lensHeight);
        impactHasContent = false;
      }
      return;
    }

    impactHasContent = true;
    const ctx = impactCtx;
    const cx = lensWidth * 0.5;
    const cy = lensHeight * 0.5;
    const R = horizonRadius;
    const maxR = Math.hypot(cx, cy) * 1.18;
    // Crisp hold then rapid optical dissolve into the full-color accretion disk
    const alpha = elapsedMs < 116 ? 1 : Math.max(0, Math.pow(1 - (elapsedMs - 116) / (IMPACT_DURATION - 116), 1.45));
    // 3 distinct crisp sakuga sub-frames (~58ms each) so the thunder crackles cleanly
    const subFrame = Math.min(2, Math.floor(elapsedMs / 59));
    let seed = (subFrame + 1) * 73856093 ^ 19349663;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Helper: fill a smooth tapered crescent blade between two arcs/curves
    const drawTaperedSlash = (halfLen, halfThick, yOff = 0, skew = 0) => {
      ctx.beginPath();
      ctx.moveTo(-halfLen, yOff);
      ctx.bezierCurveTo(
        -halfLen * 0.38, yOff - halfThick * (1.08 + skew),
        halfLen * 0.38, yOff - halfThick * (1.0 - skew * 0.5),
        halfLen, yOff
      );
      ctx.bezierCurveTo(
        halfLen * 0.38, yOff + halfThick * (0.95 - skew * 0.4),
        -halfLen * 0.38, yOff + halfThick * (1.06 + skew),
        -halfLen, yOff
      );
      ctx.closePath();
      ctx.fill();
    };

    // Helper: build jagged midpoint-displaced lightning polyline
    const buildBolt = (x0, y0, x1, y1, jitter, depth) => {
      let pts = [{ x: x0, y: y0 }, { x: x1, y: y1 }];
      let j = jitter;
      for (let d = 0; d < depth; d++) {
        const next = [pts[0]];
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const off = (rand() - 0.5) * 2 * j;
          next.push({ x: (a.x + b.x) * 0.5 + nx * off, y: (a.y + b.y) * 0.5 + ny * off });
          next.push(b);
        }
        pts = next;
        j *= 0.52;
      }
      return pts;
    };

    // Helper: render lightning polyline as a razor-tapered filled polygon (thick root -> needle tip)
    const fillTaperedBolt = (pts, rootWidth) => {
      const n = pts.length;
      if (n < 2) return;
      const left = new Array(n);
      const right = new Array(n);
      for (let i = 0; i < n; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const curr = pts[i];
        const next = pts[Math.min(n - 1, i + 1)];
        const tx = next.x - prev.x;
        const ty = next.y - prev.y;
        const tLen = Math.hypot(tx, ty) || 1;
        const nx = -ty / tLen;
        const ny = tx / tLen;
        const u = i / (n - 1);
        const w = rootWidth * Math.pow(1 - u, 1.35) * (0.72 + 0.28 * Math.sin(u * Math.PI * 5 + i));
        left[i] = { x: curr.x + nx * w, y: curr.y + ny * w };
        right[i] = { x: curr.x - nx * w, y: curr.y - ny * w };
      }
      ctx.beginPath();
      ctx.moveTo(left[0].x, left[0].y);
      for (let i = 1; i < n; i++) ctx.lineTo(left[i].x, left[i].y);
      for (let i = n - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
      ctx.closePath();
      ctx.fill();
    };

    ctx.clearRect(0, 0, lensWidth, lensHeight);
    ctx.save();
    ctx.globalAlpha = alpha;

    // 1) Pure pitch-black screen blackout
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, lensWidth, lensHeight);

    ctx.translate(cx, cy);

    // Subtle crisp pure-white core corona hugging the event horizon (keeps outer void dead black)
    const corona = ctx.createRadialGradient(0, 0, R * 0.65, 0, 0, R * 3.1);
    corona.addColorStop(0, "rgba(255,255,255,0.42)");
    corona.addColorStop(0.28, "rgba(255,255,255,0.12)");
    corona.addColorStop(0.62, "rgba(255,255,255,0.025)");
    corona.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(0, 0, R * 3.1, 0, Math.PI * 2);
    ctx.fill();

    // 2) Razor-fine radial radiation speedlines (tapered needle wedges bursting outward)
    const rayCount = lowSpec ? 38 : 68;
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < rayCount; i++) {
      const a = (i / rayCount) * Math.PI * 2 + (rand() - 0.5) * 0.14;
      const startR = R * (1.18 + Math.pow(rand(), 1.4) * 1.9);
      const len = maxR * (0.24 + rand() * 0.85);
      const endR = startR + len;
      const halfAngle = (0.0012 + rand() * 0.0038) * (startR < R * 1.7 ? 1.35 : 0.85);
      const cosA = Math.cos(a), sinA = Math.sin(a);
      const px = -sinA * (startR * halfAngle);
      const py = cosA * (startR * halfAngle);
      ctx.globalAlpha = alpha * (0.28 + rand() * 0.72);
      ctx.beginPath();
      ctx.moveTo(cosA * startR + px, sinA * startR + py);
      ctx.lineTo(cosA * endR, sinA * endR);
      ctx.lineTo(cosA * startR - px, sinA * startR - py);
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = alpha;

    // 3) Procedural midpoint-displaced tapered thunder bolts + ultra-fine branching forks
    const boltCount = lowSpec ? 9 : 14;
    const depth = lowSpec ? 3 : 4;
    for (let i = 0; i < boltCount; i++) {
      const baseA = (i / boltCount) * Math.PI * 2 + (rand() - 0.5) * 0.36;
      const r0 = R * (0.96 + rand() * 0.16);
      const r1 = maxR * (0.48 + rand() * 0.62);
      const driftA = baseA + (rand() - 0.5) * 0.22;
      const pts = buildBolt(
        Math.cos(baseA) * r0, Math.sin(baseA) * r0,
        Math.cos(driftA) * r1, Math.sin(driftA) * r1,
        R * (0.34 + rand() * 0.28),
        depth
      );
      const isMajor = i % 3 === 0;
      const rootW = isMajor ? 2.8 + rand() * 1.4 : 1.15 + rand() * 0.9;

      // Crisp micro-bloom pass on major bolts
      if (isMajor) {
        ctx.save();
        ctx.globalAlpha = alpha * 0.26;
        ctx.fillStyle = "#ffffff";
        fillTaperedBolt(pts, rootW * 2.4);
        ctx.restore();
      }
      ctx.fillStyle = "#ffffff";
      fillTaperedBolt(pts, rootW);

      // 1–2 ultra-sharp forked sub-branches
      const forks = isMajor ? 2 : (rand() < 0.55 ? 1 : 0);
      for (let f = 0; f < forks; f++) {
        const idx = Math.floor(pts.length * (0.22 + rand() * 0.45));
        const origin = pts[idx];
        const forkA = driftA + (rand() < 0.5 ? -1 : 1) * (0.34 + rand() * 0.52);
        const fLen = r1 * (0.14 + rand() * 0.24);
        const fPts = buildBolt(
          origin.x, origin.y,
          origin.x + Math.cos(forkA) * fLen,
          origin.y + Math.sin(forkA) * fLen,
          R * 0.18,
          Math.max(2, depth - 1)
        );
        ctx.globalAlpha = alpha * (0.72 + rand() * 0.28);
        fillTaperedBolt(fPts, rootW * 0.58);
      }
    }
    ctx.globalAlpha = alpha;

    // 4) Shot-radiation flecks, velocity-stretched shards & pinpoint 4-point diffraction glints
    const speckCount = lowSpec ? 70 : 120;
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < speckCount; i++) {
      const a = rand() * Math.PI * 2;
      const dist = R * 1.08 + Math.pow(rand(), 0.78) * maxR * 0.92;
      const sx = Math.cos(a) * dist;
      const sy = Math.sin(a) * dist;
      const cosA = Math.cos(a), sinA = Math.sin(a);
      const kind = i % 7;
      ctx.globalAlpha = alpha * (0.42 + rand() * 0.58);
      if (kind === 0 || kind === 3) {
        // Tapered high-velocity shot-radiation shard
        const len = 10 + rand() * 34 * (dist / maxR + 0.35);
        const w = 0.65 + rand() * 1.45;
        ctx.beginPath();
        ctx.moveTo(sx - sinA * w, sy + cosA * w);
        ctx.lineTo(sx + cosA * len, sy + sinA * len);
        ctx.lineTo(sx + sinA * w, sy - cosA * w);
        ctx.lineTo(sx - cosA * (len * 0.18), sy - sinA * (len * 0.18));
        ctx.closePath();
        ctx.fill();
      } else if (kind === 5 && rand() < 0.65) {
        // Razor 4-point diffraction star-glint
        const g = 3.5 + rand() * 6.5;
        const gw = 0.55;
        ctx.beginPath();
        ctx.moveTo(sx, sy - g); ctx.lineTo(sx + gw, sy - gw);
        ctx.lineTo(sx + g, sy); ctx.lineTo(sx + gw, sy + gw);
        ctx.lineTo(sx, sy + g); ctx.lineTo(sx - gw, sy + gw);
        ctx.lineTo(sx - g, sy); ctx.lineTo(sx - gw, sy - gw);
        ctx.closePath();
        ctx.fill();
      } else {
        // Pinpoint ionization speck
        const sr = 0.45 + rand() * 1.45;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = alpha;

    // 5) Stark pure-white -20° tilted Gargantua silhouette with razor-tapered crescent arches & anamorphic flare
    ctx.rotate(BH_TILT_RAD);

    // Hairline full-viewport anamorphic horizontal flare blade
    ctx.globalAlpha = alpha * 0.88;
    ctx.fillStyle = "#ffffff";
    drawTaperedSlash(maxR * 1.05, Math.max(1.8, R * 0.048), 0, 0);
    ctx.globalAlpha = alpha;

    // Razor-tapered main equatorial accretion blade behind the white horizon
    drawTaperedSlash(R * 5.2, R * 0.25, 0, 0.22);
    // Secondary fine grazing inner filament blade
    ctx.fillStyle = "#000000";
    drawTaperedSlash(R * 3.4, R * 0.055, -R * 0.018, 0.14);
    ctx.fillStyle = "#ffffff";
    drawTaperedSlash(R * 4.3, R * 0.14, R * 0.008, 0.16);

    // Helper: smooth Doppler-asymmetric tapered lensed crescent arch (upper or lower)
    const drawCrescentArch = (rxIn, ryIn, rxOut, ryOut, startA, endA, isUpper) => {
      const steps = 42;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const ang = startA + (endA - startA) * u;
        const bulge = Math.sin(u * Math.PI);
        // Stronger thickness on approaching left side (smaller cos/u near 0)
        const doppler = isUpper ? (1.18 - u * 0.42) : (1.12 - u * 0.36);
        const rx = rxIn + (rxOut - rxIn) * bulge * doppler;
        const ry = ryIn + (ryOut - ryIn) * bulge * doppler;
        const x = Math.cos(ang) * rx;
        const y = Math.sin(ang) * ry;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = steps; i >= 0; i--) {
        const u = i / steps;
        const ang = startA + (endA - startA) * u;
        const x = Math.cos(ang) * rxIn;
        const y = Math.sin(ang) * ryIn;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    };

    // Crisp negative-space void carving the arches cleanly off the accretion blade
    ctx.fillStyle = "#000000";
    drawCrescentArch(R * 1.01, R * 0.99, R * 1.48, R * 1.44, -Math.PI + 0.03, -0.03, true);
    drawCrescentArch(R * 1.01, R * 0.99, R * 1.38, R * 1.32, 0.04, Math.PI - 0.04, false);

    // Pure white upper & lower tapered Gargantua arches (inner tight ring + outer flaring blade)
    ctx.fillStyle = "#ffffff";
    drawCrescentArch(R * 1.11, R * 1.07, R * 1.56, R * 1.46, -Math.PI + 0.02, -0.02, true);
    drawCrescentArch(R * 1.11, R * 1.07, R * 1.36, R * 1.25, 0.04, Math.PI - 0.04, false);

    // Sharp outer secondary whisper-thin white arc (gravitational secondary image)
    ctx.globalAlpha = alpha * 0.82;
    drawCrescentArch(R * 1.62, R * 1.54, R * 1.72, R * 1.62, -Math.PI * 0.88, -Math.PI * 0.14, true);
    ctx.globalAlpha = alpha;

    // Razor-thin pitch-black event horizon separation slit
    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.075, 0, Math.PI * 2);
    ctx.fill();

    // Pure incandescent stark WHITE black hole sphere
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.99, 0, Math.PI * 2);
    ctx.fill();

    // Thin crisp negative-space equatorial razor cut separating upper/lower halves of the front slash
    ctx.fillStyle = "#000000";
    drawTaperedSlash(R * 3.8, Math.max(2.2, R * 0.068), R * 0.06, 0.08);
    // Blazing white razor-thin front equatorial accretion cut slicing across the white hole
    ctx.fillStyle = "#ffffff";
    drawTaperedSlash(R * 4.4, Math.max(1.8, R * 0.052), R * 0.06, 0.1);

    ctx.restore();
  }

  function renderScene(dt, now) {
    if (!lensContext) return;
    const ctx = lensContext;
    const cx = lensWidth / 2;
    const cy = lensHeight / 2;
    const isCollapsing = intro.classList.contains("is-collapsing");
    const isBeamsIn = intro.classList.contains("is-beams-in");
    const isBlackHole = intro.classList.contains("is-blackhole");
    const isPillars = intro.classList.contains("is-pillars");
    const isExploding = intro.classList.contains("is-exploding");
    const elapsed = sequenceStart > 0 ? (now - sequenceStart) / 1000 : 0;
    const collapseP = (collapseStart > 0 && !isBlackHole)
      ? Math.min(1, (now - collapseStart) / (COLLAPSE_DURATION * 1000))
      : 0;
    const collapseActive = isCollapsing && !isBlackHole && collapseP > 0;

    const bhActive = isBlackHole && !isExploding;
    const earlyLensTarget = isBeamsIn && !isBlackHole ? Math.min(0.45, Math.max(0, (elapsed - 0.55) * 0.55)) : 0;
    lensStrength = bhActive
      ? Math.min(1, lensStrength + dt * 2.45)
      : isExploding
        ? Math.max(0, lensStrength - dt * 0.95)
        : Math.max(earlyLensTarget, lensStrength - dt * 1.8);
    pillarStrength = (isPillars && !isExploding)
      ? Math.min(1, pillarStrength + dt * 2.8)
      : Math.max(0, pillarStrength - dt * 1.45);
    const pAge = pillarStart > 0 ? Math.max(0, (now - pillarStart) / 1000) : 0;
    const rawShoot = isPillars ? Math.min(1, pAge / 1.05) : 0;
    const shootP = rawShoot * rawShoot * (3 - 2 * rawShoot);
    const rawExpand = isPillars ? Math.min(1, Math.max(0, (pAge - 0.88) / 0.88)) : 0;
    const expandP = easeInOutCubic(rawExpand);
    const rotRamp = isPillars ? Math.min(1, Math.max(0, (pAge - 1.15) / 1.0)) : 0;
    const rotEase = isExploding ? 1 : (rotRamp * rotRamp * (3 - 2 * rotRamp));
    if (pillarStrength > 0.01) {
      // Coaxial angular twist rate around the pillar's central cylinder (starts after shoot+expand)
      pillarSpinAngle += dt * 4.4 * (0.18 + 0.82 * rotEase);
    }
    waveStrength = (isBlackHole || isExploding)
      ? (isExploding ? Math.max(0.25, waveStrength - dt * 0.42) : Math.min(1, waveStrength + dt * 1.15))
      : 0;
    vortexStrength = (sequenceStart > 0 && elapsed > 0.25 && elapsed < 2.2) ? 1 : 0;

    const showTether = !placed && !isTouchMode && cursorVisible && slotHovered;
    intro.classList.toggle("is-intro-tether", showTether);

    renderLensedDisk(bhActive, lensStrength, dt, now);

    lensHasContent = true;
    ctx.clearRect(0, 0, lensWidth, lensHeight);

    // Show rich twinkling stars BEFORE placement (while placing Earth into Orbit 03)
    if (sequenceStart === 0 && !isBlackHole) {
      drawAmbientStars(ctx, dt, now);
    }

    if (showTether) {
      drawCursorTether(ctx);
    }

    // Instant solar system star suction pulls every star straight into the center before the black hole opens
    if (collapseActive) {
      drawStarCollapse(ctx, cx, cy, collapseP, now);
    }

    if (waveStrength > 0.01 || explodeStart > 0) {
      drawGravitationalWaves(ctx, cx, cy, Math.max(waveStrength, explodeStart > 0 ? 1 : 0), dt, now);
    }

    if (lensStrength > 0.02 && !collapseActive) {
      drawGravitationalLensing(ctx, cx, cy, lensStrength, dt, now);
    }

    // Spiraling infalling embers tilted by -20°
    if (lensStrength > 0.14) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(BH_TILT_RAD);
      ctx.lineCap = "round";
      for (let i = 0; i < infallingEmbers.length; i++) {
        const p = infallingEmbers[i];
        const angularVel = (p.speed / Math.max(0.85, p.dist * 0.65)) * (1 + pillarStrength * 0.78);
        const prevAngle = p.angle;
        const prevDist = p.dist;
        p.angle += angularVel * dt;
        p.dist -= p.infall * (1.2 + 2.4 / Math.max(1, p.dist)) * dt;
        if (p.dist < 1.04) {
          p.dist = 3.9 + Math.random() * 2.5;
          p.angle = Math.random() * Math.PI * 2;
        }
        const rx = horizonRadius * p.dist;
        const ry = rx * 0.36;
        const sx = Math.cos(p.angle) * rx;
        const sy = Math.sin(p.angle) * ry;

        const prevRx = horizonRadius * prevDist;
        const prevRy = prevRx * 0.36;
        const tx = Math.cos(prevAngle) * prevRx;
        const ty = Math.sin(prevAngle) * prevRy;

        const heatAlpha = p.alpha * lensStrength * Math.min(1, (p.dist - 1.0) * 1.35) * Math.min(1, (6.2 - p.dist) * 0.45);
        ctx.strokeStyle = p.hue === "cool"
          ? `rgba(170,226,255,${heatAlpha.toFixed(2)})`
          : `rgba(232,185,79,${heatAlpha.toFixed(2)})`;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(tx + (tx - sx) * 2.4, ty + (ty - sy) * 2.4);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Cinematic relativistic polar jets (pillars of light) fixed along the -20° polar axis:
    // 1) shoot out a thin luminous beam slowly -> 2) flare into wide funnel -> 3) braided 3D plasma swirls around jet axis
    if (pillarStrength > 0.03) {
      const pStr = pillarStrength;
      const tSec = now * 0.001;
      const maxJetLen = Math.hypot(lensWidth, lensHeight) * 0.64;
      const jetLen = maxJetLen * (0.04 + 0.80 * shootP + 0.16 * expandP);
      const widthScale = 0.13 + 0.87 * expandP;
      const baseY = horizonRadius * 0.92;
      const pulse = 0.92 + 0.08 * Math.sin(tSec * 14);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(BH_TILT_RAD);
      ctx.globalCompositeOperation = "screen";
      ctx.lineCap = "round";

      const drawPolarJet = (dir, primaryRgb, secondaryRgb, sprite) => {
        const y0 = dir * baseY;
        const y1 = dir * (baseY + jetLen);
        const wBase = horizonRadius * (0.06 + 0.24 * expandP);
        const wTip = horizonRadius * (0.12 + 1.32 * expandP + 0.12 * expandP * Math.sin(tSec * 6 + dir));

        // 1) Soft rounded coronal plasma sheath & tapered funnel veil
        const sheathVis = 0.14 + 0.86 * expandP;
        const sheathGrad = ctx.createLinearGradient(0, y0, 0, y1);
        sheathGrad.addColorStop(0, `rgba(255,254,250,${(0.54 * pStr * sheathVis).toFixed(3)})`);
        sheathGrad.addColorStop(0.18, `rgba(${primaryRgb},${(0.42 * pStr * sheathVis).toFixed(3)})`);
        sheathGrad.addColorStop(0.54, `rgba(${secondaryRgb},${(0.22 * pStr * sheathVis).toFixed(3)})`);
        sheathGrad.addColorStop(1, `rgba(${secondaryRgb},0)`);
        ctx.fillStyle = sheathGrad;
        ctx.beginPath();
        ctx.moveTo(-wBase, y0);
        ctx.quadraticCurveTo(-wTip * 0.44, y0 + dir * jetLen * 0.36, -wTip, y1);
        ctx.lineTo(wTip, y1);
        ctx.quadraticCurveTo(wTip * 0.44, y0 + dir * jetLen * 0.36, wBase, y0);
        ctx.closePath();
        ctx.fill();

        // Rounded glowing launch foot (coronal bulb hovering above the event horizon)
        const bulbR = horizonRadius * (0.18 + 0.22 * expandP);
        const bulbGrad = ctx.createRadialGradient(0, y0 + dir * bulbR * 0.45, 0, 0, y0 + dir * bulbR * 0.45, bulbR * 1.45);
        bulbGrad.addColorStop(0, `rgba(255,255,255,${(0.95 * pStr).toFixed(3)})`);
        bulbGrad.addColorStop(0.42, `rgba(${primaryRgb},${(0.56 * pStr).toFixed(3)})`);
        bulbGrad.addColorStop(1, `rgba(${secondaryRgb},0)`);
        ctx.fillStyle = bulbGrad;
        ctx.beginPath();
        ctx.arc(0, y0 + dir * bulbR * 0.45, bulbR * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // 2) Inner collimated core beam (starts razor-thin, swells outward)
        const coreConeGrad = ctx.createLinearGradient(0, y0, 0, y1 * 0.92);
        coreConeGrad.addColorStop(0, `rgba(255,254,248,${(0.92 * pStr * pulse).toFixed(3)})`);
        coreConeGrad.addColorStop(0.22, `rgba(${primaryRgb},${(0.58 * pStr).toFixed(3)})`);
        coreConeGrad.addColorStop(0.64, `rgba(${secondaryRgb},${(0.16 * pStr).toFixed(3)})`);
        coreConeGrad.addColorStop(1, `rgba(${secondaryRgb},0)`);
        ctx.fillStyle = coreConeGrad;
        ctx.beginPath();
        ctx.moveTo(-Math.max(1.5, wBase * 0.42), y0);
        ctx.lineTo(-Math.max(2.0, wTip * 0.22), y1 * 0.92);
        ctx.lineTo(Math.max(2.0, wTip * 0.22), y1 * 0.92);
        ctx.lineTo(Math.max(1.5, wBase * 0.42), y0);
        ctx.closePath();
        ctx.fill();

        // 3) Thin piercing white-hot needle spine shooting out first
        const spineAlpha = (0.98 - expandP * 0.34) * pStr;
        const spineGrad = ctx.createLinearGradient(0, y0, 0, y1 * 0.97);
        spineGrad.addColorStop(0, `rgba(255,255,255,${spineAlpha.toFixed(3)})`);
        spineGrad.addColorStop(0.32, `rgba(${primaryRgb},${(0.74 * pStr).toFixed(3)})`);
        spineGrad.addColorStop(0.80, `rgba(${secondaryRgb},${(0.18 * pStr).toFixed(3)})`);
        spineGrad.addColorStop(1, `rgba(${secondaryRgb},0)`);
        ctx.strokeStyle = spineGrad;
        ctx.lineWidth = (2.1 + 1.2 * expandP) * pulse;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.lineTo(0, y1 * 0.97);
        ctx.stroke();

        if (shootP > 0.04 && shootP < 0.98) {
          const tipR = Math.max(4, horizonRadius * (0.14 + 0.12 * expandP));
          ctx.globalAlpha = (1 - shootP * 0.35) * pStr * 0.9;
          ctx.drawImage(sprite, -tipR, y1 * 0.96 - tipR, tipR * 2, tipR * 2);
          ctx.globalAlpha = 1;
        }

        // 4) Coaxially rotating 3D braided plasma strands + smoky helical veils inside the funnel
        if (expandP > 0.03) {
          const strandCount = lowSpec ? 4 : 6;
          const segs = lowSpec ? 24 : 34;
          const turns = 2.65;
          const rotSign = dir < 0 ? 1 : -1;

          // Subtle smoky helical fill ribbons wrapping around the funnel cylinder
          for (let ribbon = 0; ribbon < 2; ribbon++) {
            const rPhase = pillarSpinAngle * rotSign + ribbon * Math.PI;
            const rPhase2 = rPhase + 0.72;
            ctx.beginPath();
            for (let s = 0; s <= segs; s++) {
              const u = s / segs;
              const env = Math.pow(u, 0.78);
              const rCyl = wBase * 0.68 + (wTip * 0.78 - wBase * 0.68) * env;
              const theta = u * turns * Math.PI * 2 + rPhase;
              const x = Math.sin(theta) * rCyl;
              const y = dir * (baseY + u * jetLen * 0.96);
              if (s === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            for (let s = segs; s >= 0; s--) {
              const u = s / segs;
              const env = Math.pow(u, 0.78);
              const rCyl = wBase * 0.68 + (wTip * 0.78 - wBase * 0.68) * env;
              const theta = u * turns * Math.PI * 2 + rPhase2;
              const x = Math.sin(theta) * rCyl;
              const y = dir * (baseY + u * jetLen * 0.96);
              ctx.lineTo(x, y);
            }
            ctx.closePath();
            const vGrad = ctx.createLinearGradient(0, y0, 0, y1 * 0.95);
            vGrad.addColorStop(0, `rgba(255,254,250,${(0.22 * pStr * expandP).toFixed(3)})`);
            vGrad.addColorStop(0.28, `rgba(${primaryRgb},${(0.16 * pStr * expandP).toFixed(3)})`);
            vGrad.addColorStop(0.75, `rgba(${secondaryRgb},${(0.08 * pStr * expandP).toFixed(3)})`);
            vGrad.addColorStop(1, `rgba(${secondaryRgb},0)`);
            ctx.fillStyle = vGrad;
            ctx.fill();
          }

          // Depth-shaded 3D coaxial rotating filaments winding from foot to tip
          for (let strand = 0; strand < strandCount; strand++) {
            const basePhase = (strand / strandCount) * Math.PI * 2 + pillarSpinAngle * rotSign * (1 + (strand % 2) * 0.14);
            const rScale = strand % 2 === 0 ? 0.84 : 0.62;
            const segStep = lowSpec ? 3 : 2;
            for (let s = 0; s < segs; s += segStep) {
              const sNext = Math.min(segs, s + segStep);
              const u0 = s / segs;
              const u1 = sNext / segs;
              const uMid = (u0 + u1) * 0.5;
              const env0 = Math.pow(u0, 0.76);
              const env1 = Math.pow(u1, 0.76);
              const r0 = (wBase * 0.72 + (wTip * rScale - wBase * 0.72) * env0);
              const r1 = (wBase * 0.72 + (wTip * rScale - wBase * 0.72) * env1);
              const th0 = u0 * turns * Math.PI * 2 + basePhase;
              const th1 = u1 * turns * Math.PI * 2 + basePhase;
              const thMid = (th0 + th1) * 0.5;
              // 3D depth factor: cos > 0 is front-facing side of the rotating jet cylinder
              const depthFactor = 0.28 + 0.72 * ((Math.cos(thMid) + 1) * 0.5);
              const lengthFade = Math.sin(Math.min(1, uMid * 1.15) * Math.PI * 0.85) * (1 - uMid * 0.58);
              const alpha = (0.14 + 0.44 * depthFactor) * lengthFade * pStr * expandP;
              if (alpha < 0.012) continue;

              const rgb = depthFactor > 0.68 ? "244,250,255" : (strand % 2 === 0 ? primaryRgb : secondaryRgb);
              ctx.strokeStyle = `rgba(${rgb},${alpha.toFixed(3)})`;
              ctx.lineWidth = (strand % 2 === 0 ? 2.2 : 1.5) * (0.75 + 0.55 * depthFactor) * (0.7 + 0.6 * uMid);
              ctx.beginPath();
              ctx.moveTo(Math.sin(th0) * r0, dir * (baseY + u0 * jetLen * 0.96));
              ctx.lineTo(Math.sin(th1) * r1, dir * (baseY + u1 * jetLen * 0.96));
              ctx.stroke();
            }
          }
        }

        // 5) Polar launch ignition nozzle flare + horizontal diffraction gleam
        const flareSize = horizonRadius * (0.58 + 0.74 * expandP + 0.12 * Math.sin(tSec * 19 + dir));
        ctx.globalAlpha = Math.min(1, pStr * 0.96);
        ctx.drawImage(sprite, -flareSize * 0.65, y0 - flareSize * 0.42, flareSize * 1.3, flareSize * 0.84);
        ctx.globalAlpha = 1;

        const gleamW = horizonRadius * (0.55 + 1.45 * expandP + 0.22 * expandP * Math.sin(tSec * 16));
        const gleamGrad = ctx.createLinearGradient(-gleamW, y0, gleamW, y0);
        gleamGrad.addColorStop(0, `rgba(${primaryRgb},0)`);
        gleamGrad.addColorStop(0.5, `rgba(255,254,248,${(0.86 * pStr).toFixed(3)})`);
        gleamGrad.addColorStop(1, `rgba(${primaryRgb},0)`);
        ctx.strokeStyle = gleamGrad;
        ctx.lineWidth = 1.6 + 0.8 * expandP;
        ctx.beginPath();
        ctx.moveTo(-gleamW, y0);
        ctx.lineTo(gleamW, y0);
        ctx.stroke();
      };

      drawPolarJet(-1, "196,232,255", "110,196,255", spriteCool);
      drawPolarJet(1, "255,238,196", "232,182,86", spriteGold);

      // 6) Expanding Mach / diamond shock knots surging down both jets
      for (let i = 0; i < jetKnots.length; i++) {
        const knot = jetKnots[i];
        knot.progress = (knot.progress + knot.speed * dt) % 1;
        const u = knot.progress;
        const dist = baseY + u * jetLen * 0.96;
        const spread = (0.32 + 0.68 * expandP) * (1 + u * 2.15 * widthScale);
        const kx = (Math.sin(tSec * 9 + knot.phase + u * 6.5) * (3.5 + u * 8) + knot.offsetX * u * 0.8) * widthScale;
        const ky = knot.dir * dist;
        const s = knot.size * spread * 1.18;
        const env = Math.sin(u * Math.PI);
        const rgb = knot.dir < 0 ? "196,234,255" : "255,228,166";

        ctx.globalAlpha = env * pStr * (0.45 + 0.4 * expandP);
        ctx.drawImage(knot.dir < 0 ? spriteCool : spriteGold, kx - s / 2, ky - s / 2, s, s);

        if (expandP > 0.08 && i % 2 === 0 && u > 0.08 && u < 0.88) {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = `rgba(${rgb},${(env * pStr * expandP * 0.46).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(kx, ky, horizonRadius * (0.22 + u * 0.62) * widthScale, horizonRadius * (0.06 + u * 0.14), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      // 7) High-velocity relativistic plasma streaks shooting outward inside the cones
      for (let i = 0; i < jetStreaks.length; i++) {
        const st = jetStreaks[i];
        st.progress = (st.progress + st.speed * dt) % 1;
        const u = st.progress;
        const coneR = horizonRadius * (0.16 + u * 0.88) * widthScale;
        const xHead = st.lane * coneR;
        const yHead = st.dir * (baseY + u * jetLen * 0.96);
        const tailU = Math.max(0, u - st.len / Math.max(jetLen, 120));
        const xTail = st.lane * horizonRadius * (0.16 + tailU * 0.88) * widthScale;
        const yTail = st.dir * (baseY + tailU * jetLen * 0.96);
        const env = Math.sin(u * Math.PI);
        const rgb = st.dir < 0 ? "212,240,255" : "255,238,192";
        ctx.strokeStyle = `rgba(${rgb},${(st.alpha * env * pStr).toFixed(3)})`;
        ctx.lineWidth = st.width;
        ctx.beginPath();
        ctx.moveTo(xTail, yTail);
        ctx.lineTo(xHead, yHead);
        ctx.stroke();
      }

      ctx.restore();
    }

    if (vortexStrength > 0) {
      drawYinYangConvergence(ctx, elapsed, cx, cy);
    }

    if (impactStart > 0) {
      drawImpactFrame(now);
    }

    if (quakeWrap) {
      let amp = 0;
      const impactElapsed = impactStart > 0 ? (now - impactStart) : -1;
      if (impactElapsed >= 0 && impactElapsed < IMPACT_DURATION) {
        amp = 12.5 * (1 - impactElapsed / IMPACT_DURATION * 0.45);
      } else if (isExploding && explodeStart > 0) {
        const expDecay = Math.max(0, 1 - (now - explodeStart) / 1150);
        amp = 14.5 * expDecay * expDecay;
      } else if (isPillars) {
        amp = (3.4 * shootP + 5.8 * expandP) * pillarStrength;
      } else if (isBlackHole) {
        amp = 1.9 * lensStrength;
      } else if (collapseActive) {
        amp = 0.7 + 5.2 * collapseP * collapseP;
      }
      if (amp > 0.08) {
        const t = now * 0.001;
        const speedMul = (isPillars || isExploding) ? 1.18 : 1;
        const sx = (Math.sin(t * 31 * speedMul) * 0.6 + Math.cos(t * 53 * speedMul) * 0.4) * amp;
        const sy = (Math.cos(t * 37 * speedMul) * 0.6 + Math.sin(t * 61 * speedMul) * 0.4) * amp;
        const rot = Math.sin(t * 23 * speedMul) * ((isPillars || isExploding) ? 0.11 : 0.08) * (amp / 4.8);
        quakeWrap.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg)`;
      } else {
        quakeWrap.style.transform = "";
      }
    }
  }

  const orbitTilt = (-12 * Math.PI) / 180;
  const cosTilt = Math.cos(orbitTilt);
  const sinTilt = Math.sin(orbitTilt);
  let placed = false;
  let launching = false;
  let slotHovered = false;
  let pointerX = Math.round(window.innerWidth * 0.52);
  let pointerY = Math.round(window.innerHeight * 0.62);
  let cursorRenderX = pointerX;
  let cursorRenderY = pointerY;
  let cursorVisible = false;
  let moonAngle = 0;
  let lastTime = performance.now();
  let rafId = 0;
  let revealStarted = false;
  let running = true;

  function applyTouchCopy() {
    document.documentElement.classList.toggle("is-touch-device", isTouchMode);
    if (!placed && instruction) {
      instruction.innerHTML = isTouchMode
        ? "Tap <span>Orbit 03</span> or launch Earth below"
        : "Click the blank spot on <span>Orbit 03</span> to place Earth";
    }
    if (slotTag) {
      slotTag.textContent = isTouchMode ? "ORBIT 03 · TAP TO PLACE" : "ORBIT 03 · CLICK TO PLACE";
    }
  }

  applyTouchCopy();

  const orbitConfigs = [
    { el: document.querySelector('[data-orbit-planet="mercury"]'), orbitSelector: ".orbit-1", angle: 0.4, speed: 0.92, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="venus"]'), orbitSelector: ".orbit-2", angle: 2.25, speed: 0.56, radiusX: 0, radiusY: 0 },
    { el: slot, orbitSelector: ".orbit-3", angle: 0.62, speed: 0.21, radiusX: 0, radiusY: 0, isSlot: true },
    { el: document.querySelector('[data-orbit-planet="mars"]'), orbitSelector: ".orbit-4", angle: 1.45, speed: 0.34, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="jupiter"]'), orbitSelector: ".orbit-5", angle: 3.85, speed: 0.17, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="saturn"]'), orbitSelector: ".orbit-6", angle: 5.25, speed: 0.125, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="uranus"]'), orbitSelector: ".orbit-7", angle: 2.85, speed: 0.088, radiusX: 0, radiusY: 0 },
    { el: document.querySelector('[data-orbit-planet="neptune"]'), orbitSelector: ".orbit-8", angle: 4.18, speed: 0.068, radiusX: 0, radiusY: 0 }
  ];

  // Reparent planets and Earth slot directly into #intro-system:
  // Eliminates double-rotation bug, keeps labels strictly upright, and enables true 3D Sun depth sorting!
  if (system) {
    orbitConfigs.forEach((item) => {
      if (item.el && item.el.parentElement !== system) {
        system.appendChild(item.el);
      }
    });
  }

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

  function syncEarthCursor(dt = 0) {
    if (!earthCursor || !cursorVisible || placed || isTouchMode) return;
    if (dt > 0) {
      cursorRenderX += (pointerX - cursorRenderX) * 0.36;
      cursorRenderY += (pointerY - cursorRenderY) * 0.36;
      moonAngle += dt * 3.1;
    }
    const mx = Math.cos(moonAngle) * 24;
    const my = Math.sin(moonAngle) * 12;
    const moonDepth = Math.sin(moonAngle);
    earthCursor.style.transform = `translate3d(${cursorRenderX.toFixed(1)}px,${cursorRenderY.toFixed(1)}px,0)`;
    if (moonEl) {
      moonEl.style.zIndex = moonDepth >= 0 ? "3" : "1";
      moonEl.style.transform = `translate3d(${mx.toFixed(1)}px,${my.toFixed(1)}px,0) scale(${(0.76 + (moonDepth + 1) * 0.2).toFixed(2)})`;
    }
  }

  // Immediately show the Earth cursor on desktop and hybrid mouse/trackpad devices so it is visible before any click
  if (!isTouchMode && earthCursor) {
    cursorVisible = true;
    earthCursor.classList.remove("is-hidden");
    earthCursor.classList.add("is-visible");
    syncEarthCursor(0);
  }

  function positionPlanets(dt, now = performance.now()) {
    if (!system) return;
    const isBH = intro.classList.contains("is-blackhole");
    if (sequenceStart > 0 && isBH) return;

    const collapseP = (collapseStart > 0 && !isBH)
      ? Math.min(1, (now - collapseStart) / (COLLAPSE_DURATION * 1000))
      : 0;
    const rScale = collapseP > 0 ? Math.pow(Math.max(0, 1 - collapseP), 2.15) : 1;
    const speedBoost = collapseP > 0 ? (1 + collapseP * 11.5) : 1;
    const collapseFade = collapseP > 0.72 ? Math.max(0, 1 - (collapseP - 0.72) / 0.28) : 1;

    for (let i = 0; i < orbitConfigs.length; i++) {
      const item = orbitConfigs[i];
      if (!item.el) continue;
      if (!(item.isSlot && (slotHovered || launching) && !placed)) {
        item.angle += item.speed * speedBoost * dt;
      }
      const sinA = Math.sin(item.angle);
      const orbitX = Math.cos(item.angle) * item.radiusX * rScale;
      const orbitY = sinA * item.radiusY * rScale;
      // Rotate ONCE from ellipse local coordinates into #intro-system space
      const x = orbitX * cosTilt - orbitY * sinTilt;
      const y = orbitX * sinTilt + orbitY * cosTilt;
      const depthScale = (0.88 + (sinA + 1) * 0.08) * (collapseP > 0 ? (0.14 + 0.86 * Math.pow(Math.max(0, 1 - collapseP), 0.65)) : 1);

      if (item.isSlot) {
        item.el.style.zIndex = sinA >= 0 ? "9" : "4";
        item.el.style.opacity = collapseP > 0 ? collapseFade.toFixed(3) : "";
        item.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(collapseP > 0 ? Math.max(0.08, depthScale) : 1).toFixed(3)})`;
      } else {
        item.el.style.zIndex = sinA >= 0 ? "7" : "3";
        item.el.style.opacity = collapseP > 0 ? collapseFade.toFixed(3) : "";
        // Dynamic Sun-facing terminator direction
        const sunDeg = (Math.atan2(y, x) * 180) / Math.PI + 90;
        item.el.style.setProperty("--sun-angle", `${sunDeg.toFixed(0)}deg`);
        item.el.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${depthScale.toFixed(3)})`;
      }
    }
  }

  positionPlanets(0);

  function animate(now) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    positionPlanets(dt, now);
    spawnSkyFlyby(now);

    syncEarthCursor(dt);

    renderScene(dt, now);
    rafId = requestAnimationFrame(animate);
  }

  const updatePointerTarget = (x, y) => {
    pointerX = x;
    pointerY = y;
    if (!cursorVisible && earthCursor) {
      cursorVisible = true;
      cursorRenderX = pointerX;
      cursorRenderY = pointerY;
      earthCursor.classList.remove("is-hidden");
      earthCursor.classList.add("is-visible");
      syncEarthCursor(0);
    }
    if (slot) {
      const rect = slot.getBoundingClientRect();
      const dist = Math.hypot(pointerX - (rect.left + rect.width / 2), pointerY - (rect.top + rect.height / 2));
      const near = dist < 56;
      slotHovered = near;
      slot.classList.toggle("is-locked", near);
      earthCursor?.classList.toggle("is-over-slot", near);
    }
  };

  const onPointerMove = (event) => {
    if (placed) return;
    if (event.pointerType === "touch") {
      if (!isTouchMode) {
        isTouchMode = true;
        applyTouchCopy();
        cursorVisible = false;
        earthCursor?.classList.remove("is-visible");
        earthCursor?.classList.add("is-hidden");
      }
      return;
    }
    if (isTouchMode && (event.pointerType === "mouse" || event.pointerType === "pen" || !event.pointerType)) {
      isTouchMode = false;
      applyTouchCopy();
    }
    updatePointerTarget(event.clientX, event.clientY);
  };

  const onMouseMoveFallback = (event) => {
    if (placed) return;
    if (isTouchMode) {
      isTouchMode = false;
      applyTouchCopy();
    }
    updatePointerTarget(event.clientX, event.clientY);
  };

  const onMouseLeave = () => {
    slotHovered = false;
    slot?.classList.remove("is-locked");
    earthCursor?.classList.remove("is-over-slot");
  };

  function markIntroPlayed() {
    try { sessionStorage.setItem("orbital.introPlayed.v1", "1"); } catch {}
  }

  function cleanupIntro() {
    running = false;
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("mousemove", onMouseMoveFallback);
    document.removeEventListener("keydown", onKeyDown);
    document.documentElement.removeAttribute("data-force-intro");
    if (isFinePointer()) document.documentElement.classList.remove("is-touch-device");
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
    stopIntroAudio(1650);
    document.documentElement.classList.add("intro-transitioning");
    intro.classList.add("is-exploding");

    setTimeout(() => {
      intro.classList.add("is-final-reveal");
      document.documentElement.classList.add("intro-done");
      document.documentElement.classList.remove("intro-active");
      if (isFinePointer()) document.documentElement.classList.remove("is-touch-device");
      window.dispatchEvent(new CustomEvent("orbital:intro-reveal"));
    }, 180);
    setTimeout(() => {
      cleanupIntro();
      requestAnimationFrame(() => {
        requestAnimationFrame(() => document.documentElement.classList.remove("intro-transitioning"));
      });
    }, 1950);
  }

  function finalizePlacement() {
    if (placed) return;
    placed = true;
    markIntroPlayed();
    launching = false;
    slotHovered = false;
    sequenceStart = performance.now();
    collapseStart = sequenceStart;
    playIntroAudio();
    slot?.classList.add("is-placed");
    earthCursor?.classList.remove("is-visible");
    earthCursor?.classList.add("is-hidden");
    intro.classList.add("is-complete", "is-collapsing");

    if (statusText) statusText.textContent = "ORBIT 03 LOCKED · GRAVITATIONAL COLLAPSE";
    if (instruction) instruction.innerHTML = "Gravitational <span>collapse.</span>";

    setTimeout(() => intro.classList.add("is-beams-in"), 260);
    setTimeout(() => {
      impactStart = performance.now();
      intro.classList.add("is-blackhole");
    }, 1300);
    setTimeout(() => {
      pillarStart = performance.now();
      intro.classList.add("is-pillars");
    }, 3100);
    setTimeout(() => revealSite(false), 6200);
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

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("mousemove", onMouseMoveFallback, { passive: true });
  intro.addEventListener("mouseleave", onMouseLeave);

  rafId = requestAnimationFrame(animate);
})();
