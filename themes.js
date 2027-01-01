(function () {
  "use strict";

  const STORAGE_KEY = "orbital.ui.prefs.v4";

  const THEMES = [
    {
      id: "classic",
      name: "Classic Space Club",
      mode: "Dark",
      tagline: "Original deep-navy glass UI",
      desc: "The original Space Science Club look with translucent navy panels, cyan-to-indigo gradients, and Manrope + DM Mono.",
      fonts: "Manrope · DM Mono",
      metaColor: "#040712",
      swatches: ["#040712", "#0f172a", "#38bdf8", "#818cf8", "#f4f7ff"],
      mock: {
        bg: "#040712",
        surface: "#0d142c",
        border: "rgba(158, 184, 245, .28)",
        ink: "#f4f7ff",
        accent: "#38bdf8",
        ctaBg: "linear-gradient(135deg,#38bdf8,#6366f1)",
        ctaInk: "#ffffff",
        navRadius: "999px",
        cardRadius: "10px",
        btnRadius: "999px"
      }
    },
    {
      id: "mission",
      name: "Mission Control",
      mode: "Dark",
      tagline: "Flat obsidian & hairline precision",
      desc: "Modernized aerospace console with matte obsidian surfaces, 1px hairline borders, amber/ice accents, and crisp geometry.",
      fonts: "Space Grotesk · IBM Plex Mono",
      metaColor: "#080a0f",
      swatches: ["#080a0f", "#141925", "#38bdf8", "#f59e0b", "#eef2f7"],
      mock: {
        bg: "#080a0f",
        surface: "#121722",
        border: "rgba(148, 163, 184, .28)",
        ink: "#eef2f7",
        accent: "#38bdf8",
        ctaBg: "#38bdf8",
        ctaInk: "#061019",
        navRadius: "8px",
        cardRadius: "6px",
        btnRadius: "5px"
      }
    },
    {
      id: "paper",
      name: "Observatory Paper",
      mode: "Light",
      tagline: "High-contrast daylight editorial",
      desc: "Warm archival paper canvas with crisp white cards, charcoal ink, cobalt accents, and full light-mode contrast across pages.",
      fonts: "Plus Jakarta Sans · IBM Plex Mono",
      metaColor: "#f6f4ee",
      swatches: ["#f6f4ee", "#ffffff", "#1d4ed8", "#0f766e", "#141923"],
      mock: {
        bg: "#f6f4ee",
        surface: "#ffffff",
        border: "rgba(20, 25, 35, .18)",
        ink: "#141923",
        accent: "#1d4ed8",
        ctaBg: "#141923",
        ctaInk: "#ffffff",
        navRadius: "999px",
        cardRadius: "10px",
        btnRadius: "999px"
      }
    },
    {
      id: "jwst",
      name: "James Webb Gold",
      mode: "Dark",
      tagline: "Matte carbon & mirror gold",
      desc: "Infrared observatory palette pairing deep matte carbon with brushed titanium panels and anodized honeycomb gold accents.",
      fonts: "Plus Jakarta Sans · IBM Plex Mono",
      metaColor: "#070709",
      swatches: ["#070709", "#17171f", "#e8b94f", "#d99b26", "#f6f2e8"],
      mock: {
        bg: "#070709",
        surface: "#14141b",
        border: "rgba(232, 185, 79, .32)",
        ink: "#f6f2e8",
        accent: "#e8b94f",
        ctaBg: "linear-gradient(135deg,#e8b94f,#c98a1c)",
        ctaInk: "#120d03",
        navRadius: "10px",
        cardRadius: "8px",
        btnRadius: "8px"
      }
    },
    {
      id: "aurora",
      name: "Aurora Lab",
      mode: "Dark",
      tagline: "Aurora shell + zoned Classic, Mars & JWST",
      desc: "Uses Aurora teal for the main shell & nav, Classic Space Club navy for Space Lab simulations, Mars Telemetry copper for games & the meeting clock, and JWST gold for leadership & badges.",
      fonts: "Plus Jakarta Sans · DM Mono",
      metaColor: "#051118",
      swatches: ["#051118", "#2dd4bf", "#38bdf8", "#f07c4f", "#e8b94f"],
      mock: {
        bg: "#051118",
        surface: "#0b202d",
        border: "rgba(45, 212, 191, .34)",
        ink: "#eef7fa",
        accent: "#2dd4bf",
        ctaBg: "linear-gradient(135deg,#2dd4bf,#14b8a6)",
        ctaInk: "#031517",
        navRadius: "10px",
        cardRadius: "10px",
        btnRadius: "7px"
      }
    },
    {
      id: "mars",
      name: "Mars Telemetry",
      mode: "Dark",
      tagline: "Basalt charcoal & copper dust",
      desc: "Planetary operations theme combining volcanic basalt surfaces with terracotta horizon copper and solar ochre readouts.",
      fonts: "Space Grotesk · IBM Plex Mono",
      metaColor: "#0f0908",
      swatches: ["#0f0908", "#221614", "#f07c4f", "#f5b841", "#f8eee9"],
      mock: {
        bg: "#0f0908",
        surface: "#1f1412",
        border: "rgba(240, 124, 79, .32)",
        ink: "#f8eee9",
        accent: "#f07c4f",
        ctaBg: "linear-gradient(135deg,#f07c4f,#d95a2b)",
        ctaInk: "#ffffff",
        navRadius: "8px",
        cardRadius: "8px",
        btnRadius: "7px"
      }
    }
  ];

  const ACCENTS = [
    { id: "theme", label: "Theme", color: "transparent" },
    { id: "cyan", label: "Cyan", color: "#38bdf8" },
    { id: "cobalt", label: "Cobalt", color: "#3b82f6" },
    { id: "gold", label: "Gold", color: "#e8b94f" },
    { id: "emerald", label: "Mint", color: "#2dd4bf" },
    { id: "amber", label: "Amber", color: "#f59e0b" },
    { id: "coral", label: "Copper", color: "#f07c4f" },
    { id: "violet", label: "Violet", color: "#a78bfa" }
  ];

  const DEFAULTS = {
    theme: "jwst",
    accent: "theme",
    density: "comfortable",
    corners: "default",
    backdrop: "stars",
    glass: "on",
    motion: "full",
    cursor: "on",
    sparks: "on",
    fontScale: "100"
  };

  const VALID = {
    theme: new Set(THEMES.map((t) => t.id)),
    accent: new Set(ACCENTS.map((a) => a.id)),
    density: new Set(["compact", "comfortable", "spacious"]),
    corners: new Set(["default", "sharp", "balanced", "rounded"]),
    backdrop: new Set(["stars", "clean", "grid"]),
    glass: new Set(["on", "off"]),
    motion: new Set(["full", "subtle", "reduced"]),
    cursor: new Set(["on", "off"]),
    sparks: new Set(["on", "off"]),
    fontScale: new Set(["90", "100", "110"])
  };

  function sanitize(input) {
    const out = { ...DEFAULTS };
    if (!input || typeof input !== "object") return out;
    Object.keys(DEFAULTS).forEach((key) => {
      const val = String(input[key] ?? "");
      if (VALID[key].has(val)) out[key] = val;
    });
    return out;
  }

  function loadPrefs() {
    let saved = {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {}
    // Allow optional URL query preview/share params (?ui=paper&accent=gold&...)
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = {};
      if (params.has("ui")) fromUrl.theme = params.get("ui");
      if (params.has("accent")) fromUrl.accent = params.get("accent");
      if (params.has("density")) fromUrl.density = params.get("density");
      if (params.has("corners")) fromUrl.corners = params.get("corners");
      if (params.has("backdrop")) fromUrl.backdrop = params.get("backdrop");
      if (Object.keys(fromUrl).length) {
        const merged = sanitize({ ...saved, ...fromUrl });
        savePrefs(merged);
        return merged;
      }
    } catch {}
    return sanitize(saved);
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {}
  }

  let currentPrefs = loadPrefs();
  let extraFontsLoaded = false;

  function ensureExtraFonts(themeId) {
    if (extraFontsLoaded || themeId === "classic") return;
    extraFontsLoaded = true;
    if (document.getElementById("orbital-extra-fonts")) return;
    const link = document.createElement("link");
    link.id = "orbital-extra-fonts";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap";
    document.head.appendChild(link);
  }

  function applyPrefs(prefs) {
    const root = document.documentElement;
    root.dataset.uiTheme = prefs.theme;
    root.dataset.accent = prefs.accent;
    root.dataset.density = prefs.density;
    if (prefs.corners === "default") {
      root.removeAttribute("data-corners");
    } else {
      root.dataset.corners = prefs.corners;
    }
    root.dataset.backdrop = prefs.backdrop;
    root.dataset.glass = prefs.glass;
    root.dataset.motion = prefs.motion;
    root.dataset.cursor = prefs.cursor;
    root.dataset.sparks = prefs.sparks;
    root.dataset.fontScale = prefs.fontScale;

    const themeObj = THEMES.find((t) => t.id === prefs.theme) || THEMES[0];
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", themeObj.metaColor);

    ensureExtraFonts(prefs.theme);

    window.dispatchEvent(new CustomEvent("orbital:theme-change", { detail: { ...prefs } }));
    syncUIControls();
  }

  // Apply immediately in <head> before paint to prevent FOUC
  applyPrefs(currentPrefs);

  function setPrefs(partial) {
    currentPrefs = sanitize({ ...currentPrefs, ...partial });
    savePrefs(currentPrefs);
    applyPrefs(currentPrefs);
  }

  function restoreDefault() {
    currentPrefs = { ...DEFAULTS };
    savePrefs(currentPrefs);
    applyPrefs(currentPrefs);
    showToast("Restored JWST Gold default");
  }

  function restoreClassic() {
    currentPrefs = { ...DEFAULTS, theme: "classic" };
    savePrefs(currentPrefs);
    applyPrefs(currentPrefs);
    showToast("Switched to Classic Space Club UI");
  }

  function resetOptions() {
    const keepTheme = currentPrefs.theme;
    currentPrefs = { ...DEFAULTS, theme: keepTheme };
    savePrefs(currentPrefs);
    applyPrefs(currentPrefs);
    showToast("Reset layout & effect options");
  }

  function buildShareUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set("ui", currentPrefs.theme);
    if (currentPrefs.accent !== "theme") url.searchParams.set("accent", currentPrefs.accent);
    else url.searchParams.delete("accent");
    if (currentPrefs.density !== "comfortable") url.searchParams.set("density", currentPrefs.density);
    else url.searchParams.delete("density");
    if (currentPrefs.corners !== "default") url.searchParams.set("corners", currentPrefs.corners);
    else url.searchParams.delete("corners");
    if (currentPrefs.backdrop !== "stars") url.searchParams.set("backdrop", currentPrefs.backdrop);
    else url.searchParams.delete("backdrop");
    return url.toString();
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(okMsg),
        () => fallbackCopy(text, okMsg)
      );
    } else {
      fallbackCopy(text, okMsg);
    }
  }

  function fallbackCopy(text, okMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
    showToast(okMsg);
  }

  function showToast(message) {
    let toast = document.getElementById("ui-studio-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "ui-studio-toast";
      toast.className = "club-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  function segHTML(key, options) {
    return options
      .map((opt) => `<button type="button" class="ui-seg-btn" data-pref-key="${key}" data-pref-val="${opt.val}">${opt.label}</button>`)
      .join("");
  }

  function accentHTML() {
    return ACCENTS.map((acc) => {
      if (acc.id === "theme") {
        return `<button type="button" class="ui-accent-btn" data-accent-choice="theme" data-pref-key="accent" data-pref-val="theme" title="Use theme default accent">Default</button>`;
      }
      return `<button type="button" class="ui-accent-btn" data-accent-choice="${acc.id}" data-pref-key="accent" data-pref-val="${acc.id}" title="${acc.label}" aria-label="${acc.label} accent"><i style="background:${acc.color}"></i></button>`;
    }).join("");
  }

  function toggleRowHTML(key, title, desc) {
    return `
      <label class="ui-toggle-row">
        <span><strong>${title}</strong><small>${desc}</small></span>
        <input type="checkbox" data-pref-toggle="${key}">
      </label>
    `;
  }

  function presetCardHTML(t) {
    return `
      <button type="button" class="ui-preset-btn" data-theme-choice="${t.id}" aria-label="Switch to ${t.name} theme">
        <div class="ui-preset-preview" style="background:${t.mock.bg};border-color:${t.mock.border};">
          <span class="ui-preset-dots">
            <i style="background:${t.mock.surface};border:1px solid ${t.mock.border}"></i>
            <i style="background:${t.mock.accent}"></i>
            <i style="background:${t.mock.ink}"></i>
          </span>
          <span class="ui-preset-bar" style="background:${t.mock.accent}"></span>
        </div>
        <span class="ui-preset-name">${t.name}</span>
        <span class="ui-preset-meta">${t.mode} · ${t.id === "jwst" ? "Default" : t.id === "classic" ? "Original" : "Modern"}</span>
      </button>
    `;
  }

  function fullPageCardHTML(t) {
    return `
      <article class="studio-theme-card" data-theme-card="${t.id}">
        <div class="studio-mockup" style="background:${t.mock.bg};color:${t.mock.ink};">
          <div class="studio-mockup-nav" style="background:${t.mock.surface};border-color:${t.mock.border};border-radius:${t.mock.navRadius};">
            <span class="studio-mockup-brand"><i style="background:${t.mock.accent}"></i>SSC CLUB</span>
            <span class="studio-mockup-pills">
              <span style="background:${t.mock.ink}"></span>
              <span style="background:${t.mock.ink}"></span>
              <span style="background:${t.mock.accent};opacity:.9"></span>
            </span>
          </div>
          <div class="studio-mockup-body">
            <div>
              <div class="studio-mockup-title">Space is closer<br><span style="color:${t.mock.accent}">than you think.</span></div>
              <div class="studio-mockup-line" style="background:${t.mock.ink}"></div>
              <span class="studio-mockup-cta" style="background:${t.mock.ctaBg};color:${t.mock.ctaInk};border-radius:${t.mock.btnRadius};">EXPLORE ↗</span>
            </div>
            <div class="studio-mockup-mini-card" style="background:${t.mock.surface};border-color:${t.mock.border};border-radius:${t.mock.cardRadius};">
              <small>NEXT MEETING</small>
              <strong style="color:${t.mock.accent}">03:14:22</strong>
              <small>THU 12:30 PM</small>
            </div>
          </div>
        </div>
        <div class="studio-theme-body">
          <div class="studio-theme-head">
            <h3>${t.name}</h3>
            <span class="studio-theme-mode">${t.mode}</span>
          </div>
          <p class="studio-theme-desc">${t.desc}</p>
          <div class="studio-swatches" aria-label="${t.name} palette swatches">
            ${t.swatches.map((hex) => `<span class="studio-swatch" style="background:${hex}" title="${hex}"></span>`).join("")}
          </div>
          <div class="studio-theme-meta">${t.fonts}</div>
          <div class="studio-theme-foot">
            <button type="button" class="ui-action-btn" data-theme-choice="${t.id}">Apply Theme</button>
          </div>
        </div>
      </article>
    `;
  }

  let drawerEl = null;
  let backdropEl = null;
  let fabEl = null;

  function openStudio() {
    if (!drawerEl) return;
    drawerEl.classList.add("is-open");
    backdropEl.classList.add("is-open");
    drawerEl.setAttribute("aria-hidden", "false");
    fabEl?.setAttribute("aria-expanded", "true");
    syncUIControls();
  }

  function closeStudio() {
    if (!drawerEl) return;
    drawerEl.classList.remove("is-open");
    backdropEl.classList.remove("is-open");
    drawerEl.setAttribute("aria-hidden", "true");
    fabEl?.setAttribute("aria-expanded", "false");
  }

  function toggleStudio() {
    if (drawerEl?.classList.contains("is-open")) closeStudio();
    else openStudio();
  }

  function syncUIControls() {
    if (typeof document === "undefined") return;
    const activeTheme = THEMES.find((t) => t.id === currentPrefs.theme) || THEMES[0];

    document.querySelectorAll("[data-active-theme-name]").forEach((el) => {
      el.textContent = activeTheme.name;
    });

    document.querySelectorAll("[data-theme-choice]").forEach((btn) => {
      const isActive = btn.dataset.themeChoice === currentPrefs.theme;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      if (btn.closest(".studio-theme-card")) {
        btn.textContent = isActive ? "Active Theme" : "Apply Theme";
        btn.classList.toggle("ui-action-btn--primary", isActive);
      }
    });

    document.querySelectorAll("[data-theme-card]").forEach((card) => {
      card.classList.toggle("is-active", card.dataset.themeCard === currentPrefs.theme);
    });

    document.querySelectorAll("[data-pref-key]").forEach((btn) => {
      const key = btn.dataset.prefKey;
      const val = btn.dataset.prefVal;
      const isActive = String(currentPrefs[key]) === String(val);
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    document.querySelectorAll("[data-pref-toggle]").forEach((input) => {
      const key = input.dataset.prefToggle;
      input.checked = currentPrefs[key] === "on";
    });
  }

  function bindControlEvents(container) {
    container.addEventListener("click", (event) => {
      const themeBtn = event.target.closest("[data-theme-choice]");
      if (themeBtn) {
        const nextTheme = themeBtn.dataset.themeChoice;
        window.SSCTransition?.pulse?.({ withAudio: false, duration: 340 });
        setPrefs({ theme: nextTheme });
        const name = (THEMES.find((t) => t.id === nextTheme) || THEMES[0]).name;
        showToast(`Switched to ${name}`);
        return;
      }

      const prefBtn = event.target.closest("[data-pref-key]");
      if (prefBtn) {
        setPrefs({ [prefBtn.dataset.prefKey]: prefBtn.dataset.prefVal });
        return;
      }

      if (event.target.closest("[data-action='restore-default']")) {
        restoreDefault();
        return;
      }
      if (event.target.closest("[data-action='restore-classic']")) {
        restoreClassic();
        return;
      }
      if (event.target.closest("[data-action='reset-options']")) {
        resetOptions();
        return;
      }
      if (event.target.closest("[data-action='copy-share']")) {
        copyText(buildShareUrl(), "Copied shareable theme link");
        return;
      }
      if (event.target.closest("[data-action='copy-json']")) {
        copyText(JSON.stringify(currentPrefs, null, 2), "Copied theme settings JSON");
      }
    });

    container.addEventListener("change", (event) => {
      const toggle = event.target.closest("[data-pref-toggle]");
      if (!toggle) return;
      setPrefs({ [toggle.dataset.prefToggle]: toggle.checked ? "on" : "off" });
    });
  }

  function mountDrawer() {
    if (document.getElementById("ui-studio-drawer")) return;

    fabEl = document.createElement("button");
    fabEl.type = "button";
    fabEl.className = "ui-studio-fab";
    fabEl.id = "ui-studio-fab";
    fabEl.setAttribute("aria-label", "Open UI & Theme Studio");
    fabEl.setAttribute("aria-expanded", "false");
    fabEl.setAttribute("aria-controls", "ui-studio-drawer");
    fabEl.innerHTML = `<span class="ui-studio-fab-dot" aria-hidden="true"></span><span>Themes</span>`;

    backdropEl = document.createElement("div");
    backdropEl.className = "ui-studio-backdrop";
    backdropEl.id = "ui-studio-backdrop";

    drawerEl = document.createElement("aside");
    drawerEl.className = "ui-studio-drawer";
    drawerEl.id = "ui-studio-drawer";
    drawerEl.setAttribute("role", "dialog");
    drawerEl.setAttribute("aria-modal", "false");
    drawerEl.setAttribute("aria-hidden", "true");
    drawerEl.setAttribute("aria-label", "UI Theme Studio");

    const isStudioPage = Boolean(document.querySelector("[data-theme-studio-page]"));

    drawerEl.innerHTML = `
      <div class="ui-studio-head">
        <div>
          <strong>UI Studio</strong>
          <small>Active: <span data-active-theme-name>James Webb Gold</span></small>
        </div>
        <button type="button" class="ui-studio-close" id="ui-studio-close" aria-label="Close UI Studio">×</button>
      </div>
      <div class="ui-studio-body">
        <section>
          <p class="ui-studio-section-label"><span>Theme Combo</span><span>Live preview</span></p>
          <div class="ui-studio-preset-grid">
            ${THEMES.map(presetCardHTML).join("")}
          </div>
        </section>

        <section>
          <p class="ui-studio-section-label"><span>Accent Override</span></p>
          <div class="ui-accent-row">${accentHTML()}</div>
        </section>

        <section>
          <p class="ui-studio-section-label"><span>Spacing Density</span></p>
          <div class="ui-seg-group">${segHTML("density", [
            { val: "compact", label: "Compact" },
            { val: "comfortable", label: "Normal" },
            { val: "spacious", label: "Spacious" }
          ])}</div>
        </section>

        <section>
          <p class="ui-studio-section-label"><span>Corner Style</span></p>
          <div class="ui-seg-group">${segHTML("corners", [
            { val: "default", label: "Auto" },
            { val: "sharp", label: "Sharp" },
            { val: "balanced", label: "Crisp" },
            { val: "rounded", label: "Round" }
          ])}</div>
        </section>

        <section>
          <p class="ui-studio-section-label"><span>Background Layer</span></p>
          <div class="ui-seg-group">${segHTML("backdrop", [
            { val: "stars", label: "Stars" },
            { val: "grid", label: "Grid" },
            { val: "clean", label: "Clean" }
          ])}</div>
        </section>

        <section>
          <p class="ui-studio-section-label"><span>Text Size</span></p>
          <div class="ui-seg-group">${segHTML("fontScale", [
            { val: "90", label: "90%" },
            { val: "100", label: "100%" },
            { val: "110", label: "110%" }
          ])}</div>
        </section>

        <section>
          <p class="ui-studio-section-label"><span>Motion Level</span></p>
          <div class="ui-seg-group">${segHTML("motion", [
            { val: "full", label: "Full" },
            { val: "subtle", label: "Subtle" },
            { val: "reduced", label: "Reduced" }
          ])}</div>
        </section>

        <section>
          <p class="ui-studio-section-label"><span>Effects</span></p>
          <div class="ui-toggle-list">
            ${toggleRowHTML("glass", "Glass Blur", "Translucent frosted panels & dock")}
            ${toggleRowHTML("cursor", "Space Cursor", "Custom trailing ring on desktop")}
            ${toggleRowHTML("sparks", "Click Effects", "Burst sparks & button ripples")}
          </div>
        </section>
      </div>
      <div class="ui-studio-foot">
        <div class="ui-studio-foot-row">
          <button type="button" class="ui-action-btn ui-action-btn--restore" data-action="restore-default">↺ JWST Default</button>
          <button type="button" class="ui-action-btn" data-action="restore-classic">Classic UI</button>
        </div>
        <div class="ui-studio-foot-row">
          <button type="button" class="ui-action-btn" data-action="copy-share">Copy Link</button>
          ${isStudioPage
            ? `<button type="button" class="ui-action-btn" data-action="reset-options">Reset Options</button>`
            : `<a class="ui-action-btn ui-action-btn--primary" href="themes.html">Full Studio ↗</a>`}
        </div>
      </div>
    `;

    document.body.append(backdropEl, drawerEl, fabEl);

    fabEl.addEventListener("click", toggleStudio);
    backdropEl.addEventListener("click", closeStudio);
    drawerEl.querySelector("#ui-studio-close")?.addEventListener("click", closeStudio);
    bindControlEvents(drawerEl);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawerEl.classList.contains("is-open")) {
        closeStudio();
        fabEl.focus();
      }
    });
  }

  function hydrateStudioPage() {
    const pageRoot = document.querySelector("[data-theme-studio-page]");
    if (!pageRoot) return;

    const grid = pageRoot.querySelector("#studio-theme-grid");
    if (grid) {
      grid.innerHTML = THEMES.map(fullPageCardHTML).join("");
    }

    const accentSlot = pageRoot.querySelector("#studio-accent-row");
    if (accentSlot) accentSlot.innerHTML = accentHTML();

    const densitySlot = pageRoot.querySelector("#studio-density-seg");
    if (densitySlot) {
      densitySlot.innerHTML = segHTML("density", [
        { val: "compact", label: "Compact" },
        { val: "comfortable", label: "Normal" },
        { val: "spacious", label: "Spacious" }
      ]);
    }

    const cornersSlot = pageRoot.querySelector("#studio-corners-seg");
    if (cornersSlot) {
      cornersSlot.innerHTML = segHTML("corners", [
        { val: "default", label: "Auto" },
        { val: "sharp", label: "Sharp" },
        { val: "balanced", label: "Crisp" },
        { val: "rounded", label: "Round" }
      ]);
    }

    const backdropSlot = pageRoot.querySelector("#studio-backdrop-seg");
    if (backdropSlot) {
      backdropSlot.innerHTML = segHTML("backdrop", [
        { val: "stars", label: "Stars" },
        { val: "grid", label: "Grid" },
        { val: "clean", label: "Clean" }
      ]);
    }

    const fontScaleSlot = pageRoot.querySelector("#studio-font-seg");
    if (fontScaleSlot) {
      fontScaleSlot.innerHTML = segHTML("fontScale", [
        { val: "90", label: "90%" },
        { val: "100", label: "100%" },
        { val: "110", label: "110%" }
      ]);
    }

    const motionSlot = pageRoot.querySelector("#studio-motion-seg");
    if (motionSlot) {
      motionSlot.innerHTML = segHTML("motion", [
        { val: "full", label: "Full" },
        { val: "subtle", label: "Subtle" },
        { val: "reduced", label: "Reduced" }
      ]);
    }

    const togglesSlot = pageRoot.querySelector("#studio-toggles");
    if (togglesSlot) {
      togglesSlot.innerHTML = [
        toggleRowHTML("glass", "Glass Blur", "Enable translucent frosted blur on nav and panels"),
        toggleRowHTML("cursor", "Space Cursor", "Show the custom trailing cursor on desktop"),
        toggleRowHTML("sparks", "Click Effects", "Play click sparks and button ripple animations")
      ].join("");
    }

    bindControlEvents(pageRoot);
  }

  function onReady() {
    hydrateStudioPage();
    mountDrawer();
    syncUIControls();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady, { once: true });
  } else {
    onReady();
  }

  window.OrbitalTheme = {
    get: () => ({ ...currentPrefs }),
    set: setPrefs,
    reset: resetOptions,
    restoreDefault,
    restoreClassic,
    openStudio,
    closeStudio,
    toggleStudio,
    themes: THEMES,
    defaults: { ...DEFAULTS }
  };
})();
