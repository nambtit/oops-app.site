// Draws the keyboard's lit keys and everything over the picture: renderOverlays(t).

/** Key presses for typed text: one key per character, spread over [start, end]. */
function typingKeys(text, [start, end]) {
  const step = (end - start) / text.length;
  return [...text].map((ch, i) => {
    const id = ch === " " ? "space" : /[a-z]/i.test(ch) ? ch.toLowerCase() : null;
    return id ? [start + i * step, start + i * step + step * 0.7, [id]] : null;
  }).filter(Boolean);
}
const ALL_KEYS = [...KEYS, ...typingKeys(AGENT_PROMPT, TYPE_AGENT), ...typingKeys(AGENT_PROMPT_END, TYPE_AGENT_END), ...typingKeys("Pushed.", TYPE_CHAT), ...FEATURE_KEYS];

function renderKeys(t) {
  const down = new Set();
  for (const [a, b, ids] of ALL_KEYS) if (t >= a && t < b) ids.forEach(id => down.add(id));
  document.querySelectorAll(".k[id]").forEach(e => e.classList.toggle("down", down.has(e.id.slice(2))));
  const capsMine = t > 17.0 && t < 67.2;
  $("k-caps").classList.toggle("mine", capsMine && !down.has("caps"));
  const thumbs = t > 51.6 && t < 67.4;
  for (const [id, label, word] of [["cmdR", CMD, "home"], ["optR", OPT, "end"]]) {
    $("k-" + id).classList.toggle("mine", thumbs && !down.has(id));
    $("k-" + id).classList.toggle("center", !thumbs);
    setText("k-" + id, thumbs ? word : label);
  }
}

function renderKeycast(t) {
  const entry = KEYCAST.find(([a, b]) => t >= a && t < b);
  show("keycast", entry ? window01(t, entry[0], entry[1], 0.1, 0.2) : 0);
  if (!entry) return;
  const [, , keys, note, kind] = entry;
  let shown = keys;
  let shownNote = note;
  if (kind === "tabs") {
    const back = t >= 8.55;
    shown = back ? [CMD, SHIFT, "Tab"] : [CMD, "Tab"];
    shownNote = back ? "one back" : `x ${Math.max(1, TABS.filter(h => t >= h).length)}`;
  }
  if (kind === "backticks") { shown = [CMD, "`"]; shownNote = `next window x ${Math.max(1, BACKTICKS.filter(h => t >= h).length)}`; }
  const label = k => k === "caps" ? "caps lock" : k;
  const caps = shown.map(k => `<span class="cap ${k === "caps" || k.startsWith("right") ? "gold" : ""} ${label(k).length > 2 ? "word" : ""}">${label(k)}</span>`).join("");
  setText("keycast", caps + (shownNote ? `<span class="note">${shownNote}</span>` : ""));
}

/** The captions around `index` that share its eyebrow with gaps under 0.6 s: [first start, last end]. */
function eyebrowRun(index) {
  let a = index, b = index;
  const same = (i, j) => CAPTIONS[i][3] && CAPTIONS[i][3] === CAPTIONS[j][3];
  while (a > 0 && same(a - 1, a) && CAPTIONS[a][0] - CAPTIONS[a - 1][1] < 0.6) a--;
  while (b < CAPTIONS.length - 1 && same(b, b + 1) && CAPTIONS[b + 1][0] - CAPTIONS[b][1] < 0.6) b++;
  return [CAPTIONS[a][0], CAPTIONS[b][1]];
}

function renderEyebrow(t) {
  const index = CAPTIONS.findIndex(([a], i) => t >= a && (i === CAPTIONS.length - 1 || t < CAPTIONS[i + 1][0]));
  if (index < 0 || !CAPTIONS[index][3]) { show("eyebrow", 0); return; }
  const [a, b] = eyebrowRun(index);
  const o = window01(t, a, b, 0.25, 0.25);
  setText("eyebrow", CAPTIONS[index][3]);
  show("eyebrow", o);
}

function renderCaption(t) {
  renderEyebrow(t);
  const entry = CAPTIONS.find(([a, b]) => t >= a && t < b);
  const o = entry ? window01(t, entry[0], entry[1], 0.25, 0.25) : 0;
  show("caption", o);
  if (!entry) return;
  setText("caption", entry[2]);
  $("caption").classList.toggle("center", entry[4] === "center");
  const em = $("caption").querySelector("em");
  if (em) em.style.opacity = easeOut(seg(t, entry[0] + 0.15, entry[0] + 0.45));
  $("caption").style.transform = `translateY(${(1 - easeOut(seg(t, entry[0], entry[0] + 0.5))) * -12}px)`;
}

function renderCounter(t) {
  show("counter", 0);
}

/** The default clipboard: one slot; the second copy pushes the first out, crumpled. */
function renderSlot(t) {
  show("slot", window01(t, 14.4, 17.0, 0.3, 0.5));
  const cards = ['<div class="frame"></div>'];
  SLOT.forEach(([at, kind, text], i) => {
    if (t < at) return;
    const k = easeOut(seg(t, at, at + 0.45));
    let x = lerp(-260, 0, k), y = 40, rot = 0, s = 1, o = k;
    const pushed = i === 0 ? seg(t, SLOT[1][0], SLOT[1][0] + 0.9) : 0;
    if (pushed > 0) {
      const p = ease(pushed);
      x = 180 * p; y = 40 + 380 * p * p; rot = 38 * p; s = 1 - 0.45 * p; o = 1 - p;
    }
    cards.push(`<div class="card" style="top:0;transform:translate(${x}px,${y}px) rotate(${rot}deg) scale(${s});opacity:${o};` +
      `${pushed > 0 ? `filter:grayscale(${pushed}) blur(${pushed * 1.5}px);` : ""}">${icon(kind)}<div style="min-width:0"><div class="t">${text}</div>` +
      `<div class="s">${pushed > 0 ? "replaced" : "on the clipboard"}</div></div></div>`);
  });
  setText("slotcards", cards.join(""));
}

// The history keys of CARDS, in CARDS order (see CLIPS and POPUP_ORDER).
const CARD_KEYS = ["fix", "link", "order"];

/** When card `i` was last copied or pasted by `time`: a paste moves it to the top, as the app does. */
function lastUsed(i, time) {
  let last = CARDS[i][0];
  PASTES.forEach(([at, index], s) => { if (at <= time && POPUP_ORDER[s][index] === CARD_KEYS[i]) last = Math.max(last, at); });
  return last;
}

/** Card `i`'s place in the panel at `time`, 0 on top: how many cards on screen were copied or pasted after it. */
function cardRank(i, time) {
  return CARDS.filter((c, j) => j !== i && time >= c[0] - 0.35 && lastUsed(j, time) > lastUsed(i, time)).length;
}

function renderClipStack(t) {
  show("clipstack", window01(t, 36.6, 51.8, 0.5, 0.6));
  const cards = [];
  CARDS.forEach(([at, fx, fy, kind, text, source], i) => {
    if (t < at - 0.35) return;
    const k = easeOut(seg(t, at - 0.35, at + 0.1));
    // A paste slides the cards to their new order over 0.35 s.
    const paste = PASTES.map(([at]) => at).filter(at => at <= t).pop();
    const rank = paste === undefined ? cardRank(i, t) : lerp(cardRank(i, paste - 0.001), cardRank(i, t), easeOut(seg(t, paste, paste + 0.35)));
    const x = lerp(fx - 1470, 0, k), y = lerp(fy - 240, 40 + rank * 92, k);
    const pinned = i === 1 && t > PIN_AT;
    const lift = pinned ? 1 + 0.04 * Math.sin(Math.PI * seg(t, PIN_AT, PIN_AT + 0.5)) + 0.02 * (t > PIN_AT + 0.25) : 1;
    cards.push(`<div class="card ${pinned ? "pinned" : ""}" style="transform:translate(${x}px,${y}px) scale(${lerp(0.6, 1, k) * lift});opacity:${k};z-index:${pinned ? 2 : 1}">${icon(kind)}` +
      `<div style="min-width:0"><div class="t">${text}</div><div class="s">${source}</div></div>${pinned ? `<span class="pin">PINNED</span>` : ""}</div>`);
  });
  setText("cards", cards.join(""));
}

/** A screen point on the laptop: the center of an element inside the 3D stage, after projection. */
function screenPoint(id) {
  const r = $(id).getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}


/** The six parts as tiles beside the laptop, each tied to its key or screen spot by a leader line and labeled with
 * its move; the flow strip under the caption lights each move as its first part arrives. The tiles fade out in place
 * before the closing line. */
function renderFeatures(t) {
  const on = t > FEATURES[0][0] - 0.1 && t < FEATURES_OUT + 0.6;
  show("features", on ? 1 : 0);
  if (!on) return;
  const tiles = [], leads = [];
  FEATURES.forEach(([at, side, row, kind, title, line, anchor, stage], i) => {
    if (t < at) return;
    const k = easeOut(seg(t, at, at + 0.45));
    const out = ease(seg(t, FEATURES_OUT, FEATURES_OUT + 0.35));
    const x = side === "L" ? 96 : 1424, y = [236, 500, 764][row];
    const [ax, ay] = screenPoint(anchor);
    const ex = side === "L" ? x + 400 : x, ey = y + 116;
    tiles.push(`<div class="ftile" style="left:${x}px;top:${y}px;opacity:${k * (1 - out)};transform:translateY(${(1 - k) * 16}px) scale(${1 - 0.04 * out})">` +
      `<div class="vis">${TILE_VIS[kind](kind === "awake" ? Math.min((t - at) / 2.4, 1) : ((t - at) / 2.4) % 1)}</div><i class="stage">${STAGES[stage]}</i><b>${title}</b><span>${line}</span></div>`);
    const draw = easeOut(seg(t, at + 0.35, at + 0.65)) * (1 - ease(seg(t, FEATURES_OUT, FEATURES_OUT + 0.3)));
    const dot = draw * (1 - ease(seg(t, FEATURES_OUT, FEATURES_OUT + 0.15)));
    if (draw > 0) {
      const mx = side === "L" ? ex + 40 : ex - 40;
      const len = Math.abs(mx - ex) + Math.hypot(ax - mx, ay - ey);
      leads.push(`<path class="lead" d="M${ex} ${ey} H${mx} L${ax} ${ay}" stroke-dasharray="${len}" stroke-dashoffset="${len * (1 - draw)}"/>` +
        (draw > 0.6 ? `<circle class="dot" cx="${ax}" cy="${ay}" r="5" opacity="${dot}"/>` : ""));
    }
  });
  setText("features", `<svg>${leads.join("")}</svg>${tiles.join("")}`);
}

/** The flow strip under the caption: the four moves joined by "+", each lit once its first part has arrived. */
function renderFlow(t) {
  const o = window01(t, FEATURES[0][0], CAPTIONS.find(c => c[2].startsWith("One flow"))[1], 0.4, 0.35);
  show("flow", o);
  if (o <= 0) return;
  setText("flow", STAGES.map((name, i) => {
    const at = FEATURES.find(f => f[7] === i)[0];
    return `${i ? '<i class="plus">+</i>' : ""}<span class="${t >= at ? "lit" : ""}">${name}</span>`;
  }).join(""));
}

/** Four trust facts in a 2x2 grid left of the laptop, and a chip by oops in the Accessibility list. */
function renderStats(t) {
  const o = window01(t, STATS_AT[0], STATS_AT[1], 0.4, 0.4);
  show("stats", o);
  show("chip", window01(t, STATS_AT[0] + 1.0, STATS_AT[1], 0.4, 0.4));
  if (o <= 0) return;
  setText("stats", STATS.map(([big, small, icon], i) => {
    const k = easeOut(seg(t, STATS_AT[0] + 0.2 + i * 0.25, STATS_AT[0] + 0.65 + i * 0.25));
    return `<div style="opacity:${k};transform:translateY(${(1 - k) * 16}px)"><svg viewBox="0 0 24 24">${icon}</svg><b>${big}</b><span>${small}</span></div>`;
  }).join(""));
  const [x] = screenPoint("accOops");
  setText("chip", ACCESS_CHIP);
  // The chip sits above the lid, right-aligned to the oops row, so it never covers the list.
  $("chip").style.transform = `translate(calc(${Math.min(x + 60, 1824)}px - 100%), 244px)`;
}

/** The closing card on clean paper: icon, name, line, link. */
function renderEndCard(t) {
  const k = easeOut(seg(t, 85.95, 86.7));
  show("endcard", k);
  if (k <= 0) return;
  setText("endcard", `<img src="../assets/icon-512.png"><div class="name">oops</div><div class="line">Made for one real workflow. Free for yours.</div>` +
    `<div class="pill">Free for macOS - nambtit.github.io/oops-app.site</div>`);
  $("endcard").style.transform = `translateY(${(1 - k) * 24}px)`;
}

function renderDarken(t) {
  // The friction act ends in darkness, with only the Caps Lock key left lit.
  const quiet = window01(t, 16.9, 18.8, 0.4, 0.5) * 0.85;
  $("darken").style.opacity = quiet;
  if (quiet > 0) {
    const r = $("k-caps").getBoundingClientRect();
    $("darken").style.background = `radial-gradient(ellipse ${r.width * 0.9}px ${r.height * 1.1}px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px, rgba(0,0,0,0) 40%, #000 100%)`;
  } else {
    $("darken").style.background = "#000";
  }
}

function renderCredit(t) {
  show("credit", ease(seg(t, 85.6, 86.6)));
  setText("credit", MUSIC_CREDIT);
}

function renderOverlays(t) {
  renderKeys(t);
  renderKeycast(t);
  renderCaption(t);
  renderCounter(t);
  renderSlot(t);
  renderClipStack(t);
  renderFeatures(t);
  renderFlow(t);
  renderStats(t);
  renderEndCard(t);
  renderDarken(t);
  renderCredit(t);
}
