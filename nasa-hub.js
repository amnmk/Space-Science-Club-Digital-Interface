(() => {
  const EMBED_APPS = [
    // NASA Eyes (7 verified embeddable apps)
    {
      id: "solar-system",
      group: "nasa",
      source: "NASA JPL · 3D Live",
      title: "NASA Eyes on the Solar System",
      short: "Explore planets, moons, dwarf worlds, and active spacecraft positions in real time.",
      url: "https://eyes.nasa.gov/apps/solar-system/",
      tip: "Drag to orbit, scroll to zoom, and click any planet or spacecraft inside the viewer."
    },
    {
      id: "exo",
      group: "nasa",
      source: "NASA JPL · Exoplanets",
      title: "NASA Eyes on Exoplanets",
      short: "Travel across thousands of discovered alien star systems, habitable zones, and multi-planet worlds.",
      url: "https://eyes.nasa.gov/apps/exo/",
      tip: "Use the filter panel inside NASA Eyes to jump to Earth-sized or TRAPPIST-1 worlds."
    },
    {
      id: "asteroids",
      group: "nasa",
      source: "NASA JPL · Planetary Defense",
      title: "NASA Eyes on Asteroids",
      short: "Track real near-Earth asteroids, comets, and upcoming close-approach flybys in 3D.",
      url: "https://eyes.nasa.gov/apps/asteroids/",
      tip: "Check the Asteroid Watch tab for the next close approach to Earth."
    },
    {
      id: "earth",
      group: "nasa",
      source: "NASA JPL · Earth Fleet",
      title: "NASA Eyes on the Earth",
      short: "Follow live Earth-observing satellites and inspect global CO₂, gravity, temperature, and water data.",
      url: "https://eyes.nasa.gov/apps/earth/",
      tip: "Pick Vital Signs inside the viewer to wrap live satellite layers onto Earth."
    },
    {
      id: "mars2020",
      group: "nasa",
      source: "NASA JPL · Mars Surface",
      title: "NASA Mars 2020 (Perseverance)",
      short: "Inspect Perseverance’s landing path in Jezero Crater and relive Ingenuity’s historic helicopter flights.",
      url: "https://eyes.nasa.gov/apps/mars2020/",
      tip: "Switch camera angles to watch the sky-crane descent and rover traverse."
    },
    {
      id: "orrery",
      group: "nasa",
      source: "NASA JPL · Classic Orrery",
      title: "NASA 3D Orrery",
      short: "A streamlined orbital clock displaying planetary tracks, comets, and spacecraft trajectories cleanly.",
      url: "https://eyes.nasa.gov/apps/orrery/",
      tip: "Adjust playback speed to watch inner planets lap the outer gas giants."
    },
    {
      id: "dsn",
      group: "nasa",
      source: "NASA JPL · Live Telemetry",
      title: "Deep Space Network Now",
      short: "Watch which Goldstone, Madrid, and Canberra dishes are talking to Voyager, JWST, and Mars right now.",
      url: "https://eyes.nasa.gov/dsn/dsn.html",
      tip: "Click any active antenna dish to inspect signal frequency, data rate, and range."
    },
    // PhET Interactive HTML5 Physics Sims (6 verified embeddable sims)
    {
      id: "gravity-and-orbits",
      group: "phet",
      source: "PhET · Orbital Physics",
      title: "Gravity and Orbits",
      short: "Move the Sun, Earth, Moon, and Space Station to see gravity vectors, velocity arrows, and orbital paths.",
      url: "https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_en.html",
      tip: "Turn Gravity off mid-orbit to see Newton’s First Law send the planet in a straight line."
    },
    {
      id: "my-solar-system",
      group: "phet",
      source: "PhET · N-Body Builder",
      title: "My Solar System",
      short: "Build custom multi-star and planet systems with precise mass, velocity vectors, and preset chaos orbits.",
      url: "https://phet.colorado.edu/sims/html/my-solar-system/latest/my-solar-system_en.html",
      tip: "Try the Trojan Asteroids or Double Double presets for wild gravitational choreography."
    },
    {
      id: "keplers-laws",
      group: "phet",
      source: "PhET · Astronomy Lab",
      title: "Kepler’s Laws",
      short: "Measure equal areas swept in equal times, orbital eccentricity, foci, and the T² = a³ harmonic rule.",
      url: "https://phet.colorado.edu/sims/html/keplers-laws/latest/keplers-laws_en.html",
      tip: "Increase eccentricity to watch the planet speed up sharply near perihelion."
    },
    {
      id: "blackbody-spectrum",
      group: "phet",
      source: "PhET · Astrophysics",
      title: "Blackbody Spectrum",
      short: "Slide temperature from a cool planet to a blazing blue O-type star to see how thermal spectra shift.",
      url: "https://phet.colorado.edu/sims/html/blackbody-spectrum/latest/blackbody-spectrum_en.html",
      tip: "Set the slider to ~5,778 K to compare our Sun’s peak emission with visible light."
    },
    {
      id: "projectile-motion",
      group: "phet",
      source: "PhET · Ballistics Lab",
      title: "Projectile Motion",
      short: "Test launch angle, speed, air drag, and gravity to predict landing distances for rockets and payloads.",
      url: "https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_en.html",
      tip: "Switch to the Lab tab and compare 45° trajectories with and without air resistance."
    },
    {
      id: "gravity-force-lab",
      group: "phet",
      source: "PhET · Inverse-Square Law",
      title: "Gravity Force Lab",
      short: "Drag two masses closer or farther apart to measure the exact Newton gravitational force between them.",
      url: "https://phet.colorado.edu/sims/html/gravity-force-lab/latest/gravity-force-lab_en.html",
      tip: "Halve the distance between the spheres and watch the force jump by 4×."
    },
    // Sky & Observatory Tools (2 verified embeddable tools)
    {
      id: "stellarium",
      group: "sky",
      source: "Stellarium · Live Planetarium",
      title: "Stellarium Web",
      short: "Interactive real-time night-sky dome with constellations, satellites, planets, and deep-sky objects.",
      url: "https://stellarium-web.org/",
      tip: "Set your location to Addis Ababa and scrub time forward to plan Thursday skywatches."
    },
    {
      id: "light-pollution",
      group: "sky",
      source: "Observatory · Sky Quality",
      title: "Light Pollution Map",
      short: "Inspect Bortle sky darkness classes and city glow across Ethiopia and worldwide before stargazing trips.",
      url: "https://www.lightpollutionmap.info/",
      tip: "Zoom around Addis Ababa to spot the darkest high-altitude observing sites nearby."
    }
  ];

  const filterBtns = Array.from(document.querySelectorAll("[data-embed-filter]"));
  const catalogList = document.getElementById("embed-catalog-list");
  const cardsGrid = document.getElementById("embed-cards-grid");
  const countMeta = document.getElementById("embed-count-meta");
  const layout = document.getElementById("embed-hub-layout");
  const theaterCard = document.getElementById("embed-theater-card");
  const iframe = document.getElementById("embed-iframe");
  const loading = document.getElementById("embed-loading");
  const loadingLabel = document.getElementById("embed-loading-label");
  const activeMeta = document.getElementById("embed-active-meta");
  const activeTitle = document.getElementById("embed-active-title");
  const activeDesc = document.getElementById("embed-active-desc");
  const tipText = document.getElementById("embed-tip-text");
  const extLink = document.getElementById("embed-external-link");
  const reloadBtn = document.getElementById("embed-reload-btn");
  const expandBtn = document.getElementById("embed-expand-btn");
  const fullscreenBtn = document.getElementById("embed-fullscreen-btn");
  const stageFrame = document.getElementById("embed-stage-frame");

  if (!catalogList || !iframe) return;

  let activeFilter = "all";
  let activeId = "solar-system";
  let loadTimer = null;

  function visibleApps() {
    return activeFilter === "all"
      ? EMBED_APPS
      : EMBED_APPS.filter((a) => a.group === activeFilter);
  }

  function showLoading(title) {
    if (!loading) return;
    loading.classList.remove("is-hidden");
    if (loadingLabel) loadingLabel.textContent = `Loading ${title}…`;
    if (loadTimer) clearTimeout(loadTimer);
    // Fallback hide in case an external frame loads silently without bubbling load quickly
    loadTimer = setTimeout(() => loading.classList.add("is-hidden"), 9000);
  }

  iframe.addEventListener("load", () => {
    if (loadTimer) clearTimeout(loadTimer);
    loading?.classList.add("is-hidden");
  });

  function renderLists() {
    const apps = visibleApps();
    if (countMeta) {
      countMeta.textContent = `Showing ${apps.length} live embed${apps.length === 1 ? "" : "s"}`;
    }

    catalogList.innerHTML = apps.map((app) => `
      <button
        type="button"
        class="embed-rail-item${app.id === activeId ? " is-active" : ""}"
        data-embed-id="${app.id}"
        role="option"
        aria-selected="${app.id === activeId}"
      >
        <span class="embed-rail-source">${app.source}</span>
        <strong>${app.title}</strong>
      </button>
    `).join("");

    if (cardsGrid) {
      cardsGrid.innerHTML = apps.map((app, i) => `
        <button
          type="button"
          class="portal-item-card embed-grid-card${app.id === activeId ? " is-active" : ""}"
          data-embed-id="${app.id}"
        >
          <div class="portal-item-top">
            <span class="portal-item-num">${String(i + 1).padStart(2, "0")} · ${app.group.toUpperCase()}</span>
            <span class="portal-item-tag">${app.source.split("·")[1]?.trim() || app.source}</span>
          </div>
          <h3>${app.title}</h3>
          <p>${app.short}</p>
          <span class="portal-item-cta"><span>${app.id === activeId ? "Loaded Above" : "Load in Theater"}</span><span>→</span></span>
        </button>
      `).join("");
    }
  }

  function loadApp(id, { scroll = false } = {}) {
    const app = EMBED_APPS.find((a) => a.id === id) || EMBED_APPS[0];
    if (!app) return;
    activeId = app.id;
    if (activeMeta) activeMeta.textContent = app.source;
    if (activeTitle) activeTitle.textContent = app.title;
    if (activeDesc) activeDesc.textContent = app.short;
    if (tipText) tipText.textContent = app.tip;
    if (extLink) extLink.href = app.url;

    showLoading(app.title);
    iframe.title = app.title;
    iframe.src = app.url;

    try {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("app", app.id);
      window.history.replaceState({}, "", nextUrl);
    } catch {}

    renderLists();
    if (scroll && theaterCard) {
      theaterCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.embedFilter || "all";
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });
      renderLists();
    });
  });

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-embed-id]");
    if (!trigger) return;
    const isGridCard = trigger.classList.contains("embed-grid-card");
    loadApp(trigger.dataset.embedId, { scroll: isGridCard });
  });

  reloadBtn?.addEventListener("click", () => {
    const app = EMBED_APPS.find((a) => a.id === activeId);
    if (!app) return;
    showLoading(app.title);
    iframe.src = app.url;
  });

  expandBtn?.addEventListener("click", () => {
    const wide = layout?.classList.toggle("is-wide") || false;
    expandBtn.setAttribute("aria-pressed", String(wide));
    expandBtn.textContent = wide ? "Show sidebar" : "Wide view";
  });

  fullscreenBtn?.addEventListener("click", () => {
    if (!stageFrame) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      stageFrame.requestFullscreen?.().catch(() => {});
    }
  });

  // Initialize from ?app=... query param if present
  try {
    const requested = new URLSearchParams(window.location.search).get("app");
    const match = requested && EMBED_APPS.find((a) => a.id === requested);
    if (match) {
      loadApp(match.id);
    } else {
      showLoading(EMBED_APPS[0].title);
      renderLists();
    }
  } catch {
    renderLists();
  }
})();
