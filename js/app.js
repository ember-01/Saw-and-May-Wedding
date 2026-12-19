/* ==========================================================================
   Wedding Invitation Interactive Controller
   - Tap-to-open luxury envelope + instant background music playback
   - Ambient gold glitter particle canvas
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
     Ambient Gold Glitter Effect
     ------------------------------------------------------------------------ */
  function initGlitterEffect() {
    const canvas = document.getElementById("shimmer-canvas");
    if (!canvas) return;

    const motionQuery = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery && motionQuery.matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const GOLD_PALETTE = [
      { fill: "212, 165, 54", highlight: "255, 246, 206" },
      { fill: "228, 192, 98", highlight: "255, 251, 232" },
      { fill: "184, 134, 40", highlight: "252, 232, 168" },
      { fill: "198, 152, 58", highlight: "255, 244, 196" }
    ];

    let width = 0;
    let height = 0;
    let rafId = null;
    let lastTime = 0;
    const particles = [];

    function targetCount() {
      return Math.min(108, Math.max(58, Math.floor((width * height) / 7600)));
    }

    function createParticle(randomY) {
      const roll = Math.random();
      const kind = roll < 0.55 ? "flake" : roll < 0.8 ? "star" : "mote";
      const tone = GOLD_PALETTE[Math.floor(Math.random() * GOLD_PALETTE.length)];

      return {
        kind: kind,
        tone: tone,
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -14 - Math.random() * 24,
        size:
          kind === "flake"
            ? 1.4 + Math.random() * 1.8
            : kind === "star"
              ? 1.3 + Math.random() * 1.4
              : 0.7 + Math.random() * 0.75,
        vx: (Math.random() - 0.5) * 0.16,
        vy: 0.11 + Math.random() * 0.24,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.016,
        swayAmp: 0.08 + Math.random() * 0.16,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.032,
        tiltPhase: Math.random() * Math.PI * 2,
        tiltSpeed: 0.028 + Math.random() * 0.045,
        glintPhase: Math.random() * Math.PI * 2,
        glintSpeed: kind === "star" ? 0.032 + Math.random() * 0.048 : 0.02 + Math.random() * 0.032,
        aspect: 0.55 + Math.random() * 0.45
      };
    }

    function syncParticleCount() {
      const desired = targetCount();
      while (particles.length < desired) {
        particles.push(createParticle(true));
      }
      if (particles.length > desired) {
        particles.length = desired;
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncParticleCount();
    }

    function drawFourPointStar(x, y, radius, alpha, tone) {
      const inner = radius * 0.2;
      ctx.save();
      ctx.translate(x, y);

      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius * 0.9);
      glow.addColorStop(0, "rgba(" + tone.highlight + ", " + Math.min(1, alpha * 0.95) + ")");
      glow.addColorStop(0.45, "rgba(" + tone.fill + ", " + alpha * 0.42 + ")");
      glow.addColorStop(1, "rgba(" + tone.fill + ", 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(" + tone.highlight + ", " + alpha + ")";
      ctx.strokeStyle = "rgba(" + tone.fill + ", " + alpha * 0.72 + ")";
      ctx.lineWidth = 0.45;
      ctx.beginPath();
      ctx.moveTo(0, -radius);
      ctx.quadraticCurveTo(inner * 0.5, -inner * 0.5, radius, 0);
      ctx.quadraticCurveTo(inner * 0.5, inner * 0.5, 0, radius);
      ctx.quadraticCurveTo(-inner * 0.5, inner * 0.5, -radius, 0);
      ctx.quadraticCurveTo(-inner * 0.5, -inner * 0.5, 0, -radius);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    function drawGlitterFlake(p) {
      const tilt = Math.cos(p.tiltPhase);
      const tiltScale = 0.16 + 0.84 * Math.abs(tilt);
      const glint = Math.pow(0.5 + 0.5 * Math.sin(p.glintPhase), 4);
      const specular = glint * Math.abs(tilt);
      const baseAlpha = 0.2 + 0.42 * Math.abs(tilt) + 0.35 * specular;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(1, tiltScale);

      const s = p.size;
      const w = s;
      const h = s * p.aspect;

      // Faceted metallic diamond/square flake
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(w, 0);
      ctx.lineTo(0, h);
      ctx.lineTo(-w, 0);
      ctx.closePath();

      const grad = ctx.createLinearGradient(-w, -h, w, h);
      grad.addColorStop(0, "rgba(" + p.tone.highlight + ", " + Math.min(1, baseAlpha + 0.18) + ")");
      grad.addColorStop(0.52, "rgba(" + p.tone.fill + ", " + baseAlpha + ")");
      grad.addColorStop(1, "rgba(" + p.tone.highlight + ", " + (0.28 + 0.65 * specular) + ")");

      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(" + p.tone.fill + ", " + Math.min(0.85, baseAlpha * 0.85) + ")";
      ctx.lineWidth = 0.45;
      ctx.stroke();
      ctx.restore();

      if (specular > 0.62) {
        const flareAlpha = (specular - 0.62) / 0.38;
        drawFourPointStar(p.x, p.y, p.size * (2.2 + flareAlpha * 2.1), flareAlpha * 0.88, p.tone);
      }
    }

    function drawStarGlint(p) {
      const twinkle = Math.pow(0.5 + 0.5 * Math.sin(p.glintPhase), 6);
      const coreAlpha = 0.18 + 0.58 * twinkle;

      // Warm metallic gold pinpoint core
      ctx.fillStyle = "rgba(" + p.tone.fill + ", " + coreAlpha + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.52, 0, Math.PI * 2);
      ctx.fill();

      if (twinkle > 0.16) {
        const rayRadius = p.size * (2.0 + twinkle * 3.8);
        drawFourPointStar(p.x, p.y, rayRadius, Math.min(1, 0.28 + twinkle * 0.72), p.tone);
      }

      if (twinkle > 0.68) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.PI / 4);
        drawFourPointStar(0, 0, p.size * (1.8 + twinkle * 1.4), (twinkle - 0.68) * 1.8, p.tone);
        ctx.restore();
      }
    }

    function drawGoldMote(p) {
      const shimmer = 0.16 + 0.48 * Math.pow(0.5 + 0.5 * Math.sin(p.glintPhase), 2);
      ctx.fillStyle = "rgba(" + p.tone.fill + ", " + shimmer + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(" + p.tone.highlight + ", " + shimmer * 0.75 + ")";
      ctx.beginPath();
      ctx.arc(p.x - p.size * 0.2, p.y - p.size * 0.2, p.size * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    resize();
    window.addEventListener("resize", resize);

    function draw(timestamp) {
      if (!lastTime) lastTime = timestamp;
      const dt = Math.min(timestamp - lastTime, 50);
      lastTime = timestamp;
      const step = dt / 16.667;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.swayPhase += p.swaySpeed * step;
        p.x += (p.vx + Math.sin(p.swayPhase) * p.swayAmp) * step;
        p.y += p.vy * step;
        p.rotation += p.rotSpeed * step;
        p.tiltPhase += p.tiltSpeed * step;
        p.glintPhase += p.glintSpeed * step;

        if (p.y > height + 16) {
          p.y = -14;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 14;
        if (p.x > width + 16) p.x = -14;

        if (p.kind === "flake") {
          drawGlitterFlake(p);
        } else if (p.kind === "star") {
          drawStarGlint(p);
        } else {
          drawGoldMote(p);
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    function start() {
      if (rafId === null) {
        lastTime = 0;
        rafId = requestAnimationFrame(draw);
      }
    }

    function stop() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    });

    if (motionQuery && typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", function (event) {
        if (event.matches) {
          stop();
          ctx.clearRect(0, 0, width, height);
        } else {
          start();
        }
      });
    }

    start();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  initCountdown();
  initLightbox();
  initCopyButtons();
  initGlitterEffect();
})();
