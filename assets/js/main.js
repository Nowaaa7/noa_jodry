document.addEventListener("DOMContentLoaded", () => {
  // 1. Sphères lumineuses Liquid Aurora en arrière-plan
  if (!document.querySelector(".liquid-ambient")) {
    const ambient = document.createElement("div");
    ambient.className = "liquid-ambient";
    ambient.setAttribute("aria-hidden", "true");
    ambient.innerHTML = '<div class="liquid-orb orb-1"></div><div class="liquid-orb orb-2"></div><div class="liquid-orb orb-3"></div>';
    document.body.prepend(ambient);
  }

  // 2. Année footer
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // 3. Scroll Navbar & BackToTop
  const navbar = document.getElementById("mainNavbar");
  const backToTop = document.getElementById("backToTop");
  window.addEventListener("scroll", () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 30);
    if (backToTop) backToTop.style.display = window.scrollY > 300 ? "inline-flex" : "none";
  });
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // 4. Reveal au scroll
  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("active"); }),
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // 5. Switcher BUT1 / BUT2
  const btnBut1 = document.getElementById("btnLevelBut1");
  const btnBut2 = document.getElementById("btnLevelBut2");
  const sectionBut1 = document.getElementById("sectionLevelBut1");
  const sectionBut2 = document.getElementById("sectionLevelBut2");
  if (btnBut1 && btnBut2 && sectionBut1 && sectionBut2) {
    btnBut1.addEventListener("click", () => {
      btnBut1.classList.add("active-but1"); btnBut2.classList.remove("active-but2");
      sectionBut1.classList.remove("d-none"); sectionBut2.classList.add("d-none");
    });
    btnBut2.addEventListener("click", () => {
      btnBut2.classList.add("active-but2"); btnBut1.classList.remove("active-but1");
      sectionBut2.classList.remove("d-none"); sectionBut1.classList.add("d-none");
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

  // 7. Filtres projets (Segmented Control)
  const filterBtns = document.querySelectorAll(".project-filter-btn");
  const projectItems = document.querySelectorAll(".project-item");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => { b.classList.remove("btn-primary"); b.classList.add("btn-outline-light"); });
      btn.classList.remove("btn-outline-light"); btn.classList.add("btn-primary");
      const val = btn.getAttribute("data-filter");
      projectItems.forEach((item) => {
        item.style.display = (val === "all" || item.getAttribute("data-category").includes(val)) ? "" : "none";
      });
    });
  });

  // 8. Placeholder propre pour traces BUT 2 en attente
  document.querySelectorAll("#sectionLevelBut2 .zoomable-image").forEach((img) => {
    const replace = () => {
      const box = document.createElement("div");
      box.className = "p-3 text-muted small d-flex align-items-center justify-content-center gap-2";
      box.style.cssText = "background: rgba(255,255,255,0.04); border: 1px dashed rgba(255,255,255,0.16); border-radius: 14px; min-height: 90px;";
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
      img.addEventListener("click", () => { lightboxImg.src = img.src; lightboxImg.alt = img.alt; lightbox.classList.add("active"); });
    });
    const close = () => { lightbox.classList.remove("active"); lightboxImg.src = ""; };
    lightboxClose?.addEventListener("click", close);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && lightbox.classList.contains("active")) close(); });
  }

  // 10. Reflet spéculaire au survol des cartes de verre
  document.querySelectorAll(".card, .glass-card, .profile-card, .sticky-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // 11. Menu Ambiance (Liquid Pur par défaut + fonds ASCII optionnels)
  initLiquidAmbianceMenu();
});

function initLiquidAmbianceMenu() {
  const MODES = [
    { id: "pure", label: "Liquid Glass Pur", tag: "CLEAN" },
    { id: "wave", label: "Vague Glacée ASCII", tag: "ONDE" },
    { id: "network", label: "Constellation Réseau", tag: "NET" },
    { id: "matrix", label: "Flux Hexadécimal", tag: "HEX" }
  ];

  let currentMode = localStorage.getItem("liquidBgMode") || "pure";
  let opacityVal = parseFloat(localStorage.getItem("liquidBgOpacity") || "0.4");
  if (!MODES.some((m) => m.id === currentMode)) currentMode = "pure";

  const canvas = document.createElement("canvas");
  canvas.id = "ascii-bg";
  canvas.style.cssText = `position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;opacity:${currentMode === "pure" ? 0 : opacityVal};`;
  document.body.prepend(canvas);

  const ctx = canvas.getContext("2d");
  let mouse = { x: -999, y: -999 }, animId = null, lastFrame = 0, drops = [], nodes = [];

  const setup = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    drops = Array.from({ length: Math.ceil(canvas.width / 22) }, () => Math.random() * -40);
    const n = Math.min(45, Math.max(18, Math.floor((canvas.width * canvas.height) / 32000)));
    const g = ["·", "+", "◦", "×"];
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.45, vy: (Math.random() - 0.5) * 0.45,
      glyph: g[Math.floor(Math.random() * g.length)]
    }));
  };
  setup();
  window.addEventListener("resize", setup);
  window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });

  const navList = document.querySelector("#navCollapse .navbar-nav");
  let menuBtn = null, optionBtns = [];
  if (navList) {
    const li = document.createElement("li");
    li.className = "nav-item ascii-menu-wrapper ms-lg-2 mt-2 mt-lg-0";
    menuBtn = document.createElement("button");
    menuBtn.id = "asciiMenuBtn"; menuBtn.type = "button";

    const panel = document.createElement("div");
    panel.className = "ascii-menu-panel";
    panel.innerHTML = `
      <div class="ascii-menu-header"><span><i class="bi bi-droplet-half text-primary me-1"></i> Ambiance</span><span>Liquid Glass</span></div>
      <div class="ascii-options-list"></div>
      <div class="ascii-slider-box">
        <label for="asciiOpacitySlider"><span>Opacité ASCII</span><span id="asciiOpacityValue">${Math.round(opacityVal * 100)}%</span></label>
        <input id="asciiOpacitySlider" type="range" min="10" max="85" value="${Math.round(opacityVal * 100)}">
      </div>`;

    const list = panel.querySelector(".ascii-options-list");
    MODES.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ascii-option-btn"; b.dataset.mode = m.id;
      b.innerHTML = `<span>${m.label}</span><span class="ascii-option-tag">${m.tag}</span>`;
      b.addEventListener("click", () => setMode(m.id));
      list.appendChild(b); optionBtns.push(b);
    });

    const slider = panel.querySelector("#asciiOpacitySlider");
    const sliderVal = panel.querySelector("#asciiOpacityValue");
    slider.addEventListener("input", (e) => {
      opacityVal = parseInt(e.target.value, 10) / 100;
      sliderVal.textContent = `${e.target.value}%`;
      localStorage.setItem("liquidBgOpacity", opacityVal.toString());
      if (currentMode !== "pure") canvas.style.opacity = opacityVal;
    });

    menuBtn.addEventListener("click", (e) => { e.stopPropagation(); const open = panel.classList.toggle("show"); menuBtn.classList.toggle("open", open); });
    panel.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", () => { panel.classList.remove("show"); menuBtn.classList.remove("open"); });

    li.appendChild(menuBtn); li.appendChild(panel); navList.appendChild(li);
  }

  function updateUI() {
    const active = MODES.find((m) => m.id === currentMode) || MODES[0];
    if (menuBtn) menuBtn.innerHTML = `<i class="bi bi-sliders2"></i> ${active.tag}`;
    optionBtns.forEach((b) => b.classList.toggle("active", b.dataset.mode === currentMode));
  }

  function setMode(mode) {
    currentMode = mode; localStorage.setItem("liquidBgMode", currentMode); updateUI();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (currentMode === "pure") {
      canvas.style.opacity = "0"; if (animId) cancelAnimationFrame(animId); animId = null;
    } else {
      canvas.style.opacity = opacityVal; if (!animId) animId = requestAnimationFrame(render);
    }
  }

  function drawWave(time) {
    const ramp = " .·:-=+*", cell = 28, cols = Math.ceil(canvas.width / cell), rows = Math.ceil(canvas.height / cell), t = time * 0.001;
    ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.font = "12px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * cell + cell / 2, py = y * cell + cell / 2;
        const val = Math.sin(x * 0.14 + t) * 0.5 + Math.cos(y * 0.14 - t * 0.8) * 0.5;
        const d = Math.hypot(px - mouse.x, py - mouse.y), boost = d < 160 ? (1 - d / 160) * 0.6 : 0;
        const norm = Math.max(0, Math.min(1, (val + 1) / 2 + boost)), ch = ramp[Math.floor(norm * (ramp.length - 1))];
        if (ch === " ") continue;
        ctx.fillStyle = boost > 0.15 ? `rgba(100,210,255,${0.25 + boost * 0.65})` : `rgba(255,255,255,${0.08 + norm * 0.18})`;
        ctx.fillText(ch, px, py);
      }
    }
  }

  function drawNetwork() {
    ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.font = "13px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 20 || n.x > canvas.width - 20) n.vx *= -1;
      if (n.y < 20 || n.y > canvas.height - 20) n.vy *= -1;
    }
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 140) { ctx.strokeStyle = `rgba(100,210,255,${(1 - d / 140) * 0.24})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      }
      ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillText(a.glyph, a.x, a.y);
    }
  }

  function drawMatrix() {
    const chars = "0123456789ABCDEF";
    ctx.fillStyle = "rgba(5,8,17,0.16)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "13px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
    for (let i = 0; i < drops.length; i++) {
      const x = i * 22 + 11, y = drops[i] * 18;
      ctx.fillStyle = Math.random() > 0.85 ? "rgba(100,210,255,0.85)" : "rgba(255,255,255,0.34)";
      ctx.fillText(chars[Math.floor(Math.random() * chars.length)], x, y);
      if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i] += 0.65;
    }
  }

  function render(time) {
    if (currentMode === "pure") { animId = null; return; }
    if (time - lastFrame >= 48) {
      lastFrame = time;
      if (currentMode === "wave") drawWave(time);
      else if (currentMode === "network") drawNetwork();
      else if (currentMode === "matrix") drawMatrix();
    }
    animId = requestAnimationFrame(render);
  }

  updateUI();
  if (currentMode !== "pure") animId = requestAnimationFrame(render);
}
