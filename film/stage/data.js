// The film's timeline and story data: camera shots, windows, keys, captions, features, music. Times are in seconds.
const DURATION = 90;

// Camera framings (see laptop.css for the coordinates). sy: where the target point sits on screen.
const SHOTS = {
  dark:       { fx: 270, fy: -400, fz: 300, s: 0.67, tilt: 20, yaw: -24, sy: 799, blurLid: 0, blurDeck: 0 },
  hero:       { fx: 182, fy: -400, fz: 300, s: 0.693, tilt: 22, yaw: -16, sy: 775, blurLid: 0, blurDeck: 0 },
  work:       { fx: 0, fy: -400, fz: 300, s: 0.883, tilt: 26, yaw: 0, sy: 857, blurLid: 0, blurDeck: 0 },
  workLeft:   { fx: 130, fy: -400, fz: 300, s: 0.801, tilt: 28, yaw: 8, sy: 834, blurLid: 0, blurDeck: 0 },
  screen:     { fx: 0, fy: -400, fz: 300, s: 1.035, tilt: 15, yaw: 0, sy: 876, blurLid: 0, blurDeck: 2 },
  screenLeft: { fx: 183, fy: -400, fz: 300, s: 0.849, tilt: 15, yaw: 6, sy: 771, blurLid: 0, blurDeck: 2 },
  capsMacro:  { fx: -560, fy: 0, fz: 440, s: 1.25, tilt: 62, yaw: -42, sy: 760, blurLid: 12, blurDeck: 0 },
  thumbs:     { fx: 95, fy: -400, fz: 300, s: 0.559, tilt: 44, yaw: -8, sy: 717, blurLid: 0, blurDeck: 0 },
  term:       { fx: 49, fy: -400, fz: 300, s: 1.015, tilt: 17, yaw: -4, sy: 891, blurLid: 0, blurDeck: 2 },
  tiles:      { fx: 71, fy: -400, fz: 300, s: 0.437, tilt: 30, yaw: -6, sy: 586, blurLid: 0, blurDeck: 0 },
  statsR:     { fx: -850, fy: -400, fz: 300, s: 0.528, tilt: 20, yaw: -5, sy: 643, blurLid: 0, blurDeck: 0 },
  logo:       { fx: 26, fy: -400, fz: 300, s: 0.9, tilt: 13, yaw: -3, sy: 793, blurLid: 0, blurDeck: 0 },
  sink:       { fx: 26, fy: -400, fz: 300, s: 0.9, tilt: 13, yaw: -3, sy: 2100, blurLid: 0, blurDeck: 0 },
};
const CAMERA = [
  [0, "dark"], [3.4, "hero"], [4.6, "work"], [12.4, "work"], [12.8, "workLeft"], [16.8, "workLeft"],
  [18.0, "capsMacro"], [21.0, "capsMacro"], [21.9, "screen"], [25.6, "screen"], [26.6, "work"], [35.8, "work"],
  [36.6, "workLeft"], [42.2, "workLeft"], [43.0, "screenLeft"], [51.4, "screenLeft"], [52.2, "thumbs"], [58.6, "thumbs"],
  [59.2, "term"], [66.8, "term"], [68.0, "tiles"], [79.0, "tiles"], [79.8, "statsR"], [84.2, "statsR"],
  [84.8, "logo"], [85.4, "logo"], [86.0, "sink"], [90, "sink"],
];

// Window frames on the display: stacked [x, y, width, height] before FULL_AT, full screen after.
const STACK = {
  "w-sheets": [700, 40, 700, 440], "w-design": [40, 380, 760, 470], "w-writer": [980, 180, 440, 620], "w-incident": [380, 60, 760, 520],
  "w-mail": [880, 70, 520, 560], "w-builder": [40, 60, 760, 520], "w-community": [640, 300, 600, 460],
  "w-db": [180, 430, 700, 400], "w-meeting": [930, 380, 480, 380], "w-docs": [60, 120, 820, 560],
  "w-dash": [520, 90, 760, 520], "w-pr": [300, 160, 780, 540], "w-chat": [860, 260, 540, 520],
  "w-term": [560, 480, 840, 380], "w-browser": [120, 80, 880, 620], "w-code": [260, 170, 980, 640],
};
const FULL_AT = 25.92;

// Which window is in front: [time, window id].
const TABS = [5.0, 5.6, 6.1, 6.55, 6.95, 7.3, 7.6, 7.9, 8.2];
const BACKTICKS = [9.9, 10.7, 11.5];
const FOCUS = [
  // Command-Tab only switches on release: Browser comes forward with its last window, then Command-` cycles its windows.
  [0, "w-code"], [9.4, "w-docs"], [BACKTICKS[0], "w-dash"], [BACKTICKS[1], "w-pr"], [BACKTICKS[2], "w-browser"],
  [27.85, "w-term"], [29.05, "w-browser"], [30.25, "w-db"], [31.45, "w-meeting"], [32.65, "w-chat"], [33.85, "w-code"],
  [36.45, "w-term"], [38.45, "w-browser"], [40.25, "w-db"], [42.25, "w-code"],
  [55.05, "w-browser"], [57.9, "w-code"], [59.05, "w-term"], [63.45, "w-chat"],
];
const SPILL = { "w-code": "rgba(60,90,200,0.25)", "w-browser": "rgba(240,240,255,0.3)", "w-term": "rgba(40,160,90,0.2)",
                "w-chat": "rgba(110,40,120,0.25)", "w-meeting": "rgba(60,90,200,0.25)", "w-db": "rgba(240,150,60,0.22)",
                "w-community": "rgba(90,100,230,0.25)", "w-builder": "rgba(40,110,220,0.22)", "w-mail": "rgba(30,110,210,0.22)",
                "w-docs": "rgba(240,240,255,0.3)", "w-dash": "rgba(140,90,230,0.22)", "w-pr": "rgba(240,240,255,0.3)",
                "w-sheets": "rgba(40,160,90,0.2)", "w-design": "rgba(160,90,255,0.2)", "w-writer": "rgba(40,90,200,0.22)", "w-incident": "rgba(240,140,40,0.2)" };

const TYPE_AGENT = [59.35, 60.25], TYPE_CHAT = [63.8, 64.4];
// The prompt to the coding agent: typed, then the order ID pasted from the clipboard history, then typed again.
const AGENT_PROMPT = "run the tests, replay ";
const AGENT_PASTE = "ord_9F2K71";
const TYPE_AGENT_END = [61.15, 61.5], AGENT_PROMPT_END = " and push";
const AGENT_RETURN = 61.6;

// Keys held: [start, end, key ids].
const caps = (t, key) => [t, t + 0.4, ["caps", key]];
const KEYS = [
  [4.6, 9.4, ["cmdL"]], ...TABS.map(t => [t, t + 0.16, ["tab"]]), [8.55, 8.8, ["shiftL", "tab"]],
  [9.7, 12.0, ["cmdL"]], ...BACKTICKS.map(t => [t, t + 0.2, ["grave"]]),
  [12.8, 13.5, ["cmdL", "shiftL"]], [13.0, 13.3, ["a"]],
  [14.7, 15.0, ["cmdL", "c"]], [15.4, 15.65, ["cmdL", "l"]], [15.9, 16.2, ["cmdL", "c"]],
  [18.8, 19.6, ["caps"]],
  caps(25.85, "f"), caps(27.8, "t"), caps(29.0, "b"), caps(30.2, "d"), caps(31.4, "m"), caps(32.6, "s"), caps(33.8, "e"),
  caps(36.4, "t"), [37.2, 37.5, ["cmdL", "c"]], caps(38.4, "b"), [39.0, 39.3, ["cmdL", "c"]],
  caps(40.2, "d"), [41.0, 41.3, ["cmdL", "c"]], caps(42.2, "e"),
  [43.2, 46.0, ["optL", "cmdL"]], [43.6, 43.85, ["comma"]], [44.4, 44.65, ["comma"]], [45.2, 45.45, ["comma"]],
  [47.0, 48.8, ["optL", "cmdL"]], [47.3, 47.5, ["comma"]], [47.7, 47.9, ["comma"]], [48.1, 48.3, ["comma"]], [48.3, 48.5, ["p"]],
  [52.6, 52.95, ["optR"]], [53.8, 54.15, ["cmdR"]], caps(55.0, "b"), [55.8, 56.15, ["optR"]], [57.0, 57.35, ["cmdR"]], caps(57.85, "e"),
  caps(59.0, "t"), [60.3, 61.1, ["optL", "cmdL"]], [60.4, 60.58, ["comma"]], [60.65, 60.83, ["comma"]], [60.9, 61.08, ["comma"]], [AGENT_RETURN, AGENT_RETURN + 0.25, ["return"]], caps(63.4, "s"), [64.5, 64.7, ["return"]],
];

// Keycast: [start, end, keys, note, kind].
const KEYCAST = [
  [4.6, 9.5, [CMD, "Tab"], "", "tabs"],
  [9.7, 12.2, [CMD, "`"], "", "backticks"],
  [12.8, 14.3, [CMD, SHIFT, "A"], "in use"],
  [14.7, 15.35, [CMD, "C"], "copy"], [15.4, 15.85, [CMD, "L"], "address bar"], [15.9, 16.8, [CMD, "C"], "copy again"],
  [18.8, 20.4, ["caps"], ""],
  [25.85, 26.85, ["caps", "F"], "Fill screen"], [27.8, 28.8, ["caps", "T"], "Terminal"], [29.0, 30.0, ["caps", "B"], "Wayfin"], [30.2, 31.2, ["caps", "D"], "Rowhouse"],
  [31.4, 32.4, ["caps", "M"], "Huddlebox"], [32.6, 33.6, ["caps", "S"], "Threadly"], [33.8, 35.0, ["caps", "E"], "Codewell"],
  [36.4, 37.1, ["caps", "T"], "Terminal"], [37.2, 38.2, [CMD, "C"], "copy the fix"], [38.4, 38.9, ["caps", "B"], "Wayfin"],
  [39.0, 40.0, [CMD, "C"], "copy the link"], [40.2, 40.9, ["caps", "D"], "Rowhouse"], [41.0, 42.0, [CMD, "C"], "copy the order"],
  [42.2, 43.0, ["caps", "E"], "Codewell"], [43.2, 46.2, [OPT, CMD, "comma"], "step back"], [47.0, 48.25, [OPT, CMD, "comma"], "step back"], [48.3, 49.4, [OPT, CMD, "P"], "pin"],
  [52.6, 53.5, ["right " + OPT], "End"], [53.8, 54.7, ["right " + CMD], "Home"], [55.0, 55.7, ["caps", "B"], "Wayfin"],
  [55.8, 56.7, ["right " + OPT], "bottom of page"], [57.0, 57.8, ["right " + CMD], "top of page"],
  [59.0, 59.7, ["caps", "T"], "Terminal"], [60.3, 61.35, [OPT, CMD, ","], "paste from history"], [63.4, 64.1, ["caps", "S"], "Threadly"],
];

// Captions: [start, end, html, eyebrow].
const CAPTIONS = [
  [1.0, 4.6, "Checkout retries are failing.<small>QA is waiting.</small>", "9:41, Tuesday"],
  [4.8, 9.4, "Sixteen windows. Which one was it?", ""],
  [9.6, 12.15, "Five browser windows. Which one?", ""],
  [12.15, 14.6, "Your shortcuts, your way? Blocked.", ""],
  [14.6, 17.1, "The clipboard remembers one thing.", ""],
  [18.4, 21.6, "Caps Lock. The key no app uses.", "Reach - Caps Lock"],
  [21.7, 25.6, "Make it yours.<small>Hold Caps Lock, press a key.</small>", "Reach - Caps Lock"],
  [26.0, 31.0, "Every app, full screen.<small>Each one a key away.</small>", "Reach and arrange"],
  [31.2, 35.8, "No hunting. No overlap.", "Reach and arrange"],
  [36.4, 42.6, "Copy what you need, from any app.", "Carry - Clipboard"],
  [43.0, 48.1, "Step back through every copy.<small>Hold " + OPT + CMD + ", tap Comma. Let go to paste.</small>", "Carry - Clipboard"],
  [48.2, 51.6, "Pin what you reuse.", "Carry - Clipboard"],
  [51.8, 54.8, "Right " + CMD + ": Home. Right " + OPT + ": End.", "Reach - Home and End"],
  [55.0, 58.4, "Code, text, web pages. Same two keys.", "Reach - Home and End"],
  [58.6, 63.2, "Your coding agent, one key away.<small>Paste what you copied.</small>", "Reach and carry"],
  [63.4, 67.2, "Fixed, tested, pushed. Nobody waited.", ""],
  [68.0, 76.2, "One flow, four moves.", "Inside oops"],
  [76.25, 79.6, "Use any part. <em>Or all of it.</em>", "", "center"],
  [79.6, 84.5, "Powerful access. Nothing leaves your Mac.<small>Accessibility and a paste prompt. Nothing else.</small>", "Privacy &amp; access"],
];

// The one-slot clipboard: [lands, icon, text]; the second pushes the first out.
const SLOT = [[15.0, "browser", "TokenExpiredError: token expired before retry"], [16.2, "browser", "tracker.example.com/OOPS-142"]];
// The oops clipboard: [lands, from x, from y, icon, text, source].
const CARDS = [
  [37.55, 1100, 650, "term", "const token = await refreshToken({ force: true });", "Terminal"],
  [39.35, 700, 330, "browser", "tracker.example.com/OOPS-142", "Wayfin"],
  [41.35, 700, 520, "database", "ord_9F2K71", "Rowhouse"],
];
// Pastes into the code: [release time, item index in the popup (newest first)].
// Pastes from the history: [release time, item index in that popup's list].
const PASTES = [[46.0, 2], [48.8, 2], [61.1, 2]];
// The copies, and the history's order each time the popup opens (newest first): a pasted item moves to the top, as
// the app does with "Move pasted item to top" (on by default); pinning does not move it.
const CLIPS = { order: ["database", "ord_9F2K71"], link: ["browser", "tracker.example.com/OOPS-142"],
  fix: ["term", "const token = await refreshToken({ force: true });"] };
const POPUP_ORDER = [["order", "link", "fix"], ["fix", "order", "link"], ["link", "fix", "order"]];
const STEP_TAPS = [[43.6, 44.4, 45.2], [47.3, 47.7, 48.1], [60.4, 60.65, 60.9]];
// Where the popup opens for each paste, in display px: by the code, twice, then at the agent prompt.
const POPUP_AT = [[330, 415], [330, 415], [330, 310]];
const PIN_AT = 48.35;

// The four moves of the flow; each part below belongs to one, and any of them works alone or with the others.
const STAGES = ["Reach", "Carry", "Arrange", "Keep going"];
// The six parts as tiles, arriving move by move: [arrives, side, row, visual, title, line, anchor element on the
// laptop, stage index].
const FEATURES = [
  [68.2, "L", 2, "caps", "Caps Lock shortcuts", "Hold Caps Lock, open any app.", "k-caps", 0],
  [69.2, "R", 2, "remap", "Key remapping", "Right Command is Home.", "k-cmdR", 0],
  [70.2, "L", 1, "clip", "Clipboard history", "Every copy, a comma away.", "aClip", 1],
  [71.2, "R", 1, "windows", "Window layouts", "Halves or full screen, any display.", "aWindow", 2],
  [72.2, "L", 0, "pointer", "Pointer follows focus", "The pointer comes along.", "aPointer", 2],
  [73.2, "R", 0, "awake", "Keep awake", "No sleep mid-build.", "glyph", 3],
];
const FEATURES_OUT = 76.2;
// Keys that glow as their tile arrives: [start, end, key ids].
const FEATURE_KEYS = [[68.2, 69.2, ["caps"]], [69.2, 70.2, ["cmdR", "optR"]]];
const STATS_AT = [79.4, 84.6];
// The trust beat: four facts, each true of the app as built (no network code, local files, skipped secrets).
// Each with the website's icon and words, so the film and the page say the same thing the same way.
const STATS = [
  ["Offline", "The build fails on network code", '<path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M4.5 9.5a11 11 0 0 1 4-2.6M12 6.5a11 11 0 0 1 7.5 3M7.5 12.8a6.5 6.5 0 0 1 2.3-1.4M14.5 11.6a6.5 6.5 0 0 1 2 1.2M10.4 16.2a2.4 2.4 0 0 1 3.2 0M3.5 3.5l17 17"/>'],
  ["Free", "No account. No tracking.", '<circle fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" cx="12" cy="8.5" r="3.5"/><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5M3.5 3.5l17 17"/>'],
  ["Local", "History only you can read", '<rect fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" x="5" y="10.5" width="14" height="10" rx="2"/><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>'],
  ["Never saved", "Password manager copies", '<circle fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" cx="8" cy="14" r="3.5"/><path fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" d="M10.5 11.5L19 3M16 6l2.5 2.5M13.5 8.5l2 2M3.5 3.5l17 17"/>'],
];
// The menu-bar clock: [from, time]. The film opens at 9:41; the push lands at 9:42 and the incident resolves at 9:43.
const CLOCK = [[0, "9:41"], [63.0, "9:42"], [66.0, "9:43"]];
const ACCESS_CHIP = "Reads and sends keys. Moves windows.";
const MUSIC_CREDIT = 'Music: "Dreamer" by Kevin MacLeod (incompetech.com), licensed under CC BY 4.0';

const MUSIC = { track: "Dreamer.mp3", fadeIn: 2.5, endingStart: 176.0, endingDrop: 195.0, dropAt: 85.0, logoAt: 85.4, end: 90.0 };
