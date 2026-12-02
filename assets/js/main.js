document.addEventListener("DOMContentLoaded", () => {
  // 1. Année automatique dans le footer
  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // 2. Effet de scroll sur la Navbar et bouton BackToTop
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
        "background: rgba(16, 185, 129, 0.06); border: 1px dashed rgba(16, 185, 129, 0.35); min-height: 90px; font-family: 'JetBrains Mono', monospace;";
      placeholder.innerHTML =
        '<i class="bi bi-hourglass-split text-primary"></i> <span>[ TRACE_BUT2 : EN COURS D’INTÉGRATION ]</span>';
      img.replaceWith(placeholder);
    };

    img.addEventListener("error", replaceWithPlaceholder);
    if (img.complete && img.naturalWidth === 0) {
      replaceWithPlaceholder();
    }
  });

  // 8. Lightbox pour agrandir les traces (images)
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

  // 9. Fond Canvas ASCII réseau interactif + Toggle [ FX: ON / OFF ]
  initAsciiBackground();
});

function initAsciiBackground() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let fxEnabled = localStorage.getItem("asciiFx") !== "off" && !prefersReduced;

  // Création du canvas en arrière-plan
  const canvas = document.createElement("canvas");
  canvas.id = "ascii-bg";
  if (!fxEnabled) canvas.classList.add("fx-off");
  document.body.prepend(canvas);

  // Injection automatique du bouton toggle dans la navbar
  const navList = document.querySelector("#navCollapse .navbar-nav");
  if (navList) {
    const li = document.createElement("li");
    li.className = "nav-item ms-lg-2 mt-2 mt-lg-0";
    const btn = document.createElement("button");
    btn.id = "asciiToggleBtn";
    btn.type = "button";
    btn.title = "Activer ou couper l'animation ASCII de fond";
    const updateBtn = () => {
      btn.textContent = fxEnabled ? "[ FX: ON ]" : "[ FX: OFF ]";
      btn.classList.toggle("is-off", !fxEnabled);
    };
    updateBtn();

    btn.addEventListener("click", () => {
      fxEnabled = !fxEnabled;
      localStorage.setItem("asciiFx", fxEnabled ? "on" : "off");
      canvas.classList.toggle("fx-off", !fxEnabled);
      updateBtn();
      if (fxEnabled) requestAnimationFrame(draw);
    });

    li.appendChild(btn);
    navList.appendChild(li);
  }

  const ctx = canvas.getContext("2d");
  const chars = "0123456789ABCDEF.:/+-#><";
  const fontSize = 15;
  let cols = 0;
  let drops = [];
  let mouse = { x: -999, y: -999 };
  let lastFrame = 0;

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    cols = Math.ceil(canvas.width / (fontSize * 1.4));
    drops = Array.from({ length: cols }, () => Math.random() * -40);
  };

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  function draw(timestamp) {
    if (!fxEnabled) return;
    // Bridé à ~16 FPS pour rester ultra léger sur CPU/batterie
    if (timestamp - lastFrame < 62) {
      requestAnimationFrame(draw);
      return;
    }
    lastFrame = timestamp;

    ctx.fillStyle = "rgba(4, 6, 10, 0.14)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;

    for (let i = 0; i < drops.length; i++) {
      const x = i * fontSize * 1.4;
      const y = drops[i] * fontSize;
      const char = chars[Math.floor(Math.random() * chars.length)];

      const dist = Math.hypot(x - mouse.x, y - mouse.y);
      if (dist < 110) {
        ctx.fillStyle = "#38bdf8"; // Cyan autour du curseur
      } else {
        ctx.fillStyle = Math.random() > 0.92 ? "#a78bfa" : "#10b981";
      }

      ctx.fillText(char, x, y);

      if (y > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i] += 0.85;
    }

    requestAnimationFrame(draw);
  }

  if (fxEnabled) {
    requestAnimationFrame(draw);
  }
}