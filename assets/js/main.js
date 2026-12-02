document.addEventListener("DOMContentLoaded", () => {
  // 1. Année footer
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // 2. Scroll Navbar & BackToTop
  const navbar = document.getElementById("mainNavbar");
  const backToTop = document.getElementById("backToTop");
  window.addEventListener("scroll", () => {
    navbar?.classList.toggle("scrolled", window.scrollY > 24);
    if (backToTop) backToTop.style.display = window.scrollY > 300 ? "inline-flex" : "none";
  });
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // 3. Animations d'apparition (.reveal)
  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("active"); }),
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

  // 5. Recherche instantanée dans les AC
  const searchInput = document.getElementById("acSearchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase().trim();
      document.querySelectorAll(".accordion-item").forEach((item) => {
        item.style.display = item.textContent.toLowerCase().includes(q) ? "" : "none";
      });
    });
  }

  // 6. Filtres de projets sur projets.html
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

  // 7. Placeholder propre pour les captures BUT 2 en cours d'ajout
  document.querySelectorAll("#sectionLevelBut2 .zoomable-image").forEach((img) => {
    const replace = () => {
      const box = document.createElement("div");
      box.className = "p-3 text-muted small d-flex align-items-center justify-content-center gap-2";
      box.style.cssText = "background: rgba(0, 0, 0, 0.03); border: 1px dashed rgba(0, 0, 0, 0.14); border-radius: 14px; min-height: 90px;";
      box.innerHTML = '<i class="bi bi-hourglass-split text-primary"></i> <span>Capture technique BUT 2 en cours d’intégration</span>';
      img.replaceWith(box);
    };
    img.addEventListener("error", replace);
    if (img.complete && img.naturalWidth === 0) replace();
  });

  // 8. Lightbox pour agrandir les captures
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

  // 9. Activation automatique des bulles Liquid Glass glissantes partout sur le site
  initLiquidGlassTracks();
});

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
      let glideTimer = null;

      const moveTo = (target, animateStretch = true) => {
        if (!target || target.offsetWidth === 0) return;
        const trackRect = track.getBoundingClientRect();
        const rect = target.getBoundingClientRect();
        const x = rect.left - trackRect.left;
        const y = rect.top - trackRect.top;

        // Étirement liquide subtil lors du déplacement d'un bouton à un autre
        const moved = lastX !== null && Math.abs(x - lastX) > 6;
        lastX = x;

        bubble.style.opacity = "1";
        bubble.style.width = `${rect.width}px`;
        bubble.style.height = `${rect.height}px`;

        if (animateStretch && moved) {
          bubble.classList.add("is-gliding");
          bubble.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(1.07) scaleY(0.92)`;
          clearTimeout(glideTimer);
          glideTimer = setTimeout(() => {
            bubble.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(1) scaleY(1)`;
            bubble.classList.remove("is-gliding");
          }, 150);
        } else {
          bubble.style.transform = `translate3d(${x}px, ${y}px, 0) scaleX(1) scaleY(1)`;
        }
      };

      const getActive = () => track.querySelector(activeSel) || targets[0];

      // Position initiale
      requestAnimationFrame(() => moveTo(getActive(), false));

      // La bulle suit le bouton survolé avec glissement liquide
      targets.forEach((btn) => {
        btn.addEventListener("mouseenter", () => moveTo(btn, true));
        btn.addEventListener("focus", () => moveTo(btn, true));
        btn.addEventListener("click", () => {
          setTimeout(() => moveTo(btn, true), 20);
        });
      });

      // Quand la souris quitte la barre, la bulle revient se poser sur le bouton actif
      track.addEventListener("mouseleave", () => {
        moveTo(getActive(), true);
      });

      window.addEventListener("resize", () => moveTo(getActive(), false));
    });
  });
}
