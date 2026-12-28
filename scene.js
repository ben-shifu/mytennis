(function(){
var TC = window.TC = window.TC || {}, D = TC.DATA;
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
function replayTxt(){ return Z("开局码重玩", "Start-code replay"); }
function replayW(c, s){ if(!s || !s.replay) return 0; c.font = f("600", 22); return c.measureText(replayTxt()).width + 32; }
function replayTag(c, x, y, s, col){
  var w = replayW(c, s); if(!w) return;
  c.save(); c.textAlign = "left"; c.strokeStyle = c.fillStyle = col || "rgba(232,234,237,.72)"; c.lineWidth = 2;
  rr(c, x + 1, y + 1, w - 2, 40, 20); c.stroke(); c.fillText(replayTxt(), x + 16, y + 29); c.restore();
}
function slamLabel(res){
  if(res < 0 || res === undefined) return "—";
  return (isEn() ? ["R1","R2","R3","R16","QF","SF","Final","Champion"] : ["第1轮","第2轮","第3轮","16强","8强","4强","亚军","冠军"])[res] || "—";
}
var W = 1080, PADX = 90;
function newCanvas(h){ var cv = document.createElement("canvas"); cv.width = W; cv.height = h; return cv; }
function header(c, label, s){
  var x = PADX, y = 130, t = Z("网球生涯模拟器 · ", "My Tennis Career · ") + label;
  c.font = f("700", 24); var pw = c.measureText(Z("娱乐模拟", "Just for fun")).width + 32, rw = replayW(c, s);
  c.fillStyle = "#e8eaed"; fit(c, t, "700", 34, W - 2 * x - 18 - pw - (rw ? rw + 12 : 0), 24); c.fillText(t, x, y);
  var tw = c.measureText(t).width;
  pill(c, x + tw + 18, y - 32); replayTag(c, x + tw + 18 + pw + 12, y - 32, s);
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
  if(showVer && TC.VER){ o.fillStyle = "#8b939c"; o.font = f("600", 24); o.textAlign = "right"; o.fillText("v" + TC.VER, W - PADX, outH - 118); o.textAlign = "left"; }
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
  var cv = newCanvas(3400), c = cv.getContext("2d"), x = PADX, y = header(c, Z("生涯档案", "Career"), s);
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
  var intro = s.lf && s.lf.digest ? s.lf.digest.join(en ? " " : "") : s.eulogy;
  if(intro){ y += 58; c.fillStyle = "#c9ced4"; c.font = f("500", 30); y += wrap(c, intro, x, y, W - 2 * x, 46, 7) - 46; }
  y += 50;
  var dRate = (s.dw + s.dl) ? Math.round(s.dw / (s.dw + s.dl) * 100) + "%" : "";
  var cells = dbl ? [
    [Z("双打最高排名", "Doubles career-high"), s.dbest ? "#" + s.dbest : "—", s.dwk1 ? Z("双打世界第一 " + s.dwk1 + " 周", "Doubles No. 1 for " + pl(s.dwk1, "wk")) : ""],
    [Z("双打大满贯", "Doubles Slams"), String(s.dslams || 0), ""],
    [Z("双打冠军", "Doubles titles"), String(s.dtt || 0), ""],
    [Z("职业奖金", "Prize money"), TC.fmtMoney(s.prize), s.spon ? Z("赞助 ", "Sponsors ") + TC.fmtMoney(s.spon) : ""],
    [Z("双打胜负", "Doubles W-L"), (s.dw || 0) + "-" + (s.dl || 0), dRate],
    [Z("单打最高排名", "Singles career-high"), s.best ? "#" + s.best : "—", ""]
  ] : [
    [Z("最高排名", "Career-high"), s.best ? "#" + s.best : "—", s.bestAge ? Z(s.bestAge + " 岁", "at " + s.bestAge) : ""],
    [Z("大满贯", "Grand Slams"), String(s.slamCount), s.dslams ? Z("双打 ", "Doubles ") + s.dslams : ""],
    [Z("巡回赛冠军", "Tour titles"), String(s.titles), s.tt.FINALS ? Z("含总决赛 " + s.tt.FINALS, "incl. " + s.tt.FINALS + " Year-End Finals") : ""],
    [Z("职业奖金", "Prize money"), TC.fmtMoney(s.prize), s.spon ? Z("赞助 ", "Sponsors ") + TC.fmtMoney(s.spon) : ""],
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
    if(s.golden) lines.push("💫 Calendar Golden Slam: all four Slams plus Olympic gold in one year");
    else if(s.careerGold) lines.push("💫 Career Golden Slam (completed in " + s.careerGold + ")");
    else if(s.calSlam) lines.push("🌟 Calendar Grand Slam" + (s.calSlam > 1 ? " ×" + s.calSlam : ""));
    else if(s.careerSlam) lines.push("💎 Career Grand Slam (completed in " + s.careerSlam + ")");
    if(s.masters) lines.push("👑 " + s.mastersNm + ": won all " + s.m1000All + " events");
    else if(!dbl && tt.T1000) lines.push("1000-level titles: " + tt.T1000 + " (" + s.m1000 + " of " + s.m1000All + " events)");
    if(s.hof && s.hof.inducted) lines.push("🏛 Inducted into the Hall of Fame in " + s.hofYear + ", five years after retiring");
    if(s.maxStreak >= 20) lines.push("🔥 Longest win streak: " + s.maxStreak);
    if(s.jbest) lines.push("Junior career-high #" + s.jbest + (tt.JSLAM ? ", " + pl(tt.JSLAM, "Junior Grand Slam title") : ""));
    if(s.ncaa) lines.push((s.degree ? "NCAA graduate" : "Played NCAA tennis") + (tt.NCAA ? " · NCAA champion" : ""));
    if(!dbl && s.dbest && s.dbest <= 300) lines.push("Doubles career-high #" + s.dbest + (s.dtt ? ", " + pl(s.dtt, "doubles title") : ""));
    if(s.medals.length) lines.push("Olympics: " + s.medals.map(function(m){ return TC.olyTag(m.y) + " " + TC.medalNm(m.m); }).join(", "));
    if(s.dmedals && s.dmedals.length) lines.push("Olympic doubles: " + s.dmedals.map(function(m){ return TC.olyTag(m.y) + " " + TC.medalNm(m.m); }).join(", "));
    if(s.nation0) lines.push("Represented " + TC.inCty(TC.ctyNmZh(s.nation0)) + ", later switched to " + TC.inCty(s.country));
  } else {
    if(s.golden) lines.push("💫 年度金满贯：同一年包揽四大满贯和奥运金牌");
    else if(s.careerGold) lines.push("💫 金满贯：四大满贯 + 奥运金牌（" + s.careerGold + " 年集齐）");
    else if(s.calSlam) lines.push("🌟 年度全满贯 " + (s.calSlam > 1 ? s.calSlam + " 次" : ""));
    else if(s.careerSlam) lines.push("💎 职业全满贯（" + s.careerSlam + " 年集齐）");
    if(s.masters) lines.push("👑 " + s.mastersNm + "：集齐全部 " + s.m1000All + " 站 1000 赛");
    else if(!dbl && tt.T1000) lines.push("1000 赛冠军 " + tt.T1000 + " 个（集齐 " + s.m1000 + "/" + s.m1000All + " 站）");
    if(s.hof && s.hof.inducted) lines.push("🏛 " + s.hofYear + " 年（退役五年后）入选网球名人堂");
    if(s.maxStreak >= 20) lines.push("🔥 最长 " + s.maxStreak + " 连胜");
    if(s.jbest) lines.push("青少年最高排名 #" + s.jbest + (s.tt.JSLAM ? "，" + s.tt.JSLAM + " 个青少年大满贯" : ""));
    if(s.ncaa) lines.push(s.degree ? "NCAA 毕业生" + (s.tt.NCAA ? " · 全美大学冠军" : "") : "曾打过 NCAA" + (s.tt.NCAA ? " · 全美大学冠军" : ""));
    if(!dbl && s.dbest && s.dbest <= 300) lines.push("双打最高排名 #" + s.dbest + (s.dtt ? "，" + s.dtt + " 个双打冠军" : ""));
    if(s.medals.length) lines.push("奥运会：" + s.medals.map(function(m){ return TC.olyTag(m.y) + " " + m.m; }).join("、"));
    if(s.dmedals && s.dmedals.length) lines.push("奥运双打：" + s.dmedals.map(function(m){ return TC.olyTag(m.y) + " " + m.m; }).join("、"));
    if(s.nation0) lines.push("曾代表" + s.nation0 + "出战，后转籍" + s.country);
  }
  var rv = s.rivals || {};
  if(rv.rival) lines.push(Z("宿敌 " + rv.rival.n + "（交手 " + rv.rival.w + "-" + rv.rival.l + "）", "Rival: " + rv.rival.n + " (H2H " + rv.rival.w + "-" + rv.rival.l + ")"));
  var lf = s.lf;
  if(lf && (lf.mx.w.length || lf.tm.t.length)) lines.push([lf.mx.w.length ? Z("混双大满贯 " + lf.mx.w.length + " 个", pl(lf.mx.w.length, "mixed doubles Slam")) : "", lf.tm.t.length ? Z("团体赛冠军 ", "Team titles ") + TC.life.years(lf.tm.t.map(function(t){ return t.y; }).filter(function(y, i, a){ return a.indexOf(y) === i; })) : ""].filter(Boolean).join(Z("，", " · ")));
  if(lf && lf.after) lines.unshift(lf.after.e + " " + Z("退役以后：", "After tennis: ") + [lf.after.nm].concat(lf.after.side.map(function(z){ return z.nm; })).join(Z("、", ", ")));
  if(s.luxury && s.luxury.length) lines.push(Z("场外生活：", "Off court: ") + s.luxury.slice(0, 4).map(TC.luxNm).join(Z("、", ", ")));
  if(s.academy || s.charity) lines.push([s.academy ? Z("创办了自己的网球学院", "Founded a tennis academy") : "", s.charity ? Z("成立了慈善基金", "Started a charity foundation") : ""].filter(Boolean).join(Z("，", " · ")));
  c.font = f("500", 28); c.fillStyle = "#c9ced4";
  lines.slice(0, 10).forEach(function(l){ y += wrap(c, l, x, y, W - 2 * x, 40, 2) + 4; });
  if(lines.length) y += 22;
  var age = function(a){ return Z(a + " 岁", "Age " + a); };
  var qs = [[99, Z("告别时", "Farewell")]].filter(
    function(q){ return s.msg && s.msg[q[0]]; });
  if(qs.length){
    y = section(c, Z("心里话", "In their own words"), y);
    qs.forEach(function(q){
      c.fillStyle = "#8b939e"; fit(c, q[1], "500", 28, 112, 20); c.fillText(q[1], x, y);
      c.font = f("500", 28);
      c.fillStyle = "#d7f25a"; y += wrap(c, (en ? "“" : "「") + s.msg[q[0]] + (en ? "”" : "」"), x + 120, y, W - 2 * x - 120, 40, 2) + 10;
    });
    y += 16;
  }
  var mm = (extra && extra.moments) || [];
  if(mm.length){
    y = section(c, Z("关键时刻", "Key moments"), y);
    mm.forEach(function(h){
      c.fillStyle = "#8b939e"; fit(c, age(h.a), "500", 28, 100, 18); c.fillText(age(h.a), x, y);
      var t = h.e + " " + h.t; c.fillStyle = "#e8eaed"; fit(c, t, "500", 28, W - 2 * x - 112, 18); c.fillText(t, x + 112, y); y += 46;
    });
    y += 14;
  }
  var ac = extra && extra.ach;
  if(ac && ac.list.length){
    y = section(c, Z("本局成就 · " + ac.n + " 个", "Achievements · " + ac.n), y) - 10;
    var ax = x; c.font = f("700", 26);
    ac.list.slice(0, 12).forEach(function(a){
      var t = a.e + " " + a.t, w2 = c.measureText(t).width + 36; if(ax + w2 > W - x){ ax = x; y += 62; }
      c.fillStyle = "rgba(244,197,66,.16)"; rr(c, ax, y - 24, w2, 50, 25); c.fill(); c.fillStyle = "#f7d873"; c.fillText(t, ax + 18, y + 10); ax += w2 + 12;
    });
    y += 76;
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
  var cv = newCanvas(1440), c = cv.getContext("2d"), x = PADX, y = header(c, Z("球员卡", "Player Card"), s), en = isEn();
  var dbl = s.dblMode === "double", A = s.peakA || {};
  y += 40;
  var cx0 = x + 110, cy0 = y + 110;
  var gr = c.createLinearGradient(cx0 - 110, cy0 - 110, cx0 + 110, cy0 + 110); gr.addColorStop(0, "#d7f25a"); gr.addColorStop(1, "#4fd18b");
  c.fillStyle = gr; c.beginPath(); c.arc(cx0, cy0, 110, 0, Math.PI * 2); c.fill();
  var lk = lookOf(s); c.save(); c.beginPath(); c.arc(cx0, cy0, 110, 0, Math.PI * 2); c.clip(); c.fillStyle = KIT[lk.sh][0]; c.beginPath(); c.arc(cx0, cy0 + 150, 92, Math.PI, 0); c.fill(); c.fillStyle = lk.sk; rr(c, cx0 - 20, cy0 + 48, 40, 40, 16); c.fill(); headOf(c, cx0, cy0 + 2, 60, s, lk); c.restore();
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
var LV_ZH = { SLAM:"大满贯", FINALS:"总决赛", T1000:"1000赛", T500:"500赛", T250:"250赛", CH175:"挑战赛", CH125:"挑战赛", CH75:"挑战赛", CH50:"挑战赛", M25:"ITF", M15:"ITF", JSLAM:"青少年大满贯", J500:"青少年", J300:"青少年", J200:"青少年", J100:"青少年", J60:"青少年", J30:"青少年" };
var LV_EN = { SLAM:"Grand Slam", FINALS:"Year-End Finals", T1000:"1000", T500:"500", T250:"250", CH175:"Challenger", CH125:"Challenger", CH75:"Challenger", CH50:"Challenger", M25:"ITF", M15:"ITF", JSLAM:"Junior Grand Slam", J500:"Junior", J300:"Junior", J200:"Junior", J100:"Junior", J60:"Junior", J30:"Junior" };
var LV_W ={ SLAM:6, FINALS:5, T1000:4, T500:3, T250:3, JSLAM:2.5 };
function mapPoints(s){
  var cities = {};
  (s.wins || []).forEach(function(w){
    if(w.d && s.dblMode !== "double") return;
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
  var cv = newCanvas(2000), c = cv.getContext("2d"), x = PADX, y = header(c, Z("冠军地图", "Title Map"), s);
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
  var cv = newCanvas(2200), c = cv.getContext("2d"), x = PADX, y = header(c, Z("我的时代", "My Era"), s);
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
  var boxes = [[Z("⚔️ 宿敌", "⚔️ Rival"), rv.rival, Z("交手最多、比分最胶着", "Most meetings, closest H2H")], [Z("😖 苦主", "😖 Nemesis"), rv.master, Z("赢你最多的人", "Beat you the most")], [Z("😎 仆人", "😎 Favorite victim"), rv.servant, Z("你赢最多的人", "You beat them the most")]].filter(function(b){ return b[1]; });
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
      var a = (200 - i * 8) * Math.PI / 180;
      var rx = W / 2 + dir * Math.abs(Math.cos(a)) * 330, ry = 330 - Math.sin(a) * 330;
      c.save(); c.translate(rx, ry); c.rotate(dir * (Math.PI - a) + (dir > 0 ? Math.PI / 2 : -Math.PI / 2) + dir * 0.5);
      c.beginPath(); if(c.ellipse) c.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2); else c.arc(0, 0, 12, 0, Math.PI * 2); c.fill(); c.restore();
    }
  }
  c.textAlign = "center";
  var en = isEn();
  c.textAlign = "center";
  c.font = f("700", 24); var hp = c.measureText(Z("娱乐模拟", "Just for fun")).width + 32, hr = replayW(c, s), hs = hr ? (hr + 12) / 2 : 0;
  pill(c, W / 2 - hs, 120, true); replayTag(c, W / 2 - hs + hp / 2 + 12, 120, s, "#b8a77a");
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
  var txt = Z("以 " + reasons + " 的成就，在退役五年后的 " + s.hofYear + " 年正式入选网球名人堂。",
              "was inducted into the Tennis Hall of Fame in " + s.hofYear + ", five years after retiring, for " + reasons + ".");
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

var SK = ["#fbdcc4", "#f3c8a4", "#e6b088", "#c98d62", "#9b6440", "#6b4129"], HR = ["#1d1a1c", "#3a2418", "#5c3a21", "#8a5a2e", "#d9b25f", "#a5482a"];
var LOOKS = {
  east: [[1, 0], [1, 1], [2, 0], [0, 0], [1, 2], [2, 1]], north: [[0, 4], [0, 3], [0, 2], [1, 2], [1, 4], [0, 5], [1, 1], [4, 0]],
  south: [[1, 1], [2, 0], [2, 1], [1, 2], [3, 0], [1, 3], [2, 2]], sasia: [[3, 0], [4, 0], [2, 0], [3, 1]], africa: [[5, 0], [4, 0], [5, 1], [3, 0], [1, 2]],
  mix: [[0, 4], [1, 2], [2, 1], [3, 0], [4, 0], [5, 0], [1, 0], [0, 5], [1, 3]]
};
function lookOf(s){
  var o = (D.COUNTRIES || []).filter(function(x){ return x.c === s.homeC; })[0] || {}, gp = o.grp || "", h = hash(s.name + "|" + s.birthYear);
  var k = /^(zh|ja|ko|vi|th|ph|id)$/.test(gp) ? "east" : /^(ru|cz|pl|no|lv|lt|hu|de|nl|fi)$/.test(gp) ? "north" : /^(es|it|pt|sr|ro|el|gr|bg|ar|tr|he)$/.test(gp) ? "south" : /^(hi|in)$/.test(gp) ? "sasia" : gp === "ng" || /^(ZIM|KEN|NGR|CIV|SEN|EGY)$/.test(s.homeC || "") ? "africa" : "mix";
  var L = LOOKS[k], p = L[h % L.length]; return { sk: SK[p[0]], hr: HR[p[1]], st: (h >>> 8) % 4, cap: (h >>> 12) % 4, sh: (h >>> 16) % 5 };
}
var KIT = [["#e8577a", "#ffffff"], ["#ffffff", "#2456a6"], ["#2f6fd0", "#ffe45c"], ["#1fa27a", "#ffffff"], ["#f08a3c", "#26324a"]];
function headOf(c, x, y, r, s, k){
  var f2 = s.gender === "f", P = Math.PI, arc = function(cx, cy, a, b, e){ c.beginPath(); c.arc(cx, cy, a, b, e); c.fill(); }, kit = KIT[k.sh];
  c.fillStyle = k.hr;
  if(f2){ if(k.st === 0){ c.beginPath(); c.moveTo(x + r * .5, y - r * .7); c.quadraticCurveTo(x + r * 2.1, y - r * .6, x + r * 1.5, y + r * 1.7); c.quadraticCurveTo(x + r * 1.1, y + r * .6, x + r * .4, y + r * .1); c.fill(); } else if(k.st === 1) arc(x, y - r * 1.25, r * .5, 0, P * 2); else if(k.st === 2){ rr(c, x - r * 1.1, y - r * .4, r * 2.2, r * 1.75, r * .7); c.fill(); } else { rr(c, x + r * .75, y - r * .1, r * .42, r * 2.1, r * .2); c.fill(); rr(c, x - r * 1.17, y - r * .1, r * .42, r * 2.1, r * .2); c.fill(); } arc(x, y - r * .1, r * 1.08, 0, P * 2); }
  else if(k.st === 1){ for(var i = 0; i < 9; i++) arc(x + Math.cos(P + i * P / 8) * r * .92, y - r * .22 + Math.sin(P + i * P / 8) * r * .85, r * .34, 0, P * 2); } else if(k.st === 2) { rr(c, x - r * 1.06, y - r * .5, r * 2.12, r * 1.25, r * .5); c.fill(); arc(x, y - r * .15, r * 1.06, P, 0); } else arc(x, y - r * .12, r * 1.05, P * .98, P * .02);
  c.fillStyle = k.sk; arc(x - r * .97, y + r * .08, r * .2, 0, P * 2); arc(x + r * .97, y + r * .08, r * .2, 0, P * 2);
  c.beginPath(); c.moveTo(x - r * .95, y - r * .15); c.quadraticCurveTo(x - r * .95, y + r * .75, x - r * .35, y + r * .98); c.quadraticCurveTo(x, y + r * 1.1, x + r * .35, y + r * .98); c.quadraticCurveTo(x + r * .95, y + r * .75, x + r * .95, y - r * .15); c.quadraticCurveTo(x + r * .9, y - r * .95, x, y - r * .95); c.quadraticCurveTo(x - r * .9, y - r * .95, x - r * .95, y - r * .15); c.fill();
  c.fillStyle = k.hr; c.beginPath(); c.moveTo(x - r * 1.02, y - r * .2);
  if(f2 || k.st === 0) { c.quadraticCurveTo(x - r * .7, y - r * .62, x + r * .15, y - r * .66); c.quadraticCurveTo(x + r * .8, y - r * .6, x + r * 1.02, y - r * .15); } else if(k.st === 3){ c.lineTo(x - r * .55, y - r * .72); c.lineTo(x + r * .55, y - r * .72); c.lineTo(x + r * 1.02, y - r * .2); } else { c.quadraticCurveTo(x, y - r * .95, x + r * 1.02, y - r * .2); }
  c.quadraticCurveTo(x + r * 1.02, y - r * 1.2, x, y - r * 1.2); c.quadraticCurveTo(x - r * 1.02, y - r * 1.2, x - r * 1.02, y - r * .2); c.fill();
  if(k.cap === 1){ c.fillStyle = kit[1]; c.beginPath(); c.moveTo(x - r * 1.03, y - r * .28); c.quadraticCurveTo(x, y - r * .62, x + r * 1.03, y - r * .28); c.lineTo(x + r * 1.0, y - r * .55); c.quadraticCurveTo(x, y - r * .92, x - r * 1.0, y - r * .55); c.closePath(); c.fill(); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = r * .04; c.stroke(); }
  else if(k.cap === 2){ c.fillStyle = kit[1]; c.beginPath(); c.arc(x, y - r * .38, r * 1.08, P, 0); c.fill(); c.fillStyle = kit[0] === "#ffffff" ? "#2456a6" : kit[0]; rr(c, x - r * 1.0, y - r * .5, r * 2.0, r * .26, r * .13); c.fill(); }
  c.fillStyle = k.hr; [-1, 1].forEach(function(d){ rr(c, x + d * r * .38 - r * .2, y - r * .17, r * .4, r * .09, r * .04); c.fill(); });
  c.fillStyle = "#ffffff"; [-1, 1].forEach(function(d){ c.beginPath(); if(c.ellipse) c.ellipse(x + d * r * .37, y + r * .12, r * .17, r * .13, 0, 0, P * 2); else c.arc(x + d * r * .37, y + r * .12, r * .15, 0, P * 2); c.fill(); });
  c.fillStyle = "#2a1c16"; [-1, 1].forEach(function(d){ arc(x + d * r * .37, y + r * .12, r * .105, 0, P * 2); });
  c.strokeStyle = "rgba(90,40,25,.45)"; c.lineWidth = r * .06; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y + r * .22); c.quadraticCurveTo(x + r * .12, y + r * .4, x - r * .02, y + r * .42); c.stroke();
  c.fillStyle = "#8c3b34"; c.beginPath(); c.arc(x, y + r * .56, r * .3, .12, P - .12); c.closePath(); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x, y + r * .56, r * .3, .12, .5); c.arc(x, y + r * .56, r * .3, P - .5, P - .12); c.closePath(); c.fill();
}
function drawPlayerFig(c, x, y, z, s, win){
  var k = lookOf(s), kit = KIT[k.sh], f2 = s.gender === "f", P = Math.PI, pose = win ? "cup" : { srv: "serve", net: "volley", base: "fore", all: "back" }[s.styleKey] || "fore";
  c.save(); c.translate(x, y); if(s.hand !== "L") c.scale(-1, 1);
  c.lineCap = "round"; c.lineJoin = "round";
  var limb = function(col, w, pts){ c.strokeStyle = col; c.lineWidth = w * z; c.beginPath(); c.moveTo(pts[0] * z, pts[1] * z); c.quadraticCurveTo(pts[2] * z, pts[3] * z, pts[4] * z, pts[5] * z); c.stroke(); };
  c.fillStyle = "rgba(0,0,0,.28)"; c.beginPath(); if(c.ellipse) c.ellipse(0, .4 * z, 10 * z, 1.9 * z, 0, 0, P * 2); else c.arc(0, 0, 6 * z, 0, P * 2); c.fill();
  var L = { cup: [[-2, -13, -2.6, -6, -3, -1], [2, -13, 2.6, -6, 3, -1]], serve: [[-2, -13, -3.4, -7, -3.4, -1], [2, -13, 4.6, -8, 5.4, -1.6]], fore: [[-2, -13, -5.6, -8, -6, -1], [2, -13, 5.6, -8.6, 6, -1]], back: [[-2, -13, -5.4, -8.4, -6, -1], [2, -13, 4.4, -8, 5.4, -1]], volley: [[-2, -13, -6.4, -8.6, -5.4, -1], [2, -13, 6.4, -8.6, 6.6, -1]] }[pose], w0 = f2 ? 2.5 : 2.9;
  L.forEach(function(p){ limb(k.sk, w0, p); limb("#ffffff", w0 * .92, [p[4] - (p[4] - p[2]) * .12, p[5] - 2.6, p[4], p[5] - 1.6, p[4], p[5] - .6]); c.fillStyle = kit[1] === "#ffffff" ? "#f4f4f4" : kit[1]; rr(c, (p[4] - 1.9) * z, (p[5] - .7) * z, 4.4 * z, 2 * z, .9 * z); c.fill(); });
  var R0 = { cup: [-4.6, -22.6, -8.6, -28, -4.6, -35], serve: [-4.6, -22.6, -7.4, -29, -6.2, -35.4], fore: [-4.6, -22.6, -9.4, -21.6, -10.8, -25.6], back: [-4.6, -22.6, -7.6, -18.2, -2, -18.8], volley: [-4.6, -22.6, -9.2, -21, -7.6, -17.4] }[pose], R1 = { cup: [4.6, -22.6, 8.6, -28, 4.6, -35], serve: [4.6, -22.6, 10.2, -25.4, 9, -31], fore: [4.6, -22.6, 8.6, -18, 12.4, -20], back: [4.6, -22.6, 5.6, -17.4, -2.2, -17.6], volley: [4.6, -22.6, 9.6, -20.4, 10.8, -24.8] }[pose];
  var racket = function(hx, hy, an){ c.save(); c.translate(hx * z, hy * z); c.rotate(an); c.strokeStyle = "#20262e"; c.lineWidth = 1.15 * z; c.beginPath(); c.moveTo(0, .8 * z); c.lineTo(0, -4.6 * z); c.stroke(); c.lineWidth = .7 * z; c.beginPath(); c.moveTo(0, -4.4 * z); c.lineTo(-1.8 * z, -7 * z); c.moveTo(0, -4.4 * z); c.lineTo(1.8 * z, -7 * z); c.stroke();
    c.beginPath(); if(c.ellipse) c.ellipse(0, -10.6 * z, 3.5 * z, 4.6 * z, 0, 0, P * 2); else c.arc(0, -10.6 * z, 4 * z, 0, P * 2); c.fillStyle = "rgba(255,255,255,.2)"; c.fill(); c.save(); c.clip(); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = .12 * z; for(var i = -4; i <= 4; i++){ c.beginPath(); c.moveTo(i * .85 * z, -16 * z); c.lineTo(i * .85 * z, -5 * z); c.moveTo(-4 * z, (-10.6 + i * 1.05) * z); c.lineTo(4 * z, (-10.6 + i * 1.05) * z); c.stroke(); } c.restore(); c.strokeStyle = kit[0] === "#ffffff" ? "#d63d4f" : kit[0]; c.lineWidth = .8 * z; c.beginPath(); if(c.ellipse) c.ellipse(0, -10.6 * z, 3.5 * z, 4.6 * z, 0, 0, P * 2); else c.arc(0, -10.6 * z, 4 * z, 0, P * 2); c.stroke(); c.restore(); };
  var ball = function(bx, by){ c.fillStyle = "#e4f84a"; c.beginPath(); c.arc(bx * z, by * z, 1.25 * z, 0, P * 2); c.fill(); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = .22 * z; c.beginPath(); c.arc((bx - 1.2) * z, by * z, 1.1 * z, -.9, .9); c.stroke(); };
  var arm = function(p){ limb(k.sk, 2.2, p); limb(kit[0], 2.9, [p[0], p[1], p[0] + (p[2] - p[0]) * .3, p[1] + (p[3] - p[1]) * .3, p[0] + (p[2] - p[0]) * .55, p[1] + (p[3] - p[1]) * .55]); c.fillStyle = k.sk; c.beginPath(); c.arc(p[4] * z, p[5] * z, 1.3 * z, 0, P * 2); c.fill(); };
  arm(R0);
  c.fillStyle = kit[1] === "#ffffff" ? "#f7f7f7" : kit[1]; c.beginPath(); c.moveTo(-3.7 * z, -14.4 * z); c.lineTo(3.7 * z, -14.4 * z);
  if(f2){ c.quadraticCurveTo(5 * z, -11.6 * z, 6.2 * z, -9.4 * z); c.quadraticCurveTo(0, -7.8 * z, -6.2 * z, -9.4 * z); c.quadraticCurveTo(-5 * z, -11.6 * z, -3.7 * z, -14.4 * z); c.fill(); c.strokeStyle = "rgba(0,0,0,.12)"; c.lineWidth = .25 * z; [-3, -1, 1, 3].forEach(function(q){ c.beginPath(); c.moveTo(q * .8 * z, -13.6 * z); c.lineTo(q * 1.4 * z, -8.9 * z); c.stroke(); }); }
  else { c.lineTo(5.4 * z, -8 * z); c.lineTo(.7 * z, -7.6 * z); c.lineTo(0, -10.8 * z); c.lineTo(-.7 * z, -7.6 * z); c.lineTo(-5.4 * z, -8 * z); c.closePath(); c.fill(); }
  c.fillStyle = k.sk; rr(c, -1.4 * z, -26.2 * z, 2.8 * z, 4 * z, 1 * z); c.fill();
  var sw = f2 ? 4.5 : 5.3; c.fillStyle = kit[0]; c.beginPath(); c.moveTo(-1.9 * z, -24.2 * z); c.quadraticCurveTo(0, -22.4 * z, 1.9 * z, -24.2 * z); c.quadraticCurveTo(sw * z, -23.8 * z, sw * z, -21.6 * z); c.quadraticCurveTo((f2 ? 3.4 : 4.4) * z, -17.6 * z, 4 * z, -13.7 * z); c.lineTo(-4 * z, -13.7 * z); c.quadraticCurveTo(-(f2 ? 3.4 : 4.4) * z, -17.6 * z, -sw * z, -21.6 * z); c.quadraticCurveTo(-sw * z, -23.8 * z, -1.9 * z, -24.2 * z); c.fill();
  c.fillStyle = kit[1]; c.globalAlpha = .9; c.beginPath(); c.moveTo(-4.1 * z, -17.2 * z); c.lineTo(4.1 * z, -18.6 * z); c.lineTo(4.05 * z, -17.4 * z); c.lineTo(-4.05 * z, -16 * z); c.closePath(); c.fill(); c.globalAlpha = 1;
  headOf(c, 0, -29.6 * z, 4.1 * z, s, k);
  if(pose === "serve"){ racket(9, -31, .55); ball(-6.4, -44); } else if(pose === "fore"){ racket(12.4, -20, 1.05); ball(23, -30); } else if(pose === "back"){ racket(-2.4, -18, -1.25); ball(-19, -26.5); } else if(pose === "volley"){ racket(10.8, -24.8, .5); ball(19.4, -39); }
  arm(R1); c.fillStyle = "#ffffff"; if(pose !== "back") { c.save(); c.translate((R1[4] * .85 + R1[2] * .15) * z, (R1[5] * .85 + R1[3] * .15) * z); c.beginPath(); c.arc(0, .8 * z, 1.35 * z, 0, P * 2); c.fill(); c.restore(); c.fillStyle = k.sk; c.beginPath(); c.arc(R1[4] * z, R1[5] * z, 1.35 * z, 0, P * 2); c.fill(); }
  if(win){ var q = -36 * z; c.fillStyle = "#ffcf3f"; c.beginPath(); c.moveTo(-6 * z, q - 9 * z); c.lineTo(6 * z, q - 9 * z); c.quadraticCurveTo(5.6 * z, q - .5 * z, 0, q); c.quadraticCurveTo(-5.6 * z, q - .5 * z, -6 * z, q - 9 * z); c.fill(); c.fillRect(-.9 * z, q - z, 1.8 * z, 3 * z); rr(c, -4 * z, q + 1.2 * z, 8 * z, 1.8 * z, .5 * z); c.fill(); c.strokeStyle = "#ffcf3f"; c.lineWidth = 1.1 * z; [-1, 1].forEach(function(d){ c.beginPath(); c.arc(d * 6.2 * z, q - 6 * z, 2.3 * z, 0, P * 2); c.stroke(); }); c.fillStyle = "rgba(255,255,255,.45)"; c.fillRect(-3.8 * z, q - 7.6 * z, 1.3 * z, 4.6 * z); }
  c.restore();
}
TC._fig = drawPlayerFig;
TC.cardList = function(s){
  var list = [{ k: "overview", zh: "总览", en: "Overview" }, { k: "player", zh: "球员卡", en: "Player card" }];
  if((s.wins || []).some(function(w){ return COORDS[w.n] || w.lv === "FINALS"; })) list.push({ k: "map", zh: "冠军地图", en: "Title map" });
  if((s.champs || []).length >= 2 || (s.rivals && (s.rivals.rival || s.rivals.master || s.rivals.servant))) list.push({ k: "rivals", zh: "我的时代", en: "My era" });
  if(s.hof && s.hof.inducted) list.push({ k: "hof", zh: "名人堂证书", en: "Hall of Fame" });
  return list;
};
function coverHead(s){
  var dbl = s.dblMode === "double", yrs = s.retireAge - 12;
  if(!dbl && s.golden) return [Z("同一年：四大满贯 + 奥运金牌", "All four Slams + Olympic gold"), Z("年度金满贯", "Golden Slam"), "gold"];
  if(!dbl && s.calSlam) return [Z("一年包揽四大满贯", "All four Slams in one year"), Z("年度全满贯", "Grand Slam"), "gold"];
  if(!dbl && s.slamCount) return [Z("我的球员拿了", "My player won"), Z(s.slamCount + " 座大满贯", s.slamCount + (s.slamCount > 1 ? " Slams" : " Slam")), "gold"];
  if(dbl && s.dslams) return [Z("我的球员拿了", "My player won"), Z(s.dslams + " 座双打大满贯", s.dslams + " doubles " + (s.dslams > 1 ? "Slams" : "Slam")), "gold"];
  if(!dbl && s.best === 1) return [Z("我的球员当上了", "My player became"), Z("世界第一", "World No. 1"), "gold"];
  var b = dbl ? s.dbest : s.best, dz = dbl ? Z("双打世界第 ", "Doubles No. ") : Z("世界第 ", "World No. ");
  if(b && b <= 10) return [Z("我的球员打到了", "My player reached"), dz + b, "blue"];
  if(b && b <= 100) return [Z("我的球员闯进了", "My player reached"), dz + b, "green"];
  if(b) return [Z("打了 " + yrs + " 年，最高", yrs + " years of grinding. Best:"), dz + b, "clay"];
  return [Z("打了 " + yrs + " 年，没有排名", yrs + " years. No ranking."), Z("但打完了", "No regrets."), "clay"];
}
function coverFeats(s){
  var dbl = s.dblMode === "double", tt = s.tt || {}, L = [], gold = (s.medals || []).some(function(m){ return m.m === "金牌"; });
  if(!dbl){
    if((s.golden || s.calSlam) && s.slamCount) L.push(Z(s.slamCount + " 座大满贯", s.slamCount + " Slams"));
    if(!s.golden && s.careerGold) L.push(Z("金满贯", "Golden Slam")); else if(!s.golden && !s.calSlam && s.careerSlam) L.push(Z("全满贯", "Career Slam"));
    if(s.masters) L.push(s.gender === "f" ? Z("金皇冠", "Golden 1000s") : Z("金大师", "Golden Masters"));
    if(gold && !s.golden && !s.careerGold) L.push(Z("奥运金牌", "Olympic gold"));
    if(s.wk1) L.push(Z("世界第一 " + s.wk1 + " 周", s.wk1 + " wks at No. 1"));
    else if(s.slamCount && s.best) L.push(Z("最高世界第 " + s.best, "Career-high No. " + s.best));
    if(tt.FINALS) L.push(Z("年终冠军 ×" + tt.FINALS, "Finals ×" + tt.FINALS));
  }
  if(dbl && (s.dmedals || []).some(function(m){ return m.m === "金牌"; })) L.push(Z("奥运双打金牌", "Olympic doubles gold"));
  if(dbl && (s.dttL || {}).FINALS) L.push(Z("年终双打冠军 ×" + s.dttL.FINALS, "Doubles Finals ×" + s.dttL.FINALS));
  if(s.hof && s.hof.inducted) L.push(Z("入选名人堂", "Hall of Fame"));
  return L.slice(0, 3);
}
var COVER_TH = {
  ao:    ["#04265a", "#1a86d8", "#ffe45c", "#3aa0ea", "#1567b3", "rgba(4,30,74,.82)"],
  uso:   ["#0b1c47", "#2b56a8", "#ffd84f", "#3f74c4", "#4f8a55", "rgba(9,22,58,.84)"],
  clay:  ["#42140a", "#c65a24", "#ffdf9e", "#d9783e", "#b65628", "rgba(58,17,8,.8)"],
  grass: ["#23104a", "#56319a", "#f6e67c", "#63b455", "#3d8a3c", "rgba(30,12,66,.84)"],
  indoor:["#071f2b", "#136a78", "#ffd66b", "#3d7fd1", "#1c4f86", "rgba(5,26,36,.84)"]
};
function coverSurf(s){
  var m = new Date().getMonth(), season = m <= 1 || m === 11 ? "ao" : m <= 5 ? "clay" : m === 6 ? "grass" : "uso";
  var d = s.dblMode === "double", c = s.rec ? (d ? s.rec.d.c : s.rec.s.c) : {}, all = c.all || [0, 0], avg = all[0] + all[1] ? all[0] / (all[0] + all[1]) : 0;
  var n = [0, 0, 0, 0]; if(d) n = s.dslamN || n; else (s.slams || []).forEach(function(x){ n[x.slam]++; });
  var sl = { hard: (n[0] + n[3]) / 2, clay: n[1], grass: n[2], indoor: 0 };
  var L = ["hard", "clay", "grass", "indoor"].map(function(k){ var r = c["s_" + k], t = r ? r[0] + r[1] : 0; return [k, sl[k] * 3 + (t >= 25 ? (r[0] / t - avg) * 25 : 0)]; }).sort(function(a, b){ return b[1] - a[1]; });
  if(L[0][1] - L[1][1] < 1) return season;
  return L[0][0] === "hard" ? (n[0] === n[3] ? (season === "uso" ? "uso" : "ao") : n[0] > n[3] ? "ao" : "uso") : L[0][0];
}
TC.coverSurf = coverSurf;
function drawCover(s, extra){
  var H2 = 1440, cv = newCanvas(H2), c = cv.getContext("2d"), en = isEn(), hd = coverHead(s), win = hd[2] === "gold";
  var TH = COVER_TH[coverSurf(s)];
  var g = c.createLinearGradient(0, 0, 0, H2); g.addColorStop(0, TH[0]); g.addColorStop(1, TH[1]); c.fillStyle = g; c.fillRect(0, 0, W, H2);
  c.save(); c.translate(W / 2, 1010); c.fillStyle = "rgba(255,255,255,.055)"; for(var i = 0; i < 16; i++){ c.rotate(Math.PI / 8); c.beginPath(); c.moveTo(0, 0); c.lineTo(-95, -1400); c.lineTo(95, -1400); c.closePath(); c.fill(); } c.restore();
  var ty = 1060; c.fillStyle = TH[4]; c.fillRect(0, ty - 30, W, H2); c.fillStyle = TH[3]; c.beginPath(); c.moveTo(230, ty); c.lineTo(W - 230, ty); c.lineTo(W + 90, H2); c.lineTo(-90, H2); c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 7; c.beginPath(); c.moveTo(-90, H2); c.lineTo(230, ty); c.lineTo(W - 230, ty); c.lineTo(W + 90, H2); c.moveTo(W / 2, ty); c.lineTo(W / 2, H2); c.stroke();
  if(win){ var cc = ["#e8577a", "#f4c542", "#5fb4f0", "#4fd18b", "#ffffff"]; for(var k = 0; k < 90; k++){ var px = (k * k * 37 + k * 211) % W, py = 560 + (k * k * 53 + k * 89) % 500; if(Math.abs(px - W / 2) < 210) continue; c.save(); c.translate(px, py); c.rotate(k); c.fillStyle = cc[k % 5]; c.fillRect(-7, -13, 14, 26); c.restore(); } }
  drawPlayerFig(c, W / 2, 1340, win ? 13.4 : 11.4, s, win);
  c.textAlign = "left"; var gn = Z("网球生涯模拟器", "My Tennis Career"); c.font = f("700", 24); var pw0 = c.measureText(Z("娱乐模拟", "Just for fun")).width + 32; c.font = f("800", 34); var gw = c.measureText(gn).width, rw0 = replayW(c, s), gx = (W - pw0 - 16 - gw - (rw0 ? rw0 + 12 : 0)) / 2; c.font = f("800", 34); c.fillStyle = "#ffffff"; c.fillText(gn, gx, 91); pill(c, gx + gw + 16, 58); replayTag(c, gx + gw + 16 + pw0 + 12, 58, s, "rgba(255,255,255,.85)"); c.textAlign = "center";
  c.fillStyle = "#ffffff"; fit(c, hd[0], "800", 66, W - 120, 40); c.fillText(hd[0], W / 2, 196);
  c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = TH[2]; var bp = fit(c, hd[1], "900", 210, W - 90, 90); c.fillText(hd[1], W / 2, 236 + bp * .82); c.restore();
  var ny = 236 + bp * .82 + 84, who = s.name + Z("「" + s.title + "」", ' "' + s.title + '"'); c.fillStyle = "#ffffff"; fit(c, who, "700", 44, W - 120, 28); c.fillText(who, W / 2, ny);
  var ft = coverFeats(s); if(ft.length){ c.font = f("800", 38); var ws = ft.map(function(t){ return c.measureText(t).width + 52; }), sum = ws.reduce(function(a, b){ return a + b; }, 0) + 18 * (ft.length - 1), sc = Math.min(1, (W - 80) / sum), fx = W / 2 - sum * sc / 2; ft.forEach(function(t, i){ var w2 = ws[i] * sc; c.fillStyle = win ? TH[2] : "rgba(255,255,255,.92)"; rr(c, fx, ny + 34, w2, 70, 35); c.fill(); c.fillStyle = TH[0]; c.font = f("800", Math.floor(38 * sc)); c.fillText(t, fx + w2 / 2, ny + 83); fx += w2 + 18 * sc; }); }
  var dbl = s.dblMode === "double", tw = dbl ? s.dtt : s.titles, t1 = (s.tt || {}).T1000 || 0;
  [[130, Z("巡回赛冠军", "Tour titles"), String(tw || 0)], !dbl && t1 ? [0, Z("1000 赛冠军", "1000 titles"), String(t1)] : [0, Z("退役", "Retired"), Z(s.retireAge + " 岁", "at " + s.retireAge)]].forEach(function(b, i){ var bx = i ? W - 330 : 50; c.fillStyle = win ? TH[5] : "rgba(0,0,0,.42)"; rr(c, bx, 720, 280, 170, 30); c.fill(); c.fillStyle = "rgba(255,255,255,.8)"; c.font = f("600", 34); c.fillText(b[1], bx + 140, 776); c.fillStyle = "#ffffff"; fit(c, b[2], "900", 78, 250, 40); c.fillText(b[2], bx + 140, 858); });
  c.fillStyle = "#dff25c"; rr(c, 50, 1290, W - 100, 112, 56); c.fill(); c.fillStyle = "#12301f"; var cl = extra && extra.dare ? extra.dare : Z("网球生涯模拟器 · 你能超过我吗？", "My Tennis Career · Can you beat me?"); fit(c, cl, "900", 52, W - 170, 30); c.fillText(cl, W / 2, 1364);
  c.textAlign = "left"; return cv;
}
function goldIcon(e, px){
  var o = document.createElement("canvas"), n = Math.ceil(px * 1.5); o.width = n; o.height = n;
  var q = o.getContext("2d"); q.font = px + "px sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "#f3cf63"; q.fillText(e, n / 2, n / 2 + px * 0.05);
  q.globalCompositeOperation = "source-atop"; var g = q.createLinearGradient(0, 0, n, n); g.addColorStop(0, "rgba(255,236,160,.8)"); g.addColorStop(1, "rgba(196,138,32,.86)"); q.fillStyle = g; q.fillRect(0, 0, n, n);
  return o;
}
function drawPoster0(p){
  var H2 = 1440, cv = newCanvas(H2), c = cv.getContext("2d"), L = D.ACHIEVEMENTS.slice(0, 26), N = L.length, cx = W / 2, cy = 826, i;
  var bg = c.createLinearGradient(0, 0, 0, H2); bg.addColorStop(0, "#0a0f22"); bg.addColorStop(.6, "#141c3c"); bg.addColorStop(1, "#090c1a"); c.fillStyle = bg; c.fillRect(0, 0, W, H2);
  c.save(); c.translate(cx, cy); for(i = 0; i < 20; i++){ c.rotate(Math.PI / 10); c.fillStyle = i % 2 ? "rgba(244,206,98,.05)" : "rgba(244,206,98,.09)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -1300); c.lineTo(90, -1300); c.closePath(); c.fill(); } c.restore();
  var gl = c.createRadialGradient(cx, cy, 20, cx, cy, 430); gl.addColorStop(0, "rgba(255,214,110,.42)"); gl.addColorStop(1, "rgba(255,214,110,0)"); c.fillStyle = gl; c.fillRect(0, 0, W, H2);
  c.strokeStyle = "#d8ae4a"; c.lineWidth = 5; c.strokeRect(34, 34, W - 68, H2 - 68); c.lineWidth = 1.5; c.strokeRect(50, 50, W - 100, H2 - 100);
  c.textAlign = "center"; pill(c, cx, 78, true); c.textAlign = "center";
  var gold = c.createLinearGradient(0, 150, 0, 330); gold.addColorStop(0, "#fff3bf"); gold.addColorStop(.5, "#f4ca58"); gold.addColorStop(1, "#c58a22");
  c.fillStyle = "#e9d9a6"; c.font = f("700", 34); c.fillText(Z("限 定 海 报 · 集 齐 纪 念", "LIMITED EDITION · COMPLETE SET"), cx, 178);
  c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 18; c.fillStyle = gold; var tt = Z("全成就达成", "Every Achievement"); fit(c, tt, "900", 150, W - 170, 70); c.fillText(tt, cx, 322); c.restore();
  for(i = 0; i < N; i++){
    var a = -Math.PI / 2 + (i + .5) * Math.PI * 2 / N, x = cx + Math.cos(a) * 436, y = cy + Math.sin(a) * 408, r = Math.min(46, 1280 / N);
    c.fillStyle = "#0b1126"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#e2b64c"; c.lineWidth = 3.5; c.stroke();
    var ic = goldIcon(L[i].e, Math.round(r * 1.02)); c.drawImage(ic, x - ic.width / 2, y - ic.height / 2);
  }
  var z = 13, px = cx, py = cy + 286, k = c.createLinearGradient(0, cy - 300, 0, py); k.addColorStop(0, "#ffe9a3"); k.addColorStop(1, "#b98226"); c.fillStyle = k; c.strokeStyle = k; c.lineCap = "round"; c.lineJoin = "round";
  var ln = function(w, pts){ c.lineWidth = w * z; c.beginPath(); c.moveTo(px + pts[0] * z, py + pts[1] * z); for(var m = 2; m < pts.length; m += 2) c.lineTo(px + pts[m] * z, py + pts[m + 1] * z); c.stroke(); };
  [-1, 1].forEach(function(d){ ln(3.1, [d * 2.1, -12, d * 3.6, -1.6]); ln(2.5, [d * 4, -21.6, d * 7.6, -27.6, d * 4.6, -35.4]); });
  c.beginPath(); c.moveTo(px - 5.6 * z, py - 22.6 * z); c.quadraticCurveTo(px, py - 25 * z, px + 5.6 * z, py - 22.6 * z); c.lineTo(px + 4.1 * z, py - 11 * z); c.quadraticCurveTo(px, py - 9.6 * z, px - 4.1 * z, py - 11 * z); c.closePath(); c.fill();
  c.beginPath(); c.arc(px, py - 28.8 * z, 3.7 * z, 0, Math.PI * 2); c.fill();
  var q = py - 37.2 * z; c.beginPath(); c.moveTo(px - 6 * z, q - 9 * z); c.lineTo(px + 6 * z, q - 9 * z); c.quadraticCurveTo(px + 5.6 * z, q - .5 * z, px, q); c.quadraticCurveTo(px - 5.6 * z, q - .5 * z, px - 6 * z, q - 9 * z); c.fill(); c.fillRect(px - .9 * z, q - z, 1.8 * z, 3 * z); rr(c, px - 4 * z, q + 1.4 * z, 8 * z, 2 * z, 6); c.fill();
  c.lineWidth = 1.1 * z; [-1, 1].forEach(function(d){ c.beginPath(); c.arc(px + d * 6.2 * z, q - 6 * z, 2.3 * z, 0, Math.PI * 2); c.stroke(); }); c.lineCap = "butt"; c.lineJoin = "miter";
  c.fillStyle = "rgba(255,214,110,.16)"; c.beginPath(); if(c.ellipse) c.ellipse(px, py + 10, 190, 20, 0, 0, Math.PI * 2); else c.arc(px, py, 60, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fff3cf"; c.font = f("900", 92); c.fillText(String(N), cx - 235, cy + 40); c.fillText("100%", cx + 235, cy + 40);
  c.fillStyle = "#cdbb84"; c.font = f("600", 27); c.fillText(Z("项成就", "unlocked"), cx - 235, cy + 84); c.fillText(Z("收集进度", "complete"), cx + 235, cy + 84);
  var who = p && p.n ? Z("最后一枚由 " + p.n + " 集齐", "Completed by " + p.n) + (p.d ? " · " + p.d : "") : p && p.d ? Z(p.d + " 集齐", "Completed on " + p.d) : "";
  c.fillStyle = "#f0dfae"; fit(c, who, "600", 30, W - 260, 20); c.fillText(who, cx, 1346);
  c.textAlign = "left"; return cv;
}
var POSTER_ROWS = [[-3, -2, -1, 0, 1, 2, 3], [-4, -2, -1, 0, 1, 2, 4], [-4, -2, -1, 0, 1, 2, 4], [-3, -2, -1, 0, 1, 2, 3], [-1, 0, 1], [0], [-1, 0, 1], [-2, -1, 0, 1, 2]];
var POSTER_ORDER = ["dblCareer","goldSlam","career","hero","masters","olyGold","triple", "teamCup","slam10","no1","slam","finals","allSurf","gala", "jet","giant","rival","hof","horse","couple","pastLife",
  "giver","dslam","tourTitle","crownless","ageless","city5","comeback", "top100","pioneer","top10", "decade", "firstTrophy","scout","threeRU", "junior","ncaa","dblTop10","forty","transfer"];
function drawPoster(p){
  if(p && p.d && !p.c) return drawPoster0(p);
  var H2 = 1440, cv = newCanvas(H2), c = cv.getContext("2d"), L = D.ACHIEVEMENTS, cx = W / 2, by = {}, U = W / 11, y0 = -16, rs = 11, x, y, n = 0;
  L.forEach(function(a){ by[a.k] = a; });
  var rnd = function(){ rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
  var tile = function(col, row, h, s, l){
    var a = col * U, b = y0 + row * U, g = c.createLinearGradient(a, b, a + U, b + U), t = function(v){ return "hsl(" + h + "," + s + "%," + Math.min(97, l + v).toFixed(1) + "%)"; };
    g.addColorStop(0, t(9)); g.addColorStop(.45, t(0)); g.addColorStop(1, t(-7)); c.fillStyle = g; rr(c, a + 3, b + 3, U - 6, U - 6, 13); c.fill();
    c.fillStyle = "rgba(255,255,255,.24)"; rr(c, a + 14, b + 9, U - 28, 6, 3); c.fill(); c.fillStyle = "rgba(0,0,0,.12)"; rr(c, a + 12, b + U - 14, U - 24, 5, 2.5); c.fill();
  };
  c.fillStyle = "#1c2b3a"; c.fillRect(0, 0, W, H2);
  for(y = 0; y < 15; y++) for(x = 0; x < 11; x++){ var j = (rnd() - .5) * 6; if(y > 10) tile(x, y, 154, 56, 33 + j); else tile(x, y, 214, 66, 36 + j); }
  c.textAlign = "center";
  POSTER_ROWS.forEach(function(r, i){ r.forEach(function(q){
    var a = by[POSTER_ORDER[n++]]; tile(5 + q, 3 + i, 45, 94, 62 - q * 1.6 - (i > 5 ? 5 : 0)); if(!a) return;
    var ex = (5.5 + q) * U, ey = y0 + (3.5 + i) * U, gw = c.createRadialGradient(ex, ey, 6, ex, ey, U * .46); gw.addColorStop(0, "rgba(255,253,240,.95)"); gw.addColorStop(.6, "rgba(255,250,225,.7)"); gw.addColorStop(1, "rgba(255,246,205,0)"); c.fillStyle = gw; c.fillRect(ex - U * .46, ey - U * .46, U * .92, U * .92);
    c.fillStyle = "#1b2a44"; c.font = Math.round(U * .6) + "px sans-serif"; c.textBaseline = "middle"; c.fillText(a.e, (5.5 + q) * U, y0 + (3.5 + i) * U + 4); c.textBaseline = "alphabetic";
  }); });
  var word = function(t, w, z, max, bx, base, col){ c.font = f(w, z); z = Math.min(z, z * max / c.measureText(t).width); c.font = f(w, z); c.save(); c.shadowColor = "rgba(6,14,30,.75)"; c.shadowBlur = 16; c.shadowOffsetY = 5; c.fillStyle = col; c.fillText(t, bx, base); c.restore(); };
  pill(c, cx, 30, true); c.textAlign = "center";
  word(Z("全成就达成", "Every Achievement"), "900", 150, W - 120, cx, 236, "#ffd83f");
  word(String(L.length), "900", 120, 250, 152, 900, "#ffffff"); word("100%", "900", 104, 262, W - 152, 900, "#ffffff");
  word(Z("项成就", "unlocked"), "800", 36, 250, 152, 956, "#ffffff"); word(Z("收集进度", "complete"), "800", 36, 250, W - 152, 956, "#ffffff");
  word(Z("限定海报 · 集齐纪念", "Limited edition · Complete set"), "800", 40, W - 160, cx, 1232, "#ffffff");
  var who = p && p.n ? Z("最后一枚由 " + p.n + " 集齐", "Completed by " + p.n) + (p.d ? " · " + p.d : "") : p && p.d ? Z(p.d + " 集齐", "Completed on " + p.d) : "";
  if(who) word(who, "800", 42, W - 140, cx, 1310, "#ffe98f");
  c.textAlign = "left"; return cv;
}
TC.drawPoster = drawPoster;
var showVer = false;
TC.drawShareCard = function(k, s, extra){ showVer = k === TC.cardList(s)[0].k; try { return drawCard(k, s, extra); } finally { showVer = false; } };
function drawCard(k, s, extra){
  if(k === "cover") return drawCover(s, extra);
  if(k === "player") return drawPlayer(s);
  if(k === "map") return drawMap(s);
  if(k === "rivals") return drawRivals(s);
  if(k === "hof") return drawHof(s);
  return drawOverview(s, extra);
};
TC.drawCard = function(s, extra){ return drawOverview(s, extra); };
})();
