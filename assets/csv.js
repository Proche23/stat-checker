/* Download any stats table as a CSV file that opens in Excel, Sheets or Numbers. Made in the browser; nothing is sent anywhere.
   A table can say more about itself: data-csv="name for the file", data-credit="source to print in every row"; <main data-csvmeta='{"player":..,"player_id":..,"season":..,"through_week":..,"data_date":..,"credit":..}'> goes into every file of the page;
   <th data-csv2="name"> names the second value of a two-value cell. */
(function(){
if(window.scCSV)return;
function cell(v){if(v==null)return '';v=String(v).replace(/[\u00a0\s]+/g,' ').trim();if(v==='–'||v==='—'||v==='-')return '';
  if(/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(v))v=v.replace(/,/g,'');v=v.replace(/^\+(?=[\d.])/,'');
  v=v.replace(/^(\d+)-(\d+)(-\d+)?$/,function(m){return m.replace(/-/g,'–')});     /* 5-3 would turn into a date in Excel */
  if(/^[=@\t\r]|^[+-](?![\d.])/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}
window.scCSV=function(rows,name){var t='\ufeff'+rows.map(function(r){return r.map(cell).join(',')}).join('\r\n')+'\r\n',a=document.createElement('a'),u=URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'}));
  a.href=u;a.download=(name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase()||'stats')+'.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)};
function txt(c){var i=c.querySelector('img[alt]:not([alt=""])'),k=c.cloneNode(true);k.querySelectorAll('svg,style,script,[aria-hidden=true],button.x').forEach(function(x){x.remove()});k.querySelectorAll('small,br').forEach(function(x){x.insertAdjacentText('beforebegin',' ')});return k.textContent.replace(/[\u00a0\s]+/g,' ').trim()||(i?i.alt:'')}
var PID=/\/player\/(00-\d{7}|\d{7}|[A-Za-z0-9]{10})(?=$|[.\/?#])/;     /* football, hockey, soccer */
/* rows as {c: cells, id: player ids linked in the row, sec: the full-width heading row above it} */
function rows(t){var o=[],sec='';[].forEach.call(t.rows,function(r){var l=[],ids=[];[].forEach.call(r.cells,function(c){l.push(txt(c)||(c.tagName==='TH'?c.getAttribute('aria-label')||'':''));for(var i=1;i<c.colSpan;i++)l.push('')});
  if(!l.some(Boolean))return;if(o.length&&r.cells.length===1&&l.length>2){sec=l[0];return}
  [].forEach.call(r.querySelectorAll('a[href]'),function(a){var m=PID.exec(a.getAttribute('href'));if(m&&ids.indexOf(m[1])<0)ids.push(m[1])});o.push({c:l,id:ids,sec:sec})});return o}
var N='[+-]?(?:\\d[\\d,]*\\.?\\d*|\\.\\d+)',D='(?:'+N+'|[–—])',P=[[new RegExp('^('+N+')(%?) ?\\(#?('+N+')(%?)\\)$'),1],[new RegExp('^('+D+')(%?) ?/ ?('+D+')(%?)$'),0],[/^(\d+)()[-–](\d+)()$/,2],[/^#?(\d+)() of (\d+)()$/,3],[new RegExp('^('+N+')() to ('+N+')()$'),4]],ONE=new RegExp('^'+N+'%?$'),PCT=new RegExp('^'+N+'%$'),END=/^(\d+)[-–](\d+)(?: (OT|SO|\d?OT))?$/,RES=/^([WLT]) (\d+)[-–](\d+)( .*)?$/;
/* what to call the second value */
function second(h,k,q){var m=/^(.+?) \((league|nfl|[A-Z]{1,4}s)\)$/i.exec(h);if(m)return[m[1],'League '+m[1].charAt(0).toLowerCase()+m[1].slice(1)];if(k===3)return[h,h+', out of'];if(k===4)return[h+', low',h+', high'];
  return[h,q[1]&&!q[0]?(/%/.test(h)?h+' (share)':h+' %'):/rating|overall/i.test(h)?h+' rank':h+' (2)']}
/* one value per cell: 5 (7%), 9.8 / 5.1, 12-5 and W 24-17 become columns of their own, and % moves into the heading */
function split(g,names2){var w=g[0].length,out=g.map(function(){return[]});
  for(var j=0;j<w;j++){(function(j){var h=g[0][j]||'',v=g.slice(1).map(function(r){return r[j]==null?'':r[j]}),full=v.filter(function(x){return x&&!/^[–—-]$/.test(x)}),two=null;
    var add=function(hs,f){out[0]=out[0].concat(hs);v.forEach(function(x,i){out[i+1]=out[i+1].concat(f(x))})},pc=function(s){return /%/.test(s)?s:s+' %'};
    if(full.some(function(x){return RES.test(x)})&&full.every(function(x){return RES.test(x)||!/\d[-–]\d/.test(x)}))return add([h,'Points for','Points against'],function(x){var m=RES.exec(x);return m?[m[1]+(m[4]||''),m[2],m[3]]:[x,'','']});
    if(full.length&&full.every(function(x){return END.test(x)})&&full.some(function(x){return END.exec(x)[3]}))return add([h+', for',h+', against','Ended'],function(x){var m=END.exec(x);return m?[m[1],m[2],m[3]||'']:['','','']});
    P.forEach(function(p){if(!two&&(p[1]!==2&&p[1]!==4||j>0||/\w-\w/.test(h))&&full.some(function(x){return p[0].test(x)})&&full.every(function(x){return p[0].test(x)||ONE.test(x)||p[1]===3&&!/\d/.test(x)}))two=p});
    if(two){var a=h,b='',m=/^(.+?)(?: ?\/ ?|-)(.+)$/.exec(h),q=[false,false];if(names2&&names2[j])b=names2[j];else if(two[1]<3&&two[1]!==1&&m){a=m[1];b=(/^(.+, )/.exec(a)||['',''])[1]+m[2]}else if(two[1]!==1&&/^(FG|XP|FT|Field goals)$/.test(h)){a=h+' made';b=h+' tried'}else if(/^(record|w-?l)$/i.test(h)&&two[1]===2){a='Wins';b='Losses'}
      full.forEach(function(x){var k=two[0].exec(x);if(k){if(k[2])q[0]=true;if(k[4])q[1]=true}});if(!q[1]&&!q[0]&&full.some(function(x){return PCT.test(x)}))q[0]=true;
      if(!b){m=second(h,two[1],q);a=m[0];b=m[1]}return add([q[0]?pc(a):a,q[1]?pc(b):b],function(x){var k=two[0].exec(x);return k?[k[1],k[3]]:q[1]&&!q[0]&&PCT.test(x)?['',x.replace(/%$/,'')]:[x.replace(/%$/,''),'']})}     /* a lone 4.5% under "5 (7%)" is the share */
    if(full.length&&full.some(function(x){return PCT.test(x)})&&full.every(function(x){return ONE.test(x)}))return add([pc(h)],function(x){return[x.replace(/%$/,'')]});
    if(!h&&(!full.length||full.length>2&&full.every(function(x){return x===full[0]&&!/\d/.test(x)})))return;     /* an unnamed column of buttons or icons */
    if(!h&&full.length)h=full.every(function(x){return /^(W|L|T|OTL|SOL)$/.test(x)})?'Result':full.every(function(x){return /^[A-Z]{1,4}$/.test(x)})?'Position':h;
    if(full.length&&full.every(function(x){return /^#\d+$/.test(x)}))return add([h],function(x){return[x.replace('#','')]});
    add([h],function(x){return[x]})})(j)}
  return out}
var META={},USED={};
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function meta(){var m=document.querySelector('[data-csvmeta]');try{META=m?JSON.parse(m.getAttribute('data-csvmeta')):{}}catch(e){META={}}
  var u=PID.exec(location.pathname);if(u&&!META.player_id){META.player_id=u[1];META.player=META.player||h1()}}
/* the columns every row gets: who, which season, how fresh, and the credit a source asks for */
function stamp(out,ids,credit){var L=[],own=out[0].indexOf('Season'),has=ids&&ids.some(function(x){return x.length}),k=has?Math.min(2,Math.max.apply(0,ids.map(function(x){return x.length}))):0;
  for(var i=0;i<k;i++)(function(i){L.push([i?'Player ID 2':'Player ID',function(r){return ids[r][i]||''}])})(i);
  if(!has&&META.player_id){L.push(['Player',function(){return META.player}],['Player ID',function(){return META.player_id}])}
  [['Season','season'],['Through week','through_week'],['Data date','data_date']].forEach(function(p){if(META[p[1]]&&out[0].indexOf(p[0])<0)L.push([p[0],function(r){return p[1]==='through_week'&&own>=0&&out[r+1][own]!=META.season?'':META[p[1]]}])});
  if(!META.data_date&&(has||META.player_id))L.push(['Downloaded',today]);
  if(credit)L.push(['Source',function(){return credit}]);
  L.forEach(function(p){out[0].push(p[0]);for(var r=1;r<out.length;r++)out[r].push(p[1](r-1))});return out}
function file(name){return h1()+(META.player_id?' '+META.player_id:'')+' '+name+' '+(META.season?META.season+(META.through_week?' week '+META.through_week:'')+' ':'')+(META.data_date||today())}
function uniq(n){n=n||'';if(!n&&!USED['']){USED['']=1;return n}n=n||'table';var k=n.toLowerCase();USED[k]=(USED[k]||0)+1;return USED[k]>1?n+' '+USED[k]:n}
function h1(){var h=document.querySelector('h1');if(!h)return document.title;var k=h.cloneNode(true);k.querySelectorAll('button,span').forEach(function(x){x.remove()});return k.textContent.trim()}
function near(e){for(;e&&e!==document.body;e=e.parentNode){for(var s=e.previousElementSibling;s;s=s.previousElementSibling){var h=/^(H[2-5]|SUMMARY)$/.test(s.tagName)?s:null;if(h){h=h.cloneNode(true);h.querySelectorAll('small').forEach(function(x){x.remove()});return h.textContent.trim()}}}return ''}
function btn(label,f){var b=document.createElement('button');b.type='button';b.className='csvb';b.textContent='Download CSV';b.setAttribute('aria-label','Download CSV: '+(label||'table'));b.onclick=f;return b}
function css(){if(document.getElementById('csv-css'))return;var s=document.createElement('style');s.id='csv-css';s.textContent='.csvb{display:block;margin:6px 0 2px auto;background:none;border:0;padding:5px 2px;color:var(--mut);font:12px var(--font,"Segoe UI",sans-serif);text-decoration:underline;text-underline-offset:3px;cursor:pointer}.csvb:hover,.csvb:focus-visible{color:var(--hi)}@media(max-width:760px){.csvb{min-height:40px}}@media print{.csvb{display:none}}';document.head.appendChild(s)}
function table(t,d){var g=rows(t);if(d)g=g.concat(rows(d).slice(d.tHead?1:0));var c2=[];[].forEach.call(t.rows[0].cells,function(c){c2.push(c.getAttribute('data-csv2'));for(var i=1;i<c.colSpan;i++)c2.push(null)});
  var out=split(g.map(function(r){return r.c}),c2),b=g.slice(1);if(b.some(function(r){return r.sec}))out.forEach(function(r,i){r.unshift(i?b[i-1].sec:'Section')});
  return stamp(out,b.map(function(r){return r.id}),t.getAttribute('data-credit')||META.credit)}
function go(){meta();
  [].forEach.call(document.querySelectorAll('main table,body>section table'),function(t){
    if(t.hasAttribute('data-nocsv')||t.closest('[data-nocsv],details.older,.lw'))return;var n=t.tBodies[0]?t.tBodies[0].rows.length:0;if((n<4&&!t.hasAttribute('data-csv'))||!t.rows[0]||t.rows[0].cells.length<3||!t.tHead)return;
    css();var name=uniq(t.getAttribute('data-csv')||near(t)),w=t.closest('.tw')||t,d=w.nextElementSibling;d=d&&d.matches('details.older')?d.querySelector('table'):(t.parentNode.querySelector('details.older table')||null);
    var at=d?d.closest('details.older'):w;
    at.insertAdjacentElement('afterend',btn(name,function(){scCSV(table(t,d),file(name))}))});
  /* the bar rows on player and team reports: one file with every stat */
  var R=[].filter.call(document.querySelectorAll('.row,.ahrow'),function(r){return r.querySelector('.lb')&&r.querySelector('.v')});if(R.length>5){css();
    var first=R[0],sec=first.closest('.allstats,.cols,.ahcols')||first.parentNode;
    sec.insertAdjacentElement('beforebegin',btn('all stats',function(){var o=[['Group','Stat','Value','Unit','League average',META.team?'Rank among teams':'Rank out of 100','Reading']];R.forEach(function(r){var c=r.closest('section,.card'),h=c&&c.querySelector('h2,h3'),g='';if(h){h=h.cloneNode(true);h.querySelectorAll('b,small').forEach(function(x){x.remove()});g=h.textContent.trim()}
      var l=r.querySelector('.lb').cloneNode(true);l.querySelectorAll('em').forEach(function(x){x.remove()});var f=function(s){var e=r.querySelector(s);return e?e.textContent:''};var v=f('.v').trim().match(/^([+-]?[\d.,]+)\s?([a-z%].*)$/i)||[0,f('.v'),''],a=f('.a').trim();if(/^%/.test(v[2]))a=a.replace(/%$/,'');o.push([g,l.textContent,v[1],v[2],a,f('.pc').replace('#',''),f('.tg')])});scCSV(stamp(o,null,META.credit),file('all stats'))}))}
  window.scCSV.tables=function(){return[].map.call(document.querySelectorAll('.csvb'),function(b){var keep=window.scCSV,got=null;window.scCSV=function(r,n){got=[n,r]};b.onclick();window.scCSV=keep;return got})}}     /* every table as it would be saved, for checks in a browser */
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go()})();
