/* Client view of a player report: ?view=client shows chosen sections only. The page says so, and nothing is sent anywhere. */
(function(){
"use strict";
var main=document.querySelector("main"),top=main&&main.querySelector("header.top");if(!top||!main.querySelector(".allstats"))return;
var q=new URLSearchParams(location.search),client=q.get("view")==="client",url=location.origin+location.pathname;
var bar=document.createElement("div");bar.className="cvw";
bar.style.cssText="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 2px;font-size:12.5px;color:var(--mut)";
function btn(t,f){var b=document.createElement("button");b.type="button";b.className="btn";b.textContent=t;b.style.minHeight="40px";b.onclick=f;bar.appendChild(b);return b}
if(!client){
  btn("Client version",function(){location.href=url+"?view=client"}).title="Leaves out weak spots, how to play against him, drills, clips and your notes";
}else{
  // a section is its heading plus everything up to the next heading
  ["plan","clips","against","impact","drills"].forEach(function(id){
    var h=document.getElementById(id);if(!h)return;
    if(!h.matches("h2.sec")){h=h.closest("main > *");if(!h)return}
    var n=h.nextElementSibling;h.remove();
    while(n&&!n.matches("h2.sec,footer")){var x=n.nextElementSibling;n.remove();n=x}
  });
  main.querySelectorAll(".drsec,.dr,[data-scn],.wkbox,.cons,.lvs,.leave,.jump,.jumpnav,nav.jump,.strat,#pinslot").forEach(function(e){e.remove()});
  main.querySelectorAll(".three .worse").forEach(function(e){e.remove()});
  // the buttons are for the person who made the report, and the note counts his private notes
  var hide=document.createElement("style");hide.textContent="header.top .mefo,header.top .scnj{display:none!important}";document.head.appendChild(hide);
  main.querySelectorAll("p,span,div").forEach(function(e){e.childNodes.forEach(function(n){if(n.nodeType===3)n.nodeValue=n.nodeValue.replace(", with the strengths and weak spots beside it","")})});
  document.title=document.title.replace("player report","client report");
  var s=document.createElement("span");s.textContent="Selected sections of the full report. Numbers from public NHL data.";bar.appendChild(s);
  var c=btn("Copy link",function(){(navigator.clipboard?navigator.clipboard.writeText(location.href):Promise.reject()).then(function(){c.textContent="Link copied"},function(){prompt("Copy this link",location.href)})});
  btn("Print",function(){print()});
}
top.insertAdjacentElement("afterend",bar);
var st=document.createElement("style");st.textContent="@media print{.cvw button{display:none}}";document.head.appendChild(st);
})();
