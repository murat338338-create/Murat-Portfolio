/* Fresha, interactive. A small state machine over the app's screens, drawn from the 2026 redesign.
   The scan is simulated: the food in front of the camera decides the reading. Nothing is sent anywhere. */
(function () {
  var root = document.querySelector("[data-fz]");
  if (!root) return;
  var screen = root.querySelector(".fz__screen");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SCAN_MS = reduce ? 700 : 2400;

  var I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    chart: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
    scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8 12h8"/>',
    tree: '<path d="M12 21v-7M12 14l-3-3M12 15l3-3"/><path d="M12 3a6 6 0 0 0-5.6 8.2A4 4 0 0 0 9 18h6a4 4 0 0 0 2.6-6.8A6 6 0 0 0 12 3z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    more: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
    leaf: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19 13 11"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    pack: '<path d="M4 8 12 4l8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
    ruler: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    torch: '<path d="M8 2h8v4l-2 4v12h-4V10L8 6z"/><path d="M8 6h8"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.3 2.4c-.5.2-.8.6-.8 1.1v.5"/><circle cx="12" cy="16.8" r="0.6" fill="currentColor"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    bell: '<path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0"/>',
    wave: '<path d="M3 12h3l3-7 4 14 3-7h5"/>',
    scale: '<path d="M4 20h16M12 4v16M6 8h12M6 8l-3 6a3 3 0 0 0 6 0zM18 8l-3 6a3 3 0 0 0 6 0z"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    out: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10"/>',
    share: '<path d="M12 3v12M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v7h14v-7M12 8v12M12 8c-1.5-3-5-3.5-5-1.2C7 8 9.5 8 12 8zm0 0c1.5-3 5-3.5 5-1.2C17 8 14.5 8 12 8z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + "</svg>"; }
  var APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.4 12.7c0-2.2 1.8-3.3 1.9-3.3-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.7.8-3.4.8s-1.8-.8-2.9-.8c-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.8 1.1 9 .8 1.1 1.6 2.3 2.8 2.3 1.1 0 1.5-.7 2.9-.7s1.7.7 2.9.7 2-.2 2.8-2.2c.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.7zM14.2 6.2c.6-.8 1-1.8.9-2.8-.9 0-2 .6-2.6 1.3-.6.7-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.2z"/></svg>';

  // A tree that grows with progress: p from 0 (sapling) to 1 (ready to plant).
  function treeArt(p) {
    var s = 0.45 + 0.55 * p;
    return '<svg viewBox="0 0 120 140" aria-hidden="true"><ellipse cx="60" cy="136" rx="34" ry="4" fill="rgba(0,0,0,0.25)"/>' +
      '<g transform="translate(60 136) scale(' + s.toFixed(3) + ') translate(-60 -136)">' +
      '<path d="M56 136V92h8v44z" fill="#7a5a3a"/><path d="M60 104 44 90M60 98l14-12" stroke="#7a5a3a" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '<circle cx="60" cy="58" r="34" fill="#2FB55A"/><circle cx="38" cy="78" r="22" fill="#28a14f"/><circle cx="84" cy="76" r="24" fill="#3cc466"/><circle cx="62" cy="34" r="22" fill="#4fd277"/>' +
      '<circle cx="50" cy="50" r="7" fill="#D4F25A" opacity="' + (p >= 1 ? 0.9 : 0) + '"/><circle cx="76" cy="62" r="5" fill="#D4F25A" opacity="' + (p >= 1 ? 0.9 : 0) + '"/></g></svg>';
  }

  var FOOD = {
    chicken: { name: "Chicken breast", qty: "300 g", tint: "#F8DED7", dot: "#E58A76", dish: "#E9B59E", read: "safe", pct: 97, co2: 1.3,
      why: "No spoilage gases detected. Best eaten within 24 hours.", tips: ["Cook to 75°C"], note: "Chicken has one of the highest carbon footprints of everyday meats." },
    rice: { name: "Leftover rice", qty: "250 g", tint: "#F5ECD3", dot: "#D9B45B", dish: "#F1E6C8", read: "check", pct: 48, co2: 0.5,
      why: "Some spoilage gases, but not enough to call it either way.", tips: ["Cooked 2 days ago"] },
    salad: { name: "Bagged salad", qty: "120 g", tint: "#DFF0D6", dot: "#7BB661", dish: "#86B865", read: "bin", pct: 14, co2: 0.2,
      why: "High levels of spoilage gases. It’s highly likely contaminated.", tips: [] },
    ham: { name: "Ham, still sealed", qty: "200 g", tint: "#F8DDE3", dot: "#E0899B", dish: "#EBA9B5", read: "none", pct: 91, co2: 1.4,
      why: "No spoilage gases detected. Eat within 2 days of opening.", tips: ["Opened today"], note: "Pork has a higher footprint than chicken." }
  };
  var READS = {
    safe: [["Ammonia", "Low", "safe"], ["Sulphur gases", "Low", "safe"], ["Bacterial growth", "None found", "safe"]],
    check: [["Ammonia", "Raised", "check"], ["Sulphur gases", "Low", "safe"], ["Bacterial growth", "Possible", "check"]],
    bin: [["Ammonia", "High", "bin"], ["Sulphur gases", "High", "bin"], ["Bacterial growth", "Likely", "bin"]]
  };
  var CHIP = { safe: "Safe", check: "Check", bin: "Bin" };
  var RING = { safe: "var(--green)", check: "var(--amber)", bin: "var(--red)" };
  var PLACES = [["Glen Affric, Scottish Highlands", "Native pinewood · Scots pine"], ["Dartmoor, Devon", "Temperate rainforest · Sessile oak"], ["Snowdonia, Wales", "Upland woodland · Rowan"]];
  var TREE_EVERY = 10;

  var st, scrolls = {}, timer = 0;
  function fresh() {
    return {
      view: "home", prev: "home", food: "chicken", read: null, tries: 0, sheet: null, alert: null,
      scanning: false, torch: false, month: 6.4, gained: 0, lifetime: 39.1, day: 5,
      trees: [["Scots pine", 0, "14 Mar 2026"], ["Rowan", 2, "30 Jun 2026"], ["Sessile oak", 1, "2 Oct 2026"]],
      ready: false, place: 0, claimed: false, reminder: false, filter: "All",
      set: { remind: true, haptics: true, lb: false }, ping: false,
      recent: [["chicken", "Today, 19:42", "safe"], ["rice", "Yesterday", "check"], ["salad", "Sun", "bin"]],
      older: [["chicken", "Fri", "eaten"], ["rice", "Thu", "binned"], ["salad", "Wed", "eaten"], ["ham", "Tue", "eaten"]]
    };
  }
  st = fresh();

  function w(kg) { return st.set.lb ? (Math.round(kg * 22.046) / 10).toFixed(1) + " lb" : (Math.round(kg * 10) / 10).toFixed(1) + " kg"; }
  function nextMilestone() { return (Math.floor(st.lifetime / TREE_EVERY) + 1) * TREE_EVERY; }
  function treeProgress() { return st.ready ? 1 : (st.lifetime % TREE_EVERY) / TREE_EVERY; }
  function ordinal(n) { return n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"); }

  var TABS = [["home", "home", "Home"], ["impact", "chart", "Impact"], ["", "", ""], ["rewards", "tree", "Rewards"], ["profile", "user", "Profile"]];
  function tabs(cur) {
    return '<nav class="fz__tabs" aria-label="Fresha">' + TABS.map(function (t) {
      if (!t[0]) return '<button type="button" class="fz__fab" data-go="scan" aria-label="Scan food">' + ic("scan") + "</button>";
      return '<button type="button" data-go="' + t[0] + '"' + (cur === t[0] ? ' aria-current="page"' : "") + ">" + ic(t[1]) + "<span>" + t[2] + "</span></button>";
    }).join("") + "</nav>";
  }
  function dot(f) { return '<span class="fz__food" style="background:' + f.tint + '"><i style="background:' + f.dot + '"></i></span>'; }
  function readPct(k, r) { return k === "ham" && r === "safe" ? 91 : r === "safe" ? 97 : r === "check" ? 48 : 14; }
  function chip(k, r) {
    var plain = { none: "No reading", binned: "Binned", eaten: "Eaten", dated: "By date" };
    if (plain[r]) return '<span class="fz__chip ' + (r === "eaten" ? "is-safe" : "is-plain") + '">' + plain[r] + "</span>";
    return '<span class="fz__chip is-' + r + '">' + readPct(k, r) + "% " + CHIP[r] + "</span>";
  }
  function nav(title, left, right) { return '<div class="fz__nav">' + (left || "<span></span>") + "<span>" + title + "</span>" + (right || "<span></span>") + "</div>"; }
  function circ(act, icon, label) { return '<button type="button" class="fz__circ" ' + act + ' aria-label="' + label + '">' + ic(icon) + "</button>"; }
  function rowFor(r, i, list) {
    var f = FOOD[r[0]];
    return '<button type="button" class="fz__row" data-open="' + list + ":" + i + '">' + dot(f) + "<div><b>" + f.name + "</b><small>" + r[1] + "</small></div>" + chip(r[0], r[2]) + "</button>";
  }

  var V = {};

  V.home = function () {
    var p = treeProgress(), n = st.trees.length + 1;
    var nextLine = st.ready ? "Your " + ordinal(n) + " tree is ready to plant" : w(nextMilestone() - st.lifetime) + " to your " + ordinal(n) + " tree";
    return '<div class="fz__view" data-scroll="home"><p class="fz__hi">Good evening</p><div class="fz__top"><h1 class="fz__h1">Your fridge</h1><button type="button" class="fz__me" data-go="profile" aria-label="Profile">M</button></div>' +
      '<div class="fz__hero"><div class="fz__rings" aria-hidden="true"><i></i><i></i><i></i></div><h2>Not sure if it’s still good?</h2><p>Point Fresha at it for an answer in two seconds.</p>' +
      '<button type="button" class="fz__scan is-hint" data-go="scan">' + ic("scan") + "Scan food</button></div>" +
      '<button type="button" class="fz__tree" data-go="rewards"><span class="fz__sap">' + treeArt(p) + "</span><div><b>" + nextLine + '</b><div class="fz__mini"><i style="width:' + Math.round(p * 100) + '%"></i></div></div><span class="fz__chev">' + ic("chev") + "</span></button>" +
      '<div class="fz__sec"><span>Recent scans</span><button type="button" data-go="history">See all</button></div><div class="fz__list">' +
      st.recent.slice(0, 3).map(function (r, i) { return rowFor(r, i, "recent"); }).join("") + "</div></div>" + tabs("home");
  };

  // The scanner: a camera view with the food in frame. Tap the shutter and Fresha reads the air above it.
  V.scan = function () {
    var f = FOOD[st.food];
    var foods = ["chicken", "rice", "salad", "ham"].map(function (k) {
      return '<button type="button" data-food="' + k + '" aria-pressed="' + (st.food === k) + '">' + FOOD[k].name.replace(", still sealed", " (sealed)") + "</button>";
    }).join("");
    var live = st.scanning
      ? '<div class="fz__live" aria-hidden="true"><div>Ammonia<span><i></i></span></div><div>Sulphur gases<span><i></i></span></div><div>Bacterial growth<span><i></i></span></div></div><p class="fz__hint">Reading the air above the food. Hold steady.</p>'
      : '<p class="fz__hint">What’s in front of Fresha?</p><div class="fz__foods" role="group" aria-label="Choose the food">' + foods + "</div>";
    return '<div class="fz__view is-dark is-flat" data-scroll="scan">' +
      '<div class="fz__vf' + (st.torch ? " is-torch" : "") + '"><div class="fz__vftop">' +
      '<button type="button" class="fz__glass" data-act="close-scan" aria-label="Close">' + ic("x") + "</button>" +
      '<span style="display:flex;gap:calc(var(--u) * 10)"><button type="button" class="fz__glass' + (st.torch ? " is-on" : "") + '" data-act="torch" aria-label="Torch" aria-pressed="' + st.torch + '">' + ic("torch") + '</button><button type="button" class="fz__glass" data-act="scan-help" aria-label="How to scan">' + ic("help") + "</button></span></div>" +
      '<div class="fz__plate" aria-hidden="true"><span class="fz__dish is-' + st.food + '" style="background:' + f.dish + '"></span></div>' +
      '<div class="fz__brk" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' + (st.scanning ? '<span class="fz__sweep" aria-hidden="true"></span>' : "") +
      '<span class="fz__tag"><i></i>' + (st.scanning ? "Scanning " + f.name.toLowerCase().replace(", still sealed", "") : f.name + " · " + f.qty) + "</span></div>" +
      live +
      '<div class="fz__shutterrow"><span style="font-size:calc(var(--u) * 12.5);color:rgba(255,255,255,.6)">Fresha · 82%</span>' +
      '<button type="button" class="fz__shutter' + (st.scanning ? " is-busy" : "") + '" data-act="shutter" aria-label="' + (st.scanning ? "Scanning" : "Scan") + '" style="--t:' + SCAN_MS + 'ms">' +
      '<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="5"/><circle class="prog" cx="50" cy="50" r="46" fill="none" stroke="#D4F25A" stroke-width="5" stroke-linecap="round" pathLength="100"/></svg>' +
      "<b>" + ic("scan") + "</b></button><span></span></div></div>";
  };

  V.result = function () {
    var f = FOOD[st.food], r = st.read, p = readPct(st.food, r);
    var verdict = { safe: "Safe to eat", check: "Use your judgement", bin: "Don’t eat it" }[r];
    var chips = f.tips.concat(["Scanned 19:42"]).map(function (c) { return "<span>" + c + "</span>"; }).join("");
    var head = nav("Scan result", circ('data-act="back"', "back", "Back"), circ('data-act="more"', "more", "More options"));
    var card = '<div class="fz__card"><span class="fz__pill"><i style="background:' + f.tint + '"></i>' + f.name + " · " + f.qty + "</span>" +
      '<div class="fz__ring" role="img" aria-label="' + p + '% freshness"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#E6EEE8"/><circle class="arc" cx="50" cy="50" r="42" fill="none" stroke="' + RING[r] + '" stroke-linecap="round" pathLength="100" style="--p:' + p + '"/></svg><div><strong>' + p + '%</strong><small>freshness</small></div></div>' +
      '<p class="fz__verdict">' + verdict + '</p><p class="fz__why">' + f.why + '</p><div class="fz__chips">' + chips + "</div></div>";
    var mid, acts;
    if (r === "safe") {
      mid = '<div class="fz__impact"><strong>' + w(f.co2) + "</strong><span>of CO₂e saved by eating it, not binning it. " + (f.note || "") + "</span></div>";
      acts = '<div class="fz__acts"><button type="button" class="fz__btn is-go" data-act="eat">I’ll eat it · +20 pts</button><button type="button" class="fz__btn" data-act="bin">Bin it</button></div>';
    } else if (r === "check") {
      mid = '<div class="fz__advice is-check">' + ic("eye") + "<div><b>Fresha won’t call this one</b>Look at it and smell it. If it’s slimy, sour or you’re still unsure, bin it.</div></div>";
      acts = '<div class="fz__acts"><button type="button" class="fz__btn is-wide is-line" data-act="rescan">' + (st.reminder ? ic("check") + "Reminder set for 20:42 · Undo" : ic("bell") + "Scan again in an hour") + '</button><button type="button" class="fz__btn" data-act="eat">I’ll eat it</button><button type="button" class="fz__btn is-dark" data-act="bin">Bin it</button></div>';
    } else {
      mid = '<div class="fz__advice is-bin">' + ic("bin") + "<div><b>Put it in the food-waste caddy</b>Not the general bin, so it becomes compost instead of landfill.</div></div>";
      acts = '<div class="fz__acts"><button type="button" class="fz__btn is-dark is-wide" data-act="bin">Bin it</button></div>';
    }
    var sub = { safe: "Ammonia low · no bacterial growth found", check: "Ammonia raised · bacterial growth possible", bin: "Ammonia high · bacterial growth likely" }[r];
    var measured = '<button type="button" class="fz__measured" data-act="measured"><span>' + ic("leaf") + "</span><div><b>What Fresha measured</b><small>" + sub + '</small></div><span class="fz__chev">' + ic("chev") + "</span></button>";
    return '<div class="fz__view is-flat" data-scroll="result">' + head + card + mid + acts + measured + "</div>";
  };

  // The hard case: no score is shown, because a guessed number would be worse than none.
  V.noread = function () {
    var f = FOOD[st.food];
    return '<div class="fz__view is-flat" data-scroll="noread">' + nav("Scan result", circ('data-act="back"', "back", "Back")) +
      '<div class="fz__none"><span class="fz__pill"><i style="background:' + f.tint + '"></i>' + f.name + " · " + f.qty + "</span>" +
      '<div class="fz__blank" style="margin-top:calc(var(--u) * 16)" aria-hidden="true">–</div>' +
      '<p class="fz__verdict">No reading yet</p><p class="fz__why">Fresha couldn’t sense the air above the food, so there’s no score. It won’t guess.</p></div>' +
      '<div class="fz__tips">' +
      '<div class="fz__tip"><span>' + ic("pack") + "</span><div><b>Still in its packaging?</b><small>Open it, or scan a cut edge. The sensor needs the air above the food.</small></div></div>" +
      '<div class="fz__tip"><span>' + ic("ruler") + "</span><div><b>Too far away?</b><small>Hold Fresha 2 to 5 cm above the food.</small></div></div>" +
      '<div class="fz__tip"><span>' + ic("snow") + "</span><div><b>Straight from the freezer?</b><small>Let it sit for a few minutes. Very cold food gives off almost nothing.</small></div></div></div>" +
      '<div class="fz__acts"><button type="button" class="fz__btn is-go is-wide" data-act="retry">I’ve opened it. Try again</button><button type="button" class="fz__btn is-wide is-line" data-act="bydate">' + ic("cal") + "Go by the date instead</button></div></div>";
  };

  V.impact = function () {
    var next = 10, pct = Math.min(100, (st.month / next) * 100);
    var vals = [0.4, 0.9, 0.3, 1.1, 0.7, 2.0 + st.gained, 0.5];
    var bars = vals.map(function (v, i) {
      return '<button type="button" data-day="' + i + '" aria-pressed="' + (st.day === i) + '" aria-label="' + "MTWTFSS"[i] + ", " + w(v) + '"><i style="height:calc(var(--u) * ' + Math.min(64, v / 3.6 * 64).toFixed(1) + ')"></i>' + "MTWTFSS"[i] + "</button>";
    }).join("");
    var dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    return '<div class="fz__view" data-scroll="impact"><p class="fz__hi">November</p><h1 class="fz__h1">Your impact</h1>' +
      '<div class="fz__total"><small>CO₂e saved this month</small><strong>' + w(st.month).replace(/ (kg|lb)/, "<span> $1</span>") + (st.gained ? '<span class="fz__gain">+' + w(st.gained) + " today</span>" : "") + "</strong>" +
      '<div class="fz__prog"><i data-prog style="width:' + (st.gained ? ((st.month - st.gained) / next) * 100 : pct) + '%" data-to="' + pct + '"></i></div><div class="fz__progl"><span>Monthly goal ' + w(10) + "</span><span>" + (st.month >= 10 ? "Goal reached" : w(next - st.month) + " to go") + "</span></div></div>" +
      '<div class="fz__week" role="group" aria-label="CO₂e saved each day this week">' + bars + "</div>" +
      '<p class="fz__daynote">' + dayNames[st.day] + ": " + w(vals[st.day]) + " saved</p>" +
      '<button type="button" class="fz__tree" data-go="rewards"><span class="fz__sap">' + treeArt(treeProgress()) + "</span><div><b>" + (st.ready ? "A tree is ready to plant" : "Your next tree") + "</b><small>" + w(st.lifetime) + " saved since March · a tree every " + w(TREE_EVERY) + '</small></div><span class="fz__chev">' + ic("chev") + "</span></button></div>" + tabs("impact");
  };

  // Rewards: every 10 kg of CO₂e saved grows a tree that a planting partner puts in the ground.
  V.rewards = function () {
    var p = treeProgress(), n = st.trees.length, next = nextMilestone();
    var ms = [];
    for (var i = 1; i <= Math.max(5, n + 2); i++) {
      var done = i <= n, isNext = i === n + 1, t = st.trees[i - 1];
      ms.push('<button type="button" class="fz__ms' + (done ? " is-done" : isNext ? " is-next" : "") + '" data-ms="' + i + '"><i>' + (done ? ic("check") : i) + "</i><div><b>" +
        (done ? t[0] + ", tree " + i : i === 5 ? "Tree 5 · your own grove" : "Tree " + i) + "</b><small>" +
        (done ? "Planted " + t[2] + " · " + PLACES[t[1]][0].split(",")[0] : isNext ? (st.ready ? "Ready to plant" : w(next - st.lifetime) + " to go") : "At " + w(i * TREE_EVERY) + " saved") +
        "</small></div><em>" + w(i * TREE_EVERY) + "</em></button>");
    }
    return '<div class="fz__view" data-scroll="rewards"><p class="fz__hi">' + n + " tree" + (n === 1 ? "" : "s") + ' planted</p><h1 class="fz__h1">Your forest</h1>' +
      '<div class="fz__forest"><span class="big">Saved since March</span><strong>' + w(st.lifetime) + '</strong><div class="fz__grow' + (st.ready ? " is-ready" : "") + '">' + treeArt(p) + "</div>" +
      '<div class="fz__prog"><i style="width:' + Math.round(p * 100) + '%"></i></div><div class="fz__progl"><span>Tree ' + (n + 1) + "</span><span>" + (st.ready ? "Ready" : w(next - st.lifetime) + " to go") + "</span></div>" +
      (st.ready ? '<button type="button" class="fz__plant" data-act="plant">' + ic("tree") + "Plant your tree</button>" : "") + "</div>" +
      '<div class="fz__sec"><span>Milestones</span></div><div class="fz__mile">' + ms.join("") + "</div>" +
      '<div class="fz__sec"><span>Perks</span></div><div class="fz__group">' +
      '<button type="button" class="fz__set" data-act="claim"><span style="background:#FF9F0A">' + ic("gift") + "</span><b>£5 off fresh food</b><span class=\"val\">" + (st.claimed ? "Claimed" : "Claim") + ic("chev") + "</span></button></div>" +
      '<p class="fz__daynote" style="margin-top:calc(var(--u) * 14)">Trees are planted by our planting partner. Each one appears here with where and when.</p></div>' + tabs("rewards");
  };

  V.cele = function () {
    var sparks = "";
    for (var i = 0; i < 14; i++) { var a = (i / 14) * Math.PI * 2; sparks += '<i class="fz__spark" style="left:50%;top:34%;--dx:calc(var(--u) * ' + Math.round(Math.cos(a) * 130) + ");--dy:calc(var(--u) * " + Math.round(Math.sin(a) * 120) + ')"></i>'; }
    return '<div class="fz__view is-cele is-flat"><div class="fz__cele">' + sparks + treeArt(1) +
      "<h2>You’ve grown a tree</h2><p>Your scans have saved " + w(nextMilestone() - TREE_EVERY) + " of CO₂e. We’ll plant a real one for you.</p>" +
      '<button type="button" class="fz__btn is-go" style="background:var(--lime);color:var(--deep)" data-act="plant">' + ic("pin") + "Choose where it’s planted</button>" +
      '<button type="button" class="fz__btn" style="background:rgba(255,255,255,.12);color:#fff" data-go="impact">Later</button></div></div>';
  };

  V.profile = function () {
    function tog(k, label, icon, color) { return '<button type="button" class="fz__set" data-toggle="' + k + '" role="switch" aria-checked="' + st.set[k] + '"><span style="background:' + color + '">' + ic(icon) + "</span><b>" + label + '</b><span class="fz__toggle' + (st.set[k] ? " is-on" : "") + '"></span></button>'; }
    return '<div class="fz__view" data-scroll="profile"><div style="display:flex;align-items:center;gap:calc(var(--u) * 14);margin-top:calc(var(--u) * 6)"><span class="fz__me-big">M</span><div><h1 class="fz__h1" style="font-size:calc(var(--u) * 26)">Murat</h1><p class="fz__hi">Member since March 2026 · ' + st.trees.length + " trees</p></div></div>" +
      '<div class="fz__sec"><span>Your Fresha</span></div>' +
      '<div class="fz__dev"><span class="fz__devimg' + (st.ping ? " fz__ping" : "") + '"></span><div><b style="font-weight:600;font-size:calc(var(--u) * 16)">Fresha</b><p class="fz__hi" style="margin-top:2px">Connected · 82%<span class="fz__battery"><i></i></span></p></div>' +
      '<div class="fz__devbtns"><button type="button" class="fz__btn" data-act="find">' + ic("wave") + 'Play sound</button><button type="button" class="fz__btn" data-act="calibrate">' + ic("scale") + "Calibrate</button></div></div>" +
      '<div class="fz__sec"><span>Settings</span></div><div class="fz__group">' +
      tog("remind", "Scan reminders", "bell", "#FF9F0A") + tog("haptics", "Haptics", "wave", "#5E5CE6") +
      '<div class="fz__set"><span style="background:#30B0C7">' + ic("scale") + '</span><b>Units</b><span class="fz__seg is-sm"><button type="button" data-units="kg" aria-pressed="' + !st.set.lb + '">kg</button><button type="button" data-units="lb" aria-pressed="' + st.set.lb + '">lb</button></span></div>' +
      '<button type="button" class="fz__set" data-act="place"><span style="background:#34C759">' + ic("pin") + "</span><b>Where trees are planted</b><span class=\"val\">" + PLACES[st.place][0].split(",")[0] + ic("chev") + "</span></button></div>" +
      '<div class="fz__sec"><span></span></div><div class="fz__group">' +
      '<button type="button" class="fz__set" data-act="help"><span style="background:#8E8E93">' + ic("help") + "</span><b>How Fresha reads food</b><span class=\"val\">" + ic("chev") + "</span></button>" +
      '<button type="button" class="fz__set is-danger" data-act="signout"><span style="background:#FF3B30">' + ic("out") + "</span><b>Sign out</b><span></span></button></div></div>" + tabs("profile");
  };

  V.history = function () {
    var all = st.recent.concat(st.older).map(function (r, i) { return [r, i]; });
    var map = { All: null, Safe: ["safe", "eaten"], Check: ["check"], Bin: ["bin", "binned"] };
    var list = all.filter(function (x) { return !map[st.filter] || map[st.filter].indexOf(x[0][2]) >= 0; });
    var segs = ["All", "Safe", "Check", "Bin"].map(function (s) { return '<button type="button" data-filter="' + s + '" aria-pressed="' + (st.filter === s) + '">' + s + "</button>"; }).join("");
    return '<div class="fz__view is-flat" data-scroll="history">' + nav("All scans", circ('data-go="home"', "back", "Back")) +
      '<div class="fz__seg" style="margin-top:calc(var(--u) * 16)" role="group" aria-label="Filter scans">' + segs + "</div>" +
      '<div class="fz__list" style="margin-top:calc(var(--u) * 14)">' + (list.length ? list.map(function (x) { return rowFor(x[0], x[1], "all"); }).join("") : '<p class="fz__daynote">Nothing here yet.</p>') + "</div></div>";
  };

  V.welcome = function () {
    return '<div class="fz__view is-welcome is-flat"><span class="fz__logo">F</span><h1 class="fz__h1" style="margin-top:calc(var(--u) * 20);color:#fff">Fresha</h1>' +
      '<p class="fz__why" style="color:rgba(255,255,255,.7)">Eat confidently. Waste less.</p>' +
      '<button type="button" class="fz__apple" data-act="signin">' + APPLE + "Sign in with Apple</button></div>";
  };

  function sheet() {
    if (st.sheet === null || st.sheet === undefined) return "";
    var o, f = FOOD[st.food], label = "Sheet";
    var what = f.name.toLowerCase().replace(", still sealed", "");
    var done = '<button type="button" class="fz__btn is-line is-wide" style="width:100%;margin-top:calc(var(--u) * 16)" data-act="close">Done</button>';
    var group = '<div class="fz__group" style="margin-top:calc(var(--u) * 14);background:var(--bg)">';
    if (st.sheet === "measured") {
      label = "What Fresha measured";
      o = "<h2>What Fresha measured</h2><p>Read from the air 2 to 5 cm above the food.</p><div class=\"fz__reads\">" +
        READS[st.read].map(function (x) { return '<div class="fz__read"><span>' + x[0] + '</span><b class="is-' + x[2] + '">' + x[1] + "</b></div>"; }).join("") +
        '</div><p style="margin-top:calc(var(--u) * 12)">Fresha reads spoilage, not allergens, and it can’t see every kind of bacteria. When you’re in doubt, bin it.</p>' + done;
    } else if (st.sheet === "bin") {
      label = "Bin it";
      o = "<h2>Bin the " + what + "?</h2><p>Fresha logs it, so your fridge list stays right.</p>" +
        '<div class="fz__acts"><button type="button" class="fz__btn is-line" data-act="close">Keep it</button><button type="button" class="fz__btn is-dark" data-act="binned">Bin it</button></div>';
    } else if (st.sheet === "more") {
      label = "More options";
      o = "<h2>" + f.name + "</h2><p>Scanned today at 19:42.</p>" + group +
        '<button type="button" class="fz__set" data-act="share"><span style="background:#0A84FF">' + ic("share") + "</span><b>Share result</b><span></span></button>" +
        '<button type="button" class="fz__set" data-act="report"><span style="background:#FF9F0A">' + ic("flag") + "</span><b>This reading looks wrong</b><span></span></button>" +
        '<button type="button" class="fz__set is-danger" data-act="delete"><span style="background:#FF3B30">' + ic("bin") + "</span><b>Delete scan</b><span></span></button></div>" + done;
    } else if (st.sheet === "report") {
      label = "Report a reading";
      o = "<h2>What looked wrong?</h2><p>Your report helps us tune the sensor.</p>" + group +
        ["It smelled off, Fresha said safe", "It seemed fine, Fresha said bin", "Wrong food detected"].map(function (t) { return '<button type="button" class="fz__opt" data-act="reported"><div><b>' + t + "</b></div>" + ic("chev") + "</button>"; }).join("") + "</div>" + done;
    } else if (st.sheet === "help") {
      label = "How to scan";
      o = "<h2>How Fresha reads food</h2><ol class=\"fz__steps2\"><li><i>1</i>Take the food out of its packaging, or open the lid.</li><li><i>2</i>Hold Fresha 2 to 5 cm above it, sensor head down.</li><li><i>3</i>Tap scan and keep still for two seconds.</li><li><i>4</i>Green is safe, amber needs your judgement, red means bin it.</li></ol>" + done;
    } else if (st.sheet === "place") {
      label = "Choose where it’s planted";
      o = "<h2>" + (st.ready ? "Where should we plant it?" : "Where trees are planted") + "</h2><p>Our planting partner plants it within a month and sends a photo.</p>" + group +
        PLACES.map(function (p, i) { return '<button type="button" class="fz__opt" data-place="' + i + '" aria-pressed="' + (st.place === i) + '"><div><b>' + p[0] + "</b><small>" + p[1] + '</small></div><span class="fz__radio"></span></button>'; }).join("") + "</div>" +
        (st.ready ? '<button type="button" class="fz__btn is-go" style="width:100%;margin-top:calc(var(--u) * 16)" data-act="confirm-plant">' + ic("tree") + "Plant it here</button>" : done);
    } else if (st.sheet === "claim") {
      label = "£5 off fresh food";
      o = "<h2>£5 off fresh food</h2><p>Use it on fruit, veg or fresh meat at partner shops before 31 December.</p><div class=\"fz__code\">FRESHA5</div>" +
        '<button type="button" class="fz__btn is-go" style="width:100%;margin-top:calc(var(--u) * 14)" data-act="copy">' + ic("copy") + "Copy code</button>" + done;
    } else if (st.sheet === "calibrate") {
      label = "Calibrate";
      o = "<h2>Calibrate Fresha</h2><p>Takes ten seconds. Do it once a month.</p><ol class=\"fz__steps2\"><li><i>1</i>Hold Fresha in open air, away from food.</li><li><i>2</i>Keep it still until the light turns green.</li></ol>" +
        '<button type="button" class="fz__btn is-go" style="width:100%;margin-top:calc(var(--u) * 16)" data-act="calibrated">Start calibration</button>';
    } else if (typeof st.sheet === "number") {
      var t = st.trees[st.sheet], pl = PLACES[t[1]];
      label = t[0];
      o = '<div style="display:flex;gap:calc(var(--u) * 14);align-items:center"><span class="fz__sap" style="width:calc(var(--u) * 64);height:calc(var(--u) * 64)">' + treeArt(1) + "</span><div><h2>" + t[0] + "</h2><p>Tree " + (st.sheet + 1) + " · planted " + t[2] + "</p></div></div>" +
        '<div class="fz__reads"><div class="fz__read"><span>Where</span><b>' + pl[0].split(",")[0] + '</b></div><div class="fz__read"><span>Woodland</span><b>' + pl[1].split(" · ")[0] + '</b></div><div class="fz__read"><span>Grown from</span><b>' + w((st.sheet + 1) * TREE_EVERY) + " saved</b></div></div>" +
        '<button type="button" class="fz__btn is-go" style="width:100%;margin-top:calc(var(--u) * 16)" data-act="certificate">' + ic("share") + "Share certificate</button>" + done;
    }
    return '<div class="fz__scrim is-on" data-act="close"></div><div class="fz__sheet is-on" role="dialog" aria-label="' + label + '"><div class="fz__grab"></div>' + o + "</div>";
  }
  function alertBox() {
    if (st.alert !== "signout") return "";
    return '<div class="fz__scrim is-on"></div><div class="fz__alert" role="alertdialog" aria-label="Sign out"><h2>Sign out of Fresha?</h2><p>Your scans and trees stay saved to your account.</p><div><button type="button" data-act="alert-cancel">Cancel</button><button type="button" data-act="alert-signout">Sign out</button></div></div>';
  }

  var toastT;
  function toast(msg) {
    var t = screen.querySelector(".fz__toast");
    t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("is-on"); }, 2200);
  }

  function render(anim) {
    var cur = screen.querySelector(".fz__view");
    if (cur && cur.dataset.scroll) scrolls[cur.dataset.scroll] = cur.scrollTop;
    var dark = st.view === "scan" || st.view === "cele" || st.view === "welcome";
    screen.style.background = dark ? "#050806" : "";
    var keep = screen.querySelector(".fz-l");
    screen.innerHTML = '<div class="fz__island"></div><div class="fz__bar"' + (dark ? ' style="color:#fff;background:none"' : "") + "><span>9:41</span><span>5G&nbsp;&nbsp;100%</span></div>" + V[st.view]() + sheet() + alertBox() + '<div class="fz__toast" role="status" aria-live="polite"></div>';
    if (keep) screen.appendChild(keep);
    var v = screen.querySelector(".fz__view");
    if (anim === "keep" && v) { v.style.animation = "none"; v.scrollTop = scrolls[v.dataset.scroll] || 0; }
    var prog = screen.querySelector("[data-prog]");
    if (prog && st.gained) requestAnimationFrame(function () { requestAnimationFrame(function () { prog.style.width = prog.dataset.to + "%"; }); });
  }

  function go(v) {
    clearTimeout(timer);
    if (v === "scan") { st.scanning = false; st.tries = 0; if (st.view !== "scan") st.prev = st.view; }
    st.view = v; st.sheet = null; st.alert = null; render();
  }
  function startScan() {
    st.scanning = true; st.tries += 1; render("keep");
    var food = st.food;
    timer = setTimeout(function () {
      st.scanning = false;
      var f = FOOD[food], none = f.read === "none" && st.tries < 2;
      st.read = none ? null : (f.read === "none" ? "safe" : f.read);
      st.reminder = false;
      log(food, none ? "none" : st.read);
      st.view = none ? "noread" : "result"; render();
    }, SCAN_MS);
  }
  function log(food, r) { st.recent.unshift([food, "Just now", r]); }
  function mark(r) { if (st.recent[0] && st.recent[0][0] === st.food && st.recent[0][1] === "Just now") st.recent[0][2] = r; }
  function plantTree() {
    var pl = PLACES[st.place];
    st.trees.push([pl[1].split(" · ")[1], st.place, "12 Dec 2026"]);
    st.ready = false; st.sheet = null; st.view = "rewards"; render();
    toast("Planted. Your " + ordinal(st.trees.length) + " tree goes into " + pl[0].split(",")[0] + " this month.");
  }

  screen.addEventListener("click", function (e) {
    var t = e.target.closest("button, [data-act]");
    if (!t || !screen.contains(t) || t.disabled) return;
    if (t.hasAttribute("data-go")) { go(t.getAttribute("data-go")); return; }
    if (t.hasAttribute("data-food")) { if (!st.scanning) { st.food = t.getAttribute("data-food"); render("keep"); } return; }
    if (t.hasAttribute("data-open")) {
      var parts = t.getAttribute("data-open").split(":"), all = parts[0] === "all" ? st.recent.concat(st.older) : st.recent, r = all[+parts[1]];
      st.food = r[0];
      if (r[2] === "safe" || r[2] === "check" || r[2] === "bin") { st.read = r[2]; st.view = "result"; st.reminder = false; render(); }
      else if (r[2] === "none") { st.tries = 1; st.view = "noread"; render(); }
      else toast(FOOD[r[0]].name + ": " + (r[2] === "eaten" ? "eaten, and counted on Impact" : r[2] === "binned" ? "binned and logged" : "logged without a score"));
      return;
    }
    if (t.hasAttribute("data-day")) { st.day = +t.getAttribute("data-day"); render("keep"); return; }
    if (t.hasAttribute("data-filter")) { st.filter = t.getAttribute("data-filter"); render("keep"); return; }
    if (t.hasAttribute("data-toggle")) {
      var k = t.getAttribute("data-toggle"); st.set[k] = !st.set[k]; render("keep");
      toast(k === "remind" ? (st.set.remind ? "Scan reminders on" : "Scan reminders off") : st.set.haptics ? "Haptics on" : "Haptics off"); return;
    }
    if (t.hasAttribute("data-units")) { st.set.lb = t.getAttribute("data-units") === "lb"; render("keep"); toast("Showing " + (st.set.lb ? "pounds" : "kilograms") + " everywhere"); return; }
    if (t.hasAttribute("data-place")) { st.place = +t.getAttribute("data-place"); render("keep"); return; }
    if (t.hasAttribute("data-ms")) {
      var i = +t.getAttribute("data-ms") - 1;
      if (i < st.trees.length) { st.sheet = i; render("keep"); }
      else if (i === st.trees.length && st.ready) { st.sheet = "place"; render("keep"); }
      else toast("Tree " + (i + 1) + " grows at " + w((i + 1) * TREE_EVERY) + " saved");
      return;
    }
    var a = t.getAttribute("data-act");
    switch (a) {
      case "close-scan": go(st.prev || "home"); return;
      case "torch": st.torch = !st.torch; render("keep"); return;
      case "scan-help": st.sheet = "help"; render("keep"); return;
      case "shutter": if (!st.scanning) startScan(); return;
      case "back": go("home"); return;
      case "more": case "measured": case "bin": case "help": case "claim": case "calibrate": case "place": st.sheet = a; render("keep"); return;
      case "close": st.sheet = null; render("keep"); return;
      case "share": st.sheet = null; render("keep"); toast("Result copied, ready to share"); return;
      case "report": st.sheet = "report"; render("keep"); return;
      case "reported": st.sheet = null; render("keep"); toast("Thanks. We’ll use it to tune the sensor."); return;
      case "delete": if (st.recent[0] && st.recent[0][0] === st.food && st.recent[0][1] === "Just now") st.recent.shift(); go("home"); toast("Scan deleted"); return;
      case "retry": st.recent.shift(); st.prev = "home"; st.view = "scan"; render(); startScan(); return;
      case "rescan": st.reminder = !st.reminder; render("keep"); toast(st.reminder ? "We’ll remind you to scan it again at 20:42" : "Reminder cancelled"); return;
      case "bydate": mark("dated"); go("home"); toast("Logged without a score. Go by the date on the pack."); return;
      case "binned": mark("binned"); go("home"); toast("Binned and logged. Your fridge list is up to date."); return;
      case "eat":
        var f = FOOD[st.food], gain = f.co2, before = st.lifetime;
        mark("eaten"); st.month += gain; st.gained += gain; st.lifetime += gain;
        if (Math.floor(st.lifetime / TREE_EVERY) > Math.floor(before / TREE_EVERY)) { st.ready = true; go("cele"); return; }
        go("impact"); toast("+" + (st.read === "safe" ? "20 pts · " : "") + w(gain) + " CO₂e saved"); return;
      case "plant": if (st.view === "cele") st.view = "rewards"; st.sheet = "place"; render("keep"); return;
      case "confirm-plant": plantTree(); return;
      case "certificate": st.sheet = null; render("keep"); toast("Certificate saved to Photos"); return;
      case "copy": st.claimed = true; st.sheet = null; render("keep"); toast("FRESHA5 copied"); return;
      case "find": st.ping = true; render("keep"); toast("Fresha is beeping. Follow the sound."); setTimeout(function () { st.ping = false; }, 2100); return;
      case "calibrated": st.sheet = null; render("keep"); toast("Calibrated. Readings are accurate again."); return;
      case "signout": st.alert = "signout"; render("keep"); return;
      case "alert-cancel": st.alert = null; render("keep"); return;
      case "alert-signout": st.alert = null; go("welcome"); return;
      case "signin": go("home"); toast("Welcome back, Murat"); return;
    }
  });

  // Buttons elsewhere on the page can open a given state, for example the no-reading case.
  function openState(what) {
    clearTimeout(timer); st = fresh(); scrolls = {};
    if (what === "noread") { st.food = "ham"; st.tries = 1; log("ham", "none"); st.view = "noread"; }
    if (what === "rewards") st.view = "rewards";
    render();
  }
  document.querySelectorAll("[data-fz-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      openState(b.getAttribute("data-fz-open"));
      root.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
  });

  root.querySelector("[data-reset]").addEventListener("click", function () { clearTimeout(timer); scrolls = {}; st = fresh(); render(); launch.replay(); });
  // The standalone app page (app.html) can open on a given state: app.html#noread
  var start = location.hash.slice(1);
  if (start === "noread" || start === "rewards") openState(start); else render();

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
  var launch = launcher("fz-l", {
    html: '<span class="fz-l__logo">F<i></i></span>',
    hole: ".fz-l__logo", radius: 22 / 84, intro: 900, open: 640
  });
})();
