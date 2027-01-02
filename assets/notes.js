/* Scout notes and grades, and My board. Kept in this browser only (localStorage "sc-notes"); nothing is sent anywhere.
   One player keeps many dated viewings in v:[{i,d,o,g,x,m,h}], newest first; x and d on the player repeat the newest one, as older versions saved it; o and g repeat the newest one that has them, so a viewing without grades does not hide earlier grades.
   A note saved by an older version becomes his first viewing. What is being typed is kept in "sc-drafts" until it is saved.
   scNotes.form(box, prospect) draws the form. A player report carries an empty <section data-scn>: name, team and position come from
   its header; the board page carries <div id="scboard">. */
(function(){
if(window.scNotes)return;
var KEY='sc-notes',me=document.currentScript,BASE=new URL(me.src).pathname.replace(/\/assets\/notes\.js$/,'');
var SK=['Skating','Shot','Puck skills','Hockey sense','Compete','Defense'],GO=['Athleticism','Positioning','Tracking the puck','Rebound control','Compete'],FB=['Athletic ability','Technique','Awareness','Strength','Compete'];
var ALL=SK.concat(GO,FB).filter(function(x,i,a){return a.indexOf(x)===i});
function traits(p){return p.s==='football'?FB:p.p==='G'?GO:SK}
function str(x,n){return typeof x==='string'?x.slice(0,n):x==null?'':String(x).slice(0,n)}
function grade(v){v=+v;return v>=20&&v<=80&&v%5===0?v:null}
function day(x){return /^\d{4}-\d\d-\d\d$/.test(x)?x:''}
function hash(s){var a=5381,i;s=String(s);for(i=0;i<s.length;i++)a=(a*33^s.charCodeAt(i))>>>0;return a.toString(36)}
function grades(x){var g={};ALL.forEach(function(k){var v=x&&typeof x==='object'&&grade(x[k]);if(v)g[k]=v});return g}
/* one viewing, checked. Without an id (older versions) the id comes from its time, so two devices holding the same old note agree */
function view(x){if(!x||typeof x!=='object')return null;var t=str(x.x,8000),m=+x.m||0,i=str(x.i,40);return{i:/^[\w-]{1,40}$/.test(i)?i:m?'m'+m:'t'+hash(t+x.d),d:day(x.d),o:grade(x.o),g:grades(x.g),x:t,m:m,h:Array.isArray(x.h)?x.h.filter(function(y){return typeof y==='string'&&/^\w{1,12}$/.test(y)}).slice(-20):[]}}
function said(v){return!!(v&&(v.x||v.o||Object.keys(v.g).length))}
function order(L){return L.sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:b.m-a.m})}
function top_(x){var v=order(x.v)[0],o=x.v.filter(function(y){return y.o})[0],g=x.v.filter(function(y){return Object.keys(y.g).length})[0];x.o=o?o.o:null;x.g=g?g.g:{};x.x=v?v.x:'';x.d=v?v.d:'';x.m=x.v.reduce(function(a,b){return Math.max(a,b.m)},0);return x}
/* one saved prospect, checked: a file from another device is never trusted */
function clean(x){if(!x||typeof x!=='object'||!x.id||!x.n)return null;
  var u=str(x.u,120),V=(Array.isArray(x.v)&&x.v.length?x.v:[x]).map(view).filter(Boolean),seen={};V=V.filter(function(v){if(seen['i'+v.i])return false;seen['i'+v.i]=1;return true});
  return top_({id:str(x.id,60),n:str(x.n,80),l:str(x.l,30),t:str(x.t,60),p:str(x.p,20),s:x.s==='football'?'football':'hockey',u:/^\/(?!\/)[\w\/-]*(\?p=\d+|#p=[\w.]+)?$/.test(u)?u:'',v:V})}
/* the same viewing changed on two devices: an edit replaces the text it was made from; two different edits are both kept */
function one(a,b){var n=b.m>a.m?b:a,x;if(a.x===b.x)x=a.x;else if(b.h.indexOf(hash(a.x))>=0)x=b.x;else if(a.h.indexOf(hash(b.x))>=0)x=a.x;else if(a.x.indexOf(b.x)>=0)x=a.x;else if(b.x.indexOf(a.x)>=0)x=b.x;else x=(a.x+'\n\n'+b.x).slice(0,8000);
  return{i:a.i,d:n.d||a.d||b.d,o:n.o,g:n.g,x:x,m:Math.max(a.m,b.m),h:a.h.concat(b.h.filter(function(y){return a.h.indexOf(y)<0})).slice(-20)}}
function alike(a,b){return a.d===b.d&&a.x===b.x&&a.o===b.o&&JSON.stringify(a.g)===JSON.stringify(b.g)}
function both(a,b){var V=a.v.slice();b.v.forEach(function(v){var i=V.findIndex(function(y){return y.i===v.i});if(i>=0)V[i]=one(V[i],v);else if(!V.some(function(y){return alike(y,v)}))V.push(v)});return top_(Object.assign({},b.m>a.m?b:a,{id:a.id,v:V.filter(function(v){return V.length===1||said(v)})}))}
/* two lists of players: every viewing of both */
function merge(A,B){var by=new Map(),c=function(L){return(Array.isArray(L)?L:[]).map(clean).filter(Boolean)};c(A).concat(c(B)).forEach(function(x){by.set(x.id,by.has(x.id)?both(by.get(x.id),x):x)});return Array.from(by.values())}
function load(){var a;try{a=JSON.parse(localStorage.getItem(KEY))}catch(e){}return Array.isArray(a)?a.map(clean).filter(Boolean):[]}
/* add or change one viewing in a list of players; i '' adds. The text before an edit is remembered as a short code, so another device can tell an edit from a second note */
function put(L,p,v,i){var was=L.filter(function(x){return x.id===p.id})[0],V=was?was.v.filter(said):[],old=i&&V.filter(function(y){return y.i===i})[0],n=view(Object.assign({},v,{i:old?old.i:(v.i||'v'+v.m.toString(36)+Math.random().toString(36).slice(2,6)),h:old?old.h.concat(old.x!==v.x?[hash(old.x)]:[]):[]}));
  V=V.filter(function(y){return y!==old}).concat([n]);return[clean({id:p.id,n:p.n,l:p.l,t:p.t,p:p.p,s:p.s,u:p.u,v:V})].concat(L.filter(function(x){return x.id!==p.id}))}
function drop(L,id,i){return L.map(function(x){return x.id!==id?x:top_(Object.assign({},x,{v:x.v.filter(function(y){return y.i!==i})}))}).filter(function(x){return x.v.length})}
/* the CSV of the board: one line for every viewing */
function sheet(L){var T=ALL.filter(function(k){return L.some(function(x){return x.v.some(function(v){return v.g[k]})})});return[['Player','League','Team','Position','Date seen','Overall'].concat(T,['Notes'])].concat([].concat.apply([],L.map(function(x){return x.v.map(function(v){return[x.n,x.l,x.t,x.p,v.d,v.o].concat(T.map(function(k){return v.g[k]}),[v.x])})})))}

/* what is being typed, one draft per player: {id:{p,i,o,g,x,d,at}} */
var DK='sc-drafts';
function drafts(){var d;try{d=JSON.parse(localStorage.getItem(DK))}catch(e){}return d&&typeof d==='object'&&!Array.isArray(d)?d:{}}
function draft(id,v){var d=drafts();if(v)d[id]=v;else{if(!Object.prototype.hasOwnProperty.call(d,id))return true;delete d[id]}try{Object.keys(d).length?localStorage.setItem(DK,JSON.stringify(d)):localStorage.removeItem(DK);return true}catch(e){return false}}
function drafted(id){var d=drafts();if(!Object.prototype.hasOwnProperty.call(d,id))return null;var x=view(d[id]);if(!x)return null;x.e=typeof d[id].i==='string'?d[id].i:'';x.at=+d[id].at||0;x.p=clean(Object.assign({},d[id].p,{v:null}));return x}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){return false}}
function find(id){return load().filter(function(x){return x.id===id})[0]}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function today(){var d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)}
function nice(d){return d?new Date(d+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):''}
var CSS='.scnf{display:grid;gap:10px;margin-top:8px}.scng{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}.scnf label{display:grid;gap:4px;font-size:12px;color:var(--mut)}'
+'.scnf input,.scnf select,.scnf textarea{width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid var(--dk);border-radius:var(--r);background:var(--panel);color:var(--hi);font:14px var(--font)}.scnf textarea{min-height:96px;resize:vertical;line-height:1.45}'
+'.scnb{display:flex;flex-wrap:wrap;gap:8px;align-items:center}html .scnb .btn,html .scbt .btn{background:none;color:var(--hi);border:1px solid var(--edge);border-radius:var(--r);padding:8px 14px;font:600 13px var(--font);cursor:pointer}html .scnb .btn:hover,html .scbt .btn:hover{border-color:var(--accent)}html .scnb .btn.pri{background:var(--hi);color:var(--bg0);border-color:var(--hi)}.scnb a{color:var(--accent);font-size:13px}html .scnk{outline-offset:3px;font-size:12px;color:var(--mut);margin:0}'
+'.scbt td{vertical-align:top}.scbt .nt{min-width:220px;max-width:420px;white-space:pre-line;overflow-wrap:anywhere}.scbt th button{all:unset;cursor:pointer;white-space:nowrap;color:var(--th-ink)}.scbt th button:hover{text-decoration:underline}.scbt th button:focus-visible{outline:2px solid var(--accent)}.scbt th[aria-sort] button::after{content:"";display:inline-block;margin-left:4px;border:4px solid transparent;border-top-color:currentColor;border-bottom:0;vertical-align:middle}.scbt th[aria-sort=ascending] button::after{border-top:0;border-bottom:4px solid currentColor}'
+'html .scnh{font-size:14px;margin:14px 0 6px;color:var(--hi)!important;text-transform:none;letter-spacing:0}html ul.scnv{list-style:none;margin:0;padding:0;display:grid;gap:8px}.scnv li{border:1px solid var(--edge);border-radius:var(--r);padding:10px 12px;display:grid;gap:6px;background:var(--panel)}.scnv li.on{border-color:var(--accent)}.scnd1{display:flex;gap:12px;flex-wrap:wrap}.scnd1 b{color:var(--hi)}.scnx{white-space:pre-line;overflow-wrap:anywhere;font-size:14px;line-height:1.45}html .scnv .btn{background:none;color:var(--hi);border:1px solid var(--edge);border-radius:var(--r);padding:6px 12px;font:600 13px var(--font);cursor:pointer}html .scnv .btn:hover{border-color:var(--accent)}.scne{margin-top:8px;padding-top:8px;border-top:1px solid var(--edge)}.scbt summary{cursor:pointer;color:var(--accent);padding:4px 0}'
+'.scnj{display:inline-block;margin:7px 0 0 8px;font:600 12.5px var(--font);color:var(--hi)!important;border:1px solid var(--edge);border-radius:var(--r);padding:6px 10px;text-decoration:none}.scnj:hover{border-color:var(--accent)}@media(max-width:760px){.scnj{min-height:40px;box-sizing:border-box;padding-top:11px}html .scnv .btn,.scbt summary{min-height:40px}.scbt th button{display:inline-flex!important;align-items:center;min-height:40px!important}.scbt summary{padding:10px 0}}@media print{.scnj,.scnv .btn{display:none}}'
+'html .scbt th:not(.num),html .scbt td:not(.num){text-align:left}.scnd>summary{cursor:pointer;font-weight:700;color:var(--hi);padding:4px 0}@media(max-width:760px){.scnf input,.scnf select,.scnf textarea{font-size:16px;min-height:42px}html .scnb .btn,html .scbt .btn,.scnd>summary{min-height:40px}.scnb a{padding:11px 0}.scbt .nt{min-width:180px}.scbt td:first-child a{display:block;padding:12px 0}}@media print{.scnb{display:none}}';
function style(){if(!document.getElementById('scn-css')){var s=el('style');s.id='scn-css';s.textContent=CSS;document.head.appendChild(s)}}
function pick(name,v){var l=el('label','',name),s=el('select');[['No grade','']].concat([20,25,30,35,40,45,50,55,60,65,70,75,80].map(function(n){return [n+(n===50?' (average)':''),n]})).forEach(function(o){var e=el('option','',o[0]);e.value=o[1];s.appendChild(e)});s.value=v||'';l.appendChild(s);l.v=s;return l}

/* the form for one prospect: p = {id,n,l,t,p,s,u}; after() is given by the board page, which closes the form itself */
var LOST={};window.addEventListener('beforeunload',function(e){for(var k in LOST)if(LOST[k]){e.preventDefault();e.returnValue='';return}});
function form(box,p,after,bare,edit,msg){style();var was=find(p.id),V=was?was.v.filter(said):[],dr=drafted(p.id);if(edit===undefined&&dr)edit=dr.e;var cur=V.filter(function(y){return y.i===edit})[0]||null,fresh=dr&&(dr.e||'')===(cur?cur.i:'')?dr:null,
    v=fresh||cur||{g:{},x:'',d:'',o:null},f=el('form','scnf'),g=el('div','scng'),S={},T=traits(p);box.textContent='';
  if(!bare)box.appendChild(el('h2','',after?'Notes on '+p.n:'My notes and grades'));
  function again(m,e){form(box,p,after,bare,e||'',m);var x=box.querySelector('[role=status]');x.focus()}
  if(V.length){box.appendChild(el('h3','scnh',V.length===1?'1 viewing':V.length+' viewings, newest first'));var ul=el('ul','scnv');V.forEach(function(y){var li=el('li',cur===y?'on':''),h=el('div','scnd1');h.appendChild(el('b','',nice(y.d)||'No date'));if(y.o)h.appendChild(el('span','','Overall '+y.o));li.appendChild(h);
    var tr=Object.keys(y.g).map(function(k){return k+' '+y.g[k]}).join(', ');if(tr)li.appendChild(el('div','scnk',tr));if(y.x)li.appendChild(el('div','scnx',y.x));
    var b=el('div','scnb'),e=el('button','btn','Edit'),rm=el('button','btn','Delete'),sure=0,w=' the viewing of '+(nice(y.d)||'no date');e.type=rm.type='button';e.setAttribute('aria-label','Edit'+w);rm.setAttribute('aria-label','Delete'+w);
    e.onclick=function(){var d=drafted(p.id);if(d&&d.e!==y.i&&!confirm('You have an unsaved draft on '+p.n+'. Drop it and edit this viewing?'))return;if(d&&d.e!==y.i)draft(p.id,null);form(box,p,after,bare,y.i);box.querySelector('.scnf textarea').focus()};
    rm.onclick=function(){if(!sure){sure=1;rm.textContent=V.length===1&&lone(p)?'Delete this and the written report for good?':'Delete for good?';rm.removeAttribute('aria-label');setTimeout(function(){sure=0;rm.textContent='Delete';rm.setAttribute('aria-label','Delete'+w)},5000);return}
      if(!save(drop(load(),p.id,y.i))){st.textContent=OFF;return}if(V.length===1&&lone(p))words(p.id);var d=drafted(p.id);if(d&&d.e===y.i)draft(p.id,null);changed();again('Deleted.')};b.appendChild(e);b.appendChild(rm);li.appendChild(b);ul.appendChild(li)});box.appendChild(ul)}
  box.appendChild(el('h3','scnh',cur?'Edit the viewing of '+(nice(cur.d)||'no date'):V.length?'Add a viewing':'First viewing'));
  var o=pick('Overall',v.o);g.appendChild(o);T.forEach(function(k){var x=pick(k,v.g[k]);S[k]=x.v;g.appendChild(x)});
  var d=el('label','','Date seen'),di=el('input');di.type='date';di.value=v.d||today();d.appendChild(di);g.appendChild(d);
  var n=el('label','','Notes'),ta=el('textarea');ta.maxLength=8000;ta.value=v.x;n.appendChild(ta);
  var b=el('div','scnb'),ok=el('button','btn pri',cur?'Save changes':'Save this viewing'),st=el('span','scnk',msg||'');ok.type='submit';st.setAttribute('role','status');st.tabIndex=-1;b.appendChild(ok);
  function now(){var gr={};T.forEach(function(k){if(S[k].value)gr[k]=+S[k].value});return{o:o.v.value,g:gr,x:ta.value.trim(),d:di.value||today()}}
  if(cur||fresh){var no=el('button','btn',fresh?'Drop this draft':'Cancel');no.type='button';no.className='btn scno';no.onclick=function(){draft(p.id,null);LOST[p.id]=0;changed();again(fresh||kept?'Draft dropped.':'')};b.appendChild(no)}
  if(fresh)st.textContent=(msg?msg+' ':'')+'Your unsaved draft'+(dr.at?' from '+new Date(dr.at).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'')+' is back.';
  if(!after){var a=el('a','','Open my board');a.href=BASE+'/scout/board'+(BASE?'/':'');b.appendChild(a)}else{var c=el('button','btn','Close');c.type='button';c.onclick=function(){after()};b.appendChild(c)}
  if(V.length>1||after&&V.length){var all=el('button','btn','Remove player from board'),su=0;all.type='button';all.onclick=function(){if(!su){su=1;all.textContent='Delete '+(V.length===1?'his viewing':'all '+V.length+' viewings')+(lone(p)?' and the written report':'')+' for good?';setTimeout(function(){su=0;all.textContent='Remove player from board'},5000);return}
    if(!save(load().filter(function(x){return x.id!==p.id}))){st.textContent=OFF;return}if(lone(p))words(p.id);draft(p.id,null);LOST[p.id]=0;changed();after?after():again('Removed.')};b.appendChild(all)}
  b.appendChild(st);f.appendChild(g);f.appendChild(n);f.appendChild(b);
  f.appendChild(el('p','scnk','Each viewing keeps its own date, grades and notes. Grades run from 20 to 80; 50 is average for his league. Saved only in this browser, and what you type is kept as a draft until you save it. Clearing your browser data erases both. To keep a copy, use Export a file on My tools, or Save board file on My board.'));
  /* every keystroke goes into the draft; if the browser cannot keep it, leaving the page asks first */
  var kept=false;f.oninput=function(){var x=now(),say=said(view(x)),c0=cur&&alike(view(Object.assign({},cur,{i:'x'})),view(Object.assign({i:'x'},x)));if(!say&&!cur||c0){draft(p.id,null);LOST[p.id]=0;kept=false}
    else{kept=draft(p.id,{p:{id:p.id,n:p.n,l:p.l,t:p.t,p:p.p,s:p.s,u:p.u},i:cur?cur.i:'',o:x.o,g:x.g,x:ta.value,d:x.d,at:Date.now()});LOST[p.id]=!kept}st.textContent=kept?'Draft kept, not saved yet.':LOST[p.id]?OFF:'';changed()};
  f.onsubmit=function(e){e.preventDefault();var x=now();if(!said(view(x))){st.textContent='Write a note or pick a grade first.';return}x.m=Date.now();
    if(!save(put(load(),p,x,cur?cur.i:''))){st.textContent=OFF;return}
    draft(p.id,null);LOST[p.id]=0;changed();after?after():again('Saved.')};
  box.appendChild(f)}
function lone(p){return!/^my:/.test(p.id)&&!!report(p.id)}
var OFF='Not saved: this browser is blocking or out of storage. Copy your text before you leave.';
function changed(){try{window.dispatchEvent(new CustomEvent('scnotes'))}catch(e){}}
/* the written report on a person (own-team version, 'r:'+id in "sc-words") follows the person to another entry, or goes when the person is removed */
function report(id){try{var W=JSON.parse(localStorage.getItem('sc-words'));return W&&W['r:'+id]||null}catch(e){return null}}
function words(a,b){var x=report(a),y=b&&report(b),W;if(!x||a===b)return;try{W=JSON.parse(localStorage.getItem('sc-words'));delete W['r:'+a];if(b){var n=Object.assign({},x,y||{});if(y){['sum','good','work','role'].forEach(function(k){var p=x[k]||'',q=y[k]||'';n[k]=!p||q.indexOf(p)>=0?q:!q||p.indexOf(q)>=0?p:q+'\n\n'+p});n.rec=y.rec||x.rec||0;n.no=(x.no||[]).concat(y.no||[])}n.m=Date.now();W['r:'+b]=n}localStorage.setItem('sc-words',JSON.stringify(W));if(window.scSeason)scSeason.mark('r:'+a)}catch(e){}}
/* notes kept under another entry (a player added by hand) move to this one */
function move(from,p){var L=load(),a=L.filter(function(x){return x.id===from})[0];if(!a)return false;var had=L.filter(function(x){return x.id===p.id})[0],n=Object.assign({},a,{id:p.id,n:p.n,l:p.l||a.l,t:p.t,p:p.p||a.p,s:p.s,u:p.u});var dd=drafts();if(dd[from]&&!dd[p.id])draft(p.id,dd[from]);draft(from,null);L=L.filter(function(x){return x.id!==from&&x.id!==p.id});var ok=save([clean(had?both(had,n):n)].concat(L));if(ok)words(from,p.id);changed();return ok}
window.scNotes={form:form,load:load,merge:merge,move:move,put:put,drop:drop,sheet:sheet,clean:clean,drafted:drafted,said:said,words:words};

/* the board page */
function board(box){style();var sort='o',dir=-1,msg='',off=(box.dataset.off||'').split(',');     /* leagues hidden in leagues.py: their pages do not exist, so no link */
  var COL=[['Player','n','s'],['League','l','s'],['Team','t','s'],['Pos','p','s'],['Overall','o','n'],['Trait avg','avg','n'],['Notes',null],['Last seen','d','s']];
  function edit0(p){var x=find(p.id);edit(x||p)}
  function avg(x){var k=Object.keys(x.g);return k.length?k.reduce(function(a,b){return a+x.g[b]},0)/k.length:null}
  var bar=el('div','scnb'),note=el('p','scnk'),wrap=el('div','tw'),ed=el('section','card'),dl=el('ul','scnv'),file=el('input');ed.hidden=true;note.setAttribute('role','status');note.style.margin='10px 0';file.type='file';file.accept='.json,application/json';file.hidden=true;
  function B(t,f){var b=el('button','btn',t);b.type='button';b.onclick=f;bar.appendChild(b);return b}
  function shut(){ed.hidden=true;ed.textContent='';draw();bar.firstChild.focus()}
  function edit(p){ed.hidden=false;form(ed,p,shut);ed.scrollIntoView({block:'start'});ed.querySelector('select').focus()}
  function sorted(){return load().map(function(x){x.avg=avg(x);return x}).sort(function(a,b){var x=a[sort],y=b[sort],e=function(z){return z==null||z===''};if(e(x)||e(y))return e(x)-e(y)||a.n.localeCompare(b.n);return (typeof x==='number'?x-y:x.localeCompare(y))*dir||a.n.localeCompare(b.n)})}
  B('Add a prospect by hand',function(){ed.hidden=false;ed.textContent='';ed.appendChild(el('h2','','Add a prospect'));var f=el('form','scnf'),g=el('div','scng'),I={};
    [['Name','n'],['League or school','l'],['Team','t'],['Position','p']].forEach(function(c){var l=el('label','',c[0]),i=el('input');i.maxLength=60;i.required=c[1]==='n';I[c[1]]=i;l.appendChild(i);g.appendChild(l)});
    var l=el('label','','Sport'),s=el('select');[['Hockey','hockey'],['Football','football']].forEach(function(o){var e=el('option','',o[0]);e.value=o[1];s.appendChild(e)});l.appendChild(s);g.appendChild(l);f.appendChild(g);
    var b=el('div','scnb'),ok=el('button','btn pri','Next: notes and grades'),no=el('button','btn','Cancel');ok.type='submit';no.type='button';no.onclick=shut;b.appendChild(ok);b.appendChild(no);f.appendChild(b);ed.appendChild(f);
    f.onsubmit=function(e){e.preventDefault();if(!I.n.value.trim())return;var p=I.p.value.trim().toUpperCase();edit({id:'own:'+Date.now(),n:I.n.value.trim(),l:I.l.value.trim(),t:I.t.value.trim(),p:/^GOAL/.test(p)?'G':p,s:s.value,u:''})};ed.scrollIntoView({block:'start'});I.n.focus()});
  var csv=B('Download CSV',function(){scCSV(sheet(sorted()),'my scout board')});
  var out=B('Save board file',function(){var a=el('a'),u=URL.createObjectURL(new Blob([JSON.stringify({app:'stat-checker-board',v:2,notes:load()},null,1)],{type:'application/json'}));a.href=u;a.download='scout-board-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)});
  B('Load board file',function(){file.click()});
  file.onchange=function(){var f=file.files[0];file.value='';if(!f)return;if(f.size>5e6){msg='That file is too large to be a board file.';draw();return}
    f.text().then(function(t){var d=JSON.parse(t),a=Array.isArray(d)?d:d.notes;if(!Array.isArray(a))throw 0;a=a.map(clean).filter(Boolean);if(!a.length)throw 0;
      var L=load(),n0=seen(L),M=merge(L,a),add=M.length-L.length,more=seen(M)-n0;
      msg=save(M)?add+(add===1?' player':' players')+' and '+more+(more===1?' viewing':' viewings')+' added from the file. Nothing you had was removed.':'Not saved: this browser is blocking or out of storage.';draw()}).catch(function(){msg='That is not a board file saved from this page.';draw()})};
  function seen(L){return L.reduce(function(a,x){return a+x.v.filter(said).length},0)}
  function draw(){var L=sorted(),D=drafts(),ks=Object.keys(D);dl.textContent='';ks.forEach(function(k){var d=drafted(k);if(!d||!d.p)return;var li=el('li'),c=el('button','btn','Continue'),z=el('button','btn','Drop'),sure=0;li.appendChild(el('span','','Unsaved draft on '+d.p.n+(d.x?': '+d.x.slice(0,60)+(d.x.length>60?'...':''):'')));c.type=z.type='button';c.setAttribute('aria-label','Continue the draft on '+d.p.n);c.onclick=function(){edit0(d.p)};z.setAttribute('aria-label','Drop the draft on '+d.p.n);
      z.onclick=function(){if(!sure){sure=1;z.textContent='Drop for good?';return}draft(k,null);draw()};var bb=el('div','scnb');bb.appendChild(c);bb.appendChild(z);li.appendChild(bb);dl.appendChild(li)});dl.hidden=!dl.children.length;[csv,out].forEach(function(b){b.hidden=!L.length});wrap.textContent='';
    note.textContent=msg||(L.length?L.length+(L.length===1?' player, ':' players, ')+seen(L)+(seen(L)===1?' viewing':' viewings')+' on your board.':'Your board is empty. Open any player, write a note and save it, or add one by hand.');msg='';if(!L.length)return;
    var t=el('table','pairs l2 scbt'),h=t.createTHead().insertRow(),b=t.createTBody();t.setAttribute('data-nocsv','');
    COL.forEach(function(c){var th=el('th',c[2]==='n'?'num':'');th.scope='col';if(c[1]){var k=el('button','',c[0]);k.type='button';if(sort===c[1])th.setAttribute('aria-sort',dir<0?'descending':'ascending');k.onclick=function(){if(sort===c[1])dir=-dir;else{sort=c[1];dir=c[2]==='n'||c[1]==='d'?-1:1}draw();[].forEach.call(wrap.querySelectorAll('th button'),function(z){if(z.textContent===c[0])z.focus()})};th.appendChild(k)}else th.textContent=c[0];h.appendChild(th)});var z=el('th','','Edit');z.scope='col';h.appendChild(z);
    L.forEach(function(x){var r=b.insertRow();COL.forEach(function(c){var d=r.insertCell();if(c[2]==='n')d.className='num';
      if(c[1]==='n'){var q=el('b');if(x.u&&off.indexOf(x.id.split(':')[0])<0){var a=el('a','',x.n),u=x.u.match(/^([^?#]*)(.*)$/);a.href=BASE+u[1]+(BASE?'/':'')+u[2];q.appendChild(a)}else q.textContent=x.n;d.appendChild(q)}
      else if(c[1]===null){d.className='nt';var show=function(to,v,dated){var tr=Object.keys(v.g).map(function(k){return k+' '+v.g[k]}).join(', ');if(dated)to.appendChild(el('b','',(nice(v.d)||'No date')+(v.o?', overall '+v.o:'')));if(tr)to.appendChild(el('div','scnk',tr));if(v.x)to.appendChild(el('div','',v.x))},V=x.v.filter(said);
        if(V[0])show(d,V[0]);if(V.length>1){var de=el('details');de.appendChild(el('summary','',(V.length-1)+(V.length===2?' earlier viewing':' earlier viewings')));V.slice(1).forEach(function(v){var q=el('div','scne');show(q,v,true);de.appendChild(q)});d.appendChild(de)}}
      else if(c[1]==='avg')d.textContent=x.avg==null?'\u2013':x.avg.toFixed(0);else if(c[1]==='d')d.textContent=nice(x.d);else d.textContent=x[c[1]]||'\u2013'});
      var d=r.insertCell(),e=el('button','btn','Edit');e.type='button';e.setAttribute('aria-label','Edit notes on '+x.n);e.onclick=function(){edit(x)};d.appendChild(e)});wrap.appendChild(t)}
  box.appendChild(bar);box.appendChild(file);box.appendChild(note);box.appendChild(dl);box.appendChild(ed);box.appendChild(wrap);draw();window.addEventListener('storage',function(e){if((e.key===KEY||e.key===DK)&&ed.hidden)draw()})}

/* an NHL, NFL or AHL report: name, team and position come from its own header; closed until it is wanted */
function report(s){var h=document.querySelector('header.top h1'),path=location.pathname;if(BASE&&path.indexOf(BASE+'/')===0)path=path.slice(BASE.length);
  var m=path.match(/^\/(?:(nfl|ahl)\/)?player\/([\w-]+)\/?(?:index\.html)?$/);if(!h||!m){s.remove();return}
  var lg=m[1]||'nhl',id=lg+':'+m[2],me=document.querySelector('header.top .meta'),b0=me&&me.querySelector('b'),W={Center:'C','Left wing':'LW','Right wing':'RW',Defense:'D',Goalie:'G',Forward:'F',L:'LW',R:'RW'},
    pos=(me?me.textContent:'').split('\u00b7').map(function(x){x=x.trim();var k=lg==='nfl'&&x.match(/\(([A-Z]{1,4})\)$/);return k?k[1]:lg!=='nfl'?W[x]||(/^(C|LW|RW|D|G|F)$/.test(x)?x:''):''}).filter(Boolean)[0]||'';
  var n=[].filter.call(h.childNodes,function(x){return x.nodeType===3}).map(function(x){return x.textContent}).join(' ').trim(),
    p={id:id,n:n,l:lg.toUpperCase(),t:b0?b0.textContent.trim():'',p:pos,s:lg==='nfl'?'football':'hockey',u:(lg==='nhl'?'':'/'+lg)+'/player/'+m[2]};
  var d=el('details','scnd'),b=el('div');d.appendChild(el('summary','','My notes and grades'));d.appendChild(b);style();form(b,p,null,true);d.open=!!find(id)||!!drafted(id);s.appendChild(d);
  /* the notes sit at the very bottom of a long page: a button by the name and an entry in the page's own links lead there */
  s.id='my-notes';var go=el('a','scnj'),nav=document.querySelector('nav.jump'),j=el('a','','My notes');go.href=j.href='#my-notes';
  function lab(){var x=find(id),k=x?x.v.filter(said).length:0;go.textContent='My notes'+(k?' ('+k+')':'')+(drafted(id)?', draft':'')}lab();window.addEventListener('scnotes',lab);
  [go,j].forEach(function(a){a.onclick=function(e){if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();d.open=true;s.scrollIntoView({block:'start'});d.querySelector('summary').focus({preventScroll:true});try{history.replaceState(null,'','#my-notes')}catch(x){}}});
  h.parentNode.appendChild(go);if(nav)nav.appendChild(j);if(location.hash==='#my-notes'){d.open=true;setTimeout(function(){s.scrollIntoView({block:'start'})},60)}}
function go(){[].forEach.call(document.querySelectorAll('[data-scn]'),report);var b=document.getElementById('scboard');if(b)board(b)}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go();
})();
