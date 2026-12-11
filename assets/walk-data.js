/* Each path documents what is actually pictured separately from the reported event. */
const ref = (label,url) => ({label,url});
const photos={
  "choir-zaryadye": {
    "file": "walk-choir-zaryadye.webp",
    "alt": "Современный фасад концертного зала «Зарядье» в Москве при дневном свете",
    "by": "Юрий Д.К.",
    "source": "https://commons.wikimedia.org/wiki/File:Moscow_-_2026_-_Zaryadye_Concert_Hall1.jpg",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "context": "Концертный зал «Зарядье». Снимок здания, не выступления Сибирского мужского хора.",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  "choir-stage": {
    "file": "walk-choir-stage.webp",
    "alt": "Главная сцена и зрительный зал концертного зала «Зарядье»",
    "by": "I am smiling",
    "source": "https://commons.wikimedia.org/wiki/File:Zaryadye_Concert_Hall_Main_Scene.jpg",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "context": "Интерьер концертного зала «Зарядье» для контекста. Музыкантов из записи на фотографии нет.",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  "festival-philharmonic": {
    "file": "walk-festival-philharmonic.webp",
    "alt": "Фасад Большого концертного зала Красноярской филармонии",
    "by": "MaxBioHazard",
    "source": "https://commons.wikimedia.org/wiki/File:Krasnoyarsk_Regional_Philharmonic%2C_the_Grand_Concert_Hall.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "context": "Здание Большого концертного зала. Документальные кадры гала-концертов — по ссылке к остановке.",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  "festival-khatanga": {
    "file": "walk-festival-khatanga.webp",
    "alt": "Деревянный храм Богоявления в селе Хатанга",
    "by": "Qweasdqwe",
    "source": "https://commons.wikimedia.org/wiki/File:Hatanga_10.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "context": "Реальная Хатанга. Деревянный храм на фото не обозначает площадку конкретного концерта.",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  "lab-doll": {
    "file": "walk-lab-doll.webp",
    "alt": "Русская тряпичная кукла: изделие Ольги Литвиновой",
    "by": "Nelly Akchurina",
    "source": "https://commons.wikimedia.org/wiki/File:2._%D0%A0%D1%83%D1%81%D1%81%D0%BA%D0%B0%D1%8F_%D1%82%D1%80%D1%8F%D0%BF%D0%B8%D1%87%D0%BD%D0%B0%D1%8F_%D0%BA%D1%83%D0%BA%D0%BB%D0%B0_%D0%90%D0%B2%D1%82%D0%BE%D1%80_%D0%9E%D0%BB%D1%8C%D0%B3%D0%B0_%D0%9B%D0%B8%D1%82%D0%B2%D0%B8%D0%BD%D0%BE%D0%B2%D0%B0.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "context": "Авторская тряпичная кукла Ольги Литвиновой, пример ремесла. Не работа участника лаборатории.",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  "lab-loom": {
    "file": "walk-lab-loom.webp",
    "alt": "Деревянный ручной ткацкий станок в музейном интерьере",
    "by": "Vsatinet",
    "source": "https://commons.wikimedia.org/wiki/File:Weaving_loom_in_peasant_house.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "context": "Музейный станок, пример техники. Это не оборудование лаборатории и не кадр заявленного занятия.",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  "uspensky-archival": {
    "file": "walk-uspensky-archival.webp",
    "alt": "Вид на здания Успенского монастыря со склона, на период строительных работ",
    "by": "Оводович",
    "source": "https://commons.wikimedia.org/wiki/File:%D0%A1%D0%B2%D1%8F%D1%82%D0%BE-%D0%A3%D1%81%D0%BF%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BC%D1%83%D0%B6%D1%81%D0%BA%D0%BE%D0%B9_%D0%BC%D0%BE%D0%BD%D0%B0%D1%81%D1%82%D1%8B%D1%80%D1%8C_%28%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%8F%D1%80%D1%81%D0%BA%29.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "context": "Архивный снимок монастыря 2012 года, а не кадр экскурсии.",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  "uspensky-east": {
    "file": "walk-uspensky-east.webp",
    "alt": "Монастырский ансамбль над Енисеем",
    "by": "AlexeyBaturin",
    "source": "https://commons.wikimedia.org/wiki/File:%D0%9A%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D1%8F%D1%80%D1%81%D0%BA%2C_%D0%A3%D1%81%D0%BF%D0%B5%D0%BD%D1%81%D0%BA%D0%B8%D0%B9_%D0%BC%D0%BE%D0%BD%D0%B0%D1%81%D1%82%D1%8B%D1%80%D1%8C%2C_2.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "context": "Реальный вид монастырского ансамбля над Енисеем. Событие не показано.",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  "lab-print": {
    "file": "walk-lab-print.webp",
    "alt": "Ручная печать по ткани деревянной формой",
    "by": "Ketayun, Katz",
    "source": "https://commons.wikimedia.org/wiki/File:Hand_Printing_with_wooden_block.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "context": "Тематический пример ручной печати, не занятие лаборатории «Сибирская шишка».",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  "lab-paint": {
    "file": "walk-lab-paint.webp",
    "alt": "Открытая коробка с мелками масляной пастели",
    "by": "SpiritedMichelle",
    "source": "https://commons.wikimedia.org/wiki/File:Oil-pastels-media-box-0001.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "context": "Масляная пастель, пример материала. Не снимок из лаборатории.",
    "modified": "Веб-копия: уменьшение и конвертация в WebP."
  },
  grounds:{file:'tour-grounds.webp',alt:'Келейный корпус Красноярского Успенского монастыря в осеннем свете',by:'FelixSummer',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',source:'https://commons.wikimedia.org/wiki/File:Келейный_корпус_Красноярского_Успенского_монастыря_07.jpg',context:'Фотография монастырского ансамбля, не кадр мероприятия.'},
  yard:{file:'tour-court.webp',alt:'Белый корпус монастыря, ель и храм во внутреннем дворе',by:'FelixSummer',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',source:'https://commons.wikimedia.org/wiki/File:Келейный_корпус_Красноярского_Успенского_монастыря_13.jpg',context:'Реальный двор монастыря. Событие на фотографии не показано.'},
  facade:{file:'tour-facade.webp',alt:'Белый фасад келейного корпуса с фигурными обрамлениями окон',by:'FelixSummer',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',source:'https://commons.wikimedia.org/wiki/File:Келейный_корпус_Красноярского_Успенского_монастыря_01.jpg',context:'Реальная фотография места, не фоторепортаж.'},
  church:{file:'uspensky-detail.jpg',alt:'Белый храм Свято-Успенского монастыря под синим небом',by:'MBH',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',source:'https://commons.wikimedia.org/wiki/File:Uspensky_monastery_(Krasnoyarsk)_01.jpg',context:'Реальный храм монастырского ансамбля. Концерт на фото не показан.'},
  winter:{file:'tour-winter.webp',alt:'Снежный общий вид Красноярского Успенского монастыря',by:'FelixSummer',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',source:'https://commons.wikimedia.org/wiki/File:Келейный_корпус_Красноярского_Успенского_монастыря_04.jpg',context:'Зимний вид места, не кадр события.'},
};
const official={
  choirLocal:ref('Репортаж Красноярской епархии о визите в центр','https://kerpc.ru/news/sobytiya/164825'),
  choirCard:ref('Фото хора и карточка артиста в Зале Зарядье','https://zaryadyehall.ru/performer-4187/'),
  choirNews:ref('Фотографии выступления: Красноярская епархия / ТВ «Енисей»','https://kerpc.ru/news/hronika/132482'),
  choirVideo:ref('Запись программы на портале «Культура.РФ»','https://www.culture.ru/live/movies/87743/sibirskii-muzhskoi-khor-geroyam-velikoi-pobedy'),
  labPdf:ref('Презентация лаборатории: подлинные кадры на слайдах 11 и 12','https://pl9.ru/docs/RUMC/meropr/2026/2/2.pdf#page=11'),
  labPdf33:ref('Материалы лаборатории: слайд 33','https://pl9.ru/docs/RUMC/meropr/2026/2/2.pdf#page=33'),
  labReport:ref('РГСАИ: отчёт о работе инклюзивных лабораторий','https://rgsai.ru/sveden/proektnyy-ofis-po-realizatsii-meropriyatiya-sozdanie-inklyuzivnykh-tvorcheskikh-laboratoriy/novosti/monitoring-infopovodov-itl-s-4-fevralya-2026-goda/'),
  festivalNews:ref('Официальные новости Фестиваля мужских хоров','https://xn--80adbjhjdphkzazegjwj6aa3l.xn--p1ai/news'),
  festivalTemple:ref('Фото открытия: Красноярская епархия','https://kerpc.ru/news/sobytiya/199458'),
  festivalNorth:ref('Фестиваль в Хатанге: видео принимающей стороны','https://rutube.ru/video/b2b992d09dbca338f5de54e2d84ef9fc/'),
  festivalHall:ref('Гала-концерты: фоторепортаж о выступлении коллективов','https://r-19.ru/news/kultura/199887/'),
  excursion:ref('Репортаж об экскурсии, концерте и кукле из лыка','https://kerpc.ru/news/hronika/130847'),
  fair:ref('ГЦНТ: фоторепортаж с Успенской ярмарки','https://ok.ru/krasfolk.ru/topic/157493969479908'),
  visit:ref('Официальная страница КИЦ «Успенский»','https://uspensky.krasfolk.ru/'),
};
const stop=(id,title,caption,photo,refs)=>({id,title,caption,photo,references:refs});
const sets={
  choir:{
    section:'Сибирский мужской хор',cover:'choir-zaryadye',title:'От репетиции к большой сцене',eyebrow:'Фотопрогулка · голоса Сибири',
    intro:'Как коллектив, созданный в «Успенском», вышел на концертные площадки. Три остановки о доме хора, большой сцене и записях, которые можно послушать дома.',
    brief:'Репетиции в центре, выступление на Московском Пасхальном фестивале и концертные записи на «Культура.РФ».',main:official.choirCard,
    stops:[
      stop('base','Дом хора','Сибирский мужской хор начал работу на базе Культурно-исторического центра 1 сентября 2018 года. По репортажу о визите в «Успенский» можно узнать, как знакомство с историей места соседствует с живой музыкой.', 'grounds',[official.choirLocal,official.choirCard]),
      stop('stage','Зарядье и Пасхальный фестиваль','В Москве хор выступал в рамках Московского Пасхального фестиваля. Репортаж показывает сам коллектив, а карточка Зала Зарядье помогает узнать больше об артистах и их выступлениях.', 'choir-zaryadye',[official.choirNews,official.choirCard]),
      stop('sound','Голоса в записи','В репертуаре — духовная музыка, русские народные песни и произведения российских композиторов. Программа «Героям Великой Победы» доступна в культурном видеоархиве; её можно посмотреть целиком у правообладателя.', 'choir-stage',[official.choirVideo]),
    ]
  },
  lab:{
    section:'Инклюзивная творческая лаборатория',cover:'lab-loom',title:'Как работают с тканью, цветом и формой',eyebrow:'Фотопрогулка · открытая мастерская',
    intro:'Три остановки о занятиях, где можно работать с материалом в своём темпе: набойка, живопись и прикладное творчество. Примеры взяты из открытых отчётов лаборатории.',
    brief:'«Сибирская шишка» на ткани, рисунки масляной пастелью, игрушки и сувениры. Посмотрите, из чего складывается занятие.',main:official.labPdf,
    stops:[
      stop('print','Оттиск на ткани','В выездной программе «Сибирская шишка» участники знакомились с набойкой: рисунок переносится на ткань повторяющимися оттисками. Такой подход позволяет менять сложность узора и работать по одному шагу.', 'lab-print',[official.labReport,official.labPdf]),
      stop('colour','Цвет и фактура','В материалах лаборатории отмечены живопись масляной пастелью и декоративная роспись. Работа с цветом и фактурой даёт разные способы выразить замысел, а задание можно подстроить под возможности участника.', 'lab-paint',[official.labPdf33,official.labReport]),
      stop('hands','Ручная работа','В числе опубликованных примеров — кукла из пряжи «Барышня», игрушки и сувениры, в том числе из полимерной глины. Эта остановка знакомит с форматом; расписание и набор следует уточнять у центра.', 'lab-doll',[official.labPdf,official.labReport]),
    ]
  },
  festival:{
    section:'Фестиваль мужских хоров',cover:'festival-philharmonic',title:'Певческий маршрут по краю',eyebrow:'Фотопрогулка · фестиваль',
    intro:'От «Певческого берега» у монастыря до северной программы и гала-концертов. Это маршрут по документированным точкам, а не официальное расписание будущего выпуска.',
    brief:'Певческий берег, программа в Хатанге, открытие в храме «Всецарица» и гала-концерты в Красноярске.',main:official.festivalNews,
    stops:[
      stop('shore','Певческий берег и храм «Всецарица»','Монастырский ансамбль — одна из точек фестивальной истории. Фото открытия 6 октября 2026 года в храме «Всецарица» опубликованы Красноярской епархией; внешний вид храма показан отдельно.', 'church',[official.festivalNews,official.festivalTemple]),
      stop('north','Хатанга: северная программа','С 4 по 7 сентября 2026 года программа фестиваля прошла в Хатанге. Видеорепортаж принимающей стороны показывает северную часть маршрута; фотография здесь знакомит с самой Хатангой.', 'festival-khatanga',[official.festivalNorth,official.festivalNews]),
      stop('gala','Гала-концерты в Красноярске','9 и 10 октября 2026 года фестивальная программа продолжилась гала-концертами в Большом концертном зале. Репортаж о выступлении коллективов показывает сцену и участников.', 'festival-philharmonic',[official.festivalHall,official.festivalNews]),
    ]
  },
  events:{
    section:'Афиши',cover:'uspensky-east',title:'Как проходит день в «Успенском»',eyebrow:'Фотопрогулка · выставки и события',
    intro:'Три остановки по архивным материалам: экскурсия, ремесленная ярмарка и музыкальная программа. Это не анонс, не билет и не запись на мероприятие.',
    brief:'Узнайте, что бывает на экскурсиях и ярмарках, затем проверьте актуальные события на официальной странице центра.',main:official.visit,
    stops:[
      stop('walk','Экскурсия по ансамблю','В репортаже о визите группы из Емельяново описана экскурсия об истории монастыря. Архитектуру удобно рассматривать по деталям фасада, а маршрут и посещение нужно уточнять у центра.', 'uspensky-archival',[official.excursion,official.visit]),
      stop('fair','Успенская ярмарка','28 августа 2026 года состоялась Успенская ярмарка к десятилетию центра. Мастера показывали изделия декоративно-прикладного искусства. Источник содержит архивные фотографии, а не приглашение на новую ярмарку.', 'yard',[official.fair]),
      stop('visit','Планы перед визитом','Камерное выступление хора и мастер-класс «Куколка из лыка» описаны в архиве центра. Перед поездкой проверьте актуальную афишу, режим работы и доступность нужного помещения на официальной странице.', 'uspensky-east',[official.excursion,official.visit]),
    ]
  },
};
export const walks=Object.freeze(sets);
export function photoFor(key){return photos[key]||null;}
export function imagePath(photo){return photo?.file ? 'assets/'+photo.file : '';}
export function walkPath(key){return 'walk.html?p='+encodeURIComponent(key);}
