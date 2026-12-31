(function(){
var S = window.TC.STORY = {};

S.ROLE = {
  ten:    { grp:"ten",  zh:"网球运动员", en:"tennis player" },
  agent:  { grp:"team", zh:"经纪人", en:"agent" },
  coach:  { grp:"team", zh:"教练", en:"coach" },
  hitter: { grp:"team", zh:"陪练", en:"hitting partner", w:2 },
  press:  { grp:"team", zh:"网球记者", en:"tennis reporter", w:2 },
  mic:    { grp:"team", zh:"解说员", en:"commentator" },
  physio: { grp:"team", zh:"理疗师", en:"physio" },
  hockey: { grp:"ath",  zh:"冰球运动员", en:"hockey player" },
  bball:  { grp:"ath",  zh:"篮球运动员", en:"basketball player" },
  soccer: { grp:"ath",  zh:"足球运动员", en:"soccer player" },
  ski:    { grp:"ath",  zh:"滑雪运动员", en:"skier" },
  swim:   { grp:"ath",  zh:"游泳运动员", en:"swimmer" },
  sail:   { grp:"ath",  zh:"帆船运动员", en:"sailor" },
  tech:   { grp:"glam", zh:"科技公司创始人", en:"tech founder" },
  inv:    { grp:"glam", zh:"投资人", en:"investor", min:300 },
  model:  { grp:"glam", zh:"模特", en:"model", fam:1, min:300 },
  singer: { grp:"glam", zh:"歌手", en:"singer", fam:1, min:300 },
  actor:  { grp:"glam", zh:"演员", en:"actor", fam:1, min:300 },
  vlog:   { grp:"glam", zh:"网红", en:"influencer", fam:1 },
  chef:   { grp:"shop", zh:"餐厅老板", en:"restaurant owner", fix:1 },
  flower: { grp:"shop", zh:"花店老板", en:"florist", fix:1 },
  book:   { grp:"shop", zh:"书店老板", en:"bookshop owner", fix:1 },
  design: { grp:"shop", zh:"设计师", en:"designer" }
};
S.MEET = {
  agent: ["{n} 是你对手的经纪人。晚宴散场，电梯里只剩你们两个。{h}按住开门键：「按理说，我该劝你跟我签约。可我现在不想谈工作。」", "{n} is your opponent's agent. After the dinner it's just the two of you in the elevator. {He} holds the door open: \"I should be trying to sign you. Right now I don't feel like talking business.\""],
  coach: ["{n} 是教练，带的正是你下一轮的对手。赛前一晚，你们在酒店大堂碰上，{h}笑着合上笔记本：「这一页写的全是你，不能给你看。」", "{n} is a coach, and works with your next opponent. You run into each other in the hotel lobby the night before. {He} smiles and shuts the notebook: \"This page is all about you. You can't see it.\""],
  hitter: ["原来的陪练受了伤，临时顶上的是 {n}。{h}一个球都不让你。练完，{h}满头是汗地走到网前：「明天你还会找我的。」", "Your hitting partner is injured and {n} fills in. {He} doesn't give you a single ball. Afterwards {he} walks up to the net, drenched: \"You'll be calling me again tomorrow.\""],
  press: ["网球记者 {n} 写过你三篇，没有一篇是夸你的。发布会散了，{h}还坐在第一排：「我能问一个不写进稿子的问题吗？」", "Tennis reporter {n} has written about you three times, never kindly. The press conference is over and {he}'s still in the front row: \"Can I ask you something that won't go in the paper?\""],
  mic: ["{n} 在解说席上说你「太客气，赢不了大比赛」。第二天你赢了，特意绕到解说席前。{h}摘下耳机，看了你很久：「那句话，我收回。」", "On air {n} called you \"too polite to win the big ones.\" The next day you win, and make a point of walking past the booth. {He} takes off the headset and looks at you for a while: \"I take it back.\""],
  physio: ["{n} 在赛事理疗室工作，这是今年第五次给你缠脚踝了。{h}的手停了一下：「下次来，能不能不是因为受伤？」", "{n} works in the tournament physio room and is taping your ankle for the fifth time this year. {His} hands stop for a second: \"Next time, could you come for some other reason?\""],
  hockey: ["主办方安排你和冰球运动员 {n} 互换项目。你在冰上站都站不稳，{h}倒着滑，两只手牵着你：「看我，别看脚下。」", "The organizers have you swap sports with {n}, a hockey player. You can barely stand on the ice. {He} skates backwards, holding both your hands: \"Look at me, not at your feet.\""],
  bball: ["半夜酒店火警误响，所有人都站在楼下。住你隔壁的篮球运动员 {n} 把外套披到你肩上，自己冻得直跺脚，还说不冷。", "A false fire alarm empties the hotel at midnight. {n}, the basketball player from the next room, puts a jacket over your shoulders, stamps both feet against the cold, and insists {he}'s fine."],
  soccer: ["足球运动员 {n} 来看你比赛，坐在第一排。赛后{h}用网球颠了二十下，第二十一下轻轻踢到你手里：「该你了。」", "{n}, a soccer player, watches your match from the front row. Afterwards {he} juggles a tennis ball twenty times and taps the twenty-first into your hand: \"Your turn.\""],
  ski: ["在雪山上拍广告，滑雪运动员 {n} 回过头，问你敢不敢跟上。你摔了四次。每一次，{h}都停在下面等你。", "You're shooting an ad on a mountain. {n}, a skier, looks back and asks if you dare to follow. You fall four times. Every time, {he}'s waiting for you a little further down."],
  swim: ["康复中心的泳池里，只有你和游泳运动员 {n}。{h}游到你的泳道边，摘下泳镜：「你是在看钟，还是在看我？」", "It's just you and {n}, a swimmer, in the rehab pool. {He} glides over to your lane and takes off the goggles: \"Are you watching the clock, or me?\""],
  sail: ["休息日，帆船运动员 {n} 带你出海。风忽然大了，{h}把绳子塞到你手里：「抓紧。现在你是我的搭档。」", "On a day off, {n}, a sailor, takes you out to sea. The wind picks up, and {he} pushes a rope into your hands: \"Hold tight. You're my partner now.\""],
  tech: ["科技公司创始人 {n} 在你旁边的包厢里谈合作。一整场，{h}一眼都没看合同。赛后{h}来找你：「光顾着看你打球，合作没谈成。你要负责。」", "{n}, a tech founder, is closing a deal in the box next to yours, and doesn't look at the contract once all match. Afterwards {he} finds you: \"I was so busy watching you that I lost the deal. This is your fault.\""],
  inv: ["投资人 {n} 坐在晚宴主桌上，听了一晚上的奉承。轮到你，你说汤凉了。{h}笑出了声，把椅子往你这边挪了挪。", "{n}, an investor, has been listening to flattery all evening at the head table. Your turn comes, and you say the soup is cold. {He} laughs out loud and moves {his} chair closer to yours."],
  model: ["杂志封面让你和模特 {n} 一起拍。摄影师喊了七次「再近一点」。收工以后，{h}在你耳边说：「其实第二次就够近了。」", "You're sharing a magazine cover with {n}, a model. The photographer says \"closer\" seven times. When it's over {he} says in your ear: \"It was close enough the second time.\""],
  singer: ["歌手 {n} 来唱开幕式。彩排结束，{h}坐在空看台上看你练发球，忽然哼了一段你没听过的旋律：「刚写的。是你的节奏。」", "{n} is singing at the opening ceremony. After the soundcheck {he} sits in the empty stands watching you serve, and hums something you've never heard: \"I just wrote it. It's your rhythm.\""],
  actor: ["演员 {n} 要演一名网球运动员，剧组请你教{h}三天。最后一天，{h}的正手已经很标准了，{h}却说：「好像还没学会。」", "{n} is playing a tennis pro in a film, and you're hired to teach {him} for three days. By the last day {his} forehand is perfect. \"I don't think I've got it yet,\" {he} says."],
  vlog: ["网红 {n} 来拍你的一天，粉丝比你多十倍。晚上，{h}当着你的面把一段素材删了：「这段你笑得太好看，我不想给别人看。」", "{n}, an influencer with ten times your followers, films a day in your life. That night {he} deletes one clip in front of you: \"You were smiling in that one. I'd rather keep it to myself.\""],
  chef: ["比赛打到半夜，附近只剩一家小店还亮着灯。老板 {n} 正要关门，看见你的球包，又把门锁拧开了：「最后一位客人，我陪你坐一会儿。」", "Your match ends near midnight and one little place still has its lights on. The owner, {n}, is locking up, sees your racket bag, and turns the key back: \"Last guest of the night. I'll sit with you.\""],
  flower: ["你连着三天在赛场边的花店躲雨。第三天根本没下雨，你还是进去了。店主 {n} 头也没抬：「今天又忘带伞了？」", "Three days running you shelter from the rain in the flower shop by the courts. On the third day it isn't raining. {n}, the owner, doesn't even look up: \"Forgot your umbrella again?\""],
  book: ["书店老板 {n} 把门口的牌子翻到「打烊」，才发现你还坐在角落里。{h}没赶你走，只是调暗了灯，在你对面坐了下来。", "{n} flips the bookshop sign to Closed and only then notices you in the corner. {He} doesn't ask you to leave. {He} dims the lights and sits down across from you."],
  design: ["赞助商新请的设计师 {n} 来给你量尺寸。{h}绕着你走了两圈，把原来的图纸撕了：「这版配不上你，我重画。」", "Your sponsor's new designer, {n}, comes to take your measurements. {He} walks around you twice, then tears up the sketches: \"These don't do you justice. I'm starting again.\""]
};
S.MEET_TEN = [["训练场订重了，你和 {n} 分到同一块场地。说好打一盘，打到 6 比 6，天黑了。{h}收起球拍：「没打完。明天，同一时间。」", "The practice court is double-booked, and you share it with {n}, another pro. You agree on one set. At 6–6 it gets dark. {He} zips up the bag: \"Not finished. Tomorrow, same time.\""],
  ["输球那晚，你在酒店健身房跑步。旁边那台跑步机上是 {n}，也刚输。谁都不肯先停，一直跑到工作人员来关灯。", "The night you lose, you're running in the hotel gym. On the next treadmill is {n}, another pro, who also lost today. Neither of you will stop first. You run until someone comes to turn off the lights."],
  ["球员餐厅只剩一个空位，对面坐着 {n}，也是职业球员。{h}抬头看了你一眼：「你上周救的那个赛点，我看了三遍。」", "There's one free seat in the players' restaurant, across from {n}, another pro. {He} looks up at you: \"That match point you saved last week? I've watched it three times.\""],
  ["暴雨，比赛停了四个小时。职业球员 {n} 在休息室里洗牌，问你敢不敢玩：输的人，要老实回答一个问题。你输了，好像是故意的。", "Rain stops play for four hours. {n}, another pro, shuffles a deck in the lounge and asks if you dare: the loser has to answer one question honestly. You lose. It might have been on purpose."],
  ["抽签仪式上，你和职业球员 {n} 一起把手伸进奖杯里摸签。{h}的手指碰到了你的，谁也没有先拿出来。", "At the draw ceremony, you and {n}, another pro, reach into the trophy for the same chips. Your fingers touch. Neither of you pulls away first."],
  ["球迷日的表演赛，你给对面的 {n} 回了一个又高又慢的球。{h}没有扣杀，轻轻打回你面前：「想和你多打一会儿。」", "At a fan-day exhibition you float an easy lob to {n}, another pro. {He} doesn't smash it, just drops it back in front of you: \"I want to play with you a little longer.\""],
  ["航班晚点了六个小时，登机口只剩你和职业球员 {n}。{h}枕着你的球包睡着了，醒来第一句话是：「你怎么没走？」你说：「球包在你那儿。」", "The flight is six hours late, and only you and {n}, another pro, are left at the gate. {He} falls asleep on your racket bag. \"You're still here?\" {he} says when {he} wakes. \"You've got my bag,\" you say."]];
S.MEET_CH = [["冠军晚宴有个老规矩：两位冠军要跳第一支舞。{n} 走到你面前，伸出手：「我只练了十分钟。」音乐停了，{h}的手没有松开。", "There's an old tradition at the champions' dinner: the two champions open the dancing. {n} walks up and holds out a hand: \"I've had ten minutes of practice.\" The music stops. {He} doesn't let go."],
  ["冠军晚宴前一个小时，有人来教你和另一位冠军 {n} 跳舞。你踩了{h}三次。{h}在你耳边说：「你接发球的时候，脚步可没这么乱。」", "An hour before the champions' dinner, someone comes to teach you and the other champion, {n}, how to dance. You step on {his} feet three times. \"Your footwork is better when you're returning serve,\" {he} says in your ear."],
  ["大满贯冠军晚宴，{n} 坐在你旁边，小声问：「你的脚也在疼吗？」你点点头。整个晚上，你们谁也没站起来跳舞。", "At the Slam champions' dinner {n} is seated next to you. \"Do your feet hurt too?\" {he} whispers. You nod. Neither of you gets up to dance all night."],
  ["冠军合影拍了四十分钟。摄影师让你和 {n} 再靠近一点，{h}低声说：「你的奖杯挡在中间了。」你把奖杯放到了地上。", "The champions' photo takes forty minutes. The photographer wants you and {n} closer together. \"Your trophy's in the way,\" {he} murmurs. You put it down on the grass."],
  ["颁奖结束，人都走光了，你回中心球场找落下的手表。{n} 一个人坐在底线上，奖杯放在旁边：「明天这里就不是我们的了。陪我坐一会儿？」", "The ceremony is over and everyone has gone. You go back to center court for the watch you left behind. {n} is sitting alone on the baseline, trophy beside {him}: \"Tomorrow it won't be ours anymore. Sit with me a while?\""]];
S.SPARK_CH = ["你们跳舞的视频被转了几百万次。记者问起来，{s} 对着话筒说：「只是跳舞。」桌子底下，{h}握住了你的手。", "The video of your dance gets millions of views. Asked about it, {s} leans into the microphone: \"It was just a dance.\" Under the table, {he} takes your hand."];
S.STAY_DANCE = ["💍 你和 {s} 结婚了。第一支舞，跳的还是冠军晚宴那一支。这一次，谁也没踩谁的脚。", "💍 You and {s} get married. The first dance is the one from the champions' dinner. This time nobody steps on anybody's feet."];
S.MEET3 = ["{n} 四十出头，在老城区开餐厅。你在{h}店里吃了一个星期的晚饭，最后一天，{h}给你留了靠窗的位子。", "{n}, in {his} early forties, runs a restaurant in the old town. You have dinner there all week. On the last night {he} has kept you the table by the window."];
S.MEET_O = [["约{h}明天见", "Ask to see {him} tomorrow", "你和 {s} 约了第二天见。{h}迟到了二十分钟，你一点也没生气。", "You ask to see {s} the next day. {He}'s twenty minutes late, and you don't mind at all."],
  ["笑一笑，走开了", "Smile and walk away", "你走出去很远，又回头看了一眼。{n} 也还站在那里。", "You're a long way off when you look back. {n} is still standing there."]];
S.MEET_NO = ["现在只想专心打球", "I just want to focus on tennis", "🎾 你礼貌地道了别，转身回了训练场。你对经纪人说：「这几年，我只想打球，别的先不想。」", "🎾 You say a polite goodbye and head back to the practice court. \"For now it's just tennis,\" you tell your agent. \"Everything else can wait.\""];

S.LV = {
  rom: ["{s} 一有空就来看你比赛。没过多久，团队里最清楚航班时间的人变成了{h}。", "{s} comes to your matches whenever {he} can. Before long {he} knows the flight times better than anyone on your team."],
  low: ["你和 {s} 租了一间朝南的房子。每次出发，{h}都会在你的球包里塞一张小纸条。", "You and {s} rent a place that gets the morning sun. Every time you leave, {he} slips a little note into your racket bag."],
  free: ["平时再忙，到了大满贯，{s} 一定坐在包厢第二排。{h}说第一排太紧张。", "However busy the year gets, at the Slams {s} is always in the second row of your box. The front row, {he} says, is too stressful."],
  trom: ["你和 {s} 开始尽量报同一座城市的比赛。谁先输，谁就负责给另一个人占训练场。", "You and {s} start entering the same cities whenever you can. Whoever loses first books the other's practice courts."],
  tfree: ["你和 {s} 都有自己的比赛要打。你出局以后，常常把机票改签，留下来看完{h}的最后一场。", "You and {s} each have your own matches to win. When you're knocked out, you often change your flight and stay until {his} last one."],
  tmix: ["你和 {s} 报了混双。约好了规矩：场上不许说对不起，下场不许复盘。", "You and {s} sign up for mixed doubles, with two rules: no saying sorry on court, no post-mortems off it."]
};
S.LV2 = {
  rom: ["每次比赛，{s} 都会提前写好两张卡片，一张给赢了的你，一张给输了的你。后来你发现，两张写的一样。", "Before every match {s} writes two cards, one for if you win, one for if you lose. One day you notice they say the same thing."],
  low: ["你和 {s} 从不在公开场合一起出现。只有你自己知道，看台最高那一排，戴帽子的那个是谁。", "You and {s} never appear in public together. Only you know who's in the top row, under the cap."],
  free: ["你和 {s} 约好，每个月不管多忙，都要一起吃一顿晚饭。有一次是在机场，吃的是三明治。", "You and {s} have a deal: one dinner together a month, however busy it gets. Once it's a sandwich at an airport."],
  trom: ["你和 {s} 开始一起热身。{h}总是多带一条毛巾，说是拿错了。", "You and {s} start warming up together. {He} always brings one towel too many. By mistake, {he} says."],
  tfree: ["你和 {s} 约好，比赛周各住各的。每天睡前，你们会互相发一段自己今天打得最烂的球。", "You and {s} agree to keep separate rooms during tournaments. Every night you send each other a video of your worst shot of the day."],
  tmix: ["你和 {s} 第一次搭档混双，紧张得抢了同一个球，球拍撞在一起。{h}笑得蹲在了地上。", "Your first mixed doubles match with {s}. You both go for the same ball and crash rackets. {He} laughs so hard {he} has to sit down."]
};
S.DAY = {
  win: ["你在外地比赛，{s} 每天早上发来一张窗外的照片，什么也不写。你知道那是早安。", "While you're away, {s} sends a photo from the window every morning, with no message. You know it means good morning."],
  mail: ["纪念日你没赶回去，用酒店信纸写了三页寄给 {s}。{h}说字太难认了，可那封信一直放在{h}的床头。", "You can't make it back for your anniversary, so you fill three pages of hotel paper and mail them to {s}. {He} says your handwriting is terrible. The letter stays on {his} nightstand."],
  lamp: ["你输了球，凌晨才到家。客厅留着一盏灯，{s} 在沙发上睡着了。", "You lose and get home in the small hours. There's a light on in the living room, and {s} is asleep on the sofa."],
  home: ["休赛期，你带 {s} 回了老家。妈妈把你小时候的比赛录像全翻了出来，你想关掉，{h}不让。", "In the off-season you take {s} to your hometown. Mom digs out every video of your childhood matches. You try to turn it off. {He} won't let you."],
  news: ["你和 {s} 一起买咖啡的照片上了新闻。发布会上有人问起，你笑了笑：「咖啡不错。」", "A photo of you and {s} buying coffee makes the news. Asked about it at a press conference, you smile: \"The coffee was good.\""],
  fans: ["有人跑过来，把手机递给你：「能帮我和 {s} 拍一张吗？」你认认真真拍了五张。", "Someone runs up and hands you a phone: \"Could you take one of me with {s}?\" You take five, and you take them seriously."],
  title: ["颁奖的时候，你谢了教练，谢了球童，最后朝包厢看了一眼。{s} 冲你点了点头。", "At the trophy ceremony you thank your coach and the ball kids, then glance up at the box. {s} nods back."]
};
S.PET = [["你和 {s} 领养了一只短腿小狗，取名「{a}」。它最大的爱好是把网球藏到沙发底下。", "You and {s} adopt a short-legged little dog and name it {a}. Its favorite hobby is hiding tennis balls under the sofa."],
  ["你和 {s} 领养了一只橘猫，取名「{a}」。每次你收拾行李，它都要先躺进箱子里。", "You and {s} adopt an orange cat and name it {a}. Every time you pack, it gets into the suitcase first."],
  ["你和 {s} 买了一盆龟背竹。邻居帮忙浇水，它长得比谁都好。", "You and {s} buy a monstera. The neighbor waters it, and it's doing better than anyone."],
  ["你和 {s} 领养了一只鹦鹉，取名「{a}」。它看了一周比赛，学会了一句话：「出界！」", "You and {s} adopt a parrot and name it {a}. After a week of watching matches it has learned one word: \"Out!\""]];
S.PET_NM = [[["短短", "Stubby"], ["年糕", "Dumpling"], ["土豆", "Potato"]], [["橘子", "Marmalade"], ["南瓜", "Pumpkin"], ["蛋黄", "Yolk"]], [["", ""]], [["鹰眼", "Hawkeye"], ["话痨", "Chatty"], ["小喇叭", "Trumpet"]]];
S.SPARK = {
  ten: [["练球的时候，{s} 隔着网问：「你是不是在让我？」你说没有。{h}走到网前：「那你脸红什么？」", "In practice {s} calls across the net: \"Are you letting me win?\" You say no. {He} walks up to the net: \"Then why are you blushing?\""],
    ["你和 {s} 的比赛撞在同一个时间。每次换边，你都会看一眼场边的大屏，看的不是自己的比分。", "Your match and {s}'s are on at the same time. At every changeover you glance up at the big screen, and it isn't your own score you're checking."],
    ["你赢下赛点，看台上的 {s} 比你先跳起来，被镜头拍了个正着。当晚，你们两个的名字一起上了热搜。", "You win match point, and {s} is on {his} feet in the stands before you've moved. The camera catches it. By night your two names are trending together."]],
  team: [["你们约好在别人面前装作不熟。那天 {s} 和你握手，握了五秒。旁边的人全看出来了。", "You agree to act like strangers around other people. That day {s} shakes your hand for five seconds. Everyone nearby can tell."],
    ["赛前一晚，{s} 从门缝底下塞进来一张纸，写着对手的三个弱点。最后一行是：「别谢我，早点睡。」", "The night before a match {s} slides a sheet of paper under your door: your opponent's three weaknesses. The last line reads: \"Don't thank me. Go to sleep.\""],
    ["转场的大巴上，{s} 隔着三排座位给你发消息。你们都憋着笑，谁也没回头。", "On the bus to the next event {s} texts you from three rows away. You're both trying not to laugh, and neither of you turns around."]],
  ath: [["记者问 {s}，手腕上为什么缠着一圈网球手胶。{h}看了一眼镜头：「借来的运气。」", "A reporter asks {s} why there's tennis grip tape around {his} wrist. {He} looks at the camera: \"Borrowed luck.\""],
    ["{s} 教你{h}那一项的基本动作。你学得很慢，{h}教得更慢。", "{s} teaches you the basics of {his} sport. You're slow to learn. {He}'s even slower to teach."],
    ["你和 {s} 在同一天各自赢了比赛。隔着半个地球打视频，谁也听不清对方说了什么，可谁也没挂。", "You and {s} both win on the same day. On a video call from opposite sides of the world, neither of you can hear a word, and neither of you hangs up."]],
  glam: [["你和 {s} 戴着帽子走了三条街，没人认出来。第四条街，有人喊了{h}的名字。你们牵着手就跑。", "You and {s} walk three blocks in caps and nobody notices. On the fourth, someone shouts {his} name. You grab hands and run."],
    ["{s} 的航班取消了。{h}开了六个小时的车，赶在你的赛点之前坐进了包厢。", "{s}'s flight is canceled. {He} drives six hours and slips into your box just before match point."],
    ["有人拍到 {s} 在看台上紧张得咬指甲。第二天，那张照片到处都是，{h}把它设成了头像。", "Someone photographs {s} in the stands, biting {his} nails. By morning the picture is everywhere. {He} makes it {his} profile photo."]],
  shop: [["{s} 在店门口贴了一张纸：「今天有比赛，提前关门。」熟客都知道，是谁的比赛。", "{s} tapes a note to the shop door: \"Match today, closing early.\" The regulars all know whose match."],
    ["你送给 {s} 一支旧球拍。第二天路过，它挂在店里最显眼的地方，价签上写着：「不卖。」", "You give {s} one of your old rackets. The next day it's hanging in the best spot in the shop with a price tag that says: \"Not for sale.\""],
    ["你赢下一场硬仗，第一个电话打给了 {s}。电话那头很吵，店里的人正在一起鼓掌。", "You win a hard one, and your first call is to {s}. It's loud on the other end. The whole shop is applauding."]]
};
S.TWIST = {
  ten: [["{s} 夺冠那天，你第一轮就输了。你在机场给{h}发了祝贺，{h}只回了一句：「你在哪？别走。」两个小时后，{h}还穿着比赛服，出现在登机口。", "The day {s} wins a title, you lose in the first round. You text congratulations from the airport. The reply: \"Where are you? Don't leave.\" Two hours later {he}'s at the gate, still in match clothes."],
    ["有报道说，{s} 状态下滑是因为你。你们吵了一架，三个星期没说话。后来{h}在采访里说：「输球是我的事。喜欢谁，也是我的事。」", "An article blames you for {s}'s slump. You fight, and don't speak for three weeks. Then {he} says in an interview: \"Losing is my business. So is who I love.\""],
    ["{s} 受了伤，赛季提前结束，却瞒着你，直到你打完那一站才说。那天夜里，你把奖牌放在了{h}的病房窗台上。", "{s} is injured and out for the season, and hides it until your event is over. That night you leave your medal on the windowsill of {his} hospital room."]],
  team: [["你和 {s} 的事传开了，有人说{h}不该和球员走得这么近。{h}当天就辞了职，晚上给你打电话：「现在，我可以光明正大地来看你了。」", "Word gets out about you and {s}. People say {he} shouldn't be this close to a player. {He} quits that same day and calls you at night: \"Now I can come and watch you in the open.\""],
    ["你的对手开出三倍的价钱请 {s} 过去。{h}把合同放在你面前。你说：「签吧，我照样赢你们。」{h}看了你很久，把合同折成了纸飞机。", "A rival camp offers {s} three times the money. {He} puts the contract in front of you. \"Sign it,\" you say. \"I'll beat you anyway.\" {He} looks at you for a long time, then folds it into a paper plane."]],
  ath: [["{s} 在比赛里受了重伤。你坐了十一个小时的飞机赶过去。{h}醒来，看见趴在床边的你，第一句话是：「谁让你来的？」手却没有松开。", "{s} is badly hurt in competition. You fly eleven hours to get there. {He} wakes up, sees you asleep beside the bed, and says: \"Who told you to come?\" But {he} doesn't let go of your hand."],
    ["{s} 要换到另一个国家训练。消息公布前一分钟，{h}打给你：「我想让你第一个知道。」你听见{h}在哭，就一直没挂电话。", "{s} is moving to train in another country. A minute before it's announced {he} calls: \"I wanted you to know first.\" You can hear {him} crying, so you stay on the line."]],
  glam: [["有人拍到 {s} 和别人深夜走出餐厅，照片传遍了。你打完比赛才开手机，看见{h}发来的十七条消息。最后一条是：「那是我{b}。我在你酒店楼下。」", "{s} is photographed leaving a restaurant late at night with someone else, and it's everywhere. You turn on your phone after your match: seventeen messages. The last one says: \"That's my {b}. I'm downstairs at your hotel.\""],
    ["{s} 在颁奖礼上说，要感谢「一个总在倒时差的人」。所有人都在猜是谁。只有你关掉电视，一个人笑了很久。", "Accepting an award, {s} thanks \"someone who is always jet-lagged.\" Everyone tries to guess who. You turn off the TV and sit there smiling for a long time."]],
  shop: [["房东要收回 {s} 的店。你想帮忙付钱，{h}生气了：「我不要你救我。」三天后，{h}坐在看台最后一排。你赢了以后，绕了整整一圈去找{h}。", "The landlord wants {s}'s shop back. You offer to pay, and {he}'s furious: \"I don't need you to save me.\" Three days later {he}'s in the very last row. You win, and walk all the way around the stadium to find {him}."],
    ["{s} 的前任回来了，每天都去店里。你没问，{h}也没说。直到有天晚上，{h}把一把钥匙放在你手心：「锁换了。只有两把。」", "{s}'s ex is back, and stops by the shop every day. You don't ask, and {he} doesn't say. Then one night {he} puts a key in your palm: \"New lock. There are only two of these.\""]]
};
S.MEET_YES = [S.MEET_O[0].slice(2),
  ["第二天，你和 {s} 从傍晚聊到餐厅关门。走出去才发现，谁都没有吃饱。", "The next day you and {s} talk from sunset until the restaurant closes. Only outside do you realize neither of you really ate."],
  ["第二天你提前半小时到，{s} 已经在那里了。{h}说自己只是路过，手里却拿着两杯咖啡。", "You get there half an hour early and {s} is already waiting. {He} was just passing by, {he} says, holding two coffees."],
  ["第二天下起了雨，你和 {s} 只带了一把伞。走到路口该分开了，{h}说：「雨还没停，再绕一圈吧。」", "It rains the next day, and you and {s} have one umbrella between you. At the corner where you should say goodbye, {he} says: \"It's still raining. Once more around the block.\""],
  ["第二天，{s} 带你去看这座城市的夜景。你后来只记得，风很大，{h}把外套披在了你身上。", "The next evening {s} takes you to see the city lights. All you remember afterwards is the wind, and {him} putting {his} jacket around your shoulders."]];
S.ASK = {
  ten: { t: ["你和 {s} 大半年都住在同一家酒店，可不是你在准备比赛，就是{h}刚输了球。这天晚上，{h}坐在你房间的地毯上：「我们天天见面，有多久没好好说过话了？」", "Most of the year you and {s} stay at the same hotels, but either you're getting ready for a match or {he} has just lost one. Tonight {he}'s sitting on the carpet in your room: \"We see each other every day. When did we last really talk?\""],
    o: [["「今晚，不聊网球。」", "\"Tonight, no tennis talk.\"", "💞 你和 {s} 把两部手机都锁进了酒店保险箱，聊到天亮。第二天早上，谁也想不起密码。", "💞 You and {s} lock both phones in the hotel safe and talk until sunrise. In the morning neither of you can remember the code."],
        ["「我们都先好好打球吧。」", "\"Let's both just play for a while.\"", "🍂 你和 {s} 和平分手了。之后在球员通道碰到，{h}还是会伸出手，和你击一下掌。", "🍂 You and {s} part on good terms. When you pass in the tunnel, {he} still holds out a hand for a high five."]] },
  team: { t: ["{s} 拿到一份很好的工作，要跟另一位球员满世界跑，一年有四十个星期见不到你。{h}站在门口，没有马上走：「你开口，我就留下。」", "{s} gets a great offer: traveling the world with another player, forty weeks a year away from you. {He} stops in the doorway: \"Say the word and I'll stay.\""],
    o: [["「留下来。」", "\"Stay.\"", "💞 {s} 当着你的面把电话打了，推掉了那份工作。挂断以后{h}说：「这句话，我等了一年。」", "💞 {s} makes the call right in front of you and turns the job down. \"I've waited a year to hear that,\" {he} says."],
        ["「去吧，这个机会太好了。」", "\"Go. It's too good to miss.\"", "🍂 你和 {s} 和平分手了。{h}走到门口又回过头：「以后在球场碰到，别装作不认识我。」", "🍂 You and {s} part on good terms. At the door {he} turns around: \"When we meet at the courts, don't pretend you don't know me.\""]] },
  ath: { t: ["你和 {s} 已经四个月没见了。视频里，{h}忽然说：「我们是在谈恋爱，还是在等对方退役？」", "You and {s} haven't seen each other in four months. On a call {he} suddenly says: \"Are we together, or are we just waiting for each other to retire?\""],
    o: [["「我现在就订机票。」", "\"I'm booking a flight right now.\"", "💞 十九个小时以后，你站在{h}家门口。{s} 打开门，半天没说出话来，然后把你的行李箱拽了进去。", "💞 Nineteen hours later you're on {his} doorstep. {s} opens the door, can't say a word, and then pulls your suitcase inside."],
        ["「也许，我们都更爱比赛。」", "\"Maybe we both love the game more.\"", "🍂 {s} 沉默了一会儿，笑了：「这倒是真的。」你们和平分手了。以后每逢大赛，你都会收到一句「加油」。", "🍂 {s} is quiet for a while, then laughs: \"That's true.\" You part on good terms. Before every big event you still get a message: \"Go get them.\""]] },
  glam: { t: ["你和 {s} 又被堵在了酒店后门。上了车，{h}摘下墨镜：「要么全都公开，要么就到这里。我不想再躲了。」", "You and {s} are cornered at the back door of a hotel again. In the car {he} takes off {his} sunglasses: \"Either we go public or we stop here. I'm done hiding.\""],
    o: [["「那就公开。」", "\"Then let's go public.\"", "💞 第二天，你牵着 {s} 的手走进球场。快门响了一路，谁也没松手。", "💞 The next day you walk into the stadium holding {s}'s hand. The cameras click all the way, and neither of you lets go."],
        ["「我只想安安静静打球。」", "\"I just want to play in peace.\"", "🍂 你和 {s} 和平分手了。{h}在你脸颊上轻轻亲了一下：「你打球的样子，我还是最喜欢。」", "🍂 You and {s} part on good terms. {He} kisses you lightly on the cheek: \"I'll always love watching you play.\""]] },
  shop: { t: ["你又要走三个月。{s} 把店里的灯一盏一盏关掉，背对着你说：「每次你还没走，我就开始舍不得了。」", "You're leaving for three months again. {s} turns off the shop lights one by one and says, back to you: \"I start missing you before you've even left.\""],
    o: [["「这次，你跟我一起走。」", "\"This time, come with me.\"", "💞 {s} 在店门口挂了块牌子：「店主去看比赛了，归期不定。」", "💞 {s} hangs a sign on the shop door: \"Gone to watch tennis. Back whenever.\""],
        ["「别再等我了。」", "\"Don't wait for me anymore.\"", "🍂 你和 {s} 和平分手了。后来每逢你比赛，那家店还是会提前关门。", "🍂 You and {s} part on good terms. Whenever you have a match, that shop still closes early."]] }
};
S.ASK2 = {
  ch: { t: ["你和 {s} 又被请回冠军晚宴。舞池边上，{h}没有看你：「跳完这支，我们还继续吗？」", "You and {s} are invited back to the champions' dinner. At the edge of the dance floor {he} doesn't look at you: \"After this one, do we keep going?\""],
    o: [["「那就别让音乐停。」", "\"Then don't let the music stop.\"", "💞 乐队收工了，你和 {s} 还在跳。最后一盏灯关掉的时候，谁也没有提醒你们。", "💞 The band packs up and you and {s} are still dancing. When the last light goes out, nobody has the heart to tell you."],
        ["「跳完这支，就停在最好的地方。」", "\"One last dance. Let's stop while it's beautiful.\"", "🍂 跳完那支舞，你和 {s} 和平分手了。{h}在你脸颊上轻轻亲了一下：「这次你没踩我的脚。」", "🍂 After that dance you and {s} part on good terms. {He} kisses you lightly on the cheek: \"You didn't step on my feet this time.\""]] },
  ten2: { t: ["你和 {s} 同一天输了球，在机场碰上了。两张机票，各回各的家。{h}把自己那张放在你手里：「你来决定。」", "You and {s} lose on the same day and meet at the airport with two tickets, each to your own home. {He} puts {his} in your hand: \"You decide.\""],
    o: [["把两张票都撕了", "Tear up both tickets", "💞 你和 {s} 在机场坐到天亮，重新买了两张挨着的票。去哪里，是{h}闭着眼睛指的。", "💞 You and {s} sit in the airport until sunrise, then buy two seats side by side. {He} picks the destination with {his} eyes closed."],
        ["把票还给{h}", "Hand the ticket back", "🍂 你和 {s} 和平分手了。广播催了三遍，{h}才松开你的手：「下次赢了，记得告诉我。」", "🍂 You and {s} part on good terms. It takes three boarding calls before {he} lets go of your hand: \"Next time you win, tell me.\""]] },
  any: { t: ["夜里睡不着，{s} 忽然问你：「不打球以后，你想住在哪里？」你们同时说出了一个地方，不是同一个。", "Neither of you can sleep. \"When you stop playing,\" {s} asks, \"where do you want to live?\" You both answer at once. It isn't the same place."],
    o: [["「那就去你说的那个。」", "\"Then let's go to yours.\"", "💞 {s} 笑了：「我刚想说，去你那个。」你们抛了硬币，硬币滚到床底下，谁也没去找。", "💞 {s} laughs: \"I was about to say yours.\" You toss a coin. It rolls under the bed, and nobody goes looking."],
        ["「也许，我们想要的不一样。」", "\"Maybe we want different things.\"", "🍂 你和 {s} 和平分手了。后来{h}真的搬去了那个地方，每年给你寄一张明信片。", "🍂 You and {s} part on good terms. {He} really does move to that place, and sends you a postcard every year."]] }
};
S.STAY = {
  rom: ["💍 你和 {s} 结婚了。婚礼请了四十个人，哭得最凶的是你的教练。", "💍 You and {s} get married. Forty guests, and nobody cries harder than your coach."],
  low: ["💍 你和 {s} 登记结婚了。没有发公告，过了两个月，记者才注意到你手上的戒指。", "💍 You and {s} quietly get married. It takes reporters two months to notice the ring."],
  free: ["💍 你和 {s} 结婚了，挑的是两个人日程表上唯一都空着的星期二。", "💍 You and {s} get married on a Tuesday, the only day that was free on both your calendars."],
  late: ["🌿 你和 {s} 决定以后一起过。{h}说：「婚礼就算了，把这周的比赛打完，回来吃饭。」", "🌿 You and {s} decide to spend the rest of the road together. \"Skip the wedding,\" {he} says. \"Finish your week and come home for dinner.\""]
};
S.STAY_CH = ["💍 你和 {s} 结婚了，两个大满贯冠军。婚礼没有请媒体，后院的球场上，客人们打了一下午双打，你们俩负责捡球。", "💍 You and {s} get married: two Slam champions. No press. The guests play doubles in the backyard all afternoon, and the two of you pick up the balls."];
S.LOUD = [["📸 你和 {s} 开了一个合照账号，发的多半是输球以后吃的甜品，粉丝涨得比你们俩的排名还快。", "📸 You and {s} start a joint account. It's mostly the desserts you eat after losing, and it climbs faster than either of your rankings."],
  ["🗓 你和 {s} 几乎每个星期都在同一个赛场，合照却越来越少。一个赢球的那天，另一个常常刚输，谁也不知道该先恭喜还是先安慰。那个账号，两个月没更新了。", "🗓 You and {s} are at the same tournament almost every week, but the photos have dried up. When one of you wins, the other has often just lost, and neither knows whether to celebrate or console. The joint account hasn't posted in two months."],
  ["🍂 你和 {s} 宣布分开。声明只有两行，是两个人一起改出来的。", "🍂 You and {s} announce you've split up. The statement is two lines long, and you wrote it together."],
  ["🎟 你在看台第三排看见了 {s}。{h}说是路过，可这座城市这周只有你的比赛。你们又在一起了。", "🎟 You spot {s} in the third row. Just passing through, {he} says, though there's nothing in this city this week except your match. You're back together."],
  ["🍂 你和 {s} 又分开了，这次谁也没发声明。后来在球员餐厅碰到，你们还是会端着盘子坐到一起。", "🍂 You and {s} split up again, and this time nobody posts anything. When you run into each other in the players' restaurant, you still share a table."]];
S.PAIR = [["✈️ 你周五输了球，周六凌晨落地，周日坐在看台上看完了 {s} 的决赛。{h}赛后说，一眼就认出了你的帽子。", "✈️ You lose on Friday, land before dawn on Saturday, and on Sunday you're in the stands for {s}'s final. {He} spotted your cap right away, {he} says."],
  ["🎾 休赛期你和 {s} 对打了一盘。比分两个人说法不一样，至今没有定论。", "🎾 In the off-season you and {s} play a set. You remember different scores, and it's still not settled."],
  ["☕ 你和 {s} 连着三站住在同一家酒店。最大的分歧是早上谁先用训练场。", "☕ You and {s} stay at the same hotel three tournaments in a row. The biggest argument is over who gets the early practice slot."],
  ["🎾 你和 {s} 在相邻的两块球场上同时比赛。你刚握完手，就听见隔壁响起欢呼声，你笑得比自己赢了还开心。", "🎾 You and {s} are playing on neighboring courts. You've just shaken hands when a roar goes up next door, and it makes you smile more than your own win did."]];
S.PAIR_WIN = ["🏆🏆 同一个周末，你在这边夺冠，{s} 在另一座城市也捧起了奖杯。你们互相发了一张奖杯的照片，配的字一模一样：「我的比较大。」", "🏆🏆 The same weekend you win your title, {s} lifts a trophy in another city. You send each other a photo with the exact same caption: \"Mine's bigger.\""];
S.PAIR_NET = ["🤝 混合团体赛，你和 {s} 隔着网站在了两边。开赛前{h}说：「今天别跟我说话。」赛后第一个跑过来的也是{h}。", "🤝 At the mixed team event you and {s} stand on opposite sides of the net. \"Don't talk to me today,\" {he} says beforehand. Afterwards {he}'s the first one over."];
S.SLAM = { rom: ["🎾 大满贯夺冠那一刻，你先抱了教练，再抱 {s}。{h}说：「这个顺序，我记住了。」", "🎾 When you win the Slam you hug your coach first, then {s}. {He} says {he} has noted the order."], low: ["🎾 大满贯夺冠，{s} 没有出现在任何一张照片里。{h}在球员通道口等你，手里拎着你的外套。", "🎾 You win the Slam, and {s} isn't in a single photo. {He}'s waiting at the end of the tunnel, holding your jacket."], free: ["🎾 大满贯夺冠，{s} 发来的消息只有三个字：「看见了。」过了一分钟又补了一条：「哭了。」", "🎾 You win the Slam. The message from {s} just says \"Saw it.\" A minute later comes another: \"Cried.\""] };
S.HURT = ["🩹 伤停的第二个星期，{s} 把你手机里的比赛直播都退出了，说：「先看电影。」", "🩹 Two weeks into your injury {s} closes every live match on your phone. \"Movies first,\" {he} says."];
S.KID = [["👶 {s} 生了，是个{k}。你从机场直接赶到医院，护士问你是哪位的家属，你说：「我是爸爸。」说完自己先愣了一下。", "👶 {s} gives birth to a baby {k}. You go straight from the airport to the hospital. The nurse asks who you are. \"I'm the dad,\" you say, and it takes you a second to hear it yourself."],
  ["👶 这一次夺冠，孩子坐在包厢里。镜头扫过去的时候，{k2}睡得正香。", "👶 This time your child is in the box when you win. When the camera finds the little one, {k2} is fast asleep."],
  ["👶 你告诉孩子以后不用出去比赛了。{k2}想了想，问：「那明天早上谁送我？」你说：「我。」", "👶 You tell your child you won't be going away to play anymore. {K2} thinks about it: \"So who's taking me tomorrow morning?\" \"Me,\" you say."]];
S.BYE = ["🎬 退役那天，{s} 帮你把最后一个球包拎上车，说：「轻了不少。」", "🎬 The day you retire, {s} carries your last racket bag to the car. \"Lighter than it used to be,\" {he} says."];

S.FR = {
  job: [["摄影师", "a photographer"], ["建筑师", "an architect"], ["乐队鼓手", "a drummer in a band"], ["兽医", "a vet"], ["书店老板", "the owner of a small bookshop"], ["中学老师", "a schoolteacher"]],
  meet: { p: ["🌿 你和 {n} 常在同一站比赛，练球也总约在一起。有一天{h}没来，你练到一半就收了拍。", "🌿 You and {n} keep turning up at the same events and always practice together. One day {he} doesn't show, and you pack up halfway through."],
    o: ["🌿 你认识了 {n}，{h}是{j}，不懂网球。那天聊到很晚，{h}说末班车已经走了。后来你才知道，其实还有一班。", "🌿 You meet {n}, {j} who knows nothing about tennis. You talk until late, and {he} says the last train has gone. Later you find out there was one more."] },
  p: [["🌿 {s} 帮你占了一块训练场，旁边放着你常喝的那种水。你不记得告诉过{h}。", "🌿 {s} saves you a practice court. Beside the bench is the drink you always have. You don't remember telling {him}."],
    ["🌿 比赛因雨推迟，你和 {s} 在休息室下了一下午棋。雨早就停了，谁也没提。", "🌿 Rain delay. You and {s} play chess in the lounge all afternoon. The rain stopped a while ago. Neither of you mentions it."],
    ["🌿 {s} 今天输了球。你陪{h}坐在空球场边，看着灯一排一排关掉。", "🌿 {s} lost today. You sit with {him} beside the empty court and watch the lights go out, row by row."],
    ["🌿 转场的航班上，{s} 靠着你的肩膀睡着了。落地以后，你的胳膊麻了半个小时。", "🌿 On the flight to the next stop {s} falls asleep on your shoulder. Your arm is numb for half an hour after landing."]],
  o: [["🌿 {s} 第一次来现场看你比赛。散场后你问{h}比分，{h}说没注意。", "🌿 {s} comes to watch you play for the first time. Afterwards you ask {him} about the score. {He} says {he} wasn't paying attention to it."],
    ["🌿 {s} 寄来一张明信片，背面只有一句：「累了就回来。」你把它夹在护照里。", "🌿 {s} sends a postcard with one line on the back: \"Come back when you're tired.\" You keep it in your passport."],
    ["🌿 你半夜给 {s} 发了条消息，又撤回了。{h}马上回过来：「我看见了。」", "🌿 In the middle of the night you text {s}, then delete it. The answer is instant: \"I saw that.\""]],
  all: [["🌿 你生日那天，{s} 坐了六个小时的火车过来，待了半天又赶回去。外套忘在你这儿，{h}一直没来拿。", "🌿 On your birthday {s} takes a six-hour train to see you and heads back the same day. {He} leaves a jacket behind and never comes to get it."],
    ["🌿 你和 {s} 几个月没见了。见了面，都说对方没变，又都多看了一眼。", "🌿 You haven't seen {s} in months. You each say the other hasn't changed, then look a second time."],
    ["🌿 休赛期，你和 {s} 开车去看海。照片洗出来，没有一张拍的是海。", "🌿 In the off-season you and {s} drive out to see the sea. When the photos are developed, not one of them is of the sea."]],
  vs: ["🌿 你和 {s} 在赛场上碰了面，谁也没客气。握手的时候{h}在你耳边说了句什么，记者问了三次，你都说没听清。", "🌿 You and {s} meet on court and neither goes easy. At the net {he} says something in your ear. Reporters ask three times. You tell them you didn't catch it."],
  slam: ["🎤 大满贯颁奖，致辞的最后你说：「还要谢谢 {s}，{h}知道为什么。」", "🎤 At the Slam ceremony you finish your speech with: \"And thank you, {s}. {He} knows why.\""],
  win: ["🎤 夺冠以后，你在致辞里提了 {s} 的名字。没过一会儿，手机亮了：「听见了。」", "🎤 You mention {s} by name in your winner's speech. A moment later your phone lights up: \"I heard.\""],
  hurt: ["🌿 伤停的日子里，{s} 常来坐一会儿。有时候一句话也没说，走的时候天都黑了。", "🌿 While you're out injured {s} often comes to sit with you for a bit. Sometimes neither of you says a word, and it's dark by the time {he} leaves."],
  out: ["🌿 {s} 退役了。最后一场打完，你在通道口等{h}。你们走了很远的路，才想起来可以叫车。", "🌿 {s} retires. You wait for {him} in the tunnel after the last match. You've walked a long way before either of you remembers there are taxis."],
  q: [{ t: ["赛季最后一晚，你和 {s} 在天台上坐到很晚，风有点凉。{h}忽然问：「等你不打球了，想住在哪儿？」", "The last night of the season. You and {s} are up on the roof, late, and it's getting cold. Out of nowhere {he} asks: \"When you stop playing, where do you want to live?\""],
      o: [["「离你近一点就行。」", "\"Somewhere near you.\"", "🌿 {s} 没接话，只是把围巾往你这边分了一半。", "🌿 {s} doesn't answer. {He} just moves half of {his} scarf over to your side."],
          ["「还没想过。你呢？」", "\"Haven't thought about it. You?\"", "🌿 {s} 想了想，说了一个地名。那是你长大的地方。", "🌿 {s} thinks for a moment and names a town. It's the one you grew up in."]] },
    { t: ["朋友聚会上，有人半开玩笑地问，你和 {s} 到底是什么关系。{s} 转过头看着你：「你说呢？」", "At a party someone asks, half joking, what you and {s} are to each other, exactly. {s} turns to look at you: \"Well? What do you say?\""],
      o: [["「挚友。」", "\"Best friends.\"", "🌿 {s} 点点头：「嗯，挚友。」回去的路上谁也没说话，路灯下，两个影子挨得很近。", "🌿 {s} nods. \"Right. Best friends.\" Neither of you talks on the way back. Under the streetlights your two shadows are very close together."],
          ["「你猜。」", "\"Guess.\"", "🌿 那个人没猜出来。{s} 低着头笑了很久，耳朵有点红。", "🌿 They can't guess. {s} looks down and smiles for a long time, ears a little red."]] }],
  bye: ["🌿 告别的时候，你谢了很多人，唯独没提 {s}。{h}在看台上笑了，这是你们说好的。", "🌿 You thank a lot of people in your farewell and leave out only {s}. Up in the stands {he}'s smiling. The two of you had agreed on it."],
  end: ["{s} 和你住在同一条街上。别人问起来，你们都说是挚友。", "{s} lives on the same street as you. When people ask, you both say you're best friends."]
};

S.BOND = {
  rival: {
    m: ["你和 {n} 交手过 {t} 次，握手都只碰一下指尖。媒体说，你们是巡回赛里关系最差的两个人。", "You and {n} have played {t} times, and every handshake is just a brush of the fingertips. The press say no two players on tour like each other less."],
    d: [["locker", "更衣室里二十多个人，你们隔着三个柜子，一句话也没说。回到酒店，{h}发来消息：「你今天反手不错。」", "Twenty-odd people in the locker room. You and {s} are three lockers apart and don't say a word. Back at the hotel a message arrives: \"Nice backhand today.\""],
      ["same", "签表出来，你和 {s} 分在同一个四分之一区。{h}只说了一句：「那这周不找你了。」", "The draw puts you and {s} in the same quarter. All {he} says is: \"Then I won't come and find you this week.\""],
      ["stay", "{s} 周二就输了，机票却改到了周日。记者问{h}怎么还没走，{h}说这里的咖啡好喝。", "{s} is out by Tuesday but moves {his} flight to Sunday. Asked why {he}'s still here, {he} says the coffee is good."],
      ["hurt", "{s} 伤停了四个月。你每次赢球握完手，都会习惯性地往球员通道看一眼。", "{s} has been out injured for four months. After every win you shake hands and, out of habit, glance toward the tunnel."],
      ["final", "决赛你和 {s} 打到了最后一盘。网前握手，{h}在你耳边说了一句话。记者追问了一个星期，你们谁都没说。", "The final with {s} goes to the last set. At the net {he} says something in your ear. Reporters ask about it for a week. Neither of you tells."]],
    q: [{ t: ["记者问你：「听说你和 {n} 关系很差？」", "A reporter asks: \"Is it true you and {n} don't get along?\""], o: [
        ["「是，我们不熟。」", "\"True. We're not close.\"", "当晚有人敲门。{s} 拎着两份外卖站在门口：「不熟的人，一起吃饭吗？」", "That night there's a knock at your door. {s} is holding takeout for two: \"Do people who aren't close have dinner together?\""],
        ["「{h}是我最想赢的人。」", "\"{He}'s the one I most want to beat.\"", "第二天，{s} 把这句话截了图，设成了手机壁纸。", "The next day {s} takes a screenshot of the quote and makes it {his} phone wallpaper."],
        ["「下一个问题。」", "\"Next question.\"", "{s} 在电视前笑了很久，发来两个字：「狡猾。」", "{s} laughs at the TV for a long time, then sends you one word: \"Sneaky.\""]] },
      { t: ["赛季最后一晚，{s} 问你：「等我们都不打了，还要装不熟吗？」", "On the last night of the season {s} asks: \"When we've both stopped playing, do we still have to pretend?\""], o: [
        ["「从明天起就不装了。」", "\"Let's stop pretending tomorrow.\"", "第二天早上，你和 {s} 一起走进球员餐厅，坐到了同一张桌子。大家安静了三秒，然后接着吃饭。", "The next morning you and {s} walk into the players' restaurant together and sit at the same table. The room goes quiet for three seconds, then everyone goes back to breakfast."],
        ["「再等等，等我们都退役。」", "\"A bit longer. Until we've both retired.\"", "{s} 点点头：「行，都等这么多年了。」", "{s} nods. \"All right. We've waited this many years already.\""]] }],
    e: [["有人翻出你和 {s} 当年互相冷脸的视频。你们坐在沙发上看完，笑得停不下来。", "Someone digs up the old clips of you and {s} glaring at each other. You watch them all on the sofa and can't stop laughing."],
      ["你退役那天，{s} 在停车场等你，手里拿着两张机票，日期是第二天。", "The day you retire, {s} is waiting in the parking lot with two plane tickets, dated the next day."]]
  },
  cafe: {
    m: ["训练基地旁边开了一家小咖啡店，咖啡师叫 {n}。你每天练完球都去，点的东西从来没变过。", "A little coffee shop has opened next to your training base. The barista is called {n}. You go every day after practice and always order the same thing."],
    d: [["cup", "有一天你还没开口，{s} 已经把咖啡做好了。杯子上写着：「今天练得很晚。」", "One day {s} has your coffee ready before you've said a word. On the cup it says: \"Long practice today.\""],
      ["love15", "{s} 不懂网球，问你：「为什么第一分就是 15？」你答不上来，{h}笑着给你续了一杯。", "{s} doesn't know tennis. \"Why is the first point worth 15?\" {he} asks. You have no idea. {He} laughs and pours you another."],
      ["bag", "你去外地比赛，{s} 塞给你一包磨好的咖啡粉：「酒店的不好喝。」", "You're off to a tournament. {s} hands you a bag of ground coffee: \"The hotel stuff is no good.\""],
      ["loss", "你输了球，过了打烊时间才走到店门口。灯还亮着，{s} 说：「刚好还没关门。」后来你才知道，那天{h}本来休息。", "You lose, and get to the shop after closing time. The lights are still on. \"Just happened to be open,\" says {s}. Later you find out it was {his} day off."],
      ["title", "你夺冠的第二天，店里的小黑板上写着：「今天咖啡半价，老板心情好。」没写为什么。", "The day after you win the title, the chalkboard in the shop reads: \"Coffee half price today. The boss is in a good mood.\" It doesn't say why."],
      ["inj", "你养伤的时候去不了店里，{s} 每天下班后绕路过来，给你带一杯。你家和{h}家，在两个方向。", "While you're injured you can't get to the shop, so {s} brings you a cup every day after work. Your home and {his} are in opposite directions."]],
    q: [{ t: ["有记者在店里拍到你和 {s} 聊天，问你{h}是谁。", "A photographer catches you chatting with {s} in the shop. A reporter asks who {he} is."], o: [
        ["「一个朋友。」", "\"A friend.\"", "第二天，你的杯子上写着：「给一个朋友。」{s} 忍着笑，把杯子推了过来。", "The next day your cup says: \"For a friend.\" {s} slides it over, trying not to smile."],
        ["「一个很重要的人。」", "\"Someone very important.\"", "第二天，店里多了好几个来看热闹的人。{s} 照常做咖啡，只是你那杯，拉花拉成了一颗心。", "The next day a few curious people turn up at the shop. {s} makes coffee as usual, only the foam on yours is shaped like a heart."]] },
      { t: ["大赛前，你把一张包厢的票放在吧台上。{s} 擦着杯子，看了一眼，又看了一眼。", "Before a big tournament you put a ticket to your box on the counter. {s} goes on drying a cup, looks at it, then looks again."], o: [
        ["「店关一天，来看我比赛吧。」", "\"Close for a day. Come and watch me play.\"", "店门口贴了张纸条：「今天休息，去看球。」你一抬头，{s} 就坐在第一排。", "There's a note on the shop door: \"Closed today. Gone to the tennis.\" You look up from the court, and {s} is in the front row."],
        ["「忙的话，看转播也行。」", "\"If you're busy, there's always TV.\"", "那天店里的电视一直放着你的比赛。打到决胜盘，没有一个客人点得到咖啡。", "Your match is on in the shop all day. Once it goes to a deciding set, not one customer can get a coffee."]] }],
    e: [["退役以后，你去 {s} 的店里学做咖啡，一直没学会拉花。熟客都知道，拉得歪歪扭扭的那杯，是你做的。", "After you retire you learn to make coffee at {s}'s shop, but never get the hang of latte art. The regulars know the wobbly ones are yours."]]
  },
  vet: {
    m: ["你第一次和 {n} 一起练球。{h}说打完这个赛季就退役。练完，{h}收起球拍：「明天还是这个时间。」", "You practice with {n} for the first time. {He}'s retiring at the end of the season, {he} says. Afterwards {he} zips up {his} bag: \"Same time tomorrow.\""],
    d: [["food", "{s} 把每座城市好吃的馆子写在一张纸上，递给你：「以后你自己去。」", "{s} writes down the best places to eat in every city on tour and hands you the page: \"For when you go on your own.\""],
      ["beat", "你第一次赢了 {s}。握手的时候，{h}说：「早该这样了。」说完，比你笑得还开心。", "You beat {s} for the first time. \"About time,\" {he} says at the net, smiling even more than you are."],
      ["seat", "{s} 退役以后，第一次坐在看台上看你比赛，散场后发来消息：「原来坐在这儿更紧张。」", "Retired now, {s} watches you from the stands for the first time. Afterwards a message: \"It's more nerve-racking up here.\""],
      ["slam", "你夺冠后跑上了看台。{s} 一句恭喜也没说，先替你把鞋带系好了。", "You win and run up into the stands. {s} doesn't say congratulations. First {he} ties your shoelace."]],
    q: [{ t: ["{s} 的告别赛前一晚，{h}问你明天来不来。", "The night before {his} farewell match, {s} asks whether you're coming tomorrow."], o: [
        ["「我想和你一起上场。」", "\"I want to be on court with you.\"", "你和 {s} 搭档打了一场表演赛，输了。{h}说，这是{h}输得最高兴的一次。", "You and {s} team up for an exhibition and lose. {He} says {he} has never enjoyed losing so much."],
        ["「我坐在看台上，好好看你打一场。」", "\"I'll be in the stands, watching every point.\"", "打完最后一分，{s} 没有先看教练，先看向了你。", "After the last point {s} doesn't look at {his} coach first. {He} looks at you."]] },
      { t: ["很多年以后，{s} 问你：「你打算打到什么时候？」", "Years later {s} asks: \"How long do you plan to keep playing?\""], o: [
        ["「打到不想打为止。」", "\"Until I don't feel like it anymore.\"", "{s} 说：「行，那我继续坐在这儿。」", "\"Fine,\" says {s}. \"Then I'll keep sitting here.\""],
        ["「快了，你再等等我。」", "\"Not long now. Wait for me a little.\"", "{s} 说：「不急。我有的是时间。」", "\"No hurry,\" says {s}. \"I've got all the time in the world.\""]] }],
    e: [["你退役那天，是 {s} 来接你的。{h}说：「这下好了，我们一样闲。」", "The day you retire, it's {s} who comes to pick you up. \"There,\" {he} says. \"Now we're both free.\""]]
  },
  rook: {
    m: ["有个新人来约你练球，叫 {n}。练完{h}说：「我房间里贴过你的海报。」你说：「别说了，显得我很老。」", "A newcomer named {n} asks to practice with you. \"I used to have your poster on my wall,\" {he} says afterwards. \"Please stop,\" you say. \"You're making me feel old.\""],
    m2: ["有个新人来约你练球，叫 {n}。练完{h}说：「我看过你很多比赛。」你说：「别说了，显得我很老。」", "A newcomer named {n} asks to practice with you. \"I've watched a lot of your matches,\" {he} says afterwards. \"Please stop,\" you say. \"You're making me feel old.\""],
    d: [["early", "{s} 每次都比约好的时间早到半小时。你问{h}急什么，{h}说：「怕你先走。」", "{s} always turns up half an hour early. You ask what the rush is. \"I was afraid you'd leave without me,\" {he} says."],
      ["food", "{s} 问你在这座城市吃什么。你带{h}去了那家去了十年的小馆子，老板看看{h}，又看看你，多送了一个菜。", "{s} asks where you eat in this city. You take {him} to the little place you've been going to for ten years. The owner looks at {him}, looks at you, and sends over an extra dish."],
      ["lost", "{s} 第一次赢了你，握手时一直低着头。你拍拍{h}：「赢了就要笑。」{h}这才笑出来。", "{s} beats you for the first time and keeps {his} head down at the net. You pat {him} on the shoulder: \"When you win, you smile.\" Only then does {he}."],
      ["inj", "你受伤以后，{s} 每天发来一段训练录像，说是请你指点。看到第五段，你发现{h}根本没在认真打。", "After you're injured {s} sends you a practice video every day, asking for advice. By the fifth one you realize {he} isn't even trying to play well."],
      ["title", "你夺冠那天，{s} 在看台上喊得最大声，第二天比赛，嗓子还是哑的。", "The day you win the title, nobody in the stands is louder than {s}. {He} plays the next day with no voice left."]],
    q: [{ t: ["记者问你：「大家都说 {n} 是你的接班人，你怎么看？」", "A reporter asks: \"Everyone calls {n} your successor. What do you think?\""], o: [
        ["「{h}会比我打得更好。」", "\"{He}'ll be better than me.\"", "{s} 把这句话听了很多遍，然后发来消息：「那你要留下来看。」", "{s} plays the clip over and over, then writes: \"Then you'll have to stay and see it.\""],
        ["「我还没打算让位呢。」", "\"I'm not giving up my place yet.\"", "第二天练球，{s} 一分都没让你。打完{h}说：「这样才对。」", "At practice the next day {s} doesn't give you a single point. \"That's more like it,\" {he} says afterwards."]] },
      { t: ["你告诉 {s}，这可能是你的最后一个赛季。{h}半天没说话，最后问：「那以后呢？」", "You tell {s} this might be your last season. {He} doesn't speak for a long while, then asks: \"And after that?\""], o: [
        ["「以后换我坐看台，看你打。」", "\"After that I'll sit in the stands and watch you.\"", "{s} 说：「那你坐第一排，我一抬头就能看见。」", "\"Then sit in the front row,\" says {s}, \"where I can see you when I look up.\""],
        ["「还没想好，你有什么建议？」", "\"Haven't decided. Any suggestions?\"", "{s} 好像早就准备好了：「我缺一个陪我吃饭的人，全年都缺。」", "{s} seems to have had this ready for a while: \"I need someone to have dinner with. All year round.\""]] }],
    e: [["退役以后，你跟着 {s} 又跑了一遍那些城市。这次，换{h}带你去吃{h}找到的馆子。", "After you retire you travel to all those cities again, this time with {s}. Now {he}'s the one taking you to the places {he} has found."]]
  },
  dbl: {
    m: ["你的双打搭档临时受伤，换来了 {n}。第一场，你们的球拍撞了两次，还是赢了。", "Your doubles partner is injured at the last minute, and {n} steps in. In your first match you crash rackets twice, and win anyway."],
    d: [["room", "出去比赛，你和 {s} 的房间总是挨着。{h}说，这样讨论战术方便。战术其实五分钟就讨论完了。", "On the road your room is always next to {s}'s. Easier to talk tactics, {he} says. The tactics take about five minutes."],
      ["meet", "{r}，你和 {s} 抽到了一起。前一晚在电梯里，{h}说：「明天谁也别让谁。」门快关上了，又补了一句：「早饭还是一起吃。」", "{r}: you against {s}. In the elevator the night before, {he} says: \"No going easy tomorrow.\" As the doors close {he} adds: \"Breakfast together, same as always.\""],
      ["pay", "记者问你们输了球谁请客。{s} 说：「谁更赔钱谁请。」说完看了你一眼：「上周那两个双误，够我们吃{a}了。」", "A reporter asks who buys dinner when you lose. \"Whoever cost us more,\" says {s}, and looks at you: \"Those two double faults last week would have fed us for {a}.\""],
      ["title", "你和 {s} 一起拿了冠军。领奖的时候，{h}一直在笑。回到更衣室，{h}背对着你，擦了半天的汗。", "You and {s} win a title together. {He} smiles all through the ceremony. Back in the locker room {he} has {his} back to you, wiping away sweat for a very long time."],
      ["stop1", "你不打双打了，{s} 换了新搭档。新搭档跟你抱怨，说{h}在场上喊人，有两次喊成了你的名字。", "You've stopped playing doubles, and {s} has a new partner. The new partner complains to you: twice, calling for a ball, {s} shouted your name."],
      ["stop2", "{s} 打双打决赛那天，你坐在看台上。{h}赢了，第一眼看的不是新搭档。", "You're in the stands for {s}'s doubles final. {He} wins, and the first person {he} looks at isn't the new partner."]],
    q: [{ t: ["教练建议你专心打单打，把双打停一停。", "Your coach suggests you focus on singles and give doubles a rest."], o: [
        ["「好，先停一年。」", "\"All right. A year off.\"", "{s} 只说了一句「行」。过了几天，你发现{h}把训练场地换到了你隔壁。", "\"Fine\" is all {s} says. A few days later you notice {he} has moved {his} practice court to the one next to yours."],
        ["「双打我不停。」", "\"I'm not giving up doubles.\"", "{s} 没说什么。第二天，{h}把下个赛季的双打报名表放到你面前，两个人的名字都填好了。", "{s} doesn't say much. The next day {he} puts next season's doubles entry form in front of you, with both names already filled in."]] },
      { t: ["杂志写你们是「最好的搭档」。{s} 念给你听，问：「写得对吗？」", "A magazine calls you two \"the best of partners.\" {s} reads it out loud: \"Did they get it right?\""], o: [
        ["「对，就是没写完。」", "\"Yes. They just didn't finish.\"", "{s} 笑了一下，把那一页折了个角。", "{s} smiles and folds down the corner of the page."],
        ["「搭档就搭档吧。」", "\"Partners it is, then.\"", "{s} 点点头，把杂志收进了包里。很多年以后，你在{h}的书架上又看到了那一本。", "{s} nods and puts the magazine in {his} bag. Many years later you see it again, on {his} bookshelf."]] }],
    back: ["一年过去了，你又把 {s} 的名字写回了双打报名表。{h}看了一眼：「字还是这么丑。」", "A year has gone by, and you write {s}'s name on the doubles entry form again. {He} takes a look: \"Your handwriting's still terrible.\""],
    e: [["你和 {s} 一起赢的第一个{b}是 {y} 年{e}。那天的合影，{h}一直放在球包里。球包换了好几个，照片没换过。", "The first {b} you and {s} won together was the {y} {e}. {He} has carried the photo from that day in {his} racket bag ever since. The bag has changed several times. The photo hasn't."],
      ["你和 {s} 一起打的第一场比赛，用过的那个球{h}一直留着。上面写着日期，字已经快看不清了。", "{s} still has a ball from the first match you played together. The date is written on it, almost too faded to read."],
      ["你和 {s} 只搭档了几个赛季。退役以后，你们每周约两次球，一人站一边，谁输谁请早饭。打完{h}总说，还是站在同一边的时候省心。", "You and {s} were only partners for a few seasons. Now you play twice a week, one on each side of the net, and the loser buys breakfast. It was easier, {he} always says afterwards, on the same side."]]
  }
};

S.ROLE.mate = { grp:"mate", zh:"大学同学", en:"college classmate" };
S.ROLE.arch = { grp:"work", zh:"建筑师", en:"architect", fix:1 };
S.ROLE.photo = { grp:"work", zh:"旅行摄影师", en:"travel photographer" };
S.ROLE.watchm = { grp:"shop", zh:"制表师", en:"watchmaker" };
S.ROLE.dive = { grp:"work", zh:"潜水教练", en:"diving instructor", fix:1 };
S.ROLE.music = { grp:"glam", zh:"爵士钢琴手", en:"jazz pianist" };
S.ROLE.mkt = { grp:"work", zh:"品牌总监", en:"brand director" };
S.MET = {
  hit: { r:"ten", top:1, z:"世界前十的 {n} 缺一个陪练，有人推荐了你。练到第三天，{h}隔着网喊：「你能不能别老往我舒服的地方打？」你说：「我以为这是我的工作。」{h}笑得球都没接住。", e:"{n}, a top-ten player, needs a hitting partner, and someone recommends you. On day three {he} calls across the net: \"Could you stop hitting it where I like it?\" \"I thought that was the job,\" you say. {He} laughs so hard {he} misses the ball." },
  mix: { r:"ten", top:1, z:"混双开赛前两个小时，{n} 的搭档退赛了，{h}在球员餐厅一桌一桌地问。问到你这里，你还没咽下嘴里的面。{h}的排名比你高得多，却说：「那就说定了？」", e:"Two hours before the mixed doubles, {n}'s partner pulls out, and {he} goes from table to table in the players' restaurant. When {he} gets to you, you still have a mouthful of pasta. {He}'s ranked far above you, but says: \"So that's a yes?\"" },
  bus: { r:"ten", z:"小赛事没有专车，你和另一位球员 {n} 坐了七个小时的长途大巴。车上只有一个插座，你们轮流给手机充电。快到站的时候，{h}说：「下一站也是这趟车，你坐哪排？」", e:"No courtesy cars at the small events. You and another player, {n}, spend seven hours on a long-distance bus with one power outlet between you, taking turns to charge your phones. Near the end {he} says: \"It's the same bus next week. Which row will you be in?\"" },
  rehab: { r:["bball", "hockey", "soccer", "ski"], z:"康复中心的健身房里，隔壁那台单车上总是同一个人：{r} {n}。你们从来没约过，可每天都比谁先骑完。医生说你可以回去比赛那天，{h}说：「你走了，我跟谁比？」", e:"In the rehab gym the bike next to yours is always taken by the same person: {n}, {r}. You've never arranged it, but every day you race to finish first. The day the doctor clears you to play, {he} says: \"So who am I supposed to race now?\"" },
  class1: { r:"mate", z:"比赛打完，你错过了三节课。同学 {n} 把笔记推到你面前，每一页的边上都画着一个小网球。「第四章会考，」{h}说，「别的不知道，这个我敢保证。」", e:"You've missed three classes for tournaments. {n}, a classmate, slides {his} notes across the desk. There's a tiny tennis ball drawn in the margin of every page. \"Chapter four will be on the exam,\" {he} says. \"That much I can promise.\"" },
  class2: { r:"mate", z:"期末那周，图书馆只剩一个空位，对面坐着同学 {n}。你看着看着睡着了，醒来的时候，书上多了一张便签：「你睡着的时候，把第六题写在了胳膊上。」", e:"Finals week, one free seat left in the library, across from {n}, a classmate. You fall asleep over your book. When you wake up there's a sticky note on it: \"While you were asleep you copied question six onto your arm.\"" },
  varsity: { r:["swim", "bball", "soccer"], z:"校队共用一间力量房，{r} {n} 每天早上六点比你先到。第三周，你五点五十就到了，{h}已经坐在门口：「我就知道你今天会早来。」", e:"The varsity teams share one weight room, and {n}, {r}, is always there before you at six in the morning. In week three you show up at ten to six. {He}'s already sitting by the door: \"I knew you'd come early today.\"" },
  dm: { r:["vlog", "singer", "actor"], z:"你随手发了一段练球失误的视频，第一个评论的是{r} {n}：「第 12 秒，我也会。」你回了一句：「那你来试试。」第二天，{h}真的站在了训练场边。", e:"You post a clip of yourself messing up in practice. The first comment is from {n}, {r}: \"0:12. I could do that.\" \"Come and try,\" you reply. The next day {he}'s standing beside your practice court." },
  abroad: { r:"arch", z:"你在海外基地旁边租了间公寓，搬进去第一天就把自己锁在了门外。住隔壁的建筑师 {n} 陪你在楼梯上等开锁的人，教了你三句当地话。最后一句的意思，{h}一直不肯告诉你。", e:"You rent a flat near your overseas base and lock yourself out on day one. {n}, the architect next door, waits on the stairs with you for the locksmith and teaches you three phrases in the local language. {He} refuses to tell you what the last one means." },
  base: { r:"ten", z:"训练基地的食堂八点关门，你和球员 {n} 总是最后两个。打菜的师傅说只剩最后一份了。{h}把盘子推到中间：「一人一半。明天谁先到，谁请客。」", e:"The base canteen closes at eight, and you and {n}, another player there, are always the last two in. There's only one portion left. {He} pushes the plate to the middle: \"Half each. First one here tomorrow pays.\"" },
  camp: { r:"ten", z:"集训营每天两练，晚上大家都累得不想说话。只有 {n} 还拎着球拍来敲你的门：「我睡不着，想再打十个球。」你们打到了第一百多个。", e:"Two sessions a day at training camp, and by night nobody has the energy to talk. Except {n}, who knocks on your door with a racket: \"I can't sleep. Ten more balls?\" You're well past a hundred before you stop." },
  trip: { r:"photo", z:"旅途中，你帮旅行摄影师 {n} 扶了一下快被风吹倒的三脚架。后来{h}把照片发给你，海和日落都拍虚了，只有你是清楚的。「失误，」{h}说。", e:"On your travels you catch a tripod just as the wind takes it. It belongs to {n}, a travel photographer. Later {he} sends you the picture. The sea and the sunset are a blur. Only you are in focus. \"A mistake,\" {he} says." },
  yacht: { r:"music", z:"你在游艇上办了一场小聚会，请来的爵士钢琴手 {n} 弹到半夜。客人都走了，{h}还坐在琴边：「最后一首不收钱。想听什么？」", e:"You throw a small party on your yacht. {n}, the jazz pianist you hired, plays until midnight. When the guests have gone {he}'s still at the piano: \"The last one's free. What would you like to hear?\"" },
  fair: { r:"watchm", z:"你带着那块名表去做保养，制表师 {n} 戴着放大镜看了很久：「你的表每天慢两秒。」过了一会儿又说：「不用修。慢一点，也挺好。」", e:"You take your watch in for a service. {n}, the watchmaker, studies it through a loupe for a long time: \"It loses two seconds a day.\" Then, after a moment: \"I wouldn't fix it. A little slow is nice.\"" },
  isle: { r:"dive", z:"你在海边学潜水，教练 {n} 说水下只能用手势。上了岸，你问{h}最后那个手势是什么意思，教材里没有。{h}低头解氧气瓶：「哦，那个是我自己编的。」", e:"You learn to dive by the sea. Underwater, says your instructor {n}, there are only hand signals. Back on shore you ask about the last one, which isn't in the book. {He} looks down and unbuckles the tank: \"Oh, that one. I made it up.\"" },
  brand: { r:"mkt", z:"你去参加投资人的聚会，品牌总监 {n} 也在。大家都在谈回报率，{h}小声问你：「你听懂了吗？」你说没有。{h}松了口气：「太好了，我们去吃点东西吧。」", e:"You go to an investors' evening, and {n}, a brand director, is there too. Everyone's talking about returns. \"Are you following any of this?\" {he} whispers. You aren't. {He} looks relieved: \"Great. Let's go and find some food.\"" }
};
S.SPARK.mate = [["{s} 选了一门你们俩都不需要的课，只因为它排在你训练结束以后。", "{s} signs up for a class neither of you needs, just because it starts right after your practice."],
  ["校队主场比赛，{s} 举了一块牌子，上面写着你的名字。写错了一个字。你让{h}别改。", "At a home match {s} holds up a sign with your name on it, spelled wrong. You tell {him} not to fix it."]];
S.TWIST.mate = [["{s} 拿到了另一座城市的工作。你们对着地图算了一晚上，发现你一年有九个星期会路过那里。{h}把那九个星期全圈了出来。", "{s} gets a job in another city. You spend an evening over the map and work out that you'll pass through nine weeks a year. {He} circles all nine."],
  ["{s} 第一次跟你去客场，三天换了两座城市，丢了一件行李。你以为{h}会生气，{h}说：「原来你每个星期都这么过。」然后牵住了你的手。", "{s} comes on the road with you for the first time: two cities in three days and one lost suitcase. You expect {him} to be angry. \"So this is every week for you,\" {he} says, and takes your hand."]];
S.ASK.mate = { t: ["{s} 的同事都以为你是{h}编出来的。视频里，{h}笑着讲完这件事，停了一会儿：「你说，我们还能一起走多远？」", "{s}'s coworkers think {he} made you up. On a call {he} tells you this, laughing, then goes quiet: \"How far do you think we can go together?\""],
  o: [["「下周我去接你下班。」", "\"I'll pick you up from work next week.\"", "💞 你真的站在了 {s} 的公司楼下。{h}的同事都下楼来看，{h}一路牵着你，走得特别慢。", "💞 You really do turn up outside {s}'s office. All {his} coworkers come down to look. {He} holds your hand the whole way out and walks very slowly."],
    ["「也许，就到这里吧。」", "\"Maybe this is as far as it goes.\"", "🍂 你和 {s} 和平分手了。{h}把那本画着小网球的笔记送给了你：「留着，第四章很重要。」", "🍂 You and {s} part on good terms. {He} gives you the notebook with the little tennis balls: \"Keep it. Chapter four is important.\""]] };
S.SPARK.work = [["{s} 不懂网球，把你一整场的失误都记在本子上，赛后拿给你看：「这些好像不太对。」你笑得直不起腰。", "{s} doesn't know tennis, so {he} writes down every one of your errors in a notebook and shows you afterwards: \"These didn't look right.\" You laugh until your sides hurt."],
  ["你落地的时候是凌晨四点。{s} 站在到达口，手里举着一块牌子，上面写的不是你的名字，是「早饭」。", "You land at four in the morning. {s} is at arrivals with a sign. It doesn't have your name on it. It says \"Breakfast.\""],
  ["你送给 {s} 一支旧球拍。{h}把它挂在工作的地方，每个人来了都要问一句，{h}每次都讲得比上一次夸张。", "You give {s} one of your old rackets. {He} hangs it up at work. Everyone asks about it, and {his} story gets bigger every time."]];
S.TWIST.work = [["{s} 忙着赶一个大项目，三个星期没接过你的电话。你飞过去，发现{h}趴在桌上睡着了，手机里存着你每一场比赛的比分。", "{s} is rushing to finish a big project and hasn't picked up in three weeks. You fly over and find {him} asleep at {his} desk. The score of every match you've played is saved in {his} phone."],
  ["有人对 {s} 说，跟球员在一起，最后都会变成行李。{h}当笑话讲给你听，你没笑。第二天，你把下一站的行程交给{h}：「这次你来定，我跟着你走。」", "Someone tells {s} that people who date players always end up as luggage. {He} tells it to you as a joke. You don't laugh. The next day you hand {him} the plan for your next trip: \"You decide this time. I'll follow you.\""]];
S.ASK.work = { t: ["{s} 拿出日历，把你在家的日子涂成了黄色。一整年，只有薄薄的几条。{h}问你：「明年，我们怎么过？」", "{s} takes out a calendar and colors in the days you were home. In a whole year there are only a few thin strips of yellow. \"So what do we do about next year?\" {he} asks."],
  o: [["「把明年的赛程一起排。」", "\"Let's plan next season together.\"", "💞 你和 {s} 趴在地板上排了一晚上的赛程。{h}在十一月画了一大片黄色，旁边写着：「不许报名。」", "💞 You and {s} lie on the floor and plan the season until late. {He} colors in a big block of November and writes beside it: \"No tournaments.\""],
    ["「我给不了你更多的黄色了。」", "\"I can't give you any more yellow.\"", "🍂 你和 {s} 和平分手了。{h}把那本日历留给了你：「黄色的那几天，都是真的。」", "🍂 You and {s} part on good terms. {He} leaves you the calendar: \"Those yellow days were all real.\""]] };
S.GRAD = { t: ["离开学校那天，你和 {s} 坐在操场的台阶上。以后你满世界比赛，{h}留在原地。{h}说：「你先说。」", "The day you leave college you and {s} sit on the steps by the field. From now on you'll be traveling the world and {he}'ll be staying put. \"You first,\" {he} says."],
  o: [["「我们试试看。」", "\"Let's give it a try.\"", "💞 {s} 说：「我也是想这么说。」你们在台阶上坐到路灯亮起来，把下一次见面的日子写在了票根背面。", "💞 \"That's what I was going to say,\" says {s}. You sit there until the streetlights come on, and write the date you'll next meet on the back of a ticket stub."],
    ["「就停在今天吧，今天很好。」", "\"Let's stop here. Today was a good day.\"", "🍂 你和 {s} 和平分手了。{h}先站起来，拍拍裤子上的灰，伸手拉了你一把：「走吧，世界第一。」", "🍂 You and {s} part on good terms. {He} gets up first, brushes off the dust, and holds out a hand to pull you up: \"Off you go, world number one.\""]] };
S.WED = {
  t: [["赛季的最后一站，你和 {s} 走回酒店。路过一家婚纱店，谁也没说话，可谁都放慢了脚步。{h}先开口：「你怎么想？」", "The last stop of the season. Walking back to the hotel, you and {s} pass a bridal shop. Neither of you says anything, but you both slow down. \"So,\" {he} says, \"what do you think?\""],
    ["{s} 帮你收拾行李，在你的球包最里层翻出一只小盒子。{h}没有打开，放回原处，看着你：「这是要现在说，还是以后说？」", "{s} is helping you pack and finds a small box at the very bottom of your racket bag. {He} doesn't open it, just puts it back and looks at you: \"Is this for now, or for later?\""],
    ["朋友的婚礼上，捧花掉在了你和 {s} 中间。你们看着它，谁也没有去捡。{h}小声问：「我们呢？」", "At a friend's wedding the bouquet lands on the floor between you and {s}. You both look at it. Neither of you picks it up. \"What about us?\" {he} asks quietly."]],
  o: [["「现在就结婚吧。」", "\"Let's get married now.\"", "", ""],
    ["「退役以后再结婚。」", "\"Let's get married after I retire.\"", "💞 {s} 想了想，伸出小指：「那说好了。」你们拉了勾，像两个小孩。", "💞 {s} thinks about it, then holds out a little finger: \"It's a promise, then.\" You shake on it like two kids."],
    ["「我们就到这里吧。」", "\"I think this is where it ends.\"", "🍂 你和 {s} 分手了。{h}抱了你很久，说：「和你在一起的每一天，我都没有后悔过。」", "🍂 You and {s} break up. {He} holds you for a long time: \"I don't regret a single day of it.\""]],
  s: [["", ""], ["先专心打球，但不一定等得到那一天", "Tennis first, but that day may never come"], ["和平分手", "Part on good terms"]],
  t2: ["{s} 要搬去另一座城市开始新的工作。{h}把你们拉过勾的那只手伸到你面前：「我可能等不到你退役了。可是如果你现在说，我就留下。」", "{s} is about to move to another city and start a new job. {He} holds out the hand you once shook on it with: \"I don't think I can wait until you retire. But if you ask me now, I'll stay.\""],
  o2: [["「那就现在结婚。」", "\"Then let's get married now.\"", "", ""],
    ["好好告别", "Say a proper goodbye", "🍂 你帮 {s} 把最后一只箱子搬上车。{h}摇下车窗：「冠军，要好好吃饭。」你们和平分手了。", "🍂 You carry the last box to the car for {s}. {He} rolls down the window: \"Eat properly, champ.\" You part on good terms."]],
  late: ["💍 退役以后的第一个春天，你和 {s} 结婚了。{h}在婚礼上举起小指：「你看，等到了。」", "💍 In your first spring after retiring, you and {s} get married. At the wedding {he} holds up a little finger: \"See? The day came.\""]
};
S.LOUD_Q = [{ t: ["你和 {s} 的合照账号两个月没更新了，评论里都在问你们是不是分手了。{h}把手机放到桌上：「我们要怎么回答？」", "Your joint account with {s} hasn't posted in two months, and the comments keep asking if it's over. {He} puts the phone on the table: \"What do we tell them?\""],
    o: [["「账号停掉，我们不停。」", "\"Close the account. Keep us.\"", "💞 你和 {s} 注销了那个账号。从那天起，合照只存在两个人的手机里，反而拍得更多了。", "💞 You and {s} delete the account. From then on the photos stay on your two phones, and you take more of them than ever."], ["「先分开一阵子吧。」", "\"Let's take some time apart.\"", "", ""]] },
  { t: ["和好以后，你和 {s} 又回到了老样子：一个刚落地，一个正要起飞。机场的到达口，{h}说：「我们到底是舍不得对方，还是舍不得以前？」", "Back together, you and {s} have slipped into the old routine: one of you landing just as the other takes off. At the arrivals gate {he} says: \"Is it each other we can't let go of, or just how it used to be?\""],
    o: [["「我舍不得的是你。」", "\"It's you I can't let go of.\"", "💞 {s} 把登机牌折起来放进口袋，那天没有飞。你们约好，以后每个赛季至少有四个星期，两个人哪儿都不去。", "💞 {s} folds up {his} boarding pass and doesn't fly that day. You make a deal: at least four weeks every season when neither of you goes anywhere."], ["「也许是以前。」", "\"Maybe it's how it used to be.\"", "", ""]] }];
S.HAPPY = {
  a: [["{e}第一轮你就输了，行李还没怎么打开，就又收了起来。", "You lose in the first round of the {e}. You've barely unpacked before you're packing again."], ["{e}第二轮，你输了。原本空出来的两个星期，一下子没了安排。", "You lose in the second round of the {e}. The two weeks you'd kept free suddenly have nothing in them."]],
  t: ["你回到家，和 {s} 一起买菜、做饭，晚上沿着河边散步。第八天，{s} 说：「这是我今年最快乐的几天。」你笑了笑，没有接话。这是你今年最难过的几天。", "You go home. You and {s} shop for groceries, cook, and walk along the river in the evenings. On the eighth day {s} says: \"These have been my happiest days all year.\" You smile and don't answer. They've been your hardest."],
  o: [["「跟你在一起很开心，可我还是放不下那场球。」", "\"I love being with you. I just can't let go of that match.\"", "💞 {s} 愣了一下：「你怎么不早说？我还以为你缓过来了。」那天晚上，你把那场球从头到尾讲了一遍，{h}一直听到最后。", "💞 {s} stops: \"Why didn't you say so? I thought you were over it.\" That night you go through the whole match from the first point to the last, and {he} listens to the end."],
    ["什么也没说，第二天就回去训练", "Say nothing, and go back to practice the next day", "💞 {s} 送你去机场，说：「下次有空，早点告诉我。」过了安检你才想起来，你有空的时候，多半是因为输了球。", "💞 {s} takes you to the airport: \"Next time you're free, tell me sooner.\" It's only after security that it hits you: when you're free, it's usually because you lost."],
    ["「我们想要的，好像不一样。」", "\"I don't think we want the same things.\"", "🍂 {s} 想了很久，说：「我总盼着你早点回家，可你最怕的就是早回家。」你们都没有错，只是没能再走下去。", "🍂 {s} thinks for a long time: \"I'm always hoping you'll be home early. And coming home early is the thing you dread most.\" Neither of you did anything wrong. You just couldn't go on."]]
};

S.DUEL = {
  a: [["⚔️ 记者问你怎么看 {n}。你说：「他的发球，我闭着眼睛都知道往哪儿去。」第二天 {n} 在发布会上回了一句：「那怎么上次还接不到？」", "⚔️ A reporter asks about {n}. \"I know that serve by heart,\" you say. The next day {n} answers: \"Then why couldn't you return it last time?\""],
      ["⚔️ 记者问你怎么看 {n}。你说：「她的反手，我闭着眼睛都知道往哪儿打。」第二天 {n} 在发布会上回了一句：「那怎么上次还追不到？」", "⚔️ A reporter asks about {n}. \"I know that backhand by heart,\" you say. The next day {n} answers: \"Then why couldn't you reach it last time?\""]],
  bMe: ["📱 你受伤以后，收到一条陌生号码的消息：「快点回来。赢别人没意思。」落款是 {n}。", "📱 After your injury you get a message from an unknown number: \"Hurry back. Beating the others is no fun.\" It's signed {n}."],
  b: ["📱 {n} 输了一场不该输的球，好几天没有露面。你想了很久，发过去一句：「下一站，我在决赛等你。」对面回了一个字：「好。」", "📱 {n} loses a match nobody expected and disappears for days. You think about it for a long time, then write: \"Next event. I'll see you in the final.\" The answer is one word: \"Okay.\""],
  c: { t: ["洲际对抗赛，队长把双打名单贴在墙上：你和 {n}。更衣室里一下子安静了。交手 {t} 次，这是第一次站在网的同一边。{n} 看着你：「谁站网前？」", "The intercontinental team event. The captain pins up the doubles lineup: you and {n}. The locker room goes quiet. After {t} matches, it's the first time you've been on the same side of the net. {n} looks at you: \"So who takes the net?\""],
    o: [["「我来。你的底线我放心。」", "\"I will. I trust you from the baseline.\"", "你站在网前，第一次不用担心 {n} 的球从哪里来。{r}", "You take the net, and for once you don't have to worry where {n}'s shots are going. {r}"],
        ["「你来。我知道你会往哪边抢。」", "\"You do. I know which way you'll go.\"", "你在底线，{n} 往哪边移动，你都提前知道。{r}", "You stay back, and every time {n} moves, you already know which way. {r}"]],
    w: ["你们赢了。击掌的时候，两个人都有点不习惯。", "You win. The high five feels a little strange to both of you."], l: ["你们输了。{n} 说：「还是当对手吧。」你笑着点头。", "You lose. \"Let's go back to being opponents,\" {n} says. You laugh and nod."] },
  dMe: ["🎬 你的告别仪式上，{n} 坐在最后一排，没有告诉任何人。你一眼就看见了。", "🎬 At your farewell {n} sits in the very last row, having told no one. You see it immediately."],
  dThem: ["🎬 {n} 退役了。告别仪式上你也在场。{n} 接过话筒，说：「我最好的比赛，有一半是跟那个人打的。」全场都看向了你。", "🎬 {n} retires, and you're there for the ceremony. Taking the microphone, {n} says: \"Half of my best matches were against that one over there.\" The whole stadium turns to look at you."],
  end: ["你和 {n} 一共打了 {t} 场，{w} 胜 {l} 负，其中 {f} 次在最大的决赛里。后来你们偶尔见面，谁都不提比分，因为都记得清清楚楚。", "You and {n} played {t} times: {w} wins, {l} losses, {f} of them in the biggest finals. These days you see each other now and then. Nobody brings up the scores, because you both remember every one."]
};

S.TALES = [
  ["🌧 决胜盘打到一半下雨，第二天接着打，又下雨。这一场你打了三天，酒店续了三次房。", "🌧 Rain stops the deciding set. You resume the next day, and it rains again. One match, three days, three extra hotel nights."],
  ["🚕 球拍包落在了出租车上。你借了别人的球拍上场，居然赢了。司机后来把包送了回来，还要了一张合影。", "🚕 You leave your racket bag in a taxi, borrow a racket and somehow win. The driver brings the bag back later and asks for a photo."],
  ["🐈 一只猫走进球场，在你的发球线上坐了下来。比赛暂停六分钟，全场为它鼓掌。", "🐈 A cat walks onto the court and sits down on your service line. Play stops for six minutes, and the crowd applauds the cat."],
  ["🍌 对手抽筋了，换边的时候你递给他一根香蕉。赛后他说，那根香蕉比他的教练管用。|🍌 对手抽筋了，换边的时候你递给她一根香蕉。赛后她说，那根香蕉比她的教练管用。", "🍌 At the changeover you hand your cramping opponent a banana. Afterwards your opponent says it helped more than the coach did."],
  ["🧢 赛后你把头带送给了场边的小球迷。三年后，这个孩子当了你的球童，头带还戴在头上。", "🧢 After a match you give your headband to a young fan. Three years later the kid is your ball kid, still wearing it."],
  ["🎤 颁奖的时候，亚军哭得说不出话。你把话筒接过来，先替对方谢了一遍团队。", "🎤 At the ceremony the runner-up is crying too hard to speak. You take the microphone and thank their team for them."],
  ["📞 你输球以后，小时候的教练打来电话，第一句是：「抛球又往左偏了。」一万公里外，他还在看。", "📞 After a loss your childhood coach calls. First words: \"Your toss is drifting left again.\" Ten thousand kilometers away, and still watching."],
  ["💡 夜场打到凌晨三点，看台上还剩两百来人。你和对手一起走过去，给每一个人签了名。", "💡 The night match ends at three in the morning with about two hundred people left. You and your opponent go over and sign for every one of them."],
  ["🎂 你在生日这天输了球。全场给你唱了生日歌，对手也在唱。", "🎂 You lose on your birthday. The whole crowd sings to you, and so does your opponent."],
  ["📝 有人拍到了你换边时看的小纸条，上面只有一句话：「记得呼吸。」", "📝 Someone photographs the note you read at changeovers. All it says is: \"Remember to breathe.\""]
];

S.HOB = {
  t: [["休赛期还剩几个星期，你想学点和网球没关系的东西。", "There are a few weeks left in the off-season and you want to learn something that has nothing to do with tennis."], ["又到休赛期，你又有了一点自己的时间。", "Another off-season, and a little time of your own again."]],
  o: { guitar: ["弹吉他", "Guitar", "🎸 你报了吉他课。老师看了看你手上的茧，说没有一个长对地方。", "🎸 You sign up for guitar lessons. The teacher says all your calluses are in the wrong places.", "🎸 队友婚礼上，你上台弹了一首歌。走调了，但气氛很好。", "🎸 You play a song at a teammate's wedding. Out of tune, but the mood is great."],
    golf: ["打高尔夫", "Golf", "⛳ 你开始打高尔夫。第一杆飞得很远，方向是停车场。", "⛳ You take up golf. The first drive goes a long way, straight at the parking lot.", "⛳ 慈善高尔夫赛上，你打出了一记小鸟球，比赢比赛还高兴。", "⛳ You make a birdie at a charity golf day and celebrate more than you do after most wins."],
    diary: ["写日记", "Keep a diary", "📔 你开始写日记。第一页只有一句：「今天没有练发球。」", "📔 You start a diary. Page one says: \"Did not practice serves today.\"", "📔 你的日记写满了第四本，多半是城市和天气，偶尔有一两个小故事。", "📔 You fill your fourth diary: mostly cities and weather, with a small story here and there."],
    mic: ["去当解说嘉宾", "Try guest commentary", "🎙 你去演播室当了一天解说嘉宾。播出后有人留言：「终于听懂了什么叫压力。」", "🎙 You spend a day in the commentary booth. One viewer writes: \"I finally understand what pressure means.\"", "🎙 你又被请去解说了一场决赛，收视率不错，台里问你退役以后有什么打算。", "🎙 You're invited back to call a final. Ratings are good, and the network asks what you're doing after you retire."],
    fin: ["旁听一门金融课", "Sit in on a finance course", "📚 你旁听了一门金融课，坐第一排，记了半本笔记。教授以为你是新来的研究生。", "📚 You sit in on a finance course, front row, half a notebook of notes. The professor takes you for a new grad student.", "📚 你在飞机上看财报，邻座问你是做哪一行的。", "📚 You're reading an annual report on a plane when the person next to you asks what line of work you're in."] }
};

S.ID = {
  academy: ["🏫", "网球学院院长", "Academy director", "创办网球学院", "Open a tennis academy", "你的学院每年招两百个孩子。不管多忙，第一堂课你一定自己上：怎么握拍。", "Two hundred kids join your academy every year. However busy you are, you always teach the first lesson yourself: how to hold the racket."],
  coach: ["📋", "冠军教头", "Champion coach", "建过私人训练中心，且进过世界前 50", "Build a training center and reach the world top 50", "你在自己的训练中心带起了年轻人。{p} 跟着你练了三年，打到世界第 {r}。赛后采访，{p} 说你最常讲的一句是「再来一筐」。", "You start coaching at your own training center. After three years with you, {p} reaches world No. {r}. Asked what you say most, {p} answers: \"One more basket.\""],
  rcoach: ["📋", "宿敌的教练", "Your rival's coach", "和宿敌的故事走到最后", "See the story with your Rival through to the end", "{p} 打来电话，请你当教练。你问为什么，对方说：「最了解我弱点的人就是你。」", "{p} calls and asks you to be the coach. You ask why. \"Nobody knows my weaknesses better than you.\""],
  pcoach: ["🧢", "年轻球员的教练", "Coach to a young player", "进过世界前 100", "Reach the world top 100", "", ""],
  ucoach: ["🎓", "大学网球队教练", "College tennis coach", "读过 NCAA", "Play NCAA tennis", "你回到当年的大学，当上了网球队主教练。更衣室里有个柜子还贴着你的名字，你把它让给了新来的大一学生。", "You go back to your old college as head coach. One locker still has your name on it. You give it to a freshman."],
  museum: ["🏺", "博物馆馆长", "Museum curator", "建过个人网球博物馆，且拿过大满贯", "Build your museum and win a Slam", "你的博物馆每个周末都开门。最受欢迎的展品不是奖杯，是你 12 岁用断的那支球拍。", "Your museum is open every weekend. The most popular exhibit isn't a trophy. It's the racket you broke at 12."],
  giver: ["💗", "慈善家", "Philanthropist", "慈善基金累计捐款超过 $1,000,000", "Give away more than $1,000,000 through your foundation", "这些年你的基金一共捐出 {d}，修了球场，也付了很多孩子的学费。你很少去剪彩，但每封孩子写来的信都回。", "Over the years your foundation has given away {d}: tennis courts, and school fees for a lot of kids. You skip most ribbon-cuttings, but you answer every letter."],
  owner: ["🏟", "赛事老板", "Tournament owner", "买下赛事股份", "Buy a stake in a tournament", "你现在是一站巡回赛的股东。每年比赛周，你最操心的事从接发球变成了会不会下雨。", "You co-own a tour event now. During tournament week you no longer worry about returning serve. You worry about rain."],
  vc: ["🚀", "科技投资人", "Tech investor", "投资过科技公司，或代言时选过股份，成败都算", "Back a tech startup, or take shares in a sponsor. Win or lose, it counts", "你押中过一家小公司，现在专门投刚起步的团队。别人看报表，你看创始人碰了钉子以后怎么办。", "You once picked a winner, and now you back teams that are just starting out. Others read the numbers. You watch how a founder walks back to the baseline after dropping a game."],
  investor: ["📈", "投资人", "Investor", "退役时存款超过 $20,000,000，还做过投资", "Retire with over $20,000,000 and some investments", "你开始打理自己的积蓄，也帮刚转职业的年轻球员看合同。你给他们的第一条建议是：先存够两年的旅费。", "You look after your own savings now, and read contracts for young pros. Your first piece of advice is always the same: put away two years of travel money."],
  banker: ["💼", "金融精英", "Finance professional", "读过 NCAA、休赛期上过金融课，或早早因伤退役", "Play NCAA tennis, take the off-season finance course, or retire early through injury", "你专门帮运动员打理钱。他们愿意听你的，因为你也在凌晨的机场里算过去下一站的路费。", "You manage money for athletes. They listen, because you've also sat in an airport before dawn, working out if you could afford the next stop."],
  travel: ["🌍", "环球旅行家", "World traveler", "拥有私人飞机或游艇", "Own a private jet or yacht", "打球的时候你去过六十多个城市，看过的只有机场、酒店和球场。现在你把它们重新走一遍，这次不带球拍。", "In your career you visited more than sixty cities and saw airports, hotels and courts. Now you're going round again, without the rackets."],
  captain: ["🚩", "国家队队长", "National team captain", "拿过团体赛冠军", "Win a team title", "你当上了国家队队长。比赛的时候你坐在场边的椅子上，心跳得比自己上场还快。", "You become captain of the national team. Sitting on the courtside chair, your heart beats faster than it ever did when you played."],
  mic: ["🎙", "金牌解说", "Star commentator", "人气高，或当过解说嘉宾，或读过 NCAA", "Be popular, try guest commentary, or play NCAA tennis", "你坐进了解说席。观众最喜欢的，是你在赛点前总会安静五秒钟。", "You move into the commentary booth. What viewers like best is that you always go quiet for five seconds before match point."],
  dcoach: ["👥", "双打教练", "Doubles coach", "职业生涯以双打为主", "Make doubles your main career", "你专门带双打组合。你的第一堂课不练球，让两个人先一起吃顿饭。", "You coach doubles teams. There's no hitting in your first session. You make the two of them have dinner together."],
  club: ["🎾", "社区球场教练", "Community coach", "成绩和积蓄都普通，但一直打到了最后", "An ordinary career, played to the end", "你在社区球场教球，学生从六岁到七十岁都有。偶尔有人搜到你的名字，惊讶地问：「你真的打过职业？」", "You teach at the community courts, students aged six to seventy. Now and then one of them looks you up and asks, amazed: \"You really played pro?\""],
  director: ["🗂", "赛事总监", "Tournament director", "在本国拿过巡回赛冠军，且进过前 30", "Win a tour title at home and reach the top 30", "你当上了家乡赛事的总监。第一件事是把球员餐厅的咖啡换成了好喝的那种。", "You become director of your home tournament. The first thing you do is upgrade the coffee in the players' restaurant."],
  brand: ["🤝", "品牌合伙人", "Brand partner", "签过超级大合同", "Sign a mega endorsement deal", "你和老东家一起做了自己的系列。第一款鞋卖断货那天，你给穿了十五年的旧鞋拍了张照。", "You launch your own line with your longtime sponsor. The day the first shoe sells out, you take a photo of the old pair you wore for years."],
  band: ["🎸", "乐队主唱", "Band singer", "休赛期学过吉他", "Learn guitar in the off-season", "你组了一支乐队，在小酒馆演出。每次都有人喊安可，喊得最大声的是你以前的对手。", "You start a band and play small bars. Someone always shouts for an encore, and the loudest is a former opponent."],
  inn: ["🏡", "乡村酒店老板", "Country innkeeper", "有海边别墅，或有人陪你一起开", "Own a beach villa, or have someone to run it with", "你开了一家只有八间房的小酒店。早餐是你做的，后院有一块网球场，客人赢了你可以免房费。至今没有人免过。", "You run an eight-room country inn. You make breakfast, there's a court out back, and any guest who beats you stays free. Nobody has yet."],
  golf: ["⛳", "跨界高手", "Crossover star", "休赛期学过高尔夫", "Take up golf in the off-season", "你开始参加业余高尔夫比赛。推杆很一般，但关键洞从来不手抖。", "You enter amateur golf events. Your putting is so-so, but your hands never shake on the big holes."],
  book: ["📖", "童书作家", "Children's author", "休赛期写过日记", "Keep a diary in the off-season", "你把日记改成了一本童书，主角是一颗总想飞出界的网球。封底印着一行字：写给 12 岁的我。", "You turn your diaries into a children's book about a tennis ball that keeps trying to fly out. On the back it says: for me, at 12."]
};
S.TECH = {
  mid: ["🚀 你投的科技公司搬进了大办公室，前台挂着一张你的海报。创始人悄悄告诉你，账上的钱还够用八个月。", "🚀 The startup you backed moves into a big office with your poster at the front desk. The founder tells you quietly there's enough cash for eight months."],
  win: ["📈 你投的科技公司上市了，当年的 {c} 变成了 {q}。敲钟那天你站在台下，手心比打决赛时还湿。", "📈 The startup you backed goes public, and your {c} is now {q}. You stand in the crowd as they ring the bell, palms sweatier than before any final."],
  lose: ["📉 你投的科技公司关门了，{c} 一分没剩。创始人打来电话，说了半个小时对不起。你说：「下次再创业，先来找我。」", "📉 The startup you backed shuts down, and your {c} is gone. The founder calls and apologizes for half an hour. \"Next time you start one,\" you say, \"call me first.\""]
};
S.FIN = {
  lost: ["🚀", "科技投资人", "Tech investor", "你投出去的第一笔钱一分没剩，可你没有停下，后来投中了好几家。有人问你怎么敢继续，你说：「丢了一分，就去打下一分。」", "The first money you put in was lost, every cent. You kept going, and later backed several winners. Asked how you dared, you say: \"You lose a point, you play the next one.\"", "你还在投刚起步的科技公司，输过一次，看人更准了", "You still back young tech companies. Losing once made you a better judge of people"],
  star: ["👼", "天使投资人", "Angel investor", "创业的年轻人排着队来见你。听完以后，你只问一个问题：「第一盘输了，你打算怎么办？」答得上来的，你就投。", "Young founders line up to see you. You listen, then ask just one question: \"You've lost the first set. What now?\" If they have an answer, you invest.", "你投了几家刚起步的小公司，只投输得起的人", "You've backed a few young companies, all run by people who know how to lose"],
  young: ["💼", "投行新锐", "Rising investment banker", "你读完了书，进了一家投行，第一年就被派去见最难谈的客户。老板问你怎么不紧张，你说：「赛点都救过了。」", "You finish your degree and join an investment bank. In your first year they send you to the toughest client. Your boss asks why you're not nervous. \"I've saved match points,\" you say.", "你一边读金融，一边在投行实习。熬夜和抗压，你比谁都熟", "You're studying finance and interning at a bank. Late nights and pressure are nothing new to you"]
};
S.PCOACH = [["{p} 今年 {a} 岁，世界第 {k}。第一次训练，你喂了两个小时的球，对方终于忍不住问：「什么时候开始？」你说：「已经开始了。」", "{p} is {a} and No. {k} in the world. At the first practice you feed balls for two hours. \"When do we start?\" {p} finally asks. \"We already have,\" you say."],
  ["{p} 今年 {a} 岁。记者问为什么请你，{p} 说：「那些比赛，我看过的次数可能比本人还多。」", "{p} is {a}. Asked why it had to be you, {p} says: \"I've probably watched those matches more often than the person who played them.\""]];
S.WHYC = { met: ["因为你们交手过 {t} 次，每次赛后 {p} 都会来问你问题", "because you met {t} times on tour, and {p} came to you with questions after every one"], poster: ["因为 {p} 小时候的房间里，贴的是你的海报", "because {p} grew up with your poster on the bedroom wall"], exp: ["因为 {p} 的团队想找一个走过弯路的人", "because {p}'s team wanted someone who had taken the long way"], cross: ["因为 {p} 在采访里说过，最想请的教练就是你", "because {p} once said in an interview that you'd be the dream coach"],
  first: ["因为 {p} 还没拿过大满贯，想在退役前请你帮忙再试一次", "because {p} has never won a Slam and wants your help for one last try"], again: ["因为 {p} 想在退役前再赢一次大满贯，第一个想到的人是你", "because {p} wants one more Slam before retiring, and thought of you first"] };
S.SIDE = {
  pcoach: ["{p} 的训练你每周去看两次", "Twice a week you drop in on {p}'s practice"], ucoach: ["母校每年开学，都请你回去带第一堂训练课", "Every fall your old college has you back to run the first practice"],
  academy: ["网球学院还开着，你每个月回去上一堂课", "The academy is still running, and you teach there once a month"], coach: ["空下来的时候，你在自己的训练中心带几个年轻人", "In your spare time you coach a few youngsters at your training center"], rcoach: ["{p} 偶尔会打电话来，请你看看录像", "{p} still calls now and then to have you look at some video"], museum: ["你的网球博物馆周末照常开门", "Your tennis museum still opens at weekends"], giver: ["你的基金继续运转，累计捐出 {d}", "Your foundation carries on; it has given away {d} so far"], owner: ["你还是那站赛事的股东，每年比赛周都在", "You still co-own the tournament and never miss the week"], vc: ["你投了几家刚起步的科技公司，每周听他们报一次进展", "You've backed a few young tech companies and hear from them every week"],
  investor: ["你帮几位年轻球员打理合同", "You help a few young players with their contracts"], banker: ["有几位运动员请你帮忙打理积蓄", "A few athletes have you look after their savings"], travel: ["剩下的时间，你去逛以前没空逛的城市", "The rest of the time you're seeing the cities you never had time for"], captain: ["团体赛期间，你是国家队的队长", "During team events you captain the national team"], mic: ["大满贯期间，你会去解说席坐两周", "During the Slams you spend two weeks in the commentary booth"], dcoach: ["有双打组合请你做顾问", "A doubles team has you on as an adviser"], club: ["周末你在社区球场教孩子打球", "At weekends you teach kids at the community courts"], director: ["家乡那站赛事请你当顾问", "Your home tournament has you on as an adviser"], brand: ["你的联名系列每年出一款新鞋", "Your signature line releases a new shoe every year"], band: ["每个星期四，你和乐队排练", "Every Thursday is band practice"], inn: ["海边的房子，你留了几间给朋友住", "You keep a few rooms by the sea for friends"], golf: ["你的高尔夫差点已经降到个位数", "Your golf handicap is down to single digits"], book: ["你的第一本童书快写完了", "Your first children's book is nearly finished"]
};
S.HOME = [["爸妈家的客厅里，还摆着你 12 岁那年的第一支球拍。妈妈每个星期都会把它擦一遍。", "Your first racket, from when you were 12, still has its place in your parents' living room. Your mom dusts it every week."],
  ["妈妈把你历年的比赛证件挂满了一整面墙。有客人来，她会从第一张开始讲起。", "Your mom has covered a whole wall with your old player badges. When guests come, she starts with the first one."],
  ["你每个星期天回家吃饭，爸爸还是会问：「今天练球了吗？」问完，给你多盛一碗汤。", "You have dinner at home every Sunday. \"Did you practice today?\" your dad still asks, and then gives you a second bowl of soup."],
  ["今年爸爸过生日，你终于在家。以前他总说「不重要」，这一次，他许愿许了很久。", "This year you're finally home for your dad's birthday. He always used to say it didn't matter. This time he takes a very long time to make his wish."]];
S.HOME_KID2 = ["爸妈每个周末都来陪孩子。爸爸翻出了你小时候的球网，三个人在院子里打得满头大汗。", "Your parents come to see your child every weekend. Your dad has dug out the little net you had as a kid, and the three of you play in the yard until everyone's out of breath."];
S.HOME_KID = ["爸妈每个周末都来看孩子。妈妈说，{k2}抓东西的样子，和你小时候一模一样。", "Your parents come to see your child every weekend. Your mom says {k2} grabs things exactly the way you did."];
S.LOVE_END = {
  rom: ["每天傍晚，你和 {s} 都会出门散步。{h}说，以前总是在机场等你，现在终于可以一起出门，再一起回家。", "Every evening you and {s} go for a walk. {He} used to wait for you at airports, {he} says. Now you leave together and come home together."],
  low: ["你和 {s} 在一条安静的街上安了家。谁先到家谁做饭，你总是想办法先到家。", "You and {s} have made a home on a quiet street. Whoever gets back first cooks, and you always find a way to get back first."],
  free: ["以前要翻好几遍日程表，才能凑出一顿晚饭。现在你和 {s} 每天都一起吃，常常吃到菜都凉了，话还没说完。", "It used to take several looks at the calendar to find one free dinner. Now you and {s} eat together every night, and the food goes cold before you run out of things to say."],
  ch: ["你和 {s} 把两个人的奖杯放在一起，柜子放不下，有几座用来插花。有人问家里谁打得更好，你们异口同声：「我。」说完，都笑了。", "You and {s} put your trophies together and ran out of shelves, so a few now hold flowers. Asked who's the better player, you both answer at once: \"Me.\" Then you both laugh."],
  dating: ["你和 {s} 还在一起。没有了赛历，你们第一次在同一个地方，一起看完了春夏秋冬。", "You and {s} are still together. With no tour schedule, you spend all four seasons in one place for the first time."],
  past: ["你偶尔会想起一起走过一段的人。听说大家都过得很好，你也是。", "Now and then you think of the people who walked part of the way with you. You hear they're all doing well. So are you."],
  kid: ["每天放学，都是你去接孩子。{k2}拉着你的手跟同学介绍：「这是我{m}，以前打球的。」你听过很多次入场介绍，最喜欢这一句。", "You pick your child up from school every day. \"This is my {m}. My {m} used to play tennis,\" {k2} tells the other kids, holding your hand. You've had plenty of on-court introductions. This is your favorite."],
  baby: [["退役后的第二年，你们的{d}出生了。你抱着{k2}在客厅走到天亮，比打一场决赛还累，心里却比捧起奖杯还高兴。", "Two years after you retire, your {d} is born. You walk the baby around the living room until sunrise, more tired than after any final, and happier than with any trophy."],
    ["退役后的第二年，你们有了一个{d}。{k2}学会的第一个字是「球」。你坚持说，{k2}叫的明明是「{m}」。", "Two years after you retire, you have a {d}. The first word is \"ball\". You insist it was clearly \"{M}\"."],
    ["退役后的第二年，你们的{d}出生了。你把 12 岁那年的旧球衣找出来，给{k2}做了一条小毯子。", "Two years after you retire, your {d} is born. You dig out the shirt you wore at 12 and have it made into a little blanket."]],
  pet: [["小狗{a}老了，还是喜欢把球藏到你的枕头底下。", "Your dog {a} is getting old and still hides tennis balls under your pillow."], ["橘猫{a}再也不用往行李箱里躺了，现在它睡在你们中间。", "{a} the cat no longer has to curl up in your suitcase. These days the spot between the two of you is taken."], ["客厅那盆龟背竹已经比你高了，又开了新叶。", "The monstera in the living room is taller than you now, with another new leaf on the way."], ["鹦鹉{a}又学会了一句新的话，每天早上对着你们喊：「吃饭了！」", "{a} the parrot has learned something new to shout at you both every morning: \"Breakfast!\""]]
};
S.COACH_GO = {
  poach: [["{n} 被 {p} 挖走了。{h}把那本记满你打球习惯的笔记留在了桌上：「这本我不能带过去。」", "{p} has hired {n} away from you. {H} leaves the notebook full of your habits on the table: \"This one doesn't come with me.\""],
    ["{p} 开出了双倍的价钱，{n} 走了。最后一次训练，{h}比平时多喂了你一筐球。", "{p} offers double, and {n} goes. At your last practice {h} feeds you one extra basket of balls."],
    ["你是从新闻里知道的：{n} 成了 {p} 的教练。半夜{h}发来消息：「对不起，应该先告诉你。」", "You find out from the news: {n} is now coaching {p}. In the middle of the night a message arrives: \"Sorry. You should have heard it from me.\""]],
  school: [["{n} 要回{c}开一所网球学校了。{h}说：「等你退役，来给孩子们上第一课。」", "{n} is going back to {c} to open a tennis school. \"When you retire,\" {h} says, \"come and teach the first class.\""],
    ["{n} 在{c}买下了四片旧球场，要自己刷漆，教孩子打球。你送了{i}一整车的球。", "{n} has bought four old courts in {c} and plans to paint them and teach kids. You send {i} a truckload of balls."]],
  retire: [["{n} 说{h}要退休了。{h}把跟了自己三十年的秒表放进你的球包：「以后你自己掐时间。」", "{n} is retiring. {H} drops the stopwatch {h} has used for thirty years into your bag: \"From now on, you keep the time.\""],
    ["{n} 退休了，说想试试不看比分的日子。第一个周末，{h}就发来消息问你比分。", "{n} retires to find out what life is like without checking scores. The first weekend, {h} texts to ask yours."]],
  win: ["你赢了 {p}。{n} 坐在对面的包厢里，没有鼓掌，只朝你轻轻点了点头。", "You beat {p}. {n}, sitting in the other box, doesn't clap. Just a small nod in your direction."],
  lose: ["你输给了 {p}，每一次变线都被提前猜到。{n} 坐在对面的包厢里，低头看着自己的手。", "You lose to {p}, who seems to know every shot before you hit it. In the other box, {n} keeps {s} eyes on the floor."],
  visit: ["你去{c}看了 {n} 的网球学校。墙上贴着你的照片，孩子们排着队来问你，{h}讲的那些故事是不是真的。", "You visit {n}'s tennis school in {c}. Your photo is on the wall, and the kids line up to ask whether the stories are true."]
};
S.COACH_BACK = {
  me: ["{n} 回来了。{h}只提了一个条件：「这次，换我来说什么时候结束。」", "{n} is back, on one condition: \"This time I decide when it's over.\""],
  poach: ["{n} 回来了。那本记满你打球习惯的笔记，你一直替{h}留着，还接着往下写了半本。", "{n} is back. You kept the notebook of your habits, and you've filled in another half of it yourself."],
  rest: ["{n} 回来了，晒黑了一圈。{h}站在场边看你打了十分钟，说：「手肘，还是老毛病。」", "{n} is back, with a tan. Ten minutes of watching from the side of the court, and then: \"The elbow. Same old habit.\""],
  rise: ["{n} 回来了。{h}带 {p} 拿过大满贯，如今谁都想请。{h}说：「我们还有一件事没做完。」", "{n} is back. After winning a Slam with {p}, everyone wants {n}'s number. \"You and I,\" {h} says, \"have unfinished business.\""]
};
S.COACH_NEWS = {
  star: [["你以前的教练 {n} 带着 {p} 拿下了大满贯，记者们开始叫{h}「名帅」。你发了一句恭喜，{h}秒回：「你的正手练了没有？」", "{n}, your old coach, has just won a Slam with {p}, and the press is saying \"star coach\". You send congratulations. The reply is instant: \"Have you been working on that forehand?\""],
    ["{p} 捧起大满贯奖杯，镜头扫过包厢，你一眼认出了 {n}。当年{h}带你的时候，还没有人认识{h}。", "{p} lifts the Slam trophy, the camera pans across the box, and you recognize {n} at once. Back when {h} was coaching you, nobody knew that face."]],
  hop: [["{n} 离开了 {b}，又去了 {p} 的团队。网友把{h}带过的球员列了一张表，比有些球员的赛程还满。", "{n} has left {b} and joined {p}. Fans make a list of every player the coach has worked with. It's busier than some players' schedules."],
    ["{n} 又换了东家：上一站 {b}，这一站 {p}。有人问{h}最难带的是谁，{h}说了你的名字，说完笑了。", "{n} is on the move again: first {b}, now {p}. Asked who was the hardest to coach, {h} says your name, and smiles."]]
};
S.COACH_SAY_OWN = [["决赛前一晚睡不着，就给我打电话。我当年也睡不着。", "Can't sleep the night before a final? Call me. I never could either."], ["当教练我是新手，打决胜盘我可不是。", "I'm new to coaching. I'm not new to deciding sets."], ["以前我研究你，是为了赢你。现在正好派上用场。", "I used to study you so I could beat you. Turns out that's useful now.", "met"],
  ["你赢我的那场，我到现在还记得。跟我说说，你当时在想什么？", "I still remember the match you won against me. Tell me, what were you thinking out there?", "won"], ["我知道怎么赢你，所以我也知道你该补哪里。", "I know how to beat you, so I also know what you need to fix.", "lost"]];
S.COACH_SAY = [["先别急着改技术。给我一个月，我先看明白你是怎么赢球的。", "No technical changes yet. Give me a month to understand how you win."], ["你的技术够用了，缺的是关键分上再坚决一点。", "Your technique is good enough. You just need to commit more on the big points."], ["我只有一个要求：哪里不舒服，第一时间告诉我。", "I have one rule: if anything hurts, I hear about it first."],
  ["赢的那些球大家都看过了，我想先聊聊你输的那几场。", "Everyone has seen the matches you won. I'd like to start with the ones you lost."], ["我带过天赋比你好的，但没几个像你这么不服输。", "I've coached players with more talent, but very few who hate losing as much as you do."], ["我不敢保证你拿冠军，但你每次上场，都会知道该怎么打。", "I can't promise you titles. I can promise you'll never walk on court without a plan."],
  ["你的二发太客气了，我们先从这里开始。", "Your second serve is far too polite. We'll start there.", "srvLow"], ["有这样的发球，你不该赢得这么累。", "With a serve like that, winning shouldn't be this much work.", "srvTop"], ["那场决赛我看了。你离冠军，没有你想的那么远。", "I watched that final. You're closer to a title than you think.", "lostFin"],
  ["从今天起，不用练得更多，要练得更聪明。", "From today we don't train more. We train smarter.", "vet"], ["你还年轻，不用每一场都急着证明自己。", "You're young. You don't have to prove yourself in every single match.", "young"], ["先不谈战术。这个星期，你去好好睡几觉。", "Forget tactics for now. This week, go and get some sleep.", "slump"],
  ["你已经拿过大满贯了。我们来研究怎么再拿一座。", "You've already won a Slam. Let's work out how to win another.", "champ"], ["单手反拍别改，我来教你怎么接高球。", "Keep the one-hander. I'll teach you how to handle the high ball.", "one"], ["左手球员的角度，你只用了一半。", "You're a lefty, and you're only using half of the angles that gives you.", "left"]];
S.COACH_TIP = {
  slide: ["赛季结束，经纪人把两年的排名写在一张纸上：去年第 {a}，今年第 {b}。经纪人问你：「要不要换一位教练试试？」", "The season is over. Your agent writes two rankings on a sheet of paper: No. {a} last year, No. {b} this year. \"Maybe it's time to try another coach?\""],
  agent: ["经纪人告诉你，最近有几位教练来打听过你。「{n} 带了你 {y}，也许该听听不一样的意见了。」", "Your agent says a few coaches have been asking about you. \"{n} has had you for {y}. Maybe it's time to hear a different voice.\""],
  home: ["休赛期回到家，妈妈犹豫了很久才开口：「{n} 人很好。可是今年看你打球，你好像不太开心。要不要换个教练？」", "Home for the off-season, Mom takes a long time to say it: \"{n} is a good person. But you didn't look happy on court this year. Have you thought about another coach?\""],
  o: [["换一位教练", "Hire a new coach", "你请 {n} 吃了顿饭，把话说清楚了。{h}说：「换个人教也好。以后比赛碰到，记得过来打个招呼。」", "You take {n} to dinner and say it straight. \"Someone new might be good for you,\" {h} says. \"Come and say hello when we meet at a tournament.\""],
    ["继续跟着 {n}", "Stay with {n}", "你把这件事告诉了 {n}。{h}说：「那明年我们多赢几场，让他们放心。」", "You tell {n} about it. \"Then let's win a few more next year,\" {h} says, \"and put their minds at ease.\""]]
};
S.COACH_TIP.stay2 = ["{n} 听说以后，第二天比平时早到了一个小时，带来一份重新写过的训练计划。", "{n} hears about it, turns up an hour early the next day, and brings a training plan rewritten from scratch."];
S.TRAIT = {
  slow: ["教练后来说，你一直是慢热的人：第一轮总让人捏一把汗，越往后打越像你自己。", "Your coach says it now: you were always a slow starter. First rounds were a worry, and the deeper you went, the more you looked like yourself."],
  quick: ["教练后来说，你一直是急性子：一上场就想把比赛打完，只有到了最后两轮，才学着等一等。", "Your coach says it now: you were always in a hurry. You wanted every match over quickly, and only in the last two rounds did you try to be patient."],
  big: ["教练后来说，你是为大场面准备的人：小比赛你会走神，中心球场的灯一亮，你就醒了。", "Your coach says it now: you were made for the big stage. Small events could lose your attention, but when the lights came on at center court you woke up."],
  stub: ["教练后来说，你一直很倔：对手越强，你越不肯输；反倒是本来该赢的球，让人操心。", "Your coach says it now: you were always stubborn. The stronger the opponent, the less you would give. It was the matches you were supposed to win that caused the worry."],
  calm: ["教练后来说，你一直很沉得住气：连输几场也照常吃饭、照常训练，然后就赢回来了。", "Your coach says it now: you never lost your calm. After a run of defeats you ate, slept and trained as usual, and then you started winning again."],
  fine: ["教练后来说，你一直很细心：越是要紧的比赛，你准备的笔记就越厚。", "Your coach says it now: you were always careful. The more a match mattered, the more pages of notes you brought to it."],
  lucky: ["你自己也承认，运气一直不错。", "And you admit it yourself: luck was usually on your side."],
  unlucky: ["你自己笑着说，运气好像总是差那么一点。", "And you say it with a smile: luck always seemed to be running a little late."]
};
S.SPENT = {
  trip: ["🌍 旅行回来，前几周输的那些球，好像没那么重要了。", "🌍 Back from the trip, those losses from a few weeks ago don't seem to matter so much."],
  watch: ["⌚ 腕表品牌的人说，看台上隔着二十排，他们先认出了你的表。", "⌚ The people from the watch brand say they recognized your watch from twenty rows up."],
  car: ["🏎 汽车品牌的人说，是你停在球场门口的那辆跑车，让他们想到了你。", "🏎 The people from the car brand say it was the sports car parked outside the courts that made them think of you."],
  museum: ["🏛 品牌方开会之前先去参观了你的博物馆，出来以后合同就谈得很顺。", "🏛 The brand's team visited your museum before the meeting. After that, the contract talks went smoothly."],
  court1: ["🎾 你资助的家乡球场传来消息：在那里练球的一个孩子，拿到了人生第一个冠军，奖杯放在球场的值班室里。", "🎾 News from the hometown court you paid for: a kid who trains there has won a first ever title. The trophy sits in the caretaker's office."],
  court2: ["🎾 当年在家乡球场练球的那个孩子，今年开始打职业比赛了。采访里说，自己用的第一筐球是你送的。", "🎾 The kid from your hometown court has started playing pro events. In an interview: \"The first basket of balls I ever used came from the player who paid for our court.\""],
  center: ["🏟 私人训练中心建好了：两片球场，一间康复室，灯开到几点由你说了算。以后你就在这里训练。", "🏟 Your own training center is ready: two courts, a recovery room, and the lights stay on as late as you like. This is your base from now on."]
};
S.COACH_BYE = [[" 想回家多陪陪孩子", " wants more time at home with the kids"], [" 带了你这些年，说想休息一阵", " is ready for a break after these years together"], [" 接下了家乡少年队的工作", " is taking over a youth team back home"], [" 说能教的都教给你了", " says there's nothing left to teach you"]];
S.AWARD = { player: ["年度最佳球员", "Player of the Year"], rookie: ["年度最佳新秀", "Newcomer of the Year"], rise: ["年度进步最快", "Most Improved Player"], back: ["年度最佳复出", "Comeback Player of the Year"], pair: ["年度最佳双打组合", "Doubles Team of the Year"], sport: ["体育精神奖", "Sportsmanship Award"] };
})();
