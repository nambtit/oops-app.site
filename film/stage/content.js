// Draws what is on the laptop's display: renderContent(t).
buildApps();

const FULL = [0, 30, 1440, 870];
const SWITCH_SLIDE = 0.35;
const SWITCHER = ["code", "meeting", "teamchat", "community", "database", "builder", "mail", "term", "browser", "writer", "sheets", "design", "notes", "music"];
$("switcher").innerHTML = SWITCHER.map((k, i) => `<div class="slot" id="slot${i}">${icon(k)}</div>`).join("");

// The oops Settings window on its Keyboard page, as the app draws it: a macOS grouped form under preference tabs.
const RULES3 = [["B", "Open Wayfin"], ["E", "Open Codewell"], ["T", "Open Terminal"], ["S", "Open Threadly"], ["M", "Open Huddlebox"],
  ["D", "Open Rowhouse"], ["F", "Window: fill screen"], [LEFT, "Window: left half"], [RIGHT, "Window: right half"]];
const SF = {
  general: '<circle cx="12" cy="12" r="7.2" fill="none" stroke="currentColor" stroke-width="3.2" stroke-dasharray="2.4 2.3"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  clipboard: '<rect x="6" y="5" width="12" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="9" y="3.5" width="6" height="3" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  keyboard: '<rect x="3" y="6.5" width="18" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.5 10h1M9.5 10h1M12.5 10h1M15.5 10h1M6.5 13h1M16.5 13h1M9 14.5h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  windows: '<rect x="3.5" y="5" width="17" height="14" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3.5 9h17" stroke="currentColor" stroke-width="1.4"/><circle cx="6.2" cy="7" r="0.6" fill="currentColor"/><circle cx="8.2" cy="7" r="0.6" fill="currentColor"/><circle cx="10.2" cy="7" r="0.6" fill="currentColor"/>',
  keepawake: '<circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 3.2v2.3M12 18.5v2.3M3.2 12h2.3M18.5 12h2.3M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M5.8 18.2l1.6-1.6M16.6 7.4l1.6-1.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  chevron: '<path d="M9.5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  grip: '<path d="M5 8h14M5 12h14M5 16h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  arrow: '<path d="M5 12h13M13 7l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  more: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8.3" cy="12" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/><circle cx="15.7" cy="12" r="1.1" fill="currentColor"/>',
};
const sf = (name, cls = "") => `<svg class="sf ${cls}" viewBox="0 0 24 24">${SF[name]}</svg>`;
$("settings").innerHTML = `<div class="bar"><i></i><i></i><i></i><span class="title">oops</span></div><div class="body">` +
  `<div class="ptabs">${[["general", "General"], ["clipboard", "Clipboard"], ["keyboard", "Keyboard"], ["windows", "Windows"], ["keepawake", "Keep Awake"]].map(([k, label]) =>
    `<div class="${k === "keyboard" ? "on" : ""}">${sf(k)}<span>${label}</span></div>`).join("")}</div><div class="form">` +
  `<div class="scard"><div class="row"><div>Remapping<span class="status" id="ruleCount"></span></div><div class="switch on"></div></div></div>` +
  `<div class="sechead">Caps Lock</div><div class="scard"><div class="row" id="capsRow"><div>Use Caps Lock for shortcuts<span class="sub">Hold Caps Lock and press a key. Caps Lock no longer turns on capitals.</span></div><div class="switch" id="capsSwitch"></div></div>` +
  `<div id="capsMore"><div class="row"><div>Caps Lock shows as</div><span class="tfield">\u21EA</span></div>` +
  `<div class="row"><div>Show it in a tip while held</div><div class="switch on"></div></div>` +
  `<div class="row"><div>Fade out</div><span class="stepper">150 ms<i></i></span></div></div></div><div class="note" id="capsNote"></div>` +
  `<div class="sechead">Rules<span class="btn">Add Suggested Rules...</span><span class="btn">Add Rule...</span></div><div class="scard" id="rules">${RULES3.map(([key, action], i) =>
    `<div class="rule" id="rule${i}">${sf("grip", "grip")}<span class="check"></span><span class="trig" id="trig${i}"></span>${sf("arrow", "to")}<span class="act">${action}</span>${sf("more", "more")}</div>`).join("")}</div>` +
  `<div class="note" id="rulesNote">Caps Lock's own rules are set in Caps Lock above.</div>` +
  `</div></div>`;

function lastFocusTimes(t) {
  const last = {};
  for (const f of FOCUS) if (t >= f[0]) last[f[1]] = f[0];
  return last;
}

function renderWindows(t) {
  const [since, front] = focusAt(t);
  const last = lastFocusTimes(t);
  const order = APPS.map(a => a[0]);
  const previous = FOCUS.filter(f => f[0] <= t && f[1] !== front).pop();
  order.forEach((id, i) => {
    const e = $(id);
    const z = 100 + Math.round(((last[id] ?? -1 - (order.length - i) * 0.01) + 2) * 10);
    e.style.zIndex = String(z);
    // Stacked, then Caps Lock + F fills the front window at once and the others follow in turn.
    const delay = id === front ? 0 : 0.15 + i * 0.06;
    const grow = ease(seg(t, FULL_AT + delay, FULL_AT + 0.7 + delay));
    const [sx, sy, sw, sh] = STACK[id];
    const [x, y, w, h] = [sx, sy, sw, sh].map((v, j) => lerp(v, FULL[j], grow));
    Object.assign(e.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
    e.classList.toggle("full", grow > 0.97);
    // The title bar folds away and the content zooms up with the window, so nothing jumps when it is full.
    const bar = e.querySelector(".bar"), body = e.querySelector(".body");
    if (bar && body) {
      bar.dataset.h ??= String(bar.offsetHeight);
      const fullZoom = id === "w-code" ? 1.5 : 1.75;
      bar.style.height = grow > 0 ? `${(1 - grow) * Number(bar.dataset.h)}px` : "";
      body.style.top = grow > 0 ? `${(1 - grow) * Number(bar.dataset.h)}px` : "";
      body.style.zoom = grow > 0 ? String(lerp(1, fullZoom, grow)) : "";
    }
    e.classList.toggle("focus", id === front && grow < 0.97);
    let opacity = 1, shift = 0, scale = 1;
    if (grow > 0.97) {
      // Full screen: only the front app shows; a new one slides in, opaque, over the last.
      if (id === front) {
        shift = (1 - easeOut(seg(t, since, since + SWITCH_SLIDE))) * 1440;
      } else if (previous && id === previous[1] && t - since < SWITCH_SLIDE) {
        opacity = 1;
      } else {
        opacity = 0;
      }
    } else {
      const pop = id === front ? easeOut(seg(t, since, since + 0.25)) : 1;
      scale = lerp(0.97, 1, pop);
    }
    // The desktop clears for the closing section.
    opacity *= 1 - seg(t, 67.4, 68.0);
    e.style.opacity = opacity;
    e.style.display = opacity > 0.001 ? "" : "none";
    e.style.transform = `translateX(${shift}px) scale(${scale})`;
    e.style.filter = id === front || grow > 0.97 ? "none" : "brightness(0.82)";
  });
  setText("appname", t > 67.4 ? "Finder" : t > SETTINGS_OPEN && t < SETTINGS_GONE ? "oops" : APP_NAME[front]);
}

// The code: a real-looking module; the buggy line is replaced by the pasted fix, then the link lands in a comment.
const K = s => `<span class="kw">${s}</span>`, F = s => `<span class="fn">${s}</span>`, S = s => `<span class="str">${s}</span>`,
      T = s => `<span class="ty">${s}</span>`, C = s => `<span class="cm">${s}</span>`;
const CODE3 = [
  `${K("import")} { ${F("refreshToken")} } ${K("from")} ${S('"../auth/token"')};`,
  `${K("import")} { ${F("submit")}, ${T("GatewayError")} } ${K("from")} ${S('"../payments/gateway"')};`,
  `${K("import")} ${K("type")} { ${T("Order")}, ${T("Receipt")} } ${K("from")} ${S('"./types"')};`,
  ``,
  `${K("const")} MAX_RETRIES = ${T("3")};`,
  `${K("const")} BACKOFF_MS = [${T("250")}, ${T("1000")}, ${T("4000")}];`,
  ``,
  `${C("/** Retries a failed checkout with a fresh token. */")}`,
  `${K("export async function")} ${F("retryCheckout")}(order: ${T("Order")}): ${T("Promise")}&lt;${T("Receipt")}&gt; {`,
  `  ${K("let")} lastError: ${T("unknown")};`,
  `  ${K("for")} (${K("let")} attempt = ${T("0")}; attempt &lt; MAX_RETRIES; attempt++) {`,
  `    ${K("try")} {`,
  `      ${K("const")} token = ${K("await")} ${F("refreshToken")}();`,
  `      ${K("if")} (token.expiresAt &lt; Date.${F("now")}()) {`,
  `        ${K("throw new")} ${T("TokenExpiredError")}(${S('"token expired before retry"')});`,
  `      }`,
  `      ${K("return await")} ${F("submit")}(order, token, { idempotencyKey: order.id });`,
  `    } ${K("catch")} (error) {`,
  `      lastError = error;`,
  `      ${K("if")} (!(error ${K("instanceof")} ${T("GatewayError")})) ${K("throw")} error;`,
  `      ${K("await")} ${F("sleep")}(BACKOFF_MS[attempt]);`,
  `    }`,
  `  }`,
  `  ${K("throw")} lastError;`,
  `}`,
  ``,
  `${K("function")} ${F("sleep")}(ms: ${T("number")}) {`,
  `  ${K("return new")} ${T("Promise")}((resolve) =&gt; ${F("setTimeout")}(resolve, ms));`,
  `}`,
  ``,
  `${K("export function")} ${F("isRetryable")}(order: ${T("Order")}) {`,
  `  ${K("return")} order.status === ${S('"retry_failed"')} &amp;&amp; order.attempts &lt; MAX_RETRIES;`,
  `}`,
];
const FIX_LINE = 12, LINK_LINE = 6, LONG_LINE = 16;

function renderCode(t) {
  const lines = CODE3.slice();
  const caretOn = Math.floor(t * 2.4) % 2 === 0;
  const caret = caretOn ? '<span class="caret"></span>' : "";
  if (t >= PASTES[0][0]) lines[FIX_LINE] = `      ${K("const")} token = ${K("await")} ${F("refreshToken")}({ force: ${K("true")} });`;
  if (t >= PASTES[1][0]) lines[LINK_LINE] = C("// See tracker.example.com/OOPS-142");
  const out = lines.map((html, i) => {
    if (i === FIX_LINE && t > 42.6 && t < PASTES[0][0]) html = `<span class="sel">${html}</span>`;
    if (i === FIX_LINE && t >= PASTES[0][0] && t < PASTES[0][0] + 0.8) html = `<span class="sel" style="background:rgba(43,209,155,0.32)">${html}</span>`;
    if (i === LINK_LINE && t >= PASTES[1][0] && t < PASTES[1][0] + 0.8) html = `<span class="sel" style="background:rgba(43,209,155,0.32)">${html}</span>`;
    // End puts the caret after the line; Home puts it before the first character, after the indent.
    if (i === LONG_LINE && t > 51.6 && t < 58) html = t > 52.6 && t < 53.8 ? html + caret : html.replace(/^(\s*)/, "$1" + caret);
    else if (i === FIX_LINE && t > 42.2 && t < 47) html += caret;
    else if (i === LINK_LINE && t > 47 && t < 51.6) html += caret;
    return `<div><span class="ln">${i + 1}</span>${html}</div>`;
  });
  setText("code", out.join(""));
}

function renderTerminal(t) {
  const out = [
    '<span class="dim">shop $</span> agent',
    '<span class="agent">agent</span>  Looking at OOPS-142: checkout retry fails after token refresh.',
    '       src/checkout/retry.ts:13 reuses the cached token, so a retry',
    '       can still carry the expired one. Suggested fix:',
    '',
    '<span class="patch-del">-      const token = await refreshToken();</span>',
    (t > 36.9 && t < 37.8 ? '<span class="sel" style="background:rgba(80,130,220,0.45)">' : "") + '<span class="patch-add">+      const token = await refreshToken({ force: true });</span>' + (t > 36.9 && t < 37.8 ? "</span>" : ""),
    '',
  ];
  const caret = '<span class="caret" style="background:#79c0ff"></span>';
  if (t < TYPE_AGENT[0]) {
    out.push('<span class="you">you</span>    ' + caret);
  } else {
    // Typed, the order ID pasted from the history (lit for a moment), typed again, then Return.
    const typed = AGENT_PROMPT.slice(0, Math.round(seg(t, TYPE_AGENT[0], TYPE_AGENT[1]) * AGENT_PROMPT.length));
    const pasteAt = PASTES[2][0];
    const pasted = t >= pasteAt ? (t < pasteAt + 0.7 ? `<span class="sel" style="background:rgba(43,209,155,0.35)">${AGENT_PASTE}</span>` : AGENT_PASTE) : "";
    const end = AGENT_PROMPT_END.slice(0, Math.round(seg(t, TYPE_AGENT_END[0], TYPE_AGENT_END[1]) * AGENT_PROMPT_END.length));
    out.push('<span class="you">you</span>    ' + typed + pasted + end + (t < AGENT_RETURN ? caret : ""));
    if (t > AGENT_RETURN + 0.2) out.push('', `<span class="agent">agent</span>  Replaying ${AGENT_PASTE} against the fix: the retry now succeeds.`);
    const tests = ["retry.test.ts      12 tests", "token.test.ts       9 tests", "cart.test.ts       14 tests", "service.test.ts     7 tests"];
    tests.forEach((line, i) => { if (t > AGENT_RETURN + 0.5 + i * 0.12) out.push(`<span class="ok">       PASS</span>  ${line}`); });
    if (t > AGENT_RETURN + 1.05) out.push('<span class="ok">       \u2713 42 passed</span>  <span class="dim">0 failed, 1.8 s</span>');
    if (t > AGENT_RETURN + 1.4) out.push('', '<span class="agent">agent</span>  Committed "retry: refresh the token first".', '       Pushed fix/OOPS-142 and opened pull request #483.');
  }
  setText("termtext", out.join("\n"));
}

function renderBrowser(t) {
  // Command-L selects the address before the second copy.
  document.querySelector("#w-browser .addr").style.background = t > 15.45 && t < 16.6 ? "rgba(80,130,220,0.55)" : "";
  const down = easeOut(seg(t, 55.8, 56.3)), up = easeOut(seg(t, 57.0, 57.5));
  $("page").style.transform = `translateY(${-560 * down * (1 - up)}px)`;
  const pre = document.querySelector("#w-browser pre");
  pre.style.outline = t > 14.4 && t < 15.1 ? "3px solid rgba(43,209,155,0.8)" : "none";
}

function renderDatabase(t) {
  $("dbrow0").classList.toggle("sel", t > 40.6 && t < 42.0);
}

function renderChat(t) {
  const msg = (key, who, time, text, extra = "") => `<div class="msg">${person(key)}<div><b>${who}<em>${time}</em></b><span>${text}</span>${extra}</div></div>`;
  let feed = msg("ana", "Ana", "9:20", "Ticket is OOPS-142, repro steps are in the tracker.")
    + `<div class="msg bot">${icon("incident", "av")}<div><b>Firebell<em>9:31</em></b><span><span class="sev">SEV2</span> INC-231 Checkout retries failing. Lead: you. Channel #inc-231</span></div></div>`
    + msg("sam", "Sam", "9:31", "Logs show a token error on every retry.") + msg("linh", "Linh", "9:40", "Is the fix in? QA is waiting.");
  if (t > 64.5) feed += msg("you", "You", "9:42", "Pushed.");
  if (t > 65.2) feed += msg("linh", "Linh", "9:42", "Thanks! QA is on it.", '<br><span class="reaction">+1 3</span>');
  if (t > 66.0) feed += `<div class="msg bot">${icon("incident", "av")}<div><b>Firebell<em>9:43</em></b><span><span class="sev ok">Resolved</span> INC-231 resolved after 12 min.</span></div></div>`;
  setText("chatfeed", feed);
  const typed = "Pushed.";
  setText("chatinput", t > TYPE_CHAT[0] && t < 64.5 ? typed.slice(0, Math.round(seg(t, TYPE_CHAT[0], TYPE_CHAT[1]) * typed.length)) : "");
}

function renderSwitcher(t) {
  show("switcher", window01(t, 4.65, 9.45, 0.15, 0.2));
  const index = TABS.filter(h => t >= h).length - (t >= 8.55 ? 1 : 0);
  SWITCHER.forEach((_, i) => $("slot" + i).classList.toggle("on", i === index));
}

function renderToast(t) {
  show("toast", window01(t, 13.0, 15.2, 0.15, 0.3));
  $("toast").style.transform = `translateX(-50%) translateY(${(1 - easeOut(seg(t, 13.1, 13.4))) * -30}px)`;
  setText("toastKeys", CMD + SHIFT + "A");
}

/** Settings beat times: the window opens, the pointer clicks the Caps Lock switch, the pointer clicks close. */
const SETTINGS_OPEN = 23.3, CAPS_CLICK = 24.05, SETTINGS_CLOSE_CLICK = 25.68, SETTINGS_GONE = 25.8;
function renderSettings(t) {
  show("settings", window01(t, SETTINGS_OPEN, SETTINGS_GONE, 0.06, 0.06));
  const k = easeOut(seg(t, SETTINGS_OPEN, SETTINGS_OPEN + 0.4));
  $("settings").style.transform = `translateY(${(1 - k) * 16}px) scale(${lerp(0.98, 1, k)})`;
  // The knob slides, then the section grows its three rows, as the app animates the change.
  const knob = ease(seg(t, CAPS_CLICK, CAPS_CLICK + 0.15));
  $("capsSwitch").style.setProperty("--k", knob);
  $("capsSwitch").classList.toggle("on", knob > 0.5);
  const on = t > CAPS_CLICK + 0.1;
  const grow = easeOut(seg(t, CAPS_CLICK + 0.05, CAPS_CLICK + 0.35));
  const more = $("capsMore");
  more.style.maxHeight = `${grow * more.scrollHeight}px`;
  more.style.opacity = grow;
  $("capsRow").style.borderBottomColor = `rgba(58, 58, 58, ${grow})`;
  $("rulesNote").style.opacity = grow;
  // Turning Caps Lock shortcuts on adds its two rules (Caps Lock to F18, F18 to Right Control) to the count.
  setText("ruleCount", `<i></i>Running, ${on ? 11 : 9} rules`);
  setText("capsNote", on ? "Record these shortcuts by holding Caps Lock, in rules and in any shortcut field. Caps Lock shows as&nbsp;\u21EA in every shortcut and in the tip."
    : "Caps Lock can be a key for your own shortcuts. No app uses it, so they never clash.");
  // Right Control shortcuts show as Caps Lock once Caps Lock shortcuts are on.
  RULES3.forEach(([key], i) => setText("trig" + i, `<span class="kc">${on ? "\u21EA" : "Right \u2303"}</span><span class="kc">${key}</span>`));
}

function renderPopup(t) {
  const sessions = STEP_TAPS.map((taps, i) => [taps[0], PASTES[i][0], taps, POPUP_AT[i], POPUP_ORDER[i]]);
  const session = sessions.find(([a, b]) => t >= a && t < b);
  // Fully shown until the release pastes; it fades just after.
  show("popup", session ? window01(t, session[0], session[1], 0.12, 0.01) : 0);
  if (!session) return;
  const items = session[4].map(key => [...CLIPS[key], key]);
  const selected = session[2].filter(s => t >= s).length - 1;
  $("popup").style.left = `${session[3][0]}px`; $("popup").style.top = `${session[3][1]}px`;
  setText("popup", items.map(([kind, text, key], i) =>
    `<div class="item ${i === selected ? "on" : ""}">${icon(kind)}<span class="txt">${text}</span>${key === "link" && t >= PIN_AT ? '<span class="pinbadge">PINNED</span>' : ""}<span class="num">${CMD}${i + 1}</span></div>`).join(""));
}

// Notification banners: [shows, hides, icon, title, line]. The incident page comes first, then Linh asks.
const NOTIFS = [[0.8, 5.0, "incident", "Firebell - SEV2 INC-231", "Open 10 min. Checkout retries failing. You are lead."],
  [2.0, 5.2, "teamchat", "Linh, #checkout-team", "Is the fix in? QA is waiting."]];
function renderNotification(t) {
  const shown = NOTIFS.filter(([a, b]) => t >= a && t < b);
  show("notif", shown.length ? 1 : 0);
  setText("notif", NOTIFS.map(([a, b, kind, title, line], i) => {
    const o = window01(t, a, b, 0.35, 0.4), x = (1 - easeOut(seg(t, a, a + 0.4))) * 420;
    return o > 0 ? `<div class="banner" style="opacity:${o};transform:translateX(${x}px)">${icon(kind)}<div><b>${title}</b><span>${line}</span></div></div>` : "";
  }).reverse().join(""));
}

/** The app icon alone on the display, just before the end card. */
function renderLogoScreen(t) {
  show("logoscreen", ease(seg(t, 84.4, 85.0)));
  setText("logoscreen", `<img src="../assets/icon-512.png" width="220" height="220">`);
}

const ACCESS_APPS = [["oops", true, ""], ["Codewell", true, "code"], ["Terminal", true, "term"], ["Huddlebox", false, "meeting"], ["Framecraft", false, "design"]];
/** System Settings > Privacy & Security > Accessibility, with oops switched on, while the trust facts are up. */
function renderActivity(t) {
  show("activity", window01(t, STATS_AT[0] - 0.2, STATS_AT[1], 0.4, 0.4));
  setText("activity", `<div class="bar"><i></i><i></i><i></i></div><div class="sys"><div class="sysnav">${["Wi-Fi", "Bluetooth", "Network", "Notifications", "Sound", "Focus", "General", "Appearance", "Privacy &amp; Security", "Desktop &amp; Dock", "Displays", "Keyboard"]
      .map(x => `<div class="${x.startsWith("Privacy") ? "on" : ""}">${x}</div>`).join("")}</div><div class="syspane"><h4>&#8249;&nbsp; Accessibility</h4>` +
    `<p>Allow the applications below to control your computer.</p><div class="syslist">${ACCESS_APPS.map(([name, on, kind]) =>
      `<div class="${name === "oops" ? "me" : ""}" ${name === "oops" ? 'id="accOops"' : ""}><span class="ai">${kind ? icon(kind) : '<img src="../assets/icon-512.png">'}</span>${name}<span class="switch ${on ? "on" : ""}"></span></div>`).join("")}</div></div></div>`);
}

/** The oops menu as the app draws it: one submenu per tool, then About, Overview, Settings and Quit. The pointer opens
 * Keyboard's submenu and chooses Keyboard Settings..., which opens Settings on its Keyboard page. The row under the
 * pointer is highlighted by renderPointer. */
const MENU_CLICK = 21.85, MENU_OPEN = 21.9, MENU_KEYBOARD_AT = 22.3, MENU_CHOSEN_AT = 22.85, MENU_CHOSEN_CLICK = 23.15, MENU_GONE = 23.28;
function renderOopsMenu(t) {
  show("oopsmenu", window01(t, MENU_OPEN, MENU_GONE, 0.1, 0.08));
  Object.assign($("oopsmenu").style, { right: "8px", top: "34px" });
  $("glyph").classList.toggle("open", t > MENU_CLICK && t < MENU_GONE);
  const sub = label => `<div class="mi" data-row="${label}"><span>${label}</span>${sf("chevron", "chev")}</div>`;
  const item = (label, keys = "") => `<div class="mi" data-row="${label}"><span>${label}</span><span class="dim">${keys}</span></div>`;
  setText("oopsmenu", sub("Clipboard") + sub("Keyboard") + sub("Keep Awake") + `<div class="sep"></div>` +
    item("About oops") + item("Overview...") + item("Settings...", `${CMD},`) + item("Quit oops", `${CMD}Q`) +
    (t > MENU_KEYBOARD_AT ? `<div class="submenu">${item("Pause Remapping")}${item("Turn On Caps Lock Shortcuts")}<div class="sep"></div>` +
      `${item("Keyboard Settings...")}</div>` : ""));
}

// Pointer path in display px: [time, x, y], up to the Caps Lock beat; renderPointer takes over from there.
const POINTER = [[0, 700, 420], [9.4, 700, 420], [12.4, 520, 300], [14.3, 560, 420], [15.6, 300, 400], [17, 300, 400],
  [21.6, 980, 360], [90, 980, 360]];

/** Where an element's center sits in display px, from its projected box (close enough on a frontal shot). */
function displayPoint(e) {
  const d = $("display").getBoundingClientRect(), r = e.getBoundingClientRect();
  return [((r.left + r.right) / 2 - d.left) / d.width * 1440, ((r.top + r.bottom) / 2 - d.top) / d.height * 900];
}

/** displayPoint of an element whose menu or window is hidden right now: shown for the measurement only. */
function visiblePoint(e) {
  const box = e.closest("#oopsmenu, #settings");
  const hidden = box && box.style.display === "none";
  if (hidden) box.style.display = "";
  const point = displayPoint(e);
  if (hidden) box.style.display = "none";
  return point;
}

/** The Caps Lock beat's pointer stops, each [arrive by, element, x offset, y offset]; it moves between them. */
function pointerStops() {
  const row = label => document.querySelector(`#oopsmenu .mi[data-row="${label}"]`);
  return [
    [21.6, null, 980, 360],
    [MENU_CLICK - 0.05, $("glyph"), 0, 2],
    [MENU_OPEN + 0.05, $("glyph"), 0, 2],
    [MENU_KEYBOARD_AT - 0.05, row("Keyboard"), -40, 0],
    [MENU_KEYBOARD_AT + 0.05, row("Keyboard"), -40, 0],
    [MENU_CHOSEN_AT - 0.02, row("Keyboard Settings..."), -30, 0],
    [MENU_GONE + 0.07, row("Keyboard Settings..."), -30, 0],
    [CAPS_CLICK - 0.08, $("capsSwitch"), -9, 3],
    [CAPS_CLICK + 0.5, $("capsSwitch"), -14, 16],
    [SETTINGS_CLOSE_CLICK - 0.08, document.querySelector("#settings .bar i"), 0, 0],
    [SETTINGS_GONE + 0.5, document.querySelector("#settings .bar i"), 0, 0],
  ];
}

function renderPointer(t) {
  let [x, y] = track(POINTER, t);
  if (t >= 21.6 && t <= SETTINGS_GONE + 0.5) {
    // Each stop's position is read from the element on screen at that moment (it is visible whenever it is a target).
    const stops = pointerStops().map(([at, e, dx, dy]) => {
      if (!e) return [at, dx, dy];
      const [ex, ey] = visiblePoint(e);
      return [at, ex + dx, ey + dy];
    });
    [x, y] = track(stops, t);
  }
  $("cursor").style.transform = `translate(${x}px, ${y}px)`;
  show("cursor", t > 9.6 && t < 18 ? 1 : t > 21.6 ? 1 - seg(t, SETTINGS_GONE + 0.1, SETTINGS_GONE + 0.4) : 0);
  // The menu row under the pointer is highlighted, as macOS does; Keyboard stays highlighted while its submenu is open.
  const d = $("display").getBoundingClientRect();
  const px = d.left + x / 1440 * d.width, py = d.top + y / 900 * d.height;
  const rows = [...document.querySelectorAll(t > MENU_KEYBOARD_AT ? "#oopsmenu .submenu .mi" : "#oopsmenu .mi")];
  const hovered = rows.find(e => {
    const r = e.getBoundingClientRect();
    return px >= r.left && px < r.right && py >= r.top && py < r.bottom;
  });
  for (const e of document.querySelectorAll("#oopsmenu .mi")) {
    e.classList.toggle("on", e === hovered || (e.dataset.row === "Keyboard" && t > MENU_KEYBOARD_AT));
  }
  // The close button shows its x while the pointer is on it.
  const close = document.querySelector("#settings .bar i");
  const r = close.getBoundingClientRect();
  close.classList.toggle("hover", px >= r.left - 2 && px <= r.right + 2 && py >= r.top - 2 && py <= r.bottom + 2);
}

/** Small screen hints where the feature tiles' leader lines land: a clipboard list, two half windows, a pointer. */
function renderFeatureHints(t) {
  const hints = { aClip: `<div class="h-clip">${["ord_9F2K71", "tracker.example.com/OOPS-142", "refreshToken({ force: true })"].map((x, i) => `<div class="${i === 1 ? "on" : ""}">${x}</div>`).join("")}</div>`,
    aWindow: `<div class="h-win"><i></i><i></i></div>`,
    aPointer: `<div class="h-win small"><i class="on"></i></div><svg viewBox="0 0 30 40"><path d="M3 2 L3 32 L10 25 L15 37 L20 35 L15 23 L25 23 Z" fill="#fff" stroke="#000" stroke-width="2"/></svg>` };
  for (const [, , , , , , anchor] of FEATURES) {
    if (!hints[anchor]) continue;
    const at = FEATURES.find(f => f[6] === anchor)[0];
    show(anchor, window01(t, at + 0.3, FEATURES_OUT + 0.4, 0.4, 0.4));
    setText(anchor, hints[anchor]);
  }
}

function renderContent(t) {
  renderWindows(t);
  renderCode(t);
  renderTerminal(t);
  setText("clock", "Tue " + CLOCK.filter(([from]) => t >= from).pop()[1]);
  renderBrowser(t);
  renderDatabase(t);
  renderChat(t);
  renderSwitcher(t);
  renderToast(t);
  renderSettings(t);
  renderPopup(t);
  renderNotification(t);
  renderLogoScreen(t);
  renderActivity(t);
  renderFeatureHints(t);
  renderOopsMenu(t);
  renderPointer(t);
}
