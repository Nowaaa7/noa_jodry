// Application immédiate du thème sauvegardé (évite tout flash blanc/noir)
(function () {
  const saved = localStorage.getItem("portfolioTheme") || "light";
  document.documentElement.setAttribute("data-theme", saved);
})();

document.addEventListener("DOMContentLoaded", () => {
  // 1. Année footer
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // 2. Injection du bouton Mode Clair / Sombre dans la navbar sur toutes les pages
  initThemeToggle();

  // 3. Scroll Navbar & BackToTop
  const navbar = document.getElementById("mainNavbar");
  const backToTop = document.getElementById("backToTop");
  window.addEventListener("scroll", () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 24);
    if (backToTop) backToTop.style.display = window.scrollY > 300 ? "inline-flex" : "none";
  });
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // 4. Animations d'apparition (.reveal)
  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("active"); }),
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // 5. Switcher BUT1 / BUT2 (competences.html)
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

  // 6. Recherche AC
  const searchInput = document.getElementById("acSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase().trim();
      document.querySelectorAll(".accordion-item").forEach((item) => {
        item.style.display = item.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
  }

  // 7. Filtres projets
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

  // 8. Placeholder propre pour captures BUT 2 en cours d'ajout
  document.querySelectorAll("#sectionLevelBut2 .zoomable-image").forEach((img) => {
    const replace = () => {
      const box = document.createElement("div");
      box.className = "p-3 text-muted small d-flex align-items-center justify-content-center gap-2";
      box.style.cssText = "background: var(--bg-surface-soft); border: 1px dashed var(--border-strong); border-radius: 14px; min-height: 90px;";
      box.innerHTML = '<i class="bi bi-hourglass-split text-primary"></i> <span>Capture technique BUT 2 en cours d’intégration</span>';
      img.replaceWith(box);
    };
    img.addEventListener("error", replace);
    if (img.complete && img.naturalWidth === 0) replace();
  });

  // 9. Lightbox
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

  // 10. Bulles Liquid Glass glissantes
  initLiquidGlassTracks();

  // 11. Scène 3D interactive avec ombre dynamique (index.html)
  if (document.getElementById("hero3dCanvas") && typeof THREE !== "undefined") {
    initHero3DModel();
  }

  // 12. Paysage panoramique tramé façon Plait (index.html)
  if (document.getElementById("plaitLandscapeCanvas")) {
    initPlaitLandscape();
  }
});

/* ================= MODE CLAIR / SOMBRE ================= */
function initThemeToggle() {
  const navCollapse = document.getElementById("navCollapse");
  if (!navCollapse || document.getElementById("themeToggleBtn")) return;

  const btn = document.createElement("button");
  btn.id = "themeToggleBtn";
  btn.type = "button";
  btn.title = "Basculer mode clair / sombre";
  btn.setAttribute("aria-label", "Basculer mode clair / sombre");

  const updateIcon = () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    btn.innerHTML = isDark ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-stars-fill"></i>';
  };
  updateIcon();

  btn.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("portfolioTheme", next);
    updateIcon();
    window.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
  });

  const actionGroup = navCollapse.querySelector(".d-flex") || navCollapse.querySelector(".navbar-nav");
  if (actionGroup) {
    if (actionGroup.tagName === "UL") {
      const li = document.createElement("li");
      li.className = "nav-item ms-lg-2 mt-2 mt-lg-0";
      li.appendChild(btn);
      actionGroup.appendChild(li);
    } else {
      actionGroup.prepend(btn);
    }
  }
}

/* ================= BULLES LIQUID GLASS ================= */
function initLiquidGlassTracks() {
  const configs = [
    { container: "#navCollapse .navbar-nav", items: ".nav-link", activeSel: ".nav-link.active" },
    { container: ".liquid-dock", items: ".btn", activeSel: ".btn.is-active" },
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

      let lastX = null;
      let timer = null;

      const moveTo = (target, stretch = true) => {
        if (!target || target.offsetWidth === 0) return;
        const tr = track.getBoundingClientRect();
        const r = target.getBoundingClientRect();
        const x = r.left - tr.left;
        const y = r.top - tr.top;
        const moved = lastX !== null && Math.abs(x - lastX) > 6;
        lastX = x;

        bubble.style.opacity = "1";
        bubble.style.width = `${r.width}px`;
        bubble.style.height = `${r.height}px`;

        if (stretch && moved) {
          bubble.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(1.06) scaleY(0.93)`;
          clearTimeout(timer);
          timer = setTimeout(() => {
            bubble.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(1) scaleY(1)`;
          }, 140);
        } else {
          bubble.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(1) scaleY(1)`;
        }
      };

      const getActive = () => track.querySelector(activeSel) || targets[0];
      requestAnimationFrame(() => moveTo(getActive(), false));

      targets.forEach((btn) => {
        btn.addEventListener("mouseenter", () => moveTo(btn, true));
        btn.addEventListener("focus", () => moveTo(btn, true));
        btn.addEventListener("click", () => setTimeout(() => moveTo(btn, true), 20));
      });
      track.addEventListener("mouseleave", () => moveTo(getActive(), true));
      window.addEventListener("resize", () => moveTo(getActive(), false));
    });
  });
}

/* ================= MODÈLE 3D INTERACTIF AVEC OMBRE DYNAMIQUE ================= */
function initHero3DModel() {
  const canvas = document.getElementById("hero3dCanvas");
  const container = canvas.parentElement;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 2.3, 7.6);
  camera.lookAt(0, 0.25, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // Lumières (adaptées au mode clair / sombre)
  const ambientLight = new THREE.AmbientLight(0xfff8ee, 0.75);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfff1d6, 1.25);
  dirLight.position.set(4.5, 7.5, 4.5);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 1024;
  dirLight.shadow.mapSize.height = 1024;
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 22;
  dirLight.shadow.camera.left = -4.5;
  dirLight.shadow.camera.right = 4.5;
  dirLight.shadow.camera.top = 4.5;
  dirLight.shadow.camera.bottom = -4.5;
  dirLight.shadow.radius = 4;
  scene.add(dirLight);

  const rimLight = new THREE.DirectionalLight(0x64d2ff, 0.4);
  rimLight.position.set(-5, 3, -4);
  scene.add(rimLight);

  // Sol transparent qui attrape uniquement la vraie ombre douce
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.22 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), shadowMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.65;
  ground.receiveShadow = true;
  scene.add(ground);

  // Groupe principal du modèle 3D (Homelab / Core Réseau)
  const sculpture = new THREE.Group();
  scene.add(sculpture);

  // Matériaux
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x243b2e, roughness: 0.35, metalness: 0.2 });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xeae5d9, roughness: 0.45, metalness: 0.1 });
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xd96b38, roughness: 0.22, metalness: 0.35, flatShading: true });
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x2c5c43, roughness: 0.3, metalness: 0.5 });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 0.9 });

  // 3 lames serveur empilées (Homelab)
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.34, 1.55), i === 1 ? plateMat : bodyMat);
    blade.position.y = -0.85 + i * 0.44;
    blade.castShadow = true;
    blade.receiveShadow = true;
    sculpture.add(blade);

    // Petite LED d'état en façade
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), ledMat);
    led.position.set(0.82, -0.85 + i * 0.44, 0.79);
    sculpture.add(led);
  }

  // Noyau géométrique (Icosaèdre) qui flotte au-dessus du serveur
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 0), coreMat);
  core.position.y = 1.05;
  core.castShadow = true;
  core.receiveShadow = true;
  sculpture.add(core);

  // Anneau d'orbite réseau incliné
  const orbitGroup = new THREE.Group();
  orbitGroup.position.y = 1.05;
  sculpture.add(orbitGroup);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.032, 16, 80), ringMat);
  ring.rotation.x = Math.PI / 2.6;
  ring.castShadow = true;
  orbitGroup.add(ring);

  // 2 satellites (nœuds réseau) sur l'anneau
  const sat1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 20), plateMat);
  sat1.position.set(1.38, 0, 0);
  sat1.castShadow = true;
  const sat2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 20), ledMat);
  sat2.position.set(-1.38, 0, 0);
  sat2.castShadow = true;
  ring.add(sat1, sat2);

  // Adaptation des matériaux & ombres au mode Clair / Sombre
  const apply3DTheme = () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      ambientLight.color.setHex(0xcfe8dc);
      ambientLight.intensity = 0.65;
      dirLight.color.setHex(0xffd7a8);
      dirLight.intensity = 1.15;
      rimLight.color.setHex(0x4ade80);
      rimLight.intensity = 0.65;
      shadowMat.opacity = 0.48;
      bodyMat.color.setHex(0x1f2d26);
      plateMat.color.setHex(0x2f4339);
      coreMat.color.setHex(0xf59e0b);
      ringMat.color.setHex(0x4ade80);
    } else {
      ambientLight.color.setHex(0xfff8ee);
      ambientLight.intensity = 0.8;
      dirLight.color.setHex(0xfff1d6);
      dirLight.intensity = 1.3;
      rimLight.color.setHex(0x93c5fd);
      rimLight.intensity = 0.35;
      shadowMat.opacity = 0.2;
      bodyMat.color.setHex(0x1f4d36);
      plateMat.color.setHex(0xf1ece1);
      coreMat.color.setHex(0xd96b38);
      ringMat.color.setHex(0x2e6649);
    }
  };

  apply3DTheme();
  window.addEventListener("themechange", apply3DTheme);

  // Interaction souris + glisser pour orienter le modèle ET faire bouger l'ombre
  let targetRotY = -0.35;
  let targetRotX = 0.12;
  let lightTargetX = 4.5;
  let isDragging = false;
  let prevX = 0;
  let prevY = 0;

  window.addEventListener("mousemove", (e) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    if (!isDragging) {
      targetRotY = nx * 0.55;
      targetRotX = ny * 0.22;
    }
    // La lumière suit doucement la souris pour faire glisser l'ombre au sol
    lightTargetX = 3.5 + nx * 3.8;
  });

  container.addEventListener("pointerdown", (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    targetRotY += (e.clientX - prevX) * 0.012;
    targetRotX = Math.max(-0.5, Math.min(0.6, targetRotX + (e.clientY - prevY) * 0.008));
    prevX = e.clientX;
    prevY = e.clientY;
  });

  window.addEventListener("pointerup", () => { isDragging = false; });

  window.addEventListener("resize", () => {
    if (!container.clientWidth) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Lévitation douce (l'ombre au sol s'étire/se rétracte naturellement avec la hauteur)
    sculpture.position.y = Math.sin(t * 1.4) * 0.14;
    sculpture.rotation.y += (targetRotY - sculpture.rotation.y) * 0.06;
    sculpture.rotation.x += (targetRotX - sculpture.rotation.x) * 0.06;

    // Rotation continue du noyau & de l'orbite
    core.rotation.y = t * 0.65;
    core.rotation.x = Math.sin(t * 0.5) * 0.25;
    core.position.y = 1.05 + Math.sin(t * 2.1) * 0.08;
    ring.rotation.z = t * 0.55;

    // Déplacement fluide de la source lumineuse -> ombre dynamique
    dirLight.position.x += (lightTargetX - dirLight.position.x) * 0.05;

    renderer.render(scene, camera);
  }
  animate();
}

/* ================= PAYSAGE PANORAMIQUE TRAMÉ FAÇON PLAIT ================= */
function initPlaitLandscape() {
  const canvas = document.getElementById("plaitLandscapeCanvas");
  const ctx = canvas.getContext("2d");

  function drawLandscape() {
    const w = canvas.width = canvas.parentElement.clientWidth || 1200;
    const h = canvas.height = canvas.parentElement.clientHeight || 310;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    // 1. Ciel dégradé (soleil doré vs nuit étoilée)
    const sky = ctx.createLinearGradient(0, 0, w * 0.85, h * 0.65);
    if (isDark) {
      sky.addColorStop(0, "#0c100e");
      sky.addColorStop(0.55, "#172520");
      sky.addColorStop(1, "#253a30");
    } else {
      sky.addColorStop(0, "#faf7f0");
      sky.addColorStop(0.55, "#f3e6cf");
      sky.addColorStop(1, "#fde1b4");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Halo soleil / lune à droite
    const sunX = w * 0.82;
    const sunY = h * 0.22;
    const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, w * 0.28);
    glow.addColorStop(0, isDark ? "rgba(216, 243, 220, 0.35)" : "rgba(255, 246, 214, 0.92)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Étoiles en mode sombre
    if (isDark) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 197) % w);
        const sy = ((i * 73) % (h * 0.35));
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }
    }

    // 2. Chaînes de collines successives
    const drawHill = (baseY, amp, freq, phase, color) => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 12) {
        const y = baseY + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.55) * (amp * 0.45);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    if (isDark) {
      drawHill(h * 0.34, 24, 0.0045, 0.6, "#1b2822");
      drawHill(h * 0.47, 26, 0.0055, 2.2, "#1f3228");
      drawHill(h * 0.62, 28, 0.005, 4.1, "#182b20");
    } else {
      drawHill(h * 0.34, 24, 0.0045, 0.6, "#c9d2c2");
      drawHill(h * 0.47, 26, 0.0055, 2.2, "#9eae78");
      drawHill(h * 0.62, 28, 0.005, 4.1, "#7b9146");
    }

    // 3. Rivière sinueuse qui reflète la lumière
    ctx.beginPath();
    ctx.moveTo(w * 0.56, h * 0.48);
    ctx.bezierCurveTo(w * 0.72, h * 0.54, w * 0.52, h * 0.68, w * 0.88, h * 0.86);
    ctx.lineTo(w * 0.98, h * 0.86);
    ctx.bezierCurveTo(w * 0.62, h * 0.66, w * 0.78, h * 0.54, w * 0.61, h * 0.48);
    ctx.closePath();
    ctx.fillStyle = isDark ? "rgba(167, 219, 198, 0.35)" : "rgba(255, 244, 214, 0.82)";
    ctx.fill();

    // 4. Colline de premier plan avec la petite maison sur la crête
    drawHill(h * 0.74, 24, 0.0042, 0.8, isDark ? "#122118" : "#5e7430");
    drawHill(h * 0.87, 16, 0.006, 3.0, isDark ? "#0d1812" : "#3f5321");

    // Maison minimaliste sur la colline gauche (clin d'œil Plait)
    const hx = w * 0.34;
    const hy = h * 0.68;
    ctx.fillStyle = isDark ? "#232b26" : "#efe9dc";
    ctx.fillRect(hx, hy, 34, 20);
    ctx.beginPath();
    ctx.moveTo(hx - 4, hy);
    ctx.lineTo(hx + 17, hy - 14);
    ctx.lineTo(hx + 38, hy);
    ctx.closePath();
    ctx.fillStyle = isDark ? "#171c19" : "#6c5243";
    ctx.fill();

    // Fenêtres (allumées chaudement en mode sombre !)
    ctx.fillStyle = isDark ? "#fbbf24" : "#4a5d4e";
    ctx.fillRect(hx + 6, hy + 6, 6, 6);
    ctx.fillRect(hx + 20, hy + 6, 6, 6);

    // 5. Texture tramée douce (effet dither / gravure de la capture)
    ctx.fillStyle = isDark ? "rgba(0, 0, 0, 0.16)" : "rgba(28, 36, 24, 0.065)";
    for (let y = 0; y < h; y += 4) {
      for (let x = (y % 8 === 0 ? 0 : 2); x < w; x += 4) {
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }
  }

  drawLandscape();
  window.addEventListener("resize", drawLandscape);
  window.addEventListener("themechange", drawLandscape);
}