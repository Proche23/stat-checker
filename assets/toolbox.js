/* My tools: your own branding, and one file that carries everything saved in this browser to another device. */
(function(){
var T=window.scT,V=window.scVault,el=T.el,root=document.getElementById('tb');if(!root)return;
var $=function(s){return root.querySelector(s)};

/* ---- branding. The accent is moved toward white (dark mode) or black (light mode) until text in it reads at 5:1 on the least friendly surface of any league look */
var DARK='#1E225F',LIGHT='#BFC8D6';
function rgb(h){return[1,3,5].map(function(i){return parseInt(h.slice(i,i+2),16)})}
function hex(c){return'#'+c.map(function(x){return Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')}).join('')}
function lum(h){var c=rgb(h).map(function(x){x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function ratio(a,b){var x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
function fit(h,bg){var c=rgb(h),up=lum(bg)<.18;for(var i=0;i<120&&ratio(hex(c),bg)<5;i++)c=c.map(function(x){return up?x+(255-x)*.05:x*.95});return hex(c)}
var B=T.get('sc-brand',null)||{},logo=B.logo||'',chip=!!B.chip,pick=/^#[0-9a-f]{6}$/i.test(B.pick||'')?B.pick:'';
function sample(){var c=$('.bcol').value,use=$('.buse').checked,d=fit(c,DARK),l=fit(c,LIGHT);$('.bsam').hidden=!use;$('.bcol').disabled=!use;[['.bd',d,DARK],['.bl',l,LIGHT]].forEach(function(x){var e=$(x[0]);e.style.cssText='background:'+x[2]+';color:'+x[1]});
  $('.bnote').textContent=!use?'':c.toLowerCase()===d&&c.toLowerCase()===l?'Readable in both modes ('+ratio(d,DARK).toFixed(1)+':1 and '+ratio(l,LIGHT).toFixed(1)+':1).':'Your exact colour is '+ratio(c,DARK).toFixed(1)+':1 in dark mode and '+ratio(c,LIGHT).toFixed(1)+':1 in light mode. Text needs 4.5:1, so the shade is adjusted as shown.';return{dark:d,light:l}}
function pic(){var p=$('.bpic');p.textContent='';if(logo){var i=el('img',chip?'lt':'');i.src=logo;i.alt='Your logo';p.appendChild(i)}$('.bnologo').hidden=!logo}
$('.bname').value=B.name||'';$('.buse').checked=!!pick;$('.bcol').value=pick||'#c8102e';sample();pic();
$('.bcol').oninput=$('.buse').onchange=sample;$('.bnologo').onclick=function(){logo='';pic();$('.bmsg').textContent='Press Save to keep the change.'};
$('.blogo').onchange=function(){var f=this.files[0];this.value='';if(!f)return;var m=$('.bmsg');if(!/^image\//.test(f.type)||f.size>1e7){m.textContent='Pick an image under 10 MB (PNG, JPG, SVG or WebP).';return}
  var u=URL.createObjectURL(f),i=new Image();i.onerror=function(){URL.revokeObjectURL(u);m.textContent='That image could not be read. Try a PNG.'};
  i.onload=function(){var w=i.naturalWidth||128,h=i.naturalHeight||128,k=Math.min(192/w,114/h,w<192&&h<114&&!/svg/.test(f.type)?1:9),c=el('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));var x=c.getContext('2d');x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);
    /* a dark logo would vanish on the dark menu: give it a white plate */
    var d=x.getImageData(0,0,c.width,c.height).data,s=0,n=0;for(var j=0;j<d.length;j+=4)if(d[j+3]>60){s+=lum(hex([d[j],d[j+1],d[j+2]]));n++}chip=n>0&&s/n<.2;logo=c.toDataURL('image/png');pic();m.textContent='Press Save to use this logo.'};i.src=u};
$('.bsave').onclick=function(){var n=$('.bname').value.trim().slice(0,40),use=$('.buse').checked,c=sample();if(!n&&!logo&&!use){$('.bmsg').textContent='Add a name, a logo or a colour first.';return}
  var o={at:new Date().toISOString(),name:n,logo:logo,chip:chip};if(use){o.pick=$('.bcol').value;o.dark=c.dark;o.light=c.light}if(!T.set('sc-brand',o)){$('.bmsg').textContent=T.FULL;return}location.reload()};
$('.breset').onclick=function(){T.del('sc-brand');location.reload()};$('.breset').hidden=!localStorageHas('sc-brand');
function localStorageHas(k){try{return localStorage.getItem(k)!=null}catch(e){return false}}

/* ---- one file for another device */
var OK=V.OK,NOT=V.NOT,undo=null;
var mine=V.mine;
function parse(s){try{return JSON.parse(s)}catch(e){return undefined}}
function count(get,keys){var n={follow:0,notes:0,scout:0,seen:0,imports:0,pins:0,videos:0,tags:0,teams:0,brand:0,other:0};keys.forEach(function(k){var v=parse(get(k));if(k==='sc-me'){n.follow=v&&Array.isArray(v.f)?v.f.length:0}else if(/^ti:/.test(k))n.notes++;else if(k==='sc-notes'){n.scout=Array.isArray(v)?v.length:0;(Array.isArray(v)?v:[]).forEach(function(x){n.seen+=x&&Array.isArray(x.v)?x.v.length:1})}else if(/^sc-pins:/.test(k))n.pins+=Array.isArray(v)?v.length:0;else if(/^sc-tags:/.test(k)){n.videos++;n.tags+=v&&Array.isArray(v.tags)?v.tags.length:0}else if(k==='sc-teams'){n.teams=Array.isArray(v)?v.length:0;(Array.isArray(v)?v:[]).forEach(function(x){n.imports+=1+(x&&Array.isArray(x.hist)?x.hist.length:0)})}else if(k==='sc-brand')n.brand=1;else n.other++});return n}
function words(n){var p=function(x,a,b){return x?[x+' '+(x===1?a:b)]:[]};return[].concat(p(n.follow,'followed player or team','followed players and teams'),p(n.notes,'player with notes','players with notes'),n.scout?[n.seen+(n.seen===1?' viewing':' viewings')+' of '+n.scout+(n.scout===1?' player':' players')]:[],p(n.pins,'pinned stat','pinned stats'),n.videos?[n.tags+(n.tags===1?' tag':' tags')+' in '+n.videos+(n.videos===1?' video':' videos')]:[],n.teams?[n.teams+(n.teams===1?' team':' teams')+' of your own with '+n.imports+(n.imports===1?' import':' imports')]:[],n.brand?['your branding']:[],p(n.other,'saved setting','saved settings')).join(', ')||'nothing yet'}
function store(k){try{return localStorage.getItem(k)}catch(e){return null}}
function now(){$('.khave').textContent='On this device: '+words(count(store,mine()))+'.';var b=V.state(),l=$('.klast');l.textContent=b.text;l.classList.toggle('due',b.due)}
/* the browser's promise not to clear this site by itself */
async function safe(){var k=await V.kept(),t=$('.kkeep'),b=$('.kask');b.hidden=k!==false;t.textContent=k===true?'This browser has agreed to keep what is saved here until you erase it.':k===false?'This browser may clear what is saved here when it runs short of space.':'This browser does not say whether it keeps what is saved here.'}
$('.kask').onclick=async function(){var ok=await V.ask();await safe();if(!ok)$('.kkeep').textContent='The browser said no for now. Most browsers agree once you use the site often, bookmark it or add it to the home screen. Keep making backups.'};
$('.kios').hidden=V.home;if(V.ios)$('.kios').classList.add('mtbad');
/* the passcode boxes */
function pass(){var a=$('.kpass').value,b=$('.kpass2').value;if(!$('.klock').checked)return'';if(a.length<8)throw Error('Use a passcode of at least 8 characters. Three or four unrelated words work well.');if(a!==b)throw Error('The two passcodes are not the same.');return a}
$('.klock').onchange=function(){$('.klockbox').hidden=!this.checked;if(this.checked)$('.kpass').focus()};if(!V.can()){$('.klock').disabled=true;$('.kwhy').textContent='A passcode needs a page opened over https.'}
$('.kout').onclick=async function(){var d={},m=$('.kmsg'),b=this;mine().forEach(function(k){d[k]=store(k)});if(!Object.keys(d).length){m.textContent='There is nothing saved on this device yet.';return}
  try{var p=pass(),made=new Date().toISOString(),o={app:'stat-checker-backup',version:1,made:made,data:d};b.disabled=true;if(p){m.textContent='Encrypting.';o=Object.assign(await V.lock(JSON.stringify(o),p),{made:made})}
    T.file('flauz-finder-backup-'+T.day()+(p?'-locked':'')+'.json',JSON.stringify(o,null,1));V.made();now();V.keep();setTimeout(safe,400);$('.kpass').value=$('.kpass2').value='';
    m.textContent=(p?'Saved to your downloads, locked with your passcode. Nobody can open it without the passcode, and it cannot be recovered. ':'Saved to your downloads. ')+'Open this page on the other device and import the file there.'}catch(e){m.textContent=e.message}b.disabled=false};

/* merge(a, b): a is on this device, b comes from the file. Lists are joined, notes keep both texts; one single value that differs keeps the newer (or this device's) */
function same(x){return x&&typeof x==='object'?(x.id!=null?'i'+x.id:x.k!=null?'k'+x.k:JSON.stringify(x)):typeof x+x}
/* free text a person typed: coach's notes (text), scout notes (x), the note on a video tag (n) */
function TEXT(k,o){return k==='text'||k==='x'||k==='n'&&'e'in o&&'s'in o}
function merge(a,b,newer){
  if(a===undefined||a===null)return b;if(b===undefined||b===null)return a;
  if(Array.isArray(a)&&Array.isArray(b)){var o=a.slice(),ix=new Map(a.map(function(x,i){return[same(x),i]}));b.forEach(function(x){var i=ix.get(same(x));if(i===undefined){ix.set(same(x),o.length);o.push(x)}else if(x&&typeof x==='object'&&!Array.isArray(x))o[i]=merge(o[i],x,newer)});return o}
  if(typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){var t=function(x){return Date.parse(x.saved||x.at||'')||+x.m||0};if(t(a)||t(b))newer=t(b)>t(a);var r={};Object.keys(a).concat(Object.keys(b)).forEach(function(k){if(k==='__proto__'||k in r&&Object.prototype.hasOwnProperty.call(r,k))return;var A=Object.prototype.hasOwnProperty.call(a,k)?a[k]:undefined,Z=Object.prototype.hasOwnProperty.call(b,k)?b[k]:undefined;
    if(TEXT(k,a)&&typeof A==='string'&&typeof Z==='string'&&A!==Z&&A.trim()&&Z.trim())r[k]=A.indexOf(Z)>=0?A:Z.indexOf(A)>=0?Z:A+(k==='n'?' / ':'\n\n')+Z;else r[k]=merge(A,Z,newer)});return r}
  return newer?b:a}
/* settings where joining two lists would make no sense: what is on this device stays */
var SINGLE=/^sc-(?:mode|role|scout|compare|brand|tagset|seen|news)/;
function join(k,a,b){if(a==null)return b;if(a===b||SINGLE.test(k))return a;var A=parse(a),Z=parse(b);if(A===undefined)return a;if(Z===undefined)return a;
  if(k==='sc-teams')return JSON.stringify(scRoster.merge(A,Z));       /* one team, every dated import */
  if(k==='sc-notes')return JSON.stringify(scNotes.merge(A,Z));        /* one player, every dated viewing */
  return JSON.stringify(merge(A,Z,false))}
var ready=null,shut=null;
function take(j){if(!j||j.app!=='stat-checker-backup'||!j.data||typeof j.data!=='object')throw Error('That is not a Flauz Finder backup file.');
  var d=new Map();Object.keys(j.data).forEach(function(k){if(OK.test(k)&&!NOT.test(k)&&typeof j.data[k]==='string')d.set(k,j.data[k])});if(!d.size)throw Error('The backup is empty.');ready=d;$('.kadd').hidden=false;
  $('.kmsg').textContent='This file'+(j.made?' from '+T.when(j.made):'')+' holds '+words(count(function(k){return d.get(k)},[...d.keys()]))+'. Nothing on this device is removed.'}
$('.kin').onchange=async function(){var f=this.files[0];this.value='';ready=shut=null;$('.kadd').hidden=true;$('.kopen').hidden=true;$('.kpin').value='';if(!f)return;var m=$('.kmsg');try{if(f.size>3e7)throw Error('That file is too large to be a backup.');var j=parse((await f.text()).replace(/^\ufeff/,''));
  if(j&&j.app==='stat-checker-tags')throw Error('That file holds video tags. Import it on the Video tags page.');if(j&&j.app==='stat-checker-coach-notes')throw Error('That file holds notes on one player. Import it on his page.');if(j&&j.app==='stat-checker-board')throw Error('That file holds your board. Load it on My board, under Scout.');
  if(j&&j.app==='stat-checker-backup'&&j.locked){shut=j;$('.kopen').hidden=false;m.textContent='This file'+(j.made?' from '+T.when(j.made):'')+' is locked. Type its passcode.';$('.kpin').focus();return}take(j)}catch(e){m.textContent=e.message}};
$('.kopen').onsubmit=async function(e){e.preventDefault();if(!shut)return;var m=$('.kmsg'),b=this.querySelector('button');b.disabled=true;m.textContent='Opening.';try{var j=parse(await V.open(shut,$('.kpin').value));take(j);shut=null;$('.kopen').hidden=true;$('.kpin').value=''}catch(x){m.textContent=x.message}b.disabled=false};
$('.kadd').onclick=function(){if(!ready)return;var was=new Map();try{ready.forEach(function(v,k){var a=store(k),n=join(k,a,v);if(n===a||n==null)return;was.set(k,a);localStorage.setItem(k,n)})}catch(e){back(was);$('.kmsg').textContent=!/quota/i.test(e.name+e.message)?'That file could not be merged. Nothing was changed.':'There is not enough room in this browser for all of it. Nothing was changed.';return}
  undo=was;ready=null;$('.kadd').hidden=true;$('.kundo').hidden=!was.size;$('.kmsg').textContent=was.size?'Added. Pages that are already open show it after a reload.':'Everything in that file is already here.';now()};
function back(m){m.forEach(function(v,k){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}})}
$('.kundo').onclick=function(){if(undo)back(undo);undo=null;$('.kundo').hidden=true;$('.kmsg').textContent='The import was undone.';now()};
$('.kwipe').onclick=function(){if(!confirm('Erase everything this site saved in this browser: followed players, notes, pins, video tags, your teams and your branding? Export a file first if you want to keep it.'))return;T.keys('sc-').concat(T.keys('ti:')).forEach(function(k){if(k!=='sc-mode')T.del(k)});location.reload()};
now();safe();if(location.hash==='#backup')document.getElementById('backup').scrollIntoView();
window.scMerge={join:join,merge:merge,fit:fit,ratio:ratio};
})();
