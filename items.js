/*
 * ============================================================
 *  КАТЕГОРИИ, ПОЗИЦИИ (СЛОТЫ) И ПРИМЕРЫ
 * ============================================================
 *  Как это устроено:
 *   • Гость бронирует ПОЗИЦИЮ (слот) в категории, например «тарелка №2 из 3».
 *     Он может подарить что угодно подходящее по вайбу.
 *   • ПРИМЕРЫ (ссылки и картинки) нужны только для вдохновения. Их можно выбрать
 *     при брони («хочу именно этот»), а можно подарить совсем другое.
 *
 *  Категория:
 *    id      — латиницей, НЕ менять после запуска
 *    title   — название папки
 *    icon    — эмодзи
 *    note    — пожелания к категории (что за вайб)
 *    slots   — сколько позиций в категории (сколько разных гостей могут её забронировать).
 *              Нет поля slots = без лимита. Категория с kind:'own' («Подарю своё») бронирования не имеет: это открытый информационный блок.
 *              ВАЖНО: если меняешь slots, поменяй и в supabase.sql (таблица category_slots).
 *    vibe    — (необязательно) картинки-референсы
 *    search  — запрос для кнопок «Где искать идеи»
 *
 *  Пример (в window.EXAMPLES ниже):
 *    id      — уникальный, латиницей, НЕ менять после запуска
 *    cat     — id категории
 *    title   — название
 *    url     — ссылка на товар
 *    image   — (необязательно) картинка. Если пусто, сайт попробует достать её сам
 *              через microlink.io, иначе покажет заглушку. README → «Как добавить картинку».
 *    shop    — (необязательно) название магазина; иначе определится по ссылке.
 */

window.CATEGORIES = [
  {
    id: 'plates', title: 'Плоские тарелки', icon: '🍽️', slots: 3,
    note: 'Керамика типа ручной работы. Ориентир: вайб с картинки.',
    vibe: ['img/vibe/plates-1.jpg', 'img/vibe/j-plates-1.jpg', 'img/vibe/plates-2.jpg'],
    search: 'керамическая тарелка ручной работы'
  },
  {
    id: 'dishes', title: 'Сервировочные блюда', icon: '🥗', slots: 2,
    note: 'Большие блюда для стола. Тоже по вайбу с картинки: керамика, глазурь, необычные формы.',
    vibe: ['img/vibe/dishes-1.jpg', 'img/vibe/j-dishes-1.jpg', 'img/vibe/j-dishes-2.jpg'],
    search: 'сервировочное блюдо керамика'
  },
  {
    id: 'glasses', title: 'Бокалы', icon: '🥂', slots: 3,
    note: 'Бокалы или прямые, или коктейльные двухцветные (такие есть в Depo). Не для шампанского.',
    vibe: ['img/vibe/glasses-1.jpg', 'img/vibe/j-glasses-1.jpg', 'img/vibe/glasses-2.jpg'],
    search: 'бокалы для коктейлей цветное стекло'
  },
  {
    id: 'bowls', title: 'Пиалки (набор пиалочек)', icon: '🥣', slots: 3,
    note: 'Наборы пиалочек по вайбу с картинки.',
    vibe: ['img/vibe/bowls-1.jpg', 'img/vibe/j-bowls-1.jpg', 'img/vibe/bowls-2.jpg'],
    search: 'набор пиал керамика'
  },
  {
    id: 'pillows', title: 'Подушки', icon: '🛋️', slots: 2,
    note: '1–2 декоративные подушки или одна длинная. В Zara Home там всё прикольное.',
    vibe: ['img/vibe/pillows-brown-stripes.jpg', 'img/vibe/j-pillows-1.jpg', 'img/vibe/pillows-blue-velvet.jpg', 'img/vibe/j-pillows-2.jpg', 'img/vibe/pillows-black-stripes.jpg'],
    search: 'декоративная подушка'
  },
  {
    id: 'candles', title: 'Свечи и подсвечники', icon: '🕯️', slots: 4,
    note: 'Аромасвечи (чай, травы и всё такое), длинные необычные свечи без запаха или подсвечники: в Depo и Ksenukai есть цветные классные :3',
    vibe: ['img/vibe/candles-daisy.jpg', 'img/vibe/j-candles-1.jpg', 'img/vibe/candles-wavy.jpg', 'img/vibe/j-candles-2.jpg'],
    search: 'длинные свечи подсвечник цветное стекло'
  },
  {
    id: 'vases', title: 'Ваза для цветов', icon: '🌷', slots: 2,
    note: 'Было бы круто не бабушкинскую :)',
    vibe: ['img/vibe/vases-zara-glass.jpg', 'img/vibe/j-vases-1.jpg', 'img/vibe/vases-red.jpg', 'img/vibe/j-vases-2.jpg', 'img/vibe/vases-iridescent.jpg'],
    search: 'ваза для цветов современная'
  },
  {
    id: 'lamps', title: 'Декоративный светильник', icon: '💡', slots: 2,
    note: 'Какой-нибудь прикольный декоративный светильник: IKEA и Zara Home.',
    vibe: ['img/vibe/j-lamps-1.jpg', 'img/vibe/j-lamps-2.jpg', 'img/vibe/j-lamps-3.jpg'],
    search: 'декоративный настольный светильник'
  },
  {
    id: 'bakeware', title: 'Формы для запекания', icon: '🧁', slots: 3,
    note: 'Отдельные формочки: стеклянные или силиконовые (для кексиков). Духовки у нас нет, готовим во фритюрнице, поэтому формы должны в неё помещаться.',
    vibe: ['img/vibe/bakeware-silicone.jpg', 'img/vibe/j-bakeware-1.jpg'],
    search: 'силиконовые формы для кексов аэрогриль'
  },
  {
    id: 'straws', title: 'Металлические трубочки', icon: '🥤', slots: 2,
    note: 'Многоразовые металлические трубочки.',
    vibe: ['img/vibe/straws-metal.jpg', 'img/vibe/j-straws-1.jpg'],
    search: 'металлические трубочки многоразовые'
  },
  {
    id: 'own', title: 'Подарю своё', icon: '✨', kind: 'own',
    note: 'Если из списка ничего не подошло, это нормально: приноси своё! Бронировать и отмечаться тут не нужно, ограничений нет, каждый может подарить что-то своё. Ориентир: общий вайб картинок и списков (ручная керамика, необычные цвета и формы, тёплый свет). Только не кружки 🙂',
    vibe: ['img/vibe/pinterest-1.jpg', 'img/vibe/own-u1.jpg', 'img/vibe/j-own-1.jpg', 'img/vibe/own-3.jpg', 'img/vibe/own-u2.jpg', 'img/vibe/j-own-2.jpg', 'img/vibe/own-1.jpg', 'img/vibe/own-u4.jpg', 'img/vibe/j-own-3.jpg', 'img/vibe/pinterest-2.jpg', 'img/vibe/own-9.jpg', 'img/vibe/own-u3.jpg', 'img/vibe/j-own-4.jpg', 'img/vibe/own-4.jpg', 'img/vibe/own-u5.jpg', 'img/vibe/j-own-5.jpg', 'img/vibe/own-12.jpg', 'img/vibe/own-5.jpg', 'img/vibe/j-own-6.jpg', 'img/vibe/own-2.jpg', 'img/vibe/own-8.jpg', 'img/vibe/own-13.jpg', 'img/vibe/own-11.jpg', 'img/vibe/own-14.jpg']
  }
];

window.EXAMPLES = [
  /* ---------- Примеры: светильники IKEA ---------- */
  { id: 'lamp-ikea-stockholm-2025', cat: 'lamps', shop: 'IKEA',
    title: 'STOCKHOLM 2025: настольная лампа, жёлтый текстиль, 35 см',
    url: 'https://www.ikea.com/lv/ru/p/stockholm-2025-lampa-nastolnaya-zheltyy-tekstil-40586216/',
    image: 'img/products/ikea-stockholm-40586216.jpg' },
  { id: 'lamp-ikea-spetsboj', cat: 'lamps', shop: 'IKEA',
    title: 'SPETSBOJ: настольная лампа, регулируемая яркость, зелёный, 22 см',
    url: 'https://www.ikea.com/lv/ru/p/spetsboj-lampa-nastolnaya-reguliruemaya-yarkost-zelenyy-70591612/',
    image: 'img/products/ikea-spetsboj-70591612.jpg' },
  { id: 'lamp-ikea-blasverk', cat: 'lamps', shop: 'IKEA',
    title: 'BLÅSVERK: настольная лампа, бежевый, 36 см',
    url: 'https://www.ikea.com/lv/ru/p/blasverk-lampa-nastolnaya-bezhevyy-70520926/',
    image: 'img/products/ikea-blasverk-70520926.jpg' },
  { id: 'lamp-ikea-dejsa', cat: 'lamps', shop: 'IKEA',
    title: 'DEJSA: настольная лампа, бежевый / молочное стекло, 28 см',
    url: 'https://www.ikea.com/lv/ru/p/dejsa-lampa-nastolnaya-bezhevyy-molochnyy-steklo-90404983/',
    image: 'img/products/ikea-dejsa-90404983.jpg' },
  { id: 'lamp-ikea-fado', cat: 'lamps', shop: 'IKEA',
    title: 'FADO: настольная лампа, белый, 25 см',
    url: 'https://www.ikea.com/lv/ru/p/fado-lampa-nastolnaya-belyy-80096372/',
    image: 'img/products/ikea-fado-80096372.jpg' },
  { id: 'lamp-ikea-varmblixt-orange', cat: 'lamps', shop: 'IKEA',
    title: 'VARMBLIXT: LED настольная лампа / бра, оранжевое стекло, круглая, 30 см',
    url: 'https://www.ikea.com/lv/ru/p/varmblixt-svetodiodnaya-nastolnaya-lampa-bra-oranzhevyy-steklo-krugloy-formy-80499199/',
    image: 'img/products/ikea-varmblixt-80499199.jpg' },
  { id: 'lamp-ikea-varmblixt', cat: 'lamps', shop: 'IKEA',
    title: 'VARMBLIXT: LED настольная лампа / бра',
    url: 'https://www.ikea.com/lv/ru/p/varmblixt-svetodiodnaya-nastolnaya-lampa-bra-70612940/',
    image: 'img/products/ikea-varmblixt-70612940.jpg' },

  /* ---------- Светильники: Zara Home ---------- */
  { id: 'lamp-zara-wireless-1', cat: 'lamps', shop: 'Zara Home',
    title: 'Беспроводная настольная лампа',
    url: 'https://www.zarahome.com/lv/bezvadu-galda-lampa-l47160047?pelement=507772271',
    image: 'img/products/zara-lamp-wireless-1.jpg' },
  { id: 'lamp-zara-glass-sphere', cat: 'lamps', shop: 'Zara Home',
    title: 'Беспроводная настольная лампа со стеклянной сферой',
    url: 'https://www.zarahome.com/lv/bezvadu-galda-lampa-ar-stikla-sferu-l44335047?pelement=542876866',
    image: 'img/products/zara-lamp-glass-sphere.jpg' },
  { id: 'lamp-zara-simple-wireless', cat: 'lamps', shop: 'Zara Home',
    title: 'Простая беспроводная настольная лампа',
    url: 'https://www.zarahome.com/lv/vienkrasaina-bezvadu-galda-lampa-l46174047?pelement=542877326',
    image: 'img/products/zara-lamp-simple-wireless.jpg' },
  { id: 'lamp-zara-metal', cat: 'lamps', shop: 'Zara Home',
    title: 'Беспроводная металлическая настольная лампа',
    url: 'https://www.zarahome.com/lv/bezvadu-metala-galda-lampa-l47113047?pelement=542877313',
    image: 'img/products/zara-lamp-metal.jpg' },
  { id: 'lamp-zara-small-simple', cat: 'lamps', shop: 'Zara Home',
    title: 'Маленькая простая настольная лампа',
    url: 'https://www.zarahome.com/lv/maza-vienkrasaina-galda-lampa-l45193047?pelement=513215304',
    image: 'img/products/zara-lamp-small-simple.jpg' },

  /* ---------- Бокалы ---------- */
  { id: 'glass-depo-moderna', cat: 'glasses', shop: 'Depo',
    title: 'Бокалы для вина Moderna, 450 мл, 4 шт.',
    url: 'https://online.depo.lv/product/529760',
    image: 'img/products/depo-529760.jpg' },
  { id: 'glass-ksenukai-ray-06', cat: 'glasses', shop: 'Ksenukai',
    title: 'Бокал для вина Bohemia Crystalex Ray, стекло, 0,6 л',
    url: 'https://www.ksenukai.lv/ru/p/bokal-dlya-vina-bohemia-crystalex-ray-steklo-0-6-l/10ttw',
    image: 'img/products/ksenukai-ray-06.jpg' },
  { id: 'glass-ksenukai-ray-04', cat: 'glasses', shop: 'Ksenukai',
    title: 'Бокал для вина Bohemia Crystalex Ray, стекло, 0,4 л',
    url: 'https://www.ksenukai.lv/ru/p/bokal-dlya-vina-bohemia-crystalex-ray-steklo-0-4-l/10ttv',
    image: 'img/products/ksenukai-ray-04.jpg' },

  /* ---------- Подсвечники ---------- */
  { id: 'candle-ksenukai-domoletti-blue', cat: 'candles', shop: 'Ksenukai',
    title: 'Подсвечник Domoletti EBL310076, стекло, 26,5 см, синий',
    url: 'https://www.ksenukai.lv/ru/p/podsvechnik-domoletti-ebl310076-steklo-26-5-sm-siniy-tsv/xctk',
    image: 'img/products/ksenukai-domoletti-blue.jpg' }

  /* Шаблон для нового подарка (раскомментируй, поменяй id/cat/title/url):
  , { id: 'plate-1', cat: 'plates', title: 'Название', url: 'https://...', image: 'img/products/plate-1.jpg' }
  */
];
