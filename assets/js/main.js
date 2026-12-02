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
});