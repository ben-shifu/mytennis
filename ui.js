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
  $("logToggle").textContent = $("logList").classList.contains("collapsed") ? Z("展开更早的经历", "Show earlier entries") : Z("收起更早的经历", "Hide earlier entries");
  $("btnLang").textContent = en ? "中文" : "English";
  Array.prototype.forEach.call($("segLang").children, function(b){ b.classList.toggle("on", b.getAttribute("data-v") === TC.lang); });
  platformLabels();
  if(G && !G.done){ lastSceneKey = ""; renderAll(); }
  if(!$("vEnd").classList.contains("hidden") && endData) relabelEnd();
}
function setLang(l){ TC.lang = l === "en" ? "en" : "zh"; settings.lang = TC.lang; saveSettings(); applyLang(); refreshStart(); }
function platformLabels(){
  var web = !!WEB;
  if(web && WEB.onLang) WEB.onLang(TC.lang);
  if(web && WEB.authorText){ var at = WEB.authorText(TC.lang); if(at.start) $("authorStart").innerHTML = at.start; if(at.end) $("authorEnd").innerHTML = at.end; }
  $("btnPost").textContent = web ? Z("📤 分享", "📤 Share") : Z("📝 发笔记", "📝 Post a note");
  $("barPost").textContent = web ? Z("📤 分享我的生涯", "📤 Share my career") : Z("📝 发笔记晒成绩", "📝 Post my career");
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
  for(var y = 2025; y >= 1930; y--) html += '<option value="' + y + '">' + y + '</option>';
  ys.innerHTML = html;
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
    if(!c){ $("codeTip").textContent = Z("这个开局码无效。请输入游戏结局页上显示的 6 位开局码。", "That start code isn't valid. Enter the 6-character code shown at the end of a career."); return; }
    if(WEB && WEB.beforeReplay && WEB.beforeReplay(TC.lang, $("inCode").value.trim().toUpperCase())) return;
    startNew(c);
  });
  $("btnContinue").addEventListener("click", continueGame);
  $("btnArchive").addEventListener("click", function(){ showArchive(); });
  $("btnBoard").addEventListener("click", function(){ showBoardList(); });
  $("btnThemeStart").addEventListener("click", function(){ settings.theme = isDark() ? "light" : "dark"; applyTheme(); saveSettings(); });
  $("btnLang").addEventListener("click", function(){ setLang(TC.lang === "en" ? "zh" : "en"); });
}
var CODE_CH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", CODE_N = 1073741824, CODE_COMBO = 2 * 96 * 3 * 3 * 3, CODE_CHK = 20, CODE_SEEDS = Math.floor(CODE_N / CODE_COMBO / CODE_CHK);
function codeCheck(x){ return (x % 9973 * 7 + Math.floor(x / 9973) * 13 + 5) % CODE_CHK; }
var CODE_INV = 505819385;
function mulMod(a, b){ return (((a * (b >>> 15)) % CODE_N) * 32768 + a * (b & 32767)) % CODE_N; }
function pityTier(n){ return n >= 3 ? 2 : n >= 2 ? 1 : 0; }
function newSeedNo(){ return Math.floor(Math.random() * CODE_SEEDS); }
function seedText(no){ return "N" + no; }
function makeStartCode(no, gender, year, hand, bh, pity){
  var x = no;
  x = x * 2 + (gender === "f" ? 1 : 0); x = x * 96 + (year - 1930);
  x = x * 3 + (hand === "R" ? 1 : hand === "L" ? 2 : 0); x = x * 3 + (bh === "1" ? 1 : bh === "2" ? 2 : 0); x = x * 3 + pityTier(pity);
  x = x * CODE_CHK + codeCheck(x);
  x = mulMod(x, 387420489);
  var s = ""; for(var i = 0; i < 6; i++){ s = CODE_CH.charAt(x % 32) + s; x = Math.floor(x / 32); }
  return s;
}
function parseStartCode(txt){
  var s = String(txt || "").toUpperCase().replace(/[\s-]+/g, "").replace(/0/g, "O").replace(/1/g, "I"), x = 0;
  if(s.length !== 6) return null;
  for(var i = 0; i < 6; i++){ var c = CODE_CH.indexOf(s.charAt(i)); if(c < 0) return null; x = x * 32 + c; }
  x = mulMod(x, CODE_INV);
  var take = function(n){ var r = x % n; x = Math.floor(x / n); return r; };
  var ck = take(CODE_CHK); if(ck !== codeCheck(x)) return null;
  var p = take(3), b = take(3), h = take(3), y = take(96), g = take(2);
  if(x >= CODE_SEEDS) return null;
  return { no: x, seed: seedText(x), gender: g ? "f" : "m", year: 1930 + y, hand: ["rand", "R", "L"][h], bh: ["rand", "1", "2"][b], pity: [0, 2, 3][p] };
}
function countryFromSeed(seed, gender){
  var h = 0; for(var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  var rnd = function(){ h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296; };
  return TC.randPlayerCountry(gender, rnd);
}
function startNew(fromCode){
  var code = fromCode || null;
  var seedNo = code ? code.no : newSeedNo(), seedTxt = seedText(seedNo);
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
    setup.pastLives = Array.isArray(lives) ? lives : [];
    setup.pity = code ? code.pity : (typeof r[1] === "number" ? r[1] : 0);
    G = TC.newGame(setup);
    G.aiSpend = false;
    G.startCode = makeStartCode(seedNo, gender, year, hand, bh, setup.pity);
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
  g.saveV = 2;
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
  $("logList").innerHTML = "";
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
    if(untilMonth){ var nm = monthOf((G.wk + 1) % 52); if(nm !== m0 || G.year !== y0) break; }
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
function renderAll(){
  if(!G) return;
  if(G.fx){ var fxk = G.fx; G.fx = null; fireworks(fxk); }
  renderHeader(); renderScene(); renderAttrs(); renderRows(); renderFocus();
  if($("foldMoney").open) renderMoney();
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
  html += '<div class="at-ovr"><b>' + esc(psName) + '</b>' + Z(' · 综合 ', ' · Overall ') + Math.round(TC.ovrOf(p.a)) + ' · ' + TC.htText(TC.heightNow(G)) + ' · ' + (p.hand === "L" ? Z("左手", "lefty") : Z("右手", "righty")) + ' · ' + (p.bh === "1" ? Z("单反", "1HBH") : Z("双反", "2HBH")) + Z(' · 疲劳 ', ' · Fatigue ') + Math.round(G.fatigue) + (G.dbl && G.drank && G.dblMode !== "double" ? Z(' · 双打 #', ' · doubles #') + G.drank : '') + '</div>';
  var goal = nextGoal();
  if(goal) html += '<div class="goal">' + Z('🎯 下一个小目标：', '🎯 Next goal: ') + esc(goal) + '</div>';
  $("attrs").innerHTML = html;
}
function nextGoal(){
  if(!G || G.over) return "";
  var ph = G.phase, tt = G.tt, dbl = G.dblMode === "double";
  var now = function(x){ return x ? Z("（现在 #" + x + "）", " (now #" + x + ")") : ""; };
  if(ph === "kid") return tt.NAT ? Z("进入 ITF 青少年巡回赛", "Reach the ITF junior tour") : TC.rt(G, Z("拿下一个全国青少年赛冠军", "Win a national junior title"));
  if(ph === "junior"){
    if(!G.jbest || G.jbest > 100) return Z("青少年排名进入前 100", "Junior top 100") + now(G.jrank);
    if(G.jbest > 10) return Z("青少年排名进入前 10", "Junior top 10") + now(G.jrank || G.jbest);
    return tt.JSLAM ? Z("拿到职业排名", "Earn a pro ranking") : Z("拿下一个少年大满贯", "Win a Junior Grand Slam");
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
function teamText(){
  if(G.phase === "college") return Z("团队：大学教练 · 体能 · 理疗（奖学金覆盖）", "Team: college coach · fitness · physio (covered by scholarship)");
  var s = G.spend, S = D.SPEND, co = S.coach.opts[s.coach], parts = [s.coach === 0 ? Z("没有教练", "No coach") : TC.nm(co)];
  if(s.fit) parts.push(Z("体能师", "fitness coach")); if(s.physio) parts.push(Z("理疗师", "physio")); if(s.media) parts.push(Z("宣传团队", "PR team")); if(s.elite) parts.push(Z("顶级团队", "elite team"));
  parts.push(TC.H.baseName(G));
  return Z("团队：", "Team: ") + parts.join(" · ");
}
function renderRows(){
  $("rowTeam").innerHTML = "<span>" + esc(teamText()) + "</span><b>›</b>";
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
function logEl(e, isNew){
  var d = document.createElement("div");
  d.className = "le " + e.k + (e.hl ? " hl" : "") + "" + (isNew ? " new" : "");
  d.setAttribute("data-id", e.id);
  d.innerHTML = '<div class="le-a">' + e.a + Z('岁', '') + '</div><div class="le-t">' + esc(e.t) + '</div>';
  return d;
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
  var fc = $("focusChips");
  var html = keys.map(function(k){ return '<button class="chip' + (G.focus === k ? " on" : "") + '" data-f="' + k + '">' + esc(TC.nm(D.FOCUS[k])) + '</button>'; }).join("");
  if(fc._h !== html){ fc.innerHTML = html; fc._h = html; }
  $("focusTip").textContent = TC.nm(D.FOCUS[G.focus], "tip");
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
  if(mc._h !== mh){ mc.innerHTML = mh; mc._h = mh; }
  var mode = MODES.filter(function(m){ return m[0] === md; })[0];
  $("modeTip").textContent = Z(mode[2] + "（两个都选就是单双兼打）", mode[3] + " (pick both to play singles and doubles)");
  var acts = "";
  if(G.phase === "college") acts += '<button class="btn" data-act="leaveCollege">' + Z('提前离开大学、转职业…', 'Leave college and turn pro…') + '</button>';
  if(G.phase === "pro" && TC.ageOf(G) >= 30 && !G.over) acts += '<button class="btn danger" data-act="retire">' + Z('宣布退役…', 'Retire…') + '</button>';
  var fa = $("focusActions"); if(fa._h !== acts){ fa.innerHTML = acts; fa._h = acts; }
}
var MODES = [
  ["single", "只打单打", "专心单打，冲单打排名和大满贯", "Singles only: chase the singles ranking and the Slams"],
  ["both", "单双兼打", "多拿一些双打奖金，网前和多样性涨得更快，但更累", "Extra doubles prize money and faster net/variety growth, but more fatigue"],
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
    var curTxt = (k === "base" ? TC.H.baseName(G) : TC.nm(cur)) + (free ? Z(" · 免费（" + (G.flags.baseDone ? "世界前 150" : "入选/奖学金") + "）", " · free (" + (G.flags.baseDone ? "world top 150" : "selected / scholarship") + ")") : cur.cost ? " · " + fmt(cur.cost) + per : "");
    var tip = TC.rt(G, TC.nm(cat, "tip"));
    html += '<div class="m-row"><div class="m-k">' + esc(TC.nm(cat)) + '<small>' + esc(curTxt) + (tip ? '<br>' + esc(tip) : '') + '</small></div></div><div class="chips m-opts-row">' +
      cat.opts.map(function(o, i){ return '<button class="chip' + (s[k] === i ? " on" : "") + '" data-sk="' + k + '" data-si="' + i + '">' + esc(TC.rt(G, TC.nm(o))) + (o.cost ? " $" + (o.cost >= 1000 ? o.cost / 1000 + "k" : o.cost) + (cat.yearly ? Z("/年", "/yr") : "") : "") + '</button>'; }).join("") + '</div>';
  });
  var ooChip = function(o){
    var used = o.per === "once" ? G.flags[o.k] : (G.flags["oo_" + o.k] === G.year);
    return '<button class="chip" data-oo="' + o.k + '"' + (used ? " disabled" : "") + '>' + esc(TC.nm(o)) + (o.cost ? ' ' + fmt(o.cost) : '') + (used ? (o.per === "once" ? " ✓" : Z(" · 今年已做", " · done this year")) : "") + '</button>';
  };
  html += '<div class="sub-h">' + Z('一次性项目', 'One-off projects') + ' <span class="muted small">' + Z('（一年里随时可以点一次）', '(once a year, any time)') + '</span></div><div class="chips oneoff">' + D.ONEOFF.filter(function(o){ return !o.grp; }).map(ooChip).join("") + '</div><p class="tip" id="ooTip">' + Z('点一下查看效果。年收入超过 $100,000 的部分每年按 35% 缴税。', 'Tap to see what it does. Yearly income above $100,000 is taxed at 35%.') + '</p>';
  if(G.money > 200000 || (G.lux && G.lux.length) || G.flags.charity || G.flags.academy){
    html += '<div class="sub-h">' + Z('场外人生', 'Life off court') + ' <span class="muted small">' + Z('（球场之外，也要好好生活）', '(there is life beyond the court)') + '</span></div><div class="chips oneoff">' +
      D.ONEOFF.filter(function(o){ return o.grp === "give"; }).map(ooChip).join("") + D.LUXURY.map(function(o){
      var owned = !o.rep && G.lux && G.lux.indexOf(o.zh) >= 0;
      return '<button class="chip" data-lux="' + o.k + '"' + (owned ? " disabled" : "") + '>' + esc(TC.nm(o)) + ' ' + fmt(o.cost) + (owned ? " ✓" : "") + '</button>';
    }).join("") + '</div>';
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
    var L = D.LEVELS[c.lv], r = G.rank || 99999, st;
    if(c.lv === "FINALS") st = r <= 8 ? Z("已入围", "Qualified") : Z("需要世界前八", "Needs world top 8");
    else st = r <= L.cut ? Z("可进正赛", "Main draw") : r <= L.qcut ? Z("可打资格赛", "Qualifying") : Z("排名不够", "Ranking too low");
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
  var kv = function(k, v){ html += '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var tt = G.tt, dl = G.dttL || {};
  var pts = function(r, p){ return r ? "#" + r + Z("（" + Math.round(p) + " 分）", " (" + Math.round(p) + " pts)") : Z("无", "none"); };
  var dblRow = function(){ kv(Z("双打世界排名", "Doubles ranking"), pts(G.drank, G.dpts) + (G.dbest ? Z(" · 最高 #", " · best #") + G.dbest : "")); };
  var dblTitles = function(){ if(G.dtt) kv(Z("双打冠军", "Doubles titles"), Z("共 " + G.dtt + " · 大满贯 " + (G.dslams || 0) + " · 1000 赛 " + (dl.T1000 || 0), G.dtt + " total · Slams " + (G.dslams || 0) + " · 1000s " + (dl.T1000 || 0))); };
  if(G.dblMode === "double"){ dblRow(); dblTitles(); }
  kv(Z("单打世界排名", "Singles ranking"), pts(G.rank, G.pts));
  kv(Z("单打最高排名", "Singles career-high"), G.best ? "#" + G.best : "—");
  if(G.jbest) kv(Z("青少年排名", "Junior ranking"), (G.jrank && G.phase === "junior" ? "#" + G.jrank + " · " : "") + Z("最高 #", "best #") + G.jbest);
  if(G.dblMode !== "double" && (G.dbl || G.dbest)){ dblRow(); dblTitles(); }
  kv(Z("单打冠军", "Singles titles"), Z("大满贯 " + tt.SLAM + " · 1000 赛 " + tt.T1000 + " · 500 赛 " + tt.T500 + " · 250 赛 " + tt.T250 + " · 挑战赛 " + tt.CH + " · ITF " + tt.ITF,
    "Slams " + tt.SLAM + " · 1000s " + tt.T1000 + " · 500s " + tt.T500 + " · 250s " + tt.T250 + " · Challengers " + tt.CH + " · ITF " + tt.ITF));
  if(tt.J || tt.JSLAM || tt.NAT) kv(Z("青少年冠军", "Junior titles"), TC.rt(G, Z("少年大满贯 " + tt.JSLAM + " · ITF 青少年 " + tt.J + " · 全国 " + tt.NAT, "Junior Slams " + tt.JSLAM + " · ITF juniors " + tt.J + " · national " + tt.NAT)));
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
    var c = $("logList").classList.toggle("collapsed");
    this.textContent = c ? Z("展开更早的经历", "Show earlier entries") : Z("收起更早的经历", "Hide earlier entries");
  });
  $("spMore").addEventListener("click", openMenu);
  $("logList").addEventListener("click", function(e){
    var el = e.target.closest ? e.target.closest(".le") : null; if(!el) return;
    var id = Number(el.getAttribute("data-id"));
  });
  $("focusChips").addEventListener("click", function(e){ var f = e.target.getAttribute("data-f"); if(f && G){ G.focus = f; renderFocus(); } });
  $("offChips").addEventListener("click", function(e){ var o = e.target.getAttribute("data-o"); if(o && G){ G.offPlan = o; renderFocus(); } });
  $("focusActions").addEventListener("click", function(e){
    var a = e.target.getAttribute("data-act"); if(!a || !G) return;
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
  $("rowTeam").addEventListener("click", function(){ $("foldMoney").open = true; renderMoney(); $("foldMoney").scrollIntoView({ behavior: "smooth", block: "start" }); });
  $("modeChips").addEventListener("click", function(e){ var m = e.target.getAttribute("data-m"); if(!m || !G) return; var md = G.dblMode || (G.dbl ? "both" : "single"); var s = md !== "double", d = md !== "single"; if(m === "S") s = !s; else d = !d; if(!s && !d) return; G.dblMode = s && d ? "both" : s ? "single" : "double"; G.dbl = d; renderFocus(); });
  $("rowCohort").addEventListener("click", function(){
    var fates = TC.cohortFates(G);
    infoModal(Z("同届的他们", "Your cohort"), fates.map(function(f){ return f.n + Z("（" + f.c + "）：", " (" + f.c + "): ") + f.text; }).join("\n"));
  });
  $("foldMoney").addEventListener("toggle", function(){ if(this.open) renderMoney(); });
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
        G.spend[k] = i;
      }
      if(D.SPEND[k].yearly){ G.newLogs = []; TC.payYearly(G, k); addLogs(G.newLogs); G.newLogs = []; renderAttrs(); }
      renderMoney(); renderRows(); lastSceneKey = ""; renderScene(); return;
    }
    var lx = b.getAttribute("data-lux");
    if(lx){
      var it = D.LUXURY.filter(function(x){ return x.k === lx; })[0];
      if(G.money < it.cost){ $("ooTip").textContent = TC.nm(it) + Z("：余额不够 ", ": not enough money for ") + fmt(it.cost) + Z("。", "."); return; }
      if(!window.confirm(TC.nm(it) + " (" + fmt(it.cost) + ")\n" + Z("这是场外的生活消费。确定吗？", "A purchase for life off court. Go ahead?"))) return;
      G.money -= it.cost; G.lux = G.lux || [];
      var firstBuy = G.lux.indexOf(it.zh) < 0;
      if(firstBuy) G.lux.push(it.zh);
      if(it.pop) TC.H.addPop(G, it.pop);
      G.newLogs = [];
      TC.H.log(G, "🛍 " + TC.nm(it) + " (" + fmt(-it.cost) + ")", "money");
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
      if(item.per === "once" ? G.flags[oo] : G.flags["oo_" + oo] === G.year){ $("ooTip").textContent = TC.nm(item) + Z("：", ": ") + (item.per === "once" ? Z("已经做过了。", "already done.") : Z("今年已经做过，明年再来。", "done this year — come back next year.")); return; }
      if(G.money < item.cost){ $("ooTip").textContent = TC.nm(item) + Z("：", ": ") + TC.nm(item, "tip") + Z("。余额不够 ", ". Not enough money for ") + fmt(item.cost) + Z("。", "."); return; }
      if(!window.confirm(TC.nm(item) + (item.cost ? " (" + fmt(item.cost) + ")" : "") + "\n" + TC.nm(item, "tip") + "\n" + Z("确定吗？", "Go ahead?"))) return;
      G.money -= item.cost;
      if(item.per === "year") G.flags["oo_" + oo] = G.year;
      var H = TC.H, msg = "";
      var gainOf = function(k2, d){ var v0 = G.p.a[k2]; H.addAttr(G, k2, d); return TC.gainText(k2, v0, G.p.a[k2]); };
      if(oo === "camp"){ var ks = G.train.length ? G.train : [TC.KEYS[Math.floor(Math.random() * 5)]]; msg = Z("🏕 季前集训营结束：", "🏕 Training camp done: ") + ks.map(function(k2){ return gainOf(k2, 1.2); }).join("、"); }
      if(oo === "spa"){ var f0 = Math.round(G.fatigue); G.fatigue = 0; G.busy = Math.max(G.busy || 0, 1); msg = Z("🧖 理疗疗养周：按摩、冰浴、睡到自然醒，疲劳 " + f0 + " → 0", "🧖 Recovery week: massage, ice baths, sleeping in — fatigue " + f0 + " → 0"); }
      if(oo === "gig"){
        var earn = Math.round((2000 + G.pop * (G.rank && G.rank <= 100 ? 1500 : 300)) / 100) * 100;
        TC.H.addMoney(G, earn); H.addPop(G, 1); G.fatigue = Math.min(100, G.fatigue + 6); G.busy = Math.max(G.busy || 0, 1);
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
    var btn = this; if(btn.disabled || !REWARD_ON) return; btn.disabled = true;
    setEndStatus("", Z("正在打开赞赏面板…", "Opening…"));
    toolFor(9533, "rewardAuthor").then(function(mt){
      if(!mt){ setEndStatus("", Z("赞赏功能暂未开放，感谢你的心意。", "Tipping isn't available yet — thanks for the thought!")); return; }
      var done = false;
      var timer = setTimeout(function(){ if(!done){ done = true; setEndStatus("", Z("赞赏功能暂未开放，感谢你的心意。", "Tipping isn't available yet — thanks for the thought!")); btn.disabled = false; } }, 5000);
      return mt.rewardAuthor().then(function(){ if(done) return; done = true; clearTimeout(timer); setEndStatus("ok", Z("谢谢你的支持！", "Thank you for the support!")); }, function(){ if(done) return; done = true; clearTimeout(timer); setEndStatus("", Z("赞赏功能暂未开放，感谢你的心意。", "Tipping isn't available yet — thanks for the thought!")); });
    }).then(function(){ setTimeout(function(){ btn.disabled = false; }, 5200); });
  });
  $("btnAgain").addEventListener("click", function(){ goHome(); });
  $("btnNext").addEventListener("click", startNextLife);
  $("btnHome").addEventListener("click", goHome);
  $("btnListBack").addEventListener("click", function(){ show(G && !G.done ? "vGame" : "vStart"); });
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
  $("swAuto").checked = !!G.auto; $("swAlias").checked = !!G.alias;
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
      (has(/总决赛|1000|Finals/, t) && has(/冠军|champion|title/i, t) ? 50 : 0) + (has(/前 10|前十|top 10/i, t) ? 40 : 0) + (has(/名将|爆冷|legend|upset|^⚡/i, t) ? 30 : 0) +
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
  html += '<div class="hof ' + (hof.inducted ? "yes" : "") + '">' + (hof.inducted ? Z("🏛 入选网球名人堂", "🏛 Inducted into the Hall of Fame") : Z("未能入选名人堂", "Not inducted into the Hall of Fame")) + '</div>';
  html += '<p class="tip">' + esc(hof.reasons.length ? Z("主要依据：", "Based on: ") + hof.reasons.join(Z("、", ", ")) : Z("名人堂主要看大满贯、世界第一、奥运金牌和对网球的贡献。", "The Hall of Fame mostly looks at Slams, time at No. 1, Olympic gold and contributions to the sport.")) + '</p>';
  var kv = function(k, v){ html += '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var dl = s.dttL || {};
  var slamLine = function(cnt, bestArr){ return [0, 1, 2, 3].map(function(i){ return esc(slamN(i)) + (cnt[i] ? " ×" + cnt[i] : " " + roundLabel(bestArr[i])); }).join(" · "); };
  var dblLine = function(){
    if(s.dtt || s.dbest) kv(Z("双打（单独统计）", "Doubles (counted separately)"), Z("最高 #" + (s.dbest || "—") + " · 冠军 " + (s.dtt || 0) + " 个 · 大满贯 " + (dl.SLAM || 0) + " · 1000 赛 " + (dl.T1000 || 0), "best #" + (s.dbest || "—") + " · " + (s.dtt || 0) + " titles · Slams " + (dl.SLAM || 0) + " · 1000s " + (dl.T1000 || 0)));
    if(s.dslams || s.dblMode === "double") kv(Z("双打大满贯", "Doubles Slams"), slamLine(s.dslamN, s.dslamBest));
  };
  if(s.dblMode === "double") dblLine();
  kv(Z("单打冠军", "Singles titles"), Z("大满贯 " + s.tt.SLAM + " · 总决赛 " + s.tt.FINALS + " · 1000 赛 " + s.tt.T1000 + " · 500 赛 " + s.tt.T500 + " · 250 赛 " + s.tt.T250,
    "Slams " + s.tt.SLAM + " · Finals " + s.tt.FINALS + " · 1000s " + s.tt.T1000 + " · 500s " + s.tt.T500 + " · 250s " + s.tt.T250));
  kv(Z("单打大满贯", "Singles Slams"), slamLine(slamCounts(s), s.slamBest));
  if(s.dblMode !== "double") dblLine();
  kv(Z("巡回赛正赛胜负", "Tour-level win–loss"), wl(s.tw || 0, s.tl || 0) + ((s.tw + s.tl) ? " (" + Math.round(s.tw / (s.tw + s.tl) * 100) + "%)" : ""));
  if(s.dw || s.dl) kv(Z("双打胜负", "Doubles win–loss"), wl(s.dw, s.dl));
  var rv = s.rivals || {};
  if(rv.rival) kv(Z("宿敌", "Rival"), esc(rv.rival.n) + Z("（交手 ", " (H2H ") + rv.rival.w + "-" + rv.rival.l + Z("）", ")"));
  if(rv.master) kv(Z("最大苦主（赢你最多）", "Nemesis (beat you most)"), esc(rv.master.n) + " (" + rv.master.w + "-" + rv.master.l + ")");
  if(rv.servant) kv(Z("最大仆人（你赢最多）", "Favorite victim (you beat most)"), esc(rv.servant.n) + " (" + rv.servant.w + "-" + rv.servant.l + ")");
  if(s.nation0) kv(Z("代表国家/地区", "Represented"), Z("曾代表" + esc(s.nation0) + "，后转籍" + esc(s.country), "Played for " + esc(TC.inCty(TC.ctyNmZh(s.nation0))) + ", then switched to " + esc(TC.inCty(s.country))));
  if(s.luxury && s.luxury.length) kv(Z("场外生活", "Life off court"), esc(s.luxury.map(function(z){ var o = D.LUXURY.filter(function(x){ return x.zh === z; })[0]; return o ? TC.nm(o) : z; }).join(Z("、", ", "))));
  var hlAll = highlights(10);
  if(hlAll.length){ html += '<div class="sub-h">' + Z('高光时刻', 'Highlights') + '</div>'; hlAll.forEach(function(h){ kv(Z(h.a + " 岁", "Age " + h.a), esc(h.t.replace(/ · \+.*$/, ""))); }); }
  kv(Z("全部比赛胜负（含挑战赛、ITF、青少年、大学）", "All matches (incl. Challengers, ITF, juniors, college)"), wl(s.w, s.l));
  kv(Z("职业奖金 / 累计缴税（含赞助收入）", "Prize money / total tax (incl. sponsorship)"), fmt(s.prize) + " / " + fmt(s.tax || 0));
  var rk = s.hist.filter(function(h){ return h.r; }).map(function(h){ return [h.t, Math.log(h.r) / Math.LN10]; });
  html += '<div class="chart"><h3>' + Z('世界排名变化', 'World ranking') + '</h3>' + lineChart(rk, { color: "#e8577a", invert: true, min: 0, fmt: function(v){ return "#" + Math.round(Math.pow(10, v)); } }) + '</div>';
  html += '<div class="chart"><h3>' + Z('人气变化', 'Popularity') + '</h3>' + lineChart(s.hist.map(function(h){ return [h.t, h.pop]; }), { color: "#f4c542", min: 0, max: 100 }) + '</div>';
  var yh = s.yhist.filter(function(y){ return y.prize || y.spon; });
  html += '<div class="chart"><h3>' + Z('年度奖金 + 赞助（美元）', 'Yearly prize money + sponsorship (USD)') + '</h3>' + lineChart(yh.map(function(y){ return [y.y, y.prize + y.spon]; }), { color: "#4fd18b", min: 0, fmt: function(v){ return TC.fmtMoney(v); } }) + '</div>';
  $("endStats").innerHTML = html;
}
function achievementsOf(s){
  var tt = s.tt, rv = s.rivals || {}, got = {};
  var c = (D.COUNTRIES.filter(function(x){ return x.c === G.country; })[0]) || {};
  var weak = c.rare || ((s.gender === "f" ? c.sF : c.sM) || 0) <= -0.1;
  if(tt.ITF + tt.CH + s.titles > 0) got.firstTrophy = 1;
  if(s.titles > 0) got.tourTitle = 1;
  if(s.best && s.best <= 100) got.top100 = 1;
  if(s.best && s.best <= 10) got.top10 = 1;
  if(s.best === 1) got.no1 = 1;
  if(s.slamCount) got.slam = 1;
  if(s.slamBest.every(function(r){ return r === 7; })) got.career = 1;
  if(s.slamCount >= 10) got.slam10 = 1;
  if(tt.FINALS) got.finals = 1;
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
  return got;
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
function renderHooks(s){
  $("endNear").textContent = nearMiss(s);
  var now = achievementsOf(s);
  Promise.all([sGet("tc_ach"), sGet("tc_titles"), sGet("tc_lives")]).then(function(r){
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
    if(s.best && s.best <= 10 && TC.DATA.OPP_SHIFT !== undefined){
      var peak = (G.peakOvr || TC.ovrOf(G.p.a)) - D.OPP_SHIFT;
      lives.push({ n: s.name, c: G.country, by: s.birthYear, g: s.gender, pk: Math.round(peak * 10) / 10, pa: s.bestAge || 25, ra: s.retireAge });
      lives = lives.slice(-12);
      txt += Z(" 这位球员会作为「时代名将」出现在之后年代重叠的对局里。", " This player will show up as a legend in future careers from the same era.");
    }
    $("titleCount").textContent = txt;
    return Promise.all([sSet("tc_ach", ach), sSet("tc_titles", titles), sSet("tc_lives", lives)]);
  });
}
var lastAch = null;
function renderAchList(ach, fresh){
  lastAch = { ach: ach, fresh: fresh };
  $("endAch").innerHTML = D.ACHIEVEMENTS.map(function(a){
    var cls = fresh.indexOf(a.k) >= 0 ? "new" : ach[a.k] ? "got" : "";
    return '<span class="' + cls + '" title="' + esc(TC.nm(a, "d")) + '">' + (cls ? (a.e || "🏅") + " " : "🔒 ") + esc(TC.nm(a)) + (cls === "new" ? Z(" · 新", " · new") : "") + '</span>';
  }).join("");
  var gotN = D.ACHIEVEMENTS.filter(function(a){ return ach[a.k]; }).length;
  $("achCount").textContent = Z("已解锁 " + gotN + " / " + D.ACHIEVEMENTS.length + (fresh.length ? "，本局新增 " + fresh.length + " 个" : ""),
    gotN + " / " + D.ACHIEVEMENTS.length + " unlocked" + (fresh.length ? ", " + fresh.length + " new this career" : ""));
}
var REWARD_ON = false;
function endExtra(s){ return { highlights: highlights(), rarity: rarityText(s), slamNames: [0, 1, 2, 3].map(slamN), slamCounts: slamCounts(s) }; }
function endGame(){
  setPaused(true); closeModal();
  var s = TC.summary(G);
  endData = { s: s, extra: endExtra(s), cards: [], cur: 0, ready: false };
  fillEndTexts();
  show("vEnd");
  var rec = { name: s.name, country: s.country, gender: s.gender, best: s.best, slams: s.slamCount, titles: s.titles, prize: Math.round(s.prize),
              retire: s.retireAge, title: s.title, score: s.score, y: G.year, code: G.startCode || null, replay: G.replay ? 1 : 0 };
  var hofP = sGet("tc_archive").then(function(a){
    a = Array.isArray(a) ? a : []; a.unshift(rec); a = a.slice(0, 10);
    return sSet("tc_archive", a);
  }).then(function(){ return G.replay ? null : sGet("tc_hof"); }).then(function(h){
    if(G.replay) return;
    h = Array.isArray(h) ? h : []; h.push(rec); h.sort(function(x, y){ return y.score - x.score; }); h = h.slice(0, 10);
    return sSet("tc_hof", h);
  });
  sRemove("tc_save");
  var good = (s.best && s.best <= 100) || s.titles > 0 || (s.dblMode === "double" && s.dbest && s.dbest <= 100);
  if(!G.replay) sGet("tc_pity").then(function(n){ return sSet("tc_pity", good ? 0 : Math.min(5, (typeof n === "number" ? n : 0) + 1)); });
  renderHooks(s);
  var replay = !!G.replay;
  hofP.then(function(){
    if(replay) showLocalHof($("endBoard"), Z("这是用开局码开的重玩局，成绩不计入排行榜和名人堂。下面是你的本地名人堂。", "This was a replay from a start code, so it doesn't count toward the leaderboard or Hall of Fame. Here's your local Hall of Fame."));
    else submitAndShowBoard(s.score);
  });
  $("btnShare").classList.add("hidden"); $("btnComment").classList.add("hidden");
  if(!WEB){
    toolFor(9530, "share").then(function(mt){ $("btnShare").classList.toggle("hidden", !mt); });
    toolFor(9490, "interactionOpenApi").then(function(mt){ $("btnComment").classList.toggle("hidden", !mt); });
  }
  $("btnReward").classList.add("hidden");
  if(REWARD_ON && !WEB){
    toolFor(9533, "rewardAuthor").then(function(mt){ $("btnReward").classList.toggle("hidden", !mt); });
    toolFor(9533, "setCloseRetentionEnabled").then(function(mt){ if(mt) return mt.setCloseRetentionEnabled({ enabled: true }); }).catch(function(){});
  }
  setTimeout(buildCards, 30);
}
function fillEndTexts(){
  var s = endData.s;
  $("endSub").textContent = s.name + " · " + s.title + (s.hof.inducted ? Z(" · 名人堂", " · Hall of Fame") : "");
  $("endCode").textContent = G.startCode ? Z("开局码 ", "Start code ") + G.startCode + (G.replay ? Z(" · 重玩局，不计入排行榜", " · replay, not ranked") : Z(" · 发给朋友，可以玩同一个开局", " · share it so friends can play the same start")) : "";
  renderEndStats(s);
  setEndStatus("", "");
  $("cardTabs").innerHTML = ""; $("cardStrip").innerHTML = '<p class="muted small">' + Z('正在生成分享卡…', 'Making your share cards…') + '</p>'; $("cardStrip").style.height = "";
  $("shareInvite").textContent = inviteText(s);
  $("endNear").textContent = nearMiss(s);
}
function relabelEnd(){
  if(!G || !endData) return;
  endData.s = TC.summary(G); endData.extra = endExtra(endData.s); endData.cards = []; endData.ready = false; endData.cur = 0;
  fillEndTexts();
  if(lastAch) renderAchList(lastAch.ach, lastAch.fresh);
  setTimeout(buildCards, 30);
}
function inviteText(s){
  if(s.slamCount >= 10) return Z("🐐 " + s.slamCount + " 座大满贯！晒出来，看看谁能超过你 👇", "🐐 " + s.slamCount + " Grand Slams! Share it and see who can top you 👇");
  if(s.slamCount) return Z("🏆 你拿到了 " + s.slamCount + " 座大满贯，晒出来让朋友挑战你 👇", "🏆 " + s.slamCount + " Grand Slam" + (s.slamCount > 1 ? "s" : "") + " — share it and challenge your friends 👇");
  if(s.best && s.best <= 10) return Z("👑 最高世界第 " + s.best + "！晒出来，看看朋友能走多远 👇", "👑 Career-high world No. " + s.best + "! Share it and see how far your friends get 👇");
  return Z("晒出你的网球生涯，看看朋友能不能超过你 👇", "Share your tennis career and see if your friends can beat it 👇");
}
function cardLabel(it){ return TC.isEn() && it.en ? it.en : it.zh; }
function buildCards(){
  var list = TC.cardList(endData.s), i = 0, mine = endData;
  (function next(){
    if(endData !== mine || mine.cards === null) return;
    if(i >= list.length){ endData.ready = true; renderCardStrip(); prepareSave(); setEndStatus("ok", Z("已生成 " + endData.cards.length + " 张分享卡，左右滑动查看。", endData.cards.length + " share cards ready — swipe to browse.")); return; }
    var it = list[i++];
    setEndStatus("", Z("正在生成分享卡 " + i + "/" + list.length + "：", "Making share card " + i + "/" + list.length + ": ") + cardLabel(it) + "…");
    try {
      var cv = TC.drawShareCard(it.k, endData.s, endData.extra);
      endData.cards.push({ k: it.k, zh: cardLabel(it), url: cv.toDataURL("image/jpeg", 0.9), w: cv.width, h: cv.height, ref: null });
    } catch(e){ if(window.console) console.warn("card " + it.k, e); }
    setTimeout(next, 16);
  })();
}
function renderCardStrip(){
  var cards = endData.cards, strip = $("cardStrip");
  if(!cards.length){ strip.innerHTML = '<p class="muted small">' + Z('分享卡生成失败，请重新打开再试。', 'Could not make the share cards — please reopen and try again.') + '</p>'; return; }
  strip.innerHTML = cards.map(function(c, i){ return '<img src="' + c.url + '" alt="' + esc(c.zh) + '" data-i="' + i + '" />'; }).join("");
  $("cardTabs").innerHTML = cards.map(function(c, i){ return '<button data-i="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>' + esc(c.zh) + '</button>'; }).join("");
  $("cardHint").textContent = cards.length > 1 ? (WEB ? Z("左右滑动查看 " + cards.length + " 张分享卡", "Swipe to see all " + cards.length + " share cards") : Z("左右滑动查看 " + cards.length + " 张分享卡；「发笔记」会把它们一起带上", "Swipe to see all " + cards.length + " cards; \"Post a note\" includes them all")) : "";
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
  mine.cards.forEach(function(c){ chain = chain.then(function(){ return cardRef(c); }); });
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
function noteTitle(s){
  var dbl = s.dblMode === "double", opts;
  if(TC.isEn()){
    opts = ["My tennis career: " + s.title];
    if(s.slamCount) opts.push("I won " + s.slamCount + " Grand Slam" + (s.slamCount > 1 ? "s" : ""), "From age 12 to " + s.slamCount + " Slam" + (s.slamCount > 1 ? "s" : ""));
    else if(!dbl && s.best && s.best <= 10) opts.push("Career-high world No. " + s.best);
    else if(dbl && s.dbest && s.dbest <= 20) opts.push("Doubles career-high No. " + s.dbest);
    else opts.push("From age 12 to retirement at " + s.retireAge);
    return opts[Math.floor(Math.random() * opts.length)];
  }
  opts = ["我的网球生涯：" + s.title];
  if(s.slamCount) opts.push("我在模拟器里拿了 " + s.slamCount + " 座大满贯", "从 12 岁打到 " + s.slamCount + " 座大满贯");
  else if(!dbl && s.best && s.best <= 10) opts.push("模拟网球生涯：最高世界第 " + s.best);
  else if(dbl && s.dbest && s.dbest <= 20) opts.push("双打生涯：最高世界第 " + s.dbest);
  else opts.push("从 12 岁打到 " + s.retireAge + " 岁退役");
  return opts[Math.floor(Math.random() * opts.length)].slice(0, 20);
}
function noteContent(s, withTags){
  var dbl = s.dblMode === "double", L = [], en = TC.isEn();
  L.push(Z("用「网球生涯模拟器」打完了一段职业生涯 🎾", "Just finished a career in My Tennis Career 🎾"));
  L.push("👤 " + s.name + " (" + s.country + ") · " + Z("「" + s.title + "」", "\"" + s.title + "\""));
  if(dbl) L.push(Z("📈 双打最高世界第 " + (s.dbest || "—") + " · 双打大满贯 " + (s.dslams || 0) + " 个 · 双打冠军 " + (s.dtt || 0) + " 个", "📈 Doubles career-high #" + (s.dbest || "—") + " · doubles Slams " + (s.dslams || 0) + " · doubles titles " + (s.dtt || 0)));
  else L.push(Z("📈 最高世界排名 " + (s.best ? "#" + s.best : "无") + " · 🏆 大满贯 " + s.slamCount + " 座 · 巡回赛冠军 " + s.titles + " 个", "📈 Career-high " + (s.best ? "#" + s.best : "unranked") + " · 🏆 Slams " + s.slamCount + " · tour titles " + s.titles));
  L.push(Z("🎬 " + s.retireAge + " 岁退役" + (s.hof.inducted ? " · 🏛 入选名人堂" : ""), "🎬 Retired at " + s.retireAge + (s.hof.inducted ? " · 🏛 Hall of Fame" : "")));
  var big = /大满贯|澳网|法网|温网|美网|世界第一|总决赛|1000|奥运|名将|全满贯|连胜|前 10|前 5|前 3|双打|Grand Slam|Australian Open|French Open|Wimbledon|US Open|No\. ?1|Finals|Olympic|legend|streak|top (10|5|3)|doubles/i;
  var hl = (endData.extra.highlights || []).filter(function(h){ return big.test(h.t) && !/少年|青少年|ITF|Junior/i.test(h.t); }).slice(-3);
  if(hl.length){ L.push(Z("✨ 高光：", "✨ Highlights:")); hl.forEach(function(h){ L.push("· " + Z(h.a + " 岁 ", "Age " + h.a + ": ") + h.t.replace(/ · \+.*$/, "").replace(/^[^一-龥A-Za-z0-9]+/, "").slice(0, en ? 80 : 40)); }); }
  L.push(s.slamCount ? Z("👉 你能拿到更多大满贯吗？来挑战我！", "👉 Think you can win more Slams? Challenge me!") : Z("👉 你能打得比我更远吗？来挑战一下！", "👉 Can you go further than me? Give it a try!"));
  if(withTags !== false) L.push(Z("#网球 #网球生涯模拟器 #小工具", "#tennis #MyTennisCareer"));
  L.push(Z("来自 Ben师傅 的网球生涯模拟器 · 娱乐模拟，人物与数据均为虚构", "My Tennis Career by Ben Shifu · just for fun, all players and stats are fictional"));
  return L.join("\n").slice(0, 1000);
}
function postNote(){
  if(notReady()) return;
  var btns = [$("btnPost"), $("barPost")];
  var s = endData.s, cards = endData.cards.slice(0, 18);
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
var commentMt = null;
function postComment(){
  if(notReady()) return;
  var s = endData.s, card = endData.cards[0];
  if(!commentMt){ notInApp(); return; }
  if(!card.ref || /^data:/.test(card.ref)){ savePending(); return; }
  if(!window.confirm(Z("晒到评论区时，小工具会先关闭，再打开评论区。确定吗？", "The app will close and open the comments. Continue?"))) return;
  var line = s.slamCount ? Z("我拿了 " + s.slamCount + " 座大满贯，你呢？", "I won " + s.slamCount + " Grand Slam" + (s.slamCount > 1 ? "s" : "") + ". You?") : s.best && s.best <= 100 ? Z("最高世界第 " + s.best + "，来比比？", "Career-high No. " + s.best + ". Beat that?") : Z("我的网球生涯打完了，来比比？", "My tennis career is done. Can you do better?");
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
    el.innerHTML = '<h2>' + Z('💬 来自评论区：TA 的网球生涯', '💬 From the comments: their tennis career') + '</h2><p><b>' + esc(d.n) + '</b> (' + esc(d.c || "") + ') · ' + esc(d.ti || "") + '<br>' + esc(line) + ' · ' + Z('退役年龄 ', 'retired at ') + esc(d.r || "—") + (d.h ? Z(' · 🏛 名人堂', ' · 🏛 Hall of Fame') : '') + '</p><button class="btn primary big" id="btnPeerGo" style="margin-top:10px">' + Z('我也来一局，看能不能超过 TA →', 'My turn — can I beat that? →') + '</button>';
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
    return '<div class="br"><b>' + it.rank + '</b><span>' + esc(it.nickname || Z("匿名球员", "Anonymous")) + '</span><em>' + decodeLine(it.score) + '</em></div>';
  }).join("") + (mine ? '<p class="small muted" style="margin-top:8px">' + esc(mine) + '</p>' : "");
}
function localNote(){ return WEB ? Z("下面是这台设备上的个人名人堂（前 10 局）。", "Your personal Hall of Fame on this device (top 10 careers).") : Z("排行榜需要在小红书 App 内使用，下面是你的本地名人堂。", "The leaderboard works inside the Xiaohongshu app — here's your local Hall of Fame."); }
function submitAndShowBoard(score){
  var box = $("endBoard");
  if(WEB){ showLocalHof(box, localNote()); return; }
  toolFor(9510, "submitScore").then(function(mt){
    if(!mt || typeof mt.getRankList !== "function"){ showLocalHof(box, localNote()); return; }
    box.innerHTML = '<p class="muted small">' + Z('正在提交成绩…', 'Submitting your score…') + '</p>';
    return mt.submitScore({ board: 1, score: score }).then(function(){ boardCache = {}; boardTabs(box, mt, "day", true); }).catch(function(err){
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
  if(WEB){ showLocalHof($("lb"), localNote()); return; }
  toolFor(9510, "getRankList").then(function(mt){
    if(!mt){ showLocalHof($("lb"), localNote()); return; }
    boardTabs($("lb"), mt, "day", typeof mt.getMyRank === "function");
  });
}
function showArchive(){
  show("vList"); $("listTitle").textContent = Z("生涯档案", "Career archive");
  sGet("tc_archive").then(function(a){
    a = Array.isArray(a) ? a : [];
    $("listBody").innerHTML = a.length ? a.map(function(r){
      return '<div class="card arch"><h3>' + esc(r.name) + ' · ' + esc(r.title) + '</h3><p>' + esc(r.country) + Z(' · 最高 ', ' · best ') + (r.best ? "#" + r.best : Z("无排名", "unranked")) + Z(' · 大满贯 ', ' · Slams ') + r.slams + Z(' · 冠军 ', ' · titles ') + r.titles + Z(' · ' + r.retire + ' 岁退役', ' · retired at ' + r.retire) + (r.code ? '<br>' + Z('开局码 ', 'Start code ') + esc(r.code) + (r.replay ? Z(' · 重玩局', ' · replay') : '') : '') + '</p></div>';
    }).join("") : '<div class="card"><p class="muted">' + Z('还没有完成的生涯。最近 10 局会保存在这里', 'No finished careers yet. Your last 10 careers are kept here') + (store.mode === "xhs" || store.mode === "web" ? "" : Z("（当前环境不能持久保存）", " (not saved in this environment)")) + Z('。', '.') + '</p></div>';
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
  toolFor(9510, "getRankList").then(function(mt){ $("btnBoard").classList.toggle("hidden", !mt); });
  $("btnStart").disabled = false;
}).catch(function(){ applyLang(); applyTheme(); $("btnStart").disabled = false; $("startStatus").textContent = ""; });
applyLang();
applyTheme();
window.__tc = { get g(){ return G; }, step: function(n){ return runSteps(n || 1); }, next: nextEvent, end: function(){ if(G){ TC.retire(G, "self"); TC.nextPending(G); showDecision(false); } } };
})();
