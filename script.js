const PLANETS = [
  { id: "mercury", name: "Mercury", color: "#b2acaa", base: "#777477", radius: .46, orbit: 5.3, year: 88, spin: 1407.6, distance: ".39 AU", moons: "0", kind: "TERRESTRIAL", fact: "A cratered iron world racing around the Sun every 88 days." },
  { id: "venus", name: "Venus", color: "#e5ba79", base: "#bd8950", radius: .72, orbit: 8, year: 225, spin: -5832.5, distance: ".72 AU", moons: "0", kind: "TERRESTRIAL", fact: "A volcanic world wrapped in dense clouds of sulfuric acid." },
  { id: "earth", name: "Earth", color: "#4b9bca", base: "#184d77", radius: .84, orbit: 11, year: 365, spin: 23.9, distance: "1.00 AU", moons: "1", kind: "TERRESTRIAL", fact: "Our pale blue dot: one ocean world, and the only known home for life." },
  { id: "mars", name: "Mars", color: "#d7775e", base: "#a84d39", radius: .67, orbit: 15, year: 687, spin: 24.6, distance: "1.52 AU", moons: "2", kind: "TERRESTRIAL", fact: "A cold desert planet. Perseverance is exploring its ancient river delta." },
  { id: "jupiter", name: "Jupiter", color: "#cf9c78", base: "#bd896d", radius: 2.45, orbit: 20.5, year: 4333, spin: 9.9, distance: "5.20 AU", moons: "115", kind: "GAS GIANT", fact: "King of the planets, with striped cloud belts and a centuries-old storm." },
  { id: "saturn", name: "Saturn", color: "#dfc88d", base: "#c5a96e", radius: 2.04, orbit: 26, year: 10759, spin: 10.7, distance: "9.58 AU", moons: "293", kind: "GAS GIANT", fact: "A giant of hydrogen and helium, encircled by spectacular icy rings." },
  { id: "uranus", name: "Uranus", color: "#88c9c6", base: "#66aaa9", radius: 1.28, orbit: 31, year: 30687, spin: -17.2, distance: "19.2 AU", moons: "29", kind: "ICE GIANT", fact: "An ice giant tipped onto its side, rotating through its long seasons." },
  { id: "neptune", name: "Neptune", color: "#6585d6", base: "#3158ad", radius: 1.25, orbit: 36, year: 60190, spin: 16.1, distance: "30.1 AU", moons: "16", kind: "ICE GIANT", fact: "A distant blue world swept by supersonic winds and storms." }
];

const EXOPLANETS = [
  { id: "proxima-b", name: "Proxima Cen b", color: "#f87171", base: "#7f1d1d", radius: .92, orbit: 42, year: 11200, spin: 268, distance: "4.24 LY", moons: "PROXIMA CEN", kind: "EXOPLANET · ROCKY", fact: "Closest known exoplanet to Earth, orbiting in the temperate zone of a red dwarf star." },
  { id: "trappist-1e", name: "TRAPPIST-1e", color: "#38bdf8", base: "#0c4a6e", radius: .88, orbit: 47, year: 6100, spin: 146, distance: "40.7 LY", moons: "TRAPPIST-1", kind: "EXOPLANET · TEMPERATE", fact: "One of seven Earth-sized planets around TRAPPIST-1—a prime candidate for liquid surface oceans." },
  { id: "kepler-186f", name: "Kepler-186f", color: "#fb923c", base: "#7c2d12", radius: .98, orbit: 52, year: 13000, spin: 38, distance: "579 LY", moons: "KEPLER-186", kind: "EXOPLANET · SUPER-EARTH", fact: "First Earth-sized world confirmed inside the habitable zone of another star." },
  { id: "cancri-55e", name: "55 Cancri e", color: "#fbbf24", base: "#991b1b", radius: 1.35, orbit: 57, year: 7400, spin: 18, distance: "41 LY", moons: "55 CANCRI A", kind: "EXOPLANET · LAVA WORLD", fact: "An ultra-hot rocky super-Earth whipped around its star in 18 hours, covered in magma oceans." },
  { id: "hd-189733b", name: "HD 189733 b", color: "#60a5fa", base: "#1e3a8a", radius: 1.95, orbit: 62, year: 22100, spin: 53, distance: "64.5 LY", moons: "HD 189733", kind: "EXOPLANET · HOT JUPITER", fact: "A deep-cobalt gas giant swept by 8,700 km/h winds and clouds of molten silicate glass." }
];

const ALL_WORLDS = [...PLANETS, ...EXOPLANETS];

const OBJECTS = {
  parker: { name: "Parker Solar Probe", kind: "SUN · SOLAR PROBE", badge: "PERIHELION RECORD", category: "deep", icon: "probe", color: "#fb923c", host: "SUN", description: "NASA's sun-touching spacecraft shielded behind carbon-carbon foam as it dives straight through the solar corona.", stat1Label: "HEAT SHIELD", stat1: "1,377 °C", stat2Label: "TOP SPEED", stat2: "692,000 KM/H" },
  bepicolombo: { name: "BepiColombo", kind: "MERCURY · ORBITER", badge: "ESA / JAXA", category: "orbiters", icon: "satellite", color: "#cbd5e1", host: "MERCURY", description: "Dual ESA–JAXA orbiter mission built to map Mercury's dense iron core, surface craters, and magnetic field.", stat1Label: "LAUNCHED", stat1: "OCT 2018", stat2Label: "TARGET", stat2: "MERCURY ORBIT" },
  venera13: { name: "Venera 13", kind: "VENUS · LANDER", badge: "HISTORIC LANDER", category: "rovers", icon: "lander", color: "#f59e0b", host: "VENUS", description: "Iconic Soviet titanium lander that returned the first color panoramas from Venus's crushing volcanic plains.", stat1Label: "SURFACE TEMP", stat1: "457 °C", stat2Label: "SURVIVED", stat2: "127 MIN" },
  magellan: { name: "Magellan", kind: "VENUS · RADAR ORBITER", badge: "SURFACE MAPPED", category: "orbiters", icon: "probe", color: "#eab308", host: "VENUS", description: "NASA's radar mapper pierced Venus's sulfuric clouds to reveal 98% of the planet's volcanic terrain.", stat1Label: "RADAR MAP", stat1: "98% PLANET", stat2Label: "MISSION", stat2: "1990–1994" },
  satellite: { name: "Hubble Telescope", kind: "EARTH · SPACE TELESCOPE", badge: "IN ORBIT", category: "orbiters", icon: "satellite", color: "#38bdf8", host: "EARTH", description: "Legendary optical observatory circling Earth above the atmosphere, still imaging deep galaxies in 2026.", stat1Label: "ORBIT", stat1: "LOW EARTH", stat2Label: "ALTITUDE", stat2: "~470 KM" },
  iss: { name: "ISS", kind: "EARTH · SPACE STATION", badge: "CREWED ORBIT", category: "orbiters", icon: "satellite", color: "#e2e8f0", host: "EARTH", description: "The largest orbital laboratory ever assembled, continuously inhabited in low Earth orbit since 2000.", stat1Label: "SPAN", stat1: "109 METERS", stat2Label: "ORBITS/DAY", stat2: "15.5 ORBITS" },
  jwst: { name: "James Webb", kind: "EARTH L2 · TELESCOPE", badge: "INFRARED ACTIVE", category: "deep", icon: "telescope", color: "#fbbf24", host: "EARTH L2", description: "Gold-mirrored infrared flagship stationed 1.5 million km beyond Earth, peering back to the universe's first galaxies.", stat1Label: "POSITION", stat1: "SUN–EARTH L2", stat2Label: "MIRROR", stat2: "6.5 M GOLD" },
  moon: { name: "The Moon", kind: "EARTH · NATURAL SATELLITE", badge: "LUNA · EARTH", category: "orbiters", icon: "moon", color: "#cbd5e1", host: "EARTH", description: "Earth's only natural satellite: a cratered world driving ocean tides and destination of Artemis II.", stat1Label: "ORBIT", stat1: "27.3 DAYS", stat2Label: "DISTANCE", stat2: "384,400 KM" },
  rover: { name: "Perseverance", kind: "MARS · ROVER", badge: "MISSION ACTIVE", category: "rovers", icon: "rover", color: "#f97316", host: "MARS", description: "NASA's robotic geologist exploring Jezero Crater's ancient river delta and sealing rock samples for future return.", stat1Label: "LOCATION", stat1: "JEZERO CRATER", stat2Label: "LANDED", stat2: "FEB 2021" },
  curiosity: { name: "Curiosity", kind: "MARS · ROVER", badge: "MISSION ACTIVE", category: "rovers", icon: "rover", color: "#fbbf24", host: "MARS", description: "Nuclear-powered rover climbing Mount Sharp inside Gale Crater, proving Mars once held habitable freshwater lakes.", stat1Label: "LOCATION", stat1: "GALE CRATER", stat2Label: "LANDED", stat2: "AUG 2012" },
  zhurong: { name: "Zhurong", kind: "MARS · ROVER", badge: "UTOPIA PLANITIA", category: "rovers", icon: "rover", color: "#38bdf8", host: "MARS", description: "China's butterfly-winged solar rover that surveyed ancient shoreline plains and buried subsurface ice.", stat1Label: "LOCATION", stat1: "UTOPIA PLANITIA", stat2Label: "LANDED", stat2: "MAY 2021" },
  mro: { name: "Mars Recon Orbiter", kind: "MARS · ORBITER", badge: "RELAY ACTIVE", category: "orbiters", icon: "satellite", color: "#f87171", host: "MARS", description: "High-resolution camera satellite scouting landing sites and relaying daily data from Mars surface rovers.", stat1Label: "CAMERA", stat1: "HiRISE 30 CM", stat2Label: "IN ORBIT", stat2: "SINCE 2006" },
  juno: { name: "Juno", kind: "JUPITER · POLAR ORBITER", badge: "POLAR MISSION", category: "orbiters", icon: "probe", color: "#60a5fa", host: "JUPITER", description: "Pinwheel solar-powered probe sweeping over Jupiter's auroras, deep storms, and icy Galilean moons.", stat1Label: "ORBIT TYPE", stat1: "POLAR ELLIPSE", stat2Label: "ARRIVED", stat2: "JUL 2016" },
  clipper: { name: "Europa Clipper", kind: "JUPITER · EN ROUTE", badge: "DEC 2026 FLYBY", category: "orbiters", icon: "satellite", color: "#67e8f9", host: "JUPITER", description: "Completing its December 2026 Earth gravity assist on the road to probe Europa's hidden saltwater ocean.", stat1Label: "DEC 2026", stat1: "EARTH ASSIST", stat2Label: "ARRIVAL", stat2: "APR 2030" },
  cassini: { name: "Cassini–Huygens", kind: "SATURN · ORBITER", badge: "LEGACY ICON", category: "orbiters", icon: "probe", color: "#fde047", host: "SATURN", description: "Orbited Saturn for 13 years, deployed Huygens onto Titan, and ended with a daring dive through the ring gap.", stat1Label: "MISSION", stat1: "2004–2017", stat2Label: "HIGHLIGHT", stat2: "TITAN LANDING" },
  voyager1: { name: "Voyager 1", kind: "INTERSTELLAR · PROBE", badge: "1 LIGHT-DAY", category: "deep", icon: "probe", color: "#a78bfa", host: "INTERSTELLAR", description: "Humanity's farthest ambassador. In November 2026, it crossed one full light-day (~173.5 AU) from Earth.", stat1Label: "DISTANCE", stat1: "~173.5 AU", stat2Label: "SIGNAL TIME", stat2: "24+ HOURS" },
  newhorizons: { name: "New Horizons", kind: "KUIPER BELT · PROBE", badge: "OUTER SYSTEM", category: "deep", icon: "probe", color: "#f472b6", host: "KUIPER BELT", description: "Piano-sized explorer that unveiled Pluto's heart-shaped glacier and continues charting the distant Kuiper Belt.", stat1Label: "FLYBY", stat1: "PLUTO · 2015", stat2Label: "ZONE", stat2: "KUIPER BELT" },
  comet: { name: "Halley’s Comet", kind: "SOL · PERIODIC COMET", badge: "NEXT: 2061", category: "deep", icon: "comet", color: "#7dd3fc", host: "SOLAR ORBIT", description: "A returning visitor on a steep, retrograde ellipse. Its period and eccentricity use measured values; the displayed path is scaled to clear the enlarged Sun.", stat1Label: "ORBIT PERIOD", stat1: "75.32 YEARS", stat2Label: "ECCENTRICITY", stat2: "0.967" },
  sun: { name: "The Sun", kind: "G2V MAIN-SEQUENCE STAR", badge: "SOL · 01", description: "The star at the centre of our planetary system. Its gravity holds eight planets in orbit.", stat1Label: "AGE", stat1: "4.6 BILLION YR", stat2Label: "DIAMETER", stat2: "1.39 MILLION KM" }
};

const ASSET_ORDER = [
  "parker", "bepicolombo", "venera13", "magellan",
  "satellite", "iss", "jwst", "moon",
  "rover", "curiosity", "zhurong", "mro",
  "juno", "clipper", "cassini",
  "voyager1", "newhorizons", "comet"
];
let currentAssetFilter = "all";

const $ = (id) => document.getElementById(id);
const canvas = $("space");
const loading = $("loading-state");
const fallback = $("webgl-fallback");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const textureCache = new Map();
let toastTimer;
let focusHandler = null;

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

function renderPlanetPicker() {
  const list = $("planet-list");
  PLANETS.forEach((planet, index) => {
    const button = document.createElement("button");
    button.className = "planet-button";
    button.type = "button";
    button.dataset.planet = planet.id;
    button.setAttribute("aria-label", `Inspect ${planet.name}`);
    button.setAttribute("aria-pressed", "false");
    button.style.setProperty("--planet-color", planet.color);
    button.innerHTML = `<span class="planet-glyph" aria-hidden="true"></span><span class="planet-name">${planet.name}</span>`;
    button.addEventListener("click", () => selectObject(planet.id));
    list.append(button);
    if (index === 0) button.dataset.index = "01";
  });
}

function renderExoplanetPicker() {
  const list = $("exoplanet-list");
  if (!list) return;
  EXOPLANETS.forEach((planet) => {
    const button = document.createElement("button");
    button.className = "exoplanet-pill";
    button.type = "button";
    button.dataset.planet = planet.id;
    button.style.setProperty("--planet-color", planet.color);
    button.innerHTML = `<span class="exoplanet-dot" aria-hidden="true"></span><span>${planet.name}</span>`;
    button.addEventListener("click", () => selectObject(planet.id));
    list.append(button);
  });
}

function assetIconMarkup(iconType) {
  if (iconType === "lander") return `<span class="asset-icon lander-icon" aria-hidden="true"><i></i><b></b><em></em></span>`;
  if (iconType === "probe") return `<span class="asset-icon probe-icon" aria-hidden="true"><i></i><b></b><em></em></span>`;
  if (iconType === "telescope") return `<span class="asset-icon telescope-icon" aria-hidden="true"><i></i><b></b></span>`;
  if (iconType === "moon") return `<span class="asset-icon moon-icon" aria-hidden="true"><i></i></span>`;
  if (iconType === "comet") return `<span class="asset-icon comet-icon" aria-hidden="true"><i></i><b></b></span>`;
  if (iconType === "satellite") return `<span class="asset-icon satellite-icon" aria-hidden="true"><i></i><b></b></span>`;
  return `<span class="asset-icon rover-icon" aria-hidden="true"><i></i><b></b><em></em></span>`;
}

function renderAssetList(selectedId = null) {
  const list = $("asset-list");
  if (!list) return;
  const ids = ASSET_ORDER.filter((id) => {
    if (currentAssetFilter === "all") return true;
    return OBJECTS[id]?.category === currentAssetFilter;
  });
  const count = $("asset-count");
  if (count) {
    count.textContent = currentAssetFilter === "all"
      ? `${ASSET_ORDER.length} TRACKED`
      : `${String(ids.length).padStart(2, "0")} / ${ASSET_ORDER.length}`;
  }
  list.innerHTML = "";
  ids.forEach((id) => {
    const meta = OBJECTS[id];
    const button = document.createElement("button");
    button.className = "asset-card";
    button.type = "button";
    button.setAttribute("role", "listitem");
    button.dataset.target = id;
    button.style.setProperty("--asset-color", meta.color || "#38bdf8");
    if (selectedId === id) button.classList.add("is-selected");
    button.innerHTML = `${assetIconMarkup(meta.icon)}<span class="asset-copy"><strong>${meta.name}</strong><small>${meta.kind} <i class="asset-live"></i></small></span><span class="asset-arrow" aria-hidden="true">↗</span>`;
    button.addEventListener("click", () => selectObject(id));
    list.append(button);
  });
}

function renderDetails(id) {
  const planet = ALL_WORLDS.find((item) => item.id === id);
  const isExo = EXOPLANETS.some((item) => item.id === id);
  const object = planet || OBJECTS[id];
  if (!object) return;
  const detail = $("object-detail");
  const color = planet ? planet.color : id === "sun" ? "#ffc56b" : (object.color || "#38bdf8");
  detail.style.setProperty("--planet-color", color);
  detail.innerHTML = `
    <div class="detail-kicker"><span>${planet ? planet.kind : object.kind}</span><span class="detail-badge">${isExo ? "EXOPLANET FILE" : planet ? "PLANET FILE" : object.badge}</span></div>
    <h3 class="detail-title"><span class="detail-orb" aria-hidden="true"></span>${object.name}</h3>
    <p class="detail-description">${planet ? planet.fact : object.description}</p>
    <div class="detail-stats">
      <div class="detail-stat"><span>${isExo ? "Distance" : planet ? "Orbital distance" : object.stat1Label}</span><strong>${planet ? planet.distance : object.stat1}</strong></div>
      <div class="detail-stat"><span>${isExo ? "Host star" : planet ? "Known moons" : object.stat2Label}</span><strong>${planet ? planet.moons : object.stat2}</strong></div>
    </div>`;
  document.querySelectorAll(".planet-button, .exoplanet-pill").forEach((button) => {
    const selected = button.dataset.planet === id;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  document.querySelectorAll(".asset-card").forEach((button) => {
    const selected = button.dataset.target === id;
    button.classList.toggle("is-selected", selected);
  });
}

renderPlanetPicker();
renderExoplanetPicker();
renderAssetList();

document.querySelectorAll(".asset-filter-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    currentAssetFilter = pill.dataset.filter || "all";
    document.querySelectorAll(".asset-filter-pill").forEach((item) => {
      const active = item === pill;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    const activeCard = document.querySelector(".asset-card.is-selected");
    renderAssetList(activeCard ? activeCard.dataset.target : null);
  });
});

async function startSimulation() {
  try {
    const [THREE, controlsModule, envModule] = await Promise.all([
      import("https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js"),
      import("https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/controls/TrackballControls.js"),
      import("https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/environments/RoomEnvironment.js").catch(() => null)
    ]);
    initialize(THREE, controlsModule.TrackballControls, envModule ? envModule.RoomEnvironment : null);
  } catch (error) {
    console.error("Unable to load the 3D simulation.", error);
    loading.classList.add("is-hidden");
    fallback.hidden = false;
    $("render-status").textContent = "3D UNAVAILABLE";
    showToast("Could not load the 3D engine. Check your connection and reload.");
  }
}

function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function makeNoiseField(columns, rows, seed) {
  const random = seededRandom(seed);
  const values = Float32Array.from({ length: columns * rows }, random);
  return (x, y) => {
    const wrappedX = ((x % 1) + 1) % 1 * columns;
    const clampedY = Math.max(0, Math.min(.999999, y)) * rows;
    const left = Math.floor(wrappedX);
    const top = Math.floor(clampedY);
    const fx = wrappedX - left;
    const fy = clampedY - top;
    const smoothX = fx * fx * (3 - 2 * fx);
    const smoothY = fy * fy * (3 - 2 * fy);
    const nextX = (left + 1) % columns;
    const nextY = Math.min(top + 1, rows - 1);
    const upper = values[top * columns + left] * (1 - smoothX) + values[top * columns + nextX] * smoothX;
    const lower = values[nextY * columns + left] * (1 - smoothX) + values[nextY * columns + nextX] * smoothX;
    return upper * (1 - smoothY) + lower * smoothY;
  };
}

function blendColors(first, second, amount) {
  const t = Math.max(0, Math.min(1, amount));
  return [
    Math.round(first[0] + (second[0] - first[0]) * t),
    Math.round(first[1] + (second[1] - first[1]) * t),
    Math.round(first[2] + (second[2] - first[2]) * t)
  ];
}

function makePlanetTexture(THREE, planet, index) {
  if (textureCache.has(planet.id)) return textureCache.get(planet.id);
  const source = document.createElement("canvas");
  source.width = 1024;
  source.height = 512;
  const ctx = source.getContext("2d");
  const random = seededRandom(index * 317 + 91);
  const noise = [
    makeNoiseField(8, 4, index * 19 + 1),
    makeNoiseField(16, 8, index * 23 + 3),
    makeNoiseField(32, 16, index * 29 + 7),
    makeNoiseField(64, 32, index * 31 + 11),
    makeNoiseField(128, 64, index * 37 + 13),
    makeNoiseField(256, 128, index * 41 + 17),
    makeNoiseField(512, 256, index * 43 + 19)
  ];
  const palettes = {
    mercury: ["#5d5a5a", "#777477", "#958d87", "#aea498"],
    venus: ["#9e714c", "#c18e5a", "#e3bd7d", "#f0d9a5"],
    earth: ["#071f45", "#12517b", "#397e96", "#b8aa78", "#315e3b", "#65804a", "#a08e68"],
    mars: ["#793d34", "#a94c37", "#cc7051", "#e29a6c"],
    jupiter: ["#aa715a", "#d19a77", "#f0d3ad", "#bd8063", "#e6bd96"],
    saturn: ["#a8875c", "#c09e6a", "#e0c58c", "#f0dfb6"],
    uranus: ["#64a4a7", "#83c1c2", "#abe0da"],
    neptune: ["#345ab0", "#466fc5", "#6285d3", "#90a8df"],
    "proxima-b": ["#4a1616", "#8c2f27", "#c45b44", "#5ea4bf"],
    "trappist-1e": ["#0b2948", "#185a87", "#4895b5", "#86c8a8"],
    "kepler-186f": ["#5c2918", "#9c4d2e", "#d6844f", "#f0b984"],
    "cancri-55e": ["#2a1210", "#7c1d13", "#ea580c", "#fde047"],
    "hd-189733b": ["#172554", "#1d4ed8", "#3b82f6", "#93c5fd"]
  };
  const palette = palettes[planet.id].map((hex) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16)
  ]);
  const image = ctx.createImageData(source.width, source.height);
  const pixels = image.data;
  const heights = new Uint8ClampedArray(source.width * source.height);
  const gasGiant = ["jupiter", "saturn", "uranus", "neptune", "hd-189733b"].includes(planet.id);
  const cloudy = planet.id === "venus";

  for (let y = 0; y < source.height; y++) {
    const v = y / source.height;
    const latitude = Math.cos((v - .5) * Math.PI);
    for (let x = 0; x < source.width; x++) {
      const u = x / source.width;
      const broad = noise[0](u, v) * .5 + noise[1](u, v) * .29 + noise[2](u, v) * .14 + noise[3](u, v) * .07;
      const detail = noise[4](u, v) * .48 + noise[5](u, v) * .34 + noise[6](u, v) * .18;
      let level = broad * .82 + detail * .18;
      if (gasGiant) {
        const distortion = (noise[1](u, v) - .5) * .02 + (noise[3](u, v) - .5) * .005;
        const band = .5 + .5 * Math.sin((v + distortion) * Math.PI * (planet.id === "uranus" ? 31 : 47));
        level = band * .63 + broad * .26 + detail * .11;
      }

      let lower = 0;
      let upper = palette.length - 1;
      if (planet.id === "mercury" || planet.id === "mars") {
        level = detail;
      }
      const scaled = level * (upper - lower);
      const paletteIndex = lower + Math.min(upper - lower - 1, Math.floor(scaled));
      let surface = blendColors(
        palette[paletteIndex],
        palette[paletteIndex + 1],
        scaled - Math.floor(scaled)
      );
      if (planet.id === "earth") {
        const warp = (noise[2](u, v) - .5) * .075;
        const continental = noise[0](u + warp, v + warp * .55) * .48
          + noise[1](u - warp * .7, v + warp) * .3
          + noise[2](u + warp * .35, v - warp) * .15
          + noise[3](u, v) * .07;
        const land = Math.max(0, Math.min(1, (continental - .53) / .11));
        const ocean = blendColors(palette[0], palette[1], Math.min(1, detail * 1.7));
        const landColor = blendColors(palette[4], palette[5], detail);
        const highlands = blendColors(palette[5], palette[6], Math.max(0, Math.min(1, (detail - .56) * 2.3)));
        surface = blendColors(ocean, landColor, land);
        surface = blendColors(surface, highlands, land * Math.max(0, (detail - .62) * 1.8));
        const polarIce = Math.max(0, Math.min(1, (Math.abs(v - .5) - .39) * 12));
        surface = blendColors(surface, [190, 211, 218], polarIce * .72);
      }
      if (planet.id === "mars") {
        const polarCap = Math.max(0, Math.min(1, (Math.abs(v - .5) - .43) * 14));
        surface = blendColors(surface, [211, 199, 174], polarCap);
      }
      const shade = .84 + latitude * .11 + (detail - .5) * (gasGiant ? .19 : .28);
      const offset = (y * source.width + x) * 4;
      pixels[offset] = Math.min(255, surface[0] * shade);
      pixels[offset + 1] = Math.min(255, surface[1] * shade);
      pixels[offset + 2] = Math.min(255, surface[2] * shade);
      pixels[offset + 3] = 255;
      heights[y * source.width + x] = Math.round(Math.max(0, Math.min(255, (broad * .7 + detail * .3) * 255)));
    }
  }
  ctx.putImageData(image, 0, 0);

  if (planet.id === "mercury" || planet.id === "mars") {
    const craterCount = planet.id === "mercury" ? 230 : 140;
    for (let i = 0; i < craterCount; i++) {
      const x = random() * source.width;
      const y = 10 + random() * (source.height - 20);
      const radius = 2 + random() * (planet.id === "mercury" ? 17 : 12);
      const crater = ctx.createRadialGradient(x - radius * .18, y - radius * .2, radius * .12, x, y, radius);
      crater.addColorStop(0, "rgba(34,27,24,.24)");
      crater.addColorStop(.62, "rgba(52,35,29,.12)");
      crater.addColorStop(.82, "rgba(38,27,25,.42)");
      crater.addColorStop(.94, "rgba(237,206,169,.36)");
      crater.addColorStop(1, "rgba(229,183,146,.08)");
      ctx.fillStyle = crater;
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * (.6 + random() * .25), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (cloudy) {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < (planet.id === "earth" ? 260 : 200); i++) {
      const x = random() * source.width;
      const y = 20 + random() * (source.height - 40);
      const cloudWidth = 8 + random() * (planet.id === "earth" ? 75 : 125);
      const cloudHeight = 1.5 + random() * 5;
      ctx.fillStyle = `rgba(242,238,222,${planet.id === "earth" ? .05 + random() * .13 : .055 + random() * .12})`;
      ctx.beginPath();
      ctx.ellipse(x, y, cloudWidth, cloudHeight, (random() - .5) * .08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  if (planet.id === "jupiter") {
    const storm = ctx.createRadialGradient(715, 310, 7, 715, 310, 53);
    storm.addColorStop(0, "rgba(159,72,48,.94)");
    storm.addColorStop(.72, "rgba(190,105,73,.8)");
    storm.addColorStop(1, "rgba(220,169,126,.25)");
    ctx.fillStyle = storm;
    ctx.beginPath();
    ctx.ellipse(715, 310, 53, 25, -.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(245,219,182,.42)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(715, 310, 58, 28, -.1, Math.PI * .08, Math.PI * .87);
    ctx.stroke();
  }

  const bumpSource = document.createElement("canvas");
  bumpSource.width = source.width;
  bumpSource.height = source.height;
  const bumpContext = bumpSource.getContext("2d");
  const bumpData = bumpContext.createImageData(source.width, source.height);
  const roughnessData = bumpContext.createImageData(source.width, source.height);
  const finalPixels = ctx.getImageData(0, 0, source.width, source.height).data;
  for (let i = 0; i < heights.length; i++) {
    const offset = i * 4;
    const luminance = finalPixels[offset] * .299 + finalPixels[offset + 1] * .587 + finalPixels[offset + 2] * .114;
    const height = Math.round(heights[i] * .42 + luminance * .58);
    bumpData.data[offset] = height;
    bumpData.data[offset + 1] = height;
    bumpData.data[offset + 2] = height;
    bumpData.data[offset + 3] = 255;
    const red = finalPixels[offset];
    const green = finalPixels[offset + 1];
    const blue = finalPixels[offset + 2];
    const isOcean = planet.id === "earth" && blue > red * 1.12 && blue > green * 1.03;
    const roughness = isOcean ? 190 : planet.id === "earth" ? 238 : 224;
    roughnessData.data[offset] = roughness;
    roughnessData.data[offset + 1] = roughness;
    roughnessData.data[offset + 2] = roughness;
    roughnessData.data[offset + 3] = 255;
  }
  bumpContext.putImageData(bumpData, 0, 0);
  const roughnessSource = document.createElement("canvas");
  roughnessSource.width = source.width;
  roughnessSource.height = source.height;
  roughnessSource.getContext("2d").putImageData(roughnessData, 0, 0);

  const texture = new THREE.CanvasTexture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.userData.bumpMap = new THREE.CanvasTexture(bumpSource);
  texture.userData.bumpScale = gasGiant ? .012 : planet.id === "venus" ? .014 : .04;
  texture.userData.roughnessMap = new THREE.CanvasTexture(roughnessSource);
  textureCache.set(planet.id, texture);
  return texture;
}

function makeEarthCloudTexture(THREE) {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const clouds = [
    makeNoiseField(18, 9, 751),
    makeNoiseField(36, 18, 757),
    makeNoiseField(72, 36, 761),
    makeNoiseField(144, 72, 769),
    makeNoiseField(288, 144, 773)
  ];
  const image = context.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    const v = y / height;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const warp = (clouds[1](u, v) - .5) * .065;
      const warpedV = v + (clouds[0](u + .23, v) - .5) * .035;
      const cloud = clouds[0](u + warp, warpedV) * .29 + clouds[1](u - warp, warpedV) * .24
        + clouds[2](u + warp * 1.7, v) * .2 + clouds[3](u, v) * .17 + clouds[4](u, v) * .1;
      const alpha = THREE.MathUtils.smoothstep(cloud, .57, .7) * 82;
      const offset = (y * width + x) * 4;
      image.data[offset] = 246;
      image.data[offset + 1] = 249;
      image.data[offset + 2] = 255;
      image.data[offset + 3] = Math.round(alpha);
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeMilkyWaySky(THREE) {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const random = seededRandom(40721);
  ctx.fillStyle = "#02040b";
  ctx.fillRect(0, 0, width, height);

  const backgroundGlow = ctx.createRadialGradient(width * .5, height * .48, 40, width * .5, height * .48, width * .68);
  backgroundGlow.addColorStop(0, "rgba(18,28,63,.04)");
  backgroundGlow.addColorStop(1, "rgba(2,4,11,0)");
  ctx.fillStyle = backgroundGlow;
  ctx.fillRect(0, 0, width, height);

  const bandCenter = (x) => {
    const angle = x / width * Math.PI * 2;
    return height * .5 + Math.sin(angle + .65) * 142 + Math.sin(angle * 2 - .8) * 46;
  };
  const strokeBand = (offset, color, lineWidth, glow = 0) => {
    ctx.beginPath();
    for (let i = 0; i <= 256; i++) {
      const x = i / 256 * width;
      const angle = x / width * Math.PI * 2;
      const y = bandCenter(x) + offset + Math.sin(angle * 3 + .4) * 8;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.shadowColor = glow ? color : "transparent";
    ctx.shadowBlur = glow;
    ctx.stroke();
    ctx.shadowBlur = 0;
  };

  ctx.lineCap = "butt";
  strokeBand(0, "rgba(45,68,146,.02)", 80, 18);
  strokeBand(-4, "rgba(66,72,168,.03)", 46, 14);
  strokeBand(5, "rgba(45,110,184,.03)", 25, 9);
  strokeBand(-10, "rgba(111,75,157,.02)", 12, 5);

  strokeBand(-31, "rgba(2,4,11,.2)", 6);
  strokeBand(19, "rgba(2,4,11,.14)", 4);

  ctx.globalCompositeOperation = "screen";
  const nebulaColors = ["74,89,205", "86,107,223", "163,78,180", "49,139,203", "195,93,145"];
  for (let i = 0; i < 140; i++) {
    const x = random() * width;
    const y = bandCenter(x) + (random() - .5) * 210;
    const radius = 32 + random() * 125;
    const cloud = ctx.createRadialGradient(x, y, 0, x, y, radius);
    cloud.addColorStop(0, `rgba(${nebulaColors[Math.floor(random() * nebulaColors.length)]},${.018 + random() * .035})`);
    cloud.addColorStop(.52, `rgba(${nebulaColors[Math.floor(random() * nebulaColors.length)]},${.012 + random() * .02})`);
    cloud.addColorStop(1, "rgba(30,48,112,0)");
    ctx.fillStyle = cloud;
    for (const wrap of [-width, 0, width]) {
      ctx.beginPath();
      ctx.ellipse(x + wrap, y, radius * (1.2 + random() * .7), radius * (.18 + random() * .24), (random() - .5) * .16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = "source-over";

  const starColors = ["210,225,255", "255,218,176", "154,204,255", "255,164,136", "211,174,255", "184,255,242"];
  for (let i = 0; i < 8200; i++) {
    const x = random() * width;
    const y = random() * height;
    const size = random() > .994 ? 1.8 + random() * 1.8 : .45 + random() * .8;
    const alpha = .18 + random() * .62;
    ctx.fillStyle = `rgba(${starColors[Math.floor(random() * starColors.length)]},${alpha})`;
    ctx.fillRect(x, y, size, size);
    if (x < size) ctx.fillRect(x + width, y, size, size);
    if (x + size > width) ctx.fillRect(x - width, y, size, size);
  }
  for (let i = 0; i < 58; i++) {
    const x = random() * width;
    const y = bandCenter(x) + (random() - .5) * 250;
    const radius = 1.5 + random() * 4;
    const warmth = Math.floor(random() * 75);
    const starGlow = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.6);
    starGlow.addColorStop(0, `rgba(255,${180 + warmth},${150 + Math.floor(random() * 95)},.48)`);
    starGlow.addColorStop(.18, "rgba(172,205,255,.16)");
    starGlow.addColorStop(1, "rgba(80,125,255,0)");
    ctx.fillStyle = starGlow;
    for (const wrap of [-width, 0, width]) {
      ctx.beginPath();
      ctx.arc(x + wrap, y, radius * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,245,226,.82)";
    ctx.fillRect(x - .65, y - .65, 1.3, 1.3);
  }

  const seam = ctx.getImageData(0, 0, width, height);
  const seamWidth = 16;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < seamWidth; x++) {
      const left = (y * width + x) * 4;
      const right = (y * width + width - 1 - x) * 4;
      const progress = x / (seamWidth - 1);
      for (let channel = 0; channel < 4; channel++) {
        const leftColor = seam.data[left + channel];
        const rightColor = seam.data[right + channel];
        const sharedColor = (leftColor + rightColor) * .5;
        seam.data[left + channel] = Math.round(sharedColor * (1 - progress) + leftColor * progress);
        seam.data[right + channel] = Math.round(sharedColor * (1 - progress) + rightColor * progress);
      }
    }
  }
  ctx.putImageData(seam, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function makeStarfield(THREE, scene) {
  const random = seededRandom(2026);
  const positions = [];
  const colors = [];
  const colorOptions = [0x83a5ff, 0xffc28e, 0x9be8ff, 0xff9aa9, 0xc49bff, 0xf3edff];
  for (let i = 0; i < 4300; i++) {
    const radius = 90 + random() * 170;
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    positions.push(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
    const color = new THREE.Color(colorOptions[Math.floor(random() * colorOptions.length)]);
    colors.push(color.r, color.g, color.b);
  }
  const galacticNormal = new THREE.Vector3(.9, .35, -.218).normalize();
  const galacticAxis = new THREE.Vector3(0, 1, 0);
  const galacticTangentA = galacticAxis.addScaledVector(galacticNormal, -galacticAxis.dot(galacticNormal)).normalize();
  const galacticTangentB = galacticNormal.clone().cross(galacticTangentA).normalize();
  for (let i = 0; i < 9000; i++) {
    const angle = random() * Math.PI * 2;
    const radius = 180 + random() * 260;
    const thickness = (random() + random() + random() + random() - 2) * 17;
    const position = galacticTangentA.clone().multiplyScalar(Math.cos(angle) * radius)
      .addScaledVector(galacticTangentB, Math.sin(angle) * radius)
      .addScaledVector(galacticNormal, thickness);
    positions.push(position.x, position.y, position.z);
    const color = new THREE.Color(colorOptions[Math.floor(random() * colorOptions.length)]);
    color.multiplyScalar(.72 + random() * .5);
    colors.push(color.r, color.g, color.b);
  }

  const nebulaPositions = [];
  const nebulaColors = [];
  const nebulaRandom = seededRandom(90317);
  const galacticCloud = document.createElement("canvas");
  galacticCloud.width = galacticCloud.height = 64;
  const cloudContext = galacticCloud.getContext("2d");
  const cloudGlow = cloudContext.createRadialGradient(32, 32, 0, 32, 32, 32);
  cloudGlow.addColorStop(0, "rgba(190,205,255,.16)");
  cloudGlow.addColorStop(.24, "rgba(121,142,210,.08)");
  cloudGlow.addColorStop(1, "rgba(104,121,186,0)");
  cloudContext.fillStyle = cloudGlow;
  cloudContext.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 2400; i++) {
    const angle = nebulaRandom() * Math.PI * 2;
    const radius = 240 + nebulaRandom() * 190;
    const thickness = (nebulaRandom() + nebulaRandom() + nebulaRandom() + nebulaRandom() - 2) * 34;
    const position = galacticTangentA.clone().multiplyScalar(Math.cos(angle) * radius)
      .addScaledVector(galacticTangentB, Math.sin(angle) * radius)
      .addScaledVector(galacticNormal, thickness);
    nebulaPositions.push(position.x, position.y, position.z);
    const tint = nebulaRandom();
    nebulaColors.push(.38 + tint * .24, .38 + tint * .22, .7 + tint * .28);
  }
  const nebulaGeometry = new THREE.BufferGeometry();
  nebulaGeometry.setAttribute("position", new THREE.Float32BufferAttribute(nebulaPositions, 3));
  nebulaGeometry.setAttribute("color", new THREE.Float32BufferAttribute(nebulaColors, 3));
  scene.add(new THREE.Points(
    nebulaGeometry,
    new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(galacticCloud),
      size: 14,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: .1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  ));

  const nebulaTints = [0x7889df, 0x9b70c4, 0x568ec2, 0xc36d91];
  for (let i = 0; i < 24; i++) {
    const angle = random() * Math.PI * 2;
    const radius = 150 + random() * 260;
    const thickness = (random() - .5) * 55;
    const position = galacticTangentA.clone().multiplyScalar(Math.cos(angle) * radius)
      .addScaledVector(galacticTangentB, Math.sin(angle) * radius)
      .addScaledVector(galacticNormal, thickness);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(galacticCloud),
      color: nebulaTints[Math.floor(random() * nebulaTints.length)],
      transparent: true,
      opacity: .05 + random() * .08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    }));
    const size = 8 + random() * 14;
    sprite.position.copy(position);
    sprite.scale.set(size * (1.3 + random()), size * (.7 + random()), 1);
    scene.add(sprite);
  }

  const brightStarPositions = [];
  const brightStarColors = [];
  const brightStarRandom = seededRandom(48193);
  const stellarColors = [0xffffff, 0x8db8ff, 0x8be4f3, 0xffb77a, 0xff8e9e, 0xc19aff];
  for (let i = 0; i < 210; i++) {
    const radius = 115 + brightStarRandom() * 255;
    const theta = brightStarRandom() * Math.PI * 2;
    const phi = Math.acos(2 * brightStarRandom() - 1);
    brightStarPositions.push(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
    const color = new THREE.Color(stellarColors[Math.floor(brightStarRandom() * stellarColors.length)]);
    brightStarColors.push(color.r, color.g, color.b);
  }
  const brightStarGeometry = new THREE.BufferGeometry();
  brightStarGeometry.setAttribute("position", new THREE.Float32BufferAttribute(brightStarPositions, 3));
  brightStarGeometry.setAttribute("color", new THREE.Float32BufferAttribute(brightStarColors, 3));
  scene.add(new THREE.Points(
    brightStarGeometry,
    new THREE.PointsMaterial({
      size: 1.8,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      toneMapped: false
    })
  ));

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: .34, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: .92, toneMapped: false });
  scene.add(new THREE.Points(geometry, material));
}

function makeOrbitalLine(THREE, scene, radius, color = 0x9ca9cc, opacity = .16, segments = 180) {
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const angle = i / segments * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.LineLoop(geometry, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
  scene.add(line);
  return line;
}

function solveHalleyPosition(THREE, meanAnomaly, semimajorAxis) {
  const eccentricity = .96714;
  const inclination = THREE.MathUtils.degToRad(162.26269);
  const ascendingNode = THREE.MathUtils.degToRad(58.42008);
  const argumentOfPerihelion = THREE.MathUtils.degToRad(111.33249);
  const anomaly = THREE.MathUtils.euclideanModulo(meanAnomaly, Math.PI * 2);
  let eccentricAnomaly = anomaly;
  for (let i = 0; i < 8; i++) {
    eccentricAnomaly -= (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - anomaly)
      / (1 - eccentricity * Math.cos(eccentricAnomaly));
  }

  const orbitX = semimajorAxis * (Math.cos(eccentricAnomaly) - eccentricity);
  const orbitY = semimajorAxis * Math.sqrt(1 - eccentricity * eccentricity) * Math.sin(eccentricAnomaly);
  const cosNode = Math.cos(ascendingNode);
  const sinNode = Math.sin(ascendingNode);
  const cosPerihelion = Math.cos(argumentOfPerihelion);
  const sinPerihelion = Math.sin(argumentOfPerihelion);
  const cosInclination = Math.cos(inclination);
  const sinInclination = Math.sin(inclination);

  const x = orbitX * (cosNode * cosPerihelion - sinNode * sinPerihelion * cosInclination)
    - orbitY * (cosNode * sinPerihelion + sinNode * cosPerihelion * cosInclination);
  const z = orbitX * (sinNode * cosPerihelion + cosNode * sinPerihelion * cosInclination)
    + orbitY * (-sinNode * sinPerihelion + cosNode * cosPerihelion * cosInclination);
  const y = orbitX * sinPerihelion * sinInclination + orbitY * cosPerihelion * sinInclination;
  return new THREE.Vector3(x, y, z);
}

function makeSunSurfaceMaterial(THREE) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPosition;
      void main() {
        vUv = uv;
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -viewPosition.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPosition;

      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
        float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
        float x00 = mix(n000, n100, f.x);
        float x10 = mix(n010, n110, f.x);
        float x01 = mix(n001, n101, f.x);
        float x11 = mix(n011, n111, f.x);
        return mix(mix(x00, x10, f.y), mix(x01, x11, f.y), f.z);
      }

      void main() {
        vec3 p = vec3(vUv.x * 17.0, vUv.y * 8.5, uTime * 0.23);
        float convection = noise3(p) * 0.53
          + noise3(p * 2.07 + vec3(4.0, 2.0, -uTime * 0.11)) * 0.29
          + noise3(p * 4.13 - vec3(2.0, 6.0, uTime * 0.16)) * 0.18;
        float granulation = noise3(p * 17.0 + vec3(0.0, 0.0, uTime * 0.42));
        float filaments = sin(vUv.y * 92.0 + (convection - 0.5) * 5.0) * 0.5 + 0.5;
        float heat = clamp(convection * 0.71 + granulation * 0.22 + filaments * 0.07, 0.0, 1.0);

        vec3 deepAmber = vec3(1.0, 0.39, 0.055);
        vec3 orange = vec3(1.0, 0.57, 0.14);
        vec3 gold = vec3(1.0, 0.78, 0.38);
        vec3 hot = vec3(1.0, 0.96, 0.76);
        vec3 color = mix(deepAmber, orange, smoothstep(0.12, 0.44, heat));
        color = mix(color, gold, smoothstep(0.28, 0.66, heat));
        color = mix(color, hot, smoothstep(0.64, 0.92, heat));

        float facing = max(dot(normalize(vNormalView), normalize(vViewPosition)), 0.0);
        float limbDarkening = 0.70 + 0.30 * smoothstep(0.02, 0.92, facing);
        float granuleContrast = 0.93 + granulation * 0.16;
        gl_FragColor = vec4(color * limbDarkening * granuleContrast, 1.0);
      }
    `,
    toneMapped: false
  });
}

function makeSolarCoronaMaterial(THREE, color, opacity, frequency) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uFrequency: { value: frequency } },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vViewPosition;
      varying vec3 vObjectPosition;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -viewPosition.xyz;
        vNormalView = normalize(normalMatrix * normal);
        vObjectPosition = normalize(position);
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uFrequency;
      varying vec3 vNormalView;
      varying vec3 vViewPosition;
      varying vec3 vObjectPosition;
      void main() {
        float facing = abs(dot(normalize(vNormalView), normalize(vViewPosition)));
        float rim = pow(1.0 - facing, 3.2);
        float radialAngle = atan(vObjectPosition.y, vObjectPosition.x);
        float rayPattern = sin(radialAngle * uFrequency + sin(radialAngle * 3.0 + uTime * 0.3) * .8);
        float streamers = mix(.88, 1.12, smoothstep(-.25, .92, rayPattern));
        float turbulence = .92 + .08 * sin(vObjectPosition.z * 11.0 + radialAngle * 5.0 + uTime * .65);
        float alpha = rim * streamers * turbulence * uOpacity;
        gl_FragColor = vec4(uColor * (1.0 + streamers * 0.5), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    toneMapped: false
  });
}

function makeDishGeometry(THREE, radius = .22, depth = .07, segments = 24) {
  const pts = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    pts.push(new THREE.Vector2(t * radius, t * t * depth));
  }
  return new THREE.LatheGeometry(pts, segments);
}

function finalizeSpacecraft(THREE, root, targetId, scale, hitRadius = .95) {
  root.scale.setScalar(scale);
  root.userData.targetId = targetId;
  root.traverse((child) => { child.userData.targetId = targetId; });
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(hitRadius, 10, 8),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })
  );
  hitMesh.userData.targetId = targetId;
  root.add(hitMesh);
  return root;
}

function createSpacecraftMaterials(THREE) {
  return {
    goldFoil: new THREE.MeshStandardMaterial({ color: 0xd9a84e, metalness: .88, roughness: .32 }),
    brightGold: new THREE.MeshStandardMaterial({ color: 0xf4c95d, metalness: .94, roughness: .18 }),
    silver: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: .84, roughness: .28 }),
    whiteHull: new THREE.MeshStandardMaterial({ color: 0xe6ecf4, metalness: .18, roughness: .54 }),
    dishWhite: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: .12, roughness: .42, side: THREE.DoubleSide }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x2d333f, metalness: .72, roughness: .44 }),
    carbon: new THREE.MeshStandardMaterial({ color: 0x1e222a, metalness: .22, roughness: .82 }),
    solarBlue: new THREE.MeshStandardMaterial({ color: 0x1d3f72, metalness: .65, roughness: .26, side: THREE.DoubleSide }),
    solarAmber: new THREE.MeshStandardMaterial({ color: 0xb06b2e, metalness: .58, roughness: .3, side: THREE.DoubleSide }),
    sunshield: new THREE.MeshStandardMaterial({ color: 0xb6b2d6, metalness: .76, roughness: .24, side: THREE.DoubleSide }),
    lensCyan: new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  };
}

function buildRover(THREE, mats, targetId, options = {}) {
  const { name = "Perseverance", bodyColor = 0xe2e4dc, accentColor = 0xb99158, butterfly = false, scale = .13 } = options;
  const root = new THREE.Group();
  root.name = name;
  const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, metalness: .32, roughness: .52 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, metalness: .68, roughness: .34 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(.42, .16, .31), bodyMat);
  chassis.position.y = .24;
  root.add(chassis);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(.36, .035, .26), accentMat);
  deck.position.set(0, .335, 0);
  root.add(deck);
  const rtg = new THREE.Mesh(new THREE.CylinderGeometry(.065, .072, .16, 10), mats.darkMetal);
  rtg.rotation.x = Math.PI * .38;
  rtg.position.set(0, .27, .22);
  root.add(rtg);

  const mast = new THREE.Group();
  mast.position.set(.05, .35, -.1);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.02, .024, .23, 8), mats.darkMetal);
  stem.position.y = .115;
  mast.add(stem);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.13, .085, .09), bodyMat);
  head.position.y = .24;
  mast.add(head);
  const lens = new THREE.Mesh(new THREE.SphereGeometry(.028, 10, 8), mats.lensCyan);
  lens.position.set(0, .24, -.046);
  mast.add(lens);
  root.add(mast);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, .016, 12), mats.dishWhite);
  antenna.position.set(-.13, .42, .08);
  antenna.rotation.x = -.4;
  root.add(antenna);

  if (butterfly) {
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(.26, .012, .22), mats.solarBlue);
      wing.position.set(sx * .26, .34, 0);
      wing.rotation.z = sx * -.12;
      root.add(wing);
    }
    const tailWing = new THREE.Mesh(new THREE.BoxGeometry(.28, .012, .18), mats.solarBlue);
    tailWing.position.set(0, .345, .21);
    tailWing.rotation.x = .12;
    root.add(tailWing);
  } else {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .22), mats.silver);
    arm.position.set(-.14, .22, -.2);
    arm.rotation.x = .28;
    root.add(arm);
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .04, 8), mats.goldFoil);
    turret.position.set(-.14, .18, -.3);
    root.add(turret);
  }

  const wheels = [];
  for (const x of [-.23, .23]) {
    for (const z of [-.17, 0, .17]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(.02, .11, .02), mats.silver);
      strut.position.set(x * .86, .16, z);
      root.add(strut);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.068, .068, .05, 12), mats.carbon);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, .09, z);
      root.add(wheel);
      wheels.push(wheel);
    }
  }
  root.userData.wheels = wheels;
  root.userData.contactOffset = .012;
  return finalizeSpacecraft(THREE, root, targetId, scale, 1.05);
}

function buildVeneraLander(THREE, mats) {
  const root = new THREE.Group();
  root.name = "Venera 13";
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.28, .045, 10, 24), mats.goldFoil);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = .05;
  root.add(ring);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(.19, .27, .14, 16), mats.goldFoil);
  skirt.position.y = .12;
  root.add(skirt);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(.19, 16, 12), mats.brightGold);
  sphere.position.y = .26;
  root.add(sphere);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .035, 16), mats.darkMetal);
  collar.position.y = .29;
  root.add(collar);
  const aeroBrake = new THREE.Mesh(new THREE.CylinderGeometry(.32, .2, .03, 18), mats.silver);
  aeroBrake.position.y = .43;
  root.add(aeroBrake);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.022, .028, .18, 8), mats.whiteHull);
  mast.position.set(0, .52, 0);
  root.add(mast);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(.26, .02, .03), mats.silver);
  arm.position.set(.26, .16, .04);
  arm.rotation.z = -.45;
  root.add(arm);
  root.userData.contactOffset = .008;
  return finalizeSpacecraft(THREE, root, "venera13", .15, 1.05);
}

function buildParkerProbe(THREE, mats) {
  const root = new THREE.Group();
  root.name = "Parker Solar Probe";
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .06, 6), mats.carbon);
  shield.rotation.x = Math.PI / 2;
  shield.position.z = .19;
  root.add(shield);
  const shieldBack = new THREE.Mesh(new THREE.CylinderGeometry(.31, .31, .02, 6), mats.whiteHull);
  shieldBack.rotation.x = Math.PI / 2;
  shieldBack.position.z = .155;
  root.add(shieldBack);
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(.12, .14, .28, 6), mats.darkMetal);
  bus.rotation.x = Math.PI / 2;
  bus.position.z = -.02;
  root.add(bus);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(.26, .016, .11), mats.solarBlue);
    wing.position.set(sx * .23, 0, -.04);
    wing.rotation.y = sx * .22;
    root.add(wing);
  }
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(.035, .025, .14, 8), mats.brightGold);
  cup.rotation.z = Math.PI / 2;
  cup.position.set(.22, .14, .18);
  root.add(cup);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(.012, .014, .56, 6), mats.silver);
  boom.rotation.x = Math.PI / 2;
  boom.position.z = -.42;
  root.add(boom);
  return finalizeSpacecraft(THREE, root, "parker", .16, 1.2);
}

function buildBepiColombo(THREE, mats) {
  const root = new THREE.Group();
  root.name = "BepiColombo";
  const transfer = new THREE.Mesh(new THREE.BoxGeometry(.22, .22, .24), mats.darkMetal);
  transfer.position.z = -.12;
  root.add(transfer);
  const mpo = new THREE.Mesh(new THREE.BoxGeometry(.2, .2, .18), mats.whiteHull);
  mpo.position.z = .1;
  root.add(mpo);
  const mmo = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .12, 8), mats.brightGold);
  mmo.rotation.x = Math.PI / 2;
  mmo.position.z = .25;
  root.add(mmo);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(.52, .014, .16), mats.solarBlue);
    wing.position.set(sx * .38, 0, -.1);
    root.add(wing);
  }
  const dish = new THREE.Mesh(makeDishGeometry(THREE, .11, .035, 16), mats.dishWhite);
  dish.position.set(0, .14, .08);
  root.add(dish);
  return finalizeSpacecraft(THREE, root, "bepicolombo", .14, 1.15);
}

function buildMagellan(THREE, mats) {
  const root = new THREE.Group();
  root.name = "Magellan";
  const dish = new THREE.Mesh(makeDishGeometry(THREE, .3, .1, 24), mats.dishWhite);
  dish.position.y = .14;
  root.add(dish);
  const feed = new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, .22, 8), mats.silver);
  feed.position.y = .25;
  root.add(feed);
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .18, 10), mats.goldFoil);
  bus.position.y = .02;
  root.add(bus);
  const motor = new THREE.Mesh(new THREE.CylinderGeometry(.11, .13, .16, 12), mats.whiteHull);
  motor.position.y = -.14;
  root.add(motor);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(.34, .014, .15), mats.solarBlue);
    wing.position.set(sx * .34, .02, 0);
    root.add(wing);
  }
  return finalizeSpacecraft(THREE, root, "magellan", .14, 1.1);
}

function buildHubble(THREE, mats) {
  const root = new THREE.Group();
  root.name = "Hubble Telescope";
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .46, 18), mats.silver);
  tube.rotation.z = Math.PI / 2;
  root.add(tube);
  const aft = new THREE.Mesh(new THREE.CylinderGeometry(.145, .145, .18, 18), mats.whiteHull);
  aft.rotation.z = Math.PI / 2;
  aft.position.x = -.22;
  root.add(aft);
  const door = new THREE.Mesh(new THREE.CircleGeometry(.11, 14), mats.silver);
  door.position.set(.26, .08, 0);
  door.rotation.set(0, Math.PI / 2, -.6);
  root.add(door);
  for (const sz of [-1, 1]) {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .16, 6), mats.darkMetal);
    mast.rotation.x = Math.PI / 2;
    mast.position.set(.02, 0, sz * .14);
    root.add(mast);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(.16, .014, .44), mats.solarBlue);
    wing.position.set(.02, 0, sz * .4);
    root.add(wing);
  }
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .28, 6), mats.brightGold);
  ant.position.set(-.05, .24, .06);
  root.add(ant);
  return finalizeSpacecraft(THREE, root, "satellite", .16, 1.15);
}

function buildISS(THREE, mats) {
  const root = new THREE.Group();
  root.name = "ISS";
  const truss = new THREE.Mesh(new THREE.BoxGeometry(1.18, .035, .04), mats.silver);
  root.add(truss);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .52, 12), mats.whiteHull);
  core.rotation.x = Math.PI / 2;
  root.add(core);
  const labs = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, .32, 10), mats.whiteHull);
  labs.rotation.z = Math.PI / 2;
  labs.position.set(0, -.01, -.16);
  root.add(labs);
  for (const x of [-.48, -.35, .35, .48]) {
    for (const sz of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(.095, .008, .36), mats.solarAmber);
      panel.position.set(x, 0, sz * .21);
      root.add(panel);
    }
  }
  for (const sx of [-.18, .18]) {
    const rad = new THREE.Mesh(new THREE.BoxGeometry(.06, .006, .22), mats.whiteHull);
    rad.position.set(sx, .03, .14);
    root.add(rad);
  }
  return finalizeSpacecraft(THREE, root, "iss", .16, 1.25);
}

function buildJWST(THREE, mats) {
  const root = new THREE.Group();
  root.name = "James Webb";
  const kite = new THREE.Shape();
  kite.moveTo(0, .54);
  kite.lineTo(.29, 0);
  kite.lineTo(0, -.44);
  kite.lineTo(-.29, 0);
  kite.closePath();
  const layerGeo = new THREE.ShapeGeometry(kite);
  layerGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const shield = new THREE.Mesh(layerGeo, i === 0 ? mats.silver : mats.sunshield);
    shield.position.y = -.04 - i * .022;
    shield.scale.setScalar(1 + i * .03);
    root.add(shield);
  }
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(0, .2, -.02);
  const hexGeo = new THREE.CylinderGeometry(.055, .055, .018, 6);
  hexGeo.rotateX(Math.PI / 2);
  const offsets = [
    [.096, 0], [-.096, 0],
    [.048, .084], [-.048, .084], [.048, -.084], [-.048, -.084],
    [.192, 0], [-.192, 0],
    [.144, .084], [-.144, .084], [.144, -.084], [-.144, -.084],
    [.096, .168], [-.096, .168], [.096, -.168], [-.096, -.168],
    [0, .168], [0, -.168]
  ];
  offsets.forEach(([ox, oy]) => {
    const hex = new THREE.Mesh(hexGeo, mats.brightGold);
    hex.position.set(ox, oy, 0);
    mirrorGroup.add(hex);
  });
  root.add(mirrorGroup);
  const tower = new THREE.Mesh(new THREE.BoxGeometry(.05, .2, .05), mats.carbon);
  tower.position.set(0, .06, -.08);
  root.add(tower);
  const secBoom = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .26, 6), mats.carbon);
  secBoom.rotation.x = Math.PI / 2;
  secBoom.position.set(0, .21, .12);
  root.add(secBoom);
  const secondary = new THREE.Mesh(new THREE.CylinderGeometry(.032, .032, .018, 12), mats.brightGold);
  secondary.rotation.x = Math.PI / 2;
  secondary.position.set(0, .21, .25);
  root.add(secondary);
  return finalizeSpacecraft(THREE, root, "jwst", .18, 1.25);
}

function buildMRO(THREE, mats) {
  const root = new THREE.Group();
  root.name = "Mars Recon Orbiter";
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .2, 6), mats.whiteHull);
  root.add(bus);
  const hiRise = new THREE.Mesh(new THREE.CylinderGeometry(.055, .06, .16, 12), mats.darkMetal);
  hiRise.position.set(0, -.12, .06);
  root.add(hiRise);
  const dish = new THREE.Mesh(makeDishGeometry(THREE, .24, .08, 20), mats.dishWhite);
  dish.position.set(0, .2, -.04);
  dish.rotation.x = -.32;
  root.add(dish);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(.44, .014, .18), mats.solarBlue);
    wing.position.set(sx * .36, .02, 0);
    wing.rotation.y = sx * -.12;
    root.add(wing);
  }
  return finalizeSpacecraft(THREE, root, "mro", .14, 1.15);
}

function buildJuno(THREE, mats) {
  const root = new THREE.Group();
  root.name = "Juno";
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .15, 6), mats.goldFoil);
  root.add(bus);
  const dish = new THREE.Mesh(makeDishGeometry(THREE, .13, .04, 16), mats.dishWhite);
  dish.position.y = .11;
  root.add(dish);
  for (let i = 0; i < 3; i++) {
    const arm = new THREE.Group();
    arm.rotation.y = (i / 3) * Math.PI * 2;
    const wing = new THREE.Mesh(new THREE.BoxGeometry(.64, .014, .16), mats.solarBlue);
    wing.position.x = .48;
    arm.add(wing);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(.66, .018, .015), mats.silver);
    frame.position.set(.48, .005, 0);
    arm.add(frame);
    if (i === 0) {
      const mag = new THREE.Mesh(new THREE.BoxGeometry(.22, .02, .05), mats.goldFoil);
      mag.position.x = .91;
      arm.add(mag);
    }
    root.add(arm);
  }
  return finalizeSpacecraft(THREE, root, "juno", .19, 1.3);
}

function buildEuropaClipper(THREE, mats) {
  const root = new THREE.Group();
  root.name = "Europa Clipper";
  const vault = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .26, 8), mats.goldFoil);
  vault.rotation.x = Math.PI / 2;
  root.add(vault);
  const dish = new THREE.Mesh(makeDishGeometry(THREE, .17, .055, 18), mats.dishWhite);
  dish.position.set(0, .16, .03);
  root.add(dish);
  for (const sx of [-1, 1]) {
    const paddle = new THREE.Mesh(new THREE.BoxGeometry(.78, .014, .19), mats.solarBlue);
    paddle.position.set(sx * .52, 0, -.02);
    root.add(paddle);
  }
  const radarBoom = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .62, 6), mats.silver);
  radarBoom.rotation.x = Math.PI / 2;
  radarBoom.position.set(0, -.12, -.16);
  root.add(radarBoom);
  return finalizeSpacecraft(THREE, root, "clipper", .19, 1.3);
}

function buildCassini(THREE, mats) {
  const root = new THREE.Group();
  root.name = "Cassini–Huygens";
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(.13, .145, .36, 12), mats.goldFoil);
  root.add(bus);
  const dish = new THREE.Mesh(makeDishGeometry(THREE, .26, .085, 22), mats.dishWhite);
  dish.position.y = .21;
  root.add(dish);
  const feed = new THREE.Mesh(new THREE.CylinderGeometry(.016, .018, .19, 8), mats.silver);
  feed.position.y = .31;
  root.add(feed);
  const huygens = new THREE.Mesh(new THREE.CylinderGeometry(.13, .16, .08, 16), mats.brightGold);
  huygens.rotation.z = Math.PI / 2;
  huygens.position.set(.18, -.02, 0);
  root.add(huygens);
  for (const sx of [-.08, .08]) {
    const rtg = new THREE.Mesh(new THREE.CylinderGeometry(.032, .036, .16, 8), mats.carbon);
    rtg.position.set(sx, -.24, -.04);
    rtg.rotation.z = sx * -2.2;
    root.add(rtg);
  }
  const magBoom = new THREE.Mesh(new THREE.CylinderGeometry(.008, .01, .72, 6), mats.silver);
  magBoom.rotation.z = Math.PI / 2;
  magBoom.position.set(-.48, .08, 0);
  root.add(magBoom);
  return finalizeSpacecraft(THREE, root, "cassini", .2, 1.3);
}

function buildVoyager(THREE, mats) {
  const root = new THREE.Group();
  root.name = "Voyager 1";
  const dish = new THREE.Mesh(makeDishGeometry(THREE, .34, .11, 24), mats.dishWhite);
  dish.rotation.x = Math.PI / 2;
  dish.position.z = .04;
  root.add(dish);
  const tripod = new THREE.Mesh(new THREE.ConeGeometry(.08, .18, 3, 1, true), mats.darkMetal);
  tripod.rotation.x = -Math.PI / 2;
  tripod.position.z = .14;
  root.add(tripod);
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .14, 10), mats.carbon);
  bus.rotation.x = Math.PI / 2;
  bus.position.z = -.08;
  root.add(bus);
  const record = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .016, 16), mats.brightGold);
  record.rotation.z = Math.PI / 2;
  record.position.set(.155, 0, -.08);
  root.add(record);
  const rtgBoom = new THREE.Mesh(new THREE.CylinderGeometry(.016, .018, .44, 6), mats.silver);
  rtgBoom.rotation.z = Math.PI / 2;
  rtgBoom.position.set(-.34, -.04, -.09);
  root.add(rtgBoom);
  const rtg = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .22, 8), mats.darkMetal);
  rtg.rotation.z = Math.PI / 2;
  rtg.position.set(-.48, -.04, -.09);
  root.add(rtg);
  const magBoom = new THREE.Mesh(new THREE.CylinderGeometry(.007, .009, .95, 6), mats.silver);
  magBoom.rotation.z = Math.PI / 2;
  magBoom.position.set(.56, .06, -.1);
  root.add(magBoom);
  const scanBoom = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .32, 6), mats.silver);
  scanBoom.position.set(0, -.26, -.08);
  root.add(scanBoom);
  return finalizeSpacecraft(THREE, root, "voyager1", .22, 1.45);
}

function buildNewHorizons(THREE, mats) {
  const root = new THREE.Group();
  root.name = "New Horizons";
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.19, .22, .11, 3), mats.goldFoil);
  root.add(body);
  const dish = new THREE.Mesh(makeDishGeometry(THREE, .24, .08, 22), mats.dishWhite);
  dish.position.y = .11;
  root.add(dish);
  const rtg = new THREE.Mesh(new THREE.CylinderGeometry(.035, .04, .28, 8), mats.carbon);
  rtg.rotation.z = Math.PI / 2;
  rtg.position.set(-.28, -.01, 0);
  root.add(rtg);
  const lorri = new THREE.Mesh(new THREE.CylinderGeometry(.04, .045, .14, 10), mats.whiteHull);
  lorri.position.set(.12, -.02, .16);
  lorri.rotation.x = Math.PI / 2;
  root.add(lorri);
  return finalizeSpacecraft(THREE, root, "newhorizons", .2, 1.3);
}

function detectSoftwareGl() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return true;
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function initialize(THREE, TrackballControls, RoomEnvironment) {
  const isSoftwareGl = detectSoftwareGl();
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isSoftwareGl, alpha: false, powerPreference: "high-performance" });
  } catch (error) {
    throw new Error("This browser could not create a WebGL renderer.", { cause: error });
  }
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  scene.background = makeMilkyWaySky(THREE);
  if (RoomEnvironment) {
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
      if ("environmentIntensity" in scene) scene.environmentIntensity = .62;
      pmrem.dispose();
    } catch { /* fallback without PMREM */ }
  }
  const camera = new THREE.PerspectiveCamera(43, canvas.clientWidth / canvas.clientHeight, .02, 650);
  camera.position.set(0, 54, 86);
  const controls = new TrackballControls(camera, renderer.domElement);
  controls.noRotate = false;
  controls.noPan = false;
  controls.noZoom = false;
  controls.rotateSpeed = 1.4;
  controls.zoomSpeed = 1.05;
  controls.panSpeed = .8;
  controls.staticMoving = false;
  controls.dynamicDampingFactor = .12;
  controls.minDistance = .22;
  controls.maxDistance = 400;
  controls.target.set(0, 0, 0);
  controls.addEventListener("start", () => { cameraGoal = null; });

  scene.add(new THREE.HemisphereLight(0x9db9f8, 0x161b33, .42));
  const sunLight = new THREE.PointLight(0xffedda, 340, 280, 1.05);
  scene.add(sunLight);
  makeStarfield(THREE, scene);

  const sunSurfaceMaterial = makeSunSurfaceMaterial(THREE);
  const sunRadius = 2.15;
  const sun = new THREE.Mesh(new THREE.SphereGeometry(sunRadius, 96, 64), sunSurfaceMaterial);
  sun.name = "The Sun";
  sun.userData.targetId = "sun";
  scene.add(sun);
  const solarCoronaMaterials = [
    makeSolarCoronaMaterial(THREE, 0xffa844, .42, 11),
    makeSolarCoronaMaterial(THREE, 0xffd98d, .16, 19)
  ];
  const coronaInner = new THREE.Mesh(new THREE.SphereGeometry(2.27, 96, 64), solarCoronaMaterials[0]);
  const coronaOuter = new THREE.Mesh(new THREE.SphereGeometry(2.43, 96, 64), solarCoronaMaterials[1]);
  coronaInner.renderOrder = 2;
  coronaOuter.renderOrder = 3;
  scene.add(coronaInner, coronaOuter);
  const sunGlowCanvas = document.createElement("canvas");
  sunGlowCanvas.width = sunGlowCanvas.height = 128;
  const glowCtx = sunGlowCanvas.getContext("2d");
  const glow = glowCtx.createRadialGradient(64, 64, 7, 64, 64, 64);
  glow.addColorStop(0, "rgba(255,210,119,.85)");
  glow.addColorStop(.24, "rgba(255,162,69,.28)");
  glow.addColorStop(1, "rgba(255,128,45,0)");
  glowCtx.fillStyle = glow;
  glowCtx.fillRect(0, 0, 128, 128);
  const glowTexture = new THREE.CanvasTexture(sunGlowCanvas);
  const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture, color: 0xffd291, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  glowSprite.scale.set(8, 8, 1);
  scene.add(glowSprite);
  sun.traverse((child) => { child.userData.targetId = "sun"; });

  const planets = new Map();
  ALL_WORLDS.forEach((planet, index) => {
    const isExo = EXOPLANETS.some((item) => item.id === planet.id);
    const orbitLine = makeOrbitalLine(THREE, scene, planet.orbit, isExo ? 0xa78bfa : (index % 2 ? 0x8190b3 : 0x9da6c2), isExo ? .16 : .09);
    const anchor = new THREE.Group();
    anchor.name = `${planet.name} system`;
    scene.add(anchor);
    const texture = makePlanetTexture(THREE, planet, index);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      bumpMap: texture.userData.bumpMap,
      bumpScale: texture.userData.bumpScale,
      roughnessMap: texture.userData.roughnessMap,
      roughness: planet.id === "earth" ? .92 : .9,
      metalness: 0,
      emissive: new THREE.Color(planet.color),
      emissiveIntensity: isExo ? .14 : .025
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(planet.radius, 48, 36), material);
    mesh.userData.targetId = planet.id;
    mesh.name = planet.name;
    anchor.add(mesh);

    if (["earth", "venus", "neptune"].includes(planet.id)) {
      const atmosphere = new THREE.Mesh(
        new THREE.SphereGeometry(planet.radius * 1.035, 36, 28),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(planet.color), side: THREE.BackSide, transparent: true, opacity: .1, depthWrite: false })
      );
      mesh.add(atmosphere);
    }
    if (planet.id === "earth") {
      const cloudLayer = new THREE.Mesh(
        new THREE.SphereGeometry(planet.radius * 1.009, 64, 48),
        new THREE.MeshStandardMaterial({
          map: makeEarthCloudTexture(THREE),
          transparent: true,
          opacity: .62,
          roughness: 1,
          metalness: 0,
          depthWrite: false
        })
      );
      cloudLayer.name = "Earth cloud layer";
      mesh.add(cloudLayer);
    }
    if (planet.id === "saturn" || planet.id === "uranus") {
      const inner = planet.id === "saturn" ? planet.radius * 1.23 : planet.radius * 1.55;
      const outer = planet.id === "saturn" ? planet.radius * 2.05 : planet.radius * 1.88;
      const ringGeometry = new THREE.RingGeometry(inner, outer, 256, 96);
      const ringPositions = ringGeometry.getAttribute("position");
      const ringColors = [];
      const saturnBands = [
        [0, .13, "#a9946a"], [.13, .2, "#e5d2a3"], [.2, .27, "#c2a876"],
        [.27, .33, "#eadbb9"], [.33, .39, "#a9946a"], [.39, .59, "#dfcea4"],
        [.59, .66, "#241f1a"], [.66, .72, "#d5c192"], [.72, .79, "#b09a70"],
        [.79, .9, "#dfcea4"], [.9, 1, "#b19c71"]
      ];
      const saturnColor = (radius) => {
        const ratio = (radius - inner) / (outer - inner);
        const band = saturnBands.find(([start, end]) => ratio >= start && ratio < end);
        const color = new THREE.Color(band ? band[2] : "#c8b487");
        const variation = .91 + .09 * Math.sin(ratio * 920) * Math.sin(ratio * 243);
        return color.multiplyScalar(variation);
      };
      for (let vertex = 0; vertex < ringPositions.count; vertex++) {
        const radius = Math.hypot(ringPositions.getX(vertex), ringPositions.getY(vertex));
        const color = planet.id === "saturn"
          ? saturnColor(radius)
          : new THREE.Color(radius > inner + (outer - inner) * .65 ? "#628e98" : "#b2cbbe");
        ringColors.push(color.r, color.g, color.b);
      }
      ringGeometry.setAttribute("color", new THREE.Float32BufferAttribute(ringColors, 3));
      const rings = new THREE.Mesh(
        ringGeometry,
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          vertexColors: true,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: planet.id === "saturn" ? .88 : .43,
          roughness: .95,
          metalness: .03,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1
        })
      );
      rings.rotation.x = -Math.PI / 2 + (planet.id === "saturn" ? .12 : .42);
      anchor.add(rings);
    }
    if (planet.id === "uranus") anchor.rotation.z = Math.PI * .47;
    planets.set(planet.id, { ...planet, mesh, anchor, orbitLine, phase: index * 1.73 });
  });

  const asteroidPositions = [];
  const asteroidColors = [];
  const asteroidRandom = seededRandom(821);
  for (let i = 0; i < 1500; i++) {
    const radius = 17 + asteroidRandom() * 2.1;
    const angle = asteroidRandom() * Math.PI * 2;
    const height = (asteroidRandom() - .5) * .44;
    asteroidPositions.push(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    const brightness = .32 + asteroidRandom() * .5;
    asteroidColors.push(brightness * .74, brightness * .76, brightness);
  }
  const asteroidGeometry = new THREE.BufferGeometry();
  asteroidGeometry.setAttribute("position", new THREE.Float32BufferAttribute(asteroidPositions, 3));
  asteroidGeometry.setAttribute("color", new THREE.Float32BufferAttribute(asteroidColors, 3));
  const asteroidBelt = new THREE.Points(asteroidGeometry, new THREE.PointsMaterial({ size: .075, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: .65 }));
  scene.add(asteroidBelt);
  const asteroidBeltOutline = makeOrbitalLine(THREE, scene, 18, 0xc8d0df, .1, 512);

  const earthMoon = new THREE.Mesh(
    new THREE.SphereGeometry(.24, 24, 18),
    new THREE.MeshStandardMaterial({ color: 0xb3b4b6, roughness: 1, map: (() => {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 128;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#96999e"; ctx.fillRect(0, 0, 256, 128);
      const rand = seededRandom(611);
      for (let i = 0; i < 95; i++) {
        const x = rand() * 256, y = rand() * 128, r = 2 + rand() * 8;
        ctx.fillStyle = "rgba(43,46,52,.28)";
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(225,227,229,.13)"; ctx.stroke();
      }
      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;
      return map;
    })() })
  );
  earthMoon.name = "The Moon";
  earthMoon.userData.targetId = "moon";
  scene.add(earthMoon);
  const moonOrbitGroup = new THREE.Group();
  const moonPath = Array.from({ length: 97 }, (_, i) => {
    const angle = i / 96 * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * 2.08, 0, Math.sin(angle) * 2.08);
  });
  moonOrbitGroup.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(moonPath),
    new THREE.LineBasicMaterial({ color: 0xb0c3e8, transparent: true, opacity: .16 })
  ));
  scene.add(moonOrbitGroup);

  const mats = createSpacecraftMaterials(THREE);
  const assets = new Map();
  const localOrbitGroups = [];

  function makeLocalOrbit(color, radius, tiltX = 0, tiltZ = 0, opacity = .28) {
    const pts = Array.from({ length: 97 }, (_, i) => {
      const a = i / 96 * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    });
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity })
    );
    line.rotation.set(tiltX, 0, tiltZ);
    const group = new THREE.Group();
    group.add(line);
    localOrbitGroups.push(group);
    return group;
  }

  function addBeacon(mesh, colorHex, size = .24, opacity = .55) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTexture,
      color: colorHex,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false
    }));
    sprite.scale.set(size, size, 1);
    mesh.add(sprite);
    return sprite;
  }

  function registerOrbiter(id, mesh, host, radius, orbitSpeed, phase, tiltX, tiltZ, colorHex, focusDist, beaconSize = .26) {
    const orbitGroupLocal = makeLocalOrbit(colorHex, radius, tiltX, tiltZ, .28);
    scene.add(mesh);
    if (beaconSize > 0) addBeacon(mesh, colorHex, beaconSize, .46);
    assets.set(id, {
      id, mode: "orbit", host, mesh, orbitGroupLocal,
      radius, orbitSpeed, phase, tiltX, tiltZ, focusDist,
      worldPos: new THREE.Vector3()
    });
  }

  function registerSurfaceAsset(id, mesh, host, localNormal, colorHex, focusDist, driftSpeed = 0) {
    scene.add(mesh);
    addBeacon(mesh, colorHex, .18, .38);
    assets.set(id, {
      id, mode: "surface", host, mesh,
      normal: localNormal.clone().normalize(),
      driftSpeed, focusDist,
      worldPos: new THREE.Vector3()
    });
  }

  // Sun probe
  registerOrbiter("parker", buildParkerProbe(THREE, mats), "sun", 3.12, .16, .8, .22, .15, 0xfb923c, .48, .28);
  // Mercury orbiter
  registerOrbiter("bepicolombo", buildBepiColombo(THREE, mats), "mercury", .88, .55, .4, .36, .18, 0xcbd5e1, .52, .2);
  // Venus surface lander + radar orbiter
  registerSurfaceAsset("venera13", buildVeneraLander(THREE, mats), "venus", new THREE.Vector3(-.72, .38, .58), 0xf59e0b, .42, 0);
  registerOrbiter("magellan", buildMagellan(THREE, mats), "venus", 1.22, .42, 2.2, 1.05, .24, 0xeab308, .48, .2);
  // Earth fleet
  registerOrbiter("iss", buildISS(THREE, mats), "earth", 1.24, .75, 1.1, .68, -.32, 0xe2e8f0, .58, .2);
  registerOrbiter("satellite", buildHubble(THREE, mats), "earth", 1.5, .52, 3.4, .34, .22, 0x38bdf8, .52, .22);
  // JWST at Earth L2 (outward along Sun-Earth vector, beyond Moon)
  const jwstMesh = buildJWST(THREE, mats);
  scene.add(jwstMesh);
  addBeacon(jwstMesh, 0xfbbf24, .24, .38);
  const jwstLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]);
  const jwstLine = new THREE.Line(jwstLineGeo, new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: .24 }));
  localOrbitGroups.push(jwstLine);
  assets.set("jwst", { id: "jwst", mode: "l2", host: "earth", mesh: jwstMesh, focusDist: .55, worldPos: new THREE.Vector3() });

  // Mars rovers + orbiter (placed on distinct sunlit craters/hemispheres)
  registerSurfaceAsset("rover", buildRover(THREE, mats, "rover", { name: "Perseverance", bodyColor: 0xe6e7de, accentColor: 0xd4a45c, scale: .13 }), "mars", new THREE.Vector3(-.62, .44, .65), 0xf97316, .38, .035);
  registerSurfaceAsset("curiosity", buildRover(THREE, mats, "curiosity", { name: "Curiosity", bodyColor: 0xd5d2c8, accentColor: 0xd97706, scale: .125 }), "mars", new THREE.Vector3(.54, -.26, .8), 0xfbbf24, .38, .028);
  registerSurfaceAsset("zhurong", buildRover(THREE, mats, "zhurong", { name: "Zhurong", bodyColor: 0xdae4f0, accentColor: 0x38bdf8, butterfly: true, scale: .12 }), "mars", new THREE.Vector3(-.22, .8, -.56), 0x38bdf8, .38, .022);
  registerOrbiter("mro", buildMRO(THREE, mats), "mars", 1.16, .62, 1.7, 1.24, .18, 0xf87171, .48, .2);

  // Jupiter polar orbiter + Europa Clipper
  registerOrbiter("juno", buildJuno(THREE, mats), "jupiter", 3.55, .28, .9, Math.PI * .49, .18, 0x60a5fa, .82, .28);
  registerOrbiter("clipper", buildEuropaClipper(THREE, mats), "jupiter", 4.35, .18, 3.7, .28, -.16, 0x67e8f9, .86, .28);

  // Saturn Grand Finale orbiter (clears outer ring radius 4.18)
  registerOrbiter("cassini", buildCassini(THREE, mats), "saturn", 4.7, .21, 1.4, .98, -.28, 0xfde047, .74, .3);

  // Deep Space / Interstellar probes
  const voyagerMesh = buildVoyager(THREE, mats);
  scene.add(voyagerMesh);
  addBeacon(voyagerMesh, 0xa78bfa, .52, .56);
  assets.set("voyager1", { id: "voyager1", mode: "deepspace", host: null, mesh: voyagerMesh, radius: 40.5, elev: 5.4, phase: 2.35, drift: .00025, focusDist: .92, worldPos: new THREE.Vector3() });

  const newHorizonsMesh = buildNewHorizons(THREE, mats);
  scene.add(newHorizonsMesh);
  addBeacon(newHorizonsMesh, 0xf472b6, .46, .52);
  assets.set("newhorizons", { id: "newhorizons", mode: "deepspace", host: null, mesh: newHorizonsMesh, radius: 38.6, elev: -2.9, phase: -.95, drift: .00032, focusDist: .58, worldPos: new THREE.Vector3() });

  // Delicate camera-facing selection reticle ring
  const reticlePts = Array.from({ length: 65 }, (_, i) => {
    const a = i / 64 * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
  });
  const focusReticle = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(reticlePts),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: .68, depthTest: false, toneMapped: false })
  );
  focusReticle.visible = false;
  focusReticle.renderOrder = 10;
  scene.add(focusReticle);

  const halleyEccentricity = .96714;
  const halleyNominalSemimajorAxis = 17.834 / 30.07 * planets.get("neptune").orbit;
  const halleySemimajorAxis = Math.max(halleyNominalSemimajorAxis, (sunRadius + .32) / (1 - halleyEccentricity));
  const halleyPeriodDays = 75.32 * 365.25;
  const halleyPerihelionEpoch = Date.UTC(1986, 1, 9, 11);
  const halleyOrbitPoints = Array.from({ length: 2048 }, (_, i) => {
    const eccentricAnomaly = i / 2048 * Math.PI * 2;
    const meanAnomaly = eccentricAnomaly - halleyEccentricity * Math.sin(eccentricAnomaly);
    return solveHalleyPosition(THREE, meanAnomaly, halleySemimajorAxis);
  });
  const halleyOrbit = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(halleyOrbitPoints),
    new THREE.LineBasicMaterial({ color: 0x7898cc, transparent: true, opacity: .14, depthWrite: false, toneMapped: false })
  );
  halleyOrbit.name = "Halley’s measured orbit";
  scene.add(halleyOrbit);

  const halleyComet = new THREE.Group();
  halleyComet.name = "Halley’s Comet";
  halleyComet.userData.targetId = "comet";
  const cometNucleus = new THREE.Mesh(
    new THREE.IcosahedronGeometry(.12, 2),
    new THREE.MeshStandardMaterial({ color: 0x60594e, roughness: .97, metalness: 0 })
  );
  halleyComet.add(cometNucleus);
  const coma = new THREE.Mesh(
    new THREE.SphereGeometry(.22, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0x80bce8, transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  );
  halleyComet.add(coma);
  const ionTail = new THREE.Mesh(
    new THREE.ConeGeometry(.11, 1, 18, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x67baff, transparent: true, opacity: .19, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  );
  ionTail.position.y = .5;
  halleyComet.add(ionTail);
  const dustTail = new THREE.Mesh(
    new THREE.ConeGeometry(.085, 1, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xf2cf96, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  );
  dustTail.position.y = .48;
  dustTail.rotation.z = .045;
  halleyComet.add(dustTail);
  const cometGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0x9bcfff,
    transparent: true,
    opacity: .46,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  }));
  cometGlow.scale.set(.85, .85, 1);
  halleyComet.add(cometGlow);
  halleyComet.traverse((child) => { child.userData.targetId = "comet"; });
  scene.add(halleyComet);

  const orbitGroup = new THREE.Group();
  orbitGroup.add(...Array.from(planets.values(), (planet) => planet.orbitLine));
  orbitGroup.add(moonOrbitGroup, ...localOrbitGroups, asteroidBeltOutline, halleyOrbit);
  scene.add(orbitGroup);

  const raycaster = new THREE.Raycaster();
  raycaster.params.Points.threshold = .3;
  const pointer = new THREE.Vector2();
  const interactive = [
    sun, earthMoon, halleyComet,
    ...Array.from(assets.values(), (item) => item.mesh),
    ...Array.from(planets.values(), (planet) => planet.mesh)
  ];
  const clock = new THREE.Clock();
  let simulationDays = 1;
  let speed = 1;
  let isPlaying = true;
  let activeId = "earth";
  let cameraGoal = null;
  let focusedObjectId = null;
  let orbitsVisible = true;
  const lastFocusedPosition = new THREE.Vector3();
  const halleyPosition = new THREE.Vector3();

  // Reusable math helpers (zero per-frame allocations)
  const _up = new THREE.Vector3(0, 1, 0);
  const _tmpA = new THREE.Vector3();
  const _tmpB = new THREE.Vector3();
  const _euler = new THREE.Euler();
  const _quat = new THREE.Quaternion();
  const _focusPos = new THREE.Vector3();

  function hostCenter(hostId) {
    if (hostId === "sun") return sun.position;
    const p = planets.get(hostId);
    return p ? p.anchor.position : sun.position;
  }

  function updateOrbitVisibility() {
    const activeAsset = assets.get(focusedObjectId);
    const localOrbitId = activeAsset && activeAsset.host
      ? activeAsset.host
      : ALL_WORLDS.some((planet) => planet.id === focusedObjectId) ? focusedObjectId : null;
    orbitGroup.visible = orbitsVisible;
    planets.forEach((planet) => { planet.orbitLine.visible = orbitsVisible && planet.id !== localOrbitId; });
    const nearAsteroidBelt = localOrbitId === "mars";
    asteroidBelt.visible = orbitsVisible && !nearAsteroidBelt;
    asteroidBeltOutline.visible = orbitsVisible && !nearAsteroidBelt;
  }

  function updatePositions() {
    for (const planet of planets.values()) {
      const angle = planet.phase + simulationDays / planet.year * Math.PI * 2;
      const eccentricity = planet.id === "mercury" ? .035 : .012;
      const radialDistance = planet.orbit * (1 - eccentricity * Math.cos(angle));
      planet.anchor.position.set(Math.sin(angle) * radialDistance, Math.sin(angle * .51) * .035, Math.cos(angle) * radialDistance);
      planet.mesh.rotation.y = simulationDays * (Math.PI * 2 * 24 / planet.spin);
    }

    const earth = planets.get("earth").anchor.position;
    moonOrbitGroup.position.copy(earth);
    const moonAngle = simulationDays / 27.3 * Math.PI * 2;
    earthMoon.position.set(earth.x + Math.cos(moonAngle) * 2.08, earth.y, earth.z + Math.sin(moonAngle) * 2.08);

    // Update all spacecraft, orbiters, rovers, landers & deep-space probes
    for (const item of assets.values()) {
      if (item.mode === "orbit") {
        const hostPos = hostCenter(item.host);
        item.orbitGroupLocal.position.copy(hostPos);
        const angle = item.phase + simulationDays * item.orbitSpeed * .08;
        _tmpA.set(Math.cos(angle) * item.radius, 0, Math.sin(angle) * item.radius);
        _euler.set(item.tiltX, 0, item.tiltZ);
        _tmpA.applyEuler(_euler);
        item.worldPos.copy(hostPos).add(_tmpA);
        item.mesh.position.copy(item.worldPos);
        if (item.id === "parker") {
          item.mesh.lookAt(hostPos);
        } else {
          item.mesh.rotation.set(item.tiltX * .35, -angle + Math.PI * .5, item.tiltZ * .25);
        }
      } else if (item.mode === "surface") {
        const p = planets.get(item.host);
        const hostPos = p.anchor.position;
        const offset = p.radius - (item.mesh.userData.contactOffset || .01) + .004;
        item.worldPos.copy(hostPos).addScaledVector(item.normal, offset);
        item.mesh.position.copy(item.worldPos);
        _quat.setFromUnitVectors(_up, item.normal);
        item.mesh.quaternion.copy(_quat);
        item.mesh.rotateY(item.driftSpeed ? simulationDays * item.driftSpeed : .4);
        if (item.mesh.userData.wheels && item.driftSpeed) {
          const spin = simulationDays * item.driftSpeed * 12;
          item.mesh.userData.wheels.forEach((w, idx) => { w.rotation.x = spin * (idx % 2 ? -1 : 1); });
        }
      } else if (item.mode === "l2") {
        _tmpB.copy(earth).normalize();
        item.worldPos.copy(earth).addScaledVector(_tmpB, 2.95);
        item.worldPos.y += Math.sin(simulationDays * .08) * .18;
        item.mesh.position.copy(item.worldPos);
        item.mesh.lookAt(sun.position);
        const linePos = jwstLineGeo.attributes.position;
        linePos.setXYZ(0, earth.x, earth.y, earth.z);
        linePos.setXYZ(1, item.worldPos.x, item.worldPos.y, item.worldPos.z);
        linePos.needsUpdate = true;
      } else if (item.mode === "deepspace") {
        const a = item.phase + simulationDays * item.drift;
        item.worldPos.set(Math.cos(a) * item.radius, item.elev, Math.sin(a) * item.radius);
        item.mesh.position.copy(item.worldPos);
        item.mesh.lookAt(sun.position);
      }
    }

    glowSprite.position.copy(sun.position);
    glowSprite.quaternion.copy(camera.quaternion);

    const elapsedSincePerihelion = (Date.now() - halleyPerihelionEpoch + simulationDays * 86400000) / 86400000;
    const halleyMeanAnomaly = elapsedSincePerihelion / halleyPeriodDays * Math.PI * 2;
    halleyPosition.copy(solveHalleyPosition(THREE, halleyMeanAnomaly, halleySemimajorAxis));
    halleyComet.position.copy(halleyPosition);
    _tmpA.copy(halleyPosition).normalize();
    halleyComet.quaternion.setFromUnitVectors(_up, _tmpA);
    const tailLength = THREE.MathUtils.clamp(11 / (1 + halleyPosition.length() * .055), 2.2, 9.5);
    ionTail.scale.set(1, tailLength, 1);
    ionTail.position.y = tailLength * .5;
    dustTail.scale.set(.82, tailLength * .78, .82);
    dustTail.position.y = tailLength * .39;
    cometGlow.quaternion.copy(camera.quaternion);
  }

  function pointFor(id) {
    if (id === "sun") return sun.position.clone();
    if (id === "comet") return halleyPosition.clone();
    if (id === "moon") return earthMoon.position.clone();
    const asset = assets.get(id);
    if (asset) return asset.worldPos.clone();
    const selected = planets.get(id);
    return selected ? selected.anchor.position.clone() : new THREE.Vector3();
  }

  function focusOn(id, initial = false) {
    const target = pointFor(id);
    focusedObjectId = initial ? null : id;
    updateOrbitVisibility();
    lastFocusedPosition.copy(target);
    const direction = camera.position.clone().sub(controls.target).normalize();
    const asset = assets.get(id);
    if (asset && asset.mode === "surface") {
      const tangent = new THREE.Vector3().crossVectors(asset.normal, _up);
      if (tangent.lengthSq() < .01) tangent.set(1, 0, 0);
      tangent.normalize();
      direction.copy(asset.normal).multiplyScalar(.55).addScaledVector(tangent, .85).add(new THREE.Vector3(0, .28, 0)).normalize();
    } else if (asset && asset.mode === "l2") {
      direction.set(.55, .4, .75).normalize();
    } else if (asset) {
      direction.set(.62, .38, .68).normalize();
    }
    if (direction.lengthSq() < .01) direction.set(0, .5, 1).normalize();
    const planetObj = planets.get(id);
    const distance = initial
      ? 104
      : asset
        ? asset.focusDist
        : id === "sun"
          ? 10
          : id === "comet"
            ? 5.8
            : id === "moon"
              ? 1.9
              : Math.max(3.8, (planetObj ? planetObj.radius : 1) * 4.5);
    const goalPos = target.clone().add(direction.clone().multiplyScalar(distance));
    if (!initial && asset && controls.target.distanceTo(target) > 4.5) {
      controls.target.copy(target);
      camera.position.copy(target).add(direction.multiplyScalar(distance * 2.15));
    }
    cameraGoal = {
      target,
      position: goalPos
    };
  }

  function selectObject(id, shouldFocus = true) {
    activeId = id;
    renderDetails(id);
    if (shouldFocus) focusOn(id);
  }
  focusHandler = (id) => {
    activeId = id;
    focusOn(id);
  };

  function render() {
    const delta = Math.min(clock.getDelta(), .1);
    if (isPlaying) simulationDays += delta * speed * 3;
    updatePositions();
    sunSurfaceMaterial.uniforms.uTime.value = clock.elapsedTime;
    solarCoronaMaterials.forEach((material) => { material.uniforms.uTime.value = clock.elapsedTime; });

    if (focusedObjectId) {
      const currentPosition = pointFor(focusedObjectId);
      const movement = _tmpA.copy(currentPosition).sub(lastFocusedPosition);
      if (cameraGoal) {
        cameraGoal.target.add(movement);
        cameraGoal.position.add(movement);
      } else {
        controls.target.add(movement);
        camera.position.add(movement);
      }
      lastFocusedPosition.copy(currentPosition);

      const activeAsset = assets.get(focusedObjectId);
      if (activeAsset) {
        _focusPos.copy(activeAsset.worldPos);
        focusReticle.visible = true;
        focusReticle.position.copy(_focusPos);
        focusReticle.quaternion.copy(camera.quaternion);
        focusReticle.material.color.set(OBJECTS[focusedObjectId]?.color || "#38bdf8");
        const rScale = activeAsset.mode === "surface"
          ? .11
          : activeAsset.id === "voyager1" || activeAsset.id === "juno" || activeAsset.id === "clipper"
            ? .26
            : .17;
        focusReticle.scale.setScalar(rScale);
      } else {
        focusReticle.visible = false;
      }
    } else {
      focusReticle.visible = false;
    }

    if (cameraGoal) {
      const ease = 1 - Math.exp(-6.2 * delta);
      controls.target.lerp(cameraGoal.target, ease);
      camera.position.lerp(cameraGoal.position, ease);
      if (camera.position.distanceTo(cameraGoal.position) < .01 && controls.target.distanceTo(cameraGoal.target) < .008) {
        controls.target.copy(cameraGoal.target);
        camera.position.copy(cameraGoal.position);
        cameraGoal = null;
      }
    }
    controls.update();
    renderer.render(scene, camera);

    const day = Math.floor(simulationDays).toString().padStart(4, "0");
    $("elapsed-time").textContent = `DAY ${day}`;
    requestAnimationFrame(render);
  }

  function onResize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
  }

  canvas.addEventListener("pointerdown", (event) => {
    pointer.x = (event.offsetX / canvas.clientWidth) * 2 - 1;
    pointer.y = -(event.offsetY / canvas.clientHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(interactive, true)[0];
    if (!hit) return;
    let node = hit.object;
    while (node && !node.userData.targetId) node = node.parent;
    if (node) selectObject(node.userData.targetId);
  });

  $("time-speed").addEventListener("input", (event) => {
    speed = Number(event.target.value);
    const progress = (speed / Number(event.target.max)) * 100;
    event.target.style.setProperty("--progress", `${progress}%`);
    $("speed-label").textContent = speed === 0 ? "TIME STOPPED" : `${speed.toFixed(1)}× SIMULATION`;
    if (speed === 0 && isPlaying) setPlaying(false);
  });

  function setPlaying(playing) {
    isPlaying = playing;
    $("play-button").setAttribute("aria-label", playing ? "Pause simulation" : "Resume simulation");
    $("play-button").title = playing ? "Pause simulation" : "Resume simulation";
    $("play-icon").textContent = playing ? "Ⅱ" : "▶";
  }
  $("play-button").addEventListener("click", () => {
    if (isPlaying) {
      setPlaying(false);
      return;
    }
    if (speed === 0) {
      $("time-speed").value = "1";
      $("time-speed").dispatchEvent(new Event("input", { bubbles: true }));
    }
    setPlaying(true);
  });
  $("orbit-toggle").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const visible = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(visible));
    button.classList.toggle("is-on", visible);
    orbitsVisible = visible;
    updateOrbitVisibility();
  });
  $("reset-view").addEventListener("click", () => {
    activeId = "earth";
    renderDetails(activeId);
    focusedObjectId = null;
    updateOrbitVisibility();
    controls.target.set(0, 0, 0);
    cameraGoal = { target: new THREE.Vector3(), position: new THREE.Vector3(0, 54, 86) };
    showToast("Overview restored");
  });
  $("help-button").addEventListener("click", () => showToast("Drag to orbit · scroll to zoom · click a planet or mission asset"));

  window.addEventListener("resize", onResize);
  onResize();
  updatePositions();
  const requestedTarget = new URLSearchParams(window.location.search).get("target");
  const initialTarget = requestedTarget && (ALL_WORLDS.some((p) => p.id === requestedTarget) || OBJECTS[requestedTarget])
    ? requestedTarget
    : "earth";
  selectObject(initialTarget);
  $("render-status").textContent = "SYSTEM ONLINE";
  loading.classList.add("is-hidden");
  setTimeout(() => loading.remove(), reducedMotion ? 20 : 500);
  requestAnimationFrame(render);
}

function selectObject(id) {
  if (!ALL_WORLDS.some((planet) => planet.id === id) && !OBJECTS[id]) return;
  renderDetails(id);
  if (focusHandler) focusHandler(id);
}

if (document.documentElement.classList.contains("ssc-time-arriving")) {
  requestAnimationFrame(() => startSimulation());
} else {
  startSimulation();
}
