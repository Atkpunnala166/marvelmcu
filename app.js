// Avengers MCU Movie Vault Engine
class MCUApp {
  constructor() {
    // Application State
    this.movies = mcuMovies;
    this.activePhase = "all";
    this.activeSort = "release";
    this.searchQuery = "";
    
    // User Accounts State
    this.accounts = JSON.parse(localStorage.getItem("mcu_user_accounts") || "{}");
    this.currentUser = JSON.parse(localStorage.getItem("mcu_current_user") || "null");

    // Load initial watched movies from current user or guest storage
    this.watchedMovies = this.loadWatchedState();
    this.soundEnabled = localStorage.getItem("mcu_sound_enabled") !== "false";

    // DOM Element References
    this.gridContainer = document.getElementById("moviesGrid");
    this.searchInput = document.getElementById("searchInput");
    this.phaseTabs = document.querySelectorAll(".phase-tab");
    this.sortBtns = document.querySelectorAll(".sort-btn");
    this.progressBarInner = document.getElementById("progressBarInner");
    this.watchedCounter = document.getElementById("watchedCounter");
    this.progressPercent = document.getElementById("progressPercent");
    this.storageAccountLabel = document.getElementById("storageAccountLabel");
    this.resetBtn = document.getElementById("resetTrackerBtn");
    this.headerPartyPopperBtn = document.getElementById("headerPartyPopperBtn");
    this.soundToggleBtn = document.getElementById("soundToggleBtn");

    // Auth Element References
    this.openAuthModalBtn = document.getElementById("openAuthModalBtn");
    this.userProfileBadge = document.getElementById("userProfileBadge");
    this.userDisplayName = document.getElementById("userDisplayName");
    this.signOutBtn = document.getElementById("signOutBtn");

    this.authModal = document.getElementById("authModal");
    this.authModalCloseBtn = document.getElementById("authModalCloseBtn");
    this.googleSignInBtn = document.getElementById("googleSignInBtn");
    this.authTabSignUp = document.getElementById("authTabSignUp");
    this.authTabSignIn = document.getElementById("authTabSignIn");
    this.signUpForm = document.getElementById("signUpForm");
    this.signInForm = document.getElementById("signInForm");
    this.authStatusMsg = document.getElementById("authStatusMsg");

    // Movie Modal References
    this.modalOverlay = document.getElementById("modalOverlay");
    this.modalCloseBtn = document.getElementById("modalCloseBtn");
    this.modalPoster = document.getElementById("modalPoster");
    this.modalTitle = document.getElementById("modalTitle");
    this.modalRelease = document.getElementById("modalRelease");
    this.modalPhase = document.getElementById("modalPhase");
    this.modalSaga = document.getElementById("modalSaga");
    this.modalDuration = document.getElementById("modalDuration");
    this.modalDirector = document.getElementById("modalDirector");
    this.modalBoxOffice = document.getElementById("modalBoxOffice");
    this.modalHeroes = document.getElementById("modalHeroes");
    this.modalVillain = document.getElementById("modalVillain");
    this.modalInfinity = document.getElementById("modalInfinity");
    this.modalSynopsis = document.getElementById("modalSynopsis");
    this.modalHighlights = document.getElementById("modalHighlights");
    this.modalWatchBtn = document.getElementById("modalWatchBtn");
    this.modalUpcomingBanner = document.getElementById("modalUpcomingBanner");

    // Modal Re-Release References
    this.modalReReleaseSection = document.getElementById("modalReReleaseSection");
    this.modalReReleaseTitle = document.getElementById("modalReReleaseTitle");
    this.modalReReleaseDate = document.getElementById("modalReReleaseDate");
    this.modalReReleaseBoxOffice = document.getElementById("modalReReleaseBoxOffice");
    this.modalReReleaseNotes = document.getElementById("modalReReleaseNotes");
    this.modalReReleaseBonusList = document.getElementById("modalReReleaseBonusList");

    // Three Rating Panel References
    this.modalRatingImdb = document.getElementById("modalRatingImdb");
    this.modalRatingRt = document.getElementById("modalRatingRt");
    this.modalRatingLb = document.getElementById("modalRatingLb");

    // Media & Platforms References
    this.modalTrailerBtn = document.getElementById("modalTrailerBtn");
    this.modalWatchMovieBtn = document.getElementById("modalWatchMovieBtn");
    this.modalPlatformsList = document.getElementById("modalPlatformsList");

    // Celebration References
    this.celebrationModal = document.getElementById("celebrationModal");
    this.celebrationCanvas = document.getElementById("celebrationCanvas");
    this.closeCelebrationBtn = document.getElementById("closeCelebrationBtn");
    this.celebrateAgainBtn = document.getElementById("celebrateAgainBtn");
    this.dismissCelebrationBtn = document.getElementById("dismissCelebrationBtn");

    this.currentActiveMovieId = null;
    this.activeMovieForModal = null;

    // Web Audio Synthesizer Context
    this.audioCtx = null;
    this.confettiParticles = [];
    this.confettiAnimId = null;

    this.init();
  }

  init() {
    this.updateSoundToggleUI();
    this.updateAuthUI();
    this.attachEventListeners();
    this.attachAuthEventListeners();
    this.initCanvas();
    this.initDoomsdayCountdown();
    this.render();

    // AUTO POPUP SIGN IN MODAL ON SITE OPEN IF NOT LOGGED IN
    if (!this.currentUser) {
      setTimeout(() => {
        if (this.authModal && !this.currentUser) {
          this.authModal.classList.add("active");
          this.playSound("openModal");
        }
      }, 700);
    }
  }

  initDoomsdayCountdown() {
    const daysEl = document.getElementById("doomDays");
    const hoursEl = document.getElementById("doomHours");
    const minsEl = document.getElementById("doomMins");
    const secsEl = document.getElementById("doomSecs");
    const detailsBtn = document.getElementById("doomsdayDetailsBtn");

    if (detailsBtn) {
      detailsBtn.addEventListener("click", () => {
        const doomsdayMovie = this.movies.find((m) => m.id === "avengers-doomsday");
        if (doomsdayMovie) {
          this.openModal(doomsdayMovie);
        }
      });
    }

    const phase6Cards = document.querySelectorAll(".phase6-card");
    phase6Cards.forEach((card) => {
      card.addEventListener("click", () => {
        const movieId = card.getAttribute("data-movie-id");
        if (movieId) {
          const targetMovie = this.movies.find((m) => m.id === movieId);
          if (targetMovie) {
            this.openModal(targetMovie);
          }
        }
      });
    });

    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    // Avengers: Doomsday Release Date: December 18, 2026 UTC
    const targetDate = new Date("2026-12-18T00:00:00Z").getTime();

    const updateClock = () => {
      const now = new Date().getTime();
      const diff = targetDate - now;

      if (diff <= 0) {
        daysEl.textContent = "000";
        hoursEl.textContent = "00";
        minsEl.textContent = "00";
        secsEl.textContent = "00";
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((diff % (1000 * 60)) / 1000);

      daysEl.textContent = String(days).padStart(3, "0");
      hoursEl.textContent = String(hours).padStart(2, "0");
      minsEl.textContent = String(mins).padStart(2, "0");
      secsEl.textContent = String(secs).padStart(2, "0");
    };

    updateClock();
    setInterval(updateClock, 1000);
  }

  loadWatchedState() {
    if (this.currentUser && this.accounts[this.currentUser.email]) {
      const userWatched = this.accounts[this.currentUser.email].watchedMovies || [];
      return new Set(userWatched);
    }
    return new Set(JSON.parse(localStorage.getItem("mcu_watched_movies") || "[]"));
  }

  saveWatchedState() {
    const list = Array.from(this.watchedMovies);
    if (this.currentUser && this.accounts[this.currentUser.email]) {
      this.accounts[this.currentUser.email].watchedMovies = list;
      localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));
    } else {
      localStorage.setItem("mcu_watched_movies", JSON.stringify(list));
    }
    this.updateProgressDashboard();
  }

  updateAuthUI() {
    if (this.currentUser) {
      if (this.openAuthModalBtn) this.openAuthModalBtn.style.display = "none";
      if (this.userProfileBadge) this.userProfileBadge.style.display = "flex";
      if (this.userDisplayName) {
        const name = this.currentUser.name || this.currentUser.email.split("@")[0];
        const alias = this.currentUser.heroAlias ? ` (${this.currentUser.heroAlias})` : "";
        const icon = this.currentUser.isGoogle ? "🌐" : "👤";
        this.userDisplayName.textContent = `${icon} AGENT: ${name.toUpperCase()}${alias}`;
      }
      if (this.storageAccountLabel) {
        this.storageAccountLabel.textContent = `Saved to Agent Profile (${this.currentUser.email})`;
      }
    } else {
      if (this.openAuthModalBtn) this.openAuthModalBtn.style.display = "block";
      if (this.userProfileBadge) this.userProfileBadge.style.display = "none";
      if (this.storageAccountLabel) {
        this.storageAccountLabel.textContent = "Saved to Guest Local Storage";
      }
    }
  }

  attachAuthEventListeners() {
    if (this.openAuthModalBtn) {
      this.openAuthModalBtn.addEventListener("click", () => {
        this.playSound("openModal");
        if (this.authModal) this.authModal.classList.add("active");
      });
    }

    if (this.authModalCloseBtn) {
      this.authModalCloseBtn.addEventListener("click", () => {
        if (this.authModal) this.authModal.classList.remove("active");
      });
    }

    if (this.authModal) {
      this.authModal.addEventListener("click", (e) => {
        if (e.target === this.authModal) this.authModal.classList.remove("active");
      });
    }

    // Google One-Click Quick Sign In
    if (this.googleSignInBtn) {
      this.googleSignInBtn.addEventListener("click", () => {
        this.playSound("watched");
        
        const googleUser = {
          name: "Google Avenger Agent",
          email: "avenger.google.user@gmail.com",
          heroAlias: "Captain Marvel",
          isGoogle: true
        };

        if (!this.accounts[googleUser.email]) {
          this.accounts[googleUser.email] = {
            ...googleUser,
            createdAt: new Date().toISOString(),
            watchedMovies: Array.from(this.watchedMovies)
          };
          localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));
        }

        this.currentUser = googleUser;
        localStorage.setItem("mcu_current_user", JSON.stringify(this.currentUser));
        this.watchedMovies = new Set(this.accounts[googleUser.email].watchedMovies || []);

        if (this.authStatusMsg) {
          this.authStatusMsg.className = "auth-status-msg success";
          this.authStatusMsg.textContent = "🌐 SIGNED IN SUCCESSFULLY WITH GOOGLE!";
        }

        setTimeout(() => {
          if (this.authModal) this.authModal.classList.remove("active");
          this.updateAuthUI();
          this.render();
        }, 800);
      });
    }

    // Toggle Sign Up / Sign In Tabs
    if (this.authTabSignUp && this.authTabSignIn) {
      this.authTabSignUp.addEventListener("click", () => {
        this.playSound("click");
        this.authTabSignUp.classList.add("active");
        this.authTabSignIn.classList.remove("active");
        this.signUpForm.style.display = "flex";
        this.signInForm.style.display = "none";
        this.authStatusMsg.textContent = "";
      });

      this.authTabSignIn.addEventListener("click", () => {
        this.playSound("click");
        this.authTabSignIn.classList.add("active");
        this.authTabSignUp.classList.remove("active");
        this.signInForm.style.display = "flex";
        this.signUpForm.style.display = "none";
        this.authStatusMsg.textContent = "";
      });
    }

    // Sign Up Form Submit
    if (this.signUpForm) {
      this.signUpForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("signUpName").value.trim();
        const email = document.getElementById("signUpEmail").value.trim().toLowerCase();
        const heroAlias = document.getElementById("signUpHero").value.trim();
        const password = document.getElementById("signUpPassword").value;

        if (this.accounts[email]) {
          this.authStatusMsg.className = "auth-status-msg error";
          this.authStatusMsg.textContent = "❌ Account with this Email/ID already exists! Try Sign In.";
          return;
        }

        const newAccount = {
          name,
          email,
          heroAlias,
          password,
          createdAt: new Date().toISOString(),
          watchedMovies: Array.from(this.watchedMovies)
        };

        this.accounts[email] = newAccount;
        localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));

        this.currentUser = { name, email, heroAlias };
        localStorage.setItem("mcu_current_user", JSON.stringify(this.currentUser));

        this.playSound("watched");
        this.authStatusMsg.className = "auth-status-msg success";
        this.authStatusMsg.textContent = "⚡ STARK AGENT ACCOUNT REGISTERED & LOGGED IN!";

        setTimeout(() => {
          if (this.authModal) this.authModal.classList.remove("active");
          this.updateAuthUI();
          this.render();
        }, 1000);
      });
    }

    // Sign In Form Submit
    if (this.signInForm) {
      this.signInForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("signInEmail").value.trim().toLowerCase();
        const password = document.getElementById("signInPassword").value;

        const account = this.accounts[email];
        if (!account || account.password !== password) {
          this.authStatusMsg.className = "auth-status-msg error";
          this.authStatusMsg.textContent = "❌ Invalid Agent Email or Passcode!";
          return;
        }

        this.currentUser = { name: account.name, email: account.email, heroAlias: account.heroAlias };
        localStorage.setItem("mcu_current_user", JSON.stringify(this.currentUser));
        this.watchedMovies = new Set(account.watchedMovies || []);
        
        this.playSound("watched");
        this.authStatusMsg.className = "auth-status-msg success";
        this.authStatusMsg.textContent = `🔑 WELCOME BACK, AGENT ${account.name.toUpperCase()}!`;

        setTimeout(() => {
          if (this.authModal) this.authModal.classList.remove("active");
          this.updateAuthUI();
          this.render();
        }, 1000);
      });
    }

    // Sign Out
    if (this.signOutBtn) {
      this.signOutBtn.addEventListener("click", () => {
        this.playSound("click");
        this.currentUser = null;
        localStorage.removeItem("mcu_current_user");
        this.watchedMovies = new Set(JSON.parse(localStorage.getItem("mcu_watched_movies") || "[]"));
        this.updateAuthUI();
        this.render();
      });
    }
  }

  initCanvas() {
    if (this.celebrationCanvas) {
      this.celebrationCanvas.width = window.innerWidth;
      this.celebrationCanvas.height = window.innerHeight;
      window.addEventListener("resize", () => {
        if (this.celebrationCanvas) {
          this.celebrationCanvas.width = window.innerWidth;
          this.celebrationCanvas.height = window.innerHeight;
        }
      });
    }
  }

  // Audio Synthesizer for Stark Tech HUD UI
  playSound(type) {
    if (!this.soundEnabled) return;
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume();
      }

      const now = this.audioCtx.currentTime;

      if (type === "click") {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.type = "sine";
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === "watched") {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.type = "triangle";
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === "openModal") {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.type = "sine";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.12);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === "fanfare") {
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
        notes.forEach((freq, idx) => {
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);

          osc.type = "triangle";
          const startTime = now + idx * 0.1;
          osc.frequency.setValueAtTime(freq, startTime);
          gain.gain.setValueAtTime(0.25, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.5);
          osc.start(startTime);
          osc.stop(startTime + 0.5);
        });
      }
    } catch (e) {
      // Audio context fallbacks silently if restricted
    }
  }

  updateSoundToggleUI() {
    if (this.soundToggleBtn) {
      this.soundToggleBtn.textContent = this.soundEnabled ? "🔊 SOUND: ON" : "🔇 SOUND: MUTED";
    }
  }

  attachEventListeners() {
    if (this.soundToggleBtn) {
      this.soundToggleBtn.addEventListener("click", () => {
        this.soundEnabled = !this.soundEnabled;
        localStorage.setItem("mcu_sound_enabled", this.soundEnabled);
        this.updateSoundToggleUI();
        if (this.soundEnabled) this.playSound("click");
      });
    }

    if (this.searchInput) {
      this.searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.render();
      });
    }

    this.phaseTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        this.playSound("click");
        this.phaseTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        this.activePhase = tab.dataset.phase;
        this.render();
      });
    });

    this.sortBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.playSound("click");
        this.sortBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        this.activeSort = btn.dataset.sort;
        this.render();
      });
    });

    if (this.headerPartyPopperBtn) {
      this.headerPartyPopperBtn.addEventListener("click", () => {
        this.triggerMCUCompletionCelebration();
      });
    }

    if (this.resetBtn) {
      this.resetBtn.addEventListener("click", () => {
        if (confirm("Reset all watched MCU movie progress?")) {
          this.playSound("click");
          this.watchedMovies.clear();
          this.saveWatchedState();
          this.render();
        }
      });
    }

    if (this.modalCloseBtn) {
      this.modalCloseBtn.addEventListener("click", () => this.closeModal());
    }
    if (this.modalOverlay) {
      this.modalOverlay.addEventListener("click", (e) => {
        if (e.target === this.modalOverlay) this.closeModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.closeModal();
        this.closeCelebration();
        if (this.authModal) this.authModal.classList.remove("active");
      }
    });

    if (this.modalWatchBtn) {
      this.modalWatchBtn.addEventListener("click", () => {
        if (this.currentActiveMovieId) {
          this.toggleWatched(this.currentActiveMovieId);
          this.updateModalWatchBtn(this.currentActiveMovieId);
        }
      });
    }

    if (this.closeCelebrationBtn) {
      this.closeCelebrationBtn.addEventListener("click", () => this.closeCelebration());
    }
    if (this.dismissCelebrationBtn) {
      this.dismissCelebrationBtn.addEventListener("click", () => this.closeCelebration());
    }
    if (this.celebrateAgainBtn) {
      this.celebrateAgainBtn.addEventListener("click", () => {
        this.launchPartyPopperBlast();
      });
    }
  }

  toggleWatched(movieId) {
    if (this.watchedMovies.has(movieId)) {
      this.watchedMovies.delete(movieId);
      this.playSound("click");
    } else {
      this.watchedMovies.add(movieId);
      this.playSound("watched");
      
      if (this.watchedMovies.size === this.movies.length) {
        setTimeout(() => {
          this.triggerMCUCompletionCelebration();
        }, 300);
      }
    }
    this.saveWatchedState();

    const card = document.querySelector(`.movie-card[data-id="${movieId}"]`);
    if (card) {
      const isWatched = this.watchedMovies.has(movieId);
      card.classList.toggle("watched", isWatched);
      const btn = card.querySelector(".toggle-watched-btn");
      if (btn) {
        btn.textContent = isWatched ? "✓ WATCHED" : "+ MARK WATCHED";
      }
    }
  }

  triggerMCUCompletionCelebration() {
    this.playSound("fanfare");
    this.launchPartyPopperBlast();
    if (this.celebrationModal) {
      this.celebrationModal.classList.add("active");
      document.body.style.overflow = "hidden";
    }
  }

  launchPartyPopperBlast() {
    this.playSound("fanfare");
    const colors = ["#4cc9f0", "#ffd166", "#e63946", "#7209b7", "#2a9d8f", "#f77f00", "#ffffff"];
    const emojis = ["🎉", "💥", "⭐", "💎", "✨", "🔥"];

    if (this.celebrationCanvas) {
      this.celebrationCanvas.width = window.innerWidth;
      this.celebrationCanvas.height = window.innerHeight;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;

    for (let i = 0; i < 220; i++) {
      const randOrigin = Math.random();
      let originX = width * 0.5;
      let angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;

      if (randOrigin < 0.4) {
        originX = Math.random() * (width * 0.25);
        angle = (-Math.PI / 4) - (Math.random() * Math.PI / 6);
      } else if (randOrigin > 0.6) {
        originX = width - Math.random() * (width * 0.25);
        angle = (-3 * Math.PI / 4) + (Math.random() * Math.PI / 6);
      }

      const velocity = Math.random() * 22 + 12;

      this.confettiParticles.push({
        x: originX,
        y: height + 20,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        size: Math.random() * 12 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        emoji: Math.random() > 0.7 ? emojis[Math.floor(Math.random() * emojis.length)] : null,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.25,
        gravity: 0.38,
        opacity: 1,
        life: Math.random() * 140 + 100
      });
    }

    if (!this.confettiAnimId) {
      this.animateConfetti();
    }
  }

  animateConfetti() {
    if (!this.celebrationCanvas) return;
    const ctx = this.celebrationCanvas.getContext("2d");
    ctx.clearRect(0, 0, this.celebrationCanvas.width, this.celebrationCanvas.height);

    for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
      const p = this.confettiParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation += p.rotSpeed;
      p.opacity -= 0.005;
      p.life--;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);

      if (p.emoji) {
        ctx.font = `${p.size * 2.2}px sans-serif`;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillText(p.emoji, 0, 0);
      } else {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      }

      ctx.restore();

      if (p.life <= 0 || p.opacity <= 0 || p.y > this.celebrationCanvas.height + 50) {
        this.confettiParticles.splice(i, 1);
      }
    }

    if (this.confettiParticles.length > 0) {
      this.confettiAnimId = requestAnimationFrame(() => this.animateConfetti());
    } else {
      this.confettiAnimId = null;
      ctx.clearRect(0, 0, this.celebrationCanvas.width, this.celebrationCanvas.height);
    }
  }

  closeCelebration() {
    if (this.celebrationModal) {
      this.celebrationModal.classList.remove("active");
      document.body.style.overflow = "auto";
    }
  }

  updateProgressDashboard() {
    const total = this.movies.length;
    const count = this.watchedMovies.size;
    const percentage = Math.round((count / total) * 100);

    if (this.progressBarInner) {
      this.progressBarInner.style.width = `${percentage}%`;
    }
    if (this.watchedCounter) {
      this.watchedCounter.textContent = `${count} / ${total} MOVIES WATCHED`;
    }
    if (this.progressPercent) {
      this.progressPercent.textContent = `${percentage}%`;
    }
  }

  getFilteredAndSortedMovies() {
    let list = [...this.movies];

    if (this.activePhase !== "all") {
      if (this.activePhase === "re-release") {
        list = list.filter((m) => Boolean(m.reRelease && m.reRelease.hasReRelease));
      } else if (this.activePhase === "Infinity Saga") {
        list = list.filter((m) => m.saga === "The Infinity Saga");
      } else if (this.activePhase === "Multiverse Saga") {
        list = list.filter((m) => m.saga === "The Multiverse Saga");
      } else if (this.activePhase === "Mutant Saga") {
        list = list.filter((m) => m.saga === "The Mutant Saga");
      } else {
        list = list.filter((m) => m.phase === this.activePhase);
      }
    }

    if (this.searchQuery) {
      list = list.filter((m) => {
        const titleMatch = m.title.toLowerCase().includes(this.searchQuery);
        const heroMatch = m.heroes.some((h) => h.toLowerCase().includes(this.searchQuery));
        const directorMatch = m.director.toLowerCase().includes(this.searchQuery);
        const phaseMatch = m.phase.toLowerCase().includes(this.searchQuery);
        const reReleaseMatch = m.reRelease ? (
          (m.reRelease.editionName || "").toLowerCase().includes(this.searchQuery) ||
          (m.reRelease.notes || "").toLowerCase().includes(this.searchQuery)
        ) : false;
        return titleMatch || heroMatch || directorMatch || phaseMatch || reReleaseMatch;
      });
    }

    if (this.activeSort === "chrono") {
      list.sort((a, b) => a.chronoOrder - b.chronoOrder);
    } else {
      list.sort((a, b) => a.releaseOrder - b.releaseOrder);
    }

    return list;
  }

  isUpcomingMovie(movie) {
    return Boolean(movie.rating && movie.rating.toLowerCase().includes("upcoming"));
  }

  render() {
    this.updateProgressDashboard();
    const filteredMovies = this.getFilteredAndSortedMovies();

    this.gridContainer.innerHTML = "";

    if (filteredMovies.length === 0) {
      this.gridContainer.innerHTML = `
        <div class="no-results-box">
          <div class="no-results-icon">⚡</div>
          <h3 style="font-family: var(--font-heading); color: var(--stark-cyan); margin-bottom: 0.5rem;">NO MCU MOVIES FOUND</h3>
          <p style="color: var(--text-muted); font-size: 0.9rem;">No films matched your search query "${this.searchQuery}". Try searching for another hero or phase.</p>
        </div>
      `;
      return;
    }

    const PHASE_META = {
      "Phase 1": { badge: "PHASE ONE", subtitle: "2008 – 2012 • THE INFINITY SAGA", icon: "⚡" },
      "Phase 2": { badge: "PHASE TWO", subtitle: "2013 – 2015 • THE INFINITY SAGA", icon: "🛡️" },
      "Phase 3": { badge: "PHASE THREE", subtitle: "2016 – 2019 • THE INFINITY SAGA", icon: "🌌" },
      "Phase 4": { badge: "PHASE FOUR", subtitle: "2021 – 2022 • THE MULTIVERSE SAGA", icon: "🔮" },
      "Phase 5": { badge: "PHASE FIVE", subtitle: "2023 – 2025 • THE MULTIVERSE SAGA", icon: "🌩️" },
      "Phase 6": { badge: "PHASE SIX", subtitle: "2025 – 2027 • THE MULTIVERSE SAGA", icon: "💥" },
      "Phase 7": { badge: "PHASE SEVEN", subtitle: "2028 – 2030 • THE MUTANT SAGA", icon: "🧬", unconfirmed: true },
      "Phase 8": { badge: "PHASE EIGHT", subtitle: "2031 – 2033 • THE MUTANT SAGA", icon: "💥", unconfirmed: true },
      "Phase 9": { badge: "PHASE NINE", subtitle: "2034 – 2035+ • THE MUTANT SAGA", icon: "✨", unconfirmed: true }
    };

    // Group movies by Phase in chronological order
    const phaseGroups = {};
    filteredMovies.forEach((movie) => {
      const p = movie.phase || "Phase 1";
      if (!phaseGroups[p]) phaseGroups[p] = [];
      phaseGroups[p].push(movie);
    });

    Object.keys(phaseGroups).forEach((phaseName) => {
      const moviesInPhase = phaseGroups[phaseName];
      const meta = PHASE_META[phaseName] || { badge: phaseName.toUpperCase(), subtitle: "MCU PHASE", icon: "🎬" };
      const isUnconfirmed = Boolean(meta.unconfirmed);

      const groupSection = document.createElement("section");
      groupSection.className = "phase-group-section";

      groupSection.innerHTML = `
        <div class="phase-header-divider ${isUnconfirmed ? 'unconfirmed-phase-header' : ''}">
          <div class="phase-header-title-group">
            <span class="phase-badge-pill">${meta.icon} ${meta.badge}</span>
            <h2 class="phase-section-title">${phaseName.toUpperCase()}</h2>
            <span class="phase-subtitle">${meta.subtitle}</span>
            ${isUnconfirmed ? `<span class="unconfirmed-warning-badge">⚠️ CONCEPT SLATE • NOT OFFICIALLY CONFIRMED</span>` : ''}
          </div>
          <div class="phase-movie-count">${moviesInPhase.length} ${moviesInPhase.length === 1 ? 'FILM' : 'FILMS'}</div>
        </div>
      `;

      const gridDiv = document.createElement("div");
      gridDiv.className = "movies-grid";

      moviesInPhase.forEach((movie) => {
        const isWatched = this.watchedMovies.has(movie.id);
        const isUpcoming = this.isUpcomingMovie(movie);
        const fallbackVector = PosterGenerator.createPosterDataURL(movie);
        const primaryPoster = movie.posterUrl || fallbackVector;
        const backupPoster = movie.posterUrlBackup || fallbackVector;
        const orderLabel = this.activeSort === "chrono" ? `CHRONO #${movie.chronoOrder}` : `RELEASE #${movie.releaseOrder}`;

        const fullPosterIds = ["ghost-rider-mcu", "black-panther-wakanda-reborn", "vision-quest"];
        const isMutantConcept = (movie.phase === "Phase 7" || movie.phase === "Phase 8" || movie.phase === "Phase 9") && !fullPosterIds.includes(movie.id);
        const card = document.createElement("div");
        card.className = `movie-card ${isWatched ? "watched" : ""} ${isUpcoming ? "is-upcoming" : ""} ${isMutantConcept ? "is-mutant-concept" : ""}`;
        card.dataset.id = movie.id;

        const hasReRelease = Boolean(movie.reRelease && movie.reRelease.hasReRelease);

        card.innerHTML = `
          <div class="movie-poster-container">
            <img src="${primaryPoster}" alt="${movie.title}" class="movie-poster-img" loading="lazy" referrerpolicy="no-referrer" data-backup="${backupPoster}" data-vector="${fallbackVector}" onerror="if(!this.dataset.triedBackup){this.dataset.triedBackup='true'; this.src=this.dataset.backup;}else{this.onerror=null; this.src=this.dataset.vector;}">
            <div class="order-number-badge">${orderLabel}</div>
            ${hasReRelease ? `<div class="rerelease-badge-card">🎟️ RE-RELEASE</div>` : (isUpcoming ? `<div class="upcoming-badge-card">⚡ UPCOMING</div>` : `<div class="watched-badge">✓</div>`)}
          </div>
          <div class="movie-card-content">
            <div>
              <h3 class="movie-card-title">${movie.title}</h3>
              <div class="movie-meta-row">
                <span class="movie-phase-tag">${movie.phase}</span>
                <span class="movie-date-tag ${isUpcoming ? 'highlight-upcoming-date' : ''}">📅 ${movie.releaseDate} ${isUpcoming ? '🔥' : ''}</span>
                <span class="movie-rating-tag">${isUpcoming ? '⚡ UPCOMING' : '★ ' + movie.rating.split('/')[0]}</span>
              </div>
              <div class="hero-tags-list">
                ${movie.heroes.slice(0, 3).map((h) => `<span class="hero-tag">${h}</span>`).join("")}
              </div>
            </div>
            <div class="card-action-bar">
              <button class="toggle-watched-btn">${isWatched ? "✓ WATCHED" : "+ MARK WATCHED"}</button>
              <span class="details-link">DETAILS &rarr;</span>
            </div>
          </div>
        `;

        card.addEventListener("click", (e) => {
          if (e.target.classList.contains("toggle-watched-btn")) {
            e.stopPropagation();
            this.toggleWatched(movie.id);
          } else {
            this.openModal(movie);
          }
        });

        gridDiv.appendChild(card);
      });

      groupSection.appendChild(gridDiv);
      this.gridContainer.appendChild(groupSection);
    });
  }

  openModal(movie) {
    this.currentActiveMovieId = movie.id;
    this.activeMovieForModal = movie;
    this.playSound("openModal");

    const isUpcoming = this.isUpcomingMovie(movie);
    const fallbackVector = PosterGenerator.createPosterDataURL(movie);
    const primaryPoster = movie.posterUrl || fallbackVector;
    const backupPoster = movie.posterUrlBackup || fallbackVector;

    if (this.modalPoster) {
      let triedBackup = false;
      this.modalPoster.onerror = () => {
        if (!triedBackup) {
          triedBackup = true;
          this.modalPoster.src = backupPoster;
        } else {
          this.modalPoster.onerror = null;
          this.modalPoster.src = fallbackVector;
        }
      };
      this.modalPoster.src = primaryPoster;
    }

    if (this.modalTitle) this.modalTitle.textContent = movie.title;
    if (this.modalRelease) this.modalRelease.textContent = movie.releaseDate;
    if (this.modalPhase) this.modalPhase.textContent = movie.phase;
    if (this.modalSaga) this.modalSaga.textContent = movie.saga;
    if (this.modalDuration) this.modalDuration.textContent = movie.duration;
    if (this.modalDirector) this.modalDirector.textContent = movie.director;
    if (this.modalBoxOffice) this.modalBoxOffice.textContent = movie.boxOffice;
    
    // THREE RATINGS PANEL IN MODAL (IMDb, Rotten Tomatoes, Letterboxd)
    if (this.modalRatingImdb) {
      this.modalRatingImdb.textContent = isUpcoming ? "⚡ UPCOMING" : (movie.rating.includes("/") ? movie.rating : movie.rating + "/10");
    }
    if (this.modalRatingRt) {
      this.modalRatingRt.textContent = isUpcoming ? "⚡ UPCOMING" : (movie.rottenTomatoes || "N/A");
    }
    if (this.modalRatingLb) {
      this.modalRatingLb.textContent = isUpcoming ? "⚡ UPCOMING" : (movie.letterboxd || "N/A");
    }

    if (this.modalHeroes) this.modalHeroes.textContent = movie.heroes.join(", ");
    if (this.modalVillain) this.modalVillain.textContent = movie.villain;
    if (this.modalInfinity) this.modalInfinity.textContent = movie.infinityStone;
    if (this.modalSynopsis) this.modalSynopsis.textContent = movie.synopsis;

    // MEDIA & TRAILER LINK SETUP
    if (this.modalTrailerBtn) {
      this.modalTrailerBtn.href = movie.trailerUrl || (movie.trailerEmbedId ? `https://www.youtube.com/watch?v=${movie.trailerEmbedId}` : "https://www.youtube.com/@marvel");
      this.modalTrailerBtn.innerHTML = `<span class="btn-icon">▶</span> <span>TRAILER</span>`;
    }
    if (this.modalWatchMovieBtn) {
      this.modalWatchMovieBtn.href = movie.moviePageUrl || movie.watchUrl || "https://www.marvel.com/movies";
      this.modalWatchMovieBtn.innerHTML = `<span class="btn-icon">🍿</span> <span>OFFICIAL MOVIE PAGE</span>`;
    }

    if (this.modalPlatformsList) {
      const platformArray = movie.platforms || (isUpcoming ? ["Theaters"] : ["Disney+"]);
      this.modalPlatformsList.innerHTML = platformArray
        .map((platform) => {
          let platformClass = "platform-disney";
          let icon = "🟦";
          const pLower = platform.toLowerCase();
          if (pLower.includes("apple")) {
            platformClass = "platform-appletv";
            icon = "🍎";
          } else if (pLower.includes("prime") || pLower.includes("amazon")) {
            platformClass = "platform-prime";
            icon = "📦";
          } else if (pLower.includes("netflix")) {
            platformClass = "platform-netflix";
            icon = "🔴";
          } else if (pLower.includes("peacock")) {
            platformClass = "platform-peacock";
            icon = "🦚";
          } else if (pLower.includes("starz")) {
            platformClass = "platform-starz";
            icon = "⭐";
          } else if (pLower.includes("theater")) {
            platformClass = "platform-theaters";
            icon = "🍿";
          }
          return `<span class="platform-badge ${platformClass}">${icon} ${platform}</span>`;
        })
        .join("");
    }

    if (this.modalUpcomingBanner) {
      if (isUpcoming) {
        this.modalUpcomingBanner.style.display = "inline-block";
        this.modalUpcomingBanner.textContent = `⚡ UPCOMING MCU MOVIE EVENT • RELEASE: ${movie.releaseDate.toUpperCase()}`;
      } else {
        this.modalUpcomingBanner.style.display = "none";
      }
    }

    if (this.modalHighlights) {
      this.modalHighlights.innerHTML = movie.keyPoints
        .map((point) => `<li>${point}</li>`)
        .join("");
    }

    if (this.modalReReleaseSection) {
      if (movie.reRelease && movie.reRelease.hasReRelease) {
        this.modalReReleaseSection.style.display = "block";
        if (this.modalReReleaseTitle) this.modalReReleaseTitle.textContent = movie.reRelease.editionName || "Theatrical Re-Release";
        if (this.modalReReleaseDate) this.modalReReleaseDate.textContent = `📅 ${movie.reRelease.reReleaseDate || movie.releaseDate}`;
        if (this.modalReReleaseBoxOffice) this.modalReReleaseBoxOffice.textContent = `💰 ${movie.reRelease.boxOfficeTotal || movie.boxOffice}`;
        if (this.modalReReleaseNotes) this.modalReReleaseNotes.textContent = movie.reRelease.notes || "";
        if (this.modalReReleaseBonusList) {
          const listItems = movie.reRelease.bonusContent || [];
          this.modalReReleaseBonusList.innerHTML = listItems.map((item) => `<li>${item}</li>`).join("");
        }
      } else {
        this.modalReReleaseSection.style.display = "none";
      }
    }

    this.updateModalWatchBtn(movie.id);
    this.modalOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  updateModalWatchBtn(movieId) {
    if (this.modalWatchBtn) {
      const isWatched = this.watchedMovies.has(movieId);
      this.modalWatchBtn.textContent = isWatched ? "✓ WATCHED IN TIMELINE" : "+ MARK AS WATCHED";
      this.modalWatchBtn.classList.toggle("watched-active", isWatched);
      this.modalWatchBtn.style.background = ""; // Clear any old inline style
    }
  }

  closeModal() {
    if (this.modalOverlay) {
      this.modalOverlay.classList.remove("active");
      document.body.style.overflow = "auto";
      this.currentActiveMovieId = null;
      this.activeMovieForModal = null;
    }
  }
}

// Initialize Application on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  window.mcuApp = new MCUApp();
});
