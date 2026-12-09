(function () {
  const saved = localStorage.getItem("portfolioTheme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
})();

document.addEventListener("DOMContentLoaded", () => {
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Animations .reveal
  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("active"); }),
    { threshold: 0.05 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // Switcher BUT1 / BUT2 (competences.html)
  const btnBut1 = document.getElementById("btnLevelBut1");
  const btnBut2 = document.getElementById("btnLevelBut2");
  const sectionBut1 = document.getElementById("sectionLevelBut1");
  const sectionBut2 = document.getElementById("sectionLevelBut2");
  if (btnBut1 && btnBut2 && sectionBut1 && sectionBut2) {
    btnBut1.addEventListener("click", () => {
      btnBut1.classList.add("active-but1"); btnBut2.classList.remove("active-but2");
      sectionBut1.classList.remove("d-none"); sectionBut2.classList.add("d-none");
      window.dispatchEvent(new Event("resize"));
    });
    btnBut2.addEventListener("click", () => {
      btnBut2.classList.add("active-but2"); btnBut1.classList.remove("active-but1");
      sectionBut2.classList.remove("d-none"); sectionBut1.classList.add("d-none");
      window.dispatchEvent(new Event("resize"));
    });
  }

  // Recherche AC
  const searchInput = document.getElementById("acSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase().trim();
      document.querySelectorAll(".accordion-item").forEach((item) => {
        item.style.display = item.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
  }

  // Filtres projets
  const filterBtns = document.querySelectorAll(".project-filter-btn");
  const projectItems = document.querySelectorAll(".project-item");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active-filter"));
      btn.classList.add("active-filter");
      const val = btn.getAttribute("data-filter");
      projectItems.forEach((item) => {
        item.style.display = (val === "all" || item.getAttribute("data-category").includes(val)) ? "" : "none";
      });
    });
  });

  // Placeholder traces BUT 2 manquantes
  document.querySelectorAll("#sectionLevelBut2 .zoomable-image").forEach((img) => {
    const replace = () => {
      const box = document.createElement("div");
      box.className = "p-3 text-muted small d-flex align-items-center justify-content-center gap-2";
      box.style.cssText = "background: var(--surface-bg); border: 1px dashed var(--border-strong); border-radius: 12px; min-height: 84px;";
      box.innerHTML = '<i class="bi bi-hourglass-split text-primary"></i> <span>Capture technique BUT 2 en cours d’intégration</span>';
      img.replaceWith(box);
    };
    img.addEventListener("error", replace);
    if (img.complete && img.naturalWidth === 0) replace();
  });

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");
  if (lightbox && lightboxImg) {
    document.querySelectorAll(".zoomable-image").forEach((img) => {
      img.addEventListener("click", () => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add("active");
      });
    });
    const close = () => { lightbox.classList.remove("active"); lightboxImg.src = ""; };
    lightboxClose?.addEventListener("click", close);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && lightbox.classList.contains("active")) close(); });
  }

  // Bulles Liquid Glass sur la navigation & onglets
  initLiquidGlassTracks();

  // Barre flottante floutée + Paysage 3D Oil Painting (charge Three.js automatiquement si absent)
  initFloatingStudioBar();
  ensureThreeAndInitPainting();
});

function ensureThreeAndInitPainting() {
  if (typeof window.THREE !== "undefined") {
    initSplatOilLandscape();
    return;
  }
  const script = document.createElement("script");
  script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  script.onload = () => initSplatOilLandscape();
  document.head.appendChild(script);
}

/* ================= BULLES LIQUID GLASS ================= */
function initLiquidGlassTracks() {
  const configs = [
    { container: "#navCollapse .navbar-nav", items: ".nav-link", activeSel: ".nav-link.active" },
    { container: ".segmented-control", items: ".project-filter-btn", activeSel: ".active-filter, .btn-primary" },
    { container: ".level-switcher", items: ".level-btn", activeSel: ".active-but1, .active-but2" },
    { container: "#but2Tabs", items: ".nav-link", activeSel: ".nav-link.active" },
    { container: "#but1Tabs", items: ".nav-link", activeSel: ".nav-link.active" }
  ];

  configs.forEach(({ container, items, activeSel }) => {
    document.querySelectorAll(container).forEach((track) => {
      const targets = Array.from(track.querySelectorAll(items));
      if (targets.length < 2) return;

      track.classList.add("liquid-track");
      targets.forEach((el) => el.classList.add("liquid-item"));

      const bubble = document.createElement("span");
      bubble.className = "liquid-bubble";
      bubble.setAttribute("aria-hidden", "true");
      track.prepend(bubble);

      const moveTo = (target) => {
        if (!target || target.offsetWidth === 0) return;
        const tr = track.getBoundingClientRect();
        const r = target.getBoundingClientRect();
        bubble.style.opacity = "1";
        bubble.style.width = `${r.width}px`;
        bubble.style.height = `${r.height}px`;
        bubble.style.transform = `translate3d(${r.left - tr.left}px, ${r.top - tr.top}px, 0)`;
      };

      const getActive = () => track.querySelector(activeSel) || targets[0];
      requestAnimationFrame(() => moveTo(getActive()));

      targets.forEach((btn) => {
        btn.addEventListener("mouseenter", () => moveTo(btn));
        btn.addEventListener("focus", () => moveTo(btn));
        btn.addEventListener("click", () => setTimeout(() => moveTo(btn), 20));
      });
      track.addEventListener("mouseleave", () => moveTo(getActive()));
      window.addEventListener("resize", () => moveTo(getActive()));
    });
  });
}

/* ================= FLOATING BLURRED BAR (SPLAT-PAINT) ================= */
function initFloatingStudioBar() {
  if (document.querySelector(".splat-floating-bar")) return;

  const bar = document.createElement("div");
  bar.className = "splat-floating-bar";
  bar.innerHTML = `
    <button type="button" id="splatThemeBtn" class="splat-bar-btn" title="Mode clair / sombre"></button>
    <span class="splat-bar-sep"></span>
    <button type="button" id="splatExploreBtn" class="splat-bar-btn" title="Masquer l'interface et explorer la toile 3D">
      <i class="bi bi-arrows-move"></i><span>Vue 3D</span>
    </button>
    <span class="splat-bar-sep"></span>
    <button type="button" id="splatPlyBtn" class="splat-bar-btn" title="Charger un fichier .ply en touches d'huile 3D">
      <i class="bi bi-palette2"></i><span>.ply</span>
    </button>
    <input type="file" id="splatPlyInput" accept=".ply" style="display:none;">
  `;
  document.body.appendChild(bar);

  const themeBtn = document.getElementById("splatThemeBtn");
  const exploreBtn = document.getElementById("splatExploreBtn");
  const plyBtn = document.getElementById("splatPlyBtn");
  const plyInput = document.getElementById("splatPlyInput");

  const updateThemeBtn = () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    themeBtn.innerHTML = isDark
      ? '<i class="bi bi-sun-fill"></i><span>Clair</span>'
      : '<i class="bi bi-moon-stars-fill"></i><span>Sombre</span>';
  };
  updateThemeBtn();

  themeBtn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("portfolioTheme", next);
    updateThemeBtn();
    window.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
  });

  exploreBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("canvas-explore");
    exploreBtn.classList.toggle("active", active);
    exploreBtn.innerHTML = active
      ? '<i class="bi bi-eye"></i><span>Afficher le texte</span>'
      : '<i class="bi bi-arrows-move"></i><span>Vue 3D</span>';
  });

  plyBtn.addEventListener("click", () => plyInput.click());
  plyInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    window.dispatchEvent(new CustomEvent("loadplyfile", { detail: { file } }));
  });
}

/* ================= PAYSAGE 3D EN TOUCHES D'HUILE (SPLAT-PAINT) ================= */
function initSplatOilLandscape() {
  if (document.getElementById("splatPaintCanvas")) return;

  const canvas = document.createElement("canvas");
  canvas.id = "splatPaintCanvas";
  document.body.prepend(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.set(0, 3.6, 13.5);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Texture procédurale de coup de pinceau à l'huile (poils + bords irréguliers)
  function createBrushTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 64;
    const ctx = c.getContext("2d");

    ctx.clearRect(0, 0, 128, 64);
    for (let i = 0; i < 24; i++) {
      const y = 10 + (i / 24) * 44;
      const xStart = 8 + Math.random() * 14;
      const xEnd = 106 + Math.random() * 16;
      const thick = 2 + Math.random() * 3.8;
      const alpha = 0.55 + Math.random() * 0.45;
      ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = thick;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(xStart, y + (Math.random() - 0.5) * 3);
      ctx.quadraticCurveTo(64, y + (Math.random() - 0.5) * 6, xEnd, y + (Math.random() - 0.5) * 3);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  const brushTexture = createBrushTexture();
  const strokeGeo = new THREE.PlaneGeometry(1, 0.46);
  const strokeMat = new THREE.MeshBasicMaterial({
    map: brushTexture,
    color: 0xffffff,
    alphaTest: 0.22,
    side: THREE.DoubleSide
  });

  // Fonction d'altitude pour la vallée 3D
  function terrainHeight(x, z) {
    const riverCenter = Math.sin(z * 0.14) * 4.2;
    const distRiver = Math.abs(x - riverCenter);
    const valley = Math.min(1, distRiver / 7.5);
    const hills =
      Math.sin(x * 0.14 + z * 0.08) * 1.9 +
      Math.cos(z * 0.12 - x * 0.07) * 1.6 +
      Math.sin(x * 0.32 - z * 0.24) * 0.55;
    const mountainBack = z < -14 ? Math.pow((-14 - z) * 0.09, 1.7) * 3.8 : 0;
    return hills * valley + mountainBack - 1.4;
  }

  // Génération des touches de peinture 3D (terrain, rivière, arbres, ciel/nuages)
  const strokes = [];
  let customPlyMode = false;
  let instancedMesh = null;

  function buildProceduralLandscape() {
    strokes.length = 0;

    // 1. Collines & vallée (2500 touches)
    for (let i = 0; i < 2500; i++) {
      const x = (Math.random() - 0.5) * 58;
      const z = 8 - Math.random() * 54;
      const y = terrainHeight(x, z);
      const riverCenter = Math.sin(z * 0.14) * 4.2;
      const isRiver = Math.abs(x - riverCenter) < 2.25 && z > -24;

      const type = isRiver ? "river" : (z < -20 ? "mountain" : "hill");
      strokes.push({
        x,
        y: isRiver ? -1.48 + Math.random() * 0.06 : y + Math.random() * 0.15,
        z,
        rx: isRiver ? -Math.PI / 2 + (Math.random() - 0.5) * 0.15 : -0.85 + (Math.random() - 0.5) * 0.55,
        ry: (Math.random() - 0.5) * 0.9,
        rz: (Math.random() - 0.5) * 0.5,
        sx: isRiver ? 1.1 + Math.random() * 1.3 : 1.0 + Math.random() * 1.5,
        sy: isRiver ? 0.65 + Math.random() * 0.4 : 0.75 + Math.random() * 0.85,
        type,
        seed: Math.random()
      });
    }

    // 2. Bosquets / Cyprès impressionnistes (480 touches verticales)
    const treeClusters = [
      [-11, -3], [-8, -11], [10, -6], [14, -15], [-16, -16], [6, -19], [-4, -22]
    ];
    treeClusters.forEach(([cx, cz]) => {
      for (let i = 0; i < 68; i++) {
        const tx = cx + (Math.random() - 0.5) * 4.5;
        const tz = cz + (Math.random() - 0.5) * 4.5;
        const base = terrainHeight(tx, tz);
        const h = Math.random() * 2.8;
        strokes.push({
          x: tx,
          y: base + 0.4 + h,
          z: tz,
          rx: (Math.random() - 0.5) * 0.35,
          ry: (Math.random() - 0.5) * 1.2,
          rz: Math.PI / 2 + (Math.random() - 0.5) * 0.3,
          sx: 0.9 + Math.random() * 0.9,
          sy: 0.65 + Math.random() * 0.6,
          type: "tree",
          seed: Math.random()
        });
      }
    });

    // 3. Ciel, nuages & touches lumineuses (1100 touches en arrière-plan)
    for (let i = 0; i < 1100; i++) {
      const angle = (Math.random() - 0.5) * 2.1;
      const dist = 34 + Math.random() * 22;
      const x = Math.sin(angle) * dist * 1.35;
      const z = -Math.cos(angle) * dist + 10;
      const y = 3.2 + Math.random() * 22;
      const isHighlight = Math.random() > 0.78;
      strokes.push({
        x, y, z,
        rx: (Math.random() - 0.5) * 0.25,
        ry: -angle * 0.6 + (Math.random() - 0.5) * 0.35,
        rz: (Math.random() - 0.5) * 0.35,
        sx: isHighlight ? 1.1 + Math.random() * 1.2 : 2.4 + Math.random() * 3.2,
        sy: isHighlight ? 0.7 + Math.random() * 0.5 : 1.0 + Math.random() * 1.3,
        type: isHighlight ? "highlight" : "sky",
        seed: Math.random()
      });
    }

    rebuildMeshFromStrokes();
  }

  function pickPaletteColor(stroke, isDark) {
    const s = stroke.seed;
    const c = new THREE.Color();

    if (stroke.plyColor) {
      return c.setRGB(stroke.plyColor[0], stroke.plyColor[1], stroke.plyColor[2]);
    }

    if (!isDark) {
      // Palette Monet / Matinée lumineuse
      if (stroke.type === "sky") {
        const pal = ["#9dc1e6", "#b8d5ef", "#d6e5f2", "#f6ebd4", "#e7d8c9"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else if (stroke.type === "highlight") {
        const pal = ["#fff8e7", "#fde2a8", "#f6c98e", "#e8f2fc"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else if (stroke.type === "mountain") {
        const pal = ["#7b92a6", "#8ea5b2", "#9fb4b0", "#6e8699"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else if (stroke.type === "river") {
        const pal = ["#79a7c7", "#a9cde3", "#f7e5be", "#8fb8d6"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else if (stroke.type === "tree") {
        const pal = ["#2d533c", "#3c6b4b", "#4f7d52", "#223f2e"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else {
        const pal = ["#64884c", "#7fa059", "#9ab56c", "#c6b96e", "#527541"];
        c.set(pal[Math.floor(s * pal.length)]);
      }
    } else {
      // Palette Nuit Étoilée (Van Gogh / Bleu nuit & Or)
      if (stroke.type === "sky") {
        const pal = ["#0c1730", "#13264d", "#1d3b70", "#101e3d", "#244c85"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else if (stroke.type === "highlight") {
        const pal = ["#fbbf24", "#fde68a", "#7dd3fc", "#38bdf8"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else if (stroke.type === "mountain") {
        const pal = ["#142138", "#1d2f4d", "#101a2e"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else if (stroke.type === "river") {
        const pal = ["#1d4d7a", "#38bdf8", "#f59e0b", "#133252"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else if (stroke.type === "tree") {
        const pal = ["#0a161b", "#0f2224", "#16302f"];
        c.set(pal[Math.floor(s * pal.length)]);
      } else {
        const pal = ["#12242c", "#18333a", "#1f4245", "#0e1d26"];
        c.set(pal[Math.floor(s * pal.length)]);
      }
    }
    return c;
  }

  function rebuildMeshFromStrokes() {
    if (instancedMesh) {
      scene.remove(instancedMesh);
      instancedMesh.dispose();
    }

    instancedMesh = new THREE.InstancedMesh(strokeGeo, strokeMat, strokes.length);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < strokes.length; i++) {
      const st = strokes[i];
      dummy.position.set(st.x, st.y, st.z);
      dummy.rotation.set(st.rx, st.ry, st.rz);
      dummy.scale.set(st.sx, st.sy, 1);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(i, dummy.matrix);
    }
    instancedMesh.instanceMatrix.needsUpdate = true;
    scene.add(instancedMesh);
    applyThemeColors();
  }

  function applyThemeColors() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const bgHex = isDark ? 0x080d17 : 0xdce7f0;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, customPlyMode ? 0.008 : 0.017);

    if (!instancedMesh) return;
    for (let i = 0; i < strokes.length; i++) {
      instancedMesh.setColorAt(i, pickPaletteColor(strokes[i], isDark));
    }
    if (instancedMesh.instanceColor) instancedMesh.instanceColor.needsUpdate = true;
  }

  // Support simple de chargement de fichier .ply (ASCII) -> converti en touches d'huile 3D
  function loadPlyFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const headerEnd = text.indexOf("end_header");
      if (headerEnd === -1) return;

      const header = text.slice(0, headerEnd);
      if (header.includes("format binary")) {
        alert("Ce chargeur léger supporte les fichiers .ply en format ASCII.");
        return;
      }

      const lines = text.slice(headerEnd + 10).trim().split(/\r?\n/);
      const maxStrokes = 8000;
      const step = Math.max(1, Math.floor(lines.length / maxStrokes));
      const pts = [];

      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (let i = 0; i < lines.length; i += step) {
        const parts = lines[i].trim().split(/\s+/).map(Number);
        if (parts.length < 3 || Number.isNaN(parts[0])) continue;
        const [x, y, z] = parts;
        const r = parts.length >= 6 ? (parts[3] > 1 ? parts[3] / 255 : Math.max(0, Math.min(1, 0.5 + parts[3] * 0.28))) : 0.7;
        const g = parts.length >= 6 ? (parts[4] > 1 ? parts[4] / 255 : Math.max(0, Math.min(1, 0.5 + parts[4] * 0.28))) : 0.78;
        const b = parts.length >= 6 ? (parts[5] > 1 ? parts[5] / 255 : Math.max(0, Math.min(1, 0.5 + parts[5] * 0.28))) : 0.85;
        pts.push({ x, y, z, col: [r, g, b] });
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }

      if (pts.length < 10) return;
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, cz = (minZ + maxZ) / 2;
      const span = Math.max(maxX - minX, maxY - minY, maxZ - minZ) || 1;
      const scale = 14 / span;

      strokes.length = 0;
      pts.forEach((p) => {
        strokes.push({
          x: (p.x - cx) * scale,
          y: (p.y - cy) * scale + 2.5,
          z: (p.z - cz) * scale - 2,
          rx: (Math.random() - 0.5) * 1.4,
          ry: (Math.random() - 0.5) * 1.4,
          rz: (Math.random() - 0.5) * 1.4,
          sx: 0.42 + Math.random() * 0.35,
          sy: 0.32 + Math.random() * 0.25,
          type: "ply",
          seed: Math.random(),
          plyColor: p.col
        });
      });

      customPlyMode = true;
      rebuildMeshFromStrokes();
    };
    reader.readAsText(file);
  }

  buildProceduralLandscape();
  window.addEventListener("themechange", applyThemeColors);
  window.addEventListener("loadplyfile", (e) => loadPlyFile(e.detail.file));

  // Parallaxe souris + avance douce au scroll + orbite libre en mode "Vue 3D"
  let mouseX = 0, mouseY = 0;
  let orbitYaw = 0, orbitPitch = 0;
  let isDragging = false, prevX = 0, prevY = 0;

  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (!document.body.classList.contains("canvas-explore")) return;
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    orbitYaw += (e.clientX - prevX) * 0.006;
    orbitPitch = Math.max(-0.45, Math.min(0.45, orbitPitch + (e.clientY - prevY) * 0.004));
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener("pointerup", () => { isDragging = false; });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, window.scrollY / maxScroll);

    const targetX = mouseX * 2.2 + Math.sin(t * 0.18) * 0.5 + orbitYaw * 6;
    const targetY = 3.6 - mouseY * 0.8 - scrollProgress * 1.1 + orbitPitch * 4;
    const targetZ = 13.5 - scrollProgress * 6.5;

    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.position.z += (targetZ - camera.position.z) * 0.04;
    camera.lookAt(mouseX * 1.2 + orbitYaw * 2, 1.4 - scrollProgress * 0.6, -12);

    renderer.render(scene, camera);
  }
  animate();
}