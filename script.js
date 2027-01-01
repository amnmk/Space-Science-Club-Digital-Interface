const PLANETS = [
  { id: "mercury", name: "Mercury", color: "#b2acaa", base: "#777477", radius: 0.22, orbit: 12.2, year: 88, spin: 1407.6, distance: ".39 AU", moons: "0", kind: "TERRESTRIAL", fact: "A cratered iron world racing around the Sun every 88 days." },
  { id: "venus", name: "Venus", color: "#e5ba79", base: "#bd8950", radius: 0.45, orbit: 16.5, year: 225, spin: -5832.5, distance: ".72 AU", moons: "0", kind: "TERRESTRIAL", fact: "A volcanic world wrapped in dense clouds of sulfuric acid." },
  { id: "earth", name: "Earth", color: "#4b9bca", base: "#184d77", radius: 0.48, orbit: 21.5, year: 365, spin: 23.9, distance: "1.00 AU", moons: "1", kind: "TERRESTRIAL", fact: "Our pale blue dot: one ocean world, and the only known home for life." },
  { id: "mars", name: "Mars", color: "#d7775e", base: "#a84d39", radius: 0.28, orbit: 28.0, year: 687, spin: 24.6, distance: "1.52 AU", moons: "2", kind: "TERRESTRIAL", fact: "A cold desert planet. Perseverance is exploring its ancient river delta." },
  { id: "jupiter", name: "Jupiter", color: "#cf9c78", base: "#bd896d", radius: 2.75, orbit: 56.0, year: 4333, spin: 9.9, distance: "5.20 AU", moons: "115", kind: "GAS GIANT", fact: "King of the planets, with striped cloud belts and a centuries-old storm." },
  { id: "saturn", name: "Saturn", color: "#dfc88d", base: "#c5a96e", radius: 2.30, orbit: 82.0, year: 10759, spin: 10.7, distance: "9.58 AU", moons: "293", kind: "GAS GIANT", fact: "A giant of hydrogen and helium, encircled by spectacular icy rings." },
  { id: "uranus", name: "Uranus", color: "#88c9c6", base: "#66aaa9", radius: 1.08, orbit: 112.0, year: 30687, spin: -17.2, distance: "19.2 AU", moons: "29", kind: "ICE GIANT", fact: "An ice giant tipped onto its side, rotating through its long seasons." },
  { id: "neptune", name: "Neptune", color: "#6585d6", base: "#3158ad", radius: 1.04, orbit: 142.0, year: 60190, spin: 16.1, distance: "30.1 AU", moons: "16", kind: "ICE GIANT", fact: "A distant blue world swept by supersonic winds and storms." }
];

const EXOPLANETS = [
  { id: "proxima-b", name: "Proxima Cen b", color: "#f87171", base: "#7f1d1d", radius: 0.52, orbit: 166, year: 11200, spin: 268, distance: "4.24 LY", moons: "PROXIMA CEN", kind: "EXOPLANET · ROCKY", fact: "Closest known exoplanet to Earth, orbiting in the temperate zone of a red dwarf star." },
  { id: "trappist-1e", name: "TRAPPIST-1e", color: "#38bdf8", base: "#0c4a6e", radius: 0.44, orbit: 174, year: 6100, spin: 146, distance: "40.7 LY", moons: "TRAPPIST-1", kind: "EXOPLANET · TEMPERATE", fact: "One of seven Earth-sized planets around TRAPPIST-1—a prime candidate for liquid surface oceans." },
  { id: "kepler-186f", name: "Kepler-186f", color: "#fb923c", base: "#7c2d12", radius: 0.54, orbit: 182, year: 13000, spin: 38, distance: "579 LY", moons: "KEPLER-186", kind: "EXOPLANET · SUPER-EARTH", fact: "First Earth-sized world confirmed inside the habitable zone of another star." },
  { id: "cancri-55e", name: "55 Cancri e", color: "#fbbf24", base: "#991b1b", radius: 0.88, orbit: 190, year: 7400, spin: 18, distance: "41 LY", moons: "55 CANCRI A", kind: "EXOPLANET · LAVA WORLD", fact: "An ultra-hot rocky super-Earth whipped around its star in 18 hours, covered in magma oceans." },
  { id: "hd-189733b", name: "HD 189733 b", color: "#60a5fa", base: "#1e3a8a", radius: 2.95, orbit: 200, year: 22100, spin: 53, distance: "64.5 LY", moons: "HD 189733", kind: "EXOPLANET · HOT JUPITER", fact: "A deep-cobalt gas giant swept by 8,700 km/h winds and clouds of molten silicate glass." }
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
  const icons = {
    lander: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="4"/><path d="M12 5V2.5M6 19l3-6h6l3 6M4 19h4m8 0h4"/></svg>`,
    probe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9a5 5 0 0 1 10 0H7z"/><path d="M12 9v8M7 14h10M9.5 19.5 12 17l2.5 2.5"/></svg>`,
    telescope: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3 19.5 7.5 19.5 16.5 12 21 4.5 16.5 4.5 7.5"/><circle cx="12" cy="12" r="2.6"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/><circle cx="9.5" cy="14" r="1"/><circle cx="13.5" cy="16.5" r=".8"/></svg>`,
    comet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="16.5" cy="16.5" r="3"/><path d="M14.2 14.2 4 4M11.5 15.5 3.5 9.5M15.5 11.5 9.5 3.5"/></svg>`,
    satellite: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M2.5 9.5h4.5v5H2.5zM17 9.5h4.5v5H17zM7 12h2.5M14.5 12H17M12 14.5V18"/></svg>`,
    rover: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="12" height="5" rx="1.2"/><path d="M14 10V5.5h3M6 15l-1 2.5M18 15l1 2.5"/><circle cx="6.5" cy="18.5" r="1.7"/><circle cx="12" cy="18.5" r="1.7"/><circle cx="17.5" cy="18.5" r="1.7"/></svg>`
  };
  return `<span class="asset-icon asset-icon--${iconType}" aria-hidden="true">${icons[iconType] || icons.rover}</span>`;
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

function hash3(ix, iy, iz, seed) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 1274126177) + Math.imul(seed, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function noise3D(x, y, z, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const n000 = hash3(ix, iy, iz, seed);
  const n100 = hash3(ix + 1, iy, iz, seed);
  const n010 = hash3(ix, iy + 1, iz, seed);
  const n110 = hash3(ix + 1, iy + 1, iz, seed);
  const n001 = hash3(ix, iy, iz + 1, seed);
  const n101 = hash3(ix + 1, iy, iz + 1, seed);
  const n011 = hash3(ix, iy + 1, iz + 1, seed);
  const n111 = hash3(ix + 1, iy + 1, iz + 1, seed);
  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3D(x, y, z, octaves, seed, lacunarity = 2.08, gain = 0.5) {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let fx = x;
  let fy = y;
  let fz = z;
  for (let i = 0; i < octaves; i++) {
    sum += noise3D(fx, fy, fz, seed + i * 37) * amp;
    norm += amp;
    amp *= gain;
    fx *= lacunarity;
    fy *= lacunarity;
    fz *= lacunarity;
  }
  return sum / norm;
}

function blendColors(first, second, amount) {
  const t = Math.max(0, Math.min(1, amount));
  return [
    Math.round(first[0] + (second[0] - first[0]) * t),
    Math.round(first[1] + (second[1] - first[1]) * t),
    Math.round(first[2] + (second[2] - first[2]) * t)
  ];
}

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function smoothstep01(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function buildSphereCraters(count, minRadiusRad, maxRadiusRad, seed) {
  const rand = seededRandom(seed);
  const buckets = Array.from({ length: 16 }, () => []);
  for (let i = 0; i < count; i++) {
    const cy = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const rHoriz = Math.sqrt(Math.max(0, 1 - cy * cy));
    const cx = rHoriz * Math.cos(phi);
    const cz = rHoriz * Math.sin(phi);
    // Power-law distribution: many small craters, few large basins
    const sizeBias = Math.pow(rand(), 2.3);
    const radiusRad = minRadiusRad + sizeBias * (maxRadiusRad - minRadiusRad);
    const crater = {
      cx,
      cy,
      cz,
      radiusRad,
      cosOuter: Math.cos(radiusRad * 1.18),
      depth: 0.45 + rand() * 0.55
    };
    const minY = Math.max(-1, cy - radiusRad * 1.25);
    const maxY = Math.min(1, cy + radiusRad * 1.25);
    const b0 = Math.max(0, Math.floor((minY + 1) * 8));
    const b1 = Math.min(15, Math.floor((maxY + 1) * 8));
    for (let b = b0; b <= b1; b++) buckets[b].push(crater);
  }
  return buckets;
}

function sampleCratersAt(buckets, nx, ny, nz) {
  const b = Math.min(15, Math.max(0, Math.floor((ny + 1) * 8)));
  const list = buckets[b];
  let delta = 0;
  for (let i = 0; i < list.length; i++) {
    const c = list[i];
    const dot = nx * c.cx + ny * c.cy + nz * c.cz;
    if (dot <= c.cosOuter) continue;
    const ang = Math.acos(dot > 1 ? 1 : dot);
    const t = ang / c.radiusRad;
    if (t < 0.78) {
      const bowl = Math.cos((t / 0.78) * Math.PI * 0.5);
      delta -= bowl * 0.42 * c.depth;
    } else if (t < 1.15) {
      const rim = Math.sin(((t - 0.78) / 0.37) * Math.PI);
      delta += rim * 0.24 * c.depth;
    }
  }
  return delta;
}

function makePlanetTexture(THREE, planet, index) {
  if (textureCache.has(planet.id)) return textureCache.get(planet.id);
  const isHeroPlanet = ["earth", "mars", "jupiter", "saturn"].includes(planet.id);
  const width = isHeroPlanet ? 1024 : 768;
  const height = isHeroPlanet ? 512 : 384;
  const source = document.createElement("canvas");
  source.width = width;
  source.height = height;
  const ctx = source.getContext("2d");

  const palettes = {
    mercury: ["#4a4749", "#696566", "#8c847e", "#b5aba0"],
    venus: ["#8d613b", "#b8824d", "#ddb26e", "#f1d79f"],
    earth: ["#071c3d", "#0e436e", "#207294", "#c5b584", "#2c5b37", "#5a7846", "#8a7a5c"],
    mars: ["#5f2c22", "#8e3e2d", "#c25f41", "#e08e60"],
    jupiter: ["#8d5841", "#c68963", "#edd0a9", "#b27051", "#e2b285"],
    saturn: ["#96774d", "#ba9662", "#dcc087", "#efe0b8"],
    uranus: ["#57979c", "#78bcc0", "#a6e0dc"],
    neptune: ["#1d3d8c", "#2d59b8", "#4f7de0", "#89b0f2"],
    "proxima-b": ["#421414", "#842c24", "#c25940", "#5aa0bc"],
    "trappist-1e": ["#0a2542", "#165480", "#408eb0", "#7ec4a2"],
    "kepler-186f": ["#542414", "#94462a", "#cf7b46", "#ecb27c"],
    "cancri-55e": ["#210e0d", "#6e1710", "#ea580c", "#fde047"],
    "hd-189733b": ["#13204c", "#1a44c4", "#367be8", "#8ec0f8"]
  };
  const palette = palettes[planet.id].map((hex) => [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16)
  ]);

  const seed = index * 317 + 91;
  const hasCraters = planet.id === "mercury" || planet.id === "mars";
  const craterBuckets = hasCraters
    ? buildSphereCraters(planet.id === "mercury" ? 190 : 110, 0.024, planet.id === "mercury" ? 0.14 : 0.11, seed + 503)
    : null;
  const gasGiant = ["jupiter", "saturn", "uranus", "neptune", "hd-189733b"].includes(planet.id);

  const image = ctx.createImageData(width, height);
  const pixels = image.data;
  const bumpSource = document.createElement("canvas");
  bumpSource.width = width;
  bumpSource.height = height;
  const bumpContext = bumpSource.getContext("2d");
  const bumpData = bumpContext.createImageData(width, height);
  const roughnessData = bumpContext.createImageData(width, height);

  // Unit vector for Jupiter's Great Red Spot (~22° S)
  const grsLat = -0.37;
  const grsLon = 4.35;
  const grsCy = Math.sin(grsLat);
  const grsCx = Math.cos(grsLat) * Math.cos(grsLon);
  const grsCz = Math.cos(grsLat) * Math.sin(grsLon);

  for (let y = 0; y < height; y++) {
    const phi = (y + 0.5) / height * Math.PI;
    const sinPhi = Math.sin(phi);
    const ny = Math.cos(phi);
    for (let x = 0; x < width; x++) {
      const theta = x / width * Math.PI * 2;
      const nx = sinPhi * Math.cos(theta);
      const nz = sinPhi * Math.sin(theta);

      const warpX = fbm3D(nx * 2.2 + 1.7, ny * 2.2, nz * 2.2, 3, seed + 11) - 0.5;
      const warpZ = fbm3D(nx * 2.2, ny * 2.2 + 3.1, nz * 2.2, 3, seed + 29) - 0.5;
      const broad = fbm3D(nx * 2.6 + warpX * 0.65, ny * 2.6, nz * 2.6 + warpZ * 0.65, 4, seed + 3);
      const detail = fbm3D(nx * 10.5, ny * 10.5, nz * 10.5, 4, seed + 71);

      let surface;
      let elevation = broad * 0.65 + detail * 0.35;
      let roughByte = 228;

      if (planet.id === "earth") {
        const contWarp = (fbm3D(nx * 3.1, ny * 3.1, nz * 3.1, 3, seed + 19) - 0.5) * 0.45;
        const continental = fbm3D(nx * 1.9 + contWarp, ny * 1.9 + contWarp * 0.6, nz * 1.9 - contWarp, 5, seed + 5);
        const ridge = Math.abs(fbm3D(nx * 8.4, ny * 8.4, nz * 8.4, 3, seed + 101) - 0.5) * 2;
        const landMask = smoothstep01(0.495, 0.545, continental);
        const shelfMask = smoothstep01(0.44, 0.5, continental) * (1 - landMask);
        const deepOcean = blendColors(palette[0], palette[1], clamp01(detail * 1.25));
        const oceanColor = blendColors(deepOcean, palette[2], shelfMask * 0.82);

        const aridity = smoothstep01(0.32, 0.72, 1 - Math.abs(ny) * 1.15) * clamp01(detail * 1.35 - 0.15);
        const forest = blendColors(palette[4], palette[5], detail);
        const desert = blendColors(palette[3], palette[6], ridge);
        const landBase = blendColors(forest, desert, aridity * 0.72);
        const peakSnow = smoothstep01(0.62, 0.82, continental + (1 - ridge) * 0.18);
        const landColor = blendColors(landBase, [224, 232, 236], peakSnow * 0.85);

        surface = blendColors(oceanColor, landColor, landMask);
        const polarLat = Math.abs(ny) + (detail - 0.5) * 0.09;
        const polarIce = smoothstep01(0.86, 0.93, polarLat);
        surface = blendColors(surface, [218, 232, 240], polarIce * 0.92);

        elevation = landMask > 0.05 ? 0.42 + landMask * 0.38 + (1 - ridge) * 0.2 * landMask : 0.25 + continental * 0.15;
        roughByte = Math.round(polarIce > 0.4 ? 155 : landMask > 0.3 ? 224 + peakSnow * 18 : 66 + shelfMask * 26);
      } else if (planet.id === "mars") {
        const terrain = broad * 0.58 + detail * 0.42;
        const basalt = smoothstep01(0.42, 0.62, fbm3D(nx * 2.5, ny * 2.5, nz * 2.5, 4, seed + 41));
        const craterDelta = sampleCratersAt(craterBuckets, nx, ny, nz);
        const baseColor = blendColors(palette[1], palette[2], terrain);
        const darkPlain = blendColors(baseColor, palette[0], basalt * 0.65);
        surface = blendColors(darkPlain, palette[3], clamp01((terrain + craterDelta) * 0.9));
        const capLat = Math.abs(ny) + (detail - 0.5) * 0.05;
        const polarCap = smoothstep01(0.905, 0.955, capLat);
        surface = blendColors(surface, [226, 214, 198], polarCap);
        elevation = clamp01(0.5 + (terrain - 0.5) * 0.72 + craterDelta * 0.85);
        roughByte = Math.round(234 - polarCap * 45);
      } else if (planet.id === "mercury") {
        const craterDelta = sampleCratersAt(craterBuckets, nx, ny, nz);
        const maria = smoothstep01(0.38, 0.65, broad);
        const level = clamp01(0.35 + broad * 0.38 + detail * 0.26 + craterDelta * 0.75);
        const scaled = level * (palette.length - 1);
        const pIdx = Math.min(palette.length - 2, Math.floor(scaled));
        surface = blendColors(palette[pIdx], palette[pIdx + 1], scaled - pIdx);
        surface = blendColors(surface, palette[0], (1 - maria) * 0.28);
        elevation = clamp01(0.48 + (detail - 0.5) * 0.38 + craterDelta * 0.95);
        roughByte = 242;
      } else if (planet.id === "venus") {
        const swirl = fbm3D(nx * 2.8 + ny * 0.8, ny * 4.6, nz * 2.8 - ny * 0.8, 5, seed + 17);
        const chevron = 0.5 + 0.5 * Math.sin((ny * 10 + (swirl - 0.5) * 4.2));
        const level = clamp01(chevron * 0.45 + swirl * 0.45 + detail * 0.1);
        const scaled = level * (palette.length - 1);
        const pIdx = Math.min(palette.length - 2, Math.floor(scaled));
        surface = blendColors(palette[pIdx], palette[pIdx + 1], scaled - pIdx);
        elevation = 0.45 + level * 0.2;
        roughByte = 205;
      } else if (gasGiant) {
        const turb = (fbm3D(nx * 4.5, ny * 9.0, nz * 4.5, 4, seed + 23) - 0.5) * 0.16;
        const fineTurb = (detail - 0.5) * 0.06;
        const bandFreq = planet.id === "jupiter" ? 28 : planet.id === "saturn" ? 24 : planet.id === "uranus" ? 12 : 18;
        const bandWave = 0.5 + 0.5 * Math.sin((ny + turb + fineTurb) * Math.PI * bandFreq);
        const secondaryBand = 0.5 + 0.5 * Math.cos((ny * 0.5 + turb * 0.7) * Math.PI * (bandFreq * 0.42));
        let level = clamp01(bandWave * 0.56 + secondaryBand * 0.24 + broad * 0.2);

        if (planet.id === "uranus") {
          level = clamp01(0.35 + bandWave * 0.25 + (1 - Math.abs(ny)) * 0.2 + detail * 0.15);
        }

        const scaled = level * (palette.length - 1);
        const pIdx = Math.min(palette.length - 2, Math.floor(scaled));
        surface = blendColors(palette[pIdx], palette[pIdx + 1], scaled - pIdx);

        if (planet.id === "jupiter") {
          const dLat = (ny - grsCy) / 0.115;
          // Longitudinal distance via 3D dot along equator projection
          const dotEq = (nx * grsCx + nz * grsCz) / Math.max(0.001, Math.hypot(nx, nz) * Math.hypot(grsCx, grsCz));
          const angLon = Math.acos(clamp01((dotEq + 1) * 0.5) * 2 - 1);
          const dLon = angLon / 0.22;
          const spotR2 = dLat * dLat + dLon * dLon;
          if (spotR2 < 2.2) {
            const spotR = Math.sqrt(spotR2);
            const swirlRing = 0.5 + 0.5 * Math.sin(spotR * 10 + (detail - 0.5) * 2.5);
            const spotCore = 1 - smoothstep01(0.25, 1.05, spotR);
            const collar = smoothstep01(0.9, 1.15, spotR) * (1 - smoothstep01(1.15, 1.48, spotR));
            const spotRed = blendColors([166, 62, 42], [216, 114, 72], swirlRing);
            surface = blendColors(surface, [238, 214, 184], collar * 0.65);
            surface = blendColors(surface, spotRed, spotCore * 0.92);
          }
        } else if (planet.id === "neptune") {
          const cirrus = smoothstep01(0.68, 0.84, fbm3D(nx * 2.4, ny * 18, nz * 2.4, 3, seed + 88));
          surface = blendColors(surface, [186, 218, 255], cirrus * 0.55);
        }
        elevation = 0.45 + level * 0.22;
        roughByte = planet.id === "saturn" || planet.id === "uranus" ? 210 : 216;
      } else {
        // Exoplanets
        const level = clamp01(broad * 0.62 + detail * 0.38);
        const scaled = level * (palette.length - 1);
        const pIdx = Math.min(palette.length - 2, Math.floor(scaled));
        surface = blendColors(palette[pIdx], palette[pIdx + 1], scaled - pIdx);
        if (planet.id === "cancri-55e") {
          const magmaCrack = smoothstep01(0.66, 0.82, 1 - Math.abs(fbm3D(nx * 5.2, ny * 5.2, nz * 5.2, 4, seed + 61) - 0.5) * 2);
          surface = blendColors(surface, [255, 168, 52], magmaCrack * 0.9);
          elevation = 0.55 - magmaCrack * 0.35;
        }
        roughByte = planet.id === "trappist-1e" && level < 0.48 ? 84 : 218;
      }

      const microShade = 0.9 + (detail - 0.5) * (gasGiant ? 0.14 : 0.22);
      const offset = (y * width + x) * 4;
      pixels[offset] = Math.min(255, Math.round(surface[0] * microShade));
      pixels[offset + 1] = Math.min(255, Math.round(surface[1] * microShade));
      pixels[offset + 2] = Math.min(255, Math.round(surface[2] * microShade));
      pixels[offset + 3] = 255;

      const bumpByte = Math.max(0, Math.min(255, Math.round(elevation * 255)));
      bumpData.data[offset] = bumpByte;
      bumpData.data[offset + 1] = bumpByte;
      bumpData.data[offset + 2] = bumpByte;
      bumpData.data[offset + 3] = 255;

      roughnessData.data[offset] = roughByte;
      roughnessData.data[offset + 1] = roughByte;
      roughnessData.data[offset + 2] = roughByte;
      roughnessData.data[offset + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  bumpContext.putImageData(bumpData, 0, 0);
  const roughnessSource = document.createElement("canvas");
  roughnessSource.width = width;
  roughnessSource.height = height;
  roughnessSource.getContext("2d").putImageData(roughnessData, 0, 0);

  const texture = new THREE.CanvasTexture(source);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpSource);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughnessSource);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  texture.userData.bumpMap = bumpMap;
  texture.userData.bumpScale = gasGiant ? 0.008 : planet.id === "venus" ? 0.008 : planet.id === "earth" ? 0.028 : 0.048;
  texture.userData.roughnessMap = roughnessMap;
  textureCache.set(planet.id, texture);
  return texture;
}

function makeMoonTextures(THREE) {
  const width = 512;
  const height = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const cCtx = colorCanvas.getContext("2d");
  const bCtx = bumpCanvas.getContext("2d");
  const cImg = cCtx.createImageData(width, height);
  const bImg = bCtx.createImageData(width, height);
  const buckets = buildSphereCraters(140, 0.03, 0.16, 611);

  for (let y = 0; y < height; y++) {
    const phi = (y + 0.5) / height * Math.PI;
    const sinPhi = Math.sin(phi);
    const ny = Math.cos(phi);
    for (let x = 0; x < width; x++) {
      const theta = x / width * Math.PI * 2;
      const nx = sinPhi * Math.cos(theta);
      const nz = sinPhi * Math.sin(theta);
      const maria = fbm3D(nx * 2.1, ny * 2.1, nz * 2.1, 4, 601);
      const regolith = fbm3D(nx * 11, ny * 11, nz * 11, 3, 619);
      const craterDelta = sampleCratersAt(buckets, nx, ny, nz);
      const darkBasalt = smoothstep01(0.42, 0.62, maria);
      const shade = clamp01(0.38 + darkBasalt * 0.34 + (regolith - 0.5) * 0.18 + craterDelta * 0.45);
      const v = Math.round(78 + shade * 145);
      const b = Math.max(0, Math.min(255, Math.round((0.5 + (regolith - 0.5) * 0.3 + craterDelta * 0.9) * 255)));
      const off = (y * width + x) * 4;
      cImg.data[off] = v;
      cImg.data[off + 1] = v;
      cImg.data[off + 2] = Math.min(255, v + 3);
      cImg.data[off + 3] = 255;
      bImg.data[off] = b;
      bImg.data[off + 1] = b;
      bImg.data[off + 2] = b;
      bImg.data[off + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);
  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  return { map, bumpMap };
}

function makePlanetaryRingTexture(THREE, planetId) {
  const width = 512;
  const height = 8;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(width, height);
  const isSaturn = planetId === "saturn";

  for (let x = 0; x < width; x++) {
    const u = x / (width - 1);
    let r = 210, g = 195, b = 165, a = 0;
    if (isSaturn) {
      const fine = 0.88 + 0.12 * Math.sin(u * 260) * Math.sin(u * 79);
      const mid = 0.92 + 0.08 * Math.cos(u * 115);
      if (u < 0.05) {
        a = smoothstep01(0.0, 0.05, u) * 0.22;
        r = 168; g = 152; b = 128;
      } else if (u < 0.22) {
        // C Ring (dusky translucent)
        a = (0.22 + 0.16 * fine) * smoothstep01(0.04, 0.1, u);
        r = 178 * mid; g = 162 * mid; b = 138 * mid;
      } else if (u < 0.575) {
        // B Ring (bright dense champagne-gold)
        const bGrad = smoothstep01(0.22, 0.34, u);
        a = (0.76 + 0.2 * fine) * (0.85 + 0.15 * bGrad);
        r = Math.min(255, (226 + 18 * bGrad) * fine);
        g = Math.min(255, (206 + 18 * bGrad) * fine);
        b = Math.min(255, (166 + 16 * bGrad) * fine);
      } else if (u < 0.635) {
        // Cassini Division (sharp dark gap)
        a = 0.04;
        r = 95; g = 86; b = 74;
      } else if (u < 0.91) {
        // A Ring + Encke Gap
        const inEncke = u > 0.835 && u < 0.858;
        a = inEncke ? 0.06 : 0.54 + 0.16 * fine;
        r = 216 * fine; g = 200 * fine; b = 168 * fine;
      } else if (u > 0.94 && u < 0.975) {
        // F Ring
        a = Math.sin(((u - 0.94) / 0.035) * Math.PI) * 0.42;
        r = 228; g = 212; b = 178;
      }
      if (u > 0.975) a *= 1 - smoothstep01(0.975, 1.0, u);
    } else {
      // Uranus: delicate narrow icy cyan-slate ringlets
      const bands = [
        [0.12, 0.19, 0.28],
        [0.34, 0.44, 0.34],
        [0.64, 0.78, 0.46],
        [0.86, 0.94, 0.52]
      ];
      for (let i = 0; i < bands.length; i++) {
        const [s, e, peak] = bands[i];
        if (u >= s && u <= e) {
          a = Math.max(a, Math.sin(((u - s) / (e - s)) * Math.PI) * peak);
        }
      }
      r = 166; g = 214; b = 224;
    }

    const alphaByte = Math.max(0, Math.min(255, Math.round(a * 255)));
    for (let y = 0; y < height; y++) {
      const off = (y * width + x) * 4;
      img.data[off] = Math.round(r);
      img.data[off + 1] = Math.round(g);
      img.data[off + 2] = Math.round(b);
      img.data[off + 3] = alphaByte;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makePlanetAtmosphereMaterial(THREE, colorHex, intensity = 0.72) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity }
    },
    vertexShader: `
      varying vec3 vNormalWorld;
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        vNormalWorld = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormalWorld;
      varying vec3 vWorldPos;
      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 sunDir = normalize(-vWorldPos);
        float rim = smoothstep(0.0, 0.36, -dot(vNormalWorld, viewDir));
        float fresnel = pow(rim, 1.85);
        float dayWeight = smoothstep(-0.24, 0.46, dot(vNormalWorld, sunDir));
        float alpha = fresnel * uIntensity * mix(0.08, 1.15, dayWeight);
        gl_FragColor = vec4(uColor * (0.95 + 0.38 * dayWeight), alpha);
      }
    `,
    side: THREE.BackSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false
  });
}

function makeEarthCloudTexture(THREE) {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const image = context.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    const phi = (y + 0.5) / height * Math.PI;
    const sinPhi = Math.sin(phi);
    const ny = Math.cos(phi);
    for (let x = 0; x < width; x++) {
      const theta = x / width * Math.PI * 2;
      const nx = sinPhi * Math.cos(theta);
      const nz = sinPhi * Math.sin(theta);
      const shear = (fbm3D(nx * 2.3, ny * 2.3, nz * 2.3, 3, 751) - 0.5) * 0.45;
      const cloud = fbm3D(nx * 3.8 + shear, ny * 4.4, nz * 3.8 - shear, 5, 769);
      const alpha = smoothstep01(0.51, 0.72, cloud) * 208;
      const offset = (y * width + x) * 4;
      image.data[offset] = 248;
      image.data[offset + 1] = 251;
      image.data[offset + 2] = 255;
      image.data[offset + 3] = Math.round(alpha);
    }
  }
  context.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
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
    const radius = 580 + random() * 980;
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
    const radius = 780 + random() * 1050;
    const thickness = (random() + random() + random() + random() - 2) * 110;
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
    const radius = 920 + nebulaRandom() * 980;
    const thickness = (nebulaRandom() + nebulaRandom() + nebulaRandom() + nebulaRandom() - 2) * 180;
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
      size: 72,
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
    const radius = 780 + random() * 1100;
    const thickness = (random() - .5) * 260;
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
    const size = 90 + random() * 140;
    sprite.position.copy(position);
    sprite.scale.set(size * (1.3 + random()), size * (.7 + random()), 1);
    scene.add(sprite);
  }

  const brightStarPositions = [];
  const brightStarColors = [];
  const brightStarRandom = seededRandom(48193);
  const stellarColors = [0xffffff, 0x8db8ff, 0x8be4f3, 0xffb77a, 0xff8e9e, 0xc19aff];
  for (let i = 0; i < 210; i++) {
    const radius = 1750 + brightStarRandom() * 2400;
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
      size: 16,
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
  const material = new THREE.PointsMaterial({ size: 3.4, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: .92, toneMapped: false });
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
  return finalizeSpacecraft(THREE, root, "venera13", .115, 1.05);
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
      if ("environmentIntensity" in scene) scene.environmentIntensity = .58;
      pmrem.dispose();
    } catch { /* fallback without PMREM */ }
  }
  const camera = new THREE.PerspectiveCamera(43, canvas.clientWidth / canvas.clientHeight, .02, 4800);
  camera.position.set(0, 108, 178);
  const controls = new TrackballControls(camera, renderer.domElement);
  controls.noRotate = false;
  controls.noPan = false;
  controls.noZoom = false;
  controls.rotateSpeed = 1.7;
  controls.zoomSpeed = 3.2;
  controls.panSpeed = 2.4;
  controls.staticMoving = false;
  controls.dynamicDampingFactor = .16;
  controls.minDistance = .18;
  controls.maxDistance = 680;
  controls.target.set(0, 0, 0);
  controls.addEventListener("start", () => { cameraGoal = null; });

  // Realistic 3D terminator lighting: strong Sun PointLight + very low AmbientLight(0x222222)
  scene.add(new THREE.AmbientLight(0x222222, 0.9));
  const sunLight = new THREE.PointLight(0xffffff, 3.2, 0, 0);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);
  makeStarfield(THREE, scene);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
  const textureLoader = new THREE.TextureLoader();
  function loadRealTexture(path, isColor = true, onLoaded = null) {
    const tex = textureLoader.load(
      path,
      (loaded) => {
        loaded.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        loaded.wrapS = THREE.RepeatWrapping;
        loaded.wrapT = THREE.ClampToEdgeWrapping;
        loaded.anisotropy = maxAniso;
        loaded.needsUpdate = true;
        if (onLoaded) onLoaded(loaded);
      },
      undefined,
      () => { /* retain synchronous procedural fallback if texture fails */ }
    );
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = maxAniso;
    return tex;
  }

  const sunSurfaceMaterial = makeSunSurfaceMaterial(THREE);
  const sunRadius = 7.6;
  const sun = new THREE.Mesh(new THREE.SphereGeometry(sunRadius, 96, 64), sunSurfaceMaterial);
  sun.name = "The Sun";
  sun.userData.targetId = "sun";
  scene.add(sun);
  const solarCoronaMaterials = [
    makeSolarCoronaMaterial(THREE, 0xffa844, .42, 11),
    makeSolarCoronaMaterial(THREE, 0xffd98d, .16, 19)
  ];
  const coronaInner = new THREE.Mesh(new THREE.SphereGeometry(sunRadius * 1.056, 96, 64), solarCoronaMaterials[0]);
  const coronaOuter = new THREE.Mesh(new THREE.SphereGeometry(sunRadius * 1.13, 96, 64), solarCoronaMaterials[1]);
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
  glowSprite.scale.set(27, 27, 1);
  scene.add(glowSprite);
  sun.traverse((child) => { child.userData.targetId = "sun"; });

  const PLANET_TILTS = {
    mercury: 0.001,
    venus: 3.09,
    earth: 0.409,
    mars: 0.440,
    jupiter: 0.054,
    saturn: 0.466,
    uranus: 1.707,
    neptune: 0.494,
    "proxima-b": 0.21,
    "trappist-1e": 0.06,
    "kepler-186f": 0.14,
    "cancri-55e": 0.05,
    "hd-189733b": 0.08
  };
  const ATMOSPHERE_CFG = {
    earth: { color: "#4da6ff", intensity: 0.95 },
    venus: { color: "#ffb35c", intensity: 0.78 },
    mars: { color: "#d97a52", intensity: 0.42 },
    jupiter: { color: "#e5ba8d", intensity: 0.34 },
    saturn: { color: "#ebd89e", intensity: 0.32 },
    uranus: { color: "#7fe0df", intensity: 0.56 },
    neptune: { color: "#528eff", intensity: 0.72 },
    "trappist-1e": { color: "#4ec2ff", intensity: 0.72 },
    "kepler-186f": { color: "#fb923c", intensity: 0.48 },
    "hd-189733b": { color: "#3b82f6", intensity: 0.75 }
  };
  const PLANET_TEXTURE_FILES = {
    mercury: { map: "assets/textures/mercury_daymap.jpg", bump: "assets/textures/mercury_bump.jpg", bumpScale: 0.045, roughness: 0.88 },
    venus: { map: "assets/textures/venus_daymap.jpg", bump: "assets/textures/venus_bump.jpg", bumpScale: 0.025, roughness: 0.82 },
    earth: { map: "assets/textures/earth_daymap.jpg", bump: "assets/textures/earth_bump.jpg", bumpScale: 0.05, roughness: 0.8 },
    mars: { map: "assets/textures/mars_daymap.jpg", bump: "assets/textures/mars_bump.jpg", bumpScale: 0.055, roughness: 0.86 },
    jupiter: { map: "assets/textures/jupiter_daymap.jpg", bump: null, bumpScale: 0.008, roughness: 0.82 },
    saturn: { map: "assets/textures/saturn_daymap.jpg", bump: null, bumpScale: 0.008, roughness: 0.82 },
    uranus: { map: "assets/textures/uranus_daymap.jpg", bump: null, bumpScale: 0.006, roughness: 0.82 },
    neptune: { map: "assets/textures/neptune_daymap.jpg", bump: null, bumpScale: 0.008, roughness: 0.8 }
  };

  const sphereSegW = 64;
  const sphereSegH = 64;
  const planets = new Map();
  ALL_WORLDS.forEach((planet, index) => {
    const isExo = EXOPLANETS.some((item) => item.id === planet.id);
    const orbitLine = makeOrbitalLine(THREE, scene, planet.orbit, isExo ? 0xa78bfa : (index % 2 ? 0x8190b3 : 0x9da6c2), isExo ? .16 : .1, 256);
    const anchor = new THREE.Group();
    anchor.name = `${planet.name} system`;
    scene.add(anchor);

    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = PLANET_TILTS[planet.id] ?? 0;
    anchor.add(tiltGroup);

    const fallbackTex = makePlanetTexture(THREE, planet, index);
    const realSpec = PLANET_TEXTURE_FILES[planet.id];
    const material = new THREE.MeshStandardMaterial({
      map: fallbackTex,
      bumpMap: fallbackTex.userData.bumpMap || null,
      bumpScale: realSpec ? realSpec.bumpScale : fallbackTex.userData.bumpScale,
      roughness: realSpec ? realSpec.roughness : 0.85,
      metalness: 0,
      envMapIntensity: 0,
      emissive: new THREE.Color(planet.color),
      emissiveIntensity: planet.id === "cancri-55e" ? 0.16 : isExo ? 0.03 : 0
    });
    if (realSpec) {
      loadRealTexture(realSpec.map, true, (realMap) => {
        material.map = realMap;
        material.needsUpdate = true;
      });
      if (realSpec.bump) {
        loadRealTexture(realSpec.bump, false, (realBump) => {
          material.bumpMap = realBump;
          material.bumpScale = realSpec.bumpScale;
          material.needsUpdate = true;
        });
      } else {
        material.bumpMap = null;
      }
    }
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(planet.radius, sphereSegW, sphereSegH), material);
    mesh.userData.targetId = planet.id;
    mesh.name = planet.name;
    tiltGroup.add(mesh);

    const atmoCfg = ATMOSPHERE_CFG[planet.id];
    if (atmoCfg) {
      const atmosphere = new THREE.Mesh(
        new THREE.SphereGeometry(planet.radius * 1.045, sphereSegW, sphereSegH),
        makePlanetAtmosphereMaterial(THREE, atmoCfg.color, atmoCfg.intensity)
      );
      tiltGroup.add(atmosphere);
    }

    let cloudLayer = null;
    if (planet.id === "earth") {
      const cloudMaterial = new THREE.MeshStandardMaterial({
        map: makeEarthCloudTexture(THREE),
        transparent: true,
        opacity: .9,
        roughness: .9,
        metalness: 0,
        envMapIntensity: 0,
        depthWrite: false
      });
      loadRealTexture("assets/textures/earth_clouds.png", true, (realClouds) => {
        cloudMaterial.map = realClouds;
        cloudMaterial.needsUpdate = true;
      });
      cloudLayer = new THREE.Mesh(
        new THREE.SphereGeometry(planet.radius * 1.01, sphereSegW, sphereSegH),
        cloudMaterial
      );
      cloudLayer.name = "Earth cloud layer";
      tiltGroup.add(cloudLayer);
    }

    if (planet.id === "saturn" || planet.id === "uranus") {
      const inner = planet.id === "saturn" ? planet.radius * 1.24 : planet.radius * 1.52;
      const outer = planet.id === "saturn" ? planet.radius * 2.26 : planet.radius * 1.92;
      const ringGeometry = new THREE.RingGeometry(inner, outer, 192, 4);
      const posAttr = ringGeometry.getAttribute("position");
      const uvAttr = ringGeometry.getAttribute("uv");
      for (let v = 0; v < posAttr.count; v++) {
        const px = posAttr.getX(v);
        const py = posAttr.getY(v);
        const r = Math.hypot(px, py);
        const u = THREE.MathUtils.clamp((r - inner) / (outer - inner), 0, 1);
        const angV = (Math.atan2(py, px) / (Math.PI * 2) + 1) % 1;
        uvAttr.setXY(v, u, angV);
      }
      uvAttr.needsUpdate = true;

      const ringMaterial = new THREE.MeshStandardMaterial({
        map: makePlanetaryRingTexture(THREE, planet.id),
        side: THREE.DoubleSide,
        transparent: true,
        alphaTest: 0.01,
        roughness: .86,
        metalness: .02,
        envMapIntensity: 0,
        depthWrite: false
      });
      if (planet.id === "saturn") {
        loadRealTexture("assets/textures/saturn_ring_alpha.png", true, (ringTex) => {
          ringTex.wrapS = THREE.ClampToEdgeWrapping;
          ringTex.wrapT = THREE.RepeatWrapping;
          ringMaterial.map = ringTex;
          ringMaterial.needsUpdate = true;
        });
      }
      const rings = new THREE.Mesh(ringGeometry, ringMaterial);
      rings.rotation.x = -Math.PI / 2;
      tiltGroup.add(rings);
    }

    planets.set(planet.id, { ...planet, mesh, tiltGroup, cloudLayer, anchor, orbitLine, phase: index * 1.73 });
  });

  const asteroidPositions = [];
  const asteroidColors = [];
  const asteroidRandom = seededRandom(821);
  for (let i = 0; i < 2400; i++) {
    const radius = 34.0 + asteroidRandom() * 9.5;
    const angle = asteroidRandom() * Math.PI * 2;
    const height = (asteroidRandom() - .5) * 1.25;
    asteroidPositions.push(Math.cos(angle) * radius, height, Math.sin(angle) * radius);
    const brightness = .32 + asteroidRandom() * .5;
    asteroidColors.push(brightness * .74, brightness * .76, brightness);
  }
  const asteroidGeometry = new THREE.BufferGeometry();
  asteroidGeometry.setAttribute("position", new THREE.Float32BufferAttribute(asteroidPositions, 3));
  asteroidGeometry.setAttribute("color", new THREE.Float32BufferAttribute(asteroidColors, 3));
  const asteroidBelt = new THREE.Points(asteroidGeometry, new THREE.PointsMaterial({ size: .22, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: .58 }));
  scene.add(asteroidBelt);
  const asteroidBeltOutline = makeOrbitalLine(THREE, scene, 38.8, 0xc8d0df, .1, 512);

  const moonTex = makeMoonTextures(THREE);
  const moonMaterial = new THREE.MeshStandardMaterial({
    roughness: .92,
    metalness: 0,
    envMapIntensity: 0,
    map: moonTex.map,
    bumpMap: moonTex.bumpMap,
    bumpScale: 0.045
  });
  loadRealTexture("assets/textures/moon_daymap.jpg", true, (mMap) => {
    moonMaterial.map = mMap;
    moonMaterial.needsUpdate = true;
  });
  loadRealTexture("assets/textures/moon_bump.jpg", false, (mBump) => {
    moonMaterial.bumpMap = mBump;
    moonMaterial.needsUpdate = true;
  });
  const earthMoon = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 64, 64),
    moonMaterial
  );
  earthMoon.name = "The Moon";
  earthMoon.userData.targetId = "moon";
  scene.add(earthMoon);
  const moonOrbitGroup = new THREE.Group();
  const moonOrbitRadius = 1.68;
  const moonPath = Array.from({ length: 97 }, (_, i) => {
    const angle = i / 96 * Math.PI * 2;
    return new THREE.Vector3(Math.cos(angle) * moonOrbitRadius, 0, Math.sin(angle) * moonOrbitRadius);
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
    addBeacon(mesh, colorHex, .12, .38);
    assets.set(id, {
      id, mode: "surface", host, mesh,
      normal: localNormal.clone().normalize(),
      driftSpeed, focusDist,
      worldPos: new THREE.Vector3()
    });
  }

  // Sun probe (clears enlarged Sun radius 7.6 + corona 8.6)
  registerOrbiter("parker", buildParkerProbe(THREE, mats), "sun", 9.4, .16, .8, .22, .15, 0xfb923c, 1.85, .36);
  // Mercury orbiter
  registerOrbiter("bepicolombo", buildBepiColombo(THREE, mats), "mercury", .48, .55, .4, .36, .18, 0xcbd5e1, .52, .18);
  // Venus surface lander + radar orbiter
  registerSurfaceAsset("venera13", buildVeneraLander(THREE, mats), "venus", new THREE.Vector3(-.72, .38, .58), 0xf59e0b, .42, 0);
  registerOrbiter("magellan", buildMagellan(THREE, mats), "venus", .80, .42, 2.2, 1.05, .24, 0xeab308, .50, .18);
  // Earth fleet
  registerOrbiter("iss", buildISS(THREE, mats), "earth", .72, .75, 1.1, .68, -.32, 0xe2e8f0, .52, .16);
  registerOrbiter("satellite", buildHubble(THREE, mats), "earth", .92, .52, 3.4, .34, .22, 0x38bdf8, .52, .18);
  // JWST at Earth L2 (outward along Sun-Earth vector, beyond Moon)
  const jwstMesh = buildJWST(THREE, mats);
  scene.add(jwstMesh);
  addBeacon(jwstMesh, 0xfbbf24, .24, .38);
  const jwstLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]);
  const jwstLine = new THREE.Line(jwstLineGeo, new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: .24 }));
  localOrbitGroups.push(jwstLine);
  assets.set("jwst", { id: "jwst", mode: "l2", host: "earth", mesh: jwstMesh, focusDist: .58, worldPos: new THREE.Vector3() });

  // Mars rovers + orbiter (placed on distinct sunlit craters/hemispheres)
  registerSurfaceAsset("rover", buildRover(THREE, mats, "rover", { name: "Perseverance", bodyColor: 0xe6e7de, accentColor: 0xd4a45c, scale: .075 }), "mars", new THREE.Vector3(-.62, .44, .65), 0xf97316, .30, .035);
  registerSurfaceAsset("curiosity", buildRover(THREE, mats, "curiosity", { name: "Curiosity", bodyColor: 0xd5d2c8, accentColor: 0xd97706, scale: .072 }), "mars", new THREE.Vector3(.54, -.26, .8), 0xfbbf24, .30, .028);
  registerSurfaceAsset("zhurong", buildRover(THREE, mats, "zhurong", { name: "Zhurong", bodyColor: 0xdae4f0, accentColor: 0x38bdf8, butterfly: true, scale: .07 }), "mars", new THREE.Vector3(-.22, .8, -.56), 0x38bdf8, .30, .022);
  registerOrbiter("mro", buildMRO(THREE, mats), "mars", .54, .62, 1.7, 1.24, .18, 0xf87171, .46, .16);

  // Jupiter polar orbiter + Europa Clipper
  registerOrbiter("juno", buildJuno(THREE, mats), "jupiter", 3.85, .28, .9, Math.PI * .49, .18, 0x60a5fa, 1.0, .34);
  registerOrbiter("clipper", buildEuropaClipper(THREE, mats), "jupiter", 4.85, .18, 3.7, .28, -.16, 0x67e8f9, 1.05, .34);

  // Saturn Grand Finale orbiter (clears outer ring radius 5.20)
  registerOrbiter("cassini", buildCassini(THREE, mats), "saturn", 6.25, .21, 1.4, .98, -.28, 0xfde047, 1.05, .36);

  // Deep Space / Interstellar probes beyond Neptune (orbit 142)
  const voyagerMesh = buildVoyager(THREE, mats);
  scene.add(voyagerMesh);
  addBeacon(voyagerMesh, 0xa78bfa, 1.0, .56);
  assets.set("voyager1", { id: "voyager1", mode: "deepspace", host: null, mesh: voyagerMesh, radius: 158, elev: 14, phase: 2.35, drift: .00025, focusDist: 1.15, worldPos: new THREE.Vector3() });

  const newHorizonsMesh = buildNewHorizons(THREE, mats);
  scene.add(newHorizonsMesh);
  addBeacon(newHorizonsMesh, 0xf472b6, .95, .52);
  assets.set("newhorizons", { id: "newhorizons", mode: "deepspace", host: null, mesh: newHorizonsMesh, radius: 150, elev: -9, phase: -.95, drift: .00032, focusDist: .85, worldPos: new THREE.Vector3() });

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
  const halleySemimajorAxis = Math.max(halleyNominalSemimajorAxis, (sunRadius + .8) / (1 - halleyEccentricity));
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
      if (planet.cloudLayer) {
        planet.cloudLayer.rotation.y = planet.mesh.rotation.y * 1.18 + simulationDays * 0.015;
      }
    }

    const earth = planets.get("earth").anchor.position;
    moonOrbitGroup.position.copy(earth);
    const moonAngle = simulationDays / 27.3 * Math.PI * 2;
    earthMoon.position.set(earth.x + Math.cos(moonAngle) * moonOrbitRadius, earth.y, earth.z + Math.sin(moonAngle) * moonOrbitRadius);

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
        item.worldPos.copy(earth).addScaledVector(_tmpB, 2.85);
        item.worldPos.y += Math.sin(simulationDays * .08) * .16;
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
    const tailLength = THREE.MathUtils.clamp(22 / (1 + halleyPosition.length() * .025), 2.4, 14);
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
      ? 208
      : asset
        ? asset.focusDist
        : id === "sun"
          ? 27
          : id === "comet"
            ? 8.0
            : id === "moon"
              ? 0.9
              : id === "saturn"
                ? 13.5
                : Math.max(2.0, (planetObj ? planetObj.radius : 1) * 4.1);
    const goalPos = target.clone().add(direction.clone().multiplyScalar(distance));
    if (!initial && (asset || controls.target.distanceTo(target) > 22) && controls.target.distanceTo(target) > 4.0) {
      controls.target.copy(target);
      camera.position.copy(target).add(direction.clone().multiplyScalar(distance * 2.05));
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
    cameraGoal = { target: new THREE.Vector3(), position: new THREE.Vector3(0, 108, 178) };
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
