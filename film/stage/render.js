// Draws any frame of the film: renderAt(t). Part 1: setup, keyboard, camera, laptop lighting.

// ---------- setup ----------
// Keyboard rows: [label, width in key units, id]; widths add up to the same row length.
const KB2 = [
  [["esc", 1.545, "esc"], ...Array.from({ length: 12 }, (_, i) => ["F" + (i + 1), 1]), ["", 1]],
  [["`", 1, "grave"], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1], ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["-", 1], ["=", 1], ["delete", 1.545]],
  [["tab", 1.545, "tab"], ["Q", 1], ["W", 1], ["E", 1, "e"], ["R", 1], ["T", 1, "t"], ["Y", 1], ["U", 1], ["I", 1], ["O", 1], ["P", 1], ["[", 1], ["]", 1], ["\\", 1]],
  [["caps lock", 1.77, "caps"], ["A", 1, "a"], ["S", 1], ["D", 1], ["F", 1], ["G", 1], ["H", 1], ["J", 1], ["K", 1], ["L", 1], [";", 1], ["'", 1], ["return", 1.775, "return"]],
  [["shift", 2.27, "shiftL"], ["Z", 1], ["X", 1], ["C", 1, "c"], ["V", 1], ["B", 1, "b"], ["N", 1], ["M", 1], [",", 1, "comma"], [".", 1], ["/", 1], ["shift", 2.275]],
  [["fn", 1], [CTRL, 1], [OPT, 1, "optL"], [CMD, 1.25, "cmdL"], ["", 5.045, "space"], [CMD, 1.25, "cmdR"], [OPT, 1, "optR"], [LEFT, 1, "left"], [UP + DOWN, 1], [RIGHT, 1, "right"]],
];
/** A key's id: the given one, else the letter for letter keys. */
const keyId = (label, id) => id || (/^[A-Z]$/.test(label) ? label.toLowerCase() : undefined);
$("keys2").innerHTML = KB2.map((row, r) => `<div class="krow2">${row.map(([label, w, id]) =>
  `<div class="k ${r === 0 ? "fn" : ""} ${r > 0 && label.length <= 2 ? "center" : ""}" ${keyId(label, id) ? `id="k-${keyId(label, id)}"` : ""} style="width:${88 * w - 8}px">${label}</div>`).join("")}</div>`).join("");

function setText(id, html) { const e = $(id); if (e.__html !== html) { e.innerHTML = html; e.__html = html; } }
function show(id, o) { const e = $(id); e.style.opacity = o; e.style.display = o > 0.001 ? "" : "none"; }

/** The front window at time t, and when it came to the front. */
function focusAt(t) {
  let current = FOCUS[0];
  for (const f of FOCUS) if (t >= f[0]) current = f;
  return current;
}

// ---------- camera ----------
const SHOT_KEYS = ["fx", "fy", "fz", "s", "tilt", "yaw", "sy", "blurLid", "blurDeck"];
function cameraAt(t) {
  let i = 0;
  while (i < CAMERA.length - 1 && t >= CAMERA[i + 1][0]) i++;
  const [t0, a] = CAMERA[i], next = CAMERA[Math.min(i + 1, CAMERA.length - 1)];
  const k = next[0] > t0 ? ease(seg(t, t0, next[0])) : 0;
  const shot = {};
  for (const key of SHOT_KEYS) shot[key] = lerp(SHOTS[a][key], SHOTS[next[1]][key], k);
  // A slow drift so no shot is ever still.
  shot.yaw += 0.8 * Math.sin(t / 3.1);
  shot.tilt += 0.4 * Math.sin(t / 4.3);
  return shot;
}

function renderCamera(t) {
  const c = cameraAt(t);
  $("rig").style.transform = `translate3d(960px, ${c.sy}px, 0) rotateX(${-c.tilt}deg) rotateY(${c.yaw}deg) ` +
    `scale3d(${c.s}, ${c.s}, ${c.s}) translate3d(${-c.fx}px, ${-c.fy}px, ${-c.fz}px)`;
  $("lid").style.filter = c.blurLid > 0.2 ? `blur(${c.blurLid}px)` : "none";
  $("deck").style.filter = c.blurDeck > 0.2 ? `blur(${c.blurDeck}px)` : "none";
  // The glass highlight slides as the camera turns.
  $("glass").style.backgroundPosition = `${50 + c.yaw * 2.2}% 0`;
  $("glass").style.backgroundSize = "220% 100%";
  // Room lights.
  $("blob1").style.transform = `translate(${-250 + 120 * Math.sin(t / 7) - c.yaw * 8}px, ${-200 + 80 * Math.cos(t / 9)}px)`;
  $("blob2").style.transform = `translate(${1250 + 140 * Math.cos(t / 8) - c.yaw * 8}px, ${520 + 90 * Math.sin(t / 6)}px)`;
  // Fades in from the paper color at the start and back to it at the end.
  $("fade").style.opacity = t < 0.5 ? 1 - seg(t, 0, 0.5) : t > 89 ? seg(t, 89, 90) : 0;
}

/** The display wakes, and the keyboard takes the color of the front app. */
function renderLight(t) {
  const [, id] = focusAt(t);
  const wake = ease(seg(t, 0.4, 1.4));
  $("display").style.filter = wake < 1 ? `brightness(${wake})` : "none";
  $("spill").style.setProperty("--spill", SPILL[id]);
  $("spill").style.opacity = 0.4 + 0.6 * wake;
}

// ---------- frame ----------
function renderAt(t) {
  renderCamera(t);
  // Steep top-down shots see the bright studio ceiling in the metal; dim it so the deck stays Space Black.
  if (window.renderBody) window.renderBody(lerp(1, 0.3, seg(cameraAt(t).tilt, 30, 60)));
  renderLight(t);
  if (typeof renderContent === "function") renderContent(t);
  if (typeof renderOverlays === "function") renderOverlays(t);
}
window.renderAt = renderAt;
window.DURATION = DURATION;
renderAt(Number(new URLSearchParams(location.search).get("t") || 0));
