(() => {
  "use strict";

  const config = window.BIRTHDAY_CONFIG;
  if (!config) {
    console.error("No se encontró window.BIRTHDAY_CONFIG en data.js");
    return;
  }

  // --------------------------------------------------------------------------
  // REFERENCIAS DOM
  // --------------------------------------------------------------------------
  const entryVeil = document.getElementById("entry-veil");
  const openGiftBtn = document.getElementById("open-gift-btn");

  const introScreen = document.getElementById("intro-screen");
  const introBadge = document.getElementById("intro-badge");
  const introTitle = document.getElementById("intro-title");
  const introMessage = document.getElementById("intro-message");
  const introFigure = document.getElementById("intro-figure");
  const introImage = document.getElementById("intro-image");
  const enterBtn = document.getElementById("enter-btn");
  const enterBtnText = document.getElementById("enter-btn-text");

  const universeScreen = document.getElementById("universe-screen");
  const reopenIntroBtn = document.getElementById("reopen-intro-btn");
  const audioControlPill = document.getElementById("audio-control-pill");
  const musicToggleBtn = document.getElementById("music-toggle-btn");
  const musicIcon = document.getElementById("music-icon");
  const musicLabel = document.getElementById("music-label");
  const musicVolumeSlider = document.getElementById("music-volume");
  const musicVolumePct = document.getElementById("music-volume-pct");

  const memoriesGrid = document.getElementById("memories-grid");

  const memoryModal = document.getElementById("memory-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalMessage = document.getElementById("modal-message");
  const modalFigure = document.getElementById("modal-figure");
  const modalImage = document.getElementById("modal-image");
  const modalVideoWrap = document.getElementById("modal-video-wrap");
  const modalVideo = document.getElementById("modal-video");

  const screamerOverlay = document.getElementById("screamer-overlay");
  const screamerVideo = document.getElementById("screamer-video");
  const screamerFallback = document.getElementById("screamer-fallback");
  const screamerFallbackImg = document.getElementById("screamer-fallback-img");
  const screamerCloseBtn = document.getElementById("screamer-close-btn");

  const bgAudio = document.getElementById("bg-audio");
  const toastEl = document.getElementById("toast");

  // --------------------------------------------------------------------------
  // ESTADO DE LA APLICACIÓN
  // --------------------------------------------------------------------------
  const memories = Array.isArray(config.memories) ? config.memories : [];
  const openedIndices = new Set();
  let specialUnlockedNotified = false;
  let audioAvailable = false;
  let audioPausedByUser = false;
  let lastNonZeroVolume = 0.45;
  let screamerVideoReady = false;
  let screamerObjectUrl = null;
  let screamerAudioCtx = null;
  let screamerBoostWired = false;
  let screamerCloseTimer = null;
  let screamerFallbackTimer = null;
  let toastTimer = null;
  let specialCardEl = null;
  let screamerHasPlayed = false;

  // --------------------------------------------------------------------------
  // UTILIDADES
  // --------------------------------------------------------------------------
  function renderParagraphs(container, text) {
    container.innerHTML = "";
    const paragraphs = String(text || "").split(/\n\n/);

    paragraphs.forEach((pText) => {
      if (!pText) return;
      const p = document.createElement("p");
      p.textContent = pText;
      container.appendChild(p);
    });
  }

  function showToast(message, duration = 3200) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, duration);
  }

  function isSpecialUnlocked() {
    return memories.length === 0 || openedIndices.size >= memories.length;
  }

  // --------------------------------------------------------------------------
  // INICIALIZACIÓN DE CONTENIDO DESDE data.js
  // --------------------------------------------------------------------------
  function hydrateContent() {
    document.title = config.pageTitle || "Feliz Cumpleaños ✦";

    // Pantalla inicial
    introBadge.textContent = config.intro.badge || "✦ Para Vic";
    introTitle.textContent = config.intro.title || "Feliz Cumpleaños";
    renderParagraphs(introMessage, config.intro.message);
    enterBtnText.textContent = config.intro.buttonText || "Continuar";

    if (config.intro.image) {
      introImage.src = config.intro.image;
      introImage.alt = config.intro.imageAlt || "Imagen de bienvenida";
      introFigure.classList.remove("is-hidden");
    } else {
      introFigure.classList.add("is-hidden");
    }

    // Música ambiental (repetición continua + control de volumen)
    if (config.backgroundMusic && config.backgroundMusic.src) {
      const initialVol =
        typeof config.backgroundMusic.volume === "number"
          ? Math.max(0, Math.min(1, config.backgroundMusic.volume))
          : 0.45;

      lastNonZeroVolume = initialVol > 0 ? initialVol : 0.45;
      bgAudio.src = config.backgroundMusic.src;
      bgAudio.loop = true;
      bgAudio.volume = initialVol;
      syncVolumeUI(initialVol);
      audioAvailable = true;

      bgAudio.addEventListener("play", () => {
        audioAvailable = true;
        updateMusicButtonUI(true);
      });

      bgAudio.addEventListener("pause", () => {
        updateMusicButtonUI(false);
      });

      bgAudio.addEventListener("error", () => {
        audioAvailable = false;
        audioControlPill.classList.add("is-hidden");
      });
    }

    // Precarga completa en segundo plano del video del screamer para reproducción instantánea
    if (config.screamer && config.screamer.videoSrc) {
      preloadScreamerVideoInBackground(config.screamer.videoSrc);
    }

    if (config.screamer && config.screamer.fallbackImage) {
      screamerFallbackImg.src = config.screamer.fallbackImage;
    }

    renderCards();
    updateProgressUI();
  }

  // --------------------------------------------------------------------------
  // RENDER DE CAJITAS (SIN NOMBRES, SOLO "¡Ábreme!") + CAJA ESPECIAL
  // --------------------------------------------------------------------------
  function renderCards() {
    memoriesGrid.innerHTML = "";
    const label = config.cardLabel || "¡Ábreme!";

    memories.forEach((_memory, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "memory-card";
      card.dataset.index = String(index);

      card.innerHTML = `
        <div class="card-top">
          <span class="card-icon" aria-hidden="true">✦</span>
          <span class="card-status">Sin abrir</span>
        </div>
        <div class="card-body">
          <h2 class="card-name"></h2>
        </div>
      `;

      card.querySelector(".card-name").textContent = label;
      card.addEventListener("click", () => openMemoryModal(index, card));
      memoriesGrid.appendChild(card);
    });

    // Caja especial (screamer) al final
    specialCardEl = document.createElement("button");
    specialCardEl.type = "button";
    specialCardEl.id = "screamer-card";
    specialCardEl.className = "memory-card is-special is-locked";

    specialCardEl.innerHTML = `
      <div class="card-top">
        <span class="card-icon" id="special-icon" aria-hidden="true">🔒</span>
      </div>
      <div class="card-body">
        <h2 class="card-name" id="special-name"></h2>
        <p class="card-subtitle" id="special-subtitle"></p>
      </div>
      <span class="card-status" id="special-status"></span>
    `;

    specialCardEl.querySelector("#special-name").textContent =
      (config.screamer && config.screamer.name) || "Regalo Especial";

    specialCardEl.addEventListener("click", handleSpecialCardClick);
    memoriesGrid.appendChild(specialCardEl);
  }

  function updateProgressUI() {
    if (!specialCardEl) return;

    const total = memories.length;
    const count = openedIndices.size;
    const unlocked = isSpecialUnlocked();
    const iconEl = specialCardEl.querySelector("#special-icon");
    const subtitleEl = specialCardEl.querySelector("#special-subtitle");
    const statusEl = specialCardEl.querySelector("#special-status");

    if (unlocked) {
      specialCardEl.classList.remove("is-locked");
      specialCardEl.classList.add("is-unlocked");
      iconEl.textContent = "✦";
      subtitleEl.textContent =
        (config.screamer && config.screamer.unlockedSubtitle) ||
        "Desbloqueado ✦ Haz clic para abrir";
      statusEl.textContent = "Desbloqueado";
    } else {
      specialCardEl.classList.add("is-locked");
      specialCardEl.classList.remove("is-unlocked");
      iconEl.textContent = "🔒";
      subtitleEl.textContent =
        (config.screamer && config.screamer.lockedSubtitle) ||
        "Abre todas las cajitas primero";
      statusEl.textContent = `${count} / ${total}`;
    }
  }

  // --------------------------------------------------------------------------
  // TRANSICIÓN DE SUBPANTALLA INICIAL Y MÚSICA CON VOLUMEN
  // --------------------------------------------------------------------------
  function syncVolumeUI(vol) {
    const clamped = Math.max(0, Math.min(1, vol));
    musicVolumeSlider.value = String(clamped);
    musicVolumePct.textContent = `${Math.round(clamped * 100)}%`;
  }

  function updateMusicButtonUI(isPlaying) {
    const effectivelyPlaying = isPlaying && bgAudio.volume > 0;
    musicToggleBtn.setAttribute("aria-pressed", String(effectivelyPlaying));
    musicIcon.classList.toggle("is-playing", effectivelyPlaying);
    musicLabel.textContent = effectivelyPlaying ? "Música" : "Pausa";
  }

  function tryStartMusic() {
    if (!config.backgroundMusic || !config.backgroundMusic.src) return;
    if (audioPausedByUser || screamerHasPlayed) return;

    bgAudio.loop = true;
    const playPromise = bgAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          audioAvailable = true;
          audioControlPill.classList.remove("is-hidden");
          updateMusicButtonUI(true);
        })
        .catch(() => {
          // El navegador bloqueó el autoplay hasta la primera interacción;
          // setupFirstGestureAudioUnlock la arrancará en cuanto toque o haga clic.
          updateMusicButtonUI(false);
        });
    }
  }

  // Descarga el video completo en memoria (Blob) en segundo plano para 0 ms de demora
  function preloadScreamerVideoInBackground(videoSrc) {
    screamerVideo.volume =
      typeof config.screamer.volume === "number"
        ? Math.max(0, Math.min(1, config.screamer.volume))
        : 1.0;

    screamerVideo.addEventListener("canplaythrough", () => {
      screamerVideoReady = true;
    });
    screamerVideo.addEventListener("loadeddata", () => {
      screamerVideoReady = true;
    });
    screamerVideo.addEventListener("error", () => {
      screamerVideoReady = false;
    });

    const loadDirect = () => {
      screamerVideo.src = videoSrc;
      screamerVideo.load();
    };

    // En HTTP/HTTPS (GitHub Pages) descargamos el .mp4 completo a RAM como Blob URL
    if (window.location.protocol !== "file:" && typeof fetch === "function") {
      fetch(videoSrc)
        .then((res) => {
          if (!res.ok) throw new Error("No se pudo precargar el video");
          return res.blob();
        })
        .then((blob) => {
          if (screamerObjectUrl) {
            URL.revokeObjectURL(screamerObjectUrl);
          }
          screamerObjectUrl = URL.createObjectURL(blob);
          screamerVideo.src = screamerObjectUrl;
          screamerVideo.load();
        })
        .catch(() => {
          loadDirect();
        });
    } else {
      loadDirect();
    }
  }

  function openGiftExperience() {
    if (entryVeil.classList.contains("is-leaving")) return;

    entryVeil.classList.add("is-leaving");
    entryVeil.setAttribute("aria-hidden", "true");

    introScreen.classList.remove("is-waiting");
    introScreen.setAttribute("aria-hidden", "false");

    if (audioAvailable) {
      audioControlPill.classList.remove("is-hidden");
    }

    // Arrancar la música sincrónicamente dentro del clic del usuario
    tryStartMusic();
  }

  entryVeil.addEventListener("click", openGiftExperience);
  openGiftBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    openGiftExperience();
  });

  enterBtn.addEventListener("click", () => {
    introScreen.classList.add("is-leaving");
    document.body.classList.remove("no-scroll");
    universeScreen.classList.remove("is-hidden");
    universeScreen.setAttribute("aria-hidden", "false");

    requestAnimationFrame(() => {
      universeScreen.classList.add("is-visible");
    });

    tryStartMusic();
  });

  reopenIntroBtn.addEventListener("click", () => {
    introScreen.scrollTop = 0;
    document.body.classList.add("no-scroll");
    introScreen.classList.remove("is-leaving");
  });

  musicToggleBtn.addEventListener("click", () => {
    if (!audioAvailable) return;

    if (bgAudio.paused || bgAudio.volume === 0) {
      audioPausedByUser = false;
      if (bgAudio.volume === 0) {
        bgAudio.volume = lastNonZeroVolume || 0.45;
        syncVolumeUI(bgAudio.volume);
      }
      bgAudio
        .play()
        .then(() => updateMusicButtonUI(true))
        .catch(() => updateMusicButtonUI(false));
    } else {
      audioPausedByUser = true;
      bgAudio.pause();
      updateMusicButtonUI(false);
    }
  });

  musicVolumeSlider.addEventListener("input", () => {
    const newVol = parseFloat(musicVolumeSlider.value);
    if (Number.isNaN(newVol)) return;

    bgAudio.volume = Math.max(0, Math.min(1, newVol));
    if (bgAudio.volume > 0) {
      lastNonZeroVolume = bgAudio.volume;
    }
    syncVolumeUI(bgAudio.volume);

    if (bgAudio.volume > 0 && bgAudio.paused && audioAvailable && !audioPausedByUser) {
      bgAudio
        .play()
        .then(() => updateMusicButtonUI(true))
        .catch(() => updateMusicButtonUI(false));
    } else {
      updateMusicButtonUI(!bgAudio.paused);
    }
  });

  // --------------------------------------------------------------------------
  // MODAL DE RECUERDOS (TEXTO + IMAGEN/VIDEO OPCIONAL)
  // --------------------------------------------------------------------------
  function openMemoryModal(index, cardEl) {
    const memory = memories[index];
    if (!memory) return;

    renderParagraphs(modalMessage, memory.message);

    // Imagen opcional
    if (memory.image) {
      modalImage.src = memory.image;
      modalFigure.classList.remove("is-hidden");
    } else {
      modalImage.removeAttribute("src");
      modalFigure.classList.add("is-hidden");
    }

    // Video opcional (ej. cajita de cereal)
    if (memory.video) {
      modalVideo.src = memory.video;
      modalVideo.currentTime = 0;
      modalVideoWrap.classList.remove("is-hidden");
    } else {
      modalVideo.pause();
      modalVideo.removeAttribute("src");
      modalVideo.load();
      modalVideoWrap.classList.add("is-hidden");
    }

    // Marcar cajita como leída
    if (!openedIndices.has(index)) {
      openedIndices.add(index);
      if (cardEl) {
        cardEl.classList.add("is-opened");
        const statusEl = cardEl.querySelector(".card-status");
        if (statusEl) statusEl.textContent = "✦ Leído";
      }
      updateProgressUI();
    }

    document.body.classList.add("no-scroll");
    memoryModal.classList.remove("is-hidden");
    memoryModal.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      memoryModal.classList.add("is-open");
    });
    modalCloseBtn.focus();
  }

  function closeMemoryModal() {
    if (memoryModal.classList.contains("is-hidden")) return;

    // Detener video del modal si estaba reproduciéndose
    modalVideo.pause();
    try {
      modalVideo.currentTime = 0;
    } catch {
      // Ignorar si no había video
    }

    memoryModal.classList.remove("is-open");
    memoryModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");

    setTimeout(() => {
      memoryModal.classList.add("is-hidden");

      // Avisar una sola vez justo al terminar de abrir la última cajita
      if (isSpecialUnlocked() && !specialUnlockedNotified && memories.length > 0) {
        specialUnlockedNotified = true;
        const specialName =
          (config.screamer && config.screamer.name) || "Regalo Especial";
        showToast(`✦ Desbloqueaste "${specialName}" al final`, 4200);
      }
    }, 260);
  }

  modalCloseBtn.addEventListener("click", closeMemoryModal);
  memoryModal.addEventListener("click", (event) => {
    if (event.target === memoryModal) {
      closeMemoryModal();
    }
  });

  // --------------------------------------------------------------------------
  // CAJA ESPECIAL (SCREAMER EN VIDEO CON VOLUMEN AMPLIFICADO)
  // --------------------------------------------------------------------------
  function handleSpecialCardClick() {
    if (!isSpecialUnlocked()) {
      const remaining = memories.length - openedIndices.size;
      const word = remaining === 1 ? "cajita" : "cajitas";
      showToast(`Te falta abrir ${remaining} ${word} para desbloquear esta caja`);

      specialCardEl.classList.remove("is-shaking");
      void specialCardEl.offsetWidth;
      specialCardEl.classList.add("is-shaking");
      return;
    }

    triggerScreamer();
  }

  // Amplifica el audio del video por encima del 100% usando Web Audio GainNode
  // (se activa en HTTP/HTTPS como GitHub Pages; en file:// usa volumen nativo 1.0)
  function ensureScreamerVolumeBoost() {
    if (window.location.protocol === "file:") return;

    const boost =
      config.screamer && typeof config.screamer.volumeBoost === "number"
        ? config.screamer.volumeBoost
        : 3.5;

    if (boost <= 1) return;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!screamerAudioCtx) {
        screamerAudioCtx = new AudioCtx();
      }
      if (!screamerBoostWired) {
        const source = screamerAudioCtx.createMediaElementSource(screamerVideo);
        const gainNode = screamerAudioCtx.createGain();
        gainNode.gain.value = boost;
        source.connect(gainNode);
        gainNode.connect(screamerAudioCtx.destination);
        screamerBoostWired = true;
      }
      if (screamerAudioCtx.state === "suspended") {
        screamerAudioCtx.resume();
      }
    } catch {
      // Si el navegador no soporta Web Audio en el video, queda a volumen nativo 1.0
    }
  }

  function triggerScreamer() {
    clearTimeout(screamerCloseTimer);
    clearTimeout(screamerFallbackTimer);
    screamerHasPlayed = true;

    // Quitar la música de fondo justo al aparecer el screamer
    if (audioAvailable && !bgAudio.paused) {
      bgAudio.pause();
      updateMusicButtonUI(false);
    }

    document.body.classList.add("no-scroll");
    screamerOverlay.classList.add("is-active");
    screamerOverlay.setAttribute("aria-hidden", "false");
    screamerCloseBtn.classList.add("is-hidden");

    const hasVideoSrc = Boolean(config.screamer && config.screamer.videoSrc);

    if (
      hasVideoSrc &&
      !screamerVideo.error &&
      (screamerVideoReady || screamerVideo.readyState >= 2)
    ) {
      startRealScreamerVideo();
    } else if (hasVideoSrc && !screamerVideo.error) {
      startRealScreamerVideo();
    } else {
      runScreamerFallback();
    }
  }

  function startRealScreamerVideo() {
    screamerFallback.classList.add("is-hidden");
    screamerVideo.classList.remove("is-hidden");
    screamerVideo.currentTime = 0;
    screamerVideo.muted = false;
    screamerVideo.volume =
      typeof config.screamer.volume === "number"
        ? Math.max(0, Math.min(1, config.screamer.volume))
        : 1.0;

    ensureScreamerVolumeBoost();

    const p = screamerVideo.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        screamerVideoReady = true;
        scheduleCloseButton(2000);
      }).catch(() => {
        runScreamerFallback();
      });
    } else {
      scheduleCloseButton(2000);
    }
  }

  function runScreamerFallback() {
    screamerVideo.pause();
    screamerVideo.classList.add("is-hidden");
    screamerFallback.classList.remove("is-hidden");
    scheduleCloseButton(900);

    screamerFallbackTimer = setTimeout(() => {
      closeScreamer();
    }, 3400);
  }

  function scheduleCloseButton(delayMs) {
    clearTimeout(screamerCloseTimer);
    screamerCloseTimer = setTimeout(() => {
      screamerCloseBtn.classList.remove("is-hidden");
    }, delayMs);
  }

  function closeScreamer() {
    if (!screamerOverlay.classList.contains("is-active")) return;

    clearTimeout(screamerCloseTimer);
    clearTimeout(screamerFallbackTimer);

    screamerVideo.pause();
    try {
      screamerVideo.currentTime = 0;
    } catch {
      // Ignorar si no hay video cargado
    }

    screamerOverlay.classList.remove("is-active");
    screamerOverlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
  }

  screamerVideo.addEventListener("ended", closeScreamer);
  screamerCloseBtn.addEventListener("click", closeScreamer);

  // Cerrar con tecla Escape
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (screamerOverlay.classList.contains("is-active")) {
      closeScreamer();
    } else if (!memoryModal.classList.contains("is-hidden")) {
      closeMemoryModal();
    }
  });

  // --------------------------------------------------------------------------
  // CAMPO DE ESTRELLAS EN CANVAS (VACÍO PROFUNDO + PARALLAX + ESTRELLAS FUGACES)
  // --------------------------------------------------------------------------
  function initStarfield() {
    const canvas = document.getElementById("starfield");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stars = [];
    let shootingStars = [];

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const starTints = [
      "255, 255, 255",
      "220, 234, 255",
      "200, 220, 255",
      "234, 222, 255",
      "255, 244, 224",
    ];

    function buildStars() {
      const area = width * height;
      const count = Math.min(340, Math.max(120, Math.floor(area / 4800)));
      stars = [];

      for (let i = 0; i < count; i++) {
        const depth = Math.pow(Math.random(), 1.6) * 0.85 + 0.15;
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: depth * 1.45 + 0.35,
          depth,
          baseAlpha: 0.22 + depth * 0.65,
          twinkleSpeed: 0.004 + Math.random() * 0.015,
          twinklePhase: Math.random() * Math.PI * 2,
          driftY: -(0.025 + depth * 0.07),
          tint: starTints[Math.floor(Math.random() * starTints.length)],
        });
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
    }

    function spawnShootingStar() {
      const startX = width * (0.15 + Math.random() * 0.75);
      const startY = height * (0.04 + Math.random() * 0.35);
      const angle = Math.PI * (0.68 + Math.random() * 0.14);
      const speed = 7 + Math.random() * 6;

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 70 + Math.random() * 70,
        alpha: 0.9,
        decay: 0.018 + Math.random() * 0.012,
      });
    }

    window.addEventListener(
      "pointermove",
      (event) => {
        pointer.targetX = (event.clientX / width - 0.5) * 28;
        pointer.targetY = (event.clientY / height - 0.5) * 28;
      },
      { passive: true }
    );

    window.addEventListener("resize", resize);
    resize();

    let lastShootingCheck = performance.now();

    function animate(now) {
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.targetX - pointer.x) * 0.035;
      pointer.y += (pointer.targetY - pointer.y) * 0.035;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y += s.driftY;
        if (s.y < -4) {
          s.y = height + 4;
          s.x = Math.random() * width;
        }

        s.twinklePhase += s.twinkleSpeed;
        const twinkle = 0.65 + 0.35 * Math.sin(s.twinklePhase);
        const alpha = Math.max(0.08, Math.min(1, s.baseAlpha * twinkle));

        const drawX = s.x - pointer.x * s.depth;
        const drawY = s.y - pointer.y * s.depth;

        ctx.beginPath();
        ctx.arc(drawX, drawY, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
        ctx.fill();

        if (s.radius > 1.35 && alpha > 0.6) {
          ctx.beginPath();
          ctx.arc(drawX, drawY, s.radius * 3.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${s.tint}, ${(alpha * 0.11).toFixed(3)})`;
          ctx.fill();
        }
      }

      if (now - lastShootingCheck > 5200) {
        lastShootingCheck = now;
        if (Math.random() < 0.58) {
          spawnShootingStar();
        }
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.alpha -= st.decay;

        if (st.alpha <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }

        const speedMag = Math.hypot(st.vx, st.vy) || 1;
        const tailX = st.x - (st.vx / speedMag) * st.length;
        const tailY = st.y - (st.vy / speedMag) * st.length;

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(235, 244, 255, ${st.alpha.toFixed(3)})`);
        grad.addColorStop(1, "rgba(235, 244, 255, 0)");

        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  // Arranque
  hydrateContent();
  initStarfield();
})();
