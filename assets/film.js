/* Film room: draws one mistake on the rink (his own net on the left) and runs the reviewer. */
(function(){
const X0=-100,X1=14,Y=42.5;
function geo(w,h){const k=Math.min(w/(X1-X0),h/85);const ox=(w-k*(X1-X0))/2,oy=(h-k*85)/2;return{k,x:v=>ox+(v-X0)*k,y:v=>oy+(Y-v)*k}}
function lerp(a,b,f){return a+(b-a)*f}
function at(M,t){const F=M.frames;if(!F.length)return null;let i=0;while(i<F.length-2&&F[i+1].t<=t)i++;const a=F[i],b=F[Math.min(i+1,F.length-1)],f=b.t>a.t?Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t))):0;
  const mix=k=>a[k]&&b[k]?[lerp(a[k][0],b[k][0],f),lerp(a[k][1],b[k][1],f)]:(a[k]||b[k]||null);return{puck:mix('puck'),opt:mix('opt'),him:mix('him'),conf:a.conf||b.conf}}
function wi(M,t){const W=M.whatif||[];if(!W.length||t<W[0][0])return null;let i=0;while(i<W.length-1&&W[i+1][0]<=t)i++;const a=W[i],b=W[Math.min(i+1,W.length-1)],f=b[0]>a[0]?Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))):0;return[lerp(a[1],b[1],f),lerp(a[2],b[2],f)]}
function rink(c,w,h,g){
  const R=28*g.k,l=g.x(-100),r=g.x(X1),tp=g.y(Y),bt=g.y(-Y);
  c.save();c.beginPath();c.moveTo(r,tp);c.lineTo(l+R,tp);c.arcTo(l,tp,l,tp+R,R);c.lineTo(l,bt-R);c.arcTo(l,bt,l+R,bt,R);c.lineTo(r,bt);c.closePath();
  c.fillStyle='#e9eff5';c.fill();c.clip();
  const line=(x,col,wd)=>{c.strokeStyle=col;c.lineWidth=wd;c.beginPath();c.moveTo(g.x(x),tp);c.lineTo(g.x(x),bt);c.stroke()};
  line(0,'#c8374a',g.k);line(-25,'#2f62b5',g.k);line(-89,'#c8374a',Math.max(1,g.k*.25));
  c.strokeStyle='rgba(200,55,74,.55)';c.lineWidth=Math.max(1,g.k*.25);
  [22,-22].forEach(y=>{c.beginPath();c.arc(g.x(-69),g.y(y),15*g.k,0,7);c.stroke();c.fillStyle='rgba(200,55,74,.7)';c.beginPath();c.arc(g.x(-69),g.y(y),g.k,0,7);c.fill()});
  c.beginPath();c.arc(g.x(0),g.y(0),15*g.k,0,7);c.strokeStyle='rgba(47,98,181,.5)';c.stroke();
  c.beginPath();c.arc(g.x(-89),g.y(0),6*g.k,-Math.PI/2,Math.PI/2);c.fillStyle='rgba(80,150,220,.35)';c.fill();c.strokeStyle='#c8374a';c.stroke();
  c.strokeStyle='#8a2230';c.lineWidth=Math.max(2,g.k*.4);c.strokeRect(g.x(-92.5),g.y(3),3.5*g.k,6*g.k);
  c.restore();c.strokeStyle='#8fa2b8';c.lineWidth=3;c.beginPath();c.moveTo(r,tp);c.lineTo(l+R,tp);c.arcTo(l,tp,l,tp+R,R);c.lineTo(l,bt-R);c.arcTo(l,bt,l+R,bt,R);c.lineTo(r,bt);c.stroke();
}
function tag(c,x,y,s,bg,fg,sz){c.font='700 '+sz+'px "Segoe UI",system-ui,sans-serif';const w=c.measureText(s).width+sz;const W=c.canvas._w;x=Math.max(w/2+4,Math.min(W-w/2-4,x));c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-sz*.85,w,sz*1.6,sz*.35);c.fill();c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
function man(c,g,p,n,fill,fg,dash){const r=2.7*g.k;c.save();if(dash){c.setLineDash([r*.45,r*.35]);c.globalAlpha=.8}c.beginPath();c.arc(g.x(p[0]),g.y(p[1]),r,0,7);c.fillStyle=fill;c.fill();c.strokeStyle='#fff';c.lineWidth=Math.max(2,g.k*.35);c.stroke();c.restore();
  c.fillStyle=fg;c.font='800 '+Math.round(r*1.05)+'px "Segoe UI",system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,g.x(p[0]),g.y(p[1])+1)}
/* opt: {fix:true} replays it with him skating to the ring */
function draw(c,w,h,M,t,opt){
  opt=opt||{};c.canvas._w=w;const g=geo(w,h),sz=Math.max(11,g.k*2);rink(c,w,h,g);const o=at(M,t);if(!o||!o.puck)return{};
  const ringOn=t>=M.ring_from-.01;let him=o.him,fixed=false;if(opt.fix){const q=wi(M,t);if(q){him=q;fixed=true}}
  const tr=M.frames.filter(f=>f.t<=t&&f.t>=t-1.6).map(f=>f.puck);tr.push(o.puck);c.strokeStyle='rgba(20,30,45,.35)';c.lineWidth=Math.max(2,g.k*.35);c.beginPath();tr.forEach((p,i)=>i?c.lineTo(g.x(p[0]),g.y(p[1])):c.moveTo(g.x(p[0]),g.y(p[1])));c.stroke();
  (M.events||[]).forEach(e=>{const age=t-e.t;if(age<0||age>3||e.me)return;c.globalAlpha=Math.min(1,1.2-age/3);man(c,g,[e.x,e.y],e.num||'',e.us?'#5c6675':'#c8374a','#fff');tag(c,g.x(e.x),g.y(e.y)-4.6*g.k,e.label,e.us?'#5c6675':'#c8374a','#fff',sz*.85);c.globalAlpha=1});
  let d=null;
  if(ringOn&&o.opt){const p=o.opt,x=g.x(p[0]),y=g.y(p[1]);d=him?Math.hypot(p[0]-him[0],p[1]-him[1]):null;const inn=d!==null&&d<=4;const pu=1+.07*Math.sin(t*6);
    c.save();c.beginPath();c.arc(x,y,4.6*g.k*pu,0,7);c.fillStyle='rgba(18,160,90,.20)';c.fill();c.shadowColor='#12a05a';c.shadowBlur=g.k*2;c.strokeStyle='#12a05a';c.lineWidth=Math.max(3,g.k*.6);c.stroke();c.restore();
    if(him&&!inn){c.strokeStyle='#0c6e3e';c.lineWidth=Math.max(2,g.k*.4);c.setLineDash([g.k*1.2,g.k]);c.beginPath();c.moveTo(g.x(him[0]),g.y(him[1]));c.lineTo(x,y);c.stroke();c.setLineDash([]);
      const a=Math.atan2(y-g.y(him[1]),x-g.x(him[0])),ax=x-Math.cos(a)*4.8*g.k,ay=y-Math.sin(a)*4.8*g.k,s=2*g.k;c.fillStyle='#0c6e3e';c.beginPath();c.moveTo(ax,ay);c.lineTo(ax-Math.cos(a-.45)*s,ay-Math.sin(a-.45)*s);c.lineTo(ax-Math.cos(a+.45)*s,ay-Math.sin(a+.45)*s);c.fill()}
    const up=him&&Math.abs(him[0]-p[0])<20&&him[1]<p[1]&&him[1]>p[1]-22;tag(c,x,y+(up?-6.4:6.4)*g.k,inn?'In position':'Should be here','#0c6e3e','#fff',sz)}
  if(him){man(c,g,him,M.num,fixed?'#12a05a':'#f1c04b',fixed?'#fff':'#1c1605',!fixed&&o.conf!=='event');const lo=ringOn&&o.opt&&o.opt[1]>=him[1];tag(c,g.x(him[0]),g.y(him[1])+(lo?4.6:-4.4)*g.k,fixed?'If he goes now':o.conf==='event'?'He is here':'About here',fixed?'#0c6e3e':'#1c1605',fixed?'#fff':'#f1c04b',sz)}
  else if(ringOn)tag(c,w*.5,h-sz*1.7,'His own spot was not recorded here',"#1c1605","#f1c04b",sz);
  /* a puck on a player sits at his stick, so his number stays readable */
  let px=o.puck[0],py=o.puck[1];[him,...(M.events||[]).filter(e=>t>=e.t&&t<e.t+3).map(e=>[e.x,e.y])].forEach(q=>{if(q&&Math.hypot(q[0]-px,q[1]-py)<3.2){px=q[0]+3.6;py=q[1]-2.2}});
  c.beginPath();c.arc(g.x(px),g.y(py),Math.max(4,g.k*.75),0,7);c.fillStyle='#0b0f16';c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();
  return{dist:d,known:!!him};
}
window.FilmDraw=draw;

/* ---------- reviewer ---------- */
const $=(s,r)=>(r||document).querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const mm=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
window.FilmReview=function(D){
  const v=$('#fv'),cv=$('#frink'),c=cv&&cv.getContext('2d');let M=null,rt=0,mode='game',play=false,last=0,stop=null;
  const items=D.items||[],segs=D.segs||[];
  const g2=vt=>{const m=D.map||[];if(!m.length)return null;let i=0;while(i<m.length-1&&m[i+1][0]<=vt)i++;const a=m[i],b=m[i+1];return b&&b[0]>a[0]?lerp(a[1],b[1],Math.min(1,Math.max(0,(vt-a[0])/(b[0]-a[0])))):a[1]};
  function paint(){if(!c||!M||!M.frames.length)return;const r=cv.getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1),w=r.width,h=r.height;if(!w)return;if(cv.width!==Math.round(w*q)){cv.width=Math.round(w*q);cv.height=Math.round(h*q)}c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,w,h);
    const o=draw(c,w,h,M,rt,{fix:mode==='fix'});$('#fdist').textContent=o.known?(o.dist===null||o.dist===undefined?'':o.dist<=4?'In position':Math.round(o.dist)+' ft away from the ring'):'His spot was not recorded on this play';$('#fseek').value=rt}
  function tick(ts){if(!play)return;rt+=Math.min(.1,(ts-last)/1000)*(+$('#fspd').value);last=ts;if(rt>=M.t1){rt=M.t1;play=false;$('#fplay').textContent='Replay'}paint();if(play)requestAnimationFrame(tick)}
  function go(){if(!M||!M.frames.length)return;if(rt>=M.t1-.01)rt=M.t0;play=true;$('#fplay').textContent='Pause';last=performance.now();requestAnimationFrame(tick)}
  function open(n,quiet){M=items.find(m=>m.n===n);if(!M)return;document.querySelectorAll('[data-mk]').forEach(b=>b.classList.toggle('on',+b.dataset.mk===n));
    $('#fwhy').innerHTML='<span class="fx '+(M.own?'own':'')+'">'+(M.own?'His play':'On the ice for it')+'</span><h2>'+esc(M.title)+'</h2><p class="meta">'+esc(M.when)+(M.shift?' · shift '+M.shift:'')+'</p><p>'+esc(M.what)+'</p><p><b>Cost:</b> '+esc(M.cost)+'</p>'+(M.own?'':'<p class="meta">Being on the ice for it does not prove it was his mistake. Watch the clip before you blame him.</p>')
      +'<h3>Fix it</h3><ol>'+M.fix.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ol>'+(M.ring?'<p><b>Best spot:</b> '+esc(M.ring)+'.</p>':'')+'<p><b>Drill:</b> '+esc(M.drill)+'</p>'+(M.clip?'<p><a class="btn" href="'+esc(M.clip)+'" target="_blank" rel="noopener">Watch the real goal on NHL.com</a></p>':'');
    if(c){rt=quiet?Math.min(M.t1,M.t+(M.kind==='giveaway'?.9:0)):M.t0;const s=$('#fseek');s.min=M.t0;s.max=M.t1;s.step=.05;mode='game';sync();$('#ffix').disabled=!(M.whatif||[]).length}
    if(v&&M.cut!=null){v.currentTime=Math.max(0,M.cut-(D.demo?0:8));stop=D.demo?M.cut1:M.cut+4;if(!quiet)v.play().catch(()=>{})}else if(!quiet&&c)go();
    paint()}
  function sync(){const b=$('#ffix');if(b){b.classList.toggle('on',mode==='fix');b.textContent=mode==='fix'?'Show what happened':'Show the fix'}}
  if(c){$('#fplay').onclick=()=>{if(play){play=false;$('#fplay').textContent='Play'}else go()};$('#fseek').oninput=e=>{play=false;$('#fplay').textContent='Play';rt=+e.target.value;paint()};$('#ffix').onclick=()=>{mode=mode==='fix'?'game':'fix';sync();rt=mode==='fix'?Math.max(M.t0,M.whatif[0][0]-1):M.t0;play=false;go()};addEventListener('resize',paint)}
  document.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>open(+b.dataset.mk));
  document.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{const s=segs[+b.dataset.sg];stop=null;v.currentTime=Math.max(0,s.c0-1);v.play().catch(()=>{});v.scrollIntoView({block:'nearest'})});
  document.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{v.currentTime=Math.max(0,+b.dataset.cm-6);v.play().catch(()=>{})});
  const all=$('#fall');if(all)all.onclick=()=>{let i=0;const next=()=>{if(i>=items.length)return;open(items[i].n);i++;v.addEventListener('pause',()=>{if(all.classList.contains('on'))setTimeout(next,600)},{once:true})};all.classList.toggle('on');all.textContent=all.classList.contains('on')?'Stop the reel':'Play every mistake';if(all.classList.contains('on'))next();else v.pause()};
  if(v)v.addEventListener('timeupdate',()=>{const t=v.currentTime;if(stop!==null&&t>=stop){stop=null;v.pause()}
    let k=-1;segs.forEach((s,i)=>{if(t>=s.c0-4.2&&t<=s.c1+3)k=i});document.querySelectorAll('[data-sg]').forEach((b,i)=>b.classList.toggle('on',i===k));
    const n=$('#fnow');if(n&&k>=0)n.textContent=segs[k].label+' · '+mm(segs[k].g1!=null?segs[k].g1-segs[k].g0:segs[k].v1-segs[k].v0)+' shift';
    if(!D.demo&&M&&!play&&!v.paused){const g=g2(t);if(g!==null&&g>=M.t0-1&&g<=M.t1+1){rt=Math.max(M.t0,Math.min(M.t1,g));paint()}}});
  if(items.length)open(items[0].n,true);
};
})();
