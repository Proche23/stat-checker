/* Helpers shared by the "My tools" pages (roster.js, tagger.js, myteam.js, player.js, toolbox.js). Everything stays in this browser; nothing here sends data anywhere. */
(function(){
var T=window.scT={};
T.el=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
T.get=function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
/* true when it was really saved (private windows and full storage return false) */
T.set=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
T.del=function(k){try{localStorage.removeItem(k)}catch(e){}};
T.keys=function(p){var o=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf(p)===0)o.push(k)}}catch(e){}return o.sort()};
T.id=function(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)};
T.FULL='This browser did not save it: storage is off or full. Download a copy before you leave this page.';
T.file=function(name,text,type){var a=T.el('a'),u=URL.createObjectURL(new Blob([text],{type:type||'application/json'}));a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)};
T.slug=function(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w]+/g,'-').replace(/^-+|-+$/g,'').toLowerCase()||'file'};
/* text of a file saved by Excel, Sheets or Numbers: UTF-8, UTF-16 or the old Windows code page */
T.text=async function(f){var b=new Uint8Array(await f.arrayBuffer());
  if(b[0]===0x50&&b[1]===0x4b)throw Error('That is an Excel workbook. In Excel choose File, Save As, CSV, then pick the new file.');
  if(b[0]===0xff&&b[1]===0xfe)return new TextDecoder('utf-16le').decode(b);
  if(b[0]===0xfe&&b[1]===0xff)return new TextDecoder('utf-16be').decode(b);
  try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('windows-1252').decode(b)}};
/* CSV to rows. Comma, semicolon or tab; quoted cells; also undoes the marks csv.js adds so Excel leaves text alone */
T.csv=function(s){s=String(s).replace(/^\ufeff/,'');/* the separator is the one found most in the first lines, so a title above the column names does not mislead it. "0,92" and "Roy, Marc" are not separators in a file that has semicolons or tabs */
  var H=s.split(/\r\n|\r|\n/).slice(0,10).map(function(l){l=l.replace(/"[^"]*"/g,'');return /[;\t]/.test(l)?l.replace(/(\d),(?=\d)|, /g,'$1'):l}),n=function(c){return Math.max.apply(0,H.map(function(l){return l.split(c).length}))},d=[',',';','\t'].sort(function(a,b){return n(b)-n(a)})[0];
  var R=[],r=[],c='',q=false,i=0,x;for(;i<s.length;i++){x=s[i];if(q){if(x==='"'){if(s[i+1]==='"'){c+='"';i++}else q=false}else c+=x}
    else if(x==='"'&&!c.trim()){q=true;c=''}else if(x===d){r.push(c);c=''}else if(x==='\n'||x==='\r'){if(x==='\r'&&s[i+1]==='\n')i++;r.push(c);R.push(r);r=[];c=''}else c+=x}
  if(q)throw Error('A quote mark is opened but never closed, so the file cannot be read.');
  if(c||r.length){r.push(c);R.push(r)}
  R=R.map(function(r){return r.map(function(v){return v.trim().replace(/^'(?=[=@+-])/,'')})});R.sep=d;return R};
/* 1,234  1234,5  45%  12:34 (minutes and seconds) to a number; null when it is not one.
   st is how the whole column is written (scRoster.style): 'c' decimal comma, 'p' decimal point. Without it one value is read by its own shape, and 0,884 is never 884 */
T.tidy=function(v){return String(v).replace(/[\s\u00a0\u202f']/g,'').replace(/^\+/,'').replace(/\u2212/g,'-').replace(/%$/,'')};
T.num=function(v,st){v=T.tidy(v);var m;
  if(/^-?[1-9]\d{0,2}(,\d{3}){2,}(\.\d+)?$/.test(v)||st!=='c'&&/^-?[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(v))v=v.replace(/,/g,'');
  else if(/^-?[1-9]\d{0,2}(\.\d{3}){2,}(,\d+)?$/.test(v)||/^-?[1-9]\d{0,2}(\.\d{3})+,\d+$/.test(v)||st==='c'&&/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(v))v=v.replace(/\./g,'').replace(',','.');
  else if(/^-?\d*,\d+$/.test(v))v=v.replace(',','.');
  if((m=v.match(/^(\d+):([0-5]\d)$/)))return +m[1]+m[2]/60;return /^-?(\d+\.?\d*|\.\d+)$/.test(v)?+v:null};
/* what the values of one column say about it. c: must be decimal commas, p: must be decimal points, a: a value that fits both readings, like 2,140 or 2.140 */
T.signs=function(vals){var o={c:0,p:0,ac:'',ap:''};vals.forEach(function(v){v=T.tidy(v);
  if(/^-?0?,\d+$|^-?\d+,(\d{1,2}|\d{4,})$|^-?\d{4,},\d+$|\.\d{3},\d+$|^-?\d{1,3}(\.\d{3}){2,}$/.test(v))o.c++;
  else if(/^-?0?\.\d+$|^-?\d+\.(\d{1,2}|\d{4,})$|^-?\d{4,}\.\d+$|,\d{3}\.\d+$|^-?\d{1,3}(,\d{3}){2,}$/.test(v))o.p++;
  else if(/^-?[1-9]\d{0,2},\d{3}$/.test(v))o.ac=o.ac||v;else if(/^-?[1-9]\d{0,2}\.\d{3}$/.test(v))o.ap=o.ap||v});return o};
/* short, stable, not secret: names a player or a version without spelling it out */
T.hash=function(s){var a=0xdeadbeef,b=0x41c6ce57,i,c;s=String(s);for(i=0;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
/* the day of a moment, in the visitor's own time zone: 2026-12-22 */
T.day=function(t){var d=t?new Date(t):new Date();return isNaN(d)?'':new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
T.nice=function(d){return /^\d{4}-\d\d-\d\d$/.test(d||'')?T.when(d+'T12:00'):''};
/* undo: mark(what, state, same) before every change; back() gives the state before the last one. Changes with the same "same" in a row (typing in one box) count as one */
T.undo=function(max){var L=[],last='';return{mark:function(what,state,same){if(same&&same===last&&L.length)return;last=same||'';L.push({what:what,state:JSON.stringify(state)});if(L.length>(max||200))L.shift()},
  back:function(){var x=L.pop();last='';return x?{what:x.what,state:JSON.parse(x.state)}:null},cut:function(){last=''},clear:function(){L=[];last=''},next:function(){return L.length?L[L.length-1].what:''}}};
T.clock=function(s){s=Math.max(0,Math.floor(s+1e-6));var h=Math.floor(s/3600),m=Math.floor(s%3600/60),p=function(x){return String(x).padStart(2,'0')};return (h?h+':'+p(m):m)+':'+p(s%60)};
T.unclock=function(v){v=String(v).trim();if(/^\d+(\.\d+)?$/.test(v))return +v;var m=v.match(/^(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)$/);return m?(+m[1]||0)*3600+ +m[2]*60+ +m[3]:null};
T.when=function(t){var d=new Date(t);return isNaN(d)?'':d.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})};
})();
