/* Keeping what is saved here safe: the last-backup reminder, asking the browser to keep the data, the iPhone and iPad warning, and a passcode for the backup file.
   The passcode never leaves this page and is never saved. PBKDF2 (SHA-256) turns it into a key, AES-GCM encrypts the file. */
(function(){
var T=window.scT,V=window.scVault={},ITER=600000;
V.OK=/^(?:sc-[\w:.-]{1,80}|ti:(?:nhl|nfl|ahl):[\w-]{1,20})$/;V.NOT=/^sc-(?:pinh:|q$|backup$|drafts$|tagfor$)/;
V.mine=function(){return T.keys('sc-').concat(T.keys('ti:')).filter(function(k){return V.OK.test(k)&&!V.NOT.test(k)})};
/* only what a person typed or tagged counts for the reminder, not a followed player or the dark mode */
var WORK=/^(?:ti:|sc-(?:notes$|teams$|tags:))/;
function raw(k){try{return localStorage.getItem(k)}catch(e){return null}}
V.sum=function(){return T.hash(V.mine().filter(function(k){return WORK.test(k)}).map(function(k){return k+'='+raw(k)}).join('\n'))};
V.work=function(){return V.mine().some(function(k){return WORK.test(k)})};
V.made=function(){T.set('sc-backup',{at:new Date().toISOString(),h:V.sum()})};
/* {last, days, changed, due, text} */
V.state=function(now){var b=T.get('sc-backup',null),t=b&&Date.parse(b.at),days=t?Math.max(0,Math.floor((new Date(T.day(now)+'T12:00')-new Date(T.day(t)+'T12:00'))/864e5+.1)):null,ch=!t||b.h!==V.sum(),work=V.work();
  return{days:days,changed:ch,due:work&&(days==null||ch&&days>=7),text:!work?'Nothing to back up yet.':days==null?'You have never made a backup on this device.':'Last backup: '+(days===0?'today':days===1?'yesterday':days+' days ago')+'.'+(ch?' Something has changed since.':' Nothing has changed since.')}};

/* ---- passcode */
function b64(u){var s='',i;for(i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}
function un(s){var b=atob(String(s)),u=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
V.can=function(){return!!(window.crypto&&crypto.subtle&&crypto.getRandomValues)};
async function key(pass,salt,iter,use){var k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass.normalize('NFC')),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:salt,iterations:iter},k,{name:'AES-GCM',length:256},false,[use])}
V.lock=async function(text,pass){if(!V.can())throw Error('This browser cannot encrypt a file on this address. Open the site over https.');var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),k=await key(pass,salt,ITER,'encrypt');
  return{app:'stat-checker-backup',version:2,locked:true,kdf:'PBKDF2-SHA-256',iter:ITER,cipher:'AES-256-GCM',salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(text))))}};
V.open=async function(j,pass){if(!V.can())throw Error('This browser cannot open a locked file on this address. Open the site over https.');var n=+j.iter;if(!(n>=1e5&&n<=5e6)||typeof j.data!=='string'||typeof j.salt!=='string'||typeof j.iv!=='string')throw Error('That locked file is damaged and cannot be read.');
  var S,I,D;try{S=un(j.salt);I=un(j.iv);D=un(j.data)}catch(e){throw Error('That locked file is damaged and cannot be read.')}
  try{return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:I},await key(pass,S,n,'decrypt'),D))}catch(e){throw Error('That passcode does not open this file. Check capital letters and spaces. If the passcode is right, the file is damaged.')}};

/* ---- storage that the browser should not clear by itself */
var st=navigator.storage||{},asked=false;
V.kept=async function(){try{return st.persisted?await st.persisted():null}catch(e){return null}};
V.ask=async function(){try{return st.persist?await st.persist():null}catch(e){return null}};
/* called after something was saved: ask once per page */
V.keep=function(){if(asked)return;asked=true;V.kept().then(function(x){if(x===false)V.ask()})};
var ua=navigator.userAgent||'';
V.ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;
V.home=!!navigator.standalone||!!(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);

/* ---- on the pages: a home screen icon opens the site by itself, and a reminder on My team and Video tags */
if(document.head&&document.querySelector&&document.querySelector('main.tl')){
  [['apple-mobile-web-app-capable','yes'],['mobile-web-app-capable','yes']].forEach(function(m){if(document.querySelector('meta[name="'+m[0]+'"]'))return;var e=T.el('meta');e.name=m[0];e.content=m[1];document.head.appendChild(e)});
  var hide=null;try{hide=sessionStorage.getItem('sc-nobk')}catch(e){}
  var s=V.state(),at=document.querySelector('main.tl .lgsub');
  if(at&&s.due&&!hide&&!document.getElementById('tb')){var p=T.el('div','mtbad tlbk'),a=T.el('a','btn','Back up now'),x=T.el('button','btn','Later');p.appendChild(T.el('span','',s.text+(V.ios&&!V.home?' Safari may delete what this site saved after about seven days without a visit.':' Everything here is only in this browser.')));a.href=at.querySelector('a').getAttribute('href')+'#backup';x.type='button';
    x.onclick=function(){try{sessionStorage.setItem('sc-nobk','1')}catch(e){}p.remove()};p.appendChild(a);p.appendChild(x);at.after(p)}}
})();
