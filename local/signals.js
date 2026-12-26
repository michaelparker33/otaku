(() => {
  "use strict";
  const valid = (n) => /^\d{1,12}(?:\.\d{1,8})?$/.test(String(n));
  function order(a, b) {
    const [na, sa = "0"] = String(a).split("."), [nb, sb = "0"] = String(b).split(".");
    return Number(na) - Number(nb) || Number(sa) - Number(sb);
  }
  function successor(numbers, at, read = []) {
    if (at < 0 || !numbers?.[at + 1]) return null;
    const marked = new Set(read);
    return numbers.slice(at + 1).find((n) => !marked.has(n)) || null;
  }
  function release(old = {}, data, anime, now = Date.now(), chapter, read) {
    old = old || {};
    const result = { ...old, checked: now, attempt: now, failed: !1 }, news = { ...old.news };
    if (anime) {
      if (!Number.isSafeInteger(data.latest) || data.latest < 0) throw Error("No episode count");
      result.latest = Math.max(old.latest || 0, data.latest), old.latest != null && data.latest > old.latest && Object.assign(news, { episode: data.latest, at: now });
      const next = data.next;
      if (result.next = next?.episode > data.latest && Number.isSafeInteger(next.episode) && next.airingAt > now / 1e3 ? { episode: next.episode, airingAt: Number(next.airingAt) } : null, result.partial = !Array.isArray(data.numbers) || !!data.unchecked?.length, result.live = [], Array.isArray(data.numbers)) {
        const known = new Set(Array.isArray(old.known) ? old.known : []), live = [...new Set(data.numbers.filter((n) => Number.isSafeInteger(n) && n > 0 && n <= data.latest))].sort((a, b) => a - b), added = live.filter((n) => !known.has(n));
        Array.isArray(old.known) && added.length && Object.assign(news, { video: added.at(-1), at: now }), result.known = [...known, ...added], result.video = live.at(-1) || 0, news.video && !live.includes(news.video) && !result.partial && delete news.video, result.live = live;
      } else result.video = 0;
    } else {
      const chapters = data.chapters.filter(valid).map(String).sort(order), latest = chapters.at(-1);
      if (!latest) throw Error("No live chapter list");
      (old.latest == null || order(latest, old.latest) > 0) && (result.latest = String(latest), old.latest != null && Object.assign(news, { chapter: String(latest), at: now })), result.partial = order(latest, result.latest) < 0, result.listed = result.partial ? null : latest, result.first = chapters[0];
      const from = valid(chapter) ? String(chapter) : null;
      result.after = from && chapters.includes(from) ? { from, to: successor(chapters, chapters.indexOf(from), read) } : null;
    }
    return result.news = news.chapter || news.episode || news.video ? news : null, result;
  }
  function due(ids, records, now, manual = !1) {
    const last = (id) => Number(records[id]?.attempt) || 0;
    return ids.filter((id) => manual || now - last(id) >= 18e5 || last(id) > now || records[id]?.next?.airingAt * 1e3 <= now && now - last(id) >= 3e5).sort((a, b) => last(a) - last(b)).slice(0, 8);
  }
  const normalize = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""), common = /* @__PURE__ */ new Set(["manga", "manhua", "manhwa", "shounen", "shoujo", "josei", "seinen", "awardwinning", "webtoon", "fullcolor", "officialcolored", "longstrip", "sexualviolence", "gore"]), explicit = /^(?:adult|hentai|erotica|pornographic|smut|ecchi)$/i, tags = (x) => [...new Set((Array.isArray(x?.tags) ? x.tags : []).map(normalize).filter((t) => t && !common.has(t) && !explicit.test(t)))], family = (name) => normalize(String(name).replace(/\s+(?:(?:final|second|third) season|season\s+\d+|\d+(?:st|nd|rd|th) season|(?:part|cour) \d+|ii|iii|iv|v|[2-5])(?:\b.*)?$/i, ""));
  function picks(pool, signals, ignored, turn = 0, limit = 4) {
    const weights = /* @__PURE__ */ new Map(), reasons = /* @__PURE__ */ new Map();
    for (const { item, weight } of signals) {
      const genres = tags(item);
      for (const t of genres) {
        const score = weight / Math.sqrt(genres.length);
        weights.set(t, (weights.get(t) || 0) + score), score > 0 && score > (reasons.get(t)?.score || 0) && reasons.set(t, { score, name: item.name });
      }
    }
    const candidates = [], started = new Set(signals.filter((s) => s.item.name).map((s) => family(s.item.name)));
    for (const [i, x] of pool.entries()) {
      if (ignored.has(String(x.id)) || !x.name || !x.cover || x.tags?.some((t) => explicit.test(t))) continue;
      const genres = tags(x);
      if (!genres.length) continue;
      const shared = genres.filter((t) => weights.get(t) > 0).sort((a, b) => weights.get(b) - weights.get(a)), similarity = genres.reduce((n, t) => n + (weights.get(t) || 0), 0) / Math.sqrt(genres.length), quality = x.score ? x.score / 100 : 1 / Math.sqrt(1 + i / 75), series = family(x.name);
      if (x.format && (series !== normalize(x.name) || /\b(?:final season|second plate|third plate|aragoto|R2|shippuden|battle in nagoya|rotten2)\b/i.test(x.name)) || started.has(series)) continue;
      const score = similarity + quality * 0.85 + (shared.length ? 0.35 : 0), tag = x.tags.find((t) => normalize(t) === (shared[0] || genres[0]));
      candidates.push({ x, score, tag, reason: reasons.get(shared[0])?.name, family: series });
    }
    candidates.sort((a, b) => b.score - a.score);
    const seen = /* @__PURE__ */ new Set(), ranked = candidates.filter((row) => seen.has(row.family) ? !1 : (seen.add(row.family), !0)), batches = Math.max(1, Math.floor(Math.min(24, ranked.length) / limit)), start = turn % batches * limit;
    return ranked.slice(start, start + limit);
  }
  function target(r, anime, last, finished, marked = () => !1) {
    if (!r || r.failed) return null;
    const news = r.news;
    if (anime) {
      const next = news?.video || news?.episode || (last == null ? 1 : Number(last) + (finished ? 1 : 0));
      return Array.isArray(r.live) && r.live.includes(next) && Number.isSafeInteger(next) ? next : null;
    }
    if (!r.listed) return null;
    if (news?.chapter) return news.chapter === r.listed ? r.listed : null;
    if (last == null) return marked(r.first) ? null : r.first;
    if (r.after?.from !== String(last)) return null;
    const step = readingStep(last, r.listed, finished, null, r.after.to, marked);
    return step.caught || step.review ? null : step.n;
  }
  function readingStep(number, last, read, local, fresh, marked = () => !1) {
    const next = read ? [local, fresh].filter((n) => valid(n) && order(n, number) > 0 && !marked(n)).sort(order)[0] : null, review = read && !next && order(last, number) > 0 && !marked(last);
    return { finished: !!next, review, caught: read && !next && !review, n: next || number };
  }
  function persona(genres) {
    const map = {
      mystery: "Sleuth",
      detective: "Sleuth",
      psychological: "Sleuth",
      romance: "Romantic",
      sliceoflife: "Daydreamer",
      fantasy: "World traveler",
      adventure: "World traveler",
      isekai: "World traveler",
      horror: "Thrill seeker",
      thriller: "Thrill seeker",
      action: "Fighter",
      sports: "Competitor",
      comedy: "Joker",
      drama: "Story chaser"
    };
    return genres.map((t) => Object.hasOwn(map, normalize(t)) ? map[normalize(t)] : null).find(Boolean) || "Explorer";
  }
  window.otakuSignals = { picks, due, release, order, persona, target, readingStep, successor };
})();
