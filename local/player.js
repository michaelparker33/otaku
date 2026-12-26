(() => {
  "use strict";
  const $ = (id) => document.getElementById(id), key = "otaku-watch-v1";
  function read() {
    try {
      return JSON.parse(clubProfile.getItem(key)) || {};
    } catch {
      return {};
    }
  }
  function save(id, v) {
    const state = read();
    state[id] = v;
    const list = Object.keys(state);
    list.length > 500 && delete state[list.sort((a, b) => state[a].at - state[b].at)[0]];
    try {
      clubProfile.setItem(key, JSON.stringify(state));
    } catch {
    }
  }
  function preference(k, defaultValue, value) {
    try {
      return value != null && clubProfile.setItem("otaku-player-" + k, String(value)), clubProfile.getItem("otaku-player-" + k) ?? defaultValue;
    } catch {
      return defaultValue;
    }
  }
  const time = (n) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0"), position = (id) => read()[id];
  let dispose, library, muted = !1;
  function loadHLS() {
    return library || (library = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.onload = () => resolve(window.Hls), script.onerror = () => {
        library = null, reject(Error("Missing player library"));
      }, script.src = "/local/hls.js", document.head.append(script);
    })), library;
  }
  function stop() {
    dispose?.(), dispose = null;
  }
  function mount({ id, episode, special, next, onIndex, onPlay, onDone }) {
    stop();
    const identifier = id + "/" + (special ? "s" : "e") + episode.number, stage = $("stage"), status = $("screen-status"), source = $("source-select"), again = $("video-retry"), cc = $("captions"), auto = $("auto-next"), wide = $("cinema"), file = $("open-video"), speed = $("watch-speed"), strip = $("play-strip"), stay = $("stay"), note = $("seek-note"), previous = position(identifier);
    let current = previous && !previous.done ? previous.seconds : 0, canAdvance = !1, checkNext = !1, session, attempt = 0, started = !1, last = 0, options = [], video, dead = !1;
    const task = new AbortController();
    let countdown, hideNote;
    const rates = [0.75, 1, 1.25, 1.5, 1.75, 2];
    let rate = Number(preference("rate", "1"));
    rates.includes(rate) || (rate = 1), speed.value = String(rate), speed.onchange = () => {
      rates.includes(Number(speed.value)) && (rate = Number(speed.value), preference("rate", "", rate), video && (video.playbackRate = rate));
    };
    function seek(delta) {
      !video || !Number.isFinite(video.duration) || video.ended || (video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + delta)), note.textContent = (delta > 0 ? "+10s" : "\u221210s") + " \xB7 " + time(video.currentTime), note.hidden = !1, clearTimeout(hideNote), hideNote = setTimeout(() => {
        note.hidden = !0;
      }, 860));
    }
    $("seek-back").onclick = () => seek(-10), $("seek-forward").onclick = () => seek(10);
    function cancelNext() {
      clearTimeout(countdown), countdown = null, stay.hidden = !0;
    }
    function indicate(text) {
      const label = $("up-next")?.querySelector("[aria-current] small");
      label && (label.textContent = (special ? "Special " : "Episode ") + episode.number + " \xB7 " + text);
    }
    function overlay(text, action, fn) {
      cancelNext(), status.hidden = !1, $("screen-message").textContent = text;
      const button = $("screen-button");
      button.hidden = !action, button.textContent = action || "", button.onclick = fn || null, status.classList.toggle("busy", !action);
    }
    function clear() {
      attempt++, cancelNext(), clearTimeout(hideNote), strip.hidden = note.hidden = !0, session?.(), session = null;
    }
    dispose = () => {
      dead = !0, task.abort(), clear();
    }, auto.checked = preference("next", "true") === "true", auto.onchange = () => {
      preference("next", "true", auto.checked), !auto.checked && countdown && stay.onclick();
    };
    function theater(enabled) {
      $("watchroom").classList.toggle("cinema", enabled), wide.setAttribute("aria-pressed", String(enabled)), wide.textContent = enabled ? "Show list" : "Theater";
    }
    theater(preference("wide", "false") === "true"), wide.onclick = () => {
      const enabled = wide.getAttribute("aria-pressed") !== "true";
      theater(enabled), preference("wide", "false", enabled);
    };
    function persist(done = !1) {
      !video || !started || !Number.isFinite(video.duration) || video.duration <= 0 || !done && video.currentTime < 1 || (current = done ? 0 : video.currentTime, save(identifier, { seconds: Math.floor(current), duration: Math.round(video.duration), done, at: Date.now() }), last = Date.now());
    }
    function play(option, attempted = /* @__PURE__ */ new Set()) {
      clear(), attempted.add(option);
      const seq = attempt, valid = () => !dead && seq === attempt;
      let hls, clock, limit, fetching = !1, track, known = /* @__PURE__ */ new Set(), played = !1;
      const local = option.src.startsWith("blob:"), base = option.src.slice(0, option.src.lastIndexOf("/") + 1), converted = option.src.endsWith("index.m3u8"), element = document.createElement("video");
      element.defaultPlaybackRate = rate, element.muted = muted, video && (element.muted = video.muted, element.volume = video.volume), video = element, element.onvolumechange = () => {
        valid() && (muted = element.muted);
      }, element.onratechange = () => {
        valid() && rates.includes(element.playbackRate) && (rate = element.playbackRate, speed.value = String(rate), preference("rate", "", rate));
      }, element.controls = !0, element.playsInline = !0, element.preload = "auto", element.setAttribute("aria-label", document.title), element.poster = stage.dataset.poster || "", $("screen-media").replaceChildren(element), session = () => {
        clearInterval(clock), clearTimeout(limit), !element.ended && played && persist(), element.pause(), hls?.destroy(), element.removeAttribute("src"), element.load(), element.remove(), converted && otakuWeb.request(base + "close", { keepalive: !0 }).catch(() => {
        }), local && URL.revokeObjectURL(option.src);
      }, overlay(current > 3 ? "Resuming at " + time(current) + "\u2026" : "Loading episode\u2026");
      function unavailable() {
        if (!valid()) return;
        clear();
        const more = options.findIndex((o) => !attempted.has(o));
        !local && more !== -1 ? (source.value = String(more), play(options[more], attempted)) : overlay("This video couldn\u2019t load.", "Retry", find);
      }
      if (limit = setTimeout(unavailable, 6e4), cc.hidden = !option.captions, option.captions) {
        track = element.addTextTrack("subtitles", "English", "en");
        const mode = () => cc.setAttribute("aria-pressed", String(track.mode === "showing"));
        track.mode = preference(option.dub ? "dubcc" : "cc", option.dub ? "false" : "true") === "true" ? "showing" : "hidden", mode(), cc.onclick = () => {
          track.mode = track.mode === "showing" ? "hidden" : "showing", preference(option.dub ? "dubcc" : "cc", "", track.mode === "showing"), mode();
        }, element.textTracks.onchange = mode;
        const collect = async () => {
          if (!(!valid() || fetching || element.paused && played)) {
            fetching = !0;
            try {
              const r = await otakuWeb.request(base + "captions", { signal: task.signal });
              if (!valid() || !r.ok) return;
              for (const [a, b, text] of await r.json()) {
                const k = a + "/" + b + "/" + text;
                known.has(k) || b <= a || !Number.isFinite(b) || (known.add(k), track.addCue(new VTTCue(a, b, text.replaceAll("<", "&lt;"))));
              }
            } catch {
            } finally {
              fetching = !1;
            }
          }
        };
        clock = setInterval(collect, 2800), element.onseeked = collect, element.onloadeddata = collect;
      }
      const resume = current > 3 && current < option.seconds - 5 ? current : 0;
      function start() {
        valid() && (clearTimeout(limit), limit = setTimeout(unavailable, 6e4), element.play().catch((e) => {
          valid() && e.name === "NotAllowedError" && (clearTimeout(limit), overlay(resume ? "Continue at " + time(resume) : "", "\u25B6 Play", start));
        }));
      }
      element.onloadedmetadata = () => {
        valid() && (element.playbackRate = rate, strip.hidden = !1, displayTime(), resume && !hls && resume < element.duration && (element.currentTime = resume), start());
      }, element.onplaying = () => {
        valid() && (cancelNext(), clearTimeout(limit), played = !0, indicate("Playing"), status.hidden = !0, started || (started = !0, onPlay()));
      };
      function displayTime() {
        if (!valid() || !Number.isFinite(element.duration)) return;
        const progress = time(element.currentTime) + " / " + time(element.duration);
        $("watch-progress").textContent !== progress && ($("watch-progress").textContent = progress);
      }
      element.ontimeupdate = () => {
        displayTime(), valid() && played && !element.paused && Date.now() - last > 4500 && persist();
      }, element.onpause = () => {
        !valid() || element.ended || element.error || (clearTimeout(limit), played ? (persist(), indicate("Paused")) : overlay("Ready to watch", "\u25B6 Play", start));
      }, element.onended = () => {
        if (valid())
          if (persist(!0), indicate("Watched"), onDone?.(), checkNext) overlay("Episode finished", "Check next episode", () => {
            location.hash = next;
          });
          else if (next && !canAdvance) overlay("The next episode has no matching stream.", "All episodes", () => {
            location.hash = "show/" + id;
          });
          else if (canAdvance && auto.checked) {
            const advance = () => {
              valid() && (cancelNext(), location.hash = next);
            };
            overlay("Next episode in 8s", "Play next \u2192", advance), stay.hidden = !1, stay.onclick = () => overlay("Episode finished", "Next episode \u2192", advance);
            let left = 8;
            const tick = () => {
              if (!(!valid() || !auto.checked)) {
                if (--left <= 0) return advance();
                $("screen-message").textContent = "Next episode in " + left + "s", countdown = setTimeout(tick, 1e3);
              }
            };
            countdown = setTimeout(tick, 1e3);
          } else overlay("Episode finished", next ? "Next episode \u2192" : "Play again", () => {
            next ? location.hash = next : (element.currentTime = 0, start());
          });
      }, element.onwaiting = () => {
        valid() && played && !element.paused && (clearTimeout(limit), limit = setTimeout(unavailable, 5e4));
      }, element.oncanplay = () => {
        played && clearTimeout(limit);
      }, element.onerror = unavailable, !converted || element.canPlayType("application/vnd.apple.mpegurl") ? (element.src = option.src, start()) : loadHLS().then((Hls) => {
        if (valid()) {
          if (!Hls?.isSupported()) return unavailable();
          hls = new Hls({
            enableWorker: !1,
            backBufferLength: 24,
            maxBufferLength: 18,
            maxMaxBufferLength: 30,
            startPosition: resume,
            fragLoadPolicy: { default: {
              maxTimeToFirstByteMs: 45e3,
              maxLoadTimeMs: 55e3,
              timeoutRetry: null,
              errorRetry: { maxNumRetry: 1, retryDelayMs: 800, maxRetryDelayMs: 1500 }
            } }
          }), hls.on(Hls.Events.ERROR, (_, data) => {
            data.fatal && unavailable();
          }), hls.loadSource(option.src), hls.attachMedia(element);
        }
      }).catch(unavailable);
    }
    async function find() {
      clear();
      const seq = attempt;
      if (options = [], source.hidden = cc.hidden = !0, special || episode.number === 0) {
        overlay("No matching stream for this special.", "Open video", () => file.click());
        return;
      }
      overlay("Finding episode\u2026");
      try {
        const r = await otakuWeb.request("/local/video/find/" + id + "/" + episode.number, { signal: task.signal }), d = await r.json();
        if (!r.ok) throw Error();
        if (dead || seq !== attempt) return;
        options = d.options;
        const unchecked = d.unchecked || [];
        if (onIndex(d.numbers, unchecked, d.desktop), canAdvance = !!next && d.numbers.includes(episode.number + 1), checkNext = !!next && unchecked.includes(episode.number + 1), !options.length) {
          if (d.desktop?.includes(episode.number)) return overlay("This episode needs the Mac player.", "Open or download", () => {
            location.href = "/otaku/mac/#anime/episode/" + id + "/" + episode.number;
          });
          unchecked.includes(episode.number) ? overlay("Couldn\u2019t check this episode.", "Try again", find) : d.numbers.length || unchecked.length ? overlay("Episode " + episode.number + " has no stream yet.", "All episodes", () => {
            location.hash = "show/" + id;
          }) : overlay("No streams found for this season.", "Browse shows with video", () => {
            location.hash = "watch";
          });
          return;
        }
        const names = options.map((o) => [o.label, o.height ? o.height + "p" : ""].filter(Boolean).join(" \xB7 "));
        source.replaceChildren(...names.map((name, i) => new Option(name + (names.indexOf(name) !== names.lastIndexOf(name) ? " \xB7 " + (i + 1) : ""), i))), source.hidden = options.length < 2;
        const wanted = preference("track", ""), quality = preference("source-" + id, ""), match = names.indexOf(quality), index = match >= 0 ? match : Math.max(0, options.findIndex((o) => o.label !== "MP4" && o.label === wanted));
        source.value = index, source.onchange = () => {
          const option = options[+source.value];
          preference("source-" + id, "", names[+source.value]), option.label !== "MP4" && preference("track", "", option.label), play(option);
        }, play(options[index]);
      } catch {
        !dead && seq === attempt && overlay("Video lookup failed.", "Try again", find);
      }
    }
    file.onchange = () => {
      const selected = file.files[0];
      selected && (file.value = "", source.hidden = !0, play({ src: URL.createObjectURL(selected), seconds: 1 / 0 }));
    }, again.onclick = find, window.addEventListener("pagehide", (e) => {
      e.persisted ? started && !video?.ended && persist() : stop();
    }, { signal: task.signal }), document.addEventListener("keydown", (e) => {
      !video?.isConnected || e.altKey || e.ctrlKey || e.metaKey || e.target.closest("select,input,button,a,video") || [" ", "k", "f", "m", "ArrowLeft", "ArrowRight"].includes(e.key) && (e.preventDefault(), e.key === "f" ? document.fullscreenElement ? document.exitFullscreen() : video.requestFullscreen ? video.requestFullscreen().catch(() => {
      }) : video.webkitEnterFullscreen?.() : e.key === "m" ? video.muted = !video.muted : e.key.startsWith("Arrow") ? seek(e.key === "ArrowLeft" ? -10 : 10) : video.paused ? video.play().catch(() => {
      }) : video.pause());
    }, { signal: task.signal }), find();
  }
  window.episodePlayer = { mount, stop, read, time };
})();
