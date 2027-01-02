/* Follow players and teams, recently viewed, last league. Kept in this browser only (localStorage "sc-me"); nothing is drawn until there is something to show.
   leaguestyle.inject() puts the script tag where its content goes: under the search box on a home page, right after the header on a report. */
(function(){
var me=document.currentScript,BASE=new URL(me.src).pathname.replace(/\/assets\/me\.js$/,''),KEY='sc-me',root=document.documentElement;
var path=location.pathname;if(BASE&&path.indexOf(BASE+'/')===0)path=path.slice(BASE.length);path=path.replace(/index\.html$/,'').replace(/(.)\/$/,'$1');
function ok(x){return x&&typeof x.k==='string'&&typeof x.n==='string'&&/^\/(?!\/)[\w\/-]*$/.test(x.u)}
function load(){var d;try{d=JSON.parse(localStorage.getItem(KEY))}catch(e){}d=d&&typeof d==='object'?d:{};
  return {f:Array.isArray(d.f)?d.f.filter(ok):[],r:Array.isArray(d.r)?d.r.filter(ok):[],l:d.l&&/^\/(?!\/)[\w\/-]*$/.test(d.l.u)?d.l:null}}
function save(d){try{localStorage.setItem(KEY,JSON.stringify(d));return true}catch(e){return false}}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var CSS='.mybar{margin:10px 0;padding:10px 12px;border:1px solid var(--edge);border-radius:var(--r);background:var(--panel);display:grid;gap:8px}.mybar .mer{display:flex;gap:8px 12px;align-items:center;min-width:0}'
+'html .mybar h2{all:unset;flex:0 0 112px;font:700 12px/1.3 var(--font);color:var(--mut)}.mybar .mec{display:flex;flex-wrap:wrap;gap:6px;min-width:0;flex:1}.mybar .mei{display:inline-flex;align-items:center;border:1px solid var(--edge);border-radius:var(--r);max-width:100%;background:var(--w1)}'
+'html .mybar .mei a{display:inline-flex;gap:7px;align-items:center;padding:6px 10px;min-height:20px;color:var(--hi);text-decoration:none;font-weight:600;font-size:13px;white-space:nowrap}.mybar .mei:hover{border-color:var(--accent)}.mybar img{object-fit:contain;flex:none}'
+'.mybar button,.mefo,.scnj{vertical-align:top}.mefo{font:600 12.5px var(--font);background:none;color:var(--ink);border:1px solid var(--edge);border-radius:var(--r);padding:6px 10px;cursor:pointer}.mybar button:hover,.mefo:hover{border-color:var(--accent);color:var(--hi)}.mybar .mex{border:0;border-left:1px solid var(--edge);border-radius:0;min-width:30px;font-size:15px;line-height:1}'
+'.mybar .med{flex:none;margin-left:auto;align-self:flex-start}.mybar .mee{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:12px;color:var(--mut);border-top:1px solid var(--edge);padding-top:8px}'
+'.mybar .men{list-style:none;margin:0;padding:0;display:grid;gap:5px;flex:1;min-width:0;font-size:13px;line-height:1.4}.mybar .men a{color:var(--hi);font-weight:600}.mybar .men small{color:var(--mut);font-size:12px;margin-left:6px}'
+'.mefo{margin:7px 0 0;color:var(--hi)}.mefo[aria-pressed=true]{background:var(--hi);color:var(--bg0);border-color:var(--hi)}html[data-mode=light] header.top .mefo[aria-pressed=true]{color:#111}'
+'@media(max-width:760px){.mybar .mer{flex-wrap:wrap}html .mybar h2{flex:1 0 60%}.mybar .men{flex:1 0 100%;order:3}.mybar .mec{flex:1 0 100%;order:3;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-right:-12px;padding-right:12px}.mybar .mei{flex:none}html .mybar .mei a{min-height:28px}.mybar button,.mefo{min-height:40px}.mybar .mex{min-width:40px}}@media print{.mybar,.mefo{display:none}}';
function style(){if(!document.getElementById('me-css')){var s=el('style');s.id='me-css';s.textContent=CSS;document.head.appendChild(s)}}

/* update times are written in UTC; show them in the visitor's own time zone */
function local(){document.querySelectorAll('time.upd').forEach(function(t){var d=new Date(t.dateTime);if(!isNaN(d))t.textContent=d.toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'})})}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',local):local();

/* a player or team page: remember it, and offer Follow */
var m=path.match(/^\/(?:(nfl|ahl|mls)\/)?(?:db\/)?(player|team)\/([\w-]+)$/),h=document.querySelector('header.top h1');
if(m&&h){(function(){
  var lg=m[1]||'nhl',img=document.querySelector('header.top img[src*="/logo/"]'),src=img?img.getAttribute('src'):'';
  var it={k:lg+':'+m[2]+':'+m[3],n:[].filter.call(h.childNodes,function(n){return n.nodeType===3}).map(function(n){return n.textContent}).join(' ').trim()||h.textContent.trim(),u:path,i:src.slice(src.indexOf('/logo/'))};
  var d=load();d.r=[it].concat(d.r.filter(function(x){return x.k!==it.k})).slice(0,24);d.f=d.f.map(function(x){return x.k===it.k?it:x});
  if(!save(d))return;                                   /* storage is off: no button that would not work */
  style();var b=el('button','mefo');b.type='button';
  function on(){return load().f.some(function(x){return x.k===it.k})}
  function lab(){var o=on();b.textContent=o?'Following':'Follow';b.setAttribute('aria-pressed',o);b.setAttribute('aria-label',(o?'Following ':'Follow ')+it.n);b.title=o?'On your home page. Press to stop following.':'Keep on your home page'}
  b.onclick=function(){var d=load(),o=on();d.f=d.f.filter(function(x){return x.k!==it.k});if(!o)d.f.unshift(it);save(d);lab()};
  lab();h.parentNode.appendChild(b);
  if(lg==='nhl'&&!/ Goalie /.test((document.querySelector('header.top .meta')||{}).textContent||'')&&/^\/player\//.test(path)){var c=el('a','mefo','Compare');c.href=BASE+'/compare'+(BASE?'/':'')+'?p='+m[3];c.style.cssText='display:inline-flex;align-items:center;box-sizing:border-box;text-decoration:none;margin-left:8px';c.setAttribute('aria-label','Compare '+it.n+' with other players');h.parentNode.appendChild(c)}
window.addEventListener('pageshow',lab)})()}

/* home pages: one compact strip */
var home={'/':'nhl','/nfl':'nfl','/ahl':'ahl','/mls':'mls'}[path],fresh=document.referrer.indexOf(location.origin)!==0,edit=false,last=load().l,box;
var area=path.match(/^\/(?:nfl\/)?scout|^\/ahl/)?{u:path.replace(/^(\/ahl).*/,'$1'),n:'Scout'}:/^\/nfl/.test(path)?{u:'/nfl',n:'NFL'}:/^\/mls/.test(path)?{u:'/mls',n:'MLS'}:{u:'/',n:'NHL'};
var jump=home&&home!=='ahl'&&fresh&&last&&last.u!==path?last:null;
if(!jump&&(!last||last.u!==area.u)){var d0=load();d0.l=area;save(d0)}
function chip(x,del){var s=el('span','mei'),a=el('a','',x.n);a.href=BASE+x.u+(BASE&&x.u!=='/'?'/':'');
  if(/^\/logo\/\w+\/\w+(\.svg)?$/.test(x.i||'')){var g=el('img');g.src=BASE+x.i;g.width=g.height=20;g.alt='';a.prepend(g)}s.appendChild(a);
  if(edit&&del){var b=el('button','mex','\u00d7');b.type='button';b.setAttribute('aria-label','Remove '+x.n);b.onclick=del;s.appendChild(b)}return s}
function row(t,list,key){var r=el('div','mer'),c=el('div','mec');r.appendChild(el('h2','',t));
  list.forEach(function(x){c.appendChild(chip(x,key&&function(){var d=load();d[key]=d[key].filter(function(y){return y.k!==x.k});save(d);draw();refocus()}))});r.appendChild(c);return r}
function refocus(){var b=box.querySelector('.med');if(b)b.focus()}
/* what changed for followed players since the last visit: the saved team and status against the current file. A change stays listed until it is dismissed */
var NEWS=[];
function get(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function news(F){var L=NEWS.filter(function(x){return F.some(function(y){return y.k===x.k})});if(!L.length)return null;var r=el('div','mer'),u=el('ul','men');r.appendChild(el('h2','','Since your last visit'));
  L.slice(0,edit?40:8).forEach(function(x){var li=el('li'),f=F.filter(function(y){return y.k===x.k})[0],a=el('a','',f.n);a.href=BASE+f.u+(BASE?'/':'');li.appendChild(a);li.appendChild(document.createTextNode(' '+x.x));li.appendChild(el('small','',new Date(x.d).toLocaleDateString('en-US',{month:'short',day:'numeric'})));u.appendChild(li)});
  r.appendChild(u);var b=el('button','med','Clear');b.type='button';b.setAttribute('aria-label','Clear the list of changes');b.onclick=function(){NEWS=NEWS.filter(function(x){return L.indexOf(x)<0});put('sc-news',NEWS);draw();refocus()};r.appendChild(b);return r}
function since(){var P=load().f.filter(function(x){return /^(nhl|nfl|ahl):player:/.test(x.k)&&(home==='ahl')===(x.k.slice(0,3)==='ahl')}),seen=get('sc-seen',{});NEWS=get('sc-news',[]);if(!Array.isArray(NEWS))NEWS=[];
  NEWS=NEWS.filter(function(x){return x&&typeof x.k==='string'&&typeof x.x==='string'});var lgs={};P.forEach(function(x){(lgs[x.k.slice(0,3)]=lgs[x.k.slice(0,3)]||[]).push(x)});draw();
  Object.keys(lgs).forEach(function(lg){fetch(BASE+'/data/status-'+lg+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){var now=new Date().toISOString(),add=function(x,t){if(!NEWS.some(function(y){return y.k===x.k&&y.x===t}))NEWS.unshift({k:x.k,x:t,d:now})};
    lgs[lg].forEach(function(x){var c=j.p[x.k.split(':')[2]],o=seen[x.k];if(!c)return;if(Array.isArray(o)){
      if(o[0]&&c[0]&&o[0]!==c[0])add(x,'is now with '+c[0]+' (was '+o[0]+')');
      if(c[1]&&c[1]!==o[1])add(x,'is now listed as '+c[1]+(c[2]?', '+c[2]:''));else if(!c[1]&&o[1])add(x,'is no longer listed as '+o[1]);
      if(lg==='ahl'&&c[2]&&c[2]!==o[2])add(x,'was called up: '+c[2])}
      seen[x.k]=c.slice(0,3)});put('sc-seen',seen);NEWS=NEWS.slice(0,60);put('sc-news',NEWS);draw()}).catch(function(){})})}
function draw(){
  var d=load(),lgOf=function(x){return x.k.split(':')[0]},mine=function(x){return home==='ahl'?lgOf(x)==='ahl':lgOf(x)!=='ahl'};      /* AHL names stay under Scout */
  var F=d.f.filter(mine);F=F.filter(function(x){return lgOf(x)===home}).concat(F.filter(function(x){return lgOf(x)!==home}));
  var R=d.r.filter(function(x){return lgOf(x)===home&&!d.f.some(function(y){return y.k===x.k})}).slice(0,edit?24:6);
  box.textContent='';box.hidden=!(F.length||R.length||jump);if(box.hidden){edit=false;return}style();
  if(jump)box.appendChild(row('Last visit',[{n:'Continue to '+jump.n,u:jump.u}]));
  var W=news(F);if(W)box.appendChild(W);if(F.length)box.appendChild(row('Following',F,'f'));if(R.length)box.appendChild(row('Recently viewed',R,'r'));
  if(F.length||R.length){var b=el('button','med',edit?'Done':'Edit');b.type='button';b.setAttribute('aria-expanded',edit);b.onclick=function(){edit=!edit;draw();refocus()};box.querySelectorAll('.mer')[(jump?1:0)+(W?1:0)].appendChild(b)}
  if(edit){var e=el('div','mee');[['Clear recently viewed',function(){var d=load();d.r=[];save(d);draw();refocus()}],
    ['Clear everything',function(){if(!confirm('Erase everything this site saved in this browser: followed players, notes, pinned stats, video tags, your teams and your branding? You can export a copy first under My tools.'))return;try{Object.keys(localStorage).filter(function(k){return /^(sc-|ti:)/.test(k)&&k!=='sc-mode'}).forEach(function(k){localStorage.removeItem(k)})}catch(e){}jump=null;NEWS=[];draw()}]].forEach(function(p){var b=el('button','',p[0]);b.type='button';b.onclick=p[1];e.appendChild(b)});
    e.appendChild(el('span','','Saved in this browser only. "Everything" also clears notes, pinned stats, video tags, your teams and branding.'));box.appendChild(e)}}
if(home){box=el('section','mybar');box.setAttribute('aria-label','Your players and teams');me.after(box);draw();since();window.addEventListener('storage',draw);window.addEventListener('pageshow',function(e){if(e.persisted){jump=null;draw()}})}
})();
