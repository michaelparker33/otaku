(() => {
  "use strict";
  const paths = {
    home: "M3 11 12 3l9 8M5 9.5V21h5v-6h4v6h5V9.5",
    book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14",
    play: "M5 5q0-2 2-1l13 7q2 1 0 2L7 20q-2 1-2-1Z",
    save: "M5 4q0-1 1-1h12q1 0 1 1v17l-7-4-7 4Z",
    history: "M3 11a9 9 0 1 1 2 7M3 5v6h6m3-5v6l4 2",
    download: "M4 15v4q0 2 2 2h12q2 0 2-2v-4M12 3v12m-5-5 5 5 5-5",
    calendar: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 15h1m5 0h1",
    search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5",
    sort: "M3 6h11M3 12h8M3 18h5M18 5v14l-3-3m3 3 3-3",
    filter: "M2 7h4m4 0h12M2 17h12m4 0h4M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m8 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    tune: "M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-4 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
    grid: "M4 3h6v7H3V3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z",
    list: "M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13",
    left: "m14 5-7 7 7 7",
    right: "m10 5 7 7-7 7",
    x: "m5 5 14 14M5 19 19 5",
    width: "M2 5v14M22 5v14M5 12h14M8 9l-3 3 3 3m8-6 3 3-3 3"
  };
  function icons(root) {
    for (const slot of root.querySelectorAll("[data-icon]")) {
      const d = paths[slot.dataset.icon];
      d && (slot.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`);
    }
  }
  icons(document);
  const $ = (id) => document.getElementById(id), strip = document.querySelector(".ticker-track");
  if (strip) {
    const words = [...strip.children];
    for (let copy = 0; copy < 3; copy++) strip.append(...words.map((word) => word.cloneNode(!0)));
  }
  function spine() {
    const now = /* @__PURE__ */ new Date(), day = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    day.setUTCDate(day.getUTCDate() + 4 - (day.getUTCDay() || 7));
    const week = Math.ceil(((day - Date.UTC(day.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7), line = "OTAKU weekly / " + (api.kind || "manga") + " edition / issue " + week + " / " + now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return line + " /// " + line;
  }
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";"), num = (value) => Number(value).toLocaleString("en-US"), notice = document.createElement("div");
  notice.id = "feedback", notice.setAttribute("role", "status"), document.body.append(notice);
  let noticeTimer;
  function toast(message) {
    notice.textContent = message, notice.classList.remove("show"), notice.offsetWidth, notice.classList.add("show"), clearTimeout(noticeTimer), noticeTimer = setTimeout(() => notice.textContent = "", 2400);
  }
  const store = {
    get(key, fallback = {}) {
      try {
        return JSON.parse(clubProfile.getItem(key)) ?? fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        return clubProfile.setItem(key, typeof value == "string" ? value : JSON.stringify(value)), !0;
      } catch {
        return toast("Storage unavailable. Changes last in this tab only."), !1;
      }
    },
    text(key, fallback = "") {
      try {
        return clubProfile.getItem(key) ?? fallback;
      } catch {
        return fallback;
      }
    }
  };
  function ago(time) {
    const s = Math.max(0, (Date.now() - time) / 1e3);
    return s < 90 ? "Just now" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " hr ago" : s < 86400 * 2 ? "Yesterday" : s < 86400 * 30 ? Math.round(s / 86400) + " days ago" : new Date(time).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  document.addEventListener("load", (e) => {
    e.target.tagName === "IMG" && e.target.classList.add("ok");
  }, !0), document.addEventListener("error", (e) => {
    const img = e.target;
    if (img.tagName !== "IMG" || img.closest("#paper")) return;
    const next = img.dataset.fallback;
    if (next) {
      img.dataset.fallback = "", img.src = next;
      return;
    }
    const cover = img.closest(".cover");
    cover ? (cover.classList.add("noimage"), img.remove()) : img.hidden = !0;
  }, !0);
  function size(name) {
    const text = String(name), word = Math.max(...text.split(/[\s\-–:]+/).map((w) => w.length));
    return word <= 6 && text.length <= 13 ? 1 : word <= 8 && text.length <= 22 ? 2 : word <= 11 && text.length <= 36 ? 3 : word <= 16 && text.length <= 60 ? 4 : 5;
  }
  const image = (src, fallback) => src ? `<img src="${esc(src)}" ${fallback ? `data-fallback="${esc(fallback)}"` : ""} alt="" decoding="async">` : "", meter = (p) => p > 0 ? `<span class="meter"><i style="width:${Math.round(Math.min(1, p) * 100)}%"></i></span>` : "";
  function card({ id, href, name, cover, meta, rank, progress, listed, index = 0 }) {
    return `<div class="card" style="--i:${index % 12}"><a class="pick" href="${esc(href)}" aria-label="${esc(name)}">
      <span class="cover ${cover ? "" : "noimage"}" data-name="${esc(name)}">${cover ? `<img src="${esc(cover)}" alt="" loading="lazy" decoding="async">` : ""}</span>
      ${rank ? `<b class="rank">${rank}</b>` : ""}${meter(progress)}<strong>${esc(name)}</strong><small>${esc(meta)}</small></a>${saveButton(id, name, listed)}</div>`;
  }
  function saveButton(id, name, listed) {
    return `<button class="save ${listed ? "yes" : ""}" data-save="${esc(id)}" aria-pressed="${!!listed}" aria-label="${listed ? "Remove" : "Save"} ${esc(name)}"></button>`;
  }
  function splash(d) {
    const n = d.numeral;
    return `<div class="hero-panel"><div class="hero-art ${d.blow ? "blow" : ""}">${image(d.art, d.artFallback)}</div></div>
      ${d.cover ? `<${d.href ? 'a href="' + esc(d.href) + '"' : "span"} class="cover ${d.feature ? "feature-cover" : "hero-cover"}" aria-hidden="true" tabindex="-1">${image(d.cover)}</${d.href ? "a" : "span"}>` : ""}
      <div class="hero-lines" aria-hidden="true"></div><div class="hero-dots" aria-hidden="true"></div>
      <b class="hero-sfx" lang="ja" aria-hidden="true">${d.sfx || "\u30B4\u30B4\u30B4"}</b>
      <i class="hero-spine" aria-hidden="true" data-raw><span>${esc(spine())}</span></i>
      ${d.feature ? "" : '<i class="hero-cue" aria-hidden="true">Scroll</i>'}
      <div class="hero-info">
        <span class="tag">${esc(d.kicker)}</span>
        <h1 class="lettering slam" data-raw data-len="${size(d.name)}">${d.href ? `<a href="${esc(d.href)}">${esc(d.name)}</a>` : esc(d.name)}</h1>
        ${d.tags?.length ? `<div class="tags">${d.tags.map((t) => "<span>" + esc(t) + "</span>").join("")}</div>` : ""}
        ${d.meta ? `<p class="hero-meta">${esc(d.meta)}</p>` : ""}
        ${d.stats?.length ? `<dl class="stats">${d.stats.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>` : ""}
        ${n ? `<div class="numeral"><small>${esc(n.label)}</small><b data-count="${esc(n.value)}">${esc(n.value)}</b>${n.of ? `<span>${esc(n.of)}</span>` : ""}</div>` : ""}
        ${d.progress != null ? `<span class="ruler" data-fill="${Math.max(0, Math.min(1, d.progress)).toFixed(3)}"><i></i></span>` : ""}
        ${d.sub ? `<p class="hero-sub">${esc(d.sub)}</p>` : ""}
        <div class="hero-actions">
          ${d.cta ? `<a class="burst" href="${esc(d.cta.href)}"><small>${esc(d.cta.small)}</small><b>${esc(d.cta.big)}</b></a>` : ""}
          ${(d.links || []).map((l) => `<a class="btn line" href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}
          ${d.extra || ""}
        </div>
      </div>`;
  }
  function fit(scope) {
    const h = scope.querySelector(".lettering[data-len]");
    if (h)
      for (let n = Number(h.dataset.len); n < 5 && h.offsetHeight > parseFloat(getComputedStyle(h).lineHeight) * 3 + 8; n++) h.dataset.len = n + 1;
  }
  const listing = document.querySelector(".listing"), state = { view: "browse", searching: !1 };
  function sync() {
    if (!listing) return;
    const home = state.view === "browse" && !state.searching, personal = state.view === "saved" || state.view === "recent";
    for (const id of ["hero", "also", "chart", "for-you"]) $(id).hidden = !home || !$(id).dataset.filled && id !== "hero";
    $("pagehead").hidden = home, $("board").hidden = !personal, $("results").hidden = personal;
  }
  function hero(d) {
    const el = $("hero");
    el.classList.remove("mast"), el.innerHTML = splash(d), el.dataset.filled = "1", sync(), fit(el), api.fx.enter(el);
  }
  function also(title, items) {
    const el = $("also");
    items.length ? (el.innerHTML = `<h2 class="label">${esc(title)}</h2><div class="tickets">${items.map(ticket).join("")}</div>`, el.dataset.filled = "1") : (el.replaceChildren(), delete el.dataset.filled), sync(), api.fx.reveal(el);
  }
  function ticket(x, i = 0) {
    return `<a class="ticket" href="${esc(x.href)}" style="--i:${i}"><span class="cover" data-name="${esc(x.name)}">${image(x.cover)}</span>
      <span class="ticket-copy"><strong data-raw>${esc(x.name)}</strong><small>${esc(x.line)}</small>${meter(x.progress)}</span></a>`;
  }
  function chart({ kicker, title, items }) {
    const el = $("chart");
    if (!items.length)
      return el.replaceChildren(), delete el.dataset.filled, sync();
    el.innerHTML = `<b class="ghost" aria-hidden="true"><span>${esc(title)}</span><span>${esc(title)}</span><span>${esc(title)}</span></b>
      <div class="chart-head"><div><span class="tag hot">${esc(kicker)}</span><h2 class="lettering mid">${esc(title)}</h2></div>
      <div class="chart-nav"><button class="chip icon" data-scroll="-1" aria-label="Scroll back"><i data-icon="left"></i></button><button class="chip icon" data-scroll="1" aria-label="Scroll forward"><i data-icon="right"></i></button></div></div>
      <ol class="chart-row">${items.map((x, i) => `<li style="--i:${i}"><a href="${esc(x.href)}" aria-label="${i + 1}. ${esc(x.name)}"><b class="rank-num" aria-hidden="true">${i + 1}</b>
        <span class="cover" data-name="${esc(x.name)}">${image(x.cover)}</span><strong data-raw>${esc(x.name)}</strong><small>${esc(x.meta)}</small></a></li>`).join("")}</ol>`, el.dataset.filled = "1", icons(el);
    const row = el.querySelector(".chart-row");
    el.querySelector(".chart-nav").onclick = (e) => {
      const b = e.target.closest("[data-scroll]");
      b && b.getAttribute("aria-disabled") !== "true" && row.scrollBy({ left: b.dataset.scroll * row.clientWidth * 0.8, behavior: api.fx.calm() ? "auto" : "smooth" });
    }, sync(), api.fx.reveal(el);
  }
  function pagehead({ kicker, title, stats = [] }) {
    $("pagekick").textContent = kicker, $("pagename").textContent = title, $("pagename").dataset.len = Math.max(2, size(title)), $("pagestats").innerHTML = stats.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("");
  }
  function board({ tabs, active, rows, empty, options }) {
    const el = $("board");
    el.querySelector(".board-rows") || (el.innerHTML = '<div class="board-tabs" role="group" aria-label="Status"></div><div class="board-rows"></div>');
    const strip2 = el.querySelector(".board-tabs"), list = el.querySelector(".board-rows"), held = el.contains(document.activeElement) ? document.activeElement : null, again = held && ["tab", "status"].map((k) => held.dataset[k] != null && "[data-" + k + '="' + CSS.escape(held.dataset[k]) + '"]').find(Boolean), gone = held?.dataset.remove != null ? [...list.querySelectorAll("[data-remove]")].indexOf(held) : -1;
    if (strip2.hidden = !tabs, strip2.innerHTML = (tabs || []).map((t) => `<button class="chip ${t.id === active ? "on" : ""}" data-tab="${esc(t.id)}" aria-pressed="${t.id === active}">${esc(t.label)} <b>${t.count}</b></button>`).join(""), list.innerHTML = rows.map((x, i) => `<article class="row" style="--i:${i % 12}">
        <a class="cover" href="${esc(x.href)}" tabindex="-1" aria-hidden="true" data-name="${esc(x.name)}">${image(x.cover)}</a>
        <div class="row-copy"><a class="row-name" href="${esc(x.href)}"><strong data-raw>${esc(x.name)}</strong></a><small>${esc(x.line)}</small>
          ${x.progress != null ? `<span class="ruler" style="--p:${Math.max(0, Math.min(1, x.progress)).toFixed(3)}"><i></i></span>` : ""}</div>
        ${options ? `<label class="chip sort"><select data-status="${esc(x.id)}" aria-label="Status of ${esc(x.name)}">${x.status ? "" : '<option value="">+ My list</option>'}${options.map(([value, label]) => `<option value="${value}" ${value === x.status ? "selected" : ""}>${esc(label)}</option>`).join("")}</select></label>` : "<span></span>"}
        <a class="btn" href="${esc(x.go)}">${esc(x.action)}</a>
        <button class="chip icon" data-remove="${esc(x.id)}" aria-label="Remove ${esc(x.name)}"><i data-icon="x"></i></button>
      </article>`).join("") || `<p class="empty">${esc(empty)}</p>`, icons(list), api.fx.tabs(strip2, tabs, active), api.fx.reveal(list), held && !held.isConnected) {
      const left = list.querySelectorAll("[data-remove]"), next = again && el.querySelector(again) || gone >= 0 && left[Math.min(gone, left.length - 1)] || list.querySelector(".row-name");
      next && !next.closest("[hidden]") ? next.focus({ preventScroll: !0 }) : (list.tabIndex = -1, list.focus({ preventScroll: !0 }));
    }
  }
  function pick(x) {
    const el = $("pick");
    el.innerHTML = `<span class="cover" data-name="${esc(x.name)}">${image(x.cover)}</span><div><small>The cat picked</small>
      <strong data-raw>${esc(x.name)}</strong><small>${esc(x.meta)}</small><a class="btn" href="${esc(x.href)}">Open \u2192</a></div>`, el.hidden = !1;
  }
  const statuses = {
    manga: [["reading", "Reading"], ["plan", "Plan to read"], ["hold", "On hold"], ["done", "Completed"], ["dropped", "Dropped"]],
    anime: [["reading", "Watching"], ["plan", "Plan to watch"], ["hold", "On hold"], ["done", "Completed"], ["dropped", "Dropped"]]
  }, api = window.otakuUI = {
    icons,
    esc,
    num,
    ago,
    toast,
    store,
    size,
    fit,
    image,
    meter,
    card,
    saveButton,
    splash,
    hero,
    also,
    ticket,
    chart,
    pagehead,
    board,
    pick,
    statuses,
    // Motion hooks. shelf.js replaces these when the effects engine is present.
    fx: { calm: () => !0, enter(el) {
      for (const r of el.querySelectorAll(".ruler[data-fill]")) r.style.setProperty("--p", r.dataset.fill);
    }, reveal() {
    }, impact() {
    }, save() {
    }, tick() {
    }, status() {
    }, clear() {
    }, page() {
    }, search() {
    }, tabs() {
    }, rating() {
    }, roll: (pool, done) => done() },
    wipe: (swap) => swap(),
    count(n) {
      const b = $("list-count");
      b && (b.textContent = n, b.hidden = !n);
    }
  }, club = $("open-club"), expand = (open) => club.setAttribute("aria-expanded", String(open));
  club.onclick = () => expand(club.getAttribute("aria-expanded") !== "true"), document.addEventListener("click", (e) => {
    club.contains(e.target) || expand(!1);
  }), document.addEventListener("focusin", (e) => {
    club.parentNode.contains(e.target) || expand(!1);
  }), document.addEventListener("keydown", (e) => {
    e.key === "Escape" && club.getAttribute("aria-expanded") === "true" && (expand(!1), club.focus());
  });
  const currentTool = () => {
    for (const link of $("club-links").children)
      link.hash === location.hash.split("?")[0] && link.pathname === (location.pathname === "/otaku/" ? "/otaku/manga/" : location.pathname) ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current");
  };
  if (currentTool(), addEventListener("hashchange", currentTool), !listing) return;
  function theme(dark) {
    document.documentElement.dataset.theme = dark ? "dark" : "light", $("dark").setAttribute("aria-checked", String(dark)), $("dark").textContent = dark ? "On" : "Off";
  }
  theme(store.text("otaku-theme") === "dark"), $("dark").onclick = () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    theme(dark), store.set("otaku-theme", dark ? "dark" : "light");
  }, clubOnStorage((e) => {
    (!e.key || e.key === "otaku-theme") && theme(e.newValue === "dark");
  }), addEventListener("pageshow", () => theme(store.text("otaku-theme") === "dark"));
  const anime = listing.id === "anime-list", dialog = $("genres"), grid = $("grid"), prefs = $("preferences"), tune = $("tune");
  api.kind = anime ? "anime" : "manga";
  const layouts = document.querySelectorAll("[data-layout]");
  function layout(value) {
    listing.dataset.layout = value;
    for (const button of layouts) button.setAttribute("aria-pressed", String(button.dataset.layout === value));
  }
  layout(store.text("otaku-layout") === "list" ? "list" : "grid");
  for (const button of layouts) button.onclick = () => {
    layout(button.dataset.layout), store.set("otaku-layout", button.dataset.layout), api.fx.tick(button);
  };
  if ($("filters").onclick = () => dialog.showModal(), dialog.querySelector(".close").onclick = () => dialog.close(), $("apply").onclick = () => {
    dialog.close(), $("results").scrollIntoView({ block: "start", behavior: api.fx.calm() ? "auto" : "smooth" });
  }, !customElements.get("sakuga-button")) {
    const apply = $("apply");
    apply.tabIndex = 0, apply.setAttribute("role", "button"), apply.className = "btn", apply.onkeydown = (e) => {
      (e.key === "Enter" || e.key === " ") && (e.preventDefault(), apply.click());
    };
  }
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) && dialog.close();
  };
  function settings(open) {
    prefs.hidden = !open, tune.setAttribute("aria-expanded", String(open)), open && api.fx.tick(tune);
  }
  tune.onclick = () => settings(prefs.hidden), $("close-prefs").onclick = () => {
    settings(!1), tune.focus();
  }, document.addEventListener("pointerdown", (e) => {
    !prefs.hidden && !prefs.contains(e.target) && !tune.contains(e.target) && settings(!1);
  }), $("start").onclick = () => $("results").focus(), $("top-link").onclick = (e) => {
    e.preventDefault(), document.querySelector(".logo").focus({ preventScroll: !0 }), scrollTo({ top: 0, behavior: api.fx.calm() ? "auto" : "smooth" });
  }, document.addEventListener("keydown", (e) => {
    if (!(e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || dialog.open || $("home").hidden)) {
      if (e.key === "Escape" && !prefs.hidden) {
        settings(!1), tune.focus();
        return;
      }
      e.key === "/" && !e.target.matches("input,select,textarea,[contenteditable]") && (e.preventDefault(), $("q").focus(), $("q").select());
    }
  }), $("q").addEventListener("keydown", (e) => {
    e.key === "Enter" && $("q").blur(), e.key === "Escape" && $("q").value && ($("q").value = "", $("q").dispatchEvent(new Event("input", { bubbles: !0 })));
  });
  for (const id of ["browse", "saved", "recent"]) $(id).addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const hash = $(id).hash;
    $("q").value && ($("q").value = "", api.searchCleared?.()), location.hash === hash ? (api.route?.(), scrollTo(0, 0)) : location.hash = hash;
  });
  const mine = /^(inkfold|otaku)-[\w-]+$/, shaped = /^(inkfold-(saved|mem)|otaku-(manga-(list|read|art|days|time)|anime-(saved|recent)|watch-v1|match|(?:updates|pass)-(?:manga|anime)))$/;
  function kept() {
    const data = {};
    for (let i = 0; i < clubProfile.length; i++) {
      const key = clubProfile.key(i);
      mine.test(key) && (data[key] = clubProfile.getItem(key));
    }
    return data;
  }
  $("export").onclick = () => {
    const data = kept(), link = $("export-link");
    link.href && URL.revokeObjectURL(link.href), link.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "otaku", version: 1, exported: (/* @__PURE__ */ new Date()).toISOString(), data }, null, 1)], { type: "application/json" })), link.click(), toast("Backup saved to Downloads");
  }, $("import").onchange = async (e) => {
    const file = e.target.files[0];
    if (e.target.value = "", !!file)
      try {
        const backup = JSON.parse(await file.text());
        if (backup?.app !== "otaku" || !backup.data || typeof backup.data != "object") throw Error();
        const entries = Object.entries(backup.data).filter(([key, value]) => mine.test(key) && typeof value == "string");
        if (!entries.length) throw Error();
        for (const [key, value] of entries) if (shaped.test(key)) {
          const parsed = JSON.parse(value);
          if (!parsed || typeof parsed != "object" || Array.isArray(parsed)) throw Error();
        }
        if (!confirm("Replace the lists and progress in this browser with this backup?")) return;
        const before = kept();
        try {
          for (const key of Object.keys(before)) clubProfile.removeItem(key);
          for (const [key, value] of entries) clubProfile.setItem(key, value);
        } catch {
          try {
            for (const [key] of entries) clubProfile.removeItem(key);
            for (const [key, value] of Object.entries(before)) clubProfile.setItem(key, value);
          } catch {
          }
          return toast("Not enough storage for that backup. Nothing was changed.");
        }
        location.reload();
      } catch {
        toast("That file is not an OTAKU backup");
      }
  };
  function view(next, { searching = !1, filters = 0 } = {}) {
    state.view = next, state.searching = searching, listing.dataset.view = next, listing.classList.toggle("searching", searching);
    const fields = [...dialog.querySelectorAll("select")].filter((x) => x.value).length;
    $("applied").hidden = !(filters + fields), $("applied").textContent = filters + fields;
    for (const [id, name] of [["browse", "browse"], ["saved", "saved"], ["recent", "recent"]]) {
      const on = next === name;
      $(id).classList.toggle("current", on), on ? $(id).setAttribute("aria-current", "page") : $(id).removeAttribute("aria-current");
    }
    sync();
  }
  Object.assign(api, { view, layout, settings, state });
})();
