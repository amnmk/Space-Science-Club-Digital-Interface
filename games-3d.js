import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js";

(() => {
  let renderer = null;
  let scene = null;
  let camera = null;
  let canvasEl = null;
  let activeMode = null;
  let phase = "menu"; // menu | playing | ending | summary
  let endingTimer = 0;
  let endingPayload = null;
  let running = false;
  let rafId = 0;
  let lastTime = performance.now();
  let callbacks = {
    onHud: () => {},
    onBest: () => {},
    getBest: () => 0,
    onSummary: () => {}
  };

  const input = { left: false, right: false, up: false, down: false, action: false };
  let dockingGroup = null;
  let canyonGroup = null;
  let starField = null;
  let resizeBound = null;

  function makeEarthTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d");
    const ocean = g.createLinearGradient(0, 0, 0, 256);
    ocean.addColorStop(0, "#1d4c85");
    ocean.addColorStop(0.5, "#0d3b6e");
    ocean.addColorStop(1, "#194375");
    g.fillStyle = ocean;
    g.fillRect(0, 0, 512, 256);

    g.fillStyle = "#2d6a4f";
    const blobs = [
      [110, 92, 46, 26], [148, 128, 30, 38], [265, 86, 44, 24],
      [278, 134, 34, 42], [356, 98, 56, 28], [408, 162, 28, 20]
    ];
    blobs.forEach(([x, y, rx, ry]) => {
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0.25, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#52796f";
      g.beginPath();
      g.ellipse(x - rx * 0.22, y - ry * 0.12, rx * 0.52, ry * 0.44, -0.2, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#2d6a4f";
    });

    g.fillStyle = "rgba(228, 240, 255, 0.85)";
    g.fillRect(0, 0, 512, 18);
    g.fillRect(0, 238, 512, 18);

    g.fillStyle = "rgba(255, 255, 255, 0.24)";
    for (let i = 0; i < 42; i += 1) {
      g.beginPath();
      g.ellipse((i * 73) % 512, 28 + (i * 37) % 200, 18 + (i % 5) * 9, 4 + (i % 3) * 3, 0.1, 0, Math.PI * 2);
      g.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeHullTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#cbd5e1";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#64748b";
    g.lineWidth = 2;
    for (let y = 0; y <= 256; y += 32) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
    }
    for (let x = 0; x <= 256; x += 42) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
    }
    g.fillStyle = "#94a3b8";
    for (let i = 0; i < 24; i += 1) {
      g.fillRect((i * 37) % 240, (i * 61) % 240, 16, 12);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeSolarTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = "#0b2457";
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = "#38bdf8";
    g.lineWidth = 1.5;
    for (let x = 0; x <= 256; x += 16) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke();
    }
    for (let y = 0; y <= 128; y += 16) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeRockGeometry(radius, seed) {
    const geo = new THREE.IcosahedronGeometry(radius, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const n = Math.sin(vx * 3.1 + seed) * Math.cos(vy * 2.7 - seed * 0.7) * Math.sin(vz * 3.4 + seed * 1.3);
      const s = 0.78 + Math.abs(n) * 0.42;
      pos.setXYZ(i, vx * s, vy * s, vz * s);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function ensureRenderer(canvas) {
    if (renderer && canvasEl === canvas) return true;
    canvasEl = canvas;
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement("canvas").getContext("webgl2");
        if (!gl) return true;
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: !isSoftwareGl, powerPreference: "high-performance" });
    } catch {
      return false;
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    scene = new THREE.Scene();
    scene.background = new THREE.Color("#03060f");
    scene.fog = new THREE.FogExp2("#040814", 0.0085);

    camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.1, 450);

    const hemi = new THREE.HemisphereLight("#b8d4ff", "#0c152b", 1.05);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight("#fff6e8", 2.65);
    sun.position.set(24, 18, 22);
    scene.add(sun);

    const rim = new THREE.DirectionalLight("#38bdf8", 1.15);
    rim.position.set(-20, -10, -18);
    scene.add(rim);

    const starCount = 1100;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      const r = 140 + Math.random() * 170;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi);
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      const tint = Math.random();
      starColors[i * 3] = tint < 0.3 ? 0.72 : 1;
      starColors[i * 3 + 1] = tint < 0.3 ? 0.88 : tint < 0.7 ? 0.95 : 0.84;
      starColors[i * 3 + 2] = tint > 0.7 ? 0.72 : 1;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    starField = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ size: 1.25, vertexColors: true, transparent: true, opacity: 0.9, sizeAttenuation: true })
    );
    scene.add(starField);

    buildDockingScene();
    buildCanyonScene();

    resizeBound = () => resize();
    window.addEventListener("resize", resizeBound);
    resize();
    return true;
  }

  function resize() {
    if (!renderer || !camera || !canvasEl) return;
    const w = Math.max(1, canvasEl.clientWidth || canvasEl.parentElement?.clientWidth || 800);
    const h = Math.max(1, canvasEl.clientHeight || canvasEl.parentElement?.clientHeight || 460);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  /* ==================== GAME 05: 3D ORBITAL DOCKING (3RD PERSON) ==================== */
  const TARGET_IDS = ["iss", "sputnik", "gateway", "jwst"];
  const CRAFT_IDS = ["dragon", "soyuz", "apollo"];
  const TARGET_LABELS = {
    iss: "ISS Station",
    sputnik: "Sputnik-1 Probe",
    gateway: "Lunar Gateway",
    jwst: "JWST Observatory"
  };
  const CRAFT_LABELS = {
    dragon: "Crew Dragon",
    soyuz: "Soyuz Orbital",
    apollo: "Apollo CSM"
  };

  let sharedHullTex = null;
  let sharedSolarTex = null;

  function disposeGroupChildren(group) {
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse?.((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose?.());
        }
      });
    }
  }

  const docking = {
    x: 0, y: 0, z: 26,
    vx: 0, vy: 0, vz: -1.1,
    fuel: 100, score: 0, level: 1,
    outcome: null, // "win" | "loss"
    targetId: "iss",
    craftId: "dragon",
    earth: null,
    targetGroup: null,
    playerGroup: null,
    dish: null,
    beaconMesh: null,
    ledRing: null,
    pulseRing: null,
    guideLine: null,
    noseLaser: null,
    plumes: { main: null, left: null, right: null, up: null, down: null },
    camX: 0, camY: 2.2, camZ: 33,
    driftX: 0,
    driftY: 0,
    leds: [],
    bursts: []
  };

  function addStandardDockingCollar(group, hullMat, darkMetal, zCollar = 1.0) {
    const adapter = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.82, 1.2, 24), darkMetal);
    adapter.rotation.x = Math.PI / 2;
    adapter.position.z = zCollar - 0.6;
    group.add(adapter);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.15, 12, 32), hullMat);
    collar.position.z = zCollar;
    group.add(collar);

    const hatch = new THREE.Mesh(
      new THREE.CircleGeometry(1.16, 24),
      new THREE.MeshStandardMaterial({ color: "#0b1120", metalness: 0.88, roughness: 0.36 })
    );
    hatch.position.z = zCollar - 0.02;
    group.add(hatch);

    docking.leds = [];
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 10),
        new THREE.MeshBasicMaterial({ color: "#34d399" })
      );
      led.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, zCollar + 0.1);
      group.add(led);
      docking.leds.push(led);
    }

    docking.ledRing = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.54, 28),
      new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.78, side: THREE.DoubleSide })
    );
    docking.ledRing.position.z = zCollar + 0.06;
    group.add(docking.ledRing);

    docking.pulseRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.48, 0.08, 10, 36),
      new THREE.MeshBasicMaterial({ color: "#34d399", transparent: true, opacity: 0 })
    );
    docking.pulseRing.position.z = zCollar + 0.14;
    group.add(docking.pulseRing);

    // Subtle holographic corridor rings
    for (let g = 0; g < 4; g += 1) {
      const guide = new THREE.Mesh(
        new THREE.RingGeometry(1.06 + g * 0.24, 1.13 + g * 0.24, 24),
        new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.2 - g * 0.035, side: THREE.DoubleSide })
      );
      guide.position.z = zCollar + 3.4 + g * 4.6;
      group.add(guide);
    }
  }

  function rebuildDockingTarget(targetId) {
    if (!docking.targetGroup) return;
    docking.targetId = TARGET_IDS.includes(targetId) ? targetId : "iss";
    disposeGroupChildren(docking.targetGroup);
    docking.dish = null;
    docking.beaconMesh = null;

    if (!sharedHullTex) sharedHullTex = makeHullTexture();
    if (!sharedSolarTex) sharedSolarTex = makeSolarTexture();

    const target = docking.targetGroup;
    const hullMat = new THREE.MeshStandardMaterial({ map: sharedHullTex, metalness: 0.65, roughness: 0.34 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.32, roughness: 0.42 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: "#283548", metalness: 0.82, roughness: 0.28 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: "#e6edf6", metalness: 0.94, roughness: 0.14 });
    const goldMat = new THREE.MeshStandardMaterial({ color: "#efc050", metalness: 0.9, roughness: 0.18 });
    const solarMat = new THREE.MeshStandardMaterial({
      map: sharedSolarTex,
      metalness: 0.45,
      roughness: 0.24,
      emissive: "#082f49",
      emissiveIntensity: 0.35
    });

    if (docking.targetId === "sputnik") {
      // Iconic Sputnik-1 polished mirror sphere + equatorial rivets + 4 swept whip antennas + forward capture ring
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(2.25, 36, 28), chromeMat);
      sphere.position.z = -2.25;
      target.add(sphere);

      const seamBand = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.11, 10, 36), darkMetal);
      seamBand.position.z = -2.25;
      target.add(seamBand);

      const aftDome = new THREE.Mesh(new THREE.SphereGeometry(1.75, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.5), hullMat);
      aftDome.rotation.x = -Math.PI / 2;
      aftDome.position.z = -2.9;
      target.add(aftDome);

      // Equatorial collar mounts + 4 long swept-back whip antennas
      const antGeo = new THREE.CylinderGeometry(0.03, 0.08, 9.2, 8);
      for (let i = 0; i < 4; i += 1) {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const mount = new THREE.Group();
        mount.position.set(Math.cos(angle) * 2.05, Math.sin(angle) * 2.05, -2.55);
        mount.rotation.z = angle - Math.PI / 2;

        const lug = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.42), darkMetal);
        mount.add(lug);

        const whip = new THREE.Mesh(antGeo, chromeMat);
        whip.rotation.x = -Math.PI * 0.34;
        whip.position.set(0, 1.9, -4.1);
        mount.add(whip);

        const tip = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          new THREE.MeshBasicMaterial({ color: "#fbbf24" })
        );
        tip.position.set(0, 3.85, -7.8);
        mount.add(tip);
        target.add(mount);
      }

      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 12, 12),
        new THREE.MeshBasicMaterial({ color: "#fbbf24" })
      );
      beacon.position.set(0, 2.32, -2.25);
      target.add(beacon);
      docking.beaconMesh = beacon;

      addStandardDockingCollar(target, chromeMat, darkMetal, 1.0);
    } else if (docking.targetId === "gateway") {
      // Lunar Gateway: axial HALO + PPE + cross habitation modules + hexagonal radiator + twin double solar arrays
      const coreHull = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 5.8, 24), whiteMat);
      coreHull.rotation.x = Math.PI / 2;
      coreHull.position.z = -3.1;
      target.add(coreHull);

      const ppeBus = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.65, 2.1, 8), goldMat);
      ppeBus.rotation.x = Math.PI / 2;
      ppeBus.position.z = -6.8;
      target.add(ppeBus);

      const crossHab = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 6.2, 20), hullMat);
      crossHab.rotation.z = Math.PI / 2;
      crossHab.position.z = -2.4;
      target.add(crossHab);

      const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.9, 1.4, 12), darkMetal);
      cupola.position.set(0, 2.2, -2.4);
      target.add(cupola);

      const wingGeo = new THREE.BoxGeometry(7.2, 0.08, 1.6);
      [-5.6, 5.6].forEach((wx) => {
        const wingTop = new THREE.Mesh(wingGeo, solarMat);
        wingTop.position.set(wx, 0.75, -6.5);
        const wingBot = new THREE.Mesh(wingGeo, solarMat);
        wingBot.position.set(wx, -0.75, -6.5);
        target.add(wingTop, wingBot);
      });

      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.82, 0.36, 16, 1, true), goldMat);
      dish.position.set(0, -2.25, -4.6);
      dish.rotation.x = Math.PI * 0.65;
      target.add(dish);
      docking.dish = dish;

      addStandardDockingCollar(target, whiteMat, darkMetal, 1.0);
    } else if (docking.targetId === "jwst") {
      // James Webb Space Telescope: elevated 7-gold hex primary mirror + 5-layer silver sunshield + aft servicing port
      const mirrorCenterZ = -5.4;
      const mirrorHub = new THREE.Group();
      mirrorHub.position.set(0, 2.35, mirrorCenterZ);
      mirrorHub.rotation.x = -0.22;

      const hexGeo = new THREE.CylinderGeometry(0.84, 0.84, 0.24, 6);
      const hexOffsets = [[0, 0]];
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        hexOffsets.push([Math.cos(a) * 1.52, Math.sin(a) * 1.52]);
      }
      hexOffsets.forEach(([hx, hy]) => {
        const seg = new THREE.Mesh(hexGeo, goldMat);
        seg.rotation.x = Math.PI / 2;
        seg.rotation.z = Math.PI / 6;
        seg.position.set(hx, hy, 0);
        mirrorHub.add(seg);
      });

      const backPlane = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.55, 0.34, 6), darkMetal);
      backPlane.rotation.x = Math.PI / 2;
      backPlane.position.z = 0.34;
      mirrorHub.add(backPlane);

      const secMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.24, 16), goldMat);
      secMirror.rotation.x = Math.PI / 2;
      secMirror.position.set(0, 0, -3.5);
      mirrorHub.add(secMirror);

      const strutGeo = new THREE.CylinderGeometry(0.045, 0.045, 3.9, 6);
      [[-1.35, -0.8], [1.35, -0.8], [0, 1.85]].forEach(([sx, sy]) => {
        const strut = new THREE.Mesh(strutGeo, darkMetal);
        strut.position.set(sx * 0.5, sy * 0.5, -1.75);
        strut.lookAt(0, 0, -3.5);
        strut.rotateX(Math.PI / 2);
        mirrorHub.add(strut);
      });
      target.add(mirrorHub);

      // 5-layer diamond sunshield flaring beneath mirror hub
      const kiteShape = new THREE.Shape();
      kiteShape.moveTo(0, 4.6);
      kiteShape.lineTo(4.0, 0);
      kiteShape.lineTo(0, -6.0);
      kiteShape.lineTo(-4.0, 0);
      kiteShape.closePath();
      const shieldGeo = new THREE.ExtrudeGeometry(kiteShape, { depth: 0.05, bevelEnabled: false });
      for (let l = 0; l < 5; l += 1) {
        const layerMat = l === 4 ? goldMat : chromeMat;
        const shield = new THREE.Mesh(shieldGeo, layerMat);
        shield.rotation.x = Math.PI / 2 - 0.14;
        shield.scale.setScalar(1 - l * 0.045);
        shield.position.set(0, -0.95 - l * 0.18, -4.4);
        target.add(shield);
      }

      // Aft spacecraft servicing bus + collar facing +Z
      const aftBus = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 2.2), darkMetal);
      aftBus.position.set(0, -0.2, -1.3);
      target.add(aftBus);

      addStandardDockingCollar(target, goldMat, darkMetal, 1.0);
    } else {
      // ISS Orbital Station: Harmony lab + Cupola + gold Zvezda node + long truss with 4 large cobalt solar wings
      const body = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.15, 6.4, 24), hullMat);
      body.rotation.x = Math.PI / 2;
      body.position.z = -3.4;
      target.add(body);

      const aftLab = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 4.2, 24), whiteMat);
      aftLab.rotation.x = Math.PI / 2;
      aftLab.position.z = -8.2;
      target.add(aftLab);

      const foilBand = new THREE.Mesh(new THREE.CylinderGeometry(2.12, 2.12, 1.25, 24), goldMat);
      foilBand.rotation.x = Math.PI / 2;
      foilBand.position.z = -2.3;
      target.add(foilBand);

      // Transverse cross modules (Columbus / Kibo)
      const sideLab = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 7.6, 20), whiteMat);
      sideLab.rotation.z = Math.PI / 2;
      sideLab.position.z = -1.6;
      target.add(sideLab);

      // Main Truss + 4 double-winged solar arrays
      const truss = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.34, 0.42), darkMetal);
      truss.position.z = -5.0;
      target.add(truss);

      const wingGeo = new THREE.BoxGeometry(3.2, 0.08, 6.6);
      [-8.2, -5.0, 5.0, 8.2].forEach((wx) => {
        const wing = new THREE.Mesh(wingGeo, solarMat);
        wing.position.set(wx, 0, -5.0);
        wing.rotation.x = 0.25;
        target.add(wing);
      });

      const cupola = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 10), darkMetal);
      cupola.position.set(0, -2.05, -2.2);
      target.add(cupola);

      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.38, 16, 1, true), hullMat);
      dish.position.set(0, 2.45, -3.4);
      dish.rotation.x = -Math.PI * 0.65;
      target.add(dish);
      docking.dish = dish;

      addStandardDockingCollar(target, hullMat, darkMetal, 1.0);
    }
  }

  function rebuildPlayerCraft(craftId) {
    if (!docking.playerGroup) return;
    docking.craftId = CRAFT_IDS.includes(craftId) ? craftId : "dragon";
    disposeGroupChildren(docking.playerGroup);

    const craft = docking.playerGroup;
    const whiteMat = new THREE.MeshStandardMaterial({ color: "#eef2f8", metalness: 0.35, roughness: 0.28 });
    const darkMat = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.72, roughness: 0.34 });
    const silverMat = new THREE.MeshStandardMaterial({ color: "#d4dce8", metalness: 0.9, roughness: 0.18 });
    const goldMat = new THREE.MeshStandardMaterial({ color: "#e8b94f", metalness: 0.85, roughness: 0.22 });
    const greenMat = new THREE.MeshStandardMaterial({ color: "#3d5347", metalness: 0.38, roughness: 0.48 });
    const glassMat = new THREE.MeshStandardMaterial({ color: "#0284c7", emissive: "#0369a1", emissiveIntensity: 0.55, metalness: 0.9, roughness: 0.1 });
    if (!sharedSolarTex) sharedSolarTex = makeSolarTexture();
    const solarMat = new THREE.MeshStandardMaterial({ map: sharedSolarTex, metalness: 0.45, roughness: 0.25, emissive: "#0c4a6e", emissiveIntensity: 0.28 });

    if (docking.craftId === "soyuz") {
      // Soyuz: forward white spherical orbital module + bell descent module + olive service bus + twin blue wings
      const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.52, 10), silverMat);
      probe.rotation.x = Math.PI / 2;
      probe.position.z = -1.35;
      craft.add(probe);

      const orbMod = new THREE.Mesh(new THREE.SphereGeometry(0.54, 22, 18), whiteMat);
      orbMod.position.z = -0.68;
      craft.add(orbMod);

      const descentMod = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.62, 22), darkMat);
      descentMod.rotation.x = Math.PI / 2;
      descentMod.position.z = 0.0;
      craft.add(descentMod);

      const serviceMod = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 1.05, 22), greenMat);
      serviceMod.rotation.x = Math.PI / 2;
      serviceMod.position.z = 0.82;
      craft.add(serviceMod);

      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 16, 1, true), darkMat);
      bell.rotation.x = Math.PI / 2;
      bell.position.z = 1.48;
      craft.add(bell);

      const wingGeo = new THREE.BoxGeometry(1.55, 0.05, 0.52);
      const wingL = new THREE.Mesh(wingGeo, solarMat);
      wingL.position.set(-1.32, 0, 0.8);
      const wingR = new THREE.Mesh(wingGeo, solarMat);
      wingR.position.set(1.32, 0, 0.8);
      craft.add(wingL, wingR);
    } else if (docking.craftId === "apollo") {
      // Apollo CSM: conical command capsule + probe spike + ribbed silver service cylinder + large SPS engine bell
      const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.58, 10), silverMat);
      spike.rotation.x = Math.PI / 2;
      spike.position.z = -1.42;
      craft.add(spike);

      const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.72, 0.94, 24), silverMat);
      cm.rotation.x = Math.PI / 2;
      cm.position.z = -0.68;
      craft.add(cm);

      const windowBand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.25), glassMat);
      windowBand.position.set(0, 0.42, -0.58);
      craft.add(windowBand);

      const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 1.45, 24), silverMat);
      sm.rotation.x = Math.PI / 2;
      sm.position.z = 0.5;
      craft.add(sm);

      const rcsRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.06, 8, 24), darkMat);
      rcsRing.position.z = 0.02;
      craft.add(rcsRing);

      const spsBell = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.62, 18, 1, true), darkMat);
      spsBell.rotation.x = Math.PI / 2;
      spsBell.position.z = 1.48;
      craft.add(spsBell);
    } else {
      // Crew Dragon: sleek white capsule + visor windows + nose docking ring + dark trunk + winglets
      const noseRing = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 8, 20), goldMat);
      noseRing.position.z = -1.25;
      craft.add(noseRing);

      const capsule = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.7, 1.32, 24), whiteMat);
      capsule.rotation.x = Math.PI / 2;
      capsule.position.z = -0.56;
      craft.add(capsule);

      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.42), glassMat);
      visor.position.set(0, 0.42, -0.62);
      craft.add(visor);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.74, 1.12, 24), darkMat);
      trunk.rotation.x = Math.PI / 2;
      trunk.position.z = 0.66;
      craft.add(trunk);

      const finGeo = new THREE.BoxGeometry(0.42, 0.06, 0.85);
      const finL = new THREE.Mesh(finGeo, whiteMat);
      finL.position.set(-0.88, -0.1, 0.72);
      finL.rotation.z = 0.3;
      const finR = new THREE.Mesh(finGeo, whiteMat);
      finR.position.set(0.88, -0.1, 0.72);
      finR.rotation.z = -0.3;
      craft.add(finL, finR);
    }

    // 3D Thruster Plumes attached to rocket hull (pointing outward opposite thrust vector)
    const mainMat = new THREE.MeshBasicMaterial({ color: "#bae6fd", transparent: true, opacity: 0 });
    const plumeMain = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.5, 10), mainMat);
    plumeMain.rotation.x = Math.PI / 2;
    plumeMain.position.set(0, 0, 2.05);
    craft.add(plumeMain);

    const rcsGeo = new THREE.ConeGeometry(0.11, 0.65, 8);
    const makeRcs = (px, py, pz, rx, ry, rz) => {
      const m = new THREE.Mesh(rcsGeo, new THREE.MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0 }));
      m.position.set(px, py, pz);
      m.rotation.set(rx, ry, rz);
      craft.add(m);
      return m;
    };
    docking.plumes = {
      main: plumeMain,
      left: makeRcs(0.95, 0, -0.25, 0, 0, -Math.PI / 2),
      right: makeRcs(-0.95, 0, -0.25, 0, 0, Math.PI / 2),
      up: makeRcs(0, -0.85, -0.25, Math.PI, 0, 0),
      down: makeRcs(0, 0.85, -0.25, 0, 0, 0)
    };

    const noseGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, -1.45),
      new THREE.Vector3(0, 0, -14)
    ]);
    docking.noseLaser = new THREE.Line(
      noseGeo,
      new THREE.LineBasicMaterial({ color: "#e8b94f", transparent: true, opacity: 0.35 })
    );
    craft.add(docking.noseLaser);
  }

  function buildDockingScene() {
    dockingGroup = new THREE.Group();
    dockingGroup.visible = false;

    const earthGeo = new THREE.SphereGeometry(48, 48, 36);
    const earthMat = new THREE.MeshStandardMaterial({
      map: makeEarthTexture(),
      roughness: 0.78,
      metalness: 0.08
    });
    docking.earth = new THREE.Mesh(earthGeo, earthMat);
    docking.earth.position.set(16, -56, -24);
    dockingGroup.add(docking.earth);

    const atmoGeo = new THREE.SphereGeometry(49.8, 36, 28);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: "#38bdf8",
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide
    });
    const atmo = new THREE.Mesh(atmoGeo, atmoMat);
    atmo.position.copy(docking.earth.position);
    dockingGroup.add(atmo);

    docking.targetGroup = new THREE.Group();
    dockingGroup.add(docking.targetGroup);
    rebuildDockingTarget(docking.targetId);

    // Subtle target axis centerline beam from docking port toward player approach
    const guideGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 1.15),
      new THREE.Vector3(0, 0, 34)
    ]);
    docking.guideLine = new THREE.Line(
      guideGeo,
      new THREE.LineBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.24 })
    );
    dockingGroup.add(docking.guideLine);

    docking.playerGroup = new THREE.Group();
    dockingGroup.add(docking.playerGroup);
    rebuildPlayerCraft(docking.craftId);

    scene.add(dockingGroup);
  }

  function clearDockingBursts() {
    docking.bursts.forEach((b) => dockingGroup.remove(b.mesh));
    docking.bursts = [];
  }

  function spawnDockingBurst(pos, color, count = 18) {
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i += 1) {
      const bit = new THREE.Mesh(new THREE.OctahedronGeometry(0.14 + Math.random() * 0.14), mat);
      bit.position.copy(pos);
      dockingGroup.add(bit);
      const a = Math.random() * Math.PI * 2;
      const spd = 2.2 + Math.random() * 4.5;
      docking.bursts.push({
        mesh: bit,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        vz: (Math.random() - 0.3) * 3.5,
        life: 1.1 + Math.random() * 0.4
      });
    }
  }

  function resetDocking(keepScore = false) {
    clearDockingBursts();
    if (!keepScore) {
      docking.score = 0;
      docking.level = 1;
    } else {
      const nextTargetIdx = (docking.level - 1) % TARGET_IDS.length;
      if (docking.targetId !== TARGET_IDS[nextTargetIdx]) {
        rebuildDockingTarget(TARGET_IDS[nextTargetIdx]);
      }
    }
    const spread = 2.3 + Math.min(3.2, docking.level * 0.5);
    docking.x = (Math.random() - 0.5) * spread * 2;
    docking.y = (Math.random() - 0.5) * spread * 1.25;
    docking.z = 26 + docking.level * 2;
    docking.vx = (Math.random() - 0.5) * 0.28;
    docking.vy = (Math.random() - 0.5) * 0.22;
    docking.vz = -1.15;
    docking.fuel = 100;
    docking.outcome = null;
    docking.driftX = (Math.random() - 0.5) * 0.1 * Math.min(3, docking.level);
    docking.driftY = (Math.random() - 0.5) * 0.08 * Math.min(3, docking.level);
    docking.camX = docking.x * 0.88;
    docking.camY = docking.y * 0.88 + 2.0;
    docking.camZ = docking.z + 7.4;

    if (docking.playerGroup) {
      docking.playerGroup.position.set(docking.x, docking.y, docking.z);
      docking.playerGroup.rotation.set(0, 0, 0);
    }
    if (docking.pulseRing) {
      docking.pulseRing.scale.setScalar(1);
      docking.pulseRing.material.opacity = 0;
    }
    camera.fov = 58;
    camera.updateProjectionMatrix();
    updateDockingHud("ALIGN & APPROACH");
  }

  function updateDockingHud(status) {
    const dist = Math.max(0, docking.z - 2.35).toFixed(1);
    const rate = Math.abs(docking.vz).toFixed(2);
    const align = Math.hypot(docking.x, docking.y).toFixed(2);
    const tName = TARGET_LABELS[docking.targetId] || "Station";
    callbacks.onHud({
      left: `SCORE: <strong>${docking.score}</strong> · FUEL: <strong>${Math.round(docking.fuel)}%</strong>`,
      mid: `${tName.toUpperCase()} · ${status} · DIST: <strong>${dist}m</strong> · ΔV: <strong>${rate}</strong> · ERR: <strong>${align}m</strong>`
    });
  }

  function finishDocking(win, reason, errVal, impactSpeed) {
    phase = "ending";
    endingTimer = 1.65;
    docking.outcome = win ? "win" : "loss";
    let bonus = 0;
    let isNewBest = false;
    const targetName = TARGET_LABELS[docking.targetId] || "Orbital Target";
    const craftName = CRAFT_LABELS[docking.craftId] || "Spacecraft";
    if (win) {
      bonus = Math.round(250 + docking.fuel * 3 + Math.max(0, 1.15 - errVal) * 180);
      docking.score += bonus;
      isNewBest = docking.score > (callbacks.getBest("docking3d") || 0);
      callbacks.onBest("docking3d", docking.score);
      window.SSCAudio?.win?.();
      spawnDockingBurst(new THREE.Vector3(0, 0, 1.2), "#34d399", 22);
      docking.leds.forEach((l) => l.material.color.set("#34d399"));
      updateDockingHud(`DOCKING LOCKED! +${bonus}`);
    } else {
      window.SSCAudio?.boom?.();
      spawnDockingBurst(new THREE.Vector3(docking.x, docking.y, docking.z - 0.8), "#f87171", 26);
      docking.leds.forEach((l) => l.material.color.set("#f87171"));
      updateDockingHud(reason);
    }

    endingPayload = {
      gameId: "docking3d",
      win,
      title: win ? `${targetName} Locked` : "Docking Aborted",
      subtitle: win
        ? `${craftName} secured hard-latch on ${targetName}.`
        : reason,
      score: docking.score,
      best: Math.max(docking.score, callbacks.getBest("docking3d") || 0),
      isNewBest,
      canNext: win,
      stats: [
        { label: "SCORE", value: String(docking.score) },
        { label: "OFFSET", value: `${errVal.toFixed(2)}m` },
        { label: "IMPACT ΔV", value: `${impactSpeed.toFixed(2)}` }
      ]
    };
  }

  function updateDocking(dt) {
    if (docking.earth) docking.earth.rotation.y += dt * 0.015;
    if (docking.dish) docking.dish.rotation.y += dt * 0.9;
    if (docking.beaconMesh) {
      const pulse = 0.85 + 0.35 * Math.sin(performance.now() * 0.008);
      docking.beaconMesh.scale.setScalar(pulse);
    }
    if (docking.targetGroup) {
      const rotSpeed = phase === "ending" && docking.outcome === "win" ? 0.015 : 0.055;
      docking.targetGroup.rotation.z += dt * rotSpeed * (docking.level % 2 === 0 ? -1 : 1);
    }

    for (let i = docking.bursts.length - 1; i >= 0; i -= 1) {
      const b = docking.bursts[i];
      b.life -= dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      b.mesh.scale.setScalar(Math.max(0.01, b.life * 0.8));
      if (b.life <= 0) {
        dockingGroup.remove(b.mesh);
        docking.bursts.splice(i, 1);
      }
    }

    const zeroPlumes = () => {
      Object.values(docking.plumes).forEach((p) => {
        if (p) p.material.opacity = 0;
      });
    };

    if (phase === "menu" || phase === "summary") {
      // Third-person showcase framing BOTH the selected player spacecraft and target architecture behind the modal
      const t = performance.now() * 0.00045;
      if (docking.playerGroup) {
        docking.playerGroup.position.set(-1.35, -0.45 + Math.sin(t * 2.1) * 0.14, 7.6);
        docking.playerGroup.rotation.set(0.04, -0.14, Math.sin(t * 1.4) * 0.06);
      }
      if (docking.guideLine) docking.guideLine.visible = true;
      if (docking.noseLaser) docking.noseLaser.visible = true;
      camera.position.set(4.6 + Math.sin(t) * 2.4, 2.3 + Math.cos(t * 0.7) * 0.6, 13.8);
      camera.lookAt(-0.3, -0.15, 0.2);
      zeroPlumes();
      return;
    }

    if (docking.guideLine) docking.guideLine.visible = true;
    if (docking.noseLaser) docking.noseLaser.visible = phase === "playing";

    if (phase === "ending") {
      endingTimer -= dt;
      const p = Math.max(0, Math.min(1, 1 - endingTimer / 1.65));
      zeroPlumes();
      if (docking.outcome === "win") {
        // Watch the player rocket smoothly glide nose-first into the docking collar from a 3/4 side chase angle
        if (docking.playerGroup) {
          docking.playerGroup.position.x += (0 - docking.playerGroup.position.x) * Math.min(1, dt * 7);
          docking.playerGroup.position.y += (0 - docking.playerGroup.position.y) * Math.min(1, dt * 7);
          docking.playerGroup.position.z += (2.18 - docking.playerGroup.position.z) * Math.min(1, dt * 4.2);
          docking.playerGroup.rotation.z *= Math.pow(0.08, dt);
          docking.playerGroup.rotation.x *= Math.pow(0.08, dt);
        }
        camera.position.x += (4.8 - camera.position.x) * Math.min(1, dt * 2.8);
        camera.position.y += (2.2 - camera.position.y) * Math.min(1, dt * 2.8);
        camera.position.z += (4.9 - camera.position.z) * Math.min(1, dt * 2.8);
        camera.lookAt(0, 0, 0.6);
        if (docking.pulseRing) {
          docking.pulseRing.scale.setScalar(1 + p * 2.8);
          docking.pulseRing.material.color.set("#34d399");
          docking.pulseRing.material.opacity = (1 - p) * 0.9;
        }
      } else {
        const shake = Math.max(0, 1 - p * 1.4) * 0.42;
        if (docking.playerGroup) {
          docking.playerGroup.position.z += dt * 3.8;
          docking.playerGroup.rotation.z += dt * 1.9;
          docking.playerGroup.rotation.x += dt * 1.1;
        }
        camera.position.x += (Math.random() - 0.5) * shake;
        camera.position.y += (Math.random() - 0.5) * shake;
        camera.lookAt(docking.x * 0.4, docking.y * 0.4, docking.z * 0.4);
        if (docking.pulseRing) {
          docking.pulseRing.scale.setScalar(1 + p * 2.4);
          docking.pulseRing.material.color.set("#f87171");
          docking.pulseRing.material.opacity = (1 - p) * 0.85;
        }
      }

      if (endingTimer <= 0) {
        phase = "summary";
        callbacks.onSummary(endingPayload);
      }
      return;
    }

    // Active third-person flight
    const latThrust = 4.0;
    const fwdThrust = 3.5;
    let thrusting = false;
    if (docking.fuel > 0) {
      if (input.left) { docking.vx -= latThrust * dt; docking.fuel -= 4.2 * dt; thrusting = true; }
      if (input.right) { docking.vx += latThrust * dt; docking.fuel -= 4.2 * dt; thrusting = true; }
      if (input.up) { docking.vy += latThrust * dt; docking.fuel -= 4.2 * dt; thrusting = true; }
      if (input.down) { docking.vy -= latThrust * dt; docking.fuel -= 4.2 * dt; thrusting = true; }
      if (input.action) { docking.vz -= fwdThrust * dt; docking.fuel -= 3.5 * dt; thrusting = true; }
    }
    docking.fuel = Math.max(0, docking.fuel);

    docking.vx += docking.driftX * dt;
    docking.vy += docking.driftY * dt;
    docking.vx *= Math.pow(0.7, dt);
    docking.vy *= Math.pow(0.7, dt);
    if (!input.action && docking.vz < -1.15) {
      docking.vz += 0.9 * dt;
    }

    docking.x += docking.vx * dt;
    docking.y += docking.vy * dt;
    docking.z += docking.vz * dt;

    if (docking.playerGroup) {
      docking.playerGroup.position.set(docking.x, docking.y, docking.z);
      docking.playerGroup.rotation.z = -docking.vx * 0.13;
      docking.playerGroup.rotation.x = docking.vy * 0.11;
    }

    // Animate 3D plumes directly on the craft
    const hasFuel = docking.fuel > 0;
    if (docking.plumes.main) {
      const firing = hasFuel && input.action;
      docking.plumes.main.material.opacity = firing ? 0.85 : 0.18;
      docking.plumes.main.scale.y = firing ? 1 + Math.random() * 0.35 : 0.35 + Math.random() * 0.1;
    }
    if (docking.plumes.left) docking.plumes.left.material.opacity = hasFuel && input.left ? 0.82 : 0;
    if (docking.plumes.right) docking.plumes.right.material.opacity = hasFuel && input.right ? 0.82 : 0;
    if (docking.plumes.up) docking.plumes.up.material.opacity = hasFuel && input.up ? 0.82 : 0;
    if (docking.plumes.down) docking.plumes.down.material.opacity = hasFuel && input.down ? 0.82 : 0;

    // Smooth 3rd-person over-shoulder chase camera
    const targetCamX = docking.x * 0.9;
    const targetCamY = docking.y * 0.9 + 1.95;
    const targetCamZ = docking.z + 7.25;
    const camLerp = 1 - Math.exp(-9.5 * dt);
    docking.camX += (targetCamX - docking.camX) * camLerp;
    docking.camY += (targetCamY - docking.camY) * camLerp;
    docking.camZ += (targetCamZ - docking.camZ) * camLerp;

    const shake = thrusting && hasFuel ? 0.012 : 0;
    camera.position.set(
      docking.camX + (Math.random() - 0.5) * shake,
      docking.camY + (Math.random() - 0.5) * shake,
      docking.camZ
    );
    camera.lookAt(docking.x * 0.42, docking.y * 0.42, Math.max(-1.5, docking.z - 14));

    const radialErr = Math.hypot(docking.x, docking.y);
    const aligned = radialErr < 1.15;
    docking.leds.forEach((led) => {
      led.material.color.set(aligned ? "#34d399" : radialErr < 2.3 ? "#fbbf24" : "#f87171");
    });
    if (docking.ledRing) {
      docking.ledRing.material.color.set(aligned ? "#34d399" : "#38bdf8");
    }
    if (docking.noseLaser) {
      docking.noseLaser.material.color.set(aligned ? "#34d399" : "#e8b94f");
      docking.noseLaser.material.opacity = aligned ? 0.72 : 0.32;
    }

    if (docking.z <= 2.35) {
      const impactSpeed = Math.abs(docking.vz);
      if (radialErr < 1.15 && impactSpeed < 3.8) {
        finishDocking(true, "Hard-latch confirmed!", radialErr, impactSpeed);
      } else {
        finishDocking(
          false,
          radialErr >= 1.15 ? "Missed the docking collar." : "Approach speed was too fast.",
          radialErr,
          impactSpeed
        );
      }
      return;
    }

    if (radialErr > 13.5) {
      finishDocking(false, "Drifted too far off the docking corridor.", radialErr, Math.abs(docking.vz));
      return;
    }

    updateDockingHud(aligned ? "ALIGNED · HOLD COURSE" : "ADJUST RCS");
  }

  /* ==================== GAME 06: 3D ASTEROID CANYON ==================== */
  const canyon = {
    ship: null,
    shipX: 0, shipY: 0,
    tiltZ: 0, tiltX: 0,
    shield: 100,
    score: 0,
    distance: 0,
    goalDistance: 1200,
    level: 1,
    speed: 38,
    fireCooldown: 0,
    outcome: null,
    asteroids: [],
    lasers: [],
    rings: [],
    particles: [],
    rockGeoCache: [],
    rockMat: null
  };

  function buildCanyonScene() {
    canyonGroup = new THREE.Group();
    canyonGroup.visible = false;

    const ship = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.72, roughness: 0.28 });
    const wingMat = new THREE.MeshStandardMaterial({ color: "#1e293b", metalness: 0.65, roughness: 0.35 });
    const glowMat = new THREE.MeshBasicMaterial({ color: "#38bdf8" });

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.7, 6), hullMat);
    nose.rotation.x = -Math.PI / 2;
    nose.position.z = -0.3;
    ship.add(nose);

    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.4, 14, 10),
      new THREE.MeshStandardMaterial({ color: "#0284c7", emissive: "#0369a1", emissiveIntensity: 0.45, metalness: 0.9, roughness: 0.1 })
    );
    canopy.scale.set(0.85, 0.55, 1.7);
    canopy.position.set(0, 0.28, -0.05);
    ship.add(canopy);

    const wings = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.12, 1.35), wingMat);
    wings.position.set(0, -0.08, 0.45);
    ship.add(wings);

    const engL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.75, 12), glowMat);
    engL.rotation.x = Math.PI / 2;
    engL.position.set(-0.78, -0.05, 1.15);
    const engR = engL.clone();
    engR.position.x = 0.78;
    ship.add(engL, engR);

    canyon.ship = ship;
    canyonGroup.add(ship);

    canyon.rockGeoCache = [
      makeRockGeometry(1.4, 1.2),
      makeRockGeometry(1.9, 3.7),
      makeRockGeometry(2.5, 6.4)
    ];
    canyon.rockMat = new THREE.MeshStandardMaterial({ color: "#7c726b", roughness: 0.9, metalness: 0.12 });

    // Canyon Trench Framing Ribs & Hyper-speed Streaks
    canyon.ribs = [];
    const ribMat = new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.7, metalness: 0.4, emissive: "#082f49", emissiveIntensity: 0.35 });
    for (let i = 0; i < 14; i += 1) {
      const z = -12 - i * 13;
      const wallL = new THREE.Mesh(new THREE.BoxGeometry(2.4, 22, 3.2), ribMat);
      wallL.position.set(-16.5, (i % 2 === 0 ? 1 : -1) * 1.2, z);
      const wallR = wallL.clone();
      wallR.position.x = 16.5;
      canyonGroup.add(wallL, wallR);
      canyon.ribs.push(wallL, wallR);
    }

    canyon.streaks = [];
    const streakMat = new THREE.MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.42 });
    for (let i = 0; i < 26; i += 1) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 4.6), streakMat);
      st.position.set((Math.random() - 0.5) * 28, (Math.random() - 0.5) * 16, -Math.random() * 140);
      canyonGroup.add(st);
      canyon.streaks.push(st);
    }

    scene.add(canyonGroup);
  }

  function spawnAsteroid(zPos) {
    const geo = canyon.rockGeoCache[Math.floor(Math.random() * canyon.rockGeoCache.length)];
    const mesh = new THREE.Mesh(geo, canyon.rockMat);
    const scale = 0.65 + Math.random() * 1.15;
    mesh.scale.setScalar(scale);
    mesh.position.set((Math.random() - 0.5) * 28, (Math.random() - 0.5) * 16, zPos);
    canyonGroup.add(mesh);
    canyon.asteroids.push({
      mesh,
      radius: 1.55 * scale,
      rx: (Math.random() - 0.5) * 2.2,
      ry: (Math.random() - 0.5) * 2.2,
      grazed: false
    });
  }

  function spawnRing(zPos) {
    const mesh = new THREE.Mesh(
      new THREE.TorusGeometry(2.2, 0.14, 10, 28),
      new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.9 })
    );
    mesh.position.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 9, zPos);
    canyonGroup.add(mesh);
    canyon.rings.push({ mesh, taken: false });
  }

  function fireLaser() {
    if (canyon.fireCooldown > 0 || phase !== "playing") return;
    canyon.fireCooldown = 0.16;
    window.SSCAudio?.laser?.();
    const mat = new THREE.MeshBasicMaterial({ color: "#67e8f9" });
    [-0.9, 0.9].forEach((offsetX) => {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 6), mat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(canyon.shipX + offsetX, canyon.shipY - 0.05, -1.6);
      canyonGroup.add(bolt);
      canyon.lasers.push({ mesh: bolt, life: 1.6 });
    });
  }

  function burstDebris(pos, color = "#fdba74", count = 8) {
    const mat = new THREE.MeshBasicMaterial({ color });
    for (let i = 0; i < count; i += 1) {
      const bit = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + Math.random() * 0.2), mat);
      bit.position.copy(pos);
      canyonGroup.add(bit);
      canyon.particles.push({
        mesh: bit,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 15,
        vz: (Math.random() - 0.5) * 18,
        life: 0.7 + Math.random() * 0.45
      });
    }
  }

  function clearCanyonEntities() {
    canyon.asteroids.forEach((a) => canyonGroup.remove(a.mesh));
    canyon.lasers.forEach((l) => canyonGroup.remove(l.mesh));
    canyon.rings.forEach((r) => canyonGroup.remove(r.mesh));
    canyon.particles.forEach((p) => canyonGroup.remove(p.mesh));
    canyon.asteroids = [];
    canyon.lasers = [];
    canyon.rings = [];
    canyon.particles = [];
  }

  function resetCanyon(keepScore = false) {
    clearCanyonEntities();
    if (!keepScore) {
      canyon.score = 0;
      canyon.level = 1;
    }
    canyon.shipX = 0;
    canyon.shipY = 0;
    canyon.tiltZ = 0;
    canyon.tiltX = 0;
    canyon.shield = 100;
    canyon.distance = 0;
    canyon.goalDistance = 1200 + (canyon.level - 1) * 400;
    canyon.speed = 38 + (canyon.level - 1) * 4;
    canyon.fireCooldown = 0;
    canyon.outcome = null;
    if (canyon.ship) {
      canyon.ship.visible = true;
      canyon.ship.position.set(0, 0, 0);
      canyon.ship.rotation.set(0, 0, 0);
    }
    camera.fov = 58;
    camera.updateProjectionMatrix();

    for (let i = 0; i < 34; i += 1) spawnAsteroid(-32 - i * 4.8);
    for (let i = 0; i < 4; i += 1) spawnRing(-48 - i * 36);

    callbacks.onHud({
      left: `SCORE: <strong>${canyon.score}</strong> · SHIELD: <strong>100%</strong>`,
      mid: `SECTOR ${canyon.level} · <strong>0/${canyon.goalDistance}m</strong>`
    });
  }

  function finishCanyon(win) {
    phase = "ending";
    endingTimer = 1.4;
    canyon.outcome = win ? "win" : "loss";
    if (win) {
      canyon.score += 300;
      burstDebris(canyon.ship.position, "#38bdf8", 20);
    } else {
      burstDebris(canyon.ship.position, "#fb7185", 26);
      if (canyon.ship) canyon.ship.visible = false;
    }
    const isNewBest = canyon.score > (callbacks.getBest("canyon3d") || 0);
    callbacks.onBest("canyon3d", canyon.score);
    endingPayload = {
      gameId: "canyon3d",
      win,
      title: win ? `Sector ${canyon.level} Cleared` : "Hull Breached",
      subtitle: win
        ? "Hyper-drive engaged! Ready for the next asteroid belt."
        : "Your shields collapsed inside the canyon.",
      score: canyon.score,
      best: Math.max(canyon.score, callbacks.getBest("canyon3d") || 0),
      isNewBest,
      canNext: win,
      stats: [
        { label: "SCORE", value: String(canyon.score) },
        { label: "DISTANCE", value: `${Math.round(canyon.distance)}m` },
        { label: "SECTOR", value: `#${canyon.level}` }
      ]
    };
  }

  function updateCanyon(dt) {
    for (let i = canyon.particles.length - 1; i >= 0; i -= 1) {
      const p = canyon.particles[i];
      p.life -= dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        canyonGroup.remove(p.mesh);
        canyon.particles.splice(i, 1);
      }
    }

    if (phase === "menu" || phase === "summary") {
      const t = performance.now() * 0.0008;
      canyon.asteroids.forEach((a) => {
        a.mesh.rotation.x += a.rx * dt * 0.5;
        a.mesh.rotation.y += a.ry * dt * 0.5;
      });
      if (canyon.ship) {
        canyon.ship.position.set(Math.sin(t) * 1.4, Math.cos(t * 1.2) * 0.5, 0);
        canyon.ship.rotation.z = -Math.cos(t) * 0.25;
      }
      camera.position.set(Math.sin(t * 0.6) * 2.2, 2.5, 8.8);
      camera.lookAt(0, 0, -24);
      return;
    }

    if (phase === "ending") {
      endingTimer -= dt;
      if (canyon.outcome === "win") {
        // Hyper-drive launch forward + FOV punch
        if (canyon.ship) canyon.ship.position.z -= 55 * dt;
        camera.fov = Math.min(82, camera.fov + 24 * dt);
        camera.updateProjectionMatrix();
        canyon.asteroids.forEach((a) => { a.mesh.position.z += 95 * dt; });
      } else {
        // Dramatic pullback & shake
        camera.position.z += 7 * dt;
        camera.position.x += (Math.random() - 0.5) * 0.35;
        camera.position.y += (Math.random() - 0.5) * 0.35;
      }
      if (endingTimer <= 0) {
        phase = "summary";
        callbacks.onSummary(endingPayload);
      }
      return;
    }

    const moveSpeed = 14.5;
    let dx = 0;
    let dy = 0;
    if (input.left) dx -= 1;
    if (input.right) dx += 1;
    if (input.up) dy += 1;
    if (input.down) dy -= 1;

    canyon.shipX = Math.max(-11.5, Math.min(11.5, canyon.shipX + dx * moveSpeed * dt));
    canyon.shipY = Math.max(-6.4, Math.min(6.4, canyon.shipY + dy * moveSpeed * dt));
    canyon.tiltZ += (-dx * 0.58 - canyon.tiltZ) * Math.min(1, dt * 9);
    canyon.tiltX += (dy * 0.25 - canyon.tiltX) * Math.min(1, dt * 9);

    if (canyon.ship) {
      canyon.ship.position.set(canyon.shipX, canyon.shipY, 0);
      canyon.ship.rotation.z = canyon.tiltZ;
      canyon.ship.rotation.x = canyon.tiltX;
    }

    camera.position.x += (canyon.shipX * 0.62 - camera.position.x) * Math.min(1, dt * 6);
    camera.position.y += (canyon.shipY * 0.55 + 2.35 - camera.position.y) * Math.min(1, dt * 6);
    camera.position.z = 8.4;
    camera.lookAt(canyon.shipX * 0.35, canyon.shipY * 0.35, -18);

    canyon.fireCooldown = Math.max(0, canyon.fireCooldown - dt);
    if (input.action) fireLaser();

    canyon.speed = Math.min(84, 40 + (canyon.level - 1) * 4 + canyon.distance * 0.015);
    canyon.distance += canyon.speed * dt;
    canyon.score += Math.round(canyon.speed * dt * 0.6);

    (canyon.ribs || []).forEach((rib) => {
      rib.position.z += canyon.speed * dt;
      if (rib.position.z > 16) rib.position.z -= 182;
    });
    (canyon.streaks || []).forEach((st) => {
      st.position.z += canyon.speed * 1.6 * dt;
      if (st.position.z > 14) {
        st.position.z = -140 - Math.random() * 20;
        st.position.x = (Math.random() - 0.5) * 28;
        st.position.y = (Math.random() - 0.5) * 16;
      }
    });

    if (canyon.distance >= canyon.goalDistance) {
      window.SSCAudio?.win?.();
      finishCanyon(true);
      return;
    }

    for (let i = canyon.asteroids.length - 1; i >= 0; i -= 1) {
      const a = canyon.asteroids[i];
      a.mesh.position.z += canyon.speed * dt;
      a.mesh.rotation.x += a.rx * dt;
      a.mesh.rotation.y += a.ry * dt;

      const d = Math.hypot(a.mesh.position.x - canyon.shipX, a.mesh.position.y - canyon.shipY, a.mesh.position.z);
      if (d < a.radius + 0.95) {
        canyon.shield -= 26;
        burstDebris(a.mesh.position, "#fb7185", 10);
        a.mesh.position.z = -155 - Math.random() * 40;
        a.mesh.position.x = (Math.random() - 0.5) * 28;
        a.mesh.position.y = (Math.random() - 0.5) * 16;
        a.grazed = false;
        if (canyon.shield <= 0) {
          canyon.shield = 0;
          finishCanyon(false);
          return;
        }
      } else if (!a.grazed && a.mesh.position.z > -0.5 && a.mesh.position.z < 1.5 && d < a.radius + 2.6) {
        a.grazed = true;
        canyon.score += 40;
      }

      if (a.mesh.position.z > 12) {
        a.mesh.position.z = -155 - Math.random() * 45;
        a.mesh.position.x = (Math.random() - 0.5) * 28;
        a.mesh.position.y = (Math.random() - 0.5) * 16;
        a.grazed = false;
      }
    }

    canyon.rings.forEach((r) => {
      r.mesh.position.z += canyon.speed * dt;
      r.mesh.rotation.z += dt * 1.4;
      if (!r.taken && Math.abs(r.mesh.position.z) < 1.6 && Math.hypot(r.mesh.position.x - canyon.shipX, r.mesh.position.y - canyon.shipY) < 2.8) {
        r.taken = true;
        canyon.score += 120;
        canyon.shield = Math.min(100, canyon.shield + 14);
        burstDebris(r.mesh.position, "#38bdf8", 10);
        r.mesh.position.z = -148 - Math.random() * 40;
        r.mesh.position.x = (Math.random() - 0.5) * 16;
        r.mesh.position.y = (Math.random() - 0.5) * 9;
        r.taken = false;
      }
      if (r.mesh.position.z > 12) {
        r.mesh.position.z = -148 - Math.random() * 40;
        r.mesh.position.x = (Math.random() - 0.5) * 16;
        r.mesh.position.y = (Math.random() - 0.5) * 9;
        r.taken = false;
      }
    });

    for (let i = canyon.lasers.length - 1; i >= 0; i -= 1) {
      const l = canyon.lasers[i];
      l.mesh.position.z -= 128 * dt;
      l.life -= dt;
      let hit = false;
      for (let j = canyon.asteroids.length - 1; j >= 0; j -= 1) {
        const a = canyon.asteroids[j];
        if (l.mesh.position.distanceTo(a.mesh.position) < a.radius + 1.2) {
          canyon.score += 75;
          burstDebris(a.mesh.position, "#fdba74", 9);
          a.mesh.position.z = -155 - Math.random() * 40;
          a.mesh.position.x = (Math.random() - 0.5) * 28;
          a.mesh.position.y = (Math.random() - 0.5) * 16;
          a.grazed = false;
          hit = true;
          break;
        }
      }
      if (hit || l.life <= 0) {
        canyonGroup.remove(l.mesh);
        canyon.lasers.splice(i, 1);
      }
    }

    callbacks.onBest("canyon3d", canyon.score);
    callbacks.onHud({
      left: `SCORE: <strong>${canyon.score}</strong> · SHIELD: <strong>${Math.round(canyon.shield)}%</strong>`,
      mid: `SECTOR ${canyon.level} · <strong>${Math.round(canyon.distance)}/${canyon.goalDistance}m</strong>`
    });
  }

  /* ==================== LOOP & PUBLIC API ==================== */
  function tick(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (starField) starField.rotation.y += dt * 0.006;

    if (activeMode === "docking3d") updateDocking(dt);
    else if (activeMode === "canyon3d") updateCanyon(dt);

    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(tick);
  }

  window.OrbitalGames3D = {
    mount(canvas, cbs) {
      if (cbs) callbacks = cbs;
      return ensureRenderer(canvas);
    },
    setGame(mode) {
      activeMode = mode;
      phase = "menu";
      if (!dockingGroup || !canyonGroup) return;
      dockingGroup.visible = mode === "docking3d";
      canyonGroup.visible = mode === "canyon3d";
      resize();
      if (mode === "docking3d") resetDocking(false);
      else if (mode === "canyon3d") resetCanyon(false);
      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    },
    start(nextLevel = false) {
      phase = "playing";
      if (activeMode === "docking3d") {
        if (nextLevel) docking.level += 1;
        resetDocking(nextLevel);
      } else if (activeMode === "canyon3d") {
        if (nextLevel) canyon.level += 1;
        resetCanyon(nextLevel);
      }
    },
    showMenu() {
      phase = "menu";
    },
    setDockingConfig(cfg = {}) {
      if (cfg.targetId && TARGET_IDS.includes(cfg.targetId) && cfg.targetId !== docking.targetId) {
        rebuildDockingTarget(cfg.targetId);
        updateDockingHud("ALIGN & APPROACH");
      }
      if (cfg.craftId && CRAFT_IDS.includes(cfg.craftId) && cfg.craftId !== docking.craftId) {
        rebuildPlayerCraft(cfg.craftId);
      }
    },
    getDockingConfig() {
      return {
        targetId: docking.targetId,
        craftId: docking.craftId,
        targets: TARGET_IDS.map((id) => ({ id, label: TARGET_LABELS[id] })),
        crafts: CRAFT_IDS.map((id) => ({ id, label: CRAFT_LABELS[id] }))
      };
    },
    setInput(key, val) {
      if (key in input) input[key] = Boolean(val);
    },
    pause() {
      running = false;
      cancelAnimationFrame(rafId);
      activeMode = null;
      phase = "menu";
    }
  };
})();
