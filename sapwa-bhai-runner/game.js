// Khel ka dimaag: lobby, dukaan, wardrobe, levels, daud, muqabla, nateeja
'use strict';
{
const $=i=>document.getElementById(i),show=(i,v)=>$(i).classList.toggle('hide',!v),fmt=n=>n.toLocaleString('en-IN');
const KEY='sapwa-runner-v1',PRICE=[0,0,300,900,2500,6000];
const fresh=()=>({coins:0,level:1,sel:'sapwa',own:['sapwa'],items:Object.fromEntries(SLOTS.map((s,i)=>[s,i<3?[1]:[]])),eq:{},done:{},seen:[],set:{m:1,s:1,v:1},t:0});
let S=fresh();try{const q=JSON.parse(localStorage.getItem(KEY));if(q&&q.level)S={...fresh(),...q}}catch(e){}
let dbRef=null,dbT=0;
function save(cloud){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(cloud&&dbRef){clearTimeout(dbT);dbT=setTimeout(()=>dbRef.set({json:JSON.stringify(S)}).catch(()=>{}),1500)}}
// cloud mein nijee save (agar yahan uplabdh ho), taaki doosre phone par bhi progress mile
(async()=>{try{if(!window.claude?.use)return;const[db,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;const ref=db.doc('data/users/'+id+'/save/main'),q=await ref.get();if(q.exists){const r=JSON.parse(q.data().json);if(r&&r.level&&(r.level>S.level||r.level===S.level&&r.coins>S.coins&&r.t>S.t)&&mode==='lobby'){S={...fresh(),...r};save();Snd.on=S.set;refresh();setChar(S.sel)}}else if(q.metadata?.fromCache)return;dbRef=ref}catch(e){}})();

let R;try{R=new Renderer($('cv'))}catch(e){$('lt2').textContent='Is phone/browser mein 3D (WebGL2) band hai. Chrome ya Safari ka naya version try karo.';throw e}
const atlas=new Atlas(R);atlas.up();
const RICH={shirt:4,pants:4,shoes:4,jacket:0,glasses:3,chain:4,watch:4,crown:0},baseFit=id=>chOf(id).fam?RICH:OLD,fitOf=id=>({...baseFit(id),...S.eq[id]});
var OLD={shirt:1,pants:1,shoes:1,jacket:0,glasses:0,chain:0,watch:0,crown:0};
const guest=()=>heroOf(S.level),can=id=>S.own.includes(id)||id===guest()&&S.seen.includes(Math.floor((S.level-1)/20));
let mode='load',time=0,env,envKey='',actor,rival,G=null,parts=[],drag=null,rotY=.25,rotV=0,camP={eye:[0,1.4,6],at:[0,1,0],fov:.9,off:0},preview=null,panel='',slot='shirt',pvChar=null,dpr=Math.min(devicePixelRatio||1,2),slow=0,frames=0;
const chunks=new Map();
function getChunks(e){if(!chunks.has(e)){if(chunks.size>2){const k=[...chunks.keys()].find(k=>k!==env?.i);chunks.get(k).forEach(m=>R.free(m));chunks.delete(k)}chunks.set(e,[chunk(R,e,0),chunk(R,e,1)])}return chunks.get(e)}
function setEnv(e,t){const k=e+'|'+t;if(k===envKey)return;envKey=k;env=envAt(e,t);env.i=e;getChunks(e)}
const obM={};for(const k in OB){const g=new Geo;OB[k].b(g);obM[k]=R.mesh(g)}
const coinM=(()=>{const g=new Geo;g.cyl([0,0,-.035],.3,.3,.07,GOLD,MT.metal,{rot:[1.57,0,0],seg:22});g.tor([0,0,0],.29,.045,0xffe08a,MT.metal,{seg:22});for(const z of[.045,-.045])g.tube([[.09,.1],[.0,.14],[-.1,.09],[-.06,.01],[.06,-.03],[.1,-.1],[0,-.145],[-.1,-.1]].map(p=>[p[0],p[1],z]),.022,0xb8720a,MT.metal,{seg:6});return R.mesh(g)})();
const podM=(()=>{const g=new Geo;g.cyl([0,0,0],1.42,1.36,.12,0x5b21b6,MT.gloss,{seg:40});g.cyl([0,.12,0],1.15,1.1,.1,0xffffff,MT.gloss,{seg:40});g.tor([0,.13,0],1.36,.035,GOLD,MT.metal,{rot:[1.57,0,0],seg:40});for(let i=0;i<20;i++){const a=i/20*TAU;g.ell([Math.cos(a)*1.4,.06,Math.sin(a)*1.4],.045,0xfff0a0,MT.glow,{seg:7})}return R.mesh(g)})();
const finM=(()=>{const g=new Geo;for(const k of[-1,1]){g.cyl([k*2.7,0,0],.2,.17,3.7,0xffffff,MT.gloss,{seg:14});for(let i=0;i<7;i++)g.tor([k*2.7,.3+i*.52,0],.2,.06,i%2?0xe4283a:GOLD,MT.gloss,{rot:[1.57,0,0]});g.ell([k*2.7,3.9,0],.3,GOLD,MT.metal)}g.rbox([0,3.75,0],[5.2,1.1,.2],.1,0x5b21b6,MT.gloss);g.sign([0,3.75,.12],4,.98,SU(13));for(let i=0;i<12;i++)for(let j=0;j<2;j++)g.box([(i-5.5)*.38,.01,(j-.5)*.38],[.38,.02,.38],(i+j)%2?0xffffff:0x111118,0);g.cyl([0,0,-5],2.25,2.15,.16,0x5b21b6,MT.gloss,{seg:44});g.tor([0,.16,-5],2.15,.05,GOLD,MT.metal,{rot:[1.57,0,0],seg:44});for(let i=0;i<24;i++){const a=i/24*TAU;g.ell([Math.cos(a)*2.24,.08,-5+Math.sin(a)*2.24],.05,0xfff0a0,MT.glow,{seg:6})}return R.mesh(g)})();
const skyM=R.mesh((()=>{const g=new Geo;g.b=0;g.ell([0,0,0],.01,0,0,{seg:4});return g})());

/* ---------- chhoti tasveerein (3D se) ---------- */
const thumbs=new Map(),tq=[];const TE={...envAt(0,0),sun:[.4,.8,.9],night:0,flut:0};
function thumb(k){if(thumbs.has(k))return thumbs.get(k);if(!tq.includes(k))tq.push(k);return''}
const th=(k)=>`<img alt="" data-th="${k}" src="${thumb(k)||'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'}">`;
function doThumb(k){const[t,id,s,l]=k.split('|'),c=chOf(id),N=Math.min(180,R.cv.width,R.cv.height);let cam;if(t==='c'){const a=new Actor(R,c,{shirt:4,pants:4,shoes:4,jacket:c.fem?0:4,glasses:c.i%3===2?4:0,chain:4,watch:4,crown:c.i%5===0?4:0});a.t=.2;a.blink=9;a.emo='confident';a.state='proud';for(let i=0;i<60;i++)a.update(1/50);a.ry=.35;a.draw();const h=c.scale;cam={eye:[0,1.5*h,3.6],at:[0,1.27*h,0],fov:.52*h+.03,sh:3}}
 else{const m=Actor.slot(R,c,s,+l),b=m.bb,q=[0,1,2].map(i=>(b[0][i]+b[1][i])/2);if(s==='shoes'||s==='watch'){R.draw(m,M4.trs([0,0,0]))}else R.draw(m,M4.trs([0,0,0]));const r=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1])*.5,e=s==='shoes'?[.5,.55,.9]:s==='watch'?[.95,.15,.4]:s==='crown'?[.1,.25,1]:[.25,.12,1],n=nrm(e);const D=Math.max(r*3.3,.35);cam={eye:q.map((v,i)=>v+n[i]*D),at:q,fov:.62,sh:3}}
 R.render(cam,TE,0,null,[0,0,N,N]);const cv=document.createElement('canvas');cv.width=cv.height=N;cv.getContext('2d').drawImage(R.cv,0,R.cv.height-N,N,N,0,0,N,N);const u=cv.toDataURL();thumbs.set(k,u);document.querySelectorAll(`[data-th="${k}"]`).forEach(i=>i.src=u)}

/* ---------- UI ---------- */
const coinS='<span class="co"><svg><use href="#coin"/></svg>';
function refresh(){document.querySelectorAll('.coins').forEach(e=>e.textContent=fmt(S.coins));$('plv').textContent=S.level>300?'Sab level poore!':`Level ${S.level} · ${ENV[levelInfo(Math.min(300,S.level)).env].n}`}
let toT;function toast(t){$('toast').textContent=t;show('toast',1);clearTimeout(toT);toT=setTimeout(()=>show('toast',0),3600)}
function setChar(id){S.sel=can(id)?id:'sapwa';actor=new Actor(R,chOf(S.sel),fitOf(S.sel));actor.emo='happy';$('cname').textContent=actor.c.name;save()}
function go(m){mode=m;for(const i of['lobby','sheet','hud','res','pau2','story'])show(i,i===m);if(m==='lobby'||m==='sheet'){const I=levelInfo(Math.min(300,S.level));setEnv(I.bonus?I.ch%10:I.env,I.tm===2?0:I.tm);Snd.play('lobby');G=null;rival=null}}
function lobby(){hideB();go('lobby');setChar(S.sel);refresh();rotY=.25;preview=null;$('sheet').classList.remove('full');parts=[]}
const bub=[{},{}],lastL={},SHOW={shirt:'showtop',jacket:'showtop',chain:'showtop',pants:'showleg',shoes:'showleg',watch:'showwrist',glasses:'showhead',crown:'showhead'};
function pose(st,sec=2.6,emo='happy'){const a=actor;a.set(st,emo);clearTimeout(a.pt);a.pt=setTimeout(()=>{if(a===actor&&mode!=='hud'&&a.state===st)a.set('idle','happy')},sec*1000)}
let idleT=5;function lobbyAct(dt){if(mode!=='lobby'||actor.talk>0)return;idleT-=dt;if(idleT>0||!Snd.primed)return;idleT=9+Math.random()*5;const f=actor.fit,w=SLOTS.filter(s=>f[s]>1);if(w.length&&Math.random()<.6){const s=w[Math.random()*w.length|0];pose(SHOW[s],3.4,'proud');say(actor,s)}else{pose('wave',2.8);say(actor,'hi')}}function hideB(){bub.forEach((b,i)=>{clearTimeout(b.tm);b.a=null;show('b'+i,0)});Snd.hush();[actor,rival].forEach(a=>a&&(a.talk=0))}
function say(a,k,i=0,dl=0){if(!i&&bub[1].a&&mode==='hud'&&G?.ph==='run'){bub[1].a=null;show('b1',0)}const L=LINES[a.c.id][k];if(!L)return 0;const lk=a.c.id+k;let n=Math.random()*L.length|0;if(L.length>1&&n===lastL[lk])n=(n+1)%L.length;lastL[lk]=n;const t=L[n],len=Math.max(1.3,.5+t.length*.078),b=bub[i];clearTimeout(b.tm);b.tm=setTimeout(()=>{if(!a.dead){if(mode==='hud'&&G?.ph==='run'){bub[1-i].a=null;show('b'+(1-i),0)}b.a=a;b.t=len+.7;$('b'+i).textContent=t;show('b'+i,1);a.talk=len;if(Snd.say(a.c,t,()=>{if(b.a===a){a.talk=Math.min(a.talk,.1);b.t=Math.min(b.t,.5)}})){a.talk=len+1.5;b.t=len+1.6}}},dl*1000);return len+dl}

function openPanel(p){Snd.fx('click');panel=p;preview=null;pvChar=S.sel;go('sheet');$('sheet').classList.toggle('full',p==='levels');$('tabs').style.display=p==='shop'||p==='ward'?'':'none';if(p==='char'&&!actor)setChar(S.sel);draw()}
function draw(){refresh();const b=$('body'),A=$('act');A.innerHTML='';
 if(panel==='char'){$('sh').textContent='Character chuno';b.innerHTML=[0,1].map(f=>`<div class="fam">${f?'Sheru Parivaar':'Sapwa Parivaar'}</div><div class="cards">${CH.filter(c=>c.fam===f).map(c=>`<button class="card ${f?'l':''} ${pvChar===c.id?'on':''}" data-c="${c.id}">${th('c|'+c.id)}<span class="t">${c.name}</span>${S.sel===c.id?'<span class="tag">Chuna hua</span>':S.own.includes(c.id)?'<span class="tag b">Aapka</span>':can(c.id)?'<span class="tag b">Kahani mein free</span>':coinS+fmt(c.price)+'</span>'}</button>`).join('')}</div>`).join('');
  const c=chOf(pvChar);A.innerHTML=S.sel===c.id?'<button class="btn" disabled>Yahi chuna hua hai</button>':can(c.id)?'<button class="btn g" id="ab">Ise chuno</button>':`<button class="btn ${S.coins>=c.price?'y':''}" id="ab">${coinS}</span>${fmt(c.price)} mein kharido</button>`;const q=$('ab');if(q)q.onclick=()=>{if(can(c.id)){S.sel=c.id;Snd.fx('good');save(1)}else if(S.coins>=c.price){S.coins-=c.price;S.own.push(c.id);S.sel=c.id;Snd.fx('buy');confetti([0,2,0],50);save(1)}else{Snd.fx('deny');toast(`Abhi ${fmt(c.price-S.coins)} coins aur chahiye`);return}setChar(c.id);pose('wave',2.8,'excited');say(actor,'hi');draw()};
  b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{Snd.fx('click');pvChar=x.dataset.c;actor=new Actor(R,chOf(pvChar),can(pvChar)?fitOf(pvChar):{shirt:4,pants:4,shoes:4,jacket:pvChar.includes('wife')||pvChar.includes('mum')?0:4,glasses:4,chain:4,watch:4,crown:0});actor.set('proud','confident');hideB();say(actor,'hi');const s=b.scrollTop;draw();b.scrollTop=s})}
 if(panel==='shop'||panel==='ward'){const sh=panel==='shop',c=actor.c,eq=fitOf(c.id);$('sh').textContent=sh?'Fashion Shop':'Wardrobe';$('tabs').innerHTML=SLOTS.map(s=>`<button class="${s===slot?'on':''}" data-s="${s}" aria-label="${SLOTN[s]}">${th(`s|${c.id}|${s}|4`)}</button>`).join('');
  const own=[...S.items[slot],baseFit(c.id)[slot]],cur=preview??eq[slot];b.innerHTML=`<div class="fam">${c.fem&&ITEMF[slot]?(slot==='shirt'?'Blouse':'Saree / Lehenga'):SLOTN[slot]} Collection</div><div class="cards">${(slot==='shirt'||slot==='pants'||slot==='shoes'||sh?[]:[0]).concat([1,2,3,4,5]).filter(t=>!sh||t>1).map(t=>{const o=!t||own.includes(t);return`<button class="card ${cur===t?'on':''} ${o||sh?'':'lock'}" data-t="${t}">${t?th(`s|${c.id}|${slot}|${t}`):'<div style="height:84px;display:grid;place-items:center">Kuch nahi</div>'}<span class="t">${t?itemName(c,slot,t):'Utaar do'}</span>${eq[slot]===t?'<span class="tag">Pehna hua</span>':o?(t?`<span class="tag b">${TIER[t]}</span>`:''):sh?coinS+fmt(PRICE[t])+'</span>':'<span class="tag k">Band hai</span>'}</button>`}).join('')}</div>`;
  const t=cur,o=!t||own.includes(t);if(eq[slot]===t)A.innerHTML='<button class="btn" disabled>Yahi pehna hua hai</button>';else if(o)A.innerHTML='<button class="btn g" id="ab">Pehno</button>';else if(sh)A.innerHTML=`<button class="btn y" id="ab">${coinS}</span>${fmt(PRICE[t])} mein kharido</button>`;else A.innerHTML='<button class="btn p" id="ab">Shop mein dekho</button>';
  const q=$('ab');if(q)q.onclick=()=>{if(!o){if(!sh){panel='shop';draw();return}if(S.coins<PRICE[t]){Snd.fx('deny');toast(`Abhi ${fmt(PRICE[t]-S.coins)} coins aur chahiye`);return}S.coins-=PRICE[t];S.items[slot].push(t);Snd.fx('buy');confetti([0,1.6,0],40)}else Snd.fx('item');S.eq[c.id]={...eq,[slot]:t};preview=null;actor.wear(slot,t);actor.gl=[1,.8,.3];pose(SHOW[slot],3.2,'proud');if(t)say(actor,t>1?slot:'bd');save(1);draw()};
  $('tabs').querySelectorAll('button').forEach(x=>x.onclick=()=>{Snd.fx('click');slot=x.dataset.s;preview=null;actor.fit=fitOf(c.id);if(sh)preview=[2,3,4,5].find(t=>!S.items[slot].includes(t))||null;if(preview)actor.wear(slot,preview);const s=$('tabs').scrollLeft;draw();$('tabs').scrollLeft=s});
  b.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{Snd.fx('click');preview=+x.dataset.t;actor.wear(slot,preview);actor.gl=[.6,.8,1];const s=b.scrollTop;draw();b.scrollTop=s})}
 if(panel==='levels'){$('sh').textContent='Levels';const C=['#2f7be6','#c26a1d','#a3122f','#0c8fb0','#5a2d9c','#c2461d','#26307e','#8d6d2c','#c22d6b','#5a30b4'];b.innerHTML=Array.from({length:15},(_,k)=>{const h=chOf(CHAP[k%5]),e=k%10;return`<section class="chp" style="background:${C[e]}"><h3>${ENV[e].n}</h3><p>Level ${k*20+1} se ${k*20+20}, kahani: ${h.name}</p><div class="lv">${Array.from({length:20},(_,i)=>{const l=k*20+i+1,I=levelInfo(l);return`<button data-l="${l}" class="${I.vs?'vs':I.bonus?'bo':''} ${l===S.level?'cur':''}" ${l>S.level?'disabled':''}>${l}${I.vs?'<small>VS</small>':I.bonus?'<small>Bonus</small>':S.done[l]?`<small>${S.done[l]===2?'Win':'OK'}</small>`:''}</button>`}).join('')}</div></section>`}).join('');b.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>begin(+x.dataset.l));const q=b.querySelector('.cur');if(q)b.scrollTop=q.offsetTop-b.offsetTop-160}
 if(panel==='set'){$('sh').textContent='Settings';b.innerHTML=[['m','Music'],['s','Sound Effects'],['v','Dialogue Awaaz']].map(([k,n])=>`<div class="set">${n}<button class="btn sw ${S.set[k]?'on':''}" data-k="${k}">${S.set[k]?'Chalu':'Band'}</button></div>`).join('')+`<div class="set">Awaaz test<button class="btn sw y" id="vt" style="width:96px">Suno</button></div>`+'<div class="set">Naye sire se khelo<button class="btn sw r" id="rst" style="width:96px">Reset</button></div>';b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{S.set[x.dataset.k]^=1;Snd.on=S.set;Snd.vol();Snd.fx('click');if(!S.set.v)Snd.hush();save(1);draw()});$('vt').onclick=()=>{S.set.v=1;Snd.works='';say(actor,'hi');const e=Snd.engine();toast(e==='phone'?'Phone ki Hindi awaaz chal rahi hai':e==='claude'?'Claude ki awaaz chal rahi hai':e==='shayad'?'Phone mein Hindi awaaz nahi mili. Settings > Text-to-speech mein Hindi download karo':'Is app mein awaaz nahi hai. Game ko Chrome mein kholo')};$('rst').onclick=e=>{if(e.target.dataset.y){S=fresh();Snd.on=S.set;Snd.vol();save(1);lobby();toast('Naya khel shuru!')}else{e.target.dataset.y=1;e.target.textContent='Pakka?';toast('Saare coins aur levels mit jayenge')}}}}

/* ---------- level shuru ---------- */
function begin(l){Snd.init();Snd.fx('click');l=clamp(l,1,300);const ch=Math.floor((l-1)/20);if(!S.seen.includes(ch)){S.seen.push(ch);const h=heroOf(l);S.sel=h;save(1);setChar(h);go('story');mode='story';$('stt').textContent=`${chOf(h).name} ki baari!`;$('stp').textContent=STORY[ch]+(S.own.includes(h)?'':` (Is kahani ke 20 level tak ${chOf(h).name} free hai.)`);const k='c|'+h;$('sti').dataset.th=k;$('sti').src=thumb(k)||'';$('stb').onclick=()=>start(l);say(actor,'hi',0,.3);pose('wave',3);return}start(l)}
function freeLv(){if(G)for(const g of G.gates)for(const m of g.m)R.free(m)}
const NM={2:'#1a9a48',3:'#1a9a48',4:'#1767d8',5:'#c98a00'};
function start(l){hideB();freeLv();setChar(S.sel);const L=genLevel(l);G=L;setEnv(L.env,L.tm);actor=new Actor(R,actor.c,OLD);
 L.gates.forEach((g,i)=>{g.m=[0,1].map(k=>{const t=g.t[k],ok=k===g.good,cell=i*2+k;atlas.put(cell,itemName(actor.c,g.s,t),ok||g.cmp?(g.cmp&&!L.bonus?'#5b21b6':NM[t]||'#1a9a48'):'#c81e2c',t===5?'#ffe45a':'#fff',g.cmp?'Level '+t+' '+TIER[t]:ok?TIER[t].toUpperCase():'PURANA');if(t)Actor.slot(R,actor.c,g.s,t);const q=gateMesh(L.style,g.cmp?(L.bonus?2:t>3?2:1):ok?(g.gold?2:1):0);q.sign([0,2.62,.09],1.8,.45,atlas.uv(cell));return R.mesh(q)})});atlas.up();
 Object.assign(L,{z:0,x:LANE[0],lane:0,y:0,vy:0,air:0,lean:0,run:0,hp:3,inv:0,got:0,cn:0,gi:0,ph:'intro',pt:0,spd:0,marks:[],won:[],best:0,rs:0,buf:0,hit:0,rgi:0});actor.pos=[LANE[0],0,0];actor.ry=0;actor.set('idle','happy');actor.onStep=()=>{if(mode!=='hud'||L.y)return;Snd.fx('step');L.bob=1;if(L.ph==='run'){const wet=env.wet,sd=[2,4,7,9].includes(env.i)?.25:1;for(let i=0;i<(wet?7:4);i++)P({p:[L.x+(Math.random()-.5)*.35,.06,-L.z+.15],v:[(Math.random()-.5)*(wet?2.6:1),wet?1.3+Math.random():.5,1.6],g:wet?-7:0,life:wet?.32:.42,s:wet?.045:.17,c:wet?[.75,.88,1]:env.i===3?[.95,.84,.62]:[.75,.72,.7],al:(wet?.8:.3)*sd,fade:1})}};parts=[];
 rival=null;if(L.vs){const rc=chOf(actor.c.fam===0?L.rival:['sapwa','sapwife','sappapa','sapwa','sapson'][(l/20-1|0)%5]);rival=new Actor(R,rc,rc.fam?{...RICH,glasses:rc.id==='sheru'?3:0}:{...OLD,shirt:2,pants:2,shoes:2});for(const g of L.gates)for(const t of[1,5])Actor.slot(R,rc,g.s,t);Object.assign(rival,{x:LANE[1],lane:1,z:0,vy:0});rival.pos=[LANE[1],0,0]}
 go('hud');mode='hud';Snd.play(L.vs?'vs':L.bonus?'bonus':'run'+ENV[L.env].mus);$('hlv').textContent=(L.bonus?'Bonus ':L.vs?'VS ':'Level ')+l;$('hco').textContent=0;$('hh').innerHTML='<svg><use href="#hrt"/></svg>'.repeat(3);$('fill').style.width=0;document.querySelectorAll('#bar i').forEach(e=>e.remove());L.gates.forEach(g=>{const e=document.createElement('i');e.style.left=g.z/L.end*96+1+'%';$('bar').append(e);L.marks.push(e)});
 $('sld').innerHTML=SLOTS.map(s=>`<span id="sl-${s}">${th(`s|${actor.c.id}|${s}|4`)}</span>`).join('');show('vsb',L.vs);if(L.vs){$('va').textContent=actor.c.name;$('vb').textContent=rival.c.name;$('sa').textContent=$('sb2').textContent=0}fx('');show('hint',0);
 if(L.vs){L.dur=6.6;actor.pos[0]=-.72;rival.pos[0]=.74;actor.ry=.75;rival.ry=-.75;rival.set('point','angry');actor.set('idle','nervous');Snd.fx('vs');fx('VS',ENV[L.env].n);const a=say(rival,'vs',1,.7);setTimeout(()=>{if(G===L&&L.ph==='intro'){actor.set('point','confident');rival.set('laugh','laughing');say(actor,'vs',0)}},a*1000+500);L.dur=a+4}
 else{L.dur=L.bonus?2.4:2;if(!L.bonus)actor.set('wave','happy');fx(L.bonus?'BONUS!':'Level '+l,L.bonus?'Sirf coins aur royal kapde':ENV[L.env].n);if(L.bonus)Snd.fx('bonus');say(actor,L.bonus?'bn':'st',0,.2)}}
let fT;function fx(a,b,c){const e=$('fx');clearTimeout(fT);e.textContent=a;e.style.color=c||'#ffd42a';if(b){const s=document.createElement('small');s.textContent=b;s.style.color='#fff';e.append(s)}e.classList.remove('go');void e.offsetWidth;e.classList.add('go');if(a)fT=setTimeout(()=>e.textContent='',1250)}

/* ---------- particles ---------- */
const COL=[0xff3b52,0xffd42a,0x2f8bff,0x2ee07a,0xff7ad0,0xffffff].map(lin);
function P(o){if(parts.length<620)parts.push({v:[0,0,0],g:0,life:1,s:.1,c:[1,1,1],al:1,a:Math.random()*6,...o,m:o.life||1})}
function confetti(p,n){for(let i=0;i<n;i++)P({p:[p[0]+(Math.random()-.5)*2.4,p[1]+Math.random()*1.4,p[2]+(Math.random()-.5)*1.5],v:[(Math.random()-.5)*4,2+Math.random()*4,(Math.random()-.5)*3],g:-4.5,life:2.2+Math.random(),s:.045+Math.random()*.03,c:COL[i%6],sq:1,va:5,vf:9,f:Math.random()*6})}
function spark(p,n,c,sp=3,s=.13){for(let i=0;i<n;i++){const a=Math.random()*TAU,b=Math.random()*2-1,q=Math.sqrt(1-b*b)*sp*(.4+Math.random());P({p:[...p],v:[Math.cos(a)*q,b*sp*.7+1,Math.sin(a)*q],g:-3,life:.5+Math.random()*.35,s:s*(.6+Math.random()*.8),c,fade:1})}}
function ambient(dt,z){const n=env;const near=()=>[(Math.random()-.5)*12,5.5,z-2-Math.random()*16];if(n.rain)for(let i=0;i<4;i++)P({p:near(),v:[-.6,-15,0],life:.42,s:.018,st:14,c:[.7,.8,1],al:.6,a:.04});
 if(Math.random()<dt*9){if(n.i===8)P({p:near(),v:[.5,-1.1,.3],life:5,s:.05,c:lin(0xff9ac0),sq:1,va:1.6,vf:3});else if(n.i===2||n.i===9)P({p:[(Math.random()-.5)*9,.3,z-Math.random()*16],v:[0,.7,0],life:3,s:.07,c:[1,.75,.25],fade:1});else if(n.i===5)P({p:[(Math.random()-.5)*12,.4,z-4-Math.random()*16],v:[.2,1,0],life:3,s:.08,c:[1,.45,.12],fade:1});else if(n.i===4||n.i===6)P({p:[(Math.random()-.5)*10,Math.random()*4,z-2-Math.random()*14],v:[0,.2,0],life:2.4,s:.06,c:[[1,.3,.7],[.3,.8,1]][Math.random()*2|0],fade:1})}}

/* ---------- daud ka hisaab ---------- */
const inLane=(o,x)=>Math.abs(o.cx-x)<.95;
const slide=(o,z)=>{const d=o.z-z;return o.sw||o.mv?1-sstep(16,34,d):1};
function gatePass(L,g,i){const k=L.x<0?0:1,t=g.t[k],ok=k===g.good,s=g.s;g.done=1;g.k=k;L.marks[i].className=ok?'g':'b';if(ok)L.got++;const p=[L.x,1.2,-L.z-.3],old=actor.fit[s];
 if(ok||t>1){actor.wear(s,t);actor.gl=t>4?[1,.75,.2]:[.5,1,.6];actor.glow=.8;if(ok){Snd.fx('good');Snd.fx('item');fx(['Waah!','Gazab!','Kya baat!','Jhakaas!','Zabardast!'][i%5],itemName(actor.c,s,t));actor.emo=['surprised','excited','happy'][i%3];spark(p,34,t>4?[1,.8,.25]:[.6,1,.6],4);confetti([L.x,1.6,-L.z-1.5],t>3?26:14);L.won.push([s,t]);say(actor,s,0,.32)}else{Snd.fx('medium');fx('Theek hai',itemName(actor.c,s,t),'#8fe3ff')}}
 else{actor.wear(s,Math.min(1,t));actor.gl=[1,.25,.2];Snd.fx('bad');fx('Arre!',itemName(actor.c,s,t),'#ff7a82');actor.emo='sad';spark(p,16,[.55,.4,.25],2.4,.2);say(actor,'bd',0,.1)}
 $('sl-'+s).className=ok?'g':'o';L.et=1.3;if(L.vs)$('sa').textContent=L.got}
function jump(L){if(L.y<=.02&&L.vy<=0){L.vy=7.1;L.air=1;actor.set('jump');Snd.fx('jump')}else L.buf=.18}
function move(L,d){const n=clamp(L.lane+d,0,1);if(n!==L.lane){L.lane=n;Snd.fx('whoosh')}}
function step(dt){const L=G;L.pt+=dt;
 if(L.ph==='intro'){if(L.pt>L.dur){L.ph='run';L.pt=0;actor.set('run','run');actor.pos[0]=L.x=LANE[0];L.lane=0;if(rival){rival.set('run','confident');rival.pos[0]=rival.x=LANE[1]}hideB();if(L.l===1){hint('Ungli ghumao: Left / Right')}}return}
 if(L.ph==='run'){
  L.spd+=((L.hit>0?L.sp*.55:L.sp)-L.spd)*Math.min(1,dt*2.6);L.hit-=dt;L.inv-=dt;L.z+=L.spd*dt;actor.speed=L.spd;
  const tx=LANE[L.lane],ox=L.x;L.x+=(tx-L.x)*(1-Math.exp(-dt*11));L.lean+=(clamp((L.x-ox)/dt/6,-1,1)-L.lean)*Math.min(1,dt*14);actor.lean=-L.lean;
  if(L.air||L.y>0){L.y+=L.vy*dt;L.vy-=22.5*dt;if(L.y<=0){L.y=0;L.air=0;L.vy=0;Snd.fx('land');for(let i=0;i<8;i++)P({p:[L.x+(Math.random()-.5)*.5,.08,-L.z],v:[(Math.random()-.5)*2,.6,1],life:.4,s:.16,c:[.8,.78,.75],al:.45,fade:1});if(actor.state==='jump')actor.set('run','run');if(L.buf>0)jump(L)}}L.buf-=dt;
  if(L.hit<=0&&actor.state==='stumble')actor.set('run','run');if(L.et>0){L.et-=dt;if(L.et<=0)actor.emo='run'}
  // aage kya hai: chehre par bhaav
  for(const o of L.obs){o.cx=LANE[o.mv?(slide(o,L.z)>.5?o.ln:1-o.ln):o.ln];if(o.mv)o.cx=mix(LANE[1-o.ln],LANE[o.ln],slide(o,L.z));if(o.fly){o.ft+=dt;continue}const d=o.z-L.z;if(d<.42&&d>-.42&&!o.ok&&L.inv<=0&&inLane(o,L.x)){if(L.y>OB[o.k].h-.16)continue;o.ok=1;o.fly=o.k==='puddle'?0:1;o.ft=0;o.fx=(Math.random()-.5)*5;L.hp--;L.inv=1.25;L.hit=.75;L.y=0;L.air=0;$('hh').children[L.hp].classList.add('x');Snd.fx('hit');spark([L.x,.8,-o.z],22,[1,.8,.4],4);L.shake=.35;if(L.hp<=0){L.ph='dead';L.pt=0;actor.set('fall','shocked');Snd.fx('lose');Snd.play('');return}actor.set('stumble','shocked');L.et=1;say(actor,'ht')}}
  for(const c of L.coins)if(!c.g){const d=c.z-L.z;if(d<.5&&d>-.6&&Math.abs(LANE[c.x<0?0:1]-L.x)<.85&&Math.abs(c.y-(L.y+.8))<.95){c.g=1;L.cn+=5;$('hco').textContent=L.cn;Snd.fx('coin');spark([c.x,c.y+.1,-c.z],7,[1,.8,.2],2.2,.09)}}
  L.gates.forEach((g,i)=>{if(!g.done&&g.z<L.z)gatePass(L,g,i)});
  if(rival)rivalStep(L,dt);
  $('fill').style.width=clamp(L.z/L.end*100,0,100)+'%';
  if(L.l<3)tut(L);
  if(L.z>L.end){L.ph='fin';L.pt=0;show('hint',0);actor.set('walk','confident');if(rival)rival.set('walk','confident')}
  actor.pos=[L.x,0,-L.z];actor.y=L.y;actor.ry=Math.PI-L.lean*.28;ambient(dt,-L.z+2);return}
 if(L.ph==='fin'){const T=L.end+4.9;const px=L.vs?-.72:0;const k=1-Math.exp(-dt*3.2);L.z+=(T-L.z)*k;L.x+=(px-L.x)*k;L.y=Math.max(0,L.y-dt*4);const on=sstep(L.end+2.4,L.end+3,L.z)*.16;actor.pos=[L.x,on,-L.z];actor.y=L.y;const tr=sstep(.7,1.35,L.pt);actor.ry=Math.PI*(1-tr)+(L.vs?.35*tr:0);if(rival){rival.z+=(T-rival.z)*k;rival.x+=(.8-rival.x)*k;rival.pos=[rival.x,on,-rival.z];rival.y=0;rival.ry=-Math.PI*(1-tr)-.35*tr}
  if(L.pt>1.35&&!L.fin){L.fin=1;verdict(L)}if(L.fin===1&&L.pt>4.9){L.fin=2;result(L)}return}
 if(L.ph==='dead'){if(L.pt<.5){L.z+=L.spd*dt*(1-L.pt*2)*.5;actor.pos=[L.x,0,-L.z];actor.y=0}actor.ry=mix(Math.PI,.35,sstep(.1,.8,L.pt));if(L.pt>.9&&actor.emo!=='sad'){actor.emo='sad';say(actor,'ls')}if(L.pt>2.6&&!L.fin){L.fin=2;L.r='lose';result(L)}}}
function rivalStep(L,dt){const r=rival,d=6.2+Math.sin(L.pt*.6)*1.1;r.z+=((L.z+d)-r.z)*Math.min(1,dt*3)+L.spd*dt*.0;r.speed=L.spd;let ev=null;for(const o of L.obs){const q=o.z-r.z;if(q>-.2&&q<7&&(!ev||q<ev.q))ev={q,o}}const g=L.gates[L.rgi];if(g&&g.z-r.z<9&&(!ev||g.z<ev.o.z))r.lane=L.rw[L.rgi]?g.good:1-g.good;else if(ev&&ev.q>.8){const row=L.obs.filter(o=>o.z===ev.o.z),me=row.find(o=>o.ln===r.lane),ot=row.find(o=>o.ln!==r.lane);if(me&&(!ot||OB[me.k].h>1))r.lane=1-r.lane}
 const row=L.obs.filter(o=>o.ln===r.lane&&o.z-r.z<1.5&&o.z-r.z>0);if(row.length&&r.y<=0){r.vy=7.1;r.set('jump')}if(r.vy||r.y>0){r.y+=r.vy*dt;r.vy-=22.5*dt;if(r.y<=0){r.y=0;r.vy=0;r.set('run')}}
 const ox=r.x;r.x+=(LANE[r.lane]-r.x)*(1-Math.exp(-dt*9));r.lean=-clamp((r.x-ox)/dt/6,-1,1);r.pos=[r.x,0,-r.z];r.ry=Math.PI;
 if(g&&r.z>g.z){const ok=L.rw[L.rgi];r.wear(g.s,ok?5:1);r.gl=ok?[1,.8,.3]:[1,.3,.2];if(ok)L.rs++;$('sb2').textContent=L.rs;L.rgi++;if(L.rgi%3===2&&!bub[0].a)say(r,ok?g.s:'bd',1)}}
function hint(t){$('hint').textContent=t;show('hint',1)}
function tut(L){const g=L.gates.find(g=>!g.done),o=L.obs.find(o=>o.z>L.z-.2);const dg=g?g.z-L.z:99,dn=o?o.z-L.z:99;if(dn<17&&dn<dg&&!o.mv){hint(o.ln===L.lane||L.obs.filter(q=>q.z===o.z).length>1?'Upar swipe = Jump!':'Sikke pakdo!')}else if(dg<24)hint('Hare gate mein jao: naya kapda!');else if(L.z>14)show('hint',0)}
function verdict(L){const pc=L.got/L.n;let r=L.bonus?'win':pc>=.7?'win':pc>=.45?'medium':'lose';if(L.vs)r=L.got>=L.rs&&pc>=.45?'win':'lose';L.r=r;hideB();Snd.play('');
 if(r==='win'){actor.set('win','happy');Snd.fx('win');confetti([0,1.5,-L.z+.4],90);setTimeout(()=>G===L&&confetti([0,2,-L.z+.4],70),900);say(actor,L.vs?'vw':'wn',0,.35);if(rival){rival.set('sad','sad')}}
 else if(r==='medium'){actor.set('shrug','normal');Snd.fx('medium')}else{actor.set('sad','sad');Snd.fx('lose');if(rival){rival.set(rival.c.id==='sheru'?'laugh':'win','laughing');say(rival,'vw',1,.3)}else say(actor,'ls',0,.35)}}
function result(L){const r=L.r,rew=r==='win'?100:r==='medium'?60:[10,20,30][Math.random()*3|0],chest=r==='win'&&(L.bonus||L.vs)?500:0,tot=L.cn+rew+chest,ok=r!=='lose';hideB();
 const nw=[];if(ok)for(const[s,t]of L.won){if(!S.items[s].includes(t)){S.items[s].push(t);nw.push([s,t])}const e=fitOf(actor.c.id);if(t>e[s])S.eq[actor.c.id]={...e,[s]:t}}
 S.coins+=tot;const first=ok&&L.l===S.level;if(ok)S.done[L.l]=Math.max(S.done[L.l]||0,r==='win'?2:1);if(first&&S.level<=300)S.level++;save(1);refresh();
 $('rt').textContent=r==='win'?'WIN!':r==='medium'?'THEEK HAI!':'TRY AGAIN';$('rt').className=r==='win'?'':r==='medium'?'m':'l';$('rt').style.fontSize=r==='win'?'':'clamp(40px,12vw,60px)';
 $('r1').textContent=L.vs?`${L.got}/${L.n} vs ${L.rs}/${L.n}`:`${L.got}/${L.n}`;$('r2').textContent=L.cn;$('r3').textContent=rew+(chest?` + ${chest} bonus`:'');$('r4').textContent='+'+fmt(tot);
 $('new').innerHTML=nw.length?`<span>Wardrobe mein naya:</span>${nw.slice(0,5).map(([s,t])=>th(`s|${actor.c.id}|${s}|${t}`)).join('')}`:'';
 const n=$('rn');if(ok&&L.l<300){n.textContent='Agla Level '+(L.l+1);n.onclick=()=>begin(L.l+1)}else{n.textContent=ok?'Sab level poore! Lobby chalo':'Phir se koshish karo';n.onclick=()=>ok?(Snd.fx('click'),lobby()):begin(L.l)}
 $('rr').onclick=()=>begin(L.l);$('rh').onclick=()=>{Snd.fx('click');lobby()};show('rr',ok);$('rh').parentNode.style.gridTemplateColumns=ok?'':'1fr';show('hud',0);show('res',1);mode='res'}

/* ---------- tasveer banana ---------- */
const lp=(a,b,k)=>a+(b-a)*k;
function camTo(c,k){for(const n of['eye','at'])camP[n]=camP[n].map((v,i)=>lp(v,c[n][i],k));camP.fov=lp(camP.fov,c.fov,k);camP.off=lp(camP.off,c.off||0,k)}
function world(z){const m=getChunks(env.i),b=Math.floor(-z/CL),o={};for(let i=b-1;i<b+4;i++)R.draw(m[((i%2)+2)%2],M4.trs([0,0,-i*CL]),o)}
function scene(dt){const asp=innerWidth/innerHeight,wide=asp>.75,fk=wide?.72:asp<.5?1.06:1;let bend=[0,.0004];
 if(mode==='lobby'||mode==='sheet'||mode==='story'||mode==='load'){
  rotY+=rotV*dt;rotV*=Math.exp(-dt*4);const sh=mode==='sheet',h=actor.c.scale;actor.pos=[0,.22,0];actor.ry=rotY;const item=sh&&(panel==='shop'||panel==='ward'),zoom=item?{shirt:[1.3,3.4],pants:[.7,3.4],shoes:[.35,2.3],jacket:[1.2,3.6],glasses:[1.85,1.9],chain:[1.4,2.2],watch:[1.0,2.2],crown:[2.0,2.1]}[slot]:null,cy=zoom?zoom[0]*h+.22:sh?1.22*h+.2:1.2,D=zoom?zoom[1]*1.12:sh?6.1:5.3;
  camTo({eye:[0,cy+(sh?.1:.35),D],at:[0,cy,0],fov:(sh?.92:.8)*(wide?.8:1),off:panel==='levels'&&sh?0:sh?.5:.02},1-Math.exp(-dt*6));camP.focus=[0,0,-3];camP.sh=9;world(0);if(env.i!==8||1)R.draw(podM,M4.trs([0,0,0]));actor.update(dt);actor.draw();ambient(dt*.6,0);lobbyAct(dt)}
 else if(G){const L=G,z=-L.z;let k=1-Math.exp(-dt*9);
  if(L.ph==='intro'){const u=L.pt/L.dur;if(L.vs)camTo({eye:[Math.sin(L.pt*.5)*.6,1.75,5.7+u*-.4],at:[0,1.35,0],fov:.86*fk},L.pt<dt*2?1:k);else{const a=sstep(.35,.95,u)*Math.PI;actor.ry=a;actor.pos[0]=LANE[0]*1;const r=mix(3.9,5.6,u);camTo({eye:[LANE[0]*mix(1,.5,u)+Math.sin(a*.0),mix(1.7,3.15,sstep(.3,1,u)),r],at:[LANE[0]*mix(1,.4,u),mix(1.2,1.35,u),mix(0,-4,sstep(.4,1,u))],fov:.98*fk},L.pt<dt*2?1:k)}}
  else if(L.ph==='run'){const s=L.shake>0?(L.shake-=dt)*.22:0;camTo({eye:[L.x*.5+(Math.random()-.5)*s,3.15+L.y*.22+(Math.random()-.5)*s,z+5.6],at:[L.x*.36,1.3+L.y*.16,z-4],fov:(.98+(L.spd-9)*.006)*fk},k);camP.eye[2]=z+5.6;camP.at[2]=z-4;L.bob=Math.max(0,(L.bob||0)-dt*6);camP.eye[1]-=Math.sin(L.bob*3.14)*.028;}
  else if(L.ph==='dead')camTo({eye:[L.x+.5,actor.c.fem?1.9:1.7,z+(actor.c.fem?5.8:4.6)],at:[L.x,actor.c.fem?1.15:.75,z],fov:.86*fk,off:mode==='res'?.46:0},1-Math.exp(-dt*4))
  else{const u=sstep(.2,1.6,L.pt),T=-(L.end+4.9);const res=mode==='res';camTo({eye:[Math.sin(L.pt*.35)*.5*u,mix(3,1.75,u),T+(L.vs?6.5:4.9)],at:[0,1.25,T],fov:.92*fk,off:res?.42:.06},1-Math.exp(-dt*3.4))}
  bend=[Math.sin(L.z*.011)*.0011*sstep(0,40,L.z)*(L.ph==='fin'?0:1),.0011];if(L.bx===undefined)L.bx=0;L.bx=lp(L.bx,bend[0],Math.min(1,dt*2));bend[0]=L.bx;camP.focus=[0,0,z-(L.ph==='run'?8:2)];camP.sh=L.ph==='run'?14:8;world(z);
  const vis=q=>q-L.z<95&&q-L.z>-7;
  for(const g of L.gates)if(vis(g.z)){const t=slide(g,L.z);for(const q of[0,1]){const x=mix(LANE[1-q],LANE[q],t),pass=g.done&&(g.k===q||g.z<L.z-.6),snk=sstep(.05,1.2,L.z-g.z);if(snk<1)R.draw(g.m[q],M4.trs([x,-4.2*snk,-g.z-(t<1?(q?1:-1)*Math.sin(t*Math.PI)*.5:0)]));if(!pass&&g.t[q]){const id=actor.c,m=Actor.slot(R,id,g.s,g.t[q]),b=m.bb,c=[0,1,2].map(i=>(b[0][i]+b[1][i])/2),sz=Math.min(1.22/(b[1][0]-b[0][0]),1.35/(b[1][1]-b[0][1]),5.2);R.draw(m,M4.mul(M4.trs([x,1.22+Math.sin(time*2.4+q)*.07,-g.z],[g.s==='shoes'||g.s==='watch'?.35:.05,g.s==='watch'?-1.1+Math.sin(time)*.3:Math.sin(time*1.3+q*2)*.55,0],sz),M4.trs(c.map(v=>-v))),{glow:.12+.1*Math.sin(time*4),glowC:q===g.good||g.cmp?[1,.9,.5]:[.5,.3,.25]})}}
   if(g.gold&&!g.done&&Math.random()<dt*14)P({p:[LANE[g.good]+(Math.random()-.5)*2,.3+Math.random()*2.8,-g.z],v:[0,.5,0],life:.7,s:.1,c:[1,.85,.3],fade:1})}
  for(const o of L.obs)if(vis(o.z)){if(L.ph==='dead'&&Math.abs(o.z-L.z)<5)continue;const x=o.cx??LANE[o.ln];if(o.fly){if(o.ft<1)R.draw(obM[o.k],M4.trs([x+o.fx*o.ft,o.ft*4-o.ft*o.ft*5+.1,-o.z-o.ft*9],[o.ft*7,o.ft*4,o.ft*3]))}else R.draw(obM[o.k],M4.trs([x,0,-o.z]))}
  for(const c of L.coins)if(!c.g&&vis(c.z)&&c.z-L.z<70)R.draw(coinM,M4.trs([c.x,c.y+Math.sin(time*3+c.z)*.05,-c.z],[0,time*3.2+c.z*.4,0]));
  if(L.end-L.z<92)R.draw(finM,M4.trs([0,0,-L.end]));
  actor.update(dt);if(!(L.inv>0&&L.ph==='run'&&Math.sin(time*38)>.35))actor.draw();if(rival){if(L.ph==='run'||L.ph==='fin'||L.ph==='intro'){rival.update(dt);rival.draw()}}}
 camP.bend=bend;
 for(const p of parts){p.life-=dt;p.v[1]+=p.g*dt;for(let i=0;i<3;i++)p.p[i]+=p.v[i]*dt;if(p.sq){p.a+=(p.va||0)*dt;p.f=(p.f||0)+(p.vf||0)*dt;p.v[0]*=1-dt*.8;p.v[2]*=1-dt*.8;if(p.v[1]<-1.6)p.v[1]=-1.6;if(p.p[1]<.04){p.p[1]=.04;p.v=[0,0,0];p.va=p.vf=0}}if(p.fade){p.al0=p.al0??p.al;p.al=p.al0*Math.max(0,p.life/p.m)}}parts=parts.filter(p=>p.life>0);
 R.render(camP,env,time,parts);
 bub.forEach((b,i)=>{if(!b.a)return;b.t-=dt;if(b.t<=0||mode==='res'){b.a=null;show('b'+i,0);return}const[x,y,w]=R.project(b.a.headPos()),e=$('b'+i),W=e.offsetWidth,H=e.offsetHeight;if(w<0)return;const low=mode==='hud'&&G?.ph==='run'&&!i;e.classList.toggle('low',low);if(low){e.style.transform=`translate(${innerWidth/2-W/2}px,${innerHeight*.9-H-22}px)`;return}e.style.transform=`translate(${clamp(x-W/2,6,innerWidth-W-6)}px,${clamp(y-H-16,mode==='hud'?(G?.vs?150:96):58,innerHeight-H-20)}px)`})}

/* ---------- mukhya loop ---------- */
let last=0,acc=0;
function frame(t){requestAnimationFrame(frame);let dt=Math.min(.05,(t-last)/1000||.016);const raw=(t-last)/1000;last=t;if(document.hidden)return;
 if(mode!=='pau2'){time+=dt;if((mode==='hud'||mode==='res')&&G){let r=dt;while(r>0){const q=Math.min(r,.0167);step(q);r-=q}}}else dt=0;
 // phone dheema ho to resolution apne aap kam
 if(raw<.2){slow=slow*.96+raw*.04;if(++frames>90&&slow>.027&&dpr>.9&&!window.__test){if(dpr<1.3)R.post=0;dpr=Math.max(.9,dpr*.85);frames=0}}
 R.size(dpr);if(tq.length&&(mode!=='hud'||G?.ph==='intro'))for(let i=0;i<(mode==='hud'?1:2)&&tq.length;i++)doThumb(tq.shift());scene(dt)}

/* ---------- control ---------- */
const cv=$('cv');let sw=null;
addEventListener('pointerdown',()=>Snd.prime(),true);cv.addEventListener('pointerdown',e=>{Snd.init();try{cv.setPointerCapture(e.pointerId)}catch(_){}sw={x:e.clientX,y:e.clientY};if(mode==='lobby'&&Math.abs(e.clientX-innerWidth/2)<90)drag={x:e.clientX,m:0};else drag={x:e.clientX,m:9}});
cv.addEventListener('pointermove',e=>{if(!sw)return;if(mode==='lobby'||mode==='sheet'){const d=e.clientX-drag.x;drag.x=e.clientX;drag.m+=Math.abs(d);rotY+=d*.012;rotV=d*.35;return}if(mode!=='hud'||G?.ph!=='run')return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y,th=22;if(Math.abs(dx)>th&&Math.abs(dx)>Math.abs(dy)){move(G,dx>0?1:-1);sw={x:e.clientX,y:e.clientY}}else if(dy<-th&&Math.abs(dy)>Math.abs(dx)){jump(G);sw={x:e.clientX,y:e.clientY}}else if(dy>th)sw.y=e.clientY});
const end=()=>{if(drag&&drag.m<6&&mode==='lobby'&&actor.talk<=0){say(actor,'hi');idleT=10;pose('wave',2.6,'laughing')}sw=drag=null};cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',()=>{sw=drag=null});
addEventListener('keydown',e=>{if(mode==='hud'&&G?.ph==='run'){if(e.key==='ArrowLeft'||e.key==='a')move(G,-1);if(e.key==='ArrowRight'||e.key==='d')move(G,1);if(e.key==='ArrowUp'||e.key===' '||e.key==='w'){e.preventDefault();if(!e.repeat)jump(G)}if(e.key==='Escape')pause()}});
function pause(){if(mode==='hud'){mode='pau2';show('pau2',1);Snd.ctx?.suspend();Snd.hush()}}
$('pause').onclick=pause;$('p1').onclick=()=>{Snd.init();show('pau2',0);mode='hud'};$('p2').onclick=()=>{Snd.init();begin(G.l)};$('p3').onclick=()=>{Snd.init();lobby()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='hud')pause();else Snd.ctx?.suspend()}else if(mode!=='pau2')Snd.ctx?.resume()});
document.addEventListener('contextmenu',e=>e.preventDefault());
$('play').onclick=()=>begin(Math.min(300,S.level));$('bset').onclick=()=>{Snd.init();openPanel('set')};$('back').onclick=()=>{Snd.fx('click');lobby()};document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{Snd.init();openPanel(b.dataset.p)});
const cyc=d=>{Snd.init();Snd.fx('click');const L=CH.filter(c=>can(c.id));if(L.length<2){toast('Aur characters kharidne ke liye coins kamao!');return}const i=L.findIndex(c=>c.id===S.sel);setChar(L[(i+d+L.length)%L.length].id);hideB();pose('wave',2.8);say(actor,'hi');idleT=10};$('prv').onclick=()=>cyc(-1);$('nxt').onclick=()=>cyc(1);

/* ---------- loading ---------- */
Snd.on=S.set;
(async()=>{const w=()=>new Promise(r=>setTimeout(r,16)),bar=v=>$('lb').style.width=v+'%';await w();const f=document.fonts;if(f)await Promise.race([Promise.all([f.load('800 60px "Baloo 2"'),f.load('700 40px "Baloo 2"')]).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);atlas.base();atlas.up();bar(25);await w();
 setChar(S.sel);for(const s of SLOTS)for(const t of[4,1]){Actor.slot(R,actor.c,s,t)}bar(55);await w();const I=levelInfo(Math.min(300,S.level));setEnv(I.env,0);bar(85);await w();Actor.cache(R,'sheru|b',()=>buildBody(chOf('sheru')));for(const c of CH)thumb('c|'+c.id);bar(100);await w();lobby();show('load',0);requestAnimationFrame(frame)})();
window.__g={get G(){return G},get S(){return S},get mode(){return mode},begin,start,openPanel,lobby,move,jump,step,get actor(){return actor},get rival(){return rival},scene,setS(o){Object.assign(S,o);refresh()},result,err:0};
}
