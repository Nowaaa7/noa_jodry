document.addEventListener("DOMContentLoaded", () => {
  // 1. Année automatique dans le footer
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // 2. Effet de scroll sur la Navbar flottante et bouton BackToTop
  const navbar = document.getElementById("mainNavbar");
  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 30);
    if (backToTop) backToTop.style.display = window.scrollY > 300 ? "inline-flex" : "none";
  });

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 3. Animations d'apparition (.reveal)
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("active");
      });
    },
    { threshold: 0.08 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // 4. Switcher BUT1 / BUT2 sur competences.html
  const btnBut1 = document.getElementById("btnLevelBut1");
  const btnBut2 = document.getElementById("btnLevelBut2");
  const sectionBut1 = document.getElementById("sectionLevelBut1");
  const sectionBut2 = document.getElementById("sectionLevelBut2");

  if (btnBut1 && btnBut2 && sectionBut1 && sectionBut2) {
    btnBut1.addEventListener("click", () => {
      btnBut1.classList.add("active-but1");
      btnBut2.classList.remove("active-but2");
      sectionBut1.classList.remove("d-none");
      sectionBut2.classList.add("d-none");
    });

    btnBut2.addEventListener("click", () => {
      btnBut2.classList.add("active-but2");
      btnBut1.classList.remove("active-but1");
      sectionBut2.classList.remove("d-none");
      sectionBut1.classList.add("d-none");
    });
  }

  // 5. Recherche instantanée dans les AC
  const searchInput = document.getElementById("acSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const query = e.target.value.toLowerCase().trim();
      document.querySelectorAll(".accordion-item").forEach((item) => {
        item.style.display = item.textContent.toLowerCase().includes(query) ? "" : "none";
      });
    });
  }

  // 6. Filtre par catégorie sur projets.html
  const filterBtns = document.querySelectorAll(".project-filter-btn");
  const projectItems = document.querySelectorAll(".project-item");

  if (filterBtns.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => {
          b.classList.remove("btn-primary");
          b.classList.add("btn-outline-light");
        });
        btn.classList.remove("btn-outline-light");
        btn.classList.add("btn-primary");

        const filterValue = btn.getAttribute("data-filter");
        projectItems.forEach((item) => {
          const category = item.getAttribute("data-category");
          item.style.display = (filterValue === "all" || category.includes(filterValue)) ? "" : "none";
        });
      });
    });
  }

  // 7. Gestion propre des traces BUT 2 manquantes
  document.querySelectorAll("#sectionLevelBut2 .zoomable-image").forEach((img) => {
    const replaceWithPlaceholder = () => {
      const placeholder = document.createElement("div");
      placeholder.className = "p-3 text-muted small d-flex align-items-center justify-content-center gap-2";
      placeholder.style.cssText =
        "background: rgba(225, 29, 72, 0.06); border: 1px dashed rgba(225, 29, 72, 0.35); border-radius: 14px; min-height: 90px;";
      placeholder.innerHTML =
        '<i class="bi bi-hourglass-split text-primary"></i> <span>Capture technique BUT 2 en cours d’intégration</span>';
      img.replaceWith(placeholder);
    };

    img.addEventListener("error", replaceWithPlaceholder);
    if (img.complete && img.naturalWidth === 0) replaceWithPlaceholder();
  });

  // 8. Lightbox pour agrandir les traces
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

    const closeLightbox = () => {
      lightbox.classList.remove("active");
      lightboxImg.src = "";
    };

    lightboxClose?.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("active")) closeLightbox();
    });
  }

  // 9. Effet Spotlight doux au survol des cartes Bento
  document.querySelectorAll(".card, .glass-card, .profile-card, .sticky-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // 10. Studio de fonds ASCII animés + Menu déroulant dans la navbar
  initAsciiBackgroundStudio();
});

function initAsciiBackgroundStudio() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MODES = [
    { id: "wave", label: "Vague Crimson", tag: "ONDE" },
    { id: "matrix", label: "Flux Hexadécimal", tag: "HEX" },
    { id: "network", label: "Constellation Nœuds", tag: "NET" },
    { id: "donut", label: "Tore 3D ASCII", tag: "3D" },
    { id: "off", label: "Désactivé", tag: "OFF" }
  ];

  let currentMode = localStorage.getItem("asciiBgMode") || (prefersReduced ? "off" : "wave");
  let opacityVal = parseFloat(localStorage.getItem("asciiBgOpacity") || "0.65");
  if (!MODES.some((m) => m.id === currentMode)) currentMode = "wave";

  // Création du canvas fixe
  const canvas = document.createElement("canvas");
  canvas.id = "ascii-bg";
  canvas.style.cssText =
    `position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; z-index: -1; pointer-events: none; opacity: ${currentMode === "off" ? 0 : opacityVal};`;
  document.body.prepend(canvas);

  const ctx = canvas.getContext("2d");
  let mouse = { x: -999, y: -999 };
  let animId = null;
  let lastFrame = 0;

  // Variables spécifiques aux modes
  let drops = [];
  let nodes = [];
  let angleA = 0;
  let angleB = 0;

  const setupModeState = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Reset Matrix
    const colWidth = 20;
    const colCount = Math.ceil(canvas.width / colWidth);
    drops = Array.from({ length: colCount }, () => Math.random() * -40);

    // Reset Network
    const nodeCount = Math.min(55, Math.max(24, Math.floor((canvas.width * canvas.height) / 26000)));
    const glyphs = ["[+]", "(•)", "<#>", "{*}", "[01]"];
    nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7,
      glyph: glyphs[Math.floor(Math.random() * glyphs.length)]
    }));
  };

  setupModeState();
  window.addEventListener("resize", setupModeState);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Injection du menu déroulant dans la navbar
  const navList = document.querySelector("#navCollapse .navbar-nav");
  let menuBtn = null;
  let optionBtns = [];

  if (navList) {
    const li = document.createElement("li");
    li.className = "nav-item ascii-menu-wrapper ms-lg-2 mt-2 mt-lg-0";

    menuBtn = document.createElement("button");
    menuBtn.id = "asciiMenuBtn";
    menuBtn.type = "button";
    menuBtn.setAttribute("aria-expanded", "false");

    const panel = document.createElement("div");
    panel.className = "ascii-menu-panel";
    panel.innerHTML = `
      <div class="ascii-menu-header">
        <span><i class="bi bi-stars text-primary me-1"></i> Fond ASCII Animé</span>
        <span>${MODES.length - 1} styles</span>
      </div>
      <div class="ascii-options-list"></div>
      <div class="ascii-slider-box">
        <label for="asciiOpacitySlider">
          <span>Intensité visuelle</span>
          <span id="asciiOpacityValue">${Math.round(opacityVal * 100)}%</span>
        </label>
        <input id="asciiOpacitySlider" type="range" min="15" max="100" value="${Math.round(opacityVal * 100)}">
      </div>
    `;

    const listContainer = panel.querySelector(".ascii-options-list");
    MODES.forEach((mode) => {
      const opt = document.createElement("button");
      opt.type = "button";
      opt.className = "ascii-option-btn";
      opt.dataset.mode = mode.id;
      opt.innerHTML = `<span>${mode.label}</span><span class="ascii-option-tag">${mode.tag}</span>`;
      opt.addEventListener("click", () => {
        setMode(mode.id);
      });
      listContainer.appendChild(opt);
      optionBtns.push(opt);
    });

    const slider = panel.querySelector("#asciiOpacitySlider");
    const sliderValLabel = panel.querySelector("#asciiOpacityValue");
    slider.addEventListener("input", (e) => {
      opacityVal = parseInt(e.target.value, 10) / 100;
      sliderValLabel.textContent = `${e.target.value}%`;
      localStorage.setItem("asciiBgOpacity", opacityVal.toString());
      if (currentMode !== "off") {
        canvas.style.opacity = opacityVal;
      }
    });

    menuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = panel.classList.toggle("show");
      menuBtn.classList.toggle("open", isOpen);
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    panel.addEventListener("click", (e) => e.stopPropagation());

    document.addEventListener("click", () => {
      panel.classList.remove("show");
      menuBtn.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        panel.classList.remove("show");
        menuBtn.classList.remove("open");
      }
    });

    li.appendChild(menuBtn);
    li.appendChild(panel);
    navList.appendChild(li);
  }

  function updateMenuUI() {
    const activeObj = MODES.find((m) => m.id === currentMode) || MODES[0];
    if (menuBtn) {
      menuBtn.innerHTML = `<i class="bi bi-sliders2"></i> Fond : ${activeObj.tag}`;
      menuBtn.classList.toggle("is-off", currentMode === "off");
    }
    optionBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === currentMode);
    });
  }

  function setMode(newMode) {
    currentMode = newMode;
    localStorage.setItem("asciiBgMode", currentMode);
    updateMenuUI();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (currentMode === "off") {
      canvas.style.opacity = "0";
      if (animId) cancelAnimationFrame(animId);
      animId = null;
    } else {
      canvas.style.opacity = opacityVal;
      if (!animId) animId = requestAnimationFrame(render);
    }
  }

  // --- RENDU 1 : VAGUE TOPOGRAPHIQUE ---
  function drawWave(time) {
    const ramp = " .·:-=+*#%@";
    const cell = 24;
    const cols = Math.ceil(canvas.width / cell);
    const rows = Math.ceil(canvas.height / cell);
    const t = time * 0.0012;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "13px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * cell + cell / 2;
        const py = y * cell + cell / 2;
        const val =
          Math.sin(x * 0.16 + t) * 0.45 +
          Math.cos(y * 0.14 - t * 0.85) * 0.35 +
          Math.sin((x + y) * 0.1 + t * 0.6) * 0.2;

        const dist = Math.hypot(px - mouse.x, py - mouse.y);
        const boost = dist < 170 ? (1 - dist / 170) * 0.75 : 0;
        const norm = Math.max(0, Math.min(1, (val + 1) / 2 + boost));
        const ch = ramp[Math.floor(norm * (ramp.length - 1))];
        if (ch === " ") continue;

        if (boost > 0.18) {
          ctx.fillStyle = `rgba(251, 113, 133, ${0.25 + boost * 0.75})`;
        } else if (norm > 0.68) {
          ctx.fillStyle = `rgba(225, 29, 72, ${0.18 + (norm - 0.68) * 0.65})`;
        } else {
          ctx.fillStyle = `rgba(161, 161, 170, ${0.08 + norm * 0.14})`;
        }
        ctx.fillText(ch, px, py);
      }
    }
  }

  // --- RENDU 2 : FLUX HEXADÉCIMAL ---
  function drawMatrix() {
    const chars = "0123456789ABCDEF<>/:+#";
    const colWidth = 20;
    const rowHeight = 18;

    ctx.fillStyle = "rgba(7, 7, 9, 0.16)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = "14px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";

    for (let i = 0; i < drops.length; i++) {
      const x = i * colWidth + colWidth / 2;
      const y = drops[i] * rowHeight;
      const ch = chars[Math.floor(Math.random() * chars.length)];
      const nearMouse = Math.hypot(x - mouse.x, y - mouse.y) < 130;

      if (nearMouse) {
        ctx.fillStyle = "#ffffff";
      } else if (Math.random() > 0.85) {
        ctx.fillStyle = "#fb7185";
      } else {
        ctx.fillStyle = "rgba(225, 29, 72, 0.72)";
      }

      ctx.fillText(ch, x, y);

      if (y > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i] += 0.75;
    }
  }

  // --- RENDU 3 : CONSTELLATION DE NŒUDS ASCII ---
  function drawNetwork() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "12px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 20 || n.x > canvas.width - 20) n.vx *= -1;
      if (n.y < 20 || n.y > canvas.height - 20) n.vy *= -1;
    }

    // Liens entre nœuds et avec la souris
    ctx.setLineDash([4, 5]);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      const dMouse = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dMouse < 190) {
        ctx.strokeStyle = `rgba(251, 113, 133, ${(1 - dMouse / 190) * 0.55})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 145) {
          ctx.strokeStyle = `rgba(225, 29, 72, ${(1 - d / 145) * 0.32})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);

    for (const n of nodes) {
      const dMouse = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      ctx.fillStyle = dMouse < 160 ? "#fda4af" : "rgba(225, 29, 72, 0.85)";
      ctx.fillText(n.glyph, n.x, n.y);
    }
  }

  // --- RENDU 4 : TORE 3D ASCII ---
  function drawDonut() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const charW = 11;
    const charH = 18;
    const cols = Math.floor(canvas.width / charW);
    const rows = Math.floor(canvas.height / charH);
    const size = cols * rows;
    const zBuffer = new Float32Array(size);
    const output = new Array(size).fill(" ");
    const lumChars = ".,-~:;=!*#$@";

    const R1 = 1;
    const R2 = 2;
    const K2 = 5.2;
    const K1 = Math.min(cols, rows * 1.6) * K2 * 0.24;

    const cosA = Math.cos(angleA);
    const sinA = Math.sin(angleA);
    const cosB = Math.cos(angleB);
    const sinB = Math.sin(angleB);

    for (let theta = 0; theta < 6.28; theta += 0.09) {
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      for (let phi = 0; phi < 6.28; phi += 0.03) {
        const cosP = Math.cos(phi);
        const sinP = Math.sin(phi);

        const circleX = R2 + R1 * cosT;
        const circleY = R1 * sinT;

        const x = circleX * (cosB * cosP + sinA * sinB * sinP) - circleY * cosA * sinB;
        const y = circleX * (sinB * cosP - sinA * cosB * sinP) + circleY * cosA * cosB;
        const z = K2 + cosA * circleX * sinP + circleY * sinA;
        const ooz = 1 / z;

        const xp = Math.floor(cols / 2 + K1 * ooz * x);
        const yp = Math.floor(rows / 2 - K1 * ooz * y * 0.55);

        const L =
          cosP * cosT * sinB -
          cosA * cosT * sinP -
          sinA * sinT +
          cosB * (cosA * sinT - cosT * sinA * sinP);

        if (L > 0 && xp >= 0 && xp < cols && yp >= 0 && yp < rows) {
          const idx = xp + yp * cols;
          if (ooz > zBuffer[idx]) {
            zBuffer[idx] = ooz;
            const lumIdx = Math.min(lumChars.length - 1, Math.floor(L * 8));
            output[idx] = lumChars[lumIdx];
          }
        }
      }
    }

    ctx.font = "13px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ch = output[x + y * cols];
        if (ch === " ") continue;
        const isBright = "#$@*!".includes(ch);
        ctx.fillStyle = isBright ? "rgba(251, 113, 133, 0.72)" : "rgba(225, 29, 72, 0.35)";
        ctx.fillText(ch, x * charW + charW / 2, y * charH + charH / 2);
      }
    }

    angleA += 0.035;
    angleB += 0.018;
  }

  function render(time) {
    if (currentMode === "off") {
      animId = null;
      return;
    }

    if (time - lastFrame >= 45) {
      lastFrame = time;
      if (currentMode === "wave") drawWave(time);
      else if (currentMode === "matrix") drawMatrix();
      else if (currentMode === "network") drawNetwork();
      else if (currentMode === "donut") drawDonut();
    }

    animId = requestAnimationFrame(render);
  }

  updateMenuUI();
  if (currentMode !== "off") {
    animId = requestAnimationFrame(render);
  }
}
