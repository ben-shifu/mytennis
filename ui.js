(function(){
"use strict";
var TC = window.TC, D = TC && TC.DATA;
function $(id){ return document.getElementById(id); }
if(!TC || !TC.newGame || !D){ var st = $("startStatus"); if(st) st.textContent = "脚本加载失败，请重新打开。Failed to load, please reopen."; return; }
var Z = TC.Z;
var WEB = window.TC_WEB || null;

var G = null;
var speed = 1, paused = true, timer = null, fastRun = false, resumeAfter = false, hiddenPaused = false;
var settings = { theme: "auto" };
var startState = { gender: "m", hand: "rand", bh: "rand", country: "RAND" };
var segSnap = null, lastSceneKey = "", tickN = 0;
var store = { mode: "none" };

function readBuildVersion(o){
  var env = o && o.miniToolEnv, v = env && env.buildVersion;
  if(typeof v !== "number" && typeof v !== "string") return null;
  if(!/^[1-9]\d{6,}$/.test(String(v))) return null;
  var n = Number(v); return Number.isSafeInteger(n) ? n : null;
}
var buildVersionP = null;
function getBuildVersion(){
  if(buildVersionP) return buildVersionP;
  var xhs = window.xhs, syncV = readBuildVersion(xhs && xhs.launchOptions);
  if(syncV !== null) return (buildVersionP = Promise.resolve(syncV));
  var mt = xhs && xhs.miniTool;
  if(!mt || typeof mt.getLaunchOptions !== "function") return (buildVersionP = Promise.resolve(null));
  buildVersionP = Promise.resolve().then(function(){ return mt.getLaunchOptions(); }).then(readBuildVersion, function(){ return null; });
  return buildVersionP;
}
function clientAtLeast(v, min){ return Number.isSafeInteger(v) && v > 0 && Math.floor(v / 1000) >= min; }
function miniTool(){ return window.xhs && window.xhs.miniTool; }
function toolFor(min, method){
  return getBuildVersion().then(function(v){
    if(min && !clientAtLeast(v, min)) return null;
    var mt = miniTool(); return mt && typeof mt[method] === "function" ? mt : null;
  });
}
function errText(e){ if(!e) return Z("未知错误", "unknown error"); return (e.errMsg || e.message || String(e)) + (e.errCode != null ? "（" + e.errCode + "）" : ""); }
function applyTopInset(){
  toolFor(9490, "getWindowInfo").then(function(mt){
    if(!mt) return;
    return mt.getWindowInfo().then(function(info){
      var mb = (info && info.menuButtons) || {};
      var vis = function(r){ return r && r.width > 0 && r.height > 0; };
      var rects = vis(mb.capsule) ? [mb.capsule] : [mb.back, mb.me, mb.share].filter(vis);
      var top = (info && info.safeArea && info.safeArea.top) || 0;
      rects.forEach(function(r){ top = Math.max(top, r.bottom); });
      if(top > 0) document.documentElement.style.setProperty("--content-top", (top + 6) + "px");
    });
  }).catch(function(){});
}

var memStore = {};
function initStore(){
  return toolFor(9460, "setStorage").then(function(mt){
    if(mt && typeof mt.getStorage === "function"){ store.mode = "xhs"; store.mt = mt; }
    else if(WEB && WEB.storage){ store.mode = "web"; }
    else store.mode = "memory";
  });
}
function round3(k, v){ return typeof v === "number" && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v; }
function sSet(key, obj){
  var data;
  try { data = JSON.stringify(obj, round3); } catch(e){ return Promise.resolve(false); }
  if(store.mode === "xhs"){
    return store.mt.setStorage({ key: key, data: data }).then(function(r){ return !!r && r.errMsg === "setStorage:ok"; }, function(){ return false; });
  }
  if(store.mode === "web") return Promise.resolve(WEB.storage.set(key, data));
  memStore[key] = data; return Promise.resolve(store.mode === "memory" ? "memory" : false);
}
function sGet(key){
  if(store.mode === "xhs"){
    return store.mt.getStorage({ key: key }).then(function(r){
      var d = r && r.data; if(d === null || d === undefined || d === "") return null;
      try { return JSON.parse(d); } catch(e){ return null; }
    }, function(){ return null; });
  }
  var d = store.mode === "web" ? WEB.storage.get(key) : memStore[key];
  try { return Promise.resolve(d ? JSON.parse(d) : null); } catch(e){ return Promise.resolve(null); }
}
function sRemove(key){
  if(store.mode === "xhs" && typeof store.mt.removeStorage === "function") return store.mt.removeStorage({ key: key }).catch(function(){});
  if(store.mode === "web"){ WEB.storage.remove(key); return Promise.resolve(); }
  delete memStore[key]; return Promise.resolve();
}

var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
function isDark(){ return settings.theme === "dark" || (settings.theme === "auto" && !(mq && mq.matches)); }
function applyTheme(){
  var root = document.documentElement;
  root.classList.remove("t-dark", "t-light");
  root.classList.add(isDark() ? "t-dark" : "t-light");
  document.body.style.background = "";
  lastSceneKey = "";
  if(G) renderScene();
  Array.prototype.forEach.call($("segTheme").children, function(b){ b.classList.toggle("on", b.getAttribute("data-v") === settings.theme); });
}
if(mq){ var onMq = function(){ if(settings.theme === "auto") applyTheme(); }; if(mq.addEventListener) mq.addEventListener("change", onMq); else if(mq.addListener) mq.addListener(onMq); }

function applyLang(){
  var en = TC.lang === "en";
  document.documentElement.setAttribute("lang", en ? "en" : "zh-CN");
  document.title = en ? "My Tennis Career" : "网球生涯模拟器";
  Array.prototype.forEach.call(document.querySelectorAll("[data-en]"), function(el){
    if(el.getAttribute("data-zh") === null) el.setAttribute("data-zh", el.textContent);
    el.textContent = en ? el.getAttribute("data-en") : el.getAttribute("data-zh");
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-en-html]"), function(el){
    if(el.getAttribute("data-zh-html") === null) el.setAttribute("data-zh-html", el.innerHTML);
    el.innerHTML = en ? el.getAttribute("data-en-html") : el.getAttribute("data-zh-html");
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-en-ph]"), function(el){
    if(el.getAttribute("data-zh-ph") === null) el.setAttribute("data-zh-ph", el.getAttribute("placeholder") || "");
    el.setAttribute("placeholder", en ? el.getAttribute("data-en-ph") : el.getAttribute("data-zh-ph"));
  });
  foldLog($("logList").classList.contains("collapsed"));
  $("btnLang").textContent = en ? "中文" : "English";
  Array.prototype.forEach.call($("segLang").children, function(b){ b.classList.toggle("on", b.getAttribute("data-v") === TC.lang); });
  platformLabels();
  if(G && !G.done){ lastSceneKey = ""; renderAll(); }
  if(!$("vEnd").classList.contains("hidden") && endData) relabelEnd();
}
TC.VER = "1.1.1";
$("verStart").textContent = "v" + TC.VER;
function setLang(l){ TC.lang = l === "en" ? "en" : "zh"; settings.lang = TC.lang; saveSettings(); applyLang(); refreshStart(); }
function platformLabels(){
  var web = !!WEB;
  if(web && WEB.onLang) WEB.onLang(TC.lang);
  if(web && WEB.authorText){ var at = WEB.authorText(TC.lang); if(at.start) $("authorStart").innerHTML = at.start; if(at.end) $("authorEnd").innerHTML = at.end; }
  $("btnPost").textContent = web ? Z("📤 分享", "📤 Share") : Z("📝 发笔记", "📝 Post a note");
  $("barPost").textContent = web ? Z("📤 分享我的生涯", "📤 Share my career") : Z("📝 发笔记", "📝 Post a note");
  $("btnSaveAll").textContent = web ? Z("💾 下载全部", "💾 Download all") : Z("💾 保存全部", "💾 Save all");
  $("barSave").textContent = $("btnSaveAll").textContent;
  $("btnSave").textContent = web ? Z("💾 下载这一张", "💾 Download this one") : Z("💾 保存这一张", "💾 Save this one");
  $("btnShare").textContent = Z("📤 分享给好友", "📤 Send to a friend");
}

function show(id){
  ["vStart","vGame","vEnd","vList"].forEach(function(v){ $(v).classList.toggle("hidden", v !== id); });
  $("shareBar").classList.toggle("hidden", id !== "vEnd");
  window.scrollTo(0, 0);
}
function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
function fmt(x){ return TC.fmtMoney(x); }

function initStart(){
  startState.country = "RAND";
  var ys = $("inYear"), html = "";
  var nowY = new Date().getFullYear(), defY = Math.max(1930, Math.min(CODE7_Y0 + CODE7_YN - 1, nowY - 12));
  for(var y = Math.min(CODE7_Y0 + CODE7_YN - 1, Math.max(2027, nowY)); y >= 1930; y--) html += '<option value="' + y + '"' + (y === defY ? " selected" : "") + '>' + y + '</option>';
  ys.innerHTML = html;
  ys.addEventListener("change", yearHint); yearHint();
  Array.prototype.forEach.call(document.querySelectorAll("#vStart .seg"), function(seg){
    seg.addEventListener("click", function(e){
      var b = e.target; if(!b.classList.contains("seg-b")) return;
      startState[seg.getAttribute("data-key")] = b.getAttribute("data-v");
      Array.prototype.forEach.call(seg.children, function(x){ x.classList.toggle("on", x === b); });
    });
  });
  $("btnStart").addEventListener("click", function(){ startNew(null); });
  $("btnCode").addEventListener("click", function(){ $("codeRow").classList.toggle("hidden"); $("inCode").focus(); });
  $("btnCodeGo").addEventListener("click", function(){
    var c = parseStartCode($("inCode").value);
    if(!c){ $("codeTip").textContent = Z("这个开局码无效。请输入结局页上显示的开局码（7 位，旧版是 6 位）。", "That start code isn't valid. Enter the code shown at the end of a career (7 characters, 6 in older versions)."); return; }
    if(WEB && WEB.beforeReplay && WEB.beforeReplay(TC.lang, $("inCode").value.trim().toUpperCase())) return;
    startNew(c);
  });
  $("btnContinue").addEventListener("click", continueGame);
  $("btnArchive").addEventListener("click", function(){ showArchive(); });
  $("btnBoard").addEventListener("click", function(){ showBoardList(); });
  $("btnThemeStart").addEventListener("click", function(){ settings.theme = isDark() ? "light" : "dark"; applyTheme(); saveSettings(); });
  $("btnLang").addEventListener("click", function(){ setLang(TC.lang === "en" ? "zh" : "en"); });
}
function yearHint(){ var y = Number($("inYear").value) + 12; $("yearHint").textContent = Z(y + " 年开始，12 岁", "Starts in " + y + ", age 12"); }
var CODE7_N = 34359738368, CODE7_Y0 = 1930, CODE7_YN = 128, CODE7_CHK = 15, CODE7_MUL = 11400714819, CODE7_INV = 2088010347, CODE7_SEEDS = Math.floor(CODE7_N / (2 * CODE7_YN * 27) / CODE7_CHK);
function mulMod7(a, b){ var hi = Math.floor(b / 262144), lo = b % 262144; return (((a * hi) % CODE7_N) * 262144 % CODE7_N + (a * lo) % CODE7_N) % CODE7_N; }
function codeCheck7(x){ return (x % 9973 * 7 + Math.floor(x / 9973) % 9967 * 13 + Math.floor(x / 99400891) * 11 + 5) % CODE7_CHK; }
var CODE_CH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", CODE_N = 1073741824, CODE_COMBO = 2 * 96 * 3 * 3 * 3, CODE_CHK = 20, CODE_SEEDS = Math.floor(CODE_N / CODE_COMBO / CODE_CHK);
function codeCheck(x){ return (x % 9973 * 7 + Math.floor(x / 9973) * 13 + 5) % CODE_CHK; }
var CODE_INV = 505819385;
function mulMod(a, b){ return (((a * (b >>> 15)) % CODE_N) * 32768 + a * (b & 32767)) % CODE_N; }
function pityTier(n){ return n >= 3 ? 2 : n >= 2 ? 1 : 0; }
function newSeedNo(){ return Math.floor(Math.random() * CODE7_SEEDS); }
function seedText(no){ return "N" + no; }
function seedText7(no){ return "S" + no; }
function makeStartCode(no, gender, year, hand, bh, pity){
  var x = no;
  x = x * 2 + (gender === "f" ? 1 : 0); x = x * CODE7_YN + (year - CODE7_Y0);
  x = x * 3 + (hand === "R" ? 1 : hand === "L" ? 2 : 0); x = x * 3 + (bh === "1" ? 1 : bh === "2" ? 2 : 0); x = x * 3 + pityTier(pity);
  x = x * CODE7_CHK + codeCheck7(x);
  x = mulMod7(x, CODE7_MUL);
  var s = ""; for(var i = 0; i < 7; i++){ s = CODE_CH.charAt(x % 32) + s; x = Math.floor(x / 32); }
  return s;
}
function parseStartCode(txt){
  var s = String(txt || "").toUpperCase().replace(/[\s-]+/g, "").replace(/0/g, "O").replace(/1/g, "I"), x = 0;
  var n7 = s.length === 7;
  if(s.length !== 6 && !n7) return null;
  for(var i = 0; i < s.length; i++){ var c = CODE_CH.indexOf(s.charAt(i)); if(c < 0) return null; x = x * 32 + c; }
  x = n7 ? mulMod7(x, CODE7_INV) : mulMod(x, CODE_INV);
  var take = function(n){ var r = x % n; x = Math.floor(x / n); return r; };
  var ck = take(n7 ? CODE7_CHK : CODE_CHK); if(ck !== (n7 ? codeCheck7(x) : codeCheck(x))) return null;
  var p = take(3), b = take(3), h = take(3), y = take(n7 ? CODE7_YN : 96), g = take(2);
  if(x >= (n7 ? CODE7_SEEDS : CODE_SEEDS)) return null;
  return { no: x, code: s, seed: n7 ? seedText7(x) : seedText(x), gender: g ? "f" : "m", year: 1930 + y, hand: ["rand", "R", "L"][h], bh: ["rand", "1", "2"][b], pity: [0, 2, 3][p] };
}
function countryFromSeed(seed, gender){
  var h = 0; for(var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  var rnd = function(){ h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296; };
  return TC.randPlayerCountry(gender, rnd);
}
function startNew(fromCode){
  var code = fromCode || null;
  var seedNo = code ? code.no : newSeedNo(), seedTxt = code ? code.seed : seedText7(seedNo);
  var gender = code ? code.gender : startState.gender, year = code ? code.year : Number($("inYear").value);
  var hand = code ? code.hand : startState.hand, bh = code ? code.bh : startState.bh;
  var country = countryFromSeed(seedTxt, gender);
  var setup = {
    name: "", gender: gender, country: country, birthYear: year,
    hand: hand, bh: bh, family: -1, seed: seedTxt,
    alias: !!settings.alias
  };
  $("btnStart").disabled = true;
  Promise.all([sGet("tc_lives"), sGet("tc_pity")]).then(function(r){
    var lives = r[0];
    setup.pastLives = TC.dedupeLives(Array.isArray(lives) ? lives : []);
    setup.pity = code ? code.pity : (typeof r[1] === "number" ? r[1] : 0);
    G = TC.newGame(setup);
    G.aiSpend = false;
    G.startCode = code ? code.code : makeStartCode(seedNo, gender, year, hand, bh, setup.pity);
    if(code) G.replay = true;
    $("btnStart").disabled = false;
    enterGame(true);
  });
}
function startNextLife(){
  show("vStart");
  startNew();
}
function migrateSave(g){
  if(!g || typeof g !== "object" || !g.p || !g.p.a || !g.tt || !g.st || !Array.isArray(g.npc)) throw new Error(Z("存档格式不对", "save format not recognized"));
  if(g.route){ if(g.route === "bold" && g.focus === "bal") g.focus = "rank"; delete g.route; }
  if(!D.FOCUS[g.focus]) g.focus = "bal";
  g.flags = g.flags || {}; g.p.bk = g.p.bk || {}; g.msg = g.msg || {};
  g.queue = Array.isArray(g.queue) ? g.queue : []; g.log = Array.isArray(g.log) ? g.log : [];
  if(g.offPlan && !D.OFFPLAN.some(function(o){ return o.k === g.offPlan; })) g.offPlan = "fit";
  var cat = TC.H.baseCat(g); if(!cat.opts[g.spend.base]) g.spend.base = 0;
  if(!g.peakA){ g.peakA = {}; TC.KEYS.forEach(function(k){ g.peakA[k] = g.p.a[k]; }); }
  if((g.saveV || 0) < 3) TC.fixNames(g);
  TC.backfillRec(g);
  if(g.flags.restFrom){ g.focus = g.flags.restFrom; delete g.flags.restFrom; }
  TC.fixHome(g);
  if(g.spend.base !== 4 && TC.life && TC.life.owns(g, "center") && g.flags.baseDone && g.phase === "pro" && !g.flags.ownBase){ g.spend.base = 4; g.baseFree = false; }
  g.flags.ownBase = 1;
  g.saveV = 3;
  return g;
}
function continueGame(){
  sGet("tc_save").then(function(g){
    if(!g){ $("startStatus").textContent = Z("没有找到存档。", "No saved career found."); $("btnContinue").classList.add("hidden"); return; }
    try { G = migrateSave(g); G.newLogs = []; enterGame(false); }
    catch(e){ G = null; show("vStart"); $("startStatus").textContent = Z("旧存档无法继续（" + (e && e.message || "未知原因") + "）。成就和生涯档案不受影响，可以开始新的一局。", "That old save can't be continued (" + (e && e.message || "unknown reason") + "). Your achievements and archive are safe — start a new career."); }
  });
}

function enterGame(fresh){
  show("vGame");
  speed = settings.speed || 1;
  paused = true;
  segSnap = snapAttrs();
  $("logList").innerHTML = ""; foldLog(true);
  var start = Math.max(0, G.log.length - 120);
  var frag = document.createDocumentFragment();
  for(var i = G.log.length - 1; i >= start; i--) frag.appendChild(logEl(G.log[i], false));
  $("logList").appendChild(frag);
  if(!G.dblMode) G.dblMode = G.dbl ? "both" : "single";
  renderAll();
  TC.nextPending(G);
  if(G.pend) showDecision(true);
  else setPaused(false);
}
function snapAttrs(){ var s = {}; TC.KEYS.forEach(function(k){ s[k] = G.p.a[k]; }); s.pop = G.pop; return s; }

function setPaused(p){
  paused = p;
  clearInterval(timer); timer = null;
  if(!paused) timer = setInterval(tick, Math.round(MONTH_MS / speed));
  renderSpeed();
}
var MONTH_MS = 7000;
function monthOf(wk){ return Math.floor(wk * 12 / 52); }
function tick(){
  if(paused || !G || G.pend || fastRun) return;
  runSteps(6, true);
}
function runSteps(n, untilMonth){
  var all = [], m0 = monthOf(G.wk), y0 = G.year;
  for(var i = 0; i < n; i++){
    if(G.pend || G.done) break;
    var logs = TC.step(G);
    for(var j = 0; j < logs.length; j++) all.push(logs[j]);
    tickN++;
    if(TC.DATA.SEGMENTS.some(function(s){ return s.from === G.wk; })) segSnap = snapAttrs();
    if(G.pend) break;
    if(untilMonth && (monthOf(G.wk) !== m0 || G.year !== y0)) break;
  }
  addLogs(all);
  renderAll();
  if(tickN % 26 < 6 && untilMonth) saveGame(); else if(tickN % 26 === 0) saveGame();
  afterStep();
  return all;
}
function afterStep(){
  if(G.done){ endGame(); return; }
  if(G.pend){
    if(G.auto && !(G.pend.id === "ask" && G.pend.p.age === 99 && false)){
      var idx = TC.autoChoice(G);
      var r = TC.renderPending(G);
      var logs = TC.choose(G, idx);
      addLogs(logs || []);
      renderAll();
      if(G.done){ endGame(); return; }
      if(G.pend) return afterStep();
      return;
    }
    showDecision(false);
  }
}
function nextEvent(){
  if(!G || G.pend || G.done || fastRun) return;
  fastRun = true;
  var wasPaused = paused;
  setPaused(true);
  var weeks = 0;
  function chunk(){
    var stop = false;
    for(var i = 0; i < 26 && weeks < 520; i++){
      var logs = TC.step(G); weeks++; tickN++;
      if(TC.DATA.SEGMENTS.some(function(s){ return s.from === G.wk; })) segSnap = snapAttrs();
      addLogs(logs);
      if(G.pend || G.done || logs.some(function(e){ return e.hl || e.k === "title"; })){ stop = true; break; }
    }
    renderAll();
    if(stop || weeks >= 520){
      fastRun = false; saveGame();
      if(!G.pend && !G.done) setPaused(wasPaused); else renderSpeed();
      afterStep();
      return;
    }
    setTimeout(chunk, 0);
  }
  chunk();
}

function fireworks(kind){
  if(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var cv = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = window.innerWidth, Hh = window.innerHeight;
  cv.width = W * dpr; cv.height = Hh * dpr; cv.className = "fx-layer";
  document.body.appendChild(cv);
  var c = cv.getContext("2d"); c.scale(dpr, dpr);
  var cols = kind === "slam" ? ["#f4c542","#ffffff","#e8577a","#d7f25a","#5fb4f0"] : ["#d7f25a","#ffffff","#5fb4f0"];
  var parts = [], bursts = kind === "slam" ? 6 : 3;
  for(var b = 0; b < bursts; b++){
    var bx = W * (0.15 + Math.random() * 0.7), by = Hh * (0.15 + Math.random() * 0.35), t0 = b * 260, col = cols[b % cols.length];
    for(var i = 0; i < 46; i++){ var a = Math.PI * 2 * i / 46, sp = 2 + Math.random() * 3.2; parts.push({ x: bx, y: by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t0: t0, col: Math.random() < 0.25 ? "#ffffff" : col }); }
  }
  var start = Date.now();
  (function frame(){
    var t = Date.now() - start;
    c.clearRect(0, 0, W, Hh);
    parts.forEach(function(p){
      var tt = (t - p.t0) / 16.7; if(tt < 0) return;
      var x = p.x + p.vx * tt, y = p.y + p.vy * tt + 0.045 * tt * tt, life = 1 - (t - p.t0) / 1600;
      if(life <= 0) return;
      c.globalAlpha = life; c.fillStyle = p.col; c.fillRect(x, y, 3, 3);
    });
    if(t < 2600) requestAnimationFrame(frame); else if(cv.parentNode) cv.parentNode.removeChild(cv);
  })();
}
var pressing = false, pressT = null;
function holdPanel(el){
  ["touchstart", "mousedown"].forEach(function(t){ el.addEventListener(t, function(){ pressing = true; clearTimeout(pressT); pressT = setTimeout(function(){ pressing = false; }, 700); }, { passive: true }); });
  ["click", "touchcancel"].forEach(function(t){ el.addEventListener(t, function(){ clearTimeout(pressT); pressing = false; }); });
}
function renderAll(){
  if(!G) return;
  if(G.fx){ var fxk = G.fx; G.fx = null; fireworks(fxk); }
  renderHeader(); renderScene(); renderAttrs(); renderRows(); renderFocus();
  if($("foldMoney").open && !pressing) renderMoney();
  if($("foldHub").open && !pressing) renderHub();
  if($("foldRank").open) renderRank();
  if($("foldMap").open) renderMap();
  $("moneySum").textContent = Z("余额 ", "Balance ") + fmt(G.money);
  $("rankSum").textContent = G.dblMode === "double" && G.drank ? Z("双打 #", "Doubles #") + G.drank : G.rank ? "#" + G.rank : G.jrank && G.phase === "junior" ? Z("青少年 #", "Junior #") + G.jrank : "";
}
function countryName(){ var c = TC.H.countryOf(G.country); return c ? TC.nm(c) : G.countryZh; }
function renderHeader(){
  var age = TC.ageOf(G);
  $("hAge").textContent = Math.floor(age);
  var r = "—", sub = Z("世界排名", "World ranking"), pre = Z("青少年 ", "Junior ");
  if(G.phase === "kid"){ r = "—"; sub = TC.rt(G, Z("国内青少年", "National juniors")); }
  else if(G.phase === "junior"){ r = G.jrank ? pre + "#" + G.jrank : "—"; sub = Z("ITF 青少年排名", "ITF junior ranking") + (G.rank ? Z(" · 职业 #", " · pro #") + G.rank : Z(" · 还没有职业排名", " · no pro ranking yet")); }
  else if(G.phase === "college"){ r = G.college && G.college.ita ? "#" + G.college.ita : "—"; sub = Z("ITA 大学排名", "ITA college ranking") + (G.rank ? Z(" · 职业 #", " · pro #") + G.rank : ""); }
  else if(G.dblMode === "double"){ r = G.drank ? "#" + G.drank : Z("无排名", "Unranked"); sub = Z("双打世界排名", "Doubles ranking") + (G.dbest ? Z(" · 最高 #", " · best #") + G.dbest : "") + (G.rank ? Z(" · 单打 #", " · singles #") + G.rank : ""); }
  else { r = G.rank ? "#" + G.rank : Z("无排名", "Unranked"); sub = Z("世界排名", "World ranking") + (G.best ? Z(" · 最高 #", " · best #") + G.best : "") + (G.dblMode === "both" && G.drank ? Z(" · 双打 #", " · doubles #") + G.drank : ""); }
  $("hRank").innerHTML = r.indexOf(pre) === 0 ? '<small class="rk-pre">' + esc(pre) + '</small>' + esc(r.slice(pre.length)) : esc(r); $("hRankSub").textContent = sub;
  var secs = MONTH_MS / 1000 / speed, ss = secs >= 1 ? Math.round(secs) : secs.toFixed(1);
  $("hMeta").textContent = Z(G.year + "年" + (monthOf(G.wk) + 1) + "月", (D.monthName ? D.monthName(monthOf(G.wk)) : monthOf(G.wk) + 1) + " " + G.year) + " · " + countryName() + " · " + G.name + Z(" · 1个月≈" + ss + "秒", " · 1 month ≈ " + ss + "s");
  $("hProg").style.width = Math.min(100, Math.max(0, (age - 12) / 27 * 100)).toFixed(1) + "%";
}
function renderSpeed(){
  Array.prototype.forEach.call(document.querySelectorAll(".sp-group .sp"), function(b){ b.classList.toggle("on", Number(b.getAttribute("data-sp")) === speed && !paused); });
  var pb = $("spPause"); pb.classList.toggle("on", paused); pb.textContent = paused ? "▶" : "❚❚";
}
var CROWD = [0, 0.05, 0.15, 0.35, 0.6, 0.85, 1, 1];
function sceneInfo(){
  var sc = G.scene, now = G.year * 52 + G.wk;
  var dark = isDark();
  var acc = "#e8577a";
  var surfN = function(s){ return D.surfName ? D.surfName(s) : D.SURF_ZH[s]; };
  if(G.inj) return { key: "inj" + G.inj.part + dark + TC.lang, info: { surf: "hard", mode: "injury", seed: "inj", accent: acc }, cap: Z("🩹 养伤中 · " + G.inj.part + " · 还需约 " + G.inj.w + " 周", "🩹 Injured · " + TC.injPartName(G.inj.part) + " · about " + G.inj.w + " weeks to go") };
  if(G.over) return { key: "over" + dark + TC.lang, info: { surf: "hard", mode: "rest", seed: "over", accent: acc }, cap: Z("🎬 职业生涯结束", "🎬 Career over") };
  if(sc && now - sc.w < (sc.wks || 1) && now >= sc.w){
    return { key: "m" + sc.w + sc.n + dark + TC.lang, info: { surf: sc.s, mode: "match", crowd: CROWD[sc.tier] || 0.1, seed: sc.n + sc.w, accent: acc, night: sc.tier >= 5 }, cap: "🎾 " + sc.n + " · " + surfN(sc.s) };
  }
  var base = G.phase === "college" ? (G.college ? G.college.school : Z("大学", "College")) : TC.H.baseName(G);
  var coach = G.phase === "college" ? Z("大学教练", "college coach") : TC.nm(D.SPEND.coach.opts[G.spend.coach]);
  var surfNow = G.wk >= 13 && G.wk <= 22 ? "clay" : G.wk >= 23 && G.wk <= 28 ? "grass" : "hard";
  var what = G.wk >= 49 ? Z("休赛期训练", "Off-season training") : G.focus === "rest" ? Z("休养调整", "Recovering") : G.focus === "biz" ? Z("商业活动间隙训练", "Training between sponsor events") : Z("训练中", "Training");
  return { key: "t" + G.year + "_" + Math.floor(G.wk / 4) + surfNow + dark + G.focus + TC.lang, info: { surf: surfNow, mode: G.focus === "rest" ? "rest" : "train", crowd: 0, seed: "t" + G.year + G.wk, accent: acc }, cap: "🏃 " + what + " · " + base + Z(" · 教练：", " · Coach: ") + coach + (monthBig() && G.phase === "pro" ? Z(" · 本月大赛：", " · Big event this month: ") + monthBig() : "") };
}
function renderScene(){
  var s = sceneInfo();
  if(s.key === lastSceneKey) return;
  lastSceneKey = s.key;
  try { TC.drawScene($("scene"), s.info, isDark()); } catch(e){}
  $("sceneCap").textContent = s.cap;
}
var ATTR_COLORS = { srv:"--bar-srv", fh:"--bar-fh", bh:"--bar-bh", net:"--bar-net", vari:"--bar-vari", body:"--bar-body", mnt:"--bar-mnt", pop:"--bar-pop" };
function renderAttrs(){
  var html = "";
  var items = D.ATTRS.map(function(a){ return { k: a.k, zh: TC.nm(a), v: G.p.a[a.k] }; });
  items.push({ k: "pop", zh: Z("人气", "Popularity"), v: G.pop });
  items.forEach(function(it){
    var d = segSnap ? Math.round(it.v) - Math.round(segSnap[it.k]) : 0, ds = "";
    if(d >= 1) ds = '<span class="at-d up">↑' + d + '</span>';
    else if(d <= -1) ds = '<span class="at-d down">↓' + (-d) + '</span>';
    html += '<div class="at"><div class="at-k">' + it.zh + '</div><div class="at-v">' + Math.round(it.v) + ds + '</div><div class="at-bar"><i style="width:' + Math.max(2, Math.min(100, it.v)).toFixed(0) + '%;background:var(' + ATTR_COLORS[it.k] + ')"></i></div></div>';
  });
  var p = G.p;
  var ps = TC.playStyleNow(G), psName = D.playstyleName ? D.playstyleName(ps) : D.PLAYSTYLES[ps];
  html += '<div class="at-ovr"><b>' + esc(psName) + '</b>' + Z(' · 综合 ', ' · Overall ') + Math.round(TC.ovrOf(p.a)) + ' · ' + TC.htText(TC.heightNow(G)) + ' · ' + (p.hand === "L" ? Z("左手", "lefty") : Z("右手", "righty")) + ' · ' + (p.bh === "1" ? Z("单反", "1HBH") : Z("双反", "2HBH")) + (G.dbl && G.drank && G.dblMode !== "double" ? Z(' · 双打 #', ' · doubles #') + G.drank : '') + '</div>';
  var tr = G.phase === "pro" && !G.over && G.dblMode !== "double" && G.best && G.best <= 100 ? TC.topRival(G) : null;
  if(tr) html += '<div class="at-ovr">' + Z("实力对比：你 ", "Overall: you ") + '<b>' + TC.ovrOf(p.a).toFixed(1) + '</b>' + Z(" · 世界第" + (tr.rank === 1 ? "一 " : "二 "), " · No. " + tr.rank + " ") + esc(tr.n) + ' <b>' + tr.ovr.toFixed(1) + '</b></div>';
  if(G.phase === "pro" && !G.over){
    var sn = function(k){ return D.playstyleName(k); }, win = D.STYLE_BEATS[ps] || [], lose = Object.keys(D.STYLE_BEATS).filter(function(k){ return D.STYLE_BEATS[k].indexOf(ps) >= 0; });
    html += '<div class="at-ovr">' + (win.length ? Z("球风克制：", "Strong vs: ") + esc(win.map(sn).join(Z("、", ", "))) + Z(" · 怕：", " · Weak vs: ") + esc(lose.map(sn).join(Z("、", ", "))) : Z("球风全面，没有明显的克星", "All-round game, no bad matchups")) + '</div>';
  }
  if(G.phase === "pro" || G.tt.SLAM){
    var dm = G.dblMode === "double", dl = G.dttL || {}, OM = dm ? G.dmedals || [] : G.medals, gold = OM.filter(function(m){ return m.m === "金牌"; }).length, M = TC.masters(G);
    html += '<div class="bigw" data-hub="honor" role="button">' + [[Z("大满贯", "Slams"), dm ? G.dslams || 0 : G.tt.SLAM], [Z("年终", "Finals"), dm ? dl.FINALS || 0 : G.tt.FINALS], [Z("1000赛", "1000s"), dm ? dl.T1000 || 0 : G.tt.T1000], [Z("奥运", "Olympics"), gold ? "🥇" + (gold > 1 ? "×" + gold : "") : OM.length ? (OM.some(function(m){ return m.m === "银牌"; }) ? "🥈" : "🥉") : 0]].map(function(x){ return '<div' + (x[1] ? ' class="on"' : '') + '><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join("") + '</div>';
    if(!dm && M.n >= 3) html += '<div class="at-ovr">' + Z("1000 赛收集 ", "1000s collected ") + '<b>' + M.n + '/' + M.all.length + '</b>' + (M.n === M.all.length ? " 👑 " + esc(TC.mastersNm(G)) : Z("，集齐就是「", ", win them all for the ") + esc(TC.mastersNm(G)) + Z("」", "")) + '</div>';
  }
  var goal = nextGoal();
  if(goal) html += '<div class="goal">' + Z('🎯 下一个小目标：', '🎯 Next goal: ') + esc(goal) + '</div>';
  $("attrs").innerHTML = html;
}
function renderCond(){
  if(pressing) return;
  var el = $("cond"), html = "";
  if(G && !G.over && G.phase !== "kid"){
    var c = TC.condition(G), it = function(k, v, cls){ html += '<div class="cd"><span>' + k + '</span><b class="' + (cls || "") + '">' + v + '</b></div>'; };
    if(c.inj) it(Z("🩹 伤停", "🩹 Injured"), esc(TC.injPartName(c.inj.part)) + Z("，还剩 " + c.inj.w + " 周", ", " + c.inj.w + " wks left"), "neg");
    else if(c.ban) it(Z("⚖️ 禁赛", "⚖️ Banned"), Z("还剩 " + c.ban.w + " 周", c.ban.w + " wks left"), "neg");
    it(Z("伤病风险", "Injury risk"), Z(["低", "中", "高"], ["low", "medium", "high"])[c.risk], ["pos", "", "neg"][c.risk]);
    if(c.streak >= 5) it(Z("近况", "Form"), Z("🔥 " + c.streak + " 连胜", "🔥 " + c.streak + " in a row"), "pos");
    else if(c.l5) it(Z("近 " + c.l5.length + " 场", "Last " + c.l5.length), c.l5.split("").map(function(x){ return '<i class="' + (x === "1" ? "pos" : "neg") + '">' + (x === "1" ? Z("胜", "W") : Z("负", "L")) + '</i>'; }).join(""));
  }
  if(el._h !== html){ el.innerHTML = html; el._h = html; }
}
var hub = { tab: "honor", k: "s", span: "c", sort: "n", open: null, vs: null };
function pct(a){ var t = a ? a[0] + a[1] : 0; return t ? (a[0] / t * 100).toFixed(t >= 1000 || a[0] === t ? 0 : 1).replace(/\.0$/, "") + "%" : "—"; }
function winBar(a){ var t = a[0] + a[1]; return '<div class="wbar"><i style="width:' + (t ? a[0] / t * 100 : 0).toFixed(1) + '%"></i></div>'; }
function segs(key, opts){ return '<div class="hub-seg">' + opts.map(function(o){ return '<button class="' + (hub[key] === o[0] ? "on" : "") + '" data-hk="' + key + '" data-hv="' + o[0] + '">' + o[1] + '</button>'; }).join("") + '</div>'; }
function cup(label, n, key, extra, can){
  return '<button class="cup' + (n ? " on" : "") + (hub.open === key ? " sel" : "") + '"' + (n || can ? ' data-cup="' + esc(key) + '"' : " disabled") + '><span>' + esc(label) + '</span><em>🏆</em><b>' + n + '</b>' + (extra ? '<small>' + extra + '</small>' : "") + '</button>';
}
var hv = null;
function hubReset(g){ hub.tab = "honor"; hub.k = g && (g.snap ? g.role : TC.mainRole(g)) === "double" ? "d" : "s"; hub.span = "c"; hub.sort = "n"; hub.open = null; hub.vs = null; }
function drawHub(g, tabsEl, bodyEl){
  if(!g.rec) TC.backfillRec(g);
  hv = { g: g, tabs: tabsEl, body: bodyEl };
  if(g.over || g.snap) hub.span = "c";
  var tabs = [["honor", Z("🏆 荣誉", "🏆 Honors")], ["stat", Z("📊 战绩", "📊 Stats")], ["h2h", Z("⚔️ 对手", "⚔️ Rivals")]].map(function(t){ return '<button class="' + (hub.tab === t[0] ? "on" : "") + '" data-hk="tab" data-hv="' + t[0] + '">' + t[1] + '</button>'; }).join("");
  if(tabsEl._h !== tabs){ tabsEl.innerHTML = tabs; tabsEl._h = tabs; }
  var html = hub.tab === "honor" ? hubHonor() : hub.tab === "stat" ? hubStat() : hubH2H();
  if(bodyEl._h !== html){ bodyEl.innerHTML = html; bodyEl._h = html; }
}
function renderHub(){ if(G && $("foldHub").open) drawHub(G, $("hubTabs"), $("hubBody")); }
function renderEndHub(){ if(G && $("foldEndHub").open) drawHub(G, $("endHubTabs"), $("endHubBody")); }
function hubClick(e){
  var t = e.target.closest ? e.target.closest("[data-hk],[data-cup],[data-vs]") : null; if(!t || !hv) return;
  var k = t.getAttribute("data-hk"), c = t.getAttribute("data-cup"), v = t.getAttribute("data-vs");
  if(k){ hub[k] = t.getAttribute("data-hv"); hub.open = null; hub.vs = null; }
  if(c) hub.open = hub.open === c ? null : c;
  if(v) hub.vs = hub.vs === v ? null : v;
  drawHub(hv.g, hv.tabs, hv.body);
}
function hubSnap(g, s){
  var R = g.rec || {}, side = function(r){ return { c: r.c, y: {}, yr: 0, fin: r.fin, ru: r.ru }; }, H2 = g.h2h || {}, names = Object.keys(H2).filter(function(n){ return H2[n].w + H2[n].l >= 2; }), keep = {};
  var t = function(n){ return H2[n].w + H2[n].l; }, rate = function(n){ return H2[n].w / t(n); }, rv = TC.rivals(g);
  var take = function(list, k){ list.slice(0, k).forEach(function(n){ keep[n] = H2[n]; }); }, big = names.filter(function(n){ return t(n) >= 3; });
  take(names.slice().sort(function(a, b){ return t(b) - t(a); }), 14); take(big.slice().sort(function(a, b){ return rate(b) - rate(a) || t(b) - t(a); }), 12); take(big.slice().sort(function(a, b){ return rate(a) - rate(b) || t(b) - t(a); }), 12);
  ["rival", "master", "servant"].forEach(function(k){ if(rv[k]) keep[rv[k].n] = H2[rv[k].n]; });
  return { snap: 1, gender: g.gender, birthAbs: g.birthAbs, year: g.year, role: s.dblMode, rec: { s: side(R.s), d: side(R.d), from: R.from }, slams: g.slams, dslamN: g.dslamN, dttL: g.dttL || {}, tt: { FINALS: g.tt.FINALS, T1000: g.tt.T1000 },
    wins: (g.wins || []).filter(function(w){ return /^(SLAM|FINALS|T1000)$/.test(w.lv); }), medals: g.medals, dmedals: g.dmedals || [], h2h: keep, st: { maxStreak: g.st.maxStreak || 0 },
    eu: s.eulogy, lf: s.lf, c3: G.country, mo: topMoments(momentsOf(s), 8), ach: Object.keys(achievementsOf(s)), mn: s.mastersNm };
}
var KD = function(){ return [["s", Z("单打", "Singles")], ["d", Z("双打", "Doubles")]].concat(hv && hv.g.lf && hv.g.lf.mx ? [["m", Z("混双", "Mixed")]] : []); };
function hubMixed(){
  var G = hv.g, X = G.lf.mx, cnt = [0, 0, 0, 0], by = {}, med = X.m || []; X.w.forEach(function(w){ cnt[w.s]++; by[w.p] = (by[w.p] || 0) + 1; }); med.forEach(function(m){ by[m.p] = (by[m.p] || 0) + 1; });
  var sl = X.w.length, have = cnt.filter(Boolean).length, gold = med.filter(function(m){ return m.m === "金牌"; }).length, ps = Object.keys(by).sort(function(a, b){ return by[b] - by[a]; });
  var html = segs("k", KD()) + '<div class="bigw flat">' + [[Z("大满贯", "Slams"), sl], [Z("奥运金牌", "Olympic gold"), gold], [Z("胜负", "W–L"), X.W + X.l ? X.W + "–" + X.l : "—"]].map(function(x, i){ return '<div' + (i < 2 && x[1] ? ' class="on"' : "") + '><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join("") + '</div>';
  html += head(Z("大满贯", "Grand Slams"), have + "/4 " + Z("全满贯", "Career Slam"), have === 4);
  html += '<div class="cups four">' + cnt.map(function(n, i){ var b = X.b ? X.b[i] : -1; return cup(slamN(i), n, "MX" + i, n ? "" : b === 4 ? Z("亚军", "Runner-up") : b === 3 ? Z("四强", "Semifinal") : b === 2 ? Z("八强", "Quarterfinal") : ""); }).join("") + '</div>';
  var row = function(l, r, s){ return '<div class="kv"><span>' + l + '</span><b>' + Z("搭档 ", "with ") + esc(r) + (s ? '<small>' + esc(s) + '</small>' : "") + '</b></div>'; };
  if(hub.open && /^MX\d$/.test(hub.open)){ var k = +hub.open.slice(2); html += '<div class="cup-list"><b>' + esc(slamN(k)) + '</b>' + X.w.filter(function(w){ return w.s === k; }).map(function(w){ return row(w.y + " · " + Z(w.a + " 岁", "age " + w.a), w.p, w.r); }).join("") + '</div>'; }
  html += head(Z("奥运会", "Olympics"), "", false) + (med.length ? med.map(function(m){ return row(({ "金牌": "🥇 ", "银牌": "🥈 ", "铜牌": "🥉 " }[m.m] || "") + TC.olyTag(m.y), m.p); }).join("") : '<p class="tip">' + Z("还没有奥运混双奖牌。", "No Olympic mixed doubles medals yet.") + '</p>');
  if(ps.length) html += head(Z("一起拿过冠军或奖牌的搭档", "Partners you won with"), "", false) + ps.slice(0, 6).map(function(p){ return '<div class="kv"><span>' + esc(p) + '</span><b>' + Z(by[p] + " 次", "×" + by[p]) + '</b></div>'; }).join("");
  if(!(X.W + X.l)) html += '<p class="tip">' + (G.over || G.snap ? Z("这一局没有打过混双。", "No mixed doubles in this career.") : Z("进过世界前十，或拿过双打大满贯，而且也打双打的时候，大满贯期间会一起打混双。", "Once you have been in the top 10 or won a doubles Slam, and you also play doubles, you will play mixed at the Slams.")) + '</p>';
  return html;
}
function hubHonor(){
  var G = hv.g; if(hub.k === "m") return G.lf && G.lf.mx ? hubMixed() : (hub.k = "s", hubHonor());
  var d = hub.k === "d", dl = G.dttL || {}, cnt = [0, 0, 0, 0], M = TC.masters(G, d), med = (d ? G.dmedals : G.medals) || [], R = G.rec[hub.k];
  if(d) cnt = (G.dslamN || cnt).slice(); else G.slams.forEach(function(s){ cnt[s.slam]++; });
  var sl = cnt.reduce(function(a, b){ return a + b; }, 0), have = cnt.filter(Boolean).length, gold = med.filter(function(m){ return m.m === "金牌"; }).length;
  var T1 = d ? dl.T1000 || 0 : G.tt.T1000, known = Object.keys(M.won).reduce(function(a, k){ return a + M.won[k]; }, 0);
  var html = segs("k", KD()) + '<div class="bigw flat">' + [[Z("大满贯", "Slams"), sl], [Z("年终", "Finals"), d ? dl.FINALS || 0 : G.tt.FINALS], [Z("奥运金牌", "Olympic gold"), gold], [Z("1000赛", "1000s"), T1]].map(function(x){ return '<div' + (x[1] && x[1] !== "—" ? ' class="on"' : "") + '><b>' + x[1] + '</b><span>' + x[0] + '</span></div>'; }).join("") + '</div>';
  var dbl2 = Math.min.apply(null, cnt);
  html += head(Z("大满贯", "Grand Slams"), have + "/4 " + (dbl2 >= 2 ? Z(dbl2 + " 圈全满贯", "Career Slam ×" + dbl2) : Z("全满贯", "Career Slam")), have === 4);
  html += '<div class="cups four">' + cnt.map(function(n, i){ var f = R.fin[i][1]; return cup(slamN(i), n, "SLAM" + i, f ? Z("亚军 " + f, f + " RU") : "", f); }).join("") + '</div>' + cupList("SLAM");
  if(!d){ var gs = have + (gold ? 1 : 0); html += '<p class="tip">' + Z("🥇 金满贯进度 " + gs + "/5：四大满贯 + 奥运金牌", "🥇 Golden Slam " + gs + "/5: all four Slams + Olympic gold") + (gs === 5 ? " ✓" : "") + '</p>'; }
  html += head(Z("1000 赛", "1000-level events"), M.n + "/" + M.all.length + " " + esc(d ? "" : TC.mastersNm(G)), M.n === M.all.length);
  html += '<div class="cups three">' + M.all.map(function(n){ return cup(TC.isEn() ? M.en[n] : n, M.won[n] || 0, "T1000" + n); }).join("") + '</div>' + cupList("T1000");
  if(T1 > known) html += '<p class="tip">' + Z("另有 " + (T1 - known) + " 个 1000 赛双打冠军是更新前拿的，当时没有记下是哪一站。", (T1 - known) + " earlier doubles 1000 title(s) were won before this version started recording the event.") + '</p>';
  html += head(Z("年终总决赛与奥运", "Year-End Finals & Olympics"), "", false);
  var mc = ["金牌", "银牌", "铜牌"].map(function(k){ return med.filter(function(m){ return m.m === k; }).length; });
  html += '<div class="cups two">' + cup(Z("年终", "Finals"), d ? dl.FINALS || 0 : G.tt.FINALS, "FINALS") + cup(Z("奥运", "Olympics"), med.length, "OLY").replace(/<em>.*<\/b>/, '<div class="mds">' + mc.map(function(n, i){ return '<div class="' + (n ? "" : "no") + '"><em>' + ["🥇", "🥈", "🥉"][i] + '</em><b>' + n + '</b></div>'; }).join("") + '</div>') + '</div>' + cupList("FINALS") + cupList("OLY");
  var lf = G.lf; if(!lf) return html;
  var kvs = function(y, t){ return '<div class="kv"><span>' + y + '</span><b>' + esc(t) + '</b></div>'; };
  if(!d){
    if(lf.tm.t.length || lf.tm.w + lf.tm.l) html += head(Z("团体赛", "Team events"), wl(lf.tm.w, lf.tm.l), false) + TC.life.byYear(lf.tm.t, TC.life.teamName).map(function(t){ return kvs("🏆 " + t[0], t[1]); }).join("");
    if(lf.aw.length) html += head(Z("年度奖项", "Season awards"), String(lf.aw.length), false) + TC.life.byYear(lf.aw, TC.life.awardName).map(function(t){ return kvs("🎖 " + t[0], t[1]); }).join("");
    if(lf.ex.c[0] + lf.ex.s[0]) html += '<p class="tip">' + Z("表演赛：洲际对抗 " + lf.ex.c[0] + " 次（赢 " + lf.ex.c[1] + "），六人巨星赛 " + lf.ex.s[0] + " 次（夺冠 " + lf.ex.s[1] + "）。不计入正式冠军。", "Exhibitions: Intercontinental Clash ×" + lf.ex.c[0] + " (won " + lf.ex.c[1] + "), Six-Star Showdown ×" + lf.ex.s[0] + " (won " + lf.ex.s[1] + "). Not counted as titles.") + '</p>';
  }
  return html;
}
function head(t, tag, done){ return '<div class="hub-h"><b>' + t + '</b>' + (tag ? '<span class="' + (done ? "ok" : "") + '">' + tag + '</span>' : "") + '</div>'; }
function cupList(group){
  var G = hv.g, k = hub.open; if(!k || k.indexOf(group) !== 0) return "";
  var key = k.slice(group.length), d = hub.k === "d", list;
  if(group === "OLY") list = ((d ? G.dmedals : G.medals) || []).map(function(m){ return { y: m.y, a: m.a, o: m.o, p: m.p, s: m.s, m: m.m }; });
  else list = (G.wins || []).filter(function(w){ return !w.d === !d && w.lv === group && (group === "FINALS" || (group === "SLAM" ? w.n === D.SLAM_ZH[+key] : w.n === key)); });
  if(group === "SLAM" && !d) G.slams.forEach(function(s){ if(s.slam === +key && !list.some(function(w){ return w.y === s.y; })) list.push({ y: s.y }); });
  var R = G.rec && G.rec[d ? "d" : "s"], ru = group === "SLAM" && R ? (R.ru || []).filter(function(x){ return x.s === +key; }) : [], miss = group === "SLAM" && R ? R.fin[+key][1] - ru.length : 0;
  ru.forEach(function(x){ list.push({ y: x.y, a: x.a, o: x.o, p: x.p, s: x.r, ru: 1 }); });
  list.sort(function(a, b){ return a.y - b.y; });
  var nm = group === "SLAM" ? slamN(+key) : group === "T1000" ? (TC.isEn() ? TC.masters(G).en[key] || key : key) : group === "OLY" ? Z("奥运奖牌", "Olympic medals") : Z("年终总决赛", "Year-End Finals");
  var by = Math.floor(G.birthAbs / 52);
  return '<div class="cup-list"><b>' + esc(nm) + '</b>' + (list.length ? list.map(function(w){
    var age = w.a || (w.y - by), det = d ? (w.p ? Z("搭档 ", "with ") + esc(w.p) : "") : w.o ? Z(group === "OLY" && w.m !== "金牌" ? "最后一场 " : w.ru ? "决赛负 " : "决赛胜 ", w.ru ? "lost to " : group === "OLY" && w.m !== "金牌" ? "last match vs " : "beat ") + esc(w.o) : "";
    return '<div class="kv"><span>' + (group === "OLY" ? ({ "金牌": "🥇 ", "银牌": "🥈 ", "铜牌": "🥉 " }[w.m] || "") + TC.olyTag(w.y) : (group === "SLAM" ? (w.ru ? "🥈 " : "🏆 ") : "") + w.y) + " · " + Z(age + " 岁", "age " + age) + '</span><b>' + (det || w.s ? det + (w.s ? '<small>' + esc(w.s) + '</small>' : "") : '<span class="muted">' + Z("更新前夺冠，没有比分记录", "won before scores were recorded") + '</span>') + '</b></div>';
  }).join("") : miss > 0 ? "" : '<p class="tip">' + Z("更新前夺冠，没有详细记录。", "Won before details were recorded.") + '</p>') +
    (miss > 0 ? '<p class="tip">' + Z((ru.length ? "另有 " : "") + miss + " 次亚军是更新前打的，没有详细记录。", miss + (miss > 1 ? " runner-up finishes were" : " runner-up finish was") + " before details were recorded.") + '</p>' : "") + '</div>';
}
function hubStat(){
  var G = hv.g;
  if(hub.k === "m"){ if(!G.lf || !G.lf.mx) hub.k = "d"; else { var mw = G.lf.mx, mt = mw.W + mw.l; return segs("k", KD()) + '<table class="wtab"><tr><th>' + Z("比赛类型", "Event") + '</th><th>' + Z("胜负", "W–L") + '</th><th>' + Z("胜率", "Win %") + '</th></tr><tr><td>' + Z("大满贯和奥运混双", "Slam and Olympic mixed") + '</td><td>' + (mt ? mw.W + "–" + mw.l : "—") + '</td><td>' + pct([mw.W, mw.l]) + '</td></tr></table>'; } }
  var R = G.rec[hub.k], from = G.rec.from, cur = hub.span === "y" ? (R.yr === G.year ? R.y : {}) : R.c, all = cur.all || [0, 0], t = all[0] + all[1], p = t ? all[0] / t : 0, L = 2 * Math.PI * 30;
  var html = '<div class="hub-two">' + segs("k", KD()) + (G.over || G.snap ? "" : segs("span", [["c", Z("生涯", "Career")], ["y", Z("本赛季", "Season")]])) + '</div>';
  html += '<div class="ring"><div><span>' + Z("巡回赛正赛胜率", "Tour-level win rate") + '</span><b>' + pct(all) + '</b><small>' + wl(all[0], all[1]) + '</small></div>' +
    '<svg viewBox="0 0 80 80" width="84" height="84"><circle cx="40" cy="40" r="30" fill="none" stroke="var(--line)" stroke-width="9"/><circle cx="40" cy="40" r="30" fill="none" stroke="var(--good)" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (p * L).toFixed(1) + ' ' + L.toFixed(1) + '" transform="rotate(-90 40 40)"' + (p ? "" : ' opacity="0"') + '/><text x="40" y="45" text-anchor="middle" font-size="15" font-weight="700" fill="var(--text)">' + (t ? Math.round(p * 100) + "%" : "—") + '</text></svg></div>';
  var row = function(n, a){ a = a || [0, 0]; var z = a[0] + a[1], w = z ? a[0] / z : 0; return '<tr><td>' + n + '</td><td>' + (z ? a[0] + "–" + a[1] : "—") + '</td><td class="' + (!z ? "muted" : w >= .6 ? "pos" : w < .5 ? "neg" : "") + '">' + pct(a) + '</td></tr>'; };
  var sf = function(s){ return D.surfName ? D.surfName(s) : D.SURF_ZH[s]; }, tb = function(h, rows){ return '<table class="wtab"><tr><th>' + h + '</th><th>' + Z("胜负", "W–L") + '</th><th>' + Z("胜率", "Win %") + '</th></tr>' + rows + '</table>'; };
  html += tb(Z("比赛类型", "Event"), row(Z("大满贯", "Grand Slams"), cur.SLAM) + row(Z("1000 赛", "1000s"), cur.T1000) + row(Z("年终总决赛", "Year-End Finals"), cur.FINALS) + row(Z("奥运会", "Olympics"), cur.OLY) + (hub.k === "s" ? row(Z("对阵前十", "vs Top 10"), cur.top) : hub.span !== "y" && G.lf && G.lf.mx.W + G.lf.mx.l ? row(Z("混双（大满贯）", "Mixed (Slams)"), [G.lf.mx.W, G.lf.mx.l]) : "") + row(Z("所有决赛", "All finals"), cur.fin));
  html += tb(Z("场地", "Surface"), ["hard", "clay", "grass", "indoor"].map(function(s){ return row(sf(s), cur["s_" + s]); }).join(""));
  var F = R.fin, fw = F.reduce(function(a, x){ return a + x[0]; }, 0), fl = F.reduce(function(a, x){ return a + x[1]; }, 0);
  html += head(Z("大满贯决赛", "Grand Slam finals"), "", false) + '<div class="bigw flat"><div><b>' + (fw + fl) + '</b><span>' + Z("决赛次数", "Finals") + '</span></div><div' + (fw ? ' class="on"' : "") + '><b>' + fw + '</b><span>' + Z("冠军", "Won") + '</span></div><div><b>' + pct([fw, fl]) + '</b><span>' + Z("决赛胜率", "Win rate") + '</span></div></div>';
  html += F.map(function(x, i){ return '<div class="finr"><span>' + esc(slamN(i)) + '</span>' + (x[0] + x[1] ? winBar(x) : '<div class="wbar none"></div>') + '<b>' + (x[0] + x[1] ? x[0] + "–" + x[1] : "—") + '</b><em>' + pct(x) + '</em></div>'; }).join("");
  if(hub.k === "s") html += '<p class="tip">' + (G.over || G.snap) ? Z("🔥 最长 " + (G.st.maxStreak || 0) + " 连胜", "🔥 Longest streak " + (G.st.maxStreak || 0)) : Z("🔥 当前 " + (G.wStreak || 0) + " 连胜 · 最长 " + (G.st.maxStreak || 0) + " 连胜", "🔥 Current streak " + (G.wStreak || 0) + " · longest " + (G.st.maxStreak || 0)) + '</p>';
  if(from) html += '<p class="tip">' + Z("这份旧存档从 " + from + " 年起记录分项战绩和亚军次数；总胜负和大满贯冠军已经补齐。", "For this older save, detailed splits and runner-up finishes are recorded from " + from + "; overall record and Slam titles are complete.") + '</p>';
  return html;
}
var RIVAL_ROLES = [["rival", function(){ return Z("宿敌", "Rival"); }, function(){ return Z("交手最多、比分最胶着", "most meetings, closest record"); }],
  ["master", function(){ return Z("苦主", "Nemesis"); }, function(){ return Z("赢你最多的人", "beat you the most"); }],
  ["servant", function(){ return Z("仆人", "Favorite victim"); }, function(){ return Z("你赢最多的人", "you beat the most"); }]];
function rivalBox(rv){
  var rows = RIVAL_ROLES.filter(function(x){ return rv[x[0]]; });
  return rows.length ? '<div class="rv3">' + rows.map(function(x){ var r = rv[x[0]]; return '<div><span>' + x[1]() + '</span><b>' + esc(r.n) + '</b><small>' + r.w + "–" + r.l + " · " + x[2]() + '</small></div>'; }).join("") + '</div>' : "";
}
function hubH2H(){
  var G = hv.g;
  var h = G.h2h || {}, list = Object.keys(h).map(function(n){ var r = h[n]; return { n: n, r: r, t: r.w + r.l }; }).filter(function(x){ return x.t >= 2 || x.r.x; });
  if(!list.length) return '<p class="tip">' + Z("还没有职业交手记录。", "No pro head-to-heads yet.") + '</p>';
  var rate = function(x){ return x.r.w / x.t; }, srt = { n: function(a, b){ return b.t - a.t || b.r.w - a.r.w; }, hi: function(a, b){ return rate(b) - rate(a) || b.t - a.t; }, lo: function(a, b){ return rate(a) - rate(b) || b.t - a.t; } };
  var pool = hub.sort === "n" ? list : list.filter(function(x){ return x.t >= 3; });
  pool.sort(srt[hub.sort]);
  var rv = TC.rivals(G), tag = {}, addTag = function(n, t){ tag[n] = (tag[n] ? tag[n] + " · " : "") + t; };
  RIVAL_ROLES.forEach(function(x){ if(rv[x[0]]) addTag(rv[x[0]].n, x[1]()); });
  var html = rivalBox(rv) + segs("sort", [["n", Z("交手最多", "Most played")], ["hi", Z("胜率最高", "Best")], ["lo", Z("胜率最低", "Worst")]]);
  html += pool.slice(0, 12).map(function(x){
    var r = x.r, on = hub.vs === x.n, ix = G._nameIdx && !G.over ? G._nameIdx[x.n] : undefined, rk = ix === undefined ? null : G._rankOf[ix];
    var s = '<button class="vs' + (on ? " on" : "") + '" data-vs="' + esc(x.n) + '"><div class="vs-t"><span>' + (D.flag(r.c) ? D.flag(r.c) + " " : "") + '<b>' + esc(x.n) + '</b>' + (tag[x.n] ? '<em>' + tag[x.n] + '</em>' : "") + '</span><strong class="' + (r.w > r.l ? "pos" : r.w < r.l ? "neg" : "") + '">' + r.w + "–" + r.l + '</strong></div><small>' + esc(TC.cName(r.c)) + Z(" · 交手 " + x.t + " 次", " · " + x.t + " meetings") + (rk ? Z(" · 现在 #" + rk, " · now #" + rk) : "") + '</small>' + winBar([r.w, r.l]) + '</button>';
    if(on){
      var kv = function(k, a){ return a ? '<div class="kv"><span>' + k + '</span><b>' + a[0] + "–" + a[1] + '</b></div>' : ""; }, u = r.u || {}, sn = function(z){ return D.surfName ? D.surfName(z) : D.SURF_ZH[z]; };
      s += '<div class="vs-d">' + ["hard", "clay", "grass", "indoor"].map(function(z){ return kv(sn(z), u[z]); }).join("") + kv(Z("大满贯", "Grand Slams"), r.s) + kv(Z("大满贯决赛", "Slam finals"), r.f) +
        (r.x ? '<div class="kv"><span>' + Z("最近一次", "Last meeting") + '</span><b>' + r.x.y + " " + esc(r.x.n) + (r.x.k ? " " + TC.roundZh(r.x.k, 0) : "") + " " + (r.x.w ? Z("胜", "W") : Z("负", "L")) + '<small>' + esc(r.x.s) + '</small></b></div>' : '<p class="tip">' + Z("更新前的交手只记了胜负。", "Older meetings only have the overall record.") + '</p>') + '</div>';
    }
    return s;
  }).join("");
  if(!pool.length) html += '<p class="tip">' + Z("交手 3 次以上才会出现在这里。", "Opponents appear here after 3 meetings.") + '</p>';
  return html;
}
function nextGoal(){
  if(!G || G.over) return "";
  var ph = G.phase, tt = G.tt, dbl = G.dblMode === "double";
  var now = function(x){ return x ? Z("（现在 #" + x + "）", " (now #" + x + ")") : ""; };
  if(ph === "kid") return tt.NAT ? Z("进入 ITF 青少年巡回赛", "Reach the ITF junior tour") : TC.rt(G, Z("拿下一个全国青少年赛冠军", "Win a national junior title"));
  if(ph === "junior"){
    if(!G.jbest || G.jbest > 100) return Z("青少年排名进入前 100", "Junior top 100") + now(G.jrank);
    if(G.jbest > 10) return Z("青少年排名进入前 10", "Junior top 10") + now(G.jrank || G.jbest);
    return tt.JSLAM ? Z("拿到职业排名", "Earn a pro ranking") : Z("拿下一个青少年大满贯", "Win a Junior Grand Slam");
  }
  if(ph === "college") return tt.NCAA ? Z("毕业后冲击职业巡回赛", "Take on the pro tour after college") : Z("拿下 NCAA 全美大学冠军", "Win the NCAA singles title");
  var r = dbl ? G.drank : G.rank, best = dbl ? G.dbest : G.best;
  var marks = [1000, 500, 300, 200, 100, 50, 20, 10, 5, 1];
  if(dbl){
    if(!best || best > 10){ for(var j = 0; j < marks.length; j++){ if(!best || best > marks[j]){ return Z("双打排名进入前 ", "Doubles top ") + marks[j] + now(r); } } }
    if(!G.dslams) return Z("拿下第一个双打大满贯", "Win your first doubles Slam");
    return best > 1 ? Z("登上双打世界第一", "Become doubles No. 1") : Z("再拿一个双打大满贯（已有 " + G.dslams + " 个）", "Another doubles Slam (" + G.dslams + " so far)");
  }
  var titles = tt.SLAM + tt.FINALS + tt.T1000 + tt.T500 + tt.T250;
  if(!best || best > 100){
    var tg = [1000, 500, 300, 200, 100].filter(function(m){ return (!best || best > m) && (!r || r > m); })[0] || 100;
    return Z("世界排名进入前 ", "World top ") + tg + now(r);
  }
  if(!titles) return Z("拿下第一个巡回赛冠军", "Win your first tour title");
  if(best > 10) return Z("世界排名进入前 10", "World top 10") + now(r || "—");
  if(!tt.SLAM) return Z("拿下第一座大满贯", "Win your first Grand Slam");
  if(best > 1) return Z("登上世界第一（最高 #" + best + "）", "Reach world No. 1 (best #" + best + ")");
  var all = {}; G.slams.forEach(function(s){ all[s.slam] = 1; });
  var miss = 4 - Object.keys(all).length;
  if(miss > 0) return Z("集齐四大满贯（还差 " + miss + " 个）", "Complete the career Grand Slam (" + miss + " to go)");
  if(tt.SLAM < 10) return Z("成为「十冠王」（已有 " + tt.SLAM + " 座大满贯）", "Reach 10 Slams (" + tt.SLAM + " so far)");
  return Z("再添一座大满贯（已有 " + tt.SLAM + " 座）", "One more Slam (" + tt.SLAM + " so far)");
}
function renderRows(){
  renderCond();
  var fates = TC.cohortFates(G);
  var t = Z("同届：", "Your cohort: ") + fates.map(function(f){ return f.n + (f.cur ? " #" + f.cur : ""); }).join(" · ");
  $("rowCohort").innerHTML = "<span>" + esc(t) + "</span><b>›</b>";
  var age = TC.ageOf(G);
  if(G.over) $("rowAlive").textContent = "";
  else {
    var n = TC.cohortAlive(age);
    $("rowAlive").textContent = Z("和你同年起步的 1000 名少年中，" + (n >= 1 ? "还有 " + Math.round(n) + " 人" : "只剩不到 1 人") + "在打球" + (n < 1 ? "——你是其中之一" : ""),
      "Of the 1,000 kids who started with you, " + (n >= 1 ? Math.round(n) + " are" : "fewer than 1 is") + " still playing" + (n < 1 ? " — and you're one of them" : "") + ".");
  }
}
function keepTogether(h){ return h.replace(/(?:大满贯|总决赛|\d+ 赛) \d+(?! 强)|\(?\d+[-–]\d+\)?(?:\(\d+\))?|\+\$[\d.,]+[MK]?|\+\d+ (?:分|pts)/g, function(x){ return '<span class="nw">' + x + '</span>'; }); }
function logEl(e, isNew){
  var d = document.createElement("div");
  d.className = "le " + e.k + (e.hl ? " hl" : "") + "" + (isNew ? " new" : "");
  d.setAttribute("data-id", e.id);
  d.innerHTML = '<div class="le-a">' + e.a + Z('岁', '') + '</div><div class="le-t">' + keepTogether(esc(e.t)) + '</div>';
  return d;
}
var logTimer = 0, LOG_IDLE = 60000;
function logBusy(){ var b = $("logList"), r; if(logTimer && !b.classList.contains("collapsed")){ r = b.getBoundingClientRect(); if(r.bottom < 80 || r.top > window.innerHeight) return; clearTimeout(logTimer); logTimer = setTimeout(autoFold, LOG_IDLE); } }
function autoFold(){
  var b = $("logList"), r = b.getBoundingClientRect(), nx = $("logToggle").parentNode, y0 = nx.getBoundingClientRect().bottom, root = document.documentElement; if(b.classList.contains("collapsed")) return;
  root.style.overflowAnchor = "none";
  foldLog(true);
  setTimeout(function(){ root.style.overflowAnchor = ""; }, 300);
  if(r.bottom < 80) window.scrollBy(0, nx.getBoundingClientRect().bottom - y0);
  else if(r.top < 0) $("logTop").scrollIntoView({ block: "center" });
}
function foldLog(c){
  $("logList").classList.toggle("collapsed", c);
  $("logTop").textContent = c ? Z("展开更早", "Show earlier") : Z("收起", "Collapse");
  clearTimeout(logTimer); if(!c) logTimer = setTimeout(autoFold, LOG_IDLE);
  $("logToggle").textContent = c ? Z("展开更早的经历", "Show earlier entries") : Z("收起更早的经历", "Hide earlier entries");
}
function addLogs(list){
  if(!list || !list.length) return;
  var box = $("logList"), frag = document.createDocumentFragment();
  for(var i = list.length - 1; i >= 0; i--) frag.appendChild(logEl(list[i], list.length < 6));
  box.insertBefore(frag, box.firstChild);
  while(box.children.length > 160) box.removeChild(box.lastChild);
}
function renderFocus(){
  var keys = ["rank","bal","tech","rest","biz"];
  if(G.phase === "college") keys.push("study");
  if((G.phase === "pro" && TC.ageOf(G) >= 30) || G.focus === "big") keys.push("big");
  if(TC.fillList(G).length || G.focus === "fill") keys.push("fill");
  var fc = $("focusChips");
  var html = keys.map(function(k){ return '<button class="chip' + (G.focus === k ? " on" : "") + '" data-f="' + k + '">' + esc(TC.nm(D.FOCUS[k])) + '</button>'; }).join("");
  if(fc._h !== html){ fc.innerHTML = html; fc._h = html; }
  $("focusTip").textContent = TC.nm(D.FOCUS[G.focus], "tip") + (G.focus === "fill" ? Z("（还差：", " (Missing: ") + TC.fillList(G).map(function(n){ return D.cityName(n); }).join(Z("、", ", ")) + Z("）", ")") : "");
  $("segName").textContent = G.year + " · " + TC.nm(D.SEGMENTS[TC.segOf(G.wk)]);
  var tc = $("trainChips");
  var th = D.ATTRS.map(function(a){ return '<button class="chip' + (G.train.indexOf(a.k) >= 0 ? " on" : "") + '" data-t="' + a.k + '">' + esc(TC.nm(a)) + '</button>'; }).join("");
  if(tc._h !== th){ tc.innerHTML = th; tc._h = th; }
  var oc = $("offChips"), op = G.offPlan || "fit";
  var oh = D.OFFPLAN.map(function(o){ return '<button class="chip' + (op === o.k ? " on" : "") + '" data-o="' + o.k + '">' + esc(TC.nm(o)) + '</button>'; }).join("");
  if(oc._h !== oh){ oc.innerHTML = oh; oc._h = oh; }
  $("offTip").textContent = TC.nm(D.OFFPLAN.filter(function(o){ return o.k === op; })[0], "tip");
  var mc = $("modeChips"), md = G.dblMode || (G.dbl ? "both" : "single");
  var hasS = md !== "double", hasD = md !== "single";
  var mh = '<button class="chip' + (hasS ? " on" : "") + '" data-m="S">' + (hasS ? "✓ " : "") + Z('单打', 'Singles') + '</button><button class="chip' + (hasD ? " on" : "") + '" data-m="D">' + (hasD ? "✓ " : "") + Z('双打', 'Doubles') + '</button>';
  var pro = TC.life && G.phase === "pro", tOn = pro && TC.life.plays(G, "team"), xOn = pro && TC.life.plays(G, "ex"), oOn = G.flags.olyYes && !G.flags.olyOff;
  if(pro) mh += '<button class="chip' + (tOn ? " on" : "") + '" data-m="T">' + (tOn ? "✓ " : "") + Z('团体赛', 'Team events') + '</button>' + (hasS ? '<button class="chip' + (xOn ? " on" : "") + '" data-m="X">' + (xOn ? "✓ " : "") + Z('表演赛', 'Exhibitions') + '</button>' : "") + (oOn || G.flags.olyOff ? '<button class="chip' + (oOn ? " on" : "") + '" data-m="O">' + (oOn ? "✓ " : "") + Z('奥运会', 'Olympics') + '</button>' : "");
  if(mc._h !== mh){ mc.innerHTML = mh; mc._h = mh; }
  var mode = MODES.filter(function(m){ return m[0] === md; })[0];
  $("modeTip").textContent = Z(mode[2] + "（两个都选就是单双兼打）", mode[3] + " (pick both to play singles and doubles)") + (pro ? Z("。团体赛和表演赛够资格时才会参加，不想打就点掉。", ". Team events and exhibitions only happen when you qualify; tap to skip them.") : "");
  var acts = "";
  if(TC.canEarly(G)) acts += '<button class="btn" data-act="turnPro">' + Z('提前转职业…', 'Turn pro early…') + '</button>';
  if(G.phase === "college") acts += '<button class="btn" data-act="leaveCollege">' + Z('提前离开大学、转职业…', 'Leave college and turn pro…') + '</button>';
  if(G.phase === "pro" && TC.ageOf(G) >= 30 && !G.over) acts += '<button class="btn danger" data-act="retire">' + Z('宣布退役…', 'Retire…') + '</button>';
  var fa = $("focusActions"); if(fa._h !== acts){ fa.innerHTML = acts; fa._h = acts; }
}
var MODES = [
  ["single", "只打单打", "专心单打，冲单打排名和大满贯", "Singles only: chase the singles ranking and the Slams"],
  ["both", "单双兼打", "多拿一些双打奖金，网前和多样性涨得更快，伤病略增", "Extra doubles prize money and faster net/variety growth, slightly more injuries"],
  ["double", "只打双打", "按双打排名参赛；身体消耗小得多，职业生涯可以打到 40 多岁", "Enter by doubles ranking; much easier on the body, careers can run into your 40s"]
];
function renderMoney(){
  var S = D.SPEND, s = G.spend, inc = TC.monthlyIncome(G), cost = TC.monthlyCost(G);
  var html = '<div class="money-top"><div><span>' + Z('余额', 'Balance') + '</span><b class="' + (G.money < 0 ? "neg" : "") + '">' + fmt(G.money) + '</b></div><div><span>' + Z('月收入', 'Income / mo') + '</span><b class="pos">' + fmt(inc) + '</b></div><div><span>' + Z('月支出', 'Costs / mo') + '</span><b>' + fmt(cost) + '</b></div></div>';
  var srcs = [];
  var age = TC.ageOf(G);
  if(age < 25) srcs.push(Z("家里每月 ", "family ") + fmt(age < 22 ? D.FAMILY[G.fam].month : D.FAMILY[G.fam].month * 0.5) + Z("", "/mo"));
  if(G.sponsor) srcs.push(Z("赞助 ", "sponsors ") + fmt(G.sponsor) + Z("/年", "/yr"));
  if(G.fedM) srcs.push(Z("协会补贴 ", "federation ") + fmt(G.fedM) + Z("/月", "/mo"));
  html += '<p class="tip">' + (srcs.length ? Z("收入：", "Income: ") + srcs.join(" · ") : Z("暂时没有固定收入", "No regular income yet")) + Z('。比赛奖金和差旅另计。', '. Prize money and travel are on top.') + (G.phase === "college" ? Z("大学期间教练、体能、理疗、基地费用由奖学金覆盖。", " In college, coaching, fitness, physio and facilities are covered by the scholarship.") : "") + '</p>';
  html += '<div class="sub-h">' + Z('长期预算（教练等按月扣；装备、心理按年扣，年中开启或升档补差价）', 'Ongoing budget (coach etc. monthly; gear and psych yearly — upgrades mid-year pay the difference)') + '</div>';
  ["coach","fit","physio","base","equip","psych","media","elite"].forEach(function(k){
    var cat = k === "base" ? TC.H.baseCat(G) : S[k]; if(s[k] === undefined) s[k] = 0;
    var cur = cat.opts[s[k]] || cat.opts[0], free = k === "base" && G.baseFree && s.base > 0;
    var per = cat.yearly ? Z("/年", "/yr") : Z("/月", "/mo");
    var curTxt = (k === "base" ? TC.H.baseName(G) : TC.nm(cur)) + (free ? Z(" · 免费（" + (G.flags.baseDone ? "世界前 150" : "入选/奖学金") + "）", " · free (" + (G.flags.baseDone ? "world top 150" : "selected / scholarship") + ")") : cur.cost ? " · " + fmt(cur.cost) + per : "") + (k === "coach" && TC.life && TC.life.coachName(G) ? " · " + TC.life.coachName(G) : "");
    var tip = TC.rt(G, TC.nm(cat, "tip")), cl = k === "coach" && TC.life ? TC.life.coachLine(G) : "";
    html += '<div class="m-row"><div class="m-k">' + esc(TC.nm(cat)) + '<small>' + esc(curTxt) + (cl ? '<br>' + esc(cl) : '') + (tip ? '<br>' + esc(tip) : '') + '</small></div></div><div class="chips m-opts-row">' +
      cat.opts.map(function(o, i){ return o.own && !TC.life.owns(G, "center") ? "" : '<button class="chip' + (s[k] === i ? " on" : "") + '" data-sk="' + k + '" data-si="' + i + '"' + (k === "coach" && i === 3 && s[k] !== 3 && TC.life && TC.life.coachWait(G) ? " disabled" : "") + '>' + esc(TC.rt(G, TC.nm(o))) + (o.cost ? " $" + (o.cost >= 1000 ? o.cost / 1000 + "k" : o.cost) + (cat.yearly ? Z("/年", "/yr") : "") : "") + '</button>'; }).join("") + '</div>';
  });
  var ooChip = function(o){
    var left = TC.ooLeft(G, o);
    return '<button class="chip" data-oo="' + o.k + '"' + (left ? "" : " disabled") + '>' + esc(TC.nm(o)) + (o.cost ? ' ' + fmt(o.cost) : '') + (left ? "" : " ✓") + '</button>';
  };
  html += '<div class="sub-h">' + Z('限定项目', 'Limited projects') + ' <span class="muted small">' + Z('（每年各一次，1 月重置）', '(once a year each, resets in January)') + '</span></div><div class="chips oneoff">' + D.ONEOFF.filter(function(o){ return !o.grp; }).map(ooChip).join("") + '</div><p class="tip" id="ooTip">' + Z('点一下马上办理。', 'One tap and it is done.') + D.ONEOFF.filter(function(o){ return !o.grp; }).map(function(o){ return '<br>' + esc(TC.nm(o) + Z('：', ': ') + TC.nm(o, 'tip').replace(/（每年一次）|\s*\(once a year\)/, '')); }).join('') + '<br>' + Z('年收入超过 $100,000 的部分每年按 35% 缴税。', 'Yearly income above $100,000 is taxed at 35%.') + '</p>';
  if(G.money > 200000 || (G.lux && G.lux.length) || G.flags.charity || G.flags.academy){
    html += '<div class="sub-h">' + Z('场外生活', 'Life off court') + ' <span class="muted small">' + Z('（球场之外，也要好好生活）', '(there is life beyond the court)') + '</span></div><div class="chips oneoff">' +
      D.ONEOFF.filter(function(o){ return o.grp === "give"; }).map(ooChip).join("") + D.LUXURY.map(function(o){
      var owned = !o.rep && G.lux && G.lux.indexOf(o.zh) >= 0;
      var sell = owned && TC.life.canSell(o.k);
      return '<button class="chip" data-lux="' + o.k + '"' + (owned && !sell ? " disabled" : "") + '>' + esc(TC.nm(o)) + ' ' + fmt(o.cost) + (owned ? " ✓" : "") + '</button>';
    }).join("") + '</div><p class="tip">' + Z('跑车、别墅、游艇、飞机和训练中心每年要花钱养，学院、博物馆和赛事股份会带来收入，每年 1 月结算。已经买下的跑车、别墅、游艇、飞机和赛事股份，点一下可以卖掉。', 'Cars, villas, yachts, jets and training centers cost money every year; the academy, museum and tournament stake can bring some in. Settled each January. Tap a car, villa, yacht, jet or stake you own to sell it.') + '</p>';
    if(G.flags.charity){ var lf = TC.life.st(G); html += '<div class="m-row"><div class="m-k">' + Z('慈善捐款', 'Donations') + '<small>' + Z('每年 1 月按上一年奖金和赞助的比例自动捐出，可以抵税；欠债时自动停。累计 ', 'Given each January as a share of last year\'s prize money and sponsorship. Tax-deductible, paused when you are in debt. So far: ') + fmt(lf.donT) + '</small></div></div><div class="chips m-opts-row">' + [0, 2, 5, 8, 10].map(function(n){ return '<button class="chip' + (lf.don === n ? " on" : "") + '" data-don="' + n + '">' + n + '%</button>'; }).join("") + '</div>'; }
  }
  $("moneyBody").innerHTML = html;
}
function slamN(i){ return D.slamName ? D.slamName(i, G && G.alias) : ((G && G.alias) ? D.SLAM_ALIAS : D.SLAM_ZH)[i]; }
function calName(c){ return c.lv === "SLAM" ? slamN(c.slam) : c.lv === "FINALS" ? Z(c.n, c.nEn || "Year-End Finals") : TC.lvZh(G, c.lv) + " " + (TC.isEn() && c.nEn ? c.nEn : c.n); }
function bigEvents(from, count){
  var out = [], cal = TC.calOf(G);
  for(var i = from; i <= 52 && out.length < count; i++){
    var wk = (G.wk + i) % 52, c = cal[wk];
    if(!c || !c.big) continue;
    var L = D.LEVELS[c.lv], r = TC.H.curR(G) || 99999, st;
    if(c.lv === "FINALS") st = (G.dblMode === "double" ? (G.drank || 99999) <= 16 : r <= 8) ? Z("已入围", "Qualified") : Z("需要世界前八", "Needs world top 8");
    else st = r <= TC.cutOf(c.lv, c.wks) ? Z("可进正赛", "Main draw") : r <= TC.qcutOf(c.lv, c.wks) ? Z("可打资格赛", "Qualifying") : Z("排名不够", "Ranking too low");
    var m = Math.floor((wk + c.wks - 1) * 12 / 52);
    out.push({ wk: wk, n: calName(c), s: D.surfName ? D.surfName(c.s) : D.SURF_ZH[c.s], st: st, wkIn: i, m: D.monthName ? D.monthName(m) : D.MONTH_ZH[m] });
  }
  return out;
}
function nextEvents(){ return bigEvents(1, 6); }
function monthBig(){
  var cal = TC.calOf(G), m = Math.floor(G.wk * 12 / 52);
  for(var w = 0; w < 52; w++){ var c = cal[w]; if(c && c.big && Math.floor((w + c.wks - 1) * 12 / 52) === m) return calName(c); }
  return m === 11 ? Z("休赛期", "off-season") : "";
}
function renderRank(){
  var html = "";
  var kv = function(k, v){ html += '<div class="kv"><span>' + k + '</span><b>' + keepTogether(String(v)) + '</b></div>'; };
  var tt = G.tt, dl = G.dttL || {};
  var pts = function(r, p){ return r ? "#" + r + Z("（" + Math.round(p) + " 分）", " (" + Math.round(p) + " pts)") : Z("无", "none"); };
  var dblRow = function(){ kv(Z("双打世界排名", "Doubles ranking"), pts(G.drank, G.dpts) + (G.dbest ? Z(" · 最高 #", " · best #") + G.dbest : "")); };
  var dblTitles = function(){ if(G.dtt) kv(Z("双打冠军", "Doubles titles"), Z("共 " + G.dtt + " · 大满贯 " + (G.dslams || 0) + " · 总决赛 " + (dl.FINALS || 0) + " · 1000 赛 " + (dl.T1000 || 0), G.dtt + " total · Slams " + (G.dslams || 0) + " · Finals " + (dl.FINALS || 0) + " · 1000s " + (dl.T1000 || 0))); };
  if(G.dblMode === "double"){ dblRow(); dblTitles(); }
  kv(Z("单打世界排名", "Singles ranking"), pts(G.rank, G.pts));
  kv(Z("单打最高排名", "Singles career-high"), G.best ? "#" + G.best : "—");
  if(G.jbest) kv(Z("青少年排名", "Junior ranking"), (G.jrank && G.phase === "junior" ? "#" + G.jrank + " · " : "") + Z("最高 #", "best #") + G.jbest);
  if(G.dblMode !== "double" && (G.dbl || G.dbest)){ dblRow(); dblTitles(); }
  kv(Z("单打冠军", "Singles titles"), Z("大满贯 " + tt.SLAM + " · 1000 赛 " + tt.T1000 + " · 500 赛 " + tt.T500 + " · 250 赛 " + tt.T250 + " · 挑战赛 " + tt.CH + " · ITF " + tt.ITF,
    "Slams " + tt.SLAM + " · 1000s " + tt.T1000 + " · 500s " + tt.T500 + " · 250s " + tt.T250 + " · Challengers " + tt.CH + " · ITF " + tt.ITF));
  if(tt.J || tt.JSLAM || tt.NAT) kv(Z("青少年冠军", "Junior titles"), TC.rt(G, Z("青少年大满贯 " + tt.JSLAM + " · ITF 青少年 " + tt.J + " · 全国 " + tt.NAT, "Junior Slams " + tt.JSLAM + " · ITF juniors " + tt.J + " · national " + tt.NAT)));
  kv(Z("职业胜负", "Win–loss"), Z(G.st.w + " 胜 " + G.st.l + " 负 · 奖金 ", G.st.w + "–" + G.st.l + " · prize money ") + fmt(G.st.prize));
  if(G.phase === "pro" || G.rank){
    html += '<div class="sub-h">' + Z('接下来每月的重点大赛', 'Big events in the coming months') + '</div>';
    nextEvents().forEach(function(e){ kv(esc(e.m + " · " + e.n) + Z("（" + e.s + "）", " (" + e.s + ")"), e.st); });
  }
  html += '<div class="sub-h">' + Z('世界前十', 'World top 10') + '</div>';
  var shown = 0, r = 1, me = G.rank;
  for(var i = 1; shown < 10 && i <= 12; i++){
    if(me && me === shown + 1){ html += '<div class="kv"><span class="me" style="color:var(--accent)">#' + me + ' ' + esc(G.name) + Z('（你）', ' (you)') + '</span><b></b></div>'; shown++; continue; }
    var n = TC.npcAtRank(G, r++); if(!n) break;
    html += '<div class="kv"><span>#' + (shown + 1) + ' ' + esc(n.n) + '</span><b class="muted">' + esc(TC.cName(n.c)) + '</b></div>'; shown++;
  }
  $("rankBody").innerHTML = html;
}
var MAP_COLORS = ["var(--line)", "#5a6470", "#4f86c6", "#4fd1c5", "#4fd18b", "#d7f25a", "#f0965a", "#f4c542"];
var MAP_LABELS = ["未参赛","参赛","好成绩","青少年/ITF冠军","挑战赛冠军/巡回赛8强","巡回赛冠军/大满贯8强","1000冠军/大满贯决赛","大满贯冠军"];
var MAP_LABELS_EN = ["No events","Played","Good result","Junior/ITF title","Challenger title / tour QF","Tour title / Slam QF","1000 title / Slam final","Slam title"];
function renderMap(){
  var byY = {};
  G.map.forEach(function(m){ (byY[m.y] = byY[m.y] || [])[m.s] = m.t; });
  var html = "";
  Object.keys(byY).sort().forEach(function(y){
    html += '<div class="map-y"><em>' + y + '</em>';
    for(var s = 0; s < D.SEGMENTS.length; s++){ var t = byY[y][s]; html += '<i class="map-c" style="background:' + (t === undefined ? "transparent;border:1px dashed var(--line)" : MAP_COLORS[t]) + '"></i>'; }
    html += '</div>';
  });
  $("mapBody").innerHTML = html;
  $("mapLegend").innerHTML = (TC.isEn() ? MAP_LABELS_EN : MAP_LABELS).map(function(l, i){ return '<span><i style="background:' + MAP_COLORS[i] + '"></i>' + l + '</span>'; }).join("");
}

function bindGame(){
  $("spPause").addEventListener("click", function(){ if(G && !G.pend) setPaused(!paused); });
  Array.prototype.forEach.call(document.querySelectorAll(".sp-group .sp"), function(b){
    b.addEventListener("click", function(){ speed = Number(b.getAttribute("data-sp")); settings.speed = speed; saveSettings(); if(G && !G.pend) setPaused(false); renderHeader(); renderSpeed(); });
  });
  $("spNext").addEventListener("click", nextEvent);
  $("logToggle").addEventListener("click", function(){
    var c = !$("logList").classList.contains("collapsed"); foldLog(c);
    if(c) $("logToggle").scrollIntoView({ block: "center" });
  });
  $("logTop").addEventListener("click", function(){ foldLog(!$("logList").classList.contains("collapsed")); });
  ["scroll", "touchstart", "pointerdown"].forEach(function(t){ window.addEventListener(t, logBusy, { passive: true }); });
  $("spMore").addEventListener("click", openMenu);
  $("logList").addEventListener("click", function(e){
    var el = e.target.closest ? e.target.closest(".le") : null; if(!el) return;
    var id = Number(el.getAttribute("data-id"));
  });
  $("focusChips").addEventListener("click", function(e){ var f = e.target.getAttribute("data-f"); if(f && G){ G.focus = f; G.fset = 1; renderFocus(); renderCond(); } });
  $("offChips").addEventListener("click", function(e){ var o = e.target.getAttribute("data-o"); if(o && G){ G.offPlan = o; renderFocus(); } });
  $("focusActions").addEventListener("click", function(e){
    var a = e.target.getAttribute("data-act"); if(!a || !G) return;
    if(a === "turnPro" && TC.canEarly(G)){ G.newLogs = []; G.flags.earlyAsked = 1; G.flags.path = 1; G.queue.push({ id: "path", p: { early: true, self: true } }); TC.nextPending(G); showDecision(false); }
    if(a === "leaveCollege"){ G.newLogs = []; G.queue.push({ id: "college", p: { self: true } }); TC.nextPending(G); showDecision(false); }
    if(a === "retire"){
      if(!window.confirm(Z("确定现在宣布退役吗？职业生涯将在这里结束。", "Retire now? Your career ends here."))) return;
      G.newLogs = []; TC.retire(G, "self"); TC.nextPending(G); addLogs(G.newLogs); renderAll(); resumeAfter = false; showDecision(false);
    }
  });
  $("trainChips").addEventListener("click", function(e){
    var t = e.target.getAttribute("data-t"); if(!t || !G) return;
    var i = G.train.indexOf(t);
    if(i >= 0) G.train.splice(i, 1); else { G.train.push(t); if(G.train.length > 2) G.train.shift(); }
    renderFocus();
  });
  $("modeChips").addEventListener("click", function(e){ var m = e.target.getAttribute("data-m"); if(!m || !G) return; if(m === "O"){ G.flags.olyOff = G.flags.olyOff ? 0 : 1; renderFocus(); return; } if(m === "T" || m === "X"){ G.newLogs = []; TC.life.setPlays(G, m === "T" ? "team" : "ex"); addLogs(G.newLogs); G.newLogs = []; renderFocus(); return; } var md = G.dblMode || (G.dbl ? "both" : "single"); var s = md !== "double", d = md !== "single"; if(m === "S") s = !s; else d = !d; if(!s && !d) return; G.dblMode = s && d ? "both" : s ? "single" : "double"; G.dbl = d; renderFocus(); });
  $("rowCohort").addEventListener("click", function(){
    var fates = TC.cohortFates(G);
    infoModal(Z("同届的他们", "Your cohort"), fates.map(function(f){ return f.n + Z("（" + f.c + "）：", " (" + f.c + "): ") + f.text; }).join("\n"));
  });
  $("foldMoney").addEventListener("toggle", function(){ if(this.open) renderMoney(); });
  holdPanel($("foldHub")); holdPanel($("foldMoney"));
  $("foldHub").addEventListener("toggle", function(){ if(this.open) renderHub(); });
  $("attrs").addEventListener("click", function(e){ var b = e.target.closest ? e.target.closest("[data-hub]") : null; if(!b || !G) return; hub.tab = "honor"; hub.k = G.dblMode === "double" ? "d" : "s"; $("foldHub").open = true; renderHub(); $("foldHub").scrollIntoView({ behavior: "smooth", block: "start" }); });
  $("foldHub").addEventListener("click", function(e){ if(G) hubClick(e); });
  $("foldEndHub").addEventListener("toggle", function(){ if(this.open) renderEndHub(); });
  $("foldEndHub").addEventListener("click", hubClick);
  $("listBody").addEventListener("click", listClick);
  $("foldRank").addEventListener("toggle", function(){ if(this.open) renderRank(); });
  $("foldMap").addEventListener("toggle", function(){ if(this.open) renderMap(); });
  $("moneyBody").addEventListener("click", function(e){
    var b = e.target; if(!G) return;
    var k = b.getAttribute("data-sk");
    if(k){
      var i = Number(b.getAttribute("data-si"));
      if(G.phase === "college" && k !== "media"){ $("ooTip").textContent = Z("大学期间由学校提供，不用自己请。", "The college provides this — no need to hire your own."); return; }
      if(k === "base" && G.flags.baseDone){
        if(G.spend.base !== i){ TC.H.setAdultBase(G, i); var lb = TC.H.log(G, Z("🏟 训练基地换成了「" + D.BASE_ADULT.opts[i].zh + "」。", "🏟 Training base switched to " + TC.nm(D.BASE_ADULT.opts[i]) + "."), "info"); G.newLogs = []; addLogs([lb]); }
      } else {
        if(k === "base" && G.spend.base !== i){ if(G.baseFree && G.spend.base) G.flags.freeBase = G.spend.base; G.baseFree = i > 0 && G.flags.freeBase === i; }
        if(k === "coach" && i === 3 && TC.life && !G.pend && !G.queue.length && TC.life.meetCoach(G)){ TC.nextPending(G); if(G.pend) showDecision(false); return; }
        G.spend[k] = i;
      }
      if(D.SPEND[k].yearly){ G.newLogs = []; TC.payYearly(G, k); addLogs(G.newLogs); G.newLogs = []; renderAttrs(); }
      renderMoney(); renderRows(); lastSceneKey = ""; renderScene(); return;
    }
    if(b.getAttribute("data-don") !== null){ TC.life.st(G).don = Number(b.getAttribute("data-don")); renderMoney(); return; }
    var lx = b.getAttribute("data-lux");
    if(lx){
      var it = D.LUXURY.filter(function(x){ return x.k === lx; })[0];
      if(!it.rep && G.lux && G.lux.indexOf(it.zh) >= 0){
        if(!TC.life.canSell(lx) || !window.confirm(Z("卖掉" + it.zh + "？收回 ", "Sell your " + it.en.toLowerCase() + "? You get back ") + fmt(TC.life.sellPrice(G, lx)))) return;
        G.newLogs = []; TC.life.sell(G, lx); addLogs(G.newLogs); G.newLogs = []; renderAll(); renderMoney(); return;
      }
      if(G.money < it.cost){ $("ooTip").textContent = TC.nm(it) + Z("：余额不够 ", ": not enough money for ") + fmt(it.cost) + Z("。", "."); return; }
      if(!window.confirm(TC.nm(it) + " (" + fmt(it.cost) + ")\n" + (it.k === "tech" || it.k === "event" ? Z("这是一笔投资。确定吗？", "This is an investment. Go ahead?") : Z("这是场外生活的开销。确定吗？", "A purchase for life off court. Go ahead?")) + TC.life.keep(lx))) return;
      G.money -= it.cost; if(it.k !== "tech" && it.k !== "event") TC.H.addSpent(G, it.cost); G.lux = G.lux || [];
      var firstBuy = G.lux.indexOf(it.zh) < 0;
      if(firstBuy){ G.lux.push(it.zh); TC.life.st(G).buyY[it.k] = G.year; }
      if(it.pop) TC.H.addPop(G, it.pop);
      G.newLogs = [];
      TC.H.log(G, "🛍 " + TC.nm(it) + " (" + fmt(-it.cost) + ")", "money");
      TC.life.bought(G, it.k);
      var lb2 = D.LUX_BK[it.k];
      if(it.k === "parents" && firstBuy && G.flags.mortgage && !G.flags.lux_parents){ G.flags.lux_parents = 1; TC.H.queue(G, "home", {}); }
      else if(lb2 && firstBuy && !G.flags["lux_" + it.k]){ G.flags["lux_" + it.k] = 1; TC.H.breakCap(G, lb2.k, lb2.d, (TC.isEn() && lb2.tEn ? lb2.tEn : lb2.t).replace(/[。.]$/, "")); }
      addLogs(G.newLogs); G.newLogs = []; renderAll(); renderMoney();
      if(it.k === "parents" && !G.pend && G.queue.length){ TC.nextPending(G); showDecision(false); }
      return;
    }
    var oo = b.getAttribute("data-oo");
    if(oo){
      var item = D.ONEOFF.filter(function(x){ return x.k === oo; })[0];
      if(!TC.ooLeft(G, item)){ $("ooTip").textContent = TC.nm(item) + Z("：", ": ") + (item.per === "once" ? Z("已经做过了。", "already done.") : Z("今年做过了，明年 1 月重置。", "done this year; resets in January.")); return; }
      if(G.money < item.cost){ $("ooTip").textContent = TC.nm(item) + Z("：", ": ") + TC.nm(item, "tip") + Z("。余额不够 ", ". Not enough money for ") + fmt(item.cost) + Z("。", "."); return; }
      if(item.per === "once" && !window.confirm(TC.nm(item) + (item.cost ? " (" + fmt(item.cost) + ")" : "") + "\n" + TC.nm(item, "tip") + "\n" + Z("确定吗？", "Go ahead?"))) return;
      G.money -= item.cost; TC.H.addSpent(G, item.cost);
      TC.ooUse(G, item);
      var H = TC.H, msg = "";
      var gainOf = function(k2, d){ var v0 = G.p.a[k2]; H.addAttr(G, k2, d); return TC.gainText(k2, v0, G.p.a[k2]); };
      if(oo === "camp"){ var ks = G.train.length ? G.train : [TC.KEYS[Math.floor(Math.random() * 5)]]; msg = Z("🏕 季前集训营结束：", "🏕 Training camp done: ") + ks.map(function(k2){ return gainOf(k2, 1.2); }).join("、"); }
  if(oo === "spa"){ G.flags.calmW = TC.H.absWeek(G) + 10; G.busy = Math.max(G.busy || 0, 1); msg = Z("🧖 理疗疗养周：按摩、冰浴、睡到自然醒，接下来两个月伤病风险减半", "🧖 Recovery week: massage, ice baths, sleeping in. Half the injury risk for the next two months"); }
      if(oo === "gig"){
        var earn = Math.round((2000 + G.pop * (function(r, m){ return !r || r > 100 ? 300 : (r <= 10 ? 8000 : r <= 50 ? 4000 : 1500) * m; })(TC.H.curR(G), G.dblMode === "double" ? 0.5 : 1)) / 100) * 100;
        TC.H.addSpon(G, earn); H.addPop(G, 1); G.fatigue = Math.min(100, G.fatigue + 6); G.busy = Math.max(G.busy || 0, 1);
        msg = Z("📸 商业站台：出席一场品牌活动，收入 ", "📸 Sponsor appearance: one brand event, earned ") + fmt(earn);
      }
      if(oo === "charity"){ H.addPop(G, 6); G.flags.charity = (G.flags.charity || 0) + 1; msg = Z("💗 你成立了以自己名字命名的慈善基金", "💗 You set up a charity foundation in your name"); }
      if(oo === "academy"){ H.addPop(G, 8); G.flags.academy = 1; msg = Z("🏫 你创办了自己的网球学院", "🏫 You opened your own tennis academy"); }
      G.newLogs = [];
      H.log(G, msg + (item.cost ? "（" + fmt(-item.cost) + "）" : ""), "money", { hl: oo === "charity" || oo === "academy" });
      secretCombo(oo);
      addLogs(G.newLogs); G.newLogs = []; renderAll(); renderMoney();
      $("ooTip").textContent = msg + Z("。", ".");
    }
  });
  $("mOpts").addEventListener("click", function(e){
    if(e.target.getAttribute && e.target.getAttribute("data-plan")){
      var sel = [];
      Array.prototype.forEach.call($("mOpts").querySelectorAll("input[type=checkbox]"), function(cb){ if(cb.checked) sel.push(cb.getAttribute("data-k")); });
      decide(0, JSON.stringify(sel));
      return;
    }
    if(e.target.closest && e.target.closest(".plan-it")) return;
    var b = e.target.closest ? e.target.closest(".m-opt") : null; if(!b || b.disabled) return;
    if(b.getAttribute("data-close")){ closeModal(); return; }
    decide(Number(b.getAttribute("data-i")), null);
  });
  $("mInputOk").addEventListener("click", function(){ var t = $("mInput").value.trim(); if(t) decide(0, t); });
  $("segLang").addEventListener("click", function(e){ var v = e.target.getAttribute("data-v"); if(v && v !== TC.lang) setLang(v); });
  $("segTheme").addEventListener("click", function(e){ var v = e.target.getAttribute("data-v"); if(v){ settings.theme = v; applyTheme(); saveSettings(); } });
  $("swAuto").addEventListener("change", function(){ if(G){ G.auto = this.checked; G.aiSpend = this.checked; } });
  $("swLove").addEventListener("change", function(){ if(G && TC.life) TC.life.setLove(G, this.checked); });
  $("swAlias").addEventListener("change", function(){ settings.alias = this.checked; if(G) G.alias = this.checked; saveSettings(); renderAll(); });
  $("btnMenuClose").addEventListener("click", closeMenu);
  $("btnRetire").addEventListener("click", function(){
    if(!G || G.over) return;
    if(!window.confirm(Z("确定现在宣布退役吗？职业生涯将在这里结束。", "Retire now? Your career ends here."))) return;
    $("menu").classList.add("hidden");
    G.newLogs = []; TC.retire(G, "self"); TC.nextPending(G); addLogs(G.newLogs); renderAll();
    resumeAfter = false; showDecision(false);
  });
  $("btnQuitSave").addEventListener("click", function(){ $("menu").classList.add("hidden"); setPaused(true); saveGame().then(goHome); });
  $("btnSave").addEventListener("click", saveImage);
  $("btnSaveAll").addEventListener("click", saveAll);
  $("barSave").addEventListener("click", saveAll);
  $("btnPost").addEventListener("click", postNote);
  $("barPost").addEventListener("click", postNote);
  $("btnShare").addEventListener("click", shareImage);
  $("btnComment").addEventListener("click", postComment);
  $("cardTabs").addEventListener("click", function(e){
    var i = e.target.getAttribute("data-i"); if(i === null) return; i = Number(i);
    var strip = $("cardStrip"), img = strip.children[i]; if(img) strip.scrollLeft = img.offsetLeft - strip.offsetLeft;
    setCard(i);
  });
  $("cardStrip").addEventListener("scroll", function(){
    var strip = this, w = strip.clientWidth + 8; if(!w || !endData || !endData.cards.length) return;
    var i = Math.max(0, Math.min(endData.cards.length - 1, Math.round(strip.scrollLeft / w)));
    if(i !== endData.cur) setCard(i);
  });
  $("btnReward").addEventListener("click", function(){
    var btn = this; if(btn.disabled || !rewardMt) return;
    btn.disabled = true; setTimeout(function(){ btn.disabled = false; }, 3000);
    var fail = function(err){
      if(/cancel|取消/i.test(errText(err))) return;
      setEndStatus("", Z("赞赏面板没有打开，谢谢你的心意。", "The tip panel didn't open, but thank you for the thought."));
    };
    try { rewardMt.rewardAuthor().then(function(){}, fail); } catch(e){ fail(e); }
  });
  $("btnAgain").addEventListener("click", function(){ goHome(); });
  $("btnNext").addEventListener("click", startNextLife);
  $("btnHome").addEventListener("click", goHome);
  $("btnListBack").addEventListener("click", function(){ if(inCareer){ showArchive(); return; } show(G && !G.done ? "vGame" : "vStart"); });
}
var SECRET_LINES = [
  ["🌀 那天夜里，你梦见自己在空无一人的中心球场打完了一整盘。醒来后，手上的感觉变了。", "🌀 That night you dreamed you played a whole set on an empty center court. You woke up with different hands."],
  ["🌀 凌晨的训练场起了雾，你对着墙打了一个小时，每一拍都落在同一个点上。", "🌀 Fog rolled over the practice courts at dawn. You hit against the wall for an hour, every ball landing on the same spot."],
  ["🌀 一位不认识的老人在场边看完你的训练，留下一句「球是活的」就走了。第二天，你好像懂了。", "🌀 An old stranger watched your practice, said \"the ball is alive,\" and left. The next day, you seemed to get it."]
];
function secretCombo(oo){
  var code = { gig: "g", spa: "s", camp: "c" }[oo]; if(!code || !G) return;
  var key = "egg" + G.year, seq = (G.flags[key] || "") + code;
  G.flags[key] = seq;
  var n = G.flags.eggN || 0;
  if(seq !== "gsc" || n >= 3) return;
  G.flags.eggN = n + 1;
  var H = TC.H;
  TC.H.log(G, Z(SECRET_LINES[n][0], SECRET_LINES[n][1]), "event", { hl: true });
  (G.train.length ? G.train : ["srv", "fh"]).forEach(function(k){ H.addAttr(G, k, 1); });
  H.breakCap(G, TC.KEYS[Math.floor(Math.random() * TC.KEYS.length)], 1, "");
}
function openMenu(){
  if(!G) return;
  resumeAfter = !paused; setPaused(true);
  $("swAuto").checked = !!G.auto; $("swAlias").checked = !!G.alias; $("swLove").checked = !G.lf || !!G.lf.love.on; $("loveRow").classList.toggle("hidden", !(G.lf && G.lf.love.pops));
 
  var age = TC.ageOf(G);
  $("btnRetire").classList.toggle("hidden", !(G.phase === "pro" && age >= 18) || !!G.over);
  $("menuSeed").textContent = store.mode === "xhs" ? Z("存档：自动保存在小红书本地存储", "Saves: stored automatically in the app") : store.mode === "web" ? Z("存档：自动保存在这个浏览器里（清除浏览器数据会丢失）", "Saves: stored in this browser (clearing browser data deletes them)") : Z("存档：当前环境不能持久保存", "Saves: not kept in this environment");
  applyTheme();
  $("menu").classList.remove("hidden");
}
function closeMenu(){ $("menu").classList.add("hidden"); if(resumeAfter && !G.pend) setPaused(false); }

var infoMode = false;
function showDecision(first){
  var r = TC.renderPending(G); if(!r){ return; }
  if(!first) resumeAfter = resumeAfter || !paused;
  else resumeAfter = true;
  setPaused(true);
  infoMode = false;
  $("mTitle").textContent = r.title;
  $("mText").textContent = r.text;
  if(r.kind === "plan"){
    $("mOpts").innerHTML = r.items.map(function(it){
      return '<label class="m-opt plan-it' + (it.disabled ? " off" : "") + '"><input type="checkbox" data-k="' + esc(it.k) + '"' + (it.checked ? " checked" : "") + (it.disabled ? " disabled" : "") + ' /> <span>' + esc(it.label) + '<small>' + esc(it.sub) + '</small></span></label>';
    }).join("") + '<button class="btn primary big plan-ok" data-plan="1">' + Z("就这样安排", "Confirm plan") + '</button>';
    $("mInputWrap").classList.add("hidden");
    $("modal").classList.remove("hidden");
    return;
  }
  $("mOpts").innerHTML = r.options.map(function(o, i){ return '<button class="m-opt" data-i="' + i + '"' + (o.disabled ? " disabled" : "") + '>' + esc(o.label) + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</button>'; }).join("");
  $("mInputWrap").classList.toggle("hidden", !r.input);
  $("mInput").value = "";
  $("modal").classList.remove("hidden");
}
function decide(idx, text){
  if(!G || !G.pend) { closeModal(); return; }
  var logs = TC.choose(G, idx, text);
  addLogs(logs || []);
  renderAll();
  saveGame();
  if(G.done){ $("modal").classList.add("hidden"); endGame(); return; }
  if(G.pend){ showDecision(false); return; }
  $("modal").classList.add("hidden");
  if(resumeAfter){ resumeAfter = false; setPaused(false); }
}
function infoModal(title, text){
  infoMode = true;
  $("mTitle").textContent = title; $("mText").textContent = "";
  $("mText").innerHTML = esc(text).replace(/\n/g, "<br>");
  $("mOpts").innerHTML = '<button class="m-opt" data-close="1">' + Z("好的", "OK") + '</button>';
  $("mInputWrap").classList.add("hidden");
  $("modal").classList.remove("hidden");
}
function closeModal(){ $("modal").classList.add("hidden"); }

function saveGame(){
  if(!G || G.done) return Promise.resolve(false);
  var copy = {}; for(var k in G) if(k !== "newLogs" && k.charAt(0) !== "_") copy[k] = G[k];
  return sSet("tc_save", copy);
}
function saveSettings(){ return sSet("tc_settings", settings); }
function goHome(){
  setPaused(true); closeModal();
  show("vStart");
  refreshStart();
}
function refreshStart(){
  yearHint();
  sGet("tc_save").then(function(s){ $("btnContinue").classList.toggle("hidden", !s); });
  $("startStatus").textContent = store.mode === "xhs" || store.mode === "web" ? "" : Z("当前不在小红书 App 中：可以试玩，但关闭页面后不会保存进度。", "Not inside the app: you can play, but progress won't be saved after closing.");
}

var endData = null;
function rarityText(s){
  if(!s.best) return Z("同届 1000 名少年里，大多数人和你一样，没能拿到职业排名。", "Of the 1,000 kids who started with you, most never got a pro ranking either.");
  var tab = D.RARITY, frac = 1;
  for(var i = 0; i < tab.length; i++){ if(s.best <= tab[i][0]){ frac = tab[i][1]; break; } }
  var n = 1000 * 0.22 * frac;
  var lvl = s.best <= 1 ? Z("世界第一", "world No. 1") : s.best <= 10 ? Z("世界前十", "the world top 10") : s.best <= 100 ? Z("世界前一百", "the world top 100") : s.best <= 500 ? Z("世界前五百", "the world top 500") : Z("职业排名前一千", "the pro top 1,000");
  if(s.slamCount) return Z("同届 1000 名少年里，只有你捧起了大满贯奖杯。", "Of the 1,000 kids who started with you, only you lifted a Grand Slam trophy.");
  if(n < 1) return Z("同届 1000 名少年里，只有你走到了" + lvl + "。", "Of the 1,000 kids who started with you, only you made it to " + lvl + ".");
  return Z("同届 1000 名少年里，只有约 " + Math.max(1, Math.round(n)) + " 人走到了" + lvl + "。", "Of the 1,000 kids who started with you, only about " + Math.max(1, Math.round(n)) + " made it to " + lvl + ".");
}
function highlights(maxN){
  maxN = maxN || 10;
  function has(re, t){ return re.test(t); }
  function score(e){
    var t = e.t;
    return (has(/金满贯|Golden Slam/i, t) ? 140 : 0) + (has(/年度全满贯|Calendar|all four Slams in/i, t) ? 125 : 0) + (has(/职业全满贯|Career Slam|Career Grand Slam/i, t) ? 95 : 0) +
      (has(/本赛季第 \d 座大满贯|Slam (no\.|number) \d this season|\w+ Slam of the season/i, t) ? 60 : 0) +
      (has(/以世界第一的身份结束|year-end No\. ?1|finished .* as world No\. ?1/i, t) ? 80 : 0) + (has(/(20|25|30|40|50) (连胜|-match|match|wins)/i, t) ? 45 : 0) +
      (has(/潜力被激发|^✨/, t) ? 8 : 0) + (has(/冰释前嫌|都留在了过去|^🤝/, t) ? 35 : 0) + (has(/前任|矛盾更深|^💔/, t) ? 15 : 0) +
      ((has(/澳网|法网|温网|美网|大满贯|Grand Slam|Australian Open|French Open|Wimbledon|US Open|Major/, t) && has(/冠军|champion|title|wins? /i, t)) || has(/^🏆🎉/, t) ? 100 : 0) +
      (has(/世界第一|world No\. ?1/i, t) ? 90 : 0) + (has(/奥运|Olympic/i, t) ? 70 : 0) +
      (has(/总决赛|1000|Finals/, t) && has(/冠军|champion|title/i, t) ? 50 : 0) + (has(/前 10|前十|top 10/i, t) ? 40 : 0) + (has(/名将|爆冷|宝刀未老|王者归来|legend|upset|^⚡/i, t) ? 30 : 0) +
      (has(/少年大满贯|NCAA|全国青少年|地区青少年|Junior/i, t) && has(/冠军|champion|title/i, t) ? 30 : 0) + (has(/首次进入前 100|前 100|top 100/i, t) ? 25 : 0) +
      (has(/转职业|转籍|学院|学位|禁赛|慈善|网球学院|turned pro|nationality|academy|degree|ban|charity/i, t) ? 18 : 0) + (e.k === "title" ? 10 : 0) + (e.hl ? 5 : 0) + e.a * 0.01;
  }
  var cand = G.log.filter(function(e){ return e.hl || e.k === "title" || e.k === "rank"; }).sort(function(a, b){ return score(b) - score(a); });
  var picked = [], kinds = {};
  cand.forEach(function(e){
    if(picked.length >= maxN) return;
    var k = e.t.replace(/[0-9#（）()·+$,\s\-：:！!。，.]/g, "").slice(0, TC.isEn() ? 10 : 5);
    kinds[k] = (kinds[k] || 0) + 1;
    if(kinds[k] <= 2) picked.push(e);
  });
  if(picked.length < 5) G.log.filter(function(e){ return picked.indexOf(e) < 0 && (e.k === "match" || e.k === "event") && !/其他比赛|^📋/.test(e.t); }).slice(-(5 - picked.length)).forEach(function(e){ picked.push(e); });
  return picked.sort(function(a, b){ return a.w - b.w; }).map(function(e){ return { a: e.a, t: e.t }; });
}
function roundLabel(res){ return res < 0 || res === undefined ? Z("未参赛", "not played") : (TC.isEn() ? ["R1","R2","R3","R16","QF","SF","Final","Champion"] : ["第1轮","第2轮","第3轮","16强","8强","4强","亚军","冠军"])[res] || "—"; }
function slamCounts(s){ var c = [0,0,0,0]; (s.slams || []).forEach(function(m){ c[m.slam]++; }); return c; }
function lineChart(points, opt){
  if(points.length < 2) return '<p class="muted small">' + Z('数据不足', 'Not enough data') + '</p>';
  var W = 320, Hc = 110, pad = 26;
  var xs = points.map(function(p){ return p[0]; }), ys = points.map(function(p){ return p[1]; });
  var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
  var y0 = opt.min !== undefined ? opt.min : Math.min.apply(null, ys), y1 = opt.max !== undefined ? opt.max : Math.max.apply(null, ys);
  if(y1 === y0) y1 = y0 + 1;
  var fx = function(x){ return pad + (x - x0) / (x1 - x0 || 1) * (W - pad - 6); };
  var fy = function(y){ var t = (y - y0) / (y1 - y0); if(opt.invert) t = 1 - t; return 6 + (1 - t) * (Hc - 22); };
  var d = points.map(function(p, i){ return (i ? "L" : "M") + fx(p[0]).toFixed(1) + " " + fy(p[1]).toFixed(1); }).join(" ");
  var lab = function(v){ return opt.fmt ? opt.fmt(v) : Math.round(v); };
  return '<svg viewBox="0 0 ' + W + ' ' + Hc + '" preserveAspectRatio="none"><path d="' + d + '" fill="none" stroke="' + opt.color + '" stroke-width="2"/>' +
    '<text x="2" y="' + (fy(opt.invert ? y0 : y1) + 4) + '" font-size="9" fill="currentColor" opacity=".6">' + lab(opt.invert ? y0 : y1) + '</text>' +
    '<text x="2" y="' + (fy(opt.invert ? y1 : y0)) + '" font-size="9" fill="currentColor" opacity=".6">' + lab(opt.invert ? y1 : y0) + '</text>' +
    '<text x="' + pad + '" y="' + (Hc - 2) + '" font-size="9" fill="currentColor" opacity=".6">' + Math.floor(x0) + '</text>' +
    '<text x="' + (W - 30) + '" y="' + (Hc - 2) + '" font-size="9" fill="currentColor" opacity=".6">' + Math.floor(x1) + '</text></svg>';
}
function wl(w, l){ return Z(w + " 胜 " + l + " 负", w + "–" + l); }
function renderEndStats(s){
  var html = "";
  var hof = s.hof;
  html += '<div class="hof ' + (hof.inducted ? "yes" : "") + '">' + (hof.inducted ? Z("🏛 退役五年后，于 " + s.hofYear + " 年入选网球名人堂", "🏛 Inducted into the Hall of Fame in " + s.hofYear + ", five years after retiring") : Z("退役五年后的评选：未能入选名人堂", "Five years after retiring: not voted into the Hall of Fame")) + '</div>';
  html += '<p class="tip">' + esc(hof.reasons.length ? Z("主要依据：", "Based on: ") + hof.reasons.join(Z("、", ", ")) : Z("名人堂主要看大满贯、世界第一、奥运金牌和对网球的贡献。", "The Hall of Fame mostly looks at Slams, time at No. 1, Olympic gold and contributions to the sport.")) + '</p>';
  var kv = function(k, v){ html += '<div class="kv"><span>' + k + '</span><b>' + keepTogether(String(v)) + '</b></div>'; };
  var dl = s.dttL || {};
  var slamLine = function(cnt, bestArr){ return [0, 1, 2, 3].map(function(i){ return esc(slamN(i)) + (cnt[i] ? " ×" + cnt[i] : " " + roundLabel(bestArr[i])); }).join(" · "); };
  var dblLine = function(){
    if(s.dtt || s.dbest) kv(Z("双打（单独统计）", "Doubles (counted separately)"), Z("最高 #" + (s.dbest || "—") + " · 冠军 " + (s.dtt || 0) + " 个 · 大满贯 " + (dl.SLAM || 0) + " · 总决赛 " + (dl.FINALS || 0) + " · 1000 赛 " + (dl.T1000 || 0), "best #" + (s.dbest || "—") + " · " + (s.dtt || 0) + " titles · Slams " + (dl.SLAM || 0) + " · Finals " + (dl.FINALS || 0) + " · 1000s " + (dl.T1000 || 0)));
    if(s.dslams || s.dblMode === "double") kv(Z("双打大满贯", "Doubles Slams"), slamLine(s.dslamN, s.dslamBest));
  };
  if(s.dblMode === "double") dblLine();
  kv(Z("单打冠军", "Singles titles"), Z("大满贯 " + s.tt.SLAM + " · 总决赛 " + s.tt.FINALS + " · 1000 赛 " + s.tt.T1000 + " · 500 赛 " + s.tt.T500 + " · 250 赛 " + s.tt.T250,
    "Slams " + s.tt.SLAM + " · Finals " + s.tt.FINALS + " · 1000s " + s.tt.T1000 + " · 500s " + s.tt.T500 + " · 250s " + s.tt.T250));
  kv(Z("单打大满贯", "Singles Slams"), slamLine(slamCounts(s), s.slamBest));
  var ruN = [0, 1, 2, 3].map(function(i){ var f = s.rec && s.rec.s && s.rec.s.fin; return f && f[i] ? f[i][1] || 0 : 0; }), ruAll = ruN[0] + ruN[1] + ruN[2] + ruN[3];
  if(ruAll) kv(Z("单打大满贯亚军", "Singles Slam runner-up"), Z(ruAll + " 次", ruAll + (ruAll > 1 ? " times" : " time")) + '<small class="kv-n">' + ruN.map(function(n, i){ return n ? esc(slamN(i)) + " ×" + n : ""; }).filter(Boolean).join(" · ") + '</small>');
  if(s.dblMode !== "double") dblLine();
  kv(Z("巡回赛正赛胜负", "Tour-level win–loss"), wl(s.tw || 0, s.tl || 0) + ((s.tw + s.tl) ? " (" + Math.round(s.tw / (s.tw + s.tl) * 100) + "%)" : ""));
  var lf = s.lf;
  if(lf && (lf.mx.w.length || lf.mx.m.length)) kv(Z("混双", "Mixed doubles"), Z("大满贯 " + lf.mx.w.length, "Slams " + lf.mx.w.length) + lf.mx.m.map(function(m){ return " · " + Z("奥运" + m.m, "Olympic " + TC.medalNm(m.m)); }).join(""));
  if(lf && lf.tm.n) { TC.life.byYear(lf.tm.t, TC.life.teamName).forEach(function(t){ kv(t[0], t[1]); }); kv(Z("团体赛单打", "Team singles"), wl(lf.tm.w, lf.tm.l)); }
  if(lf && lf.aw.length) TC.life.byYear(lf.aw, TC.life.awardName).forEach(function(t){ kv(t[0], t[1]); });
  if(lf && lf.don) kv(Z("慈善捐款", "Donated"), fmt(lf.don));
  if(s.dw || s.dl) kv(Z("双打胜负", "Doubles win–loss"), wl(s.dw, s.dl));
  var rv = s.rivals || {};
  RIVAL_ROLES.forEach(function(x){ var r = rv[x[0]]; if(r) kv(x[1]() + Z("（" + x[2]() + "）", " (" + x[2]() + ")"), esc(r.n) + " (" + r.w + "–" + r.l + ")"); });
  if(s.nation0) kv(Z("代表国家/地区", "Represented"), Z("曾代表" + esc(s.nation0) + "，后转籍" + esc(s.country), "Played for " + esc(TC.inCty(TC.ctyNmZh(s.nation0))) + ", then switched to " + esc(TC.inCty(s.country))));
  if(s.luxury && s.luxury.length) kv(Z("场外生活", "Life off court"), esc(s.luxury.map(function(z){ var o = D.LUXURY.filter(function(x){ return x.zh === z; })[0]; return o ? TC.nm(o) : z; }).join(Z("、", ", "))));
  var hlAll = highlights(10);
  if(hlAll.length){ html += '<div class="sub-h">' + Z('高光时刻', 'Highlights') + '</div>'; hlAll.forEach(function(h){ kv(Z(h.a + " 岁", "Age " + h.a), esc(h.t.replace(/ · \+.*$/, ""))); }); }
  kv(Z("全部比赛胜负（含挑战赛、ITF、青少年、大学）", "All matches (incl. Challengers, ITF, juniors, college)"), wl(s.w, s.l));
  kv(Z("赛事奖金", "Prize money"), fmt(s.prize));
  var ab = s.est ? Z("约 ", "about ") : "";
  if(s.exm) kv(Z("表演赛收入", "Exhibition earnings"), fmt(s.exm));
  if(s.spon !== undefined) kv(Z("赞助和代言", "Sponsorship and endorsements"), ab + fmt(s.spon));
  if(s.spent !== undefined) kv(Z("一共花了", "Total spent"), ab + fmt(s.spent) + '<small class="kv-n">' + Z("团队、差旅、装备和生活", "team, travel, gear and lifestyle") + '</small>');
  kv(Z("缴税", "Taxes paid"), fmt(s.tax || 0));
  if(lf && lf.inv) lf.inv.forEach(function(x){ kv(Z("场外投资", "Investment"), esc(x.t)); });
  var rk = s.hist.filter(function(h){ return h.r; }).map(function(h){ return [h.t, Math.log(h.r) / Math.LN10]; });
  html += '<div class="chart"><h3>' + Z('世界排名变化', 'World ranking') + '</h3>' + lineChart(rk, { color: "#e8577a", invert: true, min: 0, fmt: function(v){ return "#" + Math.round(Math.pow(10, v)); } }) + '</div>';
  html += '<div class="chart"><h3>' + Z('人气变化', 'Popularity') + '</h3>' + lineChart(s.hist.map(function(h){ return [h.t, h.pop]; }), { color: "#f4c542", min: 0, max: 100 }) + '</div>';
  var yh = s.yhist.filter(function(y){ return y.prize || y.spon; });
  html += '<div class="chart"><h3>' + Z('年度奖金 + 赞助（美元）', 'Yearly prize money + sponsorship (USD)') + '</h3>' + lineChart(yh.map(function(y){ return [y.y, y.prize + y.spon]; }), { color: "#4fd18b", min: 0, fmt: function(v){ return TC.fmtMoney(v); } }) + '</div>';
  $("endStats").innerHTML = html;
}
function achievementsOf(s){
  var tt = s.tt, rv = s.rivals || {}, got = {};
  var weak = D.isPioneer(TC.homeOf(G), s.gender, G.birthYear);
  if(tt.ITF + tt.CH + s.titles > 0) got.firstTrophy = 1;
  if(s.titles > 0) got.tourTitle = 1;
  if(s.best && s.best <= 100) got.top100 = 1;
  if(s.best && s.best <= 10) got.top10 = 1;
  if(s.best === 1) got.no1 = 1;
  if(s.slamCount) got.slam = 1;
  if(s.slamBest.every(function(r){ return r === 7; })) got.career = 1;
  if(s.slamCount >= 10) got.slam10 = 1;
  if(s.careerGold || s.golden) got.goldSlam = 1;
  if(s.masters) got.masters = 1;
  if(tt.FINALS) got.finals = 1;
  if(got.career && (s.dslamN || []).length === 4 && s.dslamN.every(function(n){ return n > 0; })) got.dblCareer = 1;
  if(tt.OLY) got.olyGold = 1;
  if(s.dslams) got.dslam = 1;
  if(s.dbest && s.dbest <= 10) got.dblTop10 = 1;
  if(tt.NCAA) got.ncaa = 1;
  if(tt.JSLAM) got.junior = 1;
  if(s.hof && s.hof.inducted) got.hof = 1;
  if(s.retireAge >= 40) got.forty = 1;
  if(weak && s.best && s.best <= 100) got.pioneer = 1;
  if(G.flags.beatLegend) got.giant = 1;
  if(rv.rival && rv.rival.t >= 15) got.rival = 1;
  if(s.nation0) got.transfer = 1;
  if(G.flags.doping && G.flags.doping.w > 0 && G.over && G.over.age - (G.flags.doping.y - G.birthYear) > 1) got.comeback = 1;
  if(G.lux && G.lux.indexOf("私人飞机") >= 0) got.jet = 1;
  if(s.charity && s.academy) got.giver = 1;
  if(G.flags.metPast) got.pastLife = 1;
  if(TC.life){ var x = TC.life.ach(G); for(var k in x) got[k] = 1; }
  return got;
}
function achNm(a, c){ if(a.k === "hero" && c && D.REGIONS[c]) return Z("荣耀满载", "Hometown hero"); return a.k === "teamCup" && c && D.REGIONS[c] ? Z("团体捧杯", "Team champion") : TC.nm(a); }
function renderAfter(s){
  var a = s.lf && s.lf.after, el = $("endAfter"); $("endAfterCard").classList.toggle("hidden", !a); if(!a) return;
  el.innerHTML = '<div class="af-id"><em>' + a.e + '</em><div><b>' + esc(a.nm) + '</b><small>' + esc(a.why) + '</small></div></div><p>' + esc(a.t) + '</p>' +
    a.side.map(function(x){ return '<div class="af-s"><em>' + x.e + '</em><span>' + esc(x.t) + Z("。", ".") + '</span></div>'; }).join("") + (a.love ? '<p>' + esc(a.love) + '</p>' : '') + '<p>' + esc(a.home) + '</p>' + (a.duel ? '<p>' + esc(a.duel) + '</p>' : "") + (a.trait ? '<p>' + esc(a.trait) + '</p>' : "");
}
function nearMiss(s){
  var maxSlam = Math.max.apply(null, s.slamBest);
  if(!s.slamCount && maxSlam === 6) return Z("😣 你离第一座大满贯只差一场决赛。", "😣 One final away from your first Grand Slam.");
  if(!s.slamCount && maxSlam === 5) return Z("😣 大满贯四强，离奖杯只差两场。", "😣 A Slam semifinal — two wins from the trophy.");
  if(s.best && s.best > 1 && s.best <= 3) return Z("😣 你离世界第一只差 " + (s.best - 1) + " 个名次。", "😣 Just " + (s.best - 1) + " spot" + (s.best > 2 ? "s" : "") + " short of world No. 1.");
  if(s.best && s.best > 10 && s.best <= 15) return Z("😣 世界第 " + s.best + "，差一点就是前十。", "😣 World No. " + s.best + " — so close to the top 10.");
  if(s.best && s.best > 100 && s.best <= 130) return Z("😣 世界第 " + s.best + "，差一点就进前 100。", "😣 World No. " + s.best + " — so close to the top 100.");
  if(s.slamCount && s.slamCount < 10 && s.slamCount >= 7) return Z("😣 " + s.slamCount + " 个大满贯，离「十冠王」只差 " + (10 - s.slamCount) + " 个。", "😣 " + s.slamCount + " Slams — " + (10 - s.slamCount) + " short of ten.");
  if(s.retireAge >= 37 && s.retireAge < 40) return Z("😣 再坚持 " + (40 - s.retireAge) + " 年，就是「四十不惑」。", "😣 " + (40 - s.retireAge) + " more year" + (40 - s.retireAge > 1 ? "s" : "") + " and you'd have played into your 40s.");
  return "";
}
function achLeft(ach){ return D.ACHIEVEMENTS.filter(function(a){ return !ach[a.k]; }).length; }
function posterOf(ach, name){
  return sGet("tc_poster").then(function(p){
    if(p && p.d && p.c) return p;
    if(achLeft(ach)) return p && p.d ? p : null;
    var t = new Date(); p = { n: name || "", d: t.getFullYear() + "." + (t.getMonth() + 1) + "." + t.getDate(), c: D.ACHIEVEMENTS.length };
    return sSet("tc_poster", p).then(function(){ p.isNew = 1; return p; });
  });
}
function posterCard(p){ var cv = TC.drawPoster(p); return { k: "poster", zh: Z("限定海报", "Limited poster"), url: cv.toDataURL("image/jpeg", 0.92), w: cv.width, h: cv.height, ref: null }; }
function renderHooks(s){
  $("endNear").textContent = nearMiss(s);
  if(s.lf && s.lf.after) sGet("tc_after").then(function(l){ l = Array.isArray(l) ? l : []; var k = s.lf.after.k, nw = l.indexOf(k) < 0; if(nw){ l.push(k); sSet("tc_after", l); } $("afterCount").textContent = Z("身份图鉴 " + l.length + " / " + TC.life.idList().length + (nw ? " · 新" : ""), "Roles " + l.length + " / " + TC.life.idList().length + (nw ? " · new" : "")); }).catch(function(){});
  var now = achievementsOf(s);
  return Promise.all([sGet("tc_ach"), sGet("tc_titles"), sGet("tc_lives")]).then(function(r){
    var ach = r[0] && typeof r[0] === "object" ? r[0] : {}, titles = Array.isArray(r[1]) ? r[1] : [], lives = Array.isArray(r[2]) ? r[2] : [];
    var fresh = [];
    Object.keys(now).forEach(function(k){ if(!ach[k]){ ach[k] = G.year; fresh.push(k); } });
    var tkey = s.styleKey + "/" + s.shapeKey, zhTitle = D.TITLES[s.styleKey] && D.TITLES[s.styleKey][s.shapeKey];
    if(titles.indexOf(tkey) < 0 && titles.indexOf(zhTitle) < 0) titles.push(tkey);
    renderAchList(ach, fresh);
    var allTitles = 0; Object.keys(D.TITLES).forEach(function(k){ allTitles += Object.keys(D.TITLES[k]).length; });
    var tn = titles.length, left = allTitles - tn;
    var txt = Z("称号图鉴：已收集 " + tn + " / " + allTitles + " 种" + (left > 0 ? "，还有 " + left + " 种称号等你解锁。" : "，全部集齐！"),
                "Title collection: " + tn + " / " + allTitles + (left > 0 ? " — " + left + " more to unlock." : " — complete!"));
    if(!G.replay && s.best && s.best <= 10 && TC.DATA.OPP_SHIFT !== undefined){
      var peak = (G.peakOvr || TC.ovrOf(G.p.a)) - D.OPP_SHIFT;
      lives.push({ n: s.name, c: G.country, by: s.birthYear, g: s.gender, pk: Math.round(peak * 10) / 10, pa: s.bestAge || 25, ra: s.retireAge });
      lives = TC.dedupeLives(lives).slice(-12);
      txt += Z(" 这位球员会作为「时代名将」出现在之后年代重叠的对局里。", " This player will show up as a legend in future careers from the same era.");
    }
    $("titleCount").textContent = txt + Z(" 在开始页的「生涯档案」里可以看全部称号。", " See them all in the Career archive on the start page.");
    return Promise.all([sSet("tc_ach", ach), sSet("tc_titles", titles), sSet("tc_lives", lives)]).then(function(){ return posterOf(ach, fresh.length ? s.name : ""); });
  });
}
var lastAch = null;
function renderAchList(ach, fresh){
  lastAch = { ach: ach, fresh: fresh };
  $("endAch").innerHTML = D.ACHIEVEMENTS.map(function(a){
    var cls = fresh.indexOf(a.k) >= 0 ? "new" : ach[a.k] ? "got" : "";
    return '<span class="' + cls + '" title="' + esc(TC.nm(a, "d")) + '">' + (cls ? (a.e || "🏅") + " " : "🔒 ") + esc(achNm(a, G && G.country)) + (cls === "new" ? Z(" · 新", " · new") : "") + '</span>';
  }).join("");
  var gotN = D.ACHIEVEMENTS.filter(function(a){ return ach[a.k]; }).length;
  var lf = D.ACHIEVEMENTS.length - gotN; $("achPoster").textContent = lf ? Z("🎁 还差 " + lf + " 个，集齐全部成就解锁限定海报", "🎁 " + lf + " to go: unlock every achievement to get the limited poster") : Z("🎁 全成就达成！限定海报可以在开始页的「生涯档案」里随时查看和保存", "🎁 Every achievement unlocked! Find your limited poster any time under Career archive on the start page");
  $("achCount").textContent = Z("已解锁 " + gotN + " / " + D.ACHIEVEMENTS.length + (fresh.length ? "，本局新增 " + fresh.length + " 个" : ""),
    gotN + " / " + D.ACHIEVEMENTS.length + " unlocked" + (fresh.length ? ", " + fresh.length + " new this career" : ""));
}
var REWARD_ON = true, RETAIN_ON = false, rewardMt = null;
function yrAge(s, w){ return w.a || w.y - s.birthYear; }
function momentsOf(s){
  var dbl = s.dblMode === "double", L = [], W = (s.wins || []), add = function(a, e, t, p){ if(a) L.push({ a: Math.floor(a), e: e, t: t, p: p }); };
  var first = function(test){ var b = null; W.forEach(function(w){ if(test(w) && (!b || w.y < b.y)) b = w; }); return b; };
  var last = function(test){ var b = null; W.forEach(function(w){ if(test(w) && (!b || w.y >= b.y)) b = w; }); return b; };
  var mine = function(w){ return !w.d === !dbl; }, dz = dbl ? Z("双打", "doubles ") : "";
  var js = first(function(w){ return w.lv === "JSLAM"; }); if(js) add(yrAge(s, js), "🌱", Z("拿下青少年大满贯", "Won a junior Slam"), 4);
  if(s.tt.NCAA) add(21, "🎓", Z("拿下全美大学冠军", "Won the NCAA title"), 3);
  var t1 = first(function(w){ return mine(w) && /^(SLAM|T1000|T500|T250|FINALS)$/.test(w.lv); }), s1 = first(function(w){ return mine(w) && w.lv === "SLAM"; }), s9 = last(function(w){ return mine(w) && w.lv === "SLAM"; });
  if(t1 && t1 !== s1) add(yrAge(s, t1), "🏆", Z("第一座巡回赛" + dz + "冠军", "First tour " + dz + "title"), 5);
  var sn = function(w){ var i = D.SLAM_ZH.indexOf(w.n); return i >= 0 ? slamN(i) : w.n; }, sc = dbl ? s.dslams : s.slamCount;
  if(s1) add(yrAge(s, s1), "🎾", Z("第一座" + dz + "大满贯：" + sn(s1), "First " + dz + "Slam: " + sn(s1)), 9);
  var p1 = first(function(w){ return !w.d && !/^(SLAM|T1000|T500|T250|FINALS|JSLAM|J\d+)$/.test(w.lv); }); if(p1 && !dbl && !s.slamCount) add(yrAge(s, p1), "🥉", Z("第一座职业冠军", "First pro title"), 2);
  if(!dbl && s.best) add(s.bestAge, s.best === 1 ? "👑" : "📈", s.best === 1 ? Z("登上世界第一", "Became world No. 1") : Z("升到世界第 " + s.best + (s.best > 100 ? "，生涯最高" : ""), "Reached world No. " + s.best), 8);
  if(!dbl && s.careerSlam) add(s.careerSlam - s.birthYear, "💎", Z("集齐四大满贯", "Completed the Career Grand Slam"), 8);
  if(!dbl && s.masters) add(s.masters - s.birthYear, "🏅", Z("集齐全部 1000 赛", "Won every 1000-level event"), 7);
  var med = (dbl ? s.dmedals : s.medals) || [], mo = ["金牌", "银牌", "铜牌"], m0 = med.slice().sort(function(a, b){ return mo.indexOf(a.m) - mo.indexOf(b.m); })[0];
  if(m0) add(m0.a || m0.y - s.birthYear, { "金牌": "🥇", "银牌": "🥈", "铜牌": "🥉" }[m0.m], Z(TC.olyTag(m0.y).replace(/^\d+ ?/, "") + "奥运" + dz + m0.m, "Olympic " + dz + TC.medalNm(m0.m)), m0.m === "金牌" ? 8 : 6);
  if(s.megaSum) add(s.megaAge, "💰", Z("签下 " + Math.round(s.megaSum / 1e4).toLocaleString("en-US") + " 万美元大合同", "Signed for $" + Math.round(s.megaSum / 1e6) + " million"), 6);
  if(s9 && s9 !== s1 && yrAge(s, s9) >= 33) add(yrAge(s, s9), "🔥", Z("还在拿" + dz + "大满贯（第 " + sc + " 座）", "Still winning " + dz + "Slams (No. " + sc + ")"), 7);
  add(s.retireAge, "🎬", Z(s.hof.inducted ? "退役，五年后入选名人堂" : "告别赛场", s.hof.inducted ? "Retired; Hall of Fame five years later" : "Said goodbye to tennis"), 10);
  return L;
}
function topMoments(L, n){ return L.slice().sort(function(a, b){ return b.p - a.p; }).slice(0, n).sort(function(a, b){ return a.a - b.a || a.p - b.p; }); }
var ACH_RANK = ["hero", "dblCareer", "goldSlam", "masters", "slam10", "triple", "ageless", "olyGold", "career", "pioneer", "crownless", "allSurf", "horse", "couple", "teamCup", "scout", "city5", "threeRU", "decade", "gala", "comeback", "no1", "hof", "finals", "giver", "jet", "forty", "transfer", "pastLife", "giant", "rival", "slam", "dslam", "ncaa", "junior", "dblTop10", "top10", "tourTitle", "top100", "firstTrophy"];
function shareAch(s){
  var got = achievementsOf(s), n = Object.keys(got).length, hide = { slam: got.slam10 || got.career, career: got.goldSlam || got.dblCareer, top10: got.no1, top100: got.top10, firstTrophy: got.tourTitle, tourTitle: got.slam, dblTop10: got.dslam };
  return { n: n, list: ACH_RANK.filter(function(k){ return got[k] && !hide[k] && k !== "threeRU" && k !== "comeback"; }).map(function(k){ var a = D.ACHIEVEMENTS.filter(function(x){ return x.k === k; })[0]; return { e: a.e, t: k === "masters" ? s.mastersNm : achNm(a, G.country) }; }) };
}
function featLine(k, s){
  var g = G, L = g.lf || {}, W = s.wins || [], sl = W.filter(function(w){ return w.lv === "SLAM" && !w.d; }), last = sl.reduce(function(a, w){ return !a || w.y >= a.y ? w : a; }, null), first = sl.reduce(function(a, w){ return !a || w.y < a.y ? w : a; }, null), rv = (s.rivals || {}).rival;
  var sn = function(w){ var i = D.SLAM_ZH.indexOf(w.n); return i >= 0 ? slamN(i) : w.n; }, cb = TC.life && TC.life.cityBest(g), cn = cb && (TC.isEn() ? D.cityName(cb.n) : cb.n), age = function(y){ return y - s.birthYear; }, bl = g.flags.beatLegend, hs = g.flags.horse, t0 = L.tm && L.tm.t[0];
  switch(k){
    case "calSlam": return Z("同一年里，四座大满贯奖杯全都捧了回来。", "All four Slam trophies in a single year.");
    case "hero": return Z("奥运单打、双打金牌，加上混合团体和国家队的冠军，一样不少。", "Olympic gold in singles and doubles, the mixed team title and the national team title: the full set.");
    case "dblCareer": return Z("四大满贯的单打和双打冠军全部集齐，能做到的人屈指可数。", "Every Slam won in both singles and doubles. Hardly anyone ever does that.");
    case "goldSlam": return Z("四大满贯加上奥运金牌，拼成了一套金满贯。", "All four Slams plus Olympic gold: a Career Golden Slam.");
    case "masters": return Z("全部 " + s.m1000All + " 站 1000 赛都拿过冠军，集齐「" + s.mastersNm + "」。", "Won all " + s.m1000All + " of the 1000-level events: the " + s.mastersNm + ".");
    case "slam10": return Z(s.slamCount + " 座单打大满贯，走进了十冠王的行列。", s.slamCount + " singles Slams, and a place in the ten-Slam club.");
    case "triple": return Z("单打、双打、混双，三条线都捧过大满贯奖杯。", "Slam trophies in singles, doubles and mixed.");
    case "ageless": return last ? Z(Math.floor(yrAge(s, last)) + " 岁还捧起了" + sn(last) + "的奖杯，时间拿你没办法。", "Still lifting the " + sn(last) + " trophy at " + Math.floor(yrAge(s, last)) + ".") : "";
    case "olyGold": return Z("站上奥运最高领奖台，把单打金牌带回了家。", "Stood on top of the Olympic podium and took the singles gold home.");
    case "career": return Z((s.careerSlam ? age(s.careerSlam) + " 岁" : "") + "集齐四大满贯，每一座奖杯都有了位置。", "Completed the Career Grand Slam" + (s.careerSlam ? " at " + age(s.careerSlam) : "") + ".");
    case "pioneer": return Z("来自一个很少出网球选手的地方，硬是闯进了世界前 100。", "From a place that hardly ever produced tennis pros, all the way into the top 100.");
    case "crownless": return Z("一座大满贯都还没有，就先登上了世界第一。", "Reached world No. 1 before ever winning a Slam.");
    case "allSurf": return Z("硬地、红土、草地，三种场地都拿过大满贯。", "A Slam champion on hard court, clay and grass.");
    case "horse": return hs ? Z(hs.y + " 年" + hs.n + "，从资格赛一路打进 16 强，爆冷赢了种子 " + hs.o + "。", hs.y + " " + hs.n + ": from qualifying to the last 16, upsetting seeded " + hs.o + ".") : "";
    case "couple": return Z("和另一半并肩上场，一起捧起了冠军奖杯。", "Won a title side by side with your partner in life.");
    case "teamCup": return t0 ? TC.rt(g, Z(t0.y + " 年，和国家队的队友一起捧起" + TC.life.teamName(t0.k) + "的奖杯。", "Lifted the " + TC.life.teamName(t0.k) + " trophy with the national team in " + t0.y + ".")) : "";
    case "scout": return Z("一位名不见经传的教练，因为你成了名帅。", "An unknown coach became a star because of you.");
    case "city5": return cb ? Z("在" + cn + "赢了 " + cb.k + " 次，那里几乎成了你的主场。", cb.k + " titles " + (D.SLAM_ZH.indexOf(cb.n) >= 0 ? (/^Wimb/.test(cn) ? "at " : "at the ") : "in ") + cn + ". It might as well have been your home court.") : "";
    case "decade": return Z("和同一位教练并肩走了十年以上。", "More than ten years with the same coach.");
    case "gala": return Z("一生拿过 " + (L.aw || []).length + " 个年度奖项，颁奖礼上的老熟人。", (L.aw || []).length + " season awards. A regular at the gala.");
    case "no1": return Z(s.wk1 ? "在世界第一的位置上坐了 " + s.wk1 + " 周。" : "登上了世界第一。", s.wk1 ? s.wk1 + " week" + (s.wk1 > 1 ? "s" : "") + " at world No. 1." : "Reached world No. 1.");
    case "hof": return Z("退役五年后，名字刻进了名人堂。", "Five years after retiring, your name went up in the Hall of Fame.");
    case "finals": return Z((s.tt.FINALS > 1 ? s.tt.FINALS + " 次拿下" : "拿下过") + "年终总决赛，赢的都是当年最强的那几个人。", s.tt.FINALS + " Year-End Finals title" + (s.tt.FINALS > 1 ? "s" : "") + ", against the best of the season.");
    case "giver": return Z("办了慈善基金，又开了网球学院，让更多孩子拿起球拍。", "Started a foundation and an academy, and put rackets in a lot of kids' hands.");
    case "forty": return Z(s.retireAge + " 岁才放下球拍。", "Didn't put the racket down until " + s.retireAge + ".");
    case "transfer": return s.nation0 ? Z("换过一次国籍，在新的国家重新出发。", "Changed flags once, and started over in a new country.") : "";
    case "pastLife": return Z("在赛场上，遇到了上一局的自己。", "Came face to face with your past life across the net.");
    case "giant": return bl ? Z(bl.y + " 年，赢了一代名将 " + bl.n + "。", "Beat the legendary " + bl.n + " in " + bl.y + ".") : "";
    case "rival": return rv ? Z("和宿敌 " + rv.n + " 打了 " + rv.t + " 场，" + rv.w + " 胜 " + rv.l + " 负，纠缠了整个生涯。", rv.t + " matches with your rival " + rv.n + " (" + rv.w + "–" + rv.l + "), a whole career long.") : "";
    case "slam": return first ? Z(Math.floor(yrAge(s, first)) + " 岁那年，在" + sn(first) + "捧起第一座大满贯。", "Your first Slam came at " + sn(first) + ", aged " + Math.floor(yrAge(s, first)) + ".") : "";
    case "dslam": return Z((s.dblMode === "double" ? "" : "双打也没落下，") + "拿过 " + s.dslams + " 座双打大满贯。", s.dslams + " doubles Slam" + (s.dslams > 1 ? "s" : "") + (s.dblMode === "double" ? "." : " too."));
    case "ncaa": return Z("大学时拿过全美冠军。", "National college champion.");
    case "junior": return Z("少年时就捧过青少年大满贯。", "Already a junior Slam champion as a teenager.");
    case "top10": return Z("最高世界第 " + s.best + "，站进了十大高手的行列。", "Peaked at No. " + s.best + ", one of the ten best in the world.");
    case "tourTitle": return Z("拿过 " + s.titles + " 个巡回赛冠军。", s.titles + " tour title" + (s.titles > 1 ? "s" : "") + ".");
    case "top100": return Z("闯进了世界前 100，最高第 " + s.best + "。", "Made the world top 100, peaking at No. " + s.best + ".");
  }
  return "";
}
function featsOf(s, skip){
  var got = achievementsOf(s); if(s.calSlam) got.calSlam = 1; if(s.golden) got.calSlam = 1;
  var hide = { slam: got.slam10 || got.career, career: got.goldSlam || got.dblCareer, olyGold: got.goldSlam, allSurf: got.career, no1: got.crownless, top10: got.no1, top100: got.top10, tourTitle: got.slam, dslam: got.triple || got.dblCareer, teamCup: got.hero };
  return ["calSlam"].concat(ACH_RANK).filter(function(k){ return got[k] && !hide[k] && !(skip && skip[k]); }).map(function(k){ var a = D.ACHIEVEMENTS.filter(function(x){ return x.k === k; })[0]; return { k: k, e: a ? a.e : "🏆", t: featLine(k, s) }; }).filter(function(x){ return x.t; });
}
var IN_LEAD = { slam: 1, slam10: 1, olyGold: 1, no1: 1, top10: 1, top100: 1, tourTitle: 1 };
function dareOf(s){
  var dbl = s.dblMode === "double", n = dbl ? s.dslams || 0 : s.slamCount, cnt = dbl ? s.dslamN || [0, 0, 0, 0] : slamCounts(s), b = dbl ? s.dbest : s.best, top = Math.max.apply(null, dbl ? s.dslamBest || [-1] : s.slamBest);
  var miss = [0, 1, 2, 3].filter(function(i){ return !cnt[i]; }).map(slamN);
  if(n && miss.length === 1) return Z("就差" + miss[0] + "，谁来帮我圆满？", "Only " + miss[0] + " missing. Can you get it?");
  if(n >= 5) return Z("谁能超过我的 " + n + " 冠？", "Who can beat my " + n + " Slams?");
  if(n && miss.length === 2) return Z("还差" + miss.join("和") + "，你能集齐吗？", "Still missing " + miss.join(" and ") + ". Can you do it?");
  if(n) return Z("你能比我多拿一座大满贯吗？", "Can you win one more Slam than me?");
  if(top === 6) return Z("就输在决赛，你能赢下来吗？", "I lost in the final. Can you win it?");
  if(b && b <= 10) return Z("前十有了，大满贯就靠你了！", "Top 10, no Slam. Your turn?");
  if(b && b <= 100) return Z("你能打进世界前十吗？", "Can you crack the top 10?");
  return Z("换你来，能走多远？", "Your turn. How far can you go?");
}
function endExtra(s){
  if(s.lf && TC.life) s.lf.digest = TC.life.digest(G, featsOf(s, IN_LEAD).map(function(x){ return x.t; }));
  return { highlights: highlights(), moments: topMoments(momentsOf(s), 7), ach: shareAch(s), dare: dareOf(s), rarity: rarityText(s), slamNames: [0, 1, 2, 3].map(slamN), slamCounts: slamCounts(s) }; }
function endGame(){
  setPaused(true); closeModal();
  var s = TC.summary(G);
  endData = { s: s, extra: endExtra(s), cards: [], cur: 0, ready: false };
  hubReset(G); $("foldEndHub").open = true; $("endHubTabs")._h = $("endHubBody")._h = null;
  fillEndTexts();
  show("vEnd");
  var rec = { name: s.name, country: s.country, gender: s.gender, best: s.best, slams: s.slamCount, titles: s.titles, prize: Math.round(s.prize),
              retire: s.retireAge, title: s.title, score: s.score, y: G.year, code: G.startCode || null, replay: G.replay ? 1 : 0 };
  var hid = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), snap = null;
  try { snap = hubSnap(G, s); } catch(e){ if(window.console) console.warn("snap", e); }
  var hofP = (snap ? sSet("tc_hub_" + hid, snap).catch(function(){ return false; }) : Promise.resolve(false)).then(function(ok){ if(ok) rec.id = hid; return sGet("tc_archive"); }).then(function(a){
    a = Array.isArray(a) ? a : []; a.unshift(rec);
    a.slice(10).forEach(function(x){ if(x && x.id) sRemove("tc_hub_" + x.id); });
    a = a.slice(0, 10);
    return sSet("tc_archive", a);
  }).then(function(){ return G.replay ? null : sGet("tc_hof"); }).then(function(h){
    if(G.replay) return;
    h = Array.isArray(h) ? h : []; h.push(rec); h.sort(function(x, y){ return y.score - x.score; }); h = h.slice(0, 10);
    return sSet("tc_hof", h);
  });
  sRemove("tc_save");
  var good = (s.best && s.best <= 100) || s.titles > 0 || (s.dblMode === "double" && s.dbest && s.dbest <= 100);
  if(!G.replay) sGet("tc_pity").then(function(n){ return sSet("tc_pity", good ? 0 : Math.min(5, (typeof n === "number" ? n : 0) + 1)); });
  endData.hooks = renderHooks(s).catch(function(){ return null; });
  var replay = !!G.replay, who = { name: s.name, cty: G.country };
  hofP.then(function(){
    if(replay) showLocalHof($("endBoard"), Z("这是用开局码开的重玩局，成绩不计入排行榜和名人堂。下面是你的本地名人堂。", "This was a replay from a start code, so it doesn't count toward the leaderboard or Hall of Fame. Here's your local Hall of Fame."));
    else submitAndShowBoard(s.score, who);
  });
  $("btnShare").classList.add("hidden"); $("btnComment").classList.add("hidden");
  if(!WEB){
    toolFor(9530, "share").then(function(mt){ $("btnShare").classList.toggle("hidden", !mt); });
    toolFor(9490, "interactionOpenApi").then(function(mt){ $("btnComment").classList.toggle("hidden", !mt); });
  }
  $("btnReward").classList.add("hidden");
  rewardMt = null;
  if(REWARD_ON && !WEB){
    toolFor(9533, "rewardAuthor").then(function(mt){ rewardMt = mt; $("btnReward").classList.toggle("hidden", !mt); });
    if(RETAIN_ON) toolFor(9533, "setCloseRetentionEnabled").then(function(mt){ if(mt) return mt.setCloseRetentionEnabled({ enabled: true }); }).catch(function(){});
  }
  setTimeout(buildCards, 30);
}
function replayChip(on){ return on ? ' <span class="rtag">' + Z("开局码重玩", "Start-code replay") + '</span>' : ""; }
function replayLine(s){ return s.replay ? Z("这局是用开局码重玩的", "Replayed from a start code") : ""; }
function fillEndTexts(){
  var s = endData.s;
  $("endSub").innerHTML = esc(s.name + " · " + s.title + (s.hof.inducted ? Z(" · 名人堂", " · Hall of Fame") : "")) + replayChip(s.replay);
  $("endCode").textContent = G.startCode ? Z("开局码 ", "Start code ") + G.startCode + (G.replay ? Z(" · 不计入排行榜", " · not ranked") : (WEB ? Z(" · 发给朋友，可以玩同一个开局", " · share it so friends can play the same start") : Z(" · 输入这个码，可以重玩同一个开局", " · enter this code to replay the same start"))) : "";
  renderEndStats(s); renderEndHub(); renderAfter(s);
  $("endFeats").innerHTML = featsOf(s).slice(0, 8).map(function(x){ return '<div class="feat"><em>' + x.e + '</em><span>' + esc(x.t) + '</span></div>'; }).join("");
  setEndStatus("", "");
  $("cardTabs").innerHTML = ""; $("cardStrip").innerHTML = '<p class="muted small">' + Z('正在生成分享卡…', 'Making your share cards…') + '</p>'; $("cardStrip").style.height = "";
  $("shareInvite").textContent = WEB ? inviteText(s) : Z("这一局的生涯做成了图片，可以保存或发笔记。", "This career is ready as images. Save them or post a note.");
  $("endNear").textContent = nearMiss(s);
  if(WEB && WEB.socialRow) WEB.socialRow({ lang: TC.lang, text: shortText(s), title: noteTitle(s), status: setEndStatus,
    cover: function(){ if(notReady()) return null; var c = endData.cover || endData.cards[0]; return { url: c.url, name: fileName(c) }; } });
}
function relabelEnd(){
  if(!G || !endData) return;
  endData.s = TC.summary(G); endData.extra = endExtra(endData.s); endData.cards = []; endData.ready = false; endData.cur = 0;
  fillEndTexts();
  if(lastAch) renderAchList(lastAch.ach, lastAch.fresh);
  setTimeout(buildCards, 30);
}
function shortText(s){
  var dbl = s.dblMode === "double", n = dbl ? s.dslams || 0 : s.slamCount, b = dbl ? s.dbest : s.best, dz = dbl ? Z("双打", "doubles ") : "", g = Z("《网球生涯模拟器》", "My Tennis Career");
  var a = !dbl && (s.golden || s.calSlam) ? Z("我在" + g + "一年包揽四大满贯", "I won all four Slams in one year in " + g)
    : n ? Z("我在" + g + "拿了 " + n + " 座" + dz + "大满贯", "I won " + n + " " + dz + "Slam" + (n > 1 ? "s" : "") + " in " + g)
    : b ? Z("我在" + g + "打到" + dz + "世界第 " + b, "I reached " + dz + "world No. " + b + " in " + g)
    : Z("我在" + g + "打完了一生，没拿到世界排名", "I played a whole career in " + g + " and never got a ranking");
  return a + (s.replay ? Z("（开局码重玩）", " (start-code replay)") : "") + " 🎾 " + dareOf(s);
}
function inviteText(s){ return "👇 " + Z("晒出来问问朋友：", "Share it and ask your friends: ") + dareOf(s); }
function cardLabel(it){ return TC.isEn() && it.en ? it.en : it.zh; }
function buildCards(){
  var list = TC.cardList(endData.s), i = 0, mine = endData, run = mine.run = (mine.run || 0) + 1; mine.cards = []; mine.ready = false; mine.posterDone = 0;
  (function next(){
    if(endData !== mine || mine.run !== run || mine.cards === null) return;
    if(i >= list.length && !mine.posterDone){
      mine.posterDone = 1;
      (mine.hooks || Promise.resolve(null)).then(function(p){ if(endData !== mine || mine.run !== run) return; if(p && p.isNew){ try { mine.cards.unshift(posterCard(p)); } catch(e){ if(window.console) console.warn("poster", e); } } next(); });
      return;
    }
    if(i >= list.length){ endData.ready = true; endData.cover = makeCover(endData); renderCardStrip(); prepareSave(); setEndStatus("ok", Z("已生成 " + endData.cards.length + " 张分享卡，左右滑动查看。", endData.cards.length + " share cards ready — swipe to browse.")); return; }
    var it = list[i++];
    setEndStatus("", Z("正在生成分享卡 " + i + "/" + list.length + "：", "Making share card " + i + "/" + list.length + ": ") + cardLabel(it) + "…");
    try {
      var cv = TC.drawShareCard(it.k, endData.s, endData.extra);
      endData.cards.push({ k: it.k, zh: cardLabel(it), url: cv.toDataURL("image/jpeg", 0.9), w: cv.width, h: cv.height, ref: null });
    } catch(e){ if(window.console) console.warn("card " + it.k, e); }
    setTimeout(next, 16);
  })();
}
function makeCover(d){
  try { var cv = TC.drawShareCard("cover", d.s, d.extra); return { k: "cover", zh: Z("封面", "Cover"), url: cv.toDataURL("image/jpeg", 0.9), w: cv.width, h: cv.height, ref: null }; }
  catch(e){ if(window.console) console.warn("cover", e); return null; }
}
function postCards(){ return (endData.cover ? [endData.cover] : []).concat(endData.cards).slice(0, 18); }
function renderCardStrip(){
  var cards = endData.cards, strip = $("cardStrip");
  if(!cards.length){ strip.innerHTML = '<p class="muted small">' + Z('分享卡生成失败，请重新打开再试。', 'Could not make the share cards — please reopen and try again.') + '</p>'; return; }
  strip.innerHTML = cards.map(function(c, i){ return '<img src="' + c.url + '" alt="' + esc(c.zh) + '" data-i="' + i + '" />'; }).join("");
  $("cardTabs").innerHTML = cards.map(function(c, i){ return '<button data-i="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>' + esc(c.zh) + '</button>'; }).join("");
  $("cardHint").textContent = cards.length > 1 ? (WEB ? Z("左右滑动查看 " + cards.length + " 张分享卡", "Swipe to see all " + cards.length + " share cards") : Z("左右滑动查看 " + cards.length + " 张分享卡；「发笔记」会一起带上，并自动加一张专属封面", "Swipe to see all " + cards.length + " cards; \"Post a note\" includes them all")) : "";
  endData.cur = 0;
  Array.prototype.forEach.call(strip.querySelectorAll("img"), function(im){ im.addEventListener("load", fitStrip); });
  fitStrip();
}
function setCard(i){
  endData.cur = i;
  Array.prototype.forEach.call($("cardTabs").children, function(b, k){ b.classList.toggle("on", k === i); });
  fitStrip();
}
function fitStrip(){
  var strip = $("cardStrip"), img = strip.children[endData ? endData.cur : 0];
  if(img && img.tagName === "IMG" && img.clientHeight) strip.style.height = img.clientHeight + "px";
}
function curCard(){ return endData && endData.cards[endData.cur] || (endData && endData.cards[0]); }
function setEndStatus(kind, msg){ var e = $("endStatus"); e.className = "status " + (kind || ""); e.textContent = msg; }
function cardRef(card){
  if(card.ref) return Promise.resolve(card.ref);
  return toolFor(0, "writeTempFile").then(function(mt){
    if(!mt) return card.url;
    return mt.writeTempFile({ data: card.url }).then(function(r){ card.ref = r && r.filePath ? r.filePath : card.url; return card.ref; }, function(){ return card.url; });
  });
}
function fileName(card, i){ return "tennis-career-" + (endData.s.name || "player").replace(/[^\w一-龥-]+/g, "_") + "-" + (i !== undefined ? (i + 1) + "-" : "") + card.k + ".jpg"; }
function notReady(){ if(!endData || !endData.ready || !endData.cards.length){ setEndStatus("", Z("分享卡还在生成，请稍等一下。", "Share cards are still being made — one moment.")); return true; } return false; }
function notInApp(){ setEndStatus("err", Z("需要在小红书 App 中打开本小工具才能使用此功能（或客户端版本过低）。长按图片也可以截图保存。", "This needs the Xiaohongshu app (or a newer version). You can also long-press the image to save it.")); }
var PERM_HINT = function(){ return Z("如果拒绝过相册权限，请到系统设置里允许后再试。", "If you denied photo access before, allow it in system settings and try again."); };
var saveMt = null, refsReady = false;
function prepareSave(){
  saveMt = null; refsReady = false; commentMt = null;
  if(WEB || !endData) return;
  var mine = endData;
  toolFor(9420, "saveImageToPhotosAlbum").then(function(mt){ if(endData === mine) saveMt = mt; });
  toolFor(9490, "interactionOpenApi").then(function(mt){ if(endData === mine) commentMt = mt; });
  var chain = Promise.resolve();
  (mine.cover ? [mine.cover] : []).concat(mine.cards).forEach(function(c){ chain = chain.then(function(){ return cardRef(c); }); });
  chain.then(function(){ if(endData === mine) refsReady = true; });
}
function savePending(){ setEndStatus("", Z("图片还在准备，请稍等一两秒再点。", "Images are still being prepared — tap again in a second.")); }
function saveImage(){
  if(notReady()) return;
  var card = curCard();
  if(WEB){ WEB.download(card.url, fileName(card)); setEndStatus("ok", Z("✅ 已下载「" + card.zh + "」（" + card.w + "×" + card.h + "）。手机上如果没有自动保存，可以长按图片保存。", "✅ Downloaded \"" + card.zh + "\" (" + card.w + "×" + card.h + "). On a phone you can also long-press the image to save it.")); return; }
  if(!saveMt){ notInApp(); return; }
  if(!card.ref){ savePending(); return; }
  setEndStatus("", Z("正在保存「" + card.zh + "」…", "Saving \"" + card.zh + "\"…"));
  saveMt.saveImageToPhotosAlbum({ filePath: card.ref }).then(function(){
    setEndStatus("ok", Z("✅ 已保存「" + card.zh + "」到系统相册（" + card.w + "×" + card.h + "）。", "✅ Saved \"" + card.zh + "\" to your photos (" + card.w + "×" + card.h + ")."));
  }, function(err){ setEndStatus("err", Z("保存失败：", "Save failed: ") + errText(err) + Z("。", ". ") + PERM_HINT()); });
}
var savingAll = false;
function saveAll(){
  if(notReady() || savingAll) return;
  var cards = endData.cards, ok = 0, fails = [];
  if(WEB){
    savingAll = true;
    cards.forEach(function(card, i){ setTimeout(function(){ WEB.download(card.url, fileName(card, i)); if(i === cards.length - 1){ savingAll = false; setEndStatus("ok", Z("✅ 已开始下载 " + cards.length + " 张分享卡。如果浏览器拦截了多文件下载，请允许后再点一次。", "✅ Downloading " + cards.length + " share cards. If your browser blocks multiple downloads, allow it and tap again.")); } }, i * 400); });
    return;
  }
  if(!saveMt){ notInApp(); return; }
  if(!refsReady){ savePending(); return; }
  savingAll = true; $("btnSaveAll").disabled = true; $("barSave").disabled = true;
  setEndStatus("", Z("正在保存 " + cards.length + " 张分享卡…", "Saving " + cards.length + " share cards…"));
  var jobs = [];
  for(var i = 0; i < cards.length; i++){
    jobs.push(saveMt.saveImageToPhotosAlbum({ filePath: cards[i].ref }).then(function(){ ok++; }, (function(card){ return function(err){ fails.push(card.zh + " (" + errText(err) + ")"); }; })(cards[i])));
  }
  Promise.all(jobs).then(function(){
    if(!fails.length) setEndStatus("ok", Z("✅ 已保存 " + ok + "/" + cards.length + " 张到系统相册。", "✅ Saved " + ok + "/" + cards.length + " to your photos."));
    else setEndStatus("err", Z("已保存 " + ok + "/" + cards.length + " 张；没保存成功的：" + fails.join("、") + "。", "Saved " + ok + "/" + cards.length + "; failed: " + fails.join(", ") + ". ") + PERM_HINT());
    savingAll = false; $("btnSaveAll").disabled = false; $("barSave").disabled = false;
  });
}
function pickOne(a){ return a[Math.floor(Math.random() * a.length)]; }
function storyOf(s){
  var dbl = s.dblMode === "double", n = dbl ? s.dslams || 0 : s.slamCount, b = dbl ? s.dbest : s.best, yrs = s.retireAge - 12, up = !dbl && s.bestAge ? Math.max(1, Math.floor(s.bestAge) - 12) : 0, top = Math.max.apply(null, dbl ? s.dslamBest || [-1] : s.slamBest);
  var dz = dbl ? Z("双打", "doubles ") : "", f = (s.wins || []).filter(function(w){ return w.lv === "SLAM" && !w.d === !dbl; }).sort(function(x, y){ return x.y - y.y; })[0], fa = f ? Math.floor(yrAge(s, f)) : 0;
  var fi = f ? D.SLAM_ZH.indexOf(f.n) : -1, fn = (fi >= 0 ? slamN(fi) : Z("大满贯", "Slam")) + (dbl ? Z("双打", " doubles") : ""), pl = function(k, w){ return k + " " + w + (k > 1 ? "s" : ""); };
  if(!dbl && (s.golden || s.calSlam)) return [[Z("一年包揽四大满贯，我不敢信😭", "All four Slams in one year 😭"), Z("年度全满贯，真的被我打出来了", "I actually won the calendar Slam")],
    [Z("同一年，四座大满贯全是我的，现在手还在抖。", "All four Slams, same year, all mine. My hands are still shaking.")]];
  if(n >= 10) return [[Z(n + " 座" + dz + "大满贯，奖杯柜满了🏆", n + " " + dz + "Slams. GOAT? 🐐"), Z("从 12 岁练到 " + n + " 座" + dz + "大满贯", "From age 12 to " + n + " " + dz + "Slams")],
    [Z("本来只想随便玩一局，结果一不小心拿了 " + n + " 座" + dz + "大满贯。", "I only meant to play one quick career. I ended up with " + n + " " + dz + "Slams."), Z("奖杯一座接一座，最后停在了 " + n + " 座" + dz + "大满贯。", "One trophy after another, all the way to " + n + " " + dz + "Slams.")]];
  if(n && fa <= 20) return [[Z(fa + " 岁就拿大满贯，天才吧🏆", "A Slam at " + fa + " 🏆"), Z("天才少年的 " + n + " 座" + dz + "大满贯", "Teen prodigy, " + pl(n, dz + "Slam"))],
    [Z(fa + " 岁，别人还在上学，我的球员已经捧起了" + fn + "。", "At " + fa + ", while others were in school, my player was lifting the " + fn + " trophy.")]];
  if(n && fa >= 30) return [[Z(fa + " 岁才拿第一座大满贯，值了", "First Slam at " + fa + ". Worth it."), Z("大器晚成：" + fa + " 岁终于夺冠🏆", "Late bloomer: first Slam at " + fa + " 🏆")],
    [Z("等了 " + (fa - 12) + " 年，" + fa + " 岁那年终于捧起了" + fn + "。", "After " + (fa - 12) + " years of waiting, the " + fn + " trophy finally came at " + fa + ".")]];
  if(n) return [[Z(fa + " 岁，我终于捧起了" + fn + "🏆", "At " + fa + ", I finally won " + fn + " 🏆"), Z("从 12 岁打到 " + n + " 座" + dz + "大满贯", "From age 12 to " + pl(n, dz + "Slam"))],
    [Z("从 12 岁第一次进训练馆，到 " + fa + " 岁捧起" + fn + "，这一路太不容易了。", "From the first practice at 12 to the " + fn + " trophy at " + fa + ": what a ride."), Z("看到「" + fn + "冠军」跳出来的那一刻，我真的喊出来了。", "When the " + fn + " title popped up, I actually shouted.")]];
  if(top === 6) return [[Z("离大满贯就差一场决赛，不甘心", "One final short of a Slam"), Z("输掉大满贯决赛，我缓了很久😭", "I lost a Slam final 😭")],
    [Z("打进了大满贯决赛，最后还是没能捧杯，意难平。", "Made it all the way to a Slam final and came up short. Still not over it.")]];
  if(b === 1) return [[Z("当了" + dz + "世界第一，却没有大满贯", (dbl ? "Doubles No. 1" : "World No. 1") + ", zero Slams")], [Z("登上了" + dz + "世界第一，大满贯却始终差一口气。", "Reached " + dz + "No. 1, but a Slam never came.")]];
  if(b && b <= 10) return [[Z("打到" + dz + "世界第 " + b + "，就差一座大满贯", "Reached " + dz + "No. " + b), up ? Z("练了 " + up + " 年，我打进了世界前十", up + " years to the top 10") : Z("打进双打世界前十，搭档太重要了", "Doubles top 10. Partners matter!")], [Z("从没人认识，到" + dz + "世界第 " + b + (up ? "，用了 " + up + " 年的青春。" : "，这一路全靠坚持。"), "From nobody to " + dz + "world No. " + b + (up ? ", with " + up + " years of youth spent on it." : ". Pure persistence."))]];
  if(b && b <= 100) return [[Z("打进" + dz + "世界前 100，原来这么难", "Top 100 is so hard"), Z("最高" + dz + "世界第 " + b + "，我满足了", dbl ? "Doubles No. " + b + ". I'm happy." : "World No. " + b + ". I'm happy.")], [Z("最高" + dz + "世界第 " + b + "。电视上看不到的名字，也有自己的一生。", "Peaked at " + dz + "No. " + b + ". Not a TV name, but a whole career of its own.")]];
  if(b) return [[Z("打了 " + yrs + " 年，最高世界第 " + b, yrs + " years, career-high No. " + b), Z("没打出来，但我打完了这一生", "Didn't make it big. Finished anyway.")], [Z("练了 " + yrs + " 年，最高世界第 " + b + "。没能出名，但每一站都认真打了。", yrs + " years of work, career-high No. " + b + ". Never famous, but every event counted.")]];
  return [[Z("打了 " + yrs + " 年球，没拿到世界排名", yrs + " years, no ranking"), Z("原来当职业球员这么难😂", "Going pro is this hard 😂")], [Z("12 岁就开始练，最后连世界排名都没有。原来职业网球这么难。", "Started at 12 and never even got a ranking. Pro tennis is brutal.")]];
}
function rareTitles(s){
  var F = featsOf(s), cb = TC.life && TC.life.cityBest(G), T = {
    hero: Z("奥运金牌和国家队冠军，我全拿齐了", "Olympic gold and the team titles: all of them"), dblCareer: Z("单打双打，四大满贯我全集齐了", "Every Slam, singles and doubles"), goldSlam: Z("金满贯！最后一块拼图是奥运金牌🥇", "Career Golden Slam 🥇"),
    masters: Z("所有 1000 赛都拿过冠军，太难了", "I've won every 1000-level event"), triple: Z("单打双打混双，我都拿过大满贯", "Slams in singles, doubles and mixed"), ageless: Z("35 岁以后，我又拿了大满贯", "A Slam after 35"), crownless: Z("没拿过大满贯，我先成了世界第一", "World No. 1 before my first Slam"),
    horse: Z("从资格赛一路打进大满贯 16 强", "From qualifying to the last 16 of a Slam"), couple: Z("和另一半一起拿了冠军💞", "Won a title with my partner 💞"), pioneer: Z("家乡没人打网球，我打进了世界前百", "Nobody plays tennis back home. I made the top 100"), city5: cb ? Z("同一座城市，我赢了 " + cb.k + " 次", "Same city, " + cb.k + " titles") : "" };
  return F.slice(0, 3).map(function(x){ return T[x.k]; }).filter(Boolean);
}
function noteTitle(s){ var rt = rareTitles(s), t = rt.length && Math.random() < 0.6 ? pickOne(rt) : pickOne(storyOf(s)[0]); return TC.isEn() ? t : Array.from(t).slice(0, 20).join(""); }
function noteContent(s, withTags){
  var x = endData.extra, L = [], rv = (s.rivals || {}).rival;
  L.push(pickOne(storyOf(s)[1]));
  var mm = topMoments(x.moments.filter(function(m){ return m.e !== "💰"; }), 5), mt = mm.map(function(m){ return m.e; }).join("");
  var fs = featsOf(s, { slam: 1, slam10: 1, top10: 1, top100: 1, tourTitle: 1, hof: 1, no1: 1, rival: 1, career: mt.indexOf("💎") >= 0, masters: mt.indexOf("🏅") >= 0, olyGold: mt.indexOf("🥇") >= 0, ncaa: mt.indexOf("🎓") >= 0, junior: mt.indexOf("🌱") >= 0 }).slice(0, 3);
  L.push("");
  L.push("🎾 " + s.name + " · " + (s.nation0 ? Z(s.nation0 + "→" + s.country, TC.ctyNmZh(s.nation0) + " → " + s.country) : s.country) + " · " + Z("「" + s.title + "」", "\"" + s.title + "\""));
  if(s.replay) L.push("🔁 " + replayLine(s));
  mm.forEach(function(m){ L.push(m.e + " " + Z(m.a + " 岁，", "Age " + m.a + ": ") + m.t); });
  if(rv && rv.t >= 8) L.push("⚔️ " + Z("和宿敌 " + rv.n + " 打了 " + rv.t + " 场，" + rv.w + " 胜 " + rv.l + " 负", rv.t + " matches against rival " + rv.n + ": " + rv.w + "–" + rv.l));
  if(fs.length){ L.push("", Z("✨ 这一局最难忘的：", "✨ What made this one special:")); fs.forEach(function(f){ L.push(f.e + " " + (TC.isEn() ? f.t.replace(/\byour\b/g, "my").replace(/\bof you\b/g, "of me") : f.t.replace(/你/g, "我"))); }); }
  if(x.ach.n > 3) L.push(Z("✅ 一共解锁了 " + x.ach.n + " 个成就", "✅ " + x.ach.n + " achievements unlocked"));
  if(s.lf && s.lf.after) L.push(s.lf.after.e + " " + Z("退役以后：", "After tennis: ") + s.lf.after.nm);
  L.push("", WEB ? "👉 " + x.dare : Z("你会有一段什么样的网球职业生涯呢？", "What would your tennis career look like?"));
  L.push(Z("从 12 岁第一次拿起球拍开始，练什么、钱怎么花、要不要转职业，每一步都自己选。一局十到三十分钟，走完一个球员的一生。", "It starts at 12 with your first racket: what to train, where the money goes, when to turn pro. Every choice is yours, and a whole career takes 10 to 30 minutes."));
  if(withTags !== false) L.push(Z(WEB ? "#网球 #网球时间到 #网球生涯模拟器 #网球游戏" : "#网球时间到 #网球生涯模拟器 #小红书小工具 #网球游戏 #网球", "#tennis #MyTennisCareer #simulator"));
  L.push(Z("来自 Ben师傅 的网球生涯模拟器 · 娱乐模拟，人物与数据均为虚构或近似值", "My Tennis Career by Ben Shifu · just for fun, all players and stats are fictional or approximate"));
  return L.join("\n").slice(0, 1000);
}
function postNote(){
  if(notReady()) return;
  var btns = [$("btnPost"), $("barPost")];
  var s = endData.s, cards = postCards();
  if(WEB){
    btns.forEach(function(b){ b.disabled = true; });
    WEB.share(cards.map(function(c, i){ return { url: c.url, name: fileName(c, i) }; }), noteTitle(s), noteContent(s)).then(function(r){
      if(r === "shared") setEndStatus("ok", Z("已打开系统分享。", "Share sheet opened."));
      else if(r === "cancel") setEndStatus("", "");
      else {
        saveAll();
        var msg = Z("这个浏览器不能直接分享图片：已为你下载分享卡" + (r === "copied" ? "，文案也已复制，可以直接粘贴。" : "。"), "This browser can't share images directly: the cards are downloading" + (r === "copied" ? " and the caption is copied — just paste it." : "."));
        setEndStatus("ok", msg); setTimeout(function(){ setEndStatus("ok", msg); }, cards.length * 400 + 200);
      }
    }).then(function(){ btns.forEach(function(b){ b.disabled = false; }); });
    return;
  }
  btns.forEach(function(b){ b.disabled = true; });
  toolFor(0, "postNote").then(function(mt){
    if(!mt){ notInApp(); return; }
    setEndStatus("", Z("正在准备 " + cards.length + " 张图片…", "Preparing " + cards.length + " images…"));
    return Promise.all(cards.map(cardRef)).then(function(refs){
      return mt.postNote({ title: noteTitle(s), content: noteContent(s), pageType: "photo_publish", mediaInfo: { image_resources: refs.map(function(r){ return { url: r }; }) } });
    }).then(function(){ setEndStatus("ok", Z("已打开笔记发布页（带上了 " + cards.length + " 张分享卡，可以在发布页删减）。", "Note editor opened with " + cards.length + " share cards (you can remove some there).")); }, function(err){ setEndStatus("err", Z("无法打开发布页：", "Couldn't open the note editor: ") + errText(err)); });
  }).then(function(){ btns.forEach(function(b){ b.disabled = false; }); });
}
function snapshotOf(s){
  return JSON.stringify({ v: 1, n: s.name.slice(0, 24), c: s.country.slice(0, 12), g: s.gender, b: s.best || 0, s: s.slamCount, t: s.titles, r: s.retireAge,
    ti: s.title.slice(0, 16), d: s.dblMode === "double" ? (s.dbest || 0) : 0, ds: s.dslams || 0, h: s.hof.inducted ? 1 : 0 });
}
function factLine(s){
  var dbl = s.dblMode === "double", n = dbl ? s.dslams || 0 : s.slamCount, b = dbl ? s.dbest : s.best, t = dbl ? s.dtt : s.titles, dz = dbl ? Z("双打", "doubles ") : "", pl = function(k, w){ return k + " " + w + (k > 1 ? "s" : ""); };
  return [s.name + Z("「" + s.title + "」", ' "' + s.title + '"'), b ? Z(dz + "最高世界第 " + b, "career-high " + dz + "No. " + b) : Z("没有世界排名", "never ranked"), n ? Z(n + " 座" + dz + "大满贯", pl(n, dz + "Slam")) : "", t ? Z(t + " 个" + dz + "巡回赛冠军", pl(t, dz + "tour title")) : "",
    Z(s.retireAge + " 岁退役", "retired at " + s.retireAge), s.lf && s.lf.after ? Z("退役后：", "now: ") + s.lf.after.nm : "", s.replay ? replayLine(s) : ""].filter(Boolean).join(Z("，", ", ")) + Z("。", ".");
}
var commentMt = null;
function postComment(){
  if(notReady()) return;
  var s = endData.s, card = endData.cover || endData.cards[0];
  if(!commentMt){ notInApp(); return; }
  if(!card.ref || /^data:/.test(card.ref)){ savePending(); return; }
  if(!window.confirm(Z("发到评论区时，小工具会先关闭，再打开评论区。确定吗？", "The app will close and open the comments. Continue?"))) return;
  var line = factLine(s);
  commentMt.interactionOpenApi({ payload: { action: "post_comment", content: line, media_bean: [{ media_type: "image", cover_image_url: card.ref }], miniToolSnapshotInfo: snapshotOf(s) }, saveToAlbum: false }).then(function(r){
    if(r && r.routed === false) setEndStatus("err", Z("评论区没有打开，请稍后再试。", "The comments didn't open — please try again later."));
  }, function(err){ setEndStatus("err", Z("无法打开评论区：", "Couldn't open the comments: ") + errText(err)); });
}
var sharing = false;
function shareImage(){
  if(sharing || notReady()) return; sharing = true;
  var card = curCard();
  toolFor(9530, "share").then(function(mt){
    if(!mt){ notInApp(); return; }
    var fail = function(err){
      var c = err && err.errCode;
      if(c === 15502){ $("btnShare").classList.add("hidden"); setEndStatus("err", Z("当前打开方式不支持「分享给好友」（需要全屏打开），可以改用「发笔记」。", "Sending to friends needs full-screen mode here — try \"Post a note\" instead.")); return; }
      var why = c === 15503 ? Z("今天的分享次数已达上限", "you've hit today's share limit") : c === 15501 ? Z("图片校验失败", "image check failed") : errText(err);
      setEndStatus("err", Z("分享失败：", "Share failed: ") + why + Z("。", "."));
    };
    var ok = function(){ setEndStatus("", Z("已打开分享面板（「" + card.zh + "」仅用于站内私信）。", "Share panel opened (\"" + card.zh + "\" goes to in-app messages only).")); };
    return cardRef(card).then(function(ref){
      return mt.share({ type: "image", image_resource: ref }).then(ok, function(err){
        if(err && err.errCode === 15501 && ref !== card.url) return mt.share({ type: "image", image_resource: card.url }).then(ok, fail);
        fail(err);
      });
    });
  }).then(function(){ sharing = false; }, function(){ sharing = false; });
}
function findSnapshot(o, depth){
  if(!o || typeof o !== "object" || depth > 4) return null;
  for(var k in o){
    if(!Object.prototype.hasOwnProperty.call(o, k)) continue;
    if(k === "miniToolSnapshotInfo") return o[k];
    var r = findSnapshot(o[k], depth + 1); if(r) return r;
  }
  return null;
}
function showPeer(){
  var xhs = window.xhs, mt = xhs && xhs.miniTool;
  var p = xhs && xhs.launchOptions ? Promise.resolve(xhs.launchOptions) : mt && typeof mt.getLaunchOptions === "function" ? Promise.resolve().then(function(){ return mt.getLaunchOptions(); }) : Promise.resolve(null);
  p.then(function(lo){
    var raw = findSnapshot(lo, 0); if(!raw) return;
    var d = typeof raw === "string" ? JSON.parse(raw) : raw;
    if(!d || d.v !== 1 || !d.n) return;
    var el = document.createElement("div"); el.className = "card peer";
    var line = d.d ? Z("双打最高世界第 " + d.d + " · 双打大满贯 " + (d.ds || 0), "Doubles career-high #" + d.d + " · doubles Slams " + (d.ds || 0))
                   : Z("最高世界排名 " + (d.b ? "#" + d.b : "无") + " · 大满贯 " + (d.s || 0) + " 座 · 巡回赛冠军 " + (d.t || 0) + " 个", "Career-high " + (d.b ? "#" + d.b : "unranked") + " · Slams " + (d.s || 0) + " · tour titles " + (d.t || 0));
    el.innerHTML = '<h2>' + Z('💬 评论区里的一段网球生涯', '💬 A tennis career from the comments') + '</h2><p><b>' + esc(d.n) + '</b> (' + esc(d.c || "") + ') · ' + esc(d.ti || "") + '<br>' + esc(line) + ' · ' + Z('退役年龄 ', 'retired at ') + esc(d.r || "—") + (d.h ? Z(' · 🏛 名人堂', ' · 🏛 Hall of Fame') : '') + '</p><button class="btn primary big" id="btnPeerGo" style="margin-top:10px">' + Z('开始我的生涯 →', 'Start my career →') + '</button>';
    var form = document.querySelector("#vStart .form"); form.parentNode.insertBefore(el, form);
    $("btnPeerGo").addEventListener("click", function(){ form.scrollIntoView({ behavior: "smooth", block: "start" }); });
  }).catch(function(){});
}

function decodeLine(sc){ var d = TC.decodeScore(sc); return "🏆" + d.slams + " · " + d.titles + Z("冠 · 最高 ", " titles · best ") + (d.best ? "#" + d.best : "100+"); }
function fetchBoard(mt, tries, period){
  period = period || "day";
  return mt.getRankList({ board: 1, period: period }).catch(function(err){
    if(err && err.errCode === 2002 && tries < 4){ return new Promise(function(res){ setTimeout(res, 500 * Math.pow(2, tries)); }).then(function(){ return fetchBoard(mt, tries + 1, period); }); }
    throw err;
  });
}
var PERIODS = [["day","今日","Today"],["week","本周","This week"],["month","本月","This month"],["all","总榜","All time"]];
var boardCache = {};
function periodName(k){ var p = PERIODS.filter(function(x){ return x[0] === k; })[0]; return p ? Z(p[1], p[2]) : k; }
function boardTabs(box, mt, period, withMine){
  var tabs = '<div class="seg board-tabs">' + PERIODS.map(function(p){ return '<button class="seg-b' + (p[0] === period ? " on" : "") + '" data-p="' + p[0] + '">' + Z(p[1], p[2]) + '</button>'; }).join("") + '</div>';
  box.innerHTML = tabs + '<div class="board-list"><p class="muted small">' + Z('加载中…', 'Loading…') + '</p></div>';
  box.querySelector(".board-tabs").addEventListener("click", function(e){ var p = e.target.getAttribute("data-p"); if(p && p !== period) boardTabs(box, mt, p, withMine); });
  var list = box.querySelector(".board-list");
  var cached = boardCache[period];
  var getList = cached && Date.now() - cached.t < 45000 ? Promise.resolve(cached.r) : fetchBoard(mt, 0, period).then(function(r){ boardCache[period] = { t: Date.now(), r: r }; return r; });
  getList.then(function(r){
    if(!withMine) return renderBoardInto(list, (r && r.data) || [], "");
    return mt.getMyRank({ board: 1, period: period }).then(function(my){
      var mine = my && my.status === "EXACT" ? Z("你在" + periodName(period) + "排第 " + my.rank + " 名", "You're No. " + my.rank + " (" + periodName(period).toLowerCase() + ")") : my && my.status === "OVER_LIMIT" ? Z("你在 500 名以外", "You're outside the top 500") : "";
      renderBoardInto(list, (r && r.data) || [], mine);
    }, function(){ renderBoardInto(list, (r && r.data) || [], ""); });
  }, function(err){
    showLocalHof(list, err && err.errCode === 1005 ? Z("排行榜暂未开放，下面是本地名人堂。", "The leaderboard isn't open yet — here's your local Hall of Fame.") : Z("排行榜暂时连不上（" + errText(err) + "），下面是本地名人堂。", "Can't reach the leaderboard (" + errText(err) + ") — here's your local Hall of Fame."));
  });
}
function renderBoardInto(box, list, mine){
  if(!list.length){ box.innerHTML = '<p class="muted small">' + Z('还没有人上榜。', 'Nobody on the board yet.') + '</p>'; return; }
  box.innerHTML = list.slice(0, 50).map(function(it){
    return '<div class="br"><b>' + it.rank + '</b><span>' + esc(it.nickname || Z("匿名球员", "Anonymous")) + (it.cty ? "<small>" + esc(TC.cName(it.cty)) + "</small>" : "") + '</span><em>' + decodeLine(it.score) + '</em></div>';
  }).join("") + (mine ? '<p class="small muted" style="margin-top:8px">' + esc(mine) + '</p>' : "") +
    (WEB ? '<p class="small muted" style="margin-top:8px">' + Z("打完一局会公开球员名、国家/地区和成绩；每个浏览器只显示最好的一局。榜单按 UTC 时间重置。", "Finishing a career posts your player's name, country and results here. Only your best career in this browser is shown. Boards reset at 00:00 UTC.") + '</p>' : "");
}
function localNote(){ return WEB ? Z("下面是这台设备上的个人名人堂（前 10 局）。", "Your personal Hall of Fame on this device (top 10 careers).") : Z("排行榜需要在小红书 App 内使用，下面是你的本地名人堂。", "The leaderboard works inside the Xiaohongshu app — here's your local Hall of Fame."); }
function boardTool(method){ return WEB ? Promise.resolve(WEB.board || null) : toolFor(9510, method); }
function submitAndShowBoard(score, who){
  var box = $("endBoard");
  boardTool("submitScore").then(function(mt){
    if(!mt || typeof mt.getRankList !== "function"){ showLocalHof(box, localNote()); return; }
    box.innerHTML = '<p class="muted small">' + Z('正在提交成绩…', 'Submitting your score…') + '</p>';
    return mt.submitScore(WEB ? { score: score, name: who.name, cty: who.cty } : { board: 1, score: score }).then(function(){ boardCache = {}; boardTabs(box, mt, "day", true); }).catch(function(err){
      var c = err && err.errCode;
      if(c === 1005) showLocalHof(box, Z("排行榜暂未开放，下面是你的本地名人堂。", "The leaderboard isn't open yet — here's your local Hall of Fame."));
      else showLocalHof(box, Z("排行榜暂时连不上（" + errText(err) + "），下面是本地名人堂。", "Can't reach the leaderboard (" + errText(err) + ") — here's your local Hall of Fame."));
    });
  });
}
function showLocalHof(box, note){
  sGet("tc_hof").then(function(h){
    h = Array.isArray(h) ? h : [];
    box.innerHTML = '<p class="muted small" style="margin-bottom:6px">' + esc(note) + '</p>' + (h.length ? h.map(function(r, i){
      return '<div class="br"><b>' + (i + 1) + '</b><span>' + esc(r.name) + ' (' + esc(r.country) + ')</span><em>🏆' + r.slams + ' · ' + r.titles + Z('冠 · 最高 ', ' titles · best ') + (r.best ? "#" + r.best : "—") + '</em></div>';
    }).join("") : '<p class="muted small">' + Z('还没有完成的生涯。', 'No finished careers yet.') + '</p>');
  });
}
function showBoardList(){
  show("vList"); $("listTitle").textContent = Z("排行榜", "Leaderboard");
  var box = $("listBody"); box.innerHTML = '<div class="card"><div id="lb" class="board"><p class="muted small">' + Z('加载中…', 'Loading…') + '</p></div></div>';
  boardTool("getRankList").then(function(mt){
    if(!mt){ showLocalHof($("lb"), localNote()); return; }
    boardTabs($("lb"), mt, "day", typeof mt.getMyRank === "function");
  });
}
function bindPoster(p){
  var card; try { card = posterCard(p); } catch(e){ return; }
  if(!$("posterImg")) return;
  $("posterImg").src = card.url;
  var mt = null, msg = function(c, t){ var e = $("posterMsg"); if(e){ e.className = "status " + c; e.textContent = t; } };
  if(!WEB) Promise.all([toolFor(9420, "saveImageToPhotosAlbum"), cardRef(card)]).then(function(r){ mt = r[0]; });
  $("btnPoster").addEventListener("click", function(){
    if(WEB){ WEB.download(card.url, "tennis-career-limited-poster.jpg"); msg("ok", Z("✅ 已下载海报。", "✅ Poster downloaded.")); return; }
    if(!mt){ msg("err", Z("需要在小红书 App 中打开，或稍等一两秒再点。", "Open this in the app, or wait a second and tap again.")); return; }
    mt.saveImageToPhotosAlbum({ filePath: card.ref }).then(function(){ msg("ok", Z("✅ 已保存到系统相册。", "✅ Saved to your photos.")); }, function(err){ msg("err", Z("保存失败：", "Save failed: ") + errText(err) + Z("。", ". ") + PERM_HINT()); });
  });
}
var STYLE_INFO = [["srv", "🚀", "发球型", "退役时，发球明显高过自己其他能力", "Big server", "Serve well above your other skills at retirement"], ["net", "🕸", "网前型", "退役时，网前明显高过自己其他能力", "Net player", "Net game well above your other skills at retirement"],
  ["all", "⚖️", "全能型", "发球、正手、反手、网前、多样性都很接近", "All-rounder", "Serve, forehand, backhand, net and variety all close together"], ["base", "🛡", "底线型", "不属于上面三种，多练正手、反手", "Baseliner", "None of the above; train forehand and backhand"]];
var SHAPE_INFO = [["early", "22 岁半前打出最高排名，并进过前 100", "Career-high before 22½, inside the top 100"], ["late", "24 岁后打出最高排名，30 多岁、36 岁半前退役", "Career-high after 24; retire in your 30s, before 36½"], ["long", "打到 36 岁半以后才退役", "Keep playing past 36½"], ["meteor", "30 岁前就退役，又不算少年成名", "Retire before 30 without an early peak"]];
function titleGallery(list){
  var has = function(a, b){ return list.indexOf(a + "/" + b) >= 0 || list.indexOf(D.TITLES[a][b]) >= 0; }, T = TC.isEn() && D.TITLES_EN ? D.TITLES_EN : D.TITLES, n = 0;
  var body = STYLE_INFO.map(function(st){
    return '<div class="tg-h"><b>' + st[1] + " " + Z(st[2], st[4]) + '</b><small>' + Z(st[3], st[5]) + '</small></div><div class="tg">' + SHAPE_INFO.map(function(sh){
      var ok = has(st[0], sh[0]); if(ok) n++;
      return '<div class="' + (ok ? "got" : "") + '"><b>' + (ok ? "🏅 " : "🔒 ") + esc(T[st[0]][sh[0]]) + '</b><small>' + Z(sh[1], sh[2]) + '</small></div>';
    }).join("") + '</div>';
  }).join("");
  return '<details class="card fold"><summary><span>' + Z("称号图鉴", "Title collection") + '</span><span class="muted small">' + n + " / 16" + '</span></summary><p class="tip">' + Z("每局退役时，按你的打法和生涯给一个称号。两个条件都满足就能点亮。", "Each career earns one title, based on your playing style and the shape of your career. Meet both conditions to unlock it.") + '</p>' + body + '</details>';
}
function afterGallery(list){
  var L = TC.life.idList(), n = L.filter(function(x){ return list.indexOf(x.k) >= 0; }).length;
  return '<details class="card fold"><summary><span>' + Z("退役身份图鉴", "Life after tennis") + '</span><span class="muted small">' + n + " / " + L.length + '</span></summary><p class="tip">' + Z("退役时，按你一生的选择决定以后做什么。条件满足不代表一定会选上，可能同时有好几条路。", "When you retire, what you do next depends on the choices you made. Several paths can be open at once, so meeting a condition is no guarantee.") + '</p><div class="tg">' + L.map(function(x){ var ok = list.indexOf(x.k) >= 0; return '<div class="' + (ok ? "got" : "") + '"><b>' + (ok ? x.e + " " + esc(x.nm) : "🔒 " + (x.hid ? Z("？？？", "???") : esc(x.nm))) + '</b><small>' + esc(x.d) + '</small></div>'; }).join("") + '</div></details>';
}
var inCareer = false, archRecs = [];
function showArchive(){
  inCareer = false;
  show("vList"); $("listTitle").textContent = Z("生涯档案", "Career archive");
  Promise.all([sGet("tc_archive"), sGet("tc_ach"), sGet("tc_titles"), sGet("tc_after")]).then(function(r0){ var ach = r0[1] && typeof r0[1] === "object" ? r0[1] : {}; return posterOf(ach, "").then(function(p){ return [r0[0], ach, p, Array.isArray(r0[2]) ? r0[2] : [], Array.isArray(r0[3]) ? r0[3] : []]; }); }).then(function(r0){
    var a = r0[0], lf = achLeft(r0[1]), tot = D.ACHIEVEMENTS.length;
    a = archRecs = Array.isArray(a) ? a : [];
    var careers = a.length ? a.map(function(r, i){
      return '<div class="card arch"><h3>' + esc(r.name) + ' · ' + esc(r.title) + replayChip(r.replay) + '</h3><p>' + esc(r.country) + Z(' · 最高 ', ' · best ') + (r.best ? "#" + r.best : Z("无排名", "unranked")) + Z(' · 大满贯 ', ' · Slams ') + r.slams + Z(' · 冠军 ', ' · titles ') + r.titles + Z(' · ' + r.retire + ' 岁退役', ' · retired at ' + r.retire) + (r.code ? '<br>' + Z('开局码 ', 'Start code ') + esc(r.code) : '') + '</p>' +
        (r.id ? '<button class="btn" data-career="' + i + '">' + Z("📖 查看生涯", "📖 View career") + '</button>' : '<p class="small">' + Z("更新前完成的生涯，没有留下明细。", "Finished before the update, so no details were kept.") + '</p>') + '</div>';
    }).join("") : '<div class="card"><p class="muted">' + Z('还没有完成的生涯。最近 10 局会保存在这里', 'No finished careers yet. Your last 10 careers are kept here') + (store.mode === "xhs" || store.mode === "web" ? "" : Z("（当前环境不能持久保存）", " (not saved in this environment)")) + Z('。', '.') + '</p></div>';
    var poster = '<div class="card arch"><h3>' + Z("🎁 全成就限定海报", "🎁 Limited poster") + '</h3>' + (r0[2] ? '<img id="posterImg" class="poster" alt="' + Z("限定海报", "Limited poster") + '" /><button id="btnPoster" class="btn primary">' + Z("💾 保存海报", "💾 Save poster") + '</button><p id="posterMsg" class="status" role="status"></p>' + (lf ? '<p>' + Z("又加了新成就：已解锁 " + (tot - lf) + " / " + tot + "，再集齐一次就能领新版海报。", "New achievements added: " + (tot - lf) + " / " + tot + " unlocked. Complete the set again for the new poster.") + '</p>' : '') : '<p>' + Z("成就已解锁 " + (tot - lf) + " / " + tot + "，还差 " + lf + " 个，集齐后在这里领取。", (tot - lf) + " / " + tot + " achievements unlocked — " + lf + " to go, then claim it here.") + '</p><div class="pbar"><i style="width:' + ((tot - lf) / tot * 100).toFixed(1) + '%"></i></div><div class="ach sil">' + D.ACHIEVEMENTS.map(function(x){ return '<span class="' + (r0[1][x.k] ? "got" : "") + '" title="' + esc(TC.nm(x, "d")) + '"><em>' + x.e + '</em>' + esc(TC.nm(x)) + '</span>'; }).join("") + '</div>') + '</div>';
    if(inCareer) return;
    $("listBody").innerHTML = '<div class="list-h">' + Z("最近 " + (a.length || 10) + " 局", "Last " + (a.length || 10) + " careers") + '</div>' + careers + '<div class="list-h">' + Z("收集", "Collections") + '</div>' + titleGallery(r0[3]) + afterGallery(r0[4]) + poster;
    if(r0[2]) bindPoster(r0[2]);
  });
}
function listClick(e){
  var b = e.target.closest ? e.target.closest("[data-career]") : null;
  if(b){ showCareer(archRecs[+b.getAttribute("data-career")]); return; }
  if(inCareer) hubClick(e);
}
function showCareer(r){
  if(!r || !r.id) return;
  inCareer = true;
  sGet("tc_hub_" + r.id).then(function(d){
    if(!inCareer) return;
    show("vList"); $("listTitle").textContent = r.name;
    if(!d || !d.rec){ $("listBody").innerHTML = '<div class="card"><p class="muted">' + Z("这一局的明细没有读到，可能已被系统清理。", "This career's details couldn't be loaded; they may have been cleared.") + '</p></div>'; return; }
    var ach = D.ACHIEVEMENTS.filter(function(x){ return (d.ach || []).indexOf(x.k) >= 0; });
    $("listBody").innerHTML = '<div class="card arch"><h3>' + Z("「" + esc(r.title) + "」", "“" + esc(r.title) + "”") + replayChip(r.replay) + '</h3><p>' + esc(r.country) + Z(' · 最高 ', ' · best ') + (r.best ? "#" + r.best : Z("无排名", "unranked")) + Z(' · 冠军 ', ' · titles ') + r.titles + Z(' · 奖金 ', ' · prize money ') + fmt(r.prize || 0) + Z(' · ' + r.retire + ' 岁退役', ' · retired at ' + r.retire) + '</p>' + (d.eu ? '<p class="eu">' + esc(d.eu) + '</p>' : "") + '</div>' +
      (d.lf && d.lf.after ? '<div class="card"><div class="hub-h"><b>' + Z("退役以后", "Life after tennis") + '</b><span>' + d.lf.after.e + " " + esc(d.lf.after.nm) + '</span></div><p class="tip">' + esc(d.lf.after.t) + '</p>' + (d.lf.after.love ? '<p class="tip">' + esc(d.lf.after.love) + '</p>' : "") + '</div>' : "") +
      '<div class="card"><div class="hub-tabs" id="arTabs"></div><div id="arBody"></div></div>' +
      (d.mo && d.mo.length ? '<div class="card"><div class="hub-h"><b>' + Z("关键时刻", "Key moments") + '</b></div>' + d.mo.map(function(m){ return '<div class="mo"><span>' + Z(m.a + " 岁", "Age " + m.a) + '</span>' + esc(m.e + " " + m.t) + '</div>'; }).join("") + '</div>' : "") +
      (ach.length ? '<div class="card"><div class="hub-h"><b>' + Z("本局成就", "Achievements") + '</b><span>' + ach.length + '</span></div><div class="ach">' + ach.map(function(x){ return '<span class="got">' + x.e + " " + esc(x.k === "masters" && d.mn ? d.mn : achNm(x, d.c3)) + '</span>'; }).join("") + '</div></div>' : "");
    hubReset(d); drawHub(d, $("arTabs"), $("arBody"));
  });
}

document.addEventListener("visibilitychange", function(){
  if(document.hidden){
    if(G && !paused && !G.done){ hiddenPaused = true; setPaused(true); }
    saveGame();
  } else if(hiddenPaused){
    hiddenPaused = false;
    if(G && !G.pend && !G.done && $("menu").classList.contains("hidden")) setPaused(false);
  }
});
window.addEventListener("resize", function(){ lastSceneKey = ""; if(G) renderScene(); if(endData && endData.ready) fitStrip(); });

initStart();
bindGame();
applyTopInset();
showPeer();
initStore().then(function(){ return sGet("tc_settings"); }).then(function(s){
  if(s && typeof s === "object"){ for(var k in s) settings[k] = s[k]; }
  if(settings.lang === "en" || settings.lang === "zh") TC.lang = settings.lang;
  applyLang();
  applyTheme();
  refreshStart();
  boardTool("getRankList").then(function(mt){ $("btnBoard").classList.toggle("hidden", !mt); });
  $("btnStart").disabled = false;
}).catch(function(){ applyLang(); applyTheme(); $("btnStart").disabled = false; $("startStatus").textContent = ""; });
applyLang();
applyTheme();
window.__tc = { get g(){ return G; }, step: function(n){ return runSteps(n || 1); }, next: nextEvent, note: function(){ return noteTitle(endData.s) + "\n" + noteContent(endData.s); }, end: function(){ if(G){ TC.retire(G, "self"); TC.nextPending(G); showDecision(false); } } };
})();
