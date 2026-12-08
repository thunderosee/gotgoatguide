// Дані карти поля: території, сусідство, порти, позиції на схемі.
// T: id -> [укр. назва, англ. назва, зона, море?, x, y, рівень замку (2 фортеця, 1 замок), бочки, корони, гарнізон/лорд, стартовий Дім, стартові загони, важливо для Домів]
(function(){
const T = {"blackwater":["Чорноводна","Blackwater","Корона",0,325,883,0,2,0,0,null,null,"labaty"],
"kings-landing":["Королівська Гавань","King's Landing","Корона",0,486,899,2,0,2,5,null,null,"labaty"],
"the-reach":["Розлоги","The Reach","Простір",0,359,999,1,0,0,0,null,null,"labatyma"],
"kingswood":["Королівський ліс","Kingswood","Корона",0,569,934,0,1,1,0,"baratheon","солдат","bama"],
"blackwater-bay":["Чорноводна затока","Blackwater Bay","Моря",1,567,843,0,0,0,0,null,null,"ba"],
"crackclaw-point":["Мис Ломиклішня","Crackclaw Point","Корона",0,485,798,1,0,0,0,null,null,"stlaba"],
"harrenhal":["Гаренхол","Harrenhal","Річки й Захід",0,394,751,1,0,1,0,null,null,"grlaba"],
"stoney-sept":["Скелястий Септ","Stoney Sept","Річки й Захід",0,303,780,0,0,1,0,"lannister","солдат","laba"],
"riverrun":["Річкорин","Riverrun","Річки й Захід",0,309,692,2,1,1,0,null,null,"grlaba"],
"lannisport":["Ланіспорт","Lannisport","Річки й Захід",0,213,720,2,2,0,2,"lannister","лицар + солдат, корабель у порту","grlaty"],
"pyke":["Пайк","Pyke","Залізні острови",0,89,584,2,1,1,2,"greyjoy","лицар + солдат, корабель у порту","grla"],
"ironmans-bay":["Затока Залізних","Ironman's Bay","Моря",1,129,543,0,0,0,0,"greyjoy","корабель","stgrla"],
"the-golden-sound":["Золота протока","The Golden Sound","Моря",1,56,837,0,0,0,0,"lannister","корабель","grla"],
"seagard":["Стражморе","Seagard","Річки й Захід",0,248,546,2,1,1,0,null,null,"stgrla"],
"sunset-sea":["Призахідне море","Sunset Sea","Моря",1,41,467,0,0,0,0,null,null,"stgrlaty"],
"flints-finger":["Флінтів Перст","Flint's Finger","Північ",0,169,476,1,0,0,0,null,null,"stgr"],
"greywater-watch":["Сторожа Сіроводдя","Greywater Watch","Північ",0,251,457,0,1,0,0,"greyjoy","солдат","stgr"],
"searoad-marches":["Морський гостинець","Searoad Marches","Річки й Захід",0,182,875,0,1,0,0,null,null,"grlaty"],
"bay-of-ice":["Крижана затока","Bay of Ice","Моря",1,40,93,0,0,0,0,null,null,"stgr"],
"castle-black":["Чорний замок","Castle Black","Північ",0,442,23,0,0,1,0,null,null,"st"],
"karhold":["Карголд","Karhold","Північ",0,544,108,0,0,1,0,null,null,"st"],
"winterfell":["Вінтерфел","Winterfell","Північ",0,298,231,2,1,1,2,"stark","лицар + солдат","stgr"],
"the-stony-shore":["Скелясте узбережжя","The Stony Shore","Північ",0,173,283,0,1,0,0,null,null,"stgr"],
"white-harbor":["Біла Гавань","White Harbor","Північ",0,451,279,1,0,0,0,"stark","солдат","stgr"],
"widows-watch":["Удовина Сторожа","Widow's Watch","Північ",0,535,321,0,1,0,0,null,null,"st"],
"the-shivering-sea":["Мерзле море","The Shivering Sea","Моря",1,686,275,0,0,0,0,"stark","корабель","st"],
"moat-cailin":["Кейлінський Рів","Moat Cailin","Північ",0,333,476,1,0,0,0,null,null,"stgr"],
"the-narrow-sea":["Вузьке море","The Narrow Sea","Моря",1,688,431,0,0,0,0,null,null,"stgrba"],
"the-fingers":["Пальці","The Fingers","Долина",0,509,535,0,1,0,0,null,null,"st"],
"the-twins":["Близнючки","The Twins","Річки й Захід",0,374,569,0,0,1,0,null,null,"stgr"],
"the-mountains-of-the-moon":["Місячні гори","The Mountains of the Moon","Долина",0,459,625,0,1,0,0,null,null,"stba"],
"the-eyrie":["Соколине Гніздо","The Eyrie","Долина",0,558,692,1,1,1,6,null,null,"stba"],
"shipbreaker-bay":["Штормова затока","Shipbreaker Bay","Моря",1,687,935,0,0,0,0,"baratheon","2 кораблі","stbama"],
"dragonstone":["Драконів Камінь","Dragonstone","Корона",0,691,751,2,1,1,2,"baratheon","лицар + солдат","ba"],
"sunspear":["Сонцеспис","Sunspear","Дорн",0,575,1187,2,1,1,2,"martell","лицар + солдат","tyma"],
"sea-of-dorne":["Дорнське море","Sea of Dorne","Моря",1,512,1141,0,0,0,0,"martell","корабель","bama"],
"east-summer-sea":["Східне Літнє море","East Summer Sea","Моря",1,551,1341,0,0,0,0,null,null,"batyma"],
"salt-shore":["Соляне узбережжя","Salt Shore","Дорн",0,473,1242,0,1,0,0,"martell","солдат","ma"],
"storms-end":["Штормокрай","Storm's End","Корона",0,532,1064,1,0,0,0,null,null,"batyma"],
"the-boneway":["Кістяна дорога","The Boneway","Дорн",0,449,1071,0,0,1,0,null,null,"batyma"],
"princes-pass":["Ущелина принца","Prince's Pass","Дорн",0,316,1116,0,1,1,0,null,null,"tyma"],
"yronwood":["Айронвуд","Yronwood","Дорн",0,364,1194,1,0,0,0,null,null,"tyma"],
"three-towers":["Тривежжя","Three Towers","Простір",0,222,1170,0,1,0,0,null,null,"tyma"],
"starfall":["Зорепад","Starfall","Дорн",0,291,1268,1,1,0,0,null,null,"tyma"],
"the-arbor":["Арбор","The Arbor","Простір",0,66,1279,0,0,1,0,null,null,"ty"],
"west-summer-sea":["Західне Літнє море","West Summer Sea","Моря",1,222,1340,0,0,0,0,null,null,"tyma"],
"redwyne-straights":["Редвинська протока","Redwyne Straights","Моря",1,83,1220,0,0,0,0,"tyrell","корабель","tyma"],
"oldtown":["Староміст","Oldtown","Простір",0,170,1107,2,0,0,0,null,null,"tyma"],
"highgarden":["Небосад","Highgarden","Простір",0,165,978,2,2,0,2,"tyrell","лицар + солдат","latyma"],
"dornish-marches":["Дорнське прикордоння","Dornish Marches","Простір",0,309,1058,0,0,1,0,"tyrell","солдат","tyma"]};
const ADJ = [["bay-of-ice","castle-black"],["bay-of-ice","flints-finger"],["bay-of-ice","greywater-watch"],["bay-of-ice","sunset-sea"],["bay-of-ice","the-stony-shore"],["bay-of-ice","winterfell"],["blackwater","crackclaw-point"],["blackwater","harrenhal"],["blackwater","kings-landing"],["blackwater","searoad-marches"],["blackwater","stoney-sept"],["blackwater","the-reach"],["blackwater-bay","crackclaw-point"],["blackwater-bay","kings-landing"],["blackwater-bay","kingswood"],["blackwater-bay","shipbreaker-bay"],["castle-black","karhold"],["castle-black","the-shivering-sea"],["castle-black","winterfell"],["crackclaw-point","harrenhal"],["crackclaw-point","kings-landing"],["crackclaw-point","shipbreaker-bay"],["crackclaw-point","the-mountains-of-the-moon"],["crackclaw-point","the-narrow-sea"],["dornish-marches","highgarden"],["dornish-marches","oldtown"],["dornish-marches","princes-pass"],["dornish-marches","the-boneway"],["dornish-marches","the-reach"],["dornish-marches","three-towers"],["dragonstone","shipbreaker-bay"],["east-summer-sea","salt-shore"],["east-summer-sea","sea-of-dorne"],["east-summer-sea","shipbreaker-bay"],["east-summer-sea","starfall"],["east-summer-sea","storms-end"],["east-summer-sea","sunspear"],["east-summer-sea","west-summer-sea"],["flints-finger","greywater-watch"],["flints-finger","ironmans-bay"],["flints-finger","sunset-sea"],["greywater-watch","ironmans-bay"],["greywater-watch","moat-cailin"],["greywater-watch","seagard"],["harrenhal","riverrun"],["harrenhal","stoney-sept"],["highgarden","oldtown"],["highgarden","redwyne-straights"],["highgarden","searoad-marches"],["highgarden","the-reach"],["highgarden","west-summer-sea"],["ironmans-bay","pyke"],["ironmans-bay","riverrun"],["ironmans-bay","seagard"],["ironmans-bay","sunset-sea"],["ironmans-bay","the-golden-sound"],["karhold","the-shivering-sea"],["karhold","winterfell"],["kings-landing","kingswood"],["kings-landing","the-reach"],["kingswood","shipbreaker-bay"],["kingswood","storms-end"],["kingswood","the-boneway"],["kingswood","the-reach"],["lannisport","riverrun"],["lannisport","searoad-marches"],["lannisport","stoney-sept"],["lannisport","the-golden-sound"],["moat-cailin","seagard"],["moat-cailin","the-narrow-sea"],["moat-cailin","the-twins"],["moat-cailin","white-harbor"],["moat-cailin","winterfell"],["oldtown","redwyne-straights"],["oldtown","three-towers"],["princes-pass","starfall"],["princes-pass","the-boneway"],["princes-pass","three-towers"],["princes-pass","yronwood"],["redwyne-straights","the-arbor"],["redwyne-straights","three-towers"],["redwyne-straights","west-summer-sea"],["riverrun","seagard"],["riverrun","stoney-sept"],["riverrun","the-golden-sound"],["salt-shore","starfall"],["salt-shore","sunspear"],["salt-shore","yronwood"],["sea-of-dorne","storms-end"],["sea-of-dorne","sunspear"],["sea-of-dorne","the-boneway"],["sea-of-dorne","yronwood"],["seagard","the-twins"],["searoad-marches","stoney-sept"],["searoad-marches","sunset-sea"],["searoad-marches","the-golden-sound"],["searoad-marches","the-reach"],["searoad-marches","west-summer-sea"],["shipbreaker-bay","storms-end"],["shipbreaker-bay","the-narrow-sea"],["starfall","west-summer-sea"],["starfall","yronwood"],["storms-end","the-boneway"],["sunset-sea","the-golden-sound"],["sunset-sea","west-summer-sea"],["sunspear","yronwood"],["the-arbor","west-summer-sea"],["the-boneway","the-reach"],["the-boneway","yronwood"],["the-eyrie","the-mountains-of-the-moon"],["the-eyrie","the-narrow-sea"],["the-fingers","the-mountains-of-the-moon"],["the-fingers","the-narrow-sea"],["the-fingers","the-twins"],["the-mountains-of-the-moon","the-narrow-sea"],["the-mountains-of-the-moon","the-twins"],["the-narrow-sea","the-shivering-sea"],["the-narrow-sea","the-twins"],["the-narrow-sea","white-harbor"],["the-narrow-sea","widows-watch"],["the-shivering-sea","white-harbor"],["the-shivering-sea","widows-watch"],["the-shivering-sea","winterfell"],["the-stony-shore","winterfell"],["three-towers","west-summer-sea"],["white-harbor","widows-watch"],["white-harbor","winterfell"]];
const PORT = {"winterfell":"bay-of-ice","dragonstone":"shipbreaker-bay","sunspear":"east-summer-sea","pyke":"ironmans-bay","lannisport":"the-golden-sound","oldtown":"redwyne-straights","storms-end":"shipbreaker-bay","white-harbor":"the-narrow-sea"};
const POS = {
  "castle-black":[440,40],"karhold":[590,95],"bay-of-ice":[70,110],"winterfell":[330,180],"the-stony-shore":[150,265],
  "white-harbor":[450,285],"widows-watch":[600,250],"the-shivering-sea":[690,170],"the-narrow-sea":[690,470],
  "flints-finger":[110,430],"greywater-watch":[235,415],"moat-cailin":[365,430],"sunset-sea":[40,520],
  "ironmans-bay":[150,520],"pyke":[60,610],"seagard":[255,520],"the-twins":[385,550],"the-fingers":[540,520],
  "the-mountains-of-the-moon":[465,640],"the-eyrie":[590,700],"riverrun":[300,640],"lannisport":[160,720],
  "the-golden-sound":[50,800],"stoney-sept":[265,770],"harrenhal":[390,730],"crackclaw-point":[520,795],
  "dragonstone":[700,760],"blackwater-bay":[620,860],"searoad-marches":[160,860],"blackwater":[320,860],
  "kings-landing":[480,900],"kingswood":[600,960],"shipbreaker-bay":[715,1000],"highgarden":[130,980],
  "the-reach":[330,970],"dornish-marches":[280,1070],"the-boneway":[440,1070],"storms-end":[580,1065],
  "oldtown":[130,1110],"three-towers":[200,1200],"princes-pass":[320,1160],"yronwood":[410,1215],
  "sea-of-dorne":[540,1150],"sunspear":[640,1235],"salt-shore":[500,1285],"starfall":[300,1290],
  "redwyne-straights":[60,1230],"the-arbor":[70,1320],"west-summer-sea":[220,1360],"east-summer-sea":[620,1350]
};
// Довгі морські зв'язки, які прямою лінією перетинали б сушу: малюємо дугою вздовж краю поля.
// "a|b": [контрольна точка 1 x, y, контрольна точка 2 x, y] — для кубічної кривої від a до b.
const CURVE = {
  "sunset-sea|west-summer-sea": [-30, 800, -10, 1420],
  "the-narrow-sea|shipbreaker-bay": [762, 620, 762, 880],
  "shipbreaker-bay|east-summer-sea": [760, 1150, 742, 1320]
};
// Схему розсунуто по горизонталі: так вона ширша й підписи менше налазять одне на одне.
const SX = 1.4, W = Math.round(760 * SX), H = 1400;
Object.values(POS).forEach(p => { p[0] = Math.round(p[0] * SX); });
Object.values(T).forEach(t => { t[4] = Math.round(t[4] * SX); });
Object.values(CURVE).forEach(c => { c[0] = Math.round(c[0] * SX); c[2] = Math.round(c[2] * SX); });
window.GOT_BOARD = {T, ADJ, PORT, POS, CURVE, W, H};})();
