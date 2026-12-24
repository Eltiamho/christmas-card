/* =========================================================
   Youth South 77 — Natal 2026
   Dua halaman: index.html (Beranda) & kartu.html (Kartu Gosok)
   Tidak ada data nama yang disimpan di mana pun.
   ========================================================= */

(() => {
  const DATA = window.YS77_DATA;
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Utility: Title Case Display Name ---------- */
  function formatDisplayName(raw) {
    return raw
      .trim()
      .replace(/\s+/g, " ")
      .split(" ")
      .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ""))
      .join(" ");
  }

  /* ---------- Toast Notification ---------- */
  let toastTimer = null;
  const toastEl = document.getElementById("toast");

  function showToast(msg, duration = 2800) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, duration);
  }

  /* ---------- FNV-1a 32-bit Deterministic Hash ---------- */
  function fnv1a(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
  }

  function pick(arr, key, salt) {
    const h = fnv1a(`${salt}::${key}`);
    return arr[h % arr.length];
  }

  /* ---------- Fuzzy Personal Profile Matching (9 anggota/leader) ---------- */
  const TITLE_WORDS = new Set([
    "kak", "ka", "ko", "koko", "ci", "cici", "bang", "bg",
    "mbak", "mba", "mas", "bu", "ibu", "pak", "om", "tante",
    "sponsor", "leader", "mentor", "cgl"
  ]);

  const PROFILE_PATTERNS = [
    { key: "reny", regex: /^r+e+n+(y+|i+|i+e+|y+e+)$/ },
    { key: "echa", regex: /^e+(c+h+|s+h+|t+c+h+|c+)a+h*$/ },
    { key: "echa", regex: /^t+h*e+r+e+s+(y+|i+)a+h*$/ },
    { key: "echa", regex: /^c+h*a+c+h*a+h*$/ },
    { key: "desinta", regex: /^d+e+s+i+n+(t+h*a+h*)?$/ },
    { key: "vena", regex: /^v+e+n+a+h*$/ },
    { key: "vena", regex: /^t+r+i+(v|f)+e+n+n*a+h*$/ },
    { key: "sarah", regex: /^s+a+r+a+h*$/ },
    { key: "kezia", regex: /^k+e+z+(i+|y+|z+i+)(a+h*)?$/ },
    { key: "cika", regex: /^c+h*i+k+a+h*$/ },
    { key: "cika", regex: /^y+e+(c|s)+h*i+k+a+h*$/ },
    { key: "cika", regex: /^y+e+s+s+i+c+a+h*$/ },
    { key: "otawa", regex: /^o+t+t*a+w+a+h*$/ },
    { key: "iamho", regex: /^i+a+m+(h+o+)?$/ },
    { key: "suci", regex: /^s+u+c+h*i+$/ }
  ];

  function detectPersonalProfile(rawName) {
    const cleaned = rawName
      .toLowerCase()
      .replace(/[^a-z\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleaned) return null;

    const compact = cleaned.replace(/\s+/g, "");
    if (/^i+a+m+(h+o+)?$/.test(compact)) return "iamho";

    const tokens = cleaned
      .split(" ")
      .filter((t) => t && !TITLE_WORDS.has(t));

    for (const token of tokens) {
      for (const p of PROFILE_PATTERNS) {
        if (p.regex.test(token)) return p.key;
      }
    }
    return null;
  }

  /* ---------- Build Deterministic Card Data ---------- */
  function applyName(template, name) {
    return String(template || "").replace(/\{name\}/g, name);
  }

  function buildCardData(rawInput) {
    const displayInput = formatDisplayName(rawInput);
    const profileKey = detectPersonalProfile(rawInput);

    if (profileKey && DATA.personalProfiles[profileKey]) {
      const p = DATA.personalProfiles[profileKey];
      const theme = DATA.themes.find((t) => t.id === p.themeId) || DATA.themes[0];

      return {
        displayName: displayInput,
        isSpecial: Boolean(p.roleBadge),
        roleBadge: p.roleBadge || "",
        secretLabel: applyName(p.secretLabel, displayInput),
        greeting: applyName(p.greeting, displayInput),
        archetype: p.archetype,
        keyword: p.keyword,
        verse: p.verse,
        prayer: applyName(p.prayer, displayInput),
        theme
      };
    }

    const normalizedKey = rawInput.trim().toLowerCase().replace(/\s+/g, " ");
    const theme = pick(DATA.themes, normalizedKey, "theme");
    const archetype = pick(DATA.memberArchetypes, normalizedKey, "archetype");
    const keyword = pick(DATA.memberKeywords, normalizedKey, "keyword");
    const verse = pick(DATA.memberVerses, normalizedKey, "verse");
    const rawPrayer = pick(DATA.memberPrayers, normalizedKey, "prayer");
    const prayer = rawPrayer.replace(/\{name\}/g, displayInput);

    return {
      displayName: displayInput,
      isSpecial: false,
      roleBadge: "",
      secretLabel: `Pesan Rahasia buat ${displayInput}`,
      greeting: `Untuk ${displayInput}, Selamat Natal 2026`,
      archetype,
      keyword,
      verse,
      prayer,
      theme
    };
  }

  /* ---------- Archetype SVG Icons ---------- */
  function getArchetypeIconSvg(type) {
    const icons = {
      star: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6L12 2z"/></svg>`,
      flame: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2 4 6 6.5 6 11a6 6 0 0 1-12 0c0-2.5 1.3-4.6 3-6.2.3 1.8 1.4 2.7 2.2 3.1C11 8.5 11.4 5.5 12 3z"/></svg>`,
      heart: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/></svg>`,
      dove: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13c3-4 7-5 11-4 1-3 3-5 6-5-1 3-2 5-1 8-2 5-7 7-12 6 1-2 1-3-1-4-1 0-2-.5-3-1z"/></svg>`,
      sprout: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V11"/><path d="M12 13C7 13 5 9.5 5 5c4.5 0 7 2.5 7 8z"/><path d="M12 11c0-4 2.5-6 7-6 0 4.5-2.5 6-7 6z"/></svg>`,
      gift: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="1.5"/><path d="M2 10h20M12 10v10"/><path d="M12 10c-2.5 0-4.5-1.2-4.5-2.8S8.8 5 10.2 5C11.4 5 12 6.8 12 10zm0 0c2.5 0 4.5-1.2 4.5-2.8S15.2 5 13.8 5C12.6 5 12 6.8 12 10z"/></svg>`,
      candle: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1.5 1.8 2 3 2 4a2 2 0 1 1-4 0c0-1 .5-2.2 2-4z"/><rect x="8.5" y="10" width="7" height="10" rx="1"/><path d="M6 20h12"/></svg>`,
      hands: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.5 3.5L17 8l-3.5 1.5L12 13l-1.5-3.5L7 8l3.5-1.5L12 3z"/><path d="M5 17c2-2 4.5-2.5 7-2.5s5 .5 7 2.5"/></svg>`
    };
    return icons[type] || icons.star;
  }

  /* =========================================================
     1. GENTLE BACKGROUND SNOW
     ========================================================= */
  function initSnow() {
    const canvas = document.getElementById("snowCanvas");
    if (!canvas || REDUCED_MOTION) return;
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const flakes = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const count = Math.min(44, Math.floor(window.innerWidth / 30));
    for (let i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.4 + 1,
        speedY: Math.random() * 0.55 + 0.25,
        speedX: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.45 + 0.2
      });
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speedY;
        f.x += f.speedX;
        if (f.y > height + 6) {
          f.y = -6;
          f.x = Math.random() * width;
        }
        if (f.x > width + 6) f.x = -6;
        if (f.x < -6) f.x = width + 6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 163, 115, ${f.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* =========================================================
     2. HOMEPAGE (index.html) — Form langsung menuju kartu.html
     ========================================================= */
  function initHomePage() {
    const form = document.getElementById("homeNameForm");
    if (!form) return;

    const input = document.getElementById("memberNameInput");
    const errEl = document.getElementById("nameError");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      if (!raw || raw.length < 2) {
        input.classList.add("error");
        errEl.textContent = "Ketik namamu minimal 2 huruf dulu ya.";
        errEl.hidden = false;
        input.focus();
        return;
      }

      input.classList.remove("error");
      errEl.hidden = true;
      const bgMusic = document.getElementById("bgMusic");
      if (bgMusic) {
        try {
          sessionStorage.setItem("ys77_audio_nav", JSON.stringify({
            time: bgMusic.currentTime || 0,
            playing: !bgMusic.paused
          }));
        } catch { /* ignore */ }
      }
      window.location.href = `kartu.html?nama=${encodeURIComponent(raw)}`;
    });
  }

  /* =========================================================
     3. HALAMAN KARTU (kartu.html) — Scratch-Off + Surat Akhir Tahun
     ========================================================= */
  function initCardPage() {
    const scratchStage = document.getElementById("scratchStage");
    if (!scratchStage) return;

    const emptyState = document.getElementById("emptyCardState");
    const cardPageTitle = document.getElementById("cardPageTitle");
    const cardForLabel = document.getElementById("cardForLabel");
    const letterSection = document.getElementById("letterSection");

    const params = new URLSearchParams(window.location.search);
    const rawName = (params.get("nama") || "").trim();

    if (!rawName || rawName.length < 2) {
      emptyState.hidden = false;
      scratchStage.hidden = true;
      return;
    }

    const cardFrame = document.getElementById("cardFrame");
    const scratchOverlayWrap = document.getElementById("scratchOverlayWrap");
    const scratchCanvas = document.getElementById("scratchCanvas");
    const sparkleCanvas = document.getElementById("sparkleCanvas");
    const confettiCanvas = document.getElementById("confettiCanvas");
    const progressText = document.getElementById("progressText");
    const progressFill = document.getElementById("progressFill");
    const preRevealActions = document.getElementById("preRevealActions");
    const postRevealActions = document.getElementById("postRevealActions");
    const revealAllBtn = document.getElementById("revealAllBtn");
    const downloadPngBtn = document.getElementById("downloadPngBtn");
    const copyWaBtn = document.getElementById("copyWaBtn");
    const rescratchBtn = document.getElementById("rescratchBtn");

    const activeCard = buildCardData(rawName);
    let isDrawing = false;
    let lastPt = null;
    let isRevealed = false;
    let moveCounter = 0;
    let sparkles = [];
    let sparkleRaf = null;

    // Set tema warna kartu (tanpa menampilkan nama tema di UI)
    const t = activeCard.theme;
    const root = document.documentElement;
    root.style.setProperty("--card-bg", t.bg);
    root.style.setProperty("--card-bg-deep", t.bgDeep);
    root.style.setProperty("--card-paper", t.paper);
    root.style.setProperty("--card-accent", t.accent);
    root.style.setProperty("--card-accent-soft", t.accentSoft);
    root.style.setProperty("--card-border", t.border);
    root.style.setProperty("--card-badge-bg", t.badgeBg);
    root.style.setProperty("--card-badge-text", t.badgeText);

    const displayHeader = activeCard.greeting;
    cardPageTitle.textContent = displayHeader;
    cardForLabel.textContent = `Untuk ${activeCard.displayName}`;

    document.getElementById("cardSecretLabel").textContent = activeCard.secretLabel;
    const roleBadge = document.getElementById("cardRoleBadge");
    roleBadge.hidden = !activeCard.roleBadge;
    roleBadge.textContent = activeCard.roleBadge || "";

    document.getElementById("cardGreeting").textContent = activeCard.greeting;
    document.getElementById("archetypeIcon").innerHTML = getArchetypeIconSvg(activeCard.archetype.icon);
    document.getElementById("archetypeTitle").textContent = activeCard.archetype.title;
    document.getElementById("archetypeDesc").textContent = activeCard.archetype.tagline;
    document.getElementById("keywordWord").textContent = activeCard.keyword.word;
    document.getElementById("keywordDesc").textContent = activeCard.keyword.meaning;
    document.getElementById("cardVerseText").textContent = `"${activeCard.verse.text}"`;
    document.getElementById("cardVerseRef").textContent = `— ${activeCard.verse.ref}`;
    document.getElementById("cardPrayerText").textContent = activeCard.prayer;

    scratchStage.hidden = false;

    function roundRectPath(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function drawSnowflake(ctx, x, y, r, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.6);
        ctx.lineTo(-r * 0.25, -r * 0.8);
        ctx.moveTo(0, -r * 0.6);
        ctx.lineTo(r * 0.25, -r * 0.8);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    }

    function setupScratchFoil() {
      isRevealed = false;
      scratchOverlayWrap.classList.remove("revealed");
      preRevealActions.hidden = false;
      postRevealActions.hidden = true;
      if (letterSection) letterSection.hidden = true;
      progressText.textContent = "0% terbuka";
      progressFill.style.width = "0%";

      const rect = cardFrame.getBoundingClientRect();
      const w = Math.max(280, Math.round(rect.width));
      const h = Math.max(420, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      scratchCanvas.width = Math.round(w * dpr);
      scratchCanvas.height = Math.round(h * dpr);
      scratchCanvas.style.width = `${w}px`;
      scratchCanvas.style.height = `${h}px`;

      sparkleCanvas.width = Math.round(w * dpr);
      sparkleCanvas.height = Math.round(h * dpr);
      sparkleCanvas.style.width = `${w}px`;
      sparkleCanvas.style.height = `${h}px`;

      confettiCanvas.width = Math.round(w * dpr);
      confettiCanvas.height = Math.round(h * dpr);
      confettiCanvas.style.width = `${w}px`;
      confettiCanvas.style.height = `${h}px`;

      const ctx = scratchCanvas.getContext("2d", { willReadFrequently: true });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";

      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, t.foilC);
      grad.addColorStop(0.35, t.foilA);
      grad.addColorStop(0.68, t.foilB);
      grad.addColorStop(1, t.foilC);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
      ctx.lineWidth = 22;
      for (let x = -h; x < w + h; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h * 0.65, h);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = "rgba(255, 251, 245, 0.65)";
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, w - 36, h - 36);

      for (let i = 0; i < 65; i++) {
        ctx.beginPath();
        ctx.arc(
          Math.random() * w,
          Math.random() * h,
          Math.random() * 2.5 + 0.8,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = `rgba(255, 251, 245, ${Math.random() * 0.55 + 0.2})`;
        ctx.fill();
      }

      drawSnowflake(ctx, 56, 66, 20, "#FFFBF5", 0.72);
      drawSnowflake(ctx, w - 58, 72, 16, "#FFFBF5", 0.62);
      drawSnowflake(ctx, 64, h - 68, 17, "#FFFBF5", 0.65);
      drawSnowflake(ctx, w - 62, h - 64, 22, "#FFFBF5", 0.72);
      drawSnowflake(ctx, w * 0.5, 62, 12, "#FFFBF5", 0.55);

      ctx.textAlign = "center";
      ctx.fillStyle = "#1C1917";
      ctx.font = "700 11px 'Open Sans', sans-serif";
      const overText = activeCard.roleBadge ? "PESAN SPESIAL NATAL 2026" : "PESAN RAHASIA NATAL 2026";
      ctx.fillText(overText, w / 2, h / 2 - 44);

      ctx.font = "700 26px 'Lora', Georgia, serif";
      ctx.fillText(`Untuk ${activeCard.displayName}`, w / 2, h / 2 - 10);

      const pillW = Math.min(248, w - 56);
      const pillH = 44;
      const pillX = (w - pillW) / 2;
      const pillY = h / 2 + 16;
      ctx.fillStyle = "rgba(28, 25, 23, 0.84)";
      roundRectPath(ctx, pillX, pillY, pillW, pillH, 22);
      ctx.fill();

      ctx.fillStyle = "#FFFBF5";
      ctx.font = "600 14px 'Open Sans', sans-serif";
      ctx.fillText("Gosok di sini pakai jari / kursor", w / 2, pillY + 27);
    }

    function spawnSparkles(x, y) {
      if (REDUCED_MOTION) return;
      const colors = ["#FFFBF5", "#FDE68A", "#D4A373", "#C2410C"];
      for (let i = 0; i < 3; i++) {
        sparkles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 3.2,
          vy: (Math.random() - 0.5) * 3.2 - 0.6,
          life: 1,
          r: Math.random() * 2.4 + 1.2,
          color: colors[Math.floor(Math.random() * colors.length)]
        });
      }
      if (!sparkleRaf) sparkleRaf = requestAnimationFrame(tickSparkles);
    }

    function tickSparkles() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ctx = sparkleCanvas.getContext("2d");
      const w = sparkleCanvas.width / dpr;
      const h = sparkleCanvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      sparkles = sparkles.filter((s) => s.life > 0.04);
      for (const s of sparkles) {
        s.x += s.vx;
        s.y += s.vy;
        s.life *= 0.9;
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (sparkles.length > 0) sparkleRaf = requestAnimationFrame(tickSparkles);
      else sparkleRaf = null;
    }

    function fireConfetti(colors) {
      if (REDUCED_MOTION) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ctx = confettiCanvas.getContext("2d");
      const w = confettiCanvas.width / dpr;
      const h = confettiCanvas.height / dpr;
      const pieces = [];

      for (let i = 0; i < 65; i++) {
        pieces.push({
          x: w * 0.5 + (Math.random() - 0.5) * 90,
          y: h * 0.35 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 9,
          vy: Math.random() * -8 - 2,
          g: 0.24,
          w: Math.random() * 8 + 4,
          h: Math.random() * 5 + 3,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.25,
          color: colors[i % colors.length],
          life: 1
        });
      }

      function tick() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        let alive = 0;
        for (const p of pieces) {
          p.vy += p.g;
          p.x += p.vx;
          p.y += p.vy;
          p.rot += p.vrot;
          if (p.y > h - 10) p.life -= 0.04;
          if (p.life <= 0) continue;
          alive++;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
        if (alive > 0) requestAnimationFrame(tick);
        else ctx.clearRect(0, 0, w, h);
      }
      tick();
    }

    function getPointerPos(e) {
      const rect = scratchCanvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function eraseAt(pt) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const ctx = scratchCanvas.getContext("2d", { willReadFrequently: true });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 44;

      if (lastPt) {
        ctx.beginPath();
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      lastPt = pt;
      spawnSparkles(pt.x, pt.y);
    }

    function measureProgress() {
      if (isRevealed) return;
      const ctx = scratchCanvas.getContext("2d", { willReadFrequently: true });
      const w = scratchCanvas.width;
      const h = scratchCanvas.height;
      const data = ctx.getImageData(0, 0, w, h).data;
      const step = 12;
      let total = 0;
      let clear = 0;

      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          total++;
          if (data[(y * w + x) * 4 + 3] < 60) clear++;
        }
      }

      const pct = total ? Math.min(100, Math.round((clear / total) * 100)) : 0;
      progressText.textContent = `${pct}% terbuka`;
      progressFill.style.width = `${pct}%`;

      if (pct >= 55) revealCardFully();
    }

    function playRevealSound() {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const now = ctx.currentTime;
        // Nada lonceng Natal lembut (C5, E5, G5, B5, C6)
        const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];

        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + i * 0.085);

          gain.gain.setValueAtTime(0.0001, now + i * 0.085);
          gain.gain.exponentialRampToValueAtTime(0.14, now + i * 0.085 + 0.025);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 0.9);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.085);
          osc.stop(now + i * 0.085 + 0.95);
        });
      } catch { /* ignore if audio blocked */ }
    }

    function revealCardFully() {
      if (isRevealed) return;
      isRevealed = true;
      progressText.textContent = "100% terbuka";
      progressFill.style.width = "100%";
      scratchOverlayWrap.classList.add("revealed");
      preRevealActions.hidden = true;
      postRevealActions.hidden = false;
      if (letterSection) letterSection.hidden = false;
      fireConfetti(activeCard.theme.confetti);
      playRevealSound();
      showToast(`Selamat Natal, ${activeCard.displayName}! God bless you.`);
    }

    scratchCanvas.addEventListener("pointerdown", (e) => {
      if (isRevealed) return;
      isDrawing = true;
      lastPt = null;
      scratchCanvas.setPointerCapture(e.pointerId);
      eraseAt(getPointerPos(e));
      moveCounter++;
    });

    scratchCanvas.addEventListener("pointermove", (e) => {
      if (!isDrawing || isRevealed) return;
      eraseAt(getPointerPos(e));
      moveCounter++;
      if (moveCounter % 6 === 0) measureProgress();
    });

    function stopDrawing() {
      if (!isDrawing) return;
      isDrawing = false;
      lastPt = null;
      measureProgress();
    }

    scratchCanvas.addEventListener("pointerup", stopDrawing);
    scratchCanvas.addEventListener("pointercancel", stopDrawing);
    scratchCanvas.addEventListener("pointerleave", stopDrawing);

    revealAllBtn.addEventListener("click", revealCardFully);
    rescratchBtn.addEventListener("click", () => {
      setupScratchFoil();
      showToast("Lapisan perak siap digosok lagi.");
    });

    copyWaBtn.addEventListener("click", async () => {
      const text = [
        `*${activeCard.greeting}*`,
        `(${activeCard.secretLabel})`,
        "",
        `Julukan Natal: *${activeCard.archetype.title}*`,
        `Kata Kunci 2027: *${activeCard.keyword.word}* — ${activeCard.keyword.meaning}`,
        "",
        `"${activeCard.verse.text}" — ${activeCard.verse.ref}`,
        "",
        `Doa: ${activeCard.prayer}`,
        "",
        `Youth South 77 • God bless you`
      ].join("\n");

      try {
        await navigator.clipboard.writeText(text);
        showToast("Pesan berhasil disalin! Tinggal tempel ke WhatsApp.");
      } catch {
        showToast("Gagal menyalin otomatis. Kamu bisa screenshot kartunya ya.");
      }
    });

    function wrapText(ctx, text, maxWidth) {
      const words = text.split(/\s+/);
      const lines = [];
      let current = "";
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && current) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
      return lines;
    }

    downloadPngBtn.addEventListener("click", async () => {
      try {
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
      } catch { /* ignore */ }

      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1350;
      const ctx = c.getContext("2d");

      // Bingkai luar berwarna tema kartu (konsep greeting card 4:5)
      ctx.fillStyle = t.bg;
      ctx.fillRect(0, 0, c.width, c.height);

      // Kertas krem dalam
      const inset = 40;
      ctx.fillStyle = t.paper;
      roundRectPath(ctx, inset, inset, c.width - inset * 2, c.height - inset * 2, 18);
      ctx.fill();

      // Bingkai garis emas dalam
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 4;
      roundRectPath(ctx, inset + 12, inset + 12, c.width - (inset + 12) * 2, c.height - (inset + 12) * 2, 12);
      ctx.stroke();

      // Ornamen sudut halus
      function drawCorner(x, y, dx, dy) {
        ctx.strokeStyle = t.accent;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y + dy * 34);
        ctx.lineTo(x, y);
        ctx.lineTo(x + dx * 34, y);
        ctx.stroke();
      }
      drawCorner(inset + 30, inset + 30, 1, 1);
      drawCorner(c.width - inset - 30, inset + 30, -1, 1);
      drawCorner(inset + 30, c.height - inset - 30, 1, -1);
      drawCorner(c.width - inset - 30, c.height - inset - 30, -1, -1);

      const cx = c.width / 2;
      const contentW = c.width - 200;
      const boxX = 100;
      const boxW = c.width - 200;
      const footerY = c.height - 92;
      const topLimit = 128;
      const bottomLimit = footerY - 48;
      const availH = bottomLimit - topLimit;

      // Hitung layout auto-fit agar doa & footer TIDAK pernah kepotong
      function measureLayout(s) {
        const labelFont = `700 ${Math.round(21 * s)}px 'Open Sans', sans-serif`;
        const badgeFont = `700 ${Math.round(17 * s)}px 'Open Sans', sans-serif`;
        const greetFont = `700 ${Math.round(52 * s)}px 'Lora', Georgia, serif`;
        const fromFont = `400 ${Math.round(23 * s)}px 'Open Sans', sans-serif`;
        const metaTitleFont = `700 ${Math.round(29 * s)}px 'Lora', Georgia, serif`;
        const metaLabelFont = `700 ${Math.round(16 * s)}px 'Open Sans', sans-serif`;
        const bodyFont = `400 ${Math.round(23 * s)}px 'Open Sans', sans-serif`;
        const verseFont = `italic ${Math.round(25 * s)}px 'Lora', Georgia, serif`;
        const refFont = `500 ${Math.round(20 * s)}px 'Source Code Pro', monospace`;
        const prayerFont = `400 ${Math.round(22 * s)}px 'Open Sans', sans-serif`;

        ctx.font = greetFont;
        const greetLines = wrapText(ctx, activeCard.greeting, contentW).slice(0, 2);

        const bridgeText = "Kiranya damai dan sukacita Natal memenuhi harimu. Ini sedikit pesan yang disiapkan khusus buatmu.";
        ctx.font = prayerFont;
        const bridgeLines = wrapText(ctx, bridgeText, contentW);

        ctx.font = bodyFont;
        const taglineLines = wrapText(ctx, activeCard.archetype.tagline, contentW);

        ctx.font = verseFont;
        const verseLines = wrapText(ctx, `"${activeCard.verse.text}"`, contentW);

        ctx.font = prayerFont;
        const prayerLines = wrapText(ctx, activeCard.prayer, contentW);

        const greetLH = Math.round(62 * s);
        const bodyLH = Math.round(33 * s);
        const verseLH = Math.round(36 * s);
        const prayerLH = Math.round(31 * s);
        const boxH = Math.round(104 * s);
        const gap = Math.round(26 * s);
        const badgeH = activeCard.roleBadge ? Math.round(48 * s) : 0;

        const totalH =
          Math.round(28 * s) + // secret label
          badgeH +
          greetLines.length * greetLH +
          bridgeLines.length * prayerLH +
          Math.round(32 * s) + // from
          Math.round(36 * s) + // divider
          boxH +
          taglineLines.length * bodyLH +
          Math.round(44 * s) + // dashed lines + verse padding
          verseLines.length * verseLH +
          Math.round(28 * s) + // ref
          Math.round(28 * s) + // DOA BUATMU label
          prayerLines.length * prayerLH +
          gap * 5;

        return {
          s, totalH, gap, boxH,
          labelFont, badgeFont, greetFont, fromFont, metaTitleFont, metaLabelFont,
          bodyFont, verseFont, refFont, prayerFont,
          greetLines, bridgeLines, taglineLines, verseLines, prayerLines,
          greetLH, bodyLH, verseLH, prayerLH, badgeH
        };
      }

      let L = measureLayout(1);
      let sc = 1;
      while (L.totalH > availH && sc > 0.68) {
        sc -= 0.04;
        L = measureLayout(sc);
      }

      let y = topLimit + Math.max(0, Math.round((availH - L.totalH) / 2)) + Math.round(18 * L.s);
      ctx.textAlign = "center";

      // Label atas
      ctx.fillStyle = t.badgeText;
      ctx.font = L.labelFont;
      ctx.fillText(activeCard.secretLabel.toUpperCase(), cx, y);
      y += Math.round(30 * L.s);

      if (activeCard.roleBadge) {
        const bw = Math.round(256 * L.s);
        const bh = Math.round(38 * L.s);
        ctx.fillStyle = t.badgeBg;
        roundRectPath(ctx, cx - bw / 2, y - Math.round(6 * L.s), bw, bh, 8);
        ctx.fill();
        ctx.strokeStyle = t.border;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = t.badgeText;
        ctx.font = L.badgeFont;
        ctx.fillText(activeCard.roleBadge.toUpperCase(), cx, y + Math.round(20 * L.s));
        y += L.badgeH;
      }

      y += Math.round(34 * L.s);
      // Sapaan utama
      ctx.fillStyle = "#1C1917";
      ctx.font = L.greetFont;
      L.greetLines.forEach((ln) => {
        ctx.fillText(ln, cx, y);
        y += L.greetLH;
      });

      ctx.fillStyle = "#1C1917";
      ctx.font = L.prayerFont;
      L.bridgeLines.forEach((ln) => {
        ctx.fillText(ln, cx, y - Math.round(14 * L.s));
        y += L.prayerLH;
      });

      ctx.fillStyle = "#57534E";
      ctx.font = L.fromFont;
      ctx.fillText("Dari keluarga Youth South 77", cx, y - Math.round(4 * L.s));
      y += L.gap;

      // Divider bintang
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 240, y);
      ctx.lineTo(cx - 28, y);
      ctx.moveTo(cx + 28, y);
      ctx.lineTo(cx + 240, y);
      ctx.stroke();
      ctx.fillStyle = t.badgeText;
      ctx.font = `400 ${Math.round(24 * L.s)}px 'Lora', Georgia, serif`;
      ctx.fillText("✦", cx, y + Math.round(8 * L.s));
      y += L.gap + Math.round(12 * L.s);

      // Box 2 kolom: Julukan & Kata Kunci 2027
      ctx.fillStyle = t.accentSoft;
      roundRectPath(ctx, boxX, y, boxW, L.boxH, 12);
      ctx.fill();
      ctx.strokeStyle = t.border;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, y + Math.round(18 * L.s));
      ctx.lineTo(cx, y + L.boxH - Math.round(18 * L.s));
      ctx.stroke();

      ctx.fillStyle = "#57534E";
      ctx.font = L.metaLabelFont;
      ctx.fillText("JULUKAN", boxX + boxW * 0.25, y + Math.round(36 * L.s));
      ctx.fillText("KATA KUNCI 2027", boxX + boxW * 0.75, y + Math.round(36 * L.s));

      ctx.fillStyle = t.badgeText;
      ctx.font = L.metaTitleFont;
      ctx.fillText(activeCard.archetype.title, boxX + boxW * 0.25, y + Math.round(78 * L.s));
      ctx.fillText(activeCard.keyword.word, boxX + boxW * 0.75, y + Math.round(78 * L.s));
      y += L.boxH + L.gap + Math.round(16 * L.s);

      // Pesan / tagline
      ctx.fillStyle = "#57534E";
      ctx.font = L.bodyFont;
      L.taglineLines.forEach((ln) => {
        ctx.fillText(ln, cx, y);
        y += L.bodyLH;
      });
      y += Math.round(8 * L.s);

      // Garis putus-putus atas ayat
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boxX, y);
      ctx.lineTo(boxX + boxW, y);
      ctx.stroke();
      ctx.restore();
      y += Math.round(36 * L.s);

      // Ayat TB
      ctx.fillStyle = "#1C1917";
      ctx.font = L.verseFont;
      L.verseLines.forEach((ln) => {
        ctx.fillText(ln, cx, y);
        y += L.verseLH;
      });
      ctx.fillStyle = t.badgeText;
      ctx.font = L.refFont;
      ctx.fillText(activeCard.verse.ref, cx, y + Math.round(4 * L.s));
      y += Math.round(22 * L.s);

      // Garis putus-putus bawah ayat
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = t.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boxX, y);
      ctx.lineTo(boxX + boxW, y);
      ctx.stroke();
      ctx.restore();
      y += L.gap + Math.round(12 * L.s);

      // Doa Singkat
      ctx.fillStyle = "#57534E";
      ctx.font = L.metaLabelFont;
      ctx.fillText("DOA BUATMU", cx, y);
      y += Math.round(32 * L.s);

      ctx.fillStyle = "#1C1917";
      ctx.font = L.prayerFont;
      L.prayerLines.forEach((ln) => {
        ctx.fillText(ln, cx, y);
        y += L.prayerLH;
      });

      // Footer bawah
      ctx.fillStyle = t.badgeText;
      ctx.font = "500 22px 'Source Code Pro', monospace";
      ctx.fillText("YOUTH SOUTH 77  •  GOD BLESS YOU", cx, footerY);

      const safeName = activeCard.displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const link = document.createElement("a");
      link.download = `kartu-natal-ys77-${safeName}.png`;
      link.href = c.toDataURL("image/png");
      link.click();
      showToast("Gambar kartu berhasil diunduh!");
    });

    requestAnimationFrame(setupScratchFoil);
  }

  /* =========================================================
     4. AUDIO PLAYER (Lingkaran Play/Pause + Lanjut Antar Halaman)
     ========================================================= */
  function initAudio() {
    const audio = document.getElementById("bgMusic");
    const toggleBtn = document.getElementById("audioToggleBtn");
    if (!audio || !toggleBtn) return;

    const iconPlay = toggleBtn.querySelector(".icon-play");
    const iconPause = toggleBtn.querySelector(".icon-pause");

    function updateUi(playing) {
      iconPlay.hidden = playing;
      iconPause.hidden = !playing;
      toggleBtn.classList.toggle("is-playing", playing);
      toggleBtn.setAttribute("aria-label", playing ? "Jeda musik Natal" : "Putar musik Natal");
    }

    function animateClick() {
      toggleBtn.classList.remove("pop");
      void toggleBtn.offsetWidth;
      toggleBtn.classList.add("pop");
    }

    // Sinkronkan icon dengan status audio sebenarnya
    audio.addEventListener("play", () => updateUi(true));
    audio.addEventListener("pause", () => updateUi(false));

    // Cek apakah ini navigasi antar halaman (bukan refresh)
    const navEntries = performance.getEntriesByType ? performance.getEntriesByType("navigation") : [];
    const isReload = navEntries.length > 0 && navEntries[0].type === "reload";
    let saved = null;

    if (isReload) {
      try { sessionStorage.removeItem("ys77_audio_nav"); } catch { /* ignore */ }
    } else {
      try {
        const raw = sessionStorage.getItem("ys77_audio_nav");
        if (raw) {
          saved = JSON.parse(raw);
          sessionStorage.removeItem("ys77_audio_nav");
        }
      } catch { /* ignore */ }
    }

    async function tryPlay() {
      try {
        await audio.play();
        updateUi(true);
        return true;
      } catch {
        updateUi(false);
        return false;
      }
    }

    if (saved && typeof saved.time === "number" && saved.time > 0) {
      const applyTime = () => {
        try { audio.currentTime = saved.time; } catch { /* ignore */ }
      };
      if (audio.readyState >= 1) applyTime();
      else audio.addEventListener("loadedmetadata", applyTime, { once: true });
    }

    const shouldAutoplay = saved ? Boolean(saved.playing) : true;
    if (shouldAutoplay) {
      tryPlay().then((started) => {
        if (!started) {
          const unlock = async () => {
            document.removeEventListener("pointerdown", unlock);
            document.removeEventListener("keydown", unlock);
            await tryPlay();
          };
          document.addEventListener("pointerdown", unlock, { once: true });
          document.addEventListener("keydown", unlock, { once: true });
        }
      });
    } else {
      updateUi(false);
    }

    toggleBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      animateClick();
      if (!audio.paused) {
        audio.pause();
        updateUi(false);
        return;
      }
      const ok = await tryPlay();
      if (!ok) {
        showToast("Taruh file MP3 di assets/musik-natal.mp3 dulu ya.", 3000);
      }
    });
  }

  /* ---------- Boot ---------- */
  initSnow();
  initHomePage();
  initCardPage();
  initAudio();
})();
