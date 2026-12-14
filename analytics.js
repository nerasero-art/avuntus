/* Статистика посещений: Google Analytics (через Firebase) с баннером согласия на cookies.
   Счётчик загружается только после нажатия «Принять». Код счётчика — window.GA_ID в config.js. */
(function(){
const ID=window.GA_ID;
if(!ID||!/^G-[A-Z0-9]{4,20}$/.test(ID))return;
const T={
be:{t:'Мы выкарыстоўваем cookies Google Analytics, каб ведаць, колькі людзей заходзіць на сайт. Без вашай згоды статыстыка не збіраецца.',ok:'Прыняць',no:'Адхіліць',more:'Падрабязней'},
ru:{t:'Мы используем cookies Google Analytics, чтобы знать, сколько людей заходит на сайт. Без вашего согласия статистика не собирается.',ok:'Принять',no:'Отклонить',more:'Подробнее'},
uk:{t:'Ми використовуємо cookies Google Analytics, щоб знати, скільки людей заходить на сайт. Без вашої згоди статистика не збирається.',ok:'Прийняти',no:'Відхилити',more:'Детальніше'},
it:{t:'Usiamo i cookie di Google Analytics per sapere quante persone visitano il sito. Senza il tuo consenso le statistiche non vengono raccolte.',ok:'Accetta',no:'Rifiuta',more:'Dettagli'},
en:{t:'We use Google Analytics cookies to know how many people visit the site. No statistics are collected without your consent.',ok:'Accept',no:'Decline',more:'Details'}};
const K='rr-consent';
const get=()=>{try{return localStorage.getItem(K)}catch(e){return null}};
const put=v=>{try{if(v==null)localStorage.removeItem(K);else localStorage.setItem(K,v)}catch(e){}};
const lang=()=>{let l;try{l=localStorage.getItem('rr-lang')}catch(e){}return T[l]?l:({uk:'uk',be:'be',it:'it',en:'en'}[(navigator.language||'').slice(0,2)]||'ru')};
let loaded=false;
function load(){
  if(loaded)return;loaded=true;
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){window.dataLayer.push(arguments)};
  gtag('js',new Date());
  gtag('config',ID,{page_title:document.title});
  const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ID);
  document.head.appendChild(s);
}
function banner(){
  if(document.getElementById('cc'))return;
  const t=T[lang()];
  const st=document.createElement('style');
  st.textContent=`#cc{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:760px;margin:0 auto;background:#14161a;color:#eef0f3;border:1px solid #2f343d;border-radius:16px;box-shadow:0 12px 40px #0009;padding:16px 18px;display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;font:15px/1.5 Rubik,system-ui,sans-serif}
#cc p{margin:0;flex:1 1 320px}#cc a{color:#7fb0ff}
#cc .b{display:flex;gap:8px;flex-wrap:wrap}
#cc button{min-height:44px;padding:0 18px;border-radius:22px;border:1px solid #3a3f48;background:none;color:#eef0f3;font:inherit;font-weight:700;cursor:pointer}
#cc button.y{background:#1e6bff;border-color:#1e6bff;color:#fff}`;
  document.head.appendChild(st);
  const d=document.createElement('div');d.id='cc';d.setAttribute('role','dialog');d.setAttribute('aria-label','Cookies');
  d.innerHTML=`<p>${t.t} <a href="about.html#privacy">${t.more}</a></p><div class="b"><button type="button" data-v="no">${t.no}</button><button type="button" class="y" data-v="yes">${t.ok}</button></div>`;
  d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;put(b.dataset.v);d.remove();if(b.dataset.v==='yes')load();try{dispatchEvent(new Event('av-consent'))}catch(e){}});
  document.body.appendChild(d);
}
window.AV_CONSENT={
  get:get,
  reset(){put(null);if(loaded){location.reload();return}banner()}
};
const c=get();
if(c==='yes')load();
else if(c!=='no'){if(document.body)banner();else document.addEventListener('DOMContentLoaded',banner)}
})();
