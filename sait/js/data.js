var DATA = (() => {
'use strict';
const PHONE = { text: '067\u00a0353\u00a02\u00a0777', tel: '+380673532777' };
const money = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')}\u00a0грн`;

const SERVICES = {
  scheme: { title: 'Схема намірів забудови', chip: 'Схема забудови', order: 'Замовити схему', page: 'shema-namiriv-zabudovi' },
  project: { title: 'Проєкт будинку', chip: 'Проєкт будинку', order: 'Замовити проєкт', page: 'vigotovlennya-proektu' },
  house: { title: 'Технічний паспорт на дім', chip: 'Техпаспорт на дім', order: 'Замовити техпаспорт', page: 'tehnichnij-pasport' },
  flat: { title: 'Технічний паспорт на квартиру', chip: 'Техпаспорт на квартиру', order: 'Замовити техпаспорт', page: 'tehnichnij-pasport-na-kvartiru' },
  trade: { title: 'Проєкт комерційного об’єкта', chip: 'Проєкт для бізнесу', order: 'Замовити проєкт', page: 'vigotovlennya-proektu' },
  tradepass: { title: 'Техпаспорт на комерційний об’єкт', chip: 'Техпаспорт для бізнесу', order: 'Замовити техпаспорт', page: 'vartist-poslug' },
  other: { title: 'Інша послуга', chip: 'Інша послуга', order: 'Залишити заявку', page: 'inshi-poslugi' },
  ask: { title: 'Підказати, що потрібно', chip: 'Ще не знаю', order: 'Залишити заявку', page: 'pidkazka' },
};
const NEARKYIV = /за\s+ки[їеє]вом|(?:під|біля|передмістя|пригород|околиц[іяі]|коло|поблизу|недалеко від|поруч із|поруч з|под|возле|около|недалеко от|рядом с)\s+(?:міста\s+|города\s+|м\.?\s+|г\.?\s+)?ки[їеє]в[а-яіїєґё]*|(?:обл\.?|область|р-н|район)\s+ки[їеє]в[а-яіїєґё]*|ки[їеє]в[а-яіїєґё]*\.?\s*,?\s*(?:обл|р-н|район)[а-яіїєґё.]*/gi; const inKyiv = (city) => /(^|[^а-яіїєґёa-z])(ки[їеє]в(і|а|у|ом|е)?|kyiv|kiev)(?![а-яіїєґёa-z’'])/i.test(String(city || '').replace(NEARKYIV, ' '));
const PASS = 7500; const PASSKYIV = 4000;
function price(id, area, city) {
  const m = Number(area) || 0; const talk = { text: 'Порахуємо після розмови', sum: 0, term: '' };
  if (id === 'scheme') return m > 200 ? { ...talk, warn: 'Схеми не досить: вона для дому до 200 м². Підкажемо, який документ потрібен.' } : { text: money(5500), sum: 5500, term: 'близько 1 дня після отримання даних' };
  if (id === 'project') return { text: money(15000), sum: 15000, term: 'приватний дім, термін назвемо в розмові' };
  if (id === 'trade') return { text: `35\u00a0000–${money(75000)}`, sum: 0, term: '3–5 днів, без авансу' };
  if (id === 'flat') {
    if (m > 200) return talk; const say = 'термін назвемо в розмові'; if (inKyiv(city)) return { text: money(PASSKYIV), sum: PASSKYIV, term: `квартира в Києві, ${say}` };
    return String(city || '').trim() ? { text: money(PASS), sum: PASS, term: say } : { text: money(PASSKYIV), sum: PASSKYIV, term: `у Києві. В інших містах ${money(PASS)}` };
  }
  if (id === 'house' || id === 'tradepass') { if (m <= 200) return { text: money(PASS), sum: PASS, term: m ? 'термін назвемо в розмові' : 'до 200 м², термін назвемо в розмові' }; return m >= 2000 && m <= 4000 ? { text: money(25000), sum: 25000, term: 'до 7 днів' } : talk; }
  return talk;
}

const PASSPREP = ['Документ на дім або квартиру', 'Старий техпаспорт, якщо він є', 'Доступ до всіх приміщень'];
const PREP = {
  scheme: [`Кадастровий номер ділянки`, 'Розміри дому й кількість поверхів', 'Де підключені світло, вода й каналізація'],
  project: [`Документ на ділянку`, 'Побажання до дому: кімнати, поверхи, матеріали'], trade: ['Документ на ділянку або будівлю', 'Що там працюватиме й скільки людей'],
  house: PASSPREP, flat: PASSPREP, tradepass: ['Документ на будівлю або приміщення', ...PASSPREP.slice(1)], other: [], ask: [],
};
const STEPS = [
  { n: 1, short: 'Схема', id: 'scheme', title: 'Схема намірів забудови', text: 'За нею будують дім до 200 м² і до двох поверхів. Будівельний паспорт для нього не потрібен.', price: money(5500), term: 'близько 1 дня після отримання даних', more: 'Що є на схемі' },
  { n: 2, short: 'Проєкт', id: 'project', title: 'Проєкт будинку', text: 'Плани, фасади й розрізи. Їх досить, щоб подати повідомлення про початок робіт.', price: money(15000), term: 'приватний дім, термін назвемо в розмові', more: 'Як креслення стає домом' },
  { n: 3, short: 'Будівництво', id: '', title: 'Будівництво', text: 'Цей крок ваш. Коли дім готовий, приїдемо з обміром і зробимо технічний паспорт.' },
  { n: 4, short: 'Техпаспорт', id: 'house', title: 'Технічний паспорт', text: 'Площі всіх кімнат і поповерховий план. Новому дому він потрібен до введення в експлуатацію.', price: money(PASS), term: 'дім до 200 м², термін назвемо в розмові', more: 'Показати кімнати й площі' },
];

const SHEET = [
  ['home', 'Дім', 'Де стоятиме дім і які в нього розміри.'],
  ['edge', 'Межі', 'Скільки метрів від стін до кожної межі ділянки.'],
  ['near', 'Сусіди', 'Яка відстань до будівель поруч.'],
  ['road', 'Вулиця', 'Де проходить червона лінія вулиці та як заїжджають на ділянку.'],
  ['nets', 'Мережі', 'У яких точках дім підключають до світла, води й каналізації.'],
  ['face', 'Плани й фасади', 'Вигляд дому й плани поверхів із розмірами.'],
];

const HOW = [
  ['Заявка', 'Послуга, місто, площа й телефон. Це менше хвилини.'],
  ['Дзвінок', 'Уточнюємо деталі, називаємо ціну й термін.'],
  ['Дані або виїзд', 'Для схеми й проєкту беремо дані ділянки. Для техпаспорта фахівець міряє кожну кімнату на місці.'],
  ['Документ', 'Віддаємо готовий документ і пояснюємо, куди з ним далі.'],
];

const SPAN = { 200: 'До 200 м²', 201: 'Понад 200 м²', 900: 'Від 200 до 2 000 м²', 3000: 'Від 2 000 до 4 000 м²', 5000: 'Понад 4 000 м²' };
const spans = (...k) => k.map((q) => [String(q), SPAN[q]]);
const ASK = {
  start: { q: 'Що у вас зараз?', a: [['land', 'Ділянка'], ['house', 'Дім'], ['flat', 'Квартира'], ['trade', 'Будівля чи приміщення для бізнесу']] },
  land: { q: 'Що плануєте?', a: [['build', 'Збудувати дім'], ['biz', 'Збудувати щось для бізнесу'], ['soil', 'Розібратися з межами чи документами на землю', 'Межі або документи на землю']] },
  build: { q: 'Який буде дім?', note: 'Мансарда поверхом не рахується.', a: [['small', 'До 200 м² і до двох поверхів'], ['large', 'Більший або вищий'], ['maybe', 'Ще не знаю']] },
  biz: { q: 'На якому ви етапі?', a: [['idea', 'Тільки плануємо'], ['done', 'Уже збудували']] },
  soil: { q: 'Що саме потрібно?', a: [['bounds', 'Встановити межі'], ['split', 'Поділити чи об’єднати ділянки'], ['papers', 'Інші документи на землю']] },
  house: { q: 'Що з домом?', a: [['new', 'Щойно збудували'], ['deal', 'Продаємо, даруємо або оформлюємо спадщину', 'Продаж, дарування, спадщина'], ['change', 'Є прибудова чи перебудова'], ['lost', 'Техпаспорт загубився']] },
  flat: { q: 'Що з квартирою?', a: [['deal', 'Продаємо, даруємо або оформлюємо спадщину', 'Продаж, дарування, спадщина'], ['change', 'Було перепланування'], ['buy', 'Купуємо й хочемо перевірити'], ['lost', 'Техпаспорт загубився']] },
  trade: { q: 'Що потрібно?', a: [['plan', 'Збудувати або перебудувати'], ['have', 'Техпаспорт на те, що вже є']] },
  area: { q: 'Яка приблизно площа?', a: spans(200, 900, 3000, 5000) }, room: { q: 'Яка приблизно площа?', a: spans(200, 201) }, plan: { q: 'На якому ви етапі?', a: [['idea', 'Тільки плануємо'], ['done', 'Роботи вже йдуть']] },
};
const WHY = {
  new: 'Новому дому техпаспорт потрібен до введення в експлуатацію.', lost: 'Приїдемо з обміром і зробимо новий.', buy: 'Обмір покаже, чи збігається квартира з її техпаспортом.',
  deal: 'Спершу подивимося ваш старий техпаспорт. Якщо план і площі збігаються, новий може не знадобитися.',
  change: 'Обмір покаже, що змінилося. Сам техпаспорт змін не узаконює, тож підкажемо й наступний крок.', have: 'Приїдемо, виміряємо всі приміщення й складемо план.',
};
const LANDJOB = { bounds: { item: 'vstanovlennya-mezh-zemelnih-dilyanok', name: 'Встановлення меж ділянки' }, split: { item: 'podil-obyednannya-zemli', name: 'Поділ чи об’єднання ділянок' }, papers: { item: 'dokumenty-na-zemlyu', name: 'Документи на землю' } };
function advise(path) {
  const [a, b, c] = path; if (!a) return { ask: 'start' }; if (!b) return { ask: a };
  if (a === 'land') {
    if (!c) return { ask: b };
    if (b === 'build') return c === 'small' ? { id: 'scheme', area: 200, why: 'Для такого дому схеми досить. Виняток: історичний центр і охоронні зони.' } : c === 'large' ? { id: 'project', area: 250, why: 'Для такого дому схеми не досить. Почнемо з розмови про ділянку й потрібні дозволи.' } : { id: 'ask', why: 'До 200 м² і двох поверхів вистачить схеми. Для більшого дому потрібні інші документи.' };
    if (b === 'biz') return c === 'idea' ? { id: 'trade', why: 'Об’єкту для бізнесу потрібен проєкт.' } : { id: 'tradepass', why: 'Збудованому об’єкту потрібен техпаспорт до введення в експлуатацію.' };
    return { id: 'other', why: 'Межі, поділ і документи на землю теж робимо. Ціну назвемо після розмови.', ...LANDJOB[c] };
  }
  if (a === 'trade') { if (b === 'plan') return c ? { id: 'trade', why: c === 'idea' ? 'Почнемо з проєкту.' : 'Подивимося, що вже зроблено, і підкажемо, яких документів бракує.' } : { ask: 'plan' }; return c ? { id: 'tradepass', area: Number(c), span: c, why: WHY.have } : { ask: 'area' }; }
  if (!c) return { ask: a === 'flat' ? 'room' : 'area' }; return { id: a, area: Number(c), span: c, why: WHY[b] };
}

const OTHER = [
  ['Узаконення', [['uzakonennya-samobudu', 'Самочинне будівництво'], ['uzakonennya-pribudovi', 'Прибудова'], ['uzakonennya-garazha', 'Гараж'], ['uzakonennya-pereplanuvannya', 'Перепланування'], ['uzakonennya-rekonstrukciyi', 'Реконструкція'], ['uzakonennya-vhidnoyi-grupi', 'Вхідна група']]],
  ['Дозволи й введення в експлуатацію', [['budivelnij-pasport', 'Будівельний паспорт'], ['mistobudivni-umovi-ta-obmezhennya', 'Містобудівні умови та обмеження'], ['dozvil-na-budivnictvo', 'Дозвіл на будівництво'], ['dozvil-na-rekonstrukciyu', 'Дозвіл на реконструкцію'], ['dozvil-na-pereplanuvannya', 'Дозвіл на перепланування'], ['vvedennya-v-ekspluataciyu', 'Введення в експлуатацію'], ['tehnichne-obstezhennya', 'Технічне обстеження'], ['perevedennya-sadovogo-budinku-v-zhitlovij', 'Переведення садового будинку в житловий'], ['perevedennya-zhitlovij-nezhitlovij-fond', 'Переведення в житловий чи нежитловий фонд']]],
  ['Земля', [['topografichna-zjomka', 'Топографічна зйомка'], ['vstanovlennya-mezh-zemelnih-dilyanok', 'Встановлення меж ділянки'], ['podil-obyednannya-zemli', 'Поділ чи об’єднання ділянок'], ['proekt-na-zemelnu-dilyanku', 'Проєкт на земельну ділянку'], ['prisvoyennya-kadastrovogo-nomeru', 'Кадастровий номер'], ['vityag-z-dzk', 'Витяг із земельного кадастру'], ['zmina-cilovogo-priznachennya', 'Зміна цільового призначення'], ['privatizaciya-zemli', 'Приватизація землі']]],
  ['Оцінка й право власності', [['ocinka-kvartiri-budinku', 'Оцінка квартири чи будинку'], ['ocinka-neruhomosti', 'Оцінка нерухомості'], ['ocinka-zemli', 'Оцінка землі'], ['reyestraciya-prava-vlasnosti', 'Реєстрація права власності'], ['pravo-vlasnosti-na-kooperativnu-kvartiru', 'Право на кооперативну квартиру'], ['dovidka-pro-vidsutnist-zabudov', 'Довідка про відсутність забудов'], ['dogovir-kupivli-prodazhu', 'Договір купівлі-продажу'], ['dogovir-daruvannya', 'Договір дарування'], ['spadkovij-dogovir', 'Спадковий договір'], ['poslugi-notariusa', 'Послуги нотаріуса']]],
];
const OLD = { 'eskiz-namiriv-zabudovi': 'shema-namiriv-zabudovi', 'proektna-dokumentaciya': 'vigotovlennya-proektu', 'tehnichna-dokumentaciya': 'tehnichnij-pasport', 'tehnichnij-pasport-na-budinok': 'tehnichnij-pasport', 'tehnichnij-pasport-na-sadovij-dachnij-budinok': 'tehnichnij-pasport', 'tehnichnij-pasport-na-nezhitlove': 'vartist-poslug' };

const KINDS = [['flat', 'Квартира'], ['house', 'Дім'], ['trade', 'Бізнес']];
const PRICES = { flat: [['flat', 'Квартира в Києві', 'техпаспорт, до 200 м²', '', 'Київ'], ['flat', 'Квартира в іншому місті', 'техпаспорт, до 200 м²', '', '—']], house: [['scheme', 'Схема намірів забудови', 'близько 1 дня після отримання даних'], ['project', 'Проєкт будинку', 'в обсязі для подання повідомлення'], ['house', 'Технічний паспорт', 'до 200 м², термін назвемо в розмові']], trade: [['trade', 'Проєкт', '3–5 днів, без авансу'], ['tradepass', 'Технічний паспорт', 'до 200 м², термін назвемо в розмові'], ['tradepass', 'Інвентаризація', 'від 2 000 до 4 000 м², до 7 днів', '3000']] };
const TOWNS = ['Київ', 'Вінниця', 'Дніпро', 'Житомир', 'Запоріжжя', 'Івано-Франківськ', 'Кропивницький', 'Луцьк', 'Львів', 'Миколаїв', 'Одеса', 'Полтава', 'Рівне', 'Суми', 'Тернопіль', 'Ужгород', 'Харків', 'Херсон', 'Хмельницький', 'Черкаси', 'Чернівці', 'Чернігів', 'Біла Церква', 'Бровари', 'Бориспіль', 'Ірпінь', 'Буча', 'Вишневе', 'Обухів', 'Кривий Ріг'];
const digits = (t) => { let d = String(t).replace(/\D/g, ''); if (d.startsWith('380')) d = d.slice(2); else if (d.startsWith('80') && d.length === 11) d = d.slice(1); return d.length === 9 && !d.startsWith('0') ? `0${d}` : d; };
const phoneOk = (t) => /^0\d{9}$/.test(digits(t)); const phoneView = (t) => { const d = digits(t); return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}`; };
return { KINDS, PRICES, TOWNS, WHY, digits, phoneOk, phoneView, PHONE, money, inKyiv, SERVICES, SPAN, price, STEPS, PREP, SHEET, HOW, ASK, advise, OTHER, OLD };
})();
