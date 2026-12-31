(function(){
var TC = window.TC = window.TC || {};
var D = TC.DATA;
var Z = TC.Z || function(zh){ return zh; };
function isEn(){ return TC.lang === "en"; }
function slamNm(g, i){ return D.slamName ? D.slamName(i, g.alias) : (g.alias ? D.SLAM_ALIAS : D.SLAM_ZH)[i]; }
function surfNm(s){ return D.surfName ? D.surfName(s) : D.SURF_ZH[s]; }
function cityNm(n){ return D.cityName ? D.cityName(n) : n; }
function cNm(code){ var c = countryOf(code); return c ? TC.nm(c) : code; }
function famNm(i){ return TC.nm(D.FAMILY[i]); }
function evN(ev){ if(!isEn()) return ev.n; return ev.nEn || cityNm(ev.n); }

function R(g){
  g.rs = (g.rs + 0x6D2B79F5) | 0;
  var t = g.rs;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function RN(g){ var u = R(g) || 1e-9, v = R(g); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function RI(g, a, b){ return a + Math.floor(R(g) * (b - a + 1)); }
function pick(g, arr){ return arr[Math.floor(R(g) * arr.length)]; }
function wpick(g, arr, wf){
  var tot = 0, i; for(i = 0; i < arr.length; i++) tot += wf(arr[i]);
  var x = R(g) * tot;
  for(i = 0; i < arr.length; i++){ x -= wf(arr[i]); if(x <= 0) return arr[i]; }
  return arr[arr.length - 1];
}
function clamp(x, a, b){ return x < a ? a : x > b ? b : x; }
function hashSeed(s){
  s = String(s); var h = 2166136261;
  for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h | 0;
}
function randomSeedCode(){
  var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
  for(var i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}

function curve(tab, r){
  if(r <= tab[0][0]) return tab[0][1];
  for(var i = 1; i < tab.length; i++){
    if(r <= tab[i][0]){
      var x0 = Math.log(tab[i-1][0]), x1 = Math.log(tab[i][0]);
      var t = (Math.log(r) - x0) / (x1 - x0);
      return tab[i-1][1] + (tab[i][1] - tab[i-1][1]) * t;
    }
  }
  return tab[tab.length - 1][1];
}
function curveLog(tab, r){
  if(r <= tab[0][0]) return tab[0][1];
  for(var i = 1; i < tab.length; i++){
    if(r <= tab[i][0]){
      var x0 = Math.log(tab[i-1][0]), x1 = Math.log(tab[i][0]);
      var t = (Math.log(r) - x0) / (x1 - x0);
      return Math.exp(Math.log(tab[i-1][1]) + (Math.log(tab[i][1]) - Math.log(tab[i-1][1])) * t);
    }
  }
  return tab[tab.length - 1][1];
}
function rankFromPts(tab, pts){
  if(!(pts > 0)) return null;
  if(pts >= tab[0][1]) return 1;
  var last = tab[tab.length - 1];
  if(pts <= last[1]) return last[0];
  var lo = 1, hi = last[0];
  for(var i = 0; i < 40; i++){
    var mid = Math.sqrt(lo * hi);
    if(curveLog(tab, mid) > pts) lo = mid; else hi = mid;
  }
  return Math.max(1, Math.round(hi));
}
function phi(x){ return 1 / (1 + Math.exp(-1.702 * x)); }

var KEYS = ["srv","fh","bh","net","vari","body","mnt"];
var K1 = 0.0026, K2 = 0.002, K3 = 0.0025;
var SURF = {
  hard:   { b:0.640, k1:1.00, k2:1.00 },
  clay:   { b:0.600, k1:0.75, k2:1.20 },
  grass:  { b:0.685, k1:1.30, k2:0.85 },
  indoor: { b:0.660, k1:1.15, k2:0.95 }
};
function offOf(a){ return 0.6*a.srv + 0.1*a.fh + 0.05*a.bh + 0.13*a.net + 0.12*a.vari; }
function defOf(a){ return 0.3*a.fh + 0.3*a.bh + 0.25*a.body + 0.15*a.vari; }
function rallyOf(a){ return 0.3*a.fh + 0.22*a.bh + 0.23*a.body + 0.15*a.mnt + 0.1*a.net; }
function dOffOf(a){ return 0.45*a.srv + 0.3*a.net + 0.1*a.vari + 0.15*a.fh; }
function dDefOf(a){ return 0.25*a.fh + 0.25*a.bh + 0.25*a.net + 0.25*a.vari; }
function dRallyOf(a){ return 0.4*a.net + 0.15*a.fh + 0.1*a.bh + 0.15*a.mnt + 0.2*a.vari; }

var OVR_W = (function(){
  var w = {}, sum = 0;
  KEYS.forEach(function(k){
    var unit = { srv:0, fh:0, bh:0, net:0, vari:0, body:0, mnt:0 }; unit[k] = 1;
    w[k] = K1 * (offOf(unit) + defOf(unit)) + 2 * K2 * rallyOf(unit);
    sum += w[k];
  });
  KEYS.forEach(function(k){ w[k] /= sum; });
  return w;
})();
function ovrOf(a){ var s = 0; KEYS.forEach(function(k){ s += OVR_W[k] * a[k]; }); return s; }
function dblOf(a){ return 0.3*a.net + 0.25*a.srv + 0.15*(a.fh + a.bh)/2 + 0.15*a.mnt + 0.15*a.vari; }

function sideOf(a, dbl){
  return {
    off: dbl ? dOffOf(a) : offOf(a), def: dbl ? dDefOf(a) : defOf(a), rally: dbl ? dRallyOf(a) : rallyOf(a),
    mnt: a.mnt, body: a.body, lefty: !!a.lefty,
    vsL: a.bh1 ? 3.2 : a.bh - ovrOf(a) >= 2.5 ? 0 : 1.5   // 对左手的吃亏程度：单反最怕，反手是强项的双反不怕
  };
}
function pServe(A, B, sf, women, pressure, late){
  var p = sf.b - (women ? 0.06 : 0)
    + K1 * sf.k1 * (A.off - B.def + (A.lefty && !B.lefty ? B.vsL : 0))
    + K2 * sf.k2 * (A.rally - B.rally);
  if(pressure) p += K3 * (A.mnt - B.mnt);
  if(late) p += late * (A.body - B.body);
  return clamp(p, 0.3, 0.9);
}
function holdP(p){
  var q = 1 - p;
  return Math.pow(p,4) * (1 + 4*q + 10*q*q) + 20 * Math.pow(p*q, 3) * (p*p) / (1 - 2*p*q);
}
function tiebreak(g, A, B, sf, women, aServes, to){
  var a = 0, b = 0, n = 0, late = 0;
  while(true){
    var srvA = ((Math.floor((n + 1) / 2)) % 2 === 0) ? aServes : !aServes;
    var p = srvA ? pServe(A, B, sf, women, true, late) : pServe(B, A, sf, women, true, late);
    var won = R(g) < p;
    if(srvA === won) a++; else b++;
    n++;
    if((a >= to || b >= to) && Math.abs(a - b) >= 2) return { a:a, b:b };
  }
}
function simMatch(g, A, B, surf, bestOf, women, dbl){
  var sf = SURF[surf] || SURF.hard;
  var sa = 0, sb = 0, sets = [], aServes = R(g) < 0.5, need = Math.ceil(bestOf / 2);
  while(sa < need && sb < need){
    var idx = sets.length, decider = (sa === need - 1 && sb === need - 1);
    var late = idx >= 3 ? 0.0025 : idx >= 2 ? 0.0015 : 0;
    if(dbl && decider){
      var mt = tiebreak(g, A, B, sf, women, aServes, 10);
      sets.push([mt.a > mt.b ? 1 : 0, mt.a > mt.b ? 0 : 1, mt.a, mt.b, true]);
      if(mt.a > mt.b) sa++; else sb++;
      break;
    }
    var ga = 0, gb = 0, tb = null;
    while(true){
      if(ga === 6 && gb === 6){
        tb = tiebreak(g, A, B, sf, women, aServes, 7);
        if(tb.a > tb.b) ga++; else gb++;
        aServes = !aServes;
        break;
      }
      var pressure = decider || (ga >= 4 && gb >= 4);
      var p = aServes ? pServe(A, B, sf, women, pressure, late) : pServe(B, A, sf, women, pressure, late);
      var held = R(g) < holdP(p);
      if(aServes === held) ga++; else gb++;
      aServes = !aServes;
      if((ga >= 6 || gb >= 6) && Math.abs(ga - gb) >= 2) break;
    }
    sets.push([ga, gb, tb ? tb.a : null, tb ? tb.b : null]);
    if(ga > gb) sa++; else sb++;
  }
  var str = sets.map(function(s){
    if(s[4]) return "[" + s[2] + "-" + s[3] + "]";
    var t = s[0] + "-" + s[1];
    if(s[2] !== null) t += "(" + Math.min(s[2], s[3]) + ")";
    return t;
  }).join(" ");
  return { win: sa > sb, str: str };
}
function oneHanded(g, st){ return st !== undefined && (st * 37) % 100 < (g.gender === "f" ? 5 : g.year < 1990 ? 45 : g.year < 2010 ? 25 : 12); }
function oppStyle(g, st){
  var a = {}; KEYS.forEach(function(k, i){ a[k] = 80 + ((((st * (i + 7) * 2654435761) >>> 0) % 1000) / 1000 * 2 - 1) * 7; });
  return styleFrom(a, oneHanded(g, st));
}
function styleEdge(me, op){
  var B = D.STYLE_BEATS;
  return (B[me] || []).indexOf(op) >= 0 ? 1 : (B[op] || []).indexOf(me) >= 0 ? -1 : 0;
}
function oppAttrs(g, ovr, styleSeed){
  var a = {}, st = styleSeed;
  KEYS.forEach(function(k, i){
    var x = st !== undefined ? (((st * (i + 7) * 2654435761) >>> 0) % 1000) / 1000 * 2 - 1 : (R(g) * 2 - 1);
    a[k] = ovr + x * 7;
  });
  var shift = ovr - ovrOf(a);
  KEYS.forEach(function(k){ a[k] = clamp(a[k] + shift, 20, 99); });
  a.lefty = st !== undefined ? (st % 9 === 0) : R(g) < 0.12;
  a.bh1 = oneHanded(g, st);
  return a;
}
function winApprox(d, bo){ return 1 / (1 + Math.exp(-d / (bo === 5 ? 2.1 : 2.6))); }

function countryOf(code){ for(var i = 0; i < D.COUNTRIES.length; i++) if(D.COUNTRIES[i].c === code) return D.COUNTRIES[i]; return null; }
function nameGrp(code){ var c = countryOf(code); return D.NAMES[D.NAME_GROUP[code] || (c && c.grp) || "en"] || D.NAMES.en; }
function nameParts(grp, gender){ return { f: gender === "f" ? grp.f : grp.m, l: Array.isArray(grp.l) ? grp.l : (gender === "f" ? grp.l.f : grp.l.m) }; }
function nameAt(grp, gender, fi, li){
  var P = nameParts(grp, gender), first = P.f[fi], last = P.l[li], o = { n: grp.cjk ? last + first : first + " " + last, r: null };
  if(grp.cjk && grp.lR){ var rf = (gender === "f" ? grp.fR : grp.mR)[fi], rl = grp.lR[li]; if(rf && rl) o.r = grp === D.NAMES.ja ? rf + " " + rl : rl + " " + rf; }
  return o;
}
function showName(g, o){ return isEn() && o.r ? romanOf(g, o.n, o.r) : o.n; }
function genName(g, code, gender){
  var grp = nameGrp(code), P = nameParts(grp, gender), z = grp.n0, nf = z ? (gender === "f" ? z.f : z.m) : P.f.length, nl = z ? z.l : P.l.length;
  var fi = Math.floor(R(g) * nf), li = Math.floor(R(g) * nl);
  var o = nameAt(grp, gender, fi, li);
  for(var t = 0; t < nf && nameBanned(o); t++){ fi = (fi + 1) % nf; o = nameAt(grp, gender, fi, li); }
  return showName(g, o);
}
function romanOf(g, zh, ro){
  var m = g.rmap || (g.rmap = {});
  if(m[zh]) return m[zh];
  if(!g._rrev){ g._rrev = {}; for(var k in m) g._rrev[m[k]] = k; }
  var out = ro, sfx = [" Jr.", " II", " III", " IV"], i = 0;
  while(g._rrev[out]){ out = i < sfx.length ? ro + sfx[i] : ro + " " + (i + 2); i++; }
  m[zh] = out; g._rrev[out] = zh;
  return out;
}
function randPlayerCountry(gender, rnd){
  var f = gender === "f", list = D.COUNTRIES, tot = 0, i;
  var boost = !(typeof window !== "undefined" && window.TC_NO_CHN_BOOST);
  var w = list.map(function(c){ var x = (f ? c.wF : c.wM) || 0; if(boost && c.c === "CHN") x *= f ? 0.92 : 1.75; return x; });
  for(i = 0; i < w.length; i++) tot += w[i];
  var x = rnd() * tot;
  for(i = 0; i < w.length; i++){ x -= w[i]; if(x <= 0) return list[i].c; }
  return "CHN";
}
TC.randPlayerCountry = randPlayerCountry;
function randCountry(g){ var f = g.gender === "f"; return wpick(g, D.COUNTRIES, function(c){ return f ? c.wF : c.wM; }).c; }
function calOf(g){ return g.gender === "f" ? D.CAL_W : D.CAL_M; }
function countryStrength(g, code){ var c = countryOf(code); return c ? (g.gender === "f" ? c.sF : c.sM) || 0 : 0; }

var POOL = 1600;
function nameBanned(o){
  if(!D._ban){ D._ban = {}; for(var i = 0; i < D.NAME_BAN.length; i += 11) D._ban[D.NAME_BAN.substr(i, 11)] = 1; }
  return !!(D._ban[D.nameKey(o.n)] || (o.r && D._ban[D.nameKey(o.r)]));
}
function nameUsed(g, o){ var u = g.usedNames; return !!(u[o.n] || (o.r && u[o.r]) || o.n === g.name || o.r === g.name || nameBanned(o)); }
function fixNames(g){
  var seen = {}, left = [], order = (g.cohort || []).concat(g.order || []), done = {}, n = 0;
  for(var i = 0; i < g.npc.length; i++) order.push(i);
  seen[g.name] = 1;
  order.forEach(function(i){ if(done[i] || !g.npc[i]) return; done[i] = 1; var p = g.npc[i]; if(seen[p.n] || nameBanned({ n: p.n })) left.push(p); else seen[p.n] = 1; });
  g.usedNames = g.usedNames || {}; Object.keys(seen).forEach(function(k){ g.usedNames[k] = 1; });
  left.forEach(function(p){
    var old = p.n; p.n = uniqueName(g, p.c); if(p.past) p.past = false; n++;
    if(nameBanned({ n: old }) || old === g.name) ["h2h", "champs"].forEach(function(k){ if(g[k] && g[k][old]){ g[k][p.n] = g[k][old]; delete g[k][old]; } });
  });
  return n;
}
function uniqueName(g, c){
  var u = g.usedNames = g.usedNames || {}, grp = nameGrp(c), P = nameParts(grp, g.gender), nf = P.f.length, nl = P.l.length, tot = nf * nl;
  var fi = Math.floor(R(g) * nf), li = Math.floor(R(g) * nl), k = fi * nl + li, step = nl + 1, o;
  while(gcd(step, tot) !== 1) step++;
  for(var i = 0; i < tot; i++){ o = nameAt(grp, g.gender, Math.floor(k / nl), k % nl); if(!nameUsed(g, o)) break; k = (k + step) % tot; }
  if(i === tot) for(var j = 0; j < 26 && nameUsed(g, o); j++){ var mid = " " + String.fromCharCode(65 + (fi + j) % 26) + ". "; o = nameAt(grp, g.gender, fi, li); o = grp.cjk ? { n: o.n + (j + 2), r: o.r ? o.r + mid.slice(0, 3) : null } : { n: P.f[fi] + mid + P.l[li], r: null }; }
  u[o.n] = 1; if(o.r) u[o.r] = 1; g._nm = o.n;
  return showName(g, o);
}
function gcd(a, b){ return b ? gcd(b, a % b) : a; }
function newNpc(g, by){
  var c = randCountry(g);
  return { n: uniqueName(g, c), c: c, by: by, pk: RN(g) + countryStrength(g, c), pa: clamp(24.5 + 2.2 * RN(g), 21, 30),
           ra: clamp(33.5 + 3 * RN(g), 26, 40), st: RI(g, 1, 999983), fm: 0, best: null };
}
function npcAge(g, n){ return g.year + g.wk / 52 - n.by - 0.5; }
function legendOvr(g, n){
  var age = npcAge(g, n);
  return n.lp - (age < n.pa ? 1.1 * Math.pow(n.pa - age, 1.15) : 0.12 * Math.pow(age - n.pa, 1.5));
}
function npcRaw(g, n){
  var age = npcAge(g, n);
  if(age < 17 || age > n.ra) return null;
  if(n.lg) return 3.0 + (legendOvr(g, n) - 93 - D.OPP_SHIFT) * 0.5 + n.fm * 0.3;
  var v = n.pk - 0.12 * Math.pow(Math.max(0, n.pa - age), 1.2);
  if(age > 30) v -= 0.15 * Math.pow(age - 30, 1.3);
  return v + n.fm;
}
function reorderPool(g){
  var act = [];
  for(var i = 0; i < g.npc.length; i++){
    var n = g.npc[i];
    if(!n.co && !n.lg && npcAge(g, n) > n.ra){ g.npc[i] = n = newNpc(g, g.year - RI(g, 17, 19)); }
    n.fm = n.fm * 0.8 + 0.4 * (R(g) - 0.5);
    var v = npcRaw(g, n);
    if(v !== null) act.push([i, v]);
  }
  act.sort(function(a, b){ return b[1] - a[1]; });
  g.order = act.map(function(x){ return x[0]; });
  g._rankOf = {}; g._nameIdx = {};
  for(var q = 0; q < g.order.length; q++) g._rankOf[g.order[q]] = q + 1;
  for(var z = 0; z < g.npc.length; z++) g._nameIdx[g.npc[z].n] = z;
  g.cohort.forEach(function(ci){
    var pos = g.order.indexOf(ci);
    var n = g.npc[ci];
    if(pos >= 0){ var r = pos + 1; if(!n.best || r < n.best) n.best = r; n.cur = r; }
    else n.cur = null;
  });
}
function dedupeLives(lives){
  var best = {}, out = [];
  (lives || []).forEach(function(p){ if(!p || !p.n) return; var k = p.n + "/" + p.g; if(!best[k] || (p.pk || 0) > (best[k].pk || 0)) best[k] = p; });
  (lives || []).forEach(function(p){ if(p && p.n && best[p.n + "/" + p.g] === p) out.push(p); });
  return out;
}
function addLegends(g, birthYear, pastLives){
  var list = (D.LEGENDS[g.gender] || []).slice(), F = D.FUTURE_LEGENDS;
  dedupeLives(pastLives).forEach(function(pl){ if(pl && pl.g === g.gender && pl.n && pl.by && pl.n !== g.name) list.push({ n: pl.n, c: pl.c, by: pl.by, pk: pl.pk, pa: pl.pa, ra: pl.ra, past: true }); });
  for(var y = F.from; y <= birthYear + 30; y += F.every){
    var top = { by: y + RI(g, 0, F.every - 1), pk: F.top[0] + R(g) * (F.top[1] - F.top[0]) };
    list.push(top);
    for(var k = 0; k < 2; k++) list.push({ by: y + RI(g, 0, F.every - 1), pk: F.elite[0] + R(g) * (F.elite[1] - F.elite[0]) });
  }
  var lo = birthYear + 12, hi = birthYear + 46;
  list.forEach(function(L){
    if(!L.n && L.by <= 2006) return;
    var c = L.c || randCountry(g), pa = L.pa || clamp(24 + 2 * RN(g), 20, 29), ra = L.ra || clamp(34 + 2.5 * RN(g), 28, 41);
    if(L.by + ra < lo || L.by + 17 > hi) return;
    g.npc.push({ past: !!L.past, n: L.n ? (isEn() && L.nEn && !L.past ? romanOf(g, L.n, L.nEn) : L.n) : uniqueName(g, c), c: c, by: L.by, lg: 1, lp: L.pk + D.OPP_SHIFT + ((g.gender === "f" ? D.LEG_ADJ_F : D.LEG_ADJ) || 0), pk: 3, pa: pa, ra: ra, st: RI(g, 1, 999983), fm: 0, best: null, real: !!L.n });
  });
}
function topRival(g){
  var r = g.rank === 1 ? 2 : 1, n = npcAtRank(g, r);
  if(!n) return null;
  return { n: n.n, rank: r, ovr: Math.min(99, n.lg ? legendOvr(g, n) : curve(D.OVR_BY_RANK, r)) };
}
function npcAtRank(g, r){
  var i = g.order[r - 1];
  return i === undefined ? null : g.npc[i];
}

function absWeek(g){ return g.year * 52 + g.wk; }
function ageOf(g){ return (absWeek(g) - g.birthAbs) / 52; }
function segOf(wk){ for(var i = 0; i < D.SEGMENTS.length; i++) if(wk >= D.SEGMENTS[i].from && wk <= D.SEGMENTS[i].to) return i; return D.SEGMENTS.length - 1; }
function surfOfWeek(g, wk){
  if(wk >= 5 && wk <= 7) return "indoor";
  if(wk <= 12) return "hard";
  if(wk <= 22) return "clay";
  if(wk <= 28) return R(g) < 0.35 ? "grass" : (R(g) < 0.6 ? "clay" : "hard");
  if(wk <= 41) return "hard";
  return "indoor";
}

function log(g, text, kind, extra){
  if(kind !== "msg") text = TC.rt(g, text);
  var e = { w: absWeek(g), a: Math.floor(ageOf(g)), y: g.year, t: text, k: kind || "info", s: 0 };
  if(extra) for(var k in extra) e[k] = extra[k];
  g.logId = (g.logId || 0) + 1; e.id = g.logId;
  g.log.push(e);
  g.newLogs.push(e);
  if(g.log.length > 520){
    var keep = [], drop = g.log.length - 480;
    for(var i = 0; i < g.log.length; i++){ if(i >= drop || g.log[i].s) keep.push(g.log[i]); }
    g.log = keep;
  }
  return e;
}
function fmtMoney(x){
  var s = x < 0 ? "-$" : "$"; x = Math.abs(Math.round(x));
  if(x >= 1e6) return s + (x / 1e6).toFixed(x >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + "M";
  return s + String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function lvZh(g, lv){
  if(D.lvName) return D.lvName(lv, g.gender === "f");
  if(g.gender === "f" && D.WLEVEL_ZH[lv]) return D.WLEVEL_ZH[lv];
  return TC.nm(D.LEVELS[lv]);
}
function evName(g, ev){
  if(ev.lv === "SLAM"){ return slamNm(g, ev.slam); }
  if(ev.lv === "JSLAM"){ return Z(slamNm(g, ev.slam) + "青少年组", slamNm(g, ev.slam) + " Juniors"); }
  if(ev.lv === "FINALS" || ev.lv === "OLY" || ev.lv === "NCAA" || ev.lv === "NAT") return evN(ev);
  if(ev.special) return evN(ev);
  return lvZh(g, ev.lv) + " " + evN(ev);
}

function newGame(setup){
  var seed = setup.seed || randomSeedCode();
  var g = { v: 1, seed: seed, rs: hashSeed(seed), newLogs: [], log: [] };
  g.gender = setup.gender === "f" ? "f" : "m";
  g.name = (setup.name || "").trim() || genName(g, setup.country || "CHN", g.gender);
  g.country = setup.country || "CHN";
  g.countryZh = setup.countryZh || ((countryOf(g.country) || {}).zh) || g.country;
  g.alias = !!setup.alias;
  var birthYear = setup.birthYear || new Date().getFullYear() - 12;
  var hand = setup.hand === "L" || setup.hand === "R" ? setup.hand : (R(g) < 0.12 ? "L" : "R");
  var bhType = setup.bh === "1" || setup.bh === "2" ? setup.bh : (R(g) < (g.gender === "f" ? 0.05 : 0.15) ? "1" : "2");
  var fam = setup.family >= 0 && setup.family <= 2 ? setup.family : wpick(g, [0,1,2], function(x){ return [0.45,0.4,0.15][x]; });
  var isM = g.gender === "m";
  var height = Math.round(clamp((isM ? 185 : 172) + (isM ? 6.5 : 6) * RN(g), isM ? 165 : 155, isM ? 208 : 192));

  var P = clamp((D.P_BASE || 83.0) + (g.gender === "f" ? (D.P_F || 0) : 0) + [1.2, 0, -0.8][fam] + 6.5 * RN(g), 66, 99);
  var pity = Math.max(0, Math.min(5, Number(setup.pity) || 0));
  if(pity >= 2) P = Math.max(P, Math.min(P + (pity >= 3 ? 4 : 2.5), 86.5));
  var curveType = wpick(g, ["early","normal","late"], function(x){ return x === "normal" ? 2 : 1; });
  var p = {
    hand: hand, bh: bhType, height: height, P: P, curve: curveType,
    talent: clamp(1 + 0.12 * RN(g), 0.75, 1.3),
    inj: clamp(1 + 0.3 * RN(g), 0.5, 1.9) + (height > (isM ? 196 : 183) ? 0.15 : 0),
    looks: clamp(5.5 + 1.8 * RN(g), 1, 10),
    style: pick(g, D.STYLES).k
  };
  p.life = clamp(38.6 + 2.4 * RN(g) - (p.inj - 1) * 1.2, 30, 45);
  var weapon = pick(g, KEYS), weak = pick(g, KEYS.filter(function(k){ return k !== weapon; }));
  p.weapon = weapon; p.weak = weak;
  var cap = {}, a = {};
  KEYS.forEach(function(k){
    var c = P + 4 * RN(g);
    if(k === weapon) c += 6 + (pity >= 3 ? 2 : 0);
    if(k === weak) c -= 7;
    if(k === "srv") c += (height - (isM ? 185 : 172)) * 0.35 + (hand === "L" ? 2 : 0);
    if(k === "body") c -= Math.max(0, height - (isM ? 193 : 180)) * 0.4;
    if(k === "vari" && bhType === "1") c += 4;
    if(k === "bh" && bhType === "1") c -= 1;
    cap[k] = clamp(c, 45, 99);
    a[k] = clamp(16 + 0.3 * cap[k] + 3 * RN(g) - (k === "mnt" ? 3 : 0), 20, 60);
  });
  p.cap = cap; p.a = a;
  var sb = D.SURF_BIAS[g.country] || { hard: 0.5 };
  p.surf = {}; ["hard","clay","grass","indoor"].forEach(function(s){ p.surf[s] = (sb[s] || 0) + (R(g) - 0.5) * 1.5 - 0.5; });
  p.sx = { hard: 0, clay: 0, grass: 0, indoor: 0 };
  g.p = p;
  g.fam = fam;
  g.money = D.FAMILY[fam].fund;
  g.pop = 0;
  g.spend = { coach: 1, fit: 0, physio: 0, base: 0, media: 0, elite: 0, equip: 0, psych: 0 };
  g.offPlan = "fit";
  g.focus = "bal"; g.train = []; g.dbl = !!setup.dbl; g.auto = !!setup.auto; g.route = "bal";
  g.birthYear = birthYear;
  var bw = RI(g, 0, 51);
  g.birthAbs = birthYear * 52 + bw;
  g.year = birthYear + 12; g.wk = bw;
  g.phase = "kid";
  g.res = []; g.jres = []; g.dres = [];
  g.rank = null; g.pts = 0; g.jrank = null; g.jpts = 0; g.drank = null; g.dpts = 0;
  g.best = null; g.bestAge = null; g.jbest = null; g.dbest = null;
  g.fatigue = 0; g.inj = null; g.wear = 0; g.layoff = 0; g.busy = 0; g.streak = 0;
  g.debtW = 0; g.sponsor = 0; g.fedM = 0;
  g.tt = { SLAM:0, FINALS:0, T1000:0, T500:0, T250:0, CH:0, ITF:0, JSLAM:0, J:0, NCAA:0, OLY:0, NAT:0 };
  g.slams = []; g.dtt = 0; g.dslams = 0; g.medals = [];
  g.st = { w:0, l:0, prize:0, earn:0, wk1:0, ym:0, yw:0, top10:0, seasons:0 };
  g.slamBest = [ -1, -1, -1, -1 ];
  g.map = []; g.msg = {}; g.flags = {}; g.queue = []; g.pend = null;
  g.college = null; g.decCool = 0; g.lastLoss = 0; g.coachYrs = 0;

  g.npc = []; g.usedNames = {};
  dedupeLives(setup.pastLives).forEach(function(p){ g.usedNames[p.n] = 1; });
  for(var i = 0; i < POOL; i++) g.npc.push(newNpc(g, g.year - RI(g, 17, 36)));
  addLegends(g, birthYear, setup.pastLives);
  g.cohort = [];
  for(var j = 0; j < 4; j++){
    var n = newNpc(g, birthYear);
    n.co = 1; n.pk = RN(g) + 0.6; n.ra = clamp(31 + 4 * RN(g), 22, 40);
    g.cohort.push(g.npc.length); g.npc.push(n);
  }
  reorderPool(g);

  var handZh = hand === "L" ? Z("左手持拍", "left-handed") : Z("右手持拍", "right-handed"), bhZh = bhType === "1" ? Z("单手反拍", "one-handed backhand") : Z("双手反拍", "two-handed backhand");
  var month = Math.floor(g.wk / 4.34) + 1;
  var ctyShow = ctyName(g);
  log(g, Z(g.year + "年" + month + "月，12 岁的你在" + g.countryZh + "开始网球专项训练。" + D.FAMILY[fam].zh + "，现在身高 " + heightNow(g) + " cm（医生估计成年后约 " + height + " cm），" + handZh + "，" + bhZh + "。",
    (D.monthName ? D.monthName(month - 1) : "Month " + month) + " " + g.year + ": at 12, you start serious tennis training in " + inCty(ctyShow) + ". " + famNm(fam) + ", " + htText(heightNow(g)) + " tall now (doctors expect about " + htText(height) + " as an adult), " + handZh + ", " + bhZh + "."), "start");
  if(fam === 0){
    var whyI = Math.floor(R(g) * 5);
    var why = [Z("爸妈在网球俱乐部打工，你从小在球场边捡球长大。", "Your parents work at a tennis club; you grew up picking up balls courtside."),
      Z("家里在网球场旁边开了间小餐馆，教练常来吃饭，看你挥拍挥得有模有样。", "Your family runs a little restaurant next to the courts. A coach who eats there noticed your swing."),
      Z("舅舅是球场管理员，下班后的空场地成了你的游乐场。", "Your uncle manages the courts; after closing time they became your playground."),
      Z("体校教练在公园里看到你对着墙打球，主动找上了门。", "A sports-school coach saw you hitting against a wall in the park and came knocking."),
      Z("妈妈在体育用品店上班，店里坏掉的球拍都归了你。", "Your mom works at a sports store; every broken racket ended up with you.")][whyI];
    log(g, "· " + why, "info");
  }
  log(g, Z("教练说你最突出的是「" + attrZh(weapon) + "」，最需要补的是「" + attrZh(weak) + "」。", "Coach says your best weapon is your " + attrIn(weapon) + "; the thing to fix is your " + attrIn(weak) + "."), "info");
  if(pity >= 2) log(g, Z("✨ 这一次，教练看你的眼神有点不一样。", "✨ This time, the coach looks at you a little differently."), "info");
  g.pity = pity;
  queue(g, "ask", { age: 12 });
  g.newLogs = [];
  return g;
}
function heightNow(g){
  var tab = D.HEIGHT_FRAC[g.gender === "f" ? "f" : "m"], age = ageOf(g), f = 1;
  if(age <= tab[0][0]) f = tab[0][1];
  else {
    f = tab[tab.length - 1][1];
    for(var i = 1; i < tab.length; i++){ if(age <= tab[i][0]){ var t = (age - tab[i-1][0]) / (tab[i][0] - tab[i-1][0]); f = tab[i-1][1] + (tab[i][1] - tab[i-1][1]) * t; break; } }
  }
  return Math.round(g.p.height * f);
}
function pickAcademy(g){
  if(g.country === "USA") return D.ACADEMIES[0];
  if(g.country === "ESP") return D.ACADEMIES[1];
  var a = g.p.a, lean = (a.body + a.vari) - (a.srv + a.fh);
  return R(g) < clamp(0.5 + lean * 0.03, 0.2, 0.8) ? D.ACADEMIES[0] : D.ACADEMIES[1];
}
function joinAcademy(g, ac){
  g.academyName = ac.n;
  if(g.p.surf) ac.s.forEach(function(s){ g.p.surf[s] += 0.8; });
}
function attrIn(k){ return isEn() ? ({ srv: "serve", fh: "forehand", bh: "backhand", net: "net game", vari: "shot variety", body: "fitness", mnt: "mental game" }[k] || attrZh(k)) : attrZh(k); }
function inCty(n){ return isEn() && /^(United |Netherlands|Philippines|Dominican|Czech Rep)/.test(n) ? "the " + n : n; }
function htText(cm){ var i = Math.round(cm / 2.54); return isEn() ? Math.floor(i / 12) + "'" + (i % 12) + '" (' + cm + " cm)" : cm + " cm"; }
function attrZh(k){ for(var i = 0; i < D.ATTRS.length; i++) if(D.ATTRS[i].k === k) return TC.nm(D.ATTRS[i]); return k; }

function queue(g, id, params){ g.queue.push({ id: id, p: params || {} }); }
function nextPending(g){
  if(!g.pend && g.queue.length) g.pend = g.queue.shift();
  return g.pend;
}
function choose(g, idx, text){
  var pd = g.pend; if(!pd) return;
  var ev = TC.EV[pd.id];
  g.pend = null;
  g.newLogs = [];
  if(ev && ev.apply) ev.apply(g, pd.p, idx, text, H);
  nextPending(g);
  return g.newLogs;
}
function renderPending(g){
  var pd = g.pend; if(!pd) return null;
  var ev = TC.EV[pd.id];
  var r = ev ? ev.render(g, pd.p, H) : null;
  if(r && D.REGIONS[g.country]){
    r.title = TC.rt(g, r.title); r.text = TC.rt(g, r.text);
    (r.options || []).forEach(function(o){ o.label = pd.id === "ask" ? o.label : TC.rt(g, o.label); o.sub = TC.rt(g, o.sub); });
  }
  return r;
}
function autoChoice(g){
  var pd = g.pend; if(!pd) return 0;
  var ev = TC.EV[pd.id];
  return ev && ev.auto ? ev.auto(g, pd.p, H) : 0;
}

function bestN(list, cutoff, n){
  var arr = [];
  for(var i = 0; i < list.length; i++) if(list[i].a > cutoff) arr.push(list[i].p);
  arr.sort(function(a, b){ return b - a; });
  var s = 0; for(var j = 0; j < Math.min(n, arr.length); j++) s += arr[j];
  return s;
}
function updateRanks(g){
  var now = absWeek(g), cut = now - 52;
  g.res = g.res.filter(function(r){ return r.a > cut; });
  g.dres = g.dres.filter(function(r){ return r.a > cut; });
  g.pts = bestN(g.res, cut, g.gender === "f" ? 18 : 19);
  g.rank = rankFromPts(D.PTS_BY_RANK, g.pts);
  g.dpts = bestN(g.dres, cut, g.gender === "f" ? 12 : 19);
  g.drank = rankFromPts(D.PTS_BY_RANK, g.dpts);
  if(g.rank && (!g.best || g.rank < g.best)){
    var old = g.best; g.best = g.rank; g.bestAge = ageOf(g);
    if(g.rank <= 100 && (!old || old > 100)) insight(g, "top100");
    var marks = [1000, 800, 600, 400, 300, 250, 200, 150, 100, 75, 50, 30, 20, 10, 5, 3, 2, 1];
    for(var i = 0; i < marks.length; i++){
      var m = marks[i];
      if(g.rank <= m && (!old || old > m)){
        log(g, m === 1 ? Z("👑 你登上了世界第一！", "👑 You are world No. 1!") : Z("📈 世界排名首次进入前 " + m + "（#" + g.rank + "）", "📈 First time in the world top " + m + " (#" + g.rank + ")"), m <= 10 ? "title" : "rank", { hl: m <= 100 });
        if(m <= 100) g.pop = clamp(g.pop + (m <= 10 ? 6 : 3) * popMult(g), 0, 100);
        break;
      }
    }
  }
  if(g.drank && (!g.dbest || g.drank < g.dbest)){
    var od = g.dbest; g.dbest = g.drank;
    if(g.dblMode === "double") [500, 200, 100, 50, 20, 10, 3, 1].some(function(m){
      if(g.drank <= m && (!od || od > m)){ log(g, m === 1 ? Z("👑 你登上了双打世界第一！", "👑 You are doubles world No. 1!") : Z("📈 双打世界排名首次进入前 " + m + "（#" + g.drank + "）", "📈 First time in the doubles top " + m + " (#" + g.drank + ")"), m <= 10 ? "title" : "rank", { hl: m <= 100 }); if(m <= 100) g.pop = clamp(g.pop + (m <= 10 ? 4 : 2) * popMult(g), 0, 100); return true; }
      return false;
    });
  }
  if(g.dblMode === "double" && g.drank === 1) g.st.dwk1 = (g.st.dwk1 || 0) + 1;
  if(g.rank === 1) g.st.wk1++;
  if(g.rank && g.rank <= 10) g.st.top10++;
  if(g.phase === "junior" || (g.phase === "kid" && g.jres.length)){
    g.jres = g.jres.filter(function(r){ return r.a > cut; });
    g.jpts = bestN(g.jres, cut, 6);
    g.jrank = rankFromPts(D.JPTS_BY_RANK, g.jpts);
    if(g.jrank && (!g.jbest || g.jrank < g.jbest)){
      var ob = g.jbest; g.jbest = g.jrank;
      [100, 50, 20, 10, 3, 1].some(function(m){
        if(g.jrank <= m && (!ob || ob > m)){ log(g, m === 1 ? Z("🌟 ITF 青少年世界排名第一！", "🌟 ITF junior world No. 1!") : Z("📈 ITF 青少年排名进入前 " + m + "（#" + g.jrank + "）", "📈 Into the ITF junior top " + m + " (#" + g.jrank + ")"), "rank", { hl: m <= 10 }); return true; }
        return false;
      });
    }
  }
}

function popMult(g){
  var st = D.STYLES.filter(function(s){ return s.k === g.p.style; })[0];
  var c = countryOf(g.country);
  return (0.6 + g.p.looks * 0.08) * (st ? st.pop : 1) * (g.spend.media ? 1.6 : 1) * (g.flags.ncaa ? 1.15 : 1) * Math.sqrt(c ? c.m : 1) * D.FOCUS[g.focus].pop * rareBonus(g);
}
function rareBonus(g){
  var c = countryOf(g.country); if(!c) return 1;
  if(c.rare) return 1.5;
  return ((g.gender === "f" ? c.sF : c.sM) || 0) <= -0.1 ? 1.2 : 1;
}
function addPop(g, d){ g.pop = clamp(g.pop + (d > 0 ? d * popMult(g) : d), 0, 100); }
function monthlyCost(g){
  var s = g.spend, S = D.SPEND, inCollege = g.phase === "college";
  var c = 0;
  if(!inCollege){
    c += S.coach.opts[s.coach].cost + S.fit.opts[s.fit].cost + S.physio.opts[s.physio].cost + (g.baseFree ? 0 : baseOpt(g).cost);
  }
  c += S.media.opts[s.media].cost;
  if(!inCollege) c += S.elite.opts[s.elite || 0].cost;
  if(ageOf(g) >= 18 && !inCollege) c += livingCost(g);
  return c;
}
function baseCat(g){ return g.flags && g.flags.baseDone ? D.BASE_ADULT : D.SPEND.base; }
function baseOpt(g){ var c = baseCat(g); return c.opts[g.spend.base] || c.opts[0]; }
function baseName(g){ var o = baseOpt(g); return !g.flags.baseDone && g.spend.base === 2 && g.academyName ? academyNm(g) : TC.rt(g, TC.nm(o)); }
function academyNm(g){ if(!isEn()) return g.academyName; for(var i = 0; i < D.ACADEMIES.length; i++) if(D.ACADEMIES[i].n === g.academyName) return TC.nm(D.ACADEMIES[i], "n"); return g.academyName; }
function setAdultBase(g, i){
  g.spend.base = i;
  var o = D.BASE_ADULT.opts[i];
  if(o && o.aca && !g.flags["ab" + o.aca] && g.p.surf){
    g.flags["ab" + o.aca] = 1;
    var ac = D.ACADEMIES.filter(function(a){ return a.k === o.aca; })[0];
    if(ac) ac.s.forEach(function(s){ g.p.surf[s] += 0.5; });
  }
}
function livingCost(g){
  var r = g.rank || 99999;
  for(var i = 0; i < D.LIVING.length; i++) if(r <= D.LIVING[i][0]) return D.LIVING[i][1];
  return 1000;
}
function gainText(k, v0, v1){ var d = Math.round(v1) - Math.round(v0); if(v1 - v0 < 0.05) return attrZh(k) + Z("微幅提升", " up a touch"); return attrZh(k) + (d >= 1 ? " +" + d : Z("小幅提升", " up slightly")); }
function breakCap(g, k, d, text){
  var p = g.p; p.bk = p.bk || {};
  var used = p.bk[k] || 0, room = (D.BK_MAX != null ? D.BK_MAX : 4) - used;
  if(room <= 0.01 || p.cap[k] >= 99) return 0;
  var x = Math.min(d * (p.cap[k] >= 93 ? 0.4 : p.cap[k] >= 90 ? 0.7 : 1), room, 99 - p.cap[k]);
  p.bk[k] = used + x; p.cap[k] += x;
  if(text) log(g, "✨ " + text + Z("（" + attrZh(k) + "的潜力被激发了）", " (" + attrZh(k) + " breakthrough!)"), "info", { hl: x >= 0.9 });
  return x;
}
function softGain(g, k, d){
  var over = g.p.a[k] - g.p.cap[k];
  return d * (over < 1 ? 1 : Math.max(0.08, Math.exp(-(over - 1) / 1.2)));
}
function raiseAttr(g, k, d){ g.p.a[k] = Math.min(99, g.p.a[k] + softGain(g, k, d)); }
var SPARK_T = {
  top: [["赢下 {o} 之后，你忽然知道该怎么打了", "After beating {o}, you suddenly see how to play"], ["原来 {o} 也会怕，你记住了那个眼神", "So {o} can feel the pressure too. You won't forget that look"], ["击败 {o} 的那个晚上，你在本子上写满了两页", "The night you beat {o}, you filled two pages of your notebook"], ["隔着网和 {o} 打了两个小时，你偷学到了一点东西", "Two hours across the net from {o}, and you stole a trick or two"], ["握手时 {o} 说「你今天太强了」，你第一次相信了这句话", "At the net {o} said you were too good today, and for once you believed it"]],
  up: [["以下克上赢了 {o}，有一招你练了很久，今天终于敢用了", "You upset {o} with a shot you'd practiced for ages and never dared to use"], ["{o} 的节奏被你打乱了，你找到了一种新打法", "You broke up {o}'s rhythm and found a new way to play"], ["赢 {o} 靠的不是运气，回看录像时你自己都吃了一惊", "Beating {o} wasn't luck. Watching the tape, even you were surprised"], ["对 {o} 的最后一局，你忽然不紧张了", "In the last game against {o}, your arm suddenly went loose"], ["排名表上 {o} 在你前面，但今天球场上不是", "The rankings put {o} ahead of you. The court didn't"]],
  dec: [["和 {o} 打到最后一盘才分出胜负，你发现自己还有力气", "It took a deciding set to beat {o}, and you found you had something left"], ["和 {o} 熬到最后一分，你学会了累的时候打得简单一点", "Down to the last points with {o}, you learned to keep it simple when tired"], ["{o} 追到决胜盘，你反而越打越冷静", "{o} forced a decider, and you only got calmer"], ["和 {o} 鏖战之后，腿在抖，心里却很踏实", "After the battle with {o} your legs were shaking, but your mind was quiet"]],
  loss: [["决胜盘惜败 {o}，你把录像看了三遍，找到了差的那一点", "After losing a decider to {o} you watched the tape three times and found the missing piece"], ["输给 {o} 的那一分，你第二天练了两百遍", "The point you lost to {o}? You replayed it two hundred times the next day"], ["只差一点就赢了 {o}，你知道该补哪里了", "So close against {o}. Now you know what to work on"], ["输给 {o} 的那晚没睡着，天亮时你想通了一件事", "You couldn't sleep after losing to {o}. By dawn you'd figured something out"]]
};
function spark(g, prob, keys, d, kind, who){
  if(g.phase !== "pro" || !g.best || g.best > 200) return false;
  var y = g.sparkY && g.sparkY.y === g.year ? g.sparkY : (g.sparkY = { y: g.year, n: 0 });
  if(y.n >= 3 || R(g) >= prob) return false;
  y.n++; var k = pick(g, keys), v0 = g.p.a[k]; raiseAttr(g, k, d);
  g.sparkN = g.sparkN || {}; var ts = SPARK_T[kind], t = ts[(g.sparkN[kind] = (g.sparkN[kind] || 0) + 1) % ts.length];
  log(g, "💡 " + Z("灵光一现！" + t[0], "A spark! " + t[1]).split("{o}").join(who) + Z("（", " (") + gainText(k, v0, g.p.a[k]) + Z("）", ")"), "info", { hl: d >= 0.5 });
  return true;
}
function insight(g, why){
  if(g.phase !== "pro" && g.phase !== "junior" && g.phase !== "college") return;
  g.flags.insight = g.flags.insight || {}; if(g.flags.insight[why]) return; g.flags.insight[why] = g.year;
  var left = KEYS.slice(), ks = [];
  for(var i = 0; i < 3; i++) ks.push(left.splice(Math.floor(R(g) * left.length), 1)[0]);
  queue(g, "insight", { why: why, ks: ks });
}
function capChance(g){
  var s = g.spend, bo = baseOpt(g);
  return D.YR_P + [0, 0, 0.1, 0.2][s.coach] + (s.elite ? 0.12 : 0) + (s.fit ? 0.05 : 0) + (bo.aca || bo.own ? 0.08 : bo.nat ? 0.04 : 0) + (g.focus === "tech" ? 0.1 : 0);
}
function adultGrow(g, age){
  if(g.phase !== "pro" || age < 18 || age > 33 || R(g) >= capChance(g)) return;
  var p = g.p, k = g.train.length && R(g) < 0.65 ? pick(g, g.train) : pick(g, KEYS), yr = p.yr || (p.yr = {});
  var d = (0.8 + R(g) * 1.2) * (g.spend.coach >= 3 ? 1.2 : 1) * (age > 28 ? 0.6 : 1) * (p.cap[k] >= 92 ? 0.3 : p.cap[k] >= 88 ? 0.6 : p.cap[k] < 84 ? 1.5 : 1);
  d = Math.min(d, D.YR_MAX - (yr[k] || 0), 99 - p.cap[k]);
  if(d <= 0.05) return;
  yr[k] = (yr[k] || 0) + d; p.cap[k] += d; raiseAttr(g, k, 0.3);
  var n = p.yrN = (p.yrN || 0) + 1, a = attrIn(k), T = [
    [g.spend.coach >= 2 ? "教练翻出去年的录像对比，你的" + a + "已经不是一个水平了" : "你翻出去年的录像对比，" + a + "已经不是一个水平了", "Side by side with last year's video, your " + a + " is on another level"],
    ["冬天那几百筐球没有白打，你的" + a + "又能往上提一点了", "All those winter baskets paid off: there's new room in your " + a],
    ["又成熟了一岁，你的" + a + "能做到以前做不到的事", "A year older and wiser, your " + a + " can do things it couldn't before"],
    ["你终于把" + a + "里那个老毛病改掉了", "You finally fixed that old flaw in your " + a],
    ["打的比赛多了，你对" + a + "有了自己的理解", "With more matches behind you, you understand your " + a + " in your own way"],
    ["队友说你今年的" + a + "像换了个人", "People say your " + a + " looks like someone else's this year"],
    ["一次试验性的小改动，让你的" + a + "打开了新的可能", "One small experiment opened up new possibilities in your " + a],
    ["你开始享受练" + a + "了，进步也跟着来了", "You've started to enjoy working on your " + a + ", and it shows"]];
  var t = T[(n - 1) % T.length];
  log(g, "📈 " + Z(t[0] + "（" + a + "上限提高）", t[1] + " (" + a + " ceiling up)"), "info", { hl: d >= 1.5 });
}
function nearCap(g, k, d){ return g.p.a[k] >= g.p.cap[k] - (d || 1.5); }
function payYearly(g, k){
  var S = D.SPEND[k], tier = g.spend[k] || 0; if(!S || !S.yearly || !tier) return;
  g.paid = g.paid || {};
  var prev = g.paid[k] && g.paid[k].y === g.year ? g.paid[k].tier : 0;
  if(tier <= prev) return;
  var cost = S.opts[tier].cost - S.opts[prev].cost, boost = S.opts[tier].boost - S.opts[prev].boost;
  g.money -= cost; addSpent(g, cost);
  g.paid[k] = { y: g.year, tier: tier };
  var keys = k === "equip" ? ["srv","fh","bh"] : ["mnt"];
  var gains = keys.map(function(a){ var v0 = g.p.a[a]; H.addAttr(g, a, boost); return g.p.a[a] - v0 < 0.05 ? "" : gainText(a, v0, g.p.a[a]); }).filter(Boolean);
  log(g, (k === "equip" ? "🎾 " : "🧠 ") + Z(g.year + " 年" + S.zh + "预算（" + S.opts[tier].zh + "）" + fmtMoney(-cost) + (gains.length ? "：" + gains.join("、") : ""), g.year + " " + TC.nm(S) + " budget (" + TC.nm(S.opts[tier]) + ") " + fmtMoney(-cost) + (gains.length ? ": " + gains.join(", ") : "")), "money");
  if(k === "equip" && tier === 2 && nearCap(g, "srv")) breakCap(g, "srv", 0.3, (g.flags.eqBk ? "" : Z("定制球拍的配重调好了，你的发球多了一点重量", "Your custom racket is dialed in; your serve has a bit more weight")));
  if(k === "equip" && tier === 2) g.flags.eqBk = 1;
}
function addTaxable(g, x){ g.st.yTax = (g.st.yTax || 0) + x; if(x > 0 && x !== g.sponsor / 52) g.st.yPrize = (g.st.yPrize || 0) + x; }
function monthlyIncome(g){
  var age = ageOf(g), inc = 0;
  var fam = D.FAMILY[g.fam];
  if(age < 22) inc += fam.month; else if(age < 25) inc += fam.month * 0.5; else if(g.fam === 2) inc += 1500;
  inc += g.fedM + g.sponsor / 12;
  return inc;
}
function updateSponsor(g, quiet){
  var c = countryOf(g.country), m = c ? c.m : 1, fed = c ? c.fed : 0.5, s = 0;
  var sr = g.dblMode === "double" ? g.drank : g.rank;
  if(sr && sr <= 1000) s = curveLog(D.SPONSOR_BY_RANK.slice(0, -1), sr) * (sr > 500 ? 0.3 : 1) * (g.dblMode === "double" ? 0.35 : 1);
  if(g.phase === "junior" || g.phase === "kid"){
    var js = 0, jr = g.jrank;
    if(jr) js = jr <= 10 ? 50000 : jr <= 30 ? 25000 : jr <= 100 ? 12000 : jr <= 250 ? 5000 : jr <= 500 ? 2000 : 0;
    if(g.tt.NAT >= 1) js = Math.max(js, 1500 + g.tt.NAT * 1000);
    if(g.tt.JSLAM) js += 20000;
    s = Math.max(s, js);
  }
  if(g.phase === "college") s = 0;
  s *= ((g.phase === "junior" || g.phase === "kid") ? 0.8 : 0.4) + g.pop / 60;
  s *= m * (rareBonus(g) > 1 ? 1 + (rareBonus(g) - 1) * 0.6 : 1);
  if(g.ban) s *= 0.4;
  s = Math.round(s / 500) * 500;
  var old = g.sponsor; g.sponsor = s;
  var fedM = 0;
  if(ageOf(g) < 26){
    if((g.jrank && g.jrank <= 150 && g.phase === "junior") || (g.rank && g.rank <= 400)) fedM = fed * (g.rank && g.rank <= 100 ? 3000 : 1500);
  }
  g.fedM = Math.round(fedM);
  if(!quiet && s !== old && (s > 0 || old > 0)) log(g, s > 0 ? Z("💼 今年的日常赞助：" + fmtMoney(s) + " / 年", "💼 This year's regular sponsorship: " + fmtMoney(s) + " / year") : Z("💼 今年暂时没有日常赞助。", "💼 Your sponsorship runs out, with no new sponsor for now."), "money");
}
function addMoney(g, d){ g.money += d; if(d > 0) g.st.earn += d; else addSpent(g, -d); }
function acct(g){
  var s = g.st; if(s.spent !== undefined) return s;
  if(!s.w && !s.l && !s.earn){ s.spon = 0; s.spent = 0; return s; }
  s.spon = (g.yhist || []).reduce(function(a, y){ return a + (y.spon || 0); }, 0) + (g.flags.megaSum || 0);
  s.spent = Math.max(0, D.FAMILY[g.fam].fund + (s.earn || 0) - g.money - (s.tax || 0) - (g.lf && g.lf.donT || 0)); s.est = 1;
  return s;
}
function addSpent(g, x){ if(x > 0) acct(g).spent += x; }
function addSpon(g, x){ acct(g).spon += x; addMoney(g, x); }
TC.acct = acct;

var TRAITS = ["slow", "quick", "big", "stub", "calm", "fine"];
function traitOf(g){ return TRAITS[(hashSeed(g.seed + "|trait") >>> 0) % TRAITS.length]; }
function luckOf(g){ return ((hashSeed(g.seed + "|luck") >>> 0) % 2001) / 1000 - 1; }
function traitForm(g, lv, r, left, up){
  var t = traitOf(g);
  if(t === "slow") return r === 0 ? -0.5 : left <= 3 ? 0.35 : 0;
  if(t === "quick") return r === 0 ? 0.6 : left <= 2 ? -0.35 : 0;
  if(t === "big") return lv === "SLAM" ? 0.25 : left <= 1 ? 0.2 : -0.15;
  if(t === "stub") return up ? 0.3 : -0.25;
  if(t === "calm") return g.lastLoss >= 2 ? 0.6 : -0.05;
  return left <= 1 ? 0.15 : r === 0 ? 0.15 : -0.1;
}
function evObj(g, lv, name, surf, wks, extra){
  var ev = { lv: lv, n: name, s: surf, wks: wks || 1 };
  if(extra) for(var k in extra) ev[k] = extra[k];
  return ev;
}
function cutOf(lv, wks){ var L = D.LEVELS[lv]; return wks > 1 && L.cut2 ? L.cut2 : L.cut; }
function qcutOf(lv, wks){ var L = D.LEVELS[lv]; return wks > 1 && L.qcut2 ? L.qcut2 : L.qcut; }
function entryFor(g, ev){
  var L = D.LEVELS[ev.lv];
  if(L.junior){
    var jr = g.jrank || 99999;
    if(jr <= L.cut) return "main";
    if(L.q && jr <= (L.qcut || 99999)) return "q";
    return null;
  }
  if(ev.wc) return "main";
  var r = g.rank || 99999;
  if(g.phase === "junior" && g.jrank){
    if(g.jrank <= 20 && (ev.lv === "M25" || ev.lv === "M15")) r = Math.min(r, 300);
    else if(g.jrank <= 100 && ev.lv === "M15") r = Math.min(r, 600);
  }
  if(g.college && g.college.ita && g.college.ita <= 10 && /^CH/.test(ev.lv)) r = Math.min(r, 250);
  if(r <= cutOf(ev.lv, ev.wks)) return "main";
  if(L.q && r <= qcutOf(ev.lv, ev.wks)) return "q";
  return null;
}
function expRank(lo, hi, r){ return lo + (hi - lo) / (Math.pow(2, r) + 1); }
function estimate(g, ev, entry){
  var L = D.LEVELS[ev.lv], ovr = ovrOf(g.p.a);
  var jun = !!L.junior, tab = jun ? D.JOVR_BY_RANK : D.OVR_BY_RANK;
  var pts = ptsTable(g, ev.lv), P = 1, e = 0;
  var bo = ev.lv === "SLAM" && g.gender === "m" ? 5 : 3;
  if(entry === "q"){
    for(var q = 0; q < L.q; q++){
      var oq = curve(tab, expRank(L.qfield[0], L.qfield[1], q));
      P *= winApprox(ovr - oq, 3);
    }
    e += P * L.qbonus;
  }
  var reach = P;
  var probs = [];
  for(var r = 0; r < L.rounds; r++){
    var o = curve(tab, expRank(L.field[0], L.field[1], r));
    probs.push(winApprox(ovr - o, bo));
  }
  for(var k = 0; k <= L.rounds; k++){
    var pk = reach * (k < L.rounds ? 1 - probs[k] : 1);
    e += pk * pts[k];
    if(k < L.rounds) reach *= probs[k];
  }
  return { pts: e, p1: probs[0] };
}
function ptsTable(g, lv){ return g.gender === "f" && D.WPTS[lv] ? D.WPTS[lv] : D.LEVELS[lv].pts; }

function proOptions(g){
  var wk = g.wk, opts = [], age = ageOf(g);
  var cal = calOf(g)[wk];
  if(cal && cal.lv !== "FINALS"){
    var ev = evObj(g, cal.lv, cal.n, cal.s, cal.wks, { c: cal.c, slam: cal.slam, big: cal.big, pair: cal.pair, nEn: cal.nEn });
    if(cal.pair && g.flags["pair" + g.year + cal.pair]) ev = null;
    if(ev && cal.c === g.country && g.rank && !g.flags["wc" + g.year + "_" + wk]){
      var L = D.LEVELS[cal.lv];
      if(g.rank > cutOf(cal.lv, cal.wks) && g.rank <= (cal.lv === "SLAM" ? 300 : 250) && R(g) < 0.55 + 0.12 * luckOf(g)){ ev.wc = true; }
    }
    if(ev && g.wcUso === g.year && cal.slam === 3) ev.wc = true;
    if(ev && g.focus === "big" && (g.tt.SLAM || (g.best && g.best <= 10)) && (cal.lv === "SLAM" || cal.big) && (!g.rank || g.rank > cutOf(cal.lv, cal.wks))) ev.wc = true;
    if(ev) opts.push(ev);
  }
  if(wk >= 49) return opts;
  var surf = surfOfWeek(g, wk);
  var lowers = ["CH125","CH75","CH50","M25","M15"];
  if(cal && (cal.lv === "T1000" || cal.lv === "T500")) lowers.unshift("CH175");
  if(cal && cal.lv === "T500" && g.rank && g.rank > 25 && g.rank <= 160) opts.push(evObj(g, "T250", pick(g, D.CITIES[cal.s] || D.CITIES.hard), cal.s, 1));
  if(cal && cal.lv === "SLAM") lowers = ["CH75","CH50","M25","M15"];
  lowers.forEach(function(lv){
    var s = surf === "grass" && !/^CH/.test(lv) ? "hard" : surf;
    var city = pick(g, D.CITIES[s]);
    opts.push(evObj(g, lv, city, s, 1));
  });
  if(age < 15) opts = opts.filter(function(e){ return false; });
  return opts;
}
function juniorOptions(g){
  var wk = g.wk, opts = [];
  if(wk >= 49 && !D.JUNIOR_SPECIAL[wk]) return opts;
  if(D.JSLAM_WEEKS[wk] !== undefined){
    var si = D.JSLAM_WEEKS[wk];
    opts.push(evObj(g, "JSLAM", "", ["hard","clay","grass","hard"][si], 1, { slam: si }));
  }
  if(D.J500_WEEKS[wk]) opts.push(evObj(g, "J500", D.J500_WEEKS[wk], surfOfWeek(g, wk), 1));
  if(D.JUNIOR_SPECIAL[wk]){ var sp = D.JUNIOR_SPECIAL[wk]; opts.push(evObj(g, sp.lv, sp.n, sp.s, 1, { special: true, nEn: sp.nEn })); }
  if(wk < 47){
    ["J300","J200","J100","J60","J30"].forEach(function(lv){
      if(R(g) < 0.75){ var s = surfOfWeek(g, wk); if(s === "grass") s = "hard"; opts.push(evObj(g, lv, pick(g, D.CITIES[s]), s, 1)); }
    });
  }
  return opts;
}
function wildcardEvent(g, cal){
  if(!cal || cal.lv === "FINALS" || g.phase === "kid" || g.dblMode === "double") return null;
  var L = D.LEVELS[cal.lv], r = g.rank || 99999, mk = function(entry){ return evObj(g, cal.lv, cal.n, cal.s, cal.wks, { c: cal.c, slam: cal.slam, big: cal.big, pair: cal.pair, nEn: cal.nEn, entry: entry }); };
  var jk = g.year + "_" + cal.slam, jw = cal.lv === "SLAM" && g.jwc && g.jwc[jk], T = g.twc, ev = null;
  var cut0 = cutOf(cal.lv, cal.wks);
  if(r <= cut0 || L.tier < 4){ if(jw && r <= cut0) delete g.jwc[jk]; return null; }
  if(T && g.phase === "pro"){
    if(absWeek(g) > T.until || T.n <= 0) g.twc = null;
    else {
      var lands = (g.wins || []).filter(function(w){ return w.lv === "JSLAM"; }).map(function(w){ return ["AUS","FRA","GBR","USA"][D.SLAM_ZH.indexOf(w.n)]; });
      var C = calOf(g), fit = function(c){ return c && D.LEVELS[c.lv] && D.LEVELS[c.lv].tier >= 4 && c.lv !== "FINALS" && (c.c === g.country || (lands.indexOf(c.c) >= 0 && c.lv !== "SLAM")); };
      var left = 0, homeSlam = false;
      for(var w = absWeek(g) + 1; w <= T.until; w++){ var c2 = C[w % 52]; if(fit(c2)){ left++; if(c2.lv === "SLAM") homeSlam = true; } }
      var ok = fit(cal) ? !(T.n === 1 && homeSlam && cal.lv !== "SLAM") : cal.lv === "T250" && left < T.n;
      if(ok){ T.n--; ev = mk("main"); ev.wc = true; if(jw) delete g.jwc[jk];
        log(g, Z("🎟 凭青少年冠军外卡出战" + evName(g, ev) + "正赛。", "🎟 You play the " + evName(g, ev) + " main draw on your junior champion's wildcard."), "info", { hl: true }); return ev; }
    }
  }
  if(jw){ delete g.jwc[jk]; ev = mk("q"); log(g, Z("🎟 凭去年的青少年冠军外卡，出战" + evName(g, ev) + "成年组资格赛。", "🎟 As last year's junior champion, you play " + evName(g, ev) + " qualifying on a wildcard."), "info", { hl: true }); }
  return ev;
}
var OLY_LAST = 29;
function olyS(g){ return g.dblMode !== "double" && !!g.rank && (g.rank <= 56 || (g.rank <= 80 && !!baseOpt(g).nat) || (g.focus === "big" && g.tt.SLAM > 0)); }
function olyD(g){ return playsDbl(g) && (g.drank <= 60 || (g.drank <= 90 && !!baseOpt(g).nat) || (g.focus === "big" && g.dslams > 0)); }
function olyDue(g, wk){
  return wk >= 28 && wk <= OLY_LAST && g.phase === "pro" && !g.flags.olyOff && !!olyOf(g.year) && !g.flags["oly" + g.year] && (olyS(g) || olyD(g));
}
function olyMissed(g, out, part){
  g.flags["oly" + g.year] = 1; var n = olyOf(g.year).n;
  log(g, Z("⏸ 缺席" + g.year + " 年" + n + "：" + (out === "inj" ? part + "伤势还没好" : out === "ban" ? "还在禁赛期" : "上一站比赛还没打完") + "。", "⏸ You miss the " + g.year + " " + n + ": " + (out === "inj" ? "your " + partNm(part) + " hasn't healed" : out === "ban" ? "you're still banned" : "your last event isn't over") + "."), "info", { hl: true });
}
function slamMissed(g, cal, out, part){
  if(g.scene && g.scene.w === absWeek(g) && g.scene.lv === "SLAM") return;
  var dbl = g.dblMode === "double", r = dbl ? g.drank : g.rank, nm = slamNm(g, cal.slam), jk = g.year + "_" + cal.slam, jw = g.jwc && g.jwc[jk];
  if(jw) delete g.jwc[jk];
  if(!jw && (g.phase !== "pro" || !r || r > (dbl ? 70 : D.LEVELS.SLAM.cut))) return;
  var why = out === "inj" ? Z(part + "伤势还没好", "your " + partNm(part) + " hasn't healed") : out === "ban" ? Z("还在禁赛期", "you're still banned") : out === "busy" ? Z("上一站比赛还没打完", "your last event isn't over") : Z("这次没有报名", "you didn't enter this time");
  log(g, Z("⏸ 缺席" + (g.year + " 年") + nm + (dbl ? "双打" : "") + "：" + why + (jw ? "，资格赛外卡作废" : "") + "。", "⏸ You miss the " + g.year + " " + nm + (dbl ? " doubles" : "") + ": " + why + (jw ? ". Your qualifying wildcard is lost" : "") + "."), "info", { hl: true });
}
function planItems(g, fromWk, year){
  var seg = D.SEGMENTS[segOf(fromWk)], items = [];
  for(var wk = fromWk; wk <= seg.to; wk++){
    var c = calOf(g)[wk]; if(!c || c.lv === "FINALS") continue;
    var L = D.LEVELS[c.lv], r = g.rank || 99999, entry = null;
    if(r <= cutOf(c.lv, c.wks)) entry = "main"; else if(L.q && r <= qcutOf(c.lv, c.wks)) entry = "q";
    if(c.c === g.country && !entry && r <= 300) entry = "wc?";
    var name = c.lv === "SLAM" ? slamNm(g, c.slam) : lvZh(g, c.lv) + " " + (isEn() && c.nEn ? c.nEn : evN(c));
    var top = entry && skip250(g, c.lv, c.c, c.n, year); if(top) entry = null;
    items.push({ top: top ? 1 : 0, sq: skipQ(g, c.lv, entry) ? 1 : 0, k: year + "_" + wk, wk: wk, d: wk - fromWk + 1, n: name, lv: c.lv, s: c.s, entry: entry === "wc?" ? null : entry, wc: entry === "wc?" });
  }
  return items;
}
function planKey(g){ return g.year + "_" + g.wk; }
function isBigEntry(ev){ return ev.lv === "SLAM" || ((ev.lv === "T1000" || ev.big) && ev.entry === "main"); }
function slamSoon(g){ var cal = calOf(g); for(var d = 1; d <= 2; d++){ var w = (g.wk + d) % 52, c = cal[w]; if(c && c.lv === "SLAM") return (g.wk + d >= 52 ? g.year + 1 : g.year) * 100 + w; } return 0; }

function skip250(g, lv, c, n, year){ return !!g.rank && g.rank <= 10 && lv === "T250" && c !== g.country && !(g.wonEv && g.wonEv[n] === year - 1); }
function skipQ(g, lv, entry){ return entry === "q" && lv === "T500" && !!g.rank && g.rank <= D.LEVELS.T250.cut; }
function fillList(g){
  if(g.phase !== "pro") return [];
  var d = g.dblMode === "double", cnt = [0,0,0,0], out = [], M = masters(g, d);
  if(d) cnt = g.dslamN || cnt; else g.slams.forEach(function(s){ cnt[s.slam]++; });
  var ms = D.SLAM_ZH.filter(function(n, i){ return !cnt[i]; }), mm = M.all.filter(function(n){ return !M.won[n]; });
  if(ms.length && ms.length <= 2) out = out.concat(ms);
  if(mm.length && mm.length <= 2) out = out.concat(mm);
  return out;
}
function fillHit(g, ev){ return g.focus === "fill" && (ev.lv === "SLAM" || ev.lv === "T1000") && fillList(g).indexOf(ev.lv === "SLAM" ? D.SLAM_ZH[ev.slam] : ev.n) >= 0; }
function fillSoon(g){
  if(g.focus !== "fill") return false;
  var L = fillList(g), cal = calOf(g);
  for(var d = 1; d <= 2; d++){ var c = cal[(g.wk + d) % 52]; if(c && L.indexOf(c.lv === "SLAM" ? D.SLAM_ZH[c.slam] : c.n) >= 0) return true; }
  return false;
}
var PREP = 0.9;
function needPts(g){
  if(g.focus === "rank") return true;
  var h = g.hist || [], age = ageOf(g), old = null;
  for(var i = h.length - 1; i >= 0; i--){ if(h[i].a <= age - 0.2){ old = h[i]; break; } }
  return !!(old && old.r && g.rank && g.rank > old.r + 10);
}
function chooseEvent(g, opts, proWeight){
  var best = null, bestV = -1;
  var plan = g.plan || {};
  opts.forEach(function(ev){
    var entry = entryFor(g, ev); if(!entry) return;
    if(skip250(g, ev.lv, ev.c, ev.n, g.year)) return;
    var pk = planKey(g);
    if(calOf(g)[g.wk] && ev.n === calOf(g)[g.wk].n && plan[pk] === 0) return;
    if(calOf(g)[g.wk] && ev.n === calOf(g)[g.wk].n && plan[pk] === 1){ best = ev; best.entry = entry; bestV = 1e9; return; }
    var L = D.LEVELS[ev.lv];
    if(!L.junior && g.rank){
      if(g.rank <= 60 && L.tier <= 3) return;
      if(g.rank <= 100 && L.tier <= 3 && !((ev.lv === "CH175" || ev.lv === "CH125") && needPts(g))) return;
      if(g.rank <= 200 && L.tier <= 2) return;
      if(g.rank <= 350 && ev.lv === "M15") return;
      if(g.rank <= 120 && (ev.lv === "CH50" || ev.lv === "CH75")) return;
    }
    if(!L.junior && g.phase === "junior" && g.jrank && g.jrank <= 10 && ev.lv === "M15") return;
    if(!L.junior && g.focus === "big" && ev.lv !== "SLAM" && ev.lv !== "T1000") return;
    var est = estimate(g, ev, entry);
    var w = L.junior ? 1 : proWeight;
    var v = est.pts * w * (1 + L.tier * 0.04) * (L.tier >= 4 && entry === "main" ? 2.4 : L.tier >= 4 ? 1.3 : 1);
    if(est.p1 < 0.18 && !(ev.lv === "SLAM" || ev.lv === "JSLAM")) v *= 0.5;
    if(est.p1 > 0.72 && !(ev.lv === "SLAM" || ev.lv === "JSLAM")) v *= 0.4;
    if(!L.junior && g.focus === "rest"){ if(entry === "q" && ev.lv !== "SLAM") v *= 0.35; if(est.p1 < 0.45) v *= 0.6; }
    if(!L.junior && g.focus === "rank"){ if(L.tier >= 4) v *= 1.35; if(entry === "q") v *= 1.3; }
    if(skipQ(g, ev.lv, entry) && g.focus !== "rank") v *= 0.3;
    if(ev.lv === "SLAM" && entry === "main") v += 400;
    if(ev.lv === "JSLAM") v += 60;
    if(v > bestV){ bestV = v; best = ev; best.entry = entry; }
  });
  return best;
}

function surfMod(g, s){
  var p = g.p; if(!p.surf) return 0;
  return (p.surf[s] || 0) + Math.min(1.5, (p.sx && p.sx[s]) || 0);
}
function playStyleNow(g){ return styleFrom(g.p.a, g.p.bh === "1"); }
function styleFrom(a, bh1){
  var m = 0; KEYS.forEach(function(k){ m += a[k]; }); m /= 7;
  var hi = function(k, d){ return a[k] - m >= d; };
  if(hi("srv", 4) && a.net >= m + 1) return "serveVolley";
  if(hi("srv", 5)) return "bigServe";
  if(hi("net", 4)) return "netRusher";
  if(hi("body", 4) && a.vari >= m - 1) return "counter";
  if(hi("fh", 4)) return "fhAttack";
  if(hi("bh", 4) && !bh1) return "bhSolid";
  if(hi("vari", 4)) return "craft";
  var spread = Math.max(a.srv, a.fh, a.bh, a.net, a.vari) - Math.min(a.srv, a.fh, a.bh, a.net, a.vari);
  return spread < 6 ? "allCourt" : "baseline";
}
function playerSide(g, dbl, partner, surf, plus){
  var a = {}, src = g.p.a, sm = (surf ? surfMod(g, surf) : 0) + (plus || 0);
  KEYS.forEach(function(k){ a[k] = src[k] + sm; });
  if(g.transferUntil && absWeek(g) < g.transferUntil) a.mnt -= 3;
  a.lefty = g.p.hand === "L"; a.bh1 = g.p.bh === "1";
  if(dbl && partner){ KEYS.forEach(function(k){ a[k] = (a[k] + partner[k]) / 2 + 1.5; }); }
  return sideOf(a, dbl);
}
function newRec(){ var f = function(){ return { c: {}, y: {}, yr: 0, fin: [[0,0],[0,0],[0,0],[0,0]] }; }; return { s: f(), d: f() }; }
function runnerUp(g, k, x){ var R0 = g.rec[k]; (R0.ru = R0.ru || []).push(x); }
function recMatch(g, k, win, lv, surf, rank, slam, final){
  var R0 = (g.rec || (g.rec = newRec()))[k], i = win ? 0 : 1;
  if(R0.yr !== g.year){ R0.yr = g.year; R0.y = {}; }
  [R0.c, R0.y].forEach(function(o){
    var add = function(key){ (o[key] || (o[key] = [0, 0]))[i]++; };
    add("all"); add("s_" + surf);
    if(lv === "SLAM" || lv === "T1000" || lv === "FINALS" || lv === "OLY") add(lv);
    if(rank && rank <= 10) add("top");
    if(final) add("fin");
  });
  if(final && lv === "SLAM") R0.fin[slam][i]++;
}
function backfillRec(g){
  if(g.rec) return;
  g.rec = newRec(); g.rec.from = g.year;
  if(g.st.tw || g.st.tl) g.rec.s.c.all = [g.st.tw || 0, g.st.tl || 0];
  if(g.st.dw || g.st.dl) g.rec.d.c.all = [g.st.dw || 0, g.st.dl || 0];
  (g.slams || []).forEach(function(s){ g.rec.s.fin[s.slam][0]++; });
  (g.dslamN || []).forEach(function(n, i){ g.rec.d.fin[i][0] = n; });
}
function dblGold(g){ return (g.dmedals || []).filter(function(m){ return m.m === "金牌"; }).length; }
function homeOf(g){ return g.country0 || g.country; }
function medalCty(g, m){
  if(m.c) return m.c;
  return g.country0 && g.transferUntil && m.y * 52 + 28 < g.transferUntil - 26 ? g.country0 : g.country;
}
function fixHome(g){
  if(g.nation0 && !g.country0){ var c = D.COUNTRIES.filter(function(x){ return x.zh === g.nation0; })[0]; if(c) g.country0 = c.c; }
}
function mainRole(g){
  var rp = function(b){ return !b ? 0 : b === 1 ? 60 : b <= 10 ? 30 : b <= 50 ? 14 : b <= 100 ? 8 : b <= 300 ? 3 : 1; }, t = g.tt, d = g.dttL || {};
  var s = t.SLAM * 100 + t.FINALS * 40 + t.T1000 * 25 + t.T500 * 8 + t.T250 * 5 + (t.OLY || 0) * 40 + rp(g.best) + (g.st.wk1 || 0) * 0.5;
  var x = (g.dslams || 0) * 55 + (d.FINALS || 0) * 20 + dblGold(g) * 20 + (d.T1000 || 0) * 13 + (d.T500 || 0) * 4 + (d.T250 || 0) * 2.5 + rp(g.dbest) * 0.6 + (g.st.dwk1 || 0) * 0.25;
  return x > s ? "double" : "single";
}
function upsetBoost(g, ev, late, tier){
  var P = D.DOM, b = late || tier < 4 ? 0 : RN(g) * P.form, st = g.wStreak || 0;
  if(ev.lv === "T1000"){ var M = masters(g).won[ev.n] || 0; b += Math.min(P.sameMax, M * P.same) + Math.min(P.mMax, g.tt.T1000 * P.m); }
  if(st > P.st0) b += Math.min(P.stMax, (st - P.st0) * P.st);
  return b;
}
function seedFloor(field, r, rounds, seeds, myRank){
  if(!seeds || !myRank) return 0;
  var N = Math.pow(2, rounds), k = Math.min(seeds, N / Math.pow(2, r + 1)), th = field[0] - 1 + (field[1] - field[0] + 1) * k / N;
  return myRank <= th ? Math.floor(th) + 1 : 0;
}
function drawOpp(g, field, r, seeds, rounds, junior, myRank){
  var lb = seedFloor(field, r, rounds, seeds, myRank), lo = Math.max(field[0], lb), hi = field[1], best = hi, n = Math.min(64, Math.pow(2, r));
  for(var k = 0; k < n; k++){ var x = lo + R(g) * (hi - lo); if(x < best) best = x; }
  var rank = Math.max(1, Math.round(best));
  var ex = g.exStory, exHit = false;
  if(!junior && ex && !ex.done && ex.via === "nat" && g._nameIdx && R(g) < 0.3){
    var xi = g._nameIdx[ex.n], xr = xi === undefined ? null : g._rankOf[xi];
    if(xr && xr >= lo && xr <= hi && xr >= rank * 0.5 && xr <= rank * 1.6 && xr !== g.rank){ rank = xr; exHit = true; }
  }
  if(!exHit && !junior && g.h2h && g._rankOf && R(g) < 0.22){
    var known = [];
    for(var nm in g.h2h){ var ix = g._nameIdx[nm]; var rk = ix === undefined ? null : g._rankOf[ix]; if(rk && rk >= lo && rk <= hi && rk >= rank * 0.6 && rk <= rank * 1.4 && rk !== g.rank) known.push(rk); }
    if(known.length) rank = pick(g, known);
  }
  if(!junior && g.rank && rank === g.rank) rank += 1;
  var ovr = curve(junior ? D.JOVR_BY_RANK : D.OVR_BY_RANK, rank) + RN(g) * 1.2;
  var name, c, st;
  if(!junior){
    var npc = npcAtRank(g, rank);
    if(npc){ name = npc.n; c = npc.c; st = npc.st; if(npc.lg){ ovr = legendOvr(g, npc) + RN(g) * 0.8; var lgd = npc; } }
  }
  if(!name){ c = randCountry(g); name = uniqueName(g, c); }
  if(st === undefined){ st = 7; for(var q0 = 0, nm0 = g._nm || name; q0 < nm0.length; q0++) st = (st * 31 + nm0.charCodeAt(q0)) % 999983; }
  return { rank: rank, ovr: ovr, n: name, c: c, st: st, lg: !!(typeof lgd !== "undefined" && lgd && lgd.real), past: !!(typeof lgd !== "undefined" && lgd && lgd.past) };
}
function cName(code){ var c = countryOf(code); return c ? TC.nm(c) : code; }
function oppLabel(o){ return o.n + (o.rank ? Z("（#" + o.rank + "）", " (#" + o.rank + ")") : ""); }

function playEvent(g, ev){
  var L = D.LEVELS[ev.lv], women = g.gender === "f", w0 = g.st.w, l0 = g.st.l;
  var bo = ev.lv === "SLAM" && !women ? 5 : 3;
  var jun = !!L.junior;
  var rankNow = jun ? g.jrank : g.rank;
  var me = playerSide(g, false, null, ev.s, fillHit(g, ev) ? PREP : 0), mySt = playStyleNow(g), seedHit = null;
  var ms = 0, lostTo = null, lostStr = "", qual = false, qres = -1, finalStr = "", finalOpp = null, name0 = evName(g, ev);
  if(ev.entry === "q"){
    for(var q = 0; q < L.q; q++){
      var oq = drawOpp(g, L.qfield, q, 0, L.q, jun);
      var mq = simMatch(g, me, sideOf(oppAttrs(g, oq.ovr, oq.st), false), ev.s, 3, women, false);
      ms++; g.fatigue += 2.5;
      if(!jun) lastFive(g, mq.win);
      h2h(g, oq, mq.win); if(mq.win){ g.st.w++; g.st.yw++; } else { g.st.l++; lostTo = oq; lostStr = mq.str; qres = q; break; }
    }
    if(qres < 0) qual = true;
  }
  var res = 0;
  if(ev.entry !== "q" || qual){
    for(var r = 0; r < L.rounds; r++){
      var o = drawOpp(g, L.field, r, L.seeds, L.rounds, jun, rankNow);
      var late = ev.lv === "SLAM" && r >= L.rounds - 3, edge = 0;
      if(late) o.ovr += ((women ? D.SLAM_LATE_F : D.SLAM_LATE) || 0) + RN(g) * (women ? D.SLAM_FORM_F : D.SLAM_FORM) + Math.min(women ? D.HUNT_MAX_F : D.HUNT_MAX, g.tt.SLAM * (women ? D.HUNT_F : D.HUNT));
      else if(!jun && L.tier >= 4 && r >= L.rounds - 2) o.ovr += Math.min(1.5, (g.tt.T1000 + g.tt.T500 + g.tt.T250) * 0.04);
      if(women && ev.lv === "T1000" && r >= L.rounds - 3) o.ovr += D.M_LATE_F;
      if(!jun) o.ovr += upsetBoost(g, ev, late, L.tier);
      if(!jun) o.ovr -= traitForm(g, ev.lv, r, L.rounds - r, !g.rank || g.rank > o.rank);
      if(!jun && L.tier >= 4){ edge = styleEdge(mySt, oppStyle(g, o.st)); o.ovr -= edge * D.STYLE_EDGE * (late ? 1.5 : 1); }
      var m = simMatch(g, me, sideOf(oppAttrs(g, o.ovr, o.st), false), ev.s, bo, women, false);
      ms++; g.fatigue += bo === 5 ? 3.5 : 2.5;
      if(qual && ev.lv === "SLAM" && m.win && o.rank <= 32 && !seedHit) seedHit = o.n;
      if(late && edge && r >= L.rounds - 2) styleNote(g, ev, r, L.rounds, m.win, edge, o, mySt);
      if(!jun && (L.tier >= 4 || (L.tier === 3 && r >= L.rounds - 2))) drama(g, m, o, ev, bo);
      var tourLv = !jun && L.tier >= 4;
      var isFin = r === L.rounds - 1;
      if(tourLv) recMatch(g, "s", m.win, ev.lv, ev.s, o.rank, ev.slam, isFin);
      if(isFin && !m.win && ev.lv === "SLAM") runnerUp(g, "s", { s: ev.slam, y: g.year, a: Math.floor(ageOf(g)), o: o.n, r: m.str });
      if(!jun) lastFive(g, m.win);
      h2h(g, o, m.win, tourLv ? { lv: ev.lv, n: name0, left: L.rounds - r, s: m.str, fin: isFin, u: ev.s } : null); if(m.win){ g.st.w++; g.st.yw++; if(tourLv) g.st.tw = (g.st.tw || 0) + 1; if(o.lg && !g.flags.beatLegend) g.flags.beatLegend = { n: o.n, y: g.year, ev: evName(g, ev) }; res++; if(o.past && !g.flags.metPast){ g.flags.metPast = o.n; log(g, Z("😮 你在" + evName(g, ev) + "击败了「上一局的自己」" + o.n + "！", "😮 At " + evName(g, ev) + " you beat your past life, " + o.n + "!"), "upset", { hl: true }); } if(r === L.rounds - 1){ finalStr = m.str; finalOpp = o; }
        if(tourLv){
          var upset = !g.rank || g.rank > o.rank, dec = m.str.split(" ").length === bo;
          if(o.rank === 1 && g.rank !== 1) insight(g, "no1");
          if(upset && o.rank <= 10) spark(g, 0.2, ["srv","fh","bh","net","vari","mnt"], 0.5, "top", o.n);
          else if(upset && o.rank <= 50 && (!g.rank || g.rank > o.rank * 1.5)) spark(g, 0.12, ["srv","fh","bh","net","vari"], 0.4, "up", o.n);
          else if(dec) spark(g, 0.04, ["mnt","body"], 0.3, "dec", o.n);
        }
        if(!jun && o.rank <= 10 && (!g.rank || g.rank > 20)){ addPop(g, 2); 
          var was = g.tt.SLAM > 0 || (g.best && g.best <= 10), vet = ageOf(g) >= 30;
          log(g, Z("⚡ " + (!was ? "爆冷击败" : vet ? "宝刀未老！击败" : "王者归来！击败") + "世界第 " + o.rank + " 的 " + o.n + "：" + m.str, "⚡ " + (!was ? "Upset! You beat" : vet ? "Still got it! You beat" : "The champion is back! You beat") + " world No. " + o.rank + " " + o.n + ": " + m.str), "upset", { hl: true }); }
        else if(!jun && o.rank <= 400 && (!g.rank || g.rank > o.rank * 2) && R(g) < 0.4){ addPop(g, 0.5); g.upY = g.upY && g.upY.y === g.year ? g.upY : { y: g.year, n: 0 }; if(++g.upY.n <= 2) log(g, Z("⚡ 击败了世界第 " + o.rank + " 的 " + o.n + (g.rank ? "（比你高 " + (g.rank - o.rank) + " 位）" : "") + "：" + m.str, "⚡ Beat world No. " + o.rank + " " + o.n + (g.rank ? " (" + (g.rank - o.rank) + " spots above you)" : "") + ": " + m.str), "upset"); }
        g.wStreak = (g.wStreak || 0) + 1;
        var ms0 = g.st.maxStreak || 0; if(!jun && g.wStreak > ms0) g.st.maxStreak = g.wStreak;
        if(!jun && (g.wStreak === 5 ? !g.flags.streak5 : [10, 15, 20, 25, 30, 40, 50].indexOf(g.wStreak) >= 0 && (g.wStreak > ms0 || g.wStreak >= 20))){ if(g.wStreak === 5) g.flags.streak5 = g.year; log(g, Z("🔥 " + g.wStreak + " 连胜！", "🔥 " + g.wStreak + "-match win streak!"), "info", { hl: g.wStreak >= 10 }); }
        if(tourLv && !g.flags.firstTourWin){ g.flags.firstTourWin = 1; log(g, Z("🎉 职业生涯巡回赛正赛首胜！击败 " + o.n + " " + m.str, "🎉 First tour-level main-draw win! Beat " + o.n + " " + m.str), "info", { hl: true }); }
      } else { g.st.l++; g.wStreak = 0; if(tourLv) g.st.tl = (g.st.tl || 0) + 1; lostTo = o; lostStr = m.str;
        if(tourLv && o.rank <= 20 && (!g.rank || g.rank > o.rank) && m.str.split(" ").length === bo) spark(g, 0.15, ["srv","fh","bh","net","vari"], 0.4, "loss", o.n);
        break; }
    }
  }
  if(seedHit && res >= L.rounds - 4 && !g.flags.horse) g.flags.horse = { y: g.year, n: evName(g, ev), o: seedHit };
  if(ev.entry === "q" && !qual) g.wStreak = 0;
  g.st.ym += ms;
  if(g.p.sx) g.p.sx[ev.s] = (g.p.sx[ev.s] || 0) + ms * 0.004;
  var name = evName(g, ev), surfZh = surfNm(ev.s);
  g.scene = { lv: ev.lv, s: ev.s, n: name, w: absWeek(g), tier: L.tier, wks: ev.wks || 1, q: qual ? 1 : 0 };
  if(ev.pair) g.flags["pair" + g.year + ev.pair] = 1;
  var pts = 0, prize = 0, text, kind = "match", hl = false;
  var travel = L.travel * (1 + (D.SPEND.coach.opts[g.spend.coach].travel || 0)) * (ev.c === g.country ? 0.5 : 1);
  if(g.phase === "college" && !jun) travel *= 0.5;
  addMoney(g, -travel);
  if(ev.entry === "q" && !qual){
    pts = L.qpts[qres];
    prize = (L.qprize ? L.qprize[qres] : 0) * (women ? (D.WPRIZE_MULT[ev.lv] || 1) : 1);
    text = Z("🎾 " + name + "（" + surfZh + "）资格赛第 " + (qres + 1) + " 轮出局，负 " + oppLabel(lostTo) + " " + lostStr, "🎾 " + name + " (" + surfZh + "): lost in qualifying round " + (qres + 1) + " to " + oppLabel(lostTo) + " " + lostStr);
  } else {
    var tab = ptsTable(g, ev.lv);
    pts = tab[res] + (qual ? L.qbonus : 0);
    prize = L.prize ? L.prize[res] * (women ? (D.WPRIZE_MULT[ev.lv] || 1) : 1) : 0;
    var rd = roundZh(L.rounds, res);
    if(res === L.rounds){
      text = Z("🏆 " + name + "（" + surfZh + "）冠军！决赛 " + finalStr + " 胜 " + oppLabel(finalOpp), "🏆 " + name + " (" + surfZh + ") champion! Beat " + oppLabel(finalOpp) + " " + finalStr + " in the final");
      kind = "title"; hl = true;
      titleWon(g, ev, { o: finalOpp.n, s: finalStr });
      if(ev.lv === "SLAM") text = "🏆🎉 " + text.slice(3);
      if(surfMod(g, ev.s) >= 1.3 && !g.flags["sh" + ev.s]){ g.flags["sh" + ev.s] = 1; var hint = { clay: Z("教练说你在红土上滑步、拉锯都像回到了家。", "Coach says you slide and grind on clay like you were born there."), grass: Z("草地上的低平球好像天生适合你。", "Those low, skidding balls on grass just suit you."), hard: Z("硬地是你最舒服的场地。", "Hard courts are where you feel most at home."), indoor: Z("室内没有风，你的节奏感格外好。", "No wind indoors, and your rhythm is spot on.") }[ev.s]; if(hint) log(g, "💡 " + hint, "info"); }
    } else {
      text = Z("🎾 " + name + "（" + surfZh + "）" + (qual ? "资格赛突围，" : "") + (ev.wc ? "外卡参赛，" : "") + rd + "，负 " + oppLabel(lostTo) + " " + lostStr, "🎾 " + name + " (" + surfZh + "): " + (qual ? "through qualifying, " : "") + (ev.wc ? "wildcard, " : "") + rd + ", lost to " + oppLabel(lostTo) + " " + lostStr);
      if(ev.lv === "SLAM" && res >= 4){ hl = true; addPop(g, res >= 5 ? 4 : 2); }
    }
  }
  var amateur = g.phase === "college" || (g.flags.amateur && !jun);
  if(amateur) prize = 0;
  if(jun) prize = 0;
  if(pts > 0){ (jun ? g.jres : g.res).push({ a: absWeek(g), p: pts, lv: ev.lv }); }
  if(prize > 0){ addMoney(g, prize); g.st.prize += prize; addTaxable(g, prize); }
  smallJoys(g, ev, L, jun, pts, qual, res);
  text += (pts > 0 ? " · +" + Math.round(pts) + Z(" 分", " pts") : "") + (prize > 0 ? " · +" + fmtMoney(prize) : "");
  if(ev.lv === "SLAM"){ g.slamLast = { w: absWeek(g), s: ev.slam, r: ev.entry === "q" && !qual ? -1 : res, b: Math.max.apply(null, g.slamBest) }; g.slamBest[ev.slam] = Math.max(g.slamBest[ev.slam], ev.entry === "q" && !qual ? -1 : res); }
  var tier = 1;
  if(res === L.rounds && (ev.entry !== "q" || qual)){
    tier = ev.lv === "SLAM" ? 7 : (ev.lv === "T1000") ? 6 : (L.tier >= 4) ? 5 : (L.tier === 3) ? 4 : 3;
  } else if(ev.lv === "SLAM" && res >= 4) tier = res >= 6 ? 6 : 5;
  else if(L.tier >= 4 && res >= 3) tier = 4;
  else if(res >= 3) tier = 2;
  markMap(g, tier);
  var important = kind === "title" || hl || L.tier >= 4 || ev.big || ev.lv === "JSLAM" || ev.lv === "J500" || ev.special;
  if(important) log(g, text, kind, { hl: hl });
  else aggAdd(g, lvZh(g, ev.lv), g.st.w - w0, g.st.l - l0, pts, amateurPrize(g, jun, prize));
  if(ev.lv === "SLAM" && kind === "title") slamFeats(g);
  if(ev.lv === "T1000" && !jun) mastersFeats(g);
  if(!jun && res > 0) addPop(g, 0.08 * res * L.tier / 3);
  if(g.dbl && !jun && g.phase !== "college" && ev.lv !== "FINALS") playDoubles(g, ev);
  if(res === 0) g.lastLoss++; else g.lastLoss = 0;
  return ms;
}
function styleNote(g, ev, r, rounds, win, edge, o, mySt){
  var y = g.styY && g.styY.y === g.year ? g.styY : (g.styY = { y: g.year, n: 0 }); if(win !== (edge > 0) || y.n >= 2) return;
  y.n++; g.styN = (g.styN || 0) + 1;
  var st = playstyleNm(oppStyle(g, o.st)), rd = r === rounds - 1 ? Z("决赛", "final") : Z("半决赛", "semifinal"), nm = evName(g, ev), low = st.toLowerCase(), me = playstyleNm(mySt).toLowerCase();
  var T = win ? [["你的打法正好克制" + st + "的 " + o.n, "your game was a nightmare matchup for " + o.n + ", a " + low], [o.n + " 是" + st + "，偏偏最怕你这种球", o.n + " is a " + low + ", exactly the type who hates playing you"], ["教练赛前只说了一句：「" + st + "，照你平时的打就行。」", "your coach kept it short: \"" + st + ". Just play your game.\""]]
    : [["" + o.n + " 的" + st + "打法正好克制你，怎么打都别扭", o.n + ", a " + low + ", was a nightmare matchup. Nothing felt right"], ["又是" + st + "，又是这种输法。你在想是不是该练点别的了", "another " + low + ", another loss like this. Maybe it's time to train something new"], ["" + o.n + " 一直把球送到你最难受的地方", o.n + " kept putting the ball exactly where a " + me + " hates it"]];
  var t = T[g.styN % 3];
  log(g, Z("⚔️ " + nm + rd + "：" + t[0] + (/」$/.test(t[0]) ? "" : "。"), "⚔️ " + nm + " " + rd + ": " + t[1] + (/[."]$/.test(t[1]) ? "" : ".")), "match");
}
function drama(g, m, o, ev, bo){
  var sets = m.str.split(" ").map(function(s){ var x = s.replace(/[\[\]]/g, "").replace(/\(.*\)/, "").split("-"); return [Number(x[0]), Number(x[1]), /\(|\[/.test(s)]; });
  if(!sets.length) return;
  var name = evName(g, ev), last = sets[sets.length - 1], decider = sets.length === bo;
  if(m.win){
    if(bo === 5 && sets.length === 5 && sets[0][0] < sets[0][1] && sets[1][0] < sets[1][1]){ addPop(g, 2); log(g, Z("💥 " + name + "：0-2 落后，连扳三盘大逆转 " + o.n + "！" + m.str, "💥 " + name + ": down two sets, you came back to beat " + o.n + "! " + m.str), "upset", { hl: true }); return; }
    if(decider && last[2] && R(g) < 0.35){ addAttr2(g, "mnt", 0.3); log(g, Z("😤 " + name + "：决胜盘抢七险胜 " + o.n + "，" + m.str, "😤 " + name + ": edged " + o.n + " in a deciding-set tiebreak, " + m.str), "upset", { hl: ev.lv === "SLAM" }); return; }
    if(sets[0][0] < sets[0][1] && R(g) < 0.1) log(g, Z("↩️ " + name + "：先丢一盘后逆转 " + o.n + "，" + m.str, "↩️ " + name + ": dropped the first set, came back to beat " + o.n + ", " + m.str), "match");
  } else if(o.rank && o.rank <= 20 && (!g.rank || g.rank > o.rank * 3) && decider && R(g) < 0.7){
    addPop(g, 0.6);
    log(g, Z("😮 差一点！" + name + "把世界第 " + o.rank + " 的 " + o.n + " 拖进决胜盘才惜败：" + m.str, "😮 So close! At " + name + " you took world No. " + o.rank + " " + o.n + " to a decider before falling: " + m.str), "upset");
  }
}
function addAttr2(g, k, d){ raiseAttr(g, k, d); }
function smallJoys(g, ev, L, jun, pts, qual, res){
  if(jun) return;
  var f = g.flags, y = g.year;
  var first = function(k, text){ if(!f[k]){ f[k] = y; log(g, "🎉 " + text, "info", { hl: true }); } };
  if(pts > 0) first("firstPoint", Z("拿到了职业生涯第一个 ATP/WTA 积分，世界排名上终于有了你的名字。", "Your first ATP/WTA ranking point. Your name is finally on the world rankings.").replace("ATP/WTA", g.gender === "f" ? "WTA" : "ATP"));
  if(qual) first("firstQual", Z("第一次从资格赛突围，打进" + L.zh.replace(/^ITF /, "") + "正赛。", "First time through qualifying, into " + (/^(ITF )?M/.test(TC.nm(L)) ? "an " : "a ") + TC.nm(L).replace(/^ITF /, "") + " main draw."));
  if(ev.lv === "SLAM" && (ev.entry === "main" || qual)) first("firstSlam", Z("第一次站上大满贯正赛的赛场：" + evName(g, ev) + "。", "Your first Grand Slam main draw: " + evName(g, ev) + "."));
  if(res === L.rounds && (ev.entry !== "q" || qual)){
    if(ev.lv === "M25" || ev.lv === "M15") first("firstITF", Z("职业生涯第一个冠军！奖杯不大，但你把它摆在了床头。", "Your first pro title! Small trophy, but it sits right by your bed."));
    if(/^CH/.test(ev.lv)) first("firstCH", Z("第一个" + (g.gender === "f" ? "WTA125 / ITF 高级别" : "挑战赛") + "冠军，你离巡回赛又近了一步。", "First " + (g.gender === "f" ? "WTA125 / top-tier ITF" : "Challenger") + " title. One step closer to the tour."));
    if(L.tier >= 4 && ev.lv !== "SLAM") first("firstTour", Z("第一个巡回赛冠军！这一天你会记很久。", "First tour title! You'll remember this day for a long time."));
  }
  [[10000, Z("累计奖金突破 $10,000，第一次靠打球付清了一整个月的开销。", "Career prize money passes $10,000. For the first time, tennis paid a whole month's bills.")], [100000, Z("累计奖金突破 $100,000。", "Career prize money passes $100,000.")], [1000000, Z("累计奖金突破 $1,000,000，你成了百万奖金俱乐部的一员。", "Career prize money passes $1,000,000. Welcome to the millionaires' club.")], [10000000, Z("累计奖金突破 $10,000,000。", "Career prize money passes $10,000,000.")]].forEach(function(m){
    if(g.st.prize >= m[0] && !f["prize" + m[0]]){ f["prize" + m[0]] = y; log(g, "💰 " + m[1], "money", { hl: m[0] >= 1000000 }); }
  });
}
function amateurPrize(g, jun, prize){ return (jun || g.phase === "college" || (g.flags.amateur && !jun)) ? 0 : prize; }
function aggAdd(g, lv, w, l, pts, prize){
  var a = g.agg; if(!a){ a = g.agg = { m: Math.floor(g.wk * 12 / 52), n: 0, w: 0, l: 0, pts: 0, prize: 0, lv: {} }; }
  a.n++; a.w += w; a.l += l; a.pts += pts; a.prize += prize; a.lv[lv] = (a.lv[lv] || 0) + 1;
}
function aggFlush(g){
  var a = g.agg; if(!a) return; g.agg = null;
  var kinds = Object.keys(a.lv).map(function(k){ return k + (a.lv[k] > 1 ? "×" + a.lv[k] : ""); }).join(Z("、", ", "));
  log(g, Z("📋 " + (a.m + 1) + " 月其他比赛：" + a.n + " 站（" + kinds + "），" + a.w + " 胜 " + a.l + " 负" + (a.pts > 0 ? " · +" + Math.round(a.pts) + " 分" : "") + (a.prize > 0 ? " · +" + fmtMoney(a.prize) : ""),
    "📋 Other events in " + (D.monthName ? D.monthName(a.m) : "month " + (a.m + 1)) + ": " + a.n + " (" + kinds + "), " + a.w + "-" + a.l + (a.pts > 0 ? " · +" + Math.round(a.pts) + " pts" : "") + (a.prize > 0 ? " · +" + fmtMoney(a.prize) : "")), "match");
}
function roundZh(rounds, res){
  var left = rounds - res;
  if(left === 1) return Z("决赛", "final");
  if(left === 2) return Z("四强", "semifinal");
  if(left === 3) return Z("八强", "quarterfinal");
  if(left === 4) return Z("16 强", "round of 16");
  return Z("第 " + (res + 1) + " 轮", "round " + (res + 1));
}
function pushWin(g, w){
  g.wins = g.wins || []; w.a = Math.floor(ageOf(g)); g.wins.push(w);
  if(g.wins.length > 400){ for(var i = 0; i < g.wins.length; i++) if(!/^(SLAM|FINALS|T1000|T500|T250|JSLAM)$/.test(g.wins[i].lv)) break; g.wins.splice(i < g.wins.length ? i : 0, 1); }
}
function titleWon(g, ev, det){
  var lv = ev.lv, L = D.LEVELS[lv];
  if(!L.kid && !L.college){ var w = { n: lv === "JSLAM" ? D.SLAM_ZH[ev.slam] : ev.n, lv: lv, y: g.year, c: ev.c || null }; if(L.tier >= 4 || lv === "JSLAM"){ w.o = det.o; w.s = det.s; } pushWin(g, w); }
  if(!L.junior && L.tier >= 4){ g.wonEv = g.wonEv || {}; g.wonEv[ev.n] = g.year; }
  if(lv === "SLAM"){
    g.tt.SLAM++; g.slams.push({ y: g.year, n: evName(g, ev), slam: ev.slam }); g.fx = "slam";
    addPop(g, 12);
  } else if(lv === "T1000"){ g.tt.T1000++; addPop(g, 5); }
  else if(lv === "T500"){ g.tt.T500++; addPop(g, 3); }
  else if(lv === "T250"){ g.tt.T250++; addPop(g, 2); }
  else if(/^CH/.test(lv)){ g.tt.CH++; addPop(g, 0.6); }
  else if(lv === "M25" || lv === "M15"){ g.tt.ITF++; addPop(g, 0.2); }
  else if(lv === "JSLAM"){
    g.tt.JSLAM++; addPop(g, 4);
    g.jwc = g.jwc || {}; g.jwc[(g.year + 1) + "_" + ev.slam] = 1;
    log(g, Z("🎟 作为青少年冠军，你拿到了明年" + slamNm(g, ev.slam) + "成年组的资格赛外卡。", "🎟 As junior champion you earn a wildcard into next year's " + slamNm(g, ev.slam) + " qualifying."), "info", { hl: true });
  }
  else if(L.junior){ g.tt.J++; addPop(g, lv === "J500" ? 1 : 0.2); }
  var tt = g.tt, tour = tt.SLAM + tt.FINALS + tt.T1000 + tt.T500 + tt.T250;
  if(lv === "SLAM" && tt.SLAM === 1) insight(g, "slam");
  else if(lv === "T1000" && tt.T1000 === 1) insight(g, "t1000");
  else if((lv === "T250" || lv === "T500") && tour === 1) insight(g, "tour");
  else if(/^CH/.test(lv) && tt.CH === 1) insight(g, "ch");
}
function goldCheck(g){
  if(g.flags.careerGold || !g.tt.OLY || !g.flags.careerSlam) return;
  g.flags.careerGold = g.year; log(g, Z("🥇💎 金满贯！四大满贯的冠军加上奥运金牌，你的奖杯柜完整了。", "🥇💎 Career Golden Slam! All four majors plus Olympic gold."), "title", { hl: true });
}
function masters(g, dbl){
  var cal = calOf(g), all = [], won = {}, en = {};
  Object.keys(cal).forEach(function(k){ var c = cal[k]; if(c.lv === "T1000" && all.indexOf(c.n) < 0){ all.push(c.n); en[c.n] = c.nEn || c.n; } });
  (g.wins || []).forEach(function(w){ if(w.lv === "T1000" && !w.d === !dbl && all.indexOf(w.n) >= 0) won[w.n] = (won[w.n] || 0) + 1; });
  return { all: all, won: won, en: en, n: Object.keys(won).length };
}
function mastersNm(g){ return g.gender === "f" ? Z("金皇冠", "Career Golden 1000s") : Z("金大师", "Career Golden Masters"); }
function mastersFeats(g){
  var y = g.year, M = masters(g), has = function(n){ return (g.wins || []).some(function(w){ return w.lv === "T1000" && !w.d && w.y === y && w.n === n; }); };
  if(has("印第安维尔斯") && has("迈阿密") && !g.flags["sun" + y]){ g.flags["sun" + y] = 1; g.st.sun = (g.st.sun || 0) + 1; log(g, Z("☀️ 阳光双冠！同一年拿下印第安维尔斯和迈阿密。", "☀️ Sunshine Double! Indian Wells and Miami in the same year."), "title", { hl: true }); }
  if(M.n === M.all.length && !g.flags.masters){ g.flags.masters = y; log(g, Z("👑 " + mastersNm(g) + "！全部 " + M.all.length + " 站 1000 赛的冠军，你都拿到了。", "👑 " + mastersNm(g) + "! You've won every one of the " + M.all.length + " 1000-level events."), "title", { hl: true }); }
  else if(M.n === M.all.length - 1 && !g.flags.masters1){ g.flags.masters1 = y; var left = M.all.filter(function(n){ return !M.won[n]; })[0]; log(g, Z("👀 离「" + mastersNm(g) + "」只差一站：" + left + "。", "👀 One event away from the " + mastersNm(g) + ": " + M.en[left] + "."), "info", { hl: true }); }
}
function slamFeats(g){
  var y = g.year, thisY = g.slams.filter(function(s){ return s.y === y; }), seen = {}, all = {};
  thisY.forEach(function(s){ seen[s.slam] = 1; });
  g.slams.forEach(function(s){ all[s.slam] = 1; });
  var nY = Object.keys(seen).length;
  if(nY === 4 && !g.flags["cal" + y]){
    g.flags["cal" + y] = 1; g.st.calSlam = (g.st.calSlam || 0) + 1;
    log(g, Z("🌟 年度全满贯！" + y + " 年，你一个人包揽了四大满贯。", "🌟 Calendar Grand Slam! In " + y + " you won all four Slams."), "title", { hl: true });
    if(g.medals.some(function(m){ return m.y === y && m.m === "金牌"; })){ g.st.golden = 1; log(g, Z("🥇🌟 年度金满贯！同一年拿下四大满贯和奥运金牌，网球史上最难的成就。", "🥇🌟 Calendar Golden Slam! All four Slams plus Olympic gold in one year, the hardest feat in tennis."), "title", { hl: true }); }
  } else if(thisY.length === 2 || thisY.length === 3) log(g, Z("🔥 本赛季第 " + thisY.length + " 座大满贯！", "🔥 Slam No. " + thisY.length + " this season!"), "title", { hl: true });
  if(Object.keys(all).length === 4 && !g.flags.careerSlam){ g.flags.careerSlam = y; log(g, Z("💎 职业全满贯！四大满贯的冠军，你都拿到了。", "💎 Career Grand Slam! You've won all four majors."), "title", { hl: true }); goldCheck(g); }
}
function eraChamp(g, cal){
  var isS = cal.lv === "SLAM";
  if(isS ? g.slams.some(function(s){ return s.y === g.year && s.slam === cal.slam; }) : g.flags["fw" + g.year]) return;
  var best = null, bestV = -1e9;
  for(var r = 1; r <= 12; r++){
    var n = npcAtRank(g, r); if(!n) continue;
    var v = (n.lg ? legendOvr(g, n) : curve(D.OVR_BY_RANK, r)) + RN(g) * 1.6;
    if(v > bestV){ bestV = v; best = n; }
  }
  if(!best) return;
  g.champs = g.champs || {};
  var c = g.champs[best.n] || (g.champs[best.n] = { c: best.c, s: 0, f: 0, lg: best.lg && best.real ? 1 : 0 });
  if(isS){ c.s++; c.y = g.year; } else c.f++;
}
function markMap(g, tier){
  var seg = segOf(g.wk), key = g.year * 10 + seg;
  var last = g.map[g.map.length - 1];
  if(last && last.k === key){ if(tier > last.t) last.t = tier; }
  else g.map.push({ k: key, y: g.year, s: seg, t: tier });
}

function playDoubles(g, ev, only){
  var L = D.LEVELS[ev.lv]; if(!L.rounds) return;
  var r = Math.min(g.drank || 99999, (g.rank || 99999) * 1.3);
  if(r > L.cut * 1.6 && !(L.tier <= 2)) return;
  if(only){
    addMoney(g, -L.travel * 0.8 * (ev.c === g.country ? 0.5 : 1));
    if(ev.pair) g.flags["pair" + g.year + ev.pair] = 1;
    g.scene = { lv: ev.lv, s: ev.s, n: evName(g, ev) + Z(" 双打", " doubles"), w: absWeek(g), tier: L.tier, wks: ev.wks || 1 };
  }
  var exDbl = g.exStory && !g.exStory.done && g.exStory.via === "dbl" && g.partner && g.partner.n === g.exStory.n;
  if(!g.partner || (!exDbl && R(g) < 0.08)){
    var prOvr = clamp(curve(D.OVR_BY_RANK, Math.max(1, Math.min(r, 3000))) + RN(g) * 1.2 + D.DBL.mate * clamp((40 - r) / 40, 0, 1), 50, D.DBL.cap);
    var pc = randCountry(g);
    g.partner = { n: uniqueName(g, pc), c: pc, ovr: prOvr, chem: RN(g) };
    if(TC.life && TC.life.mate) TC.life.mate(g);
  }
  var pa = oppAttrs(g, g.partner.ovr + g.partner.chem, undefined);
  var me = playerSide(g, true, pa, ev.s, fillHit(g, ev) ? PREP : 0);
  var rounds = Math.max(3, L.rounds - 1), res = 0, lost = null, ls = "";
  var field = [Math.max(1, Math.round(L.field[0] * 0.7)), L.field[1]];
  for(var i = 0; i < rounds; i++){
    var o = drawOpp(g, field, i, false, rounds, false);
    var oa = oppAttrs(g, o.ovr + (L.tier >= 5 ? D.DBL.big : D.DBL.opp) + (only ? D.DBL.only : 0), o.st);
    var m = simMatch(g, me, sideOf(oa, true), ev.s, 3, g.gender === "f", true);
    g.fatigue += 1.5;
    if(L.tier >= 4) recMatch(g, "d", m.win, ev.lv, ev.s, o.rank, ev.slam, i === rounds - 1);
    if(i === rounds - 1 && !m.win && ev.lv === "SLAM") runnerUp(g, "d", { s: ev.slam, y: g.year, a: Math.floor(ageOf(g)), p: g.partner.n, r: m.str });
    ls = m.str;
    if(m.win){ res++; g.st.dw = (g.st.dw || 0) + 1; } else { g.st.dl = (g.st.dl || 0) + 1; lost = o; ls = m.str; break; }
  }
  if(only){ g.st.ym += res + 1; markMap(g, res === rounds ? (L.tier >= 4 ? 5 : 3) : res >= 2 ? 2 : 1); }
  var tab = ptsTable(g, ev.lv);
  var pts = tab[Math.min(tab.length - 1, res + (L.rounds - rounds))] * (res === 0 ? 0 : 1);
  if(res === rounds) pts = tab[L.rounds];
  var prize = L.prize ? L.prize[Math.min(L.rounds, res + (L.rounds - rounds))] * 0.12 : 0;
  if(g.phase === "college") prize = 0;
  if(pts > 0) g.dres.push({ a: absWeek(g), p: pts });
  pairAdd(g, pts);
  if(ev.lv === "SLAM"){ g.dslamBest = g.dslamBest || [-1,-1,-1,-1]; g.dslamBest[ev.slam] = Math.max(g.dslamBest[ev.slam], res + (L.rounds - rounds)); }
  if(prize > 0){ addMoney(g, prize); g.st.prize += prize; addTaxable(g, prize); }
  var name = evName(g, ev);
  if(res === rounds){
    g.dtt++; g.dttL = g.dttL || {}; g.dttL[ev.lv] = (g.dttL[ev.lv] || 0) + 1; if(ev.lv === "SLAM"){ g.dslams++; addPop(g, 5); if(g.dblMode === "double") g.fx = "slam"; g.dslamN = g.dslamN || [0,0,0,0]; g.dslamN[ev.slam]++; }
    pushWin(g, { n: ev.n, lv: ev.lv, y: g.year, c: ev.c || null, d: 1, p: g.partner.n, s: ls });
    if(exDbl) exResolve(g, "dbl");
    log(g, Z("🏆 " + name + " 双打冠军（搭档 " + g.partner.n + "）", "🏆 " + name + " doubles champion (with " + g.partner.n + ")") + (pts ? " · +" + Math.round(pts) + Z(" 分", " pts") : "") + (prize ? " · +" + fmtMoney(prize) : ""), "title", { hl: ev.lv === "SLAM" || ev.lv === "T1000" });
  } else if(res >= 2 && L.tier >= 3){
    log(g, Z("👥 " + name + " 双打" + roundZh(rounds, res) + "（搭档 " + g.partner.n + "）", "👥 " + name + " doubles " + roundZh(rounds, res) + " (with " + g.partner.n + ")"), "match", { hl: only && ev.lv === "SLAM" && res >= 3 });
  } else if(only){
    aggAdd(g, lvZh(g, ev.lv) + Z("双打", " doubles"), res, 1, pts, prize);
  }
}

function playNat(g){
  var age = ageOf(g), me = playerSide(g, false), res = 0, lost = null, ls = "", fs = "";
  var rounds = 4;
  for(var r = 0; r < rounds; r++){
    var ovr = 32 + D.OPP_SHIFT + (age - 12) * 6 + r * 3.5 + RN(g) * 4;
    var c = g.country;
    var o = { n: uniqueName(g, c), ovr: ovr };
    var m = simMatch(g, me, sideOf(oppAttrs(g, ovr), false), "hard", 3, g.gender === "f", false);
    g.fatigue += 2;
    if(m.win){ res++; fs = m.str; } else { lost = o; ls = m.str; break; }
  }
  addMoney(g, -D.LEVELS.NAT.travel);
  var u = age < 14 ? "U14" : "U16";
  g.scene = { lv: "NAT", s: "hard", n: TC.rt(g, Z("全国青少年赛 ", "National Juniors ")) + u, w: absWeek(g), tier: 1, wks: 1 };
  if(res === rounds){ g.tt.NAT++; log(g, Z("🏅 全国青少年赛 " + u + " 冠军！决赛 " + fs, "🏅 National Juniors " + u + " champion! Final: " + fs), "title", { hl: true }); markMap(g, 3); addPop(g, 0.3); }
  else { log(g, Z("🎾 全国青少年赛 " + u + " " + roundZh(rounds, res) + "，负 " + lost.n + " " + ls, "🎾 National Juniors " + u + " " + roundZh(rounds, res) + ", lost to " + lost.n + " " + ls), "match"); markMap(g, res >= 2 ? 2 : 1); }
}

function collegeWeek(g){
  var wk = g.wk, C = g.college, ovr = ovrOf(g.p.a);
  C.ita = clamp(Math.round(450 * (1 - phi((ovr - 66 - D.OPP_SHIFT) / 4.5))), 1, 500);
  if(wk >= 3 && wk <= 17 && R(g) < 0.85){
    g.scene = { lv: "NCAA", s: wk < 9 ? "indoor" : "hard", n: Z("NCAA 大学团体赛", "NCAA dual match"), w: absWeek(g), tier: 2, wks: 1 };
    var o = 63 + D.OPP_SHIFT + 4.5 * RN(g) + C.team;
    var m = simMatch(g, playerSide(g, false), sideOf(oppAttrs(g, o), false), wk < 9 ? "indoor" : "hard", 3, g.gender === "f", false);
    g.fatigue += 2;
    if(m.win){ C.w++; g.st.w++; } else { C.l++; g.st.l++; }
    if(wk === 17){ log(g, Z("🎓 大学常规赛季结束：单打 " + C.w + " 胜 " + C.l + " 负，ITA 排名 #" + C.ita, "🎓 College regular season over: " + C.w + "-" + C.l + " in singles, ITA rank #" + C.ita), "match"); markMap(g, 2); }
    return true;
  }
  if(wk === 20){
    g.scene = { lv: "NCAA", s: "hard", n: Z("NCAA 全美大学锦标赛", "NCAA Championships"), w: absWeek(g), tier: 3, wks: 1 };
    var res = 0, lost = null, ls = "", fs = "";
    for(var r = 0; r < 6; r++){
      var best = -99; for(var k = 0; k < Math.pow(2, r); k++){ best = Math.max(best, 64 + D.OPP_SHIFT + 4.5 * RN(g)); }
      var m2 = simMatch(g, playerSide(g, false), sideOf(oppAttrs(g, best), false), "hard", 3, g.gender === "f", false);
      g.fatigue += 2;
      if(m2.win){ res++; fs = m2.str; } else { ls = m2.str; break; }
    }
    if(res === 6){
      g.tt.NCAA++; g.wcUso = g.year; addPop(g, 4);
      log(g, Z("🏆 NCAA 全美大学单打冠军！决赛 " + fs + "，获得美网外卡", "🏆 NCAA singles champion! Final: " + fs + ". You earn a US Open wildcard"), "title", { hl: true }); markMap(g, 4);
    } else log(g, Z("🎓 NCAA 单打锦标赛" + roundZh(6, res) + "（" + ls + "）", "🎓 NCAA singles championships: " + roundZh(6, res) + " (" + ls + ")"), "match");
    return true;
  }
  return false;
}

function playFinals(g){
  var top = []; for(var r = 1; r <= 9 && top.length < 7; r++){ if(r !== g.rank) top.push(r); }
  var me = playerSide(g, false, null, "indoor"), wins = 0, women = g.gender === "f";
  g.scene = { lv: "FINALS", s: "indoor", n: Z("年终总决赛", "Year-End Finals"), w: absWeek(g), tier: 6, wks: 1 };
  var group = [top[RI(g,0,1)], top[RI(g,2,3)], top[RI(g,4,6)]];
  var lines = [];
  group.forEach(function(rk){
    var o = drawOpp(g, [rk, rk], 0, false, 1, false);
    var m = simMatch(g, me, sideOf(oppAttrs(g, o.ovr, o.st), false), "indoor", 3, women, false);
    recMatch(g, "s", m.win, "FINALS", "indoor", o.rank); lastFive(g, m.win);
    h2h(g, o, m.win, { lv: "FINALS", n: Z("年终总决赛", "Year-End Finals"), left: 0, s: m.str, u: "indoor" }); if(m.win){ wins++; g.st.w++; g.st.tw = (g.st.tw || 0) + 1; } else g.st.l++, g.st.tl = (g.st.tl || 0) + 1;
    lines.push((m.win ? Z("胜 ", "W ") : Z("负 ", "L ")) + o.n);
  });
  var pts = wins * 200, prize = 330000 + wins * 400000, res = "小组赛出局";
  if(wins >= 2){
    var sf = drawOpp(g, [1, 4], 0, false, 1, false);
    var m1 = simMatch(g, me, sideOf(oppAttrs(g, sf.ovr, sf.st), false), "indoor", 3, women, false);
    recMatch(g, "s", m1.win, "FINALS", "indoor", sf.rank); lastFive(g, m1.win); h2h(g, sf, m1.win, { lv: "FINALS", n: Z("年终总决赛", "Year-End Finals"), left: 2, s: m1.str, u: "indoor" });
    if(m1.win){
      pts += 400; prize += 1100000; g.st.w++; g.st.tw = (g.st.tw || 0) + 1;
      var f = drawOpp(g, [1, 3], 0, false, 1, false);
      var m2 = simMatch(g, me, sideOf(oppAttrs(g, f.ovr, f.st), false), "indoor", 3, women, false);
      recMatch(g, "s", m2.win, "FINALS", "indoor", f.rank, 0, true); lastFive(g, m2.win); h2h(g, f, m2.win, { lv: "FINALS", n: Z("年终总决赛", "Year-End Finals"), left: 1, s: m2.str, u: "indoor" });
      if(m2.win){ pts += 500; prize += 1600000; g.st.w++; g.st.tw = (g.st.tw || 0) + 1; res = "冠军"; g.tt.FINALS++; addPop(g, 6); markMap(g, 6); g.flags["fw" + g.year] = 1; var fc = calOf(g)[g.wk]; pushWin(g, { n: "年终总决赛", lv: "FINALS", y: g.year, c: fc ? fc.c : null, o: f.n, s: m2.str }); }
      else { g.st.l++, g.st.tl = (g.st.tl || 0) + 1; res = "亚军"; markMap(g, 5); }
    } else { g.st.l++, g.st.tl = (g.st.tl || 0) + 1; res = "四强"; markMap(g, 5); }
  } else markMap(g, 4);
  g.res.push({ a: absWeek(g), p: pts, lv: "FINALS" });
  addMoney(g, prize); g.st.prize += prize; addTaxable(g, prize);
  var resEn = { "冠军": "champion", "亚军": "runner-up", "四强": "semifinal", "小组赛出局": "out in the group stage" }[res];
  log(g, (res === "冠军" ? "🏆 " : "🎾 ") + Z("年终总决赛" + res + "（小组赛 " + lines.join("、") + "）· +" + pts + " 分 · +" + fmtMoney(prize), "Year-End Finals " + resEn + " (group: " + lines.join(", ") + ") · +" + pts + " pts · +" + fmtMoney(prize)), res === "冠军" ? "title" : "match", { hl: true });
}
function curR(g){ return g.dblMode === "double" ? g.drank : g.rank; }
function curBest(g){ return g.dblMode === "double" ? g.dbest : g.best; }
function playsDbl(g){ return g.phase === "pro" && !!g.drank && (g.dblMode === "double" || !!g.dbl); }
function dblMatch(g, me, field, r, rounds, surf, lv, final){
  var o = drawOpp(g, field, r, false, rounds, false);
  var m = simMatch(g, me, sideOf(oppAttrs(g, o.ovr + D.DBL.big + (g.dblMode === "double" ? D.DBL.only : 0), o.st), true), surf, 3, g.gender === "f", true);
  recMatch(g, "d", m.win, lv, surf, o.rank, 0, final); if(m.win) g.st.dw = (g.st.dw || 0) + 1; else g.st.dl = (g.st.dl || 0) + 1;
  return m;
}
function pairAdd(g, pts){
  if(!g.pairY || g.pairY.y !== g.year) g.pairY = { y: g.year, p: {} };
  var P = g.partner, x = g.pairY.p[P.n] || (g.pairY.p[P.n] = { pts: 0 }); x.pts += Math.round(pts || 0); x.c = P.c; x.ovr = P.ovr; x.chem = P.chem || 0;
}
function bestPair(g){
  var q = g.pairY && g.pairY.y === g.year ? g.pairY.p : {}, b = null;
  for(var n in q) if(!b || q[n].pts > b.pts) b = { n: n, c: q[n].c, ovr: q[n].ovr, chem: q[n].chem, pts: q[n].pts };
  return b || g.partner;
}
function playDblFinals(g){
  if(!g.partner){ var pc = randCountry(g); g.partner = { n: uniqueName(g, pc), c: pc, ovr: clamp(curve(D.OVR_BY_RANK, Math.max(1, g.drank)) + D.DBL.mate, 50, D.DBL.cap), chem: RN(g) }; }
  var P = bestPair(g), me = playerSide(g, true, oppAttrs(g, P.ovr + (P.chem || 0), undefined), "indoor"), wins = 0, res = 0, m = null;
  if(!g.scene || g.scene.w !== absWeek(g)) g.scene = { lv: "FINALS", s: "indoor", n: Z("年终总决赛 双打", "Year-End Finals doubles"), w: absWeek(g), tier: 6, wks: 1 };
  for(var i = 0; i < 3; i++) if(dblMatch(g, me, [1, 16], 0, 1, "indoor", "FINALS", false).win) wins++;
  var pts = wins * 200, prize = 330000 + wins * 400000;
  if(wins >= 2){
    res = 1; m = dblMatch(g, me, [1, 8], 0, 1, "indoor", "FINALS", false);
    if(m.win){ res = 2; pts += 400; prize += 1100000; m = dblMatch(g, me, [1, 6], 0, 1, "indoor", "FINALS", true); if(m.win){ res = 3; pts += 500; prize += 1600000; } }
  }
  prize = Math.round(prize * 0.12); g.dres.push({ a: absWeek(g), p: pts }); addMoney(g, prize); g.st.prize += prize; addTaxable(g, prize);
  if(res === 3){
    var fc = calOf(g)[g.wk]; g.dtt++; g.dttL = g.dttL || {}; g.dttL.FINALS = (g.dttL.FINALS || 0) + 1; addPop(g, 3);
    pushWin(g, { n: "年终总决赛", lv: "FINALS", y: g.year, c: fc ? fc.c : null, d: 1, p: P.n, s: m.str });
  }
  markMap(g, res === 3 ? 6 : res ? 5 : 4);
  var rz = ["小组赛出局", "四强", "亚军", "冠军"][res], re = ["out in the group stage", "semifinal", "runner-up", "champions"][res];
  log(g, (res === 3 ? "🏆 " : "👥 ") + Z("年终总决赛双打" + rz + "（搭档 " + P.n + (P.pts ? "，今年合拿 " + P.pts + " 分" : "") + "，小组赛 " + wins + " 胜 " + (3 - wins) + " 负）· +" + pts + " 分 · +" + fmtMoney(prize), "Year-End Finals doubles: " + re + " (with " + P.n + (P.pts ? ", " + P.pts + " pts together this year" : "") + ", group " + wins + "–" + (3 - wins) + ") · +" + pts + " pts · +" + fmtMoney(prize)), res === 3 ? "title" : "match", { hl: true });
}
function olyMate(g){
  if(g.partner && g.partner.c === g.country) return { n: g.partner.n, c: g.country, ovr: g.partner.ovr };
  for(var r = 1; r <= 600; r++){
    var o = r === g.rank ? null : npcAtRank(g, r);
    if(o && o.c === g.country && !o.lg) return { n: o.n, c: g.country, ovr: clamp(curve(D.OVR_BY_RANK, r) + D.DBL.mate, 50, D.DBL.cap), r: r };
  }
  return { n: uniqueName(g, g.country), c: g.country, ovr: curve(D.OVR_BY_RANK, 400) + D.DBL.mate };
}
function playDblOlympics(g, mate){
  var oy = olyOf(g.year) || { n: Z("奥运会", "Olympics"), s: "hard" }, me = playerSide(g, true, oppAttrs(g, mate.ovr, undefined), oy.s), res = 0, m = null, medal = null;
  if(!g.scene || g.scene.w !== absWeek(g)) g.scene = { lv: "OLY", s: oy.s, n: Z(g.year + " 年" + oy.n + " 双打", g.year + " " + oy.n + " doubles"), w: absWeek(g), tier: 6, wks: 1 };
  for(var r = 0; r < 5; r++){ m = dblMatch(g, me, [1, 80], r, 5, oy.s, "OLY", r === 4); if(!m.win) break; res++; }
  if(res === 5) medal = "金牌"; else if(res === 4) medal = "银牌"; else if(res === 3){ m = dblMatch(g, me, [3, 20], 0, 1, oy.s, "OLY", false); if(m.win) medal = "铜牌"; }
  if(medal){
    (g.dmedals = g.dmedals || []).push({ y: g.year, m: medal, a: Math.floor(ageOf(g)), p: mate.n, s: m.str, c: g.country }); addPop(g, medal === "金牌" ? 7 : 4); markMap(g, 6); if(medal === "金牌" && g.dblMode === "double") g.fx = "slam";
    log(g, "🥇 " + Z(oy.n + "网球双打" + medal + "！（搭档 " + mate.n + "）", oy.n + ": doubles " + medalNm(medal) + " medal! (with " + mate.n + ")"), "title", { hl: true });
  } else log(g, "👥 " + Z(oy.n + "双打：" + (res === 3 ? "第四名" : roundZh(5, res)) + "（搭档 " + mate.n + "）", oy.n + " doubles: " + (res === 3 ? "fourth place" : roundZh(5, res)) + " (with " + mate.n + ")"), "match", { hl: true });
}
function olyOf(y){
  var o = D.OLYMPICS[y]; if(o) return { n: Z(o[0] + "奥运会", o[1] + " Olympics"), c: Z(o[0], o[1]), s: o[2] };
  return y > 2032 && y % 4 === 0 ? { n: Z("奥运会", "Olympics"), c: "", s: "hard" } : null;
}
function olyTag(y){ var o = D.OLYMPICS[y]; return y + (o ? " " + Z(o[0], o[1]) : ""); }
function playOlympics(g){
  var oy = olyOf(g.year) || { n: Z("奥运会", "Olympics"), s: "hard" };
  var me = playerSide(g, false, null, oy.s), res = 0, women = g.gender === "f", lost = null, lastO = null, lastS = "";
  g.scene = { lv: "OLY", s: oy.s, n: Z(g.year + " 年" + oy.n, g.year + " " + oy.n), w: absWeek(g), tier: 6, wks: 1 };
  for(var r = 0; r < 6; r++){
    var o = drawOpp(g, [1, 80], r, 16, 6, false, g.rank);
    var m = simMatch(g, me, sideOf(oppAttrs(g, o.ovr, o.st), false), oy.s, 3, women, false);
    g.fatigue += 2.5;
    recMatch(g, "s", m.win, "OLY", oy.s, o.rank, 0, r === 5); lastFive(g, m.win); lastO = o; lastS = m.str;
    h2h(g, o, m.win, { lv: "OLY", n: oy.n, left: 6 - r, s: m.str, u: oy.s }); if(m.win){ res++; g.st.w++; g.st.tw = (g.st.tw || 0) + 1; } else { g.st.l++, g.st.tl = (g.st.tl || 0) + 1; lost = o; break; }
  }
  var medal = null;
  if(res === 6) medal = "金牌";
  else if(res === 5) medal = "银牌";
  else if(res === 4){
    var b = drawOpp(g, [3, 20], 0, false, 1, false);
    var mb = simMatch(g, me, sideOf(oppAttrs(g, b.ovr, b.st), false), oy.s, 3, women, false); lastO = b; lastS = mb.str;
    recMatch(g, "s", mb.win, "OLY", oy.s, b.rank); lastFive(g, mb.win); h2h(g, b, mb.win, { lv: "OLY", n: oy.n, left: 0, s: mb.str, u: oy.s });
    if(mb.win){ medal = "铜牌"; g.st.w++; g.st.tw = (g.st.tw || 0) + 1; } else { g.st.l++; g.st.tl = (g.st.tl || 0) + 1; }
  }
  if(medal){
    g.medals.push({ y: g.year, m: medal, a: Math.floor(ageOf(g)), o: lastO.n, s: lastS, c: g.country }); if(medal === "金牌"){ g.tt.OLY++; g.fx = "slam"; }
    addPop(g, medal === "金牌" ? 10 : 6);
    log(g, Z("🥇 " + oy.n + "网球单打" + medal + "！", "🥇 " + oy.n + ": singles " + medalNm(medal) + " medal!"), "title", { hl: true }); markMap(g, 6); goldCheck(g);
  } else log(g, Z("🎾 " + oy.n + "：" + roundZh(6, res) + "，负 " + oppLabel(lost), "🎾 " + oy.n + ": " + roundZh(6, res) + ", lost to " + oppLabel(lost)), "match", { hl: true });
}
function luxNm(z){ var o = D.LUXURY.filter(function(x){ return x.zh === z; })[0]; return o ? TC.nm(o) : z; }
function ctyNmZh(z){ var o = D.COUNTRIES.filter(function(x){ return x.zh === z; })[0]; return o ? TC.nm(o) : z; }
function medalNm(m){ return Z(m, { "金牌": "gold", "银牌": "silver", "铜牌": "bronze" }[m] || m); }
function partNm(p){ return Z(p, { "手腕": "wrist", "肩膀": "shoulder", "膝盖": "knee", "脚踝": "ankle", "腰背": "lower back", "腹肌": "abdominal", "大腿肌肉": "thigh", "肘部": "elbow" }[p] || p);
}

function ageRate(age, curveType){
  var a = age - (curveType === "early" ? -1.2 : curveType === "late" ? 1.5 : 0);
  if(a < 16) return 0.10;
  if(a < 19) return 0.12;
  if(a < 22) return 0.10;
  if(a < 25) return 0.065;
  if(a < 28) return 0.035;
  return 0.015;
}
function growWeek(g, played){
  var age = ageOf(g), p = g.p, S = D.SPEND, s = g.spend;
  var bo = baseOpt(g), coachG = S.coach.opts[s.coach].g, baseG = bo.g || 1;
  if(g.phase === "college"){ coachG = Math.max(coachG, 1.12); baseG = Math.max(baseG, 1.08); }
  if(age > 22 && !g.flags.baseDone) baseG = 1 + (baseG - 1) * 0.5;
  var mult = p.talent * coachG * baseG * D.FOCUS[g.focus].grow * (s.base14free && age < 18 ? 1 : 1) * (g.inj ? 0.25 : 1) * (s.elite && g.phase !== "college" ? 1.05 : 1);
  var rate = ageRate(age, p.curve);
  if(age >= 16 && age < 23.5){
    var top = 0; KEYS.forEach(function(k){ top += p.cap[k] / KEYS.length; });
    mult *= 1 + D.PRODIGY * clamp((top - 84) / 8 + (g.tt.JSLAM || g.jbest === 1 ? 0.3 : 0), 0, 1) * (p.curve === "early" ? 1.3 : p.curve === "late" ? 0.6 : 1);
  }
  KEYS.forEach(function(k){
    var r = rate;
    if((k === "mnt" || k === "vari") && age < 40) r = Math.max(r, 0.02);
    var m = mult;
    if(g.train.length) m *= g.train.indexOf(k) >= 0 ? D.TRAIN_MULT : 0.85;
    if(k === "body" && (s.fit || g.phase === "college")) m *= 1.3;
    if(k === "mnt" && S.coach.opts[s.coach].mnt) m *= 1.3;
    if(k === "mnt") m *= S.psych.opts[s.psych || 0].g * (bo.nat && g.phase === "pro" ? 1.1 : 1);
    if(k === "srv" || k === "fh" || k === "bh") m *= S.equip.opts[s.equip || 0].g;
    if((k === "net" || k === "vari") && g.dbl && played && g.phase === "pro") m *= 1.35;
    if((k === "vari" || k === "mnt") && g.flags.ncaa) m *= 1.12;
    var cap = p.cap[k] + ((k === "mnt" || k === "vari") ? Math.max(0, Math.min(6, (age - 27) * 0.6)) : 0);
    var gap = cap - p.a[k];
    var slow = p.a[k] > 72 ? Math.pow(0.5, (p.a[k] - 72) / 13) : 1;
    p.a[k] += r * m * slow * (gap > 0 ? Math.max(0.05, Math.min(gap / 22, 1.6), D.GROW_FLOOR * Math.min(1, gap / 3)) : 0.05 * Math.exp(gap / 1.5));
  });
  var bodyStart = p.curve === "early" ? 27.5 : p.curve === "late" ? 30.5 : 29;
  var lifeEff = p.life - g.wear + (g.lifeX || 0);
  if(age > bodyStart) p.a.body -= (0.02 + (age - bodyStart) * 0.012) * (37.5 / Math.max(30, lifeEff)) * (s.fit ? 0.8 : 1);
  if(age > 31) ["srv","fh","bh","net"].forEach(function(k){ p.a[k] -= 0.004 + (age - 31) * 0.004; });
  if(age > 40) ["mnt","vari"].forEach(function(k){ p.a[k] -= 0.01; });
  KEYS.forEach(function(k){ p.a[k] = clamp(p.a[k], 10, 99); });
}

function careBonus(g){ return Math.min(1.5, (g.bigW || 0) / 52 * 0.2) + Math.min(1.5, (g.restW || 0) / 52 * 0.3); }
function injCalm(g){ return (g.flags.calmW && absWeek(g) < g.flags.calmW ? 0.5 : 1) * (g.phase === "pro" && g.dblMode === "both" ? 1.15 : 1); }
function injuryRoll(g, played){
  if(g.inj) return;
  var age = ageOf(g), s = g.spend;
  var youth = age < 24 ? 0.5 : age < 27 ? 0.75 : 1;
  var pr = 0.0026 * (1 - 0.12 * luckOf(g)) * youth * g.p.inj * injCalm(g) * (age > 30 ? 1 + (age - 30) * 0.08 : 1)
    * (s.physio || g.phase === "college" ? 0.65 : 1) * (s.fit ? 0.85 : 1) * (s.elite ? 0.85 : 1) * D.FOCUS[g.focus].inj * (played ? 1.3 : 0.6);
  if(R(g) >= pr) return;
  var x = R(g), sev, wks;
  var parts = ["手腕","肩膀","膝盖","脚踝","腰背","腹肌","大腿肌肉","肘部"];
  var part = pick(g, parts);
  var young = age < 24;
  if(x < (young ? 0.7 : 0.6)){ sev = 1; wks = RI(g, 1, 3); }
  else if(x < (young ? 0.95 : 0.88)){ sev = 2; wks = RI(g, 4, 10); }
  else if(x < (young ? 0.995 : 0.98)){ sev = 3; wks = RI(g, 12, 36); }
  else { sev = 4; wks = RI(g, 52, 110); }
  if(s.physio || g.phase === "college") wks = Math.max(1, Math.round(wks * 0.75));
  g.inj = { w: wks, sev: sev, part: part, total: 0 };
  if(sev >= 3){
    queue(g, "surgery", { part: part, wks: wks, sev: sev });
    log(g, Z("🚑 " + part + "严重受伤" + (sev === 4 ? "，可能需要一到两年才能恢复" : "，预计伤停 " + Math.round(wks / 4.3) + " 个月"), "🚑 Serious " + partNm(part) + " injury" + (sev === 4 ? ", recovery could take one to two years" : ", expected out " + Math.round(wks / 4.3) + " months")), "inj", { hl: true });
  } else {
    log(g, Z("🩹 " + part + (sev === 1 ? "轻微拉伤" : "受伤") + "，休战 " + wks + " 周", "🩹 " + (sev === 1 ? "Minor " + partNm(part) + " strain" : partNm(part).charAt(0).toUpperCase() + partNm(part).slice(1) + " injury") + ", out " + wks + (wks === 1 ? " week" : " weeks")), "inj");
  }
}

function step(g){
  g.newLogs = [];
  if(g.pend || g.done) return g.newLogs;
  if(g.over){ g.done = true; return g.newLogs; }
  g.wk++;
  if(g.wk >= 52){ g.wk = 0; g.year++; newYear(g); }
  var age = ageOf(g), wk = g.wk;
  if(g.agg && g.agg.m !== Math.floor(wk * 12 / 52)) aggFlush(g);
  if(wk === 48 && !g.flags["off" + g.year] && (g.phase === "pro" || g.phase === "junior" || g.phase === "college")){
    g.flags["off" + g.year] = 1;
    var oi = ["rest","fit","tech","camp","biz","elite","teach"].indexOf(g.offPlan || "fit");
    if(TC.EV && TC.EV.offseason) TC.EV.offseason.apply(g, {}, oi < 0 ? 1 : oi, null, H);
  }
  var segStart = D.SEGMENTS.some(function(sg){ return sg.from === wk; });
  if(wk % 8 === 0) reorderPool(g);
  if(segStart && (g.auto || g.aiSpend)) aiSeason(g);
  if(segStart) g.segEv = 0;

  if(g.phase === "kid" && age >= 13.5) { g.phase = "junior"; log(g, Z("🌍 你开始参加 ITF 青少年巡回赛。", "🌍 You start playing the ITF junior tour."), "info"); }
  if(age >= 18.5 && !g.flags.baseDone){
    var wasBase = g.spend.base > 0 ? baseName(g) : null;
    g.spend.base = 0; g.flags.baseDone = 1;
    log(g, Z("🎓 " + (wasBase ? "你从" + wasBase + "结业。" : "") + "成年了：之后可以在「花钱 → 职业训练基地」里选择个人团队、国家队训练中心或海外职业基地。", "🎓 " + (wasBase ? "You graduate from " + (/^(National|Regional)/.test(wasBase) ? "the " : "") + wasBase + ". " : "") + "You're an adult now: under Spending → Pro training base you can pick your own team, the national team center or an overseas base."), "info");
    g.baseFree = false;
  }
  if(age >= 18.5){ var cc = countryOf(g.country); g.baseFree = g.spend.base === 1 && !!g.rank && g.rank <= 150 && !!cc && cc.fed >= 0.6; }
  if(g.phase === "pro" && !g.proY) g.proY = g.year;
  if(g.phase === "pro"){ if(g.spend.coach === 3) g.c3w = (g.c3w || 0) + 1; if(g.focus === "big") g.bigW = (g.bigW || 0) + 1; if(g.focus === "rest") g.restW = (g.restW || 0) + 1; }
  if(g.phase === "pro" && age >= 30 && !g.flags.bigHint && !g.over){ g.flags.bigHint = 1; log(g, Z("💡 30 岁了。「本季重心」里多了一个选项：只打大赛——只挑大满贯和重点大赛，多留体力，职业生涯可以更长。", "💡 You're 30. Season focus has a new option: Big events only. Play just the Slams and marquee events, save your legs, and stretch your career."), "info"); }
  [18, 25, 30].forEach(function(qa){
    if(!g.msg[qa] && !g.flags["q" + qa] && age >= qa){ g.flags["q" + qa] = 1; queue(g, "ask", { age: qa }); }
  });
  if(canEarly(g) && !g.flags.earlyAsked){ g.flags.earlyAsked = 1; g.flags.path = 1; queue(g, "path", { early: true }); }
  if(!g.flags.base14 && age >= 13.3){ g.flags.base14 = 1; queue(g, "base14", {}); }

  if(TC.life && !g.over) TC.life.before(g);
  var played = false, ms = 0, calW = calOf(g)[wk], wasOut = g.inj ? "inj" : g.ban ? "ban" : g.busy > 0 ? "busy" : "", injPart = g.inj && g.inj.part, wcW = null;
  if(g.busy > 0 && ((calW && (calW.lv === "SLAM" || calW.lv === "FINALS" || (calW.lv === "T1000" && g.phase === "pro" && g.rank && g.rank <= cutOf("T1000", calW.wks)))) || olyDue(g, wk)) && !(g.scene && absWeek(g) - g.scene.w < (g.scene.wks || 1))){ g.busy = 0; if(wasOut === "busy") wasOut = ""; }
  if(g.inj){
    g.inj.w--; g.inj.total++; g.layoff++;
    if(g.focus === "rest" && R(g) < 0.4) g.inj.w--;
    var bo2 = baseOpt(g); if((bo2.aca || bo2.own) && g.flags.baseDone && R(g) < (bo2.own ? 0.3 : 0.25)) g.inj.w--;
    if(g.inj.w <= 0){
      log(g, Z("💪 " + g.inj.part + "伤愈复出", "💪 Back from the " + partNm(g.inj.part) + " injury"), "inj");
      if(g.inj.sev >= 3 && g.phase === "pro" && R(g) < 0.5){ var rk = pick(g, ["srv","fh","bh"]); breakCap(g, rk, 1.0, Z("伤停的日子里，你和教练把" + attrIn(rk) + "的动作从头拆了一遍", "While injured, you and your coach rebuilt your " + attrIn(rk) + " from scratch")); }
      g.inj = null; g.layoff = 0;
    } else if(g.layoff > 104){
      retire(g, "injury"); return g.newLogs;
    }
  } else if(g.ban){
    g.ban.w--;
    if(g.ban.w <= 0){ log(g, Z("✅ 禁赛期满，你重新回到赛场。", "✅ Your ban is over. You're back on court."), "info", { hl: true }); g.ban = null; updateSponsor(g); }
  } else if(g.busy > 0){
    g.busy--;
  } else {
    var F = D.FOCUS[g.focus];
    var pp = F.play;
    if(g.streak >= 3) pp *= 0.35;
    var opts = null, ev = null;
    var usoCal = calOf(g)[wk];
    wcW = wildcardEvent(g, usoCal);
    if(wcW && !(g.wcUso === g.year && wcW.slam === 3)){
      ms = playEvent(g, wcW); played = true; g.busy = wcW.entry === "main" || g.scene.q ? (wcW.wks || 1) - 1 : 0; g.st.yev = (g.st.yev || 0) + 1; g.segEv = (g.segEv || 0) + 1;
    } else if(g.wcUso === g.year && usoCal && usoCal.slam === 3 && (g.phase === "college" || g.phase === "pro")){
      g.wcUso = null;
      ev = proOptions(g).filter(function(e){ return e.lv === "SLAM"; })[0];
      if(ev){ ev.entry = (g.rank && g.rank <= D.LEVELS.SLAM.cut) ? "main" : "main"; ev.wc = true; log(g, Z("🎟 凭 NCAA 冠军外卡出战美网正赛。", "🎟 You play the US Open main draw on your NCAA champion's wildcard."), "info", { hl: true }); ms = playEvent(g, ev); played = true; g.busy = (ev.wks || 1) - 1; }
    } else if(g.phase === "kid"){
      if(wk < 49 && R(g) < pp * 0.45){ playNat(g); played = true; }
    } else if(g.phase === "junior"){
      var o1 = juniorOptions(g), o2 = age >= 15 ? proOptions(g) : [];
      var ovr = ovrOf(g.p.a);
      var proW = ovr >= curve(D.OVR_BY_RANK, 1300) - 2 ? (age >= 17 ? 7 : 4) : 0;
      ev = chooseEvent(g, proW ? o1.concat(o2) : o1, proW);
      var must = ev && (ev.lv === "JSLAM" || ev.lv === "SLAM");
      if(ev && !must && ((g.st.yev || 0) >= 16 || (g.segEv || 0) >= 3)) ev = null;
      if(ev && (must ? R(g) < 2 : R(g) < pp)){ ms = playEvent(g, ev); played = true; g.busy = (ev.wks || 1) - 1; g.st.yev = (g.st.yev || 0) + 1; g.segEv = (g.segEv || 0) + 1; }
    } else if(g.phase === "college"){
      if(collegeWeek(g)) played = true;
      else if(((wk >= 23 && wk <= 34) || wk <= 1 || (wk >= 37 && wk <= 46)) && R(g) < pp * 0.8){
        ev = chooseEvent(g, proOptions(g), 1);
        if(ev){ ms = playEvent(g, ev); played = true; g.busy = (ev.wks || 1) - 1; }
      }
    } else if(g.phase === "pro"){
      var cal = calOf(g)[wk];
      if(cal && cal.lv === "FINALS"){
        if(g.dblMode !== "double" && g.rank && g.rank <= 8){ playFinals(g); played = true; }
        if(playsDbl(g) && g.drank <= 16){ playDblFinals(g); played = true; }
      } else if(olyDue(g, wk)){
        g.flags["oly" + g.year] = 1; var op = { s: olyS(g) ? 1 : 0, d: olyD(g) ? olyMate(g) : null };
        if(g.flags.olyYes) TC.EV.olympics.apply(g, op, 0, null, H); else queue(g, "olympics", op);
      } else if(g.dblMode === "double"){
        var saveR = g.rank; g.rank = g.drank || null;
        ev = chooseEvent(g, proOptions(g), 1);
        g.rank = saveR;
        var dBig = ev && isBigEntry(ev), dLead = ev && !dBig ? slamSoon(g) : 0;
        if(ev && (dBig ? R(g) < (ev.lv === "SLAM" ? 2 : 0.97) : R(g) < Math.min(0.9, pp + 0.15)) && (dBig || ((g.st.yev || 0) < 20 && (g.segEv || 0) < 3)) && !(dLead && g.flags["lead" + dLead])){
          if(dLead) g.flags["lead" + dLead] = 1;
          playDoubles(g, ev, true); played = true; g.busy = (ev.wks || 1) - 1; g.st.yev = (g.st.yev || 0) + 1; g.segEv = (g.segEv || 0) + 1;
        }
      } else {
        opts = proOptions(g);
        ev = chooseEvent(g, opts, 1);
        if(ev){
          var big = isBigEntry(ev);
          var planned = (g.plan || {})[planKey(g)] === 1 && cal && ev.n === cal.n;
          var go = ev.lv === "SLAM" ? R(g) < 2 : planned || (big && g.focus !== "rest") ? R(g) < 0.97 : R(g) < pp;
          var yCap = g.rank && g.rank <= 10 ? 16 : g.rank && g.rank <= 50 ? 18 : 20;
          if(go && !big && g.rank && g.rank <= 20 && R(g) < 0.3) go = false;
          if(go && !big && ((g.st.yev || 0) >= yCap || (g.segEv || 0) >= 3)) go = false;
          var lead = big ? 0 : slamSoon(g);
          if(go && lead && g.flags["lead" + lead]) go = false;
          if(go && !big && fillSoon(g)) go = false;
          if(go && lead) g.flags["lead" + lead] = 1;
          if(go){ ms = playEvent(g, ev); played = true; g.busy = (ev.wks || 1) - 1; g.st.yev = (g.st.yev || 0) + 1; g.segEv = (g.segEv || 0) + 1; }
        }
      }
    }
  }
  g.streak = played ? g.streak + 1 : 0;
  if(!played && !g.inj) markMap(g, 0);
  var calNow = calOf(g)[wk];
  if(calW && calW.lv === "SLAM" && !g.over) slamMissed(g, calW, wasOut, injPart);
  if(wk === OLY_LAST && !g.over && wasOut && olyDue(g, wk)) olyMissed(g, wasOut, injPart);
  if(calNow && (calNow.lv === "SLAM" || calNow.lv === "FINALS") && age >= 17 && !g.over && g.phase !== "kid") eraChamp(g, calNow);
  g.fatigue = 0;
  growWeek(g, played);
  injuryRoll(g, played);
  var base = g.rank ? clamp(80 - 22 * Math.log(g.rank) / Math.LN10, 0, 80) * 0.7 : 0;
  g.pop = clamp(g.pop + (base - g.pop) * 0.006, 0, 100);
  var mc = monthlyCost(g), mi = monthlyIncome(g);
  addTaxable(g, g.sponsor / 52);
  acct(g).spon += g.sponsor / 12 / 4.345; addSpent(g, mc / 4.345);
  g.money += (mi - mc) / 4.345; if(mi > mc) g.st.earn += (mi - mc) / 4.345;
  if(g.money < 0) moneyTrouble(g);
  else g.debtW = 0;
  updateRanks(g);
  if(wk % 13 === 0){ g.hist = g.hist || []; g.hist.push({ t: Math.round((g.year + wk / 52) * 100) / 100, a: Math.round(age * 10) / 10, r: g.rank || null, jr: g.phase === "junior" ? g.jrank : null, pop: Math.round(g.pop), m: Math.round(g.money) }); }
  if(g.decCool > 0) g.decCool--;
  if(TC.rollEvents) TC.rollEvents(g, H, played);
  bodyCheck(g);
  var nw = (g.wk + 1) % 52, ny = g.wk === 51 ? g.year + 1 : g.year;
  if(false && g.phase === "pro" && !g.over && D.SEGMENTS.some(function(sg){ return sg.from === nw; })){
    var items = planItems(g, nw, ny);
    if(items.some(function(it){ return it.entry; })) queue(g, "plan", { items: items, seg: segOf(nw), y: ny });
  }
  if(g.focus === "fill" && !fillList(g).length){ g.focus = "bal"; if(!g.over) log(g, Z("🧩 缺的都补齐了，本季重心回到「均衡」。", "🧩 The set is complete. Season focus goes back to Balanced."), "info"); }
  if(TC.life && !g.over) TC.life.after(g, played);
  nextPending(g);
  return g.newLogs;
}
function newYear(g){
  var age = ageOf(g);
  g.yhist = g.yhist || []; g.yhist.push({ y: g.year - 1, prize: Math.round(g.st.yPrize || 0), spon: Math.round(g.sponsor), money: Math.round(g.money) }); g.st.yPrize = 0;
  var m = g.st.ym;
  snapPeak(g);
  if(g.phase === "pro" && g.rank === 1){ g.st.ye1 = (g.st.ye1 || 0) + 1; log(g, Z("🏅 你以世界第一的身份结束了 " + (g.year - 1) + " 赛季" + (g.st.ye1 > 1 ? "（第 " + g.st.ye1 + " 次）" : "") + "。", "🏅 You finish the " + (g.year - 1) + " season as world No. 1" + (g.st.ye1 > 1 ? " (" + g.st.ye1 + " times now)" : "") + "."), "title", { hl: true }); }
  adultGrow(g, age);
  if(g.phase === "pro" && (g.c3w || 0) >= 40 && (g.p.bkC || 0) < 1.5){
    var nk = KEYS.slice().sort(function(a, b){ return (g.p.cap[a] - g.p.a[a]) - (g.p.cap[b] - g.p.a[b]); })[0];
    if(nearCap(g, nk, 6)){ var got = breakCap(g, nk, 0.5, [Z("名帅帮你找到了" + attrIn(nk) + "里一个没人注意到的细节", "Your star coach found a detail in your " + attrIn(nk) + " nobody else had noticed"), Z("名帅用一整年拆掉了你在" + attrIn(nk) + "上的一个老习惯", "Your star coach spent a whole year undoing an old habit in your " + attrIn(nk)), Z("名帅只改了一个小地方，你的" + attrIn(nk) + "就顺了", "One small change from your star coach, and your " + attrIn(nk) + " clicked"), Z("名帅逼你走出舒适区，" + attrIn(nk) + "又上了一个台阶", "Your star coach pushed you out of your comfort zone, and your " + attrIn(nk) + " went up a level")][g.year % 4]); g.p.bkC = (g.p.bkC || 0) + got; }
  }
  g.c3w = 0;
  if(g.exStory && !g.exStory.done && g.year - g.exStory.y >= 3){ g.exStory.done = g.year; log(g, Z("🍃 关于前任的那些新闻，渐渐没人再提了。", "🍃 The stories about your ex have finally faded away."), "info"); }
  if(g.phase === "pro" && age >= 25 && age < 27.5 && !g.flags.bloom){
    g.flags.bloom = 1;
    if(R(g) < (g.p.curve === "late" ? 0.6 : 0.25)){
      var bks = KEYS.slice().sort(function(){ return R(g) - 0.5; }).slice(0, 2);
      log(g, Z("💡 " + Math.floor(age) + " 岁这年，你忽然「开窍」了：比赛里看得更清楚，手上的感觉也不一样了。", "💡 At " + Math.floor(age) + ", it suddenly clicks: you read matches more clearly and your hands feel different."), "info", { hl: true });
      bks.forEach(function(k){ breakCap(g, k, 1.2, ""); });
    }
  }
  if(m > 95) g.wear += (m - 95) * 0.012 * (g.spend.fit ? 0.6 : 1);
  if(g.st.ym > 0) g.st.seasons++;
  if(g.phase === "pro" && g.st.yw >= 15 && g.st.yw > (g.st.bestYW || 0)){ if(g.st.bestYW) log(g, Z("📈 " + (g.year - 1) + " 年是你职业生涯赢球最多的一年：" + g.st.yw + " 胜。", "📈 " + (g.year - 1) + " was your winningest season yet: " + g.st.yw + " wins."), "info"); g.st.bestYW = g.st.yw; }
  g.st.ym = 0; g.st.yw = 0; g.st.yev = 0; g.fatigue = 0;
  pruneH2H(g);
  payYearly(g, "equip"); payYearly(g, "psych");
  var don = TC.life ? TC.life.donate(g, g.st.yTax || 0) : 0;
  var taxable = (g.st.yTax || 0) - don - D.TAX.free; g.st.yTax = 0;
  if(taxable > 0){ var tax = Math.round(taxable * D.TAX.rate); g.money -= tax; g.st.tax = (g.st.tax || 0) + tax; log(g, Z("🧾 缴纳上一年度税款 " + fmtMoney(tax) + "（奖金与赞助超过 $100,000 的部分按 35%" + (don ? "；慈善捐款 " + fmtMoney(don) + " 已抵扣" : "") + "）", "🧾 Paid last year's tax: " + fmtMoney(tax) + " (35% on prize money and sponsorship above $100,000" + (don ? "; " + fmtMoney(don) + " in donations deducted" : "") + ")"), "money"); }
  else if(don) log(g, Z("💗 慈善基金捐出 " + fmtMoney(don) + "。", "💗 Your foundation gives " + fmtMoney(don) + "."), "money");
  if(TC.life) TC.life.year(g);
  updateSponsor(g);
  if(g.dblMode === "double" && g.drank) log(g, Z("📅 " + g.year + " 赛季开始 · 双打世界排名 #" + g.drank + " · 存款 " + fmtMoney(g.money), "📅 " + g.year + " season starts · Doubles world #" + g.drank + " · Savings " + fmtMoney(g.money)), "year");
  else if(g.rank) log(g, Z("📅 " + g.year + " 赛季开始 · 世界排名 #" + g.rank + " · 存款 " + fmtMoney(g.money), "📅 " + g.year + " season starts · World #" + g.rank + " · Savings " + fmtMoney(g.money)), "year");
  else if(g.jrank && g.phase === "junior") log(g, Z("📅 " + g.year + " 赛季开始 · 青少年排名 #" + g.jrank, "📅 " + g.year + " season starts · Junior #" + g.jrank), "year");
  else log(g, Z("📅 " + g.year + " 年", "📅 " + g.year), "year");
  if(g.phase === "junior" && g.year > g.birthYear + 18 && !g.flags.path){ g.flags.path = 1; queue(g, "path", {}); }
  var bestEff = g.dblMode === "double" ? g.dbest : g.best;
  if(g.phase === "pro" && age >= 26 && (!bestEff || bestEff > 600) && !g.flags["quit" + g.year] && !g.flags["quit" + (g.year - 1)]){ g.flags["quit" + g.year] = 1; queue(g, "quitAsk", {}); }
  if(g.phase === "pro" && age >= (g.dblMode === "double" ? 38 : 35) && retAsk(g)){ g.flags["ret" + g.year] = 1; queue(g, "retireAsk", {}); }
}
function retAsk(g){
  var y = Object.keys(g.flags).filter(function(k){ return /^ret\d+$/.test(k); }).map(function(k){ return +k.slice(3); }), last = Math.max.apply(null, y.concat(0)), r = g.dblMode === "double" ? g.drank : g.rank;
  return !y.length || (y.length < 2 && g.year - last >= 2 && (!r || r > 150 || g.year - last >= 4));
}
function snapPeak(g){
  var o = ovrOf(g.p.a);
  if(!g.peakA || o > (g.peakOvr || 0)){ g.peakA = {}; KEYS.forEach(function(k){ g.peakA[k] = Math.round(g.p.a[k] * 10) / 10; }); }
  g.peakOvr = Math.max(g.peakOvr || 0, o);
}
function bodyCheck(g){
  if(g.phase === "kid" || g.phase === "junior" || g.over) return;
  var r50 = g.dblMode === "double" ? g.drank : g.rank;
  var age = ageOf(g), lifeEff = g.p.life - g.wear + (g.dblMode === "double" ? 6 : 0) + careBonus(g) + (g.lifeX || 0) + (r50 && r50 <= 50 ? 1 : 0);
  if(age >= lifeEff){
    if(!g.flags.bodyAsk){ g.flags.bodyAsk = g.year; queue(g, "bodyLimit", {}); return; }
    if(!g.pend || g.pend.id !== "bodyLimit"){ retire(g, "body"); }
    return;
  }
  if(age >= 28 && age >= lifeEff - 1 && !g.flags.bodyWarn){
    g.flags.bodyWarn = g.year;
    log(g, Z("⚠️ 队医找你认真谈了一次：身体的负荷已经接近极限，按现在的状态，大概还能再打一年左右。可以考虑改成「只打大赛」，或者加强体能、理疗。",
             "⚠️ The team doctor sat you down: your body is close to its limit. At this rate you have about a year left. Consider switching to \"Big events only\", or investing in fitness and physio."), "inj", { hl: true });
  }
  if(age >= 30 && age >= lifeEff - 2.5 && !g.flags["sign" + g.year] && R(g) < 0.03){
    g.flags["sign" + g.year] = 1;
    var signs = [Z("清晨醒来，膝盖要活动十分钟才能伸直。", "These mornings your knees need ten minutes before they'll straighten."), Z("比赛后的恢复时间，从一天变成了三天。", "Recovery after a match used to take a day. Now it takes three."), Z("理疗师看着你的核磁片子，沉默了很久。", "Your physio stares at your MRI for a long, quiet moment."), Z("第三盘的最后几局，你第一次感觉腿不听使唤。", "Late in the third set, for the first time, your legs stop listening.")];
    log(g, "⏳ " + pick(g, signs), "info");
  }
}
function moneyTrouble(g){
  if(g.money < -30000 && g.phase === "pro") g.debtW++; else g.debtW = Math.max(0, g.debtW - 1);
  var s = g.spend, minor = ageOf(g) < 18;
  if(minor && g.money < -2000){
    if(s.base && !g.baseFree){ s.base = 0; log(g, Z("👪 家里负担不起，你回到本地俱乐部训练。", "👪 Your family can't afford it; you're back training at the local club."), "money"); }
    else if(s.coach >= 2){ s.coach--; log(g, Z("👪 家里负担不起，教练降为「" + D.SPEND.coach.opts[s.coach].zh + "」", "👪 Your family can't afford it; coaching downgraded to " + TC.nm(D.SPEND.coach.opts[s.coach])), "money"); }
    else if(s.fit || s.physio || s.media){ s.fit = 0; s.physio = 0; s.media = 0; log(g, Z("👪 家里负担不起，停掉了额外团队。", "👪 Your family can't afford it; the extra team is cut."), "money"); }
    else if(g.money < -6000 && s.coach === 1){ s.coach = 0; log(g, Z("👪 家里负担不起私教，你只能跟着俱乐部大课练。", "👪 No more private coach; you're in the club's group classes now."), "money"); }
    if(g.money < -6000 && s.coach === 0 && (s.base === 0 || g.baseFree)){ g.money = -6000; }
    return;
  }
  if(g.money < -5000){
    if(s.media){ s.media = 0; log(g, Z("💸 钱不够了，停掉了社媒运营", "💸 Money's tight; social media management cut"), "money"); }
    else if(s.coach >= 2){ s.coach--; log(g, Z("💸 钱不够了，教练降为「" + D.SPEND.coach.opts[s.coach].zh + "」", "💸 Money's tight; coaching downgraded to " + TC.nm(D.SPEND.coach.opts[s.coach])), "money"); }
    else if(s.fit){ s.fit = 0; log(g, Z("💸 钱不够了，停掉了体能师", "💸 Money's tight; fitness trainer cut"), "money"); }
    else if(s.physio){ s.physio = 0; log(g, Z("💸 钱不够了，停掉了理疗师", "💸 Money's tight; physio cut"), "money"); }
    else if(s.base && !g.baseFree && !baseOpt(g).own){ s.base = 0; log(g, Z("💸 钱不够了，回到本地俱乐部训练", "💸 Money's tight; back to training at the local club"), "money"); }
  }
  if(!g.flags["crisis" + g.year] && !g.flags["crisis" + (g.year - 1)] && g.money < -10000){ g.flags["crisis" + g.year] = 1; queue(g, "crisis", {}); }
  if(g.debtW > 78){ retire(g, "money"); }
}
function retire(g, reason){
  if(g.over) return;
  aggFlush(g);
  var age = ageOf(g);
  snapPeak(g);
  g.over = { reason: reason, age: age, y: g.year };
  g.phase = "retired";
  var t = reason === "body" ? Z("身体告诉你，是时候了。", "your body tells you it's time.") : reason === "injury" ? Z("伤病让你离开赛场超过两年，你决定告别。", "after more than two years out injured, you say goodbye.") :
          reason === "money" ? Z("长期负债让你无力负担巡回赛，你选择了退役。", "years of debt mean you can't afford the tour anymore. You retire.") : reason === "quit" ? Z("你决定放下职业网球，开始新的生活。", "you put pro tennis down and start a new life.") : Z("你宣布退役。", "you announce your retirement.");
  log(g, Z("🎬 " + Math.floor(age) + " 岁，" + t, "🎬 At " + Math.floor(age) + ", " + t), "retire", { hl: true });
  if(TC.life) TC.life.retire(g);
  queue(g, "ask", { age: 99 });
}

function aiSeason(g){
  var age = ageOf(g), s = g.spend;
  var keepF = g.fset ? g.focus : null;
  if(g.phase === "college") g.focus = "bal";
  else if(g.fatigue > 62) g.focus = "rest";
  else if(g.phase === "pro" && age >= 32 && (g.tt.SLAM || (g.best && g.best <= 20)) && R(g) < 0.4) g.focus = "big";
  else if(age > 33 && R(g) < 0.3) g.focus = "rest";
  else if(age < 15) g.focus = "tech";
  else if(age < 21) g.focus = R(g) < 0.5 ? "tech" : "bal";
  else g.focus = R(g) < 0.6 ? "rank" : "bal";
  if(keepF && !(keepF === "study" && g.phase !== "college")) g.focus = keepF;
  var ks = KEYS.slice().sort(function(a, b){ return (g.p.a[a] - g.p.cap[a]) - (g.p.a[b] - g.p.cap[b]); });
  g.train = [ks[0]];
  var inc = monthlyIncome(g), cost = monthlyCost(g);
  var spare = g.money + (inc - cost) * 6;
  if(spare > 400000 && s.coach < 3) s.coach = 3;
  else if(spare > 80000 && s.coach < 2) s.coach = 2;
  else if(spare < 5000 && s.coach >= 2) s.coach = 1;
  else if(spare < -10000 && s.coach === 1 && age >= 18) s.coach = 0;
  else if(spare > 15000 && s.coach === 0) s.coach = 1;
  s.fit = spare > 50000 && age >= 16 ? 1 : (spare < 10000 ? 0 : s.fit);
  s.physio = spare > 70000 ? 1 : (spare < 15000 ? 0 : s.physio);
  s.media = spare > 150000 && g.pop > 25 ? 1 : 0;
  s.equip = spare > 200000 ? 2 : spare > 30000 ? 1 : (spare < 5000 ? 0 : (s.equip || 0));
  s.psych = spare > 400000 ? 2 : spare > 60000 ? 1 : (spare < 10000 ? 0 : (s.psych || 0));
  payYearly(g, "equip"); payYearly(g, "psych");
  g.offPlan = g.fatigue > 45 || age > 32 ? "rest" : g.money > 600000 ? "elite" : g.money > 80000 ? "camp" : age < 20 ? "tech" : "fit";
  s.elite = spare > 800000 ? 1 : (spare < 300000 ? 0 : (s.elite || 0));
  if(!g.flags.baseDone && g.baseFree && s.base){ /* 免费名额 / 奖学金：一直留到 18 岁半毕业 */ }
  else if(!g.flags.baseDone) s.base = spare > 200000 ? 2 : (spare > 20000 && (countryOf(g.country) || {}).fed >= 0.8 && g.jrank && g.jrank <= 200 ? 1 : (s.base === 2 && spare < 50000 ? 0 : s.base));
  else {
    var cc2 = countryOf(g.country) || {}, natFree = g.rank && g.rank <= 150 && cc2.fed >= 0.6;
    if(!baseOpt(g).own) setAdultBase(g, spare > 300000 ? (s.base >= 2 ? s.base : (R(g) < 0.5 ? 2 : 3)) : natFree ? 1 : (spare < 60000 ? 0 : s.base));
  }
}

function playStyle(g){
  var a = g.p.a, m = 0; KEYS.forEach(function(k){ m += a[k]; }); m /= 7;
  if(a.srv - m >= 4 && a.srv >= a.net) return "srv";
  if(a.net - m >= 4) return "net";
  var spread = Math.max(a.srv, a.fh, a.bh, a.net, a.vari) - Math.min(a.srv, a.fh, a.bh, a.net, a.vari);
  if(spread < 7) return "all";
  return "base";
}
function careerShape(g){
  var ra = g.over ? g.over.age : ageOf(g);
  if(g.bestAge !== null && g.bestAge < 22.5 && g.best && g.best <= 100) return "early";
  if(ra >= 36.5) return "long";
  if(g.bestAge !== null && g.bestAge >= 27) return "late";
  if(ra < 30) return "meteor";
  return g.bestAge !== null && g.bestAge < 24 ? "early" : "late";
}
function score(g){
  var bestPart = g.best ? Math.max(0, 100 - g.best) : 0;
  var titles = g.tt.SLAM + g.tt.FINALS + g.tt.T1000 + g.tt.T500 + g.tt.T250 + g.tt.OLY;
  var extra = titles > 99 ? (Math.min(titles, 999) - 99) / 1000 : 0;
  return g.tt.SLAM * 10000 + Math.min(titles, 99) * 100 + bestPart + extra;
}
function decodeScore(s){
  s = Number(s) || 0;
  var I = Math.floor(s + 1e-7), frac = Math.round((s - I) * 1000);
  var t = Math.floor((I % 10000) / 100);
  return { slams: Math.floor(I / 10000), titles: t + (t === 99 && frac > 0 ? frac : 0), best: I % 100 ? 100 - (I % 100) : null };
}
function cohortFates(g){
  return g.cohort.map(function(ci){
    var n = g.npc[ci], age = npcAge(g, n);
    var fate;
    if(n.best === null || n.best === undefined) fate = Z("没能打出职业排名", "never got a pro ranking");
    else fate = Z("最高世界第 " + n.best + (n.best <= 10 ? "，成了一代名将" : n.best <= 100 ? "" : ""), "career-high No. " + n.best + (n.best <= 10 ? ", became a star of the era" : ""));
    var ret = age > n.ra ? Z("，" + Math.floor(n.ra) + " 岁退役", ", retired at " + Math.floor(n.ra)) : (n.cur ? Z("，目前 #" + n.cur, ", now #" + n.cur) : "");
    return { n: n.n, c: cName(n.c), best: n.best || null, cur: n.cur || null, text: fate + ret };
  });
}
function hallOfFame(g){
  var tt = g.tt, pts = tt.SLAM * 10 + (g.st.wk1 ? 8 + g.st.wk1 / 10 : 0) + tt.FINALS * 3 + tt.T1000 * 1.5 + (tt.T500 + tt.T250) * 0.4
    + (tt.OLY ? 6 : 0) + (dblGold(g) ? 3 : 0) + (g.dslams || 0) * 3 + (g.flags.charity ? 2 : 0) + (g.flags.academy ? 3 : 0) + g.pop / 25;
  var reasons = [];
  if(tt.SLAM) reasons.push(Z(tt.SLAM + " 个大满贯", tt.SLAM + (tt.SLAM === 1 ? " Slam title" : " Slam titles")));
  if(g.st.wk1) reasons.push(Z("世界第一 " + g.st.wk1 + " 周", g.st.wk1 + (g.st.wk1 === 1 ? " week" : " weeks") + " at No. 1"));
  if(tt.OLY) reasons.push(Z("奥运金牌", "Olympic gold"));
  if(dblGold(g)) reasons.push(Z("奥运双打金牌", "Olympic doubles gold"));
  if(g.dslams) reasons.push(Z(g.dslams + " 个双打大满贯", g.dslams + (g.dslams === 1 ? " doubles Slam" : " doubles Slams")));
  var c = countryOf(g.country), weak = c && ((g.gender === "f" ? c.sF : c.sM) || 0) <= 0;
  if(weak && g.best && g.best <= 10){ pts += 4; reasons.push(Z("国家网球的开拓者", "Pioneer for your country's tennis")); }
  if(g.flags.charity || g.flags.academy) reasons.push(Z("回馈网球与社会", "giving back to tennis and society"));
  var inducted = tt.SLAM >= 3 || g.st.wk1 >= 20 || (g.dslams || 0) >= 6 || pts >= 30;
  return { inducted: inducted, pts: Math.round(pts), reasons: reasons.map(function(x){ return TC.rt(g, x); }) };
}
function lastFive(g, win){ g.l5 = ((g.l5 || "") + (win ? "1" : "0")).slice(-5); }
function h2h(g, o, win, x){
  if(!o || o.st === undefined || !o.n) return;
  g.h2h = g.h2h || {};
  var r = g.h2h[o.n] || (g.h2h[o.n] = { c: o.c, w: 0, l: 0 });
  if(g.exStory && !g.exStory.done && o.n === g.exStory.n) exMeet(g, o, win);
  if(win && r.l >= 3 && r.l > r.w && !g.flags.bkNem){ g.flags.bkNem = 1; breakCap(g, "mnt", 0.8, Z("输给 " + o.n + " " + r.l + " 次之后，你终于赢了一场。那天晚上你睡得特别香", "After " + r.l + " losses to " + o.n + ", you finally beat them. You slept like a baby that night")); }
  if(win) r.w++; else r.l++;
  r.y = g.year;
  if(x){
    var i = win ? 0 : 1;
    if(x.lv === "SLAM"){ (r.s || (r.s = [0, 0]))[i]++; if(x.fin) (r.f || (r.f = [0, 0]))[i]++; }
    if(x.lv === "FINALS" && x.left === 1) r.yf = (r.yf || 0) + 1;
    if(x.u){ r.u = r.u || {}; (r.u[x.u] || (r.u[x.u] = [0, 0]))[i]++; }
    r.x = { n: x.n, y: g.year, k: x.left, w: i ? 0 : 1, s: x.s };
  }
}
function exMeet(g, o, win){
  var x = g.exStory; x.met = (x.met || 0) + 1;
  if(x.met > 1 && (x.met > 4 || R(g) < 0.5)) return;
  var tense = x.mode === "tense" || (x.mode === "cold" && R(g) < 0.5);
  var t, i = x.met - 1, nm = o.n;
  var TW = [Z("碰上 " + nm + "，你赢了，可赛后握手只碰了一下指尖，镜头拍得一清二楚——矛盾更深了。", "You beat " + nm + ", but the handshake was barely a fingertip, and the cameras caught it all. The feud deepens."),
            Z("又一次赢了 " + nm + "，你全程没有看对方的包厢。记者问起，你只说了句「下一个问题」。", "Another win over " + nm + ". You never once looked at their box. Asked about it, you said: \"Next question.\""),
            Z("再胜 " + nm + "，网上吵翻了天，有人说你这场是打给" + (x.who || "前任") + "看的。", "You beat " + nm + " again and the internet explodes. Some say that match was a message to " + (x.who || "your ex") + ".")];
  var ez = x.who ? "你的前任 " + x.who + " " : "你的前任", ee = x.who ? "Your ex " + x.who : "Your ex";
  var TL = [Z("输给了 " + nm + "。看台上，" + ez + "在为对方鼓掌，网上关于你们三个人的段子又多了一轮。", "Lost to " + nm + ". " + ee + " was in the stands cheering for them, and the memes about the three of you keep coming."),
            Z("又输给 " + nm + "，热搜标题写着「情场赛场双失意」，你把手机扔到了一边。", "Lost to " + nm + " again. The headline reads \"Unlucky in love, unlucky on court.\" You toss your phone aside.")];
  var CW = [Z("赢下了 " + nm + "，网前握手时你们都笑了笑，好像也没那么尴尬了。", "Beat " + nm + ". You both smiled at the net. Maybe it's not so awkward after all."), Z("又赢了 " + nm + "，赛后对方拍了拍你的肩膀：「下次我会赢回来。」", "Beat " + nm + " again. Afterwards they patted your shoulder: \"I'll get you next time.\"")];
  var CL = [Z("输给了 " + nm + "，赛后你走过去说了句「打得好」，这次是真心的。", "Lost to " + nm + ". You walked over and said \"well played,\" and this time you meant it."), Z("又输给 " + nm + "，你在更衣室里给自己打气：至少这次没人拿你开玩笑了。", "Lost to " + nm + " again. In the locker room you remind yourself: at least nobody's joking about it anymore.")];
  if(tense){
    x.mode = "tense";
    t = win ? TW[i % TW.length] : TL[i % TL.length];
    addPop(g, 1); H.addAttr(g, "mnt", win ? 0.3 : -0.3);
  } else {
    t = win ? CW[i % CW.length] : CL[i % CL.length];
    addPop(g, 0.5);
  }
  log(g, "💔 " + t, "event", { hl: x.met === 1 });
}
function exResolve(g, how){
  var x = g.exStory; if(!x || x.done) return;
  x.done = g.year; addPop(g, 2); H.addAttr(g, "mnt", 0.5);
  log(g, "🤝 " + (how === "dbl" ? Z("和 " + x.n + " 一起捧起双打奖杯，赛后你们在场上紧紧拥抱。那些尴尬，都留在了过去。", "You and " + x.n + " lift the doubles trophy together and share a big hug on court. The awkwardness is behind you.") : Z("团体赛里你和 " + x.n + " 并肩作战拿下胜利，赛后你们击掌拥抱，冰释前嫌。", "Side by side with " + x.n + " in the team event, you win, high-five and hug it out. All is forgiven.")), "event", { hl: true });
}
function pruneH2H(g){
  var h = g.h2h; if(!h) return;
  var keys = Object.keys(h); if(keys.length < 300) return;
  keys.sort(function(a, b){ return (h[b].w + h[b].l) - (h[a].w + h[a].l); });
  keys.slice(200).forEach(function(k){ if(h[k].w + h[k].l <= 2) delete h[k]; });
}
function rivals(g){
  var h = g.h2h || {}, rival = null, master = null, servant = null;
  Object.keys(h).forEach(function(n){
    var r = h[n], t = r.w + r.l;
    if(t >= 5 && Math.abs(r.w - r.l) <= Math.max(2, t * 0.3) && (!rival || t > rival.t)) rival = { n: n, c: r.c, w: r.w, l: r.l, t: t };
    if(r.l >= 3 && r.l > r.w && (!master || r.l - r.w > master.d || (r.l - r.w === master.d && r.l > master.l))) master = { n: n, c: r.c, w: r.w, l: r.l, d: r.l - r.w };
    if(r.w >= 3 && r.w > r.l && (!servant || r.w - r.l > servant.d || (r.w - r.l === servant.d && r.w > servant.w))) servant = { n: n, c: r.c, w: r.w, l: r.l, d: r.w - r.l };
  });
  return { rival: rival, master: master, servant: servant };
}
function condition(g){
  var age = ageOf(g), s = g.spend, youth = age < 24 ? 0.5 : age < 27 ? 0.75 : 1;
  var risk = youth * g.p.inj * injCalm(g) * (age > 30 ? 1 + (age - 30) * 0.08 : 1) * (s.physio || g.phase === "college" ? 0.65 : 1) * (s.fit ? 0.85 : 1) * (s.elite ? 0.85 : 1) * D.FOCUS[g.focus].inj;
  return { risk: risk < 0.6 ? 0 : risk < 1.15 ? 1 : 2, l5: g.l5 || "", streak: g.wStreak || 0, inj: g.inj, ban: g.ban };
}
function ooLeft(g, o){
  if(o.per === "once") return g.flags[o.k] ? 0 : 1;
  return Math.max(0, (o.lim || 1) - (g.flags["oo_" + o.k] === g.year ? g.flags["oon_" + o.k] || 1 : 0));
}
function ooUse(g, o){ if(o.per !== "year") return; g.flags["oon_" + o.k] = g.flags["oo_" + o.k] === g.year ? (g.flags["oon_" + o.k] || 1) + 1 : 1; g.flags["oo_" + o.k] = g.year; }
function canEarly(g){ return g.phase === "junior" && !g.flags.path && ageOf(g) >= 16 && (g.tt.JSLAM > 0 || g.jbest === 1); }
function theOpen(n){ return /^(Australian|French|US) Open/.test(n) ? "the " + n : n; }
function bestMedal(g){ return ["金牌", "银牌", "铜牌"].filter(function(k){ return g.medals.some(function(m){ return m.m === k; }); })[0]; }
function eulogy(g){
  var parts = [], c = countryOf(homeOf(g)), cz = (c && TC.nm(c)) || g.nation0 || g.countryZh, now = homeOf(g) !== g.country ? ctyName(g) : "";
  var famZh = [Z("普通人家", "an ordinary family"), Z("小康之家", "a comfortable family"), Z("富裕之家", "a wealthy family")][g.fam];
  var ra = g.over ? Math.floor(g.over.age) : Math.floor(ageOf(g)), reason = g.over ? g.over.reason : "self";
  var styleZh = playstyleNm(playStyleNow(g));
  var s1 = Z("从" + cz + "的" + famZh + "出发", "You started out in " + famZh + " in " + inCty(cz));
  if(g.academyName) s1 += Z("，少年时去了" + g.academyName, " then went to " + academyNm(g) + " as a teenager");
  else if(g.flags.base14 && g.spend && g.flags.baseDone && g.log.some(function(e){ return /国家训练中心|地区网球训练中心|National Training Center|Regional Training Center/i.test(e.t); })) s1 += g.log.some(function(e){ return /地区网球训练中心|Regional Training Center/.test(e.t); }) ? Z("，在地区网球训练中心度过了少年时光", " then spent your teens at the Regional Training Center") : Z("，在国家训练中心度过了少年时光", " then spent your teens at the National Training Center");
  if(g.flags.degree) s1 += Z("，读完了大学", (/ then /.test(s1) ? " and" : " then") + " earned a college degree");
  else if(g.flags.ncaa) s1 += Z("，在大学打过 NCAA", (/ then /.test(s1) ? " and" : " then") + " played NCAA tennis in college");
  parts.push(s1.replace(/^(You started out .*?) then /, "$1, then ") + Z("。", ". "));
  if(now) parts.push(Z("后来你转籍，开始代表" + now + "出战。", "Later you switched and began representing " + inCty(now) + ". "));
  var s2;
  if(mainRole(g) === "double" && g.dbest && !g.slams.length){
    s2 = Z("后来你把职业生涯交给了双打，最高打到双打世界第 " + g.dbest + (g.dslams ? "，拿下 " + g.dslams + " 个双打大满贯" : g.dtt ? "，拿过 " + g.dtt + " 个双打冠军" : "") + "。", "Later you gave your career to doubles, reaching doubles No. " + g.dbest + (g.dslams ? " and winning " + g.dslams + " doubles Slam" + (g.dslams > 1 ? "s" : "") : g.dtt ? " and winning " + g.dtt + " doubles title" + (g.dtt > 1 ? "s" : "") : "") + ". ");
  } else if(g.slams.length){
    var f = g.slams[0], fw = (g.wins || []).filter(function(w){ return w.lv === "SLAM" && !w.d && w.y === f.y && w.a; })[0], age1 = fw ? fw.a : f.y - g.birthYear;
    s2 = Z(age1 + " 岁那年，你第一次捧起" + f.n + "的奖杯" + (g.slams.length > 1 ? "，之后又拿下 " + (g.slams.length - 1) + " 座，一共 " + g.slams.length + " 座大满贯" : "") + "。", "At " + age1 + " you lifted your first Slam trophy at " + theOpen(f.n) + (g.slams.length > 1 ? ", then added " + (g.slams.length - 1) + " more for " + g.slams.length + " Slams in all" : "") + ". ");
  } else if(g.best && g.best <= 10){ s2 = Z("你最高打到世界第 " + g.best + "，是离大满贯奖杯最近的那批人之一。", "You climbed as high as world No. " + g.best + ", right among the players closest to the big trophies. "); }
  else if(g.best && g.best <= 100){ s2 = Z("你闯进过世界前 100，最高第 " + g.best + "，在巡回赛上留下过自己的名字。", "You broke into the world top 100, peaking at No. " + g.best + ". You made a name for yourself on tour. "); }
  else if(g.best){ s2 = Z("你在挑战赛和 ITF 的路上走了很多年，最高世界第 " + g.best + "。", "You spent years grinding the Challenger and ITF circuits, with a career-high of No. " + g.best + ". "); }
  else s2 = Z("你没能拿到职业排名，但每一站比赛都是真的。", "You never got a pro ranking, but every match you played was real. ");
  parts.push(s2);
  if(g.flags.beatLegend) parts.push(Z(g.flags.beatLegend.y + " 年，你在 " + g.flags.beatLegend.ev + " 击败过一代名将 " + g.flags.beatLegend.n + "，那场比赛的录像你看了很多遍。", "In " + g.flags.beatLegend.y + " you beat the great " + g.flags.beatLegend.n + " at " + theOpen(g.flags.beatLegend.ev) + ". You've rewatched that match many times. "));
  else if(g.medals.length){ var bm = bestMedal(g), mz = cNm(medalCty(g, g.medals.filter(function(m){ return m.m === bm; })[0])); parts.push(Z("你还为" + mz + "拿过奥运" + bm + "。", "You also won Olympic " + medalNm(bm) + " for " + inCty(mz) + ". ")); }
  else if(g.dmedals && g.dmedals.length){ var dm = g.dmedals.slice().sort(function(a, b){ var o = ["金牌", "银牌", "铜牌"]; return o.indexOf(a.m) - o.indexOf(b.m); })[0]; var dz0 = cNm(medalCty(g, dm)); parts.push(Z("你还和 " + dm.p + " 一起，为" + dz0 + "拿过奥运双打" + dm.m + "。", "With " + dm.p + ", you also won Olympic doubles " + medalNm(dm.m) + " for " + inCty(dz0) + ". ")); }
  var bye = { body: Z(ra + " 岁，身体替你做了决定。", "At " + ra + ", your body made the call. "), injury: Z(ra + " 岁，伤病让你提前说再见。", "At " + ra + ", injuries forced an early goodbye. "), money: Z(ra + " 岁，现实让你收起了球拍。", "At " + ra + ", reality made you put the racket away. "), quit: Z(ra + " 岁，你选择了另一种人生。", "At " + ra + ", you chose a different life. "), self: Z(ra + " 岁，你在自己选择的时刻告别。", "At " + ra + ", you left on your own terms. ") }[reason] || "";
  var styleL = styleZh.toLowerCase();
  parts.push(Z("人们记住了你" + styleZh.replace(/型$/, "") + "的打法。", "People remember you as " + (/^[aeiou]/.test(styleL) ? "an " : "a ") + styleL + ". ") + bye);
  var hof = hallOfFame(g);
  if(hof.inducted) parts.push(Z("退役五年后，名人堂为你打开了大门。", "Five years after you retired, the Hall of Fame opened its doors to you."));
  else if(g.flags.academy) parts.push(Z("如今你的网球学院里，又有孩子拿起了球拍。", "Today, at your tennis academy, a new group of kids is picking up rackets."));
  else if(g.flags.charity) parts.push(Z("球场之外，你的基金还在帮助别人。", "Off the court, your foundation is still helping people."));
  else if(!g.best || g.best > 100) parts.push(Z("没有站上最高的领奖台，但你打完了属于自己的每一分。", "You never stood on the top step, but you played every point that was yours to play."));
  else parts.push(Z("这段路，你走得比 1000 个同龄人里的绝大多数都远。", "You went further down this road than almost anyone in a thousand kids your age."));
  return parts.join("").trim();
}
function summary(g){
  var st = playStyle(g), sh = careerShape(g);
  var titles = g.tt.SLAM + g.tt.FINALS + g.tt.T1000 + g.tt.T500 + g.tt.T250;
  return {
    name: g.name, country: ctyName(g), gender: g.gender, birthYear: g.birthYear,
    retireAge: g.over ? Math.floor(g.over.age) : Math.floor(ageOf(g)), reason: g.over ? g.over.reason : null,
    best: g.best, bestAge: g.bestAge ? Math.floor(g.bestAge) : null, jbest: g.jbest, dbest: g.dbest,
    slams: g.slams.slice(), slamCount: g.tt.SLAM, titles: titles, tt: g.tt, dtt: g.dtt, dslams: g.dslams,
    medals: g.medals.slice(), dmedals: (g.dmedals || []).slice(), prize: g.st.prize, w: g.st.w, l: g.st.l, wk1: g.st.wk1, top10: g.st.top10,
    title: titleNm(st, sh), styleKey: st, shapeKey: sh, slamBest: g.slamBest.slice(),
    msg: g.msg, stars: g.log.filter(function(e){ return e.s; }).map(function(e){ return { a: e.a, t: e.t }; }),
    cohort: cohortFates(g), score: score(g), seed: g.seed, ncaa: !!g.flags.ncaa, degree: !!g.flags.degree,
    academy: !!g.flags.academy, charity: g.flags.charity || 0, tax: g.st.tax || 0, spon: Math.round(acct(g).spon), spent: Math.round(g.st.spent), est: g.st.est || 0, exm: g.st.exm || 0,
    tw: g.st.tw || 0, tl: g.st.tl || 0, eulogy: eulogy(g), msgQ: g.msgQ || {},
    dw: g.st.dw || 0, dl: g.st.dl || 0, dblMode: mainRole(g) === "double" ? "double" : g.dbest ? "both" : "single", rec: g.rec || null, rivals: rivals(g),
    megaSum: g.flags.megaSum || 0, megaAge: g.flags.megaAge || 0,
    nation0: g.nation0 || null, luxury: (g.lux || []).slice(),
    hof: hallOfFame(g), hofYear: (g.over ? g.over.y : g.year) + 5, hist: g.hist || [], yhist: g.yhist || [], dttL: g.dttL || {},
    dslamN: g.dslamN || [0,0,0,0], dslamBest: g.dslamBest || [-1,-1,-1,-1], wins: (g.wins || []).slice(),
    champs: eraChamps(g), peakA: g.peakA || g.p.a, peakOvr: g.peakOvr || ovrOf(g.p.a),
    height: g.p.height, hand: g.p.hand, bh: g.p.bh, style: playstyleNm(playStyleNow(g)),
    ye1: g.st.ye1 || 0, calSlam: g.st.calSlam || 0, golden: !!g.st.golden, maxStreak: g.st.maxStreak || 0,
    careerSlam: g.flags.careerSlam || 0, careerGold: g.flags.careerGold || 0, masters: g.flags.masters || 0, mastersNm: mastersNm(g), m1000: masters(g).n, m1000All: masters(g).all.length, sun: g.st.sun || 0, dwk1: g.st.dwk1 || 0, beatLegend: g.flags.beatLegend || null,
    lf: TC.life ? TC.life.sum(g) : null, homeC: TC.homeOf(g),
    firstYear: g.birthYear + 12, lastYear: g.over ? g.over.y : g.year, gender2: g.gender, proYear: g.proY || null, replay: !!g.replay
  };
}
function eraChamps(g){
  var list = Object.keys(g.champs || {}).map(function(n){ var c = g.champs[n]; return { n: n, c: cName(c.c), s: c.s, f: c.f, lg: !!c.lg, h: g.h2h && g.h2h[n] ? { w: g.h2h[n].w, l: g.h2h[n].l } : null }; });
  list.push({ n: g.name, c: ctyName(g), s: g.tt.SLAM, f: g.tt.FINALS, me: true });
  list = list.filter(function(x){ return x.s > 0 || x.me; });
  list.sort(function(a, b){ return b.s - a.s || b.f - a.f || (a.me ? -1 : 1); });
  var top = list.slice(0, 8);
  if(!top.some(function(x){ return x.me; })){ top = list.slice(0, 7); top.push(list.filter(function(x){ return x.me; })[0]); }
  return top;
}
function ctyName(g){ var c = countryOf(g.country); return c && g.countryZh === c.zh ? TC.nm(c) : g.countryZh; }
function titleNm(st, sh){ if(D.titleName) return D.titleName(st, sh); return (isEn() && D.TITLES_EN ? D.TITLES_EN : D.TITLES)[st][sh]; }
function playstyleNm(k){ if(D.playstyleName) return D.playstyleName(k); return (isEn() && D.PLAYSTYLES_EN ? D.PLAYSTYLES_EN : D.PLAYSTYLES)[k]; }
function cohortAlive(age){ return curve(D.COHORT_ALIVE.map(function(x){ return [x[0], x[1]]; }), age); }

var H = {
  R: R, RN: RN, RI: RI, pick: pick, clamp: clamp, log: log, queue: queue, addPop: addPop, addMoney: addMoney, addSpon: addSpon, addSpent: addSpent,
  curR: curR, curBest: curBest, fmtMoney: fmtMoney, ageOf: ageOf, ovrOf: ovrOf, attrZh: attrZh, genName: genName, randCountry: randCountry,
  cName: cName, retire: retire, KEYS: KEYS, absWeek: absWeek, playEvent: playEvent, playOlympics: playOlympics, playDblOlympics: playDblOlympics,
  updateSponsor: updateSponsor, monthlyCost: monthlyCost, monthlyIncome: monthlyIncome, markMap: markMap,
  breakCap: breakCap, nearCap: nearCap, exResolve: exResolve, baseOpt: baseOpt, baseName: baseName, baseCat: baseCat, setAdultBase: setAdultBase,
  addAttr: function(g, k, d){
    if(d > 0) raiseAttr(g, k, d);
    else g.p.a[k] = clamp(g.p.a[k] + d, 10, 99);
  },
  countryOf: countryOf, hashSeed: hashSeed, traitOf: traitOf, luckOf: luckOf, playerSide: playerSide, simMatch: simMatch, sideOf: sideOf, oppAttrs: oppAttrs, curve: curve, winApprox: winApprox, npcAtRank: npcAtRank,
  addTaxable: addTaxable, h2h: h2h, wpick: wpick, playsDbl: playsDbl, olyMate: olyMate, npcAge: npcAge, legendOvr: legendOvr, evName: evName, rivals: rivals, ctyName: ctyName, slamNm: slamNm, roundZh: roundZh, titleNm: titleNm,
  nameFor: function(g, c, gd){ var sv = g.gender, n; g.gender = gd; n = uniqueName(g, c); g.gender = sv; return n; }
};

TC.fillList = fillList; TC.cutOf = cutOf; TC.qcutOf = qcutOf; TC.homeOf = homeOf; TC.fixHome = fixHome; TC.ooLeft = ooLeft; TC.ooUse = ooUse; TC.rivals = rivals; TC.fixNames = fixNames; TC.backfillRec = backfillRec; TC.dedupeLives = dedupeLives; TC.condition = condition; TC.canEarly = canEarly; TC.mainRole = mainRole; TC.roundZh = roundZh; TC.slamNm = slamNm;
TC.newGame = newGame;
TC.step = step;
TC.choose = choose;
TC.renderPending = renderPending; TC.topRival = topRival; TC.styleEdge = styleEdge; TC.oppStyle = oppStyle;
TC.autoChoice = autoChoice;
TC.nextPending = nextPending;
TC.ovrOf = ovrOf;
TC.dblOf = dblOf;
TC.ageOf = ageOf;
TC.summary = summary;
TC.score = score;
TC.decodeScore = decodeScore;
TC.fmtMoney = fmtMoney;
TC.cohortAlive = cohortAlive;
TC.cohortFates = cohortFates;
TC.monthlyCost = monthlyCost;
TC.monthlyIncome = monthlyIncome;
TC.npcAtRank = npcAtRank;
TC.retire = retire;
TC.segOf = segOf;
TC.calOf = calOf;
TC.heightNow = heightNow; TC.payYearly = payYearly; H.pickAcademy = pickAcademy; H.joinAcademy = joinAcademy; TC.gainText = gainText; H.gainText = gainText; TC.playStyleNow = playStyleNow; TC.surfMod = surfMod; TC.hallOfFame = hallOfFame;
TC.attrZh = attrZh; TC.attrIn = attrIn; TC.inCty = inCty; TC.medalNm = medalNm; TC.olyOf = olyOf; TC.olyTag = olyTag; TC.masters = masters; TC.mastersNm = mastersNm; TC.luxNm = luxNm; TC.ctyNmZh = ctyNmZh; TC.htText = htText;
TC.medalName = medalNm; TC.injPartName = partNm; H.partNm = partNm; H.medalNm = medalNm;
TC.cName = cName;
TC.evName = evName;
TC.lvZh = lvZh;
TC.popMult = popMult;
TC.aiSeason = aiSeason;
TC.KEYS = KEYS;
TC.OVR_W = OVR_W;
TC.H = H;
TC.randomSeedCode = randomSeedCode;
TC._simMatch = simMatch; TC._oppAttrs = oppAttrs; TC._sideOf = sideOf; TC._curve = curve;
})();
