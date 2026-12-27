(() => {
  const replayBtn = document.getElementById("replay-intro-btn");
  replayBtn?.addEventListener("click", () => {
    try {
      sessionStorage.removeItem("orbital.introPlayed.v1");
    } catch {}
    window.location.href = "index.html";
  });

  const intro = document.getElementById("solar-intro");
  if (!intro || !document.documentElement.classList.contains("intro-active")) {
    intro?.remove();
    return;
  }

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
  const lensContext = lensCanvas?.getContext("2d");
  const diskCanvas = document.getElementById("bh-disk-lensing");
  const diskContext = diskCanvas?.getContext("2d");
  const blackHoleCore = document.querySelector(".bh-core");
  const blackHoleHorizon = blackHoleCore?.querySelector(".bh-horizon");
  let lensWidth = window.innerWidth;
  let lensHeight = window.innerHeight;
  let lensDpr = 1;
  let lensStrength = 0;
  let pillarStrength = 0;
  let horizonRadius = 38;
  let lensHasContent = false;
  let diskWidth = 0;
  let diskHeight = 0;
  let diskHorizonRadius = 46;
  let diskHasContent = false;
  let nextLensMeteorAt = 0;
  let isTouchMode = false;

  function resizeLensingCanvas() {
    if (!lensCanvas) return;
    lensWidth = window.innerWidth;
    lensHeight = window.innerHeight;
    lensDpr = Math.min(window.devicePixelRatio || 1, 1.75);
    lensCanvas.width = Math.round(lensWidth * lensDpr);
    lensCanvas.height = Math.round(lensHeight * lensDpr);
    lensCanvas.style.width = `${lensWidth}px`;
    lensCanvas.style.height = `${lensHeight}px`;
    lensContext?.setTransform(lensDpr, 0, 0, lensDpr, 0, 0);
    lensHasContent = false;
    horizonRadius = Math.max(32, Math.min(lensWidth, lensHeight) * 0.062);
    if (diskCanvas && diskContext && blackHoleCore) {
      const cw = Math.max(1, blackHoleCore.offsetWidth || 520);
      const ch = Math.max(1, blackHoleCore.offsetHeight || 340);
      diskWidth = cw;
      diskHeight = ch;
      diskCanvas.width = Math.round(cw * lensDpr);
      diskCanvas.height = Math.round(ch * lensDpr);
      diskContext.setTransform(lensDpr, 0, 0, lensDpr, 0, 0);
      diskHorizonRadius = Math.max(34, (blackHoleHorizon?.offsetWidth ?? 92) / 2);
      diskHasContent = false;
    }
  }

  const lensStarColors = ["#fff0d6", "#9edbff", "#ffffff", "#d8c4ff"];
  const lensStars = Array.from({ length: 112 }, (_, index) => {
    const nearLens = index < 42;
    const angle = Math.random() * Math.PI * 2;
    const radius = (0.06 + Math.random() * 0.24) * Math.min(lensWidth, lensHeight);
    return {
      x: nearLens ? 0.5 + Math.cos(angle) * radius / Math.max(1, lensWidth) : Math.random(),
      y: nearLens ? 0.5 + Math.sin(angle) * radius / Math.max(1, lensHeight) : Math.random(),
      vx: (Math.random() - 0.5) * 0.00035,
      vy: (Math.random() - 0.5) * 0.00035,
      radius: Math.random() * 1.3 + 0.35,
      alpha: Math.random() * 0.48 + 0.3,
      phase: Math.random() * Math.PI * 2,
      color: lensStarColors[index % lensStarColors.length]
    };
  });

  // Differential Keplerian accretion filaments
  const diskFilaments = Array.from({ length: 34 }, (_, i) => {
    const ringT = i / 34;
    return {
      radiusNorm: 1.18 + ringT * 2.95,
      angle: Math.random() * Math.PI * 2,
      arcSpan: 0.45 + Math.random() * 1.15,
      speed: (2.35 / Math.pow(1.18 + ringT * 2.4, 1.38)) * (0.85 + Math.random() * 0.35),
      thickness: 1.1 + (1 - ringT) * 2.8 + Math.random() * 1.1,
      alpha: 0.22 + (1 - ringT * 0.68) * 0.52,
      phase: Math.random() * Math.PI * 2,
      isHot: i % 3 === 0
    };
  });

  // Halo lensed filament arcs bending over and under the shadow
  const haloFilaments = Array.from({ length: 18 }, (_, i) => {
    const t = i / 18;
    return {
      radiusNorm: 1.12 + t * 0.64,
      angle: Math.random() * Math.PI * 2,
      arcSpan: 0.65 + Math.random() * 1.35,
      speed: (1.55 / Math.pow(1.1 + t * 0.7, 1.25)) * (i % 2 === 0 ? 1 : -0.82),
      thickness: 1.0 + (1 - t) * 2.2,
      alpha: 0.25 + (1 - t * 0.6) * 0.5,
      isUpper: i % 2 === 0
    };
  });

  // Spiraling infalling embers with curved trails on the full-screen canvas
  const infallingEmbers = Array.from({ length: 58 }, () => ({
    angle: Math.random() * Math.PI * 2,
    dist: 1.45 + Math.random() * 4.2,
    speed: 0.5 + Math.random() * 0.9,
    infall: 0.22 + Math.random() * 0.42,
    size: 0.8 + Math.random() * 1.9,
    hue: Math.random() < 0.45 ? "cool" : "warm",
    alpha: 0.35 + Math.random() * 0.55
  }));

  // Relativistic polar jet plasma knots surging during .is-pillars
  const jetKnots = Array.from({ length: 24 }, (_, i) => ({
    dir: i % 2 === 0 ? -1 : 1,
    progress: Math.random(),
    speed: 0.65 + Math.random() * 0.85,
    offsetX: (Math.random() - 0.5) * 14,
    size: 2.5 + Math.random() * 6,
    phase: Math.random() * Math.PI * 2
  }));

  // Expanding gravitational wave rings
  const gwRipples = [0, 0.33, 0.66];

  const meteors = [];
  let nextSkyFlybyAt = performance.now() + 700;
  function spawnMeteor() {
    if (meteors.length >= 2) return;
    meteors.push({
      x: Math.random() * window.innerWidth,
      y: -30,
      vx: (Math.random() - 0.5) * 3 + 5,
      vy: Math.random() * 5 + 7,
      alpha: Math.random() * 0.4 + 0.4,
      width: Math.random() * 1.2 + 0.6
    });
  }

  function spawnSkyFlyby(now) {
    if (!introStarfield || now < nextSkyFlybyAt) return;

    const activeFlybys = introStarfield.querySelectorAll(".intro-flyby").length;
    if (activeFlybys >= 3) {
      nextSkyFlybyAt = now + 350;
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

    flyby.className = `intro-flyby${isComet ? " intro-flyby-comet" : ""}`;
    flyby.style.left = `${startX}px`;
    flyby.style.top = `${startY}px`;
    flyby.style.setProperty("--flyby-angle", `${angle}deg`);
    flyby.style.setProperty("--travel-x", `${travelX}px`);
    flyby.style.setProperty("--travel-y", `${travelY}px`);
    flyby.style.setProperty("--flyby-length", `${isComet ? 110 + Math.random() * 80 : 55 + Math.random() * 65}px`);
    flyby.style.setProperty("--flyby-duration", `${duration}ms`);
    flyby.addEventListener("animationend", () => flyby.remove(), { once: true });
    introStarfield.append(flyby);

    nextSkyFlybyAt = now + (isComet ? 3500 + Math.random() * 2000 : 1500 + Math.random() * 1300);
  }

  function dopplerColor(xNorm, alpha) {
    // Approaching left (-1): hot cyan-white; center (0): gold-white; receding right (+1): deep amber-crimson
    const t = Math.max(0, Math.min(1, (xNorm + 1) * 0.5));
    let r;
    let g;
    let b;
    if (t < 0.45) {
      const k = t / 0.45;
      r = Math.round(170 + 85 * k);
      g = Math.round(230 + 22 * k);
      b = Math.round(255 - 15 * k);
    } else {
      const k = (t - 0.45) / 0.55;
      r = Math.round(255 - 24 * k);
      g = Math.round(252 - 138 * k);
      b = Math.round(240 - 188 * k);
    }
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
  }

  function drawDiskArcSlice(ctx, rx, ry, start, end, lineWidth, isFront, now, strength, phaseBoost) {
    const segs = 16;
    const step = (end - start) / segs;
    for (let s = 0; s < segs; s += 1) {
      const a0 = start + step * s;
      const a1 = a0 + step + 0.025;
      const mid = (a0 + a1) * 0.5;
      const sinM = Math.sin(mid);
      // Only draw front (sin >= 0) or back (sin < 0) half for realistic occlusion
      if (isFront ? sinM < -0.04 : sinM > 0.04) continue;
      const xNorm = Math.cos(mid);
      const doppler = 1.18 - xNorm * 0.42;
      const flicker = 0.85 + 0.15 * Math.sin(now * 0.008 + mid * 4 + phaseBoost);
      const fade = (1 - Math.abs(Math.sin((s + 0.5) / segs * Math.PI - Math.PI / 2)) * 0.35);
      const alpha = Math.min(0.95, 0.36 * doppler * flicker * fade * strength * (isFront ? 1.15 : 0.78));
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, a0, a1);
      ctx.strokeStyle = dopplerColor(xNorm, alpha);
      ctx.lineWidth = lineWidth * (0.85 + doppler * 0.25);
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
    const tilt = 0.22 + Math.sin(now * 0.0009) * 0.025 + pillarStrength * 0.05;
    const speedMult = 1 + pillarStrength * 0.95;

    ctx.clearRect(0, 0, diskWidth, diskHeight);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.085 + Math.sin(now * 0.0007) * 0.015);

    // 1. Soft relativistic dual-tone corona behind the entire black hole
    ctx.globalCompositeOperation = "screen";
    const leftGlow = ctx.createRadialGradient(-R * 1.4, 0, R * 0.1, -R * 1.1, 0, R * 3.1);
    leftGlow.addColorStop(0, `rgba(170, 224, 255, ${(0.34 * strength).toFixed(3)})`);
    leftGlow.addColorStop(0.5, `rgba(90, 160, 255, ${(0.14 * strength).toFixed(3)})`);
    leftGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = leftGlow;
    ctx.beginPath();
    ctx.ellipse(-R * 0.8, 0, R * 3.6, R * 1.9, 0, 0, Math.PI * 2);
    ctx.fill();

    const rightGlow = ctx.createRadialGradient(R * 1.25, 0, R * 0.1, R * 1.1, 0, R * 3.2);
    rightGlow.addColorStop(0, `rgba(255, 166, 98, ${(0.32 * strength).toFixed(3)})`);
    rightGlow.addColorStop(0.5, `rgba(214, 88, 42, ${(0.13 * strength).toFixed(3)})`);
    rightGlow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rightGlow;
    ctx.beginPath();
    ctx.ellipse(R * 0.8, 0, R * 3.6, R * 1.9, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Gravitationally lensed upper & lower arches (far side bent over/under the shadow)
    haloFilaments.forEach((f) => {
      f.angle += f.speed * dt * speedMult;
      const rx = R * f.radiusNorm * (f.isUpper ? 1.07 : 1.02);
      const ry = R * (f.isUpper ? f.radiusNorm * 0.98 + 0.08 : f.radiusNorm * 0.86);
      const wobble = Math.sin(now * 0.002 + f.angle * 2) * 0.04;
      const a0 = f.isUpper ? -Math.PI + 0.12 : 0.12;
      const a1 = f.isUpper ? -0.12 : Math.PI - 0.12;
      const arcStart = Math.max(a0, Math.min(a1 - 0.35, a0 + ((Math.sin(f.angle * 0.7) * 0.5 + 0.5) * (a1 - a0 - f.arcSpan))));
      const arcEnd = Math.min(a1, arcStart + f.arcSpan);

      const xNorm = Math.cos((arcStart + arcEnd) * 0.5);
      const archAlpha = f.alpha * strength * (f.isUpper ? 1.08 : 0.66) * (1.15 - xNorm * 0.3);
      ctx.beginPath();
      ctx.ellipse(0, f.isUpper ? -R * 0.06 : R * 0.05, rx * (1 + wobble), ry * (1 - wobble * 0.5), 0, arcStart, arcEnd);
      ctx.strokeStyle = dopplerColor(xNorm, archAlpha);
      ctx.lineWidth = f.thickness * (f.isUpper ? 1.35 : 0.95);
      ctx.lineCap = "round";
      ctx.shadowColor = dopplerColor(xNorm, 0.85);
      ctx.shadowBlur = f.isUpper ? 12 : 8;
      ctx.stroke();
    });

    // Broad glowing lensed upper arch sheen
    const topHaloGrad = ctx.createLinearGradient(-R * 1.6, 0, R * 1.6, 0);
    topHaloGrad.addColorStop(0, `rgba(176, 226, 255, ${(0.56 * strength).toFixed(3)})`);
    topHaloGrad.addColorStop(0.38, `rgba(255, 248, 232, ${(0.82 * strength).toFixed(3)})`);
    topHaloGrad.addColorStop(0.72, `rgba(255, 168, 102, ${(0.52 * strength).toFixed(3)})`);
    topHaloGrad.addColorStop(1, `rgba(205, 80, 42, ${(0.24 * strength).toFixed(3)})`);
    ctx.shadowBlur = 18;
    ctx.shadowColor = "rgba(255, 210, 165, 0.6)";
    ctx.strokeStyle = topHaloGrad;
    ctx.lineWidth = Math.max(5, R * 0.19);
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.05, R * 1.24, R * 1.19, 0, -Math.PI + 0.08, -0.08);
    ctx.stroke();

    // Faint lower lensed arch
    ctx.shadowBlur = 12;
    ctx.globalAlpha = 0.52 * strength;
    ctx.lineWidth = Math.max(3, R * 0.11);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.05, R * 1.18, R * 1.07, 0, 0.14, Math.PI - 0.14);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 3. Back half of the equatorial accretion disk
    diskFilaments.forEach((f) => {
      f.angle += f.speed * dt * speedMult;
      const rx = R * f.radiusNorm;
      const ry = rx * tilt;
      drawDiskArcSlice(ctx, rx, ry, f.angle, f.angle + f.arcSpan, f.thickness * (f.isHot ? 1.25 : 0.9), false, now, strength, f.phase);
    });

    // 4. Event horizon shadow (solid occlusion cutout so rear stays behind!)
    ctx.shadowBlur = 0;
    ctx.globalCompositeOperation = "source-over";
    const shadowGrad = ctx.createRadialGradient(-R * 0.15, -R * 0.1, R * 0.2, 0, 0, R * 1.04);
    shadowGrad.addColorStop(0, "#000000");
    shadowGrad.addColorStop(0.86, "#010104");
    shadowGrad.addColorStop(1, "rgba(0,0,0,0.92)");
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.01, 0, Math.PI * 2);
    ctx.fill();

    // 5. Animated shimmering photon ring with orbiting hotspots
    ctx.globalCompositeOperation = "screen";
    const ringR = R * 1.05;
    const baseRing = ctx.createLinearGradient(-ringR, 0, ringR, 0);
    baseRing.addColorStop(0, `rgba(195, 236, 255, ${(0.95 * strength).toFixed(3)})`);
    baseRing.addColorStop(0.45, `rgba(255, 252, 240, ${(0.98 * strength).toFixed(3)})`);
    baseRing.addColorStop(1, `rgba(255, 162, 92, ${(0.78 * strength).toFixed(3)})`);
    ctx.strokeStyle = baseRing;
    ctx.lineWidth = 2.4 + Math.sin(now * 0.008) * 0.65;
    ctx.shadowColor = "rgba(255, 244, 218, 0.92)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // 3 relativistic caustics orbiting the photon ring
    for (let k = 0; k < 3; k += 1) {
      const ha = now * (0.0026 + k * 0.0005) * (k % 2 === 0 ? 1 : -0.8) + k * 2.1;
      const hx = Math.cos(ha) * ringR;
      const hy = Math.sin(ha) * ringR;
      const hGrad = ctx.createRadialGradient(hx, hy, 0, hx, hy, R * 0.34);
      hGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.9 * strength).toFixed(3)})`);
      hGrad.addColorStop(0.4, dopplerColor(Math.cos(ha), 0.45 * strength));
      hGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.arc(hx, hy, R * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Front half of equatorial accretion disk sweeping IN FRONT of the shadow
    ctx.shadowBlur = 14;
    const frontBandGrad = ctx.createLinearGradient(-R * 3.8, 0, R * 3.8, 0);
    frontBandGrad.addColorStop(0, "rgba(125, 200, 255, 0)");
    frontBandGrad.addColorStop(0.24, `rgba(176, 232, 255, ${(0.88 * strength).toFixed(3)})`);
    frontBandGrad.addColorStop(0.42, `rgba(255, 252, 244, ${(0.96 * strength).toFixed(3)})`);
    frontBandGrad.addColorStop(0.68, `rgba(255, 162, 92, ${(0.76 * strength).toFixed(3)})`);
    frontBandGrad.addColorStop(0.88, `rgba(196, 68, 36, ${(0.34 * strength).toFixed(3)})`);
    frontBandGrad.addColorStop(1, "rgba(150, 35, 20, 0)");
    ctx.strokeStyle = frontBandGrad;
    ctx.lineWidth = Math.max(7, R * 0.24);
    ctx.shadowColor = "rgba(255, 210, 160, 0.72)";
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 2.25, R * 2.25 * tilt, 0, 0.02, Math.PI - 0.02);
    ctx.stroke();

    // Inner bright razor core sweeping across the shadow center
    ctx.lineWidth = Math.max(2.5, R * 0.09);
    ctx.strokeStyle = `rgba(255, 253, 246, ${(0.82 * strength).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * 1.48, R * 1.48 * tilt, 0, 0.03, Math.PI - 0.03);
    ctx.stroke();

    // Swirling differential Keplerian front filaments
    ctx.lineCap = "round";
    ctx.shadowBlur = 7;
    diskFilaments.forEach((f) => {
      const rx = R * f.radiusNorm;
      const ry = rx * tilt;
      drawDiskArcSlice(ctx, rx, ry, f.angle, f.angle + f.arcSpan, f.thickness * (f.isHot ? 1.4 : 1), true, now, strength, f.phase);
    });

    ctx.restore();
  }

  function renderGravitationalLens(dt, now) {
    if (!lensContext) return;
    const isBlackHole = intro.classList.contains("is-blackhole");
    const isPillars = intro.classList.contains("is-pillars");
    const isExploding = intro.classList.contains("is-exploding");
    const active = isBlackHole && !isExploding;

    lensStrength = active
      ? Math.min(1, lensStrength + dt * 2.8)
      : Math.max(0, lensStrength - dt * 3.2);
    pillarStrength = (isPillars && !isExploding)
      ? Math.min(1, pillarStrength + dt * 3.4)
      : Math.max(0, pillarStrength - dt * 3.0);

    renderLensedDisk(active, lensStrength, dt, now);

    const ctx = lensContext;
    if (lensStrength === 0 && !meteors.length) {
      if (lensHasContent) {
        ctx.clearRect(0, 0, lensWidth, lensHeight);
        lensHasContent = false;
      }
      return;
    }

    lensHasContent = true;
    const centerX = lensWidth / 2;
    const centerY = lensHeight / 2;
    const einsteinRadius = Math.max(58, Math.min(lensWidth, lensHeight) * 0.14);
    ctx.clearRect(0, 0, lensWidth, lensHeight);

    if (active && now >= nextLensMeteorAt) {
      spawnMeteor();
      nextLensMeteorAt = now + 900 + Math.random() * 1100;
    }

    // Meteors
    ctx.save();
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx * dt * 60;
      m.y += m.vy * dt * 60;

      ctx.strokeStyle = `rgba(255, 255, 255, ${m.alpha})`;
      ctx.lineWidth = m.width;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 3.2, m.y - m.vy * 3.2);
      ctx.stroke();

      if (m.y > lensHeight + 40 || m.x > lensWidth + 40 || m.x < -40) {
        meteors.splice(i, 1);
      }
    }
    ctx.restore();

    // Expanding gravitational wave spacetime ripples
    if (lensStrength > 0.12) {
      ctx.save();
      gwRipples.forEach((basePhase, idx) => {
        const p = (basePhase + now * (0.00028 + pillarStrength * 0.00022)) % 1;
        const r = horizonRadius * 1.15 + p * Math.min(lensWidth, lensHeight) * 0.48;
        const alpha = (1 - p) * (1 - p) * (0.2 + pillarStrength * 0.18) * lensStrength;
        ctx.strokeStyle = idx % 2 === 0
          ? `rgba(145, 205, 255, ${alpha.toFixed(3)})`
          : `rgba(255, 192, 138, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2 + (1 - p) * 2.2;
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, r * 1.18, r * 0.88, -0.08, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Background stars with Einstein-ring gravitational lensing and tangential shearing
    lensStars.forEach((star) => {
      star.x = (star.x + star.vx * dt * 60 + 1) % 1;
      star.y = (star.y + star.vy * dt * 60 + 1) % 1;

      const sourceX = star.x * lensWidth;
      const sourceY = star.y * lensHeight;
      const dx = sourceX - centerX;
      const dy = sourceY - centerY;
      const sourceRadius = Math.max(1, Math.hypot(dx, dy));

      const root = Math.sqrt(sourceRadius * sourceRadius + 4 * einsteinRadius * einsteinRadius);
      const outerImageRadius = (sourceRadius + root) / 2;
      const scale = 1 + (outerImageRadius / sourceRadius - 1) * lensStrength;

      let imageX = centerX + dx * scale;
      let imageY = centerY + dy * scale;

      // Frame-dragging swirl near the ergosphere
      const frameDrag = Math.min(1, einsteinRadius * 2.8 / (sourceRadius + 16));
      if (lensStrength > 0 && frameDrag > 0.08) {
        const swirlAngle = frameDrag * lensStrength * (0.55 + Math.sin(now * 0.001 + star.phase) * 0.08);
        const cos = Math.cos(swirlAngle);
        const sin = Math.sin(swirlAngle);
        const relX = imageX - centerX;
        const relY = imageY - centerY;
        imageX = centerX + (relX * cos - relY * sin);
        imageY = centerY + (relX * sin + relY * cos);
      }

      const twinkle = 0.78 + Math.sin(now * 0.004 + star.phase) * 0.22;
      ctx.globalAlpha = star.alpha * (0.62 + 0.38 * lensStrength) * twinkle;

      if (lensStrength > 0.25 && sourceRadius < einsteinRadius * 1.9) {
        // Tangential gravitational arc stretch
        const arcAngle = Math.atan2(imageY - centerY, imageX - centerX);
        const distFromCenter = Math.hypot(imageX - centerX, imageY - centerY);
        const stretch = 0.06 + (1 - sourceRadius / (einsteinRadius * 1.9)) * 0.14 * lensStrength;
        ctx.strokeStyle = star.color;
        ctx.lineWidth = star.radius * 1.25;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(centerX, centerY, distFromCenter, arcAngle - stretch, arcAngle + stretch);
        ctx.stroke();
      } else {
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(imageX, imageY, star.radius * (1 + lensStrength * 0.22), 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Spiraling infalling plasma embers with curved motion trails
    if (lensStrength > 0.15) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      infallingEmbers.forEach((p) => {
        const angularVel = p.speed / Math.max(0.85, p.dist * 0.65) * (1 + pillarStrength * 0.85);
        const prevAngle = p.angle;
        const prevDist = p.dist;
        p.angle += angularVel * dt;
        p.dist -= p.infall * (1.2 + (2.6 / Math.max(1, p.dist))) * dt;
        if (p.dist < 1.02) {
          p.dist = 3.6 + Math.random() * 2.8;
          p.angle = Math.random() * Math.PI * 2;
        }
        const rx = horizonRadius * p.dist;
        const ry = rx * 0.42;
        const cosT = Math.cos(-0.085);
        const sinT = Math.sin(-0.085);
        const px = Math.cos(p.angle) * rx;
        const py = Math.sin(p.angle) * ry;
        const sx = centerX + (px * cosT - py * sinT);
        const sy = centerY + (px * sinT + py * cosT);

        const prevRx = horizonRadius * prevDist;
        const prevRy = prevRx * 0.42;
        const ppx = Math.cos(prevAngle) * prevRx;
        const ppy = Math.sin(prevAngle) * prevRy;
        const tx = centerX + (ppx * cosT - ppy * sinT);
        const ty = centerY + (ppx * sinT + ppy * cosT);

        const heatAlpha = p.alpha * lensStrength * Math.min(1, (p.dist - 0.95) * 1.4) * Math.min(1, (6.0 - p.dist) * 0.45);
        ctx.strokeStyle = p.hue === "cool"
          ? `rgba(170, 226, 255, ${heatAlpha.toFixed(3)})`
          : `rgba(255, 184, 118, ${heatAlpha.toFixed(3)})`;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tx + (tx - sx) * 2.2, ty + (ty - sy) * 2.2);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Relativistic polar jet plasma knots erupting along the spin axis
    if (pillarStrength > 0.04) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const jetLen = lensHeight * 0.48;
      jetKnots.forEach((knot) => {
        knot.progress = (knot.progress + knot.speed * dt) % 1;
        const dist = horizonRadius * 0.9 + knot.progress * jetLen;
        const spread = 1 + knot.progress * 2.6;
        const kx = centerX + Math.sin(now * 0.012 + knot.phase + knot.progress * 7) * 5 * spread + knot.offsetX * knot.progress;
        const ky = centerY + knot.dir * dist;
        const alpha = (1 - knot.progress) * pillarStrength * 0.72;
        const g = ctx.createRadialGradient(kx, ky, 0, kx, ky, knot.size * spread);
        g.addColorStop(0, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
        g.addColorStop(0.42, knot.dir < 0
          ? `rgba(130, 210, 255, ${(alpha * 0.65).toFixed(3)})`
          : `rgba(255, 178, 112, ${(alpha * 0.65).toFixed(3)})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(kx, ky, knot.size * spread, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // Outer subtle Einstein lensing halo arcs
    const arcPulse = 0.72 + Math.sin(now * 0.0028) * 0.22;
    const drawLensedArc = (startAngle, endAngle, color, phase) => {
      ctx.beginPath();
      const steps = 48;
      for (let i = 0; i <= steps; i += 1) {
        const angle = startAngle + (endAngle - startAngle) * i / steps;
        const ripple = Math.sin(angle * 4 + now * 0.0025 + phase) * 0.055
          + Math.sin(angle * 7 - now * 0.0032 + phase) * 0.03;
        const radius = einsteinRadius * (1.02 + ripple * 0.85);
        const x = centerX + Math.cos(angle) * radius * 1.12;
        const y = centerY + Math.sin(angle) * radius * 0.94;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = lensStrength * arcPulse * 0.55;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.0 + Math.sin(now * 0.003 + phase) * 0.7;
      ctx.shadowColor = color;
      ctx.shadowBlur = 14;
      ctx.stroke();
    };

    drawLensedArc(-Math.PI + 0.1, -0.1, "#f6c6a2", 0.8);
    drawLensedArc(0.1, Math.PI - 0.1, "#9ed5ff", 2.4);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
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
  window.addEventListener("resize", () => {
    resizeLensingCanvas();
    updateOrbitGeometry();
  }, { passive: true });

  const orbitTilt = -12 * Math.PI / 180;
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

  function positionPlanets(dt) {
    if (!system) return;

    orbitConfigs.forEach((item) => {
      if (!item.el) return;
      if (!(item.isSlot && (slotHovered || launching) && !placed)) {
        item.angle += item.speed * dt;
      }
      const orbitX = Math.cos(item.angle) * item.radiusX;
      const orbitY = Math.sin(item.angle) * item.radiusY;
      const x = orbitX * Math.cos(orbitTilt) - orbitY * Math.sin(orbitTilt);
      const y = orbitX * Math.sin(orbitTilt) + orbitY * Math.cos(orbitTilt);
      if (item.isSlot) {
        item.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      } else {
        item.el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
    });
  }

  function animate(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    positionPlanets(dt);
    spawnSkyFlyby(now);
    renderGravitationalLens(dt, now);

    if (earthCursor && cursorVisible && !placed && !isTouchMode) {
      moonAngle += dt * 3.2;
      const mx = Math.cos(moonAngle) * 18;
      const my = Math.sin(moonAngle) * 18;
      earthCursor.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
      if (moonEl) {
        moonEl.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
      }
    }

    if (document.body.contains(intro)) {
      rafId = requestAnimationFrame(animate);
    }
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
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(pointerX - cx, pointerY - cy);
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
    try {
      sessionStorage.setItem("orbital.introPlayed.v1", "1");
    } catch {}
  }

  function revealSite(immediate = false) {
    if (revealStarted) return;
    revealStarted = true;
    markIntroPlayed();

    if (immediate) {
      document.documentElement.classList.remove("intro-active", "intro-transitioning");
      window.dispatchEvent(new CustomEvent("orbital:intro-reveal"));
      cancelAnimationFrame(rafId);
      intro.remove();
      return;
    }

    document.documentElement.classList.add("intro-transitioning");
    intro.classList.add("is-exploding");

    setTimeout(() => intro.classList.add("is-light-stream"), 300);
    setTimeout(() => intro.classList.add("is-blackout"), 1750);
    setTimeout(() => intro.classList.add("is-final-reveal"), 2150);
    setTimeout(() => {
      document.documentElement.classList.remove("intro-active");
      window.dispatchEvent(new CustomEvent("orbital:intro-reveal"));
      requestAnimationFrame(() => {
        requestAnimationFrame(() => document.documentElement.classList.remove("intro-transitioning"));
      });
      cancelAnimationFrame(rafId);
      intro.remove();
    }, 4400);
  }

  function finalizePlacement() {
    if (placed) return;
    placed = true;
    markIntroPlayed();
    launching = false;
    slotHovered = false;
    slot?.classList.add("is-placed");
    earthCursor?.classList.remove("is-visible");
    intro.classList.add("is-complete");

    if (statusText) statusText.textContent = "ORBIT 03 LOCKED · LOADING COMPLETE";
    if (instruction) instruction.innerHTML = "Loading <span>complete.</span>";

    setTimeout(() => {
      intro.classList.add("is-beams-in");
    }, 350);

    setTimeout(() => {
      intro.classList.add("is-yinyang");
    }, 1100);

    setTimeout(() => {
      intro.classList.add("is-blackhole");
    }, 1900);

    setTimeout(() => {
      intro.classList.add("is-pillars");
    }, 3800);

    setTimeout(() => {
      revealSite(false);
    }, 5400);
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
    flyer.style.transform = "translate3d(0, 0, 0) scale(1)";
    intro.append(flyer);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        flyer.style.transform = `translate3d(${(endX - startX).toFixed(1)}px, ${(endY - startY).toFixed(1)}px, 0) scale(0.92)`;
      });
    });

    setTimeout(() => {
      flyer.remove();
      finalizePlacement();
    }, 480);
  }

  slot?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (isTouchMode) {
      launchEarthFromTouch();
    } else {
      finalizePlacement();
    }
  });
  
  // Also allow clicking anywhere on Orbit 3 or system if user clicks near slot
  system?.addEventListener("click", (e) => {
    if (!placed && (e.target.closest("#earth-slot") || e.target.closest(".orbit-3"))) {
      if (isTouchMode) {
        launchEarthFromTouch();
      } else {
        finalizePlacement();
      }
    }
  });
  touchDock?.addEventListener("click", launchEarthFromTouch);
  skipBtn?.addEventListener("click", () => revealSite(true));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.contains(intro)) {
      revealSite(true);
    }
  });

  intro.addEventListener("pointermove", onPointerMove, { passive: true });
  intro.addEventListener("mouseleave", onMouseLeave);

  rafId = requestAnimationFrame(animate);
})();
