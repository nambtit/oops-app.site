// Shared pieces: key symbols, easing and timing math, and the app icons.
// ---------- symbols (escaped so the source stays ASCII) ----------
const CMD = "\u2318", OPT = "\u2325", CAPS = "\u21EA", SHIFT = "\u21E7", CTRL = "\u2303";
const LEFT = "\u2190", RIGHT = "\u2192", UP = "\u2191", DOWN = "\u2193", TO = "\u2192", PIN = "\u2605";

// ---------- math ----------
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const easeOut = k => 1 - Math.pow(1 - k, 3);
const seg = (t, a, b) => clamp((t - a) / (b - a));
/** 0 -> 1 over [a, a+fi], 1 until b-fo, then -> 0 by b. */
const window01 = (t, a, b, fi = 0.4, fo = 0.4) => t < a || t > b ? 0 : Math.min(ease(seg(t, a, a + fi)), ease(1 - seg(t, b - fo, b)));
const $ = id => document.getElementById(id);
function track(keys, t) {
  if (t <= keys[0][0]) return keys[0].slice(1);
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const k = ease(seg(t, keys[i - 1][0], keys[i][0]));
      return keys[i].slice(1).map((v, j) => lerp(keys[i - 1][j + 1], v, k));
    }
  }
  return keys[keys.length - 1].slice(1);
}


// ---------- app icons ----------
const ICONS = {
  browser: ["linear-gradient(160deg,#5ab0ff,#1d5fd6)", '<circle cx="12" cy="12" r="9" fill="none" stroke="#fff" stroke-width="2"/><path d="M15.5 8.5 L13 13 L8.5 15.5 L11 11 Z" fill="#fff"/>'],
  editor: ["linear-gradient(160deg,#3d8bfd,#5b3df5)", '<path d="M9 7 L4 12 L9 17 M15 7 L20 12 L15 17" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'],
  term: ["linear-gradient(160deg,#3a3f4b,#16181d)", '<path d="M5 8 L10 12 L5 16" fill="none" stroke="#7ee787" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 17 H19" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'],
  chat: ["linear-gradient(160deg,#9b6bff,#5a2fd1)", '<path d="M4 6 H20 V15 H11 L7 19 V15 H4 Z" fill="#fff"/>'],
  mail: ["linear-gradient(160deg,#4cc2ff,#1677d9)", '<rect x="3.5" y="6" width="17" height="12" rx="2" fill="#fff"/><path d="M4 7 L12 13 L20 7" fill="none" stroke="#1677d9" stroke-width="1.8"/>'],
  docs: ["linear-gradient(160deg,#ffd36b,#f29a1d)", '<rect x="6" y="3.5" width="12" height="17" rx="2" fill="#fff"/><path d="M9 9 H15 M9 12.5 H15 M9 16 H13" stroke="#f29a1d" stroke-width="1.6"/>'],
  music: ["linear-gradient(160deg,#ff6b8b,#e0284f)", '<path d="M10 17 V6 L18 4.5 V15" fill="none" stroke="#fff" stroke-width="2"/><circle cx="8" cy="17" r="2.4" fill="#fff"/><circle cx="16" cy="15" r="2.4" fill="#fff"/>'],
  notes: ["linear-gradient(160deg,#fff3a6,#f5c542)", '<path d="M6 7 H18 M6 11 H18 M6 15 H14" stroke="#8a6a00" stroke-width="2" stroke-linecap="round"/>'],
  cal: ["linear-gradient(160deg,#ffffff,#e9e9ee)", '<rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="#e0284f" stroke-width="2"/><path d="M4 9 H20" stroke="#e0284f" stroke-width="2"/>'],
  design: ["linear-gradient(160deg,#ff8a3d,#a23de0)", '<circle cx="9" cy="9" r="4" fill="#fff"/><rect x="11" y="11" width="8" height="8" rx="2" fill="#fff" opacity="0.8"/>'],
  script: ["linear-gradient(160deg,#f2f2f2,#bdbdbd)", '<path d="M7 5 H15 L18 8 V19 H7 Z" fill="#fff" stroke="#555" stroke-width="1.4"/><path d="M9.5 11 L11.5 13 L9.5 15 M13 15 H16" stroke="#555" stroke-width="1.4" fill="none"/>'],
  plist: ["linear-gradient(160deg,#6d7280,#3b3f49)", '<path d="M7 7 H17 M7 12 H17 M7 17 H13" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'],
  clip: ["linear-gradient(160deg,#5ed3a8,#18936c)", '<rect x="7" y="5" width="10" height="15" rx="2" fill="none" stroke="#fff" stroke-width="2"/><rect x="9.5" y="3.5" width="5" height="3" rx="1" fill="#fff"/>'],
  awake: ["linear-gradient(160deg,#ffcf5a,#f08a1d)", '<circle cx="12" cy="12" r="4.5" fill="#fff"/><path d="M12 3 V5.5 M12 18.5 V21 M3 12 H5.5 M18.5 12 H21 M5.6 5.6 L7.4 7.4 M16.6 16.6 L18.4 18.4 M5.6 18.4 L7.4 16.6 M16.6 7.4 L18.4 5.6" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'],
  windows: ["linear-gradient(160deg,#7aa7ff,#3a5fd9)", '<rect x="4" y="6" width="7.5" height="12" rx="1.5" fill="#fff"/><rect x="12.5" y="6" width="7.5" height="12" rx="1.5" fill="#fff" opacity="0.7"/>'],
  pointer: ["linear-gradient(160deg,#9aa3b5,#4c5466)", '<path d="M8 4 L8 18 L11.5 14.5 L14 20 L16 19 L13.5 13.5 L18 13.5 Z" fill="#fff"/>'],
};
const icon = (kind, cls = "") => `<div class="icon ${cls}" style="background:${ICONS[kind][0]}"><svg viewBox="0 0 24 24">${ICONS[kind][1]}</svg></div>`;
