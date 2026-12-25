/* =========================================================
   Greeting Card Natal 2026 — dari Iamho
   Konsep: Editorial Christmas Poster + Amplop Interaktif 3D
   Pesan & ayat dipilih acak konsisten berdasarkan nama.
   Tidak ada nama yang disimpan ke server/database.
   ========================================================= */

(() => {
  const DATA = window.IAMHO_DATA;
  const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const STAMP_THEMES = [
    { accent: "#8E211C", ink: "#173E2D", bg: "#F6F0E1", gold: "#C9A86A", confetti: ["#8E211C", "#C9A86A", "#173E2D", "#F6F0E1"] },
    { accent: "#173E2D", ink: "#113123", bg: "#F8F3E6", gold: "#C9A86A", confetti: ["#173E2D", "#C9A86A", "#8E211C", "#F6F0E1"] },
    { accent: "#7A5A00", ink: "#173E2D", bg: "#F9F4E8", gold: "#C9A86A", confetti: ["#C9A86A", "#8E211C", "#173E2D", "#F6F0E1"] },
    { accent: "#9B2620", ink: "#1B2820", bg: "#F7F1E3", gold: "#C9A86A", confetti: ["#9B2620", "#DFC286", "#173E2D", "#F6F0E1"] }
  ];

  function formatDisplayName(raw) {
    return raw
      .trim()
      .replace(/\s+/g, " ")
      .split(" ")
      .map((p) => (p ? p.charAt(0).toUpperCase() + p.slice(1).toLowerCase() : ""))
      .join(" ");
  }

  function applyName(text, name) {
    return String(text || "").replace(/\{name\}/g, name);
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  const toastEl = document.getElementById("toast");

  function showToast(msg, duration = 2600) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, duration);
  }

  /* ---------- Soft Falling Snow ---------- */
  function initSnow() {
    const canvas = document.getElementById("snowCanvas");
    if (!canvas || REDUCED_MOTION) return;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const flakes = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const count = Math.min(48, Math.floor(window.innerWidth / 28));
    for (let i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.2 + 0.9,
        vy: Math.random() * 0.6 + 0.25,
        vx: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.45 + 0.2
      });
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy;
        f.x += f.vx;
        if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
        if (f.x > w + 6) f.x = -6;
        if (f.x < -6) f.x = w + 6;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(246, 240, 225, ${f.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  /* ---------- FNV-1a Hash ---------- */
  function fnv1a(str) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
  }

  function pick(arr, key, salt) {
    return arr[fnv1a(`${salt}::${key}`) % arr.length];
  }

  function buildCard(rawInput) {
    const displayName = formatDisplayName(rawInput);
    const key = rawInput.trim().toLowerCase().replace(/\s+/g, " ");

    return {
      displayName,
      theme: pick(STAMP_THEMES, key, "stampTheme"),
      archetype: pick(DATA.archetypes, key, "archetype"),
      keyword: pick(DATA.keywords, key, "keyword"),
      message: applyName(pick(DATA.messages, key, "message"), displayName),
      verse: pick(DATA.verses, key, "verse"),
      wish: applyName(pick(DATA.wishes, key, "wish"), displayName),
      greeting: `Untuk ${displayName}, Selamat Natal 2026`,
      kicker: `Pesan Natal buat ${displayName}`
    };
  }

  /* ---------- Chime Sound ---------- */
  function playChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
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
    } catch { /* ignore */ }
  }

  /* ---------- Confetti Burst ---------- */
  function fireConfetti(colors) {
    const canvas = document.getElementById("confettiCanvas");
    if (!canvas || REDUCED_MOTION) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width = window.innerWidth;
    const h = canvas.height = window.innerHeight;
    const pieces = [];

    for (let i = 0; i < 80; i++) {
      pieces.push({
        x: w * 0.5 + (Math.random() - 0.5) * 140,
        y: h * 0.42 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 11,
        vy: Math.random() * -10 - 3,
        g: 0.25,
        w: Math.random() * 9 + 4,
        h: Math.random() * 5 + 3,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        life: 1
      });
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (const p of pieces) {
        p.vy += p.g;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y > h * 0.85) p.life -= 0.03;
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

  /* ---------- Homepage ---------- */
  function initHomePage() {
    const form = document.getElementById("homeNameForm");
    if (!form) return;

    const input = document.getElementById("friendNameInput");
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
          sessionStorage.setItem("iamho_audio_nav", JSON.stringify({
            time: bgMusic.currentTime || 0,
            playing: !bgMusic.paused
          }));
        } catch { /* ignore */ }
      }

      window.location.href = `kartu.html?nama=${encodeURIComponent(raw)}`;
    });
  }

  /* ---------- Envelope Page ---------- */
  function initEnvelopePage() {
    const stage = document.getElementById("envelopeStage");
    if (!stage) return;

    const emptyState = document.getElementById("emptyState");
    const envHeading = document.getElementById("envHeading");
    const envPageTitle = document.getElementById("envPageTitle");
    const envHint = document.getElementById("envHint");
    const envelopeWrapper = document.getElementById("envelopeWrapper");
    const openSealBtn = document.getElementById("openSealBtn");
    const letterRevealWrap = document.getElementById("letterRevealWrap");
    const downloadPngBtn = document.getElementById("downloadPngBtn");
    const replayEnvBtn = document.getElementById("replayEnvBtn");

    const params = new URLSearchParams(window.location.search);
    const rawName = (params.get("nama") || "").trim();

    if (!rawName || rawName.length < 2) {
      emptyState.hidden = false;
      return;
    }

    const card = buildCard(rawName);
    const t = card.theme;
    const root = document.documentElement;
    root.style.setProperty("--stamp-accent", t.accent);
    root.style.setProperty("--stamp-ink", t.ink);
    root.style.setProperty("--stamp-bg", t.bg);

    envPageTitle.textContent = `Ada Amplop Buat ${card.displayName}`;
    document.getElementById("envToName").textContent = card.displayName;
    document.getElementById("peekGreeting").textContent = `Untuk ${card.displayName}`;

    document.getElementById("scKicker").textContent = card.kicker;
    document.getElementById("scGreeting").textContent = card.greeting;
    document.getElementById("scArchetype").textContent = card.archetype.title;
    document.getElementById("scKeyword").textContent = card.keyword.word;
    document.getElementById("scMessage").textContent = card.message;
    document.getElementById("scVerseText").textContent = `"${card.verse.text}"`;
    document.getElementById("scVerseRef").textContent = card.verse.ref;
    document.getElementById("scWish").textContent = card.wish;

    envHeading.hidden = false;
    stage.hidden = false;

    let isOpen = false;
    let isAnimating = false;

    function openEnvelope() {
      if (isOpen || isAnimating) return;
      isAnimating = true;
      envelopeWrapper.classList.add("is-opening");
      playChime();

      setTimeout(() => {
        envelopeWrapper.classList.add("is-gone");
        letterRevealWrap.hidden = false;
        envHint.textContent = "Selamat Natal 2026! Kamu bisa simpan kartunya di bawah.";
        fireConfetti(t.confetti);
        isOpen = true;
        isAnimating = false;
        showToast(`Selamat Natal, ${card.displayName}!`);
      }, REDUCED_MOTION ? 50 : 900);
    }

    function closeEnvelope() {
      isOpen = false;
      letterRevealWrap.hidden = true;
      envelopeWrapper.classList.remove("is-gone", "is-opening");
      envHint.textContent = "Ketuk segel atau amplop di bawah untuk membukanya.";
    }

    envelopeWrapper.addEventListener("click", openEnvelope);
    openSealBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openEnvelope();
    });
    envelopeWrapper.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });

    replayEnvBtn.addEventListener("click", closeEnvelope);

    /* ---------- Export PNG 4:5 (Scalloped Vintage Stamp Card) ---------- */
    function roundRectPath(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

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

      // Latar hijau tua editorial
      ctx.fillStyle = "#173E2D";
      ctx.fillRect(0, 0, c.width, c.height);

      // Bintik-bintik lembut
      ctx.fillStyle = "rgba(201, 168, 106, 0.14)";
      for (let gx = 32; gx < c.width; gx += 46) {
        for (let gy = 32; gy < c.height; gy += 46) {
          ctx.beginPath();
          ctx.arc(gx, gy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Kartu prangko krem
      const padX = 64, padY = 64;
      const sw = c.width - padX * 2;
      const sh = c.height - padY * 2;
      ctx.fillStyle = t.bg;
      ctx.fillRect(padX, padY, sw, sh);

      // Perforasi scalloped di sisi kiri & kanan
      ctx.fillStyle = "#173E2D";
      const notchR = 11;
      for (let ny = padY + 18; ny < padY + sh - 10; ny += 34) {
        ctx.beginPath();
        ctx.arc(padX, ny, notchR, 0, Math.PI * 2);
        ctx.arc(padX + sw, ny, notchR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bingkai garis emas dalam
      ctx.strokeStyle = t.gold;
      ctx.lineWidth = 3.5;
      roundRectPath(ctx, padX + 26, padY + 26, sw - 52, sh - 52, 16);
      ctx.stroke();

      const cx = c.width / 2;
      const contentW = sw - 160;
      const boxX = padX + 80;
      const boxW = contentW;
      const footerY = padY + sh - 72;
      const topLimit = padY + 86;
      const bottomLimit = footerY - 46;
      const availH = bottomLimit - topLimit;

      function measureLayout(s) {
        const kickerFont = `700 ${Math.round(19 * s)}px 'Inter', sans-serif`;
        const greetFont = `700 ${Math.round(52 * s)}px 'Playfair Display', Georgia, serif`;
        const pillFont = `600 ${Math.round(20 * s)}px 'Inter', sans-serif`;
        const metaLabelFont = `700 ${Math.round(15 * s)}px 'Inter', sans-serif`;
        const metaValueFont = `700 ${Math.round(28 * s)}px 'Playfair Display', Georgia, serif`;
        const msgFont = `400 ${Math.round(23 * s)}px 'Inter', sans-serif`;
        const verseFont = `italic ${Math.round(25 * s)}px 'Playfair Display', Georgia, serif`;
        const refFont = `500 ${Math.round(19 * s)}px 'Fira Code', monospace`;
        const wishFont = `400 ${Math.round(21 * s)}px 'Inter', sans-serif`;

        ctx.font = greetFont;
        const greetLines = wrapText(ctx, card.greeting, contentW).slice(0, 2);
        ctx.font = msgFont;
        const msgLines = wrapText(ctx, card.message, contentW);
        ctx.font = verseFont;
        const verseLines = wrapText(ctx, `"${card.verse.text}"`, contentW);
        ctx.font = wishFont;
        const wishLines = wrapText(ctx, card.wish, contentW);

        const greetLH = Math.round(62 * s);
        const msgLH = Math.round(35 * s);
        const verseLH = Math.round(37 * s);
        const wishLH = Math.round(31 * s);
        const boxH = Math.round(104 * s);
        const pillH = Math.round(44 * s);
        const gap = Math.round(26 * s);

        const totalH =
          Math.round(38 * s) +
          Math.round(28 * s) +
          greetLines.length * greetLH +
          pillH +
          boxH +
          msgLines.length * msgLH +
          Math.round(44 * s) +
          verseLines.length * verseLH +
          Math.round(28 * s) +
          Math.round(28 * s) +
          wishLines.length * wishLH +
          gap * 5;

        return {
          s, totalH, gap, boxH, pillH,
          kickerFont, greetFont, pillFont, metaLabelFont, metaValueFont,
          msgFont, verseFont, refFont, wishFont,
          greetLines, msgLines, verseLines, wishLines,
          greetLH, msgLH, verseLH, wishLH
        };
      }

      let L = measureLayout(1);
      let sc = 1;
      while (L.totalH > availH && sc > 0.68) {
        sc -= 0.04;
        L = measureLayout(sc);
      }

      let y = topLimit + Math.max(0, Math.round((availH - L.totalH) / 2)) + Math.round(22 * L.s);
      ctx.textAlign = "center";

      ctx.fillStyle = t.gold;
      ctx.font = `${Math.round(30 * L.s)}px 'Playfair Display', Georgia, serif`;
      ctx.fillText("✦", cx, y);
      y += Math.round(36 * L.s);

      ctx.fillStyle = t.accent;
      ctx.font = L.kickerFont;
      ctx.fillText(card.kicker.toUpperCase(), cx, y);
      y += Math.round(52 * L.s);

      ctx.fillStyle = t.ink;
      ctx.font = L.greetFont;
      L.greetLines.forEach((ln) => {
        ctx.fillText(ln, cx, y);
        y += L.greetLH;
      });

      const pillText = "25 Desember 2026  •  dari Iamho";
      ctx.font = L.pillFont;
      const pw = ctx.measureText(pillText).width + 52;
      ctx.fillStyle = t.ink;
      roundRectPath(ctx, cx - pw / 2, y - Math.round(28 * L.s), pw, L.pillH, L.pillH / 2);
      ctx.fill();
      ctx.fillStyle = "#F6F0E1";
      ctx.fillText(pillText, cx, y + Math.round(2 * L.s));
      y += L.pillH + L.gap - Math.round(10 * L.s);

      ctx.fillStyle = "rgba(201, 168, 106, 0.14)";
      roundRectPath(ctx, boxX, y, boxW, L.boxH, 12);
      ctx.fill();
      ctx.strokeStyle = "rgba(201, 168, 106, 0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, y + Math.round(18 * L.s));
      ctx.lineTo(cx, y + L.boxH - Math.round(18 * L.s));
      ctx.stroke();

      ctx.fillStyle = "#4C5A51";
      ctx.font = L.metaLabelFont;
      ctx.fillText("JULUKAN", boxX + boxW * 0.25, y + Math.round(36 * L.s));
      ctx.fillText("KATA KUNCI 2027", boxX + boxW * 0.75, y + Math.round(36 * L.s));

      ctx.fillStyle = t.accent;
      ctx.font = L.metaValueFont;
      ctx.fillText(card.archetype.title, boxX + boxW * 0.25, y + Math.round(78 * L.s));
      ctx.fillText(card.keyword.word, boxX + boxW * 0.75, y + Math.round(78 * L.s));
      y += L.boxH + L.gap + Math.round(14 * L.s);

      ctx.fillStyle = "#1B2820";
      ctx.font = L.msgFont;
      L.msgLines.forEach((ln) => {
        ctx.fillText(ln, cx, y);
        y += L.msgLH;
      });
      y += Math.round(8 * L.s);

      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = t.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boxX, y);
      ctx.lineTo(boxX + boxW, y);
      ctx.stroke();
      ctx.restore();
      y += Math.round(36 * L.s);

      ctx.fillStyle = t.ink;
      ctx.font = L.verseFont;
      L.verseLines.forEach((ln) => {
        ctx.fillText(ln, cx, y);
        y += L.verseLH;
      });
      ctx.fillStyle = t.accent;
      ctx.font = L.refFont;
      ctx.fillText(card.verse.ref, cx, y + Math.round(4 * L.s));
      y += Math.round(22 * L.s);

      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = t.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(boxX, y);
      ctx.lineTo(boxX + boxW, y);
      ctx.stroke();
      ctx.restore();
      y += L.gap + Math.round(10 * L.s);

      ctx.fillStyle = "#4C5A51";
      ctx.font = L.metaLabelFont;
      ctx.fillText("HARAPAN BUAT 2027", cx, y);
      y += Math.round(30 * L.s);

      ctx.fillStyle = "#4C5A51";
      ctx.font = L.wishFont;
      L.wishLines.forEach((ln) => {
        ctx.fillText(ln, cx, y);
        y += L.wishLH;
      });

      ctx.fillStyle = t.accent;
      ctx.font = "500 20px 'Fira Code', monospace";
      ctx.fillText("FROM IAMHO  •  GOD BLESS YOU", cx, footerY);

      const safeName = card.displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const link = document.createElement("a");
      link.download = `kartu-natal-iamho-${safeName}.png`;
      link.href = c.toDataURL("image/png");
      link.click();
      showToast("Gambar kartu berhasil diunduh!");
    });
  }

  /* ---------- Audio Player (Lingkaran Play/Pause + Lanjut Antar Halaman) ---------- */
  function initAudio() {
    const audio = document.getElementById("bgMusic");
    const toggleBtn = document.getElementById("audioToggleBtn");
    if (!audio || !toggleBtn) return;

    function updateUi(playing) {
      toggleBtn.classList.toggle("is-playing", playing);
      toggleBtn.setAttribute("aria-label", playing ? "Jeda musik Natal" : "Putar musik Natal");
    }

    function animateClick() {
      toggleBtn.classList.remove("pop");
      void toggleBtn.offsetWidth;
      toggleBtn.classList.add("pop");
    }

    audio.addEventListener("play", () => updateUi(true));
    audio.addEventListener("pause", () => updateUi(false));

    const navEntries = performance.getEntriesByType ? performance.getEntriesByType("navigation") : [];
    const isReload = navEntries.length > 0 && navEntries[0].type === "reload";
    let saved = null;

    if (isReload) {
      try { sessionStorage.removeItem("iamho_audio_nav"); } catch { /* ignore */ }
    } else {
      try {
        const raw = sessionStorage.getItem("iamho_audio_nav");
        if (raw) {
          saved = JSON.parse(raw);
          sessionStorage.removeItem("iamho_audio_nav");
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
        showToast("Taruh file MP3 di greeting-card/assets/musik-natal.mp3 dulu ya.", 3000);
      }
    });
  }

  initSnow();
  initHomePage();
  initEnvelopePage();
  initAudio();
})();
