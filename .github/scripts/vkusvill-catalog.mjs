import { readFile, writeFile } from 'node:fs/promises';

function cleanName(s){return String(s||'').replace(/&nbsp;|&#160;/g,' ').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim().slice(0,250);}
function validUrl(s){if(typeof s!=='string')return '';try{const u=new URL(s);return u.protocol==='https:'&&['vkusvill.ru','www.vkusvill.ru'].includes(u.hostname)&&!u.username&&!u.password?u.href:'';}catch{return '';}}
function unwrap(r){
  if(r?.isError)throw Error('tool returned isError');
  const possible=[r?.structuredContent];
  for(const p of r?.content||[]){if(p.type==='text')try{possible.push(JSON.parse(p.text))}catch{}}
  for(const p of possible){if(p?.ok===true&&Array.isArray(p.data?.items))return p.data;if(Array.isArray(p?.products))return {items:p.products,meta:{}};}
  throw Error('unrecognized public catalog result');
}
function convert(p,canonical,date){
  if(!p||typeof p.name!=='string'||!Number.isSafeInteger(Number(p.id))||Number(p.id)<=0)return null;
  if(p.price?.currency&&p.price.currency!=='RUB')return null;
  const price=Number(p.price?.current);
  if(!Number.isFinite(price)||price<=0||price>10000000)return null;
  const unit=String(p.unit||'').trim().toLowerCase().replace(/\.$/,'');
  const name=cleanName(p.name),w=p.weight,weight=w&&typeof w==='object'&&Number(w.value)>0?Number(w.value)+' '+String(w.unit||''):'';
  let qty=null,measure='';
  if(unit==='кг'){qty=1000;measure='г';}
  else if(unit==='л'){qty=1000;measure='мл';}
  else if(['шт','штука','упак','упаковка'].includes(unit)){
    const count=name.match(/(?:^|[\s,])(\d+)\s*шт\.?(?:$|[\s,])/i);
    if(count&&Number(count[1])>0){qty=Number(count[1]);measure='шт';}
    else if(canonical==='Яйца куриные С1'&&/в упаковке\s+(?:1|один)\s+десяток/i.test(String(p.description||''))){qty=10;measure='шт';}
    else if(!/^(Яйца куриные С1|Булочки для бургеров|Тортильи пшеничные)$/.test(canonical)&&w&&Number(w.value)>0&&['кг','г','л','мл','шт'].includes(w.unit)){qty=Number(w.value)*(['кг','л'].includes(w.unit)?1000:1);measure=['кг','г'].includes(w.unit)?'г':['л','мл'].includes(w.unit)?'мл':'шт';}
  }
  if(!(qty>0&&qty<=1000000)){qty=null;measure='';}
  return {sku:String(p.id),name,price,priceUnit:unit,weight,qty,unit:measure,url:validUrl(p.url),updated:date};
}

async function collect(fetcher,log,rows,stamp,pause=()=>Promise.resolve()){
  const endpoint = 'https://mcp.vkusvill.ru/mcp';
  let session = '', protocol = '', seq = 0;
  async function rpc(method, params, notify = false) {
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
    if (session) headers['Mcp-Session-Id'] = session;
    if (protocol) headers['MCP-Protocol-Version'] = protocol;
    const id = ++seq;
    const body = { jsonrpc: '2.0', method, params };
    if (!notify) body.id = id;
    const response = await fetcher(endpoint, {
      method: 'POST', headers, body: JSON.stringify(body),
      redirect: 'error', signal: AbortSignal.timeout(20000)
    });
    log(JSON.stringify({ stage: method, http: response.status, type: response.headers.get('content-type'), session: Boolean(response.headers.get('mcp-session-id')) }));
    if (!response.ok) throw Error(method + ' HTTP ' + response.status);
    session = response.headers.get('mcp-session-id') || session;
    if (notify) return;
    let message;
    if ((response.headers.get('content-type') || '').includes('text/event-stream')) {
      const reader = response.body.getReader(), decoder = new TextDecoder();
      let buffer = '', bytes = 0;
      const parse = block => {
        const data = block.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trimStart()).join('\n');
        try { const x = JSON.parse(data); return x.id === id ? x : undefined; } catch { return undefined; }
      };
      try {
        while (!message) {
          const { done, value } = await reader.read();
          if (done) { message = parse(buffer + decoder.decode()); break; }
          bytes += value.byteLength;
          if (bytes > 2_000_000) throw Error('SSE response exceeds limit');
          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split(/\r?\n\r?\n/); buffer = blocks.pop();
          for (const block of blocks) { message = parse(block); if (message) break; }
        }
      } finally { reader.cancel().catch(() => {}); }
    } else {
      message = await response.json();
    }
    if (!message || message.id !== id) throw Error(method + ': missing matching response');
    if (message.error) throw Error(method + ': JSON-RPC error ' + message.error.code + ' ' + String(message.error.message || '').slice(0, 150));
    return message.result;
  }
  const init = await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'darknexis-menu-probe', version: '0.1' } });
  if (typeof init?.protocolVersion !== 'string') throw Error('missing protocol version');
  protocol = init.protocolVersion;
  await rpc('notifications/initialized', {}, true);
  const list = await rpc('tools/list', {});
  const search = list?.tools?.find(t => t.name === 'vkusvill_products_search');
  if (!search?.inputSchema?.properties?.q) throw Error('search tool or q schema missing');
  const props = search.inputSchema.properties;
  log(JSON.stringify({ stage: 'search schema', properties: props, required: search.inputSchema.required || [] }));

  log(JSON.stringify({stage:'public tools',tools:list.tools.map(t=>t.name),detailSchema:list.tools.find(t=>t.name==='vkusvill_product_details')?.inputSchema||null}));
  const output={schema:1,generatedAt:stamp,region:'public',requestedRegion:'Тверь',items:Object.create(null),skipped:Object.create(null),errors:Object.create(null)};
  let consecutive=0,stopped=false,queried=0;
  for(const row of rows){
    if(row.skip){output.skipped[row.name]=row.skip;continue;}
    if(stopped){output.errors[row.name]='not attempted after repeated failures';continue;}
    const args={q:row.query};
    if(Object.hasOwn(props,'page'))args.page=1;
    if(Object.hasOwn(props,'limit'))args.limit=3;
    if(props.mode?.enum?.includes('custom')&&props.fields?.items?.enum){args.mode='custom';args.fields=['id','name','description','price','unit','weight','url'].filter(x=>props.fields.items.enum.includes(x));}
    else if(props.mode?.enum?.includes('full'))args.mode='full';
    try{
      queried++;
      const data=unwrap(await rpc('tools/call',{name:search.name,arguments:args}));
      const items=data.items.slice(0,3).map(p=>convert(p,row.name,stamp.slice(0,10))).filter(Boolean);
      output.items[row.name]=items;consecutive=0;
      log('VV_ROW '+JSON.stringify({name:row.name,query:row.query,items,personalized:data.meta?.personalized??null}));
    }catch(e){output.errors[row.name]=String(e.message||e).slice(0,180);log('VV_ERROR '+JSON.stringify({name:row.name,error:output.errors[row.name]}));if(++consecutive>=3)stopped=true;}
    await pause();
  }
  log('VV_SUMMARY '+JSON.stringify({catalog:rows.length,queried,matched:Object.values(output.items).filter(x=>x.length).length,skipped:Object.keys(output.skipped).length,errors:Object.keys(output.errors).length,region:output.region}));
  return output;
}

const config=JSON.parse((await readFile('config.js','utf8')).split('const CONFIG = ')[1].trim().replace(/;$/,''));
const overrides={"Фарш из птицы":"фарш из цыплят бройлеров 500 г","Филе куриной грудки / индейки":"филе грудки куриное охлажденное","Готовое запеченное филе грудки":"филе грудки куриной запеченное 200 г","Яйца куриные С1":"яйцо куриное С1","Молоко УХТ 2.5-3.2%":"молоко ультрапастеризованное 2,5%","Рис круглозерный или жасмин":"рис жасмин","Паста из твердых сортов (фузилли, спагетти)":"макароны фузилли твердые сорта","Молодой картофель мелкий":"картофель молодой","Масло сливочное 82.5%":"масло сливочное 82,5%","Коктейли Exponenta":"Exponenta коктейль","Коктейль Shock, 40 г белка":"Shock коктейль 40 г белка","Творожный сливочный сыр":"сыр сливочный творожный","Печенье песочное (типа Юбилейного)":"печенье песочное","Удон (пшеничная лапша)":"лапша удон","Хлеб тостовый / бриоши":"хлеб тостовый","Базилик свежий или сушеный":"базилик сушеный","Ягоды замороженные (вишня, клубника, черника)":"вишня замороженная","Яблоки крепкие кисло-сладкие":"яблоки кисло-сладкие","Груши крепкие":"груша","Соевый соус легкий":"соус соевый","Имбирь свежий (корень)":"корень имбиря","Кунжут (семена)":"семена кунжута","Арахисовая паста 100%":"арахисовая паста без сахара","Какао с сахаром (Несквик)":"какао напиток растворимый","Оливковое масло для жарки":"оливковое масло рафинированное","Оливковое масло для салатов":"оливковое масло extra virgin","Пломбир с коротким составом":"мороженое пломбир","Зерна кукурузы для попкорна":"кукуруза для попкорна","Сгущенное молоко или джем":"молоко сгущенное","Японский карри (кубики или паста)":"японский карри","Тортильи пшеничные":"лепешки тортильи пшеничные","Греческий йогурт":"йогурт греческий натуральный","Творог 9%":"творог 9%","Моцарелла для пиццы":"сыр моцарелла для пиццы","Сыр гауда":"сыр гауда","Сыр пармезан":"сыр пармезан","Черный молотый перец":"перец черный молотый","Зеленый горошек замороженный":"горошек зеленый замороженный","Огурцы гладкие":"огурцы гладкие свежие","Лаваш армянский листовой":"лаваш армянский тонкий"};
const skip={"Домашние сырники (готовые)":"домашний продукт; не заменять магазинным без согласования","Специи по вкусу":"обобщенная позиция","Зелень свежая":"обобщенная позиция","Желатин + ванильный сахар":"два разных продукта","Вода, кофе молотый, черный и мятный чай":"несколько разных продуктов","Витамин D, 4000 МЕ":"не продукт для расчета себестоимости рецептов","Омега-3":"не продукт для расчета себестоимости рецептов","Магний бисглицинат, 300-400 мг":"не продукт для расчета себестоимости рецептов","Рукав для запекания":"расходник, не ингредиент","Гейнер":"точный бренд/упаковка нужны отдельно","Креатин моногидрат":"точный бренд/упаковка нужны отдельно","Смеси Магги для запекания":"нужен точный вариант смеси"};
const rows=config.stock.map(p=>({name:p.name,query:overrides[p.name]||p.name,skip:skip[p.name]||''}));
try{const data=await collect(fetch,console.log,rows,new Date().toISOString(),()=>new Promise(r=>setTimeout(r,350)));await writeFile('vkusvill-candidates.json',JSON.stringify(data,null,2)+'\n');if(!Object.values(data.items).some(x=>x.length))process.exitCode=1;}catch(e){console.error('VV_FATAL '+JSON.stringify({error:String(e.message||e),cause:String(e.cause?.code||'')}));process.exitCode=1;}
