/* Кулинарная книга - логика приложения (вынесена из index.html).
   Данные: recipes.js (COOKBOOK) и config.js (CONFIG). */
/* ============================================================
   Кулинарная книга · приложение (app.js)
   Данные приходят из двух файлов: recipes.js - книга рецептов
   (объект COOKBOOK, его можно править на GitHub), config.js -
   служебные словари (объект CONFIG). Здесь они собираются в
   общий объект DATA. Состояние хранится в localStorage браузера:
   рецепты можно добавлять и править прямо в приложении, а затем
   выгрузить файлом кнопкой "Скачать recipes.js".
   ============================================================ */
'use strict';

/* сборка общего словаря: рецепты + служебные данные */
const DATA = Object.assign({}, CONFIG, COOKBOOK);

/* ---------- утилиты ---------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const NBSP = '\u00a0';
const DOT = NBSP + '·' + NBSP;
const cleanDash = s => String(s == null ? '' : s).replace(/[\u2014\u2013]/g, '-');
const numOf = s => { const v = parseFloat(String(s == null ? '' : s).replace(',', '.')); return isNaN(v) ? 0 : v; };

/* защита от двойного срабатывания тапа (iOS и эмуляции) */
let lastTap = {key:'', t:0};
function tapGuard(key){
  const now = Date.now();
  if(lastTap.key === key && now - lastTap.t < 350) return false;
  lastTap = {key, t: now};
  return true;
}

/* ---------- иконки (инлайн SVG) ---------- */
function I(name, size){
  size = size || 16;
  const P = {
    filter: '<path d="M1 4h3m4 0h7M1 12h7m4 0h3"/><circle cx="6" cy="4" r="2"/><circle cx="10" cy="12" r="2"/>',
    rows: '<path d="M2 3h1m3 0h8M2 8h1m3 0h8M2 13h1m3 0h8"/>',
    grid: '<rect x="1.5" y="1.5" width="5" height="5" rx="1"/><rect x="9.5" y="1.5" width="5" height="5" rx="1"/><rect x="1.5" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
    clock: '<circle cx="8" cy="8" r="6.2"/><path d="M8 4.8V8l2.2 1.4"/>',
    users: '<circle cx="5.5" cy="6" r="2.2"/><path d="M2 13c.4-2.2 1.8-3.3 3.5-3.3S8.9 10.8 9.3 13"/><circle cx="11" cy="6.4" r="1.8"/><path d="M10 9.9c1.9 0 3.2 1 3.7 2.8"/>',
    flame: '<path d="M8 2c2.5 2.7 4 4.8 4 7a4 4 0 1 1-8 0c0-.9.3-1.9 1-2.8.2 1 .7 1.7 1.5 2C6.3 6.4 7 4.3 8 2z"/>',
    cart: '<path d="M2.2 3h1.7l1.3 7.4h7.2L14 5.2H4.6"/><circle cx="6" cy="13" r="1.2"/><circle cx="11.6" cy="13" r="1.2"/>',
    heart: '<path d="M8 13.4C5 11.2 2.6 9.2 2.6 6.7c0-1.7 1.3-3 2.9-3 1 0 1.9.5 2.5 1.3.6-.8 1.5-1.3 2.5-1.3 1.6 0 2.9 1.3 2.9 3 0 2.5-2.4 4.5-5.4 6.7z"/>',
    plus: '<path d="M8 3.2v9.6M3.2 8h9.6"/>',
    minus: '<path d="M3.5 8h9"/>',
    x: '<path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6"/>',
    dice: '<rect x="2.6" y="2.6" width="10.8" height="10.8" rx="2.6"/><circle cx="5.8" cy="5.8" r=".9" fill="currentColor" stroke="none"/><circle cx="10.2" cy="10.2" r=".9" fill="currentColor" stroke="none"/><circle cx="10.2" cy="5.8" r=".9" fill="currentColor" stroke="none"/><circle cx="5.8" cy="10.2" r=".9" fill="currentColor" stroke="none"/>',
    search: '<circle cx="7.2" cy="7.2" r="4.4"/><path d="M10.5 10.5L14 14"/>',
    chev: '<path d="M5.5 6.5L8 9l2.5-2.5"/>',
    box: '<path d="M2.5 5.2L8 2.6l5.5 2.6v5.6L8 13.4l-5.5-2.6z"/><path d="M2.5 5.2L8 7.8l5.5-2.6M8 7.8v5.6"/>',
    check: '<path d="M3.2 8.6l3.2 3.2 6.4-7.4"/>',
    copy: '<rect x="5.6" y="5.6" width="8" height="8" rx="1.8"/><path d="M10.4 3.2H4.4c-.7 0-1.2.5-1.2 1.2v6"/>',
    print: '<path d="M4.5 6V2.8h7V6M4.5 11.5H3V7h10v4.5h-1.5M4.5 9.5h7v3.7h-7z"/>',
    trash: '<path d="M3 4.6h10M6.4 4.6V3h3.2v1.6M4.4 4.6l.7 8.4h5.8l.7-8.4M6.7 7v3.6M9.3 7v3.6"/>',
    calendar: '<rect x="2.6" y="3.4" width="10.8" height="10" rx="2"/><path d="M2.6 6.6h10.8M5.6 2v2.6M10.4 2v2.6"/>',
    list: '<path d="M5.4 4.4h8M5.4 8h8M5.4 11.6h8"/><circle cx="3" cy="4.4" r=".9" fill="currentColor" stroke="none"/><circle cx="3" cy="8" r=".9" fill="currentColor" stroke="none"/><circle cx="3" cy="11.6" r=".9" fill="currentColor" stroke="none"/>',
    book: '<path d="M3 3.6c1.8-.9 3.6-.9 5 .2 1.4-1.1 3.2-1.1 5-.2v9c-1.8-.9-3.6-.9-5 .2-1.4-1.1-3.2-1.1-5-.2z"/><path d="M8 3.8v9"/>',
    info: '<circle cx="8" cy="8" r="6.2"/><path d="M8 7.4v3.4"/><circle cx="8" cy="5.2" r=".8" fill="currentColor" stroke="none"/>',
    chef: '<path d="M5.6 6.2a2.4 2.4 0 0 1 .5-4.7c.8 0 1.5.3 1.9.9.4-.6 1.1-.9 1.9-.9a2.4 2.4 0 0 1 .5 4.7V9H5.6z"/><path d="M5.6 10.8h4.8M6 12.6h4"/>',
    mushroom: '<path d="M2.6 7.4C2.6 4.4 5 2.4 8 2.4s5.4 2 5.4 5c0 .8-.6 1.3-1.4 1.3H4c-.8 0-1.4-.5-1.4-1.3z"/><path d="M6 8.7v3.1c0 1 .8 1.8 2 1.8s2-.8 2-1.8V8.7"/>',
    banana: '<path d="M3 3.4c.3 4.4 3.4 7.8 8.6 8.4 1.2.1 2-.4 2.2-1.2-3.6.5-8-1.4-9-6.4-.8-.3-1.6-.5-1.8-.8z"/>',
    carrot: '<path d="M10.4 2.4l3.2 3.2-7.4 8c-.7.7-1.9.7-2.6 0l-1.2-1.2c-.7-.7-.7-1.9 0-2.6z"/><path d="M9 5.4l1.6 1.6M6.6 7.8l1.6 1.6"/>',
    milk: '<path d="M6 2.4h4v2l1.4 2v7.2c0 .6-.5 1-1 1H5.6c-.6 0-1-.4-1-1V6.4L6 4.4z"/><path d="M4.6 8.6h6.8"/>',
    chart: '<path d="M2.8 13.2h10.4M5 13V8.4M8 13V4.6M11 13V6.6"/>',
    settings: '<circle cx="8" cy="8" r="2.2"/><path d="M8 2.4v1.8M8 11.8v1.8M2.4 8h1.8M11.8 8h1.8M4.1 4.1l1.3 1.3M10.6 10.6l1.3 1.3M11.9 4.1l-1.3 1.3M5.4 10.6l-1.3 1.3"/>',
    pencil: '<path d="M9.9 3.2l2.9 2.9L6.2 12.7l-3.7.8.8-3.7z"/><path d="M8.6 4.5l2.9 2.9"/>',
    moon: '<path d="M12.8 9.9A5.3 5.3 0 0 1 6.1 3.2a5.3 5.3 0 1 0 6.7 6.7z"/>',
    sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M12.5 3.5l-1.1 1.1M4.6 11.4l-1.1 1.1"/>',
    code: '<path d="M5.6 5.4L3.2 8l2.4 2.6M10.4 5.4L12.8 8l-2.4 2.6"/>',
    download: '<path d="M8 2.6v7.2M4.9 7.1L8 10.2l3.1-3.1M3.2 12.7h9.6"/>'
  };
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(P[name]||P.info)+'</svg>';
}

/* ---------- константы данных ---------- */
const SEED = DATA;
const APP_VERSION = '5.13';
const PLAIN_POTATO_PHOTO = {"file": "images/recipes/osn-39-base.webp", "rev": "7d7712b5", "signature": "3b044b7a"};
const RECIPE_PHOTOS = Object.freeze({
  "Д-18": {"file": "images/recipes/des-18.webp", "rev": "b2a9a2e1", "signature": "6fd9fd4e"},
  "Д-19": {"file": "images/recipes/des-19.webp", "rev": "eaadff86", "signature": "babcf24e"},
  "Д-20": {"file": "images/recipes/des-20.webp", "rev": "95accf60", "signature": "56eb650a"},
  "Д-21": {"file": "images/recipes/des-21.webp", "rev": "2c40e19b", "signature": "b2bc77cb"},
  "Д-22": {"file": "images/recipes/des-22.webp", "rev": "beed1bf2", "signature": "87d20dca"},
  "Д-23": {"file": "images/recipes/des-23.webp", "rev": "995c80ff", "signature": "e128f801"},
  "Д-24": {"file": "images/recipes/des-24.webp", "rev": "ee5d017e", "signature": "e2a52eaa"},
  "Д-25": {"file": "images/recipes/des-25.webp", "rev": "886d1782", "signature": "66ac403f"},
  "С-09": {"file": "images/recipes/sauce-09.webp", "rev": "5cc1197e", "signature": "08e4764f"},
  "С-10": {"file": "images/recipes/sauce-10.webp", "rev": "8835cb1b", "signature": "4ab30117"},

  "З-38": {
    "file": "images/recipes/zav-38.webp",
    "rev": "d98ea4e5",
    "signature": "8eaa4abc"
  },
  "З-39": {
    "file": "images/recipes/zav-39.webp",
    "rev": "b0785806",
    "signature": "83263e27"
  },
  "З-40": {
    "file": "images/recipes/zav-40.webp",
    "rev": "86e25840",
    "signature": "b4b3bf2d"
  },
  "З-41": {
    "file": "images/recipes/zav-41.webp",
    "rev": "a85b1e53",
    "signature": "dcfac8c8"
  },
  "З-42": {
    "file": "images/recipes/zav-42.webp",
    "rev": "5febf3c8",
    "signature": "b2682cee"
  },
  "З-43": {
    "file": "images/recipes/zav-43.webp",
    "rev": "ed2ba9fb",
    "signature": "893a3644"
  },
  "З-44": {
    "file": "images/recipes/zav-44.webp",
    "rev": "da437fa5",
    "signature": "b08f6283"
  },
  "З-45": {
    "file": "images/recipes/zav-45.webp",
    "rev": "af4f086e",
    "signature": "e4686df7"
  },
  "З-46": {
    "file": "images/recipes/zav-46.webp",
    "rev": "27c74756",
    "signature": "a72b88d1"
  },
  "З-47": {
    "file": "images/recipes/zav-47.webp",
    "rev": "72e8028d",
    "signature": "ac509c44"
  },
  "З-48": {
    "file": "images/recipes/zav-48.webp",
    "rev": "d1806132",
    "signature": "67e7845c"
  },
  "З-49": {
    "file": "images/recipes/zav-49.webp",
    "rev": "8a393a56",
    "signature": "c35d8561"
  },
  "З-50": {
    "file": "images/recipes/zav-50.webp",
    "rev": "1956e5d4",
    "signature": "5b5b1657"
  },
  "З-51": {
    "file": "images/recipes/zav-51.webp",
    "rev": "5e8d5675",
    "signature": "bad904cb"
  },
  "З-01": {
    "file": "images/recipes/zav-01.webp",
    "rev": "4736fbed",
    "signature": "ad47ace7"
  },
  "З-02": {
    "file": "images/recipes/zav-02.webp",
    "rev": "1146e3fd",
    "signature": "b8027ea0"
  },
  "З-03": {
    "file": "images/recipes/zav-03.webp",
    "rev": "8fe0fab6",
    "signature": "3a38ae79"
  },
  "З-04": {
    "file": "images/recipes/zav-04.webp",
    "rev": "d6715629",
    "signature": "bb9cd113"
  },
  "З-05": {
    "file": "images/recipes/zav-05.webp",
    "rev": "2b0f8290",
    "signature": "3598d22b"
  },
  "З-06": {
    "file": "images/recipes/zav-06.webp",
    "rev": "3969de9f",
    "signature": "01438617"
  },
  "О-01": {
    "file": "images/recipes/osn-01.webp",
    "rev": "877c2ada",
    "signature": "b7bd0ff9"
  },
  "О-02": {
    "file": "images/recipes/osn-02.webp",
    "rev": "064296c5",
    "signature": "8b02e4c1",
    "previousSignature": "9c140fe7"
  },
  "О-03": {
    "file": "images/recipes/osn-03.webp",
    "rev": "856c7891",
    "signature": "96b2a437"
  },
  "П-01": {
    "file": "images/recipes/paket-01.webp",
    "rev": "5a15b246",
    "signature": "d68fb25d"
  },
  "П-02": {
    "file": "images/recipes/paket-02.webp",
    "rev": "6e3a23f4",
    "signature": "817c4d36"
  },
  "П-03": {
    "file": "images/recipes/paket-03.webp",
    "rev": "952a6535",
    "signature": "6ca7e56f"
  },
  "П-04": {
    "file": "images/recipes/paket-04.webp",
    "rev": "8d490be9",
    "signature": "d8f04eb6"
  },
  "П-05": {
    "file": "images/recipes/paket-05.webp",
    "rev": "e0e22313",
    "signature": "459f66b8"
  },
  "Г-01": {
    "file": "images/recipes/garn-01.webp",
    "rev": "9cfbfacf",
    "signature": "bab41b5e"
  },
  "З-07": {
    "file": "images/recipes/zav-07.webp",
    "rev": "b632b4dd",
    "signature": "fa6917c2"
  },
  "О-04": {
    "file": "images/recipes/osn-04.webp",
    "rev": "36095113",
    "signature": "2ffc05df"
  },
  "О-08": {
    "file": "images/recipes/osn-08.webp",
    "rev": "dd9949a6",
    "signature": "303cea35"
  },
  "Д-01": {
    "file": "images/recipes/des-01.webp",
    "rev": "8739226e",
    "signature": "0430063f"
  },
  "З-08": {
    "file": "images/recipes/zav-08.webp",
    "rev": "1a15fd74",
    "signature": "31e4d4e3"
  },
  "О-05": {
    "file": "images/recipes/osn-05.webp",
    "rev": "8fe145e8",
    "signature": "96c8fda9"
  },
  "О-06": {
    "file": "images/recipes/osn-06.webp",
    "rev": "7433bc35",
    "signature": "ad1defd2"
  },
  "О-07": {
    "file": "images/recipes/osn-07.webp",
    "rev": "255ff151",
    "signature": "14c68713"
  },
  "Г-02": {
    "file": "images/recipes/garn-02.webp",
    "rev": "6047128f",
    "signature": "fbf3e180"
  },
  "Г-03": {
    "file": "images/recipes/garn-03.webp",
    "rev": "1c3f53dc",
    "signature": "255742e8"
  },
  "Г-04": {
    "file": "images/recipes/garn-04.webp",
    "rev": "0c54ce75",
    "signature": "b5240959"
  },
  "М-01": {
    "file": "images/recipes/myaso-01.webp",
    "rev": "b373cf73",
    "signature": "97dc804d"
  },
  "М-02": {
    "file": "images/recipes/myaso-02.webp",
    "rev": "c6b853ce",
    "signature": "41cbfe2a"
  },
  "М-03": {
    "file": "images/recipes/myaso-03.webp",
    "rev": "5df3b56a",
    "signature": "ac653e52"
  },
  "М-04": {
    "file": "images/recipes/myaso-04.webp",
    "rev": "33d8bd25",
    "signature": "88de8684"
  },
  "Д-02": {
    "file": "images/recipes/des-02.webp",
    "rev": "7dbdfeb3",
    "signature": "9a58fe19"
  },
  "Д-03": {
    "file": "images/recipes/des-03.webp",
    "rev": "3c84b8f7",
    "signature": "ceb8ec94"
  },
  "Д-04": {
    "file": "images/recipes/des-04.webp",
    "rev": "423ea215",
    "signature": "a8d1d5b6"
  },
  "Д-05": {
    "file": "images/recipes/des-05.webp",
    "rev": "5cbab9fc",
    "signature": "94406ba5"
  },
  "З-09": {
    "file": "images/recipes/zav-09.webp",
    "rev": "1d8c1e2e",
    "signature": "f67af7ca"
  },
  "З-10": {
    "file": "images/recipes/zav-10.webp",
    "rev": "c4ce287e",
    "signature": "2e260880"
  },
  "З-11": {
    "file": "images/recipes/zav-11.webp",
    "rev": "87e4a404",
    "signature": "c646f5b5"
  },
  "З-12": {
    "file": "images/recipes/zav-12.webp",
    "rev": "a236e76f",
    "signature": "461df743"
  },
  "Г-05": {
    "file": "images/recipes/garn-05.webp",
    "rev": "a17a0de5",
    "signature": "59789531"
  },
  "Г-06": {
    "file": "images/recipes/garn-06.webp",
    "rev": "d546432b",
    "signature": "2f6362c2"
  },
  "П-06": {
    "file": "images/recipes/paket-06.webp",
    "rev": "429e6648",
    "signature": "39b0c572"
  },
  "Д-06": {
    "file": "images/recipes/des-06.webp",
    "rev": "39130862",
    "signature": "227ddb48"
  },
  "Д-07": {
    "file": "images/recipes/des-07.webp",
    "rev": "524d6579",
    "signature": "9b4595a7"
  },
  "Д-08": {
    "file": "images/recipes/des-08.webp",
    "rev": "d7f4c146",
    "signature": "b58ad5e9"
  },
  "О-09": {
    "file": "images/recipes/osn-09.webp",
    "rev": "f2167f66",
    "signature": "7e71e89c"
  },
  "О-10": {
    "file": "images/recipes/osn-10.webp",
    "rev": "61e49980",
    "signature": "af23badd"
  },
  "О-11": {
    "file": "images/recipes/osn-11.webp",
    "rev": "e78440c2",
    "signature": "4dc88069"
  },
  "О-12": {
    "file": "images/recipes/osn-12.webp",
    "rev": "6d301497",
    "signature": "05dcc020"
  },
  "О-13": {
    "file": "images/recipes/osn-13.webp",
    "rev": "c32af4ee",
    "signature": "c5a5a7eb"
  },
  "О-14": {
    "file": "images/recipes/osn-14.webp",
    "rev": "38f741ef",
    "signature": "50e9e523"
  },
  "О-15": {
    "file": "images/recipes/osn-15.webp",
    "rev": "2776d988",
    "signature": "3744e7aa"
  },
  "Г-07": {
    "file": "images/recipes/garn-07.webp",
    "rev": "44d7e66f",
    "signature": "f5ad0848"
  },
  "Г-08": {
    "file": "images/recipes/garn-08.webp",
    "rev": "b724a424",
    "signature": "aab3e26e"
  },
  "Г-09": {
    "file": "images/recipes/garn-09.webp",
    "rev": "220e0d62",
    "signature": "254a9912"
  },
  "Г-10": {
    "file": "images/recipes/garn-10.webp",
    "rev": "8c5e01f4",
    "signature": "09983fbb"
  },
  "Г-11": {
    "file": "images/recipes/garn-11.webp",
    "rev": "63e8aae2",
    "signature": "a081dc68"
  },
  "М-05": {
    "file": "images/recipes/myaso-05.webp",
    "rev": "ae32b339",
    "signature": "0eee88bd"
  },
  "З-13": {
    "file": "images/recipes/zav-13.webp",
    "rev": "0350ca65",
    "signature": "28e88a4b"
  },
  "Д-09": {
    "file": "images/recipes/des-09.webp",
    "rev": "0acb73f9",
    "signature": "cc711cef"
  },
  "Д-10": {
    "file": "images/recipes/des-10.webp",
    "rev": "78be87d1",
    "signature": "2c4bc140"
  },
  "Д-11": {
    "file": "images/recipes/des-11.webp",
    "rev": "52480273",
    "signature": "27e847e4"
  },
  "П-07": {
    "file": "images/recipes/paket-07.webp",
    "rev": "3491d045",
    "signature": "64386805"
  },
  "П-08": {
    "file": "images/recipes/paket-08.webp",
    "rev": "b4f52090",
    "signature": "ad598a31",
    "previousSignature": "f953d476"
  },
  "З-14": {
    "file": "images/recipes/zav-14.webp",
    "rev": "b64aaa72",
    "signature": "6f67e22a"
  },
  "З-15": {
    "file": "images/recipes/zav-15.webp",
    "rev": "ee8f95e9",
    "signature": "063c39e2"
  },
  "О-16": {
    "file": "images/recipes/osn-16.webp",
    "rev": "e4a12812",
    "signature": "58369a98"
  },
  "О-17": {
    "file": "images/recipes/osn-17.webp",
    "rev": "136217d4",
    "signature": "f77d8ff5"
  },
  "О-18": {
    "file": "images/recipes/osn-18.webp",
    "rev": "938577fd",
    "signature": "25c0bd67"
  },
  "П-09": {
    "file": "images/recipes/paket-09.webp",
    "rev": "f516923a",
    "signature": "ca562151"
  },
  "П-10": {
    "file": "images/recipes/paket-10.webp",
    "rev": "86f516e8",
    "signature": "e4c4f433"
  },
  "Г-12": {
    "file": "images/recipes/garn-12.webp",
    "rev": "e66b244c",
    "signature": "739a7527"
  },
  "М-06": {
    "file": "images/recipes/myaso-06.webp",
    "rev": "fe1340c4",
    "signature": "43e28f60"
  },
  "Д-12": {
    "file": "images/recipes/des-12.webp",
    "rev": "593f55bd",
    "signature": "6360f87a"
  },
  "Д-13": {
    "file": "images/recipes/des-13.webp",
    "rev": "13021df5",
    "signature": "3556b39c"
  },
  "Д-14": {
    "file": "images/recipes/des-14.webp",
    "rev": "0f489d1b",
    "signature": "ffde97d2"
  },
  "Д-15": {
    "file": "images/recipes/des-15.webp",
    "rev": "2663251c",
    "signature": "4cc83029"
  },
  "З-16": {
    "file": "images/recipes/zav-16.webp",
    "rev": "72aebb1a",
    "signature": "eb463d47"
  },
  "О-19": {
    "file": "images/recipes/osn-19.webp",
    "rev": "41f6149c",
    "signature": "664bc7e7"
  },
  "П-11": {
    "file": "images/recipes/paket-11.webp",
    "rev": "2b8e1078",
    "signature": "6c251558"
  },
  "Г-13": {
    "file": "images/recipes/garn-13.webp",
    "rev": "ec9b9b1b",
    "signature": "70735826"
  },
  "З-17": {
    "file": "images/recipes/zav-17.webp",
    "rev": "992daa43",
    "signature": "58122b2c"
  },
  "З-18": {
    "file": "images/recipes/zav-18.webp",
    "rev": "4cf7391a",
    "signature": "5b3646b9"
  },
  "Д-16": {
    "file": "images/recipes/des-16.webp",
    "rev": "2a7df88f",
    "signature": "e10e19e2"
  },
  "Д-17": {
    "file": "images/recipes/des-17.webp",
    "rev": "8f8a2666",
    "signature": "a5003b2a"
  },
  "З-19": {
    "file": "images/recipes/zav-19.webp",
    "rev": "89a61c6f",
    "signature": "40493b62"
  },
  "З-20": {
    "file": "images/recipes/zav-20.webp",
    "rev": "1a5443a1",
    "signature": "e7845e61"
  },
  "З-21": {
    "file": "images/recipes/zav-21.webp",
    "rev": "94f424ac",
    "signature": "1347360c"
  },
  "З-22": {
    "file": "images/recipes/zav-22.webp",
    "rev": "5b5e7911",
    "signature": "952464af"
  },
  "З-23": {
    "file": "images/recipes/zav-23.webp",
    "rev": "62015bac",
    "signature": "26f513c0"
  },
  "З-24": {
    "file": "images/recipes/zav-24.webp",
    "rev": "d2dd406d",
    "signature": "a7c7f7f3"
  },
  "З-25": {
    "file": "images/recipes/zav-25.webp",
    "rev": "daf8cf9f",
    "signature": "d72d4fb1"
  },
  "З-26": {
    "file": "images/recipes/zav-26.webp",
    "rev": "68bf971a",
    "signature": "ab7dbc98"
  },
  "З-27": {
    "file": "images/recipes/zav-27.webp",
    "rev": "e5ea2ca3",
    "signature": "ca2ed30a"
  },
  "З-28": {
    "file": "images/recipes/zav-28.webp",
    "rev": "4698e27b",
    "signature": "af4bf3b5"
  },
  "З-29": {
    "file": "images/recipes/zav-29.webp",
    "rev": "0f2422f9",
    "signature": "e3de37d2"
  },
  "З-30": {
    "file": "images/recipes/zav-30.webp",
    "rev": "d3d52b5d",
    "signature": "7c285859"
  },
  "З-31": {
    "file": "images/recipes/zav-31.webp",
    "rev": "71093b00",
    "signature": "1b1fc428"
  },
  "З-32": {
    "file": "images/recipes/zav-32.webp",
    "rev": "b78bbcc1",
    "signature": "c1460534"
  },
  "З-33": {
    "file": "images/recipes/zav-33.webp",
    "rev": "794847f2",
    "signature": "56fc7f64"
  },
  "З-34": {
    "file": "images/recipes/zav-34.webp",
    "rev": "83cb2b3a",
    "signature": "8b26023f"
  },
  "О-20": {
    "file": "images/recipes/osn-20.webp",
    "rev": "73b6285c",
    "signature": "3557fd49"
  },
  "О-21": {
    "file": "images/recipes/osn-21.webp",
    "rev": "b9eb6fd9",
    "signature": "0b9c502f"
  },
  "О-22": {
    "file": "images/recipes/osn-22.webp",
    "rev": "70cdb950",
    "signature": "4060e28a"
  },
  "Г-14": {
    "file": "images/recipes/garn-14.webp",
    "rev": "4c82c3f1",
    "signature": "05afd320"
  },
  "Г-15": {
    "file": "images/recipes/garn-15.webp",
    "rev": "4406f551",
    "signature": "8daa317c"
  },
  "З-35": {
    "file": "images/recipes/zav-35.webp",
    "rev": "1cd9e604",
    "signature": "95c43a67"
  },
  "З-36": {
    "file": "images/recipes/zav-36.webp",
    "rev": "f15a4b40",
    "signature": "1712e887"
  },
  "З-37": {
    "file": "images/recipes/zav-37.webp",
    "rev": "5b83cb8f",
    "signature": "5ece833b"
  },
  "Г-16": {
    "file": "images/recipes/garn-16.webp",
    "rev": "253ada74",
    "signature": "e6a2816d"
  },
  "О-23": {
    "file": "images/recipes/osn-23.webp",
    "rev": "cc59e24c",
    "signature": "7229ac3b"
  },
  "О-24": {
    "file": "images/recipes/osn-24.webp",
    "rev": "6d8f8599",
    "signature": "597a25b4"
  },
  "О-25": {
    "file": "images/recipes/osn-25.webp",
    "rev": "a9c8204a",
    "signature": "009ce2ff",
    "previousSignature": "a114460b"
  },
  "О-26": {
    "file": "images/recipes/osn-26.webp",
    "rev": "3e319bd4",
    "signature": "a2a24826"
  },
  "О-27": {
    "file": "images/recipes/osn-27.webp",
    "rev": "c9ad825d",
    "signature": "1407fdd1"
  },
  "О-28": {
    "file": "images/recipes/osn-28.webp",
    "rev": "d4b8158e",
    "signature": "7ab279bf"
  },
  "О-29": {
    "file": "images/recipes/osn-29.webp",
    "rev": "162b55e9",
    "signature": "9cada666",
    "previousSignature": "8747c4c0"
  },
  "О-30": {
    "file": "images/recipes/osn-30.webp",
    "rev": "7749b97d",
    "signature": "f3aaa036",
    "previousSignature": "8381b3a8"
  },
  "О-31": {
    "file": "images/recipes/osn-31.webp",
    "rev": "45dca201",
    "signature": "9df52823"
  },
  "О-32": {
    "file": "images/recipes/osn-32.webp",
    "rev": "a65f4fab",
    "signature": "cad4b69c",
    "previousSignature": "668c4a52"
  },
  "О-33": {
    "file": "images/recipes/osn-33.webp",
    "rev": "3e339b14",
    "signature": "2b3ec6db"
  },
  "О-34": {
    "file": "images/recipes/osn-34.webp",
    "rev": "6bdc19a9",
    "signature": "a32a5c1b"
  },
  "О-35": {
    "file": "images/recipes/osn-35.webp",
    "rev": "19b1c62e",
    "signature": "5a7d82d6",
    "previousSignature": "9cb3fdbe"
  },
  "О-36": {
    "file": "images/recipes/osn-36.webp",
    "rev": "44040a5a",
    "signature": "3db50cba"
  },
  "О-37": {
    "file": "images/recipes/osn-37.webp",
    "rev": "9287ee41",
    "signature": "714bef33"
  },
  "О-38": {
    "file": "images/recipes/osn-38.webp",
    "rev": "7ab65751",
    "signature": "8a29bda9"
  },
  "О-39": {
    "file": "images/recipes/osn-39.webp",
    "rev": "a038e89e",
    "signature": "e9947170",
    "previousSignature": "2085de98"
  },
  "О-40": {
    "file": "images/recipes/osn-40.webp",
    "rev": "19de85e9",
    "signature": "0d1290de",
    "previousSignature": "b2f335b2"
  },
  "О-41": {
    "file": "images/recipes/osn-41.webp",
    "rev": "49526799",
    "signature": "1d806f13"
  },
  "О-42": {
    "file": "images/recipes/osn-42.webp",
    "rev": "9b8a5e6b",
    "signature": "a5cbd75e"
  },
  "О-43": {
    "file": "images/recipes/osn-43.webp",
    "rev": "c97af59a",
    "signature": "c901fff0"
  },
  "О-44": {
    "file": "images/recipes/osn-44.webp",
    "rev": "c8262c8e",
    "signature": "24caf1de",
    "previousSignature": "90e72f30"
  },
  "О-45": {
    "file": "images/recipes/osn-45.webp",
    "rev": "31172600",
    "signature": "cce164d0"
  },
  "О-46": {
    "file": "images/recipes/osn-46.webp",
    "rev": "a4a72050",
    "signature": "de3bef5a",
    "previousSignature": "f0cd06f3"
  },
  "О-47": {
    "file": "images/recipes/osn-47.webp",
    "rev": "a01b563f",
    "signature": "8813c7ce"
  },
  "О-48": {
    "file": "images/recipes/osn-48.webp",
    "rev": "23d0f383",
    "signature": "53b412cb"
  },
  "С-01": {
    "file": "images/recipes/sauce-01.webp",
    "rev": "37d63d5d",
    "signature": "8a4e0447"
  },
  "С-02": {
    "file": "images/recipes/sauce-02.webp",
    "rev": "55ddd6fe",
    "signature": "3e6b0720"
  },
  "С-03": {
    "file": "images/recipes/sauce-03.webp",
    "rev": "3133f986",
    "signature": "49ea686a"
  },
  "С-04": {
    "file": "images/recipes/sauce-04.webp",
    "rev": "4b7cc853",
    "signature": "163a65d5"
  },
  "С-05": {
    "file": "images/recipes/sauce-05.webp",
    "rev": "40a1d414",
    "signature": "bdf9c720"
  },
  "С-06": {
    "file": "images/recipes/sauce-06.webp",
    "rev": "944ccd3d",
    "signature": "b313dc9d"
  },
  "С-07": {
    "file": "images/recipes/sauce-07.webp",
    "rev": "69f17422",
    "signature": "64b7cf4f"
  },
  "С-08": {
    "file": "images/recipes/sauce-08.webp",
    "rev": "e23b0958",
    "signature": "3365f229"
  }
});

/* ---------- 5.3: reviewed quantity references and a shared formatter ---------- */
const RECIPE_QUANTITY_RULES = Object.freeze({
  "З-01": {"i":"28cf4762","e":"28cf4762","steps":[{"h":"ce97deeb","q":[[0,"80",["Овсяные хлопья, сухой вес",0,1]],[1,"5",["Креатин моногидрат",0,1]]]},{"h":"3554b3fe","q":[[0,"180",["Греческий йогурт (или мягкий творог 9%)",0,1]],[1,"35",["Арахисовая паста 100% без сахара",0,1]],[2,"50"],[3,"300",["Молоко ультрапастеризованное 2.5%",0,1]]]},{"h":"f36b0a5c","q":[]}],"notes":{"h":"0a04eec4","q":[]},"intro":{"h":"6891c4a4","q":[]}},
  "З-02": {"i":"ca0da2f6","e":"ca0da2f6","steps":[{"h":"73397710","q":[[0,"60",["Овсяные хлопья, сухой вес",0,1]]]},{"h":"a6b2c2e9","q":[[0,"60",["Гейнер",0,1]],[1,"5",["Креатин моногидрат",0,1]],[2,"5",["Креатин моногидрат",0,1]],[3,"30",["Арахисовая паста 100% без сахара",0,1]],[4,"120",["Банан, очищенный вес",0,1]],[5,"350",["Молоко ультрапастеризованное 2.5%",0,1]]]},{"h":"8fcdce03","q":[]}],"notes":{"h":"96ff149b","q":[]},"intro":{"h":"fc416562","q":[]}},
  "З-03": {"i":"b91f2ab1","e":"b91f2ab1","steps":[{"h":"bc66d3c9","q":[[0,"3",["Яйца куриные С1",0,1]]]},{"h":"fb92d73a","q":[[1,"70",["Греческий йогурт",0,1]]]},{"h":"c518ddc9","q":[[1,"10"]]},{"h":"c13cd8b3","q":[]},{"h":"bbd45b52","q":[]}],"notes":{"h":"fde779f9","q":[]},"intro":{"h":"09bf2454","q":[]}},
  "З-04": {"i":"69e133c8","e":"69e133c8","steps":[{"h":"f38c08f2","q":[[0,"100"]]},{"h":"72436def","q":[[0,"10",["Оливковое масло для жарки",0,1]]]},{"h":"0d96c49a","q":[]},{"h":"260c5548","q":[[0,"25",["Легкий соевый соус",0,1]],[1,"8"],[2,"60"]]},{"h":"2e0a71ee","q":[[0,"3",["Яйца куриные С1",0,1]]]}],"notes":{"h":"2c3de26d","q":[]},"intro":{"h":"736126fd","q":[]}},
  "З-05": {"i":"dcedcc03","e":"dcedcc03","steps":[{"h":"ebbb4b79","q":[[0,"80",["Овсяные хлопья, сухой вес",0,1]],[1,"5",["Креатин моногидрат",0,1]],[2,"150"],[3,"150"],[4,"50",["Творог 9%",0,1]]]},{"h":"9b9eefdb","q":[[0,"30",["Арахисовая паста 100% без сахара",0,1]]]},{"h":"5c191eb7","q":[]},{"h":"ad945c7a","q":[]}],"notes":{"h":"533c0e7a","q":[[0,"30-50"]]},"intro":{"h":"babb8741","q":[]}},
  "З-06": {"i":"99c3ed3f","e":"99c3ed3f","steps":[{"h":"35f0c4a4","q":[]},{"h":"84da6874","q":[]},{"h":"34d4a2c6","q":[[0,"30"]]},{"h":"f7b41e03","q":[]}],"notes":{"h":"209a272e","q":[[0,"150"]]},"intro":{"h":"d409f695","q":[]}},
  "О-01": {"i":"56fcbc09","e":"56fcbc09","steps":[{"h":"bc1837e0","q":[]},{"h":"140b5ecd","q":[[1,"200",["Паста фузилли из твердых сортов, сухой вес",0,1]]]},{"h":"8d9aacd7","q":[[1,"15"]]},{"h":"0c604310","q":[]},{"h":"5bb957f3","q":[[0,"150"],[1,"50"],[2,"60",["Сыр пармезан",0,1]]]}],"notes":{"h":"80baac6a","q":[[2,"1176"],[3,"93.6"],[4,"42.9"],[5,"97.8"]]},"intro":{"h":"3b7d7eb7","q":[]}},
  "О-02": {"i":"20289fbd","e":"20289fbd","steps":[{"h":"4a0dd8f1","q":[[1,"220",["Макароны из твердых сортов, сухой вес",0,1]],[3,"111,11"]]},{"h":"37281a9e","q":[[1,"17",["Оливковое масло для жарки",0,1]],[2,"500",["Фарш из птицы (курица или индейка)",0,1]]]},{"h":"981fe35e","q":[[0,"44",["Томатная паста",0,1]],[1,"17",["Горчица",0,1]],[2,"111,11"]]},{"h":"219e3154","q":[[0,"65"]]},{"h":"778240d5","q":[[0,"11",["Оливковое масло для салатов",0,1]]]}],"notes":{"h":"54803500","q":[]},"intro":{"h":"19603d53","q":[]}},
  "О-03": {"i":"218f1f09","e":"218f1f09","steps":[{"h":"7a95663e","q":[]},{"h":"957ce4d6","q":[[1,"15",["Сливочное масло 82.5%",0,1]],[3,"600"]]},{"h":"e2259d84","q":[]},{"h":"75d5e372","q":[[0,"200"],[2,"80"]]},{"h":"77e22365","q":[]}],"notes":{"h":"d48f3e94","q":[]},"intro":{"h":"84f42af4","q":[]}},
  "П-01": {"i":"e97a57c4","e":"e97a57c4","steps":[{"h":"cf6cbb36","q":[[1,"150",["Брокколи замороженная",0,1]],[2,"100",["Замороженный резаный перец",0,1]]]},{"h":"6b20347c","q":[[0,"650",["Филе грудки индейки или курицы, сырое",0,1]],[2,"20"],[3,"3"]]},{"h":"91f43e81","q":[[0,"240"],[1,"300",["Крутой кипяток",0,1]],[2,"20"],[3,"3"],[4,"3"]]},{"h":"b43d46c3","q":[[0,"150"],[2,"20",["Сливочное масло 82.5%",0,1]]]},{"h":"3296d071","q":[[0,"90"]]}],"notes":{"h":"3fcbc877","q":[[0,"3"],[1,"2436"],[2,"207.0"],[3,"87.3"],[4,"205.5"],[5,"300"]]},"intro":{"h":"618b4b52","q":[[2,"300"]]}},
  "П-02": {"i":"8f642fc7","e":"8f642fc7","steps":[{"h":"92564545","q":[[1,"550",["Мытый мелкий молодой картофель",0,1]],[4,"650",["Филе грудки индейки или курицы, сырое",0,1]]]},{"h":"b4025c89","q":[[0,"40",["Легкий соевый соус",0,1]],[1,"20"],[2,"20"],[3,"12",["Свежий корень имбиря",0,1]],[4,"4",["Копченая паприка, гранулированный чеснок",0,1]]]},{"h":"43f5da42","q":[]},{"h":"f091e654","q":[[0,"200",["Замороженная стручковая фасоль",0,1]],[1,"80",["Творожный сливочный сыр",0,1]]]},{"h":"d057224a","q":[[0,"90"]]}],"notes":{"h":"5ebd3b71","q":[[0,"3"],[1,"2124"],[2,"199.5"],[3,"82.8"],[4,"135.6"]]},"intro":{"h":"a71ba235","q":[]}},
  "П-03": {"i":"5c1badf2","e":"5c1badf2","steps":[{"h":"c3c3321d","q":[[3,"160"],[4,"320"]]},{"h":"9231d11e","q":[[0,"550",["Филе грудки курицы или индейки",0,1]],[1,"4"],[2,"25",["Легкий соевый соус",0,1]]]},{"h":"d3e00402","q":[]},{"h":"dfd0629d","q":[[0,"60",["Творожный сливочный сыр",0,1]],[1,"15",["Горчица",0,1]],[2,"70"]]},{"h":"6ece1a29","q":[[0,"15",["Оливковое масло для салатов",0,1]]]}],"notes":{"h":"c52974ce","q":[[0,"2"],[1,"1710"],[2,"169.2"],[3,"62.4"],[4,"114.6"]]},"intro":{"h":"bac19399","q":[]}},
  "П-04": {"i":"2404ef39","e":"2404ef39","steps":[{"h":"5170ce14","q":[]},{"h":"4969ddc5","q":[[0,"4-6"],[1,"20"]]},{"h":"6de58ee8","q":[]},{"h":"1bd2edeb","q":[]},{"h":"ca7d1065","q":[]}],"notes":{"h":"b4e82311","q":[]},"intro":{"h":"27bfae71","q":[]}},
  "П-05": {"i":"79c5037d","e":"79c5037d","steps":[{"h":"e9cff761","q":[]},{"h":"ff09799a","q":[]},{"h":"9f7ff974","q":[]},{"h":"4c92189c","q":[]},{"h":"6f172f87","q":[]}],"notes":{"h":"0c3058bc","q":[]},"intro":{"h":"cdd8d1a6","q":[]}},
  "Г-01": {"i":"c6ddd52a","e":"c6ddd52a","steps":[{"h":"c37958e1","q":[]},{"h":"29018d71","q":[[1,"10",["Оливковое масло",0,1]]]},{"h":"6b85442a","q":[[0,"250"]]},{"h":"c0ac96d7","q":[[0,"500"]]},{"h":"a565f463","q":[[0,"30",["Сливочное масло 82.5%",0,1]]]}],"notes":{"h":"a6f2b383","q":[]},"intro":{"h":"65139bd9","q":[]}},
  "З-07": {"i":"89ec4501","e":"89ec4501","steps":[{"h":"4b1e03b5","q":[[0,"2",["Яйца куриные С1",0,1]],[1,"60"]]},{"h":"4567799e","q":[[1,"20",["Масло сливочное 82.5%",0,1]]]},{"h":"c9fb3bcd","q":[[0,"4",["Хлеб тостовый или бриошь",1,1]]]},{"h":"fb76f40d","q":[]},{"h":"ff5f0099","q":[[0,"30",["Арахисовая паста 100% без сахара",0,1]]]}],"notes":{"h":"a5d945ee","q":[]},"intro":{"h":"bd8af46b","q":[]}},
  "О-04": {"i":"6e33bc92","e":"6e33bc92","steps":[{"h":"9bf74f97","q":[[0,"100"],[1,"200",["Готовое запеченное филе грудки или курица из рукава",0,1]],[2,"100",["Томаты черри",0,1]]]},{"h":"c69ba332","q":[]},{"h":"8efbb9bb","q":[]},{"h":"7d32aaca","q":[]},{"h":"990cfcf0","q":[]}],"notes":{"h":"5b3b78c2","q":[]},"intro":{"h":"594764f7","q":[]}},
  "О-08": {"i":"1c0a83b9","e":"1c0a83b9","steps":[{"h":"9f4d45cc","q":[]},{"h":"c9797ee3","q":[[0,"800",["Филе грудки курицы или индейки, сырое",0,1]],[1,"6-8"],[3,"25",["Легкий соевый соус",0,1]],[4,"15",["Оливковое масло для жарки",0,1]],[5,"4",["Копченая паприка, гранулированный чеснок",0,1]]]},{"h":"b7192422","q":[]},{"h":"b50a0fab","q":[[0,"120",["Творожный сливочный сыр",0,1]],[1,"15",["Горчица",0,1]],[2,"50",["Сыр полутвердый (гауда)",0,0.3333333333333333]],[3,"100",["Сыр полутвердый (гауда)",0,0.6666666666666666]]]},{"h":"5e6a30bf","q":[]}],"notes":{"h":"9c00b782","q":[[0,"4"],[1,"1812"],[2,"231.5"],[3,"92.8"],[4,"10.4"]]},"intro":{"h":"54b26eb4","q":[[0,"800"]]}},
  "Д-01": {"i":"5e24abc7","e":"5e24abc7","steps":[{"h":"5f01844d","q":[[0,"15",["Сахар",0,0.6521739130434783]]]},{"h":"719b5247","q":[[0,"2",["Пломбир",1,1]]]},{"h":"406bb1ad","q":[[0,"8",["Сахар",0,0.34782608695652173]]]},{"h":"e4937d41","q":[]},{"h":"e1cb1b4a","q":[]}],"notes":{"h":"6b08ee9e","q":[]},"intro":{"h":"26a582d7","q":[]}},
  "З-08": {"i":"1c43dbf9","e":"1c43dbf9","steps":[{"h":"92f3b016","q":[[0,"200",["Творог 9%",0,1]],[2,"50",["Молоко 1.5-2.5%",0,1]]]},{"h":"d7b6fecf","q":[]},{"h":"da172f6a","q":[[0,"100",["Голубика свежая",0,1]]]}],"notes":{"h":"f8dd5206","q":[]},"intro":{"h":"77137fc4","q":[]}},
  "О-05": {"i":"3882c5fd","e":"3882c5fd","steps":[{"h":"eab5bde9","q":[]},{"h":"8addd7b6","q":[[1,"15",["Оливковое масло для жарки",0,1]]]},{"h":"53978c70","q":[]},{"h":"248eaebf","q":[[0,"30",["Легкий соевый соус",0,1]]]},{"h":"b3516ca9","q":[]}],"notes":{"h":"6e610440","q":[]},"intro":{"h":"2f80a722","q":[]}},
  "О-06": {"i":"b2112520","e":"b2112520","steps":[{"h":"5275e628","q":[[2,"40",["Легкий соевый соус",0,1]],[3,"25"],[4,"40"]]},{"h":"9f4b0815","q":[[0,"10",["Оливковое масло для жарки",0,1]]]},{"h":"74b9e861","q":[]},{"h":"b353221a","q":[]},{"h":"c4919b55","q":[]}],"notes":{"h":"9c544637","q":[[0,"20"],[1,"20"]]},"intro":{"h":"7b3b44f8","q":[]}},
  "О-07": {"i":"d1136d4e","e":"d1136d4e","steps":[{"h":"e7c81d1c","q":[]},{"h":"f032ea09","q":[[1,"15",["Оливковое масло для жарки",0,1]]]},{"h":"e65ebd81","q":[]},{"h":"ffc92765","q":[[0,"150"],[2,"15"],[3,"15"]]},{"h":"a8e7f68b","q":[[0,"40",["Сыр пармезан",0,1]]]}],"notes":{"h":"4910d264","q":[]},"intro":{"h":"27e5df9f","q":[]}},
  "Г-02": {"i":"66c4f647","e":"66c4f647","steps":[{"h":"f6393f98","q":[]},{"h":"a4741c5b","q":[]},{"h":"2d0d737d","q":[]},{"h":"2d8b3780","q":[]}],"notes":{"h":"99148b30","q":[]},"intro":{"h":"7977bc04","q":[]}},
  "Г-03": {"i":"18bee3cf","e":"18bee3cf","steps":[{"h":"78736641","q":[]},{"h":"49aab886","q":[[0,"375",["Крутой кипяток",0,1]]]},{"h":"07b33414","q":[]},{"h":"bbe291d6","q":[]},{"h":"78bfb11c","q":[]}],"notes":{"h":"993dfa99","q":[]},"intro":{"h":"3018fbfd","q":[]}},
  "Г-04": {"i":"ed39e771","e":"ed39e771","steps":[{"h":"7b7b274a","q":[[0,"240"],[1,"360"]]},{"h":"aa243730","q":[]},{"h":"c556a396","q":[]},{"h":"b6e55197","q":[[0,"2",["Яйца куриные С1",0,1]]]},{"h":"49991140","q":[[0,"30",["Легкий соевый соус",0,1]],[1,"5"]]}],"notes":{"h":"d34a4124","q":[]},"intro":{"h":"1da74aba","q":[]}},
  "М-01": {"i":"a2fda06f","e":"a2fda06f","steps":[{"h":"3db9806b","q":[[1,"500"],[2,"2-3"]]},{"h":"e56a6470","q":[]},{"h":"01933227","q":[]},{"h":"b9a64e91","q":[]}],"notes":{"h":"c9a35d06","q":[]},"intro":{"h":"a1ca7a6f","q":[]}},
  "М-02": {"i":"ab787244","e":"ab787244","steps":[{"h":"d6e055d6","q":[]},{"h":"b1cb564a","q":[]},{"h":"7d89f35d","q":[]},{"h":"b0460060","q":[]}],"notes":{"h":"9952c6ee","q":[]},"intro":{"h":"1d8b2cbd","q":[]}},
  "М-03": {"i":"70735a51","e":"70735a51","steps":[{"h":"76254854","q":[]},{"h":"692bae6e","q":[]},{"h":"fafb0ee2","q":[[0,"5"]]},{"h":"2b20d42f","q":[]}],"notes":{"h":"90ac5813","q":[]},"intro":{"h":"9a3ee658","q":[]}},
  "М-04": {"i":"ba64f7bf","e":"ba64f7bf","steps":[{"h":"e39cbd11","q":[[0,"2"]]},{"h":"32213a93","q":[]},{"h":"2f6ef653","q":[]},{"h":"2ba22aca","q":[]},{"h":"32c4cba2","q":[]}],"notes":{"h":"a3394e63","q":[]},"intro":{"h":"480b7469","q":[]}},
  "Д-02": {"i":"0479f754","e":"0479f754","steps":[{"h":"66fa2aee","q":[]},{"h":"e91d1dfd","q":[]},{"h":"546e29ae","q":[]}],"notes":{"h":"b4ed1678","q":[]},"intro":{"h":"0514ff15","q":[]}},
  "Д-03": {"i":"3c7fe78f","e":"3c7fe78f","steps":[{"h":"24dd1ebc","q":[[0,"60",["Вода для замачивания желатина",0,1]]]},{"h":"500b99e0","q":[]},{"h":"8323f2cf","q":[]},{"h":"cecc768f","q":[[0,"4"]]},{"h":"55db25d2","q":[]}],"notes":{"h":"0f14161c","q":[[1,"200"],[2,"25"],[3,"5"]]},"intro":{"h":"6a81e56a","q":[]}},
  "Д-04": {"i":"dd7afd67","e":"dd7afd67","steps":[{"h":"36c0c5a4","q":[]},{"h":"aca28ef3","q":[]},{"h":"69546173","q":[]},{"h":"51fcc217","q":[[0,"3"]]},{"h":"0cdeb642","q":[]}],"notes":{"h":"cd55e045","q":[]},"intro":{"h":"1a981c18","q":[]}},
  "Д-05": {"i":"a78a56a6","e":"a78a56a6","steps":[{"h":"58797581","q":[]},{"h":"61210696","q":[]},{"h":"0422d899","q":[]},{"h":"66f59438","q":[]}],"notes":{"h":"dc83c049","q":[]},"intro":{"h":"529d75c3","q":[]}},
  "З-09": {"i":"32b13c21","e":"32b13c21","steps":[{"h":"c598bf79","q":[[1,"2"]]},{"h":"9075c5e2","q":[]},{"h":"7547ce39","q":[]},{"h":"2534be93","q":[]}],"notes":{"h":"7c9311fd","q":[]},"intro":{"h":"022f26dd","q":[]}},
  "З-10": {"i":"8c497fa0","e":"8c497fa0","steps":[{"h":"fc58f17a","q":[[0,"50",["Овсяные хлопья, сухой вес",0,1]],[1,"5",["Креатин моногидрат",0,1]]]},{"h":"9cc3c03d","q":[[0,"120",["Творог 9% (или греческий йогурт)",0,1]],[1,"25",["Арахисовая паста 100% без сахара",0,1]],[2,"15",["Какао с сахаром (Несквик)",0,1]],[3,"280",["Молоко УХТ 2.5%",0,1]]]},{"h":"a2232705","q":[]}],"notes":{"h":"00b29436","q":[[0,"15"]]},"intro":{"h":"20eb69ab","q":[[3,"50"],[4,"120"]]}},
  "З-11": {"i":"7708a41f","e":"7708a41f","steps":[{"h":"9131a11f","q":[[0,"50",["Овсяные хлопья, сухой вес",0,1]],[1,"5",["Креатин моногидрат",0,1]]]},{"h":"77cce773","q":[[0,"140",["Греческий йогурт (или творог 9%)",0,1]],[1,"25",["Арахисовая паста 100% без сахара",0,1]],[2,"10"],[3,"280",["Молоко УХТ 2.5%",0,1]]]},{"h":"f288be11","q":[]}],"notes":{"h":"4d75e287","q":[[0,"3-4"]]},"intro":{"h":"6c92e037","q":[]}},
  "З-12": {"i":"3cf62056","e":"3cf62056","steps":[{"h":"665b8029","q":[[0,"50",["Овсяные хлопья, сухой вес",0,1]],[1,"5",["Креатин моногидрат",0,1]]]},{"h":"8c7ed450","q":[[0,"120"],[1,"25",["Арахисовая паста 100% без сахара",0,1]],[2,"280",["Молоко УХТ 2.5%",0,1]]]},{"h":"7795e24a","q":[]}],"notes":{"h":"3e044127","q":[]},"intro":{"h":"7df4247b","q":[]}},
  "Г-05": {"i":"37f0a052","e":"37f0a052","steps":[{"h":"13912569","q":[]},{"h":"1590d13f","q":[]},{"h":"18e423b6","q":[]},{"h":"a30f4995","q":[]}],"notes":{"h":"805397fc","q":[]},"intro":{"h":"4977751c","q":[]}},
  "Г-06": {"i":"364adf00","e":"364adf00","steps":[{"h":"9f1b7208","q":[]},{"h":"6f01323d","q":[[0,"15",["Сливочное масло 82.5%",0,1]]]},{"h":"9861cc92","q":[[0,"20",["Легкий соевый соус",0,1]]]}],"notes":{"h":"7ee1a9d1","q":[]},"intro":{"h":"ffc5e788","q":[]}},
  "П-06": {"i":"6d8a8011","e":"6d8a8011","steps":[{"h":"d111a274","q":[]},{"h":"37b141d8","q":[]},{"h":"3625d681","q":[[1,"30",["Легкий соевый соус",0,1]],[2,"520"]]},{"h":"dc886f78","q":[]},{"h":"fd6bfa4c","q":[]}],"notes":{"h":"69df4587","q":[]},"intro":{"h":"4f576f98","q":[]}},
  "Д-06": {"i":"24ee3054","e":"24ee3054","steps":[{"h":"37bcb1b7","q":[[0,"150"]]},{"h":"85b2b7a4","q":[[0,"300"]]},{"h":"9be3b6de","q":[]},{"h":"53833622","q":[]}],"notes":{"h":"f5c28205","q":[]},"intro":{"h":"eb531bfb","q":[]}},
  "Д-07": {"i":"94cabbc3","e":"94cabbc3","steps":[{"h":"8655d07b","q":[[0,"60",["Кофе эспрессо, двойной",0,1]]]},{"h":"f94547c3","q":[]},{"h":"54a65dce","q":[]}],"notes":{"h":"536aba6d","q":[]},"intro":{"h":"09c9b0d6","q":[]}},
  "Д-08": {"i":"e88bc9f0","e":"e88bc9f0","steps":[{"h":"f3ae7c47","q":[]},{"h":"4e2e23eb","q":[]},{"h":"02fcede9","q":[]},{"h":"c58a23f3","q":[]}],"notes":{"h":"c3014ba4","q":[[0,"25"]]},"intro":{"h":"12fa3315","q":[]}},
  "О-09": {"i":"5ac98a9e","e":"5ac98a9e","steps":[{"h":"bbe97d3b","q":[]},{"h":"fd19e4ae","q":[]},{"h":"6c41b0be","q":[]},{"h":"2db3b5c5","q":[[0,"100"]]},{"h":"5ed05f3b","q":[[0,"40",["Сыр пармезан",0,1]]]}],"notes":{"h":"1b488482","q":[]},"intro":{"h":"f5a88169","q":[]}},
  "О-10": {"i":"7e66620d","e":"7e66620d","steps":[{"h":"ecbc5b60","q":[[0,"240"],[1,"360"]]},{"h":"205a921e","q":[[1,"80",["Греческий йогурт",0,1]]]},{"h":"e872480b","q":[[1,"20",["Масло сливочное 82.5%",0,1]]]},{"h":"03deec60","q":[[0,"45",["Томатная паста",0,1]],[2,"150"],[4,"25",["Легкий соевый соус",0,1]],[5,"50"]]},{"h":"68bbe8ee","q":[]}],"notes":{"h":"5d7c1bea","q":[]},"intro":{"h":"dc0ac181","q":[]}},
  "О-11": {"i":"8cce18aa","e":"8cce18aa","steps":[{"h":"ca7175ac","q":[]},{"h":"a2d12120","q":[]},{"h":"b931b65e","q":[]},{"h":"d268b318","q":[]},{"h":"f8f7d01c","q":[]}],"notes":{"h":"80841159","q":[]},"intro":{"h":"dc9754eb","q":[]}},
  "О-12": {"i":"cec7c24d","e":"cec7c24d","steps":[{"h":"bda32314","q":[]},{"h":"eec28969","q":[]},{"h":"854ea00d","q":[]},{"h":"92119a4b","q":[]},{"h":"30201853","q":[]}],"notes":{"h":"935544e6","q":[]},"intro":{"h":"8bd90eaa","q":[]}},
  "О-13": {"i":"647025ec","e":"647025ec","steps":[{"h":"4cd91778","q":[]},{"h":"1cee076e","q":[]},{"h":"8ae90482","q":[[0,"200",["Крутой кипяток",0,1]]]},{"h":"22f7ab62","q":[]},{"h":"b4311ef4","q":[]}],"notes":{"h":"bec9c710","q":[]},"intro":{"h":"9a5d7f01","q":[]}},
  "О-14": {"i":"d3b58e7d","e":"d3b58e7d","steps":[{"h":"338ed3aa","q":[]},{"h":"f3080f49","q":[[1,"15",["Масло оливковое для жарки",0,1]]]},{"h":"fcca1f5c","q":[[0,"35",["Томатная паста",0,1]],[1,"5",["Копченая паприка",0,1]]]},{"h":"8817f02c","q":[[0,"40",["Легкий соевый соус",0,1]],[1,"480"],[2,"3"]]},{"h":"6211622d","q":[[1,"25",["Масло сливочное 82.5%",0,1]]]}],"notes":{"h":"76bc1209","q":[]},"intro":{"h":"8ce648c9","q":[]}},
  "О-15": {"i":"d1d13fec","e":"d1d13fec","steps":[{"h":"3547215d","q":[]},{"h":"3e19ba63","q":[]},{"h":"bbc306ab","q":[]},{"h":"dd6fc02c","q":[]},{"h":"a6357e8b","q":[]}],"notes":{"h":"7a043a33","q":[]},"intro":{"h":"8c267936","q":[]}},
  "Г-07": {"i":"8411d52f","e":"8411d52f","steps":[{"h":"ccb63373","q":[]},{"h":"0300d35a","q":[[0,"1",["Свежий чеснок (только для ароматизации масла)",0,1]],[1,"25",["Оливковое масло",0,1]]]},{"h":"d8d5eddc","q":[[0,"70"]]},{"h":"fdf26cef","q":[[1,"50",["Сыр пармезан",0,1]]]}],"notes":{"h":"e644dc6e","q":[]},"intro":{"h":"f671d264","q":[]}},
  "Г-08": {"i":"9a19b888","e":"9a19b888","steps":[{"h":"1ccf79d0","q":[]},{"h":"b01a41af","q":[]},{"h":"025f5779","q":[]},{"h":"dd111504","q":[]}],"notes":{"h":"001c2d35","q":[]},"intro":{"h":"facc8aac","q":[]}},
  "Г-09": {"i":"f6e5d02b","e":"f6e5d02b","steps":[{"h":"0e48c281","q":[]},{"h":"ea984547","q":[]},{"h":"cd9de4dd","q":[]},{"h":"8b3081f8","q":[]}],"notes":{"h":"b432f2b6","q":[]},"intro":{"h":"3470b90f","q":[]}},
  "Г-10": {"i":"8dd7363f","e":"8dd7363f","steps":[{"h":"a08a43a2","q":[]},{"h":"520801c6","q":[[0,"220",["Булгур, сухой вес",0,1]],[1,"440"]]},{"h":"01461ad6","q":[]},{"h":"d4ce5fda","q":[]}],"notes":{"h":"f0a829eb","q":[]},"intro":{"h":"2f7912ae","q":[]}},
  "Г-11": {"i":"1f63eebb","e":"1f63eebb","steps":[{"h":"31cdeeb4","q":[]},{"h":"efdb8573","q":[]},{"h":"b6c54446","q":[]},{"h":"68540b96","q":[]},{"h":"b61369aa","q":[]}],"notes":{"h":"a0f41af1","q":[]},"intro":{"h":"4f74061a","q":[]}},
  "М-05": {"i":"1569ebe4","e":"1569ebe4","steps":[{"h":"4f8f6be6","q":[]},{"h":"889eb6f4","q":[[1,"10",["Оливковое масло для жарки",0,1]]]},{"h":"53144913","q":[]},{"h":"b330e3e5","q":[[0,"25"],[1,"25"]]},{"h":"c785510c","q":[]}],"notes":{"h":"45d1efa4","q":[]},"intro":{"h":"6bb77a94","q":[]}},
  "З-13": {"i":"93a1eb6e","e":"93a1eb6e","steps":[{"h":"bf464f7a","q":[[1,"10",["Сливочное масло 82.5% для формы",0,1]]]},{"h":"8bc57889","q":[[0,"220",["Готовое запеченное филе грудки или курица из рукава",0,1]],[1,"60",["Творожный сливочный сыр",0,1]]]},{"h":"350c8667","q":[[0,"6"],[1,"60",["Творожный сливочный сыр",0,1]],[3,"80"]]},{"h":"4529caa3","q":[]}],"notes":{"h":"cfaa9d41","q":[[0,"2"],[1,"1344"],[2,"114.6"],[3,"94.2"],[4,"7.4"]]},"intro":{"h":"8a7ff7f6","q":[]}},
  "Д-09": {"i":"458c955d","e":"458c955d","steps":[{"h":"b7363347","q":[]},{"h":"4e254192","q":[]},{"h":"52616163","q":[]},{"h":"07af430b","q":[]}],"notes":{"h":"871522e4","q":[[0,"15"]]},"intro":{"h":"2e3a705b","q":[]}},
  "Д-10": {"i":"a6418eda","e":"a6418eda","steps":[{"h":"3fca3a2a","q":[]},{"h":"1471c977","q":[]},{"h":"05243e1b","q":[]},{"h":"9c0bfea0","q":[]}],"notes":{"h":"b2513f80","q":[[0,"15"]]},"intro":{"h":"339d085a","q":[]}},
  "Д-11": {"i":"21749b84","e":"21749b84","steps":[{"h":"083163c8","q":[]},{"h":"4d6765f6","q":[]},{"h":"7d093fcd","q":[]},{"h":"3f998364","q":[]},{"h":"515e7135","q":[]}],"notes":{"h":"5ab8cf70","q":[]},"intro":{"h":"f56b0a18","q":[]}},
  "П-07": {"i":"b0c5ed2e","e":"b0c5ed2e","steps":[{"h":"b1dcd231","q":[[1,"210",["Макароны из твердых сортов, сухой вес",0,1]],[4,"250",["Брокколи замороженная",0,1]]]},{"h":"3e9a2239","q":[[0,"500",["Филе грудки курицы, сырое",0,1]],[2,"6",["Копченая паприка, гранулированный чеснок",0,1]],[4,"10"]]},{"h":"a810e97c","q":[[0,"2",["Яйца куриные С1",0,1]],[1,"100"],[2,"150"],[4,"50"]]},{"h":"701f56c5","q":[[0,"50"]]},{"h":"e16874c2","q":[]}],"notes":{"h":"26dca82f","q":[[0,"3"],[1,"2295"],[2,"193.5"],[3,"90.6"],[4,"168.3"]]},"intro":{"h":"2024ac8a","q":[[4,"2"]]}},
  "П-08": {"i":"2563c224","e":"2563c224","steps":[{"h":"c1d01f24","q":[]},{"h":"a7489361","q":[[0,"500",["Фарш из птицы (курица или индейка)",0,1]],[1,"12-15"]]},{"h":"95773396","q":[]},{"h":"6a223537","q":[[1,"187,5"]]},{"h":"082f3f54","q":[]}],"notes":{"h":"eb0d2bf6","q":[]},"intro":{"h":"416f4f8b","q":[]}},
  "З-14": {"i":"d8f1099f","e":"d8f1099f","steps":[{"h":"05dcf2fd","q":[[0,"2",["Яйца куриные С1",0,1]],[1,"35",["Творожный сливочный сыр",0,1]]]},{"h":"0434478f","q":[[1,"10",["Масло сливочное 82.5%",0,1]]]},{"h":"2e3d0221","q":[]},{"h":"97c3854c","q":[[1,"40"]]}],"notes":{"h":"27f7bd89","q":[]},"intro":{"h":"ba10bbae","q":[]}},
  "З-15": {"i":"6c3fc6cb","e":"6c3fc6cb","steps":[{"h":"2f2127da","q":[[0,"60",["Овсяные хлопья, сухой вес",0,1]],[1,"5",["Креатин моногидрат",0,1]]]},{"h":"a9095e96","q":[[0,"120",["Творог 9% (или греческий йогурт)",0,1]],[1,"35",["Арахисовая паста 100% без сахара",0,1]],[2,"20",["Какао с сахаром (Несквик)",0,1]],[3,"300",["Молоко УХТ 2.5%",0,1]]]},{"h":"dd670815","q":[]}],"notes":{"h":"3f07ac72","q":[]},"intro":{"h":"e9d513e5","q":[]}},
  "О-16": {"i":"ba23fe57","e":"ba23fe57","steps":[{"h":"60e9dcdc","q":[[0,"180",["Удон (пшеничная лапша), сухой вес",0,1]],[3,"50"]]},{"h":"ea675af6","q":[[0,"450",["Филе грудки курицы или индейки, сырое",0,1]],[2,"15",["Оливковое масло для жарки",0,1]]]},{"h":"12707e80","q":[[0,"150"],[1,"150"],[2,"10",["Свежий корень имбиря (натертый)",0,1]]]},{"h":"f5f55dd8","q":[[0,"30",["Устричный соус",0,1]],[1,"25",["Легкий соевый соус",0,1]],[2,"50"]]},{"h":"2eff7251","q":[[0,"5"]]}],"notes":{"h":"37252fe4","q":[]},"intro":{"h":"11315bf0","q":[]}},
  "О-17": {"i":"b6a034bb","e":"b6a034bb","steps":[{"h":"f78fc8dc","q":[[1,"200"],[3,"120"]]},{"h":"3138e05d","q":[[0,"450",["Филе грудки курицы или индейки, сырое",0,1]],[2,"15",["Оливковое масло для жарки",0,1]]]},{"h":"e4b397bc","q":[[0,"120",["Шпинат замороженный",0,1]],[1,"100",["Замороженный зеленый горошек",0,1]]]},{"h":"4aa55317","q":[[0,"100",["Творожный сливочный сыр",0,1]],[1,"100-120"]]},{"h":"fc11a2b6","q":[[0,"40",["Сыр пармезан",0,1]]]}],"notes":{"h":"fa02b615","q":[]},"intro":{"h":"8d1cefd7","q":[]}},
  "О-18": {"i":"cbc75461","e":"cbc75461","steps":[{"h":"a582d53c","q":[]},{"h":"1042304d","q":[[1,"15",["Оливковое масло для жарки",0,1]],[2,"10",["Масло сливочное 82.5%",0,1]]]},{"h":"d3d77122","q":[]},{"h":"8dd6e85d","q":[[0,"200",["Замороженная стручковая фасоль",0,1]]]},{"h":"2f414871","q":[[0,"120"],[2,"25",["Легкий соевый соус",0,1]],[3,"15",["Горчица",0,1]]]}],"notes":{"h":"323e391e","q":[]},"intro":{"h":"39ec1347","q":[]}},
  "П-09": {"i":"15d0b7e4","e":"15d0b7e4","steps":[{"h":"85672ecd","q":[[1,"150",["Замороженная стручковая фасоль",0,1]],[2,"100"]]},{"h":"5515477d","q":[[0,"650",["Филе грудки индейки или курицы, сырое",0,1]],[2,"25"],[3,"10"],[4,"3"]]},{"h":"acedadf3","q":[[0,"240",["Булгур, сухой вес",0,1]],[1,"10"]]},{"h":"343530c4","q":[[0,"340",["Крутой кипяток",0,1]],[1,"45",["Томатная паста",0,1]],[2,"20"],[3,"2"],[4,"3"]]},{"h":"fb9c7869","q":[[0,"20",["Масло сливочное 82.5%",0,1]]]}],"notes":{"h":"c1f5753a","q":[[0,"3"],[1,"1953"],[2,"179.4"],[3,"46.8"],[4,"198.6"]]},"intro":{"h":"e7eb6b88","q":[[1,"340"],[2,"240"]]}},
  "П-10": {"i":"8146ebf4","e":"8146ebf4","steps":[{"h":"0c154a23","q":[[1,"10",["Сливочное масло 82.5% для формы",0,1]],[2,"250",["Брокколи замороженная",0,1]]]},{"h":"7e093093","q":[[0,"450",["Молодой картофель",0,1]],[2,"600",["Филе грудки курицы или индейки, сырое",0,1]],[4,"30",["Легкий соевый соус",0,1]]]},{"h":"50054080","q":[[0,"3",["Яйца куриные С1",0,1]],[1,"180"],[3,"15",["Горчица",0,1]],[4,"25"]]},{"h":"51121bd4","q":[]},{"h":"f4b1ed35","q":[[0,"110"]]}],"notes":{"h":"91672f6e","q":[[0,"3"],[1,"2070"],[2,"185.4"],[3,"91.5"],[4,"121.8"],[5,"25"]]},"intro":{"h":"f59534a0","q":[]}},
  "Г-12": {"i":"af9c0d36","e":"af9c0d36","steps":[{"h":"d4943111","q":[[0,"250",["Брокколи замороженная",0,1]],[1,"200",["Замороженная стручковая фасоль",0,1]],[3,"40"]]},{"h":"f832533c","q":[[1,"15",["Масло сливочное 82.5%",0,1]]]},{"h":"a7ff6e12","q":[[0,"50",["Творожный сливочный сыр",0,1]],[1,"15"]]},{"h":"ad0f6964","q":[[0,"40"]]}],"notes":{"h":"b8ee52c4","q":[]},"intro":{"h":"837ffefb","q":[]}},
  "М-06": {"i":"21f1e202","e":"21f1e202","steps":[{"h":"2c1d74b1","q":[]},{"h":"735763e5","q":[[1,"15",["Оливковое масло для жарки",0,1]]]},{"h":"0bfcd685","q":[[0,"10",["Свежий корень имбиря (натертый)",0,1]],[1,"60",["Соус терияки",0,1]]]},{"h":"578766ed","q":[]},{"h":"cf3c4eb0","q":[[0,"5",["Кунжутное масло",0,1]]]}],"notes":{"h":"cacd19b2","q":[]},"intro":{"h":"caceda40","q":[]}},
  "Д-12": {"i":"f5ce49aa","e":"f5ce49aa","steps":[{"h":"3920377f","q":[[0,"1",["Слоеное тесто замороженное",1,1]]]},{"h":"4b429e54","q":[]},{"h":"0e663da4","q":[]},{"h":"358a6f0f","q":[]},{"h":"11630759","q":[]}],"notes":{"h":"94446d71","q":[]},"intro":{"h":"1adc6d85","q":[]}},
  "Д-13": {"i":"208bfbdb","e":"208bfbdb","steps":[{"h":"783d851e","q":[]},{"h":"f0245a30","q":[[0,"100",["Творожный сливочный сыр",0,1]],[1,"15",["Сахар",0,0.5]],[2,"5",["Ванильный сахар",0,1]]]},{"h":"cdeaf781","q":[[0,"180",["Вишня замороженная без косточек",0,1]],[1,"15",["Сахар",0,0.5]]]},{"h":"d6cd3302","q":[]},{"h":"64c599fc","q":[[0,"3"]]}],"notes":{"h":"f9b3ce06","q":[]},"intro":{"h":"1454b4fd","q":[]}},
  "Д-14": {"i":"6be13ec2","e":"6be13ec2","steps":[{"h":"5f02ff74","q":[[0,"80",["Кофе эспрессо, двойной",0,1]]]},{"h":"ec6153ae","q":[[0,"140",["Творожный сливочный сыр",0,1]],[1,"80"],[3,"25"],[4,"5",["Ванильный сахар",0,1]]]},{"h":"4e4885c2","q":[]},{"h":"eaa57a72","q":[]},{"h":"704b6bc9","q":[]}],"notes":{"h":"fb7b8a21","q":[]},"intro":{"h":"5899fee2","q":[]}},
  "Д-15": {"i":"f015777c","e":"f015777c","steps":[{"h":"75aa6389","q":[[1,"200",["Замороженные ягоды (вишня или черника)",0,1]],[2,"15"]]},{"h":"3e957bd5","q":[[0,"60",["Овсяные хлопья, сухой вес",0,1]],[1,"40"],[2,"25"],[3,"45",["Масло сливочное 82.5%",0,1]]]},{"h":"a1142380","q":[]},{"h":"f885f9dd","q":[]},{"h":"24c09fc0","q":[]}],"notes":{"h":"8d691570","q":[[0,"350"]]},"intro":{"h":"cf78cd44","q":[]}},
  "З-16": {"i":"aa27e874","e":"aa27e874","steps":[{"h":"a1285e91","q":[[0,"3",["Яйца куриные С1",0,1]],[1,"50",["Сыр гауда (в расплавленном виде)",0,1]]]},{"h":"978ba9b9","q":[[1,"70",["Замороженная кукуруза",0,1]],[3,"10",["Масло сливочное 82.5%",0,1]]]},{"h":"b60f8772","q":[]},{"h":"ca949f20","q":[[1,"50"]]}],"notes":{"h":"c489fea5","q":[]},"intro":{"h":"0d9ac02a","q":[[1,"70"]]}},
  "О-19": {"i":"6e406f93","e":"6e406f93","steps":[{"h":"8b647bee","q":[[0,"180"],[1,"270"]]},{"h":"bbeb5c63","q":[[0,"450",["Филе грудки курицы или индейки, сырое",0,1]],[2,"15",["Оливковое масло для жарки",0,1]]]},{"h":"c63eb1f3","q":[[0,"140",["Замороженная кукуруза",0,1]],[1,"120",["Перец резаный замороженный",0,1]]]},{"h":"506b9600","q":[[0,"30",["Томатная паста",0,1]],[1,"30",["Легкий соевый соус",0,1]],[2,"50"]]},{"h":"238c0a35","q":[[0,"80"]]}],"notes":{"h":"aab908d1","q":[[0,"2"],[1,"1734"],[2,"144.3"],[3,"48.7"],[4,"174.3"]]},"intro":{"h":"b0e37e93","q":[]}},
  "П-11": {"i":"2e224a0b","e":"2e224a0b","steps":[{"h":"c54c5bde","q":[[1,"550",["Мытый мелкий молодой картофель",0,1]],[2,"650",["Филе грудки индейки или курицы, сырое",0,1]]]},{"h":"9d76e9a3","q":[[0,"40",["Легкий соевый соус",0,1]],[1,"20"],[2,"20"],[3,"4",["Копченая паприка, гранулированный чеснок",0,1]]]},{"h":"a782c684","q":[[0,"150",["Замороженная кукуруза",0,1]],[1,"100",["Замороженный резаный перец",0,1]],[2,"90",["Творожный сливочный сыр",0,1]]]},{"h":"30702382","q":[[0,"90"]]}],"notes":{"h":"4463c6ba","q":[[0,"3"],[1,"2166"],[2,"201.6"],[3,"84.3"],[4,"147.9"]]},"intro":{"h":"654de1f6","q":[]}},
  "Г-13": {"i":"910be0f2","e":"910be0f2","steps":[{"h":"ee5ee044","q":[[0,"240"],[1,"360"]]},{"h":"f0628963","q":[[1,"180",["Замороженная кукуруза",0,1]]]},{"h":"166de781","q":[[0,"25",["Масло сливочное 82.5%",0,1]]]},{"h":"4a7807ef","q":[[0,"35",["Легкий соевый соус",0,1]],[1,"6",["Семена кунжута",0,1]]]}],"notes":{"h":"7c6e56b4","q":[[0,"3"],[1,"1228"],[2,"26.4"],[3,"28.2"],[4,"217.4"]]},"intro":{"h":"1a3a27fb","q":[]}},
  "З-17": {"i":"ebe8fba2","e":"ebe8fba2","steps":[{"h":"cc386984","q":[[0,"500",["Молоко УХТ 2.5%",0,1]]]},{"h":"37b9fb44","q":[[1,"250",["Молоко УХТ 2.5%",0,0.5]],[2,"5"],[3,"60"],[4,"2"],[5,"180"],[7,"250",["Молоко УХТ 2.5%",0,0.5]],[8,"30"]]},{"h":"667adb95","q":[]},{"h":"219428e5","q":[]},{"h":"fd80a485","q":[]}],"notes":{"h":"5557b8f9","q":[[0,"12-14"],[1,"1778"],[2,"64.8"],[3,"72.0"],[4,"211.3"]]},"intro":{"h":"fbf9248b","q":[[1,"5"],[2,"500"]]}},
  "З-18": {"i":"687420d2","e":"687420d2","steps":[{"h":"967df9e3","q":[[0,"30",["Масло сливочное 82.5%",0,1]]]},{"h":"74e0bd54","q":[[0,"3",["Яйца куриные С1",0,1]],[1,"150"],[2,"90"],[3,"25"],[4,"5",["Ванильный сахар",0,1]]]},{"h":"74332c46","q":[]},{"h":"96071f46","q":[]},{"h":"51974dd6","q":[[0,"120"],[1,"2",["Пломбир (по желанию, на подачу)",1,1]]]}],"notes":{"h":"63f57d3e","q":[[0,"2"],[1,"1240"],[2,"37.7"],[3,"61.5"],[4,"132.8"]]},"intro":{"h":"a70372eb","q":[]}},
  "Д-16": {"i":"f92e25fa","e":"f92e25fa","steps":[{"h":"2f74c65e","q":[[3,"15",["Оливковое масло для жарки",0,1]],[4,"80",["Зерна кукурузы для попкорна (сухие)",0,1]]]},{"h":"a659af59","q":[]},{"h":"163e0a39","q":[[1,"80"],[2,"20"]]},{"h":"ddb070c3","q":[[0,"35",["Масло сливочное 82.5%",0,1]],[1,"2"],[2,"50"]]},{"h":"cf60d06a","q":[]}],"notes":{"h":"37f73c26","q":[[0,"2"],[1,"1112"],[2,"10.3"],[3,"57.5"],[4,"144.3"]]},"intro":{"h":"0cab7882","q":[]}},
  "Д-17": {"i":"618fa344","e":"618fa344","steps":[{"h":"bc24fbc3","q":[[0,"80",["Зерна кукурузы для попкорна (сухие)",0,1]],[1,"15",["Оливковое масло для жарки",0,1]]]},{"h":"f7603816","q":[[0,"30",["Масло сливочное 82.5%",0,1]],[1,"45",["Сыр пармезан",0,1]],[2,"3",["Копченая паприка",0,1]],[3,"2"]]},{"h":"5b788efa","q":[[0,"50",["Шоколад Kinder",0,1]],[1,"30"],[2,"15",["Масло сливочное 82.5%",1,1]]]},{"h":"175668f4","q":[]}],"notes":{"h":"cc0751cc","q":[[0,"2"],[1,"827"],[2,"25.0"],[3,"56.0"],[4,"62.2"],[5,"1002"],[6,"21.1"],[7,"63.5"],[8,"92.8"]]},"intro":{"h":"74a1d767","q":[]}},
  "З-19": {"i":"8c10eb70","e":"8c10eb70","steps":[{"h":"6cb57c73","q":[]},{"h":"6107bd81","q":[]},{"h":"c03f539b","q":[]}],"notes":{"h":"cfd46803","q":[]},"intro":{"h":"5e87fd91","q":[]}},
  "З-20": {"i":"9df93ac4","e":"9df93ac4","steps":[{"h":"a945eaf7","q":[]},{"h":"ab80860b","q":[]},{"h":"2d0f4888","q":[]}],"notes":{"h":"cfd46803","q":[]},"intro":{"h":"b3c971a5","q":[]}},
  "З-21": {"i":"10f47ec1","e":"10f47ec1","steps":[{"h":"20d7a24a","q":[]},{"h":"65529b92","q":[]},{"h":"cf2edf5d","q":[]}],"notes":{"h":"92e699e0","q":[]},"intro":{"h":"2ad17ee1","q":[]}},
  "З-22": {"i":"22433a2b","e":"22433a2b","steps":[{"h":"2e814065","q":[]},{"h":"5aa1fca1","q":[]},{"h":"3380599a","q":[]}],"notes":{"h":"31fc2030","q":[]},"intro":{"h":"eddf9ef2","q":[]}},
  "З-23": {"i":"0753e80b","e":"0753e80b","steps":[{"h":"86a3fc25","q":[]},{"h":"df6b20f3","q":[]},{"h":"8ccf7dbb","q":[]}],"notes":{"h":"cfd46803","q":[]},"intro":{"h":"5d2b8cd3","q":[]}},
  "З-24": {"i":"bb4ccee6","e":"bb4ccee6","steps":[{"h":"3f3c1883","q":[]},{"h":"7dbfd49e","q":[]},{"h":"07e61162","q":[]}],"notes":{"h":"0b8b8b7e","q":[]},"intro":{"h":"73e5ab17","q":[]}},
  "З-25": {"i":"dbb50a0a","e":"dbb50a0a","steps":[{"h":"1ad89a02","q":[]},{"h":"2c34801b","q":[]},{"h":"dc1e4be8","q":[]}],"notes":{"h":"cfd46803","q":[]},"intro":{"h":"97d2adf3","q":[]}},
  "З-26": {"i":"60eeb356","e":"60eeb356","steps":[{"h":"f4dce5da","q":[]},{"h":"a497cdd2","q":[]},{"h":"b99d231e","q":[]}],"notes":{"h":"612cc889","q":[]},"intro":{"h":"c2ded628","q":[]}},
  "З-27": {"i":"a364e6ce","e":"a364e6ce","steps":[{"h":"c9348d8e","q":[]},{"h":"57305353","q":[]},{"h":"36816f37","q":[]}],"notes":{"h":"60c1dc82","q":[]},"intro":{"h":"ce8e1b90","q":[]}},
  "З-28": {"i":"f2bd0001","e":"f2bd0001","steps":[{"h":"c9348d8e","q":[]},{"h":"16f8b5cc","q":[]},{"h":"91a369ad","q":[]}],"notes":{"h":"cfd46803","q":[]},"intro":{"h":"e8f4da09","q":[]}},
  "З-29": {"i":"6e6223fc","e":"6e6223fc","steps":[{"h":"58f416b5","q":[]},{"h":"87ad871a","q":[]}],"notes":{"h":"cfd46803","q":[]},"intro":{"h":"e88fdb78","q":[]}},
  "З-30": {"i":"73602ff4","e":"73602ff4","steps":[{"h":"c9348d8e","q":[]},{"h":"97810201","q":[]}],"notes":{"h":"cfd46803","q":[]},"intro":{"h":"15fbc530","q":[]}},
  "З-31": {"i":"b8c40845","e":"b8c40845","steps":[{"h":"b049a325","q":[]},{"h":"a8cfe630","q":[]},{"h":"f8ff721b","q":[]}],"notes":{"h":"344d2b80","q":[]},"intro":{"h":"a5e0081f","q":[]}},
  "З-32": {"i":"2e68248c","e":"2e68248c","steps":[{"h":"0d4cb866","q":[]},{"h":"8e3bcbf1","q":[]}],"notes":{"h":"442016f0","q":[]},"intro":{"h":"86d8beea","q":[]}},
  "З-33": {"i":"1d39f995","e":"1d39f995","steps":[{"h":"56834508","q":[]},{"h":"cb0d3eb1","q":[]},{"h":"39913306","q":[]}],"notes":{"h":"6daa7ad9","q":[]},"intro":{"h":"e0927adb","q":[]}},
  "З-34": {"i":"23bf2ea2","e":"23bf2ea2","steps":[{"h":"0102f819","q":[]},{"h":"704a7d15","q":[]},{"h":"caa79f63","q":[]}],"notes":{"h":"17eabe4e","q":[]},"intro":{"h":"0f369b73","q":[]}},
  "О-20": {"i":"7c44a942","e":"7c44a942","steps":[{"h":"5b96bd9c","q":[]},{"h":"05ed66a8","q":[]},{"h":"f904c97c","q":[]}],"notes":{"h":"57a217c2","q":[]},"intro":{"h":"aed0ed43","q":[]}},
  "О-21": {"i":"a788e62a","e":"a788e62a","steps":[{"h":"2c1059ad","q":[]},{"h":"0d928fb3","q":[]},{"h":"c969dfd1","q":[]}],"notes":{"h":"57a217c2","q":[]},"intro":{"h":"9c05e0a0","q":[]}},
  "О-22": {"i":"81457e7e","e":"81457e7e","steps":[{"h":"6536ee90","q":[]},{"h":"45cdae95","q":[]},{"h":"99dae70e","q":[]}],"notes":{"h":"57a217c2","q":[]},"intro":{"h":"f44925f3","q":[]}},
  "Г-14": {"i":"18f01017","e":"18f01017","steps":[{"h":"53b379da","q":[]},{"h":"f0b6f8e4","q":[]}],"notes":{"h":"cfd46803","q":[]},"intro":{"h":"d7e38061","q":[]}},
  "Г-15": {"i":"620d0541","e":"620d0541","steps":[{"h":"a24def53","q":[]},{"h":"7505b882","q":[]}],"notes":{"h":"cfd46803","q":[]},"intro":{"h":"1388d2aa","q":[]}},
  "З-35": {"i":"75b14c97","e":"75b14c97","steps":[{"h":"433ec984","q":[]},{"h":"4ce07291","q":[]},{"h":"bf65c3ed","q":[]}],"notes":{"h":"57a217c2","q":[]},"intro":{"h":"f9d23525","q":[]}},
  "З-36": {"i":"5a481a19","e":"5a481a19","steps":[{"h":"b2be2101","q":[]},{"h":"55ae2c76","q":[]},{"h":"f6188508","q":[]}],"notes":{"h":"57a217c2","q":[]},"intro":{"h":"81321282","q":[]}},
  "З-37": {"i":"9ca17268","e":"9ca17268","steps":[{"h":"a573fea7","q":[]},{"h":"68b7594c","q":[]},{"h":"362fdd6a","q":[]}],"notes":{"h":"57a217c2","q":[]},"intro":{"h":"ce9c3338","q":[]}},
  "Г-16": {"i":"89c96fe0","e":"89c96fe0","steps":[{"h":"2495d815","q":[]},{"h":"57fd9c72","q":[]}],"notes":{"h":"846d0e0b","q":[]},"intro":{"h":"98b827d9","q":[]}},
  "О-23": {"i":"88aa7950","e":"88aa7950","steps":[{"h":"c600a844","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[1,"3",["Копченая паприка",0,1]],[2,"1.5",["Чеснок гранулированный",0,0.5]],[3,"2",["Соль",0,1]],[4,"1",["Черный молотый перец",0,1]],[5,"30",["Греческий йогурт",0,0.25]]]},{"h":"77f3954b","q":[[0,"90",["Греческий йогурт",0,0.75]],[1,"15",["Лимонный сок (из свежего лимона)",0,1]],[2,"1.5",["Чеснок гранулированный",0,0.5]],[3,"120",["Томаты черри",0,1]],[4,"100",["Огурцы гладкие",0,1]]]},{"h":"82177246","q":[[0,"10",["Оливковое масло для жарки",0,1]]]},{"h":"609c8a1f","q":[[0,"200",["Лаваш армянский листовой",0,1]]]},{"h":"30363c2f","q":[]}],"notes":{"h":"7916fd19","q":[]},"intro":{"h":"7b60de34","q":[]}},
  "О-24": {"i":"3275611c","e":"3275611c","steps":[{"h":"ed3cf1d3","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[1,"3",["Копченая паприка",0,1]],[2,"3",["Чеснок гранулированный",0,1]],[3,"2",["Соль",0,1]],[4,"1",["Черный молотый перец",0,1]]]},{"h":"8cb0a0fc","q":[[0,"10",["Оливковое масло для жарки",0,1]]]},{"h":"632bf9e9","q":[[0,"150",["Перец резаный замороженный",0,1]],[1,"100",["Замороженная кукуруза",0,1]]]},{"h":"bddfc0c9","q":[[0,"70",["Моцарелла для пиццы",0,1]],[1,"200",["Лаваш армянский листовой",0,1]],[2,"80",["Греческий йогурт",0,1]]]},{"h":"30363c2f","q":[]}],"notes":{"h":"7916fd19","q":[]},"intro":{"h":"f19a680a","q":[]}},
  "О-25": {"i":"adf11a2e","e":"adf11a2e","steps":[{"h":"0bd39705","q":[[0,"150",["Томаты черри",0,1]],[1,"125",["Греческий йогурт",0,1]],[2,"25",["Кетчуп",0,1]],[3,"3,8",["Копченая паприка",0,1]],[4,"3,8",["Чеснок гранулированный",0,1]],[5,"2,5",["Соль",0,1]],[6,"1,3",["Черный молотый перец",0,1]]]},{"h":"a7fe9024","q":[[0,"6,3",["Оливковое масло для жарки",0,1]],[1,"500",["Фарш из птицы (курица или индейка)",0,1]]]},{"h":"f79cb35b","q":[[0,"50",["Сыр чеддер",0,1]],[1,"250",["Лаваш армянский листовой",0,1]]]},{"h":"30363c2f","q":[]}],"notes":{"h":"82f42c71","q":[]},"intro":{"h":"fef17a60","q":[]}},
  "О-26": {"i":"fbfef5ed","e":"fbfef5ed","steps":[{"h":"968dcecc","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[1,"2",["Копченая паприка",0,1]],[2,"1",["Соль",0,1]],[3,"1",["Черный молотый перец",0,1]],[4,"1.5",["Чеснок гранулированный",0,0.5]]]},{"h":"5099bfe6","q":[[0,"10",["Оливковое масло для жарки",0,1]]]},{"h":"e1eae734","q":[[0,"60",["Творожный сливочный сыр",0,1]],[1,"35",["Сыр пармезан",0,1]],[2,"100",["Греческий йогурт",0,1]],[3,"1.5",["Чеснок гранулированный",0,0.5]]]},{"h":"571b6f52","q":[[0,"200",["Лаваш армянский листовой",0,1]]]}],"notes":{"h":"9dcb06c8","q":[]},"intro":{"h":"d87562a4","q":[]}},
  "О-27": {"i":"cb297f29","e":"cb297f29","steps":[{"h":"2c253c86","q":[[0,"200",["Картофель фри замороженный (для сковороды)",0,1]]]},{"h":"9e2749c9","q":[[0,"360",["Филе грудки курицы или индейки, сырое",0,1]],[1,"3",["Копченая паприка",0,1]],[2,"2",["Чеснок гранулированный",0,1]],[3,"2",["Соль",0,1]],[4,"1",["Черный молотый перец",0,1]],[5,"10",["Оливковое масло для жарки",0,1]]]},{"h":"ab2dbc1b","q":[[0,"100",["Греческий йогурт",0,1]],[1,"10",["Лимонный сок (из свежего лимона)",0,1]],[2,"100",["Томаты черри",0,1]],[3,"80",["Огурцы гладкие",0,1]]]},{"h":"2b37f6b6","q":[[0,"160",["Лаваш армянский листовой",0,1]]]}],"notes":{"h":"28b34345","q":[]},"intro":{"h":"fbdaed0d","q":[]}},
  "О-28": {"i":"baa3b387","e":"baa3b387","steps":[{"h":"9defbf0c","q":[[0,"650",["Картофель",0,1]],[2,"10",["Оливковое масло для жарки",0,0.5]]]},{"h":"b96c7f2d","q":[[0,"440",["Филе грудки курицы или индейки, сырое",0,1]],[1,"3",["Копченая паприка",0,1]],[2,"3",["Чеснок гранулированный",0,1]],[3,"3",["Соль",0,1]],[4,"1",["Черный молотый перец",0,1]],[5,"7.5",["Лимонный сок (из свежего лимона)",0,0.5]]]},{"h":"cf9c684c","q":[[0,"10",["Оливковое масло для жарки",0,0.5]]]},{"h":"0b1794a5","q":[[0,"120",["Греческий йогурт",0,1]],[1,"7.5",["Лимонный сок (из свежего лимона)",0,0.5]],[2,"120",["Томаты черри",0,1]],[3,"100",["Огурцы гладкие",0,1]]]}],"notes":{"h":"2545474a","q":[]},"intro":{"h":"314a67c7","q":[]}},
  "О-29": {"i":"d97a55a7","e":"d97a55a7","steps":[{"h":"a4bafbb3","q":[[0,"155",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"10c51dfb","q":[[0,"6,9",["Оливковое масло для жарки",0,1]],[1,"500",["Фарш из птицы (курица или индейка)",0,1]],[2,"4,2",["Копченая паприка",0,1]],[3,"2,8",["Чеснок гранулированный",0,1]],[4,"2,8",["Зира",0,1]],[5,"2,8",["Соль",0,1]],[6,"1,4",["Черный молотый перец",0,1]],[7,"42",["Томатная паста",0,1]]]},{"h":"05543380","q":[[0,"110",["Замороженная кукуруза",0,1]]]},{"h":"4810302a","q":[[0,"250",["Лепешки пшеничные (тортильи)",0,1]],[1,"110",["Греческий йогурт",0,1]],[2,"55",["Сыр чеддер",0,1]]]}],"notes":{"h":"45ddfe56","q":[]},"intro":{"h":"e908bb34","q":[]}},
  "О-30": {"i":"61314b3b","e":"61314b3b","steps":[{"h":"e3412b61","q":[[0,"100",["Огурцы маринованные",0,1]],[1,"100",["Греческий йогурт",0,1]],[2,"38",["Кетчуп",0,1]],[3,"13",["Горчица",0,1]]]},{"h":"877cc751","q":[[0,"500",["Фарш из птицы (курица или индейка)",0,1]],[1,"2,5",["Чеснок гранулированный",0,1]],[2,"2,5",["Соль",0,1]],[3,"1,3",["Черный молотый перец",0,1]],[4,"250",["Лепешки пшеничные (тортильи)",0,1]]]},{"h":"4b872658","q":[[0,"6,3",["Оливковое масло для жарки",0,1]]]},{"h":"56add8bf","q":[[0,"75",["Сыр чеддер",0,1]]]}],"notes":{"h":"801c8e3b","q":[]},"intro":{"h":"c6325641","q":[]}},
  "О-31": {"i":"c874e763","e":"c874e763","steps":[{"h":"564fec5c","q":[[0,"300",["Картофель",0,1]],[2,"10",["Оливковое масло для жарки",0,0.5]]]},{"h":"91c6b70d","q":[[0,"360",["Филе грудки курицы или индейки, сырое",0,1]],[2,"3",["Копченая паприка",0,1]],[3,"2",["Чеснок гранулированный",0,1]],[4,"2",["Соль",0,1]],[5,"1",["Черный молотый перец",0,1]]]},{"h":"f00a473a","q":[[0,"20",["Мука пшеничная",0,1]],[1,"50",["Яйца куриные С1",1,1]],[2,"60",["Панировочные сухари панко",0,1]]]},{"h":"09c5be77","q":[[0,"10",["Оливковое масло для жарки",0,0.5]],[2,"40",["Сыр чеддер",0,1]]]},{"h":"87dffa61","q":[[0,"180",["Булочки для бургеров",0,1]],[1,"80",["Греческий йогурт",0,1]],[2,"20",["Кетчуп",0,1]],[3,"60",["Огурцы маринованные",0,1]]]}],"notes":{"h":"bddd5d20","q":[]},"intro":{"h":"43117049","q":[]}},
  "О-32": {"i":"06d62f8e","e":"06d62f8e","steps":[{"h":"572e2d6a","q":[[0,"375",["Картофель",0,1]],[2,"12,67",["Оливковое масло для жарки",0,0.6666666666666666]]]},{"h":"dada5d67","q":[[0,"100",["Греческий йогурт",0,1]],[1,"38",["Кетчуп",0,1]],[2,"13",["Горчица",0,1]],[3,"100",["Огурцы маринованные",0,1]]]},{"h":"ea4cd8fb","q":[[0,"500",["Фарш из птицы (курица или индейка)",0,1]],[1,"2,5",["Чеснок гранулированный",0,1]],[2,"2,5",["Копченая паприка",0,1]],[3,"2,5",["Соль",0,1]],[4,"1,3",["Черный молотый перец",0,1]]]},{"h":"79073e71","q":[[0,"6,33",["Оливковое масло для жарки",0,0.3333333333333333]],[2,"75",["Сыр чеддер",0,1]]]},{"h":"f38a52b5","q":[[0,"225",["Булочки для бургеров",0,1]]]}],"notes":{"h":"c92c3e2b","q":[]},"intro":{"h":"f05a4c2c","q":[]}},
  "О-33": {"i":"96f3cbfb","e":"96f3cbfb","steps":[{"h":"f18c15d0","q":[[0,"350",["Картофель",0,1]],[2,"5",["Оливковое масло для жарки",0,0.5]]]},{"h":"d7a7e824","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[2,"60",["Греческий йогурт",0,0.5]],[3,"7.5",["Лимонный сок (из свежего лимона)",0,0.5]],[4,"3",["Копченая паприка",0,1]],[5,"2",["Чеснок гранулированный",0,1]],[6,"2",["Соль",0,1]],[7,"1",["Черный молотый перец",0,1]]]},{"h":"3e8fd1e2","q":[[0,"5",["Оливковое масло для жарки",0,0.5]],[2,"40",["Сыр чеддер",0,1]]]},{"h":"bdcd0947","q":[[0,"60",["Греческий йогурт",0,0.5]],[1,"7.5",["Лимонный сок (из свежего лимона)",0,0.5]],[2,"180",["Булочки для бургеров",0,1]],[3,"100",["Томаты черри",0,1]]]}],"notes":{"h":"ad622f78","q":[]},"intro":{"h":"ca1af620","q":[]}},
  "О-34": {"i":"dff75e9e","e":"dff75e9e","steps":[{"h":"97862acb","q":[[0,"200",["Мука пшеничная",0,1]],[1,"6",["Разрыхлитель теста",0,1]],[2,"2",["Соль",0,1]],[3,"160",["Греческий йогурт",0,1]]]},{"h":"f6067eef","q":[[0,"350",["Филе грудки курицы или индейки, сырое",0,1]],[1,"5",["Оливковое масло для жарки",0,0.5]],[2,"3",["Копченая паприка",0,1]],[3,"2",["Чеснок гранулированный",0,1]]]},{"h":"cfdbe35d","q":[[0,"5",["Оливковое масло для жарки",0,0.5]]]},{"h":"faba0107","q":[[0,"60",["Соус барбекю",0,1]],[1,"100",["Томаты черри",0,1]],[2,"100",["Моцарелла для пиццы",0,1]],[3,"2",["Итальянские травы",0,1]]]},{"h":"df862f37","q":[]}],"notes":{"h":"4ce686c2","q":[]},"intro":{"h":"7b2cfb5e","q":[]}},
  "О-35": {"i":"3456cb05","e":"3456cb05","steps":[{"h":"107b1731","q":[[0,"285",["Мука пшеничная",0,1]],[1,"8,6",["Разрыхлитель теста",0,1]],[2,"2,9",["Соль",0,1]],[3,"230",["Греческий йогурт",0,1]]]},{"h":"1c0b1850","q":[[0,"7",["Оливковое масло для жарки",0,0.5]],[1,"500",["Фарш из птицы (курица или индейка)",0,1]],[3,"4,3",["Копченая паприка",0,1]],[4,"2,9",["Чеснок гранулированный",0,1]],[5,"1,4",["Черный молотый перец",0,1]]]},{"h":"520a81d7","q":[[0,"7",["Оливковое масло для жарки",0,0.5]]]},{"h":"ccd034f4","q":[[0,"55",["Томатная паста",0,1]],[1,"145",["Томаты черри",0,1]],[2,"115",["Сыр чеддер",0,1]],[3,"2,9",["Итальянские травы",0,1]]]},{"h":"9c63e551","q":[]}],"notes":{"h":"31314f3e","q":[]},"intro":{"h":"6c104d39","q":[]}},
  "О-36": {"i":"d0c7e14a","e":"d0c7e14a","steps":[{"h":"2a47a0eb","q":[[0,"160",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"128aa322","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[1,"2",["Соль",0,1]],[2,"1",["Черный молотый перец",0,1]]]},{"h":"232a73a9","q":[[0,"25",["Мука пшеничная",0,1]],[1,"50",["Яйца куриные С1",1,1]],[2,"60",["Панировочные сухари панко",0,1]]]},{"h":"03cfe5f8","q":[[0,"20",["Оливковое масло для жарки",0,1]]]},{"h":"88b79928","q":[[0,"50",["Соус тонкацу",0,1]]]}],"notes":{"h":"49bfdf1b","q":[]},"intro":{"h":"def56d5d","q":[]}},
  "О-37": {"i":"5f7557a6","e":"5f7557a6","steps":[{"h":"aca0299e","q":[[0,"150",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"a41dfbcc","q":[[0,"100",["Морковь",0,1]],[1,"180",["Картофель",0,1]],[2,"50",["Лук репчатый",0,1]],[3,"300",["Вода питьевая",0,1]]]},{"h":"f058c15f","q":[[0,"40",["Японский карри (кубики или паста)",0,1]]]},{"h":"9807f189","q":[[0,"360",["Филе грудки курицы или индейки, сырое",0,1]],[1,"1",["Соль",0,1]],[2,"1",["Черный молотый перец",0,1]],[3,"20",["Мука пшеничная",0,1]],[4,"50",["Яйца куриные С1",1,1]],[5,"50",["Панировочные сухари панко",0,1]]]},{"h":"6eb9a523","q":[[0,"15",["Оливковое масло для жарки",0,1]]]}],"notes":{"h":"3cd6626f","q":[]},"intro":{"h":"53b86b91","q":[]}},
  "О-38": {"i":"8821e316","e":"8821e316","steps":[{"h":"656e46ed","q":[[0,"650",["Картофель",0,1]],[2,"10",["Оливковое масло для жарки",0,0.5]]]},{"h":"8bac3c98","q":[[0,"440",["Филе грудки курицы или индейки, сырое",0,1]],[1,"60",["Греческий йогурт",0,0.5]],[2,"10",["Лимонный сок (из свежего лимона)",0,0.5]],[3,"4",["Копченая паприка",0,1]],[4,"3",["Чеснок гранулированный",0,1]],[5,"2",["Зира",0,1]],[6,"3",["Соль",0,1]],[7,"1",["Черный молотый перец",0,1]]]},{"h":"2627ccbf","q":[[0,"10",["Оливковое масло для жарки",0,0.5]]]},{"h":"e05e003a","q":[[0,"60",["Греческий йогурт",0,0.5]],[1,"10",["Лимонный сок (из свежего лимона)",0,0.5]],[2,"100",["Томаты черри",0,1]]]}],"notes":{"h":"1595b82e","q":[]},"intro":{"h":"acdb3cf7","q":[]}},
  "О-39": {"i":"d8ded280","e":"d8ded280","steps":[{"h":"95373836","q":[[0,"815",["Картофель",0,1]],[2,"18,75",["Оливковое масло для жарки",0,0.75]]]},{"h":"588b5242","q":[[0,"6,25",["Оливковое масло для жарки",0,0.25]],[1,"500",["Фарш из птицы (курица или индейка)",0,1]],[2,"3,8",["Копченая паприка",0,1]],[3,"2,5",["Чеснок гранулированный",0,1]],[4,"2,5",["Соль",0,1]],[5,"1,3",["Черный молотый перец",0,1]],[6,"125",["Замороженная кукуруза",0,1]]]},{"h":"958787c0","q":[[0,"13",["Картофельный крахмал",0,1]],[1,"200",["Молоко УХТ 2.5%",0,1]],[2,"75",["Сыр чеддер",0,1]]]},{"h":"6c9685f7","q":[]}],"notes":{"h":"ac047468","q":[]},"intro":{"h":"1fd2d5aa","q":[]}},
  "О-40": {"i":"3a0f0442","e":"3a0f0442","steps":[{"h":"d38fabcc","q":[[0,"220",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"62a59971","q":[[0,"42",["Легкий соевый соус",0,1]],[1,"28",["Паста кочудян",0,1]],[2,"21",["Мед",0,1]],[3,"11",["Свежий корень имбиря",0,1]],[4,"55",["Вода питьевая",0,1]]]},{"h":"691f027c","q":[[0,"9,8",["Оливковое масло для жарки",0,0.7]],[1,"500",["Фарш из птицы (курица или индейка)",0,1]]]},{"h":"0bd6fdd2","q":[[0,"4,2",["Оливковое масло для жарки",0,0.3]],[1,"150",["Яйца куриные С1",1,1]],[2,"165",["Огурцы гладкие",0,1]]]},{"h":"f4f9489e","q":[[0,"8,3",["Семена кунжута",0,1]]]}],"notes":{"h":"03a03a4e","q":[]},"intro":{"h":"a051e7bf","q":[]}},
  "О-41": {"i":"d7195cfc","e":"d7195cfc","steps":[{"h":"2a47a0eb","q":[[0,"160",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"47fd1600","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[1,"28",["Картофельный крахмал",0,0.8]],[2,"2",["Чеснок гранулированный",0,1]]]},{"h":"09ed3b3d","q":[[0,"180",["Апельсин, очищенный вес",0,1]],[1,"30",["Легкий соевый соус",0,1]],[2,"20",["Мед",0,1]],[3,"8",["Свежий корень имбиря",0,1]],[4,"7",["Картофельный крахмал",0,0.2]],[5,"50",["Вода питьевая",0,1]]]},{"h":"5bad5958","q":[[0,"15",["Оливковое масло для жарки",0,1]]]},{"h":"c18d9a45","q":[[0,"5",["Семена кунжута",0,1]]]}],"notes":{"h":"2ac914ab","q":[]},"intro":{"h":"559c4c11","q":[]}},
  "О-42": {"i":"bb1c0fea","e":"bb1c0fea","steps":[{"h":"2a47a0eb","q":[[0,"160",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"f31d8f61","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[1,"2",["Чеснок гранулированный",0,1]],[2,"8",["Свежий корень имбиря",0,1]]]},{"h":"b80ab51c","q":[[0,"50",["Арахисовая паста 100% без сахара",0,1]],[1,"30",["Легкий соевый соус",0,1]],[2,"20",["Лимонный сок (из свежего лимона)",0,1]],[3,"10",["Мед",0,1]],[4,"100",["Вода питьевая",0,1]]]},{"h":"2bb69039","q":[[0,"5",["Оливковое масло для жарки",0,1]]]},{"h":"302d118b","q":[]}],"notes":{"h":"699c4050","q":[]},"intro":{"h":"f04fd814","q":[]}},
  "О-43": {"i":"35064511","e":"35064511","steps":[{"h":"79add4b2","q":[[0,"550",["Картофель",0,1]],[2,"10",["Оливковое масло для жарки",0,0.5]]]},{"h":"0431bc5f","q":[[0,"150",["Томаты черри",0,1]],[1,"50",["Томатная паста",0,1]],[2,"2",["Итальянские травы",0,1]],[3,"2",["Чеснок гранулированный",0,1]]]},{"h":"61c9fe75","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[1,"2",["Соль",0,1]],[2,"1",["Черный молотый перец",0,1]],[3,"20",["Мука пшеничная",0,1]],[4,"50",["Яйца куриные С1",1,1]],[5,"50",["Панировочные сухари панко",0,1]]]},{"h":"e81590e7","q":[[0,"10",["Оливковое масло для жарки",0,0.5]],[2,"80",["Моцарелла для пиццы",0,1]],[3,"20",["Сыр пармезан",0,1]]]},{"h":"fa59adfa","q":[]}],"notes":{"h":"38f582a1","q":[]},"intro":{"h":"d28db8ed","q":[]}},
  "О-44": {"i":"cb13ce09","e":"cb13ce09","steps":[{"h":"7866d4bf","q":[[0,"815",["Картофель",0,1]],[1,"125",["Молоко УХТ 2.5%",0,1]],[2,"13",["Сливочное масло 82.5%",0,1]]]},{"h":"84bec9e9","q":[[0,"500",["Фарш из птицы (курица или индейка)",0,1]],[1,"3,8",["Чеснок гранулированный",0,1]],[2,"2,5",["Копченая паприка",0,1]],[3,"3,8",["Соль",0,1]],[4,"1,3",["Черный молотый перец",0,1]]]},{"h":"a277ef82","q":[[0,"6,3",["Оливковое масло для жарки",0,1]],[1,"100",["Вода питьевая",0,1]]]},{"h":"b103b75b","q":[[0,"125",["Сливки 20%",0,1]],[1,"50",["Сыр пармезан",0,1]]]}],"notes":{"h":"9091ff7b","q":[]},"intro":{"h":"b922d561","q":[]}},
  "О-45": {"i":"d0bf4ca7","e":"d0bf4ca7","steps":[{"h":"aca0299e","q":[[0,"150",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"6976ca49","q":[[0,"120",["Шпинат замороженный",0,1]],[1,"60",["Творожный сливочный сыр",0,1]],[2,"30",["Сыр пармезан",0,1]],[3,"2",["Чеснок гранулированный",0,1]]]},{"h":"3d4e0001","q":[[0,"440",["Филе грудки курицы или индейки, сырое",0,1]],[1,"2",["Соль",0,1]],[2,"1",["Черный молотый перец",0,1]]]},{"h":"752224f4","q":[[0,"10",["Оливковое масло для жарки",0,1]]]},{"h":"05dc9ed9","q":[]}],"notes":{"h":"6169b88d","q":[]},"intro":{"h":"25359c06","q":[]}},
  "О-46": {"i":"3c8e2ee7","e":"3c8e2ee7","steps":[{"h":"400c23e7","q":[[0,"195",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"93315faa","q":[[0,"555",["Перец сладкий свежий",0,1]],[1,"14",["Оливковое масло для жарки",0,1]],[2,"500",["Фарш из птицы (курица или индейка)",0,1]],[3,"2,8",["Чеснок гранулированный",0,1]],[4,"4,2",["Копченая паприка",0,1]],[5,"2,8",["Соль",0,1]],[6,"1,4",["Черный молотый перец",0,1]]]},{"h":"3a96e1e1","q":[[0,"42",["Томатная паста",0,0.6]]]},{"h":"afaf9def","q":[[0,"210",["Вода питьевая",0,1]],[1,"28",["Томатная паста",0,0.4]]]},{"h":"7d73dbee","q":[[0,"125",["Моцарелла для пиццы",0,1]]]}],"notes":{"h":"2a56ad32","q":[]},"intro":{"h":"a030c7b0","q":[]}},
  "О-47": {"i":"309296be","e":"309296be","steps":[{"h":"2a47a0eb","q":[[0,"160",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"b3b800ff","q":[[0,"240",["Замороженная стручковая фасоль",0,1]],[1,"4.95",["Оливковое масло для жарки",0,0.33]]]},{"h":"b32330fe","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[1,"10.05",["Оливковое масло для жарки",0,0.67]],[2,"3",["Чеснок гранулированный",0,1]],[3,"8",["Свежий корень имбиря",0,1]]]},{"h":"75f8fdb7","q":[[0,"35",["Легкий соевый соус",0,1]],[1,"15",["Мед",0,1]],[2,"10",["Картофельный крахмал",0,1]],[3,"60",["Вода питьевая",0,1]]]},{"h":"7b770462","q":[[0,"5",["Семена кунжута",0,1]]]}],"notes":{"h":"54bfffa0","q":[]},"intro":{"h":"80e04bda","q":[]}},
  "О-48": {"i":"5f59d76f","e":"5f59d76f","steps":[{"h":"2a47a0eb","q":[[0,"160",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"84fb9475","q":[[0,"400",["Филе грудки курицы или индейки, сырое",0,1]],[1,"3",["Чеснок гранулированный",0,1]],[2,"2",["Соль",0,1]],[3,"1",["Черный молотый перец",0,1]],[4,"10",["Оливковое масло для жарки",0,1]]]},{"h":"677d7a52","q":[[0,"120",["Шпинат замороженный",0,1]],[1,"100",["Сливки 20%",0,1]],[2,"60",["Вода питьевая",0,1]]]},{"h":"c6bf9407","q":[[0,"35",["Сыр пармезан",0,1]]]}],"notes":{"h":"f8091c70","q":[]},"intro":{"h":"41732ff8","q":[]}},
  "С-01": {"i":"d61056c7","e":"d61056c7","steps":[{"h":"61804135","q":[[0,"120",["Греческий йогурт",0,1]],[1,"15",["Лимонный сок (из свежего лимона)",0,1]],[2,"2",["Чеснок гранулированный",0,1]],[3,"1",["Соль",0,1]],[4,"1",["Черный молотый перец",0,1]]]},{"h":"71049841","q":[]}],"notes":{"h":"e7ca6fdd","q":[]},"intro":{"h":"c307b3c1","q":[]}},
  "С-02": {"i":"8203f578","e":"8203f578","steps":[{"h":"51e6ca2a","q":[[0,"40",["Огурцы маринованные",0,1]]]},{"h":"db3fb7a5","q":[[0,"80",["Греческий йогурт",0,1]],[1,"30",["Кетчуп",0,1]],[2,"10",["Горчица",0,1]]]}],"notes":{"h":"e7ca6fdd","q":[]},"intro":{"h":"d6c4509c","q":[]}},
  "С-03": {"i":"a7a6d243","e":"a7a6d243","steps":[{"h":"9785cf60","q":[[0,"100",["Греческий йогурт",0,1]],[1,"15",["Мед",0,1]],[2,"15",["Горчица",0,1]],[3,"10",["Лимонный сок (из свежего лимона)",0,1]]]},{"h":"1a0d2c29","q":[]}],"notes":{"h":"e7ca6fdd","q":[]},"intro":{"h":"923ad6b0","q":[]}},
  "С-04": {"i":"b92b5562","e":"b92b5562","steps":[{"h":"72520f4b","q":[[0,"120",["Греческий йогурт",0,1]],[1,"3",["Копченая паприка",0,1]],[2,"2",["Чеснок гранулированный",0,1]],[3,"10",["Лимонный сок (из свежего лимона)",0,1]],[4,"1",["Соль",0,1]]]},{"h":"65ba76b2","q":[]}],"notes":{"h":"e7ca6fdd","q":[]},"intro":{"h":"55ae58d6","q":[]}},
  "С-05": {"i":"f2cc951d","e":"f2cc951d","steps":[{"h":"b89406da","q":[[0,"12",["Паста кочудян",0,1]],[1,"10",["Лимонный сок (из свежего лимона)",0,1]],[2,"5",["Мед",0,1]]]},{"h":"62881698","q":[[0,"120",["Греческий йогурт",0,1]]]}],"notes":{"h":"68444483","q":[]},"intro":{"h":"e2e42cd3","q":[]}},
  "С-06": {"i":"4a13bb4c","e":"4a13bb4c","steps":[{"h":"7c7b1629","q":[[0,"50",["Творожный сливочный сыр",0,1]],[1,"100",["Греческий йогурт",0,1]]]},{"h":"4db48be4","q":[[0,"25",["Сыр пармезан",0,1]],[1,"2",["Чеснок гранулированный",0,1]],[2,"10",["Лимонный сок (из свежего лимона)",0,1]]]}],"notes":{"h":"e7ca6fdd","q":[]},"intro":{"h":"0b0830f6","q":[]}},
  "С-07": {"i":"a2ede111","e":"a2ede111","steps":[{"h":"1579e332","q":[[0,"120",["Греческий йогурт",0,1]],[1,"3",["Приправа карри",0,1]],[2,"10",["Лимонный сок (из свежего лимона)",0,1]],[3,"1",["Соль",0,1]],[4,"5",["Мед",0,1]]]},{"h":"61e67926","q":[]}],"notes":{"h":"e7ca6fdd","q":[]},"intro":{"h":"66bcd28d","q":[]}},
  "С-08": {"i":"5de8b803","e":"5de8b803","steps":[{"h":"9e66cf54","q":[[0,"10",["Картофельный крахмал",0,1]],[1,"160",["Молоко УХТ 2.5%",0,1]]]},{"h":"f8f30518","q":[]},{"h":"2f3a808c","q":[[0,"60",["Сыр чеддер",0,1]]]}],"notes":{"h":"32249a3e","q":[]},"intro":{"h":"885e0e90","q":[]}}
});
function quantityHash(s){
  let h=2166136261;
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;
  return h.toString(16).padStart(8,'0');
}
function quantityTokens(s){
  return [...String(s||'').matchAll(/\d+(?:[.,]\d+)?(?:\s*[-–—]\s*\d+(?:[.,]\d+)?)?/g)];
}
function quantityNumber(n){
  if(!Number.isFinite(n))return '';
  const d=Math.abs(n)<0.1?3:2;
  const x=Number(n.toFixed(d));
  return String(x===0&&n!==0?Number(n.toPrecision(3)):x).replace('.',',');
}
function quantityValue(raw,scale,whole=false){
  return String(raw).replace(/\d+(?:[.,]\d+)?/g,n=>{
    let x=Number(n.replace(',','.'))*scale;
    if(whole)x=Math.max(1,Math.round(x));
    return quantityNumber(x);
  });
}
const QUANTITY_FORMS=[
  [/^(яйц[ао]?|яиц)(?=$|[\s.,;:()!/?-])/iu,['яйцо','яйца','яиц']],
  [/^(ломтик(?:а|ов)?)(?=$|[\s.,;:()!/?-])/iu,['ломтик','ломтика','ломтиков']],
  [/^(зубчик(?:а|ов)?)(?=$|[\s.,;:()!/?-])/iu,['зубчик','зубчика','зубчиков']],
  [/^(шарик(?:а|ов)?)(?=$|[\s.,;:()!/?-])/iu,['шарик','шарика','шариков']],
  [/^(пластин(?:а|ы)?)(?=$|[\s.,;:()!/?-])/iu,['пластина','пластины','пластин']],
  [/^(пласт(?:а|ов)?)(?=$|[\s.,;:()!/?-])/iu,['пласт','пласта','пластов']],
  [/^(полоск(?:а|и|ок))(?=$|[\s.,;:()!/?-])/iu,['полоска','полоски','полосок']],
  [/^(стакан(?:а|ов)?|стаканам)(?=$|[\s.,;:()!/?-])/iu,['стакан','стакана','стаканов']],
  [/^(столов(?:ая|ые|ых) лож(?:ка|ки|ек))(?=$|[\s.,;:()!/?-])/iu,['столовая ложка','столовые ложки','столовых ложек']],
  [/^(стейк(?:а|ов)?)(?=$|[\s.,;:()!/?-])/iu,['стейк','стейка','стейков']],
  [/^(котлет(?:а|ы)?)(?=$|[\s.,;:()!/?-])/iu,['котлета','котлеты','котлет']],
  [/^(штук(?:а|и)?)(?=$|[\s.,;:()!/?-])/iu,['штука','штуки','штук']],
  [/^(част(?:ь|и|ей))(?=$|[\s.,;:()!/?-])/iu,['часть','части','частей']],
  [/^(куск(?:а|ов)?|кусок)(?=$|[\s.,;:()!/?-])/iu,['кусок','куска','кусков']],
  [/^(кубик(?:а|ов)?)(?=$|[\s.,;:()!/?-])/iu,['кубик','кубика','кубиков']],
  [/^(порци(?:я|и|й))(?=$|[\s.,;:()!/?-])/iu,['порция','порции','порций']],
  [/^(пакетик(?:а|ов)?)(?=$|[\s.,;:()!/?-])/iu,['пакетик','пакетика','пакетиков']],
  [/^(упаковк(?:а|и|ок)|упаковок)(?=$|[\s.,;:()!/?-])/iu,['упаковка','упаковки','упаковок']],
  [/^(щепотк(?:а|и)|щепоток)(?=$|[\s.,;:()!/?-])/iu,['щепотка','щепотки','щепоток']],
  [/^(печень(?:е|я|ий))(?=$|[\s.,;:()!/?-])/iu,['печенье','печенья','печений']],
  [/^(блин(?:а|ов)?)(?=$|[\s.,;:()!/?-])/iu,['блин','блина','блинов']]
];
function quantityNoun(n,forms){
  if(!Number.isInteger(n))return forms[1];
  const a=Math.abs(n)%100,b=a%10;
  return a>=11&&a<=14?forms[2]:b===1?forms[0]:b>=2&&b<=4?forms[1]:forms[2];
}
function quantityWithNoun(str,end,value,allowWhole=false){
  // Use correct case of the common counted ingredients. In phrases such as
  // "по 4 стаканам" preserve the dative form, handled separately below.
  const tail=str.slice(end),space=tail.match(/^\s+/)?.[0]||'';
  if(!space)return {text:value,end};
  const noun=tail.slice(space.length);
  const adjectiveCount=noun.match(/^(плоских стейков|плоских стейка|крупных кусков)(?=$|[\s.,;:()!/?-])/iu);
  if(adjectiveCount){
    const nums=quantityTokens(value),q=Number(String(nums[nums.length-1]?.[0]).split(/[-–—]/).pop().replace(',','.'));
    const steak=/стейк/.test(adjectiveCount[0]),forms=steak?['плоский стейк','плоских стейка','плоских стейков']:['крупный кусок','крупных куска','крупных кусков'];
    return {text:value+space+quantityNoun(q,forms),end:end+space.length+adjectiveCount[0].length};
  }
  for(const [pattern,forms] of QUANTITY_FORMS){
    const m=noun.match(pattern);if(!m)continue;
    const nums=quantityTokens(value),last=nums[nums.length-1]?.[0].split(/[-–—]/).pop();
    const q=Number(String(last).replace(',','.'));
    const word=m[0]==='стаканам'?(q===1?'стакану':'стаканам'):quantityNoun(q,forms);
    return {text:value+space+word,end:end+space.length+m[0].length};
  }
  return {text:value,end};
}
function scaledAmt(a,scale){
  // Ingredient strings contain quantities in grams, pieces and equivalent
  // parenthetical measures; only known quantity units are transformed.
  const s=String(a||'');if(scale===1)return s;
  if(!Number.isFinite(scale)||scale<=0)return s;
  const tokens=quantityTokens(s);let out=s,unscaled=false;
  for(let i=tokens.length-1;i>=0;i--){
    const t=tokens[i],end=t.index+t[0].length;
    const rest=s.slice(end);
    if(!/^\s*(?:кг|мл|г|л|шт\.?|ч\.\s*л\.|ст\.\s*л\.|ломтик(?:а|ов)?|зубчик(?:а|ов)?|шарик(?:а|ов)?|пласт(?:а|ов)?|полоск(?:а|и|ок)|пакетик(?:а|ов)?|упаковк(?:а|и|ок)|упаковок|печень(?:е|я|ий)|щепотк(?:а|и)|щепоток)(?=$|[\s.,;:()!/?-])/iu.test(rest)){
      // Layer count and bowl count describe the technique, not total amount.
      if(!/^\s*(?:слоя|слоёв|слоев|боул)(?=$|[\s.,;)])/iu.test(rest))unscaled=true;
      continue;
    }
    const v=quantityWithNoun(s,end,quantityValue(t[0],scale));
    out=out.slice(0,t.index)+v.text+out.slice(v.end);
  }
  // These packaging equivalents are true only for the base quantity.
  out=out.replace(/\((вся пачка|половинка луковицы|половина плитки|база на 1 боул|2-3 слоя)\)/gi,'(базово: $1)');
  if(unscaled&&!tokens.some(t=>/^\s*(?:г|мл|шт)(?=$|[\s.,;)])/.test(s.slice(t.index+t[0].length))))out+=' (базовое количество; проверь ×'+quantityNumber(scale)+')';
  return out;
}
function cookingScaledAmount(value,scale){return scaledAmt(value,scale);}
function ingredientQuantityKey(r){
  return quantityHash(JSON.stringify([r.portionsBase||1,(r.ingredients||[]).map(i=>[i.n,i.a])]));
}
const RECIPE_QUANTITY_RULES_58=Object.freeze({"З-38":{"i":"f0cd407b","e":"f0cd407b","steps":[{"h":"51f589ec","q":[]},{"h":"acf0b22a","q":[]},{"h":"c7b4d7c1","q":[]},{"h":"72270f43","q":[]},{"h":"032c44b7","q":[]}],"notes":{"h":"df447874","q":[]},"intro":{"h":"a5770ef3","q":[]}},"З-39":{"i":"3bed9793","e":"3bed9793","steps":[{"h":"56b5751a","q":[]},{"h":"becb6efa","q":[]},{"h":"c55d3e5a","q":[]},{"h":"eb3b3795","q":[]}],"notes":{"h":"d8af1f11","q":[]},"intro":{"h":"d78e8f88","q":[]}},"З-40":{"i":"9a441194","e":"9a441194","steps":[{"h":"51f589ec","q":[]},{"h":"cf5c08fb","q":[]},{"h":"e0e5f345","q":[]},{"h":"99caa43f","q":[]}],"notes":{"h":"1442ff80","q":[]},"intro":{"h":"af7c67e8","q":[]}},"З-41":{"i":"468befaa","e":"468befaa","steps":[{"h":"51f589ec","q":[]},{"h":"6b2ef4ea","q":[]},{"h":"c865a46f","q":[]},{"h":"842a2ffd","q":[]},{"h":"c4300070","q":[]}],"notes":{"h":"a17e440d","q":[]},"intro":{"h":"8a9422db","q":[]}},"З-42":{"i":"eeb497f3","e":"eeb497f3","steps":[{"h":"75e92083","q":[]},{"h":"9be1d085","q":[]},{"h":"da37bda3","q":[]},{"h":"e3276cc4","q":[]}],"notes":{"h":"67d67fba","q":[]},"intro":{"h":"1551ead3","q":[]}},"З-43":{"i":"844f2083","e":"844f2083","steps":[{"h":"651616fa","q":[]},{"h":"f256eb26","q":[]},{"h":"66b7fe85","q":[]}],"notes":{"h":"577d2333","q":[]},"intro":{"h":"d734a790","q":[]}},"З-44":{"i":"a7aff98b","e":"a7aff98b","steps":[{"h":"f1747b3f","q":[]},{"h":"2f5d79f7","q":[]},{"h":"0fdba653","q":[]}],"notes":{"h":"de9cc996","q":[]},"intro":{"h":"ae71258b","q":[]}},"З-45":{"i":"e67a36f8","e":"e67a36f8","steps":[{"h":"7ab807b1","q":[]},{"h":"e8d598fd","q":[]},{"h":"ee020cdd","q":[]},{"h":"6e6e0aa1","q":[]}],"notes":{"h":"08b2ef7a","q":[]},"intro":{"h":"1c2b929b","q":[]}},"З-46":{"i":"dbee7266","e":"dbee7266","steps":[{"h":"83302b63","q":[]},{"h":"72924797","q":[]},{"h":"45649dfd","q":[]},{"h":"00b253a6","q":[]}],"notes":{"h":"175aad1d","q":[]},"intro":{"h":"e71a16ee","q":[]}},"З-47":{"i":"81fc36c2","e":"81fc36c2","steps":[{"h":"93a3919b","q":[]},{"h":"3e7a3930","q":[]},{"h":"682de0c6","q":[]},{"h":"3ac279e8","q":[]}],"notes":{"h":"0f9823be","q":[]},"intro":{"h":"80fcf8bf","q":[]}},"З-48":{"i":"0e4b6235","e":"0e4b6235","steps":[{"h":"8af5b17e","q":[]},{"h":"688699b5","q":[]},{"h":"3ff117e6","q":[]},{"h":"341316e5","q":[]},{"h":"e63afa29","q":[]}],"notes":{"h":"c353fb17","q":[]},"intro":{"h":"342d9bb4","q":[]}},"З-49":{"i":"d26896f1","e":"d26896f1","steps":[{"h":"659dba92","q":[]},{"h":"948ba08c","q":[]},{"h":"8653732d","q":[]},{"h":"0efa6e70","q":[]}],"notes":{"h":"6046a560","q":[]},"intro":{"h":"1f70cb6f","q":[]}},"З-50":{"i":"fabf58c6","e":"fabf58c6","steps":[{"h":"8dd055d4","q":[]},{"h":"cf5ce27b","q":[]},{"h":"1885dcb0","q":[]},{"h":"9c56b702","q":[]}],"notes":{"h":"facdef10","q":[]},"intro":{"h":"9f9835b1","q":[]}},"З-51":{"i":"476a7d55","e":"476a7d55","steps":[{"h":"1df6bec4","q":[]},{"h":"f0142fba","q":[]},{"h":"b0188ed1","q":[]}],"notes":{"h":"5a9004c1","q":[]},"intro":{"h":"83e00b4d","q":[]}}});
const NOTES_58=Object.freeze({"З-01":"b4485460","О-01":"9b8a9a34","П-01":"2fe4bb39","П-02":"6fd6db78","П-03":"601a6d98","Г-01":"8ee30509","О-04":"656489ab","О-08":"d8b2c5c7","Г-02":"4db75031","Г-03":"73c03bbb","М-01":"38bb6bf4","М-03":"7205c511","Г-06":"7e8c38be","Д-06":"f51c710a","О-09":"aaad8dd6","О-10":"0bb22792","О-13":"387b33e1","О-14":"6135eb79","О-15":"526d2089","Г-08":"41c2593e","Г-11":"b53917e7","З-13":"429c55e2","П-07":"85e8751b","З-14":"48fd0108","П-09":"6679a1c1","П-10":"06a01072","М-06":"ff1660b1","О-19":"0f01b497","П-11":"3b0d5098","Г-13":"c7258373","З-17":"27616f04","З-18":"ad542258","Д-16":"6cfc559c","Д-17":"7b1e4ead"});
/* Составы на две порции. Только проверенные штатные рецепты.
   Локальные правки не участвуют в сборке. Выбор хранится отдельно от исходников. */
const OLD_DISH_HASHES = {"О-39":"9db0ea94","О-28":"b79a342b","О-31":"42f2964c","О-32":"e949bfd2","О-33":"fd03c5cc","О-38":"ef14d4dd","О-43":"ff9813fc","О-36":"bdeef5c1","О-37":"7b3f23a7","О-46":"72ac5c6d","З-41":"cbb7d488","Г-02":"abf5a3bd"};
const REVIEWED_59 = {"Г-02":"25808c7a","З-41":"cb87bb7e","О-28":"4fabb25c","О-30":"daa277b0","О-31":"ceba68ff","О-32":"fb04225b","О-33":"168f611a","О-36":"f31406d5","О-37":"d5459d17","О-38":"f399933d","О-39":"a3f906fe","О-43":"59ea7cea","О-46":"9aecf137","С-01":"f8f3c9b5","С-02":"dbc60446","С-03":"c841331f","С-04":"33d12eef","С-05":"f7e5e556","С-06":"ee8d4d86","С-07":"bf520361","С-08":"48f87dab","С-09":"d4650cc9","С-10":"d59b6815"};
const DRESSINGS = {
  'С-01':'Чесночно-лимонный', 'С-02':'Бургерный на йогурте', 'С-03':'Медово-горчичный',
  'С-04':'Копчёный на йогурте', 'С-05':'Сладко-острый с кочудяном',
  'С-09':'Томатный барбекю', 'С-10':'Горчично-огуречный', none:'Без соуса'
};
// Остаток КБЖУ на порцию после вычета исходного соуса. В тако огурцы остаются частью начинки.
const SERVING = {
  'О-39':{standard:'С-02',original:'Сырный с чеддером',base:[761.2,66.7,20.3,80.3],minutes:[45,30],options:['С-02','С-01','С-03','С-04','С-09','С-10','cheese','none']},
  'З-41':{standard:'cheese',original:'Сырный с чеддером',base:[261.2,4,10.8,36.9],minutes:[55,20],options:['cheese','С-02','С-01','С-10','С-09','none']},
  'О-36':{standard:'ton',original:'Тонкацу',base:[790,56.6,19.7,95.2],minutes:[35,26],options:['ton','С-03','С-05','С-09','С-02','none']},
  'О-30':{standard:'house',original:'Бургерный для тако',base:[735,75,25,51.9],minutes:[20,17],options:['house','С-04','С-03','С-09','С-01','none']},
  'О-32':{standard:'house',original:'Бургерный с огурцами',base:[932.8,80.2,28.8,87.8],minutes:[40,24],options:['house','С-01','С-03','С-04','С-09','С-10','none']}
};
const verifiedDishes=new Map(), variations=new Map();
function sourceRecipes(){return S.recipes||SEED.recipes;}
function variantName(r){
  const key=r?.sauceKey;
  if(!key||!Object.hasOwn(SERVING,r.num))return '';
  const [id,part]=key.split('/');
  return (DRESSINGS[id]||SERVING[r.num].original)+(part?' · 1/'+part:'');
}
function variantTitle(r){
  const name=variantName(r);
  return name?r.title+' · '+name:r.title;
}
function servingRecipe(num,key){
  const current=REC_BY_NUM[num];
  return current?.sauceKey&&variations.get(num)?.get(key)||current;
}
function forMeal(dish){return servingRecipe(dish.n,dish.sauce);}
function sameServing(a,b){return !!a&&!!b&&a.num===b.num&&(a.sauceKey||'')===(b.sauceKey||'');}
// Число коржей, размеры формы и выход зависят от технологии, а не только от веса.
// Время для фильтра задано по верхней границе, включая охлаждение.
const FESTIVE = {
  'Д-18':['11-15 ч','80-100 мин',8],
  'Д-19':['1 ч 30 мин','15 мин',2],
  'Д-20':['9-13 ч','35-45 мин',10],
  'Д-21':['1 ч 45 мин','30-40 мин',10],
  'Д-22':['2 ч 30 мин','25 мин',10],
  'Д-23':['3-4 ч','45-55 мин',10],
  'Д-24':['35-45 мин','15 мин',2],
  'Д-25':['2 ч 15 мин','35 мин',10]
};
function festiveRecipe(r){
  if(!r||r.custom||!Object.hasOwn(FESTIVE,r.num)||!Array.isArray(r.ingredients)||!Array.isArray(r.steps))return false;
  return r.portionsBase===FESTIVE[r.num][2]&&recipePhotoSignature(r)===RECIPE_PHOTOS[r.num].signature;
}
function dessertTimes(r,p){
  return r.num==='Д-18'&&p<=2?['9-13 ч','45-55 мин']:FESTIVE[r.num];
}
function dessertTimingHTML(r,p){
  const [total,active]=dessertTimes(r,p);
  return '<div class="recipe-timing"><div><small>Работа руками</small><strong>'+active+
    '</strong></div><div><small>До подачи</small><strong>'+total+'</strong></div></div>'+
    '<p class="timing-caption">Включены ожидание и охлаждение. Оценка для '+(r.num==='Д-18'&&p<=2?'двух пирожных':'базового объёма')+'. Дополнительные партии займут больше времени.</p>';
}
function dessertHint(r,p){
  const n=Math.max(1,Math.round(p)),runs=Math.ceil(p/10);
  const pieces=(count,forms)=>count+' '+quantityNoun(count,forms);
  const fraction=p!==n?' Для дробного выхода продукты пересчитаны по весу. Изделия лучше готовить целиком.':'';
  let msg='';
  switch(r.num){
    case 'Д-18':
      msg=p<6?pieces(n,['пирожное','пирожных','пирожных'])+' по 4 слоя.':
        pieces(n,['корж','коржа','коржей'])+' по 18-19 см. '+pieces(Math.ceil(n/10),['торт','торта','тортов'])+'.';
      break;
    case 'Д-19': msg=pieces(n,['стакан','стакана','стаканов'])+' по 180-220 мл.'; break;
    case 'Д-20': msg='Формы по 1,8 л · '+runs+' шт. Распредели поровну, оставь место под крышку. Для малой порции возьми стаканы.';break;
    case 'Д-21': msg=pieces(n,['формочка','формочки','формочек'])+' с дном 4 см.';break;
    case 'Д-22': msg='Площадь дна на весь объём около '+quantityNumber(40*p)+' см². Для формы 20 × 20 см заходов: '+runs+'. Держи слой около 2 см, при малой порции возьми меньшую форму.';break;
    case 'Д-23': msg=pieces(n,['булочка','булочки','булочек'])+'. До 10 за раз с зазорами 3-4 см. Если тесно, раздели на партии.';break;
    case 'Д-24': msg='Груши в один слой. При необходимости вари партиями.';break;
    case 'Д-25': msg=pieces(Math.round(p*2),['печенье','печенья','печений'])+'. По 10 на противень. Число заходов - '+Math.ceil(p/5)+'. Оставляй зазоры 5 см.';break;
  }
  const eggs=r.ingredients.find(i=>i.n==='Яйца куриные С1');
  const count=eggs?parseFloat(eggs.a)*p/r.portionsBase:0;
  if(count)msg+=' Размешай и отвесь '+quantityNumber(count*50)+' г яйца без скорлупы.';
  if(['Д-22','Д-23','Д-25'].includes(r.num)&&p!==r.portionsBase)msg+=' Время выпечки указано на один заход.';
  return '<div class="pkg-hint">'+esc(msg+fraction)+'</div>';
}
function dessertSteps(r,p,steps){
  const n=Math.max(1,Math.round(p));
  if(r.num==='Д-18'){
    steps[2]='Раздели тесто на равные части ('+n+' шт.), прикрой. Раскатывай по кругу 20-21 см, наколи вилкой. Сверь с плоским дном сковороды.';
    if(p<6){
      steps[2]+=' Если дно меньше 20 см, из каждой части сделай четыре маленьких коржа по 8-9 см.';
      steps[4]='Из каждого тёплого большого коржа вырежи стаканом 4 круга по 7,5 см, из маленького - один. Сначала наметь все кружки. Остуди, обрезки измельчи.';
      steps[5]='Собери пирожные по 4 коржа. На каждую прослойку положи около 18 г крема. Остатком обмажь верх и бока, покрой крошкой. Накрой и охлади 8-12 часов.';
    }else if(n>10)steps[5]='Распредели коржи поровну между тортами ('+Math.ceil(n/10)+' шт.), разница в один слой допустима. '+steps[5].replace('Собери торт на подложке','Собирай на отдельных подложках');
  }
  if(r.num==='Д-23'){
    const rolls=Math.ceil(n/10);
    const shape=rolls===1?'Раскатай прямоугольник '+(4*n)+' × 30 см.':
      'Раздели тесто на рулеты ('+rolls+' шт.). На каждую булочку отведи 4 см длины, глубина пласта 30 см. Всего нужно '+(4*n)+' см длины.';
    steps[2]=steps[2].replace('Раскатай прямоугольник 40 × 30 см.',shape);
  }
}

function verifiedDish(r){
  if(!r||r.custom||(!Object.hasOwn(REVIEWED_59,r.num)&&!Object.hasOwn(FESTIVE,r.num)))return null;
  const item=verifiedDishes.get(r.num+'|'+recipePhotoSignature(r));
  return item&&r.portionsBase===item.recipe.portionsBase?item:null;
}
// В этих строках меняется только масса. Минуты, толщина, температура и число слоёв постоянны.
function indexReviewed(r){
  const rule=(s='',fixed=false)=>({h:quantityHash(s),q:fixed?[]:quantityTokens(s).flatMap((t,i)=>
    /^\s*(г|мл)(?=[\s),.]|$)/u.test(s.slice(t.index+t[0].length))?[[i,t[0]]]:[])});
  const entry={i:ingredientQuantityKey(r),steps:r.steps.map((s,i)=>rule(s,r.num==='Д-21'||(r.num==='Д-25'&&i===2))),intro:rule(r.intro),notes:rule(r.notes)};
  verifiedDishes.set(r.num+'|'+recipePhotoSignature(r),{recipe:r,entry});
}
function assembleDish(r,key,source){
  const plan=SERVING[r.num],n=r.num;
  if(key===plan.standard)return {...r,sauceKey:key};
  const [id,part]=key.split('/'),share=1/Number(part||1);
  const cheese=id==='cheese',sauce=source.get(id),withSauce=id!=='none';
  const portion=cheese?[206.2,13,12.6,10.7]:sauce?['k','p','f','c'].map(k=>sauce.kbju[k]*share):[0,0,0,0];
  const [k,p,f,c]=plan.base.map((v,i)=>+(v+portion[i]).toFixed(1));
  const kbju={k,p,f,c,note:part?'В среднем с выбранным количеством соуса':'Оценка на порцию'};
  const add=cheese?10:sauce?5:0;
  let timeTotal=plan.minutes[0]+(n==='О-32'?0:add),timeActive=plan.minutes[1]+add;
  const out={...r,kbju,sauceKey:key,timeTotal,timeActive,timeText:timeTotal+' мин',
    tags:r.tags.slice(),ingredients:r.ingredients.map(i=>({...i})),steps:r.steps.slice()};
  if(cheese)out.tags.push('сливочный соус');
  const omit=(...names)=>{out.ingredients=out.ingredients.filter(i=>!names.includes(i.n));};
  const mix=cheese?'Разведи крахмал (13 г) в холодном молоке (200 г). Помешивая, нагрей в ковше до загустения. Сними с огня и понемногу вмешай тёртый чеддер (75 г). После добавления сыра не кипяти.':
    sauce?sauce.steps.join(' ').replace(/(\d+(?:[.,]\d+)?) г(?=\))/g,(_,g)=>quantityNumber(parseFloat(g.replace(',','.'))*share)+' г'):'';
  const steps=out.steps;
  if(n==='О-39'){
    omit('Греческий йогурт','Кетчуп','Горчица','Огурцы маринованные');
    out.inventory=r.inventory.replace(', пиала',cheese?', ковш, тёрка':withSauce?', пиала':'');
    out.notes=r.notes.split(' Соус держи')[0];
    steps.splice(4,2,...(mix?[mix]:[]),'Подай первую партию картофеля с частью фарша.'+(withSauce?' Соус подай отдельно.':'')+' Остальные дольки обжарь для следующих порций.');
  }else if(n==='З-41'){
    out.title='Хашбрауны из отварного картофеля';
    out.intro=r.intro.split(' В соусе')[0];
    out.inventory=r.inventory.replace(', ковш','')+(withSauce?', пиала':'');
    out.timeMorning=timeTotal-30;
    out.timeText='С вечера 30 мин · утром '+out.timeMorning+' мин';
    omit('Сыр чеддер','Молоко 3,2%');
    out.ingredients.find(i=>i.n==='Картофельный крахмал').a='10,67 г';
    out.notes=r.notes.replace('Соус уже учтён в расчёте. ','');
    steps[1]=steps[1].replace('две трети крахмала','крахмал (10,67 г)');
    steps.splice(3,2,...(mix?[mix]:[]));
  }else if(n==='О-36'){
    out.title='Чикен кацу с рисом';
    out.intro='Хрустящее филе в панко с рисом.';
    out.notes=r.notes.slice(r.notes.indexOf('Это домашняя'));
    omit('Соус тонкацу');
    steps[4]=steps[4].split(' Соус тонкацу')[0];
    if(mix){steps.splice(1,0,mix);out.inventory+=', пиала';}
  }else{
    omit('Греческий йогурт','Кетчуп','Горчица');
    out.notes=r.notes.split(' КБЖУ')[0];
    if(n==='О-30'){
      out.intro='Тонкий слой фарша на тортилье, чеддер и маринованный огурец.';
      steps[0]='Мелко нарежь маринованные огурцы (100 г) для начинки.'+(mix?' '+mix:'');
      steps[3]=steps[3].replace('оставшиеся огурцы и соус','огурцы'+(mix?' и соус':''));
      if(!mix)out.notes=out.notes.replace('Соус держи отдельно от сырого фарша. ','');
    }else{
      out.intro='Тонкие котлеты из птицы с чеддером и картофельными дольками.';
      omit('Огурцы маринованные');
      steps.splice(1,1,...(mix?['Пока картофель варится, приготовь соус. '+mix]:[]));
      if(!mix)steps[steps.length-1]=steps.at(-1).replace('с соусом и котлетами','с котлетами');
      else out.inventory+=', пиала';
    }
  }
  // Одинаковые приправы показываются одной строкой. Доли для фарша и соуса заданы в шагах.
  const sides=cheese?[{n:'Сыр чеддер',a:'75 г'},{n:'Молоко УХТ 2.5%',a:'200 г'},{n:'Картофельный крахмал',a:'13 г'}]:sauce?.ingredients||[];
  for(const i of sides){
    const same=out.ingredients.find(x=>x.n===i.n);
    const a=quantityNumber((same?weightGrams(same.a):0)+weightGrams(i.a)*share)+' г';
    if(same)same.a=a;else out.ingredients.push({n:i.n,a});
  }
  if(mix)out.notes+=cheese?' Сырный соус готовь перед подачей.':' Соус приготовь отдельно перед подачей.';
  out.audit57={status:'recalculated',edition:'5.9',estimated:sides.map(i=>i.n),missing:[],omitted:[],
    flags:['Из оценки блюда вычтен исходный соус и учтён выбранный вариант. При частичной подаче указано среднее по всему блюду.']};
  return out;
}
function registerServings(){
  for(const r of SEED.recipes)if(festiveRecipe(r)){
    // Масса на одну конфету и одно печенье не меняется вместе с числом порций.
    indexReviewed(r);
  }
  const source=new Map(SEED.recipes.filter(r=>Object.hasOwn(REVIEWED_59,r.num)&&recipeSeedHash(r)===REVIEWED_59[r.num]).map(r=>[r.num,r]));
  for(const r of source.values()){
    const plan=SERVING[r.num];
    if(!plan){
      if(Object.hasOwn(OLD_DISH_HASHES,r.num)||['С-09','С-10'].includes(r.num))indexReviewed(r);
      continue;
    }
    const group=new Map();
    for(const id of plan.options){
      if(id.startsWith('С-')&&!source.has(id))continue;
      for(const div of (id.startsWith('С-')?[1,2,4]:[1])){
        const key=div===1?id:id+'/'+div;
        const dish=assembleDish(r,key,source);
        indexReviewed(dish);
        group.set(key,dish);
      }
    }
    variations.set(r.num,group);
  }
}
function selectedServing(r){
  if(Object.hasOwn(r,'sauceKey')){r={...r};delete r.sauceKey;}
  const group=variations.get(r.num);
  if(!group||r.custom||recipeSeedHash(r)!==REVIEWED_59[r.num])return r;
  return group.get(S.sauces[r.num])||group.get(SERVING[r.num].standard)||r;
}

function reviewedQuantityRule(r){
  const known=verifiedDish(r);if(known)return known.entry;
  if(!r||!Array.isArray(r.ingredients))return null;
  const key=ingredientQuantityKey(r);
  for(const table of [RECIPE_QUANTITY_RULES_58,RECIPE_QUANTITY_RULES,RECIPE_QUANTITY_RULES_54]){
    const entry=Object.prototype.hasOwnProperty.call(table,r.num)?table[r.num]:null;
    if(entry&&(key===entry.i||key===entry.e))return entry;
  }
  return null;
}
function reviewedLine(r,entry,kind,index,source,p){
  const scale=p/(r.portionsBase||1),s=String(source||'');
  if(kind==='notes' && NOTES_58[r.num]===quantityHash(s))return {text:s,reviewed:true};
  let rule=kind==='steps'?entry?.steps[index]:entry?.[kind];
  // Reordering unchanged steps is safe; never apply a rule to altered text.
  if(kind==='steps'&&entry&&(!rule||rule.h!==quantityHash(s))){const original=entry.steps.findIndex(x=>x.h===quantityHash(s));rule=entry.steps[original];if(original>=0)index=original;}
  if(!rule||rule.h!==quantityHash(s))return {text:explicitQuantityMarkers(r,s,scale),reviewed:false};
  const ts=quantityTokens(s);
  if(rule.q.some(([i,raw])=>!ts[i]||ts[i][0]!==raw))return {text:explicitQuantityMarkers(r,s,scale),reviewed:false};
  if(scale===1)return {text:refineReviewedQuantityText(r,kind,index,s,scale,p),reviewed:true};
  let out=s;
  for(const [i,raw,ref] of rule.q.slice().reverse()){
    const t=ts[i],end=t.index+raw.length,tail=s.slice(end);
    let value;
    if(ref){
      const ing=r.ingredients.find(x=>x.n===ref[0]),m=ing&&quantityTokens(ing.a)[ref[1]];
      if(m&&!/[-–—]/.test(m[0]))value=quantityNumber(Number(m[0].replace(',','.'))*ref[2]*scale);
    }
    // Output counts are approximate whole pieces, but actual ingredient
    // measures (eggs, sheets, spoons) can be fractional.
    const whole=/^\s*(?:стейк|плоских стейк|котлет|штук|пластин|част|кус[ко]|крупных куск|стакан|блин)/iu.test(tail);
    if(value===undefined)value=quantityValue(raw,scale,whole);
    // Whole-volume nutrition lines use the same per-portion KBJU source
    // as the calculator, not an independently rounded old total.
    if(kind==='notes'){
      const macro=reviewedNoteMacro(r.num,i);
      if(macro){
        const src=macro.alt?r.kbjuAlt:r.kbju;
        if(src&&Number.isFinite(src[macro.key]))value=quantityNumber(src[macro.key]*p*(macro.fraction||1));
      }
    }
    const v=quantityWithNoun(s,end,value);
    out=out.slice(0,t.index)+v.text+out.slice(v.end);
  }
  return {text:refineReviewedQuantityText(r,kind,index,out,scale,p),reviewed:true};
}
function reviewedNoteMacro(id,index){
  if(id==='О-01'&&index>=2&&index<=5)return {key:['k','p','f','c'][index-2],fraction:.6};
  if(id==='Д-17'&&index>=1&&index<=8)return {key:['k','p','f','c'][(index-1)%4],alt:index>=5};
  if(['П-01','П-02','П-03','О-08','З-13','П-07','П-09','П-10','О-19','П-11','Г-13','З-17','З-18','Д-16'].includes(id)&&index>=1&&index<=4)return {key:['k','p','f','c'][index-1]};
  return null;
}
function explicitQuantityMarkers(r,s,scale){
  return s.replace(/\{\{кол:([^{}\n]+)\}\}/g,(_,a)=>scaledAmt(a.trim(),scale))
    .replace(/\{\{инг:([^{}\n]+)\}\}/g,(_,name)=>{
      const ing=(r.ingredients||[]).find(i=>i.n===name.trim());
      return ing?scaledAmt(ing.a,scale):'['+name.trim()+': проверь ингредиент]';
    });
}
function refineReviewedQuantityText(r,kind,i,s,scale,p){
  const id=r.num;
  const total=(n)=>quantityNumber(n*scale);
  if(kind==='steps'){
    if(id==='Д-04'&&i===2)s=s.replace('примерно по 10 г на половинку','распредели по всем половинкам (всего '+total(40)+' г)');
    if(id==='З-06'&&i===3&&scale!==1)s=s.replace('три углубления ложкой','по углублению ложкой на каждое яйцо');
    if(id==='З-13'&&i===3&&scale!==1)s=s.replace('пополам на 2 сухие, плотные порции','на нужное число порций');
    if(id==='З-18'&&i===4&&scale!==1)s=s.replace('разрежь пополам','раздели на порции');
    if(id==='З-07'&&i===4&&scale!==1)s=s.replace(/свою порцию смажь ([\d.,]+) г арахисовой пасты/,'распредели по тостам арахисовую пасту (всего $1 г)').replace('для гостей сразу положи 2-3 дольки Kinder','на каждую гостевую порцию положи 2-3 дольки Kinder');
    if(id==='З-16'&&i===3&&scale!==1)s=s.replace(/посыпь половину ([\d.,]+) г натертой гауды/,'посыпь половину каждой лепёшки натёртой гаудой (всего $1 г)');
    if(id==='О-06'&&i===0&&scale!==1)s=s.replace('75 г сухого на порцию','75 г сухого на порцию (всего '+quantityNumber(75*p)+' г)');
    if(id==='Г-07'&&i===0&&scale!==1)s=s.replace('полстакана крахмалистой воды от варки','крахмалистую воду от варки с запасом (для соуса нужно '+total(70)+' мл)');
    if(id==='Г-07'&&i===1&&scale!==1)s=s.replace('целиком и прогрей его','целиком и прогрей чеснок').replace('ВЫБРОСИ зубчик','ВЫБРОСИ чеснок');
    if(id==='П-03'&&i===2&&scale!==1)s=s.replace('Сформируй из двух плотных листов фольги две открытые лодочки','Сформируй нужное количество открытых лодочек из плотной фольги');
    if(id==='П-07'&&i===4&&scale!==1)s=s.replace('на 3 ровных порционных','на нужное число порционных');
    if(id==='Д-12'&&i===1&&scale!==1)s=s.replace('Разрежь квадратный пласт теста ножом на 4 равных квадрата','Разрежь тесто на порционные квадраты (4 квадрата на целый пласт)');
    // The total supplement amount in a recipe is not a personal daily dose.
    // Keep individual dosing separate when the batch volume changes.
    if(scale!==1&&/г креатина/i.test(s)){
      s=s.replace(/\s+и\s+[\d.,]+\s*г креатина/gi,'').replace(/,\s*[\d.,]+\s*г креатина\s+и\s+/gi,' и ').replace(/[\d.,]+\s*г креатина,?\s*/gi,'');
      s+=' Креатин добавляй отдельно в личную порцию по индивидуальной дозировке.';
    }
  }
  if(kind==='notes'&&scale!==1){
    if(id==='О-01')s=s.replace('Распределение порций 60/40: твоя тарелка даст около','При распределении всего объёма 60/40 доля 60% даст около').replace('г углеводов.','г углеводов (это доля всего объёма, а не обязательно одна порция).');
    if(id==='Д-03')s=s.replace('Половинная порция:','Половина выбранного объёма:');
    if(id==='П-11')s=s.replace('Весь объем ровно помещается','Базовый объём ровно помещается').replace(' и легко делится лопаткой на 3 контейнера','; выбранный объём при необходимости готовь партиями и раздели на нужное число контейнеров');
  }
  if(kind==='intro'&&scale!==1){
    if(id==='П-01')s=s.replace('пакетная сборка на 3 ужина','пакетная сборка (базово на 3 ужина)');
    if(id==='П-02')s=s.replace('пакетная запеканка на 3 порции','пакетная запеканка (базово на 3 порции)');
    if(id==='П-07')s=s.replace('на 3 большие порции','(базово на 3 большие порции)');
    if(id==='П-10')s=s.replace('на 3 большие порции','(базово на 3 большие порции)');
    if(id==='О-08')s=s.replace('Вся пачка филе','Выбранное количество филе');
  }
  return s;
}
function scaledRecipeInstructions(r,p){
  const entry=reviewedQuantityRule(r),scale=p/(r.portionsBase||1);
  const stepResults=r.steps.map((s,i)=>reviewedLine(r,entry,'steps',i,s,p));
  const notes=reviewedLine(r,entry,'notes',0,r.notes,p),intro=reviewedLine(r,entry,'intro',0,r.intro,p);
  const needsReview=scale!==1&&(!stepResults.every(x=>x.reviewed)||!notes.reviewed&&!!r.notes);
  let warning='';
  if(needsReview)warning='В изменённых или пользовательских строках без явных привязок количества остаются базовыми. Сверяй их со списком ингредиентов. В редакторе можно указать {{кол:350 мл}} или {{инг:точное название ингредиента}}.';
  else if(scale!==1&&verifiedDish(r))warning='';
  else if(scale!==1)warning='Количества пересчитаны; время, температура, размеры посуды и пропорции на одну порцию сохранены. При большом объёме готовь партиями и проверяй готовность.';
  if(scale!==1&&(r.ingredients||[]).some(i=>/креатин/i.test(i.n)))warning+=(warning?' ':'')+'Креатин в списке - расчёт на весь объём, а не личная дневная доза. Добавляй его отдельно, не увеличивая индивидуальную дозировку.';
  const newMacros=r.audit57?.status==='recalculated'||String(r.kbjuNote||'').startsWith('Оценка 5.7');
  const noteText=newMacros?notes.text.replace(/фарш птицы 7%/g,'фарш индейки (оценка по этикетке)'):notes.text;
  const steps=stepResults.map(x=>x.text);
  if(festiveRecipe(r)){
    dessertSteps(r,p,steps);
  }
  panStepHint(r,p,steps);
  return {steps,notes:noteText,intro:intro.text,warning};
}


/* ---------- 5.5: packaging, stage capacity and preferences ---------- */
const RECIPE_QUANTITY_RULES_54=Object.freeze({"О-02":{"i":"f3a47b76","e":"f3a47b76","steps":[{"h":"b3bbc1b5","q":[[1,"200",["Макароны из твердых сортов, сухой вес",0,1]],[3,"100"]]},{"h":"e8bfbb82","q":[[1,"15",["Оливковое масло для жарки",0,1]],[2,"450",["Фарш из птицы (курица или индейка)",0,1]]]},{"h":"bca451a6","q":[[0,"40",["Томатная паста",0,1]],[1,"15",["Горчица",0,1]],[2,"100"]]},{"h":"4ddabd39","q":[[0,"60"]]},{"h":"eb2c7e23","q":[[0,"10",["Оливковое масло для салатов",0,1]]]}],"notes":{"h":"dc5ee42c","q":[]},"intro":{"h":"19603d53","q":[]}},"П-08":{"i":"3b295571","e":"3b295571","steps":[{"h":"c1d01f24","q":[]},{"h":"89d6173f","q":[[0,"400"],[1,"10-12"]]},{"h":"95773396","q":[]},{"h":"b15c5525","q":[[1,"150"]]},{"h":"082f3f54","q":[]}],"notes":{"h":"ff820d89","q":[]},"intro":{"h":"416f4f8b","q":[]}},"О-25":{"i":"eb7f0682","e":"eb7f0682","steps":[{"h":"6156df2c","q":[[0,"120",["Томаты черри",0,1]],[1,"100",["Греческий йогурт",0,1]],[2,"20",["Кетчуп",0,1]],[3,"3",["Копченая паприка",0,1]],[4,"3",["Чеснок гранулированный",0,1]],[5,"2",["Соль",0,1]],[6,"1",["Черный молотый перец",0,1]]]},{"h":"1a241633","q":[[0,"5",["Оливковое масло для жарки",0,1]],[1,"400",["Фарш из птицы (курица или индейка)",0,1]]]},{"h":"de7ec89b","q":[[0,"40",["Сыр чеддер",0,1]],[1,"200",["Лаваш армянский листовой",0,1]]]},{"h":"30363c2f","q":[]}],"notes":{"h":"65a3be8b","q":[]},"intro":{"h":"fef17a60","q":[]}},"О-29":{"i":"6c6f8b6a","e":"6c6f8b6a","steps":[{"h":"33a14fc2","q":[[0,"110",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"5d2df8a5","q":[[0,"5",["Оливковое масло для жарки",0,1]],[1,"360",["Фарш из птицы (курица или индейка)",0,1]],[2,"3",["Копченая паприка",0,1]],[3,"2",["Чеснок гранулированный",0,1]],[4,"2",["Зира",0,1]],[5,"2",["Соль",0,1]],[6,"1",["Черный молотый перец",0,1]],[7,"30",["Томатная паста",0,1]]]},{"h":"0c9d429c","q":[[0,"80",["Замороженная кукуруза",0,1]]]},{"h":"6d982748","q":[[0,"180",["Лепешки пшеничные (тортильи)",0,1]],[1,"80",["Греческий йогурт",0,1]],[2,"40",["Сыр чеддер",0,1]]]}],"notes":{"h":"4854ed5a","q":[]},"intro":{"h":"e908bb34","q":[]}},"О-30":{"i":"8c063b0b","e":"8c063b0b","steps":[{"h":"65eb4bc8","q":[[0,"80",["Огурцы маринованные",0,1]],[1,"80",["Греческий йогурт",0,1]],[2,"30",["Кетчуп",0,1]],[3,"10",["Горчица",0,1]]]},{"h":"772df702","q":[[0,"400",["Фарш из птицы (курица или индейка)",0,1]],[1,"2",["Чеснок гранулированный",0,1]],[2,"2",["Соль",0,1]],[3,"1",["Черный молотый перец",0,1]],[4,"200",["Лепешки пшеничные (тортильи)",0,1]]]},{"h":"1e6ba684","q":[[0,"5",["Оливковое масло для жарки",0,1]]]},{"h":"92371af1","q":[[0,"60",["Сыр чеддер",0,1]]]}],"notes":{"h":"a31d98d5","q":[]},"intro":{"h":"c6325641","q":[]}},"О-32":{"i":"c37453a4","e":"c37453a4","steps":[{"h":"ef8cf267","q":[[0,"300",["Картофель",0,1]],[2,"10",["Оливковое масло для жарки",0,0.6666666666666666]]]},{"h":"8141ce02","q":[[0,"80",["Греческий йогурт",0,1]],[1,"30",["Кетчуп",0,1]],[2,"10",["Горчица",0,1]],[3,"80",["Огурцы маринованные",0,1]]]},{"h":"a7ed6a34","q":[[0,"400",["Фарш из птицы (курица или индейка)",0,1]],[1,"2",["Чеснок гранулированный",0,1]],[2,"2",["Копченая паприка",0,1]],[3,"2",["Соль",0,1]],[4,"1",["Черный молотый перец",0,1]]]},{"h":"cc505e32","q":[[0,"5",["Оливковое масло для жарки",0,0.3333333333333333]],[2,"60",["Сыр чеддер",0,1]]]},{"h":"7952518d","q":[[0,"180",["Булочки для бургеров",0,1]]]}],"notes":{"h":"6077f565","q":[]},"intro":{"h":"f05a4c2c","q":[]}},"О-35":{"i":"bdf64b96","e":"bdf64b96","steps":[{"h":"97862acb","q":[[0,"200",["Мука пшеничная",0,1]],[1,"6",["Разрыхлитель теста",0,1]],[2,"2",["Соль",0,1]],[3,"160",["Греческий йогурт",0,1]]]},{"h":"2fa8b02e","q":[[0,"5",["Оливковое масло для жарки",0,0.5]],[1,"350",["Фарш из птицы (курица или индейка)",0,1]],[3,"3",["Копченая паприка",0,1]],[4,"2",["Чеснок гранулированный",0,1]],[5,"1",["Черный молотый перец",0,1]]]},{"h":"cfdbe35d","q":[[0,"5",["Оливковое масло для жарки",0,0.5]]]},{"h":"bb85af65","q":[[0,"40",["Томатная паста",0,1]],[1,"100",["Томаты черри",0,1]],[2,"80",["Сыр чеддер",0,1]],[3,"2",["Итальянские травы",0,1]]]},{"h":"9c63e551","q":[]}],"notes":{"h":"2c129a72","q":[]},"intro":{"h":"6c104d39","q":[]}},"О-39":{"i":"28ae514d","e":"28ae514d","steps":[{"h":"35d9fe1e","q":[[0,"650",["Картофель",0,1]],[2,"15",["Оливковое масло для жарки",0,0.75]]]},{"h":"26222bad","q":[[0,"5",["Оливковое масло для жарки",0,0.25]],[1,"400",["Фарш из птицы (курица или индейка)",0,1]],[2,"3",["Копченая паприка",0,1]],[3,"2",["Чеснок гранулированный",0,1]],[4,"2",["Соль",0,1]],[5,"1",["Черный молотый перец",0,1]],[6,"100",["Замороженная кукуруза",0,1]]]},{"h":"3551fe6c","q":[[0,"10",["Картофельный крахмал",0,1]],[1,"160",["Молоко УХТ 2.5%",0,1]],[2,"60",["Сыр чеддер",0,1]]]},{"h":"6c9685f7","q":[]}],"notes":{"h":"56a011e4","q":[]},"intro":{"h":"1fd2d5aa","q":[]}},"О-40":{"i":"d3446d8d","e":"d3446d8d","steps":[{"h":"2a47a0eb","q":[[0,"160",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"49acc927","q":[[0,"30",["Легкий соевый соус",0,1]],[1,"20",["Паста кочудян",0,1]],[2,"15",["Мед",0,1]],[3,"8",["Свежий корень имбиря",0,1]],[4,"40",["Вода питьевая",0,1]]]},{"h":"5e8ce366","q":[[0,"7",["Оливковое масло для жарки",0,0.7]],[1,"360",["Фарш из птицы (курица или индейка)",0,1]]]},{"h":"5b1822b1","q":[[0,"3",["Оливковое масло для жарки",0,0.3]],[1,"100",["Яйца куриные С1",1,1]],[2,"120",["Огурцы гладкие",0,1]]]},{"h":"138c1205","q":[[0,"6",["Семена кунжута",0,1]]]}],"notes":{"h":"4cb6437f","q":[]},"intro":{"h":"a051e7bf","q":[]}},"О-44":{"i":"cce69a02","e":"cce69a02","steps":[{"h":"ae75a3c0","q":[[0,"650",["Картофель",0,1]],[1,"100",["Молоко УХТ 2.5%",0,1]],[2,"10",["Сливочное масло 82.5%",0,1]]]},{"h":"f61a15b8","q":[[0,"400",["Фарш из птицы (курица или индейка)",0,1]],[1,"3",["Чеснок гранулированный",0,1]],[2,"2",["Копченая паприка",0,1]],[3,"3",["Соль",0,1]],[4,"1",["Черный молотый перец",0,1]]]},{"h":"5eb260bd","q":[[0,"5",["Оливковое масло для жарки",0,1]],[1,"80",["Вода питьевая",0,1]]]},{"h":"cb2176ff","q":[[0,"100",["Сливки 20%",0,1]],[1,"40",["Сыр пармезан",0,1]]]}],"notes":{"h":"cced4d95","q":[]},"intro":{"h":"b922d561","q":[]}},"О-46":{"i":"9c545c4f","e":"9c545c4f","steps":[{"h":"83d39c3d","q":[[0,"140",["Рис круглозерный или жасмин, сухой вес",0,1]]]},{"h":"0b3be8f0","q":[[0,"400",["Перец сладкий свежий",0,1]],[1,"10",["Оливковое масло для жарки",0,1]],[2,"360",["Фарш из птицы (курица или индейка)",0,1]],[3,"2",["Чеснок гранулированный",0,1]],[4,"3",["Копченая паприка",0,1]],[5,"2",["Соль",0,1]],[6,"1",["Черный молотый перец",0,1]]]},{"h":"8fe1a384","q":[[0,"30",["Томатная паста",0,0.6]]]},{"h":"a3baa00a","q":[[0,"150",["Вода питьевая",0,1]],[1,"20",["Томатная паста",0,0.4]]]},{"h":"2f3a8165","q":[[0,"90",["Моцарелла для пиццы",0,1]]]}],"notes":{"h":"b7d9688e","q":[]},"intro":{"h":"a030c7b0","q":[]}}});
const SEED_54_HASHES=Object.freeze({"З-01":"fbb7b351","З-02":"28a5cdcb","З-03":"c798ec4e","З-04":"1b8a2b23","З-05":"962651ab","З-06":"b659fa54","О-01":"dda6cd60","О-02":"b7f480b5","О-03":"f88c476d","П-01":"a912d368","П-02":"a8d0a741","П-03":"3ffcafbd","П-04":"c26385c8","П-05":"2a2e7300","Г-01":"11442083","З-07":"d51c8c9e","О-04":"e78b363c","О-08":"604874e0","Д-01":"17b761aa","З-08":"f7d959c2","О-05":"7cdcda9a","О-06":"eea76033","О-07":"2e95440c","Г-02":"267eb6e2","Г-03":"45b417a3","Г-04":"75946e70","М-01":"1358f4e0","М-02":"1b343bf0","М-03":"e56ac784","М-04":"ecd64fab","Д-02":"9e8a3e92","Д-03":"5656e83f","Д-04":"f3632996","Д-05":"aa415411","З-09":"b6ca23e6","З-10":"25d153c6","З-11":"ad5b3884","З-12":"ab34a824","Г-05":"bbfe6549","Г-06":"57ec3653","П-06":"92369a8a","Д-06":"509ed59b","Д-07":"9335ae4d","Д-08":"d2ed45c8","О-09":"c9a985fc","О-10":"42222109","О-11":"bab3a191","О-12":"c7abf24f","О-13":"4cca7722","О-14":"a922891a","О-15":"35b3b5a3","Г-07":"41d03e7a","Г-08":"fb530684","Г-09":"4a9904c9","Г-10":"0951f184","Г-11":"140345b5","М-05":"df063641","З-13":"ab0c9d1b","Д-09":"5c576e95","Д-10":"a136a3fa","Д-11":"c03620f2","П-07":"29824e99","П-08":"ec33639b","З-14":"b899631f","З-15":"920bd267","О-16":"87aed89e","О-17":"03e1f059","О-18":"549141bd","П-09":"7a1c7e48","П-10":"69215533","Г-12":"79e387d4","М-06":"68658e76","Д-12":"05565723","Д-13":"9bb03ee8","Д-14":"24ccc557","Д-15":"4294ea5a","З-16":"7402caf8","О-19":"36623ece","П-11":"8e7a3056","Г-13":"99f4dadf","З-17":"cfb08412","З-18":"2821dbd6","Д-16":"dbe1c6b3","Д-17":"d4edc5a1","З-19":"0f6164c1","З-20":"ffc87b5f","З-21":"1fe9a219","З-22":"03845c70","З-23":"d9062562","З-24":"654b5294","З-25":"c0766067","З-26":"12461884","З-27":"cdc22d97","З-28":"1840c155","З-29":"470d0354","З-30":"835abbbf","З-31":"98b4acd1","З-32":"83a7becb","З-33":"e9bb2fff","З-34":"9150720f","О-20":"35bfa7f6","О-21":"f1e498cc","О-22":"1ff5a014","Г-14":"dc215652","Г-15":"c5012873","З-35":"d2498985","З-36":"b334a74d","З-37":"568b9e33","Г-16":"85d836dd","О-23":"2ea512c8","О-24":"483c8286","О-25":"c0d17636","О-26":"74029287","О-27":"c3d3f4a7","О-28":"c1d7aaa3","О-29":"31cd5f00","О-30":"632434c7","О-31":"8ab96528","О-32":"5bcf5b1d","О-33":"fbb3b0f2","О-34":"7a94bdc3","О-35":"81857cc3","О-36":"20b3f190","О-37":"3afccbbc","О-38":"30ab87e6","О-39":"0e719ff1","О-40":"634600cf","О-41":"74f7588e","О-42":"c3f467e2","О-43":"f2897efe","О-44":"30d74694","О-45":"32bb0fb3","О-46":"dbac829a","О-47":"d297ecdd","О-48":"c5a5f6ea","С-01":"013ceebe","С-02":"ccc57b6c","С-03":"068d6042","С-04":"be2c01ad","С-05":"31479efe","С-06":"e893e3da","С-07":"afcd88a2","С-08":"dd2d7e07"});
const SEED_55_HASHES=Object.freeze({"З-01":"fbb7b351","З-02":"28a5cdcb","З-03":"c798ec4e","З-04":"1b8a2b23","З-05":"962651ab","З-06":"b659fa54","О-01":"dda6cd60","О-02":"e9bc6206","О-03":"f88c476d","П-01":"a912d368","П-02":"a8d0a741","П-03":"3ffcafbd","П-04":"c26385c8","П-05":"2a2e7300","Г-01":"11442083","З-07":"d51c8c9e","О-04":"e78b363c","О-08":"604874e0","Д-01":"17b761aa","З-08":"f7d959c2","О-05":"7cdcda9a","О-06":"eea76033","О-07":"2e95440c","Г-02":"267eb6e2","Г-03":"45b417a3","Г-04":"75946e70","М-01":"1358f4e0","М-02":"1b343bf0","М-03":"e56ac784","М-04":"ecd64fab","Д-02":"9e8a3e92","Д-03":"5656e83f","Д-04":"f3632996","Д-05":"aa415411","З-09":"b6ca23e6","З-10":"25d153c6","З-11":"ad5b3884","З-12":"ab34a824","Г-05":"bbfe6549","Г-06":"57ec3653","П-06":"92369a8a","Д-06":"509ed59b","Д-07":"9335ae4d","Д-08":"d2ed45c8","О-09":"c9a985fc","О-10":"42222109","О-11":"bab3a191","О-12":"c7abf24f","О-13":"4cca7722","О-14":"a922891a","О-15":"35b3b5a3","Г-07":"41d03e7a","Г-08":"fb530684","Г-09":"4a9904c9","Г-10":"0951f184","Г-11":"140345b5","М-05":"df063641","З-13":"ab0c9d1b","Д-09":"5c576e95","Д-10":"a136a3fa","Д-11":"c03620f2","П-07":"29824e99","П-08":"4550fd21","З-14":"b899631f","З-15":"920bd267","О-16":"87aed89e","О-17":"03e1f059","О-18":"549141bd","П-09":"7a1c7e48","П-10":"69215533","Г-12":"79e387d4","М-06":"68658e76","Д-12":"05565723","Д-13":"9bb03ee8","Д-14":"24ccc557","Д-15":"4294ea5a","З-16":"7402caf8","О-19":"36623ece","П-11":"8e7a3056","Г-13":"99f4dadf","З-17":"cfb08412","З-18":"2821dbd6","Д-16":"dbe1c6b3","Д-17":"d4edc5a1","З-19":"0f6164c1","З-20":"ffc87b5f","З-21":"1fe9a219","З-22":"03845c70","З-23":"d9062562","З-24":"654b5294","З-25":"c0766067","З-26":"12461884","З-27":"cdc22d97","З-28":"1840c155","З-29":"470d0354","З-30":"835abbbf","З-31":"98b4acd1","З-32":"83a7becb","З-33":"e9bb2fff","З-34":"9150720f","О-20":"35bfa7f6","О-21":"f1e498cc","О-22":"1ff5a014","Г-14":"dc215652","Г-15":"c5012873","З-35":"d2498985","З-36":"b334a74d","З-37":"568b9e33","Г-16":"85d836dd","О-23":"2ea512c8","О-24":"483c8286","О-25":"5cdb4d8a","О-26":"74029287","О-27":"c3d3f4a7","О-28":"c1d7aaa3","О-29":"18c807bf","О-30":"a194f298","О-31":"8ab96528","О-32":"42c4bce4","О-33":"fbb3b0f2","О-34":"7a94bdc3","О-35":"56a71a77","О-36":"20b3f190","О-37":"3afccbbc","О-38":"30ab87e6","О-39":"e9a51bd1","О-40":"2b20f7fd","О-41":"74f7588e","О-42":"c3f467e2","О-43":"f2897efe","О-44":"0ec066ce","О-45":"32bb0fb3","О-46":"f76dd2ba","О-47":"d297ecdd","О-48":"c5a5f6ea","С-01":"013ceebe","С-02":"ccc57b6c","С-03":"068d6042","С-04":"be2c01ad","С-05":"31479efe","С-06":"e893e3da","С-07":"afcd88a2","С-08":"dd2d7e07"});
const REBASE_55=Object.freeze({"О-02":{"factor":1.1111111111111112,"oldBase":2},"П-08":{"factor":1.25,"oldBase":2},"О-25":{"factor":1.25,"oldBase":2},"О-29":{"factor":1.3888888888888888,"oldBase":2},"О-30":{"factor":1.25,"oldBase":2},"О-32":{"factor":1.25,"oldBase":2},"О-35":{"factor":1.4285714285714286,"oldBase":2},"О-39":{"factor":1.25,"oldBase":2},"О-40":{"factor":1.3888888888888888,"oldBase":2},"О-44":{"factor":1.25,"oldBase":2},"О-46":{"factor":1.3888888888888888,"oldBase":2}});
const COOK_STAGE_RULES=Object.freeze({"О-01":[{"label":"Обжарка грудки","items":[{"name":"Охлажденное филе куриной грудки","mlg":1.28},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":5,"layer":false,"extraOld":0},{"label":"Паста и сливочный соус","items":[{"name":"Охлажденное филе куриной грудки","mlg":1.05},{"name":"Паста фузилли из твердых сортов, сухой вес","mlg":3.3},{"name":"Сливки 20%","mlg":1},{"name":"Томаты черри","mlg":1.25},{"name":"Томатная паста","mlg":1},{"name":"Сыр пармезан","mlg":1.3},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":50,"mix":0.87,"minutes":3,"layer":false,"extraOld":0}],"О-02":[{"label":"Обжарка фарша","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.12},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":6,"layer":false,"extraOld":0},{"label":"Макароны с фаршем и соусом","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.05},{"name":"Макароны из твердых сортов, сухой вес","mlg":3.3},{"name":"Томатная паста","mlg":1},{"name":"Горчица","mlg":1},{"name":"Сыр гауда (в расплавленном виде)","mlg":1.3},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":111.11,"mix":0.87,"minutes":3,"layer":false,"extraOld":100}],"О-03":[{"label":"Суп в кастрюле","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.05},{"name":"Молодой картофель","mlg":1.6},{"name":"Морковь","mlg":1.35},{"name":"Сливки 20%","mlg":1},{"name":"Сыр полутвердый (гауда)","mlg":1.25},{"name":"Сливочное масло 82.5%","mlg":1.1}],"pan":28,"pot":3,"extra":600,"mix":0.87,"minutes":10,"layer":false,"extraOld":0}],"О-05":[{"label":"Птица с овощами и глазурью","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Перец резаный замороженный","mlg":2.1},{"name":"Стручковая фасоль замороженная","mlg":2.4},{"name":"Легкий соевый соус","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Кунжутное масло","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-06":[{"label":"Курица в глазури (рис отдельно)","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.15},{"name":"Легкий соевый соус","mlg":1},{"name":"Мед","mlg":0.75},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Кунжутное масло","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-07":[{"label":"Птица в сливочном соусе","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.15},{"name":"Сливки 20%","mlg":1},{"name":"Томаты черри","mlg":1.25},{"name":"Сыр пармезан","mlg":1.3},{"name":"Горчица","mlg":1},{"name":"Легкий соевый соус","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-09":[{"label":"Обжарка фарша","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.12},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":6,"layer":false,"extraOld":0},{"label":"Готовая паста с мясным соусом","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.05},{"name":"Макароны из твердых сортов, сухой вес","mlg":3.3},{"name":"Томаты черри","mlg":1.25},{"name":"Томатная паста","mlg":1},{"name":"Морковь","mlg":1.4},{"name":"Легкий соевый соус","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Сыр пармезан","mlg":1.3}],"pan":28,"pot":0,"extra":100,"mix":0.87,"minutes":3,"layer":false,"extraOld":0}],"О-10":[{"label":"Тикка масала (рис отдельно)","items":[{"name":"Филе грудки или бедра курицы/индейки, сырое","mlg":1.15},{"name":"Сливки 20%","mlg":1},{"name":"Греческий йогурт","mlg":1},{"name":"Томатная паста","mlg":1},{"name":"Масло сливочное 82.5%","mlg":1.1},{"name":"Легкий соевый соус","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":8,"layer":false,"extraOld":0}],"О-11":[{"label":"Птица с фасолью и перцем (рис отдельно)","items":[{"name":"Филе грудки или бедра индейки, сырое","mlg":1.1},{"name":"Перец резаный замороженный","mlg":2.1},{"name":"Замороженная стручковая фасоль","mlg":2.4},{"name":"Устричный соус","mlg":1},{"name":"Легкий соевый соус","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Кунжутное масло","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":6,"layer":false,"extraOld":0}],"О-12":[{"label":"Мясная начинка в сковороде","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.1},{"name":"Лук репчатый","mlg":1.5},{"name":"Молоко 2.5%","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-13":[{"label":"Финальное смешивание с кускусом","items":[{"name":"Кускус","mlg":3},{"name":"Филе грудки курицы, сырое","mlg":1.1},{"name":"Замороженный зеленый горошек","mlg":1.6},{"name":"Перец резаный замороженный","mlg":2},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Сливочное масло 82.5%","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"О-14":[{"label":"Гречка с мясом и водой под крышкой","items":[{"name":"Гречневая крупа, сухой вес","mlg":0.9},{"name":"Филе грудки индейки или курицы, сырое","mlg":1.2},{"name":"Морковь","mlg":1.4},{"name":"Томатная паста","mlg":1},{"name":"Легкий соевый соус","mlg":1},{"name":"Масло оливковое для жарки","mlg":1.1},{"name":"Масло сливочное 82.5%","mlg":1.1}],"pan":28,"pot":0,"extra":480,"mix":0.87,"minutes":17,"layer":false,"extraOld":0}],"О-15":[{"label":"Рисовая лапша с птицей и овощами","items":[{"name":"Рисовая лапша, сухой вес","mlg":3.4},{"name":"Филе грудки курицы, сырое","mlg":1.1},{"name":"Морковь","mlg":1.4},{"name":"Перец резаный замороженный","mlg":2.1},{"name":"Замороженный зеленый горошек","mlg":1.6},{"name":"Соус терияки","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Кунжутное масло","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"О-16":[{"label":"Удон с птицей и овощами","items":[{"name":"Удон (пшеничная лапша), сухой вес","mlg":3.4},{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Замороженная стручковая фасоль","mlg":2.2},{"name":"Перец резаный замороженный","mlg":2.1},{"name":"Устричный соус","mlg":1},{"name":"Легкий соевый соус","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Кунжутное масло","mlg":1.1}],"pan":28,"pot":0,"extra":50,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"О-17":[{"label":"Паста альфредо со шпинатом","items":[{"name":"Макароны из твердых сортов, сухой вес","mlg":3.3},{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Творожный сливочный сыр","mlg":1},{"name":"Сыр пармезан","mlg":1.3},{"name":"Шпинат замороженный","mlg":1.1},{"name":"Замороженный зеленый горошек","mlg":1.5},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":120,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"О-18":[{"label":"Картофель до добавления птицы","items":[{"name":"Молодой картофель","mlg":1.6},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Масло сливочное 82.5%","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":10,"layer":true,"extraOld":0},{"label":"Жаркое с картофелем, птицей и фасолью","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.15},{"name":"Молодой картофель","mlg":1.6},{"name":"Замороженная стручковая фасоль","mlg":2.2},{"name":"Сливки 20%","mlg":1},{"name":"Легкий соевый соус","mlg":1},{"name":"Горчица","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Масло сливочное 82.5%","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":8,"layer":false,"extraOld":0}],"О-19":[{"label":"Финальное смешивание риса с птицей","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Рис длиннозерный или жасмин, сухой вес","mlg":3.2},{"name":"Замороженная кукуруза","mlg":1.6},{"name":"Перец резаный замороженный","mlg":2},{"name":"Сыр гауда (в расплавленном виде)","mlg":1.3},{"name":"Томатная паста","mlg":1},{"name":"Легкий соевый соус","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":50,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"О-23":[{"label":"Обжарка грудки","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.28},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":6,"layer":false,"extraOld":0}],"О-24":[{"label":"Горячая начинка с овощами и сыром","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Перец резаный замороженный","mlg":2.1},{"name":"Замороженная кукуруза","mlg":1.6},{"name":"Моцарелла для пиццы","mlg":1.4},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":6,"layer":false,"extraOld":0}],"О-25":[{"label":"Фарш, томаты и сыр для начинки","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.1},{"name":"Томаты черри","mlg":1.35},{"name":"Сыр чеддер","mlg":1.3},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-26":[{"label":"Грудка в сырно-йогуртовой начинке","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Творожный сливочный сыр","mlg":1},{"name":"Сыр пармезан","mlg":1.3},{"name":"Греческий йогурт","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-27":[{"label":"Картофель фри","items":[{"name":"Картофель фри замороженный (для сковороды)","mlg":1.9}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":10,"layer":true,"extraOld":0},{"label":"Обжарка грудки","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.28},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":6,"layer":false,"extraOld":0}],"О-28":[{"label":"Картофельные дольки","items":[{"name":"Картофель","mlg":1.6}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":10,"layer":true,"extraOld":0},{"label":"Обжарка грудки","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.28}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":7,"layer":false,"extraOld":0}],"О-29":[{"label":"Фарш, кукуруза и отваренный рис","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.1},{"name":"Рис круглозерный или жасмин, сухой вес","mlg":3.2},{"name":"Замороженная кукуруза","mlg":1.6},{"name":"Томатная паста","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-31":[{"label":"Картофельные дольки","items":[{"name":"Оливковое масло для жарки","mlg":1.6}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":10,"layer":true,"extraOld":0}],"О-32":[{"label":"Картофельные дольки","items":[{"name":"Картофель","mlg":1.6}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":10,"layer":true,"extraOld":0}],"О-33":[{"label":"Картофельные дольки","items":[{"name":"Картофель","mlg":1.6}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":10,"layer":true,"extraOld":0}],"О-34":[{"label":"Обжарка грудки для начинки","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.28}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":6,"layer":false,"extraOld":0}],"О-35":[{"label":"Обжарка фарша для начинки","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.12}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":6,"layer":false,"extraOld":0}],"О-38":[{"label":"Картофельные дольки","items":[{"name":"Картофель","mlg":1.6}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":10,"layer":true,"extraOld":0},{"label":"Кусочки грудки","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.28}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":8,"layer":false,"extraOld":0}],"О-39":[{"label":"Картофельные дольки (отдельно)","items":[{"name":"Картофель","mlg":1.6}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":10,"layer":true,"extraOld":0},{"label":"Фарш с кукурузой (отдельно)","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.12},{"name":"Замороженная кукуруза","mlg":1.6}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-40":[{"label":"Фарш в соевой глазури (рис и яйца отдельно)","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.12},{"name":"Легкий соевый соус","mlg":1},{"name":"Паста кочудян","mlg":1},{"name":"Мед","mlg":0.75},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Вода питьевая","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-41":[{"label":"Курица в апельсиновой глазури (рис отдельно)","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.2},{"name":"Апельсин, очищенный вес","mlg":1.05},{"name":"Легкий соевый соус","mlg":1},{"name":"Мед","mlg":0.75},{"name":"Картофельный крахмал","mlg":1.4},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Вода питьевая","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-42":[{"label":"Грудка в арахисовом соусе (рис отдельно)","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Арахисовая паста 100% без сахара","mlg":1},{"name":"Легкий соевый соус","mlg":1},{"name":"Лимонный сок (из свежего лимона)","mlg":1},{"name":"Мед","mlg":0.75},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Вода питьевая","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"О-43":[{"label":"Картофельные дольки","items":[{"name":"Картофель","mlg":1.6}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":10,"layer":true,"extraOld":0}],"О-44":[{"label":"Фрикадельки в сливочном соусе (пюре отдельно)","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.28},{"name":"Сливки 20%","mlg":1},{"name":"Сыр пармезан","mlg":1.3},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":100,"mix":0.87,"minutes":9,"layer":false,"extraOld":80}],"О-46":[{"label":"Тушение наполненных половинок перца","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.1},{"name":"Рис круглозерный или жасмин, сухой вес","mlg":3.2},{"name":"Перец сладкий свежий","mlg":2.4},{"name":"Томатная паста","mlg":1},{"name":"Моцарелла для пиццы","mlg":1.4},{"name":"Вода питьевая","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.78,"minutes":12,"layer":true,"extraOld":0}],"О-47":[{"label":"Курица, фасоль и глазурь (рис отдельно)","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Замороженная стручковая фасоль","mlg":2.2},{"name":"Легкий соевый соус","mlg":1},{"name":"Мед","mlg":0.75},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Картофельный крахмал","mlg":1.3},{"name":"Вода питьевая","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":6,"layer":false,"extraOld":0}],"О-48":[{"label":"Финальное смешивание риса, грудки и шпината","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Рис круглозерный или жасмин, сухой вес","mlg":3.2},{"name":"Шпинат замороженный","mlg":1.05},{"name":"Сливки 20%","mlg":1},{"name":"Сыр пармезан","mlg":1.3},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Вода питьевая","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"П-08":[{"label":"Фрикадельки в томатном соусе","items":[{"name":"Фарш из птицы (курица или индейка)","mlg":1.28},{"name":"Томатная паста","mlg":1},{"name":"Лук репчатый","mlg":1.5},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":187.5,"mix":0.87,"minutes":10,"layer":false,"extraOld":150}],"П-07":[{"label":"Предварительная обжарка птицы","items":[{"name":"Филе грудки курицы, сырое","mlg":1.28},{"name":"Оливковое масло для жарки","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":4,"layer":false,"extraOld":0}],"П-06":[{"label":"Плов в кастрюле/казане","items":[{"name":"Филе грудки курицы или индейки, сырое","mlg":1.1},{"name":"Рис длиннозерный или жасмин, сухой вес","mlg":3.2},{"name":"Морковь","mlg":1.4},{"name":"Лук репчатый","mlg":1.5},{"name":"Оливковое масло","mlg":1.1},{"name":"Легкий соевый соус","mlg":1}],"pan":28,"pot":3,"extra":0,"mix":0.87,"minutes":18,"layer":false,"extraOld":0}],"Г-01":[{"label":"Гречка с водой и овощами под крышкой","items":[{"name":"Гречневая крупа, сухой вес","mlg":0.9},{"name":"Лук репчатый","mlg":1.5},{"name":"Морковь","mlg":1.4},{"name":"Сливочное масло 82.5%","mlg":1.1},{"name":"Оливковое масло","mlg":1.1}],"pan":28,"pot":0,"extra":500,"mix":0.87,"minutes":15,"layer":false,"extraOld":0}],"Г-02":[{"label":"Дольки картофеля одним слоем","items":[{"name":"Молодой картофель","mlg":1.6},{"name":"Оливковое масло","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":1,"minutes":12,"layer":true,"extraOld":0}],"Г-03":[{"label":"Рис и вода в кастрюле","items":[{"name":"Рис круглозерный или жасмин, сухой вес","mlg":0.9},{"name":"Крутой кипяток","mlg":1},{"name":"Сливочное масло 82.5% (подача 1)","mlg":1.1}],"pan":28,"pot":2,"extra":0,"mix":0.87,"minutes":12,"layer":false,"extraOld":0}],"Г-04":[{"label":"Жареный рис с яйцом и морковью","items":[{"name":"Рис длиннозерный или жасмин, сухой вес","mlg":3.2},{"name":"Яйца куриные С1","mlg":1},{"name":"Морковь","mlg":1.4},{"name":"Сливочное масло 82.5%","mlg":1.1},{"name":"Легкий соевый соус","mlg":1},{"name":"Кунжутное масло","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":6,"layer":false,"extraOld":0}],"Г-05":[{"label":"Картофельное пюре после слива воды","items":[{"name":"Молодой картофель","mlg":1.15},{"name":"Молоко 2.5%","mlg":1},{"name":"Масло сливочное 82.5%","mlg":1.1}],"pan":28,"pot":2,"extra":0,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"Г-06":[{"label":"Стручковая фасоль с глазурью","items":[{"name":"Замороженная стручковая фасоль","mlg":2.3},{"name":"Сливочное масло 82.5%","mlg":1.1},{"name":"Легкий соевый соус","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":6,"layer":false,"extraOld":0}],"Г-07":[{"label":"Паста с маслом и пармезаном","items":[{"name":"Макароны из твердых сортов, сухой вес","mlg":3.3},{"name":"Оливковое масло","mlg":1.1},{"name":"Сыр пармезан","mlg":1.3}],"pan":24,"pot":0,"extra":70,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"Г-08":[{"label":"Макароны в сырном соусе","items":[{"name":"Макароны из твердых сортов, сухой вес","mlg":3.3},{"name":"Молоко 2.5%","mlg":1},{"name":"Сыр полутвердый","mlg":1.3},{"name":"Горчица","mlg":1},{"name":"Сливочное масло 82.5%","mlg":1.1}],"pan":28,"pot":2,"extra":0,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"Г-09":[{"label":"Паста с черри","items":[{"name":"Макароны из твердых сортов, сухой вес","mlg":3.3},{"name":"Томаты черри","mlg":1.3},{"name":"Оливковое масло","mlg":1.1},{"name":"Сыр пармезан","mlg":1.3}],"pan":28,"pot":0,"extra":100,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"Г-11":[{"label":"Паста со шпинатом и творогом","items":[{"name":"Макароны из твердых сортов, сухой вес","mlg":3.3},{"name":"Шпинат замороженный","mlg":1.1},{"name":"Творог 9%","mlg":1},{"name":"Сливки 20%","mlg":1},{"name":"Оливковое масло","mlg":1.1}],"pan":28,"pot":0,"extra":100,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"Г-12":[{"label":"Брокколи, фасоль и сырный соус","items":[{"name":"Брокколи замороженная","mlg":2.7},{"name":"Замороженная стручковая фасоль","mlg":2.3},{"name":"Творожный сливочный сыр","mlg":1},{"name":"Сыр полутвердый (гауда)","mlg":1.3},{"name":"Масло сливочное 82.5%","mlg":1.1},{"name":"Легкий соевый соус","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}],"Г-13":[{"label":"Рис с кукурузой","items":[{"name":"Рис круглозерный или жасмин, сухой вес","mlg":3.2},{"name":"Замороженная кукуруза","mlg":1.6},{"name":"Масло сливочное 82.5%","mlg":1.1},{"name":"Легкий соевый соус","mlg":1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":5,"layer":false,"extraOld":0}],"М-06":[{"label":"Кусочки филе в терияки","items":[{"name":"Филе грудки или бедра курицы/индейки, сырое","mlg":1.2},{"name":"Соус терияки","mlg":1},{"name":"Оливковое масло для жарки","mlg":1.1},{"name":"Кунжутное масло","mlg":1.1}],"pan":28,"pot":0,"extra":0,"mix":0.87,"minutes":7,"layer":false,"extraOld":0}]});
const BATCH_RATINGS=Object.freeze({"О-01":"high","О-02":"high","О-05":"high","О-06":"high","О-07":"high","О-09":"high","О-10":"high","О-11":"high","О-13":"high","О-14":"high","О-15":"high","О-16":"high","О-17":"high","О-19":"high","О-41":"high","О-42":"high","О-44":"high","О-47":"high","О-48":"high","П-06":"high","П-08":"high","Г-01":"high","Г-03":"high","Г-04":"high","Г-05":"high","Г-08":"high","Г-10":"high","Г-11":"high","Г-13":"high","М-06":"high","О-03":"prep","О-18":"prep","О-23":"prep","О-24":"prep","О-25":"prep","О-26":"prep","О-27":"prep","О-28":"prep","О-29":"prep","О-30":"prep","О-32":"prep","О-33":"prep","О-34":"prep","О-35":"prep","О-38":"prep","О-39":"prep","О-40":"prep","О-45":"prep","О-46":"prep","О-08":"prep","О-12":"prep","П-01":"prep","П-02":"prep","П-03":"prep","П-04":"prep","П-05":"prep","П-07":"prep","П-09":"prep","П-10":"prep","П-11":"prep","М-01":"prep","М-02":"prep","М-03":"prep","М-05":"prep","Г-06":"prep","Г-12":"prep","О-04":"low","О-20":"low","О-21":"low","О-22":"low","О-31":"low","О-36":"low","О-37":"low","О-43":"low","Г-02":"low","Г-07":"low","Г-09":"low","Г-14":"low","Г-15":"low","Г-16":"low","М-04":"low"});
const BATCH_NOTES=Object.freeze({"О-23":"Мясо заранее, лаваш, овощи и соус перед едой.","О-24":"Горячая начинка заранее; лаваш и йогурт перед подачей.","О-25":"Фарш с томатами заранее, соус и лаваш отдельно.","О-27":"Мясо заранее, фри жарь перед сборкой.","О-29":"Храни начинку отдельно от лепёшек.","О-30":"Подготовь фарш и соус, жарь лепёшки перед едой.","О-32":"Котлеты можно заморозить; булочки, дольки и соус лучше свежими.","О-33":"Подготовь филе; собери бургер перед едой.","О-34":"Начинка заранее, тесто и сборка перед подачей.","О-35":"Начинка заранее, тесто и сборка перед подачей.","О-39":"Фарш удобен для заготовки, дольки теряют хруст, сырный соус лучше хранить отдельно и готовить небольшими партиями.","О-40":"Заготовь фарш; рис отдельно, яйцо и огурец добавляй перед едой.","О-45":"Большой объём кармашков требует нескольких заходов; рис отдельно.","О-46":"Фарш и рис заранее; туши перцы партиями."});
const DEFAULT_PANS={24:2,28:3.3};
const SEED_56_HASHES=Object.freeze({"З-01":"d33978a9","З-02":"28a5cdcb","З-03":"c798ec4e","З-04":"1b8a2b23","З-05":"962651ab","З-06":"b659fa54","О-01":"dda6cd60","О-02":"e9bc6206","О-03":"f88c476d","П-01":"a912d368","П-02":"a8d0a741","П-03":"3ffcafbd","П-04":"29a95ecf","П-05":"2a2e7300","Г-01":"ea15eee9","З-07":"d51c8c9e","О-04":"e78b363c","О-08":"604874e0","Д-01":"17b761aa","З-08":"f7d959c2","О-05":"7cdcda9a","О-06":"eea76033","О-07":"2e95440c","Г-02":"7708e85d","Г-03":"054e80d1","Г-04":"75946e70","М-01":"0be0c9bd","М-02":"1b343bf0","М-03":"995b026e","М-04":"ecd64fab","Д-02":"9e8a3e92","Д-03":"0293424f","Д-04":"f3632996","Д-05":"aa415411","З-09":"b6ca23e6","З-10":"25d153c6","З-11":"ad5b3884","З-12":"ab34a824","Г-05":"5a3f1396","Г-06":"120dc886","П-06":"92369a8a","Д-06":"509ed59b","Д-07":"9335ae4d","Д-08":"d2ed45c8","О-09":"6979c438","О-10":"28da45cf","О-11":"bab3a191","О-12":"4d730929","О-13":"5b7a2113","О-14":"02da4cfa","О-15":"5a48671b","Г-07":"41d03e7a","Г-08":"074758a1","Г-09":"4a9904c9","Г-10":"0951f184","Г-11":"c0f13ad1","М-05":"df063641","З-13":"ab0c9d1b","Д-09":"5c576e95","Д-10":"a136a3fa","Д-11":"c03620f2","П-07":"29824e99","П-08":"4550fd21","З-14":"a25bf69e","З-15":"920bd267","О-16":"87aed89e","О-17":"03e1f059","О-18":"549141bd","П-09":"1e1a0425","П-10":"69215533","Г-12":"79e387d4","М-06":"f18ffe79","Д-12":"05565723","Д-13":"9bb03ee8","Д-14":"24ccc557","Д-15":"4294ea5a","З-16":"7402caf8","О-19":"36623ece","П-11":"8e7a3056","Г-13":"99f4dadf","З-17":"4406e430","З-18":"2821dbd6","Д-16":"dbe1c6b3","Д-17":"d4edc5a1","З-19":"0f6164c1","З-20":"ffc87b5f","З-21":"1fe9a219","З-22":"03845c70","З-23":"d9062562","З-24":"654b5294","З-25":"c0766067","З-26":"12461884","З-27":"cdc22d97","З-28":"1840c155","З-29":"470d0354","З-30":"835abbbf","З-31":"98b4acd1","З-32":"83a7becb","З-33":"e9bb2fff","З-34":"9150720f","О-20":"35bfa7f6","О-21":"f1e498cc","О-22":"1ff5a014","Г-14":"dc215652","Г-15":"c5012873","З-35":"d2498985","З-36":"b334a74d","З-37":"568b9e33","Г-16":"85d836dd","О-23":"2ea512c8","О-24":"483c8286","О-25":"5cdb4d8a","О-26":"74029287","О-27":"c3d3f4a7","О-28":"c1d7aaa3","О-29":"18c807bf","О-30":"a194f298","О-31":"8ab96528","О-32":"42c4bce4","О-33":"fbb3b0f2","О-34":"7a94bdc3","О-35":"56a71a77","О-36":"20b3f190","О-37":"3afccbbc","О-38":"30ab87e6","О-39":"e9a51bd1","О-40":"2b20f7fd","О-41":"74f7588e","О-42":"c3f467e2","О-43":"f2897efe","О-44":"0ec066ce","О-45":"32bb0fb3","О-46":"f76dd2ba","О-47":"d297ecdd","О-48":"c5a5f6ea","С-01":"013ceebe","С-02":"ccc57b6c","С-03":"068d6042","С-04":"be2c01ad","С-05":"31479efe","С-06":"e893e3da","С-07":"afcd88a2","С-08":"dd2d7e07"});
const SEED_57_HASHES=Object.freeze({"З-01":"0c2da799","З-02":"804a3cad","З-03":"d735aac9","З-04":"9fe76881","З-05":"928820ea","З-06":"da6bf7b0","О-01":"33db8901","О-02":"c7219050","О-03":"9615e14c","П-01":"01eff466","П-02":"271bba99","П-03":"509c8333","П-04":"ffb14c99","П-05":"df7c6a3d","Г-01":"b20c2396","З-07":"b022fa49","О-04":"eb554bcc","О-08":"cff9e66e","Д-01":"4ab76dd3","З-08":"eb8f2ea2","О-05":"d7ba675e","О-06":"23b79aa5","О-07":"d3206256","Г-02":"91389d82","Г-03":"52ac4c03","Г-04":"830ca9c7","М-01":"08674f64","М-02":"ccea7aae","М-03":"96c43e6f","М-04":"920a02ff","Д-02":"6d85f08e","Д-03":"efe761d6","Д-04":"934dc628","Д-05":"2d357a95","З-09":"b1f3a000","З-10":"405f72ef","З-11":"7c9013d6","З-12":"eea7ecc5","Г-05":"83ede878","Г-06":"d02fa50d","П-06":"26447079","Д-06":"10f95462","Д-07":"57396abf","Д-08":"ba3f2642","О-09":"d360380a","О-10":"c5f7096f","О-11":"2a139d66","О-12":"5d7e4368","О-13":"f7bbcdea","О-14":"43e2005d","О-15":"622be636","Г-07":"9f9e7a58","Г-08":"cb0c17bd","Г-09":"d66da9c0","Г-10":"e44d9431","Г-11":"de123a6c","М-05":"4783a370","З-13":"34350bb1","Д-09":"4700e1d4","Д-10":"c60243cc","Д-11":"1d56bb5e","П-07":"42e643d7","П-08":"e6f9e903","З-14":"01fda8c3","З-15":"83cff0bd","О-16":"7af4d7eb","О-17":"731a53a1","О-18":"8f42b3f4","П-09":"4026be4b","П-10":"23bd2901","Г-12":"b781f4ee","М-06":"e1b36520","Д-12":"a2f45ef5","Д-13":"7b775f53","Д-14":"dae1bbf5","Д-15":"329f81e1","З-16":"01271ef7","О-19":"272baac8","П-11":"9259527a","Г-13":"f91671d9","З-17":"5e5fce18","З-18":"50559168","Д-16":"aec27bd0","Д-17":"a37b6874","З-19":"a2aea453","З-20":"0c01b9a3","З-21":"c71e6269","З-22":"6fb5152f","З-23":"f70b863d","З-24":"abd7434e","З-25":"65607eec","З-26":"330d046e","З-27":"f12ebc6c","З-28":"fa8b919a","З-29":"f63506e3","З-30":"5a348d8a","З-31":"1821cfda","З-32":"ec86042b","З-33":"6baefea0","З-34":"2304f9c9","О-20":"fb63c7e0","О-21":"6386ae13","О-22":"2096d1b9","Г-14":"4afb8bb7","Г-15":"76ff0124","З-35":"1ad32cdf","З-36":"05099859","З-37":"4203abfe","Г-16":"4c126964","О-23":"7b562101","О-24":"ad0cbf0c","О-25":"b4957503","О-26":"266c0d0d","О-27":"2021ebe9","О-28":"fbabaf5e","О-29":"3bf10ca2","О-30":"9b7d2da5","О-31":"4161f996","О-32":"77e88037","О-33":"924a2d41","О-34":"8607fca9","О-35":"8c37c1e1","О-36":"d1b06347","О-37":"acd357a6","О-38":"8cc95312","О-39":"cc5ca5a7","О-40":"0b6a6e28","О-41":"a511db2a","О-42":"1b802023","О-43":"edd80c12","О-44":"f5064c75","О-45":"628f410b","О-46":"b96c6ed4","О-47":"9844e530","О-48":"fff225ed","С-01":"58e88dc3","С-02":"65bf9d85","С-03":"efd2d77d","С-04":"b4b8c509","С-05":"def53f2c","С-06":"9ede0072","С-07":"f99d210f","С-08":"f2882cb7"});
const SEED_571_HASHES=Object.freeze({"З-01":"0c2da799","З-02":"804a3cad","З-03":"d735aac9","З-04":"9fe76881","З-05":"928820ea","З-06":"da6bf7b0","О-01":"33db8901","О-02":"c7219050","О-03":"9615e14c","П-01":"01eff466","П-02":"271bba99","П-03":"509c8333","П-04":"ffb14c99","П-05":"df7c6a3d","Г-01":"b20c2396","З-07":"b022fa49","О-04":"eb554bcc","О-08":"8228a676","Д-01":"a89db797","З-08":"eb8f2ea2","О-05":"492016de","О-06":"23b79aa5","О-07":"2812da92","Г-02":"91389d82","Г-03":"b4a37ef3","Г-04":"830ca9c7","М-01":"08674f64","М-02":"ccea7aae","М-03":"96c43e6f","М-04":"920a02ff","Д-02":"6d85f08e","Д-03":"602b99da","Д-04":"934dc628","Д-05":"2d357a95","З-09":"b1f3a000","З-10":"405f72ef","З-11":"7c9013d6","З-12":"5a39a2fb","Г-05":"83ede878","Г-06":"d02fa50d","П-06":"26447079","Д-06":"3a7c0145","Д-07":"b9ac5fde","Д-08":"5e1e7e53","О-09":"d360380a","О-10":"c5f7096f","О-11":"2a139d66","О-12":"5d7e4368","О-13":"f7bbcdea","О-14":"43e2005d","О-15":"622be636","Г-07":"9f9e7a58","Г-08":"cb0c17bd","Г-09":"d66da9c0","Г-10":"e44d9431","Г-11":"de123a6c","М-05":"4783a370","З-13":"34350bb1","Д-09":"17ca563f","Д-10":"d6f78e4f","Д-11":"1d56bb5e","П-07":"42e643d7","П-08":"e6f9e903","З-14":"01fda8c3","З-15":"83cff0bd","О-16":"7af4d7eb","О-17":"731a53a1","О-18":"8f42b3f4","П-09":"4026be4b","П-10":"23bd2901","Г-12":"b781f4ee","М-06":"630c4e9c","Д-12":"b45616e2","Д-13":"ce90ef18","Д-14":"dd7f2e16","Д-15":"2581999f","З-16":"01271ef7","О-19":"272baac8","П-11":"9259527a","Г-13":"f91671d9","З-17":"49a203a9","З-18":"ce35d809","Д-16":"c6c0b286","Д-17":"5e5800e7","З-19":"a2aea453","З-20":"0c01b9a3","З-21":"c71e6269","З-22":"6fb5152f","З-23":"f70b863d","З-24":"abd7434e","З-25":"65607eec","З-26":"330d046e","З-27":"f12ebc6c","З-28":"fa8b919a","З-29":"f63506e3","З-30":"5a348d8a","З-31":"1821cfda","З-32":"ec86042b","З-33":"6baefea0","З-34":"2304f9c9","О-20":"fb63c7e0","О-21":"6386ae13","О-22":"2096d1b9","Г-14":"4afb8bb7","Г-15":"76ff0124","З-35":"1ad32cdf","З-36":"05099859","З-37":"4203abfe","Г-16":"4c126964","О-23":"7b562101","О-24":"ad0cbf0c","О-25":"b4957503","О-26":"266c0d0d","О-27":"2021ebe9","О-28":"fbabaf5e","О-29":"3bf10ca2","О-30":"10cf9347","О-31":"37d78572","О-32":"cf3a00ef","О-33":"924a2d41","О-34":"8607fca9","О-35":"8c37c1e1","О-36":"d1b06347","О-37":"acd357a6","О-38":"8cc95312","О-39":"cc5ca5a7","О-40":"0b6a6e28","О-41":"a511db2a","О-42":"1b802023","О-43":"edd80c12","О-44":"f5064c75","О-45":"628f410b","О-46":"b96c6ed4","О-47":"9844e530","О-48":"fff225ed","С-01":"58e88dc3","С-02":"072d8e74","С-03":"efd2d77d","С-04":"b4b8c509","С-05":"def53f2c","С-06":"9ede0072","С-07":"f99d210f","С-08":"f2882cb7"});
function recipeSeedHash(r){return quantityHash(JSON.stringify(Object.keys(r).filter(k=>k!=='custom').sort().map(k=>[k,r[k]])));}
function normalizePreferences(x){
  x.excludedProducts=Array.isArray(x.excludedProducts)?[...new Set(x.excludedProducts.filter(n=>typeof n==='string'&&n.trim()).map(n=>n.trim().slice(0,200)))].slice(0,500):[];
  x.exclusionsEnabled=x.exclusionsEnabled!==false;
  x.productVariants=Object.fromEntries(Object.entries(x.productVariants&&typeof x.productVariants==='object'?x.productVariants:{}).filter(([n,v])=>!['__proto__','constructor','prototype'].includes(n)&&typeof v==='string'&&/^\d{1,15}$/.test(v)).slice(0,500));
  x.hiddenPrices=Array.isArray(x.hiddenPrices)?[...new Set(x.hiddenPrices.filter(n=>typeof n==='string'&&n.length<=250))].slice(0,500):[];
  const pans=x.panLiters&&typeof x.panLiters==='object'?x.panLiters:{};
  x.panLiters={};for(const n of [24,28]){const v=Number(pans[n]);if(v>=.5&&v<=12)x.panLiters[n]=v;}
  const packs=x.packGrams&&typeof x.packGrams==='object'?Object.entries(x.packGrams):[];
  x.packGrams=Object.fromEntries(packs.filter(([n,v])=>n&&!['__proto__','constructor','prototype'].includes(n)&&Number(v)>0&&Number(v)<=20000).map(([n,v])=>[n,Number(v)]).slice(0,500));
}
function preferenceCanon(name){
  const n=String(name||'').trim(),norm=n.toLowerCase().replace(/ё/g,'е');
  if(norm==='бекон')return 'Бекон в ломтиках';
  const direct=DATA.ing2stock[n];if(typeof direct==='string')return direct;
  const alias=Object.keys(DATA.ing2stock).find(k=>k.toLowerCase().replace(/ё/g,'е')===norm);
  if(alias)return DATA.ing2stock[alias];
  return [...DATA.stock,...(DATA.legacyStock||[])].find(p=>p.name.toLowerCase().replace(/ё/g,'е')===norm)?.name||(S.customStock||[]).find(x=>x.toLowerCase().replace(/ё/g,'е')===norm)||n;
}
function excludedSet(){return new Set(S.settings.exclusionsEnabled===false?[]:(S.settings.excludedProducts||[]).map(preferenceCanon));}
function productExcluded(n){return excludedSet().has(preferenceCanon(n));}
function recipeExcluded(r){
  if(!r||!Array.isArray(r.ingredients))return [];
  const blocked=excludedSet();if(!blocked.size)return [];
  const result=new Set();
  for(const i of r.ingredients)for(const x of [i,...expandIngredient(i)]){const n=preferenceCanon(x.n);if(blocked.has(n))result.add(n);}
  return [...result];
}
function allowedRecipes(){return RECIPES.filter(r=>!recipeExcluded(r).length);}
function conflictHTML(r){
  const ex=recipeExcluded(r);
  return ex.length?'<div class="pkg-hint capacity-danger"><b>Исключённые продукты: '+esc(ex.join(', '))+'</b><br>Это ранее выбранное блюдо. Рецепт и готовка не изменены; при необходимости замени или убери блюдо.</div>':'';
}
function packageSize(n){
  const name=preferenceCanon(n),override=S.settings.packGrams?.[name];
  const p=activeProduct57(name),known=p?.packGrams&&!p.costBlocked&&!p.packGramsApprox&&!['Яйца куриные С1','Кунжутное масло','Сливки 20%'].includes(name)?p.packGrams:0;
  return Number.isFinite(override)&&override>0?override:(known||DATA.stock.find(p=>p.name===name)?.packGrams||0);
}
function weightGrams(a,allowVolume=true){
  const s=String(a||'').trim(),m=s.match(/^(\d+(?:[.,]\d+)?)\s*(кг|г|мл|л)(?=$|[\s.,;)])/iu);
  if(m)return !allowVolume&&/мл|^л$/i.test(m[2])?null:Number(m[1].replace(',','.'))*(/кг|^л$/i.test(m[2])?1000:1);
  const par=s.match(/\((\d+(?:[.,]\d+)?)\s*г(?=$|[\s.)])/i);
  return par?Number(par[1].replace(',','.')):null;
}
function ingredientMasses(r,p){
  const scale=p/(r.portionsBase||1),map=new Map();
  for(const i of r.ingredients.flatMap(expandIngredient)){const n=preferenceCanon(i.n),g=weightGrams(i.a,false);if(g!=null)map.set(n,(map.get(n)||0)+g*scale);}
  return map;
}
function primaryMeat(r){
  const map=ingredientMasses(r,r.portionsBase||1),candidates=['Фарш из птицы','Филе куриной грудки / индейки','Готовое запеченное филе грудки'];
  const n=candidates.filter(n=>map.get(n)>0).sort((a,b)=>map.get(b)-map.get(a))[0];
  return n?{name:n,grams:map.get(n)}:null;
}
function portionNumber(v,fallback=NaN){const n=Number(String(v).replace(',','.'));return Number.isFinite(n)&&n>=.5&&n<=100?n:fallback;}
function portionsForWeight(r,grams){const m=primaryMeat(r),g=Number(String(grams).replace(',','.'));return m&&Number.isFinite(g)&&g>0?portionNumber(g/m.grams*(r.portionsBase||1)):NaN;}
// Для жарки важна площадь. Диапазон массы на один свободный слой для сковороды
// 28 см - ориентир по сырому весу, не производная от номинального объёма.
// [этап, продукт, нижняя и верхняя границы партии, минуты за дополнительный заход]
const FRYING = {
  'О-27':[['Фри','Картофель фри замороженный (для сковороды)',250,350,10]],
  'О-30':[['Тортильи по одной','Лепешки пшеничные (тортильи)',60,85,5]],
  'О-31':[['Филе в панировке','Филе грудки курицы или индейки, сырое',200,260,8]],
  'О-32':[['Тонкие котлеты','Фарш из птицы (курица или индейка)',250,300,6]],
  'О-33':[['Пластины филе','Филе грудки курицы или индейки, сырое',200,260,8]],
  'О-36':[['Филе в панировке','Филе грудки курицы или индейки, сырое',200,260,8]],
  'О-37':[['Филе в панировке','Филе грудки курицы или индейки, сырое',200,260,8]],
  'О-43':[['Филе под сыром','Филе грудки курицы или индейки, сырое',200,260,10]],
  'З-39':[['Драники','Картофель, сырой вес',250,300,8]],
  'З-41':[['Хашбрауны','Картофель, сырой вес',200,260,10]],
  'З-45':[['Оладьи по весу кукурузы','Кукуруза замороженная',120,155,6]],
  'З-49':[['Оладьи по весу яблок','Яблоки, вес без сердцевины',80,105,6]]
};
function fryingStage(r,scale,[label,product,small,large,minutes]){
  const g=weightGrams(r.ingredients.find(i=>i.n===product)?.a);
  if(!g)return null;
  const mass=g*scale,lo=Math.ceil(mass/large-1e-8),batches=Math.ceil(mass/small-1e-8);
  const included=Math.ceil(g/small-1e-8);
  return {label,product,pan:28,layer:true,mass,lo,batches,minutes,included,level:'ok',
    extraMinutes:Math.max(0,batches-included)*minutes,extraMin:Math.max(0,lo-included)*minutes};
}
function batchText(x){
  const count=x.lo===x.batches?x.batches:x.lo+'-'+x.batches;
  const g=Math.round(x.mass/x.batches),top=Math.round(x.mass/x.lo);
  return 'Заходов: '+count+(x.batches>1?' · примерно по '+g+(g===top?'':'-'+top)+' г':'');
}
function stageVolumes(r,p){
  if(!checkedPlanSteps(r))return [];
  const rules=COOK_STAGE_RULES[r.num]||[],scale=p/(r.portionsBase||1);
  const old=reviewedQuantityRule(r)===RECIPE_QUANTITY_RULES_54[r.num];
  const layers=[...(FRYING[r.num]||[])];
  const stages=[];
  for(const st of rules){
    if(st.layer&&/картоф|дольки/i.test(st.label)&&r.num!=='О-18'){
      if(r.num!=='О-27')layers.unshift([st.label,r.num==='Г-02'?'Молодой картофель':'Картофель',420,550,r.num==='Г-02'?24:10]);
      continue;
    }
    const v=st.items.map(x=>{const ing=r.ingredients.find(i=>i.n===x.name),g=ing?weightGrams(ing.a):null;return g==null?null:g*x.mlg*scale;});
    if(v.some(x=>x==null))continue;
    const sum=v.reduce((s,n)=>s+n,0),volume=(Math.max(...v,sum*st.mix)+(old&&st.extraOld?st.extraOld:st.extra)*scale)/1000;
    const cap=st.pot||S.settings.panLiters?.[st.pan]||DEFAULT_PANS[st.pan],ratio=volume/cap;
    const level=ratio>=1.05?'danger':ratio>=.75?'warn':'ok';
    const batches=st.layer&&ratio>=.75?Math.ceil(volume/(cap*.65)):ratio>=.9?Math.ceil(volume/(cap*.85)):1;
    stages.push({...st,volume,cap,ratio,level,batches,extraMinutes:(batches-1)*st.minutes});
  }
  return layers.map(x=>fryingStage(r,scale,x)).filter(Boolean).concat(stages);
}
function serviceTime(r,p,stages=stageVolumes(r,p)){
  if(festiveRecipe(r)){
    const mini=r.num==='Д-18'&&p<=2,high=mini?780:r.timeTotal;
    return {high,low:high,first:0,extra:0,active:mini?55:r.timeActive,prep:0};
  }
  const scale=p/(r.portionsBase||1),full=stages.filter(x=>x.mass);
  const prep=full.length?Math.max(0,Math.ceil(scale-1))*5:0;
  const extra=stages.reduce((s,x)=>s+x.extraMinutes,prep);
  // При уменьшении порций вычитаем только заведомо отпавшую партию.
  const saved=full.filter(x=>x.product==='Картофель'||x.product==='Молодой картофель')
    .reduce((s,x)=>s+Math.max(0,x.included-x.batches)*x.minutes,0);
  const high=(r.timeTotal||0)+extra-saved,active=Math.min(high,(r.timeActive||r.timeTotal||0)+extra-Math.round(saved/2));
  const spread=full.length||verifiedDish(r)&&!r.num.startsWith('С-')?5:0;
  const low=Math.max(1,high-spread-full.reduce((s,x)=>s+x.extraMinutes-x.extraMin,0));
  const dish=full.find(x=>x.product==='Картофель');
  const first=r.num==='О-39'&&verifiedDish(r)&&dish?.batches>1?high-(dish.batches-1)*dish.minutes:0;
  return {high,low,first,extra,active,prep};
}
function timeRange(a,b){return (a===b?'около '+b:a+'-'+b)+' мин';}
function timePreview(r,p){
  if(festiveRecipe(r)){
    const [total,active]=dessertTimes(r,p);
    return '<div class="service-time"><b>Работа · '+active+'</b><span>До подачи · '+total+'</span></div>';
  }
  if(!r.timeTotal)return '';
  const stages=stageVolumes(r,p),{low,high,first,extra}=serviceTime(r,p,stages);
  if(!extra&&low===high)return '';
  const morning=hasEvening(r)?r.timeTotal-r.timeMorning:0;
  const label=morning?'Утром':'Всё блюдо';
  return '<div class="service-time">'+(first?'<b>Первая порция · '+timeRange(first-5,first)+'</b>':'')+
    '<span>'+label+' · '+timeRange(low-morning,high-morning)+'</span></div>';
}
function panStepHint(r,p,steps){
  if(!checkedPlanSteps(r))return;
  for(const st of stageVolumes(r,p).filter(s=>s.mass&&s.batches>1)){
    const index=st.product==='Картофель'?steps.findIndex(s=>/жарь дольки|обжаривания долек|Обжарь дольки/i.test(s)):
      st.product==='Молодой картофель'?2:st.label==='Фри'?0:r.num==='О-30'||r.num.startsWith('З-')?2:
      steps.findIndex(s=>/обжарь (пластины|филе|на оставшемся)|прижми каждую котлету/i.test(s));
    if(index>=0&&steps[index])steps[index]+=' '+batchText(st)+'.';
  }
}

function batchRating(r){
  const e=reviewedQuantityRule(r);
  if(!e||!r.steps.every((s,i)=>e.steps[i]?.h===quantityHash(s))||e.steps.length!==r.steps.length)return null;
  return BATCH_RATINGS[r.num]||(String(r.num).startsWith('С-')?'prep':null);
}
function batchAdviceHTML(r,p){
  const rating=batchRating(r);if(!rating)return '';
  const title={high:'Подходит для пакетной готовки',prep:'Лучше заготовить компоненты / готовить партиями',low:'Лучше готовить непосредственно перед едой'}[rating];
  const note=(r.sauceKey==='none'&&r.num==='О-30'?'Подготовь фарш, жарь лепёшки перед едой.':
    r.sauceKey==='none'&&r.num==='О-32'?'Булочки и дольки лучше свежими.':
    r.num==='О-39'&&verifiedDish(r)?'Фарш можно приготовить заранее. Дольки лучше обжаривать перед подачей.':BATCH_NOTES[r.num])||(rating==='high'?'Удобно разделять на контейнеры, но учитывай время охлаждения и объём посуды.':rating==='prep'?'При большом объёме раздели этапы; проверь, сохраняется ли текстура после разогрева.':'Хрустящая корочка и свежая сборка ухудшаются при хранении.');
  const store='';
  return '<details class="batch-advice"><summary>'+esc(title)+'</summary><p>'+esc(note+(String(r.num).startsWith('С-')?' Для холодного соуса соблюдай срок из рецепта.':store))+'</p></details>';
}
function capacityHTML(r,p){
  if(festiveRecipe(r))return dessertHint(r,p);
  const stages=stageVolumes(r,p),flag=stages.some(x=>x.level==='danger')?'danger':stages.some(x=>x.level==='warn')?'warn':'ok';
  const layer=/пицца|бургер|тако|кармашк|шницел|кацу|стейк|кесадиль/i.test(r.title);
  const layerHint=layer?'<p class="set-hint">Готовь изделия по одному или свободным слоем; площадь дна важнее общего объёма.</p>':'';
  if(!stages.length)return (p>(r.portionsBase||1)*1.5&&/сковород|кастрюл|форм|ковш/i.test(r.inventory||'')?'<div class="pkg-hint">Вместимость для этого рецепта не рассчитана: проверь каждый этап и при необходимости готовь партиями.</div>':'')+layerHint+batchAdviceHTML(r,p);
  const extra=stages.reduce((s,x)=>s+x.extraMinutes,0),summary=flag==='danger'?'ALARM! Вероятное переполнение посуды':flag==='warn'?'Высокая загрузка посуды':'Расчёт загрузки посуды';
  const line=x=>x.mass?'<div class="capacity-row"><b>'+esc(x.label)+'</b><span>Сковорода 28 см · '+quantityNumber(x.mass)+' г до приготовления</span><span>'+batchText(x)+'. Разложи свободным слоем.</span></div>':'<div class="capacity-row"><b>'+esc(x.label)+'</b><span>'+esc(x.pot?'Кастрюля (номинально)':'Сковорода '+x.pan+' см')+' · ~'+quantityNumber(x.volume)+' / '+quantityNumber(x.cap)+' л ('+Math.round(x.ratio*100)+'%)</span><div class="capacity-track"><i class="'+x.level+'" style="width:'+Math.min(100,x.ratio*100)+'%"></i></div>'+(x.level==='danger'?'<span class="capacity-emphasis">Раздели на '+x.batches+' захода или используй более вместительную посуду.</span>':x.level==='warn'?'<span>Перемешивай осторожно'+(x.batches>1?'; при необходимости '+x.batches+' захода'+(x.layer?' для корочки':''):'')+'.</span>':'')+(x.layer?'<span>Для корочки и изделий требуется свободная укладка; объём не определяет площадь дна.</span>':'')+'</div>';
  return '<details class="capacity-box '+(flag==='danger'?'capacity-danger':flag==='warn'?'capacity-warn':'')+'"'+(flag!=='ok'?' open':'')+'><summary>'+esc(summary)+'</summary>'+stages.map(line).join('')+(extra?'<p class="set-hint">Дополнительные заходы уже учтены в оценке времени · до +'+extra+' мин на последовательные этапы.</p>':'')+'<p class="set-hint">Для жарки важны размер кусочков и площадь дна. Число заходов примерное. Для объёмных этапов порог предупреждения 75%. Воду и пену при варке проверь отдельно.</p></details>'+layerHint+batchAdviceHTML(r,p);
}
function meatHintHTML(r,p){
  return packHintsHTML(r,p)+capacityHTML(r,p)+conflictHTML(r);
}
function packHintsHTML(r,p){
  const lines=[];
  for(const [n,g] of ingredientMasses(r,p)){const size=packageSize(n);
    if(size>0){const packs=Math.ceil(g/size-1e-8),rest=Math.max(0,packs*size-g);lines.push('<div class="pkg-hint"><b>'+esc(n)+': '+quantityNumber(g)+' г</b> - '+packs+' уп. по '+quantityNumber(size)+' г'+(rest>.005?' · останется '+quantityNumber(rest)+' г':' · без остатка')+'</div>');}
    else if(n==='Филе куриной грудки / индейки')lines.push('<div class="pkg-hint"><b>Филе грудки: '+quantityNumber(g)+' г</b> · упаковки переменного веса, сверяй этикетку.</div>');
  }
  return (lines.length>3?lines.slice(0,2).join('')+'<details class="cost-box"><summary>Остальные упаковки ('+(lines.length-2)+')</summary>'+lines.slice(2).join('')+'</details>':lines.join(''));
}


function preferenceNames(){
  const names=new Set(fullStockCatalog().map(p=>p.name));
  for(const r of RECIPES)for(const i of r.ingredients.flatMap(expandIngredient))if(!DATA.noBuy.includes(i.n))names.add(preferenceCanon(i.n));
  for(const n of S.settings.excludedProducts||[])names.add(preferenceCanon(n));
  return [...names].sort((a,b)=>a.localeCompare(b,'ru'));
}
function preferenceRows(q=''){
  const wrap=$('#excludedRows');if(!wrap)return;
  const selected=new Set((S.settings.excludedProducts||[]).map(preferenceCanon));
  wrap.innerHTML=preferenceNames().filter(n=>n.toLowerCase().includes(q.toLowerCase())).map(n=>'<label class="pref-row"><input type="checkbox" data-exclude-product="'+esc(n)+'"'+(selected.has(n)?' checked':'')+'><span>'+esc(n)+'</span></label>').join('')||'<p class="set-hint">Ничего не найдено</p>';
  const sum=$('#excludeSummary');if(sum)sum.textContent='Выбрано: '+selected.size+' · скрыто рецептов: '+(RECIPES.length-allowedRecipes().length)+(S.settings.exclusionsEnabled===false?' (пауза)':'');
}
function refreshPreferenceUI(){
  save();renderAll();preferenceRows($('#excludedSearch')?.value||'');
  const enabled=$('#excludeEnabled');if(enabled)enabled.checked=S.settings.exclusionsEnabled!==false;
}
function weightControlHTML(r,p,mode,id=''){
  const m=primaryMeat(r);if(!m)return '';
  const g=quantityNumber(m.grams*p/(r.portionsBase||1)).replace(',','.');
  const attrs=' data-weight-mode="'+mode+'" data-num="'+esc(r.num)+'" data-id="'+esc(id)+'"';
  const unit=packageSize(m.name)||500;
  return '<div class="weight-scale"><label>Вес: '+esc(m.name)+' <span><input type="number" min="1" max="50000" step="any" inputmode="decimal" value="'+esc(g)+'"'+attrs+'> г</span></label><div class="weight-presets">'+[unit,2*unit,3*unit].map(w=>'<button type="button" class="btn btn-soft" data-action="weight-preset" data-grams="'+w+'"'+attrs+'>'+quantityNumber(w/1000)+' кг</button>').join('')+'</div><small>Порции, ингредиенты, инструкция и КБЖУ пересчитываются по выбранному весу.</small></div>';
}
function applyWeight(t,value){
  const mode=t.dataset.weightMode,id=t.dataset.id,num=t.dataset.num,d=S.cooking.dishes.find(x=>x.id===id);
  const r=mode==='cook'?d?.recipe:mode==='modal'?modalDish(num):REC_BY_NUM[num];
  if(!r)return;
  const p=portionsForWeight(r,value);
  if(!Number.isFinite(p)){toast('Укажи вес, соответствующий 0,5-100 порциям');if(mode==='modal')renderModalScale(r);else if(mode==='cook')renderCooking();else renderCookPickScale(r);return;}
  if(mode==='modal'){MODAL_PORT={...MODAL_PORT,num,p};renderModalScale(r);}
  else if(mode==='picker'){const inp=$('#cookPickPortions');if(inp){inp.value=p;renderCookPickScale(r);}}
  else if(mode==='cook'&&d){changeCookingField({dataset:{id,cookField:'portions'},value:p});}
}
function renderCookPickScale(r){
  const p=portionNumber($('#cookPickPortions')?.value,r.portionsBase||1),wrap=$('#cookPickScale');
  if(wrap)wrap.innerHTML=sauceLine(r,'picker')+timePreview(r,p)+weightControlHTML(r,p,'picker')+meatHintHTML(r,p);
}
function substitutionConflict(x){
  const ex=excludedSet(),t=String(x.to||'').toLowerCase().replace(/ё/g,'е');
  if(!ex.size)return false;
  const aliases={'Сыр гауда':/гауд/,'Сыр чеддер':/чеддер/,'Моцарелла для пиццы':/моцарелл/,'Моцарелла':/моцарелл/,'Фета':/фет/,'Сыр пармезан':/пармезан|грана падано/,'Томаты черри':/помидор|томат/,'Молодой картофель мелкий':/картофел/,'Перец сладкий свежий':/сладк.*перец|резаный перец/,'Перец резаный замороженный':/резаный перец|сладк.*перец/,'Творог 9%':/творог/,'Кетчуп':/кетчуп/,'Соевый соус легкий':/соев/,'Чеснок свежий':/чеснок/,'Овсяные хлопья':/овсян/,'Греческий йогурт':/йогурт/,'Фарш из птицы':/фарш/,'Филе куриной грудки / индейки':/грудк|филе.*индейк/,'Готовое запеченное филе грудки':/готовое филе/,'Стручковая фасоль замороженная':/стручков.*фасол/,'Брокколи замороженная':/брокколи/,'Бананы':/банан/,'Голубика свежая':/голубик|черник/,'Ягоды замороженные (вишня, клубника, черника)':/ягод|вишн|черник|клубник/,'Рис круглозерный или жасмин':/рис/,'Паста из твердых сортов (фузилли, спагетти)':/паст[аы]|макарон/,'Хлеб тостовый / бриоши':/хлеб|бриош/};
  for(const n of ex){const a=aliases[n];if(a?.test(t)||t.includes(n.toLowerCase().replace(/ё/g,'е')))return true;}
  return false;
}

const DAY_IDS = DATA.days.map(d => d[0]);
const DAY_NAMES = DATA.days.map(d => d[1]);
const SLOT_IDS = DATA.slots.map(s => s[0]);
const SLOT_NAMES = DATA.slots.map(s => s[1]);

const STORAGE_56=Object.freeze({"З-38":{"sig":"8eaa4abc","exp":"8eaa4abc","rice":false,"kind":"fresh","hours":24},"З-39":{"sig":"83263e27","exp":"83263e27","rice":false,"kind":"fresh","hours":24},"З-40":{"sig":"b4b3bf2d","exp":"b4b3bf2d","rice":false,"kind":"fresh","hours":24},"З-41":{"sig":"dcfac8c8","exp":"dcfac8c8","rice":false,"kind":"fresh","hours":24},"З-42":{"sig":"b2682cee","exp":"b2682cee","rice":false,"kind":"fresh","hours":24},"З-43":{"sig":"893a3644","exp":"893a3644","rice":false,"kind":"fresh","hours":24},"З-44":{"sig":"b08f6283","exp":"b08f6283","rice":false,"kind":"fresh","hours":24},"З-45":{"sig":"e4686df7","exp":"e4686df7","rice":false,"kind":"fresh","hours":24},"З-46":{"sig":"a72b88d1","exp":"a72b88d1","rice":false,"kind":"fresh","hours":24},"З-47":{"sig":"ac509c44","exp":"ac509c44","rice":false,"kind":"fresh","hours":24},"З-48":{"sig":"67e7845c","exp":"67e7845c","rice":false,"kind":"fresh","hours":24},"З-49":{"sig":"c35d8561","exp":"c35d8561","rice":false,"kind":"fresh","hours":24},"З-50":{"sig":"5b5b1657","exp":"5b5b1657","rice":false,"kind":"fresh","hours":24},"З-51":{"sig":"bad904cb","exp":"bad904cb","rice":false,"kind":"fresh","hours":24},"З-01":{"sig":"ad47ace7","exp":"ad47ace7","rice":false,"kind":"fresh","hours":24},"З-02":{"sig":"b8027ea0","exp":"b8027ea0","rice":false,"kind":"fresh","hours":24},"З-03":{"sig":"3a38ae79","exp":"3a38ae79","rice":false,"kind":"fresh","hours":24},"З-04":{"sig":"bb9cd113","exp":"bb9cd113","rice":true,"kind":"component","hours":24},"З-05":{"sig":"3598d22b","exp":"3598d22b","rice":false,"kind":"cold","hours":48},"З-06":{"sig":"01438617","exp":"01438617","rice":false,"kind":"fresh","hours":24},"О-01":{"sig":"b7bd0ff9","exp":"b7bd0ff9","rice":false,"kind":"component","hours":48},"О-02":{"sig":"8b02e4c1","exp":"8b02e4c1","rice":false,"kind":"component","hours":48},"О-03":{"sig":"96b2a437","exp":"96b2a437","rice":false,"kind":"component","hours":48},"П-01":{"sig":"d68fb25d","exp":"d68fb25d","rice":true,"kind":"component","hours":24},"П-02":{"sig":"817c4d36","exp":"817c4d36","rice":false,"kind":"component","hours":48},"П-03":{"sig":"6ca7e56f","exp":"6ca7e56f","rice":false,"kind":"component","hours":48},"П-04":{"sig":"d8f04eb6","exp":"d8f04eb6","rice":false,"kind":"freeze","hours":48},"П-05":{"sig":"459f66b8","exp":"459f66b8","rice":false,"kind":"freeze","hours":48},"Г-01":{"sig":"bab41b5e","exp":"bab41b5e","rice":false,"kind":"freeze","hours":48},"З-07":{"sig":"fa6917c2","exp":"fa6917c2","rice":false,"kind":"fresh","hours":24},"О-04":{"sig":"2ffc05df","exp":"2ffc05df","rice":false,"kind":"fresh","hours":24},"О-08":{"sig":"303cea35","exp":"303cea35","rice":false,"kind":"component","hours":48},"Д-01":{"sig":"0430063f","exp":"0430063f","rice":false,"kind":"frozen","hours":24},"З-08":{"sig":"31e4d4e3","exp":"31e4d4e3","rice":false,"kind":"fresh","hours":24},"О-05":{"sig":"96c8fda9","exp":"96c8fda9","rice":false,"kind":"freeze","hours":48},"О-06":{"sig":"ad1defd2","exp":"ad1defd2","rice":true,"kind":"freeze","hours":24},"О-07":{"sig":"14c68713","exp":"14c68713","rice":false,"kind":"component","hours":48},"Г-02":{"sig":"fbf3e180","exp":"fbf3e180","rice":false,"kind":"component","hours":48},"Г-03":{"sig":"255742e8","exp":"255742e8","rice":true,"kind":"freeze","hours":24},"Г-04":{"sig":"b5240959","exp":"b5240959","rice":true,"kind":"freeze","hours":24},"М-01":{"sig":"97dc804d","exp":"97dc804d","rice":false,"kind":"component","hours":48},"М-02":{"sig":"41cbfe2a","exp":"41cbfe2a","rice":false,"kind":"freeze","hours":48},"М-03":{"sig":"ac653e52","exp":"ac653e52","rice":false,"kind":"freeze","hours":48},"М-04":{"sig":"88de8684","exp":"88de8684","rice":false,"kind":"component","hours":48},"Д-02":{"sig":"9a58fe19","exp":"9a58fe19","rice":false,"kind":"frozen","hours":24},"Д-03":{"sig":"ceb8ec94","exp":"ceb8ec94","rice":false,"kind":"cold","hours":48},"Д-04":{"sig":"a8d1d5b6","exp":"a8d1d5b6","rice":false,"kind":"component","hours":48},"Д-05":{"sig":"94406ba5","exp":"94406ba5","rice":false,"kind":"cold","hours":48},"З-09":{"sig":"f67af7ca","exp":"f67af7ca","rice":false,"kind":"fresh","hours":24},"З-10":{"sig":"2e260880","exp":"2e260880","rice":false,"kind":"fresh","hours":24},"З-11":{"sig":"c646f5b5","exp":"c646f5b5","rice":false,"kind":"fresh","hours":24},"З-12":{"sig":"461df743","exp":"461df743","rice":false,"kind":"fresh","hours":24},"Г-05":{"sig":"59789531","exp":"59789531","rice":false,"kind":"component","hours":48},"Г-06":{"sig":"2f6362c2","exp":"2f6362c2","rice":false,"kind":"component","hours":48},"П-06":{"sig":"39b0c572","exp":"39b0c572","rice":true,"kind":"freeze","hours":24},"Д-06":{"sig":"227ddb48","exp":"227ddb48","rice":false,"kind":"cold","hours":48},"Д-07":{"sig":"9b4595a7","exp":"9b4595a7","rice":false,"kind":"frozen","hours":24},"Д-08":{"sig":"b58ad5e9","exp":"b58ad5e9","rice":false,"kind":"fresh","hours":24},"О-09":{"sig":"7e71e89c","exp":"7e71e89c","rice":false,"kind":"freeze","hours":48},"О-10":{"sig":"af23badd","exp":"af23badd","rice":true,"kind":"component","hours":24},"О-11":{"sig":"4dc88069","exp":"4dc88069","rice":true,"kind":"freeze","hours":24},"О-12":{"sig":"05dcc020","exp":"05dcc020","rice":false,"kind":"component","hours":48},"О-13":{"sig":"c5a5a7eb","exp":"c5a5a7eb","rice":false,"kind":"freeze","hours":48},"О-14":{"sig":"50e9e523","exp":"50e9e523","rice":false,"kind":"freeze","hours":48},"О-15":{"sig":"3744e7aa","exp":"3744e7aa","rice":false,"kind":"component","hours":48},"Г-07":{"sig":"f5ad0848","exp":"f5ad0848","rice":false,"kind":"component","hours":48},"Г-08":{"sig":"aab3e26e","exp":"aab3e26e","rice":false,"kind":"component","hours":48},"Г-09":{"sig":"254a9912","exp":"254a9912","rice":false,"kind":"component","hours":48},"Г-10":{"sig":"09983fbb","exp":"09983fbb","rice":false,"kind":"freeze","hours":48},"Г-11":{"sig":"a081dc68","exp":"a081dc68","rice":false,"kind":"component","hours":48},"М-05":{"sig":"0eee88bd","exp":"0eee88bd","rice":false,"kind":"component","hours":48},"З-13":{"sig":"28e88a4b","exp":"28e88a4b","rice":false,"kind":"fresh","hours":24},"Д-09":{"sig":"cc711cef","exp":"cc711cef","rice":false,"kind":"fresh","hours":24},"Д-10":{"sig":"2c4bc140","exp":"2c4bc140","rice":false,"kind":"cold","hours":48},"Д-11":{"sig":"27e847e4","exp":"27e847e4","rice":false,"kind":"component","hours":48},"П-07":{"sig":"64386805","exp":"64386805","rice":false,"kind":"component","hours":48},"П-08":{"sig":"ad598a31","exp":"ad598a31","rice":true,"kind":"freeze","hours":24},"З-14":{"sig":"6f67e22a","exp":"6f67e22a","rice":false,"kind":"fresh","hours":24},"З-15":{"sig":"063c39e2","exp":"063c39e2","rice":false,"kind":"fresh","hours":24},"О-16":{"sig":"58369a98","exp":"58369a98","rice":false,"kind":"freeze","hours":48},"О-17":{"sig":"f77d8ff5","exp":"f77d8ff5","rice":false,"kind":"component","hours":48},"О-18":{"sig":"25c0bd67","exp":"25c0bd67","rice":false,"kind":"component","hours":48},"П-09":{"sig":"ca562151","exp":"ca562151","rice":false,"kind":"freeze","hours":48},"П-10":{"sig":"e4c4f433","exp":"e4c4f433","rice":false,"kind":"component","hours":48},"Г-12":{"sig":"739a7527","exp":"739a7527","rice":false,"kind":"component","hours":48},"М-06":{"sig":"43e28f60","exp":"43e28f60","rice":false,"kind":"freeze","hours":48},"Д-12":{"sig":"6360f87a","exp":"6360f87a","rice":false,"kind":"fresh","hours":24},"Д-13":{"sig":"3556b39c","exp":"3556b39c","rice":false,"kind":"frozen","hours":24},"Д-14":{"sig":"ffde97d2","exp":"ffde97d2","rice":false,"kind":"cold","hours":48},"Д-15":{"sig":"4cc83029","exp":"4cc83029","rice":false,"kind":"component","hours":48},"З-16":{"sig":"eb463d47","exp":"eb463d47","rice":false,"kind":"fresh","hours":24},"О-19":{"sig":"664bc7e7","exp":"664bc7e7","rice":true,"kind":"component","hours":24},"П-11":{"sig":"6c251558","exp":"6c251558","rice":false,"kind":"component","hours":48},"Г-13":{"sig":"70735826","exp":"70735826","rice":true,"kind":"freeze","hours":24},"З-17":{"sig":"58122b2c","exp":"58122b2c","rice":false,"kind":"fresh","hours":24},"З-18":{"sig":"5b3646b9","exp":"5b3646b9","rice":false,"kind":"fresh","hours":24},"Д-16":{"sig":"e10e19e2","exp":"e10e19e2","rice":false,"kind":"fresh","hours":24},"Д-17":{"sig":"a5003b2a","exp":"a5003b2a","rice":false,"kind":"fresh","hours":24},"З-19":{"sig":"40493b62","exp":"40493b62","rice":false,"kind":"fresh","hours":24},"З-20":{"sig":"e7845e61","exp":"e7845e61","rice":false,"kind":"fresh","hours":24},"З-21":{"sig":"1347360c","exp":"1347360c","rice":false,"kind":"fresh","hours":24},"З-22":{"sig":"952464af","exp":"952464af","rice":false,"kind":"fresh","hours":24},"З-23":{"sig":"26f513c0","exp":"26f513c0","rice":false,"kind":"fresh","hours":24},"З-24":{"sig":"a7c7f7f3","exp":"a7c7f7f3","rice":false,"kind":"fresh","hours":24},"З-25":{"sig":"d72d4fb1","exp":"d72d4fb1","rice":false,"kind":"fresh","hours":24},"З-26":{"sig":"ab7dbc98","exp":"ab7dbc98","rice":false,"kind":"fresh","hours":24},"З-27":{"sig":"ca2ed30a","exp":"ca2ed30a","rice":false,"kind":"fresh","hours":24},"З-28":{"sig":"af4bf3b5","exp":"af4bf3b5","rice":false,"kind":"fresh","hours":24},"З-29":{"sig":"e3de37d2","exp":"e3de37d2","rice":false,"kind":"fresh","hours":24},"З-30":{"sig":"7c285859","exp":"7c285859","rice":false,"kind":"fresh","hours":24},"З-31":{"sig":"1b1fc428","exp":"1b1fc428","rice":false,"kind":"fresh","hours":24},"З-32":{"sig":"c1460534","exp":"c1460534","rice":false,"kind":"component","hours":48},"З-33":{"sig":"56fc7f64","exp":"56fc7f64","rice":false,"kind":"component","hours":48},"З-34":{"sig":"8b26023f","exp":"8b26023f","rice":false,"kind":"component","hours":48},"О-20":{"sig":"3557fd49","exp":"3557fd49","rice":false,"kind":"fresh","hours":24},"О-21":{"sig":"0b9c502f","exp":"0b9c502f","rice":false,"kind":"fresh","hours":24},"О-22":{"sig":"4060e28a","exp":"4060e28a","rice":false,"kind":"fresh","hours":24},"Г-14":{"sig":"05afd320","exp":"05afd320","rice":false,"kind":"fresh","hours":24},"Г-15":{"sig":"8daa317c","exp":"8daa317c","rice":false,"kind":"fresh","hours":24},"З-35":{"sig":"95c43a67","exp":"95c43a67","rice":false,"kind":"fresh","hours":24},"З-36":{"sig":"1712e887","exp":"1712e887","rice":false,"kind":"fresh","hours":24},"З-37":{"sig":"5ece833b","exp":"5ece833b","rice":false,"kind":"fresh","hours":24},"Г-16":{"sig":"e6a2816d","exp":"e6a2816d","rice":false,"kind":"fresh","hours":24},"О-23":{"sig":"7229ac3b","exp":"7229ac3b","rice":false,"kind":"fresh","hours":24},"О-24":{"sig":"597a25b4","exp":"597a25b4","rice":false,"kind":"fresh","hours":24},"О-25":{"sig":"009ce2ff","exp":"009ce2ff","rice":false,"kind":"fresh","hours":24},"О-26":{"sig":"a2a24826","exp":"a2a24826","rice":false,"kind":"fresh","hours":24},"О-27":{"sig":"1407fdd1","exp":"1407fdd1","rice":false,"kind":"fresh","hours":24},"О-28":{"sig":"7ab279bf","exp":"7ab279bf","rice":false,"kind":"fresh","hours":24},"О-29":{"sig":"9cada666","exp":"9cada666","rice":true,"kind":"component","hours":24},"О-30":{"sig":"f3aaa036","exp":"f3aaa036","rice":false,"kind":"fresh","hours":24},"О-31":{"sig":"9df52823","exp":"9df52823","rice":false,"kind":"fresh","hours":24},"О-32":{"sig":"cad4b69c","exp":"cad4b69c","rice":false,"kind":"fresh","hours":24},"О-33":{"sig":"2b3ec6db","exp":"2b3ec6db","rice":false,"kind":"fresh","hours":24},"О-34":{"sig":"a32a5c1b","exp":"a32a5c1b","rice":false,"kind":"fresh","hours":24},"О-35":{"sig":"5a7d82d6","exp":"5a7d82d6","rice":false,"kind":"fresh","hours":24},"О-36":{"sig":"3db50cba","exp":"3db50cba","rice":true,"kind":"component","hours":24},"О-37":{"sig":"714bef33","exp":"714bef33","rice":true,"kind":"component","hours":24},"О-38":{"sig":"8a29bda9","exp":"8a29bda9","rice":false,"kind":"component","hours":48},"О-39":{"sig":"e9947170","exp":"e9947170","rice":false,"kind":"component","hours":48},"О-40":{"sig":"0d1290de","exp":"0d1290de","rice":true,"kind":"fresh","hours":24},"О-41":{"sig":"1d806f13","exp":"1d806f13","rice":true,"kind":"freeze","hours":24},"О-42":{"sig":"a5cbd75e","exp":"a5cbd75e","rice":true,"kind":"freeze","hours":24},"О-43":{"sig":"c901fff0","exp":"c901fff0","rice":false,"kind":"component","hours":48},"О-44":{"sig":"24caf1de","exp":"24caf1de","rice":false,"kind":"component","hours":48},"О-45":{"sig":"cce164d0","exp":"cce164d0","rice":true,"kind":"component","hours":24},"О-46":{"sig":"de3bef5a","exp":"de3bef5a","rice":true,"kind":"component","hours":24},"О-47":{"sig":"8813c7ce","exp":"8813c7ce","rice":true,"kind":"freeze","hours":24},"О-48":{"sig":"53b412cb","exp":"53b412cb","rice":true,"kind":"component","hours":24},"С-01":{"sig":"8a4e0447","exp":"8a4e0447","rice":false,"kind":"cold","hours":24},"С-02":{"sig":"3e6b0720","exp":"3e6b0720","rice":false,"kind":"cold","hours":24},"С-03":{"sig":"49ea686a","exp":"49ea686a","rice":false,"kind":"cold","hours":24},"С-04":{"sig":"163a65d5","exp":"163a65d5","rice":false,"kind":"cold","hours":24},"С-05":{"sig":"bdf9c720","exp":"bdf9c720","rice":false,"kind":"cold","hours":24},"С-06":{"sig":"b313dc9d","exp":"b313dc9d","rice":false,"kind":"cold","hours":24},"С-07":{"sig":"64b7cf4f","exp":"64b7cf4f","rice":false,"kind":"cold","hours":24},"С-08":{"sig":"3365f229","exp":"3365f229","rice":false,"kind":"component","hours":24}});

/* ---------- 5.6: approximate costs and storage guidance ---------- */
function normalizePriceCatalog(value){
  const out=Object.create(null);
  if(!value||typeof value!=='object'||Array.isArray(value))return out;
  for(const [name,v] of Object.entries(value).slice(0,1000)){
    if(!name||name.length>250||['__proto__','constructor','prototype'].includes(name)||!v||typeof v!=='object')continue;
    const price=Number(v.price),qty=Number(v.qty);
    if(v.price==null||v.price===''||!Number.isFinite(price)||price<=0||price>10000000||!Number.isFinite(qty)||qty<=0||qty>1000000||!['г','мл','шт'].includes(v.unit))continue;
    out[name]={price,qty,unit:v.unit,sku:String(v.sku||'').slice(0,100),updated:/^\d{4}-\d{2}-\d{2}$/.test(v.updated||'')?v.updated:'',source:String(v.source||'Ручной ввод').slice(0,100)};
  }
  return out;
}

/* ---------- 5.7: static verified product catalog and local overrides ---------- */
function productEntry57(name){return DATA.products57?.products?.[name]||null;}
function activeProduct57(name){
  const variants=productEntry57(name)?.variants||[],sku=S.settings.productVariants?.[name]||S.prices?.[name]?.sku;
  return variants.find(p=>p.sku===sku)||variants[0]||null;
}
function productLabel57(name){return productEntry57(name)?.label||name;}
function productWarning57(r){
  const warnings=[];
  for(const i of r.ingredients||[]){const n=ingredientStockName(i.n);if(n==='Тортильи пшеничные'&&/65 г|130 г|250 г/i.test(i.a))warnings.push('Твои тортильи 16 см и 30 г/шт. Для указанной закладки нужен крупный формат либо несколько маленьких лепёшек; не заменяй 65 г одной маленькой.');if(n==='Булочки для бургеров'&&/180 г|225 г/i.test(i.a))warnings.push('Клаб Дуо 70 г/шт.; исходная граммовка рассчитана на более крупные булочки.');}
  return [...new Set(warnings)].map(w=>'<p class="set-hint quantity-hint">'+esc(w)+'</p>').join('');
}
function productDefaultPrice57(name){
  const p=activeProduct57(name);
  if(!p||p.costBlocked||!p.regularPrice||!p.qty||!p.unit)return null;
  return {price:p.regularPrice,qty:p.qty,unit:p.unit,sku:p.sku,updated:p.updated,source:p.source};
}
function effectivePrice57(name){
  if((S.settings.hiddenPrices||[]).includes(name))return null;
  const local=S.prices?.[name],p=activeProduct57(name),chosen=S.settings.productVariants?.[name];
  if(local&&!(name==='Авокадо'&&local.sku==='21270')&&!(chosen&&local.sku&&local.sku!==chosen)){
    if(p?.costBlocked&&/ВкусВилл (?:MCP|CLI)/.test(local.source||''))return null;
    return local;
  }
  return productDefaultPrice57(name);
}
function displayPrice57(name){
  const v=effectivePrice57(name);if(v)return priceUnitText(v);
  const p=activeProduct57(name);return p&&!(S.settings.hiddenPrices||[]).includes(name)&&p.regularPrice?'~'+p.regularPrice+' ₽ / '+p.qty+' '+p.unit+' · уточнить выход':'Указать цену';
}
function resetImportedMcpPrices57(){
  const keys=Object.keys(S.prices||{}).filter(n=>productDefaultPrice57(n)&&S.prices[n].source==='ВкусВилл MCP, публичный каталог (регион не подтверждён)');
  if(!keys.length){toast('Нет старых цен MCP для замены');return;}
  if(!confirm('Вернуть справочные цены для '+keys.length+' старых записей MCP? Ручные и проверенные цены Твери сохранятся.'))return;
  for(const n of keys)delete S.prices[n];refreshPrices($('#priceProduct').value);toast('Справочные цены восстановлены: '+keys.length);
}
function selectProduct57(name,sku){
  const entry=productEntry57(name);if(!entry?.variants.some(p=>p.sku===sku))return;
  const local=S.prices?.[name];
  if(local?.sku&&local.sku!==sku&&!confirm('Для прежнего артикула есть локальная цена. Она сохранится в данных, но при выборе другого товара не будет применяться. Продолжить?')){renderPriceFields(name);return;}
  S.settings.productVariants={...(S.settings.productVariants||{}),[name]:sku};
  S.settings.hiddenPrices=(S.settings.hiddenPrices||[]).filter(n=>n!==name);
  refreshPrices(name);
}
function productSummary57(name){
  const entry=productEntry57(name),p=activeProduct57(name);
  if(!p)return DATA.products57?.notes?.[name]?'<p class="set-hint">'+esc(DATA.products57.notes[name])+'</p>':'';
  const ns=p.nutrients||[],nut=['k','p','f','c'].map((k,i)=>{const vals=ns.map(n=>n[k]).filter(Number.isFinite);const u=i?' г':' ккал';return ['К','Б','Ж','У'][i]+' '+(!vals.length?'—':vals.length<ns.length?Math.min(...vals)+'–?'+u:Math.min(...vals)===Math.max(...vals)?Math.min(...vals)+u:Math.min(...vals)+'–'+Math.max(...vals)+u);}).join(' · ');
  const local=S.prices?.[name],warning=local&&local.sku&&local.sku!==p.sku?'Сохранена цена другого артикула '+local.sku+'. Проверь выбор. ':'';
  return '<div class="cost-box"><b>'+esc(p.name)+'</b><p class="set-hint">'+esc(p.store+' · ID '+p.sku+' · '+(p.regularPrice?p.regularPrice+' ₽ / '+p.qty+' '+p.unit:'цена не получена')+(p.price&&p.regularPrice!==p.price?' (акция '+p.price+' ₽ на дату выгрузки)':'')+(p.packCount>1?' · '+p.packCount+' шт.':'')+(p.packGrams?' · '+(p.packGramsApprox?'~':'')+p.packGrams+' г':''))+'</p>'+(p.url?'<a href="'+esc(vvSafeUrl(p.url))+'" target="_blank" rel="noopener noreferrer">Карточка товара</a>':'')+(entry.variants.length>1?'<label class="ed-l">Вариант товара</label><select class="inp" id="productVariant">'+entry.variants.map(x=>'<option value="'+esc(x.sku)+'"'+(p.sku===x.sku?' selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select>':'')+'<p class="set-hint">'+esc('На 100 г: '+nut)+'</p><p class="set-hint">'+esc(p.source+' · '+(p.updated||'без даты')+'. '+warning+(p.note||''))+'</p></div>';
}
function nutritionAuditHTML(r){
  const x=r.audit57;
  if(!x||r.custom||!Array.isArray(x.missing)||!Array.isArray(x.flags)||!Array.isArray(x.estimated)||!Array.isArray(x.omitted))return '';
  return '<details class="cost-box"><summary>'+esc(x.status==='recalculated'?'КБЖУ: оценка '+(x.edition==='5.10'?'5.10':x.edition==='5.9'?'5.9':x.edition==='5.8'?'5.8':'5.7'):'КБЖУ: прежняя оценка (неполный аудит)')+'</summary><p class="set-hint">'+esc((x.status==='recalculated'?'Оценка по ингредиентам. Этикетка и фактический выход могут отличаться.':'Старое значение сохранено: недостаточно данных для полного пересчёта.')+' Замена цены/артикула в запасах не пересчитывает сохранённые КБЖУ рецептов автоматически.')+'</p>'+(x.missing.length?'<p class="set-hint">Не хватает: '+esc(x.missing.join('; '))+'</p>':'')+(x.estimated.length?'<p class="set-hint">Оценочные данные: '+esc(x.estimated.join('; '))+'</p>':'')+(x.omitted.length?'<p class="set-hint">Не учтено без точного веса: '+esc(x.omitted.join('; '))+'</p>':'')+x.flags.map(n=>'<p class="set-hint">'+esc(n)+'</p>').join('')+'</details>';
}

function amountForPrice(raw,unit,name,priceRecord=null){
  const s=String(raw||'').trim().toLowerCase();
  if(/\/| или |вариант [аб]/i.test(s))return null;
  const parse=t=>{
    const m=t.match(/^(\d+(?:[.,]\d+)?)\s*(кг|г|мл|л|шт\.?|яйц[ао]?|яиц|ломтик(?:а|ов)?|штук(?:а|и)?)(?=$|[\s.,;)])/iu);
    if(!m)return null;
    const u=m[2],q=Number(m[1].replace(',','.'));
    return {q:q*(u==='кг'||u==='л'?1000:1),u:u==='кг'||u==='г'?'г':u==='л'||u==='мл'?'мл':'шт'};
  };
  const main=parse(s),par=s.match(/\(([^()]*)\)/),secondary=par?parse(par[1]):null;
  const variant=activeProduct57(name),same=variant&&(!priceRecord?.sku||priceRecord.sku===variant.sku);
  const gramsEach=same&&variant.packCount>1&&variant.packGrams&&!['Яйца куриные С1','Авокадо'].includes(name)?variant.packGrams/variant.packCount:null;
  if(gramsEach&&['Тортильи пшеничные','Булочки для бургеров'].includes(name)&&main?.u==='г'&&unit==='шт')return main.q/gramsEach;
  for(const a of [main,secondary])if(a&&a.u===unit)return a.q;
  if(gramsEach&&['Тортильи пшеничные','Булочки для бургеров'].includes(name)&&main?.u==='шт'&&unit==='г')return main.q*gramsEach;
  const density=/^Молоко УХТ/.test(name)?(same&&variant.packMl&&variant.packGrams?variant.packGrams/variant.packMl:1.03):/^(Оливковое масло|Кунжутное масло)/.test(name)?0.92:null;
  if(density&&main&&main.u==='г'&&unit==='мл')return main.q/density;
  if(density&&main&&main.u==='мл'&&unit==='г')return main.q*density;
  return null;
}
function baseCost57(r){
  if(r.custom)return null;
  const seed=SEED.recipes.find(x=>x.num===r.num),list=seed?.audit57?.baseCost;
  if(!Array.isArray(list)||recipePhotoSignature(r)!==recipePhotoSignature(seed))return null;
  return list;
}
function recipeCost(r,p){
  const rows=[],missing=new Set();let total=0,known=0;
  const base=baseCost57(r);
  if(r.kbjuAlt&&!base)return {total,known,missing:['Отдельные варианты рецепта: стоимость не суммируется'],rows};
  const scale=p/(r.portionsBase||1);
  for(const ing of (base||r.ingredients||[]).flatMap(expandIngredient)){
    if(DATA.noBuy.includes(ing.n))continue;
    const name=ingredientStockName(ing.n)||ing.n,v=effectivePrice57(name);
    const q=v?amountForPrice(ing.a,v.unit,name,v):null;
    const value=q==null?null:q*scale*v.price/v.qty;
    if(value==null||!Number.isFinite(value)){missing.add(name);rows.push({name,amount:ing.a,value:null});}
    else{known++;total+=value;rows.push({name,amount:ing.a,value});}
  }
  return {total,known,missing:[...missing],rows};
}
function costText(c,div=1){
  if(!c.known)return 'Цена не рассчитана';
  return '~'+Math.round(c.total/div).toLocaleString('ru-RU')+' ₽'+(c.missing.length?' + неучтённое':'');
}
function cardCostHTML(r){
  const c=recipeCost(r,1);
  return c.known?'<span class="cost-chip">'+esc(costText(c))+' / порция</span>':'';
}
function costDetailHTML(r,p){
  const c=recipeCost(r,p);
  return '<details class="cost-box"><summary>Себестоимость: '+esc(costText(c))+(c.known?' · '+esc(costText(c,p))+'/порция':'')+'</summary><p class="set-hint">Оценка использованного количества; без учёта закупки целых пачек, скидок и отходов.'+(baseCost57(r)?' Только базовый вариант.':'')+'</p>'+c.rows.map(x=>'<div class="cost-line"><span>'+esc(x.name)+'</span><b>'+esc(x.value==null?'нет цены / меры':'~'+Math.round(x.value)+' ₽')+'</b></div>').join('')+(c.missing.length?'<p class="set-hint">Не учтено: '+esc(c.missing.join(', '))+'. Заполни цену и единицу в запасах.</p>':'')+'<button class="btn btn-ghost" data-action="prices-open">Цены продуктов</button></details>';
}
function sessionCost(c){
  let total=0,known=0;const missing=new Set();
  for(const d of c.dishes){const x=recipeCost(d.recipe,d.p);total+=x.total;known+=x.known;x.missing.forEach(n=>missing.add(n));}
  return {total,known,missing:[...missing]};
}
function priceUnitText(v){return v?'~'+Math.round(v.price*(v.unit==='шт'?1:1000)/v.qty)+' ₽/'+(v.unit==='г'?'кг':v.unit==='мл'?'л':'шт.'):'Указать цену';}


/* ---------- 5.6.2: reviewed candidates from same-origin public catalog snapshot ---------- */
function vvSafeUrl(value){
  if(typeof value!=='string'||!value)return '';
  try{const u=new URL(value);return u.protocol==='https:'&&['vkusvill.ru','www.vkusvill.ru','globus.ru','www.globus.ru'].includes(u.hostname)&&!u.username&&!u.password?u.href:'';}catch(e){return '';}
}
function normalizeVvSnapshot(raw){
  if(!raw||raw.schema!==1||raw.region!=='public'||!raw.items||typeof raw.items!=='object'||Array.isArray(raw.items))throw Error('Некорректный справочник');
  const result={generatedAt:String(raw.generatedAt||'').slice(0,40),items:Object.create(null),confirmed:Object.create(null),skipped:Object.create(null),errors:Object.create(null),notes:Object.create(null)};
  for(const field of ['items','confirmed'])for(const [name,list] of Object.entries(raw[field]||{}).slice(0,1000)){
    if(!Array.isArray(list)||['__proto__','constructor','prototype'].includes(name))continue;
    result[field][name]=list.slice(0,10).filter(p=>p&&/^\d{1,15}$/.test(String(p.sku))&&typeof p.name==='string'&&(p.price===null||Number.isFinite(p.price)&&p.price>0&&p.price<=10000000)).map(p=>({sku:String(p.sku),name:p.name.slice(0,250),price:p.price,priceUnit:String(p.priceUnit||'').slice(0,40),weight:String(p.weight||'').slice(0,40),qty:Number.isFinite(p.qty)&&p.qty>0&&p.qty<=1000000?p.qty:null,unit:['г','мл','шт'].includes(p.unit)?p.unit:'',url:vvSafeUrl(p.url),updated:/^\d{4}-\d{2}-\d{2}$/.test(p.updated||'')?p.updated:'',source:String(p.source||'ВкусВилл MCP, публичный каталог (регион не подтверждён)').slice(0,100),store:p.store==='Глобус'?'Глобус':'ВкусВилл',note:String(p.note||'').slice(0,250)}));
  }
  for(const field of ['skipped','errors','notes'])for(const [name,reason] of Object.entries(raw[field]||{}).slice(0,1000))if(!['__proto__','constructor','prototype'].includes(name))result[field][name]=String(reason).slice(0,300);
  return result;
}
async function loadVvSnapshot(){
  const response=await fetch('./vkusvill-candidates.json',{cache:'no-cache'});
  if(!response.ok)throw Error('HTTP '+response.status);
  return normalizeVvSnapshot(await response.json());
}
function confirmedPricePatch(snapshot,existing,names){
  const out=Object.create(null),allowed=new Set(names);
  for(const [name,list] of Object.entries(snapshot.confirmed)){
    const p=list[0];
    if(!allowed.has(name)||Object.hasOwn(existing,name)||name==='Бананы'||!p||p.store!=='ВкусВилл'||p.source!=='ВкусВилл MCP, публичный каталог (регион не подтверждён)'||!p.updated||!p.qty||!p.unit||!p.price)continue;
    out[name]={price:p.price,qty:p.qty,unit:p.unit,sku:p.sku,updated:p.updated,source:p.source};
  }
  return normalizePriceCatalog(out);
}
async function fillConfirmedPrices(){
  const select=$('#priceProduct');if(!select)return;
  try{
    const snapshot=await loadVvSnapshot();
    if($('#priceProduct')!==select)return;
    const patch=confirmedPricePatch(snapshot,S.prices,fullStockCatalog().map(p=>p.name)),n=Object.keys(patch).length;
    if(!n){toast('Новых подтверждённых цен нет. Сохранённые цены не изменены.');return;}
    if(!confirm('Заполнить '+n+' пустых цен из публичного каталога ВкусВилла? Цены не подтверждены для Твери. Существующие цены сохранятся.'))return;
    S.prices=normalizePriceCatalog({...S.prices,...patch});refreshPrices(select.value);toast('Заполнено цен: '+n);
  }catch(e){toast('Не удалось загрузить справочник; цены не изменены');}
}
function vvPanelHTML(name){
  return '<details class="pref-details"><summary>ВкусВилл / Глобус · товары</summary><p class="set-hint">Указанные артикулы отмечены как выбранные. Остальные варианты требуют проверки. Публичные цены не подтверждены для Твери; архивные цены помечены отдельно.</p><div class="weight-presets"><button class="btn btn-soft" data-action="vv-search">Показать товары</button><button class="btn btn-ghost" data-action="vv-site">Открыть ВкусВилл</button></div><div id="vvResults" aria-live="polite"></div><label class="pref-row"><input type="checkbox" id="vvTver"> Цена проверена мной для Твери</label></details><input type="hidden" id="vvSource" value=""><input type="hidden" id="vvUpdated" value=""><input type="hidden" id="vvOriginal" value="">';
}
let vvCandidates=null;
async function searchVvPrices(){
  const product=$('#priceProduct'),box=$('#vvResults');if(!product||!box)return;
  const name=product.value,token={name,box,products:[]};vvCandidates=token;box.textContent='Загрузка справочника...';
  try{
    const snapshot=await loadVvSnapshot();
    if(vvCandidates!==token||$('#vvResults')!==box||$('#priceProduct')?.value!==name)return;
    const preferred=snapshot.confirmed[name]||[],rows=preferred.length?preferred:snapshot.items[name]||[];token.products=rows;
    const note=snapshot.notes[name]?'<p class="set-hint">'+esc(snapshot.notes[name])+'</p>':'';
    if(!rows.length){box.textContent=snapshot.notes[name]||snapshot.skipped[name]||snapshot.errors[name]||'Вариантов в текущем справочнике пока нет. Можно открыть сайт и указать цену вручную.';return;}
    const linked=S.prices?.[name]?.sku;
    box.innerHTML=note+'<p class="set-hint">'+(preferred.length?'Подтверждённые артикулы: ':'Непроверенные варианты: ')+rows.length+'</p>'+rows.map((p,i)=>'<div class="vv-result"><b>'+esc(p.name)+'</b><p class="set-hint">'+esc(p.store+' · '+(p.price===null?'цена не получена':p.price+' ₽ · '+p.priceUnit)+(p.qty&&p.unit?' · '+p.qty+' '+p.unit:'')+' · ID '+p.sku+(linked===p.sku?' · сохранённый артикул':''))+'</p><p class="set-hint">'+esc(p.source+(p.updated?' · '+p.updated:'')+(p.note?' · '+p.note:''))+'</p>'+(p.url?'<a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">Карточка товара</a> ':'')+'<button class="btn btn-ghost" data-action="vv-pick" data-index="'+i+'">Выбрать</button></div>').join('');
  }catch(e){if(vvCandidates===token&&$('#vvResults')===box)box.textContent='Не удалось загрузить справочник. Ручной ввод доступен.';}
}
function selectVvPrice(index){
  const product=$('#priceProduct'),token=vvCandidates,p=token?.products[index];
  if(!p||!product||product.value!==token.name||$('#vvResults')!==token.box)return;
  if(['Авокадо','Бананы','Огурцы маринованные'].includes(product.value)){toast('Для себестоимости укажи цену за измеренный съедобный вес вручную.');return;}
  $('#priceSku').value=p.sku;$('#priceValue').value=p.price??'';
  $('#priceQty').value=p.qty&&p.unit?p.qty:'';
  if(p.qty&&p.unit)$('#priceUnit').value=p.unit;
  $('#vvTver').checked=false;
  $('#vvSource').value=p.source;
  $('#vvUpdated').value=p.updated;
  $('#vvOriginal').value=JSON.stringify([p.price,p.qty,p.unit,p.sku]);
  token.box.innerHTML='<p class="set-hint">Выбран: '+esc(p.name)+'. '+(p.price===null?'Укажи цену вручную. ':p.source.includes('архив')?'Архивная цена: проверь и при необходимости исправь. ':'Сверь цену. ')+(p.qty&&p.unit?'':'Введи количество и единицу вручную. ')+' Затем нажми «Сохранить».</p>';
}
function vvPriceMetadata(){
  const checked=$('#vvTver')?.checked,source=$('#vvSource')?.value;
  const current=JSON.stringify([Number($('#priceValue')?.value),Number($('#priceQty')?.value),$('#priceUnit')?.value,$('#priceSku')?.value]);
  const unchanged=current===$('#vvOriginal')?.value,regional=checked&&activeProduct57($('#priceProduct')?.value)?.store!=='Глобус';
  return {source:regional?'ВкусВилл Тверь, проверено пользователем':unchanged&&source?source:'Ручной ввод',updated:regional||!unchanged||!source?new Date().toISOString().slice(0,10):$('#vvUpdated')?.value||''};
}

function openPrices(name=''){
  const all=fullStockCatalog().map(p=>p.name).sort((a,b)=>a.localeCompare(b,'ru'));
  const selected=all.includes(name)?name:all[0]||'';
  openModal('<div class="panel small"><div class="panel-head"><div class="htxt"><div class="panel-title">Стоимость продуктов</div><div class="panel-sub">Ориентировочная цена, без финансового учёта</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div><div class="panel-body"><p class="set-hint">Заполнено '+all.filter(n=>effectivePrice57(n)).length+' из '+all.length+'. Справочные цены действуют автоматически. Вручную можно изменить цену и выбрать товар. Неизвестный съедобный выход не считается нулевой стоимостью.</p>'+(Object.keys(S.prices||{}).some(n=>productDefaultPrice57(n)&&S.prices[n].source==='ВкусВилл MCP, публичный каталог (регион не подтверждён)')?'<button class="btn btn-ghost" data-action="prices-reset-mcp">Обновить старые цены MCP из справочника</button>':'')+'<label class="ed-l">Продукт</label><select id="priceProduct" class="inp">'+all.map(n=>'<option value="'+esc(n)+'"'+(n===selected?' selected':'')+'>'+esc(productLabel57(n))+' · '+esc(displayPrice57(n))+'</option>').join('')+'</select><div id="priceFields"></div><details class="pref-details"><summary>Импорт / экспорт цен JSON</summary><p class="set-hint">Формат: {"prices":{"Фарш из птицы":{"price":250,"qty":500,"unit":"г","sku":"","updated":"2026-12-13","source":"Ручной ввод"}}}. Импорт обновляет только перечисленные цены.</p><textarea id="priceData" class="data-area" placeholder="JSON"></textarea><div class="weight-presets"><button class="btn btn-soft" data-action="prices-export">Экспорт цен</button><button class="btn btn-primary" data-action="prices-import">Импорт цен</button></div></details></div></div>');
  renderPriceFields(selected);
}
function renderPriceFields(name){
  const v=effectivePrice57(name),p=activeProduct57(name),unit=v?.unit||p?.unit||(/Яйца|булочки|Тортильи/i.test(name)?'шт':'г'),size=v?.qty||p?.qty||packageSize(name)||(unit==='шт'?1:1000);
  const el=$('#priceFields');if(!el)return;
  vvCandidates=null;
  el.innerHTML=productSummary57(name)+'<label class="ed-l">Цена, ₽</label><input id="priceValue" class="inp" type="number" min="0.01" step="any" value="'+(v?.price??'')+'"><label class="ed-l">Количество в этой цене</label><div class="price-unit"><input id="priceQty" class="inp" type="number" min="0.01" step="any" value="'+size+'"><select id="priceUnit" class="inp">'+['г','мл','шт'].map(u=>'<option'+(u===unit?' selected':'')+'>'+u+'</option>').join('')+'</select></div><label class="ed-l">Артикул товара (необязательно)</label><input id="priceSku" class="inp" maxlength="100" value="'+esc(v?.sku||p?.sku||'')+'" placeholder="Артикул"><p class="set-hint">'+(v?esc(v.source+' · '+(v.updated||'без даты')):'Цена пока не указана')+'</p><div class="weight-presets"><button class="btn btn-primary" data-action="price-save">Сохранить</button><button class="btn btn-ghost" data-action="price-clear">Не учитывать цену</button><button class="btn btn-ghost" data-action="price-default">Справочная цена</button></div>'+vvPanelHTML(name);
  if(v?.source==='ВкусВилл Тверь, проверено пользователем')$('#vvTver').checked=true;
  if(v){$('#vvSource').value=v.source;$('#vvUpdated').value=v.updated||'';$('#vvOriginal').value=JSON.stringify([v.price,v.qty,v.unit,v.sku]);}
}
function refreshPrices(name){
  saveCooking();closeModal();
  if(currentView()==='stock')renderStock();
  else if(currentView()==='cook')renderCooking();
  else if(currentView()==='recipes')renderRecipes();
  const r=MODAL_PORT&&modalDish(MODAL_PORT.num);if(r)renderModalScale(r);
  openPrices(name);
}
function applyPriceImport(){
  try{
    const raw=JSON.parse($('#priceData').value),v=raw.prices;
    if(!v||typeof v!=='object'||Array.isArray(v))throw Error();
    const normalized=normalizePriceCatalog(v),names=new Set(fullStockCatalog().map(p=>p.name)),keys=Object.keys(v);
    if(!keys.length||keys.length!==Object.keys(normalized).length||keys.some(k=>!names.has(k)))throw Error();
    if(!confirm('Обновить цены '+keys.length+' продуктов? Остальные цены сохранятся.'))return;
    S.prices=normalizePriceCatalog({...S.prices,...normalized});S.settings.hiddenPrices=(S.settings.hiddenPrices||[]).filter(n=>!keys.includes(n));for(const n of keys){if(productEntry57(n)?.variants.some(p=>p.sku===normalized[n].sku))S.settings.productVariants={...(S.settings.productVariants||{}),[n]:normalized[n].sku};else if(S.settings.productVariants)delete S.settings.productVariants[n];}refreshPrices($('#priceProduct').value);toast('Цены обновлены');
  }catch(e){toast('Некорректный JSON: проверь названия, цену, количество и единицу');}
}
function storageRule(r){
  if(festiveRecipe(r))return {hours:24,kind:r.num==='Д-24'?'frozen':'cold',reviewed:true,rice:false};
  const ref=STORAGE_56[r.num],signature=recipePhotoSignature(r);
  const checked=verifiedDish(r);
  if(checked&&['С-09','С-10'].includes(r.num))return {hours:24,kind:'cold',reviewed:true,rice:false};
  const reviewed=ref&&(checked||signature===ref.sig||signature===ref.exp);
  if(checked?.recipe.sauceKey?.startsWith('С-')&&ref)return {...ref,hours:Math.min(24,ref.hours),reviewed:true};
  const rice=(r.ingredients||[]).some(i=>/^рис(?:\s|$)/i.test(i.n.trim())||/^Рис круглозерный или жасмин$/i.test(ingredientStockName(i.n)||''));
  if(!reviewed)return {hours:rice?24:48,kind:'unknown',reviewed:false,rice};
  return {...ref,reviewed:true,rice:ref.rice||rice};
}
function storageHTML(r){
  const a=storageRule(r),fresh=a.kind==='fresh',cold=a.kind==='cold',frozen=a.kind==='frozen',unknown=!a.reviewed;
  const limit=fresh?'Лучше сразу':frozen?'По маркировке / сразу после сборки':'До '+a.hours+' ч';
  const freezer=fresh||cold?'Лучше свежим или компоненты отдельно':frozen?'Не замораживать повторно размягчённое мороженое':a.kind==='component'?'Компоненты отдельно':unknown?'Пригодность не проверена':'В день готовки, −18 °C';
  return '<section class="storage-box"><h3>Хранение</h3><div class="storage-grid"><div><small>Холодильник ≤ +4 °C</small><b>'+esc(limit)+'</b></div><div><small>Морозильник ≤ −18 °C</small><b>'+esc(freezer)+'</b></div></div><p>'+esc((unknown?'Состав изменён / не проверен: ориентир для скоропортящихся остатков, не индивидуальный срок. ':'')+(a.rice?'Рис охлади в пределах часа; если хранить вместе, весь контейнер не дольше 24 ч. ':'')+(fresh?'Готовь или собирай перед едой. Скоропортящиеся остатки быстро охлади, не превышай '+a.hours+' ч. ':frozen?'Держи замороженные компоненты по маркировке, готовую порцию съешь сразу. Не оставляй готовый десерт с мороженым в холодильнике на сутки. ':cold?'Скоропортящиеся холодные блюда быстро убери под крышкой в холодильник; держи холодными до употребления. ':'Горячие остатки разложи по неглубоким контейнерам и убери в холод не позднее '+(a.rice?'1 часа':'2 часов (1 часа при жаре выше 32 °C)')+'. Разморозь в холодильнике; горячую порцию разогрей один раз до 74 °C внутри. '))+'</p><p class="set-hint">Срок отсчитывается от приготовления; более строгая маркировка и срок компонентов имеют приоритет. Если в старой заметке указан более долгий срок, придерживайся более строгого. После размораживания употреби в пределах 24 ч и не превышай оставшийся холодильный срок. Температуру холодильника проверь термометром. Не продлевай срок разогревом. <a href="https://www.food.gov.uk/safety-hygiene/cooking-your-food" target="_blank" rel="noopener">FSA</a> · <a href="https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety" target="_blank" rel="noopener">FoodSafety.gov</a></p></section>';
}
function storagePlanHTML(c){
  const rules=c.dishes.map(d=>storageRule(d.recipe)),hours=Math.min(...rules.map(a=>a.hours)),restricted=rules.some(a=>!a.reviewed||['fresh','cold','frozen','component'].includes(a.kind));
  const n=boxCount(c),eat=Number.isInteger(c.storageEat)?Math.min(n,c.storageEat):null;
  if(rules.some(a=>a.kind==='frozen'||a.kind==='fresh'))return '<section class="cook-box"><h2>План хранения</h2><p class="set-hint">В сессии есть блюда для свежей сборки или подачи замороженными. Не раскладывай их все на несколько дней как готовые порции. Храни подходящие компоненты отдельно по правилам карточек, остальные приготовь перед едой. Для полностью приготовленных горячих блюд добавь их в отдельную сессию для расчёта плана.</p></section>';
  return '<section class="cook-box"><h2>План хранения</h2><p class="set-hint">Для общей готовки используй самый короткий ориентир: '+hours+' ч при ≤ +4 °C. Это верхняя граница при правильном охлаждении, не гарантия безопасности.'+(restricted?' Часть блюд лучше собирать свежими / хранить компоненты отдельно; см. карточки.':'')+'</p><label class="ed-l">Сколько контейнеров съешь в пределах '+hours+' ч с момента готовки?</label><input type="number" class="inp" min="0" max="'+n+'" step="1" value="'+(eat??'')+'" placeholder="Укажи число" data-cook-field="storageEat"><label class="pref-row"><input type="checkbox" data-cook-field="storageFreeze"'+(c.storageFreeze?' checked':'')+'> Готов замораживать поздние порции</label>'+(eat===null?'<p class="set-hint">Укажи число с учётом времени ужина и обеда, а не только дней недели.</p>':'<p><b>Холодильник: '+eat+' из '+n+'</b></p>'+(n===eat?'<p class="set-hint">Запланированные порции укладываются в указанный верхний предел; соблюдай отдельные правила карточек.</p>':c.storageFreeze?'<p><b>Поздние порции: '+(n-eat)+'</b> - '+(restricted?'замораживай только подходящие компоненты; остальные готовь позже.':'заморозь в день готовки.')+'</p>':'<p class="pkg-hint capacity-warn"><b>'+ (n-eat)+' порций выходят за срок.</b> Уменьши закладку, приготовь следующую партию позже или заморозь подходящие компоненты.</p>'))+'<p class="set-hint">На работу - термосумка с холодом, затем холодильник. Используй контейнеры с маркировкой для заморозки / микроволновки.</p></section>';
}

/* ---------- состояние ---------- */
const LS_KEY = 'cookbook-artem-v3';
registerServings();
function defaultState(){
  return {
    week:weekSettings(), sauces:{}, fav:{}, cooked:{}, recipeNotes:Object.create(null), stock:{}, prices:Object.create(null), menu:{}, shopCustom:[], shopExtra:[], shopDone:{}, openDays:{}, shopHide:{}, skipStock:true, stockFilter:'all', customStock:[], cookLog:[],
    settings:{availSort:false, name:'', theme:'light', breakfastMode:'mixed', sharedDays:[], photoMode:'both', catalogMode:'list', excludedProducts:[], exclusionsEnabled:true, panLiters:{}, packGrams:{}, productVariants:{}, hiddenPrices:[]},
    recipes:null, customBooks:[], deletedNums:[], targets:null, seedVersion:null, cooking:emptyCooking()
  };
}
function migrateState(d){
  const notes=Object.create(null);
  if(d.recipeNotes && typeof d.recipeNotes==='object' && !Array.isArray(d.recipeNotes)){
    for(const [key,value] of Object.entries(d.recipeNotes)){
      if(typeof value==='string' && value.trim())notes[key]=value.trim().slice(0,2000);
    }
  }
  d.recipeNotes=notes;
  const sauces={};
  for(const [num,group] of variations)if(group.has(d.sauces?.[num]))sauces[num]=d.sauces[num];
  d.sauces=sauces;
  const pin=e=>{
    if(!e||typeof e!=='object')return;
    const num=e.n||e.num,group=variations.get(num);
    if(!group)return;
    if(group.has(e.sauce))return;
    // До сборника 5.9 единственным вариантом О-39 был сырный соус.
    const oldPotato=num==='О-39'&&(!d.seedVersion||/^([1-4]\.|5\.[0-8](?:\.|$))/.test(d.seedVersion));
    e.sauce=sauces[num]||(oldPotato?'cheese':SERVING[num].standard);
  };
  for(const e of d.shopExtra||[])if(e)pin(e);
  d.week=weekSettings(d.week);
  d.cooking=normalizeCooking(d.cooking);
  d.prices=normalizePriceCatalog(d.prices);
  d.settings = Object.assign({availSort:false, name:'', theme:'light', breakfastMode:'mixed', sharedDays:[], photoMode:'both', catalogMode:'list', excludedProducts:[], exclusionsEnabled:true, panLiters:{}, packGrams:{}}, d.settings || {});
  if(!['mixed','classic','smooth'].includes(d.settings.breakfastMode)) d.settings.breakfastMode = 'mixed';
  if(!Array.isArray(d.settings.sharedDays)) d.settings.sharedDays = [];
  if(d.settings.theme !== 'dark') d.settings.theme = 'light';
  if(!['both','detail','off'].includes(d.settings.photoMode)) d.settings.photoMode='both';
  if(!['list','tiles'].includes(d.settings.catalogMode))d.settings.catalogMode='list';
  normalizePreferences(d.settings);
  if(!Array.isArray(d.customBooks)) d.customBooks = [];
  if(!Array.isArray(d.deletedNums)) d.deletedNums = [];
  if(!d.shopHide || typeof d.shopHide !== 'object' || Array.isArray(d.shopHide)) d.shopHide = {};
  if(typeof d.skipStock !== 'boolean') d.skipStock = true;
  if(!Array.isArray(d.customStock)) d.customStock = [];
  if(!Array.isArray(d.cookLog)) d.cookLog = [];
  if(['all','ok','low','out','unset'].indexOf(d.stockFilter) < 0) d.stockFilter = 'all';
  if(!('recipes' in d) || d.recipes === undefined) d.recipes = null;
  if(!('targets' in d) || d.targets === undefined) d.targets = null;
  if(!('seedVersion' in d)) d.seedVersion = null;
  for(const day in d.menu){
    const ds = d.menu[day];
    if(ds && ds.slots) SLOT_IDS.forEach(sl => {
      /* чиним старые дубли: одно блюдо в одном приёме пищи - одна строка
         с количеством порций, а не несколько одинаковых */
      const out = [];
      (ds.slots[sl]||[]).forEach(e => {
        if(!e) return;
        if(!e.t) e.t = 'r';
        if(e.t==='r')pin(e);
        const twin = out.find(x => x.t === e.t && (x.t === 'c' ? x.name === e.name : x.n === e.n && x.sauce===e.sauce));
        if(twin) stackDishes(twin, e); else out.push(e);
      });
      ds.slots[sl] = out;
    });
  }
  return d;
}
/* сложить две записи одного блюда: у растёт количество порций (у своих блюд - штук) */
function ownPortions(dish){
  const total = dish.p || 1;
  return typeof dish.own === 'number' && Number.isFinite(dish.own) ? Math.max(0, Math.min(total, dish.own)) : total;
}
function stackDishes(target, extra){
  if(target.t === 'c') target.qty = Math.min(20, (target.qty||1) + (extra.qty||1));
  else {
    const personal = ownPortions(target) + ownPortions(extra);
    target.p = Number(((target.p||1) + (extra.p||1)).toPrecision(14));
    target.own = Math.min(target.p, Number(personal.toPrecision(14)));
  }
  return target;
}
/* подтянуть обновления сборника: новые карточки добавляем, неизменённые -
   берём свежую версию, правленные пользователем не трогаем */
function mergeSeed(d){
  if(d.seedVersion===SEED.version)return d;
  const knownOld=d.seedVersion==='5.4'||d.seedVersion==='4.9.1',seedById=Object.fromEntries(SEED.recipes.map(r=>[r.num,r])),adopted=new Set();
  if(d.recipes){
    d.recipes=d.recipes.map(r=>{
      const s=seedById[r.num];if(!s||r.custom)return r;
      if(recipeSeedHash(r)===OLD_DISH_HASHES[r.num])return JSON.parse(JSON.stringify(s));
      if(d.seedVersion==='5.7.1'&&recipeSeedHash(r)===SEED_571_HASHES[r.num])return JSON.parse(JSON.stringify(s));
      if(d.seedVersion==='5.7'&&recipeSeedHash(r)===SEED_57_HASHES[r.num])return JSON.parse(JSON.stringify(s));
      if(d.seedVersion==='5.6'&&recipeSeedHash(r)===SEED_56_HASHES[r.num])return JSON.parse(JSON.stringify(s));
      if(recipeSeedHash(r)===SEED_55_HASHES[r.num]&&d.seedVersion==='5.5')return JSON.parse(JSON.stringify(s));
      if(recipeSeedHash(r)===SEED_54_HASHES[r.num]){if(REBASE_55[r.num]&&knownOld)adopted.add(r.num);return JSON.parse(JSON.stringify(s));}
      if(recipeSeedHash(r)!==recipeSeedHash(s))return {...r,custom:true};
      return r;
    });
    const del=new Set(d.deletedNums||[]),have=new Set(d.recipes.map(r=>r.num));
    for(const r of SEED.recipes)if(!del.has(r.num)&&!have.has(r.num))d.recipes.push(JSON.parse(JSON.stringify(r)));
  }else if(d.deletedNums?.length){
    const removed=new Set(d.deletedNums);
    d.recipes=SEED.recipes.filter(r=>!removed.has(r.num)).map(r=>JSON.parse(JSON.stringify(r)));
    if(knownOld)for(const n of Object.keys(REBASE_55))adopted.add(n);
  }else if(knownOld){for(const n of Object.keys(REBASE_55))adopted.add(n);}
  // Preserve old planned physical quantities approximately after rebasing.
  for(const day of Object.values(d.menu||{}))for(const slot of Object.values(day?.slots||{}))for(const dish of slot||[]){
    if(dish.t!=='r'||!adopted.has(dish.n))continue;
    const factor=REBASE_55[dish.n].factor;dish.p=(dish.p||1)/factor;if(Number.isFinite(dish.own))dish.own/=factor;
  }
  for(const e of d.shopExtra||[])if(adopted.has(e.num)){const b=REBASE_55[e.num];e.p=(e.p==null?b.oldBase:e.p)/b.factor;}
  d.seedVersion=SEED.version;return d;
}
let S = loadState();
function loadState(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(!raw) return mergeSeed(defaultState());
    const o = JSON.parse(raw);
    const d = defaultState();
    for(const k in d) if(o[k] !== undefined) d[k] = o[k];
    migrateState(d);
    mergeSeed(d);
    return d;
  }catch(e){ return defaultState(); }
}
let saveTimer = null;
function save(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(()=>{
    try{ localStorage.setItem(LS_KEY, JSON.stringify(S)); }catch(e){}
  }, 120);
}

/* ---------- индексы (пересобираются после правки рецептов) ---------- */
let RECIPES = [];
let REC_BY_NUM = {};
let BOOKS = [];
let BOOK = {};
let BOOK_SHORT = {};
function rebuildIndexes(){
  RECIPES = sourceRecipes().map(selectedServing);
  REC_BY_NUM = {};
  RECIPES.forEach(r => { REC_BY_NUM[r.num] = r; });
  BOOKS = SEED.books.slice();
  (S.customBooks || []).forEach(cb => { if(cb && cb.id && !BOOKS.some(b => b.id === cb.id)) BOOKS.push(cb); });
  BOOK = {};
  BOOKS.forEach(b => { BOOK[b.id] = b; });
  BOOK_SHORT = {zav:'Завтраки', osn:'Основные', paket:'Пакетная', garn:'Гарниры', myaso:'Мясо', des:'Десерты', sauce:'Соусы'};
  (S.customBooks || []).forEach(b => { BOOK_SHORT[b.id] = b.short || b.title; });
}
function targets(){
  const t = S.targets || SEED.targets;
  return {
    norm: Object.assign({label:'обычный день'}, t.norm),
    sun: Object.assign({label:'воскресенье'}, t.sun)
  };
}
function applyTheme(){
  if(S.settings.theme === 'dark') document.documentElement.setAttribute('data-theme','dark');
  else document.documentElement.removeAttribute('data-theme');
}
function renderBrand(){
  const name = (S.settings.name || '').trim();
  $('#brandSub').innerHTML = esc(name || 'Мой рацион');
  document.title = name ? ('Кулинарная книга ' + name) : 'Мой рацион';
}

/* ---------- фильтры (не сохраняются) ---------- */
const F = {clock:'total', prep:'any', book:'all', tags:new Set(), time:'any', q:'', fav:false, sort:'def', quick:'', batch:false};

/* ---------- навигация ---------- */
function currentView(){
  const h = (location.hash || '#recipes').replace('#','');
  return ['recipes','cook','menu','shop','stock'].includes(h) ? h : 'recipes';
}
const NAV_ITEMS = [
  {id:'recipes', icon:'book',  label:'Рецепты'},
  {id:'cook', icon:'chef', label:'Готовка'},
  {id:'menu',    icon:'calendar', label:'Меню'},
  {id:'shop',    icon:'cart',  label:'Покупки'},
  {id:'stock',   icon:'box',   label:'Запасы'}
];
function navCounts(){
  let menuCnt = 0;
  for(const d of DAY_IDS){ const ds = S.menu[d]; if(ds && ds.slots) SLOT_IDS.forEach(s => menuCnt += (ds.slots[s]||[]).length); }
  return {menu: menuCnt, shop: shopPendingCount(), cook:S.cooking.dishes.length};
}
function shopPendingCount(){
  return computeShop(0).filter(it=>!it.done).length;
}
function renderNav(){
  const c = navCounts();
  const view = currentView();
  $('#navDesktop').innerHTML = NAV_ITEMS.map(n =>
    '<button class="nav-pill'+(view===n.id?' active':'')+'" data-action="go" data-view="'+n.id+'">'+I(n.icon,15)+n.label+
    (n.id==='cook'&&c.cook ? '<span class="cnt">'+c.cook+'</span>' : '')+(n.id==='menu'&&c.menu ? '<span class="cnt">'+c.menu+'</span>' : '')+(n.id==='shop'&&c.shop ? '<span class="cnt">'+c.shop+'</span>' : '')+'</button>').join('');
  $('#bottomNav').innerHTML = NAV_ITEMS.map(n =>
    '<button class="bn-item'+(view===n.id?' active':'')+'" data-action="go" data-view="'+n.id+'">'+
    '<span class="bdot">'+I(n.icon,21)+(n.id==='cook'&&c.cook?'<span class="bcnt">'+c.cook+'</span>':'')+(n.id==='shop'&&c.shop?'<span class="bcnt">'+c.shop+'</span>':'')+(n.id==='menu'&&c.menu?'<span class="bcnt">'+c.menu+'</span>':'')+'</span>'+n.label+'</button>').join('');
}
function go(view){ if(location.hash === '#'+view) renderAll(); else location.hash = '#'+view; }

/* ---------- КБЖУ ---------- */
function fmtN(x){ return Math.round(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009'); }
function kbjuLine(k, perPortion){
  return '<span class="kbju-line"><b>' + fmtN(k.k) + NBSP + 'ккал</b>' + DOT + 'Б' + NBSP + fmtN(k.p) + DOT + 'Ж' + NBSP + fmtN(k.f) + DOT + 'У' + NBSP + fmtN(k.c) + (perPortion ? NBSP + '/ порция' : '') + '</span>';
}

/* ---------- наличие по запасам ---------- */
function ingredientStockName(n){
  const mapped=DATA.ing2stock[n] || n;
  const known=DATA.stock.some(p=>p.name===mapped) || (DATA.legacyStock||[]).some(p=>p.name===mapped) || (S.customStock||[]).includes(mapped);
  return known ? mapped : null;
}
function expandIngredient(ing){
  const parts=(DATA.ingComponents||{})[ing.n];
  if(!parts) return [ing];
  const salt=String(ing.a).match(/(\d+(?:[.,]\d+)?)\s*г/);
  return parts.map(n=>({n,a:n==='Соль'&&salt?salt[1]+' г':ing.a==='щепотка'?'щепотка':'по вкусу'}));
}
function fullStockCatalog(){
  const referenced=new Set(RECIPES.flatMap(r=>(r.ingredients||[]).flatMap(expandIngredient).map(i=>ingredientStockName(i.n))));
  const base=DATA.stock.concat((DATA.legacyStock||[]).filter(p=>referenced.has(p.name)));
  const seen=new Set(base.map(p=>p.name.toLowerCase()));
  return base.concat((S.customStock||[]).filter(n=>!seen.has(n.toLowerCase())).map(n=>({name:n,cat:'Мои продукты',pack:'',freq:''})));
}
function stockCatalog(){return fullStockCatalog().filter(p=>!productExcluded(p.name));}
function availInfo(r){
  const out=[], low=[], unset=[], unlinked=[], seen=new Set();
  let mapped=0;
  for(const ing of r.ingredients.flatMap(expandIngredient)){
    if(DATA.noBuy.includes(ing.n)) continue;
    const prod=ingredientStockName(ing.n);
    const key=prod || ing.n;
    if(seen.has(key)) continue;
    seen.add(key);
    if(!prod){unlinked.push(ing.n);continue;}
    mapped++;
    const st=S.stock[prod];
    if(st==='out')out.push(prod);
    else if(st==='low')low.push(prod);
    else if(st!=='ok')unset.push(prod);
  }
  return {mapped,out,low,unset,unlinked,unknown:unset.concat(unlinked),missing:out.length+low.length+unset.length+unlinked.length};
}
function availHTML(r){
  const av=availInfo(r), labels=[];
  if(av.out.length)labels.push('нет '+av.out.length);
  if(av.low.length)labels.push('мало '+av.low.length);
  if(av.unset.length)labels.push('не отмечено '+av.unset.length);
  if(av.unlinked.length)labels.push('не привязано '+av.unlinked.length);
  const cls=av.out.length||av.unlinked.length?'bad':av.missing?'part':'ok';
  const details=[...av.out.map(n=>n+': нет'),...av.low.map(n=>n+': мало'),...av.unset.map(n=>n+': не отмечено'),...av.unlinked.map(n=>n+': не привязано')].join('; ');
  return '<span class="avail '+cls+'" title="'+esc(details)+'"><span class="dot"></span>'+esc(labels.join(' · ')||'всё в наличии')+'</span>';
}

/* ---------- РЕЦЕПТЫ ---------- */
// Ночная пауза не входит в общее время.
function hasEvening(r){
  return Number.isInteger(r.eveningSteps) && r.eveningSteps>0 && r.eveningSteps<r.steps.length &&
    r.timeMorning>0 && r.timeMorning<r.timeTotal;
}
function clockMinutes(r){
  if(F.clock==='morning')return r.timeMorning || (r.book==='zav' ? r.timeTotal : null);
  if(F.clock==='active')return r.timeActive || null;
  return r.timeTotal;
}
function readyBase(r){
  return r.ingredients.some(i=>/^(Готовое запеченное филе грудки|Домашние сырники)/.test(ingredientStockName(i.n)||i.n));
}
function shortClock(r){
  if(festiveRecipe(r))return F.clock==='active'?'Активно '+FESTIVE[r.num][1]:FESTIVE[r.num][0];
  const morning=hasEvening(r);
  const label=F.clock==='active' && r.timeActive ? 'Активно '+r.timeActive : morning ? 'Утром '+r.timeMorning : r.timeTotal;
  return esc(label)+NBSP+'мин'+(morning?' · с вечера':r.overnight?' · за ночь':readyBase(r)?' · из готового':'');
}
function timingHTML(r,p=r.portionsBase){
  if(festiveRecipe(r))return dessertTimingHTML(r,p);
  if(!r.timeTotal)return '';
  const row=(title,value)=>'<div><small>'+title+'</small><strong>'+esc(value)+NBSP+'мин</strong></div>';
  const split=hasEvening(r);
  return '<div class="recipe-timing">'+(split?row('С вечера',r.timeTotal-r.timeMorning)+row('Утром',r.timeMorning):'')+
    row(split?'Оба этапа':'Всего',r.timeTotal)+(r.timeActive?row('Активно',r.timeActive):'')+'</div>'+
    '<p class="timing-caption">Оценка для исходного количества порций.'+
    (split||r.overnight?' Ночная пауза не включена.':'')+
    (readyBase(r)?' Нужна готовая основа.':'')+' Подготовка входит в оценку. Уборка и раскладка по контейнерам считаются отдельно.</p>';
}
function stepPhase(r,i){
  if(!hasEvening(r))return '';
  const label=i===0?'С вечера':i===r.eveningSteps?'Утром':'';
  return label?'<span class="step-phase">'+label+'</span>':'';
}
function timeFields(r){
  const fields={};
  for(const key of ['timeTotal','timeMorning','timeActive','eveningSteps'])
    if(Number.isInteger(r[key])&&r[key]>=0)fields[key]=r[key];
  if(r.overnight===true)fields.overnight=true;
  return fields;
}
function describeTime(r){
  if(!r.timeTotal)return '';
  return (hasEvening(r)?'Вечером '+(r.timeTotal-r.timeMorning)+' мин + утром '+r.timeMorning:r.timeTotal)+' мин'+
    (r.timeActive?' · активно '+r.timeActive+' мин':'')+(r.overnight?' + ночь в холодильнике':'');
}
function filtered(){
  let list = allowedRecipes().filter(r => {
    if(F.batch&&batchRating(r)!=='high')return false;
    if(F.quick==='stock' && availInfo(r).missing!==0) return false;
    if(F.quick==='almost' && (availInfo(r).missing>2 || availInfo(r).unlinked.length)) return false;
    if(F.fav && !S.fav[r.num]) return false;
    if(F.book !== 'all' && r.book !== F.book) return false;
    const duration=clockMinutes(r);
    if(F.clock==='morning' && r.book!=='zav' && !hasEvening(r))return false;
    if(F.prep==='night' && !hasEvening(r) && !(festiveRecipe(r)&&r.tags.includes('накануне')))return false;
    if(F.prep==='festive'&&!r.tags.includes('Для праздника'))return false;
    if(F.prep==='dinner'&&(!['osn','paket'].includes(r.book)||!r.timeTotal||r.timeTotal>30))return false;
    if((F.prep==='now'||F.prep==='dinner') && (hasEvening(r)||r.overnight||readyBase(r)||r.tags.includes('накануне')))return false;
    if(F.time!=='any' && (!duration || duration>+F.time))return false;
    if(F.tags.size){ for(const t of F.tags){ if(!r.tags.includes(t)) return false; } }
    if(F.q){
      const q = F.q.toLowerCase();
      const hay = (variantTitle(r) + ' ' + r.intro + ' ' + r.tags.join(' ') + ' ' + r.ingredients.map(i => i.n + ' ' + i.a).join(' ')).toLowerCase();
      const fold=s=>s.toLowerCase().replace(/ё/g,'е');
      const code=fold(r.num).replace('-','');
      if(!code.includes(fold(q).replace(/[- ]/g,'')) && !fold(q).split(/\s+/).every(word=>fold(hay).includes(word)))return false;
    }
    return true;
  });
  switch(F.sort){
    case 'time': list.sort((a,b) => (clockMinutes(a)||Infinity) - (clockMinutes(b)||Infinity)); break;
    case 'kcal': list.sort((a,b) => (a.kbju.k||0) - (b.kbju.k||0)); break;
    case 'cost': {const costs=new Map(list.map(r=>[r.num,recipeCost(r,1)]));const rank=r=>{const c=costs.get(r.num);return c.known&&!c.missing.length?c.total:Infinity;};list.sort((a,b)=>{const x=rank(a),y=rank(b);return x===y?0:x<y?-1:1;});break;}
    case 'recent': {
      const last={}; (S.cookLog||[]).forEach((x,i)=>{last[x.n]=i+1;});
      list=list.filter(r=>last[r.num]).sort((a,b)=>last[b.num]-last[a.num]); break;
    }
    case 'cooked': list.sort((a,b) => (S.cooked[b.num]||0) - (S.cooked[a.num]||0)); break;
    case 'name': list.sort((a,b) => a.title.localeCompare(b.title, 'ru')); break;
  }
  if(S.settings.availSort) list = list.slice().sort((a,b) => availInfo(a).missing - availInfo(b).missing);
  return list;
}
function renderBookChips(){
  const visible=allowedRecipes();const counts = {all: visible.length};
  BOOKS.forEach(b => { counts[b.id] = visible.filter(r => r.book === b.id).length; });
  const favCnt = Object.keys(S.fav).filter(n => REC_BY_NUM[n]&&!recipeExcluded(REC_BY_NUM[n]).length).length;
  let h = chip('all', 'Все', counts.all, null);
  h += '<button class="bchip favchip'+(F.fav?' active':'')+'" data-action="fav-filter">'+I('heart',13)+'Избранное<span class="n">'+favCnt+'</span></button>';
  BOOKS.forEach(b => { h += chip(b.id, BOOK_SHORT[b.id] || b.title, counts[b.id] || 0, b.color); });
  const books=$('#bookChips'),offset=books.scrollLeft;
  books.innerHTML = h;
  books.scrollLeft=offset;
  function chip(id, label, n, color){
    const dot = color ? '<span class="dot" style="background:'+color+'"></span>' : '';
    return '<button class="bchip'+(F.book===id?' active':'')+'" data-action="book" data-book="'+id+'">'+dot+label+'<span class="n">'+n+'</span></button>';
  }
}
function renderTagChips(){
  $('#tagChips').innerHTML = DATA.filterTags.map(t =>
    '<button class="tchip'+(F.tags.has(t)?' active':'')+'" data-action="tag" data-tag="'+esc(t)+'">'+esc(t)+'</button>').join('');
  $('#tagChips').classList.add('open');
}


/* ---------- Возможные замены: справочные, без пересчёта рецепта ---------- */
function recipeSubstitutions(r){
  if(!r||!Array.isArray(r.ingredients))return [];
  const out=[],seen=new Set(),book=String(r.num||'').charAt(0),title=String(r.title||'').toLowerCase();
  const names=r.ingredients.map(i=>i.n);
  const has=n=>names.some(x=>x===n);
  const add=(key,from,to,tip)=>{
    if(seen.has(key))return;
    seen.add(key);out.push({from,to,tip});
  };
  for(const i of r.ingredients){
    const n=String(i.n||''),lower=n.toLowerCase(),canon=DATA.ing2stock[n]||n;
    if(canon==='Филе куриной грудки / индейки'){
      if(/бедр|стейк.*индейк/i.test(n)){
        add('poultry',n,'Филе того же отруба курицы или индейки','Сохрани сырой вес и толщину кусков. Время подстрой по готовности; внутри птицы не менее 74 °C.');
      }else if(!/готов|запеч|из рукава/i.test(n)){
        add('poultry',n,'Грудка курицы ↔ грудка индейки','Сохрани сырой вес, нарежь одинаково. Время зависит от толщины; внутри птицы не менее 74 °C.');
      }
    }
    if(canon==='Фарш из птицы')add('mince',n,'Куриный фарш ↔ фарш индейки','1:1 по сырому весу. Жирность и сочность могут отличаться; доведи фарш до 74 °C внутри.');
    if(canon==='Готовое запеченное филе грудки')add('cooked',n,'Готовое филе курицы ↔ индейки','1:1 по готовому весу. Используй заранее приготовленное и правильно хранившееся филе, не сырое.');
    if(canon==='Сыр гауда'||canon==='Сыр чеддер'||canon==='Моцарелла для пиццы'){
      const to=canon==='Моцарелла для пиццы'?'Гауда или чеддер':canon==='Сыр чеддер'?'Гауда или моцарелла для пиццы':'Моцарелла для пиццы или чеддер';
      add('melting',n,to,'Начни с того же веса. Для плавления бери моцареллу с низкой влажностью; пармезан не заменяет её тягучесть. У чеддера более выраженный вкус.');
    }
    if(canon==='Сыр пармезан')add('parmesan',n,'Другой выдержанный твёрдый сыр','Например, грана падано. Начни с того же или меньшего веса, учитывая солёность. Для тягучей начинки нужен отдельный плавящийся сыр.');
    if((book==='Г'||/салат|черри с моцареллой/i.test(title))&&(canon==='Моцарелла'||canon==='Фета')){
      add('salad-cheese',n,canon==='Фета'?'Моцарелла в рассоле':'Фета','Примерно тот же вес; слей рассол. Фета солонее, дополнительно солить не обязательно.');
    }
    if(canon==='Томаты черри')add('tomato',n,'Обычные спелые помидоры','Тот же вес, нарежь небольшими кусочками. Для тостов, пиццы и тортильи убери лишний сок.');
    if(canon==='Паста из твердых сортов (фузилли, спагетти)')add('pasta',n,'Другая форма пасты из твёрдых сортов','Тот же сухой вес. Время варки - по упаковке, для запеканок выбирай короткую форму.');
    if(canon==='Рис круглозерный или жасмин')add('rice',n,'Рис жасмин ↔ круглозерный','Тот же сухой вес; скорректируй воду и время по инструкции на упаковке. Для блюд с рисом в одной форме учитывай его впитывание.');
    if(canon==='Панировочные сухари панко')add('panko',n,'Обычные панировочные сухари','Тот же вес; панко дают более воздушную корочку. Овсяная крошка тоже возможна, но быстрее темнеет.');
    if(canon==='Картофель фри замороженный')add('fries',n,'Свежий картофель дольками','Отвари до полуготовности, обсуши, обжарь на сковороде. КБЖУ и время изменятся.');
    if(canon==='Перец сладкий свежий'&&!/фарширован|перцы с фаршем/i.test(title))add('fresh-pepper',n,'Замороженный резаный перец','Тот же вес; выпари лишнюю воду.');
    if(canon==='Паста кочудян')add('gochujang',n,'Мягкий соус чили','Начни с меньшего количества; вкус, сахар и солёность отличаются. Проверяй состав на рыбные и мясные добавки.');
    if(canon==='Соус тонкацу')add('tonkatsu',n,'Кетчуп и немного соевого соуса','Смешай по вкусу; это упрощённая замена, а не точная копия тонкацу.');
    if(canon==='Греческий йогурт'&&/шаварм|бургер|тако|соус|буррито/i.test(title))add('yogurt-savory',n,'Густой натуральный йогурт без сахара','Сохрани вес; при более жидкой текстуре отцеди лишнюю сыворотку. Майонез не обязателен.');
    if(canon==='Бананы'&&/смузи|шейк|овсянк/i.test(title))add('banana',n,'Свежий или замороженный банан','Тот же очищенный вес. Для смузи можно использовать замороженные ломтики, для каши разморозить заранее.');
    if(canon==='Голубика свежая')add('blueberry',n,'Замороженная голубика/черника','Тот же вес; для холодной подачи сначала прогрей замороженные ягоды до кипения и остуди.');
    if(canon==='Ягоды замороженные (вишня, клубника, черника)'||/ягоды замороженные|вишня замороженная|клубника замороженная|черника замороженная/i.test(n)){
      add('berries',n,'Свежие ягоды того же вида','Тот же вес, вымыть. При замене вида ягод изменятся вкус и цвет; в выпечке учитывай количество сока.');
    }
    if(canon==='Греческий йогурт'&&/смузи|шейк|ночная овсянка|творожн.*крем/i.test(title))add('yogurt',n,'Мягкий творог без добавок','Начни с того же веса и измельчи в блендере. Если слишком густо, добавь немного предусмотренного рецептом молока.');
    if(canon==='Оливковое масло для жарки')add('oil',n,'Рафинированное подсолнечное масло','1:1 по весу для жарки; вкус будет нейтральнее.');
    if(canon==='Перец резаный замороженный')add('pepper',n,'Свежий сладкий перец','Тот же очищенный вес, нарежь аналогично. Свежий перец обычно требует немного больше времени, замороженный выделяет больше воды.');
    if(canon==='Стручковая фасоль замороженная')add('beans',n,'Свежая стручковая фасоль','Тот же подготовленный вес. Удали кончики, доведи до полной готовности; время подстрой по толщине.');
    if(canon==='Брокколи замороженная')add('broccoli',n,'Свежая брокколи','Тот же вес соцветий; нарежь одинаково. Время и количество выделяемой воды могут отличаться.');
    if(canon==='Хлеб тостовый / бриоши')add('bread',n,'Обычный пшеничный тостовый хлеб ↔ бриошь','Тот же вес. Бриошь слаще и жирнее, поэтому для несладкой начинки обычно лучше обычный хлеб.');
    if(canon==='Чеснок гранулированный')add('garlic',n,'Свежий чеснок','Ориентировочно 1 небольшой зубчик вместо ¼ ч. л. гранулированного. Свежий чеснок не пережаривай.');
  }
  return out;
}
function recipeSubstitutionHTML(r){
  const list=recipeSubstitutions(r).filter(x=>!productExcluded(x.from)&&!substitutionConflict(x));if(!list.length)return '';
  return '<details class="recipe-substitutions"><summary>Возможные замены ('+list.length+')</summary><div class="recipe-swap-list">'+list.map(x=>'<div class="recipe-swap"><div class="recipe-swap-from">'+esc(x.from)+'</div><div class="recipe-swap-to">→ '+esc(x.to)+'</div><p>'+esc(x.tip)+'</p></div>').join('')+'<p class="set-hint">Это подсказки, а не автоматические замены. КБЖУ, порции, запасы и покупки рассчитаны для исходного состава. При фактической замене проверь количества и состав самостоятельно.</p></div></details>';
}

function recipePhotoSignature(r){
  const s=JSON.stringify([r.title,r.ingredients.map(i=>[i.n,i.a]),r.steps]);
  let h=2166136261;
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;
  return h.toString(16).padStart(8,'0');
}
function recipePhoto(r,place){
  const mode=S.settings.photoMode;
  if(mode==='off'||(place!=='detail'&&mode!=='both'))return '';
  const info=r.num==='О-39'&&r.sauceKey!=='cheese'&&verifiedDish(r)?PLAIN_POTATO_PHOTO:
    Object.prototype.hasOwnProperty.call(RECIPE_PHOTOS,r.num)?RECIPE_PHOTOS[r.num]:null;
  if(!info||!Array.isArray(r.ingredients)||!Array.isArray(r.steps)||(![info.signature,info.previousSignature].includes(recipePhotoSignature(r))&&!verifiedDish(r)))return '';
  const img='<img class="recipe-photo-img" src="'+esc(info.file+'?v='+info.rev)+'" width="480" height="480" loading="lazy" decoding="async" alt="Иллюстрация подачи: '+esc(r.title)+'">';
  if(place==='thumb')return '<span class="recipe-photo recipe-thumb">'+img+'</span>';
  if(place==='tile')return '<span class="recipe-photo recipe-tile-photo">'+img+'</span>';
  return '<figure class="recipe-photo recipe-detail-photo">'+img+'<figcaption>Иллюстрация подачи'+(r.sauceKey?' · соус может отличаться':'')+' · сгенерировано</figcaption></figure>';
}
document.addEventListener('error',e=>{
  const img=e.target;
  if(img&&img.classList&&img.classList.contains('recipe-photo-img')){
    const wrap=img.closest('.recipe-photo');
    if(wrap){
      const card=wrap.closest('.recipe-tile');
      (wrap.closest('.dish-image')||wrap).remove();
      if(card)card.classList.remove('has-photo');
    }
  }
},true);
function sortDetail(r){
  if(F.sort==='cost')return cardCostHTML(r);
  if(F.sort==='cooked' || F.sort==='recent'){
    const n=S.cooked[r.num]||0;
    return '<span class="cost-chip">'+(n?'Готовил · '+n:'Ещё не готовил')+'</span>';
  }
  return '';
}
function heartButton(r){
  const fav=!!S.fav[r.num];
  return '<button type="button" class="favbtn'+(fav?' on':'')+'" data-action="fav" data-num="'+esc(r.num)+'" aria-label="'+(fav?'Убрать из избранного':'В избранное')+'" aria-pressed="'+fav+'">'+I('heart',20)+'</button>';
}
function cardHTML(r){
  const b=BOOK[r.book]||{color:'var(--terra)'},num=esc(r.num);
  return '<article class="card compact-card" style="--book-color:'+esc(b.color)+'" data-action="open" data-num="'+num+'">'+
    '<button type="button" class="compact-main" data-action="open" data-num="'+num+'">'+recipePhoto(r,'thumb')+
      '<span class="compact-copy"><span class="compact-title">'+esc(r.title)+'</span>'+
      '<span class="compact-meta">'+shortClock(r)+' · '+fmtN(r.kbju.k)+' ккал</span>'+
      '<span class="compact-stock">'+availHTML(r)+'<small>'+num+'</small></span>'+sortDetail(r)+'</span></button>'+
    '<div class="quick-stack">'+heartButton(r)+
      '<button class="fab" data-action="cook-pick" data-num="'+num+'" aria-label="Добавить в готовку">'+I('chef',18)+'</button>'+
      '<button class="fab" data-action="to-shop" data-num="'+num+'" aria-label="В список покупок">'+I('cart',17)+'</button></div></article>';
}
function shortPortions(p){
  let s = String(p).replace(/\s*\([^)]*\)/g, '').replace(' порции','').replace(' порций','').replace(' порция','').replace(' гарнира','').replace(' белка','').trim();
  return s.length > 16 ? s.replace(/[^0-9-].*$/, '').trim() : s;
}
function tileHTML(r){
  const b=BOOK[r.book]||{color:'var(--terra)'},fav=!!S.fav[r.num],num=esc(r.num),av=availInfo(r);
  const photo=recipePhoto(r,'tile');
  const status=av.out.length||av.unlinked.length?'bad':av.missing?'part':'ok';
  const label=av.missing?'Проверить '+av.missing:'В наличии';
  const details=[...av.out.map(n=>n+': нет'),...av.low.map(n=>n+': мало'),...av.unset.map(n=>n+': не отмечено'),...av.unlinked.map(n=>n+': не привязано')].join('; ');
  return '<article class="card recipe-tile'+(photo?' has-photo':'')+'" style="--book-color:'+esc(b.color)+'" data-action="open" data-num="'+num+'">'+
    '<button type="button" class="tile-main" data-action="open" data-num="'+num+'" aria-label="'+esc(r.title)+'">'+photo+'<span class="tile-title">'+esc(r.title)+'</span><span class="tile-time">'+shortClock(r)+' · '+fmtN(r.kbju.k)+' ккал</span>'+sortDetail(r)+'</button>'+
    '<div class="tile-footer"><span class="avail '+status+'" title="'+esc(details)+'"><span class="dot"></span>'+esc(label)+'</span><div class="tile-actions">'+
    '<button type="button" class="favbtn'+(fav?' on':'')+'" data-action="fav" data-num="'+num+'" aria-label="'+(fav?'Убрать из избранного':'В избранное')+'" aria-pressed="'+fav+'">'+I('heart',19)+'</button>'+
    '<button type="button" class="fab tile-cook" data-action="cook-pick" data-num="'+num+'" aria-label="Добавить в готовку" title="Добавить в готовку">'+I('chef',19)+'</button></div></div></article>';
}
function renderRecipes(){
  renderBookChips(); renderTagChips();
  const count=F.tags.size+Number(F.clock!=='total')+Number(F.prep!=='any')+Number(F.batch)+Number(F.time!=='any')+Number(F.sort!=='def')+Number(F.quick==='stock'||F.quick==='almost');
  $('#filterSummary').textContent='Фильтры'+(count?' ('+count+')':'');
  $('#onlyAvailable').checked=F.quick==='stock';
  $('#batchFilter').checked=!!F.batch;
  const pref=$('#quickExclusions');pref.hidden=!(S.settings.excludedProducts||[]).length;pref.textContent=S.settings.exclusionsEnabled===false?'Исключения: пауза':'Без исключённых продуктов';pref.setAttribute('aria-pressed',String(S.settings.exclusionsEnabled!==false));
  $('#almostAvailable').checked=F.quick==='almost';
  $('#timeFilter').value = F.time;
  if($('#clockFilter'))$('#clockFilter').value=F.clock;
  if($('#prepFilter'))$('#prepFilter').value=F.prep;
  $('#sortSel').value = F.sort;
  $('#availSort').checked = !!S.settings.availSort;
  const list = filtered();
  $('#filterApply').textContent='Показать ('+list.length+')';
  const hints=[];
  if(count||F.book!=='all'||F.fav||F.q)hints.push('Найдено '+list.length);
  if(S.settings.availSort)hints.push('Сначала из запасов');
  if(!pref.hidden)hints.push(S.settings.exclusionsEnabled===false?'Исключения на паузе':'С исключениями');
  if(count)hints.push('Фильтры '+count);
  $('#catalogInfo').innerHTML=hints.length?'<button data-action="filters">'+esc(hints.join(' · '))+'</button>':'';
  $('#filtersBtn').classList.toggle('filtered',count>0);
  const tiles=S.settings.catalogMode==='tiles',grid=$('#recipeGrid');
  grid.classList.toggle('tiles',tiles);
  grid.innerHTML = list.map(tiles?tileHTML:cardHTML).join('');
  for(const btn of $$('[data-action="catalog-mode"]')){
    const active=btn.dataset.mode===S.settings.catalogMode;
    btn.classList.toggle('on',active);btn.setAttribute('aria-pressed',String(active));
  }
  const emp = $('#recipesEmpty');
  emp.hidden = list.length > 0;
  if(F.fav && !RECIPES.some(r => S.fav[r.num])){
    emp.querySelector('.t').textContent = 'В избранном пока пусто';
    emp.querySelector('p').textContent = 'Нажми сердечко на любой карточке - избранное соберётся здесь и всегда будет под рукой.';
  } else {
    emp.querySelector('.t').textContent = 'Ничего не нашлось';
    emp.querySelector('p').textContent = 'Попробуй сбросить фильтры или поискать по другому слову - например, по ингредиенту из холодильника.';
  }
  $('#randomBtn').innerHTML = I('dice',15) + 'Что приготовить?';
}

/* ---------- модальные окна ---------- */
const MROOT = $('#modalRoot');
let modalStack = [];
function openModal(html, opts){
  opts = opts || {};
  const ov = document.createElement('div');
  ov.className = 'overlay' + (opts.center ? ' center' : '');
  ov.innerHTML = html;
  ov.addEventListener('mousedown', e => { if(e.target === ov) closeModal(); });
  MROOT.appendChild(ov);
  modalStack.push(ov);
  document.body.style.overflow = 'hidden';
  return ov;
}
function closeModal(){
  const ov = modalStack.pop();
  if(ov) ov.remove();
  if(!modalStack.length) document.body.style.overflow = '';
}
function closeAllModals(){ modalStack.forEach(o => o.remove()); modalStack = []; document.body.style.overflow = ''; }
document.addEventListener('keydown', e => {
  if(e.key!=='Escape')return;
  const more=modalStack.at(-1)?.querySelector('.recipe-more[open]');
  if(more)more.open=false;else closeModal();
});

function stockDot(prod){
  const st=S.stock[prod];
  const c=st==='ok'?'var(--ok)':st==='low'?'var(--warn)':st==='out'?'var(--bad)':'var(--muted)';
  const t=st==='ok'?'есть':st==='low'?'мало':st==='out'?'нет':'не отмечено';
  return '<span class="sdot" style="background:'+c+'" title="'+t+'" aria-label="'+t+'"></span>';
}
function editNote(num){
  const r=REC_BY_NUM[num];if(!r)return;
  const panel=openModal('<div class="panel small note-editor"><div class="panel-head"><div class="htxt"><div class="panel-title">Моя заметка</div><div class="panel-sub">'+esc(r.title)+'</div></div><button class="close-x" data-action="close" aria-label="Закрыть">'+I('x',18)+'</button></div>'+
    '<div class="panel-body"><textarea class="inp" id="recipeNote" aria-label="Текст заметки" maxlength="2000" rows="4" placeholder="Что изменить в следующий раз?">'+esc(S.recipeNotes[num]||'')+'</textarea>'+
    '<p class="set-hint">Заметка хранится в этом браузере и входит в полную резервную копию. Чтобы удалить её, сохрани пустое поле.</p></div>'+
    '<div class="panel-foot"><button class="btn btn-primary" data-action="note-save" data-num="'+esc(num)+'">Сохранить</button><button class="btn btn-ghost" data-action="close">Отмена</button></div></div>',{center:true});
  panel.querySelector('textarea').focus();
}
function saveNote(num){
  const field=$('#recipeNote');if(!REC_BY_NUM[num]||!field)return;
  const value=field.value.trim(),before=S.recipeNotes[num];
  if(value)S.recipeNotes[num]=value;else delete S.recipeNotes[num];
  try{localStorage.setItem(LS_KEY,JSON.stringify(S));clearTimeout(saveTimer);}
  catch(e){
    if(before)S.recipeNotes[num]=before;else delete S.recipeNotes[num];
    toast('Не удалось сохранить заметку. Проверь память браузера');return;
  }
  closeModal();refreshModalFav(num);
  toast(value?'Заметка сохранена':'Заметка удалена');
}
function modalDish(num){
  const meal=MODAL_PORT?.meal;
  return meal&&meal.n===num&&MROOT?.querySelector('.panel[data-recipe]')?forMeal(meal):REC_BY_NUM[num];
}
function servingCode(r){return r.num+'|'+(r.sauceKey||'');}
function servingField(r){return r?.sauceKey?{sauce:r.sauceKey}:{};}
function mealKey(e){return servingCode(servingRecipe(e.num||e.n,e.sauce)||{num:e.num||e.n});}
function sameExtra(e,r){return mealKey(e)===servingCode(r);}
function sauceLine(r,where,context=''){
  if(!r?.sauceKey)return '';
  const [selected,share='1']=r.sauceKey.split('/');
  const plan=SERVING[r.num],group=variations.get(r.num);
  const items=plan.options.filter(id=>group.has(id)).map(id=>{
    const block=recipeExcluded(group.get(id)).length>0;
    return '<option value="'+id+'"'+(id===selected?' selected':'')+(block?' disabled':'')+'>'+
      esc(DRESSINGS[id]||plan.original)+(block?' · исключено':'')+'</option>';
  }).join('');
  const qty=selected.startsWith('С-')?'<select data-share aria-label="Количество соуса">'+
    ['На все порции','На половину порций','На четверть порций'].map((name,i)=>
      '<option value="'+(2**i)+'"'+(+share===2**i?' selected':'')+'>'+name+'</option>').join('')+'</select>':'';
  return '<div class="serving-line serving-'+where+'" data-serving="'+where+'" data-num="'+r.num+'" '+context+'>'+
    '<span>Соус</span><select data-dressing aria-label="Соус">'+items+'</select>'+qty+'</div>';
}
function changeServing(target){
  const line=target.closest('[data-serving]'),{num,serving,day,slot,row}=line.dataset;
  const id=line.querySelector('[data-dressing]').value;
  const part=id.startsWith('С-')?line.querySelector('[data-share]')?.value||'1':'1';
  const key=id+(part==='1'?'':'/'+part),r=variations.get(num)?.get(key);
  if(!r||recipeExcluded(r).length)return;
  const modal=serving==='detail',meal=serving==='menu'?S.menu[day]?.slots[slot][row]:modal?MODAL_PORT?.meal:null;
  if(meal)meal.sauce=key;else S.sauces[num]=key;
  save();
  if(modal){
    const panel=line.closest('.panel'),body=panel.querySelector('.panel-body'),top=body.scrollTop;
    const pos=MODAL_PORT.p;
    closeModal();renderAll();openRecipeModal(num,meal,pos);
    const fresh=modalStack.at(-1);
    fresh.querySelector(target.hasAttribute('data-share')?'[data-share]':'[data-dressing]')?.focus({preventScroll:true});
    fresh.querySelector('.panel-body').scrollTop=top;
  }else if(serving==='picker'){
    renderAll();renderCookPickScale(r);
    $('#cookPickPortions')?.closest('.panel')?.querySelector('.panel-title')?.replaceChildren(r.title);
  }else{renderMenu();renderNav();}
}
document.addEventListener('change',e=>{
  if(e.target.matches('[data-dressing],[data-share]'))changeServing(e.target);
});

function modalFootHTML(num,cooked){
  const inShop=(S.shopExtra||[]).some(x=>sameExtra(x,modalDish(num))),inToday=menuHasDish(todayDayId(),num);
  const action=(a,text,icon,cls='btn-ghost')=>'<button class="btn '+cls+'" data-action="'+a+'" data-num="'+esc(num)+'">'+I(icon,16)+text+'</button>';
  const active=S.cooking.dishes.some(d=>sameServing(d.recipe,modalDish(num)));
  return action('cook-pick',active?'К готовке':'Готовить','chef','btn-primary')+action('to-menu','В меню','calendar')+
    '<details class="recipe-more"><summary aria-label="Другие действия" title="Другие действия">•••</summary><div>'+
      action('to-shop',inShop?'Убрать из покупок':'В покупки','cart')+
      action('to-menu-today',inToday?'Ещё на сегодня':'В меню на сегодня','calendar')+
      action('cooked','Я готовил'+(cooked?' · '+cooked:''),'chef')+
      action('note-edit',S.recipeNotes[num]?'Моя заметка · есть':'Моя заметка','pencil')+
      action('edit-recipe','Править рецепт','pencil')+
      (cooked?action('cooked-reset','Обнулить счётчик','x'):'')+
    '</div></details>';
}
function closeRecipeActions(e){
  for(const menu of $$('.recipe-more[open]')){
    if(!menu.contains(e.target)||e.target.closest('[data-action]'))menu.open=false;
  }
}
document.addEventListener('click',closeRecipeActions,true);
function openRecipeModal(num,meal=null,port=null){
  const r = meal?forMeal(meal):REC_BY_NUM[num]; if(!r) return;
  const b = BOOK[r.book] || {color:'var(--terra)', bg:'var(--terra-soft)', title:'Книга'};
  const av = availInfo(r);
  const k = r.kbju;
  let altHTML = '';
  if(r.kbjuAlt) altHTML = '<div class="kbju-note">' + esc(r.audit57?.altLabel||'Альтернативный вариант') + ': ' + fmtN(r.kbjuAlt.k) + ' ккал, Б ' + r.kbjuAlt.p + ' / Ж ' + r.kbjuAlt.f + ' / У ' + r.kbjuAlt.c + '</div>';
  const steps = r.steps.map(s => '<li>' + esc(s) + '</li>').join('');
  const tags = r.tags.map(t => '<span class="minitag">'+esc(t)+'</span>').join('');
  const photo=recipePhoto(r,'detail');
  const cooked = S.cooked[r.num] || 0;
  MODAL_PORT = {num:r.num,meal,p:port||meal?.p||r.portionsBase||1};
  openModal(
    '<div class="panel" data-recipe="'+r.num+'">' +
      '<div class="panel-head">' +
        '<div class="htxt">' +
          '<div class="panel-kicker"><span class="bookchip" style="color:'+b.color+';background:'+b.bg+'"><span class="dot"></span>'+esc(b.title)+'</span><span class="card-num">'+r.num+'</span></div>' +
          '<div class="panel-title">'+esc(r.title)+'</div>' +
        '</div>' + heartButton(r) +
        '<button class="close-x" data-action="close" aria-label="Закрыть">'+I('x',18)+'</button>' +
      '</div>' +
      '<div class="panel-body"><div class="rgrid">' +
        '<div class="rcol left">' +
          '<div class="recipe-overview">' +
          (photo?'<button type="button" class="dish-image" data-action="photo-open" aria-label="Увеличить фото" data-num="'+esc(num)+'">'+photo+'</button>':'')+
          '<div class="overview-meta"><b>'+fmtN(k.k)+' ккал на порцию</b><span>'+I('clock',14)+(hasEvening(r)?'Вечером '+(r.timeTotal-r.timeMorning)+' мин · утром '+r.timeMorning+' мин':esc(r.timeText))+'</span></div></div>' +
          '<div class="port-ctl"><span class="port-l">Порций</span>' +
            '<button class="port-btn" data-action="port-dec" aria-label="Меньше">'+I('minus',13)+'</button>' +
            '<input type="number" step="any" min="0.5" max="100" inputmode="decimal" class="port-val" id="portVal" aria-label="Количество порций">' +
            '<button class="port-btn" data-action="port-inc" aria-label="Больше">'+I('plus',13)+'</button>' +
            '<span class="port-base">В рецепте <br>'+esc(r.portionsText)+'</span></div>' +
          (festiveRecipe(r)&&['Д-18','Д-21'].includes(r.num)?'<div class="dessert-presets"><button class="tchip" data-action="port-preset" data-p="2">На двоих</button><button class="tchip" data-action="port-preset" data-p="'+r.portionsBase+'">На '+r.portionsBase+' порций</button></div>':'')+
          (primaryMeat(r)?'<details class="fold"><summary>Рассчитать по весу</summary><div id="weightWrap"></div></details>':'')+
          sauceLine(r,'detail')+'<div id="recipeForecast" aria-live="polite"></div><div id="recipeAlerts"></div>' +
          '<div class="sect-h">Ингредиенты</div><div id="ingsWrap"></div>' +
        '</div>' +
        '<div class="rcol"><div class="sect-h">Как готовить</div>' +
          '<p class="set-hint quantity-hint" id="recipeScaleHint" hidden></p><ol class="steps" id="recipeScaledSteps">'+steps+'</ol>' +
          (r.notes ? '<div class="sect-h">Заметки и советы</div><div class="notes-box" id="recipeScaledNotes">'+esc(r.notes)+'</div>' : '') +
        '</div>' +
        '<div class="rcol recipe-reference"><div id="recipeCapacity"></div>' +
          '<details class="fold"><summary>КБЖУ, стоимость и упаковки</summary>'+
          '<div class="sect-h">КБЖУ на порцию' + (r.kbju.note ? ' ' + DOT + ' ' + esc(r.kbju.note) : '') + '</div>' +
          '<div class="kbju-grid">' +
            '<div class="kbju-cell"><div class="v">'+fmtN(k.k)+'</div><div class="l">ККАЛ</div></div>' +
            '<div class="kbju-cell"><div class="v">'+fmtN(k.p)+'</div><div class="l">БЕЛКИ</div></div>' +
            '<div class="kbju-cell"><div class="v">'+fmtN(k.f)+'</div><div class="l">ЖИРЫ</div></div>' +
            '<div class="kbju-cell"><div class="v">'+fmtN(k.c)+'</div><div class="l">УГЛЕВ.</div></div>' +
          '</div>' + altHTML +
          '<div class="port-total" id="portTotal"></div>' +
          '<div id="pkgWrap"></div></details>'+
          '<details class="fold"><summary>Инвентарь, время и хранение</summary>'+
          '<div id="recipeTime">'+timingHTML(r)+'</div>'+storageHTML(r)+
          (av.mapped || av.unlinked.length ? '<div class="kbju-note" style="margin-top:9px">Запасы: зелёная точка - есть, жёлтая - мало, красная - нет, серая - не отмечено. «Не привязан» означает отсутствие связи с каталогом.</div>' : '') +
          '<div class="sect-h">Инвентарь</div><div class="inv-line">'+I('chef',15)+esc(r.inventory)+'</div>' +
          (tags ? '<div class="tagline">'+tags+'</div>' : '') +
          '<p class="intro-p" id="recipeScaledIntro">'+esc(r.intro)+'</p></details>' + recipeSubstitutionHTML(r) +
        '</div>' +
      '</div></div>' +
      '<div class="panel-foot">' + modalFootHTML(r.num,cooked) + '</div>' +
    '</div>'
  );
  renderModalScale(r);
  refreshModalFav(num);
}
let MODAL_PORT = null;
function pluralPort(n){ return (n % 10 === 1 && n % 100 !== 11) ? 'порцию' : ((n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'порции' : 'порций'); }

function renderModalScale(r){
  const panel = MROOT.querySelector('.panel[data-recipe="'+r.num+'"]');
  if(!panel) return;
  const p = (MODAL_PORT && MODAL_PORT.num === r.num) ? MODAL_PORT.p : (r.portionsBase || 1);
  const pv = panel.querySelector('#portVal'), pt = panel.querySelector('#portTotal');
  const iw = panel.querySelector('#ingsWrap'), pw = panel.querySelector('#pkgWrap');
  if(!pv) return;
  pv.value = p;
  const festive=festiveRecipe(r);
  if(festive){
    panel.querySelector('#recipeTime').innerHTML=timingHTML(r,p);
    panel.querySelectorAll('[data-action="port-preset"]').forEach(el=>{
      el.classList.toggle('active',+el.dataset.p===p);
      el.setAttribute('aria-pressed',String(+el.dataset.p===p));
    });
  }
  const forecast=festive?'':timePreview(r,p);
  panel.querySelector('#recipeForecast').innerHTML=forecast;
  if(!hasEvening(r))panel.querySelector('.overview-meta span').innerHTML=I('clock',14)+
    (festive?'До подачи '+dessertTimes(r,p)[0]+' · работа '+dessertTimes(r,p)[1]:
      forecast?'Активно ~'+serviceTime(r,p).active+' мин':esc(r.timeText));
  const weightWrap=panel.querySelector('#weightWrap');if(weightWrap)weightWrap.innerHTML=weightControlHTML(r,p,'modal');
  const scale = p / (r.portionsBase || 1);
  pt.innerHTML = 'Итого на ' + quantityNumber(p) + NBSP + pluralPort(p) + ': <b>' + fmtN(r.kbju.k * p) + '</b>' + NBSP + 'ккал' + DOT + 'Б ' + fmtN(r.kbju.p * p) + DOT + 'Ж ' + fmtN(r.kbju.f * p) + DOT + 'У ' + fmtN(r.kbju.c * p);
  iw.innerHTML = r.ingredients.flatMap(expandIngredient).map(i => {
    const prod=ingredientStockName(i.n), exempt=DATA.noBuy.includes(i.n);
    const status=exempt?'':prod?stockDot(prod):'<span class="sdot" style="background:var(--bad)" title="Не привязан к запасам"></span>';
    const label=prod&&productLabel57(prod)!==prod?' (в базе: '+productLabel57(prod)+')':'';
    const info=exempt?'':(!prod?' (не привязан)':!S.stock[prod]?' (не отмечено)':'')+label;
    return '<div class="ing-row">'+status+'<span class="ing-name">'+esc(i.n)+(info?'<small style="color:var(--muted)">'+esc(info)+'</small>':'')+'</span><span class="ing-amt">'+esc(scaledAmt(i.a,scale))+'</span></div>';
  }).join('');
  const capacity=capacityHTML(r,p);
  const alert=/capacity-warn|capacity-danger|pkg-hint/.test(capacity);
  panel.querySelector('#recipeAlerts').innerHTML=productWarning57(r)+conflictHTML(r)+(alert?capacity:'');
  pw.innerHTML = packHintsHTML(r,p)+costDetailHTML(r,p)+nutritionAuditHTML(r);
  panel.querySelector('#recipeCapacity').innerHTML=alert?'':capacity;
  const scaled=scaledRecipeInstructions(r,p),steps=panel.querySelector('#recipeScaledSteps'),notes=panel.querySelector('#recipeScaledNotes'),intro=panel.querySelector('#recipeScaledIntro'),hint=panel.querySelector('#recipeScaleHint');
  if(steps)steps.innerHTML=scaled.steps.map((s,i)=>'<li>'+stepPhase(r,i)+esc(s)+'</li>').join('');
  if(notes)notes.textContent=scaled.notes;
  if(intro)intro.textContent=scaled.intro;
  if(hint){hint.hidden=!scaled.warning;hint.textContent=scaled.warning;}
}

document.addEventListener('change',e=>{
  if(e.target.id!=='portVal'||!MODAL_PORT)return;
  const n=portionNumber(e.target.value);
  if(!Number.isFinite(n))toast('Укажи от 0,5 до 100 порций');
  else MODAL_PORT.p=n;
  renderModalScale(modalDish(MODAL_PORT.num));
});
function refreshModalFav(num){
  const panel = MROOT.querySelector('.panel[data-recipe="'+num+'"]');
  if(!panel) return;
  const foot = panel.querySelector('.panel-foot');
  const heart=panel.querySelector('.favbtn');
  if(heart && REC_BY_NUM[num])heart.outerHTML=heartButton(REC_BY_NUM[num]);
  if(foot) foot.innerHTML = modalFootHTML(num,S.cooked[num]||0);
}

/* ---------- РЕДАКТОР РЕЦЕПТОВ ---------- */
let EDIT = null;
const NEW_BOOK_COLORS = [
  {color:'#4E7A6A', bg:'#EAF1EC'},
  {color:'#5B6B9E', bg:'#ECF0F8'},
  {color:'#A8763E', bg:'#F8EFE4'},
  {color:'#7A5C9E', bg:'#F1EDF8'},
  {color:'#3F7A8C', bg:'#E6F2F5'},
  {color:'#8A3A54', bg:'#F8E9EE'}
];
const NEW_TEMPLATE_JSON = JSON.stringify({
  num: 'Х-01', book: 'osn', title: '', intro: '', inventory: 'плита',
  portionsText: '1 порция', timeTotal: 20, tags: [],
  kbju: {k: 0, p: 0, f: 0, c: 0, note: ''},
  ingredients: [['Название ингредиента', '200 г']],
  steps: ['Краткое описание шага'],
  notes: ''
}, null, 2);
function blankRecipe(){
  return {num:'', book:'osn', title:'', intro:'', inventory:'плита', portionsText:'1 порция',
    portionsBase:1, timeTotal:20, timeText:'20 мин', tags:[], ingredients:[], steps:[''],
    notes:'', kbju:{k:0,p:0,f:0,c:0,note:''}, kbjuAlt:null, custom:true};
}
function suggestNum(bookId){
  const b = BOOK[bookId];
  const letter = (b && b.code) ? b.code : (bookId[0] || 'X').toUpperCase();
  let max = 0;
  RECIPES.forEach(r => {
    const m = (r.num || '').match(new RegExp('^' + letter + '-(\\d+)$'));
    if(m) max = Math.max(max, parseInt(m[1], 10));
  });
  return letter + '-' + String(max + 1).padStart(2, '0');
}
function fld(label, ctrl, mod){ return '<div class="ed-field'+(mod?' '+mod:'')+'"><label class="ed-l">'+label+'</label>'+ctrl+'</div>'; }
function kf(id, l, v){ return '<div><label class="ed-l">'+l+'</label><input class="inp" id="'+id+'" inputmode="decimal" value="'+esc(v==null?'':v)+'"></div>'; }
function ingsToText(list){ return (list || []).map(i => i.n + (i.a ? ' - ' + i.a : '')).join('\n'); }
function editorHTML(){
  const r = EDIT.r;
  const bookOpts = BOOKS.map(b => '<option value="'+b.id+'"'+(r.book===b.id?' selected':'')+'>'+esc(b.title)+'</option>').join('') +
    '<option value="__new__">+ новая книга...</option>';
  return '<div class="panel ed-panel" id="edPanel">' +
    '<div class="panel-head"><div class="htxt">' +
      '<div class="panel-title">'+(EDIT.isNew ? 'Новая карточка' : 'Редактирование '+esc(r.num))+'</div>' +
      '<div class="panel-sub">Форма или JSON. JSON-шаблон для нового блюда можно вставить прямо из чата - я его генерирую по запросу.</div>' +
    '</div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>' +
    '<div class="edtabs">' +
      '<button class="edtab'+(EDIT.tab==='form'?' active':'')+'" data-action="ed-tab" data-t="form">Форма</button>' +
      '<button class="edtab'+(EDIT.tab==='json'?' active':'')+'" data-action="ed-tab" data-t="json">JSON</button>' +
      '<span class="spacer"></span>' +
      '<button class="btn btn-ghost" data-action="ed-template" style="padding:7px 13px">'+I('code',14)+'Шаблон нового блюда</button>' +
    '</div>' +
    '<div class="ed-err" id="edErr"></div>' +
    '<div class="panel-body" style="padding-top:2px">' +
      '<div id="edFormWrap" class="ed-grid"'+(EDIT.tab!=='form'?' style="display:none"':'')+'>' +
        fld('Номер (например З-09)', '<input class="inp" id="ed-num" value="'+esc(r.num)+'" autocomplete="off">') +
        fld('Книга', '<select class="inp" id="ed-book">'+bookOpts+'</select>') +
        '<div class="ed-newbook" id="edNewBook">' +
          '<div class="ed-field"><label class="ed-l">Id книги (латиница)</label><input class="inp" id="ed-nb-id" placeholder="salad"></div>' +
          '<div class="ed-field"><label class="ed-l">Название книги</label><input class="inp" id="ed-nb-title" placeholder="Салаты"></div>' +
        '</div>' +
        fld('Название', '<input class="inp" id="ed-title" value="'+esc(r.title)+'">', 'full') +
        fld('Описание (1-2 предложения)', '<textarea class="inp" id="ed-intro">'+esc(r.intro)+'</textarea>', 'full') +
        fld('Время, мин (итого)', '<input class="inp" id="ed-time" inputmode="numeric" value="'+esc(r.timeTotal||'')+'">') +
        fld('Активное время, мин', '<input class="inp" id="ed-active" type="number" min="1" value="'+esc(r.timeActive||'')+'">') +
        fld('Утром, мин (если готовишь с вечера)', '<input class="inp" id="ed-morning" type="number" min="1" value="'+esc(hasEvening(r)?r.timeMorning:'')+'">') +
        fld('Сколько первых шагов выполнить вечером', '<input class="inp" id="ed-night" type="number" min="1" value="'+esc(r.eveningSteps||'')+'">') +
        fld('Порции (текстом)', '<input class="inp" id="ed-portions" value="'+esc(r.portionsText||'')+'">') +
        fld('Инвентарь', '<input class="inp" id="ed-inventory" value="'+esc(r.inventory||'')+'">') +
        fld('Теги через запятую', '<input class="inp" id="ed-tags" value="'+esc((r.tags||[]).join(', '))+'">') +
        '<div class="ed-field full"><label class="ed-l">КБЖУ на порцию</label><div class="k-row">' +
          kf('ed-k','Ккал',r.kbju.k)+kf('ed-p','Б',r.kbju.p)+kf('ed-f','Ж',r.kbju.f)+kf('ed-c','У',r.kbju.c)+'</div>' +
          '<input class="inp" id="ed-knote" style="margin-top:8px" placeholder="Примечание (например: без гарнира)" value="'+esc(r.kbju.note||'')+'"></div>' +
        fld('Ингредиенты - по одному в строке: Название - количество', '<textarea class="inp" id="ed-ings" style="min-height:110px">'+esc(ingsToText(r.ingredients))+'</textarea>', 'full') +
        '<div class="ed-field full"><label class="ed-l">Вставить продукт из запасов</label><div style="display:flex; gap:8px">' +
          '<select class="inp" id="ed-ing-pick" style="flex:1"></select>' +
          '<button class="btn btn-ghost" data-action="ed-insert-ing" type="button">Вставить</button>' +
        '</div><div class="ed-hint">В списке все продукты из «Запасов», включая твои добавленные. Выбрал - нажми «Вставить» - допиши количество через дефис.</div></div>' +
        fld('Шаги - по одному в строке', '<textarea class="inp" id="ed-steps" style="min-height:110px">'+esc((r.steps||[]).join('\n'))+'</textarea><div class="ed-hint">Для пересчёта своих количеств: {{кол:350 мл}} или {{инг:точное название ингредиента}}. Без разметки изменённые строки остаются базовыми. Время и температуру не размечай.</div>', 'full') +
        fld('Заметки и советы', '<textarea class="inp" id="ed-notes">'+esc(r.notes||'')+'</textarea>', 'full') +
      '</div>' +
      '<div id="edJsonWrap" style="padding:14px 22px 6px"'+(EDIT.tab==='json'?'':' style="display:none"')+'>' +
        '<textarea class="inp ed-json" id="ed-json" spellcheck="false"></textarea>' +
        '<div class="ed-hint">Формат: ingredients списком пар ["Название", "количество"]. Кнопка «Применить JSON» сохранит карточку сразу, «Заполнить форму» - перенесёт в форму для проверки. «Собрать из формы» - упакует текущую форму в JSON (удобно скопировать и прислать мне).</div>' +
        '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:10px">' +
          '<button class="btn btn-primary" data-action="ed-apply-json">Применить JSON</button>' +
          '<button class="btn btn-ghost" data-action="ed-fill-form">Заполнить форму</button>' +
          '<button class="btn btn-ghost" data-action="ed-to-json">'+I('copy',14)+'Собрать из формы</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<div class="panel-foot">' +
      (EDIT.isNew ? '' : '<button class="btn btn-danger" data-action="ed-del">'+I('trash',15)+'Удалить</button>') +
      (!EDIT.isNew && SEED.recipes.some(x => x.num === EDIT.origNum) ? '<button class="btn btn-ghost" data-action="ed-reset">К оригиналу</button>' : '') +
      '<span style="flex:1"></span>' +
      '<button class="btn btn-ghost" data-action="close">Отмена</button>' +
      '<button class="btn btn-primary" data-action="ed-save">'+I('check',15)+'Сохранить</button>' +
    '</div></div>';
}
function openEditor(num){
  const isNew = !num || !REC_BY_NUM[num];
  const base = isNew ? blankRecipe() : JSON.parse(JSON.stringify(modalDish(num)));
  delete base.sauceKey;
  if(isNew) base.num = suggestNum('osn');
  EDIT = {isNew: isNew, origNum: isNew ? null : num, r: base, tab:'form', newBook:null};
  openModal(editorHTML());
  fillEditorJson();
  fillIngPicker();
  $('#ed-book').addEventListener('change', function(){
    const nb = $('#edNewBook');
    if(nb) nb.classList.toggle('show', this.value === '__new__');
  });
}
function fillEditorJson(){
  const ta = $('#ed-json');
  if(ta) ta.value = recipeToJson(EDIT.r);
}
function recipeToJson(r){
  const o = JSON.parse(JSON.stringify(r));
  o.ingredients = (r.ingredients || []).map(i => [i.n, i.a || '']);
  return JSON.stringify(o, null, 2);
}
function normalizeRecipe(o){
  if(!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('ожидался объект-карточка');
  const kb = o.kbju || {};
  const r = {
    num: String(o.num || '').trim().toUpperCase(),
    book: String(o.book || '').trim() || 'osn',
    title: cleanDash(String(o.title || '').trim()),
    intro: cleanDash(String(o.intro || '').trim()),
    inventory: cleanDash(String(o.inventory || '').trim()) || 'плита',
    portionsText: cleanDash(String(o.portionsText || '').trim()) || '1 порция',
    ...timeFields(o),
    timeTotal: Math.max(0, Math.round(numOf(o.timeTotal))),
    tags: (o.tags || []).map(t => cleanDash(String(t).trim())).filter(Boolean),
    ingredients: (o.ingredients || []).map(i => Array.isArray(i)
      ? {n: cleanDash(String(i[0] || '').trim()), a: cleanDash(String(i[1] || '').trim())}
      : {n: cleanDash(String(i.n || '').trim()), a: cleanDash(String(i.a || '').trim())}
    ).filter(i => i.n),
    steps: (o.steps || []).map(s => cleanDash(String(s).trim())).filter(Boolean),
    notes: cleanDash(String(o.notes || '').trim()),
    kbju: {k: numOf(kb.k), p: numOf(kb.p), f: numOf(kb.f), c: numOf(kb.c), note: cleanDash(String(kb.note || '').trim())},
    kbjuAlt: o.kbjuAlt || null,
    custom: true
  };
  const m = r.portionsText.match(/\d+(?:[.,]\d+)?/);
  r.portionsBase = m ? parseFloat(m[0].replace(',', '.')) : 1;
  r.timeText = describeTime(r);
  return r;
}
function parseRecipeJson(){
  return normalizeRecipe(JSON.parse($('#ed-json').value));
}
function collectForm(){
  const g = id => { const el = $('#'+id); return el ? el.value : ''; };
  const errs = [];
  const r = {
    num: g('ed-num').trim().toUpperCase(),
    book: g('ed-book'),
    title: cleanDash(g('ed-title').trim()),
    intro: cleanDash(g('ed-intro').trim()),
    inventory: cleanDash(g('ed-inventory').trim()) || 'плита',
    portionsText: cleanDash(g('ed-portions').trim()) || '1 порция',
    timeTotal: Math.max(0, Math.round(numOf(g('ed-time')))),
    timeActive: Number(g('ed-active')) || 0,
    timeMorning: Number(g('ed-morning')) || 0,
    eveningSteps: Number(g('ed-night')) || 0,
    overnight: !!EDIT.r.overnight,
    tags: g('ed-tags').split(',').map(s => cleanDash(s.trim())).filter(Boolean),
    ingredients: g('ed-ings').split('\n').map(line => {
      const parts = line.split(' - ');
      const n = cleanDash(parts[0].trim());
      const a = cleanDash(parts.slice(1).join(' - ').trim());
      return n ? {n: n, a: a || 'по вкусу'} : null;
    }).filter(Boolean),
    steps: g('ed-steps').split('\n').map(s => cleanDash(s.trim())).filter(Boolean),
    notes: cleanDash(g('ed-notes').trim()),
    kbju: {k: numOf(g('ed-k')), p: numOf(g('ed-p')), f: numOf(g('ed-f')), c: numOf(g('ed-c')), note: cleanDash(g('ed-knote').trim())},
    kbjuAlt: EDIT.r.kbjuAlt || null,
    custom: true
  };
  if(r.book === '__new__'){
    const id = g('ed-nb-id').trim().toLowerCase();
    const title = cleanDash(g('ed-nb-title').trim());
    if(!/^[a-z][a-z0-9]{1,11}$/.test(id)) errs.push('- Id новой книги: латиница, 2-12 знаков (например salad)');
    if(!title) errs.push('- Название новой книги обязательно');
    r.book = id || 'custom';
    EDIT.newBook = id && title ? {id: id, title: title, short: title.split(' ')[0].slice(0, 12)} : null;
  } else EDIT.newBook = null;
  const m = r.portionsText.match(/\d+(?:[.,]\d+)?/);
  r.portionsBase = m ? parseFloat(m[0].replace(',', '.')) : 1;
  r.timeText = describeTime(r);
  return {r: r, errs: errs};
}
function validateRecipe(r){
  const errs = [];
  if(!/^[A-ZА-ЯЁ]{1,3}-\d{1,3}$/.test(r.num)) errs.push('- Номер должен быть вида «Х-01» (буква, дефис, цифры)');
  if(r.timeActive && (!Number.isInteger(r.timeActive)||r.timeActive<0||r.timeActive>r.timeTotal))errs.push('- Проверь активное время');
  if((r.eveningSteps || (r.timeMorning && r.timeMorning!==r.timeTotal)) && (!hasEvening(r)||!Number.isInteger(r.timeMorning)))errs.push('- Для вечерней подготовки укажи время утром меньше общего и оставь хотя бы один утренний шаг');
  if(!r.title) errs.push('- Название обязательно');
  if(!BOOK[r.book]) errs.push('- Книга не выбрана (или id новой книги заполнен неверно)');
  if(EDIT.origNum ? (r.num !== EDIT.origNum && REC_BY_NUM[r.num]) : REC_BY_NUM[r.num]) errs.push('- Номер ' + r.num + ' уже занят другой карточкой');
  ['k','p','f','c'].forEach(x => { if(isNaN(r.kbju[x]) || r.kbju[x] < 0) errs.push('- КБЖУ: проверь числа'); });
  if(!r.ingredients.length) errs.push('- Добавь хотя бы один ингредиент');
  if(!r.steps.length) errs.push('- Добавь хотя бы один шаг');
  return errs;
}
function showEdErr(errs){
  const box = $('#edErr');
  if(!box) return;
  box.textContent = 'Проверь:\n' + errs.join('\n');
  box.classList.add('show');
}
function renameRefs(oldNum, newNum){
  if(oldNum!==newNum && S.recipeNotes[oldNum]){
    S.recipeNotes[newNum]=S.recipeNotes[oldNum];delete S.recipeNotes[oldNum];
  }
  if(S.fav[oldNum]){ S.fav[newNum] = S.fav[oldNum]; delete S.fav[oldNum]; }
  if(S.cooked[oldNum]){ S.cooked[newNum] = S.cooked[oldNum]; delete S.cooked[oldNum]; }
  (S.shopExtra || []).forEach(x => { if(x.num === oldNum) x.num = newNum; });
  for(const d in S.menu){
    const ds = S.menu[d];
    if(ds && ds.slots) SLOT_IDS.forEach(sl => (ds.slots[sl] || []).forEach(e => { if(e.t !== 'c' && e.n === oldNum) e.n = newNum; }));
  }
}
function saveEditor(){
  if(!EDIT) return;
  let r, errs = [];
  if(EDIT.tab === 'json'){
    try{ r = parseRecipeJson(); }
    catch(e){ showEdErr(['- JSON не читается: ' + e.message]); return; }
  } else {
    const res = collectForm();
    r = res.r; errs = res.errs;
  }
  errs = errs.concat(validateRecipe(r));
  if(errs.length){ showEdErr(errs); return; }
  try{
    if(EDIT.newBook && !S.customBooks.some(b => b.id === EDIT.newBook.id)){
      const pal = NEW_BOOK_COLORS[S.customBooks.length % NEW_BOOK_COLORS.length];
      S.customBooks.push({id: EDIT.newBook.id, title: EDIT.newBook.title, short: EDIT.newBook.short, color: pal.color, bg: pal.bg});
    }
    if(!S.recipes) S.recipes = sourceRecipes().map(x => JSON.parse(JSON.stringify(x)));
    const i = S.recipes.findIndex(x => x.num === EDIT.origNum);
    if(EDIT.isNew || i < 0) S.recipes.push(r); else S.recipes[i] = r;
    if(EDIT.origNum)delete S.sauces[EDIT.origNum];
    if(EDIT.origNum && EDIT.origNum !== r.num) renameRefs(EDIT.origNum, r.num);
    rebuildIndexes(); save(); closeAllModals(); renderAll();
    toast(EDIT.isNew ? ('Карточка ' + r.num + ' добавлена') : ('Карточка ' + r.num + ' сохранена'));
  }catch(e){ showEdErr(['- Не получилось сохранить: ' + e.message]); }
}

/* ---------- ВЫБОР БЛЮДА (пикер) ---------- */
let PICK_CTX = null;
function openPicker(day, slot){
  PICK_CTX = {day, slot, tab:'book', added:{}};
  openModal('<div class="panel small" id="pickPanel" style="max-width:640px">' +
    '<div class="panel-head"><div class="htxt"><div class="panel-title">Добавить блюдо</div><div class="panel-sub" id="pickSub"></div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>' +
    '<div class="edtabs" style="padding:12px 18px 0">' +
      '<button class="edtab active" data-action="pick-tab" data-t="book">Из книги</button>' +
      '<button class="edtab" data-action="pick-tab" data-t="custom">Своё блюдо</button>' +
    '</div>' +
    '<div class="panel-body" style="padding:12px 18px">' +
      '<div id="pickBookWrap"><input id="pickSearch" type="search" placeholder="Поиск блюда..." style="width:100%;padding:10px 14px;border-radius:12px;border:1px solid var(--line2);background:var(--panel);outline:none" autocomplete="off"><div id="pickList" style="margin-top:10px"></div></div>' +
      '<div id="pickCustomWrap" style="display:none">' +
        '<div class="ed-grid" style="padding:4px 0 2px">' +
          fld('Что съел или готовил (например: Шоколадка)', '<input class="inp" id="pk-name" placeholder="Название">', 'full') +
          '<div class="ed-field full"><label class="ed-l">КБЖУ на штуку/порцию - можно заполнить только калории</label><div class="k-row">' +
          kf('pk-k','Ккал','')+kf('pk-b','Б','')+kf('pk-f','Ж','')+kf('pk-c','У','')+'</div></div>' +
        '</div>' +
        '<div style="display:flex; justify-content:flex-end; padding:4px 0 8px"><button class="btn btn-primary" data-action="custom-add">Добавить в приём пищи</button></div>' +
      '</div>' +
    '</div>' +
    '<div class="panel-foot"><button class="btn btn-primary" data-action="close" style="margin-left:auto">Готово</button></div></div>');
  renderPicker('');
  const inp = $('#pickSearch');
  inp.addEventListener('input', () => renderPicker(inp.value));
  inp.focus();
}
function renderPicker(q){
  if(!PICK_CTX) return;
  $('#pickSub').textContent = DAY_NAMES[DAY_IDS.indexOf(PICK_CTX.day)] + ', ' + SLOT_NAMES[SLOT_IDS.indexOf(PICK_CTX.slot)].toLowerCase();
  const slotArr = (S.menu[PICK_CTX.day] && S.menu[PICK_CTX.day].slots && S.menu[PICK_CTX.day].slots[PICK_CTX.slot]) || [];
  const inSlot = {};
  slotArr.forEach(x => { if(x && x.t === 'r') inSlot[x.n] = (inSlot[x.n]||0) + (x.p||1); });
  q = (q||'').toLowerCase();
  const list = allowedRecipes().filter(r => !q || (r.title + ' ' + r.num + ' ' + r.tags.join(' ')).toLowerCase().includes(q));
  $('#pickList').innerHTML = list.map(r => {
    const b = BOOK[r.book] || {color:'var(--terra)', bg:'var(--terra-soft)'};
    const added = PICK_CTX.added[r.num];
    const has = inSlot[r.num] || 0;
    return '<div class="pick-row" data-action="pick" data-num="'+r.num+'" style="'+(added?'opacity:.5':'')+'">' +
      '<span class="pick-num" style="color:'+b.color+';background:'+b.bg+'">'+r.num+'</span>' +
      '<span class="pt"><span class="t1">'+esc(r.title)+'</span><span class="t2">'+esc(shortPortions(r.portionsText))+DOT+shortClock(r)+(has?DOT+'уже в меню'+(has>1?' ×'+has:''):'')+(added?DOT+'добавлено':'')+'</span></span>' +
      '<span class="pk">'+fmtN(r.kbju.k)+'</span></div>';
  }).join('') || '<div class="empty" style="padding:30px"><div class="t serif">Не нашлось</div></div>';
}

/* ---------- ВЫБОР СЛОТА (из карточки) ---------- */
/* preset = 'today' - заголовок «в сегодняшнее меню» (сегодня предвыбран и так,
   и при обычном «В меню…» - день меняется одним тапом) */
function openSlotChooser(num, portP, preset){
  const r = modalDish(num);if(recipeExcluded(r).length){toast('Рецепт содержит исключённые продукты');return;}
  window.__pickDay = todayDayId();
  window.__pickSlot = null;
  openModal('<div class="panel small" style="max-width:430px">' +
    '<div class="panel-head"><div class="htxt"><div class="panel-title">'+(preset === 'today' ? 'Добавить в сегодняшнее меню' : 'Добавить в меню')+'</div><div class="panel-sub">'+esc(r ? r.title : num)+(portP ? DOT + portP + NBSP + pluralPort(portP) : '')+'</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>' +
    '<div class="panel-body" style="padding:16px 20px 10px">' +
      '<div class="sect-h">День</div><div class="slots" style="grid-template-columns:repeat(4,1fr)">' +
        DAY_IDS.map((d,i) => '<button class="btn btn-ghost day-pick'+(d === window.__pickDay ? ' btn-primary' : '')+'" data-action="pick-day" data-day="'+d+'" style="justify-content:center">'+DAY_NAMES[i]+'</button>').join('') +
      '</div>' +
      '<div class="sect-h">Приём пищи</div><div class="slots" style="grid-template-columns:1fr 1fr">' +
        SLOT_IDS.map((s,i) => '<button class="btn btn-ghost slot-pick" data-action="pick-slot" data-slot="'+s+'" style="justify-content:center">'+SLOT_NAMES[i]+'</button>').join('') +
      '</div>' +
      '<label class="ed-l">Моя порция (остальное для другого человека)</label><input id="pickOwn" class="inp" type="number" min="0" max="'+(portP||1)+'" step="0.5" value="'+(portP||1)+'">'+
      '<div class="set-hint">Если блюдо уже стоит в выбранном приёме пищи - добавление увеличит количество порций, дубликат не появится.</div>' +
    '</div>' +
    '<div class="panel-foot"><button class="btn btn-primary" data-action="pick-confirm" data-num="'+num+'" data-p="'+(portP||'')+'" style="margin-left:auto">Добавить</button><span id="pickChoice" class="kbju-line" style="color:var(--muted)"></span></div></div>', {center:true});
  const ov = modalStack[modalStack.length-1];
  function updatePickChoice(){
    const el = $('#pickChoice');
    if(el) el.textContent = (window.__pickDay ? DAY_NAMES[DAY_IDS.indexOf(window.__pickDay)] : '') + (window.__pickSlot ? ', ' + SLOT_NAMES[SLOT_IDS.indexOf(window.__pickSlot)].toLowerCase() : '');
  }
  ov.addEventListener('click', e => {
    const d = e.target.closest('[data-action="pick-day"]');
    const s = e.target.closest('[data-action="pick-slot"]');
    if(d){ window.__pickDay = d.dataset.day; $$('.day-pick').forEach(x => x.classList.remove('btn-primary')); d.classList.add('btn-primary'); }
    if(s){ window.__pickSlot = s.dataset.slot; $$('.slot-pick').forEach(x => x.classList.remove('btn-primary')); s.classList.add('btn-primary'); }
    if(d || s) updatePickChoice();
  });
  updatePickChoice();
}

/* ---------- МЕНЮ ---------- */
function todayDayId(){ return ['sun','mon','tue','wed','thu','fri','sat'][new Date().getDay()]; }
function menuHasDish(day, num){
  const ds = S.menu[day];
  if(!ds || !ds.slots) return false;
  return SLOT_IDS.some(sl => (ds.slots[sl]||[]).some(e => e && e.t === 'r' && e.n === num));
}
/* добавить блюдо в приём пищи: если оно там уже есть - растёт количество,
   дубликаты не создаются; возвращает существующую запись или null */
function addDishToSlot(day, slot, dish){
  const ds = dayState(day);
  if(!ds.slots[slot]) ds.slots[slot] = [];
  if(dish.t==='r'&&!dish.sauce)Object.assign(dish,servingField(REC_BY_NUM[dish.n]));
  const twin = ds.slots[slot].find(x => x.t === dish.t && (dish.t === 'c' ? x.name === dish.name : x.n === dish.n && x.sauce===dish.sauce));
  if(twin) return stackDishes(twin, dish);
  ds.slots[slot].push(JSON.parse(JSON.stringify(dish)));
  return null;
}
function dayState(d){
  if(!S.menu[d]) S.menu[d] = {type: d === 'sun' ? 'sun' : 'norm', slots: {b:[],l:[],d:[],x:[]}};
  if(!S.menu[d].slots) S.menu[d].slots = {b:[],l:[],d:[],x:[]};
  return S.menu[d];
}
function dayTotals(d){
  const ds = S.menu[d]; const t = {k:0,p:0,f:0,c:0};
  if(ds && ds.slots){
    for(const sl of SLOT_IDS) for(const dish of (ds.slots[sl]||[])){
      if(dish.t === 'c'){
        const q = dish.qty || 1;
        t.k += (dish.kcal||0) * q; t.p += (dish.b||0) * q; t.f += (dish.f||0) * q; t.c += (dish.c||0) * q;
        continue;
      }
      const r = forMeal(dish); if(!r) continue;
      const p = ownPortions(dish);
      t.k += r.kbju.k * p; t.p += r.kbju.p * p; t.f += r.kbju.f * p; t.c += r.kbju.c * p;
    }
  }
  return {k:Math.round(t.k), p:Math.round(t.p), f:Math.round(t.f), c:Math.round(t.c)};
}
function barCls(ratio){
  if(ratio <= 0) return 'var(--line2)';
  if(ratio >= 0.85 && ratio <= 1.15) return 'var(--ok)';
  if((ratio >= 0.6 && ratio < 0.85) || (ratio > 1.15 && ratio <= 1.35)) return 'var(--warn)';
  return 'var(--bad)';
}
function dishHTML(dish, i, d, sl){
  if(dish.t === 'c'){
    const kc = Math.round((dish.kcal||0) * (dish.qty||1));
    return '<div class="dish">' +
      '<div class="dish-top"><span class="num own">Своё</span><span class="nm" title="'+esc(dish.name)+'">'+esc(dish.name)+'</span>' +
      '<button class="x2btn" data-action="dish-x2" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'" title="Поставить то же блюдо на следующий день">х2</button>' +
      '<button class="del" data-action="dish-del" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('x',12)+'</button></div>' +
      '<div class="dish-bot"><span class="kc">'+fmtN(dish.kcal||0)+NBSP+'ккал/шт'+DOT+'своё блюдо</span>' +
      '<span class="stepper"><button data-action="dish-dec" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('minus',11)+'</button><span class="pv">'+(dish.qty||1)+'</span><button data-action="dish-inc" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('plus',11)+'</button></span>' +
      '<span class="kc"><b style="color:var(--ink2)">'+fmtN(kc)+'</b>'+NBSP+'ккал</span></div>' +
    '</div>';
  }
  const r = forMeal(dish);
  if(!r){
    return '<div class="dish"><div class="dish-top"><span class="num gone">'+esc(dish.n)+'</span><span class="nm">рецепт удалён</span>' +
      '<button class="del" data-action="dish-del" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('x',12)+'</button></div></div>';
  }
  const kc = Math.round(r.kbju.k * ownPortions(dish));
  return '<div class="dish">' +
    '<div class="dish-top"><button class="num" data-action="open" data-num="'+r.num+'" data-day="'+d+'" data-slot="'+sl+'" data-row="'+i+'" title="Открыть карточку рецепта">'+r.num+'</button>' + dishBuyBadge(r) + '<span class="nm" title="'+esc(r.title)+'">'+esc(r.title)+'</span>' +
    '<button class="x2btn" data-action="dish-x2" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'" title="Поставить то же блюдо на следующий день">х2</button>' +
    '<button class="x2btn" data-action="dish-swap" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'" title="Заменить другим блюдом из этой книги">'+I('dice',11)+'</button>' +
    '<button class="del" data-action="dish-del" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('x',12)+'</button></div>' +
    sauceLine(r,'menu','data-day="'+d+'" data-slot="'+sl+'" data-row="'+i+'"')+
    '<div class="dish-bot"><span class="kc">'+fmtN(r.kbju.k)+NBSP+'ккал/порция'+(r.kbju.note?DOT+esc(r.kbju.note):'')+'</span>' +
    '<span class="stepper"><button data-action="dish-dec" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('minus',11)+'</button><span class="pv">'+quantityNumber(dish.p||1)+'</span><button data-action="dish-inc" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('plus',11)+'</button></span>' +
    '<span class="kc"><b style="color:var(--ink2)">'+fmtN(kc)+'</b>'+NBSP+'ккал</span></div>' +
    '<div class="dish-bot"><span class="kc">Готовлю: '+quantityNumber(dish.p||1)+' · Мне: '+quantityNumber(ownPortions(dish))+'</span><button class="btn-linklike" data-action="dish-own" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">Изменить мою порцию</button></div>' +
  '</div>';
}
function dishBuyBadge(r){
  if(recipeExcluded(r).length)return '<span class="buybadge preference-conflict" title="'+esc(recipeExcluded(r).join(', '))+'">Исключено</span>';
  const av = availInfo(r);
  if(!av.missing) return '';
  const names = [...av.out.map(n=>n+' (нет)'),...av.low.map(n=>n+' (мало)'),...av.unset.map(n=>n+' (не отмечено)'),...av.unlinked.map(n=>n+' (не привязан)')].join(', ');
  return '<button class="buybadge" data-action="dish-buy" data-num="'+r.num+'" title="Нет, мало или неизвестно в запасах: ' + esc(names) + '. Нажми, чтобы открыть покупки из меню">проверь' + NBSP + av.missing + '</button>';
}
/* Две закупки на семь дней. Границы относятся к меню, а не к срокам хранения. */
function weekSettings(value){
  const first=DAY_IDS.includes(value?.first)?value.first:'mon';
  const second=DAY_IDS.includes(value?.second)&&value.second!==first?value.second:DAY_IDS[(DAY_IDS.indexOf(first)+3)%7];
  return {first,second,view:[1,2].includes(value?.view)?value.view:0};
}
function cycleDays(id){
  const i=DAY_IDS.indexOf(S.week.first),days=DAY_IDS.slice(i).concat(DAY_IDS.slice(0,i));
  const split=days.indexOf(S.week.second);
  return id===1?days.slice(0,split):id===2?days.slice(split):days;
}
function cycleLabel(id){
  if(!id)return 'Вся неделя';
  const names=cycleDays(id).map(d=>DAY_NAMES[DAY_IDS.indexOf(d)]);
  return names.length===1?names[0]:names[0]+' - '+names.at(-1);
}
function weekEntries(){
  const groups=[1,2].map(id=>({id,menu:[],extra:[],manual:[]}));
  const planned=new Set();
  for(const g of groups)for(const day of cycleDays(g.id))for(const slot of SLOT_IDS){
    for(const row of S.menu[day]?.slots?.[slot]||[]){
      if(row.t!=='r')continue;
      planned.add(mealKey(row));
      g.menu.push({num:row.n,p:row.p??1,day,slot,...servingField(forMeal(row))});
    }
  }
  for(const x of S.shopExtra)if(!planned.has(mealKey(x)))groups[x.cycle===2?1:0].extra.push(x);
  for(const x of S.shopCustom)groups[x.cycle===2?1:0].manual.push(x);
  return groups;
}
function cycleRecipes(group){
  const byNum=new Map();
  for(const x of group.menu.concat(group.extra)){
    const r=servingRecipe(x.num,x.sauce);if(!r?.ingredients)continue;
    const entry=byNum.get(mealKey(x))||{r,p:0,days:new Set()};
    entry.p=Number((entry.p+(x.p??r.portionsBase??1)).toPrecision(14));
    entry.days.add(x.day?DAY_NAMES[DAY_IDS.indexOf(x.day)]:'Из покупок');
    byNum.set(mealKey(x),entry);
  }
  return [...byNum.values()];
}
function weekOptions(){
  const select=(key,label)=>'<label>'+label+'<select class="sel" data-week="'+key+'">'+
    DAY_IDS.map((day,i)=>'<option value="'+day+'"'+(S.week[key]===day?' selected':'')+'>'+DAY_NAMES[i]+'</option>').join('')+'</select></label>';
  return '<details class="week-options"><summary>Изменить дни</summary><div>'+select('first','1-я группа с')+select('second','2-я группа с')+'</div>'+
    '<p class="set-hint">Выбери начало каждой группы. При совпадении дни меняются местами. Срок хранения смотри в карточке блюда.</p></details>';
}
function weekPanel(shop){
  const groups=weekEntries();
  const header='<div class="cook-section-head"><h2>'+(shop?'Закупка':'Дни готовки')+'</h2>'+weekOptions()+'</div>';
  if(shop)return '<section class="cook-box week-box">'+header+'<div class="week-switch">'+[0,1,2].map(id=>
    '<button class="btn '+(id===S.week.view?'btn-primary':'btn-ghost')+'" data-action="week-shop" data-cycle="'+id+'" aria-pressed="'+(id===S.week.view)+'">'+cycleLabel(id)+'</button>').join('')+
    '</div><div class="week-buy-summary"><p class="set-hint">Свои позиции и рецепты вне меню идут в закупку «'+cycleLabel(S.week.view||1)+'».</p>'+
    (S.week.view?'<button class="btn btn-soft" data-action="week-pick" data-cycle="'+S.week.view+'">Выбрать блюда</button>':'')+'</div></section>';
  return '<section class="cook-box week-box">'+header+'<div class="week-grid">'+groups.map(g=>{
    const rows=cycleRecipes(g);
    return '<div class="week-group"><div><strong>'+cycleLabel(g.id)+'</strong><span>Блюд: '+rows.length+'</span></div>'+
      '<div><button class="btn btn-soft" data-action="week-pick" data-cycle="'+g.id+'">Выбрать блюда</button>'+
      '<button class="btn btn-ghost" data-action="week-shop" data-cycle="'+g.id+'">Покупки</button></div></div>';
  }).join('')+'</div><p class="set-hint">Объедини одинаковые блюда за несколько дней в одну готовку. Раскладка по дням не задаёт срок хранения.</p></section>';
}
function changeWeek(t){
  const key=t.dataset.week,other=key==='first'?'second':'first',v=t.value;
  if(!['first','second'].includes(key)||!DAY_IDS.includes(v))return;
  if(S.week[other]===v)S.week[other]=S.week[key];
  S.week[key]=v;
  saveCooking();renderAll();
  const opt=document.querySelector('.view.active .week-options');if(opt)opt.open=true;
}
function openCyclePicker(id){
  hideToast();
  const rows=cycleRecipes(weekEntries()[id-1]);
  const list=rows.map(({r,p,days},i)=>{
    const current=S.cooking.dishes.find(d=>sameServing(d.recipe,r));
    const reason=current?'Уже в готовке · '+quantityNumber(current.p)+' порц.':recipeExcluded(r).length?'Есть исключённые продукты':!Number.isFinite(portionNumber(p))?'Раздели на меньшие партии':'';
    return '<label class="week-choice"><input type="checkbox" data-choice="'+i+'"'+(reason?' disabled':'')+'><span><b>'+esc(variantTitle(r))+'</b>'+
      '<small>'+esc([...days].join(', '))+' · '+quantityNumber(p)+' порц.'+(reason?' · '+esc(reason):batchRating(r)==='low'?' · лучше готовить перед едой':'')+'</small></span></label>';
  }).join('');
  openModal('<div class="panel small" data-cycle-picker="'+id+'"><div class="panel-head"><div class="htxt"><div class="panel-title">Готовка · '+cycleLabel(id)+'</div><div class="panel-sub">Порции взяты из меню и дополнительных покупок. Текущие блюда и таймеры сохранятся.</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>'+
    '<div class="panel-body week-choices">'+(list||'<p>На эти дни пока нет рецептов. Добавь их в меню или в покупки из карточки.</p>')+'</div>'+
    '<div class="panel-foot"><button class="btn btn-ghost" data-action="week-recipes">К рецептам</button>'+(rows.length?'<button class="btn btn-primary" data-action="week-start">Добавить в готовку</button>':'')+'</div></div>',{center:true});
}
function startCycle(el){
  const panel=el.closest('[data-cycle-picker]'),id=Number(panel.dataset.cyclePicker);
  const all=cycleRecipes(weekEntries()[id-1]);
  const rows=Array.from(panel.querySelectorAll('input:checked:not(:disabled)'),t=>all[Number(t.dataset.choice)]);
  const c=S.cooking;
  if(!rows.length){toast('Выбери хотя бы одно блюдо');return;}
  if(rows.length+c.dishes.length>30){toast('Не больше 30 блюд в одной готовке');return;}
  if(rows.some(x=>!x||!Number.isFinite(portionNumber(x.p))||recipeExcluded(x.r).length||c.dishes.some(d=>sameServing(d.recipe,x.r)))){
    toast('Проверь выбранные блюда и порции');return;
  }
  const active=c.active;
  for(const {r,p} of rows)addCookingDish(c,r,p,cookingId());
  c.active=active||c.dishes[0].id;
  c.planOpen=false;
  unlockCookAudio();saveCooking();closeAllModals();go('cook');
}
function weekAction(a,el){
  const id=Number(el.dataset.cycle);
  if(a==='week-save-shop'&&[1,2].includes(id))return buyCooking(id);
  if(a==='week-start')return startCycle(el);
  if(a==='week-recipes'){closeAllModals();go('recipes');return;}
  if(a==='week-pick'&&[1,2].includes(id))return openCyclePicker(id);
  if(a==='week-shop'&&[0,1,2].includes(id)){closeAllModals();S.week.view=id;saveCooking();go('shop');}
}
// Покупки из уже набранной готовки без повторного ввода меню.
function cookingShoppingRows(){
  const planned=new Set(weekEntries().flatMap(g=>g.menu.map(mealKey)));
  return S.cooking.dishes.map(d=>{
    const num=d.recipe.num,r=servingRecipe(num,d.recipe.sauceKey),extra=r&&S.shopExtra.find(e=>sameExtra(e,r));
    let note='';
    if(!r?.ingredients)note='Карточки уже нет в сборнике';
    else if(planned.has(servingCode(r)))note='Уже учтено по порциям из меню';
    else if(extra)note='В покупках · '+cycleLabel(extra.cycle===2?2:1)+' · '+quantityNumber(extra.p??r.portionsBase)+' порц.';
    else if(recipeExcluded(r).length)note='Есть исключённые продукты';
    else if(r.portionsBase!==d.recipe.portionsBase||ingredientQuantityKey(cookingSnapshot(r))!==ingredientQuantityKey(d.recipe))note='Состав в карточке изменился';
    return {num,...servingField(r),title:variantTitle(d.recipe),p:d.p,note};
  });
}
function openCookingShop(){
  hideToast();
  const rows=cookingShoppingRows(),count=rows.filter(x=>!x.note).length;
  openModal('<div class="panel small"><div class="panel-head"><div class="htxt"><div class="panel-title">Покупки из готовки</div>'+
    '<div class="panel-sub">Блюд к добавлению: '+count+'. Существующие позиции и порции из меню сохранятся.</div></div>'+
    '<button class="close-x" data-action="close">'+I('x',17)+'</button></div><div class="panel-body week-choices">'+
    rows.map(x=>'<div class="week-buy-note"><b>'+esc(x.title)+'</b><small>'+esc(x.note||'Добавить · '+quantityNumber(x.p)+' порц.')+'</small></div>').join('')+
    '</div><div class="panel-foot">'+(count?[1,2].map(id=>'<button class="btn btn-soft" data-action="week-save-shop" data-cycle="'+id+'">Добавить · '+cycleLabel(id)+'</button>').join(''):
    '<button class="btn btn-soft" data-action="week-shop" data-cycle="0">Открыть покупки</button>')+'</div></div>',{center:true});
}
function buyCooking(id){
  const fresh=cookingShoppingRows().filter(x=>!x.note);
  for(const x of fresh)S.shopExtra.push({num:x.num,p:x.p,cycle:id,...servingField(servingRecipe(x.num,x.sauce))});
  S.week.view=id;saveCooking();closeAllModals();go('shop');
}

function renderMenu(){
  const panel=$('#weekMenu');if(panel)panel.innerHTML=weekPanel(false);
  const TT = targets();
  const TODAY = todayDayId();
  $('#menuSub').textContent = 'Сегодня '+new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})+' · цели в настройках';
  let weekK = 0;
  const html = DAY_IDS.map((d, di) => {
    const ds = dayState(d);
    const t = dayTotals(d);
    weekK += t.k;
    const tg = TT[ds.type] || TT.norm;
    const open = S.openDays[d] ?? (d===TODAY);
    const bars = [['К', t.k, tg.k, 'ккал'], ['Б', t.p, tg.p, 'г'], ['Ж', t.f, tg.f, 'г'], ['У', t.c, tg.c, 'г']].map(b => {
      const ratio = b[1] / b[2];
      const w = Math.min(100, ratio * 100);
      return '<div class="bar-row"><span class="bar-l">'+b[0]+'</span><span class="bar-t"><span class="bar-f" style="width:'+w+'%;background:'+barCls(ratio)+'"></span></span><span class="bar-v">'+fmtN(b[1])+' / '+fmtN(b[2])+'</span></div>';
    }).join('');
    const slots = SLOT_IDS.map((sl, si) => {
      const dishes = (ds.slots[sl]||[]).map((dish, i) => dishHTML(dish, i, d, sl)).join('');
      return '<div class="slot"><div class="slot-h"><span class="slot-name">'+SLOT_NAMES[si]+'</span><button class="slot-add" data-action="slot-add" data-day="'+d+'" data-slot="'+sl+'" aria-label="Добавить блюдо">'+I('plus',13)+'</button></div>' + dishes + '</div>';
    }).join('');
    return '<div class="day-card'+(open?' open':'')+'" data-day="'+d+'">' +
      '<button class="day-head" data-action="day-toggle" data-day="'+d+'" aria-expanded="'+open+'">' +
        '<span class="day-name">'+DAY_NAMES[di]+'</span>' + (d === TODAY ? '<span class="today-badge">сегодня</span>' : '') +
        '<span class="day-sum"><span class="k">'+fmtN(t.k)+'<small> / '+fmtN(tg.k)+' ккал</small></span><span class="m">Б '+fmtN(t.p)+DOT+'Ж '+fmtN(t.f)+DOT+'У '+fmtN(t.c)+'</span></span>' +
        '<span class="chev">'+I('chev',16)+'</span>' +
      '</button>' +
      '<div class="day-body">' +
        '<span class="day-type" data-day="'+d+'">' +
          '<button class="'+(ds.type==='norm'?'on':'')+'" data-action="day-type" data-day="'+d+'" data-t="norm">'+fmtN(TT.norm.k)+'</button>' +
          '<button class="'+(ds.type==='sun'?'on':'')+'" data-action="day-type" data-day="'+d+'" data-t="sun">вс'+NBSP+fmtN(TT.sun.k)+'</button>' +
        '</span>' +
        '<div class="bars">'+bars+'</div><div class="slots">'+slots+'</div></div>' +
    '</div>';
  }).join('');
  $('#menuList').innerHTML = html;
  $('#menuWeekSum').textContent = weekK ? ('Итого за неделю: ' + fmtN(weekK) + ' ккал') : '';
  $('#statBtn').innerHTML = I('chart',15) + 'Статистика';
  $('#copyMenuBtn').innerHTML = I('copy',15) + 'Скопировать меню';
  $('#collectMenuBtn').innerHTML = I('calendar',15) + 'Собрать меню';
  $('#printMenuBtn').innerHTML = I('print',15) + 'Печать';
  $('#clearMenuBtn').innerHTML = I('trash',15) + 'Очистить всё';
}

/* ---------- АВТОСБОРКА МЕНЮ ---------- */
function openCollectModal(){
  const empties = DAY_IDS.reduce((s,d) => s + SLOT_IDS.reduce((q,sl) => q + ((dayState(d).slots[sl]||[]).length ? 0 : 1), 0), 0);
  openModal('<div class="panel small">' +
    '<div class="panel-head"><div class="htxt"><div class="panel-title">Собрать меню на неделю</div><div class="panel-sub">Автоплан по книгам - сейчас пустых приёмов пищи: ' + empties + '</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>' +
    '<div class="panel-body" style="padding:14px 20px">' +
      '<label class="ed-l">Тип завтраков</label><select class="inp" id="breakfastMode">'+[['mixed','Смешанный вариант'],['classic','Обычные быстрые завтраки'],['smooth','Смузи и ночная овсянка']].map(([v,t])=>'<option value="'+v+'"'+(S.settings.breakfastMode===v?' selected':'')+'>'+t+'</option>').join('')+'</select>'+
      '<div class="sect-h" style="margin-top:12px">Завтракаем вдвоём</div><div style="display:flex;flex-wrap:wrap;gap:8px">'+DAY_IDS.map((d,i)=>'<label><input type="checkbox" class="sharedDay" value="'+d+'"'+(S.settings.sharedDays.includes(d)?' checked':'')+'> '+DAY_NAMES[i]+'</label>').join('')+'</div>'+
      '<div class="set-hint" style="margin:8px 0">Для выбранных дней покупки на 2 порции, личное КБЖУ на 1. Обеды: пакетная готовка, ужины: основные блюда, в субботу мясо с гарниром, перекусы: творог и десерты.</div>'+
      '<div class="set-hint" style="margin:0">«Заполнить пустое» не трогает собранные приёмы пищи. «Пересобрать всё» строит неделю заново - типы дней сохраняются.</div>' +
    '</div>' +
    '<div class="panel-foot"><button class="btn btn-ghost" data-action="collect-fill">Заполнить пустое</button><button class="btn btn-primary" data-action="collect-rebuild" style="margin-left:auto">Пересобрать всё</button></div></div>', {center:true});
}
function menuPools(){
  const ids=(book,test=()=>true)=>allowedRecipes().filter(r=>r.book===book && test(r)).map(r=>r.num);
  const classic=ids('zav',r=>r.tags.includes('быстрый завтрак'));
  const smooth=ids('zav',r=>r.tags.includes('напиток') || r.num==='З-05');
  const mode=S.settings.breakfastMode || 'mixed';
  const fallback=ids('zav');
  const week=mode==='classic'?classic:mode==='smooth'?smooth:[...classic,...smooth];
  const weekend=mode==='smooth'?smooth:mode==='classic'?classic:ids('zav',r=>!smooth.includes(r.num));
  return {bWeek:week.length?week:fallback,bWknd:weekend.length?weekend:fallback,
    l:ids('paket'),d:ids('osn'),meat:ids('myaso'),garn:ids('garn',r=>!r.tags.includes('для гостей')),
    x:[...ids('zav',r=>r.num==='З-08'),...ids('des')]};
}
function shuffled(arr){
  const a = arr.slice();
  for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function pickFresh(pool, used){
  const fresh = shuffled(pool).filter(n => !used.has(n));
  return fresh.length ? fresh[0] : shuffled(pool)[0];
}
function saveCollectOptions(){
  const sel=$('#breakfastMode');
  if(sel){S.settings.breakfastMode=sel.value;S.settings.sharedDays=$$('.sharedDay:checked').map(x=>x.value).filter(d=>DAY_IDS.includes(d));}
}
function autoMenu(mode){
  const P = menuPools();
  const used = {};
  SLOT_IDS.forEach(sl => { used[sl] = new Set(); });
  if(mode === 'fill'){
    DAY_IDS.forEach(d => SLOT_IDS.forEach(sl => (dayState(d).slots[sl]||[]).forEach(dh => { if(dh.n) used[sl].add(dh.n); })));
  }
  const lp = shuffled(P.l), dp = shuffled(P.d), eb = shuffled(P.bWknd), xp = shuffled(P.x), mp = shuffled(P.meat), gp = shuffled(P.garn);
  DAY_IDS.forEach((d, di) => {
    const ds = dayState(d);
    const place = (sl, pool, n) => {
      if(!REC_BY_NUM[n]) return;
      if(mode !== 'all' && (ds.slots[sl]||[]).length) return;
      if(mode === 'fill' && used[sl].has(n)) n = pickFresh(pool, used[sl]);
      if(!REC_BY_NUM[n]) return;
      used[sl].add(n);
      const shared=sl==='b' && S.settings.sharedDays.includes(d);
      ds.slots[sl] = [{t:'r', n:n, p:shared?2:1, own:1,...servingField(REC_BY_NUM[n])}];
    };
    const bp=di<5?P.bWeek:P.bWknd;
    place('b', bp, pickFresh(bp, used.b));
    place('l', P.l, lp[Math.floor(di / 2) % lp.length]);
    if(d === 'sat' && P.meat.length && P.garn.length && (mode === 'all' || !(ds.slots.d || []).length)){
      const m = pickFresh(P.meat, used.d); used.d.add(m);
      const g = pickFresh(P.garn, used.d); used.d.add(g);
      ds.slots.d = [{t:'r', n:m, p:1}, {t:'r', n:g, p:1}];
    } else {
      place('d', P.d, dp[di % dp.length]);
    }
    place('x', P.x, xp[di % xp.length]);
  });
  save(); renderMenu(); renderNav();
  toast(mode === 'all' ? 'Меню пересобрано: подравняй дни порциями «-» и «+»' : 'Пустые приёмы пищи заполнены');
}

/* ---------- ПОКУПКИ ---------- */
function parseAmount(a){
  const m = String(a).trim().match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if(!m) return {q:null, unit:''};
  let unit = (m[2] || 'шт').trim().toLowerCase();
  // Скобки с пояснением не меняют единицу измерения.
  unit = unit.replace(/^(г|мл|шт)\.?\s*\([^()]*\)$/u, '$1');
  if(unit==='кг'||unit==='л')return {q:parseFloat(m[1].replace(',','.'))*1000,unit:unit==='кг'?'г':'мл'};
  if(/^г(?:\.|$| (?:для формы|на подачу|сухого веса|в кускус)$)/u.test(unit))unit='г';
  if(unit === 'мл') unit = 'мл';
  if(unit === 'шт.' || unit === 'шт') unit = 'шт';
  if(!unit) unit = 'шт';
  return {q: parseFloat(m[1].replace(',','.')), unit};
}
function aggregateRecipes(entries, isExtra){
  const items = new Map();
  for(const e of entries){
    const r = servingRecipe(e.num,e.sauce); if(!r) continue;
    const scale = (e.p == null) ? 1 : (e.p || 1) / (r.portionsBase || 1);
    for(const ing of r.ingredients.flatMap(expandIngredient)){
      if(DATA.noBuy.includes(ing.n)) continue;
      const canon = ingredientStockName(ing.n) || ing.n;
      const cat = DATA.ingCat[ing.n] || 'Прочее';
      const am = parseAmount(ing.a);
      const key = canon + '|' + am.unit;
      let it = items.get(key);
      if(!it){ it = {name:canon, cat, unit:am.unit, qty:0, loose:false, srcs:new Set(), extra:false, manual:false, fromNums:new Set(), amountBase:ing.a, amountBaseQty:am.q, amountBaseSame:!/^\d+(?:[.,]\d+)?\s*(кг|л)(?:$|\s)/u.test(ing.a)}; items.set(key, it); }
      if(it.amountBase!==ing.a)it.amountBaseSame=false;
      it.srcs.add(r.num);
      it.fromNums.add(e.num);
      if(am.q == null) it.loose = true;
      else it.qty += am.q * scale;
    }
  }
  void isExtra;
  return items;
}
/* Сначала суммируем расход в одинаковых единицах, затем округляем упаковки. */
function shopPackage(it){
  if(it.manual||!Number.isFinite(it.qty)||it.qty<=0||it.cat==='Домашние заготовки')return null;
  const n=it.name,v=activeProduct57(n),unit=it.unit;
  const override=S.settings.packGrams?.[n];
  let size=0;
  if(unit==='г')size=override||packageSize(n);
  if(v&&!v.costBlocked&&!v.packGramsApprox){
    if(unit==='мл')size=v.packMl;
    if(unit==='шт'&&(v.unit==='шт'||v.packCount>1))size=v.packCount;
  }
  if(!Number.isFinite(size)||size<=0)return null;
  const count=Math.max(1,Math.ceil(it.qty/size-1e-10));
  return {count,size,unit,left:Math.max(0,count*size-it.qty)};
}
function packLine(it){
  if(it.name==='Тортильи пшеничные'&&it.unit==='г'&&[...it.srcs].some(n=>
    REC_BY_NUM[n]?.ingredients?.some(i=>ingredientStockName(i.n)===it.name&&/^(65|130|250) г/.test(i.a)))){
    return 'Нужны крупные лепёшки. Проверь диаметр и вес.';
  }
  const p=shopPackage(it);
  if(!p)return '';
  return p.count+' уп. по '+quantityNumber(p.size)+' '+p.unit+
    (p.left>0.005?' · останется '+quantityNumber(p.left)+' '+p.unit:'');
}
function shopPartKey(id,key){return 'week'+id+':'+key;}
function partChecked(it){
  const flag=S.shopDone[shopPartKey(it.cycle,it.key)]??S.shopDone[it.key];
  return flag===true||flag===partStamp(it);
}
function partStamp(it){
  return JSON.stringify([it.qty==null?null:Number(it.qty.toPrecision(12)),[...it.srcs].sort()]);
}
function partHidden(it){
  const flag=S.shopHide[shopPartKey(it.cycle,it.key)]??S.shopHide[it.key];
  return flag===true||flag===partStamp(it);
}
function markPart(map,it,value){
  // При первой правке недельной отметки 5.8 оставляем её и у другого периода.
  if(Object.hasOwn(map,it.key)){
    for(const id of [1,2])map[shopPartKey(id,it.key)]??=map[it.key];
    delete map[it.key];
  }
  const key=shopPartKey(it.cycle,it.key);
  if(value)map[key]=value;else delete map[key];
}
function markShopRow(row,checked){
  for(const part of row.parts)markPart(S.shopDone,part,checked?partStamp(part):false);
}
function cycleShop(group){
  const all=aggregateRecipes([...group.menu,...group.extra]);
  const extra=new Set(group.extra.map(x=>x.num));
  const result=[];
  for(const [key,it] of all){
    if(!it.unit&&it.loose){
      const other=[...all.values()].find(x=>x.name===it.name&&x.qty>0);
      if(other){
        other.loose=true;
        it.srcs.forEach(num=>other.srcs.add(num));
        continue;
      }
    }
    result.push({...it,cycle:group.id,key});
  }
  for(const it of result)it.extra=[...it.srcs].some(n=>extra.has(n));
  for(const c of group.manual)result.push({cycle:group.id,name:c.name,cat:'Мои позиции',unit:'',qty:null,loose:true,srcs:new Set(),manual:true,key:'c:'+c.id});
  return result;
}
// Один и тот же товар может быть указан в граммах и миллилитрах.
// Суммируем доли упаковки только при двух известных размерах одного SKU.
function joinPackUnits(rows){
  const grams=new Map(rows.filter(r=>r.unit==='г').map(r=>[r.name,r]));
  const merged=new Set();
  for(const liquid of rows){
    if(liquid.unit!=='мл')continue;
    const g=grams.get(liquid.name),v=activeProduct57(liquid.name);
    if(!g||g.done!==liquid.done||S.settings.packGrams?.[g.name]||!v?.packGrams||!v.packMl||
      v.costBlocked||v.packGramsApprox||!shopPackage(g)||!shopPackage(liquid))continue;
    liquid.combined=quantityNumber(g.qty)+' г + '+quantityNumber(liquid.qty)+' мл';
    liquid.qty+=g.qty*v.packMl/v.packGrams;
    liquid.parts.push(...g.parts);
    liquid.srcs=new Set([...g.srcs,...liquid.srcs]);
    liquid.extra||=g.extra;
    liquid.partial||=g.partial;
    merged.add(g);
  }
  return rows.filter(r=>!merged.has(r));
}
function computeShopRaw(view=S.week.view,visibleOnly=false){
  const grouped=new Map();
  for(const group of weekEntries()){
    if(view&&group.id!==view)continue;
    for(const it of cycleShop(group)){
      if(visibleOnly&&partHidden(it))continue;
      if(!grouped.has(it.key))grouped.set(it.key,[]);
      grouped.get(it.key).push(it);
    }
  }
  const rows=[...grouped.values()].map(parts=>{
    const pending=parts.filter(p=>!partChecked(p)),done=!pending.length;
    const show=done?parts:pending,first=show[0];
    const qty=first.manual?null:show.reduce((v,p)=>v+p.qty,0);
    return {...first,parts,qty,done,partial:!done&&pending.length<parts.length,
      extra:show.some(p=>p.extra),loose:show.some(p=>p.loose),
      amountBaseSame:show.every(p=>p.amountBaseSame&&p.amountBase===first.amountBase),
      srcs:new Set(show.flatMap(p=>[...p.srcs]))};
  });
  return joinPackUnits(rows);
}
function computeShop(view=S.week.view){
  return computeShopRaw(view,true).filter(it=>!S.skipStock||it.manual||S.stock[it.name]!=='ok');
}
function hiddenParts(){
  return weekEntries().filter(g=>!S.week.view||S.week.view===g.id).flatMap(cycleShop).filter(partHidden);
}

function fmtQty(it){
  if(it.combined)return it.combined;
  if(it.qty==null||it.qty===0)return it.loose?'по вкусу':'';
  if(it.amountBaseSame&&it.amountBase&&it.amountBaseQty>0){
    const scale=it.qty/it.amountBaseQty;
    if(/^\d+(?:[.,]\d+)?\s/.test(String(it.amountBase)))return scaledAmt(it.amountBase,scale);
  }
  // With different base amounts on a merged key, do not claim a stale
  // parenthetical equivalent. Keep its non-numeric primary unit.
  const unit=String(it.unit||'').replace(/\([^)]*\d[^)]*\)/g,'').trim();
  return quantityNumber(it.qty)+(unit?NBSP+unit:'');
}
function renderShop(){
  const panel=$('#weekShop');if(panel)panel.innerHTML=weekPanel(true);
  const visible=computeShopRaw(S.week.view,true);
  const stockHidden = visible.filter(it => !it.manual && S.stock[it.name] === 'ok').length;
  const items = computeShop();
  const hasMenu = items.some(i => !i.manual) || stockHidden > 0;
  $('#shopSub').textContent=cycleLabel(S.week.view)+' · '+(hasMenu?'Потребность по рецептам. Упаковки округляются после сложения.':'Добавь рецепты из меню, из карточек или введи свою позицию.');
  const done=items.filter(i=>i.done).length;
  $('#shopProgress').textContent = items.length ? ('Куплено ' + done + ' из ' + items.length) : '';
  $('#addManualBtn').innerHTML = I('plus',15) + 'Добавить';
  $('#copyShopBtn').innerHTML = I('copy',15) + 'Копировать';
  $('#printShopBtn').innerHTML = I('print',15) + 'Печать';
  $('#clearDoneBtn').innerHTML = I('check',15) + 'Скрыть купленное';
  $('#stockFilterBtn').innerHTML = I('box',15) + (S.skipStock ? 'Запасы учтены' : 'Без учёта запасов');
  $('#stockFilterBtn').className = 'btn ' + (S.skipStock ? 'btn-soft' : 'btn-ghost');
  if(!items.length){
    $('#shopList').innerHTML = '<div class="empty"><div class="big">🛒</div><div class="t serif">Список пуст</div><p>Спланируй меню на неделю или добавь блюда в покупки прямо из карточек - ингредиенты соберутся и сложатся автоматически.</p></div>';
    renderShopNote(stockHidden);
    return;
  }
  const groups = new Map();
  for(const it of items){
    if(!groups.has(it.cat)) groups.set(it.cat, []);
    groups.get(it.cat).push(it);
  }
  let h = '';
  [...new Set([...DATA.shopCats,'Мои позиции',...groups.keys()])].forEach(cat => {
    const g = groups.get(cat); if(!g || !g.length) return;
    h += '<div class="shop-group"><div class="shop-ghead">'+esc(cat)+'<span class="gcount">'+g.length+'</span></div>';
    h += g.map(it => {
      const isDone=it.done,pack=packLine(it);
      const src = Array.from(it.srcs).slice(0,6).join(', ');
      return '<label class="sitem'+(isDone?' done':'')+'" style="cursor:default">' +
        '<input type="checkbox" data-action="shop-check" data-key="'+esc(it.key)+'"'+(isDone?' checked':'')+'>' +
        '<span class="nm"><span class="t1">'+esc(it.manual?it.name:productLabel57(it.name))+(productExcluded(it.name)?' <small class="preference-conflict">исключено</small>':'')+'</span>' + (src ? '<span class="t2">'+esc(src)+(it.extra?DOT+'добавлено из карточки':'')+'</span>' : '') +
        (it.partial?'<span class="pack-line">Осталось купить</span>':'')+
        (pack?'<span class="pack-line">'+esc(pack)+'</span>':'')+'</span>' +
        '<span class="qty">'+esc(fmtQty(it))+'</span>' +
        '<button class="del" data-action="shop-del" data-key="'+esc(it.key)+'" title="Убрать из списка">'+I('trash',13)+'</button>' +
      '</label>';
    }).join('');
    h += '</div>';
  });
  $('#shopList').innerHTML = h;
  renderShopNote(stockHidden);
}
function renderShopNote(stockHidden){
  let note = 'Похожие продукты из разных карточек сложились в одну строку. Ингредиенты «по вкусу» (специи, соль) не имеют веса - докупай по ситуации.';
  const extra = [];
  if(S.skipStock && stockHidden) extra.push('Пропущено позиций, которые уже есть в запасах: ' + stockHidden);
  note+=' Отметка за неделю действует на обе закупки. При частичной покупке показывается остаток потребности. Запасы со статусом «Есть» скрываются целиком, вес автоматически не вычитается.';
  const hiddenCnt=hiddenParts().length;
  if(hiddenCnt) extra.push('Убрано вручную строк: ' + hiddenCnt + ' - <button class="btn-linklike" data-action="shop-unhide" style="padding:2px 6px">вернуть</button>');
  $('#shopNote').innerHTML = (extra.length?extra.join('<br>'):'')+'<details><summary>Как считается список</summary>'+note+'</details>';
}

/* добавление карточки рецепта в покупки.
   confirmAllHave() проверяет запасы: если у рецепта все привязанные продукты
   в статусе «есть» - сначала показываем вопрос, и только после подтверждения
   добавляем. Возвращает true, если был показан вопрос (или рецепт неизвестен). */
function finishAddToShop(num, mp){
  if(recipeExcluded(modalDish(num)).length){toast('Рецепт содержит исключённые продукты');return;}
  const base = (modalDish(num) && modalDish(num).portionsBase) || 1;
  if(DAY_IDS.some(d => SLOT_IDS.some(sl => (S.menu[d]?.slots?.[sl]||[]).some(e=>e.t==='r' && e.n===num&&sameServing(forMeal(e),modalDish(num)))))){
    toast('Уже учтено в покупках по порциям из меню');
    return;
  }
  S.shopExtra.push({num,...servingField(modalDish(num)),cycle:S.week.view||1,...(mp&&mp!==base?{p:mp}:{})});
  save();
  refreshModalFav(num);
  renderNav();
  if(currentView() === 'shop') renderShop();
  toast(num+' · '+cycleLabel(S.week.view||1)+' · в покупках на '+quantityNumber(mp||base)+NBSP+pluralPort(mp||base));
}
function confirmAllHave(num, mp){
  const r = modalDish(num);
  if(!r) return false;
  const av = availInfo(r);
  if(!(av.mapped > 0 && av.missing === 0)) return false;
  const names = [];
  for(const ing of r.ingredients.flatMap(expandIngredient)){
    const prod=ingredientStockName(ing.n);
    if(prod && !DATA.noBuy.includes(ing.n)) names.push(prod);
  }
  const uniq = Array.from(new Set(names));
  const listTxt = uniq.length <= 6 ? uniq.join(', ') : uniq.slice(0,6).join(', ') + ' и ещё ' + (uniq.length - 6);
  openModal('<div class="panel small" style="max-width:470px">' +
    '<div class="panel-head"><div class="htxt"><div class="panel-title">Все продукты уже дома</div><div class="panel-sub"><b>'+esc(num)+'</b>'+DOT+esc(r.title)+'</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>' +
    '<div class="panel-body" style="padding:14px 20px">' +
      '<div class="set-hint" style="margin:0">По разделу «Запасы» у тебя уже есть все продукты для этого рецепта (' + esc(listTxt) + '). Добавить весь список продуктов в список покупок ещё раз?</div>' +
      (S.skipStock ? '<div class="kbju-note" style="margin-top:9px">Сейчас в покупках включён режим «Запасы учтены»: строки с тем, что есть дома, из списка скрываются. Чтобы увидеть добавленное, нажми там кнопку «Без учёта запасов».</div>' : '') +
    '</div>' +
    '<div class="panel-foot"><button class="btn btn-ghost" data-action="close">Не добавлять</button><button class="btn btn-primary" data-action="shop-confirm-add" data-num="'+esc(num)+'" data-p="'+(mp||'')+'" style="margin-left:auto">Добавить всё равно</button></div></div>', {center:true});
  return true;
}

/* ---------- ЗАПАСЫ ---------- */
/* фильтр списка: 'all' - все, 'ok' - только есть, 'low' - мало, 'out' - нет,
   'unset' - не отмечено; выбор сохраняется в localStorage (S.stockFilter) */
function stkChip(v, label, n, color){
  return '<button class="stk-chip'+(S.stockFilter === v ? ' on' : '')+'" data-action="stock-filter" data-v="'+v+'" title="Показать только: '+label.toLowerCase()+'">'+
    (color ? '<span class="dot" style="background:'+color+'"></span>' : '') + label + '<span class="n">'+n+'</span></button>';
}
function renderStock(){
  const q = ($('#stockSearch').value || '').toLowerCase();
  $('#addStockBtn').innerHTML = I('plus',15) + 'Добавить';
  const allProds = stockCatalog();
  if(['all','ok','low','out','unset'].indexOf(S.stockFilter) < 0) S.stockFilter = 'all';
  const cnt = {ok:0, low:0, out:0, unset:0};
  allProds.forEach(p => { const st = S.stock[p.name]; if(st && cnt[st] !== undefined) cnt[st]++; else if(!st) cnt.unset++; });
  const flt = S.stockFilter;
  const matchSt = st => flt === 'all' ? true : (flt === 'unset' ? !st : st === flt);
  const offset=$('#stockStats').scrollLeft;
  $('#stockStats').innerHTML =
    stkChip('all', 'Все', allProds.length, null) +
    stkChip('ok', 'Есть', cnt.ok, 'var(--ok)') +
    stkChip('low', 'Мало', cnt.low, 'var(--warn)') +
    stkChip('out', 'Нет', cnt.out, 'var(--bad)') +
    stkChip('unset', 'Не отмечено', cnt.unset, 'var(--muted)');
  $('#stockStats').scrollLeft=offset;
  const cats = new Map();
  allProds.forEach(p => {
    if(!cats.has(p.cat)) cats.set(p.cat, []);
    cats.get(p.cat).push(p);
  });
  let h = '';
  let shown = 0;
  cats.forEach((prods, cat) => {
    const rows = prods.filter(p => matchSt(S.stock[p.name]) && (!q || (p.name+' '+productLabel57(p.name)+' '+(activeProduct57(p.name)?.name||'')+' '+p.cat).toLowerCase().includes(q)));
    if(!rows.length) return;
    shown += rows.length;
    h += '<div class="stock-group"><div class="stock-ghead">'+esc(cat)+'</div>';
    h += rows.map(p => {
      const st = S.stock[p.name] || '';
      const vp=activeProduct57(p.name),actual=vp?(vp.packMl?vp.packMl+' мл':vp.packGrams?(vp.packGramsApprox?'~':'')+vp.packGrams+' г':vp.priceUnit==='кг'?'весовой':'')+(vp.packCount>1?' · '+vp.packCount+' шт.':''):'';
      const sub = [actual||p.pack,p.freq].filter(Boolean).join(DOT);
      const isCustom = p.cat === 'Мои продукты';
      const price=displayPrice57(p.name);
      return '<div class="stk-row"><button class="nm" data-action="prices-open" data-name="'+esc(p.name)+'" aria-label="Изменить цену · '+esc(productLabel57(p.name))+' · '+esc(price)+'"><span class="t1">'+esc(productLabel57(p.name))+'</span>'+
        (sub?'<span class="t2">'+esc(sub)+'</span>':'')+(price==='Указать цену'?'':'<span class="price-edit">'+esc(price)+'</span>')+'</button>' +
        '<span class="seg">' +
        '<button class="s-ok'+(st==='ok'?' on':'')+'" data-action="stock-set" data-name="'+esc(p.name)+'" data-v="ok">Есть</button>' +
        '<button class="s-low'+(st==='low'?' on':'')+'" data-action="stock-set" data-name="'+esc(p.name)+'" data-v="low">Мало</button>' +
        '<button class="s-out'+(st==='out'?' on':'')+'" data-action="stock-set" data-name="'+esc(p.name)+'" data-v="out">Нет</button>' +
        '</span>' + (isCustom ? '<button class="del" data-action="stock-del-custom" data-name="'+esc(p.name)+'" title="Убрать продукт">'+I('trash',13)+'</button>' : '') + '</div>';
    }).join('');
    h += '</div>';
  });
  if(!shown) h = '<div class="empty"><div class="big">📦</div><div class="t serif">'+(q ? 'Продукт не найден' : 'В этом фильтре пусто')+'</div><p>'+(q ? 'Попробуй другое слово - или добавь свой продукт кнопкой «+» сверху.' : 'Нажми «Все», чтобы увидеть весь каталог запасов.')+'</p></div>';
  $('#stockList').innerHTML = '<div class="stock-tip">Нажми на название, чтобы изменить цену</div>'+h;
  $('#copyStockBtn').innerHTML = I('copy',15) + 'Скопировать отчёт';
  $('#dataBtn').innerHTML = I('settings',15) + 'Настройки';
}

/* ---------- ПАМЯТКИ ---------- */
const TIP_ICONS = {mushroom:'mushroom', banana:'banana', carrot:'carrot', flame:'flame', milk:'milk', chart:'chart'};
function openTips(){
  openModal('<div class="panel small" style="max-width:640px">' +
    '<div class="panel-head"><div class="htxt"><div class="panel-title">Памятки</div><div class="panel-sub">Практические заметки к продуктам и расчётам</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>' +
    '<div class="panel-body" style="padding:16px 20px">' +
    DATA.tips.map(t => '<div class="tip-card"><div class="tip-title"><span class="ic">'+I(TIP_ICONS[t.icon]||'info',16)+'</span>'+esc(t.title)+'</div>' + t.body.map(p => '<p>'+esc(p)+'</p>').join('') + '</div>').join('') +
    '</div></div>');
}

/* ---------- ВЫГРУЗКА СБОРНИКА В ФАЙЛ recipes.js ---------- */
const RECIPES_FILE_HEADER = [
"/* ============================================================================",
"   КУЛИНАРНАЯ КНИГА АРТЁМА - ФАЙЛ РЕЦЕПТОВ (recipes.js)",
"   ============================================================================",
"   Это единственный источник рецептов для приложения. Файл можно:",
"   1) править прямо на GitHub и коммитить - при следующем открытии приложения",
"      карточки обновятся на всех устройствах;",
"   2) отдавать целиком любой нейросети на аудит - это обычный текст, внутри",
"      один объект COOKBOOK с человекочитаемым JSON.",
"",
"   ВАЖНО: после любых правок подними поле \"version\" (например 4.3 -> 4.4).",
"   Приложение применяет обновления только когда версия файла отличается от",
"   той, что оно видело в прошлый раз. Не поменяешь версию - телефон решит,",
"   что ничего не изменилось, и оставит локальные карточки как были.",
"",
"   СТРУКТУРА ФАЙЛА",
"   generated - дата обновления файла (ГГГГ-ММ-ДД);",
"   version   - версия сборника;",
"   books     - книги-разделы: id (латиница, на неё ссылается recipe.book),",
"               code (буква в номерах карточек), title, sub (описание),",
"               color / bg (цвета оформления), count (сколько карточек);",
"   recipes   - массив рецептов. Поля карточки:",
"       num         - номер вида \"О-01\": буква книги, дефис, номер (уникален);",
"       book        - id книги из books;",
"       title       - название блюда;",
"       intro       - описание в 1-3 предложения (зачем блюдо в рационе);",
"       inventory   - нужная техника: плита / духовка / блендер / морозилка;",
"       portionsText / portionsBase - порции текстом и число (для пересчёта);",
"       timeTotal - суммарно без ночной паузы, timeActive - активные минуты, timeMorning - минуты утром, eveningSteps - число первых вечерних шагов;",
"       tags        - теги; набор тегов задаётся в config.js (filterTags);",
"       ingredients - список продуктов: n - название (лучше совпадает с",
"                     каталогом запасов в config.js - тогда работает учёт",
"                     \"что уже есть дома\"), a - количество текстом;",
"       steps       - шаги приготовления по порядку;",
"       notes       - заметки и советы (можно оставить пустым);",
"       kbju        - КБЖУ на порцию: k ккал, p белки, f жиры, c углеводы,",
"                     note - примечание (например \"без гарнира\");",
"       kbjuAlt     - необязательное альтернативное КБЖУ того же формата.",
"",
"   ПРАВИЛА ПРАВОК",
"   - num не должен дублироваться; новые блюда добавляй следующим номером;",
"   - удалить карточку = просто удалить её объект из массива recipes;",
"   - ingredient.n пиши так же, как продукт называется в config.js (stock),",
"     тогда приложение свяжет его с запасами и списком покупок.",
"",
"   ВЫГРУЗКА ИЗ ПРИЛОЖЕНИЯ",
"   В приложении есть кнопка \"Скачать recipes.js\" (в шапке и в Настройках):",
"   она выгружает текущий сборник со всеми твоими добавками и правками в",
"   точно таком же формате. Скачанный файл кладётся в репозиторий вместо",
"   этого файла. Не забудь поднять version - иначе другие устройства не",
"   увидят обновление.",
"   ============================================================================ */",
""
].join('\n');
/* человекочитаемый JSON: короткие объекты и массивы тегов - в строку,
   шаги и списки ингредиентов - по одному элементу на строку */
function fmtFileJson(v, ind){
  const pad = ' '.repeat(ind);
  if(v === null || typeof v !== 'object') return JSON.stringify(v);
  if(Array.isArray(v)){
    if(!v.length) return '[]';
    const scalar = v.every(x => x === null || typeof x !== 'object');
    if(scalar){
      const oneLine = '[' + v.map(x => JSON.stringify(x)).join(', ') + ']';
      if(oneLine.length <= 110 - ind) return oneLine;
      return '[\n' + v.map(x => pad + JSON.stringify(x)).join(',\n') + '\n' + ' '.repeat(ind - 1) + ']';
    }
    return '[\n' + v.map(x => pad + fmtFileJson(x, ind + 1)).join(',\n') + '\n' + ' '.repeat(ind - 1) + ']';
  }
  const keys = Object.keys(v);
  const allScalar = keys.length > 0 && keys.every(k => v[k] === null || typeof v[k] !== 'object');
  if(allScalar && keys.length <= 8){
    return '{ ' + keys.map(k => JSON.stringify(k) + ': ' + JSON.stringify(v[k])).join(', ') + ' }';
  }
  return '{\n' + keys.map(k => pad + JSON.stringify(k) + ': ' + fmtFileJson(v[k], ind + 1)).join(',\n') + '\n' + ' '.repeat(ind - 1) + '}';
}
/* текст файла из текущего состояния: книги + все карточки (правки и
   собственные блюда включены, служебный флаг custom снимается) */
function recipesFileText(){
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const data = {
    generated: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate()),
    version: 'exp-' + now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + pad(now.getHours()) + pad(now.getMinutes()),
    books: BOOKS.map(b => {
      const o = JSON.parse(JSON.stringify(b));
      o.count = RECIPES.filter(r => r.book === b.id).length;
      return o;
    }),
    recipes: sourceRecipes().map(r => { const o = JSON.parse(JSON.stringify(r)); delete o.custom; return o; })
  };
  return RECIPES_FILE_HEADER + 'const COOKBOOK = ' + fmtFileJson(data, 1) + ';\n';
}
function downloadRecipesFile(){
  const text = recipesFileText();
  try{
    const blob = new Blob([text], {type: 'text/javascript;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'recipes.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast('recipes.js скачан: положи его в репозиторий вместо старого файла');
  }catch(e){
    copyText(text, 'Скачивание не сработало - текст файла скопирован');
  }
}

/* ---------- НАСТРОЙКИ ---------- */
function tgInp(pfx, key, val){
  return '<input class="inp" id="'+pfx+'-'+key+'" inputmode="numeric" style="text-align:center" value="'+val+'">';
}
function openSettings(){
  const tg = targets();
  openModal('<div class="panel small set-panel">' +
    '<div class="panel-head"><div class="htxt"><div class="panel-title">Настройки</div><div class="panel-sub">Приложение '+esc(APP_VERSION)+' · сборник '+esc(DATA.version)+'</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>' +
    '<div class="panel-body" style="padding:16px 0 4px">' +
      '<div class="set-sect"><div class="sect-h">Как к тебе обращаться</div>' +
        '<input class="inp" id="setName" placeholder="Имя - можно оставить пустым" value="'+esc(S.settings.name||'')+'" autocomplete="off">' +
        '<div class="set-hint">Показывается в шапке и в заголовке вкладки. Пусто - будет просто «Мой рацион», без обращений.</div></div>' +
      '<div class="set-sect"><div class="sect-h">Оформление</div>' +
        '<div class="seg2">' +
          '<button class="'+(S.settings.theme!=='dark'?'on':'')+'" data-action="set-theme" data-v="light">'+I('sun',14)+' Тёплая</button>' +
          '<button class="'+(S.settings.theme==='dark'?'on':'')+'" data-action="set-theme" data-v="dark">'+I('moon',14)+' Тёмная</button>' +
        '</div></div>' +
      '<div class="set-sect"><div class="sect-h">Фото рецептов</div>' +
        '<label class="ed-l" for="photoMode">Показывать изображения</label><select class="inp" id="photoMode">'+[['both','В списке и карточке'],['detail','Только в карточке'],['off','Без фото']].map(([v,t])=>'<option value="'+v+'"'+(S.settings.photoMode===v?' selected':'')+'>'+t+'</option>').join('')+'</select>'+
        '<div class="set-hint">Фото - сгенерированные иллюстрации подачи, не точный результат приготовления. Загружаются по мере просмотра. Карточки без изображения работают как прежде.</div></div>' +
      '<div class="set-sect"><div class="sect-h">Пищевые предпочтения</div><label class="pref-row"><input id="excludeEnabled" type="checkbox"'+(S.settings.exclusionsEnabled!==false?' checked':'')+'> Применять исключения</label><p class="set-hint">Скрывает блюда и продукты из запасов, не удаляя данные. Не предназначено для контроля аллергенов. Уже составленные меню и готовка сохраняются с предупреждением.</p><details class="pref-details"><summary id="excludeSummary">Исключённые продукты</summary><input class="inp" id="excludedSearch" type="search" placeholder="Поиск продукта"><div id="excludedRows" class="pref-list"></div><button class="btn btn-ghost" data-action="exclude-clear">Снять все исключения</button></details></div>' +
      '<div class="set-sect"><div class="sect-h">Посуда и упаковки</div><p class="set-hint">Полная вместимость сковороды до краёв. Рабочая загрузка оценивается по этапам.</p><div class="pan-settings">'+[24,28].map(n=>'<label>Сковорода '+n+' см <input class="inp" id="pan'+n+'" type="number" min="0.5" max="12" step="0.1" value="'+(S.settings.panLiters[n]||DEFAULT_PANS[n])+'"> л</label>').join('')+'</div><details class="pref-details"><summary>Размеры упаковок</summary><label class="ed-l">Продукт</label><select class="inp" id="packProduct">'+preferenceNames().map(n=>'<option value="'+esc(n)+'"'+(n==='Фарш из птицы'?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select><label class="ed-l">Вес упаковки, г</label><input id="packGrams" class="inp" type="number" min="1" max="20000" step="1" value="'+(packageSize('Фарш из птицы')||'')+'"><div class="weight-presets"><button class="btn btn-primary" data-action="pack-save">Сохранить</button><button class="btn btn-ghost" data-action="pack-reset">По умолчанию</button></div><p class="set-hint">Сырое филе по умолчанию переменного веса. Изменения хранятся на устройстве.</p></details></div>' +
      '<div class="set-sect"><div class="sect-h">Себестоимость</div><button class="btn btn-soft" data-action="prices-open">Цены продуктов</button><p class="set-hint">Ориентировочные цены на использованное количество, без учёта скидок и целых упаковок.</p></div>' +
      '<div class="set-sect"><div class="sect-h">Цели на день: ккал / Б / Ж / У (г)</div>' +
        '<label class="ed-l">Обычный день</label><div class="k-row">' +
        tgInp('tgN','k',fmtN(tg.norm.k).replace(/\u2009/g,''))+tgInp('tgN','p',tg.norm.p)+tgInp('tgN','f',tg.norm.f)+tgInp('tgN','c',tg.norm.c)+'</div>' +
        '<label class="ed-l" style="margin-top:12px">Воскресенье</label><div class="k-row">' +
        tgInp('tgS','k',fmtN(tg.sun.k).replace(/\u2009/g,''))+tgInp('tgS','p',tg.sun.p)+tgInp('tgS','f',tg.sun.f)+tgInp('tgS','c',tg.sun.c)+'</div>' +
        '<button class="btn btn-primary" data-action="save-targets" style="margin-top:12px">Сохранить цели</button></div>' +
      '<div class="set-sect"><div class="sect-h">Данные: сборник, перенос и резервные копии</div>' +
        '<div style="display:flex; gap:8px; flex-wrap:wrap">' +
          '<button class="btn btn-soft" data-action="export-recipes">'+I('download',15)+'Скачать recipes.js</button>' +
          '<button class="btn btn-ghost" data-action="data-export">'+I('copy',15)+'Экспорт</button>' +
          '<button class="btn btn-primary" data-action="data-import">Применить вставленное</button>' +
        '</div>' +
        '<div class="set-hint"><b>Скачать recipes.js</b> выгружает весь сборник - включая добавленные и правленные в приложении блюда - файлом в том же формате, что лежит на GitHub. Скачанный файл положи в репозиторий вместо старого (и подними версию внутри файла). «Экспорт» копирует все данные, включая личные заметки. Файл recipes.js их не содержит. Сюда же вставляется <b>патч рецептов</b> - JSON вида {"recipes": [...]}, карточки с тем же номером обновятся, новые добавятся, а меню, запасы и избранное останутся как были.</div></div>' +
        '<textarea class="data-area" id="dataArea" placeholder="«Экспорт» положит сюда весь текст данных - сохрани его в надёжном месте. В копии есть и личные заметки. Для переноса вставь текст здесь и нажми «Применить вставленное»..."></textarea>' +
      '<div class="set-sect"><div class="sect-h">Сброс</div>' +
        '<div style="display:flex; gap:8px; flex-wrap:wrap">' +
          '<button class="btn btn-ghost" data-action="recipes-reset">Рецепты к сборнику</button>' +
          '<button class="btn btn-danger" data-action="data-reset">'+I('trash',15)+'Сбросить всё</button>' +
        '</div>' +
        '<div class="set-hint">«Рецепты к сборнику» вернёт все карточки к версии из PDF-сборника и уберёт собственные блюда. «Сбросить всё» - ещё и избранное, меню, запасы и настройки. Данные живут в памяти этого браузера, на другом устройстве их переносят через «Экспорт».</div></div>' +
    '</div></div>');
  preferenceRows();
}
/* Сначала проверяем весь импорт на отдельной копии. */
function checkImportRecipes(rows,books){
  const ids=new Set(),known=new Set([...SEED.books,...books].map(b=>b.id));
  const nonempty=s=>typeof s==='string' && s.trim().length;
  const macros=m=>m && ['k','p','f','c'].every(f=>Number.isFinite(m[f])&&m[f]>=0);
  for(const r of rows){
    if(!r || !/^[A-ZА-ЯЁ]{1,3}-\d{1,3}$/u.test(r.num) || ids.has(r.num) ||
      !known.has(r.book) || !nonempty(r.title) || !Number.isFinite(r.portionsBase) || r.portionsBase<=0 ||
      !Array.isArray(r.ingredients) || !r.ingredients.length || !r.ingredients.every(i=>i&&nonempty(i.n)&&nonempty(i.a)) ||
      !Array.isArray(r.steps) || !r.steps.length || !r.steps.every(nonempty) ||
      !Array.isArray(r.tags) || !r.tags.every(nonempty) || !macros(r.kbju) || (r.kbjuAlt && !macros(r.kbjuAlt)) ||
      (r.eveningSteps && (!hasEvening(r)||!Number.isInteger(r.timeMorning))) ||
      (r.timeActive && (!Number.isInteger(r.timeActive)||r.timeActive<0||r.timeActive>r.timeTotal)))
        throw new Error('Некорректная или повторная карточка');
    ids.add(r.num);
  }
}
function importCandidate(o){
  const record=v=>v && typeof v==='object' && !Array.isArray(v);
  if(!record(o))throw new Error('Нет данных');
  if('customBooks' in o && (!Array.isArray(o.customBooks) || !o.customBooks.every(b=>b &&
    /^[a-z][a-z0-9]{1,11}$/.test(b.id) && typeof b.title==='string' && b.title.trim())))throw new Error('Книги');
  if(!('stock' in o) && !('menu' in o) && Array.isArray(o.recipes)){
    const state=JSON.parse(JSON.stringify(S));
    if(!state.recipes)state.recipes=JSON.parse(JSON.stringify(sourceRecipes()));
    for(const b of o.customBooks||[])if(!state.customBooks.some(x=>x.id===b.id))state.customBooks.push(b);
    checkImportRecipes(o.recipes,state.customBooks);
    const byId=new Map(state.recipes.map(r=>[r.num,r]));
    let added=0;
    for(const r of o.recipes){
      if(!byId.has(r.num))added++;
      byId.set(r.num,r);
    }
    state.recipes=[...byId.values()];
    const supplied=new Set(o.recipes.map(r=>r.num));
    state.deletedNums=state.deletedNums.filter(n=>!supplied.has(n));
    return {state,message:'Патч применён: новых '+added+DOT+'обновлено '+(o.recipes.length-added)};
  }
  if(!record(o.stock)||!record(o.menu))throw new Error('Неполная резервная копия');
  const state=defaultState();
  for(const k of Object.keys(state))if(Object.hasOwn(o,k))state[k]=o[k];
  for(const k of ['fav','cooked','settings','shopDone','shopHide'])if(!record(state[k]))throw new Error(k);
  for(const k of ['deletedNums','customStock','shopCustom','shopExtra','cookLog'])if(!Array.isArray(state[k]))throw new Error(k);
  if(state.recipes!==null){
    if(!Array.isArray(state.recipes))throw new Error('Карточки');
    checkImportRecipes(state.recipes,state.customBooks);
  }
  for(const day of Object.values(state.menu)){
    if(!record(day)||!record(day.slots))throw new Error('Меню');
    for(const slot of Object.values(day.slots))if(!Array.isArray(slot)||!slot.every(record))throw new Error('Приём пищи');
  }
  migrateState(state);
  mergeSeed(state);
  return {state,message:'Данные восстановлены'};
}
function applyImportText(){
  const ta=$('#dataArea');
  if(!ta || !ta.value.trim()){toast('Сначала вставь текст данных');return;}
  const before=S;
  let candidate;
  try{
    candidate=importCandidate(JSON.parse(ta.value));
    S=candidate.state;
    applyTheme();
    renderAll();
    localStorage.setItem(LS_KEY,JSON.stringify(S));
    clearTimeout(saveTimer);
  }catch(err){
    if(S!==before){S=before;applyTheme();renderAll();}
    toast(err.name==='QuotaExceededError'?'Недостаточно места. Данные не изменены':'Импорт отменён. Проверь структуру данных и карточки');
    return;
  }
  closeAllModals();
  toast(candidate.message);
}
/* ---------- копирование и тост ---------- */
let toastTimer = null;
let toastAction = null;
function hideToast(){
  const t = $('#toast');
  t.classList.remove('show');
  toastAction = null;
}
function toast(msg, btnLabel, fn){
  const t = $('#toast');
  t.innerHTML = '<span>'+esc(msg)+'</span>' + (btnLabel ? '<button class="toast-btn" id="toastBtn">'+esc(btnLabel)+'</button>' : '');
  toastAction = fn || null;
  const b = $('#toastBtn');
  if(b) b.onclick = () => { const a = toastAction; hideToast(); if(a) a(); };
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, btnLabel ? 5600 : 2200);
}
function copyText(text, msg){
  const done = () => toast(msg || 'Скопировано в буфер');
  function fallback(){
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;left:-999px;top:0';
    document.body.appendChild(ta);
    ta.select();
    try{ document.execCommand('copy'); done(); }catch(e){ toast('Не удалось скопировать - выдели текст вручную'); }
    ta.remove();
  }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done).catch(fallback);
  } else fallback();
}

/* ---------- текстовые отчёты ---------- */
function stockReport(){
  const allProds = stockCatalog();
  const groups = {ok:[], low:[], out:[]};
  allProds.forEach(p => { const st = S.stock[p.name]; if(st && groups[st]) groups[st].push(p.name); });
  const d = new Date().toLocaleDateString('ru-RU');
  let n = 0;
  allProds.forEach(p => { if(!S.stock[p.name]) n++; });
  let out = 'Запасы (' + d + '):';
  out += '\nЕсть: ' + (groups.ok.length ? groups.ok.join(', ') : '-');
  out += '\nМало: ' + (groups.low.length ? groups.low.join(', ') : '-');
  out += '\nНет: ' + (groups.out.length ? groups.out.join(', ') : '-');
  if(n) out += '\nНе отмечено: ' + n + ' позиций';
  return out;
}
function shopReport(){
  const items=computeShop().filter(i=>!i.done);
  if(!items.length) return 'Список покупок пуст';
  const groups = new Map();
  items.forEach(i => { if(!groups.has(i.cat)) groups.set(i.cat, []); groups.get(i.cat).push(i); });
  let out = 'Покупки · '+cycleLabel(S.week.view);
  [...new Set([...DATA.shopCats,'Мои позиции',...groups.keys()])].forEach(cat => {
    const g = groups.get(cat); if(!g || !g.length) return;
    out += '\n' + cat + ':';
    g.forEach(i => {
      let line = '- ' + (i.manual?i.name:productLabel57(i.name))+(productExcluded(i.name)?' [исключённый продукт]':'');
      const q = fmtQty(i);
      if(q && q !== 'по вкусу') line += ' - ' + q;
      const pack=packLine(i);
      if(pack)line+=' · '+pack;
      if(i.partial)line+=' · часть уже куплена';
      const src = Array.from(i.srcs).join(', ');
      if(src) line += ' (' + src + ')';
      out += '\n' + line;
    });
  });
  return out;
}
function menuReport(){
  let out = 'Меню на неделю:';
  let any = false;
  const TT = targets();
  DAY_IDS.forEach((d, di) => {
    const ds = S.menu[d];
    const t = dayTotals(d);
    const tg = TT[(ds && ds.type) || 'norm'];
    let lines = [];
    if(ds && ds.slots){
      SLOT_IDS.forEach((sl, si) => {
        (ds.slots[sl]||[]).forEach(dish => {
          if(dish.t === 'c'){
            lines.push('  ' + SLOT_NAMES[si] + ': ' + dish.name + ' x' + (dish.qty||1) + ' (' + fmtN((dish.kcal||0)*(dish.qty||1)) + ' ккал)');
            return;
          }
          const r = forMeal(dish); if(!r) return;
          lines.push('  ' + SLOT_NAMES[si] + ': ' + r.num + ' ' + variantTitle(r) + ' x' + (dish.p||1) + ' (мне ' + ownPortions(dish) + ', ' + fmtN(r.kbju.k * ownPortions(dish)) + ' ккал)');
        });
      });
    }
    any = any || lines.length > 0;
    out += '\n\n' + DAY_NAMES[di] + ' (' + tg.label + ', цель ' + fmtN(tg.k) + ' ккал), итого ' + fmtN(t.k) + ':';
    out += lines.length ? '\n' + lines.join('\n') : '\n  -';
  });
  return any ? out : 'Меню пока пустое';
}

/* ---------- СТАТИСТИКА ГОТОВОК ---------- */
let CAL_M = null;
let CAL_SEL = null; /* выбранный день календаря (ISO) - под ним показывается список блюд */
function todayISO(){
  const t = new Date();
  return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
}
const MON_SHORT = ['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'];
const MON_FULL = ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
function logByDate(){
  const map = {};
  (S.cookLog || []).forEach(e => { if(!map[e.d]) map[e.d] = []; map[e.d].push(e); });
  return map;
}
function openStats(){
  const now = new Date();
  if(!CAL_M) CAL_M = {y: now.getFullYear(), m: now.getMonth()};
  openModal('<div class="panel small" style="max-width:640px">' +
    '<div class="panel-head"><div class="htxt"><div class="panel-title">Статистика готовок</div><div class="panel-sub">Что и когда готовилось - по реальным датам. Журнал пополняет кнопка «Я готовил» в карточке любого блюда.</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>' +
    '<div class="panel-body" style="padding:16px 20px 20px" id="statBody"></div></div>');
  renderStats();
}
function pluralCook(n){ return (n % 10 === 1 && n % 100 !== 11) ? 'готовка' : ((n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'готовки' : 'готовок'); }
/* строка блюда для статистики: если рецепт существует - вся строка кликабельна и открывает карточку */
function statDishRow(inner, num){
  const r = num ? REC_BY_NUM[num] : null;
  return '<div class="stat-row'+(r ? ' clickable' : '')+'"'+(r ? ' data-action="open" data-num="'+num+'" title="Открыть карточку рецепта"' : '') + '>' + inner + (r ? '<span class="chev">'+I('chev',13)+'</span>' : '') + '</div>';
}
function dishTT(num, name){ return '<b>'+esc(num)+'</b> '+esc(name); }
function renderStats(){
  const body = $('#statBody'); if(!body) return;
  const map = logByDate();
  const first = new Date(CAL_M.y, CAL_M.m, 1);
  const startDow = (first.getDay() + 6) % 7;
  const daysIn = new Date(CAL_M.y, CAL_M.m + 1, 0).getDate();
  const todayIso = todayISO();
  let monthCnt = 0;
  let cells = '';
  ['пн','вт','ср','чт','пт','сб','вс'].forEach(d => cells += '<span class="cal-dow">'+d+'</span>');
  for(let i = 0; i < startDow; i++) cells += '<span class="cal-cell empty"></span>';
  for(let dd = 1; dd <= daysIn; dd++){
    const iso = CAL_M.y + '-' + String(CAL_M.m + 1).padStart(2, '0') + '-' + String(dd).padStart(2, '0');
    const recs = map[iso] || [];
    monthCnt += recs.length;
    const tip = recs.length ? recs.map(x => REC_BY_NUM[x.n] ? REC_BY_NUM[x.n].title : x.n).join('; ') : '';
    if(recs.length){
      cells += '<button class="cal-cell has'+(iso === CAL_SEL ? ' sel' : '')+(iso === todayIso ? ' today' : '')+'" data-action="cal-day" data-iso="'+iso+'" title="'+esc(tip)+DOT+'нажми - покажу список">';
    } else {
      cells += '<span class="cal-cell'+(iso === todayIso ? ' today' : '')+'" title="'+esc(tip)+'">';
    }
    cells += dd + (recs.length ? '<span class="cal-dots">'+recs.slice(0,3).map(() => '<span></span>').join('')+'</span>' : '');
    cells += recs.length ? '</button>' : '</span>';
  }
  const log = (S.cookLog || []).slice().sort((a,b) => b.d.localeCompare(a.d)).slice(0, 10);
  const top = Object.keys(S.cooked).filter(n => REC_BY_NUM[n]).sort((a,b) => (S.cooked[b]||0) - (S.cooked[a]||0)).slice(0, 6);
  let html =
    '<div class="cal-head">' +
      '<button class="cal-nav" data-action="cal-prev" aria-label="Предыдущий месяц" style="transform:rotate(90deg)">'+I('chev',15)+'</button>' +
      '<span class="cal-title">'+MON_FULL[CAL_M.m] + ' ' + CAL_M.y+'</span>' +
      '<button class="cal-nav" data-action="cal-next" aria-label="Следующий месяц" style="transform:rotate(-90deg)">'+I('chev',15)+'</button>' +
      '<span class="cal-sum">'+(monthCnt ? 'готовок: ' + monthCnt : 'готовок не было')+'</span>' +
    '</div>' +
    '<div class="cal-grid">'+cells+'</div>' +
    '<div class="cal-hint">Дни с точками кликабельны: нажми на дату - покажу, что в этот день готовилось.</div>';
  if(CAL_SEL){
    const recs = map[CAL_SEL] || [];
    const p = CAL_SEL.split('-');
    const dt = new Date(+p[0], +p[1] - 1, +p[2]);
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    html += '<div class="day-cooks"><div class="dc-head">'+cap(dt.toLocaleDateString('ru-RU', {weekday:'long', day:'numeric', month:'long'})) + DOT + (recs.length ? pluralCook(recs.length) : 'готовок не было') + '</div>' +
      (recs.length ? recs.map(e => {
        const r = REC_BY_NUM[e.n];
        return statDishRow('<span class="tt">'+(r ? dishTT(e.n, r.title) : esc(e.n))+'</span>', e.n);
      }).join('') : '<div class="ed-hint">В этот день ничего не отмечено кнопкой «Я готовил». Выбери другой день в календаре.</div>') + '</div>';
  }
  html +=
    '<div class="sect-h" style="margin-top:16px">Последние приготовления</div>' +
    (log.length ? log.map(e => {
      const r = REC_BY_NUM[e.n];
      const dd = e.d.split('-');
      return statDishRow('<span class="dt">'+(+dd[2])+' '+MON_SHORT[(+dd[1])-1]+'</span><span class="tt">'+(r ? dishTT(e.n, r.title) : esc(e.n))+'</span>', e.n);
    }).join('') : '<div class="ed-hint">Пока пусто: нажми «Я готовил» в карточке блюда - день появится в календаре.</div>') +
    '<div class="sect-h" style="margin-top:16px">Топ блюд</div>' +
    (top.length ? top.map((n, i) => {
      const r = REC_BY_NUM[n];
      return statDishRow('<span class="dt">'+(i+1)+'.</span><span class="tt">'+dishTT(n, r.title)+'</span><span class="tc">'+(S.cooked[n]||0)+' раз</span>', n);
    }).join('') : '<div class="ed-hint">Счётчики ещё пустые.</div>');
  body.innerHTML = html;
}

/* ---------- события ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if(!el) return;
  const a = el.dataset.action;
  if(a.startsWith('week-')){e.stopPropagation();weekAction(a,el);return;}
  if(a.startsWith('cook-')){e.stopPropagation();handleCookingAction(a,el);return;}
  switch(a){
    case 'catalog-mode': {
      if(!['list','tiles'].includes(el.dataset.mode))break;
      S.settings.catalogMode=el.dataset.mode;save();renderRecipes();break;
    }
    case 'reset-filters': F.tags.clear(); F.time='any';F.clock='total';F.prep='any';F.sort='def';F.quick='';F.batch=false;renderRecipes();break;
    case 'toggle-exclusions': S.settings.exclusionsEnabled=S.settings.exclusionsEnabled===false;refreshPreferenceUI();break;
    case 'weight-preset': applyWeight(el,el.dataset.grams);break;
    case 'exclude-clear': S.settings.excludedProducts=[];refreshPreferenceUI();break;
    case 'pack-save': {const n=$('#packProduct')?.value,v=Number($('#packGrams')?.value);if(!n||!Number.isFinite(v)||v<=0||v>20000){toast('Укажи массу упаковки от 1 до 20000 г');break;}S.settings.packGrams={...S.settings.packGrams,[n]:v};save();toast('Размер упаковки сохранён');break;}
    case 'pack-reset': {const n=$('#packProduct')?.value;if(n){delete S.settings.packGrams[n];$('#packGrams').value=packageSize(n)||'';save();toast('Размер упаковки сброшен');}break;}
    case 'go': e.stopPropagation(); go(el.dataset.view); break;
    case 'open-stats': openStats(); break;
    case 'cal-prev': { CAL_M.m--; if(CAL_M.m < 0){ CAL_M.m = 11; CAL_M.y--; } CAL_SEL = null; renderStats(); break; }
    case 'cal-next': { CAL_M.m++; if(CAL_M.m > 11){ CAL_M.m = 0; CAL_M.y++; } CAL_SEL = null; renderStats(); break; }
    case 'cal-day': { CAL_SEL = (CAL_SEL === el.dataset.iso) ? null : el.dataset.iso; renderStats(); break; }
    case 'filters': $('#filters').open=!$('#filters').open;break;
    case 'reveal': {
      const area=document.getElementById(el.getAttribute('aria-controls'));
      area.hidden=!area.hidden;
      el.setAttribute('aria-expanded',String(!area.hidden));
      if(!area.hidden)area.querySelector('input')?.focus();
      break;
    }
    case 'note-edit': editNote(el.dataset.num);break;
    case 'note-save': saveNote(el.dataset.num);break;
    case 'open-tips': openTips(); break;
    case 'open-settings': openSettings(); break;
    case 'close': closeModal(); break;
    case 'book': {
      F.book = el.dataset.book;
      e.stopPropagation();
      renderRecipes();
      break;
    }
    case 'fav-filter': {
      F.fav = !F.fav;
      renderRecipes();
      break;
    }
    case 'tag': {
      const t = el.dataset.tag;
      if(F.tags.has(t)) F.tags.delete(t); else F.tags.add(t);
      renderTagChips();
      renderRecipes();
      break;
    }
    case 'random': {
      const l = filtered();
      if(!l.length){ toast('Под текущие фильтры ничего не попало'); break; }
      const r = l[Math.floor(Math.random() * l.length)];
      openRecipeModal(r.num);
      break;
    }
    case 'open': {
      const {num,day,slot,row}=el.dataset;
      openRecipeModal(num,day?S.menu[day]?.slots[slot]?.[row]:null);break;
    }
    case 'photo-open': {
      const r=modalDish(el.dataset.num);
      if(r)openModal('<div class="panel small photo-zoom"><div class="panel-head"><div class="htxt panel-title">'+esc(r.title)+'</div><button data-action="close" aria-label="Закрыть" class="close-x">'+I('x',18)+'</button></div><div class="panel-body">'+recipePhoto(r,'detail')+'</div></div>',{center:true});
      break;
    }
    case 'port-preset': case 'port-inc': case 'port-dec': {
      const panel = el.closest('.panel[data-recipe]');
      if(!panel) break;
      const num = panel.dataset.recipe;
      const r = modalDish(num);
      if(!r) break;
      const base = r.portionsBase || 1;
      let p = ((MODAL_PORT && MODAL_PORT.num === num) ? MODAL_PORT.p : base) + (a === 'port-inc' ? 1 : -1);
      if(a==='port-preset')p=portionNumber(el.dataset.p,base);
      MODAL_PORT = {...MODAL_PORT,num: num, p: Math.max(.5, Math.min(100, p))};
      renderModalScale(r);
      break;
    }
    case 'fav': {
      e.stopPropagation();
      const n = el.dataset.num;
      if(!tapGuard('fav:'+n)) break;
      if(S.fav[n]) delete S.fav[n]; else S.fav[n] = 1;
      save(); renderRecipes(); refreshModalFav(n);
      toast(S.fav[n] ? ('В избранном: ' + n) : 'Убрано из избранного');
      break;
    }
    case 'cooked': {
      const n = el.dataset.num;
      if(!tapGuard('cooked:'+n)) break;
      const before = S.cooked[n] || 0;
      S.cooked[n] = before + 1;
      (S.cookLog = S.cookLog || []).push({n: n, d: todayISO()});
      save(); renderRecipes(); refreshModalFav(n);
      toast('Записал: ' + n + ' приготовлен ' + S.cooked[n] + NBSP + 'раз(а). Приятного!', 'Отменить', () => {
        if(before === 0) delete S.cooked[n]; else S.cooked[n] = before;
        (S.cookLog = S.cookLog || []).pop();
        save(); renderRecipes(); refreshModalFav(n);
      });
      break;
    }
    case 'cooked-reset': {
      const n = el.dataset.num;
      if(confirm('Обнулить счётчик «готовил» для ' + n + '?')){
        delete S.cooked[n];
        S.cookLog = (S.cookLog || []).filter(x => x.n !== n);
        save(); renderRecipes(); refreshModalFav(n);
        toast('Счётчик обнулён');
      }
      break;
    }
    case 'to-shop': {
      e.stopPropagation();
      const n = el.dataset.num;
      if(!tapGuard('shop:'+n)) break;
      const idx = S.shopExtra.findIndex(x => sameExtra(x,modalDish(n)));
      if(idx >= 0){
        S.shopExtra.splice(idx,1);
        toast('Карточка ' + n + ' убрана из покупок');
        save();
        refreshModalFav(n);
        renderNav();
        if(currentView() === 'shop') renderShop();
        break;
      }
      const panel = el.closest('.panel[data-recipe]');
      const mp = panel && MODAL_PORT && MODAL_PORT.num === n ? MODAL_PORT.p : null;
      if(!confirmAllHave(n, mp)) finishAddToShop(n, mp);
      break;
    }
    case 'shop-confirm-add': {
      const n = el.dataset.num;
      const mp = el.dataset.p ? parseFloat(String(el.dataset.p).replace(',', '.')) : null;
      closeModal(); /* закрываем только вопрос - карточка рецепта остаётся открытой */
      finishAddToShop(n, (mp && !isNaN(mp)) ? mp : null);
      break;
    }
    case 'dish-buy': { /* бейдж «докупи N» в меню: добавить недостающее в покупки */
      e.stopPropagation();
      const n = el.dataset.num;
      if(!tapGuard('buy:'+n)) break;
      // Блюдо из меню уже учтено, отдельная запись дала бы дубль.
      S.week.view=0;save();location.hash='shop';
      break;
    }
    case 'to-menu': {
      const n = el.dataset.num;
      const panel = el.closest('.panel[data-recipe]');
      const mp = panel && MODAL_PORT && MODAL_PORT.num === n ? MODAL_PORT.p : null;
      openSlotChooser(n, mp, 'any');
      break;
    }
    case 'to-menu-today': {
      const n = el.dataset.num;
      const panel = el.closest('.panel[data-recipe]');
      const mp = panel && MODAL_PORT && MODAL_PORT.num === n ? MODAL_PORT.p : null;
      openSlotChooser(n, mp, 'today');
      break;
    }
    case 'add-recipe': closeAllModals(); openEditor(null); break;
    case 'edit-recipe': { closeAllModals(); openEditor(el.dataset.num); break; }
    case 'ed-tab': {
      if(!EDIT) break;
      EDIT.tab = el.dataset.t;
      $$('#edPanel .edtab').forEach(b => b.classList.toggle('active', b.dataset.t === EDIT.tab));
      $('#edFormWrap').style.display = EDIT.tab === 'form' ? '' : 'none';
      $('#edJsonWrap').style.display = EDIT.tab === 'json' ? '' : 'none';
      if(EDIT.tab === 'json') fillEditorJson();
      break;
    }
    case 'ed-template': { const ta = $('#ed-json'); if(ta) ta.value = NEW_TEMPLATE_JSON; break; }
    case 'ed-to-json': {
      if(!EDIT) break;
      try{ const res = collectForm(); EDIT.r = res.r; $('#ed-json').value = recipeToJson(res.r); toast('JSON собран из формы'); }
      catch(e){ showEdErr(['- Не получилось собрать: ' + e.message]); }
      break;
    }
    case 'ed-fill-form': {
      if(!EDIT) break;
      try{
        const r = parseRecipeJson();
        EDIT.r = r;
        fillFormFromRecipe(r);
        $$('#edPanel .edtab').forEach(b => b.classList.toggle('active', b.dataset.t === 'form'));
        $('#edFormWrap').style.display = '';
        $('#edJsonWrap').style.display = 'none';
        EDIT.tab = 'form';
        toast('Форма заполнена из JSON');
      }catch(e){ showEdErr(['- JSON не читается: ' + e.message]); }
      break;
    }
    case 'ed-apply-json': { saveEditor(); break; }
    case 'ed-save': { saveEditor(); break; }
    case 'ed-del': {
      if(!EDIT || !EDIT.origNum) break;
      const num = EDIT.origNum;
      if(!confirm('Удалить карточку ' + num + ' из книги вместе с личной заметкой? Из избранного, счётчика и меню она тоже уберётся.')) break;
      if(!S.recipes) S.recipes = sourceRecipes().map(x => JSON.parse(JSON.stringify(x)));
      S.recipes = S.recipes.filter(x => x.num !== num);
      if(SEED.recipes.some(x => x.num === num) && !S.deletedNums.includes(num)) S.deletedNums.push(num);
      delete S.fav[num]; delete S.cooked[num]; delete S.recipeNotes[num];
      S.shopExtra = S.shopExtra.filter(x => x.num !== num);
      for(const d in S.menu){
        const ds = S.menu[d];
        if(ds && ds.slots) SLOT_IDS.forEach(sl => { ds.slots[sl] = (ds.slots[sl]||[]).filter(e => e.t === 'c' || e.n !== num); });
      }
      rebuildIndexes(); save(); closeAllModals(); renderAll();
      toast('Карточка ' + num + ' удалена');
      break;
    }
    case 'ed-reset': {
      if(!EDIT || !EDIT.origNum) break;
      const seedRec = SEED.recipes.find(x => x.num === EDIT.origNum);
      if(!seedRec) break;
      if(!confirm('Вернуть ' + EDIT.origNum + ' к оригинальной версии из сборника?')) break;
      if(!S.recipes) S.recipes = sourceRecipes().map(x => JSON.parse(JSON.stringify(x)));
      const i = S.recipes.findIndex(x => x.num === EDIT.origNum);
      delete S.sauces[num];
      const clone = JSON.parse(JSON.stringify(seedRec));
      if(i >= 0) S.recipes[i] = clone; else S.recipes.push(clone);
      S.deletedNums = (S.deletedNums || []).filter(x => x !== EDIT.origNum);
      rebuildIndexes(); save(); closeAllModals(); renderAll();
      toast('Карточка ' + EDIT.origNum + ' возвращена к оригиналу');
      break;
    }
    case 'pick-day': case 'pick-slot': break;
    case 'pick-confirm': {
      const n = el.dataset.num;if(recipeExcluded(modalDish(n)).length){toast('Рецепт содержит исключённые продукты');break;}
      if(!window.__pickDay || !window.__pickSlot){ toast('Выбери приём пищи'); break; }
      const pp = el.dataset.p ? parseFloat(String(el.dataset.p).replace(',', '.')) || 1 : 1;
      const sl = window.__pickSlot;
      const day = window.__pickDay;
      const wasThere = (dayState(day).slots[sl]||[]).some(x => x && x.t === 'r' && x.n === n && sameServing(forMeal(x),modalDish(n)));
      const own = $('#pickOwn');
      const personal = own ? Math.max(0, Math.min(pp, Number(own.value))) : pp;
      const twin = addDishToSlot(day, sl, {t:'r', n: n,...servingField(modalDish(n)),p: pp, own: Number.isFinite(personal) ? personal : pp});
      save(); renderNav();
      closeModal();
      refreshModalFav(n);
      const where = DAY_NAMES[DAY_IDS.indexOf(day)] + ', ' + SLOT_NAMES[SLOT_IDS.indexOf(sl)].toLowerCase();
      if(wasThere) toast(n + ' уже было в меню - порция стала ' + NBSP + (twin ? (twin.p||1) : pp) + NBSP + '(' + where + ')');
      else toast(n + (pp !== 1 ? ' (' + pp + NBSP + pluralPort(pp) + ')' : '') + ' добавлено: ' + where);
      if(currentView() === 'menu') renderMenu();
      break;
    }
    case 'slot-add': {
      e.stopPropagation();
      openPicker(el.dataset.day, el.dataset.slot);
      break;
    }
    case 'pick-tab': {
      if(!PICK_CTX) break;
      PICK_CTX.tab = el.dataset.t;
      $$('#pickPanel .edtab').forEach(b => b.classList.toggle('active', b.dataset.t === PICK_CTX.tab));
      $('#pickBookWrap').style.display = PICK_CTX.tab === 'book' ? '' : 'none';
      $('#pickCustomWrap').style.display = PICK_CTX.tab === 'custom' ? '' : 'none';
      break;
    }
    case 'custom-add': {
      if(!PICK_CTX) break;
      const name = cleanDash($('#pk-name').value.trim());
      if(!name){ toast('Введи название'); break; }
      const dish = {t:'c', name: name, kcal: numOf($('#pk-k').value), b: numOf($('#pk-b').value), f: numOf($('#pk-f').value), c: numOf($('#pk-c').value), qty: 1};
      const twin = addDishToSlot(PICK_CTX.day, PICK_CTX.slot, dish);
      save(); renderNav();
      if(twin && twin.t === 'c') toast('«' + dish.name + '» уже было - количество стало ' + (twin.qty||1));
      else toast('«' + dish.name + '» добавлено');
      $('#pk-name').value = ''; $('#pk-k').value = ''; $('#pk-b').value = ''; $('#pk-f').value = ''; $('#pk-c').value = '';
      if(currentView() === 'menu') renderMenu();
      break;
    }
    case 'pick': {
      if(!PICK_CTX) break;
      const n = el.dataset.num;if(recipeExcluded(REC_BY_NUM[n]).length)break;
      addDishToSlot(PICK_CTX.day, PICK_CTX.slot, {t:'r', n: n, p:1});
      PICK_CTX.added[n] = true;
      save(); renderNav();
      const tot = ((dayState(PICK_CTX.day).slots[PICK_CTX.slot]||[]).filter(x => x.t === 'r' && x.n === n)).reduce((s,x) => s + (x.p||1), 0);
      toast(n + ' добавлено' + (tot > 1 ? ' - всего ' + tot + NBSP + pluralPort(tot) + ' в этом приёме' : ''));
      renderPicker($('#pickSearch') ? $('#pickSearch').value : '');
      if(currentView() === 'menu') renderMenu();
      break;
    }
    case 'day-toggle': {
      const d = el.dataset.day;
      S.openDays[d] = !(S.openDays[d] ?? (d===todayDayId()));
      save();
      const card = document.querySelector('.day-card[data-day="'+d+'"]');
      if(card) card.classList.toggle('open', S.openDays[d]);
      el.setAttribute('aria-expanded',String(S.openDays[d]));
      break;
    }
    case 'day-type': {
      e.stopPropagation();
      const d = el.dataset.day;
      dayState(d).type = el.dataset.t;
      save(); renderMenu();
      break;
    }
    case 'dish-x2': {
      e.stopPropagation();
      const d = el.dataset.day, sl = el.dataset.slot, i = +el.dataset.i;
      const di = DAY_IDS.indexOf(d);
      if(di >= DAY_IDS.length - 1){ toast('Воскресенье - последний день недели'); break; }
      const arr = dayState(d).slots[sl];
      const dish = arr[i];
      if(!dish) break;
      if(dish.t==='r'&&recipeExcluded(forMeal(dish)).length){toast('Рецепт содержит исключённые продукты');break;}
      const twin = addDishToSlot(DAY_IDS[di + 1], sl, JSON.parse(JSON.stringify(dish)));
      save(); renderMenu(); renderNav();
      toast(twin
        ? ('На ' + DAY_NAMES[di + 1] + ' это блюдо уже стояло - порция стала ' + NBSP + (twin.t === 'c' ? (twin.qty||1) : (twin.p||1)))
        : ('Скопировано на ' + DAY_NAMES[di + 1] + ' - готовь двойную порцию'));
      break;
    }
    case 'dish-own': {
      e.stopPropagation();
      const dish=dayState(el.dataset.day).slots[el.dataset.slot][+el.dataset.i];
      if(!dish || dish.t!=='r') break;
      const v=prompt('Сколько порций из '+(dish.p||1)+' съешь ты? (0- '+(dish.p||1)+')',String(ownPortions(dish)));
      if(v===null || !v.trim()) break;
      const n=Number(v.replace(',','.'));
      if(!Number.isFinite(n)||n<0||n>(dish.p||1)){toast('Укажи число от 0 до числа приготовленных порций');break;}
      dish.own=n; save(); renderMenu(); break;
    }
    case 'dish-dec': case 'dish-inc': case 'dish-del': {
      e.stopPropagation();
      const d = el.dataset.day, sl = el.dataset.slot, i = +el.dataset.i;
      const arr = dayState(d).slots[sl];
      const dish = arr[i];
      if(!dish) break;
      if(a === 'dish-del') arr.splice(i, 1);
      else if(dish.t === 'c'){
        let q = (dish.qty || 1) + (a === 'dish-inc' ? 0.5 : -0.5);
        dish.qty = Math.max(0.5, Math.min(20, q));
      } else {
        const previous=dish.p||1, personal=ownPortions(dish);
        let p = previous + (a === 'dish-inc' ? 0.5 : -0.5);
        dish.p = Math.max(0.5, Number(p.toPrecision(14)));
        if(dish.own !== undefined && personal!==previous) dish.own=Math.min(personal,dish.p);
        else if(dish.own!==undefined) dish.own=dish.p;
      }
      save(); renderMenu(); renderNav();
      break;
    }
    case 'copy-menu': copyText(menuReport(), 'Меню скопировано'); break;
    case 'collect-menu': openCollectModal(); break;
    case 'collect-fill': saveCollectOptions(); closeAllModals(); autoMenu('fill'); break;
    case 'collect-rebuild': {
      if(!confirm('Пересобрать всё меню? Текущие блюда на неделе будут заменены.')) break;
      saveCollectOptions(); closeAllModals();
      const types0 = {};
      DAY_IDS.forEach(d => { types0[d] = dayState(d).type; });
      S.menu = {};
      DAY_IDS.forEach(d => { dayState(d).type = types0[d] || (d === 'sun' ? 'sun' : 'norm'); });
      autoMenu('all');
      break;
    }
    case 'print-menu': window.print(); break;
    case 'dish-swap': {
      e.stopPropagation();
      const d = el.dataset.day, sl = el.dataset.slot, i = +el.dataset.i;
      const dish = dayState(d).slots[sl][i];
      if(!dish) break;
      if(dish.t === 'c'){ toast('Своё блюдо меняется руками: удали и добавь новое'); break; }
      const cur = forMeal(dish);
      if(!cur) break;
      const cands = allowedRecipes().filter(r => r.book === cur.book && r.num !== dish.n);
      if(!cands.length){ toast('Из этой книги пока нечем заменить'); break; }
      const usedWeek = new Set();
      DAY_IDS.forEach(dd => (dayState(dd).slots[sl]||[]).forEach(x => { if(x.n) usedWeek.add(x.n); }));
      const fresh = cands.filter(r => !usedWeek.has(r.num));
      const pool = fresh.length ? fresh : cands;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const arr=dayState(d).slots[sl];
      const twin=arr.find((x,j)=>j!==i && x.t==='r' && x.n===pick.num&&sameServing(forMeal(x),pick));
      if(twin){stackDishes(twin,dish);arr.splice(i,1);}else{dish.n=pick.num;delete dish.sauce;Object.assign(dish,servingField(pick));}
      save(); renderMenu(); renderNav();
      toast('Заменил на: ' + pick.title);
      break;
    }
    case 'clear-menu': {
      if(confirm('Точно очистить всё меню на неделю?')){
        S.menu = {}; S.openDays = {}; save(); renderMenu(); renderNav();
        toast('Меню очищено');
      }
      break;
    }
    case 'add-manual': {
      const inp = $('#manualItem');
      const v = inp.value.trim();
      if(!v){ toast('Введи название позиции'); break; }
      S.shopCustom.push({cycle:S.week.view||1,id: Date.now() + '' + Math.floor(Math.random()*999), name: v});
      inp.value = '';
      save(); renderShop(); renderNav();
      break;
    }
    case 'copy-shop': copyText(shopReport(), 'Список покупок скопирован'); break;
    case 'print-shop': window.print(); break;
    case 'clear-done': {
      const items = computeShop();
      let n = 0;
      items.forEach(i=>{if(i.done){i.parts.forEach(p=>markPart(S.shopHide,p,partStamp(p)));n++;}});
      save(); renderShop(); renderNav();
      toast(n ? 'Убрано из списка: ' + n : 'Купленных позиций нет');
      break;
    }
    case 'toggle-tags': {
      $('#tagChips').classList.toggle('open');
      break;
    }
    case 'shop-del': {
      const k = el.dataset.key;
      if(k.slice(0,2) === 'c:'){
        S.shopCustom = S.shopCustom.filter(c => 'c:' + c.id !== k);
        toast('Позиция убрана из списка');
      } else {
        computeShop().find(it=>it.key===k)?.parts.forEach(p=>markPart(S.shopHide,p,partStamp(p)));
        toast('Строка убрана из списка');
      }
      save(); renderShop(); renderNav();
      break;
    }
    case 'toggle-stock-filter': {
      if(!tapGuard('stkfilter')) break;
      S.skipStock = !S.skipStock;
      save(); renderShop(); renderNav();
      toast(S.skipStock ? 'Запасы учтены: то, что есть дома, не попадает в список' : 'Показаны все позиции, включая те, что есть дома');
      break;
    }
    case 'shop-unhide': {
      for(const p of hiddenParts())markPart(S.shopHide,p,false);
      save(); renderShop(); renderNav();
      toast('Убранные строки вернулись в список');
      break;
    }
    case 'add-custom-stock': {
      const inp = $('#customStockName');
      const v = cleanDash((inp && inp.value || '').trim());
      if(!v){ toast('Впиши название продукта'); break; }
      if(!tapGuard('astock')) break;
      const dup = fullStockCatalog().some(p => p.name.toLowerCase() === v.toLowerCase()) || (S.customStock || []).some(x => x.toLowerCase() === v.toLowerCase());
      if(dup){ toast('Такой продукт уже есть в запасах'); break; }
      S.customStock.push(v);
      S.customStock.sort((a,b) => a.localeCompare(b, 'ru'));
      inp.value = '';
      save(); renderStock();
      toast('Добавлено в запасы: ' + v);
      break;
    }
    case 'stock-del-custom': {
      const n = el.dataset.name;
      S.customStock = S.customStock.filter(x => x !== n);
      delete S.stock[n];
      save(); renderStock();
      toast('Продукт убран из запасов');
      break;
    }
    case 'ed-insert-ing': {
      const sel = $('#ed-ing-pick'), ta = $('#ed-ings');
      if(!sel || !ta || !sel.value) break;
      const lines = ta.value.split('\n');
      while(lines.length && !lines[lines.length-1].trim()) lines.pop();
      lines.push(sel.value + ' - ');
      ta.value = lines.join('\n');
      ta.focus();
      if(ta.setSelectionRange){ const pp = ta.value.length; ta.setSelectionRange(pp, pp); }
      break;
    }
    case 'stock-filter': {
      S.stockFilter = el.dataset.v || 'all';
      save(); renderStock();
      break;
    }
    case 'prices-open': openPrices(el.dataset.name||'');break;
    case 'prices-fill-confirmed': fillConfirmedPrices();break;
    case 'vv-search': searchVvPrices();break;
    case 'vv-site': {const q=$('#priceProduct')?.value;if(q)window.open('https://vkusvill.ru/search/?q='+encodeURIComponent(q),'_blank','noopener,noreferrer');break;}
    case 'vv-pick': selectVvPrice(Number(el.dataset.index));break;
    case 'price-save': {const name=$('#priceProduct').value,v=normalizePriceCatalog({[name]:{price:$('#priceValue').value,qty:$('#priceQty').value,unit:$('#priceUnit').value,sku:$('#priceSku').value,...vvPriceMetadata()}})[name];if(!v){toast('Укажи положительную цену и количество');break;}if(S.prices[name]?.source==='ВкусВилл Тверь, проверено пользователем'&&v.source.startsWith('ВкусВилл')&&v.source!=='ВкусВилл Тверь, проверено пользователем'&&!confirm('Заменить проверенную цену Твери общей ценой каталога?'))break;S.prices[name]=v;S.settings.hiddenPrices=(S.settings.hiddenPrices||[]).filter(n=>n!==name);if(productEntry57(name)?.variants.some(p=>p.sku===v.sku))S.settings.productVariants={...(S.settings.productVariants||{}),[name]:v.sku};else if(S.settings.productVariants)delete S.settings.productVariants[name];refreshPrices(name);toast('Цена сохранена');break;}
    case 'price-clear': {const name=$('#priceProduct').value;S.settings.hiddenPrices=[...new Set([...(S.settings.hiddenPrices||[]),name])];refreshPrices(name);break;}
    case 'prices-reset-mcp': resetImportedMcpPrices57();break;
    case 'price-default': {const name=$('#priceProduct').value;if(S.prices[name]&&!confirm('Удалить локальную цену для этого продукта и вернуться к справочной?'))break;delete S.prices[name];S.settings.hiddenPrices=(S.settings.hiddenPrices||[]).filter(n=>n!==name);refreshPrices(name);break;}
    case 'prices-export': {const t=JSON.stringify({prices:S.prices},null,2);$('#priceData').value=t;copyText(t,'Цены скопированы');break;}
    case 'prices-import': applyPriceImport();break;
    case 'stock-set': {
      const name = el.dataset.name, v = el.dataset.v;
      if(!tapGuard('stock:'+name+':'+v)) break;
      if(S.stock[name] === v) delete S.stock[name]; else S.stock[name] = v;
      save(); renderStock(); break;
    }
    case 'copy-stock': copyText(stockReport(), 'Отчёт о запасах скопирован - вставь его в чат'); break;
    case 'set-theme': {
      S.settings.theme = el.dataset.v === 'dark' ? 'dark' : 'light';
      save(); applyTheme();
      closeAllModals(); openSettings();
      break;
    }
    case 'save-targets': {
      const g = pfx => ({k: numOf($('#'+pfx+'-k').value), p: numOf($('#'+pfx+'-p').value), f: numOf($('#'+pfx+'-f').value), c: numOf($('#'+pfx+'-c').value)});
      const norm = g('tgN'), sun = g('tgS');
      if(norm.k <= 0 || sun.k <= 0){ toast('Калории в целях должны быть больше нуля'); break; }
      S.targets = {norm: norm, sun: sun};
      save();
      if(currentView() === 'menu') renderMenu();
      toast('Цели сохранены');
      break;
    }
    case 'data-export': {
      const t = JSON.stringify(S);
      const ta = $('#dataArea');
      if(ta){ ta.value = t; ta.focus(); ta.select(); }
      copyText(t, 'Данные скопированы и показаны в поле');
      break;
    }
    case 'data-import': applyImportText(); break;
    case 'export-recipes': downloadRecipesFile(); break;
    case 'recipes-reset': {
      if(!S.recipes && !(S.customBooks || []).length){ toast('Рецепты уже оригинальные'); break; }
      if(confirm('Вернуть все карточки к версии из сборника? Собственные блюда с их личными заметками и правки исчезнут (меню, запасы и избранное останутся).')){
        S.recipes = null; S.customBooks = []; S.deletedNums = [];
        rebuildIndexes();
        for(const n of Object.keys(S.recipeNotes))if(!REC_BY_NUM[n])delete S.recipeNotes[n];
        save(); closeAllModals(); renderAll();
        toast('Рецепты возвращены к сборнику');
      }
      break;
    }
    case 'data-reset': {
      if(confirm('Сбросить всё: рецепты, заметки, избранное, меню, покупки, запасы и настройки?')){
        S = defaultState();
        save(); closeAllModals(); renderAll();
        toast('Сброшено');
      }
      break;
    }
  }
});
function fillIngPicker(){
  const sel = $('#ed-ing-pick'); if(!sel) return;
  const names = stockCatalog().map(p => p.name).sort((a,b) => a.localeCompare(b, 'ru'));
  sel.innerHTML = '<option value="">- выбери продукт -</option>' + names.map(n => '<option value="'+esc(n)+'">'+esc(n)+'</option>').join('');
}
function fillFormFromRecipe(r){
  const set = (id, v) => { const el = $('#'+id); if(el) el.value = v; };
  set('ed-num', r.num || '');
  const sel = $('#ed-book');
  if(sel){
    if(!Array.from(sel.options).some(o => o.value === r.book)) sel.add(new Option(r.book, r.book));
    sel.value = r.book;
  }
  const nb = $('#edNewBook');
  if(nb) nb.classList.remove('show');
  set('ed-title', r.title || ''); set('ed-intro', r.intro || '');
  set('ed-active',r.timeActive||''); set('ed-morning',hasEvening(r)?r.timeMorning:''); set('ed-night',r.eveningSteps||'');
  set('ed-time', r.timeTotal || ''); set('ed-portions', r.portionsText || '');
  set('ed-inventory', r.inventory || ''); set('ed-tags', (r.tags || []).join(', '));
  set('ed-k', r.kbju.k); set('ed-p', r.kbju.p); set('ed-f', r.kbju.f); set('ed-c', r.kbju.c);
  set('ed-knote', r.kbju.note || '');
  set('ed-ings', ingsToText(r.ingredients));
  set('ed-steps', (r.steps || []).join('\n'));
  set('ed-notes', r.notes || '');
}
document.addEventListener('change', e => {
  const t = e.target;
  if(t.dataset.week){changeWeek(t);return;}
  if(t.id==='priceProduct'){renderPriceFields(t.value);}
  else if(t.id==='productVariant'){selectProduct57($('#priceProduct').value,t.value);}
  else if(t.id==='batchFilter'){F.batch=t.checked;renderRecipes();}
  else if(t.dataset?.weightMode){applyWeight(t,t.value);}
  else if(t.id==='cookPickPortions'){const r=REC_BY_NUM[t.dataset.num];if(r)renderCookPickScale(r);}
  else if(t.id==='excludeEnabled'){S.settings.exclusionsEnabled=t.checked;refreshPreferenceUI();}
  else if(t.dataset?.excludeProduct){const n=preferenceCanon(t.dataset.excludeProduct),set=new Set((S.settings.excludedProducts||[]).map(preferenceCanon));if(t.checked)set.add(n);else set.delete(n);S.settings.excludedProducts=[...set];refreshPreferenceUI();}
  else if(t.id==='pan24'||t.id==='pan28'){const k=t.id.slice(3),v=Number(t.value);if(v>=.5&&v<=12){S.settings.panLiters[k]=v;save();}else{t.value=S.settings.panLiters[k]||DEFAULT_PANS[k];toast('Укажи объём от 0,5 до 12 л');}}
  else if(t.id==='packProduct'){$('#packGrams').value=packageSize(t.value)||'';}
  else if(t.id === 'clockFilter'){F.clock=t.value; renderRecipes();}
  else if(t.id === 'prepFilter'){F.prep=t.value; renderRecipes();}
  else if(t.id === 'timeFilter'){ F.time = t.value; renderRecipes(); }
  else if(t.id==='onlyAvailable'){F.quick=t.checked?'stock':'';renderRecipes();}
  else if(t.id==='almostAvailable'){F.quick=t.checked?'almost':'';renderRecipes();}
  else if(t.id === 'sortSel'){ F.sort = t.value; renderRecipes(); }
  else if(t.id === 'availSort'){ S.settings.availSort = t.checked; save(); renderRecipes(); }
  else if(t.id==='photoMode'&&['both','detail','off'].includes(t.value)){S.settings.photoMode=t.value;save();renderRecipes();}
  else if(t.dataset && t.dataset.cookField){changeCookingField(t);}
  else if(t.id === 'setName'){ S.settings.name = cleanDash(t.value.trim()); save(); renderBrand(); }
  else if(t.dataset && t.dataset.action === 'shop-check'){
    const k = t.dataset.key;
    const row=computeShop().find(i=>i.key===k);if(row)markShopRow(row,t.checked);
    save(); renderShop(); renderNav();
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if(t.id==='excludedSearch'){preferenceRows(t.value);}
  else if(t.id === 'searchInput'){
    F.q = t.value.trim();
    if(currentView() !== 'recipes') go('recipes'); else renderRecipes();
  }
  else if(t.id === 'stockSearch'){ renderStock(); }
  else if(t.id==='cookRecipeSearch'){renderCookPicker(t.value);}
});


/* ---------- ГОТОВКА: независимая временная сессия ---------- */
/* Ориентировочная очередь для одного повара. Бронируем посуду на всё блюдо.
   Активные минуты не пересекаются. Окно для второго блюда даёт только
   явно указанное ожидание в шагах, без изменения текста и порядка рецепта. */
function cookwareFor(r,stages){
  const inv=(r.inventory||'').toLowerCase()
    .replace(/кастрюля 3 л или ковш/g,'кастрюля 3 л')
    .replace(/ковш или кастрюля 2 л/g,'ковш')
    .replace(/сковорода 28 см с крышкой \(или кастрюля 3-5 л\)/g,'сковорода 28 см с крышкой');
  const items=new Set();
  for(const s of stages){
    if(s.pot)items.add(s.pot>3?'Кастрюля 5 л':'Кастрюля 3 л');
    else if(s.pan)items.add('Сковорода '+s.pan+' см');
  }
  if(/сковород/.test(inv)&&!stages.some(s=>!s.pot&&s.pan)){
    items.add(/сковород[^,;]*24/.test(inv)&&!/сковород[^,;]*28/.test(inv)?'Сковорода 24 см':'Сковорода 28 см');
  }
  if(/кастрюл|казан/.test(inv)){
    const large=/кастрюл[^,;]*[45]\s*л|казан[^,;]*[45]\s*л/.test(inv);
    if(large)items.delete('Кастрюля 3 л');
    items.add(large?'Кастрюля 5 л':'Кастрюля 3 л');
  }
  for(const [re,label] of [[/ковш/,'Ковш'],[/духовк|противень|запекани/,'Духовка'],[/блендер/,'Блендер'],[/микроволн/,'СВЧ'],[/тостер/,'Тостер'],[/форм[аыу]/,'Форма']]){
    if(re.test(inv))items.add(label);
  }
  if(r.steps.some(x=>/запекай|выпекай|разогрей духовку/i.test(x)))items.add('Духовка');
  return [...items];
}
// Номер шага с ожиданием и доступные минуты. Только для проверенных шагов
// сборника. Фразы вроде «на 1 минуту меньше» паузой не являются.
const WAIT_WINDOWS={
  'П-01':[4,32],'П-02':[3,25],'П-03':[4,22],'П-04':[4,35],'П-05':[3,25],
  'П-06':[4,18],'П-07':[5,18],'П-09':[5,35],'П-10':[4,28],'П-11':[2,25],
  'Г-01':[4,15],'Г-02':[3,12],'Г-03':[4,10],'Г-10':[3,15],
  'М-01':[2,10],'М-02':[2,20],'М-03':[4,22],'М-05':[5,5],
  'О-08':[5,22],'О-12':[4,25],'О-14':[5,15],
  'Д-04':[4,22],'Д-10':[4,30],'Д-11':[4,18],'Д-12':[5,15],
  'Д-13':[4,18],'Д-14':[5,20],'Д-15':[4,25],'Д-17':[4,5],
  'З-13':[4,18],'З-17':[3,5],'З-18':[4,18],'З-46':[1,5]
};
function checkedPlanSteps(r){
  const entry=reviewedQuantityRule(r);
  return !!entry&&entry.steps.length===r.steps.length&&r.steps.every((s,i)=>entry.steps[i]?.h===quantityHash(s));
}
function planJob(d){
  const r=d.recipe,stages=stageVolumes(r,d.p),gear=cookwareFor(r,stages);
  const {extra,high:duration,active}=serviceTime(r,d.p,stages),batches=Math.max(1,...stages.map(x=>x.batches));
  const separate=hasEvening(r)||r.overnight||!r.timeTotal||!r.steps.length||
    (festiveRecipe(r)&&['Д-18','Д-20'].includes(r.num));
  const reviewed=checkedPlanSteps(r);
  const pause=reviewed&&Object.hasOwn(WAIT_WINDOWS,r.num)?WAIT_WINDOWS[r.num]:null;
  const gap=separate||!r.timeActive||!pause?0:Math.max(0,Math.min(pause[1],duration-active));
  const split=gap&&duration-gap>1?pause[0]:r.steps.length;
  // Пропорция шагов нужна только для оценки очередности, это не таймер.
  const tail=split<r.steps.length?Math.min(duration-gap-1,Math.max(1,Math.round((duration-gap)*(r.steps.length-split)/r.steps.length))):0;
  const lead=Math.max(1,duration-gap-tail);
  const work=[[0,lead]];
  if(tail)work.push([lead+gap,duration]);
  return {d,gear,stoves:gear.filter(x=>/^(Сковорода|Кастрюля|Ковш)/.test(x)).length,
    extra,batches,duration,active,separate,gap,split,work,
    checkSize:!stages.length&&d.p>r.portionsBase&&gear.length>0,uncertain:!reviewed||!r.timeActive||!r.inventory};
}
function planCompatible(j,start,booked){
  const end=start+j.duration;
  const concurrent=booked.filter(k=>start<k.end&&end>k.start);
  for(const k of concurrent){
    if(j.uncertain||k.uncertain||j.stoves+k.stoves>2||j.gear.some(a=>k.gear.includes(a)))return false;
    for(const [a,b] of j.work)for(const [x,y] of k.work){
      if(start+a<k.start+y&&start+b>k.start+x)return false;
    }
  }
  // Максимум два блюда одновременно, даже если свободна ещё одна конфорка.
  return !concurrent.some((x,i)=>concurrent.slice(i+1).some(y=>x.start<y.end&&y.start<x.end));
}
function cookingPlan(c){
  const jobs=c.dishes.map(planJob),separate=jobs.filter(j=>j.separate);
  const queue=jobs.filter(j=>!j.separate),booked=[],events=[];
  if(c.parallel)queue.sort((a,b)=>b.gap-a.gap||b.duration-a.duration);
  let finish=0,serial=0,active=0;
  for(const j of queue){
    const candidates=[0,finish];
    for(const k of booked){
      candidates.push(k.end);
      for(const [,end] of k.work)for(const [from] of j.work)candidates.push(k.start+end-from);
    }
    const start=c.parallel?candidates.filter(t=>t>=0).sort((a,b)=>a-b).find(t=>planCompatible(j,t,booked)):finish;
    j.start=start;j.end=start+j.duration;
    serial+=j.duration;active+=j.active;finish=Math.max(finish,j.end);
    booked.push(j);
    events.push({job:j,at:start,from:0,to:j.split});
    if(j.split<j.d.recipe.steps.length)events.push({job:j,at:start+j.work[1][0],from:j.split,to:j.d.recipe.steps.length});
  }
  events.sort((a,b)=>a.at-b.at);
  return {booked,events,separate,finish,serial,active};
}
function planProgress(c){
  const steps=c.dishes.reduce((n,d)=>n+d.recipe.steps.length,0);
  return c.dishes.reduce((n,d)=>n+d.done.length,0)+' из '+steps+' шагов';
}
function planEventHTML({job:j,at,from,to},texts){
  const d=j.d,r=d.recipe;
  const label=at==null?'Отдельно':at===0?'Старт':'+'+at+' мин';
  const hints=[...j.gear];
  if(j.gap&&!from)hints.push('ожидание на шаге '+j.split+' · около '+j.gap+' мин');
  if(j.stoves>2)hints.push('используй посуду по очереди');
  if(j.extra)hints.push('до '+j.batches+' партий, учтено +'+j.extra+' мин');
  if(j.checkSize)hints.push('проверь вместимость');
  if(readyBase(r))hints.push('нужна готовая основа');
  if(j.separate)hints.push(festiveRecipe(r)?'с длительной пропиткой':hasEvening(r)||r.overnight?'с ночной паузой':'не задано время');
  if(j.uncertain&&!j.separate)hints.push('по очереди, данные неполные');
  const actual=texts.get(d.id);
  let steps='';
  for(let i=from;i<to;i++){
    steps+=stepPhase(r,i)+'<div class="cook-step'+(d.done.includes(i)?' done':'')+'"><label><input type="checkbox" data-cook-field="step" data-id="'+esc(d.id)+'" data-index="'+i+'"'+(d.done.includes(i)?' checked':'')+'><span><b>'+(i+1)+'.</b> '+esc(actual.steps[i])+'</span></label>'+
      cookingBtn('timer-form',I('clock',14)+' Таймер','btn-ghost','data-dish="'+esc(d.id)+'" data-step="'+i+'"')+'</div>';
  }
  return '<div class="plan-row"><span class="plan-minute">'+label+'</span><details><summary>'+
    '<b>'+(from?'Завершить · ':'')+esc(variantTitle(r))+'</b><small>'+esc(r.num)+' · '+quantityNumber(d.p)+' порц. · '+(from+1)+(to>from+1?' - '+to:'')+' из '+r.steps.length+' шагов</small>'+
    (hints.length?'<small>'+esc(hints.join(' · '))+'</small>':'')+'</summary>'+
    (actual.warning?'<p class="set-hint quantity-hint">'+esc(actual.warning)+'</p>':'')+steps+
    cookingBtn('plan-dish','К блюду','btn-soft','data-id="'+esc(d.id)+'"')+'</details></div>';
}
function planHTML(c){
  if(c.dishes.length<2)return '';
  const p=cookingPlan(c),texts=new Map();
  const summary=p.booked.length?'Около '+p.finish+' мин'+(p.separate.length?' + отдельно':''):'Разные этапы';
  let html='<section class="cook-box plan-box"><div class="cook-section-head"><h2>План готовки</h2>'+
    cookingBtn('plan',c.planOpen?'Свернуть':'Показать','btn-soft','aria-expanded="'+c.planOpen+'"')+'</div>'+
    '<div class="plan-stats"><strong>'+summary+'</strong><span id="planProgress">'+planProgress(c)+'</span></div>';
  if(!c.planOpen)return html+'</section>';
  for(const d of c.dishes)texts.set(d.id,scaledRecipeInstructions(d.recipe,d.p));
  html+='<label class="pref-row"><input type="checkbox" data-cook-field="parallel"'+(c.parallel?' checked':'')+'> Совмещать блюда во время ожидания</label>';
  if(p.booked.length){
    html+='<p class="set-hint">По очереди около '+p.serial+' мин · активная работа около '+p.active+' мин. '+
      'Отсчёт от начала, один повар и две конфорки.</p>';
    if(c.parallel)html+='<p class="set-hint">'+(p.finish<p.serial?'Во время ожидания займись следующим блюдом. Сверяйся с рецептом и таймерами.':'Посуда или время ожидания не позволяют совместить блюда.')+' Открой этап, чтобы отметить шаги.</p>';
    html+=p.events.map(e=>planEventHTML(e,texts)).join('');
  }
  if(p.separate.length){
    html+='<p class="set-hint">Вне общего времени. Сверь вечернюю подготовку и недостающие данные в карточке.</p>'+
      p.separate.map(job=>planEventHTML({job,at:null,from:0,to:job.d.recipe.steps.length},texts)).join('');
  }
  return html+'</section>';
}

/* В общей раскладке в каждом контейнере равная доля всех блюд. */
function boxInt(value,min,max,fallback){
  return Number.isInteger(value)&&value>=min&&value<=max?value:fallback;
}
function dishBoxes(d){
  const boxes=boxInt(d.boxes,1,100,Math.ceil(portionNumber(d.p,1)));
  return {boxes,boxWork:boxInt(d.boxWork,0,boxes,0)};
}
function boxCount(c){
  return c.separate?c.dishes.reduce((n,d)=>n+d.boxes,0):c.containers;
}
function changeBoxes(c,d,key,t){
  if(key==='separate'){
    c.separate=t.checked;c.storageEat=null;
  }else{
    const separate=key==='boxes'||key==='boxWork',work=key==='boxWork'||key==='work';
    const target=separate?d:c;if(!target)return;
    const max=work?(separate?d.boxes:c.containers):100;
    const n=boxInt(t.value===''?NaN:Number(t.value),work?0:1,max,null);
    if(n===null){t.value=target[key];toast('Укажи целое число от '+(work?0:1)+' до '+max);return;}
    target[key]=n;
    if(!work){
      const field=separate?'boxWork':'work';
      target[field]=Math.min(target[field],n);
      if(c.storageEat!==null)c.storageEat=Math.min(c.storageEat,boxCount(c));
    }
  }
  saveCooking();renderCooking();
}
const macros=(total,n=1)=>'<b>'+fmtN(total.k/n)+' ккал</b> · Б '+fmtN(total.p/n)+' · Ж '+fmtN(total.f/n)+' · У '+fmtN(total.c/n)+' г';
function boxesHTML(c){

  const work=c.separate?c.dishes.reduce((n,d)=>n+d.boxWork,0):c.work;
  const count=boxCount(c),cost=sessionCost(c);
  function portion(d){
    const n=d?d.boxes:c.containers,w=d?d.boxWork:c.work,part=d?{dishes:[d]}:c;
    const field=(title,key,v,min,max)=>'<label>'+title+'<input class="inp" type="number" inputmode="numeric" min="'+min+'" max="'+max+'" step="1" data-cook-field="'+key+'"'+
      (d?' data-id="'+esc(d.id)+'"':'')+' value="'+v+'"></label>';
    return '<div class="box-lot">'+(d?'<b>'+esc(variantTitle(d.recipe))+'</b>':'')+'<div class="box-inputs">'+
      field('Всего',d?'boxes':'containers',n,1,100)+field('На работу',d?'boxWork':'work',w,0,n)+
      '<div>Дома<strong>'+(n-w)+'</strong></div></div>'+
      '<p class="cook-container-total">На контейнер · '+macros(cookingTotals(part),n)+'</p><p>'+esc(costText(d?sessionCost(part):cost,n))+' за контейнер</p></div>';
  }
  return '<section class="cook-box box-plan"><h2>Контейнеры</h2>'+
    '<label class="pref-row"><input type="checkbox" data-cook-field="separate"'+(c.separate?' checked':'')+'> Разложить блюда отдельно</label>'+
    '<p class="set-hint">'+(c.separate?'У каждого блюда своё число контейнеров.':'В каждом контейнере равная доля каждого блюда.')+'</p>'+
    (c.separate?c.dishes.map(portion).join(''):portion(null))+
    '<p class="box-totals">Всего '+count+' · на работу '+work+' · дома '+(count-work)+'</p>'+
    '<p class="set-hint">На раскладку заложи ещё '+count+'-'+(2*count)+' мин (ориентир 1-2 мин на контейнер). Мытьё посуды в расчёт не входит.</p>'+
    '<p>Вся готовка · '+macros(cookingTotals(c))+'</p><p>Себестоимость · <b>'+esc(costText(cost))+'</b></p>'+
    '<p class="set-hint">Объём контейнера не определяет вес или КБЖУ. Делим поровну, без альтернативных вариантов КБЖУ. Изменение раскладки не меняет меню.</p></section>';
}

function emptyCooking(){
  return {dishes:[],active:null,timers:[],containers:6,work:0,separate:false,parallel:true,planOpen:false,wake:true,storageEat:null,storageFreeze:false};
}
function clampCookNumber(v,min,max,fallback,step=1){
  const n=Number(v);
  return Number.isFinite(n)&&n>=min&&n<=max?Math.round(n/step)*step:fallback;
}
function normalizeCooking(value){
  const out=emptyCooking();
  if(!value||typeof value!=='object')return out;
  out.containers=clampCookNumber(value.containers,1,100,6);
  out.work=boxInt(value.work,0,out.containers,0);
  out.parallel=value.parallel!==false;
  out.planOpen=value.planOpen===true;
  out.separate=value.separate===true;
  out.storageFreeze=value.storageFreeze===true;
  out.wake=value.wake!==false;
  const seen=new Set();
  for(const d of (Array.isArray(value.dishes)?value.dishes:[]).slice(0,30)){
    if(!d||typeof d.id!=='string'||seen.has(d.id)||!d.recipe)continue;
    const r=d.recipe;
    if(typeof r.num!=='string'||typeof r.title!=='string'||!Array.isArray(r.ingredients)||!Array.isArray(r.steps)||!r.kbju||!['k','p','f','c'].every(k=>Number.isFinite(r.kbju[k])))continue;
    const recipe={...timeFields(r),num:r.num,title:r.title,inventory:String(r.inventory||''),notes:String(r.notes||''),portionsBase:clampCookNumber(r.portionsBase,0.5,100,1,0.5),ingredients:r.ingredients.filter(i=>i&&typeof i.n==='string').map(i=>({n:i.n,a:String(i.a||'')})),steps:r.steps.map(String),kbju:{k:r.kbju.k,p:r.kbju.p,f:r.kbju.f,c:r.kbju.c},kbjuNote:String(r.kbjuNote||''),kbjuAlt:r.kbjuAlt&&['k','p','f','c'].every(k=>Number.isFinite(r.kbjuAlt[k]))?{k:r.kbjuAlt.k,p:r.kbjuAlt.p,f:r.kbjuAlt.f,c:r.kbjuAlt.c}:null};
    if(variations.get(r.num)?.has(r.sauceKey))recipe.sauceKey=r.sauceKey;
    else if(variations.has(r.num)){
      const match=verifiedDish(recipe)?.recipe;
      if(match?.sauceKey)recipe.sauceKey=match.sauceKey;
      else if(recipePhotoSignature(recipe)===RECIPE_PHOTOS[r.num]?.signature)recipe.sauceKey=r.num==='О-39'?'cheese':SERVING[r.num].standard;
    }
    seen.add(d.id);
    out.dishes.push({id:d.id,recipe,...dishBoxes(d),
      cursor:Number.isInteger(d.cursor)&&d.cursor>=0&&d.cursor<recipe.steps.length?d.cursor:null,p:portionNumber(d.p,recipe.portionsBase),done:[...new Set((Array.isArray(d.done)?d.done:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<recipe.steps.length))],ingredientsDone:[...new Set((Array.isArray(d.ingredientsDone)?d.ingredientsDone:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<recipe.ingredients.length))]});
  }
  out.storageEat=Number.isInteger(value.storageEat)&&value.storageEat>=0?Math.min(boxCount(out),value.storageEat):null;
  out.active=out.dishes.some(d=>d.id===value.active)?value.active:out.dishes[0]?.id||null;
  const timerIds=new Set();
  for(const t of (Array.isArray(value.timers)?value.timers:[]).slice(0,30)){
    if(!t||typeof t.id!=='string'||timerIds.has(t.id)||!['running','paused','done'].includes(t.status))continue;
    const duration=clampCookNumber(t.duration,1000,86400000,60000);
    const remaining=clampCookNumber(t.remaining,0,duration,duration);
    if(t.status==='running'&&!Number.isFinite(t.endAt))continue;
    timerIds.add(t.id);
    out.timers.push({id:t.id,label:String(t.label||'Таймер').slice(0,120),dishId:seen.has(t.dishId)?t.dishId:null,duration,remaining,status:t.status,endAt:t.status==='running'?t.endAt:null,pendingAlarm:t.status==='done'&&t.pendingAlarm===true});
  }
  return out;
}
function cookingId(){
  return typeof crypto!=='undefined'&&typeof crypto.randomUUID==='function'?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
}
function cookingSnapshot(r){
  return {...timeFields(r),...(r.sauceKey?{sauceKey:r.sauceKey}:{}),num:r.num,title:r.title,inventory:r.inventory||'',notes:r.notes||'',portionsBase:r.portionsBase||1,ingredients:r.ingredients.flatMap(expandIngredient).map(i=>({n:i.n,a:i.a})),steps:r.steps.slice(),kbju:{k:r.kbju.k,p:r.kbju.p,f:r.kbju.f,c:r.kbju.c},kbjuNote:r.kbju.note||'',kbjuAlt:r.kbjuAlt?{k:r.kbjuAlt.k,p:r.kbjuAlt.p,f:r.kbjuAlt.f,c:r.kbjuAlt.c}:null};
}
function addCookingDish(session,r,p,id){
  const existing=session.dishes.find(d=>sameServing(d.recipe,r));
  if(existing){session.active=existing.id;return existing;}
  if(session.dishes.length>=30)return null;
  const dish={id,recipe:cookingSnapshot(r),p:portionNumber(p,r.portionsBase||1),done:[],ingredientsDone:[]};
  Object.assign(dish,dishBoxes(dish));
  session.dishes.push(dish);session.active=id;
  if(session.separate)session.storageEat=null;
  return dish;
}

function cookingTotals(session){
  const total={k:0,p:0,f:0,c:0};
  session.dishes.forEach(d=>Object.keys(total).forEach(k=>total[k]+=d.recipe.kbju[k]*d.p));
  return total;
}
function cookingTimerRemaining(t,now){
  if(t.status==='done')return 0;
  return Math.max(0,t.status==='running'?t.endAt-now:t.remaining);
}
function advanceCookingTimers(session,now){
  const expired=[];
  for(const t of session.timers)if(t.status==='running'&&cookingTimerRemaining(t,now)===0){
    t.status='done';t.remaining=0;t.endAt=null;t.pendingAlarm=true;expired.push(t.label);
  }
  return expired;
}
function newCookingTimer(session,label,ms,dishId,now,id){
  if(session.timers.length>=30||!Number.isFinite(ms)||ms<1000||ms>86400000)return null;
  const t={id,label:String(label||'Таймер').slice(0,120),dishId:session.dishes.some(d=>d.id===dishId)?dishId:null,duration:ms,remaining:ms,endAt:now+ms,status:'running',pendingAlarm:false};
  session.timers.push(t);return t;
}
function pauseCookingTimer(t,now){
  if(t.status!=='running')return;
  t.remaining=cookingTimerRemaining(t,now);t.endAt=null;t.status=t.remaining?'paused':'done';if(!t.remaining)t.pendingAlarm=true;
}
function resumeCookingTimer(t,now){
  if(t.status!=='paused'||t.remaining<=0)return;
  t.endAt=now+t.remaining;t.status='running';
}
function clockCooking(ms){
  const sec=Math.ceil(Math.max(0,ms)/1000);
  const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
  const pad=n=>String(n).padStart(2,'0');
  return (h?pad(h)+':':'')+pad(m)+':'+pad(s);
}
// Save immediately on session interactions and on page exit, rather than losing the last checked step to the debounce.
function saveCooking(){
  clearTimeout(saveTimer);
  try{localStorage.setItem(LS_KEY,JSON.stringify(S));}
  catch(e){toast('Не удалось сохранить прогресс: проверь память браузера');}
}
let cookAudio=null,cookAlarmMedia=null,cookWake=null,cookWakePending=false;
function unlockCookAudio(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!cookAudio||cookAudio.state==='closed')cookAudio=new AC();
    if(cookAudio.state!=='running')cookAudio.resume().catch(()=>{});
  }catch(e){}
}
function ringCookingFallback(){
  try{
    if(!cookAudio||cookAudio.state!=='running')return false;
    const now=cookAudio.currentTime;
    for(let i=0;i<3;i++){
      const osc=cookAudio.createOscillator(),gain=cookAudio.createGain(),at=now+i*0.25;
      osc.frequency.value=880;
      gain.gain.setValueAtTime(0.0001,at);
      gain.gain.exponentialRampToValueAtTime(0.4,at+0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001,at+0.19);
      osc.connect(gain);gain.connect(cookAudio.destination);osc.start(at);osc.stop(at+0.21);
    }
    return true;
  }catch(e){return false;}
}
let cookSoundReady=false,cookAlarmBusy=false,cookAlarmRelease=null;
function setAmbientAudio(){
  try{if(navigator.audioSession){navigator.audioSession.type='ambient';return navigator.audioSession.type==='ambient';}}catch(e){}
  return false;
}
function releaseCookAudio(){
  if(cookAlarmRelease){clearTimeout(cookAlarmRelease);cookAlarmRelease=null;}
  const audio=cookAudio; cookAudio=null;
  try{if(audio&&audio.state!=='closed')audio.close().catch(()=>{});}catch(e){}
  const media=cookAlarmMedia;cookAlarmMedia=null;
  try{if(media){media.pause();media.removeAttribute('src');media.load();}}catch(e){}
  cookAlarmBusy=false;
}
function releaseAudioIfIdle(){
  if(!cookAlarmBusy&&!S.cooking.timers.some(t=>t.status==='running'))releaseCookAudio();
}
function playCookAlarm(){
  setAmbientAudio();cookAlarmBusy=true;
  const finish=()=>{clearTimeout(cookAlarmRelease);cookAlarmRelease=setTimeout(()=>{cookAlarmBusy=false;releaseAudioIfIdle();},1200);};
  if(ringCookingFallback()){finish();return Promise.resolve(true);}
  try{
    if(!cookAlarmMedia){cookAlarmMedia=new window.Audio('./audio/timer.wav');cookAlarmMedia.preload='auto';}
    cookAlarmMedia.pause();cookAlarmMedia.currentTime=0;cookAlarmMedia.muted=false;cookAlarmMedia.volume=1;
    return Promise.resolve(cookAlarmMedia.play()).then(()=>{finish();return true;}).catch(()=>{finish();return false;});
  }catch(e){finish();return Promise.resolve(false);}
}
function prepareCookAlarm(test){
  cookSoundReady=true;
  // No audible playback on timer creation/resume. Ambient Web Audio unlock only when supported.
  if(setAmbientAudio()||test)unlockCookAudio();
  if(test)playCookAlarm().then(ok=>toast(ok?'Проверь, слышен ли сигнал':'Браузер заблокировал звук'));
}
function ringCooking(){
  try{if(navigator.vibrate)navigator.vibrate([250,100,250]);}catch(e){}
  if(!cookSoundReady)return Promise.resolve(false);
  return playCookAlarm();
}
function wantCookWake(){
  return currentView()==='cook'&&S.cooking.wake&&S.cooking.dishes.length>0&&document.visibilityState==='visible';
}
async function syncCookWake(){
  const wanted=wantCookWake();
  if(!wanted){
    if(cookWake){const w=cookWake;cookWake=null;try{await w.release();}catch(e){}}
    return;
  }
  if(!navigator.wakeLock||cookWake||cookWakePending)return;
  cookWakePending=true;
  try{
    const w=await navigator.wakeLock.request('screen');
    if(!wantCookWake()){await w.release();return;}
    cookWake=w;
    w.addEventListener('release',()=>{if(cookWake===w)cookWake=null;updateCookWakeStatus();});
  }catch(e){}finally{cookWakePending=false;updateCookWakeStatus();}
}
function updateCookWakeStatus(){
  const status=$('#cookWakeStatus');
  if(status)status.textContent=!S.cooking.wake?'Удержание выключено':cookWake&&!cookWake.released?'Экран удерживается':navigator.wakeLock?'Удержание неактивно; нажми «Включить» ещё раз при необходимости':'Браузер не поддерживает удержание экрана';
}
function cookingBtn(action,label,cls='btn-ghost',attrs=''){
  return '<button type="button" class="btn '+cls+'" data-action="cook-'+action+'" '+attrs+'>'+label+'</button>';
}
function renderCookPicker(q=''){
  const wrap=$('#cookPickerList');if(!wrap)return;
  q=q.trim().toLowerCase();
  const items=allowedRecipes().filter(r=>!q||(r.title+' '+r.num+' '+r.ingredients.map(i=>i.n).join(' ')).toLowerCase().includes(q));
  items.sort((a,b)=>Number(!!S.fav[b.num])-Number(!!S.fav[a.num]));
  wrap.innerHTML=items.map(r=>{
    const added=S.cooking.dishes.some(d=>sameServing(d.recipe,r));
    return '<div class="cook-picker-row"><div><b>'+esc(r.title)+'</b><small>'+esc(r.num)+' · '+esc(r.timeText)+'</small></div>'+cookingBtn('pick',added?'Открыть':'Добавить','btn-soft','data-num="'+esc(r.num)+'"')+'</div>';
  }).join('')||'<p class="set-hint">Ничего не найдено</p>';
}
function openCookPicker(){
  openModal('<div class="panel small"><div class="panel-head"><div class="htxt"><div class="panel-title">Добавить блюдо</div><div class="panel-sub">Избранное в начале списка</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div><div class="panel-body cook-picker"><input id="cookRecipeSearch" class="inp" type="search" placeholder="Поиск блюда"><div id="cookPickerList"></div></div></div>',{center:true});
  renderCookPicker();
}
function pickCookingDish(num,fromRecipe=false){
  const current=S.cooking.dishes.find(d=>sameServing(d.recipe,modalDish(num)));
  if(current){S.cooking.active=current.id;saveCooking();closeAllModals();go('cook');return;}
  const r=modalDish(num);if(!r)return;
  if(recipeExcluded(r).length){toast('Рецепт содержит исключённые продукты');return;}
  const p=MODAL_PORT&&MODAL_PORT.num===num&&MROOT.querySelector('.panel[data-recipe="'+num+'"]')?MODAL_PORT.p:r.portionsBase||1;
  if(fromRecipe){
    if(!addCookingDish(S.cooking,r,p,cookingId())){toast('Не больше 30 блюд в одной сессии');return;}
    unlockCookAudio();saveCooking();closeAllModals();go('cook');return;
  }
  openModal('<div class="panel small"><div class="panel-head"><div class="htxt"><div class="panel-title">'+esc(r.title)+'</div><div class="panel-sub">Сколько расчётных порций готовишь?</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div><div class="panel-body cook-picker"><label class="ed-l" for="cookPickPortions">Порций (можно дробное число)</label><input id="cookPickPortions" class="inp" type="number" min="0.5" max="100" step="any" data-num="'+esc(num)+'" value="'+p+'"><div id="cookPickScale">'+sauceLine(r,'picker')+timePreview(r,p)+weightControlHTML(r,p,'picker')+meatHintHTML(r,p)+'</div></div><div class="panel-foot">'+cookingBtn('add','Добавить в готовку','btn-primary','data-num="'+esc(num)+'"')+'</div></div>',{center:true});
}
// The cursor is independent of the checklist. Going back never clears a tick.
function focusIndex(d){
  const n=d.recipe.steps.length;
  if(Number.isInteger(d.cursor)&&d.cursor>=0&&d.cursor<n)return d.cursor;
  const todo=d.recipe.steps.findIndex((_,i)=>!d.done.includes(i));
  return todo<0?n:todo;
}
function focusStepHTML(d){
  const r=d.recipe,i=focusIndex(d),n=r.steps.length,attrs='data-id="'+esc(d.id)+'"';
  const prev=i?cookingBtn('prev','Назад','btn-ghost',attrs):'';
  if(i>=n){
    return '<div class="focus-kicker">'+I('check',16)+' Все шаги выполнены</div><div class="focus-controls">'+prev+
      cookingBtn('boxes','Контейнеры','btn-soft')+'</div>';
  }
  const scaled=scaledRecipeInstructions(r,d.p);
  return '<div class="focus-head"><b>Шаг '+(i+1)+' из '+n+(d.done.includes(i)?' · выполнен':'')+'</b>'+
    cookingBtn('timer-form',I('clock',16)+' Таймер','btn-ghost','data-dish="'+esc(d.id)+'" data-step="'+i+'"')+'</div>'+
    stepPhase(r,i)+'<p class="focus-text">'+esc(scaled.steps[i])+'</p>'+
    '<div class="focus-controls">'+prev+cookingBtn('next',d.done.includes(i)?'Дальше':i===n-1?'Готово':'Готово, дальше','btn-primary',attrs)+'</div>';
}
function refreshFocus(c,d){
  if(d.id!==c.active)return;
  const wrap=$('#currentStep');
  if(wrap)wrap.innerHTML=focusStepHTML(d);
  const label=$('#allStepCount');
  if(label)label.textContent=d.done.length+' / '+d.recipe.steps.length;
}

function renderCooking(){
  const wrap=$('#cookContent');if(!wrap)return;
  const c=S.cooking,d=c.dishes.find(d=>d.id===c.active)||c.dishes[0];
  const count=c.dishes.length;
  const head='<div class="cook-toolbar">'+cookingBtn('picker',I('plus',15)+'Добавить блюдо','btn-primary')+'<button class="btn btn-ghost" data-action="go" data-view="menu">Из меню</button>'+(count?cookingBtn('buy','В покупки')+cookingBtn('finish',I('check',15)+'Завершить','btn-soft'):'')+'</div>';
  const timers='<section class="cook-box" id="cookTimerSection"><div class="cook-section-head"><h2>Таймеры</h2>'+cookingBtn('timer-form',I('plus',14)+'Таймер','btn-soft')+'</div><div id="cookTimerList">'+timerListHTML()+'</div><p class="set-hint">Сигнал только при завершении или проверке звука; после перезапуска приложения для звука может потребоваться новое нажатие. При сворачивании или блокировке телефона звуковое оповещение не гарантируется. Если таймер закончился в фоне, уведомление появится при возвращении.</p>'+cookingBtn('sound-test',I('clock',14)+' Проверить звук','btn-ghost')+'</section>';
  if(!d){
    wrap.removeAttribute('data-active');
    wrap.innerHTML=head+'<div class="empty cook-empty"><div class="big">🍳</div><div class="t serif">Что готовим?</div><p>Добавь несколько блюд. Шаги, порции и таймеры сохраняются независимо от меню и избранного.</p></div>'+timers;
    updateCookingTimers();return;
  }
  const r=d.recipe,scale=d.p/r.portionsBase,scaled=scaledRecipeInstructions(r,d.p);
  const tabs='<div class="cook-tabs" id="cookDishTabs" aria-label="Блюда в готовке">'+c.dishes.map(x=>'<button class="cook-tab'+(x.id===d.id?' on':'')+'" data-action="cook-select" data-id="'+esc(x.id)+'" aria-pressed="'+(x.id===d.id)+'"><b>'+esc(variantTitle(x.recipe))+'</b><small>'+quantityNumber(x.p)+' порц. · '+x.done.length+'/'+x.recipe.steps.length+' шагов</small></button>').join('')+'</div>';
  const ingredients=r.ingredients.map((i,j)=>{
    const done=d.ingredientsDone.includes(j);
    const prod=ingredientStockName(i.n);
    return '<label class="cook-ing'+(done?' done':'')+'"><input type="checkbox" data-cook-field="ingredient" data-id="'+esc(d.id)+'" data-index="'+j+'"'+(done?' checked':'')+'><span>'+esc(i.n)+(prod?stockDot(prod):'')+'</span><b>'+esc(cookingScaledAmount(i.a,scale))+'</b></label>';
  }).join('');
  const steps=scaled.steps.map((s,j)=>stepPhase(r,j)+'<div class="cook-step'+(d.done.includes(j)?' done':'')+'"><label><input type="checkbox" data-cook-field="step" data-id="'+esc(d.id)+'" data-index="'+j+'"'+(d.done.includes(j)?' checked':'')+'><span><b>'+ (j+1)+'.</b> '+esc(s)+'</span></label>'+cookingBtn('timer-form',I('clock',15)+' Таймер','btn-ghost','data-dish="'+esc(d.id)+'" data-step="'+j+'"')+'</div>').join('');
  // Preserve open controls on a redraw, but do not carry dish-specific panels over to a different dish.
  const scopes=new Set([...wrap.querySelectorAll('details[id][open]')].map(x=>x.id));
  const same=wrap.dataset.active===d.id;
  wrap.dataset.active=d.id;
  const cap=capacityHTML(r,d.p),alert=/capacity-warn|capacity-danger|pkg-hint/.test(cap);
  const portion='<label class="cook-port">Порций <input type="number" inputmode="decimal" min="0.5" max="100" step="any" data-cook-field="portions" data-id="'+esc(d.id)+'" value="'+d.p+'"></label>';
  const settings=portion+weightControlHTML(r,d.p,'cook',d.id)+'<p class="set-hint">'+esc(r.inventory)+'</p>'+timingHTML(r,d.p)+
    (alert?'':cap)+packHintsHTML(r,d.p)+costDetailHTML(r,d.p)+
    '<p class="set-hint">КБЖУ на весь объём: '+macros(Object.fromEntries(Object.entries(r.kbju).map(([k,v])=>[k,v*d.p])))+(r.kbjuNote?' · '+esc(r.kbjuNote):'')+'</p>';
  const accord=(id,title,body)=>'<details class="fold" id="'+id+'"'+(scopes.has(id)&&same?' open':'')+'><summary>'+title+'</summary>'+body+'</details>';
  wrap.innerHTML=(count>1?tabs:'')+'<div class="cook-layout"><div><section class="cook-box focus-dish" id="cookCurrent">'+
    '<div class="cook-section-head"><h2>'+esc(r.title)+'</h2>'+cookingBtn('remove',I('x',15),'btn-ghost','data-id="'+esc(d.id)+'" aria-label="Убрать блюдо"')+'</div>'+
    (r.sauceKey?'<p class="set-hint">'+esc(variantName(r))+'</p>':'')+timePreview(r,d.p)+productWarning57(r)+conflictHTML(r)+(alert?cap:'')+(scaled.warning?'<p class="set-hint quantity-hint">'+esc(scaled.warning)+'</p>':'')+
    accord('cookPortions',quantityNumber(d.p)+' порц. · Вес и посуда',settings)+
    accord('cookIngredients','Ингредиенты · '+r.ingredients.length,ingredients+recipeSubstitutionHTML(r))+
    '<div id="currentStep" aria-live="polite">'+focusStepHTML(d)+'</div>'+
    accord('cookSteps','Все шаги <span id="allStepCount">'+d.done.length+' / '+r.steps.length+'</span>',steps)+
    accord('cookAdvice','Советы и хранение',(r.notes?'<div class="notes-box">'+esc(scaled.notes)+'</div>':'')+storageHTML(r))+
    '</section>'+head+planHTML(c)+'</div><aside>'+timers+
    '<details class="section-fold" id="cookBoxes"'+(scopes.has('cookBoxes')?' open':'')+'><summary>Контейнеры и хранение</summary>'+boxesHTML(c)+storagePlanHTML(c)+'</details>'+
    '<section class="cook-box"><label class="cook-wake"><input type="checkbox" data-cook-field="wake"'+(c.wake?' checked':'')+'> Не выключать экран</label><p class="set-hint" id="cookWakeStatus"></p>'+cookingBtn('wake','Включить удержание','btn-ghost')+'</section></aside></div>';
  if(count>1){
    const row=$('#cookDishTabs'),tab=row.querySelector('.on');
    if(tab)row.scrollLeft=tab.offsetLeft-row.offsetLeft;
  }
  updateCookWakeStatus();updateCookingTimers();
}
function timerListHTML(){
  const ts=S.cooking.timers,now=Date.now();
  return ts.map(t=>{
    const id=esc(t.id),label=esc(t.label);
    return '<div class="cook-timer'+(t.status==='done'?' expired':'')+'"><div class="cook-timer-label">'+label+'</div><div class="cook-clock" data-timer-clock="'+id+'">'+clockCooking(cookingTimerRemaining(t,now))+'</div><div class="cook-timer-actions">'+(t.status==='running'?cookingBtn('timer-pause','Пауза','btn-ghost','data-id="'+id+'"'):t.status==='paused'?cookingBtn('timer-resume','Продолжить','btn-soft','data-id="'+id+'"'):'<span class="cook-done">Время вышло</span>')+cookingBtn('timer-restart','Заново','btn-ghost','data-id="'+id+'"')+cookingBtn('timer-remove',I('x',15),'btn-ghost','data-id="'+id+'" aria-label="Удалить таймер"')+'</div></div>';
  }).join('')||'<p class="set-hint">Нет таймеров. Добавь свой или нажми «Таймер» возле шага.</p>';
}
function renderCookTimers(){
  const el=$('#cookTimerList');if(el)el.innerHTML=timerListHTML();
}
function updateCookingTimers(){
  const c=S.cooking;
  const expired=advanceCookingTimers(c,Date.now());
  if(expired.length){saveCooking();renderCookTimers();}
  const pending=c.timers.filter(t=>t.status==='done'&&t.pendingAlarm);
  if(pending.length&&document.visibilityState==='visible'){
    pending.forEach(t=>{t.pendingAlarm=false;});
    saveCooking();
    ringCooking();
    toast(pending.length===1?'Таймер завершён':'Таймеры завершены');
  }
  releaseAudioIfIdle();
  const byId=new Map(c.timers.map(t=>[t.id,t]));
  for(const el of $$('[data-timer-clock]')){
    const t=byId.get(el.dataset.timerClock);
    if(t)el.textContent=clockCooking(cookingTimerRemaining(t,Date.now()));
  }
  const dock=$('#cookDock'),timerBtn=$('#cookDockTimer');
  const overview=$('#cookOverview');if(overview)overview.hidden=c.dishes.length<2;
  const switcher=dock?.querySelector('[data-target="dishes"]');
  if(switcher)switcher.hidden=c.dishes.length<2;
  if(dock)dock.classList.toggle('single',c.dishes.length===1);
  if(dock) dock.hidden=currentView()!=='cook'||(!c.dishes.length&&!c.timers.length);
  if(timerBtn){
    const running=c.timers.filter(t=>t.status==='running');
    const expired=c.timers.filter(t=>t.status==='done').length;
    const soon=running.length?Math.min(...running.map(t=>cookingTimerRemaining(t,Date.now()))):null;
    const label=expired?'Готово':soon!==null?clockCooking(soon):'';
    for(const n of $$('nav [data-view="cook"],#bottomNav [data-view="cook"]')){
      const timer=n.querySelector('.nav-timer');
      if(!label){timer?.remove();continue;}
      const tag=timer||document.createElement('span');
      if(!timer){tag.className='nav-timer';n.appendChild(tag);}
      if(tag.textContent!==label)tag.textContent=label;
    }
    timerBtn.textContent='Таймеры'+(label?' · '+label:'');
  }
}
function openCookTimer(dishId,step){
  const d=S.cooking.dishes.find(x=>x.id===dishId);
  const label=d?variantTitle(d.recipe)+(Number.isInteger(step)?' - шаг '+(step+1):''):'Таймер';
  openModal('<div class="panel small"><div class="panel-head"><div class="htxt"><div class="panel-title">Новый таймер</div><div class="panel-sub">Задай время самостоятельно</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div><div class="panel-body cook-picker"><label class="ed-l" for="cookTimerLabel">Название</label><input class="inp" id="cookTimerLabel" maxlength="120" value="'+esc(label)+'"><div class="cook-time-input"><label>Минуты<input class="inp" id="cookTimerMinutes" type="number" min="0" max="1440" step="1" value="10"></label><label>Секунды<input class="inp" id="cookTimerSeconds" type="number" min="0" max="59" step="1" value="0"></label></div><div class="cook-toolbar">'+[1,3,5,10,15,20,30,45,60].map(n=>cookingBtn('timer-preset',n+' мин','btn-ghost','data-min="'+n+'"')).join('')+'</div></div><div class="panel-foot">'+cookingBtn('timer-start','Запустить','btn-primary','data-dish="'+esc(d?.id||'')+'"')+'</div></div>',{center:true});
}
function changeCookingField(t){
  const c=S.cooking,d=c.dishes.find(d=>d.id===t.dataset.id),key=t.dataset.cookField;
  if(['containers','work','boxes','boxWork','separate'].includes(key)){changeBoxes(c,d,key,t);return;}
  if(key==='parallel'){c.parallel=t.checked;saveCooking();renderCooking();return;}
  if(key==='wake'){c.wake=t.checked;saveCooking();syncCookWake();updateCookWakeStatus();return;}
  if(key==='storageEat'){const n=t.value===''?null:Number(t.value);if(n!==null&&(!Number.isInteger(n)||n<0||n>boxCount(c))){toast('Укажи число от 0 до '+boxCount(c));renderCooking();return;}c.storageEat=n;
  }else if(key==='storageFreeze'){c.storageFreeze=t.checked;
  }else if(d&&key==='portions'){
    const p=portionNumber(t.value);
    if(!Number.isFinite(p)){t.value=d.p;toast('Укажи от 0,5 до 100 порций');return;}
    if(p!==d.p&&(d.ingredientsDone.length||d.done.length)&&!confirm('Изменить объём и сбросить отметки ингредиентов и шагов?')){renderCooking();return;}
    if(p!==d.p){d.ingredientsDone=[];d.done=[];d.cursor=null;}d.p=p;
  }else if(d&&(key==='step'||key==='ingredient')){
    const i=Number(t.dataset.index),limit=key==='step'?d.recipe.steps.length:d.recipe.ingredients.length;
    if(!Number.isInteger(i)||i<0||i>=limit)return;
    const field=key==='step'?'done':'ingredientsDone';
    d[field]=t.checked?[...new Set([...d[field],i])]:d[field].filter(x=>x!==i);
    // Keep scroll position and keyboard focus while checking off steps.
    if(key==='step'){
      d.cursor=null;refreshFocus(c,d);
      for(const x of $$('[data-cook-field="step"]'))if(x.dataset.id===d.id&&x.dataset.index===t.dataset.index){
        x.checked=t.checked;x.closest('.cook-step')?.classList.toggle('done',t.checked);
      }
      const counter=$('#planProgress');if(counter)counter.textContent=planProgress(c);
    }else t.closest('.cook-ing')?.classList.toggle('done',t.checked);
    const tab=$$('.cook-tab').find(x=>x.dataset.id===d.id);
    if(tab)tab.querySelector('small').textContent=quantityNumber(d.p)+' порц. · '+d.done.length+'/'+d.recipe.steps.length+' шагов';
    saveCooking();return;
  }else return;
  saveCooking();renderCooking();
}
function handleCookingAction(a,el){
  const c=S.cooking,id=el.dataset.id,t=c.timers.find(x=>x.id===id);
  if(a==='cook-boxes'){
    const boxes=$('#cookBoxes');if(boxes){boxes.open=true;boxes.scrollIntoView({block:'start'});}return;
  }
  if(a==='cook-next'||a==='cook-prev'){
    const d=c.dishes.find(x=>x.id===id);if(!d||d.id!==c.active)return;
    const i=focusIndex(d);
    if(!tapGuard(a+':'+id))return;
    if(a==='cook-prev')d.cursor=Math.max(0,i-1);
    else{
      if(!d.done.includes(i))d.done.push(i);
      const next=d.recipe.steps.findIndex((_,j)=>j>i&&!d.done.includes(j));
      d.cursor=next<0?null:next;
    }
    saveCooking();renderCooking();
    const step=$('#currentStep');
    const rect=step?.getBoundingClientRect();
    const bottom=$('.bottomnav')?.getBoundingClientRect().top||innerHeight;
    if(rect&&(rect.top<$('.topbar').getBoundingClientRect().bottom||rect.bottom>bottom))step.scrollIntoView({block:'start'});
    return;
  }
  if(a==='cook-buy'){openCookingShop();return;}
  if(a==='cook-overview'){
    if(!c.planOpen){c.planOpen=true;saveCooking();renderCooking();}
    $('.plan-box')?.scrollIntoView({block:'start'});return;
  }
  if(a==='cook-plan'){c.planOpen=!c.planOpen;saveCooking();renderCooking();return;}
  if(a==='cook-plan-dish'){c.active=id;saveCooking();renderCooking();$('#cookDishTabs')?.scrollIntoView({block:'start'});return;}
  if(a==='cook-pick'){pickCookingDish(el.dataset.num,!!el.closest('.panel[data-recipe]'));return;}
  if(a==='cook-picker'){openCookPicker();return;}
  if(a==='cook-sound-test'){prepareCookAlarm(true);return;}
  if(a==='cook-jump'){
    const dest=el.dataset.target==='timers'?$('#cookTimerSection'):$('#cookDishTabs')||$('#cookCurrent');
    if(dest)dest.scrollIntoView({block:'start',behavior:'smooth'});else openCookPicker();return;
  }
  if(a==='cook-add'){
    const r=REC_BY_NUM[el.dataset.num],inp=$('#cookPickPortions'),p=portionNumber(inp?.value);
    if(!r||!Number.isFinite(p)){toast('Укажи от 0,5 до 100 порций');return;}
    if(recipeExcluded(r).length){toast('Рецепт содержит исключённые продукты');return;}
    if(!addCookingDish(c,r,p,cookingId())){toast('Не больше 30 блюд в одной сессии');return;}
    unlockCookAudio();saveCooking();closeAllModals();go('cook');return;
  }
  if(a==='cook-select'){if(c.dishes.some(d=>d.id===id)){c.active=id;saveCooking();renderCooking();}return;}
  if(a==='cook-remove'){
    const d=c.dishes.find(d=>d.id===id);if(!d)return;
    if(!confirm('Убрать «'+variantTitle(d.recipe)+'» из готовки? Его таймеры также будут удалены.'))return;
    c.dishes=c.dishes.filter(x=>x.id!==id);c.timers=c.timers.filter(t=>t.dishId!==id);
    if(c.separate)c.storageEat=null;
    if(c.active===id)c.active=c.dishes[0]?.id||null;
    saveCooking();renderAll();return;
  }
  if(a==='cook-finish'){
    const ready=c.dishes.filter(d=>d.recipe.steps.length>0&&d.done.length===d.recipe.steps.length);
    if(!confirm('Завершить сессию и удалить её шаги и таймеры?'+(ready.length<c.dishes.length?' Есть незавершённые блюда.':'')))return;
    if(ready.length&&confirm('Отметить '+ready.length+' завершённых блюд как приготовленные?')){
      for(const d of ready)if(REC_BY_NUM[d.recipe.num]){
        const n=d.recipe.num;S.cooked[n]=(S.cooked[n]||0)+1;S.cookLog.push({n,d:todayISO()});
      }
    }
    S.cooking=emptyCooking();saveCooking();renderAll();toast('Сессия завершена');return;
  }
  if(a==='cook-wake'){c.wake=true;unlockCookAudio();saveCooking();syncCookWake();renderCooking();return;}
  if(a==='cook-timer-form'){openCookTimer(el.dataset.dish||c.active,el.dataset.step===undefined?undefined:Number(el.dataset.step));return;}
  if(a==='cook-timer-preset'){$('#cookTimerMinutes').value=el.dataset.min;$('#cookTimerSeconds').value=0;return;}
  if(a==='cook-timer-start'){
    const m=Number($('#cookTimerMinutes').value),s=Number($('#cookTimerSeconds').value);
    if(!Number.isInteger(m)||!Number.isInteger(s)||m<0||s<0||s>59||m*60+s<1||m*60+s>86400){toast('Укажи время от 1 секунды до 24 часов');return;}
    if(!newCookingTimer(c,$('#cookTimerLabel').value.trim(),(m*60+s)*1000,el.dataset.dish,Date.now(),cookingId())){toast('Не больше 30 таймеров');return;}
    prepareCookAlarm(false);
    saveCooking();closeModal();renderCookTimers();updateCookingTimers();return;
  }
  if(!t)return;
  if(a==='cook-timer-pause')pauseCookingTimer(t,Date.now());
  else if(a==='cook-timer-resume'){resumeCookingTimer(t,Date.now());if(t.status==='running')prepareCookAlarm(false);}
  else if(a==='cook-timer-restart'){t.remaining=t.duration;t.endAt=Date.now()+t.duration;t.status='running';t.pendingAlarm=false;prepareCookAlarm(false);}
  else if(a==='cook-timer-remove')c.timers=c.timers.filter(x=>x.id!==id);
  else return;
  saveCooking();renderCookTimers();updateCookingTimers();
}
document.addEventListener('visibilitychange',()=>{syncCookWake();updateCookingTimers();});
window.addEventListener('pagehide',()=>{if(S.cooking.dishes.length||S.cooking.timers.length)saveCooking();releaseCookAudio();cookSoundReady=false;});
setInterval(updateCookingTimers,500);

/* ---------- рендер всех видов ---------- */
function renderAll(){
  rebuildIndexes();
  renderBrand();
  renderNav();
  const v = currentView();
  $('#addRecipeBtn').hidden=v!=='recipes';
  $$('.view').forEach(x => x.classList.remove('active'));
  const el = $('#view-' + v);
  if(el) el.classList.add('active');
  if(v === 'recipes') renderRecipes();
  if(v === 'menu') renderMenu();
  if(v === 'shop') renderShop();
  if(v === 'stock') renderStock();
  if(v === 'cook') renderCooking();
  syncCookWake();
  updateCookingTimers();
}
window.addEventListener('hashchange', () => { closeAllModals(); renderAll(); window.scrollTo(0,0); });

/* статичные подписи кнопок */
$('#filtersBtn').innerHTML=I('filter',18);
$('#filters').addEventListener('toggle',()=>$('#filtersBtn').setAttribute('aria-expanded',String($('#filters').open)));
$('#searchIcon').innerHTML=I('search',17);
$('[data-mode="list"]').innerHTML=I('rows',18);
$('[data-mode="tiles"]').innerHTML=I('grid',18);
$('#tipsIco').innerHTML = I('info',17);
$('#setIco').innerHTML = I('settings',17);
$('#addRecipeBtn').innerHTML = I('plus',17);
$('#randomBtn').innerHTML = I('dice',15) + 'Что приготовить?';

applyTheme();
renderAll();

/* ---------- PWA: service worker (офлайн-режим) ---------- */
if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')){
  window.addEventListener('load', function(){ navigator.serviceWorker.register('./sw.js'); });
}
