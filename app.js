(function () {
  "use strict";

  var stations = window.STATIONS || [];
  var root = document.documentElement;
  var audio = document.getElementById("audio");

  var el = {
    status: document.getElementById("status"),
    name: document.getElementById("stationName"),
    detail: document.getElementById("stationDetail"),
    message: document.getElementById("message"),
    play: document.getElementById("playBtn"),
    playLabel: document.getElementById("playLabel"),
    prev: document.getElementById("prevBtn"),
    next: document.getElementById("nextBtn"),
    list: document.getElementById("stationList"),
    size: document.getElementById("sizeBtn"),
    theme: document.getElementById("themeBtn"),
    themeColor: document.querySelector('meta[name="theme-color"]')
  };

  var SIZES = [
    { id: "large", label: "Large" },
    { id: "larger", label: "Larger" },
    { id: "largest", label: "Largest" }
  ];
  var THEMES = [
    { id: "yellow", label: "Yellow on black", bar: "#000000" },
    { id: "cream", label: "Black on cream", bar: "#FFFBEA" }
  ];

  var LOAD_TIMEOUT_MS = 20000;
  var current = 0;
  var wantPlaying = false;
  var loadTimer = null;
  var attempt = 0; // bumps on every play/stop so stale callbacks are ignored

  // ---------- storage (may be unavailable; never required) ----------
  function load(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  // ---------- settings ----------
  function indexById(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return i;
    return -1;
  }

  function applySize(id) {
    var i = Math.max(0, indexById(SIZES, id));
    root.dataset.size = SIZES[i].id;
    el.size.textContent = "Text size: " + SIZES[i].label;
  }

  function applyTheme(id) {
    var i = Math.max(0, indexById(THEMES, id));
    root.dataset.theme = THEMES[i].id;
    el.theme.textContent = "Colors: " + THEMES[i].label;
    if (el.themeColor) el.themeColor.content = THEMES[i].bar;
  }

  el.size.addEventListener("click", function () {
    var i = (indexById(SIZES, root.dataset.size) + 1) % SIZES.length;
    applySize(SIZES[i].id);
    save("scanner.size", SIZES[i].id);
  });

  el.theme.addEventListener("click", function () {
    var i = (indexById(THEMES, root.dataset.theme) + 1) % THEMES.length;
    applyTheme(THEMES[i].id);
    save("scanner.theme", THEMES[i].id);
  });

  // ---------- display ----------
  function setStatus(text) { el.status.textContent = text; }

  function setMessage(text, isError) {
    el.message.textContent = text || "";
    el.message.hidden = !text;
    el.message.classList.toggle("is-error", !!isError);
    // Keep the top short: a message replaces the station description.
    el.detail.hidden = !!text;
  }

  function setPlayingLook(playing) {
    el.play.classList.toggle("is-playing", playing);
    el.playLabel.textContent = playing ? "Pause" : "Play";
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = playing ? "playing" : "paused";
    }
  }

  function renderList() {
    el.list.innerHTML = "";
    stations.forEach(function (s, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "btn station-btn";
      var name = document.createElement("span");
      name.textContent = s.name;
      b.appendChild(name);
      if (i === current) {
        b.setAttribute("aria-current", "true");
        var tag = document.createElement("span");
        tag.className = "on-now";
        tag.textContent = "On now";
        b.appendChild(tag);
      }
      b.addEventListener("click", function () {
        selectStation(i, true);
        window.scrollTo(0, 0);
        el.play.focus({ preventScroll: true });
      });
      li.appendChild(b);
      el.list.appendChild(li);
    });
  }

  function renderStation() {
    var s = stations[current];
    el.name.textContent = s.name;
    el.detail.textContent = s.detail || "";
    el.prev.setAttribute("aria-label", "Previous station");
    el.next.setAttribute("aria-label", "Next station");
    renderList();
    updateMediaSession();
  }

  // ---------- playback ----------
  function popoutUrl(s) {
    return "https://www.broadcastify.com/listen/feed/popout.php?feedId=" + encodeURIComponent(s.feedId);
  }

  function clearLoadTimer() {
    if (loadTimer) { clearTimeout(loadTimer); loadTimer = null; }
  }

  function showError(text) {
    clearLoadTimer();
    wantPlaying = false;
    setPlayingLook(false);
    setStatus("Not playing");
    setMessage(text, true);
  }

  function stopAudio() {
    attempt++;
    clearLoadTimer();
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }

  function play() {
    var s = stations[current];
    setMessage("");

    if (!s.streamUrl) {
      // Fallback: Broadcastify's own player, in its own window.
      stopAudio();
      wantPlaying = false;
      setPlayingLook(false);
      var w = window.open(popoutUrl(s), "broadcastify");
      if (!w) { window.location.href = popoutUrl(s); return; }
      setStatus("Opened");
      setMessage("Sound plays in the Broadcastify window. An ad may play first.");
      return;
    }

    wantPlaying = true;
    setPlayingLook(true);
    setStatus("Loading…");
    var mine = ++attempt;
    // Always reload a live stream so it starts at "now", not where it paused.
    audio.src = s.streamUrl;
    clearLoadTimer();
    loadTimer = setTimeout(function () {
      if (mine === attempt && wantPlaying && audio.paused) {
        stopAudio();
        showError("This station is not answering. It may be off the air. Try again later, or try another station.");
      }
    }, LOAD_TIMEOUT_MS);
    var p = audio.play();
    if (p && p.catch) {
      p.catch(function (err) {
        if (mine !== attempt || (err && err.name === "AbortError")) return;
        if (wantPlaying) showError("The sound could not start. Press Play again.");
      });
    }
  }

  function pause() {
    wantPlaying = false;
    stopAudio();
    setPlayingLook(false);
    setStatus("Paused");
    setMessage("");
  }

  function togglePlay() {
    if (wantPlaying) pause(); else play();
  }

  function selectStation(i, autoplay) {
    if (!stations.length) return;
    current = (i + stations.length) % stations.length;
    save("scanner.station", stations[current].id);
    var keepGoing = autoplay || wantPlaying;
    stopAudio();
    wantPlaying = false;
    setPlayingLook(false);
    setStatus("Ready");
    setMessage("");
    renderStation();
    if (keepGoing) play();
  }

  audio.addEventListener("playing", function () {
    clearLoadTimer();
    if (!wantPlaying) return;
    setStatus("Playing");
    setMessage("");
  });
  audio.addEventListener("waiting", function () {
    if (wantPlaying) setStatus("Loading…");
  });
  audio.addEventListener("error", function () {
    if (!wantPlaying || !audio.getAttribute("src")) return;
    showError("This station is not working right now. Try again later, or try another station.");
  });
  audio.addEventListener("ended", function () {
    // Live streams should not end; if one does, try once to reconnect.
    if (wantPlaying) play();
  });
  // Paused from outside (lock screen, headphones, phone call).
  audio.addEventListener("pause", function () {
    if (wantPlaying && audio.getAttribute("src") && !audio.ended && audio.readyState > 0) {
      wantPlaying = false;
      clearLoadTimer();
      setPlayingLook(false);
      setStatus("Paused");
    }
  });

  el.play.addEventListener("click", togglePlay);
  el.prev.addEventListener("click", function () { selectStation(current - 1, false); });
  el.next.addEventListener("click", function () { selectStation(current + 1, false); });

  // ---------- lock-screen controls ----------
  function updateMediaSession() {
    if (!("mediaSession" in navigator) || !window.MediaMetadata) return;
    var s = stations[current];
    navigator.mediaSession.metadata = new MediaMetadata({
      title: s.name,
      artist: "Frederick County scanner",
      album: s.detail || "",
      artwork: [
        { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }
      ]
    });
  }

  if ("mediaSession" in navigator) {
    var ms = navigator.mediaSession;
    var handlers = {
      play: function () { if (!wantPlaying) play(); },
      pause: function () { if (wantPlaying) pause(); },
      stop: function () { pause(); },
      previoustrack: function () { selectStation(current - 1, false); },
      nexttrack: function () { selectStation(current + 1, false); }
    };
    Object.keys(handlers).forEach(function (action) {
      try { ms.setActionHandler(action, handlers[action]); } catch (e) {}
    });
  }

  // ---------- start ----------
  applySize(root.dataset.size);
  applyTheme(root.dataset.theme);

  if (!stations.length) {
    el.name.textContent = "No stations";
    showError("No stations are set up. Add them in stations.js.");
    el.play.disabled = true;
    return;
  }

  var saved = indexById(stations, load("scanner.station"));
  current = saved >= 0 ? saved : 0;
  setStatus("Ready");
  renderStation();

  if ("serviceWorker" in navigator &&
      (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
})();
