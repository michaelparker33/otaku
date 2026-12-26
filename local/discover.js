(() => {
  "use strict";
  const ui = window.otakuUI, { esc, num } = ui, { normalize, pairs, recommendations, search, imageResults, recap } = window.otakuClub, sections = {
    guide: ["Anime to manga", "Pick up the story in print."],
    match: ["Match", "Pick the book you\u2019d rather read in each pair."],
    find: ["Manga Finder", "Find a title or search by a name you remember."],
    wrapped: ["Wrapped", "Your reading life on this device."]
  }, link = (x, note = "") => `<a class="book-hit" href="#title/${x.id}">
    <span class="cover" data-name="${esc(x.name)}">${ui.image(x.cover)}</span>
    <span><b data-raw>${esc(x.name)}</b><small>${esc(note || x.kind)}</small></span><i aria-hidden="true">\u2197</i></a>`, option = (text, i, selected) => `<option value="${i}" ${selected === i ? "selected" : ""}>${esc(text)}</option>`, select = (label, id, options) => `<label class="club-field">${label}<select id="${id}" class="chip">${options}</select></label>`;
  let guideData;
  function loadGuides() {
    return guideData ??= otakuWeb.request("/local/guides.json").then((r) => {
      if (!r.ok) throw Error();
      return r.json();
    }).catch((error) => {
      throw guideData = null, error;
    });
  }
  async function guide(root, params, { data, find }) {
    root.innerHTML = '<p role="status">Opening the guide\u2026</p>';
    let guides;
    try {
      guides = (await loadGuides()).filter((g) => find(g.id));
    } catch {
      root.innerHTML = "<p>Couldn\u2019t load the guide. Reload to try again.</p>";
      return;
    }
    if (!root.isConnected) return;
    const title = (params.get("title") || "").slice(0, 120), key = normalize(title), show = Number(params.get("show")), linked = guides.find((g) => g.parts.some((p) => p.show === show));
    let chosen = linked || guides.find((g) => g.id === params.get("id")) || !show && guides.find((g) => [g.name, find(g.id).name].some((n) => normalize(n) === key)) || (!params.has("title") && !params.has("id") && !show ? guides[0] : null), partIndex = linked ? linked.parts.findIndex((p) => p.show === show) : Number(params.get("part")) || 0, episode = params.has("ep") ? Number(params.get("ep")) : null;
    root.innerHTML = `<div class="guide-tools">
      <label class="club-field">Search series<input id="guide-query" type="search" placeholder="Anime or manga title" maxlength="120" value="${esc(linked?.name || title)}"></label>
      <label class="club-field">Chapter guides<select class="chip" id="series"></select></label></div>
      <div id="guide-result"></div>
      <p class="club-foot">Episode references from Anime2Manga, AfterAnime and Esports.gg. Some scenes overlap or appear out of order. Guides use the print chapter numbering in this catalog.</p>`;
    const input = root.querySelector("#guide-query"), pick = root.querySelector("#series"), result = root.querySelector("#guide-result");
    let showNames = !1;
    const episodeNames = /* @__PURE__ */ new Map();
    function filter() {
      const term = normalize(input.value), hits = guides.filter((g) => !term || normalize(g.name).includes(term) || find(g.id).key.includes(term));
      if (pick.innerHTML = '<option value="">Choose a guide</option>' + hits.map((g) => option(g.name + (g.parts[0].seasonOnly ? " \xB7 Season end only" : ""), g.id, chosen?.id)).join(""), !chosen) {
        const other = search(data, input.value);
        result.innerHTML = `<p class="club-note">${hits.length ? "Choose a guide above." : "No chapter guide found. Search results below open the manga title page."}</p><div class="book-hits">${other.map((x) => link(x)).join("") || "<p>Try another title or a shorter name.</p>"}</div>`;
        return;
      }
      const book = find(chosen.id), parts = chosen.parts;
      (!Number.isInteger(partIndex) || !parts[partIndex]) && (partIndex = 0);
      const part = parts[partIndex], last = part.chapters.length;
      episode === null && (episode = last);
      const missing = !Number.isInteger(episode) || episode < 1 || episode > last, chapter = missing ? null : part.chapters[episode - 1], banner = missing ? "Outside this guide" : part.film ? "Film" : part.seasonOnly && episode === last ? "Season end \xB7 Ep. " + last : "Episode " + episode + " of " + last, previous = !missing && !chapter ? part.chapters.slice(0, episode - 1).findLastIndex(Boolean) + 1 : 0, heading = chosen.name;
      result.innerHTML = `<article class="club-print guide-print">
        <a href="#title/${book.id}" class="print-art cover" data-name="${esc(book.name)}">${ui.image(book.cover)}</a>
        <div><span class="tag hot">After the anime</span><h2 data-raw>${esc(heading)}</h2>
        <div class="guide-controls">${select("Season or film", "part", parts.map((p, i) => option(p.label + (p.film ? " \xB7 Film" : ""), i, partIndex)).join(""))}
        ${part.film ? "" : select("Last watched", "episode", (missing ? '<option value="">Choose an episode</option>' : "") + part.chapters.map((ch, i) => option("Episode " + (i + 1) + (ch ? " \u2022" : ""), i + 1, episode)).join(""))}</div>
        ${part.film ? "" : '<p class="guide-note">\u2022 Episodes with chapter references</p>'}
        <p class="guide-target">${esc(banner)} <span>\u2192</span> ${chapter ? "Chapter " + chapter : "No direct match"}</p>
        ${part.seasonOnly ? '<p class="guide-note">' + esc(part.note && chapter ? part.note : "Only the season finale has a chapter reference.") + "</p>" : ""}
        <div class="club-actions">${chapter ? `<a class="btn" id="start-chapter" href="/otaku/mac/#manga/read/${book.id}/${chapter}">Read Ch. ${chapter} on Mac \u2192</a>` : part.seasonOnly ? "" : "<p>This episode has no numbered chapter reference.</p>"}
        <a class="chip" href="#title/${book.id}">Manga details</a>
        ${part.show ? `<a class="chip" href="/otaku/anime/#show/${part.show}">Anime \u2197</a>` : ""}</div></div></article>
        <div class="guide-foot">
          ${previous ? `<button class="chip" id="previous-ref">Last match \xB7 Ep. ${previous}</button>` : ""}
          ${!part.film && episode !== last ? `<button class="chip" id="endpoint">${part.seasonOnly ? "Show season end" : "Last listed episode"}</button>` : ""}
          ${missing ? "" : '<button class="chip" id="copy-guide">Copy guide link</button>'}
          ${part.show && !part.film ? '<button class="chip" id="episode-titles" aria-pressed="false">Show episode titles</button>' : ""}
        </div><div class="guide-credit"></div>`;
      const action = (selector, fn) => result.querySelector(selector)?.addEventListener("click", fn);
      action("#previous-ref", () => {
        episode = previous, update("episode");
      }), action("#endpoint", () => {
        episode = last, update("episode");
      }), action("#copy-guide", async () => {
        try {
          await navigator.clipboard.writeText("https://michaelparker33.github.io/otaku/manga/#guide?id=" + book.id + "&part=" + partIndex + "&ep=" + episode), ui.toast("Guide link copied");
        } catch {
          ui.toast("Clipboard unavailable");
        }
      });
      async function toggleTitles(button, showTitles) {
        button.disabled = !0;
        try {
          if (showTitles && !episodeNames.has(part.show)) {
            const response = await otakuWeb.request("/local/anime/show/" + part.show);
            if (!response.ok) throw Error();
            const { episodes } = await response.json();
            episodeNames.set(part.show, new Map(episodes.map((row) => [row.number, row.name])));
          }
          if (!button.isConnected) return;
          showNames = showTitles;
          const names = showTitles ? episodeNames.get(part.show) : null;
          for (const item of result.querySelectorAll("#episode option")) {
            const name = names?.get(+item.value);
            item.value && (item.textContent = "Episode " + item.value + (part.chapters[+item.value - 1] ? " \u2022" : "") + (name ? " \xB7 " + name : ""));
          }
          button.setAttribute("aria-pressed", String(showTitles)), button.textContent = showTitles ? "Hide episode titles" : "Show episode titles", result.querySelector(".guide-credit").textContent = showTitles ? "Episode titles from Taizen" : "";
        } catch {
          button.isConnected && (showNames = !1, ui.toast("Episode titles unavailable"));
        } finally {
          button.disabled = !1;
        }
      }
      const toggle = result.querySelector("#episode-titles");
      toggle && (toggle.onclick = () => toggleTitles(toggle, !showNames), showNames && toggleTitles(toggle, !0)), result.querySelector("#part").onchange = (e) => {
        partIndex = Number(e.target.value), episode = null, update("part");
      };
      const ep = result.querySelector("#episode");
      ep && (ep.onchange = (e) => {
        episode = Number(e.target.value), update("episode");
      });
    }
    function update(id) {
      filter();
      const query = chosen ? "id=" + chosen.id + "&part=" + partIndex + "&ep=" + episode : new URLSearchParams({ title: input.value });
      history.replaceState(null, "", "#guide?" + query), root.querySelector("#" + id)?.focus({ preventScroll: !0 });
    }
    pick.onchange = () => {
      chosen = guides.find((g) => g.id === pick.value), partIndex = 0, episode = null, update("series");
    }, input.oninput = () => {
      chosen = null, partIndex = 0, episode = null;
      const term = normalize(input.value);
      term && (chosen = guides.find((g) => normalize(g.name) === term || normalize(find(g.id).name) === term)), update("guide-query");
    }, filter();
  }
  let quiz;
  function match(root, { data, mine, mem }) {
    quiz ??= { rounds: pairs(data), answers: [] };
    const { rounds, answers } = quiz, i = answers.length;
    if (i === rounds.length) {
      const hits = recommendations(data, rounds, answers, (x) => mine[x.id] || mem[x.id]), favorites = /* @__PURE__ */ new Map();
      for (const [index, answer] of answers.entries())
        if (!(answer < 0))
          for (const tag of rounds[index][answer].tags)
            ["Manga", "Manhwa", "Manhua", "Seinen", "Shounen", "Josei", "Shoujo", "Award Winning"].includes(tag) || favorites.set(tag, (favorites.get(tag) || 0) + 1);
      const keys = [...favorites].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([tag]) => tag);
      root.innerHTML = `<section class="match-profile"><div><span class="tag hot">Your reading style</span>
        <h2>${esc(window.otakuSignals.persona(keys))}</h2><p>${esc(keys.join(" / "))}</p></div>
        <div><button class="btn" id="keep-match">Use these genres</button>
        <p id="match-note" role="status">Tune For You in both editions on this device.</p></div></section>
        <h2 class="club-title">Your three picks</h2>
        <div class="book-hits">${hits.map(({ x, signals }) => link(x, signals.slice(0, 3).join(" \xB7 "))).join("") || "<p>No new matches yet.</p>"}</div>
        <button class="chip" id="again">Play again</button>`, root.querySelector("#keep-match").onclick = () => {
        ui.store.set("otaku-match", { tags: keys }) && (root.querySelector("#match-note").innerHTML = 'Saved. <a href="#browse">See manga</a> \xB7 <a href="/otaku/anime/">See anime</a>');
      }, root.querySelector("#again").onclick = () => {
        quiz = null, match(root, { data, mine, mem });
      };
      return;
    }
    root.innerHTML = `<div class="round-head"><span class="tag hot">Round 0${i + 1} / 06</span><progress value="${i}" max="6" aria-label="Pairs chosen"></progress>
      <button class="chip" id="skip-pair" ${i === 5 && !answers.some((a) => a >= 0) ? "disabled" : ""}>Skip</button><button class="chip" id="undo" ${i ? "" : "disabled"}>Undo</button></div>
      <div class="pair">${rounds[i].map((x, j) => `<button class="duel" data-choice="${j}" aria-label="Pick ${esc(x.name)}"><span class="cover" data-name="${esc(x.name)}">${ui.image(x.cover)}</span>
        <b data-raw>${esc(x.name)}</b><small>${esc(x.tags.slice(0, 3).join(" \xB7 "))}</small></button>`).join("")}<strong aria-hidden="true">VS</strong></div>`;
    const draw = () => {
      match(root, { data, mine, mem }), root.querySelector(".duel,#again")?.focus({ preventScroll: !0 });
    };
    root.querySelector("#skip-pair").onclick = () => {
      answers.push(-1), draw();
    }, root.querySelector("#undo").onclick = () => {
      answers.pop(), draw();
    };
    for (const b of root.querySelectorAll(".duel")) b.onclick = () => {
      answers.push(+b.dataset.choice), draw();
    };
  }
  function finder(root, { data, find }) {
    root.innerHTML = `<div class="finder">
      <label class="drop"><input id="photo" type="file" accept="image/png,image/jpeg,image/webp">
      <canvas hidden></canvas><b>Drop an image</b><span>or choose a file \xB7 JPG, PNG, WebP</span></label>
      <div><label class="club-field">Title or text<input id="clue" type="search" maxlength="120" placeholder="Type a title or paste a clue"></label>
      <p class="club-note" role="status">Search the full catalog by title. Image recognition is available in the Mac app.</p>
      <div class="book-hits"></div></div></div>`;
    const output = root.querySelector(".book-hits"), input = root.querySelector("#clue"), status = root.querySelector("[role=status]"), drop = root.querySelector(".drop"), canvas = drop.querySelector("canvas"), photo = drop.querySelector("input");
    drop.hidden = !0;
    let seq = 0;
    function results(rows) {
      output.innerHTML = rows.map((x) => link(x)).join("");
    }
    input.oninput = () => {
      seq++;
      const rows = search(data, input.value);
      status.textContent = input.value ? rows.length ? "Closest title matches" : "No match. Try a shorter title." : "Type a title or choose an image.", results(rows);
    };
    async function scan(file) {
      if (!file) return;
      const id = ++seq;
      if (results([]), canvas.hidden = !0, input.value = "", !["image/jpeg", "image/webp", "image/png"].includes(file.type) || file.size > 12 * 1024 * 1024) {
        status.textContent = "Choose a JPG, PNG or WebP up to 12 MB.";
        return;
      }
      status.textContent = "Scanning text and comparing saved covers on this Mac\u2026";
      try {
        const img = await createImageBitmap(file);
        if (id !== seq || !root.isConnected) {
          img.close();
          return;
        }
        const scale = Math.min(1, 1600 / Math.max(img.width, img.height)), w = canvas.width = Math.max(1, Math.round(img.width * scale)), h = canvas.height = Math.max(1, Math.round(img.height * scale)), ctx = canvas.getContext("2d", { alpha: !1 });
        ctx.fillStyle = "white", ctx.fillRect(0, 0, w, h), ctx.drawImage(img, 0, 0, w, h), img.close(), canvas.hidden = !1;
        const r = await otakuWeb.request("/local/find", { method: "POST", headers: { "Content-Type": "application/octet-stream", "X-Image-Width": String(w), "X-Image-Height": String(h) }, body: ctx.getImageData(0, 0, w, h).data }), result = await r.json();
        if (id !== seq || !root.isConnected) return;
        if (!r.ok) {
          status.textContent = result.error || "Scan unavailable. Try searching by title.";
          return;
        }
        const rows = imageResults(data, find, result);
        input.value = (result.text.split(`
`)[0] || "").slice(0, 120), status.textContent = rows.length ? "Possible matches \xB7 " + num(result.checked) + " covers checked" : "No confident match. Try cropping the title or editing the text.", results(rows);
      } catch {
        id === seq && (status.textContent = "Couldn\u2019t read this image. Try a different file or type the title.");
      }
    }
  }
  const duration = (ms) => ms >= 36e5 ? Math.floor(ms / 36e5) + "h " + Math.floor(ms % 36e5 / 6e4) + "m" : ms >= 6e4 ? Math.floor(ms / 6e4) + "m" : Math.floor(ms / 1e3) + "s";
  function saveCard(r, period, link2) {
    const c = document.createElement("canvas");
    c.width = 1080, c.height = 1350;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0d0b11", ctx.fillRect(0, 0, 1080, 1350), ctx.save(), ctx.rotate(-0.06), ctx.fillStyle = "#cfc4ec", ctx.fillRect(-110, -20, 1200, 450), ctx.fillStyle = "#15121b", ctx.font = "italic 900 158px Archivo, sans-serif", ctx.fillText("OTAKU", 68, 225), ctx.fillText("WRAPPED", 68, 376, 905), ctx.restore(), ctx.fillStyle = "#ff3b1f", ctx.font = "900 42px Archivo, sans-serif", ctx.fillText(period.toUpperCase(), 72, 520), ctx.fillStyle = "white", ctx.font = "italic 900 114px Archivo, sans-serif", ctx.fillText(num(r.pages) + " PAGES", 68, 665, 940), ctx.font = "800 44px Archivo, sans-serif", ctx.fillText(r.dates.length + " reading days    /    " + r.streak + " day best streak", 74, 770, 920), ctx.fillStyle = "#cfc4ec", ctx.fillText("MOST READ", 74, 930), ctx.fillStyle = "white", ctx.font = "italic 900 64px Archivo, sans-serif", r.titles.slice(0, 3).forEach(({ x }, i) => ctx.fillText("0" + (i + 1) + "   " + x.name, 72, 1034 + i * 100, 930)), c.toBlob((blob) => {
      if (!blob) return ui.toast("Could not create the card");
      const url = URL.createObjectURL(blob);
      link2.href = url, link2.click(), setTimeout(() => URL.revokeObjectURL(url), 6e4);
    });
  }
  const authorCache = /* @__PURE__ */ new Map();
  async function showAuthors(section, r) {
    const list = section.querySelector("[role=status]"), button = section.querySelector("button");
    button.disabled = !0;
    const counts = /* @__PURE__ */ new Map(), books = r.titles.filter((t) => r.pages ? t.pages : t.chapters).slice(0, 12);
    let matched = 0;
    for (const [i, { x, pages, chapters }] of books.entries()) {
      if (!section.isConnected) return;
      list.textContent = "Checking credits \xB7 " + (i + 1) + " of " + books.length;
      try {
        if (!authorCache.has(x.id)) {
          const response = await otakuWeb.request("/local/authors/" + x.id);
          if (!response.ok) break;
          authorCache.set(x.id, (await response.json()).authors);
        }
        const names = authorCache.get(x.id);
        names?.length && matched++;
        for (const name of names) counts.set(name, (counts.get(name) || 0) + (r.pages ? pages : chapters));
      } catch {
        break;
      }
    }
    if (!section.isConnected) return;
    button.disabled = !1, button.textContent = "Check again";
    const rows = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5);
    list.innerHTML = rows.map(([name, count]) => `<p><b data-raw>${esc(name)}</b> \xB7 ${num(count)} ${r.pages ? "pages" : "chapters"}</p>`).join("") + "<small>Credits found for " + matched + " of " + books.length + " top titles via MangaDex.</small>";
  }
  function wrapped(root, { done, find }, period = "All time") {
    const cutoff = /* @__PURE__ */ new Date(), periods = ["All time", "This year", "Last 30 days", "Last 7 days"];
    period === "This year" ? cutoff.setMonth(0, 1) : cutoff.setDate(cutoff.getDate() - (period === "Last 7 days" ? 6 : 29));
    const since = period === "All time" ? "" : window.otakuClub.dayKey(cutoff), r = recap(ui.store.get("otaku-manga-days"), done, find, since, ui.store.get("otaku-manga-time")), winner = r.titles[0]?.x, max = r.tags[0]?.[1] || 1;
    root.innerHTML = `<div class="recap-tools">${select("Period", "period", periods.map((v, i) => option(v, i, periods.indexOf(period))).join(""))}
      <button class="chip" id="save-card" ${winner ? "" : "disabled"}>Save card</button>
      <a hidden id="card-file" download="otaku-wrapped.png">Reading card</a></div>
      <div class="club-print wrapped-print">
      <div><span class="tag hot">${period}</span><h2>${num(r.pages)} pages</h2>
        <dl>${[[r.chapters, "Chapters marked read"], [r.dates.length, "Reading days"], [r.streak, "Best streak \xB7 days"], [r.opened, "Chapters opened"], [duration(r.active), "Active reading"], [duration(r.longest), "Longest session"]].map(([n, k]) => `<div><dd>${typeof n == "number" ? num(n) : n}</dd><dt>${k}</dt></div>`).join("")}</dl>
        <p class="club-note">${since ? "Chapter marks include only titles opened in this period." : "Past marks count. Page and time tracking start with this update."} Time pauses when you leave or stay idle for 90 seconds.</p></div>
      ${winner ? `<a class="print-art cover" data-name="${esc(winner.name)}" href="#title/${winner.id}">${ui.image(winner.cover)}</a>` : '<img src="/otaku/local/cat.svg" width="184" alt="">'}
      </div>
      ${winner ? `<div class="recap-columns"><section><h2 class="club-title">Most read</h2>
        ${r.titles.slice(0, 5).map(({ x, pages, chapters }) => link(x, pages ? num(pages) + " pages" : num(chapters) + " chapters")).join("")}</section>
        <section><h2 class="club-title">Favorite genres</h2>
        ${r.tags.map(([tag, n]) => `<p class="genre-bar"><b>${esc(tag)}</b> \xB7 ${num(n)} ${r.pages ? "pages" : "chapters"}<i style="width:${100 * n / max}%"></i></p>`).join("")}</section></div>` : '<p class="club-note">Your top titles and genres will appear here as you read.</p><a class="btn" href="#browse">Find a manga \u2192</a>'}`, root.querySelector("#period").onchange = (e) => {
      wrapped(root, { done, find }, periods[+e.target.value]), root.querySelector("#period").focus({ preventScroll: !0 });
    }, root.querySelector("#save-card").onclick = () => saveCard(r, period, root.querySelector("#card-file"));
  }
  window.otakuDiscover = {
    bookLink: link,
    hasGuide: (id) => loadGuides().then((guides) => guides.some((g) => g.id === id)).catch(() => !1),
    has: (key) => Object.hasOwn(sections, key),
    draw(panel, key, params, state) {
      const [title, description] = sections[key];
      document.title = title + " \u2014 OTAKU", panel.innerHTML = `<div class="club-head"><span class="tag">OTAKU / Club</span><h1>${title}</h1><p>${description}</p></div><div class="club-body"></div>`, { guide, match, find: finder, wrapped }[key](panel.lastElementChild, ...key === "guide" ? [params, state] : [state]);
    }
  };
})();
