// ==UserScript==
// @name         Syndicate Family Panel
// @namespace    syndicate-tools-member
// @version      2.65.3
// @description  Your own panel beside Mafia Reborn: best missions, gang war, timers, what you gained today, your activity points and your damage.
// @match        https://mafiareborn.com/*
// @grant        none
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/albidzn/syndicate-tools/main/syndicate-family-panel.user.js
// @downloadURL  https://raw.githubusercontent.com/albidzn/syndicate-tools/main/syndicate-family-panel.user.js
// ==/UserScript==

(function () {
  var s = document.createElement("script");
  s.textContent = "(" + reporter.toString() + ")();";
  document.documentElement.appendChild(s);
  s.remove();
})();

function reporter() {
  "use strict";
  if (window.__synActivity) { return; }
  window.__synActivity = true;
  var VERSION = "2.65.3";
  var MEMBER = true;
  var KEY = ("syn-member");
  var ID = "syn-activity-panel";
  var PAGE = "/game/family";
  var FULL = 100; // 100 activity points in a day earn the full family bonus (members can go past it)
  var GRACE = 5 * 60 * 1000; // numbers fetched in the first minutes after the reset may not have rolled over yet

  var ACCT = null, ACCT_NAME = "";
  var SHARED = { volume: 1, min: 1, pos: 1, fx: 1, fxVol: 1, acctSplit: 1, xmasSnow: 1, xmasCard: 1, policeOpen: 1, policeHide: 1 };
  function perAcct(k) { return (!SHARED[k]); }
  function readKey(k) { try { var v = JSON.parse(localStorage.getItem(k) || "{}"); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } }
  function writeKey(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  // Other stores that belong to one account: [old key, key for this account].
  function acctKeys(id) { return [["syn-today", "syn-today@" + id], ["syn-mission", "syn-mission@" + id]].concat(([[KEY + "-old", KEY + "-old@" + id]])); }
  function acctCheck() {
    if (!client) { return; }
    var q = client.getQueryCache().find({ queryKey: ["getMe"] }), d = q && q.state.data, u = d && (d.id != null ? d : d.user);
    if (!u || u.id == null) { return; }
    var id = String(u.id);
    ACCT_NAME = u.name || u.login || ACCT_NAME;
    if (ACCT === id) { return; }
    // Another account logged in without a page load: start clean, so nothing from the last one stays in memory.
    if (ACCT) { ACCT = null; location.reload(); return; }
    ACCT = id;
    var base = readKey(KEY);
    if (base.acctSplit) { return; }
    var mine = {}, moved = false;
    Object.keys(base).forEach(function (k) { if (perAcct(k)) { mine[k] = base[k]; delete base[k]; moved = true; } });
    if (moved && !localStorage.getItem(KEY + "@" + id)) { writeKey(KEY + "@" + id, mine); }
    acctKeys(id).forEach(function (p) {
      try {
        var v = localStorage.getItem(p[0]);
        if (v == null) { return; }
        var o = null; try { o = JSON.parse(v); } catch (e) {}
        // Today knows whose it was: it goes to that account.
        var to = p[0] === "syn-today" && o && o.id != null ? "syn-today@" + o.id : p[1];
        if (localStorage.getItem(to) == null) { localStorage.setItem(to, v); }
        localStorage.removeItem(p[0]);
      } catch (e) {}
    });
    base.acctSplit = true;
    writeKey(KEY, base);
  }
  function acctKey(k) { acctCheck(); return ACCT ? k + "@" + ACCT : null; }
  function load() {
    acctCheck();
    var s = readKey(KEY);
    Object.keys(s).forEach(function (k) { if (perAcct(k)) { delete s[k]; } });
    if (ACCT) { var a = readKey(KEY + "@" + ACCT); Object.keys(a).forEach(function (k) { if (perAcct(k)) { s[k] = a[k]; } }); }
    return s;
  }
  function save(s) {
    acctCheck();
    var base = readKey(KEY), mine = {};
    Object.keys(base).forEach(function (k) { if (!perAcct(k) || ACCT) { delete base[k]; } }); // before the account is known, old per-account data stays
    Object.keys(s).forEach(function (k) { if (perAcct(k)) { mine[k] = s[k]; } else { base[k] = s[k]; } });
    if (ACCT) { base.acctSplit = true; }
    writeKey(KEY, base);
    if (ACCT) { writeKey(KEY + "@" + ACCT, mine); }
  }
  // 2.35.0: the game bans automation, so the features that acted in the game by themselves were removed, and their saved switches with them.
  

  // Game volume, per PC (s.volume, 0–100). The game plays every sound through Web Audio and connects each one to the
  // context's speakers, so those connections are sent through one gain node per context instead. Works on every game page.
  // The slider is squared into the gain because hearing is logarithmic: 50% on the slider is a quarter of the sound, 10% is 1%.
  var volume = volumeOf(load()), volGains = [];
  function volumeOf(s) { return typeof s.volume === "number" && s.volume >= 0 && s.volume <= 100 ? s.volume : 100; }
  function volGain(v) { return (v / 100) * (v / 100); }
  function setVolume(v) {
    volume = v;
    volGains.forEach(function (g) { g.gain.value = volGain(v); });
  }
  (function () {
    if (!window.AudioNode || !window.AudioDestinationNode) { return; }
    var connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest) {
      if (dest instanceof AudioDestinationNode && !dest.context.__synOwn) { // the panel's own sounds have their own slider
        var ctx = dest.context, g = ctx.__synVolume;
        if (!g) {
          g = ctx.__synVolume = ctx.createGain();
          g.gain.value = volGain(volume);
          connect.call(g, dest);
          volGains.push(g);
        }
        if (this !== g) { arguments[0] = g; }
      }
      return connect.apply(this, arguments);
    };
    // Other game tabs pick up a change made in the panel.
    window.addEventListener("storage", function (e) { if (e.key === KEY) { setVolume(volumeOf(load())); } });
  })();

  // The game resets activity at 00:00 UTC, so "yesterday" is the UTC day before today.
  function dayStart(t) { var d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
  function dayKey(t) { return new Date(t).toISOString().slice(0, 10); }
  function clock(t) { return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }

  // Family data comes from the game's own data cache (queries ["family", id]), found through React's internals.
  var client = null, diag = "";
  function fiberOf(el) {
    var ks = Object.keys(el);
    for (var i = 0; i < ks.length; i++) { if (ks[i].indexOf("__reactFiber$") === 0) { return el[ks[i]]; } }
    return null;
  }
  function findClient() {
    var els = [document.body].concat(Array.prototype.slice.call(document.querySelectorAll("body *")));
    var start = null;
    for (var i = 0; i < els.length && !start; i++) { if (els[i].id !== ID) { start = fiberOf(els[i]); } }
    if (!start) { return; }
    while (start.return) { start = start.return; }
    var stack = [start], n = 0;
    while (stack.length && n < 300000) {
      var f = stack.pop(); n++;
      var p = f.memoizedProps;
      if (p && p.client && typeof p.client.getQueryCache === "function") { client = p.client; return; }
      if (f.sibling) { stack.push(f.sibling); }
      if (f.child) { stack.push(f.child); }
    }
  }
  // Links inside the panel open through the game's own router (it registers itself as __TSR_ROUTER__), like the game's
  // links do, so the page doesn't reload and bookmarklets such as the Mission Reader keep running. Plain navigation if it's missing.
  // A query string goes to the router as a search object, numbers as numbers (the game's family page wants familyId as one).
  function gameNavigate(href) {
    var r = window.__TSR_ROUTER__;
    if (r && typeof r.navigate === "function") {
      try {
        var q = href.indexOf("?"), opts = { to: q < 0 ? href : href.slice(0, q) };
        if (q >= 0) {
          opts.search = {};
          new URLSearchParams(href.slice(q + 1)).forEach(function (v, k) { opts.search[k] = /^\d+$/.test(v) ? +v : v; });
        }
        var p = r.navigate(opts); if (p && p.catch) { p.catch(function () { location.href = href; }); } return; } catch (e) {}
    }
    location.href = href;
  }
  function readFamily() {
    if (!client) { findClient(); }
    if (!client) { diag = "The game's data can't be reached."; return null; }
    var best = null, seen = [];
    client.getQueryCache().findAll({ queryKey: ["family"] }).forEach(function (q) {
      var d = q.state.data, fam = d && (Array.isArray(d.members) ? d : d.family);
      seen.push(JSON.stringify(q.queryKey) + " → " + (d && typeof d === "object" ? Object.keys(d).slice(0, 8).join(",") : String(d)));
      if (!fam || !Array.isArray(fam.members)) { return; }
      var key = q.queryKey[1];
      if (key && typeof key === "object" && key.familyId != null && !fam.private) { return; }
      if (!fam.members.some(function (m) { return m && ("yesterday" in m || "today" in m); })) { return; }
      if (!best || q.state.dataUpdatedAt > best.at) { best = { fam: fam, at: q.state.dataUpdatedAt, query: q }; }
    });
    // Shown under "Waiting…" so a screenshot tells what the game's data looks like.
    diag = best ? "" : seen.length ? "No member activity in: " + seen.join(" | ") : "No family data in the game's cache yet.";
    return best;
  }
  function members(fam) {
    var st = staysNow(), td = dayKey(Date.now()), yd = dayKey(Date.now() - DAY);
    return fam.members.map(function (m) {
      var o = {
        id: String(m.userId != null ? m.userId : m.name), name: String(m.name || "?"), level: +m.level || 0,
        yesterday: +m.yesterday || 0, today: +m.today || 0, gold: +m.donatedGold || 0, online: !!m.online, rank: m.rank || "",
        joinedAt: m.joinedAt ? +new Date(m.joinedAt) || 0 : 0, spec: m.spec || "", pos: +m.position || 0 // pos = place in the game's player ranking (honor), 1 = best
      };
      // A member who left and came back within REJOIN_DAYS: the game restarts their join date and activity counters, so their
      // first join counts (their history stays visible) and the points from before they left are added back (see trackStays).
      o.gameJoinedAt = o.joinedAt; o.gameToday = o.today; o.gameYesterday = o.yesterday;
      var r = st[o.id];
      if (r && r.back && r.back === o.joinedAt) {
        o.backAt = r.back; o.goneAt = r.gone || r.back;
        if (r.first < o.joinedAt) { o.joinedAt = r.first; }
        var b = r.reset && r.before;
        if (b && b.day === td) { o.today += b.today; o.yesterday += b.yesterday; }
        else if (b && b.day === yd) { o.yesterday += b.today; }
      }
      return o;
    });
  }
  // Each member's stay in the family, kept for good (a few bytes each), also after they leave:
  // s.stays = {id: {first: first join, seen: last seen in the family, ap: {day, today, yesterday} as last seen,
  //   back: the game's join time when they came back, gone: when they were last seen before that, before: ap from before leaving,
  //   reset: true when the game had restarted their activity counters}}.
  var REJOIN_DAYS = 14, staysCache = null;
  function staysNow() { if (!staysCache) { staysCache = load().stays || {}; } return staysCache; }
  function trackStays(fam, at) {
    var s = load(), st = s.stays || {}, changed = !s.stays, td = dayKey(at);
    (fam.members || []).forEach(function (raw) {
      var id = String(raw.userId != null ? raw.userId : raw.name), j = raw.joinedAt ? +new Date(raw.joinedAt) || 0 : 0;
      var ap = { day: td, today: +raw.today || 0, yesterday: +raw.yesterday || 0 }, r = st[id];
      if (!r) { r = st[id] = firstStay(s, id, j, at); changed = true; }
      else if (j && j > r.first + 60000 && j !== r.back && j > r.seen - 60000) {
        // The game's join time moved past when we last saw them: they left and came back.
        if (j - r.seen <= REJOIN_DAYS * DAY) {
          var b = r.ap || null;
          r.back = j; r.gone = r.seen; r.before = b;
          r.reset = !!b && (b.day === td ? ap.today < b.today || ap.yesterday < b.yesterday : b.day === dayKey(at - DAY) ? ap.yesterday < b.today : false);
        } else { r = st[id] = { first: j, seen: at }; } // gone too long: a fresh start
        changed = true;
      }
      if (at - r.seen > 5 * 60000 || !r.ap || r.ap.day !== td || r.ap.today !== ap.today) { r.seen = Math.max(r.seen, at); r.ap = ap; changed = true; }
    });
    if (changed) { s.stays = st; save(s); staysCache = st; }
  }
  // A member seen for the first time by this tracking: when the saved history already has them on days shortly before the game's
  // join time, they came back after a short absence, and the stay counts from the first day of that earlier run.
  // Days without saved history are skipped; a saved day without them ends the run. The day right before the join day counts
  // only with points, since someone who joined just after the reset is saved under it too (with 0).
  function firstStay(s, id, j, at) {
    var r = { first: j || at, seen: at }, hist = s.hist || {}, found = 0;
    if (!j) { return r; }
    for (var day = dayStart(j) - DAY; j - day <= 70 * DAY; day -= DAY) {
      var h = hist[dayKey(day)], e = h && h[id];
      if (!h) { if (!found && j - day > REJOIN_DAYS * DAY) { break; } continue; }
      if (e && (+e.ap > 0 || day < dayStart(j) - DAY)) { found = day; continue; }
      if (found || j - day > REJOIN_DAYS * DAY) { break; }
    }
    if (found) { r.first = found; r.back = j; r.gone = j; }
    return r;
  }

  function md(s) { return String(s).replace(/([\\*_~`|>#])/g, "\\$1"); }

  // Levels gained today: compared with the levels last seen before the reset (or, failing that, the first ones seen after it).
  // Stored as { day: {key, levels: {id: level}, from}, seen: {at, levels} }.
  function trackDay(list, at) {
    var mid = dayStart(Date.now()), today = dayKey(mid), s = load(), cur = {}, changed = false;
    if (at < mid) { return; } // still yesterday's numbers in the cache
    list.forEach(function (m) { cur[m.id] = m.level; });
    if (!s.day || s.day.key !== today) {
      var prev = s.seen && s.seen.at < mid && s.seen.at >= mid - 864e5 ? s.seen : null;
      s.day = { key: today, levels: prev ? prev.levels : cur, from: prev ? prev.at : at };
      changed = true;
    }
    list.forEach(function (m) { if (!(m.id in s.day.levels)) { s.day.levels[m.id] = m.level; changed = true; } });
    if (!s.seen || s.seen.at !== at) { s.seen = { at: at, levels: cur }; changed = true; }
    if (changed) { save(s); }
  }

  var DAY = 864e5, HOUR = 3600000, HIST_DAYS = 70;
  function recordHistory() {
    var mid = dayStart(Date.now());
    if (!last || last.at < mid + GRACE) { return; }
    var s = load(), day = dayKey(mid - 1), had = s.hist && s.hist[day], rec = {};
    members(last.fam).forEach(function (m) {
      var was = had && had[m.id];
      // Someone who came back since that day started: the game restarted their counter, so the points saved before stay if higher.
      var ap = m.backAt && m.backAt >= mid - DAY && was ? Math.max(+was.ap || 0, m.yesterday) : m.yesterday;
      rec[m.id] = { n: m.name, ap: ap, lv: was ? was.lv : m.level, g: was ? was.g : m.gold };
    });
    if (had && JSON.stringify(had) === JSON.stringify(rec)) { return; }
    s.hist = s.hist || {};
    s.hist[day] = rec;
    var oldest = dayKey(mid - HIST_DAYS * DAY);
    Object.keys(s.hist).forEach(function (k) { if (k < oldest) { delete s.hist[k]; } });
    ensureRecords(s);
    addRecordDay(s, day, rec, mid);
    save(s);
  }

  function ensureRecords(s) {
    if (s.records) { return s.records; }
    s.records = { best: {}, fam: null, streak: null, wars: { won: 0, lost: 0 }, mvps: {} };
    var h = s.hist || {};
    Object.keys(h).sort().forEach(function (k) { addRecordDay(s, k, h[k], null); }); // backfill from the history saved so far
    return s.records;
  }
  function addRecordDay(s, day, rec, upTo) {
    var r = s.records, total = 0;
    r.best = r.best || {};
    Object.keys(rec).forEach(function (id) {
      total += rec[id].ap;
      var b = r.best[id];
      if (rec[id].ap > 0 && (!b || rec[id].ap > b.ap || b.day === day)) { r.best[id] = { name: rec[id].n, ap: rec[id].ap, day: day }; }
    });
    if (!r.fam || total > r.fam.ap) { r.fam = { ap: total, day: day }; }
    if (upTo) {
      Object.keys(rec).forEach(function (id) {
        var n = fullStreak(s, id, upTo);
        if (n && (!r.streak || n > r.streak.n)) { r.streak = { id: id, name: rec[id].n, n: n }; }
      });
    }
  }
  var GAME_RESET = "2026-11-27", OLD_BASE = KEY + "-old";
  function oldKey() { return (acctKey(OLD_BASE)); }
  function newSeason() {
    if (!last || !last.fam || last.fam.id == null) { return; }
    var s = load(), id = String(last.fam.id), h = s.hist || {};
    if (s.famId === id) { return; }
    var gone = Object.keys(h).filter(function (k) { return s.famId || k < GAME_RESET; });
    if (gone.length || s.famId) {
      var old = { until: dayKey(Date.now()), famId: s.famId || null, hist: {}, records: s.records || null };
      gone.forEach(function (k) { old.hist[k] = h[k]; delete h[k]; });
      try { if (oldKey()) localStorage.setItem(oldKey(), JSON.stringify(old)); } catch (e) {}
      s.hist = h;
      ["records", "recordSaid", "rankSeen", "overTier", "overSaid", "memHonor", "memHonorAt"].forEach(function (k) { delete s[k]; });
      ensureRecords(s);
      boardNext = 0;
    }
    s.famId = id;
    save(s);
  }
  function shortDay(t) { return new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }); }


  function who(s, m, users) {
    var uid = s.links && s.links[m.id];
    if (uid && users.indexOf(uid) < 0) { users.push(uid); }
    return uid ? "<@" + uid + "> (**" + md(m.name) + "**)" : "**" + md(m.name) + "**";
  }


  var fails = {};


  function fullStreak(s, id, upTo) {
    var n = 0;
    for (var t = upTo - DAY; ; t -= DAY) {
      var r = s.hist && s.hist[dayKey(t)];
      if (!r || !r[id] || r[id].ap < FULL) { return n; }
      n++;
    }
  }

  // Time to the next family level. The game doesn't say what family XP comes from, so it's measured: s.famXp keeps the family's XP
  // every half hour for a week, and the pace is the change since the oldest of those. Until there are 6 hours of that, the average
  // AP per day from the history stands in, assuming 1 AP is 1 XP, and is marked as a rough estimate.
  var FAM_XP_EVERY = 30 * 60000, FAM_XP_KEEP = 7 * 864e5, FAM_XP_MIN = 6 * 36e5;
  function trackFamXp() {
    var fam = last && last.fam;
    if (!fam || typeof fam.xp !== "number") { return; }
    var s = load(), log = s.famXp || [], now = Date.now(), end = log[log.length - 1];
    if (end && now - end.t < FAM_XP_EVERY) { return; }
    s.famXp = log.filter(function (x) { return now - x.t <= FAM_XP_KEEP; }).concat([{ t: now, xp: fam.xp }]);
    save(s);
  }
  function famEta(s, fam) {
    if (typeof fam.xp !== "number" || fam.nextLevelXp == null) { return null; }
    var left = fam.nextLevelXp - fam.xp, now = Date.now(), first = (s.famXp || []).filter(function (x) { return now - x.t <= FAM_XP_KEEP; })[0];
    if (left <= 0) { return null; }
    if (first && now - first.t >= FAM_XP_MIN && fam.xp > first.xp) {
      var rate = (fam.xp - first.xp) / (now - first.t);
      return { left: left, ms: left / rate, perDay: rate * 864e5, how: now - first.t >= 864e5 ? "measured" : "early", since: first.t };
    }
    // Finished days only: today isn't over.
    var h = s.hist || {}, mid = Math.floor(now / 864e5) * 864e5, totals = [];
    for (var i = 1; i <= 7; i++) {
      var r = h[new Date(mid - i * 864e5).toISOString().slice(0, 10)];
      if (r) { totals.push(Object.keys(r).reduce(function (a, id) { return a + (r[id].ap || 0); }, 0)); }
    }
    if (!totals.length) { return null; }
    var avg = totals.reduce(function (a, v) { return a + v; }, 0) / totals.length;
    return avg > 0 ? { left: left, ms: left / avg * 864e5, perDay: avg, how: "rough", days: totals.length } : null;
  }
  function famEtaHtml(s, fam) {
    if (typeof fam.level !== "number") { return ""; }
    if (fam.nextLevelXp == null) { return "<div class='lvline'>🏰 Family level <b>" + fam.level + "</b> · max level</div>"; }
    var eta = famEta(s, fam), to = fam.level + 1;
    if (!eta) { return "<div class='lvline' title='Starts showing a time after a day of history, or 6 hours of watching the family XP.'>🏰 Level <b>" + fam.level + "</b> → " + to + (typeof fam.xp === "number" ? " · <b>" + Math.max(0, fam.nextLevelXp - fam.xp).toLocaleString("en-US") + "</b> XP to go" : "") + "</div>"; }
    var tip = eta.how === "rough" ? "Rough: assumes 1 AP is 1 XP, from an average of " + Math.round(eta.perDay).toLocaleString("en-US") + " AP a day over the last " + eta.days + " day" + (eta.days === 1 ? "" : "s") + ". It switches to the real XP gain after 6 hours of watching it."
      : "The family gained about " + Math.round(eta.perDay).toLocaleString("en-US") + " XP a day since " + new Date(eta.since).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" }) + (eta.how === "early" ? ". Under a day of data so far, so this still swings with the time of day." : ".");
    return "<div class='lvline' title='" + esc(tip) + "'>🏰 Level <b>" + fam.level + "</b> → " + to + " · <b>" + eta.left.toLocaleString("en-US") + "</b> XP to go · about <b>" + leftText(eta.ms) + "</b>" + (eta.how === "measured" ? "" : " <span class='idle'>(rough)</span>") + "</div>";
  }






  var boardNext = 0;

  var last = null, note = "", closed = false, showVol = false;
  var box = null, lastKey = "", lastPath = location.pathname;
  // Personal (missions) or Family. Arriving on the Godfather bar opens Personal, arriving on the Family tab opens Family.
  var BAR = "/game/godfather", DUELS = "/game/duel", GANGWAR = "/game/gangwar", startPath = location.pathname.replace(/\/+$/, "");
  var area = startPath === BAR || startPath === DUELS ? "personal" : "family", personalTab = startPath === DUELS ? "duels" : "missions";
  if (startPath === GANGWAR) { area = "personal"; personalTab = "gang"; }
   area = "personal"; if (personalTab === "damage") { personalTab = "duels"; } 


  var REMIND = 15 * 60 * 1000;
  function nameOf(x) { return typeof x === "string" ? x : x && x.name || "?"; }
  function startOf(w) { return new Date(w.startsAt).getTime(); }
  function warsOf(fam) { return fam.private && Array.isArray(fam.private.wars) ? fam.private.wars : []; }
  function warSide(fam, w) {
    var attack = w.attackerId === fam.id;
    return { attack: attack, foe: md(nameOf(attack ? w.defender : w.attacker)), t: Math.round(startOf(w) / 1000) };
  }

  var WINDOW = 10, PAGE_SIZE = 8, SCAN_GAP = 700, LEARN_MIN = 10;
  function summary(fam) {
    var lv = (fam.members || []).map(function (m) { return +m.level || 0; }).sort(function (a, b) { return b - a; });
    var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
    return {
      members: lv.length, avg: lv.length ? Math.round(sum(lv) / lv.length) : 0, top5: lv.length ? Math.round(sum(lv.slice(0, 5)) / Math.min(5, lv.length)) : 0,
      strength: Math.round(sum(lv.map(function (l) { return l * l; })) / 100)
    };
  }
  // Colour and word for a strength ratio, or for the learned win chance once there is one (c = percent or null).
  function rating(ratio, c) {
    if (c != null) { return c >= 65 ? ["🟢", "favorable"] : c >= 40 ? ["🟡", "close"] : ["🔴", "risky"]; }
    return ratio >= 1.3 ? ["🟢", "favorable"] : ratio >= 0.8 ? ["🟡", "close"] : ["🔴", "risky"];
  }
  // Once LEARN_MIN of our wars are logged (strength ratio + result), fit a logistic curve to them and give a percentage.
  function fitChance(log) {
    var best = null;
    for (var k = 0.5; k <= 4; k += 0.25) { // a gentle curve: a dozen wars can't prove certainty
      for (var b = -1.5; b <= 1.5; b += 0.25) {
        var ll = 0;
        log.forEach(function (e) { var p = 1 / (1 + Math.exp(-(k * Math.log(e.r) + b))); p = Math.min(0.99, Math.max(0.01, p)); ll += Math.log(e.won ? p : 1 - p); });
        if (!best || ll > best.ll) { best = { k: k, b: b, ll: ll }; }
      }
    }
    return best;
  }
  // Until LEARN_MIN wars are logged, a rough guess from a standard curve (1.3× ≈ 63%, 2× ≈ 80%); after that, learned from our wars.
  var GUESS_K = 2;
  // The wars it learns from: ours on this server once LEARN_MIN are logged, until then the old server's too ("old-" ids, see newIds).
  function warLessons(s) {
    var log = s.warLog || [], fresh = log.filter(function (e) { return String(e.id).indexOf("old-") !== 0; });
    return fresh.length >= LEARN_MIN ? fresh : log;
  }
  function learned(s) { return warLessons(s).length >= LEARN_MIN; }
  function lessonsNote(s) {
    var l = warLessons(s), old = l.filter(function (e) { return String(e.id).indexOf("old-") === 0; }).length;
    return l.length + " of our wars" + (old ? " (" + (old === l.length ? "all" : old) + " on the old server; this server's own wars take over once " + LEARN_MIN + " are fought here, " + (l.length - old) + " so far)" : "");
  }
  function chance(s, ratio) {
    var f = learned(s) ? fitChance(warLessons(s)) : { k: GUESS_K, b: 0 };
    return Math.min(95, Math.max(5, Math.round(100 / (1 + Math.exp(-(f.k * Math.log(ratio) + f.b)))))); // never claim a sure thing
  }

  // Loading other families and war replays goes through the game's own queries (the options factories exported by its
  // family-*.js module, found by their source), so the requests are exactly what the game sends when you click around.
  // famQueries = {family: (params) => options, war: (warId) => options, account: (familyId) => options (treasury ledger)}
  var famQueries = null, famQueriesLoading = null, famUrls = [];
  function familyQueries() {
    if (famQueries && famQueries.family && famQueries.war && famQueries.account) { return Promise.resolve(famQueries); }
    if (famQueriesLoading) { return famQueriesLoading; }
    var urls = famUrls.slice(), found = { family: null, war: null, account: null }, idx = gameIndex();
    if (idx) { urls.unshift(idx); }
    performance.getEntriesByType("resource").forEach(function (e) { if (/\/assets\/family-[\w-]+\.js(\?|$)/.test(e.name) && urls.indexOf(e.name) < 0) { urls.push(e.name); } });
    famQueriesLoading = urls.reduce(function (p, u) {
      return p.then(function () {
        return gameModule(u).then(function (mod) {
          Object.keys(mod).forEach(function (k) {
            var f = mod[k], src = typeof f === "function" ? String(f) : "";
            if (src.length > 600) { return; } // a whole page, not a query builder
            if (!found.family && /view:`home`/.test(src) && /queryKey/.test(src) && /queryFn/.test(src)) { found.family = f; }
            if (!found.war && /familyWar\(/.test(src) && /warId/.test(src)) { found.war = f; }
            if (!found.account && /familyAccount\(/.test(src) && /familyId/.test(src)) { found.account = f; }
          });
        }, function () {});
      });
    }, Promise.resolve()).then(function () { famQueries = found; famQueriesLoading = null; return found; });
    return famQueriesLoading;
  }
  function familyOptions() { return familyQueries().then(function (q) { return q.family; }); }
  // A finished war's replay: {replay: {attackers, defenders, events, initialHealth, foughtAt}, winnerId, familyId, reward}.
  function warDetail(id) {
    return familyQueries().then(function (q) {
      if (!q.war || !client) { throw new Error("open the Family tab once, then try again"); }
      return client.fetchQuery(Object.assign({}, q.war(id), { staleTime: 0 }));
    });
  }
  function gameFetch(params) {
    return familyOptions().then(function (fo) {
      if (!fo || !client) { throw new Error("open the Family tab once, then try again"); }
      return client.fetchQuery(Object.assign({}, fo(params), { staleTime: 10 * 60 * 1000 }));
    });
  }
  function familyById(id) { return gameFetch({ view: "home", familyId: id, search: "", page: 0 }).then(function (d) { return d && (d.family || d); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // Scan: the ranking pages around our rank (±10), then each family in that window, one request at a time.
  // Saved as s.scan = {at, own, us, list: [{id, name, rank, level, honor, members, attacked, attacking, sum}]}.
  var scanning = null;
  function runScan() {
    if (scanning && scanning.running || !last) { return; }
    scanning = { running: true, step: "Loading the ranking…" }; redraw();
    var ownId = last.fam.id, rows = [], own;
    gameFetch({ view: "ranking", search: "", page: 0 }).then(function (first) {
      own = first && first.ownFamilyRank;
      if (!own) { throw new Error("the ranking didn't say where our family is"); }
      var lo = Math.max(1, own - WINDOW), hi = own + WINDOW, pages = [];
      for (var p = Math.floor((lo - 1) / PAGE_SIZE); p <= Math.floor((hi - 1) / PAGE_SIZE); p++) { pages.push(p); }
      return pages.reduce(function (chain, p) {
        return chain.then(function () { return p === 0 ? first : wait(SCAN_GAP).then(function () { return gameFetch({ view: "ranking", search: "", page: p }); }); })
          .then(function (d) {
            (d && d.families || []).forEach(function (f, j) {
              var rank = f.rank || p * PAGE_SIZE + j + 1;
              if (rank >= lo && rank <= hi && f.id !== ownId) { rows.push({ f: f, rank: rank }); }
            });
          });
      }, Promise.resolve());
    }).then(function () {
      rows.sort(function (a, b) { return a.rank - b.rank; });
      return rows.reduce(function (chain, r, i) {
        return chain.then(function () {
          scanning.step = "Checking " + (i + 1) + " of " + rows.length + ": " + r.f.name + "…"; redraw();
          return wait(SCAN_GAP).then(function () { return familyById(r.f.id); }).then(function (fam) { r.page = fam || null; r.sum = fam ? summary(fam) : null; }, function () { r.sum = null; });
        });
      }, Promise.resolve());
    }).then(function () {
      // Current wars, best source first: the family page's scheduled wars, then the ranking's attack/defense lists.
      // (The ranking's _count also counts past wars, so it's only a last resort.) Returns the other side's names.
      var wars = function (r, side) {
        var mine = side === "defenses" ? "defenderId" : "attackerId", other = side === "defenses" ? "attacker" : "defender";
        if (r.page && Array.isArray(r.page.scheduledWars)) {
          return r.page.scheduledWars.filter(function (w) { return w[mine] === r.f.id; }).map(function (w) { return nameOf(w[other]); });
        }
        if (Array.isArray(r.f[side])) { return r.f[side].map(function (x) { return nameOf(x[other]); }); }
        return r.f._count && r.f._count[side] > 0 ? ["?"] : [];
      };
      // When a family under attack can be attacked again: once its battle has been fought, at the latest start of the wars
      // against it (the game has no extra cooldown after a war). 0 when the start isn't known.
      var freeAt = function (r) {
        var list = r.page && Array.isArray(r.page.scheduledWars) ? r.page.scheduledWars.filter(function (w) { return w.defenderId === r.f.id; }) : Array.isArray(r.f.defenses) ? r.f.defenses : [];
        return list.reduce(function (a, w) { return Math.max(a, startOf(w) || 0); }, 0);
      };
      var s = load();
      s.scan = {
        at: Date.now(), own: own, us: summary(last.fam),
        list: rows.map(function (r) {
          var by = wars(r, "defenses"), on = wars(r, "attacks");
          return {
            id: r.f.id, name: r.f.name, rank: r.rank, level: r.page && typeof r.page.level === "number" ? r.page.level : r.f.level, honor: r.f.honor,
            members: r.f._count && r.f._count.members || r.sum && r.sum.members, attacked: by.length > 0, attackedBy: by, freeAt: by.length ? freeAt(r) : 0, attacking: on.length > 0, attackingOn: on, sum: r.sum,
            // The game's own answer to "can we declare war on them?" (since 1 Dec 2026): the reason its Attack button is greyed
            // out (we attacked them in the last 24 hours, nobody there can defend, …), "" when it isn't, null when unknown.
            blocked: r.page && r.page.warDeclaration ? String(r.page.warDeclaration.blocked || "") : null
          };
        })
      };
      save(s); scanning = null;
    }).catch(function (e) { scanning = { error: String(e && e.message || e) }; }).then(redraw);
  }
  function targets(s) {
    var sc = s.scan;
    if (!sc) { return []; }
    var now = Date.now();
    return sc.list.map(function (t) {
      var cool = coolUntil(t.id);
      t.ratio = t.sum && t.sum.strength ? sc.us.strength / t.sum.strength : null;
      t.busy = t.attacked && !(t.freeAt && t.freeAt <= now);
      t.cool = cool > now ? cool : 0;
      var game = t.blocked && !t.attacked && !cool ? t.blocked : "";
      t.locked = t.cool ? "we attacked them less than 24 hours ago, again " + inTime(t.cool) : /prepar/i.test(game) ? "" : game;
      return t;
    }).sort(function (a, b) { return (!!a.locked - !!b.locked) || (a.busy - b.busy) || ((b.ratio || 0) - (a.ratio || 0)); });
  }
  // Since 1 Dec 2026 a family can attack the same family only once every 24 hours (a cancelled war doesn't count).
  // When that ends for family id, from our latest attack on them, or 0 when we haven't attacked them.
  var REATTACK_HOURS = 24;
  function coolUntil(id) {
    if (!last || !last.fam) { return 0; }
    return warsOf(last.fam).filter(function (w) { return w.attackerId === last.fam.id && String(w.defenderId) === String(id) && w.status !== "cancelled"; })
      .reduce(function (a, w) { return Math.max(a, declaredAt(w) + REATTACK_HOURS * HOUR); }, 0);
  }
  function lockedHtml(list) {
    var locked = list.filter(function (t) { return t.locked; });
    if (!locked.length) { return ""; }
    return "<div class='st'>🔒 Hidden, can't be attacked right now: " + locked.map(function (t) {
      return "<b>#" + t.rank + " " + esc(t.name) + "</b> (" + esc(t.locked) + ")";
    }).join(" · ") + "</div>";
  }
  function planView(s) {
    var v = s.planView || {};
    return { show: v.show === "ready" || v.show === "busy" ? v.show : "all", sort: v.sort === "win" || v.sort === "free" ? v.sort : "best" };
  }
  function plannerRows(s) {
    var v = planView(s), freeKey = function (t) { return !t.busy ? 0 : t.freeAt || Infinity; };
    var list = targets(s).filter(function (t) { return !t.locked && (v.show === "all" || (v.show === "ready") === !t.busy); });
    if (v.sort === "win") { list.sort(function (a, b) { return (b.ratio || 0) - (a.ratio || 0); }); }
    if (v.sort === "free") { list.sort(function (a, b) { return freeKey(a) - freeKey(b) || (b.ratio || 0) - (a.ratio || 0); }); }
    return list;
  }
  // "in 3h 20m (21:40)"
  function inTime(t) {
    var m = Math.max(0, Math.round((t - Date.now()) / 60000));
    return "in " + (m >= 60 ? Math.floor(m / 60) + "h " : "") + (m % 60) + "m (" + clock(t) + ")";
  }
  // While war alerts are on, refresh the family data every few minutes even when the Family tab isn't open,
  // using the game's own request for it, so new wars are noticed anywhere in the game.
  var KEEP = 3 * 60 * 1000;
  function keepFresh() {
    var s = load(), q = last && last.query;
    if (!((box)) || !q || q.state.fetchStatus === "fetching" || Date.now() - q.state.dataUpdatedAt < KEEP) { return; }
    if (typeof q.fetch === "function" && q.options && q.options.queryFn) { q.fetch().catch(function () {}); }
  }
  // The docked panel can open on any game page, where the game hasn't loaded the family yet: load it through the game's own
  // query, the same one the Family tab uses. Its family-*.js module may not be loaded there, so that comes from the game's file list.
  var ownLoading = false, ownNext = 0;
  function loadOwnFamily(path) {
    if (last || path === PAGE || ownLoading || Date.now() < ownNext || !client) { return; }
    ownLoading = true; ownNext = Date.now() + 2 * 60000;
    var res = performance.getEntriesByType("resource").map(function (e) { return e.name; }), idx = res.filter(function (n) { return /\/assets\/index-[\w-]+\.js/.test(n); })[0];
    var ready = res.some(function (n) { return /\/assets\/family-[\w-]+\.js/.test(n); }) || !idx ? Promise.resolve() : fetch(idx).then(function (r) { return r.text(); }).then(function (t) {
      var seen = {};
      return Promise.all((t.match(/family-[\w-]+\.js/g) || []).filter(function (n) { return !seen[n] && (seen[n] = true); }).map(function (n) { return import(idx.replace(/index-[\w-]+\.js.*$/, n)); }));
    });
    ready.then(familyQueries).then(function (q) { return q && q.family ? client.fetchQuery(q.family()) : null; }).catch(function () {}).then(function () { ownLoading = false; });
  }
  function nextWar() {
    if (!last) { return null; }
    var fam = last.fam, ws = warsOf(fam).filter(function (w) { return w.status === "preparing" && startOf(w) > Date.now(); });
    ws.sort(function (a, b) { return startOf(a) - startOf(b); });
    return ws[0] ? { side: warSide(fam, ws[0]), w: ws[0] } : null;
  }

  // What's next, in the browser tab's title, on every game page: "✅ Done" when the mission is finished, otherwise the
  // sooner of "⏱ 4:32" (mission time left) and the war ("⚔ 3h 20m" our attack, "🛡 12m" a defence).
  var TITLE_TAG = /^(?:⚔|🛡|⏱|⚡|✅|🎯) [^·]* · /, MISSION_KEY = "syn-mission";
  // The running mission's end, kept in localStorage because the game drops its mission data a few minutes after you leave
  // the Godfather bar. {end, name}, {none: true} when the game says none is running, or null when not known.
  function missionNext() {
    var q = client && client.getQueryCache().find({ queryKey: ["getActiveQuest"] }), run = missionRunning(), kept = null, now = Date.now();
    var mk = acctKey(MISSION_KEY); try { kept = mk && JSON.parse(localStorage.getItem(mk) || "null"); } catch (e) {}
    var put = function (v) { try { if (mk) { localStorage.setItem(mk, JSON.stringify(v)); } } catch (e) {} kept = v; };
    if (run) {
      var end = now + run.left * 1000;
      if (!kept || kept.none || Math.abs((kept.end || 0) - end) > 3000 || kept.name !== run.name) { put({ end: end, name: run.name }); }
    } else if (q && q.state.status === "success") {
      if (!kept || !kept.none) { put({ none: true }); }
    }
    return kept;
  }
  function titleTime(ms) { var sec = Math.max(0, Math.ceil(ms / 1000)); return sec >= 3600 ? leftText(ms) : clockText(sec); }
  function tabTitle() {
    var base = document.title.replace(TITLE_TAG, ""), pre = "", now = Date.now(), next = [];
    try {
      var nw = nextWar();
      if (nw) { var wm = Math.max(0, Math.ceil((startOf(nw.w) - now) / 60000)); next.push({ at: startOf(nw.w), text: (nw.side.attack ? "⚔ " : "🛡 ") + (wm >= 60 ? Math.floor(wm / 60) + "h " + (wm % 60) + "m" : wm + "m") }); }
      var mn = missionNext();
      if (mn && mn.end) {
        if (mn.end <= now) { pre = "✅ Done"; } else { next.push({ at: mn.end, text: "⏱ " + titleTime(mn.end - now) }); }
      }
    } catch (e) {}
    if (!pre && next.length) { next.sort(function (a, b) { return a.at - b.at; }); pre = next[0].text; }
    pre = pre ? pre + " · " : "";
    if (document.title !== pre + base) { document.title = pre + base; }
  }
  setInterval(tabTitle, 1000);

  

  var NO_ANSWER = /Failed to fetch|dynamically imported|NetworkError|Load failed|importing a module|no answer from the game/i;
  function gameIndex() { return performance.getEntriesByType("resource").map(function (e) { return e.name; }).filter(function (n) { return /\/assets\/index-[\w-]+\.js/.test(n); })[0] || ""; }
  // Since the game's reset update (Nov 27) most of its shared code is in the main index file and the rest in named chunk files
  // ("mail-…js"). These find a request or a piece of code wherever it is. Files are fetched and imported the way the game does.
  var gameTexts = {}, gameMods = {};
  function gameDir() { return gameIndex().replace(/index-[\w-]+\.js.*$/, ""); }
  function gameText(url) {
    if (!gameTexts[url]) { gameTexts[url] = fetch(url).then(function (r) { if (!r.ok) { throw new Error("no answer from the game"); } return r.text(); }).catch(function (e) { delete gameTexts[url]; throw e; }); }
    return gameTexts[url];
  }
  function gameModule(url) {
    if (!gameMods[url]) { gameMods[url] = import(url).catch(function (e) { delete gameMods[url]; throw e; }); }
    return gameMods[url];
  }
  // The chunk files named name-….js that the game's index lists.
  function gameChunks(t, name) {
    var re = new RegExp("(?:^|[^\\w-])(" + name + "-[\\w-]+\\.js)", "g"), out = [], m;
    while ((m = re.exec(t))) { if (out.indexOf(m[1]) < 0) { out.push(m[1]); } }
    return out;
  }
  // The first game file whose source matches re: the chunks named in names first, then the index, then (with all) every other chunk.
  function findGameFile(re, names, all) {
    var idx = gameIndex(), dir = gameDir();
    if (!idx) { return Promise.reject(new Error("the game's files weren't found, reload the game and try again")); }
    return gameText(idx).then(function (t) {
      var first = [];
      (names || []).forEach(function (n) { gameChunks(t, n).forEach(function (f) { if (first.indexOf(f) < 0) { first.push(f); } }); });
      var rest = (t.match(/[\w-]+-[\w-]+\.js/g) || []).filter(function (n, i, a) { return a.indexOf(n) === i && !/^index-/.test(n) && first.indexOf(n) < 0; });
      var look = function (list, i, keep) {
        if (i >= list.length) { return Promise.resolve(null); }
        return Promise.all(list.slice(i, i + 10).map(function (n) {
          var u = dir + n, got = keep ? gameText(u) : fetch(u).then(function (r) { return r.ok ? r.text() : ""; });
          return got.then(function (src) { return re.test(src) ? { url: u, src: src } : null; }, function () { return null; });
        })).then(function (hits) { return hits.filter(Boolean)[0] || look(list, i + 10, keep); });
      };
      return look(first, 0, true).then(function (hit) { return hit || (re.test(t) ? { url: idx, src: t } : all ? look(rest, 0, false) : null); });
    });
  }
  // Where a name used in a game file comes from: {file, name} when it's imported, null when the file defines it itself.
  function importOf(src, local) {
    var re = /import\{([^}]*)\}from"\.\/([\w.-]+\.js)"/g, m;
    while ((m = re.exec(src))) {
      var parts = m[1].split(",");
      for (var i = 0; i < parts.length; i++) { var x = parts[i].trim().split(" as "); if ((x[1] || x[0]) === local) { return { file: m[2], name: x[0] }; } }
    }
    return null;
  }
  // The function a game file uses under the name local: the imported one, or a server request built the way the file builds it
  // (name=make({method}).handler(rpc(`id`)), with the game's own make and rpc helpers).
  function boundFn(src, local) {
    var dir = gameDir(), imp = importOf(src, local);
    if (imp) { return gameModule(dir + imp.file).then(function (m) { if (typeof m[imp.name] !== "function") { throw new Error("not found"); } return m[imp.name]; }); }
    var def = new RegExp("(?:^|[^\\w$])" + local.replace(/\$/g, "\\$") + "=([\\w$]+)\\(\\{method:`(GET|POST)`\\}\\)\\.handler\\(([\\w$]+)\\(`([0-9a-f]{64})`\\)\\)").exec(src);
    if (!def) { return Promise.reject(new Error("not found")); }
    var mk = importOf(src, def[1]), rp = importOf(src, def[3]);
    var helpers = mk && rp ? Promise.all([gameModule(dir + mk.file), gameModule(dir + rp.file)]).then(function (g) { return { make: g[0][mk.name], rpc: g[1][rp.name] }; }) : serverHelpers();
    return helpers.then(function (h) {
      if (typeof h.make !== "function" || typeof h.rpc !== "function") { throw new Error("not found"); }
      return h.make({ method: def[2] }).handler(h.rpc(def[4]));
    });
  }
  // The game's request helpers when a file defines them itself: the index's exports, found by their source.
  function serverHelpers() {
    return gameModule(gameIndex()).then(function (mod) {
      var h = { make: null, rpc: null };
      Object.keys(mod).forEach(function (k) {
        var f = mod[k], src = typeof f === "function" ? String(f) : "";
        if (src.indexOf("/_serverFn/") >= 0 && src.length < 600) { h.rpc = h.rpc || f; } else if (src.indexOf("inputValidator") >= 0 && src.length < 3000) { h.make = h.make || f; }
      });
      return h;
    });
  }
  // A lookup that failed: "no answer" errors pass through (tried again later), anything else becomes msg.
  function lookupFailed(msg) { return function (e) { if (NO_ANSWER.test(String(e && e.message || e))) { throw e; } throw new Error(msg); }; }

  var gap = null;

  var SPECS = { bully: "Bully", rogue: "Rogue", tactician: "Tactician" };
  var rankingFn = null;
  function playerRanking() {
    if (rankingFn) { return Promise.resolve(rankingFn); }
    var re = /([\w$]+)=[\w$]+\(\{method:`GET`\}\)\.handler\([\w$]+\(`[0-9a-f]{64}`\)\),[\w$]+=\(([\w$]+)=\{\}\)=>[\w$]+\(\2,\(\)=>/;
    return findGameFile(re, ["ranking"], false).then(function (hit) {
      if (!hit) { throw new Error("not found"); }
      return boundFn(hit.src, re.exec(hit.src)[1]);
    }).then(function (fn) { rankingFn = fn; return fn; }, lookupFailed("the player ranking request wasn't found (the game may have changed)"));
  }
  var inviteFn = null;
  function familyCommand() {
    if (inviteFn) { return Promise.resolve(inviteFn); }
    return findGameFile(/action:`invite`/, ["_id"], false).then(function (hit) {
      var local = hit && (hit.src.match(/mutationFn:[\w$]+=>([\w$]+)\(\{data:[\w$]+\}\)/) || [])[1];
      if (!local) { throw new Error("not found"); }
      return boundFn(hit.src, local);
    }).then(function (fn) { inviteFn = fn; return fn; }, lookupFailed("the game's invite request wasn't found (the game may have changed)"));
  }
  function refreshFamily() {
    var q = last && last.query;
    if (q && typeof q.fetch === "function" && q.options && q.options.queryFn) { q.fetch().catch(function () {}); }
  }
  function isMe(m) { var me = duelMe(); return !!me && String(me.id) === String(m.id); }





  var RANKS = { soldier: "Soldier", capo: "Capo", counselor: "Counselor", godfather: "Godfather" };

  var BOOSTS = { xp: "XP", cash: "Cash" };

  function boostEnd(p, k) { return p[k + "BoostUntil"] ? new Date(p[k + "BoostUntil"]).getTime() : 0; }


  var WAR_WAIT_HOURS = 12, WAR_PREP_HOURS = 10;
  function declaredAt(w) { return +new Date(w.declaredAt || w.createdAt || 0) || startOf(w) - WAR_PREP_HOURS * HOUR; }
  function joinTime(s, m) { return m.joinedAt || s.joinSeen && s.joinSeen[m.id] || 0; }
  function couldFight(s, m, at) {
    if (m.backAt && at >= m.goneAt && at < m.backAt + WAR_WAIT_HOURS * HOUR) { return false; } // away, or back too recently
    var j = joinTime(s, m); return !j || j + WAR_WAIT_HOURS * HOUR <= at; // unknown join time: counted
  }

  var attackBusy = false, attackNote = "";
  // The member's own family rank (soldier, capo, counselor, godfather), "" when the game hasn't said.
  function myRank() { var p = last && last.fam && last.fam.private; return p && RANKS[p.rank] ? p.rank : ""; }
  function warTabOk() { var r = myRank(); return r === "counselor" || r === "godfather"; }
  function canDeclare(p) { return !!p && (!p.rank || p.rank === "godfather" || p.rank === "counselor"); }
  function attackNow(id) {
    var s = load(), t = targets(s).filter(function (x) { return String(x.id) === String(id); })[0];
    if (!t || attackBusy || !last) { return; }
    var c = t.ratio ? chance(s, t.ratio) : null, famId = last.fam.id;
    if (!confirm("Declare war on " + t.name + " now?" + (c != null ? "\n\nWin chance ~" + c + "%." : ""))) { return; }
    attackBusy = true; attackNote = ""; redraw();
    familyCommand().then(function (fn) {
      return fn({ data: { requestId: crypto.randomUUID(), command: { action: "declare", familyId: famId, opponentId: t.id } } });
    }).then(function () {
      attackNote = "✅ War declared on " + t.name + " at " + clock(Date.now()) + ". Register for it on the Family tab.";
      refreshFamily();
    }, function (e) { attackNote = "⚠️ Couldn't declare war on " + t.name + ". The game said: " + (e && e.message || e); })
      .then(function () { attackBusy = false; redraw(); });
  }
  function attackStatus() {
    return attackNote ? "<div class='st " + (/^✅/.test(attackNote) ? "ok" : "bad") + "'>" + esc(attackNote) + "</div>" : "";
  }



  // Same look as the Mission Reader's dark panel, in the colors of the city you're in. The game keeps that in its
  // player data (query ["getMe"], field city: NEW_YORK / MIAMI / HONG_KONG); the Mission Reader's last city is the fallback.
  var CITY_LOOK = { NEW_YORK: "ny", MIAMI: "miami", HONG_KONG: "hk" };
  function city() {
    try {
      var q = client && client.getQueryCache().find({ queryKey: ["getMe"] }), me = q && q.state.data;
      var c = me && CITY_LOOK[me.city || me.user && me.user.city];
      if (c) { return c; }
      var r = JSON.parse(localStorage.getItem("mr-reader") || "{}").region;
      return r === "miami" || r === "hk" ? r : "ny";
    } catch (e) { return "ny"; }
  }
  var css = "#ID{--bg:#1d1015;--fg:#f4e7ea;--muted:#b2939b;--line:#2d1820;--strong:#43252f;--soft:#2a1720;--accent:#ff4b5c;--on-accent:#fff;--up:#f5a0b4;--input:#120a0e;"
    + "position:fixed;top:12px;right:12px;z-index:2147483646;scrollbar-width:thin;scrollbar-color:var(--strong) transparent;background:var(--bg);color:var(--fg);font:14px/1.4 system-ui,sans-serif;border:2px solid var(--accent);border-radius:10px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.45),var(--glow,0 0 0 transparent);width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;text-align:left}"
    + "#ID.miami{--bg:linear-gradient(180deg,#0e2430,#0a1820);--fg:#e4f5f6;--muted:#86aeb6;--line:#15333f;--strong:#21495a;--soft:#12303c;--accent:#22d3c5;--on-accent:#04242a;--up:#ff9ec4;--input:#071319}"
    + "#ID.hk{--bg:linear-gradient(180deg,#121637,#0b0e24);--fg:#e8eaff;--muted:#9097c6;--line:#1d2348;--strong:#2c3466;--soft:#1a2048;--accent:#4db2ff;--on-accent:#0b0e24;--up:#e7a3ff;--input:#080a1c;--glow:0 0 18px rgba(77,178,255,.35)}"
    + "#ID *{box-sizing:border-box}#ID.min{box-sizing:border-box;width:auto;padding:8px 10px}#ID.dragging{opacity:.9}"
    + "#ID.wide{width:min(620px,calc(100vw - 24px))}#ID tr.off td{opacity:.45}"
    + "#ID table.frank small{display:block;font-size:10px;color:var(--muted);white-space:nowrap}#ID table.frank tr.us td{background:var(--soft);font-weight:700}#ID table.frank tr.us td:first-child{box-shadow:inset 3px 0 var(--accent)}"
    + "#ID .filters label{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--muted)}#ID .filters input{width:64px;margin:0;padding:5px 6px}"
    + "#ID button.name{border:0;padding:0;background:none;font:inherit;text-transform:none;letter-spacing:0;color:var(--fg);cursor:copy;text-align:left}#ID button.name:hover{color:var(--accent)}#ID td a{text-decoration:none}#ID a.who{color:inherit}#ID a.who:hover{color:var(--accent);text-decoration:underline}"
    + "#ID button.inv{margin:0;padding:2px 8px;font-size:10.5px}#ID .invd{font-size:11px;color:var(--up);white-space:nowrap;cursor:help}#ID tr.done td:nth-child(2){opacity:.6}"
    + "#ID .free{display:inline-block;font-size:11px;color:var(--up);white-space:nowrap}#ID tr.off .free{opacity:1}#ID .free.now{color:#93d36d}#ID tr.off td:nth-child(2){opacity:1}#ID tr.off td:nth-child(2) > :not(.free){opacity:.45}"
    + "#ID .top{display:flex;align-items:center;gap:6px;cursor:move;user-select:none}#ID .grow{flex:1}#ID .gearbox{margin:8px 0;padding:6px 8px;border:1px solid var(--line);border-radius:6px;font-size:12px}#ID .gearbox .gw{margin-top:4px}#ID .gear{font-size:11.5px;margin-top:3px;line-height:1.5}#ID .bad{color:#ff8a8a}#ID .mtitle{font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
    + "#ID .t{font:600 11px/1.3 system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
    + "#ID .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 8px}#ID .stats.five{grid-template-columns:repeat(5,1fr);gap:5px}#ID .stats.five .stat{padding:6px 6px}#ID .stats.five .stat b{font-size:20px;white-space:nowrap}"
    + "#ID .stat b.wk i{display:inline-flex;vertical-align:1px;margin-right:2px;opacity:.85}#ID .stat b.wk i svg{width:12px;height:12px}#ID .stat[data-tip]{cursor:help}"
    + "#ID .war{display:inline-flex;cursor:help}#ID .war.no{color:var(--muted);opacity:.35}"
    + "#ID .stat{background:var(--soft);border-radius:8px;padding:6px 8px}#ID .stat b{display:block;font:normal 22px/1.1 Impact,'Arial Narrow',sans-serif;color:var(--accent);letter-spacing:.02em}#ID .stat span{font-size:10.5px;color:var(--muted)}"
    + "#ID table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}"
    + "#ID th{font:600 10.5px/1.3 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);text-align:right;padding:4px 6px;border-bottom:2px solid var(--strong);white-space:nowrap}#ID th.on{color:var(--accent)}"
    + "#ID td{text-align:right;padding:4px 6px;border-bottom:1px solid var(--line)}#ID th:nth-child(2),#ID td:nth-child(2){text-align:left}#ID td:first-child{color:var(--muted)}"
    + "#ID td.full{color:#93d36d;font-weight:700}#ID td.mid{color:#e8c46a}#ID td.low{color:#ff8a8a}#ID td.zero{color:var(--muted);opacity:.7}#ID td.up{color:var(--up);font-weight:700}"
    + "#ID .idle{font-size:11px;color:var(--muted);white-space:nowrap}#ID table.adv td{text-align:left}"
    + "#ID .links{margin-top:8px;padding:8px;border-radius:8px;background:var(--soft)}#ID .links .lk{display:grid;grid-template-columns:110px 1fr auto;gap:8px;align-items:center}#ID .links .lk button{padding:4px 8px}#ID .links input{margin:2px 0}#ID .links span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
    + "#ID .dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;background:var(--strong);vertical-align:1px}#ID .dot.on{background:#6bb133}"
    + "#ID .tags{display:inline-flex;align-items:center;gap:5px}#ID table.mem td.nm{max-width:0;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ID table.mem td.tg{white-space:nowrap;padding-left:2px;padding-right:2px}"
    + "#ID tr[data-mid]{cursor:pointer}#ID tr[data-mid]:hover td{background:var(--soft)}#ID tr.open td{background:var(--soft);border-bottom-color:transparent}#ID tr.trend td{background:var(--soft);text-align:left;padding:2px 8px 8px}"
    + "#ID .chart{position:relative;display:flex;align-items:flex-end;gap:2px;height:46px;margin-top:4px;border-bottom:1px solid var(--strong)}#ID .bc{flex:1;height:100%;display:flex;align-items:flex-end;cursor:help}#ID .b{display:block;width:100%;border-radius:4px 4px 0 0;background:var(--muted)}"
    + "#ID .b.full{background:#93d36d}#ID .b.mid{background:#e8c46a}#ID .b.low{background:#ff8a8a}#ID .b.zero{background:var(--muted);opacity:.5}#ID .bc.today .b{opacity:.65}"
    + "#ID .ref{position:absolute;left:0;right:0;border-top:1px dashed var(--muted);opacity:.6;pointer-events:none}#ID .ref span{position:absolute;right:0;bottom:1px;font-size:9px;line-height:1}#ID .ax{display:flex;justify-content:space-between;font-size:10px;color:var(--muted);margin-top:2px}"
    + "#ID .tfacts{display:flex;flex-wrap:wrap;gap:2px 10px;margin-top:5px;font-size:11px;color:var(--muted)}#ID .tfacts b{color:var(--fg);font-weight:600}"
    + "#ID .mfilters{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0 4px}#ID .mfilters button{padding:3px 7px;font-size:10.5px;letter-spacing:0;text-transform:none;font-weight:500;border-radius:12px}#ID .mfilters button.on{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}#ID .nomatch{padding:8px 2px;font-size:12px;color:var(--muted)}"
    + "#ID .boosts{margin:0 0 6px;padding:6px 8px;border-radius:8px;background:var(--soft);font-size:11.5px;color:var(--muted)}#ID .bo{display:grid;grid-template-columns:82px 1fr auto auto;align-items:center;gap:6px;min-height:21px}#ID .bo b{color:var(--fg);font-weight:600;white-space:nowrap}#ID .bo .left{white-space:nowrap;min-width:44px;text-align:right}"
    + "#ID .bar{height:6px;border-radius:3px;background:var(--strong);overflow:hidden}#ID .bar i{display:block;height:100%;border-radius:3px;background:var(--accent)}#ID .bo.warn .bar i{background:#e8c46a}#ID .bo.warn .left{color:#e8c46a}#ID .bo.out .left{color:#ff8a8a}#ID .bo button{padding:2px 6px;font-size:10px;letter-spacing:0}#ID .bo button.go{font-weight:700}"
    + "#ID .trez{margin-top:3px;padding-top:4px;border-top:1px solid var(--strong)}#ID .trez b{color:var(--fg);font-weight:600}#ID .trez.bad{color:#ff8a8a}"
    + "#ID.dock{box-sizing:border-box;top:0;right:0;height:100vh;max-height:100vh;border-width:0 0 0 2px;border-radius:0;box-shadow:-8px 0 20px rgba(0,0,0,.35)}"
    + "#ID.compact table{font-size:12px}#ID.compact td,#ID.compact th{padding:3px 4px}#ID.compact table.mem tr[data-mid] td:first-child,#ID.compact table.mem th:first-child{display:none}#ID.compact table.mem tr[data-mid] td:nth-child(6),#ID.compact table.mem th:nth-child(6){display:none}#ID.compact .stats.five .stat b{font-size:16px}#ID.compact .stats.five .stat{padding:5px 4px}#ID.compact .stat span{font-size:9.5px}#ID.compact .top .seg button{padding:4px 5px;font-size:10px}"
    + "#ID.min .top{flex-wrap:wrap}#ID .mc{display:inline-flex;align-items:center;gap:4px;font-size:12px;white-space:nowrap;color:var(--muted);cursor:help}#ID .mc b{color:var(--accent);font-weight:700}#ID .mc.warn,#ID .mc.warn b{color:#e8c46a}#ID .mc i{display:inline-flex;font-style:normal}#ID .mc svg{width:12px;height:12px}#ID .minbtn{display:inline-flex;gap:4px;margin-left:auto}"
    + "#ID .top .grow{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
    + "#ID .acct{flex:none;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;color:var(--muted);padding:2px 7px;border:1px solid var(--strong);border-radius:10px}#ID .acct small{font-size:10.5px;opacity:.85}"
    + "#ID .dc{display:inline-flex;color:#8f9bff;cursor:help}#ID .dc.no{color:var(--muted);opacity:.35}"
    + "#ID .tag{font-size:10px;line-height:1.5;padding:0 6px;border-radius:9px;white-space:nowrap;cursor:help}#ID .tag.good{background:rgba(107,177,51,.18);color:#93d36d}#ID .tag.mid{background:rgba(232,196,106,.16);color:#e8c46a}"
    + "#ID .tag.bad{background:rgba(255,138,138,.16);color:#ff8a8a}#ID .tag.new{background:rgba(77,178,255,.18);color:#7cc4ff}"
    + "#ID .st{margin-top:8px;font-size:12px;color:var(--muted)}#ID .st.ok{color:#93d36d}#ID .st.bad{color:#ff8a8a}#ID .st.wait{color:#e8c46a}"
    + "#ID button{font:600 11px/1.3 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;border-radius:6px;padding:6px 10px;cursor:pointer;border:1px solid var(--strong);background:transparent;color:var(--fg)}"
    + "#ID button:hover{border-color:var(--accent)}#ID button.go{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}#ID button:disabled{opacity:.45;cursor:default}"
    + "#ID button.icon{padding:4px 7px;font-size:13px;line-height:1}#ID button.vol{font-size:12px;white-space:nowrap}"
    + "#ID .volrow{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:12px;color:var(--muted)}#ID .volrow input{flex:1;margin:0;padding:0;border:0;background:none;accent-color:var(--accent);cursor:pointer}#ID .volrow .vv{min-width:34px;text-align:right;color:var(--fg)}"
    + "#ID button.tag.away{border:0;font:400 10px/1.5 system-ui,sans-serif;letter-spacing:0;text-transform:none;padding:0 6px;border-radius:9px;cursor:pointer;background:rgba(124,196,255,.14);color:#9fd2ff}#ID table.mem td.tg{position:relative}#ID button.awaybtn{position:absolute;left:-16px;top:50%;transform:translateY(-50%);border:0;background:none;padding:0 2px;font-size:11px;line-height:1;cursor:pointer;opacity:0}#ID tr:hover .awaybtn{opacity:.55}#ID .awaybtn:hover{opacity:1}"
    + "#ID table.dq td.ki{width:1%;text-align:center;padding-right:2px;cursor:default}#ID table.dq .cnt{color:var(--muted);font-weight:600;margin-left:5px}"
    + "#ID .msrow{display:flex;align-items:center;gap:6px;margin:8px 0 2px}#ID input.msearch{flex:1;min-width:0;width:auto;margin:0;font-family:inherit}#ID .seg.area button{padding:5px 9px;letter-spacing:.02em;white-space:nowrap}#ID .pick{font:normal 28px/1.1 Impact,'Arial Narrow',sans-serif;color:var(--accent);margin:2px 0 4px}#ID .mqhead{display:flex;align-items:center;gap:8px;margin:10px 0 6px}#ID .lead{font-size:12px;color:var(--muted);margin:0 0 6px}#ID .lead b.x{color:var(--up)}#ID .lead b.c{color:#93d36d}#ID table.mq th:nth-child(2),#ID table.mq td:nth-child(2){text-align:right}#ID table.mq td{padding:6px;vertical-align:top}#ID table.mq.pol th,#ID table.mq.pol td{text-align:right}#ID table.mq.pol th:first-child,#ID table.mq.pol td:first-child{text-align:left}#ID table.mq th:first-child,#ID table.mq td:first-child{text-align:left;color:var(--fg)}#ID table.mq th:first-child{color:var(--muted)}#ID table.mq td.x{color:var(--up);font-weight:700}#ID table.mq td.c{color:#93d36d;font-weight:700}#ID table.mq tr.best td{background:color-mix(in srgb,var(--accent) 10%,transparent)}#ID table.mq tr.rare td{background:color-mix(in srgb,var(--c) 13%,transparent)}#ID table.mq tr.best td:first-child{box-shadow:inset 3px 0 0 var(--accent)}#ID table.mq tr.best .nm{font-weight:700}#ID table.mq tr.best td.sc{color:var(--accent);font-weight:700}#ID .ib{display:inline-block;margin-left:6px;padding:0 6px;border-radius:999px;font:700 9px/1.6 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--c);color:var(--c);vertical-align:1px}#ID .ib.rare{background:var(--c);color:#fff;animation:synGlow 1.6s ease-in-out infinite}@keyframes synGlow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 9px 2px var(--c)}}@media (prefers-reduced-motion:reduce){#ID .ib.rare{animation:none}}#ID .mqitem{display:flex;align-items:center;gap:6px;margin-top:4px;font-size:12px;color:var(--muted)}#ID .mqitem img{width:38px;height:22px;object-fit:contain;background:var(--fg);border-radius:4px;padding:2px}#ID .mqrate{margin-top:4px;font-size:11.5px;line-height:1.35;color:var(--muted);cursor:help}#ID .mqrate b{display:block;font-weight:700;color:var(--fg)}#ID .mqrate.up b{color:#93d36d}#ID .mqrate.down b{color:#ff8a8a}#ID .gb{display:inline-block;margin-left:6px;padding:0 7px;border-radius:999px;font:700 10px/1.6 system-ui,sans-serif;background:#f2c94c;color:#2b1d00;vertical-align:1px}#ID table.mq tr.gold td{background:color-mix(in srgb,#f2c94c 16%,transparent)}#ID table.mq tr.gold td:first-child{box-shadow:inset 3px 0 0 #f2c94c}#ID .mqgold{font-size:12px;margin:0 0 6px;padding:5px 8px;border-radius:6px;border:1px solid #f2c94c;color:#f2c94c;background:color-mix(in srgb,#f2c94c 10%,transparent)}#ID .mqgold b{color:var(--fg)}#ID .golink{color:var(--accent);font-weight:600}#ID table.dq th.here{background:var(--accent);color:var(--on-accent);border-radius:6px 6px 0 0}#ID table.dq td.here{background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--fg);font-weight:600}#ID a.mrun{position:relative;display:flex;justify-content:space-between;align-items:center;gap:8px;height:22px;margin-top:8px;padding:0 8px;border-radius:6px;overflow:hidden;background:var(--soft);color:var(--fg);font-size:12px;text-decoration:none}#ID a.mrun:hover{outline:1px solid var(--accent)}#ID .mfill{position:absolute;left:0;top:0;bottom:0;background:var(--accent);opacity:.38;transition:width 1s linear}#ID a.mrun.ready .mfill{background:#6bb133}#ID .mtxt,#ID .mleft{position:relative;white-space:nowrap}#ID .mleft{font-weight:600;font-variant-numeric:tabular-nums}#ID .mqstat{margin:0 0 5px;padding:5px 8px;border-radius:8px;background:var(--soft);font-size:12px;color:var(--muted)}#ID .mqstat b{color:var(--fg);font-weight:600}#ID .mqstat.warn,#ID .mqstat.warn b{color:#e8c46a}#ID .mqstat.ok,#ID .mqstat.ok b{color:#93d36d}#ID .lvline{margin:0 0 6px;padding:5px 8px;border-radius:8px;background:var(--soft);font-size:12px;color:var(--muted);cursor:help}#ID .lvline b{color:var(--fg);font-weight:600}#ID .dqhead{display:flex;align-items:center;gap:8px;margin:8px 0 6px;font-size:12px;color:var(--muted)}#ID .dqfacts{font-size:12px;color:var(--muted);margin:0 0 6px}#ID .dqfacts b{color:var(--fg);font-weight:600}#ID table.dq td,#ID table.dq th{padding:5px 6px}#ID table.dq td.nm2{max-width:0;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ID .cdot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;vertical-align:1px}#ID .cico{width:15px;height:15px;object-fit:contain;margin-right:5px;vertical-align:-3px}#ID table.dq td.w{font-weight:700}#ID table.dq td.w.hi{color:#93d36d}#ID table.dq td.w.md{color:#e8c46a}#ID table.dq td.w.lo{color:#ff8a8a}#ID table.dq tr.below td:not(.w){opacity:.65}#ID table.dq a.fight{color:var(--accent);font-weight:600;white-space:nowrap;text-decoration:none}#ID table.dq a.fight:hover{text-decoration:underline}#ID .mqnote{margin-top:6px;font-size:11px;color:var(--muted)}#ID .remind{display:flex;align-items:center;gap:8px;margin:6px 0 2px;font-size:11px;color:var(--muted)}"
    + "#ID .seg{display:inline-flex;border:1px solid var(--strong);border-radius:6px;overflow:hidden}#ID .seg button{border:0;border-radius:0;padding:5px 8px}#ID .seg button+button{border-left:1px solid var(--strong)}#ID .seg button.on{background:var(--accent);color:var(--on-accent)}"
    + "#ID .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}"
    // The game's hover boxes are placed against the whole window, so they can land on the panel: they go on top. Its dialogs stay below, as before.
    + "body>[data-portal]>:not(.mantine-Modal-root):not(.mantine-Drawer-root):not(.mantine-Overlay-root){z-index:2147483647!important}"
    + "#ID .tabs{display:flex;gap:4px;margin:8px -14px 4px;padding:6px 14px;border-bottom:1px solid var(--strong);position:sticky;top:-12px;z-index:2;background:var(--bg)}"
    + "#ID .tabs button{flex:1;padding:6px 4px;border-color:transparent;text-transform:none;letter-spacing:0;font-size:12px;white-space:nowrap}#ID .tabs button:hover{border-color:var(--strong)}#ID .tabs button.on{background:var(--accent);color:var(--on-accent)}"
    + "#ID .setup{margin-top:10px;padding:10px;border:1px solid var(--strong);border-radius:8px;font-size:12.5px}#ID .setup ol{margin:4px 0 8px;padding-left:18px}"
    + "#ID input{width:100%;margin:4px 0 8px;padding:7px 8px;border-radius:6px;border:1px solid var(--strong);background:var(--input);color:var(--fg);font:12px ui-monospace,Consolas,monospace}"
    + "#ID .ver{margin-top:6px;text-align:right;font-size:10px;color:var(--muted)}"
    // Christmas look (Dec 1 to Jan 6, see xmasOn): each city keeps its own look with its own Christmas colours.
    + "#ID.xmas.ny{--bg:linear-gradient(180deg,#14301f 0%,#0d2016 60%,#0a1a12 100%);--fg:#f6efe2;--muted:#a9bfa8;--line:#1d3a28;--strong:#2c5238;--soft:#173524;--accent:#e03a3e;--on-accent:#fff;--up:#f2c14e;--input:#08150e;--gold:#f2c14e;--cane:#d3202f;--cane2:#e8454f;--rim:#c8102e;--l1:#ff4d4d;--l2:#59d97a;--l3:#6cc4ff;--l4:#f2c14e;--flake:#fff}"
    + "#ID.xmas.miami{--accent:#ff5a5f;--on-accent:#fff;--up:#ffd479;--gold:#ffd479;--cane:#ff5a5f;--cane2:#ff8a7a;--rim:#ff5a5f;--l1:#ff5a5f;--l2:#22d3c5;--l3:#ff9ec4;--l4:#ffd479;--flake:#ffe3a3}"
    + "#ID.xmas.hk{--accent:#ff3b4e;--on-accent:#fff;--up:#ffcc4d;--gold:#ffcc4d;--cane:#e3233a;--cane2:#ff5468;--rim:#ff3b4e;--l1:#ff3b4e;--l2:#ffcc4d;--l3:#4db2ff;--l4:#e7a3ff;--flake:#cfe6ff}"
    + "#ID.xmas .tabs{top:-20px}#ID.xmas{border-color:var(--rim);box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 1px rgba(255,210,90,.3),0 0 22px rgba(255,60,70,.25);padding-top:20px}#ID.xmas.min{padding-top:18px}"
    // Fairy lights along the top: two strings that twinkle in turn.
    + "#ID.xmas::before,#ID.xmas::after{content:'';position:absolute;left:10px;right:10px;top:2px;height:14px;pointer-events:none;background-repeat:repeat-x;animation:xtw 1.6s ease-in-out infinite alternate}"
    + "#ID.xmas::before{background-image:radial-gradient(ellipse 3.5px 4.5px at 11px 9px,var(--l1) 90%,transparent),radial-gradient(circle at 11px 9px,color-mix(in srgb,var(--l1) 55%,transparent),transparent 9px),radial-gradient(ellipse 3.5px 4.5px at 55px 9px,var(--l3) 90%,transparent),radial-gradient(circle at 55px 9px,color-mix(in srgb,var(--l3) 55%,transparent),transparent 9px),linear-gradient(rgba(120,100,70,.55),rgba(120,100,70,.55));background-size:88px 14px,88px 14px,88px 14px,88px 14px,100% 1px;background-position:0 0,0 0,0 0,0 0,0 4px}"
    + "#ID.xmas::after{animation-delay:-.8s;background-image:radial-gradient(ellipse 3.5px 4.5px at 33px 9px,var(--l2) 90%,transparent),radial-gradient(circle at 33px 9px,color-mix(in srgb,var(--l2) 55%,transparent),transparent 9px),radial-gradient(ellipse 3.5px 4.5px at 77px 9px,var(--l4) 90%,transparent),radial-gradient(circle at 77px 9px,color-mix(in srgb,var(--l4) 55%,transparent),transparent 9px);background-size:88px 14px}"
    + "@keyframes xtw{from{opacity:.55}to{opacity:1}}"
    // Snow (gold sparkles in Miami): stays at the top of the panel while it scrolls, behind the content.
    + "#ID .xsnow{position:sticky;top:-20px;height:0;margin:0 -14px;z-index:-1;pointer-events:none}"
    + "#ID .xsnow i{position:absolute;top:-8px;border-radius:50%;background:var(--flake);opacity:.4;animation:xfall linear infinite}"
    + "@keyframes xfall{to{transform:translate(18px,var(--xh,600px))}}"
    + "#ID.xmas .tabs button.on{background:repeating-linear-gradient(-45deg,var(--cane) 0 7px,var(--cane2) 7px 14px);box-shadow:inset 0 -2px 0 var(--gold)}"
    + "#ID.xmas button.go{background:linear-gradient(180deg,var(--cane2),var(--cane));border-color:var(--gold)}"
    + "#ID.xmas .stat{border:1px solid rgba(255,210,90,.18);box-shadow:inset 0 4px 0 -1px var(--flake),inset 0 6px 6px -4px rgba(255,255,255,.5)}#ID.xmas .stat b{color:var(--gold)}"
    + "#ID.xmas .acct{border-color:rgba(255,210,90,.4)}#ID.xmas .ver{color:var(--gold);opacity:.85}#ID button.xoff{opacity:.45}"
    + "#ID .xhat{position:relative;display:inline-block}#ID .xhat em{position:absolute;left:3px;top:-8px;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:12px solid #d3202f;transform:rotate(22deg);transform-origin:50% 100%}"
    + "#ID .xhat em:before{content:'';position:absolute;left:-7px;top:10px;width:14px;height:4px;border-radius:3px;background:#fff}#ID .xhat em:after{content:'';position:absolute;left:-2px;top:-3px;width:5px;height:5px;border-radius:50%;background:#fff}"
    + "#ID .xgift{display:flex;gap:10px;align-items:center;margin:8px 0;padding:8px 10px;border-radius:8px;font-size:12px;background:linear-gradient(90deg,rgba(255,70,80,.2),rgba(255,210,90,.1));border:1px dashed var(--gold)}"
    + "#ID .xgift .xg{font-size:22px}#ID .xgift b{color:var(--gold)}#ID .xgift span{color:var(--muted)}#ID .xgift .grow{min-width:0}#ID .xgift button{align-self:flex-start;border:0;padding:0 2px;font-size:13px;color:var(--muted)}"
    + "#ID .pcards{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:2px 0 6px}#ID .pcard{min-width:0;background:var(--soft);border-radius:8px;padding:6px 8px;font-size:10.5px;color:var(--muted);line-height:1.35}"
    + "#ID .pcard .pl{display:block;color:var(--fg);font-weight:600;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:2px}#ID .pcard .pr{white-space:nowrap}"
    + "#ID .pcard .pr b{font:normal 17px/1.15 Impact,'Arial Narrow',sans-serif;letter-spacing:.02em;color:var(--accent);margin-right:3px}#ID .pcard .pr.sw b{color:var(--up)}#ID .pcard .pr.none b{color:var(--muted);opacity:.7}"
    + "#ID .pcard.all{box-shadow:inset 0 0 0 1px var(--accent)}#ID .pcard .pn{display:block;margin-top:2px;font-size:10px}#ID .mqhead button.pmore{padding:2px 8px;font-size:10px;letter-spacing:0;text-transform:none}"
    + "#ID.xmas .pcard{border:1px solid rgba(255,210,90,.18);box-shadow:inset 0 4px 0 -1px var(--flake),inset 0 6px 6px -4px rgba(255,255,255,.5)}#ID.xmas .pcard.all{border-color:var(--accent)}"
    + "#ID button.swt{position:relative;flex:none;width:34px;height:19px;padding:0;border-radius:10px;border:1px solid var(--strong);background:var(--soft);cursor:pointer;transition:background .15s}"
    + "#ID button.swt i{position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:var(--muted);transition:left .15s,background .15s}"
    + "#ID button.swt.on{background:var(--accent);border-color:var(--accent)}#ID button.swt.on i{left:17px;background:#fff}"
    + "@media (prefers-reduced-motion:reduce){#ID.xmas::before,#ID.xmas::after{animation:none}#ID .xsnow{display:none}}";

  // ----- Christmas look: Dec 1 to Jan 6, on its own every year. -----
  function xmasOn() { var d = new Date(); return d.getMonth() === 11 || d.getMonth() === 0 && d.getDate() <= 6; }
  // Snowflakes are made again on every redraw: the negative delay picks each one up where it was, so the snow doesn't jump.
  function xmasSnowHtml(s) {
    if (!xmasOn() || s.xmasSnow === false) { return ""; }
    var now = Date.now() / 1000, h = "<div class='xsnow' aria-hidden='true'>";
    for (var i = 0; i < 18; i++) {
      var dur = 7 + (i * 37 % 60) / 10, sz = 2 + i * 7 % 3;
      h += "<i style='left:" + (i * 53 % 97) + "%;width:" + sz + "px;height:" + sz + "px;animation-duration:" + dur + "s;animation-delay:-" + ((now + i * 1.7) % dur).toFixed(2) + "s'></i>";
    }
    return h + "</div>";
  }
  function xmasCardHtml(s) {
    if (!xmasOn()) { return ""; }
    var d = new Date(), day = d.toDateString();
    if (s.xmasCard === day) { return ""; }
    var m = d.getMonth(), n = d.getDate(), t, sub;
    if (m === 11 && n < 24) { t = (24 - n) + (24 - n === 1 ? " day" : " days") + " to Christmas"; sub = "The whole family wishes you happy holidays. Stay safe out there."; }
    else if (m === 11 && n === 24) { t = "It's Christmas Eve 🎄"; sub = "Merry Christmas from the whole family."; }
    else if (m === 11 && n <= 26) { t = "Merry Christmas! 🎄"; sub = "Merry Christmas from the whole family."; }
    else if (m === 11) { t = (32 - n) + (32 - n === 1 ? " day" : " days") + " to the new year"; sub = "Thanks for a great year with the family. See you in " + (d.getFullYear() + 1) + "."; }
    else { t = "Happy New Year " + d.getFullYear() + "! 🎆"; sub = "Here's to a strong year for the family."; }
    return "<div class='xgift'><span class='xg'>🎁</span><div class='grow'><b>" + t + "</b><br><span>" + sub + "</span></div>"
      + "<button type='button' data-xcard title='Hide for today'>&times;</button></div>";
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }
  function apClass(v) { return v >= FULL ? "full" : v >= FULL / 2 ? "mid" : v > 0 ? "low" : "zero"; }
  // War sign-ups, read the way the game's own member list shows its crosshair and shield: who is registered for a planned war we attack in / defend.
  var SPEC_COLOR = { bully: "#f0852d", tactician: "#f2cf3a", rogue: "#3cc8dc" };
  var ATK_ICON = "<svg viewBox='0 0 16 16' width='13' height='13' aria-hidden='true'><g fill='none' stroke='currentColor' stroke-width='1.8'><circle cx='8' cy='8' r='5.2'/><path d='M8 .8v4M8 11.2v4M.8 8h4M11.2 8h4'/></g></svg>";
  var DEF_ICON = "<svg viewBox='0 0 16 16' width='12' height='13' aria-hidden='true'><path fill='currentColor' d='M8 .6 14.4 3v4.6c0 4-2.7 6.7-6.4 7.9C4.3 14.3 1.6 11.6 1.6 7.6V3Z'/></svg>";
  // Class icons: the game's own pictures, read from its SpecIcon file. Until they're loaded (or if the file changes) a dot in the class colour stands in.
  var specIcons = null, specIconsLoading = false;
  function loadSpecIcons() {
    if (specIcons || specIconsLoading) { return; }
    var idx = gameIndex();
    if (!idx) { return; }
    specIconsLoading = true;
    gameText(idx).then(function (t) {
      var m = gameChunks(t, "SpecIcon")[0];
      return m ? gameText(gameDir() + m) : t;
    }).then(function (t) {
      var re = /\{bully:([\w$]+|`[^`]*`),tactician:([\w$]+|`[^`]*`),rogue:([\w$]+|`[^`]*`)\}/g, map, found = {};
      while ((map = re.exec(t)) && !found.rogue) {
        var got = {};
        ["bully", "tactician", "rogue"].forEach(function (k, i) {
          var v = map[i + 1], d = v.charAt(0) === "`" ? [0, v.slice(1, -1)] : t.match(new RegExp("(?:^|[^\\w$])" + v.replace(/\$/g, "\\$") + "=`([^`]*)`"));
          if (d && /^(?:data:image|\/assets\/)/.test(d[1])) { got[k] = d[1]; }
        });
        if (got.bully && got.tactician && got.rogue) { found = got; } // the map of pictures, not some other per-class table
      }
      specIcons = found; redraw();
    }, function () { specIcons = {}; });
  }
  function specIcon(spec) {
    var name = esc(SPECS[spec] || ""), src = specIcons && specIcons[spec];
    if (src) { return "<img class='cico' src=\"" + esc(src) + "\" alt='' title='" + name + "'>"; }
    return spec ? "<span class='cdot' style='background:" + (SPEC_COLOR[spec] || "var(--muted)") + "' title='" + name + "'></span>" : "";
  }
  function warSignups(fam) {
    var o = { attack: null, defense: null };
    warsOf(fam).forEach(function (w) {
      var k = w.status !== "preparing" ? null : w.attackerId === fam.id ? "attack" : w.defenderId === fam.id ? "defense" : null;
      if (!k) { return; }
      var side = o[k] = o[k] || { foes: [], ids: {}, wars: [] };
      side.foes.push(nameOf(k === "attack" ? w.defender : w.attacker));
      side.wars.push(w);
      (w.registeredUsers || []).forEach(function (id) { side.ids[String(id)] = true; });
    });
    return o;
  }
  // ===== Personal: mission picker =====
  // The same picker as the Mission Reader bookmark: reads the Godfather bar's missions from the game's data ("getAvailableQuests"),
  // scores each by XP and cash per energy for the chosen goal. The goal is shared with the bookmark (localStorage "mr-reader").
  // The list stays in memory after leaving the bar, marked as from the last visit.
  var MQ_NAMES = { old_man: "Old Man", cookie: "Cookie", agatha: "Agatha", sean: "Sean", vincenzo: "Vincenzo", velvet: "Velvet Kiss", dwayne: "Dwayne", jose: "José", isabel: "Isabel", carlos: "Carlos", little_joe: "Little Joe", madam_chow: "Mihn", mei: "Amaya", wing: "Akuma", ah_keung: "Mr. Woo", suki: "Katara" };
  var MQ_MODES = { xp: { w: 1, label: "XP", title: "Best for XP" }, balanced: { w: 0.5, label: "Balanced", title: "Best balanced" }, cash: { w: 0, label: "Cash", title: "Best for cash" }, stats: { w: null, label: "Stats", title: "Best for stats" } };
  // Stats mode: what a mission adds to your stats per energy. Cash buys stat points at 1,500 each; XP is counted through levels,
  // one level being worth about LV_POINTS bought points (3 free points, plus being harder to hit for lower levels, minus the crit
  // chance a level spreads thin). So score = cash/e + xp/e × LV_POINTS × 1,500 / XP the next level needs. The game's level curve:
  // from level 9 up, level L to L+1 takes 0.55 × L^(2.6064 + 0.01349 × ln L) XP.
  var LV_POINTS = 33, STAT_PRICE = 1500, XP_LOW = [0, 0, 5, 11, 24, 48, 90, 156, 253, 389];
  function xpStep(L) { return L < 9 ? XP_LOW[L + 1] - XP_LOW[L] : 0.55 * Math.pow(L, 2.6064 + 0.01349 * Math.log(L)); }
  function levelOfXp(xp) { var L = 1, need = 0; while (L < 2000 && Math.floor(need + xpStep(L)) <= xp) { need += xpStep(L); L++; } return L; }
  function statsXpWeight() {
    var me = duelMe(), L = me && typeof me.xp === "number" ? levelOfXp(me.xp) : 0;
    return L ? { L: L, k: LV_POINTS * STAT_PRICE / xpStep(L) } : null;
  }
  var MQ_TIERS = { cash: ["Item", "", false], gold1: ["Gold", "#c9961a", false], gold2: ["Gold II", "#c9961a", false], gold3: ["Gold III", "#c9961a", false], epic1: ["Epic", "#e0524f", true], epic2: ["Epic II", "#e0524f", true], legendary: ["Legendary", "#9b5fd0", true], unique: ["Unique", "#2fa3d6", true] };
  var missions = [], mqItems = null, mqItemsLoading = false, mqGen = null, mqGenLoading = false;
  function mqNice(g) { return MQ_NAMES[g] || String(g || "Mission").split("_").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }
  function mqIsQuest(q) { return !!q && typeof q === "object" && typeof q.energy === "number" && (typeof q.xp === "number" || typeof q.cash === "number"); }
  function mqPick(d, depth) {
    if (Array.isArray(d)) { return d.filter(mqIsQuest); }
    if (d && typeof d === "object" && depth < 3) { for (var k in d) { var r = mqPick(d[k], depth + 1); if (r.length) { return r; } } }
    return [];
  }
  function readMissions() {
    var q = client && client.getQueryCache().find({ queryKey: ["getAvailableQuests"] }), got = q ? mqPick(q.state.data, 0) : [];
    if (!got.length) { return; }
    var gold = mqGold(got);
    missions = got.map(function (m) {
      return { id: m.id, name: mqNice(m.giver), energy: m.energy, xp: m.xp || 0, cash: m.cash || 0, gold: +m.gold > 0 ? +m.gold : gold[m.id] || 0, item: m.item && m.item.id ? { id: String(m.item.id), tier: m.item.tier || "", raw: m.item } : null };
    }).filter(function (m) { return m.energy > 0; });
    if (missions.some(function (m) { return m.item; })) { loadMqItems(); }
  }
  // Gold per mission id, from the game's own mission code run on your character ({} until that code is loaded, or if it doesn't match).
  function mqGold(got) {
    var me = duelMe(), out = {};
    if (!mqGen) { loadMqGen(); return out; }
    if (!me || me.id == null || typeof me.questsCompleted !== "number") { return out; }
    try {
      var mine = mqGen(me, Date.now()) || [], byId = {};
      mine.forEach(function (m) { if (m && m.id != null) { byId[m.id] = m; } });
      got.forEach(function (m) { var g = byId[m.id]; if (g && +g.gold > 0) { out[m.id] = Math.round(+g.gold); } });
    } catch (e) {}
    return out;
  }
  function loadMqGen() {
    if (mqGen || mqGenLoading) { return; }
    var idx = performance.getEntriesByType("resource").map(function (e) { return e.name; }).filter(function (n) { return /\/assets\/index-[\w-]+\.js/.test(n); })[0];
    if (!idx) { return; }
    mqGenLoading = true;
    fetch(idx).then(function (r) { return r.text(); }).then(function (t) {
      var m = t.match(/(?:^|[^\w-])(getAvailableQuests-[\w-]+\.js)/);
      if (!m) { throw new Error("no mission file"); }
      return import(idx.replace(/index-[\w-]+\.js.*$/, m[1]));
    }).then(function (mod) {
      Object.keys(mod).forEach(function (k) { var f = mod[k]; if (typeof f === "function" && /questsCompleted/.test(String(f)) && /missionBooster/.test(String(f))) { mqGen = f; } });
      if (mqGen) { mqGenLoading = false; readMissions(); redraw(); }
    }).catch(function () {}); // failed: stays loading, so it isn't tried again on every redraw
  }
  // Item names and pictures come from the game's own item table, in its ItemImg script file.
  function loadMqItems() {
    if (mqItems || mqItemsLoading) { return; }
    mqItemsLoading = true;
    duelTools().then(function (k) {
      var map = {};
      Object.keys(k.table).forEach(function (id) { var d = k.table[id]; if (d && (d.name || d.img)) { map[id] = { name: d.name, img: d.img }; } });
      mqItems = map; redraw();
    }, function () { mqItems = {}; });
  }
  function mqItemInfo(it) {
    var def = mqItems && mqItems[it.id] || {}, tier = MQ_TIERS[it.tier] || [it.tier ? mqNice(it.tier) : "Item", "", false];
    return { name: def.name || mqNice(it.id), img: def.img || "", label: tier[0], color: tier[1] || "var(--muted)", rare: tier[2] };
  }
  // Is a mission's item worth having? It's rated like a fight: you with the item against you as you are now, with the game's own
  // fight code. Each side's strength is its life × its average hit on the other (hit chance, dodge, crits, extra shots), so the rating
  // is how much stronger the item makes you. Equipment is rated against what's in that slot, a weapon against the one you fight with
  // (the game always fights with your best), a skill or accessory as an extra in your combat grid, food as if you ate it now.
  // Stuns, heals and thrown items aren't in the rating; their stats are still listed. The item table and the game's own
  // "compared with what you have" stats are worked out the way the game's item card does it (itemDelta).
  var itemKit = null, itemKitLoading = false, itemKitError = "", itemRates = {}, ITEM_RATE_MIN = 0.005;
  var ITEM_STAT_NAMES = { attack: "attack", endurance: "endurance", luck: "luck", toughness: "toughness", attackBuffPerc: "attack", enduranceBuffPerc: "endurance", luckBuffPerc: "luck", toughnessBuffPerc: "toughness",
    minDamage: "min damage", maxDamage: "max damage", accuracy: "accuracy", accuracyBuffPerc: "accuracy", critChanceBuffPerc: "crit chance", critDamageBuffPerc: "crit damage", damageBuffPerc: "damage",
    defenseBuffPerc: "defense", damageResistancePerc: "damage resistance", dodgeBuffPerc: "dodge", hitChanceReductionPerc: "harder to hit", doubleShotChanceBuffPerc: "extra shot", firstBlowBuffPerc: "first strike",
    healBuffPerc: "healing", damageVsBullyPerc: "damage vs bullies", damageVsTacticianPerc: "damage vs tacticians", damageVsRoguePerc: "damage vs rogues", stunChancePerc: "stun chance",
    healOnAttackChancePerc: "heal-on-hit chance", healOnAttackPerc: "heal on hit", explosionResistancePerc: "explosion resistance" };
  var ITEM_STAT_SKIP = { durationDays: 1, usedAt: 1, accuracyDebuffRounds: 1, damageDebuffRounds: 1, defenseBuffRounds: 1 };
  function itemTools() {
    if (itemKit) { return Promise.resolve(itemKit); }
    return duelTools().then(function (k) {
      itemKit = { fight: k, table: k.table, deltaOf: function (item, me) { return itemDelta(k, item, me); } };
      return itemKit;
    });
  }
  // An item's stats minus those of what it would replace: the equipment in its slot, or for a weapon the one you fight with.
  function itemDelta(k, item, me) {
    var def = k.table[item.id], r = k.itemStats(item), old = null;
    if (def && def.type === "equipment") { var e = me.equipment && me.equipment[def.kind]; if (!e) { return r; } old = k.itemStats(e); }
    if (def && def.type === "weapon") { var w = k.weaponOf(me); if (!w || !(me.combat || []).some(function (x) { return x.item === w; })) { return r; } old = k.itemStats(w); }
    if (!old) { return r; }
    Object.keys(old).forEach(function (key) { var v = old[key]; if (v != null) { if (r[key] == null) { r[key] = 0; } r[key] -= v; if (r[key] === 0) { delete r[key]; } } });
    return r;
  }
  // You, with the item put where the game would use it. null for an item that isn't worn, eaten or in the combat grid.
  function meWithItem(def, me, item, at) {
    var c = Object.assign({}, me, { id: "syn-item-check" });
    if (def.type === "equipment") { c.equipment = Object.assign({}, me.equipment); c.equipment[def.kind] = item; return c; }
    if (def.type === "food") { c.food = (me.food || []).concat([{ item: Object.assign({}, item, { usedAt: new Date(at).getTime() }) }]); return c; }
    if (def.type === "weapon" || def.type === "skill" || def.type === "accessory" || def.type === "consumable" && def.kind === "ammo") { c.combat = (me.combat || []).concat([{ x: -1, y: -1, item: item }]); return c; }
    return null;
  }
  function itemStatText(k, v) {
    var name = ITEM_STAT_NAMES[k] || k.replace(/Perc$|Buff/g, "").replace(/([A-Z])/g, " $1").toLowerCase().trim();
    var n = /Perc$/.test(k) || k === "accuracy" ? +(Math.abs(v) * 100).toFixed(1) + "%" : Math.abs(Math.round(v)).toLocaleString("en-US");
    return (v > 0 ? "+" : "−") + n + " " + name;
  }
  // {gain: how much stronger (0.04 = 4%), changes: ["+120 attack", ...], days, kind, slot, unused} or {error}.
  function itemRating(item) {
    var me = duelMe();
    if (!me || !itemKit) { return null; }
    var key = JSON.stringify([item, me.xp, me.attack, me.endurance, me.luck, me.toughness, me.equipment, me.combat, me.food, Math.floor(Date.now() / 6e5)]);
    if (itemRates[key]) { return itemRates[key]; }
    var kit = itemKit.fight, at = new Date(), def = itemKit.table[item.id], r = { changes: [], days: 0, kind: def ? def.type : "", slot: def && def.kind ? String(def.kind).replace(/_/g, " ") : "" };
    try {
      if (!def) { throw new Error("the game doesn't know this item"); }
      var d = itemKit.deltaOf(item, me) || {}, order = ["attack", "endurance", "luck", "toughness"];
      Object.keys(d).sort(function (a, b) { var i = order.indexOf(a), j = order.indexOf(b); return (i < 0 ? 9 : i) - (j < 0 ? 9 : j); }).forEach(function (k) {
        if (k === "durationDays") { r.days = d[k]; }
        if (!ITEM_STAT_SKIP[k] && typeof d[k] === "number" && d[k]) { r.changes.push(itemStatText(k, d[k])); }
      });
      var two = meWithItem(def, me, item, at);
      if (two) {
        var now = kit.fighter(me, at), next = kit.fighter(two, at);
        r.gain = next.life * hitDice(kit, next, now).avg / (now.life * hitDice(kit, now, next).avg) - 1;
        r.unused = def.type === "weapon" && next.weapon !== item; // the game would keep fighting with your current weapon
      }
    } catch (e) { r.error = String(e && e.message || e); }
    if (Object.keys(itemRates).length > 20) { itemRates = {}; }
    itemRates[key] = r;
    return r;
  }
  function itemRateHtml(it) {
    if (!it.raw || typeof it.raw !== "object") { return ""; }
    if (!itemKit && !itemKitError) {
      if (!itemKitLoading) { itemKitLoading = true; itemTools().then(function () { itemKitLoading = false; redraw(); }, function (e) { itemKitLoading = false; itemKitError = String(e && e.message || e); redraw(); }); }
      return "<div class='mqrate'>Checking it against your stats…</div>";
    }
    var r = itemKitError ? { error: itemKitError } : itemRating(it.raw);
    if (!r) { return ""; }
    if (r.error) { return "<div class='mqrate'>Couldn't check this item: " + esc(r.error) + ".</div>"; }
    var g = r.gain, pct = g != null ? +(Math.abs(g) * 100).toFixed(1) + "%" : "", yours = r.kind === "equipment" && r.slot ? "your " + r.slot : r.kind === "weapon" ? "your weapon" : "what you have", cls = "", txt;
    if (g == null) { txt = "Not rated: it isn't worn or used in fights"; }
    else if (r.unused) { cls = "down"; txt = "▼ Not worth it: your weapon is better"; }
    else if (g >= ITEM_RATE_MIN) { cls = "up"; txt = "▲ Worth it: +" + pct + " stronger" + (r.days ? " for " + r.days + " day" + (r.days === 1 ? "" : "s") : ""); }
    else if (g <= -ITEM_RATE_MIN) { cls = "down"; txt = "▼ Not worth it: " + (r.kind === "food" ? "−" + pct + " weaker" : yours + " is better (−" + pct + ")"); }
    else { txt = "≈ About the same as " + (r.kind === "food" ? "now" : yours); }
    var tip = "You with this item against you as you are now, with the game's fight code: life × average hit. " + (r.kind === "food" ? "As if you ate it now, on top of the food you have going. " : r.kind === "equipment" ? "Compared with " + yours + ". " : r.kind === "weapon" ? "Compared with the weapon you fight with" + (r.unused ? ", which the game would keep using. " : ". ") : "") + "Stuns, heals and thrown items aren't counted.";
    return "<div class='mqrate" + (cls ? " " + cls : "") + "' title=\"" + esc(tip) + "\"><b>" + esc(txt) + "</b>" + (r.changes.length ? "<span>" + esc((r.kind === "equipment" || r.kind === "weapon" ? "Against " + yours + ": " : "") + r.changes.join(" · ")) + "</span>" : "") + "</div>";
  }
  function mqMode() { try { var m = JSON.parse(localStorage.getItem("mr-reader") || "{}").mode; return MQ_MODES[m] ? m : "balanced"; } catch (e) { return "balanced"; } }
  function setMqMode(mode) { try { var o = JSON.parse(localStorage.getItem("mr-reader") || "{}"); o.mode = mode; localStorage.setItem("mr-reader", JSON.stringify(o)); } catch (e) {} }
  function mqRank(mode) {
    var w = MQ_MODES[mode].w, maxX = 0, maxC = 0, maxV = 0, r = { bx: null, bc: null, bs: null }, sw = w === null ? statsXpWeight() : null;
    if (w === null && !sw) { w = 0.5; } // your level isn't known yet: rank as Balanced until it is
    missions.forEach(function (m) { m.xpr = m.xp / m.energy; m.cr = m.cash / m.energy; m.val = sw ? m.cr + sw.k * m.xpr : 0; maxX = Math.max(maxX, m.xpr); maxC = Math.max(maxC, m.cr); maxV = Math.max(maxV, m.val); });
    r.sw = sw;
    missions.forEach(function (m) {
      m.score = sw ? (maxV ? m.val / maxV * 100 : 0) : (w * (maxX ? m.xpr / maxX : 0) + (1 - w) * (maxC ? m.cr / maxC : 0)) * 100;
      if (!r.bx || m.xpr > r.bx.xpr) { r.bx = m; }
      if (!r.bc || m.cr > r.bc.cr) { r.bc = m; }
      if (!r.bs || m.score > r.bs.score) { r.bs = m; }
    });
    return r;
  }
  // The running mission, from the game's data ("getActiveQuest"): {questId, startedAt, data: {seconds}}. Seconds left, or null when none is running.
  function missionRunning() {
    var q = client && client.getQueryCache().find({ queryKey: ["getActiveQuest"] }), d = q && q.state.data;
    if (!d || !d.data || typeof d.data.seconds !== "number" || !d.startedAt) { return null; }
    var m = missions.filter(function (x) { return x.id != null && x.id === d.questId; })[0];
    return { left: Math.max(0, Math.ceil(d.data.seconds - (Date.now() - new Date(d.startedAt).getTime()) / 1000)), total: d.data.seconds, name: m ? m.name : d.data.giver ? mqNice(d.data.giver) : "" };
  }
  function missionKey() { var me = duelMe(); return me ? me.energy : ""; }
  function missionState() { var run = missionRunning(); return !run ? "" : (run.left ? "running" : "ready") + run.name; }
  function missionBarHtml() {
    var run = missionRunning();
    if (!run) { return ""; }
    return "<a class='mrun" + (run.left ? "" : " ready") + "' href='" + BAR + "' title='Open the Godfather bar'><i class='mfill' style='width:" + missionPct(run) + "%'></i><span class='mtxt'>" + (run.left ? "⏱ " : "✅ ") + esc(run.name || "Mission") + "</span><b class='mleft'>" + missionLeftText(run) + "</b></a>";
  }
  function missionPct(run) { return run.left && run.total > 0 ? Math.max(0, Math.min(100, run.left / run.total * 100)).toFixed(1) : 100; }
  function missionLeftText(run) { return run.left ? clockText(run.left) + " · " + clock(Date.now() + run.left * 1000) : "ready"; }
  function updateMissionBar() {
    if (!box) { return; }
    var run = missionRunning(), fill = box.querySelector(".mfill"), left = box.querySelector(".mleft"), chip = box.querySelector(".mrunchip");
    if (!run) { return; }
    if (fill) { fill.style.width = missionPct(run) + "%"; }
    if (left) { left.textContent = missionLeftText(run); }
    if (chip) { chip.textContent = run.left ? clockText(run.left) : "ready"; }
  }
  setInterval(updateMissionBar, 1000);
  function clockText(sec) { return sec >= 3600 ? leftText(sec * 1000) : Math.floor(sec / 60) + ":" + ("0" + sec % 60).slice(-2); }
  // Energy goes up by 1 every 13 minutes by the clock: at :00, :13, :26, :39 and :52 of each hour (UTC minutes, the same in most time zones).
  var ENERGY_STEP = 13;
  function energyTickAfter(t) {
    var d = new Date(t), next = Math.ceil((d.getUTCMinutes() + 1) / ENERGY_STEP) * ENERGY_STEP;
    if (next >= 60) { d.setUTCHours(d.getUTCHours() + 1, 0, 0, 0); } else { d.setUTCMinutes(next, 0, 0); }
    return d.getTime();
  }
  // When there's enough energy for `cost`: the time of the tick that gets there.
  function energyReadyAt(have, cost) {
    var t = Date.now(), n = Math.ceil(cost - have - 1e-9);
    for (var i = 0; i < n; i++) { t = energyTickAfter(t); }
    return t;
  }
  function missionStatusHtml(best) {
    var me = duelMe(), h = "";
    if (me && typeof me.energy === "number" && best) {
      var have = me.energy, short = best.energy - have;
      h += "<div class='mqstat" + (short > 0 ? " warn" : "") + "'>⚡ Energy <b>" + have.toFixed(1) + "</b> · " + esc(best.name) + " needs <b>" + best.energy + "</b>"
        + (short > 0 ? ": short by <b>" + short.toFixed(1) + "</b>, enough in <b>" + leftText(energyReadyAt(have, best.energy) - Date.now()) + "</b> (" + clock(energyReadyAt(have, best.energy)) + ")" + (me.familyDrinks > 0 ? ". A free family drink gives +20" : "")
          : ", enough for <b>" + Math.floor(have / best.energy + 1e-9) + "</b> run" + (Math.floor(have / best.energy + 1e-9) === 1 ? "" : "s")) + "</div>";
    }
    return h;
  }
  // Missions with gold: about 1 in 10 has some since Nov 9 (energy × 10 × 0.75–1.25 gold), so they're pointed out (not scored: gold buys things cash can't).
  function mqGoldLine() {
    var g = missions.filter(function (m) { return m.gold; }).sort(function (a, b) { return b.gold - a.gold; });
    return g.length ? "<div class='mqgold'>🪙 Gold mission" + (g.length > 1 ? "s" : "") + ": " + g.map(function (m) { return "<b>" + esc(m.name) + "</b> gives <b>" + m.gold + " gold</b>"; }).join(" · ") + "</div>" : "";
  }
  function mqBadge(it) { return "<span class='ib" + (it.rare ? " rare" : "") + "' style='--c:" + it.color + "'>" + esc(it.label) + "</span>"; }
  function missionHtml() {
    var onBar = lastPath === BAR, mode = mqMode(), fmt = function (v) { return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
    var link = "<a class='golink' href='" + BAR + "'>Open the Godfather bar</a>";
    if (!missions.length) { return "<div class='mqnote' style='font-size:13px;margin-top:12px'>" + (onBar ? "Waiting for the missions to load…" : link + " to see the best mission.") + "</div>"; }
    var r = mqRank(mode), h = "<div class='mqhead'><span class='t grow'>" + MQ_MODES[mode].title + "</span><span class='seg'>" + Object.keys(MQ_MODES).map(function (k) {
      return "<button type='button' data-mqmode='" + k + "'" + (k === mode ? " class='on'" : "") + ">" + MQ_MODES[k].label + "</button>";
    }).join("") + "</span></div><div class='pick'>" + esc(r.bs.name) + "</div>" + missionStatusHtml(r.bs)
      + "<div class='lead'>Most XP per energy: <b class='x'>" + esc(r.bx.name) + "</b> · Most cash per energy: <b class='c'>" + esc(r.bc.name) + "</b></div>"
      + mqGoldLine()
      + (mode === "stats" ? "<div class='mqnote' style='margin:2px 0 6px'>" + (r.sw ? "Score = cash/E + XP/E × " + r.sw.k.toFixed(2) + ". At level " + r.sw.L + " a level is worth about " + LV_POINTS + " stat points (" + (LV_POINTS * STAT_PRICE).toLocaleString("en-US") + " cash) and takes " + Math.round(xpStep(r.sw.L)).toLocaleString("en-US") + " XP." + (function () { var tie = missions.filter(function (m) { return m !== r.bs && m.score >= 98; }).map(function (m) { return m.name; }); return tie.length ? " " + r.bs.name + " and " + tie.join(" and ") + " are practically tied: pick either." : ""; })() : "Your level isn't known yet, so this ranks like Balanced for now.") + "</div>" : "")
      + "<table class='mq'><thead><tr><th>Mission</th><th>Energy</th><th>XP/E</th><th>Cash/E</th><th>Score</th></tr></thead><tbody>";
    var meNow = duelMe(), energyNow = meNow && typeof meNow.energy === "number" ? meNow.energy : null;
    missions.forEach(function (m) {
      var it = m.item ? mqItemInfo(m.item) : null;
      h += "<tr class='" + (m === r.bs ? "best" : "") + (it && it.rare ? " rare" : "") + (m.gold ? " gold" : "") + "'" + (it ? " style='--c:" + it.color + "'" : "") + "><td><span class='nm'>" + esc(m.name) + "</span>"
        + (m.gold ? "<span class='gb' title='This mission also gives " + m.gold + " gold'>🪙 +" + m.gold + " gold</span>" : "")
        + (it ? mqBadge(it) + "<div class='mqitem'>" + (it.img ? "<img src='" + esc(it.img) + "' alt=''>" : "") + "<span>" + esc(it.name) + "</span></div>" + itemRateHtml(m.item) : "")
        + "</td><td" + (energyNow != null && m.energy > energyNow ? " style='color:#e8c46a' title='Enough energy in " + leftText(energyReadyAt(energyNow, m.energy) - Date.now()) + "'" : "") + ">" + m.energy + "</td><td class='" + (m === r.bx ? "x" : "") + "'>" + fmt(m.xpr) + "</td><td class='" + (m === r.bc ? "c" : "") + "'>" + fmt(m.cr) + "</td><td class='sc'>" + Math.round(m.score) + "</td></tr>";
    });
    return h + "</tbody></table>" + (onBar ? "" : "<div class='mqnote'>From your last visit. " + link + " for the current missions.</div>");
  }

  // ===== Police odds =====
  // Counts how often the police or SWAT show up, only reading what the game already does. After a fight is claimed (a mission
  // that ends in a fight, a duel, a gang war fight, …) the game asks its server whether the police come and writes the answer
  // into its "police" query with setQueryData: {encounter: {id, type: "police" | "swat", badges, opponent} | null, replay, effect}.
  // Every such write outside the police page is one check. The fight before it is told by the page it was on, and for a mission by
  // the mission that was running last. The police fight's result comes later as replay {id, won, effect: {kind, value}, …}.
  // s.police = {since, checks: [{at, k: kind, g: giver, e: "police" | "swat" | 0}], fights: [{id, at, t: type, won, fx: kind, v}],
  // runs: {giver: missions finished}, cur: {id, giver}}. Missions finished come from the running mission ("getActiveQuest") changing.
  var POLICE_KEEP = 1500, policeSub = null, policeSeen = {}, lastEnc = null;
  var POLICE_KINDS = { duel: "Duels", gangwar: "Gang war", survival: "Survival", wanted: "Wanted", mission: "Missions", other: "Other fights" };
  function policeKind(path) {
    var p = String(path || "");
    return /^\/game\/duel\/survival/.test(p) ? "survival" : /^\/game\/(duel|wanted)\b/.test(p) && /wanted/.test(p) ? "wanted" : /^\/game\/duel\b/.test(p) ? "duel"
      : /^\/game\/gangwar\b/.test(p) ? "gangwar" : /^\/game\/(godfather|bar|quest|mission|city)\b/.test(p) || /fight/.test(p) && !/gangwar|duel/.test(p) ? "mission" : "other";
  }
  function policeStore(s) { return s.police = s.police || { since: Date.now(), winsFrom: Date.now(), checks: [], fights: [], runs: {}, cur: null }; }
  // Before 2.60 every fight was a check, lost ones too, and only gang war noted wins (w). Since then a lost fight is left out and a won
  // one carries w: true, but a check whose result can't be told has no w and still counts. So s.police.winsFrom = when this panel began
  // noting wins: the first won check outside gang war (or now, when there's none yet), set once. Checks before it without w were
  // fights won or lost, and they don't count. Gang war counts only wins, as before.
  function policeWinsFrom(pd) { var f = (pd.checks || []).filter(function (x) { return x.k !== "gangwar" && x.w === true; })[0]; return f ? f.at : Date.now(); }
  function policeCounted(pd, x) { return x.w === true || x.w !== false && x.k !== "gangwar" && x.at >= (pd.winsFrom || 0); }
  function policeWatch() {
    if (!client) { return; }
    if (!policeSub) {
      policeSub = client.getQueryCache().subscribe(function (ev) {
        try {
          var q = ev && ev.query;
          if (!q || ev.type !== "updated" || !q.queryKey || q.queryKey[0] !== "police" || !ev.action || ev.action.type !== "success") { return; }
          policeSeen.at = Date.now();
          notePolice(ev.action.data !== undefined ? ev.action.data : q.state.data, !!ev.action.manual);
        } catch (e) {}
      });
    }
    // Missions finished: the running mission changed or ended.
    var aq = client.getQueryCache().find({ queryKey: ["getActiveQuest"] }), d = aq && aq.state.data, id = d && d.questId != null ? String(d.questId) + "@" + d.startedAt : null;
    var s = load(), pd = s.police, cur = pd && pd.cur;
    if (pd && pd.winsFrom == null) { pd.winsFrom = policeWinsFrom(pd); save(s); }
    if ((cur ? cur.id : null) === id || aq && aq.state.status !== "success") { return; }
    pd = policeStore(s);
    if (cur && cur.giver) { pd.runs[cur.giver] = (pd.runs[cur.giver] || 0) + 1; pd.last = { giver: cur.giver, at: Date.now() }; }
    pd.cur = id ? { id: id, giver: d.data && d.data.giver || "" } : null;
    save(s);
  }
  // Did you win the fight that was just claimed? The fight pages get their fight from the game's router (mission fights, survival, …)
  // or its data cache (duels), and the fight's events end with one that names the winners. true / false, or null when it can't be told.
  function fightWonNow() {
    var me = duelMe(), ids = [ACCT, me && me.id].filter(function (x) { return x != null; }).map(String);
    if (!ids.length) { return null; }
    function inEvents(ev) {
      if (!Array.isArray(ev)) { return null; }
      for (var i = ev.length - 1; i >= 0; i--) {
        var w = ev[i] && ev[i].winners;
        if (Array.isArray(w)) { return w.some(function (x) { return ids.indexOf(String(x)) >= 0; }); }
      }
      return null;
    }
    function find(o, depth) {
      if (!o || typeof o !== "object" || depth > 3) { return null; }
      var r = inEvents(o.events);
      // A loss only counts as one when you're in that fight at all (so a different id can't hide every fight).
      if (r === false) { var j = JSON.stringify(o); if (!ids.some(function (x) { return j.indexOf(x) >= 0; })) { r = null; } }
      if (r !== null) { return r; }
      for (var k in o) { if (o[k] && typeof o[k] === "object" && !Array.isArray(o[k])) { r = find(o[k], depth + 1); if (r !== null) { return r; } } }
      return null;
    }
    try {
      var rt = window.__TSR_ROUTER__, ms = rt && rt.state && rt.state.matches || [];
      for (var i = ms.length - 1; i >= 0; i--) { var r = find(ms[i].loaderData, 0); if (r !== null) { return r; } }
      var best = null;
      client.getQueryCache().findAll({ queryKey: ["getDuelFn"] }).forEach(function (q) { if (q.state.data && (!best || q.state.dataUpdatedAt > best.state.dataUpdatedAt)) { best = q; } });
      if (best && Date.now() - best.state.dataUpdatedAt < 30 * 60000) { var d = find(best.state.data, 0); if (d !== null) { return d; } }
    } catch (e) {}
    return null;
  }
  function notePolice(data, manual) {
    if (!data || typeof data !== "object") { return; }
    var s = load(), pd = policeStore(s), changed = false, now = Date.now(), enc = data.encounter, rp = data.replay;
    if (enc && enc.id != null) { lastEnc = { id: String(enc.id), type: enc.type === "swat" ? "swat" : "police" }; }
    // A check: written by the game right after a fight was claimed (not by the police page itself).
    if (manual && !/^\/game\/police\b/.test(location.pathname)) {
      var k = policeKind(location.pathname || lastPath), g = "";
      if (k === "mission" || k === "other") { var l = pd.last; if (l && now - l.at < 15 * 60000) { g = l.giver; k = "mission"; } }
      var ck = { at: now, k: k, g: g, e: enc ? (enc.type === "swat" ? "swat" : "police") : 0 };
      if (enc && enc.id != null) { ck.id = String(enc.id); }
      // Only won fights count (the police never come after a lost one). Gang war: the game's saved last gang war fight says it.
      var won = fightWonNow();
      if (k === "gangwar") {
        var gw = client.getQueryCache().find({ queryKey: ["city", "gangwar"] }), lf = gw && gw.state.data && gw.state.data.lastFight;
        if (lf && typeof lf.won === "boolean" && (!lf.foughtAt || now - new Date(lf.foughtAt).getTime() < 30 * 60000)) { won = lf.won; }
      }
      if (won === false && !enc) { return; } // a lost fight: not counted (police after a loss would still be, to be safe)
      if (won === true) { ck.w = true; }
      // The same police still waiting (not fought or escaped yet) is not a new one.
      var prev = pd.checks[pd.checks.length - 1];
      if (!(ck.id && prev && prev.id === ck.id)) { pd.checks.push(ck); pd.checks = pd.checks.slice(-POLICE_KEEP); changed = true; }
    }
    if (rp && rp.id != null && rp.foughtAt && !pd.fights.some(function (f) { return f.id === String(rp.id); })) {
      var fx = rp.effect && rp.effect.kind ? rp.effect : null;
      pd.fights.push({ id: String(rp.id), at: now, t: lastEnc ? lastEnc.type : "", won: !!rp.won, fx: fx ? fx.kind : "", v: fx ? +fx.value || 0 : 0 });
      pd.fights = pd.fights.slice(-POLICE_KEEP); changed = true;
    }
    if (changed) { save(s); redraw(); }
  }
  // Family police odds: once a day each panel sends its own counts to the family's bucket (a Google Sheet web app, see
  // tools/police-bucket.gs) and reads the family totals back. Sent: a scrambled account id (SHA-256 of the game id, not
  // reversible to a name), counts per kind [fights, police, SWAT] and mission XP boosts. Each account has one row there that its
  // next send replaces, so nothing counts twice. s.policeShare = {off, sentAt, tryAt, fam: totals, famAt, famTry}.
  var POLICE_BUCKET = "https://script.google.com/macros/s/AKfycbw8Vb7iC_D2Ik8ApXl-PRAz1WVKqAlz8B3oJkwl2uTXwC7rlSMaImi3voAcn0rZEITc/exec";
  var POLICE_SEND_EVERY = 24 * 3600000, POLICE_FAM_EVERY = 6 * 3600000, POLICE_RETRY = 3600000, policeBusy = false;
  function policeCounts(pd) {
    var k = { gangwar: [0, 0, 0], duel: [0, 0, 0], mission: [0, 0, 0], survival: [0, 0, 0], wanted: [0, 0, 0] };
    (pd.checks || []).forEach(function (x) {
      var r = k[x.k === "other" ? "mission" : x.k];
      if (!r || !policeCounted(pd, x)) { return; }
      r[0]++; if (x.e === "police") { r[1]++; } if (x.e === "swat") { r[2]++; }
    });
    var xp = (pd.fights || []).filter(function (f) { return f.won && f.fx === "mission_xp" && f.v > 0; }).length;
    return { k: k, xp: xp };
  }
  function policeShareSet(s, f) { var x = load(); x.policeShare = x.policeShare || {}; f(x.policeShare); save(x); }
  function policeShareTick() {
    if (policeBusy || !ACCT || !window.fetch) { return; }
    var s = load(), sh = s.policeShare || {}, pd = s.police, now = Date.now(), acct = ACCT;
    if (!sh.off && pd && pd.checks && pd.checks.length && now - (sh.sentAt || 0) > POLICE_SEND_EVERY && now > (sh.tryAt || 0) && window.crypto && crypto.subtle) {
      policeBusy = true;
      policeShareSet(s, function (x) { x.tryAt = now + POLICE_RETRY; });
      var c = policeCounts(pd);
      crypto.subtle.digest("SHA-256", new TextEncoder().encode("syn-police:" + acct)).then(function (h) {
        var a = Array.prototype.map.call(new Uint8Array(h).slice(0, 8), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
        // text/plain keeps it a simple request (no preflight), which the sheet's web app accepts.
        return fetch(POLICE_BUCKET, { method: "POST", body: JSON.stringify({ a: a, since: pd.since || now, k: c.k, xp: c.xp }) });
      }).then(function (r) { return r.json(); }).then(function (r) {
        if (r && r.ok && ACCT === acct) { policeShareSet(null, function (x) { x.sentAt = Date.now(); x.famAt = 0; }); }
      }).catch(function () {}).then(function () { policeBusy = false; });
      return;
    }
    if (now - (sh.famAt || 0) > POLICE_FAM_EVERY && now > (sh.famTry || 0)) {
      policeBusy = true;
      policeShareSet(s, function (x) { x.famTry = now + POLICE_RETRY; });
      fetch(POLICE_BUCKET).then(function (r) { return r.json(); }).then(function (t) {
        if (!t || typeof t.accounts !== "number" || !t.k || ACCT !== acct) { return; }
        policeShareSet(null, function (x) { x.fam = { accounts: t.accounts, xp: +t.xp || 0, k: t.k }; x.famAt = Date.now(); });
        redraw();
      }).catch(function () {}).then(function () { policeBusy = false; });
    }
  }
  // Police odds as small cards: one per kind of fight plus all fights, police and SWAT as a percentage of fights.
  // The full lists (with the likely ranges) only show when opened (s.policeOpen, the same for both sections).
  function pctText(hits, n) { if (!n) { return "–"; } var p = hits / n * 100; return (p && p < 10 ? p.toFixed(1) : Math.round(p)) + "%"; }
  function policeCardsHtml(rows) {
    return "<div class='pcards'>" + rows.map(function (r) {
      return "<div class='pcard" + (r.all ? " all" : "") + "' title='" + esc(r.label) + ": police " + r.p + " and SWAT " + r.w + " in " + r.n + " fights'><span class='pl'>" + esc(r.short || r.label) + "</span>"
        + "<div class='pr" + (r.p ? "" : " none") + "'><b>" + pctText(r.p, r.n) + "</b>police</div><div class='pr sw" + (r.w ? "" : " none") + "'><b>" + pctText(r.w, r.n) + "</b>SWAT</div>"
        + "<span class='pn'>" + r.n + " fight" + (r.n === 1 ? "" : "s") + "</span></div>";
    }).join("") + "</div>";
  }
  function policeMoreBtn(s) { return "<button type='button' class='pmore' data-polopen>" + (s.policeOpen ? "Hide lists ▴" : "Show lists ▾") + "</button>"; }
  function policeFamHtml(s) {
    var sh = s.policeShare || {}, t = sh.fam, h = "";
    if (t && t.accounts && t.k) {
      var rows = [["gangwar", "Gang war (wins)", "Gang war"], ["duel", "Duels"], ["mission", "Missions"], ["survival", "Survival"], ["wanted", "Wanted"]], all = [0, 0, 0], cards = [], list = "";
      h += "<div class='mqhead' style='margin-top:12px'><span class='t grow'>👨‍👩‍👦 Family police odds</span><span class='idle'>" + t.accounts + " account" + (t.accounts === 1 ? "" : "s") + "</span>" + (policeHidden(s, "fam") ? "" : policeMoreBtn(s)) + policeSwitch(s, "fam") + "</div>";
      if (policeHidden(s, "fam")) { return h + policeShareHtml(sh); }
      rows.forEach(function (o) {
        var r = Array.isArray(t.k[o[0]]) ? t.k[o[0]] : [0, 0, 0];
        for (var i = 0; i < 3; i++) { all[i] += +r[i] || 0; }
        cards.push({ label: o[1], short: o[2], n: +r[0], p: +r[1], w: +r[2] });
        if (r[0]) list += "<tr><td>" + o[1] + "</td><td>" + (+r[0]) + "</td><td>" + oddsText(+r[1], +r[0]) + "</td><td>" + oddsText(+r[2], +r[0]) + "</td></tr>";
      });
      cards.push({ label: "All fights", n: all[0], p: all[1], w: all[2], all: true });
      h += policeCardsHtml(cards);
      if (s.policeOpen) {
        h += "<table class='mq pol'><thead><tr><th>After</th><th>Fights</th><th>Police</th><th>SWAT</th></tr></thead><tbody>" + list
          + "<tr style='font-weight:700'><td><b>All fights</b></td><td>" + all[0] + "</td><td>" + oddsText(all[1], all[0]) + "</td><td>" + oddsText(all[2], all[0]) + "</td></tr></tbody></table>";
      }
      h += "<div class='mqnote'><b>Mission XP boost</b>: " + (s.policeOpen ? oddsText(+t.xp || 0, all[0]) + " fights" : pctText(+t.xp || 0, all[0]) + " of fights") + "</div>";
    }
    return h + policeShareHtml(sh);
  }
  function policeShareHtml(sh) {
    return "<div class='mqnote'>" + (sh.off ? "You're not sharing your police numbers with the family. <button type='button' class='inv' data-polshare='on'>Share</button>"
      : "Your police numbers go to the family total once a day (only the counts, no names). <button type='button' class='inv' data-polshare='off'>Stop sharing</button>") + "</div>";
  }
  // Show / hide switch for each police odds section (yours: "me", the family's: "fam"). Both are shown unless switched off.
  function policeHidden(s, k) { return !!(s.policeHide && s.policeHide[k]); }
  function policeSwitch(s, k) {
    var on = !policeHidden(s, k);
    return "<button type='button' class='swt" + (on ? " on" : "") + "' data-polshow='" + k + "' role='switch' aria-checked='" + on + "' title='" + (on ? "Hide" : "Show") + " these odds'><i></i></button>";
  }
  // Odds as "1 in N", with a 95% range (Wilson) so a few lucky hits don't look like a sure thing.
  function oddsText(hits, n) {
    if (!n) { return "–"; }
    if (!hits) { return "none yet in " + n; }
    var z = 1.96, p = hits / n, den = 1 + z * z / n, mid = (p + z * z / (2 * n)) / den, half = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den;
    var one = function (x) { return x > 0 ? Math.max(1, Math.round(1 / x)) : "∞"; };
    return "1 in " + one(p) + " <span class='idle'>(" + one(mid + half) + "–" + one(Math.max(0, mid - half)) + ")</span>";
  }
  function policeHtml() {
    var s = load(), pd = s.police;
    var h = "<div class='mqhead' style='margin-top:14px'><span class='t grow'>🚓 Police odds</span>" + policeSwitch(s, "me") + "</div>";
    if (policeHidden(s, "me")) { return h + policeFamHtml(s); }
    if (!pd || !pd.checks.length) {
      return h + "<div class='mqnote'>Counts how often the police and SWAT show up after fights you win (they never come after a lost one), and what they give. It starts counting with your next win; nothing to show yet.</div>" + policeFamHtml(s || {});
    }
    // Only won fights count (older fights, from before wins were noted, are left out: see policeCounted).
    var c = pd.checks.filter(function (x) { return policeCounted(pd, x); });
    var n = c.length, pol = c.filter(function (x) { return x.e === "police"; }).length, swat = c.filter(function (x) { return x.e === "swat"; }).length;
    if (!n) { return h + "<div class='mqnote'>Counts how often the police and SWAT show up after fights you win. Nothing to show yet.</div>" + policeFamHtml(s); }
    h = h.replace("</span><button", "</span>" + policeMoreBtn(s) + "<button");
    var list = "<table class='mq pol'><thead><tr><th>After</th><th>Fights</th><th>Police</th><th>SWAT</th></tr></thead><tbody>", cards = [];
    var rows = {}, order = ["gangwar", "duel", "mission", "survival", "wanted"];
    c.forEach(function (x) {
      var key = x.k === "other" ? "mission" : x.k;
      var r = rows[key] = rows[key] || { n: 0, p: 0, w: 0, label: key === "gangwar" ? "Gang war (wins)" : POLICE_KINDS[key] || key };
      r.n++; if (x.e === "police") { r.p++; } if (x.e === "swat") { r.w++; }
    });
    order.concat(Object.keys(rows).filter(function (k) { return order.indexOf(k) < 0; })).forEach(function (k) {
      var r = rows[k]; if (!r) { return; }
      cards.push({ label: r.label, short: k === "gangwar" ? "Gang war" : r.label, n: r.n, p: r.p, w: r.w });
      list += "<tr><td>" + esc(r.label) + "</td><td>" + r.n + "</td><td>" + oddsText(r.p, r.n) + "</td><td>" + oddsText(r.w, r.n) + "</td></tr>";
    });
    list += "<tr style='font-weight:700'><td><b>All fights</b></td><td>" + n + "</td><td>" + oddsText(pol, n) + "</td><td>" + oddsText(swat, n) + "</td></tr></tbody></table>";
    cards.push({ label: "All fights", n: n, p: pol, w: swat, all: true });
    h += policeCardsHtml(cards);
    if (!s.policeOpen) {
      var xpHits = (pd.fights || []).filter(function (f) { return f.won && f.fx === "mission_xp" && f.v > 0; }).length;
      return h + "<div class='mqnote'><b>Mission XP boost</b>: " + pctText(xpHits, n) + " of fights · counting since " + shortDay(pd.since) + "</div>" + policeFamHtml(s);
    }
    h += list;
    // What the police fights gave.
    var fights = pd.fights || [];
    if (fights.length) {
      var names = { mission_xp: "mission XP", mission_cash: "mission cash", duel_honor: "duel honor" }, out = {};
      fights.forEach(function (f) { var key = (f.t === "swat" ? "SWAT" : "Police") + " " + (f.won ? "won" : "lost") + (f.fx ? ": " + (f.v > 0 ? "+" : "") + f.v + "% " + (names[f.fx] || f.fx) : f.won ? ": badges / XP and cash" : ""); out[key] = (out[key] || 0) + 1; });
      var xp = fights.filter(function (f) { return f.won && f.fx === "mission_xp" && f.v > 0; }).length;
      h += "<div class='mqnote'>" + Object.keys(out).sort().map(function (k) { return esc(k) + " ×" + out[k]; }).join(" · ")
        + "<br><b>Mission XP boost</b>: " + oddsText(xp, n) + " fights</div>";
    }
    return h + "<div class='mqnote'>Counting since " + shortDay(pd.since) + ". 1 in N per won fight, with the likely range in brackets; it gets sharper with every police or SWAT that shows up (20–30 make a solid number).</div>" + policeFamHtml(s);
  }

  // ===== Personal: duel scan =====
  // Walks the player ranking around your place, loads each opponent the way the game's own compare screen does, and plays many
  // simulated fights with the game's fight rules (fightEngine) to get a win chance. Only reads: a fight is only ever started by you, in the game.
  // The real fight's dice are the server's, so this is a chance, not a prediction. Last scan: s.duelScan = {at, myRank, rows}.
  var DUEL_SIMS = 200, DUEL_RANGES = [10, 25, 50], DUEL_FAIL_MAX = 5, duelRange = 50, duelFilter = 70, duelState = null, duelKit = null;
  // The game's fight rules. Since the game update of Nov 2026 the game works fights out on its server, so these are a copy of its own
  // fight code (as it was on Nov 6, with the class balance patch of Dec 2: Bully dodge 9.1% → 7%, and a vest's damage reduction now
  // multiplies with the class's own instead of adding to it) and its dice. Your stats, items and weapon still come from the game's current files (dep), and
  // every real fight the game shows is checked against these rules (fightCheck), so a change on the game's side gets noticed.
  function FightDice(seed) { this.seed = seed; this.state = 0; this.reset(); }
  FightDice.prototype.reset = function () { this.state = typeof this.seed === "string" ? this.hashString(this.seed) : this.seed; return this.state; };
  FightDice.prototype.extend = function (t) { var n = typeof t === "string" ? this.hashString(t) : t; return new FightDice(this.state ^ n); };
  FightDice.prototype.hashString = function (e) { var t = 2166136261; for (var n = 0; n < e.length; n++) { t ^= e.charCodeAt(n); t = Math.imul(t, 16777619); } return t >>> 0; };
  FightDice.prototype.random = function () { var e = this.state += 1831565813; e = Math.imul(e ^ e >>> 15, e | 1); e ^= e + Math.imul(e ^ e >>> 7, e | 61); return ((e ^ e >>> 14) >>> 0) / 4294967296; };
  FightDice.prototype.prob = function (p) { return this.random() < p; };
  FightDice.prototype.draw = function (a) { if (!a.length) { throw new Error("Cannot pick from an empty array."); } return a[this.int(0, a.length - 1)]; };
  FightDice.prototype.shuffle = function (a) { var t = a.slice(); for (var i = t.length - 1; i > 0; i--) { var j = this.int(0, i), x = t[i]; t[i] = t[j]; t[j] = x; } return t; };
  FightDice.prototype.int = function (a, b) { var n = Math.ceil(a), r = Math.floor(b); return Math.floor(this.random() * (r - n + 1)) + n; };
  FightDice.prototype.float = function (a, b) { return this.random() * (b - a) + a; };
  // dep: charStats(character, at) and weapon(character) from the game's getCharacterStats / getCharacterWeapon files, and from its ItemImg
  // file the item table, itemStats(item) and inactive(entry, combat) (an item in the grid the game doesn't count).
  function fightEngine(dep) {
    var DODGE = { bully: 0.07, rogue: 0.101, tactician: 0.071 }, LEVEL_GAP = 50, LIFE = { tactician: 2, rogue: 3.85, bully: 4.4 };
    var THROW = { beforeFight: "fightThrowChance", beforeRound: "roundThrowChance", afterHit: "afterHitThrowChance", afterCrit: "afterCritThrowChance", lowHp: "throwOnLifeBelowPerc" };
    var n0 = function (v) { return v == null ? 0 : v; }, clamp01 = function (v) { return Math.max(0, Math.min(1, v)); };
    var raise = function (v, add, max) { return Math.max(v, Math.min(v + add, max)); };
    var luck = function (e) { return Math.ceil(e.luck * (1 + n0(e.luckBuffPerc))); };
    var critChance = function (e) { return Math.min(0.5, Math.max(0, luck(e) / (40.38 * e.level))) + n0(e.critChanceBuffPerc); };
    var attack = function (e) { return Math.ceil(e.attack * (1 + n0(e.attackBuffPerc))); };
    var power = function (e) { return (1 + n0(e.damageBuffPerc) - n0(e.damageDebuffPerc)) * 0.055 * attack(e); };
    var endurance = function (e) { return Math.ceil(e.endurance * (1 + n0(e.enduranceBuffPerc))); };
    var maxLife = function (e) { return Math.ceil(endurance(e) * (e.level + 1) * LIFE[e.spec]); };
    var classCut = function (spec) { return spec === "tactician" ? 0.1 : spec === "rogue" ? 0.25 : spec === "bully" ? 0.5 : undefined; };
    var toughness = function (e) { return Math.ceil(e.toughness * (1 + n0(e.toughnessBuffPerc))); };
    var resist = function (e) { return Math.min(0.4, Math.max(0, toughness(e) / (44.27 * e.level))) + n0(e.defenseBuffPerc) * (1 + classCut(e.spec)); };
    var miss = function (m, d) { return { damage: 0, isCrit: false, isDodged: !!d, isMiss: !!m }; };
    function TurnLimit() { this.message = "Combat exceeded its turn limit."; }
    TurnLimit.prototype = Object.create(Error.prototype);
    function stats(c) {
      var t = dep.charStats(c.character, c.at);
      if (!c.character.combat.some(function (x) { return x.item.id === c.weapon.id; })) { var w = dep.itemStats(c.weapon); Object.keys(w).forEach(function (k) { t[k] = n0(t[k]) + w[k]; }); }
      c.buffTimers.forEach(function (b) { if (!(b.roundsLeft <= 0)) { Object.keys(b.stats).forEach(function (k) { t[k] = n0(t[k]) + b.stats[k]; }); } });
      return t;
    }
    function damage(o) {
      var d = stats(o.attacker), f = stats(o.defender), s = o.using, rnd = o.rnd;
      if (s.id === "tnt") { var e = dep.itemStats(s); return { damage: Math.ceil(Math.max(0, maxLife(f) * n0(e.damagePerc) * (1 - n0(f.explosionResistancePerc) - n0(f.damageResistancePerc)))), isCrit: false, isDodged: false, isMiss: false }; }
      if (!rnd.prob(clamp01(n0(d.accuracy) + n0(d.accuracyBuffPerc) - n0(d.accuracyDebuffPerc) - n0(f.hitChanceReductionPerc)))) { return miss(true, false); }
      if (rnd.prob(clamp01(DODGE[o.defender.character.spec] + n0(f.dodgeBuffPerc)))) { return miss(false, true); }
      var sd = dep.table[s.id];
      if (!sd || sd.type !== "weapon") { throw new Error("Cannot compute damage with non-weapon item " + s.id); }
      var crit = rnd.prob(critChance(d) * (1 - resist(f))), mult = crit ? 2 + n0(d.critDamageBuffPerc) : 1, roll = rnd.int(s.minDamage, s.maxDamage);
      var vs = { bully: n0(d.damageVsBullyPerc), tactician: n0(d.damageVsTacticianPerc), rogue: n0(d.damageVsRoguePerc) }[f.spec];
      var raw = Math.round(power(d) * roll * mult * (1 + vs)) * ((1 - classCut(f.spec)) * (1 - n0(f.damageResistancePerc)) - n0(f.defenseBuffPerc));
      var gap = Math.max(0, f.level - d.level);
      return { damage: Math.round(Math.max(2, raw * (1 - gap / (gap + LEVEL_GAP)))), isCrit: crit, isDodged: false, isMiss: false };
    }
    function heal(target, st) { if (!st.healPerc) { return 0; } var n = stats(target); return Math.floor(maxLife(n) * (st.healPerc + n0(n.healBuffPerc))); }
    function tick(c, ev) {
      var adren = c.buffTimers.some(function (b) { return b.roundsLeft > 0 && b.stats.defenseBuffPerc; }), smoke = c.buffTimers.some(function (b) { return b.roundsLeft > 0 && b.stats.accuracyDebuffPerc; });
      c.buffTimers = c.buffTimers.map(function (b) { return Object.assign({}, b, { roundsLeft: b.roundsLeft - 1 }); }).filter(function (b) { return b.roundsLeft > 0; });
      if (adren) { ev.push({ type: "effect_update", to: c.character.id, effect: "adrenalin", roundsLeft: Math.max.apply(null, [0].concat(c.buffTimers.filter(function (b) { return b.stats.defenseBuffPerc; }).map(function (b) { return b.roundsLeft; }))) }); }
      if (smoke && !c.buffTimers.some(function (b) { return b.stats.accuracyDebuffPerc; })) { ev.push({ type: "effect_end", to: c.character.id, effect: "smoke" }); }
    }
    function use(from, target, item, rnd) {
      var i = dep.itemStats(item), o = { heal: 0, damage: 0 };
      if (i.healPerc) { var h = heal(target, i); target.life = raise(target.life, h, maxLife(stats(target))); o.heal += h; }
      if (i.damagePerc) { var d = damage({ attacker: from, defender: target, using: item, rnd: rnd }); target.life = Math.max(target.life - d.damage, 0); o.damage += d.damage; }
      var buff = function (k, rounds) { if (i[k]) { var st = {}; st[k] = i[k]; target.buffTimers.push({ stats: st, roundsLeft: rounds == null ? Infinity : rounds }); } };
      buff("accuracyDebuffPerc", i.accuracyDebuffRounds); buff("critChanceBuffPerc"); buff("critDamageBuffPerc"); buff("damageBuffPerc");
      buff("damageDebuffPerc", i.damageDebuffRounds); buff("defenseBuffPerc", i.defenseBuffRounds); buff("explosionResistancePerc");
      if (i.stunRounds) { target.stunnedRounds += i.stunRounds; }
      return o;
    }
    function throwItems(self, enemy, trigger, rnd) {
      var out = [], done = false, key = THROW[trigger];
      if (self.life <= 0) { return out; }
      var grid = self.character.combat;
      for (var k = 0; k < grid.length && !done; k++) {
        var m = grid[k];
        if (dep.inactive(m, grid)) { continue; }
        var def = dep.table[m.item.id];
        if (!def || def.type !== "consumable" || def.kind === "ammo") { continue; }
        var g = dep.itemStats(m.item)[key];
        if (!g || self.thrownItemIds.has(m.item.id) || !(trigger === "lowHp" ? self.life <= maxLife(stats(self)) * g : rnd.prob(g))) { continue; }
        self.thrownItemIds.add(m.item.id); done = true;
        var to = def.target === "self" ? self : enemy, r = use(self, to, m.item, rnd);
        out.push({ type: "consumable", from: self.character.id, to: to.character.id, damage: r.damage, heal: r.heal, thrown: m });
      }
      return out;
    }
    function turn(att, def, rnd, isAggressor, useConsumables) {
      var out = [], c = damage({ attacker: att, defender: def, rnd: rnd, using: att.weapon }), dmg = c.damage, landed = dmg > 0 && !c.isMiss && !c.isDodged;
      att.hasAttacked = true;
      var extra = stats(att).doubleShotChanceBuffPerc || 0, second = landed && def.life > dmg && extra > 0 && rnd.prob(extra) ? Math.max(1, Math.round(dmg * rnd.float(0.1, 0.2))) : 0;
      def.life = Math.max(def.life - dmg - second, 0);
      var stunP = stats(att).stunChancePerc || 0, stun = stunP > 0 && landed && def.life > 0 && rnd.prob(stunP);
      if (stun) { def.stunnedRounds += 1; }
      var st = stats(att), healP = st.healOnAttackChancePerc || 0, healed = healP > 0 && landed && rnd.prob(healP) ? Math.floor(maxLife(st) * n0(st.healOnAttackPerc)) : 0;
      if (healed > 0) { att.life = raise(att.life, healed, maxLife(st)); }
      var ev = { type: "attack", from: att.character.id, to: def.character.id, damage: dmg };
      if (second > 0) { ev.secondDamage = second; }
      ev.isCrit = c.isCrit; ev.isDodged = c.isDodged; ev.isMiss = c.isMiss;
      if (stun) { ev.isStun = stun; }
      if (healed > 0) { ev.heal = healed; }
      out.push(ev);
      if (def.life > 0 && !c.isMiss && !c.isDodged && (!isAggressor(def) || useConsumables)) {
        if (c.isCrit) { out.push.apply(out, throwItems(def, att, "afterCrit", rnd)); }
        out.push.apply(out, throwItems(def, att, "afterHit", rnd));
        out.push.apply(out, throwItems(def, att, "lowHp", rnd));
      }
      return out;
    }
    function round(aggressor, target, rnd, useConsumables, maxTurns) {
      var out = [], isAggressor = function (c) { return c.character.id == aggressor.character.id; };
      if (maxTurns == null) { maxTurns = Infinity; }
      if (useConsumables) { out.push.apply(out, throwItems(aggressor, target, "beforeFight", rnd)); }
      out.push.apply(out, throwItems(target, aggressor, "beforeFight", rnd));
      var a = stats(aggressor), b = stats(target), first = rnd.prob(0.5 + n0(a.firstBlowBuffPerc) - n0(b.firstBlowBuffPerc)), turns = 0;
      while (aggressor.life > 0 && target.life > 0) {
        if (++turns > maxTurns) { throw new TurnLimit(); }
        if (useConsumables) { out.push.apply(out, throwItems(aggressor, target, "beforeRound", rnd)); }
        out.push.apply(out, throwItems(target, aggressor, "beforeRound", rnd));
        if (aggressor.life <= 0 || target.life <= 0) { break; }
        var att = first ? aggressor : target, def = first ? target : aggressor;
        if (att.stunnedRounds > 0) { --att.stunnedRounds; } else { out.push.apply(out, turn(att, def, rnd, isAggressor, useConsumables)); }
        first = !first;
        tick(aggressor, out); tick(target, out);
      }
      out.push({ type: "round_result", winner: aggressor.life > 0 ? aggressor.character.id : target.character.id, loser: aggressor.life > 0 ? target.character.id : aggressor.character.id });
      return out;
    }
    function fighter(character, at) {
      var c = { character: character, at: at || new Date(), life: 0, buffTimers: [], weapon: dep.weapon(character), thrownItemIds: new Set(), stunnedRounds: 0, hasAttacked: false };
      c.life = maxLife(stats(c));
      return c;
    }
    function fight(o) {
      var at = o.at || new Date(), init = o.initialHealth || {}, aggr = o.aggressors.map(function (e) { return fighter(e, at); }), targ = o.targets.map(function (e) { return fighter(e, at); });
      aggr.concat(targ).forEach(function (c) { var h = init[String(c.character.id)]; if (h !== undefined) { c.life = Math.max(1, Math.floor(c.life * Math.max(0, h))); } });
      var ev = [], rounds = 0;
      while (aggr.length && targ.length) {
        var a = aggr[0], t = targ[0], r = round(a, t, o.rnd, o.useConsumables, o.maxTurnsPerRound);
        ev.push.apply(ev, r);
        var won = r.filter(function (x) { return x.type === "round_result"; })[0].winner == a.character.id;
        (won ? targ : aggr).splice(0, 1);
        ev.push({ type: "character_died", id: (won ? t : a).character.id });
        rounds += 1;
      }
      var aIds = o.aggressors.map(function (e) { return e.id; }), tIds = o.targets.map(function (e) { return e.id; }), aWon = targ.length === 0;
      ev.push({ type: "fight_result", winners: aWon ? aIds : tIds, losers: aWon ? tIds : aIds, round: rounds });
      return ev;
    }
    return { fight: fight, damage: damage, fighter: fighter, stats: stats, Rnd: FightDice, itemStats: dep.itemStats, table: dep.table, weaponOf: dep.weapon };
  }
  // A fighter as the game sends one, with the lists the fight rules expect filled in.
  function fighterData(c, id) {
    var f = Object.assign({}, c);
    if (f.id == null) { f.id = id; }
    ["combat", "food", "gang"].forEach(function (k) { if (!Array.isArray(f[k])) { f[k] = []; } });
    if (!f.equipment || typeof f.equipment !== "object") { f.equipment = {}; }
    return f;
  }
  function duelTools() {
    if (duelKit) { return Promise.resolve(duelKit); }
    var idx = gameIndex();
    if (!idx) { return Promise.reject(new Error("the game's files weren't found, reload the game and try again")); }
    return gameText(idx).then(function (t) {
      var urls = [];
      ["getCharacterStats", "getCharacterWeapon", "ItemImg", "duels"].forEach(function (n) { gameChunks(t, n).forEach(function (f) { urls.push(gameDir() + f); }); });
      urls.push(idx);
      return Promise.all(urls.map(gameModule));
    }).then(function (mods) {
      var all = [];
      mods.forEach(function (m) { Object.keys(m).forEach(function (k) { var v = m[k]; all.push({ v: v, src: typeof v === "function" ? String(v) : "" }); }); });
      var pick = function (test) { for (var i = 0; i < all.length; i++) { try { if (test(all[i].v, all[i].src)) { return all[i].v; } } catch (e) {} } return null; };
      var dep = {
        charStats: pick(function (v, s) { return s.length < 3000 && /crit_chance/.test(s) && /equipment/.test(s) && /combat/.test(s); }),
        weapon: pick(function (v, s) { return s.length < 400 && /\.combat\.find\(/.test(s) && /\.item\)&&!/.test(s); }),
        table: pick(function (v) { return v && typeof v === "object" && v.tnt && v.tnt.type; }),
        itemStats: pick(function (v, s) { return s.length < 3000 && /camouflage_suit/.test(s) && /hitChanceReductionPerc/.test(s); }),
        inactive: null
      };
      // The game's weapon pick skips grid items it doesn't count; that same check decides which items get thrown.
      var skip = dep.weapon && (String(dep.weapon).match(/\.item\)&&!([\w$]+)\(/) || [])[1];
      dep.inactive = skip && pick(function (v, s) { return s.indexOf("function " + skip + "(") === 0; }) || pick(function (v, s) { return /^function [\w$]+\(([\w$]+),([\w$]+)\)\{return [\w$]+\(\1,\2\)!==void 0\}$/.test(s); });
      if (!dep.charStats || !dep.weapon || !dep.table || !dep.itemStats || !dep.inactive) { throw new Error("the game's fighter data wasn't recognised (the game may have changed)"); }
      var kit = fightEngine(dep);
      kit.opponent = null; kit.duel = null;
      all.forEach(function (x) {
        if (!kit.duel && x.src.length < 300 && /queryKey:[\w$]+\.duel\(/.test(x.src)) { kit.duel = x.v; }
        // The opponent query's builder hides its key: only builders of that shape get tried, and building a query's options sends nothing.
        if (!kit.opponent && x.src.length < 200 && /^\(\.\.\.([\w$]+)\)=>[\w$]+\(\1\[0\]\?\.data,/.test(x.src)) {
          try { var o = x.v({ data: { id: 1 } }); if (o && o.queryKey && /opponent/i.test(JSON.stringify(o.queryKey))) { kit.opponent = x.v; } } catch (e) {}
        }
      });
      if (!kit.opponent) { throw new Error("the game's duel code wasn't recognised (the game may have changed)"); }
      duelKit = kit;
      return kit;
    });
  }
  function duelMe() {
    var q = client && client.getQueryCache().find({ queryKey: ["getMe"] }), d = q && q.state.data;
    return d && (Array.isArray(d.combat) ? d : d.user && Array.isArray(d.user.combat) ? d.user : null);
  }
  // Every real fight the game shows (your duels, fights from the mail, your last gang war fight) is checked against the fight rules:
  // each landed hit has to be within what the rules allow for that attacker, defender and crit. Only hits before the first thrown item
  // that changes stats count. s.fightCheck = {v, list: [{id, at, n hits checked, bad}]} for the last FIGHT_CHECK_KEEP fights.
  // Duel replays leave out the hired gang, which counts: with 3 or more star members it adds 2% damage (and with 5, crit chance,
  // which doesn't change a hit's size). So your own side gets your gang from your player data, and for anyone else whose gang
  // isn't shown, a hit may be up to 2% above the top of the range (GANG_DAMAGE). FIGHT_RULES_V 2 drops the counts from before that, 3 the ones from before the Dec 2 balance patch (and fights older than RULES_FROM are skipped).
  var FIGHT_RULES_V = 3, RULES_FROM = Date.UTC(2026, 11, 2, 12), FIGHT_CHECK_KEEP = 30, GANG_DAMAGE = 1.02, fightChecked = {}, fightCheckLoading = false;
  function hitRoll(kit, att, def, crit, high) {
    var n = 0;
    return kit.damage({ attacker: att, defender: def, using: att.weapon, rnd: { prob: function () { n++; return n === 1 || n === 3 && crit; }, int: function (a, b) { return high ? b : a; } } }).damage;
  }
  function fightCheck(kit, att, def, events, at) {
    var t = at ? new Date(at).getTime() : 0, when = new Date(t > 0 ? t : Date.now()), side = {}, n = 0, bad = 0, me = client ? duelMe() : null, loose = {};
    [[att, "syn-a"], [def, "syn-d"]].forEach(function (p) {
      var x = p[0];
      if (!Array.isArray(x.gang)) {
        if (me && Array.isArray(me.gang) && String(me.id) === String(x.id)) { x = Object.assign({}, x, { gang: me.gang }); } else { loose[x.id] = true; }
      }
      side[x.id] = kit.fighter(fighterData(x, p[1]), when);
    });
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (!ev) { continue; }
      if (ev.type === "consumable") {
        var st = ev.thrown && ev.thrown.item ? kit.itemStats(ev.thrown.item) : null;
        if (!st || Object.keys(st).some(function (k) { return /(?:Buff|Debuff|Resistance)Perc$/.test(k); })) { break; }
        continue;
      }
      if (ev.type === "round_result" || ev.type === "character_died") { break; }
      if (ev.type !== "attack" || ev.isMiss || ev.isDodged || typeof ev.damage !== "number") { continue; }
      var a = side[ev.from], d = side[ev.to];
      if (!a || !d || a === d) { continue; }
      n++;
      var hi = hitRoll(kit, a, d, !!ev.isCrit, true);
      if (loose[ev.from]) { hi = Math.floor(hi * GANG_DAMAGE); }
      if (ev.damage < hitRoll(kit, a, d, !!ev.isCrit, false) - 1 || ev.damage > hi + 1) { bad++; }
    }
    return { n: n, bad: bad };
  }
  function noteFight(key, att, def, events, at) {
    if (at && new Date(at).getTime() < RULES_FROM) { return; } // fought under the old rules
    if (fightChecked[key] || !att || !def || att.id == null || def.id == null || !Array.isArray(events) || !events.length) { return; }
    if (!duelKit) { if (!fightCheckLoading) { fightCheckLoading = true; duelTools().catch(function () {}); } return; }
    fightChecked[key] = true;
    var s = load(), fc = s.fightCheck && s.fightCheck.v === FIGHT_RULES_V ? s.fightCheck : { v: FIGHT_RULES_V, list: [] };
    if (fc.list.some(function (x) { return x.id === key; })) { return; }
    var r;
    try { r = fightCheck(duelKit, att, def, events, at); } catch (e) { r = { n: 1, bad: 1 }; } // real fight data the rules can't take counts against them
    if (!r.n) { return; }
    fc.list.push({ id: key, at: Date.now(), n: r.n, bad: r.bad });
    fc.list = fc.list.slice(-FIGHT_CHECK_KEEP);
    s.fightCheck = fc;
    save(s);
  }
  function checkSeenFights() {
    if (!client) { return; }
    var cache = client.getQueryCache();
    cache.findAll({ queryKey: ["getDuelFn"] }).forEach(function (q) {
      var d = q.state && q.state.data, c = d && d.characters;
      if (d && c && d.id != null) { noteFight("duel-" + d.id, c.attacker, c.defender, c.events, d.createdAt); }
    });
    var g = cache.find({ queryKey: ["city", "gangwar"] }), lf = g && g.state.data && g.state.data.lastFight;
    if (lf && (lf.requestId || lf.foughtAt)) { noteFight("gang-" + (lf.requestId || lf.foughtAt), lf.attacker, lf.defender, lf.events, lf.foughtAt); }
  }
  function fightCheckSum(s) {
    var fc = s.fightCheck && s.fightCheck.v === FIGHT_RULES_V ? s.fightCheck : { list: [] }, n = 0, bad = 0;
    fc.list.forEach(function (x) { n += x.n; bad += x.bad; });
    return { n: n, bad: bad, fights: fc.list.length, off: n >= 10 && bad > n * 0.1 };
  }
  function fightCheckNote(s) {
    var c = fightCheckSum(s);
    if (!c.n) { return " The game now works fights out on its server, so these use a copy of its fight rules. It gets checked against your real fights once you've had some."; }
    if (c.off) { return " ⚠ " + c.bad + " of " + c.n + " hits in your recent real fights didn't match the fight rules used here. The game has probably changed them, so treat these numbers as rough until the script is updated."; }
    return " Uses a copy of the game's fight rules, checked against " + c.n + " hits from your last " + c.fights + " real fight" + (c.fights === 1 ? "" : "s") + ": " + (c.bad ? (c.n - c.bad) + " matched." : "all matched.");
  }
  function duelWinChance(kit, me, foe) { return Math.round(duelWinRate(kit, me, foe, Math.floor(Math.random() * 2147483647), DUEL_SIMS) * 100); }
  function duelWinRate(kit, me, foe, seed, sims) {
    var wins = 0, at = new Date();
    for (var i = 0; i < sims; i++) {
      try {
        var ev = kit.fight({ aggressors: [me], targets: [foe], rnd: new kit.Rnd(seed + i), useConsumables: true, at: at, maxTurnsPerRound: 1000 }), end = ev[ev.length - 1];
        if (end && end.winners && end.winners.indexOf(me.id) >= 0) { wins++; }
      } catch (e) {} // a fight past the game's turn limit doesn't count as a win
    }
    return wins / sims;
  }
  // What you deal to each class: the game's own damage code with the dice fixed, so weapon, gear, ammo, crew and food all count.
  // The target is a stand-in at your level with no toughness or armor. Thrown items only count in a fight, so they aren't in here.
  var DMG_CLASSES = [["tactician", 10], ["rogue", 25], ["bully", 50]], dmgLoading = false, dmgError = ""; // the class's damage reduction, in %
  // One attack from fighter att on fighter def, with the game's damage code and the dice fixed: lowest and highest roll, with and
  // without a crit. The dice come in this order: does it hit, do they dodge, is it a crit.
  function hitDice(kit, att, def) {
    var odds, hit = function (crit, high) {
      odds = [];
      var r = kit.damage({ attacker: att, defender: def, using: att.weapon, rnd: { prob: function (p) { odds.push(p); return odds.length === 1 || odds.length === 3 && crit; }, int: function (a, b) { return high ? b : a; } } });
      if (r.isMiss || r.isDodged || r.isCrit !== crit) { throw new Error("the game's damage code wasn't recognised (the game may have changed)"); }
      return r.damage;
    };
    var d = { lo: hit(false, false), hi: hit(false, true), critLo: hit(true, false), critHi: hit(true, true) };
    d.hit = odds[0]; d.dodge = odds[1]; d.crit = odds[2];
    // A landed shot can fire a second one for 10–20% of its damage.
    d.avg = d.hit * (1 - d.dodge) * ((1 - d.crit) * (d.lo + d.hi) / 2 + d.crit * (d.critLo + d.critHi) / 2) * (1 + (kit.stats(att).doubleShotChanceBuffPerc || 0) * 0.15);
    return d;
  }
  function damageRows(kit, me) {
    var at = new Date(), mine = kit.fighter(me, at), st = kit.stats(mine), rows = DMG_CLASSES.map(function (c) {
      var foe = kit.fighter({ id: 0, login: "", spec: c[0], xp: me.xp, attack: 0, endurance: 1, luck: 0, toughness: 0, combat: [], equipment: {}, food: [], gang: [] }, at), d = hitDice(kit, mine, foe);
      var vs = st[{ tactician: "damageVsTacticianPerc", rogue: "damageVsRoguePerc", bully: "damageVsBullyPerc" }[c[0]]] || 0;
      return { spec: c[0], cut: c[1], vs: vs, lo: d.lo, hi: d.hi, critLo: d.critLo, critHi: d.critHi, hit: d.hit, dodge: d.dodge, crit: d.crit, avg: Math.round(d.avg) };
    });
    return { rows: rows, attack: Math.ceil(st.attack * (1 + (st.attackBuffPerc || 0))), min: mine.weapon.minDamage, max: mine.weapon.maxDamage, bonus: st.damageBuffPerc || 0, extra: st.doubleShotChanceBuffPerc || 0 };
  }
  function damageHtml() {
    var me = duelMe(), h = "<div class='dqhead' style='margin-top:12px'><span class='t grow'>Your damage</span></div>", pct = function (v) { return +(v * 100).toFixed(1) + "%"; }, n = function (v) { return v.toLocaleString("en-US"); };
    if (!me) { return h + "<div class='mqnote'>Your fighter hasn't loaded yet.</div>"; }
    if (!duelKit && !dmgError) {
      if (!dmgLoading) { dmgLoading = true; duelTools().then(redraw, function (e) { dmgError = String(e && e.message || e); redraw(); }); }
      return h + "<div class='st wait'>Loading the game's damage code…</div>";
    }
    var d;
    try {
      if (dmgError) { throw new Error(dmgError); }
      if (!duelKit.damage || !duelKit.fighter || !duelKit.stats) { throw new Error("the game's damage code wasn't recognised (the game may have changed)"); }
      d = damageRows(duelKit, me);
    } catch (e) { return h + "<div class='st bad'>Couldn't work it out: " + esc(e.message || e) + ".</div>"; }
    var top = d.rows[0];
    h += "<div class='dqfacts'>Attack <b>" + n(d.attack) + "</b> · Weapon <b>" + n(d.min) + "–" + n(d.max) + "</b> · Crit chance <b>" + pct(top.crit) + "</b> · Crit <b>×" + (top.critHi / top.hi).toFixed(2) + "</b>"
      + (d.bonus ? " · Damage <b>+" + pct(d.bonus) + "</b>" : "") + (d.extra ? " · Extra shot <b>" + pct(d.extra) + "</b>" : "") + "</div>";
    h += "<table class='dq'><thead><tr><th style='text-align:left'>Against</th><th>Normal</th><th>Crit</th><th title='Per attack, counting crits, misses and dodges'>Average</th></tr></thead><tbody>";
    d.rows.forEach(function (r) {
      h += "<tr><td style='text-align:left;white-space:nowrap;color:var(--fg)' title='Takes " + r.cut + "% less damage'>" + specIcon(r.spec) + SPECS[r.spec] + "<div style='font-size:11px'><span class='idle'>−" + r.cut + "%</span>"
        + (r.vs ? " <span style='color:" + (r.vs > 0 ? "#93d36d" : "#ff8a8a") + "' title='Your weapon does " + pct(Math.abs(r.vs)) + (r.vs > 0 ? " more" : " less") + " damage against this class'>" + (r.vs > 0 ? "+" : "−") + pct(Math.abs(r.vs)) + "</span>" : "") + "</div></td>"
        + "<td style='white-space:nowrap'>" + n(r.lo) + "–" + n(r.hi) + "</td><td style='white-space:nowrap'>" + n(r.critLo) + "–" + n(r.critHi) + "</td>"
        + "<td title='You hit " + pct(r.hit) + " of the time, then they dodge " + pct(r.dodge) + "' style='color:var(--fg);font-weight:600'>" + n(r.avg) + "</td></tr>";
    });
    return h + "</tbody></table><div class='mqnote'>" + (d.rows.some(function (r) { return r.vs; }) ? "Next to each class: its damage reduction, then your weapon's bonus against it. " : "") + "With your current gear, against a player at your level with no toughness or armor. Toughness lowers your crit chance, armor lowers your damage, and players above your level take less. Items thrown during a fight aren't counted.</div>";
  }
  function runDuelScan() {
    if (duelState && duelState.running) { return; }
    if (!client) { findClient(); }
    var me = duelMe();
    if (!me) { duelState = { error: "Your fighter hasn't loaded yet. Open a game page and try again." }; redraw(); return; }
    var myRank = me.ranking && +me.ranking.position || 0;
    if (!myRank) { duelState = { error: "Your place in the ranking isn't known yet. Open the game's ranking once and try again." }; redraw(); return; }
    duelState = { running: true, step: "Loading the game's duel code…" }; redraw();
    var foeKeys = "", myHonor = +me.honor || 0, range = duelRange, first = Math.max(1, myRank - range), lastWanted = myRank + Math.ceil(range / 2), found = [], seen = {}, own = {};
    if (last) { members(last.fam).forEach(function (m) { own[m.id] = true; }); }
    duelTools().then(function (kit) {
      return playerRanking().then(function (fn) {
        var start = first, pages = 0;
        function list() {
          if (start > lastWanted || pages >= 20) { return Promise.resolve(); }
          pages++;
          return (pages > 1 ? wait(SCAN_GAP) : Promise.resolve()).then(function () { return fn({ data: { start: start } }); }).then(function (d) {
            var players = d && d.players || [];
            players.forEach(function (x) {
              var rank = +x.rank || 0;
              if (x.id === me.id) { myHonor = +x.honor || myHonor; }
              // Family members are listed too, marked 🎩 (rated like anyone else).
              if (rank < first || rank > lastWanted || seen[x.id] || x.id === me.id) { return; }
              seen[x.id] = true;
              found.push({ id: x.id, name: x.name, rank: rank, level: +x.level || 0, spec: x.spec || "", honor: +x.honor || 0, family: x.family && (x.family.name || x.family) || "", ours: !!own[String(x.id)] });
            });
            var lastRank = d && d.batchLast || players.reduce(function (a, x) { return Math.max(a, x.rank || 0); }, 0);
            if (!players.length || lastRank < start) { return; }
            start = lastRank + 1;
            return list();
          });
        }
        return list();
      }).then(function () {
        found.sort(function (a, b) { return a.rank - b.rank; });
        var rows = [], fails = 0;
        function next(i) {
          if (i >= found.length || fails >= DUEL_FAIL_MAX) { return Promise.resolve(); }
          duelState = { running: true, step: "Checking " + (i + 1) + " of " + found.length + ": " + found[i].name, done: i, total: found.length }; redraw();
          return (i ? wait(SCAN_GAP) : Promise.resolve()).then(function () { return client.fetchQuery(kit.opponent({ data: { id: found[i].id } })); }).then(function (foe) {
            if (!foe) { fails++; return; }
            fails = 0;
            var row = found[i]; row.win = duelWinChance(kit, me, foe); rows.push(row); duelFoes[row.id] = foe; foeKeys = Object.keys(foe).sort().join(",");
          }, function () { fails++; }).then(function () { return next(i + 1); });
        }
        return next(0).then(function () {
          if (!rows.length && found.length) { throw new Error("no opponent could be loaded"); }
          var s = load();
          s.duelKeys = s.duelKeys || {}; s.duelKeys.opponent = foeKeys;
          s.duelScan = { at: Date.now(), myRank: myRank, myHonor: myHonor, rows: rows, partial: rows.length < found.length };
          save(s);
          duelState = null;
        });
      });
    }).catch(function (e) { duelState = { error: String(e && e.message || e) }; }).then(redraw);
  }
  // Honor isn't in the game's files, the server decides it, so it's learned from real fights: your own attacks as they happen, and
  // every attack on you from the mail. Each fight record has both players and both rewards, so what an attacker won or lost counts
  // whoever the attacker was. Fight records don't carry honor at the time, so aHonor and dHonor are their honor when read, and only
  // fights read within a day count for the formula. Found in 121 real fights (2026-11-03): the winner gets W and the loser loses 0.8 W, in
  // both directions, with W = k × loser's honor × (loser's honor ÷ winner's)^p, k 0.058, p 1.07. It predicted a known win of 20-30k
  // it wasn't fitted on (26k beating 96k: 22.7k), and is usually within 1.5×, sometimes 2.4×: same-pair wins vary, for reasons not found.
  // With enough fresh fights k and p are refitted from them.
  // s.duelLog = [{id, gain, ratio, won, at}], newest 300 (entries from before 2.12 have no "won" and are wins).
  // s.duelDefended = {won, lost, honor}: attacks on you and your honor change from them, counted once per fight.
  var HONOR_KEEP = 500, HONOR_K = 0.058, HONOR_P = 1.07, HONOR_LOSER = 0.8, HONOR_REFIT = 20, duelSeen = {}, duelSort = "rank", learnState = null;
  function duelSeenInLog(s, id) { return (s.duelSeenIds || []).indexOf(id) >= 0 || (s.duelLog || []).some(function (l) { return l.id === id; }); }
  // Adds one fight record to s (the caller saves). honors: where honor comes from when the record itself doesn't carry it.
  function learnFight(s, d, attackerHonor, defenderHonor, meId) {
    var c = d.characters, a = d.rewards.attacker || {}, gain = +a.honor || 0;
    s.duelSeenIds = (s.duelSeenIds || []).concat([d.id]).slice(-1000);
    if (c.defender.id === meId) {
      var dd = s.duelDefended = s.duelDefended || { won: 0, lost: 0, honor: 0 };
      if (d.won) { dd.lost++; } else { dd.won++; }
      dd.honor += +(d.rewards.defender || {}).honor || 0;
    }
    // Which fields a fight record has, to tell what honor can be worked out from.
    var keys = s.duelKeys = s.duelKeys || {}, note = function (k, o) { keys[k] = Object.keys(o || {}).sort().join(","); };
    note("duel", d); note("attackerReward", a); note("defenderReward", d.rewards.defender); note("attacker", c.attacker); note("defender", c.defender);
    if (!attackerHonor || !defenderHonor || d.won && gain <= 0) { return; }
    s.duelLog = (s.duelLog || []).concat([{ id: d.id, gain: gain, ratio: defenderHonor / attackerHonor, won: !!d.won, at: Date.now(), when: d.createdAt ? +new Date(d.createdAt) : 0,
      aid: c.attacker.id, did: c.defender.id, axp: +c.attacker.xp || 0, dxp: +c.defender.xp || 0, aspec: c.attacker.spec, dspec: c.defender.spec, dgain: +(d.rewards.defender || {}).honor || 0, aHonor: attackerHonor, dHonor: defenderHonor }]).slice(-HONOR_KEEP);
  }
  // Each player can be attacked 3 times a day, 4 with an active Spy. The game's files have no count, the server just refuses, and no list of
  // your own attacks exists, so they're counted here as each fight appears: s.duelAttacks = [{id, did, when}], kept 3 days.
  // Assumes the day turns over at the game's 00:00 UTC reset. Attacks made before this version, or from another browser, aren't known.
  var DUEL_CAP = 3, DUEL_KEEP = 3 * 864e5;
  function countOwnAttack(d) {
    var s = load(), list = s.duelAttacks || [], now = Date.now();
    if (list.some(function (a) { return a.id === d.id; })) { return; }
    s.duelAttacks = list.filter(function (a) { return now - a.when <= DUEL_KEEP; }).concat([{ id: d.id, did: d.characters.defender.id, when: d.createdAt ? +new Date(d.createdAt) : now }]);
    save(s);
  }
  function duelCap(me) {
    var spy = me && (me.gang || []).some(function (g) { return g && g.id === "spy" && new Date(g.endsAt).getTime() > Date.now(); });
    return DUEL_CAP + (spy ? 1 : 0);
  }
  function attacksToday(s, id) {
    var mid = dayStart(Date.now());
    return (s.duelAttacks || []).filter(function (a) { return String(a.did) === String(id) && a.when >= mid; }).length;
  }
  function learnDuels() {
    var me = client && duelMe();
    if (!me) { return; }
    client.getQueryCache().findAll({ queryKey: ["getDuelFn"] }).forEach(function (q) {
      var d = q.state && q.state.data, c = d && d.characters;
      if (!d || duelSeen[d.id] || !c || !c.attacker || !c.defender || !d.rewards || !d.rewards.attacker) { return; }
      duelSeen[d.id] = true;
      if (c.attacker.id === me.id) { countOwnAttack(d); }
      if (c.attacker.id !== me.id || learnState && learnState.running) { return; } // attacks on you come in through the mail scan, with their honor looked up
      var s = load(), scan = s.duelScan, row = scan && scan.rows.filter(function (r) { return r.id === c.defender.id; })[0];
      if (duelSeenInLog(s, d.id)) { return; }
      learnFight(s, d, +c.attacker.honor || +me.honor || scan && scan.myHonor || 0, +c.defender.honor || row && row.honor || 0, me.id);
      save(s);
    });
  }
  function honorModel(s) {
    var pts = [];
    (s.duelLog || []).forEach(function (l) {
      if (!l.when || !l.aHonor || !l.dHonor || l.at - l.when > DAY) { return; }
      var w = l.won ? l.gain : l.dgain, loser = l.won ? l.dHonor : l.aHonor, winner = l.won ? l.aHonor : l.dHonor;
      if (w > 0) { pts.push({ x: Math.log(loser / winner), y: Math.log(w / loser) }); }
    });
    var base = { k: HONOR_K, p: HONOR_P, n: 0 };
    if (pts.length < HONOR_REFIT) { return base; }
    var mx = pts.reduce(function (a, q) { return a + q.x; }, 0) / pts.length, my = pts.reduce(function (a, q) { return a + q.y; }, 0) / pts.length;
    var xx = pts.reduce(function (a, q) { return a + (q.x - mx) * (q.x - mx); }, 0), xy = pts.reduce(function (a, q) { return a + (q.x - mx) * (q.y - my); }, 0), xs = pts.map(function (q) { return q.x; });
    if (Math.max.apply(null, xs) - Math.min.apply(null, xs) < 0.3 || !xx) { return base; }
    var slope = Math.max(0.5, Math.min(2, xy / xx));
    return { k: Math.exp(my - slope * mx), p: slope, n: pts.length };
  }
  // What the winner gets when `winner` beats `loser`.
  function honorWin(model, winner, loser) { return model.k * loser * Math.pow(loser / winner, model.p); }
  function honorEstimate(model, row, myHonor) { return row.honor && myHonor ? Math.max(1, Math.round(honorWin(model, myHonor, row.honor))) : 0; }
  // What a lost attack costs against this player: the same rule the other way round, and the loser loses 80%.
  function honorLoss(model, row, myHonor) { return row.honor && myHonor ? Math.max(1, Math.round(honorWin(model, row.honor, myHonor) * HONOR_LOSER)) : 0; }
  function honorShort(v) { return v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "k" : String(v); }

  // Where to put stat points: plays your fights against players of your class from the last scan, with each stat raised by the same
  // amount in turn. The fights share their dice, so the differences come from the stat and not from luck. Base stats only: gear is in the
  // fights, but not in the "You / Others" comparison. s.duelAdvice = {at, spec, peers, points, base, rows: [{key, mine, others, gain}]}.
  var ADVICE_STATS = [["attack", "Attack power"], ["endurance", "Endurance"], ["luck", "Luck"], ["toughness", "Toughness"]], ADVICE_PEERS = 20, ADVICE_MIN = 5, ADVICE_SIMS = 300, ADVICE_SAME = 0.5;
  var duelFoes = {}, adviceState = null;
  function runDuelAdvice() {
    if (adviceState && adviceState.running) { return; }
    if (!client) { findClient(); }
    var me = duelMe(), scan = load().duelScan;
    if (!me) { adviceState = { error: "Your fighter hasn't loaded yet" }; redraw(); return; }
    var peers = (scan ? scan.rows : []).filter(function (r) { return r.spec === me.spec; }).sort(function (a, b) { return Math.abs(a.rank - scan.myRank) - Math.abs(b.rank - scan.myRank); }).slice(0, ADVICE_PEERS);
    if (peers.length < ADVICE_MIN) { adviceState = { error: "Only " + peers.length + " players of your class in the last scan. Scan a wider range first" }; redraw(); return; }
    adviceState = { running: true, step: "Loading players of your class…" }; redraw();
    duelTools().then(function (kit) {
      var foes = [];
      function load1(i) {
        if (i >= peers.length) { return Promise.resolve(); }
        var known = duelFoes[peers[i].id];
        if (known) { foes.push(known); return load1(i + 1); }
        adviceState = { running: true, step: "Loading " + (i + 1) + " of " + peers.length + ": " + peers[i].name, done: i, total: peers.length }; redraw();
        return wait(SCAN_GAP).then(function () { return client.fetchQuery(kit.opponent({ data: { id: peers[i].id } })); }).then(function (f) { if (f) { duelFoes[peers[i].id] = f; foes.push(f); } }, function () {}).then(function () { return load1(i + 1); });
      }
      return load1(0).then(function () {
        if (foes.length < ADVICE_MIN) { throw new Error("too few of those players could be loaded"); }
        var avg = function (list, f) { return list.reduce(function (a, x) { return a + f(x); }, 0) / list.length; };
        var points = Math.max(10, Math.round(avg(ADVICE_STATS, function (k) { return +me[k[0]] || 0; }) * 0.05 / 5) * 5);
        var seeds = foes.map(function () { return Math.floor(Math.random() * 2147483647); });
        // Runs one fighter against everyone, a player at a time, so the page keeps breathing.
        function versus(who, label) {
          var total = 0;
          function step(i) {
            if (i >= foes.length) { return Promise.resolve(total / foes.length * 100); }
            adviceState = { running: true, step: "Simulating " + label + "…", done: i, total: foes.length }; redraw();
            total += duelWinRate(kit, who, foes[i], seeds[i], ADVICE_SIMS);
            return wait(0).then(function () { return step(i + 1); });
          }
          return step(0);
        }
        return versus(me, "your current stats").then(function (base) {
          var rows = [];
          function each(n) {
            if (n >= ADVICE_STATS.length) { return Promise.resolve(); }
            var k = ADVICE_STATS[n][0], plus = Object.assign({}, me); plus[k] = (+me[k] || 0) + points;
            return versus(plus, "+" + points + " " + ADVICE_STATS[n][1]).then(function (win) {
              rows.push({ key: k, mine: +me[k] || 0, others: Math.round(avg(foes, function (f) { return +f[k] || 0; })), gain: win - base });
              return each(n + 1);
            });
          }
          return each(0).then(function () {
            rows.sort(function (a, b) { return b.gain - a.gain; });
            var st = load();
            st.duelAdvice = { at: Date.now(), spec: me.spec, peers: foes.length, points: points, base: base, rows: rows };
            save(st);
            adviceState = null;
          });
        });
      });
    }).catch(function (e) { adviceState = { error: String(e && e.message || e) }; }).then(redraw);
  }
  function adviceHtml(s) {
    var a = s.duelAdvice, running = adviceState && adviceState.running, now = Date.now(), name = {};
    ADVICE_STATS.forEach(function (k) { name[k[0]] = k[1]; });
    var h = "<div class='dqhead' style='margin-top:12px'><span class='t grow'>Where to put stat points</span><button type='button' data-dueladvice" + (running ? " disabled" : "") + " title='Simulates your fights against players of your class from the last scan. Starts no fights and spends nothing.'>" + (running ? "Working…" : a ? "Check again" : "Check my stats") + "</button></div>";
    if (running) { h += "<div class='st wait'>" + esc(adviceState.step) + "</div>" + (adviceState.total ? "<div class='bar' style='margin:6px 0'><i style='width:" + Math.round(adviceState.done / adviceState.total * 100) + "%'></i></div>" : ""); }
    if (adviceState && adviceState.error) { h += "<div class='st bad'>Couldn't check: " + esc(adviceState.error) + ".</div>"; }
    if (!a) { return running || adviceState ? h : h + "<div class='mqnote'>Compares your stats with players of your class from the last scan, and tries each stat a bit higher to see which wins you the most fights.</div>"; }
    var best = a.rows[0], close = a.rows.length > 1 && best.gain - a.rows[1].gain < ADVICE_SAME, age = Math.max(0, Math.round((now - a.at) / 60000));
    h += "<div class='dqfacts'>" + (best.gain < ADVICE_SAME ? "No stat stands out: <b>+" + a.points + "</b> anywhere barely changes your wins against these players."
      : "Best next: <b>" + name[best.key] + "</b>" + (close ? " or <b>" + name[a.rows[1].key] + "</b>" : "") + ". <b>+" + a.points + "</b> adds about <b>" + best.gain.toFixed(1) + "</b> points to your win chance.") + "</div>";
    h += "<table class='dq'><thead><tr><th style='text-align:left'>Stat</th><th>You</th><th title='Average base stat of those players, without gear'>Others</th><th title='Change in your average win chance with +" + a.points + " in this stat'>+" + a.points + "</th></tr></thead><tbody>";
    a.rows.forEach(function (r) {
      var behind = r.mine < r.others;
      h += "<tr><td style='text-align:left;color:var(--fg);white-space:nowrap'>" + name[r.key] + "</td><td" + (behind ? " style='color:#e8c46a'" : "") + ">" + r.mine.toLocaleString("en-US") + "</td><td>" + r.others.toLocaleString("en-US") + "</td><td class='w " + (r.gain >= ADVICE_SAME ? "hi" : "") + "'>" + (r.gain >= 0 ? "+" : "") + r.gain.toFixed(1) + "</td></tr>";
    });
    return h + "</tbody></table><div class='mqnote'>Against " + a.peers + " " + esc(SPECS[a.spec] || "") + " players near your rank, " + ADVICE_SIMS + " fights each, your average win chance is " + a.base.toFixed(0) + "%. Checked " + (age < 1 ? "just now" : age < 60 ? age + "m ago" : leftText(now - a.at) + " ago") + ". This compares equal points: it doesn't know what each upgrade costs. Other players of your class only, so it won't show how you do against the other classes.</div>";
  }

  // ===== Personal: gang war =====
  // The game's gang war data has each district's next opponent in full, so that one is rated with the same simulated fights.
  // Only opponents you can reach count: unlocked districts in your current city. Bonus opponents aren't rated. s.gangScan = {at, city, rows}.
  var gangState = null, CITY_NAMES = { NEW_YORK: "New York", MIAMI: "Miami", HONG_KONG: "Hong Kong" };
  function gangTools() { return duelTools(); }
  function runGangScan() {
    if (gangState && gangState.running) { return; }
    if (!client) { findClient(); }
    var me = duelMe(), q = client && client.getQueryCache().find({ queryKey: ["city", "gangwar"] });
    if (!me) { gangState = { error: "Your fighter hasn't loaded yet. Open a game page and try again." }; redraw(); return; }
    if (!q) { gangState = { needMap: true }; redraw(); return; }
    gangState = { running: true }; redraw();
    var fresh = typeof q.fetch === "function" && q.options && q.options.queryFn ? q.fetch().catch(function () { return q.state.data; }) : Promise.resolve(q.state.data);
    gangTools().then(function (kit) {
      return fresh.then(function (d) {
        var city = d && d.city || me.city, progress = d && d.progress;
        if (!progress) { throw new Error("the game's gang war progress wasn't found (the game may have changed)"); }
        var rows = [];
        if (!Array.isArray(d.districts)) { throw new Error("the game's gang war districts weren't found (the game may have changed)"); }
        d.districts.forEach(function (dist) {
          var at = progress[dist.id], fam = dist.family;
          if (!fam || !Array.isArray(fam.opponents) || at === undefined || at >= fam.opponents.length) { return; }
          // The next opponent comes in full; the ones after it only count if the game sends them in full too.
          var wins = [];
          for (var i = at; i < fam.opponents.length; i++) {
            var f = i === at && fam.next && Array.isArray(fam.next.combat) ? fam.next : fam.opponents[i] && Array.isArray(fam.opponents[i].combat) ? fam.opponents[i] : null;
            if (!f) { break; }
            wins.push(duelWinChance(kit, me, fighterData(f, "syn-gang-" + dist.id + "-" + i)));
          }
          if (!wins.length) { return; }
          var o = fam.opponents[at];
          rows.push({ district: dist.id, family: fam.name || dist.name || "", level: +o.level || 0, spec: o.spec || "", name: o.name || "", done: at, total: fam.opponents.length, win: wins[0], later: wins.slice(1) });
        });
        rows.sort(function (a, b) { return b.win - a.win; });
        var s = load();
        s.gangScan = { at: Date.now(), city: city, rows: rows };
        save(s);
        gangState = null;
      });
    }).catch(function (e) { gangState = { error: String(e && e.message || e) }; }).then(redraw);
  }
  function gangHtml(s) {
    var scan = s.gangScan, running = gangState && gangState.running, q = client && client.getQueryCache().find({ queryKey: ["city", "gangwar"] }), d = q && q.state.data, cd = d && d.nextFightAt && new Date(d.nextFightAt).getTime(), now = Date.now();
    var h = "<div class='dqhead'><span class='grow'>Who to attack first in this city</span><button type='button' class='go' data-gangscan" + (running ? " disabled" : "") + ">" + (running ? "Rating…" : scan ? "Rate again" : "Rate opponents") + "</button></div>";
    if (cd) { h += "<div class='dqfacts'>" + (cd > now ? "Free attack in <b>" + leftText(cd - now) + "</b>" : "Free attack <b>ready</b>") + "</div>"; }
    if (gangState && gangState.needMap) { h += "<div class='mqnote' style='font-size:13px'><a class='golink' href='" + GANGWAR + "'>Open the gang war map</a> once, then press the button again.</div>"; }
    if (gangState && gangState.error) { h += "<div class='st bad'>Couldn't rate: " + esc(gangState.error) + ".</div>"; }
    if (!scan) { return gangState ? h : h + "<div class='mqnote'>Rates the next opponent in each district you've unlocked, using simulated fights. It starts no fights.</div>"; }
    if (!scan.rows.length) { h += "<div class='nomatch'>No opponents left in the districts you've unlocked in " + esc(CITY_NAMES[scan.city] || scan.city) + ".</div>"; }
    else {
      h += "<table class='dq'><thead><tr><th>Lv</th><th>Next opponent</th><th>Done</th><th>Win</th></tr></thead><tbody>";
      scan.rows.forEach(function (r) {
        var cls = r.win >= 70 ? "hi" : r.win >= 50 ? "md" : "lo", tip = "District " + (r.district + 1) + (r.later.length ? ". Win chance for the ones after: " + r.later.map(function (w) { return w + "%"; }).join(", ") : "");
        h += "<tr title='" + esc(tip) + "'><td>" + r.level + "</td><td class='nm2'>" + specIcon(r.spec) + esc(r.family ? "Family " + r.family : r.name) + "</td><td>" + r.done + "/" + r.total + "</td><td class='w " + cls + "'>" + r.win + "%</td></tr>";
      });
      h += "</tbody></table>";
    }
    var age = Math.max(0, Math.round((now - scan.at) / 60000));
    return h + "<div class='mqnote'>" + esc(CITY_NAMES[scan.city] || scan.city || "") + ", rated " + (age < 1 ? "just now" : age < 60 ? age + "m ago" : leftText(now - scan.at) + " ago") + "." + (scan.rows.some(function (r) { return r.later.length; }) ? " Hover a row for the opponents after that one." : "") + " Win % is " + DUEL_SIMS + " simulated fights, using your consumables. Bonus opponents aren't rated." + fightCheckNote(s) + " <a class='golink' href='" + GANGWAR + "'>Open the map</a></div>";
  }

  // ===== Personal: timers =====
  // Your gang, mission booster and food come from your player data. Shop, wanted and gang war timers only exist for the city you're in,
  // so each is remembered per city when the game has loaded it: s.cityTimers = {city: {weapon, food, wanted, gang, survival}}.
  var GANG_NAMES = { spy: "Spy", pickpocket: "Pickpocket", accountant: "Accountant", coach: "Fitness coach", fence: "Fence" };
  var BOOSTER_NAMES = { 1: "Bike", 2: "Taxi", 3: "Limousine", 4: "Jet" };
  var CITY_TIMERS = [["weapon", "Black market"], ["food", "Corner shop"], ["wanted", "Wanted"], ["gang", "Gang war"], ["survival", "Survival"]];
  function timeOf(v) { var t = v ? new Date(v).getTime() : 0; return t > 0 ? t : 0; }
  function rememberTimers() {
    var me = client && duelMe();
    if (!me || !me.city) { return; }
    var cache = client.getQueryCache(), data = function (k) { var q = cache.find({ queryKey: ["city", k] }); return q && q.state.data; };
    var shops = data("shops"), wanted = data("wanted"), gang = data("gangwar"), survival = data("survival");
    var now = { weapon: timeOf(shops && shops.weapon && shops.weapon.nextRefreshAt), food: timeOf(shops && shops.food && shops.food.nextRefreshAt), wanted: timeOf(wanted && wanted.nextAttackAt), gang: timeOf(gang && gang.nextFightAt), survival: timeOf(survival && survival.nextAt) };
    var s = null, all, cur;
    Object.keys(now).forEach(function (k) {
      if (!now[k]) { return; }
      if (!s) { s = load(); all = s.cityTimers = s.cityTimers || {}; cur = all[me.city] = all[me.city] || {}; }
      cur[k] = now[k];
    });
    if (s && JSON.stringify(cur) !== JSON.stringify(rememberedTimers[me.city] || {})) { rememberedTimers[me.city] = JSON.parse(JSON.stringify(cur)); save(s); }
  }
  var rememberedTimers = {};
  // ===== Today: your own XP, cash and gold gained today =====
  // Each time the game's player data (getMe) changes, its xp (the total, which only grows), cash and gold are compared with the last
  // values seen, and the difference is booked to what you just did. That comes from the game itself: a finished mission (questsCompleted
  // goes up), collected protection money (protectMoneyStartedAt changes), a fight started (its attackSurvivalFn, attackWantedFn and
  // startDuelFn requests), a game area's data changing (gang war, butcher, family...), and otherwise the page you're on.
  // Up is earned; cash or gold going down is spent. Fight rewards are paid when the fight is claimed, after its replay, so a hint
  // counts for 3 minutes and the latest one wins.
  // The last values are kept in localStorage (syn-today), shared by every open game tab, and only newer data than that is used,
  // so two tabs never count anything twice. A change from while the game was closed is booked as "While closed", unless it spans
  // the 00:00 UTC reset: then it can't be split between the days and is left out.
  // syn-today = {id, last: {xp, cash, gold, q, pm, at}, days: {"YYYY-MM-DD": {from, src: {source: {xp, cash, gold}}, spent: {cash, gold}}}}.
  var TODAY_KEY = "syn-today", TODAY_HINT = 3 * 60000, TODAY_WAIT = 1500, TODAY_DAYS = 8;
  var todayHooked = null, todaySession = false, todayHint = { src: "", at: 0 }, todayRefs = {};
  var TODAY_NAMES = { missions: "🎯 Missions", protection: "💰 Protection money", survival: "🛡️ Survival", wanted: "🚨 Wanted", police: "👮 Police",
    duels: "⚔️ Duels", gangwar: "🗺️ Gang war", butcher: "🔪 Butcher", eddy: "🧊 Eddy Frost", law: "💼 Breaking the law", family: "👨‍👩‍👦 Family",
    shops: "🛒 Shops", gang: "🧑‍🤝‍🧑 Gang", character: "💪 Character", achievements: "🏆 Achievements", away: "💤 While closed", other: "❔ Other" };
  var TODAY_PATHS = { "/game/godfather": "missions", "/game/police": "police", "/game/duel": "duels", "/game/gangwar": "gangwar", "/game/shops": "shops",
    "/game/gang": "gang", "/game/family": "family", "/game/character": "character" };
  function todayRaw() { try { var k = acctKey(TODAY_KEY); return k && localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function todayLoad() { var t; try { t = JSON.parse(todayRaw() || "{}"); } catch (e) { t = null; } t = t && typeof t === "object" ? t : {}; t.days = t.days || {}; return t; }
  function todaySave(t) {
    var keep = Object.keys(t.days).sort().slice(-TODAY_DAYS), days = {};
    keep.forEach(function (k) { days[k] = t.days[k]; });
    t.days = days;
    try { var tk = acctKey(TODAY_KEY); if (tk) { localStorage.setItem(tk, JSON.stringify(t)); } } catch (e) {}
  }
  function todayDay(t, k, from) {
    if (!t.days[k]) { t.days[k] = { from: from, src: {}, spent: { cash: 0, gold: 0 } }; }
    return t.days[k];
  }
  function todayMeOf(d) { return d && (typeof d.xp === "number" ? d : d.user && typeof d.user.xp === "number" ? d.user : null); }
  // A request that tells what you're doing: a game area's data that changed (same data again doesn't count) or a fight that started.
  function todayQuerySrc(k) {
    var a = k[0], b = k[1];
    if (a === "getActiveQuest") { return "missions"; }
    if (a === "city") { return b === "gangwar" || b === "cityQuestFight" ? "gangwar" : b === "survivalReplay" ? "survival" : b === "wantedReplay" ? "wanted" : ""; }
    return a === "butcher" ? "butcher" : a === "eddyFrost" ? "eddy" : a === "breakingTheLaw" ? "law" : a === "familyWar" || a === "familyAccount" ? "family" : "";
  }
  function todayMutationSrc(k) {
    var a = String(k[0] || "");
    return /survival/i.test(a) ? "survival" : /wanted/i.test(a) ? "wanted" : /duel/i.test(a) ? "duels" : /breakingthelaw/i.test(a) ? "law" : /eddy/i.test(a) ? "eddy" : /butcher/i.test(a) ? "butcher" : "";
  }
  function hookToday() {
    if (!client) { findClient(); }
    if (!client || todayHooked === client || typeof client.getMutationCache !== "function") { return; }
    todayHooked = client;
    client.getQueryCache().subscribe(function (ev) {
      try {
        if (!ev || ev.type !== "updated" || !ev.action || ev.action.type !== "success" || !ev.query) { return; }
        var q = ev.query, k = q.queryKey || [];
        if (k[0] === "getMe") { todaySeen(q); return; }
        if (k[0] === "questlog" && k[1] === "achievements") { todayAch(q.state.data); return; }
        var src = todayQuerySrc(k);
        if (!src || todayRefs[q.queryHash] === q.state.data) { return; }
        todayRefs[q.queryHash] = q.state.data;
        todayHint = { src: src, at: Date.now() };
      } catch (e) {}
    });
    client.getMutationCache().subscribe(function (ev) {
      try {
        var m = ev && ev.mutation, k = m && m.options && m.options.mutationKey, src = k ? todayMutationSrc(k) : "";
        if (src && ev.type === "updated" && ev.action && (ev.action.type === "pending" || ev.action.type === "success")) { todayHint = { src: src, at: Date.now() }; }
      } catch (e) {}
    });
    var q = client.getQueryCache().find({ queryKey: ["getMe"] });
    if (q) { todaySeen(q); }
  }
  function todaySeen(q) {
    var me = todayMeOf(q.state.data), at = q.state.dataUpdatedAt || Date.now();
    if (!me || me.id == null) { return; }
    var t = todayLoad(), prev = String(t.id) === String(me.id) ? t.last : null, first = !todaySession;
    if (prev && at <= prev.at) { return; } // older data than what's been counted already (another tab got there first)
    todaySession = true;
    var cur = { xp: +me.xp || 0, cash: +me.cash || 0, gold: +me.gold || 0, q: +me.questsCompleted || 0, pm: String(me.protectMoneyStartedAt || ""), at: at };
    var k = dayKey(at);
    t.id = me.id; t.last = cur;
    todayDay(t, k, at);
    var d = prev ? { xp: cur.xp - prev.xp, cash: cur.cash - prev.cash, gold: cur.gold - prev.gold } : null;
    todaySave(t);
    if (!d || !d.xp && !d.cash && !d.gold || dayKey(prev.at) !== k) { return; } // nothing new, or it spans the reset
    var src = first && at - prev.at > 2 * 60000 ? "away" : cur.q > (prev.q || 0) ? "missions" : cur.pm !== (prev.pm || "") && d.cash > 0 ? "protection" : "";
    // The game refreshes the area's data around the same time as the player data, so the hint gets a moment to arrive.
    setTimeout(function () { todayBook(k, d, src || todaySource()); }, src ? 0 : TODAY_WAIT);
  }
  function todaySource() {
    var path = location.pathname.replace(/\/+$/, ""), hint = Date.now() - todayHint.at < TODAY_HINT ? todayHint.src : "";
    if (path === "/game/police" && hint !== "wanted") { return "police"; }
    return hint || TODAY_PATHS[path] || "other";
  }
  // Achievements (honor ranks, duels won, missions, …) pay their gold on the server the moment you reach them, so it arrives with
  // whatever you just did. The game then shows them from its list of unseen ones ({unseen: [{kind, level, gold, allAttributes}]}),
  // and that gold goes to one Achievements row: taken from the gain just booked, or held for a few minutes for the next one.
  // t.ach = {"KIND-level": at} (each counted once), t.achPend = {gold, at}, t.lastBk = {k, src, gold, at}.
  var TODAY_ACH_WAIT = 5 * 60000;
  function todayAch(data) {
    var list = data && Array.isArray(data.unseen) ? data.unseen : [];
    if (!list.length) { return; }
    var t = todayLoad(), now = Date.now(), changed = false;
    t.ach = t.ach || {};
    list.forEach(function (a) {
      var key = a.kind + "-" + a.level, g = +a.gold || 0;
      if (!g || t.ach[key]) { return; }
      t.ach[key] = now; changed = true;
      var lb = t.lastBk, day = lb && t.days[lb.k], from = day && day.src[lb.src];
      if (lb && now - lb.at < TODAY_ACH_WAIT && from && lb.gold > 0) {
        var m = Math.min(g, lb.gold, from.gold || 0);
        from.gold -= m; lb.gold -= m; g -= m;
        var e = day.src.achievements = day.src.achievements || { xp: 0, cash: 0, gold: 0 };
        e.gold += m;
      }
      if (g > 0) { var p = t.achPend && now - t.achPend.at < TODAY_ACH_WAIT ? t.achPend.gold : 0; t.achPend = { gold: p + g, at: now }; }
    });
    Object.keys(t.ach).forEach(function (key) { if (now - t.ach[key] > TODAY_DAYS * 864e5) { delete t.ach[key]; } });
    if (changed) { todaySave(t); }
  }
  function todayBook(k, d, src) {
    var t = todayLoad(), day = todayDay(t, k, Date.now()), now = Date.now();
    var pend = t.achPend && now - t.achPend.at < TODAY_ACH_WAIT ? t.achPend.gold : 0;
    if (pend > 0 && d.gold > 0) {
      var m = Math.min(pend, d.gold), a = day.src.achievements = day.src.achievements || { xp: 0, cash: 0, gold: 0 };
      a.gold += m; d = { xp: d.xp, cash: d.cash, gold: d.gold - m };
      t.achPend = pend - m > 0 ? { gold: pend - m, at: t.achPend.at } : null;
    }
    t.lastBk = { k: k, src: src, gold: Math.max(0, d.gold || 0), at: now };
    var e = day.src[src] = day.src[src] || { xp: 0, cash: 0, gold: 0 };
    ["xp", "cash", "gold"].forEach(function (f) {
      var v = d[f] || 0;
      if (v > 0) { e[f] += v; } else if (v < 0 && f !== "xp") { day.spent[f] += -v; }
    });
    todaySave(t);
  }
  function todaySum(day) {
    var sum = { xp: 0, cash: 0, gold: 0 };
    Object.keys(day && day.src || {}).forEach(function (k) { ["xp", "cash", "gold"].forEach(function (f) { sum[f] += day.src[k][f] || 0; }); });
    return sum;
  }
  function todayNum(v) { return v ? Math.round(v).toLocaleString("en-US") : "<span style='color:var(--muted)'>–</span>"; }
  // Member edition, under Today: your own activity points (from the family list), your streak and your last 14 days.
  function myActivityHtml(s) {
    var h = "<div class='dqhead' style='margin-top:12px'><span class='t grow'>Your activity points</span><span>day resets in " + untilReset() + "</span></div>";
    var mine = last && members(last.fam).filter(isMe)[0];
    if (!mine) { return h + "<div class='mqnote'>Open the game's Family tab once to load your activity.</div>"; }
    var mid = dayStart(Date.now()), left = Math.max(0, FULL - mine.today);
    return h + "<div class='dqfacts'>Today <b class='" + apClass(mine.today) + "'>" + mine.today + "</b> · Yesterday <b>" + mine.yesterday + "</b> · "
      + (left ? "<b>" + left + "</b> more for the full family bonus" : "✅ Full family bonus reached") + "</div>"
      + "<table class='mem'><tbody><tr class='trend'><td>" + trendHtml(s, mine, mid, null) + "</td></tr></tbody></table>"
      + "<div class='mqnote'>The bars fill in as you play: a day is saved when the game is open after the next reset. Yesterday always comes from the game.</div>";
  }
  function todayHtml() {
    var me = duelMe() || todayMeOf(client && client.getQueryData && client.getQueryData(["getMe"]));
    if (!me) { return "<div class='mqnote'>Your player data hasn't loaded yet.</div>"; }
    var t = todayLoad(), now = Date.now(), k = dayKey(now), mine = String(t.id) === String(me.id), day = mine ? t.days[k] : null;
    var start = Date.parse(k + "T00:00:00Z"), y = mine ? t.days[dayKey(now - DAY)] : null, h = "";
    h += "<div class='dqhead'><span class='t grow'>Gained today</span><span>" + (day && day.from > start + 5 * 60000 ? "counting since " + clock(day.from) : "since 00:00 UTC (" + clock(start) + ")") + "</span></div>";
    var keys = Object.keys(day && day.src || {}).filter(function (s2) { var e = day.src[s2]; return e.xp || e.cash || e.gold; });
    if (!keys.length) {
      h += "<div class='nomatch'>Nothing gained yet today. Finish a mission, a survival or a fight and it shows up here.</div>";
    } else {
      keys.sort(function (a, b) { return day.src[b].xp - day.src[a].xp || day.src[b].cash - day.src[a].cash; });
      var sum = todaySum(day);
      h += "<table class='dq'><thead><tr><th style='text-align:left'>From</th><th>XP</th><th>Cash</th><th>Gold</th></tr></thead><tbody>";
      keys.forEach(function (s2) {
        var e = day.src[s2];
        h += "<tr><td class='nm2' style='text-align:left'>" + esc(TODAY_NAMES[s2] || s2) + "</td><td>" + todayNum(e.xp) + "</td><td>" + todayNum(e.cash) + "</td><td>" + todayNum(e.gold) + "</td></tr>";
      });
      h += "<tr style='font-weight:700'><td style='text-align:left'>Total</td><td>" + todayNum(sum.xp) + "</td><td>" + todayNum(sum.cash) + "</td><td>" + todayNum(sum.gold) + "</td></tr></tbody></table>";
    }
    if (day && (day.spent.cash || day.spent.gold)) {
      h += "<div class='mqnote'>Spent today: " + [day.spent.cash ? day.spent.cash.toLocaleString("en-US") + " cash" : "", day.spent.gold ? day.spent.gold.toLocaleString("en-US") + " gold" : ""].filter(Boolean).join(" · ") + "</div>";
    }
    if (y) {
      var ys = todaySum(y);
      h += "<div class='mqnote'>Yesterday: " + ys.xp.toLocaleString("en-US") + " XP · " + ys.cash.toLocaleString("en-US") + " cash · " + ys.gold.toLocaleString("en-US") + " gold" + (y.from > Date.parse(dayKey(now - DAY) + "T00:00:00Z") + 5 * 60000 ? " (from " + clock(y.from) + ")" : "") + "</div>";
    }
    h += "<div class='mqnote'>Counted on this PC while the game is open. If the game was closed, what came in meanwhile shows as While closed. Starts again at 00:00 UTC.</div>";
    return h;
  }

  // Timers: an icon for each kind of thing running out (the kind's name is its tooltip).
  var TIMER_ICONS = { Gang: "🕴️", "Mission booster": "🚗", Food: "🍔" };
  function timersHtml(s) {
    var me = duelMe(), now = Date.now(), h = "";
    if (!me) { return "<div class='mqnote'>Your player data hasn't loaded yet.</div>"; }
    var rows = [];
    (me.gang || []).forEach(function (g) { if (g) { rows.push({ kind: "Gang", name: GANG_NAMES[g.id] || mqNice(g.id), at: timeOf(g.endsAt), href: "/game/gang" }); } });
    var b = me.missionBooster;
    if (b && b.id && timeOf(b.endsAt)) { rows.push({ kind: "Mission booster", name: BOOSTER_NAMES[b.id] || mqNice(String(b.id)), at: timeOf(b.endsAt), href: "/game/shops" }); }
    (me.food || []).forEach(function (f) {
      var it = f && f.item;
      if (it && it.usedAt && it.durationDays) {
        var end = timeOf(it.usedAt) + it.durationDays * DAY;
        if (end > now) { rows.push({ kind: "Food", name: mqItemInfo({ id: String(it.id), tier: it.tier || "" }).name, at: end, href: "/game/shops" }); }
      }
    });
    if ((me.food || []).length) { loadMqItems(); }
    rows.sort(function (x, y) { return x.at - y.at; });
    // The same thing running out at the same minute is one row with a count (four Pickpockets hired together: "Pickpocket ×4").
    rows = rows.filter(function (r, i) { var m = rows.slice(0, i).filter(function (x) { return x.kind === r.kind && x.name === r.name && Math.abs(x.at - r.at) < 60000; })[0]; if (m) { m.n = (m.n || 1) + 1; } return !m; });
    h += "<div class='dqhead'><span class='t grow'>Running out</span></div>";
    if (!rows.length) { h += "<div class='nomatch'>No gang members, booster or food running.</div>"; }
    else {
      h += "<table class='dq'><tbody>";
      rows.forEach(function (r) {
        var left = r.at - now, cls = left <= 0 ? "lo" : left <= DAY ? "md" : "";
        h += "<tr><td class='ki' title='" + esc(r.kind) + "'>" + (TIMER_ICONS[r.kind] || "•") + "</td><td class='nm2'><a class='who' href='" + r.href + "'>" + esc(r.name) + "</a>" + (r.n > 1 ? "<span class='cnt'>×" + r.n + "</span>" : r.kind === "Mission booster" ? "<span class='cnt'>mission booster</span>" : "") + "</td><td class='w " + cls + "' style='white-space:nowrap;font-weight:600'>" + (left > 0 ? leftText(left) : "ended") + "</td></tr>";
      });
      h += "</tbody></table>";
    }
    var cd = duelCooldown(), cell = function (t) { return !t ? "–" : t > now ? leftText(t - now) : "<span style='color:#93d36d'>ready</span>"; };
    // Each district has one bonus opponent, so the timer only matters while one is left to fight. The map's data says, for the current city.
    // Since the reset update the free-fight time is in the map's data too (it used to be on the player).
    var gq = client && client.getQueryCache().find({ queryKey: ["city", "gangwar"] }), gd = gq && gq.state.data, quests = gd && gd.cityQuests, bossText = "";
    var bossAt = timeOf(gd && gd.nextBossFightAt || me.nextBossFightAt);
    if (Array.isArray(quests)) {
      var bossIn = function (st) { return quests.filter(function (q) { return q.status === st; }).map(function (q) { return q.district + 1; }); }, wonBoss = bossIn("FIGHT_WON"), openBoss = bossIn("FIGHT_AVAILABLE");
      bossText = wonBoss.length ? "reward waiting, district " + wonBoss.join(", ") : openBoss.length ? "district " + openBoss.join(", ") + " · " + cell(bossAt || 1) : "none to fight";
    }
    h += "<div class='dqhead' style='margin-top:12px'><span class='t grow'>Free again in</span></div><table class='dq'><thead><tr><th></th>" + Object.keys(CITY_NAMES).map(function (c) { return "<th class='" + (c === me.city ? "here" : "") + "' style='text-align:right'" + (c === me.city ? " title='You are here'" : "") + ">" + CITY_NAMES[c] + "</th>"; }).join("") + "</tr></thead><tbody>";
    var all = s.cityTimers || {};
    CITY_TIMERS.forEach(function (t) {
      h += "<tr><td style='color:var(--fg);white-space:nowrap'>" + t[1] + "</td>" + Object.keys(CITY_NAMES).map(function (c) { return "<td class='" + (c === me.city ? "here" : "") + "' style='text-align:right;white-space:nowrap'>" + cell(all[c] && all[c][t[0]]) + "</td>"; }).join("") + "</tr>";
    });
    h += "</tbody></table><div class='dqfacts' style='margin-top:8px'>" + (cd ? "Duel: <b>" + cell(cd) + "</b>" : "") + (bossText ? (cd ? " · " : "") + "Bonus opponent: <b>" + bossText + "</b>" : "") + "</div>";
    return h + "<div class='mqnote'>The city table fills in as you visit each shop, wanted and gang war page in that city. – means not seen yet.</div>";
  }

  function duelCooldown() {
    if (!client) { return null; }
    var at = 0;
    client.getQueryCache().findAll().forEach(function (q) { var d = q.state && q.state.data; if (d && d.nextDuelAttackAt) { at = new Date(d.nextDuelAttackAt).getTime() || 0; } });
    return at;
  }
  function duelHtml(s) {
    var scan = s.duelScan, me = duelMe(), running = duelState && duelState.running, myRank = me && me.ranking && +me.ranking.position || scan && scan.myRank || 0, cd = duelCooldown(), now = Date.now();
    var h = "<div class='dqhead'><span class='grow'>Scan the players around you</span><span class='seg'>" + DUEL_RANGES.map(function (n) {
      return "<button type='button' data-duelrange='" + n + "'" + (n === duelRange ? " class='on'" : "") + " title='" + n + " places above you and " + Math.ceil(n / 2) + " below'>" + n + "</button>";
    }).join("") + "</span><button type='button' class='go' data-duelscan" + (running ? " disabled" : "") + ">" + (scan ? "Scan again" : "Scan") + "</button></div>";
    h += "<div class='dqfacts'>" + (myRank ? "Your rank <b>#" + myRank + "</b>" : "") + (me && me.xp != null && last ? "" : "")
      + (cd ? (myRank ? " · " : "") + (cd > now ? "Free attack in <b>" + leftText(cd - now) + "</b>" : "Free attack <b>ready</b>") : "") + "</div>";
    if (running) { h += "<div class='st wait'>" + esc(duelState.step) + "</div>" + (duelState.total ? "<div class='bar' style='margin:6px 0'><i style='width:" + Math.round(duelState.done / duelState.total * 100) + "%'></i></div>" : ""); }
    if (duelState && duelState.error) { h += "<div class='st bad'>Couldn't scan: " + esc(duelState.error) + ".</div>"; }
    if (!scan) { return h + (running ? "" : "<div class='mqnote'>Press Scan to rate the players around your rank. It loads them one by one, about a second each, and starts no fights.</div>") + damageHtml() + (("")); }
    var cap = duelCap(me), used = {};
    scan.rows.forEach(function (r) { used[r.id] = attacksToday(s, r.id); });
    var count = function (min) { return scan.rows.filter(function (r) { return r.win >= min && (!min || used[r.id] < cap); }).length; }, capped = scan.rows.filter(function (r) { return used[r.id] >= cap; }).length;
    h += "<div class='mfilters'>" + [[70, "Beatable 70%+"], [50, "50%+"], [0, "All"]].map(function (o) {
      return "<button type='button' data-duelfilter='" + o[0] + "'" + (duelFilter === o[0] ? " class='on'" : "") + ">" + o[1] + " " + count(o[0]) + "</button>";
    }).join("") + "</div>";
    // Players above you first, best rank on top; those below you after them, faded.
    var rows = scan.rows.filter(function (r) { return r.win >= duelFilter && (!duelFilter || used[r.id] < cap); }), est = {};
    var model = honorModel(s), myH = me && +me.honor || scan.myHonor;
    scan.rows.forEach(function (r) { est[r.id] = honorEstimate(model, r, myH); });
    // What a fight is worth on average: the win weighed by the win chance, less the loss weighed by the chance of losing.
    var worth = function (r) { return (est[r.id] || 0) * r.win / 100 - honorLoss(model, r, myH) * (100 - r.win) / 100; };
    if (duelSort === "honor") { rows = rows.slice().sort(function (a, b) { return (used[a.id] >= cap) - (used[b.id] >= cap) || worth(b) - worth(a); }); }
    var honorTip = "An estimate from the rule found in real fights: usually within 1.5×, sometimes 2.4×.";
    h += "<div class='dqhead' style='margin-top:0'><span class='grow'>Sort</span><span class='seg'>" + [["rank", "Best rank"], ["honor", "Best honor"]].map(function (o) {
      return "<button type='button' data-duelsort='" + o[0] + "'" + (duelSort === o[0] ? " class='on'" : "") + (o[0] === "honor" ? " title='Honor if you win, weighed by your win chance'" : "") + ">" + o[1] + "</button>";
    }).join("") + "</span></div>";
    if (!rows.length) { h += "<div class='nomatch'>Nobody in this range at " + duelFilter + "%+. Try a wider scan or a lower filter.</div>"; }
    else {
      h += "<table class='dq'><thead><tr><th>Rank</th><th>Player</th><th>Lv</th><th>Win</th><th title='" + esc(honorTip + " First number: if you win. Second: if you lose.") + "'>Honor</th><th></th></tr></thead><tbody>";
      rows.forEach(function (r) {
        var cls = r.win >= 70 ? "hi" : r.win >= 50 ? "md" : "lo";
        var full = used[r.id] >= cap;
        h += "<tr" + (r.rank > scan.myRank || full ? " class='below'" : "") + "><td>#" + r.rank + "</td><td class='nm2'>" + specIcon(r.spec)
          + "<a class='who' href='/game/player/" + esc(r.id) + "' title='" + esc((r.family ? r.family + ". " : "") + "Open profile") + "'>" + esc(r.name) + "</a>" + (r.ours ? " <span class='idle' title='In our family'>🎩</span>" : "") + "</td><td>" + r.level + "</td><td class='w " + cls + "'>" + r.win + "%</td><td style='white-space:nowrap' title='" + esc(honorTip + " Win about +" + (est[r.id] || 0).toLocaleString("en-US") + ", lose about −" + honorLoss(model, r, myH).toLocaleString("en-US") + ". Worth about " + Math.round(worth(r)).toLocaleString("en-US") + " a fight at this win chance.") + "'>" + (est[r.id] ? "+" + honorShort(est[r.id]) + " <span class='idle'>−" + honorShort(honorLoss(model, r, myH)) + "</span>" : "?") + "</td>"
          + "<td style='white-space:nowrap'>" + (full ? "<span class='idle' title='You attacked them " + used[r.id] + " times today, the daily limit. Resets at 00:00 UTC.'>" + used[r.id] + "/" + cap + " today</span>"
            : "<a class='fight' href='/game/duel/compare/" + esc(r.id) + "' title='Open the game&#39;s fight screen. Nothing starts until you press its button." + (used[r.id] ? " Attacked " + used[r.id] + " of " + cap + " times today." : "") + "'>" + (used[r.id] ? used[r.id] + "/" + cap + " " : "") + "Fight ›</a>") + "</td></tr>";
      });
      h += "</tbody></table>";
    }
    var age = Math.max(0, Math.round((now - scan.at) / 60000));
    if (capped && duelFilter) { h += "<div class='mqnote'>" + capped + " player" + (capped === 1 ? "" : "s") + " hidden: already attacked " + cap + " times today. See All.</div>"; }
    return h + damageHtml() + adviceHtml(s) + (("")) + "<div class='mqnote'>Scanned " + (age < 1 ? "just now" : age < 60 ? age + "m ago" : leftText(now - scan.at) + " ago") + (scan.partial ? ", some players couldn't be loaded" : "") + ". Win % is " + DUEL_SIMS + " simulated fights, using your consumables. A real fight can still go either way." + fightCheckNote(s) + "</div>";
  }

  // ----- Player card: on a player's profile (or the game's fight screen for them) a small card shows your win chance against them,
  // the honor, today's attacks on them and your past fights with them. Same opponent request and simulated fights as the Duels scan,
  // one request per player, kept 10 minutes. Information only: no fight button, it never starts anything.
  var PCARD_KEEP = 600000, pcardData = {}, pcardShut = "", pcardLastId = "", pcardEl = null, pcardShown = "";
  var PCARD_CSS = "#syn-pcard{--bg:#1d1015;--fg:#f4e7ea;--muted:#b2939b;--line:#2d1820;--accent:#ff4b5c;position:fixed;z-index:2147483645;width:340px;background:var(--bg);color:var(--fg);"
    + "font:13px/1.4 system-ui,sans-serif;border:2px solid var(--accent);border-radius:10px;padding:8px 10px 10px;box-shadow:0 10px 30px rgba(0,0,0,.5);text-align:left}"
    + "#syn-pcard.miami{--bg:linear-gradient(180deg,#0e2430,#0a1820);--fg:#e4f5f6;--muted:#86aeb6;--line:#15333f;--accent:#22d3c5}"
    + "#syn-pcard.hk{--bg:linear-gradient(180deg,#121637,#0b0e24);--fg:#e8eaff;--muted:#9097c6;--line:#1d2348;--accent:#4db2ff}"
    + "#syn-pcard *{box-sizing:border-box}#syn-pcard .ph{display:flex;align-items:center;gap:6px;cursor:move;user-select:none;font-weight:700;margin-bottom:4px}"
    + "#syn-pcard .ph span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#syn-pcard .ph button{all:unset;cursor:pointer;color:var(--muted);font-size:16px;padding:0 4px}"
    + "#syn-pcard .ph button:hover{color:var(--fg)}#syn-pcard .pg{display:grid;grid-template-columns:1fr 1fr;gap:5px}"
    + "#syn-pcard .pc{background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:7px;padding:4px 8px;font-size:12px;line-height:1.35;min-width:0}"
    + "#syn-pcard .pc>i{display:block;font-style:normal;font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}#syn-pcard .pc b.big{font-size:22px;line-height:1.1}"
    + "#syn-pcard .hi{color:#93d36d}#syn-pcard .md{color:#e8c46a}#syn-pcard .lo{color:#ff8a8a}#syn-pcard .mu{color:var(--muted);font-size:11.5px}"
    + "#syn-pcard.xmas{border-color:var(--rim);box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 0 1px rgba(255,210,90,.3),0 0 22px rgba(255,60,70,.25);padding-top:20px;overflow:hidden;--xh:420px}"
    + "#syn-pcard .xsnow{position:absolute;inset:0;z-index:0;pointer-events:none}#syn-pcard .xsnow i{position:absolute;top:-8px;border-radius:50%;background:var(--flake);opacity:.4;animation:xfall linear infinite}"
    + "#syn-pcard>:not(.xsnow){position:relative;z-index:1}#syn-pcard.xmas .pc{border-color:rgba(255,210,90,.18)}"
    + "@keyframes xfall{to{transform:translate(18px,var(--xh,600px))}}@keyframes xtw{from{opacity:.55}to{opacity:1}}"
    + "@media (prefers-reduced-motion:reduce){#syn-pcard.xmas::before,#syn-pcard.xmas::after{animation:none}#syn-pcard .xsnow{display:none}}"
    + "#syn-pcard.wide{width:760px;max-width:calc(100vw - 16px)}#syn-pcard.wide.g7{width:880px}#syn-pcard.wide.g7 .pg{grid-template-columns:1.4fr repeat(6,minmax(0,1fr))}"
    + "#syn-pcard button.fg{font:600 10.5px system-ui,sans-serif;padding:1px 7px;margin:1px 0;border-radius:5px;border:1px solid var(--accent);background:transparent;color:var(--fg);cursor:pointer}#syn-pcard button.fg:hover{background:var(--accent);color:#fff}#syn-pcard button.fg:disabled{opacity:.45;cursor:default}#syn-pcard .gbar{display:block;height:4px;margin-top:4px;border-radius:2px;background:rgba(255,255,255,.1);overflow:hidden}#syn-pcard .gbar i{display:block;height:100%;background:var(--accent);transition:width .3s}#syn-pcard.wide .pg{grid-template-columns:1.4fr repeat(5,minmax(0,1fr))}#syn-pcard.wide .pc{padding:3px 8px}#syn-pcard.wide .pc .mu,#syn-pcard.wide .pc .nm{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#syn-pcard.wide b.big{font-size:19px}"
    + "#syn-pcard .pc .nm{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#syn-pcard button.fx{all:unset;position:absolute;right:6px;top:3px;cursor:pointer;color:var(--muted);font-size:15px;line-height:1;z-index:2}"
    + "#syn-pcard.xmas button.fx{top:20px}#syn-pcard button.fx:hover{color:var(--fg)}#syn-pcard.wide{padding-right:22px}#syn-pcard.wide [data-pdrag]{cursor:move}"
    + "#syn-pcard img.cico{width:14px;height:14px;vertical-align:-2px;margin-right:3px}#syn-pcard .cdot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}";
  // In the Christmas season the card wears the panel's Christmas look: its colours and fairy lights are taken from the panel's own rules.
  function pcardCss() {
    var out = PCARD_CSS;
    ["#ID.xmas.ny{", "#ID.xmas.miami{", "#ID.xmas.hk{", "#ID.xmas::before,#ID.xmas::after{", "#ID.xmas::before{", "#ID.xmas::after{"].forEach(function (head) {
      var i = css.indexOf(head);
      if (i >= 0) { out += css.slice(i, css.indexOf("}", i) + 1).replace(/#ID/g, "#syn-pcard"); }
    });
    return out;
  }
  function pcardId(path) { var m = path.match(/^\/game\/(?:player|duel\/compare)\/(\d+)$/); return m ? m[1] : ""; }
  // Which card the page wants: "f<id>" on another family's page, the player id on a profile, else "".
  function pcardKey(path) { var f = fcardId(path); return f ? "f" + f : pcardId(path); }
  function pcardTick(path) {
    var key = pcardKey(path);
    if (key !== pcardLastId) { pcardLastId = key; pcardShut = ""; }
    if (key.charAt(0) === "f") { fcardTick(key.slice(1)); return; }
    var id = key;
    if (id && !client) { findClient(); }
    var me = id && client && duelMe();
    if (!id || pcardShut === id || !me || String(me.id) === id) { pcardShow(""); return; }
    var d = pcardData[id];
    if (!d || !d.busy && Date.now() - d.at > PCARD_KEEP) { pcardLoad(id, me); d = pcardData[id]; }
    pcardShow(pcardBody(id, me, d));
  }
  function pcardLoad(id, me) {
    pcardData[id] = { busy: true, at: Date.now() };
    duelTools().then(function (kit) {
      return client.fetchQuery(kit.opponent({ data: { id: +id } })).then(function (foe) {
        if (!foe) { throw new Error("this player couldn't be loaded"); }
        duelFoes[id] = foe;
        pcardData[id] = { at: Date.now(), foe: foe, win: duelWinChance(kit, duelMe() || me, foe) };
      });
    }).catch(function (e) { pcardData[id] = { at: Date.now(), error: String(e && e.message || e) }; }).then(function () { pcardTick(location.pathname.replace(/\/+$/, "")); });
  }
  function pcardBody(id, me, d) {
    var s = load(), scan = s.duelScan, row = scan && scan.rows.filter(function (r) { return String(r.id) === id; })[0], foe = d.foe || {};
    var name = foe.login || foe.name || row && row.name || "this player", ours = last && members(last.fam).some(function (m) { return String(m.id) === id; });
    var h = "<div class='ph' data-pdrag><span>⚔️ You vs " + specIcon(foe.spec || row && row.spec) + esc(name) + (ours ? " <span title='In our family'>🎩</span>" : "") + "</span><button type='button' data-pclose title='Close for this player'>×</button></div>";
    if (d.busy) { return h + "<div class='mu'>Working out your win chance…</div>"; }
    if (d.error) { return h + "<div class='mu'>Couldn't work it out: " + esc(d.error) + ".</div>"; }
    var cls = d.win >= 70 ? "hi" : d.win >= 50 ? "md" : "lo", n = function (v) { return v.toLocaleString("en-US"); }, cell = function (label, body, tip) { return "<div class='pc'" + (tip ? " title='" + esc(tip) + "'" : "") + "><i>" + label + "</i>" + body + "</div>"; };
    var model = honorModel(s), myH = +me.honor || scan && scan.myHonor || 0, foeH = +foe.honor || row && row.honor || 0, x = { honor: foeH };
    var win = honorEstimate(model, x, myH), loss = honorLoss(model, x, myH);
    var cap = duelCap(me), used = attacksToday(s, id), cd = duelCooldown(), now = Date.now();
    var past = (s.duelLog || []).filter(function (l) { return String(l.did) === id && String(l.aid) === String(me.id) || String(l.aid) === id && String(l.did) === String(me.id); }).map(function (l) {
      var mine = String(l.aid) === String(me.id);
      return { won: mine ? l.won !== false : !l.won, honor: mine ? l.gain : l.dgain, when: l.when || l.at, mine: mine };
    }).sort(function (a, b) { return b.when - a.when; }), w = past.filter(function (p) { return p.won; }).length, p0 = past[0];
    h += "<div class='pg'>" + cell("Win chance", "<b class='big " + cls + "'>" + d.win + "%</b>", DUEL_SIMS + " simulated fights with your gear and consumables. A real fight can still go either way.")
      + cell("Honor", win ? "<b class='hi'>+" + n(win) + "</b> win<br><span class='lo'>−" + n(loss) + "</span> lose" : "<span class='mu'>Not known yet</span>", win ? "An estimate from the rule found in real fights: usually within 1.5×, sometimes 2.4×." : "Run a Duels scan that includes them.")
      + cell("Today", (used >= cap ? "<b class='lo'>" + used + "/" + cap + "</b> attacks, limit" : used + "/" + cap + " attacks") + (cd ? "<br>Free attack " + (cd > now ? "in <b>" + leftText(cd - now) + "</b>" : "<b class='hi'>ready</b>") : ""), "The daily limit resets at 00:00 UTC.")
      + cell("Your fights", past.length ? "<span class='hi'>" + w + " won</span> · <span class='lo'>" + (past.length - w) + " lost</span><br><span class='mu'>Last " + (p0.won ? "won" : "lost") + ", " + leftText(Math.max(60000, now - p0.when)) + " ago</span>" : "<span class='mu'>None yet</span>",
        p0 ? "Last fight: " + (p0.won ? "won" : "lost") + (p0.mine ? "" : " (they attacked you)") + (p0.honor ? ", " + (p0.honor > 0 ? "+" : "−") + n(Math.abs(p0.honor)) + " honor" : "") + "." : "")
      + "</div>";
    return h;
  }
  var fcardData = {};
  function fcardId(path) {
    if (path !== PAGE) { return ""; }
    var f = new URLSearchParams(location.search).get("familyId");
    return f && /^\d+$/.test(f) && !(last && String(last.fam.id) === f) ? f : "";
  }
  function fcardCached(fid) {
    var best = null;
    if (!client) { findClient(); }
    if (!client) { return null; }
    client.getQueryCache().findAll({ queryKey: ["family"] }).forEach(function (q) {
      var k = q.queryKey[1], d = q.state.data, fam = d && (Array.isArray(d.members) ? d : d.family);
      if (k && typeof k === "object" && String(k.familyId) === fid && fam && Array.isArray(fam.members) && (!best || q.state.dataUpdatedAt > best.at)) { best = { fam: fam, at: q.state.dataUpdatedAt }; }
    });
    return best;
  }
  function fcardTick(fid) {
    if (!last || pcardShut === "f" + fid) { pcardShow(""); return; }
    var d = fcardCached(fid) || fcardData[fid];
    if (!d && !fcardData[fid]) {
      fcardData[fid] = { busy: true, at: Date.now() };
      familyById(fid).then(function (fam) { fcardData[fid] = fam && Array.isArray(fam.members) ? { fam: fam, at: Date.now() } : { error: "this family couldn't be loaded", at: Date.now() }; },
        function (e) { fcardData[fid] = { error: String(e && e.message || e), at: Date.now() }; }).then(function () { pcardTick(location.pathname.replace(/\/+$/, "")); });
      d = fcardData[fid];
    }
    pcardShow(fcardBody(fid, d), MEMBER && !warTabOk() ? "wide" : "wide g7");
  }
  function fcardBody(fid, d) {
    var cell = function (label, body, tip) { return "<div class='pc'" + (tip ? " title='" + esc(tip) + "'" : "") + "><i>" + label + "</i>" + body + "</div>"; }, n = function (v) { return (+v || 0).toLocaleString("en-US"); };
    var x = "<button type='button' class='fx' data-pclose title='Close for this family'>×</button>";
    if (!d.fam) { return x + "<div class='pg' data-pdrag>" + cell("🏴 Family", "<span class='mu'>" + (d.busy ? "Loading this family…" : "Couldn't load it: " + esc(d.error) + ".") + "</span>") + "</div>"; }
    var fam = d.fam, s = load(), us = summary(last.fam), them = summary(fam), ratio = them.strength ? us.strength / them.strength : 9, c = chance(s, ratio), now = Date.now();
    var row = s.scan && s.scan.list.filter(function (t) { return String(t.id) === fid; })[0], rank = fam.rank || row && row.rank, honor = fam.honor || row && row.honor, lv = typeof fam.level === "number" ? fam.level : row && row.level;
    var cls = c >= 65 ? "hi" : c >= 40 ? "md" : "lo";
    // Can we attack them now: our own 24-hour rule, their current wars, then the game's own reason, if it gave one.
    var sw = Array.isArray(fam.scheduledWars) ? fam.scheduledWars : [], by = sw.filter(function (w) { return String(w.defenderId) === fid && startOf(w) > now; }), on = sw.filter(function (w) { return String(w.attackerId) === fid && startOf(w) > now; });
    var cool = coolUntil(fid), blocked = fam.warDeclaration ? String(fam.warDeclaration.blocked || "") : "", st;
    var stTip = "";
    if (cool > now) { st = "<b class='lo'>Not yet</b><span class='mu'>again in " + leftText(cool - now) + "</span>"; stTip = "We attacked them in the last 24 hours. Again " + inTime(cool) + "."; }
    else if (by.length) { var free = Math.max.apply(null, by.map(startOf)); st = "<b class='md'>Under attack</b><span class='mu'>free in " + leftText(free - now) + "</span>"; stTip = "Attacked by " + by.map(function (w) { return nameOf(w.attacker); }).join(", ") + ". They can be attacked again once that battle is fought, " + inTime(free) + "."; }
    else if (blocked && !/prepar/i.test(blocked)) { st = "<b class='lo'>Can't attack</b><span class='mu'>" + esc(blocked) + "</span>"; stTip = blocked; }
    else { st = "<b class='hi'>Free to attack</b>" + (on.length ? "<span class='mu'>attacking " + esc(nameOf(on[0].defender)) + "</span>" : ""); }
    var past = warsOf(last.fam).filter(function (w) { return w.status === "finished" && (String(w.attackerId) === fid || String(w.defenderId) === fid); }), won = past.filter(function (w) { return w.winnerId === last.fam.id; }).length;
    return x + "<div class='pg' data-pdrag>"
      + cell("🏴 Us vs", "<span class='nm'>" + esc(fam.name || row && row.name || "this family") + "</span><span class='mu'>" + (rank ? "#" + rank + " · " : "") + them.members + " members" + (lv != null ? " · lv " + lv : "") + "</span>", honor ? "Honor " + n(honor) : "")
      + cell("War chance", "<b class='big " + cls + "'>~" + c + "%</b>" + (learned(s) ? "" : " <span class='mu' style='display:inline'>guess</span>"), learned(s) ? "Learned from " + lessonsNote(s) + "." : "A rough guess from strength until " + LEARN_MIN + " of our wars are logged. Who registers on the day changes it.")
      + cell("Strength", "<b>" + ratio.toFixed(2) + "×</b><span class='mu'>us " + n(us.strength) + " · them " + n(them.strength) + "</span>", "Every member counts, weighed by level². Over 1× means we're stronger on paper.")
      + cell("Levels", "avg <b>" + them.avg + "</b> · top 5 <b>" + them.top5 + "</b><span class='mu'>us " + us.avg + " · " + us.top5 + "</span>", "Their average and top-5 level, ours below.")
      + cell("Status", st, stTip)
      + (MEMBER && !warTabOk() ? "" : fcardGear(s, fid, cell))
      + cell("Our wars", past.length ? "<span class='hi'>" + won + " won</span> · <span class='lo'>" + (past.length - won) + " lost</span>" : "<span class='mu'>None yet</span>", "Our finished wars against them that the game still lists.")
      + "</div>";
  }
  function fcardGear(s, fid, cell) {
    var key = "fam-" + fid, g = s.gear && s.gear[key], run = gearRun && gearRun.key === key, tip = "Loads every fighter of both families with their gear (about a second each) and plays the war out " + GEAR_SIMS + " times, the way the game fights it. Everyone on both sides counts, since nobody has registered yet.";
    if (run) {
      // Short progress for the small box (the full step is in the tooltip): fighters loaded, then the war played out, with a bar.
      var st = gearRun.step || "", m = st.match(/fighter (\d+) of (\d+)/), pl = st.match(/(\d+)%/), done = m ? +m[1] / +m[2] * 0.85 : pl ? 0.85 + +pl[1] / 100 * 0.15 : 0;
      var short = m ? m[1] + " / " + m[2] + " fighters" : pl ? "Playing " + pl[1] + "%" : /^Waiting/.test(st) ? "Waiting…" : "Starting…";
      return cell("With gear", "<span class='mu'>" + short + "</span><span class='gbar'><i style='width:" + Math.round(done * 100) + "%'></i></span>", st);
    }
    var btn = "<button type='button' class='fg' data-fgear" + (gearRun ? " disabled title='Another gear check is running'" : g ? " title='Check again'" : "") + ">" + (g ? "🔄" : "🔍 Check") + "</button>";
    if (gearErr[key]) { return cell("With gear", btn + "<span class='mu lo'>" + esc(gearErr[key]) + "</span>", "Couldn't check: " + gearErr[key]); }
    if (!g) { return cell("With gear", btn, tip); }
    var cls = g.pct >= 65 ? "hi" : g.pct >= 40 ? "md" : "lo", age = Math.round((Date.now() - g.at) / 60000);
    return cell("With gear", "<b class='big " + cls + "'>" + g.pct + "%</b> " + btn + "<span class='mu'>lose ~" + g.lost[1] + " · " + (age < 1 ? "now" : age < 60 ? age + "m ago" : clock(g.at)) + "</span>",
      g.ours + " vs " + g.theirs + " fighters, everyone counted. We'd lose about " + g.lost[1] + " (" + g.lost[0] + "–" + g.lost[2] + ")." + (g.danger ? " Their danger: " + g.danger.name + " (~" + g.danger.wins + " duels won)." : "") + (g.missing && g.missing.length ? " Couldn't be loaded: " + g.missing.join(", ") + "." : ""));
  }
  function pcardShow(html, wide) {
    if (!html) { if (pcardEl) { pcardEl.remove(); pcardEl = null; } pcardShown = ""; return; }
    var look = city() + (xmasOn() ? " xmas" : "") + (wide ? " " + wide : ""), s = load();
    if (pcardEl && document.body.contains(pcardEl) && html + look + s.xmasSnow === pcardShown) { return; }
    pcardShown = html + look + s.xmasSnow;
    if (!pcardEl || !document.body.contains(pcardEl)) {
      if (!document.getElementById("syn-pcard-css")) { var st = document.createElement("style"); st.id = "syn-pcard-css"; st.textContent = pcardCss(); document.head.appendChild(st); }
      pcardEl = document.createElement("div"); pcardEl.id = "syn-pcard";
      pcardEl.addEventListener("click", function (e) {
        if (e.target.closest("[data-pclose]")) { pcardShut = pcardLastId; pcardShow(""); }
        if ((!MEMBER || warTabOk()) && e.target.closest("[data-fgear]") && pcardLastId.charAt(0) === "f") { runGear("fam", pcardLastId.slice(1)); }
      });
      pcardEl.addEventListener("mousedown", function (e) {
        if (!e.target.closest("[data-pdrag]") || e.target.closest("button")) { return; }
        var r = pcardEl.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        var move = function (ev) { pcardEl.style.left = Math.max(0, Math.min(innerWidth - 60, ev.clientX - dx)) + "px"; pcardEl.style.top = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy)) + "px"; };
        var up = function () { removeEventListener("mousemove", move); removeEventListener("mouseup", up); try { localStorage.setItem(pcardPosKey(), JSON.stringify({ x: parseInt(pcardEl.style.left, 10), y: parseInt(pcardEl.style.top, 10) })); } catch (e2) {} };
        addEventListener("mousemove", move); addEventListener("mouseup", up); e.preventDefault();
      });
      document.body.appendChild(pcardEl);
    }
    pcardEl.className = look;
    pcardEl.innerHTML = xmasSnowHtml(s) + html; // the snow follows the panel's ❄️ switch
    pcardPlace();
  }
  // Where the card goes: where it was dragged to last, else in the open space above the profile, just left of the game's
  // Equipment box (found by its heading), else the bottom left corner.
  function pcardPosKey() { return pcardEl && /\bwide\b/.test(pcardEl.className) ? "syn-fcard-pos" : "syn-pcard-pos2"; }
  // The family card: in the open space above the game's Members box (found by its heading), as wide as that box.
  function headingRect(text) {
    var it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (it.nextNode()) {
      var el = it.currentNode.parentElement;
      if (it.currentNode.nodeValue.trim() === text && !pcardEl.contains(el) && !(box && box.contains(el))) { var r = el.getBoundingClientRect(); if (r.width && r.height) { return r; } }
    }
    return null;
  }
  function pcardPlace() {
    var pos = null, x, y, wide = /\bwide\b/.test(pcardEl.className);
    try { pos = JSON.parse(localStorage.getItem(pcardPosKey()) || "null"); } catch (e) {}
    if (wide) {
      var mh = headingRect("Members");
      if (pos) { x = pos.x; y = pos.y; } else { x = mh ? mh.left - 8 : (innerWidth - pcardEl.offsetWidth) / 2; y = mh ? mh.top - 78 - pcardEl.offsetHeight : 8; }
    }
    else if (pos) { x = pos.x; y = pos.y; }
    else {
      var eq = null, it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (!eq && it.nextNode()) {
        var el = it.currentNode.parentElement;
        if (it.currentNode.nodeValue.trim() === "Equipment" && !pcardEl.contains(el) && !(box && box.contains(el))) { var r = el.getBoundingClientRect(); if (r.width && r.height) { eq = r; } }
      }
      x = eq ? eq.left - pcardEl.offsetWidth - 12 : 16;
      y = eq ? eq.top - 92 : innerHeight - pcardEl.offsetHeight - 110;
    }
    pcardEl.style.left = Math.max(4, Math.min(innerWidth - pcardEl.offsetWidth - 4, x)) + "px";
    pcardEl.style.top = Math.max(4, Math.min(innerHeight - 40, y)) + "px";
  }

  var trendId = "";

  // A member's last 14 finished days plus today, opened by clicking their row. One bar per day, coloured like the table
  // (100+, 50–99, under 50, 0), on a linear scale with a line at 100. Days without data stay empty.
  var TREND_DAYS = 14;
  function trendHtml(s, m, mid, att) {
    var days = [], top = FULL, known = 0, sum = 0, full = 0, rec = s.records || {}, best = rec.best && rec.best[m.id], rank = rec.rank && rec.rank[m.id], a = att && att[m.id];
    for (var i = TREND_DAYS; i >= 1; i--) {
      var t = mid - i * DAY, r = s.hist && s.hist[dayKey(t)], ap = r && r[m.id] ? r[m.id].ap : i === 1 ? m.yesterday : null;
      if (m.joinedAt && m.joinedAt > t + DAY) { ap = null; }
      days.push({ t: t, ap: ap });
      if (ap != null) { known++; sum += ap; if (ap >= FULL) { full++; } top = Math.max(top, ap); }
    }
    top = Math.max(top, m.today);
    days.push({ t: mid, ap: m.today, today: true });
    var bars = days.map(function (d) {
      var tip = shortDay(d.t) + (d.today ? " (today so far)" : "") + ": " + (d.ap == null ? "no data" : d.ap.toLocaleString("en-US") + " points");
      return "<span class='bc" + (d.today ? " today" : "") + "' title='" + tip + "'>" + (d.ap == null ? "" : "<i class='b " + apClass(d.ap) + "' style='height:" + Math.max(d.ap ? 6 : 3, Math.round(d.ap / top * 100)) + "%'></i>") + "</span>";
    }).join("");
    var fact = function (label, val) { return "<span>" + label + " <b>" + val + "</b></span>"; }, streak = fullStreak(s, m.id, mid);
    return "<div class='chart'>" + bars + "<div class='ref' style='bottom:" + Math.round(FULL / top * 100) + "%'><span>100</span></div></div>"
      + "<div class='ax'><span>" + shortDay(days[0].t).replace(/^\w+ /, "") + "</span><span>today</span></div><div class='tfacts'>"
      + (known ? fact("At 100+", full + "/" + known + " days") + fact("Average", Math.round(sum / known).toLocaleString("en-US")) : "")
      + (streak ? fact("Streak", streak + "d") : "")
      + (best ? fact("Best day", best.ap.toLocaleString("en-US") + " (" + shortDay(+new Date(best.day)).replace(/^\w+ /, "") + ")") : "")
      + (a && a.wars ? fact("Wars", a.fought + "/" + a.wars) : "")
      + (m.pos ? fact("Honor rank", "#" + m.pos + (rank && rank.pos < m.pos ? " (best #" + rank.pos + ")" : "")) : "")
      + (m.joinedAt ? fact("Joined", shortDay(m.joinedAt).replace(/^\w+ /, "")) : "")
      + (m.backAt ? fact("Came back", shortDay(m.backAt).replace(/^\w+ /, "")) : "")
      + "</div>";
  }

  function leftText(ms) {
    var m = Math.max(0, Math.ceil(ms / 60000));
    return m >= 1440 ? Math.floor(m / 1440) + "d " + Math.floor(m % 1440 / 60) + "h" : m >= 60 ? Math.floor(m / 60) + "h " + (m % 60) + "m" : m + "m";
  }

  // The minimized bar: at-100 count, next battle with who's registered, time to reset, and a boost that needs attention.
  var DRAG_TIP = "Drag to float. Drop on the right edge or double-click to dock beside the game.";
  function minChips(s, list, full) {
    if (!last) { return "<span class='mc'>Loading…</span>"; }
    var h = "<span class='mc' title='Members at 100 points today'><b>" + full + "/" + list.length + "</b></span>", nw = nextWar();
    var runNow = missionRunning();
    if (runNow) { h = "<span class='mc" + (runNow.left ? "" : " warn") + "' title='" + esc(runNow.name || "Your mission") + "'>🎯 <b class='mrunchip'>" + (runNow.left ? clockText(runNow.left) : "ready") + "</b></span>" + h; }
    else if (lastPath === BAR && missions.length) { var mode = mqMode(); h = "<span class='mc' title='" + MQ_MODES[mode].title + "'>🎯 <b>" + esc(mqRank(mode).bs.name) + "</b></span>" + h; }
    if (nw) {
      var side = warSignups(last.fam)[nw.side.attack ? "attack" : "defense"], n = list.filter(function (m) { return side && side.ids[m.id]; }).length;
      h += "<span class='mc' title='" + (nw.side.attack ? "Our attack on " : "Defence against ") + esc(warFoe(last.fam, nw.w)) + ": " + n + " of " + list.length + " registered'><i>" + (nw.side.attack ? ATK_ICON : DEF_ICON) + "</i><b>" + leftText(startOf(nw.w) - Date.now()) + "</b> " + n + "/" + list.length + "</span>";
    }
    h += "<span class='mc' title='Until the daily reset'>⏳ <b>" + untilReset() + "</b></span>";
    var p = last.fam.private, now = Date.now();
    if (p) {
      Object.keys(BOOSTS).forEach(function (k) {
        var left = boostEnd(p, k) - now;
        if (((k + "BoostUntil") in p || (k + "Boost") in p) && left <= DAY) { h += "<span class='mc warn' title='" + BOOSTS[k] + " boost " + (left > 0 ? "ends soon" : "has ended") + "'>🚀 <b>" + BOOSTS[k] + " " + (left > 0 ? leftText(left) : "off") + "</b></span>"; }
      });
    }
    return h;
  }


  function untilReset() {
    var m = Math.max(0, Math.ceil((dayStart(Date.now()) + 864e5 - Date.now()) / 60000));
    return Math.floor(m / 60) + "h " + (m % 60) + "m";
  }


  function draw() {
    if (!box || !document.body.contains(box)) {
      box = document.createElement("div");
      box.id = ID;
       // a freshly opened panel starts on Activity
      box.addEventListener("click", onClick);
      box.addEventListener("pointerdown", onDown);
      box.addEventListener("pointermove", onMove);
      box.addEventListener("pointerup", onUp);
      box.addEventListener("pointercancel", onUp);
      box.addEventListener("dblclick", onDbl);
      box.addEventListener("change", onChange);
      box.addEventListener("input", onInput);
      box.addEventListener("keydown", function (e) { if (e.key === "Escape" && e.target.hasAttribute("data-msearch")) { e.target.value = ""; onInput(e); e.target.blur(); } });
      box.addEventListener("mousemove", function (e) { tipX = e.clientX; tipY = e.clientY; showTip(); });
      box.addEventListener("mouseleave", function () { tipX = -1; showTip(); });
      box.addEventListener("scroll", function () { showTip(); });
      document.body.appendChild(box);
    }
    loadSpecIcons();
    var s = load(), html = "<style>" + css.replace(/#ID/g, "#" + ID) + "</style>";
    var close = "<button type='button' class='icon' data-close title='Close'>&times;</button>";
    box.className = city() + (xmasOn() ? " xmas" : "") + (s.min ? " min" : "") + ((alertNow(s) ? " redalert" : ""));
    fxStyle();
    var list = last ? members(last.fam) : [], full = list.filter(function (m) { return m.today >= FULL; }).length;

    if (s.min) {
      box.innerHTML = html + "<div class='top' title='" + DRAG_TIP + "'>" + minChips(s, list, full) + "<span class='minbtn'>" + "<button type='button' class='icon' data-min title='Expand'>&#9662;</button>" + close + "</span></div>";
      place(); tipTitles();
      return;
    }
     area = "personal"; 
    html += "<div class='top' title='" + DRAG_TIP + "'>" + (("<span class='mtitle'>" + (xmasOn() ? "<span class='xhat'>🎩<em></em></span>" : "🎩") + " " + esc(last && last.fam.name || "Family") + (myRank() ? "" : " panel") + "</span>")) + (ACCT_NAME ? "<span class='acct' title='The account logged in. Each account keeps its own panel data in this browser.'>👤 " + esc(ACCT_NAME) + (myRank() ? " <small>· " + RANKS[myRank()] + "</small>" : "") + "</span>" : "") + "<span class='grow'></span>"
      + (xmasOn() ? "<button type='button' class='icon" + (s.xmasSnow === false ? " xoff" : "") + "' data-xsnow title='" + (city() === "miami" ? "Sparkles" : "Snow") + " on/off'>" + (city() === "miami" ? "✨" : "❄️") + "</button>" : "")
      + "<button type='button' class='icon vol' data-vol title='Game sound volume (this PC)'>" + (volume === 0 ? "🔇" : volume < 50 ? "🔉" : "🔊") + " " + volume + "%</button>"
      + "<button type='button' class='icon' data-min title='Minimize'>&ndash;</button>" + close + "</div>";
    if (showVol) {
      // While the slider has focus the panel doesn't redraw (see tick), so dragging isn't interrupted.
      html += "<div class='volrow'><span>Game sound</span><input type='range' min='0' max='100' step='1' value='" + volume + "' data-volslider>"
        + "<b class='vv'>" + (volume ? volume + "%" : "Off") + "</b></div>";
    }
    html = html.replace("</style>", "</style>" + xmasSnowHtml(s));
    html += alertHtml(s) + missionBarHtml();
    
      html += "<div class='tabs'>" + (([["missions", "🎯 Missions"], ["gang", "🗺️ Gang war"], ["timers", "⏱ Timers"], ["today", "📈 Today"], ["duels", "⚔️ Duels"]].concat(warTabOk() ? [["war", "🏴 War"]] : []))).map(function (o) {
        return "<button type='button' data-ptab='" + o[0] + "'" + (personalTab === o[0] ? " class='on'" : "") + ">" + o[1] + "</button>";
      }).join("") + "</div>";
      var pt = personalTab;
      if (MEMBER && pt === "war" && !warTabOk()) { pt = "missions"; }
      box.innerHTML = html + ((pt === "war" ? (last ? attackStatus() + plannerHtml(s) : "<div class='st'>Open the Family tab in the game once so the panel knows the family.</div>") : pt === "duels" || pt === "damage" ? duelHtml(s) : pt === "gang" ? gangHtml(s) : pt === "timers" ? timersHtml(s) : pt === "today" ? (last ? famEtaHtml(s, last.fam) : "") + todayHtml() + myActivityHtml(s) : xmasCardHtml(s) + missionHtml() + policeHtml()))
        + "<div class='ver'>" + (xmasOn() ? (city() === "miami" ? "🌴" : "🎄") + " Merry Christmas from " + esc(last && last.fam.name || "the family") + " · " : "") + (("Family panel")) + " v" + VERSION + "</div>";
      place(); tipTitles();
      return;
    
  }
  function redraw() { lastKey = ""; tick(); }

  // The panel redraws whenever a number changes (every few seconds in a busy family), and that cancels the browser's own
  // tooltips before they appear. So titles become data-tip and show in our own tooltip, which outlives the redraws.
  var tipBox = null, tipX = -1, tipY = -1, tipEl = null, tipTimer = 0, TIP_DELAY = 350;
  function tipTitles() {
    [].forEach.call(box.querySelectorAll("[title]"), function (el) { el.setAttribute("data-tip", el.getAttribute("title")); el.removeAttribute("title"); });
    showTip();
  }
  function showTip() {
    var hit = tipX < 0 || drag ? null : document.elementFromPoint(tipX, tipY), el = hit && hit.closest ? hit.closest("[data-tip]") : null;
    if (el && !(box && box.contains(el))) { el = null; }
    var text = el && el.getAttribute("data-tip");
    if (!text) { tipEl = null; clearTimeout(tipTimer); if (tipBox) { tipBox.style.display = "none"; } return; }
    var same = tipEl === text; // same tooltip after a redraw: keep it up without waiting again
    tipEl = text;
    if (!same || !tipBox || tipBox.style.display === "none") {
      clearTimeout(tipTimer);
      if (!same && tipBox) { tipBox.style.display = "none"; }
      tipTimer = setTimeout(function () { if (tipEl === text) { placeTip(text); } }, same ? 0 : TIP_DELAY);
      return;
    }
    placeTip(text);
  }
  function placeTip(text) {
    if (!tipBox || !document.body.contains(tipBox)) {
      tipBox = document.createElement("div");
      tipBox.setAttribute("data-syn-tip", "");
      tipBox.style.cssText = "position:fixed;z-index:2147483647;pointer-events:none;max-width:280px;padding:6px 9px;border-radius:6px;background:rgba(12,8,10,.95);color:#f4e7ea;"
        + "border:1px solid rgba(255,255,255,.18);font:12px/1.4 system-ui,sans-serif;white-space:pre-line;box-shadow:0 6px 18px rgba(0,0,0,.5)";
      document.body.appendChild(tipBox);
    }
    tipBox.textContent = text;
    tipBox.style.display = "block";
    var w = tipBox.offsetWidth, h = tipBox.offsetHeight;
    var x = Math.max(8, Math.min(tipX + 12, window.innerWidth - w - 8)), y = tipY + 20 + h > window.innerHeight - 8 ? tipY - h - 10 : tipY + 20;
    tipBox.style.left = x + "px"; tipBox.style.top = Math.max(8, y) + "px";
  }
  var GEAR_SIMS = 300, GEAR_STEP = 25, GEAR_KEEP = 10 * 60000, GEAR_COACH = 0.02, gearFighters = {}, gearSpareP = null, gearRun = null, gearErr = {};
  function warHealth(f, at) {
    var t = +at, n = (Array.isArray(f.gang) ? f.gang : []).filter(function (g) { return g && g.id === "coach" && Date.parse(g.endsAt) > t; }).length;
    return 1 + n * GEAR_COACH;
  }
  // The fighters of our last finished war, by id: they have their gang, and they stand in for members the game won't send.
  function gearSpare() {
    if (gearSpareP) { return gearSpareP; }
    var done = last ? warsOf(last.fam).filter(function (w) { return w.status === "finished"; }).sort(function (a, b) { return startOf(b) - startOf(a); })[0] : null;
    gearSpareP = (done ? warDetail(done.id) : Promise.resolve(null)).then(function (d) {
      var o = {}, rp = d && d.replay;
      if (rp) { (rp.attackers || []).concat(rp.defenders || []).forEach(function (f) { if (f && f.id != null) { o[String(f.id)] = f; } }); }
      return o;
    }, function () { gearSpareP = null; return {}; });
    return gearSpareP;
  }
  function gearFighter(kit, id, spare) {
    id = String(id);
    var c = gearFighters[id], me = duelMe(), old = spare[id];
    if (c && Date.now() - c.at < GEAR_KEEP) { return Promise.resolve(c.f); }
    if (me && String(me.id) === id) { gearFighters[id] = { f: me, at: Date.now() }; return Promise.resolve(me); }
    return client.fetchQuery(kit.opponent({ data: { id: +id } })).then(function (f) { return f && Array.isArray(f.combat) ? f : null; }, function () { return null; }).then(function (f) {
      if (f && !Array.isArray(f.gang) && old && Array.isArray(old.gang)) { f = Object.assign({}, f, { gang: old.gang }); }
      f = f || old || null;
      if (f) { gearFighters[id] = { f: f, at: Date.now() }; }
      return f;
    });
  }
  // A family's page, read fresh (who registered can change until the battle).
  function freshFamily(id) {
    if (/^\d+$/.test(String(id))) { id = +id; } // the game only takes a number (a button gives text)
    return familyOptions().then(function (fo) {
      if (!fo || !client) { throw new Error("open the Family tab once, then try again"); }
      return client.fetchQuery(Object.assign({}, fo({ view: "home", familyId: id, search: "", page: 0 }), { staleTime: 30000 }));
    }).then(function (d) { return d && (d.family || d); });
  }
  // Who fights on each side: {attack, ours: [ids], theirs: [ids], names: {id: name}, foe, at, guess (everyone counted, not sign-ups)}.
  // everyone: for a war just declared, before people register: all of ours who may fight in it (12 hours in the family when it
  // was declared) and all of theirs.
  function gearSides(kind, id, everyone) {
    var fam = last.fam, names = {}, s = load();
    members(fam).forEach(function (m) { names[m.id] = m.name; });
    var w = kind === "war" ? warsOf(fam).filter(function (x) { return String(x.id) === String(id); })[0] : null;
    if (kind === "war" && !w) { return Promise.reject(new Error("that war isn't in the family's list any more")); }
    var attack = !w || w.attackerId === fam.id, foeId = w ? (attack ? w.defenderId : w.attackerId) : id;
    return freshFamily(foeId).then(function (foe) {
      if (!foe || !Array.isArray(foe.members)) { throw new Error("their family page couldn't be loaded"); }
      var all = foe.members.map(function (m) { names[String(m.userId)] = m.name; return String(m.userId); });
      var sw = w && !everyone && (foe.scheduledWars || []).filter(function (x) { return String(x.id) === String(w.id); })[0];
      return {
        attack: attack, foe: foe.name || (w ? nameOf(attack ? w.defender : w.attacker) : "?"), names: names, guess: !sw,
        ours: w && !everyone ? (w.registeredUsers || []).map(String)
          : members(fam).filter(function (m) { return !w || couldFight(s, m, declaredAt(w)); }).map(function (m) { return m.id; }),
        theirs: sw && Array.isArray(sw.registeredUsers) ? sw.registeredUsers.map(String) : all,
        at: w ? Math.max(Date.now(), startOf(w)) : Date.now() + WAR_PREP_HOURS * HOUR
      };
    });
  }
  // Plays the war out n times from game number `from`, adding to acc: {n, wins, lost: [our fighters lost per war], foeWins: {id: rounds won}}.
  function gearPlay(kit, ours, theirs, attack, at, from, n, acc) {
    var byXp = function (a) { return a.map(function (f) { return fighterData(f); }).sort(function (x, y) { return (+x.xp || 0) - (+y.xp || 0); }); };
    var us = byXp(ours), them = byXp(theirs), hp = {}, mine = {}, when = new Date(at);
    us.concat(them).forEach(function (f) { var h = warHealth(f, at); if (h !== 1) { hp[String(f.id)] = h; } });
    us.forEach(function (f) { mine[String(f.id)] = true; });
    acc = acc || { n: 0, wins: 0, lost: [], foeWins: {} };
    for (var i = from; i < from + n; i++) {
      var ev, lost = 0, won = false;
      try { ev = kit.fight({ aggressors: attack ? us : them, targets: attack ? them : us, rnd: new kit.Rnd(i * 7919 + 17), useConsumables: true, at: when, initialHealth: hp, maxTurnsPerRound: 1000 }); }
      catch (e) { acc.n++; acc.lost.push(us.length); continue; } // past the game's turn limit: counted as lost
      ev.forEach(function (e) {
        if (e.type === "character_died" && mine[String(e.id)]) { lost++; }
        else if (e.type === "round_result" && !mine[String(e.winner)]) { acc.foeWins[e.winner] = (acc.foeWins[e.winner] || 0) + 1; }
        else if (e.type === "fight_result") { won = (e.winners || []).some(function (x) { return mine[String(x)]; }); }
      });
      acc.n++; acc.lost.push(lost); if (won) { acc.wins++; }
    }
    return acc;
  }
  function gearSummary(acc, names) {
    var l = acc.lost.slice().sort(function (a, b) { return a - b; }), q = function (p) { return l[Math.min(l.length - 1, Math.floor(l.length * p))]; };
    var top = Object.keys(acc.foeWins).sort(function (a, b) { return acc.foeWins[b] - acc.foeWins[a]; })[0];
    return { pct: Math.round(acc.wins / acc.n * 100), lost: [q(0.1), q(0.5), q(0.9)], danger: top ? { name: names[String(top)] || "#" + top, wins: Math.round(acc.foeWins[top] / acc.n * 10) / 10 } : null };
  }
  // Works a war out with gear and saves it as s.gear[key]; resolves with that record, or rejects with why it couldn't.
  // Checks run one after another (gearQueue), whether from a button or a war alert. step(text) tells how far it is.
  var gearQueue = Promise.resolve();
  function gearCheck(kind, id, everyone, step) {
    var run = gearQueue.then(function () { return gearWork(kind, id, everyone, step || function () {}); });
    gearQueue = run.catch(function () {});
    return run;
  }
  function gearWork(kind, id, everyone, step) {
    var key = kind + "-" + id + (everyone ? "-all" : ""), kit, sides;
    if (!last || !client) { return Promise.reject(new Error("the game's data isn't loaded")); }
    step("Loading the game's fight code…");
    return duelTools().then(function (k) { kit = k; step("Reading who fights…"); return gearSides(kind, id, everyone); }).then(function (x) {
      sides = x;
      return gearSpare();
    }).then(function (spare) {
      var ids = sides.ours.concat(sides.theirs), got = {}, i = 0;
      function next() {
        if (i >= ids.length) { return Promise.resolve(got); }
        var one = ids[i++], cached = gearFighters[one] && Date.now() - gearFighters[one].at < GEAR_KEEP;
        step("Loading fighter " + i + " of " + ids.length + ": " + (sides.names[one] || "#" + one));
        return (i > 1 && !cached ? wait(SCAN_GAP) : Promise.resolve()).then(function () { return gearFighter(kit, one, spare); })
          .then(function (f) { if (f) { got[one] = f; } }).then(next);
      }
      return next();
    }).then(function (got) {
      var pick = function (a) { return a.filter(function (x) { return got[x]; }).map(function (x) { return got[x]; }); };
      var ours = pick(sides.ours), theirs = pick(sides.theirs), missing = sides.ours.concat(sides.theirs).filter(function (x) { return !got[x]; }).map(function (x) { return sides.names[x] || "#" + x; });
      if (!ours.length || !theirs.length) { throw new Error(!sides.ours.length ? "nobody of ours is registered yet" : !sides.theirs.length ? "nobody of theirs is registered yet" : "the fighters couldn't be loaded"); }
      return new Promise(function (done) {
        var acc = null, from = 0;
        (function more() {
          acc = gearPlay(kit, ours, theirs, sides.attack, sides.at, from, GEAR_STEP, acc); from += GEAR_STEP;
          step("Playing the war out… " + Math.round(Math.min(1, from / GEAR_SIMS) * 100) + "%");
          if (from < GEAR_SIMS) { setTimeout(more, 0); } else { done(acc); }
        })();
      }).then(function (acc) {
        var s = load(), r = gearSummary(acc, sides.names), now = Date.now();
        s.gear = s.gear || {};
        Object.keys(s.gear).forEach(function (k) { if (now - s.gear[k].at > 3 * DAY) { delete s.gear[k]; } });
        s.gear[key] = { at: now, pct: r.pct, lost: r.lost, danger: r.danger, ours: ours.length, theirs: theirs.length, missing: missing, guess: sides.guess, foe: sides.foe };
        save(s);
        return s.gear[key];
      });
    });
  }
  function runGear(kind, id) {
    var key = kind + "-" + id;
    if (gearRun) { return; }
    gearRun = { key: key, step: "Waiting…" }; delete gearErr[key]; redraw();
    gearCheck(kind, id, false, function (t) { gearRun.step = t; redraw(); })
      .catch(function (e) { gearErr[key] = String(e && e.message || e); }).then(function () { gearRun = null; redraw(); });
  }
  // A war's result with gear, or the button to work it out.
  function gearHtml(s, kind, id, label) {
    var key = kind + "-" + id, g = s.gear && (s.gear[key] || s.gear[key + "-all"]), run = gearRun && gearRun.key === key; // -all: the new-war alert's check
    var btn = "<button type='button' class='inv' data-gear='" + esc(key) + "'" + (gearRun ? " disabled" : "") + " title='Loads every fighter with their gear and plays the war out " + GEAR_SIMS + " times, the way the game fights it'>" + (g ? "🔄 Again" : "🔍 " + label) + "</button>";
    if (run) { return " <span class='idle'>" + esc(gearRun.step) + "</span>"; }
    if (gearErr[key]) { return " " + btn + " <span class='bad'>Couldn't check: " + esc(gearErr[key]) + "</span>"; }
    if (!g) { return " " + btn; }
    var r = rating(1, g.pct), age = Math.round((Date.now() - g.at) / 60000);
    return "<div class='gear'>" + r[0] + " <b>" + g.pct + "%</b> with gear · " + g.ours + " vs " + g.theirs + (g.guess ? " (all of theirs)" : "")
      + " · we'd lose about <b>" + g.lost[1] + "</b>" + (g.lost[0] !== g.lost[2] ? " (" + g.lost[0] + "–" + g.lost[2] + ")" : "")
      + (g.danger ? " · their danger: <b>" + esc(g.danger.name) + "</b> (~" + g.danger.wins + " duels won)" : "")
      + " · <span class='idle'>" + (age < 1 ? "just now" : age < 60 ? age + "m ago" : clock(g.at)) + "</span>"
      + (g.missing && g.missing.length ? " · <span class='idle' title='" + esc(g.missing.join(", ")) + "'>" + g.missing.length + " couldn't be loaded</span>" : "") + " " + btn + "</div>";
  }
  function plannerHtml(s) {
    var sc = s.scan, us = summary(last.fam), h = "";
    h += "<div class='stats' style='grid-template-columns:repeat(3,1fr)'>"
      + "<div class='stat'><b>" + us.strength.toLocaleString("en-US") + "</b><span>our strength</span></div>"
      + "<div class='stat'><b>" + us.avg + "</b><span>avg member level</span></div>"
      + "<div class='stat'><b>" + (sc ? "#" + sc.own : "–") + "</b><span>our rank" + (sc ? " (can attack " + Math.max(1, sc.own - WINDOW) + "–" + (sc.own + WINDOW) + ")" : "") + "</span></div></div>";
    var ours = warsOf(last.fam).filter(function (w) { return w.status === "preparing" && w.attackerId === last.fam.id; });
    if (ours.length) { h += "<div class='st wait'>We already have an attack planned on " + esc(nameOf(ours[0].defender)) + (startOf(ours[0]) > Date.now() ? ": battle " + inTime(startOf(ours[0])) : "") + ". The game allows one attack at a time.</div>"; }
    var planned = warsOf(last.fam).filter(function (w) { return w.status === "preparing"; }).sort(function (a, b) { return startOf(a) - startOf(b); });
    if (planned.length) {
      h += "<div class='gearbox'><b>Our wars</b>" + planned.map(function (w) {
        var attack = w.attackerId === last.fam.id;
        return "<div class='gw'>" + (attack ? "⚔️ Attack on " : "🛡️ Defence against ") + "<b>" + esc(nameOf(attack ? w.defender : w.attacker)) + "</b> · battle " + inTime(startOf(w))
          + " · " + (w.registeredUsers || []).length + " of ours registered" + gearHtml(s, "war", w.id, "Check with gear") + "</div>";
      }).join("") + "</div>";
    }
    var mayDeclare = canDeclare(last.fam.private);
    if (scanning && scanning.running) { h += "<div class='st wait'>" + esc(scanning.step) + "</div>"; }
    else if (scanning && scanning.error) { h += "<div class='st bad'>Scan failed: " + esc(scanning.error) + ".</div>"; }
    // Buttons above the list, so nothing needs scrolling down.
    h += "<div class='row'><button type='button' class='go' data-scan" + (scanning && scanning.running ? " disabled" : "") + ">" + (sc ? "Scan again" : "Scan targets") + "</button>"
      + (sc && s.webhook && !MEMBER ? "<button type='button' data-postplan>Post to leadership chat</button>" : "")
      + (sc ? "<span class='idle'>Scanned " + clock(sc.at) + (Date.now() - sc.at > 3600000 ? " (over an hour ago, scan again before deciding)" : "") + "</span>" : "") + "</div>";
    if (sc) {
      var v = planView(s), every = targets(s), all = every.filter(function (t) { return !t.locked; }), ready = all.filter(function (t) { return !t.busy; }).length, rows = plannerRows(s);
      h += "<div class='row filters'><span class='seg'>" + [["all", "All", all.length], ["ready", "Ready", ready], ["busy", "Not ready", all.length - ready]].map(function (o) {
        return "<button type='button' data-pshow='" + o[0] + "' class='" + (v.show === o[0] ? "on" : "") + "'>" + o[1] + " (" + o[2] + ")</button>";
      }).join("") + "</span><span class='seg'>" + [["best", "Best target"], ["win", "Win %"], ["free", "Free soonest"]].map(function (o) {
        return "<button type='button' data-psort='" + o[0] + "' class='" + (v.sort === o[0] ? "on" : "") + "'>" + o[1] + "</button>";
      }).join("") + "</span></div>";
      h += "<table><thead><tr><th>#</th><th>Family</th><th>Lv</th><th title='Members'>Mem</th><th title='Average member level'>Avg</th><th title='Average level of their top 5'>Top 5</th><th>Honor</th>"
        + "<th title='Win chance. A rough guess from levels until " + LEARN_MIN + " of our wars are logged, then learned from our results.'>Win %</th></tr></thead><tbody>";
      if (!rows.length) { h += "<tr><td colspan='8' style='text-align:center'>No families " + (v.show === "ready" ? "ready to attack right now." : v.show === "busy" ? "under attack right now." : "found in our window.") + "</td></tr>"; }
      rows.forEach(function (t) {
        var c = t.ratio ? chance(s, t.ratio) : null, r = t.ratio ? rating(t.ratio, c) : ["⚪", "?"];
        var by = (t.attackedBy || []).join(", "), on = (t.attackingOn || []).join(", ");
        var byText = by && by !== "?" ? " by " + esc(by) : "";
        h += "<tr" + (t.busy ? " class='off'" : "") + "><td>" + t.rank + "</td><td><span>" + esc(t.name) + "</span>"
          + (t.busy ? " <span class='idle' title='Already under attack" + byText + ": it can&#39;t be attacked until that battle is fought'>under attack" + byText + "</span>"
            + (t.freeAt ? " <span class='free'>⏳ free " + inTime(t.freeAt) + "</span>" : "")
            : t.attacked ? " <span class='free now'>✅ free since " + clock(t.freeAt) + "</span>"
            : t.attacking ? " <span class='idle'>attacking" + (on && on !== "?" ? " " + esc(on) : "") + "</span>" : "")          + (!mayDeclare || ours.length || t.busy ? "" : " <button type='button' class='inv' data-attacknow='" + esc(t.id) + "'" + (attackBusy ? " disabled" : "") + ">⚔️ Attack now</button>")
          + gearHtml(s, "fam", t.id, "Gear") + "</td>"
          + "<td>" + (t.level || "?") + "</td><td>" + (t.members || "?") + "</td><td>" + (t.sum ? t.sum.avg : "?") + "</td><td>" + (t.sum ? t.sum.top5 : "?") + "</td>"
          + "<td>" + (t.honor || 0).toLocaleString("en-US") + "</td><td title='Their strength " + (t.sum ? t.sum.strength.toLocaleString("en-US") : "?") + (t.ratio ? ", we are " + t.ratio.toFixed(2) + "× as strong" : "") + "'>" + r[0] + " "
          + (c != null ? (learned(s) ? "" : "~") + c + "%" : "?") + "</td></tr>";
      });
      h += "</tbody></table>" + lockedHtml(every) + "<div class='st'>"
        + "🟢 65%+ · 🟡 40–65% · 🔴 under 40%. "
        + "Strength counts every member by level, since who registers isn't known. 🔍 Gear plays the war out with everyone's real gear instead, weakest fighters first like the game. "
        + (learned(s) ? "Percentages are learned from " + lessonsNote(s) + "." : "~ = rough guess from levels (1.3× stronger ≈ 63%, 2× ≈ 80%) until " + LEARN_MIN + " of our wars are logged (" + (s.warLog || []).length + " so far), then learned from our results.") + "</div>";
    } else if (!scanning) {
      h += "<div class='st'>Scan the families ranked up to " + WINDOW + " places above and below us to see who we can attack and how strong they are. It loads about 20 family pages, one after another (takes ~20 seconds).</div>";
    }
    return h;
  }

  // Drag the panel by its top row. The spot is remembered; double-click the top row to send it back to the corner.
  var drag = null, pos = load().pos || null, SNAP = 40, DRAG_MIN = 5, posChecked = false;
  // Docking: every part of the game is sized in vh and centred, with a stage of 132.8vh wide. When the side space fits the
  // panel, it fills the right edge at full height and the game's root gets narrower, so the game re-centres beside it.
  // The transform makes the game's own fixed elements (and its toasts) follow its narrower root. Too little room: the panel floats.
  var STAGE_VH = 1.328, DOCK_MIN = 380, DOCK_MAX = 520, COMPACT = 420, MIN_BAR = 190, dockStyle = null, dockNow = 0;
  // Only the game's own root is narrowed, marked here: other things added to the page (the Mission Reader, extensions) keep their
  // size. It's the tallest top-level block without an id.
  function markGameRoot() {
    var cur = document.querySelector("body > [data-syn-root]");
    if (cur) { return; }
    var all = [].slice.call(document.querySelectorAll("body > div:not([id]):not([data-portal]):not([data-syn-tip])"));
    all.sort(function (a, b) { return b.offsetHeight - a.offsetHeight; });
    if (all[0]) { all[0].setAttribute("data-syn-root", ""); }
  }
  var readerStyle = null;
  function setDock(w) {
    if (w) { markGameRoot(); }
    // The Mission Reader bookmark's own panel would only cover the game: Personal shows the same thing while this panel is open.
    if (!readerStyle) { readerStyle = document.createElement("style"); document.head.appendChild(readerStyle); }
    var hide = box ? "#mr-reader-panel{display:none!important}" : "";
    if (readerStyle.textContent !== hide) { readerStyle.textContent = hide; }
    if (w === dockNow) { return; }
    dockNow = w;
    if (!dockStyle) { dockStyle = document.createElement("style"); document.head.appendChild(dockStyle); }
    dockStyle.textContent = !w ? "" : "body > [data-syn-root]{width:calc(100% - " + w + "px)!important;transform:translateX(0);--screen-w:calc(100vw - " + w + "px)!important}"
      + "html,body{overflow:hidden!important}"
      + ".mantine-Modal-inner{width:calc(100% - " + w + "px)!important;padding-inline:0!important}" // its side padding is 5% of the whole window, which pushed wide dialogs under the panel
      + "body > [data-syn-root] .mantine-Stack-root:is([style*='position:fixed'],[style*='position: fixed']):is([style*='right:1.66vh'],[style*='right: 1.66vh']){display:none!important}";
    if (w) { unscroll(); }
    slideGangMap();
  }
  // The gang war map (zoomed in) is drawn 16:9 wide and centred, and the game only lets it scroll as far as a 16:9 screen needs,
  // so in the narrower docked game its outer left and right edges could never be reached. The map's camera is the game's
  // <g data-map-camera transform="translate(x y)">, kept within [-400 + C, -C] (C: the extra width each side, from the viewBox).
  // While docked, a CSS transform (which wins over the attribute) stretches that range to what the visible part needs: the map
  // keeps its size, the left/right arrows land on its edges, dragging moves it a bit faster. Zoomed out ("Fit map") is left alone.
  var mapObs = null;
  function slideGangMap() {
    var cam = document.querySelector("body > [data-syn-root] g[data-map-camera]"), root = document.querySelector("body > [data-syn-root]");
    if (!cam) { return; }
    var m = /^translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)\s*\)$/.exec(cam.getAttribute("transform") || ""), svg = cam.ownerSVGElement;
    var vb = svg && svg.viewBox && svg.viewBox.baseVal, C = vb ? -vb.x : 0, t = "";
    if (dockNow && m && root && vb && C > 1 && vb.width > 0) {
      var r = svg.getBoundingClientRect(), rr = root.getBoundingClientRect(), unit = r.width / vb.width;
      var half = (Math.min(r.right, rr.right) - Math.max(r.left, rr.left)) / 2 / unit; // half the visible width, in map units, around x = 400
      var lo = -400 + C, hi = -C, x = +m[1];
      var effHi = Math.min(0, Math.max(hi, 400 - half)), effLo = Math.max(-400, Math.min(lo, half - 800));
      if (hi > lo && unit > 0 && x >= lo - 0.5 && x <= hi + 0.5) {
        var ex = effLo + (Math.min(hi, Math.max(lo, x)) - lo) / (hi - lo) * (effHi - effLo);
        if (Math.abs(ex - x) > 0.5) { t = "translate(" + ex.toFixed(2) + "px, " + m[2] + "px)"; }
      }
    }
    if (cam.style.transform !== t) { cam.style.transform = t; }
  }
  function watchGangMap() {
    if (mapObs || !document.body) { return; }
    mapObs = new MutationObserver(slideGangMap); // runs right after the game's change, before the screen is drawn: no jump
    mapObs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["transform", "viewBox"] });
  }
  watchGangMap();
  function unscroll() { if (dockNow && (window.scrollX || window.scrollY)) { window.scrollTo(0, 0); } }
  window.addEventListener("scroll", unscroll, { passive: true });
  function wouldDock() { return !pos && window.innerWidth - window.innerHeight * STAGE_VH >= DOCK_MIN; }
  function place() {
    if (!box) { setDock(0); return; }
    if (box.classList.contains("xmas")) { box.style.setProperty("--xh", box.clientHeight + 20 + "px"); } // how far the snow falls
    var W = window.innerWidth, free = W - window.innerHeight * STAGE_VH, min = box.classList.contains("min");
    // A spot saved at the right edge (older versions also saved one on a plain click) counts as docked.
    if (pos && !posChecked && !min && !drag) {
      posChecked = true; box.style.width = "";
      if (pos.x + box.offsetWidth >= W - SNAP) { pos = null; savePos(); }
    }
    var dock = !pos && !min && free >= DOCK_MIN ? Math.min(Math.floor(free), DOCK_MAX) : 0;
    setDock(dock);
    box.classList.toggle("dock", !!dock);
    box.style.width = dock ? dock + "px" : "";
    box.style.maxWidth = min && !pos && free / 2 - 18 >= MIN_BAR ? Math.floor(free / 2) - 18 + "px" : ""; // in the game's side space when it fits
    box.classList.toggle("compact", !min && box.offsetWidth < COMPACT);
    if (!pos) { box.style.left = ""; box.style.top = ""; box.style.right = ""; return; }
    var x = Math.min(Math.max(0, pos.x), Math.max(0, window.innerWidth - box.offsetWidth));
    var y = Math.min(Math.max(0, pos.y), Math.max(0, window.innerHeight - box.offsetHeight));
    box.style.left = x + "px"; box.style.top = y + "px"; box.style.right = "auto";
  }
  function savePos() { var s = load(); s.pos = pos; save(s); }
  function onDown(ev) {
    if (ev.button !== 0 || !ev.target.closest(".top") || ev.target.closest("button")) { return; }
    var rect = box.getBoundingClientRect();
    drag = { dx: ev.clientX - rect.left, dy: ev.clientY - rect.top, sx: ev.clientX, sy: ev.clientY, moved: false };
    box.setPointerCapture(ev.pointerId);
    box.classList.add("dragging");
    ev.preventDefault();
  }
  function onMove(ev) {
    if (!drag) { return; }
    if (!drag.moved && Math.abs(ev.clientX - drag.sx) + Math.abs(ev.clientY - drag.sy) < DRAG_MIN) { return; } // a plain click on the top row is not a drag
    drag.moved = true;
    pos = { x: ev.clientX - drag.dx, y: ev.clientY - drag.dy };
    place();
  }
  function onUp() {
    if (!drag) { return; }
    var moved = drag.moved;
    drag = null;
    box.classList.remove("dragging");
    if (!moved) { return; }
    var rect = box.getBoundingClientRect();
    // Dropped on the right edge: snap back to the dock.
    pos = rect.right >= window.innerWidth - SNAP ? null : { x: Math.round(rect.left), y: Math.round(rect.top) };
    savePos(); place();
  }
  function onDbl(ev) {
    if (!ev.target.closest(".top") || ev.target.closest("button")) { return; }
    pos = null; savePos(); place();
  }

  function onInput(ev) {
    var t = ev.target;
    if (t.hasAttribute("data-volslider")) {
      setVolume(+t.value);
      var vv = box.querySelector(".vv"); if (vv) { vv.textContent = volume ? volume + "%" : "Off"; }
      return;
    }
     return; 
  }
  function onChange(ev) {
    var t = ev.target, k = t && t.getAttribute && t.getAttribute("data-rf");
    if (t && t.hasAttribute && t.hasAttribute("data-volslider")) { var sv = load(); sv.volume = +t.value; save(sv); setVolume(sv.volume); t.blur(); redraw(); return; }
     return; 
  }
  function onClick(ev) {
    var a = ev.target.closest("a[href^='/game/']");
    if (a && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && ev.button === 0) { ev.preventDefault(); gameNavigate(a.getAttribute("href")); return; }
    var t = ev.target.closest("button"), s = load();
    if (!t) {
      var row = !a && ev.target.closest("tr[data-mid]");
      if (row) { var mid = row.getAttribute("data-mid"); trendId = trendId === mid ? "" : mid; redraw(); }
      return;
    }
    if (t.hasAttribute("data-close")) { closed = true; if (box) { box.remove(); box = null; } setDock(0); tipX = -1; showTip(); return; }
    if (t.hasAttribute("data-min")) { s.min = !s.min; save(s); redraw(); return; }
    if (t.hasAttribute("data-polshare")) { var on = t.getAttribute("data-polshare") === "on"; policeShareSet(null, function (x) { x.off = !on; if (on) { x.sentAt = 0; x.tryAt = 0; } }); redraw(); return; }
    if (t.hasAttribute("data-polshow")) { var pk = t.getAttribute("data-polshow"); s.policeHide = s.policeHide || {}; s.policeHide[pk] = !s.policeHide[pk]; save(s); redraw(); return; }
    if (t.hasAttribute("data-polopen")) { s.policeOpen = !s.policeOpen; save(s); redraw(); return; }
    if (t.hasAttribute("data-xsnow")) { s.xmasSnow = s.xmasSnow === false; save(s); redraw(); return; }
    if (t.hasAttribute("data-xcard")) { s.xmasCard = new Date().toDateString(); save(s); redraw(); return; }
    if (t.hasAttribute("data-vol")) { showVol = !showVol; redraw(); return; }
    if (t.hasAttribute("data-mqmode")) { setMqMode(t.getAttribute("data-mqmode")); redraw(); return; }
    if (t.hasAttribute("data-ptab")) { personalTab = t.getAttribute("data-ptab"); redraw(); return; }
    if (t.hasAttribute("data-gangscan")) { runGangScan(); return; }
    if (t.hasAttribute("data-duelrange")) { duelRange = +t.getAttribute("data-duelrange"); redraw(); return; }
    if (t.hasAttribute("data-duelscan")) { runDuelScan(); return; }
    if (t.hasAttribute("data-duelfilter")) { duelFilter = +t.getAttribute("data-duelfilter"); redraw(); return; }
    if (t.hasAttribute("data-duelsort")) { duelSort = t.getAttribute("data-duelsort"); redraw(); return; }
    if (t.hasAttribute("data-dueladvice")) { runDuelAdvice(); return; }
    if (!MEMBER || warTabOk()) { // the war planner: the leader's panel, and Counselors in the Family Panel
      if (t.hasAttribute("data-scan")) { runScan(); return; }
      if (t.hasAttribute("data-attacknow")) { attackNow(t.getAttribute("data-attacknow")); return; }
      if (t.hasAttribute("data-gear")) { var gk = t.getAttribute("data-gear").split("-"); runGear(gk[0], gk.slice(1).join("-")); return; }
      if (t.hasAttribute("data-pshow") || t.hasAttribute("data-psort")) {
        var pv = planView(s);
        if (t.hasAttribute("data-pshow")) { pv.show = t.getAttribute("data-pshow"); } else { pv.sort = t.getAttribute("data-psort"); }
        s.planView = pv; save(s); redraw(); return;
      }
    }
     return; 
  }

  var FX_ON = { popMission: false, popGang: false, sound: true, voice: false, voiceRemind: true, alert: true, warfx: true, fireworks: true, ticker: true };
  var fxStyleEl = null;
  function fxOn(s, k) { return s.fx && typeof s.fx[k] === "boolean" ? s.fx[k] : FX_ON[k]; }
  function fxStyle() {
    if (fxStyleEl) { return; }
    fxStyleEl = document.createElement("style"); fxStyleEl.textContent = FX_CSS; document.head.appendChild(fxStyleEl);
  }
  var FX_CSS = "#syn-fx{position:fixed;z-index:2147483647;overflow:hidden;cursor:pointer;color:#f2ede2;font:13px/1.4 system-ui,sans-serif;text-align:center;user-select:none;animation:synfIn .3s ease-out both}"
    + "#syn-fx *{box-sizing:border-box}#syn-fx.out{pointer-events:none;animation:synfOut .55s ease-in both}"
    + "#syn-fx .fcv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}"
    + "#syn-fx .fin{position:absolute;inset:0;padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}"
    + "#syn-fx .fhint{position:absolute;left:0;right:0;bottom:8px;font:9.5px ui-monospace,Consolas,monospace;letter-spacing:.18em;color:rgba(255,255,255,.34)}"
    + "#syn-fx .fstamp{font:400 min(19vw,74px)/1 Impact,'Arial Black',sans-serif;letter-spacing:.03em;will-change:transform,opacity}"
    + "#syn-fx .fcrest{height:150px;will-change:transform,opacity}"
    + "#syn-fx .ffoe{font:600 13px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.2em;text-transform:uppercase;animation:synfUp .5s ease-out .95s both}"
    + "#syn-fx .fquip{font:italic 14px/1.35 Georgia,serif;opacity:.86;animation:synfUp .5s ease-out 1.15s both}"
    + "#syn-fx .fnums{display:flex;gap:8px;width:100%;margin-top:4px;animation:synfUp .5s ease-out 1.35s both}"
    + "#syn-fx .fnum{flex:1;padding:8px 2px;border:1px solid rgba(255,255,255,.14);border-radius:6px;background:rgba(0,0,0,.28)}#syn-fx .fnum b{display:block;font:700 19px/1.15 ui-monospace,Consolas,monospace}#syn-fx .fnum span{font-size:9.5px;letter-spacing:.1em;text-transform:uppercase;opacity:.7}"
    + "#syn-fx .fmvp{width:100%;padding:9px 10px;border-radius:6px;border:1px solid currentColor;background:rgba(0,0,0,.3);animation:synfUp .5s ease-out 1.6s both}#syn-fx .fmvp small{display:block;font-size:9.5px;letter-spacing:.2em;opacity:.8}#syn-fx .fmvp b{display:block;font-size:20px;line-height:1.25;color:#fff}#syn-fx .fmvp span{font-size:12px;opacity:.85}"
    + "#syn-fx .fyou,#syn-fx .frew{font-size:12px;opacity:.82;animation:synfUp .5s ease-out 1.85s both}"
    // Victory
    + "#syn-fx.win{background:radial-gradient(circle at 50% 34%,#6a4a10,#1c1305 58%,#090602)}#syn-fx.win .fmvp,#syn-fx.win .ffoe{color:#ffd66e}"
    + "#syn-fx .frays{position:absolute;left:50%;top:32%;width:190%;aspect-ratio:1;margin:-95% 0 0 -95%;background:repeating-conic-gradient(rgba(255,214,110,.13) 0 9deg,transparent 9deg 24deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000,transparent 68%);mask:radial-gradient(circle,#000,transparent 68%);will-change:transform;animation:synfSpin 26s linear infinite}"
    + "#syn-fx.win .fstamp{background:linear-gradient(180deg,#fff6cf,#ffd258 46%,#b67812);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(0,0,0,.55)) drop-shadow(0 0 18px rgba(255,190,60,.6));animation:synfSlam .55s cubic-bezier(.2,1.1,.3,1) .35s both}"
    + "#syn-fx.win .fcrest{filter:drop-shadow(0 0 16px rgba(255,200,90,.75));animation:synfRise .7s cubic-bezier(.16,1,.3,1) .1s both}"
    + "#syn-fx.win .fshock{position:absolute;left:50%;top:50%;width:80px;height:80px;margin:-40px;border:3px solid #ffe08a;border-radius:50%;opacity:0;animation:synfShock .8s ease-out .62s both}"
    + "#syn-fx.win .fin{animation:synfShake .4s linear .62s both}"
    // Defeat
    + "#syn-fx.lose{background:radial-gradient(circle at 50% 30%,#3a1216,#120709 62%,#050304)}#syn-fx.lose .fmvp,#syn-fx.lose .ffoe{color:#ff9aa2}"
    + "#syn-fx .frain{position:absolute;left:-30%;right:-30%;top:-40%;height:180%;opacity:.26;will-change:transform;background:repeating-linear-gradient(100deg,transparent 0 13px,rgba(200,215,240,.55) 13px 14px,transparent 14px 29px);-webkit-mask:repeating-linear-gradient(180deg,#000 0 26px,transparent 26px 62px);mask:repeating-linear-gradient(180deg,#000 0 26px,transparent 26px 62px);animation:synfRain .62s linear infinite}"
    + "#syn-fx .frain.r2{opacity:.14;animation-duration:.95s;background-size:100%;transform:scaleX(-1)}"
    + "#syn-fx.lose .fstamp{color:#c9c4c4;text-shadow:0 3px 0 #000,0 0 24px rgba(255,40,60,.5);animation:synfFall 1.2s cubic-bezier(.3,.7,.2,1) .25s both}"
    + "#syn-fx.lose .fcrest{filter:grayscale(1) brightness(.55);animation:synfFlick 1.8s linear .1s both}"
    // Fireworks
    + "#syn-fx.fw{background:radial-gradient(circle at 50% 42%,rgba(0,0,0,.62),rgba(0,0,0,.2) 72%);pointer-events:none;cursor:default}#syn-fx.fw .fstamp{color:#ffe08a;text-shadow:0 3px 0 rgba(0,0,0,.7),0 0 26px rgba(255,190,60,.85);font-size:50px;animation:synfPop 3.3s cubic-bezier(.2,1,.3,1) both}#syn-fx.fw .fsub{font:700 14px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.14em;color:#fff;text-shadow:0 2px 4px #000;animation:synfPop 3.3s cubic-bezier(.2,1,.3,1) .08s both}"
    // Secret code
    + "#syn-matrix{position:fixed;inset:0;z-index:2147483647;cursor:pointer;background:#000;animation:synfIn .5s ease-out both}#syn-matrix canvas{position:absolute;inset:0;width:100%;height:100%}#syn-matrix div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;pointer-events:none;font:700 15px ui-monospace,Consolas,monospace;letter-spacing:.42em;color:#d8ffe0;text-shadow:0 0 12px #2bff66;animation:synfIn 1.2s ease-out 1.6s both}#syn-matrix img{height:38vh;filter:drop-shadow(0 0 22px #2bff66)}"
    // Red Alert and ticker (the panel's own styles only apply inside it)
    + "#syn-activity-panel.redalert{border-color:#ff2d3f!important;animation:synfRed 1.3s ease-in-out infinite}"
    + "#syn-activity-panel .rabar{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 10px;border-radius:6px;color:#fff;font:700 12px/1.25 system-ui,sans-serif;letter-spacing:.04em;background:repeating-linear-gradient(-45deg,#8d0f1c 0 12px,#b5152a 12px 24px);background-size:34px 34px;animation:synfHaz 1s linear infinite}"
    + "#syn-activity-panel .rabar .ratxt{flex:1;min-width:0}#syn-activity-panel .rabar small{display:block;font-weight:600;opacity:.92}#syn-activity-panel .rabar .raleft{font:700 21px/1 ui-monospace,Consolas,monospace;text-shadow:0 0 8px #ff8a95}"
    + "#syn-activity-panel.hasticker{padding-bottom:32px}#syn-activity-panel.hasticker:not(.dock){max-height:calc(100vh - 72px)}"
    + "#syn-ticker{position:fixed;z-index:2147483647;height:24px;overflow:hidden;display:flex;align-items:stretch;background:#07090f;border-top:1px solid rgba(255,255,255,.14);font:600 12px/24px system-ui,sans-serif;color:#e9edf5;white-space:nowrap}"
    + "#syn-ticker b{flex:none;position:relative;z-index:1;padding:0 9px;background:#d3142a;color:#fff;font-size:10.5px;letter-spacing:.1em}"
    + "#syn-ticker .tkw{flex:1;overflow:hidden;position:relative}#syn-ticker .tkt{position:absolute;left:0;top:0;will-change:transform;animation:synfTick var(--tk) linear both}#syn-ticker:hover .tkt{animation-play-state:paused}"
    + "#syn-activity-panel .xrow{display:flex;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap}#syn-activity-panel .xrow .xn{flex:1;min-width:120px;font-size:12px}#syn-activity-panel .xrow select{max-width:100%;font-size:12px}"
    + "@keyframes synfIn{from{opacity:0}to{opacity:1}}@keyframes synfOut{to{opacity:0}}@keyframes synfSpin{to{transform:rotate(360deg)}}"
    + "@keyframes synfUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}"
    + "@keyframes synfSlam{from{opacity:0;transform:scale(3.1)}70%{opacity:1;transform:scale(.93)}to{opacity:1;transform:none}}"
    + "@keyframes synfRise{from{opacity:0;transform:translateY(22px) scale(.86)}to{opacity:1;transform:none}}"
    + "@keyframes synfShock{from{opacity:.95;transform:scale(.4)}to{opacity:0;transform:scale(7)}}"
    + "@keyframes synfShake{0%,100%{transform:none}20%{transform:translate(-5px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-3px,-2px)}80%{transform:translate(3px,2px)}}"
    + "@keyframes synfRain{from{transform:translateY(0)}to{transform:translateY(62px)}}"
    + "@keyframes synfFall{from{opacity:0;transform:translateY(-34px)}to{opacity:1;transform:none}}"
    + "@keyframes synfFlick{0%{opacity:0}8%{opacity:.8}12%{opacity:.1}24%{opacity:.7}30%{opacity:.2}46%,100%{opacity:1}}"
    + "@keyframes synfPop{0%{opacity:0;transform:scale(.4)}14%{opacity:1;transform:scale(1.1)}22%{transform:none}78%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}"
    + "@keyframes synfRed{0%,100%{box-shadow:0 0 8px 1px rgba(255,45,63,.45),inset 0 0 12px rgba(255,45,63,.14)}50%{box-shadow:0 0 30px 7px rgba(255,45,63,.95),inset 0 0 34px rgba(255,45,63,.34)}}"
    + "@keyframes synfHaz{to{background-position:34px 0}}"
    + "@keyframes synfTick{from{transform:translateX(var(--tkw))}to{transform:translateX(-100%)}}"
    + "@keyframes synfBlink{0%,100%{opacity:1}50%{opacity:.25}}";
  function fxMe() {
    var me = duelMe(), self = null;
    if (me && last) { self = members(last.fam).filter(function (m) { return m.id === String(me.id) || m.name === me.name; })[0] || null; }
    return { me: me, self: self, name: me && (me.name || me.login) || self && self.name || "" };
  }
  function warFoe(fam, w) { return nameOf(w.attackerId === fam.id ? w.defender : w.attacker); }


  




  // ----- Red Alert, the last 15 minutes before a battle: a pulsing panel, a countdown on top and one alarm. -----
  var alertTest = null;
  function alertNow(s) {
    if (alertTest) { if (Date.now() < alertTest.at) { return alertTest; } alertTest = null; }
    if (!last || !fxOn(s, "alert")) { return null; }
    var nw = nextWar();
    if (!nw || startOf(nw.w) - Date.now() > REMIND) { return null; }
    var su = warSignups(last.fam)[nw.side.attack ? "attack" : "defense"], me = fxMe();
    return { id: nw.w.id, foe: warFoe(last.fam, nw.w), at: startOf(nw.w), attack: nw.side.attack, reg: !!(me.me && su && su.ids[String(me.me.id)]) };
  }
  function alertHtml(s) {
    var a = alertNow(s);
    if (!a) { return ""; }
    return "<div class='rabar'><span class='ratxt'>🚨 RED ALERT: " + esc(a.foe) + "<small>" + (a.reg ? "You're registered. Stay close." : "You're NOT registered! Family tab → Register") + "</small></span><span class='raleft'>" + clockText(Math.max(0, Math.ceil((a.at - Date.now()) / 1000))) + "</span></div>";
  }
  function updateAlert() {
    var left = box && box.querySelector(".raleft");
    if (!left) { return; }
    var a = alertNow(load());
    if (a) { left.textContent = clockText(Math.max(0, Math.ceil((a.at - Date.now()) / 1000))); }
  }
  setInterval(updateAlert, 1000);


  





  function tick() {
    var path = location.pathname.replace(/\/+$/, "");
    if (path !== lastPath) { // closed stays closed until the Family tab or the bar is opened again
      lastPath = path;
      if (path === PAGE || path === BAR || path === DUELS) {
        closed = false; area = path === PAGE ? "family" : "personal";
        if (path !== PAGE) { personalTab = path === DUELS ? "duels" : "missions"; }
      }
      if (path === GANGWAR) { area = "personal"; personalTab = "gang"; }
       area = "personal"; if (personalTab === "damage") { personalTab = "duels"; } 
    }
    var fresh = readFamily();
    // The game may drop the family data from its cache after leaving the tab; a refresh by keepFresh still lands on the query itself.
    if (!fresh && last && last.query && last.query.state.dataUpdatedAt > last.at) {
      var d = last.query.state.data, fam = d && (Array.isArray(d.members) ? d : d.family);
      if (fam && Array.isArray(fam.members)) { fresh = { fam: fam, at: last.query.state.dataUpdatedAt, query: last.query }; }
    }
    if (fresh) { last = fresh; trackStays(fresh.fam, fresh.at); trackDay(members(fresh.fam), fresh.at); }
    newSeason();
    
    recordHistory();
     keepFresh(); 
    tabTitle();
    readMissions();
    trackFamXp();
    rememberTimers();
    hookToday();
    learnDuels();
    
    checkSeenFights(); // both editions: the fight-rules note on the Gang war tab counts these
    policeWatch();
    policeShareTick();
    pcardTick(path); // the player card shows on profiles even with the panel closed
    // The docked panel stays on every game page; a floating one (too little room, or dragged away) only shows on the Family tab, the bar and the duel page.
    if (closed || path !== PAGE && path !== BAR && path !== DUELS && !(/^\/game(\/|$)/.test(path) && wouldDock())) { if (box) { box.remove(); box = null; tipX = -1; showTip(); } setDock(0); lastKey = ""; return; }
    loadOwnFamily(path);
    if (drag) { return; }
    if (box && document.activeElement && box.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { return; } // don't wipe what's being typed
     // nor unsaved links while that list is open
    var s = load(); delete s.pos; delete s.hist;
    
    var key = (JSON.stringify(last && last.fam.members) + JSON.stringify(last && warsOf(last.fam)) + JSON.stringify(s) + diag + showVol + personalTab + missionState()
      + (personalTab === "missions" ? missionKey() : "") + (personalTab === "today" ? todayRaw() : "") + JSON.stringify(gangState) + JSON.stringify(missions) + mqMode() + city() + Math.floor(Date.now() / 60000));
    if (box && document.body.contains(box) && key === lastKey) { return; }
    lastKey = key;
    draw();
    
  }
  var resizeTimer = 0;
  window.addEventListener("resize", function () { place(); slideGangMap(); clearTimeout(resizeTimer); resizeTimer = setTimeout(tick, 200); }); // shows or hides the panel when the room for docking changes
  setInterval(tick, 3000);
  setInterval(function () { var p = location.pathname.replace(/\/+$/, ""); if (pcardKey(p) !== pcardLastId) { pcardTick(p); } }, 500); // the player card comes up quickly on a new profile
  tick();
}
