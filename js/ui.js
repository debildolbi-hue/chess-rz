// ------------------------------------------------------------
//  Интерфейс игры
// ------------------------------------------------------------
(function () {
    'use strict';

    const E = window.RZEngine;
    const CFG = window.RZConfig;
    const SND = window.RZSound;
    const RZNET = window.RZNet;

    const $ = (sel, root) => (root || document).querySelector(sel);
    const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

    // --------------------------------------------------------
    //  Состояние
    // --------------------------------------------------------
    const MODE = { AI: 'ai', LEGENDS: 'legends', NET: 'net' };

    // Предходы временно выключены: ломают очередь хода.
    // Чтобы вернуть, поставь true.
    const PREMOVES_ENABLED = false;

    // --------------------------------------------------------
    //  Особые гости: характер, сила и реплики
    // --------------------------------------------------------
    const LEGENDS = {
        mellstroy: {
            id: 'mellstroy',
            name: 'MELLSTROY',
            short: 'MELLSTROY',
            meta: 'стример · 1400 Elo · мемы',
            rating: 1400,
            depth: 3,
            spread: 120,
            style: 'trap',
            monogram: 'M',
            avatar: 'assets/legends/mellstroy.png',
            introQuotes: [
                { text: 'MELLSTROY вышел на доску. Дальше без комментариев.', source: 'реплика' }
            ],
            introSays: [
                'MELLSTROY на связи. Начинаем.'
            ],
            quotes: {
                start: ['Начинаем наше лудо-приключение.'],
                move: ['ам'],
                check: ['Омайгад'],
                mistake: ['Ты блять долбаеб нахуй?'],
                win: ['МЕНТАМ ГОВОРИ, ЧТО Я ТЕБЯ УБИЛ СУКА'],
                lose: ['Ладно все, последний деп.'],
                draw: ['Ничья.']
            }
        },
        'levi-mittens': {
            id: 'levi-mittens',
            name: 'chopped Levi и Mittens',
            short: 'Levi и Mittens',
            meta: 'человек и кот · 2800 Elo',
            rating: 2800,
            depth: 4,
            spread: 30,
            monogram: 'LM',
            avatar: 'assets/legends/levi-mittens.png',
            introQuotes: [
                { text: 'Миттенс видит тактику раньше меня. Я уже привык.', source: 'реплика' },
                { text: 'У нас один план и две пары глаз. Этого достаточно.', source: 'реплика' },
                { text: 'Кот не любит долгих партий. Я тоже.', source: 'реплика' }
            ],
            introSays: [
                'Леви за доской, Миттенс — за плечом. Начинаем.',
                'Если Миттенс зевнёт — считайте, что вам повезло.',
                'Играем в темпе кота: быстро и по делу.'
            ],
            quotes: {
                start: [
                    'Погнали. Кот уже нервничает.',
                    'Миттенс говорит, что вы боитесь. Не бойтесь.',
                    'Две пары глаз, один план. Поехали.'
                ],
                move: [
                    'Миттенс одобряет — значит, ход хороший.',
                    'Я бы сыграл иначе, но кот настоял.',
                    'Смотрите внимательно: кот смотрит.',
                    'Этот ход пахнет рыбой.'
                ],
                check: ['Шах. Миттенс доволен.', 'Шах! Кот даже ухом повёл.'],
                mistake: [
                    'Миттенс заметил. Я тоже.',
                    'Кот бы так не сыграл.',
                    'Спасибо. Миттенс передаёт привет.'
                ],
                win: ['Хорошая партия. Кот пойдёт спать.'],
                lose: ['Миттенс делает вид, что мы не знакомы.'],
                draw: ['Ничья. Кот требует добавки.']
            }
        },
        jeffrey: {
            id: 'jeffrey',
            name: 'JEFFREY EPSTEIN',
            short: 'JEFFREY',
            meta: '1900 Elo · тёмная лошадка',
            rating: 1900,
            depth: 4,
            spread: 90,
            monogram: 'JE',
            avatar: 'assets/legends/epstein.png',
            introQuotes: [
                { text: 'Я не играю в шахматы. Я играю в людей.', source: 'реплика' },
                { text: 'У меня есть остров, самолёт и план на партию. Остров вам не понадобится.', source: 'реплика' },
                { text: 'Все спрашивают, где я был. Лучше спросите, где ваш ферзь.', source: 'реплика' }
            ],
            introSays: [
                'Садитесь. Я уже всё посчитал.',
                'Пешки иногда меняют хозяина. Как и всё остальное.',
                'Тише. Не привлекайте внимания.'
            ],
            quotes: {
                start: [
                    'Начнём. Только без лишних вопросов.',
                    'У меня всё схвачено. Даже ваши пешки.',
                    'Каждые три ваших хода я забираю одну пешку. Просто к сведению.'
                ],
                move: [
                    'Этот ход я планировал заранее.',
                    'Вы даже не заметили, как я забрал пешку.',
                    'Позиция — как мой остров: всё под контролем.',
                    'Спокойно. Я не тороплюсь.'
                ],
                check: [
                    'Шах. Не делайте резких движений.',
                    'Шах. У вас есть время подумать. Немного.'
                ],
                mistake: [
                    'Ошибка. Я это запомню.',
                    'Вы только что отдали мне инициативу.',
                    'Спасибо. Пешка мне пригодится.'
                ],
                win: ['Партия закрыта. Дальше без комментариев.'],
                lose: ['Редкий случай. Наслаждайтесь.'],
                draw: ['Ничья. Иногда лучше уйти вовремя.']
            }
        },
        ringo: {
            id: 'ringo',
            name: 'Ringo Roadagain',
            short: 'Ringo',
            meta: '1450 Elo · дуэлянт · Mandom',
            rating: 1450,
            depth: 3,
            spread: 105,
            style: 'trap',
            monogram: 'RR',
            avatar: 'assets/legends/ringo.png',
            introQuotes: [
                { text: 'Настоящий мужчина должен быть готов к дуэли в любой момент.', source: 'реплика' },
                { text: 'Время — единственное, что нельзя вернуть. Или можно?', source: 'реплика' },
                { text: 'Я не стреляю первым. Я жду, пока ты ошибёшься.', source: 'реплика' }
            ],
            introSays: [
                'Выходи на дуэль. Время покажет, кто из нас мужчина.',
                'Mandom уже заряжен. Ты даже не заметишь, как проиграл.',
                'Не спеши. У нас в запасе ещё немного времени.'
            ],
            quotes: {
                start: [
                    'Дуэль начинается. Не разочаруй меня.',
                    'Настоящий мужчина не боится доски.',
                    'Время на моей стороне.'
                ],
                move: [
                    'Ход — как выстрел.',
                    'Ты не успел.',
                    'Я ждал этого.',
                    'Время покажет, кто прав.'
                ],
                check: [
                    'Шах. Не опускай оружие.',
                    'Шах. Настоящий мужчина не сдаётся.'
                ],
                mistake: [
                    'Ошибка. В дуэли это стоит жизни.',
                    'Я запомню этот промах.',
                    'Ты потерял темп.'
                ],
                win: ['Дуэль окончена. Ты был достойным противником.'],
                lose: ['Настоящий мужчина признаёт поражение. Но время ещё вернётся.'],
                draw: ['Ничья. Дуэль без победителя.']
            }
        },
        sunflower: {
            id: 'sunflower',
            name: 'Sunflower',
            short: 'Sunflower',
            meta: '200 Elo · солнечный гость',
            rating: 200,
            depth: 1,
            spread: 400,
            monogram: 'S',
            avatar: 'assets/legends/sunflower.png',
            introQuotes: [
                { text: 'Солнце — это жизнь. И валюта.', source: 'реплика' },
                { text: 'Я расту, пока вы думаете.', source: 'реплика' },
                { text: 'Каждые 15 секунд у меня появляется шанс.', source: 'реплика' }
            ],
            introSays: [
                'Солнце уже всходит. Начинаем.',
                'Не давайте мне копить солнце.',
                'Тёплый приём? Посмотрим.'
            ],
            quotes: {
                start: [
                    'Солнце всходит. Партия начинается.',
                    'Я буду расти. Медленно и неотвратимо.',
                    'Солнце на моей стороне.'
                ],
                move: [
                    'Ещё немного солнца.',
                    'Тепло.',
                    'Я коплю силы.',
                    'Солнце не помешает.'
                ],
                check: [
                    'Шах. Грейтесь.',
                    'Шах! Солнце всё видит.'
                ],
                mistake: [
                    'Ошибка. Но солнце всё равно взойдёт.',
                    'Тень на вашей игре.',
                    'Спасибо за солнце.'
                ],
                win: ['Урожай собран.'],
                lose: ['Даже солнце заходит.'],
                draw: ['Ничья. Солнце светит обоим.']
            }
        },
        trollface: {
            id: 'trollface',
            name: 'Trollface',
            short: 'Trollface',
            meta: '1500 Elo · тролль · хаос',
            rating: 1500,
            depth: 3,
            spread: 110,
            style: 'trap',
            monogram: 'TF',
            avatar: 'assets/legends/trollface.jpg',
            introQuotes: [
                { text: 'Проблема?', source: 'реплика' },
                { text: 'Я не мешаю тебе играть. Я просто делаю это смешнее.', source: 'реплика' },
                { text: 'Каждые семь ходов я делаю один за тебя. Считай это подарком.', source: 'реплика' }
            ],
            introSays: [
                'Проблема? Тогда начнём.',
                'Я буду рядом. Иногда — прямо за твою сторону.',
                'Не напрягайся. Каждый седьмой ход я придумаю за тебя.'
            ],
            quotes: {
                start: [
                    'Проблема?',
                    'Ты серьёзно думал, что выиграешь?',
                    'Сейчас будет смешно. Мне.'
                ],
                move: [
                    'Троллинг.',
                    'Проблема?',
                    'Я просто смотрю.',
                    'Ты уже проиграл. Мысленно.'
                ],
                check: [
                    'Шах. Проблема?',
                    'Шах. Это было предсказуемо.'
                ],
                mistake: [
                    'Ошибка. Я это коллекционирую.',
                    'Спасибо, посмеялся.',
                    'Так и задумано. Тобой.'
                ],
                win: [
                    'Проблема?',
                    'Я даже не старался.'
                ],
                lose: [
                    'Ладно, это было смешно. Один раз.',
                    'Ты сломал мне гримасу.'
                ],
                draw: ['Ничья. Скучно.']
            }
        },
        'arc-warden': {
            id: 'arc-warden',
            name: 'Arc Warden',
            short: 'Arc Warden',
            meta: '1000 Elo · космос · раздвоение',
            rating: 1000,
            depth: 2,
            spread: 210,
            monogram: 'AW',
            avatar: 'assets/legends/arc-warden.jpg',
            introQuotes: [
                { text: 'Один мир — это слишком мало.', source: 'реплика' },
                { text: 'Я уже играю в двух. Ты — в одной.', source: 'реплика' },
                { text: 'Раздвоение начинается.', source: 'реплика' }
            ],
            introSays: [
                'Один мир — это слишком мало.',
                'Я уже играю в двух. Ты — в одной.',
                'Раздвоение начинается.'
            ],
            quotes: {
                start: [
                    'Один мир. Пока что.',
                    'Ты играешь в одной партии. Я — в двух.',
                    'Холод не мешает расчёту.'
                ],
                move: [
                    'Копия уже сделала свой ход.',
                    'Ты видишь только половину.',
                    'Ещё один разлом.',
                    'Время здесь течёт иначе.'
                ],
                check: [
                    'Шах. В обоих мирах.',
                    'Шах. Ты отстаёшь от копии.'
                ],
                mistake: [
                    'Ошибка. Она повторится в другой партии.',
                    'Ты потерял нить.',
                    'Копия бы так не сыграла.'
                ],
                win: [
                    'Оба мира сошлись. Ты проиграл в одном.',
                    'Раздвоение завершено.'
                ],
                lose: [
                    'Один мир устоял. Этого достаточно.',
                    'Копия подвела.'
                ],
                draw: ['Равновесие. На этот раз.']
            }
        },
        techies: {
            id: 'techies',
            name: 'Techies',
            short: 'Techies',
            meta: '500 Elo · гоблины · мины',
            rating: 500,
            depth: 1,
            spread: 420,
            style: 'trap',
            monogram: 'T',
            avatar: 'assets/legends/techies.jpg',
            introQuotes: [
                { text: 'Три мины. Восемь клеток. Одна ошибка.', source: 'реплика' },
                { text: 'Мы не скажем, где они. Мы даже себе не скажем.', source: 'реплика' },
                { text: 'Бум.', source: 'реплика' }
            ],
            introSays: [
                'Три мины. Восемь клеток. Одна ошибка.',
                'Мы не скажем, где они. Мы даже себе не скажем.',
                'Бум.'
            ],
            quotes: {
                start: [
                    'Мы уже заминировали всё. Почти.',
                    'Бум будет.',
                    'Три мины. Одна из них — под тобой.'
                ],
                move: [
                    'Хи-хи.',
                    'Тут безопасно. Честно.',
                    'Ещё одна мина.',
                    'Не наступай.'
                ],
                check: [
                    'Шах! И это не мина.',
                    'Бум?'
                ],
                mistake: [
                    'Ты наступил. Я предупреждал.',
                    'Ха-ха-ха!',
                    'Это была мина.'
                ],
                win: [
                    'БУМ!',
                    'Все три сработали.'
                ],
                lose: [
                    'Мы забыли, где мины.',
                    'Ничего, сейчас ещё поставим.'
                ],
                draw: ['Никто не взорвался. Скучно.']
            }
        },
        pucci: {
            id: 'pucci',
            name: 'Enrico Pucci',
            short: 'Pucci',
            meta: '1500 Elo · время · C-MOON',
            rating: 1500,
            depth: 3,
            spread: 110,
            style: 'trap',
            monogram: 'EP',
            avatar: 'assets/legends/pucci.jpg',
            introQuotes: [
                { text: 'Гравитация — это лишь привычка.', source: 'реплика' },
                { text: 'Я поверну доску. Потом ускорю время.', source: 'реплика' },
                { text: 'Ты уже опоздал.', source: 'реплика' }
            ],
            introSays: [
                'Гравитация — это лишь привычка.',
                'Я поверну доску. Потом ускорю время.',
                'Ты уже опоздал.'
            ],
            quotes: {
                start: [
                    'Ты уже опоздал.',
                    'Время — это иллюзия. Я её исправлю.',
                    'C-MOON уже вращает доску.'
                ],
                move: [
                    'Гравитация меняется.',
                    'Время ускоряется.',
                    'Ты не успеешь.',
                    'Такова судьба.'
                ],
                check: [
                    'Шах. Время на моей стороне.',
                    'Шах. Ты чувствуешь ускорение?'
                ],
                mistake: [
                    'Ошибка. Судьба уже записана.',
                    'Ты не успел.',
                    'C-MOON наблюдает.'
                ],
                win: [
                    'Made in Heaven. Новая вселенная.',
                    'Ты остался в прошлом.'
                ],
                lose: ['Даже время можно обмануть. Один раз.'],
                draw: ['Время остановилось. Ничья.']
            }
        }
    };

    const NET_ABILITIES = [
        {
            id: 'levi-mittens',
            name: 'Levi и Mittens',
            short: 'Лазер',
            desc: 'За грубую ошибку соперника испепеляет его фигуру.',
            avatar: 'assets/legends/levi-mittens.png'
        },
        {
            id: 'mellstroy',
            name: 'MELLSTROY',
            short: 'Колесо',
            desc: 'Крутит колесо фортуны после грубой ошибки соперника.',
            avatar: 'assets/legends/mellstroy.png'
        },
        {
            id: 'jeffrey',
            name: 'JEFFREY EPSTEIN',
            short: 'Пешка',
            desc: 'Каждые 3 хода соперника забирает его пешку.',
            avatar: 'assets/legends/epstein.png'
        },
        {
            id: 'ringo',
            name: 'Ringo Roadagain',
            short: 'Mandom',
            desc: 'Дважды спасает от мата, отматывая 25 ходов.',
            avatar: 'assets/legends/ringo.png'
        },
        {
            id: 'sunflower',
            name: 'Sunflower',
            short: 'Солнце',
            desc: 'Копит солнце и вручную покупает фигуры.',
            avatar: 'assets/legends/sunflower.png'
        },
        {
            id: 'trollface',
            name: 'Trollface',
            short: 'Тролль',
            desc: 'Каждые 7 ходов делает случайный ход за соперника.',
            avatar: 'assets/legends/trollface.jpg'
        },
        {
            id: 'techies',
            name: 'Techies',
            short: 'Мины',
            desc: 'Ставит 3 скрытые мины: кто встанет — теряет фигуру.',
            avatar: 'assets/legends/techies.jpg'
        },
        {
            id: 'pucci',
            name: 'Enrico Pucci',
            short: 'Время',
            desc: 'C-MOON дважды поворачивает доску, Made in Heaven ускоряет время соперника.',
            avatar: 'assets/legends/pucci.jpg'
        },
        {
            id: 'arc-warden',
            name: 'Arc Warden',
            short: 'Раздвоение',
            desc: 'Вторая доска. Способность готовится к следующему обновлению.',
            avatar: 'assets/legends/arc-warden.jpg',
            soon: true
        }
    ];

    function netAbilityById(id) {
        return NET_ABILITIES.find(a => a.id === id) || null;
    }

    // Аватар-монограмма для особого гостя без портрета
    function monogramAvatar(letters, from, to) {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96">' +
            '<defs><radialGradient id="g" cx="35%" cy="25%">' +
            `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
            '</radialGradient></defs>' +
            '<circle cx="48" cy="48" r="46" fill="url(#g)" stroke="#e8c578" stroke-width="2"/>' +
            `<text x="48" y="49" text-anchor="middle" dominant-baseline="middle" ` +
            'font-family="Segoe UI, Arial" font-size="32" font-weight="bold" ' +
            `fill="#f6ead0">${letters}</text></svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }
    const NET = { LOBBY: 0, CONNECTING: 1, WAITING: 2,
        PLAYING: 3, ERROR: 4, PREGAME: 5 };

    // Темы доски и наборы фигур
    const BOARD_THEMES = [
        { id: 'green',   name: 'Зелёная',     light: '#ebecd0', dark: '#739552' },
        { id: 'brown',   name: 'Коричневая',  light: '#f0d9b5', dark: '#b58863' },
        { id: 'blue',    name: 'Синяя',       light: '#dee3e6', dark: '#8ca2ad' },
        { id: 'gray',    name: 'Серая',       light: '#e8e8e8', dark: '#a0a0a0' },
        { id: 'purple',  name: 'Фиолетовая',  light: '#e8e1f0', dark: '#8877a0' },
        { id: 'wood',    name: 'Дерево',      light: '#d9b382', dark: '#9c6b3f' },
        { id: 'marble',  name: 'Мрамор',      light: '#e8e8e8', dark: '#7a8b99' },
        { id: 'night',   name: 'Ночь',        light: '#4a4a4a', dark: '#2b2b2b' },
        { id: 'coffee',  name: 'Кофе',        light: '#d8c3a5', dark: '#8b6f47' }
    ];

    const PIECE_SETS = [
        { id: 'neo',        name: 'Neo' },
        { id: 'classic',    name: 'Classic' },
        { id: 'wood',       name: 'Wood' },
        { id: 'glass',      name: 'Glass' },
        { id: 'alpha',      name: 'Alpha' },
        { id: 'book',       name: 'Book' },
        { id: 'bubblegum',  name: 'Bubblegum' },
        { id: 'club',       name: 'Club' },
        { id: 'dash',       name: 'Dash' },
        { id: 'game_room',  name: 'Game Room' },
        { id: 'gothic',     name: 'Gothic' },
        { id: 'light',      name: 'Light' },
        { id: 'maya',       name: 'Maya' },
        { id: 'modern',     name: 'Modern' },
        { id: 'nature',     name: 'Nature' },
        { id: 'neo_wood',   name: 'Neo-Wood' },
        { id: 'ocean',      name: 'Ocean' },
        { id: 'space',      name: 'Space' },
        { id: 'tournament', name: 'Tournament' },
        { id: 'vintage',    name: 'Vintage' }
    ];

    function boardThemeId() {
        const id = CFG.settings.boardTheme;
        return BOARD_THEMES.some(t => t.id === id) ? id : 'brown';
    }

    function pieceSetId() {
        const id = CFG.settings.pieceSet;
        return PIECE_SETS.some(s => s.id === id) ? id : 'neo';
    }

    const S = {
        mode: MODE.AI,
        home: true,
        aiSetup: false,
        legend: '',
        legendsGame: false,
        legendSayText: '',
        seenIntro: {},
        cutsceneAfter: null,
        cutsceneToken: 0,
        game: new E.Game(),
        startPos: null,
        san: [],
        grades: [],
        legal: [],
        selected: -1,
        flip: false,
        humanColor: E.WHITE,
        rating: 1200,
        thinking: false,
        over: false,
        result: 0,
        overText: '',
        reviewPly: -1,
        reviewReady: false,
        reviewLoading: false,
        reviewEvals: [],
        reviewBest: [],
        reviewSummary: null,
        reviewToken: 0,
        reviewData: null,
        silentReviewTimer: null,
        leviCheck: null,
        leviRemovals: [],
        jeffSteals: [],
        premove: null,
        annotations: [],
        rDrag: null,
        wheelOpen: false,
        wheelToken: 0,
        wheelClockWasRun: false,
        mandomOpen: false,
        mandomToken: 0,
        mandomClockWasRun: false,
        mandomSaves: 2,
        clockHistory: [],
        sunBank: 0,
        sunSeen: 0,
        sunStartTotal: 0,
        sunPlacements: [],
        mellBoost: false,
        mellQuoteLock: 0,
        trollPending: false,
        trollLastPly: 0,
        trollToken: 0,
        trollNetLastPly: 0,
        duelActive: false,
        duelUsed: false,
        duelResult: null,
        duelMainResult: null,
        duelMainText: '',
        duelFinal: false,
        duelToken: 0,
        techMines: [],
        techMinesDone: false,
        netMines: [],
        minePlacing: false,
        netMinePending: -1,
        moonAngle: 0,
        moonUses: 0,
        mihUses: 0,
        mihOwner: 0,
        mineReveal: null,
        mineToken: 0,
        mineClockWasRun: false,
        skipTurns: 0,
        drag: null,
        dragSuppressUntil: 0,
        evalWhiteCp: 0,
        evalMate: null,
        evalToken: 0,
        accountRecorded: false,
        lastMove: null,
        checkSq: -1,
        mateSq: -1,
        gradeSq: -1,
        lastGrade: E.G_NONE,
        gradePending: false,
        hintFrom: -1,
        hintTo: -1,
        hintUsed: false,
        undoUsed: false,
        promoMoves: null,
        notice: '',
        noticeUntil: 0,
        startFen: '',
        // часы
        clockMsW: 600000,
        clockMsB: 600000,
        clockStamp: 0,
        clockRun: false,
        // сеть
        online: false,
        onlineGame: false,
        host: false,
        onlineColor: E.WHITE,
        opponentName: '',
        opponentAvatar: '',
        session: '',
        topic: '',
        room: '',
        netId: '',
        netState: NET.LOBBY,
        netMode: 'classic',
        netStatus: '',
        netPregame: false,
        rps: null,
        netAbilityMe: '',
        netAbilityOpp: '',
        netBanMe: '',
        netBanOpp: '',
        netPregamePending: null,
        netLastPregame: 0,
        netLastRps: 0,
        netLastBan: 0,
        netLastPick: 0,
        netLastColor: 0,
        colorScheduled: null,
        pendingSun: null,
        netSunBuy: 0,
        timeMinutes: CFG.defaultMinutes,
        chatTab: false,
        chatLog: [],
        chatUnread: false,
        drawOut: false,
        drawIn: false,
        rematchOut: false,
        rematchIn: false,
        netLastRecv: 0,
        netLastPing: 0,
        netLastCreate: 0,
        netLastJoin: 0,
        netWaitStart: 0,
        netGuestSeen: false,
        netStartAt: 0,
        netLastStart: 0,
        netGrades: {},
        netMovePending: null,
        applyingRemote: false,
        mqtt: null,
        netTimer: null,
        animating: false
    };

    // --------------------------------------------------------
    //  Проверка допустимости действий
    // --------------------------------------------------------
    function isNetGame() { return S.mode === MODE.NET && S.onlineGame; }
    function isLegends() { return S.mode === MODE.LEGENDS; }
    function vsComputer() {
        return S.mode === MODE.AI || S.mode === MODE.LEGENDS;
    }
    function canHumanMove() {
        if (S.over || S.thinking || S.animating || S.reviewPly >= 0 ||
            S.mineReveal) return false;
        if (S.aiSetup) return false;
        if (vsComputer() && S.game.pos.side !== S.humanColor) return false;
        if (isNetGame() && S.game.pos.side !== S.onlineColor) return false;
        if (S.mode === MODE.NET && !S.onlineGame) return false;
        if (isLegends() && !S.legendsGame) return false;
        return true;
    }
    function myColor() {
        return isNetGame() ? S.onlineColor : S.humanColor;
    }
    function canPremove() {
        if (!PREMOVES_ENABLED) return false;
        if (S.over || S.animating || S.reviewPly >= 0 || S.aiSetup ||
            S.mineReveal) return false;
        if (!vsComputer() && !isNetGame()) return false;
        if (S.mode === MODE.NET && !S.onlineGame) return false;
        if (isLegends() && !S.legendsGame) return false;
        if (canHumanMove()) return false;
        return S.game.pos.side !== myColor();
    }
    function humanLegalMoves() {
        try {
            const pos = E.clonePosition(S.game.pos);
            pos.side = myColor();
            pos.ep = -1;
            return E.legalMoves(pos);
        } catch (e) {
            return [];
        }
    }
    function sideName(side) { return side === E.WHITE ? 'Белые' : 'Чёрные'; }
    function imgFor(p) {
        if (!p) return '';
        return 'assets/pieces/' + pieceSetId() + '/' +
               (p > 0 ? 'w' : 'b') + ' pnbrqk'[Math.abs(p)] + '.png';
    }
    function gradeImg(g) {
        if (g < 0 || g >= E.GRADE_INFO.length) return '';
        return 'assets/grades/' + E.GRADE_INFO[g].id + '.png';
    }

    // --------------------------------------------------------
    //  Настройки, тема
    // --------------------------------------------------------
    function applySettings() {
        SND.setEnabled(CFG.settings.sound);
        $$('.tgl[data-toggle]').forEach(t => {
            t.classList.toggle('on', !!CFG.settings[t.dataset.toggle]);
        });
        document.body.classList.toggle('center-board', !!CFG.settings.centerBoard);
        document.body.classList.toggle('no-coords', !CFG.settings.coords);
        document.body.dataset.board = boardThemeId();
        const mini = $('#csMini');
        if (mini) {
            mini.dataset.built = '';
            mini.innerHTML = '';
        }
        $('#coordTop').style.display = CFG.settings.coords ? '' : 'none';
        $('#coordBottom').style.display = CFG.settings.coords ? '' : 'none';
        $('#coordLeft').style.display = CFG.settings.coords ? '' : 'none';
        $('#coordRight').style.display = CFG.settings.coords ? '' : 'none';
        render();
    }

    function toggleSetting(key) {
        CFG.settings[key] = !CFG.settings[key];
        CFG.save();
        applySettings();
        if (key === 'sound' && CFG.settings.sound) SND.play('move-self');
    }

    // --------------------------------------------------------
    //  Выбор темы доски и набора фигур
    // --------------------------------------------------------
    function renderThemePicker() {
        const bg = $('#boardThemeGrid');
        if (bg) {
            bg.innerHTML = BOARD_THEMES.map(t =>
                `<button class="board-theme-btn" data-board="${t.id}" title="${t.name}">` +
                `<span class="mini-board">` +
                `<i style="background:${t.light}"></i><i style="background:${t.dark}"></i>` +
                `<i style="background:${t.dark}"></i><i style="background:${t.light}"></i>` +
                `</span><span>${t.name}</span></button>`
            ).join('');
        }
        const pg = $('#pieceThemeGrid');
        if (pg) {
            pg.innerHTML = PIECE_SETS.map(s =>
                `<button class="piece-set-btn" data-piece="${s.id}" title="${s.name}">` +
                `<span class="ps-preview">` +
                `<img src="assets/pieces/${s.id}/wn.png" alt="">` +
                `<img src="assets/pieces/${s.id}/bn.png" alt="">` +
                `</span><span class="ps-name">${s.name}</span></button>`
            ).join('');
        }
        syncThemePicker();
    }

    function syncThemePicker() {
        const b = boardThemeId();
        const p = pieceSetId();
        $$('#boardThemeGrid .board-theme-btn').forEach(btn =>
            btn.classList.toggle('active', btn.dataset.board === b));
        $$('#pieceThemeGrid .piece-set-btn').forEach(btn =>
            btn.classList.toggle('active', btn.dataset.piece === p));
    }

    function selectBoardTheme(id) {
        if (!BOARD_THEMES.some(t => t.id === id)) return;
        CFG.settings.boardTheme = id;
        CFG.save();
        document.body.dataset.board = id;
        syncThemePicker();
    }

    function selectPieceSet(id) {
        if (!PIECE_SETS.some(s => s.id === id)) return;
        CFG.settings.pieceSet = id;
        CFG.save();
        applySettings();
        syncThemePicker();
    }

    // --------------------------------------------------------
    //  Доска
    // --------------------------------------------------------
    function displayOf(sq) {
        const f = E.fileOf(sq), r = E.rankOf(sq);
        return S.flip ? { col: 7 - f, row: r } : { col: f, row: 7 - r };
    }
    function squareAt(col, row) {
        const f = S.flip ? 7 - col : col;
        const r = S.flip ? row : 7 - row;
        return E.sqOf(f, r);
    }

    function buildBoard() {
        const squares = $('#squares');
        squares.innerHTML = '';
        for (let row = 0; row < 8; ++row) {
            for (let col = 0; col < 8; ++col) {
                const sq = squareAt(col, row);
                const d = document.createElement('div');
                d.className = 'sq ' +
                    (((E.fileOf(sq) + E.rankOf(sq)) & 1) ? 'light' : 'dark');
                squares.appendChild(d);
            }
        }
        buildCoords();
    }

    function buildCoords() {
        const files = S.flip ? 'hgfedcba' : 'abcdefgh';
        const ranks = S.flip ? '12345678' : '87654321';
        $('#coordTop').innerHTML = files.split('').map(c => `<span>${c}</span>`).join('');
        $('#coordBottom').innerHTML = files.split('').map(c => `<span>${c}</span>`).join('');
        $('#coordLeft').innerHTML = ranks.split('').map(c => `<span>${c}</span>`).join('');
        $('#coordRight').innerHTML = ranks.split('').map(c => `<span>${c}</span>`).join('');
    }

    function renderPieces(hideSq) {
        const layer = $('#pieces');
        let html = '';
        const pos = viewPosition().pos;
        const hidden = Array.isArray(hideSq) ? hideSq
            : (hideSq == null ? [] : [hideSq]);
        for (let sq = 0; sq < 64; ++sq) {
            const p = pos.board[sq];
            if (!p) continue;
            if (hidden.includes(sq)) continue;
            const d = viewDisplay(sq);
            const prop = S.mode === MODE.LEGENDS && S.legend === 'jeffrey' &&
                S.legendsGame && E.ptype(p) === E.PAWN &&
                E.colorOf(p) === S.humanColor;
            html += `<div class="piece${CFG.settings.anim ? '' : ' no-anim'}` +
                    `${prop ? ' prop-pawn' : ''}"` +
                    ` style="--col:${d.col};--row:${d.row};` +
                    `background-image:url('${imgFor(p)}')" data-sq="${sq}"></div>`;
        }
        layer.innerHTML = html;
    }

    // Отображение для просмотра партии: позиция может быть исторической
    let viewCache = null;
    function viewPosition() {
        if (S.reviewPly < 0) return { pos: S.game.pos, ply: S.game.moves.length };
        if (viewCache && viewCache.ply === S.reviewPly) return viewCache;
        const pos = E.clonePosition(S.game.startPos);
        for (let i = 0; i < S.reviewPly; ++i) E.makeMove(pos, S.game.moves[i]);
        viewCache = { pos, ply: S.reviewPly };
        return viewCache;
    }
    function viewDisplay(sq) {
        const f = E.fileOf(sq), r = E.rankOf(sq);
        return S.flip ? { col: 7 - f, row: r } : { col: f, row: 7 - r };
    }

    // --------------------------------------------------------
    //  Материал и оценка позиции
    // --------------------------------------------------------
    const MATERIAL_VALUE = {
        [E.PAWN]: 1, [E.KNIGHT]: 3, [E.BISHOP]: 3,
        [E.ROOK]: 5, [E.QUEEN]: 9
    };

    function materialOf(pos) {
        let white = 0, black = 0;
        for (let sq = 0; sq < 64; ++sq) {
            const p = pos.board[sq];
            if (!p) continue;
            const v = MATERIAL_VALUE[E.ptype(p)] || 0;
            if (E.colorOf(p) === E.WHITE) white += v;
            else black += v;
        }
        return { white, black, diff: white - black };
    }

    function diffText(d) {
        return d > 0 ? '+' + d : d < 0 ? String(d) : '0';
    }

    const PIECE_ORDER = [E.QUEEN, E.ROOK, E.BISHOP, E.KNIGHT, E.PAWN];

    function pieceCounts(pos) {
        const out = { [E.WHITE]: {}, [E.BLACK]: {} };
        for (let sq = 0; sq < 64; ++sq) {
            const p = pos.board[sq];
            if (!p) continue;
            const c = E.colorOf(p);
            const t = E.ptype(p);
            out[c][t] = (out[c][t] || 0) + 1;
        }
        return out;
    }

    function missingPieces(pos, side) {
        const start = pieceCounts(S.startPos || S.game.startPos);
        const now = pieceCounts(pos);
        const out = [];
        for (const t of PIECE_ORDER) {
            let n = (start[side][t] || 0) - (now[side][t] || 0);
            while (n-- > 0) out.push(side * t);
        }
        return out;
    }

    function renderMaterial() {
        const pos = viewPosition().pos;
        const m = materialOf(pos);
        const diff = m.white - m.black;

        const wr = $('#matWhiteRail');
        const br = $('#matBlackRail');
        if (wr) wr.textContent = m.white;
        if (br) br.textContent = m.black;

        const aw = $('#matAdvWhite');
        const ab = $('#matAdvBlack');
        if (aw) aw.textContent = diff > 0 ? diffText(diff) : '';
        if (ab) ab.textContent = diff < 0 ? diffText(-diff) : '';

        const capW = $('#capRailWhite');
        const capB = $('#capRailBlack');
        if (capW) capW.innerHTML = missingPieces(pos, E.BLACK)
            .map(p => `<img src="${imgFor(p)}" alt="">`).join('');
        if (capB) capB.innerHTML = missingPieces(pos, E.WHITE)
            .map(p => `<img src="${imgFor(p)}" alt="">`).join('');

        const top = $('#materialRailTop');
        if (top) top.title = 'Чёрные: ' + m.black +
            ', белые: ' + m.white + ', перевес ' + diffText(diff);
        const bottom = $('#materialRailBottom');
        if (bottom) bottom.title = 'Белые: ' + m.white +
            ', чёрные: ' + m.black + ', перевес ' + diffText(diff);
    }

    function formatEval(cp, mate) {
        if (mate != null) {
            return (mate > 0 ? '#' : '−#') + Math.abs(mate);
        }
        if (!Number.isFinite(cp)) cp = 0;
        const v = cp / 100;
        return (v > 0 ? '+' : '') + v.toFixed(1);
    }

    function setEvalBar(cp, mate) {
        S.evalWhiteCp = Number.isFinite(cp) ? cp : 0;
        S.evalMate = mate;
        let p;
        if (mate != null) p = mate > 0 ? 0.98 : 0.02;
        else p = 1 / (1 + Math.pow(10, -S.evalWhiteCp / 400));
        const pct = Math.max(3, Math.min(97, p * 100));
        const fill = $('#evalFill');
        if (fill) fill.style.height = pct + '%';
        const bar = $('#evalBar');
        if (bar) {
            bar.classList.toggle('flip', !!S.flip);
            bar.title = 'Оценка позиции: ' + formatEval(S.evalWhiteCp, mate);
        }
        const positive = mate != null ? mate > 0 : S.evalWhiteCp > 0;
        const negative = mate != null ? mate < 0 : S.evalWhiteCp < 0;
        const el = $('#matEval');
        if (el) {
            el.textContent = formatEval(S.evalWhiteCp, mate);
            el.classList.toggle('plus', positive);
            el.classList.toggle('minus', negative);
        }
        const barValue = $('#evalValue');
        if (barValue) {
            barValue.textContent = formatEval(S.evalWhiteCp, mate);
            barValue.classList.toggle('plus', positive);
            barValue.classList.toggle('minus', negative);
        }
    }

    async function updateEvalBar() {
        const token = (S.evalToken || 0) + 1;
        S.evalToken = token;
        const pos = viewPosition().pos;

        if (S.reviewReady && S.reviewEvals.length) {
            const ply = S.reviewPly >= 0
                ? Math.min(S.reviewPly, S.reviewEvals.length - 1)
                : S.reviewEvals.length - 1;
            setEvalBar(S.reviewEvals[ply] || 0, null);
            return;
        }

        const sign = pos.side === E.WHITE ? 1 : -1;
        let quick = 0;
        try {
            const r = E.evalPosition(E.clonePosition(pos), 2);
            quick = r.score * sign;
        } catch (e) { /* ignore */ }
        setEvalBar(quick, null);

        if (!window.RZStockfish || !RZStockfish.supported) return;
        try {
            const r = await RZStockfish.analyze(E.toFEN(pos), { depth: 10 });
            if (token !== S.evalToken) return;
            const cp = sfScoreToCp(r) * sign;
            const mate = r.mate != null ? r.mate * sign : null;
            setEvalBar(cp, mate);
        } catch (e) { /* остаётся быстрая оценка */ }
    }

    // --------------------------------------------------------
    //  Перетаскивание фигур
    // --------------------------------------------------------
    function onPiecePointerDown(ev) {
        if (S.moonAngle) return;
        if (S.drag) return;
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        if (S.reviewPly >= 0 || !$('#promo').hidden) return;
        const canMove = canHumanMove();
        const premoveMode = !canMove && canPremove();
        if (!canMove && !premoveMode) return;
        const pieceEl = ev.target.closest('#pieces .piece');
        if (!pieceEl) return;
        const sq = parseInt(pieceEl.dataset.sq, 10);
        const piece = S.game.pos.board[sq];
        const mine = premoveMode ? myColor() : S.game.pos.side;
        if (!piece || E.colorOf(piece) !== mine) return;
        if (premoveMode) S.legal = humanLegalMoves();
        const rect = $('#board').getBoundingClientRect();
        S.drag = {
            sq,
            pieceEl,
            pointerId: ev.pointerId,
            startX: ev.clientX,
            startY: ev.clientY,
            rect,
            moved: false,
            ghost: null,
            premove: premoveMode
        };
        try { pieceEl.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
        window.addEventListener('pointermove', onPiecePointerMove);
        window.addEventListener('pointerup', onPiecePointerUp);
        window.addEventListener('pointercancel', onPiecePointerCancel);
    }

    function onPiecePointerMove(ev) {
        const d = S.drag;
        if (!d) return;
        if (!d.moved) {
            const dx = ev.clientX - d.startX;
            const dy = ev.clientY - d.startY;
            if (Math.hypot(dx, dy) < 5) return;
            d.moved = true;
            if (S.selected !== d.sq) {
                S.selected = d.sq;
                renderMarks();
            }
            const size = d.rect.width / 8;
            const ghost = document.createElement('div');
            ghost.className = 'drag-piece';
            ghost.style.width = size + 'px';
            ghost.style.height = size + 'px';
            ghost.style.backgroundImage = d.pieceEl.style.backgroundImage;
            document.body.appendChild(ghost);
            d.ghost = ghost;
            d.pieceEl.style.opacity = '.16';
            document.body.classList.add('dragging');
        }
        ev.preventDefault();
        if (d.ghost) {
            d.ghost.style.left = ev.clientX + 'px';
            d.ghost.style.top = ev.clientY + 'px';
        }
    }

    function finishDrag() {
        window.removeEventListener('pointermove', onPiecePointerMove);
        window.removeEventListener('pointerup', onPiecePointerUp);
        window.removeEventListener('pointercancel', onPiecePointerCancel);
        const d = S.drag;
        S.drag = null;
        document.body.classList.remove('dragging');
        if (!d) return null;
        if (d.ghost) d.ghost.remove();
        if (d.pieceEl) {
            d.pieceEl.style.opacity = '';
            try { d.pieceEl.releasePointerCapture(d.pointerId); } catch (e) { /* ignore */ }
        }
        return d;
    }

    function onPiecePointerUp(ev) {
        const d = S.drag;
        if (!d) return;
        const moved = d.moved;
        const target = moved ? boardSquareFromEvent(ev) : -1;
        finishDrag();
        if (!moved) return;
        S.dragSuppressUntil = performance.now() + 450;
        const legal = d.premove ? humanLegalMoves() : S.legal;
        const candidates = legal.filter(m =>
            m.from === d.sq && m.to === target);
        if (candidates.length) {
            if (d.premove) {
                setPremove(candidates[0]);
            } else if (candidates.length > 1 && candidates[0].promo) {
                showPromotion(candidates);
            } else {
                applyMove(candidates[0]);
            }
        } else {
            S.selected = -1;
            renderMarks();
        }
    }

    function setPremove(m) {
        if (!PREMOVES_ENABLED) return;
        if (!m) return;
        S.premove = { from: m.from, to: m.to };
        S.selected = -1;
        S.legal = [];
        renderMarks();
    }

    function clearPremove() {
        if (!S.premove) return;
        S.premove = null;
        renderMarks();
    }

    function tryExecutePremove() {
        if (!PREMOVES_ENABLED) return;
        const pre = S.premove;
        if (!pre) return;
        if (S.over || S.animating || S.reviewPly >= 0) return;
        if (S.wheelOpen || S.mandomOpen || S.netSunBuy) {
            setTimeout(tryExecutePremove, 250);
            return;
        }
        if (S.game.pos.side !== myColor()) return;
        S.premove = null;
        const moves = E.legalMoves(S.game.pos).filter(m =>
            m.from === pre.from && m.to === pre.to);
        if (!moves.length) { renderMarks(); return; }
        const m = moves.find(x => x.promo === E.QUEEN) || moves[0];
        applyMove(m);
    }

    function onPiecePointerCancel() {
        finishDrag();
    }

    function renderMarks() {
        const marks = $('#marks');
        let html = '';
        const mark = (sq, cls, inner) => {
            if (sq < 0) return;
            const d = viewDisplay(sq);
            html += `<div class="mark ${cls}" style="left:${d.col * 12.5}%;` +
                    `top:${d.row * 12.5}%">${inner || ''}</div>`;
        };

        if (S.lastMove) {
            mark(S.lastMove.from, 'last');
            mark(S.lastMove.to, 'last');
        }
        if (S.selected >= 0) {
            mark(S.selected, 'sel');
            const pos = viewPosition().pos;
            for (const m of S.legal) {
                if (m.from !== S.selected) continue;
                const target = pos.board[m.to] || (m.flags & E.F_EP);
                mark(m.to, 'target', target
                    ? '<span class="ring"></span>'
                    : '<span class="dot"></span>');
            }
        }
        if (S.hintFrom >= 0) {
            mark(S.hintFrom, 'hint-from');
            mark(S.hintTo, 'hint-to');
        }
        if (S.premove) {
            mark(S.premove.from, 'premove-from');
            const pc = S.game.pos.board[S.premove.from];
            mark(S.premove.to, 'premove-to', pc
                ? `<span class="pre-piece" style="background-image:url('${imgFor(pc)}')"></span>`
                : '');
        }
        if (S.checkSq >= 0 && S.reviewPly < 0) mark(S.checkSq, 'check-ring');
        if (S.mateSq >= 0 && S.reviewPly < 0) mark(S.mateSq, 'mate-flash');

        if (S.gradeSq >= 0 && S.reviewPly < 0 && CFG.settings.grades &&
            S.lastGrade >= 0) {
            const d = viewDisplay(S.gradeSq);
            html += `<div class="mark" style="left:${d.col * 12.5}%;top:${d.row * 12.5}%">` +
                    `<span class="grade" style="background-image:url('${gradeImg(S.lastGrade)}')"></span></div>`;
        }
        if (isNetGame() && S.netAbilityMe === 'techies' && !S.over) {
            for (const sq of S.netMines) mark(sq, 'mine');
        }
        if (S.mineReveal && S.mineReveal.sq >= 0 && S.reviewPly < 0) {
            mark(S.mineReveal.sq, S.mineReveal.boom ? 'mine-blast' : 'mine-reveal');
        }
        marks.innerHTML = html;
        renderAnnotations();
    }

    // --------------------------------------------------------
    //  Стрелки и круги (ПКМ), как на lichess
    // --------------------------------------------------------
    function displayPoint(sq) {
        const f = E.fileOf(sq), r = E.rankOf(sq);
        const df = S.flip ? 7 - f : f;
        const dr = S.flip ? r : 7 - r;
        return { x: df + 0.5, y: dr + 0.5 };
    }

    function annotationColor(ev) {
        if (ev.shiftKey) return '#ff4b4b';
        if (ev.altKey) return '#ff9f1c';
        if (ev.ctrlKey || ev.metaKey) return '#3d8bff';
        return '#4fc96a';
    }

    function renderAnnotations() {
        const svg = $('#annotations');
        if (!svg) return;
        const shapes = (S.annotations || []).slice();
        if (S.rDrag && S.rDrag.to !== S.rDrag.from) {
            shapes.push({
                kind: 'arrow', from: S.rDrag.from,
                to: S.rDrag.to, color: S.rDrag.color
            });
        }
        let html = '';
        for (const a of shapes) {
            const p1 = displayPoint(a.from);
            const p2 = displayPoint(a.to);
            if (a.kind === 'circle') {
                html += `<circle cx="${p1.x}" cy="${p1.y}" r="0.42" ` +
                        `fill="none" stroke="${a.color}" stroke-width="0.07" opacity="0.9"/>`;
                continue;
            }
            const dx = p2.x - p1.x, dy = p2.y - p1.y;
            const len = Math.hypot(dx, dy);
            if (len < 0.2) continue;
            const ux = dx / len, uy = dy / len;
            const endX = p2.x - ux * 0.28, endY = p2.y - uy * 0.28;
            const baseX = p2.x - ux * 0.42, baseY = p2.y - uy * 0.42;
            const px = -uy * 0.14, py = ux * 0.14;
            html += `<line x1="${p1.x}" y1="${p1.y}" x2="${endX}" y2="${endY}" ` +
                    `stroke="${a.color}" stroke-width="0.11" stroke-linecap="round" opacity="0.9"/>`;
            html += `<polygon points="${p2.x},${p2.y} ${baseX + px},${baseY + py} ` +
                    `${baseX - px},${baseY - py}" fill="${a.color}" opacity="0.9"/>`;
        }
        svg.innerHTML = html;
    }

    function addAnnotationArrow(from, to, color) {
        if (from === to) return;
        const i = S.annotations.findIndex(a =>
            a.kind === 'arrow' && a.from === from && a.to === to);
        if (i >= 0) S.annotations.splice(i, 1);
        else S.annotations.push({ kind: 'arrow', from, to, color });
    }

    function toggleAnnotationCircle(sq, color) {
        const i = S.annotations.findIndex(a =>
            a.kind === 'circle' && a.from === sq);
        if (i >= 0) S.annotations.splice(i, 1);
        else S.annotations.push({ kind: 'circle', from: sq, to: sq, color });
    }

    function startAnnotation(ev) {
        if (S.reviewPly >= 0 || !$('#home').hidden) return;
        const sq = boardSquareFromEvent(ev);
        if (sq < 0) return;
        ev.preventDefault();
        S.rDrag = {
            from: sq, to: sq, color: annotationColor(ev),
            pointerId: ev.pointerId
        };
        try { $('#board').setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
        window.addEventListener('pointermove', onAnnotationMove);
        window.addEventListener('pointerup', onAnnotationUp);
        renderAnnotations();
    }

    function onAnnotationMove(ev) {
        const d = S.rDrag;
        if (!d) return;
        const sq = boardSquareFromEvent(ev);
        if (sq >= 0 && sq !== d.to) {
            d.to = sq;
            renderAnnotations();
        }
    }

    function onAnnotationUp(ev) {
        const d = S.rDrag;
        S.rDrag = null;
        window.removeEventListener('pointermove', onAnnotationMove);
        window.removeEventListener('pointerup', onAnnotationUp);
        if (!d) return;
        const end = boardSquareFromEvent(ev);
        if (end >= 0 && end !== d.from) addAnnotationArrow(d.from, end, d.color);
        else toggleAnnotationCircle(d.from, d.color);
        renderAnnotations();
    }

    // --------------------------------------------------------
    //  Клоны/часы/статус
    // --------------------------------------------------------
    function resetClocks(minutes) {
        const ms = (minutes || 10) * 60000;
        S.clockMsW = S.clockMsB = ms;
        S.clockStamp = performance.now();
        S.clockRun = S.mode !== MODE.AI;
        updateClocks();
    }

    function tickClock() {
        if (!S.clockRun || S.over) { S.clockStamp = performance.now(); return; }
        const now = performance.now();
        let dt = now - S.clockStamp;
        S.clockStamp = now;
        if (dt <= 0) return;
        if (dt > 2000) dt = 2000;
        let dtUse = dt;
        if (S.mihUses && S.mihOwner &&
            S.game.pos.side === -S.mihOwner) {
            dtUse *= Math.pow(2, S.mihUses);
        }
        if (S.game.pos.side === E.WHITE) S.clockMsW -= dtUse;
        else S.clockMsB -= dtUse;

        if (S.clockMsW <= 0) { S.clockMsW = 0; onTimeout(E.BLACK); }
        else if (S.clockMsB <= 0) { S.clockMsB = 0; onTimeout(E.WHITE); }
        else updateClocks();
        if (!S.over) updateSun();
        if (isNetGame() && S.netAbilityMe === 'sunflower') {
            showNetAbilities();
            renderNetSunPanel();
        }
    }

    function onTimeout(winner) {
        if (S.over) return;
        const text = winner === E.WHITE
            ? 'Время вышло — победили белые'
            : 'Время вышло — победили чёрные';
        if (isNetGame()) {
            if (S.onlineColor !== winner) netSend('TIMEOUT');
            endOnlineGame(winner, text);
        } else {
            endGame(winner, text);
        }
    }

    function fmtClock(ms) {
        if (ms < 0) ms = 0;
        const total = Math.ceil(ms / 1000);
        const m = Math.floor(total / 60);
        const s = total % 60;
        return m + ':' + (s < 10 ? '0' : '') + s;
    }

    function updateClocks() {
        const top = S.flip ? E.WHITE : E.BLACK;
        const bottom = -top;
        const set = (id, ms, side) => {
            const el = $(id);
            el.textContent = fmtClock(ms);
            el.classList.toggle('low', ms < 60000 && !S.over);
            const chip = $('#turn' + (id === '#clock0' ? '0' : '1'));
            const show = !S.over && S.game.pos.side === side && !S.reviewPly;
            chip.hidden = !show;
            if (show) chip.textContent = 'Ход ' + (side === E.WHITE ? 'белых' : 'чёрных');
            $(id === '#clock0' ? '#card0' : '#card1').classList.toggle('active', show);
        };
        set('#clock0', top === E.WHITE ? S.clockMsW : S.clockMsB, top);
        set('#clock1', bottom === E.WHITE ? S.clockMsW : S.clockMsB, bottom);
    }

    function statusText() {
        if (S.mode === MODE.AI && S.aiSetup) return 'Выберите сложность';
        if (S.mode === MODE.NET && S.netState === NET.PREGAME)
            return 'Выбор способностей';
        if (S.mode === MODE.NET && !S.onlineGame) {
            return S.netState === NET.WAITING ? (S.netStatus || 'Ожидание соперника…')
                                              : 'Сетевое лобби';
        }
        if (isLegends() && !S.legendsGame)
            return "SPECIAL GUEST'S — выберите соперника";
        if (S.reviewPly >= 0) {
            if (S.reviewPly === 0) return 'Начальное положение';
            return 'Просмотр: ' + S.san[S.reviewPly - 1];
        }
        if (S.over && S.overText) return S.overText;
        switch (E.gameStatus(S.game)) {
            case E.Status.CHECKMATE:
                return 'Мат! Победили ' +
                    (S.game.pos.side === E.WHITE ? 'чёрные' : 'белые');
            case E.Status.STALEMATE: return 'Пат — ничья';
            case E.Status.DRAW50: return 'Ничья: правило 50 ходов';
            case E.Status.DRAW_REPETITION: return 'Ничья: повторение позиции';
            case E.Status.DRAW_MATERIAL: return 'Ничья: недостаточно материала';
            default: break;
        }
        let s = 'Ход ' + (S.game.pos.side === E.WHITE ? 'белых' : 'чёрных');
        if (E.inCheck(S.game.pos, S.game.pos.side)) s += ' — шах!';
        return s;
    }

    function renderStatus() {
        $('#statusText').textContent = S.thinking ? 'Компьютер думает…'
                                                  : statusText();
        const dot = $('#statusDot');
        dot.classList.toggle('red', S.over);
        dot.classList.toggle('gray', (S.mode === MODE.NET && !S.onlineGame) ||
                                      (isLegends() && !S.legendsGame));
    }

    // --------------------------------------------------------
    //  Карточки игроков
    // --------------------------------------------------------
    function legendAvatarSrc(id) {
        const L = LEGENDS[id];
        if (!L) return '';
        if (L.avatar) return L.avatar;
        return monogramAvatar(L.monogram || '?', '#8e3434', '#341919');
    }

    // Если файл портрета ещё не добавлен, показываем монограмму.
    function setLegendAvatar(img, id) {
        if (!img) return;
        const L = LEGENDS[id] || {};
        img.onerror = () => {
            img.onerror = null;
            img.src = monogramAvatar(L.monogram || '?', '#8e3434', '#341919');
        };
        img.src = legendAvatarSrc(id);
        img.alt = L.name || '';
    }

    // Сложность компьютера: 100–3000 -> глубина + допуск случайности.
    // Чем ниже число, тем шире выбор «не самых лучших» ходов.
    function aiConfig(rating) {
        const r = Math.max(100, Math.min(3000, rating));
        if (r < 250) return { depth: 1, spread: 1100 };
        if (r < 450) return { depth: 1, spread: 600 };
        if (r < 650) return { depth: 2, spread: 420 };
        if (r < 850) return { depth: 2, spread: 250 };
        if (r < 1050) return { depth: 3, spread: 160 };
        if (r < 1250) return { depth: 3, spread: 95 };
        if (r < 1450) return { depth: 3, spread: 50 };
        if (r < 1650) return { depth: 4, spread: 35 };
        if (r < 1850) return { depth: 4, spread: 18 };
        if (r < 2050) return { depth: 4, spread: 7 };
        if (r < 2300) return { depth: 4, spread: 0 };
        return { depth: 5, spread: 0 };
    }

    function renderDifficulty() {
        const r = Math.max(100, Math.min(3000, S.rating));
        const range = $('#diffRange');
        const value = $('#diffValue');
        if (range) range.value = r;
        if (value) value.textContent = r;
        const ar = $('#aiDiffRange');
        const av = $('#aiDiffValue');
        if (ar) ar.value = r;
        if (av) av.textContent = r;
    }

    // Каждый раз новая цитата на карточках в лобби
    function renderLegendQuotes() {
        for (const id of Object.keys(LEGENDS)) {
            const L = LEGENDS[id];
            const el = document.querySelector(
                '.legend-card[data-legend="' + id + '"] .legend-quote');
            if (!el || !L.introQuotes || !L.introQuotes.length) continue;
            const q = L.introQuotes[Math.floor(Math.random() * L.introQuotes.length)];
            el.textContent = '«' + q.text + '»';
        }
    }

    function renderCards() {
        const top = S.flip ? E.WHITE : E.BLACK;
        const bottom = -top;
        const hideClocks = S.mode === MODE.AI;
        const clock0 = $('#clock0');
        const clock1 = $('#clock1');
        if (clock0) clock0.hidden = hideClocks;
        if (clock1) clock1.hidden = hideClocks;
        const elo = $('#eloChip');
        const sideChip = $('#sideChip');
        const gm = $('#gmChip');
        elo.hidden = true;
        sideChip.hidden = true;
        gm.hidden = true;
        const sunCard = $('#sunCardChip');
        if (sunCard) sunCard.hidden = true;
        const fill = (idx, side) => {
            const card = $('#card' + idx);
            const name = $('#name' + idx);
            const legendSide = isLegends() && S.legendsGame &&
                               side !== S.humanColor;
            const legend = legendSide ? LEGENDS[S.legend] : null;

            let displayName = legend ? legend.name : sideName(side);
            let accountShown = false;
            let accountAvatarSrc = '';
            if (!legend && isNetGame() && S.onlineGame) {
                const mine = side === S.onlineColor;
                const n = mine ? accountName() : S.opponentName;
                accountAvatarSrc = mine ? accountAvatar()
                    : safeAvatar(S.opponentAvatar);
                if (n) displayName = n;
                if (n || accountAvatarSrc) accountShown = true;
            }
            name.textContent = displayName;
            name.title = displayName;
            card.dataset.side = side;
            card.querySelector('.flag').hidden = !!legend;

            const avatar = $('#avatar' + idx);
            if (legend) {
                setLegendAvatar(avatar, legend.id);
                avatar.classList.add('on');
            } else if (accountAvatarSrc) {
                avatar.src = accountAvatarSrc;
                avatar.classList.add('on');
            } else if (accountShown) {
                avatar.src = monogramAvatar(
                    displayName.trim().charAt(0).toUpperCase(),
                    '#3b5a7a', '#1a2634');
                avatar.classList.add('on');
            } else {
                avatar.classList.remove('on');
                avatar.removeAttribute('src');
            }

            // Взятые фигуры: то, что этот игрок забрал у соперника
            const cap = S.game.captured.filter(c => c.by === side);
            $('#cap' + idx).innerHTML = cap.map(c =>
                `<img src="${imgFor(c.piece)}" alt="">`).join('');

            const isHuman = vsComputer() ? side === S.humanColor : true;
            const pright = card.querySelector('.pright');
            if (vsComputer() && !isHuman) {
                if (legend) {
                    pright.appendChild(gm);
                    gm.textContent = (S.legend === 'mellstroy' && S.mellBoost)
                        ? 'GM 3000'
                        : (legend.rating >= 2000
                            ? 'GM ' + legend.rating : 'ELO ' + legend.rating);
                    gm.hidden = false;
                    const sunChip = $('#sunCardChip');
                    if (sunChip) {
                        sunChip.hidden = true;
                        if (legend.id === 'sunflower') {
                            pright.appendChild(sunChip);
                            sunChip.hidden = false;
                        }
                    }
                } else {
                    pright.appendChild(elo);
                    elo.textContent = S.rating;
                    elo.hidden = false;
                }
            }
            if (vsComputer() && isHuman) {
                pright.appendChild(sideChip);
                sideChip.textContent = S.humanColor === E.WHITE ? 'белые' : 'чёрные';
                sideChip.hidden = false;
            }
        };
        fill(0, top);
        fill(1, bottom);
    }

    // --------------------------------------------------------
    //  Список ходов
    // --------------------------------------------------------
    function renderMoves() {
        const box = $('#moveList');
        if (!box) return;
        if (!S.san.length) {
            box.innerHTML = `<div class="empty-note">${
                isNetGame() ? 'Ходов пока нет'
                            : 'Сделайте ход, чтобы начать'}</div>`;
            return;
        }
        let html = '';
        const rows = Math.ceil(S.san.length / 2);
        const cur = S.reviewPly > 0 ? S.reviewPly - 1 : -1;
        for (let r = 0; r < rows; ++r) {
            const wi = r * 2, bi = r * 2 + 1;
            const curRow = (cur === wi || cur === bi) ? ' current' : '';
            html += `<div class="mrow${curRow}"><div class="num">${r + 1}.</div>`;
            html += cell(wi);
            if (bi < S.san.length) html += cell(bi);
            else html += '<div class="mcell empty"></div>';
            html += '</div>';
        }
        box.innerHTML = html;

        function cell(i) {
            const g = S.grades[i];
            const badge = (CFG.settings.grades && g >= 0)
                ? `<img src="${gradeImg(g)}" alt="">` : '';
            return `<div class="mcell" data-ply="${i + 1}">` +
                   `<span class="san">${S.san[i]}</span>${badge}</div>`;
        }

        const active = box.querySelector('.mrow.current');
        if (S.reviewPly < 0) {
            box.scrollTop = box.scrollHeight;
        } else if (active) {
            box.scrollTop = Math.max(0, active.offsetTop -
                box.clientHeight / 2 + active.offsetHeight / 2);
        }
    }

    function highlightMoves() {
        const box = $('#moveList');
        if (!box) return;
        const cur = S.reviewPly > 0 ? S.reviewPly - 1 : -1;
        $$('.mrow', box).forEach((row, idx) => {
            row.classList.toggle('current', cur === idx * 2 || cur === idx * 2 + 1);
        });
    }

    // --------------------------------------------------------
    //  Кнопки, лобби, баннер
    // --------------------------------------------------------
    function updateButtons() {
        const online = isNetGame();
        const canUndo = !online && S.game.moves.length > 0 && !S.over;
        const canResign = !S.over && (S.mode !== MODE.NET || S.onlineGame);
        const canDraw = !S.over && (S.mode !== MODE.NET || S.onlineGame);
        $('[data-act="resign"]').disabled = !canResign;
        $('[data-act="draw"]').disabled = !canDraw;
        $('[data-act="undo"]').disabled = !canUndo;

        $('#actDraw').textContent = online
            ? (S.drawIn ? 'Принять ничью' : 'Предложить ничью') : 'Предложить ничью';
        $('#actUndo').textContent = online
            ? (S.drawIn ? 'Отклонить ничью' : 'Отменить ход') : 'Отменить ход';
        $('[data-act="undo"]').disabled = online ? !S.drawIn : !canUndo;

        const newLabel = $('#newLabel');
        if (S.mode === MODE.NET) {
            if (!S.onlineGame) newLabel.textContent = 'В лобби';
            else if (S.rematchIn) newLabel.textContent = 'Принять реванш';
            else if (S.rematchOut) newLabel.textContent = 'Ожидание…';
            else if (S.over) newLabel.textContent = 'Реванш';
            else newLabel.textContent = 'Партия идёт';
        } else {
            newLabel.textContent = 'Новая партия';
        }
        // В лобби особых гостей кнопка «Новая партия» не нужна
        $('#btnNew').disabled = isLegends() && !S.legendsGame;

        const reviewBtn = $('#btnReview');
        if (reviewBtn) {
            reviewBtn.hidden = !S.over || !S.san.length;
            reviewBtn.disabled = S.reviewLoading;
            const label = reviewBtn.querySelector('span');
            if (label) label.textContent = S.reviewLoading ? 'Готовим отчёт…' : 'Отчёт о партии';
        }
        const bannerLbl = $('#bannerReportLabel');
        if (bannerLbl) {
            bannerLbl.textContent = S.reviewLoading
                ? 'Готовим отчёт…' : 'Отчёт о партии';
        }
        const bNew = $('#bannerNew');
        if (bNew) {
            bNew.textContent = newLabel.textContent;
            bNew.disabled = $('#btnNew').disabled ||
                (S.mode === MODE.NET && S.rematchOut && !S.rematchIn);
        }
        const split = $('#btnSplit');
        if (split) {
            split.hidden = !(isLegends() && S.legendsGame &&
                S.legend === 'arc-warden' && !S.over && !S.duelUsed);
        }
        const mineBtn = $('#btnMines');
        if (mineBtn) {
            const showMines = isNetGame() && S.onlineGame &&
                S.netAbilityMe === 'techies' && !S.over;
            mineBtn.hidden = !showMines;
            if (showMines) {
                const label = $('#mineLabel');
                if (label) label.textContent =
                    'Мины: ' + S.netMines.length + '/3';
                mineBtn.classList.toggle('active', S.minePlacing);
                mineBtn.disabled = S.netMines.length >= 3;
            }
        }
        const pucci = isNetGame() && S.onlineGame &&
            S.netAbilityMe === 'pucci' && !S.over;
        const moonBtn = $('#btnMoon');
        if (moonBtn) {
            moonBtn.hidden = !pucci;
            const label = $('#moonLabel');
            if (label) label.textContent =
                'C-MOON · ' + (2 - S.moonUses);
            moonBtn.disabled = S.moonUses >= 2;
        }
        const mihBtn = $('#btnMih');
        if (mihBtn) {
            mihBtn.hidden = !pucci;
            const label = $('#mihLabel');
            if (label) label.textContent =
                'Made in Heaven · ' + (2 - S.mihUses);
            mihBtn.disabled = S.mihUses >= 2;
        }

        const mResign = $('[data-mobile-act="resign"]');
        if (mResign) mResign.disabled = !canResign;
        const mUndo = $('[data-mobile-act="undo"]');
        if (mUndo) {
            mUndo.disabled = $('[data-act="undo"]').disabled;
            const mUndoLabel = mUndo.querySelector('span');
            if (mUndoLabel) {
                mUndoLabel.textContent = S.mode === MODE.NET && S.drawIn
                    ? 'Отклонить' : 'Отменить';
            }
        }
        const mHint = $('[data-mobile-act="hint"]');
        if (mHint) {
            const canHintNow = !S.over && !S.thinking && !isNetGame() &&
                !(S.mode === MODE.AI && S.aiSetup) &&
                !(isLegends() && !S.legendsGame) &&
                !(vsComputer() && S.game.pos.side !== S.humanColor);
            mHint.disabled = !canHintNow;
        }
    }

    function renderNotice() {
        const el = $('#notice');
        if (!el) return;
        if (S.notice && performance.now() < S.noticeUntil) {
            el.textContent = S.notice;
            el.classList.add('accent');
        } else {
            el.textContent = '';
            el.classList.remove('accent');
        }
    }

    function setNotice(text, ms) {
        S.notice = text;
        S.noticeUntil = performance.now() + (ms || 3200);
        renderNotice();
        clearTimeout(setNotice._t);
        setNotice._t = setTimeout(renderNotice, (ms || 3200) + 30);
    }

    function renderBanner() {
        const b = $('#banner');
        const topNew = $('#btnNew');
        const showBanner = S.over && S.reviewPly < 0;
        if (topNew) topNew.classList.toggle('banner-hidden', showBanner);
        if (!showBanner) { b.hidden = true; return; }
        if (S.duelActive && !S.duelFinal) {
            $('#bannerTitle').textContent = 'Доска 1 завершена';
            $('#bannerTitle').className = 'banner-title';
            $('#bannerScore').textContent =
                pointsLabel(mainBoardPoints(S.duelMainResult)) + ' : ' +
                pointsLabel(S.duelResult == null ? null : duelBoardPoints(S.duelResult));
            $('#bannerText').textContent = (S.duelMainText || S.overText || '') +
                '. Ждём вторую доску.';
            $('#bannerActions').hidden = true;
            const ctaPending = $('#bannerCta');
            if (ctaPending) ctaPending.hidden = true;
            const hintPending = $('#bannerHint');
            hintPending.textContent = 'Вторая доска ещё играется';
            hintPending.hidden = false;
            b.hidden = false;
            return;
        }
        const ctaMain = $('#bannerCta');
        if (ctaMain) ctaMain.hidden = false;
        let title, cls = '';
        if (S.result === 2) { title = 'Ничья'; }
        else if (isNetGame() || (isLegends() && S.legendsGame)) {
            const myColor = isNetGame() ? S.onlineColor : S.humanColor;
            const win = S.result === myColor;
            const lose = S.result === -myColor;
            title = win ? 'Вы победили' : (lose ? 'Вы проиграли' : 'Партия окончена');
            cls = win ? 'win' : (lose ? 'lose' : '');
        } else {
            title = S.result === 0 ? 'Партия окончена'
                                   : (S.result === 1 ? 'Победили белые' : 'Победили чёрные');
        }
        if (S.result === 0) title = S.overText ? 'Партия окончена' : title;

        $('#bannerTitle').textContent = title;
        $('#bannerTitle').className = 'banner-title ' + cls;
        $('#bannerScore').textContent =
            S.result === 1 ? '1–0' : S.result === -1 ? '0–1'
            : S.result === 2 ? '½–½' : '';
        $('#bannerText').textContent = S.overText || '';
        const actions = $('#bannerActions');
        if (actions) actions.hidden = !S.san.length;
        const repLabel = $('#bannerReportLabel');
        if (repLabel) {
            repLabel.textContent = S.reviewLoading
                ? 'Готовим отчёт…' : 'Отчёт о партии';
        }
        let hint = '';
        if (S.mode === MODE.NET) {
            if (S.rematchIn) hint = 'Соперник предлагает реванш';
            else if (S.rematchOut) hint = 'Ждём ответа соперника на реванш…';
        }
        const hintEl = $('#bannerHint');
        hintEl.textContent = hint;
        hintEl.hidden = !hint;
        b.hidden = false;
    }

    // --------------------------------------------------------
    //  Полная перерисовка
    // --------------------------------------------------------
    function render(hideSq) {
        renderPieces(hideSq);
        renderMarks();
        renderCards();
        renderSunChip();
        showNetAbilities();
        renderNetSunPanel();
        renderNetSunTargets();
        renderDifficulty();
        renderMoves();
        updateClocks();
        updateButtons();
        renderStatus();
        renderBanner();
        renderNotice();
        renderToggles();
        renderLegendSay();
        renderMaterial();
        if (S.reviewData && S.reviewData.ready) drawReviewGraph();
        if (window.RZPresence) RZPresence.setStatus(presenceStatus());
    }

    function renderToggles() {
        $$('.toggle .tgl').forEach(t => {
            const key = t.dataset.toggle;
            t.classList.toggle('on', !!CFG.settings[key]);
        });
    }

    // --------------------------------------------------------
    //  Режимы
    // --------------------------------------------------------
    function setMode(mode) {
        if (S.online) leaveNet(mode !== MODE.NET);
        S.mode = mode;
        S.aiSetup = mode === MODE.AI;
        S.legendsGame = false;
        switchPanels();
        updateSeg();
        newGame();
        if (mode === MODE.LEGENDS) {
            S.legendSayText = '';
            renderLegendSay();
        }
    }

    function startAIGame() {
        if (S.mode !== MODE.AI) return;
        S.aiSetup = false;
        newGame();
        switchPanels();
        setNotice('Сложность: ' + S.rating, 2500);
    }

    // --------------------------------------------------------
    //  Главное меню
    // --------------------------------------------------------
    function greetingText() {
        const h = new Date().getHours();
        if (h >= 5 && h < 12) return 'Доброе утро';
        if (h >= 12 && h < 18) return 'Добрый день';
        if (h >= 18 && h < 23) return 'Добрый вечер';
        return 'Доброй ночи';
    }

    function enterGameArea() {
        S.home = false;
        $('#home').hidden = true;
        $('.main').hidden = false;
        $('#seg').hidden = false;
        $('#btnNew').hidden = false;
        document.body.classList.remove('on-home');
        if (window.RZStockfish) RZStockfish.prewarm();
        renderMaterial();
    }

    function spawnPawnSparks() {
        const box = $('#pawnSparks');
        if (!box) return;
        const art = $('#homeArt');
        if (!art || getComputedStyle(art).display === 'none') return;
        if (window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        box.innerHTML = '';
        const n = 18 + Math.floor(Math.random() * 7);
        for (let i = 0; i < n; i++) {
            const s = document.createElement('i');
            const ang = Math.random() * Math.PI * 2;
            const dist = 80 + Math.random() * 90;
            s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
            s.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
            s.style.setProperty('--d', (0.95 + Math.random() * 0.4).toFixed(2) + 's');
            s.style.setProperty('--delay', (Math.random() * 0.06).toFixed(2) + 's');
            s.style.fontSize = (24 + Math.random() * 16).toFixed(1) + 'px';
            s.textContent = Math.random() < 0.5 ? '✦' : '✧';
            box.appendChild(s);
        }
        clearTimeout(spawnPawnSparks._t);
        spawnPawnSparks._t = setTimeout(() => { box.innerHTML = ''; }, 1200);
    }

    function showHome() {
        if (S.online) leaveNet(true);
        S.home = true;
        S.clockRun = false;
        S.thinking = false;
        S.premove = null;
        S.annotations = [];
        S.rDrag = null;
        S.jeffSteals = [];
        S.mandomSaves = 2;
        hideMandom();
        hideMellstroyWheel();
        S.duelActive = false;
        S.duelUsed = false;
        S.duelFinal = false;
        S.duelResult = null;
        S.duelMainResult = null;
        closeDuelPane();
        closeCutscene();
        $('#homeGreeting').textContent = greetingText();
        renderLegendQuotes();
        $('#home').hidden = false;
        $('.main').hidden = true;
        $('#seg').hidden = true;
        $('#btnNew').hidden = true;
        document.body.classList.add('on-home');
        updateSeg();
        renderMaterial();

        // Пешка падает и приземляется.
        const art = $('#homeArt');
        if (art) {
            art.classList.remove('drop');
            void art.offsetWidth;
            art.classList.add('drop');
        }
        clearTimeout(showHome._sparks);
        showHome._sparks = setTimeout(spawnPawnSparks, 640);
    }

    // Фото в правом нижнем углу убрано.

    function openMode(mode) {
        enterGameArea();
        setMode(mode);
    }

    function openLegend(id) {
        enterGameArea();
        startLegends(id, true);
    }

    function switchPanels() {
        const netLobby = S.mode === MODE.NET && !S.onlineGame;
        const legendsLobby = isLegends() && !S.legendsGame;
        const aiSetup = S.mode === MODE.AI && S.aiSetup;
        const lobby = netLobby || legendsLobby || aiSetup;

        $('#cards').hidden = lobby;
        $('#movesPanel').hidden = lobby;
        $('#actions').hidden = lobby;
        $('#toggles').hidden = lobby;
        $('#lobbyPanel').hidden = !netLobby;
        $('#legendsPanel').hidden = !legendsLobby;
        $('#aiSetup').hidden = !aiSetup;
        $('#legendSay').hidden = !(isLegends() && S.legendsGame);
        $('#difficulty').hidden = !(S.mode === MODE.AI && !S.home && !aiSetup);
        $('#sidebar').classList.toggle('is-lobby', lobby);
        if (legendsLobby) renderLegendQuotes();
        renderDifficulty();

        // Чат доступен только в сетевой партии
        $('#chatTab').hidden = !isNetGame();
        if (!isNetGame() && S.chatTab) S.chatTab = false;
        $('#tabs').hidden = !isNetGame();
        $('#chatPanel').hidden = !S.chatTab;
        $('#moveList').hidden = S.chatTab;
        if (S.mode === MODE.NET) renderNetModeBar();
        renderLegendSay();
    }

    function updateSeg() {
        const seg = $('#seg');
        $$('button', seg).forEach(b => {
            const on = b.dataset.mode === S.mode;
            b.classList.toggle('active', on);
            if (on) {
                const pill = $('#segPill');
                pill.style.width = b.offsetWidth + 'px';
                pill.style.transform = `translateX(${b.offsetLeft}px)`;
            }
        });
    }

    // --------------------------------------------------------
    //  Новая игра
    // --------------------------------------------------------
    function newGame() {
        cancelPromotion();
        S.game = new E.Game(S.startFen || undefined);
        S.startPos = E.clonePosition(S.game.pos);
        S.san = [];
        S.grades = [];
        S.legal = [];
        S.selected = -1;
        S.flip = (S.mode === MODE.NET && S.onlineGame && S.onlineColor === E.BLACK) ||
                 (vsComputer() && S.humanColor === E.BLACK);
        S.over = false;
        S.result = 0;
        S.overText = '';
        S.reviewPly = -1;
        S.reviewReady = false;
        S.reviewLoading = false;
        S.reviewEvals = [];
        S.reviewBest = [];
        S.reviewSummary = null;
        S.reviewToken = (S.reviewToken || 0) + 1;
        S.reviewData = null;
        clearTimeout(S.silentReviewTimer);
        S.silentReviewTimer = null;
        S.leviCheck = null;
        S.leviRemovals = [];
        S.jeffSteals = [];
        S.premove = null;
        S.annotations = [];
        S.rDrag = null;
        S.mellBoost = false;
        S.mellQuoteLock = 0;
        S.trollPending = false;
        S.trollLastPly = 0;
        S.trollNetLastPly = 0;
        S.trollToken = (S.trollToken || 0) + 1;
        S.duelActive = false;
        S.duelUsed = false;
        S.duelResult = null;
        S.duelMainResult = null;
        S.duelMainText = '';
        S.duelFinal = false;
        S.duelToken = (S.duelToken || 0) + 1;
        S.techMines = [];
        S.techMinesDone = false;
        S.mineReveal = null;
        S.mineToken = (S.mineToken || 0) + 1;
        S.moonAngle = 0;
        S.moonUses = 0;
        S.mihUses = 0;
        S.mihOwner = 0;
        applyMoonRotation(0);
        closeDuelPane();
        S.skipTurns = 0;
        S.mandomSaves = 2;
        hideMandom();
        hideMellstroyWheel();
        S.evalToken = (S.evalToken || 0) + 1;
        S.dragSuppressUntil = 0;
        S.accountRecorded = false;
        if (S.drag) finishDrag();
        setEvalBar(0, null);
        hideReviewScreen();
        if ($('#btnReview')) $('#btnReview').hidden = true;
        S.lastMove = null;
        S.checkSq = -1;
        S.mateSq = -1;
        S.gradeSq = -1;
        S.lastGrade = E.G_NONE;
        S.gradePending = false;
        S.hintFrom = S.hintTo = -1;
        S.hintUsed = false;
        S.undoUsed = false;
        S.notice = '';
        S.thinking = false;
        S.animating = false;
        S.legendSayText = '';
        S.drawOut = S.drawIn = false;
        S.rematchOut = S.rematchIn = false;
        S.netMovePending = null;
        S.netGrades = {};
        viewCache = null;
        resetClocks(S.mode === MODE.NET ? S.timeMinutes : 10);
        S.clockHistory = [{ w: S.clockMsW, b: S.clockMsB }];
        S.sunBank = 0;
        S.sunSeen = 0;
        S.sunStartTotal = S.clockMsW + S.clockMsB;
        S.sunPlacements = [];
        S.pendingSun = null;
        refreshLegal();

        buildBoard();
        switchPanels();
        updateSeg();
        render();
        updateClocks();
        maybeMellstroyGameWheel();
        maybeAI();
    }

    // --------------------------------------------------------
    //  Ходы
    // --------------------------------------------------------
    function refreshLegal() {
        S.legal = E.legalMoves(S.game.pos);
    }

    function playMoveSound(m, before, isOpponent) {
        const status = E.gameStatus(S.game);
        if (status !== E.Status.ONGOING) {
            if (status === E.Status.CHECKMATE) {
                if (ringoMandomCandidate(-S.game.pos.side) ||
                    (isNetGame() &&
                     netMandomWillSave(-S.game.pos.side))) {
                    SND.play('check');
                    return;
                }
                if (isNetGame()) SND.play('end');
                else SND.play(isOpponent ? 'win' : 'lose');
            } else {
                SND.play('draw');
            }
            return;
        }
        if (E.inCheck(S.game.pos, S.game.pos.side)) { SND.play('check'); return; }
        if (m.promo) { SND.play('promote'); return; }
        if (m.flags & (E.F_CASTLE_K | E.F_CASTLE_Q)) { SND.play('castle'); return; }
        const capture = (m.flags & E.F_EP) || before.board[m.to];
        SND.play(capture ? 'capture' : (isOpponent ? 'move-opponent' : 'move-self'));
    }

    function animateGhost(from, to, piece, duration, cb) {
        if (!CFG.settings.anim) { if (cb) cb(); return; }
        const layer = $('#ghost');
        const dFrom = viewDisplay(from), dTo = viewDisplay(to);
        const g = document.createElement('div');
        g.className = 'piece';
        g.style.backgroundImage = `url('${imgFor(piece)}')`;
        g.style.transition = 'none';
        g.style.transform = `translate(${dFrom.col * 100}%, ${dFrom.row * 100}%)`;
        layer.appendChild(g);
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                g.style.transition = `transform ${duration}ms cubic-bezier(.25,.8,.3,1)`;
                g.style.transform = `translate(${dTo.col * 100}%, ${dTo.row * 100}%)`;
                setTimeout(() => { g.remove(); if (cb) cb(); }, duration + 20);
            });
        });
    }

    function applyMove(m, opts) {
        opts = opts || {};
        if (S.over || !m || S.wheelOpen || S.mandomOpen) return;
        // Жёсткая защита от рассинхронизации: в сети ходит только своя сторона,
        // а удалённый ход применяется только когда ход у соперника.
        if (isNetGame()) {
            if (!opts.forced) {
                if (opts.remote && S.game.pos.side === S.onlineColor) return;
                if (!opts.remote && S.game.pos.side !== S.onlineColor) return;
            }
        }
        const before = E.clonePosition(S.game.pos);
        const mover = S.game.pos.side;
        const isOpponent = (vsComputer() && mover !== S.humanColor) ||
                           !!opts.remote;
        const san = E.sanOf(S.game.pos, m);
        const ply = S.game.moves.length;
        // После отмены хода старые «испепеления» на этом ходе не действуют.
        S.leviRemovals = (S.leviRemovals || []).filter(r => r.ply < ply);
        // История часов: нужна Mandom, чтобы отмотать время вместе с ходами.
        tickClock();
        if (S.over) return;
        if (!S.clockHistory) S.clockHistory = [];
        S.clockHistory[ply + 1] = { w: S.clockMsW, b: S.clockMsB };
        let grade = (typeof opts.grade === 'number') ? opts.grade : E.G_NONE;

        // Отправка хода сопернику — до изменения позиции.
        // Оценку считаем здесь и передаём вместе с ходом, чтобы у обоих
        // игроков значок был одинаковым.
        if (isNetGame() && !opts.remote && !opts.forced) {
            const clk = mover === E.WHITE ? S.clockMsW : S.clockMsB;
            let moveGrade = grade;
            try {
                if (moveGrade < 0)
                    moveGrade = E.gradeMove(before, m, 3, ply).grade;
            } catch (e) { /* ignore */ }
            if (CFG.settings.grades && moveGrade >= 0) grade = moveGrade;
            const blunder = moveGrade >= E.G_MISS ? 1 : 0;
            opts.blunder = !!blunder;
            const sun = S.pendingSun;
            const sunPart = sun
                ? '|' + sun.type + '|' + sun.sq + '|' + sun.cost : '';
            netSend('MOVE', E.uciOf(m) + '|' + Math.max(0, Math.round(clk)) +
                             '|' + grade + '|' + blunder + sunPart);
            if (sun) S.pendingSun = null;
        }

        const movingPiece = before.board[m.from];
        const dist = Math.max(Math.abs(E.fileOf(m.to) - E.fileOf(m.from)),
                              Math.abs(E.rankOf(m.to) - E.rankOf(m.from)));
        const baseDur = 170 + dist * 30 + (E.ptype(movingPiece) === E.KING ? 60 : 0);
        const duration = CFG.settings.anim ? Math.min(baseDur, 420) : 0;

        S.selected = -1;
        S.legal = [];
        S.hintFrom = S.hintTo = -1;
        S.game.doMove(m);
        S.annotations = [];
        S.rDrag = null;

        if (m.flags & (E.F_CASTLE_K | E.F_CASTLE_Q)) {
            const us = mover;
            if (m.flags & E.F_CASTLE_K) animateGhost(us === E.WHITE ? 7 : 63,
                us === E.WHITE ? 5 : 61, us * E.ROOK, duration);
            else animateGhost(us === E.WHITE ? 0 : 56,
                us === E.WHITE ? 3 : 59, us * E.ROOK, duration);
        }

        S.san.push(san);
        S.grades.push(E.G_NONE);
        if (S.netGrades[ply] !== undefined) {
            grade = S.netGrades[ply];
            delete S.netGrades[ply];
        }
        S.lastMove = { from: m.from, to: m.to };
        S.reviewPly = -1;
        viewCache = null;
        S.gradeSq = -1;
        S.lastGrade = E.G_NONE;
        if (grade >= 0) {
            S.grades[ply] = grade;
            S.lastGrade = grade;
            S.gradeSq = m.to;
        }
        S.checkSq = -1;
        S.mateSq = -1;

        if (E.inCheck(S.game.pos, S.game.pos.side))
            S.checkSq = E.findKing(S.game.pos, S.game.pos.side);
        const status = E.gameStatus(S.game);
        if (status === E.Status.CHECKMATE) S.mateSq = S.checkSq;

        playMoveSound(m, before, isOpponent);

        S.clockRun = S.mode !== MODE.AI;
        S.clockStamp = performance.now();
        refreshLegal();
        S.animating = true;
        render(m.to);
        if (duration) animateGhost(m.from, m.to, movingPiece, duration, () => {
            S.animating = false;
            renderPieces();
            renderMarks();
            afterMove(m, before, ply, opts);
        });
        else {
            S.animating = false;
            afterMove(m, before, ply, opts);
        }
    }

    function afterMove(m, before, ply, opts) {
        const status = E.gameStatus(S.game);
        if (status !== E.Status.ONGOING) {
            if (status === E.Status.CHECKMATE) {
                const winner = -S.game.pos.side;
                if (ringoMandomCandidate(winner)) {
                    updateClocks();
                    renderStatus();
                    renderBanner();
                    runMandom(winner);
                    return;
                }
                if (isNetGame() && netMandomWillSave(winner)) {
                    updateClocks();
                    renderStatus();
                    renderBanner();
                    netMandom(winner);
                    return;
                }
                if (isNetGame()) endOnlineGame(winner, 'Мат! Победили ' +
                    (winner === E.WHITE ? 'белые' : 'чёрные'));
                else endGame(winner, 'Мат! Победили ' +
                    (winner === E.WHITE ? 'белые' : 'чёрные'));
            } else if (status === E.Status.STALEMATE) {
                finishDraw('Пат — ничья');
            } else if (status === E.Status.DRAW50) {
                finishDraw('Ничья: правило 50 ходов');
            } else if (status === E.Status.DRAW_MATERIAL) {
                finishDraw('Ничья: недостаточно материала');
            } else if (status === E.Status.DRAW_REPETITION) {
                finishDraw('Ничья: повторение позиции');
            }
        }

        // Ход соперника, пришедший во время анимации, применяем сейчас
        if (S.netMovePending && !S.over) {
            const pending = S.netMovePending;
            S.netMovePending = null;
            applyMove(pending.move, {
                remote: !pending.forced, forced: !!pending.forced,
                grade: pending.grade,
                blunder: pending.blunder
            });
            return;
        }

        if (!S.over) {
            // Сразу считается встроенный движок, затем оценку уточняет
            // Stockfish 19; для сетевого хода уточнённая оценка уходит сопернику.
            if (CFG.settings.grades && !(opts && opts.forced)) {
                const remote = !!(opts && opts.remote);
                if (remote) {
                    if (S.grades[ply] < 0) computeGrade(before, m, ply, false, false);
                } else {
                    computeGrade(before, m, ply, isNetGame(), true);
                }
            }

            if (isLegends() && S.legendsGame && before.side !== S.humanColor &&
                !(S.mellQuoteLock && performance.now() < S.mellQuoteLock)) {
                if (E.inCheck(S.game.pos, S.game.pos.side)) legendSay('check');
                else if (Math.random() < 0.35) legendSay('move');
            }
        }

        updateClocks();
        renderStatus();
        renderBanner();
        if (S.premove && !S.over && S.game.pos.side === myColor()) {
            setTimeout(tryExecutePremove, 30);
        }
        // Levi и Mittens реагируют на грубые ошибки игрока лазером.
        if (leviBlunderCandidate(before, before.side, opts)) {
            S.leviCheck = leviBlunderCheck(before, m, ply);
        } else if (mellstroyBlunderCandidate(before, before.side, opts)) {
            S.leviCheck = mellstroyBlunderCheck(before, m, ply);
        } else if (jeffreyStealCandidate(before, before.side, opts)) {
            S.leviCheck = jeffreySteal(before, m, ply);
        }
        techiesMineHit(before.side, m);
        netTechMineCheck(m, opts, ply);
        if (S.netMinePending === m.to) {
            S.netMinePending = -1;
            const pc = S.game.pos.board[m.to];
            if (pc && E.ptype(pc) !== E.KING) {
                S.game.pos.board[m.to] = 0;
                refreshLegal();
                render();
                renderMaterial();
                renderStatus();
                updateButtons();
                SND.play('capture');
                setNotice('Вы наступили на мину Techies', 3200);
            }
        }
        maybeTechiesMines();
        if (applyMellstroySkip()) {
            updateEvalBar();
            return;
        }
        maybeAI();
        maybeTrollfaceTroll();
        maybePucciAbilities();
        if (isNetGame() && S.onlineGame && !S.over) {
            netMaybeAbility(m, before, opts, ply);
            netMaybeAutoPass();
        }
        updateEvalBar();
    }

    function finishDraw(text) {
        if (isNetGame()) endOnlineGame(2, text);
        else endGame(2, text);
    }

    function estimateHumanAccuracy() {
        const human = isNetGame() ? S.onlineColor : S.humanColor;
        const start = human === E.WHITE ? 0 : 1;
        let sum = 0;
        let n = 0;
        for (let i = start; i < S.grades.length; i += 2) {
            const g = S.grades[i];
            if (g < 0) continue;
            const id = E.GRADE_INFO[g] && E.GRADE_INFO[g].id;
            const a = REVIEW_ACC[id];
            if (a != null) { sum += a; n++; }
        }
        return n ? Math.round(sum / n) : null;
    }

    function recordAccountGame(result) {
        if (S.accountRecorded) return;
        if (!window.RZAccount || !RZAccount.current()) return;
        if (result !== 1 && result !== -1 && result !== 2) return;
        S.accountRecorded = true;

        const human = isNetGame() ? S.onlineColor : S.humanColor;
        const outcome = result === 2 ? 'draw'
            : result === human ? 'win' : 'loss';
        let mode = 'ai';
        let oppRating = S.rating;
        let opponent = 'Компьютер';
        if (isNetGame()) {
            mode = 'net';
            oppRating = 1500;
            opponent = 'Соперник';
        } else if (isLegends() && S.legendsGame) {
            mode = 'legends';
            const L = LEGENDS[S.legend];
            oppRating = L ? L.rating : 1500;
            opponent = L ? L.name : 'Особый гость';
        }

        const accuracy = estimateHumanAccuracy();
        RZAccount.recordGame({
            result: outcome,
            oppRating,
            accuracy,
            mode,
            opponent,
            legend: isLegends() && S.legendsGame ? S.legend : '',
            hintUsed: !!S.hintUsed,
            undoUsed: !!S.undoUsed
        }).then(res => {
            if (!res) return;
            refreshAccountUI();
            const d = res.entry.delta;
            setNotice('Аккаунт: ' + (d > 0 ? '+' : '') + d + ' Elo', 3500);
            if (window.RZSupabase) RZSupabase.syncIfPublic();
        }).catch(() => { /* запись не критична */ });
    }

    function endGame(result, text) {
        if (S.over) return;
        S.over = true;
        S.premove = null;
        S.annotations = [];
        S.rDrag = null;
        S.result = result;
        S.overText = text;
        S.clockRun = false;
        S.thinking = false;
        if (vsComputer()) {
            if (result === S.humanColor) SND.play('win');
            else if (result === -S.humanColor) SND.play('lose');
            else if (result === 2) SND.play('draw');
        }
        if (isLegends() && S.legendsGame) {
            if (result === S.humanColor) legendSay('lose');
            else if (result === -S.humanColor) legendSay('win');
            else if (result === 2) legendSay('draw');
        }
        S.selected = -1;
        updateButtons();
        render();
        if (S.duelActive) {
            S.duelMainResult = result;
            S.duelMainText = text;
            updateDuelScore();
            maybeFinishDuel();
            if (!S.duelFinal) renderBanner();
            return;
        }
        recordAccountGame(result);
        scheduleSilentReview();
    }

    // --------------------------------------------------------
    //  Клик по доске
    // --------------------------------------------------------
    function boardSquareFromEvent(ev) {
        const board = $('#board');
        const rect = board.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = ev.clientX - cx;
        let dy = ev.clientY - cy;
        const angle = ((S.moonAngle || 0) * Math.PI) / 180;
        if (angle) {
            const c = Math.cos(-angle), s = Math.sin(-angle);
            const rx = dx * c - dy * s;
            const ry = dx * s + dy * c;
            dx = rx;
            dy = ry;
        }
        const scale = ((S.moonAngle || 0) % 90) === 45 ? 0.70710678 : 1;
        const half = Math.max(1, board.clientWidth * scale / 2);
        const x = (dx / half + 1) / 2;
        const y = (dy / half + 1) / 2;
        if (x < 0 || x >= 1 || y < 0 || y >= 1) return -1;
        const col = Math.min(7, Math.max(0, Math.floor(x * 8)));
        const row = Math.min(7, Math.max(0, Math.floor(y * 8)));
        return squareAt(col, row);
    }

    function onBoardClick(ev) {
        if (performance.now() < S.dragSuppressUntil) return;
        if (S.mineReveal) return;
        if (S.reviewPly >= 0) { exitReview(); return; }
        if (!$('#promo').hidden) return;

        const sq = boardSquareFromEvent(ev);
        if (sq < 0) return;
        if (S.minePlacing && netPlaceMine(sq)) return;

        if (S.netSunBuy && isNetGame() && S.onlineGame) {
            if (S.game.pos.side !== S.onlineColor || S.pendingSun)
                return;
            if (netSunPlaceSquare(S.onlineColor, S.netSunBuy, sq)) return;
            setNotice('Сюда нельзя ставить', 1600);
            return;
        }

        // Повторный клик по фигуре преморда снимает его.
        if (S.premove && sq === S.premove.from) {
            S.premove = null;
            S.selected = -1;
            S.legal = [];
            renderMarks();
            return;
        }

        if (!canHumanMove()) {
            if (!canPremove()) return;
            onPremoveClick(sq);
            return;
        }

        const pos = S.game.pos;
        const piece = pos.board[sq];

        // Ход на подсвеченное поле
        if (S.selected >= 0) {
            const candidates = S.legal.filter(m =>
                m.from === S.selected && m.to === sq);
            if (candidates.length) {
                if (candidates.length > 1 && candidates[0].promo) {
                    showPromotion(candidates);
                } else {
                    applyMove(candidates[0]);
                }
                return;
            }
        }

        if (piece && E.colorOf(piece) === pos.side) {
            if (S.selected === sq) {
                S.selected = -1;
            } else {
                S.selected = sq;
            }
            renderMarks();
            return;
        }
        S.selected = -1;
        renderMarks();
    }

    function onPremoveClick(sq) {
        const pos = S.game.pos;
        const piece = pos.board[sq];
        const mine = myColor();
        if (S.selected >= 0) {
            const candidates = S.legal.filter(m =>
                m.from === S.selected && m.to === sq);
            if (candidates.length) {
                setPremove(candidates[0]);
                return;
            }
        }
        if (piece && E.colorOf(piece) === mine) {
            S.premove = null;
            if (S.selected === sq) {
                S.selected = -1;
                S.legal = [];
            } else {
                S.selected = sq;
                S.legal = humanLegalMoves();
            }
            renderMarks();
            return;
        }
        S.selected = -1;
        S.legal = [];
        renderMarks();
    }

    // --------------------------------------------------------
    //  Превращение
    // --------------------------------------------------------
    function cancelPromotion() {
        S.promoMoves = null;
        $('#promo').hidden = true;
    }

    function showPromotion(candidates) {
        S.promoMoves = candidates;
        const order = [E.QUEEN, E.ROOK, E.BISHOP, E.KNIGHT];
        const side = S.game.pos.side;
        const list = $('#promoList');
        list.innerHTML = order.map(t => {
            const m = candidates.find(x => x.promo === t);
            return `<button data-promo="${t}"><img src="${imgFor(side * t)}" alt=""></button>`;
        }).join('');
        $('#promo').hidden = false;
    }

    function choosePromotion(type) {
        const m = (S.promoMoves || []).find(x => x.promo === type);
        cancelPromotion();
        if (m) applyMove(m);
    }

    // --------------------------------------------------------
    //  Оценки ходов (Stockfish 19 WASM + встроенный fallback)
    // --------------------------------------------------------
    function applyGrade(ply, grade) {
        if (!(grade >= 0) || S.grades.length <= ply) return;
        S.grades[ply] = grade;
        if (ply === S.grades.length - 1) {
            S.lastGrade = grade;
            S.gradeSq = S.lastMove ? S.lastMove.to : -1;
        }
        renderMarks();
        renderMoves();
    }

    function sfScoreToCp(res) {
        if (typeof res.mate === 'number') {
            const n = Math.max(1, Math.min(100, Math.abs(res.mate)));
            return res.mate > 0 ? E.MATE - n : -E.MATE + n;
        }
        return typeof res.cp === 'number' ? res.cp : 0;
    }

    async function sfGrade(before, m, ply) {
        if (E.isBookMove(m, ply)) return { grade: E.G_BOOK, delta: 0 };
        if (!window.RZStockfish || !RZStockfish.supported)
            throw new Error('Stockfish недоступен');

        const beforeFen = E.toFEN(before);
        const after = E.clonePosition(before);
        E.makeMove(after, m);

        let playedCp;
        if (E.legalMoves(after).length === 0) {
            playedCp = E.inCheck(after, after.side) ? E.MATE : 0;
        } else {
            const a = await RZStockfish.analyze(E.toFEN(after), { depth: 12 });
            playedCp = -sfScoreToCp(a);
        }

        const b = await RZStockfish.analyze(beforeFen, { depth: 12 });
        if (b.cp == null && b.mate == null) throw new Error('Stockfish без оценки');

        const bestCp = sfScoreToCp(b);
        const isBest = !!b.bestmove && b.bestmove === E.uciOf(m);
        return E.classifyGrade(before, m, bestCp, playedCp, isBest, ply);
    }

    function legendGradeSay(before, grade) {
        if (isLegends() && S.legendsGame && before.side === S.humanColor &&
            grade >= E.G_INACCURACY) {
            legendSay('mistake');
        }
    }

    function computeGrade(before, m, ply, broadcast, useSf) {
        let quick = null;
        try { quick = E.gradeMove(before, m, 2, ply); } catch (e) { /* ignore */ }
        if (quick) {
            applyGrade(ply, quick.grade);
            if (!useSf) legendGradeSay(before, quick.grade);
        }

        if (!useSf || !window.RZStockfish || !RZStockfish.supported) return;

        if (!RZStockfish.ready) setNotice('Stockfish 19 загружается…', 2500);
        sfGrade(before, m, ply).then(res => {
            if (!res || res.grade < 0) return;
            applyGrade(ply, res.grade);
            legendGradeSay(before, res.grade);
            if (broadcast) netSend('GRADE', ply + '|' + res.grade);
        }).catch(() => {
            if (quick) legendGradeSay(before, quick.grade);
        });
    }

    // --------------------------------------------------------
    //  Особые гости
    // --------------------------------------------------------
    function legendSay(kind) {
        if (!isLegends() || !S.legendsGame) return;
        const L = LEGENDS[S.legend];
        if (!L) return;
        const pool = L.quotes[kind] || L.quotes.move || L.quotes.start;
        if (!pool || !pool.length) return;
        S.legendSayText = pool[Math.floor(Math.random() * pool.length)];
        renderLegendSay();
    }

    function renderLegendSay() {
        const box = $('#legendSay');
        if (!box) return;
        if (!isLegends() || !S.legendsGame) { box.hidden = true; return; }
        const L = LEGENDS[S.legend];
        const img = $('#legendSayAvatar');
        if (img && L) setLegendAvatar(img, L.id);
        const text = S.legendSayText ||
            (L && L.quotes.start.length ? L.quotes.start[0] : '');
        $('#legendSayText').textContent = text;
        box.hidden = false;
    }

    function buildMiniBoard() {
        const b = $('#csMini');
        if (!b || b.dataset.built) return;
        let html = '';
        for (let r = 3; r >= 0; --r) {
            for (let f = 0; f < 4; ++f) {
                const dark = ((f + r) & 1) === 0;
                html += `<span class="cs-sq ${dark ? 'd' : 'l'}"></span>`;
            }
        }
        const piece = (c, r, file) =>
            `<span class="cs-pc" style="left:${c * 25}%;top:${(3 - r) * 25}%;` +
            `background-image:url('${file}')"></span>`;
        html += piece(1, 1, imgFor(E.WHITE * E.PAWN));
        html += piece(2, 2, imgFor(E.BLACK * E.KNIGHT));
        b.innerHTML = html;
        b.dataset.built = '1';
    }

    function typeText(el, text, ms, done) {
        el.textContent = '';
        let i = 0;
        clearInterval(typeText._t);
        typeText._t = setInterval(() => {
            el.textContent = text.slice(0, ++i);
            if (i >= text.length) {
                clearInterval(typeText._t);
                if (done) done();
            }
        }, ms);
    }

    // Своя анимированная заставка: прожектор, портрет, имя, цитата,
    // реплика и фрагмент доски. Без видео — текст всегда чёткий.
    function playCutscene(legendId, after) {
        if (legendId === 'ringo' && window.RZRingoIntro) {
            window.RZRingoIntro.play(after);
            return;
        }
        if (legendId === 'trollface' && window.RZTrollIntro) {
            window.RZTrollIntro.play(after);
            return;
        }
        if (legendId === 'arc-warden' && window.RZArcIntro) {
            window.RZArcIntro.play(after);
            return;
        }
        if (legendId === 'techies' && window.RZTechiesIntro) {
            window.RZTechiesIntro.play(after);
            return;
        }
        if (legendId === 'pucci' && window.RZPucciIntro) {
            window.RZPucciIntro.play(after);
            return;
        }
        const L = LEGENDS[legendId];
        if (!L || !L.introQuotes || !L.introQuotes.length) {
            if (after) after();
            return;
        }
        const pick = arr => arr[Math.floor(Math.random() * arr.length)];
        const line = pick(L.introQuotes);
        const say = (L.introSays && L.introSays.length) ? pick(L.introSays) : '';
        const box = $('#cutscene');
        const quote = '«' + line.text + '»';
        S.cutsceneAfter = after || null;
        S.cutsceneToken = (S.cutsceneToken || 0) + 1;
        const token = S.cutsceneToken;

        buildMiniBoard();
        setLegendAvatar($('#csPortrait'), legendId);
        $('#csMeta').textContent = L.meta;
        $('#csName').textContent = L.name;
        $('#csSource').textContent = line.source ? '— ' + line.source : '';
        $('#csSaid').textContent = say;
        const saidWrap = document.querySelector('.cs-said-wrap');
        if (saidWrap) saidWrap.hidden = !say || say === line.text;
        $('#csQuoteText').textContent = '';

        box.hidden = false;
        document.body.classList.add('intro-open');
        box.classList.remove('play', 'said', 'ending');
        void box.offsetWidth;
        box.classList.add('play');

        clearInterval(typeText._t);
        clearTimeout(playCutscene._t);
        setTimeout(() => {
            if (S.cutsceneToken !== token || box.hidden) return;
            typeText($('#csQuoteText'), quote, 24, () => {
                if (S.cutsceneToken === token) box.classList.add('said');
            });
        }, 1000);

        const total = 1000 + quote.length * 24 + 3800;
        playCutscene._t = setTimeout(() => {
            if (S.cutsceneToken === token) closeCutscene();
        }, Math.max(6500, total));
    }

    function closeCutscene() {
        const box = $('#cutscene');
        if (!box || box.hidden || box.classList.contains('ending')) return;
        box.classList.add('ending');
        clearInterval(typeText._t);
        clearTimeout(playCutscene._t);
        const token = S.cutsceneToken;
        setTimeout(() => {
            if (S.cutsceneToken !== token) return;
            box.hidden = true;
            document.body.classList.remove('intro-open');
            box.classList.remove('play', 'said', 'ending');
            const cb = S.cutsceneAfter;
            S.cutsceneAfter = null;
            if (cb) cb();
        }, 320);
    }

    function startLegends(id, withIntro) {
        const L = LEGENDS[id];
        if (!L) return;
        S.aiSetup = false;
        S.legend = id;
        S.mode = MODE.LEGENDS;
        const begin = () => {
            S.legendsGame = true;
            S.mode = MODE.LEGENDS;
            newGame();
            switchPanels();
            updateSeg();
            legendSay('start');
            renderLegendSay();
            if (id === 'jeffrey')
                setNotice('JEFFREY: каждые 3 ваших хода он забирает пешку и ставит её на 3-й ряд', 3800);
            if (id === 'ringo')
                setNotice('RINGO: Mandom дважды спасёт его от мата, отматывая 25 ходов', 4200);
            if (id === 'sunflower')
                setNotice('SUNFLOWER: каждые 15 секунд игры он получает солнце и покупает фигуры', 4200);
            if (id === 'techies')
                setNotice('TECHIES: три скрытые мины на пустых клетках. Одна ошибка — и фигуры нет', 4400);
        };
        if (withIntro && id !== 'ringo' && L.introQuotes &&
            L.introQuotes.length && !S.seenIntro[id]) {
            S.seenIntro[id] = true;
            playCutscene(id, begin);
        } else {
            begin();
        }
    }

    // --------------------------------------------------------
    //  ИИ
    // --------------------------------------------------------
    function maybeAI() {
        if (S.aiSetup || S.wheelOpen || S.mandomOpen || S.mineReveal) return;
        if (!vsComputer() || S.over || S.animating) return;
        if (isLegends() && !S.legendsGame) return;
        if (S.game.pos.side === S.humanColor) return;
        if (S.reviewPly >= 0) return;

        S.thinking = true;
        renderStatus();
        updateButtons();
        const gameRef = S.game;
        const movesLen = S.game.moves.length;
        // Компьютер «думает» по-человечески: пауза растёт с уровнем,
        // но остаётся в разумных пределах.
        const rating = Number(S.rating) || 1200;
        const base = isLegends() ? 950 : 600 + Math.min(650, rating / 5);
        const thinkMs = Math.round(base + Math.random() * 500);
        const startTurn = () => {
            // Позиция могла измениться (новая партия, отмена, сеть)
            if (S.over || !vsComputer() || S.game !== gameRef ||
                S.game.moves.length !== movesLen) {
                S.thinking = false;
                renderStatus();
                return;
            }
            let m;
            if (isLegends()) {
                if (S.legend === 'sunflower') {
                    updateSun();
                    sunflowerPlace();
                }
                const L = LEGENDS[S.legend];
                if (S.legend === 'mellstroy' && S.mellBoost)
                    m = E.chooseMove(S.game.pos, 5, 0);
                else
                    m = E.chooseMove(S.game.pos, L.depth, L.spread, L.style);
            } else {
                const cfg = aiConfig(S.rating);
                m = cfg.spread > 0
                    ? E.chooseMove(S.game.pos, cfg.depth, cfg.spread)
                    : E.findBestMove(S.game.pos, cfg.depth);
            }
            if (S.legend === 'techies' && m &&
                S.techMines.includes(m.to)) {
                const safe = E.legalMoves(S.game.pos)
                    .filter(x => !S.techMines.includes(x.to));
                if (safe.length)
                    m = safe[Math.floor(Math.random() * safe.length)];
            }
            S.thinking = false;
            if (m) applyMove(m);
            else renderStatus();
        };
        setTimeout(() => {
            // Ждём проверку на лазер, чтобы Levi не ходил
            // в позицию, из которой фигура сейчас исчезнет.
            const pending = S.leviCheck;
            S.leviCheck = null;
            if (pending && typeof pending.then === 'function') {
                pending.then(startTurn, startTurn);
            } else {
                startTurn();
            }
        }, thinkMs);
    }

    // --------------------------------------------------------
    //  Лазер Levi и Mittens за грубую ошибку игрока
    // --------------------------------------------------------
    function leviBlunderCandidate(before, mover, opts) {
        if (isNetGame() || (opts && opts.remote)) return false;
        if (S.mode !== MODE.LEGENDS || S.legend !== 'levi-mittens' ||
            !S.legendsGame || S.over) return false;
        return mover === S.humanColor;
    }

    async function leviBlunderCheck(before, m, ply) {
        if (!window.RZStockfish || !RZStockfish.supported) return false;
        const gameRef = S.game;
        try {
            const res = await sfGrade(before, m, ply);
            if (!res || res.grade !== E.G_BLUNDER) return false;
            if (S.over || S.game !== gameRef) return false;
            if (S.game.moves.length !== ply + 1 || S.game.moves[ply] !== m)
                return false;
            const pc = S.game.pos.board[m.to];
            if (!pc || E.ptype(pc) === E.KING) return false;
            const sq = m.to;
            await playLeviLaser(sq, () => {
                if (S.game === gameRef && !S.over) removeLeviPiece(sq, ply);
            });
            return true;
        } catch (e) {
            return false;
        }
    }

    function removeLeviPiece(sq, ply) {
        if (S.game.moves.length !== ply + 1) return;
        const pos = S.game.pos;
        const pc = pos.board[sq];
        if (!pc || E.ptype(pc) === E.KING) return;
        pos.board[sq] = 0;
        if (!(S.leviRemovals || []).some(r => r.ply === ply && r.sq === sq))
            S.leviRemovals.push({ ply, sq, piece: pc });
        render();
        renderMaterial();
        renderStatus();
        updateButtons();
        setNotice('Levi и Mittens испепелили фигуру', 2600);
    }

    function playLeviLaser(toSq, onHit, ownerColor) {
        const NS = 'http://www.w3.org/2000/svg';
        const board = $('#board');
        if (!board) { if (onHit) onHit(); return Promise.resolve(); }
        const boardRect = board.getBoundingClientRect();
        const legendColor = ownerColor || -S.humanColor;
        const topColor = S.flip ? E.WHITE : E.BLACK;
        const idx = legendColor === topColor ? 0 : 1;
        let anchor = $('#avatar' + idx);
        if (!anchor || !anchor.getBoundingClientRect().width)
            anchor = $('#legendSayAvatar');
        if (!anchor || !anchor.getBoundingClientRect().width) anchor = board;
        const a = anchor.getBoundingClientRect();
        const sx = a.left + a.width / 2;
        const sy = a.top + a.height * 0.42;
        const file = E.fileOf(toSq);
        const rank = E.rankOf(toSq);
        const df = S.flip ? 7 - file : file;
        const dr = S.flip ? rank : 7 - rank;
        const ex = boardRect.left + (df + 0.5) * boardRect.width / 8;
        const ey = boardRect.top + (dr + 0.5) * boardRect.height / 8;
        const dx = ex - sx, dy = ey - sy;
        const len = Math.max(1, Math.hypot(dx, dy));
        const px = -dy / len, py = dx / len;

        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'laser-overlay');
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');

        for (const off of [-4, 4]) {
            const x1 = sx + px * off, y1 = sy + py * off;
            const x2 = ex + px * off * 0.3, y2 = ey + py * off * 0.3;
            const g = document.createElementNS(NS, 'g');
            g.setAttribute('class', 'laser-beam');
            for (const cls of ['laser-glow', 'laser-core']) {
                const line = document.createElementNS(NS, 'line');
                line.setAttribute('x1', x1);
                line.setAttribute('y1', y1);
                line.setAttribute('x2', x2);
                line.setAttribute('y2', y2);
                line.setAttribute('class', cls + ' laser-line');
                line.style.strokeDasharray = String(len);
                line.style.strokeDashoffset = String(len);
                g.appendChild(line);
            }
            svg.appendChild(g);
        }

        document.body.appendChild(svg);
        if (anchor && anchor !== board) {
            anchor.classList.add('levi-laser-ava');
            setTimeout(() => anchor.classList.remove('levi-laser-ava'), 180);
        }
        try { SND.play('laser'); } catch (e) { /* звук не критичен */ }

        return new Promise(resolve => {
            setTimeout(() => {
                try { if (onHit) onHit(); } catch (e) { /* ignore */ }
            }, 40);
            setTimeout(() => {
                svg.remove();
                resolve();
            }, 180);
        });
    }

    // --------------------------------------------------------
    //  Колесо MELLSTROY
    // --------------------------------------------------------
    const wheelAudio = { ctx: null, master: null, tick: null, stop: null };

    function wheelTone(ctx, out, freq, at, dur, type, gain) {
        try {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, at);
            g.gain.setValueAtTime(0, at);
            g.gain.linearRampToValueAtTime(gain, at + .012);
            g.gain.exponentialRampToValueAtTime(.0001, at + dur);
            osc.connect(g);
            g.connect(out);
            osc.start(at);
            osc.stop(at + dur + .02);
        } catch (e) { /* звук не критичен */ }
    }

    function wheelAudioStop() {
        if (wheelAudio.tick) {
            clearTimeout(wheelAudio.tick);
            wheelAudio.tick = null;
        }
        if (wheelAudio.stop) {
            clearTimeout(wheelAudio.stop);
            wheelAudio.stop = null;
        }
        const m = wheelAudio.master;
        wheelAudio.master = null;
        if (m && wheelAudio.ctx) {
            try {
                const t = wheelAudio.ctx.currentTime;
                m.gain.cancelScheduledValues(t);
                m.gain.setTargetAtTime(.0001, t, .06);
            } catch (e) { /* ignore */ }
            setTimeout(() => {
                try { m.disconnect(); } catch (e) { /* ignore */ }
            }, 320);
        }
    }

    function wheelAudioStart(durationMs) {
        if (!CFG.settings.sound) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
            if (!wheelAudio.ctx) wheelAudio.ctx = new AC();
            const ctx = wheelAudio.ctx;
            if (ctx.state === 'suspended') ctx.resume().catch(() => {});
            wheelAudioStop();
            const master = ctx.createGain();
            master.gain.value = .55;
            master.connect(ctx.destination);
            wheelAudio.master = master;

            const t0 = ctx.currentTime + .03;
            const secs = durationMs / 1000;
            const notes = [392, 523.25, 659.25, 523.25,
                440, 587.33, 698.46, 587.33];
            const bass = [98, 98, 110, 110, 87.31, 87.31, 98, 98];
            const step = .17;
            let i = 0;
            for (let t = t0; t < t0 + secs - .12; t += step) {
                wheelTone(ctx, master, notes[i % notes.length],
                    t, step * .8, 'triangle', .04);
                if (i % 8 === 0) {
                    wheelTone(ctx, master, bass[(i / 8) % bass.length],
                        t, step * 7.4, 'sine', .055);
                }
                i++;
            }

            const startPerf = performance.now();
            const tick = () => {
                if (!wheelAudio.master) return;
                const elapsed = performance.now() - startPerf;
                if (elapsed >= durationMs - 100) return;
                const now = ctx.currentTime;
                try {
                    const osc = ctx.createOscillator();
                    const g = ctx.createGain();
                    osc.type = 'square';
                    osc.frequency.value = 1150 + Math.random() * 350;
                    g.gain.setValueAtTime(.05, now);
                    g.gain.exponentialRampToValueAtTime(.0001, now + .045);
                    osc.connect(g);
                    g.connect(master);
                    osc.start(now);
                    osc.stop(now + .05);
                } catch (e) { /* ignore */ }
                const p = Math.min(1, elapsed / durationMs);
                wheelAudio.tick = setTimeout(tick, 55 + p * p * 430);
            };
            tick();
            wheelAudio.stop = setTimeout(wheelAudioStop, durationMs + 150);
        } catch (e) { /* звук не критичен */ }
    }

    function wheelChime() {
        if (!CFG.settings.sound) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
            if (!wheelAudio.ctx) wheelAudio.ctx = new AC();
            const ctx = wheelAudio.ctx;
            if (ctx.state === 'suspended') ctx.resume().catch(() => {});
            const out = ctx.createGain();
            out.gain.value = .5;
            out.connect(ctx.destination);
            const t0 = ctx.currentTime + .02;
            [659.25, 880, 1046.5].forEach((f, i) => {
                wheelTone(ctx, out, f, t0 + i * .11, .28, 'triangle', .09);
            });
            setTimeout(() => {
                try { out.disconnect(); } catch (e) { /* ignore */ }
            }, 900);
        } catch (e) { /* звук не критичен */ }
    }

    function mellstroyBlunderCandidate(before, mover, opts) {
        if (isNetGame() || (opts && opts.remote)) return false;
        if (S.mode !== MODE.LEGENDS || S.legend !== 'mellstroy' ||
            !S.legendsGame || S.over) return false;
        return mover === S.humanColor;
    }

    async function mellstroyBlunderCheck(before, m, ply) {
        if (!window.RZStockfish || !RZStockfish.supported) return false;
        const gameRef = S.game;
        try {
            const res = await sfGrade(before, m, ply);
            if (!res || res.grade !== E.G_BLUNDER) return false;
            if (S.over || S.game !== gameRef) return false;
            if (S.game.moves.length !== ply + 1 || S.game.moves[ply] !== m)
                return false;
            await runMellstroyWheel(gameRef);
            return true;
        } catch (e) {
            return false;
        }
    }

    function mellstroyWheelPossible(idx) {
        const my = myColor(), opp = -my, pos = S.game.pos;
        let oppChange = 0, myPieces = 0, myNonPawn = 0;
        for (let sq = 0; sq < 64; ++sq) {
            const p = pos.board[sq];
            if (!p) continue;
            const c = E.colorOf(p), t = E.ptype(p);
            if (c === opp && t !== E.KING && t !== E.QUEEN) oppChange++;
            if (c === my && t !== E.KING) {
                myPieces++;
                if (t !== E.PAWN) myNonPawn++;
            }
        }
        switch (idx) {
            case 0: return oppChange > 0;
            case 1: return true;
            case 2: return !S.mellBoost;
            case 3: return true;
            case 4: return myPieces >= 2;
            case 5: return myNonPawn > 0;
        }
        return false;
    }

    function mellstroyEffectText(idx) {
        const texts = [
            '<b>♛ Все фигуры MELLSTROY стали ферзями!</b>',
            '<b>💀 Поражение.</b> Колесо не на вашей стороне.',
            '<b>⚡ MELLSTROY получает 3000 Elo до конца партии.</b>' +
                '<span class="wheel-quote">«Я УЖЕ КРАСНЫЙ, КУЛЬТУРНО НЕ ПОЛУЧИТСЯ НАХУЙ!»</span>',
            '<b>⏭ Вы пропускаете 3 хода.</b>',
            '<b>✂ У вас исчезают 2 фигуры.</b>',
            '<b>♟ Все ваши фигуры стали пешками.</b>'
        ];
        return texts[idx] || '';
    }

    function shuffleArray(a) {
        for (let i = a.length - 1; i > 0; --i) {
            const j = Math.floor(Math.random() * (i + 1));
            const t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
    }

    function applyMellstroyEffect(idx) {
        if (S.over) return;
        const pos = S.game.pos;
        const my = myColor();
        const opp = -my;
        if (idx === 0) {
            for (let sq = 0; sq < 64; ++sq) {
                const p = pos.board[sq];
                if (!p || E.colorOf(p) !== opp) continue;
                const t = E.ptype(p);
                if (t === E.KING || t === E.QUEEN) continue;
                pos.board[sq] = opp * E.QUEEN;
            }
        } else if (idx === 1) {
            endGame(opp, 'Колесо MELLSTROY: поражение');
            return;
        } else if (idx === 2) {
            S.mellBoost = true;
            S.mellQuoteLock = performance.now() + 6000;
            S.legendSayText =
                'Я УЖЕ КРАСНЫЙ, КУЛЬТУРНО НЕ ПОЛУЧИТСЯ НАХУЙ!';
        } else if (idx === 3) {
            S.skipTurns = 3;
        } else if (idx === 4) {
            const list = [];
            for (let sq = 0; sq < 64; ++sq) {
                const p = pos.board[sq];
                if (p && E.colorOf(p) === my && E.ptype(p) !== E.KING)
                    list.push(sq);
            }
            shuffleArray(list);
            for (let i = 0; i < Math.min(2, list.length); ++i)
                pos.board[list[i]] = 0;
        } else if (idx === 5) {
            for (let sq = 0; sq < 64; ++sq) {
                const p = pos.board[sq];
                if (!p || E.colorOf(p) !== my) continue;
                const t = E.ptype(p);
                if (t === E.KING || t === E.PAWN) continue;
                pos.board[sq] = my * E.PAWN;
            }
        }
        refreshLegal();
        render();
        renderMaterial();
        renderStatus();
        renderLegendSay();
        updateButtons();
        updateEvalBar();
    }

    function hideMellstroyWheel() {
        wheelAudioStop();
        const wasOpen = S.wheelOpen;
        S.wheelToken = (S.wheelToken || 0) + 1;
        S.wheelOpen = false;
        const overlay = $('#wheelOverlay');
        if (overlay) {
            overlay.classList.remove('open');
            overlay.hidden = true;
        }
        const disc = $('#wheelDisc');
        if (disc) {
            disc.style.transition = 'none';
            disc.style.transform = 'rotate(0deg)';
        }
        if (wasOpen && !S.over) {
            S.clockRun = !!S.wheelClockWasRun;
            S.clockStamp = performance.now();
            updateClocks();
        }
    }

    async function spinMellstroyWheel(idx, sectors, spinMs, turns, title) {
        const overlay = $('#wheelOverlay');
        const disc = $('#wheelDisc');
        const result = $('#wheelResult');
        const titleEl = $('#wheelTitle');
        if (!overlay || !disc || !result) return null;

        const token = (S.wheelToken || 0) + 1;
        S.wheelToken = token;
        S.wheelOpen = true;
        S.wheelClockWasRun = S.clockRun;
        S.clockRun = false;
        S.clockStamp = performance.now();
        updateClocks();
        const movesLen = S.game.moves.length;

        if (titleEl) titleEl.textContent = title;
        overlay.hidden = false;
        result.textContent = 'Крутим…';
        disc.classList.toggle('two', sectors === 2);
        requestAnimationFrame(() => overlay.classList.add('open'));
        disc.style.transition = 'none';
        disc.style.transform = 'rotate(0deg)';
        void disc.offsetWidth;
        disc.style.transition =
            'transform ' + (spinMs / 1000) + 's cubic-bezier(.08, .72, .1, 1)';
        const step = 360 / sectors;
        const target = -(idx * step + step / 2) + 360 * turns;
        requestAnimationFrame(() => {
            disc.style.transform = 'rotate(' + target + 'deg)';
        });
        wheelAudioStart(spinMs);

        await new Promise(r => setTimeout(r, spinMs + 200));
        if (S.wheelToken !== token || !S.wheelOpen) return null;
        if (S.game.moves.length !== movesLen) {
            hideMellstroyWheel();
            return null;
        }
        wheelAudioStop();
        wheelChime();
        return token;
    }

    async function runMellstroyWheel(gameRef) {
        let idx = -1;
        for (let i = 0; i < 80; ++i) {
            const c = Math.floor(Math.random() * 6);
            if (mellstroyWheelPossible(c)) { idx = c; break; }
        }
        if (idx < 0) idx = 1;

        const token = await spinMellstroyWheel(idx, 6, 6000, 6,
            'Колесо MELLSTROY');
        if (!token) return;
        if (S.game !== gameRef || S.over) {
            hideMellstroyWheel();
            return;
        }
        const result = $('#wheelResult');
        if (result) result.innerHTML = mellstroyEffectText(idx);
        applyMellstroyEffect(idx);
        await new Promise(r => setTimeout(r, 1600));
        if (S.wheelToken !== token) return;
        hideMellstroyWheel();
    }

    // Двухсекторный жребий: включить большое колесо или нет.
    async function runMellstroyChoiceWheel() {
        const idx = Math.random() < .5 ? 0 : 1;
        const token = await spinMellstroyWheel(idx, 2, 4600, 5,
            'Колесо MELLSTROY · жребий');
        if (!token) return null;
        const result = $('#wheelResult');
        if (result) {
            result.innerHTML = idx === 0
                ? '<b>🎡 Да!</b> Запускаем большое колесо…'
                : '<b>🚫 Нет.</b> Большое колесо появится после первой грубой ошибки.';
        }
        await new Promise(r => setTimeout(r, 1900));
        if (S.wheelToken !== token) return null;
        hideMellstroyWheel();
        return idx === 0;
    }

    async function maybeMellstroyGameWheel() {
        if (S.mode !== MODE.LEGENDS || S.legend !== 'mellstroy' ||
            !S.legendsGame || S.over) return;
        const enabled = await runMellstroyChoiceWheel();
        if (enabled === null) return;
        if (enabled && !S.over) await runMellstroyWheel(S.game);
        if (S.over) return;
        if (!applyMellstroySkip()) maybeAI();
    }

    // --------------------------------------------------------
    //  Троллинг Trollface: один раз делает случайный ход за игрока
    // --------------------------------------------------------
    function trollfaceReady() {
        if (S.mode !== MODE.LEGENDS || S.legend !== 'trollface' ||
            !S.legendsGame || S.over || S.trollPending)
            return false;
        if (!vsComputer() || S.game.pos.side !== S.humanColor) return false;
        if (S.game.moves.length - (S.trollLastPly || 0) < 7) return false;
        if (S.animating || S.wheelOpen || S.mandomOpen || S.reviewPly >= 0)
            return false;
        const promo = $('#promo');
        if (promo && !promo.hidden) return false;
        return true;
    }

    function showTrollFlash() {
        const el = $('#trollFlash');
        if (!el) return;
        el.hidden = false;
        el.classList.remove('on');
        void el.offsetWidth;
        el.classList.add('on');
        clearTimeout(showTrollFlash._t);
        showTrollFlash._t = setTimeout(() => {
            el.classList.remove('on');
            el.hidden = true;
        }, 980);
    }

    function maybeTrollfaceTroll() {
        if (!trollfaceReady()) return;
        const gameRef = S.game;
        const ply = S.game.moves.length;
        const token = S.trollToken;
        S.trollPending = true;
        setTimeout(() => {
            if (token !== S.trollToken) return;
            if (S.over || S.game !== gameRef || S.game.moves.length !== ply ||
                S.game.pos.side !== S.humanColor || S.animating ||
                S.wheelOpen || S.mandomOpen || S.reviewPly >= 0) {
                S.trollPending = false;
                return;
            }
            const promo = $('#promo');
            if (promo && !promo.hidden) { S.trollPending = false; return; }
            const moves = E.legalMoves(S.game.pos);
            if (!moves.length) { S.trollPending = false; return; }
            const pick = moves[Math.floor(Math.random() * moves.length)];
            SND.play('troll');
            showTrollFlash();
            setTimeout(() => {
                if (token !== S.trollToken) return;
                S.trollPending = false;
                if (S.over || S.game !== gameRef || S.game.moves.length !== ply ||
                    S.game.pos.side !== S.humanColor) return;
                S.trollLastPly = S.game.moves.length;
                S.selected = -1;
                S.legal = [];
                S.hintFrom = S.hintTo = -1;
                applyMove(pick);
                S.trollLastPly = S.game.moves.length;
                setNotice('Тролльфейс сделал ход за вас. Проблема?', 3200);
                if (LEGENDS[S.legend]) legendSay('move');
            }, 700);
        }, 450);
    }

    function closeDuelPane() {
        const pane = $('#duelPane');
        const frame = $('#duelFrame');
        const restore = $('#duelRestore');
        if (pane) pane.hidden = true;
        if (restore) restore.hidden = true;
        if (frame) frame.src = 'about:blank';
    }

    function setDuelVisible(show) {
        const pane = $('#duelPane');
        const restore = $('#duelRestore');
        if (!pane) return;
        pane.hidden = !show;
        if (restore) restore.hidden = show || !S.duelActive;
    }

    function swappedDuelFen() {
        const pos = E.clonePosition(S.game.pos);
        const board = new Array(64).fill(0);
        for (let sq = 0; sq < 64; ++sq) {
            const p = pos.board[sq];
            if (!p) continue;
            board[E.sqOf(E.fileOf(sq), 7 - E.rankOf(sq))] = -p;
        }
        pos.board = board;
        pos.side = S.humanColor;
        pos.ep = -1;
        let c = 0;
        if (pos.castle & E.CASTLE_WK) c |= E.CASTLE_BK;
        if (pos.castle & E.CASTLE_WQ) c |= E.CASTLE_BQ;
        if (pos.castle & E.CASTLE_BK) c |= E.CASTLE_WK;
        if (pos.castle & E.CASTLE_BQ) c |= E.CASTLE_WQ;
        pos.castle = c;
        return E.toFEN(pos);
    }

    function mainBoardPoints(result) {
        if (result === 2) return 0.5;
        if (result === S.humanColor) return 1;
        if (result === -S.humanColor) return 0;
        return 0.5;
    }

    function duelBoardPoints(result) {
        if (result > 0) return 1;
        if (result < 0) return 0;
        return 0.5;
    }

    function pointsLabel(v) {
        if (v == null) return '—';
        return v === 1 ? '1' : v === 0.5 ? '½' : '0';
    }

    function updateDuelScore() {
        const el = $('#duelScore');
        if (!el) return;
        const m = S.duelMainResult == null ? null : mainBoardPoints(S.duelMainResult);
        const d = S.duelResult == null ? null : duelBoardPoints(S.duelResult);
        el.textContent = pointsLabel(m) + ' : ' + pointsLabel(d);
    }

    function maybeFinishDuel() {
        if (!S.duelActive || S.duelFinal) return;
        if (S.duelResult == null || S.duelMainResult == null) return;
        const total = mainBoardPoints(S.duelMainResult) +
            duelBoardPoints(S.duelResult);
        const final = total > 1 ? S.humanColor
            : total < 1 ? -S.humanColor : 2;
        S.duelFinal = true;
        S.over = true;
        S.result = final;
        S.overText = 'Раздвоение: доска 1 — ' +
            pointsLabel(mainBoardPoints(S.duelMainResult)) +
            ', доска 2 — ' + pointsLabel(duelBoardPoints(S.duelResult)) +
            '. ' + (final === 2 ? 'Ничья по сумме.'
                : final === S.humanColor ? 'Победа по сумме.'
                : 'Поражение по сумме.');
        S.clockRun = false;
        S.thinking = false;
        S.selected = -1;
        S.premove = null;
        S.rDrag = null;
        S.annotations = [];
        if (final === S.humanColor) SND.play('win');
        else if (final === -S.humanColor) SND.play('lose');
        else SND.play('draw');
        if (isLegends() && S.legendsGame) {
            if (final === S.humanColor) legendSay('lose');
            else if (final === -S.humanColor) legendSay('win');
            else legendSay('draw');
        }
        updateButtons();
        render();
        renderBanner();
        recordAccountGame(final);
        scheduleSilentReview();
    }

    function onDuelMessage(ev) {
        if (!S.duelActive || !ev.data || ev.data.type !== 'duel-result')
            return;
        const frame = $('#duelFrame');
        if (frame && ev.source !== frame.contentWindow) return;
        S.duelResult = Number(ev.data.result) || 0;
        updateDuelScore();
        if (S.duelMainResult == null) {
            setNotice(S.duelResult > 0
                ? 'Вторая доска: победа'
                : S.duelResult < 0 ? 'Вторая доска: поражение'
                : 'Вторая доска: ничья', 3200);
        }
        maybeFinishDuel();
    }

    function startDuel() {
        if (!isLegends() || !S.legendsGame || S.legend !== 'arc-warden' ||
            S.over || S.duelActive || S.duelUsed) return;
        S.duelActive = true;
        S.duelUsed = true;
        S.duelResult = null;
        S.duelMainResult = null;
        S.duelMainText = '';
        S.duelFinal = false;
        S.duelToken = (S.duelToken || 0) + 1;
        const mine = S.humanColor === E.WHITE ? S.clockMsW : S.clockMsB;
        const theirs = S.humanColor === E.WHITE ? S.clockMsB : S.clockMsW;
        const human2 = -S.humanColor;
        const url = 'duel.html?fen=' + encodeURIComponent(swappedDuelFen()) +
            '&human=' + (human2 === E.BLACK ? 'b' : 'w') +
            '&myms=' + Math.max(1000, Math.round(mine)) +
            '&oppms=' + Math.max(1000, Math.round(theirs)) +
            '&opp=' + encodeURIComponent('Arc Warden') +
            '&t=' + Date.now();
        const frame = $('#duelFrame');
        if (frame) frame.src = url;
        S.duelFrame = frame;
        $('#duelPane').hidden = false;
        $('#duelRestore').hidden = true;
        updateDuelScore();
        updateButtons();
        setNotice('Раздвоение: вторая доска открыта', 3200);
    }

    function maybeTechiesMines() {
        if (S.mode !== MODE.LEGENDS || S.legend !== 'techies' ||
            !S.legendsGame || S.techMinesDone || S.over) return;
        if (S.game.moves.length < 4) return;
        const pos = S.game.pos;
        const ai = -S.humanColor;
        const rMin = ai === E.WHITE ? 0 : 4;
        const rMax = ai === E.WHITE ? 3 : 7;
        const empty = [];
        for (let sq = 0; sq < 64; ++sq) {
            if (pos.board[sq]) continue;
            const r = E.rankOf(sq);
            if (r < rMin || r > rMax) continue;
            empty.push(sq);
        }
        if (!empty.length) { S.techMinesDone = true; return; }
        for (let i = empty.length - 1; i > 0; --i) {
            const j = Math.floor(Math.random() * (i + 1));
            const t = empty[i]; empty[i] = empty[j]; empty[j] = t;
        }
        S.techMines = empty.slice(0, 3);
        S.techMinesDone = true;
        setNotice('Techies заминировал три клетки', 3600);
        legendSay('move');
    }

    function startMineReveal(sq, opts) {
        opts = opts || {};
        if (S.mineReveal && S.mineReveal.sq === sq) return;
        const token = (S.mineToken || 0) + 1;
        S.mineToken = token;
        S.mineClockWasRun = S.clockRun;
        S.clockRun = false;
        S.thinking = false;
        S.selected = -1;
        S.legal = [];
        S.mineReveal = { sq, boom: false, token };
        SND.play('mine-arm');
        renderMarks();
        setNotice('Мина!', 1400);
        setTimeout(() => {
            if (S.mineToken !== token || !S.mineReveal) return;
            SND.play('mine-boom');
            S.mineReveal = { sq, boom: true, token };
            const board = $('#board');
            if (board) {
                board.classList.add('mine-shake');
                setTimeout(() => board.classList.remove('mine-shake'), 520);
            }
            const pc = S.game.pos.board[sq];
            if (pc && E.ptype(pc) !== E.KING) S.game.pos.board[sq] = 0;
            if (opts.net) netSendBurst('MINE_HIT', sq + '|0', 3);
            refreshLegal();
            render();
            renderMaterial();
            renderStatus();
            updateButtons();
            setTimeout(() => {
                if (S.mineToken !== token) return;
                S.mineReveal = null;
                S.clockRun = S.mineClockWasRun && !S.over;
                S.clockStamp = performance.now();
                S.mineClockWasRun = false;
                renderMarks();
                if (!S.over && vsComputer() &&
                    S.game.pos.side !== S.humanColor) maybeAI();
            }, 480);
        }, 1000);
    }

    function techiesMineHit(mover, m) {
        if (S.mode !== MODE.LEGENDS || S.legend !== 'techies' ||
            !S.legendsGame || mover !== S.humanColor) return false;
        const idx = S.techMines.indexOf(m.to);
        if (idx < 0) return false;
        S.techMines.splice(idx, 1);
        startMineReveal(m.to);
        return true;
    }

    function applyMoonRotation(angle) {
        S.moonAngle = ((Number(angle) || 0) % 360 + 360) % 360;
        const board = $('#board');
        if (!board) return;
        if (!S.moonAngle) {
            board.style.transform = '';
            document.body.classList.remove('moon-rotated');
            return;
        }
        const scale = (S.moonAngle % 90) === 45 ? 0.70710678 : 1;
        board.style.transform = 'rotate(' + S.moonAngle +
            'deg) scale(' + scale + ')';
        document.body.classList.add('moon-rotated');
    }

    function pucciOwnerColor() {
        if (S.mode === MODE.LEGENDS && S.legend === 'pucci' && S.legendsGame)
            return -S.humanColor;
        if (isNetGame() && S.onlineGame) {
            if (S.netAbilityMe === 'pucci') return S.onlineColor;
            if (S.netAbilityOpp === 'pucci') return -S.onlineColor;
        }
        return 0;
    }

    function setMihUses(n) {
        S.mihUses = Math.max(0, Math.min(2, Number(n) || 0));
        S.mihOwner = S.mihUses ? pucciOwnerColor() : 0;
    }

    function maybePucciAbilities() {
        if (S.mode !== MODE.LEGENDS || S.legend !== 'pucci' ||
            !S.legendsGame || S.over) return;
        const ply = S.game.moves.length;
        if (S.moonUses < 2) {
            const at = [6, 14][S.moonUses];
            if (ply >= at) {
                S.moonUses++;
                applyMoonRotation(S.moonAngle + 90);
                setNotice('C-MOON: доска повернулась на 90°', 3200);
                legendSay('move');
            }
        }
        if (S.mihUses < 2) {
            const at = [8, 16][S.mihUses];
            if (ply >= at) {
                S.mihUses++;
                S.mihOwner = -S.humanColor;
                setNotice('Made in Heaven: время ускорено ×' +
                    Math.pow(2, S.mihUses), 3200);
                legendSay('move');
            }
        }
    }

    function netUseMoon() {
        if (!isNetGame() || !S.onlineGame || S.over) return;
        if (S.netAbilityMe !== 'pucci' || S.moonUses >= 2) return;
        S.moonUses++;
        applyMoonRotation(S.moonAngle + 90);
        netSendBurst('CMOON', S.moonAngle + '|' + S.moonUses, 5);
        setNotice('C-MOON: доска повернулась на 90°', 3000);
        updateButtons();
    }

    function netUseMih() {
        if (!isNetGame() || !S.onlineGame || S.over) return;
        if (S.netAbilityMe !== 'pucci' || S.mihUses >= 2) return;
        S.mihUses++;
        S.mihOwner = S.onlineColor;
        netSendBurst('MIH', String(S.mihUses), 5);
        setNotice('Made in Heaven: время соперника ×' +
            Math.pow(2, S.mihUses), 3000);
        updateButtons();
    }

    function applyMellstroySkip() {
        if (!S.skipTurns || S.over || S.animating) return false;
        if (S.reviewPly >= 0) return false;
        if (S.game.pos.side !== myColor()) return false;
        if (E.inCheck(S.game.pos, myColor())) {
            S.skipTurns = 0;
            setNotice('MELLSTROY: пропуск сгорел — шах', 2600);
            return false;
        }
        S.skipTurns--;
        S.premove = null;
        S.selected = -1;
        S.legal = [];
        S.game.pos.side = -S.game.pos.side;
        S.game.pos.ep = 0;
        S.game.pos.halfmove++;
        S.clockStamp = performance.now();
        refreshLegal();
        render();
        renderStatus();
        setNotice(S.skipTurns > 0
            ? 'MELLSTROY: ход пропущен, осталось ' + S.skipTurns
            : 'MELLSTROY: три хода пропущены', 2300);
        setTimeout(() => { if (!S.over) maybeAI(); }, 140);
        return true;
    }

    // --------------------------------------------------------
    //  JEFFREY: забирает пешку после каждых трёх ходов игрока
    // --------------------------------------------------------
    function humanMovesPlayed() {
        const start = S.humanColor === E.WHITE ? 0 : 1;
        const len = S.game.moves.length;
        if (len <= start) return 0;
        return Math.floor((len - start + 1) / 2);
    }

    function jeffreyStealCandidate(before, mover, opts) {
        if (isNetGame() || (opts && opts.remote)) return false;
        if (S.mode !== MODE.LEGENDS || S.legend !== 'jeffrey' ||
            !S.legendsGame || S.over) return false;
        if (mover !== S.humanColor) return false;
        const n = humanMovesPlayed();
        if (n <= 0 || n % 3 !== 0) return false;
        return !S.jeffSteals.some(r => r.ply === S.game.moves.length);
    }

    function jeffStealSound() {
        if (!CFG.settings.sound) return;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        try {
            if (!wheelAudio.ctx) wheelAudio.ctx = new AC();
            const ctx = wheelAudio.ctx;
            if (ctx.state === 'suspended') ctx.resume().catch(() => {});
            const out = ctx.createGain();
            out.gain.value = .55;
            out.connect(ctx.destination);
            const t0 = ctx.currentTime + .02;
            wheelTone(ctx, out, 392, t0, .18, 'triangle', .08);
            wheelTone(ctx, out, 311.13, t0 + .09, .2, 'triangle', .075);
            wheelTone(ctx, out, 233.08, t0 + .18, .32, 'sine', .07);
            setTimeout(() => {
                try { out.disconnect(); } catch (e) { /* ignore */ }
            }, 900);
        } catch (e) { /* звук не критичен */ }
    }

    function jeffDistToPieces(pos, sq, opp) {
        const f = E.fileOf(sq), r = E.rankOf(sq);
        let best = 99;
        for (let s = 0; s < 64; ++s) {
            const p = pos.board[s];
            if (!p || E.colorOf(p) !== opp) continue;
            const d = Math.max(Math.abs(f - E.fileOf(s)),
                Math.abs(r - E.rankOf(s)));
            if (d < best) best = d;
        }
        return best;
    }

    function animateJeffSteal(fromSq, toSq, piece, oppPiece) {
        if (!CFG.settings.anim) return Promise.resolve();
        const layer = $('#ghost');
        if (!layer) return Promise.resolve();
        const a = viewDisplay(fromSq);
        const b = viewDisplay(toSq);
        const ghost = document.createElement('div');
        ghost.className = 'jeff-ghost';
        ghost.style.left = (a.col * 12.5) + '%';
        ghost.style.top = (a.row * 12.5) + '%';
        ghost.style.backgroundImage = `url('${imgFor(piece)}')`;
        const hand = document.createElement('div');
        hand.className = 'jeff-hand';
        hand.style.left = (a.col * 12.5) + '%';
        hand.style.top = (a.row * 12.5) + '%';
        const orig = document.querySelector(
            `#pieces .piece[data-sq="${fromSq}"]`);
        if (orig) orig.style.opacity = '0';
        layer.appendChild(ghost);
        layer.appendChild(hand);
        void ghost.offsetWidth;
        const left = (b.col * 12.5) + '%';
        const top = (b.row * 12.5) + '%';
        ghost.style.left = left;
        ghost.style.top = top;
        hand.style.left = left;
        hand.style.top = top;
        ghost.style.opacity = '0';
        hand.style.opacity = '0';
        setTimeout(() => {
            ghost.style.backgroundImage = `url('${imgFor(oppPiece)}')`;
        }, 1700);
        return new Promise(resolve => {
            setTimeout(() => {
                ghost.remove();
                hand.remove();
                resolve();
            }, 2650);
        });
    }

    async function jeffreySteal(before, m, ply) {
        const gameRef = S.game;
        const plyNow = S.game.moves.length;
        const my = S.humanColor;
        const opp = -my;
        const pos = S.game.pos;
        const combos = [];
        for (let fromSq = 0; fromSq < 64; ++fromSq) {
            if (pos.board[fromSq] !== my * E.PAWN) continue;
            for (let toSq = 0; toSq < 64; ++toSq) {
                if (pos.board[toSq]) continue;
                // Только третий ряд от стороны Jeffrey: у чёрных это
                // 6-я горизонталь, у белых — 3-я.
                if (E.rankOf(toSq) !== (opp === E.BLACK ? 5 : 2))
                    continue;
                pos.board[fromSq] = 0;
                pos.board[toSq] = opp * E.PAWN;
                const bad = E.inCheck(pos, my);
                pos.board[toSq] = 0;
                pos.board[fromSq] = my * E.PAWN;
                if (bad) continue;
                combos.push({
                    from: fromSq,
                    to: toSq,
                    dist: jeffDistToPieces(pos, toSq, opp)
                });
            }
        }
        if (!combos.length) return false;

        let minDist = 99;
        for (const c of combos) if (c.dist < minDist) minDist = c.dist;
        const near = combos.filter(c => c.dist <= minDist + 1);
        const pick = near[Math.floor(Math.random() * near.length)];
        const record = {
            ply: plyNow,
            from: pick.from,
            to: pick.to,
            piece: my * E.PAWN,
            stolen: opp * E.PAWN
        };
        S.jeffSteals.push(record);
        jeffStealSound();
        const laughMs = CFG.settings.anim ? 2500 : 900;
        const laughNode = SND.playFor('laugh', laughMs);
        await animateJeffSteal(pick.from, pick.to, record.piece, record.stolen);

        // Партию могли отменить, начать заново или закончить.
        if (S.game !== gameRef || S.game.moves.length !== plyNow || S.over) {
            SND.stop(laughNode);
            const i = S.jeffSteals.indexOf(record);
            if (i >= 0) S.jeffSteals.splice(i, 1);
            render();
            return false;
        }

        pos.board[pick.from] = 0;
        pos.board[pick.to] = opp * E.PAWN;
        pos.ep = -1;
        pos.halfmove = 0;
        refreshLegal();
        render();
        renderMaterial();
        renderStatus();
        updateEvalBar();
        S.legendSayText = 'Спасибо. Пешка мне пригодится.';
        renderLegendSay();
        setNotice('JEFFREY забрал вашу пешку', 2600);

        const status = E.gameStatus(S.game);
        if (status === E.Status.CHECKMATE) {
            const winner = -S.game.pos.side;
            endGame(winner, 'Мат! Победили ' +
                (winner === E.WHITE ? 'белые' : 'чёрные'));
        } else if (status === E.Status.STALEMATE) {
            finishDraw('Пат — ничья');
        } else if (status === E.Status.DRAW50) {
            finishDraw('Ничья: правило 50 ходов');
        } else if (status === E.Status.DRAW_MATERIAL) {
            finishDraw('Ничья: недостаточно материала');
        } else if (status === E.Status.DRAW_REPETITION) {
            finishDraw('Ничья: повторение позиции');
        }
        return true;
    }

    // --------------------------------------------------------
    //  SUNFLOWER: солнце, покупка и выставление фигур
    // --------------------------------------------------------
    function updateSun() {
        if (!(isLegends() && S.legend === 'sunflower' && S.legendsGame) ||
            S.over || !S.sunStartTotal) return;
        const elapsed = Math.max(0,
            S.sunStartTotal - (S.clockMsW + S.clockMsB));
        const earned = Math.floor(elapsed / 15000);
        if (earned <= S.sunSeen) return;
        const gain = earned - S.sunSeen;
        S.sunSeen = earned;
        const before = S.sunBank;
        S.sunBank = Math.min(10, S.sunBank + gain);
        if (S.sunBank > before) {
            for (let i = 0; i < Math.min(3, gain); ++i) showSunGain();
            renderSunChip();
        }
    }

    function renderSunChip() {
        const chip = $('#sunCardChip');
        if (!chip) return;
        const count = $('#sunCardCount');
        if (count) count.textContent = S.sunBank;
        if (!(isLegends() && S.legend === 'sunflower' && S.legendsGame))
            chip.hidden = true;
    }

    function showSunGain() {
        const chip = $('#sunCardChip');
        if (!chip || chip.hidden) return;
        chip.classList.remove('gain');
        void chip.offsetWidth;
        chip.classList.add('gain');
        setTimeout(() => chip.classList.remove('gain'), 700);
        const fx = document.createElement('span');
        fx.className = 'sun-fall';
        fx.textContent = '+1 ☀';
        chip.appendChild(fx);
        setTimeout(() => fx.remove(), 950);
    }

    function guestPieceName(type) {
        if (type === E.PAWN) return 'пешку';
        if (type === E.KNIGHT) return 'коня';
        if (type === E.BISHOP) return 'слона';
        if (type === E.ROOK) return 'ладью';
        if (type === E.QUEEN) return 'ферзя';
        return 'фигуру';
    }

    function sunPlaceGlow(sq) {
        const layer = $('#ghost');
        if (!layer) return;
        const d = viewDisplay(sq);
        const el = document.createElement('div');
        el.className = 'sun-place';
        el.style.left = (d.col * 12.5) + '%';
        el.style.top = (d.row * 12.5) + '%';
        layer.appendChild(el);
        setTimeout(() => el.remove(), 850);
    }

    function sunflowerPlace() {
        if (!(isLegends() && S.legend === 'sunflower' && S.legendsGame) ||
            S.over || S.sunBank <= 0) return false;
        const ai = S.game.pos.side;
        if (E.inCheck(S.game.pos, ai)) return false;
        const human = -ai;
        const costs = [
            [E.QUEEN, 5], [E.ROOK, 4], [E.BISHOP, 3],
            [E.KNIGHT, 2], [E.PAWN, 1]
        ];
        const choice = costs.find(([type, cost]) => cost <= S.sunBank);
        if (!choice) return false;
        const type = choice[0], cost = choice[1];
        const lastRank = ai === E.BLACK ? 7 : 0;
        const penultRank = ai === E.BLACK ? 6 : 1;
        const ranks = type === E.PAWN
            ? [penultRank] : [lastRank, penultRank];
        const candidates = [];
        for (const rank of ranks) {
            for (let file = 0; file < 8; ++file) {
                const sq = E.sqOf(file, rank);
                if (S.game.pos.board[sq]) continue;
                S.game.pos.board[sq] = ai * type;
                const bad = E.inCheck(S.game.pos, human) ||
                    E.inCheck(S.game.pos, ai);
                S.game.pos.board[sq] = 0;
                if (!bad) candidates.push(sq);
            }
        }
        if (!candidates.length) return false;
        const sq = candidates[Math.floor(Math.random() * candidates.length)];
        S.game.pos.board[sq] = ai * type;
        S.sunBank -= cost;
        S.sunPlacements.push({
            ply: S.game.moves.length, sq, piece: ai * type, cost
        });
        refreshLegal();
        render();
        renderSunChip();
        sunPlaceGlow(sq);
        setNotice('Sunflower выставил ' + guestPieceName(type) +
            ' за ' + cost + ' ☀', 2800);
        return true;
    }

    // --------------------------------------------------------
    //  MANDOM: Ringo отматывает время и спасается от мата
    // --------------------------------------------------------
    function ringoMandomCandidate(winner) {
        return S.mode === MODE.LEGENDS && S.legend === 'ringo' &&
            S.legendsGame && !S.over && S.mandomSaves > 0 &&
            winner === S.humanColor;
    }

    function hideMandom() {
        const wasOpen = S.mandomOpen;
        S.mandomToken = (S.mandomToken || 0) + 1;
        S.mandomOpen = false;
        const overlay = $('#mandomOverlay');
        if (overlay) {
            overlay.classList.remove('open');
            overlay.hidden = true;
        }
        if (wasOpen && !S.over) {
            S.clockRun = !!S.mandomClockWasRun;
            S.clockStamp = performance.now();
            updateClocks();
        }
    }

    function moveWord(n) {
        const a = n % 10, b = n % 100;
        if (a === 1 && b !== 11) return 'ход';
        if (a >= 2 && a <= 4 && !(b >= 12 && b <= 14)) return 'хода';
        return 'ходов';
    }

    function ghostMove(from, to, piece, duration) {
        return new Promise(resolve => {
            if (!CFG.settings.anim || !piece) {
                resolve();
                return;
            }
            animateGhost(from, to, piece, duration, resolve);
        });
    }

    function mandomReturnGlow(sq) {
        if (sq < 0 || sq > 63) return;
        const layer = $('#ghost');
        if (!layer) return;
        const d = viewDisplay(sq);
        const el = document.createElement('div');
        el.className = 'mandom-return';
        el.style.left = (d.col * 12.5) + '%';
        el.style.top = (d.row * 12.5) + '%';
        layer.appendChild(el);
        setTimeout(() => el.remove(), 750);
    }

    async function runMandom(winner) {
        const gameRef = S.game;
        const token = (S.mandomToken || 0) + 1;
        S.mandomToken = token;
        S.mandomOpen = true;
        S.mandomClockWasRun = S.clockRun;
        S.clockRun = false;
        S.clockStamp = performance.now();
        updateClocks();
        S.mandomSaves--;
        const savesLeft = S.mandomSaves;

        const overlay = $('#mandomOverlay');
        const result = $('#mandomResult');
        if (!overlay || !result) {
            hideMandom();
            return;
        }
        overlay.hidden = false;
        result.innerHTML = 'Время назад…';
        requestAnimationFrame(() => overlay.classList.add('open'));
        SND.play('mandom');

        await new Promise(r => setTimeout(r, 2100));
        if (S.mandomToken !== token || S.game !== gameRef) return;

        const total = S.game.moves.length;
        const back = Math.min(50, total);
        const target = total - back;
        overlay.classList.add('rewinding');
        if (result) result.innerHTML = 'Отматываем время…';
        S.gradeSq = -1;
        S.lastGrade = E.G_NONE;
        const stepMs = 80;
        for (let i = 0; i < back; ++i) {
            if (S.mandomToken !== token || S.game !== gameRef) return;
            const m = S.game.moves[S.game.moves.length - 1];
            if (!m) break;
            const mover = -S.game.pos.side;
            const piece = S.game.pos.board[m.to];
            const hide = [m.to];
            let rookFrom = -1, rookTo = -1;
            if (m.flags & (E.F_CASTLE_K | E.F_CASTLE_Q)) {
                if (m.flags & E.F_CASTLE_K) {
                    rookTo = mover === E.WHITE ? 5 : 61;
                    rookFrom = mover === E.WHITE ? 7 : 63;
                } else {
                    rookTo = mover === E.WHITE ? 3 : 59;
                    rookFrom = mover === E.WHITE ? 0 : 56;
                }
                hide.push(rookTo);
            }
            renderPieces(hide);
            const jobs = [ghostMove(m.to, m.from, piece, stepMs)];
            if (rookTo >= 0) {
                const rp = S.game.pos.board[rookTo];
                if (rp) jobs.push(ghostMove(rookTo, rookFrom, rp, stepMs));
            }
            await Promise.all(jobs);
            if (S.mandomToken !== token || S.game !== gameRef) return;
            S.game.undoLast();
            S.san.pop();
            S.grades.pop();
            const hm = S.clockHistory && S.clockHistory[S.game.moves.length];
            if (hm) {
                S.clockMsW = hm.w;
                S.clockMsB = hm.b;
            }
            const last = S.game.moves[S.game.moves.length - 1];
            S.lastMove = last ? { from: last.from, to: last.to } : null;
            S.checkSq = E.inCheck(S.game.pos, S.game.pos.side)
                ? E.findKing(S.game.pos, S.game.pos.side) : -1;
            S.mateSq = -1;
            render();
            if (m.flags & E.F_EP) {
                mandomReturnGlow(m.to + (mover === E.WHITE ? -8 : 8));
            } else if (m.flags & E.F_CAPTURE) {
                mandomReturnGlow(m.to);
            }
        }
        overlay.classList.remove('rewinding');
        S.san.splice(target);
        S.grades.splice(target);
        const finalClock = S.clockHistory && S.clockHistory[target];
        if (finalClock) {
            S.clockMsW = finalClock.w;
            S.clockMsB = finalClock.b;
        }
        if (S.clockHistory) S.clockHistory.length = target + 1;

        S.over = false;
        S.result = 0;
        S.overText = '';
        S.accountRecorded = false;
        S.selected = -1;
        S.legal = [];
        S.premove = null;
        S.annotations = [];
        S.rDrag = null;
        S.leviCheck = null;
        S.leviRemovals = [];
        S.jeffSteals = [];
        S.reviewPly = -1;
        S.reviewReady = false;
        S.reviewLoading = false;
        S.reviewData = null;
        S.reviewEvals = [];
        S.reviewBest = [];
        S.reviewSummary = null;
        S.reviewToken = (S.reviewToken || 0) + 1;
        viewCache = null;
        S.hintFrom = S.hintTo = -1;
        S.gradeSq = -1;
        S.lastGrade = E.G_NONE;
        S.gradePending = false;
        S.mateSq = -1;
        const last = S.game.moves[S.game.moves.length - 1];
        S.lastMove = last ? { from: last.from, to: last.to } : null;
        S.checkSq = E.inCheck(S.game.pos, S.game.pos.side)
            ? E.findKing(S.game.pos, S.game.pos.side) : -1;
        S.clockStamp = performance.now();
        refreshLegal();
        render();
        updateEvalBar();

        const backText = back >= 50
            ? 'на 25 ходов'
            : 'к началу партии';
        result.innerHTML = '<b>Mandom!</b> Время отмотано ' + backText +
            '.<br>Спасений осталось: <b>' + savesLeft + '</b>.';
        S.legendSayText = savesLeft > 0
            ? 'Я ещё не проиграл. Время назад!'
            : 'Дуэль ещё не окончена.';
        renderLegendSay();

        await new Promise(r => setTimeout(r, 1800));
        if (S.mandomToken !== token) return;
        hideMandom();
        if (S.over) return;
        if (S.game.pos.side !== S.humanColor) {
            maybeAI();
        } else {
            setNotice('Mandom: время отмотано ' + backText +
                '. Ваш ход.', 3200);
            updateButtons();
        }
    }

    // --------------------------------------------------------
    //  Просмотр партии
    // --------------------------------------------------------
    function setReview(ply) {
        S.reviewPly = Math.max(0, Math.min(ply, S.game.moves.length));
        S.selected = -1;
        viewCache = null;
        renderPieces();
        renderMarks();
        highlightMoves();
        updateClocks();
        renderStatus();
        renderBanner();
        drawReviewGraph();
        renderMaterial();
        updateEvalBar();
    }
    function exitReview() {
        S.reviewPly = -1;
        viewCache = null;
        S.lastMove = S.game.moves.length
            ? { from: S.game.moves[S.game.moves.length - 1].from,
                to: S.game.moves[S.game.moves.length - 1].to }
            : null;
        renderPieces();
        renderMarks();
        highlightMoves();
        updateClocks();
        renderStatus();
        renderBanner();
        drawReviewGraph();
        renderMaterial();
        updateEvalBar();
    }

    // --------------------------------------------------------
    //  Шкала ходов и разбор партии
    // --------------------------------------------------------
    const REVIEW_COLORS = {
        brilliant: '#1fc7c0',
        great: '#4f9bd9',
        best: '#7ac142',
        excellent: '#6bbf59',
        good: '#86b08a',
        book: '#b08a5e',
        inaccuracy: '#e6b23a',
        mistake: '#e8873a',
        miss: '#ee6352',
        blunder: '#e23b3b'
    };

    // --------------------------------------------------------
    //  Разбор партии: отдельный экран
    // --------------------------------------------------------
    const REVIEW_ACC = {
        brilliant: 100, great: 98, best: 100, excellent: 96,
        good: 90, book: 100, inaccuracy: 75, mistake: 50,
        miss: 40, blunder: 20
    };

    const REVIEW_GRADE_ORDER = [
        E.G_BRILLIANT, E.G_GREAT, E.G_BEST, E.G_EXCELLENT, E.G_GOOD,
        E.G_BOOK, E.G_INACCURACY, E.G_MISTAKE, E.G_MISS, E.G_BLUNDER
    ];

    function reviewEvalText(cp) {
        if (cp >= E.MATE - 1000) {
            const n = Math.max(1, Math.ceil((E.MATE - cp) / 2));
            return '#' + n;
        }
        if (cp <= -E.MATE + 1000) {
            const n = Math.max(1, Math.ceil((E.MATE + cp) / 2));
            return '−#' + n;
        }
        const v = (cp || 0) / 100;
        return (v > 0 ? '+' : '') + v.toFixed(2);
    }

    function reviewWinPct(cp) {
        if (cp >= E.MATE - 1000) return 100;
        if (cp <= -E.MATE + 1000) return 0;
        const c = Math.max(-2000, Math.min(2000, cp || 0));
        return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * c)) - 1);
    }

    function reviewMoveAccuracy(bestCp, playedCp, grade) {
        if (grade === E.G_BOOK) return 100;
        const drop = Math.max(0, reviewWinPct(bestCp) - reviewWinPct(playedCp));
        const accWp = 100 - 0.9 * drop - 0.004 * drop * drop;
        const cpLoss = Math.max(0, Math.min(500, bestCp - playedCp));
        const accCp = 100 * Math.exp(-cpLoss / 320);
        return Math.max(0, Math.min(100, Math.min(accWp, accCp)));
    }

    function reviewPhaseOf(pos, ply) {
        if (ply < 20) return 'opening';
        let nonPawn = 0;
        for (let sq = 0; sq < 64; ++sq) {
            const t = Math.abs(pos.board[sq]);
            if (t === E.KNIGHT || t === E.BISHOP || t === E.ROOK || t === E.QUEEN)
                nonPawn += E.VALUE[t] || 0;
        }
        return nonPawn <= 2400 ? 'endgame' : 'middlegame';
    }

    const OPENING_BOOK = [
        { m: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'], name: 'Испанская партия' },
        { m: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'], name: 'Итальянская партия' },
        { m: ['e4', 'e5', 'Nf3', 'Nc6', 'd4'], name: 'Шотландская партия' },
        { m: ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3'], name: 'Венская партия' },
        { m: ['e4', 'e5', 'Nf3', 'Nf6'], name: 'Защита Петрова' },
        { m: ['e4', 'e5', 'Nf3', 'd6'], name: 'Защита Филидора' },
        { m: ['e4', 'e5', 'Nf3', 'f5'], name: 'Латышский гамбит' },
        { m: ['e4', 'e5', 'f4'], name: 'Королевский гамбит' },
        { m: ['e4', 'e5', 'Bc4'], name: 'Дебют слона' },
        { m: ['e4', 'e5', 'Nc3'], name: 'Венская партия' },
        { m: ['e4', 'c5', 'Nf3', 'd6'], name: 'Сицилианская защита' },
        { m: ['e4', 'c5'], name: 'Сицилианская защита' },
        { m: ['e4', 'e6'], name: 'Французская защита' },
        { m: ['e4', 'c6'], name: 'Защита Каро-Канн' },
        { m: ['e4', 'd5'], name: 'Скандинавская защита' },
        { m: ['e4', 'Nf6'], name: 'Защита Алехина' },
        { m: ['e4', 'd6'], name: 'Защита Пирца' },
        { m: ['e4', 'g6'], name: 'Современная защита' },
        { m: ['e4', 'e5'], name: 'Дебют королевской пешки' },
        { m: ['d4', 'd5', 'c4', 'e6'], name: 'Отказанный ферзевый гамбит' },
        { m: ['d4', 'd5', 'c4', 'c6'], name: 'Славянская защита' },
        { m: ['d4', 'd5', 'c4', 'dxc4'], name: 'Принятый ферзевый гамбит' },
        { m: ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4'], name: 'Защита Нимцовича' },
        { m: ['d4', 'Nf6', 'c4', 'g6'], name: 'Староиндийская защита' },
        { m: ['d4', 'Nf6', 'c4', 'e6', 'Nf3', 'b6'], name: 'Новоиндийская защита' },
        { m: ['d4', 'f5'], name: 'Голландская защита' },
        { m: ['d4', 'd5'], name: 'Дебют ферзевой пешки' },
        { m: ['d4', 'Nf6'], name: 'Дебют ферзевой пешки' },
        { m: ['c4', 'e5'], name: 'Английское начало' },
        { m: ['c4'], name: 'Английское начало' },
        { m: ['Nf3', 'd5', 'g3'], name: 'Дебют Рети' },
        { m: ['Nf3'], name: 'Дебют Рети' },
        { m: ['b3'], name: 'Дебют Ларсена' },
        { m: ['f4'], name: 'Дебют Берда' },
        { m: ['g3'], name: 'Дебют Бенко' },
        { m: ['e4'], name: 'Дебют королевской пешки' },
        { m: ['d4'], name: 'Дебют ферзевой пешки' }
    ];

    function detectOpening(san) {
        let best = null;
        for (const line of OPENING_BOOK) {
            if (line.m.length > san.length) continue;
            let ok = true;
            for (let i = 0; i < line.m.length; ++i) {
                if (san[i] !== line.m[i]) { ok = false; break; }
            }
            if (ok && (!best || line.m.length > best.m.length)) best = line;
        }
        return best ? best.name : (san.length ? 'Неизвестный дебют' : 'Начальная позиция');
    }

    function reviewModeLabel() {
        if (S.mode === MODE.NET) return 'Сетевая партия';
        if (isLegends() && S.legendsGame && LEGENDS[S.legend])
            return "SPECIAL GUEST'S · " + LEGENDS[S.legend].short;
        if (S.mode === MODE.AI) return 'С компьютером · ' + S.rating + ' Elo';
        return 'Партия';
    }

    function reviewResultLabel() {
        const me = isNetGame() ? S.onlineColor : S.humanColor;
        if (S.result === 2) return 'Ничья';
        if (S.result === me) return 'Победа';
        if (S.result === -me) return 'Поражение';
        return S.overText || 'Партия завершена';
    }

    function buildReviewComment(i, positions, data) {
        const before = positions[i];
        const m = S.game.moves[i];
        const grade = data.grades[i];
        const info = E.GRADE_INFO[grade] || { name: 'Ход', id: '' };
        const mover = before.side;
        const sign = mover === E.WHITE ? 1 : -1;
        const bestCp = (data.evals[i] || 0) * sign;
        const playedCp = (data.evals[i + 1] || 0) * sign;
        const loss = Math.max(0, bestCp - playedCp);
        const san = S.san[i] || '';
        const bestSan = data.bestSan[i];
        const parts = [];
        const lossAmount = loss >= 1000
            ? 'более 10 пешек'
            : (loss / 100).toFixed(loss >= 100 ? 1 : 2) + ' пешки';
        const lossPhrase = loss >= 1000 ? lossAmount : 'около ' + lossAmount;

        if (grade === E.G_BOOK) {
            parts.push('Теоретический ход. ' + san + ' продолжает известную дебютную линию.');
        } else if (grade === E.G_BRILLIANT) {
            parts.push('Блестящий ход! ' + san + ' — жертва, после которой у соперника нет ясного опровержения.');
        } else if (grade === E.G_GREAT) {
            parts.push('Отличный ход. ' + san + ' резко усиливает позицию и не даёт сопернику удобного плана.');
        } else if (grade === E.G_BEST) {
            parts.push('Лучший ход. ' + san + ' — движок не находит ничего сильнее.');
        } else if (grade === E.G_EXCELLENT) {
            parts.push('Превосходный ход. ' + san + ' почти не ухудшает оценку.');
        } else if (grade === E.G_GOOD) {
            parts.push('Хороший ход. ' + san + ' сохраняет позицию, хотя были чуть более точные продолжения.');
        } else if (grade === E.G_INACCURACY) {
            parts.push('Неточность. ' + san + ' — потеря ' + lossPhrase + '.');
        } else if (grade === E.G_MISTAKE) {
            parts.push('Ошибка. ' + san + ' — потеря ' + lossPhrase + '.');
        } else if (grade === E.G_MISS) {
            const mate = bestCp >= E.MATE - 1000;
            parts.push('Промах. ' + san + ' упускает ' + (mate ? 'форсированный мат' : 'крупный перевес') + '.');
        } else if (grade === E.G_BLUNDER) {
            parts.push('Грубая ошибка. ' + san + ' — потеря ' + lossPhrase + ' и резкое ухудшение оценки.');
        } else {
            parts.push('Ход ' + san + '.');
        }

        if ((m.flags & E.F_CASTLE_K) || (m.flags & E.F_CASTLE_Q))
            parts.push('Рокировка уводит короля в безопасность.');
        if (m.promo)
            parts.push('Превращение пешки усиливает атаку.');
        if ((m.flags & E.F_CAPTURE) && grade >= E.G_INACCURACY)
            parts.push('Взятие само по себе не решает проблем позиции.');
        if (playedCp <= -E.MATE + 1000)
            parts.push('После этого хода позиция становится безнадёжной.');
        else if (bestCp >= E.MATE - 1000 && grade >= E.G_INACCURACY)
            parts.push('Был мат: ' + (bestSan || 'лучший ход') + '.');

        return {
            grade,
            name: info.name,
            id: info.id,
            text: parts.join(' '),
            bestSan: bestSan || null,
            san: san
        };
    }

    function finishReviewData(data) {
        const emptyStats = () => ({ acc: 0, n: 0, loss: 0, counts: {} });
        data.stats = { [E.WHITE]: emptyStats(), [E.BLACK]: emptyStats() };
        data.phases = {
            opening: { [E.WHITE]: emptyStats(), [E.BLACK]: emptyStats() },
            middlegame: { [E.WHITE]: emptyStats(), [E.BLACK]: emptyStats() },
            endgame: { [E.WHITE]: emptyStats(), [E.BLACK]: emptyStats() }
        };
        data.grades = [];
        data.bestSan = [];
        data.comments = [];

        for (let i = 0; i < S.game.moves.length; ++i) {
            const before = data.positions[i];
            const m = S.game.moves[i];
            const mover = before.side;
            const sign = mover === E.WHITE ? 1 : -1;
            const bestCp = (data.evals[i] || 0) * sign;
            const playedCp = (data.evals[i + 1] || 0) * sign;
            const isBest = !!data.best[i] && data.best[i] === E.uciOf(m);
            const res = E.classifyGrade(before, m, bestCp, playedCp, isBest, i);
            const grade = res.grade;
            data.grades[i] = grade;

            const bestMove = data.best[i] ? E.uciToMove(before, data.best[i]) : null;
            data.bestSan[i] = bestMove ? E.sanOf(before, bestMove) : null;

            const acc = reviewMoveAccuracy(bestCp, playedCp, grade);
            const loss = grade === E.G_BOOK ? 0 : Math.max(0, Math.min(1000, bestCp - playedCp));
            const sideStats = data.stats[mover];
            sideStats.acc += acc;
            sideStats.n++;
            sideStats.loss += loss;
            const id = grade >= 0 ? E.GRADE_INFO[grade].id : 'none';
            sideStats.counts[id] = (sideStats.counts[id] || 0) + 1;

            const phase = reviewPhaseOf(before, i);
            const ph = data.phases[phase][mover];
            ph.acc += acc;
            ph.n++;
            ph.loss += loss;

            data.comments[i] = buildReviewComment(i, data.positions, data);
        }

        data.accuracy = {
            [E.WHITE]: data.stats[E.WHITE].n
                ? Math.round(data.stats[E.WHITE].acc / data.stats[E.WHITE].n) : 100,
            [E.BLACK]: data.stats[E.BLACK].n
                ? Math.round(data.stats[E.BLACK].acc / data.stats[E.BLACK].n) : 100
        };
        data.avgLoss = {
            [E.WHITE]: data.stats[E.WHITE].n
                ? data.stats[E.WHITE].loss / data.stats[E.WHITE].n : 0,
            [E.BLACK]: data.stats[E.BLACK].n
                ? data.stats[E.BLACK].loss / data.stats[E.BLACK].n : 0
        };
        data.opening = detectOpening(S.san);
        const openPly = Math.min(20, data.evals.length - 1);
        data.openingEval = data.evals[openPly] || 0;
        data.openingEvalLabel = data.evals.length > 20
            ? 'Оценка после дебюта' : 'Оценка в конце партии';
        reportPlayerBlunders(data);
    }

    // Считаем «грубые ошибки» игрока в разобранной партии и сохраняем
    // максимум для достижения «Гроссмейстер зевков».
    function reportPlayerBlunders(data) {
        if (!window.RZAccount || !RZAccount.current || !RZAccount.current()) return;
        const color = isNetGame() ? S.onlineColor : S.humanColor;
        if (color !== E.WHITE && color !== E.BLACK) return;
        let n = 0;
        for (let i = 0; i < data.grades.length; ++i) {
            const pos = data.positions[i];
            if (!pos || pos.side !== color) continue;
            if (data.grades[i] === E.G_BLUNDER) n++;
        }
        if (n <= 0) return;
        RZAccount.recordBlunders(n).then(res => {
            if (!res || !res.changed) return;
            refreshAccountUI();
            if (n >= 10) setNotice('Достижение: Гроссмейстер зевков', 4500);
        }).catch(() => { /* не критично */ });
    }

    function phaseAccuracy(data, phase, side) {
        const s = data.phases[phase][side];
        return s.n ? Math.round(s.acc / s.n) : null;
    }

    function reviewSideName(side) {
        return side === E.WHITE ? 'Белые' : 'Чёрные';
    }

    function reviewPlural(n, one, few, many) {
        const n10 = n % 10, n100 = n % 100;
        if (n10 === 1 && n100 !== 11) return one;
        if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
        return many;
    }

    function reviewGradeIcon(id) {
        return id ? `<span class="rs-grade-ic" style="background-image:url('assets/grades/${id}.png')"></span>` : '';
    }

    function renderReviewReport() {
        const d = S.reviewData;
        if (!d || !d.ready) return;
        const sub = $('#rsSub');
        if (sub) {
            const moves = Math.ceil(S.san.length / 2);
            sub.textContent = reviewModeLabel() + ' · ' + reviewResultLabel() +
                ' · ' + moves + ' ' + reviewPlural(moves, 'ход', 'хода', 'ходов');
        }

        const acc = $('#rsAccuracy');
        if (acc) {
            const sideHtml = side => {
                const isBlack = side === E.BLACK;
                const a = d.accuracy[side];
                const loss = d.avgLoss[side] / 100;
                return `<div class="rs-acc-side${isBlack ? ' black' : ''}">` +
                    `<div class="rs-acc-name"><span class="rs-side-dot${isBlack ? ' black' : ''}"></span>` +
                    `${reviewSideName(side)}</div>` +
                    `<div class="rs-acc-value">${a}<small>%</small></div>` +
                    `<div class="rs-acc-loss">Средняя потеря: ${loss.toFixed(2)}</div>` +
                    `</div>`;
            };
            acc.innerHTML = sideHtml(E.WHITE) +
                `<div class="rs-acc-mid"><b>VS</b><span>точность</span></div>` +
                sideHtml(E.BLACK);
        }

        const op = $('#rsOpening');
        if (op) {
            const phases = [
                ['opening', 'Дебют'],
                ['middlegame', 'Миттельшпиль'],
                ['endgame', 'Эндшпиль']
            ];
            const phaseHtml = phases.map(([id, name]) => {
                const w = phaseAccuracy(d, id, E.WHITE);
                const b = phaseAccuracy(d, id, E.BLACK);
                if (w == null && b == null) return '';
                return `<span class="rs-phase">${name} <b>Б ${w == null ? '—' : w + '%'} · Ч ${b == null ? '—' : b + '%'}</b></span>`;
            }).join('');
            op.innerHTML = `<div class="rs-open-title">${d.opening}</div>` +
                `<div class="rs-open-sub">${d.openingEvalLabel || 'Оценка после дебюта'}: ${reviewEvalText(d.openingEval)}</div>` +
                `<div class="rs-phase-row">${phaseHtml}</div>`;
        }

        const counts = $('#rsCounts');
        if (counts) {
            const colHtml = side => {
                const st = d.stats[side];
                const rows = REVIEW_GRADE_ORDER.map(g => {
                    const info = E.GRADE_INFO[g];
                    const n = st.counts[info.id] || 0;
                    return `<div class="rs-count-row">${reviewGradeIcon(info.id)}` +
                        `<span>${info.name}</span><b>${n}</b></div>`;
                }).join('');
                return `<div class="rs-counts-col"><h4>${reviewSideName(side)}</h4>${rows}</div>`;
            };
            counts.innerHTML = colHtml(E.WHITE) + colHtml(E.BLACK);
        }

        const key = $('#rsKey');
        if (key) {
            const priority = {
                [E.G_BLUNDER]: 0, [E.G_MISS]: 1, [E.G_MISTAKE]: 2,
                [E.G_BRILLIANT]: 3, [E.G_GREAT]: 4
            };
            const items = [];
            for (let i = 0; i < d.grades.length; ++i) {
                if (priority[d.grades[i]] == null) continue;
                items.push(i);
            }
            items.sort((a, b) => (priority[d.grades[a]] - priority[d.grades[b]]) || (a - b));
            if (items.length) {
                const html = items.slice(0, 6).map(i => {
                    const info = E.GRADE_INFO[d.grades[i]];
                    const side = d.positions[i].side;
                    const no = Math.floor(i / 2) + 1;
                    return `<button class="rs-key-btn" data-rs-ply="${i + 1}" ` +
                        `title="${info.name}">${reviewGradeIcon(info.id)}` +
                        `<b>${no}${side === E.BLACK ? '...' : '.'} ${S.san[i]}</b>` +
                        `<span>${side === E.WHITE ? 'Белые' : 'Чёрные'} · ${info.name}</span></button>`;
                }).join('');
                key.innerHTML = '<div class="rs-key-title">Ключевые моменты</div>' +
                    '<div class="rs-key-list">' + html + '</div>';
            } else {
                key.innerHTML = '<div class="rs-key-title">Ключевые моменты</div>' +
                    '<div class="rs-key-empty">Крупных ошибок и ярких тактических находок не было.</div>';
            }
        }

        const moves = $('#rsMoves');
        if (moves) {
            let html = '';
            for (let i = 0; i < S.san.length; i += 2) {
                html += `<div class="rs-move-row"><span class="rs-move-no">${i / 2 + 1}.</span>`;
                for (let k = 0; k < 2; ++k) {
                    const idx = i + k;
                    if (idx >= S.san.length) { html += '<span></span>'; continue; }
                    const g = d.grades[idx];
                    const info = g >= 0 ? E.GRADE_INFO[g] : null;
                    const ev = d.evals[idx + 1] || 0;
                    html += `<button class="rs-move" data-rs-ply="${idx + 1}" ` +
                        `title="${info ? info.name : ''}">` +
                        (info ? reviewGradeIcon(info.id) : '') +
                        `<span class="rs-move-san">${S.san[idx]}</span>` +
                        `<span class="rs-move-eval">${reviewEvalText(ev)}</span></button>`;
                }
                html += '</div>';
            }
            moves.innerHTML = html;
        }
        renderReviewPosition();
    }

    function buildReviewBoard() {
        const squares = $('#rsSquares');
        if (!squares) return;
        const key = S.flip ? 'b' : 'w';
        if (squares.dataset.built === key) return;
        let html = '';
        for (let row = 0; row < 8; ++row) {
            for (let col = 0; col < 8; ++col) {
                const sq = reviewSquareAt(col, row);
                const light = ((E.fileOf(sq) + E.rankOf(sq)) & 1) !== 0;
                html += `<div class="rs-sq ${light ? 'light' : 'dark'}"></div>`;
            }
        }
        squares.innerHTML = html;
        squares.dataset.built = key;
    }

    function reviewDisplay(sq) {
        const f = E.fileOf(sq), r = E.rankOf(sq);
        return S.flip ? { col: 7 - f, row: r } : { col: f, row: 7 - r };
    }

    function reviewSquareAt(col, row) {
        const f = S.flip ? 7 - col : col;
        const r = S.flip ? row : 7 - row;
        return E.sqOf(f, r);
    }

    function renderReviewPosition() {
        const d = S.reviewData;
        if (!d || !d.positions.length) return;
        const ply = Math.max(0, Math.min(d.ply, d.positions.length - 1));
        const pos = d.positions[ply];

        const squares = $('#rsSquares');
        if (squares && squares.children.length === 64) {
            const last = ply > 0 ? S.game.moves[ply - 1] : null;
            const checked = E.inCheck(pos, pos.side);
            for (let row = 0; row < 8; ++row) {
                for (let col = 0; col < 8; ++col) {
                    const el = squares.children[row * 8 + col];
                    if (!el) continue;
                    const sq = reviewSquareAt(col, row);
                    el.classList.toggle('rs-last', !!last && (sq === last.from || sq === last.to));
                    el.classList.toggle('rs-check', checked &&
                        Math.abs(pos.board[sq]) === E.KING &&
                        E.colorOf(pos.board[sq]) === pos.side);
                }
            }
        }

        const layer = $('#rsPieces');
        if (layer) {
            let html = '';
            for (let sq = 0; sq < 64; ++sq) {
                const p = pos.board[sq];
                if (!p) continue;
                const disp = reviewDisplay(sq);
                html += `<div class="rs-piece" style="--col:${disp.col};--row:${disp.row};` +
                    `background-image:url('${imgFor(p)}')"></div>`;
            }
            layer.innerHTML = html;
        }

        const plyEl = $('#rsPly');
        if (plyEl) plyEl.textContent = ply + ' / ' + S.game.moves.length;

        const bestEl = $('#rsBest');
        if (bestEl) {
            if (ply >= S.game.moves.length) {
                bestEl.innerHTML = '<span class="rs-best-title">Партия завершена</span>' +
                    (S.overText || 'Отчёт готов. Перейдите к любому ходу.');
            } else {
                const bestSan = d.bestSan[ply];
                const played = S.san[ply];
                const g = d.grades[ply];
                const info = g >= 0 ? E.GRADE_INFO[g] : null;
                const playedBest = bestSan && played && bestSan === played;
                let line;
                if (playedBest) {
                    line = `Вы сыграли лучший ход <b>${played}</b>.`;
                } else if (bestSan) {
                    const word = g >= 0 && g <= E.G_GOOD ? 'Точнее было' : 'Лучше было';
                    line = `${word} <b>${bestSan}</b>. Сыграно: ${played || '—'}` +
                        (info ? ` · ${info.name}` : '') + '.';
                } else {
                    line = 'Лучший ход не определён.';
                }
                bestEl.innerHTML = '<span class="rs-best-title">Лучший ход в позиции</span>' +
                    line + ` <span class="rs-best-eval">${reviewEvalText(d.evals[ply] || 0)}</span>`;
            }
        }

        const comment = $('#rsComment');
        if (comment) {
            if (ply === 0) {
                comment.innerHTML = '<div class="rs-comment-head"><span class="rs-comment-move">Начальная позиция</span></div>' +
                    '<div class="rs-comment-text">Отчёт показывает оценку каждого хода и подсказывает, где можно было сыграть точнее. Нажимайте на ходы или график, чтобы перейти к нужному моменту.</div>';
            } else if (ply <= S.game.moves.length) {
                const idx = ply - 1;
                const c = d.comments[idx];
                if (c) {
                    const icon = c.id ? `<img src="assets/grades/${c.id}.png" alt="">` : '';
                    comment.innerHTML = `<div class="rs-comment-head">${icon}` +
                        `<span class="rs-comment-move">${Math.floor(idx / 2) + 1}${idx % 2 ? '...' : '.'} ${c.san}</span>` +
                        `<span class="rs-comment-grade">${c.name}</span></div>` +
                        `<div class="rs-comment-text">${c.text}</div>` +
                        (c.bestSan && c.bestSan !== c.san
                            ? `<div class="rs-comment-best">${c.grade >= 0 && c.grade <= E.G_GOOD ? 'Точнее было' : 'Лучше было'} <b>${c.bestSan}</b>.</div>` : '');
                }
            }
        }

        renderReviewArrow(pos, ply);
        drawReviewGraph();

        $$('#rsMoves .rs-move').forEach(btn => {
            btn.classList.toggle('current',
                parseInt(btn.dataset.rsPly, 10) === ply);
        });
        const current = $('#rsMoves .rs-move.current');
        const box = $('#rsMoves');
        if (current && box) {
            const cr = current.getBoundingClientRect();
            const br = box.getBoundingClientRect();
            if (cr.top < br.top || cr.bottom > br.bottom) {
                box.scrollTop += cr.top - br.top -
                    Math.max(0, (br.height - cr.height) / 2);
            }
        }
    }

    function renderReviewArrow(pos, ply) {
        const line = $('#rsArrowLine');
        if (!line) return;
        const d = S.reviewData;
        const uci = d && ply < S.game.moves.length ? d.best[ply] : null;
        const m = uci ? E.uciToMove(pos, uci) : null;
        if (!m) {
            line.style.display = 'none';
            return;
        }
        const a = reviewDisplay(m.from);
        const b = reviewDisplay(m.to);
        const x1 = a.col + .5, y1 = a.row + .5;
        const x2 = b.col + .5, y2 = b.row + .5;
        const dx = x2 - x1, dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const sx = x1 + dx / len * .32, sy = y1 + dy / len * .32;
        const ex = x2 - dx / len * .46, ey = y2 - dy / len * .46;
        line.setAttribute('x1', sx);
        line.setAttribute('y1', sy);
        line.setAttribute('x2', ex);
        line.setAttribute('y2', ey);
        line.style.display = '';
    }

    function drawReviewGraph() {
        const c = $('#rsGraph');
        if (!c) return;
        const d = S.reviewData;
        const rect = c.getBoundingClientRect();
        const w = Math.floor(rect.width);
        const h = Math.floor(rect.height);
        if (!w || !h) return;
        const dpr = window.devicePixelRatio || 1;
        const cw = Math.round(w * dpr);
        const ch = Math.round(h * dpr);
        if (c.width !== cw || c.height !== ch) {
            c.width = cw;
            c.height = ch;
        }
        const ctx = c.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const padL = 4, padR = 4, padT = 8, padB = 16;
        const gw = Math.max(1, w - padL - padR);
        const gh = Math.max(1, h - padT - padB);
        const total = Math.max(1, S.san.length);
        const yFor = wp => padT + gh - (Math.max(0, Math.min(100, wp)) / 100) * gh;

        ctx.strokeStyle = 'rgba(255,255,255,.09)';
        ctx.lineWidth = 1;
        for (const p of [0, 50, 100]) {
            const y = Math.round(yFor(p)) + .5;
            ctx.beginPath();
            ctx.moveTo(padL, y);
            ctx.lineTo(w - padR, y);
            ctx.stroke();
        }

        const evals = (d && d.evals) || [];
        if (evals.length) {
            for (let i = 0; i < evals.length - 1; ++i) {
                const wp1 = reviewWinPct(evals[i] || 0);
                const wp2 = reviewWinPct(evals[i + 1] || 0);
                const x1 = padL + (i / total) * gw;
                const x2 = padL + ((i + 1) / total) * gw;
                const y1 = yFor(wp1);
                const y2 = yFor(wp2);
                const avg = (wp1 + wp2) / 2;
                ctx.fillStyle = avg >= 50
                    ? 'rgba(232,197,120,.18)'
                    : 'rgba(120,145,175,.16)';
                ctx.beginPath();
                ctx.moveTo(x1, yFor(50));
                ctx.lineTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.lineTo(x2, yFor(50));
                ctx.closePath();
                ctx.fill();
            }

            ctx.beginPath();
            for (let i = 0; i < evals.length; ++i) {
                const x = padL + (i / total) * gw;
                const y = yFor(reviewWinPct(evals[i] || 0));
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = '#e8c578';
            ctx.lineWidth = 1.8;
            ctx.lineJoin = 'round';
            ctx.stroke();
        }

        // Полоска качества ходов
        const sy = h - padB + 5;
        const grades = (d && d.grades) || [];
        for (let i = 0; i < S.san.length; ++i) {
            const g = grades[i];
            const id = g >= 0 ? E.GRADE_INFO[g].id : '';
            const x0 = padL + (i / total) * gw;
            const x1 = padL + ((i + 1) / total) * gw;
            ctx.fillStyle = REVIEW_COLORS[id] || 'rgba(255,255,255,.10)';
            ctx.fillRect(x0 + .3, sy, Math.max(.6, x1 - x0 - .6), 5);
        }

        if (!evals.length) {
            ctx.fillStyle = 'rgba(255,255,255,.4)';
            ctx.font = '12px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(d && d.loading ? 'Анализ партии…'
                : 'График появится после разбора', padL + gw / 2, padT + gh / 2);
            return;
        }

        const ply = d ? Math.max(0, Math.min(d.ply, evals.length - 1)) : 0;
        const mx = Math.min(w - padR, Math.max(padL, padL + (ply / total) * gw));
        ctx.strokeStyle = 'rgba(255,255,255,.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(mx, padT);
        ctx.lineTo(mx, padT + gh);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(mx, yFor(reviewWinPct(evals[ply] || 0)), 3, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();

        ctx.font = '10px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,.32)';
        ctx.textAlign = 'left';
        ctx.fillText('Белые', padL + 2, padT + 9);
        ctx.fillText('Чёрные', padL + 2, padT + gh - 3);
    }

    function reviewSetPly(ply) {
        const d = S.reviewData;
        if (!d) return;
        d.ply = Math.max(0, Math.min(ply, S.game.moves.length));
        renderReviewPosition();
    }

    function reviewStep(dir) {
        const d = S.reviewData;
        if (!d) return;
        reviewSetPly((d.ply || 0) + dir);
    }

    function showReviewScreen() {
        const screen = $('#reviewScreen');
        if (!screen) return;
        buildReviewBoard();
        screen.hidden = false;
        if (S.reviewData) {
            if (S.reviewData.ready) renderReviewReport();
            else renderReviewPosition();
        }
    }

    function hideReviewScreen() {
        const screen = $('#reviewScreen');
        if (screen) screen.hidden = true;
        const prog = $('#rsProgress');
        if (prog) prog.hidden = true;
    }

    function reviewProgress(done, total, label) {
        const prog = $('#rsProgress');
        if (prog) prog.hidden = false;
        const bar = $('#rsProgressBar');
        if (bar) bar.style.width = Math.round(done / Math.max(1, total) * 100) + '%';
        const txt = $('#rsProgressText');
        if (txt) txt.textContent = label || ('Анализ ' + done + '/' + total);
    }

    function scheduleSilentReview() {
        clearTimeout(S.silentReviewTimer);
        S.silentReviewTimer = null;
        if (!S.over || !S.san.length) return;
        if (S.reviewData && (S.reviewData.loading || S.reviewData.ready)) return;
        S.silentReviewTimer = setTimeout(() => {
            S.silentReviewTimer = null;
            if (!S.over || !S.san.length) return;
            const screen = $('#reviewScreen');
            if (screen && !screen.hidden) return;
            if (S.reviewData && (S.reviewData.loading || S.reviewData.ready)) return;
            runReview({ silent: true });
        }, 1600);
    }

    async function runReview(opts) {
        const silent = !!(opts && opts.silent);
        if (!S.over || !S.san.length) return;
        if (S.reviewData && S.reviewData.loading) {
            if (!silent) showReviewScreen();
            return;
        }
        const token = (S.reviewToken || 0) + 1;
        S.reviewToken = token;
        S.reviewLoading = true;
        S.reviewReady = false;

        const start = S.startPos ? E.clonePosition(S.startPos)
            : E.initStart(E.newPosition());
        const walk = E.clonePosition(start);
        const positions = [E.clonePosition(start)];
        for (let i = 0; i < S.game.moves.length; ++i) {
            E.makeMove(walk, S.game.moves[i]);
            // Фигуры, испепелённые лазером Levi, отсутствуют и в отчёте.
            const rm = (S.leviRemovals || []).find(r => r.ply === i);
            if (rm) walk.board[rm.sq] = 0;
            positions.push(E.clonePosition(walk));
        }

        const data = {
            token,
            loading: true,
            ready: false,
            ply: positions.length - 1,
            positions,
            evals: [],
            best: [],
            bestSan: [],
            grades: [],
            comments: [],
            stats: null,
            phases: null,
            accuracy: null,
            avgLoss: null,
            opening: '',
            openingEval: 0,
            depth: 16
        };
        S.reviewData = data;
        S.reviewEvals = data.evals;
        S.reviewBest = data.best;

        if (!silent) {
            showReviewScreen();
            buildReviewBoard();
        }
        reviewProgress(0, positions.length, 'Подготовка анализа…');
        updateButtons();

        let useStockfish = !!(window.RZStockfish && RZStockfish.supported);
        let sfFailures = 0;
        const n = positions.length;

        for (let i = 0; i < n; ++i) {
            if (S.reviewToken !== token) return;
            const p = positions[i];
            const legal = E.legalMoves(p);
            let cp = 0;
            let best = null;

            if (legal.length === 0) {
                cp = E.inCheck(p, p.side) ? -E.MATE : 0;
            } else if (useStockfish) {
                try {
                    const r = await RZStockfish.analyze(E.toFEN(p), {
                        depth: data.depth,
                        timeout: 30000
                    });
                    if (S.reviewToken !== token) return;
                    cp = sfScoreToCp(r);
                    best = r.bestmove || null;
                    sfFailures = 0;
                } catch (e) {
                    sfFailures++;
                    if (sfFailures >= 2) useStockfish = false;
                    const r = E.evalPosition(p, 3);
                    cp = r.score;
                    best = r.best ? E.uciOf(r.best) : null;
                }
            } else {
                const r = E.evalPosition(p, 3);
                cp = r.score;
                best = r.best ? E.uciOf(r.best) : null;
            }
            if (S.reviewToken !== token) return;

            data.evals[i] = cp * (p.side === E.WHITE ? 1 : -1);
            data.best[i] = best;
            reviewProgress(i + 1, n);
            if (!silent && (i === 0 || i === n - 1 || i % 3 === 0)) drawReviewGraph();
            if (i % 2 === 0)
                await new Promise(r => setTimeout(r, 0));
        }

        if (S.reviewToken !== token) return;

        finishReviewData(data);
        data.loading = false;
        data.ready = true;
        S.reviewLoading = false;
        S.reviewReady = true;

        const prog = $('#rsProgress');
        if (prog) prog.hidden = true;
        data.ply = S.game.moves.length;
        const screen = $('#reviewScreen');
        const shown = !!(screen && !screen.hidden);
        if (shown) renderReviewReport();
        updateButtons();
        if (shown) {
            setNotice('Отчёт готов: точность ' + data.accuracy[E.WHITE] + '% / ' +
                data.accuracy[E.BLACK] + '%.', 4500);
        }
    }

    function openReview() {
        if (!S.over) {
            setNotice('Отчёт доступен после окончания партии', 3000);
            return;
        }
        if (!S.san.length) return;
        if (S.reviewData && S.reviewData.loading) {
            showReviewScreen();
            return;
        }
        if (S.reviewData && S.reviewData.ready) {
            showReviewScreen();
            return;
        }
        runReview();
    }

    function closeReview() {
        if (S.reviewData && S.reviewData.loading) {
            S.reviewToken = (S.reviewToken || 0) + 1;
            S.reviewData.loading = false;
            S.reviewData = null;
            S.reviewLoading = false;
        }
        hideReviewScreen();
        updateButtons();
    }

    function onReviewGraphClick(ev) {
        const d = S.reviewData;
        if (!d || !d.ready) return;
        const c = $('#rsGraph');
        if (!c) return;
        const rect = c.getBoundingClientRect();
        if (!rect.width) return;
        const x = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
        reviewSetPly(Math.round(x * S.san.length));
    }

    // --------------------------------------------------------
    //  Действия
    // --------------------------------------------------------
    function undoMove() {
        if (S.mode === MODE.NET) {
            if (S.drawIn) { declineDraw(); return; }
            return;
        }
        if (!S.game.moves.length) return;
        S.undoUsed = true;
        S.game.undoLast();
        S.san.pop();
        S.grades.pop();
        if (vsComputer() && S.game.moves.length &&
            S.game.pos.side !== S.humanColor) {
            S.game.undoLast();
            S.san.pop();
            S.grades.pop();
        }
        if (S.clockHistory)
            S.clockHistory.length = Math.min(S.clockHistory.length,
                S.game.moves.length + 1);
        S.over = false;
        S.result = 0;
        S.overText = '';
        S.selected = -1;
        S.premove = null;
        S.annotations = [];
        S.rDrag = null;
        S.leviRemovals = (S.leviRemovals || []).filter(r => {
            if (r.ply < S.game.moves.length) return true;
            if (!S.game.pos.board[r.sq]) S.game.pos.board[r.sq] = r.piece || 0;
            return false;
        });
        S.jeffSteals = (S.jeffSteals || []).filter(r => {
            if (r.ply <= S.game.moves.length) return true;
            if (S.game.pos.board[r.to] === r.stolen)
                S.game.pos.board[r.to] = 0;
            if (!S.game.pos.board[r.from])
                S.game.pos.board[r.from] = r.piece;
            return false;
        });
        S.sunPlacements = (S.sunPlacements || []).filter(r => {
            if (r.ply <= S.game.moves.length) return true;
            if (S.game.pos.board[r.sq] === r.piece)
                S.game.pos.board[r.sq] = 0;
            S.sunBank = Math.min(10, S.sunBank + (r.cost || 0));
            return false;
        });
        S.lastGrade = E.G_NONE;
        S.gradeSq = -1;
        S.hintFrom = S.hintTo = -1;
        S.checkSq = E.inCheck(S.game.pos, S.game.pos.side)
            ? E.findKing(S.game.pos, S.game.pos.side) : -1;
        S.mateSq = -1;
        const last = S.game.moves[S.game.moves.length - 1];
        S.lastMove = last ? { from: last.from, to: last.to } : null;
        S.reviewPly = -1;
        viewCache = null;
        refreshLegal();
        render();
        updateEvalBar();
    }

    function resign() {
        if (S.over) return;
        if (isNetGame()) {
            netSend('RESIGN');
            endOnlineGame(-S.onlineColor, 'Вы сдались');
            return;
        }
        const loser = vsComputer() ? S.humanColor : S.game.pos.side;
        const winner = -loser;
        endGame(winner, 'Вы сдались');
    }

    function offerDraw() {
        if (S.over) return;
        if (isNetGame()) {
            if (S.drawIn) { acceptDraw(); return; }
            if (!S.drawOut) {
                netSend('DRAW_OFFER');
                S.drawOut = true;
                setNotice('Ничья предложена');
                updateButtons();
            }
            return;
        }
        // Против компьютера: он соглашается, если позиция равна
        if (vsComputer()) {
            const evalCp = E.evalRelative(S.game.pos);
            if (Math.abs(evalCp) < 60) {
                endGame(2, 'Ничья по согласию');
            } else {
                setNotice('Компьютер отклонил ничью');
            }
            return;
        }
        if (confirm('Соперник согласен на ничью?')) endGame(2, 'Ничья по согласию');
    }

    function flipBoard() {
        S.flip = !S.flip;
        buildBoard();
        renderPieces();
        renderMarks();
        updateClocks();
        renderBanner();
        setEvalBar(S.evalWhiteCp, S.evalMate);
    }

    // --------------------------------------------------------
    //  PGN и анализ
    // --------------------------------------------------------
    function buildPgn() {
        const d = new Date();
        const date = d.getFullYear() + '.' +
            String(d.getMonth() + 1).padStart(2, '0') + '.' +
            String(d.getDate()).padStart(2, '0');
        const result = S.result === 1 ? '1-0' : S.result === -1 ? '0-1'
                     : S.result === 2 ? '1/2-1/2' : '*';
        let s = '[Event "ChessPro"]\r\n[Site "local"]\r\n' +
                `[Date "${date}"]\r\n[White "Белые"]\r\n[Black "Чёрные"]\r\n` +
                `[Result "${result}"]\r\n\r\n`;
        for (let i = 0; i < S.san.length; ++i) {
            if (i % 2 === 0) s += (i / 2 + 1) + '. ';
            s += S.san[i] + ' ';
        }
        s += result + '\r\n';
        return s;
    }

    function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(
                () => setNotice('PGN скопирован'),
                () => fallbackCopy(text, 'PGN скопирован'));
        } else fallbackCopy(text, 'PGN скопирован');
    }
    function fallbackCopy(text, message) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); setNotice(message || 'Скопировано'); }
        catch (e) { setNotice('Не удалось скопировать'); }
        ta.remove();
    }

    function evalText(cp, side) {
        const white = cp * (side === E.WHITE ? 1 : -1);
        const pawns = (white / 100).toFixed(2);
        return 'Оценка: ' + (white >= 0 ? '+' : '') + pawns;
    }

    function analyze() {
        const pos = E.clonePosition(S.game.pos);
        const fen = E.toFEN(pos);
        setNotice('Анализ…', 5000);

        const fallback = () => {
            const r = E.evalPosition(pos, 3);
            let text;
            if (r.score > E.MATE - 1000) {
                const n = Math.ceil((E.MATE - r.score) / 100);
                text = 'Мат в ' + n;
            } else if (r.score < -E.MATE + 1000) {
                const n = Math.ceil((E.MATE + r.score) / 100);
                text = 'Мат в ' + n;
            } else {
                text = evalText(r.score, pos.side);
            }
            setNotice(text, 5000);
        };

        if (window.RZStockfish && RZStockfish.supported) {
            RZStockfish.analyze(fen, { depth: 16 }).then(res => {
                if (res.mate != null) {
                    const n = Math.abs(res.mate);
                    setNotice(res.mate > 0 ? 'Мат в ' + n : 'Мат соперника в ' + n, 5000);
                } else if (res.cp != null) {
                    setNotice(evalText(res.cp, pos.side), 5000);
                } else {
                    fallback();
                }
            }).catch(fallback);
        } else {
            fallback();
        }
    }

    // --------------------------------------------------------
    //  Сеть
    // --------------------------------------------------------
    function netSend(type, payload) {
        if (!S.mqtt || !S.mqtt.connected || !S.topic) return;
        S.mqtt.publish(S.topic, RZNET.proto.encode(S.session, type, S.netId, payload || ''));
    }

    function netSendBurst(type, payload, times) {
        const n = times || 4;
        for (let i = 0; i < n; ++i) {
            setTimeout(() => netSend(type, payload), i * 180);
        }
    }

    // --------------------------------------------------------
    //  Онлайн: RPS и выбор способностей
    // --------------------------------------------------------
    function showNetPregame(show) {
        const el = $('#netPregame');
        if (el) el.hidden = !show;
    }

    function startNetPregame() {
        S.netPregame = true;
        S.netMode = 'abilities';
        S.netState = NET.PREGAME;
        S.onlineGame = false;
        const kicker = $('.pg-kicker');
        if (kicker) kicker.textContent = 'ТЕСТОВЫЙ РЕЖИМ · ПОПРОБУЙТЕ';
        renderNetModeBar();
        S.rps = {
            my: 0, opp: 0, round: 0,
            myChoice: null, oppChoice: null,
            winner: null, reveal: null, resolving: false
        };
        S.netAbilityMe = '';
        S.netAbilityOpp = '';
        S.netBanMe = '';
        S.netBanOpp = '';
        S.netMines = [];
        S.netMinePending = -1;
        S.minePlacing = false;
        S.moonAngle = 0;
        S.moonUses = 0;
        S.mihUses = 0;
        S.mihOwner = 0;
        applyMoonRotation(0);
        S.netPregamePending = null;
        S.netLastPregame = performance.now();
        S.netLastRps = 0;
        S.netLastBan = 0;
        S.netLastPick = 0;
        S.netLastColor = 0;
        S.colorScheduled = null;
        S.pendingSun = null;
        S.netSunBuy = 0;
        showNetPregame(true);
        renderNetPregame();
    }

    function rpsCompare(my, opp) {
        if (my === opp) return 0;
        if (my === 'rock') return opp === 'scissors' ? 1 : -1;
        if (my === 'paper') return opp === 'rock' ? 1 : -1;
        return opp === 'paper' ? 1 : -1;
    }

    function rpsEmoji(choice) {
        return choice === 'rock' ? '✊'
            : choice === 'paper' ? '✋' : '✌';
    }

    function renderNetPregame() {
        if (!S.netPregame || !S.rps) {
            showNetPregame(false);
            return;
        }
        showNetPregame(true);
        const r = S.rps;
        const title = $('#pgTitle');
        const sub = $('#pgSub');
        const score = $('#pgScore');
        const rps = $('#pgRps');
        const reveal = $('#pgReveal');
        const abilities = $('#pgAbilities');
        const colors = $('#pgColors');
        const wait = $('#pgWait');
        if (!title || !sub || !score || !rps || !reveal ||
            !abilities || !colors || !wait) return;

        const bothBanned = !!(S.netBanMe && S.netBanOpp);
        const bothPicked = !!(S.netAbilityMe && S.netAbilityOpp);
        const phase = !r.winner ? 'rps'
            : !bothBanned ? 'ban'
            : !bothPicked ? 'ability' : 'color';

        score.textContent = 'Вы ' + r.my + ' : ' + r.opp +
            ' Соперник · Раунд ' + (r.round + 1);

        rps.hidden = true;
        reveal.hidden = true;
        abilities.hidden = true;
        colors.hidden = true;
        wait.textContent = '';

        if (phase === 'rps') {
            title.textContent = 'Камень, ножницы, бумага';
            sub.textContent = 'До 3 побед. Победитель выбирает способность первым.';
            if (r.reveal) {
                reveal.hidden = false;
                const res = r.reveal.result;
                const cls = res > 0 ? 'pg-win' : res < 0 ? 'pg-lose' : 'pg-tie';
                const txt = res > 0 ? 'Вы выиграли раунд'
                    : res < 0 ? 'Соперник выиграл раунд'
                    : 'Ничья — переиграем';
                reveal.innerHTML =
                    '<div class="pg-vs"><span>' + rpsEmoji(r.reveal.my) +
                    '</span><span>' + rpsEmoji(r.reveal.opp) + '</span></div>' +
                    '<span class="' + cls + '">' + txt + '</span>';
                wait.textContent = 'Следующий раунд…';
            } else {
                rps.hidden = false;
                $$('#pgRps button').forEach(b => {
                    b.disabled = !!r.myChoice;
                });
                wait.textContent = r.myChoice
                    ? 'Ждём выбор соперника…' : 'Выберите фигуру';
            }
            return;
        }

        if (phase === 'ban') {
            title.textContent = 'Бан героев';
            sub.textContent = 'Победитель RPS банит первым, затем соперник. Забаненный герой недоступен обоим.';
            abilities.hidden = false;
            const banTurn = !S.netBanMe && (
                r.winner === 'me' || !!S.netBanOpp);
            abilities.innerHTML = NET_ABILITIES.map(a => {
                const mine = a.id === S.netBanMe;
                const theirs = a.id === S.netBanOpp;
                const banned = mine || theirs;
                const can = banTurn && !banned && !a.soon;
                const note = a.soon ? ' · скоро' : banned
                    ? (mine ? ' · ваш бан' : ' · бан соперника')
                    : '';
                return '<button class="pg-ability' +
                    (banned ? ' is-banned' : '') + '" type="button"' +
                    ' data-ban="' + a.id + '"' +
                    (can ? '' : ' disabled') + '>' +
                    '<img src="' + a.avatar + '" alt="">' +
                    '<span><span class="pga-name">' + a.name + note +
                    '</span>' +
                    '<span class="pga-desc">' + a.desc + '</span></span></button>';
            }).join('');
            wait.textContent = banTurn ? 'Забаньте одного героя'
                : (S.netBanMe ? 'Соперник выбирает бан…'
                    : 'Соперник банит первым…');
            return;
        }

        if (phase === 'ability') {
            title.textContent = 'Выбор способности';
            sub.textContent = 'Победитель RPS выбирает первым, затем проигравший из оставшихся.';
            abilities.hidden = false;
            const myTurn = !S.netAbilityMe && (
                r.winner === 'me' || !!S.netAbilityOpp);
            abilities.innerHTML = NET_ABILITIES.map(a => {
                const banned = a.id === S.netBanMe ||
                    a.id === S.netBanOpp;
                const taken = banned || a.id === S.netAbilityMe ||
                    a.id === S.netAbilityOpp;
                const can = myTurn && !taken && !a.soon;
                const note = a.soon ? ' · скоро'
                    : banned ? ' · забанен'
                    : taken ? ' · выбрано' : '';
                return '<button class="pg-ability' +
                    (banned ? ' is-banned' : '') + '" type="button"' +
                    ' data-ability="' + a.id + '"' +
                    (can ? '' : ' disabled') + '>' +
                    '<img src="' + a.avatar + '" alt="">' +
                    '<span><span class="pga-name">' + a.name + note +
                    '</span>' +
                    '<span class="pga-desc">' + a.desc + '</span></span></button>';
            }).join('');
            wait.textContent = myTurn
                ? 'Выберите способность'
                : 'Соперник выбирает способность…';
            return;
        }

        title.textContent = 'Выбор цвета';
        sub.textContent = 'Победитель RPS выбирает, за кого играть.';
        if (r.winner === 'me') {
            if (S.colorScheduled) {
                wait.textContent = 'Партия начнётся через пару секунд…';
            } else {
                colors.hidden = false;
                $$('#pgColors button').forEach(b => { b.disabled = false; });
                wait.textContent = 'Выберите цвет';
            }
        } else {
            wait.textContent = 'Соперник выбирает цвет…';
        }
    }

    function rpsChoice(choice) {
        if (!S.netPregame || !S.rps || S.rps.winner ||
            S.rps.myChoice || !['rock', 'paper', 'scissors'].includes(choice))
            return;
        S.rps.myChoice = choice;
        netSendBurst('RPS', S.rps.round + '|' + choice, 3);
        renderNetPregame();
        resolveRps();
    }

    function resolveRps() {
        const r = S.rps;
        if (!r || r.resolving || r.winner ||
            !r.myChoice || !r.oppChoice) return;
        r.resolving = true;
        const result = rpsCompare(r.myChoice, r.oppChoice);
        if (result > 0) r.my++;
        else if (result < 0) r.opp++;
        r.reveal = { my: r.myChoice, opp: r.oppChoice, result };
        renderNetPregame();
        setTimeout(() => {
            if (!S.netPregame || S.rps !== r) return;
            if (r.my >= 3 || r.opp >= 3) {
                r.winner = r.my >= 3 ? 'me' : 'opp';
                r.reveal = null;
                r.resolving = false;
                renderNetPregame();
            } else {
                r.round++;
                r.myChoice = null;
                r.oppChoice = null;
                r.reveal = null;
                r.resolving = false;
                renderNetPregame();
            }
        }, 1400);
    }

    function banNetHero(id) {
        if (!S.netPregame || !S.rps || S.rps.winner == null) return;
        const hero = netAbilityById(id);
        if (!hero || hero.soon) return;
        if (S.netBanMe) return;
        if (id === S.netBanMe || id === S.netBanOpp) return;
        const myTurn = S.rps.winner === 'me' || !!S.netBanOpp;
        if (!myTurn) return;
        S.netBanMe = id;
        netSendBurst('BAN',
            (S.rps.winner === 'me' ? 'winner' : 'loser') + '|' + id, 5);
        renderNetPregame();
    }

    function pickNetAbility(id) {
        if (!S.netPregame || !S.rps || S.rps.winner == null) return;
        if (!S.netBanMe || !S.netBanOpp) return;
        if (S.netAbilityMe || S.netAbilityOpp === id ||
            S.netAbilityMe === id || !netAbilityById(id)) return;
        if (netAbilityById(id).soon) return;
        if (id === S.netBanMe || id === S.netBanOpp) return;
        const myTurn = !S.netAbilityMe && (
            S.rps.winner === 'me' || !!S.netAbilityOpp);
        if (!myTurn) return;
        S.netAbilityMe = id;
        netSendBurst('PICK',
            (S.rps.winner === 'me' ? 'winner' : 'loser') + '|' + id, 5);
        renderNetPregame();
    }

    function chooseNetColor(chosen) {
        if (!S.netPregame || !S.rps || S.rps.winner !== 'me') return;
        if (!S.netAbilityMe || !S.netAbilityOpp) return;
        if (chosen !== 'w' && chosen !== 'b') return;
        if (S.colorScheduled) return;
        const at = Date.now() + 2400;
        S.colorScheduled = { chosen, at, until: at + 5000 };
        netSendBurst('COLOR', chosen + '|' + at, 6);
        renderNetPregame();
        setTimeout(() => {
            const sc = S.colorScheduled;
            if (!sc || sc.chosen !== chosen) return;
            S.colorScheduled = null;
            S.netPregame = false;
            showNetPregame(false);
            const color = chosen === 'w' ? E.WHITE : E.BLACK;
            startOnlineGame(color, S.timeMinutes);
        }, 2400);
    }

    function showNetAbilities() {
        const box = $('#netAbilities');
        if (!box) return;
        const show = S.mode === MODE.NET && S.onlineGame &&
            S.netAbilityMe && S.netAbilityOpp;
        box.hidden = !show;
        if (!show) return;
        const my = netAbilityById(S.netAbilityMe);
        const opp = netAbilityById(S.netAbilityOpp);
        const a = $('#naMy'), b = $('#naOpp');
        let myText = my ? my.short : '—';
        if (S.netAbilityMe === 'sunflower')
            myText += ' · ☀ ' + netSunBank(S.onlineColor);
        if (a) a.textContent = myText;
        if (b) b.textContent = opp ? opp.short : '—';
    }

    function setNetStatus(text, error) {
        S.netStatus = text;
        const el = $('#lobbyStatus');
        el.textContent = text;
        el.classList.toggle('error', !!error);
        renderStatus();
    }

    function showLobbyRoom() {
        const box = $('#roomBox');
        const pretty = S.room.slice(0, 4) + '-' + S.room.slice(4);
        $('#roomCode').textContent = pretty;
        $('#roomHint').textContent = S.host
            ? 'Передайте код другу или ссылку'
            : 'Ждём подтверждения хоста…';
        box.hidden = !S.room;
        $('#btnCancel').hidden = S.netState === NET.LOBBY;
        $('#btnCreate').disabled = S.netState !== NET.LOBBY && S.netState !== NET.ERROR;
        $('#btnJoin').disabled = S.netState !== NET.LOBBY && S.netState !== NET.ERROR;
        $('#roomInput').disabled = S.netState !== NET.LOBBY && S.netState !== NET.ERROR;
        $('#lobbyHelp').hidden = S.netState === NET.WAITING;
        renderNetModeBar();
        if (window.RZPresence) RZPresence.setStatus(presenceStatus());
    }

    function netConnect() {
        return new Promise((resolve, reject) => {
            if (S.mqtt && S.mqtt.connected) { resolve(); return; }
            const mqtt = new RZNET.Realtime(CFG.supabaseUrl, CFG.supabaseKey);
            S.mqtt = mqtt;
            mqtt.onMessage = (topic, text) => {
                const msg = RZNET.proto.decode(text);
                if (!msg) return;
                handleNetMessage(msg);
            };
            mqtt.onClose = () => {
                if (S.online && S.netState >= NET.CONNECTING) {
                    if (S.onlineGame && !S.over)
                        endOnlineGame(0, 'Соединение потеряно');
                    S.netState = NET.ERROR;
                    setNetStatus('Соединение с сервером потеряно', true);
                    showLobbyRoom();
                }
            };
            mqtt.connect(S.netId).then(resolve, reject);
        });
    }

    function accountName() {
        if (!window.RZAccount) return '';
        const cur = RZAccount.current();
        return cur ? String(cur.name || '').slice(0, 24) : '';
    }

    function safeAvatar(s) {
        const v = String(s || '');
        if (!v || v.length > 30000) return '';
        return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v)
            ? v : '';
    }

    function accountAvatar() {
        if (!window.RZAccount) return '';
        const cur = RZAccount.current();
        return cur ? safeAvatar(cur.stats.avatar) : '';
    }

    function netProfilePayload() {
        const n = accountName();
        const a = accountAvatar();
        return (n || a) ? n + '|' + a : '';
    }

    function netStartPayload() {
        return S.netMode + '|' + String(S.timeMinutes) + '|' +
            accountName() + '|' + accountAvatar();
    }

    function renderNetModeBar() {
        const bar = $('#netModeBar');
        if (!bar) return;
        const abilities = S.netMode === 'abilities';
        const title = $('#netModeTitle');
        const badge = $('#netModeBadge');
        const sub = $('#netModeSub');
        if (title) title.textContent = abilities
            ? 'Сеть со способностями' : 'Обычная партия';
        if (badge) badge.hidden = !abilities;
        if (sub) sub.textContent = abilities
            ? 'RPS, выбор особого гостя и его способность. Возможны ошибки.'
            : 'Без способностей. Хост играет белыми.';
    }

    function createGame(inviteTarget) {
        S.online = true;
        S.opponentName = '';
        S.opponentAvatar = '';
        S.room = RZNET.randomId(8);
        S.session = RZNET.randomId(8, '0123456789abcdef');
        S.topic = CFG.topicPrefix + S.room;
        S.host = true;
        S.onlineColor = E.WHITE;
        S.netState = NET.CONNECTING;
        setNetStatus('Подключение к серверу…');
        showLobbyRoom();

        netConnect().then(() => {
            setNetStatus('Подключение к комнате…');
            S.mqtt.subscribe(S.topic, () => {
                if (!S.online || !S.mqtt || !S.mqtt.connected) return;
                S.netState = NET.WAITING;
                setNetStatus('Ожидание соперника…');
                netSend('CREATE', String(S.timeMinutes));
                S.netLastCreate = performance.now();
                S.netLastRecv = performance.now();
                showLobbyRoom();
                startNetTimer();
                if (inviteTarget && inviteTarget.peerId && window.RZPresence) {
                    RZPresence.invite(inviteTarget.peerId, S.room,
                        accountName() || 'Гость');
                }
            });
        }, (err) => {
            S.netState = NET.ERROR;
            setNetStatus('Не удалось подключиться: ' + err.message, true);
            showLobbyRoom();
        });
    }

    function joinGame(joinCode) {
        S.online = true;
        S.opponentName = '';
        const code = String(joinCode || ($('#roomInput').value || ''))
            .trim().toLowerCase().replace(/[^a-z0-9]/g, '');
        if (code.length !== 8) {
            setNetStatus('Введите 8-символьный код комнаты', true);
            return;
        }
        S.room = code;
        S.session = '';
        S.topic = CFG.topicPrefix + code;
        S.host = false;
        S.netState = NET.CONNECTING;
        setNetStatus('Подключение к комнате…');
        showLobbyRoom();

        netConnect().then(() => {
            setNetStatus('Подключение к комнате…');
            S.mqtt.subscribe(S.topic, () => {
                if (!S.online || !S.mqtt || !S.mqtt.connected) return;
                S.netState = NET.WAITING;
                setNetStatus('Подключение к комнате…');
                netSend('JOIN', netProfilePayload());
                S.netLastJoin = performance.now();
                S.netLastRecv = performance.now();
                S.netWaitStart = performance.now();
                showLobbyRoom();
                startNetTimer();
            });
        }, (err) => {
            S.netState = NET.ERROR;
            setNetStatus('Не удалось подключиться: ' + err.message, true);
            showLobbyRoom();
        });
    }

    function startNetTimer() {
        if (S.netTimer) clearInterval(S.netTimer);
        S.netTimer = setInterval(netTick, 1000);
    }

    function netTick() {
        if (!S.online && !S.mqtt) return;
        const now = performance.now();
        if (S.netState === NET.WAITING) {
            if (S.host) {
                if (now - S.netLastCreate > 2000) {
                    netSend('CREATE', String(S.timeMinutes));
                    S.netLastCreate = now;
                }
            } else {
                if (now - S.netLastJoin > 1500) {
                    netSend('JOIN', netProfilePayload());
                    S.netLastJoin = now;
                }
                if (now - S.netWaitStart > 35000) {
                    S.netState = NET.ERROR;
                    setNetStatus('Хост не найден. Проверьте код комнаты.', true);
                    if (S.mqtt) S.mqtt.close();
                    showLobbyRoom();
                }
            }
        }
        if (S.netState === NET.PREGAME && S.netPregame && S.rps) {
            if (S.host && !S.rps.winner && S.rps.round === 0 &&
                !S.rps.my && !S.rps.opp &&
                !S.rps.myChoice && !S.rps.oppChoice &&
                now - S.netLastPregame > 1800) {
                netSend('PREGAME', netStartPayload());
                S.netLastPregame = now;
            }
            if (!S.rps.winner && S.rps.myChoice && !S.rps.oppChoice &&
                now - S.netLastRps > 900) {
                netSend('RPS', S.rps.round + '|' + S.rps.myChoice);
                S.netLastRps = now;
            }
            const role = S.rps.winner === 'me' ? 'winner' : 'loser';
            if (S.rps.winner && S.netBanMe && !S.netBanOpp &&
                now - S.netLastBan > 900) {
                netSend('BAN', role + '|' + S.netBanMe);
                S.netLastBan = now;
            }
            if (S.rps.winner && S.netBanMe && S.netBanOpp &&
                S.netAbilityMe && !S.netAbilityOpp &&
                now - S.netLastPick > 900) {
                netSend('PICK', role + '|' + S.netAbilityMe);
                S.netLastPick = now;
            }
        }
        if (S.colorScheduled && Date.now() < S.colorScheduled.until &&
            now - S.netLastColor > 900) {
            netSend('COLOR', S.colorScheduled.chosen + '|' +
                S.colorScheduled.at);
            S.netLastColor = now;
        }
        if (S.onlineGame && S.netState === NET.PLAYING) {
            if (S.host && S.netMode === 'classic' && !S.netGuestSeen &&
                now - S.netStartAt < 12000 &&
                now - S.netLastStart > 700) {
                netSend('START', netStartPayload());
                S.netLastStart = now;
            }
            if (now - S.netLastPing > 3000) {
                netSend('PING');
                S.netLastPing = now;
            }
            if (!S.over && S.netLastRecv && now - S.netLastRecv > 20000) {
                endOnlineGame(0, 'Соперник отключился');
            }
        }
    }

    function startOnlineGame(color, minutes) {
        S.mode = MODE.NET;
        S.aiSetup = false;
        S.legendsGame = false;
        S.online = true;
        S.onlineGame = true;
        S.netPregame = false;
        if (S.netMode !== 'abilities') {
            S.netAbilityMe = '';
            S.netAbilityOpp = '';
            S.netBanMe = '';
            S.netBanOpp = '';
        }
        S.netMines = [];
        S.netMinePending = -1;
        S.minePlacing = false;
        S.moonAngle = 0;
        S.moonUses = 0;
        S.mihUses = 0;
        S.mihOwner = 0;
        applyMoonRotation(0);
        S.colorScheduled = null;
        showNetPregame(false);
        S.onlineColor = color;
        S.timeMinutes = minutes;
        S.netState = NET.PLAYING;
        S.netLastRecv = performance.now();
        S.netLastPing = performance.now();
        S.netGuestSeen = false;
        S.netStartAt = performance.now();
        S.netLastStart = 0;
        S.drawOut = S.drawIn = false;
        S.rematchOut = S.rematchIn = false;
        S.chatLog = [];
        S.chatTab = false;
        S.chatUnread = false;
        S.flip = color === E.BLACK;
        S.netStatus = 'Игра по сети';
        S.netSkip = { [E.WHITE]: 0, [E.BLACK]: 0 };
        S.netSunSpent = { [E.WHITE]: 0, [E.BLACK]: 0 };
        S.netSunStartTotal = 0;
        S.netMandomSaves = { [E.WHITE]: 2, [E.BLACK]: 2 };
        S.pendingSun = null;
        S.netSunBuy = 0;
        S.netPassSeq = 0;
        S.netPassTimer = null;
        newGame();
        S.netSunStartTotal = S.clockMsW + S.clockMsB;
        // В сетевой партии оценки не считаем
        S.clockRun = true;
        S.clockStamp = performance.now();
        updateSeg();
        switchPanels();
        renderNetModeBar();
        render();
        showLobbyRoom();
        setNotice('Партия началась', 2500);
        if (S.onlineColor === E.BLACK) SND.play('end');
        if (!S.host) netSend('PING');
    }

    // --------------------------------------------------------
    //  Онлайн: способности особых гостей
    // --------------------------------------------------------
    function netAbilityForColor(color) {
        if (!isNetGame() || !S.onlineGame) return '';
        return color === S.onlineColor ? S.netAbilityMe : S.netAbilityOpp;
    }

    function netHash(str) {
        let h = 2166136261;
        for (let i = 0; i < str.length; ++i) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function netMoverMoves(mover) {
        const start = mover === E.WHITE ? 0 : 1;
        const len = S.game.moves.length;
        if (len <= start) return 0;
        return Math.floor((len - start + 1) / 2);
    }

    function netLevi(owner, m) {
        const sq = m.to, pc = S.game.pos.board[sq];
        if (!pc || E.ptype(pc) === E.KING) return;
        playLeviLaser(sq, () => {
            if (S.game.pos.board[sq] !== pc) return;
            S.game.pos.board[sq] = 0;
            refreshLegal(); render(); renderMaterial(); renderStatus();
            updateButtons();
            setNotice(owner === S.onlineColor
                ? 'Ваш лазер испепелил фигуру соперника'
                : 'Лазер соперника испепелил вашу фигуру', 2800);
        }, owner);
    }

    function netJeffrey(owner, ply) {
        const victim = -owner, pos = S.game.pos;
        const pawns = [];
        for (let sq = 0; sq < 64; ++sq)
            if (pos.board[sq] === victim * E.PAWN) pawns.push(sq);
        if (!pawns.length) return;
        pawns.sort((a, b) => a - b);
        const from = pawns[netHash(S.session + '|jeff|' + ply) %
            pawns.length];
        const rank = owner === E.BLACK ? 5 : 2;
        let to = -1;
        for (let file = 0; file < 8 && to < 0; ++file) {
            const sq = E.sqOf(file, rank);
            if (pos.board[sq]) continue;
            pos.board[from] = 0;
            pos.board[sq] = owner * E.PAWN;
            const bad = E.inCheck(pos, victim) || E.inCheck(pos, owner);
            pos.board[sq] = 0;
            pos.board[from] = victim * E.PAWN;
            if (!bad) to = sq;
        }
        if (to < 0) return;
        pos.board[from] = 0;
        pos.board[to] = owner * E.PAWN;
        refreshLegal(); render(); renderMaterial(); renderStatus();
        updateButtons();
        setNotice(owner === S.onlineColor
            ? 'Jeffrey забрал пешку соперника'
            : 'Jeffrey соперника забрал вашу пешку', 2800);
        jeffStealSound();
        SND.playFor('laugh', 2500);
        animateJeffSteal(from, to, victim * E.PAWN, owner * E.PAWN);
    }

    function netWheel(owner, ply) {
        const sector = netHash(S.session + '|wheel|' + ply) % 6;
        const opp = -owner, pos = S.game.pos;
        if (sector === 0) {
            for (let sq = 0; sq < 64; ++sq) {
                const p = pos.board[sq];
                if (!p || E.colorOf(p) !== owner ||
                    E.ptype(p) === E.KING) continue;
                pos.board[sq] = owner * E.QUEEN;
            }
        } else if (sector === 1) {
            netWheelVisual(1);
            endOnlineGame(owner, 'Колесо MELLSTROY: поражение');
            return;
        } else if (sector === 2) {
            const rank = owner === E.BLACK ? 7 : 0;
            for (let file = 0; file < 8; ++file) {
                const sq = E.sqOf(file, rank);
                if (pos.board[sq]) continue;
                pos.board[sq] = owner * E.QUEEN;
                const bad = E.inCheck(pos, opp) || E.inCheck(pos, owner);
                pos.board[sq] = 0;
                if (!bad) { pos.board[sq] = owner * E.QUEEN; break; }
            }
        } else if (sector === 3) {
            S.netSkip[opp] = (S.netSkip[opp] || 0) + 3;
        } else if (sector === 4) {
            const list = [];
            for (let sq = 0; sq < 64; ++sq) {
                const p = pos.board[sq];
                if (p && E.colorOf(p) === opp && E.ptype(p) !== E.KING)
                    list.push(sq);
            }
            list.sort((a, b) => a - b);
            for (let i = 0; i < Math.min(2, list.length); ++i)
                pos.board[list[i]] = 0;
        } else {
            const backRank = opp === E.BLACK ? 7 : 0;
            for (let sq = 0; sq < 64; ++sq) {
                const p = pos.board[sq];
                if (!p || E.colorOf(p) !== opp ||
                    E.ptype(p) === E.KING) continue;
                if (E.rankOf(sq) === backRank) continue;
                pos.board[sq] = opp * E.PAWN;
            }
        }
        refreshLegal(); render(); renderMaterial(); renderStatus();
        updateButtons();
        const names = ['Ферзи', 'Поражение', 'Ферзь', 'Пропуск 3 ходов',
            '−2 фигуры', 'Пешки'];
        setNotice('Колесо MELLSTROY: ' + names[sector], 3000);
        netWheelVisual(sector);
        if (sector === 3) netMaybeAutoPass();
    }

    function netWheelVisual(sector) {
        const names = ['Ферзи', 'Поражение', 'Ферзь',
            'Пропуск 3 ходов', '−2 фигуры', 'Пешки'];
        (async () => {
            const token = await spinMellstroyWheel(sector, 6, 4200, 4,
                'Колесо MELLSTROY');
            if (!token) return;
            const result = $('#wheelResult');
            if (result) result.innerHTML = '<b>' + names[sector] + '</b>';
            await new Promise(r => setTimeout(r, 1600));
            if (S.wheelToken !== token) return;
            hideMellstroyWheel();
        })();
    }

    function netSunEarned() {
        if (!S.netSunStartTotal) return 0;
        return Math.max(0, Math.floor(
            (S.netSunStartTotal - (S.clockMsW + S.clockMsB)) / 15000));
    }

    function netSunBank(color) {
        const spent = (S.netSunSpent && S.netSunSpent[color]) || 0;
        return Math.min(10, Math.max(0, netSunEarned() - spent));
    }

    function netSunCandidates(owner, type) {
        const pos = S.game.pos;
        const last = owner === E.BLACK ? 7 : 0;
        const penult = owner === E.BLACK ? 6 : 1;
        const ranks = type === E.PAWN ? [penult] : [last, penult];
        const out = [];
        for (const rank of ranks) {
            for (let file = 0; file < 8; ++file) {
                const sq = E.sqOf(file, rank);
                if (pos.board[sq]) continue;
                pos.board[sq] = owner * type;
                const bad = E.inCheck(pos, -owner) ||
                    E.inCheck(pos, owner);
                pos.board[sq] = 0;
                if (!bad) out.push(sq);
            }
        }
        return out;
    }

    function netSunPlaceSquare(owner, type, sq) {
        if (!isNetGame() || !S.onlineGame || S.over) return false;
        if (S.game.pos.side !== owner || S.pendingSun ||
            S.netSunBuy !== type) return false;
        const cost = type;
        if (netSunBank(owner) < cost) return false;
        if (!netSunCandidates(owner, type).includes(sq)) return false;
        S.game.pos.board[sq] = owner * type;
        S.netSunSpent[owner] = (S.netSunSpent[owner] || 0) + cost;
        S.pendingSun = { type, sq, cost };
        S.netSunBuy = 0;
        refreshLegal(); render(); sunPlaceGlow(sq);
        setNotice('Sunflower выставил ' + guestPieceName(type) +
            ' за ' + cost + ' ☀', 2600);
        return true;
    }

    function renderNetSunPanel() {
        const panel = $('#netSunPanel');
        if (!panel) return;
        const show = isNetGame() && S.onlineGame &&
            S.netAbilityMe === 'sunflower' && !S.over &&
            S.game.pos.side === S.onlineColor;
        panel.hidden = !show;
        if (!show) {
            S.netSunBuy = 0;
            return;
        }
        const bank = netSunBank(S.onlineColor);
        const count = $('#netSunCount');
        if (count) count.textContent = bank;
        const pending = !!S.pendingSun;
        $$('#netSunPanel .nsp-buttons button').forEach(b => {
            const t = parseInt(b.dataset.sunPiece, 10);
            b.disabled = pending || t > bank;
            b.classList.toggle('active', S.netSunBuy === t);
        });
        const hint = $('#netSunHint');
        if (hint) {
            hint.textContent = pending ? 'Фигура выставлена — сделайте ход'
                : S.netSunBuy ? 'Кликните клетку'
                : 'Выберите фигуру';
        }
        const cancel = $('#netSunCancel');
        if (cancel) cancel.hidden = !(S.netSunBuy || pending);
    }

    function renderNetSunTargets() {
        const layer = $('#marks');
        if (!layer) return;
        layer.querySelectorAll('.sun-target').forEach(e => e.remove());
        if (!S.netSunBuy || !isNetGame() || !S.onlineGame ||
            S.game.pos.side !== S.onlineColor || S.pendingSun) return;
        const sqs = netSunCandidates(S.onlineColor, S.netSunBuy);
        for (const sq of sqs) {
            const d = viewDisplay(sq);
            const el = document.createElement('div');
            el.className = 'sun-target';
            el.style.left = (d.col * 12.5) + '%';
            el.style.top = (d.row * 12.5) + '%';
            layer.appendChild(el);
        }
    }

    function netSunflowerAuto(owner) {
        if (S.game.pos.side !== owner || owner !== S.onlineColor) return;
        const bank = netSunBank(owner);
        if (bank <= 0) return;
        const costs = [
            [E.QUEEN, 5], [E.ROOK, 4], [E.BISHOP, 3],
            [E.KNIGHT, 2], [E.PAWN, 1]
        ];
        const pick = costs.find(([type, cost]) => cost <= bank);
        if (!pick) return;
        const type = pick[0], cost = pick[1];
        const pos = S.game.pos;
        const last = owner === E.BLACK ? 7 : 0;
        const penult = owner === E.BLACK ? 6 : 1;
        const ranks = type === E.PAWN ? [penult] : [last, penult];
        let to = -1;
        for (const rank of ranks) {
            for (let file = 0; file < 8 && to < 0; ++file) {
                const sq = E.sqOf(file, rank);
                if (pos.board[sq]) continue;
                pos.board[sq] = owner * type;
                const bad = E.inCheck(pos, -owner) ||
                    E.inCheck(pos, owner);
                pos.board[sq] = 0;
                if (!bad) to = sq;
            }
            if (to >= 0) break;
        }
        if (to < 0) return;
        pos.board[to] = owner * type;
        S.netSunSpent[owner] = (S.netSunSpent[owner] || 0) + cost;
        S.pendingSun = { type, sq: to, cost };
        refreshLegal(); render(); renderMaterial(); renderStatus();
        updateButtons();
        setNotice('Sunflower купил ' + guestPieceName(type) +
            ' за ' + cost + ' ☀', 2600);
    }

    function netPlaceMine(sq) {
        if (!S.minePlacing || !isNetGame() || !S.onlineGame || S.over)
            return false;
        if (S.netAbilityMe !== 'techies') { S.minePlacing = false; return false; }
        if (sq < 0) return false;
        const rank = E.rankOf(sq);
        const ownHalf = S.onlineColor === E.WHITE ? rank <= 3 : rank >= 4;
        if (!ownHalf) {
            setNotice('Мины можно ставить только на своей половине', 2400);
            return true;
        }
        if (S.netMines.length >= 3) {
            S.minePlacing = false;
            updateButtons();
            return false;
        }
        if (S.game.pos.board[sq]) {
            setNotice('Мина ставится только на пустую клетку', 2000);
            return true;
        }
        if (S.netMines.includes(sq)) {
            setNotice('Здесь уже стоит мина', 1800);
            return true;
        }
        S.netMines.push(sq);
        netSendBurst('MINED', String(S.netMines.length), 3);
        setNotice('Мина поставлена · осталось ' +
            (3 - S.netMines.length), 2200);
        if (S.netMines.length >= 3) S.minePlacing = false;
        renderMarks();
        updateButtons();
        return true;
    }

    function netTechMineCheck(m, opts, ply) {
        if (!isNetGame() || !S.onlineGame || S.over || !opts || !opts.remote)
            return false;
        if (S.netAbilityMe !== 'techies') return false;
        const idx = S.netMines.indexOf(m.to);
        if (idx < 0) return false;
        S.netMines.splice(idx, 1);
        netSendBurst('MINE_REVEAL', m.to + '|' + ply, 5);
        startMineReveal(m.to, { net: true });
        return true;
    }

    function netMineHit(payload) {
        if (!S.onlineGame) return;
        const p = String(payload || '').split('|');
        const sq = parseInt(p[0], 10);
        if (!(sq >= 0 && sq < 64)) return;
        if (S.mineReveal && S.mineReveal.sq === sq) return;
        const pc = S.game.pos.board[sq];
        if (!pc || E.ptype(pc) === E.KING) {
            S.netMinePending = sq;
            return;
        }
        S.netMinePending = -1;
        S.game.pos.board[sq] = 0;
        refreshLegal();
        render();
        renderMaterial();
        renderStatus();
        updateButtons();
        SND.play('capture');
        setNotice('Вы наступили на мину Techies', 3200);
    }

    function netMaybeAbility(m, before, opts, ply) {
        if (!isNetGame() || !S.onlineGame || S.over || S.mandomOpen)
            return;
        const mover = before.side;
        const owner = -mover;
        const ability = netAbilityForColor(owner);
        if (ability) {
            if (opts && opts.blunder &&
                (ability === 'levi-mittens' || ability === 'mellstroy')) {
                if (ability === 'levi-mittens') netLevi(owner, m);
                else netWheel(owner, ply);
                return;
            }
            if (ability === 'jeffrey' && netMoverMoves(mover) % 3 === 0) {
                netJeffrey(owner, ply);
                return;
            }
            if (ability === 'sunflower' && owner === S.onlineColor)
                renderNetSunPanel();
        }
        // Trollface: владелец троллит соперника сразу после своего хода.
        if (mover === S.onlineColor &&
            netAbilityForColor(mover) === 'trollface') {
            netTrollForce();
        }
    }

    function netTrollForce() {
        if (!isNetGame() || !S.onlineGame || S.over) return;
        if (S.trollNetPending || S.animating || S.mandomOpen ||
            S.reviewPly >= 0) return;
        if (S.game.pos.side === S.onlineColor) return;
        if (S.game.moves.length - (S.trollNetLastPly || 0) < 7) return;
        const moves = E.legalMoves(S.game.pos);
        if (!moves.length) return;
        const pick = moves[Math.floor(Math.random() * moves.length)];
        S.trollNetPending = true;
        S.trollNetLastPly = S.game.moves.length + 1;
        SND.play('troll');
        showTrollFlash();
        applyMove(pick, { forced: true });
        netSendBurst('TROLL', E.uciOf(pick) + '|' + S.game.moves.length, 6);
        setNotice('Trollface сделал ход за соперника. Проблема?', 3200);
        S.trollNetPending = false;
    }

    function netMaybeAutoPass() {
        if (!isNetGame() || !S.onlineGame || S.over || S.mandomOpen)
            return;
        const my = S.onlineColor;
        if (S.game.pos.side !== my) return;
        if (!S.netSkip || !S.netSkip[my]) return;
        if (S.netPassTimer) return;
        if (E.inCheck(S.game.pos, my)) {
            S.netSkip[my] = 0;
            netSendBurst('SKIP_END', String(my), 3);
            return;
        }
        setNotice('Пропуск хода…', 1500);
        S.netPassTimer = setTimeout(() => {
            S.netPassTimer = null;
            netPass();
        }, 700);
    }

    function netPass() {
        if (!isNetGame() || !S.onlineGame || S.over) return;
        const my = S.onlineColor;
        if (S.game.pos.side !== my || !S.netSkip[my]) return;
        S.netSkip[my]--;
        S.netPassSeq = (S.netPassSeq || 0) + 1;
        S.game.pos.side = -my;
        S.game.pos.ep = -1;
        S.game.pos.halfmove++;
        S.clockStamp = performance.now();
        refreshLegal(); render(); renderStatus(); updateButtons();
        netSendBurst('PASS', S.netPassSeq + '|' + my, 4);
        setNotice('Ход пропущен', 1600);
    }

    function netMandomWillSave(winner) {
        if (!isNetGame() || !S.onlineGame) return false;
        const loser = -winner;
        return netAbilityForColor(loser) === 'ringo' &&
            (S.netMandomSaves[loser] || 0) > 0;
    }

    async function netMandom(winner) {
        if (!isNetGame() || S.mandomOpen ||
            !netMandomWillSave(winner)) return;
        const gameRef = S.game;
        const loser = -winner;
        S.netMandomSaves[loser]--;
        const total = S.game.moves.length;
        const back = Math.min(50, total);
        const target = total - back;
        const token = (S.mandomToken || 0) + 1;
        S.mandomToken = token;
        S.mandomOpen = true;
        S.mandomClockWasRun = S.clockRun;
        S.clockRun = false;
        S.clockStamp = performance.now();
        updateClocks();
        const overlay = $('#mandomOverlay');
        const result = $('#mandomResult');
        if (!overlay || !result) { hideMandom(); return; }
        overlay.hidden = false;
        result.innerHTML = 'Время назад…';
        requestAnimationFrame(() => overlay.classList.add('open'));
        SND.play('mandom');
        await new Promise(r => setTimeout(r, 2100));
        if (S.mandomToken !== token || S.game !== gameRef) return;
        overlay.classList.add('rewinding');
        result.innerHTML = 'Отматываем время…';
        S.gradeSq = -1;
        S.lastGrade = E.G_NONE;
        const stepMs = 80;
        for (let i = 0; i < back; ++i) {
            if (S.mandomToken !== token || S.game !== gameRef) return;
            const m = S.game.moves[S.game.moves.length - 1];
            if (!m) break;
            const mover = -S.game.pos.side;
            const piece = S.game.pos.board[m.to];
            const hide = [m.to];
            let rookFrom = -1, rookTo = -1;
            if (m.flags & (E.F_CASTLE_K | E.F_CASTLE_Q)) {
                if (m.flags & E.F_CASTLE_K) {
                    rookTo = mover === E.WHITE ? 5 : 61;
                    rookFrom = mover === E.WHITE ? 7 : 63;
                } else {
                    rookTo = mover === E.WHITE ? 3 : 59;
                    rookFrom = mover === E.WHITE ? 0 : 56;
                }
                hide.push(rookTo);
            }
            renderPieces(hide);
            const jobs = [ghostMove(m.to, m.from, piece, stepMs)];
            if (rookTo >= 0) {
                const rp = S.game.pos.board[rookTo];
                if (rp) jobs.push(ghostMove(rookTo, rookFrom, rp, stepMs));
            }
            await Promise.all(jobs);
            if (S.mandomToken !== token || S.game !== gameRef) return;
            S.game.undoLast();
            S.san.pop();
            S.grades.pop();
            const hm = S.clockHistory && S.clockHistory[S.game.moves.length];
            if (hm) {
                S.clockMsW = hm.w;
                S.clockMsB = hm.b;
            }
            const last = S.game.moves[S.game.moves.length - 1];
            S.lastMove = last ? { from: last.from, to: last.to } : null;
            S.checkSq = E.inCheck(S.game.pos, S.game.pos.side)
                ? E.findKing(S.game.pos, S.game.pos.side) : -1;
            S.mateSq = -1;
            render();
            if (m.flags & E.F_EP) {
                mandomReturnGlow(m.to + (mover === E.WHITE ? -8 : 8));
            } else if (m.flags & E.F_CAPTURE) {
                mandomReturnGlow(m.to);
            }
        }
        overlay.classList.remove('rewinding');
        S.san.splice(target);
        S.grades.splice(target);
        const finalClock = S.clockHistory && S.clockHistory[target];
        if (finalClock) {
            S.clockMsW = finalClock.w;
            S.clockMsB = finalClock.b;
        }
        if (S.clockHistory) S.clockHistory.length = target + 1;
        S.over = false;
        S.result = 0;
        S.overText = '';
        S.selected = -1;
        S.legal = [];
        S.premove = null;
        S.annotations = [];
        S.rDrag = null;
        S.leviRemovals = [];
        S.jeffSteals = [];
        S.sunPlacements = [];
        S.netSkip = { [E.WHITE]: 0, [E.BLACK]: 0 };
        S.reviewPly = -1;
        viewCache = null;
        S.gradeSq = -1;
        S.lastGrade = E.G_NONE;
        S.mateSq = -1;
        const last = S.game.moves[S.game.moves.length - 1];
        S.lastMove = last ? { from: last.from, to: last.to } : null;
        S.checkSq = E.inCheck(S.game.pos, S.game.pos.side)
            ? E.findKing(S.game.pos, S.game.pos.side) : -1;
        S.clockStamp = performance.now();
        refreshLegal(); render(); updateEvalBar();
        const backText = back >= 50 ? 'на 25 ходов' : 'к началу партии';
        result.innerHTML = '<b>Mandom!</b> Время отмотано ' + backText +
            '.<br>Спасений осталось: <b>' +
            S.netMandomSaves[loser] + '</b>.';
        setNotice((loser === S.onlineColor ? 'Ваш Mandom' :
            'Соперник использует Mandom') + ': время отмотано', 3200);
        await new Promise(r => setTimeout(r, 1800));
        if (S.mandomToken !== token) return;
        hideMandom();
        netMaybeAutoPass();
    }

    function startNetRematch() {
        if (S.netMode === 'abilities') startNetPregame();
        else startOnlineGame(-S.onlineColor, S.timeMinutes);
    }

    function endOnlineGame(result, text) {
        if (S.over) return;
        if (S.netPassTimer) {
            clearTimeout(S.netPassTimer);
            S.netPassTimer = null;
        }
        S.over = true;
        S.premove = null;
        S.annotations = [];
        S.rDrag = null;
        S.result = result;
        S.overText = text;
        S.clockRun = false;
        S.thinking = false;
        S.selected = -1;
        if (result === 0) { /* соединение */ }
        else if (result === S.onlineColor) SND.play('win');
        else if (result === -S.onlineColor) SND.play('lose');
        else SND.play('draw');
        updateButtons();
        render();
        recordAccountGame(result);
        scheduleSilentReview();
    }

    function leaveNet(notify) {
        if (S.mqtt) {
            if (notify && S.mqtt.connected && S.topic) netSend('BYE');
            S.mqtt.close();
            S.mqtt = null;
        }
        if (S.netTimer) { clearInterval(S.netTimer); S.netTimer = null; }
        S.online = false;
        S.onlineGame = false;
        S.netState = NET.LOBBY;
        S.session = '';
        S.topic = '';
        S.room = '';
        S.chatLog = [];
        S.chatTab = false;
        S.chatUnread = false;
        S.drawOut = S.drawIn = false;
        S.rematchOut = S.rematchIn = false;
        S.netLastRecv = 0;
        S.netGrades = {};
        S.netStatus = '';
        S.netPregame = false;
        S.rps = null;
        S.netAbilityMe = '';
        S.netAbilityOpp = '';
        S.netBanMe = '';
        S.netBanOpp = '';
        S.netMines = [];
        S.netMinePending = -1;
        S.minePlacing = false;
        S.moonAngle = 0;
        S.moonUses = 0;
        S.mihUses = 0;
        S.mihOwner = 0;
        applyMoonRotation(0);
        S.colorScheduled = null;
        S.netLastBan = 0;
        S.netLastPick = 0;
        S.pendingSun = null;
        S.netSunBuy = 0;
        if (S.netPassTimer) {
            clearTimeout(S.netPassTimer);
            S.netPassTimer = null;
        }
        S.netSkip = { [E.WHITE]: 0, [E.BLACK]: 0 };
        showNetPregame(false);
        showNetAbilities();
        S.opponentName = '';
        S.opponentAvatar = '';
        $('#roomInput').value = '';
        $('#roomBox').hidden = true;
        $('#btnCancel').hidden = true;
        $('#btnCreate').disabled = false;
        $('#btnJoin').disabled = false;
        $('#roomInput').disabled = false;
        $('#lobbyHelp').hidden = false;
        setNetStatus('Создайте игру или введите код друга');
    }

    function netCancel() {
        leaveNet(true);
        switchPanels();
        render();
    }

    function handleNetMessage(msg) {
        if (msg.sender === S.netId) return;
        if (!S.online) return;

        const type = msg.type;
        if (type === 'CREATE') return;

        if (type === 'JOIN') {
            if (S.host) {
                const parts = String(msg.payload || '').split('|');
                const guestName = String(parts[0] || '').trim().slice(0, 24);
                if (guestName) S.opponentName = guestName;
                if (parts.length > 1) S.opponentAvatar = safeAvatar(parts[1]);
                if (S.netState === NET.WAITING && !S.onlineGame &&
                    !S.netPregame) {
                    if (S.netMode === 'abilities') {
                        startNetPregame();
                        netSendBurst('PREGAME', netStartPayload(), 3);
                    } else {
                        netSendBurst('START', netStartPayload(), 3);
                        startOnlineGame(E.WHITE, S.timeMinutes);
                    }
                }
            }
            return;
        }

        if (type === 'PREGAME') {
            if (!S.host && S.netState === NET.WAITING && !S.onlineGame) {
                if (msg.session) S.session = msg.session;
                const parts = String(msg.payload || '').split('|');
                S.netMode = parts[0] === 'classic' ? 'classic' : 'abilities';
                renderNetModeBar();
                const hostName = String(parts[2] || '').trim().slice(0, 24);
                if (hostName) S.opponentName = hostName;
                if (parts.length > 3) S.opponentAvatar = safeAvatar(parts[3]);
                let minutes = parseInt(parts[1], 10);
                if (!(minutes > 0 && minutes <= 180)) minutes = S.timeMinutes;
                if (S.netMode === 'abilities') {
                    S.timeMinutes = minutes;
                    startNetPregame();
                } else {
                    startOnlineGame(E.BLACK, minutes);
                }
            }
            return;
        }

        if (type === 'START') {
            if (!S.host && S.netState === NET.WAITING && !S.onlineGame) {
                if (msg.session) S.session = msg.session;
                const parts = String(msg.payload || '').split('|');
                S.netMode = parts[0] === 'abilities' ? 'abilities' : 'classic';
                renderNetModeBar();
                const hostName = String(parts[2] || '').trim().slice(0, 24);
                if (hostName) S.opponentName = hostName;
                if (parts.length > 3) S.opponentAvatar = safeAvatar(parts[3]);
                let minutes = parseInt(parts[1], 10);
                if (!(minutes > 0 && minutes <= 180)) minutes = S.timeMinutes;
                if (S.netMode === 'abilities') startNetPregame();
                else startOnlineGame(E.BLACK, minutes);
            }
            return;
        }

        if (type === 'PROFILE') {
            const parts = String(msg.payload || '').split('|');
            S.opponentName = String(parts[0] || '').trim().slice(0, 24);
            S.opponentAvatar = safeAvatar(parts[1]);
            renderCards();
            return;
        }

        if (!S.session || msg.session !== S.session) return;
        S.netLastRecv = performance.now();
        if (S.host) S.netGuestSeen = true;

        if (type === 'RPS') {
            if (!S.netPregame || !S.rps || S.rps.winner) return;
            const p = String(msg.payload || '').split('|');
            const round = parseInt(p[0], 10);
            const choice = p[1];
            if (round !== S.rps.round || S.rps.oppChoice ||
                !['rock', 'paper', 'scissors'].includes(choice)) return;
            S.rps.oppChoice = choice;
            renderNetPregame();
            resolveRps();
            return;
        }

        if (type === 'BAN') {
            if (!S.netPregame || !S.rps || !S.rps.winner) return;
            const p = String(msg.payload || '').split('|');
            const role = p[0], id = p[1];
            { const hero = netAbilityById(id); if (!hero || hero.soon) return; }
            const banner = role === 'winner' ? S.rps.winner
                : (S.rps.winner === 'me' ? 'opp' : 'me');
            if (banner !== 'opp' || S.netBanOpp) return;
            // Победитель RPS банит первым.
            if (S.rps.winner === 'me' && !S.netBanMe) return;
            S.netBanOpp = id;
            renderNetPregame();
            return;
        }

        if (type === 'PICK') {
            if (!S.netPregame || !S.rps || !S.rps.winner) return;
            if (!S.netBanMe || !S.netBanOpp) return;
            const p = String(msg.payload || '').split('|');
            const role = p[0], id = p[1];
            { const hero = netAbilityById(id); if (!hero || hero.soon) return; }
            if (id === S.netBanMe || id === S.netBanOpp) return;
            if (id === S.netAbilityMe || id === S.netAbilityOpp) return;
            const picker = role === 'winner' ? S.rps.winner
                : (S.rps.winner === 'me' ? 'opp' : 'me');
            if (picker === 'me') {
                if (!S.netAbilityMe) S.netAbilityMe = id;
            } else if (!S.netAbilityOpp) {
                S.netAbilityOpp = id;
            }
            renderNetPregame();
            return;
        }

        if (type === 'CMOON') {
            const p = String(msg.payload || '').split('|');
            const angle = parseInt(p[0], 10);
            const uses = parseInt(p[1], 10);
            if (Number.isFinite(angle)) applyMoonRotation(angle);
            S.moonUses = Math.max(0, Math.min(2, uses || 0));
            updateButtons();
            setNotice('C-MOON соперника: доска повёрнута', 2600);
            return;
        }

        if (type === 'MIH') {
            const n = parseInt(msg.payload, 10);
            if (Number.isFinite(n)) setMihUses(n);
            updateButtons();
            setNotice('Made in Heaven: твоё время ускорено ×' +
                Math.pow(2, S.mihUses || 0), 3000);
            return;
        }

        if (type === 'TROLL' && S.onlineGame && !S.over) {
            const uci = String(msg.payload || '').split('|')[0];
            let tries = 0;
            const applyTroll = () => {
                if (S.over) return;
                if (S.game.pos.side !== S.onlineColor) return;
                if (S.animating || S.netMovePending) {
                    if (++tries > 60) return;
                    setTimeout(applyTroll, 120);
                    return;
                }
                const m = E.uciToMove(S.game.pos, uci);
                if (!m) return;
                SND.play('troll');
                showTrollFlash();
                applyMove(m, { forced: true });
                setNotice('Trollface сделал ход за вас. Проблема?', 3200);
            };
            applyTroll();
            return;
        }

        if (type === 'MINED') {
            setNotice('Techies поставил мину', 2200);
            return;
        }

        if (type === 'MINE_REVEAL') {
            const sq = parseInt(String(msg.payload || '').split('|')[0], 10);
            if (sq >= 0 && sq < 64) startMineReveal(sq);
            return;
        }

        if (type === 'MINE_HIT') {
            netMineHit(msg.payload);
            return;
        }

        if (type === 'COLOR') {
            if (!S.netPregame || !S.rps || !S.rps.winner) return;
            if (S.rps.winner === 'me') return;
            const p = String(msg.payload || '').split('|');
            const chosen = p[0];
            const at = parseInt(p[1], 10) || Date.now();
            if (chosen !== 'w' && chosen !== 'b') return;
            if (!S.netAbilityMe || !S.netAbilityOpp) return;
            const myColor = chosen === 'w' ? E.BLACK : E.WHITE;
            const delay = Math.max(0, at - Date.now());
            S.netPregame = false;
            showNetPregame(false);
            setNotice('Партия начнётся…', 2500);
            setTimeout(() => {
                startOnlineGame(myColor, S.timeMinutes);
            }, delay);
            return;
        }

        if (type === 'PASS' && S.onlineGame && !S.over) {
            const p = String(msg.payload || '').split('|');
            const seq = parseInt(p[0], 10);
            const color = parseInt(p[1], 10);
            if (!S.netSkip || (color !== E.WHITE && color !== E.BLACK))
                return;
            if (!(seq > (S.netPassSeq || 0))) return;
            S.netPassSeq = seq;
            S.netSkip[color] = Math.max(0, (S.netSkip[color] || 0) - 1);
            S.game.pos.side = -color;
            S.game.pos.ep = -1;
            S.game.pos.halfmove++;
            S.clockStamp = performance.now();
            refreshLegal(); render(); renderStatus(); updateButtons();
            setNotice('Соперник пропускает ход', 2200);
            netMaybeAutoPass();
            return;
        }

        if (type === 'SKIP_END') {
            const color = parseInt(msg.payload, 10);
            if (S.netSkip && (color === E.WHITE || color === E.BLACK))
                S.netSkip[color] = 0;
            return;
        }

        if (type === 'GRADE') {
            const parts = msg.payload.split('|');
            const p = parseInt(parts[0], 10);
            const g = parseInt(parts[1], 10);
            if (p >= 0 && g >= 0 && g <= E.G_BLUNDER) {
                if (p >= S.grades.length) {
                    S.netGrades[p] = g;
                } else {
                    S.grades[p] = g;
                    if (p === S.grades.length - 1) {
                        S.lastGrade = g;
                        S.gradeSq = S.lastMove ? S.lastMove.to : -1;
                    }
                    renderMoves();
                    renderMarks();
                }
            }
            return;
        }

        if (type === 'MOVE' && S.onlineGame && !S.over) {
            if (S.game.pos.side === S.onlineColor) return;
            const parts = msg.payload.split('|');
            const uci = parts[0] || '';
            const clk = parseInt(parts[1], 10) || 0;
            const grade = parseInt(parts[2], 10);
            const blunder = parts[3] === '1';
            const sunType = parseInt(parts[4], 10);
            const sunSq = parseInt(parts[5], 10);
            const sunCost = parseInt(parts[6], 10);
            if (sunType >= E.PAWN && sunType <= E.QUEEN &&
                sunSq >= 0 && sunSq < 64 && sunCost > 0) {
                const mover = S.game.pos.side;
                const rank = E.rankOf(sunSq);
                const last = mover === E.BLACK ? 7 : 0;
                const penult = mover === E.BLACK ? 6 : 1;
                const rankOk = sunType === E.PAWN
                    ? rank === penult : (rank === last || rank === penult);
                if (rankOk && !S.game.pos.board[sunSq]) {
                    S.game.pos.board[sunSq] = mover * sunType;
                    S.netSunSpent[mover] =
                        (S.netSunSpent[mover] || 0) + sunCost;
                    sunPlaceGlow(sunSq);
                    setNotice('Соперник выставил фигуру', 2200);
                }
            }
            const m = E.uciToMove(S.game.pos, uci);
            if (!m) return;
            if (clk > 0) {
                if (S.game.pos.side === E.WHITE) S.clockMsW = clk;
                else S.clockMsB = clk;
            }
            const opts = { remote: true, blunder };
            if (Number.isFinite(grade) && grade >= 0) opts.grade = grade;
            if (S.animating) {
                S.netMovePending = {
                    move: m, grade: opts.grade, blunder
                };
                return;
            }
            S.applyingRemote = true;
            applyMove(m, opts);
            S.applyingRemote = false;
            return;
        }

        if (type === 'CHAT') {
            addChat(false, msg.payload);
            if (!S.chatTab) setNotice('Новое сообщение в чате');
            return;
        }

        if (type === 'PING') return;

        if (type === 'RESIGN' && S.onlineGame && !S.over) {
            endOnlineGame(S.onlineColor, 'Соперник сдался');
            return;
        }

        if (type === 'DRAW_OFFER' && S.onlineGame && !S.over) {
            S.drawIn = true;
            addChat(false, 'Соперник предлагает ничью');
            setNotice('Соперник предлагает ничью');
            if (S.drawOut) { netSend('DRAW_OK'); endOnlineGame(2, 'Ничья по согласию'); }
            updateButtons();
            return;
        }

        if (type === 'DRAW_OK' && S.onlineGame && !S.over) {
            S.drawOut = false;
            endOnlineGame(2, 'Ничья по согласию');
            return;
        }

        if (type === 'DRAW_NO' && S.onlineGame) {
            S.drawOut = false;
            addChat(false, 'Соперник отклонил ничью');
            updateButtons();
            return;
        }

        if (type === 'TIMEOUT' && S.onlineGame && !S.over) {
            const mover = S.game.pos.side;
            const winner = mover === E.WHITE ? E.BLACK : E.WHITE;
            endOnlineGame(winner, winner === E.WHITE
                ? 'Время вышло — победили белые'
                : 'Время вышло — победили чёрные');
            return;
        }

        if (type === 'REMATCH' && S.onlineGame) {
            S.rematchIn = true;
            addChat(false, 'Соперник предлагает реванш');
            setNotice('Соперник предлагает реванш');
            if (S.rematchOut) {
                netSend('REMATCH_OK');
                startNetRematch();
            } else {
                updateButtons();
                renderBanner();
            }
            return;
        }

        if (type === 'REMATCH_OK' && S.onlineGame) {
            startNetRematch();
            return;
        }

        if (type === 'BYE') {
            if (S.onlineGame && !S.over) endOnlineGame(0, 'Соперник вышел');
            if (S.mqtt) S.mqtt.close();
            S.netState = NET.ERROR;
            setNetStatus('Соперник вышел', true);
            return;
        }
    }

    function acceptDraw() {
        netSend('DRAW_OK');
        endOnlineGame(2, 'Ничья по согласию');
    }
    function declineDraw() {
        if (!S.drawIn) return;
        S.drawIn = false;
        netSend('DRAW_NO');
        addChat(false, 'Вы отклонили ничью');
        updateButtons();
    }

    function rematch() {
        if (!S.onlineGame || !S.over) return;
        if (!S.mqtt || !S.mqtt.connected) { leaveNet(false); switchPanels(); render(); return; }
        if (S.rematchIn) {
            netSend('REMATCH_OK');
            startNetRematch();
            return;
        }
        if (!S.rematchOut) {
            netSend('REMATCH');
            S.rematchOut = true;
            setNotice('Реванш предложен');
            updateButtons();
            renderBanner();
        }
    }

    // --------------------------------------------------------
    //  Чат
    // --------------------------------------------------------
    function addChat(me, text) {
        S.chatLog.push({ me, text });
        if (S.chatLog.length > 40) S.chatLog.shift();
        if (!me && !S.chatTab) S.chatUnread = true;
        renderChat();
    }

    function renderChat() {
        const log = $('#chatLog');
        if (!log) return;
        log.innerHTML = S.chatLog.map(m =>
            `<div class="chat-msg${m.me ? ' mine' : ''}">` +
            `<span class="who">${m.me ? 'Вы' : 'Соперник'}:</span> ` +
            escapeHtml(m.text) + '</div>').join('');
        log.scrollTop = log.scrollHeight;
        $('#unread').hidden = !S.chatUnread;
    }

    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;',
            '"': '&quot;', "'": '&#39;'
        })[c]);
    }

    function sendChat() {
        const input = $('#chatInput');
        const text = input.value.trim();
        if (!text || !S.onlineGame) return;
        netSend('CHAT', text);
        addChat(true, text);
        input.value = '';
        S.chatTab = true;
        S.chatUnread = false;
        switchPanels();
        renderChat();
    }

    function setTab(chat) {
        S.chatTab = chat;
        if (chat) S.chatUnread = false;
        switchPanels();
        renderChat();
        $('#unread').hidden = !S.chatUnread;
    }

    // --------------------------------------------------------
    //  Мобильное меню
    // --------------------------------------------------------
    let mobileMovesHome = null;

    function mobileMovesReturn() {
        const panel = $('#movesPanel');
        if (!panel || !mobileMovesHome) return;
        if (panel.parentNode !== mobileMovesHome.parent) {
            mobileMovesHome.parent.insertBefore(panel, mobileMovesHome.next);
        }
    }

    function mobileMoreMenuView() {
        mobileMovesReturn();
        const menu = $('#mobileMoreMenu');
        const panel = $('#mobileMorePanel');
        const back = $('#mobileMoreBack');
        const title = $('#mobileMoreTitle');
        if (menu) menu.hidden = false;
        if (panel) panel.hidden = true;
        if (back) back.hidden = true;
        if (title) title.textContent = 'Ещё';
    }

    function updateMobileMore() {
        const chat = $('#mobileMoreChat');
        if (chat) chat.hidden = !!($('#chatTab') && $('#chatTab').hidden);
        const nw = $('#mobileMoreNew');
        if (nw) nw.hidden = !$('#btnNew') || $('#btnNew').hidden || $('#btnNew').disabled;
        const review = $('#mobileMoreReview');
        if (review) review.hidden = !$('#btnReview') || $('#btnReview').hidden;
        const draw = $('#mobileMoreDraw');
        if (draw) draw.disabled = !$('[data-act="draw"]') ||
            $('[data-act="draw"]').disabled;
    }

    function openMobileMore() {
        const more = $('#mobileMore');
        if (!more) return;
        mobileMoreMenuView();
        updateMobileMore();
        more.hidden = false;
        requestAnimationFrame(() => more.classList.add('open'));
    }

    function closeMobileMore() {
        const more = $('#mobileMore');
        if (!more) return;
        more.classList.remove('open');
        mobileMoreMenuView();
        setTimeout(() => { more.hidden = true; }, 180);
    }

    function mobileMovesOpen(kind) {
        const panel = $('#movesPanel');
        if (!panel) return;
        if (!mobileMovesHome) {
            mobileMovesHome = {
                parent: panel.parentNode,
                next: panel.nextSibling
            };
        }
        const slot = $('#mobileMoreSlot');
        if (slot && panel.parentNode !== slot) slot.appendChild(panel);
        const menu = $('#mobileMoreMenu');
        const body = $('#mobileMorePanel');
        const back = $('#mobileMoreBack');
        const title = $('#mobileMoreTitle');
        if (menu) menu.hidden = true;
        if (body) body.hidden = false;
        if (back) back.hidden = false;
        if (title) title.textContent = kind === 'chat' ? 'Чат' : 'Ходы';
        const tab = document.querySelector('#tabs .tab[data-tab="' + kind + '"]');
        if (tab) tab.click();
    }

    function bindMobile() {
        const home = () => {
            const b = $('#btnHome');
            if (b) b.click();
        };
        const back = $('#mobileBack');
        if (back) back.addEventListener('click', home);
        const brand = $('#mobileBrand');
        if (brand) {
            brand.addEventListener('click', home);
            brand.addEventListener('keydown', ev => {
                if (ev.key === 'Enter' || ev.key === ' ') {
                    ev.preventDefault();
                    home();
                }
            });
        }

        const nav = $('#mobileNav');
        if (nav) nav.addEventListener('click', ev => {
            const btn = ev.target.closest('[data-mobile-act]');
            if (!btn || btn.disabled) return;
            const act = btn.dataset.mobileAct;
            if (act === 'settings') openSettings();
            else if (act === 'resign') {
                if (S.over) return;
                if (confirm('Прервать партию и сдаться?')) resign();
            } else if (act === 'hint') showHint();
            else if (act === 'undo') undoMove();
            else if (act === 'more') openMobileMore();
        });

        const more = $('#mobileMore');
        const close = $('#mobileMoreClose');
        if (close) close.addEventListener('click', closeMobileMore);
        if (more) more.addEventListener('click', ev => {
            if (ev.target === more) closeMobileMore();
        });
        const backPanel = $('#mobileMoreBack');
        if (backPanel) backPanel.addEventListener('click', mobileMoreMenuView);
        const slot = $('#mobileMoreSlot');
        if (slot) slot.addEventListener('click', ev => {
            if (ev.target.closest('.mcell[data-ply]')) {
                setTimeout(closeMobileMore, 0);
            }
        });

        const menu = $('#mobileMoreMenu');
        if (menu) menu.addEventListener('click', ev => {
            const btn = ev.target.closest('[data-more-act]');
            if (!btn || btn.disabled) return;
            const act = btn.dataset.moreAct;
            if (act === 'moves' || act === 'chat') {
                mobileMovesOpen(act);
                return;
            }
            closeMobileMore();
            setTimeout(() => {
                if (act === 'account') { const b = $('#btnAccount'); if (b) b.click(); }
                else if (act === 'rating') window.location.href = 'leaderboard/index.html';
                else if (act === 'draw') { const b = $('[data-act="draw"]'); if (b) b.click(); }
                else if (act === 'flip') { const b = $('[data-act="flip"]'); if (b) b.click(); }
                else if (act === 'new') { const b = $('#btnNew'); if (b) b.click(); }
                else if (act === 'analysis') { const b = $('#btnAnalyze'); if (b) b.click(); }
                else if (act === 'review') { const b = $('#btnReview'); if (b) b.click(); }
                else if (act === 'pgn') { const b = $('#btnPgn'); if (b) b.click(); }
            }, 180);
        });

        document.addEventListener('keydown', ev => {
            if (ev.key === 'Escape' && more && !more.hidden) closeMobileMore();
        });
    }

    // --------------------------------------------------------
    //  Поиск игроков и вызовы
    // --------------------------------------------------------
    let playerSearchOpen = false;
    let playerSearchTimer = null;
    let playerSearchToken = 0;
    let playerSearchResults = [];
    let playerProfile = null;
    let friendsOpen = false;
    let friendsCache = [];
    let friendsView = [];
    let friendsToken = 0;
    let friendsTableMissing = false;
    let playerFriendBusy = false;
    let pendingInvite = null;

    function openModalEl(el) {
        if (!el) return;
        el.hidden = false;
        requestAnimationFrame(() => el.classList.add('open'));
    }
    function closeModalEl(el) {
        if (!el) return;
        el.classList.remove('open');
        setTimeout(() => { el.hidden = true; }, 180);
    }

    // Пока открыто любое окно, страница под ним не прокручивается.
    function syncModalScrollLock() {
        let open = false;
        $$('.modal').forEach(m => {
            if (!m.hidden) open = true;
        });
        document.body.classList.toggle('modal-open', open);
    }

    function setupModalScrollLock() {
        const modals = $$('.modal');
        if (!modals.length || typeof MutationObserver === 'undefined') return;
        const mo = new MutationObserver(syncModalScrollLock);
        modals.forEach(m => {
            mo.observe(m, { attributes: true, attributeFilter: ['hidden', 'class'] });
        });
        syncModalScrollLock();
    }

    function presenceStatus() {
        if (S.home) return 'idle';
        if (S.online && S.netState === NET.WAITING) return 'waiting';
        if (S.onlineGame) return 'playing';
        if (S.mode === MODE.AI && S.aiSetup) return 'idle';
        if (isLegends() && !S.legendsGame) return 'idle';
        if (S.mode === MODE.NET && !S.onlineGame) return 'idle';
        return 'playing';
    }

    function closePlayerSearch() {
        const panel = $('#playerSearch');
        if (panel) panel.hidden = true;
        playerSearchOpen = false;
    }

    function togglePlayerSearch() {
        const panel = $('#playerSearch');
        if (!panel) return;
        if (!panel.hidden) { closePlayerSearch(); return; }
        panel.hidden = false;
        playerSearchOpen = true;
        const input = $('#playerSearchInput');
        if (input) {
            input.value = '';
            setTimeout(() => input.focus(), 30);
        }
        const status = $('#playerSearchStatus');
        if (status) status.textContent = 'Онлайн-игроки';
        runPlayerSearch('');
    }

    function schedulePlayerSearch() {
        clearTimeout(playerSearchTimer);
        playerSearchTimer = setTimeout(() => {
            const input = $('#playerSearchInput');
            runPlayerSearch(input ? input.value : '');
        }, 240);
    }

    async function runPlayerSearch(query) {
        const term = String(query || '').trim();
        const token = ++playerSearchToken;
        const statusEl = $('#playerSearchStatus');
        const list = $('#playerSearchList');
        if (!list) return;

        const online = window.RZPresence ? RZPresence.list() : [];
        let profiles = [];
        let failed = false;

        if (term.length >= 2 && window.RZSupabase && RZSupabase.enabled) {
            if (statusEl) statusEl.textContent = 'Поиск…';
            try {
                profiles = await RZSupabase.searchPlayers(term, 20) || [];
            } catch (e) {
                failed = true;
                profiles = [];
            }
        }
        if (token !== playerSearchToken) return;

        const map = new Map();
        const add = (p, extra) => {
            const key = String(p && p.name || '').toLowerCase();
            if (!key) return;
            if (!map.has(key)) {
                map.set(key, Object.assign({
                    user_id: p.user_id || '',
                    name: p.name,
                    avatar: p.avatar || '',
                    elo: Number(p.elo) || 1200,
                    wins: Number(p.wins) || 0,
                    losses: Number(p.losses) || 0,
                    draws: Number(p.draws) || 0,
                    games: Number(p.games) || 0,
                    bio: p.bio || '',
                    country: p.country || '',
                    opening: p.opening || '',
                    achievements: p.achievements || [],
                    online: false,
                    status: '',
                    peerId: ''
                }, extra || {}));
            } else {
                Object.assign(map.get(key), extra || {});
            }
        };

        for (const p of profiles) add(p, { online: false });
        const selfP = window.RZPresence && RZPresence.self ? RZPresence.self() : null;
        if (selfP) {
            const selfName = String(selfP.name || '');
            if (!term || selfName.toLowerCase().includes(term.toLowerCase())) {
                add(selfP, {
                    online: true,
                    status: selfP.status || 'idle',
                    peerId: '',
                    self: true
                });
            }
        }
        for (const o of online) {
            const name = String(o.name || '');
            if (term && !name.toLowerCase().includes(term.toLowerCase())) continue;
            add(o, {
                avatar: o.avatar || '',
                elo: Number(o.elo) || 1200,
                wins: Number(o.wins) || 0,
                losses: Number(o.losses) || 0,
                draws: Number(o.draws) || 0,
                games: Number(o.games) || 0,
                online: true,
                status: o.status || 'idle',
                peerId: o.peerId || ''
            });
        }

        const results = [...map.values()].sort((a, b) => {
            if (a.online !== b.online) return a.online ? -1 : 1;
            return (Number(b.elo) || 0) - (Number(a.elo) || 0);
        }).slice(0, 30);

        playerSearchResults = results;
        if (statusEl) {
            statusEl.textContent = failed
                ? 'Не удалось загрузить поиск'
                : results.length
                    ? (term ? 'Найдено: ' + results.length : 'Онлайн: ' + results.length)
                    : (term ? 'Никого не найдено' : 'Сейчас никого нет онлайн');
        }
        renderPlayerSearch(term);
    }

    function presenceText(p) {
        if (!p || !p.online) return 'Offline';
        if (p.status === 'waiting') return 'In lobby';
        if (p.status === 'playing') return 'In game';
        return 'Online';
    }

    function renderPlayerSearch(term) {
        const list = $('#playerSearchList');
        if (!list) return;
        if (!playerSearchResults.length) {
            const me = window.RZAccount && RZAccount.current ? RZAccount.current() : null;
            const hidden = !!(me && me.stats && me.stats.publicProfile === false);
            list.innerHTML = '<div class="ps-empty">' +
                (term ? 'Попробуйте другое имя'
                    : 'Здесь появятся игроки с публичным профилем') +
                (hidden ? '<span class="ps-empty-hint">Чтобы вас видели онлайн, ' +
                    'включите публичный профиль в аккаунте.</span>' : '') +
                '</div>';
            return;
        }
        list.innerHTML = playerSearchResults.map((p, i) => {
            const av = safeAvatar(p.avatar);
            const letter = (p.name || '?').trim().charAt(0).toUpperCase();
            const dot = p.online
                ? (p.status === 'idle' ? 'on' : 'busy') : '';
            const state = presenceText(p);
            const wld = (p.wins || 0) + '/' + (p.losses || 0) + '/' + (p.draws || 0);
            const meta = [state, wld, p.country].filter(Boolean).join(' · ');
            const isSelf = !!p.self;
            const canInvite = !isSelf && p.online && p.status === 'idle' && p.peerId;
            const inviteText = isSelf ? 'Это вы'
                : canInvite ? 'Вызвать' : state;
            return '<div class="ps-row" data-ps-idx="' + i + '" role="button" tabindex="0">' +
                '<span class="ps-ava">' +
                (av ? '<img src="' + escapeHtml(av) + '" alt="">' : escapeHtml(letter)) +
                '</span>' +
                '<i class="ps-dot ' + dot + '" aria-hidden="true"></i>' +
                '<span class="ps-main"><span class="ps-name">' + escapeHtml(p.name) + '</span>' +
                '<span class="ps-meta">' + escapeHtml(meta) + '</span></span>' +
                '<span class="ps-elo">' + (Number(p.elo) || 0) + '</span>' +
                '<button class="ps-invite" data-ps-invite="' + i + '" type="button" ' +
                (canInvite ? '' : 'disabled') + '>' + inviteText + '</button>' +
                '</div>';
        }).join('');
    }

    function openPlayerProfile(result) {
        if (!result) return;
        closePlayerSearch();
        const name = result.name;
        playerProfile = Object.assign({}, result);
        renderPlayerProfile(playerProfile);
        openModalEl($('#playerModal'));

        if (window.RZSupabase && RZSupabase.enabled) {
            RZSupabase.fetchPlayer(name).then(p => {
                if (!p || !playerProfile || playerProfile.name !== name) return;
                const online = {
                    online: playerProfile.online,
                    status: playerProfile.status,
                    peerId: playerProfile.peerId
                };
                playerProfile = Object.assign({}, playerProfile, p, online);
                renderPlayerProfile(playerProfile);
            }).catch(() => { /* оставляем данные из поиска */ });
        }
    }

    function closePlayerProfile() {
        closeModalEl($('#playerModal'));
        playerProfile = null;
    }

    function renderPlayerProfile(p) {
        if (!p) return;
        const av = safeAvatar(p.avatar);
        const letter = (p.name || '?').trim().charAt(0).toUpperCase();
        $('#playerAva').innerHTML = av
            ? '<img src="' + escapeHtml(av) + '" alt="">'
            : escapeHtml(letter);
        const pDot = $('#playerDot');
        if (pDot) {
            pDot.className = 'ps-dot player-dot ' +
                (p.online ? (p.status === 'idle' ? 'on' : 'busy') : '');
        }
        $('#playerName').textContent = p.name || '';
        const games = Number(p.games) || 0;
        const onlineText = presenceText(p);
        $('#playerSub').textContent = [
            p.country || '',
            games + ' ' + accountPlural(games, 'партия', 'партии', 'партий'),
            onlineText
        ].filter(Boolean).join(' · ');

        const bio = String(p.bio || '').trim();
        const bioEl = $('#playerBio');
        bioEl.textContent = bio || 'Игрок пока не заполнил био.';
        bioEl.classList.toggle('empty', !bio);
        const op = String(p.opening || '').trim();
        const opEl = $('#playerOpening');
        opEl.textContent = op ? '♟ ' + op : '';
        opEl.hidden = !op;

        $('#playerStats').innerHTML = [
            [Number(p.elo) || 0, 'Elo'],
            [Number(p.wins) || 0, 'Победы'],
            [Number(p.losses) || 0, 'Поражения'],
            [Number(p.draws) || 0, 'Ничьи']
        ].map(([v, l]) =>
            '<div class="player-stat"><b>' + v + '</b><span>' + l + '</span></div>'
        ).join('');

        let ids = [];
        try {
            ids = Array.isArray(p.achievements) ? p.achievements
                : (typeof p.achievements === 'string' ? JSON.parse(p.achievements) : []);
        } catch (e) { ids = []; }
        const defs = window.RZAchievements
            ? ids.map(id => RZAchievements.byId(id)).filter(Boolean) : [];
        const achWrap = $('#playerAchWrap');
        const achGrid = $('#playerAchGrid');
        if (achWrap && achGrid) {
            achWrap.hidden = !defs.length;
            achGrid.innerHTML = defs.map(a => {
                const icon = a.img
                    ? '<img src="' + escapeHtml(a.img) + '" alt="">'
                    : '<span>' + escapeHtml(a.icon || '🏅') + '</span>';
                return '<span class="player-ach">' + icon + escapeHtml(a.name) + '</span>';
            }).join('');
        }

        const me = window.RZAccount && RZAccount.current ? RZAccount.current() : null;
        const isSelf = !!(me && me.name && p.name &&
            me.name.toLowerCase() === p.name.toLowerCase());
        const canInvite = !isSelf && p.online && p.status === 'idle' && p.peerId;
        const btn = $('#playerInvite');
        if (btn) {
            btn.disabled = !canInvite;
            btn.textContent = isSelf ? 'Это вы'
                : !p.online ? 'Offline'
                    : p.status === 'idle' ? 'Вызвать на партию'
                        : presenceText(p);
        }
        updatePlayerFriendButton();
    }

    function challengePlayer(result) {
        if (!result) return;
        if (!result.online || !result.peerId) {
            setNotice('Игрок не в сети', 2500);
            return;
        }
        const me = window.RZAccount && RZAccount.current ? RZAccount.current() : null;
        if (me && result.name &&
            me.name.toLowerCase() === result.name.toLowerCase()) {
            setNotice('Это ваш профиль', 2500);
            return;
        }
        if (result.status !== 'idle') {
            setNotice('Игрок сейчас занят', 2500);
            return;
        }
        if (!S.home &&
            !confirm('Начать новую сетевую партию с ' + result.name +
                '? Текущая игра будет прервана.')) return;
        closePlayerSearch();
        closePlayerProfile();
        openMode('net');
        createGame(result);
        setNotice('Вызов отправлен: ' + result.name, 3000);
    }

    // --------------------------------------------------------
    //  Друзья
    // --------------------------------------------------------
    function friendLive(f) {
        const list = window.RZPresence ? RZPresence.list() : [];
        const key = String(f && f.name || '').toLowerCase();
        for (const p of list) {
            if (String(p.name || '').toLowerCase() === key) {
                return {
                    online: true,
                    status: p.status || 'idle',
                    peerId: p.peerId || ''
                };
            }
        }
        return { online: false, status: '', peerId: '' };
    }

    function friendStateText(live) {
        if (!live.online) return 'Не в сети';
        if (live.status === 'waiting') return 'В лобби';
        if (live.status === 'playing') return 'В игре';
        return 'В сети';
    }

    function syncFriendsBadge() {
        const badge = $('#friendsBadge');
        if (!badge) return;
        const me = window.RZAccount && RZAccount.current ? RZAccount.current() : null;
        if (!me) { badge.hidden = true; return; }
        const online = friendsCache.filter(f => friendLive(f).online).length;
        badge.textContent = String(online);
        badge.hidden = online <= 0;
    }

    async function loadFriends() {
        if (!window.RZSupabase || !RZSupabase.enabled)
            throw new Error('Supabase не настроен');
        const token = ++friendsToken;
        let list;
        try {
            list = await RZSupabase.fetchFriends();
        } catch (e) {
            if (/Could not find the table|does not exist|schema cache/i
                .test(String(e && e.message || ''))) friendsTableMissing = true;
            throw e;
        }
        friendsTableMissing = false;
        if (token !== friendsToken) return friendsCache;
        friendsCache = (list || []).slice();
        return friendsCache;
    }

    async function refreshFriendsBadge() {
        const me = window.RZAccount && RZAccount.current ? RZAccount.current() : null;
        if (!me || !window.RZSupabase || !RZSupabase.enabled ||
            friendsTableMissing) {
            if (!me) friendsCache = [];
            syncFriendsBadge();
            return;
        }
        try { await loadFriends(); } catch (e) { /* без таблицы просто скрываем */ }
        syncFriendsBadge();
        if (friendsOpen) renderFriends();
    }

    function friendsErrorMessage(e) {
        const msg = String(e && e.message || '');
        if (/Could not find the table|does not exist|schema cache/i.test(msg))
            return 'Таблица друзей ещё не создана в Supabase. ' +
                'Готовый SQL — в файле SUPABASE.md.';
        return msg || 'Не удалось загрузить друзей';
    }

    async function openFriends() {
        const modal = $('#friendsModal');
        if (!modal) return;
        friendsOpen = true;
        friendsTableMissing = false;
        closePlayerSearch();
        const sub = $('#friendsSub');
        const empty = $('#friendsEmpty');
        if (sub) sub.textContent = 'Загрузка…';
        $('#friendsList').innerHTML = '';
        if (empty) empty.hidden = true;
        openModalEl(modal);

        const me = window.RZAccount && RZAccount.current ? RZAccount.current() : null;
        if (!me) {
            if (sub) sub.textContent = 'Войдите в аккаунт, чтобы хранить друзей.';
            if (empty) {
                empty.textContent = 'Друзья синхронизируются через аккаунт. ' +
                    'Войдите, чтобы добавлять игроков и видеть их онлайн.';
                empty.hidden = false;
            }
            return;
        }
        if (!window.RZSupabase || !RZSupabase.enabled) {
            if (sub) sub.textContent = 'Supabase не подключён.';
            return;
        }
        try {
            await loadFriends();
        } catch (e) {
            if (sub) sub.textContent = friendsErrorMessage(e);
            return;
        }
        if (!friendsOpen) return;
        renderFriends();
        syncFriendsBadge();
    }

    function closeFriends() {
        friendsOpen = false;
        closeModalEl($('#friendsModal'));
    }

    function renderFriends() {
        const listEl = $('#friendsList');
        const emptyEl = $('#friendsEmpty');
        const subEl = $('#friendsSub');
        if (!listEl) return;
        const rows = friendsCache.map(f => Object.assign({}, f, { live: friendLive(f) }))
            .sort((a, b) => {
                if (a.live.online !== b.live.online) return a.live.online ? -1 : 1;
                return (Number(b.elo) || 0) - (Number(a.elo) || 0);
            });
        friendsView = rows;
        const online = rows.filter(f => f.live.online).length;
        if (subEl) {
            subEl.textContent = rows.length
                ? rows.length + ' ' + accountPlural(rows.length, 'друг', 'друга', 'друзей') +
                  (online ? ' · ' + online + ' в сети' : '')
                : 'Список друзей';
        }
        if (emptyEl) {
            emptyEl.textContent = 'Пока нет друзей. Найдите игрока через поиск ' +
                'и нажмите «В друзья» в его профиле.';
            emptyEl.hidden = rows.length > 0;
        }
        listEl.innerHTML = rows.map((f, i) => {
            const av = safeAvatar(f.avatar);
            const letter = (f.name || '?').trim().charAt(0).toUpperCase();
            const live = f.live;
            const state = friendStateText(live);
            const canInvite = live.online && live.status === 'idle' && live.peerId;
            return '<div class="friend-row" data-friend-idx="' + i + '">' +
                '<span class="friend-ava">' +
                (av ? '<img src="' + escapeHtml(av) + '" alt="">' : escapeHtml(letter)) +
                '</span>' +
                '<i class="friend-dot ' +
                (live.online ? (live.status === 'idle' ? 'on' : 'busy') : '') +
                '" aria-hidden="true"></i>' +
                '<span class="friend-main">' +
                '<span class="friend-name">' + escapeHtml(f.name) + '</span>' +
                '<span class="friend-meta">' + escapeHtml(state) + ' · ' +
                (Number(f.elo) || 0) + ' Elo</span></span>' +
                '<button class="ps-invite friend-invite" data-friend-invite="' + i +
                '" type="button" ' + (canInvite ? '' : 'disabled') + '>' +
                (canInvite ? 'Вызвать' : state) + '</button>' +
                '<button class="friend-remove" data-friend-remove="' + i +
                '" type="button" title="Удалить из друзей">×</button>' +
                '</div>';
        }).join('');
    }

    function inviteFriend(f) {
        if (!f) return;
        const live = friendLive(f);
        if (!live.online || !live.peerId) {
            setNotice('Игрок не в сети', 2500);
            return;
        }
        if (live.status !== 'idle') {
            setNotice('Игрок сейчас занят', 2500);
            return;
        }
        closeFriends();
        challengePlayer({
            name: f.name,
            online: true,
            status: 'idle',
            peerId: live.peerId
        });
    }

    async function removeFriendAt(idx) {
        const f = friendsView[idx];
        if (!f) return;
        const id = f.friend_id || f.user_id;
        try {
            await RZSupabase.removeFriend(id);
        } catch (e) {
            setNotice('Не удалось удалить друга', 3000);
            return;
        }
        const cacheIdx = friendsCache.findIndex(x =>
            String(x.friend_id || x.user_id) === String(id));
        if (cacheIdx >= 0) friendsCache.splice(cacheIdx, 1);
        renderFriends();
        syncFriendsBadge();
        if (playerProfile && String(playerProfile.user_id) === String(id))
            updatePlayerFriendButton();
        setNotice('Удалено из друзей', 2000);
    }

    async function updatePlayerFriendButton() {
        const btn = $('#playerFriend');
        if (!btn) return;
        const me = window.RZAccount && RZAccount.current ? RZAccount.current() : null;
        const p = playerProfile;
        if (!me || !p || !p.user_id) { btn.hidden = true; return; }
        const isSelf = !!(p.name && me.name &&
            p.name.toLowerCase() === me.name.toLowerCase());
        if (isSelf) { btn.hidden = true; return; }
        btn.hidden = false;
        btn.disabled = true;
        btn.textContent = '…';
        let known = false;
        if (window.RZSupabase && RZSupabase.enabled) {
            try { known = await RZSupabase.isFriend(p.user_id); }
            catch (e) { known = false; }
        }
        if (!playerProfile || String(playerProfile.user_id) !== String(p.user_id))
            return;
        btn.disabled = known;
        btn.textContent = known ? 'В друзьях' : 'В друзья';
    }

    function formatRoomCode(room) {
        const s = String(room || '');
        return s.length === 8 ? s.slice(0, 4) + '-' + s.slice(4) : s;
    }

    function showInvite(payload) {
        if (!payload || !payload.room) return;
        pendingInvite = payload;
        $('#inviteTitle').textContent = (payload.from || 'Игрок') +
            ' вызывает вас на партию';
        $('#inviteText').textContent = 'Комната ' +
            formatRoomCode(payload.room) + '. Принять вызов?';
        openModalEl($('#inviteModal'));
    }

    function closeInviteModal() {
        closeModalEl($('#inviteModal'));
    }

    function declineInvite() {
        if (pendingInvite && window.RZPresence)
            RZPresence.decline(pendingInvite.fromPeer, pendingInvite.room);
        pendingInvite = null;
        closeInviteModal();
        setNotice('Вызов отклонён', 2500);
    }

    function acceptInvite() {
        if (!pendingInvite) return;
        const inv = pendingInvite;
        if (!S.home &&
            !confirm('Принять вызов? Текущая партия будет прервана.')) return;
        pendingInvite = null;
        closeInviteModal();
        openMode('net');
        const input = $('#roomInput');
        if (input) input.value = inv.room;
        joinGame(inv.room);
        setNotice('Подключение к комнате ' + formatRoomCode(inv.room), 2500);
    }

    // --------------------------------------------------------
    //  События
    // --------------------------------------------------------
    function bind() {
        $('#btnHome').addEventListener('click', showHome);
        bindMobile();
        setupModalScrollLock();
        $('#home').addEventListener('click', ev => {
            if (ev.target.closest('#homeLegends')) {
                openMode('legends');
                return;
            }
            const card = ev.target.closest('[data-home]');
            if (card) {
                const target = card.dataset.home;
                if (target === 'net' || target === 'net-abilities') {
                    S.netMode = target === 'net-abilities'
                        ? 'abilities' : 'classic';
                    openMode(MODE.NET);
                    return;
                }
                openMode(target);
            }
        });
        $('#homeLegends').addEventListener('keydown', ev => {
            if (ev.target !== ev.currentTarget) return;
            if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                openMode('legends');
            }
        });
        $('#pgRps').addEventListener('click', ev => {
            const b = ev.target.closest('[data-rps]');
            if (b) rpsChoice(b.dataset.rps);
        });
        $('#pgAbilities').addEventListener('click', ev => {
            const ban = ev.target.closest('[data-ban]');
            if (ban) { banNetHero(ban.dataset.ban); return; }
            const b = ev.target.closest('[data-ability]');
            if (b) pickNetAbility(b.dataset.ability);
        });
        $('#pgColors').addEventListener('click', ev => {
            const b = ev.target.closest('[data-color]');
            if (b) chooseNetColor(b.dataset.color);
        });
        $('#netSunPanel').addEventListener('click', ev => {
            const buy = ev.target.closest('[data-sun-piece]');
            if (buy) {
                S.netSunBuy = parseInt(buy.dataset.sunPiece, 10);
                renderNetSunPanel();
                renderNetSunTargets();
                return;
            }
            if (!ev.target.closest('#netSunCancel')) return;
            if (S.pendingSun) {
                const ps = S.pendingSun;
                if (S.game.pos.board[ps.sq] === S.onlineColor * ps.type)
                    S.game.pos.board[ps.sq] = 0;
                S.netSunSpent[S.onlineColor] = Math.max(0,
                    (S.netSunSpent[S.onlineColor] || 0) - ps.cost);
                S.pendingSun = null;
            }
            S.netSunBuy = 0;
            refreshLegal();
            render();
        });

        $('#seg').addEventListener('click', ev => {
            const btn = ev.target.closest('button[data-mode]');
            if (!btn) return;
            const mode = btn.dataset.mode;
            if (mode === S.mode && mode === MODE.NET) {
                // Повторный клик по «Сеть» — вернуться в лобби
                if (S.onlineGame) { leaveNet(true); S.onlineGame = false; }
                switchPanels();
                updateSeg();
                render();
                return;
            }
            if (mode === S.mode && mode === MODE.LEGENDS) {
                if (S.legendsGame) {
                    S.legendsGame = false;
                    switchPanels();
                    updateSeg();
                    render();
                }
                return;
            }
            if (mode === S.mode) return;
            if (mode === MODE.NET) S.netMode = 'classic';
            setMode(mode);
        });

        $('#btnNew').addEventListener('click', () => {
            if (S.mode === MODE.NET) {
                if (!S.onlineGame) { netCancel(); return; }
                if (!S.over) { setNotice('Сначала завершите партию'); return; }
                rematch();
                return;
            }
            if (isLegends() && !S.legendsGame) {
                // В лобби кнопка не нужна
                return;
            }
            if (S.mode === MODE.AI) {
                S.aiSetup = true;
                newGame();
                return;
            }
            newGame();
            if (isLegends()) legendSay('start');
        });
        $('#bannerNew').addEventListener('click', () => $('#btnNew').click());
        $('#bannerHome').addEventListener('click', showHome);
        $('#btnSplit').addEventListener('click', startDuel);
        $('#btnMines').addEventListener('click', () => {
            if (S.netMines.length >= 3) return;
            S.minePlacing = !S.minePlacing;
            setNotice(S.minePlacing
                ? 'Выберите пустые клетки для мин'
                : 'Установка мин отменена', 2200);
            updateButtons();
        });
        $('#btnMoon').addEventListener('click', netUseMoon);
        $('#btnMih').addEventListener('click', netUseMih);
        $('#duelMin').addEventListener('click', () => setDuelVisible(false));
        $('#duelRestore').addEventListener('click', () => setDuelVisible(true));
        window.addEventListener('message', onDuelMessage);

        $('#btnSettings').addEventListener('click', openSettings);
        $('#btnSettingsClose').addEventListener('click', closeSettings);
        $('#btnAccount').addEventListener('click', openAccount);
        $('#accountClose').addEventListener('click', closeAccount);
        $('#accountAvatarBtn').addEventListener('click', () => $('#avatarInput').click());
        $('#accountAvatarPick').addEventListener('click', () => $('#avatarInput').click());
        $('#accountGrantAll').addEventListener('click', async () => {
            const btn = $('#accountGrantAll');
            btn.disabled = true;
            try {
                await RZAccount.grantAllAchievements();
                const cur = RZAccount.current();
                if (cur) renderAccountProfile(cur);
                if (window.RZSupabase) RZSupabase.syncIfPublic();
                setNotice('Все достижения выданы', 2500);
            } catch (e) {
                setNotice(e.message || 'Не удалось выдать достижения', 3000);
            } finally {
                btn.disabled = false;
            }
        });
        $('#accountEditBtn').addEventListener('click', showAccountEdit);
        $('#accountEditCancel').addEventListener('click', showAccountView);
        $('#accountEditSave').addEventListener('click', saveAccountProfile);
        ['privacyBio', 'privacyCountry', 'privacyOpening'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('change', accountPrivacyChanged);
        });
        $('#avatarInput').addEventListener('change', ev => {
            const f = ev.target.files && ev.target.files[0];
            ev.target.value = '';
            processAvatarFile(f);
        });
        $('#accountModal').addEventListener('click', ev => {
            if (ev.target === $('#accountModal')) closeAccount();
        });
        $('#accountTabs').addEventListener('click', ev => {
            const b = ev.target.closest('[data-account-tab]');
            if (b) setAccountTab(b.dataset.accountTab);
        });
        $('#publicProfileToggle').addEventListener('click', async () => {
            const tg = $('#publicProfileToggle');
            const err = $('#publicProfileError');
            const on = !tg.classList.contains('on');
            err.textContent = '';
            if (!window.RZSupabase || !RZSupabase.enabled) {
                err.textContent = 'Глобальный рейтинг не настроен';
                return;
            }
            tg.classList.toggle('off', true);
            try {
                if (on) {
                    await RZSupabase.publishProfile();
                    await RZAccount.setPublicProfile(true);
                    setNotice('Профиль опубликован в рейтинге', 3000);
                } else {
                    await RZSupabase.unpublishProfile();
                    await RZAccount.setPublicProfile(false);
                    setNotice('Профиль скрыт из рейтинга', 3000);
                }
                refreshAccountUI();
            } catch (e) {
                err.textContent = e.message || 'Не удалось обновить рейтинг';
            } finally {
                tg.classList.remove('off');
            }
        });
        $('#accountLogout').addEventListener('click', async () => {
            if (window.RZAccount) await RZAccount.logout();
            if (S.online) netSend('PROFILE', '');
            setAccountTab('login');
            refreshAccountUI();
            setNotice('Вы вышли из аккаунта', 2500);
        });
        $('#accountDeleteBtn').addEventListener('click', () => {
            const form = $('#accountDeleteForm');
            const btn = $('#accountDeleteBtn');
            const pass = $('#accountDeletePass');
            $('#accountDeleteError').textContent = '';
            form.hidden = false;
            btn.hidden = true;
            if (pass) {
                pass.value = '';
                setTimeout(() => {
                    try { pass.focus({ preventScroll: true }); }
                    catch (e) { pass.focus(); }
                    const card = form.closest('.modal-card');
                    if (card) card.scrollTop = card.scrollHeight;
                }, 40);
            }
        });
        $('#accountDeleteCancel').addEventListener('click', resetDeleteAccountForm);
        $('#accountDeleteConfirm').addEventListener('click', async () => {
            const cur = RZAccount.current && RZAccount.current();
            if (!cur) return;
            const name = cur.loginName || cur.name || '';
            const pass = $('#accountDeletePass');
            const err = $('#accountDeleteError');
            const ok = $('#accountDeleteConfirm');
            const password = pass ? pass.value : '';
            if (!password) {
                err.textContent = 'Введите пароль';
                if (pass) pass.focus();
                return;
            }
            ok.disabled = true;
            err.textContent = '';
            try {
                if (window.RZSupabase && RZSupabase.deleteProfile) {
                    try { await RZSupabase.deleteProfile(); }
                    catch (e) { /* локальный аккаунт всё равно удаляем */ }
                }
                await RZAccount.deleteAccount(password);
                resetDeleteAccountForm();
                closeAccount();
                setAccountTab('login');
                refreshAccountUI();
                setNotice('Аккаунт ' + name + ' удалён', 3500);
            } catch (e) {
                err.textContent = e.message || 'Не удалось удалить аккаунт';
                ok.disabled = false;
            }
        });
        $('#btnPlayerSearch').addEventListener('click', togglePlayerSearch);
        $('#playerSearchClose').addEventListener('click', closePlayerSearch);
        $('#playerSearchInput').addEventListener('input', schedulePlayerSearch);
        $('#playerSearchList').addEventListener('click', ev => {
            const inv = ev.target.closest('[data-ps-invite]');
            if (inv) {
                ev.stopPropagation();
                challengePlayer(playerSearchResults[Number(inv.dataset.psInvite)]);
                return;
            }
            const row = ev.target.closest('[data-ps-idx]');
            if (row) openPlayerProfile(playerSearchResults[Number(row.dataset.psIdx)]);
        });
        $('#playerSearchList').addEventListener('keydown', ev => {
            if (ev.key !== 'Enter' && ev.key !== ' ') return;
            const row = ev.target.closest('[data-ps-idx]');
            if (!row || ev.target.closest('[data-ps-invite]')) return;
            ev.preventDefault();
            openPlayerProfile(playerSearchResults[Number(row.dataset.psIdx)]);
        });
        document.addEventListener('click', ev => {
            if (!playerSearchOpen) return;
            if (ev.target.closest('#playerSearch') ||
                ev.target.closest('#btnPlayerSearch')) return;
            closePlayerSearch();
        });
        $('#playerClose').addEventListener('click', closePlayerProfile);
        $('#playerClose2').addEventListener('click', closePlayerProfile);
        $('#playerModal').addEventListener('click', ev => {
            if (ev.target === $('#playerModal')) closePlayerProfile();
        });
        $('#playerInvite').addEventListener('click', () => {
            if (playerProfile) challengePlayer(playerProfile);
        });
        $('#btnFriends').addEventListener('click', openFriends);
        $('#friendsClose').addEventListener('click', closeFriends);
        $('#friendsSearch').addEventListener('click', () => {
            closeFriends();
            if (!playerSearchOpen) togglePlayerSearch();
        });
        $('#friendsModal').addEventListener('click', ev => {
            if (ev.target === $('#friendsModal')) closeFriends();
        });
        $('#friendsList').addEventListener('click', ev => {
            const inv = ev.target.closest('[data-friend-invite]');
            if (inv) {
                inviteFriend(friendsView[Number(inv.dataset.friendInvite)]);
                return;
            }
            const rm = ev.target.closest('[data-friend-remove]');
            if (rm) removeFriendAt(Number(rm.dataset.friendRemove));
        });
        $('#playerFriend').addEventListener('click', async () => {
            const p = playerProfile;
            if (!p || !p.user_id || playerFriendBusy) return;
            const btn = $('#playerFriend');
            playerFriendBusy = true;
            btn.disabled = true;
            btn.textContent = 'Добавляем…';
            try {
                await RZSupabase.addFriend(p.user_id, p.name);
                await refreshFriendsBadge();
                btn.textContent = 'В друзьях';
                setNotice(p.name + ' в друзьях', 2500);
            } catch (e) {
                btn.disabled = false;
                btn.textContent = 'В друзья';
                setNotice(e && e.message ? e.message : 'Не удалось добавить', 3000);
            } finally {
                playerFriendBusy = false;
            }
        });
        $('#inviteAccept').addEventListener('click', acceptInvite);
        $('#inviteDecline').addEventListener('click', declineInvite);
        $('#inviteModal').addEventListener('click', ev => {
            if (ev.target === $('#inviteModal')) declineInvite();
        });
        $('#loginForm').addEventListener('submit', async ev => {
            ev.preventDefault();
            const err = $('#loginError');
            const btn = ev.currentTarget.querySelector('button[type="submit"]');
            err.textContent = '';
            btn.disabled = true;
            btn.textContent = 'Проверяем…';
            try {
                await RZAccount.login($('#loginName').value, $('#loginPass').value,
                    $('#loginRemember').checked);
                $('#loginPass').value = '';
                refreshAccountUI();
                if (S.online) netSend('PROFILE', netProfilePayload());
                if (window.RZSupabase) RZSupabase.syncIfPublic();
                refreshFriendsBadge();
                setNotice('Вход выполнен', 2500);
            } catch (e) {
                err.textContent = e.message || 'Не удалось войти';
                $('#loginPass').value = '';
            } finally {
                btn.disabled = false;
                btn.textContent = 'Войти';
            }
        });        $('#registerForm').addEventListener('submit', async ev => {
            ev.preventDefault();
            const err = $('#regError');
            const btn = ev.currentTarget.querySelector('button[type="submit"]');
            err.textContent = '';
            const p1 = $('#regPass').value;
            const p2 = $('#regPass2').value;
            if (p1 !== p2) {
                err.textContent = 'Пароли не совпадают';
                return;
            }
            btn.disabled = true;
            try {
                await RZAccount.register($('#regName').value, p1,
                    $('#regRemember').checked);
                $('#regPass').value = '';
                $('#regPass2').value = '';
                refreshAccountUI();
                if (S.online) netSend('PROFILE', netProfilePayload());
                refreshFriendsBadge();
                setNotice('Аккаунт создан', 2500);
            } catch (e) {
                err.textContent = e.message || 'Не удалось создать аккаунт';
            } finally {
                btn.disabled = false;
            }
        });
        $('#accountImportToggle').addEventListener('click', () => {
            const form = $('#accountImportForm');
            form.hidden = !form.hidden;
            if (!form.hidden) $('#accountImportCode').focus();
        });
        function legacyCopyText(text) {
            const area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.focus();
            area.select();
            let ok = false;
            try { ok = document.execCommand('copy'); } catch (e) { /* ignore */ }
            area.remove();
            if (!ok) throw new Error('copy failed');
        }
        function copyTransferText(text) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                return navigator.clipboard.writeText(text)
                    .catch(() => legacyCopyText(text));
            }
            return Promise.resolve(legacyCopyText(text));
        }
        function updateTransferHint(text) {
            const value = String(text || '').replace(/\s+/g, '');
            const hint = $('#accountImportHint');
            if (!hint) return;
            if (!value) {
                hint.textContent = '';
                hint.className = 'account-transfer-hint';
                return;
            }
            if (value.startsWith('RZACC1:')) {
                hint.textContent = 'Код: ' + value.length +
                    ' символов · начинается с RZACC1:';
                hint.className = 'account-transfer-hint ok';
            } else if (value.includes('RZACC1:')) {
                hint.textContent = 'Код: ' + value.length +
                    ' символов · лишнее начало отбросим';
                hint.className = 'account-transfer-hint';
            } else {
                hint.textContent = 'Код не начинается с RZACC1: — ' +
                    'скопируйте его целиком';
                hint.className = 'account-transfer-hint bad';
            }
        }
        $('#accountImportCode').addEventListener('input', ev => {
            updateTransferHint(ev.target.value);
        });
        $('#accountImportPasteBtn').addEventListener('click', async () => {
            try {
                const text = await navigator.clipboard.readText();
                $('#accountImportCode').value = String(text || '').trim();
                updateTransferHint(text);
                $('#accountImportPass').focus();
            } catch (e) {
                $('#accountImportCode').focus();
                setNotice('Вставьте код вручную (Ctrl+V)', 2400);
            }
        });
        $('#accountImportForm').addEventListener('submit', async ev => {
            ev.preventDefault();
            const err = $('#accountImportError');
            const btn = ev.currentTarget.querySelector('button[type="submit"]');
            err.textContent = '';
            btn.disabled = true;
            btn.textContent = 'Проверяем…';
            try {
                await RZAccount.importAccount(
                    $('#accountImportCode').value,
                    $('#accountImportPass').value, true);
                $('#accountImportCode').value = '';
                $('#accountImportPass').value = '';
                $('#accountImportForm').hidden = true;
                refreshAccountUI();
                if (S.online) netSend('PROFILE', netProfilePayload());
                if (window.RZSupabase) RZSupabase.syncIfPublic();
                refreshFriendsBadge();
                setNotice('Аккаунт перенесён', 2500);
            } catch (e) {
                err.textContent = e.message || 'Не удалось импортировать';
            } finally {
                btn.disabled = false;
                btn.textContent = 'Импортировать';
            }
        });
        $('#accountExportBtn').addEventListener('click', async () => {
            const err = $('#accountExportError');
            err.textContent = '';
            try {
                const code = await RZAccount.exportAccount();
                const box = $('#accountTransferBox');
                const area = $('#accountTransferCode');
                const meta = $('#accountTransferMeta');
                area.value = code;
                box.hidden = false;
                meta.textContent = 'Код: ' + code.length +
                    ' символов · конец: …' + code.slice(-8);
                area.focus();
                area.select();
                try {
                    await copyTransferText(code);
                    setNotice('Код переноса скопирован', 2400);
                } catch (e) {
                    setNotice('Код готов — нажмите «Скопировать»', 2800);
                }
            } catch (e) {
                err.textContent = e.message || 'Не удалось экспортировать';
            }
        });
        $('#accountTransferCopy').addEventListener('click', async () => {
            const area = $('#accountTransferCode');
            try {
                await copyTransferText(area.value);
                setNotice('Код скопирован', 2000);
            } catch (e) {
                area.focus();
                area.select();
                setNotice('Выделите и скопируйте код', 2200);
            }
        });
        $('#accountTransferShare').addEventListener('click', async () => {
            const code = $('#accountTransferCode').value;
            if (!code) return;
            try {
                if (navigator.share) {
                    await navigator.share({
                        title: 'Код переноса Chess r/z',
                        text: code
                    });
                    return;
                }
            } catch (e) {
                if (e && e.name === 'AbortError') return;
            }
            try {
                await copyTransferText(code);
                setNotice('Код скопирован', 2000);
            } catch (e) {
                setNotice('Не удалось поделиться', 2200);
            }
        });
        $('#accountTransferDownload').addEventListener('click', () => {
            const code = $('#accountTransferCode').value;
            if (!code) return;
            const blob = new Blob([code], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'chess-rz-account.txt';
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 3000);
            setNotice('Файл с кодом скачан', 2200);
        });
        $('#accountImportFileBtn').addEventListener('click', () => {
            $('#accountImportFile').click();
        });
        $('#accountImportFile').addEventListener('change', async ev => {
            const file = ev.target.files && ev.target.files[0];
            ev.target.value = '';
            if (!file) return;
            try {
                const text = await file.text();
                $('#accountImportCode').value = text.trim();
                updateTransferHint(text);
                $('#accountImportPass').focus();
            } catch (e) {
                $('#accountImportError').textContent = 'Не удалось прочитать файл';
            }
        });
        $('#btnStartAI').addEventListener('click', startAIGame);
        const onDifficulty = ev => {
            S.rating = Math.max(100, Math.min(3000,
                parseInt(ev.target.value, 10) || 1200));
            CFG.settings.aiRating = S.rating;
            CFG.save();
            renderDifficulty();
            renderCards();
        };
        $('#diffRange').addEventListener('input', onDifficulty);
        $('#aiDiffRange').addEventListener('input', onDifficulty);
        $('#settingsModal').addEventListener('click', ev => {
            if (ev.target === $('#settingsModal')) closeSettings();
        });
        $('#boardThemeGrid').addEventListener('click', ev => {
            const btn = ev.target.closest('[data-board]');
            if (btn) selectBoardTheme(btn.dataset.board);
        });
        $('#pieceThemeGrid').addEventListener('click', ev => {
            const btn = ev.target.closest('[data-piece]');
            if (btn) selectPieceSet(btn.dataset.piece);
        });
        $$('.tgl[data-toggle], .modal .setting-row .tgl').forEach(t => {
            t.addEventListener('click', ev => {
                ev.stopPropagation();
                toggleSetting(t.dataset.toggle);
            });
        });

        $('#board').addEventListener('click', onBoardClick);
        $('#board').addEventListener('pointerdown', ev => {
            if (ev.pointerType === 'mouse' && ev.button === 2) {
                startAnnotation(ev);
                return;
            }
            onPiecePointerDown(ev);
        });
        $('#board').addEventListener('contextmenu', ev => ev.preventDefault());
        $('#promoList').addEventListener('click', ev => {
            const btn = ev.target.closest('button[data-promo]');
            if (btn) choosePromotion(parseInt(btn.dataset.promo, 10));
        });

        $('#actions').addEventListener('click', ev => {
            const btn = ev.target.closest('button[data-act]');
            if (!btn || btn.disabled) return;
            const act = btn.dataset.act;
            if (act === 'resign') resign();
            else if (act === 'draw') offerDraw();
            else if (act === 'undo') undoMove();
            else if (act === 'flip') flipBoard();
        });
        // SPECIAL GUEST'S: выбор соперника и вступление
        $('#legendsPanel').addEventListener('click', ev => {
            const play = ev.target.closest('[data-play]');
            if (play) {
                startLegends(play.dataset.play, true);
                return;
            }
            const intro = ev.target.closest('[data-intro]');
            if (intro) playCutscene(intro.dataset.intro, null);
        });
        $('#cutscene').addEventListener('click', ev => {
            if (ev.target.closest('#cutsceneSkip')) return;
            closeCutscene();
        });
        $('#cutsceneSkip').addEventListener('click', ev => {
            ev.stopPropagation();
            closeCutscene();
        });

        $('#btnPgn').addEventListener('click', () => copyText(buildPgn()));
        $('#btnAnalyze').addEventListener('click', analyze);
        $('#btnReview').addEventListener('click', openReview);
        const bannerReport = $('#bannerReport');
        if (bannerReport) bannerReport.addEventListener('click', openReview);
        $('#rsClose').addEventListener('click', closeReview);
        $('#rsProgressHide').addEventListener('click', closeReview);
        $('#rsGraph').addEventListener('click', onReviewGraphClick);
        $('#rsStart').addEventListener('click', () => reviewSetPly(0));
        $('#rsPrev').addEventListener('click', () => reviewStep(-1));
        $('#rsNext').addEventListener('click', () => reviewStep(1));
        $('#rsEnd').addEventListener('click', () => reviewSetPly(S.game.moves.length));
        $('#rsMoves').addEventListener('click', ev => {
            const btn = ev.target.closest('[data-rs-ply]');
            if (btn) reviewSetPly(parseInt(btn.dataset.rsPly, 10));
        });
        $('#rsKey').addEventListener('click', ev => {
            const btn = ev.target.closest('[data-rs-ply]');
            if (btn) reviewSetPly(parseInt(btn.dataset.rsPly, 10));
        });

        $('#movesPanel').addEventListener('click', ev => {
            const tab = ev.target.closest('.tab');
            if (tab) { setTab(tab.dataset.tab === 'chat'); return; }
            const cell = ev.target.closest('.mcell[data-ply]');
            if (cell && !cell.classList.contains('empty')) {
                setReview(parseInt(cell.dataset.ply, 10));
            }
        });
        // Чипы живут в карточке компьютера/человека — слушаем весь блок
        $('#cards').addEventListener('click', ev => {
            if (ev.target.closest('#eloChip')) {
                const range = $('#diffRange');
                if (range) range.focus();
                return;
            }
            if (ev.target.closest('#sideChip')) {
                S.humanColor = -S.humanColor;
                newGame();
            }
        });

        $('#chatInput').addEventListener('keydown', ev => {
            if (ev.key === 'Enter') { ev.preventDefault(); sendChat(); }
            ev.stopPropagation();
        });

        // Лобби
        $('#btnCreate').addEventListener('click', createGame);
        $('#btnJoin').addEventListener('click', () => joinGame());
        $('#btnCancel').addEventListener('click', netCancel);
        $('#btnCopyLink').addEventListener('click', copyRoomLink);
        $('#btnCopyCode').addEventListener('click', copyRoomCode);
        $('#roomInput').addEventListener('keydown', ev => {
            if (ev.key === 'Enter') joinGame();
        });
        $('#roomInput').addEventListener('input', ev => {
            ev.target.value = ev.target.value.toLowerCase().replace(/[^a-z0-9]/g, '');
        });
        $('#timePills').addEventListener('click', ev => {
            const btn = ev.target.closest('button[data-min]');
            if (!btn) return;
            S.timeMinutes = parseInt(btn.dataset.min, 10);
            $$('#timePills button').forEach(b => b.classList.toggle('active', b === btn));
        });

        // Клавиатура
        document.addEventListener('keydown', ev => {
            if (ev.key === 'Escape') {
                if (!$('#inviteModal').hidden) {
                    ev.preventDefault();
                    declineInvite();
                    return;
                }
                if (!$('#playerModal').hidden) {
                    ev.preventDefault();
                    closePlayerProfile();
                    return;
                }
                if (playerSearchOpen) {
                    ev.preventDefault();
                    closePlayerSearch();
                    return;
                }
            }
            if (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA') return;
            if (ev.key === 'Escape' && !$('#cutscene').hidden) {
                ev.preventDefault();
                closeCutscene();
                return;
            }
            const reviewScreen = $('#reviewScreen');
            if (reviewScreen && !reviewScreen.hidden) {
                if (ev.key === 'Escape') {
                    ev.preventDefault();
                    closeReview();
                } else if (ev.key === 'ArrowLeft') {
                    ev.preventDefault();
                    reviewStep(-1);
                } else if (ev.key === 'ArrowRight') {
                    ev.preventDefault();
                    reviewStep(1);
                } else if (ev.key === 'Home') {
                    ev.preventDefault();
                    reviewSetPly(0);
                } else if (ev.key === 'End') {
                    ev.preventDefault();
                    reviewSetPly(S.game.moves.length);
                }
                return;
            }
            if (ev.ctrlKey || ev.metaKey) {
                if (ev.key === 'z' || ev.key === 'Z') { ev.preventDefault(); undoMove(); }
                if (ev.key === 'n' || ev.key === 'N') {
                    ev.preventDefault();
                    if (isLegends() && !S.legendsGame) return;
                    if (S.mode === MODE.AI) { S.aiSetup = true; newGame(); return; }
                    newGame();
                    if (isLegends()) legendSay('start');
                }
                return;
            }
            if (ev.key === 'ArrowLeft') { ev.preventDefault(); stepReview(-1); }
            else if (ev.key === 'ArrowRight') { ev.preventDefault(); stepReview(1); }
            else if (ev.key === 'Home') { ev.preventDefault(); setReview(0); }
            else if (ev.key === 'End') { ev.preventDefault(); exitReview(); }
            else if (ev.key === 'Escape') {
                S.selected = -1; cancelPromotion(); closeSettings();
                renderMarks();
            } else if (ev.key === 'f' || ev.key === 'F' || ev.key === 'а' || ev.key === 'А') {
                flipBoard();
            } else if (ev.key === 'h' || ev.key === 'H' || ev.key === 'р' || ev.key === 'Р') {
                showHint();
            }
        });

        // Первое действие — разблокировать звук
        const unlock = () => { SND.unlock(); document.removeEventListener('pointerdown', unlock); };
        document.addEventListener('pointerdown', unlock);

        window.addEventListener('resize', () => {
            updateSeg();
            renderPieces();
            renderMarks();
            if (S.reviewData && S.reviewData.ready) drawReviewGraph();
        });
    }

    function stepReview(dir) {
        if (S.reviewPly < 0) {
            if (dir < 0) setReview(S.game.moves.length - 1);
            return;
        }
        const next = S.reviewPly + dir;
        if (next >= S.game.moves.length) exitReview();
        else setReview(next);
    }

    function showHint() {
        if (S.mode === MODE.NET) { setNotice('В сетевой партии подсказки недоступны'); return; }
        if (S.over || S.thinking || S.animating) return;
        if (vsComputer() && S.game.pos.side !== S.humanColor) return;
        const m = E.findBestMove(S.game.pos, 3);
        if (!m) return;
        S.hintFrom = m.from;
        S.hintTo = m.to;
        S.hintUsed = true;
        if (isLegends()) setNotice('Подсказка: ' + E.sanOf(S.game.pos, m));
        renderMarks();
        setTimeout(() => {
            if (S.hintFrom >= 0) { S.hintFrom = S.hintTo = -1; renderMarks(); }
        }, 2500);
    }

    function openSettings() {
        const m = $('#settingsModal');
        renderThemePicker();
        m.hidden = false;
        requestAnimationFrame(() => m.classList.add('open'));
    }
    function closeSettings() {
        const m = $('#settingsModal');
        m.classList.remove('open');
        setTimeout(() => { m.hidden = true; }, 180);
    }

    // --------------------------------------------------------
    //  Аккаунт (локальный, зашифрованный)
    // --------------------------------------------------------
    function setAccountTab(tab) {
        $$('#accountTabs button').forEach(b =>
            b.classList.toggle('active', b.dataset.accountTab === tab));
        $('#loginForm').hidden = tab !== 'login';
        $('#registerForm').hidden = tab !== 'register';
        $('#loginError').textContent = '';
        $('#regError').textContent = '';
    }

    function refreshAccountUI() {
        const cur = window.RZAccount ? RZAccount.current() : null;
        const label = $('#accountLabel');
        const btn = $('#btnAccount');
        if (label) label.textContent = cur ? cur.name : 'Аккаунт';
        if (btn) btn.title = cur
            ? cur.name + ' · ' + cur.stats.elo + ' Elo'
            : 'Аккаунт';
        if (!S.home) renderCards();
        const auth = $('#accountAuth');
        const profile = $('#accountProfile');
        const card = $('#accountModal .account-card');
        if (auth) auth.hidden = !!cur;
        if (profile) profile.hidden = !cur;
        if (card) card.classList.toggle('wide', !!cur);
        if (cur) renderAccountProfile(cur);
        else showAccountView();
        if (window.RZPresence) RZPresence.syncAccount();
    }

    function accountPlural(n, one, few, many) {
        const a = Math.abs(n) % 100;
        const b = a % 10;
        if (a > 10 && a < 20) return many;
        if (b === 1) return one;
        if (b >= 2 && b <= 4) return few;
        return many;
    }

    const PROFILE_COUNTRIES = [
        '🇷🇺 Россия', '🇧🇾 Беларусь', '🇰🇿 Казахстан', '🇺🇦 Украина',
        '🇦🇲 Армения', '🇬🇪 Грузия', '🇺🇸 США', '🇩🇪 Германия',
        '🇫🇷 Франция', '🇪🇸 Испания', '🇮🇹 Италия', '🇬🇧 Великобритания',
        '🇵🇱 Польша', '🇳🇱 Нидерланды', '🇳🇴 Норвегия', '🇸🇪 Швеция',
        '🇹🇷 Турция', '🇮🇱 Израиль', '🇨🇦 Канада', '🇧🇷 Бразилия',
        '🇮🇳 Индия', '🇨🇳 Китай', '🇯🇵 Япония', '🇦🇺 Австралия'
    ];
    const PROFILE_OPENINGS = [
        'Итальянская партия', 'Испанская партия', 'Сицилианская защита',
        'Французская защита', 'Защита Каро-Канн', 'Ферзевый гамбит',
        'Славянская защита', 'Староиндийская защита', 'Английское начало',
        'Дебют Рети', 'Королевский гамбит', 'Защита Грюнфельда'
    ];
    function fillCountrySelect(value) {
        const sel = $('#editCountry');
        if (!sel) return;
        const list = PROFILE_COUNTRIES.slice();
        if (value && !list.includes(value)) list.unshift(value);
        sel.innerHTML = '<option value="">Не указывать</option>' +
            list.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
        sel.value = value || '';
    }

    function fillOpeningList() {
        const dl = $('#openingList');
        if (!dl || dl.dataset.filled === '1') return;
        dl.innerHTML = PROFILE_OPENINGS
            .map(v => `<option value="${escapeHtml(v)}"></option>`).join('');
        dl.dataset.filled = '1';
    }

    function drawAccountGraph(s) {
        const c = $('#accountEloGraph');
        if (!c) return;
        const rect = c.getBoundingClientRect();
        const w = Math.floor(rect.width);
        const h = Math.floor(rect.height);
        if (!w || !h) return;
        const dpr = window.devicePixelRatio || 1;
        const cw = Math.round(w * dpr);
        const ch = Math.round(h * dpr);
        if (c.width !== cw || c.height !== ch) {
            c.width = cw;
            c.height = ch;
        }
        const ctx = c.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const hist = (Array.isArray(s.history) ? s.history : [])
            .slice(0, 20).reverse();
        const currentElo = Number(s.elo) || 1200;
        const vals = hist.map(e => Number(e.after))
            .filter(v => Number.isFinite(v));
        if (!vals.length) vals.push(currentElo);

        const padL = 30, padR = 8, padT = 10, padB = 18;
        const gw = Math.max(1, w - padL - padR);
        const gh = Math.max(1, h - padT - padB);
        let min = Math.min(...vals, currentElo);
        let max = Math.max(...vals, currentElo);
        if (max - min < 20) { min -= 10; max += 10; }
        const yFor = v => padT + gh -
            ((v - min) / (max - min)) * gh;
        const xFor = i => padL + (vals.length === 1
            ? gw / 2 : (i / (vals.length - 1)) * gw);

        ctx.strokeStyle = 'rgba(255,255,255,.07)';
        ctx.lineWidth = 1;
        for (const v of [min, (min + max) / 2, max]) {
            const y = Math.round(yFor(v)) + .5;
            ctx.beginPath();
            ctx.moveTo(padL, y);
            ctx.lineTo(w - padR, y);
            ctx.stroke();
        }

        if (vals.length > 1) {
            ctx.beginPath();
            ctx.moveTo(xFor(0), yFor(vals[0]));
            for (let i = 1; i < vals.length; ++i)
                ctx.lineTo(xFor(i), yFor(vals[i]));
            ctx.lineTo(xFor(vals.length - 1), padT + gh);
            ctx.lineTo(xFor(0), padT + gh);
            ctx.closePath();
            ctx.fillStyle = 'rgba(232,197,120,.10)';
            ctx.fill();

            ctx.beginPath();
            for (let i = 0; i < vals.length; ++i) {
                const x = xFor(i), y = yFor(vals[i]);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = '#e8c578';
            ctx.lineWidth = 2;
            ctx.lineJoin = 'round';
            ctx.stroke();

            for (let i = 0; i < vals.length; ++i) {
                ctx.beginPath();
                ctx.arc(xFor(i), yFor(vals[i]), 2.4, 0, Math.PI * 2);
                ctx.fillStyle = '#e8c578';
                ctx.fill();
            }
        }

        ctx.beginPath();
        ctx.arc(xFor(vals.length - 1), yFor(currentElo), 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();

        ctx.font = '10px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,.38)';
        ctx.textAlign = 'left';
        ctx.fillText(String(Math.round(max)), 2, padT + 3);
        ctx.fillText(String(Math.round(min)), 2, padT + gh + 3);
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(232,197,120,.75)';
        ctx.fillText('Elo ' + currentElo, w - padR, padT + 3);
        if (vals.length === 1) {
            ctx.textAlign = 'center';
            ctx.fillStyle = 'rgba(255,255,255,.36)';
            ctx.fillText('Сыграйте ещё партию, чтобы увидеть динамику',
                padL + gw / 2, padT + gh / 2 + 14);
        }
    }

    function showAccountView() {
        const view = $('#accountView');
        const edit = $('#accountEdit');
        if (view) view.hidden = false;
        if (edit) edit.hidden = true;
    }

    function showAccountEdit() {
        const cur = window.RZAccount ? RZAccount.current() : null;
        if (!cur) return;
        const view = $('#accountView');
        const edit = $('#accountEdit');
        if (view) view.hidden = true;
        if (edit) edit.hidden = false;
        $('#accountEditError').textContent = '';
        $('#editDisplayName').value = cur.name;
        $('#editLoginName').textContent = cur.loginName || cur.name;
        $('#editBio').value = cur.stats.bio || '';
        $('#editOpening').value = cur.stats.opening || '';
        fillCountrySelect(cur.stats.country || '');
        fillOpeningList();
    }

    async function saveAccountProfile() {
        const cur = window.RZAccount ? RZAccount.current() : null;
        if (!cur) return;
        const err = $('#accountEditError');
        const btn = $('#accountEditSave');
        err.textContent = '';
        btn.disabled = true;
        try {
            await RZAccount.updateProfile({
                name: $('#editDisplayName').value,
                bio: $('#editBio').value,
                country: $('#editCountry').value,
                opening: $('#editOpening').value
            });
            refreshAccountUI();
            showAccountView();
            setNotice('Профиль сохранён', 2500);
            if (cur.stats.publicProfile && window.RZSupabase)
                RZSupabase.syncIfPublic();
        } catch (e) {
            err.textContent = e.message || 'Не удалось сохранить профиль';
        } finally {
            btn.disabled = false;
        }
    }

    async function accountPrivacyChanged() {
        const cur = window.RZAccount ? RZAccount.current() : null;
        if (!cur) return;
        const err = $('#publicProfileError');
        err.textContent = '';
        try {
            await RZAccount.updateProfile({
                name: cur.name,
                bio: cur.stats.bio,
                country: cur.stats.country,
                opening: cur.stats.opening,
                showBio: $('#privacyBio').checked,
                showCountry: $('#privacyCountry').checked,
                showOpening: $('#privacyOpening').checked
            });
            refreshAccountUI();
            if (cur.stats.publicProfile && window.RZSupabase)
                await RZSupabase.syncIfPublic();
            setNotice('Настройки публикации обновлены', 2200);
        } catch (e) {
            err.textContent = e.message || 'Не удалось обновить настройки';
        }
    }

    function updateAccountDot() {
        const dot = $('#accountDot');
        if (!dot) return;
        const cur = window.RZAccount && RZAccount.current ? RZAccount.current() : null;
        const selfP = window.RZPresence && RZPresence.self ? RZPresence.self() : null;
        let cls = '';
        if (cur && cur.stats && cur.stats.publicProfile && selfP) {
            cls = selfP.status === 'idle' ? 'on' : 'busy';
        }
        dot.className = 'ps-dot account-dot ' + cls;
        dot.title = !cur || !cur.stats || !cur.stats.publicProfile
            ? 'Публичный профиль выключен'
            : selfP
                ? (selfP.status === 'idle' ? 'Online' : 'In game')
                : 'Offline';
    }

    function renderAccountProfile(cur) {
        const s = cur.stats;
        const acc = window.RZAccount ? RZAccount.accuracyOf(s) : null;
        const hist = Array.isArray(s.history) ? s.history : [];
        const ach = window.RZAchievements
            ? RZAchievements.forStats(s) : [];
        const unlocked = ach.filter(a => a.ok).length;
        const grantBtn = $('#accountGrantAll');
        if (grantBtn) {
            const login = String(cur.loginName || cur.name || '').toLowerCase();
            grantBtn.hidden = login !== 'romzzzeus';
        }

        $('#accountName').textContent = cur.name;
        $('#accountLogin').textContent = 'Логин: ' +
            (cur.loginName || cur.name) +
            (cur.created ? ' · на Chess r/z с ' +
                new Date(cur.created).toLocaleDateString('ru-RU',
                    { day: 'numeric', month: 'long', year: 'numeric' }) : '');
        const country = s.country || '';
        const countryEl = $('#accountCountry');
        countryEl.textContent = country;
        countryEl.hidden = !country;
        const bio = s.bio || '';
        const bioEl = $('#accountBio');
        bioEl.textContent = bio || 'Пара слов о себе — и профиль станет живее.';
        bioEl.classList.toggle('empty', !bio);
        const opening = s.opening || '';
        const openingEl = $('#accountOpening');
        openingEl.textContent = opening ? '♟ ' + opening : '';
        openingEl.hidden = !opening;

        $('#accountEloValue').textContent = s.elo;
        $('#accountEloSub').textContent = (s.games || 0) + ' ' +
            accountPlural(s.games || 0, 'партия', 'партии', 'партий') +
            ' · ' + (acc != null ? acc + '% точность' : 'точность пока нет');

        const pub = $('#publicProfileToggle');
        if (pub) pub.classList.toggle('on', !!s.publicProfile);
        $('#publicProfileError').textContent = '';
        $('#privacyBio').checked = s.showBio !== false;
        $('#privacyCountry').checked = s.showCountry !== false;
        $('#privacyOpening').checked = s.showOpening !== false;

        const avatarUrl = safeAvatar(s.avatar);
        const avatarImg = $('#accountAvatarImg');
        const avatarLetter = $('#accountAvatarLetter');
        if (avatarUrl) {
            avatarImg.src = avatarUrl;
            avatarImg.hidden = false;
            avatarLetter.hidden = true;
        } else {
            avatarImg.hidden = true;
            avatarImg.removeAttribute('src');
            avatarLetter.hidden = false;
            avatarLetter.textContent =
                (cur.name || '?').trim().charAt(0).toUpperCase();
        }

        updateAccountDot();

        const stats = [
            [s.games || 0, 'Партии'],
            [s.wins || 0, 'Победы'],
            [s.draws || 0, 'Ничьи'],
            [s.losses || 0, 'Поражения'],
            [acc != null ? acc + '%' : '—', 'Точность'],
            [s.peakElo || s.elo || 1200, 'Пик Elo'],
            [s.bestStreak || 0, 'Лучшая серия'],
            [unlocked + '/' + ach.length, 'Достижения']
        ];
        $('#accountStats').innerHTML = stats.map(([v, l]) =>
            `<div class="account-stat"><b>${v}</b><span>${l}</span></div>`
        ).join('');

        $('#accountAchievementsMeta').textContent =
            unlocked + ' из ' + ach.length;
        $('#accountAchievements').innerHTML = ach.map(a => {
            const icon = a.img
                ? `<img class="account-ach-portrait" src="${a.img}" alt="">`
                : `<span class="account-ach-ic">${a.ok ? a.icon : '🔒'}</span>`;
            return `<div class="account-ach${a.ok ? ' on' : ''}" title="${escapeHtml(a.desc)}">` +
                icon +
                `<span><span class="account-ach-name">${escapeHtml(a.name)}</span>` +
                `<span class="account-ach-desc">${escapeHtml(a.desc)}</span></span></div>`;
        }).join('');

        $('#accountGraphMeta').textContent = hist.length
            ? 'Последние ' + Math.min(hist.length, 20) + ' партий'
            : 'Пока нет данных';
        $('#accountHistoryMeta').textContent = hist.length
            ? hist.length + ' из 40' : '';

        const resultLabel = r => r === 'win' ? 'Победа'
            : r === 'loss' ? 'Поражение' : 'Ничья';
        const modeLabel = m => m === 'ai' ? 'Компьютер'
            : m === 'legends' ? 'Особые гости'
            : m === 'net' ? 'Сеть' : 'Партия';
        const box = $('#accountHistory');
        if (!hist.length) {
            box.innerHTML = '<div class="account-history-empty">Пока нет сыгранных партий</div>';
        } else {
            box.innerHTML = hist.map(e => {
                const date = new Date(e.t).toLocaleDateString('ru-RU',
                    { day: '2-digit', month: '2-digit' });
                const delta = Number(e.delta) || 0;
                const dcls = delta > 0 ? 'plus' : delta < 0 ? 'minus' : '';
                const dtext = delta > 0 ? '+' + delta : String(delta);
                const mode = modeLabel(e.mode);
                const opp = e.opponent && e.opponent !== mode
                    ? escapeHtml(e.opponent) + ' ' : '';
                return `<div class="account-history-row">` +
                    `<span>${date} · ${mode} · ` +
                    `${opp}(${e.opp || 1500}) <span class="ahr-result ${e.result}">` +
                    `${resultLabel(e.result)}</span></span>` +
                    `<span>${e.accuracy != null ? e.accuracy + '%' : '—'}</span>` +
                    `<span class="ahr-delta ${dcls}">${dtext}</span></div>`;
            }).join('');
        }

        $('#editDisplayName').value = cur.name;
        $('#editLoginName').textContent = cur.loginName || cur.name;
        $('#editBio').value = s.bio || '';
        $('#editOpening').value = s.opening || '';
        fillCountrySelect(country);
        fillOpeningList();
        requestAnimationFrame(() => drawAccountGraph(s));
    }

    function processAvatarFile(file) {
        const err = $('#avatarError');
        err.textContent = '';
        if (!file) return;
        if (!/^image\//.test(file.type || '')) {
            err.textContent = 'Нужен файл изображения';
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            err.textContent = 'Файл больше 5 МБ';
            return;
        }
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            try {
                const size = Math.min(img.width, img.height);
                if (!size) throw new Error('Пустое изображение');
                const sx = (img.width - size) / 2;
                const sy = (img.height - size) / 2;
                const make = (px, quality) => {
                    const c = document.createElement('canvas');
                    c.width = c.height = px;
                    const ctx = c.getContext('2d');
                    ctx.drawImage(img, sx, sy, size, size, 0, 0, px, px);
                    return c.toDataURL('image/jpeg', quality);
                };
                let data = make(96, 0.82);
                if (data.length > 22000) data = make(72, 0.72);
                if (data.length > 28000) {
                    err.textContent = 'Не удалось уменьшить фото';
                    return;
                }
                RZAccount.setAvatar(data).then(() => {
                    refreshAccountUI();
                    if (S.online) netSend('PROFILE', netProfilePayload());
                    if (window.RZSupabase) RZSupabase.syncIfPublic();
                    setNotice('Аватар обновлён', 2500);
                }).catch(e => {
                    err.textContent = e.message || 'Не удалось сохранить аватар';
                });
            } catch (e) {
                err.textContent = e.message || 'Не удалось обработать изображение';
            } finally {
                URL.revokeObjectURL(url);
            }
        };
        img.onerror = () => {
            URL.revokeObjectURL(url);
            err.textContent = 'Не удалось прочитать изображение';
        };
        img.src = url;
    }


    function resetDeleteAccountForm() {
        const form = $('#accountDeleteForm');
        if (form) form.hidden = true;
        const btn = $('#accountDeleteBtn');
        if (btn) { btn.hidden = false; btn.disabled = false; }
        const pass = $('#accountDeletePass');
        if (pass) pass.value = '';
        const err = $('#accountDeleteError');
        if (err) err.textContent = '';
        const ok = $('#accountDeleteConfirm');
        if (ok) ok.disabled = false;
    }

    function openAccount() {
        refreshAccountUI();
        resetDeleteAccountForm();
        if (RZAccount.current()) showAccountView();
        else setAccountTab('login');
        const m = $('#accountModal');
        if (RZAccount && !RZAccount.available) {
            $('#loginError').textContent = 'Аккаунты требуют HTTPS';
            $('#regError').textContent = 'Аккаунты требуют HTTPS';
        }
        m.hidden = false;
        requestAnimationFrame(() => {
            m.classList.add('open');
            const cur = RZAccount.current();
            if (cur) drawAccountGraph(cur.stats);
        });
    }

    function closeAccount() {
        const m = $('#accountModal');
        m.classList.remove('open');
        setTimeout(() => { m.hidden = true; }, 180);
    }

    function copyRoomLink() {
        if (!S.room) return;
        let link;
        if (location.protocol === 'file:') {
            setNotice('Код: ' + S.room + '. Ссылка появится после публикации на хостинге');
            return;
        }
        link = location.origin + location.pathname + '?room=' + S.room;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(link).then(
                () => setNotice('Ссылка скопирована'),
                () => fallbackCopy(link, 'Ссылка скопирована'));
        } else fallbackCopy(link, 'Ссылка скопирована');
    }

    function copyRoomCode() {
        if (!S.room) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(S.room).then(
                () => setNotice('Код скопирован'),
                () => fallbackCopy(S.room, 'Код скопирован'));
        } else fallbackCopy(S.room, 'Код скопирован');
    }

    // --------------------------------------------------------
    //  Запуск
    // --------------------------------------------------------
    function init() {
        CFG.load();
        S.rating = Math.max(100, Math.min(3000, CFG.settings.aiRating || 1200));
        S.netId = 'rzw' + RZNET.randomId(8, '0123456789abcdef');
        SND.init(CFG.settings.sound);

        // Ссылка вида ?room=abcdefgh
        const params = new URLSearchParams(location.search);
        const room = (params.get('room') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (room.length === 8) {
            S.mode = MODE.NET;
            $('#roomInput').value = room;
        }
        // ?fen=... — стартовая позиция (удобно для тестов и разбора)
        const fen = params.get('fen');
        if (fen) S.startFen = fen;

        switchPanels();
        updateSeg();
        bind();
        applySettings();
        renderChat();
        if (window.RZPresence) {
            RZPresence.init();
            RZPresence.onSync = () => {
                if (playerSearchOpen) {
                    const input = $('#playerSearchInput');
                    runPlayerSearch(input ? input.value : '');
                }
                updateAccountDot();
                syncFriendsBadge();
                if (friendsOpen) renderFriends();
            };
            RZPresence.onInvite = showInvite;
            RZPresence.onDecline = p => {
                if (S.room && p.room === S.room)
                    setNotice('Соперник отклонил вызов', 3000);
            };
        }
        refreshAccountUI();
        if (window.RZAccount) {
            RZAccount.restoreSession().then(() => {
                refreshAccountUI();
                if (window.RZSupabase) RZSupabase.syncIfPublic();
                refreshFriendsBadge();
            });
        }
        newGame();
        setInterval(tickClock, 200);
        setInterval(renderNotice, 500);
        setInterval(() => {
            if (S.home) $('#homeGreeting').textContent = greetingText();
        }, 60000);

        if (room.length === 8 || fen) {
            enterGameArea();
            switchPanels();
            updateSeg();
        } else {
            showHome();
        }

        if (S.mode === MODE.NET) {
            if (room.length === 8) {
                setNetStatus('Подключаемся к комнате ' + room + '…');
                // Ссылка ?room=... должна сразу вводить в игру
                setTimeout(() => {
                    if (S.mode === MODE.NET && !S.online)
                        joinGame();
                }, 350);
            } else {
                setNetStatus('Создайте игру или введите код друга');
            }
        }

        // Пересчитать «пилюлю» режима после загрузки шрифтов
        setTimeout(updateSeg, 60);
        setTimeout(updateSeg, 400);
    }

    // Небольшой публичный API для отладки и встраивания
    window.RZApp = {
        setFen(fen) {
            S.startFen = fen || '';
            newGame();
        },
        fen() { return E.toFEN(S.game.pos); },
        premovesEnabled() { return PREMOVES_ENABLED; },
        canPremove() { return canPremove(); },
        state() {
            return {
                mode: S.mode, home: S.home, flip: S.flip, selected: S.selected,
                review: S.reviewPly, over: S.over, turn: S.game.pos.side,
                online: S.online, onlineGame: S.onlineGame, room: S.room,
                netState: S.netState, legal: S.legal.length,
                netClose: S.mqtt ? S.mqtt.lastClose || null : null,
                fen: E.toFEN(S.game.pos)
            };
        },
        newGame
    };

    window.RZLegendSelect = {
        list() {
            return Object.values(LEGENDS).map(L => ({
                id: L.id,
                name: L.name,
                short: L.short || L.name,
                meta: L.meta || '',
                rating: Number(L.rating) || 0,
                avatar: L.avatar || ''
            }));
        },
        start(id) {
            if (!LEGENDS[id]) return;
            enterGameArea();
            setMode(MODE.LEGENDS);
            startLegends(id, false);
        },
        intro(id) {
            if (id === 'ringo' && window.RZRingoIntro) {
                window.RZRingoIntro.play();
                return true;
            }
            if (id === 'trollface' && window.RZTrollIntro) {
                window.RZTrollIntro.play();
                return true;
            }
            if (id === 'arc-warden' && window.RZArcIntro) {
                window.RZArcIntro.play();
                return true;
            }
            if (id === 'techies' && window.RZTechiesIntro) {
                window.RZTechiesIntro.play();
                return true;
            }
            if (id === 'pucci' && window.RZPucciIntro) {
                window.RZPucciIntro.play();
                return true;
            }
            return false;
        }
    };

    document.addEventListener('DOMContentLoaded', init);
})();
    