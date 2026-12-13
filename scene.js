(function(){
var TC = window.TC = window.TC || {};
var Z = TC.Z || function(zh){ return zh; };
function isEn(){ return TC.lang === "en"; }
var CJK = /[぀-ヿ㐀-鿿가-힯豈-﫿]/;
function DD(){ return TC.DATA || {}; }
var CITY_EN = { "伦敦":"London", "北京":"Beijing", "武汉":"Wuhan", "蒙特利尔":"Montreal", "米兰":"Milan", "布雷登顿":"Bradenton", "种植园市":"Plantation",
  "墨尔本":"Melbourne", "巴黎":"Paris", "纽约":"New York", "都灵":"Turin", "利雅得":"Riyadh" };
function cityN(n){
  if(!isEn() || !CJK.test(n)) return n;
  var D = DD(), e;
  try { if(typeof D.cityName === "function") e = D.cityName(n); } catch(err){ e = null; }
  if(e && typeof e === "string" && !CJK.test(e)) return e;
  return CITY_EN[n] || e || n;
}
var SLAM_EN = ["Australian Open","French Open","Wimbledon","US Open"];
var SLAM_ALIAS_EN = ["Melbourne Major","Paris Clay Major","London Grass Major","New York Major"];
function slamN(n, i){
  if(!isEn() || !CJK.test(n)) return n;
  var D = DD();
  if(D.SLAM_ALIAS && D.SLAM_ALIAS[i] === n) return (D.SLAM_ALIAS_EN || SLAM_ALIAS_EN)[i];
  return (D.SLAM_EN || SLAM_EN)[i] || n;
}
function styleN(st){
  if(!st || !isEn() || !CJK.test(st)) return st || "";
  var D = DD(), e;
  try { if(typeof D.playstyleName === "function") e = D.playstyleName(st); } catch(err){ e = null; }
  return e && typeof e === "string" ? e : st;
}
function pl(n, one, many){ return n + " " + (n === 1 ? one : (many || one + "s")); }

function hash(s){ s = String(s); var h = 2166136261; for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed){ var a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) | 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

var SURF = {
  hard:   { out:"#3b6f9f", court:"#2b5d8f", line:"#ffffff" },
  clay:   { out:"#b55a30", court:"#c86b3c", line:"#fff4ea" },
  grass:  { out:"#4c8a3a", court:"#5d9c46", line:"#ffffff", stripe:"#679f4c" },
  indoor: { out:"#2a2f4d", court:"#36457f", line:"#e8ecff" }
};
var FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';

TC.drawScene = function(cv, info, dark){
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var cw = cv.clientWidth || 360, ch = cv.clientHeight || 150;
  var W = Math.round(cw * dpr), H = Math.round(ch * dpr);
  if(cv.width !== W || cv.height !== H){ cv.width = W; cv.height = H; }
  var c = cv.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  var w = cw, h = ch, r = rng(hash(info.seed || "x"));
  var sf = SURF[info.surf] || SURF.hard;
  var indoor = info.surf === "indoor" || info.indoor;
  var night = dark || info.night;

  var sky = c.createLinearGradient(0, 0, 0, h * 0.5);
  if(indoor){ sky.addColorStop(0, "#15171d"); sky.addColorStop(1, "#262a35"); }
  else if(night){ sky.addColorStop(0, "#0b1626"); sky.addColorStop(1, "#1d2d47"); }
  else { sky.addColorStop(0, "#7fb8f0"); sky.addColorStop(1, "#d9ecfb"); }
  c.fillStyle = sky; c.fillRect(0, 0, w, h);
  if(indoor){
    c.fillStyle = "rgba(255,248,220,0.85)";
    for(var i = 0; i < 6; i++){ c.fillRect(w * (0.08 + i * 0.16), 6, w * 0.08, 3); }
  } else if(night){
    c.fillStyle = "rgba(255,255,255,0.8)";
    for(var s = 0; s < 22; s++){ c.fillRect(r() * w, r() * h * 0.28, 1.2, 1.2); }
    c.fillStyle = "#3a4458"; c.fillRect(w * 0.04, h * 0.05, 2, h * 0.4); c.fillRect(w * 0.955, h * 0.05, 2, h * 0.4);
    c.fillStyle = "#fff6c8"; c.fillRect(w * 0.03, h * 0.04, 10, 4); c.fillRect(w * 0.945, h * 0.04, 10, 4);
  } else {
    c.fillStyle = "rgba(255,255,255,0.85)";
    for(var k = 0; k < 3; k++){ var cx = r() * w, cy = 10 + r() * h * 0.15; c.beginPath(); c.ellipse ? c.ellipse(cx, cy, 22, 7, 0, 0, Math.PI * 2) : c.arc(cx, cy, 10, 0, Math.PI * 2); c.fill(); }
  }

  var standTop = h * 0.16, standBot = h * 0.46;
  var crowd = Math.max(0, Math.min(1, info.crowd || 0));
  if(crowd > 0.02){
    c.fillStyle = indoor || night ? "#252a34" : "#5b6472";
    c.fillRect(0, standTop, w, standBot - standTop);
    var rows = 2 + Math.round(crowd * 5), cols = Math.round(w / 5.5);
    var cols8 = ["#e8577a","#f4c542","#5fb4f0","#ffffff","#4fd18b","#f0965a","#c38cf0","#222831"];
    for(var y = 0; y < rows; y++){
      for(var x = 0; x < cols; x++){
        if(r() > 0.25 + crowd * 0.75) continue;
        c.fillStyle = cols8[Math.floor(r() * cols8.length)];
        var px = x * 5.5 + (y % 2) * 2.5 + r(), py = standBot - 5 - y * ((standBot - standTop - 6) / rows);
        c.fillRect(px, py, 3, 3);
      }
    }
  } else {
    c.strokeStyle = night || indoor ? "rgba(255,255,255,0.12)" : "rgba(40,60,80,0.25)";
    c.lineWidth = 1;
    for(var fx = 0; fx < w; fx += 7){ c.beginPath(); c.moveTo(fx, standTop + 8); c.lineTo(fx + 14, standBot); c.stroke(); }
    c.fillStyle = night || indoor ? "#1c2530" : "#2f5b45"; c.fillRect(0, standBot - 6, w, 6);
  }

  c.fillStyle = sf.out; c.fillRect(0, standBot, w, h - standBot);
  var topY = standBot + (h - standBot) * 0.12, botY = h - 6;
  var topW = w * 0.42, botW = w * 0.86;
  function X(t, y){ var k = (y - topY) / (botY - topY); var half = (topW + (botW - topW) * k) / 2; return w / 2 + t * half; }
  c.fillStyle = sf.court;
  c.beginPath(); c.moveTo(X(-1, topY), topY); c.lineTo(X(1, topY), topY); c.lineTo(X(1, botY), botY); c.lineTo(X(-1, botY), botY); c.closePath(); c.fill();
  if(sf.stripe){
    c.fillStyle = sf.stripe;
    for(var sI = 0; sI < 8; sI += 2){
      var y0 = topY + (botY - topY) * sI / 8, y1 = topY + (botY - topY) * (sI + 1) / 8;
      c.beginPath(); c.moveTo(X(-1, y0), y0); c.lineTo(X(1, y0), y0); c.lineTo(X(1, y1), y1); c.lineTo(X(-1, y1), y1); c.closePath(); c.fill();
    }
  }
  c.strokeStyle = sf.line; c.lineWidth = 1.4;
  function L(t0, y0, t1, y1){ c.beginPath(); c.moveTo(X(t0, y0), y0); c.lineTo(X(t1, y1), y1); c.stroke(); }
  L(-1, topY, 1, topY); L(-1, botY, 1, botY); L(-1, topY, -1, botY); L(1, topY, 1, botY);
  L(-0.75, topY, -0.75, botY); L(0.75, topY, 0.75, botY);
  var netY = topY + (botY - topY) * 0.42;
  var svcT = topY + (botY - topY) * 0.2, svcB = topY + (botY - topY) * 0.7;
  L(-0.75, svcT, 0.75, svcT); L(-0.75, svcB, 0.75, svcB); L(0, svcT, 0, svcB);
  c.fillStyle = "rgba(20,20,20,0.55)"; c.fillRect(X(-1.08, netY), netY - 7, X(1.08, netY) - X(-1.08, netY), 7);
  c.fillStyle = "#ffffff"; c.fillRect(X(-1.08, netY), netY - 8, X(1.08, netY) - X(-1.08, netY), 1.6);

  function person(x, y, s, shirt){
    c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse ? c.ellipse(x, y + 1, 5 * s, 1.8 * s, 0, 0, Math.PI * 2) : c.arc(x, y, 4 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#2a2a2a"; c.fillRect(x - 2.2 * s, y - 6 * s, 1.8 * s, 6 * s); c.fillRect(x + 0.4 * s, y - 6 * s, 1.8 * s, 6 * s);
    c.fillStyle = shirt; c.fillRect(x - 3 * s, y - 13 * s, 6 * s, 7.5 * s);
    c.fillStyle = "#f1c9a5"; c.beginPath(); c.arc(x, y - 15.5 * s, 2.6 * s, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#d8d8d8"; c.lineWidth = 1.2 * s; c.beginPath(); c.moveTo(x + 3 * s, y - 10 * s); c.lineTo(x + 7 * s, y - 15 * s); c.stroke();
    c.strokeStyle = "#d8d8d8"; c.beginPath(); c.arc(x + 8 * s, y - 17 * s, 2.2 * s, 0, Math.PI * 2); c.stroke();
  }
  var me = info.accent || "#e8577a";
  if(info.mode === "injury"){
    c.fillStyle = "#6b4a2f"; c.fillRect(w * 0.08, botY - 18, 46, 6); c.fillRect(w * 0.08 + 4, botY - 12, 3, 10); c.fillRect(w * 0.08 + 39, botY - 12, 3, 10);
    person(w * 0.08 + 23, botY - 16, 0.9, me);
    c.fillStyle = "#ffffff"; c.font = "bold 11px " + FONT; c.fillText("🩹", w * 0.08 + 30, botY - 34);
  } else if(info.mode === "train" || info.mode === "rest"){
    person(X(-0.3, botY - 10), botY - 10, 1.05, me);
    person(X(0.5, topY + 12), topY + 12, 0.7, "#e8eaed");
    c.fillStyle = "#c8c8c8"; c.fillRect(X(0.55, topY + 12) + 12, topY + 4, 9, 8);
    c.fillStyle = "#d7f25a"; for(var b = 0; b < 5; b++){ c.beginPath(); c.arc(X(0.55, topY + 12) + 13 + b * 1.6, topY + 4, 1.4, 0, Math.PI * 2); c.fill(); }
  } else {
    person(X(0.25 + r() * 0.3, botY - 8), botY - 8, 1.1, me);
    person(X(-0.4 + r() * 0.3, topY + 10), topY + 10, 0.72, "#f2f2f2");
    c.fillStyle = "#d7f25a"; c.beginPath(); c.arc(X(r() * 0.6 - 0.3, netY - 20), netY - 20 - r() * 10, 2, 0, Math.PI * 2); c.fill();
  }
};

var NO_START = "）)，。、！？：；」』”,.!?:;…";
function wrapLines(c, text, maxW){
  text = String(text == null ? "" : text);
  var toks = text.match(/\s+|[぀-ヿ㐀-鿿가-힯豈-﫿　-〿＀-￯]|[^\s぀-ヿ㐀-鿿가-힯豈-﫿　-〿＀-￯]+/g) || [];
  var lines = [], cur = "";
  function W(s){ return c.measureText(s.replace(/\s+$/, "")).width; }
  function push(){ var l = cur.replace(/\s+$/, ""); if(l) lines.push(l); cur = ""; }
  toks.forEach(function(tok){
    if(/^\s+$/.test(tok)){ if(cur) cur += " "; return; }
    var t = cur + tok;
    if(W(t) <= maxW || !cur.replace(/\s+$/, "") || NO_START.indexOf(tok[0]) >= 0){ cur = t; }
    else { push(); cur = tok; }
    if(W(cur) > maxW && cur.length > 1 && !/\s/.test(cur) && !CJK.test(cur)){
      var chars = Array.from ? Array.from(cur) : cur.split(""), part = "";
      cur = "";
      chars.forEach(function(ch){ if(part && c.measureText(part + ch).width > maxW && NO_START.indexOf(ch) < 0){ lines.push(part); part = ch; } else part += ch; });
      cur = part;
    }
  });
  push();
  return lines;
}
function clip(c, l, maxW){
  var s = l.slice(0, -1);
  while(s.length > 1 && c.measureText(s + "…").width > maxW) s = s.slice(0, -1);
  return s.replace(/[\s,，、]+$/, "") + "…";
}
function wrap(c, text, x, y, maxW, lh, maxLines){
  var lines = wrapLines(c, text, maxW);
  if(maxLines && lines.length > maxLines){ lines = lines.slice(0, maxLines); lines[maxLines - 1] = clip(c, lines[maxLines - 1], maxW); }
  lines.forEach(function(l, k){ c.fillText(l, x, y + k * lh); });
  return lines.length * lh;
}
function rr(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
function f(wt, px){ return wt + " " + px + "px " + FONT; }
function fit(c, text, wt, px, maxW, minPx){ var mn = minPx || 20; c.font = f(wt, px); while(px > mn && c.measureText(text).width > maxW){ px -= px > 24 ? 2 : 1; c.font = f(wt, px); } return px; }
function pill(c, x, y, center){
  var t = Z("娱乐模拟", "Just for fun");
  c.font = f("700", 24); var pw = c.measureText(t).width + 32, px = center ? x - pw / 2 : x;
  c.fillStyle = "#f4c542"; rr(c, px, y, pw, 42, 21); c.fill();
  c.fillStyle = "#1a1a1a"; c.fillText(t, center ? x : x + 16, y + 28);
  return pw;
}
function slamLabel(res){
  if(res < 0 || res === undefined) return "—";
  return (isEn() ? ["R1","R2","R3","R16","QF","SF","Final","Champion"] : ["第1轮","第2轮","第3轮","16强","8强","4强","亚军","冠军"])[res] || "—";
}
var W = 1080, PADX = 90;
function newCanvas(h){ var cv = document.createElement("canvas"); cv.width = W; cv.height = h; return cv; }
function header(c, label){
  var x = PADX, y = 130, t = Z("网球生涯模拟器 · ", "My Tennis Career · ") + label;
  c.font = f("700", 24); var pw = c.measureText(Z("娱乐模拟", "Just for fun")).width + 32;
  c.fillStyle = "#e8eaed"; fit(c, t, "700", 34, W - 2 * x - 18 - pw, 24); c.fillText(t, x, y);
  var tw = c.measureText(t).width;
  pill(c, x + tw + 18, y - 32);
  return y;
}
function section(c, t, y){ c.fillStyle = "#e8eaed"; c.font = f("700", 30); c.fillText(t, PADX, y); return y + 46; }
function finish(cv, y, minH, theme){
  var outH = Math.min(cv.height, Math.max(minH || 1350, Math.ceil(y + 170)));
  var out = newCanvas(outH), o = out.getContext("2d");
  var bg = o.createLinearGradient(0, 0, 0, outH);
  var th = theme || ["#0e1a14", "#0b1118"];
  bg.addColorStop(0, th[0]); bg.addColorStop(1, th[1]);
  o.fillStyle = bg; o.fillRect(0, 0, W, outH);
  o.strokeStyle = th[2] || "rgba(215,242,90,0.08)"; o.lineWidth = 3;
  o.strokeRect(60, 60, W - 120, outH - 120); o.beginPath(); o.moveTo(60, outH / 2); o.lineTo(W - 60, outH / 2); o.stroke();
  o.drawImage(cv, 0, 0, W, outH, 0, 0, W, outH);
  o.fillStyle = "#c9ced4"; o.font = f("700", 24); o.fillText(Z("网球生涯模拟器 · Ben师傅 出品", "My Tennis Career · by Ben Shifu"), PADX, outH - 118);
  var disc = Z("娱乐模拟：人物与数据均为虚构或近似值，与真实球员和赛事无关。", "Just for fun: all players and stats are fictional or approximate, unrelated to real players or events.");
  o.fillStyle = "#6f7782"; fit(o, disc, "500", 21, W - 2 * PADX, 15);
  o.fillText(disc, PADX, outH - 84);
  return out;
}
function initials(name){
  var n = String(name || "").trim();
  if(/[぀-ヿ㐀-鿿가-힯]/.test(n)) return n.slice(0, Math.min(2, n.length));
  var parts = n.split(/\s+/).filter(Boolean);
  return ((parts[0] || "?")[0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
function careerSpan(s){ return isEn() ? (s.proYear ? "Pro " + s.proYear + " · " : "") + "Retired " + s.lastYear : (s.proYear ? "转职业 " + s.proYear + " · " : "") + "退役 " + s.lastYear; }
function grade(v){ return v >= 93 ? "S" : v >= 87 ? "A" : v >= 81 ? "B" : v >= 74 ? "C" : "D"; }
var GRADE_COL = { S:"#f4c542", A:"#d7f25a", B:"#5fb4f0", C:"#c9ced4", D:"#8b939e" };
function slamCounts(s){ var c = [0,0,0,0]; (s.slams || []).forEach(function(m){ c[m.slam]++; }); return c; }
function boxSlams(c, y, names, counts, best){
  var sw = (W - 2 * PADX - 3 * 16) / 4;
  names.forEach(function(n, i){
    var cx = PADX + i * (sw + 16), won = counts[i] > 0;
    c.fillStyle = won ? "rgba(244,197,66,0.22)" : "rgba(255,255,255,0.06)"; rr(c, cx, y, sw, 104, 18); c.fill();
    n = slamN(n, i);
    var nl = CJK.test(n) ? (n.length > 4 ? n.slice(0, 4) : n) : n;
    c.fillStyle = "#8b939e"; fit(c, nl, "500", 24, sw - 36, 16); c.fillText(nl, cx + 20, y + 38);
    var rl = won ? (counts[i] > 1 ? Z("冠军×", "Champion ×") + counts[i] : Z("冠军", "Champion")) : slamLabel(best[i]);
    c.fillStyle = won ? "#f4c542" : "#ffffff"; fit(c, rl, "800", 34, sw - 36);
    c.fillText(rl, cx + 20, y + 84);
  });
  return y + 104;
}

function drawOverview(s, extra){
  var cv = newCanvas(3400), c = cv.getContext("2d"), x = PADX, y = header(c, Z("生涯档案", "Career"));
  var dbl = s.dblMode === "double", en = isEn();
  y += 110;
  fit(c, s.name, "800", 84, W - 2 * x); c.fillStyle = "#ffffff"; c.fillText(s.name, x, y);
  y += 56;
  var sub = en ? s.country + " · " + (s.gender === "f" ? "Women's" : "Men's") + (dbl ? " doubles" : " singles") + " · Born " + s.birthYear + " · Retired at " + s.retireAge
               : s.country + " · " + (s.gender === "f" ? "女子" : "男子") + (dbl ? "双打" : "") + " · " + s.birthYear + " 年生 · " + s.retireAge + " 岁退役";
  c.fillStyle = "#9aa3ad"; fit(c, sub, "500", 32, W - 2 * x);
  c.fillText(sub, x, y);
  y += 78;
  var ttl = en ? "“" + s.title + "”" : "「" + s.title + "」";
  c.fillStyle = "#d7f25a"; fit(c, ttl, "800", 54, W - 2 * x + 14, 30); c.fillText(ttl, x - (en ? 0 : 14), y);
  if(s.eulogy){ y += 58; c.fillStyle = "#c9ced4"; c.font = f("500", 28); y += wrap(c, s.eulogy, x, y, W - 2 * x, 42, 7) - 42; }
  y += 50;
  var dRate = (s.dw + s.dl) ? Math.round(s.dw / (s.dw + s.dl) * 100) + "%" : "";
  var cells = dbl ? [
    [Z("双打最高排名", "Doubles career-high"), s.dbest ? "#" + s.dbest : "—", s.dwk1 ? Z("双打世界第一 " + s.dwk1 + " 周", "Doubles No. 1 for " + pl(s.dwk1, "wk")) : ""],
    [Z("双打大满贯", "Doubles Slams"), String(s.dslams || 0), ""],
    [Z("双打冠军", "Doubles titles"), String(s.dtt || 0), ""],
    [Z("职业奖金", "Prize money"), TC.fmtMoney(s.prize), ""],
    [Z("双打胜负", "Doubles W-L"), (s.dw || 0) + "-" + (s.dl || 0), dRate],
    [Z("单打最高排名", "Singles career-high"), s.best ? "#" + s.best : "—", ""]
  ] : [
    [Z("最高排名", "Career-high"), s.best ? "#" + s.best : "—", s.bestAge ? Z(s.bestAge + " 岁", "at " + s.bestAge) : ""],
    [Z("大满贯", "Grand Slams"), String(s.slamCount), s.dslams ? Z("双打 ", "Doubles ") + s.dslams : ""],
    [Z("巡回赛冠军", "Tour titles"), String(s.titles), s.tt.FINALS ? Z("含总决赛 " + s.tt.FINALS, "incl. " + s.tt.FINALS + " Year-End Finals") : ""],
    [Z("职业奖金", "Prize money"), TC.fmtMoney(s.prize), ""],
    [Z("巡回赛胜负", "Tour W-L"), (s.tw || 0) + "-" + (s.tl || 0), (s.tw + s.tl) ? Math.round(s.tw / (s.tw + s.tl) * 100) + "%" : Z("未进过正赛", "Never made a main draw")],
    [Z("世界第一", "Weeks at No. 1"), s.wk1 ? Z(s.wk1 + " 周", pl(s.wk1, "wk")) : "—", s.ye1 ? Z("年终第一 " + s.ye1 + " 次", "Year-end No. 1 ×" + s.ye1) : ""]
  ];
  var cw = (W - 2 * x - 2 * 24) / 3, chh = 150;
  cells.forEach(function(cell, i){
    var cx = x + (i % 3) * (cw + 24), cy = y + Math.floor(i / 3) * (chh + 22);
    c.fillStyle = "rgba(255,255,255,0.06)"; rr(c, cx, cy, cw, chh, 22); c.fill();
    c.fillStyle = "#8b939e"; fit(c, cell[0], "500", 26, cw - 44, 18); c.fillText(cell[0], cx + 24, cy + 44);
    c.fillStyle = "#ffffff"; fit(c, cell[1], "800", cell[1].length > 7 ? 40 : 50, cw - 44, 26); c.fillText(cell[1], cx + 24, cy + 104);
    if(cell[2]){ c.fillStyle = "#8b939e"; fit(c, cell[2], "500", 22, cw - 44, 16); c.fillText(cell[2], cx + 24, cy + 136); }
  });
  y += 2 * chh + 22 + 60;
  var sn = extra && extra.slamNames || Z(["澳网","法网","温网","美网"], SLAM_EN);
  if(dbl){ y = section(c, Z("双打大满贯", "Doubles Grand Slams"), y) - 22; y = boxSlams(c, y, sn, s.dslamN || [0,0,0,0], s.dslamBest || [-1,-1,-1,-1]) + 56; }
  else { y = section(c, Z("四大满贯", "Grand Slams"), y) - 22; y = boxSlams(c, y, sn, slamCounts(s), s.slamBest) + 56; }
  var lines = [], tt = s.tt || {};
  if(en){
    if(s.golden) lines.push("🥇 Golden Slam: all four Slams plus Olympic gold in one year");
    else if(s.calSlam) lines.push("🌟 Calendar Grand Slam" + (s.calSlam > 1 ? " ×" + s.calSlam : ""));
    else if(s.careerSlam) lines.push("💎 Career Grand Slam (completed in " + s.careerSlam + ")");
    if(s.hof && s.hof.inducted) lines.push("🏛 Inducted into the Hall of Fame");
    if(s.maxStreak >= 20) lines.push("🔥 Longest win streak: " + s.maxStreak);
    if(s.jbest) lines.push("Junior career-high #" + s.jbest + (tt.JSLAM ? ", " + pl(tt.JSLAM, "Junior Grand Slam title") : ""));
    if(s.ncaa) lines.push((s.degree ? "NCAA graduate" : "Played NCAA tennis") + (tt.NCAA ? " · NCAA champion" : ""));
    if(!dbl && s.dbest && s.dbest <= 300) lines.push("Doubles career-high #" + s.dbest + (s.dtt ? ", " + pl(s.dtt, "doubles title") : ""));
    if(s.medals.length) lines.push("Olympics: " + s.medals.map(function(m){ return m.y + " " + TC.medalNm(m.m); }).join(", "));
    if(s.nation0) lines.push("Represented " + TC.inCty(TC.ctyNmZh(s.nation0)) + ", later switched to " + TC.inCty(s.country));
  } else {
    if(s.golden) lines.push("🥇 金满贯：同一年包揽四大满贯和奥运金牌");
    else if(s.calSlam) lines.push("🌟 年度全满贯 " + (s.calSlam > 1 ? s.calSlam + " 次" : ""));
    else if(s.careerSlam) lines.push("💎 职业全满贯（" + s.careerSlam + " 年集齐）");
    if(s.hof && s.hof.inducted) lines.push("🏛 入选网球名人堂");
    if(s.maxStreak >= 20) lines.push("🔥 最长 " + s.maxStreak + " 连胜");
    if(s.jbest) lines.push("青少年最高排名 #" + s.jbest + (s.tt.JSLAM ? "，" + s.tt.JSLAM + " 个少年大满贯" : ""));
    if(s.ncaa) lines.push(s.degree ? "NCAA 毕业生" + (s.tt.NCAA ? " · 全美大学冠军" : "") : "曾打过 NCAA" + (s.tt.NCAA ? " · 全美大学冠军" : ""));
    if(!dbl && s.dbest && s.dbest <= 300) lines.push("双打最高排名 #" + s.dbest + (s.dtt ? "，" + s.dtt + " 个双打冠军" : ""));
    if(s.medals.length) lines.push("奥运会：" + s.medals.map(function(m){ return m.y + " " + m.m; }).join("、"));
    if(s.nation0) lines.push("曾代表" + s.nation0 + "出战，后转籍" + s.country);
  }
  var rv = s.rivals || {};
  if(rv.rival) lines.push(Z("宿敌 " + rv.rival.n + "（交手 " + rv.rival.w + "-" + rv.rival.l + "）", "Rival: " + rv.rival.n + " (H2H " + rv.rival.w + "-" + rv.rival.l + ")"));
  if(s.luxury && s.luxury.length) lines.push(Z("场外生活：", "Off court: ") + s.luxury.slice(0, 4).map(TC.luxNm).join(Z("、", ", ")));
  if(s.academy || s.charity) lines.push([s.academy ? Z("创办了自己的网球学院", "Founded a tennis academy") : "", s.charity ? Z("成立了慈善基金", "Started a charity foundation") : ""].filter(Boolean).join(Z("，", " · ")));
  c.font = f("500", 28); c.fillStyle = "#c9ced4";
  lines.slice(0, 8).forEach(function(l){ y += wrap(c, l, x, y, W - 2 * x, 40, 2) + 4; });
  if(lines.length) y += 22;
  var peak = s.msg && s.msg[30] ? 30 : 25;
  var age = function(a){ return Z(a + " 岁", "Age " + a); };
  var qs = [[12, age(12)], [18, age(18)], [peak, age(peak)], [99, Z("告别时", "Farewell")]].filter(function(q){ return s.msg && s.msg[q[0]]; });
  if(qs.length){
    y = section(c, Z("心里话", "In their own words"), y);
    qs.forEach(function(q){
      c.fillStyle = "#8b939e"; fit(c, q[1], "500", 28, 112, 20); c.fillText(q[1], x, y);
      c.font = f("500", 28);
      c.fillStyle = "#d7f25a"; y += wrap(c, (en ? "“" : "「") + s.msg[q[0]] + (en ? "”" : "」"), x + 120, y, W - 2 * x - 120, 40, 2) + 10;
    });
    y += 16;
  }
  var hl = (extra && extra.highlights) || [];
  if(hl.length){
    y = section(c, Z("高光时刻", "Highlights"), y);
    hl.slice(0, 8).forEach(function(h){
      c.fillStyle = "#8b939e"; fit(c, age(h.a), "500", 26, 94, 18); c.fillText(age(h.a), x, y);
      c.font = f("500", 26);
      c.fillStyle = "#e8eaed"; y += wrap(c, h.t.replace(/ · \+.*$/, ""), x + 100, y, W - 2 * x - 100, 36, 2) + 8;
    });
    y += 16;
  }
  if(s.cohort && s.cohort.length){
    y = section(c, Z("同届的他们", "Your cohort"), y) - 2;
    c.font = f("500", 24);
    s.cohort.slice(0, 4).forEach(function(co){ c.fillStyle = "#c9ced4"; y += wrap(c, Z(co.n + "（" + co.c + "）：" + co.text, co.n + " (" + co.c + "): " + co.text), x, y, W - 2 * x, 34, 1) + 4; });
    y += 14;
  }
  if(extra && extra.rarity){ c.fillStyle = "#e8577a"; c.font = f("700", 30); y += wrap(c, extra.rarity, x, y + 10, W - 2 * x, 42, 2); }
  return finish(cv, y, 1350);
}

var ATTR_ZH = { srv:"发球", fh:"正手", bh:"反手", net:"网前", vari:"多样性", body:"身体", mnt:"心理" };
var ATTR_EN = { srv:"Serve", fh:"Forehand", bh:"Backhand", net:"Net", vari:"Variety", body:"Fitness", mnt:"Mental" };
function attrN(k){ return isEn() ? ATTR_EN[k] : ATTR_ZH[k]; }
var ATTR_ORDER = ["srv","fh","bh","net","vari","body","mnt"];
function drawPlayer(s){
  var cv = newCanvas(1440), c = cv.getContext("2d"), x = PADX, y = header(c, Z("球员卡", "Player Card")), en = isEn();
  var dbl = s.dblMode === "double", A = s.peakA || {};
  y += 40;
  var cx0 = x + 110, cy0 = y + 110;
  var gr = c.createLinearGradient(cx0 - 110, cy0 - 110, cx0 + 110, cy0 + 110); gr.addColorStop(0, "#d7f25a"); gr.addColorStop(1, "#4fd18b");
  c.fillStyle = gr; c.beginPath(); c.arc(cx0, cy0, 110, 0, Math.PI * 2); c.fill();
  var ini = initials(s.name);
  c.fillStyle = "#0e1a14"; fit(c, ini, "900", 92, 170); c.textAlign = "center"; c.fillText(ini, cx0, cy0 + 32); c.textAlign = "left";
  var tx = x + 260, tw = W - PADX - tx;
  fit(c, s.name, "800", 60, tw); c.fillStyle = "#ffffff"; c.fillText(s.name, tx, y + 70);
  var l1 = s.country + " · " + (en ? (s.gender === "f" ? "Women's" : "Men's") + (dbl ? " doubles" : " singles") : (s.gender === "f" ? "女子" : "男子") + (dbl ? "双打" : "单打")) + " · " + careerSpan(s);
  var l2 = TC.htText(s.height) + " · " + (en ? (s.hand === "L" ? "Left-handed" : "Right-handed") + " · " + (s.bh === "1" ? "One-handed backhand" : "Two-handed backhand")
                                     : (s.hand === "L" ? "左手持拍" : "右手持拍") + " · " + (s.bh === "1" ? "单手反拍" : "双手反拍"));
  c.fillStyle = "#9aa3ad"; fit(c, l1, "500", 28, tw); c.fillText(l1, tx, y + 118);
  fit(c, l2, "500", 28, tw); c.fillText(l2, tx, y + 160);
  var st = styleN(s.style);
  c.fillStyle = "#d7f25a"; fit(c, st, "700", 30, tw); c.fillText(st, tx, y + 206);
  y += 245;
  var og = grade(s.peakOvr || 0);
  c.fillStyle = "rgba(255,255,255,0.06)"; rr(c, x, y, W - 2 * x, 104, 24); c.fill();
  c.fillStyle = "#8b939e"; fit(c, Z("巅峰综合评级", "Peak rating"), "600", 28, 250); c.fillText(Z("巅峰综合评级", "Peak rating"), x + 32, y + 64);
  c.fillStyle = GRADE_COL[og]; c.font = f("900", 84); c.textAlign = "right"; c.fillText(og, W - x - 36, y + 86); c.textAlign = "left";
  var weapon = ATTR_ORDER.slice().sort(function(a, b){ return (A[b] || 0) - (A[a] || 0); })[0];
  var wl = Z("最强一项：", "Strongest: ") + attrN(weapon);
  c.fillStyle = "#c9ced4"; fit(c, wl, "600", 28, W - 2 * x - 300 - 110); c.fillText(wl, x + 300, y + 64);
  y += 144;
  var R0 = 205, rcx = W / 2, rcy = y + R0 + 62, n = ATTR_ORDER.length;
  function pt(i, r){ var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [rcx + Math.cos(a) * r, rcy + Math.sin(a) * r]; }
  c.strokeStyle = "rgba(255,255,255,0.12)"; c.lineWidth = 2;
  [0.25, 0.5, 0.75, 1].forEach(function(k){ c.beginPath(); for(var i = 0; i < n; i++){ var p = pt(i, R0 * k); if(i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.closePath(); c.stroke(); });
  for(var i = 0; i < n; i++){ var pe = pt(i, R0); c.beginPath(); c.moveTo(rcx, rcy); c.lineTo(pe[0], pe[1]); c.stroke(); }
  c.beginPath();
  ATTR_ORDER.forEach(function(k, i){ var v = Math.max(0.1, Math.min(1, ((A[k] || 40) - 40) / 59)); var p = pt(i, R0 * v); if(i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
  c.closePath(); c.fillStyle = "rgba(215,242,90,0.30)"; c.fill(); c.strokeStyle = "#d7f25a"; c.lineWidth = 4; c.stroke();
  ATTR_ORDER.forEach(function(k, i){
    var p = pt(i, R0 + 62), g2 = grade(A[k] || 0);
    c.textAlign = "center"; c.fillStyle = "#e8eaed"; c.font = f("600", 28); c.fillText(attrN(k), p[0], p[1] - 4);
    c.fillStyle = GRADE_COL[g2]; c.font = f("900", 34); c.fillText(g2, p[0], p[1] + 34); c.textAlign = "left";
  });
  y = rcy + R0 + 86;
  var rate = function(w, l){ return (w + l) ? Math.round(w / (w + l) * 100) + "%" : "—"; };
  var tiles = dbl ? [[Z("双打最高", "Doubles high"), s.dbest ? "#" + s.dbest : "—"], [Z("双打大满贯", "Doubles Slams"), String(s.dslams || 0)], [Z("双打冠军", "Doubles titles"), String(s.dtt || 0)], [Z("双打胜率", "Doubles win %"), rate(s.dw || 0, s.dl || 0)]]
                  : [[Z("最高排名", "Career-high"), s.best ? "#" + s.best : "—"], [Z("大满贯", "Grand Slams"), String(s.slamCount)], [Z("巡回赛冠军", "Tour titles"), String(s.titles)], [Z("巡回赛胜率", "Tour win %"), rate(s.tw || 0, s.tl || 0)]];
  var tw4 = (W - 2 * x - 3 * 16) / 4;
  tiles.forEach(function(t, i){
    var tx4 = x + i * (tw4 + 16);
    c.fillStyle = "rgba(255,255,255,0.06)"; rr(c, tx4, y, tw4, 112, 20); c.fill();
    c.fillStyle = "#8b939e"; fit(c, t[0], "500", 24, tw4 - 36, 16); c.fillText(t[0], tx4 + 20, y + 38);
    c.fillStyle = "#ffffff"; fit(c, t[1], "800", 44, tw4 - 36); c.fillText(t[1], tx4 + 20, y + 92);
  });
  y += 112 + 36;
  var note = Z("评级按巅峰时期能力：S 顶尖 · A 一流 · B 优秀 · C 合格 · D 待提高", "Grades reflect peak ability: S elite · A top-class · B strong · C solid · D developing");
  c.fillStyle = "#8b939e"; fit(c, note, "500", 22, W - 2 * x, 16); c.fillText(note, x, y);
  return finish(cv, 0, 1440);
}

var COORDS = {
  "澳网":[145,-37.8,"AUS"],"法网":[2.35,48.86,"FRA"],"温网":[-0.2,51.43,"GBR"],"美网":[-73.85,40.75,"USA"],
  "布里斯班":[153,-27.5,"AUS"],"奥克兰":[174.8,-36.85,"NZL"],"蒙彼利埃":[3.88,43.6,"FRA"],"达拉斯":[-96.8,32.8,"USA"],"鹿特丹":[4.48,51.92,"NED"],
  "多哈":[51.5,25.3,"QAT"],"迪拜":[55.3,25.2,"UAE"],"印第安维尔斯":[-116.3,33.7,"USA"],"迈阿密":[-80.2,25.8,"USA"],"马拉喀什":[-8,31.6,"MAR"],
  "蒙特卡洛":[7.42,43.74,"MON"],"巴塞罗那":[2.17,41.39,"ESP"],"马德里":[-3.7,40.4,"ESP"],"罗马":[12.5,41.9,"ITA"],"日内瓦":[6.14,46.2,"SUI"],
  "斯图加特":[9.18,48.78,"GER"],"哈雷":[8.36,52.06,"GER"],"马略卡":[2.65,39.57,"ESP"],"华盛顿":[-77,38.9,"USA"],"加拿大":[-73.6,45.5,"CAN"],
  "辛辛那提":[-84.5,39.1,"USA"],"温斯顿塞勒姆":[-80.2,36.1,"USA"],"成都":[104.07,30.67,"CHN"],"东京":[139.7,35.7,"JPN"],"北京":[116.4,39.9,"CHN"],
  "上海":[121.47,31.23,"CHN"],"巴塞尔":[7.59,47.56,"SUI"],"巴黎":[2.35,48.86,"FRA"],"梅斯":[6.18,49.12,"FRA"],
  "阿德莱德":[138.6,-34.9,"AUS"],"林茨":[14.29,48.3,"AUT"],"阿布扎比":[54.37,24.45,"UAE"],"梅里达":[-89.6,20.97,"MEX"],"查尔斯顿":[-79.93,32.78,"USA"],
  "拉巴特":[-6.84,34.02,"MAR"],"女王杯":[-0.21,51.49,"GBR"],"柏林":[13.4,52.52,"GER"],"伊斯特本":[0.28,50.77,"GBR"],"蒙特雷":[-100.3,25.67,"MEX"],
  "首尔":[127,37.57,"KOR"],"中网":[116.4,39.9,"CHN"],"武网":[114.3,30.6,"CHN"],"宁波":[121.55,29.87,"CHN"],"香港":[114.17,22.3,"HKG"],
  "安塔利亚":[30.7,36.9,"TUR"],"蒙纳斯提尔":[10.8,35.77,"TUN"],"沙姆沙伊赫":[34.33,27.9,"EGY"],"曼谷":[100.5,13.75,"THA"],"深圳":[114.06,22.54,"CHN"],
  "南京":[118.8,32.06,"CHN"],"张家港":[120.55,31.87,"CHN"],"横滨":[139.64,35.44,"JPN"],"堪培拉":[149.13,-35.28,"AUS"],"坦帕":[-82.46,27.95,"USA"],
  "克利夫兰":[-81.7,41.5,"USA"],"瓜达拉哈拉":[-103.35,20.67,"MEX"],"伊斯坦布尔":[28.98,41,"TUR"],"金奈":[80.27,13.08,"IND"],"台北":[121.56,25.03,"TPE"],
  "珀斯":[115.86,-31.95,"AUS"],"突尼斯":[10.18,36.8,"TUN"],"圣保罗":[-46.63,-23.55,"BRA"],"布宜诺斯艾利斯":[-58.38,-34.6,"ARG"],"圣地亚哥":[-70.67,-33.45,"CHI"],
  "萨拉戈萨":[-0.88,41.65,"ESP"],"佩鲁贾":[12.39,43.11,"ITA"],"艾克斯":[5.45,43.53,"FRA"],"布拉格":[14.42,50.08,"CZE"],"海尔布隆":[9.22,49.14,"GER"],
  "萨格勒布":[15.98,45.81,"CRO"],"波尔图":[-8.61,41.15,"POR"],"利马":[-77.04,-12.05,"PER"],"贝尔格莱德":[20.46,44.8,"SRB"],"卡利亚里":[9.11,39.22,"ITA"],
  "诺丁汉":[-1.15,52.95,"GBR"],"伊尔克利":[-1.82,53.92,"GBR"],"苏比顿":[-0.3,51.39,"GBR"],"伯明翰":[-1.9,52.48,"GBR"],
  "贝加莫":[9.67,45.69,"ITA"],"坦佩雷":[23.76,61.5,"FIN"],"赫尔辛基":[24.94,60.17,"FIN"],"布雷斯特":[-4.49,48.39,"FRA"],"奥尔良":[1.9,47.9,"FRA"],
  "摩德纳":[10.93,44.65,"ITA"],"克诺克":[3.29,51.35,"BEL"],
  "特拉拉尔根":[146.53,-38.2,"AUS"],"波多黎各":[-66.1,18.47,"PUR"],"米兰青年杯":[9.19,45.46,"ITA"],"大阪":[135.5,34.69,"JPN"],"罗汉普顿":[-0.24,51.45,"GBR"],
  "大学公园":[-76.94,38.99,"USA"],"北京青年赛":[116.4,39.9,"CHN"],"墨西哥城":[-99.13,19.43,"MEX"],
  "Eddie Herr 国际青少年赛":[-82.57,27.5,"USA"],"橘子碗":[-80.23,26.13,"USA"]
};
var FINALS_AT = { ITA:[7.68,45.07,"ITA","都灵"], SAU:[46.7,24.7,"SAU","利雅得"] };
var CITY_ZH = { "女王杯":"伦敦", "中网":"北京", "武网":"武汉", "加拿大":"蒙特利尔", "北京青年赛":"北京", "米兰青年杯":"米兰", "Eddie Herr 国际青少年赛":"布雷登顿", "橘子碗":"种植园市", "澳网":"墨尔本", "法网":"巴黎", "温网":"伦敦", "美网":"纽约" };
var LAND = [
  [-168,66,-162,70,-140,70,-128,70,-110,73,-95,72,-82,73,-78,63,-90,58,-95,60,-80,52,-79,57,-65,60,-60,55,-56,52,-66,45,-70,42,-75,38,-76,35,-81,31,-80,26,-82,26,-84,30,-90,29,-97,27,-97,22,-92,19,-88,21,-87,16,-83,14,-83,10,-79,9,-77,8,-80,7,-86,12,-92,14,-96,16,-105,20,-106,23,-112,30,-115,30,-110,23,-117,32,-120,34,-124,40,-124,48,-128,51,-135,57,-140,60,-150,60,-152,58,-158,57,-164,55,-158,59,-165,62,-165,65],
  [-55,60,-45,60,-40,65,-22,70,-20,77,-18,81,-35,83,-60,82,-70,78,-58,75,-55,70,-52,65],
  [-80,9,-77,8,-72,12,-62,11,-52,5,-50,0,-44,-2,-35,-5,-35,-9,-39,-15,-41,-22,-48,-26,-53,-34,-58,-35,-57,-38,-62,-39,-65,-42,-67,-46,-66,-48,-69,-52,-68,-55,-72,-54,-75,-48,-74,-42,-73,-37,-71,-30,-70,-18,-76,-14,-81,-6,-80,-2,-78,2,-77,7],
  [-9,37,-9,43,-2,43.5,-1,46,-4,48,2,51,5,53,8,54,8,57,10,58,11,56,13,55,18,55,21,57,24,59.5,22,60.5,21,63,25,65.5,22,66,17,63,18,60,12,56,10,59,6,58,5,62,12,66,16,69,22,70.5,30,70,40,68,44,68,50,69,60,70,68,73,73,72,80,73,88,75,100,77,112,74,130,72,140,72,150,71,160,70,170,70,180,68,180,65,176,62,163,60,163,57,156,51,160,61,150,59,142,59,136,54,140,48,135,43,130,42,129,35,126,35,126,39,121,40,122,37,119,35,122,30,120,25,114,22,108,21,106,18,109,12,105,9,100,13,100,8,103,1.5,98,8,98,16,94,17,90,22,86,20,80,15,78,8,73,16,72,21,66,25,57,25,56,27,50,30,48,29,51,25,56,26,57,23,60,22,55,17,52,16,43,13,39,21,35,28,34,31,35,36,30,36.5,27,37,26,40,28,41,23,40,24,38,22,37,19,40,20,42,14,45.5,12.5,44,18,40,15,38,16,40,12,42,10,44,7,43.5,3,43,3,42,0,39,-2,37,-5,36],
  [-17,15,-17,21,-13,27,-10,30,-6,36,3,37,10,37,11,33,20,31,25,32,32,31,35,28,33,22,38,18,43,12,51,12,50,8,45,2,40,-3,40,-10,35,-20,33,-26,28,-33,20,-35,18,-32,15,-26,12,-17,13,-11,12,-5,9,0,9,4,3,6,-4,5,-8,4,-12,7,-15,11],
  [44,-25,47,-25,50,-15,49,-12,44,-16],
  [114,-22,114,-34,118,-35,124,-33,131,-31,138,-35,141,-38,147,-38,150,-37,153,-31,153,-25,146,-19,142,-11,136,-12,136,-15,130,-12,126,-14,122,-18],
  [172,-34,178,-38,175,-41,171,-46,167,-46,172,-41],
  [130,31,132,34,135,34,140,35,141,38,142,42,145,44,141,45,140,42,139,38,136,37,133,36],
  [-5,50,1,51,2,53,-1,55,-2,57,-3,59,-6,58,-5,55,-3,54,-5,52],
  [-10,52,-6,52,-6,55,-8,55,-10,54],
  [95,5,106,-6,104,-6,98,0],[109,2,117,7,119,1,116,-4,110,-3],[105,-6,115,-8,106,-7.5],[131,-1,141,-3,150,-10,141,-9,137,-5],
  [120,18,122,18,124,12,126,7,122,7,120,14],[120,22,122,25,121,25],[-24,64,-14,64,-14,66,-22,66.5],[-85,22,-74,20,-78,22.5],[80,6,82,7,81,9.5,79.8,8]
];
function inPoly(px, py, a){
  var inside = false;
  for(var i = 0, j = a.length - 2; i < a.length; j = i, i += 2){
    var xi = a[i], yi = a[i + 1], xj = a[j], yj = a[j + 1];
    if(((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}
var LV_ZH = { SLAM:"大满贯", FINALS:"总决赛", T1000:"1000赛", T500:"500赛", T250:"250赛", CH175:"挑战赛", CH125:"挑战赛", CH75:"挑战赛", CH50:"挑战赛", M25:"ITF", M15:"ITF", JSLAM:"少年大满贯", J500:"青少年", J300:"青少年", J200:"青少年", J100:"青少年", J60:"青少年", J30:"青少年" };
var LV_EN = { SLAM:"Grand Slam", FINALS:"Year-End Finals", T1000:"1000", T500:"500", T250:"250", CH175:"Challenger", CH125:"Challenger", CH75:"Challenger", CH50:"Challenger", M25:"ITF", M15:"ITF", JSLAM:"Junior Grand Slam", J500:"Junior", J300:"Junior", J200:"Junior", J100:"Junior", J60:"Junior", J30:"Junior" };
var LV_W ={ SLAM:6, FINALS:5, T1000:4, T500:3, T250:3, JSLAM:2.5 };
function mapPoints(s){
  var cities = {};
  (s.wins || []).forEach(function(w){
    var co = w.lv === "FINALS" ? (FINALS_AT[w.c] ? FINALS_AT[w.c] : null) : COORDS[w.n];
    if(!co) return;
    var key = w.lv === "FINALS" ? co[3] : (CITY_ZH[w.n] || w.n);
    var e = cities[key] || (cities[key] = { n: key, lon: co[0], lat: co[1], cc: co[2], cnt: 0, w: 0, lv: {}, slam: false });
    e.cnt++; e.w += LV_W[w.lv] || 1; if(w.lv === "SLAM") e.slam = true;
    var lz = isEn() ? (LV_EN[w.lv] || "Title") + (w.d ? " doubles" : "") : (LV_ZH[w.lv] || "冠军") + (w.d ? "双打" : ""); e.lv[lz] = (e.lv[lz] || 0) + 1;
  });
  return Object.keys(cities).map(function(k){ return cities[k]; }).sort(function(a, b){ return b.w - a.w || b.cnt - a.cnt; });
}
function drawMap(s){
  var cv = newCanvas(2000), c = cv.getContext("2d"), x = PADX, y = header(c, Z("冠军地图", "Title Map"));
  var pts = mapPoints(s), total = pts.reduce(function(t, p){ return t + p.cnt; }, 0), ccs = {};
  pts.forEach(function(p){ ccs[p.cc] = 1; });
  y += 100;
  var mt = Z(s.name + " 的冠军足迹", s.name + "'s title trail");
  fit(c, mt, "800", 60, W - 2 * x); c.fillStyle = "#ffffff"; c.fillText(mt, x, y);
  var nc = Object.keys(ccs).length;
  var ms = Z(total + " 个冠军 · " + pts.length + " 座城市 · " + nc + " 个国家/地区", pl(total, "title") + " · " + pl(pts.length, "city", "cities") + " · " + pl(nc, "country/region", "countries/regions"));
  y += 56; c.fillStyle = "#9aa3ad"; fit(c, ms, "500", 30, W - 2 * x);
  c.fillText(ms, x, y);
  y += 50;
  var mx = 60, mw = W - 120, latT = 80, latB = -56, mh = Math.round(mw * (latT - latB) / 360);
  var X = function(lon){ return mx + (lon + 180) / 360 * mw; }, Y = function(lat){ return y + (latT - lat) / (latT - latB) * mh; };
  c.fillStyle = "rgba(255,255,255,0.04)"; rr(c, mx - 10, y - 14, mw + 20, mh + 28, 24); c.fill();
  c.fillStyle = "rgba(201,206,212,0.28)";
  for(var lat = latT - 1.25; lat > latB; lat -= 2.5){
    for(var lon = -178.75; lon < 180; lon += 2.5){
      for(var q = 0; q < LAND.length; q++){ if(inPoly(lon, lat, LAND[q])){ c.beginPath(); c.arc(X(lon), Y(lat), 2.6, 0, Math.PI * 2); c.fill(); break; } }
    }
  }
  pts.slice().reverse().forEach(function(p){
    var px = X(p.lon), py = Y(p.lat), r = 7 + 3.2 * Math.sqrt(p.cnt), col = p.slam ? "244,197,66" : "215,242,90";
    var gl = c.createRadialGradient(px, py, 0, px, py, r * 2.6); gl.addColorStop(0, "rgba(" + col + ",0.55)"); gl.addColorStop(1, "rgba(" + col + ",0)");
    c.fillStyle = gl; c.beginPath(); c.arc(px, py, r * 2.6, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgb(" + col + ")"; c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#0b1118"; c.lineWidth = 2; c.stroke();
  });
  y += mh + 70;
  y = section(c, Z("夺冠城市", "Title cities"), y);
  var colW = (W - 2 * x - 30) / 2, shown = pts.slice(0, 14);
  shown.forEach(function(p, i){
    var cx = x + (i % 2) * (colW + 30), cy = y + Math.floor(i / 2) * 78;
    c.fillStyle = p.slam ? "#f4c542" : "#d7f25a"; c.beginPath(); c.arc(cx + 10, cy - 10, 9, 0, Math.PI * 2); c.fill();
    var cn = cityN(p.n) + (p.cnt > 1 ? " ×" + p.cnt : "");
    c.fillStyle = "#ffffff"; fit(c, cn, "700", 30, colW - 40); c.fillText(cn, cx + 32, cy);
    c.fillStyle = "#8b939e"; c.font = f("500", 22);
    var det = Object.keys(p.lv).map(function(k){ return k + (p.lv[k] > 1 ? Z(" ", " ×") + p.lv[k] : ""); }).join(Z("、", ", "));
    wrap(c, det, cx + 32, cy + 32, colW - 40, 28, 1);
  });
  y += Math.ceil(shown.length / 2) * 78 + 10;
  if(pts.length > shown.length){ c.fillStyle = "#8b939e"; c.font = f("500", 24); c.fillText(Z("还有 " + (pts.length - shown.length) + " 座城市……", "+" + pl(pts.length - shown.length, "more city", "more cities") + "…"), x, y); y += 40; }
  return finish(cv, y, 1350);
}

function drawRivals(s){
  var cv = newCanvas(2200), c = cv.getContext("2d"), x = PADX, y = header(c, Z("我的时代", "My Era"));
  y += 100;
  var y0 = s.proYear || s.firstYear;
  var era = Z("我的时代：" + y0 + " 到 " + s.lastYear + " 年", "My era: " + y0 + "–" + s.lastYear);
  c.fillStyle = "#ffffff"; fit(c, era, "800", 56, W - 2 * x); c.fillText(era, x, y);
  y += 70;
  var list = s.champs || [], maxS = Math.max(1, list.reduce(function(m, e){ return Math.max(m, e.s); }, 0));
  y = section(c, Z("同时代的大满贯冠军", "Slam champions of my era"), y) + 36;
  list.forEach(function(e, i){
    var rowH = 96, ry = y + i * rowH;
    c.fillStyle = e.me ? "rgba(215,242,90,0.14)" : "rgba(255,255,255,0.05)"; rr(c, x, ry - 50, W - 2 * x, rowH - 14, 18); c.fill();
    c.fillStyle = e.me ? "#d7f25a" : "#8b939e"; c.font = f("800", 30); c.fillText(String(i + 1), x + 20, ry);
    var nm = e.n + (e.me ? Z("（你）", " (you)") : "");
    c.fillStyle = e.me ? "#d7f25a" : "#ffffff"; fit(c, nm, "700", 30, 330); c.fillText(nm, x + 64, ry);
    var sub = e.c + (e.lg ? Z(" · 一代名将", " · Legend") : "") + (e.h ? Z(" · 交手 ", " · H2H ") + e.h.w + "-" + e.h.l : "");
    c.fillStyle = "#8b939e"; fit(c, sub, "500", 21, W - 2 * x - 64 - 150, 16);
    c.fillText(sub, x + 64, ry + 26);
    var bx = x + 430, bw = W - 2 * x - 430 - 120, bl = Math.max(6, bw * e.s / maxS);
    c.fillStyle = e.me ? "#d7f25a" : "rgba(244,197,66,0.75)"; rr(c, bx, ry - 22, bl, 26, 13); c.fill();
    c.fillStyle = "#ffffff"; c.font = f("800", 32); c.textAlign = "right"; c.fillText("🏆 " + e.s, W - x - 18, ry); c.textAlign = "left";
  });
  y += list.length * 96 + 30;
  var rv = s.rivals || {};
  var boxes = [[Z("⚔️ 宿敌", "⚔️ Rival"), rv.rival, Z("交手最多、比分最胶着", "Most meetings, closest H2H")], [Z("😖 最大苦主", "😖 Nemesis"), rv.master, Z("赢你最多的人", "Beat you the most")], [Z("😎 最大仆人", "😎 Favorite victim"), rv.servant, Z("你赢得最多的人", "You beat them the most")]].filter(function(b){ return b[1]; });
  if(boxes.length){
    y = section(c, Z("交手记录", "Head-to-head"), y);
    var bw3 = (W - 2 * x - (boxes.length - 1) * 20) / boxes.length;
    boxes.forEach(function(b, i){
      var bx = x + i * (bw3 + 20);
      c.fillStyle = "rgba(255,255,255,0.06)"; rr(c, bx, y, bw3, 200, 22); c.fill();
      c.fillStyle = "#8b939e"; fit(c, b[0], "600", 24, bw3 - 40, 18); c.fillText(b[0], bx + 22, y + 44);
      c.fillStyle = "#ffffff"; fit(c, b[1].n, "800", 32, bw3 - 40); c.fillText(b[1].n, bx + 22, y + 96);
      c.fillStyle = "#d7f25a"; c.font = f("800", 40); c.fillText(b[1].w + "-" + b[1].l, bx + 22, y + 150);
      c.fillStyle = "#6f7782"; fit(c, b[2], "500", 20, bw3 - 40, 15); c.fillText(b[2], bx + 22, y + 184);
    });
    y += 250;
  }
  if(s.beatLegend){
    y = section(c, Z("名场面", "Signature moment"), y);
    c.fillStyle = "#c9ced4"; c.font = f("500", 28);
    var bl = s.beatLegend;
    y += wrap(c, Z(bl.y + " 年，你在" + bl.ev + "击败了一代名将 " + bl.n + "。", "In " + bl.y + ", you beat the legendary " + bl.n + " at " + bl.ev + "."), x, y, W - 2 * x, 40, 2) + 10;
  }
  return finish(cv, y, 1350);
}

function drawHof(s){
  var H2 = 1360, cv = newCanvas(H2), c = cv.getContext("2d");
  var bg = c.createLinearGradient(0, 0, 0, H2); bg.addColorStop(0, "#1b1a12"); bg.addColorStop(1, "#0e0d08");
  c.fillStyle = bg; c.fillRect(0, 0, W, H2);
  c.strokeStyle = "#c9a646"; c.lineWidth = 6; c.strokeRect(50, 50, W - 100, H2 - 100);
  c.lineWidth = 2; c.strokeRect(74, 74, W - 148, H2 - 148);
  function laurel(dir){
    c.fillStyle = "#c9a646";
    for(var i = 0; i < 8; i++){
      var a = (200 - i * 8) * Math.PI / 180;   // 从下往上沿圆弧排列
      var rx = W / 2 + dir * Math.abs(Math.cos(a)) * 330, ry = 330 - Math.sin(a) * 330;
      c.save(); c.translate(rx, ry); c.rotate(dir * (Math.PI - a) + (dir > 0 ? Math.PI / 2 : -Math.PI / 2) + dir * 0.5);
      c.beginPath(); if(c.ellipse) c.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2); else c.arc(0, 0, 12, 0, Math.PI * 2); c.fill(); c.restore();
    }
  }
  c.textAlign = "center";
  var en = isEn();
  c.textAlign = "center";
  pill(c, W / 2, 120, true);
  c.fillStyle = "#c9a646"; c.font = f("700", en ? 30 : 34); c.fillText(Z("网 球 名 人 堂", "TENNIS HALL OF FAME"), W / 2, 240);
  var big = Z("入选证书", "Certificate of Induction");
  c.fillStyle = "#f3e3b0"; if(en) fit(c, big, "900", 64, 520, 40); else c.font = f("900", 88); c.fillText(big, W / 2, en ? 340 : 350);
  laurel(-1); laurel(1);
  c.fillStyle = "#b8a77a"; c.font = f("500", 30); c.fillText(Z("兹证明", "This certifies that"), W / 2, 470);
  c.fillStyle = "#ffffff"; fit(c, s.name, "800", 80, W - 260); c.fillText(s.name, W / 2, 570);
  var cs = s.country + " · " + careerSpan(s);
  c.fillStyle = "#b8a77a"; fit(c, cs, "500", 30, W - 260); c.fillText(cs, W / 2, 625);
  var rs = s.hof && s.hof.reasons && s.hof.reasons.length ? s.hof.reasons : [Z("卓越的职业生涯", "an outstanding career")];
  var reasons = en ? (rs.length > 1 ? rs.slice(0, -1).join(", ") + " and " + rs[rs.length - 1] : rs[0]) : rs.join("、");
  c.fillStyle = "#e8dcb8"; c.font = f("500", 34);
  var yy = 730;
  var txt = Z("以 " + reasons + " 的成就，于 " + (s.lastYear + 3) + " 年正式入选网球名人堂。",
              "was inducted into the Tennis Hall of Fame in " + (s.lastYear + 3) + " for " + reasons + ".");
  var lines = wrapLines(c, txt, W - 300);
  if(lines.length > 4){ lines = lines.slice(0, 4); lines[3] = clip(c, lines[3], W - 300); }
  c.textAlign = "center"; lines.forEach(function(l, k){ c.fillText(l, W / 2, yy + k * 54); });
  yy += Math.min(4, lines.length) * 54 + 50;
  var nums = [[Z("大满贯", "Grand Slams"), String(s.slamCount)], [Z("巡回赛冠军", "Tour titles"), String(s.titles)], [Z("最高排名", "Career-high"), s.best ? "#" + s.best : "—"]];
  if(s.dblMode === "double") nums = [[Z("双打大满贯", "Doubles Slams"), String(s.dslams || 0)], [Z("双打冠军", "Doubles titles"), String(s.dtt || 0)], [Z("双打最高", "Doubles high"), s.dbest ? "#" + s.dbest : "—"]];
  nums.forEach(function(n, k){
    var cx = W / 2 + (k - 1) * 290;
    c.fillStyle = "#f4c542"; c.font = f("900", 70); c.fillText(n[1], cx, yy + 60);
    c.fillStyle = "#b8a77a"; fit(c, n[0], "500", 26, 270); c.fillText(n[0], cx, yy + 104);
  });
  yy += 190;
  c.strokeStyle = "#c9a646"; c.lineWidth = 2; c.beginPath(); c.moveTo(W / 2 - 220, yy); c.lineTo(W / 2 + 220, yy); c.stroke();
  c.fillStyle = "#e8dcb8"; c.font = f("700", 28); c.fillText(Z("网球生涯模拟器 · Ben师傅 出品", "My Tennis Career · by Ben Shifu"), W / 2, yy + 50);
  var disc = Z("娱乐模拟：人物与数据均为虚构，与真实名人堂及赛事组织无关。", "Just for fun: players and stats are fictional, unrelated to any real Hall of Fame or tennis organization.");
  c.fillStyle = "#7d7458"; fit(c, disc, "500", 21, W - 200, 15); c.fillText(disc, W / 2, H2 - 110);
  c.textAlign = "left";
  return cv;
}

TC.cardList = function(s){
  var list = [{ k: "overview", zh: "总览", en: "Overview" }, { k: "player", zh: "球员卡", en: "Player card" }];
  if((s.wins || []).some(function(w){ return COORDS[w.n] || w.lv === "FINALS"; })) list.push({ k: "map", zh: "冠军地图", en: "Title map" });
  if((s.champs || []).length >= 2 || (s.rivals && (s.rivals.rival || s.rivals.master || s.rivals.servant))) list.push({ k: "rivals", zh: "我的时代", en: "My era" });
  if(s.hof && s.hof.inducted) list.push({ k: "hof", zh: "名人堂证书", en: "Hall of Fame" });
  return list;
};
TC.drawShareCard = function(k, s, extra){
  if(k === "player") return drawPlayer(s);
  if(k === "map") return drawMap(s);
  if(k === "rivals") return drawRivals(s);
  if(k === "hof") return drawHof(s);
  return drawOverview(s, extra);
};
TC.drawCard = function(s, extra){ return drawOverview(s, extra); };
})();
