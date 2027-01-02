/* Compare 2 to 4 players (hockey, or soccer: then the file's `c` says what differs). The choice lives in the address (?p=1,2), so a link opens the same comparison; the last one is also kept in this browser. */
(async()=>{
const $=s=>document.querySelector(s),box=$('#cm'),q=box.querySelector('input'),L=$('#cml'),T=box.querySelector('table'),N=$('#cmn'),BASE=box.dataset.src.replace(/\/assets\/compare(-mls)?\.json$/,''),MAX=4;
let D;try{const r=await fetch(box.dataset.src);if(!r.ok)throw 0;D=await r.json()}catch(e){N.textContent='The player list did not load. Check your connection and reload the page.';return}
const C=D.c||{pos:{C:'Center',L:'Left wing',R:'Right wing',D:'Defense'},logo:'/logo/nhl/',link:'/player/',key:'sc-compare',unit:'pts',few:'fewer than 10 games',need:'10 or more games',who:'skater',tot:[['Games',4],['Goals',5],['Assists',6],['Points',7],['Plus-minus',8]]},KEY=C.key;
const by=new Map(D.p.map(p=>[p[0],p])),norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f'.’-]/g,'').replace(/ø/g,'o').toLowerCase(),POS=C.pos;
D.p.forEach(p=>p.n=norm(p[1]));
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let ids=[],big=false,at=-1,missing=0;
const url=new URLSearchParams(location.search).get('p');let want=(url||'').split(',').filter(Boolean).map(x=>D.c?x:+x);
if(!want.length){try{const w=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(w))want=w}catch(e){}}
want.forEach(i=>{if(!by.has(i))missing++;else if(!ids.includes(i)&&ids.length<MAX)ids.push(i)});
function save(){try{ids.length?localStorage.setItem(KEY,JSON.stringify(ids)):localStorage.removeItem(KEY)}catch(e){}history.replaceState(null,'',location.pathname+(ids.length?'?p='+ids.join(','):''))}
function lead(vals,d){/* index of the best rank when it is clear, by the shown value for style stats nothing */
  if(d===0)return -1;const k=vals.map((v,i)=>[v,i]).filter(x=>x[0]!=null).sort((a,b)=>b[0]-a[0]);return k.length>1&&k[0][0]>k[1][0]?k[0][1]:-1}
const TOT=C.tot;
function list(){const P=ids.map(i=>by.get(i)),out=[];
  out.push(['Overall','Overall rating',1,P.map(p=>p[9]),P.map(p=>p[9]),P.map(p=>p[10]?'#'+p[10]+' of '+p[11]:'')]);
  TOT.forEach(([t,k])=>out.push(['Totals',t,0,P.map(p=>t==='Plus-minus'&&p[k]>0?'+'+p[k]:p[k]),null,null]));
  D.stats.forEach((s,j)=>{const v=P.map(p=>p[12][j]);if(v.every(x=>x==null))return;out.push([s[0],s[1],s[2],v.map(x=>x==null?null:x+(s[3]?(s[3][0]==='%'?'':' ')+s[3]:'')),P.map(p=>p[13][j]),null])});
  return big&&P.length>1?out.filter(r=>{const k=(r[4]||[]).filter(x=>x!=null);return k.length>1&&Math.max(...k)-Math.min(...k)>=25}):out}
function draw(){save();const P=ids.map(i=>by.get(i));T.textContent='';T.hidden=!P.length;box.querySelector('.cmx').classList.toggle('n3',P.length>2);
  q.disabled=P.length>=MAX;q.placeholder=P.length>=MAX?'Four players at most':'Add a player';['#cmd','#cmc','#cme'].forEach(s=>$(s).hidden=P.length<2);
  const mixed=new Set(P.map(p=>p[3])).size>1;
  N.textContent=(missing?'One of the players in this link has '+C.few+' this season, so he is left out. ':'')+(!P.length?'Add two players to compare them. Players with '+C.need+' in '+D.season+' are listed.':P.length===1?'Add one more player.':
    D.season+' regular season. The small number is his rank out of 100 at his position; higher is better. Paler bars are role and style stats, where higher only means more. ▲ marks the best rank.'+(mixed?' These players play different positions, so each is ranked against his own.':''));
  if(!P.length)return;
  const cg=el('colgroup');cg.append(el('col','s'),...P.map(()=>el('col')));const h=el('thead'),hr=h.insertRow();const c0=el('th','','Stat');c0.scope='col';hr.append(c0);
  P.forEach(p=>{const t=el('th'),im=el('img'),a=el('a','',p[1]),x=el('button','x','Remove');t.scope='col';im.src=BASE+C.logo+p[2]+(BASE||document.querySelector('.snap')?'.svg':'');im.width=im.height=30;im.alt='';im.onerror=()=>im.remove();a.href=BASE+C.link+p[0]+(BASE?'/':'');x.type='button';x.setAttribute('aria-label','Remove '+p[1]);
    x.onclick=()=>{ids=ids.filter(i=>i!==p[0]);missing=0;draw();q.focus()};t.append(im,el('br'),a,el('small','',p[2]+' · '+POS[p[3]]+' · '+p[4]+' games'),x);hr.append(t)});
  const b=el('tbody');let g='';const R=list();R.forEach(([gr,label,d,v,rk,sub])=>{
    if(gr!==g){g=gr;const r=b.insertRow();r.className='g';const c=el('th','',gr);c.colSpan=P.length+1;r.append(c)}
    const r=b.insertRow(),th=el('th','',label);th.scope='row';r.append(th);const w=rk?lead(rk,d):-1;
    v.forEach((x,i)=>{const c=r.insertCell(),z=el('div','cmv');z.append(el('b','',x==null?'–':x));if(i===w)c.className='w';
      if(sub){if(sub[i])z.append(el('i','',sub[i]))}else if(rk&&rk[i]!=null){const n=el('i','',rk[i]);n.title=d===0?'Higher than '+rk[i]+' of 100 at his position; neither more nor less is better':'Better than '+rk[i]+' of 100 at his position';z.append(n)}
      c.append(z);if(rk&&rk[i]!=null){const m=el('div','cmr'),f=el('i');f.style.width=Math.max(2,rk[i])+'%';if(d===0)f.style.opacity=.45;m.append(f);c.append(m)}})});
  if(!R.length){const r=b.insertRow(),c=el('th','','No stat is 25 or more ranks apart. Turn off "Only big gaps" to see them all.');c.colSpan=P.length+1;r.append(c)}
  T.append(cg,h,b)}
function find(s){const w=norm(s).split(/\s+/).filter(Boolean);return w.length?D.p.filter(p=>!ids.includes(p[0])&&w.every(x=>p.n.includes(x)||p[2].toLowerCase()===x)).sort((a,b)=>((' '+b.n).includes(' '+w[0]))-((' '+a.n).includes(' '+w[0]))||b[7]-a[7]).slice(0,8):[]}
function shut(){L.hidden=true;L.textContent='';at=-1;q.setAttribute('aria-expanded',false);q.removeAttribute('aria-activedescendant')}
function add(p){if(!ids.includes(p[0])&&ids.length<MAX)ids.push(p[0]);q.value='';missing=0;shut();draw();if(ids.length<MAX)q.focus()}
function mark(){[...L.children].forEach((b,i)=>{b.classList.toggle('on',i===at);b.setAttribute('aria-selected',i===at);if(i===at){b.scrollIntoView({block:'nearest'});q.setAttribute('aria-activedescendant',b.id)}})}
q.oninput=()=>{const r=find(q.value);L.textContent='';at=r.length?0:-1;r.forEach((p,i)=>{const b=el('button','',p[1]);b.type='button';b.id='cmo'+i;b.tabIndex=-1;b.setAttribute('role','option');b.append(el('span','',p[2]+' · '+p[3]+' · '+p[7]+' '+C.unit));b.onmousedown=e=>e.preventDefault();b.onclick=()=>add(p);L.append(b)});
  if(!r.length&&q.value.trim()){const b=el('p','cmn','No '+C.who+' with '+C.need+' matches.');b.style.padding='0 12px';L.append(b)}L.hidden=!L.childNodes.length;q.setAttribute('aria-expanded',!L.hidden);if(r.length)mark()};
q.onkeydown=e=>{const n=L.querySelectorAll('button').length;if(e.key==='ArrowDown'&&n){at=(at+1)%n;mark();e.preventDefault()}else if(e.key==='ArrowUp'&&n){at=(at+n-1)%n;mark();e.preventDefault()}else if(e.key==='Enter'&&at>=0){L.children[at].click();e.preventDefault()}else if(e.key==='Escape')shut()};
q.onblur=()=>setTimeout(shut,150);
$('#cmd').onclick=e=>{big=!big;e.target.setAttribute('aria-pressed',big);draw()};
$('#cmc').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText(location.href);b.textContent='Copied'}catch(x){b.textContent='Copy it from the address bar'}setTimeout(()=>b.textContent='Copy link',2500)};
$('#cme').onclick=()=>{const P=ids.map(i=>by.get(i)),H=['Group','Stat','Unit'],src=D.c?[C.credit]:[],unit=l=>{const s=D.stats.find(s=>s[1]===l);return s?s[3]:''};P.forEach(p=>H.push(p[1],p[1]+' rank out of 100'));if(D.c)H.push('Source');scCSV([H].concat(list().map(r=>[r[0],r[1],unit(r[1])].concat(P.flatMap((p,i)=>[r[3][i]==null?null:unit(r[1])?String(r[3][i]).slice(0,-unit(r[1]).length):r[3][i],r[4]?r[4][i]:null]),src))),'compare '+P.map(p=>p[1].split(' ').pop()).join(' '))};
draw()})();
