
/* ==========================================================
   ILYAS — Shadow Protocol | app.js (Full Fix)
   Backend: Google Apps Script + API Token (Tanpa index.js)
   ========================================================== */

// 1. KONFIGURASI BACKEND (WAJIB DIISI DENGAN MILIK ANDA)
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx1E2HUIQ47EBE_9KI0gF7TL4kjY-uI-uwLncJAFUlyZP3Fwa4ix7UoVCEOueP8268-/exec";
const API_TOKEN = "AIienoqhrnc526j";

// Helper untuk memanggil GET Apps Script dengan Token
function buildGetUrl(action) {
  const sep = APPS_SCRIPT_URL.includes("?") ? "&" : "?";
  return `${APPS_SCRIPT_URL}${sep}action=${encodeURIComponent(action)}&token=${encodeURIComponent(API_TOKEN)}`;
}

// Helper keamanan teks HTML (mencegah XSS)
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// State Global
let allKarya = [];
let currentKaryaFilter = "semua";

document.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) lucide.createIcons();
  initLoader();
  initTheme();
  initMusic();
  initNavigation();
  initTypedText();
  initThreeBackground();
  initChapterObserver();
  initModal();
  initContactForm();

  // Muat seluruh data dari Google Apps Script
  loadAllData();
});

/* ========== 1. LOADING RITUAL ========== */
function initLoader() {
  const loader = document.getElementById("loader");
  const fill = document.getElementById("loader-fill");
  const percent = document.getElementById("loader-percent");
  const line2 = document.getElementById("term-line-2");
  const line3 = document.getElementById("term-line-3");

  if (!loader) return;

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 18) + 8;
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      if (line3) line3.textContent = "> system ready. welcome.";
      setTimeout(() => {
        loader.style.opacity = "0";
        loader.style.pointerEvents = "none";
        setTimeout(() => (loader.style.display = "none"), 500);
        // Tampilkan prompt musik setelah loader hilang
        const musicPrompt = document.getElementById("music-prompt");
        if (musicPrompt && !sessionStorage.getItem("music_prompt_seen")) {
          musicPrompt.style.display = "flex";
        }
      }, 300);
    } else if (progress > 45 && line2 && !line2.textContent) {
      line2.textContent = "> connecting to database...";
    }

    if (fill) fill.style.width = `${progress}%`;
    if (percent) percent.textContent = `${progress}%`;
  }, 120);
}

/* ========== 2. THEME TOGGLE ========== */
function initTheme() {
  const btn = document.getElementById("theme-toggle");
  const html = document.documentElement;
  const saved = localStorage.getItem("theme") || "dark";
  html.setAttribute("data-theme", saved);
  updateThemeIcon(saved);

  if (btn) {
    btn.addEventListener("click", () => {
      const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      localStorage.setItem("theme", next);
      updateThemeIcon(next);
    });
  }
}

function updateThemeIcon(theme) {
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  btn.innerHTML = `<i data-lucide="${theme === "dark" ? "moon" : "sun"}" class="lucide"></i>`;
  if (window.lucide) lucide.createIcons();
}

/* ========== 3. AMBIENT MUSIC ========== */
function initMusic() {
  const audio = document.getElementById("ambient-audio");
  const toggleBtn = document.getElementById("music-toggle");
  const promptEl = document.getElementById("music-prompt");
  const yesBtn = document.getElementById("music-yes");
  const noBtn = document.getElementById("music-no");

  if (!audio || !toggleBtn) return;

  const setPlayingIcon = (playing) => {
    toggleBtn.innerHTML = `<i data-lucide="${playing ? "volume-2" : "volume-x"}" class="lucide"></i>`;
    if (window.lucide) lucide.createIcons();
  };

  toggleBtn.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().then(() => setPlayingIcon(true)).catch(() => {});
    } else {
      audio.pause();
      setPlayingIcon(false);
    }
  });

  if (yesBtn) {
    yesBtn.addEventListener("click", () => {
      sessionStorage.setItem("music_prompt_seen", "1");
      if (promptEl) promptEl.style.display = "none";
      audio.play().then(() => setPlayingIcon(true)).catch(() => {});
    });
  }

  if (noBtn) {
    noBtn.addEventListener("click", () => {
      sessionStorage.setItem("music_prompt_seen", "1");
      if (promptEl) promptEl.style.display = "none";
    });
  }
}

/* ========== 4. NAVIGATION & SIDE MENU ========== */
function initNavigation() {
  const menuToggle = document.getElementById("menu-toggle");
  const menuClose = document.getElementById("menu-close");
  const sideMenu = document.getElementById("side-menu");
  const backdrop = sideMenu?.querySelector(".side-menu-backdrop");

  const openMenu = () => sideMenu?.classList.add("active");
  const closeMenu = () => sideMenu?.classList.remove("active");

  menuToggle?.addEventListener("click", openMenu);
  menuClose?.addEventListener("click", closeMenu);
  backdrop?.addEventListener("click", closeMenu);

  document.querySelectorAll("a[data-scroll]").forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      if (targetId && targetId.startsWith("#")) {
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          closeMenu();
          target.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  });

  // Tab Filter Karya
  document.querySelectorAll(".karya-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".karya-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentKaryaFilter = (tab.dataset.filter || "semua").toLowerCase();
      renderKarya(allKarya);
    });
  });
}

/* ========== 5. TYPED TEXT HERO ========== */
function initTypedText() {
  const el = document.getElementById("typed-text");
  if (!el) return;

  const phrases = [
    "Lulusan Informatika UWKS",
    "Web Developer & AI Automation Builder",
    "UI/UX & Graphic Designer",
    "Building in silence, shipping with purpose."
  ];

  let pIdx = 0;
  let cIdx = 0;
  let isDeleting = false;

  function typeLoop() {
    const current = phrases[pIdx];
    el.textContent = current.substring(0, cIdx);

    if (!isDeleting && cIdx < current.length) {
      cIdx++;
      setTimeout(typeLoop, 55);
    } else if (!isDeleting && cIdx === current.length) {
      isDeleting = true;
      setTimeout(typeLoop, 1800);
    } else if (isDeleting && cIdx > 0) {
      cIdx--;
      setTimeout(typeLoop, 30);
    } else {
      isDeleting = false;
      pIdx = (pIdx + 1) % phrases.length;
      setTimeout(typeLoop, 400);
    }
  }
  typeLoop();
}

/* ========== 6. THREE.JS BACKGROUND ========== */
function initThreeBackground() {
  const canvas = document.getElementById("three-bg");
  if (!canvas || typeof THREE === "undefined") return;

  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const particleCount = 120;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 14;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      size: 0.04,
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.6
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);
    camera.position.z = 5;

    function animate() {
      requestAnimationFrame(animate);
      points.rotation.y += 0.0008;
      points.rotation.x += 0.0004;
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  } catch (e) {
    console.warn("Three.js skipped:", e);
  }
}

/* ========== 7. CHAPTER MARKER & REVEAL OBSERVER ========== */
function initChapterObserver() {
  const chapterKanji = document.getElementById("chapter-kanji");
  const chapterLabel = document.getElementById("chapter-label");

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const ch = entry.target.dataset.chapter;
          const kj = entry.target.dataset.kanji;
          const lb = entry.target.dataset.label;
          if (chapterKanji && kj) chapterKanji.textContent = kj;
          if (chapterLabel && ch && lb) chapterLabel.textContent = `${ch} / ${lb}`;
        }
      });
    },
    { threshold: 0.35 }
  );

  document.querySelectorAll("section[data-chapter]").forEach((s) => sectionObserver.observe(s));

  observeReveals();
}

function observeReveals() {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible", "active");
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
}

/* ========== 8. FETCH DATA DARI APPS SCRIPT (SEMUA PROYEK, KARYA, ARTIKEL) ========== */
async function loadAllData() {
  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("GANTI_DENGAN")) {
    renderError("proyek-container", "APPS_SCRIPT_URL & API_TOKEN belum diisi di js/app.js.");
    renderError("karya-container", "APPS_SCRIPT_URL & API_TOKEN belum diisi di js/app.js.");
    renderError("artikel-container", "APPS_SCRIPT_URL & API_TOKEN belum diisi di js/app.js.");
    return;
  }

  try {
    // Mengambil semua data sekaligus (atau fallback ke endpoint terpisah jika struktur Apps Script berbeda)
    const [resProyek, resKarya, resArtikel] = await Promise.all([
      fetch(buildGetUrl("proyek")).then((r) => r.json()).catch(() => []),
      fetch(buildGetUrl("karya")).then((r) => r.json()).catch(() => []),
      fetch(buildGetUrl("artikel")).then((r) => r.json()).catch(() => [])
    ]);

    const proyekList = Array.isArray(resProyek) ? resProyek : (resProyek.data || resProyek.proyek || []);
    const karyaList = Array.isArray(resKarya) ? resKarya : (resKarya.data || resKarya.karya || []);
    const artikelList = Array.isArray(resArtikel) ? resArtikel : (resArtikel.data || resArtikel.artikel || []);

    // Render SEMUA proyek tanpa batasan 5 item
    renderProyek(proyekList);

    // Simpan & Render Karya
    allKarya = karyaList;
    renderKarya(allKarya);

    // Render Artikel
    renderArtikel(artikelList);
  } catch (err) {
    console.error("Gagal memuat data Apps Script:", err);
    renderError("proyek-container", "Gagal terhubung ke database proyek.");
    renderError("karya-container", "Gagal terhubung ke database karya.");
    renderError("artikel-container", "Gagal terhubung ke database artikel.");
  }
}

function renderError(containerId, msg) {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = `<p class="empty-state" style="grid-column:1/-1;text-align:center;opacity:.75;">${escapeHtml(msg)}</p>`;
}

/* --- RENDER SEMUA PROYEK (NO LIMIT 5) --- */
function renderProyek(data) {
  const container = document.getElementById("proyek-container");
  const statProjects = document.getElementById("stat-projects");
  const pagination = document.getElementById("proyek-pagination");

  if (!container) return;
  if (pagination) pagination.style.display = "none";

  if (!Array.isArray(data) || data.length === 0) {
    if (statProjects) statProjects.textContent = "0";
    renderError("proyek-container", "Belum ada proyek yang ditampilkan.");
    return;
  }

  // Update jumlah asli seluruh proyek di Hero
  if (statProjects) statProjects.textContent = String(data.length);

  // Langsung map SEMUA item tanpa .slice(0, 5)
  container.innerHTML = data
    .map((item) => {
      const judul = escapeHtml(item.judul || item.title || "Untitled Project");
      const deskripsi = escapeHtml(item.deskripsi || item.description || "");
      const kategori = escapeHtml(item.kategori || item.category || "Project");
      const gambar = item.gambar || item.image || item.thumbnail || "";
      const link = item.link || item.url || item.demo || "";
      const github = item.github || item.repo || "";

      return `
        <article class="card reveal visible">
          ${gambar ? `<img src="${escapeHtml(gambar)}" alt="${judul}" class="card-img" loading="lazy" style="width:100%;height:190px;object-fit:cover;border-radius:12px 12px 0 0;" />` : ""}
          <div class="card-body" style="padding:1.25rem;">
            <span class="skill-tag" style="display:inline-block;margin-bottom:0.5rem;">${kategori}</span>
            <h3 style="margin:0.25rem 0 0.5rem;">${judul}</h3>
            <p style="font-size:0.9rem;opacity:0.8;line-height:1.6;">${deskripsi}</p>
            <div style="display:flex;gap:0.5rem;margin-top:1rem;flex-wrap:wrap;">
              ${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Demo / Web</a>` : ""}
              ${github ? `<a href="${escapeHtml(github)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Source</a>` : ""}
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  if (window.lucide) lucide.createIcons();
  observeReveals();
}

/* --- RENDER KARYA --- */
function renderKarya(data) {
  const container = document.getElementById("karya-container");
  if (!container) return;

  const filtered =
    currentKaryaFilter === "semua"
      ? data
      : data.filter((item) => String(item.kategori || item.category || "").toLowerCase().includes(currentKaryaFilter));

  if (!filtered || filtered.length === 0) {
    renderError("karya-container", "Belum ada karya pada kategori ini.");
    return;
  }

  container.innerHTML = filtered
    .map((item) => {
      const judul = escapeHtml(item.judul || item.title || "Karya");
      const kategori = escapeHtml(item.kategori || item.category || "Desain");
      const gambar = item.gambar || item.image || item.url || "";
      const deskripsi = escapeHtml(item.deskripsi || item.description || "");

      return `
        <article class="card reveal visible" style="cursor:pointer;" onclick="openDetailModal('${escapeHtml(item.judul || item.title || "Karya")}', '${escapeHtml(gambar)}', '${escapeHtml(item.deskripsi || item.description || "")}')">
          ${gambar ? `<img src="${escapeHtml(gambar)}" alt="${judul}" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:12px 12px 0 0;" />` : ""}
          <div class="card-body" style="padding:1rem 1.25rem;">
            <span class="skill-tag">${kategori}</span>
            <h3 style="margin-top:0.5rem;">${judul}</h3>
            ${deskripsi ? `<p style="font-size:0.85rem;opacity:0.75;margin-top:0.25rem;">${deskripsi}</p>` : ""}
          </div>
        </article>
      `;
    })
    .join("");

  observeReveals();
}

/* --- RENDER ARTIKEL --- */
function renderArtikel(data) {
  const container = document.getElementById("artikel-container");
  const statArticles = document.getElementById("stat-articles");
  if (!container) return;

  if (!Array.isArray(data) || data.length === 0) {
    if (statArticles) statArticles.textContent = "0";
    renderError("artikel-container", "Belum ada artikel yang dipublikasikan.");
    return;
  }

  if (statArticles) statArticles.textContent = String(data.length);

  container.innerHTML = data
    .map((item) => {
      const judul = escapeHtml(item.judul || item.title || "Artikel");
      const ringkasan = escapeHtml(item.ringkasan || item.summary || item.isi || "");
      const tanggal = escapeHtml(item.tanggal || item.date || "");
      const link = item.link || item.url || "";

      return `
        <article class="card reveal visible">
          <div class="card-body" style="padding:1.25rem;">
            ${tanggal ? `<span style="font-size:0.75rem;opacity:0.65;">${tanggal}</span>` : ""}
            <h3 style="margin:0.35rem 0 0.5rem;">${judul}</h3>
            <p style="font-size:0.9rem;opacity:0.8;line-height:1.6;">${ringkasan}</p>
            ${link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="margin-top:1rem;">Baca Selengkapnya</a>` : ""}
          </div>
        </article>
      `;
    })
    .join("");

  observeReveals();
}

/* ========== 9. MODAL DETAIL ========== */
function initModal() {
  const modal = document.getElementById("modal");
  const backdrop = modal?.querySelector(".modal-backdrop");
  const closeBtn = modal?.querySelector(".modal-close");

  const closeModal = () => modal?.classList.remove("active", "open");
  backdrop?.addEventListener("click", closeModal);
  closeBtn?.addEventListener("click", closeModal);
}

window.openDetailModal = function (judul, gambar, deskripsi) {
  const modal = document.getElementById("modal");
  const body = document.getElementById("modal-body");
  if (!modal || !body) return;

  body.innerHTML = `
    ${gambar ? `<img src="${gambar}" alt="${judul}" style="width:100%;max-height:60vh;object-fit:contain;border-radius:12px;margin-bottom:1rem;" />` : ""}
    <h3 style="margin-bottom:0.5rem;">${judul}</h3>
    <p style="opacity:0.85;line-height:1.6;">${deskripsi}</p>
  `;
  modal.classList.add("active", "open");
};

/* ========== 10. FORM KONTAK -> APPS SCRIPT (BOT TELEGRAM) ========== */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const alertBox = document.getElementById("form-alert");
  const submitBtn = document.getElementById("submit-btn");

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nama = document.getElementById("nama")?.value.trim() || "";
    const email = document.getElementById("email")?.value.trim() || "";
    const pesan = document.getElementById("pesan")?.value.trim() || "";

    if (!nama || !email || !pesan) return;

    const showAlert = (type, msg) => {
      if (!alertBox) return;
      alertBox.style.display = "block";
      alertBox.className = `form-alert ${type}`;
      alertBox.textContent = msg;
    };

    if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("GANTI_DENGAN")) {
      showAlert("error", "❌ APPS_SCRIPT_URL dan API_TOKEN belum diatur di js/app.js.");
      return;
    }

    const originalHTML = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Sending...</span>`;
    if (alertBox) alertBox.style.display = "none";

    try {
      // Gunakan Content-Type: text/plain agar TIDAK terkena blokir CORS preflight oleh Google Apps Script
      const response = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "contact",
          token: API_TOKEN,
          nama,
          email,
          pesan
        })
      });

      const textRes = await response.text();
      let result = {};
      try {
        result = JSON.parse(textRes);
      } catch {
        result = { ok: response.ok };
      }

      if (!response.ok || result.ok === false || result.error) {
        throw new Error(result.error || "Gagal meneruskan pesan ke Telegram.");
      }

      showAlert("success", "✅ Pesan berhasil terkirim ke Telegram! Terima kasih sudah menghubungi.");
      form.reset();
    } catch (err) {
      showAlert("error", `❌ Gagal mengirim pesan: ${err.message}`);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalHTML;
      if (window.lucide) lucide.createIcons();
    }
  });
}
