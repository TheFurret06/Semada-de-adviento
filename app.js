(() => {
  "use strict";

  const config = window.CHRISTMAS_CONFIG;
  if (!config) {
    console.error("No se encontró window.CHRISTMAS_CONFIG en data.js");
    return;
  }

  // --------------------------------------------------------------------------
  // REFERENCIAS DOM
  // --------------------------------------------------------------------------
  const entryVeil = document.getElementById("entry-veil");
  const entryEyebrow = document.getElementById("entry-eyebrow");
  const openGiftBtn = document.getElementById("open-gift-btn");
  const entryBtnText = document.getElementById("entry-btn-text");
  const entryHint = document.getElementById("entry-hint");

  const introScreen = document.getElementById("intro-screen");
  const introBadge = document.getElementById("intro-badge");
  const introTitle = document.getElementById("intro-title");
  const introMessage = document.getElementById("intro-message");
  const introFigure = document.getElementById("intro-figure");
  const introImage = document.getElementById("intro-image");
  const enterBtn = document.getElementById("enter-btn");
  const enterBtnText = document.getElementById("enter-btn-text");

  const treeScreen = document.getElementById("tree-screen");
  const reopenIntroBtn = document.getElementById("reopen-intro-btn");
  const sceneHeading = document.getElementById("scene-heading");
  const sceneSubheading = document.getElementById("scene-subheading");
  const treeImage = document.getElementById("tree-image");
  const treeStarBtn = document.getElementById("tree-star-btn");
  const treeStarBadge = document.getElementById("tree-star-badge");
  const giftsCluster = document.getElementById("gifts-cluster");

  const nowPlayingPill = document.getElementById("now-playing-pill");
  const globalPlayBtn = document.getElementById("global-play-btn");
  const musicIcon = document.getElementById("music-icon");
  const nowPlayingTitle = document.getElementById("now-playing-title");
  const audioVolumeSlider = document.getElementById("audio-volume");
  const audioVolumePct = document.getElementById("audio-volume-pct");

  const giftModal = document.getElementById("gift-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalGiftImg = document.getElementById("modal-gift-img");
  const modalStarOrnament = document.getElementById("modal-star-ornament");
  const modalGiftLabel = document.getElementById("modal-gift-label");
  const modalSongTitle = document.getElementById("modal-song-title");
  const modalSongArtist = document.getElementById("modal-song-artist");

  const modalAudioPlayer = document.getElementById("modal-audio-player");
  const modalPlayBtn = document.getElementById("modal-play-btn");
  const modalSeek = document.getElementById("modal-seek");
  const playerCurrentTime = document.getElementById("player-current-time");
  const playerDuration = document.getElementById("player-duration");

  const modalEmbedWrap = document.getElementById("modal-embed-wrap");
  const modalAudioNote = document.getElementById("modal-audio-note");
  const modalLinkWrap = document.getElementById("modal-link-wrap");
  const modalSongLink = document.getElementById("modal-song-link");
  const modalSongLinkText = document.getElementById("modal-song-link-text");
  const modalSongUrlPreview = document.getElementById("modal-song-url-preview");
  const reasonHeading = document.getElementById("reason-heading");
  const modalReason = document.getElementById("modal-reason");

  const giftAudio = document.getElementById("gift-audio");
  const bgAudio = document.getElementById("bg-audio");
  const toastEl = document.getElementById("toast");

  // --------------------------------------------------------------------------
  // ESTADO DE LA APLICACIÓN
  // --------------------------------------------------------------------------
  const gifts = Array.isArray(config.gifts) ? config.gifts : [];
  const openedIndices = new Set();
  let activeGiftIndex = -1;
  let currentMode = "none"; // "gift-audio" | "bg-audio" | "embed" | "none"
  let bgAvailable = false;
  let bgPausedByUser = false;
  let bgMode = "none"; // "yt" | "audio" | "none"
  let bgYtPlayer = null;
  let bgYtReady = false;
  let bgYtPlaying = false;
  let bgYtAudible = false;
  let bgYtPendingPlay = false;
  let starUnlockedNotified = false;
  let isSeeking = false;
  let toastTimer = null;

  // --------------------------------------------------------------------------
  // UTILIDADES
  // --------------------------------------------------------------------------
  function renderParagraphs(container, text) {
    container.innerHTML = "";
    const paragraphs = String(text || "").split(/\n\n/);

    paragraphs.forEach((pText) => {
      const trimmed = pText.trim();
      if (!trimmed) return;
      const p = document.createElement("p");
      p.textContent = trimmed;
      container.appendChild(p);
    });
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  function showToast(message, duration = 3400) {
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, duration);
  }

  function isStarUnlocked() {
    return gifts.length === 0 || openedIndices.size >= gifts.length;
  }

  function extractYouTubeId(rawUrl) {
    if (!rawUrl || typeof rawUrl !== "string") return null;
    let parsed;
    try {
      parsed = new URL(rawUrl.trim());
    } catch {
      return null;
    }

    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = parsed.searchParams.get("v");
      if (v) return v;
      const shortsMatch = parsed.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]+)/);
      if (shortsMatch) return shortsMatch[1];
    }
    if (host === "youtu.be") {
      const id = parsed.pathname.replace(/^\//, "").split("/")[0];
      if (id) return id;
    }
    return null;
  }

  function getEmbedInfo(rawUrl) {
    if (!rawUrl || typeof rawUrl !== "string") return null;

    let parsed;
    try {
      parsed = new URL(rawUrl.trim());
    } catch {
      return null;
    }

    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (
      (host === "youtube.com" || host === "m.youtube.com") &&
      parsed.pathname === "/playlist"
    ) {
      const listId = parsed.searchParams.get("list");
      if (listId) {
        return {
          type: "youtube",
          src: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listId)}&autoplay=1&playsinline=1&rel=0`,
        };
      }
    }

    const ytId = extractYouTubeId(rawUrl);
    if (ytId) {
      return {
        type: "youtube",
        src: `https://www.youtube.com/embed/${encodeURIComponent(ytId)}?autoplay=1&playsinline=1&rel=0`,
      };
    }

    // Spotify track / album / playlist
    if (host === "open.spotify.com") {
      const spMatch = parsed.pathname.match(
        /^(?:\/intl-[a-z-]+)?\/(track|album|playlist)\/([a-zA-Z0-9]+)/
      );
      if (spMatch) {
        return {
          type: "spotify",
          src: `https://open.spotify.com/embed/${spMatch[1]}/${spMatch[2]}?utm_source=generator`,
        };
      }
    }

    return null;
  }

  function syncVolumeUI(vol) {
    const clamped = Math.max(0, Math.min(1, vol));
    audioVolumeSlider.value = String(clamped);
    audioVolumePct.textContent = `${Math.round(clamped * 100)}%`;
  }

  function updateStarUI() {
    if (!treeStarBtn) return;
    const unlocked = isStarUnlocked();

    if (unlocked) {
      treeStarBtn.classList.remove("is-locked");
      treeStarBtn.classList.add("is-unlocked");
      treeStarBadge.textContent =
        (config.star && config.star.unlockedTag) || "✦ Estrella";
      treeStarBtn.setAttribute(
        "aria-label",
        "Estrella del árbol desbloqueada, tocar para abrir"
      );
    } else {
      treeStarBtn.classList.add("is-locked");
      treeStarBtn.classList.remove("is-unlocked");
      treeStarBadge.textContent = "🔒";
      treeStarBtn.setAttribute(
        "aria-label",
        "Estrella del árbol bloqueada hasta abrir todos los regalos"
      );
    }
  }

  function updateGiftCardsPlayingState() {
    const buttons = giftsCluster.querySelectorAll(".gift-btn");
    const isPlayingGiftAudio =
      (currentMode === "gift-audio" && !giftAudio.paused && !giftAudio.ended) ||
      currentMode === "embed";

    buttons.forEach((btn) => {
      const idx = Number(btn.dataset.index);
      const isThisActive = idx === activeGiftIndex;
      const isOpened = openedIndices.has(idx);
      const tag = btn.querySelector(".gift-tag");

      btn.classList.toggle("is-playing", isThisActive && isPlayingGiftAudio);
      btn.classList.toggle("is-opened", isOpened);

      if (tag) {
        const baseLabel = gifts[idx].label || `Regalo ${idx + 1}`;
        if (isThisActive && isPlayingGiftAudio) {
          tag.textContent = "♪ Sonando";
        } else if (isOpened) {
          tag.textContent = `✦ ${baseLabel}`;
        } else {
          tag.textContent = baseLabel;
        }
      }
    });
  }

  function updatePlaybackUI() {
    let isPlaying = false;
    if (currentMode === "gift-audio") {
      isPlaying = !giftAudio.paused && !giftAudio.ended;
    } else if (currentMode === "bg-audio" && bgAvailable) {
      isPlaying =
        bgMode === "yt" ? bgYtPlaying : !bgAudio.paused && !bgAudio.ended;
    }

    musicIcon.classList.toggle("is-playing", isPlaying);
    globalPlayBtn.setAttribute("aria-pressed", String(isPlaying));

    if (currentMode === "gift-audio" && activeGiftIndex >= 0) {
      const gift = gifts[activeGiftIndex];
      nowPlayingTitle.textContent =
        (gift && gift.songTitle) || `Regalo ${activeGiftIndex + 1}`;
      nowPlayingPill.classList.remove("is-hidden");
      modalPlayBtn.textContent = isPlaying ? "❚❚" : "▶";
    } else if (currentMode === "bg-audio" && bgAvailable) {
      const bgLabel =
        (config.backgroundMusic && config.backgroundMusic.title) ||
        "Música de fondo";
      if (isPlaying) {
        nowPlayingTitle.textContent = bgLabel;
      } else {
        nowPlayingTitle.textContent = bgPausedByUser
          ? "Pausada"
          : "Toca para activar música";
      }
      nowPlayingPill.classList.remove("is-hidden");
    } else {
      nowPlayingPill.classList.add("is-hidden");
    }

    updateGiftCardsPlayingState();
  }

  function tryStartBgMusic() {
    if (!bgAvailable || bgPausedByUser) return;
    if (!giftModal.classList.contains("is-hidden")) return;
    if (currentMode === "gift-audio" && !giftAudio.paused && !giftAudio.ended) {
      return;
    }

    currentMode = "bg-audio";
    if (bgMode === "yt") {
      if (bgYtPlayer && bgYtReady) {
        if (!bgYtAudible) {
          try {
            bgYtPlayer.seekTo(0, true);
          } catch {
            // Ignorar si aún no se puede posicionar
          }
        }
        try {
          bgYtPlayer.unMute();
          bgYtPlayer.setVolume(Math.round(bgAudio.volume * 100));
          bgYtPlayer.playVideo();
          bgYtAudible = true;
          bgYtPendingPlay = false;
        } catch {
          bgYtPendingPlay = true;
        }
      } else {
        bgYtPendingPlay = true;
      }
      updatePlaybackUI();
      return;
    }

    const playPromise = bgAudio.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => updatePlaybackUI())
        .catch(() => {
          updatePlaybackUI();
        });
    } else {
      updatePlaybackUI();
    }
  }

  function pauseBgMusicForGift() {
    bgYtPendingPlay = false;
    if (bgMode === "yt" && bgYtPlayer && bgYtReady) {
      try {
        bgYtPlayer.pauseVideo();
      } catch {
        // Ignorar si el reproductor aún no está listo
      }
      bgYtPlaying = false;
    } else if (bgAvailable && !bgAudio.paused) {
      bgAudio.pause();
    }
  }

  function initYouTubeBackground(videoId) {
    if (!videoId) return;
    bgMode = "yt";
    bgAvailable = true;

    const createPlayer = () => {
      if (!window.YT || !window.YT.Player || bgYtPlayer) return;

      const playerVars = {
        autoplay: 1,
        mute: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        loop: 1,
        playlist: videoId,
        playsinline: 1,
        rel: 0,
      };
      if (window.location.origin && window.location.origin !== "null") {
        playerVars.origin = window.location.origin;
      }

      bgYtPlayer = new window.YT.Player("bg-yt-host", {
        width: "200",
        height: "200",
        videoId,
        playerVars,
        events: {
          onReady: (event) => {
            bgYtReady = true;
            event.target.setVolume(Math.round(bgAudio.volume * 100));
            if (
              bgYtPendingPlay &&
              !bgPausedByUser &&
              giftModal.classList.contains("is-hidden")
            ) {
              bgYtPendingPlay = false;
              try {
                event.target.seekTo(0, true);
                event.target.unMute();
                event.target.setVolume(Math.round(bgAudio.volume * 100));
                event.target.playVideo();
                bgYtAudible = true;
              } catch {
                event.target.mute();
                event.target.playVideo();
              }
            } else {
              // Pre-calentar el flujo en silencio para desbloqueo instantáneo al primer toque en móvil
              event.target.mute();
              event.target.playVideo();
            }
          },
          onStateChange: (event) => {
            if (!window.YT || !window.YT.PlayerState) return;
            const state = event.data;
            const muted =
              typeof event.target.isMuted === "function"
                ? event.target.isMuted()
                : !bgYtAudible;

            if (state === window.YT.PlayerState.PLAYING) {
              if (!muted) {
                bgYtPlaying = true;
                bgYtAudible = true;
              } else {
                bgYtPlaying = false;
              }
              updatePlaybackUI();
            } else if (state === window.YT.PlayerState.BUFFERING) {
              if (!muted) {
                bgYtPlaying = true;
                updatePlaybackUI();
              }
            } else if (state === window.YT.PlayerState.PAUSED) {
              bgYtPlaying = false;
              updatePlaybackUI();
            } else if (state === window.YT.PlayerState.ENDED) {
              bgYtPlaying = false;
              if (
                !bgPausedByUser &&
                bgYtAudible &&
                giftModal.classList.contains("is-hidden")
              ) {
                event.target.playVideo();
              } else {
                updatePlaybackUI();
              }
            }
          },
          onError: () => {
            bgYtReady = false;
            bgYtPlaying = false;
            bgYtPendingPlay = false;
            if (config.backgroundMusic && config.backgroundMusic.src) {
              initLocalBgAudio(config.backgroundMusic.src);
              if (!bgPausedByUser && giftModal.classList.contains("is-hidden")) {
                tryStartBgMusic();
              }
            } else {
              bgAvailable = false;
              bgMode = "none";
              if (currentMode === "bg-audio") {
                currentMode = "none";
                updatePlaybackUI();
              }
            }
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === "function") prevReady();
      createPlayer();
    };

    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  }

  function initLocalBgAudio(src) {
    if (!src) return;
    bgMode = "audio";
    bgAudio.src = src;
    bgAudio.loop = true;
    bgAvailable = true;

    bgAudio.addEventListener("play", () => {
      if (currentMode === "bg-audio") updatePlaybackUI();
    });
    bgAudio.addEventListener("pause", () => {
      if (currentMode === "bg-audio") updatePlaybackUI();
    });
    bgAudio.addEventListener("error", () => {
      bgAvailable = false;
      bgMode = "none";
      if (currentMode === "bg-audio") {
        currentMode = "none";
        updatePlaybackUI();
      }
    });
  }

  // --------------------------------------------------------------------------
  // HIDRATAR CONTENIDO DESDE data.js
  // --------------------------------------------------------------------------
  function hydrateContent() {
    document.title = config.pageTitle || "Tercera semana de adviento ❄";

    if (config.entry) {
      entryEyebrow.textContent =
        config.entry.eyebrow || "❄ Tercera semana de adviento";
      entryBtnText.textContent = config.entry.buttonText || "Abrir detalle";
      entryHint.textContent =
        config.entry.hint || "Activa el sonido para escuchar la música";
    }

    if (config.intro) {
      introBadge.textContent =
        config.intro.badge || "❄ Tercera semana de adviento";
      introTitle.textContent =
        config.intro.title || "Tercera semana de adviento";
      renderParagraphs(introMessage, config.intro.message);
      enterBtnText.textContent = config.intro.buttonText || "Ir al arbolito";

      if (config.intro.image) {
        introImage.src = config.intro.image;
        introImage.alt = config.intro.imageAlt || "Imagen de adviento";
        introFigure.classList.remove("is-hidden");
      } else {
        introFigure.classList.add("is-hidden");
      }
    }

    if (config.scene) {
      sceneHeading.textContent =
        config.scene.heading || "El arbolito de regalos";
      sceneSubheading.textContent =
        config.scene.subheading ||
        "Abre todos los regalos para poder abrir la estrella al final";
      treeImage.src =
        config.scene.treeImage || "assets/images/christmas/tree-svgrepo1.svg";
      treeImage.alt = config.scene.treeAlt || "Árbol de Navidad";
    }

    const bgVol =
      config.backgroundMusic && typeof config.backgroundMusic.volume === "number"
        ? Math.max(0, Math.min(1, config.backgroundMusic.volume))
        : 0.35;

    giftAudio.volume = 0.8;
    bgAudio.volume = bgVol;
    syncVolumeUI(bgVol);

    if (config.backgroundMusic && config.backgroundMusic.enabled) {
      const bgYtId = extractYouTubeId(config.backgroundMusic.youtubeUrl);
      if (bgYtId) {
        initYouTubeBackground(bgYtId);
      } else if (config.backgroundMusic.src) {
        initLocalBgAudio(config.backgroundMusic.src);
      }
    }

    renderGifts();
    updateStarUI();
  }

  function renderGifts() {
    giftsCluster.innerHTML = "";

    gifts.forEach((gift, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gift-btn";
      btn.dataset.index = String(index);
      const label = gift.label || `Regalo ${index + 1}`;
      btn.setAttribute("aria-label", `Abrir ${label}`);

      const img = document.createElement("img");
      img.className = "gift-asset";
      img.src = gift.image || "assets/images/christmas/gift-svgrepo1.svg";
      img.alt = "";
      img.loading = "eager";

      const tag = document.createElement("span");
      tag.className = "gift-tag";
      tag.textContent = label;

      btn.appendChild(img);
      btn.appendChild(tag);
      btn.addEventListener("click", () => openGift(index));
      giftsCluster.appendChild(btn);
    });
  }

  // --------------------------------------------------------------------------
  // NAVEGACIÓN: PORTADA -> MENSAJE INICIAL -> ARBOLITO
  // --------------------------------------------------------------------------
  function openEntryVeil() {
    if (entryVeil.classList.contains("is-leaving")) return;

    entryVeil.classList.add("is-leaving");
    entryVeil.setAttribute("aria-hidden", "true");

    introScreen.classList.remove("is-waiting");
    introScreen.setAttribute("aria-hidden", "false");

    tryStartBgMusic();
  }

  entryVeil.addEventListener("click", openEntryVeil);
  openGiftBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    openEntryVeil();
  });

  enterBtn.addEventListener("click", () => {
    introScreen.classList.add("is-leaving");
    introScreen.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");

    treeScreen.classList.remove("is-hidden");
    treeScreen.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      treeScreen.classList.add("is-visible");
    });

    tryStartBgMusic();
  });

  reopenIntroBtn.addEventListener("click", () => {
    introScreen.scrollTop = 0;
    document.body.classList.add("no-scroll");
    introScreen.classList.remove("is-leaving");
    introScreen.setAttribute("aria-hidden", "false");
  });

  // --------------------------------------------------------------------------
  // MODAL DE REGALO / ESTRELLA
  // --------------------------------------------------------------------------
  function renderEmbed(embedInfo) {
    modalEmbedWrap.innerHTML = "";
    modalEmbedWrap.className = "modal-embed-wrap";
    if (!embedInfo) {
      modalEmbedWrap.classList.add("is-hidden");
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.src = embedInfo.src;
    iframe.allow =
      "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    iframe.loading = "eager";
    iframe.title = "Reproductor de canción";

    modalEmbedWrap.classList.add(
      embedInfo.type === "spotify" ? "is-spotify" : "is-youtube"
    );
    modalEmbedWrap.appendChild(iframe);
  }

  function openDetailModal(item, options = {}) {
    const isStar = Boolean(options.isStar);

    // Pausar la música de fondo si este elemento tiene canción/embed
    const hasAudioSrc = Boolean(item.audioSrc && item.audioSrc.trim());
    const embedInfo = getEmbedInfo(item.songUrl);
    if (hasAudioSrc || embedInfo || !isStar) {
      pauseBgMusicForGift();
    }

    // Cabecera visual
    if (isStar) {
      modalGiftImg.classList.add("is-hidden");
      modalStarOrnament.classList.remove("is-hidden");
      reasonHeading.textContent = "¿Por qué este álbum?";
    } else {
      modalStarOrnament.classList.add("is-hidden");
      modalGiftImg.src =
        item.image || "assets/images/christmas/gift-svgrepo1.svg";
      modalGiftImg.classList.remove("is-hidden");
      reasonHeading.textContent = "¿Por qué esta canción?";
    }

    modalGiftLabel.textContent = item.label || "Regalo";
    modalSongTitle.textContent = item.songTitle || "Detalle";
    if (item.artist) {
      modalSongArtist.textContent = item.artist;
      modalSongArtist.classList.remove("is-hidden");
    } else {
      modalSongArtist.textContent = "";
      modalSongArtist.classList.add("is-hidden");
    }

    renderParagraphs(modalReason, item.reason);

    // Enlace externo
    if (item.songUrl && item.songUrl.trim()) {
      modalSongLink.href = item.songUrl.trim();
      modalSongLinkText.textContent =
        item.songLinkLabel || "Abrir enlace de la canción";
      modalSongUrlPreview.textContent = item.songUrl.trim();
      modalLinkWrap.classList.remove("is-hidden");
    } else {
      modalSongLink.removeAttribute("href");
      modalSongUrlPreview.textContent = "";
      modalLinkWrap.classList.add("is-hidden");
    }

    // Reproducción
    modalAudioNote.classList.add("is-hidden");
    modalAudioNote.textContent = "";

    if (hasAudioSrc) {
      renderEmbed(null);
      modalAudioPlayer.classList.remove("is-hidden");
      currentMode = "gift-audio";

      const targetSrc = item.audioSrc.trim();
      if (giftAudio.getAttribute("data-src") !== targetSrc) {
        giftAudio.src = targetSrc;
        giftAudio.setAttribute("data-src", targetSrc);
        giftAudio.currentTime = 0;
        modalSeek.value = "0";
        playerCurrentTime.textContent = "0:00";
        playerDuration.textContent = "0:00";
      }

      giftAudio.volume = parseFloat(audioVolumeSlider.value) || 0.8;
      const playPromise = giftAudio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => updatePlaybackUI())
          .catch(() => updatePlaybackUI());
      } else {
        updatePlaybackUI();
      }
    } else {
      giftAudio.pause();
      giftAudio.removeAttribute("src");
      giftAudio.removeAttribute("data-src");
      modalAudioPlayer.classList.add("is-hidden");

      if (embedInfo) {
        currentMode = "embed";
        renderEmbed(embedInfo);
      } else {
        currentMode = "none";
        renderEmbed(null);
        if (!isStar) {
          modalAudioNote.textContent =
            "Agrega una ruta de audio en audioSrc o un enlace de YouTube/Spotify en data.js.";
          modalAudioNote.classList.remove("is-hidden");
        }
      }

      updatePlaybackUI();
    }

    // Mostrar modal
    document.body.classList.add("no-scroll");
    giftModal.classList.remove("is-hidden");
    giftModal.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      giftModal.classList.add("is-open");
    });
    modalCloseBtn.focus();
  }

  function openGift(index) {
    const gift = gifts[index];
    if (!gift) return;

    activeGiftIndex = index;
    openedIndices.add(index);
    updateStarUI();
    openDetailModal(gift, { isStar: false });
  }

  function handleStarClick() {
    if (!isStarUnlocked()) {
      const remaining = gifts.length - openedIndices.size;
      const word = remaining === 1 ? "regalo" : "regalos";
      showToast(
        `Te falta abrir ${remaining} ${word} para desbloquear la estrella`
      );

      treeStarBtn.classList.remove("is-shaking");
      void treeStarBtn.offsetWidth;
      treeStarBtn.classList.add("is-shaking");
      return;
    }

    activeGiftIndex = -1;
    const starData = config.star || {
      label: "Estrella del árbol",
      songTitle: "Sorpresa final",
      reason: "¡Abriste todos los regalos!",
    };
    openDetailModal(starData, { isStar: true });
  }

  treeStarBtn.addEventListener("click", handleStarClick);

  function closeGiftModal() {
    if (giftModal.classList.contains("is-hidden")) return;

    const wasEmbed = currentMode === "embed";
    if (!modalEmbedWrap.classList.contains("is-hidden")) {
      renderEmbed(null);
    }

    if (wasEmbed) {
      currentMode = "none";
      activeGiftIndex = -1;
    }

    giftModal.classList.remove("is-open");
    giftModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");

    setTimeout(() => {
      giftModal.classList.add("is-hidden");

      // Notificar una sola vez al desbloquear la estrella
      if (isStarUnlocked() && !starUnlockedNotified && gifts.length > 0) {
        starUnlockedNotified = true;
        showToast("✦ ¡Ya puedes abrir la estrella en la punta del árbol!", 4400);
      }
    }, 260);

    // Reanudar música de fondo sincrónicamente dentro del gesto de cierre (clave en móvil)
    if (wasEmbed || currentMode !== "gift-audio" || giftAudio.paused || giftAudio.ended) {
      if (bgAvailable && !bgPausedByUser) {
        currentMode = "bg-audio";
        if (bgMode === "yt" && bgYtPlayer && bgYtReady) {
          bgYtPlayer.unMute();
          bgYtPlayer.setVolume(Math.round(bgAudio.volume * 100));
          bgYtPlayer.playVideo();
          bgYtAudible = true;
          updatePlaybackUI();
        } else if (bgMode === "audio") {
          bgAudio.play().then(() => updatePlaybackUI()).catch(() => updatePlaybackUI());
        }
      }
    } else {
      updatePlaybackUI();
    }
  }

  modalCloseBtn.addEventListener("click", closeGiftModal);
  giftModal.addEventListener("click", (event) => {
    if (event.target === giftModal) {
      closeGiftModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !giftModal.classList.contains("is-hidden")) {
      closeGiftModal();
    }
  });

  // --------------------------------------------------------------------------
  // CONTROLES DE REPRODUCCIÓN (MODAL Y BARRA FLOTANTE)
  // --------------------------------------------------------------------------
  function toggleCurrentAudio() {
    if (currentMode === "bg-audio") {
      if (bgMode === "yt") {
        if (!bgYtPlayer || !bgYtReady) return;
        if (bgYtPlaying) {
          bgPausedByUser = true;
          bgYtPlayer.pauseVideo();
        } else {
          bgPausedByUser = false;
          tryStartBgMusic();
        }
        return;
      }

      if (bgAudio.paused) {
        bgPausedByUser = false;
        bgAudio
          .play()
          .then(() => updatePlaybackUI())
          .catch(() => updatePlaybackUI());
      } else {
        bgPausedByUser = true;
        bgAudio.pause();
        updatePlaybackUI();
      }
      return;
    }

    if (currentMode === "gift-audio") {
      if (giftAudio.paused) {
        pauseBgMusicForGift();
        giftAudio
          .play()
          .then(() => updatePlaybackUI())
          .catch(() => updatePlaybackUI());
      } else {
        giftAudio.pause();
        updatePlaybackUI();
      }
    }
  }

  modalPlayBtn.addEventListener("click", toggleCurrentAudio);
  globalPlayBtn.addEventListener("click", toggleCurrentAudio);

  // Reintento automático en el siguiente toque si en móvil aún estaba cargando YouTube
  document.addEventListener(
    "click",
    (event) => {
      if (globalPlayBtn.contains(event.target)) return;
      if (
        bgMode === "yt" &&
        bgYtReady &&
        !bgYtPlaying &&
        !bgPausedByUser &&
        currentMode === "bg-audio" &&
        giftModal.classList.contains("is-hidden")
      ) {
        tryStartBgMusic();
      }
    },
    { passive: true }
  );

  audioVolumeSlider.addEventListener("input", () => {
    const val = parseFloat(audioVolumeSlider.value);
    if (Number.isNaN(val)) return;
    const clamped = Math.max(0, Math.min(1, val));
    giftAudio.volume = clamped;
    bgAudio.volume = clamped;
    if (bgMode === "yt" && bgYtPlayer && bgYtReady) {
      bgYtPlayer.setVolume(Math.round(clamped * 100));
    }
    syncVolumeUI(clamped);
  });

  giftAudio.addEventListener("loadedmetadata", () => {
    playerDuration.textContent = formatTime(giftAudio.duration);
  });

  giftAudio.addEventListener("timeupdate", () => {
    if (isSeeking) return;
    const dur = giftAudio.duration;
    if (Number.isFinite(dur) && dur > 0) {
      modalSeek.value = String((giftAudio.currentTime / dur) * 100);
      playerCurrentTime.textContent = formatTime(giftAudio.currentTime);
      playerDuration.textContent = formatTime(dur);
    }
  });

  giftAudio.addEventListener("play", updatePlaybackUI);
  giftAudio.addEventListener("pause", updatePlaybackUI);
  giftAudio.addEventListener("ended", () => {
    updatePlaybackUI();
    if (giftModal.classList.contains("is-hidden")) {
      tryStartBgMusic();
    }
  });

  giftAudio.addEventListener("error", () => {
    if (currentMode !== "gift-audio" || activeGiftIndex < 0) return;
    const gift = gifts[activeGiftIndex];
    modalAudioPlayer.classList.add("is-hidden");

    const embedInfo = gift ? getEmbedInfo(gift.songUrl) : null;
    if (embedInfo) {
      currentMode = "embed";
      renderEmbed(embedInfo);
      updatePlaybackUI();
    } else {
      currentMode = "none";
      updatePlaybackUI();
      modalAudioNote.textContent =
        "No se pudo cargar el archivo de audio. Usa el enlace directo abajo.";
      modalAudioNote.classList.remove("is-hidden");
    }
  });

  modalSeek.addEventListener("input", () => {
    isSeeking = true;
    const dur = giftAudio.duration;
    if (Number.isFinite(dur) && dur > 0) {
      const targetTime = (parseFloat(modalSeek.value) / 100) * dur;
      playerCurrentTime.textContent = formatTime(targetTime);
    }
  });

  modalSeek.addEventListener("change", () => {
    const dur = giftAudio.duration;
    if (Number.isFinite(dur) && dur > 0) {
      giftAudio.currentTime = (parseFloat(modalSeek.value) / 100) * dur;
    }
    isSeeking = false;
  });

  // --------------------------------------------------------------------------
  // EFECTO DE NIEVE SUAVE EN CANVAS (RESPONSIVO PARA CELULAR Y PC)
  // --------------------------------------------------------------------------
  function initSnowfall() {
    const canvas = document.getElementById("snowfield");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes = [];
    let windTarget = 0;
    let windCurrent = 0;

    function buildFlakes() {
      const area = width * height;
      const count = Math.min(130, Math.max(42, Math.floor(area / 12000)));
      flakes = [];

      for (let i = 0; i < count; i++) {
        const depth = Math.random() * 0.8 + 0.2;
        flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: 1.1 + depth * 2.5,
          depth,
          speedY: 0.35 + depth * 0.95,
          swayAmplitude: 0.25 + depth * 0.65,
          swaySpeed: 0.008 + Math.random() * 0.014,
          swayPhase: Math.random() * Math.PI * 2,
          alpha: 0.22 + depth * 0.56,
        });
      }
    }

    function drawStaticFlakes() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 245, 255, ${f.alpha.toFixed(3)})`;
        ctx.fill();
      }
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildFlakes();
      if (prefersReducedMotion) {
        drawStaticFlakes();
      }
    }

    window.addEventListener(
      "pointermove",
      (event) => {
        if (width > 0) {
          windTarget = (event.clientX / width - 0.5) * 0.85;
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", resize);
    resize();

    if (prefersReducedMotion) return;

    function animate() {
      ctx.clearRect(0, 0, width, height);
      windCurrent += (windTarget - windCurrent) * 0.03;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swayPhase += f.swaySpeed;
        f.y += f.speedY;
        f.x += Math.sin(f.swayPhase) * f.swayAmplitude + windCurrent * f.depth;

        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) {
          f.x = -8;
        } else if (f.x < -8) {
          f.x = width + 8;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(235, 245, 255, ${f.alpha.toFixed(3)})`;
        ctx.fill();

        if (f.radius > 2.4) {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * 2.1, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(220, 238, 255, ${(f.alpha * 0.14).toFixed(3)})`;
          ctx.fill();
        }
      }

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }

  // Arranque
  hydrateContent();
  initSnowfall();
})();
