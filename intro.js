(() => {
  const replayBtn = document.getElementById("replay-intro-btn");
  replayBtn?.addEventListener("click", () => {
    try { sessionStorage.removeItem("orbital.introPlayed.v1"); } catch {}
    window.location.href = "index.html";
  });

  const intro = document.getElementById("solar-intro");
  if (!intro || !document.documentElement.classList.contains("intro-active")) {
    intro?.remove();
    return;
  }

  // Respect user Reduced Motion preference immediately
  if (document.documentElement.dataset.motion === "reduced") {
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
  let lensStrength = 0;
  let pillarStrength = 0;
  let vortexStrength = 0;
  let waveStrength = 0;
  let gridWarpTime = 0;
  let gwPhase = 0;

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
    const leftGlow = ctx.createRadialGradient(-R * 1.25, 0, R * 0.08, -R * 1.05, 0, R * 3.0);
    leftGlow.addColorStop(0, "rgba(166,222,255,0.30)");
    leftGlow.addColorStop(0.5, "rgba(92,160,255,0.12)");
    leftGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = leftGlow;
    ctx.beginPath();
    ctx.ellipse(-R * 0.8, 0, R * 3.4, R * 1.85, 0, 0, Math.PI * 2);
    ctx.fill();

    const rightGlow = ctx.createRadialGradient(R * 1.2, 0, R * 0.08, R * 1.05, 0, R * 3.1);
    rightGlow.addColorStop(0, "rgba(232,185,79,0.32)");
    rightGlow.addColorStop(0.5, "rgba(208,108,42,0.12)");
    rightGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rightGlow;
    ctx.beginPath();
    ctx.ellipse(R * 0.8, 0, R * 3.4, R * 1.85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lensed upper & lower arches (layered glow + crisp core)
    const topHaloGrad = ctx.createLinearGradient(-R * 1.6, 0, R * 1.6, 0);
    topHaloGrad.addColorStop(0, "rgba(166,222,255,0.50)");
    topHaloGrad.addColorStop(0.38, "rgba(255,248,230,0.85)");
    topHaloGrad.addColorStop(0.72, "rgba(232,185,79,0.55)");
    topHaloGrad.addColorStop(1, "rgba(196,90,42,0.20)");
    ctx.strokeStyle = topHaloGrad;
    ctx.lineCap = "round";

    ctx.globalAlpha = 0.25;
    ctx.lineWidth = Math.max(14, R * 0.40);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.05, R * 1.24, R * 1.19, 0, -Math.PI + 0.08, -0.08);
    ctx.stroke();

    ctx.globalAlpha = 0.90;
    ctx.lineWidth = Math.max(4.5, R * 0.16);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.05, R * 1.24, R * 1.19, 0, -Math.PI + 0.08, -0.08);
    ctx.stroke();

    ctx.globalAlpha = 0.16;
    ctx.lineWidth = Math.max(10, R * 0.28);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.05, R * 1.18, R * 1.07, 0, 0.14, Math.PI - 0.14);
    ctx.stroke();

    ctx.globalAlpha = 0.48;
    ctx.lineWidth = Math.max(2.8, R * 0.10);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.05, R * 1.18, R * 1.07, 0, 0.14, Math.PI - 0.14);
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

    const frontGrad = fctx.createLinearGradient(-R * 2.8, 0, R * 2.8, 0);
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
    fctx.ellipse(0, 0, R * 2.34, R * 2.34 * 0.23, 0, 0.02, Math.PI - 0.02);
    fctx.stroke();

    fctx.globalAlpha = 0.88;
    fctx.lineWidth = Math.max(5.5, R * 0.17);
    fctx.beginPath();
    fctx.ellipse(0, 0, R * 2.26, R * 2.26 * 0.23, 0, 0.02, Math.PI - 0.02);
    fctx.stroke();

    fctx.globalAlpha = 0.94;
    fctx.strokeStyle = "rgba(255,253,246,0.92)";
    fctx.lineWidth = Math.max(2, R * 0.075);
    fctx.beginPath();
    fctx.ellipse(0, 0, R * 1.56, R * 1.56 * 0.23, 0, 0.06, Math.PI - 0.06);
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
    horizonRadius = Math.max(36, Math.min(lensWidth, lensHeight) * 0.064);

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
  // PHASE 1: Twin Horizontal Energy Beams -> Seamless Yin-Yang Spiral Vortex!
  // Both left and right beams rush toward center, curve into twin S-shaped
  // Yin-Yang arms with opposite glowing seed cores, spin faster & tighten
  // smoothly directly into the black hole photon ring — zero broken arcs!
  // =========================================================================
  function drawYinYangConvergence(ctx, elapsed, cx, cy) {
    // Elapsed seconds since finalizePlacement():
    //   0.00 - 0.70s: beams rush in horizontally from left & right edges
    //   0.65 - 2.15s: tips hook & wrap into a smooth spinning Yin-Yang vortex
    //   2.05 - 2.65s: vortex tightens seamlessly into the black hole horizon!
    if (elapsed <= 0 || elapsed > 2.85) return;

    const beamInT = easeOutCubic(elapsed / 0.72);
    const wrapT = easeInOutCubic((elapsed - 0.52) / 0.95);
    const tightenT = easeInOutCubic((elapsed - 1.95) / 0.70);
    const fadeOut = 1 - easeInOutCubic((elapsed - 2.18) / 0.58);

    const spinAngle = (elapsed > 0.45)
      ? Math.pow(Math.max(0, elapsed - 0.45), 1.85) * 2.45
      : 0;

    const ringRadius = Math.max(
      horizonRadius * 0.98,
      (Math.min(lensWidth, lensHeight) * 0.145) * (1 - tightenT * 0.55)
    );
    const outerReach = (lensWidth * 0.52) * (1 - wrapT * 0.86);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.lineCap = "round";

    // Draw the two opposing converging lines + their smooth spiral Yin-Yang tails
    const drawArm = (sign, primaryColor, glowColor, seedSprite) => {
      // 1) Outer straight incoming beam from screen edge that smoothly retracts as spin grows
      if (outerReach > 16) {
        const startX = cx + sign * (lensWidth * 0.52);
        const targetX = cx + sign * (ringRadius + outerReach * 0.25);
        const curX = startX + (targetX - startX) * beamInT;
        const tailFade = (1 - wrapT * 0.75) * fadeOut;

        if (tailFade > 0.02) {
          const beamX0 = cx + sign * Math.max(ringRadius * 1.15, (lensWidth * 0.52) * (1 - beamInT * 0.12));
          const beamX1 = curX;
          const g = ctx.createLinearGradient(beamX0, cy, beamX1, cy);
          g.addColorStop(0, "rgba(255,255,255,0)");
          g.addColorStop(0.55, primaryColor.replace("ALPHA", (0.55 * tailFade).toFixed(2)));
          g.addColorStop(1, `rgba(255,255,255,${(0.95 * tailFade).toFixed(2)})`);

          ctx.strokeStyle = glowColor.replace("ALPHA", (0.28 * tailFade).toFixed(2));
          ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(beamX0, cy);
          ctx.lineTo(beamX1, cy);
          ctx.stroke();

          ctx.strokeStyle = g;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(beamX0, cy);
          ctx.lineTo(beamX1, cy);
          ctx.stroke();
        }
      }

      // 2) Flowing S-curved Yin-Yang spiral lobe (starts straight, curves organically into a half Yin-Yang!)
      const alpha = fadeOut * Math.min(1, beamInT * 1.4);
      if (alpha <= 0.01) return;

      const baseAngle = sign > 0 ? 0 : Math.PI;
      const rot = baseAngle + spinAngle;
      const pts = 32;
      const arcLen = Math.PI * (0.12 + wrapT * 0.94);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      // Soft outer ribbon glow
      ctx.strokeStyle = glowColor.replace("ALPHA", (0.30 * alpha).toFixed(2));
      ctx.lineWidth = 13 * (1 - tightenT * 0.35);
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const u = i / pts;
        // Blend from straight horizontal incoming ray to a true logarithmic Yin-Yang spiral wrap
        const straightR = ringRadius + (1 - u) * outerReach * 0.55;
        const spiralR = ringRadius * (1.0 - 0.14 * Math.sin(u * Math.PI)) * (1 - tightenT * 0.04);
        const r = straightR + (spiralR - straightR) * wrapT;
        const a = u * arcLen;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Bright tapered core ribbon
      ctx.strokeStyle = primaryColor.replace("ALPHA", (0.94 * alpha).toFixed(2));
      ctx.lineWidth = 3.2 * (1 + wrapT * 0.4 - tightenT * 0.2);
      ctx.stroke();

      // Inner crisp Yin-Yang S-curve divider sweeping across the center
      if (wrapT > 0.12) {
        const sAlpha = alpha * easeOutCubic((wrapT - 0.12) / 0.65) * (1 - tightenT * 0.55);
        ctx.strokeStyle = `rgba(255,253,245,${(0.75 * sAlpha).toFixed(2)})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(ringRadius * 0.5, 0, ringRadius * 0.5, 0, Math.PI, true);
        ctx.stroke();
      }

      // Luminous glowing seed core inside each Yin-Yang lobe
      const seedDist = ringRadius * (0.5 + (1 - wrapT) * 0.55);
      const seedAngle = arcLen * 0.58;
      const sx = Math.cos(seedAngle) * seedDist;
      const sy = Math.sin(seedAngle) * seedDist;
      const seedSize = (22 + wrapT * 14) * (1 - tightenT * 0.25);
      ctx.globalAlpha = alpha * (0.55 + wrapT * 0.45);
      ctx.drawImage(seedSprite, sx - seedSize / 2, sy - seedSize / 2, seedSize, seedSize);
      ctx.globalAlpha = 1;

      ctx.restore();
    };

    // Left arm: cool ice-blue/white | Right arm: warm anodized gold/ivory
    drawArm(-1, "rgba(218,242,255,ALPHA)", "rgba(96,192,255,ALPHA)", spriteGold);
    drawArm(1, "rgba(255,238,200,ALPHA)", "rgba(232,185,79,ALPHA)", spriteCool);

    // Subtle central pinch brightening as the two arms lock into the event horizon
    if (wrapT > 0.35) {
      const pinchSize = horizonRadius * (1.2 + (1 - tightenT) * 0.8);
      ctx.globalAlpha = fadeOut * easeOutCubic((wrapT - 0.35) / 0.6) * 0.65;
      ctx.drawImage(spriteCaustic, cx - pinchSize / 2, cy - pinchSize / 2, pinchSize, pinchSize);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  // =========================================================================
  // PHASE 2: Smooth Gravitational Waves & Warped Spacetime Fabric (NO BLINK!)
  // =========================================================================
  function drawGravitationalWaves(ctx, cx, cy, strength, dt) {
    if (strength <= 0.01) return;
    gwPhase = (gwPhase + dt * (0.34 + pillarStrength * 0.24)) % 1;
    gridWarpTime += dt * (1.9 + pillarStrength * 1.1);

    const maxR = Math.hypot(lensWidth, lensHeight) * 0.54;
    const minR = horizonRadius * 1.12;
    const waveCount = lowSpec ? 3 : 5;

    ctx.save();
    // 1) Faint warped spacetime coordinate grid bending smoothly around the black hole & crests
    const gridSpacing = lowSpec ? 72 : 58;
    const halfCols = Math.ceil(lensWidth / gridSpacing / 2) + 1;
    const halfRows = Math.ceil(lensHeight / gridSpacing / 2) + 1;
    ctx.strokeStyle = `rgba(215,192,138,${(0.085 * strength).toFixed(3)})`;
    ctx.lineWidth = 1;

    const warpPoint = (wx, wy) => {
      const dx = wx - cx;
      const dy = wy - cy;
      const d = Math.hypot(dx, dy) + 1;
      // Smooth radial pull + traveling sinusoidal spacetime ripple
      const pull = (horizonRadius * horizonRadius * 1.55) / (d + horizonRadius * 1.2);
      const wave = Math.sin(d * 0.032 - gridWarpTime * 3.1) * Math.exp(-d / (maxR * 0.72)) * 9.5 * strength;
      const disp = (wave - pull * 0.55);
      return [wx + (dx / d) * disp, wy + (dy / d) * disp];
    };

    const stepPx = lowSpec ? 36 : 28;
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

    // 2) True quadrupole gravitational wave crests (h+ polarization cos(2θ) oval breathing!)
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < waveCount; i++) {
      const p = (gwPhase + i / waveCount) % 1;
      const easeR = minR + (maxR - minR) * Math.pow(p, 0.88);
      // Smooth fade-in from horizon AND smooth fade-out at edge => ZERO blinking/popping!
      const env = Math.sin(p * Math.PI);
      const alpha = env * env * (0.26 + pillarStrength * 0.14) * strength;
      if (alpha < 0.01) continue;

      const strain = 0.085 * (1 - p * 0.45);
      const segs = 48;
      ctx.beginPath();
      for (let s = 0; s <= segs; s++) {
        const theta = (s / segs) * Math.PI * 2;
        const quad = 1 + strain * Math.cos(theta * 2 - gridWarpTime * 1.6);
        const rx = easeR * 1.12 * quad;
        const ry = easeR * 0.88 / quad;
        const x = cx + Math.cos(theta) * rx;
        const y = cy + Math.sin(theta) * ry;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 2 === 0
        ? `rgba(232,196,118,${alpha.toFixed(3)})`
        : `rgba(148,210,255,${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.1 + env * 1.9;
      ctx.stroke();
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
      ? (isExploding ? Math.max(0, waveStrength - dt * 1.4) : Math.min(1, waveStrength + dt * 1.15))
      : 0;
    vortexStrength = (sequenceStart > 0 && elapsed < 2.85) ? 1 : 0;

    renderLensedDisk(bhActive, lensStrength, dt, now);

    if (lensStrength <= 0.01 && waveStrength <= 0.01 && vortexStrength === 0) {
      if (lensHasContent) {
        ctx.clearRect(0, 0, lensWidth, lensHeight);
        lensHasContent = false;
      }
      return;
    }

    lensHasContent = true;
    ctx.clearRect(0, 0, lensWidth, lensHeight);

    // Gravitational waves & warped spacetime grid (smooth sinusoidal fade — zero blink!)
    if (waveStrength > 0.01) {
      drawGravitationalWaves(ctx, cx, cy, waveStrength, dt);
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

    // Relativistic polar jet plasma knots during .is-pillars
    if (pillarStrength > 0.04) {
      const jetLen = lensHeight * 0.46;
      for (let i = 0; i < jetKnots.length; i++) {
        const knot = jetKnots[i];
        knot.progress = (knot.progress + knot.speed * dt) % 1;
        const dist = horizonRadius * 0.92 + knot.progress * jetLen;
        const spread = 1 + knot.progress * 1.9;
        const kx = cx + Math.sin(now * 0.008 + knot.phase + knot.progress * 5) * 4 * spread + knot.offsetX * knot.progress;
        const ky = cy + knot.dir * dist;
        const s = knot.size * spread;
        const env = Math.sin(knot.progress * Math.PI);
        ctx.globalAlpha = env * pillarStrength * 0.72;
        ctx.drawImage(knot.dir < 0 ? spriteCool : spriteGold, kx - s / 2, ky - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    }

    // Twin Yin-Yang converging beams drawn cleanly on top during birth sequence!
    if (vortexStrength > 0) {
      drawYinYangConvergence(ctx, elapsed, cx, cy);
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
    intro.remove();
  }

  function revealSite(immediate = false) {
    if (revealStarted) return;
    revealStarted = true;
    markIntroPlayed();

    if (immediate) {
      document.documentElement.classList.remove("intro-active", "intro-transitioning");
      window.dispatchEvent(new CustomEvent("orbital:intro-reveal"));
      cleanupIntro();
      return;
    }

    document.documentElement.classList.add("intro-transitioning");
    intro.classList.add("is-exploding");

    // Smooth single-wave reveal with ZERO abrupt blackout flash/blink!
    setTimeout(() => intro.classList.add("is-final-reveal"), 620);
    setTimeout(() => {
      document.documentElement.classList.remove("intro-active");
      window.dispatchEvent(new CustomEvent("orbital:intro-reveal"));
      requestAnimationFrame(() => {
        requestAnimationFrame(() => document.documentElement.classList.remove("intro-transitioning"));
      });
      cleanupIntro();
    }, 1850);
  }

  function finalizePlacement() {
    if (placed) return;
    placed = true;
    markIntroPlayed();
    launching = false;
    slotHovered = false;
    sequenceStart = performance.now();
    slot?.classList.add("is-placed");
    earthCursor?.classList.remove("is-visible");
    intro.classList.add("is-complete");

    if (statusText) statusText.textContent = "ORBIT 03 LOCKED · ALIGNING SINGULARITY";
    if (instruction) instruction.innerHTML = "Gravitational <span>alignment.</span>";

    // Phase timings seamlessly matched to drawYinYangConvergence():
    //   0.0 - 2.2s: twin beams converge from left/right & spin in a Yin-Yang spiral vortex
    //   2.1s:       black hole condenses smoothly directly out of the vortex center!
    //   3.9s:       polar relativistic jets erupt + gravitational waves breathe outward
    //   5.9s:       smooth shockwave reveal directly into the site (no blinking!)
    setTimeout(() => intro.classList.add("is-beams-in"), 40);
    setTimeout(() => intro.classList.add("is-blackhole"), 2050);
    setTimeout(() => intro.classList.add("is-pillars"), 3900);
    setTimeout(() => revealSite(false), 5900);
  }

  function launchEarthFromTouch() {
    if (placed || launching) return;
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
