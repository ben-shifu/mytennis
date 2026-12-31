(function(){
var TC = window.TC, D = TC.DATA, S = TC.STORY, H = TC.H, Z = TC.Z, EV = TC.EV;
var life = TC.life = {};
var SEP = function(){ return Z("、", ", "); };
function t2(a){ return Z(a[0], a[1]); }

function st(g){
  if(!g.lf) g.lf = { v: 1, rs: H.hashSeed(g.seed + "|life"), y0: g.year, love: { on: g.loveOff ? 0 : 1, L: [], pops: 0, used: {} }, tm: { t: [], w: 0, l: 0, n: 0 },
    mx: { w: [], m: [], b: [-1, -1, -1, -1], W: 0, l: 0 }, ex: { c: [0, 0], s: [0, 0], yn: {} }, aw: [], co: null, prev: {}, coMax: 0, eq: [], don: 5, donT: 0, hob: {}, tales: [], sold: [], buyY: {}, du: { s: 0 }, hard: null };
  return g.lf;
}
life.st = st;
var inside = false;
function own(g, f){
  var L = st(g); if(inside) return f(L);
  var sv = g.rs; g.rs = L.rs; inside = true;
  try { return f(L); } finally { L.rs = g.rs; g.rs = sv; inside = false; }
}
function ownL(g, f){
  var L = st(g), sv = g.rs, si = inside; if(L.ls === undefined) L.ls = H.hashSeed(g.seed + "|love|" + (g.loveSalt || Math.random()));
  g.rs = L.ls; inside = true;
  try { return f(L); } finally { L.ls = g.rs; g.rs = sv; inside = si; }
}
function ownF(g, f){
  var L = st(g), sv = g.rs, si = inside; if(L.fs === undefined) L.fs = H.hashSeed(g.seed + "|friend");
  g.rs = L.fs; inside = true;
  try { return f(L); } finally { L.fs = g.rs; g.rs = sv; inside = si; }
}
function cj(t){ return TC.isEn() ? t : t.replace(/([\u4e00-\u9fa5]) (?=[\u4e00-\u9fa5])/g, "$1"); }
function R(g){ return H.R(g); }
function log(g, t, k, hl){ return H.log(g, cj(t), k || "event", hl ? { hl: true } : null); }
function isF(g){ return g.gender === "f"; }
function og(g){ return isF(g) ? "m" : "f"; }
function region(g){ return !!D.REGIONS[g.country]; }

var TN = { x: ["混合团体锦标赛", "Mixed Team Championship"], m: ["男子团体锦标赛", "Men's Team Championship"], f: ["女子团体锦标赛", "Women's Team Championship"] };
var NO_OPP = { RUS: 1, BLR: 1, UKR: 1, ISR: 1 };
function badTie(a, b){ var z = { CHN: 1, HKG: 1, TPE: 1 }; return a === b || !!NO_OPP[b] || (!!z[a] && !!z[b]); }
function teamNm(g, c){ return Z(TC.cName(c) + (D.REGIONS[c] ? "代表队" : "队"), "Team " + TC.cName(c)); }
function rankMap(g){
  var m = {}; for(var r = 1; r <= 400; r++){ var n = H.npcAtRank(g, r); if(!n) break; var a = m[n.c] || (m[n.c] = []); if(a.length < 4) a.push(r); }
  return m;
}
function ovrAt(g, r){ var n = H.npcAtRank(g, r); return n && n.lg ? H.legendOvr(g, n) : H.curve(D.OVR_BY_RANK, r); }
function otherRank(g, c){ var o = H.countryOf(c), w = o ? (isF(g) ? o.wM : o.wF) : 0.3; return Math.round(H.clamp(45 / Math.max(0.1, w) * Math.exp(0.4 * H.RN(g)), 1, 600)); }
function sim(g, me, ovr, stl, surf, dbl){ return H.simMatch(g, me, H.sideOf(H.oppAttrs(g, ovr, stl), !!dbl), surf, 3, isF(g), !!dbl); }
function mateOf(g){
  var L = st(g), c = cur(g);
  if(c && c.r === "ten" && !c.pal && c.c === g.country) return { n: c.n, ovr: c.ovr, cp: 1 };
  if(!L.mate || L.mate.c !== g.country || g.year - L.mate.y > 9) L.mate = { n: H.nameFor(g, g.country, og(g)), c: g.country, y: g.year, r: otherRank(g, g.country) };
  return { n: L.mate.n, ovr: H.curve(D.OVR_BY_RANK, L.mate.r) };
}
function tie(g, L, T, stage){
  var all = Object.keys(T.map).filter(function(c){ return !badTie(g.country, c) && T.map[c][0] <= 200 && !T.used[c]; });
  all.sort(function(a, b){ return (T.map[a][0] + (T.map[a][1] || 300) * 0.4) - (T.map[b][0] + (T.map[b][1] || 300) * 0.4); });
  var c = all[Math.floor(R(g) * Math.max(3, Math.min(all.length, 14 - stage * 3)))] || all[0]; T.used[c] = 1;
  var op = T.map[c], surf = T.s, my = null, w = 0, l = 0, one = function(win){ if(win) w++; else l++; };
  var mine = T.map[g.country] || [], second = mine[T.pos === 1 ? 0 : 0] || 500;
  if(T.dbl){
    one(R(g) < H.winApprox(ovrAt(g, second) - ovrAt(g, op[0]), 3)); one(R(g) < H.winApprox(ovrAt(g, mine[1] || 500) - ovrAt(g, op[1] || 400), 3));
  } else {
    var rk = T.pos === 1 ? op[0] : op[1] || Math.min(500, op[0] + 120), n = H.npcAtRank(g, rk), sg = sim(g, T.me, ovrAt(g, rk) + H.RN(g) * 1.2, n ? n.st : undefined, surf);
    my = { w: sg.win, n: n ? n.n : "", s: sg.str }; one(sg.win); if(sg.win) T.w++; else T.l++;
    if(n) H.h2h(g, { n: n.n, c: n.c, st: n.st }, sg.win, null);
    one(T.k === "x" ? R(g) < H.winApprox(T.mate.ovr - H.curve(D.OVR_BY_RANK, otherRank(g, c)), 3) : R(g) < H.winApprox(ovrAt(g, second) - ovrAt(g, T.pos === 1 ? op[1] || 400 : op[0]), 3));
  }
  if(w === l){
    if(T.k === "x"){ var oo = (ovrAt(g, op[0]) + H.curve(D.OVR_BY_RANK, otherRank(g, c))) / 2; one(sim(g, H.playerSide(g, true, H.oppAttrs(g, T.mate.ovr, undefined), surf), oo + D.DBL.big, undefined, surf, true).win); }
    else if(T.dbl || H.playsDbl(g) || R(g) < 0.4) one(sim(g, H.playerSide(g, true, H.oppAttrs(g, Math.max(ovrAt(g, second), 70), undefined), surf), ovrAt(g, op[0]) + D.DBL.big, undefined, surf, true).win);
    else one(R(g) < H.winApprox((ovrAt(g, second) - ovrAt(g, op[0])) * 0.6, 3));
  }
  T.last = { c: c, sc: w + "–" + l, my: my, win: w > l }; T.mw = (T.mw || 0) + (my && my.w ? 1 : 0);
  return T.last;
}
function teamSetup(g, L, k){
  if(L.noTm) return null;
  var d = g.dblMode === "double", r = d ? g.drank : g.rank; if(!r || r > (d ? 60 : 150)) return null;
  var map = rankMap(g), mine = map[g.country] || [], pos = 1 + mine.filter(function(x){ return x < r; }).length, nat = !!H.baseOpt(g).nat;
  if(k === "x"){
    if(d || pos > 2 || (pos === 2 && R(g) > 0.35)) return null;
    var om = mateOf(g), best = Math.min(r, mine[0] || 999), mr = L.mate && L.mate.c === g.country ? L.mate.r : 30;
    if(best > 10 && (best + mr) / 2 > 60) return null;
    return { k: k, map: map, pos: 1, s: "hard", used: {}, w: 0, l: 0, mate: om, me: H.playerSide(g, false, null, "hard") };
  }
  if(!d && pos > 2 && (pos > 4 || R(g) > (nat ? 0.8 : 0.4))) return null;
  var s = R(g) < 0.6 ? "indoor" : "hard";
  return { k: k, map: map, pos: Math.min(pos, 2), dbl: d, s: s, used: {}, w: 0, l: 0, me: H.playerSide(g, false, null, s) };
}
function teamScene(g, k, s){ g.scene = { lv: "TEAM", s: s, n: t2(TN[k]), w: H.absWeek(g), tier: 5, wks: 1 }; g.busy = Math.max(g.busy || 0, 1); }
function myLine(T){ return T.dbl ? "" : Z("你的单打 " + T.w + " 胜 " + T.l + " 负", "you went " + T.w + "–" + T.l + " in singles"); }
function teamEnd(g, L, T, champ){
  L.tm.w += T.w; L.tm.l += T.l; L.tm.n++;
  if(T.w && g.exStory && !g.exStory.done && g.exStory.via === "nat") H.exResolve(g, "nat");
  if(champ){ L.tm.t.push({ y: g.year, k: T.k }); H.addPop(g, 5); H.markMap(g, 5); if(T.mate && T.mate.cp) L.cp = 1; }
}
function knock(g, L, T, n, from){ for(var i = 0; i < n; i++) if(!tie(g, L, T, from + i).win) return i; return n; }
life.plays = function(g, k){ var L = st(g), y = L.ex.yn; return k === "team" ? !L.noTm : !L.noEx && !(y.c === -1 && y.s === -1); };
life.setPlays = function(g, k){
  var L = st(g), on = !life.plays(g, k);
  if(k === "ex"){ L.noEx = on ? 0 : 1; if(on) ["c", "s"].forEach(function(x){ if(L.ex.yn[x] === -1) delete L.ex.yn[x]; }); return; }
  L.noTm = on ? 0 : 1;
  if(L.tm.n && L.noY !== g.year) log(g, on ? Z("🤝 你给队长打了个电话：「还缺人吗？」你又回到了团体赛。", "🤝 You call the captain: \"Still short of players?\" You're back for team events.") : Z("🤝 你告诉队长，先不打团体赛了。他说：「位子给你留着。」", "🤝 You tell the captain you're sitting out team events. \"I'll keep a place for you,\" he says."), "event");
  L.noY = g.year;
};
function playMixedTeam(g, L){
  var T = teamSetup(g, L, "x"); if(!T) return;
  teamScene(g, "x", "hard");
  var gw = (tie(g, L, T, 0).win ? 1 : 0) + (tie(g, L, T, 0).win ? 1 : 0), ko = -1;
  if(gw === 2 || (gw === 1 && R(g) < 0.3)) ko = knock(g, L, T, 3, 1);
  var champ = ko === 3, o = T.last, me = teamNm(g, g.country), opp = teamNm(g, o.c);
  var c = cur(g); if(c && !c.pal && c.r === "ten" && c.c !== g.country && !c.net && R(g) < 0.4){ c.net = 1; log(g, say(S.PAIR_NET, c), "event", true); }
  var pts = Math.min(500, T.w * 70 + (champ ? 150 : 0)), prize = 25000 + T.w * 45000 + (champ ? 150000 : 0);
  g.res.push({ a: H.absWeek(g), p: pts, lv: "T500" }); H.addMoney(g, prize); g.st.prize += prize; H.addTaxable(g, prize);
  var tail = myLine(T) + (pts ? " · +" + pts + Z(" 分", " pts") : "") + " · +" + H.fmtMoney(prize), nm = t2(TN.x);
  if(champ) log(g, Z("🏆 " + nm + "冠军！" + me + "决赛 " + o.sc + " 胜" + opp + "，", "🏆 " + nm + ": " + me + " win the title, " + o.sc + " over " + opp + " in the final; ") + tail, "title", true);
  else log(g, Z("🤝 " + nm + "：" + me + (ko < 0 ? "小组赛出局" : ["止步八强", "止步四强", "获得亚军"][ko]) + "，最后一轮 " + o.sc + " 负" + opp + "，", "🤝 " + nm + ": " + me + " " + (ko < 0 ? "go out in the group" : ["reach the quarterfinals", "reach the semifinals", "finish runner-up"][ko]) + ", losing " + o.sc + " to " + opp + "; ").replace(ko < 0 && o.win ? /，最后一轮.*，$|, losing.*; $/ : /$^/, Z("，", "; ")) + tail, "match", ko >= 2);
  H.addPop(g, 1 + Math.max(0, ko) * 0.7); teamEnd(g, L, T, champ); if(!champ) H.markMap(g, ko >= 1 ? 4 : 2);
}
function playTeam(g, L, stage){
  var k = g.gender, T = teamSetup(g, L, k), nm = t2(TN[k]); if(!T) return null;
  teamScene(g, k, T.s); var me = teamNm(g, g.country), won;
  if(stage === "f"){
    var ko = knock(g, L, T, 3, 1), champ = ko === 3, o = T.last, opp = teamNm(g, o.c), ml = myLine(T); ml = ml ? Z("，", "; ") + ml : "";
    if(champ) log(g, Z("🏆 " + nm + "冠军！" + me + "决赛 " + o.sc + " 胜" + opp + ml + "。", "🏆 " + nm + ": " + me + " win the title, " + o.sc + " over " + opp + " in the final" + ml + "."), "title", true);
    else log(g, Z("🤝 " + nm + "决赛周：" + me + ["止步八强", "止步四强", "获得亚军"][ko] + "，" + o.sc + " 负" + opp + ml + "。", "🤝 " + nm + " Finals: " + me + " " + ["go out in the quarterfinals", "reach the semifinals", "finish runner-up"][ko] + ", losing " + o.sc + " to " + opp + ml + "."), "match", ko === 2);
    H.addPop(g, 1 + ko); teamEnd(g, L, T, champ); if(!champ) H.markMap(g, 3); return champ;
  }
  if(stage === "g"){ var w = 0; for(var i = 0; i < 3; i++) if(tie(g, L, T, 0).win) w++; won = w >= 2;
    log(g, Z("🤝 " + nm + "小组赛：" + me + " " + w + " 胜 " + (3 - w) + " 负，" + (won ? "晋级年底的决赛周" : "没能出线") + (T.dbl ? "" : "；" + myLine(T)) + "。", "🤝 " + nm + " group stage: " + me + " go " + w + "–" + (3 - w) + (won ? " and reach the Finals" : " and miss out") + (T.dbl ? "" : "; " + myLine(T)) + "."), "match"); }
  else { var r = tie(g, L, T, 0); won = r.win;
    log(g, Z("🤝 " + nm + "资格赛：" + me + " " + r.sc + (won ? " 胜" : " 负") + teamNm(g, r.c) + (r.my ? "，你的单打" + (r.my.w ? "赢了 " : "输给 ") + r.my.n + " " + r.my.s : "") + "。", "🤝 " + nm + " qualifier: " + me + " " + (won ? "beat " : "lose to ") + teamNm(g, r.c) + " " + r.sc + (r.my ? "; you " + (r.my.w ? "beat " : "lost to ") + r.my.n + " " + r.my.s : "") + "."), "match"); }
  H.addPop(g, won ? 1.2 : 0.5); teamEnd(g, L, T, false); H.markMap(g, won ? 3 : 2); return won;
}

function mixOpen(g){ return g.dslams > 0 || (!!g.best && g.best <= 10) || (!!g.dbest && g.dbest <= 10); }
life.mixOpen = mixOpen;
function mixOn(g){ return mixOpen(g) && (g.dblMode ? g.dblMode !== "single" : !!g.dbl); }
function mixRun(g, L, P, surf, rounds){
  var me = H.playerSide(g, true, H.oppAttrs(g, P.ovr, undefined), surf), res = 0, m;
  for(var r = 0; r < rounds; r++){
    var b = 150; for(var k = 0; k < Math.pow(2, r + (rounds === 4 ? 1 : 0)); k++) b = Math.min(b, 3 + R(g) * 110);
    m = sim(g, me, H.curve(D.OVR_BY_RANK, b) + D.DBL.big + 4.6 + H.RN(g) * 1.2, undefined, surf, true);
    if(m.win){ L.mx.W++; res++; } else { L.mx.l++; break; }
  }
  return { res: res, s: m.str };
}
function mixPartner(g, L){
  var c = cur(g), x = L.mx.p, r = Math.min(g.rank || 999, g.drank || 999);
  if(c && c.r === "ten" && !c.pal && c.live && c.live !== "free") return { n: c.n, ovr: c.ovr, cp: 1 };
  if(!x || R(g) < 0.25){ var cc = H.randCountry(g); x = L.mx.p = { n: H.nameFor(g, cc, og(g)), c: cc, ovr: H.clamp(H.curve(D.OVR_BY_RANK, Math.max(1, Math.min(r * 1.5 + 5, 200))) + H.RN(g) * 1.2 + 1, 50, D.DBL.cap) }; }
  return x;
}
function playMixed(g, L, slam, surf){
  var P = mixPartner(g, L), n = slam === 3 ? 4 : 5, o = mixRun(g, L, P, surf, n), win = o.res === n, nm = H.slamNm(g, slam);
  L.mx.b[slam] = Math.max(L.mx.b[slam], o.res + (5 - n));
  var prize = Math.round((win ? 100000 : [3000, 6000, 12000, 25000, 50000][Math.min(4, o.res)]) / 100) * 100; H.addMoney(g, prize); g.st.prize += prize; H.addTaxable(g, prize);
  if(win){
    L.mx.w.push({ s: slam, y: g.year, a: Math.floor(H.ageOf(g)), p: P.n, r: o.s }); H.addPop(g, 3); if(P.cp) L.cp = 1;
    log(g, Z("🏆 " + nm + "混双冠军！（搭档 " + P.n + "）决赛 " + o.s, "🏆 " + nm + " mixed doubles champions! (with " + P.n + ") Final: " + o.s) + " · +" + H.fmtMoney(prize), "title", true);
  } else if(o.res >= 2) log(g, Z("👫 " + nm + "混双" + H.roundZh(n, o.res) + "（搭档 " + P.n + "）", "👫 " + nm + " mixed doubles: " + H.roundZh(n, o.res) + " (with " + P.n + ")"), "match");
}
life.olympics = function(g){ own(g, function(L){
  if(!mixOn(g)) return;
  var oy = TC.olyOf(g.year) || { n: Z("奥运会", "Olympics"), s: "hard" }, P = mateOf(g), o = mixRun(g, L, P, oy.s, 4), md = o.res === 4 ? "金牌" : o.res === 3 ? "银牌" : null;
  if(o.res === 2 && R(g) < 0.5) md = "铜牌";
  if(md){ L.mx.m.push({ y: g.year, m: md, a: Math.floor(H.ageOf(g)), p: P.n }); H.addPop(g, md === "金牌" ? 5 : 3); if(P.cp && md === "金牌") L.cp = 1; log(g, "🥇 " + Z(oy.n + "网球混双" + md + "！（搭档 " + P.n + "）", oy.n + ": mixed doubles " + H.medalNm(md) + " medal! (with " + P.n + ")"), "title", true); }
  else log(g, "👫 " + Z(oy.n + "混双：" + H.roundZh(4, o.res) + "（搭档 " + P.n + "）", oy.n + " mixed doubles: " + H.roundZh(4, o.res) + " (with " + P.n + ")"), "match");
}); };

var EU = {}; "ESP ITA FRA GBR GER SRB CZE POL NED BEL NOR DEN GRE POR CRO SUI AUT HUN ROU LAT SWE BUL LTU EST MON CYP GEO UKR RUS BLR ISR".split(" ").forEach(function(c){ EU[c] = 1; });
function invC(g){ var r = g.rank; return g.dblMode !== "double" && !!r && (r <= 9 || (r <= 30 && g.pop >= 60)); }
function invS(g){ var r = g.rank, y = g.slams.some(function(s){ return s.y === g.year; }); return g.dblMode !== "double" && !!r && (r <= 4 || (r <= 12 && y) || (r <= 15 && g.tt.SLAM >= 3)); }
function playCont(g, L){
  var eu = !!EU[g.country], P = [1,1,1,1,2,2,2,2,3,3,3,3], a = 0, b = 0, w = 0, n = 0, me = H.playerSide(g, false, null, "indoor");
  g.scene = { lv: "EXH", s: "indoor", n: Z("洲际对抗", "Intercontinental Clash"), w: H.absWeek(g), tier: 5, wks: 1 }; g.busy = Math.max(g.busy || 0, 1);
  for(var i = 0; i < 12 && a < 13 && b < 13; i++){
    var win; if(i === 5 || i === 9){ win = sim(g, me, ovrAt(g, H.RI(g, 1, 14)) + H.RN(g), undefined, "indoor").win; n++; if(win) w++; } else win = R(g) < (eu ? 0.53 : 0.47);
    if(win) a += P[i]; else b += P[i];
  }
  if(a === b) { if(R(g) < 0.5) a++; else b++; }
  var won = a > b, x = eu ? ["欧洲队", "Team Europe"] : ["世界队", "Team World"], y = eu ? ["世界队", "Team World"] : ["欧洲队", "Team Europe"], pay = won ? 350000 : 200000;
  L.ex.c[0]++; if(won) L.ex.c[1]++; H.addMoney(g, pay); H.addTaxable(g, pay); g.st.exm = (g.st.exm || 0) + pay; H.addPop(g, won ? 2 : 1); H.markMap(g, 3);
  log(g, Z("🌍 洲际对抗（表演赛）：" + x[0] + " " + a + "–" + b + (won ? " 胜" : " 负") + y[0] + "，你的单打 " + w + " 胜 " + (n - w) + " 负", "🌍 Intercontinental Clash (exhibition): " + x[1] + (won ? " beat " : " lose to ") + y[1] + " " + a + "–" + b + "; you went " + w + "–" + (n - w) + " in singles") + " · +" + H.fmtMoney(pay), "match", won);
  if(L.du.s === 2 && !g.pend){ var rk = g._nameIdx ? g._rankOf[g._nameIdx[L.du.n]] : null; if(rk && rk <= 60){ L.du.s = 3; L.du.y = H.absWeek(g); L.du.q = 1; } }
}
function playSix(g, L){
  var me = H.playerSide(g, false, null, "indoor"), from = g.rank <= 2 ? 1 : 0, r, o, m;
  g.scene = { lv: "EXH", s: "indoor", n: Z("六人巨星赛", "Six-Star Showdown"), w: H.absWeek(g), tier: 6, wks: 1 }; g.busy = Math.max(g.busy || 0, 1);
  for(r = from; r < 3; r++){ o = H.RI(g, 1, r === 2 ? 4 : 9); if(o === g.rank) o++; m = sim(g, me, ovrAt(g, o) + H.RN(g), undefined, "indoor"); if(!m.win) break; }
  var opp = H.npcAtRank(g, o), pay = r === 3 ? 3000000 : r === 2 ? 1200000 : 600000; L.ex.s[0]++; if(r === 3) L.ex.s[1]++;
  H.addMoney(g, pay); H.addTaxable(g, pay); g.st.exm = (g.st.exm || 0) + pay; H.addPop(g, r === 3 ? 2.5 : 1); H.markMap(g, 3);
  var on = opp ? opp.n : "";
  log(g, Z("👑 六人巨星赛（表演赛）：" + (r === 3 ? "决赛 " + m.str + " 胜 " + on + "，你捧走了最高奖金" : (r === 2 ? "决赛" : r === 1 ? "半决赛" : "首轮") + "负 " + on + " " + m.str), "👑 Six-Star Showdown (exhibition): " + (r === 3 ? "you beat " + on + " " + m.str + " in the final and take the top prize" : "lost to " + on + " " + m.str + " in the " + (r === 2 ? "final" : r === 1 ? "semifinals" : "first round"))) + " · +" + H.fmtMoney(pay), "match", r === 3);
}
EV.exInvite = {
  render: function(g, p){ var c = p.k === "c"; return { title: c ? Z("洲际对抗的邀请", "An invitation: Intercontinental Clash") : Z("六人巨星赛的邀请", "An invitation: Six-Star Showdown"),
    text: c ? Z("九月有一场表演赛，欧洲队和世界队 6 对 6，打三天，越往后每场分数越高，先到 13 分的队赢。队长想要你。", "There's an exhibition in September: Europe against the World, six a side over three days. Matches are worth more each day, and first to 13 points wins. The captain wants you.")
      : Z("十月有一场表演赛，只请六个人，两天到三天打完，冠军奖金比大满贯还高。他们给你留了一个位置。", "There's an exhibition in October for just six players. It's over in three days, and the winner earns more than at a Slam. They've kept a spot for you."),
    options: [ { label: Z("参加", "Accept"), sub: Z("占用一周，没有积分；以后也照打，可以在「参赛项目」里关掉", "Takes a week, no ranking points; you'll keep playing it unless you turn it off under Events") }, { label: Z("婉拒", "Decline"), sub: Z("照常打巡回赛，以后不再问", "Stick to the tour. You won't be asked again") } ] }; },
  apply: function(g, p, i){ st(g).ex.yn[p.k] = i === 0 ? 1 : -1; if(i) log(g, Z("你婉拒了表演赛，把时间留给巡回赛。", "You turn down the exhibition and stick to the tour."), "info"); },
  auto: function(){ return 0; }
};

function awards(g, L){
  var y = g.year, W = (g.wins || []).filter(function(w){ return w.y === y; }), age = H.ageOf(g), got = [], r = g.rank || 9999, prev = L.yr || null, has = function(k){ return L.aw.some(function(a){ return a.k === k; }); };
  var sl = W.filter(function(w){ return w.lv === "SLAM" && !w.d; }).length, ds = W.filter(function(w){ return w.d && w.lv === "SLAM"; }).length, dt = W.filter(function(w){ return w.d; }).length;
  if(r === 1 || (sl >= 2 && r <= 2)) got.push("player");
  if(!has("rookie") && age < 22 && r <= 60 && (!prev || prev > 100)) got.push("rookie");
  if(!has("rise") && prev && r <= 80 && prev / r >= 4) got.push("rise");
  if(L.back && y - L.back <= 1 && !L.backD && r <= 80 && !g.inj){ got.push("back"); L.backD = 1; }
  if(g.drank && g.drank <= 2 && ds) got.push("pair");
  if(r <= 60 && g.pop >= 45 && !has("sport") && R(g) < 0.02 + g.pop / 1500 + (g.flags.charity ? 0.05 : 0)) got.push("sport");
  L.yr = g.rank || null;
  if(!got.length) return;
  got.forEach(function(k){ L.aw.push({ y: y, k: k }); }); H.addPop(g, got.length);
  log(g, Z("🎖 年度颁奖礼：你获得", "🎖 Season awards: you win ") + got.map(function(k){ return Z("「", "") + t2(S.AWARD[k]) + Z("」", ""); }).join(SEP()) + Z("。", "."), "title", true);
}

var COACH_CTY = [["ESP", 13], ["USA", 12], ["AUS", 11], ["FRA", 10], ["ITA", 8], ["GER", 7], ["GBR", 6], ["SWE", 6], ["CZE", 6], ["ARG", 6], ["SRB", 5], ["CRO", 5], ["SUI", 4], ["RUS", 4], ["BEL", 3], ["NED", 3], ["AUT", 3]];
function coachCty(g, L, lv, not){
  if(lv === 1 || (lv === 2 && R(g) < 0.4)) return g.country;
  if(lv === 3 && !L.hcT && not !== g.country && R(g) < 0.25){ L.hcT = 1; return g.country; }
  var A = COACH_CTY.filter(function(x){ return x[0] !== not; }), x = R(g) * A.reduce(function(a, b){ return a + b[1]; }, 0);
  for(var i = 0; i < A.length - 1; i++){ x -= A[i][1]; if(x < 0) break; }
  return A[i][0];
}
function coachNew(g, L, lv, not){
  var gd = R(g) < 0.85 ? "m" : "f", c = coachCty(g, L, lv, not), n = H.nameFor(g, c, gd);
  return { n: n, c: c, gd: gd, lv: lv, w: 0, y: g.year, b: { s: g.tt.SLAM, d: g.dslams || 0, m: g.tt.T1000, r: H.curBest(g) || 9999 } };
}
function rankNow(g){ var o = {}; (g.order || []).forEach(function(i, r){ if(g.npc[i]) o[g.npc[i].n] = r + 1; }); return o; }
function resume(g, L){
  var rk = rankNow(g);
  var U = L.cvu || (L.cvu = []), out = [], ok = function(n){ return n && n !== g.name && U.indexOf(n) < 0; };
  var add = function(x){ if(!x) return; U.push(x.n); if(U.length > 24) U.shift(); out.push(x); };
  var era = function(gd){ return (D.LEGENDS[gd] || []).filter(function(l){ var a = g.year - l.by; return l.n && a >= 22 && a <= 58 && l.pk >= 94 && ok(l.n); }).map(function(l){ return { n: l.n, e: l.nEn || l.n, k: "s", gd: gd }; }); };
  var ch = Object.keys(g.champs || {}).filter(function(n){ return g.champs[n].s > 0 && ok(n); }).map(function(n){ return { n: n, k: "s", gd: g.gender }; });
  if(!ch.length) ch = era(g.gender); if(ch.length) add(H.pick(g, ch));
  var og2 = era(og(g)); if(og2.length) add(H.pick(g, og2));
  var up = g.npc.filter(function(n){ return rk[n.n] <= 30 && !(g.champs && g.champs[n.n]) && ok(n.n); }); if(up.length){ var p = H.pick(g, up); add({ n: p.n, k: "r", r: rk[p.n] <= 10 ? 10 : rk[p.n] <= 20 ? 20 : 30, gd: g.gender }); }
  return out;
}
function cvOf(g, c){ if(!c.cv) own(g, function(L){ c.cv = resume(g, L); }); return c.cv; }
function cvText(g, c){
  if(c.own) return cj(ownText(g, c));
  var P = function(x){ return TC.isEn() ? x.e || x.n : x.n; }, C = cvOf(g, c), s = C.filter(function(x){ return x.k === "s"; }).map(function(x){ return x.gd === g.gender ? Z("大满贯冠军 ", "Slam champion ") + P(x) : Z((x.gd === "f" ? "女子" : "男子") + "大满贯冠军 ", (x.gd === "f" ? "women's" : "men's") + " Slam champion ") + P(x); }), r = C.filter(function(x){ return x.k === "r"; })[0];
  return cj(Z((s.length ? "带过" + s.join("、") : "") + (r ? (s.length ? "，还" : "") + "把 " + P(r) + " 带进了世界前 " + r.r : ""), (s.length ? "coached " + s.join(" and ") : "") + (r ? (s.length ? ", and " : "") + "taken " + P(r) + " into the top " + r.r : "")));
}
life.coachLine = function(g){ var c = g.lf && g.lf.co, wt = life.coachWait(g); if(wt && g.spend.coach !== 3 && g.phase !== "college"){ var w = g.lf.noCo, y = Math.floor(w / 52), m = Math.floor((w % 52) * 12 / 52) + 1; return Z("名帅要到 " + y + " 年 " + m + " 月才能再约", "You can meet star coaches again in " + (D.monthName ? D.monthName(m - 1) + " " : "") + y); } if(!c || g.spend.coach !== 3 || g.phase === "college") return ""; return c.up || (!c.own && !cvOf(g, c).length) ? Z("从 " + c.y + " 年起跟着你，和你一起出的名", "With you since " + c.y + "; you made each other famous") : (function(t){ return t && (TC.isEn() ? t.charAt(0).toUpperCase() + t.slice(1) : t); })(cvText(g, c)); };
function sayPick(g, c){
  var L = st(g), T = c.own ? S.COACH_SAY_OWN : S.COACH_SAY, pre = c.own ? "o" : "c", U = L.sayU || (L.sayU = []), a = g.p.a, m = 0, age = H.ageOf(g);
  TC.KEYS.forEach(function(k){ m += a[k] / TC.KEYS.length; });
  var ok = { srvLow: a.srv < m - 3, srvTop: a.srv > m + 4, lostFin: !!g.rec && g.rec.s.fin.some(function(x){ return x[1] > 0; }) && !g.tt.SLAM, vet: age >= 30, young: age < 21.5, slump: g.lastLoss >= 4, champ: g.tt.SLAM > 0 && age < 33, one: g.p.bh === "1", left: g.p.hand === "L",
    met: !!c.own && c.own.w + c.own.l > 0, won: !!c.own && c.own.w > 0 && c.own.w >= c.own.l, lost: !!c.own && c.own.l > c.own.w };
  var A = T.map(function(x, i){ return i; }).filter(function(i){ return U.indexOf(pre + i) < 0 && (!T[i][2] || ok[T[i][2]]); }), B = A.filter(function(i){ return !!T[i][2]; });
  if(!A.length) return null;
  var i = own(g, function(){ return H.pick(g, B.length && R(g) < 0.65 ? B : A); }); U.push(pre + i); return T[i];
}
function sayLine(g, c){ var t = c.q === undefined ? null : sayPick(g, c); return t ? Z(he(c) + "看完你的录像，说：「", " After watching your matches, " + he(c) + " says: \"") + t2(t) + Z("」", "\"") : ""; }
function joinLog(g, c){ var t = cvText(g, c); log(g, Z("👔 名帅 " + c.n + " 加入你的团队" + (t ? "。" + he(c) + (c.own ? "是" : "") + t : "") + "。", "👔 Star coach " + c.n + " joins your team." + (t ? " " + (c.gd === "f" ? "She" : "He") + " has " + t + "." : "")) + sayLine(g, c), "info", true); }
function yrs(c){ return Math.max(1, Math.round((c.w || 0) / 52)); }
function part(g, L, c, why, by){
  if(!c || c.out) return;
  c.out = why; c.t = H.absWeek(g); c.by = by || null; c.gs = (c.gs || 0) + Math.max(0, g.tt.SLAM - (c.b ? c.b.s : g.tt.SLAM));
  L.old = (L.old || []).filter(function(x){ return x.n !== c.n; }); if(c.lv === 3 || c.up || (c.lv === 2 && c.w >= 40)) L.old.push(c); if(L.old.length > 8) L.old.shift();
}
function comeBack(g, L, c){
  L.old = (L.old || []).filter(function(x){ return x.n !== c.n; }); c.out = ""; c.gone = 0; c.hop = null; if(L.po && L.po.k === c.n) L.po = null;
  c.b = { s: g.tt.SLAM, d: g.dslams || 0, m: g.tt.T1000, r: H.curBest(g) || 9999 };
}
function canBack(g, c){ var t = H.absWeek(g) - (c.t || 0); return c.out === "retire" || c.out === "school" ? false : c.lv < 3 && !c.up ? !!c.star : c.out === "me" ? true : t >= 104; }
function backText(c){
  var y = yrs(c), w = c.lv < 3 && !c.up ? Z("离开你以后带出了大满贯冠军 " + c.star.n, "went on to coach " + c.star.n + " to a Slam title") : c.out === "poach" && c.by && c.hop ? Z("这几年先后带过 " + life.poNm(c.by) + " 和 " + life.poNm(c.hop), "has since coached " + life.poNm(c.by) + " and " + life.poNm(c.hop)) : c.out === "poach" ? Z("和 " + (c.by ? life.poNm(c.by) : "那边") + " 的合作结束了", "no longer with " + (c.by ? life.poNm(c.by) : "the other team")) : c.out === "rest" ? Z("休息够了，想回到球场", "rested and ready to be back on court") : Z("当年是你先说的再见", "you were the one who said goodbye");
  return cj(Z("旧教练，跟过你 " + y + " 年" + (c.gs ? "，一起拿过 " + c.gs + " 座大满贯" : "") + "；" + w, "Your former coach: " + y + (y > 1 ? " years" : " year") + " together" + (c.gs ? ", " + c.gs + " Slam" + (c.gs > 1 ? "s" : "") : "") + "; " + w));
}
function newCand(g, L, not){ if(R(g) < 0.28){ var x = legendCoach(g, L, not); if(x) return x; } var c = coachNew(g, L, 3, not), v = resume(g, L); if(v.length > 2) v.splice(R(g) < 0.5 ? 1 : 2, 1); c.cv = v; c.q = 1; return c; }
function legendCoach(g, L, not){
  var U = L.cvu || (L.cvu = []), ok = function(n){ return n && n !== g.name && U.indexOf(n) < 0 && !(L.old || []).some(function(c){ return c.n === n; }) && !(L.co && L.co.n === n); };
  var P = g.npc.filter(function(n){ var a = H.npcAge(g, n); return n.lg && a > n.ra + 1 && a < 60 && ok(n.n) && g.champs && g.champs[n.n] && g.champs[n.n].s > 0; }).map(function(n){ var h = (g.h2h || {})[n.n]; return { n: n.n, c: n.c, gd: g.gender, s: g.champs[n.n].s, w: h ? h.w : 0, l: h ? h.l : 0 }; });
  var Q = (D.LEGENDS[og(g)] || []).filter(function(z){ var a = g.year - z.by; return z.n && z.pk >= 94 && a > z.ra + 1 && a < 60 && ok(z.n); }).map(function(z){ return { n: TC.isEn() ? z.nEn || z.n : z.n, c: z.c, gd: og(g), s: 0, w: 0, l: 0 }; });
  if(not){ var far = function(o){ return o.c !== not; }; P = P.filter(far); Q = Q.filter(far); }
  var A = P.length && (R(g) < 0.7 || !Q.length) ? P : Q; if(!A.length) return null;
  var o = H.pick(g, A); if(o.c === g.country) L.hcT = 1; U.push(o.n); if(U.length > 24) U.shift();
  return { n: o.n, c: o.c, gd: o.gd, lv: 3, w: 0, y: g.year, b: { s: g.tt.SLAM, d: g.dslams || 0, m: g.tt.T1000, r: H.curBest(g) || 9999 }, cv: [], own: { s: o.s, w: o.w, l: o.l }, q: 1 };
}
function ownText(g, c){
  var o = c.own, t = o.w + o.l;
  return Z((c.gd !== g.gender ? (c.gd === "f" ? "女子" : "男子") : "") + "一代名将，自己拿过" + (o.s ? " " + o.s + " 座" : "") + "大满贯，执教时间还不长" + (t ? "；和你交手过 " + t + " 次，你 " + o.w + " 胜 " + o.l + " 负" : ""),
    "won " + (o.s ? o.s + " Slam" + (o.s > 1 ? "s" : "") : (c.gd === "f" ? "women's" : "men's") + " Slams") + " as a player and is still new to coaching" + (t ? "; you met " + t + (t > 1 ? " times" : " time") + " (" + o.w + "–" + o.l + ")" : ""));
}
function pickTwo(g, L){
  var O = (L.old || []).filter(function(c){ return canBack(g, c) && !(L.co && L.co.n === c.n); }), S1 = O.filter(function(c){ return c.star; }), a = S1.length ? S1[0] : O.length && R(g) < 0.75 ? H.pick(g, O) : newCand(g, L), b = newCand(g, L, a.c === g.country ? a.c : null);
  L.cands = [a, b];
}
life.coachWait = function(g){ var L = g.lf; return L && L.noCo && !(L.co && L.co.up) ? Math.max(0, L.noCo - H.absWeek(g)) : 0; };
life.meetCoach = function(g){
  var L = st(g), c = L.co; if(g.over || g.phase === "college" || g.spend.coach === 3 || (c && (c.up || c.lv === 3))) return false;
  if(life.coachWait(g)) return true;
  own(g, function(){ pickTwo(g, L); }); g.queue.unshift({ id: "coachMeet", p: {} }); return true;
};
function vacancy(g, L, n){ g.spend.coach = 2; pickTwo(g, L); H.queue(g, "coachMeet", { v: n }); }
EV.coachMeet = {
  render: function(g, p){ var L = st(g); if(!L.cands) own(g, function(){ pickTwo(g, L); });
    return { title: Z("请一位名帅", "Hire a star coach"), text: cj(p.v ? Z(p.v + " 走了，经纪人连夜约来两位名帅。你想请谁？", p.v + " is gone. Your agent has called two star coaches overnight. Who will it be?") : Z("经纪人约来了两位名帅，每月 $20,000。你想请谁？", "Your agent has lined up two star coaches, $20,000 a month. Who will it be?")),
      options: L.cands.map(function(c){ var t = c.out ? backText(c) : cvText(g, c), w = TC.cName(c.c); return { label: c.n + Z("（" + w + "）", " (" + w + ")"), sub: t ? (TC.isEn() && !c.out ? "Has " + t : t.charAt(0).toUpperCase() + t.slice(1)) : "" }; }).concat([{ label: Z("都不合适", "Neither"), sub: p.v ? Z("先请一位巡回教练，一年后才能再约名帅", "Take a touring coach for now. You can't meet star coaches again for a year") : Z("维持现在的安排，一年后才能再约名帅", "Keep things as they are. You can't meet star coaches again for a year") }]) }; },
  apply: function(g, p, i){ var L = st(g), c = (L.cands || [])[i]; L.cands = null;
    if(!c){ L.noCo = H.absWeek(g) + 52; log(g, p.v ? Z("👔 两位名帅你都没有请，先找巡回教练带着。明年再说。", "👔 You turn both star coaches down and go with a touring coach for now.") : Z("👔 两位名帅你都没有请，明年再说。", "👔 You turn both star coaches down. Maybe next year."), "info"); return; }
    var o = L.co; if(o && o.n !== c.n){ L.prev[o.lv] = o; part(g, L, o, "me"); }
    L.noCo = 0; g.spend.coach = 3; L.co = c;
    if(c.out){ var why = c.lv < 3 && !c.up ? "rise" : c.out; comeBack(g, L, c); c.lv = 3; log(g, cj("👔 " + t2(S.COACH_BACK[why] || S.COACH_BACK.me).replace(/\{n\}/g, c.n).replace("{p}", c.star ? c.star.n : "").replace(/\{h\}/g, he(c))), "event", true); }
    else { c.y = g.year; joinLog(g, c); } },
  auto: function(){ return 0; }
};
function poacher(g, L){
  if(R(g) < 0.25){ var O = (D.LEGENDS[og(g)] || []).filter(function(l){ var a = g.year - l.by; return l.n && a >= 19 && a <= 33; }); if(O.length){ var o = H.pick(g, O); return { n: o.n, e: o.nEn || o.n, o: 1 }; } }
  var P = g.npc.filter(function(n, i){ var r = g._rankOf && g._rankOf[i]; return r && r <= 40 && n.n !== g.name; }); if(!P.length) return null;
  return { n: H.pick(g, P).n, o: 0 };
}
life.poacher = function(g){ return own(g, function(L){ return poacher(g, L); }) || {}; };
life.poNm = function(p){ return TC.isEn() ? p.e || p.n : p.n; };
function setPo(g, L, c, p){ var h = (g.h2h || {})[p.n]; if(c && p.n && !p.o) L.po = { n: p.n, k: c.n, gd: c.gd, w: H.absWeek(g), a: h ? h.w : 0, b: h ? h.l : 0 }; }
life.poached = function(g, p){ var L = st(g); if(p && p.n){ part(g, L, L.co, "poach", p); setPo(g, L, L.co, p); } };
function coachLeave(g, L, o, c){
  var x = R(g), p = x < 0.4 && g.phase === "pro" ? poacher(g, L) : null, wh = TC.cName(o.c), nx = !c ? "" : Z("新教练 " + c.n + " 下个赛季上任。", c.n + " takes over next season."), H2 = o.gd === "f" ? "She" : "He", hi = o.gd === "f" ? "her" : "him", hs = o.gd === "f" ? "her" : "his";
  var F = function(a, v){ return t2(a).replace(/\{(\w+)\}/g, function(z, k){ return { n: o.n, p: v || "", c: k === "c" ? Z(wh, TC.inCty(wh)) : "", h: he(o), H: Z(he(o), H2), i: Z(he(o), hi), s: Z(he(o) + "的", hs), y: Math.max(1, Math.round(o.w / 52)) }[k]; }); };
  if(p){ part(g, L, o, "poach", p); setPo(g, L, o, p); log(g, "💔 " + F(H.pick(g, S.COACH_GO.poach), life.poNm(p)) + Z("", " ") + nx, "event", true); return; }
  var k = x < 0.62 ? "school" : x < 0.78 && o.w >= 104 && !o.own ? "retire" : "";
  part(g, L, o, k || "rest");
  if(k === "school") L.sch = { n: o.n, gd: o.gd, c: o.c, w: H.absWeek(g) + H.RI(g, 50, 130) };
  if(k){ log(g, (k === "school" ? "🏫 " : "👋 ") + F(H.pick(g, S.COACH_GO[k])) + Z("", " ") + nx, "event"); return; }
  var why2 = S.COACH_BYE[H.RI(g, 0, S.COACH_BYE.length - 1)]; log(g, Z("👋 " + o.n + why2[0] + "，和你和平告别。" + nx, "👋 " + o.n + why2[1] + ", and you part on good terms. " + nx), "info");
}
function coachNews(g, L, w){
  if(w % 4 || (L.cnN || 0) >= (R(g) < 0.3 ? 2 : 1) || !(L.old || []).length) return;
  L.old.some(function(c){
    var t = w - (c.t || 0), nw = function(k, v){ L.cnN = (L.cnN || 0) + 1; log(g, "📰 " + cj(t2(H.pick(g, S.COACH_NEWS[k])).replace(/\{(\w)\}/g, function(z, q){ return { n: c.n, p: life.poNm(v), b: c.by ? life.poNm(c.by) : "", h: he(c), y: yrs(c) }[q]; })), "event"); return true; };
    if(c.out === "retire" || c.out === "school") return false;
    if(c.lv < 3 && !c.up && !c.star && t >= 60 && R(g) < 0.08){
      var y0 = Math.floor(c.t / 52), P = Object.keys(g.champs || {}).filter(function(n){ return g.champs[n].y && g.champs[n].y > y0 && g.champs[n].y >= g.year - 1; }); if(!P.length) return false;
      c.star = { n: c.by && P.indexOf(c.by.n) >= 0 ? c.by.n : H.pick(g, P) }; return nw("star", c.star);
    }
    if(c.lv === 3 && c.out === "poach" && c.by && !c.hop && t >= 40 && R(g) < 0.05){ var p = poacher(g, L); if(!p || p.n === c.by.n) return false; c.hop = p; if(L.po && L.po.k === c.n) L.po = null; return nw("hop", p); }
    return false;
  });
}
function coachAfter(g, L){
  var p = L.po, w = H.absWeek(g);
  if(p){ var h = (g.h2h || {})[p.n], d = h ? h.w - p.a : 0, e = h ? h.l - p.b : 0;
    if(d > 0 || e > 0){ L.po = null; log(g, "👀 " + t2(S.COACH_GO[d > 0 ? "win" : "lose"]).replace(/\{(\w)\}/g, function(z, k){ return { p: p.n, n: p.k, h: he(p), s: p.gd === "f" ? "her" : "his" }[k]; }), "event", true); }
    else if(w - p.w > 208 || d < 0 || e < 0) L.po = null; }
  coachNews(g, L, w);
  var s = L.sch; if(s && w >= s.w && !g.inj){ L.sch = null; if(!L.schD){ L.schD = 1; log(g, "🏫 " + t2(S.COACH_GO.visit).replace(/\{(\w)\}/g, function(z, k){ return { n: s.n, c: k === "c" ? Z(TC.cName(s.c), TC.inCty(TC.cName(s.c))) : "", h: he(s) }[k]; }), "event"); } }
}
function he(x){ return Z(x.gd === "f" ? "她" : "他", x.gd === "f" ? "she" : "he"); }
function coachWeek(g, L){
  if(g.phase === "college") return;
  var lv = g.spend.coach, c = L.co;
  if(!lv){ if(c){ L.prev[c.lv] = c; part(g, L, c, "me"); } L.co = null; return; }
  if(!c || !(c.lv === lv || (c.up && lv >= 2))){
    if(c){ L.prev[c.lv] = c; part(g, L, c, "me"); }
    var old = L.prev[lv];
    if(old && !old.gone && g.year - (old.z || old.y) <= 3){ c = L.co = old; comeBack(g, L, c); }
    else {
      c = L.co = coachNew(g, L, lv);
      if(lv === 2 && g.phase !== "kid") log(g, Z("👋 巡回教练 " + c.n + " 加入你的团队，以后每站比赛" + he(c) + "都跟着。", "👋 Touring coach " + c.n + " joins your team and will travel to every event."), "info");
      if(lv === 3) joinLog(g, c);
    }
  }
  if(g.wk === 51 && c.w >= 52 && lv >= 2 && !g.pend && life.coachRoom(g)){
    var r0 = L.yrk || 0, r1 = H.curR(g) || 0, slide = r0 && r1 && r1 > r0 * 1.7 && r1 - r0 >= 8, x0 = R(g);
    if(g.phase === "pro" && x0 < (slide ? 0.4 : 0.07)){ life.coachUsed(g); H.queue(g, "coachTip", { k: slide ? "slide" : R(g) < 0.5 ? "agent" : "home", a: r0, b: r1 }); }
    else if(x0 > 0.9) var go = 1;
  }
  if(g.wk === 51) L.yrk = H.curR(g) || 0;
  if(go){
    life.coachUsed(g); c.gone = 1; L.prev[c.lv] = null; var o = c; if(lv === 3){ coachLeave(g, L, o, null); vacancy(g, L, o.n); lv = 2; }
    c = L.co = coachNew(g, L, lv); if(!o.out) coachLeave(g, L, o, c);
  }
  c.lv = lv; c.w++; c.z = g.year; if(g.phase === "pro"){ c.pw = (c.pw || 0) + 1; L.coMax = Math.max(L.coMax, c.pw / 52); }
  if(lv === 2 && !c.up && c.w >= 104 && !g.pend && g.phase === "pro" && (g.tt.SLAM > c.b.s || (g.dslams || 0) > c.b.d || (H.curBest(g) === 1 && c.b.r > 1))){
    c.up = 1; L.riser = L.riser || g.year; H.queue(g, "coachUp", {});
  }
}
life.coachRoom = function(g){
  var L = st(g); if(L.clM === undefined){ var x = (H.hashSeed(g.seed + "|coach") >>> 0) % 100; L.clM = x < 25 ? 0 : x < 72 ? 1 : 2; L.clN = (L.old || []).filter(function(c){ return c.out && c.out !== "me"; }).length; }
  return L.clN < L.clM;
};
life.coachUsed = function(g){ life.coachRoom(g); st(g).clN++; };
EV.coachTip = {
  render: function(g, p){ var c = st(g).co; if(!c) return gone(); var y = yrs(c), x = { a: p.a, b: p.b, y: Z(y + " 年", y + (y > 1 ? " years" : " year")) }, T = S.COACH_TIP;
    return { title: Z("要不要换教练", "Time for a new coach?"), text: say(T[p.k] || T.agent, c, x), options: T.o.map(function(o, i){ return { label: say(o, c), sub: i ? "" : g.spend.coach >= 3 ? Z("经纪人会约来两位名帅", "Your agent will line up two star coaches") : Z("费用不变", "Same cost") }; }) }; },
  apply: function(g, p, i){ var c = st(g).co; if(!c) return; var o = S.COACH_TIP.o[i] || S.COACH_TIP.o[1]; log(g, "👔 " + say(i && st(g).tipN ? S.COACH_TIP.stay2 : [o[2], o[3]], c), "event", true); if(i) st(g).tipN = 1; if(i === 0) life.swapCoach(g); },
  auto: function(){ return 1; }
};
EV.coachUp = {
  render: function(g){ var c = st(g).co || { n: "", gd: "m", w: 52 }; return { title: Z("你的教练出名了", "Your coach is a big name now"),
    text: cj(Z("记者们开始叫 " + c.n + " 「名帅」。" + he(c) + "从 " + (c.y) + " 年起就跟着你，你们一起打到了今天。经纪人提醒你：现在请" + he(c) + "，行情已经是每月 $20,000 了。", "The press has started calling " + c.n + " a star coach. " + (c.gd === "f" ? "She" : "He") + " has been with you since " + c.y + ". Your agent points out that the going rate is now $20,000 a month.")),
    options: [ { label: Z("按名帅的待遇付", "Pay the star rate"), sub: Z("教练升为「名帅」，每月 $20,000，还是同一个人", "Coach becomes a star coach at $20,000 a month. Same person") }, { label: Z("先维持现在的待遇", "Keep the current deal"), sub: Z(c.n + " 说没关系；以后想升，在「花钱」里选「名帅」就行", c.n + " says that's fine. You can switch to Star coach under Spending any time") } ] }; },
  apply: function(g, p, i){ var c = st(g).co; if(!c) return; if(i === 0) g.spend.coach = 3; log(g, Z("👔 " + c.n + " 从巡回教练成了名帅。" + he(c) + "说：「你赢的那些球，我也一分一分数着。」", "👔 " + c.n + " goes from touring coach to star coach. \"All those points you won,\" " + he(c) + " says, \"I was counting every one of them.\""), "event", true); },
  auto: function(g){ return g.money > 500000 ? 0 : 1; }
};
life.coachName = function(g){ return g.lf && g.lf.co && g.phase !== "college" && g.spend.coach ? g.lf.co.n : ""; };
life.swapCoach = function(g){ var L = st(g), c = L.co; if(c){ c.gone = 1; part(g, L, c, "me"); } L.co = null; if(c && g.spend.coach === 3) own(g, function(){ vacancy(g, L, c.n); }); };

var UP = { car: -20000, villa: -80000, yacht: -500000, jet: -1500000, center: -60000 };
function luxOf(k){ return D.LUXURY.filter(function(o){ return o.k === k; })[0]; }
function owns(g, k){ var o = luxOf(k); return !!o && (g.lux || []).indexOf(o.zh) >= 0; }
life.owns = owns;
function dues(g, L){
  var out = [];
  Object.keys(UP).forEach(function(k){ if(owns(g, k)) out.push([TC.nm(luxOf(k)), UP[k], k]); });
  if(g.flags.academy){ L.acaY = L.acaY || g.year; out.push([Z("网球学院", "Academy"), g.year - L.acaY < 2 ? -300000 : Math.round((100000 + g.pop * 5000) / 1000) * 1000]); }
  if(owns(g, "museum")) out.push([Z("博物馆", "Museum"), Math.round((-50000 + g.pop * 2000) / 1000) * 1000]);
  if(owns(g, "event")) out.push([Z("赛事股份", "Tournament stake"), Math.round((400000 + R(g) * 600000) / 1000) * 1000]);
  return out;
}
function once(g, k, hl){ var L = st(g), U = L.sp || (L.sp = {}); if(U[k]) return; U[k] = 1; log(g, t2(S.SPENT[k]), "event", hl); }
life.bought = function(g, k){
  if(k === "trip"){ g.flags.tripW = H.absWeek(g) + 40; if(g.lastLoss >= 3) once(g, "trip"); g.lastLoss = 0; st(g).tripW = H.absWeek(g); }
  if(k === "center" && g.flags.baseDone && g.phase !== "college"){ g.spend.base = 4; g.baseFree = false; once(g, "center", true); }
};
life.brandPull = function(g){ var o = {}, m = owns(g, "museum") ? 18 : 0; ["watch", "car", "fashion"].forEach(function(c){ var x = m + ((g.lux || []).length && c !== "fashion" && owns(g, c) ? 45 : 0); if(x) o[c] = x; }); return o; };
life.brandHint = function(g, c){ if((c === "watch" || c === "car") && owns(g, c)) once(g, c); else if((c === "watch" || c === "car" || c === "fashion") && owns(g, "museum")) once(g, "museum"); };
function courtWeek(g, L){ if(!owns(g, "court") || g.wk !== 30) return; var y = g.year - (L.buyY.court || g.year); if(y >= 4) once(g, "court1"); if(y >= 9) once(g, "court2"); }
life.year = function(g){ own(g, function(L){
  D.LUXURY.forEach(function(o){ if(!o.rep && owns(g, o.k) && !L.buyY[o.k]) L.buyY[o.k] = g.year; });
  var d = dues(g, L), tot = d.reduce(function(a, x){ return a + x[1]; }, 0); if(!d.length) return;
  g.money += tot; L.inv = (L.inv || 0) + tot; d.forEach(function(x){ H.addSpent(g, -x[1]); });
  log(g, Z("🏦 场外一年的收支：", "🏦 Off-court accounts for the year: ") + d.map(function(x){ return x[0] + " " + (x[1] > 0 ? "+" : "") + H.fmtMoney(x[1]); }).join(SEP()) + (d.length > 1 ? Z("，合计 ", ", total ") + (tot > 0 ? "+" : "") + H.fmtMoney(tot) : ""), "money");
  if(g.money < 0 && costly(g)) H.queue(g, "upkeep", {});
}); };
function costly(g){ return ["jet", "yacht", "center", "villa", "car"].filter(function(k){ return owns(g, k); })[0]; }
life.sellPrice = function(g, k){ var o = luxOf(k), L = st(g), y = Math.max(0, g.year - (L.buyY[k] || g.year)); return Math.round(o.cost * (k === "villa" ? Math.min(1.6, 0.95 + y * 0.04) : k === "event" ? 1 : 0.5) / 10000) * 10000; };
life.teamName = function(k){ return t2(TN[k]); };
life.awardName = function(k){ return t2(S.AWARD[k]); };
function years(a){ var o = []; for(var i = 0, j; i < a.length; i = j + 1){ j = i; while(a[j + 1] === a[j] + 1) j++; if(j - i >= 2) o.push(a[i] + "–" + a[j]); else for(var k = i; k <= j; k++) o.push(a[k]); } return o.join(Z("、", ", ")); }
life.years = years;
life.byYear = function(list, nm){ var o = {}, K = []; list.forEach(function(x){ if(!o[x.k]){ o[x.k] = []; K.push(x.k); } o[x.k].push(x.y); }); return K.map(function(k){ return [nm(k), years(o[k])]; }); };
life.keep = function(k){ return UP[k] ? "\n" + Z("之后每年大约要花 " + H.fmtMoney(-UP[k]) + " 维护。", "It costs about " + H.fmtMoney(-UP[k]) + " a year to keep.") : k === "tech" ? "\n" + Z("几年以后见分晓：可能涨十倍，也可能归零。", "You'll find out in a few years: ten times your money, or zero.") : k === "event" ? "\n" + Z("之后每年大约分红 $400,000–$1,000,000。", "It pays out about $400,000–$1,000,000 a year.") : ""; };
life.canSell = function(k){ return !!UP[k] && k !== "center" || k === "event"; };
life.sell = function(g, k){
  var o = luxOf(k), L = st(g), v = life.sellPrice(g, k); if(!owns(g, k)) return;
  g.lux = g.lux.filter(function(z){ return z !== o.zh; }); if(L.sold.indexOf(k) < 0) L.sold.push(k); delete L.buyY[k]; g.money += v; if(k === "center" && H.baseOpt(g).own) g.spend.base = 0;
  log(g, Z("🔑 你卖掉了" + o.zh + "，收回 " + H.fmtMoney(v) + "。", "🔑 You sell your " + TC.nm(o).toLowerCase() + " for " + H.fmtMoney(v) + "."), "money");
};
EV.upkeep = {
  render: function(g){ var k = costly(g), o = luxOf(k) || D.LUXURY[0]; return { title: Z("手头有点紧", "The books are tight"), text: Z("经纪人把账单摊在桌上：你名下的东西每年都要花钱养，现在余额是 " + H.fmtMoney(g.money) + "。", "Your agent spreads the bills on the table. The things you own cost money every year, and your balance is " + H.fmtMoney(g.money) + "."),
    options: [ { label: Z("卖掉" + o.zh, "Sell the " + TC.nm(o).toLowerCase()), sub: Z("收回 " + H.fmtMoney(life.sellPrice(g, o.k)) + "，以后不用再养", "Get back " + H.fmtMoney(life.sellPrice(g, o.k)) + " and stop paying for it") }, { label: Z("再撑一年", "Hold on another year"), sub: Z("靠奖金补回来", "Make it back in prize money") } ] }; },
  apply: function(g, p, i){ var k = costly(g); if(i === 0 && k) life.sell(g, k); },
  auto: function(){ return 0; }
};
life.donate = function(g, y){
  if(!g.flags.charity) return 0;
  var L = st(g); if(!L.chy){ L.chy = g.year; L.donT += 500000; }
  if(!L.don || y <= 0 || g.money < 50000) return 0;
  var a = Math.min(Math.round(y * L.don / 100 / 100) * 100, Math.floor(g.money * 0.5)); if(a <= 0) return 0;
  g.money -= a; L.donT += a; H.addPop(g, Math.min(1.5, a / 200000)); return a;
};
var BET = 0.2;
life.equity = function(g, amt, nw, c){ own(g, function(L){
  var x = R(g), m = !nw ? 0.8 + R(g) * 2.4 : x < 0.35 ? 0 : x < 0.75 ? 1.5 + R(g) * 2.5 : 4 + R(g) * 6;
  L.eq.push({ y: g.year, v: Math.round(amt / 2), m: Math.round(m * 10) / 10, nw: nw ? 1 : 0, c: c || "sport" });
}); };
function techWeek(g, L, end){
  if(!owns(g, "tech")) return; var w = H.absWeek(g), t = L.tc, c = luxOf("tech").cost;
  if(!t) t = L.tc = { m: R(g) < BET ? 10 : 0, h: w + H.RI(g, 50, 90), t: w + H.RI(g, 156, 312) };
  if(t.d) return;
  if(!end && !t.s && w >= t.h){ t.s = 1; log(g, t2(S.TECH.mid), "event"); return; }
  if(!end && w < t.t) return;
  t.d = g.year; if(t.m) g.money += c * t.m;
  log(g, t2(S.TECH[t.m ? "win" : "lose"]).replace("{c}", H.fmtMoney(c)).replace("{q}", H.fmtMoney(c * t.m)), "money", true);
}

EV.hobby = {
  render: function(g, p){ var L = st(g), K = Object.keys(S.HOB.o).filter(function(k){ return !L.hob[k]; }); p.K = K; var t = S.HOB.t[Object.keys(L.hob).length ? 1 : 0]; return { title: Z("休赛期", "Off-season"), text: t2(t), options: K.map(function(k){ var o = S.HOB.o[k]; return { label: Z(o[0], o[1]), sub: "" }; }).concat([{ label: Z("什么都不学，睡觉", "Nothing. Just sleep"), sub: "" }]) }; },
  apply: function(g, p, i){ var L = st(g), k = (p.K || Object.keys(S.HOB.o).filter(function(x){ return !L.hob[x]; }))[i]; if(!k){ log(g, Z("😴 休赛期你每天睡到自然醒。", "😴 You sleep in every single day of the off-season."), "event"); return; } L.hob[k] = { y: g.year }; var o = S.HOB.o[k]; log(g, Z(o[2], o[3]), "event"); },
  auto: function(g){ return own(g, function(){ return Math.floor(R(g) * 5); }); }
};

function sn(n){ return /[㐀-鿿가-힯぀-ヿ]/.test(n) || /^\S+$/.test(n) ? n : n.split(" ")[0]; }
function shortNm(c){ var o = H.countryOf(c.c); return o && (o.grp === "zh" || o.grp === "ja" || o.grp === "ko" || o.grp === "vi") ? c.n : sn(c.n); }
function say(a, c, x){
  var f = c.gd === "f", s = t2(a), m = { n: c.n, s: shortNm(c), h: f ? "她" : "他", he: f ? "she" : "he", him: f ? "her" : "him", his: f ? "her" : "his", He: f ? "She" : "He", His: f ? "Her" : "His" };
  for(var k in x || {}) m[k] = x[k];
  return cj(s.replace(/\{(\w+)\}/g, function(z, k){ return m[k] === undefined ? z : m[k]; }));
}
function raw(g){ var L = g.lf && g.lf.love; if(!L || !L.on) return null; var c = L.L[L.L.length - 1]; return c && c.st !== 2 && (!c.pal || S.PAL) ? c : null; }
function cur(g){ var c = raw(g); return c && c.loud && c.ls === 3 ? null : c; }
life.cur = cur;
life.setLove = function(g, on){ st(g).love.on = on ? 1 : 0; g.loveOff = on ? 0 : 1; };
var NOPAIR = ["AUSGBR", "ESPGRE", "ITARUS", "FRAUKR", "RUSUSA", "ITAUSA", "SRBUSA", "GERUSA"];
function sty(c){ var a = c.sc, b = ["rom", "low", "free"].sort(function(x, y){ return (a[y] || 0) - (a[x] || 0); }); return b[0]; }
function metCan(g, L, k){
  var r = Math.min(g.rank || 9999, g.drank || 9999), f = isF(g), w = H.absWeek(g), age = H.ageOf(g), col = g.phase === "college", bo = H.baseOpt(g);
  if(col) return k === "class1" || k === "class2" ? 3 : k === "varsity" ? 2 : 0;
  switch(k){
    case "hit": return !f && r >= 60 && r <= 500 && !g.tt.SLAM ? 3 : 0;
    case "mix": return f && r >= 50 && r <= 300 && !g.tt.SLAM ? 3 : 0;
    case "bus": return r > 120 && r < 9999 ? (f ? 2 : 1) : 0;
    case "rehab": return L.injW && w - L.injW < 30 ? 6 : 0;
    case "dm": return g.pop >= 45 || g.spend.media ? 2.5 : 0;
    case "abroad": return bo.aca && bo.aca !== g.country ? 2 : 0;
    case "base": return bo.aca || bo.nat ? 1.5 : 0;
    case "camp": return g.flags.campY && w - g.flags.campY * 52 < 78 ? 4 : 0;
    case "trip": return L.tripW && w - L.tripW < 52 ? 8 : 0;
    case "yacht": return owns(g, "yacht") ? 3 : 0;
    case "fair": return owns(g, "watch") ? 3 : 0;
    case "isle": return owns(g, "villa") ? 3 : 0;
    case "brand": return L.eq.length || L.tc || owns(g, "event") ? 3 : 0;
  }
  return 0;
}
function aR(k){ var o = S.ROLE[k]; return o ? Z(o.zh, (/^[aeiou]/.test(o.en) ? "an " : "a ") + o.en) : ""; }
function meetNew(g, L, late){
  var v = L.love, age = H.ageOf(g), pal = !late && R(g) < 0.03 && !!S.PAL, r = Math.min(H.curR(g) || 9999, g.drank || 9999), x = R(g), role;
  var P = isF(g) ? [0.40, 0.58, 0.76, 0.92] : [0.40, 0.60, 0.72, 0.91], grp = x < P[0] ? "ten" : x < P[1] ? "team" : x < P[2] ? "ath" : x < P[3] ? "glam" : "shop";
  if(late) role = "chef"; else if(pal) role = "pal";
  else role = H.wpick(g, Object.keys(S.ROLE).filter(function(k){ var o = S.ROLE[k]; return S.MEET[k] && o.grp === grp && (!o.min || r <= o.min) && !(k === "tech" && g.country === "USA" && isF(g)) && (k === "ten" || (v.seen || []).indexOf(k) < 0); }), function(k){ return S.ROLE[k].w || 1; }) || "ten";
  var seen = v.seen || (v.seen = []), mt = null, big = g.slams.some(function(s){ return g.year - s.y <= 2; });
  if(!late && !pal){
    var ks = Object.keys(S.MET).filter(function(k){ return seen.indexOf("m_" + k) < 0 && metCan(g, L, k) > 0; });
    if(big && R(g) < 0.55) role = "ten"; else if(ks.length && (g.phase === "college" || R(g) < 0.75)){ mt = H.wpick(g, ks, function(k){ return metCan(g, L, k); }); role = S.MET[mt].r; if(typeof role !== "string") role = H.pick(g, role); }
    else if(g.phase === "college") return;
  }
  var champ = role === "ten" && !mt && big;
  var c = R(g) < 0.4 ? g.country : H.randCountry(g);
  for(var i = 0; i < 20 && ((role === "ten" && NOPAIR.indexOf([c, g.country].sort().join("")) >= 0) || (NO_OPP[c] && c !== g.country)); i++) c = H.randCountry(g);
  var gd = pal ? g.gender : og(g), pa = late ? H.RI(g, 40, 44) : Math.max(20, Math.round(age) + H.RI(g, -4, 4));
  var o = { n: H.nameFor(g, c, gd), c: c, gd: gd, r: role, by: g.year - pa, late: late ? 1 : 0 };
  if(pal){ o.pal = 1; var ns = [0, 1, 2].filter(function(k){ return !v.L.some(function(q){ return q.pal && q.i === k; }); }); o.i = H.pick(g, ns); }
  if(role === "ten") o.ovr = H.curve(D.OVR_BY_RANK, champ || (mt && S.MET[mt].top) ? H.RI(g, 2, 9) : H.RI(g, 12, 90)); if(mt) o.mt = mt; if(g.phase === "college") o.col = 1;
  var fresh = function(T, pre){ var A = T.map(function(z, k){ return k; }), B = A.filter(function(k){ return (v.seen || []).indexOf(pre + k) < 0; }); return H.pick(g, B.length ? B : A); };
  if(mt); else if(champ){ o.ch2 = 1; o.cv = fresh(S.MEET_CH, "ch"); } else if(role === "ten") o.mv = fresh(S.MEET_TEN, "ten");
  (v.seen = v.seen || []).push(mt ? "m_" + mt : champ ? "ch" + o.cv : role === "ten" ? "ten" + (o.mv || 0) : role);
  o.ov = fresh(S.MEET_YES, "yes"); v.seen.push("yes" + o.ov); v.pops++; H.queue(g, "loveMeet", o);
}
function pal(c){ return S.PAL[c.i || 0] || S.PAL[0]; }
function firstMeet(g, p){ return !p.pal && !st(g).love.L.length; }
function meetText(p){ var M = p.mt && S.MET[p.mt]; if(M) return [M.z, M.e]; return p.pal ? pal(p).meet : p.late ? S.MEET3 : p.ch2 ? S.MEET_CH[p.cv === undefined ? 2 : p.cv] : p.r === "ten" ? S.MEET_TEN[p.mv || 0] : S.MEET[p.r] || S.MEET_TEN[0]; }
EV.loveMeet = {
  render: function(g, p){ var O = p.pal ? pal(p).o : S.MEET_O; return { title: Z("一次相遇", "Someone new"), text: say(meetText(p), p, { r: aR(p.r) }), options: O.map(function(o){ return { label: say(o, p), sub: "" }; }).concat(firstMeet(g, p) ? [{ label: t2(S.MEET_NO), sub: Z("以后不再遇到这类故事，菜单里可以改回来", "No more stories like this. You can change it back in the menu") }] : []) }; },
  apply: function(g, p, i){ if(i === 2){ if(firstMeet(g, p)){ life.setLove(g, false); log(g, t2([S.MEET_NO[2], S.MEET_NO[3]]), "event"); } return; } ownL(g, function(L){
    var O = p.pal ? pal(p).o : S.MEET_O; log(g, (p.pal ? "🌿 " : "💌 ") + say(!p.pal && i === 0 ? S.MEET_YES[p.ov || 0] : [O[i][2], O[i][3]], p), "event", i < 1);
    if(i === 1){ L.love.no = H.absWeek(g); return; }
    p.st = 1; p.y0 = H.absWeek(g); p.sc = {}; p.u = {}; p.t = p.y0 + 40 + H.RI(g, 0, 15); p.dt = p.y0 + 20;
    L.love.L.push(p); if(S.ROLE[p.r] && S.ROLE[p.r].fam) H.addPop(g, 1.5);
  }); },
  auto: function(g){ return ownL(g, function(){ return R(g) < 0.9 ? 0 : 1; }); }
};
function gone(){ return { title: Z("一段旧消息", "Old news"), text: Z("这件事已经过去了。", "This has already passed."), options: [{ label: Z("好的", "OK"), sub: "" }] }; }
EV.loveLive = EV.loveCh = { render: function(){ return gone(); }, apply: function(){}, auto: function(){ return 0; } };
function grpOf(c){ return c.r === "design" ? "work" : S.ROLE[c.r] ? S.ROLE[c.r].grp : "shop"; }
function askSet(c){ return c.qk ? S.ASK2[c.qk] || S.ASK[c.qk] || S.ASK[grpOf(c)] : S.ASK[grpOf(c)]; }
function askKey(v, c){ var G0 = grpOf(c), K = (c.ch2 && c.cv < 2 ? ["ch"] : []).concat([G0], G0 === "ten" ? ["ten2"] : [], ["any"]), u = v.ak || (v.ak = []), k = K.filter(function(x){ return u.indexOf(x) < 0; })[0] || G0; u.push(k); return k; }
function line(g, v, T, c){ var A = T[grpOf(c)], u = v.ln || (v.ln = {}), key = function(i){ return (T === S.TWIST ? "t" : "s") + grpOf(c) + i; }, K = A.map(function(z, i){ return i; }).filter(function(i){ return !u[key(i)]; }); if(!K.length) return ""; var i = H.pick(g, K); u[key(i)] = 1; return say(A[i], c, { b: Z(c.gd === "f" ? "哥哥" : "姐姐", c.gd === "f" ? "brother" : "sister") }); }
EV.loveAsk = {
  render: function(g){ var c = cur(g); if(!c || c.st !== 1) return gone(); var X = askSet(c); return { title: Z("你和 " + shortNm(c), "You and " + shortNm(c)), text: say(X.t, c), options: X.o.map(function(o, i){ return { label: say(o, c), sub: i ? Z("和平分手", "Part on good terms") : Z("继续在一起", "Stay together") }; }) }; },
  apply: function(g, p, i){ ownL(g, function(L){ var c = cur(g); if(!c) return; var o = askSet(c).o[i] || askSet(c).o[0], x = [o[2], o[3]]; if(i === 1) endLove(g, L, c, x); else { log(g, say(x, c), "event", true); c.t = H.absWeek(g) + 35 + H.RI(g, 0, 40); } }); },
  auto: function(g){ return ownL(g, function(){ return R(g) < 0.75 ? 0 : 1; }); }
};
function marry(g, L, c, txt){
  var v = L.love, w = H.absWeek(g); c.st = 3; c.y2 = w; log(g, say(txt || (c.late ? S.STAY.late : c.ch2 ? (c.cv < 2 ? S.STAY_DANCE : S.STAY_CH) : S.STAY[sty(c)]), c), "event", true);
  if(!isF(g) && !c.late && !v.kid && !g.over && H.ageOf(g) >= 24 && R(g) < 0.21) c.kd = w + H.RI(g, 45, 130);
}
EV.loveWed = {
  render: function(g, p){ var c = cur(g); if(!c || c.st !== 1) return gone(); var o = p.b ? S.WED.o2 : S.WED.o; return { title: Z("你和 " + shortNm(c), "You and " + shortNm(c)), text: say(p.b ? S.WED.t2 : S.WED.t[p.i || 0], c), options: o.map(function(x, i){ return { label: say(x, c), sub: p.b ? "" : t2(S.WED.s[i]) }; }) }; },
  apply: function(g, p, i){ ownL(g, function(L){ var c = cur(g), o = p.b ? S.WED.o2 : S.WED.o; if(!c || c.st !== 1) return; var x = o[i] || o[0], w = H.absWeek(g);
    if(o.indexOf(x) === 0) return marry(g, L, c);
    if(o.indexOf(x) === o.length - 1) return endLove(g, L, c, [x[2], x[3]]);
    c.pr = w; c.t = R(g) < 0.3 ? w + H.RI(g, 70, 190) : 1e9; log(g, say([x[2], x[3]], c), "event", true); }); },
  auto: function(g, p){ return ownL(g, function(){ var x = R(g); return p && p.b ? (x < 0.6 ? 0 : 1) : x < 0.5 ? 0 : x < 0.9 ? 1 : 2; }); }
};
EV.loveGrad = {
  render: function(g){ var c = cur(g); if(!c || c.st !== 1) return gone(); return { title: Z("你和 " + shortNm(c), "You and " + shortNm(c)), text: say(S.GRAD.t, c), options: S.GRAD.o.map(function(o, i){ return { label: say(o, c), sub: i ? Z("和平分手", "Part on good terms") : Z("继续在一起", "Stay together") }; }) }; },
  apply: function(g, p, i){ ownL(g, function(L){ var c = cur(g), o = S.GRAD.o[i] || S.GRAD.o[0], x = [o[2], o[3]]; if(!c || c.st !== 1) return; if(i === 1) endLove(g, L, c, x); else log(g, say(x, c), "event", true); }); },
  auto: function(g){ return ownL(g, function(){ return R(g) < 0.6 ? 0 : 1; }); }
};
EV.loveLoud = {
  render: function(g, p){ var c = raw(g), X = S.LOUD_Q[p.i]; if(!c || !X || c.st !== 1) return gone(); return { title: Z("你和 " + shortNm(c), "You and " + shortNm(c)), text: say(X.t, c), options: X.o.map(function(o, i){ return { label: say(o, c), sub: i ? (p.i ? Z("和平分手", "Part on good terms") : "") : Z("继续在一起", "Stay together") }; }) }; },
  apply: function(g, p, i){ ownL(g, function(L){ var c = raw(g), w = H.absWeek(g), X = S.LOUD_Q[p.i]; if(!c || !X || c.st !== 1) return;
    if(i === 1){ log(g, say(S.LOUD[p.i ? 4 : 2], c), "event", true); if(p.i) endLove(g, L, c, null); else { c.ls = 3; c.t = w + H.RI(g, 18, 40); } return; }
    log(g, say([X.o[0][2], X.o[0][3]], c), "event", true); c.loud = 0; c.qd = 1; c.t = w + H.RI(g, 50, 90); }); },
  auto: function(g){ return ownL(g, function(){ return R(g) < 0.5 ? 0 : 1; }); }
};
EV.loveHappy = {
  render: function(g, p){ var c = cur(g); if(!c || c.st !== 1) return gone(); return { title: Z("在家的日子", "Days at home"), text: say(S.HAPPY.a[p.r], c, { e: H.slamNm(g, p.s) }) + Z("", " ") + say(S.HAPPY.t, c), options: S.HAPPY.o.map(function(o, i){ return { label: say(o, c), sub: i === 2 ? Z("和平分手", "Part on good terms") : "" }; }) }; },
  apply: function(g, p, i){ ownL(g, function(L){ var c = cur(g), o = S.HAPPY.o[i] || S.HAPPY.o[0]; if(!c || c.st !== 1) return; if(i === 2) endLove(g, L, c, [o[2], o[3]]); else { log(g, say([o[2], o[3]], c), "event", true); c.t = Math.max(c.t, H.absWeek(g) + 20); } }); },
  auto: function(g){ return ownL(g, function(){ var x = R(g); return x < 0.5 ? 0 : x < 0.85 ? 1 : 2; }); }
};
function endLove(g, L, c, txt){ c.st = 2; c.y1 = H.absWeek(g); if(txt) log(g, say(txt, c), "event", true); }
function loveWeek(g, L, now){
  var v = L.love, age = H.ageOf(g), w = H.absWeek(g), c = raw(g), free = !g.pend && !g.queue.length, off = !cur(g);
  if(!c){
    if(L.lq === undefined) L.lq = L.fq || R(g) >= 0.85 ? 0 : 1;
    if(!free || !L.lq || L.fq || L.fr || g.inj || age < (g.phase === "college" ? 18 : 20) || v.pops >= 10) return;
    var n = v.L.length, last = v.L[n - 1];
    if(last && last.st === 2 && !last.pal && !last.late && w - last.y1 >= 8 && w - last.y1 < 104 && !g.flags.exAsk && g.phase === "pro" && age <= 36 && g.rank && g.rank <= 300 && R(g) < 0.012){
      var ext = H.exTarget(g); if(ext && ext.n !== last.n){ g.flags.exAsk = 1; ext.who = shortNm(last); ext.f = last.gd === "f" ? 1 : 0; ext.m = Math.max(2, Math.round((w - last.y1) / 4.33)); H.queue(g, "exDrama", ext); return; }
    }
    if(last && w - last.y1 < 104) return; if(v.no && w - v.no < 104) return;
    var late = n > 0 && age >= 40; if(n >= 3) return;
    var hot = !late && ((g.slams.length && w - (g.flags.slamW || 0) < 40) || (L.injW && w - L.injW < 25) || (L.tripW && w - L.tripW < 30));
    if(R(g) < (late ? 0.025 : n ? 0.01 : age < 36 ? 0.013 : 0) * (hot ? 3 : 1)) meetNew(g, L, late);
    return;
  }
  if(now.slam && !off && !c.sl && w - c.y0 > 20 && c.live){ c.sl = 1; log(g, say(c.pal ? pal(c).slam : S.SLAM[sty(c)], c), "event"); }
  if(g.inj && g.inj.sev >= 2 && !off && !c.hu && g.inj.total >= 2 && w - c.y0 > 20 && R(g) < 0.4){ c.hu = 1; log(g, say(c.pal ? pal(c).hurt : S.HURT, c), "event"); }
  if(c.r === "ten" && !c.pal && !c.loud && c.live){
    if(now.title && !c.pw && !v.pw && R(g) < 0.35){ c.pw = v.pw = 1; log(g, say(S.PAIR_WIN, c), "event", true); }
    else if((v.pl || c.pl || 0) < S.PAIR.length && w >= (c.pt || 0) && R(g) < 0.03){ var ln = S.PAIR[v.pl || c.pl || 0]; v.pl = (v.pl || c.pl || 0) + 1; c.pt = w + 60; log(g, say(ln, c), "event"); }
  }
  if(c.kd && w >= c.kd && !v.kid){ v.kid = { y: w, g: R(g) < 0.5 ? "f" : "m" }; log(g, say(S.KID[0], c, { k: Z(v.kid.g === "f" ? "女孩" : "男孩", v.kid.g === "f" ? "girl" : "boy") }), "event", true); }
  if(v.kid && now.title && !v.kid.s && w - v.kid.y > 30){ v.kid.s = 1; log(g, say(S.KID[1], c, kidX(v.kid)), "event"); }
  if(c.col && !c.gr && g.phase === "pro"){ if(!free) return; c.gr = 1; if(c.st === 1){ v.pops++; H.queue(g, "loveGrad", {}); } return; }
  if(g.phase !== "pro" && c.live) return;
  var sL = g.slamLast;
  if(sL && !v.hp && free && !g.inj && c.st === 1 && c.live && !c.pr && !c.loud && !c.late && !c.pal && c.r !== "ten" && (sL.r === 0 || sL.r === 1) && w - sL.w >= 1 && w - sL.w <= 2 && w - c.y0 > 26 && ((g.rank && g.rank <= 50) || sL.b >= 3)){
    v.hp = R(g) < (grpOf(c) === "ath" ? 0.9 : 0.4) ? 1 : 0; if(v.hp){ v.pops++; H.queue(g, "loveHappy", { r: sL.r, s: sL.s }); return; }
  }
  if(c.loud){
    if(w < c.t) return; var i = c.ls || 0;
    if(i === 2 || i === 4){ if(!free) return; c.t = 1e9; v.pops++; H.queue(g, "loveLoud", { i: i === 4 ? 1 : 0 }); return; } log(g, say(S.LOUD[i], c), "event", i !== 1); if(i === 0) H.addPop(g, 2);
    c.ls = i + 1; c.t = w + H.RI(g, 18, 40); return;
  }
  if(!c.late && !c.sp && w >= c.y0 + 8 && R(g) < 0.12){ c.sp = 1; var l1 = c.ch2 && c.cv < 2 && !v.dn ? (v.dn = 1, say(S.SPARK_CH, c)) : line(g, v, S.SPARK, c); if(l1) log(g, "💞 " + l1, "event"); return; }
  if(!c.late && c.live && !c.tw && c.st === 1 && w >= (c.wt || 0) && R(g) < 0.12){ c.tw = 1; var l2 = line(g, v, S.TWIST, c); if(l2) log(g, "💥 " + l2, "event", true); c.t = Math.max(c.t, w + 25); return; }
  if(c.live && c.r !== "ten" && !c.late && w >= (c.dt || 0) && R(g) < 0.08){
    var U = v.u || (v.u = c.u || {}), D1 = Object.keys(S.DAY).filter(function(k){ return !U[k] && (k === "title" ? now.title : k === "fans" ? S.ROLE[c.r] && S.ROLE[c.r].fam : k === "home" ? g.wk >= 47 : true); });
    if(v.pet === undefined && w - c.y0 > 80) D1.push("pet");
    if(D1.length){ var dk = now.title && D1.indexOf("title") >= 0 ? "title" : H.pick(g, D1), dl = S.DAY[dk]; U[dk] = 1; c.dt = w + H.RI(g, 28, 60); if(dk === "pet"){ v.pet = [0, 1, 3][H.RI(g, 0, 2)]; v.pn = Math.abs(Math.floor(c.y0 || 0)) % 3; dl = S.PET[v.pet]; } log(g, "💞 " + say(dl, c, dk === "pet" ? { a: petNm(v) } : null), "event"); return; }
  }
  if(c.st !== 1 || w < c.t) return;
  if(!c.live){
    var q = R(g), tn = c.r === "ten";
    c.live = c.late ? "low" : tn ? (q < 0.7 && mixOn(g) ? "mix" : q < 0.6 ? "rom" : "free") : S.ROLE[c.r] && S.ROLE[c.r].fix ? (q < 0.6 ? "low" : "free") : q < 0.4 ? "rom" : q < 0.7 ? "low" : "free";
    var lk = (tn ? "t" : "") + c.live;
    c.sc = {}; c.sc[c.live === "mix" ? "rom" : c.live] = 1; c.wt = w + H.RI(g, 15, 40); c.t = w + H.RI(g, 60, 100); if(tn && R(g) < 0.25 && !v.loud){ c.loud = v.loud = 1; c.t = w + 10; }
    log(g, "💞 " + say((v.lu || (v.lu = [])).indexOf(lk) < 0 ? S.LV[lk] : S.LV2[lk], c), "event"); v.lu.push(lk); return;
  }
  if(!c.qd && !c.late){
    if(age < 23){ c.t = w + 30; return; } if(!free) return;
    c.qd = 1; c.qk = askKey(v, c); v.pops++; H.queue(g, "loveAsk", {}); return;
  }
  if(c.late || c.pal) return marry(g, L, c);
  if(!free) return; if(age < 24){ c.t = w + 30; return; }
  c.t = 1e9; v.pops++; v.wd = v.wd === undefined ? H.RI(g, 0, 2) : (v.wd + 1) % 3; H.queue(g, "loveWed", c.pr ? { b: 1 } : { i: v.wd });
}
function petNm(v){ return v.pn === undefined ? "Ace" : t2(S.PET_NM[v.pet][v.pn] || S.PET_NM[v.pet][0]); }
function kidX(k){ var f = k.g === "f"; return { k2: Z(f ? "她" : "他", f ? "she" : "he"), K2: f ? "She" : "He" }; }

EV.friendQ = {
  render: function(g, p){ var c = st(g).fr, X = S.FR.q[p.i]; if(!c || !X) return gone(); return { title: c.n, text: say(X.t, c), options: X.o.map(function(o){ return { label: say(o, c), sub: "" }; }) }; },
  apply: function(g, p, i){ var c = st(g).fr, X = S.FR.q[p.i]; if(!c || !X) return; var o = X.o[i] || X.o[0]; log(g, say([o[2], o[3]], c), "event"); },
  auto: function(g){ return ownF(g, function(){ return R(g) < 0.5 ? 0 : 1; }); }
};
function friendWeek(g, L, now){
  var c = L.fr, w = H.absWeek(g);
  friendQ0(g, L);
  if(!L.fq || !L.love.on) return;
  if(!c){ if(!g.inj && !g.ban) bondMeet(g, L); return; }
  if(S.BOND[c.k]) return bondWeek(g, L, now);
  if(c.k === "p"){
    if(g._nameIdx){ var ix = g._nameIdx[c.n], n = ix === undefined ? null : g.npc[ix]; if(!n || H.npcAge(g, n) > n.ra){ c.k = "x"; c.t = w + 60; log(g, say(S.FR.out, c), "event"); return; } }
    var m = count(g, c).t; if(m > c.m){ c.m = m; if(!c.v){ c.v = 1; log(g, say(S.FR.vs, c), "event"); return; } }
  }
  if(now.slam && !c.s){ c.s = 1; log(g, say(S.FR.slam, c), "event"); return; }
  if(now.title && !now.slam && !c.th && R(g) < 0.25){ c.th = 1; log(g, say(S.FR.win, c), "event"); return; }
  if(g.inj && g.inj.total >= 6 && !c.h && R(g) < 0.3){ c.h = 1; log(g, say(S.FR.hurt, c), "event"); return; }
  if(w < c.t || g.inj || g.ban) return;
  var qn = c.q || 0; if(qn < S.FR.q.length && w - c.w0 >= [100, 260][qn] && (qn > 0 || g.wk >= 45) && !g.pend && !g.queue.length){ c.q = qn + 1; c.t = w + H.RI(g, 60, 110); H.queue(g, "friendQ", { i: qn }); return; }
  var A = (S.FR[c.k] || []).map(function(x, i){ return [c.k + i, x]; }).concat(S.FR.all.map(function(x, i){ return ["a" + i, x]; })).filter(function(x){ return !c.u[x[0]] && (x[0] !== "a2" || g.wk >= 46); });
  c.t = w + H.RI(g, 80, 150); if(!A.length) return;
  var q = c.k === "o" && !c.u.o0 ? A[0] : H.pick(g, A); c.u[q[0]] = 1; log(g, say(q[1], c), "event");
}

function friendQ0(g, L){ if(L.fq === undefined) L.fq = R(g) < 0.05 && !L.love.L.length ? 1 : 0; }
function npcOf(g, n){ var i = g._nameIdx ? g._nameIdx[n] : undefined; return i === undefined ? null : g.npc[i]; }
function outN(g, c){ var n = npcOf(g, c.n); return !!g._nameIdx && (!n || H.npcAge(g, n) > n.ra); }
function rankN(g, i){ return g._rankOf ? g._rankOf[i] : 0; }
function npcFind(g, L, f){ if(!g._nameIdx) return null; var P = g.npc.filter(function(n, i){ var r = rankN(g, i); return !n.lg && !n.past && r && n.n !== L.du.n && !NO_OPP[n.c] && f(n, H.npcAge(g, n), r); }); return P.length ? H.pick(g, P) : null; }
function bondMk(g, L, k, n, x){ var w = H.absWeek(g); L.fr = Object.assign({ k: k, n: n.n, c: n.c, gd: g.gender, w0: w, t: w + H.RI(g, 25, 50), u: {}, q: 0, m: count(g, n).t, l: (g.h2h && g.h2h[n.n] || {}).l || 0 }, x || {}); return L.fr; }
function bondLog(g, c, t, x){ log(g, "🌿 " + say(t, c, x), "event"); }
function bondMeet(g, L){
  var age = H.ageOf(g), w = H.absWeek(g), n, K = [], me = Math.min(g.rank || 9999, g.drank || 9999);
  if(L.fw === undefined) L.fw = R(g) < 0.18 ? 1 : 0;
  if(L.fp){
    var dw = (g.st.dw || 0) - L.fp.w, dl = (g.st.dl || 0) - L.fp.l; if(!dw && !dl) return;
    var fp = L.fp; L.fp = null; if(!dw) return; bondMk(g, L, "dbl", fp); L.fr.wn = 1; bondLog(g, L.fr, S.BOND.dbl.m); return;
  }
  if(R(g) >= (age >= 30 ? 0.05 : 0.02)) return;
  if(age >= 30 && age < 38){ n = npcFind(g, L, function(x, a, r){ return a >= 21 && a <= 23.5 && r <= 300; }); if(n) K.push(["rook", n, 3]); }
  if(!(L.fw && age < 33)){
    if(age >= 21 && age < 33){
      var hh = g.h2h || {}, rv = Object.keys(hh).filter(function(z){ var q = npcOf(g, z), a = q ? H.npcAge(g, q) : 0; return hh[z].w + hh[z].l >= 5 && q && !q.lg && !q.past && z !== L.du.n && !NO_OPP[q.c] && a >= 21 && Math.abs(a - age) <= 5 && q.ra - a > 2; }).sort(function(a, b){ return hh[b].w + hh[b].l - hh[a].w - hh[a].l || (a < b ? -1 : 1); })[0];
      if(rv) K.push(["rival", npcOf(g, rv), 2.5]);
      if(age < 27 && g.wk >= 2 && g.wk <= 30){ var left = (52 - g.wk) / 52; n = npcFind(g, L, function(x, a, r){ return a >= 31 && x.ra - a > left - 0.4 && x.ra - a <= left && r <= 250; }); if(n) K.push(["vet", n, 4]); }
      if(playsD(g) && g.partner && me <= 400 && !(g.exStory && !g.exStory.done)){ n = npcFind(g, L, function(x, a, r){ return Math.abs(a - age) <= 4 && a >= 20 && x.ra - a > 5 && r >= me * 0.5 && r <= me * 2 + 60; }); if(n) K.push(["dbl", n, 2.5]); }
    }
    if(age >= 20 && age < 34) K.push(["cafe", null, 1]);
  }
  if(!K.length || (K.length === 1 && K[0][0] === "cafe" && R(g) < 0.8)) return; var q = H.wpick(g, K, function(x){ return x[2]; }), k = q[0]; n = q[1];
  if(k === "cafe"){ var ct = R(g) < 0.75 ? g.country : H.randCountry(g); if(NO_OPP[ct]) ct = g.country; n = { n: H.nameFor(g, ct, g.gender), c: ct }; }
  if(k === "dbl"){ L.fp = { n: n.n, c: n.c, w: g.st.dw || 0, l: g.st.dl || 0, a: w }; g.partner.n = n.n; g.partner.c = n.c; return; }
  var c = bondMk(g, L, k, n); bondLog(g, c, k === "rook" && !(g.best && g.best <= 20) ? S.BOND.rook.m2 : S.BOND[k].m, { t: c.m });
}
function playsD(g){ return !!g.dbl && g.dblMode !== "single"; }
life.mate = function(g){ var L = g.lf, c = L && (L.fp || (L.fr && L.fr.k === "dbl" && !L.fr.off && !L.fr.gone ? L.fr : null)); if(c && g.partner){ g.partner.n = c.n; g.partner.c = c.c; } };
function bondOk(g, L, c, k, now){
  var w = H.absWeek(g), h = (g.h2h || {})[c.n] || { w: 0, l: 0 }, x = h.x && h.w + h.l > c.m && c.k !== "cafe" ? h.x : null, out = c.k !== "cafe" && outN(g, c);
  switch(c.k + "." + k){
    case "rival.locker": return out ? 0 : 2;
    case "rival.same": return x && x.k >= 3 ? 1 : 0;
    case "rival.stay": return x && x.k >= 4 && x.w && now.title ? 1 : 0;
    case "rival.final": return x && x.k === 1 && x.s && x.s.split(" ").length >= (g.scene && g.scene.lv === "SLAM" && !isF(g) ? 5 : 3) ? 1 : 0;
    case "rival.hurt": return !out && !g.inj && c.mw && w - c.mw >= 20 && w - c.mw < 40 && now.won ? 1 : 0;
    case "cafe.loss": return g.lastLoss >= 2 ? 1 : 0;
    case "cafe.title": case "rook.title": return now.title && !out ? 1 : 0;
    case "cafe.inj": return g.inj && g.inj.total >= 6 ? 1 : 0;
    case "cafe.cup": return 2;
    case "cafe.love15": case "cafe.bag": return c.u.cup ? 2 : 0;
    case "vet.food": return c.gone ? 0 : 2;
    case "vet.beat": return x && x.w && h.w === 1 ? 1 : 0;
    case "vet.seat": return c.gone && w - c.gone > 6 && now.won ? 1 : 0;
    case "vet.slam": return c.gone && now.slam ? 1 : 0;
    case "rook.early": case "rook.food": return out ? 0 : 2;
    case "rook.lost": return x && !x.w && h.l === 1 ? 1 : 0;
    case "rook.inj": return !out && g.inj && g.inj.total >= 5 ? 1 : 0;
    case "dbl.room": return playsD(g) && !c.off && !c.gone ? 2 : 0;
    case "dbl.meet": return x && !c.gone ? 1 : 0;
    case "dbl.pay": return playsD(g) && !c.off && !c.gone && (g.st.dl || 0) > (c.dl || 0) ? 2 : 0;
    case "dbl.title": return now.both ? 1 : 0;
    case "dbl.stop1": return !playsD(g) && !out && c.sw && w - c.sw > 12 ? 1 : 0;
    case "dbl.stop2": return !playsD(g) && !out && c.u.stop1 && w - c.sw > 50 ? 1 : 0;
  }
  return 0;
}
function bondWeek(g, L, now){
  var c = L.fr, B = S.BOND[c.k], w = H.absWeek(g), h = (g.h2h || {})[c.n] || { w: 0, l: 0, x: null }, free = !g.pend && !g.queue.length, tm = h.w + h.l, age = H.ageOf(g), yr = w - c.w0;
  if(c.dl === undefined) c.dl = g.st.dl || 0; if(c.mw === undefined) c.mw = w;
  if(c.k !== "cafe" && !c.gone && outN(g, c)){ c.gone = w; if(c.k === "dbl" && g.partner && g.partner.n === c.n){ var nc = H.randCountry(g); g.partner.n = H.nameFor(g, nc, g.gender); g.partner.c = nc; } }
  if(c.k === "dbl" && !c.gone){
    if(!playsD(g)) c.sw = c.sw || w; else { c.sw = 0; if(c.off && w >= c.off){ c.off = 0; if(g.partner){ g.partner.n = c.n; g.partner.c = c.c; } bondLog(g, c, B.back); return; } if(!c.off && g.partner && g.partner.n !== c.n) life.mate(g); }
  }
  var q = c.q || 0, old = c.k === "vet" ? [g.wk >= 42 && !c.gone && yr > 8, !!c.gone && yr > 300 && age >= 28] : c.k === "rook" ? [yr > 70 && !outN(g, c), yr > 110 && age >= 33 && g.wk < 46] : c.k === "rival" ? [yr > 60 && !c.gone, yr > 170 && g.wk >= 45 && !c.gone] :
    c.k === "dbl" ? [yr > 80 && playsD(g) && !c.gone && g.dblMode !== "double", yr > 190 && !c.gone] : [yr > 60 && now.won, yr > 160 && TC.calOf(g)[g.wk] && !g.inj && (g.rank || 999) <= 150];
  if(c.k === "vet" && q === 0 && c.gone){ c.q = q = 1; }
  if(c.k === "dbl" && q === 0 && yr > 190) { c.q = q = 1; }
  if(q < 2 && old[q] && free && !g.inj && !g.ban && w >= (c.qw || 0)){ c.q = q + 1; c.qw = w + 40; H.queue(g, "bondQ", { i: q }); }
  else if(w >= (c.lw || 0)){
    var A = B.d.filter(function(z){ return !c.u[z[0]]; }), hit = A.filter(function(z){ return bondOk(g, L, c, z[0], now) === 1; })[0], z = hit;
    if(!z && w >= c.t && !g.inj && !g.ban){ var A2 = A.filter(function(y){ return bondOk(g, L, c, y[0], now) === 2; }); z = A2[0]; c.t = w + H.RI(g, 45, 90); }
    if(z){ c.u[z[0]] = 1; c.lw = w + 6; var K = h.x ? h.x.k : 0; bondLog(g, c, [z[1], z[2]], { a: g.scene && g.scene.tier >= 4 ? Z("一个月", "a month") : Z("一个星期", "a week"), r: K === 3 ? Z("四分之一决赛", "Quarterfinals") : K === 2 ? Z("半决赛", "Semifinals") : K === 1 ? Z("决赛", "The final") : Z("单打签表出来", "The singles draw") }); }
  }
  if(tm > c.m){ c.m = tm; c.mw = w; }
}
EV.bondQ = {
  render: function(g, p){ var c = st(g).fr, X = c && S.BOND[c.k] && S.BOND[c.k].q[p.i]; if(!X) return gone(); return { title: c.n, text: say(X.t, c), options: X.o.map(function(o){ return { label: say(o, c), sub: "" }; }) }; },
  apply: function(g, p, i){ ownF(g, function(L){ var c = L.fr, X = c && S.BOND[c.k] && S.BOND[c.k].q[p.i]; if(!X) return; var o = X.o[i] || X.o[0]; bondLog(g, c, [o[2], o[3]]); c["a" + p.i] = i;
    if(c.k === "dbl" && p.i === 0 && i === 0){ c.off = H.absWeek(g) + 52; if(g.partner){ var nc = H.randCountry(g); g.partner.n = H.nameFor(g, nc, g.gender); g.partner.c = nc; } } }); },
  auto: function(g, p){ return ownF(g, function(L){ var c = L.fr, X = c && S.BOND[c.k] && S.BOND[c.k].q[p.i]; return X ? Math.floor(R(g) * X.o.length) : 0; }); }
};
function bondEnd(g, c){
  var E = S.BOND[c.k].e; if(c.k === "rival") return say(E[c.a1 === 0 ? 0 : 1], c); if(c.k !== "dbl") return say(E[0], c);
  if(c.tt){ var i = c.tt.lv === "SLAM" ? D.SLAM_ZH.indexOf(c.tt.n) : -1, nm = i >= 0 ? H.slamNm(g, i) : TC.isEn() ? D.cityName(c.tt.n) : c.tt.n; return say(E[0], c, { y: c.tt.y, e: nm, b: c.tt.b ? Z("大冠军", "big title") : Z("冠军", "title") }); }
  return say(E[c.sw || c.gone ? 2 : 1], c);
}

function duelWeek(g, L){
  var d = L.du, w = H.absWeek(g);
  if(!d.s){
    if(w % 4) return; var rv = H.rivals(g).rival; if(!rv || rv.t < 18) return;
    var h = g.h2h[rv.n], f = (h.f ? h.f[0] + h.f[1] : 0) + (h.yf || 0); if(f < 4 || !g._nameIdx || g._nameIdx[rv.n] === undefined) return;
    d.s = 1; d.n = rv.n; d.y = w; log(g, fillD(S.DUEL.a[isF(g) ? 1 : 0], d), "event", true); return;
  }
  if(d.s === 1 && ((g.inj && g.inj.sev >= 2 && w - d.y > 20) || w - d.y > 70)){ d.s = 2; d.y = w; log(g, fillD(g.inj ? S.DUEL.bMe : S.DUEL.b, d), "event", true); }
  if(d.q && !g.pend && !g.queue.length){ d.q = 0; H.queue(g, "duel", { t: count(g, d).t, win: R(g) < 0.65 ? 1 : 0 }); }
  if(!d.out && g._nameIdx){ var ix = g._nameIdx[d.n], n = ix === undefined ? null : g.npc[ix]; if(!n || H.npcAge(g, n) > n.ra){ d.out = 1; if(d.s >= 2) log(g, fillD(S.DUEL.dThem, d), "event", true); } }
}
function count(g, d){ var h = (g.h2h || {})[d.n] || { w: 0, l: 0 }; return { t: h.w + h.l, w: h.w, l: h.l, f: (h.f ? h.f[0] + h.f[1] : 0) + (h.yf || 0) }; }
function fillD(a, d, x){ return t2(a).replace(/\{(\w+)\}/g, function(z, k){ return k === "n" ? d.n : x && x[k] !== undefined ? x[k] : z; }); }
EV.duel = {
  render: function(g, p){ var d = st(g).du; return { title: Z("网的同一边", "The same side of the net"), text: fillD(S.DUEL.c.t, d, p), options: S.DUEL.c.o.map(function(o){ return { label: t2(o), sub: "" }; }) }; },
  apply: function(g, p, i){ var d = st(g).du, o = S.DUEL.c.o[i] || S.DUEL.c.o[0]; H.addPop(g, 2); log(g, "🤝 " + fillD([o[2], o[3]], d, { r: fillD(p.win ? S.DUEL.c.w : S.DUEL.c.l, d) }), "event", true); },
  auto: function(g){ return own(g, function(){ return R(g) < 0.5 ? 0 : 1; }); }
};

life.before = function(g){ own(g, function(L){
  coachWeek(g, L);
  if(g.flags.charity && !L.chy){ L.chy = g.year; L.donT += 500000; }
  if(g.phase !== "pro") return;
  var wk = g.wk, f = isF(g), ok = !g.inj && !g.ban && !(g.busy > 0) && g.focus !== "rest", y = g.year;
  if(wk === 0 && ok) playMixedTeam(g, L);
  if(!f){
    if(wk === 4){ var a = ok ? playTeam(g, L, "q") : null; L.tm.q = (a === null ? R(g) < 0.5 : a) ? y : 0; }
    if(wk === 36 && L.tm.q === y){ var b = ok ? playTeam(g, L, "g") : null; L.tm.f = (b === null ? R(g) < 0.5 : b) ? y : 0; }
    if(wk === 46 && L.tm.f === y && ok) playTeam(g, L, "f");
  } else {
    if(wk === 14){ var c = ok ? playTeam(g, L, "q") : null; L.tm.f = (c === null ? R(g) < 0.5 : c) ? y : 0; }
    if(wk === 36 && L.tm.f === y && ok) playTeam(g, L, "f");
  }
  if(wk === 37 && ok && !(g.busy > 0) && !L.noEx && L.ex.yn.c === 1 && invC(g)) playCont(g, L);
  if(wk === 42 && ok && !(g.busy > 0) && !L.noEx && L.ex.yn.s === 1 && invS(g)) playSix(g, L);
}); };
life.after = function(g, played){ own(g, function(L){
  var w = H.absWeek(g), wk = g.wk;
  if(g.inj && g.inj.total > (L.hard ? L.hard.w : 0)) L.hard = { w: g.inj.total, p: g.inj.part, a: Math.floor(H.ageOf(g)) };
  if((g.inj && g.inj.total >= 20) || (g.ban && g.phase === "pro")){ if(L.back !== g.year) L.backD = 0; L.back = g.year; }
  if(g.rank === 1 && !L.n1) L.n1 = { y: g.year, s: g.tt.SLAM };
  if(g.phase === "college"){ ownF(g, function(){ friendQ0(g, L); }); if(L.love.on) ownL(g, function(){ loveWeek(g, L, { title: false, slam: false }); }); }
  if(g.phase !== "pro") return;
  if(g.inj && g.inj.total >= 8) L.injW = w;
  coachAfter(g, L);
  var W = g.wins || [], n = W.length, i = n - 1, now = { title: false, slam: false, won: played && g.scene && g.scene.w === w && !g.lastLoss };
  if(L.wn === undefined || L.wn > n) L.wn = n;
  for(; i >= L.wn; i--){ var x = W[i]; if(/^(SLAM|FINALS|T1000|T500|T250)$/.test(x.lv)){ now.title = now.title || !x.d; if(x.lv === "SLAM") now.slam = true; } var cc = cur(g), fb = L.fr; if(x.d && cc && x.p === cc.n) L.cp = 1;
    if(x.d && fb && fb.k === "dbl" && x.p === fb.n){ now.both = 1; var bg = /^(SLAM|FINALS|T1000|OLY)$/.test(x.lv) ? 1 : 0; if(!fb.tt || (bg && !fb.tt.b)) fb.tt = { b: bg, y: x.y, n: x.n, lv: x.lv }; } }
  L.wn = n;
  var sc = g.scene, cal = TC.calOf(g)[wk];
  if(played && sc && sc.w === w && sc.lv === "SLAM" && cal && cal.slam !== undefined && mixOn(g) && g.focus !== "rest" && (Math.min(g.rank || 999, g.drank || 999) <= 120)){
    var c = cur(g), sure = c && c.live === "mix" && c.r === "ten";
    if(sure || R(g) < 0.8) playMixed(g, L, cal.slam, cal.s);
  }
  ownF(g, function(){ friendWeek(g, L, now); });
  if(wk === 34 && !L.noEx && !L.ex.yn.c && invC(g)) H.queue(g, "exInvite", { k: "c" });
  else if(wk === 39 && !L.noEx && !L.ex.yn.s && invS(g)) H.queue(g, "exInvite", { k: "s" });
  if(wk === 50) awards(g, L);
  if(wk === 49){
    var hk = Object.keys(L.hob), a = H.ageOf(g);
    if(hk.length < 2 && a >= 22 && (!L.hobY || g.year - L.hobY >= 4) && !g.queue.length && R(g) < 0.4){ L.hobY = g.year; var hp = {}; EV.hobby.render(g, hp); EV.hobby.apply(g, hp, EV.hobby.auto(g));
    }
    else { var hf = hk.filter(function(k){ return !L.hob[k].f && g.year - L.hob[k].y >= 1; })[0]; if(hf && R(g) < 0.4){ L.hob[hf].f = 1; log(g, Z(S.HOB.o[hf][4], S.HOB.o[hf][5]), "event"); } }
  }
  if(played && sc && sc.w === w && sc.tier >= 3 && L.tales.length < S.TALES.length && R(g) < 0.012){
    var left = S.TALES.map(function(t, q){ return q; }).filter(function(q){ return L.tales.indexOf(q) < 0; }), q = H.pick(g, left), t = t2(S.TALES[q]).split("|"); L.tales.push(q); log(g, t[isF(g) && t[1] ? 1 : 0], "event");
  }
  techWeek(g, L); courtWeek(g, L);
  duelWeek(g, L);
  if(L.love.on) ownL(g, function(){ loveWeek(g, L, now); });
}); };

function eqIn(L){ return L.eq.reduce(function(a, e){ return a + e.v; }, 0); }
function eqVal(L){ return L.eq.reduce(function(a, e){ return a + e.v * e.m; }, 0); }
var IDK = Object.keys(S.ID);
function idCan(g, L, k){
  var a = g.over ? g.over.age : H.ageOf(g), best = Math.min(g.best || 9999, (g.dbest || 9999) * 1.5), had = function(x){ return owns(g, x) || L.sold.indexOf(x) >= 0; }, c = cur(g);
  switch(k){
    case "academy": return g.flags.academy ? 5 : 0;
    case "coach": return had("center") && best <= 50 ? 4.5 : 0;
    case "rcoach": return L.rcp ? 9 : 0;
    case "pcoach": return L.pcp ? (star(g) ? 3 : 2.6) : 0;
    case "ucoach": return g.flags.ncaa ? (star(g) ? 2 : 3) : 0;
    case "museum": return owns(g, "museum") && (g.tt.SLAM || g.dslams) ? 4 : 0;
    case "giver": return L.donT > 1000000 ? 4.2 : 0;
    case "owner": return owns(g, "event") ? 6 : 0;
    case "vc": return L.eq.length || L.tc ? 5 : 0;
    case "investor": return g.money > 20000000 && (L.eq.length || L.tc || owns(g, "event") || g.flags.academy) ? 3 : 0;
    case "banker": return L.hob.fin ? (star(g) ? 2.5 : 4.5) : g.over && g.over.reason === "injury" && a < 30 ? 5 : g.flags.ncaa && best > 30 ? 2.2 : 0;
    case "travel": return had("jet") || had("yacht") ? 3.5 : 0;
    case "captain": return L.tm.t.length ? 4.2 : 0;
    case "mic": return L.hob.mic ? 4.8 : g.pop >= 50 && best <= 50 ? 2.4 : g.flags.ncaa && best <= 100 ? 2.2 : 0;
    case "dcoach": return TC.mainRole(g) === "double" && g.dbest && g.dbest <= 100 ? 4.5 : 0;
    case "director": return best <= 30 && (g.wins || []).some(function(w){ return !w.d && w.c === g.country && /^(SLAM|T1000|T500|T250)$/.test(w.lv); }) ? 3 : 0;
    case "brand": return g.flags.megaSum ? 3.4 : 0;
    case "band": return L.hob.guitar ? (star(g) ? 1.8 : 4) : 0;
    case "inn": return owns(g, "villa") || (c && c.st === 3 && !c.pal && g.money > 1500000) ? 2.6 : 0;
    case "golf": return L.hob.golf ? (star(g) ? 2.2 : 3.6) : 0;
    case "book": return L.hob.diary ? (star(g) ? 2.5 : 4) : 0;
    case "club": return best > 80 ? 2.2 : star(g) ? 0 : 0.3;
  }
  return 0;
}
function rcPick(g, L){
  var me = H.ageOf(g), by = {}, h = g.h2h || {};
  g.npc.forEach(function(n){ var a = H.npcAge(g, n); if(a >= 18 && a < me && n.ra - a > 0.5) by[n.n] = me - a; });
  var d = L.du.n, x = R(g); if(d && by[d] >= 10) return { n: d };
  if(d && by[d] && x < 0.2) return { n: d, w: g.champs && g.champs[d] && g.champs[d].s ? "again" : "first" };
  var k = Object.keys(h).filter(function(z){ return by[z] >= 10 && h[z].w + h[z].l >= 5; }).sort(function(a, b){ return h[b].w + h[b].l - h[a].w - h[a].l || (a < b ? -1 : 1); })[0];
  return k ? { n: k } : null;
}
function pcPick(g, L){
  var me = H.ageOf(g), h = g.h2h || {}, x = R(g);
  if(x < 0.12){
    var O = (D.LEGENDS[og(g)] || []).filter(function(z){ var a = g.year - z.by; return z.n && a >= 18 && a <= Math.min(28, me - 10); }), o = O.length ? H.pick(g, O) : null, nm = o ? o.n : H.nameFor(g, H.randCountry(g), og(g));
    return { n: nm, e: o ? o.nEn || o.n : nm, a: o ? g.year - o.by : H.RI(g, 19, Math.max(19, Math.min(26, Math.floor(me) - 10))), o: 1, w: "cross" };
  }
  var rk = rankNow(g), P = g.npc.filter(function(n){ var a = H.npcAge(g, n); return a >= 18 && a <= 28 && a <= me - 10 && rk[n.n] <= 100 && n.n !== L.du.n; }); if(!P.length) return null;
  var Q = P.filter(function(n){ var r = h[n.n]; return r && r.w + r.l >= 2; }), n = H.pick(g, Q.length ? Q : P), r = h[n.n], t = r ? r.w + r.l : 0;
  return { n: n.n, a: Math.floor(H.npcAge(g, n)), k: rk[n.n], w: t >= 2 ? "met" : star(g) ? "poster" : "exp", t: t };
}
function rcName(g){ var E = g.lf.end; return E && E.rc || g.lf.du.n || ""; }
function finish(g){ return own(g, function(L){
  L.rcp = L.du.s >= 3 ? rcPick(g, L) : null; L.pcp = Math.min(g.best || 9999, (g.dbest || 9999) * 1.5) <= 100 ? pcPick(g, L) : null;
  var A = IDK.map(function(k){ var w = idCan(g, L, k); return [k, w ? Math.pow(R(g), 1 / Math.pow(w, 1.3)) : 0]; }).filter(function(x){ return x[1] > 0; }).sort(function(a, b){ return b[1] - a[1]; }), K = A.map(function(x){ return x[0]; });
  if(star(g) && K.indexOf("vc") >= 0) K = K.filter(function(k){ return k !== "banker"; });
  if(!K.length) K = [star(g) ? "mic" : "club"];
  var one = ["rcoach", "pcoach", "ucoach", "coach", "dcoach"], first = K.filter(function(k){ return one.indexOf(k) >= 0; })[0]; K = K.filter(function(k){ return one.indexOf(k) < 0 || k === first; });
  if(K[0] !== "club") K = K.filter(function(k){ return k !== "club"; });
  L.end = { id: K[0], sd: K.slice(1, 3), rc: L.rcp ? L.rcp.n : "", p: K[0] === "rcoach" ? L.rcp.n : H.nameFor(g, H.randCountry(g), g.gender), r: H.RI(g, 4, 38), h: H.RI(g, 0, S.HOME.length - 1), m: Math.round(g.money) };
  var lc = cur(g), la = H.ageOf(g); if(lc && lc.st === 3 && !lc.pal && !lc.late && !L.love.kid && la <= (isF(g) ? 39 : 46) && R(g) < 0.65) L.end.kb = { g: R(g) < 0.5 ? "f" : "m", i: H.RI(g, 0, S.LOVE_END.baby.length - 1) };
  return L.end;
}); }
life.retire = function(g){ own(g, function(L){
  var c = cur(g), v = L.love;
  if(c && c.live) log(g, say(c.pal ? pal(c).bye : S.BYE, c), "event");
  if(c && c.st === 1 && c.pr && v.on) ownL(g, function(){ marry(g, L, c, S.WED.late); });
  if(c && v.on && v.kid && H.absWeek(g) - v.kid.y > 150) log(g, say(S.KID[2], c, kidX(v.kid)), "event");
  if(L.fr && v.on && !S.BOND[L.fr.k]) log(g, say(S.FR.bye, L.fr), "event");
  if(L.du.s >= 2 && !L.du.out) log(g, fillD(S.DUEL.dMe, L.du), "event", true);
  techWeek(g, L, true);
  if(L.eq.length){ var q = eqVal(L), cash = L.eq.reduce(function(a, e){ return a + e.v; }, 0); log(g, q < cash * 0.05 ? Z("📉 当年换来的那些股份，如今一分不剩。你说：「就当交了学费。」", "📉 The shares you once took in place of cash are worth nothing now. \"Tuition,\" you say.") : Z("📈 当年没要的那 " + H.fmtMoney(cash) + " 现金换成了股份，退役时值 " + H.fmtMoney(q) + "。", "📈 The " + H.fmtMoney(cash) + " you once took in shares instead of cash is worth " + H.fmtMoney(q) + " when you retire."), "money", true); }
  finish(g);
}); };
function star(g){ return g.tt.SLAM >= 1 || (g.dslams || 0) >= 3 || (!!g.best && g.best <= 10); }
function finOf(g, k){ var L = g.lf; if(k === "vc") return (L.tc && L.tc.m) || eqVal(L) > eqIn(L) ? null : S.FIN.lost; return k !== "banker" ? null : star(g) ? S.FIN.star : (g.over ? g.over.age : H.ageOf(g)) < 30 ? S.FIN.young : null; }
function idName(g, k){ var F = finOf(g, k); if(F) return Z(F[1], F[2]); if(k === "rcoach" && rcName(g)) { var rn = rcName(g), rv = H.rivals(g).rival, same = rv && rv.n === rn; return cj(Z((same ? "宿敌 " : "老对手 ") + rn + " 的教练", "Coach of your " + (same ? "" : "old ") + "rival " + rn)); } if(k === "pcoach" && g.lf.pcp) return cj(Z(g.lf.pcp.n + " 的教练", "Coach of " + life.poNm(g.lf.pcp))); var o = S.ID[k], s = Z(o[1], o[2]); return k === "captain" && region(g) ? Z("地区代表队队长", "Regional team captain") : s; }
function why(g, L, k){
  var y = L.tm.t.length ? L.tm.t[0].y : 0;
  var pw = k === "pcoach" ? L.pcp : k === "rcoach" ? L.rcp : null; if(pw && pw.w) return cj(t2(S.WHYC[pw.w]).replace("{p}", life.poNm(pw)).replace("{t}", pw.t));
  return { ucoach: g.flags.degree ? Z("因为你是从那里毕业的", "because that's where you graduated") : Z("因为你在那里打过 NCAA", "because you played NCAA tennis there"), academy: Z("因为你创办了网球学院", "because you founded an academy"), coach: Z("因为你建过自己的训练中心", "because you built your own training center"), rcoach: Z("因为你和 " + rcName(g) + " 交手过那么多次", "because of all those matches with " + rcName(g)), museum: Z("因为你有自己的网球博物馆", "because you built a tennis museum"), giver: Z("因为你的慈善基金", "because of your foundation"), owner: Z("因为你买下了赛事股份", "because you bought into a tournament"),
    vc: L.tc ? Z("因为你投过一家科技公司", "because you once backed a tech startup") : Z("因为你当年选了股份", "because you once chose shares over cash"), investor: Z("因为你存下了一笔不小的积蓄", "because you put a lot away"), banker: L.hob.fin ? Z("因为休赛期那门金融课", "because of that off-season finance course") : g.flags.ncaa ? Z("因为你读过大学", "because you went to college") : Z("因为伤病让你早早离开了赛场", "because injury ended your career early"), travel: Z("因为你的" + (owns(g, "jet") || L.sold.indexOf("jet") >= 0 ? "私人飞机" : "游艇"), "because of your " + (owns(g, "jet") || L.sold.indexOf("jet") >= 0 ? "private jet" : "yacht")),
    captain: Z("因为 " + y + " 年的团体赛冠军", "because of the " + y + " team title"), mic: L.hob.mic ? Z("因为你当过解说嘉宾", "because you tried guest commentary") : g.pop >= 50 ? Z("因为观众喜欢你", "because the fans like you") : Z("因为你读过大学，又懂球", "because you know the game and went to college"), dcoach: Z("因为你把职业生涯给了双打", "because you gave your career to doubles"), club: Z("因为你就是离不开球场", "because you couldn't stay away from the courts"),
    director: Z("因为你在家门口捧过杯", "because you won at home"), brand: Z("因为那份超级大合同", "because of that mega deal"), band: Z("因为休赛期学的吉他", "because of the off-season guitar lessons"), inn: owns(g, "villa") ? Z("因为海边那栋别墅", "because of the villa by the sea") : Z("因为有人愿意陪你一起开", "because someone wanted to run it with you"), golf: Z("因为休赛期学的高尔夫", "because of the off-season golf"), book: Z("因为那几本日记", "because of those diaries") }[k];
}
function loveEnd(g, L){
  var v = L.love, c = cur(g), E = S.LOVE_END, sp = Z("", " "); if(!v.on) return "";
  if(!c) return v.L.length ? t2(E.past) : "";
  var pet = v.pet === undefined ? "" : sp + say(E.pet[v.pet], c, { a: petNm(v) });
  if(c.pal) return say(c.st === 3 ? pal(c).end : ["你和 {s} 的故事还没讲到结尾。没有了赛历，你们有的是时间。", "Your story with {s} hasn't reached its ending yet. With no tour schedule, there's plenty of time."], c) + pet;
  if(c.st !== 3) return say(E.dating, c) + pet;
  var kb = v.kid || (L.end && L.end.kb), kid = kb ? sp + say(v.kid ? E.kid : E.baby[kb.i || 0], c, Object.assign(kidX(kb), { m: isF(g) ? Z("妈妈", "mom") : Z("爸爸", "dad"), M: isF(g) ? "Mom" : "Dad", d: Z(kb.g === "f" ? "女儿" : "儿子", kb.g === "f" ? "daughter" : "son") })) : "";
  return say(c.ch2 ? E.ch : E[c.late ? "low" : sty(c)], c) + kid + pet;
}
life.epilogue = function(g){
  var L = st(g), E = L.end || finish(g), o = S.ID[E.id], x = { p: E.p,  r: E.r, d: H.fmtMoney(L.donT), q: H.fmtMoney(eqVal(L)) };
  var f = function(s){ return TC.rt(g, s.replace(/\{(\w)\}/g, function(z, k){ return x[k] === undefined ? z : x[k]; })); }, d = L.du, dc = d.s >= 2 ? count(g, d) : null;
  var F = finOf(g, E.id);
  return { k: E.id, e: F ? F[0] : o[0], nm: idName(g, E.id), why: why(g, L, E.id), t: E.id === "pcoach" && L.pcp ? cj(t2(S.PCOACH[L.pcp.o ? 1 : 0]).replace(/\{(\w)\}/g, function(z, k){ return k === "p" ? life.poNm(L.pcp) : L.pcp[k]; })) : f(F ? Z(F[3], F[4]) : Z(o[5], o[6])), side: E.sd.map(function(k){ var F2 = finOf(g, k); return { k: k, e: F2 ? F2[0] : S.ID[k][0], nm: idName(g, k), t: f(F2 ? Z(F2[5], F2[6]) : k === "pcoach" ? cj(t2(S.SIDE[k]).replace("{p}", life.poNm(L.pcp))) : k === "rcoach" ? t2(S.SIDE[k]).replace("{p}", rcName(g)) : t2(S.SIDE[k])) }; }),
    home: (L.love.on && cur(g) && (L.love.kid || E.kb) ? say(L.love.kid ? S.HOME_KID2 : S.HOME_KID, cur(g), kidX(L.love.kid || E.kb)) : t2(S.HOME[E.h] || S.HOME[0])) + (L.fr && L.love.on ? Z("", " ") + (S.BOND[L.fr.k] ? bondEnd(g, L.fr) : say(S.FR.end, L.fr)) : ""), love: loveEnd(g, L), duel: dc ? fillD(S.DUEL.end, d, dc) : "", trait: H.traitOf && S.TRAIT[H.traitOf(g)] ? t2(S.TRAIT[H.traitOf(g)]) + (Math.abs(H.luckOf(g)) > 0.75 ? Z("", " ") + t2(S.TRAIT[H.luckOf(g) > 0 ? "lucky" : "unlucky"]) : "") : "" };
};
life.idList = function(){ return IDK.map(function(k){ var o = S.ID[k]; return { k: k, e: o[0], nm: Z(o[1], o[2]), d: k === "rcoach" ? Z("？？？", "???") : Z(o[3], o[4]), hid: k === "rcoach" }; }); };

life.invest = function(g){
  var L = st(g), out = L.eq.map(function(e){ var q = e.v * e.m, x = Math.round(e.m * 10) / 10; return { k: "eq", m: e.m, t: e.y + " · " + (function(c){ return e.nw ? Z("新兴" + c.zh + "股份", "Shares in a new " + c.en) : Z(c.zh + "股份", "Shares in a " + c.en); })(TC.CATS[e.c] || TC.CATS.sport) + Z("：", ": ") + H.fmtMoney(e.v) + " → " + (q ? H.fmtMoney(q) + Z("（" + x + " 倍）", " (" + x + "x)") : Z("归零", "zero")) }; });
  if(L.tc && L.tc.d){ var c = luxOf("tech").cost; out.push({ k: "tech", m: L.tc.m, t: L.tc.d + " · " + Z("科技公司：", "Tech startup: ") + H.fmtMoney(c) + " → " + (L.tc.m ? H.fmtMoney(c * L.tc.m) + Z("（" + L.tc.m + " 倍）", " (" + L.tc.m + "x)") : Z("归零", "zero")) }); }
  return out;
};
function cityBest(g){ var m = {}, b = null; (g.wins || []).forEach(function(w){ if(w.d || !/^(SLAM|T1000|T500|T250|FINALS)$/.test(w.lv)) return; m[w.n] = (m[w.n] || 0) + 1; if(!b || m[w.n] > m[b]) b = w.n; }); return b ? { n: b, k: m[b] } : null; }
life.cityBest = cityBest;
life.sum = function(g){
  var L = st(g);
  return { mx: { w: L.mx.w.slice(), m: L.mx.m.slice(), b: L.mx.b.slice(), W: L.mx.W, l: L.mx.l }, tm: { t: L.tm.t.slice(), w: L.tm.w, l: L.tm.l, n: L.tm.n }, ex: { c: L.ex.c.slice(), s: L.ex.s.slice() }, aw: L.aw.slice(), inv: life.invest(g), don: L.donT, after: g.over ? life.epilogue(g) : null, digest: life.digest(g) };
};
life.ach = function(g){
  var L = st(g), got = {}, s = {}, fin = g.rec ? g.rec.s.fin.reduce(function(a, x){ return a + x[1]; }, 0) : 0, cb = cityBest(g), kinds = {};
  g.slams.forEach(function(x){ s[x.slam] = 1; }); L.aw.forEach(function(a){ kinds[a.k] = 1; });
  if(g.tt.SLAM && g.dslams && L.mx.w.length) got.triple = 1;
  if(L.tm.t.length) got.teamCup = 1;
  if(g.tt.OLY && (g.dmedals || []).some(function(m){ return m.m === "金牌"; }) && L.tm.t.some(function(t){ return t.k === "x"; }) && L.tm.t.some(function(t){ return t.k !== "x"; })) got.hero = 1;
  if((s[0] || s[3]) && s[1] && s[2]) got.allSurf = 1;
  if(cb && cb.k >= 5) got.city5 = 1;
  if(g.flags.horse) got.horse = 1;
  if((g.wins || []).some(function(w){ return w.lv === "SLAM" && !w.d && w.a >= 35; })) got.ageless = 1;
  if(L.n1 && L.n1.s === 0) got.crownless = 1;
  if(fin >= 3) got.threeRU = 1;
  if(L.riser) got.scout = 1;
  if(L.cp) got.couple = 1;
  if(Object.keys(kinds).length >= 3) got.gala = 1;
  if(L.coMax >= 10) got.decade = 1;
  return got;
};
life.digest = function(g, feats){
  var L = st(g), d = TC.mainRole(g) === "double", tt = g.tt, out = [], ra = Math.floor(g.over ? g.over.age : H.ageOf(g)), n = tt.SLAM + tt.FINALS + tt.T1000 + tt.T500 + tt.T250, sl = d ? g.dslams || 0 : tt.SLAM, best = d ? g.dbest : g.best, DZ = d ? "双打" : "", DE = d ? "doubles " : "", pl = function(k, w){ return k + " " + w + (k > 1 ? "s" : ""); };
  if(sl) out.push(Z("一生拿下 " + sl + " 座" + DZ + "大满贯" + (!d && g.st.wk1 ? "，当了 " + g.st.wk1 + " 周世界第一" : !d && best ? "，最高世界第 " + best : "") + (!d && tt.OLY ? "，还有一枚奥运金牌" : "") + "。", pl(sl, DE + "Slam") + (!d && g.st.wk1 ? ", " + pl(g.st.wk1, "week") + " at No. 1" : !d && best ? ", career-high No. " + best : "") + (!d && tt.OLY ? " and an Olympic gold" : "") + "."));
  else if(best && best <= 100) out.push(Z("最高打到" + DZ + "世界第 " + best + (d ? (g.dtt ? "，拿过 " + g.dtt + " 个双打冠军" : "") : n ? "，拿过 " + n + " 个巡回赛冠军" : "") + "。", "Reached " + DE + "world No. " + best + (d ? (g.dtt ? " and won " + pl(g.dtt, "doubles title") : "") : n ? " and won " + pl(n, "tour title") : "") + "."));
  else out.push(best ? Z("从 12 岁打到 " + ra + " 岁，最高" + DZ + "世界第 " + best + "。", "Played from 12 to " + ra + ", with a career-high " + DE + "ranking of No. " + best + ".") : Z("从 12 岁打到 " + ra + " 岁，没有拿到过世界排名，但一直在打。", "Played from 12 to " + ra + " without ever getting a ranking, and never stopped playing."));
  var fin = g.rec ? g.rec.s.fin.reduce(function(a, x){ return a + x[1]; }, 0) : 0, cr = Object.keys(g.flags).filter(function(k){ return /^crisis\d/.test(k); })[0], h = L.hard;
  if(feats && feats.length >= 2) return out.concat(feats.slice(0, 3));
  if(feats && feats.length) out.push(feats[0]);
  if(h && h.w >= 20) out.push(Z("最难的是 " + h.a + " 岁那年，" + h.p + "受伤，停了 " + Math.round(h.w / 4.3) + " 个月。", "The hardest part came at " + h.a + ": " + Math.round(h.w / 4.3) + " months out with " + (/^[aeiou]/.test(H.partNm(h.p)) ? "an " : "a ") + H.partNm(h.p) + " injury."));
  else if(!d && fin >= 2) out.push(Z("最难忘的是大满贯决赛输了 " + fin + " 次。", "The toughest memory: losing " + fin + " Slam finals."));
  else if(cr) out.push(Z("最难的是 " + cr.slice(6) + " 年，账上一分钱都不剩，还是坐上了去比赛的飞机。", "The hardest year was " + cr.slice(6) + ": nothing left in the bank, and you still got on the plane to the next event."));
  else if(g.flags.mortgage) out.push(Z("最难的那年，爸妈抵押了房子供你打球。", "In the hardest year, your parents mortgaged their house so you could keep playing."));
  if(feats && feats.length) return out;
  var cb = cityBest(g), rv = H.rivals(g).rival, bl = g.flags.beatLegend;
  if(cb && cb.k >= 5) out.push(Z("最特别的是" + (g.alias && D.SLAM_ZH.indexOf(cb.n) >= 0 ? D.slamName(D.SLAM_ZH.indexOf(cb.n), true) : cb.n) + "，你在那里赢了 " + cb.k + " 次。", "The place that was yours: " + (D.cityName(cb.n)) + ", " + cb.k + " titles."));
  else if(g.flags.horse) out.push(Z("最特别的是 " + g.flags.horse.y + " 年" + g.flags.horse.n + "：从资格赛一路打进 16 强，还赢了种子 " + g.flags.horse.o + "。", "The run nobody saw coming: " + g.flags.horse.y + " " + g.flags.horse.n + ", from qualifying to the last 16, beating seeded " + g.flags.horse.o + " on the way."));
  else if((g.st.maxStreak || 0) >= 20) out.push(Z("最长连胜 " + g.st.maxStreak + " 场。", "The longest win streak: " + g.st.maxStreak + " matches."));
  else if(L.mx.w.length) out.push(Z("单打双打之外，还拿过 " + L.mx.w.length + " 个混双大满贯。", "There " + (L.mx.w.length > 1 ? "were " + L.mx.w.length + " mixed doubles Slams" : "was a mixed doubles Slam") + " too."));
  else if(L.tm.t.length) out.push(TC.rt(g, Z("最特别的是 " + L.tm.t[0].y + " 年，和国家队一起捧起团体赛奖杯。", "The special one: lifting the team trophy with the national team in " + L.tm.t[0].y + ".")));
  else if(bl) out.push(Z("最特别的一场，是 " + bl.y + " 年赢了 " + bl.n + "。", "The match to remember: beating " + bl.n + " in " + bl.y + "."));
  else if(rv && rv.t >= 12) out.push(Z("和 " + rv.n + " 打了 " + rv.t + " 场，谁也没服过谁。", rv.t + " matches against " + rv.n + ", and neither of you ever gave in."));
  else if(ra >= 38) out.push(Z("最特别的是，" + ra + " 岁还在赛场上。", "The special part: still out there at " + ra + "."));
  else if(g.st.w >= 100) out.push(Z("一共赢了 " + g.st.w + " 场球。", g.st.w + " matches won in all."));
  return out;
};
})();
