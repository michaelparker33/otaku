let mode = "All", offset = 0, selected = /* @__PURE__ */ new Set();
function draw() {
  otakuManga.draw();
}
function page(step, keep) {
  otakuManga.page(step, keep);
}
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id), ui = window.otakuUI, { store, esc, num } = ui, listing = $("manga-list"), detail = $("manga-detail"), reader = $("reader"), grid = $("grid"), { normalize: clean, dayKey, logPages, leafRange } = window.otakuClub, club = $("club"), discover = window.otakuDiscover, feed = window.otakuFeed, limit = 36, kinds = ["Manga", "Manhwa", "Manhua"];
  let data = [], books = /* @__PURE__ */ new Map(), view = "browse", tab = "all", gen = 0, listY = 0, listKey = "browse", active = null, reading = !1, fav = store.get("inkfold-saved"), mem = store.get("inkfold-mem"), mine = store.get("otaku-manga-list"), done = store.get("otaku-manga-read"), arts = store.get("otaku-manga-art");
  const find = (id) => books.get(String(id)), labels = Object.fromEntries(ui.statuses.manga), isDone = (id, n) => !!done[id]?.includes(String(n));
  function keep(what) {
    what === "mem" && store.set("inkfold-mem", mem), what === "done" && store.set("otaku-manga-read", done), what === "list" && (store.set("otaku-manga-list", mine), store.set("inkfold-saved", fav), badge());
  }
  function badge() {
    ui.count(Object.keys(mine).filter((id) => !data.length || find(id)).length);
  }
  function setStatus(id, status) {
    const now = Date.now();
    mine[id] = { status, added: mine[id]?.added || now, updated: now }, fav[id] = !0, keep("list");
  }
  function unlist(id) {
    delete mine[id], delete fav[id], keep("list");
  }
  for (const id of Object.keys(fav)) fav[id] && !mine[id] && (mine[id] = { status: mem[id] ? "reading" : "plan", added: mem[id]?.time || Date.now(), updated: Date.now() });
  keep("list");
  let syncTimer;
  clubOnStorage((e) => {
    if (e.storageArea !== clubProfile) return;
    const keys = { "inkfold-saved": (v) => fav = v, "inkfold-mem": (v) => mem = v, "otaku-manga-list": (v) => mine = v, "otaku-manga-read": (v) => done = v, "otaku-manga-art": (v) => arts = v };
    if (!(e.key && !keys[e.key])) {
      for (const [key, put] of Object.entries(keys)) (!e.key || e.key === key) && put(store.get(key));
      badge(), active && syncReader(), resync();
    }
  });
  let stale = !1;
  function resync() {
    if (document.hidden) {
      stale = !0;
      return;
    }
    stale = !1, clearTimeout(syncTimer), syncTimer = setTimeout(() => {
      if ($("home").hidden || listing.hidden || !data.length) return;
      const y = scrollY;
      drawList(), view === "browse" && drawHome(), scrollTo(0, y);
    }, 400);
  }
  document.addEventListener("visibilitychange", () => {
    stale && resync();
  });
  function place(x) {
    const m = mem[x.id], nums = x.B?.nums, last = [nums?.at(-1), feed.latest(x.id), x.ch].filter(Boolean).sort(window.otakuSignals.order).at(-1) || 0;
    if (!m) return { last, finished: !1, caught: !1, ratio: 0 };
    const read = isDone(x.id, m.n), at = nums ? nums.indexOf(String(m.n)) : -1, fresh = read && feed.following(x.id, m.n), local = nums && read ? window.otakuSignals.successor(nums, at, done[x.id]) : m.next, step2 = window.otakuSignals.readingStep(m.n, last, read, local, fresh, (n) => isDone(x.id, n)), part = read ? 1 : m.pages ? Math.min(1, ((m.p || 1) - 1) / m.pages) : 0, ratio = at >= 0 ? (at + part) / nums.length : last ? (Number(m.n) || 0) / last : 0;
    return { m, last, ...step2, ratio: Math.max(0.02, Math.min(1, ratio)) };
  }
  const chapterLink = (x, n) => "/otaku/mac/#manga/read/" + x.id + "/" + n;
  function call(x, p, first = "1") {
    return p.m ? p.review ? { small: "View", big: "Chapters", href: "#title/" + x.id } : p.caught ? { small: "Read again", big: "Ch. " + p.m.n, href: chapterLink(x, p.m.n) } : { small: p.finished ? "Next" : "Continue", big: "Ch. " + p.n, href: chapterLink(x, p.n) } : { small: "Read on", big: "Mac", href: "/otaku/mac/#manga/title/" + x.id };
  }
  const where = (p) => p.review ? "View chapters" : p.finished ? "Next \xB7 Ch. " + p.n : p.caught ? "Caught up \xB7 Ch. " + p.m.n : "Continue \xB7 Ch. " + p.m.n, pageLine = (p) => p.finished || p.caught || p.review ? "Ch. " + p.m.n + " finished" : p.m.pages ? "Page " + (p.m.p || 1) + " of " + p.m.pages : "", facts = (x) => [x.kind, x.status, x.lang !== "en" ? x.lang.toUpperCase() : ""].filter(Boolean).join(" \xB7 ");
  function card(x, i, sort) {
    const m = mem[x.id], p = m ? place(x) : null;
    return ui.card({
      id: x.id,
      href: "#title/" + x.id,
      name: x.name,
      cover: x.cover,
      index: i,
      listed: !!mine[x.id],
      meta: m ? where(p) : [x.kind, x.ch ? "Ch. " + x.ch : x.status, x.lang !== "en" ? x.lang.toUpperCase() : ""].filter(Boolean).join(" \xB7 "),
      rank: sort === "popular" && x.rank <= 99 ? x.rank : 0,
      progress: m ? p.ratio : 0
    });
  }
  let memo = { key: null, rows: [] };
  function compute() {
    const term = clean($("q").value), sort = $("order").value, status = $("state").value, language = $("lang").value, chosen = [...selected], key = [term, sort, status, language, mode, ...chosen].join(`
`);
    if (memo.key !== key) {
      const rows = data.filter((x) => (!language || x.lang === language) && (!term || x.key.includes(term)) && (!status || x.status === status) && (!kinds.includes(mode) || mode === x.kind) && chosen.every((g) => x.tags.includes(g))), alpha = (a, b) => a.name.localeCompare(b.name, "en");
      sort === "az" ? rows.sort(alpha) : sort === "za" ? rows.sort((a, b) => alpha(b, a)) : sort === "ch" && rows.sort((a, b) => (+b.ch || 0) - (+a.ch || 0)), memo = { key, rows };
    }
    return memo.rows;
  }
  function drawList() {
    const term = $("q").value.trim(), searching = !!clean(term), sort = $("order").value;
    if (ui.view(view, { searching, filters: selected.size }), listTools.hidden = view !== "saved", view !== "browse") return drawBoard(clean(term));
    const held = $("tabs").contains(document.activeElement) ? document.activeElement.dataset.mode : "";
    $("tabs").innerHTML = ["All", ...kinds].map((m) => `<button class="chip ${mode === m || m === "All" && !kinds.includes(mode) ? "on" : ""}" data-mode="${m}">${m}</button>`).join(""), held && $("tabs").querySelector('[data-mode="' + held + '"]')?.focus();
    for (const b of $("tabs").children) b.setAttribute("aria-pressed", String(b.classList.contains("on")));
    const rows = compute();
    offset >= rows.length && (offset = Math.max(0, Math.floor((rows.length - 1) / limit) * limit)), searching && ui.pagehead({ kicker: "Search", title: "\u201C" + term + "\u201D", stats: [["Matches", num(rows.length)]] }), $("count").textContent = num(rows.length) + (rows.length === 1 ? " title" : " titles"), $("glabel").textContent = selected.size ? "Genres \xB7 " + selected.size : "Genres", $("chips").replaceChildren(...[...selected].map((g) => {
      const b = document.createElement("button");
      return b.className = "chip", b.textContent = g + " \xD7", b.onclick = () => {
        selected.delete(g), offset = 0, drawList();
      }, b;
    }));
    for (const box of $("genrelist").querySelectorAll("input")) box.checked = selected.has(box.value);
    $("clear").hidden = !selected.size && !searching && !$("lang").value && !$("state").value && !kinds.includes(mode) && sort === "popular", $("note").hidden = sort !== "popular", $("range").textContent = rows.length ? num(offset + 1) + " \u2013 " + num(Math.min(offset + limit, rows.length)) + " of " + num(rows.length) : "", $("older").disabled = offset === 0, $("newer").disabled = offset + limit >= rows.length, $("pager").hidden = $("index").hidden = rows.length <= limit, grid.removeAttribute("aria-busy"), grid.innerHTML = rows.slice(offset, offset + limit).map((x, i) => card(x, i, sort)).join("") || '<p class="empty">No matching titles. Try a different name or clear the filters.</p>', ui.fx.reveal(grid), $("random").disabled = !data.length;
  }
  function rowOf(x) {
    const p = place(x), m = p.m;
    return {
      id: x.id,
      name: x.name,
      cover: x.cover,
      href: "#title/" + x.id,
      progress: p.ratio,
      status: mine[x.id]?.status,
      line: m ? ["Ch. " + m.n + (p.last ? " of " + p.last : ""), p.finished || p.caught || p.review ? "Finished" : m.pages ? "Page " + (m.p || 1) + " of " + m.pages : "", ui.ago(m.time)].filter(Boolean).join(" \xB7 ") : ["Not started", x.ch ? "Latest Ch. " + x.ch : x.status].filter(Boolean).join(" \xB7 "),
      go: p.caught || p.review ? "#title/" + x.id : p.n ? chapterLink(x, p.n) : "/otaku/mac/#manga/title/" + x.id,
      action: m ? p.caught ? "Caught up" : where(p) : "Read on Mac"
    };
  }
  const listTools = document.createElement("div");
  listTools.className = "library-tools", listTools.hidden = !0, listTools.innerHTML = `<label class="chip">Merge list<input type="file" id="merge-file" accept=".json,application/json" aria-label="Merge manga list"></label>
  <button id="export-list" class="chip">Export list</button>
  <a href="#wrapped" class="chip">Wrapped \u2192</a>
  <a href="#updates" class="chip">Updates \u2192</a>
  <small>Import a JSON list of titles or an AniList manga export. Existing entries and progress stay as they are.</small>
  <p role="status" id="merge-info"></p><button class="btn" id="merge-now" hidden>Merge into My list</button>`, $("board").before(listTools);
  let pending = null;
  $("merge-file").onchange = async (e) => {
    const file = e.target.files[0];
    if (e.target.value = "", pending = null, $("merge-now").hidden = !0, !!file)
      try {
        if (file.size > 8 * 1024 * 1024) throw Error();
        const { matched, unknown } = window.otakuClub.matchList(JSON.parse(await file.text()), data);
        pending = [...matched].filter(([id]) => !mine[id]), $("merge-info").textContent = num(matched.size) + " matched \xB7 " + num(unknown) + " unmatched \xB7 " + num(pending.length) + " new", $("merge-now").hidden = !pending.length;
      } catch {
        $("merge-info").textContent = "Choose a valid manga list in JSON, up to 8 MB.";
      }
  }, $("merge-now").onclick = () => {
    if (!pending) return;
    const now = Date.now(), next = { ...mine }, saved = { ...fav };
    let count = 0;
    for (const [id, status] of pending) mine[id] || (next[id] = { status, added: now, updated: now }, saved[id] = !0, count++);
    store.set("otaku-manga-list", next) && (mine = next, fav = saved, store.set("inkfold-saved", fav), badge(), pending = null, $("merge-now").hidden = !0, $("merge-info").textContent = num(count) + " added to My list", tab = "all", drawList());
  }, $("export-list").onclick = () => {
    const list = Object.keys(mine).filter(find).map((id) => ({ title: find(id).name, status: mine[id].status })), a = $("export-link");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(list, null, 2)], { type: "application/json" }));
    const url = a.href;
    a.download = "otaku-manga-list.json", a.click(), setTimeout(() => URL.revokeObjectURL(url), 6e4), a.download = "otaku-backup.json";
  };
  function drawBoard(term) {
    const match = (x) => !term || x.key.includes(term), chapters = num(Object.values(done).reduce((n, list) => n + list.length, 0));
    if (view === "saved") {
      const entries = Object.keys(mine).map(find).filter(Boolean), count = (status) => entries.filter((x) => mine[x.id].status === status).length, tabs = [{ id: "all", label: "All", count: entries.length }, ...ui.statuses.manga.map(([id, label]) => ({ id, label, count: count(id) }))], hasMore = (x) => {
        if (!mem[x.id]) return !1;
        const p = place(x);
        return p.finished || p.review || !isDone(x.id, p.last) && window.otakuSignals.order(p.last, p.m.n) > 0;
      }, newer = entries.filter(hasMore);
      (newer.length || tab === "new") && tabs.push({ id: "new", label: "New chapters", count: newer.length });
      const time = (x) => mem[x.id]?.time || mine[x.id].updated, rows = entries.filter((x) => (tab === "all" || (tab === "new" ? hasMore(x) : mine[x.id].status === tab)) && match(x)).sort((a, b) => time(b) - time(a));
      ui.pagehead({ kicker: "Manga", title: "My list", stats: [["Titles", num(entries.length)], ["Reading", num(count("reading"))], ["Completed", num(count("done"))], ["Chapters read", chapters]] }), ui.board({
        tabs,
        active: tab,
        rows: rows.map(rowOf),
        options: ui.statuses.manga,
        empty: entries.length ? term ? "Nothing on your list matches that." : tab === "new" ? "You\u2019re caught up." : "Nothing under " + labels[tab] + " yet." : "Your list is empty. Press + on any cover to add it."
      });
    } else {
      const rows = Object.keys(mem).map(find).filter((x) => x && match(x)).sort((a, b) => mem[b.id].time - mem[a.id].time);
      ui.pagehead({ kicker: "Manga", title: "History", stats: [["Titles opened", num(Object.keys(mem).length)], ["Chapters read", chapters]] }), ui.board({ rows: rows.map(rowOf), options: ui.statuses.manga, empty: term ? "Nothing in your history matches that." : "Chapters you read will appear here." });
    }
  }
  $("board").addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]"), r = e.target.closest("[data-remove]");
    if (t && (tab = t.dataset.tab, drawList()), !r) return;
    const id = r.dataset.remove;
    view === "saved" ? (unlist(id), ui.toast("Removed from My list")) : (delete mem[id], keep("mem"), ui.toast("Removed from History")), drawList();
  }), $("board").addEventListener("change", (e) => {
    const s = e.target.closest("[data-status]");
    !s || !s.value || (ui.fx.status(s.closest(".chip")), setStatus(s.dataset.status, s.value), ui.toast("Moved to " + labels[s.value]), setTimeout(drawList, ui.fx.calm() ? 0 : 380));
  }), document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-save]");
    if (!b) return;
    e.preventDefault();
    const id = b.dataset.save, x = find(id);
    if (!x) return;
    const on = !mine[id];
    on ? setStatus(id, mem[id] ? "reading" : "plan") : unlist(id), ui.fx.save(b, on), ui.toast(on ? "Added to My list" : "Removed from My list");
    for (const el of document.querySelectorAll('[data-save="' + id + '"]'))
      el.classList.toggle("yes", on), el.setAttribute("aria-pressed", String(on)), el.setAttribute("aria-label", (on ? "Remove " : "Save ") + x.name);
  });
  async function animeMatch(x) {
    const hit = arts[x.id];
    if (hit && (hit.a || Date.now() - hit.t < 30 * 864e5)) return hit.a || null;
    try {
      const response = await otakuWeb.request("/local/anime/list?q=" + encodeURIComponent(x.name.slice(0, 100)));
      if (!response.ok) return null;
      const names = new Set(x.key.split("|")), found = (await response.json()).items.filter((a) => names.has(clean(a.name))).sort((a, b) => (a.format !== "TV") - (b.format !== "TV") || (a.year || 9999) - (b.year || 9999))[0];
      arts[x.id] = { a: found?.id || 0, t: Date.now() };
      const ids = Object.keys(arts);
      return ids.length > 600 && delete arts[ids.reduce((a, b) => arts[a].t <= arts[b].t ? a : b)], store.set("otaku-manga-art", arts), found?.id || null;
    } catch {
      return null;
    }
  }
  const probe = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 300 ? src : null), img.onerror = () => resolve(null), img.src = src;
  });
  async function keyArt(x) {
    const id = await animeMatch(x);
    if (!id) return null;
    const base = "https://taizen.moe/i/a/" + id + "/";
    return { id, src: await probe(base + "art") || await probe(base + "banner") };
  }
  function paintArt(scope, src, keepCover) {
    const art = scope.querySelector(".hero-art");
    !art || !src || (art.classList.remove("blow"), art.innerHTML = '<img alt="" src="' + esc(src) + '">', keepCover || scope.querySelector(".hero-cover")?.remove());
  }
  function drawHome() {
    const recent = Object.keys(mem).map(find).filter(Boolean).sort((a, b) => mem[b.id].time - mem[a.id].time), x = recent[0] || data[(/* @__PURE__ */ new Date()).getDate() % Math.min(24, data.length)];
    if (!x) return;
    const p = place(x), m = p.m, hero = $("hero");
    hero.dataset.id = x.id, ui.hero({
      kicker: m ? p.review ? "New chapters" : p.finished ? "Up next" : p.caught ? "Caught up" : "Continue reading" : "Issue pick \xB7 \u2116 " + x.rank,
      name: x.name,
      href: "#title/" + x.id,
      art: x.cover,
      blow: !0,
      cover: x.cover,
      meta: facts(x),
      numeral: m ? { label: "Ch.", value: String(p.n), of: p.last ? "of " + p.last : "" } : x.ch ? { label: "Ch.", value: String(x.ch), of: "so far" } : null,
      progress: m ? p.ratio : null,
      sub: m ? [pageLine(p), ui.ago(m.time)].filter(Boolean).join(" \xB7 ") : x.pop ? num(x.pop) + " lists on MyAnimeList" : "",
      cta: call(x, p),
      links: [{ label: "Title page", href: "#title/" + x.id }]
    }), keyArt(x).then((a) => {
      a?.src && hero.dataset.id === String(x.id) && paintArt(hero, a.src);
    }), ui.also("Also open", recent.slice(1, 5).map((x2) => {
      const p2 = place(x2);
      return { name: x2.name, cover: x2.cover, href: p2.review ? "#title/" + x2.id : chapterLink(x2, p2.n), progress: p2.ratio, line: (p2.review ? "Finished \xB7 " : p2.finished ? "Next \xB7 " : p2.caught ? "Caught up \xB7 " : "") + "Ch. " + p2.n + " \xB7 " + ui.ago(p2.m.time) };
    })), feed.home(data.filter((x2) => x2.lang === ($("lang").value || "en")).slice(0, 2400)), ui.chart({ kicker: "Most listed", title: "Top ten", items: data.slice(0, 10).map((x2) => ({ name: x2.name, cover: x2.cover, href: "#title/" + x2.id, meta: x2.pop ? num(x2.pop) + " lists" : facts(x2) })) });
  }
  let titleSeq = 0, chapterView = { start: 0, desc: !1 };
  async function showTitle(x) {
    const seq = ++titleSeq, p = place(x), m = p.m;
    document.title = x.name + " \u2014 OTAKU";
    const first = x.B?.nums?.[0] || "1";
    detail.innerHTML = `<div class="detail-bar"><a class="chip" href="#${listKey}">\u2190 Back</a>
    <a class="chip" id="title-guide" href="#guide?id=${esc(x.id)}" hidden>Anime guide \u2192</a></div>
    <article class="feature" id="feature">${ui.splash({
      feature: !0,
      kicker: [x.kind, x.status].filter(Boolean).join(" \xB7 "),
      name: x.name,
      art: x.cover,
      blow: !0,
      cover: x.cover,
      sfx: "\u30C9\u30C9\u30C9",
      tags: x.tags.filter((t) => !kinds.includes(t)).slice(0, 7),
      stats: [["Latest", x.ch ? "Ch. " + x.ch : "\u2014"], ["On lists", x.pop ? num(x.pop) : "\u2014"], ["Read", num(done[x.id]?.length || 0)], ...m ? [["Your place", "Ch. " + m.n]] : []],
      progress: m ? p.ratio : null,
      sub: m ? [pageLine(p), ui.ago(m.time)].filter(Boolean).join(" \xB7 ") : "",
      cta: call(x, p, first),
      extra: `<label class="status-pick"><span>My list</span><span class="chip sort"><select id="my-status"><option value="">Not on my list</option>${ui.statuses.manga.map(([value, label]) => `<option value="${value}" ${mine[x.id]?.status === value ? "selected" : ""}>${label}</option>`).join("")}</select></span></label>
        <div class="score" id="score"><span>Your rating</span></div>`
    })}</article>
    <section class="story" id="story" hidden></section>
    <section class="chapters" id="chapters"><div class="chapters-head"><h2 class="lettering mid">Chapters</h2><p id="chapter-count" role="status">Loading chapters\u2026</p>
      <div class="actions"><label class="chip sort" hidden><select id="chapter-block" aria-label="Chapter range"></select></label>
        <button class="chip" id="chapter-order" aria-pressed="false">Newest first</button><button class="chip" id="mark-all" hidden>Mark all read</button></div></div>
      <div class="tiles" id="tiles"></div>
      <p class="legend"><span><i></i>Unread</span><span><i class="read"></i>Read</span><span><i class="here"></i>Where you are</span></p></section>`;
    const guide = $("title-guide");
    discover.hasGuide(x.id).then((available) => {
      available && guide.isConnected && (guide.hidden = !1);
    });
    const related = window.otakuClub.recommendations(data, [[x]], [0], (y) => mine[y.id] || mem[y.id]);
    if (related.length) {
      const row = document.createElement("section");
      row.className = "related", row.innerHTML = '<h2 class="club-title">More like this</h2><div class="book-hits">' + related.map(({ x: y, signals }) => window.otakuDiscover.bookLink(y, signals.slice(0, 2).join(" \xB7 "))).join("") + "</div>", detail.append(row);
    }
    const feature = $("feature");
    return feature.querySelector(".burst").addEventListener("click", (event) => {
      event.currentTarget.hash === "#title/" + x.id && (event.preventDefault(), $("chapters").scrollIntoView({ block: "start", behavior: ui.fx.calm() ? "auto" : "smooth" }), $("chapter-order").focus({ preventScroll: !0 }));
    }), ui.fit(feature), ui.fx.enter(feature), ui.fx.rating($("score"), "otaku-manga-rating-" + x.id), $("my-status").onchange = (e) => {
      const status = e.target.value, listed = !!mine[x.id];
      ui.fx.status(e.target.closest(".chip")), status ? (setStatus(x.id, status), ui.toast(listed ? "Moved to " + labels[status] : "Added to My list \xB7 " + labels[status])) : (unlist(x.id), ui.toast("Removed from My list"));
    }, keyArt(x).then(async (a) => {
      if (seq !== titleSeq || !a) return;
      paintArt(feature, a.src, !0);
      const response = await otakuWeb.request("/local/anime/show/" + a.id).catch(() => null);
      if (!response?.ok || seq !== titleSeq) return;
      const show = await response.json().catch(() => null);
      if (!show || seq !== titleSeq || !$("story")) return;
      const text = (show.description || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
      $("story").innerHTML = `<h2 class="label">Story</h2><p>${esc(text || "No synopsis yet.")}</p>
      <aside><span class="label">Also an anime</span>${ui.ticket({
        href: "/otaku/anime/#show/" + a.id,
        name: show.name,
        cover: show.cover,
        line: [show.year, show.count ? show.count + " episodes" : ""].filter(Boolean).join(" \xB7 ")
      })}
      <span class="facts">Synopsis from the anime adaptation, via Taizen.</span></aside>`, $("story").hidden = !1;
    }), otakuWeb.mangaInfo(x);
  }
  function tiles(x) {
    const nums = x.B.nums, m = mem[x.id], read = new Set(done[x.id] || []), feature = $("feature"), p = place(x), action = call(x, p, nums[0]), cta = feature.querySelector(".burst");
    cta.href = action.href, cta.querySelector("small").textContent = action.small, cta.querySelector("b").textContent = action.big, feature.querySelectorAll(".stats dd")[2].textContent = num(read.size);
    const ruler = m && feature.querySelector(".ruler");
    ruler && (ruler.dataset.fill = p.ratio.toFixed(3), ruler.style.setProperty("--p", ruler.dataset.fill)), $("chapter-block").value = chapterView.start, $("chapter-count").textContent = num(nums.length) + (nums.length === 1 ? " chapter \xB7 " : " chapters \xB7 ") + num(read.size) + " read", $("mark-all").textContent = read.size >= nums.length ? "Clear marks" : "Mark all read";
    const shown = nums.slice(chapterView.start, chapterView.start + 100);
    chapterView.desc && shown.reverse(), $("tiles").innerHTML = shown.map((n, i) => {
      const here = m?.n === n, label = x.B.labels?.[n];
      return `<a class="tile ${read.has(n) ? "read" : ""} ${here ? "here" : ""}" style="--i:${i % 24};--p:${here && m.pages ? ((m.p || 1) / m.pages).toFixed(2) : 0}" href="${esc(chapterLink(x, n))}"
      ${label ? `title="${esc(label)}"` : ""} aria-label="Chapter ${esc(n)}${read.has(n) ? ", read" : ""}${here ? ", where you are" : ""}">${esc(n)}</a>`;
    }).join(""), ui.fx.reveal($("tiles"));
  }
  let pages = [], marks = [], current = 0, cleared = !1, scrollTimer, saveTimer, viewTimer, chapterNumber = "", complete = !1;
  const layout = $("reading-mode"), paged = () => layout.value !== "scroll";
  layout.value = store.text("otaku-reader-layout", "scroll"), layout.value || (layout.value = "scroll"), $("reading-status").innerHTML = '<option value="">Not on my list</option>' + ui.statuses.manga.map(([value, label]) => `<option value="${value}">${label}</option>`).join(""), $("reading-status").onchange = (e) => {
    if (!active) return;
    const status = e.target.value;
    status ? setStatus(active.id, status) : unlist(active.id), ui.toast(status ? "Moved to " + labels[status] : "Removed from My list");
  };
  function syncReader() {
    active && ($("reading-status").value = mine[active.id]?.status || "", $("mark-read").disabled = !reading, $("mark-read").textContent = isDone(active.id, chapterNumber) ? "Mark as unread" : "Mark as read");
  }
  $("mark-read").onclick = () => {
    if (!active || !reading) return;
    const id = active.id;
    isDone(id, chapterNumber) ? (done[id] = done[id].filter((n) => n !== chapterNumber), done[id].length || delete done[id], keep("done"), cleared = !0, ui.toast("Marked as unread")) : finishChapter(!0), syncReader();
  };
  let lastAction = 0, lastTick = 0, clockTimer;
  function touchReader() {
    !reading || reader.hidden || document.hidden || (lastAction = Date.now(), clockTimer || (lastTick = lastAction, clockTimer = setInterval(tickReader, 1e4)));
  }
  function tickReader() {
    const now = Date.now(), elapsed = Math.min(now, lastAction + 9e4) - lastTick;
    if (lastTick = now, !reading || reader.hidden || document.hidden || elapsed <= 0 || elapsed > 15e3) return stopClock();
    if (!pages.some((img) => {
      if (img.hidden || img.naturalWidth < 160) return !1;
      const r = img.getBoundingClientRect();
      return r.bottom > 64 && r.top < innerHeight;
    })) return;
    const time = store.get("otaku-manga-time"), date = dayKey(/* @__PURE__ */ new Date()), today = time[date] || { total: 0, longest: 0 };
    today.total += elapsed, today.current = now - today.last < 9e4 ? today.current + elapsed : elapsed, today.longest = Math.max(today.longest, today.current), today.last = now, time[date] = today, store.set("otaku-manga-time", time);
  }
  function stopClock() {
    clearInterval(clockTimer), clockTimer = null;
  }
  function flushClock() {
    clockTimer && tickReader(), stopClock();
  }
  for (const event of ["pointerdown", "scroll", "keydown"]) addEventListener(event, touchReader, { passive: !0 });
  addEventListener("pagehide", flushClock), document.addEventListener("visibilitychange", () => {
    document.hidden ? stopClock() : touchReader();
  });
  function noteVisible() {
    if (viewTimer) return;
    const generation = gen;
    viewTimer = setTimeout(() => {
      if (viewTimer = null, generation !== gen || document.hidden || !active || !reading || reader.hidden) return;
      const seen = [];
      for (const [i, img] of pages.entries()) {
        if (img.hidden || img.naturalWidth < 160) continue;
        const box = img.getBoundingClientRect();
        if (box.top > innerHeight) break;
        Math.min(innerHeight, box.bottom) - Math.max(64, box.top) > Math.min(90, box.height * 0.4) && seen.push(i + 1);
      }
      if (!seen.length) return;
      const days = store.get("otaku-manga-days");
      logPages(days, dayKey(/* @__PURE__ */ new Date()), active.id, chapterNumber, seen) && store.set("otaku-manga-days", days);
    }, 250);
  }
  function showLeaf(index, jump = !1) {
    const range = leafRange(layout.value, index, pages.length), flat = !paged();
    reader.dataset.reading = layout.value, $("leaf-bar").hidden = flat || !pages.length, $("track").hidden = !flat, $("opener").hidden = !flat && reading, $("end").hidden = !complete || !flat && range.end < pages.length, $("prev-leaf").disabled = range.start === 0, $("next-leaf").disabled = range.end >= pages.length, $("leaf-count").textContent = range.start + 1 + (range.size === 2 && range.end > range.start + 1 ? "\u2013" + range.end : "") + " / " + pages.length, marks[current]?.classList.remove("now"), current = range.start;
    for (const [i, img] of pages.entries()) img.hidden = !flat && (i < range.start || i >= range.end);
    jump && (flat ? pages[current]?.scrollIntoView({ block: "start" }) : scrollTo(0, 0), remember()), flat && locate(), noteVisible();
  }
  function turn(direction) {
    const { start, end, size } = leafRange(layout.value, current, pages.length);
    (direction > 0 ? end < pages.length : start > 0) && showLeaf(start + size * direction, !0);
  }
  layout.onchange = () => {
    store.set("otaku-reader-layout", layout.value), showLeaf(current, !0);
  }, $("prev-leaf").onclick = () => turn(-1), $("next-leaf").onclick = () => turn(1), $("paper").onclick = (e) => {
    !paged() || e.target.tagName !== "IMG" || $("reader-prefs").matches(":popover-open") || turn((e.clientX < innerWidth / 2 ? -1 : 1) * (layout.value === "rtl" ? -1 : 1));
  }, document.addEventListener("visibilitychange", () => {
    !document.hidden && active && noteVisible();
  });
  async function requestData(path) {
    try {
      const response = await otakuWeb.request(path);
      return response.ok ? await response.json() : null;
    } catch {
      return null;
    }
  }
  function remember() {
    if (!active || !reading || reader.hidden) return;
    const n = chapterNumber, old = mem[active.id];
    mem[active.id] = { ...old?.n === n ? old : {}, n, s: "B", time: Date.now(), y: scrollY, p: current + 1, pages: pages.length }, keep("mem");
  }
  function unavailable(message) {
    const retry = document.createElement("button");
    retry.className = "chip", retry.textContent = "Try again", retry.onclick = () => route(!0), $("status").replaceChildren(message + " ", retry);
  }
  function locate() {
    if (!pages.length || reader.hidden || paged()) return;
    const line = innerHeight * 0.4;
    let i = Math.min(current, pages.length - 1);
    for (; i > 0 && pages[i].getBoundingClientRect().top > line; ) i--;
    for (; i < pages.length - 1 && pages[i].getBoundingClientRect().bottom < line; ) i++;
    marks[current]?.classList.remove("now"), current = i, marks[i]?.classList.add("now"), $("page-now").textContent = i + 1 + " / " + pages.length;
  }
  function finishChapter(manual = !1) {
    if (!active || !reading || !manual && (cleared || !complete || $("end").hidden)) return;
    cleared = !0;
    const id = active.id, n = chapterNumber, nums = active.B.nums, next = nums[nums.indexOf(n) + 1] || null, fresh = !isDone(id, n);
    fresh && ((done[id] || (done[id] = [])).push(n), keep("done")), mem[id] = { ...mem[id], n, s: "B", time: Date.now(), p: pages.length, pages: pages.length, next }, keep("mem");
    const final = !next && active.status === "Completed", listed = mine[id]?.status, to = !listed || listed === "plan" ? final ? "done" : "reading" : final && listed !== "done" ? "done" : "";
    to && setStatus(id, to), to === "done" ? ui.toast("Series completed") : listed ? fresh && ui.toast("Ch. " + n + " cleared") : ui.toast("Ch. " + n + " cleared \xB7 added to My list"), fresh && !manual && ui.fx.clear($("end-number")), syncReader();
  }
  new IntersectionObserver((entries) => {
    entries.some((e) => e.isIntersecting) && finishChapter();
  }, { threshold: 0.4 }).observe($("end"));
  async function openChapter(g, x, n) {
    const id = x.id;
    if (reading = !1, cleared = !1, complete = !1, pages = [], marks = [], current = 0, chapterNumber = n, syncReader(), showLeaf(0), $("title").textContent = x.name, $("paper").replaceChildren(), $("ticks").replaceChildren(), $("page-now").textContent = "", $("end").hidden = !0, $("progress").value = 0, $("opener-number").textContent = /^\d+(?:\.\d+)?$/.test(n) ? n : "", $("opener-name").textContent = x.name, $("end-title").href = "#title/" + id, $("status").textContent = "Opening chapter\u2026", scrollTo(0, 0), !x.checked || Date.now() - x.checked > 3e5) {
      $("chapter").replaceChildren(), $("source").replaceChildren();
      for (const k of ["chapter", "source", "prev", "next"]) $(k).disabled = !0;
      const details = await requestData("/manga/book/" + id);
      if (g !== gen) return;
      if (details?.B?.nums?.length && Object.assign(x, details, { checked: Date.now() }), !x.B?.nums?.length) return unavailable("Chapter list unavailable.");
    }
    $("chapter").disabled = !1, (!/^\d+(?:\.\d+)?$/.test(n) || n === "1" && !x.B.nums.includes("1")) && (n = x.B.nums[0]), x.B.nums.includes(n) || (x.B.nums = [...x.B.nums, n].sort(window.otakuSignals.order));
    const nums = x.B.nums, m = mem[id], last = nums.at(-1) === n, next = nums[nums.indexOf(n) + 1], provider = x.B.direct || x.provider || "MangaKatana";
    $("source").replaceChildren(new Option(provider, "B")), $("source").disabled = !0, $("chapter").replaceChildren(...nums.map((v) => new Option(x.B.labels?.[v] || "Ch. " + v, v))), chapterNumber = n, $("chapter").value = n, $("prev").disabled = nums[0] === n, $("next").disabled = $("more").disabled = last, $("more").innerHTML = last ? "<small>You are</small><b>Caught up</b>" : "<small>Next</small><b>Ch. " + esc(next) + "</b>", $("opener-number").textContent = $("end-number").textContent = n;
    for (const el of [$("opener-number"), $("end-number")]) el.style.setProperty("--len", String(n).length);
    document.title = "Ch. " + n + " \xB7 " + x.name + " \u2014 OTAKU";
    let urls = await requestData("/manga/pages/" + id + "B/" + n);
    if (g !== gen) return;
    if (!(Array.isArray(urls) ? urls : urls?.urls)?.length) return unavailable("This chapter isn\u2019t available here.");
    if (!Array.isArray(urls)) {
      const source = urls.source || provider;
      $("source").selectedOptions[0].textContent = source, $("opener-name").textContent = [x.name, source, (x.B.language || x.lang).toUpperCase(), urls.by].filter(Boolean).join(" \xB7 "), urls = urls.urls;
    }
    const total = urls.length, paper = $("paper");
    pages = urls.map((_, i) => {
      const el = new Image();
      return el.alt = "Page " + (i + 1), el.decoding = "async", el.style.aspectRatio = "2 / 3", paper.append(el), el;
    }), $("ticks").innerHTML = urls.map((_, i) => '<button data-page="' + i + '" aria-label="Page ' + (i + 1) + '"></button>').join(""), marks = [...$("ticks").children];
    const resume = m?.n === n && !isDone(id, n) ? Math.min(total, Math.max(1, m.p || 1)) : 1, order = [...Array(total).keys()].slice(resume - 1).concat([...Array(resume - 1).keys()].reverse());
    showLeaf(resume - 1, resume > 1), resume > 1 && ui.toast("Back at page " + resume), locate();
    let ok = 0, fail = 0, cursor = 0, flying = 0;
    function settle(i, good) {
      if (g !== gen) return;
      const el = pages[i], anchor = pages[current], before = anchor.getBoundingClientRect().top;
      el.style.aspectRatio = "", good ? (ok++, marks[i].classList.add("ok")) : (fail++, el.className = "problem", el.alt = "Page " + (i + 1) + " unavailable", el.removeAttribute("src"), marks[i].classList.add("bad"));
      const shift = anchor.getBoundingClientRect().top - before;
      !paged() && i < current && shift && scrollBy(0, shift), $("progress").value = (ok + fail) / total, $("status").textContent = ok + " / " + total + " pages loaded" + (fail ? " \xB7 " + fail + " unavailable" : ""), !ok && fail >= 4 && (cursor = total), ok && !reading && (reading = !0, $("opener").hidden = paged(), syncReader(), touchReader(), remember()), good && i >= current - 1 && i <= current + 1 && noteVisible(), cursor >= total && !flying ? finish() : pump();
    }
    function pump() {
      for (; flying < 6 && cursor < total && g === gen; ) {
        const i = order[cursor++], el = pages[i];
        flying++, el.onload = () => {
          flying--, settle(i, el.naturalWidth >= 160);
        }, el.onerror = () => {
          flying--, settle(i, !1);
        }, el.src = urls[i];
      }
    }
    function finish() {
      if (!ok)
        return paper.replaceChildren(), $("ticks").replaceChildren(), pages = [], marks = [], showLeaf(0), unavailable("Couldn\u2019t load this chapter.");
      if (fail) {
        $("status").textContent = ok + " / " + total + " pages loaded \xB7 ";
        const b = document.createElement("button");
        b.className = "chip", b.textContent = "Retry", b.onclick = () => route(!0), $("status").append(b);
      }
      complete = !fail, showLeaf(current), remember();
    }
    pump();
  }
  const move = (n) => location.replace("#" + active.id + "/B/" + n);
  function step(d) {
    if (!active?.B) return;
    const nums = active.B.nums, n = nums[nums.indexOf($("chapter").value) + d];
    n && (ui.fx.page($(d > 0 ? "next" : "prev"), d), move(n));
  }
  $("back").onclick = () => {
    active && (location.hash = "title/" + active.id);
  }, $("prev").onclick = () => step(-1), $("next").onclick = $("more").onclick = () => step(1), $("chapter").onchange = () => move($("chapter").value);
  const wide = (on) => {
    reader.classList.toggle("wide", on), $("zoom").setAttribute("aria-pressed", String(on));
  };
  wide(store.text("otaku-reader-wide") === "yes"), $("zoom").onclick = () => {
    const on = !reader.classList.contains("wide");
    wide(on), store.set("otaku-reader-wide", on ? "yes" : "no"), paged() || pages[current]?.scrollIntoView({ block: "start" });
  }, $("ticks").onclick = (e) => {
    const b = e.target.closest("[data-page]");
    b && pages[b.dataset.page]?.scrollIntoView({ block: "start", behavior: ui.fx.calm() ? "auto" : "smooth" });
  }, addEventListener("pagehide", remember), addEventListener("scroll", () => {
    reader.hidden || (noteVisible(), scrollTimer || (scrollTimer = setTimeout(() => {
      scrollTimer = 0, locate();
    }, 90)), clearTimeout(saveTimer), saveTimer = setTimeout(remember, 300));
  }, { passive: !0 }), addEventListener("keydown", (e) => {
    if (!(!active || e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === "SELECT") && !$("reader-prefs").matches(":popover-open") && (e.key === "Escape" && $("back").click(), e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      const direction = e.key === "ArrowRight" ? 1 : -1;
      paged() ? turn(layout.value === "rtl" ? -direction : direction) : step(direction);
    }
  });
  function route(initial) {
    flushClock(), clearTimeout(viewTimer), viewTimer = null, clearTimeout(saveTimer), remember(), $("reader-prefs").hidePopover?.();
    const g = ++gen, [path, params = ""] = location.hash.slice(1).split("?"), [head, a = "B", b = "1"] = path.split("/"), tool = discover.has(head), book = find(head), titled = head === "title" ? find(a) : null, key = { saved: "saved", history: "history" }[head] || "browse", wasList = !$("home").hidden && !listing.hidden;
    wasList && (listY = scrollY);
    const show = () => {
      if (g !== gen) return;
      if (active = book || null, reading = !1, titleSeq++, $("home").hidden = !!book, reader.hidden = !book, feed.open(head === "updates"), head === "updates") {
        listing.hidden = detail.hidden = club.hidden = !0, club.replaceChildren(), detail.replaceChildren();
        return;
      }
      if (club.hidden = !tool, club.replaceChildren(), book) {
        location.replace("/otaku/mac/#manga/read/" + book.id + "/" + (/^[0-9]+(?:[.][0-9]+)?$/.test(b) ? b : "1"));
        return;
      }
      pages = [], marks = [], document.title = "OTAKU \u2014 Manga";
      const back = !wasList && key === listKey && !clean($("q").value);
      if (listing.hidden = !!titled || tool, detail.hidden = !titled, tool) {
        detail.replaceChildren(), $("q").value = "", ui.view("club"), discover.draw(club, head, new URLSearchParams(params), { data, find, mine, mem, done }), scrollTo(0, 0);
        return;
      }
      if (titled)
        return scrollTo(0, 0), showTitle(titled);
      detail.replaceChildren(), listKey = key, view = key === "history" ? "recent" : key, drawList(), view === "browse" && drawHome(), scrollTo(0, back ? listY : 0);
    };
    initial === !0 ? show() : ui.wipe(show);
  }
  history.scrollRestoration = "manual", ui.route = () => route(), ui.searchCleared = () => {
    offset = 0, listY = 0;
  }, $("tabs").onclick = (e) => {
    const m = e.target.dataset.mode;
    m && (mode = m, offset = 0, drawList());
  }, $("clear").onclick = () => {
    $("order").value = "popular", $("q").value = "", $("state").value = $("lang").value = "", mode = "All", offset = 0, selected.clear(), drawList();
  }, $("lang").onchange = $("state").onchange = $("order").onchange = () => {
    offset = 0, drawList();
  }, $("genrelist").onchange = (e) => {
    const box = e.target;
    box.checked ? selected.add(box.value) : selected.delete(box.value), offset = 0, drawList();
  }, $("resetGenres").onclick = () => {
    selected.clear(), offset = 0, drawList();
  }, $("q").addEventListener("input", () => {
    if (offset = 0, listY = 0, ui.fx.search($("q").closest(".search")), listing.hidden || !reader.hidden) {
      location.hash = "browse";
      return;
    }
    drawList(), scrollY > $("home").offsetTop + 80 && scrollTo(0, 0);
  }), $("index").innerHTML = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((c) => '<button data-letter="' + c + '" aria-label="Titles starting with ' + (c === "#" ? "a number or symbol" : c) + '">' + c + "</button>").join(""), $("index").onclick = (e) => {
    const letter = e.target.dataset.letter;
    if (!letter) return;
    $("order").value = "az";
    const at = compute().findIndex((x) => letter === "#" ? !/^[a-z]/i.test(x.name) : x.name[0].toUpperCase() === letter);
    if (at < 0) return ui.toast("No titles under " + letter);
    offset = Math.floor(at / limit) * limit, drawList();
    for (const b of $("index").children) b.classList.toggle("on", b === e.target);
    $("results").scrollIntoView({ block: "start" });
  }, $("random").onclick = () => {
    const pool = data.slice(0, 2500).filter((x2) => !kinds.includes(mode) || x2.kind === mode);
    if (!pool.length) return;
    const any = () => pool[Math.floor(Math.random() * pool.length)], x = any();
    ui.fx.roll(Array.from({ length: 9 }, () => any().cover), () => ui.pick({
      name: x.name,
      cover: x.cover,
      href: "#title/" + x.id,
      meta: [x.kind, x.status, x.ch ? "Ch. " + x.ch : ""].filter(Boolean).join(" \xB7 ")
    }));
  }, window.otakuManga = {
    draw: drawList,
    page(step2, keepPosition) {
      offset += step2 * limit, drawList(), ui.fx.page($(step2 > 0 ? "newer" : "older"), step2), keepPosition || $("results").scrollIntoView({ block: "start" });
    }
  };
  async function init() {
    const [seeds, db] = await Promise.all(["/manga/library", "/manga/catalog"].map(async (url) => (await otakuWeb.request(url)).json())), seed = new Map(seeds.map((x) => [x.id, x])), genres = /* @__PURE__ */ new Set();
    data = db.map(([id, name, path, tags, kind, status, ch, pop, aka, provider, lang = "en"], i) => {
      for (const t of tags) kinds.includes(t) || genres.add(t);
      const item = seed.get(id) || {}, x = {
        ...item,
        id,
        name,
        lang,
        rank: i + 1,
        provider: provider === "D" ? "MangaDex" : provider === "K" ? "Auto" : "",
        cover: path,
        tags,
        kind,
        status,
        ch: item.B?.nums.at(-1) || ch,
        pop,
        key: [name, ...aka, id == "11" ? "\u043D\u0430\u0440\u0443\u0442\u043E" : id == "13" ? "\u0432\u0430\u043D \u043F\u0438\u0441" : ""].map(clean).join("|")
      };
      return books.set(id, x), x;
    });
    for (const l of [...new Set(data.map((x) => x.lang))].sort()) l !== "en" && $("lang").add(new Option(l.toUpperCase(), l));
    for (const state of ["Hiatus", "Cancelled"]) $("state").add(new Option(state, state));
    for (const name of [...genres].sort()) {
      const label = document.createElement("label"), box = document.createElement("input");
      box.type = "checkbox", box.value = name, label.append(box, document.createTextNode(name)), $("genrelist").append(label);
    }
    $("q").placeholder = "Search " + num(data.length) + " titles", feed.setup({ list: () => mine, recent: () => mem, find, finished: isDone, marks: (id) => done[id], update(id, record, { chapters }) {
      const book = find(id);
      !book || active === book || detail.hidden === !1 || (record.listed && (book.ch = record.listed), book.B?.nums && (book.B.nums = [.../* @__PURE__ */ new Set([...book.B.nums, ...chapters])].sort(window.otakuSignals.order)), memo.key = null, mem[id] && isDone(id, mem[id].n) && resync());
    } }), badge(), window.onhashchange = () => route(), route(!0);
  }
  init().catch(() => {
    grid.removeAttribute("aria-busy"), grid.innerHTML = '<p class="empty">Could not load the library. Reload to try again.</p>', document.querySelector("#hero .hero-meta").textContent = "The library did not load.";
  });
})();
