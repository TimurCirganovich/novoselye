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
    vibe: ['img/vibe/plates-u1.jpg', 'img/vibe/plates-u2.jpg', 'img/vibe/plates-u3.jpg', 'img/vibe/plates-u4.jpg'],
    search: 'керамическая тарелка ручной работы'
  },
  {
    id: 'dishes', title: 'Сервировочные блюда', icon: '🥗', slots: 2,
    note: 'Большие блюда для стола. Тоже по вайбу с картинки: керамика, глазурь, необычные формы.',
    vibe: ['img/vibe/dishes-u1.jpg', 'img/vibe/dishes-u2.jpg', 'img/vibe/dishes-u3.jpg'],
    search: 'сервировочное блюдо керамика'
  },
  {
    id: 'hangers', title: 'Деревянные вешалки (плечики)', icon: '🧥', slots: 3,
    note: 'Хорошо бы именно деревянные вешалки-плечики, самые обычные.',
    vibe: ['img/vibe/hangers-1.jpg', 'img/vibe/hangers-2.jpg', 'img/vibe/hangers-3.jpg'],
    search: 'плечики деревянные'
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
    vibe: ['img/vibe/pinterest-1.jpg', 'img/vibe/own-u1.jpg', 'img/vibe/j-own-1.jpg', 'img/vibe/own-u2.jpg', 'img/vibe/j-own-2.jpg', 'img/vibe/own-1.jpg', 'img/vibe/own-u4.jpg', 'img/vibe/j-own-3.jpg', 'img/vibe/pinterest-2.jpg', 'img/vibe/own-u3.jpg', 'img/vibe/j-own-4.jpg', 'img/vibe/own-4.jpg', 'img/vibe/own-u5.jpg', 'img/vibe/j-own-5.jpg', 'img/vibe/own-12.jpg', 'img/vibe/own-5.jpg', 'img/vibe/j-own-6.jpg', 'img/vibe/own-2.jpg', 'img/vibe/own-8.jpg', 'img/vibe/own-13.jpg', 'img/vibe/own-14.jpg']
  }
];

window.EXAMPLES = [
  /* ---------- Вешалки ---------- */
  { id: 'hanger-ikea-bumerang-coat', cat: 'hangers', shop: 'IKEA',
    title: 'BUMERANG: плечики из массива дерева, естественный',
    url: 'https://www.ikea.com/lv/ru/p/bumerang-plechiki-estestvennyy-90444267/',
    image: 'img/products/ikea-bumerang-90444267.jpg' },
  { id: 'hanger-ikea-bumerang-strong', cat: 'hangers', shop: 'IKEA',
    title: 'BUMERANG: прочные плечики из массива дерева, естественный',
    url: 'https://www.ikea.com/lv/ru/p/bumerang-plechiki-estestvennyy-30238543/',
    image: 'img/products/ikea-bumerang-30238543.jpg' },
  { id: 'hanger-pepco-339558', cat: 'hangers', shop: 'Pepco',
    title: 'Деревянные плечики, комплект 6 шт., белые',
    url: 'https://pepco.lv/products/koka-pakaramie-339558',
    image: 'img/products/pepco-hangers-339558.jpg' },
  { id: 'hanger-pepco-339559', cat: 'hangers', shop: 'Pepco',
    title: 'Деревянные плечики, комплект 7 шт.',
    url: 'https://pepco.lv/products/koka-pakaramie-339559',
    image: 'img/products/pepco-hangers-339559.jpg' }

  /* Шаблон для нового подарка (раскомментируй, поменяй id/cat/title/url):
  , { id: 'plate-1', cat: 'plates', title: 'Название', url: 'https://...', image: 'img/products/plate-1.jpg' }
  */
];
