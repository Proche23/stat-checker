/* Scout: lookup table for one league below the NHL or NFL, or for several at once (data-leagues). ?p=ID opens one player above the table.
   A row: name, team, team name, position, age (or level), games, the stats, rank, then for hockey: player id, height in inches, weight, birth year, league */
(async()=>{
const box=document.querySelector('.lw');if(!box)return;
const $=s=>box.querySelector(s),q=$('input'),note=$('.lwn'),tbl=$('table'),more=$('.lwm'),vb=$('.lwv'),sel=k=>$('[data-f='+k+']'),src=k=>box.dataset.src.replace(/[^/]+$/,k+'.json'),BASE=box.dataset.src.replace(/\/assets\/lower\/.*/,''),lgs=(box.dataset.leagues||'').split(',').filter(Boolean),lg0=box.dataset.src.match(/([a-z]+)\.json/)[1];
const get=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return r.json()},fail='The player list did not load. Check your connection and reload the page.';
let D;try{if(lgs.length){const A=await Promise.all(lgs.map(k=>get(src(k))));A.forEach((a,i)=>a[0].views.forEach(v=>v.rows.forEach(r=>r.push(lgs[i].toUpperCase()))));
  D=[{...A[0][0],fetched:A.map(a=>a[0].fetched).sort()[0],views:A[0][0].views.map((v,j)=>({...v,rows:[].concat(...A.map(a=>a[0].views[j].rows))}))}]}else D=await get(box.dataset.src)}catch(e){note.textContent=fail;return}
const hockey=D[0].views[0].name==='Skaters',norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let S=0,V=0,sort=null,dir=-1,show=50;
/* the last search in each league is kept in this browser, so the next visit starts where this one ended */
const KEY='sc-scout:'+(lgs.length?'juniors':lg0),MORE=['lg','ht','ppg'].filter(k=>sel(k)),FT=h=>h?Math.floor(h/12)+"'"+h%12+'"':'',has=!lgs.length&&!!D[0].views[0].rows[0]&&D[0].views[0].rows[0].length>7+D[0].views[0].cols.length;let was={};try{was=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const active=()=>q.value.trim()||sel('pos').value||sel('extra').value||S>0||MORE.some(k=>sel(k).value);
function keep(){try{if(active()||V||sort!==view().sort||dir!==-1)localStorage.setItem(KEY,JSON.stringify({q:q.value.trim().slice(0,60),s:D[S].season,v:view().name,p:sel('pos').value,x:sel('extra').value,o:sort,d:dir,m:MORE.map(k=>sel(k).value)}));else localStorage.removeItem(KEY)}catch(e){}}
const opt=(s,a,keep)=>{const v=s.value;s.textContent='';a.forEach(([t,x])=>{const o=document.createElement('option');o.textContent=t;o.value=x;s.appendChild(o)});if(keep&&a.some(x=>String(x[1])===v))s.value=v};
if(sel('season'))opt(sel('season'),D.map((d,i)=>[d.season,i]));
function view(){return D[S].views[V]}
/* the address of one player's panel */
function link(r,n){const k=lgs.length?r[11+n].toLowerCase():lg0;return BASE+'/scout/'+k+(BASE?'/':'')+'?p='+r[7+n]}
function setup(){const v=view();sort=v.sort;dir=-1;show=50;
  vb.textContent='';D[S].views.forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=x.name;b.className=i===V?'on':'';b.setAttribute('aria-pressed',i===V);b.onclick=()=>{V=i;setup()};vb.appendChild(b)});
  const pos=[...new Set(v.rows.map(r=>r[3]).filter(Boolean))].sort(),g=hockey&&V===0?[['Forwards','f:'],['Defensemen','d:']]:[];
  opt(sel('pos'),[['All','']].concat(g,pos.map(p=>[p,p])),true);
  opt(sel('extra'),hockey?[['Any','']].concat((v.rows.some(r=>r[4]>21.5)?[21,23,25,28,30]:[16,17,18,19,20]).map(a=>[a+' or younger',a])):[['All',''],['FBS','FBS'],['FCS','FCS']],true);draw()}
function rows(v=view()){const t=norm(q.value).split(/\s+/).filter(Boolean),p=sel('pos').value,x=sel('extra').value;
  const n=v.cols.length,G=k=>sel(k)?sel(k).value:'',L=G('lg'),ht=+G('ht'),pg=v.name==='Goalies'?0:+G('ppg');
  return v.rows.filter(r=>{if(L&&r[11+n]!==L||ht&&!(r[8+n]>=ht)||pg&&!(r[9]>=pg))return false;if(p==='d:'){if(!/D/.test(r[3]))return false}else if(p==='f:'){if(/D/.test(r[3]))return false}else if(p&&r[3]!==p)return false;
    if(x&&(hockey?!(r[4]!==null&&r[4]<+x+1):r[4]!==x))return false;
    if(t.length){r.n=r.n||norm(r[0]+' '+r[1]+' '+r[2]);return t.every(w=>r.n.includes(w))}return true})}
function draw(){const v=view(),R=rows(),cols=v.show=v.show||v.cols.map((c,i)=>i).filter(i=>v.rows.some(r=>r[6+i]!==null)),n=v.cols.length,H=[['Player','Player',0,'s'],['Team','Team',2,'s']].concat(lgs.length?[['League','League',11+n,'s']]:[],[['Pos','Position',3,'s'],[hockey?'Age':'Level',hockey?'Age today':'Level',4,hockey?'n':'s'],['GP','Games played',5,'n']],lgs.length?[['Height','Height',8+n,'n']]:[],
    cols.map(i=>[v.cols[i][0],v.cols[i][1],6+i,'n']),[['Rank','Better than this many of 100, by '+v.how,6+n,'n']]);
  const s=[...R].sort((a,b)=>{const x=a[sort],y=b[sort];if(x===null||x===''||x===undefined)return y===null||y===''||y===undefined?0:1;if(y===null||y===''||y===undefined)return -1;return (typeof x==='string'?x.localeCompare(y):x-y)*dir});
  note.textContent=R.length?R.length.toLocaleString('en-US')+(R.length===1?' player':' players')+', '+D[S].season+' season. Rank is by '+v.how+'. Saved '+new Date(D[S].fetched+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})+'.':'No player matches here. Clear a filter or check the spelling.';
  if(!R.length)D[S].views.forEach((x,i)=>{const k=i===V?0:rows(x).length;if(k){const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=x.name+': '+k+(k===1?' match':' matches');b.onclick=()=>{V=i;setup()};note.append(' ',b)}});
  tbl.textContent='';const th=document.createElement('thead'),hr=th.insertRow();
  H.forEach(h=>{const c=document.createElement('th'),b=document.createElement('button');c.scope='col';b.type='button';b.textContent=h[0];b.title=h[1];if(h[2]===sort)c.setAttribute('aria-sort',dir<0?'descending':'ascending');
    b.onclick=()=>{if(sort===h[2])dir=-dir;else{sort=h[2];dir=h[3]==='s'?1:-1}draw()};c.appendChild(b);hr.appendChild(c)});
  const tb=document.createElement('tbody');s.slice(0,show).forEach(r=>{const tr=tb.insertRow();H.forEach((h,i)=>{const c=tr.insertCell(),x=r[h[2]];
    if(i===0){const b=document.createElement('b');if(has||lgs.length){const a=document.createElement('a');a.textContent=x;a.href=link(r,n);if(has)a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();history.pushState({},'',a.href);show1(r[7+n],true)};b.appendChild(a)}else b.textContent=x;c.appendChild(b)}
    else if(i===1){[['tl',x||r[1]],['ts',r[1]||x]].forEach(([k,t])=>{const s=document.createElement('span');s.className=k;s.textContent=t;c.appendChild(s)});c.title=x||''}
    else if(x===null||x===undefined||x==='')c.textContent='–';
    else if(h[0]==='Height')c.textContent=FT(x);
    else{const d=h[2]>5&&h[2]<6+n?v.cols[h[2]-6][2]:0;c.textContent=d===3?x.toFixed(3).replace(/^0/,''):d?x.toFixed(d):h[0]==='+/-'&&x>0?'+'+x:typeof x==='number'&&h[2]!==4?x.toLocaleString('en-US'):h[2]===4&&hockey?Math.floor(x):x;
      if(h[2]===6+n)c.className='pcell '+(x>=67?'above':x<=33?'below':'')}})});
  if(active()){const b=document.createElement('button');b.type='button';b.className='btn lwc';b.textContent='Clear filters';b.onclick=()=>{q.value='';sel('pos').value=sel('extra').value='';MORE.forEach(k=>sel(k).value='');S=0;if(sel('season'))sel('season').value=0;V=Math.min(V,D[0].views.length-1);setup();q.focus()};note.append(' ',b)}
  keep();tbl.append(th,tb);tbl.hidden=!R.length;more.hidden=R.length<=show;more.textContent='Show '+Math.min(100,R.length-show)+' more'}
let t;q.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{show=50;draw()},120)};
if(sel('season'))sel('season').onchange=async e=>{const i=+e.target.value;if(D[i].src){note.textContent='Loading '+D[i].season+'.';try{D[i]=await get(box.dataset.src.replace(/[^/]+$/,D[i].src+'.json'))}catch(x){note.textContent=fail;e.target.value=S;return}}
  if(+e.target.value!==i)return;const n=view().name;S=i;V=Math.max(0,D[S].views.findIndex(x=>x.name===n));setup()};sel('pos').onchange=sel('extra').onchange=()=>{show=50;draw()};MORE.forEach(k=>sel(k).oninput=()=>{show=50;draw()});
more.onclick=()=>{show+=100;draw()};
/* the whole filtered list, not only the rows on screen */
{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Download CSV';b.style.marginTop='10px';more.after(b);b.onclick=()=>{const v=view(),n=v.cols.length,cols=v.show;scCSV([['Player','Team'].concat(lgs.length?['League']:[],['Position',hockey?'Age':'Level','Games'],lgs.length?['Height']:[]).concat(cols.map(i=>v.cols[i][1]),['Rank out of 100'])].concat([...rows()].sort((a,b)=>(b[sort]??-1e9)>(a[sort]??-1e9)?-dir:dir).map(r=>[r[0],r[2]||r[1]].concat(lgs.length?[r[11+n]]:[],[r[3],r[4],r[5]],lgs.length?[FT(r[8+n])]:[],cols.map(i=>{const x=r[6+i];return typeof x==='number'?+x.toFixed(3):x}),[r[6+n]]))),(lgs.length?'junior':lg0)+' '+D[S].season+' '+v.name)}}
/* put the last search back */
const si=D.findIndex(d=>d.season===was.s);if(si>0){try{if(D[si].src)D[si]=await get(box.dataset.src.replace(/[^/]+$/,D[si].src+'.json'));S=si;sel('season').value=si}catch(e){}}
V=Math.max(0,D[S].views.findIndex(x=>x.name===was.v));if(typeof was.q==='string')q.value=q.value||was.q;
const w={...was};setup();['pos','extra'].forEach((k,i)=>{const o=sel(k),x=i?w.x:w.p;if(x&&[...o.options].some(y=>y.value===x))o.value=x});
if(Array.isArray(w.m))MORE.forEach((k,i)=>{if(typeof w.m[i]==='string')sel(k).value=w.m[i]});
if(Number.isInteger(w.o)&&w.o>=0&&w.o<=6+view().cols.length){sort=w.o;dir=w.d===1?1:-1}draw();

/* one player: this season and last, his rank in the league, other leagues, the NHL estimate, and the visitor's own notes */
const P=document.querySelector('.lwp'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},title=document.title;
function where(d,pid){for(const v of d.views)for(const r of v.rows)if(r[7+v.cols.length]===pid)return {d,v,r,n:v.cols.length};return null}
const good=(v,r)=>r[5]>=(v.name==='Goalies'?8:10),LOW=['GAA'],NOT=['L','OTL','PIM'],RATE=['P/GP','SH%','GAA','SV%','+/-'];
function place(f,i){const {v,r}=f,h=v.cols[i][0],x=r[6+i],g=z=>z[3]==='G'?'G':/D/.test(z[3])?'D':'F';if(x==null||NOT.includes(h)||RATE.includes(h)&&!good(v,r))return '';
  const A=v.rows.filter(z=>g(z)===g(r)&&z[6+i]!=null&&(!RATE.includes(h)||good(v,z))),k=A.filter(z=>LOW.includes(h)?z[6+i]<x:z[6+i]>x).length+1;return '#'+k+' of '+A.length}
const num=(x,d,h)=>x==null?'\u2013':d===3?x.toFixed(3).replace(/^0/,''):d?x.toFixed(d):(h==='+/-'&&x>0?'+':'')+x;
async function show1(pid,go){
  let a=null,b=null;for(let i=0;i<D.length&&!(a&&b);i++){if(D[i].src){try{D[i]=await get(src(D[i].src))}catch(e){continue}}const f=where(D[i],pid);if(i===0)a=f;else if(!b)b=f}
  const f=a||b;P.textContent='';P.hidden=false;const shut=el('button','btn','Close');shut.type='button';shut.onclick=()=>{history.pushState({},'',location.pathname);off();q.focus()};
  if(!f){P.append(el('h2','','Player not found'),el('p','meta','He has no games in this league this season or last. Search the list below.'),shut);return}
  const {r,n,v}=f,pos=r[3],g=pos==='G'?'goalies':/D/.test(pos)?'defensemen':'forwards',LG=lg0.toUpperCase();
  const top=el('div','lwph'),h=el('h2','',r[0]),bits=[r[2]||r[1],pos,r[4]!=null&&'age '+r[4],r[10+n]&&'born '+r[10+n],FT(r[8+n]),r[9+n]&&r[9+n]+' lb'].filter(Boolean),bs=el('div','lwpb'),cp=el('button','btn','Copy link');cp.type='button';
  cp.onclick=async()=>{const u=location.origin+link(r,n);try{await navigator.clipboard.writeText(u);cp.textContent='Link copied'}catch(e){prompt('Copy this link',u)}setTimeout(()=>cp.textContent='Copy link',2500)};
  const t=el('div');t.append(h,el('p','meta',bits.join(', ')));bs.append(cp,shut);top.append(t,bs);P.append(top);
  if(!a)P.append(el('p','meta','No games in the '+LG+' this season. These are his numbers from '+f.d.season+'.'));
  const tb=el('table','pairs lwpt'),hr=tb.createTHead().insertRow(),cols=[['Stat'],[f.d.season,1],['Rank among '+LG+' '+g,1]].concat(a&&b?[[b.d.season,1]]:[]);
  cols.forEach(c=>{const x=el('th',c[1]?'num':'',c[0]);x.scope='col';hr.append(x)});const bd=tb.createTBody();
  [['Games',null]].concat(v.cols.map((c,i)=>[c[1],i])).forEach(([l,i])=>{if(i!==null&&r[6+i]==null&&!(a&&b&&b.v.name===v.name&&b.r[6+i]!=null))return;const w=bd.insertRow(),d=i===null?0:v.cols[i][2],hd=i===null?'':v.cols[i][0];
    w.append(el('td','',l),el('td','num',num(i===null?r[5]:r[6+i],d,hd)),el('td','num',i===null?'':place(f,i)));if(a&&b)w.append(el('td','num',b.v.name!==v.name?'\u2013':num(i===null?b.r[5]:b.r[6+i],d,hd)))});
  const tw=el('div','tw');tw.append(tb);P.append(tw);
  if(!a||!b){const nb=el('p','meta',a?'No games in the '+LG+' last season.':'');if(a)P.append(nb)}
  P.append(el('p','meta','Rates are ranked among '+g+' with '+(pos==='G'?8:10)+'+ games. A blank rank means too few games, or a stat where more is not better.'));
  const also=(a&&D[0].also||{})[pid]||(b&&b.d.also||{})[pid];
  if(also){const u=el('ul','lwpa');also.forEach(x=>{const li=el('li'),m=x[1]+' '+x[0]+', '+x[2]+': '+x[3];if(x[4]){const k=el('a','',m),y=x[4].split('?');k.href=BASE+y[0]+(BASE?'/':'')+(y[1]?'?'+y[1]:'');li.append(k)}else li.textContent=m;u.append(li)});P.append(el('h3','','Other leagues, this season and recent ones'),u)}
  if(box.dataset.nhle&&v.name==='Skaters'&&good(v,r)){const e=JSON.parse(box.dataset.nhle);P.append(el('h3','','NHL scoring estimate'),el('p','','About '+Math.round(82*r[8]/r[5]*e.f)+' points per 82 NHL games.'),el('p','meta',e.t))}
  if(window.scNotes){const s=el('div','lwpn');P.append(s);scNotes.form(s,{id:lg0+':'+pid,n:r[0],l:LG,t:r[2]||r[1],p:pos,s:'hockey',u:'/scout/'+lg0+'?p='+pid})}
  document.title=r[0]+', '+LG+title.replace(/^[^|]*/,' ');if(go){P.scrollIntoView({block:'start'});h.tabIndex=-1;h.focus({preventScroll:true})}}
function off(){P.hidden=true;P.textContent='';document.title=title}
function route(go){const p=+new URLSearchParams(location.search).get('p');if(P&&has&&p)show1(p,go);else if(P)off()}
window.addEventListener('popstate',()=>route(false));route(false);
})();
