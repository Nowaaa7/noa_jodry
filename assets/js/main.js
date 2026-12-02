document.addEventListener("DOMContentLoaded", () => {
  // 1. Année automatique dans le footer
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // 2. Effet de scroll sur la Navbar flottante et bouton BackToTop
  const navbar = document.getElementById("mainNavbar");
  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 30);
    if (backToTop) {
      backToTop.style.display = window.scrollY > 300 ? "inline-flex" : "none";
    }
  });

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // 3. Animations d'apparition (.reveal)
  const revealElements = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
        }
      });
    },
    { threshold: 0.08 }
  );
  revealElements.forEach((el) => revealObserver.observe(el));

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

  // 5. Recherche instantanée dans les AC (competences.html)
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
    if (img.complete && img.naturalWidth === 0) {
      replaceWithPlaceholder();
    }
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
      if (e.key === "Escape" && lightbox.classList.contains("active")) {
        closeLightbox();
      }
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
  // 10. Fond ASCII animé (vague topographique Crimson) + Toggle
  initCrimsonAsciiWave();
});

function initCrimsonAsciiWave() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let fxEnabled = localStorage.getItem("crimsonAsciiFx") !== "off" && !prefersReduced;

  const canvas = document.createElement("canvas");
  canvas.id = "ascii-bg";
  if (!fxEnabled) canvas.classList.add("fx-off");
  document.body.prepend(canvas);

  // Injection du bouton pilule dans la navbar flottante
  const navList = document.querySelector("#navCollapse .navbar-nav");
  if (navList) {
    const li = document.createElement("li");
    li.className = "nav-item ms-lg-2 mt-2 mt-lg-0";
    const btn = document.createElement("button");
    btn.id = "asciiToggleBtn";
    btn.type = "button";
    btn.title = "Activer ou désactiver le fond ASCII animé";

    const updateBtn = () => {
      btn.textContent = fxEnabled ? "FX: ON" : "FX: OFF";
      btn.classList.toggle("is-off", !fxEnabled);
    };
    updateBtn();

    btn.addEventListener("click", () => {
      fxEnabled = !fxEnabled;
      localStorage.setItem("crimsonAsciiFx", fxEnabled ? "on" : "off");
      canvas.classList.toggle("fx-off", !fxEnabled);
      updateBtn();
      if (fxEnabled) requestAnimationFrame(render);
    });

    li.appendChild(btn);
    navList.appendChild(li);
  }

  const ctx = canvas.getContext("2d");
  const ramp = " .·:-=+*#%@";
  const cell = 24;
  let cols = 0;
  let rows = 0;
  let mouse = { x: -999, y: -999 };
  let lastFrame = 0;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    cols = Math.ceil(canvas.width / cell);
    rows = Math.ceil(canvas.height / cell);
  };

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  function render(time) {
    if (!fxEnabled) return;
    if (time - lastFrame < 48) {
      requestAnimationFrame(render);
      return;
    }
    lastFrame = time;

    const t = time * 0.0012;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "13px 'JetBrains Mono', monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * cell + cell / 2;
        const py = y * cell + cell / 2;

        // Onde organique douce
        let val =
          Math.sin(x * 0.16 + t) * 0.45 +
          Math.cos(y * 0.14 - t * 0.85) * 0.35 +
          Math.sin((x + y) * 0.1 + t * 0.6) * 0.2;

        // Interaction douce avec le curseur
        const dist = Math.hypot(px - mouse.x, py - mouse.y);
        const boost = dist < 170 ? (1 - dist / 170) * 0.75 : 0;

        const norm = Math.max(0, Math.min(1, (val + 1) / 2 + boost));
        const idx = Math.floor(norm * (ramp.length - 1));
        const ch = ramp[idx];

        if (ch === " ") continue;

        if (boost > 0.18) {
          ctx.fillStyle = `rgba(251, 113, 133, ${0.22 + boost * 0.75})`; // Rose carmin au curseur
        } else if (norm > 0.68) {
          ctx.fillStyle = `rgba(225, 29, 72, ${0.14 + (norm - 0.68) * 0.6})`; // Crêtes rouge carmin
        } else {
          ctx.fillStyle = `rgba(161, 161, 170, ${0.06 + norm * 0.12})`; // Fond gris discret
        }

        ctx.fillText(ch, px, py);
      }
    }

    requestAnimationFrame(render);
  }

  if (fxEnabled) {
    requestAnimationFrame(render);
  }
 }