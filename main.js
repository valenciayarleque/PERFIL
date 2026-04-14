(function () {
  "use strict";

  var doc = document.documentElement;
  var STORAGE_KEY = "perfil-theme";

  function getPreferredTheme() {
    if (localStorage.getItem(STORAGE_KEY)) {
      return localStorage.getItem(STORAGE_KEY);
    }
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function setTheme(theme) {
    doc.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }

  setTheme(getPreferredTheme());

  var themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = doc.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
    });
  }

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setTheme(e.matches ? "dark" : "light");
    }
  });

  var navToggle = document.getElementById("navToggle");
  var navMenu = document.getElementById("navMenu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      var open = navMenu.classList.toggle("is-open");
      navToggle.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open);
      navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });

    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navMenu.classList.remove("is-open");
        navToggle.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Abrir menú");
      });
    });
  }

  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  var footerBackTop = document.getElementById("footerBackTop");
  if (footerBackTop) {
    footerBackTop.addEventListener("click", function (e) {
      e.preventDefault();
      var instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, left: 0, behavior: instant ? "auto" : "smooth" });
      if (history.replaceState) {
        history.replaceState(null, "", "#inicio");
      } else {
        window.location.hash = "#inicio";
      }
    });
  }

  var copyBtn = document.getElementById("copyEmail");
  var feedback = document.getElementById("copyFeedback");
  if (copyBtn && feedback && navigator.clipboard && navigator.clipboard.writeText) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      if (!email) return;
      navigator.clipboard.writeText(email).then(function () {
        feedback.textContent = "Correo copiado al portapapeles.";
        window.setTimeout(function () {
          feedback.textContent = "";
        }, 2500);
      });
    });
  } else if (copyBtn && feedback) {
    copyBtn.addEventListener("click", function () {
      feedback.textContent = "Copiá el correo manualmente desde el enlace.";
    });
  }

  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav a[href^='#']");

  function setActiveNav() {
    var scrollPos = window.scrollY + 120;
    sections.forEach(function (section) {
      var top = section.offsetTop;
      var height = section.offsetHeight;
      var id = section.getAttribute("id");
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(function (link) {
          link.removeAttribute("aria-current");
          if (link.getAttribute("href") === "#" + id) {
            link.setAttribute("aria-current", "true");
          }
        });
      }
    });
  }

  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  var typingEl = document.getElementById("typingText");
  if (typingEl) {
    var raw = typingEl.getAttribute("data-phrases");
    var phrases = [];
    try {
      phrases = JSON.parse(raw || "[]");
    } catch (e) {
      phrases = ["Desarrollador Full Stack"];
    }

    var phraseIndex = 0;
    var charIndex = 0;
    var deleting = false;
    var pause = 0;

    function tick() {
      var current = phrases[phraseIndex] || "";
      if (pause > 0) {
        pause--;
        window.requestAnimationFrame(tick);
        return;
      }

      if (!deleting) {
        charIndex++;
        typingEl.textContent = current.slice(0, charIndex);
        if (charIndex >= current.length) {
          deleting = true;
          pause = 45;
        }
      } else {
        charIndex--;
        typingEl.textContent = current.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          pause = 12;
        }
      }

      var delay = deleting ? 28 : 42;
      window.setTimeout(tick, delay);
    }

    if (phrases.length && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      typingEl.textContent = phrases[0];
    } else if (phrases.length) {
      tick();
    }
  }

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translate3d(0, 0, 0) rotateX(0deg)";
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    document.querySelectorAll(".section").forEach(function (el) {
      el.style.opacity = "0";
      el.style.transform = "translate3d(0, 28px, -24px) rotateX(7deg)";
      el.style.transition = "opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)";
      observer.observe(el);
    });
  }

  var tiltRoot = document.getElementById("heroTiltRoot");
  var tiltInner = document.getElementById("heroTiltInner");
  if (
    tiltRoot &&
    tiltInner &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    window.matchMedia("(min-width: 769px)").matches
  ) {
    var maxTilt = 13;
    function onTiltMove(e) {
      var rect = tiltRoot.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      var rx = (-py * maxTilt * 2).toFixed(2);
      var ry = (px * maxTilt * 2).toFixed(2);
      tiltInner.style.transform =
        "rotateX(" + rx + "deg) rotateY(" + ry + "deg) translateZ(6px)";
    }
    function onTiltLeave() {
      tiltInner.style.transform = "rotateX(0deg) rotateY(0deg) translateZ(0)";
    }
    tiltRoot.addEventListener("mousemove", onTiltMove);
    tiltRoot.addEventListener("mouseleave", onTiltLeave);
  }
})();
