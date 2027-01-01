const GLOBE_MODELS = [
  { id: "earth", name: "Earth", kind: "OCEAN TERRESTRIAL", tilt: 23.4, c1: "#60a5fa", c2: "#1d4ed8", c3: "#4ade80", bands: false, ring: false, moons: "1", diameter: "12,742 km", temp: "15 °C avg", summary: "Liquid-water oceans, nitrogen-oxygen atmosphere, and drifting cloud bands." },
  { id: "mercury", name: "Mercury", kind: "CRATERED TERRESTRIAL", tilt: 0.03, c1: "#d1d5db", c2: "#6b7280", c3: "#4b5563", bands: false, ring: false, craters: true, moons: "0", diameter: "4,879 km", temp: "-180 to 430 °C", summary: "Airless iron-rich crust scarred by ancient impact basins." },
  { id: "venus", name: "Venus", kind: "SUPER-GREENHOUSE", tilt: 177.4, c1: "#fde68a", c2: "#d97706", c3: "#92400e", bands: true, ring: false, moons: "0", diameter: "12,104 km", temp: "465 °C", summary: "Wrapped in reflective sulfuric acid clouds and retrograde rotation." },
  { id: "mars", name: "Mars", kind: "DESERT TERRESTRIAL", tilt: 25.2, c1: "#fb923c", c2: "#b91c1c", c3: "#7f1d1d", bands: false, ring: false, craters: true, iceCaps: true, moons: "2", diameter: "6,779 km", temp: "-63 °C avg", summary: "Iron-oxide dust plains, polar water-ice caps, and Valles Marineris." },
  { id: "jupiter", name: "Jupiter", kind: "GAS GIANT", tilt: 3.1, c1: "#f5d0a9", c2: "#c08457", c3: "#8c4a32", bands: true, storm: true, ring: false, moons: "115", diameter: "139,820 km", temp: "-110 °C", summary: "Banded ammonia clouds, Great Red Spot anticyclone, and 115 moons." },
  { id: "saturn", name: "Saturn", kind: "RINGED GAS GIANT", tilt: 26.7, c1: "#fef08a", c2: "#ca8a04", c3: "#78350f", bands: true, ring: true, moons: "293", diameter: "116,460 km", temp: "-140 °C", summary: "Golden hydrogen-helium giant framed by icy concentric rings and 293 moons." },
  { id: "uranus", name: "Uranus", kind: "TILTED ICE GIANT", tilt: 97.8, c1: "#a5f3fc", c2: "#22d3ee", c3: "#0e7490", bands: true, ring: true, thinRing: true, moons: "29", diameter: "50,724 km", temp: "-195 °C", summary: "Methane-tinted ice giant rolling sideways at a 97.8° axial tilt." },
  { id: "neptune", name: "Neptune", kind: "WINDY ICE GIANT", tilt: 28.3, c1: "#93c5fd", c2: "#2563eb", c3: "#1e3a8a", bands: true, ring: false, moons: "16", diameter: "49,244 km", temp: "-200 °C", summary: "Deep azure ice world swept by supersonic 2,000 km/h winds." },
  { id: "proxima", name: "Proxima Cen b", kind: "EXOPLANET · 4.24 LY", tilt: 12, c1: "#fca5a5", c2: "#991b1b", c3: "#38bdf8", bands: false, ring: false, moons: "Unknown", diameter: "~1.1× Earth", temp: "~-39 °C eq.", summary: "Temperate rocky exoplanet orbiting the closest star to our Sun." }
];

function p3dHash(ix, iy, iz, seed) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 1274126177) + Math.imul(seed, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function p3dNoise(x, y, z, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
  const nx00 = p3dHash(ix, iy, iz, seed) + (p3dHash(ix + 1, iy, iz, seed) - p3dHash(ix, iy, iz, seed)) * ux;
  const nx10 = p3dHash(ix, iy + 1, iz, seed) + (p3dHash(ix + 1, iy + 1, iz, seed) - p3dHash(ix, iy + 1, iz, seed)) * ux;
  const nx01 = p3dHash(ix, iy, iz + 1, seed) + (p3dHash(ix + 1, iy, iz + 1, seed) - p3dHash(ix, iy, iz + 1, seed)) * ux;
  const nx11 = p3dHash(ix, iy + 1, iz + 1, seed) + (p3dHash(ix + 1, iy + 1, iz + 1, seed) - p3dHash(ix, iy + 1, iz + 1, seed)) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function p3dFbm(x, y, z, octaves, seed) {
  let sum = 0, amp = 0.5, norm = 0, fx = x, fy = y, fz = z;
  for (let i = 0; i < octaves; i++) {
    sum += p3dNoise(fx, fy, fz, seed + i * 41) * amp;
    norm += amp; amp *= 0.5; fx *= 2.08; fy *= 2.08; fz *= 2.08;
  }
  return sum / norm;
}

function p3dClamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function p3dSmooth(e0, e1, x) { const t = p3dClamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); }
function p3dMixRgb(a, b, t) {
  const k = p3dClamp01(t);
  return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)];
}

async function initPlanet3DStudio() {
  const canvas = document.getElementById("planet-3d-canvas");
  const pillsEl = document.getElementById("planet-3d-pills");
  const titleEl = document.getElementById("globe-title");
  const kindEl = document.getElementById("globe-kind");
  const summaryEl = document.getElementById("globe-summary");
  const statsEl = document.getElementById("globe-stats");
  if (!canvas || !pillsEl) return;

  let current = GLOBE_MODELS[0];
  let rotY = 0;
  let rotX = 0.22;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  let THREE;
  let renderer;
  let scene;
  let camera;
  let pivot;
  let mesh;
  let ringMesh;
  let cloudMesh;
  let atmoMesh;
  let useThree = false;
  const globeTexCache = new Map();

  function makeProceduralTexture(model) {
    if (globeTexCache.has(model.id)) return globeTexCache.get(model.id);
    const w = 512, h = 256;
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = w; colorCanvas.height = h;
    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = w; bumpCanvas.height = h;
    const cCtx = colorCanvas.getContext("2d");
    const bCtx = bumpCanvas.getContext("2d");
    const cImg = cCtx.createImageData(w, h);
    const bImg = bCtx.createImageData(w, h);

    const palettes = {
      earth: [[8, 30, 68], [16, 76, 124], [38, 126, 154], [48, 102, 58], [148, 134, 96]],
      mercury: [[72, 68, 70], [112, 106, 106], [168, 158, 148]],
      venus: [[148, 102, 62], [198, 148, 88], [244, 214, 152]],
      mars: [[102, 44, 34], [166, 72, 50], [218, 122, 78]],
      jupiter: [[142, 86, 62], [202, 142, 102], [240, 212, 174]],
      saturn: [[154, 122, 78], [196, 158, 104], [238, 218, 172]],
      uranus: [[88, 154, 160], [128, 198, 202], [178, 232, 228]],
      neptune: [[32, 64, 146], [52, 98, 196], [126, 168, 240]],
      proxima: [[74, 24, 24], [156, 52, 44], [92, 164, 192]]
    };
    const pal = palettes[model.id] || palettes.earth;
    const seed = model.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17);

    // Build spherical craters if applicable
    const craters = [];
    if (model.craters) {
      let s = seed >>> 0;
      const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      for (let i = 0; i < (model.id === "mercury" ? 72 : 44); i++) {
        const cy = rand() * 2 - 1;
        const a = rand() * Math.PI * 2;
        const rH = Math.sqrt(Math.max(0, 1 - cy * cy));
        const rRad = 0.04 + Math.pow(rand(), 2) * 0.12;
        craters.push({ cx: rH * Math.cos(a), cy, cz: rH * Math.sin(a), rRad, cosO: Math.cos(rRad * 1.15) });
      }
    }

    for (let y = 0; y < h; y++) {
      const phi = (y + 0.5) / h * Math.PI;
      const sinP = Math.sin(phi), ny = Math.cos(phi);
      for (let x = 0; x < w; x++) {
        const theta = x / w * Math.PI * 2;
        const nx = sinP * Math.cos(theta), nz = sinP * Math.sin(theta);
        const broad = p3dFbm(nx * 2.4, ny * 2.4, nz * 2.4, 4, seed);
        const detail = p3dFbm(nx * 9.5, ny * 9.5, nz * 9.5, 3, seed + 59);
        let col, elev = broad * 0.65 + detail * 0.35;

        if (model.id === "earth") {
          const cont = p3dFbm(nx * 1.9 + (broad - 0.5) * 0.4, ny * 1.9, nz * 1.9 - (broad - 0.5) * 0.4, 4, seed + 7);
          const land = p3dSmooth(0.49, 0.54, cont);
          const shelf = p3dSmooth(0.44, 0.50, cont) * (1 - land);
          const ocean = p3dMixRgb(p3dMixRgb(pal[0], pal[1], detail), pal[2], shelf * 0.85);
          const terrain = p3dMixRgb(pal[3], pal[4], detail);
          col = p3dMixRgb(ocean, terrain, land);
          const ice = p3dSmooth(0.86, 0.93, Math.abs(ny) + (detail - 0.5) * 0.08);
          col = p3dMixRgb(col, [224, 236, 242], ice * 0.9);
          elev = land > 0.1 ? 0.55 + land * 0.35 : 0.28;
        } else if (model.bands) {
          const turb = (p3dFbm(nx * 4.2, ny * 8.4, nz * 4.2, 3, seed + 13) - 0.5) * 0.15;
          const wave = 0.5 + 0.5 * Math.sin((ny + turb) * Math.PI * (model.id === "uranus" ? 12 : 24));
          const lvl = p3dClamp01(wave * 0.62 + broad * 0.25 + detail * 0.13);
          const sc = lvl * (pal.length - 1);
          const idx = Math.min(pal.length - 2, Math.floor(sc));
          col = p3dMixRgb(pal[idx], pal[idx + 1], sc - idx);
          if (model.storm) {
            const dLat = (ny + 0.36) / 0.12;
            const dLon = Math.acos(p3dClamp01((nx * -0.4 + nz * 0.916 + 1) * 0.5) * 2 - 1) / 0.24;
            const sr = Math.sqrt(dLat * dLat + dLon * dLon);
            if (sr < 1.25) {
              col = p3dMixRgb(col, [186, 76, 48], (1 - p3dSmooth(0.3, 1.1, sr)) * 0.9);
            }
          }
          elev = 0.45 + lvl * 0.25;
        } else {
          let craterD = 0;
          if (craters.length) {
            for (let i = 0; i < craters.length; i++) {
              const c = craters[i];
              const d = nx * c.cx + ny * c.cy + nz * c.cz;
              if (d <= c.cosO) continue;
              const t = Math.acos(Math.min(1, d)) / c.rRad;
              if (t < 0.78) craterD -= Math.cos((t / 0.78) * Math.PI * 0.5) * 0.38;
              else if (t < 1.14) craterD += Math.sin(((t - 0.78) / 0.36) * Math.PI) * 0.22;
            }
          }
          const lvl = p3dClamp01(broad * 0.52 + detail * 0.38 + craterD * 0.8 + 0.08);
          const sc = lvl * (pal.length - 1);
          const idx = Math.min(pal.length - 2, Math.floor(sc));
          col = p3dMixRgb(pal[idx], pal[idx + 1], sc - idx);
          if (model.iceCaps) {
            const cap = p3dSmooth(0.89, 0.95, Math.abs(ny) + (detail - 0.5) * 0.04);
            col = p3dMixRgb(col, [232, 224, 212], cap);
          }
          elev = p3dClamp01(0.5 + (detail - 0.5) * 0.4 + craterD * 0.85);
        }

        const off = (y * w + x) * 4;
        cImg.data[off] = col[0]; cImg.data[off + 1] = col[1]; cImg.data[off + 2] = col[2]; cImg.data[off + 3] = 255;
        const b = Math.max(0, Math.min(255, Math.round(elev * 255)));
        bImg.data[off] = b; bImg.data[off + 1] = b; bImg.data[off + 2] = b; bImg.data[off + 3] = 255;
      }
    }
    cCtx.putImageData(cImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
    const map = new THREE.CanvasTexture(colorCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = THREE.RepeatWrapping;
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    const out = { map, bumpMap };
    globeTexCache.set(model.id, out);
    return out;
  }

  function makeRingTexture(isUranus) {
    const c = document.createElement("canvas");
    c.width = 256; c.height = 4;
    const ctx = c.getContext("2d");
    const img = ctx.createImageData(256, 4);
    for (let x = 0; x < 256; x++) {
      const u = x / 255;
      let r = 220, g = 202, b = 168, a = 0;
      if (!isUranus) {
        const f = 0.9 + 0.1 * Math.sin(u * 180);
        if (u > 0.05 && u < 0.22) a = p3dSmooth(0.05, 0.12, u) * 0.34;
        else if (u >= 0.22 && u < 0.57) a = 0.86 * f;
        else if (u >= 0.57 && u < 0.635) a = 0.04;
        else if (u >= 0.635 && u < 0.92) a = (u > 0.83 && u < 0.86) ? 0.05 : 0.62 * f;
        else if (u >= 0.92 && u < 0.97) a = (1 - p3dSmooth(0.92, 0.97, u)) * 0.45;
      } else {
        r = 168; g = 216; b = 226;
        a = u > 0.25 && u < 0.85 ? 0.36 * Math.sin(((u - 0.25) / 0.6) * Math.PI) : 0;
      }
      const ab = Math.round(p3dClamp01(a) * 255);
      for (let y = 0; y < 4; y++) {
        const o = (y * 256 + x) * 4;
        img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = ab;
      }
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const maxTexAniso = 8;
  let textureLoader = null;
  const realTextureCache = new Map();
  const REAL_GLOBE_MAPS = {
    earth: { map: "assets/textures/earth_daymap.jpg", bump: "assets/textures/earth_bump.jpg", bumpScale: 0.05, atmo: "#4da6ff", atmoStrength: 0.92 },
    mercury: { map: "assets/textures/mercury_daymap.jpg", bump: "assets/textures/mercury_bump.jpg", bumpScale: 0.045, atmo: null },
    venus: { map: "assets/textures/venus_daymap.jpg", bump: "assets/textures/venus_bump.jpg", bumpScale: 0.025, atmo: "#ffb35c", atmoStrength: 0.78 },
    mars: { map: "assets/textures/mars_daymap.jpg", bump: "assets/textures/mars_bump.jpg", bumpScale: 0.055, atmo: "#d97a52", atmoStrength: 0.44 },
    jupiter: { map: "assets/textures/jupiter_daymap.jpg", bump: null, bumpScale: 0.008, atmo: "#e5ba8d", atmoStrength: 0.34 },
    saturn: { map: "assets/textures/saturn_daymap.jpg", bump: null, bumpScale: 0.008, atmo: "#ebd89e", atmoStrength: 0.32 },
    uranus: { map: "assets/textures/uranus_daymap.jpg", bump: null, bumpScale: 0.006, atmo: "#7fe0df", atmoStrength: 0.56 },
    neptune: { map: "assets/textures/neptune_daymap.jpg", bump: null, bumpScale: 0.008, atmo: "#528eff", atmoStrength: 0.72 }
  };

  function getRealTex(path, isColor = true, onLoaded = null) {
    const key = `${path}|${isColor ? "srgb" : "lin"}`;
    if (realTextureCache.has(key)) {
      const existing = realTextureCache.get(key);
      if (onLoaded && existing.image) onLoaded(existing);
      return existing;
    }
    const tex = textureLoader.load(
      path,
      (loaded) => {
        loaded.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        loaded.wrapS = THREE.RepeatWrapping;
        loaded.wrapT = THREE.ClampToEdgeWrapping;
        loaded.anisotropy = maxTexAniso;
        loaded.needsUpdate = true;
        if (onLoaded) onLoaded(loaded);
      },
      undefined,
      () => { /* retain procedural fallback */ }
    );
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = maxTexAniso;
    realTextureCache.set(key, tex);
    return tex;
  }

  function updateUI(model) {
    current = model;
    if (titleEl) titleEl.textContent = model.name;
    if (kindEl) kindEl.textContent = model.kind;
    if (summaryEl) summaryEl.textContent = model.summary;
    if (statsEl) {
      statsEl.innerHTML = `
        <div><span>DIAMETER</span><strong>${model.diameter}</strong></div>
        <div><span>AXIAL TILT</span><strong>${model.tilt}°</strong></div>
        <div><span>TEMPERATURE</span><strong>${model.temp}</strong></div>
        <div><span>MOONS</span><strong>${model.moons}</strong></div>`;
    }

    pillsEl.querySelectorAll("[data-globe-id]").forEach((btn) => {
      const active = btn.dataset.globeId === model.id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (useThree && mesh && pivot) {
      const fallback = makeProceduralTexture(model);
      const spec = REAL_GLOBE_MAPS[model.id];
      mesh.material.map = fallback.map;
      mesh.material.bumpMap = fallback.bumpMap;
      mesh.material.bumpScale = spec ? spec.bumpScale : (model.bands ? 0.012 : 0.04);
      mesh.material.needsUpdate = true;
      if (spec && textureLoader) {
        getRealTex(spec.map, true, (realMap) => {
          if (current.id !== model.id) return;
          mesh.material.map = realMap;
          mesh.material.needsUpdate = true;
        });
        if (spec.bump) {
          getRealTex(spec.bump, false, (realBump) => {
            if (current.id !== model.id) return;
            mesh.material.bumpMap = realBump;
            mesh.material.bumpScale = spec.bumpScale;
            mesh.material.needsUpdate = true;
          });
        } else {
          mesh.material.bumpMap = null;
        }
      }
      pivot.rotation.z = THREE.MathUtils.degToRad(model.tilt);
      if (cloudMesh) cloudMesh.visible = model.id === "earth";
      if (atmoMesh) {
        const atmoColor = spec ? spec.atmo : (model.id === "proxima" ? "#f87171" : null);
        const hasAtmo = Boolean(atmoColor);
        atmoMesh.visible = hasAtmo;
        if (hasAtmo) {
          atmoMesh.material.uniforms.uColor.value.set(atmoColor);
          atmoMesh.material.uniforms.uStrength.value = spec ? spec.atmoStrength : 0.52;
        }
      }
      if (ringMesh) {
        ringMesh.visible = Boolean(model.ring);
        ringMesh.scale.setScalar(model.thinRing ? 0.88 : 1);
        ringMesh.material.map = makeRingTexture(Boolean(model.thinRing));
        ringMesh.material.needsUpdate = true;
        if (model.id === "saturn" && textureLoader) {
          getRealTex("assets/textures/saturn_ring_alpha.png", true, (ringTex) => {
            if (current.id !== "saturn") return;
            ringTex.wrapS = THREE.ClampToEdgeWrapping;
            ringTex.wrapT = THREE.RepeatWrapping;
            ringMesh.material.map = ringTex;
            ringMesh.material.needsUpdate = true;
          });
        }
      }
    }
  }

  pillsEl.innerHTML = GLOBE_MODELS.map((m) => `
    <button class="filter-pill ${m.id === current.id ? "is-active" : ""}" type="button" data-globe-id="${m.id}" aria-pressed="${m.id === current.id}">${m.name}</button>
  `).join("");

  pillsEl.querySelectorAll("[data-globe-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const found = GLOBE_MODELS.find((m) => m.id === btn.dataset.globeId);
      if (found) updateUI(found);
    });
  });

  try {
    THREE = await import("https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js");
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(canvas.clientWidth || 480, canvas.clientHeight || 320, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    textureLoader = new THREE.TextureLoader();

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, (canvas.clientWidth || 480) / (canvas.clientHeight || 320), 0.1, 100);
    camera.position.set(0, 0.25, 4.3);

    scene.add(new THREE.AmbientLight(0x222222, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 3.1);
    sun.position.set(4.5, 2.2, 3.4);
    scene.add(sun);

    pivot = new THREE.Group();
    scene.add(pivot);

    const sphereGeo = new THREE.SphereGeometry(1.18, 64, 64);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.0 });
    mesh = new THREE.Mesh(sphereGeo, mat);
    pivot.add(mesh);

    const cloudMat = new THREE.MeshStandardMaterial({
      transparent: true,
      opacity: 0.9,
      roughness: 0.88,
      metalness: 0,
      depthWrite: false
    });
    cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(1.18 * 1.01, 64, 64), cloudMat);
    getRealTex("assets/textures/earth_clouds.png", true, (cloudTex) => {
      cloudMat.map = cloudTex;
      cloudMat.needsUpdate = true;
    });
    pivot.add(cloudMesh);

    atmoMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.18 * 1.045, 64, 64),
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color("#4da6ff") }, uStrength: { value: 0.92 } },
        vertexShader: `
          varying vec3 vN; varying vec3 vW;
          void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }
        `,
        fragmentShader: `
          uniform vec3 uColor; uniform float uStrength; varying vec3 vN; varying vec3 vW;
          void main() {
            vec3 v = normalize(cameraPosition - vW);
            vec3 l = normalize(vec3(4.5, 2.2, 3.4));
            float rim = smoothstep(0.0, 0.36, -dot(vN, v));
            float day = smoothstep(-0.24, 0.45, dot(vN, l));
            gl_FragColor = vec4(uColor * (0.95 + 0.35 * day), pow(rim, 1.85) * uStrength * mix(0.12, 1.1, day));
          }
        `,
        side: THREE.BackSide,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    pivot.add(atmoMesh);

    const ringGeo = new THREE.RingGeometry(1.48, 2.38, 128, 4);
    const rPos = ringGeo.getAttribute("position");
    const rUv = ringGeo.getAttribute("uv");
    for (let i = 0; i < rPos.count; i++) {
      const r = Math.hypot(rPos.getX(i), rPos.getY(i));
      rUv.setXY(i, p3dClamp01((r - 1.48) / (2.38 - 1.48)), 0.5);
    }
    rUv.needsUpdate = true;
    const ringMat = new THREE.MeshStandardMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.01,
      roughness: 0.85,
      depthWrite: false
    });
    ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.visible = false;
    pivot.add(ringMesh);

    useThree = true;
    window.addEventListener("resize", () => {
      const w = canvas.clientWidth || 480;
      const h = canvas.clientHeight || 320;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
  } catch {
    useThree = false;
  }

  updateUI(current);

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    rotY += (e.clientX - lastX) * 0.01;
    rotX = Math.max(-0.9, Math.min(0.9, rotX + (e.clientY - lastY) * 0.008));
    lastX = e.clientX;
    lastY = e.clientY;
  });
  window.addEventListener("pointerup", () => {
    dragging = false;
  });

  const ctx2d = !useThree ? canvas.getContext("2d") : null;
  function animate() {
    if (!dragging) rotY += 0.0055;
    if (useThree && renderer) {
      mesh.rotation.y = rotY;
      if (cloudMesh && cloudMesh.visible) cloudMesh.rotation.y = rotY * 1.18;
      pivot.rotation.x = rotX;
      renderer.render(scene, camera);
    } else if (ctx2d) {
      const w = canvas.width = canvas.clientWidth || 480;
      const h = canvas.height = canvas.clientHeight || 320;
      ctx2d.clearRect(0, 0, w, h);
      const r = Math.min(w, h) * 0.34;
      const cx = w / 2;
      const cy = h / 2;
      const g = ctx2d.createRadialGradient(cx - r * 0.35, cy - r * 0.3, r * 0.1, cx, cy, r);
      g.addColorStop(0, current.c1);
      g.addColorStop(0.65, current.c2);
      g.addColorStop(1, "#040712");
      ctx2d.fillStyle = g;
      ctx2d.beginPath();
      ctx2d.arc(cx, cy, r, 0, Math.PI * 2);
      ctx2d.fill();
      if (current.ring) {
        ctx2d.strokeStyle = "rgba(230, 211, 163, 0.75)";
        ctx2d.lineWidth = 10;
        ctx2d.beginPath();
        ctx2d.ellipse(cx, cy, r * 1.75, r * 0.45, -0.25, 0, Math.PI * 2);
        ctx2d.stroke();
      }
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

if (document.documentElement.classList.contains("ssc-time-arriving")) {
  requestAnimationFrame(() => initPlanet3DStudio());
} else {
  initPlanet3DStudio();
}
