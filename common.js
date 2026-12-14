/* Общий модуль сайта Aventus: навигация, язык, таймер вайпа и общий прогресс команды.
   Команда работает через Firebase (config.js). Без него всё хранится в браузере. */
(function(){
const C={
be:{aoM:'Рынак',aoB:'Білды',jail:'Тэрмін',all:'Прадметы',items:'Ключы',noto:'Вядомасць',about:'Пра сайт',col:'Калекцыі',farm:'Ферма',map:'Мапа',team:'Каманда',wipeIn:'Вайп праз',wipeNo:'Вайп: пазначце сервер',wipeDone:'Вайп прайшоў',solo:'Без каманды',d:'д',h:'г',m:'хв'},
ru:{aoM:'Рынок',aoB:'Билды',jail:'Срок',all:'Предметы',items:'Ключи',noto:'Известность',about:'О сайте',col:'Коллекции',farm:'Ферма',map:'Карта',team:'Команда',wipeIn:'Вайп через',wipeNo:'Вайп: укажите сервер',wipeDone:'Вайп прошёл',solo:'Без команды',d:'д',h:'ч',m:'мин'},
uk:{aoM:'Ринок',aoB:'Білди',jail:'Термін',all:'Предмети',items:'Ключі',noto:'Відомість',about:'Про сайт',col:'Колекції',farm:'Ферма',map:'Мапа',team:'Команда',wipeIn:'Вайп через',wipeNo:'Вайп: вкажіть сервер',wipeDone:'Вайп минув',solo:'Без команди',d:'д',h:'год',m:'хв'},
it:{aoM:'Mercato',aoB:'Build',jail:'Condanna',all:'Oggetti',items:'Chiavi',noto:'Notorietà',about:'Info',col:'Collezioni',farm:'Fattoria',map:'Mappa',team:'Team',wipeIn:'Wipe tra',wipeNo:'Wipe: indica il server',wipeDone:'Wipe avvenuto',solo:'Senza team',d:'g',h:'h',m:'min'},
en:{aoM:'Market',aoB:'Builds',jail:'Sentence',all:'Items',items:'Keys',noto:'Notoriety',about:'About',col:'Collections',farm:'Farm',map:'Map',team:'Team',wipeIn:'Wipe in',wipeNo:'Wipe: set your server',wipeDone:'Wipe happened',solo:'No team',d:'d',h:'h',m:'min'}};
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang=get('rr-lang');if(!C[lang])lang=({uk:'uk',be:'be',it:'it',en:'en'}[(navigator.language||'').slice(0,2)]||'ru');
const listeners={room:[],auth:[],lang:[]};
const emit=(n,v)=>listeners[n].forEach(f=>{try{f(v)}catch(e){console.error(e)}});

/* ---------- стили навигации ---------- */
const css=document.createElement('style');
css.textContent=`.pages{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap;align-items:center}
.pages a{color:#b7bdc6;text-decoration:none;font-weight:700;font-size:14px;padding:8px 14px;border-radius:20px;background:#1e2127;min-height:40px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.pages a[aria-current]{background:#e0242f;color:#fff}
.pages a.chip{background:none;border:1px solid #3a3f48;font-weight:500}
.pages a.chip b{color:#fff;font-variant-numeric:tabular-nums}
.pages a.chip.warn{border-color:#e0242f}
.pages a.chip i{width:8px;height:8px;border-radius:50%;background:#5b616b;display:inline-block}
.pages a.chip.on i{background:#2fae5f}
.brand{display:flex;align-items:center;gap:clamp(10px,2vw,18px)}
.brand>a{flex:none;display:block;line-height:0}
.brand img{width:clamp(56px,9vw,88px);height:auto;filter:drop-shadow(0 0 14px #1e6bff80)}`;
document.head.appendChild(css);

function fmtLeft(sec){const t=C[lang];sec=Math.max(0,Math.floor(sec));const d=Math.floor(sec/86400),h=Math.floor(sec%86400/3600),m=Math.floor(sec%3600/60);return d?`${d}${t.d} ${h}${t.h}`:h?`${h}${t.h} ${m}${t.m}`:`${m}${t.m}`}

/* ---------- вайп ---------- */
// Сервер вайпается через 7 дней (168 ч) после открытия.
const WEEK=7*86400*1000;
let roomData=null;
const wipe={
  get(){const w=(roomData&&roomData.wipe)||(()=>{try{return JSON.parse(get('rr-wipe'))}catch(e){return null}})();return w&&w.opened?w:null},
  at(){const w=wipe.get();return w?w.opened+WEEK:null},
  set(w){if(team.room)team.setWipe(w);else{put('rr-wipe',w?JSON.stringify(w):null);emit('room',roomData);drawNav()}}
};

function drawNav(){
  const nav=document.getElementById('pages');if(!nav)return;
  const t=C[lang],cur=document.body.dataset.page;
  const at=wipe.at(),left=at?(at-Date.now())/1000:null;
  const wtxt=at==null?t.wipeNo:left<=0?t.wipeDone:`${t.wipeIn} <b>${fmtLeft(left)}</b>`;
  const tm=team.room?esc(team.room.name||team.room.code):t.solo;
  if(document.body.dataset.game==='albion'){const tm=team.room?esc(team.room.name||team.room.code):t.solo;
    nav.innerHTML=[['aoM','albion-market.html'],['aoB','albion-builds.html'],['team','team.html'],['about','about.html']].map(([k,h])=>`<a href="${h}"${cur===k?' aria-current="page"':''}>${t[k]}</a>`).join('')+`<a class="chip${team.room?' on':''}" href="team.html"><i></i>${tm}</a>`;return}
  nav.innerHTML=[['col','collections.html'],['all','catalog.html'],['items','items.html'],['farm','farm.html'],['map','map.html'],['noto','notoriety.html'],['jail','jail.html'],['team','team.html'],['about','about.html']].map(([k,h])=>`<a href="${h}"${cur===k?' aria-current="page"':''}>${t[k]}</a>`).join('')+
   `<a class="chip${left!=null&&left<86400?' warn':''}" href="team.html#wipe">${wtxt}</a><a class="chip${team.room?' on':''}" href="team.html"><i></i>${tm}</a>`;
}
setInterval(drawNav,30000);

/* ---------- команда (Firebase) ---------- */
const team={available:false,reason:'',user:null,room:null,ready:null};
let fb=null,unsubRoom=null,unsubPins=null,pinCbs=[];
let pendingNick='';
const ALPH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode(){const a=new Uint32Array(8);crypto.getRandomValues(a);let s='';a.forEach((v,i)=>{s+=ALPH[v%ALPH.length];if(i===3)s+='-'});return s}
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('load '+src));document.head.appendChild(s)})}
const V='10.12.2',G='https://www.gstatic.com/firebasejs/'+V+'/';

team.ready=(async()=>{
  if(window.FAKE_TEAM){fb=window.FAKE_TEAM}
  else{
    if(!window.FIREBASE_CONFIG){team.reason='noconfig';return}
    try{await loadScript(G+'firebase-app-compat.js');await loadScript(G+'firebase-auth-compat.js');await loadScript(G+'firebase-firestore-compat.js')}
    catch(e){team.reason='blocked';return}
    try{firebase.initializeApp(window.FIREBASE_CONFIG);fb=firebase}catch(e){team.reason='badconfig';return}
  }
  team.available=true;
  const auth=fb.auth(),db=fb.firestore();
  team._db=db;
  auth.onAuthStateChanged(async u=>{
    if(!u){team.user=null;setRoom(null);emit('auth',null);drawNav();return}
    let nick='',room=null;
    try{const s=await db.collection('users').doc(u.uid).get();if(s.exists){const d=s.data();nick=d.nick||'';room=d.room||null}}catch(e){}
    team.user={uid:u.uid,email:u.email,nick:nick||pendingNick||(u.email||'').split('@')[0]};
    emit('auth',team.user);
    if(room)await watch(room);else setRoom(null);
    drawNav();
  });
})();

function setRoom(r){team.room=r;roomData=r?r.data:null;emit('room',roomData);drawNav()}
async function watch(code){
  if(unsubRoom){unsubRoom();unsubRoom=null}
  if(unsubPins){unsubPins();unsubPins=null}
  const db=team._db,ref=db.collection('rooms').doc(code);
  return new Promise(res=>{
    let first=true;
    unsubRoom=ref.onSnapshot(s=>{
      if(!s.exists){setRoom(null);if(team.user)db.collection('users').doc(team.user.uid).set({room:null},{merge:true});if(first){first=false;res(false)}return}
      const d=s.data();setRoom({code,name:d.name,owner:d.owner,data:d});
      if(first){first=false;res(true)}
    },()=>{setRoom(null);if(first){first=false;res(false)}});
    unsubPins=ref.collection('pins').onSnapshot(qs=>{const list=qs.docs.map(x=>Object.assign({id:x.id},x.data()));pinCbs.forEach(f=>f(list))},()=>{});
  });
}
const FP=(a,b)=>new fb.firestore.FieldPath(a,b),DEL=()=>fb.firestore.FieldValue.delete();
function need(){if(!team.available)throw new Error('noteam');if(!team.user)throw new Error('noauth')}
Object.assign(team,{
  async register(email,pass,nick){if(!team.available)throw new Error('noteam');pendingNick=nick;const c=await fb.auth().createUserWithEmailAndPassword(email,pass);await team._db.collection('users').doc(c.user.uid).set({nick,room:null},{merge:true});team.user={uid:c.user.uid,email,nick};emit('auth',team.user);drawNav()},
  async login(email,pass){if(!team.available)throw new Error('noteam');await fb.auth().signInWithEmailAndPassword(email,pass)},
  async logout(){if(unsubRoom)unsubRoom();if(unsubPins)unsubPins();unsubRoom=unsubPins=null;await fb.auth().signOut()},
  async setNick(n){need();team.user.nick=n;await team._db.collection('users').doc(team.user.uid).set({nick:n},{merge:true});if(team.room)await team._db.collection('rooms').doc(team.room.code).update(FP('members',team.user.uid),n);emit('auth',team.user)},
  async createRoom(name){need();const code=newCode();const u=team.user;
    await team._db.collection('rooms').doc(code).set({name:name||'Aventus',owner:u.uid,created:Date.now(),members:{[u.uid]:u.nick},ticks:{},farms:{},wipe:wipe.get()||null});
    await team._db.collection('users').doc(u.uid).set({room:code},{merge:true});await watch(code);return code},
  async joinRoom(code){need();code=String(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!==8)throw new Error('badcode');code=code.slice(0,4)+'-'+code.slice(4);
    const ref=team._db.collection('rooms').doc(code);let s;try{s=await ref.get()}catch(e){throw new Error('badcode')}if(!s.exists)throw new Error('badcode');
    await ref.update(FP('members',team.user.uid),team.user.nick);await team._db.collection('users').doc(team.user.uid).set({room:code},{merge:true});await watch(code);return code},
  async leaveRoom(){need();if(!team.room)return;const code=team.room.code;try{await team._db.collection('rooms').doc(code).update(FP('members',team.user.uid),DEL())}catch(e){}
    if(unsubRoom)unsubRoom();if(unsubPins)unsubPins();unsubRoom=unsubPins=null;await team._db.collection('users').doc(team.user.uid).set({room:null},{merge:true});setRoom(null)},
  async rotateCode(){need();const r=team.room;if(!r||r.owner!==team.user.uid)throw new Error('notowner');
    const db=team._db,old=db.collection('rooms').doc(r.code),code=newCode(),d=Object.assign({},r.data,{members:{[team.user.uid]:team.user.nick}});
    await db.collection('rooms').doc(code).set(d);
    const pins=await old.collection('pins').get();for(const p of pins.docs){await db.collection('rooms').doc(code).collection('pins').doc(p.id).set(p.data());await p.ref.delete()}
    await db.collection('users').doc(team.user.uid).set({room:code},{merge:true});await watch(code);await old.delete();return code},
  async deleteRoom(){need();const r=team.room;if(!r||r.owner!==team.user.uid)throw new Error('notowner');const old=team._db.collection('rooms').doc(r.code);
    const pins=await old.collection('pins').get();for(const p of pins.docs)await p.ref.delete();
    if(unsubRoom)unsubRoom();if(unsubPins)unsubPins();unsubRoom=unsubPins=null;await old.delete();await team._db.collection('users').doc(team.user.uid).set({room:null},{merge:true});setRoom(null)},
  async kick(uid){need();const r=team.room;if(!r||r.owner!==team.user.uid)return;await team._db.collection('rooms').doc(r.code).update(FP('members',uid),DEL())},
  setTick(key,on){if(!team.room)return;team._db.collection('rooms').doc(team.room.code).update(FP('ticks',key),on?team.user.uid:DEL()).catch(e=>console.error(e))},
  clearTicks(){if(!team.room)return;team._db.collection('rooms').doc(team.room.code).update({ticks:{}})},
  setFarm(id,obj){if(!team.room)return;team._db.collection('rooms').doc(team.room.code).update(FP('farms',id),obj?JSON.stringify(obj):DEL()).catch(e=>console.error(e))},
  setBuild(id,obj){if(!team.room)return;team._db.collection('rooms').doc(team.room.code).update(FP('builds',id),obj?JSON.stringify(obj):DEL()).catch(e=>console.error(e))},
  setWipe(w){if(!team.room)return;team._db.collection('rooms').doc(team.room.code).update({wipe:w||null}).catch(e=>console.error(e))},
  onPins(cb){pinCbs.push(cb)},
  addPin(p){if(!team.room)return;team._db.collection('rooms').doc(team.room.code).collection('pins').add(Object.assign({},p,{by:team.user.uid,at:Date.now()}))},
  delPin(id){if(!team.room)return;team._db.collection('rooms').doc(team.room.code).collection('pins').doc(id).delete()},
  async sendFeedback(f){await team.ready;if(!team.available)throw new Error('noteam');
    const s=v=>String(v||'').slice(0,2000);
    await team._db.collection('feedback').add({msg:s(f.msg),nick:s(f.nick).slice(0,40),kind:s(f.kind).slice(0,10),contact:s(f.contact).slice(0,100),lang:lang,page:s(f.page).slice(0,40),at:Date.now()})},
  memberName(uid){return (roomData&&roomData.members&&roomData.members[uid])||''}
});

window.COMMON={
  get lang(){return lang},
  setLang(l){if(!C[l])return;lang=l;put('rr-lang',l);drawNav();emit('lang',l)},
  t:k=>C[lang][k],esc,get,put,fmtLeft,wipe,team,
  on(n,f){listeners[n].push(f)},
  get room(){return roomData},
  drawNav
};
function brand(){const h=document.querySelector('.top h1');if(!h||h.parentElement.classList.contains('brand'))return;
  const w=document.createElement('div');w.className='brand';h.parentNode.insertBefore(w,h);
  w.innerHTML='<a href="index.html" aria-label="Aventus"><img src="img/logo.png" alt="Aventus" width="88" height="88"></a>';w.appendChild(h)}
function boot(){brand();drawNav()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
