/* My team, the part without a page: reading a roster CSV, dated imports, joining two devices, and which stats are weak.
   A saved team is {id,name,sport,at,d,cols,num,dc,rows,hist}: the newest import on top, every earlier one kept in hist. Teams saved by older versions have no d, dc or hist and still open. */
(function(){
var T=window.scT,R=window.scRoster={};
var SAME={name:'Name',player:'Name','player name':'Name','full name':'Name','#':'Number',no:'Number','no.':'Number',num:'Number',number:'Number',jersey:'Number','jersey number':'Number',pos:'Position','pos.':'Position',position:'Position',gp:'Games',games:'Games','games played':'Games',g:'Goals',goals:'Goals',a:'Assists',assists:'Assists',pts:'Points',points:'Points',sog:'Shots',shots:'Shots',pim:'Penalty minutes','+/-':'Plus-minus'};
R.SKIP=/^(number|age|height|weight|games|year|grade|class|born|birth.*|draft.*)$/i;
var NONE=/^(-|\u2013|\u2014|n\/?a|dnp|null)$/i,RATE=/%|pct|percent|average|\bavg\b|gaa|\bper\b|\/g|rating|ratio/i,COUNT=/yard|yds|point|goal|assist|shot|minute|attempt|att\b|carr|recept|target|tackle|hit|snap|touch|complet|games/i;
R.canon=function(c,sport){var k=c.toLowerCase();if(sport==='football'){if(k==='g')return 'Games';if(k==='a'||k==='pts')return c}return Object.prototype.hasOwnProperty.call(SAME,k)?SAME[k]:c.slice(0,40)};

/* ---- lines that are not players */
var W='(?:team|club|squad|roster|season|career|overall|grand|combined|group|league|skaters?|goalies?|goaltenders?|goalkeepers?|players?|forwards?|defen[cs]e(?:men)?|offen[cs]e|opponents?|opp|equipe|\u00e9quipe)',
  TOTAL=new RegExp('^(?:'+W+"(?:'s)?[\\s\\-:/]*)*(?:sub[- ]?)?(?:totals?|totaux|averages?|avg\\.?|mean|median|moyennes?|sum)(?:\\s*[:\\-(/].*|\\s+(?:de |d')?(?:l')?"+W+'.*|\\s+(?:per|for|by|of)\\b.*)?$','i'),TAIL=/\s(?:sub[- ]?)?(?:totals?|averages?|avg\.?)$/i,
  BENCH=/^(?:team|bench|bench minors?|opponents?|opposition|empty net|team stats|\u00e9quipe|equipe)$/i,PART=/^(?:goalies?|goaltenders?|goalkeepers?|forwards?|defen[cs]e(?:men)?|skaters?|offen[cs]e|special teams|players?)$/i;
R.total=function(s){s=String(s||'').trim();return TOTAL.test(s)||TAIL.test(s)||BENCH.test(s)};
/* 'total', 'header' (the column names again), 'part' (a heading such as Goalies) or '' for a player. A line with a number and a position is always a player */
R.kind=function(r,cols,raw){var ni=cols.indexOf('Name'),pi=cols.indexOf('Position'),ui=cols.indexOf('Number'),n=String(r[ni]||''),full=r.filter(Boolean).length;
  if(raw&&full>1&&r.filter(function(v,i){return v&&v===raw[i]}).length>=full/2&&R.canon(n)==='Name')return'header';
  if(pi>=0&&ui>=0&&/^[a-z]{1,3}(\/[a-z]{1,3})?$/i.test(r[pi]||'')&&/^\d{1,3}$/.test(r[ui]||''))return'';
  if(n?R.total(n):r.some(function(v,i){return i<3&&TOTAL.test(v)}))return'total';
  return n&&full===1&&PART.test(n)?'part':''};

/* ---- numbers with commas: one reading for a whole column. {s:'c' decimal comma | 'p' decimal point, unsure, eg} */
R.style=function(vals,name,file){var o=T.signs(vals),eg=o.ac||o.ap,sure=function(s){return{s:s,unsure:false,eg:''}};
  if(o.c&&!o.p)return sure('c');if(o.p&&!o.c)return sure('p');if(o.c&&o.p)return{s:o.c>=o.p?'c':'p',unsure:!!eg,eg:eg};
  if(!eg)return sure(file==='c'?'c':'p');
  if(o.ac)return RATE.test(name)?sure('c'):file==='p'||file!=='c'&&COUNT.test(name)?sure('p'):{s:file==='c'?'c':'p',unsure:true,eg:eg};
  return RATE.test(name)||file!=='c'?sure('p'):{s:'c',unsure:true,eg:eg}};
/* the whole file: what its clear columns use, or a semicolon between cells, helps with the unclear ones */
R.styles=function(cols,rows,sep){var S=cols.map(function(c,j){return T.signs(rows.map(function(r){return r[j]||''}))}),c=0,p=0;S.forEach(function(o,j){if(cols[j]==='Name'||cols[j]==='Position')return;c+=o.c>0;p+=o.p>0});
  var file=c>p||c===p&&sep===';'?'c':p?'p':'';return cols.map(function(n,j){return R.style(rows.map(function(r){return r[j]||''}),n,file)})};
/* a cell as a plain number for a spreadsheet: 0,92 becomes 0.92; text stays as it is */
R.plain=function(v,st){if(!/[.,]/.test(v)||/:/.test(v))return v;var n=T.num(v,st);return n==null?v:String(n)+(/%\s*$/.test(v)?'%':'')};

/* the teams named in a file, when there is more than one */
R.sides=function(d){var j=d.cols.findIndex(function(c,i){return!d.num[i]&&/^(team|team name|club|squad)$/i.test(c)}),o=[];if(j>=0)d.rows.forEach(function(r){if(r[j]&&!o.some(function(x){return R.key(x)===R.key(r[j])}))o.push(r[j])});return{j:j,names:o.length>1?o:[]}};
/* columns that are about a person's private life, not play; and the file without some of its columns */
var PRIV=/^(d\.?o\.?b\.?|birth ?-?(date|day)|date of birth|born on)$|\b(health|medical|medication|allerg\w*|condition|injur\w*|parents?|guardian|mother|father|mom|dad|phone|mobile|cell|e-?mail|address|emergency|insurance|ssn|social security|passport|student id)\b/i;
R.private=function(d){return d.cols.filter(function(c){return c!=='Name'&&PRIV.test(c)})};
R.without=function(d,L){var K=d.cols.map(function(c,j){return j}).filter(function(j){return L.indexOf(d.cols[j])<0}),f=function(r){return K.map(function(j){return r[j]})};return Object.assign({},d,{cols:f(d.cols),num:f(d.num),dc:f(d.dc),rows:d.rows.map(f),unsure:d.unsure.filter(function(u){return K.indexOf(u.j)>=0}).map(function(u){return Object.assign({},u,{j:K.indexOf(u.j)})})})};
/* a second table lower in the file, with column names of its own (goalies under the skaters): its line of names, or null */
var GK=/^(goalies?|goaltenders?|goalkeepers?|netminders?)$/i;
function second(r,cols,sport){var f=r.filter(Boolean),i=r.findIndex(function(c){return R.canon(c,sport)==='Name'||GK.test(c)});if(i<0||f.length<3||f.some(function(c){return/^[\d.,:%+-]+$/.test(c)}))return null;var x=r.slice();x[i]='Name';
  return x.some(function(c){return c&&cols.indexOf(R.canon(c,sport))<0})?{row:x,goalie:GK.test(r[i])}:null}
/* both tables as one: a player in both gets one line */
function join(A,B,goalie){var cols=A.cols.slice(),num=A.num.slice(),dc=A.dc.slice(),rows=A.rows.map(function(r){return r.slice()}),full=function(X,j){return X.rows.some(function(r){return r[j]!==''})},at=B.cols.map(function(c,j){var i=cols.findIndex(function(x){return x.toLowerCase()===c.toLowerCase()});if(i<0){cols.push(c);num.push(B.num[j]);dc.push(B.dc[j]);rows.forEach(function(r){r.push('')});return cols.length-1}
    if(!full(A,i)){num[i]=B.num[j];dc[i]=B.dc[j]}else if(full(B,j)){num[i]=num[i]&&B.num[j];if(dc[i]!==B.dc[j]&&num[i]){rows.forEach(function(r){r[i]=R.plain(r[i],dc[i])});B.rows.forEach(function(r){r[j]=R.plain(r[j],B.dc[j])});dc[i]='p'}}return i}),ni=cols.indexOf('Name'),ui=cols.indexOf('Number'),pi=cols.indexOf('Position'),n0=rows.length;
  if(cols.length>40)throw['There are '+cols.length+' columns in the two tables of this file. The limit is 40.'];
  B.rows.forEach(function(r){var x=cols.map(function(){return''});r.forEach(function(v,j){x[at[j]]=v});if(goalie&&pi>=0&&!x[pi])x[pi]='G';var C=rows.slice(0,n0).filter(function(y){return R.key(y[ni])===R.key(x[ni])&&(ui<0||!y[ui]||!x[ui]||y[ui]===x[ui])});if(C.length===1)x.forEach(function(v,j){if(C[0][j]==='')C[0][j]=v});else rows.push(x)});
  return{cols:cols,num:num,dc:dc,rows:rows,warn:A.warn.concat(B.warn),left:A.left.concat(B.left),unsure:A.unsure.concat(B.unsure.map(function(u){return{j:at[u.j],eg:u.eg}}))}}
/* rows of a CSV -> {cols,num,dc,rows,warn,left,unsure}; throws a list of reasons when it cannot be used */
R.read=function(L,sport){
  var name=function(r){var c=r.map(function(x){return R.canon(x,sport)}),f=r.map(function(x){return x.toLowerCase()});return c.indexOf('Name')>=0||f.indexOf('first name')>=0&&f.indexOf('last name')>=0};
  var first=L.findIndex(function(r){return r.some(Boolean)});if(first<0)throw['The file is empty.'];
  var h=L.findIndex(function(r,i){return i<first+10&&name(r)});if(h<0)h=first;
  var raw=L[h],cols=raw.map(function(c){return R.canon(c,sport)}),n=cols.length,err=[],warn=[],left=[];while(n&&!cols[n-1])n--;cols=cols.slice(0,n);
  if(cols.indexOf('Name')<0){var f=cols.map(function(c){return c.toLowerCase()}),a=f.indexOf('first name'),b=f.indexOf('last name');
    if(a>=0&&b>=0){var J=L.map(function(r,i){if(i<h||!r.some(Boolean))return r;var x=r.slice();while(x.length<=Math.max(a,b))x.push('');x[a]=i===h?'Name':(x[a]+' '+x[b]).trim();x.splice(b,1);return x});J.sep=L.sep;return R.read(J,sport)}
    throw['There is no "Name" column. One of the first lines must hold the column names, one of them "Name". This file starts with: '+(L[h].filter(Boolean).slice(0,6).join(', ')||'nothing')+'.']}
  for(var q=h+2;q<L.length;q++){var two=second(L[q],cols,sport);if(!two||!L.slice(q+1).some(function(r){return r.filter(Boolean).length>1}))continue;var up=L.slice(0,q),low=[];while(low.length<q)low.push([]);low=low.concat([two.row],L.slice(q+1));up.sep=low.sep=L.sep;return join(R.read(up,sport),R.read(low,sport),two.goalie)}
  for(var k=first;k<h;k++)if(L[k].some(Boolean))left.push('Line '+(k+1)+' ("'+L[k].filter(Boolean).join(' ').slice(0,60)+'") is above the column names, so it was read as a title and left out.');
  cols.forEach(function(c,i){if(!c)err.push('Column '+(i+1)+' has no name on the line with the column names.');else if(cols.findIndex(function(x){return x.toLowerCase()===c.toLowerCase()})!==i)err.push('The column "'+c+'" appears twice.')});
  if(n>40)err.push('There are '+n+' columns. The limit is 40.');if(err.length)throw err;
  var ni=cols.indexOf('Name'),rows=[],line=[],WHY={total:' is a total or average, not a player. It was left out.',header:' repeats the column names. It was left out.',part:' is a heading, not a player. It was left out.'};
  L.slice(h+1).forEach(function(r,i){var l=h+i+2;if(!r.some(Boolean))return;var k=R.kind(r,cols,raw);
    if(k){left.push('Line '+l+(k==='header'?'':' ("'+(r[ni]||r.filter(Boolean)[0]).slice(0,60)+'")')+WHY[k]);return}
    if(r.slice(n).some(Boolean)){err.push('Line '+l+' has '+r.length+' values, but there are '+n+' columns. Check for a comma inside a value; put quotes around it.');return}
    if(!r[ni]){warn.push('Line '+l+' has no name, so it was left out.');return}
    rows.push(cols.map(function(c,j){return(r[j]||'').slice(0,80)}));line.push(l)});
  if(err.length)throw err;if(!rows.length)throw['There are column names but no players under them.'];if(rows.length>500)throw['There are '+rows.length+' players. The limit is 500 in one team.'];
  /* a column is numbers when most of its filled cells are; the odd ones out are reported and left empty */
  var S=R.styles(cols,rows,L.sep),dc=S.map(function(x){return x.s}),num=cols.map(function(c,j){if(c==='Name'||c==='Position')return false;var f=rows.filter(function(r){return r[j]&&!NONE.test(r[j])});return f.length>0&&f.filter(function(r){return T.num(r[j],dc[j])!=null}).length>f.length/2});
  rows.forEach(function(r,i){cols.forEach(function(c,j){if(!num[j])return;if(NONE.test(r[j]))r[j]='';else if(r[j]&&T.num(r[j],dc[j])==null){warn.push('Line '+line[i]+': '+c+' is "'+r[j]+'", which is not a number. It was left empty.');r[j]=''}})});
  var seen={};rows.forEach(function(r,i){var k='n'+R.key(r[ni]);if(seen[k])warn.push('Line '+line[i]+': '+r[ni]+' is also on line '+seen[k]+'. Both were kept.');else seen[k]=line[i]});
  return{cols:cols,num:num,dc:dc,rows:rows,warn:warn,left:left,unsure:cols.map(function(c,j){return j}).filter(function(j){return num[j]&&S[j].unsure}).map(function(j){return{j:j,eg:S[j].eg}})}};

/* ---- players: the same person written "Roy, Etienne" and "\u00c9tienne Roy" is one key */
R.key=function(s){s=String(s||'');var p=s.split(',');if(p.length===2&&p[0].trim()&&p[1].trim()&&!/^\s*(jr|sr|ii|iii|iv)\.?\s*$/i.test(p[1]))s=p[1]+' '+p[0];
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()||s.trim().toLowerCase()};
/* one key per line; two players with one name are told apart by their number */
R.keys=function(s){var ni=s.cols.indexOf('Name'),ui=s.cols.indexOf('Number'),K=s.rows.map(function(r){return R.key(r[ni])}),used={};
  return K.map(function(k,i){if(K.indexOf(k)!==K.lastIndexOf(k)&&ui>=0&&s.rows[i][ui])k+='#'+s.rows[i][ui];var b=k,n=2;while(used['k'+k])k=b+'~'+n++;used['k'+k]=1;return k})};
R.row=function(s,key){var K=R.keys(s),i=K.indexOf(key);if(i>=0)return s.rows[i];var b=key.split(/[#~]/)[0],no=(key.match(/#([^~]*)/)||[])[1],ui=s.cols.indexOf('Number'),
  C=s.rows.filter(function(r,i){return K[i].split(/[#~]/)[0]===b&&(!no||ui<0||!r[ui]||r[ui]===no)});return C.length===1?C[0]:null};
R.tkey=function(t){return T.hash(String(t.name).trim().toLowerCase()+'|'+(t.sport||'hockey'))};
/* the address of a player's page and the id of his notes: the same on every device, and no name in it */
R.pid=function(t,key){return R.tkey(t)+'.'+T.hash(key)};
R.val=function(s,r,j){return s.num[j]?r[j]===''||r[j]==null?null:T.num(r[j],s.dc[j]):r[j]};

/* ---- dated imports */
function snap(s){return{at:s.at||'',d:s.d||T.day(s.at)||'',cols:s.cols,num:s.num,dc:s.dc,rows:s.rows}}
function late(a,b){return a.d<b.d?-1:a.d>b.d?1:a.at<b.at?-1:a.at>b.at?1:0}
function data(s){return JSON.stringify([s.cols,s.rows])}
function good(s){return s&&typeof s==='object'&&Array.isArray(s.cols)&&Array.isArray(s.rows)&&s.cols.indexOf('Name')>=0&&s.cols.every(function(c){return typeof c==='string'})}
/* checked: a file from another device is never trusted; totals saved by the older version are left out here too */
function fix(s){if(!good(s))return null;var o={at:String(s.at||''),d:/^\d{4}-\d\d-\d\d$/.test(s.d||'')?s.d:T.day(s.at),cols:s.cols.slice(0,40),num:[],dc:[],rows:[],out:[]};
  s.rows.slice(0,600).forEach(function(r){if(!Array.isArray(r))return;r=o.cols.map(function(c,j){return r[j]==null?'':String(r[j]).slice(0,80)});if(R.kind(r,o.cols))o.out.push(r[o.cols.indexOf('Name')]||'Total');else o.rows.push(r)});
  o.num=o.cols.map(function(c,j){return!!(s.num&&s.num[j])&&c!=='Name'});var S=null;
  o.dc=o.cols.map(function(c,j){var x=s.dc&&s.dc[j];if(x==='c'||x==='p')return x;S=S||R.styles(o.cols,o.rows,'');return S[j].s});return o}
R.all=function(t){return(t.hist||[]).concat([snap(t)]).sort(late)};
function build(t,L){var seen={};L=L.slice().sort(late).filter(function(s){var k=s.d+data(s);if(seen[k])return false;seen[k]=1;return true});var top=L[L.length-1],o={id:t.id,name:t.name,sport:t.sport,at:top.at,d:top.d,cols:top.cols,num:top.num,dc:top.dc,rows:top.rows,hist:L.slice(0,-1).map(snap)};if(t.out&&t.out.length)o.out=t.out;return o}
R.clean=function(t){var a=fix(t);if(!a)return null;var o={id:String(t.id||T.id()).slice(0,40),name:String(t.name||'My team').slice(0,80),sport:t.sport==='football'?'football':'hockey',out:a.out};
  return build(o,(Array.isArray(t.hist)?t.hist:[]).map(fix).filter(function(s){return s&&s.rows.length}).concat([a]))};
/* how many of the smaller list's players are in both */
R.shared=function(a,b){var A=new Set(R.keys(a).map(function(k){return k.split(/[#~]/)[0]})),B=new Set(R.keys(b).map(function(k){return k.split(/[#~]/)[0]})),n=0;A.forEach(function(k){if(B.has(k))n++});return n/Math.max(1,Math.min(A.size,B.size))};
function same(a,b){return a.name.trim().toLowerCase()===b.name.trim().toLowerCase()&&a.sport===b.sport}
/* add an import to a team; nothing already saved is replaced. false when this exact file is already there */
R.add=function(t,s){var L=R.all(t);if(L.some(function(x){return x.d===s.d&&data(x)===data(s)}))return false;return build(t,L.concat([snap(s)]))};
R.drop=function(t,s){var L=R.all(t).filter(function(x){return!(x.d===s.d&&x.at===s.at&&data(x)===data(s))});return L.length?build(t,L):null};
/* "roster (from file)" copies made by the older version go back into "roster" as dated imports */
function fold(L){var o=[];L.filter(function(t){return!/ \(from file\)$/.test(t.name)}).forEach(function(t){o.push(t)});
  L.forEach(function(t){if(!/ \(from file\)$/.test(t.name))return;var b=t.name.replace(/( \(from file\))+$/,''),i=o.findIndex(function(x){return same(x,{name:b,sport:t.sport})&&R.shared(x,t)>=.25});if(i>=0)o[i]=build(o[i],R.all(o[i]).concat(R.all(t)));else o.push(t)});return o}
R.teams=function(a){return Array.isArray(a)?fold(a.map(R.clean).filter(function(t){return t&&t.rows.length})):[]};
/* two devices: the same team becomes one with every dated import; two different teams that share a name both stay */
R.merge=function(A,B){A=R.teams(A);R.teams(B).forEach(function(t){var i=A.findIndex(function(x){return x.id===t.id});if(i<0)i=A.findIndex(function(x){return same(x,t)&&R.shared(x,t)>=.25});
  if(i>=0){A[i]=build(A[i],R.all(A[i]).concat(R.all(t)));return}
  var n=t.name,k=2;while(A.some(function(x){return same(x,{name:n,sport:t.sport})}))n=t.name+' ('+k+++')';t.name=n;A.push(t)});return A};
/* the team with the newest numbers opens first */
R.newest=function(L){var b=0;L.forEach(function(t,i){if(late({d:t.d,at:t.at},{d:L[b].d,at:L[b].at})>0)b=i});return b};

/* ---- which way is good */
var LOW=/^(gaa|ga|ga\/gp?|goals? ag\.?|era|moy\.?|l|losses|gv|gva|int thrown|ints? thrown)$|goals?[- ]against|giveaway|turnovers?\b(?! forced)|fumbles?( lost)?$|interceptions? thrown|\ballowed\b|missed tackle|\bdrops?\b|dropped|\berrors?\b|\bdash\b|\bsprint\b|shuttle|cone drill|3.?cone/i,PEN=/^(pim|pen|penalt.*)$/i;
var GOALIE=/^(gaa|ga|ga\/gp?|moy\.?|sv|svs|so|sho|sa|sv ?%|sv ?pct|s%v)$|goals?[- ]against|\bsaves?\b|shutout|shots? against/i;
R.low=function(c,s,role){if(LOW.test(c)&&!/forced|recover/i.test(c))return true;return role==='QB'&&/^(int|ints|interceptions?)$/i.test(c)};
R.goalie=function(c){return GOALIE.test(c)};
R.role=function(p,sport){p=String(p||'').toUpperCase().split(/[\/, ]/)[0];if(sport!=='football')return/^G/.test(p)?'G':/^(D|LD|RD|DEF|DEFEN[CS]E)/.test(p)?'D':/^(C|LW|RW|W|F|L|R|FWD|CENT|LEFT|RIGHT|WING|FORW)/.test(p)?'F':'';
  return/^QB|^QUARTER/.test(p)?'QB':/^(RB|HB|FB|TB)/.test(p)?'RB':/^(WR|TE|SE|FL)/.test(p)?'WR':/^(OL|OT|OG|C$|LT|LG|RG|RT|T$|G$)/.test(p)?'OL':/^(DL|DE|DT|NT|EDGE)/.test(p)?'DL':/LB$|^LB/.test(p)?'LB':/^(DB|CB|S$|SS|FS|NB)/.test(p)?'DB':/^(K|P|LS)$/.test(p)?'K':''};
/* best first for the leader lists: goals against and the like from low to high, and goalie stats only among goalies who played */
R.leaders=function(t,j){var pi=t.cols.indexOf('Position'),gi=t.cols.indexOf('Games'),c=t.cols[j],low=R.low(c,t.sport)||t.sport==='football'&&/^(int|ints|interceptions?)$/i.test(c)&&pi>=0&&t.rows.every(function(r){return!(R.val(t,r,j)>0)||R.role(r[pi],t.sport)==='QB'}),g=t.sport!=='football'&&R.goalie(c)&&pi>=0&&t.rows.some(function(r){return R.role(r[pi],t.sport)==='G'});
  var L=t.rows.filter(function(r){return R.val(t,r,j)!=null&&(!g||R.role(r[pi],t.sport)==='G')&&!(low&&gi>=0&&t.num[gi]&&!(R.val(t,r,gi)>0))});return{low:low,rows:L.sort(function(a,b){return(R.val(t,a,j)-R.val(t,b,j))*(low?1:-1)})}};

/* ---- one player over time: [{c, low, pts:[{d,v,raw}]}], one point per day (the last import of that day) */
R.trend=function(t,key){var day={},S=[];R.all(t).forEach(function(s){day[s.d]=s});var order=[],by={};Object.keys(day).sort().forEach(function(d){var s=day[d],r=R.row(s,key);if(!r)return;S.push(d);
    s.cols.forEach(function(c,j){if(!s.num[j]||/^number$/i.test(c))return;var v=R.val(s,r,j);if(v==null)return;if(!by['c'+c]){by['c'+c]={c:c,low:R.low(c,t.sport),pts:[]};order.push(c)}by['c'+c].pts.push({d:d,v:v,raw:r[j]})})});
  return{days:S,stats:order.map(function(c){return by['c'+c]})}};

/* ---- weak stats, from his own team's numbers only */
var SKILL={hockey:[['angles',/^(gaa|ga|ga\/gp?|moy\.?)$|goals?[- ]against/i,'G'],['rebounds',/^(sv|svs|sv ?%|sv ?pct|s%v)$|\bsaves?\b/i,'G'],['shooting',/^(goals?|shots?|s%|sh%|sh ?pct|shooting.*|shots on goal|ppg|power.play goals)$/i],['passing',/^(assists?|points?|pts|primary assists|pts\/gp?|p\/gp?|points per game)$/i],
    ['defending',/^(plus-minus|\+\/-|takeaways?|tk|tka|blocks?|blk|bks|blocked shots|shots blocked)$/i],['battles',/^(hits?|battles.*|puck battles.*)$/i],['puck',/giveaway|turnover|^gva?$/i],['faceoffs',/face.?off|^fo ?%$|^fow$|^fo ?pct$/i],['discipline',/^(pim|pen|penalt.*)$/i],['skating',/dash|sprint|shuttle|skat|speed|^top speed$/i]],
  football:[['decisions',/^(int|ints|interceptions?|interceptions? thrown|ints? thrown)$/i,'QB'],['throwing',/^pass|completion|comp ?%|cmp|passer|qb rating/i,'QB'],['running',/rush|carr|yards per carry|ypc/i],['catching',/recei|recept|catch|target|drop/i],['redzone',/touchdown|^tds?$/i],['ball',/fumble|turnover/i],
    ['tackling',/tackle/i],['passrush',/^sacks?$|pressure|hurr|qb hits?/i],['coverage',/^(int|ints|interceptions?)$|pass(es)? (defen|broken)|breakup|^pd$|^pbu$/i],['blocking',/allowed|pancake|block/i],['discipline',/penalt|^pen$/i],['speed',/dash|sprint|shuttle|speed|cone/i]]};
function skill(c,sport,role){var g=sport!=='football'&&role==='G',L=SKILL[sport==='football'?'football':'hockey'];for(var i=0;i<L.length;i++)if(L[i][1].test(c)&&(L[i][2]?L[i][2]===role:true)&&(!g||L[i][2]==='G'))return L[i][0];return''}
R.skill=skill;
function isRate(c,raw){return RATE.test(c)||/[%:]/.test(raw)||/dash|sprint|shuttle|speed|cone/i.test(c)}
/* {group, n, list:[{c,skill,v,raw,pct,rank,n,per}]} weakest first. Totals are compared per game when there is a Games column. Compared with his own position group; hockey skaters with fewer than 3 there are compared with all skaters */
R.weak=function(t,key){var s=snap(t),r=R.row(s,key),pi=s.cols.indexOf('Position'),gi=s.cols.indexOf('Games'),none={group:'',n:0,list:[]};if(!r)return none;var role=pi>=0?R.role(r[pi],t.sport):'',ro=function(x){return pi>=0?R.role(x[pi],t.sport):''};
  var NAME={G:'goalies',D:'defence',F:'forwards',QB:'quarterbacks',RB:'running backs',WR:'receivers',OL:'offensive line',DL:'defensive line',LB:'linebackers',DB:'defensive backs',K:'kickers'};
  var P=s.rows.filter(function(x){return ro(x)===role}),group=role?NAME[role]:'all players';if(t.sport!=='football'&&role!=='G'&&P.length<4){P=s.rows.filter(function(x){return ro(x)!=='G'});group='all skaters'}
  P=P.filter(function(x){return!(gi>=0&&s.num[gi]&&R.val(s,x,gi)===0)});if(P.indexOf(r)<0)return none;
  var list=[];s.cols.forEach(function(c,j){if(!s.num[j]||R.SKIP.test(c))return;var k=skill(c,t.sport,role);if(!k)return;var per=!isRate(c,r[j])&&gi>=0&&s.num[gi],low=R.low(c,t.sport,role)||PEN.test(c);
    var f=function(x){var v=R.val(s,x,j);if(v==null)return null;if(!per)return v;var g=R.val(s,x,gi);return g>0?v/g:null},me=f(r);if(me==null)return;var o=P.filter(function(x){return x!==r}).map(f).filter(function(v){return v!=null});if(!o.length||o.every(function(v){return v===me}))return;
    var beat=0,above=0;o.forEach(function(v){var w=low?v-me:me-v;if(w>0)beat++;else if(w===0)beat+=.5;else above++});list.push({c:c,skill:k,raw:r[j],pct:beat/o.length,rank:above+1,n:o.length+1,per:per,v:me})});
  list.sort(function(a,b){return a.pct-b.pct||b.n-a.n});return{group:group,role:role,n:P.length,list:list}};
/* the skills to work on: the weakest different ones, below the middle of his group */
R.focus=function(w,max){var o=[];w.list.forEach(function(x){if(x.pct<.5&&o.length<(max||3)&&!o.some(function(y){return y.skill===x.skill}))o.push(x)});return o};
/* everyone who was ever in this team: the newest file first, then players only found in earlier ones */
R.people=function(t){var o=[],add=function(s,r,k,now){var g=function(c){var i=s.cols.indexOf(c);return i<0?'':r[i]};o.push({key:k,name:g('Name'),no:g('Number'),pos:g('Position'),now:now,pid:R.pid(t,k)})},K=R.keys(t);t.rows.forEach(function(r,i){add(t,r,K[i],true)});
  R.all(t).slice(0,-1).reverse().forEach(function(s){var k=R.keys(s);s.rows.forEach(function(r,i){if(!R.row(t,k[i])&&!o.some(function(x){return x.key.split(/[#~]/)[0]===k[i].split(/[#~]/)[0]&&(x.key===k[i]||!/[#~]/.test(k[i]))}))add(s,r,k[i],false)})});return o};
/* a card index of tags: every tag in saved videos that names this player */
R.tags=function(get,keys,key){var b=key.split(/[#~]/)[0],o=[];keys.forEach(function(k){var d=get(k,null);if(!d||!Array.isArray(d.tags))return;var L=d.tags.filter(function(x){return x&&x.p&&R.key(x.p)===b});if(L.length)o.push({name:String(d.name||'Video').slice(0,120),at:String(d.at||''),tags:L.sort(function(x,y){return x.t-y.t})})});return o.sort(function(a,b){return a.at<b.at?1:-1})};
})();
