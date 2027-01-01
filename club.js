const STORAGE_KEYS = {
  rsvp: "orbital.rsvp.v1",
  checklist: "orbital.skyChecklist.v1",
  questions: "orbital.questions.v1",
  votes: "orbital.questionVotes.v1",
  logs: "orbital.fieldLogs.v1",
  member: "orbital.member.v1"
};

const DEFAULT_QUESTIONS = [
  {
    id: "q-saturn-rings",
    author: "Maya · Astrophotography",
    tag: "PLANETARY SCIENCE",
    question: "How young are Saturn’s rings compared to the planet itself, and will they eventually disappear?",
    votes: 14,
    time: "2 days ago"
  },
  {
    id: "q-jwst-exoplanets",
    author: "Devon · Optics Group",
    tag: "OBSERVATION",
    question: "How does transmission spectroscopy let telescopes read an exoplanet’s atmosphere from light-years away?",
    votes: 11,
    time: "4 days ago"
  },
  {
    id: "q-halley-2061",
    author: "Samira · Orbital Mechanics",
    tag: "MISSIONS",
    question: "Why is Halley’s Comet in a retrograde orbit while every major planet moves prograde?",
    votes: 9,
    time: "1 week ago"
  }
];

const DEFAULT_LOGS = [
  {
    id: "log-1",
    observer: "Nadia K.",
    target: "Jupiter & Galilean Moons",
    sky: "Clear · Bortle 5",
    note: "Spotted all four Galilean moons lined up cleanly through 10×50 binoculars around 21:30.",
    date: "Dec 20"
  },
  {
    id: "log-2",
    observer: "Leo R.",
    target: "Lunar Terminator",
    sky: "Steady seeing",
    note: "Crisp shadows along Copernicus crater rim—best contrast near first quarter.",
    date: "Dec 18"
  }
];

const FIELD_NOTE_DETAILS = {
  planets: {
    code: "FIELD NOTE 001",
    category: "PLANETARY SCIENCE",
    title: "Eight planets, one incredible system",
    target: "earth",
    targetLabel: "Inspect planets in 3D",
    summary: "From scorched rocky worlds inside the frost line to towering gas and ice giants beyond it, our solar system preserves the story of the protoplanetary disk.",
    highlights: [
      { label: "INNER ROCKY", value: "Mercury, Venus, Earth, Mars" },
      { label: "OUTER GIANTS", value: "Jupiter, Saturn, Uranus, Neptune" },
      { label: "KEY BOUNDARY", value: "Frost line (~2.7 AU)" }
    ],
    body: [
      "Closer to the Sun, intense radiation allowed only metals and silicate rock to condense—forming compact terrestrial worlds with solid crusts.",
      "Further out, water, ammonia, and methane froze into solid ice grains. Those extra building blocks let giant cores grow rapidly and pull in massive envelopes of hydrogen and helium."
    ],
    prompt: "Club challenge: Compare the rotation speed of Venus (-5,832 hrs) with Jupiter (9.9 hrs) inside the 3D observatory."
  },
  rover: {
    code: "FIELD NOTE 002",
    category: "ROBOTIC EXPLORATION",
    title: "A rover at Jezero Crater",
    target: "rover",
    targetLabel: "Visit Perseverance on Mars",
    summary: "Jezero Crater once held a liquid river delta and lakebed. Perseverance is sampling layered mudstones and carbonates to test whether Mars ever hosted microbial life.",
    highlights: [
      { label: "LANDING SITE", value: "Jezero Crater (18.38° N)" },
      { label: "MISSION START", value: "Feb 18, 2021" },
      { label: "CORE GOAL", value: "Astrobiology & sample caching" }
    ],
    body: [
      "Orbiters spotted clay minerals and an ancient fan-shaped delta preserved on Jezero’s western rim—exactly the kind of environment where fine sediments trap organic signatures on Earth.",
      "Using SHERLOC, PIXL, and SuperCam, Perseverance analyzes mineral chemistry down to the millimeter scale and seals promising rock cores in titanium tubes."
    ],
    prompt: "Club challenge: Switch to Mars in the 3D observatory and zoom in to track Perseverance on the surface."
  },
  comet: {
    code: "FIELD NOTE 003",
    category: "CELESTIAL MECHANICS",
    title: "Halley’s long journey home",
    target: "comet",
    targetLabel: "Trace Halley’s Comet in 3D",
    summary: "Unlike nearly circular planetary orbits, Halley’s Comet plunges from beyond Neptune into the inner solar system on a steep, retrograde ellipse every ~75 years.",
    highlights: [
      { label: "ORBITAL PERIOD", value: "75.32 Earth years" },
      { label: "ECCENTRICITY", value: "0.967 (highly elongated)" },
      { label: "NEXT PERIHELION", value: "July 2061" }
    ],
    body: [
      "Near aphelion in the cold outer system, Halley moves slowly and stays frozen. As gravity pulls it back toward the Sun, it accelerates dramatically and sublimates ice into a glowing coma and twin tails.",
      "Halley is also the parent body behind two annual meteor showers on Earth: the Eta Aquariids in May and the Orionids in October."
    ],
    prompt: "Club challenge: Turn orbits ON in the observatory and crank simulation speed up to watch Halley whip around the Sun."
  },
  earth: {
    code: "FIELD NOTE 004",
    category: "LOOKING UP",
    title: "Our view from Earth",
    target: "moon",
    targetLabel: "Inspect the Moon in 3D",
    summary: "Even before opening a telescope, Earth gives us a front-row seat to orbital mechanics: lunar phases, planet conjunctions, and seasonal constellations.",
    highlights: [
      { label: "MOON DISTANCE", value: "384,400 km average" },
      { label: "TIDAL LOCK", value: "27.3-day synchronous spin" },
      { label: "BEST TOOL", value: "Dark adaptation + 7×50 binos" }
    ],
    body: [
      "The sharpest lunar views don’t happen at Full Moon—they happen along the terminator, where low-angle sunlight casts dramatic shadows across craters and mountain ridges.",
      "Pair naked-eye skywatching with binoculars to catch Jupiter’s four largest moons, the Pleiades star cluster, and the faint band of the Milky Way."
    ],
    prompt: "Club challenge: Check tonight’s lunar phase on the Home or Activities page, then compare Earth and the Moon in 3D."
  },
  saturn: {
    code: "FIELD NOTE 005",
    category: "PLANETARY SCIENCE",
    title: "The geometry of Saturn’s rings",
    target: "saturn",
    targetLabel: "Fly to Saturn in 3D",
    summary: "Saturn’s rings span over 280,000 kilometers across yet average only tens of meters thick—billions of water-ice fragments sculpted by shepherd moons.",
    highlights: [
      { label: "RING SPAN", value: "~282,000 km wide" },
      { label: "AVERAGE THICKNESS", value: "10–30 meters" },
      { label: "KNOWN MOONS", value: "293 confirmed" }
    ],
    body: [
      "Gravitational resonances with moons like Mimas carve sharp gaps such as the Cassini Division, keeping ring particles organized into crisp concentric bands.",
      "Because Saturn’s axis is tilted 26.7°, our viewing angle changes over its 29.5-year orbit—occasionally presenting the rings almost edge-on from Earth."
    ],
    prompt: "Club challenge: Orbit around Saturn in 3D and view the ring plane from both above and edge-on."
  },
  hubble: {
    code: "FIELD NOTE 006",
    category: "ROBOTIC EXPLORATION",
    title: "Above the blur of Earth’s air",
    target: "satellite",
    targetLabel: "Track Hubble in 3D",
    summary: "Orbiting roughly 470 km above Earth, the Hubble Space Telescope avoids atmospheric turbulence to capture ultraviolet, visible, and near-infrared light across cosmic history.",
    highlights: [
      { label: "ORBIT ALTITUDE", value: "~470 km LEO" },
      { label: "ORBIT TIME", value: "~95 minutes" },
      { label: "PRIMARY MIRROR", value: "2.4 meters" }
    ],
    body: [
      "Ground telescopes look through shifting pockets of warm and cool air that make stars twinkle. Above the atmosphere, Hubble locks onto faint galaxies for days at a time.",
      "Deep-field exposures aimed at seemingly empty patches of sky revealed thousands of galaxies, transforming how we measure the age and expansion of the universe."
    ],
    prompt: "Club challenge: Focus on Hubble in the 3D observatory to see how close low-Earth orbit really sits to our planet."
  },
  artemis2: {
    code: "FIELD NOTE 007",
    category: "ROBOTIC EXPLORATION",
    title: "Artemis II: humanity returns past the Moon",
    target: "moon",
    targetLabel: "Inspect the Moon in 3D",
    summary: "In April 2026, Artemis II flew four astronauts aboard Orion Integrity around the far side of the Moon and safely back to Earth—the first crewed lunar flyby in over 50 years.",
    highlights: [
      { label: "MISSION DATES", value: "Apr 1–11, 2026" },
      { label: "CREW", value: "Wiseman, Glover, Koch, Hansen" },
      { label: "SPACECRAFT", value: "Orion · Integrity" }
    ],
    body: [
      "Launching atop the Space Launch System on a free-return lunar trajectory, the crew tested Orion’s life-support, communications, and navigation systems across cislunar space.",
      "Their mission cleared the final major milestone ahead of Artemis III’s planned crewed lunar south-pole landing."
    ],
    prompt: "Club challenge: Trace a free-return figure-eight trajectory around the Moon in the 3D solar system."
  },
  voyager1: {
    code: "FIELD NOTE 008",
    category: "CELESTIAL MECHANICS",
    title: "Voyager 1 crosses one light-day from Earth",
    target: "neptune",
    targetLabel: "View outer system in 3D",
    summary: "On November 18, 2026, NASA’s Voyager 1 became the first human-made object to reach one light-day from Earth—roughly 25.9 billion km (173.5 AU) away in interstellar space.",
    highlights: [
      { label: "MILESTONE DATE", value: "Nov 18, 2026" },
      { label: "DISTANCE", value: "~25.9B km (173.5 AU)" },
      { label: "SIGNAL TIME", value: "24 hours one-way" }
    ],
    body: [
      "Launched in 1977, Voyager 1 continues drifting beyond the heliopause. A radio command sent from Earth now takes an entire day just to arrive—and another day for a reply.",
      "Despite dimming RTG power sources, engineers still coax faint plasma and magnetic-field readings back across the outer dark."
    ],
    prompt: "Club challenge: Compare Neptune’s 30 AU orbit to Voyager 1’s 173.5 AU interstellar trek."
  },
  clipper: {
    code: "FIELD NOTE 009",
    category: "PLANETARY SCIENCE",
    title: "Europa Clipper slingshots past Earth",
    target: "jupiter",
    targetLabel: "Orbit Jupiter in 3D",
    summary: "On December 3, 2026, Europa Clipper skimmed roughly 3,200 km above Earth for a crucial gravity-assist boost toward Jupiter, staying on course for an April 2030 arrival.",
    highlights: [
      { label: "EARTH FLYBY", value: "Dec 3, 2026 (~3,200 km)" },
      { label: "JUPITER ARRIVAL", value: "April 2030" },
      { label: "SCIENCE GOAL", value: "Europa ocean habitability" }
    ],
    body: [
      "Using gravity assists saves massive propellant while building speed to reach the Jovian system. Once in orbit around Jupiter, Clipper will perform dozens of close flybys over Europa’s fractured ice shell.",
      "Ice-penetrating radar, magnetometers, and thermal cameras will probe whether Europa’s hidden saltwater ocean holds conditions friendly to life."
    ],
    prompt: "Club challenge: Try the new Europa Dive game in the Rocket Arcade to sample beneath the ice shell."
  },
  rubin: {
    code: "FIELD NOTE 010",
    category: "LOOKING UP",
    title: "Vera C. Rubin Observatory begins LSST",
    target: "sun",
    targetLabel: "Open 3D Observatory",
    summary: "Powered by a 3,200-megapixel digital camera, the Vera C. Rubin Observatory kicked off its 10-year Legacy Survey of Space and Time (LSST) in July 2026 from Cerro Pachón, Chile.",
    highlights: [
      { label: "SURVEY START", value: "July 2026" },
      { label: "CAMERA", value: "3,200 MP LSSTCam" },
      { label: "MISSION SPAN", value: "10-year sky movie" }
    ],
    body: [
      "Every few nights, Rubin photographs the entire visible southern sky, catching transient events in real time—supernovae, near-Earth asteroids, variable stars, and distant Kuiper Belt objects.",
      "Over a decade it will map tens of billions of galaxies and shed new light on dark matter and dark energy."
    ],
    prompt: "Club challenge: Compare wide-field sky surveys with narrow deep-field telescopes like Hubble and JWST."
  }
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

function showClubToast(message) {
  let toast = document.getElementById("club-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "club-toast";
    toast.className = "club-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showClubToast.timer);
  showClubToast.timer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function getMoonPhaseData(date = new Date()) {
  const synodicMonth = 29.53058867;
  const knownNewMoon = Date.UTC(2024, 0, 11, 11, 57, 0);
  const diffDays = (date.getTime() - knownNewMoon) / 86400000;
  const cycle = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
  const phaseRatio = cycle / synodicMonth;
  const illumination = Math.round(((1 - Math.cos(phaseRatio * Math.PI * 2)) / 2) * 100);

  let name = "New Moon";
  let tip = "Dark skies ahead—ideal for faint star clusters and the Milky Way.";
  if (phaseRatio >= 0.03 && phaseRatio < 0.22) {
    name = "Waxing Crescent";
    tip = "Look west shortly after sunset for crisp earthshine on the dark lunar limb.";
  } else if (phaseRatio >= 0.22 && phaseRatio < 0.28) {
    name = "First Quarter";
    tip = "Prime crater-watching night—long shadows trace the lunar terminator.";
  } else if (phaseRatio >= 0.28 && phaseRatio < 0.47) {
    name = "Waxing Gibbous";
    tip = "Bright evening moonrise; target prominent maria and bright ray craters.";
  } else if (phaseRatio >= 0.47 && phaseRatio < 0.53) {
    name = "Full Moon";
    tip = "Brilliant all-night glow; great for naked-eye maria mapping and Tycho rays.";
  } else if (phaseRatio >= 0.53 && phaseRatio < 0.72) {
    name = "Waning Gibbous";
    tip = "Rises later in the evening, leaving early twilight dark for constellations.";
  } else if (phaseRatio >= 0.72 && phaseRatio < 0.78) {
    name = "Last Quarter";
    tip = "Early evening skies stay dark—ideal for deep-sky binocular sweeps.";
  } else if (phaseRatio >= 0.78 && phaseRatio < 0.97) {
    name = "Waning Crescent";
    tip = "Minimal moonlight tonight; check the eastern horizon before dawn.";
  }

  const seasonalTargets = [
    "Saturn & Fomalhaut (SW)",
    "Pleiades Cluster (E)",
    "Orion Nebula (SE)",
    "Jupiter in Taurus (High E)"
  ];
  const month = date.getUTCMonth();
  let skyTarget = "Jupiter & the Pleiades";
  if (month >= 2 && month <= 4) skyTarget = "Leo Trio & Venus at dusk";
  else if (month >= 5 && month <= 7) skyTarget = "Summer Triangle & Milky Way core";
  else if (month >= 8 && month <= 10) skyTarget = "Saturn’s rings & Andromeda (M31)";
  else skyTarget = seasonalTargets[date.getUTCDate() % seasonalTargets.length];

  return {
    name,
    illumination,
    ageDays: cycle.toFixed(1),
    phaseRatio,
    tip,
    skyTarget,
    dateLabel: date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }).toUpperCase()
  };
}

function initSkywatchWidgets() {
  const widgets = document.querySelectorAll("[data-skywatch]");
  if (!widgets.length) return;
  const moon = getMoonPhaseData();

  widgets.forEach((widget) => {
    const phaseEl = widget.querySelector("[data-moon-phase]");
    const illumEl = widget.querySelector("[data-moon-illum]");
    const ageEl = widget.querySelector("[data-moon-age]");
    const tipEl = widget.querySelector("[data-moon-tip]");
    const targetEl = widget.querySelector("[data-sky-target]");
    const dateEl = widget.querySelector("[data-sky-date]");
    const discEl = widget.querySelector("[data-moon-disc]");

    if (phaseEl) phaseEl.textContent = moon.name;
    if (illumEl) illumEl.textContent = `${moon.illumination}% LIT`;
    if (ageEl) ageEl.textContent = `DAY ${moon.ageDays} OF 29.5`;
    if (tipEl) tipEl.textContent = moon.tip;
    if (targetEl) targetEl.textContent = moon.skyTarget;
    if (dateEl) dateEl.textContent = moon.dateLabel;
    if (discEl) {
      discEl.style.setProperty("--illum", `${moon.illumination}%`);
      const waxing = moon.phaseRatio <= 0.5;
      discEl.dataset.waxing = waxing ? "true" : "false";
    }
  });
}

function initSkyChecklist() {
  const container = document.getElementById("sky-checklist");
  if (!container) return;
  const state = readStorage(STORAGE_KEYS.checklist, {});
  const boxes = container.querySelectorAll('input[type="checkbox"][data-task]');
  const progressEl = document.getElementById("checklist-progress");

  const updateProgress = () => {
    const done = Array.from(boxes).filter((b) => b.checked).length;
    if (progressEl) progressEl.textContent = `${done} / ${boxes.length} READY`;
  };

  boxes.forEach((box) => {
    const id = box.dataset.task;
    box.checked = Boolean(state[id]);
    box.closest(".check-item")?.classList.toggle("is-done", box.checked);
    box.addEventListener("change", () => {
      state[id] = box.checked;
      writeStorage(STORAGE_KEYS.checklist, state);
      box.closest(".check-item")?.classList.toggle("is-done", box.checked);
      updateProgress();
      if (box.checked) showClubToast("Skywatch step logged");
    });
  });

  updateProgress();
}

function initMeetupRsvps() {
  const buttons = document.querySelectorAll("[data-rsvp-id]");
  if (!buttons.length) return;
  const saved = readStorage(STORAGE_KEYS.rsvp, {});

  buttons.forEach((button) => {
    const id = button.dataset.rsvpId;
    const baseCount = Number(button.dataset.baseCount || 0);
    const card = button.closest("[data-meetup-card]");
    const countEl = card?.querySelector("[data-rsvp-count]");

    const sync = () => {
      const joined = Boolean(saved[id]);
      button.classList.toggle("is-joined", joined);
      button.setAttribute("aria-pressed", String(joined));
      button.textContent = joined ? "SPOT RESERVED ✓" : "RESERVE A SPOT";
      if (countEl) {
        countEl.textContent = `${baseCount + (joined ? 1 : 0)} GOING`;
      }
    };

    sync();
    button.addEventListener("click", () => {
      saved[id] = !saved[id];
      writeStorage(STORAGE_KEYS.rsvp, saved);
      sync();
      showClubToast(saved[id] ? "Spot reserved for this session!" : "Reservation removed.");
    });
  });
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function initQuestionWall() {
  const listEl = document.getElementById("question-wall");
  const form = document.getElementById("question-form");
  if (!listEl || !form) return;

  const getQuestions = () => readStorage(STORAGE_KEYS.questions, DEFAULT_QUESTIONS);
  const getVotes = () => readStorage(STORAGE_KEYS.votes, {});

  const render = () => {
    const questions = getQuestions();
    const votes = getVotes();
    listEl.innerHTML = questions.map((item) => {
      const upvoted = Boolean(votes[item.id]);
      const score = item.votes + (upvoted ? 1 : 0);
      return `
        <article class="question-item">
          <div class="question-top">
            <span class="question-tag">${escapeHtml(item.tag)}</span>
            <span class="question-meta">${escapeHtml(item.author)} · ${escapeHtml(item.time)}</span>
          </div>
          <p class="question-text">${escapeHtml(item.question)}</p>
          <div class="question-actions">
            <button class="vote-button ${upvoted ? "is-voted" : ""}" type="button" data-vote-id="${escapeHtml(item.id)}" aria-pressed="${upvoted}">
              ▲ CURIOUS · <span>${score}</span>
            </button>
          </div>
        </article>`;
    }).join("");

    listEl.querySelectorAll("[data-vote-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.voteId;
        const currentVotes = getVotes();
        currentVotes[id] = !currentVotes[id];
        writeStorage(STORAGE_KEYS.votes, currentVotes);
        render();
      });
    });
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const authorInput = form.querySelector("#q-author");
    const tagInput = form.querySelector("#q-tag");
    const textInput = form.querySelector("#q-text");
    const questionText = textInput.value.trim();
    if (!questionText) return;

    const author = (authorInput.value.trim() || "Curious Member") + " · Club Wall";
    const questions = getQuestions();
    questions.unshift({
      id: `q-${Date.now()}`,
      author,
      tag: tagInput.value,
      question: questionText,
      votes: 1,
      time: "Just now"
    });
    writeStorage(STORAGE_KEYS.questions, questions);
    textInput.value = "";
    render();
    showClubToast("Question added to the Space Science Club board!");
  });

  render();
}

function initMemberPass() {
  const form = document.getElementById("join-form");
  const passBox = document.getElementById("member-pass");
  if (!form || !passBox) return;

  const renderPass = (member) => {
    if (!member) {
      passBox.hidden = true;
      return;
    }
    passBox.hidden = false;
    passBox.querySelector("[data-pass-name]").textContent = member.name;
    passBox.querySelector("[data-pass-track]").textContent = member.track;
    passBox.querySelector("[data-pass-id]").textContent = member.callsign;
  };

  const existing = readStorage(STORAGE_KEYS.member, null);
  renderPass(existing);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.querySelector("#member-name").value.trim();
    const track = form.querySelector("#member-track").value;
    if (!name) return;

    const codeNum = String(100 + ((name.length * 37 + new Date().getMinutes() * 13) % 899));
    const member = {
      name,
      track,
      callsign: `ORB-${codeNum}`
    };
    writeStorage(STORAGE_KEYS.member, member);
    renderPass(member);
    form.reset();
    showClubToast(`Welcome aboard, ${member.callsign}!`);
  });
}

function initFieldNotesPage() {
  const grid = document.getElementById("field-notes-grid");
  if (!grid) return;

  const filterButtons = document.querySelectorAll("[data-filter]");
  const searchInput = document.getElementById("notes-search");
  const countEl = document.getElementById("notes-count");
  const cards = Array.from(grid.querySelectorAll(".field-card"));
  let activeFilter = "ALL";

  const applyFilters = () => {
    const query = (searchInput?.value || "").trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const category = card.dataset.category || "";
      const text = card.textContent.toLowerCase();
      const matchesCategory = activeFilter === "ALL" || category === activeFilter;
      const matchesQuery = !query || text.includes(query);
      const visible = matchesCategory && matchesQuery;
      card.hidden = !visible;
      if (visible) visibleCount++;
    });

    if (countEl) countEl.textContent = `0${visibleCount} NOTES`.slice(-8);
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterButtons.forEach((b) => {
        const current = b === btn;
        b.classList.toggle("is-active", current);
        b.setAttribute("aria-pressed", String(current));
      });
      applyFilters();
    });
  });

  if (searchInput) searchInput.addEventListener("input", applyFilters);

  const modal = document.getElementById("note-modal");
  const closeBtn = document.getElementById("note-modal-close");

  const openNote = (noteKey) => {
    const note = FIELD_NOTE_DETAILS[noteKey];
    if (!note || !modal) return;
    modal.querySelector("[data-note-kicker]").textContent = `${note.code} · ${note.category}`;
    modal.querySelector("[data-note-title]").textContent = note.title;
    modal.querySelector("[data-note-summary]").textContent = note.summary;
    modal.querySelector("[data-note-prompt]").textContent = note.prompt;
    modal.querySelector("[data-note-stats]").innerHTML = note.highlights
      .map((item) => `<div class="note-stat"><span>${escapeHtml(item.label)}</span><strong>${escapeHtml(item.value)}</strong></div>`)
      .join("");
    modal.querySelector("[data-note-body]").innerHTML = note.body
      .map((para) => `<p>${escapeHtml(para)}</p>`)
      .join("");
    const link = modal.querySelector("[data-note-link]");
    link.href = `solar-system.html?target=${encodeURIComponent(note.target)}`;
    link.querySelector("span[data-link-label]").textContent = note.targetLabel;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  };

  const closeNote = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  grid.querySelectorAll("[data-open-note]").forEach((btn) => {
    btn.addEventListener("click", () => openNote(btn.dataset.openNote));
  });

  closeBtn?.addEventListener("click", closeNote);
  modal?.addEventListener("click", (event) => {
    if (event.target === modal) closeNote();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNote();
  });

  applyFilters();
}

function initObservationLog() {
  const listEl = document.getElementById("observation-log-list");
  const form = document.getElementById("observation-form");
  if (!listEl || !form) return;

  const getLogs = () => readStorage(STORAGE_KEYS.logs, DEFAULT_LOGS);

  const render = () => {
    const logs = getLogs();
    listEl.innerHTML = logs.map((entry) => `
      <article class="log-entry">
        <div class="log-meta">
          <span>${escapeHtml(entry.date)} · ${escapeHtml(entry.sky)}</span>
          <strong>${escapeHtml(entry.observer)}</strong>
        </div>
        <h3>${escapeHtml(entry.target)}</h3>
        <p>${escapeHtml(entry.note)}</p>
      </article>
    `).join("");
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const observer = form.querySelector("#log-observer").value.trim() || "Club Member";
    const target = form.querySelector("#log-target").value.trim();
    const sky = form.querySelector("#log-sky").value;
    const note = form.querySelector("#log-note").value.trim();
    if (!target || !note) return;

    const logs = getLogs();
    logs.unshift({
      id: `log-${Date.now()}`,
      observer,
      target,
      sky,
      note,
      date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })
    });
    writeStorage(STORAGE_KEYS.logs, logs);
    form.reset();
    render();
    showClubToast("Observation added to the club log!");
  });

  render();
}

const WORLD_TELEMETRY = [
  { id: "mercury", name: "Mercury", group: "TERRESTRIAL", kind: "ROCKY PLANET", color: "#b2acaa", g: 0.38, yearDays: 88, moons: "0", fact: "Closest planet to the Sun; one solar day lasts two Mercury years." },
  { id: "venus", name: "Venus", group: "TERRESTRIAL", kind: "ROCKY PLANET", color: "#e5ba79", g: 0.91, yearDays: 224.7, moons: "0", fact: "Spins backward relative to most planets under a crushing CO₂ greenhouse." },
  { id: "earth", name: "Earth", group: "TERRESTRIAL", kind: "OCEAN WORLD", color: "#4b9bca", g: 1.0, yearDays: 365.25, moons: "1", fact: "Our baseline 1.00 g gravity and 365.25-day orbital calendar." },
  { id: "moon", name: "The Moon", group: "TERRESTRIAL", kind: "NATURAL SATELLITE", color: "#cbd5e1", g: 0.165, yearDays: 27.3, moons: "—", fact: "One-sixth Earth gravity lets astronauts bound effortlessly across lunar regolith." },
  { id: "mars", name: "Mars", group: "TERRESTRIAL", kind: "ROCKY PLANET", color: "#d7775e", g: 0.38, yearDays: 687, moons: "2", fact: "Nearly twice Earth’s year length, explored today by Perseverance in Jezero Crater." },
  { id: "jupiter", name: "Jupiter", group: "GIANT", kind: "GAS GIANT", color: "#cf9c78", g: 2.53, yearDays: 4333, moons: "115", fact: "Massive gravity at its cloud tops and 115 confirmed moons as of Dec 2026." },
  { id: "saturn", name: "Saturn", group: "GIANT", kind: "GAS GIANT", color: "#dfc88d", g: 1.07, yearDays: 10759, moons: "293", fact: "Low density keeps cloud-top gravity near Earth’s—surrounded by 293 known moons." },
  { id: "uranus", name: "Uranus", group: "GIANT", kind: "ICE GIANT", color: "#88c9c6", g: 0.89, yearDays: 30687, moons: "29", fact: "Rolled ~98° on its side, producing 42-year-long polar seasons." },
  { id: "neptune", name: "Neptune", group: "GIANT", kind: "ICE GIANT", color: "#6585d6", g: 1.14, yearDays: 60190, moons: "16", fact: "A single Neptunian year takes 165 Earth years through supersonic winds." }
];

const QUIZ_QUESTIONS = [
  {
    tag: "PLANETARY SCIENCE · 2026",
    question: "Which planet currently leads the solar system with 293 confirmed moons?",
    options: ["Jupiter", "Saturn", "Uranus", "Neptune"],
    answer: 1,
    target: "saturn",
    explanation: "Continuous discoveries of faint irregular outer moons brought Saturn’s official NASA/IAU tally to 293 confirmed moons, ahead of Jupiter’s 115."
  },
  {
    tag: "SPACECRAFT TELEMETRY",
    question: "Why has the Hubble Space Telescope’s orbital altitude dropped to around ~470 km?",
    options: [
      "NASA fired its thrusters to save fuel",
      "Atmospheric drag pulls it down because it lacks onboard reboost engines",
      "Lunar tidal locking pulled its apogee inward",
      "It was moved closer to dock with ISS"
    ],
    answer: 1,
    target: "satellite",
    explanation: "Deployed around 612 km in 1990 without onboard propulsion, Hubble gradually loses altitude to residual upper-atmosphere drag and now orbits near ~470 km."
  },
  {
    tag: "CELESTIAL MECHANICS",
    question: "What makes Halley’s Comet’s orbit unusual compared with the eight major planets?",
    options: [
      "It orbits in a steep, retrograde ellipse (e = 0.967)",
      "It moves in a perfect circle between Mars and Jupiter",
      "It never approaches closer than Saturn",
      "It orbits Earth instead of the Sun"
    ],
    answer: 0,
    target: "comet",
    explanation: "Halley orbits backward (retrograde) relative to the planets on an elongated ellipse, returning roughly every 75.3 years—next in July 2061."
  },
  {
    tag: "MARS EXPLORATION",
    question: "Why did NASA choose Jezero Crater as Perseverance’s landing site?",
    options: [
      "It is the tallest volcano on Mars",
      "It preserves an ancient river delta and lakebed that could trap biosignatures",
      "It has permanent liquid oceans today",
      "It sits directly beneath Mars’s north polar ice sheet"
    ],
    answer: 1,
    target: "rover",
    explanation: "Clay and carbonate minerals in Jezero’s ancient fan-shaped delta are prime places to preserve signs of ancient microbial life."
  },
  {
    tag: "EXOPLANET AI",
    question: "How do neural networks help missions like TESS discover exoplanets?",
    options: [
      "By steering radio dishes directly toward Mars",
      "By classifying tiny dips in starlight curves caused by planetary transits",
      "By measuring Earth’s Moon phases",
      "By generating 3D asteroid meshes"
    ],
    answer: 1,
    target: "earth",
    explanation: "Deep learning models inspect light curves to distinguish real exoplanet transits from false positives like eclipsing binary stars."
  },
  {
    tag: "PLANETARY SPIN",
    question: "Which planet has a day (sunrise to sunrise) that lasts longer than two of its years?",
    options: ["Mercury", "Mars", "Jupiter", "Neptune"],
    answer: 0,
    target: "mercury",
    explanation: "Mercury orbits the Sun every 88 Earth days but rotates slowly in a 3:2 spin-orbit resonance, making one solar day equal 176 Earth days."
  },
  {
    tag: "ICE GIANTS",
    question: "Which giant planet spins almost completely on its side (~98° axial tilt)?",
    options: ["Saturn", "Jupiter", "Uranus", "Venus"],
    answer: 2,
    target: "uranus",
    explanation: "Uranus’s extreme tilt causes each pole to experience roughly 42 Earth years of continuous sunlight followed by 42 years of darkness."
  },
  {
    tag: "OBSERVING BASICS",
    question: "When do craters on the Moon show the sharpest shadows and 3D detail?",
    options: [
      "Only during a total lunar eclipse",
      "At Full Moon when sunlight hits straight down",
      "Along the day-night terminator during Crescent or Quarter phases",
      "At New Moon when the Moon is unlit"
    ],
    answer: 2,
    target: "moon",
    explanation: "Low-angle sunlight along the lunar terminator casts long, dramatic shadows across crater rims and mountain peaks."
  },
  {
    tag: "EXOPLANETS · PROXIMA",
    question: "How far away is Proxima Centauri b, the closest known exoplanet to Earth?",
    options: ["4.24 light-years", "42 light-years", "420 light-years", "2.5 million light-years"],
    answer: 0,
    target: "proxima-b",
    explanation: "Proxima Centauri b orbits our Sun’s nearest stellar neighbor just 4.24 light-years away."
  },
  {
    tag: "EXOPLANETS · TRAPPIST-1",
    question: "How many Earth-sized rocky planets orbit the ultracool dwarf star TRAPPIST-1?",
    options: ["Two", "Four", "Seven", "Twelve"],
    answer: 2,
    target: "trappist-1e",
    explanation: "TRAPPIST-1 hosts seven tightly packed Earth-sized worlds—several inside the star’s habitable zone."
  },
  {
    tag: "BLACK HOLES",
    question: "What is the supermassive black hole at the center of our Milky Way called?",
    options: ["Cygnus X-1", "Sagittarius A*", "M87*", "Andromeda Core"],
    answer: 1,
    target: "sun",
    explanation: "Sagittarius A* packs roughly 4 million solar masses at the heart of the Milky Way, 26,670 light-years away."
  },
  {
    tag: "EXOPLANETS · EXTREME WORLDS",
    question: "What makes the hot gas giant HD 189733 b famous among astronomers?",
    options: [
      "It has rings larger than Saturn’s",
      "Deep cobalt clouds where silicate glass may rain sideways in 8,700 km/h winds",
      "It is colder than Pluto",
      "It orbits backward around Jupiter"
    ],
    answer: 1,
    target: "hd-189733b",
    explanation: "HD 189733 b appears deep azure blue because high-altitude silicate particles scatter blue light in extreme winds."
  },
  {
    tag: "ORBITAL MECHANICS",
    question: "Where does the James Webb Space Telescope (JWST) orbit to stay thermally shielded?",
    options: ["500 km Low Earth Orbit", "Geostationary orbit", "Sun–Earth Lagrange Point L2 (~1.5 million km away)", "Around the Moon"],
    answer: 2,
    target: "earth",
    explanation: "Orbiting L2 keeps Earth, the Moon, and the Sun on one side of JWST’s tennis-court-sized sunshield."
  },
  {
    tag: "VENUS ATMOSPHERE",
    question: "Why is Venus hotter than Mercury even though Mercury is closer to the Sun?",
    options: [
      "Venus has more active volcanoes than Jupiter’s moon Io",
      "A runaway carbon-dioxide greenhouse traps heat beneath thick sulfuric clouds",
      "Venus rotates faster than any other planet",
      "Venus has a huge magnetic field"
    ],
    answer: 1,
    target: "venus",
    explanation: "Venus’s dense CO₂ atmosphere creates a surface pressure 92× Earth’s and bakes the planet near 465 °C."
  },
  {
    tag: "SPACEFLIGHT · 2026",
    question: "Which historic crewed lunar flyby mission flew astronauts around the Moon in April 2026?",
    options: ["Apollo 18", "Artemis II", "Artemis IV", "Gateway I"],
    answer: 1,
    target: "moon",
    explanation: "Artemis II launched Reid Wiseman, Victor Glover, Christina Koch, and Jeremy Hansen aboard Orion Integrity on April 1–11, 2026."
  },
  {
    tag: "INTERSTELLAR · 2026",
    question: "What distance milestone did Voyager 1 reach on November 18, 2026?",
    options: ["1 astronomical unit", "1 light-year", "1 light-day (~25.9 billion km)", "Crossing into Andromeda"],
    answer: 2,
    target: "neptune",
    explanation: "Voyager 1 became the first spacecraft to travel one light-day (~173.5 AU) from Earth, so radio signals now take 24 hours each way."
  },
  {
    tag: "PLANETARY MISSIONS · 2026",
    question: "Which icy-ocean mission used an Earth gravity assist in December 2026 on its way to Jupiter?",
    options: ["Europa Clipper", "Dragonfly", "OSIRIS-APEX", "Cassini II"],
    answer: 0,
    target: "jupiter",
    explanation: "Europa Clipper flew ~3,200 km past Earth on December 3, 2026, staying on track to arrive at Jupiter in April 2030."
  },
  {
    tag: "OBSERVATORIES · 2026",
    question: "What is the resolution of the Vera C. Rubin Observatory camera that began LSST in July 2026?",
    options: ["320 megapixels", "1,200 megapixels", "3,200 megapixels", "8,000 megapixels"],
    answer: 2,
    target: "sun",
    explanation: "Rubin’s 3,200-megapixel LSSTCam sweeps the entire southern sky every few nights to track asteroids, supernovae, and dark matter."
  }
];

function initPlanetsCalculator() {
  const grid = document.getElementById("world-grid");
  const weightInput = document.getElementById("calc-weight");
  const ageInput = document.getElementById("calc-age");
  const unitSelect = document.getElementById("calc-unit");
  const unitLabel = document.getElementById("weight-unit-label");
  const countEl = document.getElementById("worlds-count");
  const filterBtns = document.querySelectorAll("[data-world-filter]");
  if (!grid || !weightInput || !ageInput || !unitSelect) return;

  let activeGroup = "ALL";

  const render = () => {
    const weight = Math.max(0, Number(weightInput.value) || 0);
    const age = Math.max(0, Number(ageInput.value) || 0);
    const unit = unitSelect.value;
    if (unitLabel) unitLabel.textContent = unit.toUpperCase();

    const filtered = WORLD_TELEMETRY.filter((w) => activeGroup === "ALL" || w.group === activeGroup);
    if (countEl) countEl.textContent = `0${filtered.length} WORLDS`.slice(-9);

    grid.innerHTML = filtered.map((world) => {
      const localWeight = (weight * world.g).toFixed(1);
      const localAge = ((age * 365.25) / world.yearDays).toFixed(world.yearDays > 1000 ? 2 : 1);
      const ageUnit = world.id === "moon" ? "lunar cycles" : "yrs";
      const gravityPct = Math.min(100, Math.round((world.g / 2.53) * 100));
      return `
        <article class="world-card" style="--planet-color: ${world.color}">
          <div class="world-card-head">
            <span class="world-kind">${world.kind}</span>
            <span class="world-orb" aria-hidden="true"></span>
          </div>
          <h3>${world.name}</h3>
          <p>${world.fact}</p>
          <div class="world-metrics">
            <div><span>YOUR WEIGHT</span><strong>${localWeight} ${unit}</strong></div>
            <div><span>YOUR AGE</span><strong>${localAge} ${ageUnit}</strong></div>
            <div><span>GRAVITY</span><strong>${world.g.toFixed(2)} g</strong></div>
            <div><span>KNOWN MOONS</span><strong>${world.moons}</strong></div>
          </div>
          <div class="gravity-track" aria-hidden="true"><div class="gravity-fill" style="width: ${gravityPct}%"></div></div>
          <a class="text-link" href="solar-system.html?target=${encodeURIComponent(world.id)}">Inspect in 3D <span>↗</span></a>
        </article>`;
    }).join("");
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeGroup = btn.dataset.worldFilter;
      filterBtns.forEach((b) => {
        const current = b === btn;
        b.classList.toggle("is-active", current);
        b.setAttribute("aria-pressed", String(current));
      });
      render();
    });
  });

  [weightInput, ageInput, unitSelect].forEach((el) => el.addEventListener("input", render));
  render();
}

function initSpaceQuiz() {
  const shell = document.getElementById("quiz-shell");
  const body = document.getElementById("quiz-body");
  const trackEl = document.getElementById("quiz-race-track");
  const stepLabel = document.getElementById("quiz-step-label");
  const scoreLabel = document.getElementById("quiz-score-label");
  const progressFill = document.getElementById("quiz-progress-fill");
  const modeBtns = document.querySelectorAll("[data-race-len]");
  if (!shell || !body) return;

  let raceLen = 8;
  let pool = QUIZ_QUESTIONS.slice(0, raceLen);
  let index = 0;
  let score = 0;
  let streak = 0;
  let bestStreak = 0;
  let playerProgress = 0;
  let botTimer = null;
  let finished = false;
  let history = [];

  const bots = [
    { name: "NOVA-7", progress: 0, speed: 0.72, icon: "🛸" },
    { name: "KEPLER-X", progress: 0, speed: 0.58, icon: "🛰️" },
    { name: "VEGA-AI", progress: 0, speed: 0.48, icon: "☄️" }
  ];

  const renderRaceTrack = () => {
    if (!trackEl) return;
    const racers = [
      { name: "YOU", progress: playerProgress, icon: "🚀", isPlayer: true },
      ...bots
    ];
    trackEl.innerHTML = racers.map((r) => `
      <div class="race-lane ${r.isPlayer ? "is-player" : ""}">
        <span class="race-racer">${r.name}</span>
        <div class="race-bar">
          <div class="race-fill" style="width: ${Math.min(100, r.progress).toFixed(1)}%"></div>
          <span class="race-rocket" style="left: ${Math.min(100, r.progress).toFixed(1)}%">${r.icon}</span>
        </div>
        <span class="race-pct">${Math.round(Math.min(100, r.progress))}%</span>
      </div>
    `).join("");
  };

  const stopBots = () => {
    if (botTimer) {
      clearInterval(botTimer);
      botTimer = null;
    }
  };

  const startBots = () => {
    stopBots();
    botTimer = setInterval(() => {
      if (finished) return;
      bots.forEach((b) => {
        if (b.progress < 100) {
          const jitter = Math.random() < 0.72 ? b.speed * (2.6 + Math.random() * 2.2) : 0.25;
          b.progress = Math.min(100, b.progress + jitter);
        }
      });
      renderRaceTrack();
    }, 900);
  };

  const updateHeader = () => {
    const total = pool.length;
    const shownIndex = Math.min(index + 1, total);
    if (stepLabel) {
      stepLabel.textContent = index >= total
        ? "RACE COMPLETE"
        : `QUESTION ${String(shownIndex).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    }
    if (scoreLabel) scoreLabel.textContent = `SCORE ${score} · STREAK ${streak}`;
    if (progressFill) {
      progressFill.style.width = `${Math.round((index / total) * 100)}%`;
    }
  };

  const renderSummary = () => {
    finished = true;
    stopBots();
    updateHeader();
    renderRaceTrack();

    const total = pool.length;
    const pct = Math.round((score / total) * 100);
    const standings = [
      { name: "YOU", progress: playerProgress, isPlayer: true },
      ...bots.map((b) => ({ name: b.name, progress: b.progress, isPlayer: false }))
    ].sort((a, b) => b.progress - a.progress);
    const place = standings.findIndex((s) => s.isPlayer) + 1;
    const placeLabels = ["1ST PLACE 🏆", "2ND PLACE 🥈", "3RD PLACE 🥉", "4TH PLACE"];

    let rank = "NEBULA SCOUT";
    if (pct >= 85 && place === 1) rank = "GALACTIC CHAMPION";
    else if (pct >= 62) rank = "COSMIC NAVIGATOR";

    const missedCount = history.filter((h) => !h.correct).length;
    const orderedReview = [...history].sort((a, b) => Number(a.correct) - Number(b.correct));

    body.innerHTML = `
      <span class="club-badge">${placeLabels[place - 1]} · ${rank}</span>
      <h2 class="quiz-question">You finished ${placeLabels[place - 1].toLowerCase()} with ${score}/${total} (${pct}%)</h2>
      <p style="color: var(--muted); margin: 0 0 20px;">Best streak: <strong style="color: var(--accent)">${bestStreak}</strong>. Standings: ${standings.map((s, idx) => `#${idx + 1} ${s.name} (${Math.round(s.progress)}%)`).join(" · ")}</p>
      <div class="quiz-actions">
        <button class="button button-primary" id="quiz-restart" type="button">Race again <span aria-hidden="true">↻</span></button>
        <a class="button-ghost" href="gravity-lab.html">Explore Simulations <span aria-hidden="true">↗</span></a>
      </div>
      <div class="quiz-review-wrap">
        <div class="quiz-review-head">
          <h3>Explanation review (${missedCount === 0 ? "perfect run" : `${missedCount} missed`})</h3>
          <span class="quiz-pill">${history.length} QUESTIONS</span>
        </div>
        <div class="quiz-review-list">
          ${orderedReview.map((item) => `
            <article class="quiz-review-item ${item.correct ? "is-correct" : "is-wrong"}">
              <div class="quiz-review-meta">
                <span>${escapeHtml(item.tag)}</span>
                <span class="quiz-review-status">${item.correct ? "CORRECT ✓" : "MISSED"}</span>
              </div>
              <h4>${escapeHtml(item.question)}</h4>
              <p class="quiz-review-ans">
                ${item.correct
                  ? `Answer: <strong>${escapeHtml(item.correctText)}</strong>`
                  : `Your pick: ${escapeHtml(item.chosenText)} · Correct: <strong>${escapeHtml(item.correctText)}</strong>`}
              </p>
              <p class="quiz-review-why"><strong>Why:</strong> ${escapeHtml(item.explanation)}</p>
            </article>
          `).join("")}
        </div>
      </div>`;

    document.getElementById("quiz-restart")?.addEventListener("click", resetRace);
  };

  const renderQuestion = () => {
    if (index >= pool.length) {
      renderSummary();
      return;
    }
    updateHeader();
    renderRaceTrack();
    const q = pool[index];
    const letters = ["A", "B", "C", "D"];

    body.innerHTML = `
      <span class="club-badge">${escapeHtml(q.tag)}</span>
      <h2 class="quiz-question">${escapeHtml(q.question)}</h2>
      <div class="quiz-options">
        ${q.options.map((opt, i) => `
          <button class="quiz-option" type="button" data-choice="${i}">
            <span class="quiz-option-key">${letters[i]}</span>
            <span>${escapeHtml(opt)}</span>
          </button>`).join("")}
      </div>
      <div class="quiz-feedback" id="quiz-feedback" hidden></div>`;

    const buttons = Array.from(body.querySelectorAll(".quiz-option"));
    const feedback = document.getElementById("quiz-feedback");

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.dataset.choice);
        const correct = chosen === q.answer;
        const stepGain = 100 / pool.length;
        if (correct) {
          score += 1;
          streak += 1;
          bestStreak = Math.max(bestStreak, streak);
          playerProgress = Math.min(100, playerProgress + stepGain * (streak >= 3 ? 1.18 : 1));
          showClubToast(streak >= 3 ? `TURBO STREAK ×${streak}!` : "Rocket boosted!");
        } else {
          streak = 0;
          playerProgress = Math.min(100, playerProgress + stepGain * 0.25);
        }

        history.push({
          tag: q.tag,
          question: q.question,
          chosenText: q.options[chosen],
          correctText: q.options[q.answer],
          correct,
          explanation: q.explanation
        });

        buttons.forEach((b, i) => {
          b.disabled = true;
          if (i === q.answer) b.classList.add("is-correct");
          else if (i === chosen && !correct) b.classList.add("is-wrong");
        });

        updateHeader();
        renderRaceTrack();
        if (feedback) {
          feedback.hidden = false;
          feedback.innerHTML = `
            <strong>${correct ? "CORRECT · TURBO THRUST ENGAGED" : "NOT QUITE · LEARN WHY BELOW"}</strong>
            ${!correct ? `
              <div class="quiz-answer-compare">
                <div><span>YOUR PICK</span> ${escapeHtml(q.options[chosen])}</div>
                <div><span>CORRECT</span> <strong>${escapeHtml(q.options[q.answer])}</strong></div>
              </div>` : ""}
            <div class="quiz-why-box">
              <strong>WHY IT'S CORRECT</strong>
              <p>${escapeHtml(q.explanation)}</p>
            </div>
            <div class="quiz-actions">
              <button class="button button-primary" id="quiz-next" type="button">${index + 1 >= pool.length ? "Finish &amp; review" : "Next question"} <span aria-hidden="true">→</span></button>
              <a class="text-link" href="solar-system.html?target=${encodeURIComponent(q.target)}">Inspect target in 3D <span>↗</span></a>
            </div>`;
          document.getElementById("quiz-next")?.addEventListener("click", () => {
            index += 1;
            renderQuestion();
          });
        }
      });
    });
  };

  const resetRace = () => {
    pool = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, raceLen);
    index = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    playerProgress = 0;
    finished = false;
    history = [];
    bots.forEach((b) => { b.progress = 0; });
    startBots();
    renderQuestion();
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      raceLen = Number(btn.dataset.raceLen) || 8;
      modeBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      resetRace();
    });
  });

  resetRace();
}

function initReplayIntro() {
  const btn = document.getElementById("replay-intro");
  if (!btn) return;
  btn.addEventListener("click", () => {
    try {
      sessionStorage.removeItem("orbital.introPlayed.v1");
    } catch {}
    const url = new URL("index.html", window.location.href);
    url.searchParams.set("replay", "1");
    window.location.assign(url.href);
  });
}

initSkywatchWidgets();
initSkyChecklist();
initMeetupRsvps();
initQuestionWall();
initMemberPass();
initFieldNotesPage();
initObservationLog();
initPlanetsCalculator();
initSpaceQuiz();
initReplayIntro();
