(() => {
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
  const lensPulse = 1;
  let horizonRadius = 30;
  let lastLensDrawAt = 0;
  let lensHasContent = false;
  let diskWidth = 0;
  let diskHeight = 0;
  let diskHorizonRadius = 42;
  let diskImageData = null;
  let diskHasContent = false;
  let lastDiskDrawAt = 0;
  let nextLensMeteorAt = 0;
  let isTouchMode = false;

  function resizeLensingCanvas() {
    if (!lensCanvas) return;
    lensWidth = window.innerWidth;
    lensHeight = window.innerHeight;
    lensDpr = Math.min(window.devicePixelRatio || 1, 1.25);
    lensCanvas.width = Math.round(lensWidth * lensDpr);
    lensCanvas.height = Math.round(lensHeight * lensDpr);
    lensCanvas.style.width = `${lensWidth}px`;
    lensCanvas.style.height = `${lensHeight}px`;
    lensContext?.setTransform(lensDpr, 0, 0, lensDpr, 0, 0);
    lensHasContent = false;
    horizonRadius = Math.max(24, Math.min(lensWidth, lensHeight) * 0.05);
    if (diskCanvas && diskContext && blackHoleCore) {
      diskWidth = Math.max(1, Math.round(blackHoleCore.offsetWidth * lensDpr));
      diskHeight = Math.max(1, Math.round(blackHoleCore.offsetHeight * lensDpr));
      diskCanvas.width = diskWidth;
      diskCanvas.height = diskHeight;
      diskImageData = diskContext.createImageData(diskWidth, diskHeight);
      diskHorizonRadius = (blackHoleHorizon?.offsetWidth ?? 84) / 2;
      diskHasContent = false;
    }
  }

  const lensStarColors = ["#fff0d6", "#9edbff", "#ffffff"];
  const lensStars = Array.from({ length: 72 }, (_, index) => {
    const nearLens = index < 24;
    const angle = Math.random() * Math.PI * 2;
    const radius = (0.05 + Math.random() * 0.2) * Math.min(lensWidth, lensHeight);
    return {
      x: nearLens ? 0.5 + Math.cos(angle) * radius / lensWidth : Math.random(),
      y: nearLens ? 0.5 + Math.sin(angle) * radius / lensHeight : Math.random(),
      vx: (Math.random() - 0.5) * 0.0004,
      vy: (Math.random() - 0.5) * 0.0004,
      radius: Math.random() * 1.1 + .3,
      alpha: Math.random() * .4 + .3,
      phase: Math.random() * Math.PI * 2,
      color: lensStarColors[Math.floor(Math.random() * lensStarColors.length)]
    };
  });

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

  function renderLensedDisk(active, strength, now) {
    if (!diskCanvas || !diskContext || !diskImageData) return;
    if (!active || strength <= 0) {
      if (diskHasContent) {
        diskContext.clearRect(0, 0, diskWidth, diskHeight);
        diskHasContent = false;
      }
      return;
    }
    if (now - lastDiskDrawAt < 1000 / 30) return;
    lastDiskDrawAt = now;
    diskHasContent = true;

    const data = diskImageData.data;
    const R = diskHorizonRadius;
    const step = (a, b, v) => {
      const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    for (let py = 0; py < diskHeight; py += 1) {
      const y = (py + 0.5 - diskHeight / 2) / lensDpr;
      for (let px = 0; px < diskWidth; px += 1) {
        const x = (px + 0.5 - diskWidth / 2) / lensDpr;
        const r = Math.hypot(x, y) / R;
        // Halo: far side of the disk bent over (bright) and under (faint) the shadow.
        const width = y < 0 ? 0.26 : 0.13;
        const halo = Math.exp(-(((r - 1.4) / width) ** 2)) * (y < 0 ? 0.95 : 0.5) * step(1.02, 1.1, r);
        // Near side: a thin flat band crossing in front of the shadow.
        const d = Math.hypot(x / (R * 3.9), y / (R * 0.5));
        let band = step(0.24, 0.42, d) * (1 - step(0.6, 1, d));
        if (y < 0) band *= step(1, 1.15, r);
        const swirl = 0.9 + 0.1 * Math.sin(d * 38 + Math.atan2(y * 7, x) * 3 - now * 0.004);
        const light = Math.min(1, (halo + band * 1.15) * swirl * (1 - 0.3 * x / (R * 3.9)) * strength);
        const i = (py * diskWidth + px) * 4;
        data[i] = 255;
        data[i + 1] = 130 + light * 120;
        data[i + 2] = 70 + light * light * 170;
        data[i + 3] = light * 255;
      }
    }
    diskContext.putImageData(diskImageData, 0, 0);
  }

  function renderGravitationalLens(dt, now) {
    if (!lensContext) return;
    const active = intro.classList.contains("is-blackhole") && !intro.classList.contains("is-exploding");
    lensStrength = active
      ? Math.min(1, lensStrength + dt * 3.5)
      : Math.max(0, lensStrength - dt * 3.0);
    renderLensedDisk(active, lensStrength, now);

    const ctx = lensContext;
    if (lensStrength === 0 && !meteors.length) {
      if (lensHasContent) {
        ctx.clearRect(0, 0, lensWidth, lensHeight);
        lensHasContent = false;
      }
      return;
    }
    if (now - lastLensDrawAt < 1000 / 30) return;

    const renderDt = lastLensDrawAt ? Math.min(0.1, (now - lastLensDrawAt) / 1000) : dt;
    lastLensDrawAt = now;
    lensHasContent = true;
    const centerX = lensWidth / 2;
    const centerY = lensHeight / 2;
    const einsteinRadius = Math.max(34, Math.min(lensWidth, lensHeight) * .11);
    ctx.clearRect(0, 0, lensWidth, lensHeight);

    if (active && now >= nextLensMeteorAt) {
      spawnMeteor();
      nextLensMeteorAt = now + 1200 + Math.random() * 1400;
    }

    ctx.save();
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx * renderDt * 60;
      m.y += m.vy * renderDt * 60;

      ctx.strokeStyle = `rgba(255, 255, 255, ${m.alpha})`;
      ctx.lineWidth = m.width;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 3, m.y - m.vy * 3);
      ctx.stroke();

      if (m.y > lensHeight + 40 || m.x > lensWidth + 40 || m.x < -40) {
        meteors.splice(i, 1);
      }
    }
    ctx.restore();

    // Render stars and gravitational lensing distortion
    lensStars.forEach((star) => {
      star.x = (star.x + star.vx * renderDt * 60 + 1) % 1;
      star.y = (star.y + star.vy * renderDt * 60 + 1) % 1;

      const sourceX = star.x * lensWidth;
      const sourceY = star.y * lensHeight;
      const dx = sourceX - centerX;
      const dy = sourceY - centerY;
      const sourceRadius = Math.max(1, Math.hypot(dx, dy));
      
      const root = Math.sqrt(sourceRadius * sourceRadius + 4 * einsteinRadius * einsteinRadius);
      const outerImageRadius = (sourceRadius + root) / 2;
      const scale = 1 + (outerImageRadius / sourceRadius - 1) * lensStrength;
      
      // Additional swirling distortion near horizon
      let imageX = centerX + dx * scale;
      let imageY = centerY + dy * scale;
      
      if (lensStrength > 0 && sourceRadius < einsteinRadius * 3) {
        const swirlAngle = (einsteinRadius / (sourceRadius + 10)) * lensStrength * 0.42;
        const cos = Math.cos(swirlAngle);
        const sin = Math.sin(swirlAngle);
        const relX = imageX - centerX;
        const relY = imageY - centerY;
        imageX = centerX + (relX * cos - relY * sin);
        imageY = centerY + (relX * sin + relY * cos);
      }

      const twinkle = .82 + Math.sin(now * .003 + star.phase) * .18;

      ctx.globalAlpha = star.alpha * (0.6 + 0.4 * lensStrength) * twinkle;
      ctx.fillStyle = star.color;
      ctx.shadowColor = star.color;
      ctx.shadowBlur = star.radius > 1 ? 3 * lensStrength : 0;
      ctx.beginPath();
      ctx.arc(imageX, imageY, star.radius * (1 + lensStrength * 0.2), 0, Math.PI * 2);
      ctx.fill();

      // Einstein ring secondary faint image inside critical radius
      const innerImageRadius = (sourceRadius - root) / 2;
      if (lensStrength > 0.2 && sourceRadius < einsteinRadius * 2.5 && Math.abs(innerImageRadius) > horizonRadius * 0.95) {
        ctx.globalAlpha *= .45 * lensStrength;
        ctx.beginPath();
        ctx.arc(
          centerX + dx / sourceRadius * Math.abs(innerImageRadius),
          centerY + dy / sourceRadius * Math.abs(innerImageRadius),
          star.radius * .8,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    });

    if (lensStrength === 0) return;

    const arcPulse = .75 + Math.sin(now * .0021) * .2;
    const drawLensedArc = (startAngle, endAngle, color, phase) => {
      ctx.beginPath();
      const steps = 48;
      for (let i = 0; i <= steps; i += 1) {
        const angle = startAngle + (endAngle - startAngle) * i / steps;
        const ripple = Math.sin(angle * 3 + now * .0012 + phase) * .07
          + Math.sin(angle * 6 - now * .0018 + phase) * .035;
        const radius = einsteinRadius * (1.02 + ripple * .7) * lensPulse;
        const x = centerX + Math.cos(angle) * radius * 1.06;
        const y = centerY + Math.sin(angle) * radius * .96;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = lensStrength * arcPulse;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.8 + Math.sin(now * .0018 + phase) * .9;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.stroke();
    };

    drawLensedArc(-Math.PI + .08, -.08, "#f0c2a4", 0.8);
    drawLensedArc(.08, Math.PI - .08, "#b2cdef", 2.4);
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
    }, 2200);

    setTimeout(() => {
      intro.classList.add("is-pillars");
    }, 3250);

    setTimeout(() => {
      revealSite(false);
    }, 4200);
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
