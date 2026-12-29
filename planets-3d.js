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
  let useThree = false;

  function makeProceduralTexture(model) {
    const texCanvas = document.createElement("canvas");
    texCanvas.width = 512;
    texCanvas.height = 256;
    const tctx = texCanvas.getContext("2d");

    const grad = tctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, model.c2);
    grad.addColorStop(0.5, model.c1);
    grad.addColorStop(1, model.c3);
    tctx.fillStyle = grad;
    tctx.fillRect(0, 0, 512, 256);

    if (model.bands) {
      for (let i = 0; i < 24; i++) {
        tctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.16)" : "rgba(15,23,42,0.18)";
        tctx.fillRect(0, (i * 256) / 24, 512, 6 + (i % 3) * 3);
      }
      if (model.storm) {
        tctx.fillStyle = "rgba(220, 75, 50, 0.85)";
        tctx.beginPath();
        tctx.ellipse(310, 154, 34, 18, 0, 0, Math.PI * 2);
        tctx.fill();
      }
    } else {
      for (let i = 0; i < 36; i++) {
        const x = ((i * 97) % 480) + 16;
        const y = ((i * 53) % 190) + 32;
        const rx = 18 + (i % 5) * 14;
        const ry = 10 + (i % 4) * 9;
        tctx.fillStyle = model.id === "earth" ? "rgba(52, 211, 153, 0.55)" : "rgba(255, 255, 255, 0.14)";
        tctx.beginPath();
        tctx.ellipse(x, y, rx, ry, i * 0.4, 0, Math.PI * 2);
        tctx.fill();
      }
    }

    if (model.craters) {
      for (let i = 0; i < 42; i++) {
        const x = (i * 79) % 500;
        const y = 24 + ((i * 47) % 208);
        const r = 4 + (i % 6) * 2.5;
        tctx.strokeStyle = "rgba(0, 0, 0, 0.32)";
        tctx.lineWidth = 2;
        tctx.beginPath();
        tctx.arc(x, y, r, 0, Math.PI * 2);
        tctx.stroke();
      }
    }

    if (model.iceCaps || model.id === "earth") {
      tctx.fillStyle = "rgba(241, 245, 249, 0.82)";
      tctx.fillRect(0, 0, 512, 16);
      tctx.fillRect(0, 240, 512, 16);
    }

    return texCanvas;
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
      const tex = new THREE.CanvasTexture(makeProceduralTexture(model));
      tex.colorSpace = THREE.SRGBColorSpace;
      mesh.material.map = tex;
      mesh.material.needsUpdate = true;
      pivot.rotation.z = THREE.MathUtils.degToRad(model.tilt);
      if (ringMesh) {
        ringMesh.visible = Boolean(model.ring);
        ringMesh.scale.setScalar(model.thinRing ? 0.88 : 1);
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

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, (canvas.clientWidth || 480) / (canvas.clientHeight || 320), 0.1, 100);
    camera.position.set(0, 0.25, 4.3);

    scene.add(new THREE.AmbientLight(0x6b82b8, 0.8));
    const sun = new THREE.DirectionalLight(0xfff5e4, 2.5);
    sun.position.set(4, 2.5, 4);
    scene.add(sun);

    pivot = new THREE.Group();
    scene.add(pivot);

    const sphereGeo = new THREE.SphereGeometry(1.18, 48, 36);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0.06 });
    mesh = new THREE.Mesh(sphereGeo, mat);
    pivot.add(mesh);

    const ringGeo = new THREE.RingGeometry(1.48, 2.25, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xe6d3a3, side: THREE.DoubleSide, transparent: true, opacity: 0.72 });
    ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.2;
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
