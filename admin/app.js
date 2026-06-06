/* ============================================================
 * SEM Override — prosty panel administracyjny
 * Role: super_admin (pełne uprawnienia) oraz seo (edycja overrideów)
 * Dane przechowywane lokalnie w localStorage (wersja demo).
 * ============================================================ */

(function () {
  "use strict";

  // --- Konfiguracja ról (DEMO — w produkcji uwierzytelnianie po stronie serwera) ---
  const ROLES = {
    super_admin: { label: "Super Admin", password: "admin" },
    seo: { label: "SEO", password: "seo" },
  };

  const STORAGE_KEY = "sem_overrides_v1";
  const SESSION_KEY = "sem_session_role";

  // --- Stan ---
  let entries = [];
  let selectedId = null;
  let currentRole = null;

  // --- Skróty DOM ---
  const $ = (sel) => document.querySelector(sel);
  const loginView = $("#login-view");
  const appView = $("#app-view");
  const listEl = $("#entry-list");
  const formEl = $("#entry-form");
  const emptyState = $("#empty-state");

  /* ---------------- Persystencja ---------------- */
  function load() {
    try {
      entries = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      entries = [];
    }
    if (entries.length === 0) seed();
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  function seed() {
    entries = [
      {
        id: uid(),
        path: "/",
        enabled: true,
        title: "Strona główna — Twoja firma",
        description: "Witamy na stronie głównej. Poznaj naszą ofertę.",
        keywords: "firma, oferta, usługi",
        canonical: "https://example.com/",
        robots: "index,follow",
        priority: "1.0",
        ogTitle: "Twoja firma",
        ogDescription: "Poznaj naszą ofertę.",
        ogImage: "",
        updatedAt: Date.now(),
        updatedBy: "system",
      },
    ];
    save();
  }

  function uid() {
    return "sem_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
  }

  /* ---------------- Uwierzytelnianie (demo) ---------------- */
  function tryRestoreSession() {
    const role = sessionStorage.getItem(SESSION_KEY);
    if (role && ROLES[role]) {
      enterApp(role);
    }
  }

  function login(role, password) {
    const cfg = ROLES[role];
    if (!cfg || password !== cfg.password) return false;
    sessionStorage.setItem(SESSION_KEY, role);
    enterApp(role);
    return true;
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    currentRole = null;
    selectedId = null;
    appView.hidden = true;
    loginView.hidden = false;
    $("#password").value = "";
  }

  function enterApp(role) {
    currentRole = role;
    document.body.dataset.role = role;
    loginView.hidden = true;
    appView.hidden = false;

    const badge = $("#role-badge");
    badge.textContent = ROLES[role].label;
    badge.className = "badge " + role;

    load();
    renderList();
    showEmpty();
  }

  /* ---------------- Lista ---------------- */
  function renderList() {
    const q = $("#search").value.trim().toLowerCase();
    const filtered = entries.filter(
      (e) =>
        !q ||
        e.path.toLowerCase().includes(q) ||
        (e.title || "").toLowerCase().includes(q)
    );

    listEl.innerHTML = "";
    if (filtered.length === 0) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = q ? "Brak wyników." : "Brak wpisów.";
      listEl.appendChild(li);
      return;
    }

    filtered
      .sort((a, b) => a.path.localeCompare(b.path))
      .forEach((e) => {
        const li = document.createElement("li");
        li.dataset.id = e.id;
        if (e.id === selectedId) li.classList.add("active");
        li.innerHTML = `
          <div class="e-path">${escapeHtml(e.path)}</div>
          <div class="e-title">${escapeHtml(e.title || "—")}</div>
          <div class="e-flags">
            <span class="dot ${e.enabled ? "on" : "off"}" title="${e.enabled ? "Aktywny" : "Nieaktywny"}"></span>
            <span class="e-title">${escapeHtml(e.robots || "")}</span>
          </div>`;
        li.addEventListener("click", () => selectEntry(e.id));
        listEl.appendChild(li);
      });
  }

  /* ---------------- Edytor ---------------- */
  function showEmpty() {
    formEl.hidden = true;
    emptyState.hidden = false;
  }

  function selectEntry(id) {
    const e = entries.find((x) => x.id === id);
    if (!e) return;
    selectedId = id;
    emptyState.hidden = true;
    formEl.hidden = false;

    $("#form-title").textContent = "Edycja: " + e.path;
    $("#f-path").value = e.path || "";
    $("#f-enabled").checked = !!e.enabled;
    $("#f-title").value = e.title || "";
    $("#f-description").value = e.description || "";
    $("#f-keywords").value = e.keywords || "";
    $("#f-canonical").value = e.canonical || "";
    $("#f-robots").value = e.robots || "index,follow";
    $("#f-priority").value = e.priority || "";
    $("#f-og-title").value = e.ogTitle || "";
    $("#f-og-description").value = e.ogDescription || "";
    $("#f-og-image").value = e.ogImage || "";

    const when = e.updatedAt ? new Date(e.updatedAt).toLocaleString("pl-PL") : "—";
    $("#meta-updated").textContent = `Ostatnia zmiana: ${when} • ${e.updatedBy || "—"}`;

    updateCounters();
    renderList();
  }

  function newEntry() {
    const e = {
      id: uid(),
      path: "",
      enabled: false,
      title: "",
      description: "",
      keywords: "",
      canonical: "",
      robots: "index,follow",
      priority: "",
      ogTitle: "",
      ogDescription: "",
      ogImage: "",
      updatedAt: null,
      updatedBy: null,
      _isNew: true,
    };
    entries.push(e);
    selectEntry(e.id);
    $("#f-path").focus();
  }

  function saveForm(ev) {
    ev.preventDefault();
    const e = entries.find((x) => x.id === selectedId);
    if (!e) return;

    const path = $("#f-path").value.trim();
    if (!path) {
      $("#f-path").focus();
      return;
    }

    // Walidacja unikalności ścieżki
    const dup = entries.find((x) => x.id !== e.id && x.path.trim() === path);
    if (dup) {
      alert("Wpis dla ścieżki „" + path + "” już istnieje.");
      return;
    }

    e.path = path;
    e.enabled = $("#f-enabled").checked;
    e.title = $("#f-title").value.trim();
    e.description = $("#f-description").value.trim();
    e.keywords = $("#f-keywords").value.trim();
    e.canonical = $("#f-canonical").value.trim();
    e.robots = $("#f-robots").value;
    e.priority = $("#f-priority").value.trim();
    e.ogTitle = $("#f-og-title").value.trim();
    e.ogDescription = $("#f-og-description").value.trim();
    e.ogImage = $("#f-og-image").value.trim();
    e.updatedAt = Date.now();
    e.updatedBy = ROLES[currentRole].label;
    delete e._isNew;

    save();
    renderList();
    selectEntry(e.id);
    flashSaved();
  }

  function deleteEntry() {
    if (currentRole !== "super_admin") return; // tylko super admin
    const e = entries.find((x) => x.id === selectedId);
    if (!e) return;
    if (!confirm("Usunąć wpis „" + e.path + "”? Tej operacji nie można cofnąć.")) return;
    entries = entries.filter((x) => x.id !== e.id);
    save();
    selectedId = null;
    renderList();
    showEmpty();
  }

  function flashSaved() {
    const el = $("#save-status");
    el.hidden = false;
    setTimeout(() => (el.hidden = true), 1800);
  }

  /* ---------------- Liczniki znaków ---------------- */
  function updateCounters() {
    document.querySelectorAll(".counter").forEach((c) => {
      const target = $("#" + c.dataset.for);
      if (!target) return;
      const len = target.value.length;
      const max = target.getAttribute("maxlength");
      c.textContent = max ? `${len} / ${max}` : `${len}`;
      const recommended = target.id === "f-title" ? 60 : 160;
      c.classList.toggle("over", len > recommended);
    });
  }

  /* ---------------- Import / Eksport ---------------- */
  function exportJson() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sem-overrides.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data)) throw new Error("Oczekiwano tablicy wpisów.");
        data.forEach((d) => {
          if (!d.id) d.id = uid();
        });
        entries = data;
        save();
        selectedId = null;
        renderList();
        showEmpty();
        alert("Zaimportowano " + data.length + " wpisów.");
      } catch (err) {
        alert("Błąd importu: " + err.message);
      }
    };
    reader.readAsText(file);
  }

  /* ---------------- Pomocnicze ---------------- */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  /* ---------------- Zdarzenia ---------------- */
  $("#login-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const role = $("#role").value;
    const pwd = $("#password").value;
    const err = $("#login-error");
    if (!login(role, pwd)) {
      err.textContent = "Nieprawidłowe hasło dla wybranej roli.";
      err.hidden = false;
    } else {
      err.hidden = true;
    }
  });

  $("#logout-btn").addEventListener("click", logout);
  $("#search").addEventListener("input", renderList);
  $("#new-btn").addEventListener("click", newEntry);
  $("#entry-form").addEventListener("submit", saveForm);
  $("#delete-btn").addEventListener("click", deleteEntry);
  $("#export-btn").addEventListener("click", exportJson);
  $("#import-btn").addEventListener("click", () => $("#import-file").click());
  $("#import-file").addEventListener("change", (ev) => {
    if (ev.target.files[0]) importJson(ev.target.files[0]);
    ev.target.value = "";
  });

  ["f-title", "f-description"].forEach((id) =>
    $("#" + id).addEventListener("input", updateCounters)
  );

  // Start
  tryRestoreSession();
})();
