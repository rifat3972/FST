(function () {
  "use strict";

  /* ═══════════════════════════════════════════════════════════
     CONFIGURATION — URL & Assets
     ═══════════════════════════════════════════════════════════ */
  const CONFIG = {
    p: "https://raw.githubusercontent.com/rifat3972/mys/main/test",
    r: "https://raw.githubusercontent.com/arafthosanafrat365-hue/Main.Text-/refs/heads/main/main.text",
    t: "https://raw.githubusercontent.com/arafthosanafrat365-hue/T--channel-/refs/heads/main/Channel.text",
    m: "https://raw.githubusercontent.com/arafthosanafrat365-hue/-3/refs/heads/main/%E0%A6%9F%E0%A6%BF%E0%A6%9F%E0%A6%BF.Text",
    musicFallback: "https://raw.githubusercontent.com/vanz-website/VanzBypass/main/music.mp3",
  };

  const TITLE_NAME = "RIFAT";
  const TELEGRAM_LINK = "t.me/bd71offical";

  /* ═══════════════════════════════════════════════════════════
     DESIGN TOKENS — Green / Mint Minimalist Professional
     ═══════════════════════════════════════════════════════════ */
  const COLOR = {
    bg:         "#080c0a",
    surface:    "#0f1a14",
    surfaceAlt: "#162319",
    border:     "rgba(100,220,160,0.18)",
    borderH:    "rgba(100,220,160,0.45)",
    mint:       "#5fe6a8",
    mintSoft:   "#7cf5c0",
    mintGlow:   "rgba(95,230,168,0.25)",
    mintDeep:   "#2d8a62",
    text:       "#e8f5ee",
    textDim:    "#8ba899",
    textMuted:  "#5a7a68",
    danger:     "#ff5c7a",
    white:      "#ffffff",
  };

  let audioPlayer = null;
  let musicLoading = false;

  /* ═══════════════════════════════════════════════════════════
     MAIN
     ═══════════════════════════════════════════════════════════ */
  (async function () {

    // ── Cleanup previous instances ───────────────────────────
    document.getElementById("ft-auth-overlay")?.remove();
    document.getElementById("ft-backdrop")?.remove();
    document.getElementById("ft-floating-credit")?.remove();
    document.getElementById("ft-countdown-overlay")?.remove();

    // ── Inject CSS (all animations + reusable classes) ────────
    const styleEl = document.createElement("style");
    styleEl.id = "ft-styles";
    styleEl.textContent = `
      @keyframes ft-fadeIn {
        0%   { opacity: 0; transform: translate(-50%, -48%) scale(0.96); }
        100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
      }
      @keyframes ft-backdropIn {
        0%   { opacity: 0; }
        100% { opacity: 1; }
      }
      @keyframes ft-shimmer {
        0%   { background-position: -200% center; }
        100% { background-position: 200% center; }
      }
      @keyframes ft-progress {
        0%   { transform: scaleX(0); }
        100% { transform: scaleX(1); }
      }
      @keyframes ft-pulse {
        0%, 100% { opacity: 1; }
        50%      { opacity: 0.55; }
      }
      @keyframes ft-creditGlow {
        0%, 100% { color: #5fe6a8; text-shadow: 0 0 6px rgba(95,230,168,0.3); }
        50%      { color: #7cf5c0; text-shadow: 0 0 14px rgba(124,245,192,0.5); }
      }
      @keyframes ft-btnShine {
        0%   { left: -100%; }
        100% { left: 200%; }
      }

      /* ── Backdrop ── */
      #ft-backdrop {
        position: fixed; inset: 0;
        background: rgba(5,8,6,0.72);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        z-index: 2147483640;
        animation: ft-backdropIn 0.4s ease forwards;
      }

      /* ── Auth Overlay ── */
      #ft-auth-overlay {
        position: fixed;
        top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        width: 360px; max-width: 92vw;
        background: ${COLOR.surface};
        border: 1px solid ${COLOR.border};
        border-radius: 20px;
        padding: 36px 32px 28px;
        z-index: 2147483641;
        box-sizing: border-box;
        animation: ft-fadeIn 0.45s cubic-bezier(0.16,1,0.3,1) forwards;
        font-family: 'Inter', 'SF Pro Display', system-ui, -apple-system, sans-serif;
        box-shadow:
          0 8px 40px rgba(0,0,0,0.45),
          0 0 0 1px ${COLOR.border},
          inset 0 1px 0 rgba(255,255,255,0.04);
      }

      /* ── Music Toggle ── */
      #ft-music-btn {
        position: absolute; top: 18px; right: 18px;
        width: 34px; height: 34px;
        border-radius: 50%;
        background: rgba(95,230,168,0.06);
        border: 1px solid rgba(95,230,168,0.2);
        color: ${COLOR.textMuted};
        font-size: 14px;
        cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        transition: all 0.25s ease;
      }
      #ft-music-btn:hover {
        border-color: ${COLOR.mint};
        color: ${COLOR.mint};
        box-shadow: 0 0 12px ${COLOR.mintGlow};
      }
      #ft-music-btn.active {
        border-color: ${COLOR.mint};
        color: ${COLOR.mint};
        background: rgba(95,230,168,0.1);
        box-shadow: 0 0 14px ${COLOR.mintGlow};
      }

      /* ── Header ── */
      .ft-header { text-align: center; margin-bottom: 28px; }
      .ft-brand {
        font-size: 22px; font-weight: 800;
        letter-spacing: 3px; color: ${COLOR.mint};
        text-transform: uppercase; margin: 0;
        background: linear-gradient(90deg, ${COLOR.mint}, ${COLOR.mintSoft}, ${COLOR.mint});
        background-size: 200% auto;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        animation: ft-shimmer 4s linear infinite;
      }
      .ft-subtitle {
        font-size: 10px; color: ${COLOR.textDim};
        letter-spacing: 3px; font-weight: 600;
        text-transform: uppercase; margin: 6px 0 0;
      }

      /* ── Divider ── */
      .ft-divider {
        height: 1px; margin: 0 0 24px;
        background: linear-gradient(90deg, transparent, ${COLOR.border}, transparent);
      }

      /* ── Input ── */
      .ft-input {
        width: 100%; padding: 14px 16px;
        background: ${COLOR.surfaceAlt};
        border: 1px solid ${COLOR.border};
        border-radius: 12px;
        color: ${COLOR.text};
        font-size: 14px; font-weight: 500;
        letter-spacing: 1.5px;
        text-align: center; outline: none;
        box-sizing: border-box;
        transition: all 0.25s ease;
        font-family: inherit;
      }
      .ft-input::placeholder { color: ${COLOR.textMuted}; }
      .ft-input:focus {
        border-color: ${COLOR.mint};
        box-shadow: 0 0 0 3px ${COLOR.mintGlow}, inset 0 0 0 1px ${COLOR.mint};
        background: rgba(22,35,25,0.8);
      }

      /* ── Buttons ── */
      .ft-btn {
        width: 100%; padding: 14px;
        border-radius: 12px; border: none;
        font-size: 13px; font-weight: 700;
        letter-spacing: 1.5px; text-transform: uppercase;
        cursor: pointer; transition: all 0.25s ease;
        position: relative; overflow: hidden;
        font-family: inherit;
      }
      .ft-btn::after {
        content: '';
        position: absolute; top: 0; left: -100%;
        width: 50%; height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
        transition: left 0.5s ease;
      }
      .ft-btn:hover::after { left: 200%; }

      .ft-btn-primary {
        background: linear-gradient(135deg, ${COLOR.mintDeep}, ${COLOR.mint});
        color: #05100a;
        box-shadow: 0 4px 20px rgba(95,230,168,0.25);
      }
      .ft-btn-primary:hover {
        box-shadow: 0 6px 28px rgba(95,230,168,0.4);
        transform: translateY(-1px);
      }
      .ft-btn-primary:disabled {
        opacity: 0.5; cursor: not-allowed;
        transform: none;
      }

      .ft-btn-telegram {
        background: rgba(95,230,168,0.06);
        border: 1px solid ${COLOR.border};
        color: ${COLOR.mint};
        margin-top: 10px;
      }
      .ft-btn-telegram:hover {
        background: rgba(95,230,168,0.12);
        border-color: ${COLOR.mint};
        box-shadow: 0 0 16px ${COLOR.mintGlow};
      }

      /* ── Mode Buttons ── */
      .ft-mode-btn {
        width: 100%; padding: 13px 16px;
        border-radius: 12px; border: 1px solid ${COLOR.border};
        background: ${COLOR.surfaceAlt};
        color: ${COLOR.text};
        font-size: 13px; font-weight: 600;
        letter-spacing: 1px; cursor: pointer;
        margin-bottom: 10px;
        transition: all 0.25s ease;
        display: flex; align-items: center; justify-content: space-between;
        font-family: inherit;
      }
      .ft-mode-btn:last-child { margin-bottom: 0; }
      .ft-mode-btn .mode-label { font-weight: 700; }
      .ft-mode-btn .mode-tag {
        font-size: 10px; font-weight: 600;
        padding: 3px 10px; border-radius: 20px;
        letter-spacing: 1px;
      }

      .ft-mode-fast .mode-tag {
        background: rgba(255,92,122,0.12);
        color: ${COLOR.danger};
        border: 1px solid rgba(255,92,122,0.25);
      }
      .ft-mode-secure .mode-tag {
        background: rgba(255,180,60,0.12);
        color: #ffb43c;
        border: 1px solid rgba(255,180,60,0.25);
      }
      .ft-mode-safe .mode-tag {
        background: rgba(95,230,168,0.12);
        color: ${COLOR.mint};
        border: 1px solid rgba(95,230,168,0.25);
      }

      .ft-mode-btn:hover {
        border-color: ${COLOR.mint};
        background: rgba(95,230,168,0.08);
        box-shadow: 0 0 20px ${COLOR.mintGlow};
      }

      /* ── Status ── */
      .ft-status {
        text-align: center; margin-top: 18px;
        font-size: 11px; font-weight: 600;
        letter-spacing: 1.5px; color: ${COLOR.textMuted};
      }

      /* ── Footer Credit ── */
      #ft-floating-credit {
        position: fixed; bottom: 16px; right: 22px;
        font-size: 15px; font-weight: 700;
        font-family: 'Inter', system-ui, sans-serif;
        letter-spacing: 1.5px;
        z-index: 2147483647;
        text-decoration: none;
        cursor: pointer;
        animation: ft-creditGlow 3s ease-in-out infinite;
      }

      /* ── Countdown Overlay ── */
      #ft-countdown-overlay {
        position: fixed; inset: 0;
        background: rgba(5,8,6,0.78);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        z-index: 2147483645;
        display: flex; align-items: center; justify-content: center;
        font-family: 'Inter', system-ui, sans-serif;
      }
      .ft-countdown-card {
        width: 340px; max-width: 90vw;
        background: ${COLOR.surface};
        border: 1px solid ${COLOR.border};
        border-radius: 20px;
        padding: 40px 32px 32px;
        text-align: center;
        box-shadow: 0 8px 40px rgba(0,0,0,0.5);
      }
      .ft-countdown-number {
        font-size: 72px; font-weight: 900;
        color: ${COLOR.mint};
        line-height: 1; margin: 0;
        text-shadow: 0 0 30px ${COLOR.mintGlow};
      }
      .ft-countdown-label {
        font-size: 12px; color: ${COLOR.textDim};
        letter-spacing: 4px; text-transform: uppercase;
        margin: 12px 0 0; font-weight: 600;
      }
      .ft-progress-track {
        width: 100%; height: 6px;
        background: rgba(95,230,168,0.08);
        border-radius: 3px; margin-top: 28px;
        overflow: hidden;
      }
      .ft-progress-fill {
        height: 100%; width: 100%;
        background: linear-gradient(90deg, ${COLOR.mintDeep}, ${COLOR.mint}, ${COLOR.mintSoft});
        border-radius: 3px;
        transform-origin: left;
        box-shadow: 0 0 10px ${COLOR.mintGlow};
      }

      /* ── Update check card ── */
      .ft-update-card {
        text-align: center;
        background: ${COLOR.surface};
        border: 1px solid ${COLOR.border};
        border-radius: 20px;
        padding: 36px 32px;
        width: 320px;
      }
      .ft-spinner {
        width: 36px; height: 36px;
        border: 3px solid rgba(95,230,168,0.1);
        border-top-color: ${COLOR.mint};
        border-radius: 50%;
        margin: 0 auto 18px;
        animation: ft-pulse 1s ease infinite;
      }
      .ft-check-msg {
        font-size: 14px; font-weight: 600;
        letter-spacing: 1px; color: ${COLOR.textDim};
      }

      /* ── Verified state ── */
      .ft-verified-badge {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 8px 18px; border-radius: 30px;
        background: rgba(95,230,168,0.08);
        border: 1px solid rgba(95,230,168,0.2);
        color: ${COLOR.mint};
        font-size: 12px; font-weight: 700;
        letter-spacing: 2px; text-transform: uppercase;
        margin-bottom: 20px;
      }
      .ft-verified-badge::before {
        content: '✓'; font-size: 14px; font-weight: 800;
      }

      /* ── Section header ── */
      .ft-section-label {
        font-size: 10px; color: ${COLOR.textDim};
        letter-spacing: 3px; text-transform: uppercase;
        font-weight: 600; margin: 0 0 16px;
      }
    `;
    document.head.appendChild(styleEl);

    /* ═══════════════════════════════════════════════════════════
       BUILD — Floating Credit
       ═══════════════════════════════════════════════════════════ */
    const creditLink = document.createElement("a");
    creditLink.id = "ft-floating-credit";
    creditLink.href = TELEGRAM_LINK;
    creditLink.target = "_blank";
    creditLink.textContent = "RIFAT";
    document.body.appendChild(creditLink);

    /* ═══════════════════════════════════════════════════════════
       BUILD — Backdrop + Auth Overlay
       ═══════════════════════════════════════════════════════════ */
    const backdrop = document.createElement("div");
    backdrop.id = "ft-backdrop";
    document.body.appendChild(backdrop);

    const overlay = document.createElement("div");
    overlay.id = "ft-auth-overlay";
    overlay.innerHTML = `
      <button id="ft-music-btn" title="Toggle Music">🔇</button>

      <div class="ft-header">
        <div class="ft-brand">${TITLE_NAME}</div>
        <div class="ft-subtitle">Official Access</div>
      </div>

      <div class="ft-divider"></div>

      <input class="ft-input" id="ft-key-input" type="text" placeholder="Paste your license key" autocomplete="off" spellcheck="false">

      <button class="ft-btn ft-btn-primary" id="ft-login-btn">Verify License</button>

      <button class="ft-btn ft-btn-telegram" id="ft-telegram-btn">Join Telegram Channel</button>

      <div class="ft-status" id="ft-status">© ${TITLE_NAME} — All rights reserved</div>
    `;
    document.body.appendChild(overlay);

    /* ═══════════════════════════════════════════════════════════
       REFERENCES
       ═══════════════════════════════════════════════════════════ */
    const musicBtn  = overlay.querySelector("#ft-music-btn");
    const keyInput  = overlay.querySelector("#ft-key-input");
    const loginBtn  = overlay.querySelector("#ft-login-btn");
    const tgBtn     = overlay.querySelector("#ft-telegram-btn");
    const statusEl  = overlay.querySelector("#ft-status");

    /* ═══════════════════════════════════════════════════════════
       RESPONSIVE
       ═══════════════════════════════════════════════════════════ */
    if (window.innerWidth < 480) {
      overlay.style.width = "92vw";
      overlay.style.padding = "28px 20px 22px";
    }

    /* ═══════════════════════════════════════════════════════════
       MUSIC TOGGLE
       ═══════════════════════════════════════════════════════════ */
    musicBtn.addEventListener("click", async () => {
      if (musicLoading) return;

      if (!audioPlayer) {
        musicLoading = true;
        musicBtn.textContent = "⏳";
        let url = CONFIG.musicFallback;
        try {
          const res = await fetch(CONFIG.m + "?t=" + Date.now());
          const txt = (await res.text()).trim();
          if (txt && txt.startsWith("http")) url = txt;
        } catch { /* silent */ }
        audioPlayer = new Audio(url);
        audioPlayer.loop = true;
        musicLoading = false;
      }

      if (audioPlayer.paused) {
        try {
          await audioPlayer.play();
          musicBtn.textContent = "🔊";
          musicBtn.classList.add("active");
        } catch {
          musicBtn.textContent = "🔇";
        }
      } else {
        audioPlayer.pause();
        musicBtn.textContent = "🔇";
        musicBtn.classList.remove("active");
      }
    });

    /* ═══════════════════════════════════════════════════════════
       TELEGRAM
       ═══════════════════════════════════════════════════════════ */
    tgBtn.addEventListener("click", () => {
      if (TELEGRAM_LINK.startsWith("http")) window.open(TELEGRAM_LINK, "_blank");
    });

    /* ═══════════════════════════════════════════════════════════
       ENTER KEY → auto submit
       ═══════════════════════════════════════════════════════════ */
    keyInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") loginBtn.click();
    });

    /* ═══════════════════════════════════════════════════════════
       VERIFY KEY
       ═══════════════════════════════════════════════════════════ */
    loginBtn.addEventListener("click", async () => {
      const key = keyInput.value.trim();

      if (!key) {
        statusEl.innerHTML = '<span style="color:' + COLOR.danger + '">Please enter a license key</span>';
        return;
      }

      statusEl.innerHTML = '<span style="color:' + COLOR.mint + ';animation:ft-pulse 1s ease infinite">Verifying...</span>';
      loginBtn.disabled = true;

      try {
        const res  = await fetch(CONFIG.p + "?t=" + Date.now());
        if (!res.ok) throw new Error("Fetch failed");
        const text = await res.text();
        const keys = text.split(/\r?\n|,/).map(k => k.trim()).filter(k => k.length > 0);

        const valid = keys.some(k => k.toLowerCase() === key.toLowerCase());

        if (valid) {
          statusEl.innerHTML = '<span style="color:' + COLOR.mint + '">License verified successfully</span>';
          tgBtn.disabled = true;

          setTimeout(() => showModeSelector(), 700);
        } else {
          statusEl.innerHTML = '<span style="color:' + COLOR.danger + '">Invalid license key</span>';
          loginBtn.disabled = false;
        }
      } catch {
        statusEl.innerHTML = '<span style="color:' + COLOR.danger + '">Connection error — try again</span>';
        loginBtn.disabled = false;
      }
    });

    /* ═══════════════════════════════════════════════════════════
       MODE SELECTOR
       ═══════════════════════════════════════════════════════════ */
    function showModeSelector() {
      overlay.innerHTML = `
        <div class="ft-header" style="margin-bottom:0">
          <div class="ft-verified-badge">Verified</div>
          <div class="ft-brand" style="font-size:17px">Select Mode</div>
          <div class="ft-subtitle">Choose your bypass method</div>
        </div>

        <div class="ft-divider"></div>

        <div class="ft-section-label">Security level</div>

        <button class="ft-mode-btn ft-mode-fast" id="ft-mode-fast">
          <span class="mode-label">Fast Mode</span>
          <span class="mode-tag">30s</span>
        </button>
        <button class="ft-mode-btn ft-mode-secure" id="ft-mode-secure">
          <span class="mode-label">Secure Mode</span>
          <span class="mode-tag">45s</span>
        </button>
        <button class="ft-mode-btn ft-mode-safe" id="ft-mode-safe">
          <span class="mode-label">Safe Mode</span>
          <span class="mode-tag">60s</span>
        </button>
      `;

      overlay.querySelector("#ft-mode-fast").addEventListener("click",   () => beginRedirect(30));
      overlay.querySelector("#ft-mode-secure").addEventListener("click", () => beginRedirect(45));
      overlay.querySelector("#ft-mode-safe").addEventListener("click",   () => beginRedirect(60));
    }

    /* ═══════════════════════════════════════════════════════════
       REDIRECT FLOW — Update Check → Countdown → Redirect
       ═══════════════════════════════════════════════════════════ */
    function beginRedirect(totalSeconds) {
      // Stop music
      if (audioPlayer) { audioPlayer.pause(); audioPlayer = null; }
      musicBtn.textContent = "🔇";
      musicBtn.classList.remove("active");

      // Remove old overlays
      overlay.remove();
      backdrop.remove();

      // ── Stage 1: Update check ────────────────────────────────
      const checkWrap = document.createElement("div");
      checkWrap.style.cssText = `
        position:fixed; inset:0; z-index:2147483643;
        background:rgba(5,8,6,0.78);
        backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);
        display:flex; align-items:center; justify-content:center;
        font-family:'Inter',system-ui,sans-serif;
      `;
      checkWrap.innerHTML = `
        <div class="ft-update-card">
          <div class="ft-spinner"></div>
          <div class="ft-check-msg" id="ft-check-msg">Checking updates…</div>
        </div>
      `;
      document.body.appendChild(checkWrap);

      setTimeout(async () => {
        let updated = false;
        try {
          const res  = await fetch("https://ftf-scrip-loader.arafathosann355.workers.dev/");
          const txt  = await res.text();
          updated = txt.includes("GitHub Updated");
        } catch { /* silent */ }

        const msg = checkWrap.querySelector("#ft-check-msg");
        if (updated) {
          msg.textContent = "Links updated — ready";
          msg.style.color = COLOR.mint;
        } else {
          msg.textContent = "No update found — proceeding";
          msg.style.color = COLOR.textDim;
        }

        setTimeout(() => {
          checkWrap.remove();
          startCountdown(totalSeconds);
        }, 1400);
      }, 4000);
    }

    /* ═══════════════════════════════════════════════════════════
       COUNTDOWN WITH PROGRESS BAR
       ═══════════════════════════════════════════════════════════ */
    function startCountdown(seconds) {
      const wrap = document.createElement("div");
      wrap.id = "ft-countdown-overlay";

      wrap.innerHTML = `
        <div class="ft-countdown-card">
          <div class="ft-brand" style="font-size:14px;margin-bottom:20px">Redirecting</div>

          <div class="ft-countdown-number" id="ft-cd-num">${seconds}</div>
          <div class="ft-countdown-label">seconds remaining</div>

          <div class="ft-progress-track">
            <div class="ft-progress-fill" id="ft-progress-bar"
                 style="transform:scaleX(1);transition:transform 1s linear;"></div>
          </div>
        </div>
      `;
      document.body.appendChild(wrap);

      let remaining = seconds;
      const bar     = wrap.querySelector("#ft-progress-bar");
      const numEl   = wrap.querySelector("#ft-cd-num");

      const timer = setInterval(() => {
        remaining--;
        numEl.textContent = remaining;
        bar.style.transform = `scaleX(${remaining / seconds})`;

        if (remaining <= 0) {
          clearInterval(timer);
          bar.style.transform = "scaleX(0)";
          setTimeout(async () => {
            wrap.remove();
            try {
              const res  = await fetch(CONFIG.r + "?t=" + Date.now());
              const url  = (await res.text()).trim();
              if (url.startsWith("http")) {
                window.location.replace(url);
              }
            } catch {
              alert("Redirect error — please try again.");
            }
          }, 400);
        }
      }, 1000);
    }

  })();
})();
