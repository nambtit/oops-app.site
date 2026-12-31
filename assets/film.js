// The film. The page shows the video; on a Mac with WebGL it plays the film live instead: the film's own HTML
// stage (film/stage/stage.html) in a 1920x1080 frame scaled to fit, each frame drawn with renderAt(t) at the
// soundtrack's position, so picture and sound cannot drift. The live film is a fraction of the video's size and
// sharp at any width. It falls back to the video, at the same moment, when the stage cannot be loaded or cannot
// keep up. iPhone and iPad always get the video: the stage's layers outgrow their memory for one tab, and Safari
// closes the page. Chapter buttons jump to a moment in either. ?video forces the video, ?live the live film on any
// device.
(function () {
  "use strict";
  var holder = document.querySelector(".film-frame");
  if (!holder) return;
  var video = holder.querySelector("video");
  var params = new URLSearchParams(location.search);
  var DURATION = 90;
  var POSTER_T = Number(holder.dataset.posterT);
  var live = null;

  function playVideoAt(t) {
    video.currentTime = t;
    video.play();
  }

  document.querySelectorAll(".chapters button").forEach(function (button) {
    button.addEventListener("click", function () {
      var t = Number(button.dataset.t);
      if (live) live.playFrom(t); else playVideoAt(t);
    });
  });

  // iPadOS reports a Mac platform too; only a Mac has no touch points.
  var mac = /Mac/.test(navigator.platform) && navigator.maxTouchPoints === 0;
  var webgl = (function () {
    try { return !!document.createElement("canvas").getContext("webgl2"); } catch (e) { return false; }
  })();
  var reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var wanted = params.has("live") || (mac && webgl && !reduceMotion && !params.has("video"));
  if (!wanted) return;

  var ICONS = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    muted: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  var box = document.createElement("div");
  box.className = "film-live paused";
  box.hidden = true;
  box.setAttribute("role", "group");
  box.setAttribute("aria-label", video.getAttribute("aria-label"));
  box.innerHTML =
    '<iframe class="film-stage" tabindex="-1" aria-hidden="true"></iframe>' +
    '<button type="button" class="film-big" aria-label="Play the film">' + ICONS.play + '</button>' +
    '<div class="film-bar">' +
    '<button type="button" class="film-toggle" aria-label="Play">' + ICONS.play + '</button>' +
    '<input type="range" class="film-seek" min="0" max="' + DURATION + '" step="0.1" value="0" aria-label="Position in the film">' +
    '<span class="film-time">0:00 / 1:30</span>' +
    '<button type="button" class="film-mute" aria-label="Mute">' + ICONS.sound + '</button>' +
    '</div>';
  holder.appendChild(box);

  var frame = box.querySelector(".film-stage");
  var big = box.querySelector(".film-big");
  var toggle = box.querySelector(".film-toggle");
  var seek = box.querySelector(".film-seek");
  var time = box.querySelector(".film-time");
  var mute = box.querySelector(".film-mute");
  var audio = new Audio(holder.dataset.audio);
  audio.preload = "metadata";

  function clock(t) {
    var s = Math.max(0, Math.floor(t));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  /** Scales the 1920x1080 stage to the box's width. */
  function fit() {
    frame.style.transform = "scale(" + box.clientWidth / 1920 + ")";
  }

  function stage() { return frame.contentWindow; }

  function draw(t) {
    stage().renderAt(Math.min(t, DURATION));
    seek.value = t;
    time.textContent = clock(t) + " / " + clock(DURATION);
  }

  var playing = false;
  // Frame pacing in the first seconds of playback: [frames, slow frames, last timestamp].
  var pace = { frames: 0, slow: 0, last: 0, done: false };

  /** Swaps to the video at the current moment, for good, when the stage drew too few frames on time. */
  function fallBack() {
    var t = audio.currentTime;
    playing = false;
    audio.pause();
    box.remove();
    live = null;
    video.hidden = false;
    playVideoAt(t);
  }

  function tick(now) {
    if (!playing) return;
    draw(audio.currentTime);
    if (!pace.done) {
      if (pace.last) {
        pace.frames++;
        if (now - pace.last > 50) pace.slow++;
      }
      pace.last = now;
      if (pace.frames >= 120) {
        pace.done = true;
        if (pace.slow / pace.frames > 0.2) { fallBack(); return; }
      }
    }
    requestAnimationFrame(tick);
  }

  function setPlaying(on) {
    playing = on;
    box.classList.toggle("paused", !on);
    toggle.innerHTML = on ? ICONS.pause : ICONS.play;
    toggle.setAttribute("aria-label", on ? "Pause" : "Play");
    if (on) { pace.last = 0; requestAnimationFrame(tick); }
  }

  /** Moves the soundtrack to `t`, once it knows its length if it does not yet (Safari ignores an earlier seek). */
  function seekTo(t) {
    if (audio.readyState >= 1) { audio.currentTime = t; return; }
    audio.addEventListener("loadedmetadata", function () { audio.currentTime = t; }, { once: true });
    audio.load();
  }

  function play() {
    if (audio.ended || audio.currentTime >= DURATION - 0.05) seekTo(0);
    audio.play().catch(function () { setPlaying(false); });
  }

  function pause() {
    audio.pause();
  }

  // The soundtrack's own events set the state, so the system's media keys and controls stay in step.
  audio.addEventListener("play", function () { setPlaying(true); });
  audio.addEventListener("pause", function () {
    setPlaying(false);
    if (live) draw(audio.currentTime);
  });

  big.addEventListener("click", play);
  toggle.addEventListener("click", function () { if (playing) pause(); else play(); });
  seek.addEventListener("input", function () {
    seekTo(Number(seek.value));
    draw(Number(seek.value));
  });
  mute.addEventListener("click", function () {
    audio.muted = !audio.muted;
    mute.innerHTML = audio.muted ? ICONS.muted : ICONS.sound;
    mute.setAttribute("aria-label", audio.muted ? "Unmute" : "Mute");
  });
  box.addEventListener("keydown", function (event) {
    if (event.target === seek || (event.key !== " " && event.key !== "k")) return;
    event.preventDefault();
    if (playing) pause(); else play();
  });
  audio.addEventListener("ended", function () { draw(DURATION); });

  // Live once the stage has drawn its first frame with the laptop body; the video stays if that takes too long.
  var waited = 0;
  function whenReady() {
    var w = stage();
    if (w && w.renderAt && w.renderBody && w.document.fonts.status === "loaded") {
      // Shown before drawing: the stage measures its elements on screen, and a hidden frame measures as zero.
      box.hidden = false;
      video.hidden = true;
      video.pause();
      fit();
      draw(POSTER_T);
      seek.value = 0;
      time.textContent = "0:00 / " + clock(DURATION);
      live = {
        playFrom: function (t) {
          seekTo(t);
          draw(t);
          if (!playing) play();
        }
      };
      return;
    }
    waited += 100;
    if (waited > 15000) { box.remove(); return; }
    setTimeout(whenReady, 100);
  }

  addEventListener("resize", fit);
  frame.addEventListener("load", whenReady);
  frame.src = holder.dataset.live + "?t=" + POSTER_T;
})();
