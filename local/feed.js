(() => {
  "use strict";
  const ui = window.otakuUI, { esc, store, num, ago, kind } = ui, { picks, due, release, target } = window.otakuSignals, anime = kind === "anime", other = anime ? "manga" : "anime", $ = (id) => document.getElementById(id), panel = $("updates"), rail = $("for-you"), batch = 24, key = "otaku-updates-" + kind, paused = key + "-paused", skip = "otaku-pass-" + kind, valid = (id) => /^[1-9]\d{0,11}$/.test(String(id)), title = (id) => "#" + (anime ? "show/" : "title/") + id, auto = () => store.text(paused) !== "yes", object = (k) => {
    const data = store.get(k);
    return data && typeof data == "object" && !Array.isArray(data) ? data : {};
  }, label = (s) => String(s).replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  let library, records = object(key), busy = !1, progress = "", tab = "all", shown = batch, turn = 0, pool = [], undo, backoff = 0;
  function tracked() {
    const saved = library.list(), history = library.recent(), last = Object.keys(history).filter((id) => !anime || history[id]?.number != null).sort((a, b) => history[b].time - history[a].time).slice(0, 8);
    return [.../* @__PURE__ */ new Set([...last, ...Object.keys(saved)])].filter((id) => valid(id) && library.find(id) && !["dropped", "hold"].includes(anime ? saved[id]?.list : saved[id]?.status));
  }
  function profile() {
    const history = library.recent(), list = library.list(), signals = [], omitted = /* @__PURE__ */ new Set(), passed = object(skip), prefix = "otaku-" + kind + "-rating-", rated = [];
    try {
      for (let i = 0; i < clubProfile.length; i++) {
        const key2 = clubProfile.key(i);
        key2?.startsWith(prefix) && valid(key2.slice(prefix.length)) && rated.push(key2.slice(prefix.length));
      }
    } catch {
    }
    const ids = [.../* @__PURE__ */ new Set([...rated, ...Object.keys(list), ...Object.keys(history)])], byTime = (id) => history[id]?.time || list[id]?.updated || 0;
    for (const id of ids.sort((a, b) => byTime(b) - byTime(a))) {
      const item = library.find(id);
      if (!item) continue;
      const status = anime ? list[id]?.list : list[id]?.status, read = anime ? history[id]?.number != null : !!history[id]?.n, rating = Number(store.text("otaku-" + kind + "-rating-" + id));
      if (!read && !status && !rating) continue;
      omitted.add(id);
      const weight = status === "dropped" ? -2 : rating ? (Math.max(1, Math.min(5, rating)) - 2.5) * 2 : status === "done" ? 3 : read ? 2 : status === "reading" ? 1.5 : 0.65;
      signals.length < 40 && signals.push({ item, weight });
    }
    for (const id of Object.keys(passed)) omitted.add(id);
    const match = object("otaku-match");
    return Array.isArray(match.tags) && match.tags.length && signals.push({ item: { name: "your Match picks", tags: match.tags }, weight: 3 }), { omitted, signals, match };
  }
  function home(items = pool) {
    if (pool = items, !library) return;
    if (!pool.length) {
      rail.hidden = !0, delete rail.dataset.filled;
      return;
    }
    const { omitted, signals, match } = profile(), rows = picks(pool, signals, omitted, turn);
    if (!rows.length && !Object.keys(object(skip)).length) {
      rail.hidden = !0, delete rail.dataset.filled;
      return;
    }
    const personal = rows.some((row) => row.reason);
    rail.dataset.filled = "1", rail.hidden = ui.state.view !== "browse" || ui.state.searching, rail.innerHTML = `<div class="taste-head">
    <div class="taste-copy"><span class="tag hot">${personal ? "On your wavelength" : "Club picks"}</span>
    <h2 class="lettering" id="taste-title">For you</h2>
    <p>${personal ? "Inspired by your " + (anime ? "watching" : "reading") + " and saved picks." : "Save or rate a title to tune your picks."}</p></div>
    <div class="taste-actions"><a class="chip" href="#updates">Updates <b hidden data-updates></b></a>
    ${rows.length ? '<button class="chip" type="button" id="mix">Shuffle <i data-icon="right"></i></button>' : ""}</div></div>
    <div class="taste-cards">${rows.map(({ x, reason, tag }, i) => `<article style="--i:${i}">
      <a href="${title(x.id)}" class="taste-pick"><span class="taste-art cover" data-name="${esc(x.name)}">${ui.image(x.cover)}
        <em>${esc(label(tag))}</em></span>
        <strong data-raw>${esc(x.name)}</strong><small>${reason ? "Because of " + esc(reason) : esc([anime ? x.year : x.kind, anime && x.count ? x.count + " episodes" : "", !anime && x.ch ? "Ch. " + x.ch : ""].filter(Boolean).join(" \xB7 "))}</small></a>
      <button class="taste-skip" type="button" data-pass="${x.id}" aria-label="Hide ${esc(x.name)}" title="Hide this pick"><i data-icon="x"></i></button>
    </article>`).join("")}</div>
    <div class="taste-foot">${rows.length ? "" : "All picks hidden. "}
      ${undo ? '<button type="button" data-undo>Undo hide</button>' : ""}
      ${Object.keys(object(skip)).length ? '<button type="button" data-restore>Restore hidden picks</button>' : ""}
      ${match.tags?.length ? '<button type="button" data-forget>Clear Match preferences</button>' : ""}
    </div>`, ui.icons(rail), badge();
  }
  rail.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const passed = object(skip), idx = [...rail.querySelectorAll("[data-pass]")].indexOf(b);
    b.id === "mix" ? turn++ : b.dataset.pass ? (undo = b.dataset.pass, passed[undo] = !0, store.set(skip, passed)) : b.hasAttribute("data-undo") ? (delete passed[undo], store.set(skip, passed), undo = null) : b.hasAttribute("data-restore") ? (store.set(skip, {}), undo = null) : b.hasAttribute("data-forget") && store.set("otaku-match", {}), home(), (rail.querySelectorAll("[data-pass]")[idx] || $("mix") || rail.querySelector("button,a"))?.focus({ preventScroll: !0 }), ui.fx.calm() || rail.querySelectorAll("article").forEach((a, i) => a.animate?.(
      [{ opacity: 0, transform: "translateY(15px) rotate(2deg)" }, { opacity: 1, transform: "none" }],
      { duration: 340, delay: i * 48, fill: "backwards", easing: "cubic-bezier(.2,.8,.3,1)" }
    ));
  });
  function badge() {
    if (!library) return;
    const count = tracked().filter((id) => records[id]?.news).length;
    for (const el of document.querySelectorAll("#inbox b,[data-updates]"))
      el.textContent = num(count), el.hidden = !count;
    $("open-club").classList.toggle("has-news", count > 0);
  }
  function summary(id, positions) {
    const x = library.find(id), r = records[id] || {}, n = r.news, scheduled = r.next?.airingAt > Date.now() / 1e3, items = [];
    anime && r.latest && items.push("Ep. " + r.latest + " aired"), !anime && r.listed && items.push("Ch. " + r.listed + " listed"), anime && r.video && items.push("Latest video is Ep. " + r.video), scheduled && items.push("Ep. " + r.next.episode + " \xB7 " + new Date(r.next.airingAt * 1e3).toLocaleString(void 0, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })), r.failed ? items.push("Check failed") : r.partial ? items.push(anime ? "Some video results pending" : "Latest chapter could not be confirmed") : anime && r.checked && !r.video && items.push("No video found");
    const news = [
      n?.chapter ? "New chapter " + n.chapter : "",
      n?.episode ? "New episode " + n.episode : "",
      n?.video ? "Video added \xB7 Ep. " + n.video : ""
    ].filter(Boolean).join(" / "), recent = library.recent()[id], last = anime ? recent?.special ? null : recent?.number : recent?.n, done = anime ? positions[id + "/e" + last]?.done : library.finished?.(id, last), play = target(r, anime, last, done, (n2) => library.finished?.(id, n2)), link = anime ? "#episode/" + id + "/" + play : "#" + id + "/B/" + play, open2 = play && /^\d+(?:\.\d+)?$/.test(String(play)) && !r.failed;
    return `<article data-follow="${id}" class="release-row ${news ? "unseen" : ""}">
    <a class="cover" href="${title(id)}" aria-label="${esc(x.name)}">${ui.image(x.cover)}</a>
    <div class="release-copy"><small>${esc(news || (r.checked ? "Checked " + ago(r.checked) : "Awaiting first check"))}</small>
    <a data-raw href="${title(id)}">${esc(x.name)}</a><span>${esc(items.join(" \xB7 "))}</span></div>
    <div class="release-actions">${open2 ? `<a class="btn" href="${link}" data-seen="${id}">${anime ? "Play Ep." : "Read Ch."} ${play}</a>` : `<a class="chip" href="${title(id)}">${anime ? "Episodes" : "Chapters"} \u2192</a>`}
    ${news ? `<button class="chip" type="button" data-seen="${id}">Mark seen</button>` : ""}</div></article>`;
  }
  function draw() {
    if (badge(), !library || panel.hidden) return;
    const ids = tracked(), fresh = ids.filter((id) => records[id]?.news), upcoming = ids.filter((id) => records[id]?.next?.airingAt > Date.now() / 1e3), rows = tab === "upcoming" ? upcoming : tab === "news" ? fresh : ids, time = (id) => records[id]?.news?.at || 0;
    rows.sort((a, b) => tab === "upcoming" ? records[a].next.airingAt - records[b].next.airingAt : time(b) - time(a));
    const tabs = [["all", "Following", ids.length], ["news", "New", fresh.length]];
    anime && tabs.push(["upcoming", "Upcoming", upcoming.length]);
    const held = panel.contains(document.activeElement) ? document.activeElement : null, preserve = held?.id || "", focus = held?.dataset.feedTab, prior = held?.closest("[data-follow]")?.dataset.follow;
    $("release-rows") || (panel.innerHTML = `<div class="release-title"><div><span class="tag hot">${anime ? "Anime" : "Manga"} edition</span>
      <h1 class="lettering">Updates</h1></div><a class="chip" href="/otaku/${other}/#updates">${anime ? "Manga" : "Anime"} updates \u2197</a></div>
      <div class="release-bar"><div id="release-tabs" role="group" aria-label="Show updates"></div>
      <button class="chip" id="read-all">Mark all seen</button><button class="btn" id="check-now">Check now</button></div>
      <div class="release-settings"><button class="chip" id="auto-check" role="switch"></button>
        <span id="check-progress" role="status"></span></div>
      <div id="release-rows"></div><button class="chip" id="more-releases" type="button" hidden>Show more</button><p class="club-note">Updates follow My list and your eight most recent ${anime ? "shows" : "reads"}. On hold and dropped titles are skipped. The first check sets a starting point. Marking updates seen leaves your progress alone.</p>`), $("release-tabs").innerHTML = tabs.map(([id, text, count]) => `<button class="chip" type="button" data-feed-tab="${id}" aria-pressed="${tab === id}">${text} \xB7 ${num(count)}</button>`).join(""), $("auto-check").setAttribute("aria-checked", String(auto())), $("auto-check").textContent = auto() ? "Auto-check on" : "Auto-check off", $("check-now").disabled = busy || !ids.length, $("read-all").hidden = !fresh.length, $("check-progress").textContent = progress || (auto() ? "Checks every 30 minutes in small batches while browsing this edition." : "Check manually whenever you like.");
    const empty = ids.length ? tab === "upcoming" ? "No upcoming dates announced." : "You\u2019re up to date." : "Save a title or start " + (anime ? "watching" : "reading") + " to follow releases.";
    $("more-releases").hidden = rows.length <= shown;
    const positions = anime ? object("otaku-watch-v1") : {};
    if ($("release-rows").innerHTML = rows.slice(0, shown).map((id) => summary(id, positions)).join("") || `<div class="release-empty"><img src="/otaku/local/cat.svg" width="84" alt=""><p>${empty}</p>
    <a href="${anime ? "#watch" : "#browse"}" class="btn">${anime ? "Watch now" : "Browse manga"} \u2192</a></div>`, focus) panel.querySelector('[data-feed-tab="' + focus + '"]')?.focus({ preventScroll: !0 });
    else if (held && !held.isConnected) {
      const links = prior && panel.querySelector('[data-follow="' + prior + '"]');
      (links?.querySelector(held.matches("button") ? "button" : "a[data-seen]") || links?.querySelector("a") || $(preserve) || panel.querySelector("[data-feed-tab][aria-pressed=true]"))?.focus({ preventScroll: !0 });
    }
  }
  function commit(change) {
    const latest = object(key);
    change(latest);
    for (const id of Object.keys(latest)) valid(id) || delete latest[id];
    records = latest, store.set(key, records);
  }
  function eligible() {
    return !document.hidden && navigator.onLine !== !1 && !/^(#episode\/|#special\/|#\d+(?:\/|$))/.test(location.hash);
  }
  async function refresh(manual = !1) {
    if (busy || !library || !manual && (!auto() || !eligible())) return;
    if (Date.now() < backoff) {
      progress = "Provider busy. Try again in a few minutes.", draw();
      return;
    }
    const work = async () => {
      records = object(key);
      const ids = tracked(), queue = due(ids, records, Date.now(), manual);
      if (!queue.length) {
        badge();
        return;
      }
      let count = 0, failed = 0;
      busy = !0;
      try {
        for (const id of queue) {
          if (manual ? panel.hidden : !eligible() || !auto()) break;
          if (library.find(id)) {
            progress = "Checking " + (count + 1) + " of " + queue.length + " \xB7 " + library.find(id).name, count ? panel.hidden || ($("check-progress").textContent = progress) : draw();
            try {
              const response = await otakuWeb.request((anime ? "/local/video/releases/" : "/local/releases/") + id, { signal: AbortSignal.timeout(38e3) });
              if (response.status === 429) {
                backoff = Date.now() + 3e5;
                break;
              }
              if (!response.ok) throw Error("Lookup unavailable");
              const data = await response.json(), chapter = anime ? null : library.recent()[id]?.n;
              commit((all) => {
                all[id] = release(all[id], data, anime, Date.now(), chapter, library.marks?.(id));
              }), library.update?.(id, records[id], data);
            } catch {
              failed++, commit((all) => {
                all[id] = { ...all[id], attempt: Date.now(), failed: !0 };
              });
            }
            if (count++, backoff > Date.now()) break;
            count < queue.length && await new Promise((resolve) => setTimeout(resolve, 700));
          }
        }
      } finally {
        busy = !1, progress = backoff > Date.now() ? "Provider busy. Try again in a few minutes." : count ? `Checked ${count - failed} of ${count}${failed ? " \xB7 " + failed + " unavailable" : ""} \xB7 ${(/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "Checks paused", draw();
      }
    };
    return navigator.locks ? navigator.locks.request(key, { ifAvailable: !0 }, (lock) => {
      if (lock) return work();
      manual && (progress = "Already checking in another tab.", draw());
    }) : work();
  }
  panel.addEventListener("click", (e) => {
    const b = e.target.closest("button,a");
    if (b) {
      if (b.dataset.feedTab && (tab = b.dataset.feedTab, shown = batch, draw()), b.id === "more-releases") {
        const start = shown;
        shown += batch, draw(), $("release-rows").children[start]?.querySelector("a")?.focus({ preventScroll: !0 });
      }
      b.id === "auto-check" && (store.set(paused, auto() ? "yes" : "no"), progress = "", draw(), auto() && refresh()), b.id === "check-now" && refresh(!0), (b.id === "read-all" || b.dataset.seen) && (commit((all) => {
        for (const id of b.dataset.seen ? [b.dataset.seen] : tracked()) all[id] && (all[id].news = null);
      }), b.tagName === "A" ? badge() : draw());
    }
  });
  function open(show) {
    if (panel.hidden = !show, !!show) {
      if (document.title = "Updates \u2014 OTAKU", $("q").value = "", ui.view("updates"), !anime) return otakuWeb.updates(panel);
      scrollTo(0, 0), draw(), refresh();
    }
  }
  function setup(options) {
    library = options, anime && (badge(), setTimeout(() => refresh(), 4e3), setInterval(() => refresh(), 12e4), document.addEventListener("visibilitychange", () => {
      document.hidden || refresh();
    }), addEventListener("online", () => refresh()), clubOnStorage((e) => {
      (!e.key || [key, paused, "otaku-manga-list", "otaku-anime-saved", "inkfold-mem", "otaku-anime-recent", "otaku-manga-read", "otaku-watch-v1"].includes(e.key)) && (records = object(key), draw());
    }));
  }
  function available(id, n) {
    const r = records[id];
    return !r?.failed && Date.now() - r?.checked < 18e5 && Array.isArray(r.live) && r.live.includes(n);
  }
  function following(id, n) {
    const r = records[id], after = r?.after;
    return !r?.failed && after?.from === String(n) && /^\d+(?:\.\d+)?$/.test(after.to) ? after.to : null;
  }
  window.otakuFeed = { setup, home, open, badge, available, following, latest: (id) => records[id]?.listed };
})();
