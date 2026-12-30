// The small live pictures of each part of oops (Caps Lock shortcuts, key remapping, clipboard history, window
// layouts, keep awake, the pointer), as the film's tiles show them and the website's flow section reuses them.
// TILE_VIS[kind](u) returns the HTML of one moment, u in 0..1 through a loop; the styles are in tiles.css. Needs
// common.js (keys, easing) and apps.js (the app icons). Images load from TILE_ASSETS (window.TILE_ASSETS, default "../assets/").
const TILE_ASSETS = window.TILE_ASSETS || "../assets/";

/** A feature tile's looping visual at loop time u (0..1). */
const TILE_VIS = {
  caps(u) {
    const apps = [["T", "term"], ["B", "browser"], ["D", "database"], ["M", "meeting"], ["S", "teamchat"], ["E", "code"]];
    const [letter, kind] = apps[Math.floor(u * apps.length) % apps.length];
    return `<div class="v-row"><span class="v-cap acc">caps lock</span><span class="v-plus">+</span><span class="v-cap">${letter}</span><span class="v-to">${TO}</span>${icon(kind, "v-icon")}</div>`;
  },
  remap(u) {
    const flipped = u > 0.25;
    const caret = u < 0.5 ? 0 : u < 0.75 ? 100 : 0;
    return `<div class="v-row"><span class="v-cap ${flipped ? "acc" : ""}">${flipped ? "Home" : "right " + CMD}</span><span class="v-cap ${flipped ? "acc" : ""}">${flipped ? "End" : "right " + OPT}</span></div>` +
      `<div class="v-line"><span>return await submit(order, token);</span><i style="left:${caret}%"></i></div>`;
  },
  /** The clipboard history, `rows` items (3 in the film's tile, up to 6 on a taller card), stepping down the list. */
  clip(u, rows = 3) {
    const step = Math.min(rows - 1, Math.floor(u * (rows + 1)));
    // The history as the film leaves it: the order ID pasted last, the pinned link, the fix, then older copies.
    const items = [["database", "ord_9F2K71"], ["browser", "tracker.example.com/OOPS-142"], ["term", "refreshToken({ force: true })"],
      ["incident", "INC-231 Checkout retries failing"], ["teamchat", "#inc-231"], ["browser", "Tokens expire after 15 minutes."]];
    return `<div class="v-clips">${items.slice(0, rows).map(([k, text], i) =>
      `<div class="${i === step ? "on" : ""}">${icon(k, "v-mini")}<span>${text}</span>${i === 1 && u > 0.7 ? '<b>PINNED</b>' : ""}</div>`).join("")}</div>`;
  },
  windows(u) {
    const full = ease(seg(u, 0.55, 0.8));
    const l = `left:${lerp(6, 6, full)}%;width:${lerp(43, 88, full)}%`, r = `left:51%;width:43%;opacity:${1 - full}`;
    return `<div class="v-screen"><div class="v-win a" style="${l}"></div><div class="v-win b" style="${r}"></div></div>`;
  },
  awake(u) {
    const on = u > 0.2;
    const sweep = on ? seg(u, 0.2, 1) * 360 : 0;
    return `<div class="v-menu"><img src="${TILE_ASSETS}glyph.png"></div><div class="v-row"><span class="v-label">Keep awake</span>` +
      `<span class="v-switch ${on ? "on" : ""}"></span><span class="v-ring" style="background:conic-gradient(var(--accent-glow) ${sweep}deg, #2c2f36 0)"></span></div>`;
  },
  pointer(u) {
    const right = u > 0.45;
    const k = ease(seg(u, 0.45, 0.75));
    const x = right ? lerp(24, 74, k) : 24, y = right ? lerp(50, 50, k) : 50;
    return `<div class="v-screen"><div class="v-win a ${right ? "" : "on"}" style="left:6%;width:40%"></div><div class="v-win b ${right ? "on" : ""}" style="left:54%;width:40%"></div>` +
      `<svg class="v-cursor" style="left:${x}%;top:${y}%" viewBox="0 0 30 40"><path d="M3 2 L3 32 L10 25 L15 37 L20 35 L15 23 L25 23 Z" fill="#fff" stroke="#000" stroke-width="2"/></svg></div>`;
  },
};
