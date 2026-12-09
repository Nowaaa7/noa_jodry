(function () {
  const saved = localStorage.getItem("portfolioThemeCrimson") || "dark";
  document.documentElement.setAttribute("data-theme", saved);
})();

document.addEventListener("DOMContentLoaded", () => {
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Animations d'apparition (.reveal)
  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("active"); }),
    { threshold: 0.06 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // Reflet spotlight carmin sur les cartes Bento
  document.querySelectorAll(".bento-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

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
      box.style.cssText = "background: var(--surface-soft); border: 1px dashed var(--border-strong); border-radius: 12px; min-height: 84px;";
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

  initLiquidGlassTracks();
  initFloatingStudioBar();
  initLiveHomelabTelemetry();
  initAnimatedCounters();
  ensureThreeAndInitTerrain();
});

function ensureThreeAndInitTerrain() {
  if (typeof window.THREE !== "undefined") {
    initAtmosphericTerrain3D();
    return;
  }
  const script = document.createElement("script");
  script.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  script.onload = () => initAtmosphericTerrain3D();
  document.head.appendChild(script);
}

/* ================= COMPTEURS ANIMÉS ================= */
function initAnimatedCounters() {
  document.querySelectorAll("[data-count-to]").forEach((el) => {
    const target = parseFloat(el.getAttribute("data-count-to"));
    const suffix = el.getAttribute("data-suffix") || "";
    const decimals = el.getAttribute("data-decimals") ? parseInt(el.getAttribute("data-decimals"), 10) : 0;
    const duration = 900;
    const start = performance.now();

    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

/* ================= TÉLÉMÉTRIE HOMELAB LIVE ================= */
function initLiveHomelabTelemetry() {
  const cpuVal = document.getElementById("hlCpuVal");
  const cpuBar = document.getElementById("hlCpuBar");
  const ramVal = document.getElementById("hlRamVal");
  const ramBar = document.getElementById("hlRamBar");
  const logLine = document.getElementById("hlLiveLog");
  if (!cpuVal || !ramVal || !logLine) return;

  const logs = [
    "[n8n] Flux CERT-FR synchronisé — 0 CVE critique non traitée",
    "[ufw] Tentative SSH bloquée (port 22) -> Fail2ban jail active",
    "[docker] postgres-escapades healthy (latence 1.8 ms)",
    "[wireguard] Handshake wg0 valide — chiffrement ChaCha20",
    "[portainer] 4 conteneurs actifs · charge moyenne 0.19"
  ];
  let idx = 0;

  const update = () => {
    const cpu = Math.floor(11 + Math.random() * 14);
    const ram = Math.floor(38 + Math.random() * 9);
    cpuVal.textContent = `${cpu}%`;
    if (cpuBar) cpuBar.style.width = `${cpu}%`;
    ramVal.textContent = `${ram}%`;
    if (ramBar) ramBar.style.width = `${ram}%`;
    logLine.textContent = logs[idx % logs.length];
    idx++;
  };

  update();
  setInterval(update, 3200);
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

/* ================= BARRE FLOTTANTE STUDIO ================= */
function initFloatingStudioBar() {
  if (document.querySelector(".splat-floating-bar")) return;

  const contoursOn = localStorage.getItem("terrainContours") !== "off";
  const bar = document.createElement("div");
  bar.className = "splat-floating-bar";
  bar.innerHTML = `
    <button type="button" id="splatThemeBtn" class="splat-bar-btn" title="Mode clair / sombre"></button>
    <span class="splat-bar-sep"></span>
    <button type="button" id="splatExploreBtn" class="splat-bar-btn" title="Masquer l'interface et explorer le paysage 3D">
      <i class="bi bi-arrows-move"></i><span>Vue 3D</span>
    </button>
    <span class="splat-bar-sep"></span>
    <button type="button" id="terrainContourBtn" class="splat-bar-btn ${contoursOn ? "active" : ""}" title="Afficher ou masquer les courbes topographiques">
      <i class="bi bi-layers"></i><span>Courbes</span>
    </button>
  `;
  document.body.appendChild(bar);

  const themeBtn = document.getElementById("splatThemeBtn");
  const exploreBtn = document.getElementById("splatExploreBtn");
  const contourBtn = document.getElementById("terrainContourBtn");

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
    localStorage.setItem("portfolioThemeCrimson", next);
    updateThemeBtn();
    window.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
  });

  exploreBtn.addEventListener("click", () => {
    const active = document.body.classList.toggle("canvas-explore");
    exploreBtn.classList.toggle("active", active);
    exploreBtn.innerHTML = active
      ? '<i class="bi bi-eye"></i><span>Afficher le site</span>'
      : '<i class="bi bi-arrows-move"></i><span>Vue 3D</span>';
  });

  contourBtn.addEventListener("click", () => {
    const nextOn = !contourBtn.classList.contains("active");
    contourBtn.classList.toggle("active", nextOn);
    localStorage.setItem("terrainContours", nextOn ? "on" : "off");
    window.dispatchEvent(new CustomEvent("contourtoggle", { detail: { enabled: nextOn } }));
  });
}

/* ================= PAYSAGE 3D MONTAGNEUX CRIMSON OBSIDIAN (GLSL) ================= */
function initAtmosphericTerrain3D() {
  if (document.getElementById("splatPaintCanvas")) return;

  const canvas = document.createElement("canvas");
  canvas.id = "splatPaintCanvas";
  document.body.prepend(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.2, 260);
  camera.position.set(0, 10.5, 30);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const PALETTES = {
    dark: {
      skyTop: new THREE.Color(0x050408),
      skyHorizon: new THREE.Color(0x260916),
      glow: new THREE.Color(0xe11d48),
      valley: new THREE.Color(0x07050a),
      slope: new THREE.Color(0x160c14),
      peak: new THREE.Color(0x361222),
      rim: new THREE.Color(0xfb7185),
      contour: new THREE.Color(0xf43f5e),
      contourAlpha: 0.26,
      particle: new THREE.Color(0xfda4af)
    },
    light: {
      skyTop: new THREE.Color(0xdfd5dc),
      skyHorizon: new THREE.Color(0xf9f2f4),
      glow: new THREE.Color(0xfecdd3),
      valley: new THREE.Color(0xdad0d6),
      slope: new THREE.Color(0xb8a6b0),
      peak: new THREE.Color(0x7c6371),
      rim: new THREE.Color(0xffffff),
      contour: new THREE.Color(0x9f1239),
      contourAlpha: 0.16,
      particle: new THREE.Color(0xe11d48)
    }
  };

  const getTargetPalette = () =>
    document.documentElement.getAttribute("data-theme") === "dark" ? PALETTES.dark : PALETTES.light;

  const initial = getTargetPalette();
  let targetContours = localStorage.getItem("terrainContours") !== "off" ? 1.0 : 0.0;

  const sharedUniforms = {
    uTime: { value: 0 },
    uLightDir: { value: new THREE.Vector3(-0.3, 0.32, -0.89).normalize() },
    uSkyTop: { value: initial.skyTop.clone() },
    uSkyHorizon: { value: initial.skyHorizon.clone() },
    uGlowColor: { value: initial.glow.clone() },
    uColorValley: { value: initial.valley.clone() },
    uColorSlope: { value: initial.slope.clone() },
    uColorPeak: { value: initial.peak.clone() },
    uColorRim: { value: initial.rim.clone() },
    uColorContour: { value: initial.contour.clone() },
    uContourAlpha: { value: initial.contourAlpha },
    uContours: { value: targetContours }
  };

  const skyGeo = new THREE.SphereGeometry(180, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: sharedUniforms,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uGlowColor;
      uniform vec3 uLightDir;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y * 1.45 + 0.08, 0.0, 1.0);
        vec3 col = mix(uSkyHorizon, uSkyTop, pow(h, 0.65));
        float sunAmt = max(dot(d, normalize(uLightDir)), 0.0);
        col += uGlowColor * pow(sunAmt, 9.0) * 0.28;
        col += uGlowColor * pow(sunAmt, 38.0) * 0.22;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  const terrainGeo = new THREE.PlaneGeometry(170, 150, 180, 160);
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(0, 0, -22);

  const terrainMat = new THREE.ShaderMaterial({
    uniforms: sharedUniforms,
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vElevation;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.03 + vec2(11.3, 6.7);
          a *= 0.5;
        }
        return v;
      }

      float getElevation(vec2 xz) {
        vec2 p = xz * 0.038;
        float base = fbm(p);
        float ridge = 1.0 - abs(fbm(p * 1.38 + vec2(3.7, -2.4)) * 2.0 - 1.0);
        ridge = pow(ridge, 1.9);
        float valley = smoothstep(3.5, 30.0, abs(xz.x)) * 0.72 + 0.28;
        float backRise = smoothstep(16.0, -68.0, xz.y) * 1.15 + 0.32;
        float h = (base * 7.2 + ridge * 12.0) * valley * backRise;
        h += sin(xz.x * 0.07) * cos(xz.y * 0.07) * 0.45;
        return h - 3.6;
      }

      void main() {
        vec3 pos = position;
        float eps = 0.45;
        float hC = getElevation(pos.xz);
        float hR = getElevation(pos.xz + vec2(eps, 0.0));
        float hF = getElevation(pos.xz + vec2(0.0, eps));
        pos.y = hC;

        vElevation = hC;
        vNormal = normalize(vec3(hC - hR, eps, hC - hF));
        vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
        vWorldPos = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uLightDir;
      uniform vec3 uSkyHorizon;
      uniform vec3 uGlowColor;
      uniform vec3 uColorValley;
      uniform vec3 uColorSlope;
      uniform vec3 uColorPeak;
      uniform vec3 uColorRim;
      uniform vec3 uColorContour;
      uniform float uContourAlpha;
      uniform float uContours;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vElevation;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 L = normalize(uLightDir);
        vec3 V = normalize(cameraPosition - vWorldPos);
        float dist = length(cameraPosition - vWorldPos);

        float wrap = clamp((dot(N, L) + 0.45) / 1.45, 0.0, 1.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        float hNorm = clamp((vElevation + 3.6) / 16.5, 0.0, 1.0);

        vec3 col = mix(uColorValley, uColorSlope, smoothstep(0.05, 0.55, hNorm));
        col = mix(col, uColorPeak, smoothstep(0.45, 0.95, hNorm) * (0.55 + 0.45 * wrap));
        col *= (0.62 + 0.52 * wrap);
        col += uColorRim * fresnel * (0.2 + 0.65 * hNorm) * 0.44;

        if (uContours > 0.01) {
          float band = abs(fract(vElevation * 0.78) - 0.5);
          float thickness = clamp(0.016 + dist * 0.00055, 0.016, 0.065);
          float line = 1.0 - smoothstep(0.0, thickness, band);
          float distFade = smoothstep(82.0, 16.0, dist);
          col = mix(col, uColorContour, line * distFade * uContourAlpha * uContours);
        }

        float fogDist = 1.0 - exp(-pow(dist * 0.0145, 2.0));
        float valleyMist = exp(-max(vElevation + 2.2, 0.0) * 0.28) * 0.42 * smoothstep(8.0, 52.0, dist);
        float fogFactor = clamp(fogDist + valleyMist, 0.0, 1.0);

        float sunAlign = max(dot(-V, L), 0.0);
        vec3 fogColor = mix(uSkyHorizon, uGlowColor, pow(sunAlign, 6.0) * 0.22);
        col = mix(col, fogColor, fogFactor);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  scene.add(new THREE.Mesh(terrainGeo, terrainMat));

  const pCount = 240;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 90;
    pPos[i * 3 + 1] = Math.random() * 24 + 1;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 90 - 15;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({
    color: initial.particle.clone(),
    size: 0.22,
    transparent: true,
    opacity: 0.45,
    depthWrite: false
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  window.addEventListener("contourtoggle", (e) => {
    targetContours = e.detail.enabled ? 1.0 : 0.0;
  });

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
    orbitPitch = Math.max(-0.35, Math.min(0.45, orbitPitch + (e.clientY - prevY) * 0.004));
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
    sharedUniforms.uTime.value = t;

    const pal = getTargetPalette();
    sharedUniforms.uSkyTop.value.lerp(pal.skyTop, 0.06);
    sharedUniforms.uSkyHorizon.value.lerp(pal.skyHorizon, 0.06);
    sharedUniforms.uGlowColor.value.lerp(pal.glow, 0.06);
    sharedUniforms.uColorValley.value.lerp(pal.valley, 0.06);
    sharedUniforms.uColorSlope.value.lerp(pal.slope, 0.06);
    sharedUniforms.uColorPeak.value.lerp(pal.peak, 0.06);
    sharedUniforms.uColorRim.value.lerp(pal.rim, 0.06);
    sharedUniforms.uColorContour.value.lerp(pal.contour, 0.06);
    sharedUniforms.uContourAlpha.value += (pal.contourAlpha - sharedUniforms.uContourAlpha.value) * 0.06;
    sharedUniforms.uContours.value += (targetContours - sharedUniforms.uContours.value) * 0.08;
    pMat.color.lerp(pal.particle, 0.06);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, window.scrollY / maxScroll);

    const targetX = mouseX * 3.8 + Math.sin(t * 0.14) * 0.9 + orbitYaw * 9.0;
    const targetY = 10.5 - mouseY * 1.4 - scrollProgress * 2.2 + orbitPitch * 6.0;
    const targetZ = 30.0 - scrollProgress * 14.0;

    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.position.z += (targetZ - camera.position.z) * 0.04;
    camera.lookAt(mouseX * 1.6 + orbitYaw * 3.0, 3.2 - scrollProgress * 1.2, -26);

    skyDome.position.copy(camera.position);
    particles.rotation.y = t * 0.015;
    particles.position.y = Math.sin(t * 0.3) * 0.4;

    renderer.render(scene, camera);
  }
  animate();
}