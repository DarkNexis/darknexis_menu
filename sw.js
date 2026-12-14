/* Кулинарная книга: офлайн-кэш */
const CACHE = 'ration-v67';
const PHOTO_CACHE = 'ration-photos-v1';
const PHOTO_MAX = 64;
const PRECACHE = ['./', './index.html', './manifest.webmanifest',
  './styles.css', './recipes.js', './config.js', './app.js', './vkusvill-candidates.json', './audio/timer.wav',
  './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png', './icons/apple-touch-icon.png', './icons/favicon-64.png'];
/* код и данные (в том числе recipes.js) обновляем из сети при каждом открытии
   онлайн, офлайн отдаем из кэша - так правки рецептов с GitHub доходят до
   телефона без переустановки приложения и без изменений в sw.js */
const NET_FIRST = ['index.html', 'styles.css', 'recipes.js', 'config.js', 'app.js', 'vkusvill-candidates.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks =>
    Promise.all(ks.filter(k => k.startsWith('ration-') && k !== CACHE && k !== PHOTO_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* сеть с таймаутом: не дождались ответа за 3.5 с - открываем из кэша.
   cache: 'no-cache' заставляет браузер сверять файл с сервером (If-Modified-Since),
   иначе HTTP-кэш может отдать старый recipes.js и правки с GitHub не дойдут */
function netFirst(request){
  return new Promise(resolve => {
    const timer = setTimeout(() => resolve(null), 3500);
    fetch(request, {cache: 'no-cache'}).then(resp => { clearTimeout(timer); resolve(resp); }).catch(() => { clearTimeout(timer); resolve(null); });
  }).then(resp => {
    if(resp && resp.ok){
      const cl = resp.clone();
      caches.open(CACHE).then(c => c.put(request, cl));
      return resp;
    }
    return caches.open(CACHE).then(async c => (await c.match(request, {ignoreSearch:true})) || (request.mode === 'navigate' ? await c.match('./index.html') : null) || new Response('Offline', {status:503}));
  });
}

/* Images are fetched only on demand; separate, bounded FIFO cache. */
let photoWrites=Promise.resolve();
async function recipePhotoFetch(request){
  const cache=await caches.open(PHOTO_CACHE);
  const cached=await cache.match(request);
  if(cached)return cached;
  try{
    const resp=await fetch(request);
    if(!resp.ok||!/^image\/webp\b/i.test(resp.headers.get('content-type')||''))return resp;
    const clone=resp.clone(),bytes=await clone.arrayBuffer();
    if(bytes.byteLength<=180*1024){
      const copy=new Response(bytes,{status:200,headers:{'Content-Type':'image/webp'}});
      const task=photoWrites.then(async()=>{
        await cache.put(request,copy);
        const keys=await cache.keys();
        for(const k of keys.slice(0,Math.max(0,keys.length-PHOTO_MAX)))await cache.delete(k);
      });
      photoWrites=task.catch(()=>{});
      await photoWrites;
    }
    return resp;
  }catch(e){
    // Uncached optional photos are unavailable offline. Do not cache a replacement.
    return new Response(null,{status:204});
  }
}


/* Safari commonly requests audio via Range. Always slice the cached full WAV,
   never cache a 206 response as if it were the entire sound. */
function resolveAudioRange(header,length){
  const m=String(header||'').match(/^bytes=(\d*)-(\d*)$/i);
  if(!m||(!m[1]&&!m[2])||length<=0)return null;
  let start,end;
  if(!m[1]){
    const suffix=Number(m[2]);
    if(!Number.isSafeInteger(suffix)||suffix<=0)return null;
    start=Math.max(0,length-suffix);end=length-1;
  }else{
    start=Number(m[1]);end=m[2]?Math.min(Number(m[2]),length-1):length-1;
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end))return null;
  }
  return start<0||start>=length||end<start?null:{start,end};
}
async function alarmFetch(request){
  try{
    const cache=await caches.open(CACHE);
    let full=await cache.match(request.url,{ignoreSearch:true});
    if(!full||full.status!==200){
      full=await fetch(request.url,{cache:'no-cache'});
      if(full.status!==200)return full;
      await cache.put(request.url,full.clone());
    }
    const header=request.headers.get('range');
    if(!header)return full;
    const bytes=await full.arrayBuffer(),part=resolveAudioRange(header,bytes.byteLength);
    if(!part)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+bytes.byteLength,'Accept-Ranges':'bytes'}});
    return new Response(bytes.slice(part.start,part.end+1),{status:206,headers:{
      'Content-Type':full.headers.get('content-type')||'audio/wav',
      'Content-Range':'bytes '+part.start+'-'+part.end+'/'+bytes.byteLength,
      'Content-Length':String(part.end-part.start+1),'Accept-Ranges':'bytes'
    }});
  }catch(e){return new Response('',{status:503});}
}

self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if(url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  const path = url.pathname;
  if(url.href.slice(self.registration.scope.length).split('?')[0]==='audio/timer.wav'){e.respondWith(alarmFetch(e.request));return;}
  if(/^images\/recipes\/[a-z0-9-]+\.webp$/.test(url.href.slice(self.registration.scope.length).split('?')[0])){e.respondWith(recipePhotoFetch(e.request));return;}
  const isNetFirst = e.request.mode === 'navigate' || NET_FIRST.some(f => path.endsWith('/' + f));
  if(isNetFirst){ e.respondWith(netFirst(e.request)); return; }
  // иконки и manifest: сначала кэш
  e.respondWith(
    caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch:true})).then(hit => hit || fetch(e.request).then(resp => {
      if(!resp.ok) return resp;
      const cl = resp.clone();
      caches.open(CACHE).then(c => c.put(e.request, cl));
      return resp;
    }))
  );
});
