/* ==========================================================================
   Wedding Invitation Interactive Controller
   - Tap-to-open luxury envelope + instant background music playback
   - Floating gold shimmer particle canvas
   - Live countdown timer (10 Jan 2027, 9:00 AM MMT)
   - Vertical gallery lightbox with swipe & keyboard support
   - Gift account copy-to-clipboard with toast notification
   ========================================================================== */

(function () {
  "use strict";

  const envelopeScreen = document.getElementById("envelope-screen");
  const envelopeTrigger = document.getElementById("envelope-trigger");
  const waxSealBtn = document.getElementById("wax-seal-btn");
  const invitationApp = document.getElementById("invitation-app");
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const toastEl = document.getElementById("toast");

  let isOpened = false;
  let audioAvailable = true;
  let toastTimer = null;

  /* ------------------------------------------------------------------------
     Toast Helper
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2800);
  }

  /* ------------------------------------------------------------------------
     Background Music Controls
     ------------------------------------------------------------------------ */
  if (bgMusic) {
    bgMusic.addEventListener(
      "error",
      function () {
        audioAvailable = false;
        updateMusicToggleUI(false);
      },
      true
    );
  }

  function updateMusicToggleUI(isPlaying) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-paused", !isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
  }

  function startMusicOnUserTap() {
    if (!bgMusic || !audioAvailable) {
      updateMusicToggleUI(false);
      return;
    }

    bgMusic.loop = true;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(function () {
          updateMusicToggleUI(true);
        })
        .catch(function () {
          audioAvailable = false;
          updateMusicToggleUI(false);
        });
    } else {
      updateMusicToggleUI(!bgMusic.paused);
    }
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", function () {
      if (!bgMusic) return;
      if (!audioAvailable || bgMusic.error) {
        showToast("assets/audio/music.mp3 ဖိုင် ထည့်သွင်းပြီးပါက တေးသံဖွင့်နိုင်ပါမည်");
        updateMusicToggleUI(false);
        return;
      }

      if (bgMusic.paused) {
        bgMusic
          .play()
          .then(function () {
            updateMusicToggleUI(true);
          })
          .catch(function () {
            showToast("တေးသံဖွင့်၍ မရပါ");
            updateMusicToggleUI(false);
          });
      } else {
        bgMusic.pause();
        updateMusicToggleUI(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Envelope Opening Sequence
     ------------------------------------------------------------------------ */
  function openEnvelope() {
    if (isOpened) return;
    isOpened = true;

    // Start music synchronously inside tap gesture for mobile Safari/Chrome
    startMusicOnUserTap();

    envelopeTrigger.classList.add("is-opening");

    // Reveal main invitation sheet while envelope lifts
    setTimeout(function () {
      invitationApp.hidden = false;
      document.body.classList.remove("is-locked");
      window.scrollTo(0, 0);

      requestAnimationFrame(function () {
        invitationApp.classList.add("is-visible");
        observeRevealElements();
      });

      envelopeScreen.classList.add("is-fading");

      if (musicToggle) {
        musicToggle.hidden = false;
      }
    }, 520);

    // Cleanly hide envelope overlay after fade completes
    setTimeout(function () {
      envelopeScreen.hidden = true;
    }, 1350);
  }

  if (waxSealBtn) {
    waxSealBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      openEnvelope();
    });
  }

  if (envelopeTrigger) {
    envelopeTrigger.addEventListener("click", openEnvelope);
    envelopeTrigger.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openEnvelope();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  function observeRevealElements() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-inview");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Countdown Timer (Target: 10 Jan 2027, 9:00 AM MMT UTC+6:30)
     ------------------------------------------------------------------------ */
  function initCountdown() {
    const grid = document.querySelector(".countdown-grid");
    if (!grid) return;

    const targetIso = grid.getAttribute("data-target") || "2027-01-10T09:00:00+06:30";
    const targetMs = new Date(targetIso).getTime();

    const daysEl = document.getElementById("cd-days");
    const hoursEl = document.getElementById("cd-hours");
    const minutesEl = document.getElementById("cd-minutes");
    const secondsEl = document.getElementById("cd-seconds");
    const statusEl = document.getElementById("countdown-status");

    function pad(num) {
      return String(num).padStart(2, "0");
    }

    function update() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minutesEl.textContent = "00";
        secondsEl.textContent = "00";
        if (statusEl) {
          statusEl.hidden = false;
          statusEl.textContent = "မင်္ဂလာအခမ်းအနား ကျင်းပနေပါပြီ";
        }
        return false;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);
      secondsEl.textContent = pad(seconds);
      return true;
    }

    if (update()) {
      const timerId = setInterval(function () {
        if (!update()) {
          clearInterval(timerId);
        }
      }, 1000);
    }
  }

  /* ------------------------------------------------------------------------
     Vertical Gallery Lightbox
     ------------------------------------------------------------------------ */
  function initLightbox() {
    const triggers = Array.from(document.querySelectorAll(".gallery-trigger"));
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");

    if (!triggers.length || !lightbox) return;

    const slides = triggers.map(function (btn) {
      const img = btn.querySelector("img");
      const cap = btn.querySelector(".gallery-caption");
      return {
        src: img ? img.getAttribute("src") : "",
        alt: img ? img.getAttribute("alt") : "",
        caption: cap ? cap.textContent : ""
      };
    });

    let activeIndex = 0;
    let touchStartX = 0;

    function renderSlide(index) {
      activeIndex = (index + slides.length) % slides.length;
      const slide = slides[activeIndex];
      lightboxImg.src = slide.src;
      lightboxImg.alt = slide.alt;
      lightboxCaption.textContent = slide.caption;
      lightboxCaption.hidden = !slide.caption;
    }

    function openLightbox(index) {
      renderSlide(index);
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = "";
    }

    triggers.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        openLightbox(idx);
      });
    });

    closeBtn.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", function () {
      renderSlide(activeIndex - 1);
    });
    nextBtn.addEventListener("click", function () {
      renderSlide(activeIndex + 1);
    });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    lightbox.addEventListener(
      "touchstart",
      function (event) {
        if (event.changedTouches.length) {
          touchStartX = event.changedTouches[0].clientX;
        }
      },
      { passive: true }
    );

    lightbox.addEventListener(
      "touchend",
      function (event) {
        if (!event.changedTouches.length) return;
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 45) {
          renderSlide(deltaX > 0 ? activeIndex - 1 : activeIndex + 1);
        }
      },
      { passive: true }
    );

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") renderSlide(activeIndex - 1);
      if (event.key === "ArrowRight") renderSlide(activeIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
     Copy Gift Account Number
     ------------------------------------------------------------------------ */
  function initCopyButtons() {
    const buttons = document.querySelectorAll(".btn-copy");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const value = btn.getAttribute("data-copy") || "";
        if (!value) return;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(value)
            .then(function () {
              showToast("အကောင့်နံပါတ် ကူးယူပြီးပါပြီ");
            })
            .catch(function () {
              fallbackCopy(value);
            });
        } else {
          fallbackCopy(value);
        }
      });
    });

    function fallbackCopy(text) {
      const input = document.createElement("textarea");
      input.value = text;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand("copy");
        showToast("အကောင့်နံပါတ် ကူးယူပြီးပါပြီ");
      } catch (e) {
        showToast("ကူးယူ၍ မရပါ");
      }
      document.body.removeChild(input);
    }
  }

  /* ------------------------------------------------------------------------
     Ambient Gold Shimmer Particles
     ------------------------------------------------------------------------ */
  function initShimmerParticles() {
    const canvas = document.getElementById("shimmer-canvas");
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = [];
    const particleCount = 34;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.9 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -0.15 - Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.025
      };
    }

    resize();
    for (let i = 0; i < particleCount; i += 1) {
      particles.push(createParticle());
    }

    window.addEventListener("resize", resize);

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(p.phase));
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 2.6);
        gradient.addColorStop(0, "rgba(232, 198, 114, " + alpha + ")");
        gradient.addColorStop(0.5, "rgba(201, 160, 68, " + alpha * 0.55 + ")");
        gradient.addColorStop(1, "rgba(201, 160, 68, 0)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  initCountdown();
  initLightbox();
  initCopyButtons();
  initShimmerParticles();
})();
