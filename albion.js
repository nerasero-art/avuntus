/* Albion Online: спільні дані для сторінок «Ринок» і «Білди».
   Предмети — список ao-bin-dumps (Albion Online Data Project), завантажується в браузері й кешується.
   Іконки — офіційний Render API (render.albiononline.com). Ціни — albion-online-data.com. */
(function(){
const ITEMS_URL='https://raw.githubusercontent.com/ao-data/ao-bin-dumps/master/formatted/items.txt';
const NAMES_URL='https://raw.githubusercontent.com/ao-data/ao-bin-dumps/master/formatted/items.json';
const HOSTS={eu:'https://europe.albion-online-data.com',us:'https://west.albion-online-data.com',asia:'https://east.albion-online-data.com'};
const CITIES=['Caerleon','Bridgewatch','Fort Sterling','Lymhurst','Martlock','Thetford','Brecilien','Black Market'];
const CACHE='ao-items-v1',RCACHE='ao-ru-v1',DAY=864e5;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const PREFIX=/^(Beginner's|Novice's|Journeyman's|Adept's|Expert's|Master's|Grandmaster's|Elder's)\s+/;
const SKIP=/(^UNIQUE_|SKIN|VANITY|_TOKEN|QUESTITEM|TUTORIAL|_NONTRADABLE|TREASURE_|JOURNAL_|FURNITUREITEM|_EMPTY|_FULL|LOOTCHEST|SIEGEHAMMER|_CRYSTALLEAGUE|_FISHINGBAIT_)/;
/* категорія за базовим ідентифікатором */
function catOf(b){
  if(/^(MAIN|2H)_/.test(b))return 'weapon';if(/^OFF_/.test(b))return 'off';
  if(/^HEAD_/.test(b))return 'head';if(/^ARMOR_/.test(b))return 'armor';if(/^SHOES_/.test(b))return 'shoes';
  if(/^CAPE/.test(b))return 'cape';if(/^BAG/.test(b))return 'bag';if(/^MOUNT_/.test(b))return 'mount';
  if(/^MEAL_/.test(b))return 'food';if(/^POTION_/.test(b))return 'potion';
  if(/^(WOOD|ORE|FIBER|HIDE|ROCK|PLANKS|METALBAR|CLOTH|LEATHER|STONEBLOCK)$/.test(b))return 'res';
  if(/ARTEFACT/.test(b))return 'art';return 'other';
}
function parse(txt){
  const B={};
  txt.split('\n').forEach(l=>{
    const m=l.match(/^\s*\d+:\s*([A-Z0-9_@]+)\s*(?::\s*(.*?))?\s*$/);if(!m)return;
    const id=m[1],name=(m[2]||'').trim();const t=id.match(/^T(\d)_/);if(!t||!name||SKIP.test(id))return;
    const tier=+t[1],en=+((id.match(/@(\d)$/)||[0,0])[1]);
    const base=id.replace(/^T\d_/,'').replace(/@\d$/,'').replace(/_LEVEL\d$/,'');
    const o=B[base]||(B[base]={b:base,n:'',v:{}});
    o.v[tier+'.'+en]=id;if(!o.n||tier===4&&en===0)o.n=name.replace(PREFIX,'');
  });
  return Object.values(B).filter(o=>o.n).map(o=>{o.c=catOf(o.b);return o}).sort((a,b)=>a.n.localeCompare(b.n));
}
let items=null,loading=null;
function load(){
  if(items)return Promise.resolve(items);if(loading)return loading;
  try{const c=JSON.parse(get(CACHE)||'null');if(c&&c.at>Date.now()-7*DAY&&Array.isArray(c.d)){items=c.d;return Promise.resolve(items)}}catch(e){}
  const url=window.AO_ITEMS_URL||ITEMS_URL;
  loading=fetch(url).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.text()}).then(t=>{items=parse(t);if(!items.length)throw new Error('empty');put(CACHE,JSON.stringify({at:Date.now(),d:items}));return items}).catch(e=>{loading=null;throw e});
  return loading;
}
const byBase=b=>items&&items.find(o=>o.b===b);
const idOf=(o,t,e)=>o&&(o.v[t+'.'+e]||o.v[t+'.0']||null);
const tiers=o=>[...new Set(Object.keys(o.v).map(k=>+k.split('.')[0]))].sort((a,b)=>a-b);
const enchants=(o,t)=>Object.keys(o.v).filter(k=>+k.split('.')[0]===t).map(k=>+k.split('.')[1]).sort((a,b)=>a-b);
const icon=(id,q,s)=>`https://render.albiononline.com/v1/item/${encodeURIComponent(id)}.png?quality=${q||1}&size=${s||64}`;
/* російські назви: окремий великий файл, вантажимо у фоні раз на тиждень і зберігаємо лише потрібне */
let ru=null,ruLoading=null;const ruCbs=[];
const RU_TIER=/\s+(новичка|ученика|подмастерья|знатока|адепта|эксперта|мастера|грандмастера|старейшины)$/i,RU_TIER0=/^(новичка|ученика|подмастерья|знатока|адепта|эксперта|мастера|грандмастера|старейшины)\s+/i;
function cleanRu(n){return String(n||'').replace(RU_TIER,'').replace(RU_TIER0,'').trim()}
function loadRu(){
  if(ru)return Promise.resolve(ru);if(ruLoading)return ruLoading;
  try{const c=JSON.parse(get(RCACHE)||'null');if(c&&c.at>Date.now()-7*DAY&&c.d){ru=c.d;ruCbs.forEach(f=>f());return Promise.resolve(ru)}}catch(e){}
  ruLoading=fetch(window.AO_NAMES_URL||NAMES_URL).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.json()}).then(arr=>{
    const m={},pri={};(Array.isArray(arr)?arr:[]).forEach(it=>{const id=it&&it.UniqueName,L=it&&it.LocalizedNames;if(!id||!L||!L['RU-RU'])return;const t=id.match(/^T(\d)_/);if(!t)return;
      const base=id.replace(/^T\d_/,'').replace(/@\d$/,'').replace(/_LEVEL\d$/,'');const p=(+t[1]===4?0:10)+(/@\d$/.test(id)?1:0);if(pri[base]!=null&&pri[base]<=p)return;pri[base]=p;m[base]=cleanRu(L['RU-RU'])});
    ru=m;put(RCACHE,JSON.stringify({at:Date.now(),d:m}));ruCbs.forEach(f=>{try{f()}catch(e){}});return ru}).catch(e=>{ruLoading=null;throw e});
  return ruLoading;
}
const ruOf=b=>(ru&&ru[b])||'';
const nm=o=>{if(!o)return '';const r=ruOf(o.b);return r&&r.toLowerCase()!==o.n.toLowerCase()?`${o.n} (${r})`:o.n};
function search(q,cat,max){
  if(!items)return[];q=(q||'').trim().toLowerCase();const out=[];
  for(const o of items){if(cat&&(Array.isArray(cat)?!cat.includes(o.c):o.c!==cat))continue;if(q&&!o.n.toLowerCase().includes(q)&&!o.b.toLowerCase().includes(q)&&!ruOf(o.b).toLowerCase().includes(q))continue;out.push(o);if(out.length>=(max||60))break}
  return out;
}
const server=()=>{const s=get('ao-server');return HOSTS[s]?s:'eu'};
const setServer=s=>{if(HOSTS[s])put('ao-server',s)};
function prices(ids,q,locs){
  const u=`${HOSTS[server()]}/api/v2/stats/prices/${ids.map(encodeURIComponent).join(',')}.json?locations=${encodeURIComponent((locs||CITIES).join(','))}${q?`&qualities=${q}`:''}`;
  return fetch(u).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.json()});
}
function history(id,q,days){
  const d=new Date(Date.now()-(days||30)*DAY),f=x=>`${x.getUTCMonth()+1}-${x.getUTCDate()}-${x.getUTCFullYear()}`;
  const u=`${HOSTS[server()]}/api/v2/stats/history/${encodeURIComponent(id)}.json?date=${f(d)}&locations=${encodeURIComponent(CITIES.join(','))}&qualities=${q||1}&time-scale=24`;
  return fetch(u).then(r=>{if(!r.ok)throw new Error('http '+r.status);return r.json()});
}
/* «вік» ціни в годинах; дата без часового поясу — це UTC */
function ageH(d){if(!d||/^0001/.test(d))return null;const t=Date.parse(/Z$/.test(d)?d:d+'Z');return isNaN(t)?null:Math.max(0,(Date.now()-t)/36e5)}
window.AO={loadRu,nm,ruOf,onRu:f=>ruCbs.push(f),load,search,byBase,idOf,tiers,enchants,icon,prices,history,ageH,server,setServer,CITIES,catOf,parse,get items(){return items}};
})();
