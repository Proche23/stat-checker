/* Pinned stats: pick the numbers you care about once, and they sit at the top of every player page. Saved in this browser only. */
(function(){
const rows=[...document.querySelectorAll('.allstats .row,.ahcols .ahrow:not(.na)')];if(!rows.length){const s=document.getElementById('pinslot');if(s)s.remove();return}
const lg=document.documentElement.dataset.lg||'nhl';
const lab=r=>{const l=r.querySelector('.lb');return l?[...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim():''};
const S={};rows.forEach(r=>{const n=lab(r),g=s=>{const e=r.querySelector(s);return e?e.textContent.trim():''};if(n&&!S[n])S[n]={r,v:g('.v'),a:g('.a'),pc:g('.pc'),tg:g('.tg'),good:r.classList.contains('above'),bad:r.classList.contains('below'),say:r.classList.contains('ctx')?'':(((r.title||'')+' '+((r.querySelector('.pc')||{}).title||'')).match(/(better|worse) than \d+ of (every )?100/)||[''])[0].replace('every ',''),grp:((r.closest('.grp')||r.closest('section')||document).querySelector('h3,h2')||{firstChild:{textContent:''}}).firstChild.textContent.trim()}});
const names=Object.keys(S);
/* football positions share few stats, so each position keeps its own pins; hockey keeps one set per league */
const pos=lg==='nfl'?((document.querySelector('header.top .meta')||{textContent:''}).textContent.match(/\(([A-Z]{1,3})\)/)||[,'x'])[1]:'all';
const KEY='sc-pins:'+lg+':'+pos,RK='sc-role';
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* each role is a list of patterns, matched against the stats this page has, in order */
const ROLES={hockey:{
 Coach:[/^giveaways/i,/^shot share on ice/i,/^goals against per 60 on ice/i,/drawn minus taken|^penalty minutes/i,/^ice time/i,/^takeaways/i,/^plus-minus/i,/^shots per game/i],
 Player:[/^points per/i,/^shots per/i,/^giveaways/i,/^high-danger|slot/i,/^top skating/i,/drawn minus taken|^penalty minutes/i,/^plus-minus/i,/^shooting %/i],
 'Scout or GM':[/^points per/i,/^goals per/i,/vs teammates/i,/^top skating/i,/^ice time/i,/^age$/i,/^shooting %/i,/^plus-minus/i,/slot/i],
 Fan:[/^points per/i,/^goals per/i,/^assists per/i,/^shots per/i,/^hits/i,/^plus-minus/i]},
football:{
 Coach:[/success/i,/third-down/i,/red-zone/i,/interception rate|fumble|turnover/i,/pressure/i,/snap/i,/missed tackle/i],
 Player:[/^yards per/i,/success|completion %|catch rate/i,/interception rate|fumble|drop/i,/third-down/i,/deep|explosive|big/i,/touchdown/i],
 'Scout or GM':[/EPA|points added/i,/above expected|over expected/i,/snap/i,/^age$/i,/^games played/i,/^yards per/i],
 Fan:[/yards per game/i,/touchdown/i,/interception|receptions|catches|sacks/i,/per game/i,/^passer rating/i]}}[lg==='nfl'?'football':'hockey'];
const pick=role=>{const o=[];ROLES[role].forEach(rx=>{const n=names.find(n=>rx.test(n)&&!o.includes(n));if(n&&o.length<6)o.push(n)});return o};
let pins=load(KEY),role=load(RK);if(!Array.isArray(pins))pins=role&&ROLES[role]?pick(role):[];
const css=document.createElement('style');css.textContent=`
.pinbar{border:1px solid var(--edge);border-radius:6px;background:var(--panel);padding:10px 12px;margin:10px 0}
.pinhd{display:flex;gap:8px 10px;align-items:center;flex-wrap:wrap}.pinhd h2{margin:0;font-size:15px}.pinhd label{font-size:12px;color:var(--mut);display:flex;gap:6px;align-items:center}
.pinhd select,.pinhd button,.pinls button{font:inherit;font-size:12.5px;background:var(--w1,transparent);color:var(--hi);border:1px solid var(--edge);border-radius:4px;padding:5px 9px;cursor:pointer;min-height:30px}
.pinhd button{margin-left:auto}.pins{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:8px;margin-top:9px}.pins:empty{display:none}
.pin{position:relative;border-left:3px solid var(--edge);padding:3px 26px 4px 10px;min-width:0}.pin.hi{border-color:var(--good,#3fd28a)}.pin.lo{border-color:var(--bad,#ff5c6c)}
.pin span{display:block;font-size:12px;color:var(--mut)}.pin b{font-size:20px;color:var(--hi);line-height:1.25}.pin small{display:block;font-size:11.5px;color:var(--mut)}
.pin button{position:absolute;right:0;top:0;border:0;background:none;color:var(--mut);cursor:pointer;font-size:16px;width:26px;height:26px}.pin button:hover,.pin button:focus-visible{color:var(--hi)}
.pinls{display:none;margin-top:10px;border-top:1px solid var(--edge);padding-top:10px}.pinls.open{display:block}.pinls input{width:100%;max-width:340px;padding:7px 9px;border:1px solid var(--edge);border-radius:4px;background:var(--panel);font:inherit;font-size:13px}
.pinls div{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;max-height:230px;overflow:auto}.pinls button[aria-pressed=true]{background:var(--hi);color:var(--bg,#111);border-color:var(--hi)}
@media(max-width:760px){.pinhd h2{flex:1 0 100%}.pins{grid-template-columns:1fr 1fr}.pinhd button,.pinhd select,.pinls button{min-height:40px}.pin button{width:36px;height:36px}.pin{padding-right:34px}}`;document.head.appendChild(css);
const box=document.createElement('section');box.className='pinbar';box.setAttribute('aria-label','Pinned stats');
box.innerHTML='<div class="pinhd"><h2>Your stats</h2><label>View as <select><option value="">Choose a role</option>'+Object.keys(ROLES).map(r=>'<option>'+r+'</option>').join('')+'</select></label><button type="button" aria-expanded="false">Pick stats</button></div><div class="pins"></div><div class="pinls"><input type="search" placeholder="Find a stat" aria-label="Find a stat"><div></div></div>';
const slot=document.getElementById('pinslot'),hd=document.querySelector('header.top');if(slot)slot.append(box);else if(hd)hd.after(box);else return;
const sel=box.querySelector('select'),btn=box.querySelector('.pinhd button'),grid=box.querySelector('.pins'),ls=box.querySelector('.pinls'),inp=ls.querySelector('input'),opts=ls.querySelector('div');
if(role&&ROLES[role])sel.value=role;
function show(){grid.textContent='';pins.forEach(n=>{const s=S[n],d=document.createElement('div');d.className='pin';if(s&&s.good)d.classList.add('hi');if(s&&s.bad)d.classList.add('lo');
  const add=(t,x)=>{const e=document.createElement(t);e.textContent=x;d.appendChild(e);return e};add('span',n);add('b',s?s.v||'-':'-');add('small',s?[s.a?'Avg '+s.a:'',s.say].filter(Boolean).join(' · '):'Not kept for this player');
  const x=add('button','\u00d7');x.type='button';x.setAttribute('aria-label','Unpin '+n);x.onclick=()=>toggle(n);grid.appendChild(d)});
  if(slot){slot.style.minHeight='';if(!ls.classList.contains('open'))try{localStorage.setItem('sc-pinh:'+(innerWidth<761?'s':'l'),slot.offsetHeight)}catch(e){}}}
function list(){const q=inp.value.trim().toLowerCase();opts.textContent='';names.filter(n=>!q||n.toLowerCase().includes(q)||S[n].grp.toLowerCase().includes(q)).forEach(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',pins.includes(n));b.onclick=()=>{toggle(n)};opts.appendChild(b)})}
function toggle(n){pins=pins.includes(n)?pins.filter(x=>x!==n):[...pins,n];store(KEY,pins);sel.value='';role=null;store(RK,null);const top=opts.scrollTop;show();list();opts.scrollTop=top}
sel.onchange=()=>{role=sel.value||null;store(RK,role);if(!role)return;pins=pick(role);/* a role applies everywhere, so saved lists for other positions step aside */try{Object.keys(localStorage).filter(k=>k.startsWith('sc-pins:')).forEach(k=>localStorage.removeItem(k))}catch(e){}show();list()};
btn.onclick=()=>{const o=ls.classList.toggle('open');btn.setAttribute('aria-expanded',o);btn.textContent=o?'Done':'Pick stats';if(o){list();inp.focus({preventScroll:true})}};inp.oninput=list;show();
})();
