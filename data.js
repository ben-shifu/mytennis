(function(){
var TC = window.TC = window.TC || {};

TC.lang = window.TC_DEFAULT_LANG === "en" ? "en" : "zh";
TC.Z = function(zh, en){ return TC.lang === "en" && en !== undefined ? en : zh; };
TC.nm = function(o, f){ if(!o) return ""; f = f || "zh"; var e = o[f === "zh" ? "en" : f + "En"]; return TC.lang === "en" && e ? e : o[f]; };
TC.isEn = function(){ return TC.lang === "en"; };

var D = TC.DATA = {};

D.COUNTRIES = [
  { c:"CHN", zh:"中国", en:"China",     grp:"zh", m:1.4, fed:1.0, wM:5,  sM:0,    wF:9,  sF:0.1 },
  { c:"USA", zh:"美国", en:"United States",     grp:"en", m:1.5, fed:0.8, wM:12, sM:0.2,  wF:14, sF:0.3 },
  { c:"ESP", zh:"西班牙", en:"Spain",   grp:"es", m:1.0, fed:0.7, wM:7,  sM:0.35, wF:3,  sF:0 },
  { c:"ITA", zh:"意大利", en:"Italy",   grp:"it", m:1.1, fed:0.8, wM:9,  sM:0.35, wF:3,  sF:0.15 },
  { c:"FRA", zh:"法国", en:"France",     grp:"fr", m:1.1, fed:1.0, wM:10, sM:0,    wF:4,  sF:0 },
  { c:"GBR", zh:"英国", en:"Great Britain",     grp:"en", m:1.2, fed:0.9, wM:4,  sM:0.1,  wF:3,  sF:0.05 },
  { c:"GER", zh:"德国", en:"Germany",     grp:"de", m:1.1, fed:0.7, wM:4,  sM:0.25, wF:3,  sF:0 },
  { c:"AUS", zh:"澳大利亚", en:"Australia", grp:"en", m:1.0, fed:0.9, wM:6,  sM:0.1,  wF:3,  sF:0 },
  { c:"JPN", zh:"日本", en:"Japan",     grp:"ja", m:1.3, fed:0.8, wM:2,  sM:0,    wF:3,  sF:0 },
  { c:"KOR", zh:"韩国", en:"South Korea",     grp:"ko", m:1.0, fed:0.6, wM:0.5,sM:0,    wF:1,  sF:0 },
  { c:"CAN", zh:"加拿大", en:"Canada",   grp:"en", m:1.0, fed:0.8, wM:3,  sM:0.1,  wF:2,  sF:0.05 },
  { c:"SRB", zh:"塞尔维亚", en:"Serbia", grp:"sr", m:0.6, fed:0.6, wM:2,  sM:0.2,  wF:1,  sF:0 },
  { c:"ARG", zh:"阿根廷", en:"Argentina",   grp:"es", m:0.6, fed:0.6, wM:7,  sM:-0.05,wF:1,  sF:0 },
  { c:"BRA", zh:"巴西", en:"Brazil",     grp:"pt", m:0.8, fed:0.4, wM:2,  sM:0,    wF:1,  sF:0 },
  { c:"KAZ", zh:"哈萨克斯坦", en:"Kazakhstan", grp:"sr", m:0.5, fed:1.0, wM:2, sM:0,   wF:2,  sF:0.3 },
  { c:"IND", zh:"印度", en:"India",     grp:"in", m:1.0, fed:0.3, wM:0.5,sM:-0.1, wF:0.3,sF:-0.1 },
  { c:"TPE", zh:"中国台湾", en:"Chinese Taipei", grp:"zh", m:0.8, fed:0.4, wM:0.3,sM:-0.1, wF:0.8,sF:0 },
  { c:"HKG", zh:"中国香港", en:"Hong Kong, China", grp:"zh", m:0.8, fed:0.4, wM:0.2,sM:-0.2, wF:0.2,sF:-0.2 },
  { c:"SGP", zh:"新加坡", en:"Singapore",   grp:"en", m:0.8, fed:0.4, wM:0.1,sM:-0.3, wF:0.1,sF:-0.3 },
  { c:"NZL", zh:"新西兰", en:"New Zealand",   grp:"en", m:0.7, fed:0.5, wM:0.5,sM:0,    wF:0.5,sF:0 },
  { c:"RUS", zh:"俄罗斯", en:"Russia",   grp:"sr", m:0.6, fed:0.6, wM:6,  sM:0.25, wF:10, sF:0.25, npc:true },
  { c:"CZE", zh:"捷克", en:"Czechia",     grp:"cz", m:0.7, fed:0.7, wM:4,  sM:0.1,  wF:8,  sF:0.2,  npc:true },
  { c:"POL", zh:"波兰", en:"Poland",     grp:"cz", m:0.8, fed:0.6, wM:1,  sM:0.15, wF:2,  sF:0.35, npc:true },
  { c:"UKR", zh:"乌克兰", en:"Ukraine",   grp:"sr", m:0.5, fed:0.4, wM:0.5,sM:0,    wF:5,  sF:0.1,  npc:true },
  { c:"BLR", zh:"白俄罗斯", en:"Belarus", grp:"sr", m:0.5, fed:0.5, wM:0.5,sM:0,    wF:3,  sF:0.35, npc:true },
  { c:"NED", zh:"荷兰", en:"Netherlands",     grp:"nl", m:0.9, fed:0.6, wM:3,  sM:0,    wF:1,  sF:0,    npc:true },
  { c:"BEL", zh:"比利时", en:"Belgium",   grp:"nl", m:0.8, fed:0.6, wM:2,  sM:0,    wF:2,  sF:0,    npc:true },
  { c:"NOR", zh:"挪威", en:"Norway",     grp:"no", m:0.9, fed:0.6, wM:1,  sM:0.15, wF:0.3,sF:0,    npc:true },
  { c:"DEN", zh:"丹麦", en:"Denmark",     grp:"no", m:0.9, fed:0.6, wM:1,  sM:0.15, wF:1,  sF:0,    npc:true },
  { c:"GRE", zh:"希腊", en:"Greece",     grp:"gr", m:0.7, fed:0.4, wM:1,  sM:0.1,  wF:1,  sF:0,    npc:true },
  { c:"CHI", zh:"智利", en:"Chile",     grp:"es", m:0.5, fed:0.6, wM:3,  sM:-0.05,wF:0.3,sF:0,    npc:true },
  { c:"POR", zh:"葡萄牙", en:"Portugal",   grp:"pt", m:0.6, fed:0.4, wM:2,  sM:0,    wF:0.3,sF:0,    npc:true },
  { c:"CRO", zh:"克罗地亚", en:"Croatia", grp:"sr", m:0.6, fed:0.6, wM:1,  sM:0.05, wF:1,  sF:0,    npc:true },
  { c:"SUI", zh:"瑞士", en:"Switzerland",     grp:"de", m:1.0, fed:0.7, wM:1,  sM:0.05, wF:2,  sF:0,    npc:true },
  { c:"AUT", zh:"奥地利", en:"Austria",   grp:"de", m:0.9, fed:0.6, wM:1,  sM:0,    wF:0.5,sF:0,    npc:true },
  { c:"HUN", zh:"匈牙利", en:"Hungary",   grp:"cz", m:0.6, fed:0.4, wM:2,  sM:0,    wF:0.5,sF:0,    npc:true },
  { c:"ROU", zh:"罗马尼亚", en:"Romania", grp:"sr", m:0.6, fed:0.4, wM:0.5,sM:0,    wF:3,  sF:0,    npc:true },
  { c:"LAT", zh:"拉脱维亚", en:"Latvia", grp:"sr", m:0.5, fed:0.4, wM:0.3,sM:0,    wF:1,  sF:0.05, npc:true },
  { c:"TUN", zh:"突尼斯", en:"Tunisia",   grp:"fr", m:0.5, fed:0.3, wM:0.3,sM:0,    wF:0.5,sF:0.1,  npc:true },
  { c:"COL", zh:"哥伦比亚", en:"Colombia", grp:"es", m:0.5, fed:0.3, wM:0.5,sM:0,    wF:1,  sF:0,    npc:true },
  { c:"SWE", zh:"瑞典", en:"Sweden",     grp:"no", m:0.9, fed:0.6, wM:0.5,sM:0,    wF:0.5,sF:0,    npc:true },
  { c:"PHI", zh:"菲律宾", en:"Philippines",   grp:"ph", m:1.4, fed:0.4, wM:0.2,sM:-0.2, wF:0.3,sF:0,    npc:true, rare:true },
  { c:"INA", zh:"印度尼西亚", en:"Indonesia", grp:"id", m:1.3, fed:0.4, wM:0.2,sM:-0.3, wF:0.3,sF:-0.1, npc:true, rare:true },
  { c:"THA", zh:"泰国", en:"Thailand",     grp:"th", m:1.1, fed:0.5, wM:0.3,sM:-0.2, wF:0.5,sF:-0.1, npc:true, rare:true },
  { c:"VIE", zh:"越南", en:"Vietnam",     grp:"vi", m:1.1, fed:0.4, wM:0.2,sM:-0.2, wF:0.1,sF:-0.3, npc:true, rare:true },
  { c:"MEX", zh:"墨西哥", en:"Mexico",   grp:"es", m:1.1, fed:0.4, wM:0.5,sM:-0.1, wF:0.5,sF:-0.1, npc:true },
  { c:"TUR", zh:"土耳其", en:"Turkey",   grp:"tr", m:1.0, fed:0.6, wM:0.5,sM:-0.1, wF:0.6,sF:0,    npc:true },
  { c:"EGY", zh:"埃及", en:"Egypt",     grp:"ar", m:0.9, fed:0.4, wM:0.2,sM:-0.2, wF:0.3,sF:-0.1, npc:true, rare:true },
  { c:"NGR", zh:"尼日利亚", en:"Nigeria", grp:"ng", m:1.0, fed:0.3, wM:0.1,sM:-0.3, wF:0.1,sF:-0.3, npc:true, rare:true },
  { c:"PAK", zh:"巴基斯坦", en:"Pakistan", grp:"in", m:1.0, fed:0.3, wM:0.1,sM:-0.3, wF:0.05,sF:-0.3, npc:true, rare:true },
  { c:"BUL", zh:"保加利亚", en:"Bulgaria", grp:"sr", m:0.6, fed:0.4, wM:0.5,sM:0.05, wF:0.5,sF:0,    npc:true },
  { c:"GEO", zh:"格鲁吉亚", en:"Georgia", grp:"ru", m:0.5, fed:0.4, wM:0.3,sM:0,    wF:0.3,sF:0,    npc:true },
  { c:"ISR", zh:"以色列", en:"Israel",   grp:"he", m:0.8, fed:0.5, wM:0.3,sM:0,    wF:0.3,sF:0,    npc:true },
  { c:"LTU", zh:"立陶宛", en:"Lithuania",   grp:"lv", m:0.5, fed:0.4, wM:0.3,sM:0,    wF:0.2,sF:0,    npc:true },
  { c:"EST", zh:"爱沙尼亚", en:"Estonia", grp:"lv", m:0.5, fed:0.4, wM:0.1,sM:0,    wF:0.3,sF:0.05, npc:true },
  { c:"MON", zh:"摩纳哥", en:"Monaco",   grp:"fr", m:1.0, fed:0.6, wM:0.1,sM:0,    wF:0.05,sF:0,   npc:true, rare:true },
  { c:"CYP", zh:"塞浦路斯", en:"Cyprus", grp:"gr", m:0.6, fed:0.4, wM:0.1,sM:0,    wF:0.1,sF:0,    npc:true, rare:true },
  { c:"PER", zh:"秘鲁", en:"Peru",     grp:"es", m:0.7, fed:0.3, wM:0.3,sM:-0.1, wF:0.2,sF:-0.1, npc:true },
  { c:"ECU", zh:"厄瓜多尔", en:"Ecuador", grp:"es", m:0.6, fed:0.3, wM:0.3,sM:-0.1, wF:0.1,sF:-0.1, npc:true },
  { c:"URU", zh:"乌拉圭", en:"Uruguay",   grp:"es", m:0.6, fed:0.3, wM:0.2,sM:-0.1, wF:0.1,sF:-0.1, npc:true }
];

D.NAMES = {
  zh:{ cjk:true,
       m:["子恒","浩然","宇轩","一鸣","嘉言","博文","俊熙","天朗","思远","明哲","晨阳","泽宇","子墨","景行","奕辰","沐阳","皓轩","承泽","书恒","弘毅","睿哲","亦舟"],
       f:["欣怡","子衿","雨桐","诗琪","梓萱","可欣","一诺","佳怡","思彤","若曦","婉清","语嫣","安然","书瑶","静姝","沐晴","以宁","芷若","梦琪","晓萌","心悦","舒窈"],
       l:["王","李","张","刘","陈","杨","赵","黄","周","吴","徐","孙","马","朱","胡","郭","林","何","高","罗","郑","梁","谢","宋","唐","许","韩","冯","邓","曹","彭","曾"],
       mR:["Ziheng","Haoran","Yuxuan","Yiming","Jiayan","Bowen","Junxi","Tianlang","Siyuan","Mingzhe","Chenyang","Zeyu","Zimo","Jingxing","Yichen","Muyang","Haoxuan","Chengze","Shuheng","Hongyi","Ruizhe","Yizhou"],
       fR:["Xinyi","Zijin","Yutong","Shiqi","Zixuan","Kexin","Yinuo","Jiayi","Sitong","Ruoxi","Wanqing","Yuyan","Anran","Shuyao","Jingshu","Muqing","Yining","Zhiruo","Mengqi","Xiaomeng","Xinyue","Shuyao"],
       lR:["Wang","Li","Zhang","Liu","Chen","Yang","Zhao","Huang","Zhou","Wu","Xu","Sun","Ma","Zhu","Hu","Guo","Lin","He","Gao","Luo","Zheng","Liang","Xie","Song","Tang","Xu","Han","Feng","Deng","Cao","Peng","Zeng"] },
  en:{ m:["Jack","Liam","Noah","Ethan","Mason","Lucas","Oliver","Henry","Owen","Ryan","Tyler","Caleb","Miles","Grant","Logan","Wyatt","Connor","Dylan","Brandon","Cole","Hunter","Reid"],
       f:["Emma","Olivia","Ava","Mia","Chloe","Grace","Ella","Lily","Zoe","Ruby","Hannah","Claire","Maya","Nora","Paige","Sienna","Harper","Quinn","Brooke","Tessa","Avery","Jenna"],
       l:["Walker","Bennett","Hayes","Carter","Brooks","Foster","Reed","Parker","Coleman","Hughes","Ward","Ellis","Porter","Shaw","Mitchell","Turner","Collins","Morgan","Fletcher","Barnes","Dawson","Holland","Kendall","Sutton"] },
  es:{ m:["Mateo","Pablo","Diego","Álvaro","Hugo","Javier","Sergio","Marcos","Tomás","Iker","Joaquín","Martín","Nicolás","Santiago","Gonzalo","Bruno","Adrián","Rodrigo","Facundo","Ignacio"],
       f:["Lucía","Sofía","Paula","Carmen","Elena","Alba","Marta","Irene","Noelia","Valeria","Martina","Julieta","Camila","Ainhoa","Claudia","Nerea","Rocío","Florencia","Agustina","Catalina"],
       l:["García","Romero","Navarro","Torres","Ruiz","Ortega","Delgado","Castillo","Vidal","Molina","Herrera","Medina","Iglesias","Serrano","Cabrera","Aguirre","Benítez","Pereyra","Fuentes","Rojas","Sosa","Cortés"] },
  it:{ m:["Lorenzo","Matteo","Andrea","Riccardo","Tommaso","Davide","Luca","Federico","Edoardo","Pietro","Alessio","Gabriele","Leonardo","Simone","Filippo","Nicolò","Mattia","Giacomo"],
       f:["Giulia","Sara","Chiara","Martina","Aurora","Elisa","Alice","Beatrice","Ginevra","Noemi","Sofia","Gaia","Francesca","Ludovica","Arianna","Camilla","Bianca","Vittoria"],
       l:["Ferri","Galli","Conti","Ricci","Marino","Greco","Bruno","Rinaldi","Fontana","Moretti","Colombo","Mancini","Lombardi","Barbieri","Testa","Pellegrini","Caruso","Ferraro","Gentile","Vitale"] },
  fr:{ m:["Hugo","Arthur","Louis","Théo","Jules","Gabriel","Raphaël","Nathan","Bastien","Rémi","Adrien","Clément","Maxime","Quentin","Lucas","Antoine","Corentin","Valentin"],
       f:["Léa","Chloé","Manon","Camille","Inès","Jade","Louise","Clara","Margaux","Elise","Océane","Lucie","Pauline","Juliette","Anaïs","Mathilde","Romane","Capucine"],
       l:["Lefèvre","Moreau","Girard","Fontaine","Roux","Mercier","Blanc","Garnier","Chevalier","Perrin","Faure","Rousseau","Lambert","Bonnet","Dupuis","Marchand","Leclerc","Gauthier","Renaud","Arnaud"] },
  de:{ m:["Lukas","Felix","Jonas","Maximilian","Leon","Paul","Niklas","Tim","Moritz","Jannis","Fabian","Tobias","Florian","Dominik","Sebastian","Matthias","Julian","Simon"],
       f:["Lena","Hannah","Lea","Anna","Marie","Laura","Johanna","Clara","Greta","Frieda","Mia","Sophie","Emilia","Katharina","Nina","Theresa","Jana","Luisa"],
       l:["Becker","Hoffmann","Schulz","Wagner","Krüger","Richter","Wolf","Neumann","Brandt","Vogel","Schröder","Hartmann","Lange","Werner","Frank","Kaiser","Fuchs","Weber","Huber","Gruber"] },
  ja:{ cjk:true,
       m:["翔太","大翔","悠真","莲","阳斗","飒太","海斗","陆","隼人","大辉","拓海","健太","优真","翔","亮太","和树","直树","瑛太","奏","凌"],
       f:["结衣","阳菜","咲良","美绪","葵","凛","七海","心春","美咲","彩花","优奈","芽依","遥","沙希","明里","真奈","日向","枫","纱英","千寻"],
       l:["佐藤","铃木","高桥","田中","伊藤","山本","中村","小林","加藤","吉田","山田","佐佐木","松本","井上","木村","林","清水","森","池田","桥本","石川","前田","藤原","冈田","长谷川","村上","坂本","青木"],
       mR:["Shota","Hiroto","Yuma","Ren","Haruto","Sota","Kaito","Riku","Hayato","Daiki","Takumi","Kenta","Yuma","Sho","Ryota","Kazuki","Naoki","Eita","Kanade","Ryo"],
       fR:["Yui","Hina","Sakura","Mio","Aoi","Rin","Nanami","Koharu","Misaki","Ayaka","Yuna","Mei","Haruka","Saki","Akari","Mana","Hinata","Kaede","Sae","Chihiro"],
       lR:["Sato","Suzuki","Takahashi","Tanaka","Ito","Yamamoto","Nakamura","Kobayashi","Kato","Yoshida","Yamada","Sasaki","Matsumoto","Inoue","Kimura","Hayashi","Shimizu","Mori","Ikeda","Hashimoto","Ishikawa","Maeda","Fujiwara","Okada","Hasegawa","Murakami","Sakamoto","Aoki"] },
  ko:{ cjk:true,
       m:["敏俊","瑞俊","智浩","道允","夏俊","俊英","贤宇","在元","成敏","泰阳","宇镇","东贤","承佑","志勋","民赫","昌浩"],
       f:["瑞妍","智友","夏恩","敏书","允儿","秀彬","艺珍","多恩","娜妍","智敏","采元","素妍","惠珍","恩惠","佳仁","贤珠"],
       l:["金","李","朴","崔","郑","姜","赵","尹","张","林","韩","吴","徐","申","权","黄","安","宋","全","洪"],
       mR:["Min-jun","Seo-jun","Ji-ho","Do-yun","Ha-jun","Jun-young","Hyun-woo","Jae-won","Sung-min","Tae-yang","Woo-jin","Dong-hyun","Seung-woo","Ji-hoon","Min-hyuk","Chang-ho"],
       fR:["Seo-yeon","Ji-woo","Ha-eun","Min-seo","Yoon-a","Su-bin","Ye-jin","Da-eun","Na-yeon","Ji-min","Chae-won","So-yeon","Hye-jin","Eun-hye","Ga-in","Hyun-joo"],
       lR:["Kim","Lee","Park","Choi","Jung","Kang","Cho","Yoon","Jang","Lim","Han","Oh","Seo","Shin","Kwon","Hwang","Ahn","Song","Jeon","Hong"] },
  ru:{ m:["Dmitri","Ivan","Mikhail","Alexei","Artem","Kirill","Nikita","Andrei","Pavel","Sergei","Roman","Egor","Maxim","Ilya","Denis","Timur","Yaroslav","Gleb"],
       f:["Daria","Anastasia","Sofia","Elena","Vera","Polina","Ekaterina","Alina","Valeria","Kseniya","Anna","Maria","Yulia","Veronika","Diana","Arina","Viktoria","Liudmila"],
       l:{ m:["Volkov","Sokolov","Orlov","Kuznetsov","Lebedev","Morozov","Novikov","Pavlov","Fedorov","Semenov","Egorov","Belov","Karpov","Zaitsev","Vinogradov","Kovalenko","Shevchuk","Abdullaev"],
           f:["Volkova","Sokolova","Orlova","Kuznetsova","Lebedeva","Morozova","Novikova","Pavlova","Fedorova","Semenova","Egorova","Belova","Karpova","Zaitseva","Vinogradova","Kovalenko","Shevchuk","Abdullaeva"] } },
  sr:{ m:["Nikola","Luka","Stefan","Marko","Filip","Bogdan","Dušan","Miloš","Nemanja","Vuk","Ivan","Petar","Mateo","Dino"],
       f:["Ana","Milica","Jelena","Teodora","Katarina","Mila","Sara","Nina","Petra","Lucija","Iva","Tara","Dora","Ema"],
       l:["Petrović","Jovanović","Ilić","Marković","Pavlović","Nikolić","Stojanović","Đorđević","Kovačević","Horvat","Babić","Marić","Jurić","Perić","Knežević","Lukić"] },
  cz:{ m:["Jakub","Tomáš","Jiří","Ondřej","Vojtěch","Lukáš","Matěj","Adam","Filip","David","Dominik","Štěpán"],
       f:["Karolína","Barbora","Markéta","Tereza","Lucie","Kristýna","Eliška","Veronika","Klára","Linda","Natálie","Adéla"],
       l:{ m:["Novák","Dvořák","Svoboda","Černý","Procházka","Kučera","Veselý","Horák","Němec","Marek","Pokorný","Hájek"],
           f:["Nováková","Dvořáková","Svobodová","Černá","Procházková","Kučerová","Veselá","Horáková","Němcová","Marková","Pokorná","Hájková"] } },
  pl:{ m:["Hubert","Kamil","Jakub","Kacper","Mateusz","Bartosz","Michał","Szymon","Piotr","Wojciech","Maciej","Krzysztof"],
       f:["Magdalena","Natalia","Kinga","Zuzanna","Agnieszka","Weronika","Aleksandra","Julia","Oliwia","Martyna","Maja","Katarzyna"],
       l:{ m:["Kowalski","Nowak","Wiśniewski","Zieliński","Lewandowski","Kamiński","Wójcik","Kaczmarek","Mazur","Krawczyk","Dąbrowski","Pawlak"],
           f:["Kowalska","Nowak","Wiśniewska","Zielińska","Lewandowska","Kamińska","Wójcik","Kaczmarek","Mazur","Krawczyk","Dąbrowska","Pawlak"] } },
  hu:{ m:["Bence","Máté","Levente","Dávid","Márton","Zsombor","Balázs","Ádám","Gergő","Botond"],
       f:["Réka","Anna","Dóra","Fanni","Lili","Zsófia","Hanna","Eszter","Boglárka","Panna"],
       l:["Horváth","Nagy","Kovács","Szabó","Tóth","Varga","Kiss","Molnár","Farkas","Balogh","Papp","Takács"] },
  ro:{ m:["Andrei","Mihai","Alexandru","Ștefan","Radu","Cristian","Vlad","Bogdan","Victor","Gabriel"],
       f:["Ioana","Andreea","Elena","Maria","Irina","Bianca","Simona","Ana","Gabriela","Raluca"],
       l:["Popescu","Ionescu","Dumitru","Stoica","Constantin","Munteanu","Stan","Rusu","Matei","Lungu","Ene","Toma"] },
  lv:{ m:["Ernests","Roberts","Kārlis","Jānis","Mārtiņš","Artūrs"],
       f:["Jeļena","Anastasija","Līga","Diāna","Laura","Elza"],
       l:{ m:["Bērziņš","Kalniņš","Ozols","Liepiņš","Krūmiņš","Zariņš"], f:["Bērziņa","Kalniņa","Ozola","Liepiņa","Krūmiņa","Zariņa"] } },
  nl:{ m:["Daan","Bram","Ruben","Jesper","Wout","Thijs","Arne","Sem","Lars","Joris","Stijn","Pieter"],
       f:["Femke","Lotte","Elise","Noor","Fien","Saar","Lieke","Janne","Sanne","Anouk","Merel","Ilse"],
       l:["de Vries","Jansen","Peeters","Janssens","Visser","Bakker","Maes","Wouters","de Jong","Mertens","Smit","van Dijk","Claes","Willems"] },
  no:{ m:["Magnus","Erik","Henrik","Elias","Oskar","Mikkel","Sander","Emil","Viktor","Anton","Isak","Mathias"],
       f:["Ingrid","Freja","Astrid","Maja","Sofie","Ida","Nora","Linnea","Selma","Elin","Thea","Saga"],
       l:["Hansen","Johansen","Larsen","Nielsen","Berg","Lund","Dahl","Holm","Lindqvist","Andersson","Eriksen","Strand","Bakke","Sandberg"] },
  gr:{ m:["Nikos","Giorgos","Dimitris","Kostas","Petros","Yannis","Alexandros","Michalis"],
       f:["Eleni","Katerina","Sofia","Despina","Ioanna","Christina","Maria","Anna"],
       l:{ m:["Papadopoulos","Georgiou","Nikolaidis","Karalis","Vlachos","Dimou","Pappas","Oikonomou"], f:["Papadopoulou","Georgiou","Nikolaidou","Karali","Vlachou","Dimou","Pappa","Oikonomou"] } },
  pt:{ m:["Gabriel","Lucas","Thiago","Rafael","Pedro","Bruno","Caio","Enzo","João","Tiago","Gonçalo","Diogo"],
       f:["Beatriz","Mariana","Larissa","Camila","Júlia","Bianca","Lívia","Helena","Inês","Carolina","Leonor","Matilde"],
       l:["Silva","Souza","Costa","Oliveira","Almeida","Ribeiro","Carvalho","Rocha","Ferreira","Santos","Pereira","Martins","Lopes","Mendes"] },
  ar:{ m:["Malek","Aziz","Moez","Skander","Youssef","Karim","Amine","Walid"],
       f:["Ons","Amira","Yasmine","Salma","Nour","Lina","Ines","Rania"],
       l:["Ben Salem","Trabelsi","Gharbi","Jaziri","Mansour","Bouzid","Hamdi","Chaabane"] },
  ph:{ m:["Miguel","Rafael","Joshua","Carlo","Paolo","Gabriel","Francis","Jericho","Enzo","Luis"],
       f:["Alexandra","Bianca","Andrea","Sofia","Patricia","Kathleen","Nicole","Angela","Camille","Jasmine"],
       l:["Santos","Reyes","Cruz","Bautista","Garcia","Mendoza","Villanueva","Aquino","Dela Cruz","Ramos","Castillo","Navarro"] },
  id:{ m:["Rizky","Aditya","Bima","Fajar","Dimas","Gilang","Arif","Bayu","Reza","Yoga"],
       f:["Ayu","Putri","Dewi","Sari","Nadia","Aldila","Priska","Indah","Rani","Tiara"],
       l:["Pratama","Saputra","Wijaya","Santoso","Hidayat","Kusuma","Siregar","Nugroho","Halim","Gunawan"] },
  th:{ m:["Krit","Nattapong","Wishaya","Thanakorn","Phuwadol","Kittipat","Sarawut","Chanin"],
       f:["Ploy","Mananchaya","Peangtarn","Lanlana","Supapitch","Nudnida","Kanyapat","Pimrada"],
       l:["Srisuk","Wongsawat","Chaiyaporn","Thongchai","Rattanakul","Sukprasert","Boonmee","Kaewkong"] },
  vi:{ m:["Minh","Hoang","Quang","Tuan","Duc","Khanh","Long","Phuc"],
       f:["Linh","Mai","Trang","Huong","Thao","Ngoc","Lan","Vy"],
       l:["Nguyen","Tran","Le","Pham","Hoang","Vu","Dang","Bui","Do","Ly"] },
  tr:{ m:["Emre","Cem","Mert","Can","Burak","Kerem","Altug","Efe"],
       f:["Zeynep","Elif","Ayla","Selin","Defne","Ipek","Melis","Berfu"],
       l:["Yilmaz","Kaya","Demir","Sahin","Celik","Yildiz","Aydin","Ozturk","Arslan","Dogan"] },
  ng:{ m:["Chidi","Emeka","Tunde","Segun","Ifeanyi","Kunle"],
       f:["Ngozi","Amaka","Funke","Chioma","Adaeze","Yetunde"],
       l:["Okafor","Adeyemi","Okonkwo","Balogun","Eze","Olawale","Nwosu","Ibrahim"] },
  he:{ m:["Yonatan","Itai","Noam","Daniel","Amit","Ariel"],
       f:["Noa","Shira","Maya","Tamar","Lina","Yael"],
       l:["Cohen","Levi","Mizrahi","Peretz","Friedman","Shapiro","Ben-David","Katz"] },
  "in":{ m:["Arjun","Rohan","Aditya","Karan","Vikram","Siddharth","Rahul","Nikhil","Pranav","Yuki"],
       f:["Ananya","Priya","Diya","Isha","Kavya","Meera","Riya","Sania","Ankita","Pooja"],
       l:["Sharma","Patel","Reddy","Iyer","Nair","Gupta","Menon","Rao","Singh","Bhambri","Desai","Kapoor"] }
};
D.NAMES_ADD = {"zh":{"m":["志远","文轩","家伟","伟杰","晓东","海涛","振宇","少华","永康","国栋","鹏飞","文博","嘉诚","星宇","逸飞","启航","云帆","柏霖","哲瀚","正阳","文彬","晋鹏","世杰","冠霖","彦霖","家骏","铭轩","若谷","知行","凯文","雨泽","立诚"],"mR":["Zhiyuan","Wenxuan","Jiawei","Weijie","Xiaodong","Haitao","Zhenyu","Shaohua","Yongkang","Guodong","Pengfei","Wenbo","Jiacheng","Xingyu","Yifei","Qihang","Yunfan","Bolin","Zhehan","Zhengyang","Wenbin","Jinpeng","Shijie","Guanlin","Yanlin","Jiajun","Mingxuan","Ruogu","Zhixing","Kaiwen","Yuze","Licheng"],"f":["雅婷","晓雯","佩珊","慧敏","静雯","雪莹","思雨","美玲","嘉欣","晨曦","清扬","映雪","乐瑶","依依","念慈","紫薇","秋实","海燕","文静","雨晴","诗涵","佳宁","悦溪","知夏","南乔","星辰","琳琅","霁月","如意","晓彤","可儿","云舒"],"fR":["Yating","Xiaowen","Peishan","Huimin","Jingwen","Xueying","Siyu","Meiling","Jiaxin","Chenxi","Qingyang","Yingxue","Leyao","Yiyi","Nianci","Ziwei","Qiushi","Haiyan","Wenjing","Yuqing","Shihan","Jianing","Yuexi","Zhixia","Nanqiao","Xingchen","Linlang","Jiyue","Ruyi","Xiaotong","Keer","Yunshu"],"l":["苏","潘","田","董","袁","于","叶","蒋","蔡","杜","程","魏","吕","丁","任","姚","沈","钟","崔","谭","陆","范","石","廖","贾","夏","方","白","孟","秦","顾","欧阳","尹","邹","熊","薛"],"lR":["Su","Pan","Tian","Dong","Yuan","Yu","Ye","Jiang","Cai","Du","Cheng","Wei","Lyu","Ding","Ren","Yao","Shen","Zhong","Cui","Tan","Lu","Fan","Shi","Liao","Jia","Xia","Fang","Bai","Meng","Qin","Gu","Ouyang","Yin","Zou","Xiong","Xue"]},
  "ja":{"m":["慎也","圭介","孝太","龙之介","诚","悠斗","智也","贵大","航平","雄大","光希","修平","洋介","新太","朝阳"],"mR":["Shinya","Keisuke","Kota","Ryunosuke","Makoto","Yuto","Tomoya","Takahiro","Kohei","Yudai","Koki","Shuhei","Yosuke","Arata","Asahi"],"f":["优子","惠美","玲奈","麻衣","由佳","理沙","琴音","亚美","桃子","雪乃","佳奈","智子","光","茜","瑠璃"],"fR":["Yuko","Emi","Reina","Mai","Yuka","Risa","Kotone","Ami","Momoko","Yukino","Kana","Tomoko","Hikari","Akane","Ruri"],"l":["斋藤","渡边","远藤","藤田","冈本","松田","中岛","原田","小川","竹内","和田","石田","上田","横山","宫本","今井","高木","平野","小岛","西村"],"lR":["Saito","Watanabe","Endo","Fujita","Okamoto","Matsuda","Nakajima","Harada","Ogawa","Takeuchi","Wada","Ishida","Ueda","Yokoyama","Miyamoto","Imai","Takagi","Hirano","Kojima","Nishimura"]},
  "ko":{"m":["俊昊","圣贤","宰旭","泰民","善宇","始宇","建佑","仁秀","相勋","炳宪","正民","熙哲"],"mR":["Jun-ho","Sung-hyun","Jae-wook","Tae-min","Sun-woo","Si-woo","Gun-woo","In-soo","Sang-hoon","Byung-hun","Jung-min","Hee-chul"],"f":["美珍","智恩","素熙","贞雅","佑真","秀妍","世英","宝拉","多慧","艺琳","银河","恩彩"],"fR":["Mi-jin","Ji-eun","So-hee","Jung-ah","Yu-jin","Soo-yeon","Se-young","Bo-ra","Da-hye","Ye-rin","Eun-ha","Eun-chae"],"l":["文","梁","裴","白","许","刘","南","沈","卢","河","郭","成","车","朱","禹","具"],"lR":["Moon","Yang","Bae","Baek","Heo","Yoo","Nam","Shim","Noh","Ha","Kwak","Sung","Cha","Joo","Woo","Koo"]},
  "en":{"m":["Adam","Alexander","Austin","Blake","Cameron","Carson","Chase","Cooper","Elliot","Finn","Garrett","Harrison","Isaac","Jasper","Julian","Kyle","Landon","Marcus","Nolan","Preston","Spencer","Theo","Trevor","Wesley"],"f":["Abigail","Alexis","Audrey","Bella","Caroline","Daisy","Eden","Faith","Georgia","Heidi","Isla","Jasmine","Kate","Lauren","Madison","Natalie","Piper","Rachel","Savannah","Sydney","Taylor","Vanessa","Willow","Molly"],"l":["Abbott","Baldwin","Bishop","Boyd","Chandler","Crawford","Cunningham","Dalton","Drake","Emerson","Finley","Gibson","Graham","Harding","Hawkins","Hudson","Jennings","Keller","Lawson","Lowell","Maxwell","Norton","Osborne","Palmer","Preston","Quincy","Ramsey","Sawyer","Sinclair","Stanton","Thornton","Vaughn","Wallace","Webb","Whitaker","Winslow"]},
  "es":{"m":["Alejandro","Andrés","Daniel","Emilio","Enrique","Esteban","Fernando","Gabriel","Guillermo","Iván","Jorge","Leandro","Lucas","Manuel","Mario","Óscar","Raúl","Rubén","Samuel","Víctor"],"f":["Ana","Blanca","Carla","Carolina","Daniela","Emma","Gabriela","Inés","Isabel","Jimena","Laura","Mariana","Natalia","Olivia","Patricia","Raquel","Sara","Silvia","Teresa","Victoria"],"l":["Álvarez","Aranda","Barrios","Blanco","Bravo","Calderón","Campos","Cano","Carrasco","Domínguez","Escobar","Espinoza","Figueroa","Gallardo","Gil","Guerrero","Lozano","Luna","Maldonado","Marín","Méndez","Montero","Núñez","Ochoa","Pacheco","Paredes","Peña","Quintana","Salazar","Vargas"]},
  "it":{"m":["Alberto","Antonio","Carlo","Cristian","Daniele","Diego","Emanuele","Enrico","Fabio","Giovanni","Marco","Michele","Nicola","Paolo","Samuele","Stefano"],"f":["Alessia","Anna","Carlotta","Caterina","Elena","Emma","Federica","Greta","Ilaria","Lisa","Lucia","Maria","Matilde","Rebecca","Serena","Viola"],"l":["Amato","Basile","Battaglia","Benedetti","Bernardi","Bianchi","Cattaneo","Coppola","Costa","D'Angelo","De Luca","Esposito","Fabbri","Ferrara","Gallo","Giordano","Grassi","Guerra","Leone","Longo","Martini","Monti","Neri","Orlando","Parisi","Rizzo","Romano","Sala","Serra","Villa"]},
  "fr":{"m":["Alexandre","Alexis","Baptiste","Benoît","Damien","Étienne","Florent","Guillaume","Jérémy","Julien","Léo","Loïc","Mathieu","Nicolas","Paul","Pierre","Simon","Tristan"],"f":["Agathe","Alice","Amélie","Aurélie","Axelle","Charlotte","Coralie","Delphine","Emma","Estelle","Eva","Jeanne","Justine","Laure","Lise","Marion","Noémie","Salomé"],"l":["Aubert","Barbier","Baron","Benoit","Berger","Bertrand","Boyer","Brun","Carpentier","Clément","Colin","David","Denis","Dumont","Durand","Fabre","Fournier","Gaillard","Giraud","Guérin","Henry","Joly","Lacroix","Lemaire","Leroy","Masson","Meunier","Noël","Picard","Rivière"]},
  "de":{"m":["Alexander","Benjamin","Christian","David","Erik","Finn","Jakob","Johannes","Kevin","Konstantin","Lennart","Marcel","Max","Nico","Oliver","Philipp","Robin","Stefan"],"f":["Alina","Amelie","Antonia","Carla","Charlotte","Elena","Emma","Franziska","Helena","Ida","Isabel","Julia","Lara","Lisa","Maja","Paula","Pia","Sarah"],"l":["Albrecht","Arnold","Bauer","Baumann","Beck","Berger","Böhm","Braun","Busch","Dietrich","Engel","Fischer","Franke","Graf","Günther","Haas","Heinrich","Jung","Keller","Koch","Köhler","König","Lorenz","Martin","Möller","Pfeiffer","Roth","Schäfer","Schubert","Seidel"]},
  "ru":{"m":["Anton","Bogdan","Danila","Fedor","Grigory","Konstantin","Leonid","Matvei","Oleg","Ruslan","Semyon","Stanislav","Stepan","Viktor","Vladislav","Yegor"],"f":["Alisa","Angelina","Darya","Evgenia","Galina","Irina","Karina","Lidia","Margarita","Marina","Nadezhda","Natalia","Oksana","Svetlana","Tatiana","Uliana"],"l":{"m":["Antonov","Baranov","Bogdanov","Borisov","Denisov","Dmitriev","Fomin","Gavrilov","Golubev","Grigoriev","Ilyin","Komarov","Kozlov","Kudryavtsev","Makarov","Maslov","Melnikov","Nikitin","Osipov","Petrov","Polyakov","Romanov","Smirnov","Tarasov","Titov","Yakovlev"],"f":["Antonova","Baranova","Bogdanova","Borisova","Denisova","Dmitrieva","Fomina","Gavrilova","Golubeva","Grigorieva","Ilyina","Komarova","Kozlova","Kudryavtseva","Makarova","Maslova","Melnikova","Nikitina","Osipova","Petrova","Polyakova","Romanova","Smirnova","Tarasova","Titova","Yakovleva"]}},
  "sr":{"m":["Aleksandar","Damir","Danilo","Igor","Jovan","Lazar","Matija","Mihailo","Ognjen","Pavle","Relja","Uroš","Vedran","Zoran"],"f":["Aleksandra","Andrea","Anja","Dunja","Emilija","Ivana","Jana","Jovana","Lana","Marija","Nataša","Sofija","Tamara","Una"],"l":["Antić","Blažević","Bogdanović","Božić","Filipović","Grgić","Janković","Krstić","Lazić","Matić","Milić","Mitrović","Novak","Pavić","Popović","Radić","Savić","Simić","Tomić","Vuković"]},
  "cz":{"m":["Daniel","Jan","Karel","Marek","Martin","Michal","Ondra","Patrik","Pavel","Petr","Radek","Šimon","Václav","Zdeněk"],"f":["Aneta","Anna","Denisa","Eva","Hana","Jana","Julie","Kateřina","Lenka","Marie","Michaela","Nikola","Simona","Zuzana"],"l":{"m":["Beneš","Bláha","Čermák","Doležal","Fiala","Holub","Hruška","Jelínek","Kolář","Král","Kříž","Moravec","Pospíšil","Růžička","Sedláček","Šimek","Urban","Vaněk","Vlček","Zeman"],"f":["Benešová","Bláhová","Čermáková","Doležalová","Fialová","Holubová","Hrušková","Jelínková","Kolářová","Králová","Křížová","Moravcová","Pospíšilová","Růžičková","Sedláčková","Šimková","Urbanová","Vaňková","Vlčková","Zemanová"]}},
  "pl":{"m":["Adam","Aleksander","Damian","Dawid","Filip","Grzegorz","Igor","Łukasz","Marcin","Paweł","Rafał","Tomasz"],"f":["Alicja","Anna","Dominika","Ewa","Gabriela","Hanna","Joanna","Karolina","Monika","Paulina","Sylwia","Wiktoria"],"l":{"m":["Adamski","Baran","Czerwiński","Duda","Głowacki","Górski","Jankowski","Jabłoński","Kozłowski","Król","Majewski","Michalski","Olszewski","Pietrzak","Rutkowski","Sikora","Szymański","Walczak","Witkowski","Wróbel"],"f":["Adamska","Baran","Czerwińska","Duda","Głowacka","Górska","Jankowska","Jabłońska","Kozłowska","Król","Majewska","Michalska","Olszewska","Pietrzak","Rutkowska","Sikora","Szymańska","Walczak","Witkowska","Wróbel"]}},
  "hu":{"m":["András","Áron","Attila","Dániel","Gábor","Kristóf","László","Péter","Tamás","Zoltán"],"f":["Adél","Csenge","Emese","Judit","Kata","Luca","Nóra","Petra","Viktória","Virág"],"l":["Antal","Bíró","Bodnár","Fehér","Fekete","Gál","Halász","Juhász","Király","Lakatos","Lengyel","Mészáros","Németh","Oláh","Orsós","Simon","Sipos","Somogyi","Szűcs","Vörös"]},
  "ro":{"m":["Adrian","Călin","Dan","Florin","Ionuț","Lucian","Marius","Octavian","Sorin","Tudor"],"f":["Adriana","Alina","Cristina","Daria","Diana","Larisa","Mihaela","Monica","Oana","Teodora"],"l":["Albu","Anghel","Barbu","Ciobanu","Coman","Cristea","Diaconu","Dinu","Florea","Georgescu","Grigore","Iacob","Manole","Marin","Mocanu","Neagu","Oprea","Preda","Sandu","Tudose"]},
  "lv":{"m":["Andris","Edgars","Gatis","Gints","Kristaps","Lauris","Māris","Rihards","Sandis","Toms"],"f":["Agnese","Alise","Elīna","Evija","Ilze","Inese","Kristīne","Marta","Paula","Zane"],"l":{"m":["Balodis","Briedis","Dzenis","Eglītis","Grīnbergs","Jansons","Kļaviņš","Lācis","Pētersons","Priede","Siliņš","Vītols"],"f":["Balode","Briede","Dzene","Eglīte","Grīnberga","Jansone","Kļaviņa","Lāce","Pētersone","Priede","Siliņa","Vītola"]}},
  "nl":{"m":["Bas","Dirk","Floris","Gijs","Jelle","Koen","Luuk","Maarten","Niels","Sander","Tijn","Wessel"],"f":["Amber","Britt","Eva","Fleur","Iris","Jasmijn","Julie","Maud","Nina","Roos","Sophie","Tess"],"l":["Bos","Brouwer","Claessens","De Smet","Dekker","Dubois","Goossens","Hermans","Hendriks","Kok","Kuipers","Lambrecht","Mulder","Postma","Schouten","van den Berg","van der Meer","Van Damme","Verhoeven","Vermeulen"]},
  "no":{"m":["Aksel","Anders","August","Christian","Fredrik","Gustav","Jonas","Kasper","Lars","Lukas","Nils","Sebastian"],"f":["Alma","Amalie","Anna","Clara","Ebba","Ella","Emma","Hedda","Julie","Karin","Lovisa","Signe"],"l":["Andersen","Bergström","Bjerke","Christensen","Ekström","Forsberg","Haugen","Hedlund","Henriksen","Iversen","Jensen","Karlsson","Kristensen","Lindberg","Madsen","Nilsson","Olsen","Pedersen","Svensson","Thomsen"]},
  "gr":{"m":["Andreas","Christos","Ilias","Lefteris","Marios","Panagiotis","Spyros","Thanos"],"f":["Angeliki","Danae","Evangelia","Kalliopi","Marina","Olga","Vasiliki","Zoe"],"l":{"m":["Alexiou","Antoniou","Christodoulou","Galanis","Ioannou","Katsaros","Kyriakou","Makris","Mavros","Michailidis","Raptis","Zervas"],"f":["Alexiou","Antoniou","Christodoulou","Galani","Ioannou","Katsarou","Kyriakou","Makri","Mavrou","Michailidou","Rapti","Zerva"]}},
  "pt":{"m":["André","Arthur","Bernardo","Daniel","Eduardo","Felipe","Guilherme","Henrique","Igor","Leonardo","Mateus","Vinícius"],"f":["Amanda","Ana","Clara","Daniela","Fernanda","Gabriela","Isabela","Juliana","Laura","Letícia","Rafaela","Sofia"],"l":["Alves","Araújo","Barbosa","Barros","Batista","Cardoso","Castro","Cavalcanti","Correia","Cunha","Dias","Duarte","Freitas","Gomes","Lima","Machado","Moura","Nogueira","Pinto","Teixeira"]},
  "ar":{"m":["Anis","Bilal","Elias","Farès","Hamza","Ismail","Mehdi","Nabil","Omar","Rami","Samir","Tarek"],"f":["Aya","Dina","Farah","Hana","Jana","Leila","Mariam","Nadia","Nesrine","Sana","Sara","Zeina"],"l":["Amrani","Ayari","Belhaj","Benali","Cherif","Dridi","El Amrani","Fathy","Haddad","Idrissi","Khalil","Mahfoud","Nasr","Saidi","Salah","Tazi"]},
  "ph":{"m":["Andres","Daniel","Emilio","Gian","Ivan","Marco","Noel","Rico"],"f":["Bea","Clarisse","Ella","Hannah","Isabel","Katrina","Marian","Trisha"],"l":["Alvarez","Castro","Domingo","Fernandez","Flores","Gonzales","Lim","Manalo","Mercado","Pascual","Salazar","Tolentino"]},
  "id":{"m":["Agus","Andi","Dedi","Eko","Hendra","Irfan","Joko","Surya"],"f":["Citra","Dian","Fitri","Intan","Kartika","Lestari","Maya","Wulan"],"l":["Firmansyah","Harahap","Hartono","Irawan","Lubis","Maulana","Permana","Purnomo","Ramadhan","Setiawan","Simanjuntak","Susanto"]},
  "th":{"m":["Anan","Arthit","Kasidit","Narong","Pawit","Somchai","Tanapat","Worapol"],"f":["Anchisa","Chompoo","Kanda","Malee","Natcha","Pattama","Sirin","Warunee"],"l":["Amornrat","Charoensuk","Intharat","Jaidee","Mongkol","Panyawong","Phromma","Saelee","Saengchan","Somboon","Suwan","Thepsiri"]},
  "vi":{"m":["Anh","Bao","Dat","Hai","Huy","Nam","Son","Viet"],"f":["Anh","Chi","Diep","Ha","Hanh","My","Nhi","Thu"],"l":["Cao","Chau","Dinh","Duong","Ha","Huynh","Lam","Luong","Mac","Phan","Truong","Vo"]},
  "tr":{"m":["Ahmet","Arda","Baris","Deniz","Kaan","Murat","Onur","Yigit"],"f":["Asli","Buse","Ceren","Ece","Gizem","Irem","Naz","Pinar"],"l":["Acar","Aksoy","Bulut","Cetin","Erdem","Gunes","Kara","Koc","Korkmaz","Polat","Tekin","Uzun"]},
  "ng":{"m":["Bayo","Chike","Dele","Femi","Kelechi","Obinna","Tobi","Uche"],"f":["Abiola","Blessing","Ebele","Folake","Ifeoma","Kemi","Nkechi","Simi"],"l":["Abiodun","Achebe","Adebayo","Afolabi","Bello","Danjuma","Ekwueme","Nnamdi","Obi","Ogunleye","Okoro","Uzoma"]},
  "he":{"m":["Alon","Eitan","Guy","Ido","Lior","Omer","Ron","Yoav"],"f":["Adi","Dana","Gal","Hila","Keren","Michal","Roni","Talia"],"l":["Avraham","Azoulay","Biton","Dahan","Gabay","Goldberg","Harel","Malka","Ohana","Rosen","Segal","Weiss"]},
  "in":{"m":["Aarav","Abhinav","Dev","Harsh","Ishaan","Kabir","Manish","Sameer","Varun","Yash"],"f":["Aditi","Anjali","Deepika","Gauri","Lakshmi","Neha","Nisha","Shreya","Tanvi","Vidya"],"l":["Agarwal","Bhatt","Chauhan","Chopra","Das","Ghosh","Joshi","Khanna","Kulkarni","Kumar","Malhotra","Mehta","Pillai","Sethi","Verma"]}};
Object.keys(D.NAMES_ADD).forEach(function(k){
  var b = D.NAMES[k], a = D.NAMES_ADD[k], len = function(x){ return Array.isArray(x) ? x.length : x.m.length; };
  if(!b) return;
  b.n0 = { m: b.m.length, f: b.f.length, l: len(b.l) };
  var add = function(x, y){ y.forEach(function(v){ x.push(v); }); };
  ["m", "f", "mR", "fR", "lR"].forEach(function(t){ if(a[t]) add(b[t], a[t]); });
  if(Array.isArray(b.l)) add(b.l, a.l); else { add(b.l.m, a.l.m); add(b.l.f, a.l.f); }
});
D.NAME_GROUP = { SGP:"zh", HKG:"zh", TPE:"zh", JPN:"ja", KOR:"ko", RUS:"ru", BLR:"ru", UKR:"ru", KAZ:"ru", SRB:"sr", CRO:"sr", CZE:"cz", POL:"pl", HUN:"hu", ROU:"ro", LAT:"lv", TUN:"ar", SWE:"no", NOR:"no", DEN:"no" };

D.ATTRS = [
  { k:"srv",  zh:"发球", en:"Serve" },
  { k:"fh",   zh:"正手", en:"Forehand" },
  { k:"bh",   zh:"反手", en:"Backhand" },
  { k:"net",  zh:"网前", en:"Net" },
  { k:"vari", zh:"多样性", en:"Variety" },
  { k:"body", zh:"身体", en:"Fitness" },
  { k:"mnt",  zh:"心理", en:"Mental" }
];

D.OVR_BY_RANK = [[1,95.6],[2,94.4],[5,92.5],[10,90.2],[20,87.5],[50,84.5],[100,82],[200,79],[300,77],[500,74],[1000,69.5],[1500,66],[2000,63],[3000,59]];
D.PTS_BY_RANK = [[1,9500],[2,8000],[3,6500],[5,5000],[10,3300],[20,2300],[50,1200],[100,650],[150,450],[200,330],[300,200],[400,125],[500,85],[700,45],[1000,15],[1500,4],[2000,1],[3000,0.2]];
D.JOVR_BY_RANK = [[1,76],[10,72],[50,66.5],[100,63.5],[200,60],[500,54],[1000,49],[2000,44]];
D.JPTS_BY_RANK = [[1,3500],[5,2400],[10,1900],[20,1410],[50,990],[100,680],[200,400],[500,120],[1000,40],[2000,10]];
D.BRAND_BY_RANK = [[1,10000000],[5,5000000],[10,3000000],[20,1400000],[50,420000],[100,150000],[150,60000]];
D.MEGA = { rank: 5, pop: 55, p: 0.007, gap: 6, max: 2, base: 20000000, rnd: 25000000, slam: 1500000, cap: 80000000 };
D.SPONSOR_BY_RANK = [[1,5000000],[5,2600000],[10,1700000],[20,850000],[50,360000],[100,160000],[200,60000],[300,25000],[500,8000],[1000,0]];

D.LEVELS = {
  SLAM:  { zh:"大满贯", en:"Grand Slam", tier:6, rounds:7, pts:[10,50,100,200,400,800,1300,2000], prize:[100e3,150e3,230e3,360e3,600e3,1.1e6,1.9e6,3.5e6],
           q:3, qpts:[0,8,16], qbonus:30, qprize:[30e3,42e3,60e3], cut:104, qcut:240, field:[1,128], qfield:[100,260], travel:2500, seeds:32 },
  T1000: { zh:"1000赛", en:"1000", tier:5, rounds:6, pts:[10,50,100,200,400,650,1000], prize:[25e3,40e3,70e3,130e3,250e3,520e3,1.05e6],
           q:2, qpts:[0,10], qbonus:20, qprize:[9e3,16e3], cut:48, qcut:90, cut2:78, qcut2:140, field:[1,90], qfield:[45,130], travel:2500, seeds:16 },
  T500:  { zh:"500赛", en:"500", tier:4, rounds:5, pts:[0,50,100,200,330,500], prize:[20e3,40e3,75e3,140e3,250e3,480e3],
           q:2, qpts:[0,10], qbonus:25, qprize:[6e3,11e3], cut:50, qcut:110, field:[4,75], qfield:[50,150], travel:2200, seeds:8 },
  T250:  { zh:"250赛", en:"250", tier:4, rounds:5, pts:[0,25,50,100,165,250], prize:[8e3,15e3,27e3,48e3,85e3,150e3],
           q:2, qpts:[0,6], qbonus:13, qprize:[3e3,5e3], cut:90, qcut:180, field:[22,130], qfield:[80,220], travel:2000, seeds:8 },
  CH175: { zh:"挑战赛175", en:"Challenger 175", tier:3, rounds:5, pts:[0,15,32,60,100,175], prize:[3e3,5e3,8.5e3,14e3,24e3,40e3],
           q:2, qpts:[0,3], qbonus:6, qprize:[1e3,1.6e3], cut:120, qcut:220, field:[35,190], qfield:[110,280], travel:1500, seeds:8 },
  CH125: { zh:"挑战赛125", en:"Challenger 125", tier:3, rounds:5, pts:[0,13,25,45,75,125], prize:[1.6e3,2.6e3,4.2e3,7e3,12e3,22e3],
           q:2, qpts:[0,3], qbonus:6, qprize:[700,1.1e3], cut:200, qcut:320, field:[70,260], qfield:[180,420], travel:1500, seeds:8 },
  CH75:  { zh:"挑战赛75", en:"Challenger 75", tier:3, rounds:5, pts:[0,6,12,22,44,75], prize:[1e3,1.6e3,2.6e3,4.3e3,7.4e3,13e3],
           q:2, qpts:[0,2], qbonus:3, qprize:[450,700], cut:300, qcut:450, field:[120,380], qfield:[280,600], travel:1300, seeds:8 },
  CH50:  { zh:"挑战赛50", en:"Challenger 50", tier:3, rounds:5, pts:[0,4,8,14,25,50], prize:[700,1.1e3,1.8e3,3e3,5e3,9e3],
           q:2, qpts:[0,1], qbonus:2, qprize:[300,500], cut:400, qcut:650, field:[180,520], qfield:[400,900], travel:1200, seeds:8 },
  M25:   { zh:"ITF M25", en:"ITF M25", tier:2, rounds:5, pts:[0,1,3,8,16,25], prize:[350,500,900,1400,2400,4300],
           q:2, qpts:[0,0], qbonus:0, qprize:[0,0], cut:900, qcut:99999, field:[250,1000], qfield:[700,2200], travel:800, seeds:8 },
  M15:   { zh:"ITF M15", en:"ITF M15", tier:2, rounds:5, pts:[0,1,2,4,8,15], prize:[200,300,450,750,1300,2200],
           q:2, qpts:[0,0], qbonus:0, qprize:[0,0], cut:1300, qcut:99999, field:[500,1600], qfield:[1100,2800], travel:700, seeds:8 },
  FINALS:{ zh:"年终总决赛", en:"Year-End Finals", tier:5, rounds:0, travel:0 },
  OLY:   { zh:"奥运会", en:"Olympics", tier:5, rounds:6, travel:0 },
  JSLAM: { zh:"青少年大满贯", en:"Junior Grand Slam", tier:3, junior:true, rounds:6, pts:[25,60,120,200,370,600,1000], cut:50, qcut:130, field:[1,64], qfield:[50,200], travel:1500, q:2, qpts:[0,10], qbonus:15, seeds:16 },
  J500:  { zh:"J500", en:"J500", tier:3, junior:true, rounds:6, pts:[15,45,90,150,250,350,500], cut:100, qcut:300, field:[1,140], qfield:[90,400], travel:1300, q:2, qpts:[0,5], qbonus:8, seeds:16 },
  J300:  { zh:"J300", en:"J300", tier:2, junior:true, rounds:5, pts:[30,60,100,140,210,300], cut:220, qcut:99999, field:[30,240], qfield:[150,700], travel:1100, q:2, qpts:[0,2], qbonus:4, seeds:8 },
  J200:  { zh:"J200", en:"J200", tier:2, junior:true, rounds:5, pts:[18,36,60,100,140,200], cut:400, qcut:99999, field:[60,420], qfield:[300,1000], travel:1000, q:2, qpts:[0,1], qbonus:2, seeds:8 },
  J100:  { zh:"J100", en:"J100", tier:2, junior:true, rounds:5, pts:[5,10,20,36,60,100], cut:700, qcut:99999, field:[120,700], qfield:[500,1500], travel:900, q:2, qpts:[0,0], qbonus:1, seeds:8 },
  J60:   { zh:"J60", en:"J60", tier:1, junior:true, rounds:5, pts:[3,6,12,22,36,60], cut:99999, field:[200,1100], travel:700, seeds:8 },
  J30:   { zh:"J30", en:"J30", tier:1, junior:true, rounds:5, pts:[2,3,6,11,18,30], cut:99999, field:[350,1800], travel:600, seeds:8 },
  NAT:   { zh:"全国青少年赛", en:"National Juniors", tier:1, kid:true, rounds:4, travel:250 },
  NCAA:  { zh:"NCAA", en:"NCAA", tier:2, college:true, rounds:6, travel:0 }
};

D.WLEVEL_ZH = { T1000:"WTA1000", T500:"WTA500", T250:"WTA250", CH175:"WTA125", CH125:"ITF W100", CH75:"ITF W75", CH50:"ITF W50", M25:"ITF W35", M15:"ITF W15" };
D.WLEVEL_EN = { T1000:"WTA 1000", T500:"WTA 500", T250:"WTA 250", CH175:"WTA 125", CH125:"ITF W100", CH75:"ITF W75", CH50:"ITF W50", M25:"ITF W35", M15:"ITF W15" };
D.WPTS = {
  SLAM:[10,70,130,240,430,780,1300,2000], T1000:[10,65,120,215,390,650,1000], T500:[1,60,108,195,325,500], T250:[1,30,54,98,163,250],
  CH175:[1,15,29,57,95,160], CH125:[1,8,16,30,60,100], CH75:[1,6,12,22,45,75], CH50:[1,4,8,15,30,50], M25:[1,3,6,10,21,35], M15:[1,1,2,4,9,15]
};
D.WPRIZE_MULT = { SLAM:1, T1000:1, T500:0.85, T250:0.9, CH175:1.3, CH125:0.7, CH75:0.85, CH50:0.85, M25:1.3, M15:1.1 };

D.CAL_M = {
  0:{lv:"T250", n:"布里斯班", nEn:"Brisbane", s:"hard", wks:1, c:"AUS"},
  1:{lv:"T250", n:"奥克兰", nEn:"Auckland", s:"hard", wks:1, c:"NZL"},
  2:{lv:"SLAM", n:"澳网", nEn:"Australian Open", s:"hard", wks:2, c:"AUS", slam:0, big:1},
  4:{lv:"T250", n:"蒙彼利埃", nEn:"Montpellier", s:"indoor", wks:1, c:"FRA"},
  5:{lv:"T500", n:"达拉斯", nEn:"Dallas", s:"indoor", wks:1, c:"USA", pair:"feb"},
  6:{lv:"T500", n:"鹿特丹", nEn:"Rotterdam", s:"indoor", wks:1, c:"NED", pair:"feb"},
  7:{lv:"T500", n:"多哈", nEn:"Doha", s:"hard", wks:1, c:"QAT"},
  8:{lv:"T500", n:"迪拜", nEn:"Dubai", s:"hard", wks:1, c:"UAE", big:1},
  9:{lv:"T1000", n:"印第安维尔斯", nEn:"Indian Wells", s:"hard", wks:2, c:"USA", big:1},
  11:{lv:"T1000", n:"迈阿密", nEn:"Miami", s:"hard", wks:2, c:"USA"},
  13:{lv:"T250", n:"马拉喀什", nEn:"Marrakech", s:"clay", wks:1, c:"MAR"},
  14:{lv:"T1000", n:"蒙特卡洛", nEn:"Monte Carlo", s:"clay", wks:1, c:"MON"},
  15:{lv:"T500", n:"巴塞罗那", nEn:"Barcelona", s:"clay", wks:1, c:"ESP"},
  16:{lv:"T1000", n:"马德里", nEn:"Madrid", s:"clay", wks:2, c:"ESP", big:1},
  18:{lv:"T1000", n:"罗马", nEn:"Rome", s:"clay", wks:2, c:"ITA", big:1},
  20:{lv:"T250", n:"日内瓦", nEn:"Geneva", s:"clay", wks:1, c:"SUI"},
  21:{lv:"SLAM", n:"法网", nEn:"French Open", s:"clay", wks:2, c:"FRA", slam:1, big:1},
  23:{lv:"T250", n:"斯图加特", nEn:"Stuttgart", s:"grass", wks:1, c:"GER"},
  24:{lv:"T500", n:"哈雷", nEn:"Halle", s:"grass", wks:1, c:"GER"},
  25:{lv:"T250", n:"马略卡", nEn:"Mallorca", s:"grass", wks:1, c:"ESP"},
  26:{lv:"SLAM", n:"温网", nEn:"Wimbledon", s:"grass", wks:2, c:"GBR", slam:2, big:1},
  28:{lv:"T500", n:"华盛顿", nEn:"Washington", s:"hard", wks:1, c:"USA"},
  29:{lv:"T1000", n:"加拿大", nEn:"Canada", s:"hard", wks:2, c:"CAN"},
  31:{lv:"T1000", n:"辛辛那提", nEn:"Cincinnati", s:"hard", wks:2, c:"USA", big:1},
  33:{lv:"T250", n:"温斯顿塞勒姆", nEn:"Winston-Salem", s:"hard", wks:1, c:"USA"},
  34:{lv:"SLAM", n:"美网", nEn:"US Open", s:"hard", wks:2, c:"USA", slam:3, big:1},
  37:{lv:"T250", n:"成都", nEn:"Chengdu", s:"hard", wks:1, c:"CHN"},
  38:{lv:"T500", n:"东京", nEn:"Tokyo", s:"hard", wks:1, c:"JPN", pair:"asia"},
  39:{lv:"T500", n:"北京", nEn:"Beijing", s:"hard", wks:1, c:"CHN", pair:"asia"},
  40:{lv:"T1000", n:"上海", nEn:"Shanghai", s:"hard", wks:2, c:"CHN", big:1},
  42:{lv:"T500", n:"巴塞尔", nEn:"Basel", s:"indoor", wks:1, c:"SUI"},
  43:{lv:"T1000", n:"巴黎", nEn:"Paris", s:"indoor", wks:1, c:"FRA"},
  44:{lv:"T250", n:"梅斯", nEn:"Metz", s:"indoor", wks:1, c:"FRA"},
  45:{lv:"FINALS", n:"年终总决赛", nEn:"Year-End Finals", s:"indoor", wks:1, c:"ITA", big:1}
};
D.CAL_W = {
  0:{lv:"T500", n:"布里斯班", nEn:"Brisbane", s:"hard", wks:1, c:"AUS"},
  1:{lv:"T500", n:"阿德莱德", nEn:"Adelaide", s:"hard", wks:1, c:"AUS"},
  2:{lv:"SLAM", n:"澳网", nEn:"Australian Open", s:"hard", wks:2, c:"AUS", slam:0, big:1},
  4:{lv:"T500", n:"林茨", nEn:"Linz", s:"indoor", wks:1, c:"AUT"},
  5:{lv:"T500", n:"阿布扎比", nEn:"Abu Dhabi", s:"hard", wks:1, c:"UAE"},
  6:{lv:"T1000", n:"多哈", nEn:"Doha", s:"hard", wks:1, c:"QAT"},
  7:{lv:"T1000", n:"迪拜", nEn:"Dubai", s:"hard", wks:1, c:"UAE", big:1},
  8:{lv:"T500", n:"梅里达", nEn:"Merida", s:"hard", wks:1, c:"MEX"},
  9:{lv:"T1000", n:"印第安维尔斯", nEn:"Indian Wells", s:"hard", wks:2, c:"USA", big:1},
  11:{lv:"T1000", n:"迈阿密", nEn:"Miami", s:"hard", wks:2, c:"USA"},
  13:{lv:"T500", n:"查尔斯顿", nEn:"Charleston", s:"clay", wks:1, c:"USA"},
  15:{lv:"T500", n:"斯图加特", nEn:"Stuttgart", s:"clay", wks:1, c:"GER"},
  16:{lv:"T1000", n:"马德里", nEn:"Madrid", s:"clay", wks:2, c:"ESP", big:1},
  18:{lv:"T1000", n:"罗马", nEn:"Rome", s:"clay", wks:2, c:"ITA", big:1},
  20:{lv:"T250", n:"拉巴特", nEn:"Rabat", s:"clay", wks:1, c:"MAR"},
  21:{lv:"SLAM", n:"法网", nEn:"French Open", s:"clay", wks:2, c:"FRA", slam:1, big:1},
  23:{lv:"T500", n:"女王杯", nEn:"Queen's", s:"grass", wks:1, c:"GBR"},
  24:{lv:"T500", n:"柏林", nEn:"Berlin", s:"grass", wks:1, c:"GER"},
  25:{lv:"T250", n:"伊斯特本", nEn:"Eastbourne", s:"grass", wks:1, c:"GBR"},
  26:{lv:"SLAM", n:"温网", nEn:"Wimbledon", s:"grass", wks:2, c:"GBR", slam:2, big:1},
  28:{lv:"T500", n:"华盛顿", nEn:"Washington", s:"hard", wks:1, c:"USA"},
  29:{lv:"T1000", n:"加拿大", nEn:"Canada", s:"hard", wks:2, c:"CAN"},
  31:{lv:"T1000", n:"辛辛那提", nEn:"Cincinnati", s:"hard", wks:2, c:"USA", big:1},
  33:{lv:"T500", n:"蒙特雷", nEn:"Monterrey", s:"hard", wks:1, c:"MEX"},
  34:{lv:"SLAM", n:"美网", nEn:"US Open", s:"hard", wks:2, c:"USA", slam:3, big:1},
  37:{lv:"T500", n:"首尔", nEn:"Seoul", s:"hard", wks:1, c:"KOR"},
  38:{lv:"T1000", n:"中网", nEn:"China Open", s:"hard", wks:2, c:"CHN", big:1},
  40:{lv:"T1000", n:"武网", nEn:"Wuhan Open", s:"hard", wks:1, c:"CHN"},
  41:{lv:"T500", n:"宁波", nEn:"Ningbo", s:"hard", wks:1, c:"CHN"},
  42:{lv:"T500", n:"东京", nEn:"Tokyo", s:"hard", wks:1, c:"JPN"},
  43:{lv:"T250", n:"香港", nEn:"Hong Kong", s:"hard", wks:1, c:"HKG"},
  44:{lv:"FINALS", n:"年终总决赛", nEn:"Year-End Finals", s:"indoor", wks:1, c:"SAU", big:1}
};
D.MONTH_ZH = ["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"];
D.MONTH_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
D.SLAM_ZH = ["澳网","法网","温网","美网"];
D.SLAM_EN = ["Australian Open","French Open","Wimbledon","US Open"];
D.SLAM_ALIAS = ["墨尔本大满贯","巴黎红土大满贯","伦敦草地大满贯","纽约大满贯"];
D.SLAM_ALIAS_EN = ["Melbourne Major","Paris Clay Major","London Grass Major","New York Major"];
D.JSLAM_WEEKS = { 3:0, 22:1, 27:2, 35:3 };
D.J500_WEEKS = { 1:"特拉拉尔根", 9:"波多黎各", 14:"米兰青年杯", 19:"大阪", 25:"罗汉普顿", 32:"大学公园", 38:"北京青年赛", 44:"墨西哥城" };
D.J500_WEEKS_EN = { 1:"Traralgon", 9:"Puerto Rico", 14:"Milan (Trofeo Bonfiglio)", 19:"Osaka", 25:"Roehampton", 32:"College Park", 38:"Beijing Juniors", 44:"Mexico City" };
D.JUNIOR_SPECIAL = { 47:{ n:"Eddie Herr 国际青少年赛", nEn:"Eddie Herr International", lv:"J500", s:"hard" }, 48:{ n:"橘子碗", nEn:"Orange Bowl", lv:"J500", s:"clay" } };

D.CITIES = {
  hard:["安塔利亚","蒙纳斯提尔","沙姆沙伊赫","曼谷","深圳","南京","张家港","横滨","首尔","堪培拉","坦帕","克利夫兰","瓜达拉哈拉","伊斯坦布尔","金奈","台北","香港","珀斯"],
  clay:["突尼斯","圣保罗","布宜诺斯艾利斯","圣地亚哥","萨拉戈萨","佩鲁贾","艾克斯","布拉格","海尔布隆","萨格勒布","波尔图","利马","贝尔格莱德","卡利亚里"],
  grass:["诺丁汉","伊尔克利","苏比顿","伯明翰"],
  indoor:["贝加莫","坦佩雷","赫尔辛基","布雷斯特","奥尔良","摩德纳","克诺克","达拉斯"]
};
D.SURF_ZH = { hard:"硬地", clay:"红土", grass:"草地", indoor:"室内" };
D.SURF_EN = { hard:"hard", clay:"clay", grass:"grass", indoor:"indoor" };
D.CITY_EN = {
  "安塔利亚":"Antalya", "蒙纳斯提尔":"Monastir", "沙姆沙伊赫":"Sharm El Sheikh", "曼谷":"Bangkok", "深圳":"Shenzhen", "南京":"Nanjing", "张家港":"Zhangjiagang", "横滨":"Yokohama", "首尔":"Seoul",
  "堪培拉":"Canberra", "坦帕":"Tampa", "克利夫兰":"Cleveland", "瓜达拉哈拉":"Guadalajara", "伊斯坦布尔":"Istanbul", "金奈":"Chennai", "台北":"Taipei", "香港":"Hong Kong", "珀斯":"Perth",
  "突尼斯":"Tunis", "圣保罗":"Sao Paulo", "布宜诺斯艾利斯":"Buenos Aires", "圣地亚哥":"Santiago", "萨拉戈萨":"Zaragoza", "佩鲁贾":"Perugia", "艾克斯":"Aix-en-Provence", "布拉格":"Prague",
  "海尔布隆":"Heilbronn", "萨格勒布":"Zagreb", "波尔图":"Porto", "利马":"Lima", "贝尔格莱德":"Belgrade", "卡利亚里":"Cagliari",
  "诺丁汉":"Nottingham", "伊尔克利":"Ilkley", "苏比顿":"Surbiton", "伯明翰":"Birmingham",
  "贝加莫":"Bergamo", "坦佩雷":"Tampere", "赫尔辛基":"Helsinki", "布雷斯特":"Brest", "奥尔良":"Orleans", "摩德纳":"Modena", "克诺克":"Knokke", "达拉斯":"Dallas"
};

D.SEGMENTS = [
  { from:0,  to:8,  zh:"1–2 月 · 澳洲季", en:"Jan–Feb · Australian swing" },
  { from:9,  to:16, zh:"3–4 月 · 北美与红土开局", en:"Mar–Apr · Sunshine Double & early clay" },
  { from:17, to:25, zh:"5–6 月 · 红土与草地", en:"May–Jun · Clay & grass" },
  { from:26, to:34, zh:"7–8 月 · 温网与北美硬地", en:"Jul–Aug · Wimbledon & US hard courts" },
  { from:35, to:42, zh:"9–10 月 · 美网与亚洲季", en:"Sep–Oct · US Open & Asian swing" },
  { from:43, to:51, zh:"11–12 月 · 室内季与休赛期", en:"Nov–Dec · Indoor season & off-season" }
];

D.FOCUS = {
  rank:  { zh:"冲排名", en:"Chase ranking", play:0.85, grow:0.85, inj:1.25, pop:1.0, tip:"多报比赛、能报就报高级别，资格赛也去冲：积分涨得快，伤病和身体消耗也更大", tipEn:"Enter everything, as high a level as you can, qualifying included: points come fast, but so do wear and injuries." },
  bal:   { zh:"均衡", en:"Balanced",   play:0.62, grow:1.0,  inj:1.0,  pop:1.0, tip:"比赛和训练各占一半，按排名自动选最合适的级别", tipEn:"Half matches, half training; the best event level is picked for your ranking." },
  tech:  { zh:"加练技术", en:"Extra practice", play:0.58, grow:1.25, inj:1.1,  pop:0.9, tip:"比赛照常、训练量加大：成长更快，伤病略增", tipEn:"Normal schedule, heavier training: faster growth, slightly more injuries." },
  rest:  { zh:"休养", en:"Recover",   play:0.15, grow:0.6,  inj:0.45, pop:0.9, tip:"少打小比赛（大满贯照打）：伤病风险减半、受伤好得更快，休养一年职业寿命约加 0.3 年；代价是积分少、成长慢", tipEn:"Fewer small events (you still play the Slams): half the injury risk, faster recovery, and about 0.3 extra career years per year of rest. Costs ranking points and growth" },
  biz:   { zh:"商业", en:"Commercial",   play:0.40, grow:0.6,  inj:0.9,  pop:1.8, tip:"多参加商业活动，人气和赞助更高", tipEn:"More commercial work: higher popularity and sponsorship." },
  study: { zh:"学业", en:"Studies",   play:0.45, grow:0.85, inj:0.9,  pop:1.0, tip:"NCAA 期间兼顾课程", tipEn:"Keep up with classes during NCAA." },
  big:   { zh:"只打大赛", en:"Big events only", play:0.9, grow:0.9, inj:0.7, pop:1.1, tip:"只打大满贯、总决赛、奥运、1000 赛和团体赛，不打 500 和 250：身体消耗小，职业生涯更长；排名看大赛成绩", tipEn:"Only the Slams, Year-End Finals, Olympics, 1000s and team events, no 500s or 250s: less wear, longer career; your ranking rides on big-event results." },
  fill:  { zh:"补齐缺项", en:"Fill the gap", play:0.6, grow:0.95, inj:0.95, pop:1.0, tip:"只差一两站就集齐：赛程优先那几站，赛前两周不打小比赛、专门备战，状态小幅提升，不保证夺冠", tipEn:"One or two trophies short of the set: those events come first, no small events for two weeks before, and a slight boost when you get there. No guarantees." }
};

D.SPEND = {
  coach: { zh:"教练", en:"Coach", tip:"教练越好，能力涨得越快，成年后每年提高能力上限的机会也越大；名帅跟满一年还会额外点拨一次", tipEn:"A better coach means faster growth and, as an adult, a better chance each year to raise a skill's ceiling. A star coach adds extra insight after a full year.", opts:[
    { zh:"无", en:"None", cost:0, g:0.85 }, { zh:"本地教练", en:"Local coach", cost:800, g:1.0 }, { zh:"巡回教练", en:"Touring coach", cost:5000, g:1.15, travel:0.5 }, { zh:"名帅", en:"Star coach", cost:20000, g:1.3, travel:0.6, mnt:true } ] },
  fit:   { zh:"体能师", en:"Fitness trainer", tip:"身体练得更快，受伤更少，年纪大了体力掉得慢", tipEn:"Fitness grows faster, fewer injuries, and a slower decline as you age.", opts:[ { zh:"无", en:"None", cost:0 }, { zh:"聘请", en:"Hire", cost:3000 } ] },
  physio:{ zh:"理疗师", en:"Physio", tip:"受伤的机会明显变少，受了伤也好得更快", tipEn:"Clearly fewer injuries, and faster recovery when you do get hurt.", opts:[ { zh:"无", en:"None", cost:0 }, { zh:"聘请", en:"Hire", cost:2500 } ] },
  base:  { zh:"训练基地", en:"Training base", tip:"青少年：国家训练中心入选免费、海外学院可能有奖学金；18 岁半自动结业，之后改为「职业训练基地」", tipEn:"Juniors: the National Training Center is free if you're selected; overseas academies may offer scholarships. You graduate automatically at 18½ and switch to a Pro training base.", opts:[ { zh:"本地俱乐部", en:"Local club", cost:300, g:1.0 }, { zh:"国家训练中心", en:"National Training Center", cost:1000, g:1.08 }, { zh:"海外网球学院", en:"Overseas academy", cost:6000, g:1.2 } ] },
  media: { zh:"宣传团队", en:"PR team", tip:"经纪与媒体公关，人气增长更快", tipEn:"Agent and media PR: popularity grows faster.", opts:[ { zh:"无", en:"None", cost:0 }, { zh:"聘请", en:"Hire", cost:1000 } ] },
  equip: { zh:"装备升级", en:"Gear upgrade", yearly:true, tip:"球拍定制、穿线、鞋服调校；发球、正手、反手受益", tipEn:"Custom racquets, stringing, shoe and apparel fitting. Helps serve, forehand and backhand.", opts:[
    { zh:"无", en:"None", cost:0, g:1, boost:0 }, { zh:"基础", en:"Basic", cost:3000, g:1.03, boost:0.2 }, { zh:"专业", en:"Pro", cost:10000, g:1.05, boost:0.4 } ] },
  psych: { zh:"心理咨询", en:"Mental coaching", yearly:true, tip:"运动心理师；心理成长更快，低谷更少", tipEn:"A sports psychologist: faster mental growth, fewer slumps.", opts:[
    { zh:"无", en:"None", cost:0, g:1, boost:0 }, { zh:"定期咨询", en:"Regular sessions", cost:6000, g:1.15, boost:0.2 }, { zh:"专属心理师", en:"Personal psychologist", cost:20000, g:1.3, boost:0.4 } ] },
  elite: { zh:"顶级团队", en:"Elite team", tip:"数据分析师、营养师、私人经纪；在教练、体能师、理疗师之外叠加，成年后更容易提高能力上限", tipEn:"Analyst, nutritionist, personal agent; stacks on top of coach, fitness trainer and physio, and makes it easier to raise skill ceilings.", opts:[ { zh:"无", en:"None", cost:0 }, { zh:"组建", en:"Build it", cost:25000 } ] }
};
D.BASE_ADULT = { zh:"职业训练基地", en:"Pro training base", tip:"国家队训练中心：世界前 150 且协会支持时免费，心理成长略快、国家队和奥运优先；海外职业基地：成长更快、伤病恢复更快", tipEn:"National team center: free if you're top 150 with federation backing; slightly faster mental growth, priority for national team and Olympics. Overseas base: faster growth and quicker injury recovery.", opts:[
  { zh:"个人团队训练", en:"Own team", cost:0, g:1.0 },
  { zh:"国家队训练中心", en:"National team center", cost:1000, g:1.04, nat:true },
  { zh:"海外基地·西班牙", en:"Overseas base · Spain", cost:4000, g:1.08, aca:"ESP" },
  { zh:"海外基地·美国", en:"Overseas base · USA", cost:4000, g:1.08, aca:"USA" },
  { zh:"私人训练中心", en:"Your own training center", cost:0, g:1.10, own:true } ] };
D.REGIONS = { HKG:1, TPE:1 };
D.REGION_ZH = [["国家队训练中心","地区代表队训练中心"],["国家训练中心","地区网球训练中心"],["国家队","地区代表队"],["全国青少年赛","地区青少年赛"],["国内青少年","本地青少年"],["代表国家出战","代表地区出战"],["为国出战","代表地区出战"],["国家网球的","地区网球的"],["同胞球员","同乡球员"],[" · 全国 "," · 地区 "]];
D.REGION_EN = [["National Training Center","Regional Training Center"],["National team center","Regional team center"],["national team","regional team"],["National Juniors","Regional Juniors"],["National juniors","Regional juniors"],["a national junior title","a regional junior title"],[" · national "," · regional "],["Play for your country","Play for your region"],["Playing for your country","Playing for your region"],["your country's tennis","your region's tennis"],["your compatriot ","your fellow hometown player "]];
TC.rt = function(g, s){
  if(!s || typeof s !== "string" || !g || !D.REGIONS[g.country]) return s;
  var L = TC.lang === "en" ? D.REGION_EN : D.REGION_ZH;
  for(var i = 0; i < L.length; i++) s = s.split(L[i][0]).join(L[i][1]);
  return s;
};
D.BK_MAX = 3;
D.P_BASE = 83.0;
D.GROW_FLOOR = 0.25;
D.TRAIN_MULT = 1.8;
D.YR_P = 0.3; D.YR_MAX = 6;
D.LEG_ADJ = 1.6;
D.SLAM_LATE = 1.75;
D.SLAM_FORM = 2.0;
D.HUNT = 0.35; D.HUNT_MAX = 3.5;
D.STYLE_EDGE = 1.2;
D.STYLE_BEATS = {
  craft: ["baseline", "bhSolid"],
  baseline: ["fhAttack", "bigServe"],
  fhAttack: ["counter", "craft"],
  counter: ["serveVolley", "netRusher"],
  bhSolid: ["bigServe", "serveVolley"],
  bigServe: ["fhAttack", "counter"],
  serveVolley: ["baseline", "craft"],
  netRusher: ["craft", "bhSolid"]
};
D.LEG_ADJ_F = 0.4; D.SLAM_LATE_F = 1.75; D.P_F = 0.1;
D.SLAM_FORM_F = 1.2; D.HUNT_F = 0.175; D.HUNT_MAX_F = 1.75; D.M_LATE_F = 1.6;
D.ONEOFF = [
  { k:"camp",    zh:"季前集训营", en:"Preseason camp",   cost:8000,    per:"year", lim:1, tip:"训练重点提升（每年一次）", tipEn:"Boosts your training focus (once a year)" },
  { k:"spa",     zh:"理疗疗养周", en:"Recovery week",   cost:6000,    per:"year", lim:1, tip:"休息一周，之后两个月伤病风险减半（每年一次）", tipEn:"A week off; half the injury risk for the next two months (once a year)" },
  { k:"gig",     zh:"商业站台", en:"Sponsor appearance",     cost:0,       per:"year", lim:1, tip:"出席一场商业活动赚一笔，人气越高赚得越多；占用一周（每年一次）", tipEn:"Get paid for a commercial event; bigger name, bigger fee. Takes a week (once a year)" },
  { k:"charity", zh:"成立慈善基金", en:"Start a charity foundation", cost:500000,  per:"once", grp:"give", tip:"人气大涨，结局留名（一生一次）；之后每年按比例自动捐款，可以抵税", tipEn:"Big popularity boost and a line in your legacy (once per career); afterwards a share of your income is donated each year, tax-deductible" },
  { k:"academy", zh:"创办网球学院", en:"Open a tennis academy", cost:3000000, per:"once", grp:"give", tip:"人气大涨，退役后的事业（一生一次）；头两年每年投入 $300,000，之后开始盈利", tipEn:"Big popularity boost and a business after you retire (once per career); costs $300,000 a year for two years, then turns a profit" }
];
D.LUXURY = [
  { k:"trip",    zh:"环球旅行", en:"World trip",       cost:80000,    rep:true },
  { k:"watch",   zh:"收藏名表", en:"Luxury watch",       cost:150000,   rep:true },
  { k:"car",     zh:"跑车", en:"Sports car",           cost:350000 },
  { k:"parents", zh:"给父母买房", en:"House for your parents",     cost:1200000 },
  { k:"court",   zh:"资助家乡球场", en:"Fund a hometown court",   cost:300000,   pop:1 },
  { k:"villa",   zh:"海边别墅", en:"Beach villa",       cost:3000000 },
  { k:"yacht",   zh:"游艇", en:"Yacht",           cost:5000000 },
  { k:"museum",  zh:"个人网球博物馆", en:"Personal tennis museum", cost:2000000 },
  { k:"center",  zh:"私人训练中心", en:"Private training center",   cost:1500000 },
  { k:"jet", e:"✈️",     zh:"私人飞机", en:"Private jet",       cost:20000000 },
  { k:"tech",    zh:"投资科技公司", en:"Back a tech startup", cost:2000000 },
  { k:"event",   zh:"赛事股份", en:"Stake in a tournament", cost:10000000 }
];
D.LUX_BK = {
  parents: { k:"mnt",  d:1.0, t:"爸妈搬进了新房子，再也不用为你操心。你在关键分上前所未有地放松。", tEn:"Mom and Dad moved into their new house and stopped worrying about you. You've never been calmer on big points." },
  jet:     { k:"body", d:1.0, t:"再也不用红眼航班转机，你的身体恢复得比以前好多了。", tEn:"No more red-eyes and layovers. Your body recovers far better now." },
  villa:   { k:"mnt",  d:0.5, t:"海边的清晨让你学会了慢下来，比赛里也更沉得住气。", tEn:"Mornings by the sea taught you to slow down. You stay cooler in matches, too." },
  museum:  { k:"vari", d:1.0, t:"整理博物馆的老录像时，你从老前辈的打法里学到了几招。", tEn:"Sorting old match tapes for the museum, you picked up a few tricks from the greats." }
};
D.OFFPLAN = [
  { k:"rest",  zh:"彻底休息", en:"Full rest",       tip:"新赛季前两个月伤病减半，职业寿命略增", tipEn:"Half the injuries for the first two months; a slightly longer career" },
  { k:"fit",   zh:"度假 + 体能", en:"Vacation + fitness",    tip:"身体提升", tipEn:"Fitness up" },
  { k:"tech",  zh:"度假 + 技术", en:"Vacation + technique",    tip:"训练重点提升", tipEn:"Training focus up" },
  { k:"camp",  zh:"热带集训营", en:"Tropical training camp",     tip:"$25,000：身体、技术、心理都有提升", tipEn:"$25,000: fitness, technique and mental all improve" },
  { k:"elite", zh:"强化训练", en:"Intensive block",       tip:"$120,000：高原 + 专项强化，身体和训练重点提升明显", tipEn:"$120,000: altitude plus targeted work. Big gains in fitness and training focus" },
  { k:"biz",   zh:"商业与公益", en:"Business & charity",     tip:"人气和收入提升", tipEn:"More popularity and income" },
  { k:"teach", zh:"公益教学", en:"Kids' clinics",       tip:"给孩子们上网球课：人气小涨，教别人的时候偶尔会对自己的技术有新领悟", tipEn:"Teach kids tennis: a small popularity bump, and teaching sometimes sparks new ideas about your own game" }
];
D.TAX = { free: 100000, rate: 0.35 };
D.LIVING = [ [20, 9000], [100, 4000], [200, 1600], [99999, 600] ];
D.FAMILY = [
  { zh:"普通家庭", en:"Working-class family", fund:25000,  month:2000 },
  { zh:"小康家庭", en:"Middle-class family", fund:60000,  month:3500 },
  { zh:"富裕家庭", en:"Wealthy family", fund:250000, month:9000 }
];
D.STYLES = [
  { k:"show",  zh:"表演型", en:"Showman", pop:1.25 },
  { k:"calm",  zh:"冷静型", en:"Cool head", pop:0.85 },
  { k:"topic", zh:"话题型", en:"Headline-maker", pop:1.35 },
  { k:"warm",  zh:"亲和型", en:"Fan favorite", pop:1.1 }
];

D.TITLES = {
  srv:   { early:"少年成名的重炮手", late:"大器晚成的发球机器", long:"常青的发球大炮", meteor:"昙花一现的重炮" },
  base:  { early:"少年成名的底线天才", late:"大器晚成的底线磐石", long:"常青的底线铁人", meteor:"流星般的底线少年" },
  net:   { early:"少年成名的网前艺术家", late:"大器晚成的截击大师", long:"常青的网前老狐狸", meteor:"一闪而过的网前精灵" },
  all:   { early:"少年成名的全能天才", late:"大器晚成的全能战士", long:"常青的全能宗师", meteor:"流星般的全能少年" }
};
D.TITLES_EN = {
  srv:   { early:"Teen-prodigy big server", late:"Late-blooming serve machine", long:"Evergreen big server", meteor:"Shooting-star big server" },
  base:  { early:"Teen-prodigy baseliner", late:"Late-blooming baseline rock", long:"Evergreen baseline ironman", meteor:"Shooting-star baseliner" },
  net:   { early:"Teen-prodigy net artist", late:"Late-blooming volley master", long:"Evergreen net fox", meteor:"Shooting-star net wizard" },
  all:   { early:"Teen-prodigy all-rounder", late:"Late-blooming all-court warrior", long:"Evergreen all-court master", meteor:"Shooting-star all-rounder" }
};

D.COHORT_ALIVE = [[12,1000],[13,880],[14,720],[15,560],[16,430],[17,320],[18,220],[19,160],[20,120],[22,75],[24,50],[26,36],[28,26],[30,18],[32,12],[34,7],[36,3.5],[38,1.5],[40,0.6],[43,0.1]];

D.LEGENDS = {
  m: [
    { n:"Jack Conley", c:"USA", by:1952, pk:94, pa:25, ra:39 },
    { n:"Bo Bergqvist", c:"SWE", by:1956, pk:96, pa:24, ra:27 },
    { n:"Jim McEvoy", c:"USA", by:1959, pk:95, pa:25, ra:33 },
    { n:"Igor Lenk", c:"CZE", by:1960, pk:95, pa:26, ra:34 },
    { n:"Max Wiklund", c:"SWE", by:1964, pk:93, pa:24, ra:32 },
    { n:"Erik Edlund", c:"SWE", by:1966, pk:94, pa:25, ra:30 },
    { n:"Benno Becht", c:"GER", by:1967, pk:94, pa:22, ra:31 },
    { n:"Alex Avery", c:"USA", by:1970, pk:94.5, pa:29, ra:36 },
    { n:"Paul Sandros", c:"USA", by:1971, pk:96.5, pa:25, ra:31 },
    { n:"Jon Cooper", c:"USA", by:1970, pk:93, pa:22, ra:30 },
    { n:"Guilherme Kunz", c:"BRA", by:1976, pk:93, pa:24, ra:31 },
    { n:"Maxim Safarov", c:"RUS", by:1980, pk:93, pa:22, ra:29 },
    { n:"Lachlan Hewson", c:"AUS", by:1981, pk:94, pa:21, ra:34 },
    { n:"Aaron Rodd", c:"USA", by:1982, pk:93.5, pa:22, ra:30 },
    { n:"Reto Feldmann", c:"SUI", by:1981, pk:97.5, pa:26, ra:39 },
    { n:"Raúl Navas", c:"ESP", by:1986, pk:97.5, pa:25, ra:38 },
    { n:"Nikola Đorić", c:"SRB", by:1987, pk:98, pa:28, ra:39 },
    { n:"Alistair Murdoch", c:"GBR", by:1987, pk:95, pa:29, ra:37 },
    { n:"Silvan Wavra", c:"SUI", by:1985, pk:93.5, pa:30, ra:37 },
    { n:"Julián del Prado", c:"ARG", by:1988, pk:93.5, pa:21, ra:33 },
    { n:"Dominik Thaler", c:"AUT", by:1993, pk:93, pa:26, ra:30 },
    { n:"Danil Medvin", c:"RUS", by:1996, pk:94.5, pa:25, ra:34 },
    { n:"Anton Zverin", c:"GER", by:1997, pk:94, pa:26, ra:35 },
    { n:"Stavros Tsitsos", c:"GRE", by:1998, pk:93, pa:22, ra:33 },
    { n:"Kristian Rudd", c:"NOR", by:1998, pk:92.5, pa:24, ra:34 },
    { n:"Trent Fritsche", c:"USA", by:1997, pk:92.5, pa:27, ra:35 },
    { n:"Fabien Augé", c:"CAN", by:2000, pk:92, pa:22, ra:33 },
    { n:"Jacopo Senner", c:"ITA", by:2001, pk:96.5, pa:24, ra:35 },
    { n:"Henrik Runge", c:"DEN", by:2003, pk:92.5, pa:21, ra:34 },
    { n:"Carmelo Alcántara", c:"ESP", by:2003, pk:97, pa:23, ra:35 }
  ],
  f: [
    { n:"Carrie Everton", c:"USA", by:1954, pk:95, pa:24, ra:34 },
    { n:"Marta Navrátil", c:"USA", by:1956, pk:96.5, pa:27, ra:38 },
    { n:"Sabine Graff", c:"GER", by:1969, pk:97, pa:20, ra:30 },
    { n:"Monika Selić", c:"USA", by:1973, pk:96, pa:19, ra:30 },
    { n:"Ana Sánchez Vera", c:"ESP", by:1971, pk:93, pa:23, ra:31 },
    { n:"Marina Hinz", c:"SUI", by:1980, pk:94.5, pa:18, ra:27 },
    { n:"Laura Devon", c:"USA", by:1976, pk:94, pa:24, ra:31 },
    { n:"Valerie Winslow", c:"USA", by:1980, pk:95, pa:21, ra:38 },
    { n:"Sasha Winslow", c:"USA", by:1981, pk:98, pa:23, ra:40 },
    { n:"Julie Henrard", c:"BEL", by:1982, pk:95, pa:25, ra:29 },
    { n:"Kim Claes", c:"BEL", by:1983, pk:94, pa:27, ra:29 },
    { n:"Maria Sharova", c:"RUS", by:1987, pk:94, pa:20, ra:32 },
    { n:"李楠", nEn:"Li Nan", c:"CHN", by:1982, pk:92.5, pa:31, ra:32 },
    { n:"Victoria Azarova", c:"BLR", by:1989, pk:93.5, pa:23, ra:36 },
    { n:"Caroline Wozny", c:"DEN", by:1990, pk:92.5, pa:27, ra:30 },
    { n:"Petra Kvetová", c:"CZE", by:1990, pk:93, pa:21, ra:34 },
    { n:"Angela Kerner", c:"GER", by:1988, pk:93, pa:28, ra:36 },
    { n:"Nanami Oshiro", c:"JPN", by:1997, pk:94, pa:22, ra:31 },
    { n:"Amber Barton", c:"AUS", by:1996, pk:95, pa:25, ra:26 },
    { n:"Ida Świderska", c:"POL", by:2001, pk:96.5, pa:22, ra:33 },
    { n:"Alina Sabalevich", c:"BLR", by:1998, pk:96, pa:26, ra:35 },
    { n:"Cora Gaffney", c:"USA", by:2004, pk:95, pa:22, ra:35 },
    { n:"Erika Rybina", c:"KAZ", by:1999, pk:94.5, pa:25, ra:35 },
    { n:"郑亦文", nEn:"Zheng Yiwen", c:"CHN", by:2002, pk:93, pa:24, ra:34 },
    { n:"Mila Andronova", c:"RUS", by:2007, pk:95, pa:22, ra:35 }
  ]
};
D.FUTURE_LEGENDS = { from: 2005, every: 4, top: [95.5, 97.5], elite: [93, 95] };

D.SURF_BIAS = {
  ESP:{ clay:2 }, ARG:{ clay:2 }, CHI:{ clay:1.8 }, ITA:{ clay:1.5 }, BRA:{ clay:1.5 }, POR:{ clay:1.2 }, SRB:{ clay:1, hard:0.5 }, CRO:{ clay:1 },
  FRA:{ clay:1, indoor:0.8 }, GER:{ indoor:1, clay:0.6 }, AUT:{ clay:1.2 }, SUI:{ indoor:1, grass:0.5 }, CZE:{ indoor:1, clay:0.6 }, POL:{ hard:0.8, clay:0.5 },
  GBR:{ grass:2, indoor:0.8 }, AUS:{ grass:1.2, hard:1 }, NZL:{ grass:1, hard:0.8 }, USA:{ hard:1.5 }, CAN:{ hard:1, indoor:1 },
  RUS:{ indoor:1.5, hard:0.6 }, BLR:{ indoor:1.2, hard:0.6 }, UKR:{ indoor:1, hard:0.5 }, KAZ:{ indoor:1, hard:0.5 }, NOR:{ clay:1, indoor:0.8 }, DEN:{ indoor:1 }, SWE:{ indoor:1, clay:0.6 },
  NED:{ indoor:0.8, grass:0.5 }, BEL:{ indoor:1, clay:0.5 }, CHN:{ hard:1 }, JPN:{ hard:1, grass:0.3 }, KOR:{ hard:1 }, TPE:{ hard:1 }, HKG:{ hard:1 }, SGP:{ hard:1 }, IND:{ hard:1, grass:0.3 }
};
D.ACADEMIES = [ { k:"ESP", n:"西班牙网球学院", nEn:"a Spanish tennis academy", s:["clay","grass"] }, { k:"USA", n:"美国网球学院", nEn:"an American tennis academy", s:["hard","indoor"] } ];

D.PLAYSTYLES = {
  serveVolley:"发球上网型", bigServe:"重炮发球型", netRusher:"网前截击型", counter:"防守反击型",
  fhAttack:"正手进攻型", bhSolid:"双反稳健型", craft:"技巧多变型", allCourt:"全场型", baseline:"底线相持型"
};
D.PLAYSTYLES_EN = {
  serveVolley:"Serve-and-volleyer", bigServe:"Big server", netRusher:"Net rusher", counter:"Counterpuncher",
  fhAttack:"Forehand attacker", bhSolid:"Solid two-hander", craft:"Crafty shotmaker", allCourt:"All-courter", baseline:"Baseline grinder"
};

D.MEDIA = [ [1995, "电视和报纸"], [2008, "电视和网络"], [9999, "社交媒体"] ];
D.MEDIA_EN = [ [1995, "TV and newspapers"], [2008, "TV and the internet"], [9999, "social media"] ];

D.HEIGHT_FRAC = {
  m: [[12,0.82],[13,0.86],[14,0.91],[15,0.95],[16,0.975],[17,0.99],[18,0.997],[19,1]],
  f: [[12,0.90],[13,0.95],[14,0.98],[15,0.993],[16,1]]
};

D.SCHOOLS = [
  { n:"斯坦福大学", nEn:"Stanford", t:3 }, { n:"加州大学洛杉矶分校", nEn:"UCLA", t:3 }, { n:"南加州大学", nEn:"USC", t:3 }, { n:"德克萨斯大学奥斯汀分校", nEn:"Texas", t:3 },
  { n:"佐治亚大学", nEn:"Georgia", t:3 }, { n:"弗吉尼亚大学", nEn:"Virginia", t:3 }, { n:"俄亥俄州立大学", nEn:"Ohio State", t:3 }, { n:"北卡罗来纳大学", nEn:"North Carolina", t:3 },
  { n:"田纳西大学", nEn:"Tennessee", t:2 }, { n:"佛罗里达大学", nEn:"Florida", t:2 }, { n:"维克森林大学", nEn:"Wake Forest", t:2 }, { n:"德州基督教大学", nEn:"TCU", t:2 },
  { n:"贝勒大学", nEn:"Baylor", t:2 }, { n:"杜克大学", nEn:"Duke", t:2 }, { n:"密歇根大学", nEn:"Michigan", t:2 }, { n:"肯塔基大学", nEn:"Kentucky", t:2 },
  { n:"佩珀代因大学", nEn:"Pepperdine", t:2 }, { n:"德州农工大学", nEn:"Texas A&M", t:2 }, { n:"哥伦比亚大学", nEn:"Columbia", t:1 }, { n:"哈佛大学", nEn:"Harvard", t:1 },
  { n:"普林斯顿大学", nEn:"Princeton", t:1 }, { n:"伊利诺伊大学", nEn:"Illinois", t:1 }, { n:"华盛顿大学", nEn:"Washington", t:1 }, { n:"图兰大学", nEn:"Tulane", t:1 },
  { n:"圣地亚哥大学", nEn:"San Diego", t:1 }, { n:"南卫理公会大学", nEn:"SMU", t:1 }, { n:"孟菲斯大学", nEn:"Memphis", t:1 }, { n:"爱达荷大学", nEn:"Idaho", t:1 }
];

D.OPP_SHIFT = 3.5;
D.OLYMPICS = {
  1988:["首尔","Seoul","hard"], 1992:["巴塞罗那","Barcelona","clay"], 1996:["亚特兰大","Atlanta","hard"], 2000:["悉尼","Sydney","hard"], 2004:["雅典","Athens","hard"],
  2008:["北京","Beijing","hard"], 2012:["伦敦","London","grass"], 2016:["里约","Rio","hard"], 2021:["东京","Tokyo","hard"], 2024:["巴黎","Paris","clay"], 2028:["洛杉矶","Los Angeles","hard"], 2032:["布里斯班","Brisbane","hard"]
};
D.PTS_BY_RANK.forEach(function(p){ if(p[0] >= 20) p[1] *= 0.85; });
[D.OVR_BY_RANK, D.JOVR_BY_RANK].forEach(function(tab){ tab.forEach(function(p){ p[1] += D.OPP_SHIFT; }); });

D.ACHIEVEMENTS = [
  { k:"firstTrophy", e:"🥉", zh:"第一座职业奖杯", en:"First pro trophy", d:"拿到任意职业赛冠军", dEn:"Win any pro title" },
  { k:"tourTitle", e:"🏆",   zh:"巡回赛冠军", en:"Tour champion",     d:"拿到 250 赛及以上冠军", dEn:"Win a title at 250 level or above" },
  { k:"top100", e:"💯",      zh:"百强之一", en:"Top 100",       d:"世界排名进入前 100", dEn:"Reach the world top 100" },
  { k:"top10", e:"🔟",       zh:"十大高手", en:"Top 10",       d:"世界排名进入前 10", dEn:"Reach the world top 10" },
  { k:"no1", e:"🔝",         zh:"世界第一", en:"World No. 1",       d:"登上世界第一", dEn:"Become world No. 1" },
  { k:"slam", e:"🎾",        zh:"大满贯冠军", en:"Slam champion",     d:"拿到大满贯单打冠军", dEn:"Win a Grand Slam singles title" },
  { k:"career", e:"💎",      zh:"全满贯", en:"Career Grand Slam",         d:"四大满贯都拿过冠军", dEn:"Win all four Slams" },
  { k:"slam10", e:"🐐",      zh:"十冠王", en:"Ten-Slam club",         d:"拿到 10 个大满贯", dEn:"Win 10 Slams" },
  { k:"finals", e:"🌟",      zh:"年终王者", en:"Year-End king",       d:"拿到年终总决赛冠军", dEn:"Win the Year-End Finals" },
  { k:"olyGold", e:"🥇",     zh:"奥运金牌", en:"Olympic gold",       d:"拿到奥运会单打金牌", dEn:"Win Olympic singles gold" },
  { k:"dslam", e:"🤝",       zh:"双打大满贯", en:"Doubles Slam",     d:"拿到大满贯双打冠军", dEn:"Win a Grand Slam doubles title" },
  { k:"dblTop10", e:"👯",    zh:"双打专家", en:"Doubles specialist",       d:"双打排名进入前 10", dEn:"Reach the doubles top 10" },
  { k:"goldSlam", e:"💫",    zh:"金满贯", en:"Golden Slam",         d:"四大满贯都拿过冠军，再加一枚奥运单打金牌", dEn:"Win all four Slams plus Olympic singles gold" },
  { k:"masters", e:"👑",     zh:"金大师 / 金皇冠", en:"Golden Masters",  d:"集齐全部 1000 赛的冠军", dEn:"Win every 1000-level event at least once" },
  { k:"ncaa", e:"🎓",        zh:"全美大学冠军", en:"NCAA champion",   d:"拿到 NCAA 单打冠军", dEn:"Win the NCAA singles title" },
  { k:"junior", e:"🌱",      zh:"青少年大满贯", en:"Junior Grand Slam",     d:"拿到青少年大满贯冠军", dEn:"Win a Junior Grand Slam title" },
  { k:"hof", e:"🏛",         zh:"名人堂", en:"Hall of Fame",         d:"退役五年后入选网球名人堂", dEn:"Get inducted into the Tennis Hall of Fame five years after retiring" },
  { k:"forty", e:"🧓",       zh:"四十不惑", en:"Still going at 40",       d:"打到 40 岁才退役", dEn:"Play on until 40 before retiring" },
  { k:"pioneer", e:"🚩",     zh:"开拓者", en:"Trailblazer",         d:"从网球还没兴起的国家或地区打进世界前 100（年代越早，符合的地方越多）", dEn:"Reach the world top 100 from a place where pro tennis was still rare (more places count in earlier eras)" },
  { k:"giant", e:"🗡",       zh:"屠龙", en:"Giant killer",           d:"击败一代名将", dEn:"Beat an all-time great" },
  { k:"rival", e:"⚔️",       zh:"一生之敌", en:"Rival for life",       d:"和宿敌交手 15 次以上", dEn:"Face your Rival 15+ times" },
  { k:"transfer", e:"🛂",    zh:"异乡人", en:"New flag",         d:"转籍后代表新的国家出战", dEn:"Switch and represent a new country" },
  { k:"comeback", e:"🌈",    zh:"风波之后", en:"Back from the ban",       d:"误服禁药被禁赛，复出后又打了一年以上", dEn:"Come back from an accidental doping ban and play on for more than a year" },
  { k:"jet", e:"✈️",         zh:"空中飞人", en:"Jet-setter",       d:"买下私人飞机", dEn:"Buy a private jet" },
  { k:"giver", e:"💗",       zh:"回馈网球", en:"Giving back",       d:"同时成立慈善基金和网球学院", dEn:"Start both a charity foundation and a tennis academy" },
  { k:"pastLife", e:"🔮",    zh:"前世今生", en:"Past lives",       d:"在赛场上遇到「上一局的自己」", dEn:"Meet your self from a previous run on court" },
  { k:"triple", e:"🎯", zh:"三线冠军", en:"Triple threat", d:"单打、双打、混双都拿过大满贯", dEn:"Win Slams in singles, doubles and mixed" },
  { k:"teamCup", e:"🏅", zh:"为国捧杯", en:"For the team", d:"拿到任意一项团体赛冠军", dEn:"Win any team championship" },
  { k:"allSurf", e:"🗺", zh:"全场地", en:"All-court champion", d:"硬地、红土、草地都拿过大满贯单打冠军", dEn:"Win singles Slams on hard, clay and grass" },
  { k:"city5", e:"🏰", zh:"一城之主", en:"King of the city", d:"同一站巡回赛单打夺冠 5 次", dEn:"Win the same tour event five times in singles" },
  { k:"horse", e:"🐎", zh:"黑马", en:"Dark horse", d:"从资格赛打进大满贯 16 强，并且至少赢过一名种子", dEn:"Go from qualifying to the last 16 at a Slam, beating at least one seed" },
  { k:"ageless", e:"🕰", zh:"不老传说", en:"Ageless", d:"35 岁以后拿到大满贯单打冠军", dEn:"Win a singles Slam at 35 or older" },
  { k:"crownless", e:"🪄", zh:"无冕之王", en:"Crown without a Slam", d:"还没拿过大满贯，就登上世界第一", dEn:"Reach world No. 1 before winning a Slam" },
  { k:"threeRU", e:"🥈", zh:"三亚", en:"Always the runner-up", d:"输掉 3 次大满贯单打决赛", dEn:"Lose three Slam singles finals" },
  { k:"scout", e:"🔭", zh:"伯乐", en:"Star maker", d:"你的巡回教练靠你的成绩成了名帅", dEn:"Your results turn your touring coach into a star coach" },
  { k:"couple", e:"💞", zh:"网坛CP", en:"Tennis duo", d:"和另一半一起拿到双打或团体赛冠军", dEn:"Win a doubles or team title with your partner" },
  { k:"gala", e:"🎖", zh:"年会不停", en:"Awards season", d:"拿过 3 种不同的年度奖项", dEn:"Win three different season awards" },
  { k:"decade", e:"🧭", zh:"十年之约", en:"Ten years together", d:"职业生涯里和同一位教练合作满 10 年", dEn:"Work with the same coach for ten years as a pro" },
  { k:"dblCareer", e:"💠", zh:"单双全满贯", en:"Double Career Slam", d:"四大满贯的单打和双打冠军全部集齐", dEn:"Win all four Slams in both singles and doubles" },
  { k:"hero", e:"🎆", zh:"民族英雄", en:"National hero", d:"奥运单打金牌、奥运双打金牌、混合团体赛冠军、男子或女子团体赛冠军，一生集齐", dEn:"Win Olympic gold in singles and doubles, plus the mixed team title and the men's or women's team title" }
];

D.RARITY = [[1,0.002],[10,0.008],[50,0.03],[100,0.043],[200,0.085],[500,0.42],[1000,0.85]];

D.QUESTIONS = {
  12:{ q:"12 岁，第一次走进专项训练馆。你为什么拿起球拍？", a:["因为喜欢打球的感觉","想让家人骄傲","想成为世界第一","说不清，就是停不下来"],
       qEn:"Age 12, your first day at a real training center. Why did you pick up a racquet?", aEn:["I just love how it feels to hit","To make my family proud","To be world No. 1","Can't explain it. I just can't stop"] },
  18:{ q:"18 岁，站在人生的岔路口。你最怕什么？", a:["怕努力了还是不够好","怕让家人失望","怕受伤","什么都不怕"],
       qEn:"Age 18, at a crossroads. What scares you most?", aEn:["Working this hard and still not being good enough","Letting my family down","Getting hurt","Nothing"] },
  25:{ q:"25 岁。如果没有网球，你现在会在做什么？", a:["坐在办公室里上班","还在读书","大概也在某个球场上","没想过，也不敢想"],
       qEn:"Age 25. Without tennis, what would you be doing now?", aEn:["Sitting at a desk job","Still in school","Probably on some court anyway","Never thought about it. Don't dare to"] },
  30:{ q:"30 岁。你觉得自己还能打多久？", a:["打到打不动为止","再拼两三年","看身体的意思","已经在想退役后的生活了"],
       qEn:"Age 30. How much longer can you play?", aEn:["Until my body says no","Two or three more years","Up to my body","Already thinking about life after tennis"] },
  99:{ q:"告别赛结束了。想对 12 岁的自己说什么？", a:["谢谢你当年没有放弃","别怕，后面会很精彩","多陪陪家人","再来一次，我还选网球"],
       qEn:"The farewell match is over. What would you tell your 12-year-old self?", aEn:["Thanks for not giving up","Don't be scared. The best is yet to come","Spend more time with family","Given another shot, I'd still pick tennis"] }
};

D.slamName = function(i, alias){ return TC.isEn() ? (alias ? D.SLAM_ALIAS_EN : D.SLAM_EN)[i] : (alias ? D.SLAM_ALIAS : D.SLAM_ZH)[i]; };
D.surfName = function(s){ return TC.isEn() ? (D.SURF_EN[s] || s) : (D.SURF_ZH[s] || s); };
var CITY_MAP = null;
D.cityName = function(zh){
  if(!TC.isEn() || !zh) return zh;
  if(!CITY_MAP){
    CITY_MAP = {};
    Object.keys(D.CITY_EN).forEach(function(k){ CITY_MAP[k] = D.CITY_EN[k]; });
    Object.keys(D.J500_WEEKS).forEach(function(w){ CITY_MAP[D.J500_WEEKS[w]] = D.J500_WEEKS_EN[w]; });
    Object.keys(D.JUNIOR_SPECIAL).forEach(function(w){ var e = D.JUNIOR_SPECIAL[w]; CITY_MAP[e.n] = e.nEn; });
    [D.CAL_M, D.CAL_W].forEach(function(cal){ Object.keys(cal).forEach(function(w){ var e = cal[w]; if(e.nEn) CITY_MAP[e.n] = e.nEn; }); });
    D.SLAM_ZH.forEach(function(z, i){ CITY_MAP[z] = D.SLAM_EN[i]; CITY_MAP[D.SLAM_ALIAS[i]] = D.SLAM_ALIAS_EN[i]; });
  }
  return CITY_MAP[zh] || zh;
};
D.lvName = function(lv, female){
  if(female && D.WLEVEL_ZH[lv]) return TC.isEn() ? D.WLEVEL_EN[lv] : D.WLEVEL_ZH[lv];
  return D.LEVELS[lv] ? TC.nm(D.LEVELS[lv]) : lv;
};
D.monthName = function(m){ return (TC.isEn() ? D.MONTH_EN : D.MONTH_ZH)[m]; };
D.titleName = function(st, sh){ var t = (TC.isEn() ? D.TITLES_EN : D.TITLES)[st]; return t ? t[sh] : ""; };
D.playstyleName = function(k){ return (TC.isEn() ? D.PLAYSTYLES_EN[k] : D.PLAYSTYLES[k]) || D.PLAYSTYLES[k] || k; };

D.NAMES_ADD2 = {
  "zh":{"m":["泽宇","俊熙","书豪","景行","思源","承志","博雅","致远","明哲","子昂","浩宇","昊天","一鸣","修远","望舒","绍辉","建宏","兆丰","怀瑾","松涛"],"mR":["Zeyu","Junxi","Shuhao","Jingxing","Siyuan","Chengzhi","Boya","Zhiyuan","Mingzhe","Ziang","Haoyu","Haotian","Yiming","Xiuyuan","Wangshu","Shaohui","Jianhong","Zhaofeng","Huaijin","Songtao"],
    "f":["若曦","芷晴","云舒","锦瑟","采薇","宛如","初夏","沐瑶","亦菡","安宁","书瑶","晚晴","听雨","幼薇","惠然","素心","丹青","梓萱","心怡","凌霜"],"fR":["Ruoxi","Zhiqing","Yunshu","Jinse","Caiwei","Wanru","Chuxia","Muyao","Yihan","Anning","Shuyao","Wanqing","Tingyu","Youwei","Huiran","Suxin","Danqing","Zixuan","Xinyi","Lingshuang"],
    "l":["钱","尹","黎","易","常","武","乔","贺","赖","龚","文","庞","樊","兰","殷","施","陶","洪","翟","安","颜","倪","严","牛","温","芦","季","俞","章","鲁"],"lR":["Qian","Yin","Li","Yi","Chang","Wu","Qiao","He","Lai","Gong","Wen","Pang","Fan","Lan","Yin","Shi","Tao","Hong","Zhai","An","Yan","Ni","Yan","Niu","Wen","Lu","Ji","Yu","Zhang","Lu"]},
  "ja":{"m":["海翔","彰","隆之","直树","凉太","和也","宽太","真司","律","奏"],"mR":["Kaito","Akira","Takayuki","Naoki","Ryota","Kazuya","Kanta","Shinji","Ritsu","Kanade"],"f":["真由","沙织","绫乃","千夏","咲良","夕子","纱季","日和","弥生","梨花"],"fR":["Mayu","Saori","Ayano","Chinatsu","Sakura","Yuuko","Saki","Hiyori","Yayoi","Rika"],"l":["森田","内田","高田","中山","福田","藤原","松尾","久保","野村","菊地","大塚","千叶","岩崎","樱井","安藤"],"lR":["Morita","Uchida","Takada","Nakayama","Fukuda","Fujiwara","Matsuo","Kubo","Nomura","Kikuchi","Otsuka","Chiba","Iwasaki","Sakurai","Ando"]},
  "ko":{"m":["镇宇","东炫","成浩","智勋","贤洙","恩成","尚民","承贤"],"mR":["Jin-woo","Dong-hyun","Sung-ho","Ji-hoon","Hyun-soo","Eun-sung","Sang-min","Seung-hyun"],"f":["河娜","美善","允雅","恩静","珠熙","瑞英","娜莉","贤贞"],"fR":["Ha-na","Mi-sun","Yun-ah","Eun-jung","Joo-hee","Seo-young","Na-ri","Hyun-jung"],"l":["闵","严","池","元","千","方","孔","咸","卞","廉"],"lR":["Min","Eom","Ji","Won","Cheon","Bang","Kong","Ham","Byun","Yeom"]},
  "en":{"m":["Aidan","Bradley","Callum","Dominic","Everett","Felix","Gavin","Hugo","Jonah","Keith","Leo","Mitchell","Neil","Owen","Quentin","Rhys","Scott","Tobias"],"f":["Alana","Beatrice","Cecilia","Delia","Erin","Fiona","Gemma","Holly","Imogen","Josie","Keira","Lydia","Miriam","Nora","Paige","Rowena","Stella","Tessa"],"l":["Ashby","Barrow","Colby","Deacon","Ellery","Farley","Garland","Hadley","Ingram","Kendrick","Langley","Merrick","Nash","Orton","Pryor","Radcliffe","Selby","Thatcher","Upton","Wexler","Yates","Holloway","Prescott","Whitlock"]},
  "es":{"m":["Agustín","Bruno","Claudio","Damián","Ezequiel","Gonzalo","Joaquín","Maximiliano","Nicolás","Santiago"],"f":["Abril","Belén","Catalina","Elisa","Florencia","Irene","Josefina","Lorena","Micaela","Pilar"],"l":["Acosta","Benavides","Cisneros","Duarte","Echeverría","Fuentes","Galván","Herrero","Ibarra","Ledesma","Mansilla","Navas","Olmedo","Pizarro","Quiroga","Rosales","Sandoval","Toledo","Urrutia","Zamora"]},
  "it":{"m":["Corrado","Edoardo","Flavio","Giorgio","Jacopo","Leonardo","Massimo","Pietro","Riccardo","Vittorio"],"f":["Arianna","Beatrice","Chiara","Eleonora","Flavia","Ginevra","Marta","Noemi","Silvia","Valentina"],"l":["Barone","Caruso","Donati","Farina","Gentile","Lombardi","Marchetti","Pellegrini","Riva","Santoro","Testa","Valenti","Vitale","Zanetti","Moretti","Ricci"]},
  "fr":{"m":["Adrien","Bastien","Cédric","Émile","Fabrice","Grégoire","Martin","Olivier","Quentin","Yann"],"f":["Anaïs","Camille","Élodie","Florence","Inès","Juliette","Margaux","Océane","Pauline","Sylvie"],"l":["Arnaud","Besson","Chevalier","Delmas","Étienne","Ferrand","Guillot","Hubert","Jacquet","Lambert","Maillard","Navarro","Perrin","Renaud","Tessier","Vidal"]},
  "de":{"m":["Anton","Bernd","Dominik","Fabian","Georg","Henrik","Julius","Leon","Moritz","Torben"],"f":["Anneke","Birte","Clara","Dorothea","Friederike","Greta","Johanna","Katharina","Merle","Svenja"],"l":["Adler","Brandt","Conrad","Ebert","Fuchs","Grimm","Hartmann","Jansen","Krüger","Lehmann","Neumann","Otto","Pohl","Richter","Sommer","Vogt"]},
  "ru":{"m":["Arseny","Denis","Gleb","Ignat","Kirill","Makar","Platon","Timofei"],"f":["Arina","Bogdana","Elina","Kira","Larisa","Milana","Polina","Zlata"],"l":{"m":["Afanasiev","Belov","Danilov","Egorov","Filatov","Gusev","Isaev","Kovalev","Loginov","Markov","Nazarov","Panov"],"f":["Afanasieva","Belova","Danilova","Egorova","Filatova","Guseva","Isaeva","Kovaleva","Loginova","Markova","Nazarova","Panova"]}},
  "cz":{"m":["Adam","Dominik","Filip","Jiří","Lukáš","Vojtěch"],"f":["Adéla","Barbora","Dominika","Klára","Petra","Tereza"],"l":{"m":["Bartoš","Havel","Kopecký","Marek","Navrátil","Pokorný","Říha","Souček","Tichý","Vávra"],"f":["Bartošová","Havlová","Kopecká","Marková","Navrátilová","Pokorná","Říhová","Součková","Tichá","Vávrová"]}},
  "pl":{"m":["Bartosz","Jakub","Krzysztof","Michał","Piotr","Wojciech"],"f":["Agata","Ewelina","Iwona","Magda","Natalia","Zofia"],"l":{"m":["Borkowski","Chmielewski","Domański","Kubiak","Lis","Malinowski","Nowicki","Pawlak","Sadowski","Zawadzki"],"f":["Borkowska","Chmielewska","Domańska","Kubiak","Lis","Malinowska","Nowicka","Pawlak","Sadowska","Zawadzka"]}}
};
Object.keys(D.NAMES_ADD2).forEach(function(k){
  var b = D.NAMES[k], a = D.NAMES_ADD2[k];
  var put = function(x, xr, y, yr){ y.forEach(function(v, i){ if(x.indexOf(v) < 0){ x.push(v); if(xr) xr.push(yr[i]); } }); };
  put(b.m, b.mR, a.m, a.mR); put(b.f, b.fR, a.f, a.fR);
  if(Array.isArray(b.l)) put(b.l, b.lR, a.l, a.lR); else a.l.m.forEach(function(v, i){ if(b.l.m.indexOf(v) < 0){ b.l.m.push(v); b.l.f.push(a.l.f[i]); } });
});
D.NAME_BAN = "0057ylx5vn9006zqwr659o00bffgc9d8z00it61366wi00kr1cp9zer00l66m8vuf200lgti8kpne00n3ph85v1400txlcmnp7100x7m44j6k2011f8d5pe66013vi5wr2ga019weiet96e01bk7x49d3401bqa9ahlgo01gwxxlbnxk01ogb25g9vb0200xsx53ii028rh35hfr102e1r87b3hb02gg4cr8qyq02sds43ip9a02ttejd0f7f0319b88tsp403czpneiu0k03x5kwfcrt403zonugyuwl0424hilnhow04dtxxybx7g04m583niozn04mnyxi7gwt04xqeahl6jv0560x2db98j059pk0qlkc305adfkcimt205asxvnbl9r05ffp9krqvd05ktg60694d05m9342d6oa06dj5j2dfie06pwrrwqabm071oen2o9a8071wkxlg0v4075ctu7dp31076esqf7wdk07djiap5h9u0843faizp88085g5wtj9np087ne0ldi6y08kdcngfmnn08lt0y9tw1v08thcdelkwv08wcljttlej08zzyjk9u2t091c5fv4lhy091j80vbt1t095dfss898r096lj8taebw09cbbff6ac309e3g8d9q5u09emxzka6du09g2rfoiwpp09tgrxnrs0u09txulorxt109uj8p3rl7q0a2uoxllour0a5c68ha6cn0afpci3xbf30ah11pk055d0ah4pzeef110aine33gxe60b4dvdaqex00b800247dx60ba8x04k1620bjtsgi5cfx0bmnsho9ah90bnokpikwaz0br8uabaf220bzy9cjion40c5i7gltlql0cc4hrvrn1m0ccnft0rscj0cdo289dfc20cn0ci77dfq0cntf3kb3d40cqllgi8rub0crd47nzwye0cxt50oqh0w0d0etiosuer0da583frg7h0dazmzha4490dbu6he2jkj0ddiqql7pti0dk7klzmgpz0erbdxg918j0eu00eccvd70eusbpyblhi0eyhqxsakqf0f1gn0xpewc0f3v12hi2nr0f5cyamyyop0fisj0fdzs50fj0is5uwcv0fpa4g6vcwa0fql55ffx1j0frpudq63s20ftrvgoknwx0g89vw0zq830ghf7tkn2fd0gjaspn4sce0gmnwdeuceh0go1vc7vq010grqzifnqil0guzvt6wy8v0gwat988qrf0gwtq6l50zd0gxow3v9an70gzos81gmoa0h0lmce9mmy0hb03u8t40b0hjgqrfoebj0hodgqgvuu10hoyg037fyu0hxfht7idej0hz9f2iho7l0imz175u3s60jg7yqy9b7w0jlqejzgkhj0jt1whrk0hj0ju5ltwmxmp0jwl4zvv6jo0kc6zod62rg0kdi59hatxt0ki4ukkw7o20kltknyaqx80ku1mzfpo7y0kv71dr4kzy0kw80doy1c80kyacpj6z690l5350h2aeg0l80e8bpe6t0l98tuuc44a0liko52lkkc0lso6ee2mjz0m4gmbzq14s0m68a3hgxux0mh3gabvxru0mhdn79gkqe0mjwhclkpii0mkjl25kmns0mlfl8nrdry0mo28w3r8e50mq3onfj8t80mrdcntlpny0nbe0ago1r80ngtarjskdc0nvq7v4zp850nw8xxpxf7j0o5eojbjab00o76fpo2u5y0oa2ezkhz9u0oiuh5s8w5b0ojsncel4oz0okpj9ri8f60olzv4u8t7f0pnkzn6e4ml0ps4h0ld9rw0pt4mnpkoyl0pz360m7qho0q866r3td3c0qf17dq5j6v0qfvqm38ogo0qgqha9gp210qm6trgpevj0qpmnpy7etk0qy2qac5x7n0rf0dvrsaeq0rqteuogxa70rvwe67r1v30rzovzmfkzp0s3w38bhp7y0s42tbfhbg00s6pe8b772p0sfxnh7w6850sfzutjiq310sr7pqg3drn0sx7p7rccdf0t3z7i1gpxy0t4kxycim910t624c8rmvi0t87haak6p60tbq3wpwbif0tsra9fhmc30twqzgtw69c0uazy6sdm8m0v0rlk59tzr0v4sqmb3uil0v7w2yxif320vnqbd0o5gu0vp01yro5e20vu5xvhj2bg0vwoav0z2270whdtdd9oef0wk0kdacky60wk2bqj5pny0wkl27gfjzx0wqf9litmbr0x1z8158cgi0xa0wf38bvi0xg3h8hfzaf0xk2v3f5y400xvb6snbvd30y18t8fgr3r0y1obuhqvjo0y31h48tuau0y80m6lx4070yib2li9x8a0ypo4dw5ts90z8vcps009w0zth6t18tm40ztw3te6n6p0zx6divz1o50zxpj01tr3b104dhmbp14l108mwotfdey10f5tvhhqhy10ffsu8orty10i70ffnoma10l90hfh14j10mpptji4rm10vfj91q2gq113xjmf9tsh11rwqzwcs3d121d3g1r7nl126yedgpsi512adxfnecrf12aowuuhtz712d33c3wk3612krrr7c1u612qfrtzzgzv12s0783w54x13473y3o5nm136sgy3pi6x13tr6slm4dn142r7rn93m1143ms1dfftt1488ilwn5qz1496kf5vqpm14e2v641jz314qalesznas14swj6rjk6v14vs5702lnd14zhd8c6y3n151z8wqzzdd158lu6x5e4715mx672qew315r1v40zwf615r2l2mlhzg15saazb1trm15v7c49oeyx161g7p98pup16gg2szq31116hwnrcqfvo16l2o45y85o16rftkmp4lw16zqiejkbpz1714ctbuzn3172awv6khls178jihai710179d8o2lh6s17ffd6wogew17rdo9v70ae180minqz4es18bvqa924ot18eh1sely9918emb0qfrp118f78fflbie18g1cy7bkaq18inr2y4qug18zyljpn2ng194uf5h5rrl195g0eb6p2p19656q17he719ai2lp1cmp19f2yujfiv419gg5whp4yb19in0m9on4519og9tbc23019vqaek46a21a6wk7s0c3p1agnfppgvmd1agom7gsbo81agq8l44ysl1auaw5aq4nt1b0abrvui731bjd4ida2641bm9bazwm281bn2uwdhpj01bwvrct1knx1c22ci6kgqh1cg2bdw1hat1cyx4k9j2ix1dm60ews4me1dvafzw2jlk1e4y94ske9o1e7l6chwdx21e82rc8qitz1eg5hsis5pg1eilyjvlmh61en98x7fl5h1eouxq1b63m1f0il1k26cz1f5uafgh5x41fbtsgemegd1fc0jq9x4yv1fm8bep5qmg1fmauu9egff1fq72wtfsmb1ftyztgdzlu1fz5ia8rgmg1gaypy3ejp61gdm1168w8k1gh0tl2ii6w1gy3x6bf8e11h2ku5q52om1hkoqpccfof1htpfcxs63y1hwzbutxbwn1i0ozcpgn211i4wq05u8t71icklk43d8e1iiefjtl3aa1it8j095h4t1ix6c2jabgh1jeno2ck22v1jfihtbibf11jgq9d9nln81jq0at07vuq1jqcprgrkmi1jy7b48570c1k17ociyhll1k2u9nwfqnr1k6cw9webio1k75sq7ccly1k80d8q0oiy1k9cznj90wa1kb2for4kog1kdastpoz721khb71rleuw1kjj1e3kzmq1kn1ncqrw3z1knc2ul2xc21kt5iamh3yw1kza67th5z61kze0kjpjkj1l36y2uy46f1l385djz0501l4tz8glejq1ldpj9z6s381lfn577t4bm1lnv6feoats1lopjz45cpa1lxu4imhcgs1m1m403sbyu1m22oivmddt1m5qgc5zbfm1m6abobk9kc1ml8suiasx71mmn4qhttgr1mpaeiz4o8u1mt1uiw5jix1n676yjqz3i1nd488hxdmd1njnteu2mzo1nk9r6r67jq1noxtqw8n211nwldajy7b01nxe7oeu69r1ocg26tr10v1odqt8zcswr1ojbv6jh7mv1olwlhj8rcj1ou6v2vtdfz1ox29f1vrsb1ozpez3ltdr1paykpazf011pb6h11lbtp1pi8rjtdkuv1pmsuyta6081po8dj8q2221pztveu701x1q8bptyb2od1qiqf16r1gu1qrm8z3h3431r0kdf9i21q1r18h4xavmw1r2t22y3bc71rh0x0ii05g1rpmlwl2fm21rtmlabii371rumr3z47ls1rwupe72hk21s4ifkkvgt41sjdta9w8ry1spenzva34h1ss7tsad1j01sy41pafkgu1t2reuawz3c1t5fxcexvnq1t6asojhk851taokfdxolb1tkt4nqr53o1tn6bld6e131ttu2o05je71uegckhu5zt1uext43w0m01uqhdlx3znt1urrtiad69w1uv7uc2gzh91uvumymmqjx1uwx0ox7u8w1uxj5bu7b0g1v2uufa7lbl1v7bvuwtthi1vdi4ndxjwm1vt6bwt1z3t1vvwicogxay1vxchlulkym1wq3i0gtxqy1wqcj4fxg7a1wtqtomdsnm1wv01lbfku81xgur81t6ng1xjtyk56uxs1xph8u2drqz1xqudvd3kp11xwf8xukjio1y7l7c9xzu41y9s7h2qs1m1yd13lbfcrd1yfyf11hph71yidk6we1bl1yieoe5rzw61ylcepiyqpk1ytmb39p9er1yz9pjk6e2l";
D.PIONEER = {
  m: { IND:9999, TPE:9999, HKG:9999, SGP:9999, PHI:9999, INA:9999, THA:9999, VIE:9999, MEX:9999, TUR:9999, EGY:9999, NGR:9999, PAK:9999, MON:9999, CYP:9999, PER:9999, ECU:9999, URU:9999,
       EST:9999, LAT:9999, LTU:9999, GEO:9999, TUN:9999, COL:9999, KOR:9999, ISR:9999, NZL:9999, CHN:1995, GRE:1997, KAZ:1980, JPN:1985, BUL:1988, UKR:1975, BLR:1975, NOR:1970, DEN:1975, POR:1980, POL:1978, BRA:1960, AUT:1960, SUI:1955 },
  f: { IND:9999, HKG:9999, SGP:9999, PHI:9999, INA:9999, THA:9999, VIE:9999, MEX:9999, EGY:9999, NGR:9999, PAK:9999, MON:9999, CYP:9999, PER:9999, ECU:9999, URU:9999,
       TPE:9999, TUR:9999, EST:9999, LTU:9999, GEO:9999, ISR:9999, CHI:9999, NOR:9999, NZL:9999, TUN:9999, POR:9999, CHN:1980, KAZ:1985, KOR:1975, COL:1985, POL:1985, GRE:1985, SRB:1970, LAT:1965, UKR:1972, JPN:1955, BRA:1985, AUT:1965, BUL:1960 }
};
D.nameKey = function(n){
  var a = 0x811c9dc5, b = 0x1234567, k, x;
  for(k = 0; k < n.length; k++){ x = n.charCodeAt(k); a = Math.imul(a ^ x, 16777619) >>> 0; b = Math.imul(b ^ x, 2654435761) >>> 0; b = (b ^ (b >>> 13)) >>> 0; }
  return ("0000000" + a.toString(36)).slice(-7) + ("0000000" + b.toString(36)).slice(-4);
};
D.isPioneer = function(code, gender, birthYear){ var y = D.PIONEER[gender === "f" ? "f" : "m"][code]; return !!y && birthYear <= y; };
D.DOPING_P = 0.00006;
D.DOM = { form: 1.6, same: 0.45, sameMax: 3.5, m: 0.07, mMax: 3, st0: 12, st: 0.12, stMax: 6 };
D.PRODIGY = 0.8;
D.DBL = { mate: 2, cap: 95, big: 0.6, opp: 1.6, only: -1.6 };
D.FLAG = { USA:"US", ESP:"ES", FRA:"FR", ITA:"IT", GER:"DE", GBR:"GB", AUS:"AU", CHN:"CN", JPN:"JP", KOR:"KR", SRB:"RS", ARG:"AR", BRA:"BR", CAN:"CA", NZL:"NZ", KAZ:"KZ", POL:"PL", CZE:"CZ", NED:"NL", BEL:"BE", NOR:"NO", DEN:"DK", GRE:"GR", CHI:"CL", POR:"PT", CRO:"HR", SUI:"CH", AUT:"AT", HUN:"HU", ROU:"RO", LAT:"LV", TUN:"TN", COL:"CO", SWE:"SE", IND:"IN", SGP:"SG", PHI:"PH", INA:"ID", THA:"TH", VIE:"VN", MEX:"MX", TUR:"TR", EGY:"EG", NGR:"NG", PAK:"PK", MON:"MC", CYP:"CY", PER:"PE", ECU:"EC", URU:"UY", BUL:"BG", GEO:"GE", LTU:"LT", EST:"EE" };
D.flag = function(c){ var f = D.FLAG[c]; return f ? String.fromCodePoint(0x1F1E6 + f.charCodeAt(0) - 65, 0x1F1E6 + f.charCodeAt(1) - 65) : ""; };

})();
