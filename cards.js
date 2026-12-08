// Картки Домів: дані й спливне вікно з описом карти.
// Підключається на кожній сторінці: <script src="cards.js" defer></script>
// Кожна згадка карти в тексті стає посиланням на cards.html#c-<id>;
// наведення (або дотик) показує вікно з описом.
(function(){
"use strict";
const CARDS = {"mace": {"n": "Мейс Тайрел","h": "tyrell","s": 4,"i": "—","e": "Негайно знищіть 1 ворожого солдата, що атакує чи обороняється.","t": "Фактично «5»: забирає 1 силу в суперника. Найкращий проти армій із солдатів (Ланістер з Кевеном Ланістером, Мартел). Марний проти лицарів, кораблів і самого гарнізону."},"loras": {"n": "Сер Лорас Тайрел","h": "tyrell","s": 3,"i": "—","e": "Якщо ви атакуєте й перемогли, наказ походу переходить на захоплену територію й пізніше в цьому раунді може виконатися знову.","t": "Ваша головна карта ривку. Грайте з наказом походу на сильну армію, коли в сусідів уже немає Аріанни Мартел, Тиріона Ланістера чи Пістрявка в руці. Ідеально — передостанньою картою, щоб скоро повернути. Пістрявко проти зіграного Лораса Тайрела не зупиняє похід, але скине вам Мейса Тайрела на другий удар."},"garlan": {"n": "Сер Гарлан Тайрел","h": "tyrell","s": 2,"i": "2 мечі","e": "—","t": "Вбивця армій. Грайте, коли впевнені в перемозі й хочете знищити загони. Найкращий проти Аріанни Мартел: навіть якщо не зайдете, втрати будуть."},"randyll": {"n": "Рендил Тарлі","h": "tyrell","s": 2,"i": "1 меч","e": "—","t": "Середня карта для звичайних боїв. Грайте рано, щоб крутити руку."},"margaery": {"n": "Марджері Тайрел","h": "tyrell","s": 1,"i": "1 вежа","e": "—","t": "Оборона проти карт з одним мечем. Добра «програшна» карта."},"alester": {"n": "Алестер Флорент","h": "tyrell","s": 1,"i": "1 вежа","e": "—","t": "Те саме, що Марджері Тайрел. Обидві — ваш запас на бої, де ви програєте."},"qot": {"n": "Королева Шипів","h": "tyrell","s": 0,"i": "—","e": "Негайно зніміть 1 наказ суперника з території, сусідньої з полем бою (не той похід, яким почали бій).","t": "Зніміть підтримку, яка вирішує бій, або ще не виконаний похід суперника поруч. Сила 0, тож працює, коли без чужої підтримки ви вже сильніші. Проти великого вузла підтримки (Скелястий Септ, Затока Залізних) вона вартує 2–4 сили, і Бейлон Грейджой проти неї марний. Перед «Битвою королів» нею можна зняти чуже посилення влади. Класичне комбо: атака на Кістяну дорогу, зняти підтримку з Дорнського моря, далі Лорас Тайрел."},"stannis": {"n": "Станіс Баратеон","h": "baratheon","s": 4,"i": "—","e": "+1, якщо суперник вище за вас на треку Залізного трону.","t": "Поки ви на троні, це звичайна 4-ка. Грайте рано: тоді Давос Сіворт стає трійкою з мечем. Дилема: трон чи «п'ятірка» — опустившись на треку, ви отримуєте Станіса Баратеона 5."},"renly": {"n": "Ренлі Баратеон","h": "baratheon","s": 3,"i": "—","e": "Якщо перемогли — підвищіть 1 свого солдата з бою чи підтримки до лицаря.","t": "Безкоштовний лицар, але лише якщо ви виграли з солдатом у бою чи підтримці й лицар є в запасі. Здебільшого це просто 3-ка."},"davos": {"n": "Сер Давос Сіворт","h": "baratheon","s": 2,"i": "—","e": "Якщо Станіс Баратеон у вашому скиді: +1 і 1 меч.","t": "Після Станіса Баратеона — 3 з мечем. Після оновлення руки Станіс Баратеон знову в руці, і Давос Сіворт знову слабкий. Але якщо Станіс Баратеон був сьомою картою циклу, він лишається в скиді, і Давос Сіворт сильний увесь наступний цикл."},"brienne": {"n": "Брієнна Тарт","h": "baratheon","s": 2,"i": "1 меч, 1 вежа","e": "—","t": "Ваша єдина вежа. Бережіть для оборони проти карт з мечами (Едард Старк, Червоний Змій, Грегор Клиган)."},"melisandre": {"n": "Мелісандра","h": "baratheon","s": 1,"i": "1 меч","e": "—","t": "Прохідна карта для дрібних боїв."},"salladhor": {"n": "Салладор Саан","h": "baratheon","s": 1,"i": "—","e": "Якщо вас підтримують: сила всіх не-баратеонських кораблів у бою — 0.","t": "Захист моря. Обнуляє і кораблі суперника, і ті, що його підтримують. Потрібна будь-яка підтримка, тому домовляйтеся з союзником заздалегідь."},"patchface": {"n": "Пістрявко","h": "baratheon","s": 0,"i": "—","e": "Після бою перегляньте руку суперника й скиньте з неї 1 карту.","t": "Найсильніший стримувальний засіб. Грайте там, де бій уже вирішено. Цілі: Русе Болтон у Старка, Грегор Клиган у Ланістера, Лорас Тайрел у Тайрела, Доран Мартел у Мартела, Бейлон Грейджой у Грейджоя. Не грайте проти суперника з 2 картами: після бою в нього лишиться одна, і скинута остання карта поверне йому руку. Грайте рано: коли Мартел уже зіграв Червоного Змія й Дорана Мартела, Пістрявко лише допоможе йому оновити руку. Альтернатива від HolyTispoon: скинути Старку Едарда Старка, а не Русе Болтона, і дати йому виграти Русе Болтоном."},"euron": {"n": "Еурон Вороняче Око","h": "greyjoy","s": 4,"i": "1 меч","e": "—","t": "Найсильніша чиста карта. Бережіть на вирішальні бої."},"victarion": {"n": "Віктаріон Грейджой","h": "greyjoy","s": 3,"i": "—","e": "Якщо атакуєте: кожен ваш корабель (і грейджойські кораблі підтримки) дає +2 замість +1.","t": "З 3 кораблями в атаці це «6». Грайте лише в морській атаці. В обороні — звичайна 3-ка, і суперники намагатимуться змусити вас зіграти його саме там."},"theon": {"n": "Теон Грейджой","h": "greyjoy","s": 2,"i": "—","e": "Якщо обороняєте замок чи фортецю: +1 і 1 меч.","t": "Оборона Пайка, Стражморе, Ланіспорту. В атаці — просто 2."},"balon": {"n": "Бейлон Грейджой","h": "greyjoy","s": 2,"i": "—","e": "Надрукована сила карти суперника стає 0.","t": "Контр на 4-ки (Тайвін Ланістер, Едард Старк, Мейс Тайрел) і 3-ки. Марний проти 0 і 1. Мечі й бонуси з тексту карти суперника лишаються. Не залишайте Бейлона Грейджоя передостанньою картою: Ланістер чекатиме з Тиріоном Ланістером. На BGG його вважають найсильнішою картою гри й головною погрозою: поки він у руці, сусіди не атакують. Після Бейлона Грейджоя оновлюйте руку якнайшвидше. Безсилий проти Кевена Ланістера, Кетлін Старк, Мейса Тайрела й карт із силою 0."},"asha": {"n": "Аша Грейджой","h": "greyjoy","s": 1,"i": "—","e": "Якщо вас ніхто не підтримує: +2 мечі й 1 вежа.","t": "Для одиночних атак і оборони без підтримки. Будь-яка підтримка, навіть ваша власна, вимикає ефект."},"dagmer": {"n": "Дагмер Розщеплена Щелепа","h": "greyjoy","s": 1,"i": "1 меч, 1 вежа","e": "—","t": "Універсальна дрібна карта."},"aeron": {"n": "Ерон Мокроволосий","h": "greyjoy","s": 0,"i": "—","e": "Негайно можете заплатити 2 влади: скиньте Ерона Мокроволосого й зіграйте іншу карту.","t": "Ви бачите карту суперника й обираєте відповідь. Потрібно мати 2 вільні жетони влади. Без них — 0, яким можна «прокрутити» руку. Прийом проти Ланістера: атакуйте Ероном Мокроволосим; якщо він зіграв не Гончака, міняйте на карту з мечем. Ерон Мокроволосий пришвидшує цикл, тож Бейлон Грейджой і Віктаріон Грейджой повертаються раніше."},"eddard": {"n": "Едард Старк","h": "stark","s": 4,"i": "2 мечі","e": "—","t": "Найсильніша ударна карта. Грайте першою, щоб Русе Болтон потім її повернув."},"robb": {"n": "Робб Старк","h": "stark","s": 3,"i": "—","e": "Якщо перемогли — ви обираєте, куди відступає суперник (з дозволених, де він втрачає найменше загонів).","t": "Відкиньте ворога від стратегічної точки чи туди, де ваш другий похід його доб'є. Найчастіше просто трійка; бережіть на кінець гри."},"roose": {"n": "Русе Болтон","h": "stark","s": 2,"i": "—","e": "Якщо програли — увесь ваш скид (разом з ним) повертається в руку.","t": "Одна з найкращих карт у грі. Грайте в бою, який ви й так програєте, коли в скиді вже є Едард Старк і Робб Старк."},"greatjon": {"n": "Великий Джон Амбер","h": "stark","s": 2,"i": "1 меч","e": "—","t": "Робоча карта для середніх боїв."},"rodrik": {"n": "Сер Родрік Кассель","h": "stark","s": 1,"i": "2 вежі","e": "—","t": "Оборона проти карт з мечами."},"blackfish": {"n": "Чорна Риба","h": "stark","s": 1,"i": "—","e": "Ви не втрачаєте загонів у цьому бою (від мечів чи властивостей карт).","t": "Ризикова атака чи оборона без втрат. Найкраща проти Грегора Клигана й Гарлана Тайрела, блокує й Мейса Тайрела."},"catelyn": {"n": "Кетлін Старк","h": "stark","s": 0,"i": "—","e": "Якщо на території, яку ви обороняєте, є ваш наказ оборони, його сила подвоюється.","t": "Оборона +2 стає +4: Вінтерфел чи Кейлінський Рів стає неприступним. Без наказу оборони — карта на скид. У Крижаній затоці з обороною ★ це справжнє «камінь-ножиці-папір»: Кетлін Старк програє всім, крім Бейлона Грейджоя, а Бейлон Грейджой б'є всіх, крім Кетлін Старк."},"viper": {"n": "Червоний Змій","h": "martell","s": 4,"i": "2 мечі, 1 вежа","e": "—","t": "Найкраща «чиста» карта гри: і вбиває, і захищає. Але це одна з двох ваших веж: граючи Червоного Змія в атаці, ви лишаєте оборону майже без укріплень."},"areo": {"n": "Арео Гота","h": "martell","s": 3,"i": "1 вежа","e": "—","t": "Надійна оборонна трійка. Її вежа вам справді потрібна: проти мечів Тайрела в Мартела мало захисту."},"obara": {"n": "Обара Сенд","h": "martell","s": 2,"i": "1 меч","e": "—","t": "Робоча карта."},"darkstar": {"n": "Темна Зоря","h": "martell","s": 2,"i": "1 меч","e": "—","t": "Робоча карта."},"nymeria": {"n": "Німерія Сенд","h": "martell","s": 1,"i": "—","e": "В обороні — 1 вежа, в атаці — 1 меч.","t": "Гнучка дрібна карта."},"arianne": {"n": "Аріанна Мартел","h": "martell","s": 1,"i": "—","e": "Якщо ви обороняєтеся й програли — нападник не заходить на територію й повертається туди, звідки прийшов. Ваші загони все одно відступають.","t": "Зупиняє Лораса Тайрела й захоплення ключових замків. Бережіть проти Тайрела."},"doran": {"n": "Доран Мартел","h": "martell","s": 0,"i": "—","e": "Негайно перемістіть суперника на останню поділку обраного треку впливу.","t": "Стримування: погроза діє краще за удар. Найкраще одразу після «Битви королів». Посеред раунду можна скинути суперника на дно Залізного трону: він втрачає перевагу ходу й накази ★. Див. Просунуту теорію."},"tywin": {"n": "Тайвін Ланістер","h": "lannister","s": 4,"i": "—","e": "Якщо перемогли — отримайте 2 жетони влади.","t": "Грайте навіть у боях, які ви виграєте з запасом: +2 влади — це майже півставки."},"gregor": {"n": "Сер Грегор Клиган","h": "lannister","s": 3,"i": "3 мечі","e": "—","t": "Знищує цілі армії. Сама загроза Грегором Клиганом стримує сусідів."},"jaime": {"n": "Сер Джеймі Ланістер","h": "lannister","s": 2,"i": "1 меч","e": "—","t": "Робоча карта."},"hound": {"n": "Гончак","h": "lannister","s": 2,"i": "2 вежі","e": "—","t": "Ваша єдина вежа. Тримайте для оборони проти мечів. Грейджой часто атакує в 1-му раунді саме для того, щоб витягнути Гончака: після нього ви шість боїв без захисту від мечів."},"kevan": {"n": "Сер Кевен Ланістер","h": "lannister","s": 1,"i": "—","e": "Якщо атакуєте: кожен ваш солдат (і ланістерські солдати підтримки) дає +2 замість +1.","t": "З 3 солдатами — «4». Добре для ранньої атаки солдатами. Контрить Бейлона Грейджоя: бонус Кевена Ланістера не надрукований, тож не обнуляється (якщо в Грейджоя немає Ерона Мокроволосого для заміни)."},"tyrion": {"n": "Тиріон Ланістер","h": "lannister","s": 1,"i": "—","e": "Можете скасувати карту суперника: вона повертається йому в руку, він обирає іншу.","t": "Зупиняє Лораса Тайрела, Віктаріона Грейджоя, Дорана Мартела, Пістрявка. Проти передостанньої карти скасована карта стає останньою — суперник гратиме її наступною і не матиме її шість боїв після оновлення. Проти останньої — суперник без карти."},"cersei": {"n": "Серсея Ланістер","h": "lannister","s": 0,"i": "—","e": "Якщо перемогли — зніміть 1 наказ суперника з будь-якої території.","t": "Зніміть похід, що ще не виконаний, чи посилення влади. Грайте, коли перемогу вже гарантує поле. Найсильніша пізно в грі: перемога в неважливій території знімає похід ворожих облогових веж."}};
const FORMS = [["Мейс Тайрел", "mace"], ["Мейса Тайрела", "mace"], ["Мейсу Тайрелу", "mace"], ["Мейсом Тайрелом", "mace"], ["Лорас Тайрел", "loras"], ["Лораса Тайрела", "loras"], ["Лорасу Тайрелу", "loras"], ["Лорасом Тайрелом", "loras"], ["Гарлан Тайрел", "garlan"], ["Гарлана Тайрела", "garlan"], ["Гарлану Тайрелу", "garlan"], ["Гарланом Тайрелом", "garlan"], ["Рендил Тарлі", "randyll"], ["Рендила Тарлі", "randyll"], ["Рендилу Тарлі", "randyll"], ["Рендилом Тарлі", "randyll"], ["Марджері Тайрел", "margaery"], ["Алестер Флорент", "alester"], ["Алестера Флорента", "alester"], ["Алестеру Флоренту", "alester"], ["Алестером Флорентом", "alester"], ["Королева Шипів", "qot"], ["Королеви Шипів", "qot"], ["Королеві Шипів", "qot"], ["Королеву Шипів", "qot"], ["Королевою Шипів", "qot"], ["Станіс Баратеон", "stannis"], ["Станіса Баратеона", "stannis"], ["Станісу Баратеону", "stannis"], ["Станісом Баратеоном", "stannis"], ["Ренлі Баратеон", "renly"], ["Ренлі Баратеона", "renly"], ["Ренлі Баратеону", "renly"], ["Ренлі Баратеоном", "renly"], ["Давос Сіворт", "davos"], ["Давоса Сіворта", "davos"], ["Давосу Сіворту", "davos"], ["Давосом Сівортом", "davos"], ["Брієнна Тарт", "brienne"], ["Брієнни Тарт", "brienne"], ["Брієнні Тарт", "brienne"], ["Брієнну Тарт", "brienne"], ["Брієнною Тарт", "brienne"], ["Мелісандра", "melisandre"], ["Мелісандри", "melisandre"], ["Мелісандрі", "melisandre"], ["Мелісандру", "melisandre"], ["Мелісандрою", "melisandre"], ["Салладор Саан", "salladhor"], ["Салладора Саана", "salladhor"], ["Салладору Саану", "salladhor"], ["Салладором Сааном", "salladhor"], ["Пістрявко", "patchface"], ["Пістрявка", "patchface"], ["Пістрявку", "patchface"], ["Пістрявком", "patchface"], ["Еурон Вороняче Око", "euron"], ["Еурона Воронячого Ока", "euron"], ["Еурону Воронячому Оку", "euron"], ["Еуроном Воронячим Оком", "euron"], ["Віктаріон Грейджой", "victarion"], ["Віктаріона Грейджоя", "victarion"], ["Віктаріону Грейджою", "victarion"], ["Віктаріоном Грейджоєм", "victarion"], ["Теон Грейджой", "theon"], ["Теона Грейджоя", "theon"], ["Теону Грейджою", "theon"], ["Теоном Грейджоєм", "theon"], ["Бейлон Грейджой", "balon"], ["Бейлона Грейджоя", "balon"], ["Бейлону Грейджою", "balon"], ["Бейлоном Грейджоєм", "balon"], ["Аша Грейджой", "asha"], ["Аші Грейджой", "asha"], ["Ашу Грейджой", "asha"], ["Ашею Грейджой", "asha"], ["Дагмер Розщеплена Щелепа", "dagmer"], ["Дагмера Розщепленої Щелепи", "dagmer"], ["Дагмеру Розщепленій Щелепі", "dagmer"], ["Дагмером Розщепленою Щелепою", "dagmer"], ["Ерон Мокроволосий", "aeron"], ["Ерона Мокроволосого", "aeron"], ["Ерону Мокроволосому", "aeron"], ["Ероном Мокроволосим", "aeron"], ["Едард Старк", "eddard"], ["Едарда Старка", "eddard"], ["Едарду Старку", "eddard"], ["Едардом Старком", "eddard"], ["Робб Старк", "robb"], ["Робба Старка", "robb"], ["Роббу Старку", "robb"], ["Роббом Старком", "robb"], ["Русе Болтон", "roose"], ["Русе Болтона", "roose"], ["Русе Болтону", "roose"], ["Русе Болтоном", "roose"], ["Великий Джон Амбер", "greatjon"], ["Великого Джона Амбера", "greatjon"], ["Великому Джону Амберу", "greatjon"], ["Великим Джоном Амбером", "greatjon"], ["Родрік Кассель", "rodrik"], ["Родріка Касселя", "rodrik"], ["Родріку Касселю", "rodrik"], ["Родріком Касселем", "rodrik"], ["Чорна Риба", "blackfish"], ["Чорної Риби", "blackfish"], ["Чорній Рибі", "blackfish"], ["Чорну Рибу", "blackfish"], ["Чорною Рибою", "blackfish"], ["Кетлін Старк", "catelyn"], ["Червоний Змій", "viper"], ["Червоного Змія", "viper"], ["Червоному Змію", "viper"], ["Червоним Змієм", "viper"], ["Арео Гота", "areo"], ["Арео Готи", "areo"], ["Арео Готі", "areo"], ["Арео Готу", "areo"], ["Арео Готою", "areo"], ["Обара Сенд", "obara"], ["Обари Сенд", "obara"], ["Обарі Сенд", "obara"], ["Обару Сенд", "obara"], ["Обарою Сенд", "obara"], ["Темна Зоря", "darkstar"], ["Темної Зорі", "darkstar"], ["Темній Зорі", "darkstar"], ["Темну Зорю", "darkstar"], ["Темною Зорею", "darkstar"], ["Німерія Сенд", "nymeria"], ["Німерії Сенд", "nymeria"], ["Німерію Сенд", "nymeria"], ["Німерією Сенд", "nymeria"], ["Аріанна Мартел", "arianne"], ["Аріанни Мартел", "arianne"], ["Аріанні Мартел", "arianne"], ["Аріанну Мартел", "arianne"], ["Аріанною Мартел", "arianne"], ["Доран Мартел", "doran"], ["Дорана Мартела", "doran"], ["Дорану Мартелу", "doran"], ["Дораном Мартелом", "doran"], ["Тайвін Ланістер", "tywin"], ["Тайвіна Ланістера", "tywin"], ["Тайвіну Ланістеру", "tywin"], ["Тайвіном Ланістером", "tywin"], ["Грегор Клиган", "gregor"], ["Грегора Клигана", "gregor"], ["Грегору Клигану", "gregor"], ["Грегором Клиганом", "gregor"], ["Джеймі Ланістер", "jaime"], ["Джеймі Ланістера", "jaime"], ["Джеймі Ланістеру", "jaime"], ["Джеймі Ланістером", "jaime"], ["Гончак", "hound"], ["Гончака", "hound"], ["Гончаку", "hound"], ["Гончаком", "hound"], ["Кевен Ланістер", "kevan"], ["Кевена Ланістера", "kevan"], ["Кевену Ланістеру", "kevan"], ["Кевеном Ланістером", "kevan"], ["Тиріон Ланістер", "tyrion"], ["Тиріона Ланістера", "tyrion"], ["Тиріону Ланістеру", "tyrion"], ["Тиріоном Ланістером", "tyrion"], ["Серсея Ланістер", "cersei"], ["Серсеї Ланістер", "cersei"], ["Серсею Ланістер", "cersei"], ["Серсеєю Ланістер", "cersei"]];
const HOUSES = {
  tyrell:    {name: "Тайрели",   l: "#2E6A3A", d: "#79BA86"},
  baratheon: {name: "Баратеони", l: "#A3770A", d: "#E2B33C"},
  greyjoy:   {name: "Грейджої",  l: "#1F5966", d: "#74B8C5"},
  stark:     {name: "Старки",    l: "#2E4E6B", d: "#8FB3D4"},
  martell:   {name: "Мартели",   l: "#A2470E", d: "#EE9455"},
  lannister: {name: "Ланістери", l: "#9B1C2C", d: "#EC7C88"}
};
window.GOT_CARDS = CARDS; window.GOT_HOUSES = HOUSES;
const onCardsPage = /(^|\/)cards\.html$/.test(location.pathname);
const SKIP = "a,button,nav,script,style,textarea,input,select,option,[contenteditable],td.n,.cardpop,.no-cardref,svg,title,h1";

// ---------- стилі ----------
let houseCss = "";
for (const [k, v] of Object.entries(HOUSES)) houseCss += `.cardpop[data-h="${k}"]{--ch:${v.l}}`;
let houseCssDark = "";
for (const [k, v] of Object.entries(HOUSES)) houseCssDark += `.cardpop[data-h="${k}"]{--ch:${v.d}}`;
const css = `
a.cardref{color:inherit;text-decoration:underline dotted;text-decoration-thickness:1px;text-underline-offset:3px;cursor:help}
a.cardref:hover,a.cardref:focus-visible{text-decoration-style:solid;outline:none}
.cardpop{position:absolute;z-index:1000;width:min(320px,calc(100vw - 24px));background:var(--surface,#F8F8FA);color:var(--ink,#1A1C22);
  border:1px solid var(--line,#CDD0D6);border-top:4px solid var(--ch);border-radius:10px;padding:10px 12px 12px;
  box-shadow:0 8px 28px rgba(0,0,0,.18);font:14px/1.45 var(--font,system-ui,sans-serif);display:grid;gap:6px;text-align:left}
.cardpop[hidden]{display:none}
.cardpop .cp-top{display:grid;grid-template-columns:40px 1fr;gap:10px;align-items:center}
.cardpop .cp-s{width:40px;height:40px;border-radius:8px;background:var(--ch);color:#fff;font-size:1.35rem;font-weight:700;display:grid;place-items:center;font-variant-numeric:tabular-nums}
.cardpop .cp-n{font-weight:700;font-size:1rem;line-height:1.2}
.cardpop .cp-h{font-size:.78rem;color:var(--muted,#5A5F6B)}
.cardpop .cp-i{font-size:.82rem;color:var(--muted,#5A5F6B)}
.cardpop .cp-k{font-size:.7rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted,#5A5F6B)}
.cardpop .cp-e{margin:0}
.cardpop .cp-t{margin:0;font-size:.88rem}
.cardpop .cp-more{font-size:.85rem;color:var(--ch);font-weight:600;text-decoration:none;justify-self:start}
.cardpop .cp-more:hover{text-decoration:underline}
${houseCss}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .cardpop{box-shadow:0 8px 28px rgba(0,0,0,.5)} ${houseCssDark.replace(/\.cardpop/g, ':root:not([data-theme="light"]) .cardpop')}}
${houseCssDark.replace(/\.cardpop/g, ':root[data-theme="dark"] .cardpop')}
tr:target td{background:var(--accent-bg,#ECE2C6)}
`;
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

// ---------- пошук згадок ----------
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const forms = FORMS.slice().sort((a, b) => b[0].length - a[0].length);
const byForm = new Map(forms.map(([f, id]) => [f.replace(/\s+/g, " "), id]));
const RX = new RegExp("(?<![\\p{L}\\-’'])(?:(?:[Сс]ер)\\s+)?(" + forms.map(f => esc(f[0]).replace(/ /g, "\\s+")).join("|") + ")(?![\\p{L}\\-’'])", "gu");

function link(id, text){
  const a = document.createElement("a");
  a.className = "cardref"; a.dataset.card = id; a.textContent = text;
  a.href = (onCardsPage ? "" : "cards.html") + "#c-" + id;
  return a;
}
function linkify(root){
  if (!root || root.nodeType !== 1 || root.closest(SKIP)) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n){
      if (!n.nodeValue || !/[А-ЯІЇЄҐ]/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
      const p = n.parentElement;
      if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode);
  for (const n of nodes){
    const s = n.nodeValue; RX.lastIndex = 0;
    if (!RX.test(s)) continue;
    RX.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0, m;
    while ((m = RX.exec(s))){
      const id = byForm.get(m[1].replace(/\s+/g, " "));
      if (!id) continue;
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      frag.appendChild(link(id, m[0]));
      last = m.index + m[0].length;
    }
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    n.parentNode.replaceChild(frag, n);
  }
}

// ---------- спливне вікно ----------
const pop = document.createElement("div");
pop.className = "cardpop"; pop.hidden = true; pop.setAttribute("role", "dialog");
document.body.appendChild(pop);
let cur = null, hideT = 0, showT = 0;
function fill(id){
  const c = CARDS[id]; if (!c) return false;
  pop.dataset.h = c.h; pop.setAttribute("aria-label", c.n);
  pop.innerHTML = "";
  const top = document.createElement("div"); top.className = "cp-top";
  const s = document.createElement("div"); s.className = "cp-s"; s.textContent = c.s;
  const nm = document.createElement("div");
  const n1 = document.createElement("div"); n1.className = "cp-n"; n1.textContent = c.n;
  const n2 = document.createElement("div"); n2.className = "cp-h"; n2.textContent = HOUSES[c.h].name + (c.i && c.i !== "—" ? " · " + c.i : "");
  nm.append(n1, n2); top.append(s, nm); pop.appendChild(top);
  const k1 = document.createElement("div"); k1.className = "cp-k"; k1.textContent = "Ефект";
  const e = document.createElement("p"); e.className = "cp-e"; e.textContent = c.e && c.e !== "—" ? c.e : "Без властивості, лише символи: " + c.i + ".";
  pop.append(k1, e);
  if (c.t){
    const k2 = document.createElement("div"); k2.className = "cp-k"; k2.textContent = "Як грати";
    const t = document.createElement("p"); t.className = "cp-t"; t.textContent = c.t;
    pop.append(k2, t);
  }
  const more = document.createElement("a"); more.className = "cp-more";
  more.href = (onCardsPage ? "" : "cards.html") + "#c-" + id; more.textContent = "Усі карти Домів →";
  more.addEventListener("click", hide);
  pop.appendChild(more);
  linkify(pop.querySelector(".cp-t")); // посилання на інші карти всередині поради
  return true;
}
function place(a){
  const r = a.getBoundingClientRect();
  pop.style.left = "0px"; pop.style.top = "0px";
  const w = pop.offsetWidth, h = pop.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
  let x = r.left + window.scrollX + r.width / 2 - w / 2;
  x = Math.max(window.scrollX + 12, Math.min(x, window.scrollX + vw - w - 12));
  let y = r.bottom + window.scrollY + 8;
  if (r.bottom + 8 + h > vh && r.top - 8 - h > 0) y = r.top + window.scrollY - h - 8;
  pop.style.left = x + "px"; pop.style.top = y + "px";
}
function show(a){
  clearTimeout(hideT);
  if (cur === a && !pop.hidden) return;
  if (!fill(a.dataset.card)) return;
  cur = a; pop.hidden = false; place(a);
}
function hide(){ clearTimeout(showT); pop.hidden = true; cur = null; }
function hideSoon(){ clearTimeout(showT); clearTimeout(hideT); hideT = setTimeout(hide, 180); }

const hoverable = window.matchMedia("(hover: hover)").matches;
document.addEventListener("mouseover", ev => {
  if (!hoverable) return;
  const a = ev.target.closest && ev.target.closest("a.cardref");
  if (a){ clearTimeout(hideT); clearTimeout(showT); showT = setTimeout(() => show(a), 120); return; }
  if (ev.target.closest && ev.target.closest(".cardpop")) { clearTimeout(hideT); return; }
});
document.addEventListener("mouseout", ev => {
  if (!hoverable) return;
  const from = ev.target.closest && (ev.target.closest("a.cardref") || ev.target.closest(".cardpop"));
  const to = ev.relatedTarget && ev.relatedTarget.closest && (ev.relatedTarget.closest("a.cardref") || ev.relatedTarget.closest(".cardpop"));
  if (from && !to) hideSoon();
});
document.addEventListener("click", ev => {
  const a = ev.target.closest && ev.target.closest("a.cardref");
  if (a){
    // Дотик: перший дотик відкриває вікно, перехід — через «Усі карти Домів →».
    if (!hoverable || (cur !== a)) { ev.preventDefault(); show(a); return; }
    hide(); return; // на десктопі другий клік — звичайний перехід
  }
  if (!(ev.target.closest && ev.target.closest(".cardpop"))) hide();
});
document.addEventListener("focusin", ev => {
  const a = ev.target.closest && ev.target.closest("a.cardref");
  if (a) show(a);
});
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !pop.hidden){ const a = cur; hide(); if (a) a.focus(); } });
window.addEventListener("resize", () => { if (cur && !pop.hidden) place(cur); });

// ---------- меню «Плани Домів» у шапці ----------
document.addEventListener("toggle", ev => {
  const d = ev.target;
  if (!d.classList || !d.classList.contains("navdd") || !d.open) return;
  const s = d.querySelector("summary"), m = d.querySelector(".navdd-menu");
  if (!s || !m) return;
  const r = s.getBoundingClientRect(), vw = document.documentElement.clientWidth;
  m.style.top = r.bottom + "px";
  m.style.left = Math.max(8, Math.min(r.left, vw - m.offsetWidth - 8)) + "px";
}, true);
document.addEventListener("click", ev => {
  document.querySelectorAll("details.navdd[open]").forEach(d => { if (!d.contains(ev.target) || (ev.target.closest && ev.target.closest(".navdd-menu a"))) d.open = false; });
});
document.addEventListener("keydown", ev => {
  if (ev.key !== "Escape") return;
  document.querySelectorAll("details.navdd[open]").forEach(d => { d.open = false; const s = d.querySelector("summary"); if (s) s.focus(); });
});
window.addEventListener("scroll", () => document.querySelectorAll("details.navdd[open]").forEach(d => { d.open = false; }), {passive: true});
document.querySelectorAll(".sitenav-row").forEach(r => r.addEventListener("scroll", () => r.querySelectorAll("details.navdd[open]").forEach(d => { d.open = false; }), {passive: true}));

// ---------- згорнуті таблиці на сторінці карт ----------
function openTarget(){
  if (!location.hash.startsWith("#c-")) return;
  const el = document.getElementById(location.hash.slice(1)); if (!el) return;
  const d = el.closest("details"); if (d && !d.open) d.open = true;
  requestAnimationFrame(() => el.scrollIntoView({block: "center"}));
}
if (onCardsPage){
  window.addEventListener("hashchange", openTarget);
  document.addEventListener("click", ev => {
    const a = ev.target.closest && ev.target.closest('a[href^="#c-"]');
    if (a && a.getAttribute("href") === location.hash && !a.classList.contains("cardref")) { ev.preventDefault(); openTarget(); }
  });
  document.querySelectorAll("[data-fold]").forEach(b => b.addEventListener("click", () =>
    document.querySelectorAll("details.fold").forEach(d => { d.open = b.dataset.fold === "open"; })));
  openTarget();
}

// ---------- запуск і динамічний вміст ----------
linkify(document.body);
let pending = new Set(), raf = 0;
new MutationObserver(muts => {
  for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1 && !n.closest(".cardpop")) pending.add(n);
  if (!raf) raf = requestAnimationFrame(() => { raf = 0; const p = [...pending]; pending.clear(); p.forEach(linkify); });
}).observe(document.body, {childList: true, subtree: true});
})();
