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
const APP_VERSION = '5.2.1';
const RECIPE_PHOTOS = Object.freeze({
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
    "signature": "9c140fe7"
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
    "signature": "f953d476"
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
  }
});
const DAY_IDS = DATA.days.map(d => d[0]);
const DAY_NAMES = DATA.days.map(d => d[1]);
const SLOT_IDS = DATA.slots.map(s => s[0]);
const SLOT_NAMES = DATA.slots.map(s => s[1]);

/* ---------- состояние ---------- */
const LS_KEY = 'cookbook-artem-v3';
function defaultState(){
  return {
    fav:{}, cooked:{}, stock:{}, menu:{}, shopCustom:[], shopExtra:[], shopDone:{}, openDays:{}, shopHide:{}, skipStock:true, stockFilter:'all', customStock:[], cookLog:[],
    settings:{availSort:false, name:'', theme:'light', breakfastMode:'mixed', sharedDays:[], photoMode:'both'},
    recipes:null, customBooks:[], deletedNums:[], targets:null, seedVersion:null, cooking:emptyCooking()
  };
}
function migrateState(d){
  d.cooking=normalizeCooking(d.cooking);
  d.settings = Object.assign({availSort:false, name:'', theme:'light', breakfastMode:'mixed', sharedDays:[], photoMode:'both'}, d.settings || {});
  if(!['mixed','classic','smooth'].includes(d.settings.breakfastMode)) d.settings.breakfastMode = 'mixed';
  if(!Array.isArray(d.settings.sharedDays)) d.settings.sharedDays = [];
  if(d.settings.theme !== 'dark') d.settings.theme = 'light';
  if(!['both','detail','off'].includes(d.settings.photoMode)) d.settings.photoMode='both';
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
        const twin = out.find(x => x.t === e.t && (x.t === 'c' ? x.name === e.name : x.n === e.n));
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
    target.p = Math.min(8, Math.round(((target.p||1) + (extra.p||1)) * 2) / 2);
    target.own = Math.min(target.p, personal);
  }
  return target;
}
/* подтянуть обновления сборника: новые карточки добавляем, неизменённые -
   берём свежую версию, правленные пользователем не трогаем */
function mergeSeed(d){
  if(d.seedVersion === SEED.version) return d;
  if(!d.recipes){ d.seedVersion = SEED.version; return d; }
  const seedById = {};
  SEED.recipes.forEach(r => { seedById[r.num] = r; });
  const del = new Set(d.deletedNums || []);
  SEED.recipes.forEach(r => {
    if(del.has(r.num)) return;
    if(!d.recipes.some(x => x.num === r.num)) d.recipes.push(JSON.parse(JSON.stringify(r)));
  });
  d.recipes = d.recipes.map(r => {
    const s = seedById[r.num];
    if(!s || r.custom) return r;
    return JSON.parse(JSON.stringify(s));
  });
  d.seedVersion = SEED.version;
  return d;
}
let S = loadState();
function loadState(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(!raw) return defaultState();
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
  RECIPES = S.recipes ? S.recipes : SEED.recipes.slice();
  REC_BY_NUM = {};
  RECIPES.forEach(r => { REC_BY_NUM[r.num] = r; });
  BOOKS = SEED.books.slice();
  (S.customBooks || []).forEach(cb => { if(cb && cb.id && !BOOKS.some(b => b.id === cb.id)) BOOKS.push(cb); });
  BOOK = {};
  BOOKS.forEach(b => { BOOK[b.id] = b; });
  BOOK_SHORT = {zav:'Завтраки', osn:'Основные', paket:'Пакетная', garn:'Гарниры', myaso:'Мясо', des:'Десерты'};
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
  $('#brandSub').innerHTML = esc(name || 'Мой рацион') + NBSP + '·' + NBSP + 'издание ' + esc(APP_VERSION);
  document.title = name ? ('Кулинарная книга ' + name) : 'Мой рацион';
}

/* ---------- фильтры (не сохраняются) ---------- */
const F = {book:'all', tags:new Set(), time:'any', q:'', fav:false, sort:'def', quick:''};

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
  const items = computeShop();
  return items.reduce((n,it)=> n + (S.shopDone[it.key] ? 0 : 1), 0);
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
function stockCatalog(){
  const referenced=new Set(RECIPES.flatMap(r=>(r.ingredients||[]).flatMap(expandIngredient).map(i=>ingredientStockName(i.n))));
  const base=DATA.stock.concat((DATA.legacyStock||[]).filter(p=>referenced.has(p.name)));
  const seen=new Set(base.map(p=>p.name.toLowerCase()));
  return base.concat((S.customStock||[]).filter(n=>!seen.has(n.toLowerCase())).map(n=>({name:n,cat:'Мои продукты',pack:'',freq:''})));
}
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
function filtered(){
  let list = RECIPES.filter(r => {
    if(F.quick==='stock' && availInfo(r).missing!==0) return false;
    if(F.quick==='almost' && (availInfo(r).missing>2 || availInfo(r).unlinked.length)) return false;
    if(F.fav && !S.fav[r.num]) return false;
    if(F.book !== 'all' && r.book !== F.book) return false;
    if(F.time !== 'any' && r.timeTotal > +F.time) return false;
    if(F.tags.size){ for(const t of F.tags){ if(!r.tags.includes(t)) return false; } }
    if(F.q){
      const q = F.q.toLowerCase();
      const hay = (r.title + ' ' + r.intro + ' ' + r.tags.join(' ') + ' ' + r.ingredients.map(i => i.n + ' ' + i.a).join(' ')).toLowerCase();
      if(hay.indexOf(q) === -1) return false;
    }
    return true;
  });
  switch(F.sort){
    case 'time': list.sort((a,b) => (a.timeTotal||0) - (b.timeTotal||0)); break;
    case 'kcal': list.sort((a,b) => (a.kbju.k||0) - (b.kbju.k||0)); break;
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
  const counts = {all: RECIPES.length};
  BOOKS.forEach(b => { counts[b.id] = RECIPES.filter(r => r.book === b.id).length; });
  const favCnt = Object.keys(S.fav).filter(n => REC_BY_NUM[n]).length;
  let h = chip('all', 'Все книги', counts.all, null);
  h += '<button class="bchip favchip'+(F.fav?' active':'')+'" data-action="fav-filter">'+I('heart',13)+'Избранное<span class="n">'+favCnt+'</span></button>';
  BOOKS.forEach(b => { h += chip(b.id, BOOK_SHORT[b.id] || b.title, counts[b.id] || 0, b.color); });
  $('#bookChips').innerHTML = h;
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
  const list=recipeSubstitutions(r);if(!list.length)return '';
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
  if(mode==='off'||(place==='thumb'&&mode!=='both'))return '';
  const info=Object.prototype.hasOwnProperty.call(RECIPE_PHOTOS,r.num)?RECIPE_PHOTOS[r.num]:null;
  if(!info||!Array.isArray(r.ingredients)||!Array.isArray(r.steps)||recipePhotoSignature(r)!==info.signature)return '';
  const img='<img class="recipe-photo-img" src="'+esc(info.file+'?v='+info.rev)+'" width="480" height="480" loading="lazy" decoding="async" alt="Иллюстрация подачи: '+esc(r.title)+'">';
  if(place==='thumb')return '<span class="recipe-photo recipe-thumb">'+img+'</span>';
  return '<figure class="recipe-photo recipe-detail-photo">'+img+'<figcaption>Иллюстрация подачи · сгенерировано</figcaption></figure>';
}
document.addEventListener('error',e=>{
  const img=e.target;
  if(img&&img.classList&&img.classList.contains('recipe-photo-img')){
    const wrap=img.closest('.recipe-photo');
    if(wrap){const card=wrap.closest('.card-photo-row');wrap.remove();if(card)card.classList.remove('has-photo');}
  }
},true);
function cardHTML(r){
  const b = BOOK[r.book] || {color:'var(--terra)', bg:'var(--terra-soft)'};
  const fav = !!S.fav[r.num];
  const cooked = S.cooked[r.num] || 0;
  const photo=recipePhoto(r,'thumb');
  const tags = r.tags.slice(0,3).map(t => '<span class="minitag">'+esc(t)+'</span>').join('') + (r.tags.length>3 ? '<span class="minitag">+'+(r.tags.length-3)+'</span>' : '');
  return '<article class="card" style="--book-color:'+b.color+'" data-action="open" data-num="'+r.num+'">' +
    '<div class="card-in">' +
      '<div class="card-head">' +
        '<span class="bookchip" style="color:'+b.color+';background:'+b.bg+'"><span class="dot"></span>'+esc(BOOK_SHORT[r.book] || 'Книга')+'</span>' +
        '<span class="card-num">'+r.num+'</span><span class="spacer"></span>' +
        '<button class="favbtn'+(fav?' on':'')+'" data-action="fav" data-num="'+r.num+'" aria-label="В избранное">'+I('heart',16)+'</button>' +
      '</div>' +
      '<div class="card-photo-row'+(photo?' has-photo':'')+'">'+photo+'<div class="card-photo-text">'+
        '<h3 class="card-title">'+esc(r.title)+'</h3>' +
        '<p class="card-intro">'+esc(r.intro)+'</p>' +
      '</div></div>' +
      '<div class="meta">' +
        '<span>'+I('clock',13)+r.timeTotal+NBSP+'мин</span>' +
        '<span>'+I('users',13)+esc(shortPortions(r.portionsText))+'</span>' +
        (cooked ? '<span class="cooked-badge">'+I('chef',12)+'готовил'+NBSP+cooked+'</span>' : '') +
      '</div>' +
      kbjuLine(r.kbju, true) +
      (tags ? '<div class="tagrow">'+tags+'</div>' : '') +
    '</div>' +
    '<div class="card-foot">' + availHTML(r) +
      '<span class="foot-actions">' +
        '<button class="fab" data-action="cook-pick" data-num="'+esc(r.num)+'" aria-label="Добавить в готовку" title="Добавить в готовку">'+I('chef',16)+'</button>' +
        '<button class="fab" data-action="to-shop" data-num="'+r.num+'" aria-label="В список покупок">'+I('cart',15)+'</button>' +
      '</span>' +
    '</div>' +
  '</article>';
}
function shortPortions(p){
  let s = String(p).replace(/\s*\([^)]*\)/g, '').replace(' порции','').replace(' порций','').replace(' порция','').replace(' гарнира','').replace(' белка','').trim();
  return s.length > 16 ? s.replace(/[^0-9-].*$/, '').trim() : s;
}
function renderRecipes(){
  renderBookChips(); renderTagChips();
  const count=F.tags.size+Number(F.time!=='any')+Number(F.sort!=='def')+Number(F.quick==='stock'||F.quick==='almost');
  $('#filterSummary').textContent='Дополнительные фильтры'+(count?' ('+count+')':'');
  $('#onlyAvailable').checked=F.quick==='stock';
  $('#almostAvailable').checked=F.quick==='almost';
  $('#timeFilter').value = F.time;
  $('#sortSel').value = F.sort;
  $('#availSort').checked = !!S.settings.availSort;
  const list = filtered();
  $('#recipeGrid').innerHTML = list.map(cardHTML).join('');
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
document.addEventListener('keydown', e => { if(e.key === 'Escape') closeModal(); });

function stockDot(prod){
  const st=S.stock[prod];
  const c=st==='ok'?'var(--ok)':st==='low'?'var(--warn)':st==='out'?'var(--bad)':'var(--muted)';
  const t=st==='ok'?'есть':st==='low'?'мало':st==='out'?'нет':'не отмечено';
  return '<span class="sdot" style="background:'+c+'" title="'+t+'" aria-label="'+t+'"></span>';
}
function modalFootHTML(num, fav, cooked){
  const inShop = (S.shopExtra || []).some(x => x.num === num);
  const inToday = menuHasDish(todayDayId(), num);
  return '<button class="btn btn-primary" data-action="cook-pick" data-num="'+esc(num)+'">'+I('chef',15)+'Готовить</button>' +
    '<button class="btn '+(fav?'btn-soft':'btn-ghost')+'" data-action="fav" data-num="'+num+'">'+I('heart',15)+(fav?'В избранном':'В избранное')+'</button>' +
    '<button class="btn btn-ghost" data-action="cooked" data-num="'+num+'">'+I('chef',15)+'Я готовил'+(cooked?NBSP+'×'+cooked:'')+'</button>' +
    '<button class="btn '+(inToday?'btn-soft':'btn-ghost')+'" data-action="to-menu-today" data-num="'+num+'" title="'+(inToday?'Уже в сегодняшнем меню - добавление увеличит количество порций':'Добавить в сегодняшнее меню - выберешь приём пищи')+'">'+I('calendar',15)+'В меню на сегодня</button>' +
    (cooked ? '<button class="btn-linklike" data-action="cooked-reset" data-num="'+num+'" title="Обнулить счётчик">обнулить</button>' : '') +
    '<button class="btn '+(inShop?'btn-soft':'btn-ghost')+'" data-action="to-shop" data-num="'+num+'" title="'+(inShop?'Убрать карточку из списка покупок':'Добавить ингредиенты карточки в покупки')+'">'+I('cart',15)+(inShop?'В покупках':'В покупки')+'</button>' +
    '<button class="btn btn-ghost" data-action="edit-recipe" data-num="'+num+'">'+I('pencil',15)+'Править</button>' +
    '<button class="btn btn-ghost" data-action="to-menu" data-num="'+num+'" style="margin-left:auto" title="Выбрать день недели и приём пищи">'+I('calendar',15)+'В меню…</button>';
}
function openRecipeModal(num){
  const r = REC_BY_NUM[num]; if(!r) return;
  const b = BOOK[r.book] || {color:'var(--terra)', bg:'var(--terra-soft)', title:'Книга'};
  const av = availInfo(r);
  const k = r.kbju;
  let altHTML = '';
  if(r.kbjuAlt) altHTML = '<div class="kbju-note">Вариант Б (тосты с корицей): ' + fmtN(r.kbjuAlt.k) + ' ккал, Б ' + r.kbjuAlt.p + ' / Ж ' + r.kbjuAlt.f + ' / У ' + r.kbjuAlt.c + '</div>';
  const steps = r.steps.map(s => '<li>' + esc(s) + '</li>').join('');
  const tags = r.tags.map(t => '<span class="minitag">'+esc(t)+'</span>').join('');
  const fav = !!S.fav[r.num];
  const cooked = S.cooked[r.num] || 0;
  MODAL_PORT = {num: r.num, p: r.portionsBase || 1};
  openModal(
    '<div class="panel" data-recipe="'+r.num+'">' +
      '<div class="panel-head">' +
        '<div class="htxt">' +
          '<div class="panel-kicker"><span class="bookchip" style="color:'+b.color+';background:'+b.bg+'"><span class="dot"></span>'+esc(b.title)+'</span><span class="card-num">'+r.num+'</span></div>' +
          '<div class="panel-title">'+esc(r.title)+'</div>' +
          '<div class="panel-sub"><span class="ms">'+I('clock',12)+esc(r.timeText)+'</span><span class="ms">'+I('users',12)+esc(r.portionsText)+'</span><span class="ms">'+I('chef',12)+esc(r.inventory)+'</span></div>' +
        '</div>' +
        '<button class="close-x" data-action="close">'+I('x',17)+'</button>' +
      '</div>' +
      '<div class="panel-body"><div class="rgrid">' +
        '<div class="rcol left">' +
          '<div class="sect-h">КБЖУ на порцию' + (r.kbju.note ? ' ' + DOT + ' ' + esc(r.kbju.note) : '') + '</div>' +
          '<div class="kbju-grid">' +
            '<div class="kbju-cell"><div class="v">'+fmtN(k.k)+'</div><div class="l">ККАЛ</div></div>' +
            '<div class="kbju-cell"><div class="v">'+fmtN(k.p)+'</div><div class="l">БЕЛКИ</div></div>' +
            '<div class="kbju-cell"><div class="v">'+fmtN(k.f)+'</div><div class="l">ЖИРЫ</div></div>' +
            '<div class="kbju-cell"><div class="v">'+fmtN(k.c)+'</div><div class="l">УГЛЕВ.</div></div>' +
          '</div>' + altHTML +
          '<div class="port-total" id="portTotal"></div>' +
          '<div class="port-ctl"><span class="port-l">Порций</span>' +
            '<button class="port-btn" data-action="port-dec" aria-label="Меньше">'+I('minus',13)+'</button>' +
            '<span class="port-val" id="portVal"></span>' +
            '<button class="port-btn" data-action="port-inc" aria-label="Больше">'+I('plus',13)+'</button>' +
            '<span class="port-base">базово: '+esc(r.portionsText)+'</span></div>' +
          '<div class="sect-h">Ингредиенты</div><div id="ingsWrap"></div><div id="pkgWrap"></div>' + recipeSubstitutionHTML(r) +
          (av.mapped || av.unlinked.length ? '<div class="kbju-note" style="margin-top:9px">Запасы: зелёная точка - есть, жёлтая - мало, красная - нет, серая - не отмечено. «Не привязан» означает отсутствие связи с каталогом.</div>' : '') +
          '<div class="sect-h">Инвентарь</div><div class="inv-line">'+I('chef',15)+esc(r.inventory)+'</div>' +
          (tags ? '<div class="tagline">'+tags+'</div>' : '') +
        '</div>' +
        '<div class="rcol">' + recipePhoto(r,'detail') +
          '<p class="intro-p">'+esc(r.intro)+'</p>' +
          '<div class="sect-h">Как готовить</div>' +
          '<ol class="steps">'+steps+'</ol>' +
          (r.notes ? '<div class="sect-h">Заметки и советы</div><div class="notes-box">'+esc(r.notes)+'</div>' : '') +
        '</div>' +
      '</div></div>' +
      '<div class="panel-foot">' + modalFootHTML(r.num, fav, cooked) + '</div>' +
    '</div>'
  );
  renderModalScale(r);
}
let MODAL_PORT = null;
function pluralPort(n){ return (n % 10 === 1 && n % 100 !== 11) ? 'порцию' : ((n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'порции' : 'порций'); }
function scaledAmt(a, scale){
  if(scale === 1) return a;
  const m = String(a).trim().match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if(!m) return a;
  const unit = (m[2] || '').trim().toLowerCase().replace(/\.$/,'');
  let q = parseFloat(m[1].replace(',','.')) * scale;
  if(unit === 'г' || unit === 'мл') q = Math.round(q / 5) * 5;
  else if(unit === 'шт') q = Math.round(q * 2) / 2;
  else q = Math.round(q * 10) / 10;
  if(q <= 0) return a;
  const s = (q % 1 === 0) ? String(q) : String(q).replace('.', ',');
  const u = (m[2] || '').trim();
  return s + (u ? ' ' + u : '');
}
function renderModalScale(r){
  const panel = MROOT.querySelector('.panel[data-recipe="'+r.num+'"]');
  if(!panel) return;
  const p = (MODAL_PORT && MODAL_PORT.num === r.num) ? MODAL_PORT.p : (r.portionsBase || 1);
  const pv = panel.querySelector('#portVal'), pt = panel.querySelector('#portTotal');
  const iw = panel.querySelector('#ingsWrap'), pw = panel.querySelector('#pkgWrap');
  if(!pv) return;
  pv.textContent = p;
  const scale = p / (r.portionsBase || 1);
  pt.innerHTML = 'Итого на ' + p + NBSP + pluralPort(p) + ': <b>' + fmtN(r.kbju.k * p) + '</b>' + NBSP + 'ккал' + DOT + 'Б ' + fmtN(r.kbju.p * p) + DOT + 'Ж ' + fmtN(r.kbju.f * p) + DOT + 'У ' + fmtN(r.kbju.c * p);
  iw.innerHTML = r.ingredients.flatMap(expandIngredient).map(i => {
    const prod=ingredientStockName(i.n), exempt=DATA.noBuy.includes(i.n);
    const status=exempt?'':prod?stockDot(prod):'<span class="sdot" style="background:var(--bad)" title="Не привязан к запасам"></span>';
    const info=exempt?'':!prod?' (не привязан)':!S.stock[prod]?' (не отмечено)':'';
    return '<div class="ing-row">'+status+'<span class="ing-name">'+esc(i.n)+(info?'<small style="color:var(--muted)">'+esc(info)+'</small>':'')+'</span><span class="ing-amt">'+esc(scaledAmt(i.a,scale))+'</span></div>';
  }).join('');
  pw.innerHTML = meatHintHTML(r, p);
}
function meatHintHTML(r, p){
  let meat = 0;
  for(const i of r.ingredients){
    if(!/грудк|филе|фарш|индейк|куриц|говядин|свинин|мясо|стейк|шницел|котлет/i.test(i.n)) continue;
    const am = parseAmount(i.a);
    if(am.q != null && am.unit === 'г') meat += am.q * (p / (r.portionsBase || 1));
  }
  if(meat < 300) return '';
  const packs = Math.ceil(meat / 500);
  let h = '<div class="pkg-hint"><b>Мясо/птица на ' + p + NBSP + pluralPort(p) + ': ~' + fmtN(meat) + NBSP + 'г</b> - это ' + packs + ' уп. по ~500 г (курица продается блоками 500-800 г, округляй вверх: лишнее уйдет в заморозку).</div>';
  if((r.inventory || '').toLowerCase().indexOf('сковорода') >= 0 && meat > 1100){
    h += '<div class="pkg-hint" style="border-left-color:var(--bad); background:var(--badbg)"><b>Сковорода 28 см:</b> за раз в ней умещается примерно 1-1.2 кг мяса. Жарь в два захода или перенеси готовку в духовку, иначе куски будут тушиться, а не жариться.</div>';
  }
  return h;
}
function refreshModalFav(num){
  const panel = MROOT.querySelector('.panel[data-recipe="'+num+'"]');
  if(!panel) return;
  const foot = panel.querySelector('.panel-foot');
  const fav = !!S.fav[num];
  const cooked = S.cooked[num] || 0;
  if(foot) foot.innerHTML = modalFootHTML(num, fav, cooked);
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
        fld('Шаги - по одному в строке', '<textarea class="inp" id="ed-steps" style="min-height:110px">'+esc((r.steps||[]).join('\n'))+'</textarea>', 'full') +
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
  const base = isNew ? blankRecipe() : JSON.parse(JSON.stringify(REC_BY_NUM[num]));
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
  r.timeText = r.timeTotal ? r.timeTotal + ' мин' : '';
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
  r.timeText = r.timeTotal ? r.timeTotal + ' мин' : '';
  return {r: r, errs: errs};
}
function validateRecipe(r){
  const errs = [];
  if(!/^[A-ZА-ЯЁ]{1,3}-\d{1,3}$/.test(r.num)) errs.push('- Номер должен быть вида «Х-01» (буква, дефис, цифры)');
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
    if(!S.recipes) S.recipes = RECIPES.map(x => JSON.parse(JSON.stringify(x)));
    const i = S.recipes.findIndex(x => x.num === EDIT.origNum);
    if(EDIT.isNew || i < 0) S.recipes.push(r); else S.recipes[i] = r;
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
  const list = RECIPES.filter(r => !q || (r.title + ' ' + r.num + ' ' + r.tags.join(' ')).toLowerCase().includes(q));
  $('#pickList').innerHTML = list.map(r => {
    const b = BOOK[r.book] || {color:'var(--terra)', bg:'var(--terra-soft)'};
    const added = PICK_CTX.added[r.num];
    const has = inSlot[r.num] || 0;
    return '<div class="pick-row" data-action="pick" data-num="'+r.num+'" style="'+(added?'opacity:.5':'')+'">' +
      '<span class="pick-num" style="color:'+b.color+';background:'+b.bg+'">'+r.num+'</span>' +
      '<span class="pt"><span class="t1">'+esc(r.title)+'</span><span class="t2">'+esc(shortPortions(r.portionsText))+DOT+r.timeTotal+NBSP+'мин'+(has?DOT+'уже в меню'+(has>1?' ×'+has:''):'')+(added?DOT+'добавлено':'')+'</span></span>' +
      '<span class="pk">'+fmtN(r.kbju.k)+'</span></div>';
  }).join('') || '<div class="empty" style="padding:30px"><div class="t serif">Не нашлось</div></div>';
}

/* ---------- ВЫБОР СЛОТА (из карточки) ---------- */
/* preset = 'today' - заголовок «в сегодняшнее меню» (сегодня предвыбран и так,
   и при обычном «В меню…» - день меняется одним тапом) */
function openSlotChooser(num, portP, preset){
  const r = REC_BY_NUM[num];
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
  const twin = ds.slots[slot].find(x => x.t === dish.t && (dish.t === 'c' ? x.name === dish.name : x.n === dish.n));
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
      const r = REC_BY_NUM[dish.n]; if(!r) continue;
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
  const r = REC_BY_NUM[dish.n];
  if(!r){
    return '<div class="dish"><div class="dish-top"><span class="num gone">'+esc(dish.n)+'</span><span class="nm">рецепт удалён</span>' +
      '<button class="del" data-action="dish-del" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('x',12)+'</button></div></div>';
  }
  const kc = Math.round(r.kbju.k * ownPortions(dish));
  return '<div class="dish">' +
    '<div class="dish-top"><button class="num" data-action="open" data-num="'+r.num+'" title="Открыть карточку рецепта">'+r.num+'</button>' + dishBuyBadge(r) + '<span class="nm" title="'+esc(r.title)+'">'+esc(r.title)+'</span>' +
    '<button class="x2btn" data-action="dish-x2" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'" title="Поставить то же блюдо на следующий день">х2</button>' +
    '<button class="x2btn" data-action="dish-swap" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'" title="Заменить другим блюдом из этой книги">'+I('dice',11)+'</button>' +
    '<button class="del" data-action="dish-del" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('x',12)+'</button></div>' +
    '<div class="dish-bot"><span class="kc">'+fmtN(r.kbju.k)+NBSP+'ккал/порция'+(r.kbju.note?DOT+esc(r.kbju.note):'')+'</span>' +
    '<span class="stepper"><button data-action="dish-dec" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('minus',11)+'</button><span class="pv">'+(dish.p||1)+'</span><button data-action="dish-inc" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">'+I('plus',11)+'</button></span>' +
    '<span class="kc"><b style="color:var(--ink2)">'+fmtN(kc)+'</b>'+NBSP+'ккал</span></div>' +
    '<div class="dish-bot"><span class="kc">Готовлю: '+(dish.p||1)+' · Мне: '+ownPortions(dish)+'</span><button class="btn-linklike" data-action="dish-own" data-day="'+d+'" data-slot="'+sl+'" data-i="'+i+'">Изменить мою порцию</button></div>' +
  '</div>';
}
function dishBuyBadge(r){
  const av = availInfo(r);
  if(!av.missing) return '';
  const names = [...av.out.map(n=>n+' (нет)'),...av.low.map(n=>n+' (мало)'),...av.unset.map(n=>n+' (не отмечено)'),...av.unlinked.map(n=>n+' (не привязан)')].join(', ');
  return '<button class="buybadge" data-action="dish-buy" data-num="'+r.num+'" title="Нет, мало или неизвестно в запасах: ' + esc(names) + '. Нажми - добавлю список продуктов в покупки">проверь' + NBSP + av.missing + '</button>';
}
function renderMenu(){
  const TT = targets();
  const TODAY = todayDayId();
  $('#menuSub').textContent = 'Сегодня ' + new Date().toLocaleDateString('ru-RU', {weekday:'long', day:'numeric', month:'long'}) + '. Собери приёмы пищи на неделю - калории и БЖУ посчитаются против целей. Цели правятся в настройках: обычный день ' + fmtN(TT.norm.k) + ' ккал (Б ' + fmtN(TT.norm.p) + ' / Ж ' + fmtN(TT.norm.f) + ' / У ' + fmtN(TT.norm.c) + '), воскресенье ' + fmtN(TT.sun.k) + ' ккал (Б ' + fmtN(TT.sun.p) + ' / Ж ' + fmtN(TT.sun.f) + ' / У ' + fmtN(TT.sun.c) + ').';
  let weekK = 0;
  const html = DAY_IDS.map((d, di) => {
    const ds = dayState(d);
    const t = dayTotals(d);
    weekK += t.k;
    const tg = TT[ds.type] || TT.norm;
    const open = !!S.openDays[d] || t.k > 0;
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
      '<div class="day-head" data-action="day-toggle" data-day="'+d+'">' +
        '<span class="day-name">'+DAY_NAMES[di]+'</span>' + (d === TODAY ? '<span class="today-badge">сегодня</span>' : '') +
        '<span class="day-type" data-day="'+d+'">' +
          '<button class="'+(ds.type==='norm'?'on':'')+'" data-action="day-type" data-day="'+d+'" data-t="norm">'+fmtN(TT.norm.k)+'</button>' +
          '<button class="'+(ds.type==='sun'?'on':'')+'" data-action="day-type" data-day="'+d+'" data-t="sun">вс'+NBSP+fmtN(TT.sun.k)+'</button>' +
        '</span>' +
        '<span class="day-sum"><span class="k">'+fmtN(t.k)+'<small> / '+fmtN(tg.k)+' ккал</small></span><span class="m">Б '+fmtN(t.p)+DOT+'Ж '+fmtN(t.f)+DOT+'У '+fmtN(t.c)+'</span></span>' +
        '<span class="chev">'+I('chev',16)+'</span>' +
      '</div>' +
      '<div class="day-body"><div class="bars">'+bars+'</div><div class="slots">'+slots+'</div></div>' +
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
  const ids=(book,test=()=>true)=>RECIPES.filter(r=>r.book===book && test(r)).map(r=>r.num);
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
      ds.slots[sl] = [{t:'r', n:n, p:shared?2:1, own:1}];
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
  if(unit === 'г' || unit === 'г.') unit = 'г';
  if(unit === 'мл') unit = 'мл';
  if(unit === 'шт.' || unit === 'шт') unit = 'шт';
  if(!unit) unit = 'шт';
  return {q: parseFloat(m[1].replace(',','.')), unit};
}
function aggregateRecipes(entries, isExtra){
  const items = new Map();
  for(const e of entries){
    const r = REC_BY_NUM[e.num]; if(!r) continue;
    const scale = (e.p == null) ? 1 : (e.p || 1) / (r.portionsBase || 1);
    for(const ing of r.ingredients.flatMap(expandIngredient)){
      if(DATA.noBuy.includes(ing.n)) continue;
      const canon = ingredientStockName(ing.n) || ing.n;
      const cat = DATA.ingCat[ing.n] || 'Прочее';
      const am = parseAmount(ing.a);
      const key = canon + '|' + am.unit;
      let it = items.get(key);
      if(!it){ it = {name:canon, cat, unit:am.unit, qty:0, loose:false, srcs:new Set(), extra:false, manual:false, fromNums:new Set()}; items.set(key, it); }
      it.srcs.add(r.num);
      it.fromNums.add(e.num);
      if(am.q == null) it.loose = true;
      else it.qty += am.q * scale;
    }
  }
  void isExtra;
  return items;
}
let EXTRA_BY_KEY = {};
function computeShopRaw(){
  const menuEntries = [];
  for(const d of DAY_IDS){
    const ds = S.menu[d]; if(!ds || !ds.slots) continue;
    for(const sl of SLOT_IDS) for(const dish of (ds.slots[sl]||[])){
      if(dish.t !== 'r') continue;
      menuEntries.push({num: dish.n, p: dish.p});
    }
  }
  const extraEntries = S.shopExtra.map(e => ({num: e.num, p: e.p}));
  const menuMap = aggregateRecipes(menuEntries);
  const extraMap = aggregateRecipes(extraEntries);
  EXTRA_BY_KEY = {};
  const items = [];
  const seen = new Set();
  menuMap.forEach((it, key) => { it.key = key; items.push(it); seen.add(key); });
  extraMap.forEach((it, key) => {
    if(seen.has(key)){
      const t = items.find(x => x.key === key);
      it.srcs.forEach(s => t.srcs.add(s));
      return;
    }
    it.key = key; it.extra = true; items.push(it);
    EXTRA_BY_KEY[key] = Array.from(it.fromNums);
  });
  S.shopCustom.forEach(c => {
    items.push({name: c.name, cat: 'Мои позиции', unit: '', qty: null, loose: true, srcs: new Set(), manual: true, key: 'c:' + c.id});
  });
  // «по вкусу» вливается в весовую строку того же продукта, если она есть
  const byName = new Map();
  items.forEach(it => { if(!byName.has(it.name)) byName.set(it.name, []); byName.get(it.name).push(it); });
  const merged = [];
  byName.forEach(arr => {
    const quant = arr.filter(i => i.qty != null && i.qty > 0);
    const loose = arr.filter(i => !(i.qty != null && i.qty > 0));
    if(quant.length && loose.length){
      loose.forEach(l => {
        l.srcs.forEach(s => quant[0].srcs.add(s));
        if(l.extra) quant[0].extra = true;
        if(l.manual) quant[0].manual = true;
        if(l.extra && EXTRA_BY_KEY[l.key]) EXTRA_BY_KEY[quant[0].key] = EXTRA_BY_KEY[l.key];
      });
      merged.push(...quant);
    } else merged.push(...arr);
  });
  return merged;
}
function computeShop(){
  const visible = computeShopRaw().filter(it => !S.shopHide[it.key]);
  if(!S.skipStock) return visible;
  return visible.filter(it => it.manual || S.stock[it.name] !== 'ok');
}
function fmtQty(it){
  if(it.qty == null || it.qty === 0){
    return it.loose ? 'по вкусу' : '';
  }
  let q = it.qty;
  if(/^(г|мл)$/.test(it.unit)){
    q = q >= 20 ? Math.round(q / 5) * 5 : Math.round(q * 10) / 10;
  } else if(it.unit === 'шт'){
    q = Math.round(q * 2) / 2;
  } else {
    q = Math.round(q * 10) / 10;
  }
  if(q === 0) q = 0.5;
  let s = (q % 1 === 0 ? String(q) : String(q).replace('.', ','));
  return s + (it.unit ? NBSP + it.unit : '');
}
function renderShop(){
  const visible = computeShopRaw().filter(it => !S.shopHide[it.key]);
  const stockHidden = visible.filter(it => !it.manual && S.stock[it.name] === 'ok').length;
  const items = computeShop();
  const hasMenu = items.some(i => !i.manual) || stockHidden > 0;
  $('#shopSub').textContent = hasMenu
    ? 'Список собран из меню на неделю и добавленных вручную карточек. Чекбоксы и свои позиции сохраняются.'
    : 'Меню пока пустое: добавь блюда в планировщике или открой любую карточку и нажми «В покупки» - список соберётся автоматически.';
  const done = items.filter(i => S.shopDone[i.key]).length;
  $('#shopProgress').textContent = items.length ? ('Куплено ' + done + ' из ' + items.length) : '';
  $('#addManualBtn').innerHTML = I('plus',15) + 'Добавить';
  $('#copyShopBtn').innerHTML = I('copy',15) + 'Копировать';
  $('#printShopBtn').innerHTML = I('print',15) + 'Печать';
  $('#clearDoneBtn').innerHTML = I('check',15) + 'Убрать купленное';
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
  DATA.shopCats.forEach(cat => {
    const g = groups.get(cat); if(!g || !g.length) return;
    h += '<div class="shop-group"><div class="shop-ghead">'+esc(cat)+'<span class="gcount">'+g.length+'</span></div>';
    h += g.map(it => {
      const isDone = !!S.shopDone[it.key];
      const src = Array.from(it.srcs).slice(0,6).join(', ');
      return '<label class="sitem'+(isDone?' done':'')+'" style="cursor:default">' +
        '<input type="checkbox" data-action="shop-check" data-key="'+esc(it.key)+'"'+(isDone?' checked':'')+'>' +
        '<span class="nm"><span class="t1">'+esc(it.name)+'</span>' + (src ? '<span class="t2">'+esc(src)+(it.extra?DOT+'добавлено из карточки':'')+'</span>' : '') + '</span>' +
        '<span class="qty">'+fmtQty(it)+'</span>' +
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
  const hiddenCnt = Object.keys(S.shopHide || {}).length;
  if(hiddenCnt) extra.push('Убрано вручную строк: ' + hiddenCnt + ' - <button class="btn-linklike" data-action="shop-unhide" style="padding:2px 6px">вернуть</button>');
  $('#shopNote').innerHTML = note + (extra.length ? '<br>' + extra.join('<br>') : '');
}

/* добавление карточки рецепта в покупки.
   confirmAllHave() проверяет запасы: если у рецепта все привязанные продукты
   в статусе «есть» - сначала показываем вопрос, и только после подтверждения
   добавляем. Возвращает true, если был показан вопрос (или рецепт неизвестен). */
function finishAddToShop(num, mp){
  const base = (REC_BY_NUM[num] && REC_BY_NUM[num].portionsBase) || 1;
  S.shopExtra.push(mp && mp !== base ? {num: num, p: mp} : {num: num});
  save();
  refreshModalFav(num);
  renderNav();
  if(currentView() === 'shop') renderShop();
  toast('Ингредиенты ' + num + (mp && mp !== base ? ' на ' + mp + NBSP + pluralPort(mp) : '') + ' добавлены в список покупок');
}
function confirmAllHave(num, mp){
  const r = REC_BY_NUM[num];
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
  $('#stockStats').innerHTML =
    stkChip('all', 'Все', allProds.length, null) +
    stkChip('ok', 'Есть', cnt.ok, 'var(--ok)') +
    stkChip('low', 'Мало', cnt.low, 'var(--warn)') +
    stkChip('out', 'Нет', cnt.out, 'var(--bad)') +
    stkChip('unset', 'Не отмечено', cnt.unset, 'var(--muted)');
  const cats = new Map();
  allProds.forEach(p => {
    if(!cats.has(p.cat)) cats.set(p.cat, []);
    cats.get(p.cat).push(p);
  });
  let h = '';
  let shown = 0;
  cats.forEach((prods, cat) => {
    const rows = prods.filter(p => matchSt(S.stock[p.name]) && (!q || (p.name + ' ' + p.cat).toLowerCase().includes(q)));
    if(!rows.length) return;
    shown += rows.length;
    h += '<div class="stock-group"><div class="stock-ghead">'+esc(cat)+'</div>';
    h += rows.map(p => {
      const st = S.stock[p.name] || '';
      const sub = [p.pack, p.freq].filter(Boolean).join(DOT);
      const isCustom = p.cat === 'Мои продукты';
      return '<div class="stk-row"><span class="nm"><span class="t1">'+esc(p.name)+'</span>'+(sub?'<span class="t2">'+esc(sub)+'</span>':'')+'</span>' +
        '<span class="seg">' +
        '<button class="s-ok'+(st==='ok'?' on':'')+'" data-action="stock-set" data-name="'+esc(p.name)+'" data-v="ok">Есть</button>' +
        '<button class="s-low'+(st==='low'?' on':'')+'" data-action="stock-set" data-name="'+esc(p.name)+'" data-v="low">Мало</button>' +
        '<button class="s-out'+(st==='out'?' on':'')+'" data-action="stock-set" data-name="'+esc(p.name)+'" data-v="out">Нет</button>' +
        '</span>' + (isCustom ? '<button class="del" data-action="stock-del-custom" data-name="'+esc(p.name)+'" title="Убрать продукт">'+I('trash',13)+'</button>' : '') + '</div>';
    }).join('');
    h += '</div>';
  });
  if(!shown) h = '<div class="empty"><div class="big">📦</div><div class="t serif">'+(q ? 'Продукт не найден' : 'В этом фильтре пусто')+'</div><p>'+(q ? 'Попробуй другое слово - или добавь свой продукт кнопкой ниже.' : 'Нажми «Все», чтобы увидеть весь каталог запасов.')+'</p></div>';
  $('#stockList').innerHTML = h;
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
"       timeText / timeTotal - время текстом и в минутах (фильтр \"до 15/30/60\");",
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
    recipes: RECIPES.map(r => { const o = JSON.parse(JSON.stringify(r)); delete o.custom; return o; })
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
    '<div class="panel-head"><div class="htxt"><div class="panel-title">Настройки</div><div class="panel-sub">Имя, оформление, цели на день и данные приложения</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div>' +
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
        '<div class="set-hint"><b>Скачать recipes.js</b> выгружает весь сборник - включая добавленные и правленные в приложении блюда - файлом в том же формате, что лежит на GitHub. Скачанный файл положи в репозиторий вместо старого (и подними версию внутри файла). «Экспорт» - весь текст данных для переноса на другое устройство. Сюда же вставляется <b>патч рецептов</b> - JSON вида {"recipes": [...]}, карточки с тем же номером обновятся, новые добавятся, а меню, запасы и избранное останутся как были.</div></div>' +
        '<textarea class="data-area" id="dataArea" placeholder="«Экспорт» положит сюда весь текст данных - сохрани его в заметки или пришли в чат. Для переноса вставь текст здесь и нажми «Применить вставленное»..."></textarea>' +
      '<div class="set-sect"><div class="sect-h">Сброс</div>' +
        '<div style="display:flex; gap:8px; flex-wrap:wrap">' +
          '<button class="btn btn-ghost" data-action="recipes-reset">Рецепты к сборнику</button>' +
          '<button class="btn btn-danger" data-action="data-reset">'+I('trash',15)+'Сбросить всё</button>' +
        '</div>' +
        '<div class="set-hint">«Рецепты к сборнику» вернёт все карточки к версии из PDF-сборника и уберёт собственные блюда. «Сбросить всё» - ещё и избранное, меню, запасы и настройки. Данные живут в памяти этого браузера, на другом устройстве их переносят через «Экспорт».</div></div>' +
    '</div></div>');
}
function applyImportText(){
  const ta = $('#dataArea');
  if(!ta || !ta.value.trim()){ toast('Сначала вставь текст данных'); return; }
  try{
    const o = JSON.parse(ta.value);
    if(o && Array.isArray(o.recipes) && !('stock' in o) && !('menu' in o)){
      if(!S.recipes) S.recipes = RECIPES.map(x => JSON.parse(JSON.stringify(x)));
      if(Array.isArray(o.customBooks)) o.customBooks.forEach(nb => {
        if(nb && nb.id && !S.customBooks.some(b => b.id === nb.id)) S.customBooks.push(nb);
      });
      let added = 0, updated = 0;
      o.recipes.forEach(nr => {
        if(!nr || !nr.num || !nr.title) throw new Error('битая карточка в патче');
        const i = S.recipes.findIndex(x => x.num === nr.num);
        if(i >= 0){ S.recipes[i] = nr; updated++; } else { S.recipes.push(nr); added++; }
        if(S.deletedNums) S.deletedNums = S.deletedNums.filter(x => x !== nr.num);
      });
      rebuildIndexes(); save(); closeAllModals(); renderAll();
      toast('Патч применён: новых ' + added + DOT + 'обновлено ' + updated);
    } else if(o && ('stock' in o || 'menu' in o)){
      const d = Object.assign(defaultState(), o);
      migrateState(d); mergeSeed(d);
      S = d;
      rebuildIndexes(); save(); closeAllModals(); renderAll();
      toast('Данные восстановлены');
    } else throw new Error('не похоже на данные');
  }catch(err){ toast('Не похоже на данные книги - проверь текст'); }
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
  const items = computeShop().filter(i => !S.shopDone[i.key]);
  if(!items.length) return 'Список покупок пуст';
  const groups = new Map();
  items.forEach(i => { if(!groups.has(i.cat)) groups.set(i.cat, []); groups.get(i.cat).push(i); });
  let out = 'Покупки:';
  DATA.shopCats.concat(['Мои позиции']).forEach(cat => {
    const g = groups.get(cat); if(!g || !g.length) return;
    out += '\n' + cat + ':';
    g.forEach(i => {
      let line = '- ' + i.name;
      const q = fmtQty(i);
      if(q && q !== 'по вкусу') line += ' - ' + q;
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
          const r = REC_BY_NUM[dish.n]; if(!r) return;
          lines.push('  ' + SLOT_NAMES[si] + ': ' + r.num + ' ' + r.title + ' x' + (dish.p||1) + ' (мне ' + ownPortions(dish) + ', ' + fmtN(r.kbju.k * ownPortions(dish)) + ' ккал)');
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
  if(a.startsWith('cook-')){e.stopPropagation();handleCookingAction(a,el);return;}
  switch(a){
    case 'reset-filters': F.tags.clear(); F.time='any';F.sort='def';F.quick='';renderRecipes();break;
    case 'go': e.stopPropagation(); go(el.dataset.view); break;
    case 'open-stats': openStats(); break;
    case 'cal-prev': { CAL_M.m--; if(CAL_M.m < 0){ CAL_M.m = 11; CAL_M.y--; } CAL_SEL = null; renderStats(); break; }
    case 'cal-next': { CAL_M.m++; if(CAL_M.m > 11){ CAL_M.m = 0; CAL_M.y++; } CAL_SEL = null; renderStats(); break; }
    case 'cal-day': { CAL_SEL = (CAL_SEL === el.dataset.iso) ? null : el.dataset.iso; renderStats(); break; }
    case 'toggle-search': {
      const sb = $('#searchbar');
      sb.classList.toggle('open');
      if(sb.classList.contains('open')) $('#searchInput').focus();
      break;
    }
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
    case 'open': openRecipeModal(el.dataset.num); break;
    case 'port-inc': case 'port-dec': {
      const panel = el.closest('.panel[data-recipe]');
      if(!panel) break;
      const num = panel.dataset.recipe;
      const r = REC_BY_NUM[num];
      if(!r) break;
      const base = r.portionsBase || 1;
      let p = ((MODAL_PORT && MODAL_PORT.num === num) ? MODAL_PORT.p : base) + (a === 'port-inc' ? 1 : -1);
      MODAL_PORT = {num: num, p: Math.max(1, Math.min(10, p))};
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
      const idx = S.shopExtra.findIndex(x => x.num === n);
      if(idx >= 0){
        S.shopExtra = S.shopExtra.filter(x => x.num !== n);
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
      if(!confirmAllHave(n, null)) finishAddToShop(n, null);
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
      if(!confirm('Удалить карточку ' + num + ' из книги? Из избранного, счётчика и меню она тоже уберётся.')) break;
      if(!S.recipes) S.recipes = RECIPES.map(x => JSON.parse(JSON.stringify(x)));
      S.recipes = S.recipes.filter(x => x.num !== num);
      if(SEED.recipes.some(x => x.num === num) && !S.deletedNums.includes(num)) S.deletedNums.push(num);
      delete S.fav[num]; delete S.cooked[num];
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
      if(!S.recipes) S.recipes = RECIPES.map(x => JSON.parse(JSON.stringify(x)));
      const i = S.recipes.findIndex(x => x.num === EDIT.origNum);
      const clone = JSON.parse(JSON.stringify(seedRec));
      if(i >= 0) S.recipes[i] = clone; else S.recipes.push(clone);
      S.deletedNums = (S.deletedNums || []).filter(x => x !== EDIT.origNum);
      rebuildIndexes(); save(); closeAllModals(); renderAll();
      toast('Карточка ' + EDIT.origNum + ' возвращена к оригиналу');
      break;
    }
    case 'pick-day': case 'pick-slot': break;
    case 'pick-confirm': {
      const n = el.dataset.num;
      if(!window.__pickDay || !window.__pickSlot){ toast('Выбери приём пищи'); break; }
      const pp = el.dataset.p ? parseFloat(String(el.dataset.p).replace(',', '.')) || 1 : 1;
      const sl = window.__pickSlot;
      const day = window.__pickDay;
      const wasThere = (dayState(day).slots[sl]||[]).some(x => x && x.t === 'r' && x.n === n);
      const own = $('#pickOwn');
      const personal = own ? Math.max(0, Math.min(pp, Number(own.value))) : pp;
      const twin = addDishToSlot(day, sl, {t:'r', n: n, p: pp, own: Number.isFinite(personal) ? personal : pp});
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
      const n = el.dataset.num;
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
      S.openDays[d] = !S.openDays[d];
      save();
      const card = document.querySelector('.day-card[data-day="'+d+'"]');
      if(card) card.classList.toggle('open', S.openDays[d]);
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
        dish.p = Math.max(0.5, Math.min(8, Math.round(p * 2) / 2));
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
      const cur = REC_BY_NUM[dish.n];
      if(!cur) break;
      const cands = RECIPES.filter(r => r.book === cur.book && r.num !== dish.n);
      if(!cands.length){ toast('Из этой книги пока нечем заменить'); break; }
      const usedWeek = new Set();
      DAY_IDS.forEach(dd => (dayState(dd).slots[sl]||[]).forEach(x => { if(x.n) usedWeek.add(x.n); }));
      const fresh = cands.filter(r => !usedWeek.has(r.num));
      const pool = fresh.length ? fresh : cands;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      const arr=dayState(d).slots[sl];
      const twin=arr.find((x,j)=>j!==i && x.t==='r' && x.n===pick.num);
      if(twin){stackDishes(twin,dish);arr.splice(i,1);}else dish.n=pick.num;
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
      S.shopCustom.push({id: Date.now() + '' + Math.floor(Math.random()*999), name: v});
      inp.value = '';
      save(); renderShop(); renderNav();
      break;
    }
    case 'copy-shop': copyText(shopReport(), 'Список покупок скопирован'); break;
    case 'print-shop': window.print(); break;
    case 'clear-done': {
      const items = computeShop();
      let n = 0;
      items.forEach(i => { if(S.shopDone[i.key]){ delete S.shopDone[i.key]; n++; } });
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
        S.shopHide[k] = true;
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
      S.shopHide = {};
      save(); renderShop(); renderNav();
      toast('Убранные строки вернулись в список');
      break;
    }
    case 'add-custom-stock': {
      const inp = $('#customStockName');
      const v = cleanDash((inp && inp.value || '').trim());
      if(!v){ toast('Впиши название продукта'); break; }
      if(!tapGuard('astock')) break;
      const dup = stockCatalog().some(p => p.name.toLowerCase() === v.toLowerCase()) || (S.customStock || []).some(x => x.toLowerCase() === v.toLowerCase());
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
      if(confirm('Вернуть все карточки к версии из сборника? Собственные блюда и правки исчезнут (меню, запасы и избранное останутся).')){
        S.recipes = null; S.customBooks = []; S.deletedNums = [];
        rebuildIndexes(); save(); closeAllModals(); renderAll();
        toast('Рецепты возвращены к сборнику');
      }
      break;
    }
    case 'data-reset': {
      if(confirm('Сбросить всё: рецепты, избранное, меню, покупки, запасы и настройки?')){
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
  if(t.id === 'timeFilter'){ F.time = t.value; renderRecipes(); }
  else if(t.id==='onlyAvailable'){F.quick=t.checked?'stock':'';renderRecipes();}
  else if(t.id==='almostAvailable'){F.quick=t.checked?'almost':'';renderRecipes();}
  else if(t.id === 'sortSel'){ F.sort = t.value; renderRecipes(); }
  else if(t.id === 'availSort'){ S.settings.availSort = t.checked; save(); renderRecipes(); }
  else if(t.id==='photoMode'&&['both','detail','off'].includes(t.value)){S.settings.photoMode=t.value;save();renderRecipes();}
  else if(t.dataset && t.dataset.cookField){changeCookingField(t);}
  else if(t.id === 'setName'){ S.settings.name = cleanDash(t.value.trim()); save(); renderBrand(); }
  else if(t.dataset && t.dataset.action === 'shop-check'){
    const k = t.dataset.key;
    if(t.checked) S.shopDone[k] = true; else delete S.shopDone[k];
    save(); renderShop(); renderNav();
  }
});
document.addEventListener('input', e => {
  const t = e.target;
  if(t.id === 'searchInput'){
    F.q = t.value.trim();
    if(currentView() !== 'recipes') go('recipes'); else renderRecipes();
  }
  else if(t.id === 'stockSearch'){ renderStock(); }
  else if(t.id==='cookRecipeSearch'){renderCookPicker(t.value);}
});


/* ---------- ГОТОВКА: независимая временная сессия ---------- */
function emptyCooking(){
  return {dishes:[],active:null,timers:[],containers:6,wake:true};
}
function clampCookNumber(v,min,max,fallback,step=1){
  const n=Number(v);
  return Number.isFinite(n)&&n>=min&&n<=max?Math.round(n/step)*step:fallback;
}
function normalizeCooking(value){
  const out=emptyCooking();
  if(!value||typeof value!=='object')return out;
  out.containers=clampCookNumber(value.containers,1,100,6);
  out.wake=value.wake!==false;
  const seen=new Set();
  for(const d of (Array.isArray(value.dishes)?value.dishes:[]).slice(0,30)){
    if(!d||typeof d.id!=='string'||seen.has(d.id)||!d.recipe)continue;
    const r=d.recipe;
    if(typeof r.num!=='string'||typeof r.title!=='string'||!Array.isArray(r.ingredients)||!Array.isArray(r.steps)||!r.kbju||!['k','p','f','c'].every(k=>Number.isFinite(r.kbju[k])))continue;
    const recipe={num:r.num,title:r.title,inventory:String(r.inventory||''),notes:String(r.notes||''),portionsBase:clampCookNumber(r.portionsBase,0.5,100,1,0.5),ingredients:r.ingredients.filter(i=>i&&typeof i.n==='string').map(i=>({n:i.n,a:String(i.a||'')})),steps:r.steps.map(String),kbju:{k:r.kbju.k,p:r.kbju.p,f:r.kbju.f,c:r.kbju.c},kbjuNote:String(r.kbjuNote||'')};
    seen.add(d.id);
    out.dishes.push({id:d.id,recipe,p:clampCookNumber(d.p,0.5,100,recipe.portionsBase,0.5),done:[...new Set((Array.isArray(d.done)?d.done:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<recipe.steps.length))],ingredientsDone:[...new Set((Array.isArray(d.ingredientsDone)?d.ingredientsDone:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<recipe.ingredients.length))]});
  }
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
  return {num:r.num,title:r.title,inventory:r.inventory||'',notes:r.notes||'',portionsBase:r.portionsBase||1,ingredients:r.ingredients.flatMap(expandIngredient).map(i=>({n:i.n,a:i.a})),steps:r.steps.slice(),kbju:{k:r.kbju.k,p:r.kbju.p,f:r.kbju.f,c:r.kbju.c},kbjuNote:r.kbju.note||''};
}
function addCookingDish(session,r,p,id){
  const existing=session.dishes.find(d=>d.recipe.num===r.num);
  if(existing){session.active=existing.id;return existing;}
  if(session.dishes.length>=30)return null;
  const dish={id,recipe:cookingSnapshot(r),p:clampCookNumber(p,0.5,100,r.portionsBase||1,0.5),done:[],ingredientsDone:[]};
  session.dishes.push(dish);session.active=id;return dish;
}
function cookingScaledAmount(value,scale){
  const a=String(value);
  if(scale===1)return a;
  const n=s=>Number(s.replace(',','.'));
  const show=x=>String(Math.round(x*100)/100).replace('.',',');
  // Explicit weight, count or spoon measure, with explanatory suffix. Quantities in
  // parenthetical notes may refer to a package, temperature or variant, so show original separately.
  if(/\)\s*\/|\s\/\s/.test(a)||/\d+\s*-\s*\d+/.test(a.split('(')[0]))return a+' (базовый рецепт; пересчитай ×'+show(scale)+')';
  const m=a.match(/^(по\s+)?(\d+(?:[.,]\d+)?)\s*(г|мл|шт\.?|ч\.л\.|ст\.л\.|ломтик(?:а|ов)?|зубчик(?:а|ов)?|упаковк(?:а|и|ок))(?=\s|\(|$)(.*)$/i);
  if(m){
    const q=n(m[2])*scale;
    let suffix=m[4]||'';
    const note=suffix.trim();
    if(note.startsWith('(')&&/\d|пачк|половин|пакет|щепотк|сло[яев]/i.test(note))suffix=' ('+a+' в базовом рецепте)';
    return (m[1]||'')+show(q)+' '+m[3]+suffix;
  }
  if(/\d/.test(a))return a+' (базовый рецепт; пересчитай ×'+show(scale)+')';
  return a;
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
function playCookAlarm(){
  try{
    if(!cookAlarmMedia){
      cookAlarmMedia=new window.Audio('./audio/timer.wav');
      cookAlarmMedia.preload='auto';
    }
    cookAlarmMedia.pause();
    cookAlarmMedia.currentTime=0;
    cookAlarmMedia.muted=false;
    cookAlarmMedia.volume=1;
    return Promise.resolve(cookAlarmMedia.play()).then(()=>true).catch(()=>ringCookingFallback());
  }catch(e){return Promise.resolve(ringCookingFallback());}
}
function prepareCookAlarm(test){
  unlockCookAudio();
  // Audible playback starts inside the user's tap to satisfy iOS media policies.
  playCookAlarm().then(ok=>{
    if(test)toast(ok?'Проверь, слышен ли сигнал':'Браузер заблокировал звук');
    else if(!ok)toast('Звук недоступен - проверь его в разделе таймеров');
  });
}
function ringCooking(){
  try{if(navigator.vibrate)navigator.vibrate([250,100,250]);}catch(e){}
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
  const items=RECIPES.filter(r=>!q||(r.title+' '+r.num+' '+r.ingredients.map(i=>i.n).join(' ')).toLowerCase().includes(q));
  items.sort((a,b)=>Number(!!S.fav[b.num])-Number(!!S.fav[a.num]));
  wrap.innerHTML=items.map(r=>{
    const added=S.cooking.dishes.some(d=>d.recipe.num===r.num);
    return '<div class="cook-picker-row"><div><b>'+esc(r.title)+'</b><small>'+esc(r.num)+' · '+esc(r.timeText)+'</small></div>'+cookingBtn('pick',added?'Открыть':'Добавить','btn-soft','data-num="'+esc(r.num)+'"')+'</div>';
  }).join('')||'<p class="set-hint">Ничего не найдено</p>';
}
function openCookPicker(){
  openModal('<div class="panel small"><div class="panel-head"><div class="htxt"><div class="panel-title">Добавить блюдо</div><div class="panel-sub">Избранное в начале списка</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div><div class="panel-body cook-picker"><input id="cookRecipeSearch" class="inp" type="search" placeholder="Поиск блюда"><div id="cookPickerList"></div></div></div>',{center:true});
  renderCookPicker();
}
function pickCookingDish(num){
  const current=S.cooking.dishes.find(d=>d.recipe.num===num);
  if(current){S.cooking.active=current.id;saveCooking();closeAllModals();go('cook');return;}
  const r=REC_BY_NUM[num];if(!r)return;
  const p=MODAL_PORT&&MODAL_PORT.num===num&&MROOT.querySelector('.panel[data-recipe="'+num+'"]')?MODAL_PORT.p:r.portionsBase||1;
  openModal('<div class="panel small"><div class="panel-head"><div class="htxt"><div class="panel-title">'+esc(r.title)+'</div><div class="panel-sub">Сколько расчётных порций готовишь?</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div><div class="panel-body cook-picker"><label class="ed-l" for="cookPickPortions">Порций (можно дробное число)</label><input id="cookPickPortions" class="inp" type="number" min="0.5" max="100" step="0.5" value="'+p+'"></div><div class="panel-foot">'+cookingBtn('add','Добавить в готовку','btn-primary','data-num="'+esc(num)+'"')+'</div></div>',{center:true});
}
function renderCooking(){
  const wrap=$('#cookContent');if(!wrap)return;
  const c=S.cooking,d=c.dishes.find(d=>d.id===c.active)||c.dishes[0];
  const count=c.dishes.length;
  const head='<div class="cook-toolbar">'+cookingBtn('picker',I('plus',15)+'Добавить блюдо','btn-primary')+(count?cookingBtn('finish',I('check',15)+'Завершить','btn-soft'):'')+'</div>';
  const timers='<section class="cook-box" id="cookTimerSection"><div class="cook-section-head"><h2>Таймеры</h2>'+cookingBtn('timer-form',I('plus',14)+'Таймер','btn-soft')+'</div><div id="cookTimerList">'+timerListHTML()+'</div><p class="set-hint">При запуске звучит короткий сигнал. При сворачивании или блокировке телефона звуковое оповещение не гарантируется. Если таймер закончился в фоне, уведомление появится при возвращении.</p>'+cookingBtn('sound-test',I('clock',14)+' Проверить звук','btn-ghost')+'</section>';
  if(!d){
    wrap.innerHTML=head+'<div class="empty cook-empty"><div class="big">🍳</div><div class="t serif">Что готовим?</div><p>Добавь несколько блюд. Шаги, порции и таймеры сохраняются независимо от меню и избранного.</p></div>'+timers;
    updateCookingTimers();return;
  }
  const r=d.recipe,scale=d.p/r.portionsBase;
  const tabs='<div class="cook-tabs" id="cookDishTabs" aria-label="Блюда в готовке">'+c.dishes.map(x=>'<button class="cook-tab'+(x.id===d.id?' on':'')+'" data-action="cook-select" data-id="'+esc(x.id)+'" aria-pressed="'+(x.id===d.id)+'"><b>'+esc(x.recipe.title)+'</b><small>'+x.p+' порц. · '+x.done.length+'/'+x.recipe.steps.length+' шагов</small></button>').join('')+'</div>';
  const ingredients=r.ingredients.map((i,j)=>{
    const done=d.ingredientsDone.includes(j);
    const prod=ingredientStockName(i.n);
    return '<label class="cook-ing'+(done?' done':'')+'"><input type="checkbox" data-cook-field="ingredient" data-id="'+esc(d.id)+'" data-index="'+j+'"'+(done?' checked':'')+'><span>'+esc(i.n)+(prod?stockDot(prod):'')+'</span><b>'+esc(cookingScaledAmount(i.a,scale))+'</b></label>';
  }).join('');
  const steps=r.steps.map((s,j)=>'<div class="cook-step'+(d.done.includes(j)?' done':'')+'"><label><input type="checkbox" data-cook-field="step" data-id="'+esc(d.id)+'" data-index="'+j+'"'+(d.done.includes(j)?' checked':'')+'><span><b>'+ (j+1)+'.</b> '+esc(s)+'</span></label>'+cookingBtn('timer-form',I('clock',15)+' Таймер','btn-ghost','data-dish="'+esc(d.id)+'" data-step="'+j+'"')+'</div>').join('');
  const total=cookingTotals(c),n=c.containers;
  const macros=k=>'<b>'+fmtN(k.k)+' ккал</b> · Б '+fmtN(k.p)+' · Ж '+fmtN(k.f)+' · У '+fmtN(k.c)+' г';
  const divided=Object.fromEntries(Object.entries(total).map(([k,v])=>[k,v/n]));
  wrap.innerHTML=head+tabs+'<div class="cook-layout"><div><section class="cook-box"><div class="cook-section-head"><h2>'+esc(r.title)+'</h2>'+cookingBtn('remove',I('x',15),'btn-ghost','data-id="'+esc(d.id)+'" aria-label="Убрать блюдо"')+'</div><p class="set-hint">'+esc(r.inventory)+'</p><label class="cook-port">Расчётных порций <input type="number" min="0.5" max="100" step="0.5" data-cook-field="portions" data-id="'+esc(d.id)+'" value="'+d.p+'"></label><p class="set-hint">КБЖУ на весь объём: '+macros(Object.fromEntries(Object.entries(r.kbju).map(([k,v])=>[k,v*d.p])))+(r.kbjuNote?' · '+esc(r.kbjuNote):'')+'</p><h3>Ингредиенты</h3>'+ingredients+'<p class="set-hint">Основные количества пересчитаны. Сложные количества и варианты явно помечены как базовые. Числа в шагах и время готовки остаются исходными; ориентируйся на ингредиенты и готовность блюда.</p>'+recipeSubstitutionHTML(r)+'<h3>Шаги приготовления</h3>'+steps+(r.notes?'<h3>Заметки</h3><div class="notes-box">'+esc(r.notes)+'</div>':'')+'</section></div><aside>'+timers+'<section class="cook-box"><h2>Контейнеры</h2><p class="set-hint">Все выбранные блюда суммарно, при равном распределении.</p><label class="cook-port">Контейнеров <input type="number" min="1" max="100" step="1" value="'+n+'" data-cook-field="containers"></label><p>Весь объём: '+macros(total)+'</p><p class="cook-container-total">На контейнер: '+macros(divided)+'</p><p class="set-hint">Объём контейнера не определяет вес или КБЖУ. Расчёт верен при равномерном распределении всех блюд; альтернативные варианты КБЖУ не включены.</p></section><section class="cook-box"><label class="cook-wake"><input type="checkbox" data-cook-field="wake"'+(c.wake?' checked':'')+'> Не выключать экран</label><p class="set-hint" id="cookWakeStatus"></p>'+cookingBtn('wake','Включить удержание','btn-ghost')+'</section></aside></div>';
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
  const byId=new Map(c.timers.map(t=>[t.id,t]));
  for(const el of $$('[data-timer-clock]')){
    const t=byId.get(el.dataset.timerClock);
    if(t)el.textContent=clockCooking(cookingTimerRemaining(t,Date.now()));
  }
  const global=$('#cookReturn');
  if(global){
    const ts=c.timers.filter(t=>t.status==='running'||t.status==='done');
    global.hidden=currentView()==='cook'||(!c.dishes.length&&!ts.length&&!c.timers.length);
    global.textContent='Готовка: '+c.dishes.length+' блюд'+(ts.length?' · '+ts.map(t=>t.status==='done'?'Готово':clockCooking(cookingTimerRemaining(t,Date.now()))).join(' / '):'');
  }
  const dock=$('#cookDock'),timerBtn=$('#cookDockTimer');
  if(dock) dock.hidden=currentView()!=='cook'||(!c.dishes.length&&!c.timers.length);
  if(timerBtn){
    const running=c.timers.filter(t=>t.status==='running');
    const expired=c.timers.filter(t=>t.status==='done').length;
    const soon=running.length?Math.min(...running.map(t=>cookingTimerRemaining(t,Date.now()))):null;
    timerBtn.textContent='Таймеры'+(expired?' · Готово '+expired:'')+(soon!==null?' · '+clockCooking(soon):'');
  }
}
function openCookTimer(dishId,step){
  const d=S.cooking.dishes.find(x=>x.id===dishId);
  const label=d?d.recipe.title+(Number.isInteger(step)?' - шаг '+(step+1):''):'Таймер';
  openModal('<div class="panel small"><div class="panel-head"><div class="htxt"><div class="panel-title">Новый таймер</div><div class="panel-sub">Задай время самостоятельно</div></div><button class="close-x" data-action="close">'+I('x',17)+'</button></div><div class="panel-body cook-picker"><label class="ed-l" for="cookTimerLabel">Название</label><input class="inp" id="cookTimerLabel" maxlength="120" value="'+esc(label)+'"><div class="cook-time-input"><label>Минуты<input class="inp" id="cookTimerMinutes" type="number" min="0" max="1440" step="1" value="10"></label><label>Секунды<input class="inp" id="cookTimerSeconds" type="number" min="0" max="59" step="1" value="0"></label></div><div class="cook-toolbar">'+[1,3,5,10,15,20,30,45,60].map(n=>cookingBtn('timer-preset',n+' мин','btn-ghost','data-min="'+n+'"')).join('')+'</div></div><div class="panel-foot">'+cookingBtn('timer-start','Запустить','btn-primary','data-dish="'+esc(d?.id||'')+'"')+'</div></div>',{center:true});
}
function changeCookingField(t){
  const c=S.cooking,d=c.dishes.find(d=>d.id===t.dataset.id),key=t.dataset.cookField;
  if(key==='wake'){c.wake=t.checked;saveCooking();syncCookWake();updateCookWakeStatus();return;}
  if(key==='containers'){
    const n=clampCookNumber(t.value,1,100,NaN);
    if(!Number.isFinite(n)){t.value=c.containers;toast('Укажи от 1 до 100 контейнеров');return;}
    c.containers=n;
  }else if(d&&key==='portions'){
    const p=clampCookNumber(t.value,0.5,100,NaN,0.5);
    if(!Number.isFinite(p)){t.value=d.p;toast('Укажи от 0,5 до 100 порций');return;}
    if(p!==d.p&&d.ingredientsDone.length&&!confirm('Изменить порции и сбросить отметки подготовленных ингредиентов?')){t.value=d.p;return;}
    if(p!==d.p)d.ingredientsDone=[];d.p=p;
  }else if(d&&(key==='step'||key==='ingredient')){
    const i=Number(t.dataset.index),limit=key==='step'?d.recipe.steps.length:d.recipe.ingredients.length;
    if(!Number.isInteger(i)||i<0||i>=limit)return;
    const field=key==='step'?'done':'ingredientsDone';
    d[field]=t.checked?[...new Set([...d[field],i])]:d[field].filter(x=>x!==i);
    // Keep scroll position and keyboard focus while checking off steps.
    t.closest(key==='step'?'.cook-step':'.cook-ing')?.classList.toggle('done',t.checked);
    const tab=$$('.cook-tab').find(x=>x.dataset.id===d.id);
    if(tab)tab.querySelector('small').textContent=d.p+' порц. · '+d.done.length+'/'+d.recipe.steps.length+' шагов';
    saveCooking();return;
  }else return;
  saveCooking();renderCooking();
}
function handleCookingAction(a,el){
  const c=S.cooking,id=el.dataset.id,t=c.timers.find(x=>x.id===id);
  if(a==='cook-pick'){pickCookingDish(el.dataset.num);return;}
  if(a==='cook-picker'){openCookPicker();return;}
  if(a==='cook-sound-test'){prepareCookAlarm(true);return;}
  if(a==='cook-jump'){const dest=$('#'+(el.dataset.target==='timers'?'cookTimerSection':'cookDishTabs'));if(dest)dest.scrollIntoView({block:'start',behavior:'smooth'});else openCookPicker();return;}
  if(a==='cook-add'){
    const r=REC_BY_NUM[el.dataset.num],inp=$('#cookPickPortions'),p=clampCookNumber(inp?.value,0.5,100,NaN,0.5);
    if(!r||!Number.isFinite(p)){toast('Укажи от 0,5 до 100 порций');return;}
    if(!addCookingDish(c,r,p,cookingId())){toast('Не больше 30 блюд в одной сессии');return;}
    unlockCookAudio();saveCooking();closeAllModals();go('cook');return;
  }
  if(a==='cook-select'){if(c.dishes.some(d=>d.id===id)){c.active=id;saveCooking();renderCooking();}return;}
  if(a==='cook-remove'){
    const d=c.dishes.find(d=>d.id===id);if(!d)return;
    if(!confirm('Убрать «'+d.recipe.title+'» из готовки? Его таймеры также будут удалены.'))return;
    c.dishes=c.dishes.filter(x=>x.id!==id);c.timers=c.timers.filter(t=>t.dishId!==id);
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
window.addEventListener('pagehide',()=>{if(S.cooking.dishes.length||S.cooking.timers.length)saveCooking();});
setInterval(updateCookingTimers,500);

/* ---------- рендер всех видов ---------- */
function renderAll(){
  rebuildIndexes();
  renderBrand();
  renderNav();
  const v = currentView();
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
$('#searchToggleBtn').innerHTML = I('search',17);
$('#tipsIco').innerHTML = I('info',15);
$('#setIco').innerHTML = I('settings',15);
$('#expIco').innerHTML = I('download',17);
$('#addRecipeBtn').innerHTML = I('plus',15) + 'Добавить блюдо';
$('#randomBtn').innerHTML = I('dice',15) + 'Что приготовить?';

applyTheme();
renderAll();

/* ---------- PWA: service worker (офлайн-режим) ---------- */
if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')){
  window.addEventListener('load', function(){ navigator.serviceWorker.register('./sw.js'); });
}
