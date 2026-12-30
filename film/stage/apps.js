// The look-alike apps on the laptop's display: their icons and their window markup.
// Every app has an invented name (Wayfin, Codewell, Threadly, ...); layouts use percentages so a window reads
// the same stacked or full screen.

Object.assign(ICONS, {
  code: ["linear-gradient(160deg,#3aa0ff,#1a5fd0)", '<path d="M15 4 L20 7 V17 L15 20 L6 12.5 L3.5 14.5 V9.5 L6 11.5 Z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/>'],
  meeting: ["linear-gradient(160deg,#4b8dff,#2d5bdb)", '<rect x="3.5" y="7" width="11" height="10" rx="2" fill="#fff"/><path d="M15.5 10.5 L20.5 7.5 V16.5 L15.5 13.5 Z" fill="#fff"/>'],
  teamchat: ["linear-gradient(160deg,#6b3b8f,#3f1d57)", '<path d="M9 4 L7.5 20 M16.5 4 L15 20 M4.5 9 H20 M4 15 H19.5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'],
  community: ["linear-gradient(160deg,#7c86ff,#4f5bd5)", '<path d="M6 8 Q12 4.5 18 8 L19.5 16 Q17 18.5 14.5 18 L13.5 16.5 H10.5 L9.5 18 Q7 18.5 4.5 16 Z" fill="#fff"/><circle cx="9.5" cy="12.5" r="1.4" fill="#4f5bd5"/><circle cx="14.5" cy="12.5" r="1.4" fill="#4f5bd5"/>'],
  database: ["linear-gradient(160deg,#ffb547,#f07c1e)", '<ellipse cx="12" cy="6.5" rx="7" ry="2.8" fill="#fff"/><path d="M5 6.5 V17.5 C5 19 8 20.3 12 20.3 C16 20.3 19 19 19 17.5 V6.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M5 12 C5 13.5 8 14.8 12 14.8 C16 14.8 19 13.5 19 12" fill="none" stroke="#fff" stroke-width="1.6"/>'],
  incident: ["linear-gradient(160deg,#ff8a3d,#e0461f)", '<path d="M13 3 L6 13.5 H11 L10 21 L18 10 H13 Z" fill="#fff"/>'],
  writer: ["linear-gradient(160deg,#4f8ff0,#1d4fb8)", '<rect x="6" y="3.5" width="12" height="17" rx="2" fill="#fff"/><path d="M8.5 8.5 L10 15 L12 10.5 L14 15 L15.5 8.5" fill="none" stroke="#1d4fb8" stroke-width="1.5" stroke-linejoin="round"/>'],
  sheets: ["linear-gradient(160deg,#36b37e,#16794c)", '<rect x="4.5" y="4.5" width="15" height="15" rx="2" fill="#fff"/><path d="M4.5 9.5 H19.5 M4.5 14.5 H19.5 M10 4.5 V19.5" stroke="#16794c" stroke-width="1.4"/>'],
  design: ["linear-gradient(160deg,#2b2b30,#111114)", '<circle cx="9" cy="7" r="2.8" fill="#ff7262"/><circle cx="15" cy="7" r="2.8" fill="#a259ff"/><circle cx="9" cy="12" r="2.8" fill="#1abcfe"/><circle cx="15" cy="12" r="2.8" fill="#0acf83"/><circle cx="9" cy="17" r="2.8" fill="#f24e1e"/>'],
  builder: ["linear-gradient(160deg,#5fb4ff,#2a6fe0)", '<path d="M5 19 L13 11 M11.5 6.5 L17.5 12.5 L20 10 L14 4 Z" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'],
});

// Window id, title, icon, app name. The order is the stacking order at the start.
const APPS = [
  ["w-sheets", "failed_orders.xlsx - Gridwell", "sheets", "Gridwell"],
  ["w-design", "Checkout - Retry state - Framecraft", "design", "Framecraft"],
  ["w-writer", "INC-231 review.docx - Quillpad", "writer", "Quillpad"],
  ["w-incident", "INC-231 - Firebell", "browser", "Wayfin"],
  ["w-mail", "Inbox - Mailnest", "mail", "Mailnest"],
  ["w-builder", "ShopApp - Shipwright", "builder", "Shipwright"],
  ["w-community", "#dev-help - Guildly", "community", "Guildly"],
  ["w-db", "orders - Rowhouse", "database", "Rowhouse"],
  ["w-meeting", "Standup - Huddlebox", "meeting", "Huddlebox"],
  ["w-docs", "Payments API - Docs", "browser", "Wayfin"],
  ["w-dash", "checkout-service - Pulseboard", "browser", "Wayfin"],
  ["w-pr", "Pull request #482", "browser", "Wayfin"],
  ["w-chat", "#checkout-team - Threadly", "teamchat", "Threadly"],
  ["w-term", "agent - shop", "term", "Terminal"],
  ["w-browser", "OOPS-142 - Ticketry", "browser", "Wayfin"],
  ["w-code", "retry.ts - shop - Codewell", "code", "Codewell"],
];
const APP_NAME = Object.fromEntries(APPS.map(([id, , , name]) => [id, name]));

const avatar = (color, initials) => `<span class="av" style="background:${color}">${initials}</span>`;
const rows = (items, fn) => items.map(fn).join("");
const P = { linh: ["#5b3fd6", "LN"], sam: ["#1d766a", "SM"], ana: ["#9c5516", "AN"], you: ["#177a5d", "ME"], jk: ["#8a5a00", "JK"], pt: ["#2a7a43", "PT"], rv: ["#b8333a", "RV"] };
const person = key => avatar(...P[key]);
const url = text => `<div class="url"><span class="nav2">&#8249; &#8250;</span><span class="addr">${text}</span></div>`;

const APP_BODY = {
  "w-mail": () => `<div class="mail"><div class="mail-top"><b>Inbox</b><span>128 unread</span></div><div class="mail-list">${rows([
      ["Ops", "Release train: Thursday", "The 4.12 train leaves at 14:00."], ["Linh", "Re: payment retries", "Can we get this in before QA?"],
      ["Billing", "Invoice #2291", "Your invoice for December is ready."], ["Mai", "Design review notes", "Checkout sheet, second pass."],
      ["Sam", "On-call handover", "Two pages overnight, both retries."], ["Metrics", "Weekly metrics", "Conversion up 1.8% week over week."],
      ["Ana", "Re: OOPS-142 repro", "Steps attached, expired session."]], ([who, subj, prev], i) =>
      `<div class="mail-item ${i === 1 ? "on" : ""}"><b>${who}<em>09:${41 - i * 3}</em></b><i>${subj}</i><span>${prev}</span></div>`)}</div>` +
    `<div class="mail-read"><h4>Re: payment retries</h4><div class="from">${person("linh")}<div><b>Linh Tran</b><span>to checkout-team</span></div></div>` +
    `<p>Hi all,</p><p>QA found that retrying a failed checkout still fails when the session token has expired. Ana has a repro in OOPS-142.</p>` +
    `<p>Could we get a fix in before the Thursday release train? Happy to pair on it after standup.</p><p>Thanks,<br>Linh</p></div></div>`,
  "w-builder": () => `<div class="builder"><div class="nav">${rows(["ShopApp", "  Checkout", "    RetryView.swift", "    CartView.swift", "  Payments", "    TokenStore.swift", "    Gateway.swift", "  Resources"],
      s => `<div>${s.replace(/ /g, "&nbsp;")}</div>`)}</div>` +
    `<div class="swift">${rows(["struct RetryView: View {", "  @State var order: Order", "  @State var isRetrying = false", "", "  var body: some View {", "    VStack(spacing: 16) {", "      Text(order.summary)", "      Button(\"Retry payment\") {", "        Task { await retry(order) }", "      }", "      .disabled(isRetrying)", "    }", "  }", "}"],
      s => `<div>${s.replace(/ /g, "&nbsp;") || "&nbsp;"}</div>`)}</div><div class="sim"><div class="phone"><div class="pcard"><b>Order #9F2K71</b><span>Payment failed</span><div class="pbtn">Retry payment</div></div></div></div></div>`,
  "w-community": () => `<div class="community"><div class="servers">${rows(["#5865f2", "#3ba55c", "#faa61a", "#ed4245", "#9b59b6"], c => `<span style="background:${c}"></span>`)}</div>` +
    `<div class="channels"><b>dev-help</b>${rows(["# general", "# token-errors", "# releases", "# show-and-tell", "# jobs"], (c, i) => `<div class="${i === 1 ? "on" : ""}">${c}</div>`)}</div>` +
    `<div class="talk"><div class="chead"># token-errors</div>${rows([["jk", "JK", "anyone seen TokenExpiredError on retry?"], ["pt", "PT", "refresh the token before you retry, not after"], ["rv", "RV", "+1, bit us last week. force a refresh on every retry"], ["jk", "JK", "that did it, thanks!"]],
      ([k, name, m]) => `<div class="msg2">${person(k)}<div><b>${name}</b><span>${m}</span></div></div>`)}</div></div>`,
  "w-db": () => `<div class="db"><div class="dbtabs"><span class="on">orders</span><span>payments</span><span>sessions</span></div>` +
    `<div class="query"><span class="k2">select</span> id, status, amount, updated <span class="k2">from</span> orders <span class="k2">where</span> status = <span class="s2">'retry_failed'</span> <span class="k2">order by</span> updated <span class="k2">desc limit</span> 8;</div><table>` +
    `<tr><th>id</th><th>status</th><th>amount</th><th>currency</th><th>updated</th></tr>${rows([["ord_9F2K71", "84.00"], ["ord_9F2K88", "12.50"], ["ord_9F2L03", "230.00"], ["ord_9F2L19", "9.99"], ["ord_9F2L40", "61.20"], ["ord_9F2L52", "18.00"], ["ord_9F2L66", "45.90"], ["ord_9F2L71", "7.25"]],
      ([id, a], i) => `<tr id="dbrow${i}"><td>${id}</td><td><span class="badge">retry_failed</span></td><td>${a}</td><td>EUR</td><td>09:${41 - i}:${String((12 + i * 7) % 60).padStart(2, "0")}</td></tr>`)}</table>` +
    `<div class="dbstatus">8 rows - 12 ms - shop_production (read only)</div></div>`,
  "w-meeting": () => `<div class="meeting"><div class="tiles">${rows([["#3a6df0", "LN", "Linh", true], ["#2fa36b", "SM", "Sam"], ["#d6833a", "AN", "Ana"], ["#8a4fd8", "ME", "You"]], ([c, a, n, talking]) =>
      `<div class="tile ${talking ? "talking" : ""}" style="background:linear-gradient(160deg, ${c}, #1b1d24)"><span class="face">${a}</span><span class="who">${n}</span></div>`)}</div>` +
    `<div class="subtitle">Linh: the retry bug is the last blocker for Thursday.</div>` +
    `<div class="controls"><span>Mute</span><span>Video</span><span>Share</span><span>Chat</span><span class="leave">Leave</span></div></div>`,
  "w-docs": () => `<div class="web">${url("docs.payments.example.com/guides/retries")}<div class="page2"><div class="crumbs">Guides / Payments / Retries</div><h3>Retrying a payment</h3>` +
    `<p>A payment that fails with a retryable error can be submitted again with the same idempotency key. The gateway returns the original receipt if the first attempt went through.</p>` +
    `<pre>await submit(order, token, { idempotencyKey: order.id });</pre>` +
    `<p>Tokens expire after 15 minutes. Refresh the token before each retry; a retry that reuses an expired token fails with <code>TokenExpiredError</code>.</p>` +
    `<table class="params"><tr><th>Option</th><th>Type</th><th>Description</th></tr><tr><td>idempotencyKey</td><td>string</td><td>Same key, same result.</td></tr>` +
    `<tr><td>attempt</td><td>number</td><td>Zero-based attempt count.</td></tr><tr><td>force</td><td>boolean</td><td>Refresh the token even if cached.</td></tr></table></div></div>`,
  "w-dash": () => `<div class="web">${url("monitoring.example.com/apm/checkout-service")}<div class="mon"><div class="mnav">${"<i></i>".repeat(7)}</div><div class="mbody">` +
    `<div class="mhead"><span class="crumbs">APM / Services /</span> <b>checkout-service</b><span class="env">env: production</span><span class="range">Past 1 hour</span></div>` +
    `<div class="alert">Monitor triggered: error rate on <b>POST /checkout/retry</b> above 2% for 10 min</div>` +
    `<div class="graphs"><div><span>Errors</span><div class="spark">${Array.from({ length: 40 }, (_, i) => `<i style="height:${8 + (i * 29) % 18 + (i > 26 ? 60 + (i * 13) % 22 : 0)}%"></i>`).join("")}</div></div>` +
    `<div><span>p95 latency</span><div class="spark lat">${Array.from({ length: 40 }, (_, i) => `<i style="height:${30 + (i * 17) % 20 + (i > 26 ? 18 : 0)}%"></i>`).join("")}</div></div></div>` +
    `<div class="logs">${rows([["09:39:12", "ERROR", "TokenExpiredError: token expired before retry", "trace 7f3a9c"], ["09:39:08", "ERROR", "TokenExpiredError: token expired before retry", "trace 51be20"],
      ["09:38:55", "WARN", "retry attempt 2/3 for ord_9F2K71", "trace 7f3a9c"], ["09:38:41", "ERROR", "TokenExpiredError: token expired before retry", "trace c0d118"], ["09:38:30", "INFO", "token cache hit for session s_41f0", "trace 7f3a9c"]],
      ([time, level, msg, trace]) => `<div><span class="t">${time}</span><span class="lv ${level.toLowerCase()}">${level}</span><span class="m">${msg}</span><span class="tr">${trace}</span></div>`)}</div></div></div></div>`,
  "w-incident": () => `<div class="web">${url("app.incidents.example.com/INC-231")}<div class="inc"><div class="ihead"><span class="sev">SEV2</span><b>INC-231 Checkout retries failing</b><span class="state">Investigating</span></div>` +
    `<div class="icols"><div class="itime"><h5>Timeline</h5>${rows([["09:31", "Sam declared the incident from #checkout-team"], ["09:33", "Monitor linked: error rate on POST /checkout/retry"], ["09:35", "You were paged as incident lead"],
      ["09:38", "Linh: QA is blocked until retries work"], ["09:40", "Linked ticket OOPS-142"]], ([time, text]) => `<div><span>${time}</span>${text}</div>`)}</div>` +
    `<div class="iside">${rows([["Incident lead", "You"], ["Communications", "Linh"], ["Impact", "Customers retrying failed payments"], ["Channel", "#inc-231"], ["Duration", "10 min"]],
      ([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`)}</div></div></div></div>`,
  "w-writer": () => `<div class="writer"><div class="ribbon">${rows(["File", "Home", "Insert", "Layout", "Review", "View"], (x, i) => `<span class="${i === 1 ? "on" : ""}">${x}</span>`)}</div>` +
    `<div class="tools">${rows(["B", "I", "U", "Aa", "Heading 1", "Heading 2", "List"], x => `<span>${x}</span>`)}</div><div class="page">` +
    `<h2>INC-231 Post-incident review</h2><p class="meta3">Draft - owner: you - status: open</p><h4>Summary</h4>` +
    `<p>Since 09:20, retries of failed checkouts have failed for customers whose session token had expired. Retrying reused the cached token instead of refreshing it.</p>` +
    `<h4>Timeline</h4><p>09:31 incident declared - 09:33 monitor linked - 09:40 cause found in retry.ts</p><h4>Follow-ups</h4><p>1. Force a token refresh on every retry.<br>2. Add a test for an expired session.<br>3. Alert on retry error rate per endpoint.</p></div></div>`,
  "w-sheets": () => `<div class="sheets"><div class="ribbon green">${rows(["File", "Home", "Insert", "Data", "Formulas", "View"], (x, i) => `<span class="${i === 1 ? "on" : ""}">${x}</span>`)}</div>` +
    `<div class="fx"><span>F10</span>=SUM(D2:D9)</div><table><tr><th></th>${["A", "B", "C", "D", "E", "F"].map(c => `<th>${c}</th>`).join("")}</tr>` +
    `<tr><th>1</th><td><b>order</b></td><td><b>customer</b></td><td><b>status</b></td><td><b>amount</b></td><td><b>retries</b></td><td><b>refund?</b></td></tr>` +
    rows([["ord_9F2K71", "c_1042", "84.00", 3], ["ord_9F2K88", "c_2210", "12.50", 2], ["ord_9F2L03", "c_0931", "230.00", 3], ["ord_9F2L19", "c_7716", "9.99", 1], ["ord_9F2L40", "c_3305", "61.20", 3],
      ["ord_9F2L52", "c_5512", "18.00", 2], ["ord_9F2L66", "c_1180", "45.90", 3], ["ord_9F2L71", "c_6034", "7.25", 1]], ([o, c, a, r], i) =>
      `<tr><th>${i + 2}</th><td>${o}</td><td>${c}</td><td>retry_failed</td><td class="n">${a}</td><td class="n">${r}</td><td>${r === 3 ? "yes" : "no"}</td></tr>`) +
    `<tr><th>10</th><td></td><td></td><td><b>Total</b></td><td class="n sel3"><b>468.84</b></td><td></td><td></td></tr></table><div class="sheettabs"><span class="on">failed_orders</span><span>refunds</span><span>notes</span></div></div>`,
  "w-design": () => `<div class="design"><div class="layers"><b>Layers</b>${rows(["Checkout", "  Retry banner", "  Pay button", "  Order summary", "Retry - error", "Retry - success"], (x, i) => `<div class="${i === 1 ? "on" : ""}">${x.replace(/ /g, "&nbsp;")}</div>`)}</div>` +
    `<div class="canvas">${rows([["Checkout", "Payment failed", "Retry payment"], ["Retry - error", "Session expired", "Sign in again"], ["Retry - success", "Payment complete", "Done"]], ([name, msg, btn], i) =>
      `<div class="frame"><span class="fname">${name}</span><div class="screen3"><div class="bar3"></div><div class="msg3 ${i === 1 ? "err" : i === 2 ? "ok" : ""}">${msg}</div><div class="btn3">${btn}</div></div></div>`)}</div>` +
    `<div class="props"><b>Design</b><div>Frame 390 x 844</div><div>Fill #1C1C1E</div><div>Auto layout 16</div><div>Corner 12</div></div></div>`,
  "w-pr": () => `<div class="web">${url("git.example.com/shop/pull/482")}<div class="page2"><h3>Cache cart totals per session <span class="num2">#482</span></h3>` +
    `<div class="meta2"><span class="open">Open</span> Sam wants to merge 1 commit into main from perf/cart-totals</div>` +
    `<div class="checks">${rows([["ok", "build"], ["ok", "unit tests (412)"], ["run", "e2e checkout"]], ([s, n]) => `<div><i class="${s}"></i>${n}</div>`)}</div>` +
    `<div class="file">src/checkout/cart.ts</div><div class="diff">${rows(["-  const total = computeTotal(cart.items);", "+  const total = totals.get(cart.id) ?? computeTotal(cart.items);", "   return formatPrice(total, cart.currency);"], s => `<div>${s}</div>`)}</div>` +
    `<div class="review">${person("linh")}<div><b>Linh</b> approved these changes<span>Nice. Can we clear the cache when the cart changes?</span></div></div></div></div>`,
  "w-chat": () => `<div class="slack"><div class="side"><b>Shop</b>${rows(["# general", "# checkout-team", "# releases", "# random", "# incidents"], (c, i) => `<div class="${i === 1 ? "on" : ""}">${c}</div>`)}` +
    `<em>Direct messages</em>${rows(["Linh Tran", "Sam Ortiz", "Ana Silva"], n => `<div>${n}</div>`)}</div>` +
    `<div class="main"><div class="chead"># checkout-team<span>5 members</span></div><div class="feed" id="chatfeed"></div><div class="chatinput" id="chatinput"></div></div></div>`,
  "w-term": () => `<div class="term2" id="termtext"></div>`,
  "w-browser": () => `<div class="web">${url("tracker.example.com/OOPS-142")}<div class="page2" id="page"><div class="crumbs">Shop / Checkout / OOPS-142</div>` +
    `<h3>Checkout retry fails after token refresh</h3><div class="meta2"><span class="tag red">Bug</span><span class="tag">High</span><span class="tag">checkout</span> Assigned to you - Sprint 31</div>` +
    `<p>Retrying a failed checkout throws before the new token is used. Reproduce with an expired session.</p><pre>TokenExpiredError: token expired before retry\n    at retryCheckout (src/checkout/retry.ts:15)\n    at CheckoutService.retry (src/checkout/service.ts:88)</pre>` +
    `<span class="copybtn" id="copybtn">Copy link</span><h5>Steps to reproduce</h5><ol><li>Sign in and add an item to the cart.</li><li>Wait 15 minutes so the session token expires.</li><li>Pay with the test card ending 0002 (declined).</li><li>Press Retry payment.</li></ol>` +
    `<h5>Comments</h5>${rows([["ana", "Ana", "Repro attached. Happens on every retry after the token expires."], ["sam", "Sam", "The retry reuses the cached token. Forcing a refresh should fix it."], ["linh", "Linh", "Release train is Thursday. Can we land this today?"]],
      ([k, n, m]) => `<div class="comment">${person(k)}<div><b>${n}</b><span>${m}</span></div></div>`)}` +
    `<h5>Activity</h5><div class="activity"><div>Ana created the issue - 21 minutes ago</div><div>Sam assigned the issue to you - 10 minutes ago</div><div>Linh raised priority to High - 3 minutes ago</div></div>` +
    `<p class="end">End of ticket - 3 comments - 3 events</p></div></div>`,
  "w-code": () => `<div class="vscode"><div class="act">${rows(ACT_ICONS, d => `<svg viewBox="0 0 24 24">${d}</svg>`)}</div><div class="files"><b>SHOP</b>${rows(["src", "  checkout", "    retry.ts", "    cart.ts", "    service.ts", "  auth", "    token.ts", "  payments", "    gateway.ts", "tests", "  retry.test.ts", "package.json"],
      (s, i) => `<div class="${i === 2 ? "on" : ""}">${s.replace(/ /g, "&nbsp;")}</div>`)}</div><div class="editor"><div class="tabs2"><span class="on">retry.ts</span><span>token.ts</span><span>retry.test.ts</span></div><div class="code2" id="code"></div>` +
    `<div class="status2"><span>main</span><span>0 problems</span><span class="r">Ln 13, Col 7 - TypeScript</span></div></div><div class="minimap"></div></div>`,
};
// Activity bar glyphs: files, search, source control, run, extensions.
const ACT_ICONS = [
  '<path d="M6 3 H13 L18 8 V21 H6 Z M13 3 V8 H18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  '<circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15 15 L20 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  '<circle cx="7" cy="5.5" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="7" cy="18.5" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 7.5 V16.5 M17 10 C17 14 7 12 7 16.5" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  '<path d="M8 5 L19 12 L8 19 Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
  '<rect x="4" y="4" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="13" y="13" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="4" y="13" width="7" height="7" rx="1" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="14" y="3" width="6" height="6" rx="1" transform="rotate(12 17 6)" fill="none" stroke="currentColor" stroke-width="1.6"/>',
];

/** Builds the app windows inside the display. */
function buildApps() {
  const html = APPS.map(([id, title, kind]) =>
    `<div class="win" id="${id}"><div class="bar"><i></i><i></i><i></i><span class="title">${title}</span></div><div class="body">${APP_BODY[id]()}</div></div>`).join("");
  $("apps").innerHTML = html;
}
