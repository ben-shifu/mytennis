(function(){
var TC = window.TC = window.TC || {};
var D = TC.DATA;
var Z = TC.Z;

function SEP(){ return Z("、", ", "); }
function surfName(s){ return D.surfName ? D.surfName(s) : D.SURF_ZH[s]; }
function ctryName(H, code, fb){ var c = H.countryOf(code); return c ? TC.nm(c) : (fb || code); }
function homeName(g, H){ var c = H.countryOf(TC.homeOf(g)); return c ? TC.nm(c) : (g.nation0 || g.countryZh || g.country); }
function myCountry(g, H){ var c = H.countryOf(g.country); return c ? TC.nm(c) : (g.countryZh || g.country); }
function acaObj(k){ return D.ACADEMIES.filter(function(a){ return a.k === k; })[0]; }
function acaName(k){ var a = acaObj(k); return a ? TC.nm(a, "n") : Z("海外网球学院", "an overseas academy"); }
function txt(x, g, H){ return typeof x === "function" ? x(g, H) : Array.isArray(x) ? Z(x[0], x[1]) : x; }

var EV = TC.EV = {};

function idolOf(g, H){
  var best = null;
  (g.npc || []).forEach(function(n){
    if(!n.lg || !n.real || n.c !== g.country) return;
    var a = g.year - n.by; if(a >= 19 && a <= n.ra && (!best || n.lp > best.lp)) best = n;
  });
  return best;
}
function cohortFriend(g){
  var f = TC.cohortFates ? TC.cohortFates(g) : [];
  return f.length ? f[0].n : null;
}
function money(H, x){ return H.fmtMoney(x); }
function dz(g){ return g.dblMode === "double" ? "双打" : ""; }
function de(g){ return g.dblMode === "double" ? "doubles " : ""; }
function slamsOf(g){ var d = TC.mainRole(g) === "double", n = d ? (g.dslamN || [0, 0, 0, 0]).slice() : [0, 0, 0, 0]; if(!d) g.slams.forEach(function(s){ n[s.slam]++; }); return n; }
function proudest(g){
  var d = TC.mainRole(g) === "double", n = slamsOf(g), sum = n.reduce(function(a, b){ return a + b; }, 0), best = d ? g.dbest : g.best, i = n.indexOf(Math.max.apply(null, n)), med = (d ? g.dmedals : g.medals) || [], T = g.tt.SLAM + g.tt.FINALS + g.tt.T1000 + g.tt.T500 + g.tt.T250;
  var gold = med.some(function(m){ return m.m === "金牌"; });
  if(sum && n.every(function(x){ return x > 0; })) return Z("四大满贯，你一座都不会落下", "You'll win all four Slams. Every one");
  if(gold) return Z("你会站上奥运会最高的领奖台", "You'll stand on top of the Olympic podium");
  if(sum) return Z("你会捧起" + D.slamName(i, !!g.alias) + "的奖杯，是真的", "You'll lift the " + D.slamName(i, !!g.alias) + " trophy. For real");
  if(best === 1) return Z("有一天，你会是世界第一", "One day you'll be No. 1 in the world");
  if(g.flags.horse) return Z("没人看好你的那次，你一路打进了 16 强", "The time nobody believed in you, you'll reach the last 16");
  if(g.flags.beatLegend) return Z("你会赢 " + g.flags.beatLegend.n + "，别太早庆祝", "You'll beat " + g.flags.beatLegend.n + ". Don't celebrate too early");
  if(best && best <= 10) return Z("你会成为全世界最好的十个人之一", "You'll be one of the ten best in the world");
  if(!d && T) return Z("你会拿到冠军，那天记得多笑一会儿", "You'll win a title. Smile a little longer that day");
  if(best && best <= 100) return Z("你真的会打进世界前一百", "You really will make the top 100");
  return "";
}
function regret(g){
  var d = TC.mainRole(g) === "double", n = slamsOf(g), sum = n.reduce(function(a, b){ return a + b; }, 0), best = d ? g.dbest : g.best, bestR = Math.max.apply(null, (d ? g.dslamBest : g.slamBest) || [-1]), miss = [0, 1, 2, 3].filter(function(i){ return !n[i]; }), h = g.lf && g.lf.hard, rv = TC.H.rivals(g).rival;
  var fin = !d && g.rec ? g.rec.s.fin.reduce(function(a, x){ return a + x[1]; }, 0) : 0;
  if(sum && miss.length === 1) return Z("就差" + D.slamName(miss[0], !!g.alias) + "那一座，记得多练练那片场地", "Only " + (miss[0] === 2 && !g.alias ? "" : "the ") + D.slamName(miss[0], !!g.alias) + " got away. Practice a little more on that surface");
  if(!sum && bestR === 6) return Z("那场大满贯决赛会输，别怪自己", "You'll lose that Slam final. Don't blame yourself");
  if(!sum && best === 1) return Z("当上世界第一那天，也别忘了那座大满贯", "Even at No. 1, keep chasing that Slam");
  if(!sum && bestR === 5) return Z("离大满贯决赛只差一场，再勇敢一点", "One win short of a Slam final. Be a little braver");
  if(best && best > 1 && best <= 3) return Z("离世界第一只差一步，下次别回头看", "One step from No. 1. Next time, don't look back");
  if(h && h.w >= 20) return Z(h.a + " 岁那年会受重伤，慢慢来，别急着回去", "You'll be badly hurt at " + h.a + ". Take your time coming back");
  if(fin >= 3) return Z("会输掉 " + fin + " 场大满贯决赛，每一场都值得", "You'll lose " + fin + " Slam finals. Every one is worth it");
  if(rv && rv.t >= 12) return Z("你会遇到 " + rv.n + "，好好珍惜这个对手", "You'll meet " + rv.n + ". Treasure a rival like that");
  if(best && best > 10 && best <= 20) return Z("离前十只差一点，那几场硬仗再咬咬牙", "So close to the top 10. Hang on a little longer in the tough ones");
  if(best && best > 100 && best <= 150) return Z("离前一百只差一点，别太早说累", "So close to the top 100. Don't say you're tired too soon");
  return "";
}
function buildAsk(g, age, H){
  var cz = homeName(g, H), fam = g.fam, dm = age === 99 ? TC.mainRole(g) === "double" : g.dblMode === "double", rank = dm ? g.drank : g.rank, best = dm ? g.dbest : g.best, slams = dm ? g.dslams || 0 : g.tt.SLAM, DZ = dm ? "双打" : "", DE = dm ? "doubles " : "";
  var wk = g.p.weapon, weapon = H.attrZh(g.p.weapon), idol = idolOf(g, H), friend = cohortFriend(g);
  var strong = ((H.countryOf(g.country) || {})[g.gender === "f" ? "sF" : "sM"] || 0) > 0;
  var q, a;
  if(age === 12){
    q = [Z("12 岁，爸妈攒了很久的钱，才给你报上专项训练。", "Age 12. Your parents saved for a long time to pay for proper tennis lessons. "),
         Z("12 岁，你第一次走进" + cz + "的专项训练馆。", "Age 12. You walk into a real tennis training center in " + TC.inCty(cz) + " for the first time. "),
         Z("12 岁，家里给你请了私教，球拍一买就是三支。", "Age 12. Your family hires a private coach and buys you three rackets at once. ")][fam] +
        ({ mnt: Z("教练发现你在关键分上格外冷静。", "Your coach notices how calm you are on big points. "),
           body: Z("教练说你的跑动和耐力是同龄人里最好的。", "Your coach says your movement and stamina are the best in your age group. "),
           vari: Z("教练说你的手感天生细腻。", "Your coach says you were born with soft hands. ") }[wk] ||
         Z("教练盯着你的" + weapon + "看了很久。", "Your coach watches your " + weapon + " for a long time. ")) + Z("你为什么拿起球拍？", "Why did you pick up a racket?");
    a = [fam === 0 ? Z("想让爸妈不用再那么辛苦", "So Mom and Dad won't have to work so hard") : Z("因为喜欢球拍击球的那一声", "I love the sound of the ball off the strings"),
         idol ? H.pick(g, g.gender === "f" ? [Z("想成为网坛的 Queen", "To be the Queen of tennis"), Z("想成为下一个 GOAT", "To be the next GOAT"), Z("想成为红土女王", "To be the Queen of Clay")] : [Z("想成为下一个 GOAT", "To be the next GOAT"), Z("想成为红土之王", "To be the King of Clay"), Z("想成为草地之王", "To be the King of Grass")])
              : (strong ? Z("想站上大满贯的中心球场", "To walk out on a Grand Slam center court") : (H.countryOf(TC.homeOf(g)) || {}).rare ? Z("想成为" + cz + "第一个大满贯冠军", "To be " + TC.inCty(cz) + (/s$/.test(cz) ? "'" : "'s") + " first ever Grand Slam champion") : Z("想成为大满贯冠军", "To win a Grand Slam")),
         g.p.hand === "L" ? Z("教练说，左手是我天生的武器", "Coach says being a lefty is my secret weapon") : Z("想证明自己不比别人差", "To prove I'm as good as anyone"),
         Z("说不清，就是停不下来", "Can't explain it. I just can't stop")];
  } else if(age === 18){
    if(g.inj){ q = Z("18 岁生日是在康复中心过的，" + g.inj.part + "的伤还没好。你最怕什么？", "You spend your 18th birthday in rehab; the " + TC.injPartName(g.inj.part) + " injury still hasn't healed. What scares you most?");
      a = [Z("怕伤好了，状态回不来", "That my game won't come back after the injury"), Z("怕被同龄人甩开", "Falling behind my peers"), Z("不怕，伤病只是逗号", "Nothing. An injury is a comma, not a full stop"), Z("怕让家里白白花钱", "That my family's money was wasted on me")]; }
    else if(g.phase === "pro"){ var yp = g.year - (g.proY || g.year), rk = rank ? Z("，" + DZ + "世界排名第 " + rank, ", ranked " + DE + "No. " + rank + " in the world") : "";
      q = Z("18 岁，同龄人刚要选择去向，你已经" + (yp >= 1 ? "在职业赛场打了" + (yp === 1 ? "一年" : yp === 2 ? "两年" : " " + yp + " 年") : "是职业球员了") + rk + "。现在最怕什么？",
        "Age 18. Your friends are only now deciding what comes next, and you " + (yp >= 1 ? "already have " + (yp === 1 ? "a year" : yp === 2 ? "two years" : yp + " years") + " on the pro tour" : "are already a pro") + rk + ". What scares you most now?");
      a = [Z("怕成长跟不上期待", "Not improving as fast as people expect"), Z("怕年纪轻轻就受大伤", "A serious injury this early"), Z("什么都不怕，这才刚开始", "Nothing. This is only the beginning"), Z("怕错过了普通人的 18 岁", "Missing out on being a normal 18-year-old")]; }
    else if(g.jrank && g.jrank <= 10 || (rank && rank <= 300)){ q = Z("18 岁，你" + (g.jbest ? "曾是青少年世界第 " + g.jbest : "已经打进职业前 300") + "，所有人都说你是下一个巨星。你最怕什么？",
        "Age 18. " + (g.jbest ? "You were junior world No. " + g.jbest : "You're already inside the pro top 300") + ", and everyone says you're the next big thing. What scares you most?");
      a = [Z("怕配不上这些期待", "Not living up to the hype"), Z("怕在职业赛场站不住脚", "Getting blown off court by the pros"), Z("什么都不怕，就等这一天", "Nothing. I've waited for this day"), Z("怕身体跟不上野心", "My body not keeping up with my ambition")]; }
    else if(!g.jbest || g.jbest > 300){ q = Z("18 岁，同龄的伙伴一个个放下了球拍" + (g.jbest ? "，你的青少年排名停在 #" + g.jbest : "") + "。为什么还要坚持？",
        "Age 18. One by one, your friends have put down their rackets" + (g.jbest ? ", and your junior ranking topped out at #" + g.jbest : "") + ". Why keep going?");
      a = [Z("我还没摸到自己的极限", "I haven't found my limit yet"), Z("答应过自己，要打到 25 岁", "I promised myself I'd play until 25"), Z("就是喜欢，没有为什么", "I just love it. No reason needed"), Z("再给自己一年", "One more year, then we'll see")]; }
    else { q = Z("18 岁，青少年最高排名 #" + g.jbest + "，不上不下。站在岔路口，你最怕什么？", "Age 18. Career-high junior ranking #" + g.jbest + " — not bad, not great. At the crossroads, what scares you most?");
      a = [Z("怕选错路", "Taking the wrong road"), Z("怕让家人失望", "Letting my family down"), Z("怕努力了还是不够好", "Working hard and still not being good enough"), Z("怕自己先放弃", "Giving up on myself first")]; }
  } else if(age === 25){
    if(rank && rank <= 10){ q = Z("25 岁，你已是" + DZ + "世界第 " + rank + (slams ? "，手里握着 " + slams + " 座" + DZ + "大满贯奖杯" : "，离" + DZ + "大满贯只差最后一步") + "。接下来最想要什么？",
        "Age 25. You're " + DE + "world No. " + rank + (slams ? " with " + slams + " " + DE + "Slam title" + (slams > 1 ? "s" : "") + " in the cabinet" : ", one step away from a " + DE + "Slam") + ". What do you want most now?");
      a = [slams ? Z("更多的大满贯", "More Slams") : Z("第一座大满贯", "My first Slam"), rank === 1 ? Z("在世界第一的位置待得更久", "A longer stay at No. 1") : Z("世界第一", "World No. 1"), Z("健健康康多打几年", "A few more healthy years"), Z("多陪陪家人", "More time with my family")]; }
    else if(rank && rank <= 100){ q = Z("25 岁，" + DZ + "世界第 " + rank + "。你已经是巡回赛的一员，但离顶尖还隔着一段路。如果没有网球，你现在会在做什么？",
        "Age 25, " + DE + "world No. " + rank + ". You belong on tour now, but the very top is still a long way off. Without tennis, what would you be doing?");
      a = [Z("坐在办公室里，每天挤地铁", "Sitting in an office, squeezing onto the subway every day"), Z("在" + cz + "当网球教练", "Coaching tennis back in " + TC.inCty(cz)), Z("说不好，大概还在某个球场", "Hard to say. Probably still on a court somewhere"), Z("没想过，也不敢想", "Never thought about it. Don't want to")]; }
    else { q = Z("25 岁，你还在挑战赛和 ITF 之间奔波，" + (g.money < 20000 ? "存款只剩 " + money(H, g.money) + "。" : "" + DZ + "排名停在 " + (rank ? "#" + rank : "榜外") + "。") + (friend ? "同届的 " + friend + " 已经改行了。" : "") + "为什么还不放弃？",
        "Age 25, still grinding between Challengers and ITFs. " + (g.money < 20000 ? "Only " + money(H, g.money) + " left in the bank. " : "Your " + DE + "ranking is stuck at " + (rank ? "#" + rank : "unranked") + ". ") + (friend ? friend + ", from your cohort, has already moved on. " : "") + "Why not quit?");
      a = [Z("因为我离突破只差一点点", "Because I'm this close to a breakthrough"), Z("因为家里人还在看我的比赛", "Because my family still watches every match"), Z("因为放弃比坚持更难", "Because quitting is harder than keeping on"), Z("其实我也在犹豫", "Honestly, I'm not sure anymore")]; }
  } else if(age === 30){
    if(slams){ q = Z("30 岁，你已经拿了 " + slams + " 座" + DZ + "大满贯。还想再拿几座？", "Age 30, with " + slams + " " + DE + "Slam title" + (slams > 1 ? "s" : "") + ". How many more do you want?");
      a = [Z("一座都不想少拿", "Every single one I can get"), Z("能再拿一座就满足了", "One more and I'm happy"), Z("数字不重要，享受比赛", "Numbers don't matter. I just enjoy it"), Z("想把最后一座留在主场", "I want the last one on home soil")]; }
    else if(g.wear > 1.5){ q = Z("30 岁，你的伤病记录比奖杯还长。身体还能撑多久？", "Age 30. Your injury list is longer than your trophy list. How long can your body hold up?");
      a = [Z("打到打不动为止", "Until it can't anymore"), Z("再拼两三年", "Two or three more years"), Z("看身体的意思", "My body will decide"), Z("已经在想退役后的生活了", "I'm already thinking about life after tennis")]; }
    else { q = Z("30 岁，" + DZ + "最高排名 #" + (best || "—") + "。很多同龄人已经离开赛场，你觉得自己还能打多久？", "Age 30, " + DE + "career-high #" + (best || "—") + ". Many of your peers have left the tour. How long do you think you can go on?");
      a = [Z("我的巅峰还没来", "My peak is still ahead"), Z("再拼两三年", "Two or three more years"), Z("看身体的意思", "My body will decide"), Z("已经在想退役后的生活了", "I'm already thinking about life after tennis")]; }
  } else {
    var reason = g.over ? g.over.reason : "self", ra = g.over ? Math.floor(g.over.age) : Math.floor(H.ageOf(g));
    var tail = Z("想对 12 岁的自己说什么？", "What would you tell your 12-year-old self?");
    if(slams >= 5) q = Z("告别仪式上，" + slams + " 座" + DZ + "大满贯奖杯摆成一排，全场起立。", "At your farewell ceremony, " + slams + " " + DE + "Slam trophies stand in a row and the whole stadium rises. ") + tail;
    else if(slams) q = Z("最后一次走下球场，" + slams + " 座" + DZ + "大满贯奖杯在你身后闪着光。", "You walk off court for the last time, " + slams + " " + DE + "Slam " + (slams > 1 ? "trophies" : "trophy") + " shining behind you. ") + tail;
    else if(reason === "money") q = Z(ra + " 岁，存款见底，你把球拍收进了柜子。", "At " + ra + ", with your savings gone, you put the rackets away. ") + tail;
    else if(reason === "injury") q = Z("伤病带走了你的网球，" + ra + " 岁的你在病床上做了决定。", "Injury took tennis from you. At " + ra + ", you made the call from a hospital bed. ") + tail;
    else if(reason === "quit") q = Z(ra + " 岁，你决定换一种活法。", "At " + ra + ", you decide to live a different life. ") + tail;
    else q = Z("最后一场比赛结束，" + (best ? "" + DZ + "最高世界第 " + best + " 的你" : "你") + "向看台挥了挥手。", "Your last match is over. " + (best ? "Career-high " + DE + "No. " + best + ", you" : "You") + " wave to the stands. ") + tail;
    a = [proudest(g) || Z("谢谢你当年没有放弃", "Thank you for not giving up back then"),
         fam === 0 ? Z("记得多给爸妈打电话", "Call Mom and Dad more often") : Z("多陪陪家人", "Spend more time with family"),
         regret(g) || Z("输球那天，才是学东西的时候", "The days you lose are the days you learn"),
         Z("再来一次，我还选网球", "If I could do it again, I'd still choose tennis")];
  }
  return { q: q, a: a };
}
EV.ask = {
  render: function(g, p, H){
    if(!p.q){ var b = buildAsk(g, p.age, H); p.q = b.q; p.a = b.a; }
    return { title: p.age === 99 ? Z("告别", "Farewell") : Z(p.age + " 岁", "Age " + p.age), text: p.q, options: p.a.map(function(a){ return { label: a }; }), input: true, kind: "ask" };
  },
  apply: function(g, p, idx, text, H){
    if(!p.q){ var b = buildAsk(g, p.age, H); p.q = b.q; p.a = b.a; }
    var ans = (text && String(text).trim()) ? String(text).trim().slice(0, 40) : p.a[idx] || p.a[0];
    g.msg[p.age] = ans;
    g.msgQ = g.msgQ || {}; g.msgQ[p.age] = p.q;
    H.log(g, Z("💬 「" + ans + "」", "💬 \"" + ans + "\""), "msg");
    if(p.age === 99) g.done = true;
  },
  auto: function(g, p, H){ return H.RI(g, 0, 3); }
};

EV.plan = {
  render: function(g, p){
    var seg = D.SEGMENTS[p.seg];
    var items = p.items.map(function(it){
      var st = it.entry === "main" ? Z("可直接进正赛", "Direct entry to main draw") : it.entry === "q" ? Z("要打资格赛", "Qualifying needed") : it.top ? Z("前十不打 250（本国或卫冕除外）", "Top 10 skip 250s (unless at home or defending)") : it.wc ? Z("排名不够，可能拿到本土外卡", "Ranking too low; home wildcard possible") : Z("排名不够", "Ranking too low");
      var rec = !!it.entry && !it.sq;
      return { k: it.k, label: Z(it.n + "（" + surfName(it.s) + "）", it.n + " (" + surfName(it.s) + ")"), sub: (it.d === 1 ? Z("下周", "Next week") : Z(it.d + " 周后", "In " + it.d + " weeks")) + " · " + st, checked: rec, disabled: !it.entry };
    });
    return { title: Z("赛程规划 · " + p.y + " " + TC.nm(seg), "Schedule · " + p.y + " " + TC.nm(seg)), text: Z("接下来两个月想打哪些巡回赛？没勾选的周会去打挑战赛或休息。", "Which tour events do you want to play in the next two months? Unchecked weeks go to Challengers or rest."), kind: "plan", items: items };
  },
  apply: function(g, p, idx, text, H){
    var sel = null;
    try { sel = text ? JSON.parse(text) : null; } catch(e){ sel = null; }
    g.plan = g.plan || {};
    Object.keys(g.plan).forEach(function(k){ if(Number(k.split("_")[0]) < g.year - 1) delete g.plan[k]; });
    var chosen = [];
    p.items.forEach(function(it){
      if(!it.entry) return;
      var on = sel ? sel.indexOf(it.k) >= 0 : true;
      g.plan[it.k] = on ? 1 : 0;
      if(on) chosen.push(it.n);
    });
    H.log(g, Z("🗓 未来两个月：" + (chosen.length ? "计划参加 " + chosen.join("、") : "不打巡回赛，专心低级别赛事和训练"),
               "🗓 Next two months: " + (chosen.length ? "planning to play " + chosen.join(", ") : "no tour events, focusing on lower-level events and training")), "info");
  },
  auto: function(){ return 0; }
};

EV.offseason = {
  render: function(g, p, H){
    var age = Math.floor(H.ageOf(g));
    return { title: Z("休赛期 · " + g.year + " 年 12 月", "Off-season · Dec " + g.year), text: Z("赛季结束了。这个冬天怎么安排？", "The season is over. How will you spend the winter?"), options: [
      { label: Z("彻底休息", "Full rest"), sub: Z("新赛季前两个月伤病减半，职业寿命略增", "Half the injuries for the first two months; a slightly longer career") },
      { label: Z("体能储备", "Fitness block"), sub: Z("身体 +1.5～2.5" + (g.spend.fit ? "（有体能师效果更好）" : ""), "Fitness +1.5–2.5" + (g.spend.fit ? " (better with your fitness coach)" : "")) },
      { label: Z("技术打磨", "Technical work"), sub: g.train.length ? Z("训练重点（" + g.train.map(H.attrZh).join("、") + "）各 +1.5", "Training focus (" + g.train.map(H.attrZh).join(", ") + ") +1.5 each") : Z("补最弱的一项技术 +2", "Weakest shot +2") },
      { label: Z("热带集训营", "Tropical training camp"), sub: Z("$25,000，身体 +1、训练重点 +1、心理 +0.5", "$25,000: Fitness +1, training focus +1, Mental +0.5") },
      { label: Z("商业与公益活动", "Commercial & charity work"), sub: Z("人气 +，赚一笔商业收入", "Popularity up, plus some commercial income") }
    ] };
  },
  apply: function(g, p, idx, t, H){
    var KEYS = H.KEYS;
    function weakest(){ var ks = ["srv","fh","bh","net","vari"]; ks.sort(function(a, b){ return g.p.a[a] - g.p.a[b]; }); return ks[0]; }
    var DL = g.phase === "pro" ? dealOn(g, H) : [];
    if(DL.length){ g.fatigue += 4; H.addPop(g, 1); var dc = CATS[DL[g.year % DL.length].c] || CATS.sport; H.log(g, vary(g, [["📸 品牌合同：休赛期出席了一周商业活动。", "📸 Brand contract: you spent a week of the off-season on sponsor duties."], dc.a, ["📸 品牌合同：跑了几座城市的门店，和球迷合影到脸僵。", "📸 Brand contract: store visits in several cities, smiling for photos until your face goes stiff."]]), "money"); }
    if(idx === 3 && g.money < 25000){ idx = 1; H.log(g, Z("休赛期：钱不够去热带集训营，改为度假 + 体能。", "Off-season: not enough money for the tropical camp, so it's a holiday plus fitness instead."), "info"); }
    if(idx === 5 && g.money < 120000){ idx = 1; H.log(g, Z("休赛期：强化训练要 $120,000，钱不够，改为度假 + 体能。", "Off-season: the intensive camp costs $120,000 and you can't afford it, so it's a holiday plus fitness instead."), "info"); }
    if(idx === 5){
      H.addMoney(g, -120000); g.fatigue = Math.round(g.fatigue / 2);
      var ks5 = (g.train.length ? g.train : [weakest()]).concat(["body"]);
      var near5 = ks5.filter(function(k){ return H.nearCap(g, k); });
      var gain5 = ks5.map(function(k){ var v0 = g.p.a[k]; H.addAttr(g, k, 1.8); return H.gainText(k, v0, g.p.a[k]); });
      var m0 = g.p.a.mnt; H.addAttr(g, "mnt", 0.6);
      H.log(g, Z("⛰ 休赛期：高原强化训练（-$120,000）：" + gain5.join("、") + "、" + H.gainText("mnt", m0, g.p.a.mnt) + "。",
                 "⛰ Off-season: altitude training camp (-$120,000): " + gain5.join(", ") + ", " + H.gainText("mnt", m0, g.p.a.mnt) + "."), "info", { hl: true });
      near5.forEach(function(k, i){ H.breakCap(g, k, 0.4, i === 0 ? vary(g, [["高强度的专项训练把你推到了新的高度", "Brutal specialist training pushed you to a new level"], ["山上最后一周，你做到了以前做不到的动作", "In the last week up the mountain you did things you never could before"], ["教练组给你的训练计划又加了一档，你扛下来了", "The coaches raised the bar again, and you cleared it"]]) : ""); });
      return;
    }
    if(idx === 6){
      g.fatigue = 0; H.addPop(g, 2);
      H.log(g, Z("🎾 休赛期：去" + (g.countryZh ? homeName(g, H) : "家乡") + "的学校和社区上了一个月公益网球课。", "🎾 Off-season: a month of free tennis classes at schools and community courts in " + (g.countryZh ? TC.inCty(myCountry(g, H)) : "your hometown") + "."), "info");
      if(H.R(g) < 0.35){ var tk = H.pick(g, ["vari","net","mnt"]); H.breakCap(g, tk, 0.6, Z("给孩子们讲动作要领的时候，你自己反而想通了一些事", "Explaining technique to the kids, you figured something out yourself")); }
      return;
    }
    if(idx === 0){ g.restW = (g.restW || 0) + 20; g.flags.calmW = H.absWeek(g) + 13; g.wear = Math.max(0, g.wear - 0.2); if(g.inj) g.inj.w = Math.max(1, g.inj.w - 3); H.log(g, vary(g, [["🛌 休赛期：彻底放松，和家人过了一个长假。", "🛌 Off-season: a long, lazy holiday with family."], ["🛌 休赛期：球拍锁进柜子，睡了整整一周懒觉。", "🛌 Off-season: rackets locked away, a full week of sleeping in."], ["🛌 休赛期：回老家住了一个月，天天陪爸妈买菜做饭。", "🛌 Off-season: a month back home, shopping and cooking with Mom and Dad."], ["🛌 休赛期：去海边待了两周，谁提网球谁请客。", "🛌 Off-season: two weeks by the sea. Whoever mentions tennis buys dinner."], ["🛌 休赛期：和老朋友去爬山，手机没信号的日子真好。", "🛌 Off-season: hiking with old friends. Days without a phone signal are the best."]]), "info"); }
    else if(idx === 1){ var b0 = g.p.a.body; H.addAttr(g, "body", 1 + (g.spend.fit ? 0.8 : 0)); g.fatigue = 0; H.log(g, vary(g, [["🏖 休赛期：度假两周，再练三周体能", "🏖 Off-season: two weeks of holiday, then three weeks of fitness"], ["🏃 休赛期：每天清晨跑沙滩，下午泡力量房", "🏃 Off-season: beach runs at dawn, weights in the afternoon"], ["🏃 休赛期：跟着田径队练了几周冲刺", "🏃 Off-season: a few weeks of sprints with a track team"], ["🚴 休赛期：换成骑车和游泳，把腿部力量重新打牢", "🚴 Off-season: cycling and swimming to rebuild your legs"]]) + Z("（" + H.gainText("body", b0, g.p.a.body) + "）。", " (" + H.gainText("body", b0, g.p.a.body) + ")."), "info"); }
    else if(idx === 2){ var ks = g.train.length ? g.train : [weakest()]; var gain = ks.map(function(k){ var v0 = g.p.a[k]; H.addAttr(g, k, g.train.length ? 1 : 1.5); return H.gainText(k, v0, g.p.a[k]); }); g.fatigue = 0; H.log(g, vary(g, [["🏖 休赛期：度假两周，再打磨技术", "🏖 Off-season: two weeks of holiday, then technical work"], ["🎯 休赛期：和教练关起门来抠动作，一筐一筐地喂球", "🎯 Off-season: behind closed doors with your coach, basket after basket"], ["🎯 休赛期：每天先看一小时录像，再上场改细节", "🎯 Off-season: an hour of video every day, then out to fix the details"], ["🎯 休赛期：找了三位风格完全不同的陪练轮流对打", "🎯 Off-season: three hitting partners with completely different styles"]]) + Z("（" + gain.join("、") + "）。", " (" + gain.join(", ") + ")."), "info"); }
    else if(idx === 3){ g.flags.campY = g.year; H.addMoney(g, -25000); g.fatigue = 0; H.addAttr(g, "body", 1); (g.train.length ? g.train : [weakest()]).forEach(function(k){ H.addAttr(g, k, 1); }); H.addAttr(g, "mnt", 0.5); g.fatigue = 0; H.log(g, vary(g, [["🌴 休赛期：去热带集训营练了一个月。", "🌴 Off-season: a month at a tropical training camp."], ["🌴 休赛期：在热带的湿热里一天两练，球衣能拧出水。", "🌴 Off-season: two sessions a day in tropical heat. You could wring out your shirt."], ["🌴 休赛期：集训营里来了好几位巡回赛球员，天天打对抗。", "🌴 Off-season: several tour players join your camp, and it's match play every day."], ["🌴 休赛期：集训营最后一天，教练组输给了你们，请全队吃了海鲜。", "🌴 Off-season: on the last day of camp the coaches lose to the players and buy everyone seafood."]]), "info"); }
    else { H.addPop(g, 3); var m = Math.round(3000 + g.pop * (H.curR(g) && H.curR(g) <= 100 ? 2500 : 400)); H.addSpon(g, m); g.fatigue = Math.max(0, g.fatigue - 30); H.log(g, vary(g, [["📸 休赛期：商业与公益活动", "📸 Off-season: commercial and charity appearances"], ["📸 休赛期：打了几场表演赛，跑了几个品牌活动", "📸 Off-season: a few exhibitions and brand events"], ["📸 休赛期：飞了五座城市，行程比赛季还满", "📸 Off-season: five cities, a schedule busier than the season"]]) + Z("，收入 " + H.fmtMoney(m) + "。", ", earning " + H.fmtMoney(m) + "."), "money"); }
  },
  auto: function(g, p, H){
    if(g.fatigue > 40 || H.ageOf(g) > 32) return 0;
    if(g.money > 80000) return 3;
    return H.ageOf(g) < 20 ? 2 : 1;
  }
};

EV.base14 = {
  render: function(g, p, H){
    if(!p.acaK && p.nat !== undefined) p.acaK = H.pickAcademy(g).k;
    if(p.nat === undefined){
      var c = H.countryOf(g.country) || { fed: 0.5 }, ovr = H.ovrOf(g.p.a);
      p.nat = c.fed >= 0.6 ? ovr >= 42 + D.OPP_SHIFT + H.R(g) * 6
                           : ovr >= 45 + D.OPP_SHIFT + H.R(g) * 6 && H.R(g) < 0.6;
      p.aca = ovr >= 47 + D.OPP_SHIFT && H.R(g) < 0.45;
      p.acaK = H.pickAcademy(g).k;
    }
    var txt0 = Z("13 岁，教练建议你换一个训练环境。" + (p.nat ? "你入选了国家训练中心。" : "国家训练中心这次没有选上你，但可以自费进入。") + (p.aca ? "一所海外网球学院愿意给你奖学金。" : ""),
                 "Age 13. Your coach thinks it's time for a new training environment. " + (p.nat ? "You've been selected for the National Training Center. " : "The National Training Center didn't pick you this time, but you can join as a paying player. ") + (p.aca ? "An overseas tennis academy is offering you a scholarship." : ""));
    return { title: Z("训练基地", "Training base"), text: txt0, options: [
      { label: Z("留在本地俱乐部", "Stay at the local club"), sub: Z("$300/月，离家近", "$300/month, close to home") },
      { label: Z("去国家训练中心", "Join the National Training Center"), sub: p.nat ? Z("入选，免费", "Selected, free") : Z("自费 $1,000/月", "Self-funded, $1,000/month") },
      { label: Z("去" + acaName(p.acaK), "Go to " + acaName(p.acaK)), sub: p.aca ? Z("奖学金，免费", "Scholarship, free") : Z("自费 $6,000/月", "Self-funded, $6,000/month") }
    ] };
  },
  apply: function(g, p, idx, t, H){
    g.spend.base = idx;
    g.baseFree = (idx === 1 && p.nat) || (idx === 2 && p.aca);
    if(idx === 2) H.joinAcademy(g, acaObj(p.acaK) || H.pickAcademy(g));
    var an = acaName(p.acaK);
    H.log(g, [Z("🏠 你留在了本地俱乐部训练。", "🏠 You stay and train at your local club."),
              Z("🏟 你" + (g.baseFree ? "作为入选队员" : "自费") + "进入了国家训练中心。", "🏟 You join the National Training Center" + (g.baseFree ? " as a selected player." : ", paying your own way.")),
              Z("✈️ 你" + (g.baseFree ? "拿着奖学金" : "自费") + "去了" + an + "，开始寄宿生活。", "✈️ You head to " + an + (g.baseFree ? " on a scholarship" : ", paying your own way") + ", and start life as a boarder.")][idx], "info");
  },
  auto: function(g, p, H){ if(p.aca) return 2; if(p.nat) return 1; return g.money > 150000 ? 2 : 0; }
};

EV.path = {
  render: function(g, p, H){
    var ovr = H.ovrOf(g.p.a);
    var ncaa = (g.jrank && g.jrank <= 400) || ovr >= 58 + D.OPP_SHIFT || (g.rank && g.rank <= 900);
    var full = (g.jrank && g.jrank <= 100) || ovr >= 66 + D.OPP_SHIFT;
    var t0 = p.early ? Z((g.tt.JSLAM ? "你已经是青少年大满贯冠军" : "你登上过青少年世界第一") + "，经纪人建议你提前转职业：第一年有 3 张巡回赛正赛外卡，优先给本国的赛事。", (g.tt.JSLAM ? "You're already a Junior Grand Slam champion" : "You've been the junior world No. 1") + ", and your agent says it's time to turn pro early: you'd get 3 tour main-draw wildcards in your first year, home events first.") :
      Z("青少年生涯结束了" + (g.jbest ? "（最高青少年排名 #" + g.jbest + "）" : "") + "。站在 18 岁的岔路口，下一步怎么走？", "Your junior career is over" + (g.jbest ? " (career-high junior ranking #" + g.jbest + ")" : "") + ". At 18, you're at a crossroads. What's next?");
    if(p.early) return { title: Z("人生岔路口", "Crossroads"), text: t0, options: [
      { label: Z("转职业", "Turn pro"), sub: Z("马上开始积累职业积分和奖金；但要自己负担教练和巡回开销", "Start earning ranking points and prize money now, but you pay for your own coach and travel") },
      { label: Z("继续打青少年", "Stay in juniors"), sub: Z("稳一点；想好了随时可以在「本季重心」里转职业", "Play it safe; you can turn pro any time from Season focus") } ] };
    return { title: Z("人生岔路口", "Crossroads"), text: t0, options: [
      { label: Z("转职业", "Turn pro"), sub: Z("马上开始积累职业积分和奖金；但要自己负担教练和巡回开销", "Start earning ranking points and prize money now, but you pay for your own coach and travel") },
      { label: Z("去美国读 NCAA", "Play NCAA college tennis in the US"), sub: ncaa ? (full ? Z("全额奖学金：四年免费的教练、体能和理疗，比赛经验和见识会让你更聪明、也更有名气；代价是晚几年冲职业排名，读书期间不能拿奖金", "Full scholarship: four years of free coaching, fitness and physio; the matches and experience make you smarter and better known. The cost: a later start on the pro rankings, and no prize money while in school") : Z("部分奖学金：同样有学校的团队和成长，代价是晚几年冲职业、不能拿奖金", "Partial scholarship: you still get the school's team and development, but a later pro start and no prize money")) : Z("没有收到录取", "No offers received"), disabled: !ncaa },
      { label: Z("放弃职业网球", "Give up pro tennis"), sub: Z("去读普通大学，网球成为爱好", "Go to a regular university; tennis becomes a hobby") }
    ] };
  },
  apply: function(g, p, idx, t, H){
    var ovr = H.ovrOf(g.p.a);
    var ncaa = (g.jrank && g.jrank <= 400) || ovr >= 58 + D.OPP_SHIFT || (g.rank && g.rank <= 900);
    if(p.early){ if(idx === 1) idx = 2; } else if(idx === 1 && !ncaa) idx = 0;
    if(idx === 0){
      g.phase = "pro"; H.log(g, Z("🚀 你正式转为职业球员。", "🚀 You officially turn pro."), "info", { hl: true });
      if(p.early){ g.twc = { n: 3, until: H.absWeek(g) + 52 }; H.log(g, Z("🎟 巡回赛给了青少年冠军 3 张正赛外卡，一年内有效。", "🎟 The tour gives its junior champion 3 main-draw wildcards, good for one year."), "info", { hl: true }); }
    }
    else if(idx === 1){
      g.phase = "college"; g.flags.ncaa = 1;
      var lvl = (g.jrank && g.jrank <= 60) || ovr >= 68 + D.OPP_SHIFT ? 3 : (g.jrank && g.jrank <= 200) || ovr >= 62 + D.OPP_SHIFT ? 2 : 1;
      var pool = D.SCHOOLS.filter(function(s){ return Math.abs(s.t - lvl) <= (H.R(g) < 0.3 ? 1 : 0); });
      var sc = H.pick(g, pool.length ? pool : D.SCHOOLS);
      g.college = { year: 1, w: 0, l: 0, ita: null, team: (sc.t - 2) * 1.5 + H.RN(g), school: TC.nm(sc, "n") };
      var full = (g.jrank && g.jrank <= 100) || ovr >= 66 + D.OPP_SHIFT;
      H.log(g, Z("🎓 你拿到" + g.college.school + "的" + (full ? "全额" : "部分") + "奖学金，开始打 NCAA。", "🎓 You accept a " + (full ? "full" : "partial") + " scholarship to " + g.college.school + " and start playing NCAA tennis."), "info", { hl: true });
    } else if(p.early){ g.flags.path = 0; H.log(g, Z("你决定继续打青少年比赛。", "You decide to stay in juniors for now."), "info"); }
    else { H.retire(g, "quit"); }
  },
  auto: function(g, p, H){
    var ovr = H.ovrOf(g.p.a);
    if(p.early) return H.R(g) < 0.5 ? 0 : 1;
    if(ovr >= 71 + D.OPP_SHIFT) return 0;
    if((g.jrank && g.jrank <= 400) || ovr >= 58 + D.OPP_SHIFT) return 1;
    return 0;
  }
};

EV.college = {
  render: function(g, p){
    var C = g.college;
    var why = p.self ? Z("你在考虑提前离开" + C.school + "。", "You're thinking about leaving " + C.school + " early.") : Z("你在 " + C.school + " 打成了 ITA #" + (C.ita || "—") + "，职业经纪人找上门，建议你提前转职业。", "You've reached ITA #" + (C.ita || "—") + " at " + C.school + ", and a pro agent comes knocking, urging you to turn pro early.");
    return { title: Z("提前转职业？", "Turn pro early?"), text: why, options: [
      { label: Z("留下读完", "Stay and graduate"), sub: Z("继续享受学校的免费团队；毕业拿学位，人气和比赛理解更好，但晚几年冲排名", "Keep the school's free support team; graduate with a degree, more popularity and match sense, but a later start on the rankings") },
      { label: Z("现在转职业", "Turn pro now"), sub: Z("马上开始拿奖金、积累职业积分；从此自负开销，放弃学位", "Start earning prize money and ranking points now; pay your own way and leave without a degree") } ] };
  },
  apply: function(g, p, idx, t, H){
    if(idx === 1){ g.phase = "pro"; g.college = null; H.log(g, Z("🚀 你离开大学，转为职业球员。", "🚀 You leave college and turn pro."), "info", { hl: true }); }
    else H.log(g, Z("📚 你决定把大学读完。", "📚 You decide to finish your degree."), "info");
  },
  auto: function(g, p, H){ return H.ovrOf(g.p.a) >= 74 + D.OPP_SHIFT ? 1 : 0; }
};

EV.surgery = {
  render: function(g, p){
    return { title: Z("伤病抉择", "Injury decision"), text: Z(p.part + "伤势严重。医生给了两个方案：", "Your " + TC.injPartName(p.part) + " injury is serious. The doctors offer two options:"), options: [
      { label: Z("手术", "Surgery"), sub: Z("约 $" + (p.sev === 4 ? "40,000" : "18,000") + "，恢复时间更确定", "About $" + (p.sev === 4 ? "40,000" : "18,000") + "; a more predictable recovery") },
      { label: Z("保守治疗", "Conservative treatment"), sub: Z("省钱，但恢复更慢，可能复发", "Cheaper, but slower recovery and a risk of relapse") }
    ] };
  },
  apply: function(g, p, idx, t, H){
    if(!g.inj) return;
    if(idx === 0){
      H.addMoney(g, p.sev === 4 ? -40000 : -18000);
      g.wear += p.sev === 4 ? 1.0 : 0.4;
      H.log(g, Z("🏥 你接受了手术。", "🏥 You have surgery."), "inj");
    } else {
      g.inj.w = Math.round(g.inj.w * 1.35);
      g.wear += p.sev === 4 ? 1.6 : 0.7;
      if(H.R(g) < 0.3) H.addAttr(g, "body", -3);
      H.log(g, Z("🧊 你选择保守治疗。", "🧊 You opt for conservative treatment."), "inj");
    }
  },
  auto: function(g, p){ return g.money > 30000 ? 0 : 1; }
};

EV.crisis = {
  render: function(g, p, H){
    var opts = [
      { label: Z("向家里借钱", "Borrow from family"), sub: g.fam > 0 ? Z("家里能帮一点", "They can help a little") : Z("家里也不宽裕", "Money is tight at home too"), disabled: g.flags.borrowed >= 2 },
      { label: Z("去教球、当陪练", "Coach and hit with others"), sub: Z("三个月少打比赛，赚点生活费", "Fewer tournaments for three months, but some living money") },
      { label: Z("接商业活动", "Take commercial gigs"), sub: g.pop >= 15 ? Z("靠人气换钱", "Cash in on your popularity") : Z("人气太低，没人找你", "Not popular enough; nobody's calling"), disabled: g.pop < 15 },
      { label: Z("硬扛", "Tough it out"), sub: Z("继续打，赌下一站", "Keep playing and bet on the next event") }
    ];
    return { title: Z("资金紧张", "Money trouble"), text: Z("账户余额 " + H.fmtMoney(g.money) + "。巡回赛的花销压得你喘不过气。", "Bank balance: " + H.fmtMoney(g.money) + ". Tour expenses are crushing you."), options: opts };
  },
  apply: function(g, p, idx, t, H){
    if(idx === 0 && (g.flags.borrowed || 0) < 2){
      var amt = [8000, 25000, 80000][g.fam];
      g.flags.borrowed = (g.flags.borrowed || 0) + 1; H.addMoney(g, amt);
      H.log(g, Z("👪 家里凑了 " + H.fmtMoney(amt) + " 给你。", "👪 Your family scrapes together " + H.fmtMoney(amt) + " for you."), "money");
    } else if(idx === 1){
      H.addMoney(g, 9000); g.inj = g.inj || null; g.busy = Math.max(g.busy, 6);
      H.log(g, Z("🧑‍🏫 你去俱乐部教了一阵球，赚了 $9,000。", "🧑‍🏫 You coach at a club for a while and earn $9,000."), "money");
    } else if(idx === 2 && g.pop >= 15){
      var m = Math.round(2000 + g.pop * 600); H.addMoney(g, m); H.addPop(g, 1);
      H.log(g, Z("📸 你接了几场商业活动，收入 " + H.fmtMoney(m) + "。", "📸 You do a few commercial appearances and earn " + H.fmtMoney(m) + "."), "money");
    } else H.log(g, Z("你咬咬牙，继续上路。", "You grit your teeth and hit the road again."), "money");
  },
  auto: function(g){ return (g.flags.borrowed || 0) < 2 ? 0 : 1; }
};

EV.quitAsk = {
  render: function(g, p, H){
    var age = Math.floor(H.ageOf(g));
    return { title: Z("还要继续吗", "Keep going?"), text: Z(age + " 岁，" + dz(g) + "最高排名 " + (H.curBest(g) ? "#" + H.curBest(g) : "还没有职业排名") + "。身边的人劝你考虑转行当教练。", "Age " + age + ", " + de(g) + "career-high " + (H.curBest(g) ? "#" + H.curBest(g) : "— no pro ranking yet") + ". People around you suggest switching to coaching."),
      options: [ { label: Z("继续追梦", "Chase the dream"), sub: Z("再给自己一年", "Give yourself one more year") }, { label: Z("转行当教练", "Become a coach"), sub: Z("结束职业生涯", "End your playing career") } ] };
  },
  apply: function(g, p, idx, t, H){ if(idx === 1) H.retire(g, "quit"); else H.log(g, Z("🔥 你决定再拼一年。", "🔥 You decide to give it one more year."), "info"); },
  auto: function(g, p, H){ var r = g.dblMode === "double" ? g.drank : g.rank; return (H.ageOf(g) >= 27 && (!r || r > 500)) ? 1 : 0; }
};

EV.retireAsk = {
  render: function(g, p, H){
    var age = Math.floor(H.ageOf(g));
    return { title: Z("新赛季", "New season"), text: Z(age + " 岁，" + dz(g) + "世界排名 " + (H.curR(g) ? "#" + H.curR(g) : "无") + "。还要再打一年吗？", "Age " + age + ", " + (H.curR(g) ? de(g) + "world No. " + H.curR(g) : "currently unranked") + ". One more year?"),
      options: [ { label: Z("再打一年", "One more year"), sub: Z("身体还撑得住", "Your body can still take it") }, { label: Z("宣布退役", "Announce retirement"), sub: Z("在还能体面的时候离开", "Go out on your own terms") } ] };
  },
  apply: function(g, p, idx, t, H){ if(idx === 1) H.retire(g, "self"); },
  auto: function(g, p, H){ var r = g.dblMode === "double" ? g.drank : g.rank; return (!r || r > 400) && H.R(g) < 0.4 ? 1 : 0; }
};

function DOPING_CAUSE(){ return [Z("队医给的感冒药里含有违禁成分", "the cold medicine from the team doctor contained a banned substance"), Z("一瓶来路不明的营养补剂被污染", "a supplement of unknown origin was contaminated"), Z("理疗师用的药膏里含有违禁物质", "an ointment your physio used contained a banned substance"), Z("赛地餐馆的肉类被检出残留", "meat from a restaurant at the tournament was contaminated"), Z("药房配错了一盒褪黑素", "the pharmacy mixed up a box of melatonin")]; }
EV.doping = {
  render: function(g, p, H){
    if(!p.cause) p.cause = H.pick(g, DOPING_CAUSE());
    var fee = H.curR(g) && H.curR(g) <= 50 ? 200000 : 60000; p.fee = fee;
    return { title: Z("药检阳性", "Positive test"), text: Z("一份赛外药检结果显示微量阳性。调查发现：" + p.cause + "。你被临时停赛。", "An out-of-competition test came back with a trace positive. The investigation found that " + p.cause + ". You've been provisionally suspended."), options: [
      { label: Z("请律师全力申诉", "Hire lawyers and fight it"), sub: Z("约 " + H.fmtMoney(fee) + "，有机会证明自己没有过错", "About " + H.fmtMoney(fee) + "; a chance to prove you're not at fault") },
      { label: Z("主动接受处罚", "Accept the sanction"), sub: Z("省钱省心，但处罚通常更重", "Cheaper and simpler, but usually a heavier ban") } ] };
  },
  apply: function(g, p, idx, t, H){
    var x = H.R(g), wks, txt0;
    if(idx === 0){
      H.addMoney(g, -(p.fee || 60000));
      if(x < 0.35){ wks = 0; txt0 = Z("仲裁认定你「无过错」，只收到一次警告", "the tribunal finds you bore \"no fault\" and you get only a warning"); }
      else if(x < 0.67){ wks = 4; txt0 = Z("仲裁认定过错轻微，禁赛 1 个月", "the tribunal finds minor fault: a 1-month ban"); }
      else if(x < 0.93){ wks = 13; txt0 = Z("仲裁认定负有一定责任，禁赛 3 个月", "the tribunal finds you partly responsible: a 3-month ban"); }
      else if(x < 0.985){ wks = H.RI(g, 26, 52); txt0 = Z("申诉部分成功，禁赛 " + Math.round(wks / 4.33) + " 个月", "the appeal partly succeeds: a " + Math.round(wks / 4.33) + "-month ban"); }
      else { wks = 104; txt0 = Z("申诉失败，禁赛 2 年", "the appeal fails: a 2-year ban"); }
    } else {
      if(x < 0.25){ wks = 4; txt0 = Z("接受处罚，禁赛 1 个月", "you accept a 1-month ban"); }
      else if(x < 0.78){ wks = 13; txt0 = Z("接受处罚，禁赛 3 个月", "you accept a 3-month ban"); }
      else if(x < 0.96){ wks = H.RI(g, 26, 52); txt0 = Z("接受处罚，禁赛 " + Math.round(wks / 4.33) + " 个月", "you accept a " + Math.round(wks / 4.33) + "-month ban"); }
      else { wks = 104; txt0 = Z("接受处罚，禁赛 2 年", "you accept a 2-year ban"); }
    }
    g.flags.doping = { y: g.year, w: wks };
    if(wks > 0){ g.ban = { w: wks }; H.addPop(g, -Math.min(15, 3 + wks / 8)); H.updateSponsor(g); }
    else H.addPop(g, -2);
    H.log(g, Z("⚖️ 药检风波：" + txt0 + "。", "⚖️ Doping case: " + txt0 + "."), "event", { hl: true });
  },
  auto: function(g){ return g.money > 100000 ? 0 : 1; }
};

var TRANSFER_TO = ["KAZ", "AUS", "GBR", "TUR", "CAN", "USA", "ITA", "ESP"];
EV.transfer = {
  render: function(g, p, H){
    var c = H.countryOf(p.c) || { zh: p.c, m: 1 }, cur = H.countryOf(g.country) || { m: 1 };
    var cn = TC.nm(c), me = myCountry(g, H);
    var mk = c.m > cur.m + 0.15 ? Z("商业价值会明显上升", "Your commercial value would rise noticeably") : c.m < cur.m - 0.15 ? Z("商业价值可能下降", "Your commercial value might drop") : Z("商业价值变化不大", "Your commercial value would barely change");
    return { title: Z("转籍邀请", "Federation switch offer"), text: Z(cn + "网协希望你转籍，代表他们出战，开出签字费 " + H.fmtMoney(p.bonus) + "，并承诺更多协会资源。" + mk + "；转籍审核期大约半年，期间状态会受影响，老家的球迷可能会失望。",
        "The tennis federation of " + TC.inCty(cn) + " wants you to switch federations and play for them, offering a " + H.fmtMoney(p.bonus) + " signing bonus and more federation support. " + mk + ". The switch takes about six months to clear, your form will suffer in the meantime, and fans back home may be disappointed."), options: [
      { label: Z("接受，改代表" + cn, "Accept and play for " + TC.inCty(cn)), sub: Z("签字费 " + H.fmtMoney(p.bonus), "Signing bonus " + H.fmtMoney(p.bonus)) }, { label: Z("婉拒", "Decline"), sub: Z("继续代表" + me, "Keep playing for " + TC.inCty(me)) } ] };
  },
  apply: function(g, p, idx, t, H){
    if(idx !== 0){ H.log(g, Z("你婉拒了转籍邀请，继续代表" + myCountry(g, H) + "。", "You turn down the offer and keep playing for " + TC.inCty(myCountry(g, H)) + "."), "info"); H.addPop(g, 1.5); return; }
    var c = H.countryOf(p.c);
    if(!g.nation0){ g.nation0 = g.countryZh; g.country0 = g.country; }
    g.country = p.c; g.countryZh = c ? c.zh : p.c;
    H.addMoney(g, p.bonus); g.pop = Math.max(0, g.pop - 4);
    g.transferUntil = H.absWeek(g) + 26;
    H.updateSponsor(g);
    H.log(g, Z("🛂 你完成转籍，开始代表" + myCountry(g, H) + "出战（签字费 " + H.fmtMoney(p.bonus) + "）。", "🛂 Your switch is complete: you now represent " + TC.inCty(myCountry(g, H)) + " (signing bonus " + H.fmtMoney(p.bonus) + ")."), "event", { hl: true });
  },
  auto: function(g, p, H){ var c = H.countryOf(p.c), cur = H.countryOf(g.country); return c && cur && c.m + c.fed > cur.m + cur.fed + 0.3 ? 0 : 1; }
};

EV.olympics = {
  render: function(g, p){
    var oy = TC.olyOf(g.year) || { n: Z("奥运会", "Olympics") }, d = p && p.d, s = !d || p.s;
    var zh = d ? (s ? "单打和双打都有你的名额，双打搭档本国选手 " : "你入选了双打，搭档本国选手 ") + d.n + "。" : "你入选了国家队。";
    var en = d ? (s ? "You're in both the singles and the doubles, where you'd pair up with your compatriot " : "You're in the doubles, paired with your compatriot ") + d.n + "." : "You've been picked for the national team.";
    return { title: oy.n, text: Z(g.year + " 年" + oy.n + "，" + zh + "要参赛吗？（没有积分和奖金）", "The " + g.year + " " + oy.n + ". " + en + " Will you play? (No ranking points or prize money.)"),
      options: [ { label: Z("为国出战", "Play for your country"), sub: Z("人气大涨的机会；以后入选会自动参加，可以在「参赛项目」里关掉", "A chance for a big popularity boost. You'll play future Games automatically unless you turn it off under Events") }, { label: Z("放弃", "Skip it"), sub: Z("专心巡回赛积分", "Focus on tour points") } ] };
  },
  apply: function(g, p, idx, t, H){
    if(idx === 0){ g.flags.olyYes = 1; if(!p || !p.d || p.s) H.playOlympics(g); if(p && p.d) H.playDblOlympics(g, p.d); if(TC.life) TC.life.olympics(g); }
    else H.log(g, Z("你放弃了奥运会。", "You skip the Olympics."), "info");
  },
  auto: function(){ return 0; }
};

function trainInstead(g, H){
  var ks = g.train && g.train.length ? g.train : [["srv","fh","bh","net","vari"].sort(function(a, b){ return g.p.a[a] - g.p.a[b]; })[0]];
  ks.forEach(function(k){ H.addAttr(g, k, 0.4 / ks.length); });
}
EV.national = {
  render: function(g){ return { title: Z("国家队", "National team"), text: Z("你入选了" + (g.gender === "f" ? "比利·简·金杯" : "戴维斯杯") + "国家队。", "You've been called up for the " + (g.gender === "f" ? "Billie Jean King Cup" : "Davis Cup") + " team."), options: [
    { label: Z("参赛", "Play"), sub: Z("人气 +，多打一周", "Popularity up, one extra week of play") }, { label: Z("婉拒", "Decline"), sub: Z("把这一周留给训练，训练重点小幅提升", "Use the week to train: a small boost to your training focus") } ] }; },
  apply: function(g, p, idx, t, H){
    if(idx === 0){
      var win = H.R(g) < 0.5 + (H.ovrOf(g.p.a) - 80) * 0.03;
      g.fatigue += 8; g.busy = Math.max(g.busy, 1); H.addPop(g, win ? 3 : 1.5);
      H.log(g, Z("🇺🇳 代表国家出战，" + (win ? "拿下关键单打。" : "单打失利，但队友们给了你拥抱。"), "🇺🇳 Playing for your country, " + (win ? "you win a crucial singles rubber." : "you lose your singles, but your teammates are there with a hug.")), "match");
      if(win && g.exStory && !g.exStory.done && g.exStory.via === "nat") H.exResolve(g, "nat");
    } else { H.addPop(g, -2); trainInstead(g, H); H.log(g, Z("你婉拒了国家队征召，留下来加练，网上有些议论。", "You decline the national team call-up and stay home to train. People online have opinions."), "info"); }
  },
  auto: function(){ return 0; }
};

EV.coachQuit = {
  render: function(g, p){ var cn = TC.life && TC.life.coachName(g), pn = p && p.n ? TC.life.poNm(p) : ""; return { title: Z("教练要走", "Coach wants out"), text: cn && pn ? Z(cn + (/[A-Za-z]$/.test(cn) ? " " : "") + "约你喝咖啡，自己却一口没喝。最后才说：「" + pn + (/[A-Za-z.]$/.test(pn) ? " " : "") + "的团队找过我了。」", cn + " asks you out for coffee and never touches the cup. Finally: \"" + pn + "'s team has been in touch.\"") : Z("你的教练收到了另一位球员的邀请，提出要离开。", "Your coach has an offer from another player and wants to leave."), options: [
    { label: Z("加薪挽留", "Pay more to keep them"), sub: Z("一次性 $" + (g.spend.coach >= 3 ? "40,000" : "8,000"), "One-off $" + (g.spend.coach >= 3 ? "40,000" : "8,000")) }, { label: Z("换一位新教练", "Hire a new coach"), sub: Z("适应期成长略慢", "Slightly slower progress while you adjust") }, { label: Z("先不请教练", "Go without a coach"), sub: Z("省钱", "Saves money") } ] }; },
  apply: function(g, p, idx, t, H){
    if(TC.life) TC.life.coachUsed(g);
    if(idx === 0){ H.addMoney(g, g.spend.coach >= 3 ? -40000 : -8000); var cn = TC.life && TC.life.coachName(g); H.log(g, cn && p && p.n ? Z("🤝 你留住了 " + cn + "。" + TC.life.poNm(p) + " 那边，等来的是一句「谢谢，不了」。", "🤝 You keep " + cn + ". " + TC.life.poNm(p) + " gets a polite \"thanks, but no.\"") : Z("🤝 你留住了教练。", "🤝 You keep your coach."), "info"); return; }
    var on = TC.life && TC.life.coachName(g); if(on && p && p.n){ TC.life.poached(g, p); H.log(g, Z("💔 " + on + " 去了 " + TC.life.poNm(p) + " 的团队。", "💔 " + on + " joins " + TC.life.poNm(p) + "'s team."), "event", { hl: true }); }
    if(idx === 1){ H.addAttr(g, "mnt", -0.5); if(TC.life) TC.life.swapCoach(g); if(g.spend.coach !== 2 || !TC.life || TC.life.coachName(g)) H.log(g, Z("🔄 你换了一位新教练。", "🔄 You hire a new coach."), "info"); }
    else { g.spend.coach = 0; H.log(g, Z("你暂时不请教练了。", "You go without a coach for now."), "info"); }
  },
  auto: function(g){ return g.money > 60000 ? 0 : 1; }
};

function brandAmt(g, H){
  var t = D.BRAND_BY_RANK, r = Math.min(150, H.curR(g)), i = 0; while(i < t.length - 2 && r > t[i + 1][0]) i++;
  var a = t[i], b = t[i + 1], k = (Math.log(r) - Math.log(a[0])) / (Math.log(b[0]) - Math.log(a[0]));
  var x = Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * k) * (g.dblMode === "double" ? 0.35 : 1) * (0.6 + g.pop / 100) * (0.8 + H.R(g) * 0.5), u = x >= 1e6 ? 100000 : 5000;
  return Math.round(x / u) * u;
}
function eqOpt(amt, H, nw){ return TC.life ? [{ label: Z("一半现金，一半换股份", "Half cash, half shares"), sub: Z("现在进账 " + H.fmtMoney(amt / 2) + "；", H.fmtMoney(amt / 2) + " now. ") + (nw ? Z("新公司风险大，可能涨好几倍，也可能归零，退役时揭晓", "A young company: could be worth many times more, could be zero. You find out when you retire") : Z("老牌公司比较稳，一般能涨到两倍左右，退役时揭晓", "A steady company: usually about double. You find out when you retire")) }] : []; }
var CATS = TC.CATS = {
  sport:  { zh:"运动品牌", en:"sportswear brand", t:["一家运动品牌想让你穿他们的球衣和球鞋", "A sportswear brand wants you in its kit and shoes"], n:["一家刚成立三年的运动品牌找到你，创始人亲自背来了一箱样鞋", "A sportswear brand that's only three years old finds you. The founder turns up in person with a box of sample shoes"],
    a:["📸 品牌合同：拍了一周新装广告，同一个动作跳了八十次。", "📸 Brand contract: a week shooting the new kit, the same jump eighty times."] },
  drink:  { zh:"饮品品牌", en:"drinks brand", t:["一家饮品品牌想把你的名字印在瓶身上", "A drinks brand wants your name on the bottle"], n:["一家刚起步的气泡水公司找到你，说全公司都在看你的比赛", "A brand-new sparkling water company finds you. The whole office, they say, watches your matches"],
    a:["📸 饮品合同：拍了一周广告，一天喝了三十杯，还要每次都像第一口。", "📸 Drinks contract: a week of filming, thirty glasses a day, each one meant to look like the first sip."] },
  fashion:{ zh:"时尚品牌", en:"fashion brand", t:["一家时尚品牌看中了你入场时的样子，想请你走秀、拍大片", "A fashion brand likes the way you walk on court, and wants you for its shows and campaigns"], n:["一位刚独立的年轻设计师找到你，想把你的比赛服改成日常能穿的样子", "A young designer who has just gone solo wants to turn your match wear into something for every day"],
    a:["📸 时尚合同：去看了两场秀，拍了一组大片，学会了怎么站着不动。", "📸 Fashion contract: two shows, one photo shoot, and you've learned how to stand perfectly still."] },
  beauty: { zh:"美妆品牌", en:"beauty brand", t:["一家美妆品牌想请你代言，广告语是「打满三盘也不脱妆」", "A beauty brand wants you as its face. The slogan: \"Still on at match point\""], n:["一个新的美妆品牌找到你，产品只有一支口红，颜色叫「赛点」", "A new beauty brand finds you. It makes exactly one lipstick, in a shade called Match Point"],
    a:["📸 美妆合同：拍了一周广告，化妆师说你是第一个在椅子上睡着的代言人。", "📸 Beauty contract: a week of filming. The makeup artist says you're the first ambassador to fall asleep in the chair."] },
  skin:   { zh:"护肤品牌", en:"skincare brand", t:["一家护肤品牌想请你代言防晒霜，说没有人比你晒得更久", "A skincare brand wants you for its sunscreen. Nobody, they say, spends longer in the sun"], n:["一家新的护肤品牌找到你，创始人是位皮肤科医生，也是你的球迷", "A new skincare brand finds you. The founder is a dermatologist, and a fan"],
    a:["📸 护肤合同：在沙滩上拍了一周防晒广告，结果自己晒伤了。", "📸 Skincare contract: a week on the beach filming a sunscreen ad. You get sunburned."] },
  watch:  { zh:"腕表品牌", en:"watch brand", t:["一家腕表品牌想让你捧杯的时候，手腕上戴着他们的表", "A watch brand wants its watch on your wrist when you lift the trophy"], n:["一家新的智能手表公司找到你，想用你的训练数据做一款网球手表", "A new smartwatch company wants to build a tennis watch from your training data"],
    a:["📸 腕表合同：出席了几场晚宴，每次举杯都要记得露出左手。", "📸 Watch contract: a few gala dinners, remembering to show the wrist at every toast."] },
  audio:  { zh:"耳机品牌", en:"headphone brand", t:["一家耳机品牌发现你每次出场都戴着耳机，想请你代言", "A headphone brand has noticed you always walk out with headphones on"], n:["几个大学生做的耳机品牌找到你，想知道你赛前都在听什么", "A headphone brand started by a few college students wants to know what you listen to before a match"],
    a:["📸 耳机合同：公开了自己的赛前歌单，球迷吵了一个星期。", "📸 Headphone contract: you share your pre-match playlist. Fans argue about it for a week."] },
  car:    { zh:"汽车品牌", en:"car brand", t:["一家汽车品牌想请你代言，第一支广告是把网球发进车窗", "A car brand wants you. In the first ad you serve a ball through the car window"], n:["一家新的电动车公司找到你，说第一批车里有一辆写着你的名字", "A new electric car company finds you. One of the first cars off the line, they say, has your name on it"],
    a:["📸 汽车合同：发球进车窗的广告拍了四十七遍，碎了三块玻璃。", "📸 Car contract: forty-seven takes of serving through the car window. Three broken windows."] }
};
var DEAL_GAP = 156;
function dealsOf(g, H){
  if(!g.deals){ g.deals = []; if(g.brandUntil && g.brandUntil >= g.year) g.deals.push({ c: "sport", e: H.absWeek(g) + (g.brandUntil - g.year + 1) * 52 - g.wk }); }
  return g.deals;
}
function dealOn(g, H, c){ var w = H.absWeek(g); return dealsOf(g, H).filter(function(d){ return d.e > w && (!c || d.c === c); }); }
function sign(g, H, c, weeks){ g.deals = dealsOf(g, H).filter(function(d){ return d.c !== c; }); g.deals.push({ c: c, e: H.absWeek(g) + weeks }); }
function offerOk(g, H, gap){ return !g.flags.brandW || H.absWeek(g) - g.flags.brandW >= gap; }
function nextCat(g, H, big){
  var K = big ? ["watch", "car", "fashion", "drink"] : Object.keys(CATS).filter(function(k){ return k !== (g.gender === "f" ? "skin" : "beauty"); }), used = g.flags.brandC || [];
  if(!big && !used.length && !dealOn(g, H, "sport").length) return "sport";
  K = K.filter(function(k){ return !dealOn(g, H, k).length && used.indexOf(k) < 0; });
  if(!K.length) K = Object.keys(CATS).filter(function(k){ return k !== (g.gender === "f" ? "skin" : "beauty") && !dealOn(g, H, k).length && used[used.length - 1] !== k; });
  var W = TC.life ? TC.life.brandPull(g) : {}, h0 = (H.hashSeed(g.seed + "|pull" + g.year) >>> 0) % 100, hot = K.filter(function(k){ return W[k]; }).sort(function(a, b){ return W[b] - W[a]; })[0];
  if(hot && h0 < W[hot]) return hot;
  return K[(H.hashSeed(g.seed + "|cat" + g.year) >>> 0) % K.length] || "sport";
}
function offered(g, H, c){ if(TC.life) TC.life.brandHint(g, c); g.flags.brandW = H.absWeek(g); (g.flags.brandC = g.flags.brandC || []).push(c); }
function catOf(p){ return CATS[p.c] || CATS.sport; }
function newBrand(g, p, H){ if(p.nw === undefined) p.nw = TC.life && (H.hashSeed(g.seed + "|brand" + g.year) >>> 0) % 10 < 4 ? 1 : 0; return p.nw; }
EV.mega = {
  render: function(g, p, H){
    var wan = Math.round(p.amt / 1e4).toLocaleString("en-US") + " 万美元", m = "$" + Math.round(p.amt / 1e6) + " million";
    return { title: Z("🤯 " + wan + "的大合同", "🤯 A " + m + " deal"),
      text: p.n > 1 || (p.c && p.c !== "sport") ? Z("经纪人半夜打来电话，声音都在抖：一家全球" + (p.c ? catOf(p).zh : "品牌") + "想让你当首席代言人，五年，" + wan + "。「他们说，网球就等于你。」", "Your agent calls in the middle of the night, voice shaking: a global " + (p.c ? catOf(p).en : "brand") + " wants you as its lead ambassador. Five years, " + m + ". \"They said tennis is you.\"")
        : p.up ? Z("你代言的运动品牌不想等合同到期，提前找你续约：再追加五年，" + wan + "，还要为你推出个人系列。经纪人把合同推到你面前，让你自己数有几个零。", "The sportswear brand you already represent doesn't want to wait for your contract to run out. The offer: five more years, " + m + ", with your own signature line. Your agent slides it across the table and tells you to count the zeros.")
        : Z("经纪人把合同推到你面前，让你自己数有几个零。一家全球运动品牌想用五年、" + wan + "签下你，还要为你推出个人系列。", "Your agent slides the contract across the table and tells you to count the zeros. A global sportswear brand wants you for five years and " + m + ", with your own signature line."),
      options: [ { label: Z("签！", "Sign it!"), sub: Z("进账 " + wan + "，人气大涨；每年休赛期拿出一周做活动", m + " in the bank and a big popularity boost; one off-season week a year for sponsor events") },
        { label: Z("婉拒，专心打球", "Turn it down, focus on tennis"), sub: Z("训练重点和心理提升，身边的人都惊呆了", "A boost to your training focus and mental game. Everyone around you is stunned") } ].concat(eqOpt(p.amt, H)) };
  },
  apply: function(g, p, idx, t, H){
    var wan = Math.round(p.amt / 1e4).toLocaleString("en-US") + " 万美元", m = "$" + Math.round(p.amt / 1e6) + " million";
    if(idx === 2){ TC.life.equity(g, p.amt, 0, p.c); H.log(g, Z("🚀 你没有要全部现金，一半换成了品牌方的股份。", "🚀 You take half in cash and the other half in shares of the brand."), "money"); }
    if(idx === 0 || idx === 2){ g.flags.megaSum = (g.flags.megaSum || 0) + p.amt; g.flags.megaAge = Math.floor(H.ageOf(g)); H.addSpon(g, idx === 2 ? p.amt / 2 : p.amt); H.addPop(g, 8); var od = p.up ? dealOn(g, H, "sport")[0] : null; sign(g, H, p.c || "sport", 260 + (od ? od.e - H.absWeek(g) : 0)); H.log(g, Z("🤯 你签下五年 " + wan + "的超级合同，登上了各大体育版头条。", "🤯 You sign a five-year, " + m + " deal. It's front-page sports news everywhere."), "money", { hl: true }); }
    else { trainInstead(g, H); trainInstead(g, H); H.addAttr(g, "mnt", 1); H.log(g, Z("🙅 你婉拒了 " + wan + "的合同：「我只想好好打球。」", "🙅 You turn down " + m + ": \"I just want to play tennis.\""), "event", { hl: true }); }
  },
  auto: function(){ return 0; }
};
EV.brand = {
  render: function(g, p, H){ var nw = newBrand(g, p, H), c = catOf(p), en = c.en, amt = H.fmtMoney(p.amt); return { title: Z(c.zh + "找上门", "A " + en + " comes calling"),
    text: Z(c[nw ? "n" : "t"][0] + "。签约奖金 " + amt + "，合同三年，每年要出席几次活动。" + (nw ? "对方说：「我们还小，但愿意拿股份和你一起往上走。」" : ""), c[nw ? "n" : "t"][1] + ". It's a three-year deal with a " + amt + " signing bonus and a few appearances each year." + (nw ? " \"We're small,\" they say, \"but we'll share the company with you.\"" : "")), options: [
    { label: Z("签约", "Sign"), sub: Z("钱和人气；每年休赛期要拿出一周做活动", "Money and popularity; one off-season week a year goes to sponsor events") }, { label: Z("拒绝", "Turn it down"), sub: Z("专心打球，训练重点小幅提升", "Focus on tennis: a small boost to your training focus") } ].concat(eqOpt(p.amt, H, nw)) }; },
  apply: function(g, p, idx, t, H){
    var nw = newBrand(g, p, H), c = catOf(p);
    if(idx === 2){ TC.life.equity(g, p.amt, nw, p.c); H.addSpon(g, p.amt / 2); H.addPop(g, 3); sign(g, H, p.c || "sport", 156); H.log(g, Z("🚀 你和一家" + (nw ? "新兴" : "") + c.zh + "签下三年合同：" + H.fmtMoney(p.amt / 2) + " 现金，另一半换成了股份。", "🚀 You sign a three-year deal with a " + (nw ? "new " : "") + c.en + ": " + H.fmtMoney(p.amt / 2) + " in cash, the other half in shares."), "money", { hl: true }); }
    else if(idx === 0){ H.addSpon(g, p.amt); H.addPop(g, 3); sign(g, H, p.c || "sport", 156); H.log(g, Z("✍️ 你和一家" + (nw ? "新兴" : "") + c.zh + "签下三年合同，进账 " + H.fmtMoney(p.amt) + "。", "✍️ You sign a three-year deal with a " + (nw ? "new " : "") + c.en + ", worth " + H.fmtMoney(p.amt) + " up front."), "money", { hl: true }); }
    else { trainInstead(g, H); H.log(g, Z("你拒绝了" + c.zh + "的邀约，把时间留给训练。", "You turn down the " + c.en + " and spend the time training."), "info"); }
  },
  auto: function(){ return 0; }
};

function exTarget(g){
  if(g.partner && g.dblMode && g.dblMode !== "single") return { n: g.partner.n, c: g.partner.c, via: "dbl" };
  var best = null, bd = 1e9, me = g.rank || 300;
  for(var i = 0; i < g.npc.length; i++){
    var n = g.npc[i]; if(n.c !== g.country || n.lg || n.co) continue;
    var r = g._rankOf && g._rankOf[i]; if(!r || r > 400) continue;
    var d = Math.abs(Math.log(r / me)); if(d < bd){ bd = d; best = { n: n.n, c: n.c, via: "nat" }; }
  }
  return best;
}
TC.H.exTarget = exTarget;
EV.exDrama = {
  render: function(g, p){
    var who = p.via === "dbl" ? Z("你的双打搭档 " + p.n, "your doubles partner " + p.n) : Z("同胞球员 " + p.n, "your compatriot " + p.n);
    return { title: Z("前任的新恋情", "The ex moves on"), text: (p.who ? Z("你和 " + p.who + " 分开" + (p.m < 12 ? "已经 " + p.m + " 个月了" : p.m < 18 ? "已经一年多了" : "快两年了") + "。今天" + (p.f ? "她" : "他") + "公开了新恋情，对象正是", "It's been " + (p.m < 12 ? p.m + " months" : p.m < 18 ? "over a year" : "almost two years") + " since you and " + p.who + " split up. Today " + (p.f ? "she" : "he") + " went public with someone new: ") + who : Z("你的前任公开了新恋情，对象正是", "Your ex has gone public with a new relationship — with ") + who) + Z("。消息上了热搜，下周你们还要在同一站比赛，球员餐厅里，谁都不敢先开口。", ". It's all over social media, you're at the same event next week, and the players' lounge has gone very quiet."), options: [
      { label: Z("大方送上祝福", "Wish them well, graciously"), sub: Z("体面，评论区会夸你格局大", "Classy; the comments will praise your maturity") }, { label: Z("保持距离，专心打球", "Keep your distance and focus on tennis"), sub: Z("不回应，不接话", "No comment, no reaction") }, { label: Z("发一条意味深长的动态", "Post something cryptic"), sub: Z("热度拉满，但关系可能更僵", "Maximum buzz, but things may get even frostier") } ] };
  },
  apply: function(g, p, idx, t, H){
    g.exStory = { n: p.n, via: p.via, mode: ["calm", "cold", "tense"][idx] || "cold", y: g.year, met: 0 }; if(p.who) g.exStory.who = p.who;
    if(idx === 0){ H.addPop(g, 1.5); H.addAttr(g, "mnt", 0.3); H.log(g, Z("💐 你在社交平台上送上祝福，评论区都夸你大气。", "💐 You post your congratulations, and the comments fill up with \"what a class act\"."), "event", { hl: true }); }
    else if(idx === 2){
      H.addPop(g, 3); H.addAttr(g, "mnt", -0.5);
      H.log(g, Z("📱 那条动态被截图疯传，网友连夜吃瓜。", "📱 Your post gets screenshotted everywhere, and the internet grabs its popcorn."), "event", { hl: true });
      if(p.via === "dbl"){ g.partner = null; g.exStory.via = "split"; H.log(g, Z("你和 " + p.n + " 的双打组合就此解散。", "Your doubles partnership with " + p.n + " is over."), "event"); }
    } else H.log(g, Z("📵 你关掉手机，把注意力放回训练场。", "📵 You switch off your phone and put your focus back on the practice court."), "event", { hl: true });
  },
  auto: function(){ return 1; }
};
EV.bodyLimit = {
  render: function(g, p, H){
    var age = Math.floor(H.ageOf(g)), cost = H.curR(g) && H.curR(g) <= 100 ? 60000 : 25000; p.cost = cost;
    var r = g.dblMode === "double" ? g.drank : g.rank;
    return { title: Z("身体到极限了", "Your body has hit its limit"),
      text: Z(age + " 岁，" + (r ? dz(g) + "世界排名 #" + r + "，" : "") + "队医告诉你：身体已经撑到了极限，再按现在的强度打下去，随时可能出大问题。",
              "Age " + age + (r ? ", " + de(g) + "world No. " + r : "") + ". The team doctor is blunt: your body is at its limit, and at this intensity something could give at any moment."),
      options: [
        { label: Z("宣布退役", "Retire"), sub: Z("在还能体面的时候离开", "Go out on your own terms") },
        { label: Z("改成只打大赛，再拼一两年", "Big events only — one or two more years"), sub: Z("少打小比赛，职业生涯延长约一年半，身体会再下滑一点", "Fewer events and more rest: about 18 more months, but your fitness drops a little") },
        { label: Z("做一次大手术，赌一把", "Major surgery — roll the dice"), sub: Z("约 " + H.fmtMoney(cost) + "，休养半年；成功可能再打好几年，失败会伤得更重", "About " + H.fmtMoney(cost) + " and six months out; success could buy several years, failure makes things worse") }
      ] };
  },
  apply: function(g, p, idx, t, H){
    if(idx === 1){
      g.lifeX = (g.lifeX || 0) + 1.6; g.focus = "big"; g.fset = 1; H.addAttr(g, "body", -2);
      H.log(g, Z("🩺 你决定只挑大赛打，把力气留给最重要的比赛。", "🩺 You decide to play only the big events and save your body for the ones that matter most."), "event", { hl: true });
    } else if(idx === 2){
      var cost = p.cost || 25000; H.addMoney(g, -cost);
      var ok = H.R(g) < 0.55;
      g.inj = { w: 26, sev: 3, part: "膝盖", total: 0 };
      if(ok){ g.lifeX = (g.lifeX || 0) + 3; H.log(g, Z("🏥 手术很成功。医生说，好好恢复的话，你还能再打好几年。", "🏥 The surgery went well. Recover properly, the doctor says, and you have a few more years in you."), "inj", { hl: true }); }
      else { g.lifeX = (g.lifeX || 0) + 0.6; H.addAttr(g, "body", -4); H.log(g, Z("🏥 手术没有达到预期，恢复期比想象中更难熬。", "🏥 The surgery didn't go as hoped, and the recovery is harder than expected."), "inj", { hl: true }); }
    } else H.retire(g, "body");
  },
  auto: function(g){ var r = g.dblMode === "double" ? g.drank : g.rank; return r && r <= 50 ? 1 : 0; }
};
EV.insight = {
  render: function(g, p, H){
    var why = { ch: Z("第一个挑战赛冠军到手，回酒店的路上，你脑子里还在回放刚才的每一分。", "Your first Challenger title. On the way back to the hotel you're still replaying every point."),
      top100: Z("排名更新了，你第一次看到自己的名字出现在世界前 100。", "The new rankings are out, and for the first time your name is in the world top 100."),
      tour: Z("第一座巡回赛奖杯。更衣室安静下来之后，有些事情忽然想明白了。", "Your first tour trophy. Once the locker room goes quiet, something falls into place."),
      t1000: Z("连赢一周顶尖高手，拿下第一个 1000 赛冠军，你的网球好像又打开了一扇门。", "A week of beating the best, and your first 1000 title. It feels like another door has opened in your game."),
      slam: Z("你捧起了大满贯奖杯。那一晚你没怎么睡，一直在想还能变得多好。", "You lifted a Grand Slam trophy. You barely slept that night, wondering how good you could still become."),
      no1: Z("你击败了世界第一。原来站在最高处的人，也会被你逼到角落。", "You beat the world No. 1. It turns out even the best can be pushed into a corner.") }[p.why] || "";
    var sub = { srv: Z("更多免费分", "More free points"), fh: Z("进攻更有威胁", "A bigger weapon"), bh: Z("少一个突破口", "One less weakness"), net: Z("敢上网、双打也受益", "Braver at net, helps doubles too"), vari: Z("节奏变化更多", "More ways to change the rhythm"), body: Z("跑得动、扛得住", "Faster and tougher"), mnt: Z("关键分更稳", "Steadier on big points") };
    return { title: Z("💡 顿悟时刻", "💡 Breakthrough moment"), text: why + Z("这股感觉，你想用在哪里？", " Where do you want to put this feeling?"),
      options: p.ks.map(function(k){ return { label: H.attrZh(k) + " +1", sub: sub[k] }; }) };
  },
  apply: function(g, p, idx, t, H){
    var k = p.ks[idx] || p.ks[0]; H.breakCap(g, k, 1, ""); H.addAttr(g, k, 1);
    H.log(g, Z("💡 顿悟时刻：你把这股感觉用在了" + H.attrZh(k) + "上。", "💡 Breakthrough moment: you put it all into your " + TC.attrIn(k) + "."), "info", { hl: true });
  },
  auto: function(g, p){ for(var i = 0; i < p.ks.length; i++) if(g.train.indexOf(p.ks[i]) >= 0) return i; var b = 0; p.ks.forEach(function(k, j){ if(g.p.a[k] < g.p.a[p.ks[b]]) b = j; }); return b; }
};
EV.home = {
  render: function(g, p, H){
    var yrs = Math.max(1, g.year - g.flags.mortgage);
    return { title: Z("🏠 换我来", "🏠 My turn now"),
      text: Z(yrs + " 年前，爸妈瞒着你抵押了家里的房子，只说了一句「别有压力，去打吧」。今天，你把一把新钥匙放进妈妈手里。爸爸背过身去，说是风太大。接下来，你想怎么过这个下午？",
              yrs + (yrs > 1 ? " years" : " year") + " ago your parents secretly mortgaged the house and told you only: \"No pressure. Go play.\" Today you put a new key in Mom's hand. Dad turns away and blames the wind. How do you want to spend the afternoon?"),
      options: [ { label: Z("和爸爸在新院子里打一会儿球", "Hit a few balls with Dad in the new yard"), sub: Z("就像小时候那样", "Just like when you were little") },
        { label: Z("把第一支球拍挂在客厅墙上", "Hang your first racket on the living-room wall"), sub: Z("线早就断了，握把还是爸爸缠的", "The strings are long gone, but Dad's grip tape is still on it") },
        { label: Z("陪妈妈做一顿饭，哪儿也不去", "Cook with Mom and go nowhere"), sub: Z("手机关机", "Phone off") } ] };
  },
  apply: function(g, p, idx, t, H){
    var up = function(k, d){ g.p.cap[k] = Math.min(99, g.p.cap[k] + d); H.addAttr(g, k, d); };
    up("mnt", 2); ["srv","fh","bh","net","vari","body"].forEach(function(k){ up(k, 0.5); });
    if(idx === 0) up("body", 1.5); else if(idx === 1) up(g.p.weapon || "fh", 1.5); else { up("mnt", 1); g.fatigue = 0; }
    H.addPop(g, 2); g.flags.homeBack = g.year;
    H.log(g, [Z("🏠 你和爸爸打到天黑，球滚进了花丛也没人去捡。他说：「这回是真的别有压力了。」", "🏠 You and Dad hit until dark and left the lost balls in the flower bed. \"No pressure,\" he said. \"This time for real.\""),
      Z("🏠 那支旧球拍挂上了新家的墙。妈妈看了很久，说：「值了。」", "🏠 The old racket went up on the wall of the new house. Mom looked at it for a long time and said: \"Worth it.\""),
      Z("🏠 你切的土豆丝粗细不一，妈妈全吃完了。那晚你睡得像小时候一样沉。", "🏠 You cut the potatoes all wrong and Mom ate every bite. That night you slept like a kid again.")][idx] + Z("（心理大幅提升，全部能力提升）", " (big mental boost, every skill up)"), "event", { hl: true });
  },
  auto: function(){ return 0; }
};
EV.show = {
  render: function(g){ return { title: Z("综艺邀请", "TV show invite"), text: Z("一档热门综艺邀请你当嘉宾，录制要两周。", "A hit TV show wants you as a guest. Filming takes two weeks."), options: [
    { label: Z("参加", "Do it"), sub: Z("人气大涨，两周不训练", "Big popularity boost, two weeks without training") }, { label: Z("拒绝", "Turn it down"), sub: Z("保持状态", "Stay sharp") } ] }; },
  apply: function(g, p, idx, t, H){
    if(idx === 0){ H.addPop(g, 7); H.addMoney(g, 5000 + g.pop * 300); g.busy = Math.max(g.busy, 2); H.log(g, Z("📺 你上了综艺，涨了一大波粉丝。", "📺 You go on the show and gain a wave of new fans."), "event", { hl: true }); }
    else H.log(g, Z("你推掉了综艺。", "You turn down the TV show."), "info");
  },
  auto: function(g){ return g.focus === "biz" ? 0 : 1; }
};

EV.slump = {
  render: function(g){ return { title: Z("低谷", "Slump"), text: Z("连续输球，夜里你开始怀疑自己是不是这块料。", "Loss after loss. At night you start to wonder if you're cut out for this."), options: [
    { label: Z("找心理咨询", "See a sports psychologist"), sub: "$2,000" }, { label: Z("休息两周", "Take two weeks off"), sub: Z("换换心情，之后一段时间伤病更少", "Reset, with fewer injuries for a while") }, { label: Z("硬着头皮继续", "Push through"), sub: Z("可能更强，也可能更糟", "You might come out stronger, or worse") } ] }; },
  apply: function(g, p, idx, t, H){
    g.lastLoss = 0;
    if(idx === 0){ H.addMoney(g, -2000); H.addAttr(g, "mnt", 1.5); H.log(g, Z("🧠 和咨询师聊了几次，你的心态稳了一些。", "🧠 A few sessions with the psychologist steady your mind."), "info"); }
    else if(idx === 1){ g.flags.calmW = H.absWeek(g) + 10; g.busy = Math.max(g.busy, 2); H.log(g, Z("🌴 你给自己放了两周假。", "🌴 You give yourself two weeks off."), "info"); }
    else { var up = H.R(g) < 0.5; H.addAttr(g, "mnt", up ? 2 : -1.5); H.log(g, up ? Z("💥 你在逆境中咬住了，心理更强大了。", "💥 You hang tough through the rough patch and come out mentally stronger.") : Z("😞 输球的阴影越来越重。", "😞 The losses weigh heavier and heavier."), "info"); }
  },
  auto: function(g){ return g.money > 10000 ? 0 : 1; }
};

EV.topic = {
  render: function(g){ return { title: Z("上热搜了", "You're trending"), text: Z("你赛后一段发言被剪辑上了热搜，评论区吵成一片。", "A clip of something you said after a match is trending, and the comments are a war zone."), options: [
    { label: Z("发声明道歉", "Issue an apology"), sub: Z("稳妥", "The safe play") }, { label: Z("坚持自己的说法", "Stand by what you said"), sub: Z("可能圈粉，也可能掉粉", "Could win fans, could lose them") } ] }; },
  apply: function(g, p, idx, t, H){
    if(idx === 0){ H.addPop(g, -1); H.log(g, Z("你发了一份声明，风波慢慢平息。", "You put out a statement, and the storm slowly passes."), "event"); }
    else { var good = H.R(g) < 0.55; if(good) H.addPop(g, 5); else g.pop = Math.max(0, g.pop - 5); H.log(g, good ? Z("🔥 你的坦率圈了一波粉。", "🔥 Your honesty wins you a wave of fans.") : Z("🌧 争议越闹越大，你掉了不少粉。", "🌧 The controversy snowballs and you lose a lot of fans."), "event"); }
  },
  auto: function(){ return 0; }
};

EV.scholarship = {
  render: function(g, p, H){ if(!p.acaK) p.acaK = H.pickAcademy(g).k; return { title: Z("海外学院邀请", "Academy invitation"), text: Z(acaName(p.acaK) + "看中了你，愿意提供奖学金，一直到你 18 岁毕业。", acaName(p.acaK).replace(/^a/, "A") + " has noticed you and offers a scholarship that lasts until you graduate at 18."), options: [
    { label: Z("去", "Go"), sub: Z("免费享受学院训练", "Train at the academy for free") }, { label: Z("不去", "Stay"), sub: Z("留在原来的环境", "Keep your current setup") } ] }; },
  apply: function(g, p, idx, t, H){
    if(idx === 0){ H.joinAcademy(g, acaObj(p.acaK) || H.pickAcademy(g)); g.spend.base = 2; g.baseFree = true; var an = acaObj(p.acaK) ? acaName(p.acaK) : g.academyName; H.log(g, Z("✈️ 你拿着奖学金去了" + an + "。", "✈️ You head to " + an + " on a scholarship."), "info", { hl: true }); }
    else H.log(g, Z("你婉拒了学院的邀请。", "You turn down the academy's invitation."), "info");
  },
  auto: function(){ return 0; }
};

var MEDIA_EN = ["TV and newspapers", "TV and the internet", "social media"];
function mediaOf(year){
  for(var i = 0; i < D.MEDIA.length; i++){
    var m = D.MEDIA[i], y = Array.isArray(m) ? m[0] : m.y;
    if(year < y){
      if(!Array.isArray(m)) return TC.nm(m);
      if(m[1] && typeof m[1] === "object") return TC.nm(m[1]);
      return Z(m[1], m[2] !== undefined ? m[2] : (D.MEDIA_EN ? D.MEDIA_EN[i][1] : MEDIA_EN[i]));
    }
  }
  return Z("社交媒体", "social media");
}
EV.ad = {
  render: function(g, p, H){ return { title: Z("广告邀约", "Ad offer"), text: Z("一个" + p.brand + "品牌想请你拍" + (g.year < 1995 ? "电视广告" : "广告大片") + "，酬劳 " + H.fmtMoney(p.amt) + "。", (/^[aeiou]/.test(p.brand) ? "An " : "A ") + p.brand + " brand wants you for " + (g.year < 1995 ? "a TV commercial" : "a big ad campaign") + ", paying " + H.fmtMoney(p.amt) + "."), options: [
    { label: Z("接拍", "Take it"), sub: Z("收入 + 人气", "Income and popularity") }, { label: Z("婉拒", "Decline"), sub: Z("专心训练，训练重点小幅提升", "Focus on training: a small boost to your training focus") } ] }; },
  apply: function(g, p, idx, t, H){
    if(idx === 0){ H.addSpon(g, p.amt); H.addPop(g, 2.5); g.fatigue += 4; H.log(g, Z("🎬 你拍了一支" + p.brand + "广告，进账 " + H.fmtMoney(p.amt) + "。", "🎬 You shoot " + (/^[aeiou]/.test(p.brand) ? "an " : "a ") + p.brand + " ad and bank " + H.fmtMoney(p.amt) + "."), "money", { hl: true }); }
    else { trainInstead(g, H); H.log(g, Z("你婉拒了广告邀约，把时间留给训练。", "You turn down the ad offer and spend the time training."), "info"); }
  },
  auto: function(){ return 0; }
};
EV.cover = {
  render: function(g, p){ return { title: p.kind, text: p.text, options: [ { label: Z("答应", "Accept"), sub: Z("人气 +", "Popularity up") }, { label: Z("算了", "Pass"), sub: Z("保持低调", "Keep a low profile") } ] }; },
  apply: function(g, p, idx, t, H){ if(idx === 0){ H.addPop(g, p.pop); H.log(g, p.log, "event", { hl: p.pop >= 4 }); } else H.log(g, Z("你推掉了邀约，保持低调。", "You pass on the invitation and keep a low profile."), "info"); },
  auto: function(){ return 0; }
};
EV.legacy = {
  render: function(g, p, H){ var it = D.ONEOFF.filter(function(o){ return o.k === p.k; })[0];
    return { title: p.k === "academy" ? Z("创办网球学院？", "Start a tennis academy?") : Z("成立慈善基金？", "Start a charity foundation?"), text: p.why + Z("（需要 " + H.fmtMoney(it.cost) + "）", " (Costs " + H.fmtMoney(it.cost) + ".)"), options: [ { label: Z("去做", "Do it"), sub: TC.nm(it, "tip") }, { label: Z("以后再说", "Maybe later"), sub: Z("随时可以在「花钱」里发起", "You can start it any time under \"Spending\"") } ] }; },
  apply: function(g, p, idx, t, H){
    if(idx !== 0) return H.log(g, Z("你决定以后再考虑。", "You decide to think about it later."), "info");
    var it = D.ONEOFF.filter(function(o){ return o.k === p.k; })[0];
    if(g.money < it.cost) return H.log(g, Z("钱还不够，先放一放。", "Not enough money yet. It'll have to wait."), "info");
    H.addMoney(g, -it.cost); g.flags[p.k] = (g.flags[p.k] || 0) + 1; H.addPop(g, p.k === "academy" ? 8 : 6);
    H.log(g, p.k === "academy" ? Z("🏫 你创办了自己的网球学院。", "🏫 You open your own tennis academy.") : Z("💗 你成立了以自己名字命名的慈善基金。", "💗 You launch a charity foundation in your name."), "event", { hl: true });
  },
  auto: function(g){ return g.money > 8000000 ? 0 : 1; }
};
function isRookie(g, H){ return H.ageOf(g) <= 26 && !(g.best && g.best <= 100) && !g.tt.SLAM; }
function isRising(g, H){ return H.ageOf(g) <= 28 && !(g.best && g.best <= 30) && !g.tt.SLAM; }
function isHumble(g){ return !(g.best && g.best <= 50) && !(g.dbest && g.dbest <= 30) && (!g.rank || g.rank > 80); }
function isNet(g, H){ return g.year >= 2008 && isRising(g, H); }
function allowed(g, H, c){ return !c || (typeof c === "function" ? c(g, H) : g.year >= c); }
function pickFresh(g, H, key, arr){
  g.seen = g.seen || {}; var used = g.seen[key] || (g.seen[key] = []), left = [];
  for(var i = 0; i < arr.length; i++) if(used.indexOf(i) < 0 && allowed(g, H, arr[i][2])) left.push(i);
  if(!left.length) return null;
  var k = H.pick(g, left); used.push(k); return arr[k];
}
function vary(g, arr){ var x = arr[g.year % arr.length]; return Z(x[0], x[1]); }
function nth(g, key, arr){ var x = arr[g.flags["cv_" + key] || 0]; return x ? Z(x[0], x[1]) : null; }
function popCandidates(g, H){
  var out = [], media = mediaOf(g.year), r = H.curR(g) || 9999;
  var brands = [Z("运动饮料", "sports drink"), Z("手表", "watch"), Z("汽车", "car"), Z("运动服装", "sportswear"), Z("电子产品", "electronics"), Z("护肤品", "skincare")];
  if(r <= 200 || g.pop >= 20) out.push(["ad", { brand: H.pick(g, brands), amt: Math.round((r <= 10 ? 400000 : r <= 50 ? 120000 : r <= 100 ? 50000 : 15000) * (0.6 + g.pop / 60) * (g.dblMode === "double" ? 0.35 : 1) / 1000) * 1000 }]);
  var tv = g.year < 2008, add = function(key, pop, kind, text, logs){ var l = nth(g, key, logs); if(l) out.push(["cover", { key: key, pop: pop, kind: kind, text: text, log: l }]); };
  if(r <= 60 || g.pop >= 35) add("mag", 4, Z("杂志封面", "Magazine cover"), Z("一本知名" + (g.year < 1995 ? "体育杂志" : "时尚杂志") + "想让你登上封面。", "A well-known " + (g.year < 1995 ? "sports magazine" : "fashion magazine") + " wants you on its cover."), [
    ["📰 你登上了杂志封面，" + media + "上讨论热烈。", "📰 You make a magazine cover, and " + media + " can't stop talking about it."],
    ["📰 又一本杂志找你拍封面，摄影师说你终于不怕镜头了。", "📰 Another magazine cover. The photographer says you've finally stopped fearing the camera."],
    ["📰 年度人物特刊选了你，配的标题只有两个字：「还在」。", "📰 You're picked for a people-of-the-year issue. The headline: \"Still here.\""]]);
  add("talk", 2, tv ? Z("电视访谈", "TV interview") : Z("直播访谈", "Livestream interview"), tv ? Z("电视台想做一期你的专访。", "A TV station wants to do a feature interview with you.") : Z("一档热门直播节目邀请你做访谈。", "A popular livestream show invites you on for an interview."), tv ? [
    ["📺 你上了电视专访，很多人记住了你的笑容。", "📺 You do a TV interview, and lots of people remember your smile."],
    ["📺 主持人问你最怕谁，你想了半天，说怕早起。", "📺 The host asks who you fear most. After a long pause: \"Early mornings.\""],
    ["📺 你在节目里教主持人发球，球打中了摄像机。", "📺 You teach the host to serve on air. The ball hits a camera."],
    ["📺 节目组翻出了你小时候的比赛录像，你捂着脸看完。", "📺 The show digs out footage of you as a kid. You watch it through your fingers."]] : [
    ["📱 你上了直播访谈，" + media + "涨了一波粉。", "📱 You do a livestream interview and pick up a wave of followers on " + media + "."],
    ["📱 弹幕问你球包里装了什么，你当场倒出来，有三只不成对的袜子。", "📱 Viewers ask what's in your bag, so you empty it on air. Three odd socks."],
    ["📱 你在直播里和球迷连线对打虚拟网球，输得很惨。", "📱 You play a fan at virtual tennis on a livestream and get crushed."],
    ["📱 一段聊输球的采访被转了很多次，评论区都在讲自己的故事。", "📱 A clip of you talking about losing gets shared everywhere. The comments fill up with people's own stories."]]);
  add("fans", 1.5, Z("球迷见面会", "Fan meet-and-greet"), Z("赛事方邀请你参加球迷见面会和签名活动。", "The tournament invites you to a fan meet-and-greet and autograph session."), [
    ["✍️ 你在球迷见面会上签了两个小时的名。", "✍️ You sign autographs for two hours at the fan event."],
    ["✍️ 见面会上有人带来了你青少年时期的秩序册，你自己都没有了。", "✍️ A fan turns up with a program from your junior days. Even you don't have one."],
    ["✍️ 一家三代一起来见你，奶奶问的问题最专业。", "✍️ Three generations of one family come to meet you. Grandma asks the most technical question."],
    ["✍️ 你在见面会上和十几个孩子玩抢七，全场输给了最小的那个。", "✍️ You play tiebreaks with a dozen kids at the fan event and lose to the smallest one."]]);
  add("clinic", 2, Z("公益网球课", "Charity clinic"), Z("一家公益组织邀请你给乡村孩子上一堂网球课。", "A charity invites you to give a tennis lesson to kids from the countryside."), [
    ["🎾 你给孩子们上了一堂网球课，" + media + "上的照片很温暖。", "🎾 You give the kids a tennis lesson, and the photos on " + media + " warm everyone's heart."],
    ["🎾 你带着一箱旧球拍去了一所山里的学校，回来时箱子是空的。", "🎾 You take a crate of old rackets to a school in the hills and come back with it empty."],
    ["🎾 公益课上，一个孩子第一次把球打过网，全班都在喊。", "🎾 At a charity class, one kid gets the ball over the net for the first time. The whole class screams."],
    ["🎾 你和轮椅网球队打了一场表演赛，输得心服口服。", "🎾 You play an exhibition with a wheelchair tennis team and lose fair and square."]]);
  if(r <= 30) add("doc", 5, Z("纪录片", "Documentary"), Z("一家" + (tv ? "电视台" : "流媒体平台") + "想拍你的纪录片。", "A " + (tv ? "TV network" : "streaming platform") + " wants to make a documentary about you."), [
    ["🎥 你的纪录片上线了，带来大批新球迷。", "🎥 Your documentary comes out and brings in a crowd of new fans."],
    ["🎥 纪录片拍了续集，这次的主角是你的团队。", "🎥 The documentary gets a sequel, and this time your team are the stars."]]);
  return out;
}
TC.mediaOf = mediaOf;
var FLAVOR = {
  kid: [
    [["教练说你的正手有天赋，练完特意多给你喂了二十个球。", "Coach says your forehand is a gift and feeds you twenty extra balls after practice."], function(g, H){ H.addAttr(g, "fh", 0.6); }],
    [["第一次熬夜看大满贯决赛直播，第二天训练迟到了。", "You stay up late to watch a Slam final live for the first time and show up late to practice."], function(g, H){ H.addAttr(g, "mnt", 0.3); }],
    [["期末考试和比赛撞了，你在大巴上做完了数学作业。", "Exams clash with a tournament, so you finish your math homework on the bus."], null],
    [["爸爸开了四个小时车送你去比赛，回来的路上你睡着了。", "Dad drives four hours to get you to a tournament. You fall asleep on the way home."], null],
    [["和队友打赌输了，绕球场跑了二十圈。", "You lose a bet with a teammate and run twenty laps around the courts."], function(g, H){ H.addAttr(g, "body", 0.4); }],
    [["你在墙上贴了一张世界第一的海报。", "You put up a poster of the world No. 1 on your bedroom wall."], function(g, H){ H.addAttr(g, "mnt", 0.3); }],
    [["奶奶给你织了一个护腕，上面绣着你的名字。", "Grandma knits you a wristband with your name stitched on it."], null],
    [["你把零花钱攒了三个月，买了一支和偶像同款的球拍。", "You save three months of pocket money for the same racket your idol uses."], function(g, H){ H.addAttr(g, "mnt", 0.3); }],
    [["下雨天没法训练，你在车库里对着墙打了一下午。", "Rained out, you spend the afternoon hitting against the garage wall."], function(g, H){ H.addAttr(g, "bh", 0.5); }],
    [["俱乐部的大孩子第一次主动约你对打，你紧张得手心冒汗。", "The older kids at the club ask you to hit for the first time. Your palms are sweating."], null],
    [["你第一次赢了教练一局，他说是让你的，你不信。", "You win a game off your coach for the first time. Coach says it was on purpose. You don't buy it."], function(g, H){ H.addAttr(g, "mnt", 0.3); }],
    [["体育课跑步，你把全班甩开了半圈。", "In PE class you beat everyone by half a lap."], function(g, H){ H.addAttr(g, "body", 0.4); }],
    [["比赛输了，你躲在更衣室哭了一场，出来时眼睛还是红的。", "You lose and cry it out in the locker room. Your eyes are still red when you come out."], null]
  ],
  junior: [
    [["第一次一个人坐长途飞机去比赛，在转机的机场迷了路。", "Your first long flight alone to a tournament, and you get lost during the layover."], null],
    [["在青少年赛场遇见一个对手，你们约好将来大满贯见。", "You meet a rival at a junior event, and you promise to see each other at a Slam someday."], null],
    [["一位退役名将路过训练场，帮你调整了发球抛球。", "A retired star stops by practice and fixes your service toss."], function(g, H){ H.addAttr(g, "srv", 0.8); }],
    [["酒店的早餐只有面包，你连吃了一周。", "The hotel breakfast is just bread. You eat it for a week straight."], null],
    [["你开始跟着体能教练做核心训练，累到下楼梯腿发软。", "You start core work with a fitness coach and your legs shake going down the stairs."], function(g, H){ H.addAttr(g, "body", 0.6); }],
    [["网课和训练两头跑，你学会了在任何地方睡着。", "Juggling online classes and training, you learn to fall asleep anywhere."], null, 2010],
    [["比赛中断了两根弦，最后一盘用借来的球拍赢了。", "You break strings on two rackets mid-match and win the final set with a borrowed one."], function(g, H){ H.addAttr(g, "mnt", 0.5); }],
    [["你开始写训练日记，第一页只有一句话：「二发太软。」", "You start a training diary. Page one has a single line: \"Second serve too soft.\""], function(g, H){ H.addAttr(g, "srv", 0.4); }],
    [["和外国小选手语言不通，你们靠比划约了一场双打。", "You and a foreign junior share no language, so you arrange a doubles match entirely in gestures."], function(g, H){ H.addAttr(g, "net", 0.4); }],
    [["行李丢在了半路，你穿着借来的球鞋赢了第一轮。", "Your luggage goes missing. You win the first round in borrowed shoes."], function(g, H){ H.addAttr(g, "mnt", 0.4); }],
    [["教练让你一整周只练接发球，你做梦都在分腿垫步。", "Coach has you return serves for a whole week. You split-step in your dreams."], function(g, H){ H.addAttr(g, "bh", 0.5); }],
    [["你在寄宿家庭住了十天，学会了做他们家的炖菜。", "Ten days with a host family, and you now know how to make their stew."], null],
    [["个子一年蹿了好几厘米，球衣短了一截，步伐也要重新找。", "You shoot up several inches in a year. Your kit is too short and your footwork needs relearning."], null],
    [["老队友决定不打了，把自己最喜欢的护腕送给了你。", "An old teammate quits tennis and gives you a favorite wristband."], null],
    [["你第一次看到自己的名字印在国际赛事的签表上，拍了十几张照片。", "You see your name on an international draw sheet for the first time and take a dozen photos."], function(g, H){ H.addAttr(g, "mnt", 0.3); }]
  ],
  college: [
    [["队友在场边敲着锅给你加油，裁判忍了很久才去制止。", "Your teammates bang pots and pans for you courtside. The official puts up with it for quite a while."], function(g, H){ H.addAttr(g, "mnt", 0.5); }],
    [["期中考试前一晚，你在客场的大巴上背完了整本笔记。", "The night before midterms, you memorize an entire notebook on the bus back from an away match."], null],
    [["力量房成了你的第二间宿舍，深蹲重量又加了一片。", "The weight room is your second dorm. Another plate goes on the squat rack."], function(g, H){ H.addAttr(g, "body", 0.6); }],
    [["教练把你的比赛录像剪成了「十大失误」，全队看得哈哈大笑。", "Coach cuts your match video into \"Top 10 errors.\" The whole team is in tears laughing."], null],
    [["你和双打搭档发明了一套只有你们俩看得懂的手势。", "You and your doubles partner invent hand signals nobody else can read."], function(g, H){ H.addAttr(g, "net", 0.5); }],
    [["校报用半个版面写了你，标题是「图书馆里的发球手」。", "The campus paper gives you half a page: \"The server in the library.\""], function(g, H){ H.addPop(g, 0.8); }],
    [["你和室友买不起哑铃，就拿罐头代替，还真练了一个学期。", "You and your roommate can't afford dumbbells, so you use tin cans instead. It lasts a whole semester."], null],
    [["一堂运动生理学课，让你第一次搞懂自己为什么第三盘会抽筋。", "A sports physiology class finally explains why you cramp in third sets."], function(g, H){ H.addAttr(g, "body", 0.4); }],
    [["对抗赛打到决胜场，你最后一个上场，全队围在场边。", "The dual match comes down to the last court. It's yours, and the whole team is watching."], function(g, H){ H.addAttr(g, "mnt", 0.5); }],
    [["毕业的学长回来看比赛，告诉你职业赛场的酒店有多难吃。", "A graduated teammate comes back to watch and warns you about the food at tour hotels."], null]
  ],
  pro: [
    [["航班取消，你在机场长椅上睡了一夜。", "Flight canceled. You spend the night on an airport bench."], function(g){ g.fatigue += 6; }, isHumble],
    [["球迷寄来一封手写信，说你的比赛让她重新拿起了球拍。", "A fan sends a handwritten letter: watching you made her pick up a racket again."], function(g, H){ H.addPop(g, 0.8); }],
    [["更衣室里，一位老将告诉你：「输球的那天才是你学东西的时候。」", "In the locker room, a veteran tells you: \"The days you lose are the days you learn.\""], function(g, H){ H.addAttr(g, "mnt", 0.5); }],
    [["你在训练里加了大量切削和放小球。", "You add loads of slices and drop shots to your practice."], function(g, H){ H.addAttr(g, "vari", 0.6); }],
    [["深夜加练网前截击，场地管理员都下班了。", "You stay late drilling volleys long after the groundskeeper has gone home."], function(g, H){ H.addAttr(g, "net", 0.6); }],
    [["社交账号有一条比赛集锦意外爆了。", "One of your highlight clips unexpectedly goes viral."], function(g, H){ H.addPop(g, 1.5); }, isNet],
    [["一场漫长的三盘大战后，你在冰浴桶里坐了二十分钟。", "After a marathon three-setter, you sit in an ice bath for twenty minutes."], null],
    [["你换了一款新球拍，手感需要时间适应。", "You switch to a new racket. It'll take time to get the feel."], null],
    [["一次赛后发布会上，你用三种语言回答了问题。", "At a post-match press conference you answer questions in three languages."], function(g, H){ H.addPop(g, 0.6); }],
    [["你的家人第一次来现场看你比赛。", "Your family comes to watch you play live for the first time."], function(g, H){ H.addAttr(g, "mnt", 0.4); }, isRookie],
    [["你在机场书店看到一本写网球的小说，飞到目的地时刚好读完。", "You grab a tennis novel at the airport and finish it just as you land."], null],
    [["体能教练给你换了新的热身方式，前十分钟看起来像在跳舞。", "Your fitness coach changes your warm-up. The first ten minutes look like dancing."], function(g, H){ H.addAttr(g, "body", 0.5); }],
    [["你和穿线师聊了一个小时，决定把磅数降两磅。", "After an hour with the stringer, you drop your tension by two pounds."], function(g, H){ H.addAttr(g, "fh", 0.4); }],
    [["生日那天你在打资格赛，球童们偷偷准备了一块小蛋糕。", "You spend your birthday in qualifying. The ball kids have secretly got you a small cake."], function(g, H){ H.addAttr(g, "mnt", 0.3); }, isHumble],
    [["租来的公寓没有热水，你连续三天用冷水洗澡。", "No hot water in the rental flat. Three days of cold showers."], null, isHumble],
    [["你跟着当地人去了一家没有招牌的面馆，第二天又去了一次。", "Locals take you to a noodle shop with no sign. You go back the next day."], null],
    [["训练场旁边的工地很吵，你索性当成是观众在喊。", "The building site next to the practice court is deafening. You pretend it's the crowd."], function(g, H){ H.addAttr(g, "mnt", 0.4); }],
    [["一位老裁判退休了，最后一场比赛结束时和你握了很久的手。", "A veteran umpire retires, and shakes your hand for a long time after one last match."], null],
    [["你把发球动作录下来慢放了五十遍，终于找到了抛球偏掉的原因。", "You replay your serve in slow motion fifty times and finally see why the toss drifts."], function(g, H){ H.addAttr(g, "srv", 0.5); }],
    [["对手赛前肚子疼，你把自己带的药分了一半过去。", "Your opponent has a bad stomach before the match. You hand over half your medicine."], function(g, H){ H.addPop(g, 0.6); }],
    [["你在酒店走廊里练步伐，被隔壁房客投诉了。", "You practice footwork in the hotel corridor. The guest next door complains."], null],
    [["陪练是个左撇子，你被他的外角发球折磨了一整周。", "Your hitting partner is left-handed. A whole week of wide serves nearly breaks you."], function(g, H){ H.addAttr(g, "bh", 0.5); }],
    [["签证差一天没办下来，你在使馆门口等到了关门前五分钟。", "Your visa almost doesn't make it. You get it five minutes before the embassy closes."], null],
    [["你开始学一门新语言，第一句学会的是「出界」。", "You start learning a new language. The first word you master is \"out.\""], function(g, H){ H.addAttr(g, "mnt", 0.2); }],
    [["场边卖冰淇淋的大爷认出了你，非要送你一个双球的。", "The ice cream seller by the court recognizes you and insists on a free double scoop."], function(g, H){ H.addPop(g, 0.4); }],
    [["你和老对手在更衣室下了一盘棋，这次你赢了。", "You play chess with an old opponent in the locker room. This one you win."], null],
    [["理疗师给你贴了满腿的胶布，颜色是你自己挑的。", "Your physio covers your leg in tape. At least you got to pick the color."], function(g){ g.fatigue = Math.max(0, g.fatigue + (-4)); }],
    [["时差还没倒过来，你凌晨四点在空荡荡的街上跑步。", "Still jet-lagged, you go running through empty streets at four in the morning."], function(g, H){ H.addAttr(g, "body", 0.3); }],
    [["一个小朋友把你的签名帽当成宝贝，下雨天都舍不得戴出门。", "A kid treasures the cap you signed so much that it never goes out in the rain."], function(g, H){ H.addPop(g, 0.5); }],
    [["教练让你闭着眼睛听击球声，说好球和坏球的声音不一样。", "Coach makes you listen with your eyes closed: a clean hit sounds different."], function(g, H){ H.addAttr(g, "vari", 0.5); }],
    [["你在跳蚤市场淘到一支木拍，挂在了家里的墙上。", "You find a wooden racket at a flea market and hang it on your wall."], null],
    [["连续四周住酒店，你差点用房卡去刷自己家的门。", "After four straight weeks in hotels, you try to open your own front door with a key card."], null],
    [["你在练习场试了一整天随球上网，十次里终于有七次敢往前冲了。", "You spend a day on approach shots. By the end you're brave enough to come in seven times out of ten."], function(g, H){ H.addAttr(g, "net", 0.5); }],
    [["赛事餐厅的厨师记住了你的口味，看见你就多给一勺。", "The chef in player dining knows what you like and always adds an extra scoop."], null],
    [["你回母校给校队讲了一节课，黑板上还留着你当年刻的字。", "You give a talk to your old school team. The words you scratched on the desk are still there."], function(g, H){ H.addPop(g, 0.5); }],
    [["大风天训练，你学会了把每个球都打得离线远一点。", "Practice in a gale teaches you to aim well inside the lines."], function(g, H){ H.addAttr(g, "vari", 0.4); }]
  ]
};

var MEMES = [
  [["你挑战鹰眼，结果球压到了线，只压了 1 毫米，全场「哦——」了一声。", "You challenge the call. Hawk-Eye shows the ball clipping the line by 1 mm, and the whole crowd goes \"ooooh\"."], null, 2006],
  [["一只鸽子落在网带上不肯走，比赛暂停了五分钟。", "A pigeon lands on the net cord and refuses to leave. Play stops for five minutes."], null],
  [["赛点上双误，你把拍子举在半空，最后还是没舍得砸。", "Double fault on match point. Your racket hangs in the air... and you decide it doesn't deserve to die today."], function(g, H){ H.addAttr(g, "mnt", 0.3); }],
  [["你砸了一把球拍，被罚款 $3,000。教练说那把拍子挺贵的。", "You smash a racket and get fined $3,000. Your coach points out the racket wasn't cheap either."], function(g, H){ H.addMoney(g, -3000); H.addPop(g, 0.5); }],
  [["关键分上一记下手发球直接得分，对手愣在原地。", "An underarm serve on a big point. Clean winner. Your opponent just stands there."], function(g, H){ H.addPop(g, 1); }],
  [["一记胯下击球打出制胜分，集锦当晚刷屏。", "A tweener winner. By night it's on every highlight reel."], function(g, H){ H.addPop(g, 1.5); }],
  [["比赛打到凌晨两点，看台上只剩下几十个铁杆球迷。", "The match finishes at 2 a.m. in front of a few dozen diehards."], function(g){ g.fatigue += 4; }],
  [["抢七打到 18-16，你赢了，但一个字都说不出来。", "You win the tiebreak 18-16, and you can't get a single word out."], function(g, H){ H.addAttr(g, "mnt", 0.4); }],
  [["球场突然停电，你和对手坐在场边聊了半小时。", "The stadium loses power, and you and your opponent chat courtside for half an hour."], null],
  [["观众席手机铃声在你抛球时响起，你停下来笑着摇摇头。", "A phone rings in the stands mid-toss. You catch the ball, smile and shake your head."], null],
  [["一只猫溜进球场，抢走了整场比赛的风头。", "A cat wanders onto court and steals the whole show."], function(g, H){ H.addPop(g, 0.8); }],
  [["你救起一个不可能的球，自己却冲进了场边的花坛。", "You save an impossible ball and end up in the courtside flower bed."], function(g, H){ H.addPop(g, 0.8); }],
  [["赛后采访你用中文说了句「谢谢」，全场欢呼。", "In your on-court interview you say thank you in the local language, and the crowd goes wild."], function(g, H){ H.addPop(g, 0.6); }],
  [["你在换边时把对手的水瓶摆整齐，被拍成了表情包。", "At the changeover you neatly line up your opponent's water bottles. Instant meme."], function(g, H){ H.addPop(g, 1); }],
  [["主裁报错了比分，你主动提醒，收获一片掌声。", "The umpire calls the wrong score, you point it out yourself, and the crowd applauds."], function(g, H){ H.addPop(g, 0.8); }],
  [["雨停了又下，比赛被拖了三天，你把附近的餐馆吃了个遍。", "Rain, stop, rain again. Three days of delays, and you've now tried every restaurant in town."], null],
  [["你一记扣杀砸中了网前的对手，赶紧跑过去道歉。", "Your overhead nails your opponent at the net. You rush over to apologize."], null],
  [["球童把毛巾递错了人，你和对手一起笑出了声。", "A ball kid hands your towel to the wrong player, and you both burst out laughing."], null],
  [function(g){ return Z("有人在网上把你的发球动作和" + (g.gender === "f" ? "她" : "他") + "童年偶像逐帧对比，结论是「一模一样」。", "Someone online compares your serve frame by frame with your childhood idol's. Verdict: \"identical\"."); }, function(g, H){ H.addPop(g, 0.5); }],
  [["你把赛前仪式改成了拍三下球、整两下帽檐，据说很灵。", "Your new pre-serve ritual: three bounces, two cap adjustments. Rumor says it works."], function(g, H){ H.addAttr(g, "mnt", 0.2); }],
  [["输球后的发布会上，你淡淡说了句「我只发挥了三成」，当晚就上了热搜。", "After a loss you shrug in the presser: \"I played at maybe 30 percent.\" It's trending by dinner."], function(g, H){ H.addPop(g, 1.5); }],
  [["关键分拿下后，你冲着包厢大喊「Tell me!」，球迷把这句做成了表情包。", "After winning a huge point you yell \"Tell me!\" at your box. The fans turn it into a meme."], function(g, H){ H.addPop(g, 1.2); }],
  [["你一场比赛喊了 27 声「Vamos!」，解说员都数不过来了。", "You yell \"Vamos!\" 27 times in one match. The commentators lose count."], null],
  [["你握拳怒吼「Come on!」，对面的教练默默把帽檐往下压了压。", "You pump your fist and roar \"Come on!\" The other coach quietly pulls his cap down lower."], function(g, H){ H.addAttr(g, "mnt", 0.2); }],
  [["一记制胜分后你喊出「Allez!」，法国球迷集体起立。", "You shout \"Allez!\" after a winner, and every French fan in the stadium stands up."], function(g, H){ H.addPop(g, 0.8); }],
  [["被问到对手的发球，你只回了一句「下一个问题」。", "Asked about your opponent's serve, you reply: \"Next question.\""], function(g, H){ H.addPop(g, 0.6); }],
  [["你赛后说「今天的风很调皮」，网友整理出了你的「天气理由大全」。", "You blame a \"cheeky wind\" after the match, and fans compile your Complete Book of Weather Excuses."], function(g, H){ H.addPop(g, 0.8); }],
  [["记者问你状态如何，你说「还在找感觉」，那是你本周第五场胜利。", "Asked about your form, you say you're \"still finding my rhythm\". It was your fifth win of the week."], null],
  [["赢球后，你在镜头上写下「See you next year」。能不能卫冕，明年再说。", "After the win you write \"See you next year\" on the camera lens. Whether you can defend it is a question for next year."], null],
  [["你以为对手的球出界了，鹰眼显示压线。你说：「我该配副眼镜了。」", "You let a ball go, sure it's out. Hawk-Eye says it clipped the line. \"I need glasses,\" you mutter."], function(g, H){ H.addPop(g, 0.5); }]
];

var JOYS = [
  [["装备商寄来了第一箱免费球拍，你拆箱时手都在抖。", "Your first box of free rackets arrives from a gear sponsor. Your hands shake as you open it."], null, isRookie],
  [["家乡网球场贴出了你的海报，下面写着「我们的骄傲」。", "Your hometown club puts up a poster of you that says \"Our Pride\"."], function(g, H){ H.addPop(g, 0.8); }, isRising],
  [["一个小朋友在场边等了一个小时，只为请你签名。", "A little kid waits courtside for an hour just to get your autograph."], function(g, H){ H.addAttr(g, "mnt", 0.2); }, isRising],
  [["你上了家乡报纸的体育版，爸妈把那一页剪下来裱了起来。", "You make the sports page of the hometown paper. Your parents cut it out and frame it."], function(g, H){ H.addPop(g, 0.6); }, isRising],
  [["你的第一个球迷会成立了，成员一共 23 人。", "Your first fan club is founded. Membership: 23."], function(g, H){ H.addPop(g, 1); }, isRookie],
  [["第一次住进赛事官方酒店，早餐有现切的水果。", "Your first stay at an official tournament hotel. Breakfast comes with freshly cut fruit."], null, isRookie],
  [["赛后一位老太太拉着你的手说，她每场都在网上看你比赛。", "After a match, an old lady takes your hand and says she watches every one of your matches online."], function(g, H){ H.addAttr(g, "mnt", 0.2); }, isNet],
  [["你在练习场和一位前十选手对拉了半小时，他说你的正手很扎实。", "You hit with a top-10 player for half an hour, and they say your forehand is rock solid."], function(g, H){ H.addAttr(g, "mnt", 0.3); }, isRising]
];
TC.rollEvents = function(g, H, played){
  if(!g.flags.mortgage && g.fam <= 1 && H.ageOf(g) < 24 && g.money < -5000 && (g.phase === "junior" || g.phase === "pro" || g.phase === "college")){
    var amt = g.fam === 0 ? 60000 : 120000;
    g.flags.mortgage = g.year; H.addMoney(g, amt); H.addAttr(g, "mnt", 0.8);
    H.log(g, Z("🏠 爸妈瞒着你把家里的房子抵押了，给你打来 " + H.fmtMoney(amt) + "。电话里妈妈只说了一句：「别有压力，去打吧。」", "🏠 Without telling you, your parents mortgaged the house and wired you " + H.fmtMoney(amt) + ". On the phone, Mom says only: \"No pressure. Go play.\""), "event", { hl: true });
  }
  if(g.phase === "pro" && (!H.curR(g) || H.curR(g) > 80) && H.R(g) < 0.02){
    g.joyUsed = g.joyUsed || []; var left = JOYS.filter(function(x, i){ return g.joyUsed.indexOf(i) < 0 && allowed(g, H, x[2]); });
    if(left.length){ var jy = H.pick(g, left); g.joyUsed.push(JOYS.indexOf(jy)); H.log(g, "☀️ " + txt(jy[0], g, H), "event"); if(jy[1]) jy[1](g, H); }
  }
  var age = H.ageOf(g), ph = g.phase;
  if(ph === "pro" && !g.over){
    var bf = g.flags;
    if(!bf.bkOld && age >= 19 && age <= 32 && H.R(g) < 0.0015){
      bf.bkOld = 1; var wk2 = g.p.weak || "bh";
      H.breakCap(g, wk2, 1.0, Z("训练场边有位落魄的老教练看了你很久，最后只说了三句话。你照着改了一个月，" + TC.attrIn(wk2) + "像换了个人", "A down-on-his-luck old coach watched you practice for ages, then said just three sentences. A month of following them, and your " + TC.attrIn(wk2) + " is like new"));
    }
    if(!bf.bkHelp && played && H.R(g) < 0.0015){
      bf.bkHelp = 1; H.addPop(g, 1);
      H.breakCap(g, "mnt", 0.8, Z("比赛中对手扭伤了脚踝，你第一个跑过网去扶他。那一刻你忽然觉得，输赢没那么可怕了", "Your opponent rolled an ankle mid-match and you were first over the net to help. In that moment, winning and losing stopped feeling so scary"));
    }
    if(!bf.bkBio && age >= 20 && (g.spend.coach >= 2 || g.spend.elite) && H.R(g) < 0.002){
      bf.bkBio = 1;
      H.breakCap(g, "srv", 1.0, Z("团队请来运动科学实验室做了一次生物力学分析，你的发球动作还有能挖的地方", "Your team brought in a sports-science lab for a biomechanics study: there's more to unlock in your serve"));
    }
    if(!bf.bkHit && g.rank && g.rank <= 100 && H.R(g) < 0.002){
      bf.bkHit = 1;
      H.breakCap(g, "fh", 1.0, Z("赛前和一位顶尖高手约了一堂合练，对方的正手节奏让你大开眼界", "A pre-tournament hit with a top star, and the rhythm of their forehand opened your eyes"));
    }
  }
  var pool = ph === "kid" ? FLAVOR.kid : ph === "junior" ? FLAVOR.junior : ph === "college" ? FLAVOR.college : ph === "pro" ? FLAVOR.pro : null;
  if(pool && H.R(g) < 0.035){
    var f = pickFresh(g, H, ph, pool);
    if(f){ H.log(g, "· " + txt(f[0], g, H), "event"); if(f[1]) f[1](g, H); }
  }
  if(played && (ph === "pro" || ph === "junior" || ph === "college") && H.R(g) < 0.03){
    var mm = pickFresh(g, H, "meme", MEMES);
    if(mm){ H.log(g, "😂 " + txt(mm[0], g, H), "event"); if(mm[1]) mm[1](g, H); }
  }
  if(ph === "pro" && !g.flags.doping && !g.ban && !g.pend && H.R(g) < D.DOPING_P){ g.flags.doping = { pending: true }; H.queue(g, "doping", {}); }
  if(ph === "pro" && !g.flags.transferAsked && g.rank && g.rank >= 30 && g.rank <= 400 && age >= 19 && age <= 30 && H.R(g) < 0.0012){
    g.flags.transferAsked = 1;
    var opts = TRANSFER_TO.filter(function(c){ return c !== g.country; });
    var to = H.pick(g, opts);
    H.queue(g, "transfer", { c: to, bonus: Math.round((g.rank <= 100 ? 300000 : 80000) * (0.7 + H.R(g) * 0.6) / 1000) * 1000 });
  }
  if(ph === "college" && wk0(g) === 21 && g.college){
    if(g.college.year >= 4){ g.phase = "pro"; g.flags.degree = 1; g.college = null; H.log(g, Z("🎓 你大学毕业了，拿到学位，正式转为职业球员。", "🎓 You graduate with your degree and officially turn pro."), "info", { hl: true }); }
    else {
      g.college.year++; g.college.w = 0; g.college.l = 0;
      if(!g.flags.proOffer && g.college.ita && g.college.ita <= 8 && H.ovrOf(g.p.a) >= 72 + D.OPP_SHIFT){ g.flags.proOffer = 1; H.queue(g, "college", {}); }
    }
  }
  if(g.decCool > 0 || g.pend || g.queue.length || g.over) return;
  var wk = g.wk, cand = [];
  if(ph === "pro" && H.curR(g) && H.curR(g) <= 100 && wk === 37 && !g.flags["nat" + g.year] && H.R(g) < (g.flags.baseDone && H.baseOpt(g).nat ? 0.4 : 0.25)){ g.flags["nat" + g.year] = 1; if(!TC.life) cand.push(["national", {}]); }
  if(g.lastLoss >= (g.flags.tripW > H.absWeek(g) ? 12 : 8) && ph !== "kid" && (g.flags.slumpN || 0) < 2 && (!g.flags.slumpY || g.year - g.flags.slumpY >= 2)){
    g.flags.slumpN = (g.flags.slumpN || 0) + 1; g.flags.slumpY = g.year; cand.push(["slump", {}]);
  }
  if(ph === "pro" && !g.flags.charity && !g.flags.askCharity && (g.tt.SLAM >= 1 || g.dslams >= 1 || (H.curR(g) && H.curR(g) <= 10)) && g.money > 800000){ g.flags.askCharity = 1; cand.push(["legacy", { k: "charity", why: Z("你已经站上了网坛顶端，很多人希望你回馈社会。", "You've made it to the top of tennis, and many people hope you'll give something back.") }]); }
  if(ph === "pro" && !g.flags.academy && !g.flags.askAcademy && H.ageOf(g) >= 30 && g.money > 4000000){ g.flags.askAcademy = 1; cand.push(["legacy", { k: "academy", why: Z("30 岁了，你开始考虑退役后的事业。", "At 30, you start thinking about a career after tennis.") }]); }
  if(ph === "pro" && !g.flags.exAsk && age >= 21 && age <= 32 && g.rank && g.rank <= 300 && H.R(g) < 0.001 && !TC.life){
    var ext = exTarget(g); if(ext){ g.flags.exAsk = 1; cand.push(["exDrama", ext]); }
  }
  var M = D.MEGA;
  if(ph === "pro" && g.tt.SLAM >= 1 && g.rank && g.rank <= M.rank && g.pop >= M.pop && (g.flags.megaN || 0) < M.max && (!g.flags.megaY || g.year - g.flags.megaY >= M.gap) && offerOk(g, H, 52) && H.R(g) < M.p){
    var mc = g.flags.megaN ? nextCat(g, H, true) : "sport", up = mc === "sport" && dealOn(g, H, "sport").length ? 1 : 0; offered(g, H, mc);
    g.flags.megaN = (g.flags.megaN || 0) + 1; g.flags.megaY = g.year;
    H.queue(g, "mega", { n: g.flags.megaN, c: mc, up: up, amt: Math.round(Math.min(M.cap, M.base + H.R(g) * M.rnd + g.tt.SLAM * M.slam) / 1e6) * 1e6 }); g.decCool = 8; return;
  }
  if(H.R(g) < 0.016){
    if(ph === "pro" && g.spend.coach >= 1 && H.ovrOf(g.p.a) > 70 + D.OPP_SHIFT && !g.flags.coachQuit && (!TC.life || TC.life.coachRoom(g))){ g.flags.coachQuit = 1; cand.push(["coachQuit", TC.life ? TC.life.poacher(g) : {}]); }
    if(ph === "pro" && H.curR(g) && H.curR(g) <= 150 && offerOk(g, H, DEAL_GAP)) cand.push(["brand", { amt: brandAmt(g, H), c: nextCat(g, H) }]);
    if(g.pop >= 35 && ph === "pro" && (g.flags.showN || 0) < 2){ g.flags.showN = (g.flags.showN || 0) + 1; cand.push(["show", {}]); }
    if(ph === "pro") popCandidates(g, H).forEach(function(x){ cand.push(x); });
    if(g.pop >= 25 && (g.p.style === "topic" || g.p.style === "show") && !g.flags.topic){ g.flags.topic = 1; cand.push(["topic", {}]); }
    if((ph === "kid" || ph === "junior") && g.flags.base14 && age < 16 && g.spend.base < 2 && H.ovrOf(g.p.a) >= 50 + D.OPP_SHIFT + (age - 12) * 4 && !g.flags.scholOffer){ g.flags.scholOffer = 1; cand.push(["scholarship", {}]); }
  }
  if(cand.length){
    var c = H.pick(g, cand); if(c[0] === "brand") offered(g, H, c[1].c);
    if(c[0] === "cover" || c[0] === "ad" || c[0] === "national"){ if(c[1].key) g.flags["cv_" + c[1].key] = (g.flags["cv_" + c[1].key] || 0) + 1; EV[c[0]].apply(g, c[1], 0, null, H); g.decCool = 4; }
    else { H.queue(g, c[0], c[1]); g.decCool = 8; }
  }
};
function wk0(g){ return g.wk; }
})();
