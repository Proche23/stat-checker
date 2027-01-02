/* Tag plays in your own game video. The file is opened from this device with a local address (URL.createObjectURL); it is never uploaded.
   Tags are saved per video under "sc-tags:<fingerprint of the file>", so a renamed or copied file still finds its tags. */
(function(){
var T=window.scT,R=window.scRoster,el=T.el,root=document.getElementById('tg');if(!root)return;
var $=function(s){return root.querySelector(s)},v=$('video'),msg=$('.tgmsg'),work=$('.tgwork');
var DEF={hockey:'Goal g,Shot s,Scoring chance c,Zone entry e,Breakout b,Turnover t,Faceoff f,Power play w,Penalty kill q,Penalty y,Hit h,Save v',
  football:'Touchdown t,First down f,Big play e,Run r,Pass a,Sack s,Pressure q,Turnover o,Penalty y,Missed tackle m,Third down 3,Red zone d'};
var OWN='pnzk';                                             /* keys the player itself uses, with space , . [ ] and the arrows */
var set=T.get('sc-tagset',{}),D=null,ID=null,url=null,cur=null,U=T.undo(200),reel=null,ours=false,frame=1/30,F={k:'',p:'',q:''};
if(!(set.pre>=0))set.pre=5;if(!(set.post>=0))set.post=5;if(!DEF[set.sport])set.sport=root.dataset.sport;
function say(t){msg.textContent=t}
function defs(){return DEF[set.sport].split(',').map(function(x){return{k:x.slice(0,-2),key:x.slice(-1)}})}
function list(){var L=T.get('sc-taglist:'+set.sport,null),seen={};if(!Array.isArray(L))L=defs();
  return L.filter(function(x){return x&&typeof x.k==='string'&&x.k.trim()}).map(function(x){var y=String(x.key||'').toLowerCase().slice(0,1);if(!/[a-z0-9]/.test(y)||OWN.indexOf(y)>=0||seen[y])y='';seen[y]=1;return{k:x.k.trim().slice(0,40),key:y}})}
function clean(t){var s=+t.s,e=+t.e,c=+t.t;if(!(c>=0))return null;if(!(s>=0&&s<=c))s=Math.max(0,c-set.pre);if(!(e>=c))e=c+set.post;
  return{id:String(t.id||T.id()),t:c,s:s,e:e,k:String(t.k||'Tag').slice(0,40),p:String(t.p||'').slice(0,60),n:String(t.n||'').slice(0,500)}}
function open_(id){var d=T.get('sc-tags:'+id,null);if(!d||!Array.isArray(d.tags))return null;d.tags=d.tags.map(clean).filter(Boolean);return d}
function order(){D.tags.sort(function(a,b){return a.t-b.t})}
function save(){D.at=new Date().toISOString();var ok=!D.tags.length?(T.del('sc-tags:'+ID),true):T.set('sc-tags:'+ID,D);$('.tgsave').textContent=ok?'':T.FULL;if(ok&&window.scVault)scVault.keep();return ok}

/* ---- opening a video */
async function print_(f){var n=65536,b=new Uint8Array(await new Blob([f.slice(0,n),f.slice(Math.max(0,f.size-n))]).arrayBuffer()),h='';
  if(window.crypto&&crypto.subtle){h=[].map.call(new Uint8Array(await crypto.subtle.digest('SHA-256',b)).slice(0,8),function(x){return x.toString(16).padStart(2,'0')}).join('')}
  else{var a=5381;for(var i=0;i<b.length;i++)a=(a*33^b[i])>>>0;h=a.toString(16)}return f.size.toString(36)+'-'+h}
$('.tgfile').onchange=async function(){var f=this.files[0];if(!f)return;if(job)job.stop();say('Opening '+f.name);stop();var id;
  try{id=await print_(f)}catch(e){say('That file could not be read. Pick it again.');return}
  if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);ID=id;D=open_(id)||{v:1,sport:set.sport,tags:[]};D.name=f.name;cur=null;U.clear();F={k:'',p:'',q:''};$('.tgq').value='';
  if(DEF[D.sport]&&D.sport!==set.sport){set.sport=D.sport;$('.tgsport').value=set.sport}
  order();v.src=url;v.load();work.hidden=false;$('.tgname').textContent=f.name;
  say(D.tags.length?'Found '+many(D.tags.length)+' you saved for this video.':'');if(want){var w=D.tags.find(function(t){return t.p&&R.key(t.p)===want.k});if(w){F.p=w.p;say('Showing the clips of '+w.p+'. Pick All players to see every tag.')}else say('No tags name '+want.n+' in this video.')}keys();draw();$('.tgwork').scrollIntoView({block:'nearest'})};
v.onerror=function(){if(!v.getAttribute('src'))return;work.hidden=true;say('This browser cannot play that file type. MP4 (H.264) works everywhere; convert MKV, AVI, MTS or some MOV files to MP4 first.')};
v.onloadedmetadata=function(){if(!v.videoWidth)say('This file has sound but this browser cannot show its picture. Convert it to MP4 (H.264) and open it again.');D.dur=isFinite(v.duration)?Math.round(v.duration):0;draw()};
function many(n){return n+(n===1?' tag':' tags')}

/* ---- playing */
if(v.requestVideoFrameCallback){var last=null,tick=function(n,m){var d=last==null?0:m.mediaTime-last;last=m.mediaTime;if(!v.paused&&v.playbackRate===1&&d>.007&&d<.07){frame=tick.seen?Math.min(frame,d):d;tick.seen=1}v.requestVideoFrameCallback(tick)};v.requestVideoFrameCallback(tick)}
function go(t){ours=true;v.currentTime=Math.max(0,Math.min(isFinite(v.duration)?v.duration:1e9,t))}
function step(n){stop();v.pause();go(v.currentTime+n*frame+(n>0?1e-4:-1e-4))}
var SP=[.25,.5,.75,1,1.5,2];
function speed(x){v.playbackRate=x;v.defaultPlaybackRate=x;$('.tgspd').value=x}
$('.tgspd').onchange=function(){speed(+this.value)};
function toggle(){v.paused?v.play().catch(function(){}):v.pause()}
v.onplay=v.onpause=function(){$('[data-a=play]').textContent=v.paused?'Play':'Pause'};
var ACT={play:toggle,back:function(){go(v.currentTime-5)},fwd:function(){go(v.currentTime+5)},prev:function(){step(-1)},next:function(){step(1)}};
root.querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){ACT[b.dataset.a]()}});

/* only the tagged moments: clips that overlap are joined, so nothing plays twice */
function clips(L){var o=[];L.slice().sort(function(a,b){return a.s-b.s}).forEach(function(t){var l=o[o.length-1];if(l&&t.s<=l.e+.25){l.e=Math.max(l.e,t.e);l.n.push(t)}else o.push({s:t.s,e:t.e,n:[t]})});return o}
function stop(){if(!reel)return;reel=null;reelUI()}
function reelUI(){var b=$('.tgreel');b.textContent=reel?'Stop':'Play tagged moments';b.classList.toggle('on',!!reel);$('.tgnow').textContent=reel?'Clip '+(reel.i+1)+' of '+reel.c.length+': '+reel.c[reel.i].n.map(function(t){return t.k+(t.p?', '+t.p:'')}).join(' + '):''}
$('.tgreel').onclick=function(){if(reel){stop();v.pause();return}var c=clips(shown());if(!c.length)return;reel={c:c,i:0};reelUI();go(c[0].s);v.play().catch(function(){});watch()};
function check(){if(!reel||v.seeking)return;var c=reel.c[reel.i];if(v.currentTime>=c.e-.02||v.ended){if(reel.i+1<reel.c.length){reel.i++;reelUI();go(reel.c[reel.i].s);if(v.paused)v.play().catch(function(){})}else{v.pause();stop()}}}
function watch(){if(!reel)return;check();requestAnimationFrame(watch)}
v.addEventListener('timeupdate',function(){check();head()});v.addEventListener('ended',check);
v.addEventListener('seeking',function(){if(ours)ours=false;else stop()});
function head(){var d=v.duration;$('.tgtime').textContent=T.clock(v.currentTime)+(isFinite(d)?' / '+T.clock(d):'');$('.tgline i').style.left=isFinite(d)&&d?100*v.currentTime/d+'%':0}
$('.tgline').onclick=function(e){var r=this.getBoundingClientRect();if(isFinite(v.duration)){stop();go((e.clientX-r.left)/r.width*v.duration)}};

/* ---- tagging */
function mark(what,same){U.mark(what,{tags:D.tags,cur:cur},same)}
function undo(){if(!D)return;var x=U.back(),l=$('.tglive');if(!x){l.textContent='Nothing to undo';return}D.tags=x.state.tags;cur=D.tags.some(function(t){return t.id===x.state.cur})?x.state.cur:null;order();save();draw();l.textContent='Undone: '+x.what}
function add(k){if(!D||!v.duration)return;mark(k+' added');var t=v.currentTime,x={id:T.id(),t:t,s:Math.max(0,t-set.pre),e:Math.min(isFinite(v.duration)?v.duration:1e9,t+set.post),k:k,p:'',n:''};D.tags.push(x);order();cur=x.id;D.sport=set.sport;save();draw();$('.tglive').textContent=k+' tagged at '+T.clock(t)}
function kill(id){var i=D.tags.findIndex(function(t){return t.id===id});if(i<0)return;mark(D.tags[i].k+' at '+T.clock(D.tags[i].t)+' deleted');D.tags.splice(i,1);if(cur===id)cur=null;save();draw()}
function keys(){var b=$('.tgkeys');b.textContent='';list().forEach(function(x){var n=el('button','btn',x.k);n.type='button';if(x.key){n.appendChild(el('kbd','',x.key.toUpperCase()));n.setAttribute('aria-keyshortcuts',x.key)}n.onclick=function(){add(x.k)};b.appendChild(n)})}
document.addEventListener('keydown',function(e){if(work.hidden||!$('.tgkb').checked||e.ctrlKey||e.altKey||e.metaKey)return;var g=e.target,tag=g.tagName;
  if(tag==='INPUT'&&g.type!=='checkbox'&&g.type!=='file'||tag==='TEXTAREA'||tag==='SELECT'){if(e.key==='Enter'&&g.closest('.tgedit')||e.key==='Escape'){g.blur();v.focus({preventScroll:true});e.preventDefault()}return}
  var k=e.key.toLowerCase(),b=tag==='BUTTON'||tag==='A'||tag==='SUMMARY',hit=true;
  if((k===' '&&!b)||k==='k')toggle();else if(k==='arrowleft')go(v.currentTime-(e.shiftKey?1:5));else if(k==='arrowright')go(v.currentTime+(e.shiftKey?1:5));
  else if(k===',')step(-1);else if(k==='.')step(1);else if(k==='['||k===']'){var i=SP.indexOf(v.playbackRate);speed(SP[Math.max(0,Math.min(SP.length-1,(i<0?3:i)+(k===']'?1:-1)))])}
  else if(k==='z'&&!e.repeat)undo();
  else if((k==='p'||k==='n')&&cur)$(k==='p'?'.tgp':'.tgn').focus();
  else{var x=!e.repeat&&list().find(function(y){return y.key===k});if(x)add(x.k);else hit=false}
  if(hit){e.preventDefault();e.stopPropagation()}},true);

/* ---- the selected tag */
function edit(){var t=D.tags.find(function(x){return x.id===cur}),b=$('.tgedit');b.hidden=!t;if(!t)return;
  var s=$('.tgk');s.textContent='';var L=list().map(function(x){return x.k});if(L.indexOf(t.k)<0)L.unshift(t.k);L.forEach(function(k){s.appendChild(el('option','',k))});s.value=t.k;
  if(document.activeElement!==$('.tgp'))$('.tgp').value=t.p;if(document.activeElement!==$('.tgn'))$('.tgn').value=t.n;$('.tgat').textContent=T.clock(t.t)+', clip '+T.clock(t.s)+' to '+T.clock(t.e)}
function change(what,f,same){var t=D.tags.find(function(x){return x.id===cur});if(!t)return;mark(what,same&&same+t.id);f(t);save();draw()}
$('.tgk').onchange=function(){var x=this.value;change('tag changed to '+x,function(t){t.k=x})};
$('.tgp').oninput=function(){var x=this.value;change('player name',function(t){t.p=x.slice(0,60)},'p')};$('.tgn').oninput=function(){var x=this.value;change('note',function(t){t.n=x.slice(0,500)},'n')};
$('.tgp').onblur=$('.tgn').onblur=function(){U.cut()};
$('.tgs').onclick=function(){change('clip start',function(t){t.s=Math.min(v.currentTime,t.e-.5<0?0:t.e-.5);if(t.t<t.s)t.t=t.s})};
$('.tge').onclick=function(){change('clip end',function(t){t.e=Math.max(v.currentTime,t.s+.5);if(t.t>t.e)t.t=t.e})};
$('.tgx').onclick=function(){kill(cur);$('.tgundo').focus()};$('.tgundo').onclick=undo;

/* ---- the list */
function shown(){var q=F.q.toLowerCase();return D.tags.filter(function(t){return(!F.k||t.k===F.k)&&(!F.p||t.p===F.p)&&(!q||(t.k+' '+t.p+' '+t.n).toLowerCase().indexOf(q)>=0)})}
function fill(s,all,vals,on){var c={};vals.forEach(function(x){if(x)c[x]=(c[x]||0)+1});s.textContent='';var o=el('option','',all);o.value='';s.appendChild(o);Object.keys(c).sort().forEach(function(x){o=el('option','',x+' ('+c[x]+')');o.value=x;s.appendChild(o)});s.value=c[on]?on:'';return s.value}
function names(){var s=new Set(D.tags.map(function(t){return t.p}).filter(Boolean));R.teams(T.get('sc-teams',[])).forEach(function(t){var i=t.cols.indexOf('Name');t.rows.forEach(function(r){s.add(r[i])})});var d=document.getElementById('tgnames');d.textContent='';s.forEach(function(x){var o=el('option');o.value=x;d.appendChild(o)})}
function draw(){F.k=fill($('.tgfk'),'All tags',D.tags.map(function(t){return t.k}),F.k);F.p=fill($('.tgfp'),'All players',D.tags.map(function(t){return t.p}),F.p);
  var L=shown(),ol=$('.tglist'),y=ol.scrollTop;ol.textContent='';L.forEach(function(t){var li=el('li'),b=el('button',t.id===cur?'on':'');b.type='button';if(t.id===cur)b.setAttribute('aria-current','true');b.appendChild(el('time','',T.clock(t.t)));var s=el('span');s.appendChild(el('b','',t.k));if(t.p)s.appendChild(el('span','',t.p));if(t.n)s.appendChild(el('small','',t.n));b.appendChild(s);
    b.onclick=function(){stop();U.cut();cur=t.id;go(t.s);draw();var n=$('.tglist .on');if(n)n.focus({preventScroll:true})};li.appendChild(b);ol.appendChild(li)});ol.scrollTop=y;
  $('.tgcount').textContent=!D.tags.length?'No tags yet. Play the video and press a tag button or its key.':L.length===D.tags.length?many(L.length):L.length+' of '+many(D.tags.length);
  $('.tgreel').disabled=!L.length;$('.tgsvall').disabled=$('.tgsv').disabled=!!job;if(!L.length)$('.tgsvall').disabled=true;var un=$('.tgundo');un.disabled=!U.next();un.textContent=U.next()?'Undo: '+U.next():'Undo';$('.tgcsv').disabled=$('.tgjson').disabled=!D.tags.length;
  var g=$('.tgline'),d=v.duration;g.querySelectorAll('b').forEach(function(x){x.remove()});if(isFinite(d)&&d)L.forEach(function(t){var m=el('b');m.style.left=100*t.t/d+'%';g.appendChild(m)});
  edit();names();saved();head();if(!reel)reelUI()}
$('.tgfk').onchange=function(){F.k=this.value;stop();draw()};$('.tgfp').onchange=function(){F.p=this.value;stop();draw()};$('.tgq').oninput=function(){F.q=this.value.trim();stop();draw()};

/* ---- save clips as a video file, recorded on this device (clip.js) */
var job=null;
function record(L,name){if(job||!url)return;var out=$('.tgclipmsg'),c=clips(L).map(function(x){return{s:x.s,e:isFinite(v.duration)?Math.min(x.e,v.duration):x.e}}).filter(function(x){return x.e-x.s>.1}),how=scClip.how();if(!c.length)return;if(!how){out.textContent=scClip.NO;return}
  var sec=c.reduce(function(a,x){return a+x.e-x.s},0);if(sec>300&&!confirm('This is '+T.clock(sec)+' of video, and it takes that long to record. Start?'))return;
  stop();v.pause();$('.tgclip').hidden=false;out.textContent='Starting. It takes as long as the clips play: '+T.clock(sec)+'.';
  job=scClip.save(url,c,function(t){$('.tgclipp').textContent=t},$('.tgclipv'));draw();$('.tgclipx').focus();
  job.done.then(function(r){if(!r){out.textContent='Stopped. No file was saved.';return}T.file(name+'.'+r.ext,r.blob,r.blob.type);
    out.textContent='Saved to your downloads: '+name+'.'+r.ext+' ('+(r.blob.size/1e6).toFixed(1)+' MB). Nothing was uploaded.'+(how==='canvas'?' This browser can only record the picture, so the file has no sound.':'')+(r.ext==='webm'?' It is a WebM file: older iPhones and iPads may not play it. Chrome or Edge can make an MP4.':'')}).catch(function(e){out.textContent=e&&e.message||'The clip could not be saved.'}).then(function(){job=null;$('.tgclip').hidden=true;draw()})}
$('.tgclipx').onclick=function(){if(job)job.stop()};
$('.tgsv').onclick=function(){var t=D.tags.find(function(x){return x.id===cur});if(t)record([t],T.slug('clip '+(t.p?t.p+' ':'')+t.k+' '+T.clock(t.t).replace(/:/g,'-')))};
$('.tgsvall').onclick=function(){record(shown(),T.slug('clips '+(F.p?F.p+' ':'')+(F.k?F.k+' ':'')+D.name.replace(/\.\w+$/,'')))};
window.addEventListener('beforeunload',function(e){if(job)e.preventDefault()});

/* ---- files */
$('.tgcsv').onclick=function(){scCSV([['Time','Tag','Player','Note','Time (s)','Clip start (s)','Clip end (s)','Video']].concat(D.tags.map(function(t){return[T.clock(t.t),t.k,t.p,t.n,t.t.toFixed(2),t.s.toFixed(2),t.e.toFixed(2),D.name]})),'tags '+D.name.replace(/\.\w+$/,''))};
function pack(id,d){T.file('tags-'+T.slug(String(d.name||'video').replace(/\.\w+$/,''))+'.json',JSON.stringify({app:'stat-checker-tags',version:1,video:{id:id,name:d.name,dur:d.dur},sport:d.sport,tags:d.tags},null,1))}
$('.tgjson').onclick=function(){pack(ID,D)};
function fromCSV(s){var R=T.csv(s),h=(R.shift()||[]).map(function(x){return x.toLowerCase()}),at=function(n){return h.indexOf(n)},a=at('time (s)'),c=at('time'),k=at('tag');
  if(k<0||a<0&&c<0)throw Error('This CSV needs a "Tag" column and a "Time" or "Time (s)" column.');var bad=[],o=[];
  R.forEach(function(r,i){if(!r.some(Boolean))return;var g=function(n){return at(n)<0?'':r[at(n)]||''},t=T.unclock(a>=0&&r[a]?r[a]:r[c]||'');if(t==null||!r[k]){bad.push(i+2);return}o.push(clean({t:t,s:g('clip start (s)')===''?-1:+g('clip start (s)'),e:g('clip end (s)')===''?-1:+g('clip end (s)'),k:r[k],p:g('player'),n:g('note')}))});return{tags:o,bad:bad}}
$('.tgimp').onchange=async function(){var f=this.files[0];this.value='';if(!f)return;try{var s=await T.text(f),j=null,bad=[];
  if(/^\s*[\[{]/.test(s.replace(/^\ufeff/,''))){try{j=JSON.parse(s.replace(/^\ufeff/,''))}catch(e){throw Error('That JSON file is damaged and cannot be read.')}if(!j||!Array.isArray(j.tags))throw Error('That file does not hold tags.');j.tags=j.tags.map(clean).filter(Boolean)}
  else{j=fromCSV(s);bad=j.bad}
  var vid=j.video&&/^[\w-]{3,60}$/.test(j.video.id||'')?j.video:null,to=ID,d=D;
  if(!D||work.hidden){if(!vid)throw Error('Open the video first, then import its tags.');to=vid.id;d=open_(to)||{v:1,name:String(vid.name||'Video').slice(0,120),dur:+vid.dur||0,sport:DEF[j.sport]?j.sport:set.sport,tags:[]}}
  else if(vid&&vid.id!==ID&&!confirm('These tags were made for "'+vid.name+'". Add them to "'+D.name+'"?'))return;
  if(d===D)mark('tags imported');var n=0;j.tags.forEach(function(t){if(d.tags.some(function(x){return x.id===t.id||Math.abs(x.t-t.t)<.05&&x.k===t.k&&x.p===t.p}))return;d.tags.push(t);n++});
  d.at=new Date().toISOString();var ok=T.set('sc-tags:'+to,d);if(d===D){order();draw()}else saved();
  say((ok?'':T.FULL+' ')+many(n)+' added'+(j.tags.length-n?', '+(j.tags.length-n)+' already here':'')+'.'+(bad.length?' Skipped line '+bad.slice(0,8).join(', ')+': no tag or time.':'')+(d===D?'':' Open "'+d.name+'" to use them.'))}catch(e){say(e.message)}};
function saved(){var K=T.keys('sc-tags:'),b=$('.tgold'),u=b.querySelector('ul');u.textContent='';var n=0;K.forEach(function(k){var id=k.slice(8),d=open_(id);if(!d||id===ID&&!work.hidden)return;n++;var li=el('li');li.appendChild(el('span','',(d.name||'Video')+', '+many(d.tags.length)+(d.at?', '+T.when(d.at):'')));
  var x=el('button','btn','Export');x.type='button';x.setAttribute('aria-label','Export tags of '+d.name);x.onclick=function(){pack(id,d)};li.appendChild(x);x=el('button','btn','Delete tags');x.type='button';x.setAttribute('aria-label','Delete tags of '+d.name);x.onclick=function(){if(confirm('Delete the '+many(d.tags.length)+' saved for "'+d.name+'"? The video file is not touched.')){T.del(k);saved()}};li.appendChild(x);u.appendChild(li)});b.hidden=!n}

/* ---- settings: clip length and the tag list */
$('.tgsport').value=set.sport;$('.tgsport').onchange=function(){set.sport=this.value;T.set('sc-tagset',set);if(D){D.sport=set.sport;if(D.tags.length)save();draw()}keys();setup()};
[['.tgpre','pre'],['.tgpost','post']].forEach(function(p){var i=$(p[0]);i.value=set[p[1]];i.onchange=function(){var x=Math.max(0,Math.min(60,+i.value||0));i.value=x;set[p[1]]=x;T.set('sc-tagset',set)}});
function setup(){var b=$('.tgset ul');b.textContent='';list().concat([{k:'',key:''}]).forEach(function(x){row(b,x)})}
function row(b,x){var li=el('li'),n=el('input'),k=el('input'),d=el('button','btn','Remove');n.value=x.k;n.maxLength=40;n.placeholder='New tag';n.setAttribute('aria-label','Tag name');k.value=x.key.toUpperCase();k.maxLength=1;k.className='k';k.setAttribute('aria-label','Key for '+(x.k||'new tag'));d.type='button';d.onclick=function(){li.remove();store()};n.onchange=k.onchange=store;li.appendChild(n);li.appendChild(k);li.appendChild(d);b.appendChild(li)}
function store(){var L=[],seen={},err='';root.querySelectorAll('.tgset li').forEach(function(li){var i=li.querySelectorAll('input'),n=i[0].value.trim(),k=i[1].value.trim().toLowerCase();if(!n)return;
  if(k&&(!/[a-z0-9]/.test(k)||OWN.indexOf(k)>=0)){err=k.toUpperCase()+' is used by the player. Pick another key for '+n+'.';k=''}else if(k&&seen[k]){err=k.toUpperCase()+' is already the key for '+seen[k]+'.';k=''}
  if(L.some(function(x){return x.k.toLowerCase()===n.toLowerCase()})){err=n+' is already in the list.';return}if(k)seen[k]=n;L.push({k:n,key:k})});
  if(!T.set('sc-taglist:'+set.sport,L))err=T.FULL;$('.tgseterr').textContent=err;keys();setup();if(D)edit()}
$('.tgreset').onclick=function(){T.del('sc-taglist:'+set.sport);$('.tgseterr').textContent='';keys();setup()};
/* sent here from a player on My team: his clips are shown once the video is open */
var want=null;try{want=JSON.parse(sessionStorage.getItem('sc-tagfor'));sessionStorage.removeItem('sc-tagfor')}catch(e){}
if(want&&typeof want.k==='string'&&typeof want.n==='string')say('Pick the game video'+(want.v?' "'+want.v+'"':'')+' to see the clips of '+want.n+'.');else want=null;
setup();keys();saved();
})();
