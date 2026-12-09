/* Settle, interactive. A small state machine over seven screens drawn from the Figma frames.
   Nothing here is sent anywhere: paying, undoing and reminding only change what you see. */
(function () {
  var root = document.querySelector("[data-sx]");
  if (!root) return;
  var screen = root.querySelector(".sx__screen");

  var I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14c2.6.2 4.5 2 4.5 5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flame: '<path d="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 .2 1.2.8 2 1.6 2.4C10.2 8.6 10.5 5.5 12 3z"/>',
    drop: '<path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"/>',
    wifi: '<path d="M3 9.5a14 14 0 0 1 18 0M6 13a9.5 9.5 0 0 1 12 0M9 16.5a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
    cube: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    play: '<path d="M8 5.5v13l11-6.5z"/>',
    film: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 4v16M16 4v16M4 9h4M16 9h4M4 15h4M16 15h4"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    bank: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    plus: '<path d="M12 4v16M4 12h16"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + "</svg>"; }

  var APPLE = 'M16.4 12.7c0-2.2 1.8-3.3 1.9-3.3-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.7.8-3.4.8s-1.8-.8-2.9-.8c-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.8 1.1 9 .8 1.1 1.6 2.3 2.8 2.3 1.1 0 1.5-.7 2.9-.7s1.7.7 2.9.7 2-.2 2.8-2.2c.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.7zM14.2 6.2c.6-.8 1-1.8.9-2.8-.9 0-2 .6-2.6 1.3-.6.7-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.2z';
  var P = { M: ["You", "#5b5be0"], A: ["Aisha", "#ff8a00"], B: ["Ben", "#1d8bff"], E: ["Ella", "#22a34a"], C: ["Chloe", "#ec2d7a"], D: ["Dev", "#14b8a6"] };
  function face(k, off) { return '<span class="sx__face' + (off ? " is-off" : "") + '" style="background:' + P[k][1] + '">' + k + "</span>"; }

  var BILLS = [
    ["flame", "is-orange", "Heating and lights", "£240, shared by 6", "£40.00"],
    ["drop", "is-blue", "Water", "£60, shared by 6", "£10.00"],
    ["wifi", "is-indigo", "Internet", "£45, shared by 6", "£7.50"],
    ["music", "is-pink", "Spotify", "£21.99, shared by 3", "£7.33"],
    ["tv", "is-teal", "TV licence", "£15, shared by 6", "£2.50"],
    ["cube", "is-blue", "Prime Video", "£8.99, shared by 4", "£2.25"],
    ["play", "is-red", "Netflix", "£12.99, shared by 6", "£2.17"]
  ];

  var st;
  function fresh() { return { view: "home", paid: false, sheet: false, method: "apple", reminded: {}, filter: "All", from: "home" }; }
  st = fresh();

  var TAB = { home: "Home", bills: "Bills", house: "House", history: "History" };
  function tabs(cur) {
    var o = "";
    for (var k in TAB) {
      o += '<button type="button" data-go="' + (k === "house" ? "" : k) + '" data-tab="' + k + '"' + (cur === k ? ' aria-current="page"' : "") + ">" + ic(k === "bills" ? "card" : k === "house" ? "users" : k === "history" ? "clock" : "home") + "<span>" + TAB[k] + "</span></button>";
    }
    return '<nav class="sx__tabs" aria-label="Settle">' + o + "</nav>";
  }

  function row(b, sm) {
    return '<div class="sx__row' + (sm ? " sx__row--sm" : "") + '"><span class="sx__ico ' + b[1] + '">' + ic(b[0]) + "</span><div><b>" + b[2] + "</b><small>" + b[3] + '</small></div><div class="sx__amt">' + b[4] + (b[5] ? "<i class=\"" + b[5][1] + "\">" + b[5][0] + "</i>" : "") + "</div></div>";
  }

  var V = {};

  V.home = function () {
    var faces = ["M", "A", "B", "C", "D", "E"].map(function (k) { return face(k, k === "B" || k === "D"); }).join("");
    var line = st.paid ? "You’re paid up <span>Ben and Dev to go</span>" : "4 of 6 paid <span>due 1 Jan</span>";
    var cta = st.paid
      ? '<button type="button" class="sx__cta is-done" data-go="history">You’re paid up. See history</button>'
      : '<button type="button" class="sx__cta is-hint" data-go="pay">Pay my £71.75</button>';
    var notes = [
      ["mail", "is-green", "Council tax", "You don’t have to pay £2,140", "All 6 of you are students. 4 of 6 have sent proof.", "Send the form ›", "council"],
      ["music", "is-pink", "Spotify", "3 of you pay on your own", "Join the house plan and save £36 a month.", "See the house plan ›", "spotify"],
      ["wifi", "is-indigo", "Internet", "Goes up £13 in January", "A cheaper deal saves £22 a month.", "See the deal ›", ""],
      ["drop", "is-blue", "Water", "Ben says it’s paid", "The bank doesn’t show it yet.", "Check tomorrow ›", ""]
    ].map(function (n) {
      return '<button type="button" class="sx__note" ' + (n[6] ? 'data-go="' + n[6] + '"' : 'data-soon="1"') + '><span class="sx__tag is-' + n[1].slice(3) + '" style="background:none"><span class="sx__ico ' + n[1] + '">' + ic(n[0]) + "</span>" + n[2] + "</span><span class=\"sx__nh\">" + n[3] + "</span><span class=\"sx__np\">" + n[4] + "</span><b>" + n[5] + "</b></button>";
    }).join("");
    var bills = [
      ["wifi", "is-indigo", "Internet", "£45, shared by 6", "£7.50", ["Going up", "is-orange"]],
      ["flame", "is-orange", "Heating and lights", "£240, shared by 6", "£40.00"],
      ["drop", "is-blue", "Water", "£60, shared by 6", "£10.00", ["Checking", "is-blue"]],
      ["tv", "is-teal", "TV licence", "£15, shared by 6", "£2.50"]
    ];
    var apps = [
      ["play", "is-red", "Netflix", "£12.99, shared by 6", "£2.17"],
      ["music", "is-pink", "Spotify", "£21.99, shared by 3", "£7.33", ["Save £36", "is-green"]],
      ["cube", "is-blue", "Prime Video", "£8.99, shared by 4", "£2.25"],
      ["film", "is-slate", "HBO Max", "£9.99, Ben, Chloe and Dev", "Not yours"]
    ];
    return '<div class="sx__view" data-scroll="home">' +
      '<p class="sx__hi">Hi Murat</p><div class="sx__top"><h1 class="sx__h1">Chestnut Street</h1><span class="sx__me">M</span></div>' +
      '<div class="sx__house"><img src="../assets/settle-house.webp" alt="" width="262" height="395"><div><small>Your part this month</small><strong>£71.75</strong>' +
      '<span class="sx__faces">' + faces + '</span><p class="sx__paidline">' + line + "</p></div></div>" + cta +
      '<div class="sx__sec"><h2>Settle noticed 4 things</h2><button type="button" data-soon="1">See all</button></div>' +
      '<div class="sx__rail" data-rail>' + notes + '</div><div class="sx__dots" data-dots><i class="is-on"></i><i></i><i></i><i></i></div>' +
      '<p class="sx__label">Home bills, your part</p><div class="sx__list">' + bills.map(function (b) { return row(b, 1); }).join("") + "</div>" +
      '<p class="sx__label">Shared apps, your part</p><div class="sx__list">' + apps.map(function (b) { return row(b, 1); }).join("") + "</div>" +
      "</div>" + tabs("home");
  };

  V.bills = function () {
    var home = [
      ["wifi", "is-indigo", "Internet", "£45, shared by 6", "£7.50", ["Going up", "is-orange"]],
      ["flame", "is-orange", "Heating and lights", "£240, shared by 6", "£40.00"],
      ["drop", "is-blue", "Water", "£60, shared by 6", "£10.00", ["Checking", "is-blue"]],
      ["tv", "is-teal", "TV licence", "£15, shared by 6", "£2.50"],
      ["mail", "is-green", "Council tax", "Students don’t pay", "£0", ["Saved", "is-green"]]
    ];
    var apps = [
      ["play", "is-red", "Netflix", "£12.99, shared by 6", "£2.17"],
      ["music", "is-pink", "Spotify", "£21.99, shared by 3", "£7.33", ["Save £36", "is-green"]],
      ["cube", "is-blue", "Prime Video", "£8.99, shared by 4", "£2.25"],
      ["film", "is-slate", "HBO Max", "£9.99, Ben, Chloe and Dev", "Not yours"]
    ];
    return '<div class="sx__view" data-scroll="bills"><p class="sx__hi">December</p><h1 class="sx__h1">Bills</h1>' +
      '<div class="sx__bluecard"><div><small>The house pays</small><strong>£414 a month</strong></div><div><small>Your part</small><strong>£71.75</strong></div></div>' +
      '<p class="sx__label">Home bills</p><div class="sx__list">' + home.map(function (b) { return row(b); }).join("") + "</div>" +
      '<p class="sx__label">Shared apps</p><div class="sx__list">' + apps.map(function (b) { return row(b); }).join("") + "</div></div>" + tabs("bills");
  };

  function events() {
    var e = [];
    if (st.paid) e.push({ d: "Today", k: "M", cat: "Money", t: "You paid £71.75", s: "Just now", r: '<button type="button" class="sx__undo" data-act="undo">Undo</button>' });
    e.push({ d: "Today", k: "E", cat: "Bills", t: "Ella sent council tax proof", s: "10:12", r: '<span class="sx__count is-green">4 of 6</span>' });
    e.push({ d: "Yesterday", k: "C", cat: "Apps", t: "Chloe said yes to one Spotify plan", s: "18:40", r: '<span class="sx__count is-pink">2 of 3</span>' });
    e.push({ d: "Yesterday", k: "A", cat: "Money", t: "Aisha paid £71.75", s: "Yesterday", r: "" });
    return e;
  }
  function evHTML(list) {
    if (!list.length) return '<div class="sx__list"><p class="sx__empty">Nothing here yet.</p></div>';
    var out = "", days = ["Today", "Yesterday"];
    days.forEach(function (d) {
      var rows = list.filter(function (x) { return x.d === d; });
      if (!rows.length) return;
      out += '<p class="sx__day">' + d + '</p><div class="sx__list sx__ev">' + rows.map(function (x) {
        return '<div class="sx__row">' + face(x.k) + "<div><b>" + x.t + "</b><small>" + x.s + "</small></div>" + x.r + "</div>";
      }).join("") + "</div>";
    });
    return out;
  }

  V.history = function () {
    var chips = ["All", "Money", "Bills", "Apps", "Jobs"].map(function (c) {
      return '<button type="button" data-filter="' + c + '" aria-pressed="' + (st.filter === c) + '">' + c + "</button>";
    }).join("");
    var list = events().filter(function (x) { return st.filter === "All" || x.cat === st.filter; });
    var bars = [["Sep", 372], ["Oct", 398], ["Nov", 421], ["Dec", 414]].map(function (b) {
      var h = 78 + (b[1] - 372) / 49 * 30;
      return '<div' + (b[0] === "Dec" ? ' class="is-now"' : "") + ">£" + b[1] + '<span style="height:calc(var(--u) * ' + h.toFixed(0) + ')"></span>' + b[0] + "</div>";
    }).join("");
    return '<div class="sx__view" data-scroll="history"><h1 class="sx__h1">History</h1><p class="sx__hi" style="margin-top:calc(var(--u)*4)">Every change in the house, and who said yes.</p>' +
      '<div class="sx__chipbar">' + chips + "</div>" +
      '<div class="sx__chart"><header><div><small>The house paid this term</small><strong>£1,605</strong></div><i>Saved £2,836</i></header><div class="sx__bars">' + bars + '</div><p class="sx__why">Heating went up in November because it got colder. That’s normal for winter.</p></div>' +
      evHTML(list) + "</div>" + tabs("history");
  };

  function proofRows() {
    return [["M", 1], ["A", 1], ["B", 1], ["E", 1], ["C", 0], ["D", 0]].map(function (r) {
      return '<div class="sx__who">' + face(r[0]) + "<b>" + P[r[0]][0] + "</b>" + (r[1] ? '<span class="sx__st">✓ Sent</span>' : '<span class="sx__st is-no">Not yet</span>') + "</div>";
    }).join("");
  }

  V.council = function () {
    var sent = st.reminded.council;
    return '<div class="sx__view is-flat" data-scroll="council"><button type="button" class="sx__back" data-go="home">' + ic("back") + "Home</button>" +
      '<span class="sx__badge">' + ic("check") + '</span><h1 class="sx__title">You don’t have to pay council tax</h1>' +
      '<p class="sx__lede">The council sent a bill for £2,140. Homes where everyone is a student don’t pay. They just need proof from all 6 of you.</p>' +
      '<div class="sx__card"><div class="sx__prog">Proof sent <span>4 of 6</span></div><div class="sx__bar2"><i style="width:66.6%"></i></div>' + proofRows() + "</div>" +
      '<p class="sx__src">From the council letter, 3 Dec, and gov.uk rules</p>' +
      '<button type="button" class="sx__cta' + (sent ? " is-done" : "") + '" data-remind="council">' + (sent ? "Reminder sent to Chloe and Dev" : "Remind Chloe and Dev") + "</button>" +
      '<button type="button" class="sx__ghost" data-soon="1">See the council letter</button></div>';
  };

  V.spotify = function () {
    var sent = st.reminded.spotify;
    return '<div class="sx__view is-flat" data-scroll="spotify"><button type="button" class="sx__back" data-go="home">' + ic("back") + "Home</button>" +
      '<span class="sx__ico is-pink" style="width:calc(var(--u)*56);height:calc(var(--u)*56);margin-top:calc(var(--u)*16);border-radius:calc(var(--u)*18)">' + ic("music") + "</span>" +
      '<h1 class="sx__title">Put all 6 of you on one Spotify plan</h1><p class="sx__lede">3 of you share a house plan and 3 pay on their own. One plan covers all 6.</p>' +
      '<div class="sx__card"><div class="sx__vs"><div><small>Now</small><b>House plan + 3 on their own</b></div><em style="color:#e08400">£57.96</em></div>' +
      '<div class="sx__vs"><div><small>With one plan</small><b>£3.67 each for all 6</b></div><em style="color:#1f9a45">£21.99</em></div>' +
      '<div class="sx__save">' + ic("plus") + "Saves £36 a month, £432 a year</div></div>" +
      '<div class="sx__card"><b style="font-weight:600;font-size:calc(var(--u)*16);line-height:1.25;display:block">Chloe, Ella and Dev each decide, because it’s their account</b>' +
      '<div class="sx__decide"><div>' + face("C") + "<b>Chloe</b><small>Said yes</small></div><div>" + face("E") + "<b>Ella</b><small>Said yes</small></div><div>" + face("D") + '<b>Dev</b><small class="is-no">Not yet</small></div></div></div>' +
      '<p class="sx__src">From your bank: 3 separate Spotify payments a month</p>' +
      '<button type="button" class="sx__cta' + (sent ? " is-done" : "") + '" data-remind="spotify">' + (sent ? "Reminder sent to Dev" : "Remind Dev") + "</button>" +
      '<button type="button" class="sx__ghost" data-go="home">Not now</button></div>';
  };

  V.pay = function () {
    var items = BILLS.map(function (b) { return row(b, 1); }).join("");
    var M = [
      ["apple", "Apple Pay", "Debit card ending 4821", '<span class="sx__brand" style="background:#000;color:#fff"><svg viewBox="0 0 24 24" style="fill:#fff;stroke:none"><path d="'+APPLE+'"/></svg></span>'],
      ["google", "Google Pay", "Set up on this phone", '<span class="sx__brand" style="background:#fff;border:1px solid #dcdce6;color:#3c4043"><span><b style="color:#4285f4">G</b> Pay</span></span>'],
      ["card", "Debit card", "Visa ending 4821", '<span class="sx__brand" style="background:#5b5be0;color:#fff">4821</span>'],
      ["bank", "Bank transfer", "Can take up to a day", '<span class="sx__brand is-green">' + ic("bank") + "</span>"]
    ].map(function (m) {
      return '<button type="button" class="sx__opt" role="radio" aria-checked="' + (st.method === m[0]) + '" data-method="' + m[0] + '">' + m[3] + "<div><b>" + m[1] + "</b><small>" + m[2] + '</small></div><span class="sx__radio"></span></button>';
    }).join("");
    var label = st.method === "apple" ? 'Pay with <svg viewBox="0 0 24 24" style="display:inline;vertical-align:-0.18em;width:1.05em;height:1.05em;fill:#fff;stroke:none"><path d="'+APPLE+'"/></svg> Pay' : "Pay £71.75";
    return '<div class="sx__view" data-scroll="pay"><button type="button" class="sx__close" data-go="home" aria-label="Close">' + ic("x") + "</button>" +
      '<div class="sx__big"><p>Need to pay</p><strong>£71.75</strong><span>Your part for December, due 1 January</span></div>' +
      '<div class="sx__list" style="margin-top:calc(var(--u)*18)">' + items + "</div>" +
      '<div class="sx__pill"><span class="sx__duo">' + face("B") + face("D") + "</span>Ben and Dev still need to pay too</div>" +
      '<p class="sx__lock">' + ic("lock") + "From your bank account ending 4821</p>" +
      '<button type="button" class="sx__cta' + (st.sheet ? "" : " is-hint") + '" data-act="sheet">Pay £71.75</button></div>' +
      '<div class="sx__scrim' + (st.sheet ? " is-on" : "") + '" data-act="sheet-close"></div>' +
      '<div class="sx__sheet' + (st.sheet ? " is-on" : "") + '" role="dialog" aria-label="How do you want to pay?"><div class="sx__grab"></div>' +
      '<header><h2>How do you want to pay?</h2><p>£71.75 for December</p><button type="button" class="sx__close" data-act="sheet-close" aria-label="Close">' + ic("x") + "</button></header>" +
      '<div class="sx__opts" role="radiogroup" aria-label="Payment method">' + M + "</div>" +
      '<button type="button" class="sx__cta sx__cta--black" data-act="confirm">' + label + "</button></div>";
  };

  V.paid = function () {
    return '<div class="sx__view is-flat" data-scroll="paid"><button type="button" class="sx__done" data-go="home">Done</button>' +
      '<span class="sx__badge sx__badge--lg" style="margin-top:calc(var(--u)*46)">' + ic("check") + '</span><h1 class="sx__title" style="text-align:center">You’re paid up for December</h1>' +
      '<p class="sx__lede" style="text-align:center">£71.75 went into the shared account. Everyone in the house can see it.</p>' +
      '<div class="sx__saved"><p>Settle saved the house this year</p><strong>£2,836</strong><div class="sx__chips"><span>Council tax £2,140</span><span>Spotify £432</span><span>Internet £264</span></div></div>' +
      '<p class="sx__label">History</p><div class="sx__list sx__ev">' + events().map(function (x) {
        return '<div class="sx__row">' + face(x.k) + "<div><b>" + x.t + "</b><small>" + x.s + "</small></div>" + x.r + "</div>";
      }).join("") + "</div></div>";
  };

  var toastT;
  function toast(msg) {
    var t = screen.querySelector(".sx__toast");
    if (!t) return;
    t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("is-on"); }, 1700);
  }

  var scrolls = {};
  function render(keepScroll) {
    var cur = screen.querySelector("[data-scroll]");
    if (cur) scrolls[cur.getAttribute("data-scroll")] = cur.scrollTop;
    var rail = screen.querySelector("[data-rail]"); var railX = rail ? rail.scrollLeft : 0;
    var chipbar = screen.querySelector(".sx__chipbar"); var chipX = chipbar ? chipbar.scrollLeft : 0;
    var body = V[st.view]();
    screen.innerHTML = '<div class="sx__island"></div><div class="sx__bar"><span>9:41</span><span>5G&nbsp;&nbsp;100%</span></div>' + body + '<div class="sx__toast" role="status" aria-live="polite"></div>';
    var v = screen.querySelector("[data-scroll]");
    if (v && keepScroll) v.scrollTop = scrolls[st.view] || 0;
    var r2 = screen.querySelector("[data-rail]"); if (r2) { r2.scrollLeft = railX; dots(r2); r2.addEventListener("scroll", function () { dots(r2); }, { passive: true }); }
    var c2 = screen.querySelector(".sx__chipbar"); if (c2) c2.scrollLeft = chipX;
    if (keepScroll === "no-anim" && v) v.style.animation = "none";
  }
  function dots(r) {
    var d = screen.querySelectorAll("[data-dots] i"); if (!d.length) return;
    var w = r.querySelector(".sx__note").offsetWidth + 12;
    var i = Math.min(d.length - 1, Math.round(r.scrollLeft / w));
    d.forEach(function (x, n) { x.classList.toggle("is-on", n === i); });
  }

  function go(v) { st.view = v; st.sheet = false; render(false); }

  screen.addEventListener("click", function (e) {
    var t = e.target.closest("button, [data-act]"); if (!t || !screen.contains(t)) return;
    if (t.hasAttribute("data-go") && t.getAttribute("data-go") === "") { toast("House isn’t in this prototype yet"); return; }
    if (t.hasAttribute("data-go")) { go(t.getAttribute("data-go")); return; }
    if (t.hasAttribute("data-soon")) { toast("That one isn’t in this prototype yet"); return; }
    if (t.hasAttribute("data-filter")) { st.filter = t.getAttribute("data-filter"); render("no-anim"); return; }
    if (t.hasAttribute("data-method")) { st.method = t.getAttribute("data-method"); render("no-anim"); return; }
    if (t.hasAttribute("data-remind")) { st.reminded[t.getAttribute("data-remind")] = true; render("no-anim"); toast("Reminder sent. Nothing changes until they say yes."); return; }
    var a = t.getAttribute("data-act");
    if (a === "sheet") { st.sheet = true; render("no-anim"); return; }
    if (a === "sheet-close") { st.sheet = false; render("no-anim"); return; }
    if (a === "confirm") { st.paid = true; st.sheet = false; st.view = "paid"; render(false); return; }
    if (a === "undo") { st.paid = false; render("no-anim"); toast("Payment undone"); return; }
  });

  /* Animate the sheet in: render it closed, then open it on the next frame. */
  var origRender = render;
  render = function (k) {
    var open = st.sheet;
    if (open && st.view === "pay" && !screen.querySelector(".sx__sheet.is-on")) {
      st.sheet = false; origRender(k); st.sheet = true;
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        var s = screen.querySelector(".sx__sheet"), c = screen.querySelector(".sx__scrim"), b = screen.querySelector(".sx__cta:not(.sx__cta--black)");
        if (s) s.classList.add("is-on"); if (c) c.classList.add("is-on"); if (b) b.classList.remove("is-hint");
      }); });
    } else origRender(k);
  };

  root.querySelector("[data-reset]").addEventListener("click", function () { scrolls = {}; st = fresh(); render(false); });
  render(false);
})();
