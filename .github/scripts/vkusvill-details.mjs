import { readFile } from 'node:fs/promises';

async function details(fetcher,log,targets){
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

  const tool=list?.tools?.find(t=>t.name==='vkusvill_product_details');
  if(!tool?.inputSchema?.properties?.id)throw Error('detail schema missing');
  let n=0;
  for(const t of targets){
    try{
      const r=await rpc('tools/call',{name:tool.name,arguments:{id:Number(t.sku)}});
      if(r?.isError)throw Error('tool error');
      const possible=[r?.structuredContent];
      for(const x of r?.content||[]){if(x.type==='text')try{possible.push(JSON.parse(x.text))}catch{}}
      let p;
      for(const x of possible){if(x?.ok===false)continue;const d=x?.data??x;for(const y of [d,d?.item,d?.product,...(Array.isArray(d?.items)?d.items:[])])if(y&&String(y.id??y.xml_id)===t.sku&&typeof y.name==='string'){p=y;break;}if(p)break;}
      if(!p)throw Error('exact product not recognized; keys '+JSON.stringify(Object.keys(possible[0]?.data||possible[0]||{})));
      log('VV_DETAIL '+JSON.stringify({name:t.name,sku:t.sku,title:p.name,price:p.price,unit:p.unit,weight:p.weight,description:String(p.description||'').slice(0,600),url:p.url,properties:p.properties,updated:new Date().toISOString().slice(0,10)}));n++;
    }catch(e){log('VV_DETAIL_ERROR '+JSON.stringify({sku:t.sku,error:String(e.message||e).slice(0,300)}));}
  }
  log('VV_DETAIL_SUMMARY '+JSON.stringify({requested:targets.length,matched:n}));
  if(n!==targets.length)throw Error('some exact products unavailable');
}

const snapshot=JSON.parse(await readFile('vkusvill-candidates.json','utf8'));
const targets=Object.entries(snapshot.confirmed||{}).flatMap(([name,ps])=>ps.filter(p=>p.store==='ВкусВилл'&&(!p.updated||p.source.includes('архив'))).map(p=>({name,sku:p.sku})));
try{await details(fetch,console.log,targets);}catch(e){console.error('VV_FATAL '+JSON.stringify({error:String(e.message||e)}));process.exitCode=1;}
