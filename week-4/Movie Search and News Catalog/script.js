const IMG = "https://image.tmdb.org/t/p/w500";
const IMG_SMALL = "https://image.tmdb.org/t/p/w185";
const BACKDROP = "https://image.tmdb.org/t/p/w1280";

const TABS = [
  { id: "popular", label: "Popular", path: "/movie/popular" },
  { id: "now_playing", label: "Now Playing", path: "/movie/now_playing" },
  { id: "top_rated", label: "Top Rated", path: "/movie/top_rated" },
  { id: "upcoming", label: "Upcoming", path: "/movie/upcoming" },
  { id: "trending", label: "Trending", path: "/trending/movie/week" },
];

function setCookie(name, value, days = 365) {
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${days * 24 * 60 * 60}; path=/; samesite=lax`;
}
function getCookie(name) {
  const match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : null;
}
function deleteCookie(name) {
  document.cookie = `${name}=; max-age=0; path=/`;
}

let apiKey = getCookie("cinefind_api_key") || "";
let query = "";
let debounceTimer = null;
let activeTab = "popular";
let showBookmarksOnly = false;
let movies = [];
let page = 1;
let totalPages = 1;
let loading = false;
let bookmarks = JSON.parse(getCookie("cinefind_bookmarks") || "[]");
let requestSeq = 0;
let selectedId = null;

function saveBookmarks() {
  const capped = bookmarks.slice(0, 40);
  setCookie("cinefind_bookmarks", JSON.stringify(capped));
}
function isBookmarked(id) { return bookmarks.some(b => b.id === id); }
function toggleBookmark(movie) {
  if (!movie) return;
  if (isBookmarked(movie.id)) {
    bookmarks = bookmarks.filter(b => b.id !== movie.id);
  } else {
    bookmarks = [{
      id: movie.id, title: movie.title, poster_path: movie.poster_path,
      vote_average: movie.vote_average, release_date: movie.release_date
    }, ...bookmarks];
  }
  saveBookmarks();
}

const keyInput = document.getElementById("keyInput");
const saveKeyBtn = document.getElementById("saveKeyBtn");
const changeKeyBtn = document.getElementById("changeKeyBtn");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const loadMoreBtn = document.getElementById("loadMoreBtn");

saveKeyBtn.addEventListener("click", () => {
  const val = keyInput.value.trim();
  if (!val) return;
  setCookie("cinefind_api_key", val, 3650);
  apiKey = val;
  initApp();
});
changeKeyBtn.addEventListener("click", () => {
  deleteCookie("cinefind_api_key");
  apiKey = "";
  document.getElementById("app").classList.add("hidden");
  document.getElementById("gate").classList.remove("hidden");
});

function initApp() {
  document.getElementById("gate").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  renderSprockets();
  renderTabs();
  fetchMovies({ reset: true });
}

function renderSprockets() {
  const el = document.getElementById("sprockets");
  el.innerHTML = Array.from({ length: 22 }).map(() => "<div></div>").join("");
}

function renderTabs() {
  const el = document.getElementById("tabs");
  if (query) { el.innerHTML = ""; return; }
  el.innerHTML = TABS.map(t => `
    <button class="tab-btn ${!showBookmarksOnly && activeTab === t.id ? "active" : ""}" data-tab="${t.id}">${t.label}</button>
  `).join("") + `<button class="tab-btn ${showBookmarksOnly ? "active" : ""}" id="bookmarksTab">🔖 Saved (${bookmarks.length})</button>`;

  el.querySelectorAll(".tab-btn[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      activeTab = btn.dataset.tab;
      showBookmarksOnly = false;
      renderTabs();
      fetchMovies({ reset: true });
    });
  });
  document.getElementById("bookmarksTab").addEventListener("click", () => {
    showBookmarksOnly = true;
    renderTabs();
    renderGrid();
  });
}

searchInput.addEventListener("input", (e) => {
  query = e.target.value;
  clearSearchBtn.classList.toggle("hidden", !query);
  showBookmarksOnly = false;
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    renderTabs();
    fetchMovies({ reset: true });
  }, 450);
});
clearSearchBtn.addEventListener("click", () => {
  query = "";
  searchInput.value = "";
  clearSearchBtn.classList.add("hidden");
  renderTabs();
  fetchMovies({ reset: true });
});

async function fetchMovies({ reset }) {
  const seq = ++requestSeq;
  const errorBanner = document.getElementById("errorBanner");
  errorBanner.classList.add("hidden");
  loading = true;
  if (reset) renderGrid(true);

  const targetPage = reset ? 1 : page + 1;
  try {
    let url;
    if (query.trim()) {
      url = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(query.trim())}&page=${targetPage}&include_adult=false`;
    } else {
      const tab = TABS.find(t => t.id === activeTab) || TABS[0];
      url = `https://api.themoviedb.org/3${tab.path}?page=${targetPage}`;
    }
    const res = await fetch(url, { headers: { Authorization: `Bearer ${apiKey}`, accept: "application/json" } });
    if (!res.ok) {
      if (res.status === 401) throw new Error("Invalid API key. Check your TMDB token and try again.");
      throw new Error(`TMDB request failed (${res.status})`);
    }
    const data = await res.json();
    if (seq !== requestSeq) return;
    totalPages = data.total_pages || 1;
    page = targetPage;
    movies = reset ? (data.results || []) : [...movies, ...(data.results || [])];
  } catch (e) {
    if (seq !== requestSeq) return;
    errorBanner.textContent = "⚠ " + (e.message || "Something went wrong.");
    errorBanner.classList.remove("hidden");
    if (reset) movies = [];
  } finally {
    if (seq === requestSeq) { loading = false; renderGrid(); }
  }
}

function renderGrid(skeleton) {
  const grid = document.getElementById("grid");
  const emptyState = document.getElementById("emptyState");
  const loadMoreWrap = document.getElementById("loadMoreWrap");
  emptyState.classList.add("hidden");
  loadMoreWrap.classList.add("hidden");

  if (skeleton && loading) {
    grid.innerHTML = Array.from({ length: 10 }).map(() => `<div class="skeleton"></div>`).join("");
    return;
  }

  const list = showBookmarksOnly ? bookmarks : movies;

  if (list.length === 0) {
    grid.innerHTML = "";
    emptyState.textContent = showBookmarksOnly
      ? "No saved movies yet. Tap the bookmark icon on any title to add it here."
      : (query ? `No results found for "${query}."` : "No results found.");
    emptyState.classList.remove("hidden");
    return;
  }

  grid.innerHTML = list.map(m => `
    <div class="card" data-id="${m.id}">
      <div class="poster-wrap">
        ${m.poster_path
          ? `<img src="${IMG}${m.poster_path}" alt="${escapeHtml(m.title)}" loading="lazy" />`
          : `<div class="poster-fallback">🎞️</div>`}
        <button class="bookmark-btn" data-bookmark-id="${m.id}">${isBookmarked(m.id) ? "🔖" : "🏷️"}</button>
        ${typeof m.vote_average === "number" ? `<div class="rating-chip">★ ${m.vote_average ? m.vote_average.toFixed(1) : "–"}</div>` : ""}
      </div>
      <div class="card-body">
        <div class="card-title">${escapeHtml(m.title)}</div>
        <div class="card-year">${(m.release_date || "").slice(0,4) || "TBA"}</div>
      </div>
    </div>
  `).join("");

  grid.querySelectorAll(".card").forEach((card, index) => {
    card.style.setProperty("--delay", `${index * 45}ms`);
    card.classList.add("card-animate");
  });

  grid.querySelectorAll(".card").forEach(card => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-bookmark-id]")) return;
      openModal(Number(card.dataset.id));
    });
  });
  grid.querySelectorAll("[data-bookmark-id]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.bookmarkId);
      const movie = list.find(m => m.id === id);
      toggleBookmark(movie);
      renderTabs();
      renderGrid();
    });
  });

  if (!showBookmarksOnly && page < totalPages) {
    loadMoreWrap.classList.remove("hidden");
  }
}
loadMoreBtn.addEventListener("click", () => fetchMovies({ reset: false }));

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str || "";
  return div.innerHTML;
}

async function openModal(id) {
  selectedId = id;
  const overlay = document.getElementById("modalOverlay");
  const box = document.getElementById("modalBox");
  overlay.classList.remove("hidden");
  box.innerHTML = `<div class="modal-loading"><span class="spin">⏳</span></div>`;

  try {
    const res = await fetch(`https://api.themoviedb.org/3/movie/${id}?append_to_response=credits`, {
      headers: { Authorization: `Bearer ${apiKey}`, accept: "application/json" }
    });
    const detail = await res.json();
    if (selectedId !== id) return;
    renderModal(detail);
  } catch (e) {
    box.innerHTML = `<div class="modal-loading">Couldn't load details.</div>`;
  }
}

function renderModal(detail) {
  const box = document.getElementById("modalBox");
  const pct = Math.round(((detail.vote_average || 0) / 10) * 100);
  const genres = (detail.genres || []).map(g => `<span class="genre-chip">${escapeHtml(g.name)}</span>`).join("");
  const cast = (detail.credits?.cast || []).slice(0, 10).map(c => `
    <div class="cast-item">
      <div class="cast-photo">${c.profile_path ? `<img src="${IMG_SMALL}${c.profile_path}" alt="${escapeHtml(c.name)}" />` : ""}</div>
      <div class="cast-name">${escapeHtml(c.name)}</div>
      <div class="cast-char">${escapeHtml(c.character || "")}</div>
    </div>
  `).join("");

  box.innerHTML = `
    <div class="modal-backdrop-wrap">
      ${detail.backdrop_path ? `<img class="modal-backdrop-img" src="${BACKDROP}${detail.backdrop_path}" alt="" />` : ""}
      <div class="modal-backdrop-fade"></div>
      <button class="modal-close" id="modalCloseBtn">✕</button>
    </div>
    <div class="modal-content" style="margin-top:${detail.backdrop_path ? "-40px" : "24px"}">
      <div class="modal-top">
        ${detail.poster_path ? `<img class="modal-poster" src="${IMG_SMALL}${detail.poster_path}" alt="${escapeHtml(detail.title)}" />` : ""}
        <div style="padding-top:${detail.backdrop_path ? "44px" : "0"}; flex:1;">
          <h2 class="modal-title marquee">${escapeHtml(detail.title)}</h2>
          ${detail.tagline ? `<div class="modal-tagline">${escapeHtml(detail.tagline)}</div>` : ""}
          <div class="modal-meta-row">
            <div class="rating-dial" style="background: conic-gradient(var(--accent) ${pct}%, #2b241c ${pct}%);">
              <div class="rating-dial-inner">${detail.vote_average ? detail.vote_average.toFixed(1) : "–"}</div>
            </div>
            ${detail.release_date ? `<div class="meta-item">📅 ${detail.release_date}</div>` : ""}
            ${detail.runtime ? `<div class="meta-item">⏱ ${Math.floor(detail.runtime/60)}h ${detail.runtime%60}m</div>` : ""}
            <button class="save-btn ${isBookmarked(detail.id) ? "saved" : ""}" id="modalSaveBtn">
              ${isBookmarked(detail.id) ? "🔖 Saved" : "🏷️ Save"}
            </button>
          </div>
        </div>
      </div>
      ${genres ? `<div class="genre-row">${genres}</div>` : ""}
      ${detail.overview ? `<p class="overview">${escapeHtml(detail.overview)}</p>` : ""}
      ${cast ? `<div class="cast-label marquee">Cast</div><div class="cast-row">${cast}</div>` : ""}
    </div>
  `;

  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("modalSaveBtn").addEventListener("click", () => {
    toggleBookmark(detail);
    renderTabs();
    renderModal(detail);
    renderGrid();
  });
}

function closeModal() {
  selectedId = null;
  document.getElementById("modalOverlay").classList.add("hidden");
}
document.getElementById("modalOverlay").addEventListener("click", (e) => {
  if (e.target.id === "modalOverlay") closeModal();
});

if (apiKey) initApp();
