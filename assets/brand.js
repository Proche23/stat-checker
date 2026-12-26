/* Your own name, logo and accent colour (saved by the My tools page under "sc-brand"). Loaded in <head> only when a brand is saved. Team pages keep the team's colours. */
(function(){
var b;try{b=JSON.parse(localStorage.getItem('sc-brand'))}catch(e){}if(!b||typeof b!=='object')return;
var H=/^#[0-9a-f]{6}$/i,css='';
if(H.test(b.dark)&&H.test(b.light)){var on=function(c){var n=parseInt(c.slice(1),16),f=function(x){x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(n>>16)+.7152*f(n>>8&255)+.0722*f(n&255)>.179?'#000':'#fff'};
  css='html:not([data-mode="light"])[data-lg]{--accent:'+b.dark+';--on-accent:'+on(b.dark)+'}html[data-mode="light"][data-lg]{--accent:'+b.light+';--on-accent:'+on(b.light)+'}.side{border-right:3px solid var(--accent)}'}
css+='.side .brand img{flex:none;max-width:64px;max-height:38px;object-fit:contain;border-radius:3px}.side .brand img.lt{background:#fff;padding:3px}.side .brand.own b{overflow-wrap:anywhere;font-size:15px}@media(max-width:900px){.side .brand img{max-height:26px;max-width:44px}.side .brand.own{gap:6px}.side .brand.own b{max-width:30vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}}';
var s=document.createElement('style');s.id='sc-brandcss';s.textContent=css;var me=document.currentScript,old=document.getElementById('sc-brandcss');if(old)old.replaceWith(s);else if(me&&me.parentNode)me.after(s);else document.head.appendChild(s);
window.scBrand=function(){var d=document.querySelector('.side .brand');if(!d||d.classList.contains('own'))return;var n=typeof b.name==='string'?b.name.trim().slice(0,40):'',i=d.querySelector('i'),t=d.querySelector('b');d.classList.add('own');
  if(/^data:image\/png;base64,[\w+\/=]+$/.test(b.logo||'')){var g=document.createElement('img');g.src=b.logo;g.alt='';if(b.chip)g.className='lt';if(i)i.replaceWith(g)}else if(n&&i)i.remove();
  if(n&&t){var sm=t.querySelector('small');t.textContent=n;if(sm)t.appendChild(sm);document.title=document.title.replace(/Flauz Finder(?: (?:NHL|NFL|AHL))?$/,n)}};
})();
