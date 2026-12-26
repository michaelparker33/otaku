(() => {
  "use strict";
  const normalize = (s) => String(s ?? "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, ""), aliases = (x) => x.key.split("|").filter(Boolean), common = /* @__PURE__ */ new Set(["Manga", "Manhwa", "Manhua", "Shounen", "Seinen", "Shoujo", "Josei"]), genres = (x) => x.tags.filter((t) => !common.has(t));
  function pairs(data, random = Math.random) {
    const pool = data.filter((x) => x.lang === "en" && genres(x).length).slice(0, 180), take = () => pool.splice(Math.floor(random() * pool.length), 1)[0], rounds = [];
    for (; rounds.length < 6 && pool.length > 1; ) {
      const a = take(), tags = new Set(genres(a)), contrast = (x) => genres(x).filter((t) => tags.has(t)).length / genres(x).length, b = pool.slice(0, 8).sort((x, y) => contrast(x) - contrast(y))[0];
      pool.splice(pool.indexOf(b), 1), rounds.push([a, b]);
    }
    return rounds;
  }
  function recommendations(data, rounds, choices, exclude) {
    const used = new Set(rounds.flat().map((x) => x.id)), weights = /* @__PURE__ */ new Map();
    rounds.forEach((pair, i) => choices[i] >= 0 && pair.forEach((x, j) => {
      for (const t of genres(x)) weights.set(t, (weights.get(t) || 0) + (j === choices[i] ? 1 : -0.45));
    }));
    const scored = [];
    for (const x of data) {
      if (used.has(x.id) || exclude(x) || x.lang !== "en") continue;
      const tags = genres(x), signals = tags.filter((t) => weights.get(t) > 0).sort((a, b) => weights.get(b) - weights.get(a));
      if (!signals.length) continue;
      const score = tags.reduce((s, t) => s + (weights.get(t) || 0), 0) / Math.sqrt(tags.length);
      score > 0 && scored.push({ x, signals, score: score / (1 + Math.log10(x.rank + 1) * 0.12) });
    }
    const top = [], names = /* @__PURE__ */ new Set();
    for (const entry of scored.sort((a, b) => b.score - a.score)) {
      const name = normalize(entry.x.name);
      if (!names.has(name) && (top.push(entry), names.add(name), top.length === 3))
        break;
    }
    return top;
  }
  function search(data, input, ocr = !1) {
    const key = normalize(input).slice(0, 1500);
    if (!key) return [];
    const hits = [];
    for (const x of data) {
      let score = 0;
      for (const name of aliases(x))
        key === name ? score = 1e4 : ocr && name.length >= 4 && key.includes(name) ? score = Math.max(score, 200 + name.length) : !ocr && name.includes(key) && (score = Math.max(score, (name.startsWith(key) ? 100 : 50) + key.length / name.length));
      score && hits.push({ score, x });
    }
    return hits.sort((a, b) => b.score - a.score || a.x.rank - b.x.rank).slice(0, 9).map((v) => v.x);
  }
  function matchList(payload, data) {
    const lists = payload?.data?.MediaListCollection?.lists, rows = Array.isArray(lists) ? lists.flatMap((l) => l.entries) : Array.isArray(payload) ? payload : payload?.manga;
    if (!Array.isArray(rows) || !rows.length || rows.length > 5e4) throw Error("Invalid list");
    const lookup = /* @__PURE__ */ new Map();
    for (const x of data) for (const key of aliases(x))
      lookup.has(key) ? lookup.get(key) !== x && lookup.set(key, null) : lookup.set(key, x);
    const statuses = {
      current: "reading",
      reading: "reading",
      planning: "plan",
      plantoread: "plan",
      plan: "plan",
      completed: "done",
      done: "done",
      paused: "hold",
      onhold: "hold",
      hold: "hold",
      dropped: "dropped",
      repeating: "reading"
    }, matched = /* @__PURE__ */ new Map();
    let unknown = 0;
    for (const row of rows) {
      const type = row?.media?.type ?? row?.type;
      if (typeof type == "string" && type.toUpperCase() !== "MANGA") {
        unknown++;
        continue;
      }
      const title = typeof row == "string" ? row : row?.media?.title || row?.title || row?.name, names = typeof title == "string" ? [title] : [title?.english, title?.romaji, title?.native], hits = new Set(names.map((name) => lookup.get(normalize(name))).filter(Boolean));
      if (hits.size !== 1) {
        unknown++;
        continue;
      }
      const [x] = hits;
      matched.set(x.id, statuses[normalize(row.status)] || "plan");
    }
    return { matched, unknown };
  }
  function imageResults(data, find, { text, matches }) {
    const hits = search(data, text, !0), exact = hits.filter((x) => aliases(x).includes(normalize(text)));
    return exact.length ? exact : [.../* @__PURE__ */ new Set([...matches.map(find).filter(Boolean), ...hits])].slice(0, 6);
  }
  function dayKey(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
  }
  function logPages(days, date, id, n, seen) {
    if (!seen.length) return !1;
    const day = days[date] ??= {}, book = day[id] ??= {}, pages = book[n] ??= [], before = pages.length;
    for (const p of seen) pages.includes(p) || pages.push(p);
    return pages.length !== before;
  }
  function recap(days, done, find, since = "", time = {}) {
    const opened = /* @__PURE__ */ new Map();
    let active = 0, longest = 0;
    for (const [date, item] of Object.entries(time))
      date < since || (active += Number(item?.total) || 0, longest = Math.max(longest, Number(item?.longest) || 0));
    const ids = /* @__PURE__ */ new Map(), totals = /* @__PURE__ */ new Map(), dates = [];
    let pages = 0, streak = 0, run = 0, previous, chapters = 0;
    function entry(id) {
      return ids.has(id) || ids.set(id, { x: find(id), pages: 0, chapters: 0 }), ids.get(id);
    }
    if (!since) for (const [id, list] of Object.entries(done))
      find(id) && Array.isArray(list) && list.length && (entry(id).chapters = list.length, chapters += list.length);
    for (const date of Object.keys(days).sort()) {
      if (date < since || !/^\d{4}-\d\d-\d\d$/.test(date)) continue;
      let count = 0;
      for (const [id, book] of Object.entries(days[date] || {}))
        if (find(id))
          for (const [n, list] of Object.entries(book || {})) {
            if (!Array.isArray(list) || !list.length) continue;
            const key = id + "/" + n;
            since && !opened.has(key) && done[id]?.includes(n) && (entry(id).chapters++, chapters++), opened.set(key, !0), entry(id).pages += list.length, count += list.length;
          }
      if (!count) continue;
      dates.push({ date, count }), pages += count;
      const stamp = Date.parse(date);
      run = stamp - previous === 864e5 ? run + 1 : 1, streak = Math.max(streak, run), previous = stamp;
    }
    for (const item of ids.values()) for (const t of genres(item.x)) totals.set(t, (totals.get(t) || 0) + (pages ? item.pages : item.chapters));
    const tags = [...totals.entries()].filter(([, v]) => v).sort((a, b) => b[1] - a[1]).slice(0, 5), titles = [...ids.values()].sort((a, b) => b.pages - a.pages || b.chapters - a.chapters);
    return { pages, chapters, tags, dates, streak, titles, opened: opened.size, active, longest };
  }
  function leafRange(mode, index, length) {
    const size = mode === "spread" ? 2 : 1, start = Math.floor(Math.max(0, Math.min(index, length - 1)) / size) * size;
    return { start, end: Math.min(length, start + size), size };
  }
  window.otakuClub = { normalize, pairs, recommendations, search, imageResults, matchList, dayKey, logPages, recap, leafRange };
})();
