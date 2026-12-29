/* Flush, interactive. The app for a kerb charger: find a free bay, hold it, start it at the sign,
   charge on the night rate, unplug. A small state machine; every button does something.
   Time is simulated: the clock starts at 21:40. Anything that is not the app (skipping time, pushing the
   plug in, starting again) sits in the demo controls under the phone. Nothing is sent anywhere. */
(function () {
  var root = document.querySelector("[data-flz]");
  if (!root) return;
  var screen = root.querySelector(".flz__screen");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- icons ---------- */
  var I = {
    map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor"/><circle cx="3.5" cy="12" r="1" fill="currentColor"/><circle cx="3.5" cy="18" r="1" fill="currentColor"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    loc: '<path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
    walk: '<circle cx="13" cy="4" r="2"/><path d="m9 21 2-6 3 3v3M10 12l1-4 4 2 2 3M11 8 8 10l-1 3"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    car: '<path d="M5 17h14M4 17v-4l2-5h12l2 5v4M7 17v2M17 17v2"/><circle cx="7.5" cy="13.5" r="1" fill="currentColor"/><circle cx="16.5" cy="13.5" r="1" fill="currentColor"/>',
    card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.3 2.4c-.5.2-.8.6-.8 1.1v.5"/><circle cx="12" cy="16.8" r="0.6" fill="currentColor"/>',
    bell: '<path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0"/>',
    plug: '<path d="M9 2v5M15 2v5M6 7h12v4a6 6 0 0 1-12 0zM12 17v5"/>',
    face: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 9v1M15 9v1M12 9v4h-1M9.5 16a4 4 0 0 0 5 0"/>',
    ff: '<path d="M4 6v12l8-6zM12 6v12l8-6z"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + "</svg>"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- data ---------- */
  // Streets in Richmond. x/y are where the pin sits on the map, in % of the map.
  var STREETS = [
    { id: "elm", name: "Elm Grove", walk: 2, x: 47, y: 42, bays: ["free", "busy", "free"] },
    { id: "church", name: "Church Road", walk: 5, x: 24, y: 29, bays: ["free", "busy"] },
    { id: "sheen", name: "Sheen Road", walk: 7, x: 73, y: 24, bays: ["busy", "busy"] },
    { id: "kings", name: "Kings Road", walk: 6, x: 28, y: 61, bays: ["free", "free", "free", "busy"] },
    { id: "park", name: "Park Lane", walk: 4, x: 71, y: 56, bays: ["busy", "free"] },
    { id: "ararat", name: "Mount Ararat Road", walk: 9, x: 55, y: 74, bays: ["busy", "busy", "busy"] }
  ];
  var NIGHT = 0.07, DAY = 0.29, KW = 7, PACK = 64; // £/kWh, charger kW, battery kWh
  var NIGHT_FROM = 30, NIGHT_TO = 330;               // minutes after midnight: 00:30 to 05:30
  function street(id) { for (var i = 0; i < STREETS.length; i++) if (STREETS[i].id === id) return STREETS[i]; }
  function freeCount(s) { return s.bays.filter(function (b) { return b === "free"; }).length; }

  /* ---------- state ---------- */
  function fresh() {
    return {
      tab: "map", stack: [], sel: null, bay: 0, filter: false, route: false, peek: true,
      clock: 21 * 60 + 40, // minutes since midnight, wraps
      hold: null,          // { id, bay, left (seconds) }
      session: null,       // { id, bay, phase, pct, start, plan, kwh, cost, began }
      sheet: null,         // modal sheet: "pay"
      paid: false, alert: null, toast: null,
      settings: { night: true, full: true, stop: 80 },
      history: [
        { id: "kings", bay: 1, date: "Thu 18 Dec", kwh: 24.3, cost: 1.70, saved: 5.35 },
        { id: "elm", bay: 3, date: "Mon 15 Dec", kwh: 31.0, cost: 2.17, saved: 6.82 },
        { id: "church", bay: 1, date: "Fri 12 Dec", kwh: 18.6, cost: 1.30, saved: 4.09 }
      ],
      open: null // history item shown in a receipt
    };
  }
  var st = fresh(), timer = 0, holdTimer = 0, toastTimer = 0;

  function hhmm(m) { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  function mmss(s) { return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function money(n) { return "£" + n.toFixed(2); }
  function isNight(m) { m = ((m % 1440) + 1440) % 1440; return m >= NIGHT_FROM && m < NIGHT_TO; }
  function minsTo(target) { return ((target - st.clock) % 1440 + 1440) % 1440; }

  /* ---------- pieces ---------- */
  function status() {
    return '<div class="flz__sb"><b data-clock>' + hhmm(st.clock) + '</b><span class="flz__island"></span><span class="flz__sbr">5G <i class="flz__batt"></i></span></div>';
  }
  function tabbar() {
    var t = [["map", "Map", "map"], ["charge", "Charging", "bolt"], ["activity", "Activity", "list"], ["account", "Account", "user"]];
    return '<nav class="flz__tabs" aria-label="App sections">' + t.map(function (x) {
      var dot = x[0] === "charge" && st.session ? '<i class="flz__dot"></i>' : "";
      return '<button type="button" data-act="tab" data-v="' + x[0] + '" aria-current="' + (st.tab === x[0]) + '">' + ic(x[2]) + dot + "<span>" + x[1] + "</span></button>";
    }).join("") + "</nav>";
  }
  function nav(title, opts) {
    opts = opts || {};
    return '<header class="flz__nav">' + (opts.back !== false ? '<button type="button" class="flz__icb" data-act="back" aria-label="Back">' + ic("back") + "</button>" : '<span class="flz__icb"></span>') +
      "<h2>" + esc(title) + "</h2>" + (opts.right || '<span class="flz__icb"></span>') + "</header>";
  }
  function btn(label, act, cls, extra) { return '<button type="button" class="flz__btn ' + (cls || "") + '" data-act="' + act + '"' + (extra || "") + ">" + label + "</button>"; }
  function row(icon, label, value, act, extra) {
    var tag = act ? 'button type="button" data-act="' + act + '"' + (extra || "") : "div";
    return "<" + tag + ' class="flz__row">' + (icon ? '<span class="flz__ri">' + ic(icon) + "</span>" : "") + '<span class="flz__rl">' + label + "</span>" + (value ? '<span class="flz__rv">' + value + "</span>" : "") + (act ? '<span class="flz__rc">' + ic("chev") + "</span>" : "") + "</" + (act ? "button" : "div") + ">";
  }
  function toggle(key, label, sub) {
    return '<div class="flz__row"><span class="flz__rl">' + label + (sub ? "<small>" + sub + "</small>" : "") + '</span><button type="button" class="flz__tg" role="switch" aria-checked="' + !!st.settings[key] + '" aria-label="' + esc(label) + '" data-act="toggle" data-v="' + key + '"><i></i></button></div>';
  }

  /* ---------- the map ---------- */
  function mapSvg() {
    var s = st.sel ? street(st.sel) : null;
    var route = st.route && s ? '<path class="flz__route" d="M ' + (48 * 3.9) + " " + (52 * 8.44) + " L " + (48 * 3.9) + " " + ((s.y + 4) * 8.44) + " L " + (s.x * 3.9) + " " + ((s.y + 4) * 8.44) + '"/>' : "";
    return '<svg class="flz__mapsvg" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="390" height="844" fill="#22252a"/>' +
      '<path d="M-20 640 C 70 590 150 700 240 660 S 380 560 420 590" stroke="#29404f" stroke-width="40" fill="none"/>' +
      '<rect x="250" y="250" width="60" height="120" rx="10" fill="#243328"/><rect x="40" y="420" width="70" height="60" rx="10" fill="#243328"/>' +
      '<path d="M230 -10 L218 860 M-10 200 L400 176 M-10 410 L400 360 M78 -10 L112 860 M318 -10 L340 860 M-10 760 L400 720" stroke="#30343a" stroke-width="16" fill="none"/>' +
      '<path d="M160 -10 L172 860 M-10 300 L400 276 M-10 560 L400 520" stroke="#2b2e34" stroke-width="9" fill="none"/>' + route + "</svg>";
  }
  function pins() {
    return STREETS.map(function (s) {
      var n = freeCount(s), hidden = st.filter && !n;
      var held = st.hold && st.hold.id === s.id, charging = st.session && st.session.id === s.id;
      return '<button type="button" class="flz__pin' + (n ? "" : " is-full") + (held || charging ? " is-mine" : "") + '" data-act="pin" data-v="' + s.id + '" style="left:' + s.x + "%;top:" + s.y + '%"' +
        ' aria-pressed="' + (st.sel === s.id) + '" aria-label="' + esc(s.name) + ", " + (n ? n + " free" : "all in use") + '"' + (hidden ? " hidden" : "") + "><span>" + (held || charging ? ic("bolt") : n || "–") + "</span></button>";
    }).join("");
  }

  /* bottom sheet on the map: near you, a street, or your hold */
  function mapSheet() {
    if (st.hold) {
      var h = street(st.hold.id), p = st.hold.left / 900;
      return '<div class="flz__sheet" data-k="hold"><div class="flz__grab"></div>' +
        '<div class="flz__held"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" class="t"/><circle cx="32" cy="32" r="26" class="a" pathLength="100" data-hold-arc style="stroke-dashoffset:' + (100 * (1 - p)).toFixed(2) + '" transform="rotate(-90 32 32)"/></svg>' +
        '<div><p class="flz__k">Held for you</p><p class="flz__big" data-hold-t>' + mmss(st.hold.left) + '</p><p class="flz__m">Bay ' + (st.hold.bay + 1) + ", " + esc(h.name) + " · " + h.walk + " min walk</p></div></div>" +
        btn("I’m here", "arrive", "is-lime") + btn("Cancel hold", "cancel-hold", "is-ghost") + "</div>";
    }
    if (st.sel) {
      var s = street(st.sel), n = freeCount(s);
      var bays = s.bays.map(function (b, i) {
        var mine = st.session && st.session.id === s.id && st.session.bay === i;
        return '<button type="button" class="flz__bay" data-act="bay" data-v="' + i + '" aria-pressed="' + (st.bay === i) + '"' + (b !== "free" ? " disabled" : "") + "><b>Bay " + (i + 1) + "</b><span>" + (mine ? "Yours" : b === "free" ? "Free" : "Charging") + "</span></button>";
      }).join("");
      var night = isNight(st.clock);
      return '<div class="flz__sheet" data-k="street"><div class="flz__grab"></div><div class="flz__sh"><div><h3>' + esc(s.name) + '</h3><p class="flz__m">' + ic("walk") + s.walk + " min walk · " + (n ? n + " of " + s.bays.length + " free" : "All in use, one frees up around 06:00") + '</p></div><button type="button" class="flz__icb is-soft" data-act="close-street" aria-label="Close">' + ic("x") + "</button></div>" +
        '<div class="flz__bays">' + bays + "</div>" +
        '<div class="flz__rates"><p class="' + (night ? "is-on" : "") + '">' + ic("moon") + "<b>7p</b> per kWh<small>00:30 to 05:30</small></p><p class=\"" + (night ? "" : "is-on") + '">' + ic("sun") + "<b>29p</b> per kWh<small>the rest of the day</small></p></div>" +
        (st.session ? '<p class="flz__note">You’re already charging on ' + esc(street(st.session.id).name) + ".</p>" : n ? btn("Hold Bay " + (st.bay + 1) + " for 15 min", "hold", "is-dark") : btn("Tell me when one’s free", "notify-free", "is-dark")) +
        btn(st.route ? "Hide the route" : "Show the route", "route", "is-ghost") + "</div>";
    }
    var near = STREETS.slice().sort(function (a, b) { return a.walk - b.walk; }).filter(function (s) { return !st.filter || freeCount(s); }).slice(0, 3);
    return '<div class="flz__sheet" data-k="near"><div class="flz__grab"></div><p class="flz__k">Near you</p>' + near.map(function (s) {
      var n = freeCount(s);
      return '<button type="button" class="flz__near" data-act="pin" data-v="' + s.id + '"><span class="flz__nn' + (n ? "" : " is-full") + '">' + (n || "–") + '</span><span><b>' + esc(s.name) + "</b><small>" + s.walk + " min walk · " + (n ? n + " free" : "all in use") + "</small></span>" + ic("chev") + "</button>";
    }).join("") + "</div>";
  }

  /* ---------- screens ---------- */
  var V = {};
  V.map = function () {
    return '<div class="flz__map">' + mapSvg() + pins() + '<i class="flz__me" aria-hidden="true"></i></div>' +
      '<div class="flz__top"><button type="button" class="flz__search" data-act="push" data-v="search">' + ic("search") + "<span>Search a street</span></button>" +
      '<button type="button" class="flz__chip" data-act="filter" aria-pressed="' + st.filter + '">Free now</button></div>' +
      '<button type="button" class="flz__locate" data-act="locate" aria-label="Centre on me">' + ic("loc") + "</button>" + mapSheet();
  };
  V.charge = function () {
    var c = st.session;
    if (!c) return '<div class="flz__page"><h1 class="flz__title">Charging</h1><div class="flz__empty">' + ic("bolt") + '<p><b>Nothing charging</b>Find a free kerb near you, hold it, and start it at the sign.</p>' + btn("Find a charger", "tab", "is-dark", ' data-v="map"') + "</div></div>";
    var s = street(c.id), r = 2 * Math.PI * 92, p = c.pct / 100;
    if (settingUp(c)) return '<div class="flz__page"><h1 class="flz__title">Charging</h1><div class="flz__empty">' + ic("plug") + '<p><b>Plug in to start</b>Bay ' + (c.bay + 1) + ", " + esc(s.name) + ' is up. It starts by itself when the plug locks.</p>' + btn("Back to the bay", "push", "is-dark", ' data-v="start"') + "</div></div>";
    var waiting = c.phase === "waiting", full = c.phase === "full";
    var head = full ? "Full enough" : waiting ? "Waiting for the night rate" : "Charging";
    var sub = full ? "Stopped at " + st.settings.stop + "%. Unplug when you leave." : waiting ? "Starts at 00:30 · " + Math.ceil(minsTo(NIGHT_FROM) / 60) + " h to go" : KW + " kW · full by " + hhmm(st.clock + Math.ceil((st.settings.stop - c.pct) / (KW / PACK * 100) * 60));
    return '<div class="flz__page"><h1 class="flz__title">Charging</h1><p class="flz__m">Bay ' + (c.bay + 1) + ", " + esc(s.name) + "</p>" +
      '<div class="flz__gauge' + (waiting ? " is-wait" : full ? " is-full" : "") + '"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" class="t"/><circle cx="100" cy="100" r="92" class="a" transform="rotate(-90 100 100)" style="stroke-dasharray:' + (r * p).toFixed(1) + " " + r.toFixed(1) + '"/></svg><p><b>' + Math.round(c.pct) + "%</b><span>" + head + "</span></p></div>" +
      '<p class="flz__sub">' + sub + "</p>" +
      '<div class="flz__stats"><p><small>Added</small><b>' + c.kwh.toFixed(1) + ' kWh</b></p><p><small>So far</small><b>' + money(c.cost) + '</b></p><p><small>Saved</small><b>' + money(c.kwh * (DAY - NIGHT) * (c.plan === "night" ? 1 : 0)) + "</b></p></div>" +
      (full ? "" : '<div class="flz__seg" role="radiogroup" aria-label="When to charge"><button type="button" role="radio" data-act="plan" data-v="night" aria-checked="' + (c.plan === "night") + '">' + ic("moon") + 'Night rate</button><button type="button" role="radio" data-act="plan" data-v="now" aria-checked="' + (c.plan === "now") + '">' + ic("sun") + "Now</button></div>") +
      (full ? btn("Unplug and finish", "finish", "is-lime") : btn("Stop charging", "ask-stop", "is-ghost")) + "</div>";
  };
  V.activity = function () {
    var total = st.history.reduce(function (a, h) { return a + h.saved; }, 0);
    return '<div class="flz__page"><h1 class="flz__title">Activity</h1><div class="flz__saved"><small>Saved this month by charging at night</small><b>' + money(total) + "</b></div>" +
      '<div class="flz__group">' + st.history.map(function (h, i) {
        return row("bolt", "<b>" + esc(street(h.id).name) + "</b><small>" + h.date + " · " + h.kwh.toFixed(1) + " kWh</small>", money(h.cost), "receipt", ' data-v="' + i + '"');
      }).join("") + "</div></div>";
  };
  V.account = function () {
    return '<div class="flz__page"><h1 class="flz__title">Account</h1><div class="flz__me2"><span>M</span><p><b>Murat</b><small>Richmond · since 2026</small></p></div>' +
      '<div class="flz__group">' + row("car", "Kia Niro EV", "64 kWh", "push", ' data-v="car"') + row("card", "Pay with", "Apple Pay", "push", ' data-v="pay-method"') + "</div>" +
      '<p class="flz__gl">Charging</p><div class="flz__group">' + toggle("night", "Wait for the night rate", "Plug in any time, it starts at 00:30") + toggle("full", "Tell me when it’s full") +
      '<div class="flz__row"><span class="flz__rl">Stop at</span><span class="flz__step"><button type="button" data-act="stop" data-v="-10" aria-label="Lower">−</button><b data-stop>' + st.settings.stop + '%</b><button type="button" data-act="stop" data-v="10" aria-label="Higher">+</button></span></div></div>' +
      '<div class="flz__group">' + row("help", "How Flush works", "", "push", ' data-v="help"') + row("flag", "Report a problem with a bay", "", "push", ' data-v="report"') + "</div></div>";
  };

  /* pushed screens */
  var P = {};
  P.search = function () {
    return nav("Find a street") + '<div class="flz__page is-pushed"><label class="flz__field">' + ic("search") + '<input type="search" placeholder="Street or postcode" data-q aria-label="Street or postcode"></label><div class="flz__group" data-results>' + results("") + "</div></div>";
  };
  function results(q) {
    q = q.trim().toLowerCase();
    var list = STREETS.filter(function (s) { return !q || s.name.toLowerCase().indexOf(q) > -1; });
    if (!list.length) return '<p class="flz__note">No Flush kerbs on that street yet.</p>';
    return list.map(function (s) { var n = freeCount(s); return row(null, "<b>" + esc(s.name) + "</b><small>" + s.walk + " min walk</small>", n ? n + " free" : "All in use", "pick", ' data-v="' + s.id + '"'); }).join("");
  }
  P.start = function () {
    var s = street(st.session ? st.session.id : st.hold.id), b = (st.session ? st.session.bay : st.hold.bay) + 1, ph = st.session ? st.session.phase : "ready";
    var art = '<svg class="flz__kerb ph-' + ph + '" viewBox="0 0 300 220" aria-hidden="true">' +
      '<g class="sign"><rect x="232" y="40" width="10" height="110" fill="#5b5f66"/><rect x="212" y="20" width="50" height="62" rx="8" fill="#1b1e22" stroke="#5b5f66"/><circle cx="237" cy="51" r="13" fill="#cfff4a"/><text x="237" y="76" text-anchor="middle" font-size="7" fill="#fbf5ee">Bay ' + b + "</text></g>" +
      '<g class="car"><path d="M-10 150 V70 Q-10 58 4 58 H34 Q52 58 54 78 L56 150 Z" fill="#4a5058"/><path d="M-10 92 H55" stroke="#3a3f46" stroke-width="2"/><circle class="port" cx="38" cy="112" r="12"/></g>' +
      '<path class="cable" pathLength="100" d="M104 126 C 86 150 60 150 38 112"/><g class="tip"><rect x="-6" y="-4.5" width="14" height="9" rx="3.5"/></g>' +
      '<g class="head"><rect x="104" y="96" width="52" height="56" rx="6" fill="#c9ccd1"/><rect x="104" y="96" width="52" height="8" rx="3" fill="#7d8087"/><rect x="104" y="114" width="52" height="5" fill="#cfff4a"/></g>' +
      '<rect x="0" y="150" width="300" height="70" fill="#2b2e34"/><rect x="0" y="146" width="300" height="10" fill="#8b8e94"/></svg>';
    return nav("Bay " + b + ", " + s.name) + '<div class="flz__page is-pushed is-dark2">' + art + '<div class="flz__say" data-say aria-live="polite">' + startSay(ph) + "</div></div>";
  };
  // The charger is the one that knows: power only flows once it feels the plug lock. So nobody is asked to
  // confirm it, and the backup asks the charger to look again. It never takes the driver's word for it.
  function startSay(ph) {
    var head = { ready: ["Tap your phone on the sign", "Or start it from here. The head rises out of the kerb."], rising: ["Rising out of the kerb…", "Stand back a step."],
      plug: ["Plug in your car", "It starts by itself when the plug locks."], check: ["Checking the plug…", "Asking the charger to look again."], locked: ["Plug locked", "You can walk away."] }[ph];
    var foot = ph === "ready" ? btn("Start charging", "pay", "is-lime") :
      ph === "plug" ? '<p class="flz__wait"><i></i>Waiting for the plug</p>' + btn("Plugged in? Check again", "recheck", "is-ghost is-sm") :
      ph === "locked" ? '<p class="flz__wait is-ok">' + ic("check") + "Ready</p>" : '<p class="flz__wait"><i></i>' + (ph === "check" ? "Checking" : "Rising") + "</p>";
    return '<h2 class="flz__h">' + head[0] + '</h2><p class="flz__m">' + head[1] + "</p>" + foot;
  }
  P.receipt = function () {
    var h = st.open, s = street(h.id);
    return nav("Receipt") + '<div class="flz__page is-pushed"><div class="flz__rec"><span class="flz__ok">' + ic("check") + "</span><h2>" + money(h.cost) + "</h2><p class=\"flz__m\">" + esc(s.name) + ", Bay " + (h.bay + 1) + " · " + h.date + "</p></div>" +
      '<div class="flz__group">' + row(null, "Energy", h.kwh.toFixed(1) + " kWh") + row(null, "Night rate", "7p per kWh") + row(null, "Saved against day rate", money(h.saved)) + row(null, "Paid with", "Apple Pay") + "</div>" +
      btn("Share receipt", "share", "is-ghost is-sm") + "</div>";
  };
  P.help = function () {
    var q = [["Where is the charger?", "Under the kerb stone by the sign. It rises 25 cm when you start, and sinks when you unplug."], ["Why wait for the night?", "Electricity is cheapest from 00:30 to 05:30. Plug in when you get home and Flush starts it then."], ["What if a bag is on it?", "The head stops rising if anything presses on it, and tells you in the app."]];
    return nav("How Flush works") + '<div class="flz__page is-pushed">' + q.map(function (x) { return '<details class="flz__faq"><summary>' + x[0] + "</summary><p>" + x[1] + "</p></details>"; }).join("") + "</div>";
  };
  P.report = function () {
    return nav("Report a problem") + '<div class="flz__page is-pushed"><p class="flz__m">Which bay?</p><div class="flz__chips">' + ["Elm Grove 1", "Elm Grove 3", "Kings Road 2", "Other"].map(function (x, i) { return '<button type="button" class="flz__chip is-light" data-act="pick-chip" aria-pressed="' + (i === 0) + '">' + x + "</button>"; }).join("") +
      '</div><p class="flz__m">What happened?</p><div class="flz__chips">' + ["Won’t rise", "Cable stuck", "Car parked on it", "Sign not working"].map(function (x, i) { return '<button type="button" class="flz__chip is-light" data-act="pick-chip" aria-pressed="' + (i === 0) + '">' + x + "</button>"; }).join("") + "</div>" + btn("Send report", "send-report", "is-dark") + "</div>";
  };
  P.car = function () { return nav("Your car") + '<div class="flz__page is-pushed"><div class="flz__group">' + row("car", "Kia Niro EV", "") + row(null, "Battery", "64 kWh") + row(null, "Fastest charge here", "7 kW") + row(null, "Plate", "LV24 FLS") + "</div></div>"; };
  P["pay-method"] = function () { return nav("Pay with") + '<div class="flz__page is-pushed"><div class="flz__group">' + ["Apple Pay", "Card ending 42"].map(function (x, i) { return '<button type="button" class="flz__row" data-act="pick-row" aria-pressed="' + (i === 0) + '"><span class="flz__rl">' + x + '</span><span class="flz__rc flz__tick">' + ic("check") + "</span></button>"; }).join("") + '</div><p class="flz__note">You pay as you charge, and only for what you use.</p></div>'; };

  /* ---------- rendering ---------- */
  var base = document.createElement("div"); base.className = "flz__base";
  var stackEl = document.createElement("div"); stackEl.className = "flz__stack";
  var over = document.createElement("div"); over.className = "flz__over";
  screen.innerHTML = ""; screen.appendChild(base); screen.appendChild(stackEl); screen.appendChild(over);

  function renderBase() { world(); base.innerHTML = status() + '<div class="flz__view flz__v-' + st.tab + '">' + V[st.tab]() + "</div>" + tabbar(); }
  function layerHtml(name) { return status() + '<div class="flz__view">' + P[name]() + "</div>"; }
  function renderTop() {
    var layers = stackEl.children;
    for (var i = 0; i < layers.length; i++) layers[i].innerHTML = layerHtml(layers[i].getAttribute("data-v"));
  }
  function renderOver() {
    var h = "";
    if (st.sheet === "pay") {
      var s = street(st.hold ? st.hold.id : st.sel);
      h += '<div class="flz__scrim" data-act="close-sheet"></div><div class="flz__modal" role="dialog" aria-label="Pay"><div class="flz__grab"></div><p class="flz__k">Pay as you charge</p><h3>Flush · ' + esc(s.name) + '</h3>' +
        '<div class="flz__group">' + row(null, "Night rate", "7p per kWh") + row(null, "Pay with", "Apple Pay") + "</div>" +
        '<p class="flz__hold">We hold £10. You only pay for what you use.</p>' +
        (st.paid ? '<p class="flz__done">' + ic("check") + " Done</p>" : btn(ic("face") + "Confirm with Face ID", "confirm-pay", "is-dark")) + "</div>";
    }
    if (st.alert) h += '<div class="flz__scrim is-dim"></div><div class="flz__alert" role="alertdialog" aria-label="' + esc(st.alert.t) + '"><p><b>' + st.alert.t + "</b>" + st.alert.m + '</p><div><button type="button" data-act="alert-no">' + st.alert.no + '</button><button type="button" class="is-red" data-act="' + st.alert.act + '">' + st.alert.yes + "</button></div></div>";
    if (st.toast) h += '<p class="flz__toast" role="status">' + st.toast + "</p>";
    over.innerHTML = h;
  }
  function render() { renderBase(); renderTop(); renderOver(); }

  /* push and pop with an iOS-style slide; the screen underneath moves a third and dims */
  var T = reduce ? 0 : 380;
  function push(name) {
    st.stack.push(name);
    var l = document.createElement("div"); l.className = "flz__layer"; l.setAttribute("data-v", name);
    l.innerHTML = layerHtml(name); stackEl.appendChild(l);
    var under = stackEl.children.length > 1 ? stackEl.children[stackEl.children.length - 2] : base;
    if (T) { l.classList.add("is-in"); void l.offsetWidth; requestAnimationFrame(function () { l.classList.remove("is-in"); under.classList.add("is-under"); }); }
    else under.classList.add("is-under");
    var f = l.querySelector("[data-q]"); if (f && !matchMedia("(pointer: coarse)").matches) setTimeout(function () { f.focus({ preventScroll: true }); }, T);
  }
  function pop(then) {
    if (!st.stack.length) return;
    st.stack.pop();
    var l = stackEl.lastElementChild, under = stackEl.children.length > 1 ? stackEl.children[stackEl.children.length - 2] : base;
    under.classList.remove("is-under");
    l.style.transform = ""; l.classList.add("is-out");
    setTimeout(function () { l.remove(); if (then) then(); }, T);
  }
  function popAll() { st.stack = []; stackEl.innerHTML = ""; base.classList.remove("is-under"); }

  /* swipe from the left edge to go back, like iOS */
  var drag = null;
  screen.addEventListener("pointerdown", function (e) {
    var l = stackEl.lastElementChild; if (!l || !l.contains(e.target)) return;
    var r = screen.getBoundingClientRect(); if (e.clientX - r.left > r.width * 0.08) return;
    drag = { l: l, x0: e.clientX, w: r.width, t: performance.now(), x: e.clientX, id: e.pointerId };
    l.classList.add("is-drag"); screen.setPointerCapture(e.pointerId);
  });
  screen.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = Math.max(0, e.clientX - drag.x0); drag.v = (e.clientX - drag.x) / Math.max(1, performance.now() - drag.t); drag.x = e.clientX; drag.t = performance.now();
    drag.l.style.transform = "translateX(" + dx + "px)";
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x0, l = drag.l; l.classList.remove("is-drag");
    if (dx > drag.w * 0.35 || (drag.v || 0) > 0.5) pop(); else l.style.transform = "";
    drag = null;
  }
  screen.addEventListener("pointerup", endDrag); screen.addEventListener("pointercancel", endDrag);

  function toast(t) { st.toast = t; renderOver(); clearTimeout(toastTimer); toastTimer = setTimeout(function () { st.toast = null; renderOver(); }, 1900); }

  /* ---------- time and the charging session ---------- */
  function tickHold() {
    if (!st.hold) return clearInterval(holdTimer);
    st.hold.left--;
    if (st.hold.left <= 0) { st.hold = null; clearInterval(holdTimer); renderBase(); toast("Your hold ran out"); return; }
    var t = screen.querySelector("[data-hold-t]"), a = screen.querySelector("[data-hold-arc]");
    if (t) t.textContent = mmss(st.hold.left);
    if (a) a.style.strokeDashoffset = (100 * (1 - st.hold.left / 900)).toFixed(2);
  }
  function advance(mins) {
    var c = st.session;
    for (var i = 0; i < mins; i++) {
      st.clock = (st.clock + 1) % 1440;
      if (!c || c.phase === "full") continue;
      var on = c.plan === "now" || isNight(st.clock);
      c.phase = on ? "charging" : "waiting";
      if (on) {
        var add = KW / 60; c.kwh += add; c.cost += add * (isNight(st.clock) ? NIGHT : DAY);
        c.pct = Math.min(st.settings.stop, c.start + c.kwh / PACK * 100);
        if (c.pct >= st.settings.stop) { c.phase = "full"; if (st.settings.full) toast("Full enough: " + st.settings.stop + "%"); }
      }
    }
  }
  function startSession() {
    var h = st.hold;
    st.session = { id: h.id, bay: h.bay, phase: "rising", pct: 31, start: 31, plan: st.settings.night ? "night" : "now", kwh: 0, cost: 0 };
    street(h.id).bays[h.bay] = "mine"; st.hold = null; clearInterval(holdTimer);
    showPhase();
    timer = setTimeout(function () { st.session.phase = "plug"; showPhase(); timer = setTimeout(plugIn, 6000); }, reduce ? 400 : 1700);
  }
  function settingUp(c) { return c.phase === "rising" || c.phase === "plug" || c.phase === "check" || c.phase === "locked"; }
  // update the bay screen in place, so the head and the cable move instead of being redrawn
  function showPhase() {
    var ph = st.session.phase, art = stackEl.querySelector(".flz__kerb"), say = stackEl.querySelector("[data-say]");
    if (art) art.setAttribute("class", "flz__kerb ph-" + ph);
    if (say) say.innerHTML = startSay(ph);
    renderBase();
  }
  // the plug locks: the charger feels it, the app follows
  function plugIn() {
    clearTimeout(timer);
    if (!st.session || !settingUp(st.session) || st.session.phase === "locked") return;
    st.session.phase = "locked"; showPhase();
    timer = setTimeout(function () {
      var c = st.session, here = st.stack[st.stack.length - 1] === "start";
      c.phase = c.plan === "now" || isNight(st.clock) ? "charging" : "waiting";
      if (here) { st.tab = "charge"; renderBase(); pop(); } else { renderBase(); toast("Plug locked. Your car is set."); }
    }, 1500);
  }
  function skipTime() {
    st.alert = null; renderOver();
    advance(st.session.phase === "waiting" ? minsTo(NIGHT_FROM) : 60);
    if (st.stack.length) popAll();
    st.tab = "charge"; renderBase();
  }

  /* the world outside the phone: the one demo button that fits this moment */
  var worldBtn = root.querySelector("[data-world]");
  function world() {
    if (!worldBtn) return;
    var ph = st.session && st.session.phase;
    var label = ph === "plug" ? "Push the plug in" : ph === "waiting" ? "Skip to 00:30" : ph === "charging" ? "Skip an hour" : "";
    worldBtn.hidden = !label; if (label && worldBtn.textContent !== label) worldBtn.textContent = label;
  }
  if (worldBtn) worldBtn.addEventListener("click", function () {
    var ph = st.session && st.session.phase;
    if (ph === "plug") plugIn(); else if (ph === "waiting" || ph === "charging") skipTime();
  });

  /* ---------- actions ---------- */
  screen.addEventListener("input", function (e) {
    if (e.target.matches("[data-q]")) { var r = e.target.closest(".flz__page").querySelector("[data-results]"); r.innerHTML = results(e.target.value); }
  });
  screen.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b || !screen.contains(b)) return;
    var a = b.getAttribute("data-act"), v = b.getAttribute("data-v");
    switch (a) {
      case "tab":
        if (st.tab === v && st.stack.length) { popAll(); renderBase(); return; }
        popAll(); st.tab = v; renderBase(); return;
      case "back": pop(); return;
      case "push": push(v); return;
      case "pin":
        st.sel = st.sel === v && b.classList.contains("flz__pin") ? null : v; st.route = false;
        var s = street(v); st.bay = Math.max(0, s.bays.indexOf("free")); renderBase(); return;
      case "pick": popAll(); st.tab = "map"; st.sel = v; st.bay = Math.max(0, street(v).bays.indexOf("free")); renderBase(); return;
      case "close-street": st.sel = null; st.route = false; renderBase(); return;
      case "bay": st.bay = +v; renderBase(); return;
      case "filter": st.filter = !st.filter; if (st.filter && st.sel && !freeCount(street(st.sel))) st.sel = null; renderBase(); return;
      case "route": st.route = !st.route; renderBase(); return;
      case "locate": st.sel = null; st.route = false; renderBase(); toast("Centred on you, Richmond"); return;
      case "notify-free": toast("We’ll tell you when a bay frees up"); return;
      case "hold":
        st.hold = { id: st.sel, bay: st.bay, left: 900 }; st.sel = null; st.route = false;
        clearInterval(holdTimer); holdTimer = setInterval(tickHold, 1000); renderBase(); return;
      case "cancel-hold": st.alert = { t: "Cancel your hold?", m: "Someone else can take the bay straight away.", yes: "Cancel hold", no: "Keep it", act: "alert-cancel" }; renderOver(); return;
      case "alert-cancel": st.alert = null; st.hold = null; clearInterval(holdTimer); render(); toast("Hold cancelled"); return;
      case "alert-no": st.alert = null; renderOver(); return;
      case "arrive": push("start"); return;
      case "pay": st.sheet = "pay"; st.paid = false; renderOver(); return;
      case "close-sheet": st.sheet = null; renderOver(); return;
      case "confirm-pay":
        st.paid = true; renderOver();
        setTimeout(function () { st.sheet = null; renderOver(); startSession(); }, reduce ? 200 : 700); return;
      case "recheck": clearTimeout(timer); st.session.phase = "check"; showPhase(); timer = setTimeout(plugIn, 1300); return;
      case "plan": st.session.plan = v; st.session.phase = v === "now" || isNight(st.clock) ? "charging" : "waiting"; renderBase(); return;
      case "ask-stop": st.alert = { t: "Stop charging?", m: "You’ll pay for what you’ve used so far.", yes: "Stop", no: "Keep charging", act: "alert-stop" }; renderOver(); return;
      case "alert-stop": st.alert = null; renderOver(); finish(); return;
      case "finish": finish(); return;
      case "receipt": st.open = st.history[+v]; push("receipt"); return;
      case "share": toast("Receipt copied"); return;
      case "toggle": st.settings[v] = !st.settings[v]; b.setAttribute("aria-checked", st.settings[v]); return;
      case "stop": st.settings.stop = Math.max(50, Math.min(100, st.settings.stop + +v)); screen.querySelector("[data-stop]").textContent = st.settings.stop + "%"; return;
      case "pick-chip": b.parentNode.querySelectorAll("[aria-pressed]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); return;
      case "pick-row": b.parentNode.querySelectorAll("[aria-pressed]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); toast("Saved"); return;
      case "send-report": pop(function () { toast("Thanks. A Flush engineer will look at it"); }); return;
    }
  });
  function finish() {
    var c = st.session, s = street(c.id);
    var item = { id: c.id, bay: c.bay, date: "Tonight", kwh: c.kwh, cost: c.cost, saved: c.kwh * (DAY - NIGHT) * (c.plan === "night" ? 1 : 0) };
    s.bays[c.bay] = "free"; st.history.unshift(item); st.session = null; st.open = item;
    st.tab = "activity"; popAll(); renderBase(); push("receipt"); toast("Unplugged. The head sinks back into the kerb.");
  }
  function reset() {
    clearTimeout(timer); clearInterval(holdTimer);
    STREETS.forEach(function (s) { s.bays = s.bays.map(function (b) { return b === "mine" ? "free" : b; }); });
    st = fresh(); popAll(); render(); if (launch) launch.replay();
  }
  var r0 = root.querySelector("[data-reset]"); if (r0) r0.addEventListener("click", reset);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || !root.contains(document.activeElement) && document.activeElement !== document.body) return;
    if (st.alert) { st.alert = null; renderOver(); } else if (st.sheet) { st.sheet = null; renderOver(); } else if (st.stack.length) pop();
  });
  render();

  /* ---------- launch: the logo opens into the app ----------
     The splash sits over the screen with a hole cut in it (evenodd clip-path). The hole starts as the
     logo's own shape and grows to the whole screen, so the logo becomes the window onto the app.
     Plays when the phone first comes into view, on "Start again", and (inside the overlay) each time it opens.
     A tap skips it. Reduced motion gets a short fade. */
  function launcher(cls, build) {
    var sp = null, raf = 0, timers = [], playing = false;
    function bez(x1, y1, x2, y2) {
      return function (t) {
        var u = t;
        for (var i = 0; i < 8; i++) {
          var x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - t;
          var dx = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
          if (Math.abs(dx) < 1e-6) break; u = Math.min(1, Math.max(0, u - x / dx));
        }
        return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
      };
    }
    var ease = bez(0.7, 0, 0.2, 1);
    function rr(x, y, w, h, r) {
      r = Math.max(0, Math.min(r, w / 2, h / 2));
      return "M" + (x + r) + " " + y + "H" + (x + w - r) + "A" + r + " " + r + " 0 0 1 " + (x + w) + " " + (y + r) +
        "V" + (y + h - r) + "A" + r + " " + r + " 0 0 1 " + (x + w - r) + " " + (y + h) + "H" + (x + r) +
        "A" + r + " " + r + " 0 0 1 " + x + " " + (y + h - r) + "V" + (y + r) + "A" + r + " " + r + " 0 0 1 " + (x + r) + " " + y + "Z";
    }
    function clear() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; }
    function done() { clear(); playing = false; if (sp) { sp.remove(); sp = null; } }
    function prep() {
      clear(); if (sp) sp.remove();
      sp = document.createElement("div"); sp.className = cls; sp.setAttribute("aria-hidden", "true");
      sp.innerHTML = '<i class="' + cls + '__island"></i>' + build.html;
      sp.addEventListener("pointerdown", function (e) { e.preventDefault(); done(); });
      screen.appendChild(sp);
    }
    function play() {
      if (!sp || !sp.isConnected) prep();
      playing = true;
      if (reduce) {
        sp.classList.add("is-still");
        timers.push(setTimeout(function () { sp.style.transition = "opacity 240ms ease"; sp.style.opacity = "0"; }, 450));
        timers.push(setTimeout(done, 720));
        return;
      }
      void sp.offsetWidth; sp.classList.add("is-on");
      timers.push(setTimeout(open, build.intro));
    }
    function open() {
      if (!sp) return;
      var hole = sp.querySelector(build.hole), s = sp.getBoundingClientRect(), h = hole.getBoundingClientRect();
      var W = s.width, H = s.height, k = s.width / sp.offsetWidth || 1;
      var a = { x: (h.left - s.left) / k, y: (h.top - s.top) / k, w: h.width / k, h: h.height / k, r: h.width / k * build.radius };
      var b = { x: -4, y: -4, w: W / k + 8, h: H / k + 8, r: 0 };
      W /= k; H /= k;
      sp.classList.add("is-open");
      var t0 = performance.now(), D = build.open;
      (function f(now) {
        var p = Math.min(1, (now - t0) / D), e = ease(p), L = function (m, n) { return m + (n - m) * e; };
        var cp = 'path(evenodd, "M0 0H' + W + "V" + H + 'H0Z' + rr(L(a.x, b.x), L(a.y, b.y), L(a.w, b.w), L(a.h, b.h), L(a.r, b.r)) + '")';
        sp.style.clipPath = cp; sp.style.webkitClipPath = cp;
        if (p < 1) raf = requestAnimationFrame(f); else done();
      })(t0);
    }
    var seen = false, framed = window.self !== window.top;
    prep();
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting && (!seen || framed && !playing)) { seen = true; play(); }
          else if (!e.isIntersecting && framed && seen && !playing) prep();
        });
      }, { threshold: 0.5 }).observe(screen);
    } else play();
    return { replay: function () { prep(); play(); }, skip: done };
  }
  var launch = launcher("flz-l", {
    html: '<div class="flz-l__mark"><div class="flz-l__slot"><i class="flz-l__head"><b></b></i></div><i class="flz-l__kerb"></i></div>',
    hole: ".flz-l__head", radius: 0.25, intro: 820, open: 640
  });
})();
