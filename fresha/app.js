/* Fresha, interactive. A small state machine over the app's screens, drawn from the 2026 redesign.
   The scan is simulated: the food you pick decides the reading. Nothing is sent anywhere. */
(function () {
  var root = document.querySelector("[data-fz]");
  if (!root) return;
  var screen = root.querySelector(".fz__screen");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    chart: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
    scan: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M8 12h8"/>',
    gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v7h14v-7M12 8v12M12 8c-1.5-3-5-3.5-5-1.2C7 8 9.5 8 12 8zm0 0c1.5-3 5-3.5 5-1.2C17 8 14.5 8 12 8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    more: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
    leaf: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19 13 11"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><circle cx="12" cy="16.5" r="0.6" fill="currentColor"/>',
    pack: '<path d="M4 8 12 4l8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
    ruler: '<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    bin: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + "</svg>"; }

  // What each food reads as. "none" is the hard case: a sealed pack gives the sensor nothing to read.
  var FOOD = {
    chicken: { name: "Chicken breast", qty: "300 g", tint: "#F8DED7", dot: "#E58A76", read: "safe", pct: 97, co2: 1.3,
      why: "No spoilage gases detected. Best eaten within 24 hours.", tips: ["Cook to 75°C"],
      note: "Chicken has one of the highest carbon footprints of everyday meats." },
    rice: { name: "Leftover rice", qty: "250 g", tint: "#F5ECD3", dot: "#D9B45B", read: "check", pct: 48, co2: 0.5,
      why: "Some spoilage gases, but not enough to call it either way.", tips: ["Cooked 2 days ago"] },
    salad: { name: "Bagged salad", qty: "120 g", tint: "#DFF0D6", dot: "#7BB661", read: "bin", pct: 14, co2: 0.2,
      why: "High levels of spoilage gases. It’s highly likely contaminated.", tips: [] },
    ham: { name: "Ham, still sealed", qty: "200 g", tint: "#F8DDE3", dot: "#E0899B", read: "none", pct: 91, co2: 1.4,
      why: "No spoilage gases detected. Eat within 2 days of opening.", tips: ["Opened today"],
      note: "Pork has a higher footprint than chicken." }
  };
  var READS = {
    safe: [["Ammonia", "Low", "safe"], ["Sulphur gases", "Low", "safe"], ["Bacterial growth", "None found", "safe"]],
    check: [["Ammonia", "Raised", "check"], ["Sulphur gases", "Low", "safe"], ["Bacterial growth", "Possible", "check"]],
    bin: [["Ammonia", "High", "bin"], ["Sulphur gases", "High", "bin"], ["Bacterial growth", "Likely", "bin"]]
  };
  var CHIP = { safe: "Safe", check: "Check", bin: "Bin" };
  var RING = { safe: "var(--green)", check: "var(--amber)", bin: "var(--red)" };

  var st, scrolls = {}, timer = 0;
  function fresh() {
    return {
      view: "home", food: null, read: null, tries: 0, sheet: null, co2: 6.4, gained: 0, eaten: {},
      recent: [["chicken", "Today, 19:42", "safe"], ["rice", "Yesterday", "check"], ["salad", "Sun", "bin"]]
    };
  }
  st = fresh();

  var TABS = [["home", "home", "Home"], ["impact", "chart", "Impact"], ["", "", ""], ["rewards", "gift", "Rewards"], ["profile", "user", "Profile"]];
  function tabs(cur) {
    return '<nav class="fz__tabs" aria-label="Fresha">' + TABS.map(function (t) {
      if (!t[0]) return '<button type="button" class="fz__fab" data-go="pick" aria-label="Scan food">' + ic("scan") + "</button>";
      var soon = t[0] === "rewards" || t[0] === "profile";
      return '<button type="button" ' + (soon ? 'data-soon="1"' : 'data-go="' + t[0] + '"') + (cur === t[0] ? ' aria-current="page"' : "") + ">" + ic(t[1]) + "<span>" + t[2] + "</span></button>";
    }).join("") + "</nav>";
  }
  function dot(f) { return '<span class="fz__food" style="background:' + f.tint + '"><i style="background:' + f.dot + '"></i></span>'; }
  function chip(r) {
    if (r === "none") return '<span class="fz__chip is-none">No reading</span>';
    if (r === "binned") return '<span class="fz__chip is-plain">Binned</span>';
    if (r === "eaten") return '<span class="fz__chip is-safe">Eaten</span>';
    if (r === "dated") return '<span class="fz__chip is-plain">By date</span>';
    return '<span class="fz__chip is-' + r + '">' + readPct(r) + "% " + CHIP[r] + "</span>";
  }
  function readPct(r) { return r === "safe" ? 97 : r === "check" ? 48 : 14; }
  function kg(n) { return (Math.round(n * 10) / 10).toFixed(1); }

  var V = {};

  V.home = function () {
    var rows = st.recent.map(function (r, i) {
      var f = FOOD[r[0]], pct = r[2] === "safe" && r[0] === "ham" ? 91 : null;
      var c = pct ? '<span class="fz__chip is-safe">91% Safe</span>' : chip(r[2]);
      return '<button type="button" class="fz__row" data-recent="' + i + '">' + dot(f) + "<div><b>" + f.name + "</b><small>" + r[1] + "</small></div>" + c + "</button>";
    }).join("");
    return '<div class="fz__view" data-scroll="home"><p class="fz__hi">Good evening</p><div class="fz__top"><h1 class="fz__h1">Your fridge</h1><span class="fz__me">M</span></div>' +
      '<div class="fz__hero"><div class="fz__rings" aria-hidden="true"><i></i><i></i><i></i></div><h2>Not sure if it’s still good?</h2><p>Point Fresha at it for an answer in two seconds.</p>' +
      '<button type="button" class="fz__scan is-hint" data-go="pick">' + ic("scan") + "Scan food</button></div>" +
      '<div class="fz__sec"><span>Recent scans</span><button type="button" data-soon="1">See all</button></div><div class="fz__list">' + rows + "</div></div>" + tabs("home");
  };

  V.pick = function () {
    var rows = ["chicken", "rice", "salad", "ham"].map(function (k) {
      var f = FOOD[k];
      return '<button type="button" class="fz__row" data-food="' + k + '">' + dot(f) + "<div><b>" + f.name + "</b><small>" + f.qty + '</small></div><span class="fz__chev">' + ic("chev") + "</span></button>";
    }).join("");
    return '<div class="fz__view is-flat" data-scroll="pick"><div class="fz__nav"><button type="button" class="fz__circ" data-go="home" aria-label="Back">' + ic("back") + '</button><span>Scan food</span><span></span></div>' +
      '<span class="fz__device"><i></i>Fresha connected · 82%</span><p class="fz__lead">What are you scanning?</p><p class="fz__sub">So Fresha can work out the CO₂ you save by eating it.</p>' +
      '<div class="fz__list" style="margin-top:calc(var(--u) * 18)">' + rows + "</div></div>";
  };

  V.scanning = function () {
    var f = FOOD[st.food], t = reduce ? 700 : 2400;
    return '<div class="fz__view is-flat"><div class="fz__nav"><span></span><span>Scanning</span><span></span></div><div class="fz__scanning">' +
      '<div class="fz__pulse" aria-hidden="true"><i></i><i></i><i></i><b>' + ic("scan") + "</b></div>" +
      '<p class="fz__lead" style="margin-top:calc(var(--u) * 28)">Hold steady</p><p class="fz__sub">Reading the air just above your ' + f.name.toLowerCase().replace(", still sealed", "") + ". Keep Fresha 2 to 5 cm away.</p>" +
      '<div class="fz__bar2"><i style="--t:' + t + 'ms"></i></div>' +
      '<button type="button" class="fz__btn is-line" style="margin-top:calc(var(--u) * 34); width:70%" data-act="cancel">Cancel</button></div></div>';
  };

  V.result = function () {
    var f = FOOD[st.food], r = st.read, p = st.food === "ham" ? f.pct : readPct(r);
    var verdict = { safe: "Safe to eat", check: "Use your judgement", bin: "Don’t eat it" }[r];
    var chips = f.tips.concat(["Scanned 19:42"]).map(function (c) { return "<span>" + c + "</span>"; }).join("");
    var head = '<div class="fz__nav"><button type="button" class="fz__circ" data-go="home" aria-label="Back">' + ic("back") + '</button><span>Scan result</span><button type="button" class="fz__circ" data-soon="1" aria-label="More">' + ic("more") + "</button></div>";
    var card = '<div class="fz__card"><span class="fz__pill"><i style="background:' + f.tint + '"></i>' + f.name + " · " + f.qty + "</span>" +
      '<div class="fz__ring" role="img" aria-label="' + p + '% freshness"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#E6EEE8"/><circle class="arc" cx="50" cy="50" r="42" fill="none" stroke="' + RING[r] + '" stroke-linecap="round" pathLength="100" style="--p:' + p + '"/></svg><div><strong>' + p + '%</strong><small>freshness</small></div></div>' +
      '<p class="fz__verdict">' + verdict + '</p><p class="fz__why">' + f.why + '</p><div class="fz__chips">' + chips + "</div></div>";
    var mid, acts;
    if (r === "safe") {
      mid = '<div class="fz__impact"><strong>' + kg(f.co2) + " kg</strong><span>of CO₂e saved by eating it, not binning it. " + (f.note || "") + "</span></div>";
      acts = '<div class="fz__acts"><button type="button" class="fz__btn is-go" data-act="eat">I’ll eat it · +20 pts</button><button type="button" class="fz__btn" data-act="bin">Bin it</button></div>';
    } else if (r === "check") {
      mid = '<div class="fz__advice is-check">' + ic("eye") + "<div><b>Fresha won’t call this one</b>Look at it and smell it. If it’s slimy, sour or you’re still unsure, bin it.</div></div>";
      acts = '<div class="fz__acts"><button type="button" class="fz__btn is-wide is-line" data-act="rescan">Scan again in an hour</button><button type="button" class="fz__btn" data-act="eat">I’ll eat it</button><button type="button" class="fz__btn is-dark" data-act="bin">Bin it</button></div>';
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
    var again = st.tries > 1;
    return '<div class="fz__view is-flat" data-scroll="noread"><div class="fz__nav"><button type="button" class="fz__circ" data-go="home" aria-label="Back">' + ic("back") + "</button><span>Scan result</span><span></span></div>" +
      '<div class="fz__none"><span class="fz__pill"><i style="background:' + f.tint + '"></i>' + f.name + " · " + f.qty + "</span>" +
      '<div class="fz__blank" style="margin-top:calc(var(--u) * 16)" aria-hidden="true">–</div>' +
      '<p class="fz__verdict">' + (again ? "Still no reading" : "No reading yet") + '</p><p class="fz__why">' + (again ? "Fresha still can’t sense anything, so it won’t give a score. The sensor head may need a wipe." : "Fresha couldn’t sense the air above the food, so there’s no score. It won’t guess.") + "</p></div>" +
      '<div class="fz__tips">' +
      '<div class="fz__tip"><span>' + ic("pack") + "</span><div><b>Still in its packaging?</b><small>Open it, or scan a cut edge. The sensor needs the air above the food.</small></div></div>" +
      '<div class="fz__tip"><span>' + ic("ruler") + "</span><div><b>Too far away?</b><small>Hold Fresha 2 to 5 cm above the food.</small></div></div>" +
      '<div class="fz__tip"><span>' + ic("snow") + "</span><div><b>Straight from the freezer?</b><small>Let it sit for a few minutes. Very cold food gives off almost nothing.</small></div></div></div>" +
      '<div class="fz__acts"><button type="button" class="fz__btn is-go is-wide" data-act="retry">I’ve opened it. Try again</button><button type="button" class="fz__btn is-wide is-line" data-act="bydate">' + ic("cal") + "Go by the date instead</button></div></div>";
  };

  V.impact = function () {
    var next = 10, pct = Math.min(100, (st.co2 / next) * 100);
    var bars = [0.4, 0.9, 0.3, 1.1, 0.7, 2.0, 0.5].map(function (v, i) {
      var today = i === 5;
      var h = Math.min(64, (today ? v + st.gained : v) / 3.6 * 64);
      return '<span class="' + (today ? "is-today" : "") + '"><i style="height:calc(var(--u) * ' + h.toFixed(1) + ')"></i>' + "MTWTFSS"[i] + "</span>";
    }).join("");
    return '<div class="fz__view" data-scroll="impact"><p class="fz__hi">November</p><h1 class="fz__h1">Your impact</h1>' +
      '<div class="fz__total"><small>CO₂e saved this month</small><strong>' + kg(st.co2) + "<span> kg</span>" + (st.gained ? '<span class="fz__gain">+' + kg(st.gained) + " kg today</span>" : "") + "</strong>" +
      '<div class="fz__prog"><i data-prog style="width:' + (st.gained ? ((st.co2 - st.gained) / next) * 100 : pct) + '%" data-to="' + pct + '"></i></div><div class="fz__progl"><span>Next reward at 10 kg</span><span>' + kg(Math.max(0, next - st.co2)) + " kg to go</span></div></div>" +
      '<div class="fz__week" aria-label="CO₂e saved each day this week">' + bars + "</div>" +
      '<div class="fz__sec"><span>Rewards</span></div><div class="fz__list">' +
      '<div class="fz__row"><span class="fz__food" style="background:var(--safe-bg);color:var(--safe-ink)">' + ic("leaf") + "</span><div><b>Plant a tree</b><small>Unlocks at 10 kg CO₂e</small></div><span class=\"fz__chip is-safe\">" + Math.round(pct) + "%</span></div>" +
      '<button type="button" class="fz__row" data-soon="1"><span class="fz__food" style="background:var(--bg)">' + ic("gift") + "</span><div><b>£5 off fresh food</b><small>Unlocked at 5 kg CO₂e</small></div><span class=\"fz__chip is-plain\" style=\"color:var(--green-btn)\">Claim</span></button></div></div>" + tabs("impact");
  };

  function sheet() {
    if (!st.sheet) return "";
    var o;
    if (st.sheet === "measured") {
      o = "<h2>What Fresha measured</h2><p>Read from the air 2 to 5 cm above the food.</p><div class=\"fz__reads\">" +
        READS[st.read].map(function (x) { return '<div class="fz__read"><span>' + x[0] + '</span><b class="is-' + x[2] + '">' + x[1] + "</b></div>"; }).join("") +
        '</div><p style="margin-top:calc(var(--u) * 12)">Fresha reads spoilage, not allergens, and it can’t see every kind of bacteria. When you’re in doubt, bin it.</p>' +
        '<button type="button" class="fz__btn is-line is-wide" style="width:100%;margin-top:calc(var(--u) * 16)" data-act="close">Done</button>';
    } else {
      var f = FOOD[st.food];
      o = "<h2>Bin the " + f.name.toLowerCase().replace(", still sealed", "") + "?</h2><p>Fresha logs it, so your fridge list stays right.</p>" +
        '<div class="fz__acts"><button type="button" class="fz__btn is-line" data-act="close">Keep it</button><button type="button" class="fz__btn is-dark" data-act="binned">Bin it</button></div>';
    }
    return '<div class="fz__scrim is-on" data-act="close"></div><div class="fz__sheet is-on" role="dialog" aria-label="' + (st.sheet === "measured" ? "What Fresha measured" : "Bin it") + '"><div class="fz__grab"></div>' + o + "</div>";
  }

  var toastT;
  function toast(msg) {
    var t = screen.querySelector(".fz__toast");
    t.textContent = msg; t.classList.add("is-on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("is-on"); }, 2000);
  }

  function render(anim) {
    var cur = screen.querySelector(".fz__view");
    if (cur && cur.dataset.scroll) scrolls[cur.dataset.scroll] = cur.scrollTop;
    screen.innerHTML = '<div class="fz__island"></div><div class="fz__bar"><span>9:41</span><span>5G&nbsp;&nbsp;100%</span></div>' + V[st.view]() + sheet() + '<div class="fz__toast" role="status" aria-live="polite"></div>';
    var v = screen.querySelector(".fz__view");
    if (anim === "keep" && v) { v.style.animation = "none"; v.scrollTop = scrolls[v.dataset.scroll] || 0; }
    var prog = screen.querySelector("[data-prog]");
    if (prog && st.gained) requestAnimationFrame(function () { requestAnimationFrame(function () { prog.style.width = prog.dataset.to + "%"; }); });
  }

  function go(v) { clearTimeout(timer); st.view = v; st.sheet = null; render(); }
  function scan(food) {
    st.food = food; st.tries += 1; go("scanning");
    timer = setTimeout(function () {
      var f = FOOD[food];
      var none = f.read === "none" && st.tries < 2;
      st.read = none ? null : (f.read === "none" ? "safe" : f.read);
      log(food, none ? "none" : st.read);
      go(none ? "noread" : "result");
    }, reduce ? 700 : 2400);
  }
  function log(food, r) { st.recent.unshift([food, "Just now", r]); if (st.recent.length > 5) st.recent.pop(); }
  function mark(r) { if (st.recent[0] && st.recent[0][0] === st.food) st.recent[0][2] = r; }

  screen.addEventListener("click", function (e) {
    var t = e.target.closest("button, [data-act]");
    if (!t || !screen.contains(t)) return;
    if (t.hasAttribute("data-soon")) { toast("That isn’t in this prototype yet"); return; }
    if (t.hasAttribute("data-go")) { if (t.getAttribute("data-go") === "pick") st.tries = 0; go(t.getAttribute("data-go")); return; }
    if (t.hasAttribute("data-food")) { st.tries = 0; scan(t.getAttribute("data-food")); return; }
    if (t.hasAttribute("data-recent")) {
      var r = st.recent[+t.getAttribute("data-recent")];
      if (r[2] === "safe" || r[2] === "check" || r[2] === "bin") { st.food = r[0]; st.read = r[2]; go("result"); }
      else if (r[2] === "none") { st.food = r[0]; st.tries = 1; go("noread"); }
      else toast(r[2] === "eaten" ? "Eaten, and counted on Impact" : r[2] === "binned" ? "Binned and logged" : "Logged without a score");
      return;
    }
    var a = t.getAttribute("data-act");
    if (a === "cancel") { go("home"); return; }
    if (a === "measured" || a === "bin") { st.sheet = a; render("keep"); return; }
    if (a === "close") { st.sheet = null; render("keep"); return; }
    if (a === "retry") { st.recent.shift(); scan(st.food); return; }
    if (a === "rescan") { toast("We’ll remind you to scan it again at 20:42"); return; }
    if (a === "bydate") { mark("dated"); go("home"); toast("Logged without a score. Go by the date on the pack."); return; }
    if (a === "binned") { mark("binned"); go("home"); toast("Binned and logged. Your fridge list is up to date."); return; }
    if (a === "eat") {
      var f = FOOD[st.food], gain = f.co2;
      mark("eaten"); st.co2 += gain; st.gained += gain; go("impact");
      toast("+" + (st.read === "safe" ? "20 pts · " : "") + kg(gain) + " kg CO₂e saved");
      return;
    }
  });

  // Buttons elsewhere on the page can open a given state, for example the no-reading case.
  document.querySelectorAll("[data-fz-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      st = fresh(); scrolls = {};
      if (b.getAttribute("data-fz-open") === "noread") { st.food = "ham"; st.tries = 1; log("ham", "none"); st.view = "noread"; }
      render();
      root.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
  });

  root.querySelector("[data-reset]").addEventListener("click", function () { clearTimeout(timer); scrolls = {}; st = fresh(); render(); });
  render();
})();
