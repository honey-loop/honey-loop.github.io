// ==========================================================================
// Honey Loop Official Site — main.js
//
// 使っているオープンソースのライブラリ(どちらも MIT ライセンス、js/vendor/ に同梱):
//   - Lenis (github.com/darkroomengineering/lenis) … なめらかなスクロール
//   - Rough Notation (github.com/rough-stuff/rough-notation) … 手描き風の下線
// どちらも読み込めなかった場合は、その演出だけ省いて普通に動く。
// ==========================================================================

const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initNavToggle();
  initHeroImage();
  initSmoothScroll();
  initReveal();
  initUnderlines();
  initCountdown();
  initFooterYear();
});

// --- header: add background once the page is scrolled --------------------------------
// ヒーローが無いページ(music.html・曲個別ページ)では最初から scrolled 状態にする
function initHeader() {
  const header = document.getElementById("siteHeader");
  const hero = document.querySelector(".hero");
  const threshold = () => (hero ? 24 : -1);
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > threshold());
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
}

// --- hero image: fall back to a gradient if the photo hasn't been added yet ----------
function initHeroImage() {
  const media = document.querySelector(".hero-media");
  const img = document.getElementById("heroImage");
  if (!media || !img) return;

  const showFallback = () => media.classList.add("no-photo");

  if (img.complete) {
    if (img.naturalWidth === 0) showFallback();
  } else {
    img.addEventListener("error", showFallback);
  }

  document.querySelectorAll(".profile-img").forEach((el) => {
    el.addEventListener("error", () => { el.style.display = "none"; });
  });
}

// --- smooth scroll (Lenis) + ページ内リンク ---------------------------------------------
function initSmoothScroll() {
  let lenis = null;

  if (!REDUCED_MOTION && typeof window.Lenis === "function") {
    try {
      lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    } catch (e) {
      lenis = null;
    }
  }

  const headerHeight = () => {
    const header = document.getElementById("siteHeader");
    return header ? header.offsetHeight : 0;
  };

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      const offset = id === "#top" ? 0 : -headerHeight();
      if (lenis) {
        lenis.scrollTo(target, { offset });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: REDUCED_MOTION ? "auto" : "smooth" });
      }
      history.replaceState(null, "", id);
    });
  });
}

// --- fade/slide-in reveal for sections as they scroll into view ----------------------
function initReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

// --- 見出しに手描き風の下線を引く (Rough Notation) -----------------------------------
function initUnderlines() {
  const targets = document.querySelectorAll(".js-underline");
  if (!targets.length || !window.RoughNotation || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        // 見出しのフェードインが落ち着いてから線を引く(位置がずれないように)
        setTimeout(() => {
          try {
            window.RoughNotation.annotate(entry.target, {
              type: "underline",
              color: "#fdb515",
              strokeWidth: 3,
              padding: 2,
              iterations: 2,
              animate: !REDUCED_MOTION,
              animationDuration: 900,
            }).show();
          } catch (e) {}
        }, REDUCED_MOTION ? 0 : 950);
      });
    },
    { threshold: 0.6 }
  );

  targets.forEach((el) => observer.observe(el));
}

// --- mobile nav toggle ----------------------------------------------------
function initNavToggle() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

// --- release countdown -----------------------------------------------------
function initCountdown() {
  const el = document.getElementById("countdown");
  if (!el) return;

  const target = new Date(el.dataset.target).getTime();
  const note = document.getElementById("releaseNote");
  const dEl = document.getElementById("cd-days");
  const hEl = document.getElementById("cd-hours");
  const mEl = document.getElementById("cd-mins");
  const sEl = document.getElementById("cd-secs");

  function tick() {
    const diff = target - Date.now();

    if (diff <= 0) {
      el.style.display = "none";
      note.textContent = "Out now!";
      clearInterval(timer);
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    dEl.textContent = String(days).padStart(2, "0");
    hEl.textContent = String(hours).padStart(2, "0");
    mEl.textContent = String(mins).padStart(2, "0");
    sEl.textContent = String(secs).padStart(2, "0");
  }

  const timer = setInterval(tick, 1000);
  tick();
}

// --- footer year ------------------------------------------------------------
function initFooterYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
}
