const STORAGE_KEY = "fs_state_v1";
const BUNDLE_CACHE_KEY = "fs_bundle_cache_v1";

const DEFAULT_STATE = {
  lang: null,
  theme: null,
  filter: "all",
  discussed: [],
  favorites: [],
  notes: {},
};

let bundle = null;
let state = loadState();
let currentId = null;
let deferredPrompt = null;

const el = (id) => document.getElementById(id);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_STATE, ...JSON.parse(raw) } : { ...DEFAULT_STATE };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function detectInitialLang() {
  const nav = (navigator.language || "en").slice(0, 2).toLowerCase();
  return ["en", "de", "vi"].includes(nav) ? nav : "en";
}

function detectInitialTheme() {
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function t(key, vars = {}) {
  const dict = bundle?.i18n?.[state.lang] || bundle?.i18n?.en || {};
  let text = dict[key] || key;
  for (const [k, v] of Object.entries(vars)) {
    text = text.replace(`{${k}}`, String(v));
  }
  return text;
}

function applyTheme() {
  const theme = state.theme || detectInitialTheme();
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  el("themeIcon").textContent = theme === "dark" ? "☀️" : "🌙";
}

function applyLangButtons() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === state.lang);
  });
}

function updateOnlineStatus() {
  const badge = el("syncStatus");
  if (!bundle) return;
  if (navigator.onLine) {
    badge.textContent = `${t("syncedStatus")} · v${bundle.version.slice(0, 6)}`;
    badge.classList.add("online");
  } else {
    badge.textContent = t("offlineMode");
    badge.classList.remove("online");
  }
}

function renderStaticLabels() {
  el("appTitle").textContent = t("appTitle");
  el("appSubtitle").textContent = t("appSubtitle");
  el("searchInput").placeholder = t("searchPlaceholder");
  el("emptyState").textContent = t("emptyState");
  el("backBtn").textContent = `← ${t("backToList")}`;
  el("scriptureLabel").textContent = t("scriptureLabel");
  el("commentsLabel").textContent = t("commentsLabel");
  el("questionsLabel").textContent = t("questionsLabel");
  el("notesLabel").textContent = t("notesLabel");
  el("notesInput").placeholder = t("notesPlaceholder");
  el("prevBtn").textContent = `← ${t("previous")}`;
  el("nextBtn").textContent = `${t("next")} →`;
  el("installBtn").textContent = t("installApp");
  el("syncDialogTitle").textContent = t("syncMenu");
  el("exportBtn").textContent = t("exportSync");
  el("importBtn").textContent = t("importSync");

  const filterKeys = {
    all: "filterAll",
    pending: "filterPending",
    done: "filterDone",
    favorites: "filterFavorites",
  };
  document.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.textContent = t(filterKeys[btn.dataset.filter]);
    btn.classList.toggle("active", btn.dataset.filter === state.filter);
  });

  updateOnlineStatus();
}

function getFilteredScriptures() {
  const q = el("searchInput").value.trim().toLowerCase();
  return (bundle?.scriptures || []).filter((item) => {
    const isDone = state.discussed.includes(item.id);
    const isFav = state.favorites.includes(item.id);
    if (state.filter === "pending" && isDone) return false;
    if (state.filter === "done" && !isDone) return false;
    if (state.filter === "favorites" && !isFav) return false;
    if (!q) return true;
    const loc = item.translations[state.lang] || item.translations.en;
    const hay = [
      loc.reference,
      loc.title,
      loc.scriptureText,
      item.theme,
      ...loc.comments,
      ...loc.questions,
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });
}

function renderList() {
  const list = el("cardList");
  list.innerHTML = "";
  const total = bundle?.scriptures?.length || 0;
  const doneCount = state.discussed.length;
  el("progressText").textContent = t("progressCount", { done: doneCount, total });

  const items = getFilteredScriptures();
  el("emptyState").classList.toggle("hidden", items.length > 0);

  for (const item of items) {
    const loc = item.translations[state.lang] || item.translations.en;
    const isDone = state.discussed.includes(item.id);
    const isFav = state.favorites.includes(item.id);

    const card = document.createElement("button");
    card.type = "button";
    card.className = "scripture-card";
    card.addEventListener("click", () => openDetail(item.id));

    const top = document.createElement("div");
    top.className = "card-top";
    const ref = document.createElement("span");
    ref.className = "card-ref";
    ref.textContent = `${item.order}. ${loc.reference}`;

    const badges = document.createElement("span");
    badges.className = "card-badges";
    if (isFav) {
      const star = document.createElement("span");
      star.textContent = "★";
      star.setAttribute("aria-label", t("savedFavorite"));
      badges.appendChild(star);
    }
    if (isDone) {
      const done = document.createElement("span");
      done.className = "badge-done";
      done.textContent = `✓ ${t("markedDiscussed")}`;
      badges.appendChild(done);
    }
    top.append(ref, badges);

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = loc.title;

    const preview = document.createElement("p");
    preview.className = "card-preview";
    preview.textContent = loc.scriptureText;

    card.append(top, title, preview);
    list.appendChild(card);
  }
}

function openDetail(id, pushHash = true) {
  const items = bundle?.scriptures || [];
  const idx = items.findIndex((s) => s.id === id);
  if (idx === -1) return;

  currentId = id;
  if (pushHash) {
    window.location.hash = `#/${id}`;
  }

  const item = items[idx];
  const loc = item.translations[state.lang] || item.translations.en;

  el("detailTheme").textContent = item.theme;
  el("detailOrder").textContent = `${item.order} / ${items.length}`;
  el("detailTitle").textContent = loc.title;
  el("detailRef").textContent = loc.reference;
  el("detailScripture").textContent = loc.scriptureText;

  const commentsEl = el("detailComments");
  commentsEl.innerHTML = "";
  for (const c of loc.comments) {
    const p = document.createElement("p");
    p.textContent = c;
    commentsEl.appendChild(p);
  }

  const qEl = el("detailQuestions");
  qEl.innerHTML = "";
  for (const q of loc.questions) {
    const li = document.createElement("li");
    li.textContent = q;
    qEl.appendChild(li);
  }

  const isDone = state.discussed.includes(id);
  const doneBtn = el("doneBtn");
  doneBtn.textContent = isDone ? `✓ ${t("markedDiscussed")}` : t("markDiscussed");
  doneBtn.classList.toggle("is-done", isDone);

  const isFav = state.favorites.includes(id);
  el("favBtn").textContent = isFav ? `★ ${t("savedFavorite")}` : `☆ ${t("saveFavorite")}`;

  el("notesInput").value = state.notes[id] || "";
  el("prevBtn").disabled = idx === 0;
  el("nextBtn").disabled = idx === items.length - 1;
  el("prevBtn").onclick = () => idx > 0 && openDetail(items[idx - 1].id);
  el("nextBtn").onclick = () => idx < items.length - 1 && openDetail(items[idx + 1].id);

  el("listView").classList.add("hidden");
  el("detailView").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showList() {
  currentId = null;
  if (window.location.hash) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
  el("detailView").classList.add("hidden");
  el("listView").classList.remove("hidden");
  renderList();
}

async function loadBundle() {
  // Load cached bundle immediately if available for instant offline render
  try {
    const cached = localStorage.getItem(BUNDLE_CACHE_KEY);
    if (cached) {
      bundle = JSON.parse(cached);
    }
  } catch {
    bundle = null;
  }

  try {
    const res = await fetch("./data/bundle.json", { cache: "no-cache" });
    if (res.ok) {
      const fresh = await res.json();
      const changed = bundle && bundle.version !== fresh.version;
      bundle = fresh;
      localStorage.setItem(BUNDLE_CACHE_KEY, JSON.stringify(fresh));
      if (changed) {
        el("reloadBtn").textContent = t("updateAvailable");
        el("updateBanner").classList.remove("hidden");
      }
    }
  } catch {
    // Offline: rely on cached bundle
  }
}

function bindEvents() {
  el("brandBtn").addEventListener("click", showList);
  el("backBtn").addEventListener("click", showList);

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      saveState();
      applyLangButtons();
      renderStaticLabels();
      if (currentId) openDetail(currentId, false);
      else renderList();
    });
  });

  el("themeToggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  el("searchInput").addEventListener("input", renderList);

  document.querySelectorAll(".filter-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.filter = btn.dataset.filter;
      saveState();
      renderStaticLabels();
      renderList();
    });
  });

  el("doneBtn").addEventListener("click", () => {
    if (!currentId) return;
    const i = state.discussed.indexOf(currentId);
    if (i >= 0) state.discussed.splice(i, 1);
    else state.discussed.push(currentId);
    saveState();
    openDetail(currentId, false);
  });

  el("favBtn").addEventListener("click", () => {
    if (!currentId) return;
    const i = state.favorites.indexOf(currentId);
    if (i >= 0) state.favorites.splice(i, 1);
    else state.favorites.push(currentId);
    saveState();
    openDetail(currentId, false);
  });

  el("notesInput").addEventListener("input", (e) => {
    if (!currentId) return;
    const val = e.target.value;
    if (val.trim()) state.notes[currentId] = val;
    else delete state.notes[currentId];
    saveState();
  });

  el("syncBtn").addEventListener("click", () => {
    el("syncMeta").textContent = bundle
      ? `Bundle v${bundle.version} · ${bundle.generatedAt}`
      : "";
    el("syncFeedback").textContent = "";
    el("syncText").value = JSON.stringify(state);
    el("syncDialog").showModal();
  });

  el("closeSyncBtn").addEventListener("click", () => el("syncDialog").close());

  el("exportBtn").addEventListener("click", async () => {
    const data = JSON.stringify(state);
    el("syncText").value = data;
    try {
      await navigator.clipboard.writeText(data);
      el("syncFeedback").textContent = "✓ Copied";
    } catch {
      el("syncFeedback").textContent = "✓ Ready to copy";
    }
  });

  el("importBtn").addEventListener("click", () => {
    try {
      const parsed = JSON.parse(el("syncText").value);
      if (!parsed || typeof parsed !== "object") throw new Error("Invalid");
      state = { ...DEFAULT_STATE, ...parsed };
      saveState();
      applyTheme();
      applyLangButtons();
      renderStaticLabels();
      if (currentId) openDetail(currentId, false);
      else renderList();
      el("syncFeedback").textContent = t("importSuccess");
    } catch {
      el("syncFeedback").textContent = t("importError");
    }
  });

  el("reloadBtn").addEventListener("click", () => window.location.reload());

  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  window.addEventListener("hashchange", () => {
    const hashId = window.location.hash.replace(/^#\/?/, "");
    if (hashId) openDetail(hashId, false);
    else showList();
  });

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    el("installBar").classList.remove("hidden");
  });

  el("installBtn").addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    el("installBar").classList.add("hidden");
  });
}

async function registerSW() {
  if ("serviceWorker" in navigator) {
    try {
      await navigator.serviceWorker.register("./sw.js", { scope: "./" });
    } catch {
      // Ignore registration failure in restricted environments
    }
  }
}

async function init() {
  state.lang = state.lang || detectInitialLang();
  state.theme = state.theme || detectInitialTheme();
  saveState();
  applyTheme();
  applyLangButtons();
  bindEvents();
  await loadBundle();
  renderStaticLabels();

  const hashId = window.location.hash.replace(/^#\/?/, "");
  if (hashId) openDetail(hashId, false);
  else renderList();

  registerSW();
}

init();
