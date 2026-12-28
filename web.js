(function(){
  window.TC_DEFAULT_LANG = /[?&]lang=zh(&|$)/.test(location.search) ? "zh" : "en";
  var IN_WECHAT = /MicroMessenger/i.test(navigator.userAgent);
  window.TC_NO_CHN_BOOST = true;
  var PREFIX = "tennisCareer:";
  function ls(){ try { var s = window.localStorage, k = PREFIX + "__t"; s.setItem(k, "1"); s.removeItem(k); return s; } catch(e){ return null; } }
  var store = ls(), mem = {};
  function twoCols(left, right){
    var L = left.map(pickEl), R = right.map(pickEl), box = document.createElement("div"), l = document.createElement("div"), r = document.createElement("div");
    if(L.concat(R).some(function(x){ return !x; })) return;
    box.className = "cols"; l.className = "col col-l"; r.className = "col col-r";
    L[0].parentNode.insertBefore(box, L[0]);
    L.forEach(function(x){ l.appendChild(x); }); R.forEach(function(x){ r.appendChild(x); });
    box.appendChild(l); box.appendChild(r);
  }
  function pickEl(s){ return document.querySelector(s); }
  var logCard = document.getElementById("logList"), againCard = document.getElementById("btnAgain");
  if(logCard) logCard.parentNode.id = "logCard";
  if(againCard) againCard.parentNode.id = "againCard";
  twoCols(["#vGame > .scene-card", "#attrs", "#foldFocus", "#foldMoney"], ["#logCard", "#foldHub", "#foldRank", "#foldMap"]);
  twoCols(["#vEnd > .share-top", "#vEnd > .end-card"], ["#endHook", "#endAfterCard", "#foldEndHub", "#foldEnd", "#endBoardCard", "#againCard"]);
  function dataUrlToBlob(url){
    var parts = url.split(","), mime = (parts[0].match(/:(.*?);/) || [])[1] || "image/jpeg", bin = atob(parts[1]), n = bin.length, u8 = new Uint8Array(n);
    for(var i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], { type: mime });
  }
  var TIP_URL = "https://buy.stripe.com/14A00bh2e6T12Jd20H2kw01";
  function tipButton(id, host, before, cls){
    var a = document.getElementById(id);
    if(!a && host){
      a = document.createElement("a"); a.id = id; a.className = cls; a.href = TIP_URL; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.style.textDecoration = "none"; a.style.color = "inherit";
      host.insertBefore(a, before || null);
    }
    return a;
  }
  var paidId = "", sid = (location.search.match(/[?&]session_id=(cs_(?:live|test)_[A-Za-z0-9]+)/) || [])[1] || "";
  function raw(k, v){ try { if(v === undefined) return store ? store.getItem(PREFIX + k) : mem[k]; if(store) store.setItem(PREFIX + k, v); else mem[k] = v; } catch(e){} return null; }
  if(sid){
    raw("replayPaid", sid); paidId = sid;
    try { history.replaceState(null, "", location.pathname + location.hash); } catch(e){}
  }
  function today(){ var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function freeReplays(){ return Number(raw("shareReplays")) || 0; }
  function canEarn(){ return !IN_WECHAT && freeReplays() < 1 && raw("shareDay") !== today(); }
  function earn(r){
    if((r === "shared" || r === "copied") && window.TC_WEB.replayLocked() && canEarn()){ raw("shareReplays", "1"); raw("shareDay", today()); }
    return r;
  }
  function shareState(lang, r){
    var b = document.getElementById("btnShareReplay"), s = document.getElementById("shareReplayTip"), en = lang === "en", W = window.TC_WEB;
    if(!b){
      var row = document.getElementById("codeRow");
      b = document.createElement("button"); b.id = "btnShareReplay"; b.className = "btn"; b.type = "button"; b.style.marginTop = "8px";
      s = document.createElement("p"); s.id = "shareReplayTip"; s.className = "tip"; s.setAttribute("role", "status");
      row.appendChild(b); row.appendChild(s);
      b.addEventListener("click", function(){
        var e = shareState.lang === "en";
        b.disabled = true;
        W.share([], e ? "My Tennis Career" : "网球生涯模拟器", e ? "I'm playing My Tennis Career: start at 12, chase a Grand Slam. How far can you go?" : "我在玩网球生涯模拟器：从 12 岁开始，一路打到大满贯。你能走多远？").then(function(x){ b.disabled = false; shareState(shareState.lang, x); });
      });
    }
    shareState.lang = lang;
    var locked = W.replayLocked(), n = freeReplays();
    b.classList.toggle("hidden", !locked || !canEarn()); s.classList.toggle("hidden", !locked || (IN_WECHAT && n < 1));
    b.textContent = en ? "Share the game · get 1 free replay" : "分享游戏 · 得 1 次免费重玩";
    s.textContent = n > 0 ? (r === "copied" ? (en ? "Link copied, paste it to a friend. " : "链接已复制，粘贴给朋友就行。") : "") + (en ? "🎁 You have 1 free replay. Enter a code and tap Replay." : "🎁 你有 1 次免费重玩，输入开局码后点「重玩这一局」。")
      : canEarn() ? (r === "none" ? (en ? "Sharing isn't available in this browser." : "这个浏览器不支持分享。") : en ? "One free replay per day." : "每天可以得 1 次。")
      : (en ? "Today's free replay is used. Share again tomorrow for another." : "今天的免费重玩已用完，明天分享可以再得 1 次。");
  }
  var BOARD_URL = "https://mytennis-board.benshifu.workers.dev";
  function rnd(n){ var a = new Uint8Array(n), s = ""; (window.crypto || window.msCrypto).getRandomValues(a); for(var i = 0; i < n; i++) s += (a[i] % 36).toString(36); return s; }
  function playerId(){ var p = raw("boardId"); if(!/^[a-z0-9]{24}$/.test(p || "")){ p = rnd(24); raw("boardId", p); } return p; }
  function api(path, body){
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function(){ if(ctl) ctl.abort(); }, 12000);
    var opt = body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {};
    if(ctl) opt.signal = ctl.signal;
    return fetch(BOARD_URL + path, opt).then(function(r){
      return r.json().then(function(d){ clearTimeout(tm); if(!r.ok) throw { errMsg: d && d.error || "HTTP " + r.status }; return d; });
    }).catch(function(e){ clearTimeout(tm); throw e && e.errMsg ? e : { errMsg: "network" }; });
  }
  var board = !BOARD_URL ? null : {
    getRankList: function(o){ return api("/top?period=" + o.period); },
    getMyRank: function(o){ return api("/me", { pid: playerId(), period: o.period }); },
    submitScore: function(o){ return api("/score", { pid: playerId(), rid: rnd(16), name: o.name, cty: o.cty, score: o.score }); }
  };
  function shareLink(from){ return location.origin + location.pathname + "?from=" + from + (window.TC && TC.lang === "zh" ? "&lang=zh" : ""); }
  var SOCIAL = [
    ["x", "X", function(t, u){ return "https://x.com/intent/tweet?text=" + t + "&url=" + u; }],
    ["threads", "Threads", function(t, u){ return "https://www.threads.com/intent/post?text=" + t + "&url=" + u; }],
    ["whatsapp", "WhatsApp", function(t, u){ return "https://wa.me/?text=" + t + "%20" + u; }],
    ["instagram", "Instagram", null],
    ["facebook", "Facebook", function(t, u){ return "https://www.facebook.com/sharer/sharer.php?u=" + u; }],
    ["reddit", "Reddit", function(t, u, h){ return "https://www.reddit.com/submit?url=" + u + "&title=" + h; }],
    ["copy", "", null]
  ];
  function socialRow(o){
    var en = o.lang === "en", e = encodeURIComponent, host = document.querySelector("#vEnd .share-top"), box = o.box || document.getElementById("socialRow"), tail = o.box ? "-home" : "";
    if(!box){ box = document.createElement("div"); box.id = "socialRow"; box.className = "social"; host.insertBefore(box, document.getElementById("endStatus")); }
    box.innerHTML = "";
    SOCIAL.forEach(function(p){
      if(o.box && p[0] === "instagram") return;
      var a = document.createElement(p[2] ? "a" : "button");
      a.className = "btn"; a.textContent = p[1] || (en ? "Copy link" : "复制链接");
      if(p[2]){ a.href = p[2](e(o.text), e(shareLink(p[0] + tail)), e(o.title)); a.target = "_blank"; a.rel = "noopener noreferrer"; }
      else { a.type = "button"; a.addEventListener("click", function(){ if(p[0] === "copy") copyPost(o, en, "link" + tail); else toInstagram(o, en); }); }
      box.appendChild(a);
    });
  }
  function homeShare(lang){
    var en = lang === "en", as = document.getElementById("authorStart"), box = document.getElementById("homeShare");
    if(!as) return;
    if(!box){
      box = document.createElement("div"); box.id = "homeShare"; box.className = "home-share";
      box.innerHTML = "<p></p><div class=\"social\"></div><p class=\"status\" role=\"status\"></p>";
      as.parentNode.insertBefore(box, as);
    }
    var row = box.children[1], st = box.children[2], title = en ? "My Tennis Career" : "网球生涯模拟器";
    var text = en ? "I'm playing My Tennis Career 🎾 Start at 12, chase a Grand Slam. How far can you go?" : "我在玩《网球生涯模拟器》🎾 从 12 岁开始，一路打到大满贯。你能走多远？";
    var status = function(c, m){ st.className = "status " + c; st.textContent = m; };
    box.children[0].textContent = en ? "Share the game with a friend" : "分享给朋友一起玩"; status("", "");
    socialRow({ lang: lang, box: row, text: text, title: en ? title + ": start at 12 and chase a Grand Slam (free browser game)" : title, status: status });
    if(navigator.share){
      var b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = en ? "📤 Share" : "📤 分享";
      b.addEventListener("click", function(){ b.disabled = true; window.TC_WEB.share([], title, text).then(function(r){ b.disabled = false; status(r === "none" ? "err" : "ok", r === "shared" ? (en ? "Thanks for sharing!" : "谢谢分享！") : r === "copied" ? (en ? "✅ Text and link copied." : "✅ 文字和链接已复制。") : r === "none" ? (en ? "Sharing isn't available in this browser." : "这个浏览器不支持分享。") : ""); }); });
      row.insertBefore(b, row.firstChild);
    }
  }
  function copyPost(o, en, from){
    copy(o.text + "\n" + shareLink(from)).then(function(c){
      if(c) o.status("ok", en ? "✅ Text and link copied." : "✅ 文字和链接已复制。");
      else o.status("err", (en ? "Couldn't copy. Here's the link: " : "复制失败，链接是：") + shareLink(from));
    });
  }
  function toInstagram(o, en){
    var im = o.cover(), f = null; if(!im) return;
    try { f = [new File([dataUrlToBlob(im.url)], im.name, { type: "image/jpeg" })]; } catch(e){ f = null; }
    var phone = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    function save(){
      window.TC_WEB.download(im.url, im.name);
      copy(o.text + "\n" + shareLink("instagram")).then(function(c){
        o.status("ok", en ? "Cover image download started" + (c ? " and caption copied" : "") + ". Open Instagram and post it from there." : "封面图已开始下载" + (c ? "，文案已复制" : "") + "。打开 Instagram 就可以发了。");
      });
    }
    if(phone && f && navigator.share && navigator.canShare && navigator.canShare({ files: f })){
      navigator.share({ files: f }).then(function(){ o.status("ok", en ? "Share sheet opened." : "已打开系统分享。"); }, function(e){ if(!e || e.name !== "AbortError") save(); });
      o.status("", en ? "Choose Instagram in the share sheet." : "请在系统分享里选 Instagram。");
    } else save();
  }
  window.TC_WEB = {
    board: board,
    socialRow: socialRow,
    unlockUrl: TIP_URL,
    replayLocked: function(){ return !!this.unlockUrl && !raw("replayPaid"); },
    beforeReplay: function(lang, code){
      if(!this.replayLocked()) return false;
      if(freeReplays() > 0){ raw("shareReplays", "0"); shareState(lang); return false; }
      raw("pendingCode", code);
      window.open(this.unlockUrl, "_blank", "noopener");
      document.getElementById("codeTip").textContent = lang === "en"
        ? "The payment page opened in a new tab. After paying you'll come back here with replays unlocked. Already paid in another tab? Just tap Replay again."
        : "付款页已在新标签页打开，付款后会自动跳回并解锁。如果已经在另一个标签页付过款，再点一次「重玩这一局」就行。";
      return true;
    },
    onLang: function(lang){
      var tip = document.getElementById("codeTip"), en = lang === "en";
      if(paidId){
        var link = location.origin + location.pathname + "?session_id=" + paidId, inp = document.getElementById("inCode");
        document.getElementById("codeRow").classList.remove("hidden");
        if(!inp.value) inp.value = raw("pendingCode") || "";
        tip.style.wordBreak = "break-all"; tip.style.userSelect = "text"; tip.style.webkitUserSelect = "text";
        tip.textContent = (en ? "✅ Thank you! Replays are unlocked in this browser. Keep this link to restore access on another device: " : "✅ 谢谢支持！这个浏览器已解锁重玩。请保存这个链接，换设备时打开它就能恢复：") + link;
      } else if(this.replayLocked()){
        tip.textContent += en ? " Support Ben Shifu once with any amount to unlock replays (secure checkout by Stripe)." : " 赞赏 Ben师傅 一次（金额随意）即可解锁开局码重玩，由 Stripe 安全收款。";
      }
      shareState(lang); homeShare(lang);
      if(!TIP_URL) return;
      var txt = lang === "en" ? "☕ Support Ben Shifu" : "☕ 请 Ben师傅 喝杯咖啡";
      var as = document.getElementById("authorStart"), home = document.getElementById("btnHome");
      var t1 = tipButton("tipStart", as && as.parentNode, as && as.nextSibling, "btn"), t2 = tipButton("tipEnd", home && home.parentNode, home, "btn big");
      if(t1){ t1.textContent = txt; t1.style.marginTop = "10px"; }
      if(t2) t2.textContent = txt;
    },
    authorText: function(lang){
      return lang === "en"
        ? { start: "Made by <b>Ben Shifu</b> · enjoy, and share it with a tennis friend", end: "Enjoyed it? Share it with a friend · by <b>Ben Shifu</b>" }
        : { start: "由 <b>Ben师傅</b> 制作 · 好玩的话分享给打网球的朋友吧", end: "觉得好玩？分享给朋友吧 · <b>Ben师傅</b> 出品" };
    },
    storage: {
      get: function(k){ return store ? store.getItem(PREFIX + k) : (mem[k] || null); },
      set: function(k, v){ try { if(store) store.setItem(PREFIX + k, v); else mem[k] = v; return true; } catch(e){ return false; } },
      remove: function(k){ if(store) store.removeItem(PREFIX + k); else delete mem[k]; }
    },
    download: function(url, name){
      var blob = dataUrlToBlob(url), href = URL.createObjectURL(blob), a = document.createElement("a");
      a.href = href; a.download = name || "tennis-career.jpg"; a.rel = "noopener";
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function(){ URL.revokeObjectURL(href); }, 60000);
    },
    share: function(images, title, text){ return doShare(images, title, text).then(earn).then(function(r){ shareState(shareState.lang); return r; }); }
  };
  function doShare(images, title, text){
      var url = location.href.split("#")[0].split("?")[0] + (window.TC && TC.lang === "zh" ? "?lang=zh" : "");
      var files = [];
      try { files = images.map(function(im){ return new File([dataUrlToBlob(im.url)], im.name, { type: "image/jpeg" }); }); } catch(e){ files = []; }
      var full = text + "\n" + url;
      if(navigator.share){
        var data = files.length && navigator.canShare && navigator.canShare({ files: files }) ? { title: title, text: full, files: files } : { title: title, text: full, url: url };
        if(!data.files) return copy(full).then(function(c){ return navigator.share(data).then(function(){ return "shared"; }, function(e){ return e && e.name === "AbortError" ? "cancel" : (c ? "copied" : "none"); }); });
        return navigator.share(data).then(function(){ return "shared"; }, function(e){ return e && e.name === "AbortError" ? "cancel" : copy(full).then(function(c){ return c ? "copied" : "none"; }); });
      }
      return copy(full).then(function(c){ return c ? "copied" : "none"; });
  }
  function copy(t){
    if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function(){ return true; }, function(){ return false; });
    return Promise.resolve(false);
  }
})();
