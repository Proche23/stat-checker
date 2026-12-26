/* One player of My team: his numbers over time, notes and grades, video tags and a practice plan to print. Opened by myteam.js; every value from a file is written as text, never as page code. */
(function(){
var T=window.scT,R=window.scRoster,D=window.scDrills,el=T.el;
function num(v){return String(+(+v).toFixed(2))}
function signed(v){return Math.abs(v)<.005?'0':(v>0?'+':'\u2212')+num(Math.abs(v))}
function clockish(raw,v){return /:/.test(raw)&&Math.abs(v)>=1/60?(v<0?'\u2212':'+')+T.clock(Math.abs(v)*60):signed(v)}
function brief(d){return new Date(d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'})}
function ord(n){var x=n%100;return n+(x>10&&x<14?'th':['th','st','nd','rd'][n%10]||'th')}
function card(box,title,cls){var s=el('section','card '+(cls||''));s.appendChild(el('h2','',title));box.appendChild(s);return s}
function table(head,rows){var w=el('div','tw'),t=el('table','lwt mtt'),h=t.createTHead().insertRow(),b=t.createTBody();t.setAttribute('data-nocsv','');head=head.filter(function(x){return x!==null});head.forEach(function(x,i){var c=el('th',i?'':'l',x);c.scope='col';h.appendChild(c)});
  rows.forEach(function(r){var tr=b.insertRow();r.filter(function(x){return x!==null}).forEach(function(x,i){var c=tr.insertCell();if(!i)c.className='l';if(x&&x.nodeType)c.appendChild(x);else c.textContent=x===''||x==null?'\u2013':x})});w.appendChild(t);return w}
/* a small line of one stat, left is oldest; the same numbers are in the table under it */
function line(P){var N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),W=120,H=30,v=P.map(function(p){return p.v}),lo=Math.min.apply(0,v),hi=Math.max.apply(0,v),t0=Date.parse(P[0].d),t1=Date.parse(P[P.length-1].d),
    X=function(p){return 4+(W-8)*(t1>t0?(Date.parse(p.d)-t0)/(t1-t0):0)},Y=function(p){return hi>lo?H-5-(H-10)*(p.v-lo)/(hi-lo):H/2},xy=P.map(function(p){return[X(p).toFixed(1),Y(p).toFixed(1)]}),mk=function(t,a){var e=document.createElementNS(N,t);Object.keys(a).forEach(function(k){e.setAttribute(k,a[k])});s.appendChild(e);return e};
  s.setAttribute('viewBox','0 0 '+W+' '+H);s.setAttribute('class','mtsp');s.setAttribute('aria-hidden','true');mk('polyline',{points:xy.join(' '),fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linejoin':'round'});
  P.forEach(function(p,i){mk('circle',{cx:xy[i][0],cy:xy[i][1],r:i===P.length-1?3:1.8,fill:'currentColor'})});return s}

function trend(box,t,me){var tr=R.trend(t,me.key),s=card(box,'Numbers over time');if(!tr.stats.length){s.appendChild(el('p','meta','No number columns for this player yet.'));return}
  var n=tr.days.length,last=tr.days[n-1],prev=tr.days[n-2],g=tr.stats.filter(function(x){return x.c==='Games'})[0],at=function(x,d){return x.pts.filter(function(p){return p.d===d})[0]},gd=g&&n>1&&at(g,last)&&at(g,prev)?at(g,last).v-at(g,prev).v:null;
  if(n===1){s.appendChild(el('p','meta','From one import, '+T.nice(last)+'. Import a newer file under the same team name and the change shows up here. Earlier numbers are kept.'));s.appendChild(table(['Stat','Now'],tr.stats.map(function(x){return[x.c,x.pts[0].raw]})));return}
  s.appendChild(el('p','meta',n+' dated imports, '+T.nice(tr.days[0])+' to '+T.nice(last)+(gd>0?'. '+gd+(gd===1?' game':' games')+' since '+T.nice(prev):'')+'. Totals grow all season; rates such as shooting % show form better.'));
  s.appendChild(table(['Stat','Now','Since '+brief(prev),n>2?'Since '+brief(tr.days[0]):null,'Trend'],tr.stats.map(function(x){var a=at(x,last),b=at(x,prev),c=x.pts[0],nm=el('span','',x.c);if(x.low)nm.appendChild(el('small','mtlow','lower is better'));return[nm,a?a.raw:'',a&&b?clockish(a.raw,a.v-b.v):'',n>2?a&&c.d!==last?clockish(a.raw,a.v-c.v):'':null,x.pts.length>1?line(x.pts):'']})));
  var d=el('details');d.appendChild(el('summary','','Every import'));d.appendChild(table(['Date'].concat(tr.stats.map(function(x){return x.c})),tr.days.slice().reverse().map(function(y){return[T.nice(y)].concat(tr.stats.map(function(x){var p=at(x,y);return p?p.raw:''}))})));s.appendChild(d)}

function notes(box,t,me){var s=card(box,'Notes and grades'),b=el('div'),id='my:'+me.pid,p={id:id,n:me.name,l:'My team',t:t.name,p:R.role(me.pos,t.sport)==='G'?'G':me.pos,s:t.sport,u:(t.sport==='football'?'/nfl':'')+'/tools/team#p='+me.pid},bk=me.key.split(/[#~]/)[0];
  var other=scNotes.load().filter(function(x){return x.id!==id&&/^(own|my):/.test(x.id)&&x.s===t.sport&&R.key(x.n)===bk});
  other.forEach(function(x){var d=el('div','rowx'),c=el('button','btn','Move those notes here');d.appendChild(el('span','','My board also has '+(x.v.length===1?'a viewing':x.v.length+' viewings')+' of '+x.n+(x.t?' ('+x.t+')':'')+'.'));c.type='button';c.onclick=function(){if(scNotes.move(x.id,p)){d.remove();scNotes.form(b,p,null,true)}};d.appendChild(c);s.appendChild(d)});
  scNotes.form(b,p,null,true);s.appendChild(b)}

function tags(box,t,me){var s=card(box,'His video tags'),L=R.tags(T.get,T.keys('sc-tags:'),me.key),vid=document.querySelector('.lgsub a[href*="/video"]');
  if(!L.length){s.appendChild(el('p','meta','No tags name him yet. On Video tags, select a tag and type his name in the Player box; names from this team are suggested.'));if(vid){var a=el('a','btn','Open Video tags');a.href=vid.getAttribute('href');s.appendChild(a)}return}
  var c={};L.forEach(function(v){v.tags.forEach(function(x){c[x.k]=(c[x.k]||0)+1})});s.appendChild(el('p','meta',Object.keys(c).sort(function(a,b){return c[b]-c[a]}).map(function(k){return k+' '+c[k]}).join(', ')));
  L.forEach(function(v){var h=el('div','rowx mtvid');h.appendChild(el('b','',v.name));if(vid){var a=el('a','btn','Watch or save his clips');a.setAttribute('aria-label','Watch or save his clips from '+v.name);a.href=vid.getAttribute('href');a.onclick=function(){try{sessionStorage.setItem('sc-tagfor',JSON.stringify({k:me.key.split(/[#~]/)[0],n:me.name,v:v.name}))}catch(e){}};h.appendChild(a)}s.appendChild(h);
    var u=el('ul','mttags');v.tags.slice(0,60).forEach(function(x){var li=el('li');li.appendChild(el('time','',T.clock(+x.t||0)));li.appendChild(el('b','',x.k));if(x.n)li.appendChild(el('span','',x.n));u.appendChild(li)});if(v.tags.length>60)u.appendChild(el('li','meta','and '+(v.tags.length-60)+' more'));s.appendChild(u)});
  s.appendChild(el('p','meta','The video itself is not stored here, so pick the same file again on Video tags.'))}

function plan(box,t,me){var s=card(box,'Practice plan','ppl'),w=R.weak(t,me.key),F=R.focus(w,3),sk=F.map(function(x){return x.skill}),turn=0,N=D.names(t.sport,w.role||R.role(me.pos,t.sport)),why=el('div','ppwhy'),pick=el('div','rowx ppick'),out=el('div','ppout');
  var br=T.get('sc-brand',null),hd=el('p','pphd',[br&&typeof br.name==='string'&&br.name||t.name,T.nice(T.day())].filter(Boolean).join(', '));s.insertBefore(hd,s.firstChild);s.querySelector('h2').textContent='Practice plan for '+me.name;
  if(F.length){why.appendChild(el('p','','Made from his weakest numbers in the file of '+T.nice(t.d)+', next to '+(w.group==='all skaters'||w.group==='all players'?'':'the ')+w.group+' in this team:'));var u=el('ul');F.forEach(function(x){u.appendChild(el('li','',x.c+' '+x.raw+(x.per?' ('+num(x.v)+' a game)':'')+': '+ord(x.rank)+' of '+x.n))});why.appendChild(u);if(w.n<6)why.appendChild(el('p','meta','That is only '+w.n+' players to compare, so take it as a hint and trust your eyes first.'))}
  else why.appendChild(el('p','',w.list.length?'None of his numbers is in the lower half of '+w.group+' in this team. Pick what you want to work on.':'There are not enough numbers to compare him with team-mates. Pick what you want to work on.'));
  s.appendChild(why);
  [0,1,2].forEach(function(i){var l=el('label','','Focus '+(i+1)),q=el('select'),o=el('option','','Nothing');o.value='';q.appendChild(o);N.forEach(function(n){var o=el('option','',n[1]);o.value=n[0];q.appendChild(o)});q.value=N.some(function(n){return n[0]===sk[i]})?sk[i]:'';q.onchange=function(){sk[i]=q.value;show()};l.appendChild(q);pick.appendChild(l)});
  var sw=el('button','btn','Show other drills'),pr=el('button','btn go','Print this plan'),bt=el('div','rowx ppick');sw.type=pr.type='button';sw.onclick=function(){turn++;show()};pr.onclick=function(){var h=document.documentElement,off=function(){h.classList.remove('planprint');removeEventListener('afterprint',off)};h.classList.add('planprint');addEventListener('afterprint',off);window.print()};bt.appendChild(sw);bt.appendChild(pr);s.appendChild(pick);s.appendChild(bt);s.appendChild(out);
  function show(){var P=D.plan(t.sport,sk.filter(Boolean),turn),none=!sk.some(Boolean);out.textContent='';pr.disabled=sw.disabled=none;if(none){out.appendChild(el('p','meta','Pick at least one focus to build the plan.'));return}
    out.appendChild(el('p','meta','About '+P.min+' minutes. General drills; change them to fit age and space, and stop if anything hurts.'));var ol=el('ol','ppl2');P.blocks.forEach(function(b){var li=el('li'),h=el('h3','',b.t);h.appendChild(el('small','',b.m+' min'));li.appendChild(h);if(b.x)li.appendChild(el('p','',b.x));
      if(b.d){var x=b.d;li.appendChild(el('p','ppn',x[0]));li.appendChild(el('p','',x[1]+' '+x[2]));var u=el('ul');x[3].split('|').forEach(function(c){u.appendChild(el('li','',c))});li.appendChild(u);li.appendChild(el('p','meta','Count: '+x[4]));li.appendChild(el('p','ppln','Result:'))}ol.appendChild(li)});out.appendChild(ol);out.appendChild(el('p','ppln','Coach\u2019s notes:'));out.appendChild(el('p','ppln',''));out.appendChild(el('p','ppln',''))}
  show()}

/* the page of one player: t = his team, me = one entry of scRoster.people(t) */
window.scPlayer={open:function(box,t,me,back){box.textContent='';var a=el('a','btn mtback','All players');a.href=location.pathname;a.onclick=function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();back()};box.appendChild(a);
  var h=el('h2','sec mtpn',me.name);h.tabIndex=-1;box.appendChild(h);box.appendChild(el('p','meta',[me.no?'No. '+me.no:'',me.pos,t.name,me.now?'numbers from '+T.nice(t.d):'not in the newest file'].filter(Boolean).join(' \u00b7 ')));
  trend(box,t,me);plan(box,t,me);notes(box,t,me);tags(box,t,me);return h}};
})();
