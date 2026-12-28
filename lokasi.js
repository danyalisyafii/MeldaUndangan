// Pilihan tempat dan dekor undangan. Taman (bawaan) ada di undangan.js; tempat lain cukup ditambah di sini.
// Koordinat ditulis pada gambar selebar 1500 x 844, lalu diubah ke ukuran dunia 1400 x 787,5.
(() => {
"use strict";
const DEKOR = {
  jawa: { nama: "Adat Jawa", ket: "Gebyok, kembar mayang, janur" },
};
const LOKASI = {
  taman: { nama: "Taman Bunga" },
  desa: {
    nama: "Terop Desa",
    walk: [
      [[100,268],[150,238],[230,230],[330,230],[395,242],[375,262],[368,300],[330,320],[250,295],[130,298],[95,285]],
      [[318,300],[368,300],[412,335],[420,380],[436,425],[500,455],[600,483],[690,462],[690,530],[578,530],[560,512],[470,486],[395,455],[366,420],[365,370],[350,335]],
      [[578,515],[690,495],[812,495],[925,515],[922,545],[860,580],[820,598],[820,750],[845,790],[845,835],[640,835],[625,805],[668,760],[685,600],[640,582],[578,552]],
      [[704,288],[796,288],[815,500],[685,500]],
      [[700,252],[798,252],[798,292],[700,292]],
      [[585,238],[915,238],[928,254],[572,254]],
      [[812,462],[895,483],[1000,455],[1066,428],[1085,385],[1088,345],[1125,312],[1160,300],[1145,335],[1138,370],[1142,415],[1105,458],[1030,486],[930,512],[812,530]],
      [[1110,240],[1180,222],[1225,234],[1330,266],[1385,262],[1390,280],[1330,300],[1240,302],[1165,305],[1125,314],[1120,270]],
      [[272,552],[310,542],[365,560],[450,583],[578,548],[645,560],[645,582],[600,580],[500,605],[440,640],[400,674],[345,654],[388,625],[386,603],[340,578]],
      [[226,718],[325,656],[345,648],[400,672],[392,680],[280,737]],
      [[215,722],[284,736],[250,765],[190,800],[160,844],[0,844],[0,795],[100,770],[160,748]],
      [[345,520],[370,480],[395,455],[470,486],[572,520],[572,550],[450,580],[330,545]],
      [[812,600],[925,545],[935,512],[1030,486],[1120,480],[1140,520],[1210,548],[1285,582],[1345,614],[1335,632],[1290,652],[1200,698],[935,700],[850,690],[815,690]],
      [[840,795],[1200,790],[1310,745],[1440,690],[1500,662],[1500,730],[1330,800],[1250,844],[840,844]],
    ],
    block: [[543,541,17,8],[656,607,18,8],[845,607,18,8],[953,541,17,8],[956,632,60,28],[1087,688,64,28],[1205,278,22,10],[344,510,16,7],[1405,708,50,14],[667,757,32,8],[833,757,32,8]],
    blockP: [[[1016,558],[1060,535],[1100,540],[1285,622],[1287,660],[1228,684],[1016,580]]],
    // Benda yang bisa menutupi orang di belakangnya: garis tepi, lalu garis kakinya
    occ: [
      { b: 543, p: [[524,503],[533,493],[552,492],[561,504],[559,524],[553,545],[532,545],[527,523]] },
      { b: 609, p: [[636,572],[645,560],[664,559],[674,572],[672,592],[666,612],[645,612],[640,592]] },
      { b: 609, p: [[827,572],[836,560],[856,559],[865,572],[863,592],[857,612],[835,612],[829,592]] },
      { b: 543, p: [[935,505],[944,493],[962,492],[971,505],[968,525],[962,545],[943,545],[937,525]] },
      { b: 636, p: [[892,588],[900,584],[914,568],[934,566],[936,583],[980,582],[980,567],[998,567],[999,585],[1017,587],[1020,604],[1015,640],[995,642],[995,661],[916,660],[916,641],[896,641]] },
      { b: 690, p: [[1020,640],[1040,632],[1040,620],[1059,616],[1062,628],[1085,623],[1113,630],[1115,619],[1133,620],[1133,634],[1152,638],[1150,692],[1131,690],[1130,711],[1046,709],[1045,694],[1022,692]] },
      { b: 585, p: [[1020,540],[1038,532],[1038,518],[1062,518],[1063,508],[1090,508],[1092,522],[1116,522],[1130,535],[1130,632],[1085,610],[1022,575]] },
      { b: 642, p: [[1130,535],[1150,540],[1153,538],[1165,552],[1180,560],[1183,566],[1200,564],[1217,572],[1225,578],[1243,577],[1247,584],[1265,584],[1268,606],[1280,612],[1280,655],[1228,679],[1130,632]] },
      { b: 279, p: [[1192,205],[1198,192],[1216,197],[1219,207],[1226,228],[1214,234],[1221,279],[1204,287],[1186,277],[1194,235]] },
      { b: 745, p: [[272,700],[283,697],[330,662],[372,642],[389,642],[390,636],[398,637],[399,683],[345,700],[305,720],[283,742],[272,742]] },
      { b: 778, p: [[258,755],[264,742],[284,736],[306,738],[318,754],[312,776],[285,781],[262,772]] },
      { b: 900, p: [[165,844],[178,796],[203,776],[236,785],[252,803],[284,822],[292,844]] },
      { b: 900, p: [[95,844],[106,812],[140,791],[166,806],[172,844]] },
      { b: 508, p: [[322,458],[345,445],[369,460],[358,480],[356,512],[332,512],[331,484]] },
    ],
    spots: { mempelai: [750,124,750,284], jadwal: [560,232,602,496], lokasi: [1040,752,960,806], galeri: [262,128,252,268], photobooth: [1296,104,1262,280], hadiah: [205,288,300,554], rsvp: [750,548,750,700] },
    easel: [[214,155,262,148,219,194],[149,174,179,164,158,219],[309,144,342,148,303,190],[360,163,389,170,352,208],[113,209,138,197,124,256]],
    npc: [[470,470],[1060,440],[1170,285],[280,262],[1010,560]],
    roam: [[280,262],[390,370],[470,470],[600,500],[890,500],[1010,468],[1110,390],[1150,300],[880,680],[1180,556],[600,545],[420,530],[480,600],[750,680],[690,560],[810,560],[750,400],[1000,520]],
    flies: [[430,225],[1040,235],[100,320],[1190,350],[590,700],[960,735]],
    masuk: [688,565],
    mempelai: [[727,247],[773,249]], papan: [750,264],
    pelaminan: { x: 750, y: 236, w: 344 }, gapura: { x: 750, y: 762, w: 286 },
    sampul: [380,0,740,411],
    sentuh: [[1020,505,1285,680, "🍛 Tumpengnya sudah siap, silakan dicicipi!", [1000,590]], [0,610,215,700, "🦆 Bebeknya ikut hajatan juga"], [300,700,560,840, "🏞️ Airnya jernih dari pegunungan"]],
    gerak: [
      // pohon: x, y, lebar, tinggi, kuat ayunan
      ...[[446,-6,172,116,3.6],[998,-6,162,116,3.6],[284,-6,82,82,2.4],[380,14,72,82,2.2],[1246,-6,120,110,3],[-20,36,190,172,3],[394,84,124,100,2.6],[1120,54,136,102,2.8],[1306,-10,200,150,2.8],[570,662,94,84,2.2],[826,664,104,84,2.2],[-14,320,120,112,2.6],[1398,280,110,96,2.4],[318,440,54,48,1.6]].map(([x, y, w, h, a]) => ({ j: "ayun", x, y, w, h, a })),
      { j: "kain", x: 428, y: 246, w: 270, h: 118, a: 1.5 }, { j: "kain", x: 804, y: 246, w: 270, h: 118, a: 1.5 },
      { j: "padi", p: [[0,60],[210,58],[300,78],[370,95],[412,108],[400,135],[330,140],[270,148],[215,150],[130,150],[0,150]] },
      { j: "padi", p: [[500,96],[640,102],[760,122],[860,108],[1000,100],[1130,104],[1130,150],[1010,166],[880,180],[690,182],[540,176],[505,130]] },
      { j: "air", p: [[0,603],[45,622],[70,640],[100,650],[150,654],[215,664],[215,714],[195,712],[140,706],[100,690],[60,672],[0,668]], alur: [[-10,622],[70,655],[215,690]], l: 15 },
      { j: "air", p: [[300,712],[330,700],[392,702],[432,712],[440,735],[478,748],[486,775],[540,790],[575,815],[598,844],[450,844],[400,812],[368,795],[318,768]], alur: [[290,712],[390,738],[470,790],[590,850]], l: 20 },
      { j: "renang", g: "bebek1", w: 33, x: 58, y: 645, rx: 32, ry: 8, f: 0 }, { j: "renang", g: "bebek2", w: 30, x: 58, y: 645, rx: 32, ry: 8, f: 2.4 },
      { j: "renang", g: "bebek2", w: 30, x: 352, y: 742, rx: 24, ry: 8, f: 1 },
      { j: "terbang", g: ["kuntul1", "kuntul2"], w: 34, y: 78, t: 26, f: 0 }, { j: "terbang", g: ["kuntul1", "kuntul2"], w: 27, y: 62, t: 26, f: 1.3 }, { j: "terbang", g: ["kuntul1", "kuntul2"], w: 29, y: 100, t: 33, f: 17, balik: true },
      { j: "ayam", g: "ayam", w: 25, a: [440,545], b: [520,556] }, { j: "ayam", g: "ayam", w: 21, a: [1190,730], b: [1120,752] },
      { j: "umbul", g: "umbul", x: 503, y: 238, h: 128 }, { j: "umbul", g: "umbul", x: 997, y: 238, h: 128, balik: true },
      { j: "lampion", g: "lampion", a: [612,334], b: [893,334], turun: 20, n: 5, w: 13 },
      { j: "uap", x: 1099, y: 520 }, { j: "uap", x: 1123, y: 538 }, { j: "uap", x: 1152, y: 540 },
      { j: "sinar", x: 120, y: -40 },
    ],
  },
  hotel: {
    nama: "Aula Hotel", dalam: true, besar: 1.25,
    walk: [
      [[0,645],[75,622],[140,594],[205,564],[262,539],[320,514],[352,492],[362,472],[420,470],[480,452],[530,418],[560,388],[690,358],[704,336],[770,348],[764,378],[870,398],[1000,430],[1160,446],[1240,372],[1288,382],[1222,425],[1220,470],[1430,600],[1500,592],[1500,844],[0,844]],
      [[866,398],[895,345],[1036,370],[1016,430]],
      [[830,336],[1180,348],[1145,376],[835,334]],
    ],
    block: [[725,389,24,11],[1088,556,76,34],[935,666,86,38],[1257,656,86,38],[1112,772,90,42],[505,636,34,9],[676,636,34,9],[110,742,46,14],[30,700,26,10],[1462,700,28,11],[1440,790,20,9],[782,384,12,6],[1246,388,12,6]],
    blockP: [[[278,628],[440,574],[462,618],[345,688],[278,656]]],
    occ: [
      { b: 650, p: [[279,590],[300,580],[300,556],[318,551],[343,546],[348,527],[368,518],[392,526],[398,533],[415,530],[431,540],[432,561],[453,562],[457,618],[402,650],[346,681],[279,652]] },
      { b: 393, p: [[708,299],[722,293],[742,299],[742,320],[731,329],[748,388],[744,390],[727,345],[728,399],[723,399],[721,345],[707,390],[702,388],[716,333],[700,333]] },
      { b: 576, p: [[1003,487],[1014,487],[1020,522],[1032,522],[1034,512],[1036,468],[1063,465],[1066,482],[1080,476],[1102,482],[1106,466],[1133,468],[1133,496],[1142,512],[1150,520],[1157,486],[1170,488],[1168,567],[1142,570],[1142,597],[1113,597],[1100,580],[1068,580],[1068,597],[1038,592],[1036,568],[1008,567]] },
      { b: 686, p: [[843,590],[854,590],[860,622],[874,622],[882,603],[880,566],[909,562],[912,582],[935,576],[955,584],[957,563],[987,564],[988,592],[997,620],[1008,622],[1015,588],[1027,590],[1025,677],[997,680],[997,712],[963,710],[950,694],[915,694],[914,712],[880,706],[878,678],[846,677]] },
      { b: 676, p: [[1163,580],[1175,580],[1182,612],[1196,612],[1204,592],[1200,558],[1228,554],[1232,574],[1255,566],[1275,576],[1277,556],[1308,554],[1307,586],[1320,612],[1328,612],[1335,580],[1350,580],[1346,668],[1318,670],[1318,702],[1285,702],[1272,684],[1236,684],[1234,702],[1202,696],[1198,665],[1168,668]] },
      { b: 796, p: [[1010,688],[1024,688],[1030,730],[1044,730],[1054,700],[1050,664],[1080,658],[1083,682],[1105,674],[1128,682],[1133,660],[1165,657],[1164,690],[1178,730],[1192,730],[1198,685],[1213,690],[1208,782],[1182,780],[1180,822],[1145,822],[1130,802],[1100,802],[1090,822],[1055,816],[1050,780],[1014,783]] },
    ],
    tegak: [
      { g: "balon", x: 782, y: 386, w: 62, a: 5 }, { g: "balon", x: 1246, y: 390, w: 62, a: 5, f: 2 },
      { g: "palem", x: 30, y: 706, w: 104, a: 1.6 }, { g: "palem", x: 1462, y: 706, w: 110, a: 1.6, f: 1 },
      { g: "troli", x: 110, y: 750, w: 104, a: 0 }, { g: "lampu", x: 1440, y: 796, w: 60, a: 0, sinar: 0.13 },
    ],
    spots: { mempelai: [1040,196,930,436], jadwal: [838,186,820,412], lokasi: [1400,610,1386,770], galeri: [206,372,262,572], photobooth: [605,186,632,400], hadiah: [370,500,400,706], rsvp: [590,398,560,700] },
    easel: [[172,443,215,430,186,511],[235,418,274,409,248,487],[109,467,156,454,125,535],[292,398,331,389,304,463],[43,493,91,478,59,562]],
    npc: [[480,500],[1180,520],[655,410],[270,560],[1010,740]],
    roam: [[262,572],[480,500],[600,470],[655,410],[820,420],[760,520],[1180,470],[1185,540],[1000,470],[860,560],[720,600],[1040,630],[800,740],[960,760],[1290,760],[1390,640],[500,740],[200,680],[300,740],[180,800],[1250,800]],
    datang: [250,822], masuk: [752,524],
    mempelai: [[1010,348],[1064,356]], papan: [1037,374],
    pelaminan: { x: 1042, y: 338, w: 330, miring: 0.125 }, gapura: { x: 590, y: 642, w: 300 },
    sampul: [732,60,620,344],
    sentuh: [[1225,370,1500,600, "🍰 Kue dan minumannya sudah siap, silakan!", [1290,540]], [66,640,156,760, "🧁 Kue kecilnya baru datang dari dapur", [190,740]], [215,200,520,460, "✨ Tangganya cantik untuk berfoto", [450,480]]],
    gerak: [
      { j: "sinar", x: 380, y: -30 },
      { j: "lilin", r: 15, p: [[201,106],[210,102],[221,106],[380,178],[388,174],[397,178],[514,166],[522,160],[531,166],[665,164],[673,158],[682,164],[820,164],[829,158],[838,164],[982,172],[991,166],[1000,172],[1143,184],[1152,178],[1161,184],[1315,200],[1325,194],[1335,200],[1418,234],[1430,228],[1440,234]] },
      { j: "lilin", r: 20, p: [[460,64],[472,62],[483,62],[540,62],[551,62],[562,64],[948,64],[960,62],[971,62],[1032,62],[1044,62],[1056,64]] },
      { j: "kilau", x: 512, y: 84, rx: 58, ry: 48, n: 16 }, { j: "kilau", x: 1001, y: 84, rx: 58, ry: 48, n: 16 },
      { j: "kilau", x: 760, y: 650, rx: 640, ry: 170, n: 18 }, { j: "kilau", x: 1355, y: 440, rx: 30, ry: 30, n: 4 },
      { j: "terbang", g: ["merpati1", "merpati2"], w: 42, y: 196, t: 24, f: 0 }, { j: "terbang", g: ["merpati1", "merpati2"], w: 38, y: 168, t: 24, f: 1.5 }, { j: "terbang", g: ["merpati1", "merpati2"], w: 40, y: 220, t: 31, f: 16, balik: true },
      { j: "uap", x: 1255, y: 398 }, { j: "uap", x: 1290, y: 420 },
    ],
  },
  gunung: {
    nama: "Kaki Gunung",
    walk: [
      [[140,228],[500,228],[535,244],[105,244]], [[262,240],[384,240],[396,304],[246,304]],
      [[246,300],[398,300],[410,320],[470,345],[500,355],[532,385],[532,400],[450,420],[430,395],[405,370],[330,350],[262,330]],
      [[110,286],[246,290],[262,330],[330,350],[400,368],[380,374],[200,370],[140,345]], [[398,295],[540,285],[600,262],[622,272],[590,300],[530,322],[470,336],[410,322]],
      [[450,416],[532,390],[620,405],[700,384],[718,368],[776,368],[728,402],[730,420],[790,438],[760,454],[715,458],[712,485],[680,508],[600,535],[480,570],[380,588],[330,618],[338,650],[380,682],[440,702],[560,708],[700,718],[790,733],[870,762],[930,805],[975,844],[770,844],[740,815],[700,790],[620,775],[500,765],[370,750],[285,730],[272,692],[235,670],[212,640],[230,610],[290,575],[380,545],[520,520],[600,502],[640,475],[620,450],[560,437]],
      [[740,456],[792,436],[830,460],[848,492],[790,516],[768,505]],
      [[780,512],[848,488],[900,498],[984,504],[990,530],[1010,550],[1130,574],[1275,565],[1295,588],[1250,604],[1100,602],[1000,582],[950,562],[900,545],[830,530]],
      [[770,522],[830,526],[950,560],[1100,600],[1250,602],[1240,640],[1130,690],[1050,720],[960,800],[930,805],[870,762],[790,733],[700,718],[560,706],[460,697],[450,655],[560,632],[700,562]],
      [[60,642],[200,606],[262,574],[330,556],[392,534],[402,470],[480,442],[560,437],[620,450],[640,475],[600,502],[520,522],[380,547],[290,577],[230,612],[214,642],[130,652],[60,662]],
      [[285,732],[500,766],[700,792],[768,844],[300,844],[290,772]], [[728,404],[776,370],[835,374],[888,372],[900,362],[904,374],[872,404],[806,428],[730,422]],
      [[1270,566],[1310,560],[1350,553],[1410,551],[1456,564],[1500,547],[1500,568],[1456,580],[1400,570],[1340,574],[1296,590]],
    ],
    block: [[682,657,70,22],[850,598,70,22],[851,692,70,22],[1018,648,70,22],[856,380,22,8],[786,815,26,6],[894,815,26,6],[520,690,32,7],[1180,664,34,9]],
    blockP: [[[96,698],[175,688],[278,698],[276,748],[215,770],[104,738]]],
    occ: [
      { b: 662, p: [[607,592],[621,591],[626,622],[636,612],[636,581],[658,578],[660,599],[668,586],[692,586],[703,600],[705,580],[728,580],[728,604],[740,612],[743,592],[754,594],[752,650],[738,655],[738,678],[720,676],[702,664],[660,664],[658,677],[625,672],[623,652],[611,652]] },
      { b: 603, p: [[775,533],[789,532],[794,563],[804,553],[804,522],[826,519],[828,540],[836,527],[860,527],[871,541],[873,521],[896,521],[896,545],[908,553],[911,533],[922,535],[920,591],[906,596],[906,619],[888,617],[870,605],[828,605],[826,618],[793,613],[791,593],[779,593]] },
      { b: 697, p: [[776,627],[790,626],[795,657],[805,647],[805,616],[827,613],[829,634],[837,621],[861,621],[872,635],[874,615],[897,615],[897,639],[909,647],[912,627],[923,629],[921,685],[907,690],[907,713],[889,711],[871,699],[829,699],[827,712],[794,707],[792,687],[780,687]] },
      { b: 653, p: [[943,583],[957,582],[962,613],[972,603],[972,572],[994,569],[996,590],[1004,577],[1028,577],[1039,591],[1041,571],[1064,571],[1064,595],[1076,603],[1079,583],[1090,585],[1088,641],[1074,646],[1074,669],[1056,667],[1038,655],[996,655],[994,668],[961,663],[959,643],[947,643]] },
      { b: 383, p: [[835,287],[848,278],[873,280],[874,312],[860,318],[878,380],[872,381],[858,338],[857,387],[853,387],[851,338],[835,382],[830,380],[846,318],[833,312]] },
      { b: 592, p: [[1290,540],[1300,535],[1301,543],[1344,530],[1345,522],[1355,522],[1356,528],[1395,528],[1396,520],[1407,520],[1408,531],[1445,540],[1446,530],[1457,530],[1460,580],[1447,582],[1400,570],[1350,574],[1310,590],[1290,585]] },
      { b: 745, p: [[98,670],[115,665],[117,648],[143,640],[143,622],[165,615],[190,622],[215,632],[225,645],[232,655],[255,665],[255,680],[278,688],[272,748],[262,748],[258,735],[220,735],[220,768],[208,768],[207,730],[160,730],[118,690],[117,735],[106,735],[105,692]] },
    ],
    tegak: [{ g: "kuda", x: 520, y: 692, w: 82, a: 0.5 }, { g: "apiunggun", x: 1180, y: 668, w: 68, a: 2, sinar: 0.2 }],
    spots: { mempelai: [320,122,322,318], jadwal: [572,370,566,424], lokasi: [1376,490,1366,562], galeri: [216,424,330,562], photobooth: [765,188,800,398], hadiah: [184,602,300,722], rsvp: [840,622,764,764] },
    easel: [[328,440,372,436,333,495],[260,453,301,446,267,506],[193,468,233,460,205,525],[130,490,170,480,143,548],[68,518,107,505,80,580]],
    npc: [[600,520],[1060,590],[800,415],[330,562],[960,720]],
    roam: [[330,562],[480,545],[620,520],[665,470],[566,424],[750,400],[800,415],[900,515],[1060,590],[1200,588],[720,695],[600,735],[400,722],[260,650],[1110,650],[330,330],[500,310],[1366,562],[570,665],[960,720]],
    flies: [[430,455],[600,300],[120,400],[1230,625],[470,790],[1010,700]],
    datang: [868,838], masuk: [560,742],
    mempelai: [[297,240],[343,242]], papan: [320,258],
    pelaminan: { x: 320, y: 226, w: 326 }, gapura: { x: 840, y: 816, w: 236 },
    sampul: [25,20,590,327.5],
    sentuh: [[995,440,1265,555, "🍰 Hidangan hangat di udara sejuk, silakan!", [1100,585]], [1145,600,1215,670, "🔥 Hangatnya api unggun", [1120,650]], [480,620,565,695, "🐴 Kudanya jinak, boleh disapa", [600,700]], [1190,140,1290,270, "🏞️ Segarnya air terjun pegunungan"]],
    gerak: [
      { j: "hanyut", g: "awan", w: 92, a: [420,34], b: [1130,30], t: 95, f: 20, p: [[470,0],[1120,0],[1050,66],[1000,92],[860,120],[720,130],[560,96],[500,50]] }, { j: "hanyut", g: "awan", w: 64, a: [420,62], b: [1130,56], t: 130, f: 95, p: [[470,0],[1120,0],[1050,66],[1000,92],[860,120],[720,130],[560,96],[500,50]] },
      { j: "gondola", g: "gondola", w: 27, a: [650,212], b: [1108,20], t: 46 },
      { j: "melayang", g: "balonudara", w: 50, x: 640, y: 84, rx: 58, ry: 12, f: 0 }, { j: "melayang", g: "balonudara", w: 30, x: 940, y: 60, rx: 44, ry: 9, f: 2.6 },
      ...[[-14,-6,122,222],[92,-6,116,166],[178,-6,82,158],[1040,36,54,132],[1076,2,76,168],[1130,-6,96,142],[1330,-6,120,222],[1398,134,112,256]].map(([x, y, w, h]) => ({ j: "ayun", x, y, w, h, a: 2.3 })),
      { j: "air", p: [[1215,146],[1262,120],[1330,102],[1365,104],[1300,124],[1275,150]], alur: [[1350,104],[1290,120],[1240,146]], l: 7 },
      { j: "air", p: [[1070,288],[1105,264],[1185,250],[1262,258],[1255,272],[1225,292],[1245,305],[1240,340],[1290,360],[1285,385],[1340,405],[1375,430],[1420,470],[1415,500],[1340,520],[1300,505],[1345,480],[1305,430],[1265,395],[1250,370],[1195,305],[1175,275],[1135,273],[1128,285]], alur: [[1110,275],[1200,282],[1252,352],[1330,420],[1385,480],[1365,522]], l: 13 },
      { j: "air", v: 5, p: [[1212,150],[1240,147],[1275,150],[1268,205],[1266,250],[1200,252],[1204,205]], alur: [[1240,146],[1236,200],[1233,256]], l: 28 },
      { j: "air", p: [[1325,590],[1360,576],[1410,580],[1435,625],[1425,650],[1405,690],[1370,700],[1350,730],[1290,745],[1280,800],[1240,844],[1015,844],[1100,805],[1150,762],[1200,752],[1218,715],[1300,675],[1345,640]], alur: [[1382,582],[1390,650],[1290,720],[1220,790],[1080,850]], l: 24 },
      ...[[1206,256],[1222,260],[1240,258],[1258,254]].map(([x, y]) => ({ j: "uap", x, y })),
      { j: "uap", x: 1152, y: 276 }, { j: "uap", x: 1158, y: 268 }, { j: "uap", x: 1180, y: 624 },
      { j: "lilin", r: 34, p: [[1180,634]] },
      { j: "ayam", g: "domba", w: 27, m: 0.1, a: [950,262], b: [1000,258] }, { j: "ayam", g: "domba", w: 23, m: 0.1, a: [900,240], b: [868,248] }, { j: "ayam", g: "domba", w: 56, m: 0.1, a: [430,822], b: [540,828] },
      { j: "terbang", g: ["elang", "elang"], w: 54, y: 96, t: 29, f: 4 },
      ...[[400,640,0],[90,790,1.4],[1390,770,2.3],[760,480,3.1]].map(([x, y, f]) => ({ j: "kupu", g: "kupu", w: 17, x, y, f })),
      { j: "sinar", x: 470, y: -40 },
    ],
  },
};

const K = 1400 / 1500, TAU = Math.PI * 2, sk = (v) => (Array.isArray(v) ? v.map(sk) : typeof v === "number" ? v * K : v);
// Ubah satu tempat ke ukuran dunia. Kunci yang bukan jarak (waktu, jenis, jumlah) dibiarkan.
const TETAP = new Set(["t", "f", "n", "j", "g", "balik", "nama", "dalam", "besar", "miring", "sinar", "v", "m"]);
const ubah = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, TETAP.has(k) ? v : k === "occ" || k === "gerak" || k === "tegak" ? v.map(ubah) : v && typeof v === "object" && !Array.isArray(v) ? ubah(v) : sk(v)]));
const jadi = {}, ambil = (id) => (jadi[id] ||= ubah(LOKASI[id]));

// Mesin gerak: semua digambar di kanvas permainan. e = { g, img, ready, inView, map(), W }
function mesin(e) {
  const { g, img, ready } = e, gbr = (n) => img("latar/" + n), jejak = (p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const kotak = (p) => { const X = p.map((a) => a[0]), Y = p.map((a) => a[1]), x = Math.min(...X), y = Math.min(...Y); return { x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y }; };
  // potongan peta, tepinya dibuat halus supaya sambungannya tidak terlihat
  const potong = (o, halus) => {
    const m = e.map(), s = Math.min(1.6, m.naturalWidth / 1400), q = m.naturalWidth / 1400, c = document.createElement("canvas"); c.width = Math.ceil(o.w * s); c.height = Math.ceil(o.h * s); const x = c.getContext("2d");
    if (o.p) { x.beginPath(); o.p.forEach(([a, b], i) => (i ? x.lineTo((a - o.x) * s, (b - o.y) * s) : x.moveTo((a - o.x) * s, (b - o.y) * s))); x.clip(); }
    x.drawImage(m, o.x * q, o.y * q, o.w * q, o.h * q, 0, 0, c.width, c.height);
    if (halus) { x.globalCompositeOperation = "destination-in"; for (const [a, b, d, f] of [[0, 0, c.width, 0], [0, 0, 0, c.height]]) { const l = x.createLinearGradient(a, b, d, f), tepi = halus * s / (d || f); l.addColorStop(0, "transparent"); l.addColorStop(Math.min(0.45, tepi), "#000"); l.addColorStop(Math.max(0.55, 1 - tepi), "#000"); l.addColorStop(1, "transparent"); x.fillStyle = l; x.fillRect(0, 0, c.width, c.height); } }
    return c;
  };
  // Browser bisa mengosongkan kanvas simpanan (memori penuh, pindah aplikasi): beri tahu supaya dibuat ulang
  const simpan = (o, c) => { c.addEventListener("contextlost", () => e.hilang?.()); return (o.c = c); };
  const isi = (o, halus) => o.c || simpan(o, potong(o, halus));
  // Gerak pelan digambar ke lembar kecil 24 kali per detik (bergantian), lalu lembarnya ditempel tiap gambar
  const lembar = (o, T, i, pad, lukis) => {
    if (!o.lbr) { const k = document.createElement("canvas"); o.s = Math.min(1.6, e.map().naturalWidth / 1400); k.width = Math.ceil((o.w + pad * 2) * o.s); k.height = Math.ceil((o.h + pad * 2) * o.s); o.lbr = k; o.x2 = k.getContext("2d"); o.tl = -1; }
    if (o.tl < 0 || T - o.tl > 0.041 || T < o.tl) { o.tl = o.tl < 0 ? T - (i % 5) * 0.008 : T; const x = o.x2; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, o.lbr.width, o.lbr.height); x.setTransform(o.s, 0, 0, o.s, pad * o.s, pad * o.s); lukis(x); }
    g.drawImage(o.lbr, o.x - pad, o.y - pad, o.lbr.width / o.s, o.lbr.height / o.s);
  };
  const di = (al, t) => { let n = 0; const L = al.slice(1).map((p, i) => { const l = Math.hypot(p[0] - al[i][0], p[1] - al[i][1]); n += l; return l; }); let d = t * n, i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const a = al[i], b = al[i + 1], k = d / L[i]; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dx: (b[0] - a[0]) / L[i], dy: (b[1] - a[1]) / L[i] }; };
  const BAWAH = {      // digambar sebelum orang
    ayun(o, T, i, hemat) {
      if (!e.inView(o.x, o.y, o.w, o.h)) return; const c = isi(o, 9), n = hemat ? 8 : Math.max(8, Math.round(o.h / 7)), sh = c.height / n, dh = o.h / n, p = i * 1.7, angin = 0.65 + 0.35 * Math.sin(T * 0.31 + p);
      lembar(o, T, i, 6, (x) => { for (let k = 0; k < n; k++) { const d = o.a * angin * (1 - k / n) * (Math.sin(T * 1.25 + p + k * 0.16) + 0.35 * Math.sin(T * 2.9 + p * 2 + k * 0.5)); x.drawImage(c, 0, k * sh, c.width, sh, d, k * dh, o.w, dh + 0.35); } });
    },
    kain(o, T, i, hemat) {
      if (!e.inView(o.x, o.y, o.w, o.h)) return; const c = isi(o, 6), n = hemat ? 12 : 22, sw = c.width / n, dw = o.w / n;
      lembar(o, T, i, 3, (x) => { for (let k = 0; k < n; k++) x.drawImage(c, k * sw, 0, sw, c.height, k * dw, o.a * Math.sin(T * 2.1 - k * 0.42 + i) * Math.sin(k / n * Math.PI), dw + 0.35, o.h); });
    },
    padi(o, T) {
      const b = (o.k ||= kotak(o.p)); if (!e.inView(b.x, b.y, b.w, b.h)) return; g.save(); jejak(o.p); g.clip();
      for (let i = 0; i < 4; i++) { const x = b.x - 120 + ((T * 34 + i * (b.w + 240) / 4) % (b.w + 240)), l = g.createLinearGradient(x - 46, b.y, x + 46, b.y + 18); l.addColorStop(0, "rgba(255,250,170,0)"); l.addColorStop(0.5, "rgba(255,250,170,.26)"); l.addColorStop(1, "rgba(255,250,170,0)"); g.fillStyle = l; g.fillRect(x - 90, b.y, 180, b.h); }
      g.restore();
    },
    air(o, T, _, hemat) {
      const b = (o.k ||= kotak(o.p)); if (!e.inView(b.x, b.y, b.w, b.h)) return; const c = o.c || simpan(o, potong({ ...b, p: o.p }, 0)), n = hemat ? 10 : 26, sh = c.height / n, dh = b.h / n; g.save(); jejak(o.p); g.clip();
      for (let k = 0; k < n; k++) g.drawImage(c, 0, k * sh, c.width, sh, b.x + 1.3 * Math.sin(T * 1.9 + k * 0.8), b.y + k * dh, b.w, dh + 0.35);
      g.lineCap = "round"; for (let i = 0; i < 22; i++) { const z = Math.sin(i * 12.9) * 0.5 + 0.5, t = (T * (0.045 + z * 0.03) * (o.v || 1) + i / 22) % 1, a = di(o.alur, t), s = (((i * 37) % 21) / 10 - 1) * o.l, x = a.x - a.dy * s, y = a.y + a.dx * s, l = 5 + z * 7; g.strokeStyle = `rgba(245,253,255,${0.6 * Math.sin(t * Math.PI)})`; g.lineWidth = 0.8 + z * 0.5; g.beginPath(); g.moveTo(x - a.dx * l, y - a.dy * l); g.quadraticCurveTo(x + a.dy * 1.6, y - a.dx * 1.6, x + a.dx * l, y + a.dy * l); g.stroke(); }
      g.restore();
    },
    renang(o, T) {
      const m = gbr(o.g); if (!ready(m)) return; const a = T * 0.24 + o.f, x = o.x + Math.cos(a) * o.rx, y = o.y + Math.sin(a) * o.ry, vx = -Math.sin(a), u = Math.max(0.3, Math.min(1, Math.abs(vx) * 3.2)) * (vx < 0 ? -1 : 1), h = o.w * m.naturalHeight / m.naturalWidth;
      for (let r = 0; r < 3; r++) { const p = (T * 0.45 + r / 3) % 1; g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - p)})`; g.lineWidth = 0.9; g.beginPath(); g.ellipse(x - vx * 5 * p, y - 1, o.w * (0.35 + p * 0.35), 2.6 + p * 3.6, 0, 0, TAU); g.stroke(); }
      g.save(); g.translate(x, y + Math.sin(T * 1.9 + o.f) * 0.6); g.scale(u, 1); g.rotate(Math.sin(T * 1.9 + o.f + 1) * 0.02); g.drawImage(m, -o.w / 2, -h + 2, o.w, h); g.restore();
    },
    // awan: hanyut dari a ke b, hanya terlihat di dalam p (langit)
    hanyut(o, T) {
      const m = gbr(o.g); if (!ready(m)) return; const k = ((T + o.f) / o.t) % 1, h = o.w * m.naturalHeight / m.naturalWidth; g.save(); jejak(o.p); g.clip(); g.globalAlpha = 0.85; g.drawImage(m, o.a[0] + (o.b[0] - o.a[0]) * k - o.w / 2, o.a[1] + (o.b[1] - o.a[1]) * k - h / 2, o.w, h); g.restore();
    },
    melayang(o, T) {
      const m = gbr(o.g); if (!ready(m)) return; const h = o.w * m.naturalHeight / m.naturalWidth; g.save(); g.translate(o.x + Math.sin(T * 0.07 + o.f) * o.rx, o.y + Math.sin(T * 0.31 + o.f) * o.ry); g.rotate(Math.sin(T * 0.5 + o.f) * 0.035); g.drawImage(m, -o.w / 2, -h / 2, o.w, h); g.restore();
    },
    // kabin bolak-balik di kabel dari a ke b, berhenti sebentar di ujungnya
    gondola(o, T) {
      const m = gbr(o.g), [x, y] = o.a, [X, Y] = o.b; g.strokeStyle = "rgba(60,60,70,.65)"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); g.strokeStyle = "#6d4c33"; g.lineWidth = 2.6; g.beginPath(); for (const [u, v] of [o.a, o.b]) { g.moveTo(u, v - 3); g.lineTo(u, v + 24); g.moveTo(u - 5, v); g.lineTo(u + 5, v); } g.stroke(); if (!ready(m)) return;
      const k = 0.5 - 0.44 * Math.cos(T / o.t * TAU), h = o.w * m.naturalHeight / m.naturalWidth; g.save(); g.translate(x + (X - x) * k, y + (Y - y) * k); g.rotate(Math.sin(T * 1.3) * 0.03); g.drawImage(m, -o.w / 2, -h * 0.15, o.w, h); g.restore();
    },
    ayam(o, T, i) {
      const m = gbr(o.g); if (!ready(m)) return; const P = 13, t = (T / P + i * 0.37) % 2, maju = t < 1, s = Math.min(1, (t % 1) / 0.45), jalan = (t % 1) < 0.45, k = maju ? s : 1 - s, x = o.a[0] + (o.b[0] - o.a[0]) * k, y = o.a[1] + (o.b[1] - o.a[1]) * k, ar = (maju ? 1 : -1) * Math.sign(o.b[0] - o.a[0]), h = o.w * m.naturalHeight / m.naturalWidth, matuk = jalan ? Math.sin(T * 13) * (o.m ? 0.02 : 0.05) : o.m ? Math.max(0, Math.sin(T * 0.8 + i)) * o.m : Math.max(0, Math.sin(T * 5.2)) * (Math.sin(T * 0.9 + i) > -0.2 ? 0.42 : 0);
      g.fillStyle = "rgba(32,40,20,.22)"; g.beginPath(); g.ellipse(x, y, o.w * 0.4, 2.6, 0, 0, TAU); g.fill(); g.save(); g.translate(x, y - (jalan ? Math.abs(Math.sin(T * 13)) : 0)); g.scale(ar, 1); g.rotate(matuk); g.drawImage(m, -o.w / 2, -h + 1, o.w, h); g.restore();
    },
    umbul(o, T, i, hemat) {
      const m = gbr(o.g); if (!ready(m)) return; const w = o.h * m.naturalWidth / m.naturalHeight, n = hemat ? 10 : 22, sh = m.naturalHeight / n, dh = o.h / n; g.save(); g.translate(o.x, o.y); if (o.balik) g.scale(-1, 1);
      for (let k = 0; k < n; k++) { const up = 1 - k / n; g.drawImage(m, 0, k * sh, m.naturalWidth, sh, up * up * 5 * Math.sin(T * 1.4 + i) + up * 1.4 * Math.sin(T * 3.6 - k * 0.5), -o.h + k * dh, w, dh + 0.35); }
      g.restore();
    },
  }, ATAS = {      // digambar setelah orang
    terbang(o, T) {
      const p = ((T + o.f) / o.t) % 1, x = -60 + p * 1.7 * 1500, X = o.balik ? 1400 - x : x; if (x > 1460) return; const m = gbr(o.g[Math.sin(T * 7 + o.f * 3) > 0 ? 0 : 1]); if (!ready(m)) return; const h = o.w * m.naturalHeight / m.naturalWidth;
      g.save(); g.translate(X, o.y + Math.sin(T * 0.9 + o.f) * 9 - Math.sin(T * 7 + o.f * 3) * 1.5); if (o.balik) g.scale(-1, 1); g.drawImage(m, -o.w / 2, -h / 2, o.w, h); g.restore();
    },
    kupu(o, T) {
      const m = gbr(o.g); if (!ready(m)) return; const h = o.w * m.naturalHeight / m.naturalWidth; g.save(); g.translate(o.x + Math.sin(T * 0.5 + o.f) * 40 + Math.sin(T * 1.6 + o.f) * 8, o.y + Math.cos(T * 0.7 + o.f) * 16 + Math.sin(T * 5 + o.f) * 1.6); g.rotate(Math.sin(T * 0.9 + o.f) * 0.3); g.scale(0.25 + 0.75 * Math.abs(Math.sin(T * 7 + o.f)), 1); g.drawImage(m, -o.w / 2, -h / 2, o.w, h); g.restore();
    },
    lampion(o, T) {
      const m = gbr(o.g); if (!ready(m)) return; const q = (t) => ({ x: o.a[0] + (o.b[0] - o.a[0]) * t, y: o.a[1] + (o.b[1] - o.a[1]) * t + o.turun * 4 * t * (1 - t) + Math.sin(T * 1.1) * 1.2 * Math.sin(t * Math.PI) }), h = o.w * m.naturalHeight / m.naturalWidth;
      g.strokeStyle = "rgba(90,60,30,.8)"; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 20; i++) { const a = q(i / 20); i ? g.lineTo(a.x, a.y) : g.moveTo(a.x, a.y); } g.stroke();
      for (let i = 1; i <= o.n; i++) { const a = q(i / (o.n + 1)); g.save(); g.translate(a.x, a.y); g.rotate(Math.sin(T * 1.6 + i * 1.3) * 0.13); g.drawImage(m, -o.w / 2, 0, o.w, h); g.restore(); }
    },
    // nyala lilin: cahaya hangat yang berkedip
    lilin(o, T) {
      const c = o.c || simpan(o, (() => { const k = document.createElement("canvas"); k.width = k.height = 64; const x = k.getContext("2d"), l = x.createRadialGradient(32, 32, 1, 32, 32, 32); l.addColorStop(0, "rgba(255,250,215,1)"); l.addColorStop(0.18, "rgba(255,226,140,.75)"); l.addColorStop(1, "rgba(255,200,90,0)"); x.fillStyle = l; x.fillRect(0, 0, 64, 64); return k; })());
      g.save(); o.p.forEach(([x, y], i) => { if (!e.inView(x - o.r, y - o.r, o.r * 2, o.r * 2)) return; const d = 0.56 + 0.3 * Math.sin(T * 6.1 + i * 2.1) * Math.sin(T * 2.3 + i) + 0.16 * Math.sin(T * 1.7 + i * 0.7), r = o.r * (0.95 + d * 0.55); g.globalAlpha = Math.max(0.1, d); g.drawImage(c, x - r, y - r, r * 2, r * 2); }); g.restore();
    },
    // kilau kecil berbentuk bintang yang muncul dan hilang di dalam oval. Bintangnya dilukis sekali lalu ditempel:
    // melukis bentuknya di setiap gambar membuat sebagian kartu grafis me-reset kanvas.
    kilau(o, T, no) {
      const c = o.c || simpan(o, (() => { const k = document.createElement("canvas"); k.width = k.height = 48; const x = k.getContext("2d"); x.fillStyle = "#fffdf0"; x.beginPath(); for (let v = 0; v < 8; v++) { const l = v % 2 ? 4.6 : 23; x.lineTo(24 + Math.cos(v * Math.PI / 4) * l, 24 + Math.sin(v * Math.PI / 4) * l); } x.closePath(); x.fill(); return k; })());
      g.save(); for (let i = 0; i < o.n; i++) { const h = T * 0.42 + i * 0.618 + no, k = Math.floor(h), n = Math.sin((h - k) * Math.PI), a = (Math.sin((k + i * 7.3) * 12.9898) * 43758.5) % 1, b = (Math.sin((k + i * 3.1) * 78.233) * 12543.1) % 1, q = Math.sqrt(Math.abs(b)), r = n * 5.4; if (n < 0.06) continue;
        g.globalAlpha = 0.9 * n; g.drawImage(c, o.x + Math.cos(a * TAU) * q * o.rx - r, o.y + Math.sin(a * TAU) * q * o.ry - r, r * 2, r * 2); } g.restore();
    },
    uap(o, T) { for (let i = 0; i < 4; i++) { const p = (T * 0.32 + i / 4) % 1; g.fillStyle = `rgba(255,255,255,${0.34 * Math.sin(p * Math.PI)})`; g.beginPath(); g.ellipse(o.x + Math.sin(T * 1.6 + i * 2 + p * 4) * 2.6, o.y - p * 24, 2 + p * 4, 3 + p * 5, 0, 0, TAU); g.fill(); } },
    sinar(o, T) {
      const c = o.c || simpan(o, (() => { const k = document.createElement("canvas"); k.width = 310; k.height = 42; const x = k.getContext("2d"), l = x.createLinearGradient(0, 0, 310, 0); l.addColorStop(0, "rgba(255,240,180,1)"); l.addColorStop(1, "rgba(255,240,180,0)"); x.fillStyle = l; x.beginPath(); x.moveTo(0, 18); x.lineTo(310, 0); x.lineTo(310, 42); x.lineTo(0, 24); x.fill(); return k; })());
      if (!e.inView(o.x, o.y, 600, 560)) return; g.save(); g.translate(o.x, o.y); for (let i = 0; i < 4; i++) { g.save(); g.globalAlpha = 0.13 + 0.05 * Math.sin(T * 0.5 + i * 1.9); g.rotate(0.52 + i * 0.17 + Math.sin(T * 0.12 + i) * 0.03); g.drawImage(c, 0, -42, 620, 84); g.restore(); } g.restore();
    },
  };
  const jalan = (tabel) => (L, T, hemat, diam) => ready(e.map()) && L.gerak.forEach((o, i) => { if (tabel[o.j] && !(diam && !["umbul", "lampion", "lilin", "gondola", "melayang"].includes(o.j))) tabel[o.j](o, diam ? 0 : T, i, hemat); });
  // Dekor berdiri di atas gambar: selalu digambar, diurutkan bersama orang
  const dekor = (d, o) => { const m = img("dekor/" + d); if (!ready(m)) return; const h = o.w * m.naturalHeight / m.naturalWidth; g.save(); g.transform(1, o.miring || 0, 0, 1, o.x, o.y); g.drawImage(m, -o.w / 2, -h, o.w, h); g.restore(); };
  // Benda berdiri di lantai, diurutkan bersama orang; a = kuat ayunan di ujung atas
  const tegak = (o, T) => {
    const m = gbr(o.g); if (!ready(m)) return; const h = o.w * m.naturalHeight / m.naturalWidth, n = o.a ? 18 : 1, sh = m.naturalHeight / n, dh = h / n;
    g.fillStyle = "rgba(60,40,20,.18)"; g.beginPath(); g.ellipse(o.x, o.y - 1, o.w * 0.36, o.w * 0.09, 0, 0, TAU); g.fill();
    for (let k = 0; k < n; k++) { const up = 1 - k / n; g.drawImage(m, 0, k * sh, m.naturalWidth, sh, o.x - o.w / 2 + (o.a ? o.a * up * up * (Math.sin(T * 1.1 + (o.f || 0)) + 0.4 * Math.sin(T * 2.7 + k * 0.3)) : 0), o.y - h + k * dh, o.w, dh + (o.a ? 0.35 : 0)); }
    if (o.sinar) { const y = o.y - h * 0.82, R = o.w * 1.5, l = g.createRadialGradient(o.x, y, 2, o.x, y, R), k = o.sinar * (1 + 0.15 * Math.sin(T * 1.3)) * 2; l.addColorStop(0, `rgba(255,235,170,${k})`); l.addColorStop(1, "rgba(255,235,170,0)"); g.fillStyle = l; g.fillRect(o.x - R, y - R, R * 2, R * 2); }
  };
  return { bawah: jalan(BAWAH), atas: jalan(ATAS), dekor, tegak, potong: (o) => { const b = kotak(o.p); Object.assign(o, b); simpan(o, potong({ ...b, p: o.p }, 0)); return o; }, lupa: (L) => { L.gerak.forEach((o) => { o.c = o.lbr = null; }); L.occ.forEach((o) => { o.c = null; }); } };
}
window.LATAR = { LOKASI, DEKOR, ambil, mesin };
})();
