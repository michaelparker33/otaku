(() => {
  "use strict";
  const $ = (id) => document.getElementById(id), ui = window.otakuUI, { esc, num, store } = ui, feed = window.otakuFeed, detail = $("anime-detail"), listing = $("anime-list"), grid = $("grid"), formats = { TV: "TV", MOVIE: "Movies", ONA: "ONA", OVA: "OVA", SPECIAL: "Specials", TV_SHORT: "Shorts", MUSIC: "Music" }, states = { RELEASING: "Airing", FINISHED: "Completed", NOT_YET_RELEASED: "Upcoming", HIATUS: "On hiatus", CANCELLED: "Cancelled" }, seasons = { WINTER: "Winter", SPRING: "Spring", SUMMER: "Summer", FALL: "Fall" }, sorts = { POPULARITY_DESC: "Most popular", TRENDING_DESC: "Trending", SCORE_DESC: "Top rated", NEWEST: "Newest", TITLE: "Title A\u2013Z" }, labels = Object.fromEntries(ui.statuses.anime), tag = (x) => ({ MOVIE: "Movie", SPECIAL: "Special", TV_SHORT: "TV short" })[x.format] || formats[x.format] || "Anime", period = (x) => [seasons[x.season], x.year].filter(Boolean).join(" "), date = (sec) => sec ? new Date(sec * 1e3).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "", join = (items2) => items2.filter(Boolean).join(" \xB7 "), facts = (x) => join([tag(x), x.year, x.count ? x.count + " ep" : states[x.status]]), still = (src, first = !1) => src ? `<img src="${esc(src)}" alt="" loading="${first ? "eager" : "lazy"}" decoding="async">` : "", routeOf = (x, number, special) => "#" + (special ? "special" : "episode") + "/" + x.id + "/" + number, spot = (id, number, special) => id + "/" + (special ? "s" : "e") + number, positions = () => episodePlayer.read(), records = (key) => {
    const value = store.get(key);
    for (const [id, x] of Object.entries(value)) (!x || typeof x != "object" || !x.id) && delete value[id];
    return value;
  };
  let saved = records("otaku-anime-saved"), recent = records("otaku-anime-recent");
  const known = /* @__PURE__ */ new Map(), sources = /* @__PURE__ */ new Map();
  function hasStream(id, number) {
    const hit = sources.get(id);
    return hit && Date.now() - hit.checked < 18e5 ? hit.numbers.has(number) : feed.available(id, number);
  }
  const note = (list) => {
    for (const x of list) x?.id && known.set(x.id, x);
  };
  function keep(what) {
    store.set("otaku-anime-" + what, what === "saved" ? saved : recent), what === "saved" && ui.count(Object.keys(saved).length);
  }
  function brief({ id, name, year: year2, season: season2, format: format2, status: status2, count, score, cover, tags }) {
    return { id, name, year: year2, season: season2, format: format2, status: status2, count, score, cover, tags };
  }
  function setList(x, list) {
    const now = Date.now();
    saved[x.id] = { ...brief(x), time: saved[x.id]?.time || now, list, updated: now }, keep("saved");
  }
  function unlist(id) {
    delete saved[id], keep("saved");
  }
  for (const x of Object.values(saved)) x.list || (x.list = recent[x.id]?.number != null ? "reading" : "plan", x.updated = x.time);
  keep("saved"), note(Object.values(recent)), note(Object.values(saved));
  let syncTimer;
  clubOnStorage((e) => {
    e.storageArea !== clubProfile || e.key && !/^otaku-(anime-saved|anime-recent|watch-v1)$/.test(e.key) || (e.key !== "otaku-watch-v1" && (saved = records("otaku-anime-saved"), recent = records("otaku-anime-recent"), note(Object.values(recent)), note(Object.values(saved)), ui.count(Object.keys(saved).length)), resync());
  });
  let stale = !1;
  function resync() {
    if (document.hidden) {
      stale = !0;
      return;
    }
    stale = !1, clearTimeout(syncTimer), syncTimer = setTimeout(() => {
      listing.hidden || (personal() ? drawBoard() : view === "All" && !seasonal && !$("q").value.trim() && drawHome());
    }, 400);
  }
  document.addEventListener("visibilitychange", () => {
    stale && resync();
  });
  function place(x, progress) {
    const last = recent[x.id];
    if (last?.number == null) return { ratio: 0, go: "#show/" + x.id, action: "Open show", line: join(["Not started", x.count ? x.count + " episodes" : states[x.status]]) };
    const pos = progress[spot(x.id, last.number, last.special)], total = x.count || 0, span = Math.max(total, last.aired || 0), word = last.special ? "SP " : "Ep. ", finished = !!pos?.done, next = finished && !last.special && hasStream(x.id, last.number + 1) ? last.number + 1 : 0, part = !finished && pos?.duration ? Math.min(1, pos.seconds / pos.duration) : 0;
    return {
      last,
      pos,
      finished,
      next,
      word: next ? "Ep. " : word,
      n: next || last.number,
      ratio: span && !last.special ? Math.max(0.02, Math.min(1, (last.number - 1 + (finished ? 1 : part)) / span)) : 0.02,
      go: next ? routeOf(x, next, !1) : finished ? "#show/" + x.id : routeOf(x, last.number, last.special),
      action: next ? "Next \xB7 Ep. " + next : finished ? "Open show" : "Continue \xB7 " + word + last.number,
      line: join([
        word + last.number + (total && !last.special ? " of " + total : ""),
        finished ? "Watched" : pos?.seconds ? episodePlayer.time(pos.seconds) + (pos.duration ? " / " + episodePlayer.time(pos.duration) : "") : "",
        ui.ago(last.time)
      ])
    };
  }
  function options(el, values) {
    el.replaceChildren(...Object.entries(values).map(([id, label]) => new Option(label, id)));
  }
  function select(id, label) {
    const el = document.createElement("select");
    return el.className = "chip", el.id = id, el.setAttribute("aria-label", label), el;
  }
  const season = $("lang"), status = $("state"), sort = $("order"), year = select("year", "Year");
  season.setAttribute("aria-label", "Airing season"), season.after(year);
  const current = (/* @__PURE__ */ new Date()).getFullYear();
  year.add(new Option("All years", ""));
  for (let y = current + 3; y >= 1900; y--) year.add(new Option(y, y));
  options(season, { "": "All seasons", ...seasons }), options(status, { "": "All statuses", ...states }), options(sort, sorts);
  const other = select("format", "More formats");
  options(other, { "": "More", ONA: "ONA", SPECIAL: "Specials", TV_SHORT: "Shorts", MUSIC: "Music" }), $("q").maxLength = 100;
  let view = "All", pageNumber = 1, format = "", genreList = [], chosen = /* @__PURE__ */ new Set(), items = [], active, activeUntil = 0, request = 0, debounce, lastList = "#browse", listY = 0, groups = /* @__PURE__ */ new Map(), progressOnly = !1, tab = "all", seasonal = !1;
  const views = { All: "browse", Watch: "watch", Saved: "saved", Recent: "history" }, names = { All: "browse", Watch: "watch", Saved: "saved", Recent: "recent" }, tabs = { "": "All", TV: "TV", MOVIE: "Movies", OVA: "OVA" }, quarters = Object.keys(seasons), personal = () => view === "Saved" || view === "Recent", instant = document.createElement("a");
  instant.className = "chip", instant.id = "watch-now", instant.innerHTML = '<i data-icon="play"></i><span>Watch now</span>', ui.icons(instant), $("filters").before(instant);
  const steps = document.createElement("div");
  steps.className = "season-steps", steps.innerHTML = '<button class="chip icon" aria-label="Previous season">\u2190</button><button class="chip icon" aria-label="Next season">\u2192</button>', $("pagehead").append(steps), steps.onclick = (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    const index = quarters.indexOf(season.value) + (button === steps.firstChild ? -1 : 1);
    year.value = Number(year.value) + Math.floor(index / 4), season.value = quarters[(index + 4) % 4], refresh();
  };
  function buildGenreList(genres) {
    !genres?.length || genreList.length === genres.length || (genreList = genres, $("genrelist").replaceChildren(...genres.map((g) => {
      const b = document.createElement("input"), label = document.createElement("label");
      return b.type = "checkbox", b.value = g.slug, b.checked = chosen.has(g.slug), label.append(b, document.createTextNode(g.name)), label;
    })));
  }
  function params() {
    const p = new URLSearchParams();
    for (const [key, value] of Object.entries({
      q: $("q").value.trim(),
      format,
      season: season.value,
      year: year.value,
      status: status.value,
      sort: sort.value === "POPULARITY_DESC" ? "" : sort.value,
      page: pageNumber === 1 ? "" : pageNumber
    })) value && p.set(key, value);
    for (const g of chosen) p.append("genre", g);
    return p;
  }
  function narrowed() {
    const p = params();
    return p.delete("page"), seasonal && (p.delete("season"), p.delete("year")), p;
  }
  function controls(total) {
    const q = $("q").value.trim();
    if (ui.view(seasonal ? "seasons" : names[view], { searching: !!q, filters: chosen.size - (seasonal ? 2 : 0) }), !personal()) {
      const stats = total == null ? [] : [[view === "Watch" ? "With video" : q ? "Matches" : "Titles", num(total)]];
      seasonal ? ui.pagehead({ kicker: "Season", title: seasons[season.value] + " " + year.value, stats }) : view === "Watch" ? ui.pagehead({ kicker: "Streaming", title: q ? "\u201C" + q + "\u201D" : "Watch now", stats }) : q && ui.pagehead({ kicker: "Search", title: "\u201C" + q + "\u201D", stats });
    }
    steps.hidden = !seasonal, steps.firstChild.disabled = +year.value == 1900 && season.value === "WINTER", steps.lastChild.disabled = +year.value === current + 3 && season.value === "FALL";
    const calendar = $("calendar"), calendarLabel = seasonal ? "All anime" : "Seasons";
    calendar.title = ui.translate?.(calendarLabel) || calendarLabel, calendar.setAttribute("aria-label", calendar.title), calendar.classList.toggle("current", seasonal), calendar.href = seasonal ? "#browse" : "#seasons", instant.href = view === "Watch" ? "#browse" : "#watch";
    const switchLabel = view === "Watch" ? "Full catalog" : "Watch now";
    instant.querySelector("span").textContent = ui.translate?.(switchLabel) || switchLabel;
    const held = $("tabs").contains(document.activeElement) ? document.activeElement : null, heldFormat = held?.dataset.format;
    $("tabs").innerHTML = Object.entries(tabs).map(([k, name]) => `<button class="chip ${format === k ? "on" : ""}" data-format="${k}" aria-pressed="${format === k}">${name}</button>`).join(""), $("tabs").append(other), held === other ? other.focus() : heldFormat != null && $("tabs").querySelector('[data-format="' + heldFormat + '"]')?.focus(), other.value = Object.hasOwn(tabs, format) ? "" : format, other.classList.toggle("on", !!other.value), $("glabel").textContent = chosen.size ? "Genres \xB7 " + chosen.size : "Genres", $("clear").hidden = !narrowed().size, $("chips").replaceChildren(...[...chosen].map((g) => {
      const b = document.createElement("button");
      return b.className = "chip", b.textContent = (genreList.find((t) => t.slug === g)?.name || g) + " \xD7", b.onclick = () => {
        chosen.delete(g), refresh();
      }, b;
    }));
    for (const b of $("genrelist").querySelectorAll("input")) b.checked = chosen.has(b.value);
  }
  function card(x, i, base, progress) {
    const p = recent[x.id]?.number != null ? place(x, progress) : null;
    return ui.card({
      id: x.id,
      href: "#show/" + x.id,
      name: x.name,
      cover: x.cover,
      index: i,
      listed: !!saved[x.id],
      meta: p ? p.action : join([x.mapped && view !== "Watch" ? "\u25B6 Video" : "", facts(x)]),
      rank: base != null && base + i < 99 ? base + i + 1 : 0,
      progress: p ? Math.max(0.02, p.ratio) : 0
    });
  }
  function pending(busy) {
    grid.inert = busy, busy ? grid.setAttribute("aria-busy", "true") : grid.removeAttribute("aria-busy");
  }
  function paint(result) {
    const { size, page } = result, progress = positions();
    items = result.items, note(items), buildGenreList(result.genres), controls(page.total);
    const ranked = view === "All" && !seasonal && !narrowed().size;
    $("count").textContent = num(page.total) + (page.total === 1 ? " title" : " titles"), grid.innerHTML = items.map((x, i) => card(x, i, ranked ? (page.page - 1) * size : null, progress)).join("") || '<p class="empty">No matches. Try another title or clear the filters.</p>', pending(!1), ui.fx.reveal(grid);
    const pages = Number(page.lastPage) || 1, jumping = document.activeElement?.id === "jump";
    $("pager").hidden = pages <= 1, $("range").innerHTML = `<label>Page <input id="jump" type="number" min="1" max="${pages}" value="${Number(page.page) || 1}"> of ${num(pages)}</label>`, jumping && $("jump").focus(), $("jump").onchange = () => {
      const n = Number($("jump").value);
      n > 0 && Number.isInteger(n) && n <= pages ? go(n) : $("jump").value = pageNumber;
    }, $("older").disabled = page.page <= 1, $("newer").disabled = !page.hasNextPage;
  }
  async function fetchJSON(path) {
    let response;
    try {
      response = await otakuWeb.request("/local/anime/" + path);
    } catch {
      throw Error("The provider could not be reached.");
    }
    const value = await response.json();
    if (!response.ok) throw Error(value.error || "Taizen is unavailable right now.");
    return value;
  }
  function failed(target, message, retry) {
    const box = document.createElement("div"), b = document.createElement("button");
    box.className = "empty", box.setAttribute("role", "alert"), b.className = "chip", b.textContent = "Try again", b.onclick = retry, box.append(message + " ", b), target.replaceChildren(box);
  }
  function rowOf(x, progress) {
    const p = place(x, progress);
    return { id: x.id, name: x.name, cover: x.cover, href: "#show/" + x.id, status: saved[x.id]?.list, progress: p.ratio, line: p.line, go: p.go, action: p.action };
  }
  function drawBoard() {
    const term = $("q").value.toLocaleLowerCase().trim(), match = (x) => !term || x.name.toLocaleLowerCase().includes(term), progress = positions(), watched = num(Object.values(progress).filter((p) => p.done).length);
    if (controls(), view === "Saved") {
      const entries = Object.values(saved), count = (list) => entries.filter((x) => x.list === list).length, strip = [{ id: "all", label: "All", count: entries.length }, ...ui.statuses.anime.map(([id, label]) => ({ id, label, count: count(id) }))], time = (x) => Math.max(recent[x.id]?.time || 0, x.updated || x.time || 0), rows = entries.filter((x) => (tab === "all" || x.list === tab) && match(x)).sort((a, b) => time(b) - time(a));
      ui.pagehead({ kicker: "Anime", title: "My list", stats: [["Titles", num(entries.length)], ["Watching", num(count("reading"))], ["Completed", num(count("done"))], ["Episodes watched", watched]] }), ui.board({
        tabs: strip,
        active: tab,
        rows: rows.map((x) => rowOf(x, progress)),
        options: ui.statuses.anime,
        empty: entries.length ? term ? "Nothing on your list matches that." : "Nothing under " + labels[tab] + " yet." : "Your list is empty. Press + on any cover to add it."
      });
    } else {
      const rows = Object.values(recent).filter(match).sort((a, b) => b.time - a.time);
      ui.pagehead({ kicker: "Anime", title: "History", stats: [["Shows opened", num(Object.keys(recent).length)], ["Episodes watched", watched]] }), ui.board({ rows: rows.map((x) => rowOf(x, progress)), options: ui.statuses.anime, empty: term ? "Nothing in your history matches that." : "Shows you open will appear here." });
    }
  }
  $("board").addEventListener("click", (e) => {
    const t = e.target.closest("[data-tab]"), r = e.target.closest("[data-remove]");
    if (t && (tab = t.dataset.tab, drawBoard()), !r) return;
    const id = r.dataset.remove;
    view === "Saved" ? (unlist(id), ui.toast("Removed from My list")) : (delete recent[id], keep("recent"), ui.toast("Removed from History")), drawBoard();
  }), $("board").addEventListener("change", (e) => {
    const s = e.target.closest("[data-status]"), x = s && known.get(+s.dataset.status);
    !x || !s.value || (ui.fx.status(s.closest(".chip")), ui.toast((saved[x.id] ? "Moved to " : "Added to My list \xB7 ") + labels[s.value]), setList(x, s.value), setTimeout(() => {
      !listing.hidden && personal() && drawBoard();
    }, ui.fx.calm() ? 0 : 380));
  }), document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-save]");
    if (!b) return;
    e.preventDefault();
    const id = +b.dataset.save, x = known.get(id);
    if (!x) return;
    const on = !saved[id];
    on ? setList(x, recent[id]?.number != null ? "reading" : "plan") : unlist(id), ui.fx.save(b, on), ui.toast(on ? "Added to My list" : "Removed from My list");
    for (const el of document.querySelectorAll('[data-save="' + id + '"]'))
      el.classList.toggle("yes", on), el.setAttribute("aria-pressed", String(on)), el.setAttribute("aria-label", (on ? "Remove " : "Save ") + x.name);
  });
  const probe = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.naturalWidth > 300 ? src : null), img.onerror = () => resolve(null), img.src = src;
  }), keyArt = async (id) => await probe("https://taizen.moe/i/a/" + id + "/art") || await probe("https://taizen.moe/i/a/" + id + "/banner");
  function lead(x, progress, pick) {
    const hero = $("hero"), p = place(x, progress);
    hero.dataset.id = x.id, ui.hero({
      kicker: pick ? "Streaming now" : p.next ? "Up next" : p.finished ? "Watched" : "Continue watching",
      name: x.name,
      href: "#show/" + x.id,
      art: x.cover,
      blow: !0,
      cover: x.cover,
      sfx: pick ? "\u30C9\u30F3" : "\u30B4\u30B4\u30B4",
      meta: join([tag(x), period(x), states[x.status]]),
      numeral: pick ? x.count ? { label: "Eps.", value: String(x.count), of: x.score ? "\u2605 " + x.score + "%" : "" } : null : { label: p.word, value: String(p.n), of: x.count && p.word === "Ep. " ? "of " + x.count : "" },
      progress: pick ? null : p.ratio,
      sub: pick ? "" : join([p.finished ? p.word + p.last.number + " watched" : p.pos?.seconds ? "At " + episodePlayer.time(p.pos.seconds) : "", ui.ago(p.last.time)]),
      cta: pick || p.finished && !p.next ? { small: "Open the", big: "Show", href: "#show/" + x.id } : { small: p.next ? "Next" : "Resume", big: p.word + p.n, href: p.go },
      links: [...pick ? [] : [{ label: "All episodes", href: "#show/" + x.id }], { label: "Watch now", href: "#watch" }]
    }), keyArt(x.id).then((src) => {
      const art = hero.querySelector(".hero-art");
      !src || !art || hero.dataset.id !== String(x.id) || (art.classList.remove("blow"), art.innerHTML = '<img alt="" src="' + esc(src) + '">', hero.querySelector(".hero-cover")?.remove());
    });
  }
  let trending = null, trendingAt = 0, homeSeq = 0, homeDrawn = !1;
  async function watchPicks() {
    const base = "list?shelf=watch&sort=TRENDING_DESC", first = await fetchJSON(base), more = await Promise.all(Array.from({ length: first.page.lastPage - 1 }, (_, i) => fetchJSON(base + "&page=" + (i + 2))));
    return [first, ...more].flatMap((page) => page.items.filter((x) => x.mapped));
  }
  function ensureHome() {
    homeDrawn || view !== "All" || seasonal || $("q").value.trim() || (homeDrawn = !0, drawHome());
  }
  async function drawHome() {
    const seq = ++homeSeq, progress = positions(), started = Object.values(recent).filter((x) => x.number != null).sort((a, b) => b.time - a.time);
    if (started.length && lead(started[0], progress), ui.also("Also open", started.slice(1, 5).map((x) => {
      const p = place(x, progress);
      return { name: x.name, cover: x.cover, href: p.go, progress: p.ratio, line: join([p.next ? "Next \xB7 Ep. " + p.next : p.word + p.last.number, ui.ago(p.last.time)]) };
    })), !trending || Date.now() - trendingAt > 6e5)
      try {
        trending = await watchPicks(), trendingAt = Date.now(), note(trending);
      } catch {
        trending = trending || [];
      }
    if (seq === homeSeq) {
      if (!started.length)
        if (trending.length) lead(trending[(/* @__PURE__ */ new Date()).getDate() % Math.min(10, trending.length)], progress, !0);
        else {
          const line = document.querySelector("#hero.mast .hero-meta");
          line && (line.textContent = "The collection is below.");
        }
      feed.home(trending), ui.chart({ kicker: "Streaming now", title: "Top ten", items: trending.slice(0, 10).map((x) => ({ name: x.name, cover: x.cover, href: "#show/" + x.id, meta: join([x.score ? "\u2605 " + x.score + "%" : "", x.year]) })) });
    }
  }
  $("random").disabled = !1, $("dice-note").textContent = "One roll, one show. No scrolling required.", $("random").onclick = async () => {
    const button = $("random");
    let pool = trending || [];
    if (button.disabled = !0, !pool.length) try {
      pool = await watchPicks();
    } catch {
    }
    if (button.disabled = !1, !pool.length) return ui.toast("Couldn\u2019t load shows with video. Try again.");
    note(pool);
    const any = () => pool[Math.floor(Math.random() * pool.length)], x = any();
    ui.fx.roll(Array.from({ length: 9 }, () => any().cover).filter(Boolean), () => ui.pick({ name: x.name, cover: x.cover, href: "#show/" + x.id, meta: facts(x) }));
  };
  async function loadList(restore = !1) {
    const seq = ++request;
    if (personal()) {
      drawBoard(), restore && scrollTo(0, listY);
      return;
    }
    controls(), ensureHome(), pending(!0), $("pager").hidden = !0, $("count").textContent = "Loading titles\u2026", items.length || grid.replaceChildren();
    try {
      const result = await fetchJSON("list?" + (view === "Watch" ? "shelf=watch&" : "") + params());
      if (seq !== request) return;
      if (pageNumber > 1 && !result.items.length) {
        go(1);
        return;
      }
      paint(result), restore && scrollTo(0, listY);
    } catch (e) {
      if (seq !== request) return;
      $("count").textContent = "", pending(!1), failed(grid, e.message, () => loadList());
    }
  }
  function refresh(delay = 0, reset = !0) {
    reset && (pageNumber = 1);
    const p = params();
    (!season.value || !year.value) && (seasonal = !1), lastList = "#" + (seasonal ? "seasons" : views[view]) + (p.size ? "?" + p : ""), history.replaceState(null, "", lastList), clearTimeout(debounce), request++, delay ? (controls(), pending(!0), debounce = setTimeout(loadList, delay)) : loadList();
  }
  function go(n, keepPosition = !1) {
    pageNumber = n, refresh(0, !1), keepPosition || $("results").scrollIntoView({ block: "start" });
  }
  window.page = (d, keepPosition) => {
    ui.fx.page($(d > 0 ? "newer" : "older"), d), go(Math.max(1, pageNumber + d), keepPosition);
  }, $("tabs").onclick = (e) => {
    const b = e.target.closest("[data-format]");
    b && (format = b.dataset.format, refresh());
  }, other.onchange = () => {
    format = other.value, refresh();
  }, $("q").addEventListener("input", () => {
    if (ui.fx.search($("q").closest(".search")), listing.hidden) {
      const to = "#browse?q=" + encodeURIComponent($("q").value);
      location.hash.startsWith("#browse?q=") ? location.replace(to) : location.hash = to;
      return;
    }
    refresh(personal() ? 0 : 320), scrollY > $("home").offsetTop + 80 && scrollTo(0, 0);
  });
  for (const field of [year, season, sort, status]) field.onchange = () => refresh();
  $("genrelist").onchange = (e) => {
    const c = e.target;
    c.checked ? chosen.add(c.value) : chosen.delete(c.value), refresh();
  }, $("resetGenres").onclick = () => {
    chosen.clear(), refresh();
  }, $("clear").onclick = () => {
    $("q").value = "", format = "", status.value = "", sort.value = "POPULARITY_DESC", chosen.clear(), seasonal || (season.value = year.value = ""), refresh();
  };
  function statusPick(x) {
    return `<label class="status-pick"><span>My list</span><span class="chip sort"><select id="my-status"><option value="">Not on my list</option>${ui.statuses.anime.map(([value, label]) => `<option value="${value}" ${saved[x.id]?.list === value ? "selected" : ""}>${label}</option>`).join("")}</select></span></label>`;
  }
  function bindStatus(x) {
    const el = $("my-status");
    el && (el.onchange = () => {
      const listed = !!saved[x.id];
      ui.fx.status(el.closest(".chip")), el.value ? (setList(x, el.value), ui.toast(listed ? "Moved to " + labels[el.value] : "Added to My list \xB7 " + labels[el.value])) : (unlist(x.id), ui.toast("Removed from My list"));
    });
  }
  function progressLine(p) {
    if (!p?.duration) return "";
    const value = p.done ? 100 : Math.max(0, Math.min(100, Math.round(100 * p.seconds / p.duration)));
    return Number.isFinite(value) ? `<i class="watch-progress" style="width:${value}%"></i>` : "";
  }
  function showScreen(x) {
    const last = recent[x.id], resume = last?.number != null && (last.special ? x.specials : x.episodes).find((ep) => ep.number === last.number);
    let macOnly = /* @__PURE__ */ new Set(), available = null, unchecked = /* @__PURE__ */ new Set();
    const progress = positions(), first = x.episodes.find((row) => !row.scheduled && row.number > 0), target = resume && !resume.scheduled ? resume : first, progressOf = (row, special) => progress[spot(x.id, row.number, special)], pos = target && progressOf(target, target === resume && last.special), next = pos?.done && target === resume && !last.special ? x.episodes.find((row) => !row.scheduled && row.number > target.number) : null, play = next || target, bonus = !!(play && play === resume && last.special), action = next ? "Next" : pos?.done ? "Replay" : pos?.seconds ? "Resume" : "Play", seen = x.episodes.filter((row) => progressOf(row, !1)?.done).length, lang = [x.sub ? "EN sub \xB7 " + x.sub : "", x.dub ? "EN dub \xB7 " + x.dub : ""].filter(Boolean), text = x.description?.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
    detail.innerHTML = `<div class="detail-bar"><a href="${esc(lastList)}" class="chip">\u2190 Back</a></div>
  <article class="feature" id="feature">${ui.splash({
      feature: !0,
      kicker: join([tag(x), period(x), states[x.status]]),
      name: x.name,
      art: x.art || x.cover,
      artFallback: x.art ? x.cover : "",
      blow: !x.art,
      cover: x.cover,
      sfx: "\u30C9\u30C9\u30C9",
      tags: x.genres.slice(0, 7),
      stats: [["Score", x.score ? x.score + "%" : "\u2014"], ["Episodes", x.count ? num(x.count) : "\u2014"], ["Watched", num(seen)], ...x.duration ? [["Runtime", x.duration + " min"]] : []],
      progress: x.episodes.length ? seen / x.episodes.length : null,
      sub: join([x.studio, !next && pos?.seconds && !pos.done ? "Left off at " + episodePlayer.time(pos.seconds) : ""]),
      cta: play && x.episodes.length ? { small: "Checking", big: "Video", href: "" } : null,
      extra: statusPick(x) + '<div class="score" id="score"><span>Your rating</span></div>'
    })}</article>
  <section class="story" id="story">${x.partial ? '<p class="partial" role="status">Some season and provider details are unavailable. <button class="chip" id="retry-family">Retry</button></p>' : ""}
    <h2 class="label">${x.format === "MOVIE" ? "About the film" : "Story"}</h2>
    <p class="about">${esc(text || "No synopsis available yet.")}</p>
    <aside>${chapterGuide(x, resume && !last.special ? resume : null)}${x.next ? `<span class="label">Next episode</span><p class="facts">Episode ${esc(x.next.episode)} \xB7 ${date(x.next.airingAt)}</p>` : ""}
      ${lang.length ? `<span class="label">Listed by Taizen</span><p class="facts">${lang.map(esc).join(" / ")} \xB7 Stream languages vary</p>` : ""}
      ${x.family.length > 1 ? `<label class="status-pick"><span>Seasons &amp; extras</span><span class="chip sort"><select id="family">${x.family.map((t) => `<option value="${esc(t.id)}" ${t.id === x.id ? "selected" : ""}>${esc(join([t.year, tag(t), t.name]))}</option>`).join("")}</select></span></label>` : ""}
    </aside></section>
  <section class="chapters" id="guide">
    <div class="chapters-head"><h2 class="lettering mid">Episodes</h2><p id="matches" role="status"></p>
      <div class="actions"><div id="kinds"></div><label class="chip sort" hidden><select id="block" aria-label="Episode range"></select></label></div></div>
    <div id="episodes"></div>
    <p class="legend"><span><i></i>Not watched</span><span><i class="read"></i>Watched</span><span><i class="here"></i>Where you are</span></p>
  </section>`;
    const feature = $("feature");
    ui.fit(feature), ui.fx.enter(feature), ui.fx.rating($("score"), "otaku-anime-rating-" + x.id), bindStatus(x), $("retry-family") && ($("retry-family").onclick = () => route()), $("family") && ($("family").onchange = (e) => {
      location.hash = "show/" + e.target.value;
    });
    const prefs = groups.get(x.id) || { special: resume ? !!last.special : !x.episodes.length && !!x.specials.length, start: 0 };
    resume && !groups.has(x.id) && (prefs.start = Math.floor((prefs.special ? x.specials : x.episodes).indexOf(resume) / 24) * 24);
    function buildGuide(arrive) {
      const rows = prefs.special ? x.specials : x.episodes, word = prefs.special ? "SP" : "Ep.";
      prefs.start >= rows.length && (prefs.start = 0), groups.set(x.id, prefs), $("kinds").innerHTML = x.specials.length ? ["Regular", "Specials"].map((name, i) => `<button data-kind="${i}" class="chip ${!!i === prefs.special ? "on" : ""}" aria-pressed="${!!i === prefs.special}">${name} \xB7 ${i ? x.specials.length : x.episodes.length}</button>`).join("") : "";
      const block = $("block");
      block.replaceChildren();
      for (let i = 0; i < rows.length; i += 24) {
        const end = rows[Math.min(i + 23, rows.length - 1)].number;
        block.add(new Option("Ep. " + rows[i].number + " \u2013 " + end, i));
      }
      block.value = prefs.start, block.closest("label").hidden = rows.length <= 24, $("episodes").innerHTML = rows.slice(prefs.start, prefs.start + 24).map((ep, i) => {
        const here = last?.number === ep.number && !!last.special === prefs.special, watched = progressOf(ep, prefs.special), matched = !prefs.special && available?.has(ep.number), check = !prefs.special && unchecked.has(ep.number), missing = prefs.special || available && !matched && !check, state = ep.scheduled ? "Upcoming" : !prefs.special && macOnly.has(ep.number) ? "Play on Mac" : check ? "Check stream" : missing ? "No stream" : watched?.done ? "Watched" : here ? "Continue" : "";
        return `<a class="episode-card ${here ? "here" : ""} ${watched?.done ? "seen" : ""} ${matched ? "ready" : ""}" style="--i:${i % 12}" href="${esc(!prefs.special && macOnly.has(ep.number) ? "/otaku/mac/#anime/episode/" + x.id + "/" + ep.number : routeOf(x, ep.number, prefs.special))}">
      <span class="still">${still(ep.image || x.art || x.cover)}<b>${word} ${esc(ep.number)}</b>${state ? "<em>" + state + "</em>" : ""}${progressLine(watched)}</span>
      <strong data-raw>${esc(ep.name || (ep.scheduled ? "Title to be announced" : x.name))}</strong><small>${esc(join([date(ep.airing), ep.runtime ? ep.runtime + " min" : ""]))}</small></a>`;
      }).join("") || `<p class="empty">${x.status === "NOT_YET_RELEASED" ? "The episode guide will appear when the schedule is available." : "Taizen has no episode details for this title yet."}</p>`, arrive && ui.fx.reveal($("episodes"));
    }
    $("kinds").onclick = (e) => {
      const b = e.target.closest("[data-kind]");
      b && (prefs.special = b.dataset.kind === "1", prefs.start = 0, buildGuide(!0), $("kinds").querySelector('[data-kind="' + b.dataset.kind + '"]')?.focus());
    }, $("block").onchange = (e) => {
      prefs.start = Number(e.target.value), buildGuide(!0);
    }, buildGuide(!0);
    const matches = $("matches"), cta = feature.querySelector(".burst");
    cta && (cta.removeAttribute("href"), cta.setAttribute("aria-disabled", "true")), x.episodes.length && (matches.textContent = "Checking streams\u2026", otakuWeb.request("/local/video/guide/" + x.id).then((r) => r.ok ? r.json() : Promise.reject()).then((data) => {
      if (!matches.isConnected) return;
      const { numbers } = data;
      if (macOnly = new Set(data.desktop), available = new Set(numbers), unchecked = new Set(data.unchecked), sources.set(x.id, { checked: Date.now(), numbers: available }), matches.textContent = available.size ? num(available.size) + " of " + num(x.episodes.length) + " with video" : unchecked.size ? "Select an episode to check its stream" : "No matching streams", cta) {
        const direct = !bonus && available.has(play.number), replay = !direct && next && resume && available.has(resume.number), number = direct ? play.number : replay ? resume.number : numbers[0];
        if (number)
          cta.href = routeOf(x, number, !1), cta.removeAttribute("aria-disabled"), cta.querySelector("small").textContent = direct ? action : replay ? "Replay" : "Play", cta.querySelector("b").textContent = "Ep. " + number;
        else if (macOnly.size) {
          const n = macOnly.has(play.number) ? play.number : [...macOnly][0];
          cta.href = "/otaku/mac/#anime/episode/" + x.id + "/" + n, cta.removeAttribute("aria-disabled"), cta.querySelector("small").textContent = "Play on", cta.querySelector("b").textContent = "Mac", matches.textContent = macOnly.size + " episodes in the Mac app";
        } else unchecked.size ? cta.remove() : (cta.querySelector("small").textContent = "No", cta.querySelector("b").textContent = "Stream");
      }
      buildGuide(!1);
    }).catch(() => {
      matches.isConnected && (matches.textContent = "Video lookup failed. Select an episode to retry.", cta?.remove());
    }));
  }
  function chapterGuide(x, ep) {
    const query = new URLSearchParams({ title: x.name, show: String(x.id) });
    return ep && query.set("ep", String(ep.number)), '<a class="chip" href="/otaku/manga/#guide?' + esc(query.toString()) + '">Anime to manga \u2192</a>';
  }
  function episodeScreen(x, ep, special) {
    const rows = special ? x.specials : x.episodes, i = rows.indexOf(ep), label = special ? "Special" : "Episode";
    let macQueue = /* @__PURE__ */ new Set();
    const at = (row) => macQueue.has(row.number) ? "/otaku/mac/#anime/episode/" + x.id + "/" + row.number : routeOf(x, row.number, special), prev = rows[i - 1], next = rows[i + 1], poster = ep.image || x.art || x.cover, progress = positions();
    let start = Math.floor(i / 24) * 24, available = null, unchecked = /* @__PURE__ */ new Set();
    groups.set(x.id, { special, start }), detail.innerHTML = `<div class="detail-bar watch-nav">
    <a href="#show/${x.id}" class="chip">\u2190 All episodes</a>
    <a href="#show/${x.id}" class="watch-title" data-raw>${esc(x.name)}</a>
    <div class="transport">${prev ? `<a class="btn line" aria-label="Previous episode" href="${at(prev)}">\u2190 Prev</a>` : ""}
    ${next ? `<a class="btn" aria-label="Next episode" href="${at(next)}">Next \u2192</a>` : ""}</div>
    </div>
    <section id="watchroom">
      <div class="screen">
        <div id="stage" data-poster="${esc(poster)}">
          ${still(poster, !0)}
          <div id="screen-media"></div>
          <div id="screen-status" role="status"><span id="screen-message">${ep.scheduled ? esc(date(ep.airing) ? "Airs " + date(ep.airing) : "Coming soon") : ""}</span>
            <button id="screen-button" class="btn" hidden></button>
            <button id="stay" class="chip" hidden>Stay here</button></div>
          <span id="seek-note" hidden aria-hidden="true"></span>
        </div>
        <div class="play-strip" id="play-strip" hidden>
          <button type="button" id="seek-back" aria-label="Back ten seconds">\u221210s</button>
          <button type="button" id="seek-forward" aria-label="Forward ten seconds">+10s</button>
          <span id="watch-progress"></span>
          <select id="watch-speed" aria-label="Playback speed">
            <option value="0.75">0.75\xD7</option><option value="1">1\xD7</option><option value="1.25">1.25\xD7</option>
            <option value="1.5">1.5\xD7</option><option value="1.75">1.75\xD7</option><option value="2">2\xD7</option>
          </select>
        </div>
        <div class="screen-tools" ${ep.scheduled ? "hidden" : ""}>
          <select id="source-select" aria-label="Audio and video source" hidden></select>
          <button id="captions" aria-label="English captions" aria-pressed="false" hidden>CC</button>
          <button id="video-retry" title="Reload episode" aria-label="Reload episode">\u21BB</button>
          <label><input type="checkbox" id="auto-next"> Auto-next</label>
          <button id="cinema" aria-pressed="false">Theater</button>
        </div>
      </div>
      <aside class="up-list" aria-label="Episode list">
        <div class="up-head"><strong>${label}s <span>${num(rows.length)}</span></strong>
          <select id="page-range" aria-label="Episode range" ${rows.length <= 24 ? "hidden" : ""}></select>
        </div>
        <div id="up-next"></div>
      </aside>
    </section>
    <div class="watch-info"><article>
      <span class="tag">${esc(join([label + " " + ep.number, ep.runtime ? ep.runtime + " min" : "", date(ep.airing)]))}</span>
      <h1 class="lettering" data-raw data-len="${Math.max(3, ui.size(ep.name || x.name))}">${esc(ep.name || x.name)}</h1>
      <p class="about">${esc(ep.overview || "")}</p>
      </article><aside>${statusPick(x)}${chapterGuide(x, special ? null : ep)}
        ${ep.scheduled ? "" : '<label class="open-video chip">Open video<input type="file" accept="video/*" id="open-video" aria-label="Play a video from this device"></label>'}
      </aside>
    </div>`, bindStatus(x);
    const ranges = $("page-range");
    for (let j = 0; j < rows.length; j += 24) ranges.add(new Option(rows[j].number + " \u2013 " + rows[Math.min(j + 23, rows.length - 1)].number, j));
    function paintQueue() {
      ranges.value = start, $("up-next").innerHTML = rows.slice(start, start + 24).map((row) => {
        const pos = progress[spot(x.id, row.number, special)], caption = row.scheduled ? "Upcoming" : macQueue.has(row.number) ? "Play on Mac" : unchecked.has(row.number) ? "Check stream" : available && !available.has(row.number) ? "No stream" : row === ep ? "Selected" : pos?.done ? "Watched" : label + " " + row.number;
        return `<a class="up-item ${pos?.done ? "seen" : ""}" ${row === ep ? 'aria-current="true"' : ""} href="${at(row)}">
        <span class="still">${still(row.image || x.art || x.cover)}${progressLine(pos)}</span>
        <span><small>${row === ep ? label + " " + row.number + " \xB7 " : ""}${caption}</small><strong data-raw>${esc(row.name || label + " " + row.number)}</strong></span>
      </a>`;
      }).join("");
      const selected = $("up-next").querySelector("[aria-current]");
      $("up-next").scrollTop = selected ? selected.offsetTop - 8 : 0;
    }
    ranges.onchange = () => {
      start = Number(ranges.value), paintQueue();
    }, paintQueue(), ep.scheduled || episodePlayer.mount({
      id: x.id,
      episode: ep,
      special,
      next: next && !next.scheduled && next.number === ep.number + 1 ? at(next) : null,
      onIndex(numbers, pending2, desktop) {
        macQueue = new Set(special ? [] : desktop), available = new Set(numbers), unchecked = new Set(pending2);
        for (const link of detail.querySelectorAll(".transport a")) {
          const number = Number(link.hash.split("/").at(-1));
          macQueue.has(number) && (link.href = "/otaku/mac/#anime/episode/" + x.id + "/" + number), link.hidden = !available.has(number) && !unchecked.has(number) && !macQueue.has(number);
        }
        paintQueue();
      },
      onPlay() {
        const item = recent[x.id];
        item && (item.number = ep.number, item.special = special, item.time = Date.now(), !special && available && sources.set(x.id, { checked: Date.now(), numbers: available }), keep("recent"));
      },
      // A finished episode puts the show on My list, and the last one completes it.
      onDone() {
        const final = !special && !next && x.status === "FINISHED", listed = saved[x.id]?.list, to = !listed || listed === "plan" ? final ? "done" : "reading" : final && listed !== "done" ? "done" : "";
        to && setList(x, to), ui.toast(join([(special ? "SP " : "Ep. ") + ep.number + " watched", to === "done" ? "series completed" : listed ? to ? "moved to Watching" : "" : "added to My list"]));
        const pick = $("my-status");
        pick && saved[x.id] && (pick.value = saved[x.id].list), ui.fx.clear($("stage"));
      }
    });
  }
  async function show(id, kind, n) {
    const seq = ++request, fresh = active?.id === id && !active.partial && Date.now() < activeUntil;
    fresh || (detail.innerHTML = '<p class="empty" role="status">Loading show\u2026</p>'), scrollTo(0, 0);
    try {
      const x = fresh ? active : await fetchJSON("show/" + id);
      if (seq !== request) return;
      const old = recent[id], special = kind === "special", ep = kind === "show" ? null : (special ? x.specials : x.episodes).find((e) => e.number === n);
      if (kind !== "show" && !ep) throw Error("This episode is not listed.");
      if (!fresh) {
        const now = Date.now(), airtime = x.next?.airingAt * 1e3;
        activeUntil = Math.min(now + 300 * 1e3, airtime > now ? airtime : 1 / 0), active = x;
      }
      note([x]), document.title = x.name + (ep ? " \xB7 " + (special ? "Special " : "Episode ") + ep.number : "") + " \u2014 OTAKU", saved[id] && (saved[id] = { ...saved[id], ...brief(x) }, keep("saved"));
      const aired = x.episodes.reduce((top, e) => e.scheduled ? top : Math.max(top, Number(e.number) || 0), 0);
      recent[id] = { ...brief(x), aired, time: Date.now(), number: old?.number, special: old?.special };
      for (const r of Object.values(recent).sort((a, b) => b.time - a.time).slice(100)) delete recent[r.id];
      keep("recent"), ep ? episodeScreen(x, ep, special) : (showScreen(x), progressOnly && $("guide").scrollIntoView()), progressOnly = !1;
    } catch (err) {
      if (seq !== request) return;
      failed(detail, err.message, () => route());
      const back = document.createElement("a");
      back.className = "chip", back.textContent = "\u2190 Back", back.href = lastList, detail.prepend(back);
    }
  }
  detail.addEventListener("click", (e) => {
    e.target.closest('a[href^="#show/"]') && location.hash.match(/^#(episode|special)/) && (progressOnly = !0);
  });
  function route(initial) {
    episodePlayer.stop(), clearTimeout(debounce), listing.hidden || (listY = scrollY);
    const swap = () => {
      const hash = location.hash, [path, query] = hash.slice(1).split("?");
      if (feed.open(path === "updates"), path === "updates") {
        request++, homeSeq++, listing.hidden = detail.hidden = !0, detail.replaceChildren();
        return;
      }
      const target = /^(show|episode|special)\/([1-9]\d{0,8})(?:\/(\d{1,6}))?$/.exec(path);
      if (target)
        return listing.hidden = !0, detail.hidden = !1, show(+target[2], target[1], Number(target[3]));
      const restore = listing.hidden && (hash || "#browse") === lastList;
      listing.hidden = !1, detail.hidden = !0, detail.replaceChildren(), document.title = "OTAKU \u2014 Anime", view = Object.keys(views).find((k) => views[k] === path) || "All", lastList = hash || "#browse";
      const p = new URLSearchParams(query);
      for (const [el, key] of [[season, "season"], [status, "status"], [year, "year"], [sort, "sort"]])
        el.value = p.get(key) || el.options[0].value, el.selectedIndex < 0 && (el.selectedIndex = 0);
      const term = (p.get("q") || "").slice(0, 100);
      $("q").value.trim() !== term.trim() && ($("q").value = term), format = Object.hasOwn(formats, p.get("format")) ? p.get("format") : "", pageNumber = Math.min(500, Math.max(1, parseInt(p.get("page"), 10) || 1)), chosen = new Set(p.getAll("genre").filter((g) => /^[a-z0-9-]{1,48}$/.test(g)).slice(0, 25)), seasonal = path === "seasons", seasonal && (season.value || (season.value = quarters[Math.floor((/* @__PURE__ */ new Date()).getMonth() / 3)]), year.value || (year.value = current)), restore || scrollTo(0, 0), homeDrawn = !1, loadList(restore);
    };
    initial === !0 ? swap() : ui.wipe(swap);
  }
  history.scrollRestoration = "manual", ui.route = () => route(), addEventListener("hashchange", () => route()), feed.setup({
    list: () => saved,
    recent: () => recent,
    find: (id) => known.get(+id) || recent[id] || saved[id],
    update(id, record, data) {
      active?.id === +id && (activeUntil = 0);
      const last = recent[id], numbers = new Set(data.numbers || []);
      sources.set(+id, { checked: record.checked, numbers }), !(!last || last.special || !last.number) && positions()[spot(+id, last.number, !1)]?.done && resync();
    }
  }), route(!0);
})();
