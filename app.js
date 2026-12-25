// Avengers MCU Movie Vault Engine
class MCUApp {
  constructor() {
    // Application State
    this.movies = mcuMovies;
    this.validMovieIds = new Set(this.movies.map((m) => m.id));
    this.activePhase = "all";
    this.activeSort = "release";
    this.searchQuery = "";
    this.showUnreleased = false;
    this._modalHistoryPushed = false;
    this.serverAvailable = false;

    // User Accounts State
    this.accounts = this.safeJsonParse(localStorage.getItem("mcu_user_accounts"), {});
    this.currentUser = this.normalizeUser(this.safeJsonParse(localStorage.getItem("mcu_current_user"), null));
    if (this.currentUser) {
      localStorage.setItem("mcu_current_user", JSON.stringify(this.currentUser));
    }

    // Load initial watched movies from current user or guest storage
    this.watchedMovies = this.loadWatchedState();
    this.soundEnabled = localStorage.getItem("mcu_sound_enabled") !== "false";

    // DOM Element References
    this.gridContainer = document.getElementById("moviesGrid");
    this.searchInput = document.getElementById("searchInput");
    this.phaseTabs = document.querySelectorAll(".phase-tab");
    this.sortBtns = document.querySelectorAll(".sort-btn");
    this.toggleUnreleasedBtn = document.getElementById("toggleUnreleasedBtn");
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
    this.userAvatarEmoji = document.getElementById("userAvatarEmoji");
    this.userDisplayName = document.getElementById("userDisplayName");
    this.signOutBtn = document.getElementById("signOutBtn");

    this.authModal = document.getElementById("authModal");
    this.authModalCloseBtn = document.getElementById("authModalCloseBtn");
    this.googleSignInBtn = document.getElementById("googleSignInBtn");
    this.googleManualForm = document.getElementById("googleManualForm");
    this.googleManualEmail = document.getElementById("googleManualEmail");
    this.googleManualName = document.getElementById("googleManualName");
    this.googleManualCancelBtn = document.getElementById("googleManualCancelBtn");
    this.authTabSignUp = document.getElementById("authTabSignUp");
    this.authTabSignIn = document.getElementById("authTabSignIn");
    this.signUpForm = document.getElementById("signUpForm");
    this.signUpStep1 = document.getElementById("signUpStep1");
    this.signUpStep2 = document.getElementById("signUpStep2");
    this.sendOtpBtn = document.getElementById("sendOtpBtn");
    this.resendOtpBtn = document.getElementById("resendOtpBtn");
    this.editSignUpDetailsBtn = document.getElementById("editSignUpDetailsBtn");
    this.signUpOtpInput = document.getElementById("signUpOtpInput");
    this.otpSentNotice = document.getElementById("otpSentNotice");
    this.pendingOtp = null;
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
    this.modalTelegramBtn = document.getElementById("modalTelegramBtn");
    this.modalTelegramStatus = document.getElementById("modalTelegramStatus");
    this.modalPlatformsList = document.getElementById("modalPlatformsList");
    this.doomsdayTelegramBtn = document.getElementById("doomsdayTelegramBtn");
    this.spotlightTelegramStatus = document.getElementById("spotlightTelegramStatus");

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
    this.syncDynamicCounts();
    this.updateSoundToggleUI();
    this.updateAuthUI();
    this.attachEventListeners();
    this.attachAuthEventListeners();
    this.initCanvas();
    this.initDoomsdayCountdown();
    this.render();
    this.syncSessionFromServer();

    // AUTO POPUP SIGN IN MODAL ON SITE OPEN IF NOT LOGGED IN
    if (!this.currentUser) {
      setTimeout(() => {
        if (this.authModal && !this.currentUser) {
          this.openAuthModal("signin");
        }
      }, 700);
    }
  }

  syncDynamicCounts() {
    const allTab = document.querySelector('.phase-tab[data-phase="all"]');
    if (allTab) {
      allTab.textContent = `ALL MOVIES (${this.movies.length})`;
    }
    const celebrationTotalEl = document.getElementById("celebrationTotalCount");
    if (celebrationTotalEl) {
      celebrationTotalEl.textContent = String(this.movies.length);
    }
  }

  safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  normalizeUser(user) {
    if (!user || !user.email) return null;
    const email = this.normalizeEmail(user.email);
    if (!email) return null;
    return {
      name: String(user.name || email.split("@")[0]).trim(),
      email,
      heroAlias: String(user.heroAlias || "").trim(),
      isGoogle: Boolean(user.isGoogle),
      picture: String(user.picture || "")
    };
  }

  sanitizeWatchedList(list) {
    const arr = Array.isArray(list) ? list : (list ? [list] : []);
    const clean = [];
    const seen = new Set();
    for (const id of arr) {
      const strId = String(id || "").trim();
      if (strId && this.validMovieIds.has(strId) && !seen.has(strId)) {
        seen.add(strId);
        clean.push(strId);
      }
    }
    return clean;
  }

  async hashPassword(password) {
    const raw = String(password || "");
    try {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch {
      // Fallback below
    }
    let h1 = 0xdeadbeef ^ raw.length;
    let h2 = 0x41c6ce57 ^ raw.length;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  async apiRequest(path, options = {}) {
    if (!window.location || !window.location.protocol.startsWith("http")) {
      return null;
    }
    try {
      const res = await fetch(path, {
        headers: { "Content-Type": "application/json" },
        ...options
      });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok, status: res.status, data };
    } catch {
      return null;
    }
  }

  async syncSessionFromServer() {
    const health = await this.apiRequest("/api/health", { method: "GET" });
    if (!health || !health.ok) return;
    this.serverAvailable = true;

    if (!this.currentUser) return;
    const email = this.normalizeEmail(this.currentUser.email);
    const res = await this.apiRequest(`/api/user/watched?email=${encodeURIComponent(email)}`, { method: "GET" });

    if (res && res.ok && res.data && res.data.ok) {
      const serverWatched = this.sanitizeWatchedList(res.data.watchedMovies);
      const serverUser = this.normalizeUser(res.data.user || this.currentUser);
      if (serverUser) {
        this.currentUser = serverUser;
        localStorage.setItem("mcu_current_user", JSON.stringify(this.currentUser));
      }
      const existingLocal = this.accounts[email] || {};
      this.accounts[email] = {
        ...existingLocal,
        ...this.currentUser,
        watchedMovies: serverWatched
      };
      localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));
      this.watchedMovies = new Set(serverWatched);
      this.updateAuthUI();
      this.render();
      if (this.currentActiveMovieId) {
        this.updateModalWatchBtn(this.currentActiveMovieId);
      }
    } else if (res && res.status === 404) {
      // Account exists in localStorage but not yet in server DB: migrate it safely
      const localAcc = this.accounts[email] || {};
      const watchedList = this.sanitizeWatchedList(Array.from(this.watchedMovies));
      await this.apiRequest("/api/user/watched", {
        method: "POST",
        body: JSON.stringify({
          email,
          name: this.currentUser.name,
          heroAlias: this.currentUser.heroAlias || "",
          passwordHash: localAcc.passwordHash || "",
          isGoogle: Boolean(this.currentUser.isGoogle),
          picture: this.currentUser.picture || "",
          watchedMovies: watchedList
        })
      });
    }
  }

  initDoomsdayCountdown() {
    const daysEl = document.getElementById("doomDays");
    const hoursEl = document.getElementById("doomHours");
    const minsEl = document.getElementById("doomMins");
    const secsEl = document.getElementById("doomSecs");
    const detailsBtn = document.getElementById("doomsdayDetailsBtn");
    const swDetailsBtn = document.getElementById("secretWarsDetailsBtn");

    if (detailsBtn) {
      detailsBtn.addEventListener("click", () => {
        const doomsdayMovie = this.movies.find((m) => m.id === "avengers-doomsday");
        if (doomsdayMovie) {
          this.openModal(doomsdayMovie);
        }
      });
    }

    if (swDetailsBtn) {
      swDetailsBtn.addEventListener("click", () => {
        const swMovie = this.movies.find((m) => m.id === "avengers-secret-wars");
        if (swMovie) {
          this.openModal(swMovie);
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
    if (this.currentUser && this.currentUser.email) {
      const email = this.normalizeEmail(this.currentUser.email);
      const account = this.accounts[email];
      if (account) {
        return new Set(this.sanitizeWatchedList(account.watchedMovies));
      }
      // Ensure account bucket exists so user's watched movies never leak into guest storage
      this.accounts[email] = {
        ...this.currentUser,
        createdAt: new Date().toISOString(),
        watchedMovies: []
      };
      localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));
      return new Set();
    }
    const guestList = this.safeJsonParse(localStorage.getItem("mcu_watched_movies"), []);
    return new Set(this.sanitizeWatchedList(guestList));
  }

  saveWatchedState() {
    const list = this.sanitizeWatchedList(Array.from(this.watchedMovies));
    this.watchedMovies = new Set(list);

    if (this.currentUser && this.currentUser.email) {
      const email = this.normalizeEmail(this.currentUser.email);
      const existing = this.accounts[email] || { ...this.currentUser, createdAt: new Date().toISOString() };
      existing.watchedMovies = list;
      existing.updatedAt = new Date().toISOString();
      this.accounts[email] = existing;
      localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));

      // Persist to backend server DB if available
      if (window.location && window.location.protocol.startsWith("http")) {
        fetch("/api/user/watched", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          keepalive: true,
          body: JSON.stringify({
            email,
            name: this.currentUser.name,
            heroAlias: this.currentUser.heroAlias || "",
            isGoogle: Boolean(this.currentUser.isGoogle),
            picture: this.currentUser.picture || "",
            watchedMovies: list
          })
        }).catch(() => {});
      }
    } else {
      localStorage.setItem("mcu_watched_movies", JSON.stringify(list));
    }
    this.updateProgressDashboard();
  }

  updateAuthUI() {
    if (this.currentUser) {
      if (this.openAuthModalBtn) this.openAuthModalBtn.style.display = "none";
      if (this.userProfileBadge) this.userProfileBadge.style.display = "flex";
      if (this.userAvatarEmoji) {
        if (this.currentUser.picture) {
          this.userAvatarEmoji.innerHTML = `<img src="${this.currentUser.picture}" alt="Avatar" class="user-avatar-img" referrerpolicy="no-referrer">`;
        } else {
          this.userAvatarEmoji.textContent = this.currentUser.isGoogle ? "🌐" : "👤";
        }
      }
      if (this.userDisplayName) {
        const name = this.currentUser.name || this.currentUser.email.split("@")[0];
        const alias = this.currentUser.heroAlias ? ` (${this.currentUser.heroAlias})` : "";
        const prefix = this.currentUser.isGoogle ? "GOOGLE" : "AGENT";
        this.userDisplayName.textContent = `${prefix}: ${name.toUpperCase()}${alias}`;
      }
      if (this.storageAccountLabel) {
        this.storageAccountLabel.textContent = `Saved to Profile (${this.currentUser.email})`;
      }
    } else {
      if (this.openAuthModalBtn) this.openAuthModalBtn.style.display = "block";
      if (this.userProfileBadge) this.userProfileBadge.style.display = "none";
      if (this.storageAccountLabel) {
        this.storageAccountLabel.textContent = "Saved to Guest Local Storage (Sign in to sync)";
      }
    }
  }

  setAuthStatus(type, message) {
    if (!this.authStatusMsg) return;
    this.authStatusMsg.className = type ? `auth-status-msg ${type}` : "auth-status-msg";
    this.authStatusMsg.textContent = message || "";
  }

  switchAuthTab(tab) {
    if (!this.authTabSignUp || !this.authTabSignIn || !this.signUpForm || !this.signInForm) return;
    if (tab === "signin") {
      this.authTabSignIn.classList.add("active");
      this.authTabSignUp.classList.remove("active");
      this.signInForm.style.display = "flex";
      this.signUpForm.style.display = "none";
    } else {
      this.authTabSignUp.classList.add("active");
      this.authTabSignIn.classList.remove("active");
      this.signUpForm.style.display = "flex";
      this.signInForm.style.display = "none";
      this.resetSignUpSteps();
    }
    this.setAuthStatus("", "");
  }

  resetSignUpSteps() {
    this.pendingOtp = null;
    if (this.signUpStep1) this.signUpStep1.style.display = "flex";
    if (this.signUpStep2) this.signUpStep2.style.display = "none";
    if (this.signUpOtpInput) this.signUpOtpInput.value = "";
  }

  generateSixDigitOtp() {
    try {
      if (window.crypto && window.crypto.getRandomValues) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return String(100000 + (arr[0] % 900000));
      }
    } catch {
      // Fallback below
    }
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  async sendSignUpOtp() {
    const name = (document.getElementById("signUpName")?.value || "").trim();
    const email = this.normalizeEmail(document.getElementById("signUpEmail")?.value || "");
    const password = document.getElementById("signUpPassword")?.value || "";

    if (!name || !email || !email.includes("@")) {
      this.setAuthStatus("error", "❌ Please enter a valid Agent Name and Email address.");
      return;
    }
    if (password.length < 4) {
      this.setAuthStatus("error", "❌ Secret Passcode must be at least 4 characters.");
      return;
    }

    if (this.sendOtpBtn) {
      this.sendOtpBtn.disabled = true;
      this.sendOtpBtn.textContent = "⏳ SENDING OTP...";
    }
    this.setAuthStatus("", "📧 Sending verification OTP to your email...");

    try {
      const serverOtpRes = await this.apiRequest("/api/auth/send-otp", {
        method: "POST",
        body: JSON.stringify({ name, email })
      });

      if (serverOtpRes) {
        if (!serverOtpRes.ok) {
          this.setAuthStatus("error", `❌ ${(serverOtpRes.data && serverOtpRes.data.error) || "Could not send OTP."}`);
          return;
        }
        if (serverOtpRes.data && serverOtpRes.data.mode === "smtp") {
          this.pendingOtp = {
            email,
            mode: "smtp",
            expiresAt: Date.now() + 10 * 60 * 1000,
            attempts: 0
          };
          if (this.signUpStep1) this.signUpStep1.style.display = "none";
          if (this.signUpStep2) this.signUpStep2.style.display = "flex";
          if (this.otpSentNotice) {
            this.otpSentNotice.textContent = `📧 A 6-digit verification OTP was sent to ${email}. Enter it below to complete registration.`;
          }
          if (this.signUpOtpInput) this.signUpOtpInput.focus();
          this.setAuthStatus("success", "✅ Verification OTP sent to your email!");
          return;
        }
      } else if (this.accounts[email]) {
        this.setAuthStatus("error", "❌ Account with this Email/ID already exists! Try Sign In.");
        return;
      }

      // Client-side EmailJS OTP (works on GitHub Pages & localhost)
      const emailCfg = window.MCU_EMAIL_CONFIG || {};
      const publicKey = String(emailCfg.emailjsPublicKey || "").trim();
      const serviceId = String(emailCfg.emailjsServiceId || "").trim();
      const templateId = String(emailCfg.emailjsTemplateId || "").trim();
      const expiryMins = Number(emailCfg.otpExpiryMinutes) || 10;

      const otp = this.generateSixDigitOtp();
      const otpHash = await this.hashPassword(`${otp}:${email}`);

      if (publicKey && serviceId && templateId && window.emailjs) {
        const expiryText = new Date(Date.now() + expiryMins * 60 * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        window.emailjs.init({ publicKey });
        await window.emailjs.send(serviceId, templateId, {
          to_email: email,
          email,
          user_email: email,
          to_name: name,
          name,
          otp_code: otp,
          otp,
          passcode: otp,
          time: expiryText,
          expiry_minutes: String(expiryMins),
          app_name: "MCU Order Vault"
        });

        this.pendingOtp = {
          email,
          otpHash,
          mode: "emailjs",
          expiresAt: Date.now() + expiryMins * 60 * 1000,
          attempts: 0
        };
        if (this.signUpStep1) this.signUpStep1.style.display = "none";
        if (this.signUpStep2) this.signUpStep2.style.display = "flex";
        if (this.otpSentNotice) {
          this.otpSentNotice.textContent = `📧 A 6-digit OTP has been sent to ${email}. Check your inbox (or spam) and enter it below.`;
        }
        if (this.signUpOtpInput) this.signUpOtpInput.focus();
        this.setAuthStatus("success", "✅ Verification OTP sent to your email!");
        return;
      }

      // Preview fallback when EmailJS / SMTP is not configured yet
      this.pendingOtp = {
        email,
        otpHash,
        mode: "preview",
        expiresAt: Date.now() + expiryMins * 60 * 1000,
        attempts: 0
      };
      if (this.signUpStep1) this.signUpStep1.style.display = "none";
      if (this.signUpStep2) this.signUpStep2.style.display = "flex";
      if (this.otpSentNotice) {
        this.otpSentNotice.innerHTML = `ℹ️ EmailJS is not configured in <code>email-config.js</code> yet. Preview OTP for testing: <strong>${otp}</strong>`;
      }
      if (this.signUpOtpInput) this.signUpOtpInput.focus();
      this.setAuthStatus("success", `📧 Preview OTP ready (${otp}). Add EmailJS keys in email-config.js for live emails.`);
    } catch (err) {
      this.setAuthStatus("error", "❌ Failed to send verification email. Check EmailJS settings or connection.");
    } finally {
      if (this.sendOtpBtn) {
        this.sendOtpBtn.disabled = false;
        this.sendOtpBtn.textContent = "📧 SEND VERIFICATION OTP";
      }
    }
  }

  openAuthModal(defaultTab = "signin") {
    this.playSound("openModal");
    if (this.googleManualForm) this.googleManualForm.style.display = "none";
    this.switchAuthTab(defaultTab);
    if (this.authModal) this.authModal.classList.add("active");
  }

  closeAuthModal() {
    if (this.authModal) this.authModal.classList.remove("active");
    if (this.googleManualForm) this.googleManualForm.style.display = "none";
    this.setAuthStatus("", "");
  }

  applyAuthenticatedSession(user, watchedList, statusMessage) {
    const normalizedUser = this.normalizeUser(user);
    if (!normalizedUser) return;

    const cleanWatched = this.sanitizeWatchedList(watchedList);
    this.currentUser = normalizedUser;
    localStorage.setItem("mcu_current_user", JSON.stringify(this.currentUser));

    const existing = this.accounts[normalizedUser.email] || {};
    this.accounts[normalizedUser.email] = {
      ...existing,
      ...normalizedUser,
      watchedMovies: cleanWatched,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));

    this.watchedMovies = new Set(cleanWatched);
    this.playSound("watched");
    this.setAuthStatus("success", statusMessage);

    // Update UI immediately so watched badges and counts are always accurate
    this.updateAuthUI();
    this.render();
    if (this.currentActiveMovieId) {
      this.updateModalWatchBtn(this.currentActiveMovieId);
    }

    setTimeout(() => {
      this.closeAuthModal();
    }, 850);
  }

  async completeGoogleLogin(profile) {
    const email = this.normalizeEmail(profile.email);
    const name = String(profile.name || email.split("@")[0]).trim();
    const picture = String(profile.picture || "");
    const googleSub = String(profile.googleSub || "");
    const guestWatched = this.currentUser ? [] : this.sanitizeWatchedList(Array.from(this.watchedMovies));

    const res = await this.apiRequest("/api/auth/google", {
      method: "POST",
      body: JSON.stringify({
        email,
        name,
        picture,
        googleSub,
        heroAlias: profile.heroAlias || "",
        guestWatchedMovies: guestWatched
      })
    });

    if (res && res.ok && res.data && res.data.ok) {
      const watched = this.sanitizeWatchedList(res.data.watchedMovies);
      if (res.data.isNew && guestWatched.length > 0) {
        localStorage.removeItem("mcu_watched_movies");
      }
      const countText = watched.length > 0 ? ` (${watched.length} WATCHED MOVIES LOADED)` : "";
      this.applyAuthenticatedSession(res.data.user, watched, `🌐 SIGNED IN WITH GOOGLE!${countText}`);
      return;
    }

    // LocalStorage fallback (when running via file:// or without server.ps1)
    let account = this.accounts[email];
    let isNew = false;
    if (!account) {
      isNew = true;
      account = {
        name,
        email,
        heroAlias: profile.heroAlias || "",
        isGoogle: true,
        googleSub,
        picture,
        createdAt: new Date().toISOString(),
        watchedMovies: guestWatched
      };
      this.accounts[email] = account;
      if (guestWatched.length > 0) {
        localStorage.removeItem("mcu_watched_movies");
      }
    } else {
      if (name) account.name = name;
      if (picture) account.picture = picture;
      account.isGoogle = true;
      this.accounts[email] = account;
    }
    localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));

    const watched = this.sanitizeWatchedList(account.watchedMovies);
    const countText = !isNew && watched.length > 0 ? ` (${watched.length} WATCHED MOVIES LOADED)` : "";
    this.applyAuthenticatedSession(
      { name: account.name, email, heroAlias: account.heroAlias || "", isGoogle: true, picture: account.picture || "" },
      watched,
      `🌐 SIGNED IN WITH GOOGLE!${countText}`
    );
  }

  attachAuthEventListeners() {
    if (this.openAuthModalBtn) {
      this.openAuthModalBtn.addEventListener("click", () => {
        this.openAuthModal("signin");
      });
    }

    if (this.authModalCloseBtn) {
      this.authModalCloseBtn.addEventListener("click", () => {
        this.closeAuthModal();
      });
    }

    if (this.authModal) {
      this.authModal.addEventListener("click", (e) => {
        if (e.target === this.authModal) this.closeAuthModal();
      });
    }

    // Google Sign-In Button
    if (this.googleSignInBtn) {
      this.googleSignInBtn.addEventListener("click", () => {
        this.playSound("click");
        const clientId = (window.MCU_GOOGLE_CONFIG && window.MCU_GOOGLE_CONFIG.clientId || "").trim();
        const isHttp = window.location && window.location.protocol.startsWith("http");

        if (clientId && isHttp && window.google && window.google.accounts && window.google.accounts.oauth2) {
          this.setAuthStatus("", "🌐 Opening Google Account Picker...");
          try {
            const tokenClient = window.google.accounts.oauth2.initTokenClient({
              client_id: clientId,
              scope: "openid email profile",
              prompt: "select_account",
              callback: async (tokenResponse) => {
                if (tokenResponse.error || !tokenResponse.access_token) {
                  this.setAuthStatus("error", "❌ Google Sign-In was cancelled or failed.");
                  return;
                }
                try {
                  const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                    headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
                  });
                  const profile = await userInfoRes.json();
                  if (!profile || !profile.email) {
                    this.setAuthStatus("error", "❌ Could not read Google account email.");
                    return;
                  }
                  await this.completeGoogleLogin({
                    email: profile.email,
                    name: profile.name || profile.given_name || profile.email.split("@")[0],
                    picture: profile.picture || "",
                    googleSub: profile.sub || ""
                  });
                } catch {
                  this.setAuthStatus("error", "❌ Failed to fetch Google profile info.");
                }
              }
            });
            tokenClient.requestAccessToken();
            return;
          } catch {
            // Fall through to manual Google email form if GIS failed to initialize
          }
        }

        // Fallback / Local Google Account Sign-In Form when Client ID is not configured or GIS unavailable
        if (this.googleManualForm) {
          const noteEl = this.googleManualForm.querySelector(".google-manual-note");
          if (noteEl && clientId) {
            noteEl.textContent = !isHttp
              ? "ℹ️ Open this app via http://localhost:8080/ (run server.ps1) for the live Google popup, or sign in with your Google Email below."
              : "ℹ️ Google Sign-In script is unavailable offline or blocked. Sign in with your Google Email below to save & restore your profile.";
          }
          const isHidden = this.googleManualForm.style.display === "none" || !this.googleManualForm.style.display;
          this.googleManualForm.style.display = isHidden ? "flex" : "none";
          if (isHidden && this.googleManualEmail) {
            this.googleManualEmail.focus();
          }
        }
      });
    }

    if (this.googleManualCancelBtn && this.googleManualForm) {
      this.googleManualCancelBtn.addEventListener("click", () => {
        this.googleManualForm.style.display = "none";
      });
    }

    if (this.googleManualForm) {
      this.googleManualForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = this.normalizeEmail(this.googleManualEmail ? this.googleManualEmail.value : "");
        const name = (this.googleManualName ? this.googleManualName.value : "").trim();
        if (!email) {
          this.setAuthStatus("error", "❌ Please enter your Google Gmail address.");
          return;
        }
        await this.completeGoogleLogin({
          email,
          name: name || email.split("@")[0],
          picture: "",
          googleSub: ""
        });
        this.googleManualForm.reset();
      });
    }

    // Toggle Sign Up / Sign In Tabs
    if (this.authTabSignUp && this.authTabSignIn) {
      this.authTabSignUp.addEventListener("click", () => {
        this.playSound("click");
        this.switchAuthTab("signup");
      });

      this.authTabSignIn.addEventListener("click", () => {
        this.playSound("click");
        this.switchAuthTab("signin");
      });
    }

    // Sign Up OTP Buttons + Form Submit
    if (this.sendOtpBtn) {
      this.sendOtpBtn.addEventListener("click", () => this.sendSignUpOtp());
    }
    if (this.resendOtpBtn) {
      this.resendOtpBtn.addEventListener("click", () => this.sendSignUpOtp());
    }
    if (this.editSignUpDetailsBtn) {
      this.editSignUpDetailsBtn.addEventListener("click", () => {
        this.resetSignUpSteps();
        this.setAuthStatus("", "");
      });
    }

    if (this.signUpForm) {
      this.signUpForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // If user pressed Enter in Step 1, send OTP instead of skipping verification
        if (!this.signUpStep2 || this.signUpStep2.style.display === "none") {
          await this.sendSignUpOtp();
          return;
        }

        const name = document.getElementById("signUpName").value.trim();
        const email = this.normalizeEmail(document.getElementById("signUpEmail").value);
        const heroAlias = document.getElementById("signUpHero").value.trim();
        const password = document.getElementById("signUpPassword").value;
        const otpInput = (this.signUpOtpInput ? this.signUpOtpInput.value : "").trim();

        if (!name || !email || !password) {
          this.setAuthStatus("error", "❌ Please fill in Name, Email, and Secret Passcode.");
          return;
        }
        if (!this.pendingOtp || this.pendingOtp.email !== email) {
          this.setAuthStatus("error", "❌ Please request a verification OTP first.");
          return;
        }
        if (Date.now() > this.pendingOtp.expiresAt) {
          this.setAuthStatus("error", "❌ OTP expired. Click 'RESEND OTP' for a new code.");
          return;
        }
        if (!/^\d{6}$/.test(otpInput)) {
          this.setAuthStatus("error", "❌ Please enter the 6-digit numeric OTP code.");
          return;
        }

        if (this.pendingOtp.mode !== "smtp") {
          if (this.pendingOtp.attempts >= 5) {
            this.setAuthStatus("error", "❌ Too many incorrect OTP attempts. Click 'RESEND OTP'.");
            return;
          }
          const enteredHash = await this.hashPassword(`${otpInput}:${email}`);
          if (enteredHash !== this.pendingOtp.otpHash) {
            this.pendingOtp.attempts += 1;
            this.setAuthStatus("error", "❌ Invalid 6-digit OTP code. Please check your email.");
            return;
          }
        }

        const passwordHash = await this.hashPassword(password);
        const guestWatched = this.currentUser ? [] : this.sanitizeWatchedList(Array.from(this.watchedMovies));

        const res = await this.apiRequest("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({
            name,
            email,
            heroAlias,
            passwordHash,
            otp: otpInput,
            emailVerified: true,
            watchedMovies: guestWatched
          })
        });

        if (res) {
          if (!res.ok || !res.data || !res.data.ok) {
            this.setAuthStatus("error", `❌ ${(res.data && res.data.error) || "Sign Up failed!"}`);
            return;
          }
          this.accounts[email] = {
            ...res.data.user,
            passwordHash,
            emailVerified: true,
            createdAt: new Date().toISOString(),
            watchedMovies: guestWatched
          };
          localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));
          if (guestWatched.length > 0) localStorage.removeItem("mcu_watched_movies");
          this.signUpForm.reset();
          this.resetSignUpSteps();
          this.applyAuthenticatedSession(
            res.data.user,
            res.data.watchedMovies || guestWatched,
            "⚡ EMAIL VERIFIED & STARK ACCOUNT CREATED!"
          );
          return;
        }

        // LocalStorage fallback
        if (this.accounts[email]) {
          this.setAuthStatus("error", "❌ Account with this Email/ID already exists! Try Sign In.");
          return;
        }

        const newAccount = {
          name,
          email,
          heroAlias,
          passwordHash,
          isGoogle: false,
          emailVerified: true,
          createdAt: new Date().toISOString(),
          watchedMovies: guestWatched
        };

        this.accounts[email] = newAccount;
        localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));
        if (guestWatched.length > 0) localStorage.removeItem("mcu_watched_movies");
        this.signUpForm.reset();
        this.resetSignUpSteps();

        this.applyAuthenticatedSession(
          { name, email, heroAlias, isGoogle: false },
          guestWatched,
          "⚡ EMAIL VERIFIED & STARK ACCOUNT CREATED!"
        );
      });
    }

    // Sign In Form Submit
    if (this.signInForm) {
      this.signInForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = this.normalizeEmail(document.getElementById("signInEmail").value);
        const password = document.getElementById("signInPassword").value;

        if (!email || !password) {
          this.setAuthStatus("error", "❌ Please enter your Email and Secret Passcode.");
          return;
        }

        const passwordHash = await this.hashPassword(password);

        const res = await this.apiRequest("/api/auth/signin", {
          method: "POST",
          body: JSON.stringify({
            email,
            passwordHash,
            legacyPassword: password
          })
        });

        if (res) {
          if (res.ok && res.data && res.data.ok) {
            const watched = this.sanitizeWatchedList(res.data.watchedMovies);
            this.accounts[email] = {
              ...(this.accounts[email] || {}),
              ...res.data.user,
              passwordHash,
              watchedMovies: watched
            };
            localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));
            this.signInForm.reset();
            const countText = watched.length > 0 ? ` (${watched.length} WATCHED MOVIES RESTORED)` : "";
            this.applyAuthenticatedSession(
              res.data.user,
              watched,
              `🔑 WELCOME BACK, AGENT ${res.data.user.name.toUpperCase()}!${countText}`
            );
            return;
          }

          // If server says account not found, check if it exists in localStorage from earlier and migrate
          const localAcc = this.accounts[email];
          if (res.status === 401 && localAcc && (localAcc.passwordHash === passwordHash || localAcc.password === password)) {
            const localWatched = this.sanitizeWatchedList(localAcc.watchedMovies);
            await this.apiRequest("/api/auth/signup", {
              method: "POST",
              body: JSON.stringify({
                name: localAcc.name,
                email,
                heroAlias: localAcc.heroAlias || "",
                passwordHash,
                watchedMovies: localWatched
              })
            });
            this.signInForm.reset();
            const countText = localWatched.length > 0 ? ` (${localWatched.length} WATCHED MOVIES RESTORED)` : "";
            this.applyAuthenticatedSession(
              localAcc,
              localWatched,
              `🔑 WELCOME BACK, AGENT ${localAcc.name.toUpperCase()}!${countText}`
            );
            return;
          }

          this.setAuthStatus("error", `❌ ${(res.data && res.data.error) || "Invalid Agent Email or Passcode!"}`);
          return;
        }

        // LocalStorage fallback
        const account = this.accounts[email];
        if (!account) {
          this.setAuthStatus("error", "❌ No account found for this Email/ID. Create an account first!");
          return;
        }

        const hashMatch = Boolean(account.passwordHash) && account.passwordHash === passwordHash;
        const legacyMatch = Boolean(account.password) && account.password === password;
        if (!hashMatch && !legacyMatch) {
          this.setAuthStatus("error", "❌ Invalid Agent Email or Passcode!");
          return;
        }

        if (legacyMatch && !hashMatch) {
          account.passwordHash = passwordHash;
          delete account.password;
          this.accounts[email] = account;
          localStorage.setItem("mcu_user_accounts", JSON.stringify(this.accounts));
        }

        const watched = this.sanitizeWatchedList(account.watchedMovies);
        this.signInForm.reset();
        const countText = watched.length > 0 ? ` (${watched.length} WATCHED MOVIES RESTORED)` : "";
        this.applyAuthenticatedSession(
          { name: account.name, email: account.email, heroAlias: account.heroAlias, isGoogle: Boolean(account.isGoogle), picture: account.picture || "" },
          watched,
          `🔑 WELCOME BACK, AGENT ${account.name.toUpperCase()}!${countText}`
        );
      });
    }

    // Sign Out
    if (this.signOutBtn) {
      this.signOutBtn.addEventListener("click", () => {
        this.playSound("click");
        this.currentUser = null;
        localStorage.removeItem("mcu_current_user");
        const guestList = this.safeJsonParse(localStorage.getItem("mcu_watched_movies"), []);
        this.watchedMovies = new Set(this.sanitizeWatchedList(guestList));
        this.updateAuthUI();
        this.render();
        if (this.currentActiveMovieId) {
          this.updateModalWatchBtn(this.currentActiveMovieId);
        }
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

    if (this.modalTelegramBtn) {
      this.modalTelegramBtn.addEventListener("click", () => {
        if (this.activeMovieForModal) {
          this.handleTelegramAction(this.activeMovieForModal, this.modalTelegramStatus);
        }
      });
    }

    if (this.doomsdayTelegramBtn) {
      this.doomsdayTelegramBtn.addEventListener("click", () => {
        const doomsdayMovie = this.movies.find((m) => m.id === "avengers-doomsday");
        if (doomsdayMovie) {
          this.handleTelegramAction(doomsdayMovie, this.spotlightTelegramStatus);
        }
      });
    }

    if (this.toggleUnreleasedBtn) {
      this.toggleUnreleasedBtn.addEventListener("click", () => {
        this.toggleUnreleasedMovies(true);
      });
    }

    window.addEventListener("popstate", () => {
      if (this.modalOverlay && this.modalOverlay.classList.contains("active")) {
        this.closeModal(true);
      }
    });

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

    const cards = document.querySelectorAll(`.movie-card[data-id="${movieId}"]`);
    cards.forEach((card) => {
      const isWatched = this.watchedMovies.has(movieId);
      card.classList.toggle("watched", isWatched);
      const btn = card.querySelector(".toggle-watched-btn");
      if (btn) {
        btn.textContent = isWatched ? "✓ WATCHED" : "+ MARK WATCHED";
      }
    });
  }

  showToast(message, durationMs = 3400) {
    let toast = document.getElementById("telegramToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "telegramToast";
      toast.className = "telegram-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, durationMs);
  }

  async copyTextWithFallback(text) {
    if (!text) return false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to execCommand fallback
    }
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.left = "-9999px";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  async handleTelegramAction(movie, statusEl) {
    this.playSound("click");
    const title = movie && movie.title ? movie.title : "";
    const cfg = window.MCU_TELEGRAM_CONFIG || {};
    const groupUrl = String(cfg.groupUrl || "").trim();

    const copied = await this.copyTextWithFallback(title);

    const toastMessage = copied
      ? "Movie name copied! Paste it in our Telegram group."
      : `Opening Telegram group for "${title}"...`;

    this.showToast(`✈️ ${toastMessage}`, 3600);
    if (statusEl) {
      statusEl.textContent = `✈️ ${toastMessage}`;
    }

    if (groupUrl) {
      setTimeout(() => {
        window.open(groupUrl, "_blank", "noopener,noreferrer");
      }, 1000);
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
    } else if (this.activeSort === "latest") {
      // Put released films newest-first (Avengers: Doomsday at #1), then upcoming films
      list.sort((a, b) => {
        const aUp = this.isUpcomingMovie(a) ? 1 : 0;
        const bUp = this.isUpcomingMovie(b) ? 1 : 0;
        if (aUp !== bUp) return aUp - bUp;
        if (aUp === 0) return b.releaseOrder - a.releaseOrder;
        return a.releaseOrder - b.releaseOrder;
      });
    } else {
      list.sort((a, b) => a.releaseOrder - b.releaseOrder);
    }

    return list;
  }

  isUpcomingMovie(movie) {
    return Boolean(movie.rating && movie.rating.toLowerCase().includes("upcoming"));
  }

  createMovieCard(movie) {
    const isWatched = this.watchedMovies.has(movie.id);
    const isUpcoming = this.isUpcomingMovie(movie);
    const fallbackVector = PosterGenerator.createPosterDataURL(movie);
    const primaryPoster = movie.posterUrl || fallbackVector;
    const backupPoster = movie.posterUrlBackup || fallbackVector;
    const orderLabel = this.activeSort === "chrono" ? `CHRONO #${movie.chronoOrder}` : `#${movie.releaseOrder}`;

    const fullPosterIds = ["ghost-rider-mcu", "black-panther-wakanda-reborn", "vision-quest"];
    const isMutantConcept = (movie.phase === "Phase 7" || movie.phase === "Phase 8" || movie.phase === "Phase 9") && !fullPosterIds.includes(movie.id);
    const card = document.createElement("div");
    card.className = `movie-card ${isWatched ? "watched" : ""} ${isUpcoming ? "is-upcoming" : ""} ${isMutantConcept ? "is-mutant-concept" : ""}`;
    card.dataset.id = movie.id;

    const hasReRelease = Boolean(movie.reRelease && movie.reRelease.hasReRelease);
    const badgeHtml = movie.id === "avengers-doomsday"
      ? `<div class="now-playing-badge-card">🔥 IN THEATERS</div>`
      : (movie.id === "avengers-secret-wars"
        ? `<div class="coming-soon-badge-card">⏳ COMING SOON</div>`
        : (hasReRelease
          ? `<div class="rerelease-badge-card">🎟️ RE-RELEASE</div>`
          : (isUpcoming ? `<div class="upcoming-badge-card">UPCOMING</div>` : `<div class="watched-badge">✓</div>`)));

    const sagaShort = (movie.saga || "").replace(/^The\s+/i, "").replace(/\s+Saga$/i, "").toUpperCase();
    const sagaTagHtml = this.activeSort === "chrono" && sagaShort
      ? `<span class="card-saga-tag saga-${sagaShort.toLowerCase()}">${sagaShort} SAGA</span>`
      : "";

    card.innerHTML = `
      <div class="movie-poster-container">
        <img src="${primaryPoster}" alt="${movie.title}" class="movie-poster-img" loading="lazy" referrerpolicy="no-referrer" data-backup="${backupPoster}" data-vector="${fallbackVector}" onerror="if(!this.dataset.triedBackup){this.dataset.triedBackup='true'; this.src=this.dataset.backup;}else{this.onerror=null; this.src=this.dataset.vector;}">
        <div class="order-number-badge">${orderLabel}</div>
        ${badgeHtml}
      </div>
      <div class="movie-card-content">
        <div>
          ${sagaTagHtml}
          <h3 class="movie-card-title">${movie.title}</h3>
          <div class="movie-meta-row">
            <span class="movie-date-tag ${isUpcoming ? 'highlight-upcoming-date' : ''}">${movie.releaseDate}</span>
            <span class="movie-rating-tag">${isUpcoming ? 'UPCOMING' : '★ ' + movie.rating.split('/')[0]}</span>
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

    return card;
  }

  getUnreleasedCount() {
    return this.movies.filter((m) => this.isUpcomingMovie(m) && m.id !== "avengers-secret-wars").length;
  }

  updateUnreleasedToggleUI() {
    if (!this.toggleUnreleasedBtn) return;
    const count = this.getUnreleasedCount();
    this.toggleUnreleasedBtn.setAttribute("aria-pressed", String(this.showUnreleased));
    this.toggleUnreleasedBtn.classList.toggle("is-active", this.showUnreleased);
    this.toggleUnreleasedBtn.innerHTML = this.showUnreleased
      ? `🙈 HIDE UNRELEASED &amp; PREDICTIONS (${count})`
      : `🔮 SHOW UNRELEASED &amp; PREDICTIONS (${count})`;
  }

  toggleUnreleasedMovies(scrollToSection = false) {
    this.playSound("click");
    this.showUnreleased = !this.showUnreleased;
    this.updateUnreleasedToggleUI();
    this.render();
    if (this.showUnreleased && scrollToSection) {
      setTimeout(() => {
        const anchor = document.getElementById("unreleasedSectionAnchor");
        if (anchor) {
          anchor.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 60);
    }
  }

  createBottomUnreleasedCta() {
    const count = this.getUnreleasedCount();
    const box = document.createElement("div");
    box.className = "bottom-unreleased-cta";
    box.innerHTML = `
      <div class="bottom-cta-text">
        <span class="sw-coming-pill">🔮 UPCOMING &amp; PREDICTIONS</span>
        <strong>Want to explore ${count} unreleased &amp; prediction movies?</strong>
        <span>Avengers: Secret Wars is pinned at the top. Click below to reveal the full upcoming &amp; Mutant Saga slate.</span>
      </div>
      <button type="button" class="unreleased-cta-btn">🔮 SHOW UNRELEASED &amp; PREDICTIONS (${count})</button>
    `;
    const btn = box.querySelector(".unreleased-cta-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        this.toggleUnreleasedMovies(true);
      });
    }
    return box;
  }

  render() {
    this.updateProgressDashboard();
    this.updateUnreleasedToggleUI();
    let filteredMovies = this.getFilteredAndSortedMovies();

    // Hide unreleased/prediction movies by default in All Movies (Secret Wars stays visible in top spotlight)
    const shouldFilterUnreleased = this.activePhase === "all" && !this.searchQuery && !this.showUnreleased;
    const hiddenUnreleased = shouldFilterUnreleased
      ? filteredMovies.filter((m) => this.isUpcomingMovie(m) && m.id !== "avengers-secret-wars")
      : [];
    if (shouldFilterUnreleased) {
      filteredMovies = filteredMovies.filter((m) => !this.isUpcomingMovie(m));
    }

    this.gridContainer.innerHTML = "";

    if (filteredMovies.length === 0) {
      this.gridContainer.innerHTML = `
        <div class="no-results-box">
          <div class="no-results-icon">⚡</div>
          <h3 style="font-family: var(--font-heading); color: var(--sky-cyan); margin-bottom: 0.5rem;">NO MCU MOVIES FOUND</h3>
          <p style="color: var(--text-muted); font-size: 0.9rem;">No films matched your search query "${this.searchQuery}". Try searching for another hero or phase.</p>
        </div>
      `;
      return;
    }

    // Show Doomsday + Secret Wars (Coming Soon) + latest Phase 6 releases pinned at the top (only in default Release view)
    if (this.activePhase === "all" && !this.searchQuery && this.activeSort === "release") {
      const topIds = ["avengers-doomsday", "avengers-secret-wars", "vision-quest", "spider-man-brand-new-day"];
      const topMovies = topIds.map((id) => this.movies.find((m) => m.id === id)).filter(Boolean);
      if (topMovies.length > 0) {
        const topSection = document.createElement("section");
        topSection.className = "phase-group-section top-latest-section";
        topSection.innerHTML = `
          <div class="phase-header-divider top-featured-header">
            <div class="phase-header-title-group">
              <span class="phase-badge-pill">🔥 FEATURED &amp; COMING SOON</span>
              <h2 class="phase-section-title">DOOMSDAY • SECRET WARS (SOON) • LATEST</h2>
            </div>
            <div class="phase-movie-count">TOP SPOTLIGHT</div>
          </div>
        `;
        const topGrid = document.createElement("div");
        topGrid.className = "movies-grid";
        topMovies.forEach((m) => topGrid.appendChild(this.createMovieCard(m)));
        topSection.appendChild(topGrid);
        this.gridContainer.appendChild(topSection);
      }
    }

    // If Chronological sort is active, group strictly by Saga and separate Released vs Upcoming so users never confuse them
    if (this.activeSort === "chrono") {
      const SAGA_ORDER = ["The Infinity Saga", "The Multiverse Saga", "The Mutant Saga"];
      const SAGA_META = {
        "The Infinity Saga": { icon: "💎", badge: "INFINITY SAGA", cls: "saga-header-infinity", desc: "Released Chronological Order" },
        "The Multiverse Saga": { icon: "🌌", badge: "MULTIVERSE SAGA", cls: "saga-header-multiverse", desc: "Released Chronological Order" },
        "The Mutant Saga": { icon: "🧬", badge: "MUTANT SAGA", cls: "saga-header-mutant", desc: "Concept / Future Chronological Order" }
      };

      const released = filteredMovies.filter((m) => !this.isUpcomingMovie(m));
      const upcoming = filteredMovies.filter((m) => this.isUpcomingMovie(m));

      // Released movies grouped by Saga in pure chronological order
      SAGA_ORDER.forEach((sagaName) => {
        const group = released.filter((m) => m.saga === sagaName).sort((a, b) => a.chronoOrder - b.chronoOrder);
        if (group.length === 0) return;
        const meta = SAGA_META[sagaName] || { icon: "🎬", badge: sagaName.toUpperCase(), cls: "", desc: "Released" };
        const section = document.createElement("section");
        section.className = "phase-group-section chrono-saga-section";
        section.innerHTML = `
          <div class="phase-header-divider ${meta.cls}">
            <div class="phase-header-title-group">
              <span class="phase-badge-pill">${meta.icon} ${meta.badge} • RELEASED</span>
              <h2 class="phase-section-title">${sagaName.toUpperCase()} — CHRONOLOGICAL</h2>
            </div>
            <div class="phase-movie-count">${group.length} RELEASED</div>
          </div>
        `;
        const gridDiv = document.createElement("div");
        gridDiv.className = "movies-grid";
        group.forEach((movie) => gridDiv.appendChild(this.createMovieCard(movie)));
        section.appendChild(gridDiv);
        this.gridContainer.appendChild(section);
      });

      // Upcoming / Not Yet Released movies strictly separated at the bottom
      if (upcoming.length > 0) {
        const upcomingBanner = document.createElement("div");
        upcomingBanner.id = "unreleasedSectionAnchor";
        upcomingBanner.className = "upcoming-chrono-separator";
        upcomingBanner.innerHTML = `
          <div class="upcoming-sep-left">
            <span class="sw-coming-pill">⏳ NOT YET RELEASED</span>
            <span class="upcoming-sep-text">UPCOMING RELEASES — SEPARATED FROM RELEASED TIMELINE</span>
          </div>
          <span class="phase-movie-count">${upcoming.length} UPCOMING</span>
        `;
        this.gridContainer.appendChild(upcomingBanner);

        SAGA_ORDER.forEach((sagaName) => {
          const group = upcoming.filter((m) => m.saga === sagaName).sort((a, b) => a.chronoOrder - b.chronoOrder);
          if (group.length === 0) return;
          const meta = SAGA_META[sagaName] || { icon: "⏳", badge: sagaName.toUpperCase(), cls: "" };
          const section = document.createElement("section");
          section.className = "phase-group-section chrono-saga-section upcoming-saga-section";
          section.innerHTML = `
            <div class="phase-header-divider upcoming-section-divider ${meta.cls}">
              <div class="phase-header-title-group">
                <span class="phase-badge-pill">⏳ ${meta.badge} • UPCOMING</span>
                <h2 class="phase-section-title">${sagaName.toUpperCase()} — COMING SOON</h2>
              </div>
              <div class="phase-movie-count">${group.length} UPCOMING</div>
            </div>
          `;
          const gridDiv = document.createElement("div");
          gridDiv.className = "movies-grid";
          group.forEach((movie) => gridDiv.appendChild(this.createMovieCard(movie)));
          section.appendChild(gridDiv);
          this.gridContainer.appendChild(section);
        });
      } else if (hiddenUnreleased.length > 0) {
        this.gridContainer.appendChild(this.createBottomUnreleasedCta());
      }
      return;
    }

    // If Latest First sort is active, show a clean flat newest-first grid so Doomsday is #1 at the top
    if (this.activeSort === "latest") {
      const latestSection = document.createElement("section");
      latestSection.className = "phase-group-section";
      latestSection.innerHTML = `
        <div class="phase-header-divider">
          <div class="phase-header-title-group">
            <span class="phase-badge-pill">🕒 NEWEST FIRST</span>
            <h2 class="phase-section-title">LATEST RELEASES ON TOP</h2>
          </div>
          <div class="phase-movie-count">${filteredMovies.length} TITLES</div>
        </div>
      `;
      const gridDiv = document.createElement("div");
      gridDiv.className = "movies-grid";
      filteredMovies.forEach((movie) => gridDiv.appendChild(this.createMovieCard(movie)));
      latestSection.appendChild(gridDiv);
      this.gridContainer.appendChild(latestSection);
      if (hiddenUnreleased.length > 0) {
        this.gridContainer.appendChild(this.createBottomUnreleasedCta());
      }
      return;
    }

    const PHASE_META = {
      "Phase 1": { badge: "PHASE 1", subtitle: "2008 – 2012 • Infinity Saga", icon: "⚡" },
      "Phase 2": { badge: "PHASE 2", subtitle: "2013 – 2015 • Infinity Saga", icon: "🛡️" },
      "Phase 3": { badge: "PHASE 3", subtitle: "2016 – 2019 • Infinity Saga", icon: "🌌" },
      "Phase 4": { badge: "PHASE 4", subtitle: "2021 – 2022 • Multiverse Saga", icon: "🔮" },
      "Phase 5": { badge: "PHASE 5", subtitle: "2023 – 2025 • Multiverse Saga", icon: "🌩️" },
      "Phase 6": { badge: "PHASE 6", subtitle: "2025 – 2027 • Multiverse Saga", icon: "💥" },
      "Phase 7": { badge: "PHASE 7", subtitle: "2028 – 2030 • Mutant Saga", icon: "🧬", unconfirmed: true },
      "Phase 8": { badge: "PHASE 8", subtitle: "2031 – 2033 • Mutant Saga", icon: "💥", unconfirmed: true },
      "Phase 9": { badge: "PHASE 9", subtitle: "2034 – 2035+ • Mutant Saga", icon: "✨", unconfirmed: true }
    };

    // Group movies by Phase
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
      if (isUnconfirmed && !document.getElementById("unreleasedSectionAnchor")) {
        groupSection.id = "unreleasedSectionAnchor";
      }

      groupSection.innerHTML = `
        <div class="phase-header-divider ${isUnconfirmed ? 'unconfirmed-phase-header' : ''}">
          <div class="phase-header-title-group">
            <span class="phase-badge-pill">${meta.icon} ${meta.badge}</span>
            <h2 class="phase-section-title">${phaseName.toUpperCase()}</h2>
            <span class="phase-subtitle">${meta.subtitle}</span>
            ${isUnconfirmed ? `<span class="unconfirmed-warning-badge">CONCEPT SLATE</span>` : ''}
          </div>
          <div class="phase-movie-count">${moviesInPhase.length} ${moviesInPhase.length === 1 ? 'FILM' : 'FILMS'}</div>
        </div>
      `;

      const gridDiv = document.createElement("div");
      gridDiv.className = "movies-grid";
      moviesInPhase.forEach((movie) => gridDiv.appendChild(this.createMovieCard(movie)));

      groupSection.appendChild(gridDiv);
      this.gridContainer.appendChild(groupSection);
    });

    if (hiddenUnreleased.length > 0) {
      this.gridContainer.appendChild(this.createBottomUnreleasedCta());
    }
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
      this.modalWatchMovieBtn.innerHTML = `<span class="btn-icon">🍿</span> <span>OFFICIAL</span>`;
    }
    if (this.modalTelegramStatus) {
      this.modalTelegramStatus.textContent = "";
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
        this.modalUpcomingBanner.style.display = "inline-flex";
        this.modalUpcomingBanner.textContent = `⏳ COMING SOON • ${movie.releaseDate.toUpperCase()}`;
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
    document.body.classList.add("modal-open");
    if (!this._modalHistoryPushed) {
      try {
        history.pushState({ mcuModal: true }, "");
        this._modalHistoryPushed = true;
      } catch {}
    }
  }

  updateModalWatchBtn(movieId) {
    if (this.modalWatchBtn) {
      const isWatched = this.watchedMovies.has(movieId);
      this.modalWatchBtn.textContent = isWatched ? "✓ WATCHED IN TIMELINE" : "+ MARK AS WATCHED";
      this.modalWatchBtn.classList.toggle("watched-active", isWatched);
      this.modalWatchBtn.style.background = ""; // Clear any old inline style
    }
  }

  closeModal(fromPopState = false) {
    if (this.modalOverlay) {
      this.modalOverlay.classList.remove("active");
      document.body.classList.remove("modal-open");
      document.body.style.overflow = "";
      this.currentActiveMovieId = null;
      this.activeMovieForModal = null;
      if (this._modalHistoryPushed) {
        this._modalHistoryPushed = false;
        if (!fromPopState) {
          try {
            history.back();
          } catch {}
        }
      }
    }
  }
}

// Initialize Application on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  window.mcuApp = new MCUApp();
  initCinematicPosterBackground();
});

// GPU-Accelerated, Low-Lag Alternating Zoom-In / Zoom-Out Poster Background
function initCinematicPosterBackground() {
  const container = document.getElementById("cinematicBg");
  if (!container || typeof mcuMovies === "undefined") return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const layers = container.querySelectorAll(".cinematic-bg-layer");
  if (layers.length < 2) return;

  // Curated pool: released HD JPG posters only (crisp & fast to decode)
  const pool = [...new Set(
    mcuMovies
      .filter((m) => m.posterUrl && /\.jpe?g$/i.test(m.posterUrl) && !(m.rating && m.rating.toLowerCase().includes("upcoming")))
      .map((m) => m.posterUrl)
  )];
  if (pool.length === 0) return;

  // Fisher-Yates shuffle for variety each load
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  let currentIdx = 0;
  let activeLayer = 0;
  let zoomInNext = true;
  let timerId = null;

  const showSlide = (idx) => {
    const url = pool[idx];
    const nextLayerIdx = activeLayer === 0 ? 1 : 0;
    const incoming = layers[nextLayerIdx];
    const outgoing = layers[activeLayer];

    const applyLayer = () => {
      incoming.classList.remove("kb-zoom-in", "kb-zoom-out", "is-visible");
      incoming.style.backgroundImage = `url("${url}")`;
      // Force reflow once per swap so CSS animation restarts cleanly
      void incoming.offsetWidth;
      incoming.classList.add(zoomInNext ? "kb-zoom-in" : "kb-zoom-out", "is-visible");
      outgoing.classList.remove("is-visible");
      activeLayer = nextLayerIdx;
      zoomInNext = !zoomInNext;
    };

    const preloader = new Image();
    preloader.onload = applyLayer;
    preloader.onerror = () => {
      // Skip broken poster smoothly
      currentIdx = (currentIdx + 1) % pool.length;
    };
    preloader.src = url;
    if (preloader.complete && preloader.naturalWidth > 0) {
      preloader.onload = null;
      applyLayer();
    }
  };

  // Start immediately with first poster, then alternate zoom-in/out every 6.5s
  showSlide(currentIdx);

  const startLoop = () => {
    if (timerId) return;
    timerId = setInterval(() => {
      if (document.hidden) return;
      currentIdx = (currentIdx + 1) % pool.length;
      showSlide(currentIdx);
    }, 6500);
  };

  const stopLoop = () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  startLoop();
}
