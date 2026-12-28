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
  const prefetched = new Set();
  const supportsViewTransition = "startViewTransition" in document && CSS.supports("view-transition-name: orbital-dock");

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
    } catch {}
  };

  document.addEventListener("pointerenter", (event) => {
    const link = event.target.closest?.("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    const raw = link.getAttribute("href");
    if (!raw || raw.startsWith("#") || raw.startsWith("mailto:") || raw.startsWith("tel:")) return;
    prefetchUrl(link.href);
  }, { capture: true, passive: true });

  if (prefersReducedMotion) return;

  const veil = document.createElement("div");
  veil.className = "orbital-lens-veil";
  veil.setAttribute("aria-hidden", "true");

  const beam = document.createElement("div");
  beam.className = "orbital-lens-beam";
  beam.setAttribute("aria-hidden", "true");

  document.body.append(veil, beam);

  let navigating = false;
  window.addEventListener("pageshow", () => {
    navigating = false;
    document.documentElement.classList.remove("is-nav-leaving");
    veil.classList.remove("is-active");
    beam.classList.remove("is-active");
  });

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

    const xPct = `${Math.round((event.clientX / Math.max(1, window.innerWidth)) * 100)}%`;
    const yPct = `${Math.round((event.clientY / Math.max(1, window.innerHeight)) * 100)}%`;
    veil.style.setProperty("--tx", xPct);
    veil.style.setProperty("--ty", yPct);

    // Native cross-document View Transitions handle the morph without any delay or blank screen
    if (supportsViewTransition) {
      beam.classList.add("is-active");
      return;
    }

    event.preventDefault();
    if (navigating) return;
    navigating = true;

    veil.classList.add("is-active");
    beam.classList.add("is-active");
    document.documentElement.classList.add("is-nav-leaving");

    setTimeout(() => {
      window.location.href = url.href;
    }, 170);
  });
}
