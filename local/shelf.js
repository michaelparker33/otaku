(() => {
  "use strict";
  const ui = window.otakuUI, fx = window.SakugaFX;
  if (!ui || !ui.view || !fx || !["button", "tabs", "stepper", "toggle", "slider", "rating"].every((name) => customElements.get("sakuga-" + name))) return;
  const $ = (id) => document.getElementById(id), root = document.documentElement, anime = ui.kind === "anime", grid = $("grid"), store = ui.store, motion = matchMedia("(prefers-reduced-motion: reduce)");
  let cancelWipe;
  const strength = $("strength"), columns = $("columns"), captions = $("captions-toggle");
  fx.tune.theme = "Manga Ink", fx.tune.accent = anime ? "#00a8f0" : "#ff3b1f", fx.applyTune(), root.classList.toggle("stack", !0);
  function effects() {
    const n = motion.matches ? 0 : strength.valueAsNumber;
    fx.setIntensity(n), root.classList.toggle("calm", !n);
    const turn = $("turn-opt-in");
    turn && (turn.media = n ? "(prefers-reduced-motion:no-preference)" : "not all"), n || (document.activeViewTransition?.skipTransition(), cancelWipe?.()), root.style.setProperty("--fxp", (fx.clamp(n, 0, 100) / 100).toFixed(2)), strength.hidden = motion.matches, $("motion-note").hidden = !motion.matches, syncMotion();
  }
  function bounds() {
    const width = innerWidth;
    return width <= 520 ? ["phone", 2, 4, 3] : width <= 760 ? ["small", 2, 5, 3] : width <= 980 ? ["tablet", 3, 6, 4] : width <= 1180 ? ["medium", 3, 7, 5] : ["wide", 4, 9, 6];
  }
  function density(reset2 = !1) {
    const [size, min, max, normal] = bounds(), count = fx.clamp(reset2 ? normal : Number(store.text("otaku-columns-" + size, normal)) || normal, min, max);
    columns.setAttribute("min", min), columns.setAttribute("max", max), columns.value = count, grid.style.setProperty("--columns", count), reset2 && store.set("otaku-columns-" + size, String(count)), lanes(), fx.wake();
  }
  function lanes() {
    const count = Number(columns.value) || 6;
    let i = 0;
    for (const card of grid.children || []) card.style?.setProperty("--lane", i++ % count % 2 ? 1 : -1);
  }
  columns.onchange = () => {
    store.set("otaku-columns-" + bounds()[0], String(columns.value)), grid.style.setProperty("--columns", columns.value), lanes(), $(ui.kind + "-list").dataset.layout !== "grid" && (ui.layout("grid"), store.set("otaku-layout", "grid"));
  };
  const caption = () => grid.classList.toggle("art-only", !captions.checked);
  captions.checked = store.text("otaku-captions", "yes") !== "no", captions.onchange = () => {
    store.set("otaku-captions", captions.checked ? "yes" : "no"), caption();
  }, strength.value = store.text("otaku-effects", "75"), strength.oninput = effects, strength.onchange = () => {
    effects(), store.set("otaku-effects", String(strength.value));
  }, motion.addEventListener("change", effects);
  function restoreEffects() {
    strength.value = store.text("otaku-effects", "75"), effects();
  }
  addEventListener("pageshow", (e) => {
    e.persisted && restoreEffects();
  }), clubOnStorage((e) => {
    (!e.key || e.key === "otaku-effects") && restoreEffects();
  }), $("defaults").onclick = () => {
    root.dataset?.theme === "dark" && $("dark").click(), strength.value = 75, store.set("otaku-effects", "75"), captions.checked = !0, store.set("otaku-captions", "yes"), density(!0), effects(), caption(), ui.layout("grid"), store.set("otaku-layout", "grid");
  }, addEventListener("resize", () => density());
  const center = (el, x = 0.5, y = 0.5) => fx.at(el, x, y);
  function impact(el) {
    if (fx.calm || !el?.isConnected) return;
    const c = center(el);
    fx.burst(c.x, c.y, { r: Math.max(96, c.w * 0.62), spikes: 17, life: 0.48 }), fx.impactRays(c.x, c.y, { innerR: c.w * 0.5, outerR: c.w * 1.25, life: 0.42 }), fx.shards(c.x, c.y, { n: 12, speed: 280, size: 9, life: 0.95, arc: fx.TAU, grav: 300 });
    for (const [dx2, dy2] of [[-1, -0.5], [1, -1], [-1, 0.9], [1, 1]])
      fx.puff(c.x + dx2 * (c.w / 2 + 6), c.y + dy2 * 30, { size: fx.rnd(12, 17), n: 5, vx: dx2 * 46, vy: dy2 * 30 - 6, life: fx.rnd(0.75, 1.05) });
    fx.sfx("don", c.x + 10, c.y - c.h / 2 - 44, { size: 190, rot: -0.12, life: 1.05 }), fx.later(200, () => {
      fx.donut(c.x + 6, c.y - 44, { r: 30, vx: 22, vy: -52, life: 1.25 }), fx.later(90, () => fx.donut(c.x + 54, c.y - 50, { r: 18, vx: 34, vy: -40, life: 1.1 }));
    });
  }
  function tick(el) {
    if (fx.calm || !el?.isConnected) return;
    const c = center(el, 1, 0);
    fx.ticks(c.x - 6, c.y - 2, { dir: -1.05, n: 3, r: 5, len: 15, fan: 0.36, life: 0.45 });
  }
  function save(el, on) {
    if (fx.calm || !el?.isConnected) return;
    const c = center(el);
    if (!on) return fx.puff(c.x, c.y, { n: 4, size: 9, life: 0.5 });
    fx.ticks(c.x, c.y, { dir: -Math.PI / 2, n: 9, r: 20, len: 18, fan: 0.7, life: 0.55 }), fx.shards(c.x, c.y, { n: 7, size: 6, arc: fx.TAU, speed: 210 }), fx.sfx("pon", c.x + 26, c.y - 58, { size: 104, rot: 0.08, life: 0.85 }), fx.later(280, () => fx.kira(c.x - 24, c.y - 26, { r: 9 }));
  }
  function status(el) {
    if (fx.calm || !el?.isConnected) return;
    const c = center(el);
    fx.kira(c.x + c.w / 2, c.y - c.h / 2, { r: 13, life: 0.7 }), fx.kira(c.x - c.w / 2, c.y + c.h / 2, { r: 8, life: 0.55 }), fx.ticks(c.x, c.y - c.h / 2 - 4, { dir: -Math.PI / 2, n: 5, r: 8, len: 14, fan: 0.6 });
  }
  function clear(el) {
    if (fx.calm || !el?.isConnected) return;
    const c = center(el);
    fx.inkBurst(c.x, c.y, { r: 170, spikes: 18, life: 0.46, doubleLayer: !0 }), fx.starNova(c.x, c.y, { r: 104, life: 0.4 }), fx.shards(c.x, c.y, { n: 14, speed: 320, size: 10, arc: fx.TAU, grav: 260, life: 1 }), fx.sfx("don", c.x, c.y - 130, { size: 230, rot: -0.1, life: 1.2 });
  }
  function page(el, dir = 1) {
    if (fx.calm || !el?.isConnected) return;
    const c = center(el);
    fx.afterimageDash(c.x - dir * 70, c.x + dir * 70, c.y, { w: c.w, h: c.h, r: 2, life: 0.34 }), fx.windRibbon(c.x - dir * 40, c.y, { len: 170, ang: dir > 0 ? 0 : Math.PI, thick: 10, life: 0.5 });
  }
  let searched = 0;
  function search(el) {
    if (fx.calm || !el?.isConnected || Date.now() - searched < 1800) return;
    searched = Date.now();
    const c = center(el, 0, 0.5);
    fx.lines(c.x - 10, c.y, { n: 6, dir: Math.PI, len: 44, spread: 22, life: 0.32 }), fx.sfx("shu", c.x + 70, c.y - 64, { size: 104, rot: -0.1, life: 0.75 });
  }
  const liveAnimations = /* @__PURE__ */ new Set(), arrivals = /* @__PURE__ */ new WeakSet(), pending = /* @__PURE__ */ new Set(), cards = ".card,.ticket,.row,.chart-row li,.tile,.episode-card,.up-item", sections = ".chart-head,.shelf-head,.toolbar,.dice-copy,.story>*,.chapters-head,.watch-info,.up-head,.opener,#end,.index,.also>.label,.colophon-top", power = () => fx.calm ? 0 : Math.min(1, Math.max(0, strength.valueAsNumber / 100));
  function play(el, frames, delay = 0, duration = 490) {
    if (!el?.animate || !power() || el.matches(":focus-within")) return;
    const a = el.animate(frames, { duration, delay, fill: "backwards", easing: "cubic-bezier(.18,.85,.26,1)" });
    liveAnimations.add(a), a.onfinish = a.oncancel = () => liveAnimations.delete(a);
  }
  function arrive(el) {
    if (observer?.unobserve(el), pending.delete(el), !el.isConnected || !power()) return;
    const p = power(), i = parseInt(el.style.getPropertyValue("--i")) || 0, stagger = i % 6 * 30 * p;
    if (el.matches(".chart-row li,.card,.episode-card")) {
      const tilt = (i % 2 ? -1 : 1) * 4 * p;
      play(el.matches(".chart-row li") ? el.querySelector("a") : el, [
        { opacity: 0.12, transform: "translateY(" + 50 * p + "px) rotate(" + tilt + "deg) scale(.94)" },
        { opacity: 1, transform: "translateY(-3px) rotate(0deg) scale(1)", offset: 0.74 },
        { opacity: 1, transform: "none" }
      ], stagger, 530);
      const rank = el.querySelector(".rank-num");
      rank && play(rank, [{ opacity: 0, scale: "1.5", rotate: "-12deg" }, { opacity: 1, scale: "1", rotate: "0deg" }], stagger + 135, 310);
    } else if (el.matches(".dice-copy,.watch-info"))
      play(el, [
        { opacity: 0.1, translate: -74 * p + "px 0", rotate: "-4deg" },
        { opacity: 1, rotate: "0deg" }
      ], 40, 610);
    else if (el.matches(".index"))
      [...el.children].forEach((b, n) => play(b, [{ opacity: 0, translate: "0 " + 18 * p + "px" }, { opacity: 1, translate: "0 0" }], n * 16 * p, 320));
    else if (el.matches(".tile"))
      play(el, [{ opacity: 0.15, scale: 1 - 0.35 * p }, { opacity: 1, scale: 1 }], stagger, 300);
    else {
      const label = el.matches(".chart-head,.shelf-head,.chapters-head,.opener,#end"), order = el.matches(".story>*") ? [...el.parentNode.children].indexOf(el) * 70 * p : stagger;
      play(el, [
        { opacity: 0.1, translate: (label ? -68 : 0) * p + "px " + 24 * p + "px" },
        { opacity: 1, translate: "0 0" }
      ], order, label ? 570 : 400);
      const word = label && el.querySelector(".lettering");
      word && play(word, [{ clipPath: "inset(-30% 100% -30% -8%)" }, { clipPath: "inset(-30% -8% -30% -8%)" }], stagger + 80, 640);
    }
  }
  const observer = typeof IntersectionObserver == "function" ? new IntersectionObserver((entries) => {
    for (const { target: target2, isIntersecting } of entries) isIntersecting && arrive(target2);
  }) : null;
  function observe(el) {
    !observer || arrivals.has(el) || (arrivals.add(el), pending.add(el), observer.observe(el));
  }
  function reveal(scope) {
    if (scope)
      for (const el of scope.querySelectorAll(cards)) observe(el);
  }
  const detail = $(ui.kind + "-detail"), changes = new MutationObserver((records) => {
    for (const el of pending) el.isConnected || (observer?.unobserve(el), pending.delete(el));
    for (const rec of records) for (const el of rec.addedNodes) if (el.nodeType === 1) {
      el.matches(sections) && observe(el);
      for (const child of el.querySelectorAll(sections)) observe(child);
    }
    lanes(), schedule();
  });
  for (const el of [detail, grid, $("board"), $("chart"), $("also")])
    changes.observe(el, { childList: !0, subtree: !0 });
  for (const el of document.querySelectorAll(sections)) observe(el);
  const bar = document.querySelector(".bar"), ticker = document.querySelector(".ticker-track");
  let frame = 0, dx = 0, dy = 0, aimX = 0, aimY = 0, target = null, loop = 0;
  const fine = matchMedia("(hover:hover) and (pointer:fine)"), pinned = matchMedia("(width>760px)");
  function following(el) {
    let next = el.nextElementSibling;
    for (; next?.hidden; ) next = next.nextElementSibling;
    return next;
  }
  function stick(el) {
    el?.offsetHeight && el.style.setProperty("--stick", Math.min(0, innerHeight - el.offsetHeight) + "px");
  }
  const sized = typeof ResizeObserver == "function" ? new ResizeObserver((entries) => {
    for (const { target: target2 } of entries) target2.isConnected ? stick(target2) : sized.unobserve(target2);
  }) : null;
  function schedule() {
    frame || (frame = requestAnimationFrame(paint));
  }
  function paint() {
    if (frame = 0, $("home").hidden) return;
    const p = power(), height = innerHeight, width = innerWidth, planes = [$("hero"), $("feature"), $("chart"), $("dice")].filter(Boolean), positions = planes.map((el) => el.getBoundingClientRect()), sheets = planes.map((el) => p && pinned.matches && el.matches(".hero,.feature") ? following(el)?.getBoundingClientRect() : null), total = document.documentElement.scrollHeight - height, fraction = total > 0 ? Math.max(0, Math.min(1, scrollY / total)) : 0, track = $("chart").querySelector(".chart-row"), left = track?.scrollLeft || 0, span = track?.clientWidth || 0, totalWidth = track?.scrollWidth || 0, progress = (left + span) / Math.max(1, totalWidth), bounds2 = target?.isConnected && p ? target.getBoundingClientRect() : null;
    if (dx += (aimX - dx) * 0.18, dy += (aimY - dy) * 0.18, bar.style.setProperty("--travel", fraction.toFixed(4)), ticker && p && (loop = loop || ticker.scrollWidth / 2, loop && ticker.style.setProperty("--tick", (-(scrollY * 0.4 * p) % loop).toFixed(1) + "px")), track && span) {
      const chart = $("chart");
      chart.style.setProperty("--across", Math.min(1, progress).toFixed(4));
      for (const arrow of chart.querySelectorAll("[data-scroll]")) {
        const atEdge = String(arrow.dataset.scroll === "-1" ? left <= 1 : left + span >= totalWidth - 1);
        arrow.getAttribute("aria-disabled") !== atEdge && arrow.setAttribute("aria-disabled", atEdge);
      }
    }
    if (planes.forEach((el, i) => {
      const box = positions[i];
      if (p && (!box.height || box.bottom < -50 || box.top > height + 50)) return;
      const opening = el.matches(".hero,.feature"), cover = sheets[i] ? box.bottom - sheets[i].top - 32 : -box.top, distance = opening ? Math.max(0, cover) / Math.max(1, box.height) : (height - 2 * box.top - box.height) / Math.max(1, height + box.height), drift = Math.max(-1, Math.min(1, distance)) * p;
      el.style.setProperty("--drift", drift.toFixed(4)), opening && (el.style.setProperty("--pan-x", (dx * (width <= 760 ? 6 : 14) * p).toFixed(2) + "px"), el.style.setProperty("--pan-y", (dy * 9 * p).toFixed(2) + "px"));
    }), target && bounds2?.width) {
      const x = 2 * ((dx + 1) * width * 0.5 - bounds2.left) / bounds2.width - 1, y = 2 * ((dy + 1) * height * 0.5 - bounds2.top) / bounds2.height - 1, limit = (n) => Math.max(-1, Math.min(1, n)) * p;
      target.style.setProperty("--lean-x", limit(x).toFixed(3)), target.style.setProperty("--lean-y", limit(y).toFixed(3));
    } else release();
    p && Math.abs(aimX - dx) + Math.abs(aimY - dy) > 2e-3 && schedule();
  }
  function release() {
    target?.style.removeProperty("--lean-x"), target?.style.removeProperty("--lean-y"), target = null;
  }
  function reset() {
    aimX = aimY = 0, loop = 0, release(), schedule();
  }
  document.addEventListener("pointermove", (e) => {
    if (!fine.matches || fx.calm || e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
    const el = e.target.closest(".pick,.chart-row a,.episode-card,.ticket");
    if (!el && !e.target.closest(".hero,.feature")) {
      (target || aimX || aimY) && reset();
      return;
    }
    el !== target && (release(), target = el), aimX = e.clientX / innerWidth * 2 - 1, aimY = e.clientY / innerHeight * 2 - 1, schedule();
  }, { passive: !0 }), document.addEventListener("pointerleave", reset), document.addEventListener("scroll", schedule, { passive: !0, capture: !0 }), addEventListener("resize", reset), addEventListener("pageshow", schedule), document.addEventListener("visibilitychange", reset), typeof ResizeObserver == "function" && new ResizeObserver(schedule).observe(document.body);
  function syncMotion() {
    if (!power()) {
      for (const a of liveAnimations) a.cancel();
      dx = dy = 0, reset();
    }
    schedule();
  }
  effects(), caption(), density();
  function fitTitle(el) {
    const title = el?.querySelector("h1[data-len]");
    if (!title?.offsetWidth) return;
    title.dataset.len = ui.size(title.textContent);
    const word = (title.querySelector("a") || title).firstChild;
    if (word?.nodeType === Node.TEXT_NODE) {
      const range = document.createRange(), fragments = [...word.data.matchAll(/[a-z0-9]{4,}/gi)], splits = (part) => (range.setStart(word, part.index), range.setEnd(word, part.index + part[0].length), range.getClientRects().length > 1);
      for (; +title.dataset.len < 5 && fragments.some(splits); ) title.dataset.len++;
    }
    ui.fit(el);
  }
  function refit() {
    fitTitle($("hero")), fitTitle($("feature")), stick($("hero")), stick($("feature")), schedule();
  }
  let fitTimer;
  addEventListener("resize", () => {
    clearTimeout(fitTimer), fitTimer = setTimeout(refit, 100);
  }), document.fonts?.ready.then(refit);
  function enter(el) {
    fitTitle(el), sized?.observe(el), stick(el);
    for (const ruler of el.querySelectorAll(".ruler[data-fill]"))
      setTimeout(() => ruler.style.setProperty("--p", ruler.dataset.fill), fx.calm ? 0 : 120);
    if (schedule(), fx.calm) return;
    const p = power();
    play(el.querySelector(".hero-panel"), [
      { translate: 10 * p + "% 0", opacity: 0.4 },
      { translate: "0 0", opacity: 1 }
    ], 0, 720);
    for (const [i, part] of [...el.querySelectorAll(".tag,.hero-meta,.numeral,.stats,.hero-actions,.tags")].entries())
      play(part, [{ translate: -42 * p + "px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }], 85 + i * 62, 475);
    for (const b of el.querySelectorAll("[data-count]")) {
      const end = Number(b.dataset.count);
      if (!Number.isInteger(end) || end < 2) continue;
      let step = 0;
      const timer = setInterval(() => {
        step++, b.textContent = step >= 9 ? b.dataset.count : Math.round(end * (1 - (1 - step / 9) ** 3)), step >= 9 && clearInterval(timer);
      }, 48);
    }
    const art = el.querySelector(".hero-art");
    if (art && el.getBoundingClientRect().top < innerHeight) {
      const c = center(art, 0.56, 0.46);
      fx.focusLines(c.x, c.y, { rx: c.w * 0.24, ry: c.h * 0.26, outer: Math.max(c.w, c.h) * 0.9, n: 52, life: 0.5 });
    }
  }
  function roll(pool, done) {
    const card = $("pick"), button = $("random");
    if (fx.calm || pool.length < 3) return done();
    const c = center(button);
    fx.shards(c.x, c.y, { n: 10, speed: 260, size: 8, arc: fx.TAU }), fx.sfx("kacha", c.x + 96, c.y - 76, { size: 128, rot: 0.06, life: 0.8 }), card.hidden = !1, card.innerHTML = '<span class="cover"><img class="ok" alt=""></span><div><small>Shuffling</small><strong>\uFF1F\uFF1F\uFF1F</strong></div>';
    const img = card.querySelector("img");
    let i = 0;
    const step = () => {
      if (i < 9)
        return img.src = pool[i % pool.length], card.style.transform = "rotate(" + (i % 2 ? 5 : -4) + "deg) scale(" + (i % 2 ? 1.03 : 0.97) + ")", i++, setTimeout(step, 64 + i * 9);
      card.style.transform = "", done(), card.classList.remove("land"), card.offsetWidth, card.classList.add("land");
      const p = center(card);
      fx.starNova(p.x, p.y, { r: 128, life: 0.38 }), fx.impactFlash(p.x, p.y, { r: 150, life: 0.34 }), fx.sfx("pon", p.x + p.w / 2 - 20, p.y - p.h / 2 - 40, { size: 150, rot: 0.1, life: 0.9 });
    };
    step();
  }
  let strip, signature = "";
  function tabs(native, list, active) {
    if (!list) {
      strip?.remove(), strip = null, signature = "";
      return;
    }
    const next = list.map((t) => t.id).join();
    if (!strip?.isConnected || next !== signature) {
      strip?.remove(), strip = document.createElement("sakuga-tabs"), strip.setAttribute("label", "Status"), strip.setAttribute("selected", Math.max(0, list.findIndex((t) => t.id === active)));
      for (const t of list) strip.append(new Option(t.label + " \xB7 " + t.count, t.id));
      native.before(strip), strip.addEventListener("change", (e) => native.querySelector('[data-tab="' + e.detail.value + '"]')?.click()), signature = next;
    } else {
      list.forEach((t, i) => {
        strip.tabs?.[i] && (strip.tabs[i].textContent = t.label + " \xB7 " + t.count);
      });
      const index = list.findIndex((t) => t.id === active);
      strip.tabs && strip.selected !== index && (strip.selected = index);
    }
    native.hidden = !0;
  }
  function rating(slot, key) {
    const stars = document.createElement("sakuga-rating");
    stars.setAttribute("label", "Your rating"), stars.setAttribute("value", Number(store.text(key, "0")) || 0), stars.addEventListener("change", () => store.set(key, String(stars.value))), slot.append(stars);
  }
  ui.fx = { calm: () => fx.calm, enter, reveal, impact, save, tick, status, clear, page, search, roll, tabs, rating };
  const veil = $("wipe");
  let waiting = null, covered = !1, swapTimer, removeTimer;
  cancelWipe = () => {
    if (!covered) return;
    clearTimeout(swapTimer), clearTimeout(removeTimer);
    const run = waiting;
    covered = !1, waiting = null, veil.classList.remove("go"), run?.();
  }, ui.wipe = (swap) => {
    if (fx.calm || !veil)
      return waiting = null, swap();
    if (waiting) {
      waiting = swap;
      return;
    }
    if (covered) return swap();
    waiting = swap, covered = !0, veil.classList.add("go"), swapTimer = setTimeout(() => {
      const run = waiting;
      waiting = null, run?.();
    }, 260), removeTimer = setTimeout(() => {
      covered = !1, veil.classList.remove("go");
    }, 660);
  };
  let keyed = !1;
  addEventListener("keydown", () => {
    keyed = !0;
  }, !0), addEventListener("pointerdown", () => {
    keyed = !1;
  }, !0), document.addEventListener("focusin", (e) => {
    const cover = keyed && e.target instanceof Element && e.target.closest(".hero,.feature");
    if (!cover || getComputedStyle(cover).position !== "sticky") return;
    const sheet = following(cover);
    if (sheet)
      for (let pass = 0; pass < 2; pass++) {
        const hidden = e.target.getBoundingClientRect().bottom + 24 - sheet.getBoundingClientRect().top;
        if (hidden <= 0) break;
        scrollBy({ top: -hidden, behavior: "instant" });
      }
  });
  let drag = null, dragged = !1, gliding = 0;
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || !(e.target instanceof Element)) return;
    const rail = e.target.closest(".chart-row,.tickets");
    !rail || rail.scrollWidth <= rail.clientWidth + 1 || (gliding++, drag = { rail, x: e.clientX, left: rail.scrollLeft, moved: !1, speed: 0, last: e.clientX, time: e.timeStamp });
  }), addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (e.buttons === 0) return drop(e);
    const shift = e.clientX - drag.x;
    if (!drag.moved && Math.abs(shift) < 6) return;
    drag.moved || (drag.moved = !0, drag.rail.classList.add("dragging")), drag.rail.scrollLeft = drag.left - shift;
    const elapsed = Math.max(1, e.timeStamp - drag.time);
    drag.speed = 0.7 * drag.speed + 0.3 * (e.clientX - drag.last) / elapsed, drag.last = e.clientX, drag.time = e.timeStamp;
  }, { passive: !0 });
  function drop(e) {
    if (!drag) return;
    const { rail, moved } = drag, rested = Number.isFinite(e?.timeStamp) && e.timeStamp - drag.time > 90;
    let step = fx.calm || rested ? 0 : fx.clamp(drag.speed * 16, -48, 48);
    if (drag = null, !moved) return;
    dragged = !0, setTimeout(() => {
      dragged = !1;
    }, 0);
    const run = ++gliding, glide = () => {
      const from = rail.scrollLeft;
      if (run !== gliding || Math.abs(step) < 0.4 || (rail.scrollLeft -= step, rail.scrollLeft === from)) return rail.classList.remove("dragging");
      step *= 0.93, requestAnimationFrame(glide);
    };
    glide();
  }
  addEventListener("pointerup", drop), addEventListener("pointercancel", drop), addEventListener("blur", drop), document.addEventListener("dragstart", (e) => {
    e.target instanceof Element && e.target.closest(".chart-row,.tickets") && e.preventDefault();
  }), addEventListener("click", (e) => {
    dragged && (dragged = !1, e.preventDefault(), e.stopImmediatePropagation());
  }, !0);
  const cats = [...document.querySelectorAll(".mascot,.logo .cat")];
  let gaze = 0, eyeX = 0, eyeY = 0;
  function look() {
    gaze = 0;
    for (const cat of cats) {
      const box = cat.getBoundingClientRect();
      if (!box.width || box.bottom < 0 || box.top > innerHeight) continue;
      const reach = Math.max(180, box.width * 2);
      cat.style.setProperty("--look-x", fx.clamp((eyeX - box.left - box.width / 2) / reach, -1, 1).toFixed(2)), cat.style.setProperty("--look-y", fx.clamp((eyeY - box.top - box.height / 2) / reach, -1, 1).toFixed(2));
    }
  }
  addEventListener("pointermove", (e) => {
    !cats.length || fx.calm || e.pointerType !== "mouse" || (eyeX = e.clientX, eyeY = e.clientY, gaze || (gaze = requestAnimationFrame(look)));
  }, { passive: !0 }), document.addEventListener("click", (e) => {
    if (fx.calm || !(e.target instanceof Element)) return;
    const el = e.target.closest(".burst,.btn,.tile,.index button,.pick,.ticket,.chart-row a,.episode-card,.up-item,.links a,.chip,.switcher a,.screen-tools button");
    if (!el || el.disabled) return;
    const c = center(el), x = e.detail ? e.pageX : c.x, y = e.detail ? e.pageY : c.y;
    el.matches(".burst") ? impact(el) : el.matches(".btn") ? (fx.burst(c.x, c.y, { r: Math.max(56, c.w * 0.42), spikes: 11, life: 0.3 }), fx.shards(c.x, c.y, { n: 6, speed: 200, size: 6, arc: fx.TAU }), tick(el)) : el.matches(".tile") ? (fx.sfx("kacha", c.x + 30, c.y - 52, { size: 96, rot: -0.08, life: 0.7 }), fx.lines(c.x, c.y, { n: 6, dir: 0, len: 40, spread: 18 })) : el.matches(".index button") ? fx.zSlash(c.x, c.y, 84, 34, { life: 0.26 }) : el.matches(".links a,.switcher a") ? (fx.ticks(c.x, c.y - c.h / 2, { dir: -Math.PI / 2, n: 5, r: 8, len: 14, fan: 0.6 }), fx.puff(c.x, c.y + c.h / 2, { n: 3, size: 8, life: 0.45 })) : el.matches(".chip,.screen-tools button") ? tick(el) : (fx.burst(x, y, { r: 40, spikes: 9, life: 0.28 }), fx.lines(x, y, { n: 6, dir: 0, len: 36, spread: 20, life: 0.28 }));
  }, !0);
})();
